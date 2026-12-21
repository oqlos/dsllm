<?php
declare(strict_types=1);
// Test only. A barrier keeps an HTTP call in flight while another process cancels it.
if(PHP_SAPI!=='cli-server'||!getenv('SW_DATA')||getenv('OQLLM_MODE')!=='mock'
    ||!is_file(getenv('SW_DATA').'/.jobs36-test'))exit;
if($_SERVER['REQUEST_METHOD']==='POST'&&($_SERVER['HTTP_X_OQLLM_FIXTURE']??'')==='pause'){
    $marker=getenv('SW_DATA').'/.pause';
    touch($marker);
    for($i=0;$i<400&&is_file($marker);$i++){usleep(10000);clearstatcache(true,$marker);}
}
require __DIR__.'/../gateway/mock.php';
