<?php
declare(strict_types=1);
// Host-only reproducible newc generator for tests/sorust-vm.sh. Use trusted ELF inputs only.
if (PHP_SAPI !== 'cli' || $argc !== 6) exit(2);
[, $dest,$cli,$fpm,$nginx,$bb]=$argv;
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
$dirs='etc usr usr/lib usr/lib/ssl usr/share usr/share/zoneinfo usr/share/zoneinfo/Europe bin proc sys dev lib lib64 tmp run opt opt/dsllm34 var var/log var/lib var/lib/nginx ext opt/dsllm34/config opt/dsllm34/tests';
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
$ini="date.timezone=Europe/Warsaw\nextension_dir=/ext\nmemory_limit=128M\n";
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
    include /opt/dsllm34/infra/dsllm34.nginx.conf;
}
NGINX);
entry34('etc/fpm.conf',0100644,<<<'FPM'
[global]
pid = /tmp/fpm.pid
daemonize = no
error_log = /tmp/fpm.log
include = /opt/dsllm34/infra/dsllm34.pool.conf
FPM);
foreach (['infra','public','src','resources','sorust'] as $top) {
    $base='opt/dsllm34/';
    entry34($base.$top,0040755);
    $iterator=new RecursiveIteratorIterator(new RecursiveDirectoryIterator($top, FilesystemIterator::SKIP_DOTS), RecursiveIteratorIterator::SELF_FIRST);
    foreach ($iterator as $item) {
        $path=$item->getPathname();
        if ($item->isLink()) throw new Exception('Symlink denied '.$path);
        if (str_contains($path,'/.') || str_ends_with($path,'.env') || preg_match('/\.(exe|apk|deb|key|pem|zip)$/i',$path)) continue;
        if ($item->isDir()) entry34($base.$path,0040755);
        elseif ($item->isFile()) copy34($base.$path,$path,$item->isExecutable()?0755:0644);
    }
}
foreach (['sorust-check.php','sorust-web.php','commerce.php','sorust-activation.php','http.php','sales.php','projects.php','legacy.php','identity.php'] as $test) {
    if (is_file('tests/'.$test)) copy34('opt/dsllm34/tests/'.$test,'tests/'.$test,0644);
}
copy34('opt/dsllm34/config/directory.example.json','config/directory.example.json',0644);
copy34('init','tests/sorust-init');
entry34('opt/dsllm34/releases',0040755);
foreach (['kuchnie-poznan','cnc-lodz','serwis-gdansk'] as $slug) {
    $folder="releases/$slug";
    entry34('opt/dsllm34/'.$folder,0040755);
    entry34('opt/dsllm34/'.$folder.'/app',0040755);
    foreach (['index.html','app.js','app.css','sw.js','config.json','manifest.webmanifest','icon-192.png','icon-512.png'] as $file) {
        $path=$folder.'/app/'.$file;
        if (is_link($path)) throw new Exception('PWA symlink denied');
        copy34('opt/dsllm34/'.$path,$path,0644);
    }
}
entry34('TRAILER!!!',0);
echo 'CPIO bytes '.ftell($out)."\n";
fclose($out);
