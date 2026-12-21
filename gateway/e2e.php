<?php
declare(strict_types=1);
// Only against the disposable loopback installation. Refuse billable calls.
if (PHP_SAPI!=='cli'||!getenv('SW_DATA')) exit(2);
require (getenv('DSLLM_PLESK')?:__DIR__.'/../plesk').'/tests/http.php';
function chunk36(string $k,string $v):string{return pack('N',strlen($v)).$k.$v.pack('N',crc32($k.$v));}
$pixels='';
for($y=249;$y>=0;$y--){
    $row=str_repeat("\x96",400);
    if(abs($y-60)<=5)for($x=45;$x<=55;$x++)if(($x-50)**2+($y-60)**2<=25)$row[$x]="\xff";
    $pixels.="\0".$row;
}
$img="\x89PNG\r\n\x1a\n".chunk36('IHDR',pack('NNCCCCC',400,250,8,0,0,0,0)).chunk36('IDAT',gzcompress($pixels)).chunk36('IEND','');
$wav='RIFF'.pack('V',32036).'WAVEfmt '.pack('VvvVVvv',16,1,1,16000,32000,2,16).'data'.pack('V',32000).str_repeat("\0",32000);
$vision=['image'=>'data:image/png;base64,'.base64_encode($img),'reference_mm'=>400];
$tasks=['text'=>['text'=>'Wyceń sklejkę'],'vision'=>$vision,'stt'=>['audio'=>'data:audio/wav;base64,'.base64_encode($wav)],'tts'=>['text'=>'Pokaż wycenę płyty']];
$quotes=[];
foreach(Studio::PROFILES as $k=>$slug){
    $w=new Web34();$p='/api/p2/'.$slug.'/';
    must34($w->api($p.'config')['mode']==='mock','Tylko OQLLM mock');
    $w->api($p.'ai/text',$tasks['text'],401);
    $w->login(['kitchen'=>'customer','cnc'=>'customer2','service'=>'customer3'][$k],'?p2='.$slug);
    $w->api($p.'ai/text',$tasks['text'],403);
    $answer=[];
    foreach($tasks as $task=>$input){
        $r=$w->api($p.'ai/'.$task,$input+['consent'=>true]);
        must34(!empty($r['ok'])&&$r['mode']==='mock'&&isset($r['data']),$task.' '.json_data($r));
        $answer[$task]=$r['data'];
    }
    must34($answer['text']['intent']==='quote'&&$answer['stt']['text']!==''&&str_starts_with($answer['tts']['audio'],'data:audio/wav;base64,'),'Modalności');
    $dsl=$answer['vision'];
    must34($dsl['width']==400&&count($dsl['holes'])===1,'Geometria');
    $b=['dsl'=>$dsl,'reference_mm'=>400];
    $w->api($p.'build',$b,422);
    $b['confirmed']=true;
    $w->api($p.'build',['reference_mm'=>520]+$b,422);
    $preview=$w->api($p.'build',$b);
    $quote=$preview['quote'];$gross=$quotes[]=$quote['gross_gr'];
    must34($gross>0&&$quote['split']['fee_grosz']===(int)round($gross*.08)&&count($preview['formats'])===7,'BOM i prowizja');
    $b['format']='svgdoc';$b['source']=$vision['image'];
    $w->api($p.'build',$b,422);
    [$svg]=$w->open($p.'build',$b+['include_source'=>true]);
    SvgDoc::verify($svg);[,,$files]=SvgDoc::unpack($svg);
    must34($files['zrodlo.png']===$img&&isset($files['projekt-bom.json'])&&json_decode($files['projekt-quote.json'],true)==$quote,'Zawartość SVGDoc');
    foreach($preview['formats'] as $ext)must34(!empty($files['model.'.$ext]),'Brak formatu '.$ext);
    [$stl]=$w->open($p.'build',['format'=>'stl']+$b);
    must34($stl===$files['model.stl'],'Powtarzalny STL');
    echo "$slug PASS mock=text,vision,stt,tts formats=7 signed=1 total_gr=$gross\n";
}
must34(count(array_unique($quotes))===3,'Różne taryfy');
echo "P2 MOCK E2E PASS 3/3\n";
