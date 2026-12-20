<?php
declare(strict_types=1);

/** Opaque relay for client-created DSLLM E2EE/31 envelopes.
 * The relay receives signed public ACLs, wrapped key boxes and SDC1 tokens.
 * Never request a private key, clear project or recovery password here.
 */
final class ProjectsPrivate {
    private static function need(bool $ok, int $status=422): void {
        if (!$ok) fail($status, match($status) {
            403=>'Brak prawa do tej operacji.',
            404=>'Projekt lub zaproszenie jest niedostępne.',
            409=>'Odśwież projekt i sprawdź wersję oraz dostępy.',
            413=>'Przekroczono limit rozmiaru.',
            default=>'Nieprawidłowa koperta lub podpis E2EE.'
        });
    }

    private static function exact(mixed $item, string $names): void {
        $keys = explode(' ', $names);
        self::need(is_array($item) && count($keys)===count($item) && !array_diff($keys,array_keys($item)));
    }

    /** Closed ASCII transport schema, equal to E2Crypto31.C. */
    private static function ordered(mixed $v): mixed {
        if (!is_array($v)) return $v;
        if (!array_is_list($v)) ksort($v,SORT_STRING);
        foreach ($v as $k=>$x) $v[$k]=self::ordered($x);
        return $v;
    }

    private static function canon(mixed $v): string {
        return json_data(self::ordered($v));
    }

    private static function fingerprint(array $key): string {
        return hash('sha256', self::canon($key));
    }

    private static function binary(mixed $value, int $n): string {
        self::need(is_string($value) && strlen($value)===4*intdiv($n+2,3));
        $bytes=base64_decode($value,true);
        self::need($bytes!==false && strlen($bytes)===$n && base64_encode($bytes)===$value);
        return $bytes;
    }

    private static function publicKey(mixed $key): string {
        self::exact($key,'rsa sign');
        self::binary($key['sign'],32);
        self::binary($key['rsa'],422);
        $pem="-----BEGIN PUBLIC KEY-----\n".chunk_split($key['rsa'],64,"\n")."-----END PUBLIC KEY-----\n";
        $pub=openssl_pkey_get_public($pem);
        self::need($pub!==false);
        $details=openssl_pkey_get_details($pub);
        self::need($details!==false && $details['type']===OPENSSL_KEYTYPE_RSA && $details['bits']===3072
            && $details['rsa']['e']==="\x01\x00\x01" && $details['key']===$pem);
        return self::fingerprint($key);
    }

    private static function signature(array $key, mixed $signature, string $domain, array $body): void {
        $bytes="dsllm.".$domain."/31\n".self::canon($body);
        self::need(sodium_crypto_sign_verify_detached(self::binary($signature,64),$bytes,self::binary($key['sign'],32)));
    }

    /** Validate the current ACL, signature, author and correspondence of key boxes. */
    public static function validate(mixed $frame): array {
        self::exact($frame,'acl seal revision previous author token boxes sig');
        $acl=$frame['acl'];
        self::exact($acl,'id epoch members');
        self::need(is_string($acl['id']) && preg_match('/\A[a-f0-9]{32}\z/',$acl['id'])===1
            && is_int($acl['epoch']) && is_int($frame['revision'])
            && $acl['epoch']>=1 && $acl['epoch']<=$frame['revision'] && $frame['revision']<4294967296);
        foreach (['previous','author'] as $name)
            self::need(is_string($frame[$name]) && preg_match('/\A[a-f0-9]{64}\z/',$frame[$name])===1);
        $members=$acl['members'];
        self::need(is_array($members) && array_is_list($members) && count($members)>0 && count($members)<=12);
        $peers=[]; $rsa=[]; $sign=[];
        foreach ($members as $i=>$member) {
            self::exact($member,'key role');
            self::need($i===0 ? $member['role']==='owner' : in_array($member['role'],['read','edit'],true));
            $key=$member['key'];
            $kid=self::publicKey($key);
            self::need(!isset($rsa[$key['rsa']]) && !isset($sign[$key['sign']]));
            $rsa[$key['rsa']]=true;
            $sign[$key['sign']]=true;
            $peers[$kid]=$member;
        }
        self::need(is_array($frame['boxes']) && count($frame['boxes'])===count($peers) && !array_diff_key($peers,$frame['boxes']));
        foreach ($frame['boxes'] as $box) self::binary($box,384);
        self::signature($members[0]['key'],$frame['seal'],'acl',$acl);
        $author=$peers[$frame['author']]??null;
        self::need($author!==null && in_array($author['role'],['owner','edit'],true));
        $token=$frame['token'];
        self::need(is_string($token) && strlen($token)>65 && strlen($token)<=24000000 && str_starts_with($token,'SDC1.'));
        $binary=base64_decode(substr($token,5),true);
        self::need($binary!==false && strlen($binary)>44 && base64_encode($binary)===substr($token,5));
        unset($binary);
        $signed=$frame;
        unset($signed['token'],$signed['sig']);
        $signed['hash']=hash('sha256',$token);
        self::signature($author['key'],$frame['sig'],'frame',$signed);
        return $peers;
    }

    private static function active(array $d): array {
        $now=time();
        return array_values(array_filter($d['invites'],static fn($r)=>$r['expires']>$now));
    }

    private static function permissions(array $d, string $principal): array {
        $kid=array_search($principal,$d['accounts'],true);
        self::need($kid!==false,404);
        foreach ($d['frame']['acl']['members'] as $member)
            if (self::fingerprint($member['key'])===$kid) {
                self::need(!$d['frozen'] || $member['role']==='owner',404);
                return [$kid,$member['role']];
            }
        fail(409,'Sprawdź dane projektu.');
    }

    public static function overview(array $d, string $principal): ?array {
        if (!in_array($principal,$d['accounts'],true)) return null;
        $frame=$d['frame'];
        $owner=self::fingerprint($frame['acl']['members'][0]['key']);
        if ($d['frozen'] && $d['accounts'][$owner]!==$principal) return null;
        [$kid,$role]=self::permissions($d,$principal);
        return ['id'=>$frame['acl']['id'],'owner'=>$owner,'kid'=>$kid,'role'=>$role,'revision'=>$frame['revision']];
    }

    private static function view(array $d, string $principal): array {
        [$kid,$role]=self::permissions($d,$principal);
        $view=['kid'=>$kid,'role'=>$role,'frame'=>$d['frame'],'requests'=>[],'pending'=>[],'frozen'=>$d['frozen']];
        if ($role==='owner') foreach (self::active($d) as $request) {
            $row=array_intersect_key($request,array_flip(['id','role','key']));
            $view[isset($row['key'])?'requests':'pending'][]=$row;
        }
        return $view;
    }

    private static function change(array &$d, array $new, array $old, mixed $approve): void {
        $added=array_diff_key($new,$old);
        $removed=array_diff_key($old,$new);
        $changed=array_filter(array_intersect_key($old,$new),static fn($v,$k)=>self::canon($v)!==self::canon($new[$k]),ARRAY_FILTER_USE_BOTH);
        self::need(array_key_first($old)===array_key_first($new) && count($added)+count($removed)+count($changed)===1);
        self::need(!$d['frozen'] || count($removed)===1,403);
        if ($added) {
            $kid=array_key_first($added);
            foreach ($d['invites'] as $i=>$inv) {
                if ($inv['id']!==$approve || !isset($inv['key'])) continue;
                self::need(self::canon($added[$kid])===self::canon(['role'=>$inv['role'],'key'=>$inv['key']]));
                self::need(!in_array($inv['account'],$d['accounts'],true),409);
                $d['accounts'][$kid]=$inv['account'];
                unset($d['invites'][$i]);
                $d['invites']=array_values($d['invites']);
                return;
            }
            self::need(false,404);
        }
        self::need($approve===null);
        if ($removed) {
            unset($d['accounts'][array_key_first($removed)]);
            if (count($new)===1) $d['frozen']=false;
        }
    }

    public static function create(array $body, string $principal): array {
        self::exact($body,'frame');
        $frame=$body['frame'];
        $peers=self::validate($frame);
        self::need(count($peers)===1 && $frame['revision']===1 && $frame['previous']===str_repeat('0',64));
        return ['frame'=>$frame,'accounts'=>[array_key_first($peers)=>$principal],'invites'=>[],'frozen'=>false];
    }

    public static function inspect(array $d,string $principal,bool $file=false): array {
        $view=self::view($d,$principal);
        self::validate($view['frame']);
        if ($file) {
            $frame=$d['frame'];
            $raw='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><title>SVGDoc E2EE</title>'
                .'<metadata id="svgdoc-collection">'.$frame['token'].'</metadata>'
                .'<rect width="640" height="360" rx="28" fill="#103f35"/><g fill="white" font-family="system-ui,sans-serif">'
                .'<text x="40" y="146" font-size="32">Projekt prywatny</text>'
                .'<text x="40" y="194" font-size="18">Zaszyfrowana kopia. Otwórz projekt w portalu.</text></g></svg>';
            Projects::download($raw,'e2ee-'.substr($frame['acl']['id'],0,8));
        }
        return $view;
    }

    public static function update(array &$d, string $principal,string $action,array $body): array {
        $frame=$d['frame'];
        $id=$frame['acl']['id'];
        $d['invites']=self::active($d);
        if ($action==='join') {
            self::exact($body,'token key');
            self::need(!$d['frozen'],404);
            $hash=hash('sha256',$body['token']);
            foreach ($d['invites'] as $i=>$invite) {
                if (!isset($invite['hash']) || !hash_equals($invite['hash'],$hash)) continue;
                $kid=self::publicKey($body['key']);
                self::need(!in_array($principal,$d['accounts'],true) && !isset($d['accounts'][$kid]),409);
                foreach ($d['invites'] as $item) {
                    if (isset($item['key']))
                        self::need($item['account']!==$principal && self::fingerprint($item['key'])!==$kid,409);
                }
                unset($d['invites'][$i]['hash']);
                $d['invites'][$i]['account']=$principal;
                $d['invites'][$i]['key']=$body['key'];
                return ['id'=>$id,'role'=>$invite['role'],'owner'=>self::fingerprint($frame['acl']['members'][0]['key'])];
            }
            self::need(false,404);
        }
        [$kid,$role]=self::permissions($d,$principal);
        if ($action==='invite' || $action==='dismiss') {
            self::need($role==='owner' && !$d['frozen'],403);
            if ($action==='dismiss') {
                self::exact($body,'id');
                $before=count($d['invites']);
                $d['invites']=array_values(array_filter($d['invites'],static fn($g)=>$g['id']!==$body['id']));
                self::need(count($d['invites'])<$before,404);
                return self::view($d,$principal);
            }
            self::exact($body,'role');
            self::need(in_array($body['role'],['read','edit'],true));
            self::need(count($d['accounts'])+count($d['invites'])<12,409);
            $token=Projects::invitation($id);
            $invite=['id'=>bin2hex(random_bytes(16)),'role'=>$body['role']];
            $d['invites'][]=$invite+['hash'=>hash('sha256',$token),'expires'=>time()+86400];
            return $invite+['token'=>$token];
        }
        self::need($action==='',404);
        self::need($role!=='read',403);
        self::exact($body,array_key_exists('approve',$body)?'frame approve':'frame');
        $next=$body['frame'];
        $new=self::validate($next);
        self::need($next['author']===$kid,403);
        self::need($next['revision']===$frame['revision']+1 && $next['previous']===hash('sha256',$frame['sig']),409);
        self::need($next['acl']['id']===$id && $next['token']!==$frame['token']);
        foreach ($next['boxes'] as $key=>$box) self::need($box!==($frame['boxes'][$key]??null));
        if (self::canon($next['acl'])!==self::canon($frame['acl'])) {
            self::need($role==='owner',403);
            self::need($next['acl']['epoch']===$frame['acl']['epoch']+1);
            self::change($d,$new,self::validate($frame),$body['approve']??null);
        } else {
            self::need(!$d['frozen'],403);
            self::need(!array_key_exists('approve',$body) && $next['seal']===$frame['seal']);
        }
        $d['frame']=$next;
        return self::view($d,$principal);
    }
}
