<?php
declare(strict_types=1);

/** SzybkaWycena purchase API. The provider simulation and order book commit together. */
final class Commerce
{
    private const DIR = __DIR__.'/../resources/commerce/';
    private const LABELS = [
        'draft'=>'Projekt', 'paid'=>'Opłacono', 'shipped'=>'Wysyłka',
        'scheduled'=>'Termin potwierdzony', 'delivered'=>'Wykonano', 'received'=>'Odbiór potwierdzony',
    ];

    private static function config(): array
    {
        $config = json_decode(file_get_contents(self::DIR.'purchase33.dsl.json'),true,32,JSON_THROW_ON_ERROR);
        if ($config['schema']!=='dsllm.purchase/33' || $config['currency']!=='PLN') {
            fail(503,'Nieznana konfiguracja zakupów.');
        }
        return $config;
    }

    private static function now(): \DateTimeImmutable
    {
        return new \DateTimeImmutable('now', new \DateTimeZone('Europe/Warsaw'));
    }

    private static function slotValid(string $day, string $slot, array $cfg): bool
    {
        if (!in_array($slot,$cfg['slots'],true) || !preg_match('/^(\d{4})-(\d\d)-(\d\d)$/D',$day,$m)) {
            return false;
        }
        $now = self::now();
        $today = $now->format('Y-m-d');
        return checkdate((int)$m[2], (int)$m[3], (int)$m[1]) &&
            $day >= $today && $day <= $now->modify('+'.$cfg['max_days'].' days')->format('Y-m-d') &&
            ($day > $today || $slot > $now->format('H:i'));
    }

    private static function query(array $raw, bool $create): array
    {
        $limits = ['text'=>720, 'item_id'=>36, 'day'=>10, 'slot'=>5, 'revision'=>9, 'point'=>16];
        $q = ['text'=>'','item_id'=>'','assembly'=>null,'day'=>'','slot'=>'','revision'=>'','point'=>''];
        if ($create) $q['request_id']='';
        if (array_diff_key($raw,$q)) fail(422,'Niedozwolone pole w zamówieniu.');
        $q = array_replace($q, $raw);
        foreach ($limits as $field=>$n) {
            if (!is_string($q[$field]) || !preg_match('/\A.{0,'.$n.'}\z/us',$q[$field]) ||
                preg_match('/[\x00-\x08\x0B\x0C\x0E-\x1F]/',$q[$field])) {
                fail(422,'Niepoprawne pole '.$field.'.');
            }
        }
        if (!in_array($q['revision'],['','corrected','example'],true) ||
            !in_array($q['assembly'],[true,false,null],true) ||
            ($create && (!is_string($q['request_id']) || !preg_match('/\A[a-zA-Z0-9_-]{12,64}\z/',$q['request_id'])))) {
            fail(422,'Sprawdź dane zamówienia.');
        }
        return $q;
    }

    private static function drawing(string $version): string
    {
        if (!in_array($version,['example','corrected'],true)) fail(422,'Nieznany wariant rysunku.');
        return file_get_contents(self::DIR.$version.'.dxf');
    }

    /** Read only the two supplied rectangular 2D DXF variants in millimetres. */
    private static function geometry(string $raw): array
    {
        $lines = preg_split('/\R/',trim($raw));
        $part = '';
        $mm = $closed = false;
        $x = $y = $radius = [];
        for ($i=0; $i<count($lines)-1; $i+=2) {
            $code = $lines[$i]; $value = $lines[$i+1];
            if ($code==='9' && $value==='$INSUNITS' && ($lines[$i+2]??'')==='70') {
                $mm = ($lines[$i+3]??'')==='4';
            }
            if ($code==='0') $part=$value;
            if ($part==='LWPOLYLINE') {
                if ($code==='70') $closed = $value==='1';
                if ($code==='10' && is_numeric($value)) $x[]=(float)$value;
                if ($code==='20' && is_numeric($value)) $y[]=(float)$value;
            }
            if ($part==='CIRCLE' && $code==='40' && is_numeric($value)) $radius[]=(float)$value;
        }
        if (!$closed || !$mm || count($x)!==4 || count($y)!==4 || count(array_unique($radius))!==1 || $radius[0]<=0) {
            fail(422,'Nieobsługiwany rysunek.');
        }
        return array_map(static fn($v) => ((int)$v == $v ? (int)$v : $v), [max($x)-min($x), max($y)-min($y), count($radius), $radius[0]*2]);
    }

    private static function busy(array $orders, string $day, string $slot, string $exclude=''): bool
    {
        foreach ($orders as $id=>$row) {
            if ($id!==$exclude && $row['day']===$day && $row['slot']===$slot &&
                ($row['stage']!=='draft' || time()<$row['hold_until'])) return true;
        }
        return false;
    }

    private static function hold(array $plan, string $message): array
    {
        return array_replace($plan, ['decision'=>'hold','reason'=>$message,'steps'=>[]]);
    }

    private static function decide(array $cfg, array $store, array $q, CommerceProvider $provider, array $orders): array
    {
        $id = $q['item_id'];
        if ($id==='') {
            $id=$store['default'];
            foreach ($store['items'] as $candidate=>$option) {
                foreach ($option['keywords'] as $term) {
                    if (preg_match('/'.preg_quote($term,'/').'/iu',$q['text'])) {
                        $id=$candidate;
                        break 2;
                    }
                }
            }
        }
        $rule = $store['items'][$id] ?? fail(404,'Pozycja nie należy do tego sklepu.');
        $offer = array_column($provider->catalog(),null,'id')[$id] ?? fail(409,'Sprzedawca usunął produkt.');
        $method = $rule['delivery'];
        if ($method!==$offer['delivery']) fail(409,'Sprawdź ofertę sprzedawcy.');
        $assembly = $q['assembly'] ?? (!empty($rule['assembly']) && preg_match('/monta[żz]/iu',$q['text']) &&
            !preg_match('/(bez|nie chcę)\s+monta/iu',$q['text']));
        $booking = $assembly || $method==='service';
        $p = [
            'item_id'=>$id, 'name'=>$offer['name'], 'price_grosz'=>$offer['price_grosz'], 'currency'=>'PLN',
            'assembly'=>$assembly, 'day'=>$booking ? $q['day'] : '', 'slot'=>$booking ? $q['slot'] : '',
            'point'=>$method==='locker' ? $q['point'] : '', 'payment'=>$rule['payment'], 'delivery'=>$method,
            'drawing'=>'', 'decision'=>'suggest', 'steps'=>[],
        ];
        if ($offer['stock']<1) return self::hold($p,'Brak dostępnych sztuk.');
        if ($assembly && empty($rule['assembly'])) return self::hold($p,'Ta pozycja nie obsługuje montażu.');
        if ($p['payment']==='inpost_pay' && !$offer['inpost_pay']) {
            return self::hold($p,'Sklep nie potwierdził dostępności InPost Pay.');
        }
        if (isset($rule['geometry'])) {
            $p['drawing'] = $q['revision'] ?: 'example';
            $raw = self::drawing($p['drawing']);
            $p['geometry'] = self::geometry($raw);
            $p['sha256'] = hash('sha256',$raw);
            if ($p['geometry']!=$rule['geometry']) {
                $hint = sprintf('DXF ma %g × %g mm i Ø %g mm. Wybierz wersję %g × %g mm i Ø %g mm.',
                    $p['geometry'][0],$p['geometry'][1],$p['geometry'][3],
                    $rule['geometry'][0],$rule['geometry'][1],$rule['geometry'][3]);
                return self::hold($p,$hint);
            }
        }
        if ($booking && !self::slotValid($q['day'],$q['slot'],$cfg)) {
            return self::hold($p,'Wybierz dostępny dzień i godzinę w ciągu '.$cfg['max_days'].' dni.');
        }
        if ($booking && self::busy($orders,$q['day'],$q['slot'])) return self::hold($p,'Ten termin jest już zajęty.');
        if ($method==='locker' && !in_array($q['point'],$rule['points'],true)) {
            return self::hold($p,'Wybierz dostępny punkt odbioru.');
        }
        $labels = [
            'courier'=>'Kurier InPost','locker'=>'Odbiór w punkcie InPost',
            'oversize'=>'Dostawa gabarytowa','service'=>'Rezerwacja wizyty',
        ];
        $p['steps'][] = ['route'=>$p['payment'], 'label'=>$p['payment']==='inpost_pay'?'InPost Pay':'Koszyk sklepu'];
        $p['steps'][] = ['route'=>$method, 'label'=>$labels[$method]];
        if ($assembly) {
            $p['steps'][] = ['route'=>'assembly_request','label'=>'Osobne potwierdzenie montażu bez dodatkowego obciążenia w demo'];
        }
        return $p;
    }

    private static function actions(array $o, array $a): array
    {
        if (!empty($a['reviewer'])) return [];
        $customer = $a['role']==='customer';
        return match ($o['stage']) {
            'draft' => $customer ? ['pay'] : [],
            'paid' => ['ship'],
            'shipped' => ['deliver'],
            'scheduled' => ['finish'],
            'delivered' => $o['assembly'] && !$o['assembly_done'] ? ['approve'] : ($customer ? ['receive'] : []),
            default => [],
        };
    }

    private static function show(array $o, array $a): array
    {
        unset($o['owner'],$o['request_hash'],$o['text']);
        $o['next'] = self::actions($o,$a);
        return $o;
    }

    private static function visible(array $o, array $a): bool
    {
        return $a['role']==='business' || $a['sub']===$o['owner'];
    }

    private static function event(array &$o, string $action): void
    {
        $o['events'][] = [(new \DateTimeImmutable('now',new \DateTimeZone('UTC')))->format('Y-m-d\TH:i:s.v\Z'),$action,$o['stage']];
    }

    private static function advance(array &$o, string $action, array $a, array $cfg, CommerceProvider $provider, array $orders): void
    {
        if (!in_array($action,self::actions($o,$a),true)) fail(409,'Sprawdź etap zamówienia.');
        $key=$o['id']; $item=$o['item_id']; $cost=$o['price_grosz'];
        switch ($action) {
            case 'pay':
                if ($o['day']!=='' && (!self::slotValid($o['day'],$o['slot'],$cfg) ||
                    self::busy($orders,$o['day'],$o['slot'],$key))) {
                    fail(409,'Termin wygasł lub jest już zajęty.');
                }
                $offer=array_column($provider->catalog(),null,'id')[$item] ?? null;
                if (!$offer || $offer['price_grosz']!==$cost || $offer['stock']<1) {
                    fail(409,'Zmiana ceny lub dostępności. Odśwież katalog.');
                }
                if ($o['payment']==='inpost_pay') {
                    $paid=$provider->pay($key,$item,$cost);
                    if (!$paid['verified'] || $paid['status']!=='paid' || $paid['price_grosz']!==$cost ||
                        $paid['order_id']!==$key || $paid['item_id']!==$item) fail(502,'Brak potwierdzenia płatności.');
                    $o['payment_id']=$paid['payment_id'];
                } else {
                    $o['payment_id']='demo-'.$key;
                }
                self::event($o,'payment_verified');
                $o['base_id']=$provider->addOrder($key,$item,$cost)['id'];
                $o['stage']=$o['delivery']==='service'?'scheduled':'paid';
                break;
            case 'ship':
                $o['tracking_id']=$o['delivery']==='oversize'?'GAB-'.substr($key,0,12):
                    $provider->shipment($key,$item,$o['point']?:null)['tracking_id'];
                $o['stage']='shipped';
                break;
            case 'deliver':
                if ($o['delivery']!=='oversize') {
                    $provider->deliver($o['tracking_id']);
                    $tracked=$provider->tracking($o['tracking_id']);
                    if ($tracked['status']!=='delivered' || $tracked['order_id']!==$key || $tracked['item_id']!==$item) {
                        fail(502,'Przewoźnik nie potwierdził doręczenia.');
                    }
                }
                $o['stage']='delivered';
                break;
            case 'approve':
                $o['stage']='scheduled';
                break;
            case 'finish':
                $o['assembly_done']=$o['assembly'];
                $o['stage']='delivered';
                break;
            case 'receive':
                $o=array_replace($o, fees($cost,800));
                $o['stage']='received';
                break;
        }
        self::event($o,$action);
    }

    private static function document(array $o, array $store): string
    {
        unset($o['owner'],$o['request_hash'],$o['hold_until']);
        $plan = [
            'title'=>$o['name'], 'category'=>'Zamówienie testowe', 'tags'=>['SzybkaWycena',$o['slug']],
            'modules'=>['form','timeline','files','notes'],
            'fields'=>['Sklep','Numer','Kwota','Etap','Termin','Przesyłka'],
            'columns'=>[], 'tasks'=>[], 'protection'=>'public',
        ];
        $s = SvgDoc::initial();
        $s['fields']=[
            $store['name'], $o['id'], number_format($o['price_grosz']/100,2,'.','').' PLN',
            self::LABELS[$o['stage']], trim($o['day'].' '.$o['slot']) ?: '—', $o['tracking_id'] ?: '—',
        ];
        $s['timeline']=array_map(static fn(array $e):array=>[$e[0],$e[1],self::LABELS[$e[2]]],$o['events']);
        $s['notes']='Jawna kopia demonstracyjna. Bez rzeczywistych płatności. '.$o['text'];
        $files=['Zamowienie.json'=>json_data($o)];
        if ($o['drawing']) {
            $drawing=self::drawing($o['drawing']);
            if (!hash_equals($o['sha256'],hash('sha256',$drawing))) fail(409,'Rysunek zmienił się.');
            $files['Panel.dxf']=$drawing;
        }
        return SvgDoc::sign(SvgDoc::assemble($plan,$s,$files));
    }

    private static function checkedOrder(array $orders, string $id, array $a): array
    {
        $o = $orders[$id] ?? null;
        if (!$o || !self::visible($o,$a)) fail(404,'Nie znaleziono zamówienia.');
        return $o;
    }

    private static function actor(?array $actor, array $store): array
    {
        $a=require_actor($actor,'customer','business');
        if (($a['tenant']??null)!=='demo' || empty($a['sub'])) fail(403,'Brak uprawnień do zakupów.');
        if ($a['role']==='business' && (string)($a['org_id']??'')!==$store['org']) {
            fail(404,'Firma nie obsługuje tego sklepu.');
        }
        return $a;
    }

    public static function completedCount(array $actor): int
    {
        if (($actor['tenant']??null)!=='demo' || ($actor['role']??null)!=='customer' || empty($actor['sub'])) return 0;
        $count=0;
        foreach (array_keys(self::config()['stores']) as $slug) {
            $data=store_read('commerce/'.$slug);
            foreach (($data['orders']??[]) as $o) {
                if ($o['stage']==='received' && $o['owner']===$actor['sub']) ++$count;
            }
        }
        return $count;
    }

    public static function route(string $method, string $path, array $body, ?array $actor): mixed
    {
        if (!str_starts_with($path,'/api/p1/commerce/')) return null;
        if (site()!=='szybkawycena' ||
            !preg_match('~\A/api/p1/commerce/([a-z0-9-]{1,63})/(health|catalog|plan|marketplace|orders(?:/[0-9a-f]{32}(?:/file)?)?)\z~', $path,$m)) {
            fail(404,'Nie znaleziono zasobu.');
        }
        try {
            return self::dispatch($method,$m[1],$m[2],$body,$actor);
        } catch (CommerceProviderError $e) {
            fail($e->getCode(),'Nie potwierdzono operacji dostawcy.',$e->getMessage());
        }
    }

    private static function dispatch(string $method,string $slug,string $action,array $body,?array $actor): array
    {
        $cfg=self::config();
        $store=$cfg['stores'][$slug] ?? fail(404,'Nieznany sklep.');
        $key='commerce/'.$slug;
        $public=['slug'=>$slug,'mode'=>'demo'];
        if ($method==='GET' && $action==='health') return $public+['status'=>'ok'];
        if ($method==='GET' && $action==='catalog' || $method==='POST' && $action==='plan') {
            $data=store_read($key);
            $provider=new CommerceProvider($slug,$data['provider']??[],$store['items']);
            if ($action==='catalog') return $public+['items'=>$provider->catalog(),'slots'=>$cfg['slots']];
            $p=self::decide($cfg,$store,self::query($body,false),$provider,$data['orders']??[]);
            return ['slug'=>$slug,'plan'=>$p];
        }
        $a=self::actor($actor,$store);
        Studio::guard($a,'orders.read');
        if ($a['role']==='business') Studio::guard($a,'business.read');
        $parts=explode('/',$action);
        if ($method==='GET') {
            $data=store_read($key);
            $orders=$data['orders']??[];
            if ($action==='marketplace') {
                if ($a['role']!=='business') fail(403,'Widok wymaga konta firmy.');
                return ['orders'=>(new CommerceProvider($slug,$data['provider']??[],$store['items']))->orders()];
            }
            if ($action==='orders') {
                $rows=[];
                foreach ($orders as $o) if (self::visible($o,$a)) $rows[]=self::show($o,$a);
                usort($rows,static fn(array $x,array $y):int=>$y['events'][0][0]<=>$x['events'][0][0]);
                return ['orders'=>$rows];
            }
            if (isset($parts[2]) && $parts[2]==='file') {
                $o=self::checkedOrder($orders,$parts[1],$a);
                respond(self::document($o,$store),'image/svg+xml','Zamowienie-'.$o['id'].'.svgdoc.svg',200,
                    ['Content-Security-Policy'=>"sandbox; default-src 'none'",'Cache-Control'=>'private, no-store']);
            }
        }
        if ($method!=='POST' || $parts[0]!=='orders' || count($parts)>2) fail(405,'Niedozwolona metoda.');
        if (!empty($a['reviewer'])) fail(403,'Konto tylko do odczytu.');
        if ($action==='orders') {
            if ($a['role']!=='customer') fail(403,'Tylko klient tworzy zamówienie.');
            $q=self::query($body,true);
            $id=substr(hash('sha256',json_data([$slug,$a['tenant'],$a['sub'],$q['request_id']])),0,32);
            $hash=hash('sha256',json_data($q));
            return store_update($key,static function(array &$data) use ($slug,$store,$cfg,$q,$id,$hash,$a):array {
                if (isset($data['orders'][$id])) {
                    $o=self::checkedOrder($data['orders'],$id,$a);
                    if (!hash_equals($o['request_hash'],$hash)) fail(409,'Powtórzony numer i inne dane.');
                    return self::show($o,$a);
                }
                $provider=new CommerceProvider($slug,$data['provider']??[],$store['items']);
                $p=self::decide($cfg,$store,$q,$provider,$data['orders']??[]);
                if ($p['decision']!=='suggest') fail(409,$p['reason']??'Sprawdź wariant.');
                $o=$p+[
                    'id'=>$id, 'slug'=>$slug, 'schema'=>'commerce.order/33', 'stage'=>'draft',
                    'owner'=>$a['sub'], 'text'=>$q['text'], 'request_hash'=>$hash, 'tracking_id'=>'',
                    'payment_id'=>'', 'assembly_done'=>false, 'base_id'=>'', 'seller_grosz'=>0,
                    'fee_grosz'=>0, 'events'=>[], 'mock'=>true, 'hold_until'=>time()+900,
                ];
                self::event($o,'create');
                $data['orders'][$id]=$o;
                $data['provider']=$provider->state();
                return self::show($o,$a);
            });
        }
        if ($a['role']==='business') Studio::guard($a,'business.write');
        if (array_keys($body)!==['action'] || !in_array($body['action'],['pay','ship','deliver','approve','finish','receive'],true)) {
            fail(422,'Nieznana czynność.');
        }
        $id=$parts[1];
        return store_update($key,static function(array &$data) use ($slug,$store,$cfg,$body,$id,$a):array {
            $o=self::checkedOrder($data['orders']??[],$id,$a);
            $provider=new CommerceProvider($slug,$data['provider']??[],$store['items']);
            self::advance($o,$body['action'],$a,$cfg,$provider,$data['orders']);
            $data['provider']=$provider->state();
            $data['orders'][$id]=$o;
            return self::show($o,$a);
        });
    }
}
