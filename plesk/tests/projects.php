<?php
declare(strict_types=1);
/** php tests/projects.php
 * Optional actual client E2E frames via node tests/projects-frames.cjs | php tests/projects.php --frames
 */
if (PHP_SAPI!=='cli') exit(1);
$dir=rtrim(sys_get_temp_dir(),'/').'/project-test34-'.bin2hex(random_bytes(12));
if (!mkdir($dir,0700)) throw new RuntimeException('Nie można utworzyć folderu testu.');
putenv('SW_DATA='.$dir);
putenv('SW_PROFILE=demo');
putenv('SW_SITE=szybkawycena');
require_once __DIR__.'/../src/Core.php';

function check34(bool $ok):void {
    if (!$ok) throw new RuntimeException('Niespełniony warunek testu projektu.');
}
function request34(string $path,?array $actor,?array $data=null,int $expected=200):array {
    try {
        $ret=Projects::route($data===null?'GET':'POST','/api/p1/'.$path,$data??[],$actor);
    } catch (ApiError $e) {
        if ($e->status!==$expected) throw $e;
        return [];
    }
    check34($expected===200 && is_array($ret));
    return $ret;
}

$a=['sub'=>'p0-customer','tenant'=>'demo','role'=>'customer','reviewer'=>false];
$b=array_replace($a,['sub'=>'p0-customer2']);
$c=array_replace($a,['sub'=>'p0-customer3']);
try {
    request34('projects',null,null,401);
    request34('projects',array_replace($a,['role'=>'business']),null,403);
    request34('projects',array_replace($a,['reviewer'=>true]),[],403);
    request34('projects',$a,['svg'=>'<svg/>'],422);
    foreach (glob(APP_ROOT.'/resources/projects/*.svgdoc.svg') as $path) {
        $src=file_get_contents($path);
        $in=['svg'=>$src];
        $obj=request34('projects',$a,$in);
        check34($obj['revision']===1 && $obj['access']==='owner');
        $url='projects/'.$obj['id'];
        request34($url,$b,null,404);
        $edit=array_intersect_key($obj['state'],array_flip(['fields','rows','tasks','notes']));
        $edit['title']=$obj['title'];
        $edit['fields'][0]='Projekt testowy Łódź';
        $edit['rows'][0][1]='723';
        $edit['notes']='Dodać pomiar';
        $photo=['name'=>'wynik.png','base64'=>'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='];
        $next=['revision'=>1,'edit'=>$edit,'add'=>[$photo]];
        request34($url,$a,array_replace($next,['add'=>[['name'=>'wynik.svg','base64'=>'PGZvby8+']]]),422);
        $v2=request34($url,$a,$next);
        request34($url,$a,$next,409);
        check34($v2['revision']===2 && $v2['state']['fields'][0]===$edit['fields'][0] && count($v2['files'])===count($obj['files'])+1);
        $grant=request34($url.'/shares',$a,['access'=>'read','label'=>'Próba','days'=>7]);
        $token=['token'=>$grant['token']];
        check34(request34('projects/join',$b,$token)['access']==='read');
        request34('projects/join',$c,$token,404);
        request34($url.'/shares',$b,null,403);
        request34($url,$b,['revision'=>2,'restore'=>1],403);
        $link=$url.'/shares/'.$grant['id'];
        request34($link,$a,['access'=>'edit']);
        $v3=request34($url,$b,['revision'=>2,'restore'=>1]);
        check34($v3['revision']===3 && $v3['access']==='edit' && $v3['state']===$obj['state']);
        $key='projects/'.hash('sha256','demo').'/'.$obj['id'];
        $doc=store_read($key);
        $protected=file_get_contents(state_path($key));
        check34(str_contains($protected,'SDC1.') && !str_contains($protected,$edit['fields'][0]));
        $signed=SvgDoc::sign(ProjectsHistory::export($doc,2));
        $unsigned=SvgDoc::verify($signed);
        [,$state,$files]=SvgDoc::unpack($signed);
        $model=json_decode($files['application.project.json'],true);
        $event=end($model['events']);
        check34($state===$v2['state'] && $event['kind']==='photo' && $model['title']===$edit['fields'][0]);
        request34('projects',$c,['svg'=>str_replace('<title>','<title>!',$signed)],422);
        $archive=SvgDoc::sign(ProjectsHistory::archive($doc));
        [,, $parts]=SvgDoc::unpack($archive);
        $meta=json_decode($parts['dsllm.project.json'],true);
        check34($meta['kind']==='project-archive' && !isset($meta['data']['owner']) && !isset($meta['data']['grants']));
        $copy=request34('projects',$c,['svg'=>$archive]);
        check34($copy['access']==='owner' && count($copy['history'])===3 && $copy['id']!==$obj['id']);
        request34($link,$a,['access'=>'revoke']);
        request34($url,$b,null,404);
        echo 'PASS '.basename($path)." import, photo, edit, restore, signed export, archive import, grant read/edit/revoke\n";
    }
    check34(count(request34('projects',$a)['projects'])===3);
    check34(count(request34('projects',$b)['projects'])===0);
    request34('projects',$a,$in,409);
    $endpoint='/api/p1/commerce/cnc-lodz/orders';
    $order=Commerce::route('POST',$endpoint,['item_id'=>'uchwyt','point'=>'LOD01A','request_id'=>'quota-demo-34-0001'],$a);
    foreach (['pay','ship','deliver'] as $action) Commerce::route('POST',$endpoint.'/'.$order['id'],['action'=>$action],$a);
    request34('projects',$a,$in,409);
    Commerce::route('POST',$endpoint.'/'.$order['id'],['action'=>'receive'],$a);
    for ($i=0;$i<3;$i++) request34('projects',$a,$in);
    request34('projects',$a,$in,409);
    check34(count(request34('projects',$a)['projects'])===6);
    echo "PASS quota 3+3, completed order unlocks three slots, fourth and seventh blocked\n";
    if (in_array('--frames',$argv,true)) {
        [$first,$read,$edit,$changed,$revoked]=json_decode(stream_get_contents(STDIN),true,30,JSON_THROW_ON_ERROR);
        $id=$first['acl']['id']; $u='private/'.$id;
        $forged=$first; $forged['sig']=$edit['sig'];
        request34('private',$b,['frame'=>$forged],422);
        request34('private',$a,['frame'=>$first],409);
        check34(request34('private',$b,['frame'=>$first])['role']==='owner');
        request34($u,$c,null,404);
        $invite=request34($u.'/invite',$b,['role'=>'read']);
        $join=['token'=>$invite['token'],'key'=>$read['acl']['members'][1]['key']];
        $wait=request34('private/join',$c,$join);
        request34('private/join',$a,$join,404);
        check34($wait['owner']===$first['author']);
        request34($u,$c,null,404);
        request34($u,$b,['frame'=>$read,'approve'=>$invite['id']]);
        check34(request34($u,$c)['role']==='read');
        request34($u,$c,['frame'=>$edit],403);
        request34($u,$b,['frame'=>$edit]);
        check34(request34($u,$c)['role']==='edit');
        $forged=$changed; $forged['token']=$first['token'];
        request34($u,$c,['frame'=>$forged],422);
        request34($u,$c,['frame'=>$changed]);
        request34($u,$c,['frame'=>$changed],409);
        check34(request34($u,$b)['frame']===$changed);
        request34($u,$b,['frame'=>$revoked]);
        request34($u,$c,null,404);
        check34(request34('private',$c)['projects']===[]);
        check34(request34('private',$b)['projects'][0]['revision']===5);
        $pending=request34($u.'/invite',$b,['role'=>'edit']);
        check34(request34($u.'/dismiss',$b,['id'=>$pending['id']])['pending']===[]);
        echo "PASS 5 WebCrypto frames, owner, reader, editor, signature, replay, rotation, revoke, dismiss, quota\n";
    }
} finally {
    $tree=new RecursiveIteratorIterator(new RecursiveDirectoryIterator($dir,FilesystemIterator::SKIP_DOTS),RecursiveIteratorIterator::CHILD_FIRST);
    foreach ($tree as $p) $p->isDir()?rmdir($p->getPathname()):unlink($p->getPathname());
    rmdir($dir);
}
