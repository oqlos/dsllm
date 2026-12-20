
  // SVGDoc collections. The child is only read through SVGDoc.token and SVGDoc.open.
  // Never mount an attachment's reader, foreignObject, HTML or SVG in this view.
  function fileDeck33(g, files, release, addURL, remove, depth=0) {
    const ext = f => f.name.split('.').pop().toLowerCase();
    const child = f => /\.svgdoc\.svg$/i.test(f.name);
    const sealed = f => child(f) && text(f, 32768).includes('<metadata id="svgdoc-collection">SDC1.');
    const text = (f,n=262144) => new TextDecoder().decode(f.data.subarray(0,n));
    const size = f => f.data.length.toLocaleString('pl')+' B';
    const note = t => el('small','',t), h = t => el('h3','pv-h',t);
    const action = (name, fn, cls='compact') => btn(name, fn, cls);
    const download = (f, name='Pobierz') => action(name,()=>save(f.name,f.data));
    const chip = (a,v) => put(el('div','pv-chip'),note(a),el('strong','',v));
    const fold = (label,...kids)=>put(el('details'),el('summary','',label),...kids);
    const row = (f, ...buttons) => put(el('div','pv-row'),put(el('div','pv-file'),el('strong','',f.name),note(size(f))),...buttons);
    const nav=el('nav'),rail=el('div','pv-menu pv-rail'),stage=el('div','pv-stage');
    rail.hidden=true;
    nav.setAttribute('aria-label','Zawartość dokumentu');
    g.className='pv';g.replaceChildren(nav,rail,stage);
    const tab = (label,fn)=>{const b=action(label,fn);nav.append(b);return b};
    let epoch=0;
    function reset(active) {
      ++epoch;release();stage.replaceChildren();stage.className='pv-stage';
      rail.hidden=true;
      for(const b of nav.children)b.setAttribute('aria-pressed',String(b===active));
      return epoch;
    }
    const current = i => i===epoch && g.contains(stage) && g.isConnected;
    function media(f, cls='pv-img') {
      const t=types[ext(f)];
      const url=URL.createObjectURL(new Blob([f.data],{type:t}));
      addURL(url);
      const m=el(t.startsWith('image/')?'img':t.split('/')[0],cls);
      m.controls=true;m.preload='metadata';m.alt=f.name;m.src=url;
      return m;
    }
    function table(rows) {
      const table=el('table');
      for (const [i,r] of rows.slice(0,200).entries()) table.append(put(el('tr'),...r.slice(0,24).map(v=>el(i?'td':'th','',String(v)))));
      return put(el('div','pv-scroll'),table);
    }
    function md(str) {
      const d=el('div','pv-doc stack');
      let code=null, rows=[];
      const flush=()=>{if(rows.length){d.append(table(rows));rows=[]}};
      for (const l of str.split(/\r?\n/).slice(0,1200)) {
        if(l.startsWith('~~~')||l.startsWith(String.fromCharCode(96).repeat(3))) {
          if(code)code=null; else {code=el('pre');d.append(code)} continue;
        }
        if(code){code.append(l+'\n');continue}
        if(l.startsWith('|')&&l.endsWith('|')){
          if(!/^[-|: ]+$/.test(l))rows.push(l.slice(1,-1).split('|').map(v=>v.trim().replaceAll(String.fromCharCode(96),'')));
          continue;
        }
        flush();
        if(!l.trim()) continue;
        const line=l.replace(/[*][*]/g,'').replace(/^\s*[-*] /,'• ').replaceAll(String.fromCharCode(96),'');
        d.append(el(/^#{1,4} /.test(line)?'h3':'p','',line.replace(/^#{1,4} /,'')));
      }
      flush();return d;
    }
    // A deliberately narrow DXF viewer for the 2-D sample in mm.
    function dxf(str,params) {
      const lines=str.trim().split(/\r?\n/).map(x=>x.trim());
      if(lines.length>20000||lines.length%2) return null;
      let part='',poly=[],holes=[],unit=false,closed=false;
      for(let i=0;i<lines.length;i+=2){
        const k=lines[i],v=lines[i+1];
        if(k==='9'&&v==='$INSUNITS'&&lines[i+2]==='70')unit=lines[i+3]==='4';
        if(k==='0'){part=v;if(v==='CIRCLE')holes.push({});continue}
        if(part==='CIRCLE'&&['10','20','40'].includes(k))holes.at(-1)[k]=Number(v);
        if(part==='LWPOLYLINE'){
          if(k==='70')closed=v==='1';
          if(k==='10'&&lines[i+2]==='20')poly.push([Number(v),Number(lines[i+3])]);
        }
      }
      if(!closed||!unit||poly.length!==4||!poly.flat().every(Number.isFinite)||!holes.every(a=>[a[10],a[20],a[40]].every(Number.isFinite)&&a[40]>0))return null;
      const x=poly.map(p=>p[0]),y=poly.map(p=>p[1]),lx=Math.min(...x),ly=Math.min(...y),w=Math.max(...x)-lx,b=Math.max(...y)-ly;
      if(!(w>0&&b>0&&w<1e6&&b<1e6))return null;
      const d=el('div','pv-box'),canvas=el('canvas');
      canvas.width=760;canvas.height=370;
      const c=canvas.getContext('2d'),k=Math.min(700/w,322/b);
      c.translate(380,185);c.scale(k,-k);c.translate(-lx-w/2,-ly-b/2);
      c.fillStyle='#d8ebe9';c.strokeStyle='#115649';c.lineWidth=2/k;c.beginPath();
      for(const [a,t] of poly)c.lineTo(a,t);
      c.closePath();c.fill();c.stroke();
      for(const p of holes){c.beginPath();c.arc(p[10],p[20],p[40],0,2*Math.PI);c.fillStyle='#145544';c.fill()}
      const diam=[...new Set(holes.map(a=>a[40]*2))];
      d.append(el('strong','', 'Rysunek DXF  ·  '+w+' × '+b+' mm  ·  otwory '+holes.length+' szt.  ·  Ø '+diam.join(', ')+' mm'),canvas,note('Rzut pomocniczy. Odczyt obrysu LWPOLYLINE i okręgów CIRCLE.'));
      if (params && params.width && params.height && (w!==+params.width||b!==+params.height||holes.length!==+params.holes||diam.some(v=>v!==+params.diameter))) {
        d.prepend(el('p','pv-warn','Wstrzymaj wycenę. Projekt ma '+params.width+' × '+params.height+' mm i otwory Ø '+params.diameter+' mm. Rysunek ma inne wymiary. Uzgodnij właściwą wersję z projektantem.'));
      }
      return d;
    }
    function view(f,params) {
      const e=ext(f),box=el('div','pv-box');
      if(Object.hasOwn(types,e))return media(f);
      if(['csv','txt','md','json','policy','yaml','pem','sig','svg','html','js','css','py','php','dxf','log'].includes(e)){
        let str=text(f);
        const cut=f.data.length>262144;
        if(cut)box.append(note('Skrót do 256 KiB. Pobierz plik, aby przeczytać całość.'));
        if(e==='json'&&!cut){try{str=JSON.stringify(JSON.parse(str),null,2).slice(0,524288)}catch{}}
        if(e==='dxf'){
          const pic=dxf(str,params);
          if(pic){box.append(pic,fold('Kod DXF',el('pre','',str)));return box}
        }
        if(e==='csv'&&!str.includes('"')&&str.length<8192)box.append(table(str.trim().split(/\r?\n/).map(x=>x.split(','))));
        else if(e==='md')box.append(md(str));
        else box.append(el('pre','',str));
      }else{
        const labels={apk:'Pakiet Android',exe:'Aplikacja Windows x64',deb:'Pakiet Linux amd64',zip:'Archiwum ZIP'};
        const hash=el('pre','','Obliczam sumę SHA-256…');
        S.sha(f.data).then(v=>hash.textContent='SHA-256  '+v).catch(()=>hash.textContent='Suma niedostępna');
        box.append(el('strong','',labels[e]||'Plik binarny'),note('Podgląd informacji o pliku. Instalator pozostaje wyłączony.'),hash);
      }
      return box;
    }
    function innerList(src,params){
      const list=el('div','pv-lines');
      for(const f of src) {
        const area=el('div','stack');area.hidden=true;
        const toggle=action('Podgląd',()=>{
          area.hidden=!area.hidden;
          toggle.textContent=area.hidden?'Podgląd':'Zwiń';
          toggle.setAttribute('aria-expanded',String(!area.hidden));
          if(!area.hidden&&!area.childElementCount)area.append(view(f,params));
        });
        toggle.setAttribute('aria-expanded','false');
        list.append(row(f,toggle,download(f)),area);
      }
      return list;
    }
    function contents(f,model,locked,sha) {
      const {state:s,p,files:inner}=model;
      if (inner.some(a=>a.name==='dsllm-private.pk8')) {
        stage.append(note('Prywatny klucz pozostaje w magazynie kluczy. Użyj dedykowanego narzędzia podpisu.'));
        return;
      }
      if(depth===0 && !locked && inner.some(child)){
        const deck=el('div','pv');
        stage.append(put(el('div','spread'),h(p.title),download(f,'Pobierz wydanie')),deck);
        fileDeck33(deck,inner,release,addURL,null,depth+1);
        return;
      }
      const params=Object.fromEntries(s.rows.map(r=>[r[0],r[1]]));
      const first=inner.find(t=>t.name==='config.json');
      const jpg=files.find(t=>t.name==='Edytor-'+sha.slice(0,16)+'.jpg');
      const home=files.find(t=>t.name==='Start-'+sha.slice(0,16)+'.jpg');
      if(first&&jpg&&home&&p.category==='Aplikacje'&&!locked) {
        const c=JSON.parse(text(first));
        const hero=el('div','pv-hero'),shot=action('',()=>hero.classList.toggle('pv-zoom'),'pv-shotbtn');
        shot.setAttribute('aria-label','Powiększ lub zmniejsz zrzut');
        const pics=[media(jpg,'pv-shot'),media(home,'pv-shot')];
        const menu=el('div','pv-menu');
        const choose=i=>{shot.replaceChildren(pics[i]);Array.from(menu.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))};
        menu.append(action('Edytor',()=>choose(0)),action('Start',()=>choose(1)));choose(0);
        const a=action('Pobierz aplikację SVG',()=>save(f.name,f.data,'image/svg+xml'),'primary');
        const desc=put(el('div','stack'),el('span','eyebrow','Zrzut aplikacji  /  '+s.fields[1]),h(s.fields[0]),el('p','',c.tagline),
          menu,put(el('div','flex'),a),note('Kliknij zrzut, aby go powiększyć. Pobrany plik otwórz bezpośrednio w przeglądarce.'));
        hero.append(shot,desc);stage.append(hero);
      }else {
        const head=put(el('div','spread'),h(p.title));
        if(locked){
          stage.classList.add('pv-secret');
          head.append(action('Zablokuj',()=>openDoc(f)));
        }
        stage.append(head);
        if(locked)stage.append(note('Po zmianie zakładki podgląd znów wymaga hasła. Pobrane załączniki projektu są jawne.'));
        const values=el('div','pv-params');
        const polish={washer:'Zabudowa pralki',tyres:'Wymiana opon',cnc:'Panel CNC',economy:'Oszczędna',steel:'Stal',halifax:'Halifax'};
        const label=v=>Object.hasOwn(polish,v)?polish[v]:v;
        for(const [i,name] of p.fields.entries())if(i!==0||!p.title.includes(s.fields[0]))values.append(chip(name,label(s.fields[i])));
        const names={width:'Szerokość',height:'Wysokość',depth:'Głębokość',qty:'Liczba sztuk',holes:'Otwory',diameter:'Średnica',margin:'Margines',gap:'Luz',back:'Z tyłu',washer_w:'Szerokość pralki',washer_h:'Wysokość pralki',washer_d:'Głębokość pralki',profile:'Profil',rim:'Felga'};
        const namedParams=p.columns.length===2 && p.columns[0]==='Parametr';
        for(const [k,v] of namedParams?s.rows:[]) {
          const suffix=k==='rim'?'″':k==='profile'?'%':Object.hasOwn(names,k)&&!['qty','holes'].includes(k)?' mm':'';
          values.append(chip(Object.hasOwn(names,k)?names[k]:k,v+suffix));
        }
        
        if(s.notes)stage.append(el('p','',s.notes));
        const assets=inner.filter(t=>/\.(png|jpe?g|dxf|webp|txt|csv|md)$/i.test(t.name));
        const first=assets.shift();
        if(first)stage.append(put(el('div','pv-bar'),note(first.name),view(first,params)));
        if(values.childElementCount)stage.append(values);
        if(!namedParams && s.rows.length)stage.append(table([p.columns,...s.rows]));
        if(p.tasks.length)stage.append(fold('Zadania',...p.tasks.map((t,i)=>el('p','',(s.tasks[i]?'✓ ':'○ ')+t))));
        for(const a of assets.slice(0,3))stage.append(put(el('div','pv-bar'),note(a.name),view(a,params)));
        if(s.timeline?.length)stage.append(fold('Historia zmian ('+s.timeline.length+')',table([['Data','Wersja','Zmiana'],...s.timeline])));
      }
      stage.append(fold('Pliki wewnątrz ('+inner.length+')',innerList(inner,params)));
    }
    async function openDoc(f,pass=null){
      const id=reset(tabs.get(f)||all);
      let isLocked=false;
      try{
        if(f.data.length>=28000000)throw Error('SIZE');
        const t=S.token(text(f,f.data.length));
        isLocked=t.startsWith('SDC1.');
        if(isLocked&&pass===null){promptKey(f);return}
        stage.append(note('Odczyt dokumentu…'));
        const model=await S.open(t,pass||'',true),sha=await S.sha(f.data);
        if(!current(id))return;
        stage.replaceChildren();
        contents(f,model,isLocked,sha);
      }catch(e){
        if(!current(id))return;
        stage.replaceChildren();
        if(isLocked&&pass!==null)promptKey(f,'Nie udało się otworzyć projektu. Sprawdź hasło i plik.');
        else stage.append(el('p','pv-warn','Nie udało się wyświetlić dokumentu. Sprawdź format i integralność pliku.'),download(f));
      }
    }
    function promptKey(f,err){
      const field=el('input');field.type='password';field.oninput=e=>e.stopPropagation();field.autocomplete='off';field.maxLength=256;
      field.setAttribute('aria-label','Hasło projektu');field.placeholder='Hasło projektu';
      const unlock=()=>{const v=field.value;field.value='';openDoc(f,v)};
      field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();unlock()}};
      const box=put(el('div','pv-lock pv-box'),el('span','eyebrow','Dokument chroniony'),h('Otwórz projekt'),note(f.name),
        el('p','',f.name==='Projekt-demo.svgdoc.svg'?'Użyj demonstracyjnego hasła podanego przez wydawcę.':'Hasło jest używane tylko na tym urządzeniu.'),field,action('Odblokuj podgląd',unlock,'primary'),download(f,'Pobierz zaszyfrowany plik'));
      if(err){const m=el('div','pv-warn',err);m.role='alert';box.insertBefore(m,field)}
      stage.append(box);field.focus({preventScroll:true});
    }
    function showFile(f){
      reset(tabs.get(f)||all);
      if(tabs.has(f))stage.append(view(f),row(f,download(f)));
      else stage.append(row(f,download(f),action('Lista plików',list)),view(f));
    }
    function list(){
      reset(all);
      const rows=el('div','pv-lines');
      for(const f of files)rows.append(row(f,action('Podgląd',()=>{child(f)?openDoc(f):showFile(f);nav.scrollIntoView({block:'center'})}),download(f),...(remove?[action('Usuń',()=>remove(f))]:[])));
      stage.append(rows);
    }
    const tabs=new Map();
    const releases=files.filter(f=>/-podglad\.svgdoc\.svg$/i.test(f.name));
    const children=files.filter(f=>child(f)&&!releases.includes(f)).sort((a,b)=>Number(sealed(a))-Number(sealed(b)));
    const docs=children.slice(0,3);
    if(!docs.length)docs.push(...files.filter(f=>ext(f)==='md').slice(0,3));
    if(!docs.length&&!releases.length)docs.push(...files.filter(f=>/\.(png|webp|jpe?g|csv|dxf|txt|json)$/i.test(f.name)).slice(0,2));
    for(const f of docs){
      const label=f.name==='Projekt-demo.svgdoc.svg'?'Projekt demo':
        child(f)&&files.some(a=>/^Edytor-[0-9a-f]{16}\.jpg$/.test(a.name))&&!sealed(f)?'Aplikacja':
        f.name.replace(/^\d+-/,'').replace(/(?:\.md|\.svgdoc\.svg)$/i,'').replaceAll('-',' ');
      tabs.set(f,tab(label,()=>child(f)?openDoc(f):showFile(f)));
    }
    if(releases.length){
      const label=f=>f.name.replace(/-podglad\.svgdoc\.svg$/i,'').replaceAll('-',' ')
          .replace('Lodz','Łódź').replace('Poznan','Poznań').replace('Gdansk','Gdańsk');
      const sets=tab('Wdrożenia',()=>{
        rail.replaceChildren();
        const pick=(f,i)=>{
          openDoc(f);
          rail.hidden=false;
          Array.from(rail.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
        };
        for(const [i,f] of releases.entries())rail.append(action(label(f),()=>pick(f,i)));
        pick(releases[0],0);
      });
      for(const f of releases)tabs.set(f,sets);
    }
    const all=tab('Pliki ('+files.length+')',list);
    if(docs.length)tabs.get(docs[0]).click();
    else if(releases.length)tabs.get(releases[0]).click();
    else list();
  }

