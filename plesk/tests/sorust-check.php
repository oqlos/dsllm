<?php
declare(strict_types=1);
if (PHP_SAPI !== 'cli') exit(1);
require __DIR__.'/../sorust/Sorust34.php';
function verify34(bool $ok, string $test): void {
    if (!$ok) throw new LogicException('Failed '.$test);
}
$path = getenv('DSLLM_SORUST_SOCKET');
if (!$path || !is_readable($path)) throw new RuntimeException('Uruchom tests/sorust.sh');
$cases = [[0,0],[1,4999],[1,5000],[1,5001],[1_000_000_000_000,10_000],[149900,800],[42500,800],[3900,800],[24000,800]];
for ($i=0; $i<250; $i++) $cases[]=[($i*3290382149)%1_000_000_000_001, ($i*5507)%10001];
$seen = [];
foreach (['php','sorust'] as $mode) {
    putenv('DSLLM_SORUST_SOCKET='.($mode==='sorust'?$path:''));
    verify34(Sorust34::mode()===$mode,'mode');
    $measure=[];
    foreach ($cases as $i=>[$n,$p]) {
        $started=hrtime(true);
        $split=Sorust34::split($n,$p);
        $measure[]=hrtime(true)-$started;
        $fee=$split['fee_grosz'];
        verify34($fee+$split['seller_grosz']===$n && $fee>=0 && $fee<=$n,'integer split');
        verify34($fee===intdiv($n*$p+5000,10000),'rounding');
        if ($mode==='php') $seen[$i]=$split;
        else verify34($seen[$i]===$split,'parity');
    }
    foreach ([[-1,800],[1_000_000_000_001,1],[9,-1],[9,10001]] as [$n,$p]) {
        try {
            Sorust34::split($n,$p);
            throw new LogicException('Invalid argument accepted');
        } catch (InvalidArgumentException $expected) {}
    }
    sort($measure);
    printf("%s PASS %d values, 4 rejected, p50 %.2f us, p95 %.2f us\n",$mode,count($cases),$measure[129]/1000,$measure[246]/1000);
}
foreach (["S34 42 10001\n","S34 -1 800\n","S34 3472 -1\n","S34 00 8\n","S34 1000000000001 10\n","OP1 2 3\n"] as $line) {
    $stream=stream_socket_client("unix://$path");
    stream_set_timeout($stream,1);
    fwrite($stream,$line);
    verify34(fgets($stream,96)==="ERR\n",'wire rejection');
    fclose($stream);
}
foreach (['tcp://127.0.0.1:8000',dirname($path).'/no-worker.sock','/var/../evil.sock'] as $invalid) {
    putenv('DSLLM_SORUST_SOCKET='.$invalid);
    try {
        Sorust34::split(12345);
        throw new LogicException('Mismatched worker did not fail');
    } catch (RuntimeException $expected) {}
}
echo "Wire failures PASS 6 malformed frames and 3 configuration errors\n";
