<?php
declare(strict_types=1);
/** Disposable test instance only. No external networking, Docker or Python. */
if(PHP_SAPI!=='cli')exit(1);
require __DIR__.'/../src/Core.php';
function must34(bool $v,string $why):void{if(!$v)throw new RuntimeException($why);}
final class Web34 {
    private array $cookies=[];
    public function __construct(public string $portal='szybkawycena'){}
    public function open(string $path,?array $input=null,int $expected=200,bool $form=false):array{
        $url=str_starts_with($path,'/')?origin($this->portal).$path:$path;
        must34((bool)preg_match('~^http://127\.0\.0\.1:841[1-4]/~D',$url),'Adres spoza laboratorium');
        $base=substr($url,0,strpos($url,'/',8));
        $headers=['Connection: close','Origin: '.$base,'X-DSLLM: 1'];
        if(isset($this->cookies[$base]))$headers[]='Cookie: '.$this->cookies[$base];
        $o=['method'=>$input===null?'GET':'POST','follow_location'=>0,'ignore_errors'=>true,'timeout'=>40,'protocol_version'=>1.1];
        if($input!==null){
            $headers[]='Content-Type: '.($form?'application/x-www-form-urlencoded':'application/json');
            $o['content']=$form?http_build_query($input):json_data((object)$input);
        }
        $o['header']=implode("\r\n",$headers);
        $raw=file_get_contents($url,false,stream_context_create(['http'=>$o]));
        $status=(int)explode(' ',$http_response_header[0]??'HTTP 0')[1];$location='';
        foreach($http_response_header??[] as $h){
            if(stripos($h,'Set-Cookie: ')===0)$this->cookies[$base]=explode(';',substr($h,12))[0];
            if(stripos($h,'Location: ')===0)$location=trim(substr($h,10));
        }
        must34($status===$expected,explode('?',$path)[0].' HTTP '.$status.' zamiast '.$expected.' '.($status>=400?substr((string)$raw,0,180):''));
        return [$raw,$location];
    }
    public function api(string $path,?array $in=null,int $status=200):array{return json_decode($this->open($path,$in,$status)[0],true,64,JSON_THROW_ON_ERROR);}
    public function login(string $name,string $query=''):array{
        [, $url]=$this->open('/auth/start'.$query,null,302);
        [$page]=$this->open($url);
        $fields=['user'=>$name,'password'=>Auth::code()];
        foreach(['ticket','_csrf'] as $k){
            must34((bool)preg_match('/name="'.$k.'" value="([^"]+)"/',$page,$m),'Brak pola formularza');
            $fields[$k]=$m[1];
        }
        [,$cb]=$this->open(origin('personauth').'/authorize',$fields,303,true);
        [,$back]=$this->open($cb,null,303);
        if(str_starts_with($query,'?shop='))must34($back==='/zakupy/'.substr($query,6),'Nieprawidłowy powrót ze sklepu');
        $this->open($cb,null,403);
        $a=$this->api('/auth/me')['actor'];
        must34($a['sub']==='p0-'.$name,'Nieprawidłowe konto');
        return $a;
    }
}
function suite34(bool $recheck):void{
    foreach(['wdrozenia','application','szybkawycena'] as $site){
        $guest=new Web34($site);
        $health=$guest->api('/healthz');
        must34($health['runtime']==='php'&&$health['test_fee_grosz']===800,'Środowisko PHP');
        must34($guest->api('/api/apps/'.$site.'/config')['platform']===$site,'Widok portalu');
        $guest->open('/src/Core.php',null,404);
        echo 'PORTAL '.$site.' '.$health['fees']." OK\n";
    }
    $cases=[
        ['kuchnie-poznan','korpus',149900,'',['assembly'=>true,'slot'=>'12:00'],'pay ship deliver approve finish receive'],
        ['cnc-lodz','panel',42500,'2',['revision'=>'corrected'],'pay ship deliver receive'],
        ['cnc-lodz','uchwyt',3900,'2',['point'=>'LOD01A'],'pay ship deliver receive'],
        ['serwis-gdansk','opony',24000,'3',['slot'=>'09:00'],'pay finish receive']
    ];
    $total=0;$commission=0;
    $day=(new DateTimeImmutable('+7 days',new DateTimeZone('Europe/Warsaw')))->format('Y-m-d');
    foreach($cases as [$slug,$sku,$price,$suffix,$extra,$actions]){
        $b=new Web34;$s=new Web34;$other=new Web34;
        $b->login('customer'.$suffix,'?shop='.$slug);
        $s->login('business'.$suffix);
        $other->login('customer'.($suffix===''?'2':''));
        $path='/api/p1/commerce/'.$slug;
        $url=$path.'/orders';
        $before=array_column($b->api($path.'/catalog')['items'],null,'id')[$sku];
        must34($before['price_grosz']===$price,'Cena z katalogu');
        $q=['item_id'=>$sku,'text'=>'Próba PHP 34 · '.$sku]+$extra;
        if(isset($q['slot']))$q['day']=$day;
        $body=$q+['request_id'=>'dsllm34-checkout-'.$sku];
        if(!$recheck){
            must34($b->api($path.'/plan',$q)['plan']['decision']==='suggest','Plan zakupu');
            $b->open($url,$body+['price_grosz'=>1],422);
            $o=$b->api($url,$body);
            must34($o['stage']==='draft'&&$o['id']===$b->api($url,$body)['id'],'Idempotencja');
            $b->open($url,['text'=>'inna treść']+$body,409);
            $u=$url.'/'.$o['id'];
            $other->open($u.'/file',null,404);
            $b->open($u,['action'=>'receive'],409);
            foreach(explode(' ',$actions) as $act){
                $o=(in_array($act,['pay','receive'],true)?$b:$s)->api($u,['action'=>$act]);
                if($act==='pay')$b->open($u,['action'=>'pay'],409);
                if($act!=='receive')must34($o['seller_grosz']===0&&$o['fee_grosz']===0,'Zbyt wczesne rozliczenie');
            }
            $after=array_column($b->api($path.'/catalog')['items'],null,'id')[$sku];
            must34($after['stock']===$before['stock']-1,'Stan produktu');
        }
        $orders=array_values(array_filter($b->api($url)['orders'],fn($v)=>$v['item_id']===$sku&&$v['stage']==='received'));
        must34(count($orders)===1,'Odczyt po zapisie');
        $o=$orders[0];
        $list=$s->api($path.'/marketplace')['orders'];
        must34(count(array_filter($list,fn($v)=>$v['order_id']===$o['id']))===1,'Zamówienie Base');
        $raw=$b->open($url.'/'.$o['id'].'/file')[0];
        [$p,$state,$files]=SvgDoc::unpack(SvgDoc::verify($raw));
        $data=json_decode($files['Zamowienie.json'],true,32,JSON_THROW_ON_ERROR);
        must34($data['id']===$o['id']&&$data['price_grosz']===$price&&!isset($data['owner'])&&$o['seller_grosz']+$o['fee_grosz']===$price,'Kwota lub dokument');
        if($sku==='panel')must34(hash('sha256',$files['Panel.dxf'])===$data['sha256'],'Rysunek DXF');
        if($slug==='cnc-lodz')must34(strlen($o['tracking_id'])===24&&$o['payment']==='inpost_pay','InPost');
        if($sku==='opony')must34(!$o['tracking_id'],'Rezerwacja');
        if($sku==='korpus')must34($o['assembly_done']===true,'Montaż');
        if(getenv('SW_EXPORT_DIR'))file_put_contents(getenv('SW_EXPORT_DIR').'/Zamowienie-'.$sku.'.svgdoc.svg',$raw);
        $total+=$price;$commission+=$o['fee_grosz'];
        echo ($recheck?'READ':'CHECKOUT')." $slug $sku $price SVGDoc PASS\n";
    }
    must34($total===220300&&$commission===17624,'Suma');
    echo "HTTP34 PASS 3/3 stores 4/4 orders total=220300 fee=17624 PLN grosz\n";
}
if(realpath($_SERVER['SCRIPT_FILENAME'])===__FILE__)suite34(in_array('--recheck',$argv,true));
