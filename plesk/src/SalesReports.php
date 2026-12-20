<?php
declare(strict_types=1);

trait SalesReports
{
    private const RETENTION_DAYS = 30;
    private const MAX_EVENTS = 120;

    private static function visibleLink(array $a, array $link): bool
    {
        return $a['role']==='admin' || ($a['role']==='partner' && $link['owner']===$a['sub'] && $link['org_id']===$a['org_id']);
    }

    private static function linkView(array $link): array
    {
        $url = origin('wdrozenia').'/r/'.$link['code'];
        $active = $link['active'] && $link['sha']===self::terms()['sha256'];
        $title = self::plans()[$link['plan']]['title'];
        return self::subset($link,'code plan channel campaign created_at') + [
            'active'=>$active, 'url'=>$url, 'share'=>$active ? [
                'text'=>"Reklama · $title · $url",
                'linkedin'=>'https://www.linkedin.com/sharing/share-offsite/?url='.rawurlencode($url),
                'facebook'=>'https://www.facebook.com/sharer/sharer.php?u='.rawurlencode($url),
                'email'=>'mailto:?subject='.rawurlencode('Reklama · '.$title).'&body='.rawurlencode($url)
            ] : (object)[],
        ];
    }

    private static function prune(array &$db): void
    {
        $until = time() - self::RETENTION_DAYS * 86400;
        foreach ($db['traffic'] ?? [] as $code => $events) {
            foreach ($events as $key => $ts) if ($ts < $until) unset($db['traffic'][$code][$key]);
        }
        foreach ($db['withdrawn'] ?? [] as $code => $keys) {
            foreach ($keys as $key => $ts) if ($ts < time()) unset($db['withdrawn'][$code][$key]);
        }
        foreach ($db['limited'] ?? [] as $code => $days) {
            foreach ($days as $day => $n) if ($day <= gmdate('Y-m-d',$until)) unset($db['limited'][$code][$day]);
        }
    }

    private static function track(array &$db, array $actor, array $b, bool $withdraw): array
    {
        Studio::guard($actor,'portal.plans');
        self::fields($b,$withdraw ? 'code session' : 'code event session consent');
        $code = self::code($b['code']);
        self::check(is_string($b['session']) && preg_match('/^[a-zA-Z0-9_-]{12,96}$/D',$b['session']),422);
        $reply = ['ok'=>true,'recorded'=>false];
        $session = hash_hmac('sha256',json_data([$actor['tenant'],$code,$b['session']]),secret('traffic'));
        if ($withdraw) {
            if (!isset($db['links'][$code])) return $reply;
            $removed = false;
            foreach (['visit','click','interaction'] as $type) {
                if (isset($db['traffic'][$code]["$type.$session"])) {
                    $removed = true;
                    unset($db['traffic'][$code]["$type.$session"]);
                }
            }
            if ($removed || count($db['withdrawn'][$code] ?? []) < self::MAX_EVENTS) {
                $db['withdrawn'][$code][$session] ??= time()+($removed ? self::RETENTION_DAYS*86400 : 300);
            }
            return $reply;
        }
        self::check(in_array($b['event'],['click','visit','interaction'],true) && is_bool($b['consent']),422);
        if (!$b['consent']) return $reply;
        self::link($db,$code);
        $entry = $b['event'].'.'.$session;
        if (isset($db['traffic'][$code][$entry]) || isset($db['withdrawn'][$code][$session])) return $reply;
        $recent = count(array_filter($db['traffic'][$code] ?? [],fn($ts)=>$ts>time()-60));
        if ($recent >= self::MAX_EVENTS) {
            $day = gmdate('Y-m-d');
            $db['limited'][$code][$day] = ($db['limited'][$code][$day] ?? 0)+1;
            return $reply+['limited'=>true];
        }
        $db['traffic'][$code][$entry] = time();
        return ['ok'=>true,'recorded'=>true];
    }

    private static function trends(array $db, array $a): array
    {
        self::authorize($a,['admin','partner'],'portal.stats');
        $days = filter_var($_GET['days'] ?? '14',FILTER_VALIDATE_INT);
        self::check($days >= 1 && $days <= 90,422);
        $rows = [];
        for ($i=$days+6; $i>=0; $i--) {
            $day = gmdate('Y-m-d',time()-86400*$i);
            $rows[$day] = ['date'=>$day,'clicks'=>null,'visits'=>null,'interactions'=>null,
                         'quotes'=>0,'orders'=>0,'paid'=>0,'limited'=>0,'reasons'=>[]];
        }
        foreach ($db['links'] ?? [] as $code=>$link) {
            if (!self::visibleLink($a,$link)) continue;
            foreach ($db['traffic'][$code] ?? [] as $entry=>$ts) {
                $day = gmdate('Y-m-d',$ts);
                $k = explode('.',$entry,2)[0].'s';
                if (isset($rows[$day])) $rows[$day][$k] = ($rows[$day][$k] ?? 0) + 1;
            }
            foreach ($db['limited'][$code] ?? [] as $day=>$n) if (isset($rows[$day])) $rows[$day]['limited'] += $n;
        }
        foreach ($db['orders'] ?? [] as $o) {
            if (!self::visible($a,$o)) continue;
            foreach (['quotes'=>'created_at','orders'=>'signed_at','paid'=>'paid_at'] as $field=>$stamp) {
                $day = substr($o[$stamp] ?? '',0,10);
                if (isset($rows[$day])) $rows[$day][$field]++;
            }
        }
        $history=[];
        $cutoff=gmdate('Y-m-d',time()-self::RETENTION_DAYS*86400);
        foreach ($rows as $day=>&$r) {
            $r['missing'] = !isset($r['visits'],$r['clicks'],$r['interactions']) || $r['limited'] > 0 || $day <= $cutoff;
            if ($r['limited']) $r['reasons'][] = 'rate_limit';
            $base=array_filter(array_slice($history,-7));
            if (count($base)>=3 && $r['visits']>=20 && $r['visits']*count($base)>=3*array_sum($base)) $r['reasons'][]='visit_spike';
            $r['anomaly'] = (bool)$r['reasons'];
            $history[]=$r['limited'] || $day <= $cutoff ? 0 : $r['visits'];
        }
        unset($r);
        return ['days'=>array_slice(array_values($rows),-$days),'timezone'=>'UTC','retention_days'=>self::RETENTION_DAYS,'max_events_per_minute'=>self::MAX_EVENTS];
    }

    private static function counters(): array
    {
        return array_fill_keys(explode(' ','clicks visits interactions quotes orders paid sales_minor refunds_minor earned_minor pending_minor settled_minor clawback_minor cancelled_minor on_hold_minor'),0);
    }

    private static function credit(array &$s, array $o, ?array $c): void
    {
        ++$s['quotes'];
        if (!empty($o['signature'])) ++$s['orders'];
        if (self::validPayment($o)) ++$s['paid'];
        $s['sales_minor'] += ($o['payment']['amount_minor'] ?? 0) - ($o['payment']['refunded_minor'] ?? 0);
        $s['refunds_minor'] += $o['payment']['refunded_minor'] ?? 0;
        if (!$c) return;
        $s['earned_minor'] += $c['amount_minor'];
        $s['clawback_minor'] += $c['clawback_minor'];
        $s['cancelled_minor'] += $c['original_minor'] - $c['amount_minor'];
        if ($c['settled_at']) $s['settled_minor'] += $c['original_minor'];
        else $s['pending_minor'] += $c['amount_minor'];
    }

    private static function dashboard(array $db, array $a): array
    {
        Studio::guard($a,'portal.plans');
        $out = ['actor'=>self::subset($a,'tenant sub role org_id reviewer representative name email step_up_at'),
            'plans'=>self::publicPlans(), 'simulation'=>true,'stats'=>self::counters(),'partnership'=>null];
        $out += array_fill_keys(explode(' ','offers links commissions contracts invoices payments history media'),[]);
        if (!in_array($a['role'],['partner','admin','business'],true)) return $out;
        self::authorize($a,['partner','admin','business'],'portal.read');
        // Memoize only inside this dashboard. Do not retain permissions for another request.
        $can = static function(string $cap) use ($a):bool {
            static $seen = [];
            return $seen[$cap] ??= Studio::can($a,$cap);
        };
        $partner = $a['role']==='partner';
        $financial = $can('billing.read') && !$partner;
        $payment = $can('payments.read') && !$partner;
        $stats = $can('portal.stats') && $a['role'] !== 'business';
        $settlements = $can('settlements.read') && $a['role'] !== 'business';
        if ($can('portal.media')) {
            foreach ($out['plans'] as $item) {
                $out['media'][] = ['plan'=>$item['id'],'title'=>$item['title'],'image'=>'/api/p0/media/'.$item['id'].'.svg',
                  'url'=>origin('wdrozenia').'/?plan='.$item['id'].'#offers','text'=>'Reklama · '.$item['description']];
            }
        }
        $links=[];
        if ($a['role']!=='business' && $can('portal.links')) $out['partnership']=self::ack($db,$a);
        foreach (array_reverse($db['links'] ?? [],true) as $code=>$link) {
            if (!self::visibleLink($a,$link)) continue;
            if ($can('portal.links')) $links[$code] = self::linkView($link)+['stats'=>self::counters()];
            if (!$stats) continue;
            foreach ($db['traffic'][$code] ?? [] as $entry=>$stamp) {
                $k=explode('.',$entry,2)[0].'s';
                $out['stats'][$k]++;
                if (isset($links[$code])) $links[$code]['stats'][$k]++;
            }
        }
        foreach (array_reverse($db['orders'] ?? [],true) as $id=>$o) {
            if (!self::visible($a,$o)) continue;
            if ($a['role']==='admin' || ($partner && $stats) || (!$partner && $can('portal.orders'))) {
                $out['offers'][]=self::offerView($o,$a,$can);
            }
            if ($financial && isset($o['contract'])) $out['contracts'][]=$o['contract']+['offer_id'=>$id,'status'=>$o['signature']['status'] ?? 'draft'];
            if ($financial && isset($o['invoice'])) $out['invoices'][]=$o['invoice']+['offer_id'=>$id];
            if ($payment && isset($o['payment'])) $out['payments'][]=$o['payment']+['offer_id'=>$id];
            $claim = $settlements ? ($db['claims'][$id] ?? null) : null;
            if ($claim) $out['commissions'][]=$claim;
            if ($stats) {
                self::credit($out['stats'],$o,$claim);
                if ($o['code']!==null && isset($links[$o['code']])) self::credit($links[$o['code']]['stats'],$o,$claim);
            }
        }
        $out['links'] = array_values($links);
        foreach (array_reverse($db['journal'] ?? []) as $e) {
            if ($a['role'] !== 'admin' && $e['subject'] !== $a['sub']) continue;
            $cap = match ($e['event']) {
                'commission','settled','documented','cancelled','clawback'=>'settlements.read',
                'contract','signed','invoiced','approved'=>'billing.read',
                'partnership','link','disable'=>'portal.links',
                'paid','refunded'=>'payments.read',
                'providers'=>'core.admin',
                default=>'portal.orders'
            };
            if (!$can($cap) && !($a['role']==='admin' && $cap==='portal.orders')) continue;
            $out['history'][] = self::subset($e,'id event at amount_minor');
            if (count($out['history'])===200) break;
        }
        return $out;
    }
}
