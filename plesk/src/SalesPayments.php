<?php
declare(strict_types=1);

trait SalesPayments
{
    /** A local settlement requires a signed mock receipt pinned to this specific order. */
    private static function validPayment(array $o): bool
    {
        if (($o['status'] ?? '')!=='paid' || ($o['payment']['status'] ?? '')!=='paid' ||
            $o['payment']['refunded_minor']!==0 || $o['payment']['amount_minor']!==$o['amount_minor'] ||
            $o['provider']!==$o['payment']['provider'] || !self::invoiceValid($o)) return false;
        $event=self::paymentEvent($o);
        return hash_equals(self::receiptMac($event),$o['confirmation'] ?? '');
    }

    private static function paymentEvent(array $o): array
    {
        return [
            'id'=>$o['checkout']['id'],'order'=>$o['id'],'tenant'=>$o['tenant'],'business_sub'=>$o['business_sub'],
            'provider'=>$o['provider'],'amount_minor'=>$o['amount_minor'],'currency'=>'PLN','status'=>'paid',
            'invoice'=>$o['invoice']['approval'],'simulation'=>true,
        ];
    }

    private static function receiptMac(array $event): string
    {
        // Only the sandbox produces the receipt. This is not a processor's external webhook API.
        return hash_hmac('sha256',json_data($event),secret('sales:mock:'.$event['provider']));
    }

    private static function checkpoint(array &$db,array &$o): void
    {
        $id=$o['id'];
        if (!$o['partner'] || isset($db['claims'][$id])) return;
        $c=self::subset($o,'id plan title campaign net_minor cost_minor profit_minor partner_bps terms_sha256');
        $db['claims'][$id]=$c+[
            'status'=>'pending','sales_minor'=>$o['amount_minor'],'partner_sub'=>$o['partner'],
            'amount_minor'=>$o['partner_minor'],'original_minor'=>$o['partner_minor'],'clawback_minor'=>0,
            'refunded_minor'=>0,'document'=>null,'settled_at'=>null,'created_at'=>gmdate('c')
        ];
        self::event($db,$o['partner'],$id,'commission',$o['partner_minor']);
    }

    private static function checkoutOrder(array $db, array $a, string $provider, string $token): array
    {
        self::authorize($a,['business'],'portal.pay billing.read payments.read');
        $id=$db['sessions'][$token] ?? null;
        $o=$db['orders'][$id] ?? null;
        self::check($o && self::visible($a,$o) && $o['provider']===$provider && $o['checkout']['id']===$token,404);
        self::check($o['checkout']['exp']>=time(),409,'Sesja płatności wygasła.');
        return $o;
    }

    private static function payPage(array $o): never
    {
        $title=match($o['provider']){'stripe'=>'Stripe','payu'=>'PayU','p24'=>'Przelewy24'};
        $btn=$o['status']==='invoiced'
            ? '<form method="post"><input type="hidden" name="_csrf" value="'.h(csrf()).'"><button name="action" value="pay">Potwierdź płatność testową</button></form>'
            : '<p>Płatność została już obsłużona.</p>';
        self::page($title.' · płatność testowa',$o['title']."\n".self::money($o['amount_minor'])."\nNie pobieramy środków.",$btn);
    }

    private static function callback(array &$db,array $a,string $provider,string $token,array $b): array
    {
        self::fields($b,'action');
        $op=$b['action'];
        self::check(in_array($op,['pay','delay','settle','replay','wrong_amount','bad_signature'],true),422);
        $id=self::checkoutOrder($db,$a,$provider,$token)['id'];
        $o=&$db['orders'][$id];
        self::check(self::invoiceValid($o));
        if ($op==='replay') {
            self::check(isset($o['confirmation']));
            return ['status'=>$o['status'],'webhook_status'=>200,'simulation'=>true];
        }
        if ($o['status']==='paid' && in_array($op,['pay','settle'],true)) {
            self::check(self::validPayment($o));
            return ['status'=>'paid','webhook_status'=>200,'simulation'=>true];
        }
        self::check($o['status']==='invoiced');
        if ($op==='delay') {
            $o['checkout']['pending']=true;
            return ['status'=>'pending','simulation'=>true];
        }
        if ($op==='settle') self::check(!empty($o['checkout']['pending']));
        $event=self::paymentEvent($o);
        if ($op==='wrong_amount') ++$event['amount_minor'];
        $mac=$op==='bad_signature' ? '' : self::receiptMac($event);
        if (!hash_equals(self::receiptMac($event),$mac)) return ['status'=>'pending','webhook_status'=>403,'simulation'=>true];
        if ($event!==self::paymentEvent($o)) return ['status'=>'pending','webhook_status'=>409,'simulation'=>true];
        $o['confirmation']=$mac;
        $o['paid_at']=gmdate('c');
        $o['payment']=self::subset($event,'provider amount_minor currency status simulation')+['refunded_minor'=>0,'at'=>$o['paid_at']];
        $o['status']='paid';
        self::check(self::validPayment($o));
        self::event($db,$a['sub'],$id,'paid',$o['amount_minor']);
        self::checkpoint($db,$o);
        return ['status'=>'paid','webhook_status'=>200,'simulation'=>true];
    }

    private static function payments(array &$db,array &$o,array $a,string $op,array $b): array
    {
        $id=$o['id'];
        if ($op==='invoices/checkout') {
            self::authorize($a,['business'],'portal.pay billing.read payments.read');
            self::fields($b,'');
            self::check($o['status']==='invoiced' && self::invoiceValid($o));
            if (($o['checkout']['exp'] ?? 0)<time()) {
                if (isset($o['checkout'])) unset($db['sessions'][$o['checkout']['id']]);
                $token=bin2hex(random_bytes(16));
                $db['sessions'][$token]=$id;
                $o['checkout']=['id'=>$token,'provider'=>$o['provider'],'exp'=>time()+1800,'simulation'=>true];
            }
            return $o['checkout']+['url'=>origin('wdrozenia').'/'.$o['provider'].'/'.$o['checkout']['id']];
        }
        if ($op==='offers/refund') {
            self::authorize($a,['admin'],'portal.settle',true);
            self::fields($b,'');
            if ($o['status']==='refunded') return self::offerView($o,$a);
            self::check(self::validPayment($o));
            $o['status']=$o['payment']['status']='refunded';
            $o['payment']['refunded_minor']=$o['amount_minor'];
            $o['refunded_at']=gmdate('c');
            self::event($db,$o['business_sub'],$id,'refunded',$o['amount_minor']);
            if (isset($db['claims'][$id])) {
                $c=&$db['claims'][$id];
                $c['refunded_minor']=$o['amount_minor'];
                $c['amount_minor']=0;
                $c['status']=$c['settled_at']?'clawback':'cancelled';
                $c['clawback_minor']=$c['settled_at']?$c['original_minor']:0;
                self::event($db,$o['partner'],$id,$c['status'],$c['original_minor']);
            }
            return self::offerView($o,$a);
        }
        self::check(isset($db['claims'][$id]),404,'Brak prowizji.');
        self::check(self::validPayment($o));
        $c=&$db['claims'][$id];
        if ($op==='commissions/document') {
            self::authorize($a,['partner'],'settlements.read');
            self::fields($b,'number issued_on');
            $number=self::label($b['number'],1,64);
            $day=$b['issued_on'];
            self::check(is_string($day) && preg_match('/^(\d{4})-(\d{2})-(\d{2})$/D',$day,$m) && checkdate((int)$m[2],(int)$m[3],(int)$m[1]),422);
            $doc=['number'=>$number,'issued_on'=>$day];
            if ($c['document']===$doc) return $c;
            self::check($c['status']==='pending');
            $key=self::digest([$a['org_id'],mb_strtolower($number)]);
            self::check(!isset($db['documents'][$key]),409,'Numer dokumentu już przypisano.');
            $db['documents'][$key]=$id;
            $c['status']='documented';
            $c['document']=$doc;
            self::event($db,$a['sub'],$id,'documented');
        } else {
            self::authorize($a,['admin'],'portal.settle settlements.read',true);
            self::fields($b,'reference');
            $reference=self::label($b['reference'],3,96);
            if ($c['status']==='settled' && $c['reference']===$reference) return $c;
            self::check($c['status']==='documented' && !empty($c['document']),409,'Przekaż dokument rozliczeniowy partnera.');
            self::check(($db['accepted'][$o['partner']][$o['terms_sha256']]['org_id'] ?? null)===$o['partner_org']);
            $key=self::digest(mb_strtolower($reference));
            self::check(!isset($db['receipts'][$key]),409,'Referencję już przypisano.');
            $db['receipts'][$key]=$id;
            $c['status']='settled';
            $c['reference']=$reference;
            $c['settled_at']=gmdate('c');
            self::event($db,$c['partner_sub'],$id,'settled',$c['amount_minor']);
        }
        return $c;
    }
}
