/* Optional Node 22+ client check. Run from a trusted source tree only.
   The production PHP host does not run Node. No key files leave client memory. */
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const client=fs.readFileSync(path.join(__dirname,'../resources/ui/p0.js'),'utf8');
for(const api of ['SVGDoc','Secure30','E2Crypto31']){
  const start=client.indexOf('globalThis.'+api+' = (() => {');
  const end=client.indexOf('\n})();',start);
  assert.ok(start>=0&&end>start);
  vm.runInThisContext(client.slice(start,end+6),{filename:'client-'+api+'.js'});
}
(async()=>{
  const E=E2Crypto31;
  const model=await E.read(fs.readFileSync(path.join(__dirname,'../resources/projects/cnc-lodz.svgdoc.svg'),'utf8'));
  const a=(await E.make('Demo prywatne 34.0!')).keys;
  const b=(await E.make('Demo prywatne 34.0!')).keys;
  const owner={role:'owner',key:a.key};
  const first=await E.build(a,model);
  const read=await E.build(a,model,first,[owner,{role:'read',key:b.key}]);
  const m=await E.open(b,read,a.kid);
  await assert.rejects(E.build(b,m,read));
  const allow=await E.build(a,model,read,[owner,{role:'edit',key:b.key}]);
  const changed=await E.open(b,allow,a.kid);
  changed.state.fields[0]='Prywatny panel testowy';
  const edit=await E.build(b,changed,allow);
  const check=await E.open(a,edit,a.kid);
  assert.equal(check.state.fields[0],changed.state.fields[0]);
  const revoke=await E.build(a,check,edit,[owner]);
  await assert.rejects(E.open(b,revoke,a.kid));
  const out=JSON.stringify([first,read,allow,edit,revoke]);
  assert.ok(!out.includes('Prywatny panel')&&!out.includes('private.pk8'));
  if(process.stdout.isTTY)console.log('PASS client E2E 5 frames');
  else process.stdout.write(out);
})().catch(err=>{console.error(err.message);process.exitCode=1;});
