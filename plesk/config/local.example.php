<?php
declare(strict_types=1);
// Copy to local.php. All web aliases must use the same release, PHP user and storage.
// Use four private TLS domains. Disable public access to this demo.
return [
 'SW_PROFILE'=>'demo',
 'SW_WDROZENIA_URL'=>'https://wdrozenie.test',
 'SW_APPLICATION_URL'=>'https://application.test',
 'SW_SZYBKAWYCENA_URL'=>'https://szybkawycena.test',
 'SW_PERSONAUTH_URL'=>'https://personauth.test',
 'SW_DATA'=>dirname(__DIR__).'/var',
 'SW_VERIFY_DNS'=>'0',
 'SW_IDCARD'=>'0',
 'DSLLM_SORUST_SOCKET'=>'', // or /run/dsllm34-fees.sock
];
