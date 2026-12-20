<?php
declare(strict_types=1);
// No host systemctl or privilege changes. systemd-analyze only reads the isolated, staged unit files.
if(PHP_SAPI!=='cli')exit(1);
require __DIR__.'/service.php';
final class Fake35 implements Manager35 {
    public bool $active=false;
    public bool $loaded=false;
    public bool $enabled=false;
    public bool $bad=false;
    public bool $syntax=false;
    public function inspect(bool $exists): void {demand35($this->loaded===$exists,'Nieoczekiwany stan systemd.');}
    public function syntax(string $dir): void {
        demand35(is_executable($dir.'/'.NAME35),'Brak binarki.');
        if($this->syntax){
            $job=proc_open(['/usr/bin/systemd-analyze','verify',$dir.'/'.NAME35.'.service',$dir.'/'.NAME35.'.socket'],
                [0=>['file','/dev/null','r'],1=>STDOUT,2=>STDERR],$pipes,'/');
            demand35($job && proc_close($job)===0,'Błędna składnia jednostek.');
        }
    }
    public function stop():void {$this->active=false;}
    public function enable():void {$this->loaded=$this->enabled=$this->active=true;}
    public function disable():void {$this->enabled=false;}
    public function reload():void {$this->loaded=false;}
    public function probe():void{
        if($this->bad){$this->bad=false;throw new RuntimeException('Symulowana odmowa.');}
        demand35($this->active&&$this->enabled,'Gniazdo nieaktywne.');
    }
}
function reject35(callable $fn,string $match):void{
    try{$fn();}catch(Throwable $e){demand35(str_contains($e->getMessage(),$match),'Niespodziewana odmowa. '.$e->getMessage());return;}
    throw new RuntimeException('Oczekiwano odmowy '.$match);
}
function remove35(string $dir):void{
    if(is_link($dir)||!is_dir($dir)){unlink($dir);return;}
    foreach(new FilesystemIterator($dir) as $f)remove35($f->getPathname());
    rmdir($dir);
}
$folder=realpath(sys_get_temp_dir()).'/dsllm-svc-'.bin2hex(random_bytes(12));
if(!mkdir($folder,0700))exit(1);
try{
    $cmd=['service.php','install','--fpm-user','pleskdemo','--group','sw-fees'];
    demand35(args35($cmd)[3]===false,'Niebezpieczne ustawienie.');
    foreach(['root','psacln','bad name','../bad','--apply','key%a',"a\n"] as $group){
        $test=$cmd;$test[5]=$group;
        reject35(fn()=>args35($test),'dedykowaną');
    }
    reject35(fn()=>args35([...$cmd,'--apply','--apply']),'powtórzony');
    echo "PASS dry run, separate group, invalid input and duplicate flags\n";
    $root=$folder.'/admin';$units=$folder.'/units';mkdir($units,0700);
    $fixture=$folder.'/source';
    foreach(['sorust/worker.rs','sorust/component/sorust-artifacts.json','sorust/component/_bin/'.NAME35,'infra/'.NAME35.'.service','infra/'.NAME35.'.socket'] as $rel){
        $src=dirname(__DIR__,2).'/plesk/'.$rel;$dst=$fixture.'/'.$rel;
        if(!is_dir(dirname($dst)))mkdir(dirname($dst),0700,true);
        copy($src,$dst);
    }
    $pkg=Package35::render($fixture,$root,'sw-fees');
    file_put_contents($fixture.'/sorust/worker.rs','tamper');
    reject35(fn()=>Package35::render($fixture,$root,'sw-fees'),'SHA-256');
    echo "PASS pinned hashes of binary, source, manifest and both unit templates\n";
    $mock=new Fake35();
    $mock->syntax=in_array('--syntax',$argv,true);
    $service=new Controller35($mock,$root,$units,'pleskdemo','sw-fees');
    $socket=$units.'/'.NAME35.'.socket';
    $active=$units.'/'.NAME35.'.service';
    symlink($folder.'/missing',$socket);
    reject35(fn()=>$service->apply('install',$pkg),'Zajęta');
    unlink($socket);
    $mock->bad=true;
    reject35(fn()=>$service->apply('install',$pkg),'Przywrócono');
    demand35(!any35($active)&&!any35($socket)&&!$mock->enabled&&!$mock->loaded&&!$mock->active,'Sprzątanie pierwszej instalacji.');
    echo "PASS refused occupied path; failed first installation restored absence\n";
    $service->apply('install',$pkg);
    $service->apply('verify',$pkg);
    if($mock->syntax)echo "PASS systemd-analyze verify of staged service and socket\n";
    demand35(str_contains($service->apply('install',$pkg),'już aktywna'),'Powtórne uruchomienie.');
    demand35(str_contains(file_get_contents($socket),'SocketGroup=sw-fees'),'Właściciel gniazda.');
    echo "PASS installation, verification and idempotent retry with stub manager\n";
    $pkg2=$pkg;
    $pkg2['id']=hash('sha256','next release stub');
    $pkg2[NAME35.'.service']=str_replace($pkg['id'],$pkg2['id'],$pkg[NAME35.'.service']);
    $mock->bad=true;
    reject35(fn()=>$service->apply('install',$pkg2),'Przywrócono');
    demand35(file_get_contents($active)===$pkg[NAME35.'.service']&&$mock->active,'Nie odtworzono ostatniej sprawnej wersji.');
    $service->apply('install',$pkg2);
    demand35(file_get_contents($active)===$pkg2[NAME35.'.service']&&$mock->active,'Błąd aktualizacji.');
    $service->apply('rollback',$pkg2);
    demand35(file_get_contents($active)===$pkg[NAME35.'.service']&&$mock->active,'Niepowodzenie powrotu do pierwszej wersji.');
    echo "PASS failed probe restores prior service, upgrade and rollback with stub manager\n";
    file_put_contents($active,'manual change');
    reject35(fn()=>$service->apply('install',$pkg),'Zmieniono');
    file_put_contents($active,$pkg[NAME35.'.service']);
    $binary=$root.'/releases/'.$pkg['id'].'/'.NAME35;
    chmod($binary,0777);
    reject35(fn()=>$service->apply('verify',$pkg),'Zmieniony plik');
    chmod($binary,0755);
    file_put_contents($root.'/pending.json','interrupted');
    reject35(fn()=>$service->apply('install',$pkg),'Niedokończona');
    echo "PASS refused modified service, unsafe mode and interrupted transaction\n";
    $root2=$folder.'/first';$units2=$folder.'/firstunits';mkdir($units2,0700);
    $first=new Controller35(new Fake35(),$root2,$units2,'pleskdemo','sw-fees');
    $new=Package35::render(dirname(__DIR__,2).'/plesk',$root2,'sw-fees');
    $first->apply('install',$new);$first->apply('rollback',$new);
    demand35(!any35($units2.'/'.NAME35.'.socket')&&!any35($units2.'/'.NAME35.'.service'),'Błąd wycofania pierwszej wersji.');
    echo "PASS rollback of first release detaches units from temporary directory\n";
}finally{remove35($folder);}
