<?php
declare(strict_types=1);
// QEMU-only protocol test. Production socket owner and descriptor handoff are managed by systemd.
if (PHP_SAPI !== 'cli' || getenv('SW34_QEMU_ONLY')!=='1') exit(2);
if (($argv[1]??null)==='child') {
    // Drop privileges before entering the worker.
    if (!posix_setgid(10002) || !posix_setuid(10002) || posix_getuid()!==10002) exit(3);
    $binary=realpath(__DIR__.'/../sorust/component/_bin/dsllm34-fees');
    pcntl_exec($binary,[],['LISTEN_FDS'=>'1','LISTEN_PID'=>(string)getmypid()]);
    exit(4);
}
$path='/run/dsllm34-fees.sock';
if (file_exists($path)||posix_getuid()!==0) exit(5);
umask(0007);
$server=stream_socket_server('unix://'.$path);
if (!$server || !chgrp($path,10001) || !chmod($path,0660)) exit(6);
$proc=proc_open([PHP_BINARY,__FILE__,'child'],[0=>STDIN,1=>STDOUT,2=>STDERR,3=>$server],$pipes);
if (!$proc) exit(7);
fclose($server);
$status=proc_get_status($proc);
if (!$status['running']) exit(8);
file_put_contents('/run/worker.pid',$status['pid']);
echo "FD3 handoff test process ready\n";
exit(proc_close($proc));
