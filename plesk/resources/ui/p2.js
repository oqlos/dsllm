'use strict';
const $=id=>document.getElementById(id);
const set=(id,value)=>{$(id).textContent=value};
const show=(id,on=true)=>{$(id).hidden=!on};
const money=x=>x===null?'brak danych':(x/100).toLocaleString('pl-PL',{style:'currency',currency:'PLN'});
const names={'kuchnie-poznan':'Kuchnie Poznań','cnc-lodz':'CNC Łódź','serwis-gdansk':'Serwis Gdańsk'};
const portal=location.pathname==='/wyniki';
let slug=portal?'kuchnie-poznan':location.pathname.split('/')[2],actor,app,variant,req,source='visits',report;
let file,photo,job,timer,stats=false,media,ttsUrl;
function message(s=''){set('msg',s);show('msg',Boolean(s));if(s)$('msg').scrollIntoView({block:'nearest'})}
function action(fn){return async function(e){
  const btn=e&&e.currentTarget;message();
  try{if(btn)btn.disabled=true;await fn(e)}
  catch(err){message(err.message||'Nie udało się dokończyć kroku. Spróbuj ponownie.')}
  finally{if(btn)btn.disabled=false}
}}
const click=(id,fn)=>$(id).onclick=action(fn);
function add(parent,tag,text,klass){const el=document.createElement(tag);el.textContent=text;if(klass)el.className=klass;parent.appendChild(el);return el}
async function request(path,data,blob){
 const resp=await fetch(path.startsWith('/')?path:'/api/p2/'+slug+'/'+path,data===undefined?{}:{method:'POST',headers:{'X-DSLLM':'1','Content-Type':'application/json'},body:JSON.stringify(data)});
 if(!resp.ok){const err=await resp.json().catch(()=>({}));throw Error(err.detail||'Błąd serwera '+resp.status)}
 return blob?resp.blob():resp.json()
}
function step(n){
 ['idea','measure','quote'].forEach((id,i)=>show(id,i===n));
 document.querySelectorAll('li').forEach((el,i)=>el.classList.toggle('on',i<=n));
 document.querySelector('ol').scrollIntoView({block:'nearest'})
}
function hole(h){
 const el=add($('holes'),'div','','hole');
 for(const [k,l] of Object.entries({x:'X',y:'Y',diameter:'Średnica'})){
   const input=add(add(el,'label',l),'input','');input.type='number';input.step='.001';input.value=h[k];input.name=k
 }
 const del=add(el,'button','×');del.title='Usuń otwór';del.setAttribute('aria-label',del.title);
 del.onclick=()=>{el.remove();$('confirmed').checked=false}
}
function populate(d){
 for(const k of ['width','height','thickness','material'])$(k).value=d[k];
 $('ref').value=d.width;$('holes').textContent='';d.holes.forEach(hole);$('confirmed').checked=false
}
function getDsl(){
 return {type:'plate',units:'mm',width:+$('width').value,height:+$('height').value,thickness:+$('thickness').value,
   reference_mm:+$('width').value,material:$('material').value.trim(),holes:[...$('holes').children].map(el=>{
    const v={};el.querySelectorAll('input').forEach(i=>v[i.name]=+i.value);return v
   })}
}
function permission(){
 if(app.mode==='off')throw Error('Modele są wyłączone. Przejdź do wymiarów i wpisz pomiary.');
 if(!$('consent').checked)throw Error('Najpierw zaznacz zgodę na analizę.')
}
async function ai(task,body){
 permission();set('trace','Trwa analiza…');
 const r=await request('ai/'+task,{...body,consent:true});
 set('trace',(r.mode==='mock'?'Symulacja · ':'')+(r.model||'OQLLM')+' · '+r.elapsed_ms+' ms · rezerwa '+Number(r.reserved_usd).toFixed(6)+' USD · '+r.attempts.map(x=>x.status).join(' → '));
 if(!r.ok)throw Error('Nie udało się dobrać modelu ('+r.error+'). Możesz kontynuować ręcznie.');
 return r.data
}
function dataUri(blob){return new Promise((ok,fail)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.onerror=()=>fail(Error('Nie udało się odczytać pliku.'));reader.readAsDataURL(blob)})}
function listen(el,name){
 return new Promise((resolve,reject)=>{
  const finish=err=>{clearTimeout(t);el.removeEventListener(name,done);el.removeEventListener('error',bad);if(err)reject(err);else resolve()};
  const done=()=>finish(),bad=()=>finish(Error('Nie można odczytać filmu. Sprawdź format.'));
  const t=setTimeout(bad,15000);el.addEventListener(name,done);el.addEventListener('error',bad)
 })
}
async function samples(f){
 const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';
 const url=URL.createObjectURL(f);
 try{
  const loaded=listen(v,'loadedmetadata');v.src=url;await loaded;
  if(!Number.isFinite(v.duration)||v.duration<1)throw Error('Wybierz film o długości co najmniej sekundy.');
  const c=document.createElement('canvas'),s=Math.min(1,960/Math.max(v.videoWidth,v.videoHeight));
  c.width=Math.floor(v.videoWidth*s);c.height=Math.floor(v.videoHeight*s);
  const frames=[];
  for(const fraction of [.15,.5,.85]){
   const ready=listen(v,'seeked');v.currentTime=v.duration*fraction;await ready;
   c.getContext('2d').drawImage(v,0,0,c.width,c.height);frames.push(c.toDataURL('image/jpeg',.84))
  }
  return {kind:'video',frames,duration:Math.ceil(v.duration),reference_mm:+$('ref').value,consent:true}
 }finally{URL.revokeObjectURL(url)}
}
const jobKey=()=>'/p2/job/'+slug+'/'+actor.sub;
function watch(j){
 clearTimeout(timer);job=j;show('work');$('progress').value=j.progress;
 const active=['queued','running'].includes(j.status);
 $('analyze').disabled=active;show('cancel',active);
 set('job',({queued:'W kolejce',running:'Analizuję',cancelled:'Anulowano',failed:'Błąd · '+j.error,done:'Gotowe'})[j.status]+' · '+j.progress+'% · rezerwa '+j.reserved_usd+' USD');
 if(active){
  sessionStorage.setItem(jobKey(),j.id);
  timer=setTimeout(async()=>{try{const next=await request('jobs/'+j.id);if(job===j)watch(next)}catch(e){sessionStorage.removeItem(jobKey());message(e.message);$('analyze').disabled=false}},1800)
 }else{
  sessionStorage.removeItem(jobKey());
  if(j.status!=='done')return;
  const r=j.result;
  if(j.kind==='cad')$('job').append(' · '+r.triangles+' trójkątów · obrys '+r.aabb.size_mm.join(' × ')+' mm przy założeniu jednostek mm. Sprawdź skalę.');
  else{
   const frames=r.frames;
   $('job').append(' · '+frames.length+' próbki. Wybierz szkic i zweryfikuj pomiary.');
   for(const f of frames){
    const d=f.dsl,b=add($('job'),'button','Kadr '+(Number(f.index)+1)+' · '+d.width+' × '+d.height+' mm');
    b.onclick=()=>{populate(d);step(1)}
   }
  }
 }
}
async function choose(f){
 photo=null;file=f;show('clear',!!f);show('photo',false);document.querySelector('.hero svg').removeAttribute('hidden');
 set('fileinfo',f?f.name+' · '+Math.ceil(f.size/1024)+' KiB':'Zdjęcie, film, WAV lub model STL / OBJ. Możesz też skorzystać z przykładu.');
 if(!f)return;
 if(f.type.startsWith('image/')){
  if(!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>3145728){file=null;throw Error('Wybierz JPEG, PNG lub WebP do 3 MiB.')}
  photo=await dataUri(f);$('photo').src=photo;show('photo');document.querySelector('.hero svg').setAttribute('hidden','')
 }
}
function record(){
 const recorder=media;if(!recorder)return;
 media=null;clearTimeout(recorder.limit);recorder.node.disconnect();recorder.source.disconnect();recorder.stream.getTracks().forEach(t=>t.stop());recorder.ctx.close();
 set('speak','Mów');const count=recorder.samples.length,buf=new ArrayBuffer(44+count*2),view=new DataView(buf);
 for(const [off,label] of [[0,'RIFF'],[8,'WAVEfmt '],[36,'data']])for(let i=0;i<label.length;i++)view.setUint8(off+i,label.charCodeAt(i));
 const rate=recorder.ctx.sampleRate;
 for(const [pos,val] of [[4,36+count*2],[16,16],[24,rate],[28,rate*2],[40,count*2]])view.setUint32(pos,val,true);
 for(const [pos,val] of [[20,1],[22,1],[32,2],[34,16]])view.setUint16(pos,val,true);
 recorder.samples.forEach((v,i)=>view.setInt16(44+2*i,v*32767,true));
 return new Blob([buf],{type:'audio/wav'})
}
async function transcribe(blob){
 if(blob.size>4194304)throw Error('Skróć nagranie.');
 const r=await ai('stt',{audio:await dataUri(blob.slice(0,blob.size,'audio/wav'))});
 $('prompt').value=r.text;$('prompt').oninput();await choose(null)
}
async function mic(){
 if(media){await transcribe(record());return}
 permission();
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw Error('Wymagany mikrofon i HTTPS lub localhost. Możesz dołączyć WAV.');
 const stream=await navigator.mediaDevices.getUserMedia({audio:true});
 try{
  const ctx=new AudioContext({sampleRate:16000}),node=ctx.createScriptProcessor(4096,1,1),source=ctx.createMediaStreamSource(stream),samples=[];
  node.onaudioprocess=e=>samples.push(...e.inputBuffer.getChannelData(0));source.connect(node);node.connect(ctx.destination);
  media={stream,ctx,node,source,samples,limit:setTimeout(()=>{if(media)$('speak').click()},28000)};
  set('speak','Zatrzymaj');set('trace','Słucham do 28 sekund. Kliknij Zatrzymaj, aby przesłać nagranie.')
 }catch(err){stream.getTracks().forEach(t=>t.stop());throw err}
}
async function analyze(){
 const f=file,ref=+$('ref').value;
 if(job&&['queued','running'].includes(job.status))throw Error('Zaczekaj na poprzednie zadanie.');
 if(f&&/\.(obj|stl)$/i.test(f.name)){
  if(f.size>4194304)throw Error('Wybierz model do 4 MiB.');
  const data=await dataUri(f.slice(0,f.size,'application/octet-stream'));
  watch(await request('jobs',{kind:'cad',format:f.name.split('.').pop().toLowerCase(),file:data}));return
 }
 permission();
 if(f&&f.type.startsWith('video/')){watch(await request('jobs',await samples(f)));return}
 if(f&&/\.wav$/i.test(f.name)){await transcribe(f);return}
 if(photo){
   populate(await ai('vision',{image:photo,reference_mm:ref}));
   set('hint','Propozycja na podstawie obrazu. Sprawdź każdy wymiar, grubość, otwory i materiał.')
 }else if(!f){
   const d=await ai('text',{text:$('prompt').value});
   $('material').value=d.material;$('width').value=ref;
   set('hint','Rozpoznano '+({quote:'wycenę',project:'projekt',convert:'konwersję'})[d.intent]+' · '+d.quantity+' szt. Edytor wycenia jedną płytę. Uzupełnij rzeczywiste wymiary.')
 }else throw Error('Wybierz zdjęcie, film, WAV, STL lub OBJ.');
 $('confirmed').checked=false;step(1)
}
function visit(dsl){
 const ch=new URLSearchParams(location.search).get('channel');
 return request('cohort/visit',{consent:stats,revision:variant.revision,channel:['partner','social','search'].includes(ch)?ch:'direct',dsl})
}
async function download(format){
 const b={...req,format};
 if(format==='svgdoc'&&$('attach').checked){b.include_source=true;b.prompt=$('prompt').value;if(photo)b.source=photo}
 const data=await request('build',b,true),link=document.createElement('a');
 link.href=URL.createObjectURL(data);link.download=slug+'.'+(format==='svgdoc'?'svgdoc.svg':format);
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
async function build(){
 req={dsl:getDsl(),reference_mm:+$('width').value,confirmed:$('confirmed').checked};
 const r=await request('build',req),items=r.quote.items;
 $('preview').src=r.preview;set('price',money(r.quote.gross_gr));
 set('detail',r.bom.blank_mm.join(' × ')+' mm · '+r.bom.material+' · '+r.bom.cut_length_mm+' mm cięcia');
 set('breakdown','Przygotowanie '+money(items.setup_gr)+' · materiał '+money(items.stock_gr)+' · cięcie '+money(items.cut_gr)+' · otwory '+money(items.holes_gr));
 set('formats','');for(const ext of r.formats)add($('formats'),'button',ext.toUpperCase()).onclick=action(()=>download(ext));
 step(2);if(stats)await visit(req.dsl)
}
async function shop(){
 app=await request('config');variant=await request('cohort/active');
 document.body.dataset.shop=slug;set('name',names[slug]);document.title=names[slug]+' · Projekt płyty';
 const mode={mock:'OQLLM · symulacja',off:'Tryb ręczny',live:'OQLLM · połączenie z API'}[app.mode];
 set('state',mode+' · '+variant.variant.version);set('title',variant.variant.question);
 $('login').href='/auth/start?p2='+slug;$('apk').href='/api/p2/'+slug+'/android';show('android');
 if(!['admin','customer','business'].includes(actor.role)){
  set('lead','Zaloguj się jako klient, aby użyć przykładu lub dodać zdjęcie.');$('login').className='main';return
 }
 set('login','Zmień konto');set('lead','Od jednego wymiaru do rysunku i ceny. Możesz zacząć od przykładu.');
 set('question','Opisz element lub dodaj zdjęcie');set('policy',app.mode==='mock'?'Zgadzam się na symulację odpowiedzi. Wynik jest stałym przykładem dla szerokości 400 mm.':app.mode==='live'?'Zgadzam się na wysłanie treści do OQLLM i jego dostawców. Film wysyła trzy kadry.':'Analiza AI jest wyłączona. Wycena ręczna oraz analiza STL i OBJ są dostępne.');
 $('consent').disabled=app.mode==='off';
 $('catalog').href='/zakupy/'+slug;show('studio');show('stats',actor.role!=='admin');
 populate({width:400,height:250,thickness:18,material:variant.variant.material,holes:[{x:50,y:60,diameter:10}]});
 $('prompt').oninput=()=>{$('prompt').style.height='auto';$('prompt').style.height=Math.min(220,6+$('prompt').scrollHeight)+'px'};
 $('measure').oninput=e=>{if(e.target.id!=='confirmed')$('confirmed').checked=false};
 $('ref').oninput=()=>set('mm',$('ref').value+' mm');
 for(const [btn,id] of [['camera','snap'],['file','upload']]){
  click(btn,()=>$(id).click());$(id).onchange=action(async()=>{const f=$(id).files[0];$(id).value='';if(f)await choose(f)})
 }
 click('clear',()=>choose(null));click('speak',mic);window.addEventListener('pagehide',()=>{if(media)record()});
 click('read',async()=>{
   const r=await ai('tts',{text:$('prompt').value||$('title').textContent});
   const str=atob(r.audio.split(',')[1]);if(ttsUrl)URL.revokeObjectURL(ttsUrl);
   ttsUrl=URL.createObjectURL(new Blob([Uint8Array.from(str,c=>c.charCodeAt(0))],{type:'audio/wav'}));
   $('audio').src=ttsUrl;show('audio');await $('audio').play()
 });
 click('manual',()=>{$('width').value=$('ref').value;$('confirmed').checked=false;step(1)});
 click('add',()=>{if($('holes').children.length>=8)throw Error('Maksymalnie osiem otworów.');hole({x:80,y:60,diameter:10});$('confirmed').checked=false});
 click('analyze',analyze);click('build',build);click('back',()=>{$('ref').value=$('width').value;$('ref').oninput();step(0)});
 click('edit',()=>step(1));click('export',()=>download('svgdoc'));
 click('cancel',async()=>watch(await request('jobs/'+job.id+'/cancel',{})));
 click('stats',async()=>{stats=!stats;try{await visit(req&&req.dsl)}catch(err){stats=!stats;throw err}set('stats',stats?'Wycofaj zgodę':'Włącz statystyki')});
 if(variant.recorded){stats=true;set('stats','Wycofaj zgodę')}
 step(variant.variant.entry==='measure'?1:0);
 if(sessionStorage.getItem(jobKey()))watch(await request('jobs/'+sessionStorage.getItem(jobKey())))
}
const decisions={expand:'Można rozważyć większy ruch',revise:'Najpierw popraw wycenę lub koszt',hold:'Zbierz więcej danych'};
const reasons={sample:'za mała próba',error:'wysoki błąd wyceny',margin:'niska nadwyżka',acquisition:'brak nowych płacących klientów'};
function options(id,map,active,handler){
 set(id,'');for(const [k,v] of Object.entries(map)){
  const btn=add($(id),'button',v);btn.setAttribute('aria-pressed',String(k===active));btn.onclick=action(()=>handler(k))
 }
}
const pct=n=>n===null?'brak danych':(100*n).toLocaleString('pl-PL',{maximumFractionDigits:2})+'%';
async function refresh(){
 const ticket=slug+' '+source,r=await request('cohort/report?source='+source);
 if(ticket!==slug+' '+source)return;report=r;
 options('shops',names,slug,k=>{slug=k;return refresh()});
 options('sources',{visits:'Zgody w aplikacji',import:'Import operatora',simulation:'Symulacja'},source,k=>{source=k;return refresh()});
 const t=$('results'),s=r.summary;set('results','');
 add(t,'p',(source==='simulation'?'Przykład syntetyczny · ':'')+names[slug]+' · '+r.from.slice(0,10)+' – '+r.until.slice(0,10)+' UTC','tag');
 add(t,'h2',decisions[s.decision]);add(t,'p',s.why.map(k=>reasons[k]).join(' · '));
 const m=add(t,'div','','metrics');
 for(const [k,v] of Object.entries({'Za zgodą':s.n,'Wyceny':s.quotes,'Opłacone':s.paid,'Błąd MAPE':pct(s.mape),'Koszt pozyskania':money(s.cac_gr),'Wynik na zakup':money(s.per_order_gr)}))
  add(add(m,'div',k,'metric'),'b',v);
 add(t,'p','Obsługa '+money(s.service_gr)+' · pozyskanie '+money(s.marketing_gr)+' · wpływy '+money(s.income_gr));
 if(source==='visits')add(t,'p','Tu zapisujemy tylko zgodę i wycenę. Dane o płatnościach i kosztach wczytuje operator w oddzielnym zestawieniu.','tiny');
 const p=r.policy;
 add(t,'p','Próg analizy to '+p.min_consented+' obserwacji i '+p.min_paid+' zakupów, co najmniej jeden nowy klient, błąd do '+pct(p.max_mape)+' i wynik od '+money(p.min_contribution_per_order_gr)+' na zakup. Decyzja nie zmienia automatycznie ruchu.','tiny');
 for(const [k,g] of Object.entries(r.groups)){
  const box=add(t,'div','','group');
  add(box,'b',k.replace('/',' · ')+' · '+decisions[g.decision]);
  add(box,'p',g.n+' obserwacji → '+g.quotes+' wycen → '+g.paid+' zakupów · MAPE '+pct(g.mape)+' · koszt pozyskania '+money(g.cac_gr)+' · obsługa '+money(g.service_gr),'tiny')
 }
 set('versions','');for(const [k,v] of Object.entries(r.versions))add($('versions'),'p',v.version+(k===r.active?' · w użyciu':'')+' · '+v.material+' · '+(v.entry==='photo'?'od zdjęcia':'od pomiaru')+' · '+v.question);
 set('publish','Opublikuj '+r.versions[r.active==='A'?'B':'A'].version);$('approved').checked=false;show('undo',r.revision>0);
 set('history','Rewizja '+r.revision+' · '+r.last.map(x=>x.version+' ('+x.at.slice(0,10)+')').join(' → '));
 show('reports')
}
async function publish(op){
 if(!$('approved').checked)throw Error('Zaznacz zatwierdzenie zmiany.');
 const body={approved:true,revision:report.revision};
 if(op==='publish')body.variant=report.active==='A'?'B':'A';
 if(report.slug!==slug)throw Error('Poczekaj na załadowanie firmy.');
 await request('cohort/'+op,body);await refresh()
}
async function init(){
 actor=(await request('/auth/me')).actor;
 if(!portal)return shop();
 set('name','wdrozenie.pl');set('title','Skuteczność wycen');document.title='Skuteczność wycen · wdrozenie.pl';
 set('state','Panel operatora');$('login').href='/auth/start?p2=wyniki';
 if(actor.role!=='admin'){set('lead','Zaloguj się jako operator, aby porównać warianty.');return}
 set('login','Zmień konto');set('lead','Porównuj te same okresy. Wynik symulacji dotyczy tylko danych testowych.');
 click('publish',()=>publish('publish'));click('undo',()=>publish('rollback'));await refresh()
}
action(init)();
