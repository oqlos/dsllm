<?php
declare(strict_types=1);
if(PHP_SAPI!=='cli')exit(1);
if($argc!==2||!preg_match('/^--(?:once|limit=([1-9]\d?|100))$/D',$argv[1],$m)){
    fwrite(STDERR,"php bin/worker36.php --once | --limit=1..100\n");
    exit(2);
}
require dirname(__DIR__).'/src/Core.php';
try{
    $limit=(int)($m[1]??1);
    for($i=0;$i<$limit;$i++){
        $step=Queue36::once();
        if($step===null){
            if($i===0)echo "{\"status\":\"idle\"}\n";
            break;
        }
        echo json_data($step),"\n";
    }
}catch(Throwable $e){
    fwrite(STDERR,"Nie udało się przetworzyć kolejki. Sprawdź prywatny wolumen i konfigurację.\n");
    exit(1);
}
