<?php
declare(strict_types=1);
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
umask(0077);
ini_set('display_errors','0');
require __DIR__.'/Installer.php';
if (in_array($argv[1]??'help',['help','--help','-h'],true)) {
    echo <<<'TXT'
DSLLM 35 · instalator prywatnego pilota PHP 34.0.0
  php install.php plan  --target=/pełna/ścieżka/dsllm --domains=wdrozenie.test,application.test,sklep.test,login.test
  php install.php apply --target=/pełna/ścieżka/dsllm --domains=wdrozenie.test,application.test,sklep.test,login.test
  php install.php status|probe|rollback --target=/pełna/ścieżka/dsllm
Na lokalnej maszynie wybierz --local zamiast --domains. Wariant Rust wymaga --socket=/run/dsllm34-fees.sock przy plan i apply. Dla domen staging spoza lokalnych końcówek użyj --private-staging po ograniczeniu dostępu do serwera. Konto użytkownika PHP, bez sudo. Instrukcja w README.md.
TXT;
    echo "\n"; exit;
}
try {
    set_error_handler(static function(int $level,string $text,string $file,int $line):bool{
        if (!(error_reporting()&$level)) return false;
        throw new ErrorException($text,0,$level,$file,$line);
    });
    $i=new Installer35(array_slice($argv,1));$i->run();
} catch (Throwable $e) {
    $msg=$e instanceof ErrorException ? 'Błąd systemowy w '.basename($e->getFile()).' w wierszu '.$e->getLine().'. '.$e->getMessage() : $e->getMessage();
    fwrite(STDERR,"DSLLM STOP · ".$msg."\n");exit(1);
}
