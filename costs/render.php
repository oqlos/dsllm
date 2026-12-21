<?php
declare(strict_types=1);
// Render immutable, offline projections using the same tested model as the CLI.
if(PHP_SAPI!=='cli')exit(1);
require __DIR__.'/Forecast.php';
$r=(new Forecast)->report(range(50,1500,50));
echo str_replace('__BUDGET__',json_encode(array_values($r['scenarios']),JSON_UNESCAPED_SLASHES|JSON_HEX_TAG|JSON_THROW_ON_ERROR),file_get_contents(__DIR__.'/calculator.template'));
