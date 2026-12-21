<?php
declare(strict_types=1);
/** Deterministic local OQLLM test double. Not for deployment. */
if (!in_array(PHP_SAPI,['cli-server','fpm-fcgi'],true)
    || ($_SERVER['REMOTE_ADDR']??'')!=='127.0.0.1' || isset($_SERVER['HTTP_AUTHORIZATION'])) {
    http_response_code(403); exit;
}
function fixture36(array $data,int $http=200): never {
    http_response_code($http);
    header('Content-Type: application/json');
    echo json_encode($data,JSON_THROW_ON_ERROR|JSON_UNESCAPED_UNICODE); exit;
}
$path = $_SERVER['REQUEST_URI']??'';
$fault=$_SERVER['HTTP_X_OQLLM_FIXTURE']??'';
$n=(int)($_SERVER['HTTP_X_OQLLM_ATTEMPT']??0);
$ids=['qwen/qwen3-vl-8b-instruct','qwen/qwen3-vl-235b-a22b-instruct','z-ai/glm-5.3-flash','deepseek/deepseek-v4-flash-0731','qwen/qwen3.8-flash','qwen/qwen3-asr-0.6b','openai/whisper-large-v3','google/gemini-3.8-flash-lite-tts','qwen/qwen-audio-3.1-tts-flash'];
if($fault==='missing')array_shift($ids);
if($fault==='only-alias')$ids=['oqlos/system-one-router','poa/v1'];
if($fault==='voice-caps')$ids=['oqlos/system-one-router'];
if($_SERVER['REQUEST_METHOD']==='GET'&&$path==='/api/v1/ai/capabilities'){
    fixture36(['schema'=>'subllm.ai-capabilities/v1','backends'=>['faster-whisper'=>true,'piper'=>true],
        'models'=>[['id'=>'mesh/pl-stt','engine'=>'faster-whisper','role'=>'stt'],
            ['id'=>'mesh/pl-gosia','engine'=>'piper','role'=>'tts']],'roles'=>[]]);
}
if($_SERVER['REQUEST_METHOD']==='GET'&&in_array($path,['/api/v1/models/','/api/v1/models'],true)){
    $models=array_map(fn($id)=>['id'=>$id],$ids);
    if($fault==='changed-price')$models[0]['pricing']=['prompt'=>0.001];
    if($fault==='offline')$models[0]['available']=false;
    if($fault==='catalog-denied')fixture36([],401);
    fixture36(['object'=>'list','data'=>$models]);
}
if($_SERVER['REQUEST_METHOD']!=='POST'||!str_starts_with($path,'/api/v1/'))fixture36([],404);
if($fault==='voice-caps')$ids=['mesh/pl-stt','mesh/pl-gosia'];
$p=json_decode(file_get_contents('php://input'),true);
$m=$p['model']??null;
if(!in_array($m,$ids,true))fixture36([],404);
if($fault==='all-fail')fixture36([],503);
if($n===1){
    if(in_array($fault,['429','503','403','404','400'],true))fixture36([], (int)$fault);
    if($fault==='timeout')usleep(350000);
    if($fault==='redirect'){header('Location: /api/v1/models/',true,302);exit;}
    if($fault==='broken'){header('Content-Type: application/json');echo 'not JSON';exit;}
    if($fault==='wrong-model')$m='other/expensive';
}
$text=['intent'=>'quote','quantity'=>1,'material'=>'plywood'];
$plate=['type'=>'plate','units'=>'mm','width'=>400,'height'=>250,'thickness'=>18,'material'=>'plywood','holes'=>[['x'=>50,'y'=>60,'diameter'=>10]]];
if($n===1&&$fault==='schema')$text=$plate=['unknown'=>true];
$meta=['ok'=>true,'model'=>$m,'provider'=>'fixture','usage'=>['prompt_tokens'=>120,'completion_tokens'=>50]];
if($fault==='overrun')$meta['usage']['cost']=20.0;
if($fault==='metered')$meta['usage']['cost']=0.000001;
switch(substr($path,8)){
    case 'chat/completions':
        if(!isset($p['messages'][1]['content'],$p['max_tokens'])||$p['stream']!==false)fixture36([],400);
        $data=is_array($p['messages'][1]['content'])?$plate:$text;
        $raw=$fault==='duplicates'&&$n===1?'{"intent":"quote","inten\\u0074":"quote","quantity":1,"material":"plywood"}':json_encode($data);
        fixture36($meta+['choices'=>[['message'=>['content'=>$raw],'finish_reason'=>'stop']]]);
    case 'vision/analyze':
        if(!isset($p['image_base64'],$p['prompt'],$p['media_type'])||!base64_decode($p['image_base64'],true))fixture36([],400);
        fixture36($meta+['schema'=>'oqllm.vision-analysis/v1','analysis'=>json_encode($plate)]);
    case 'speech/transcribe': case 'audio/transcriptions':
        $b64=$p['audio_base64']??$p['input_audio']['data']??'';
        if(!str_starts_with((string)base64_decode($b64,true),'RIFF')||($p['language']??'')!=='pl')fixture36([],400);
        fixture36($meta+['text'=>'Pokaż wycenę płyty','language'=>'pl']);
    case 'speech/synthesize': case 'audio/speech':
        if(!isset($p['text'])&&!isset($p['input']))fixture36([],400);
        // 200 ms, 440 Hz, mono PCM16. A test tone, not synthetic speech.
        $pcm='';
        for($i=0;$i<3200;$i++)$pcm.=pack('v',(int)(sin(2*M_PI*440*$i/16000)*1500));
        $wav='RIFF'.pack('V',36+strlen($pcm)).'WAVEfmt '.pack('VvvVVvv',16,1,1,16000,32000,2,16).'data'.pack('V',strlen($pcm)).$pcm;
        if($path==='/api/v1/audio/speech'){header('Content-Type: audio/wav');echo $wav;exit;}
        fixture36($meta+['media_type'=>'audio/wav','audio_base64'=>base64_encode($wav)]);
    default: fixture36([],404);
}
