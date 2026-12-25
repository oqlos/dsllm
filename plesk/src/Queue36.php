<?php
declare(strict_types=1);

/**
 * P2 job scheduler. Only Pilot36 supplies authenticated owners.
 * The encrypted registry is the sole lock for scheduling and input deletion.
 * No HTTP call or geometry parsing runs under that lock.
 */
final class Queue36 {
    private const INDEX='p2queue/index';
    private const PREFIX='p2queue/input-';
    private const CAD_URI='data:application/octet-stream;base64,';
    private const ACTIVE=['queued','running'];
    // Greater than the maximum 60s request deadline accepted by Oqllm36.
    private const LEASE=120;

    private static function policy():array {
        $p=Pilot36::config()['jobs'];
        foreach(['ttl_seconds','max_frames','max_inputs_bytes','max_pending_per_customer'] as $field)
            Pilot36::check(is_int($p[$field]??null)&&$p[$field]>0,'Błędna polityka kolejki.',503);
        Pilot36::check($p['max_frames']<=6&&$p['max_inputs_bytes']<=4194304&&
            is_numeric($p['max_job_usd']??null)&&$p['max_job_usd']>=0&&$p['max_job_usd']<=100000,'Sprawdź limity kolejki.',503);
        return $p;
    }
    private static function micros(float $usd):int {
        return (int)floor($usd*1e6+1e-8);
    }
    private static function frame(string $uri,float $ref):array {
        return ['image'=>$uri,'reference_mm'=>$ref,'consent'=>true];
    }
    private static function plan(string $slug,array $frame):array {
        $plan=Oqllm36::plan($slug,'vision',Pilot36::request('vision',$frame));
        Pilot36::check($plan['ok']===true,'Nie można zaplanować analizy kadru.');
        Pilot36::check(in_array($plan['mode'],['mock','live'],true),'Analiza obrazów jest wyłączona.',503);
        $usable=count(array_filter($plan['candidates'],static fn(array $c)=>$c['skip']===null));
        return [$plan['mode'],self::micros($plan['request_cap_usd']),max(1,$usable)];
    }
    /** Return a small scheduler entry, the isolated input document and the attempts to hold. */
    private static function prepare(array $b,string $slug):array {
        $p=self::policy();
        $kind=$b['kind']??null;
        $meta=['kind'=>$kind,'reserved_usd'=>0,'steps'=>1];
        if($kind==='cad'){
            $u=$b['file']??null;
            Pilot36::check(!array_diff(array_keys($b),['kind','format','file'])&&
                in_array($b['format']??null,['stl','obj'],true)&&is_string($u)&&str_starts_with($u,self::CAD_URI),'Załącz plik STL lub OBJ.');
            Pilot36::check(strlen($u)<=strlen(self::CAD_URI)+4*intdiv($p['max_inputs_bytes']+2,3),'Plik przekracza limit.',413);
            $encoded=substr($u,strlen(self::CAD_URI));
            $raw=base64_decode($encoded,true);
            Pilot36::check(is_string($raw)&&$raw!==''&&base64_encode($raw)===$encoded,'Nieprawidłowe kodowanie pliku.');
            Pilot36::check(strlen($raw)<=$p['max_inputs_bytes'],'Plik przekracza limit.',413);
            return [$meta+['format'=>$b['format']],['encoded'=>$encoded],0];
        }
        $key=$b['request_key']??null;
        Pilot36::check($key===null||(is_string($key)&&preg_match('/^[0-9a-f]{64}$/D',$key)===1),'Niepoprawny numer żądania.');
        unset($b['request_key']);
        if($key!==null)$meta+=['request_key'=>$key,'request_sha'=>hash('sha256',json_data($b))];
        Pilot36::check($kind==='video'&&!array_diff(array_keys($b),['kind','frames','duration','reference_mm','consent']),'Nieznany typ zadania lub parametr.');
        Pilot36::check(($b['consent']??null)===true,'Potwierdź zgodę na analizę kadrów.',403);
        $frames=$b['frames']??null;
        $seconds=$b['duration']??null;
        Pilot36::check((is_int($seconds)||is_float($seconds))&&is_finite($seconds)&&$seconds>0,'Podaj długość nagrania w sekundach.');
        Pilot36::check(is_array($frames)&&array_is_list($frames)&&count($frames)>=2&&count($frames)<=$p['max_frames'],'Sprawdź liczbę kadrów.');
        $ref=Pilot36::ref($b['reference_mm']??null);
        $total=0;$mode=null;$cap=null;$attempts=0;
        foreach($frames as $uri){
            [$ext,$raw]=Pilot36::image($uri);
            Pilot36::check($ext==='jpeg'&&$uri==='data:image/jpeg;base64,'.base64_encode($raw),'Oczekiwano kadru JPEG.');
            $total+=strlen($raw);
            Pilot36::check($total<=$p['max_inputs_bytes'],'Kadry przekraczają limit.',413);
            [$m,$c,$n]=self::plan($slug,self::frame($uri,$ref));
            $mode??=$m;$cap??=$c;$attempts+=$n;
            Pilot36::check($mode===$m&&$cap===$c,'Konfiguracja analizy uległa zmianie.',409);
        }
        $count=count($frames);
        Pilot36::check($cap*$count<=self::micros((float)$p['max_job_usd']),'Zadanie przekracza limit kosztu.',422);
        $meta['steps']=$count;
        $meta['reserved_usd']=$cap*$count/1e6;
        return [$meta+['duration'=>$seconds,'reference_mm'=>$ref,'mode'=>$mode,'frame_cap_micros'=>$cap],['frames'=>$frames],$attempts];
    }
    private static function visible(array $j):array {
        return array_intersect_key($j,array_flip(['id','kind','status','progress','reserved_usd','result','error','expires','mode']));
    }
    private static function owned(array $jobs,string $id,string $slug,string $owner):array {
        $j=$jobs[$id]??null;
        if(!$j||$j['expires']<=time()||$j['slug']!==$slug||!hash_equals($j['owner'],$owner))
            fail(404,'Nie ma zadania lub upłynął jego termin.','JOB_NOT_FOUND');
        return $j;
    }
    private static function removeInput(string $id):void {
        $path=state_path(self::PREFIX.$id);
        foreach([$path,$path.'.lock'] as $file){
            if(is_file($file)&&!unlink($file))fail(503,'Nie udało się usunąć załączników zadania.');
        }
    }
    private static function releaseHold(array $j):void {
        if(isset($j['hold']))Oqllm36::release($j['slug'],$j['mode'],$j['hold']);
    }
    private static function finish(array &$j,string $status,?string $error=null):void {
        self::releaseHold($j);
        $j['status']=$status;
        $j['error']=$error;
        // The customer already paid for these frames. Keep them until the job expires.
        if($error==='budget'&&!empty($j['drafts']))$j['result']=['duration'=>$j['duration'],'frames'=>$j['drafts'],
            'missing'=>range($j['done'],$j['steps']-1),'production_approved'=>false];
        unset($j['lease'],$j['deadline'],$j['drafts'],$j['hold']);
        self::removeInput($j['id']);
    }
    private static function sweep(array &$jobs,bool $orphans=false):void {
        $now=time();
        foreach($jobs as $id=>$row){
            if($row['expires']<=$now){
                self::releaseHold($row);
                self::removeInput($id);
                unset($jobs[$id]);
            }elseif(isset($row['deadline'])&&$row['deadline']<=$now){
                // If a worker dies the provider may already have charged. Never silently retry.
                self::finish($jobs[$id],'failed','worker_timeout');
            }
        }
        if(!$orphans)return;
        // A crash between writing a payload and committing the registry must not retain it.
        foreach(glob(DATA_ROOT.'/'.self::PREFIX.'*')?:[] as $path){
            if(preg_match('~^input-([a-f0-9]{32})\.svgdoc\.svg(?:\.lock)?$~D',basename($path),$m)
                &&!isset($jobs[$m[1]]))self::removeInput($m[1]);
        }
        // Every write here happens under the registry lock, so a temporary file belongs to a dead process.
        foreach(glob(DATA_ROOT.'/p2queue/*.tmp')?:[] as $path)if(!unlink($path))fail(503,'Nie udało się usunąć pliku tymczasowego.');
        Oqllm36::releaseOrphans($jobs);
    }
    public static function route(string $method,string $op,array $b,string $slug,string $owner):array {
        Pilot36::slug($slug);
        if($op==='jobs'&&$method==='POST'){
            [$meta,$input,$attempts]=self::prepare($b,$slug);
            $id=bin2hex(random_bytes(16));$hold=null;
            try{return store_update(self::INDEX,static function(array &$jobs)use($meta,$input,$attempts,$owner,$slug,$id,&$hold){
                self::sweep($jobs);
                // A repeated request returns its job, also a finished one, and never reserves money again.
                foreach(isset($meta['request_key'])?$jobs:[] as $row){
                    if($row['owner']!==$owner||$row['slug']!==$slug||($row['request_key']??null)!==$meta['request_key'])continue;
                    Pilot36::check(hash_equals($row['request_sha'],$meta['request_sha']),'Ten numer dotyczy innych danych.',409);
                    return self::visible($row);
                }
                $p=self::policy();$pending=0;
                foreach($jobs as $row){
                    if($row['owner']===$owner&&$row['slug']===$slug&&in_array($row['status'],self::ACTIVE,true))$pending++;
                }
                Pilot36::check($pending<$p['max_pending_per_customer'],'Zaczekaj na zakończenie jednego z zadań.',429);
                if($meta['kind']==='video'){
                    // Lock order is always registry, then ledger.
                    $hold=Oqllm36::hold($slug,$meta['mode'],$id,$meta['frame_cap_micros']*$meta['steps'],$attempts);
                    if(!$hold)fail(429,'Dzienny limit analiz jest wykorzystany lub zarezerwowany. Spróbuj później.','BUDGET_EXHAUSTED');
                    $meta['hold']=$hold;
                }
                store_update(self::PREFIX.$id,static function(array &$payload)use($input){$payload=$input;});
                $jobs[$id]=$meta+['id'=>$id,'slug'=>$slug,'owner'=>$owner,'status'=>'queued','progress'=>0,
                    'done'=>0,'result'=>null,'error'=>null,'expires'=>time()+$p['ttl_seconds']];
                return self::visible($jobs[$id]);
            });}catch(Throwable $e){
                try{if($hold)Oqllm36::release($slug,$meta['mode'],$hold);}finally{throw $e;}
            }
        }
        if($method==='GET'&&preg_match('~^jobs/([0-9a-f]{32})$~D',$op,$m))
            return self::visible(self::owned(store_read(self::INDEX),$m[1],$slug,$owner));
        if($method==='POST'&&preg_match('~^jobs/([0-9a-f]{32})/cancel$~D',$op,$m)){
            return store_update(self::INDEX,static function(array &$jobs)use($m,$slug,$owner){
                $j=self::owned($jobs,$m[1],$slug,$owner);
                if($j['status']==='cancelled')return self::visible($j);
                Pilot36::check(in_array($j['status'],self::ACTIVE,true),'Zadanie jest już zakończone.',409);
                self::finish($jobs[$m[1]],'cancelled');
                return self::visible($jobs[$m[1]]);
            });
        }
        fail(404,'Nieznana operacja kolejki.');
    }

    /** Claim one step. Round-robin ordering allows short tasks between video frames. */
    private static function claim():?array {
        return store_update(self::INDEX,static function(array &$jobs){
            self::sweep($jobs,true);
            foreach($jobs as $id=>$j){
                if(!in_array($j['status'],self::ACTIVE,true)||isset($j['lease']))continue;
                $j['lease']=bin2hex(random_bytes(16));
                $j['deadline']=time()+self::LEASE;
                $j['status']='running';
                unset($jobs[$id]);
                $jobs[$id]=$j;
                try{
                    $input=store_read(self::PREFIX.$id);
                    $item=$j['kind']==='cad'?($input['encoded']??null):($input['frames'][$j['done']]??null);
                }catch(Throwable){$item=null;}
                return [$j,$item];
            }
            return null;
        });
    }
    private static function vision(array $j,string $frame):array {
        $b=self::frame($frame,$j['reference_mm']);
        [$mode,$cap]=self::plan($j['slug'],$b);
        $p=self::policy();
        if($mode!==$j['mode']||$cap>$j['frame_cap_micros']||$j['steps']>$p['max_frames']||
            self::micros($j['reserved_usd'])>self::micros((float)$p['max_job_usd']))
            return ['error'=>'policy_changed'];
        $res=Pilot36::parse($j['slug'],'vision',$b,$j['hold']??null);
        if(!$res['ok'])return ['error'=>$res['error']??'vision_failed'];
        return ['index'=>$j['done'],'model'=>$res['model'],'dsl'=>$res['data'],'reserved_usd'=>$res['reserved_usd']];
    }
    /** One CLI iteration. The CAS prevents a late result from undoing a cancellation. */
    public static function once():?array {
        if(PHP_SAPI!=='cli')fail(403,'Wymagana konsola.');
        $claim=self::claim();
        if(!$claim)return null;
        [$j,$item]=$claim;
        try{
            if(!is_string($item))$out=['error'=>'missing_input'];
            elseif($j['kind']==='cad')$out=self::cad($j['format'],base64_decode($item,true));
            else $out=self::vision($j,$item);
        }catch(InvalidArgumentException){$out=['error'=>'invalid_mesh'];}
        catch(Throwable){$out=['error'=>'processing_failed'];}
        return store_update(self::INDEX,static function(array &$jobs)use($j,$out){
            self::sweep($jobs);
            $id=$j['id'];
            if(!isset($jobs[$id]))return ['status'=>'expired'];
            $current=&$jobs[$id];
            if(($current['lease']??null)===$j['lease']){
                unset($current['lease'],$current['deadline']);
                if(isset($out['error'])){
                    self::finish($current,'failed',$out['error']);
                }else{
                    $current['done']++;
                    $current['progress']=intdiv(100*$current['done'],$current['steps']);
                    if($j['kind']==='video')$current['drafts'][]=$out;
                    if($current['done']===$current['steps']){
                        $current['result']=$j['kind']==='cad'?$out:[
                            'duration'=>$j['duration'],'frames'=>$current['drafts'],'production_approved'=>false];
                        self::finish($current,'done');
                    }
                }
            }
            return ['status'=>$current['status'],'kind'=>$current['kind'],'progress'=>$current['progress']];
        });
    }

    private static function meshCheck(bool $valid):void {
        if(!$valid)throw new InvalidArgumentException('Nieprawidłowa siatka.');
    }
    private static function lines(string $blob):Generator {
        self::meshCheck(!str_contains($blob,"\0"));
        $len=strlen($blob);
        for($from=0;$from<$len;$from=$to+1){
            $to=strpos($blob,"\n",$from);
            if($to===false)$to=$len;
            self::meshCheck($to-$from<=16384);
            $line=trim(substr($blob,$from,$to-$from));
            if($line!=='')yield $line;
        }
    }
    private static function xyz(array $tokens):array {
        self::meshCheck(count($tokens)===3);
        foreach($tokens as $i=>$value){
            self::meshCheck(is_numeric($value)&&is_finite((float)$value));
            $tokens[$i]=(float)$value;
        }
        return $tokens;
    }
    private static function obj(string $blob,callable $point):int {
        $triangles=0;$points='';$count=0;
        foreach(self::lines($blob) as $line){
            $line=trim(explode('#',$line,2)[0]);
            if($line==='')continue;
            $values=preg_split('/\s+/',$line);
            $word=array_shift($values);
            // Texture/normal data are irrelevant to an AABB. Never open external resources.
            if(in_array($word,['o','g','s','vt','vn','usemtl','mtllib'],true))continue;
            if($word==='v'){
                $points.=pack('e3',...self::xyz($values));
                $count++;
                continue;
            }
            self::meshCheck($word==='f'&&count($values)>=3);
            foreach($values as $token){
                self::meshCheck(preg_match('~^(-?\d{1,8})(?:/(?:-?\d+|(?:-?\d+)?/-?\d+))?$~D',$token,$m)===1);
                $index=(int)$m[1];
                $index=$index<0?$count+$index:$index-1;
                self::meshCheck($index>=0&&$index<$count);
                $point(...array_values(unpack('e3',$points,$index*24)));
            }
            $triangles+=count($values)-2;
        }
        return $triangles;
    }
    private static function stl(string $blob,callable $point):int {
        $len=strlen($blob);
        if($len>=84&&84+50*unpack('V',$blob,80)[1]===$len){
            for($i=84;$i<$len;$i+=50){
                $row=unpack('g12',$blob,$i);
                foreach($row as $f)self::meshCheck(is_finite($f));
                for($p=4;$p<=10;$p+=3)$point($row[$p],$row[$p+1],$row[$p+2]);
            }
            return intdiv($len-84,50);
        }
        $stage=0;$n=0;
        foreach(self::lines($blob) as $line){
            $v=preg_split('/\s+/',strtolower($line));
            switch($stage){
                case 0:self::meshCheck($v[0]==='solid');break;
                case 1:
                    if($v[0]==='endsolid'){$stage=8;continue 2;}
                    self::meshCheck(array_slice($v,0,2)===['facet','normal']);
                    self::xyz(array_slice($v,2));
                    break;
                case 2:self::meshCheck($v===['outer','loop']);break;
                case 3:case 4:case 5:
                    self::meshCheck($v[0]==='vertex');
                    $point(...self::xyz(array_slice($v,1)));
                    break;
                case 6:self::meshCheck($v===['endloop']);break;
                case 7:self::meshCheck($v===['endfacet']);$n++;$stage=1;continue 2;
                default:self::meshCheck(false);
            }
            $stage++;
        }
        self::meshCheck($stage===8);
        return $n;
    }
    private static function cad(string $format,string $bytes):array {
        $min=[INF,INF,INF];$max=[-INF,-INF,-INF];
        $point=static function(float $x,float $y,float $z)use(&$min,&$max){
            foreach([$x,$y,$z] as $i=>$f){
                $min[$i]=min($min[$i],$f);
                $max[$i]=max($max[$i],$f);
            }
        };
        $n=$format==='obj'?self::obj($bytes,$point):self::stl($bytes,$point);
        self::meshCheck($n>0);
        $size=[];
        foreach($min as $i=>$f){
            $size[$i]=$max[$i]-$f;
            self::meshCheck(is_finite($size[$i]));
        }
        return ['format'=>$format,'triangles'=>$n,'aabb'=>['min'=>$min,'max'=>$max,'size_mm'=>$size],
            'assumed_units'=>'mm','production_approved'=>false];
    }
}
