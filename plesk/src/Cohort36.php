<?php
declare(strict_types=1);
/** One observation per pseudonymous account or imported case. Finance is operator-only. */
final class Cohort36 {
    private const CHANNELS=['direct','partner','social','search'];
    private const MONEY=['estimate_gr','final_gr','service_gr','marketing_gr','income_gr'];
    public static function clean(array $row,array $shop,int $now):?array {
        if(($row['consent']??null)!==true)return null;
        Studio::params($row,['consent','version','channel','at','new',...self::MONEY]);
        Pilot36::check(in_array($row['version'],array_column($shop['variants'],'version'),true)&&
          in_array($row['channel'],self::CHANNELS,true)&&is_bool($row['new'])&&is_int($row['at'])&&$row['at']<=$now&&$row['at']>0);
        foreach(self::MONEY as $key)Pilot36::check(is_int($row[$key])&&$row[$key]>=0&&$row[$key]<=100000000);
        Pilot36::check(($row['final_gr']===0&&$row['income_gr']===0&&!$row['new'])||($row['final_gr']>0&&$row['estimate_gr']>0));
        return $row;
    }
    private static function stats(array $rows,array $p):array{
        $n=count($rows);$quoted=$paid=$new=$cost=$spend=$income=0;$err=0.;
        foreach($rows as $r){
            $quoted+=(int)($r['estimate_gr']>0);
            if($r['final_gr']>0){
                $paid++;$new+=(int)$r['new'];
                $err+=abs($r['estimate_gr']-$r['final_gr'])/$r['final_gr'];
            }
            $cost+=$r['service_gr'];$spend+=$r['marketing_gr'];$income+=$r['income_gr'];
        }
        $net=$income-$cost-$spend;
        $why=[];
        if($n<$p['min_consented']||$paid<$p['min_paid'])$why[]='sample';
        if($paid&&$err/$paid>$p['max_mape'])$why[]='error';
        if($paid&&$net/$paid<$p['min_contribution_per_order_gr'])$why[]='margin';
        if(!$new)$why[]='acquisition';
        return ['n'=>$n,'quotes'=>$quoted,'paid'=>$paid,'new'=>$new,'mape'=>$paid?round($err/$paid,6):null,
          'service_gr'=>$cost,'service_per_visit_gr'=>$n?round($cost/$n,2):null,'marketing_gr'=>$spend,'income_gr'=>$income,
          'cac_gr'=>$new?round($spend/$new,2):null,'net_gr'=>$net,'per_order_gr'=>$paid?round($net/$paid,2):null,
          'decision'=>!$why?'expand':(in_array('sample',$why,true)||!$new?'hold':'revise'),'why'=>$why];
    }
    public static function report(string $slug,array $rows,int $now,string $source):array{
        $p=Pilot36::config()['evaluation'];$shop=Pilot36::slug($slug);$start=$now-$p['days']*86400;
        $all=$groups=[];
        foreach($rows as $row){
            $r=self::clean($row,$shop,$now);
            if(!$r||$r['at']<$start)continue;
            $all[]=$r;$groups[$r['version'].'/'.$r['channel']][]=$r;
        }
        ksort($groups);
        return ['source'=>$source,'slug'=>$slug,'from'=>gmdate('c',$start),'until'=>gmdate('c',$now),'policy'=>$p,
          'summary'=>self::stats($all,$p),'groups'=>array_map(fn($g)=>self::stats($g,$p),$groups)];
    }
    public static function sample(string $slug,int $now):array{
        $rows=[];$k=array_search($slug,array_values(Studio::PROFILES),true);
        foreach(['A1','B1'] as $v)foreach(['partner','search'] as $ch)for($i=0;$i<120;$i++){
            $q=$i<85;$paid=$i<($k===2?3:($v==='A1'?27:36));
            $rows[]=['at'=>$now-($i+1)*19300,'consent'=>$i<115,'channel'=>$ch,'version'=>$v,'new'=>$paid&&$i%5!==0,
              'estimate_gr'=>$q?(int)(10000+($k===1?1500:300)+($v==='A1'?200:0)):0,'final_gr'=>$paid?10000:0,
              'marketing_gr'=>$ch==='partner'?15:30,'service_gr'=>24,'income_gr'=>$paid?800:0];
        }
        return $rows;
    }
    private static function current(array $db,array $shop):array{
        $key=$db['active']??'A';
        return ['revision'=>$db['revision']??0,'active'=>$key,'variant'=>$shop['variants'][$key]];
    }
    public static function prune(array &$db,int $now):void{
        $since=$now-Pilot36::config()['evaluation']['days']*86400;
        foreach(['visits','import'] as $group)foreach($db[$group]??[] as $id=>$row)
            if($row['at']<$since)unset($db[$group][$id]);
    }
    public static function route(string $slug,string $op,string $method,array $b,?array $actor):array{
        $shop=Pilot36::slug($slug);$now=time();
        $key='p2/cohorts/'.Studio::tenant($actor).'/'.$slug;
        if(site()==='szybkawycena'){
            if($op==='cohort/active'&&$method==='GET'){
                $db=store_read($key);
                $recorded=in_array($actor['role']??'guest',['customer','business'],true)&&isset($db['visits'][Pilot36::owner($actor,$slug)]);
                return self::current($db,$shop)+['recorded'=>$recorded];
            }
            Pilot36::check($op==='cohort/visit'&&$method==='POST', 'Nieznana operacja.',404);
            $owner=Pilot36::owner(require_actor($actor,'customer','business'),$slug);
            return store_update($key,static function(&$db)use($b,$shop,$owner,$now,$slug){
                self::prune($db,$now);
                if(($b['consent']??null)===false){unset($db['visits'][$owner]);return ['recorded'=>false];}
                Pilot36::check(($b['consent']??null)===true,'Wymagana zgoda.',403);
                $active=self::current($db,$shop);
                Pilot36::check(($b['revision']??null)===$active['revision'],'Wariant zmienił się. Odśwież stronę.',409);
                $quote=0;
                if(isset($b['dsl'])){
                    Pilot36::check(is_array($b['dsl']));
                    try{$quote=Pilot36::priced($slug,$b['dsl'])['quote']['gross_gr'];}
                    catch(InvalidArgumentException){fail(422,'Sprawdź płytę.');}
                }
                if(!isset($db['visits'][$owner]))Pilot36::check(count($db['visits']??[])<20000,'Limit zestawienia.',429);
                $db['visits'][$owner]=self::clean(['consent'=>true,'version'=>$active['variant']['version'],'at'=>$now,
                  'channel'=>$b['channel']??'direct','estimate_gr'=>$quote,'new'=>false,'final_gr'=>0,'service_gr'=>0,'marketing_gr'=>0,'income_gr'=>0],$shop,$now);
                return ['recorded'=>true];
            });
        }
        $a=require_actor($actor,'admin');Studio::guard($a,'portal.stats');
        if($method==='GET'&&$op==='cohort/report'){
            $source=$_GET['source']??'visits';$db=store_read($key);
            $rows=match($source){'simulation'=>self::sample($slug,$now),'visits','import'=>$db[$source]??[],default=>fail(422,'Sprawdź źródło.')};
            return self::report($slug,$rows,$now,$source)+self::current($db,$shop)+['import_revision'=>$db['import_revision']??0,'versions'=>$shop['variants'],'last'=>array_slice($db['history']??[],-6)];
        }
        Pilot36::check($method==='POST'&&in_array($op,['cohort/publish','cohort/rollback','cohort/import'],true),'Nieznana operacja.',404);
        Studio::guard($a,'core.admin');Studio::recent($a);
        return store_update($key,static function(&$db)use($shop,$b,$op,$a,$now,$slug){
            self::prune($db,$now);$prev=self::current($db,$shop);
            if($op==='cohort/import'){
                Studio::params($b,['rows','approved','revision']);
                Pilot36::check($b['approved']===true&&is_array($b['rows'])&&array_is_list($b['rows'])&&count($b['rows'])<=10000);
                Pilot36::check($b['revision']===($db['import_revision']??0),'Konflikt danych.',409);
                $db['import']=[];$db['import_revision']=$b['revision']+1;
                foreach($b['rows'] as $row){
                    Pilot36::check(is_array($row));
                    if($clean=self::clean($row,$shop,$now))$db['import'][]=$clean;
                }
                self::prune($db,$now);
                return ['count'=>count($db['import']),'revision'=>$db['import_revision']];
            }
            Studio::params($b,['approved','revision'],['variant']);
            Pilot36::check($b['approved']===true,'Potwierdź publikację.',403);
            Pilot36::check($b['revision']===$prev['revision'],'Zmieniła się wersja. Odśwież stronę.',409);
            $to=$op==='cohort/publish'?($b['variant']??null):($db['previous']??null);
            Pilot36::check(is_string($to)&&isset($shop['variants'][$to])&&$to!==$prev['active'],'Wybierz inny wariant.');
            $db['previous']=$prev['active'];$db['active']=$to;$db['revision']=$prev['revision']+1;
            $db['history'][]=['revision'=>$db['revision'],'at'=>gmdate('c',$now),'operation'=>$op,'to'=>$to,
              'operator'=>substr(Pilot36::owner($a,$slug),0,16),'version'=>$shop['variants'][$to]['version']];
            return self::current($db,$shop);
        });
    }
}
