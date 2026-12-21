<?php
declare(strict_types=1);
// A fresh PHP process verifies the actual encrypted documents outside the public directory.
if (PHP_SAPI !== 'cli' || getenv('SW_PROFILE') !== 'demo'
    || !is_file(getenv('SW_DATA').'/.benchmark36')) exit(1);
require __DIR__.'/../plesk/src/Core.php';
function need36(bool $ok): void {
    if (!$ok) throw new RuntimeException('Niespójność danych po zakończeniu próby.');
}
$expected=json_decode(stream_get_contents(STDIN),true,16,JSON_THROW_ON_ERROR);
$slug=$expected['slug'];
need36(in_array($slug,Studio::PROFILES,true));
$versions=store_read('studio/dsl/szybkawycena/demo')['versions'];
need36(count($versions)===$expected['revision']);
foreach ($versions as $n=>$v) {
    $p=$v['profile'];
    need36($v['revision']===$n+1 && $p['revision']===$n+1
        && hash_equals($v['sha'],hash('sha256',json_data($p))));
    if ($n) need36($p['name']===$slug.' v'.($n+1) && $p['tagline']===$expected['commits'][(string)($n+1)]);
}
$book=store_read('commerce/'.$slug);
$orders=$book['orders']??[];
need36(count($orders)===count($expected['orders']));
$ids=[];
foreach ($orders as $id=>$row) {
    need36($row['slug']===$slug && $row['mock'] && $row['stage']==='received'
        && $row['fee_grosz']===(int)round($row['price_grosz']*.08)
        && $row['seller_grosz']+$row['fee_grosz']===$row['price_grosz']
        && $row['id']===$id && in_array($id,$expected['orders'],true));
    $ids[]=$id;
}
$docs=$bytes=0;
foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator(DATA_ROOT, FilesystemIterator::SKIP_DOTS)) as $p) {
    if(!$p->isFile() || !str_ends_with($p->getFilename(),'.svgdoc.svg')) continue;
    $key=substr($p->getPathname(),strlen(DATA_ROOT)+1,-11);
    if(str_starts_with($key,'commerce/')) need36($key==='commerce/'.$slug);
    store_read($key);
    ++$docs;
    $bytes+=$p->getSize();
}
echo json_data(['revisions_checked'=>count($versions),'orders_checked'=>count($ids),
    'documents_checked'=>$docs,'svgdoc_bytes'=>$bytes,'fee_grosz'=>array_sum(array_column($orders,'fee_grosz')),
    'gross_grosz'=>array_sum(array_column($orders,'price_grosz'))]);
