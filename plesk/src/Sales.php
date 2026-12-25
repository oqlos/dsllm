<?php
declare(strict_types=1);

/** Portal wdrozenie.pl. One locked and encrypted SVGDoc journal per tenant. */
final class Sales
{
    use SalesPolicy, SalesReports, SalesDocuments, SalesPayments;

    private static function check(bool $valid, int $code=409, string $message='Sprawdź dane i bieżący etap zamówienia.'): void
    {
        if (!$valid) fail($code, $message);
    }

    private static function fields(array $b, string $required, string $optional=''): void
    {
        $req = $required==='' ? [] : explode(' ',$required);
        $opt = $optional==='' ? [] : explode(' ',$optional);
        self::check(!array_diff(array_keys($b),$req,$opt) && !array_diff($req,array_keys($b)),422,'Sprawdź pola formularza.');
    }

    private static function label(mixed $v, int $min=2, int $max=100, bool $multiline=false): string
    {
        self::check(is_string($v) && preg_match('/^.{'.$min.','.$max.'}$/usD',trim($v)) === 1 &&
            !preg_match($multiline ? '/[<>\x00-\x08\x0b-\x1f]/' : '/[<>\x00-\x1f]/',$v),422,'Sprawdź treść pola.');
        return trim($v);
    }

    private static function code(mixed $v): string
    {
        self::check(is_string($v) && preg_match('/^[a-zA-Z0-9_-]{16}$/D',$v),422);
        return $v;
    }

    private static function subset(array $row,string $fields): array
    {
        return array_intersect_key($row,array_flip(explode(' ',$fields)));
    }

    private static function digest(mixed $v): string
    {
        return hash('sha256',json_data($v));
    }

    private static function key(string $tenant): string
    {
        return 'sales/'.hash('sha256',$tenant).'/ledger';
    }

    private static function authorize(array $a, array $roles, string $cap, bool $recent=false): void
    {
        require_actor($a,...$roles);
        Studio::guard($a,'portal.read',...explode(' ',$cap));
        if ($recent) Studio::recent($a);
    }

    private static function event(array &$db, string $sub, string $id, string $event, int $minor=0): void
    {
        $db['journal'][]=['subject'=>$sub,'id'=>$id,'event'=>$event,'at'=>gmdate('c'),'amount_minor'=>$minor];
    }

    private static function publicPlans(): array
    {
        return array_values(array_map(fn($p)=>self::subset($p,'id slug title description amount_minor color'),self::plans()));
    }

    private static function ack(array $db, array $a): array
    {
        $terms = self::terms();
        $row = $db['accepted'][$a['sub']][$terms['sha256']] ?? null;
        if ($row) self::check($row['org_id'] === $a['org_id'],403);
        return $terms+['accepted'=>(bool)$row,'signed_at'=>$row['at'] ?? null];
    }

    private static function link(array $db, string $code): array
    {
        $link=$db['links'][$code] ?? null;
        self::check(!empty($link['active']),404,'Nie ma aktywnego polecenia.');
        self::check($link['sha']===self::terms()['sha256'] &&
          ($db['accepted'][$link['owner']][$link['sha']]['org_id'] ?? null)===$link['org_id'],409,'Warunki uległy zmianie.');
        return $link;
    }

    private static function reservation(array &$db, array $a, string $scope, array $b, string $new): array
    {
        $idem=$_SERVER['HTTP_IDEMPOTENCY_KEY'] ?? null;
        if ($idem===null) return [$new,false];
        self::check(is_string($idem) && preg_match('/^[A-Za-z0-9_-]{8,128}$/D',$idem),422,'Niepoprawny numer żądania.');
        $key=self::digest([$a['sub'],$a['org_id'],$scope,$idem]);
        $payload=self::digest($b);
        if (isset($db['reservations'][$key])) {
            [$id,$hash]=$db['reservations'][$key];
            self::check(hash_equals($hash,$payload),409,'Ten numer dotyczy innych danych.');
            return [$id,true];
        }
        $db['reservations'][$key]=[$new,$payload];
        return [$new,false];
    }

    private static function newLink(array &$db, array $a, array $b): array
    {
        self::authorize($a,['partner'],'portal.links');
        self::fields($b,'campaign plan','channel');
        $b['campaign']=self::label($b['campaign']);
        $b['channel'] ??= 'direct';
        self::check(in_array($b['channel'],['direct','facebook','linkedin','email','instagram'],true),422);
        self::check(is_string($b['plan']) && isset(self::plans()[$b['plan']]),404);
        $ack=self::ack($db,$a);
        self::check($ack['accepted'],409,'Najpierw zaakceptuj warunki współpracy.');
        [$code,$old]=self::reservation($db,$a,'link',$b,strtr(base64_encode(random_bytes(12)),'+/','-_'));
        if (!$old) {
            self::check(!isset($db['links'][$code]));
            $db['links'][$code]=$b+[
                'code'=>$code,'owner'=>$a['sub'],'org_id'=>$a['org_id'],'sha'=>$ack['sha256'],
                'email_hash'=>self::digest(strtolower($a['email'])),'created_at'=>gmdate('c'),'active'=>true
            ];
            self::event($db,$a['sub'],$code,'link');
        }
        return self::linkView($db['links'][$code]);
    }

    private static function visible(array $actor, array $o): bool
    {
        if ($actor['tenant']!==$o['tenant']) return false;
        return match($actor['role']) {
            'admin'=>true,
            'business'=>$o['business_sub']===$actor['sub'] && $actor['org_id']===$o['buyer']['nip'],
            'partner'=>$actor['sub']===$o['partner'] && $actor['org_id']===$o['partner_org'],
            default=>false
        };
    }

    private static function offerView(array $o, array $a, ?callable $can = null): array
    {
        $v = self::subset($o,'id plan title version status amount_minor currency provider created_at campaign process_revision');
        if ($a['role']==='partner') return $v;
        $v+=self::subset($o,'description net_minor');
        $can ??= fn(string $cap)=>Studio::can($a,$cap);
        if ($can('billing.read')) $v+=self::subset($o,'buyer contract signature invoice');
        if ($can('payments.read')) $v+=self::subset($o,'payment refund_requested');
        if ($a['role']==='admin') $v+=self::subset($o,'cost_minor profit_minor partner_minor');
        return $v;
    }

    /** Digest of what the customer approves. The version makes a price that returns to its old value a new revision. */
    private static function offerRevision(array $o): string
    {
        return 'sha256:'.self::digest(self::subset($o,'id version buyer plan title description currency amount_minor net_minor terms_sha256'));
    }

    private static function makeOffer(array &$db, array $a, array $b): array
    {
        self::authorize($a,['business'],'portal.orders portal.plans');
        self::fields($b,'plan buyer','code');
        self::check(is_string($b['plan']) && isset(self::plans()[$b['plan']]),404);
        $plan=self::plans()[$b['plan']];
        $buyer=$b['buyer'];
        self::check(is_array($buyer),422);
        self::fields($buyer,'name nip email address');
        self::label($buyer['name']);
        self::label($buyer['address'],3,520);
        self::check(is_string($buyer['nip']) && preg_match('/^\d{10}$/D',$buyer['nip']) && $buyer['nip']===$a['org_id'],403,'NIP nie odpowiada kontu firmy.');
        self::check(is_string($buyer['email']) && strlen($buyer['email'])<=180 && filter_var($buyer['email'],FILTER_VALIDATE_EMAIL)!==false,422);
        [$id,$old]=self::reservation($db,$a,'offer',$b,bin2hex(random_bytes(16)));
        if ($old) return self::offerView($db['orders'][$id],$a);
        $ref=isset($b['code']) ? self::link($db,self::code($b['code'])) : null;
        if ($ref) {
            self::check($ref['plan']===$plan['id'],409,'Kod dotyczy innego wdrożenia.');
            self::check($ref['owner']!==$a['sub'] && $ref['org_id']!==$a['org_id'] &&
                !in_array($ref['email_hash'],[self::digest(strtolower($a['email'])),self::digest(strtolower($buyer['email']))],true),403,'Nie można polecić własnej firmy.');
        }
        $t=self::terms();
        $providers=self::routes($db);
        $o=[
            'id'=>$id,'business_sub'=>$a['sub'],'tenant'=>$a['tenant'],'buyer'=>$buyer,
            'partner'=>$ref['owner']??null,'partner_org'=>$ref['org_id']??null,'campaign'=>$ref['campaign']??'','code'=>$ref['code']??null,
            'plan'=>$plan['id'],'title'=>$plan['title'],'description'=>$plan['description'],'currency'=>'PLN',
            'process_revision'=>$providers['revision'],'provider'=>$providers['dsl']['plans'][$plan['id']],
            'status'=>'offered','version'=>1,'created_at'=>gmdate('c'),'terms_sha256'=>$t['sha256'],'simulation'=>true,
        ]+self::pricing($plan['amount_minor'],$plan['cost_minor'],$ref?$t['partner_bps']:0);
        $db['orders'][$id]=$o;
        self::event($db,$a['sub'],$id,'offered',$o['amount_minor']);
        return self::offerView($o,$a);
    }

    /** Access for Studio. No partner data, provider secrets or authorization artifacts. */
    public static function paid(array $actor): array
    {
        require_actor($actor,'admin','business');
        $db=store_read(self::key(Studio::tenant($actor)));
        $rows=[];
        foreach (array_reverse($db['orders'] ?? []) as $o) {
            if (self::visible($actor,$o) && self::validPayment($o)) {
                $rows[]=self::subset($o,'id tenant plan title amount_minor business_sub created_at status')+['buyer'=>self::subset($o['buyer'],'name nip')];
            }
        }
        return $rows;
    }

    public static function active(string $tenant, string $offerId): bool
    {
        return self::validPayment(store_read(self::key($tenant))['orders'][$offerId] ?? []);
    }

    public static function route(string $method, string $path, array $body, ?array $actor): mixed
    {
        if (site()!=='wdrozenia' || !preg_match('~^/(?:api/p0/|api/p1/(?:providers|trends|withdraw)(?:/|$)|r/|(?:stripe|payu|p24)/)~D',$path)) return null;
        $actor ??= ['tenant'=>'demo','sub'=>'','role'=>'guest','org_id'=>'','reviewer'=>false];
        $key=self::key(Studio::tenant($actor));
        if ($method==='GET') {
            $db=store_read($key);
            self::prune($db);
            return self::get($db,$actor,$path);
        }
        if ($method!=='POST') fail(405,'Niedozwolona metoda.');
        self::check(empty($actor['reviewer']),403,'Konto tylko do wglądu.');
        $fromForm=isset($_POST['_csrf']);
        unset($body['_csrf']);
        $r=store_update($key,static function(array &$db) use ($actor,$path,$body){
            self::prune($db);
            return self::post($db,$actor,$path,$body);
        });
        if ($fromForm && preg_match('~^/(?:stripe|payu|p24)/~D',$path)) redirect('/?checkout=ok');
        return $r;
    }

    private static function get(array $db, array $a, string $p): mixed
    {
        if ($p==='/api/p0/dashboard') return self::dashboard($db,$a);
        if ($p==='/api/p0/plans') {
            Studio::guard($a,'portal.plans');
            return ['plans'=>self::publicPlans(),'simulation'=>true];
        }
        if ($p==='/api/p0/partnership') {
            self::authorize($a,['partner','admin'],'portal.links');
            return self::ack($db,$a);
        }
        if ($p==='/api/p1/providers') return self::routing($db,$a,'',[]);
        if ($p==='/api/p1/trends') return self::trends($db,$a);
        if (preg_match('~^/r/([a-zA-Z0-9_-]{16})$~D',$p,$m)) {
            Studio::guard($a,'portal.plans');
            $link=self::link($db,$m[1]);
            redirect('/?ref='.$m[1].'&plan='.$link['plan'].'#offers');
        }
        if (preg_match('~^/api/p0/media/([a-z-]+)\.svg$~D',$p,$m)) {
            self::authorize($a,['admin','partner','business','customer'],'portal.media');
            self::poster(self::plans()[$m[1]] ?? fail(404,'Brak materiału.'));
        }
        if ($p==='/api/p0/accounting') return self::books($db,$a);
        if (preg_match('~^/(stripe|payu|p24)/([a-f0-9]{32})$~D',$p,$m)) self::payPage(self::checkoutOrder($db,$a,$m[1],$m[2]));
        if (preg_match('~^/api/p0/(contracts|invoices|statement|accounting)/([a-f0-9]{32})(?:/(print|sign\.pdf|upo))?$~D',$p,$m)) {
            $o=$db['orders'][$m[2]] ?? fail(404,'Brak dokumentu.');
            self::check(self::visible($a,$o),404);
            $op=$m[1].(isset($m[3])?'/'.$m[3]:'');
            if ($op==='accounting') return self::review($db,$o,$a);
            self::render($db,$o,$a,$op);
        }
        fail(404,'Nie ma takiej operacji.');
    }

    private static function post(array &$db, array $a, string $p, array $b): array
    {
        if ($p==='/api/p0/partnership') {
            self::authorize($a,['partner'],'portal.links',true);
            self::fields($b,'sha256 accepted');
            $t=self::terms();
            self::check($b['accepted']===true && $b['sha256']===$t['sha256'],409,'Sprawdź aktualną umowę.');
            if (!self::ack($db,$a)['accepted']) {
                $db['accepted'][$a['sub']][$t['sha256']]=['org_id'=>$a['org_id'],'at'=>gmdate('c'),'terms'=>$t];
                self::event($db,$a['sub'],$t['sha256'],'partnership');
            }
            return self::ack($db,$a);
        }
        if ($p==='/api/p0/links') return self::newLink($db,$a,$b);
        if (preg_match('~^/api/p0/links/([a-zA-Z0-9_-]{16})/disable$~D',$p,$m)) {
            self::authorize($a,['partner','admin'],'portal.links');
            self::check(isset($db['links'][$m[1]]) && self::visibleLink($a,$db['links'][$m[1]]),404);
            if ($db['links'][$m[1]]['active']) {
                $db['links'][$m[1]]['active']=false;
                self::event($db,$db['links'][$m[1]]['owner'],$m[1],'disable');
            }
            return ['active'=>false];
        }
        if ($p==='/api/p0/events' || $p==='/api/p1/withdraw') return self::track($db,$a,$b,$p==='/api/p1/withdraw');
        if (preg_match('~^/api/p1/providers/(preview|publish|rollback)$~D',$p,$m)) return self::routing($db,$a,$m[1],$b);
        if ($p==='/api/p0/offers') return self::makeOffer($db,$a,$b);
        if (preg_match('~^/(stripe|payu|p24)/([a-f0-9]{32})$~D',$p,$m)) return self::callback($db,$a,$m[1],$m[2],$b);
        if (str_starts_with($p,'/api/p0/webhooks/')) fail(403,'Tylko wewnętrzna symulacja potwierdzenia.');
        if ($p==='/api/p0/confirm-signature') {
            self::fields($b,'id','pdf');
            self::check(is_string($b['id']) && is_bool($b['pdf'] ?? false),422);
            $op='confirm';
            $id=$b['id'];
        } elseif (preg_match('~^/api/p0/(offers|contracts|invoices|commissions|accounting)/([a-f0-9]{32})(?:/(price|review|accept|refund|sign|issue|checkout|document|settle))?$~D',$p,$m)) {
            $op=$m[1].(isset($m[3])?'/'.$m[3]:'');
            $id=$m[2];
        } else fail(404,'Brak operacji.');
        require_actor($a);
        self::check(isset($db['orders'][$id]) && self::visible($a,$db['orders'][$id]),404,'Brak zamówienia.');
        $o=&$db['orders'][$id];
        if ($op==='offers/price') {
            self::authorize($a,['admin'],'portal.settle',true);
            self::fields($b,'version amount_minor cost_minor');
            self::check($o['status']==='offered' && $b['version']===$o['version']);
            self::check(is_int($b['amount_minor']) && $b['amount_minor']>=200 && $b['amount_minor']<=99999999 &&
                is_int($b['cost_minor']) && $b['cost_minor']>=0 && $b['cost_minor']<100000000,422);
            $o=array_replace($o,self::pricing($b['amount_minor'],$b['cost_minor'],$o['partner_bps']));
            ++$o['version'];
            self::event($db,$a['sub'],$id,'price',$o['amount_minor']);
            return self::offerView($o,$a);
        }
        if ($op==='offers/review') {
            self::authorize($a,['admin'],'portal.settle');
            self::fields($b,'facts approved_revision');
            return OfferStudio::decide(['schema'=>'offer.studio/request/v1','offer_id'=>$id,
                'current_revision'=>self::offerRevision($o)]+$b);
        }
        return match($op) {
            'offers/accept','contracts/sign','confirm','invoices/issue','accounting'=>self::documents($db,$o,$a,$op,$b),
            'invoices/checkout','offers/refund','commissions/document','commissions/settle'=>self::payments($db,$o,$a,$op,$b),
            default=>fail(404,'Brak operacji.'),
        };
    }
}
