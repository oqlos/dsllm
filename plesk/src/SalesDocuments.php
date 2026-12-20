<?php
declare(strict_types=1);

trait SalesDocuments
{
    private static function money(int $value): string
    {
        return number_format($value/100,2,',',' ').' PLN';
    }

    private static function contract(array $o): array
    {
        $buyer=$o['buyer'];
        $text=implode("\n",[
            'UMOWA TESTOWA · wersja '.$o['version'],
            'Numer '.$o['id'],
            'Wykonawca prototypowanie.pl · konto demonstracyjne',
            'Zamawiający '.$buyer['name'].' · NIP '.$buyer['nip'],
            $buyer['address'].' · '.$buyer['email'],
            $o['title'].' · '.$o['description'],
            'Cena brutto '.self::money($o['amount_minor']).' z VAT 23%.',
            'Po potwierdzeniu płatności testowej zyskasz dostęp do wdrożenia w application.pl.',
            'Pełny zwrot płatności wycofuje dostęp do wydania.',
            'Dokument demonstracyjny. Akceptacja nie zleca płatności ani rzeczywistej usługi.',
        ]);
        return ['text'=>$text,'version'=>$o['version'],'sha256'=>hash('sha256',$text),'simulation'=>true,'created_at'=>gmdate('c')];
    }

    /** Minimal single-page PDF. The original UTF-8 text is retained in SVGDoc. */
    private static function pdf(array $o): string
    {
        $c=$o['contract'];
        $lines=explode("\n",$c['text']."\nSHA-256 ".$c['sha256']);
        $glyphs='Aogonek aogonek Cacute cacute Eogonek eogonek Lslash lslash Nacute nacute Oacute oacute Sacute sacute Zacute zacute Zdotaccent zdotaccent';
        $map=['·'=>chr(183),'„'=>'"','”'=>'"','–'=>'-','—'=>'-'];
        foreach (preg_split('//u','ĄąĆćĘęŁłŃńÓóŚśŹźŻż',-1,PREG_SPLIT_NO_EMPTY) as $i=>$utf) $map[$utf]=chr(128+$i);
        $stream="BT /F1 10 Tf 40 789 Td 14 TL\n";
        foreach ($lines as $line) {
            $line=preg_replace('/[^\x20-\x7e\x80-\x91\xb7]/','?',strtr($line,$map));
            foreach (explode("\n",wordwrap($line,83,"\n",true)) as $row) {
                $stream.='<'.bin2hex($row)."> Tj T*\n";
            }
        }
        $stream.="ET\n";
        $objects=[
            '<< /Type /Catalog /Pages 2 0 R >>',
            '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
            '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
            "<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding << /Type /Encoding /BaseEncoding /WinAnsiEncoding /Differences [128 $glyphs] >> >>",
            '<< /Length '.strlen($stream)." >>\nstream\n".$stream.'endstream'
        ];
        $bytes="%PDF-1.4\n";
        $xref="xref\n0 6\n0000000000 65535 f \n";
        foreach ($objects as $i=>$obj) {
            $xref.=sprintf("%010d 00000 n \n",strlen($bytes));
            $bytes.=($i+1)." 0 obj\n$obj\nendobj\n";
        }
        return $bytes.$xref."trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n".strlen($bytes)."\n%%EOF\n";
    }

    private static function signatureInput(array $o, string $file): string
    {
        return json_data(['dsllm.sale/34',$o['tenant'],$o['id'],$o['business_sub'],$o['buyer']['nip'],
            $o['contract']['sha256'],hash('sha256',$file)]);
    }

    /** Local signing identity, not a customer's qualified electronic signature. */
    private static function endorsement(array $o, bool $pdf): array
    {
        $sha=$o['contract']['sha256'];
        $file = $pdf ? self::pdf($o) : '';
        $key=sodium_crypto_sign_seed_keypair(secret('sales:signature:34'));
        $sig=sodium_crypto_sign_detached(self::signatureInput($o,$file),sodium_crypto_sign_secretkey($key));
        return ['sha256'=>$sha,'accepted'=>true,'signature'=>base64_encode($sig)]+($pdf?['pdf_b64'=>base64_encode($file)]:[]);
    }

    private static function signatureValid(array $o): bool
    {
        if (!isset($o['signature']['signature'],$o['contract']['sha256'],$o['contract']['text'])) return false;
        $sig=base64_decode($o['signature']['signature'],true);
        if ($sig===false || strlen($sig)!==SODIUM_CRYPTO_SIGN_BYTES ||
            !hash_equals($o['contract']['sha256'],hash('sha256',$o['contract']['text']))) return false;
        $file=$o['signature']['with_pdf'] ? self::pdf($o) : '';
        $key=sodium_crypto_sign_publickey(sodium_crypto_sign_seed_keypair(secret('sales:signature:34')));
        return sodium_crypto_sign_verify_detached($sig,self::signatureInput($o,$file),$key);
    }

    private static function accountingMode(): string
    {
        $mode=getenv('SW_ACCOUNTING') ?: 'simulation';
        self::check(in_array($mode,['manual','simulation'],true),503,'Sprawdź profil fakturowania.');
        return $mode;
    }

    private static function books(array $db, array $a): array
    {
        self::authorize($a,['admin'],'billing.read');
        self::check(empty($a['reviewer']),403);
        $rows=[];
        foreach (array_reverse($db['orders'] ?? []) as $o) {
            if (isset($o['signature'])) $rows[]=['id'=>$o['id'],'status'=>$o['status'],'review'=>$o['review'],'at'=>$o['signed_at']];
        }
        $offset=filter_var($_GET['offset'] ?? 0,FILTER_VALIDATE_INT);
        self::check(is_int($offset) && $offset>=0,422);
        return ['mode'=>self::accountingMode(),'items'=>array_slice($rows,$offset,100),'next'=>count($rows)>$offset+100?$offset+100:null];
    }

    private static function draft(array $o): array
    {
        $d=self::subset($o,'id buyer title amount_minor net_minor currency version');
        $d['contract_sha256']=$o['contract']['sha256'];
        $d['simulation']=true;
        $d['seller']='prototypowanie.pl';
        return $d+['approval'=>self::digest($d)];
    }

    private static function review(array $db, array $o, array $a): array
    {
        self::authorize($a,['admin'],'billing.read');
        self::check(empty($a['reviewer']),403);
        self::check(self::signatureValid($o));
        $events=[];
        foreach ($db['journal'] ?? [] as $e) {
            if ($e['id']===$o['id']) $events[]=['action'=>$e['event'],'stamp'=>$e['at'],'amount_minor'=>$e['amount_minor']];
        }
        return ['mode'=>self::accountingMode(),'draft'=>self::draft($o),'state'=>$o['review'],'history'=>$events,
                'settlement'=>self::subset($db['claims'][$o['id']] ?? [],'status amount_minor clawback_minor settled_at')];
    }

    private static function upo(array $o): string
    {
        $inv=$o['invoice'];
        return '<?xml version="1.0" encoding="UTF-8"?><UPO simulation="true"><Id>'.h($inv['ksef']['number']).
            '</Id><Invoice>'.h($inv['number']).'</Invoice><Reference>'.h($o['id']).'</Reference><AmountPLNMinor>'.
            $o['amount_minor'].'</AmountPLNMinor><Approval>'.h($inv['approval']).'</Approval><Timestamp>'.h($inv['issued_at']).'</Timestamp></UPO>';
    }

    private static function invoiceValid(array $o): bool
    {
        return isset($o['invoice']) && self::signatureValid($o)
            && $o['invoice']['amount_minor']===$o['amount_minor']
            && $o['invoice']['approval']===self::draft($o)['approval']
            && $o['invoice']['ksef']['upo_verified']===true
            && hash_equals($o['invoice']['ksef']['upo_sha256'],hash('sha256',self::upo($o)));
    }

    private static function issue(array &$db,array &$o): array
    {
        if (isset($o['invoice'])) {
            self::check(self::invoiceValid($o));
            return $o['invoice'];
        }
        self::check($o['status']==='signed' && self::signatureValid($o));
        $hash=self::draft($o)['approval'];
        self::check(self::accountingMode()==='simulation' || ($o['approval'] ?? null)===$hash,409,'Księgowość musi zatwierdzić ten dokument.');
        $seq=($db['last_invoice'] ?? 0)+1;
        $db['last_invoice']=$seq;
        $o['invoice']=[
            'id'=>'wf-demo-'.$seq,'number'=>'TEST/'.gmdate('Y').'/'.$seq,
            'issued_at'=>gmdate('c'),'seller'=>'prototypowanie.pl','simulation'=>true,'provider'=>'wfirma',
            'amount_minor'=>$o['amount_minor'],'net_minor'=>$o['net_minor'],'vat_minor'=>$o['amount_minor']-$o['net_minor'],
            'approval'=>$hash,'currency'=>'PLN','ksef'=>['number'=>'KSEF-DEMO-'.strtoupper(substr($hash,0,20)),'status'=>'accepted','simulation'=>true],
        ];
        $o['invoice']['ksef']['upo_sha256']=hash('sha256',self::upo($o));
        $o['invoice']['ksef']['upo_verified']=true;
        $o['status']='invoiced';
        $o['review']='accepted';
        self::event($db,$o['business_sub'],$o['id'],'invoiced',$o['amount_minor']);
        return $o['invoice'];
    }

    private static function documents(array &$db, array &$o, array $a, string $op, array $b): array
    {
        if ($op==='accounting') {
            self::authorize($a,['admin'],'billing.read',true);
            self::fields($b,'action approval');
            self::check($o['status']==='signed' && self::signatureValid($o) && $b['approval']===self::draft($o)['approval']);
            self::check(in_array($b['action'],['approve','reject'],true),422);
            $o['review']=$b['action']==='approve'?'approved':'rejected';
            $o['approval']=$b['action']==='approve'?$b['approval']:null;
            self::event($db,$a['sub'],$o['id'],$o['review']);
            return self::review($db,$o,$a);
        }
        if ($op==='invoices/issue') {
            self::authorize($a,['admin','business'],'billing.read');
            self::fields($b,'');
            return self::issue($db,$o);
        }
        self::authorize($a,['business'],$op==='offers/accept'?'portal.orders billing.read':'portal.sign billing.read',$op!=='offers/accept');
        self::check(($a['representative'] ?? false)===true,403,'Wymagany przedstawiciel firmy.');
        if ($op==='offers/accept') {
            self::fields($b,'version');
            self::check($b['version']===$o['version']);
            if ($o['status']==='contract') return $o['contract'];
            self::check($o['status']==='offered');
            $o['status']='contract';
            $o['contract']=self::contract($o);
            self::event($db,$a['sub'],$o['id'],'contract');
            return $o['contract'];
        }
        self::check($o['status']==='contract');
        if ($op==='confirm') return self::endorsement($o,$b['pdf'] ?? false);
        self::fields($b,'sha256 accepted signature','pdf_b64');
        $expected=self::endorsement($o,isset($b['pdf_b64']));
        foreach ($expected as $key=>$v) {
            self::check(is_string($v) ? is_string($b[$key]) && hash_equals($v,$b[$key]) : $v===$b[$key],403,'Podpis nie dotyczy tej wersji umowy.');
        }
        $o['signed_at']=gmdate('c');
        $o['signature']=['status'=>'signed','at'=>$o['signed_at'],'sha256'=>$b['sha256'],'signature'=>$b['signature'],
            'with_pdf'=>isset($b['pdf_b64']),'simulation'=>true,'method'=>'Ed25519 / serwer testowy'];
        $o['status']='signed';
        $o['review']='draft';
        self::event($db,$a['sub'],$o['id'],'signed');
        return $o['signature'];
    }

    private static function page(string $title, string $text, string $actions=''): never
    {
        respond('<!doctype html><html lang="pl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            .'<title>'.h($title).'</title><link rel="stylesheet" href="/p0.css"><main><article><small>wdrozenie.pl · Symulacja</small>'
            .'<h1>'.h($title).'</h1><pre>'.h($text).'</pre>'.$actions.'<p><a href="/">Wróć do portalu</a></p></article></main></html>','text/html; charset=utf-8');
    }

    private static function render(array $db,array $o,array $a,string $op): never
    {
        if ($op==='statement') {
            self::authorize($a,['partner','admin'],'settlements.read');
            $c=$db['claims'][$o['id']] ?? fail(404,'Brak prowizji.');
            self::page('Zestawienie prowizji partnera',implode("\n",[
                $c['title'].' · '.$c['campaign'],'Numer '.$c['id'],'Status '.$c['status'],
                'Sprzedaż netto '.self::money($c['net_minor']),'Koszt '.self::money($c['cost_minor']),
                'Udział '.($c['partner_bps']/100).'%','Prowizja '.self::money($c['amount_minor']),
                'Do odzyskania '.self::money($c['clawback_minor']),'Dokument '.($c['document']['number'] ?? 'brak'),
                'Referencja '.($c['reference'] ?? 'brak')
            ]));
        }
        self::authorize($a,['admin','business'],'billing.read');
        if ($op==='contracts/print' || $op==='contracts/sign.pdf') {
            self::check(isset($o['contract']),404);
            if ($op==='contracts/print') self::page('Umowa wdrożenia',$o['contract']['text']."\nSHA-256 ".$o['contract']['sha256']);
            $bytes=self::pdf($o);
            $title='Umowa testowa';
            $name='Umowa.pdf';
            $type='application/pdf';
            $extra=['Umowa.txt'=>$o['contract']['text']];
        } elseif ($op==='invoices/print' || $op==='invoices/upo') {
            self::check(self::invoiceValid($o),404);
            $inv=$o['invoice'];
            if ($op==='invoices/print') self::page('Faktura testowa '.$inv['number'],implode("\n",[
                'Sprzedawca prototypowanie.pl','Kupujący '.$o['buyer']['name'].' · NIP '.$o['buyer']['nip'],$o['title'],
                'Netto '.self::money($inv['net_minor']),'VAT 23% '.self::money($inv['vat_minor']),'Brutto '.self::money($inv['amount_minor']),
                'KSeF · symulacja '.$inv['ksef']['number'],'Dokument demonstracyjny. Nie służy do księgowania.'
            ]));
            $bytes=self::upo($o);
            $title='UPO testowe';
            $name='UPO.xml';
            $type='application/xml';
            $extra=[];
        } else fail(404,'Nie ma dokumentu.');
        $sha=hash('sha256',$bytes);
        if (($_GET['svgdoc'] ?? '')==='1') {
            $p=['title'=>$title,'category'=>'Wdrożenie · test','tags'=>['wdrozenie','test'],'modules'=>['files','form','notes'],
                'fields'=>['Plik źródłowy','SHA-256'],'columns'=>[],'tasks'=>[],'protection'=>'public'];
            $s=SvgDoc::initial();
            $s['fields']=[$name,$sha];
            $s['notes']='Dokument symulacyjny. Ta jawna kopia zawiera dane firmy.';
            $bytes=SvgDoc::sign(SvgDoc::assemble($p,$s,[$name=>$bytes]+$extra));
            $name=pathinfo($name,PATHINFO_FILENAME).'.svgdoc.svg';
            $type='image/svg+xml';
        }
        respond($bytes,$type,$name,200,['X-Original-SHA256'=>$sha,'X-Checksum-SHA256'=>hash('sha256',$bytes),
            'Content-Security-Policy'=>"sandbox; default-src 'none'",'X-Content-Type-Options'=>'nosniff']);
    }

    private static function poster(array $plan): never
    {
        $title=h($plan['title']);
        $price=h(self::money($plan['amount_minor']));
        $color=preg_match('/^#[a-fA-F0-9]{6}$/D',$plan['color'])?$plan['color']:'#124c38';
        $svg='<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">'
            .'<rect width="1200" height="630" fill="'.$color.'"/><g fill="#fff" font-family="sans-serif">'
            .'<text x="75" y="100" font-size="26">REKLAMA · WDROZENIE.PL</text>'
            .'<text x="75" y="278" font-size="62">'.$title.'</text><text x="75" y="400" font-size="45">'.$price.' brutto</text>'
            .'<text x="75" y="552" font-size="28">Oferta demonstracyjna · Szczegóły w linku partnera</text></g></svg>';
        respond($svg,'image/svg+xml','Oferta-'.$plan['id'].'.svg');
    }
}
