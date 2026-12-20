<?php
declare(strict_types=1);
// Offline CLI. Validates only the pinned *test* publisher, with no browser or network calls.
// Use a previously trusted copy of this tool. Verify SHA-256 out-of-band on first installation.
if(PHP_SAPI!=='cli')exit(1);
const DISTRIBUTION_KEY='7b0ce49d5c2ffca76a8e7fdf1e723299d16362e1e6eb2d153d66b2acf8938a64';
function expect34(bool $ok):void{if(!$ok)throw new UnexpectedValueException();}
function dec34(string $s):string{$b=base64_decode($s,true);expect34(is_string($b));return $b;}
try{
    if(!isset($argv[1])||!is_file($argv[1])||is_link($argv[1])){
        fwrite(STDERR,"php -d memory_limit=512M bin/verify-release.php DSLLM-v34.svgdoc.svg [nowy-katalog]\n");exit(2);
    }
    expect34(filesize($argv[1])<=98000000);
    $svg=file_get_contents($argv[1]);
    $marker='<metadata id="dsllm-signature">';
    $i=strpos($svg,$marker);
    expect34($i!==false&&substr_count($svg,$marker)===1&&strlen($svg)-$i<1024&&str_ends_with($svg,'</metadata></svg>'));
    $sig=json_decode(dec34(substr($svg,$i+strlen($marker),-strlen('</metadata></svg>'))),true,5,JSON_THROW_ON_ERROR);
    $key=dec34($sig['publicKey']);
    expect34($sig['schema']==='dsllm.signature/1'&&count($sig)===3&&hash_equals(DISTRIBUTION_KEY,hash('sha256',$key)));
    expect34(sodium_crypto_sign_verify_detached(dec34($sig['signature']),substr($svg,0,$i).'</svg>',$key));
    $mark='<metadata id="svgdoc-collection">SDPUBLIC1.';
    $j=strpos($svg,$mark);expect34($j!==false&&$j<1024);
    $j+=strlen($mark);$end=strpos($svg,'</metadata>',$j);expect34($end!==false&&$end<$i);
    $compressed=dec34(substr($svg,$j,$end-$j));unset($svg);
    $raw=gzdecode($compressed,96*1048576);unset($compressed);
    $col=json_decode($raw,true,12,JSON_THROW_ON_ERROR);unset($raw);
    expect34($col['schema']==='svgdoc.collection/1'&&$col['title']==='DSLLM 34'&&count($col['files'])<=34);
    $hashes=[];$data=[];$size=0;
    foreach($col['files'] as $entry){
        $n=$entry['name'];$v=$entry['versions'][0];
        expect34(preg_match('/^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,127}$/D',$n)===1&&!isset($hashes[$n])&&count($entry['versions'])===1);
        $blob=dec34($v['data']);$hashes[$n]=hash('sha256',$blob);
        expect34(hash_equals($hashes[$n],$v['sha256']));
        if(!in_array($n,['svgdoc.policy','svgdoc-state.json'],true)){
            $size+=strlen($blob);expect34($size<=64*1048576);$data[$n]=$blob;
        }
    }
    unset($col);
    expect34(isset($data['DSLLM-Plesk-34.zip'],$data['DSLLM-Build-34.zip'],$data['SHA256SUMS.txt']));
    $lines='';ksort($data);
    foreach($data as $name=>$value)if($name!=='SHA256SUMS.txt')$lines.=$hashes[$name].'  '.$name."\n";
    expect34(hash_equals($lines,$data['SHA256SUMS.txt']));
    echo 'PASS Ed25519, SVGDoc i SHA-256, plików '.count($data)."\n";
    if(isset($argv[2])){
        umask(0077);
        expect34(!file_exists($argv[2])&&!is_link($argv[2])&&mkdir($argv[2],0700));
        foreach($data as $name=>$value){
            $out=fopen($argv[2].'/'.$name,'xb');expect34($out&&fwrite($out,$value)===strlen($value));fclose($out);
        }
        echo "Zapisano pliki do nowego katalogu.\n";
    }
}catch(Throwable $e){fwrite(STDERR,"Odmowa weryfikacji lub błąd zapisu. Sprawdź podpis, wersję, rozmiar i katalog docelowy.\n");exit(1);}
