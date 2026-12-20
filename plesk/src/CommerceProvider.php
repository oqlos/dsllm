<?php
declare(strict_types=1);

/**
 * In-process demo account. No public mock endpoints, HTTP listeners or real merchant keys.
 * Persist only the returned business state, never the temporary RSA signing key.
 */
final class CommerceProvider
{
    private array $inventory;
    private int $account;
    private array $state;
    private ?\OpenSSLAsymmetricKey $signer = null;

    public function __construct(private string $slug, array $persisted, private array $rules)
    {
        $catalog = json_decode(file_get_contents(__DIR__.'/../resources/commerce/catalog.json'), true, 32, JSON_THROW_ON_ERROR);
        self::check(isset($catalog[$slug]), 'ACCOUNT_NOT_FOUND', 404);
        $tenant = $catalog[$slug];
        $this->account = $tenant['account'];
        $this->inventory = $tenant['products'];
        if (!$persisted) {
            $persisted = ['slug'=>$slug, 'stock'=>[], 'orders'=>[], 'payments'=>[], 'shipments'=>[]];
            foreach ($this->inventory as $sku => $line) {
                $persisted['stock'][$sku] = $line['stock'];
            }
            foreach ($tenant['marketplace'] ?? [] as $order) {
                $persisted['orders'][$order['order_id']] = $order;
            }
        }
        self::check(($persisted['slug'] ?? null) === $slug, 'ACCOUNT_MISMATCH', 409);
        $this->state = $persisted;
    }

    private static function check(bool $ok, string $reason, int $code = 409): void
    {
        if (!$ok) throw new CommerceProviderError($reason, $code);
    }

    public function state(): array
    {
        return $this->state;
    }

    private function line(string $sku, ?int $price=null): array
    {
        $line = $this->inventory[$sku] ?? null;
        self::check(is_array($line), 'PRODUCT_NOT_FOUND', 404);
        self::check($price === null || $line['price_grosz'] === $price, 'PRICE_MISMATCH');
        return $line;
    }

    private static function ref(string $orderId): void
    {
        self::check((bool)preg_match('/\A[a-zA-Z0-9_-]{1,50}\z/', $orderId), 'BAD_ORDER_ID', 422);
    }

    public function catalog(): array
    {
        $items = [];
        foreach ($this->inventory as $sku => $line) {
            $stock = $this->state['stock'][$sku] ?? null;
            self::check(is_int($stock) && $stock >= 0, 'INVALID_STOCK', 502);
            self::check(is_int($line['price_grosz']) && $line['price_grosz'] > 0 && $line['price_grosz'] < 10_000_000_000,'INVALID_PRICE',502);
            $items[] = [
                'id'=>$sku, 'name'=>$line['name'], 'price_grosz'=>$line['price_grosz'],
                'stock'=>$stock, 'warehouse_id'=>'bl_'.$this->account,
                'delivery'=>$line['delivery'], 'inpost_pay'=>$line['inpost_pay'],
            ];
        }
        return $items;
    }

    private function baseRow(array $row): array
    {
        $source = $row['source'];
        self::check(in_array($source, ['inpsa','personal'],true), 'UNKNOWN_SOURCE');
        $this->line($row['item_id']);
        if ($source === 'inpsa') {
            self::check($row['payment_done_grosz'] === $row['price_grosz'] + $row['delivery_grosz'], 'MARKETPLACE_NOT_PAID');
        }
        return [
            'id'=>(string)$row['id'], 'order_id'=>$row['order_id'], 'item_id'=>$row['item_id'],
            'price_grosz'=>$row['price_grosz'], 'source'=>$source === 'inpsa' ? 'von_halsky' : 'shop',
            'status'=>'confirmed', 'mock'=>true,
        ];
    }

    /** Normalized response of a seller's Base account, including prepaid Von Halsky purchases. */
    public function orders(): array
    {
        return array_map($this->baseRow(...), array_values($this->state['orders']));
    }

    private function reserve(string $sku): void
    {
        self::check($this->state['stock'][$sku] > 0, 'SOLD_OUT');
        --$this->state['stock'][$sku];
    }

    public function addOrder(string $ref, string $sku, int $price): array
    {
        self::ref($ref);
        $this->line($sku, $price);
        $saved = $this->state['orders'][$ref] ?? null;
        if ($saved) {
            self::check($saved['source']==='personal' && $saved['item_id']===$sku && $saved['price_grosz']===$price, 'ORDER_CONFLICT');
            return $this->baseRow($saved);
        }
        $payment = $this->state['payments'][$ref] ?? null;
        if ($payment) {
            self::check($payment['item_id']===$sku && $payment['price_grosz']===$price, 'PAYMENT_MISMATCH');
        } else {
            $this->reserve($sku);
        }
        $row = [
            'id'=>$this->account * 10000 + count($this->state['orders']) + 1,
            'order_id'=>$ref, 'item_id'=>$sku, 'price_grosz'=>$price, 'source'=>'personal',
        ];
        $this->state['orders'][$ref] = $row;
        return $this->baseRow($row);
    }

    private function signer(): \OpenSSLAsymmetricKey
    {
        if (!$this->signer) {
            $key = openssl_pkey_new(['private_key_type'=>OPENSSL_KEYTYPE_RSA, 'private_key_bits'=>2048]);
            self::check($key !== false, 'SIGNER_UNAVAILABLE', 503);
            $this->signer = $key;
        }
        return $this->signer;
    }

    private static function message(string $body, string $merchant, string $version, string $timestamp): string
    {
        return base64_encode(implode(',', [base64_encode(hash('sha256',$body,true)), $merchant, $version, $timestamp]));
    }

    private function publishedKey(): array
    {
        $key = openssl_pkey_get_details($this->signer());
        self::check($key !== false && $key['type']===OPENSSL_KEYTYPE_RSA && $key['bits']>=2048, 'SIGNER_UNAVAILABLE', 503);
        $encoded = str_replace(["\n","\r",'-----BEGIN PUBLIC KEY-----','-----END PUBLIC KEY-----'], '', $key['key']);
        return ['pem'=>$key['key'], 'hash'=>hash('sha256',$encoded)];
    }

    /** The hosted demo replaces the widget's user authorization with an explicit pay action. */
    public function checkout(string $ref, string $sku, int $price): array
    {
        self::ref($ref);
        $line = $this->line($sku, $price);
        self::check($line['inpost_pay'] && in_array($line['delivery'], ['locker','courier'],true), 'PAY_NOT_ELIGIBLE');
        if (!isset($this->state['payments'][$ref])) {
            self::check(!isset($this->state['orders'][$ref]), 'ORDER_CONFLICT');
            $this->reserve($sku);
            $this->state['payments'][$ref] = [
                'item_id'=>$sku, 'price_grosz'=>$price, 'currency'=>'PLN',
                'payment_id'=>bin2hex(random_bytes(16)), 'time'=>gmdate('Y-m-d\TH:i:s\Z'),
                'reference'=>$ref, 'payment_status'=>'AUTHORIZED',
            ];
        }
        $pay = $this->state['payments'][$ref];
        self::check($pay['item_id']===$sku && $pay['price_grosz']===$price, 'PAYMENT_CONFLICT');
        $body = json_encode([
            'event_id'=>'demo-'.$pay['payment_id'], 'event_data_time'=>$pay['time'],
            'event_data'=>['payment_id'=>$pay['payment_id'], 'payment_reference'=>$ref,
                           'payment_status'=>$pay['payment_status'], 'payment_type'=>'BLIK_CODE'],
        ], JSON_THROW_ON_ERROR);
        $time = gmdate('Y-m-d\TH:i:s\Z');
        $version = 'mock1';
        $ok = openssl_sign(self::message($body,$this->slug,$version,$time), $signature, $this->signer(), OPENSSL_ALGO_SHA256);
        self::check($ok, 'SIGNER_UNAVAILABLE', 503);
        return [$body, [
            'x-public-key-ver'=>$version, 'x-signature-timestamp'=>$time,
            'x-public-key-hash'=>$this->publishedKey()['hash'], 'x-signature'=>base64_encode($signature),
        ]];
    }

    public function verifyPayment(string $ref, string $sku, int $price, string $body, array $headers): array
    {
        self::ref($ref);
        $this->line($sku,$price);
        $version = $headers['x-public-key-ver'] ?? '';
        $time = $headers['x-signature-timestamp'] ?? '';
        $sig = $headers['x-signature'] ?? '';
        $key = $this->publishedKey();
        self::check($version === 'mock1' && is_string($time) && strlen($time)===20 &&
            preg_match('/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/D',$time) && abs(time()-strtotime($time))<=240 &&
            $key['hash']===($headers['x-public-key-hash']??null) && is_string($sig) &&
            ($signature=base64_decode($sig,true))!==false &&
            openssl_verify(self::message($body,$this->slug,$version,$time), $signature, $key['pem'], OPENSSL_ALGO_SHA256)===1,
            'INVALID_SIGNATURE',401);
        $notification = json_decode($body,true,16,JSON_THROW_ON_ERROR)['event_data'] ?? [];
        self::check(($notification['payment_status']??null)==='AUTHORIZED' &&
            ($notification['payment_reference']??null)===$ref, 'PAYMENT_NOT_AUTHORIZED');
        // Compare with the order ledger of this mock account, independent of signed event contents.
        $pay = $this->state['payments'][$ref] ?? null;
        self::check($pay && $pay['item_id']===$sku && $pay['currency']==='PLN' &&
            $pay['price_grosz']===$price && $pay['reference']===$ref && $pay['payment_status']==='AUTHORIZED' &&
            $pay['payment_id']===($notification['payment_id']??null), 'PAYMENT_MISMATCH');
        return [
            'provider'=>'inpost_pay', 'order_id'=>$ref, 'item_id'=>$sku, 'payment_id'=>$pay['payment_id'],
            'price_grosz'=>$price, 'status'=>'paid', 'verified'=>true, 'mock'=>true,
        ];
    }

    public function pay(string $ref, string $sku, int $price): array
    {
        return $this->verifyPayment($ref,$sku,$price,...$this->checkout($ref,$sku,$price));
    }

    public function shipment(string $ref, string $sku, ?string $point=null): array
    {
        self::ref($ref);
        $method = $this->line($sku)['delivery'];
        self::check(in_array($method, ['locker','courier'],true), 'NOT_SHIPPABLE');
        if ($method==='locker') {
            self::check(in_array($point, $this->rules[$sku]['points']??[],true), 'POINT_INVALID', 422);
        } else {
            self::check($point===null || $point==='', 'POINT_NOT_ALLOWED',422);
            $point = null;
        }
        $order = $this->state['orders'][$ref] ?? null;
        self::check($order && $order['source']==='personal' && $order['item_id']===$sku, 'ORDER_REQUIRED');
        self::check(isset($this->state['payments'][$ref]), 'PAYMENT_REQUIRED');
        foreach ($this->state['shipments'] as $parcel) {
            if ($parcel['order_id'] === $ref) {
                self::check($parcel['item_id']===$sku && $parcel['point']===$point, 'SHIPMENT_CONFLICT');
                return $parcel;
            }
        }
        do {
            $number = sprintf('%08d%08d%08d', random_int(0,99999999), random_int(0,99999999), random_int(0,99999999));
        } while (isset($this->state['shipments'][$number]));
        return $this->state['shipments'][$number] = [
            'provider'=>'inpost_global', 'tracking_id'=>$number, 'order_id'=>$ref, 'item_id'=>$sku,
            'point'=>$point, 'status'=>'created', 'event_code'=>'CRE.1001','mock'=>true,
        ];
    }

    public function tracking(string $number): array
    {
        self::check((bool)preg_match('/^\d{24}$/D', $number), 'BAD_TRACKING_ID',422);
        self::check(isset($this->state['shipments'][$number]), 'TRACKING_NOT_FOUND',404);
        return $this->state['shipments'][$number];
    }

    public function deliver(string $number): array
    {
        $parcel = $this->tracking($number);
        $parcel['event_code'] = $parcel['point'] ? 'EOL.1002' : 'EOL.1001';
        $parcel['status'] = 'delivered';
        return $this->state['shipments'][$number] = $parcel;
    }
}

final class CommerceProviderError extends \RuntimeException {}
