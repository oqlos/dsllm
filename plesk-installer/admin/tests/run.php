<?php
declare(strict_types=1);
if (PHP_SAPI!=='cli')exit(1);
require __DIR__.'/../roots.php';
umask(0077);
$dir=realpath(sys_get_temp_dir()).'/roots35-'.bin2hex(random_bytes(6));
check35(mkdir($dir,0700),'mktemp');
register_shutdown_function(static function()use($dir){
    foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator($dir,FilesystemIterator::SKIP_DOTS),RecursiveIteratorIterator::CHILD_FIRST) as $f) {
        if ($f->isLink()||$f->isFile())unlink($f->getPathname());
        else rmdir($f->getPathname());
    }
    rmdir($dir);
});
$sites=['wd.test','app.test','shop.test','auth.test'];
$home=$dir.'/domains/host.test';
mkdir($home,0700,true);
if (($argv[1]??'')==='--integrated') {
    $cmd=[PHP_BINARY,__DIR__.'/../../install.php','apply','--target='.$home.'/dsllm','--domains='.implode(',',$sites)];
    $proc=proc_open($cmd,[['file','/dev/null','r'],['pipe','w'],['pipe','w']],$pipes);
    check35(is_resource($proc),'Nie można uruchomić instalatora');
    $log=stream_get_contents($pipes[1]);fclose($pipes[1]);
    $err=stream_get_contents($pipes[2]);fclose($pipes[2]);
    check35(proc_close($proc)===0&&str_contains($log,'ACTIVATED '),'Błąd instalatora '.$err);
    $files=realpath($home.'/dsllm/current');
    echo "PASS actual PHP installer applied to four isolated test hosts, Plesk CLI simulated\n";
} else {
    $raw=json_encode(['format'=>1,'storage'=>$home.'/dsllm/shared/var','origins'=>array_map(fn($s)=>"https://$s",$sites),'profile'=>'demo']);
    $release='releases/'.substr(hash('sha256',$raw),0,20);
    $files="$home/dsllm/$release";
    mkdir($files.'/public',0700,true);
    symlink($release,"$home/dsllm/current");
    check35(copy(__DIR__.'/../../../plesk/public/index.php',$files.'/public/index.php'),'index.php');
    check35(copy(__DIR__.'/../../../plesk/public/.htaccess',$files.'/public/.htaccess'),'.htaccess');
    file_put_contents($files.'/deployment.json',$raw);
    file_put_contents($home.'/dsllm/.dsllm-install',"dsllm-35\n");
    touch($home.'/dsllm/.dsllm.lock');
}
touch("$dir/isolated-test");
$input=["--home=$home",'--domains='.implode(',',$sites)];
$original=[];
foreach ($sites as $s) {
    $original[$s]="$home/$s-home";
    mkdir($original[$s],0700);
    file_put_contents("$dir/$s",$original[$s]);
}
$target=array_fill_keys($sites,$home.'/'.TARGET35);
$state=static function()use($dir,$sites){
    $v=[];foreach ($sites as $s) $v[$s]=trim(file_get_contents("$dir/$s"));return $v;
};
$run=static function(array $args,?string $error=null)use($dir){
    $failure='';
    ob_start();
    try {
        admin35($args,"$dir/domains","$dir/backups",static fn($a)=>cli35(['/bin/sh',__DIR__.'/stub.sh',$dir,...$a]));
    } catch (Throwable $e) {$failure=$e->getMessage();}
    $msg=ob_get_clean();
    check35(!str_contains($msg.$failure,'Do not leak this string'),'Nie wolno wypisać danych z CLI');
    if($error===null)check35($failure==='','Błąd testu '.$failure);
    else check35($failure!==''&&str_contains($failure,$error),'Pomijanie oczekiwanej odmowy '.$error.' / '.$failure);
    return $msg;
};
$apply=[...$input,'--apply'];
$busy=fopen($home.'/dsllm/.dsllm.lock','rb');
check35(flock($busy,LOCK_EX|LOCK_NB),'Test lock');$run($apply,'Instalator pracuje');fclose($busy);
$run($input);
check35($state()===$original&&!is_dir("$dir/backups")&&!str_contains(file_get_contents("$dir/history"),'domain -u'),'Dry run');
echo "PASS dry run, four verified reads, no writes, CLI output redacted\n";
foreach ([
    [$input[0],'--domains=wd.test,wd.test,shop.test,auth.test'],
    [$input[0],'--domains=wd.test,app.test,shop.test,auth.pl'],
    [$input[0],'--domains=wd.test,app.test,shop.test,auth.pl','--private-staging'],
    [$input[0],'--domains=wd.test,app.test,shop.test,auth.lab.example.pl'],
    [...$input,'--restore=../escape'],
    [...$input,'--apply=true'],
    [...$input,'--apply','--apply']
] as $set) $run($set,'');
options35([$input[0],'--domains=wd.test,app.test,shop.test,auth.lab.example.pl','--private-staging'],"$dir/domains");
$run([$input[0],'--domains=app.test,wd.test,shop.test,auth.test','--apply'],'kolejność');
touch($files.'/public/config.php');$run($apply,'Nieoczekiwane');unlink($files.'/public/config.php');
echo "PASS domain scope, duplicate/unknown options, manifest order, unsafe public file\n";
file_put_contents("$dir/auth.test","$dir/domains/other.test/httpdocs");
$run($apply,'subskrypcji');file_put_contents("$dir/auth.test",$original['auth.test']);
$extra="$dir/ambiguous-shop.test";touch($extra);$run($apply,'subskrypcji');unlink($extra);
$extra="$dir/reject-info-shop.test";touch($extra);$run($apply,'kodem 8');unlink($extra);
check35($state()===$original&&!str_contains(file_get_contents("$dir/history"),'domain -u'),'Preflight changed site');
echo "PASS cross-subscription, duplicate WWW-Root and failed CLI preflight prevent writes\n";
$report=$run($apply);
check35($state()===$target&&preg_match('/kopii ([a-f0-9]{24})/',$report,$m)===1,'Deploy');
$restore=[...$input,'--restore='.$m[1]];
$backup="$dir/backups/".$m[1].'.json';
check35((fileperms($backup)&0777)===0600&&!str_contains(file_get_contents($backup),'Do not leak'),'Backup mode');
check35(str_contains($run($apply),'Brak zmian'),'Repeated apply');
$run($restore);check35($state()===$target,'Restore preview');
$run([...$restore,'--apply']);check35($state()===$original,'Restore');
echo "PASS apply 4/4, readback, private backup, idempotency, restore preview, restore 4/4\n";
$extra="$dir/reject-after-shop.test";touch($extra);$run($apply,'Wycofano');
check35($state()===$original,'Rollback after partial write');unlink($extra);
$extra="$dir/ignore-shop.test";touch($extra);$run($apply,'Brak potwierdzenia');
check35($state()===$original,'Rollback after false success');unlink($extra);
echo "PASS rollback after CLI failed post-write and after false success\n";
touch("$dir/reject-after-shop.test");touch("$dir/cannot-restore-app.test");
$run($apply,'Sprawdź ręcznie app.test');
check35($state()===array_replace($original,['app.test'=>$target['app.test']]),'Rollback conflict');
echo "PASS partial restore failure identified, independent domains restored\n";
