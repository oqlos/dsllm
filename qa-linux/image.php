<?php
declare(strict_types=1);
// Host-only reproducible newc generator for run.sh. Use trusted ELF inputs only.
if (PHP_SAPI !== 'cli' || $argc !== 7) exit(2);
[, $dest,$cli,$fpm,$nginx,$bb,$installer]=$argv;
$out=fopen($dest,'xb');
if (!$out) exit(2);

function entry34(string $name,int $mode,string $bytes='',int $major=0,int $minor=0):void {
    global $out;
    static $ino=1,$listed=[];
    if (isset($listed[$name])) throw new Exception('Duplicate member '.$name);
    $listed[$name]=1;
    $fields=[$ino++,$mode,0,0,1,1,strlen($bytes),0,0,$major,$minor,strlen($name)+1,0];
    $head='070701'.implode('',array_map(static fn($v)=>sprintf('%08x',$v),$fields)).$name."\0";
    foreach ([$head,$bytes] as $part) {
        if (fwrite($out,$part)!==strlen($part)) throw new Exception('Failed to write CPIO.');
        fwrite($out,str_repeat("\0",(4-strlen($part)%4)%4));
    }
}
function copy34(string $to, string $from, int $mode=0755):void {
    if (!is_file($from)) throw new Exception('Missing '.$from);
    entry34($to,0100000|$mode,file_get_contents($from));
}
function lib34(string $program,array &$libs):void {
    exec('LC_ALL=C ldd '.escapeshellarg($program).' 2>&1',$lines,$rc);
    if ($rc!==0) throw new Exception('ldd failed. Supply a trusted ELF file. '.$program);
    foreach ($lines as $line) {
        if (str_contains($line,'not found')) throw new Exception('Missing dependency '.$line);
        if (preg_match('~^\s*([^/\s]+) => (/\S+) \(~',$line,$m)) $libs[$m[1]]=$m[2];
    }
}
$dirs='etc usr usr/lib usr/lib/ssl usr/share usr/share/zoneinfo usr/share/zoneinfo/Europe bin proc sys dev lib lib64 tmp run opt stage stage/dsllm stage/dsllm/plesk stage/dsllm/plesk-installer var var/log var/lib var/lib/nginx ext';
foreach (explode(' ',$dirs) as $name) entry34($name,0040755);
foreach (['console'=>[5,1],'null'=>[1,3],'urandom'=>[1,9]] as $name=>[$a,$b]) entry34('dev/'.$name,0020600,'',$a,$b);
copy34('lib64/ld-linux-x86-64.so.2','/lib64/ld-linux-x86-64.so.2');
foreach (['UTC','Europe/Warsaw'] as $z) copy34("usr/share/zoneinfo/$z","/usr/share/zoneinfo/$z",0644);
copy34('bin/busybox',$bb);
$libs=[];
foreach (['php'=>$cli,'php-fpm'=>$fpm,'nginx'=>$nginx] as $name=>$program) {
    copy34("bin/$name",$program);
    lib34($program,$libs);
}
lib34('sorust/component/_bin/dsllm34-fees',$libs);
$ini="date.timezone=Europe/Warsaw\nextension_dir=/ext\nmemory_limit=256M\n";
$ext=getenv('SW34_EXT')?:ini_get('extension_dir');
foreach (['mbstring','ctype','fileinfo','iconv','posix'] as $mod) {
    if (extension_loaded($mod)) continue;
    $file="$ext/$mod.so";
    copy34("ext/$mod.so",$file);
    lib34($file,$libs);
    $ini.="extension=$mod\n";
}
foreach ($libs as $name=>$file) copy34("lib/$name",$file);
entry34('etc/php.ini',0100644,$ini);
entry34('usr/lib/ssl/openssl.cnf',0100644,"[req]\ndistinguished_name=dn\n[dn]\n");
entry34('etc/passwd',0100644,"root:x:0:0:root:/root:/bin/sh\nwww-data:x:33:33:www-data:/tmp:/bin/false\nsw34-fpm:x:10001:10001:sw34:/tmp:/bin/false\n");
entry34('etc/group',0100644,"root:x:0:\nwww-data:x:33:\nsw34-fpm:x:10001:\n");
entry34('etc/nginx.conf',0100644,<<<'NGINX'
user www-data;
worker_processes 1;
error_log /tmp/nginx.log error;
pid /tmp/nginx.pid;
events { worker_connections 128; }
http {
    client_body_temp_path /var/lib/nginx/body;
    fastcgi_temp_path /var/lib/nginx/fastcgi;
    proxy_temp_path /tmp/proxy;
    scgi_temp_path /tmp/scgi;
    uwsgi_temp_path /tmp/uwsgi;
    include /etc/server.conf;
}
NGINX);
entry34('etc/fpm.conf',0100644,<<<'FPM'
[global]
pid = /tmp/fpm.pid
daemonize = no
error_log = /tmp/fpm.log
include = /etc/pool.conf
FPM);
// Only include files in the release manifest. No live config or volume enters the VM.
$prefix='stage/dsllm/plesk/';
$manifest='SHA256SUMS.txt';
if(is_link($manifest)||!is_file($manifest))throw new Exception('Missing release checksum manifest.');
copy34($prefix.$manifest,$manifest,0644);
$made=[];$count=0;
foreach (file($manifest,FILE_IGNORE_NEW_LINES) as $line) {
    if(!preg_match('~^([a-f0-9]{64})  ([a-zA-Z0-9._/-]+)$~D',$line,$m)) throw new Exception('Invalid release checksum format');
    $file=$m[2];
    if(str_contains($file,'..')||str_contains($file,'//')||str_starts_with($file,'/')||
       str_starts_with($file,'var/')||$file==='config/local.php'||str_ends_with($file,'.env')||
       is_link($file)||realpath($file)!==getcwd().'/'.$file||!is_file($file)||hash_file('sha256',$file)!==$m[1])
        throw new Exception('Invalid source member or checksum '.$file);
    $pieces=explode('/',$file);
    array_pop($pieces);
    $dir=$prefix;
    foreach ($pieces as $piece) {
        $dir.=$piece;
        if(!isset($made[$dir])){
            entry34($dir,0040755);
            $made[$dir]=1;
        }
        $dir.='/';
    }
    copy34($prefix.$file,$file,is_executable($file)||$file==='sorust/component/_bin/dsllm34-fees'?0755:0644);
    ++$count;
}
echo 'Verified release inputs '.$count.' files, manifest sha256='.hash_file('sha256',$manifest)."\n";
foreach (['install.php','Installer.php'] as $name){
    $path=$installer.'/'.$name;
    if(is_link($path)) throw new Exception('Installer symlink denied');
    copy34('stage/dsllm/plesk-installer/'.$name,$path,0644);
    echo 'Installer '.$name.' sha256='.hash_file('sha256',$path)."\n";
}
copy34('init',__DIR__.'/init');
copy34('http-cycle.php',__DIR__.'/http-cycle.php',0644);
entry34('TRAILER!!!',0);
echo 'CPIO bytes '.ftell($out)."\n";
fclose($out);
