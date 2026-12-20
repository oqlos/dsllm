<?php
declare(strict_types=1);

/** Retail simulation for a published white-label storefront. No real money is moved. */
final class StudioTrade {
    private const FLOW=[
        'paid'=>['schedule'=>'scheduled'],
        'scheduled'=>['reschedule'=>'scheduled','produce'=>'production','perform'=>'performed'],
        'production'=>['pack'=>'packed'],'packed'=>['ship'=>'shipped'],
        'shipped'=>['receive'=>'received'],'performed'=>['receive'=>'received'],'received'=>['rate'=>'rated']
    ];
    private static function key(string $tenant):string{return 'studio/trade/'.$tenant;}
    private static function status(array &$order,string $state,string $event,array $details=[]):void{
        $order=array_replace($order,$details);
        $order['status']=$state;
        $order['history'][]=['status'=>$state,'at'=>gmdate('c'),'event'=>$event]+$details;
    }
    private static function publicOrder(array $o):array{
        return array_diff_key($o,array_flip(['buyer','offer_id','idem','payment']));
    }
    public static function completedCount(array $actor):int {
        if(($actor['role']??'')!=='customer')return 0;
        $db=store_read(self::key(Studio::tenant($actor)));
        $n=0;
        foreach($db['shops']??[] as $orders)foreach($orders as $row){
            if($row['buyer']===$actor['sub']&&in_array($row['status'],['received','rated'],true))$n++;
        }
        return $n;
    }
    public static function handle(?array $actor,string $slug,array $op):array {
        $meta=StudioRelease::live($slug);
        $tenant=$meta['tenant'];
        $plan=$meta['plan'];
        $role=$actor['role']??'guest';
        $sub=$actor['sub']??'';
        $seller=$role==='business'&&$sub===$meta['seller'];
        $customer=$role==='customer';
        Studio::check(!$actor||$role==='guest'||Studio::tenant($actor)===$tenant,404);
        $act=$op['action']??null;
        Studio::check(is_string($act)&&strlen(json_data($op))<=1024);
        if($role==='business'||$customer) Studio::guard($actor,'orders.read');
        if($role==='business') Studio::guard($actor,$act==='list'?'business.read':'business.write');
        $provider=Sales::provider($tenant,$plan);
        $items=Studio::resource('catalog')[$plan];
        $key=self::key($tenant);
        if($act==='list'){
            $orders=[];
            foreach(array_reverse(store_read($key)['shops'][$slug]??[]) as $o){
                if($seller||($customer&&$o['buyer']===$sub))$orders[]=self::publicOrder($o);
                if(count($orders)>=100)break;
            }
            return compact('slug','plan','items','orders','provider')+[
                'revision'=>$meta['revision'],'color'=>$meta['color'],'name'=>$meta['name'],
                'role'=>$seller?'seller':($customer?'customer':'visitor'),'simulation'=>true
            ];
        }
        Studio::check(($seller||$customer)&&empty($actor['reviewer']),403,'Ta czynność wymaga konta sprzedawcy lub klienta.');
        return store_update($key,function(array &$db)use($act,$customer,$seller,$sub,$items,$provider,$plan,$slug,$op,$meta){
            $db['shops'][$slug]??=[];
            $orders=&$db['shops'][$slug];
            if($act==='order'){
                Studio::check($customer,403);Studio::params($op,['action','sku','request_id']);
                Studio::check(is_string($op['request_id'])&&preg_match('/^[a-zA-Z0-9_-]{12,64}$/D',$op['request_id']));
                Studio::check(is_string($op['sku']));
                $item=array_column($items,null,'sku')[$op['sku']]??null;Studio::check((bool)$item);
                $idem=hash('sha256',json_data([$sub,$op['request_id']]));
                foreach($orders as $o)if($o['idem']===$idem){
                    Studio::check($o['sku']===$op['sku'],409,'Inny produkt dla tego samego identyfikatora.');
                    return self::publicOrder($o);
                }
                $id=bin2hex(random_bytes(16));
                $o=$item+['buyer'=>$sub,'id'=>$id,'idem'=>$idem,'provider'=>$provider,'offer_id'=>$meta['offer_id'],
                    'currency'=>'PLN','version'=>1,'revision'=>$meta['revision'],'fee_minor'=>0,'held_minor'=>0,'seller_minor'=>0,'history'=>[]];
                self::status($o,'created','order');
                $orders[$id]=$o;
                return self::publicOrder($o);
            }
            $extra=match($act){'schedule','reschedule'=>['day'],'ship'=>['tracking'],'rate'=>['stars'],default=>[]};
            Studio::params($op,['action','id',...$extra]);
            $id=$op['id'];Studio::check(is_string($id)&&preg_match('/^[a-f0-9]{32}$/D',$id));
            Studio::check(isset($orders[$id])&&($seller||$orders[$id]['buyer']===$sub),404,'Nie ma takiego zamówienia.');
            $o=&$orders[$id];
            Studio::check(in_array($act,['checkout','receive','rate'],true)?$customer:$seller,403,'Wymagane inne uprawnienia.');
            $state=$o['status'];
            if($act==='checkout'){
                Studio::check($state==='created',409);
                if(($o['payment']['expires']??0)<=time()) $o['payment']=['token'=>bin2hex(random_bytes(32)),'expires'=>time()+900];
                return ['url'=>origin().'/shop-pay/'.$slug.'/'.$o['payment']['token'],'provider'=>$o['provider'],'simulation'=>true];
            }
            if($act==='refund'){
                if($state!=='refunded'){
                    Studio::check(in_array($state,['paid','scheduled','production','packed','shipped','performed'],true),409);
                    self::status($o,'refund_requested','refund');
                    self::status($o,'refunded','mock_confirmation',['held_minor'=>0,'refund_minor'=>$o['amount_minor']]);
                }
                return self::publicOrder($o);
            }
            $next=self::FLOW[$state][$act]??null;
            Studio::check($next!==null,409,'Sprawdź etap zamówienia.');
            $details=[];
            if(in_array($act,['schedule','reschedule'],true)){
                $day=$op['day'];
                Studio::check(is_string($day)&&preg_match('/^\d{4}-\d{2}-\d{2}$/D',$day));
                $tz=new DateTimeZone('Europe/Warsaw');$date=DateTimeImmutable::createFromFormat('!Y-m-d',$day,$tz);$today=new DateTimeImmutable('today',$tz);
                Studio::check($date!==false&&$date->format('Y-m-d')===$day&&$date>=$today&&$date<=$today->modify('+365 days')&&$day!==($o['day']??''));
                $details['day']=$day;
            }
            if($act==='produce'||$act==='perform')Studio::check(($act==='perform')===($plan==='service'),409);
            if($act==='ship'){
                Studio::check(is_string($op['tracking'])&&preg_match('/^[A-Za-z0-9-]{6,40}$/D',$op['tracking']));
                $details['tracking']=$op['tracking'];
            }
            if($act==='receive'){
                $confirmation=['amount_minor'=>$o['amount_minor'],'at'=>gmdate('c'),'confirmation'=>'customer','currency'=>'PLN','day'=>$o['day'],
                    'order_id'=>$id,'schema'=>'wdrozenie.receipt/1','shop'=>$slug,'simulation'=>true,'sku'=>$o['sku'],'tracking'=>$o['tracking']??null];
                $split=fees($o['amount_minor']);
                $o['confirmation']=$confirmation;
                $details=['receipt'=>hash('sha256',json_data($confirmation)),'fee_minor'=>$split['fee_grosz'],'seller_minor'=>$split['seller_grosz'],'held_minor'=>0];
            }
            if($act==='rate'){
                Studio::check(is_int($op['stars'])&&$op['stars']>0&&$op['stars']<=5);
                $details['stars']=$op['stars'];
            }
            self::status($o,$next,$act,$details);
            return self::publicOrder($o);
        });
    }
    public static function payment(string $method,?array $actor,string $slug,string $token,array $op):array {
        $a=require_actor($actor,'customer');Studio::guard($a,'orders.read');Studio::check(empty($a['reviewer']),403);
        $tenant=Studio::tenant($a);$meta=StudioRelease::live($slug);
        Studio::check($tenant===$meta['tenant'],404);
        $key=self::key($tenant);
        $read=function(array $db)use($a,$token,$slug){
            foreach($db['shops'][$slug]??[] as $o){
                if($o['buyer']===$a['sub']&&isset($o['payment'])&&hash_equals($o['payment']['token'],$token)){
                    Studio::check($o['payment']['expires']>time(),409,'Sesja płatności wygasła.');
                    return $o;
                }
            }
            fail(404,'Nie znaleziono płatności.');
        };
        if($method==='GET'){
            $o=$read(store_read($key));
            $return='/shop/'.$slug;
            $html='<!doctype html><html lang="pl"><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Potwierdzenie płatności</title><link rel="stylesheet" href="/p0.css"><main><article><small>SYMULACJA · '.h(strtoupper($o['provider'])).'</small><h1>'.h($o['name']).'</h1><p>Kwota '.number_format($o['amount_minor']/100,2,',',' ').' zł. Nie pobieramy środków.</p>';
            if($o['status']==='created')$html.='<form method="post"><input type="hidden" name="_csrf" value="'.h(csrf()).'"><button name="action" value="pay">Potwierdź płatność testową</button></form>';
            $html.='<p><a href="'.$return.'">Wróć do sklepu</a></p></article></main></html>';
            respond($html,'text/html; charset=utf-8',null,200,['Referrer-Policy'=>'strict-origin']);
        }
        Studio::check(in_array($op['action']??null,['pay','replay'],true));
        $result=store_update($key,function(array &$db)use($read,$slug,$op){
            $id=$read($db)['id'];$o=&$db['shops'][$slug][$id];
            if($o['status']==='created'){
                Studio::check($op['action']==='pay',409);
                self::status($o,'paid','payment_confirmed',['held_minor'=>$o['amount_minor']]);
            }
            return ['status'=>$o['status'],'webhook_status'=>200,'simulation'=>true];
        });
        if(str_starts_with($_SERVER['CONTENT_TYPE']??'','application/x-www-form-urlencoded'))redirect('/shop/'.$slug);
        return $result;
    }
}
