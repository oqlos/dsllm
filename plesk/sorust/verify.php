<?php
declare(strict_types=1);
// Contract-constrained verification of this one Sorust v1 component. CLI only.
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}
$dir = $argv[1] ?? (__DIR__ . '/component');
$artifact = '_bin/dsllm34-fees';
$manifest = $dir . '/sorust-artifacts.json';
function digest34(string $file): string
{
    if (!is_file($file) || is_link($file)) {
        throw new RuntimeException('Nieprawidłowy plik komponentu.');
    }
    return hash_file('sha256', $file);
}
if (!is_dir($dir) || is_link($dir) || !is_dir("$dir/_bin") || is_link("$dir/_bin")
    || !is_executable("$dir/$artifact")) {
    throw new RuntimeException('Sprawdź katalog komponentu i uprawnienia binarki.');
}
function expected34(string $dir, string $rustc, string $artifact): array
{
    if (!preg_match('/\A[0-9]+\.[0-9]+\.[0-9]+\z/', $rustc)) {
        throw new RuntimeException('Nieznana wersja rustc.');
    }
    return [
        'schema'=>'sorust.php-component/v1', 'abi_version'=>1,
        'package'=>'dsllm34_fees', 'platform'=>'linux_x86_64', 'rustc'=>$rustc,
        'source_sha256'=>digest34(__DIR__ . '/worker.rs'),
        'php'=>['mode'=>'worker', 'min_version'=>'8.2', 'max_version'=>'8.4'],
        'headers'=>[], 'artifacts'=>[['kind'=>'php-worker', 'path'=>$artifact,
        'sha256'=>digest34("$dir/$artifact")]],
    ];
}
if (($argv[2] ?? '') === '--manifest') {
    $record = expected34($dir, $argv[3] ?? '', $artifact);
    $line = json_encode($record, JSON_THROW_ON_ERROR | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT) . "\n";
    $file = fopen($manifest, 'xb');
    if (!$file || fwrite($file,$line) !== strlen($line) || !fclose($file)) {
        throw new RuntimeException('Nie można zapisać manifestu.');
    }
}
digest34($manifest);
$m = json_decode(file_get_contents($manifest), true, 16, JSON_THROW_ON_ERROR);
if ($m !== expected34($dir, $m['rustc'] ?? '', $artifact)) {
    throw new RuntimeException('Niezgodne źródło, binarka lub manifest.');
}
echo "OK dsllm34_fees, Sorust worker v1, PHP 8.2–8.4, Linux x86_64\n";
