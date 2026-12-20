<?php
declare(strict_types=1);
if(PHP_SAPI!=='cli')exit(1);
require __DIR__.'/../src/Core.php';
require APP_ROOT.'/sorust/Sorust34.php';
$cmd=$argv[1]??'help';
if($cmd==='code'){
    if((getenv('SW_PROFILE')?:'demo')!=='demo')exit(1);
    echo Auth::code()."\n";exit;
}
if($cmd==='init'||$cmd==='verify'){
    if(PHP_VERSION_ID<80200)throw new RuntimeException('Wymagany PHP 8.2 lub nowszy');
    foreach(['openssl','sodium','session','mbstring','json','ctype','hash','fileinfo','filter','zlib'] as $name){
        if(!extension_loaded($name))throw new RuntimeException('Brak rozszerzenia '.$name);
    }
    volume();secure_dir(DATA_ROOT.'/sessions');
    if($cmd==='verify'){
        $n=0;
        foreach(new RecursiveIteratorIterator(new RecursiveDirectoryIterator(DATA_ROOT,FilesystemIterator::SKIP_DOTS)) as $p){
            if($p->isFile()&&str_ends_with($p->getPathname(),'.svgdoc.svg')){
                store_read(substr($p->getPathname(),strlen(DATA_ROOT)+1,-11));++$n;
            }
        }
        echo "Zweryfikowane dokumenty SVGDoc $n\n";
    }
    echo json_data(['php'=>PHP_VERSION,'mode'=>Sorust34::mode(),'issuer'=>SvgDoc::issuer()['fingerprint'],'check'=>fees(10000)])."\n";exit;
}
if($cmd==='provision'){
    if(getenv('SW_PROFILE')!=='external'){fwrite(STDERR,"Wymagany profil external.\n");exit(2);}
    try{
        $data=stream_get_contents(STDIN,1048577);
        if(strlen($data)>1048576)throw new InvalidArgumentException();
        External::provision(json_decode($data,true,24,JSON_THROW_ON_ERROR));
    }catch(Throwable $e){fwrite(STDERR,"Odrzucono import katalogu kont. Sprawdź dane i uprawnienia.\n");exit(1);}
    echo "Zmieniono katalog i unieważniono poprzednie sesje.\n";exit;
}
echo "php bin/console.php init | code | verify | provision\n";
