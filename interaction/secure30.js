/* DSLLM 30. Browser-only SVGDoc protection. The host supplies the trusted reader.
 * Input XML is never mounted. Embedded scripts and readers are always discarded.
 * Signature over every UTF-8 byte of the original SVG without the single suffix. */
globalThis.Secure30 = (() => {
  'use strict';
  const openTag = '<metadata id="dsllm-signature">';
  const closeTag = '</metadata></svg>';
  const algorithm = 'Ed25519';
  const schema = 'dsllm.signature/1';
  const privateName = 'dsllm-private.pk8';
  const publicName = 'ed25519.pub';
  const decode = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
  const doc = () => globalThis.SVGDoc;
  const encode = s => doc().enc.encode(s);
  function check(condition, message = 'Nieprawidłowy plik SVGDoc.') {
    if (!condition) throw new Error(message);
  }
  function subtle() {
    check(globalThis.crypto?.subtle, 'Otwórz edytor przez HTTPS lub localhost.');
    return globalThis.crypto.subtle;
  }
  async function fileText(file, limit = 28000000) {
    check(file && file.size > 0 && file.size < limit, 'Wybierz prawidłowy plik SVGDoc o rozmiarze poniżej 28 MB.');
    return decode.decode(await file.arrayBuffer());
  }
  function raw64(value, size) {
    check(typeof value === 'string' && value.length === 4 * Math.ceil(size / 3), 'Nieprawidłowy klucz lub podpis.');
    const data = doc().bytes(value);
    check(data.length === size && doc().b64(data) === value, 'Nieprawidłowy klucz lub podpis.');
    return data;
  }
  function signedParts(raw) {
    check(typeof raw === 'string' && raw.startsWith('<svg') && raw.endsWith('</svg>') &&
      raw.length < 28000000 && encode(raw).length < 28000000, 'Wybierz kompletny plik SVGDoc.');
    const start = raw.indexOf(openTag);
    if (start < 0) {
      check(!raw.includes('dsllm-signature'), 'Nieprawidłowy znacznik podpisu.');
      return null;
    }
    check(raw.endsWith(closeTag) && raw.indexOf(openTag, start+1) < 0 &&
          raw.length-start < 1024, 'Uszkodzony lub powtórzony podpis.');
    const body = raw.slice(start+openTag.length,-closeTag.length);
    const decoded = doc().bytes(body);
    check(doc().b64(decoded) === body, 'Błędne kodowanie podpisu.');
    const data = JSON.parse(decode.decode(decoded));
    check(data?.schema === schema && Object.keys(data).length === 3 &&
          typeof data.publicKey === 'string' && typeof data.signature === 'string',
          'Nieznany format podpisu.');
    const original = raw.slice(0,start) + '</svg>';
    return { original, publicKey: data.publicKey, signature: raw64(data.signature,64) };
  }
  async function verify(raw, expected = '') {
    subtle();
    const parts = signedParts(raw);
    if (!parts) return { signed:false, trusted:false };
    const pk = raw64(parts.publicKey,32);
    const key = await subtle().importKey('raw',pk,algorithm,false,['verify']);
    check(await subtle().verify(algorithm,key,parts.signature,encode(parts.original)),
          'Nieprawidłowy podpis. Plik mógł zostać zmieniony.');
    return { signed:true, publicKey:parts.publicKey, fingerprint:await doc().sha(pk),
             trusted:!!expected && expected === parts.publicKey };
  }
  function envelope(title,category,protection='public') {
    return {title,category,protection,tags:['Ed25519'],modules:['notes','files'],fields:[],columns:[],tasks:[]};
  }
  async function render(model, reader, pass = '') {
    const S = doc();
    check(typeof reader === 'string' && reader.length > 10 && /^(?:GZ1\.)?[A-Za-z0-9+/]+=*$/.test(reader),
          'Brak lokalnego czytnika.');
    const p = {...model.p,protection:pass?'sealed':'public'};
    const tok = await S.pack(p,model.files,pass,model.state);
    // Keep even the preview palette and its illustrative fields unrelated to the protected profile.
    const cover = pass ? envelope('Prywatny dokument','SVGDoc','sealed') : p;
    const raw = await S.renderApp(tok,reader,cover);
    check(encode(raw).length < 28000000,'Dokument przekracza limit rozmiaru.');
    return raw;
  }
  function pem(bytes) {
    return '-----BEGIN PUBLIC KEY-----\n'+doc().b64(bytes).match(/.{1,64}/g).join('\n')+'\n-----END PUBLIC KEY-----\n';
  }
  async function makeKeys(password,reader) {
    const S=doc();
    const pair = await subtle().generateKey(algorithm,true,['sign','verify']);
    const pk = new Uint8Array(await subtle().exportKey('raw',pair.publicKey));
    const spki = new Uint8Array(await subtle().exportKey('spki',pair.publicKey));
    const fingerprint = await S.sha(pk);
    const publicFile = {name:publicName,data:pk};
    const p = envelope('Klucz publiczny Ed25519','Klucz publiczny');
    const publicSVG = await render({
      p, files:[publicFile,{name:'public.pem',data:encode(pem(spki))}],
      state:{...S.initial(p),notes:'Porównaj odcisk SHA-256 z autorem przez inny kanał.\n\n'+fingerprint}
    },reader);
    const privateBytes = new Uint8Array(await subtle().exportKey('pkcs8',pair.privateKey));
    try {
      check(password && password.trim().length > 0,'Wpisz mocne hasło klucza.');
      const profile = envelope('Prywatny klucz Ed25519','Klucz prywatny','sealed');
      const token = await S.pack(profile,[publicFile,{name:privateName,data:privateBytes}],password,S.initial(profile));
      // A passive key file prevents accidental plaintext key downloads in the document viewer.
      const privateSVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><title>Klucz prywatny</title>' +
        '<metadata id="svgdoc-collection">'+token+'</metadata><rect width="640" height="360" rx="28" fill="#103f35"/>' +
        '<g font-family="system-ui,sans-serif" fill="#fff"><text x="34" y="115" font-size="26">Klucz prywatny · Ed25519</text>' +
        '<text x="34" y="180" font-size="19">Zaszyfrowany plik do podpisywania w edytorze.</text>' +
        '<text x="34" y="226" font-size="19">Przechowuj go u siebie. Nie udostępniaj.</text></g></svg>';
      return {privateSVG,publicSVG,publicKey:S.b64(pk),fingerprint};
    } finally { privateBytes.fill(0); }
  }
  async function readPublic(raw) {
    const S=doc();
    let pk;
    if (raw.startsWith('-----BEGIN PUBLIC KEY-----')) {
      const match = raw.match(/^-----BEGIN PUBLIC KEY-----\s+([A-Za-z0-9+/=\r\n]+)\s+-----END PUBLIC KEY-----\s*$/);
      check(match,'Wybierz klucz publiczny Ed25519.');
      const pub = await subtle().importKey('spki',S.bytes(match[1].replace(/\s/g,'')),algorithm,true,['verify']);
      pk = new Uint8Array(await subtle().exportKey('raw',pub));
    } else {
      const {p,files} = await S.open(S.token(raw));
      pk = files.find(f=>f.name===publicName)?.data;
      check(p.category==='Klucz publiczny' && pk?.length===32,'Wybierz klucz publiczny SVGDoc lub PEM.');
    }
    return S.b64(pk);
  }
  async function sign(raw,privateSVG,keyPassword) {
    const S=doc();
    const tok = S.token(privateSVG);
    check(tok.startsWith('SDC1.'),'Wskaż zaszyfrowany klucz prywatny SVGDoc.');
    check(!signedParts(raw),'Plik zawiera już podpis. Podpisz nową kopię.');
    const {p,files} = await S.open(tok,keyPassword);
    const pk = files.find(f=>f.name===publicName)?.data;
    const keyBytes = files.find(f=>f.name===privateName)?.data;
    check(p.category==='Klucz prywatny' && pk?.length===32 && keyBytes?.length > 0,'Nieprawidłowy plik klucza.');
    try {
      const key = await subtle().importKey('pkcs8',keyBytes,algorithm,false,['sign']);
      const signature = new Uint8Array(await subtle().sign(algorithm,key,encode(raw)));
      const publicKey = S.b64(pk);
      const data = {schema,publicKey,signature:S.b64(signature)};
      const output = raw.slice(0,-6)+openTag+S.b64(encode(JSON.stringify(data)))+closeTag;
      check((await verify(output,publicKey)).trusted,'Sprawdź parę kluczy.');
      return output;
    } finally { keyBytes.fill(0); }
  }
  async function transform(raw, {reader, password='', newPassword='', privateSVG='', keyPassword='', expected=''}={}) {
    const S=doc();
    const signature = await verify(raw,expected);
    if (expected) check(signature.trusted,'Brak podpisu oczekiwanym kluczem.');
    const model = await S.open(S.token(raw),password);
    check(!model.files.some(f=>f.name===privateName),'To klucz prywatny. Użyj go tylko do podpisu.');
    const clean = await render(model,reader,newPassword);
    if (privateSVG) {
      check(!newPassword || newPassword!==keyPassword,'Użyj różnych haseł dla klucza i dokumentu.');
      return await sign(clean,privateSVG,keyPassword);
    }
    return clean;
  }
  async function proof(raw,reader) {
    const S=doc(), info=await verify(raw);
    check(info.signed,'Brak podpisu.');
    const parts=signedParts(raw);
    const key=await subtle().importKey('raw',raw64(info.publicKey,32),algorithm,true,['verify']);
    const spki=new Uint8Array(await subtle().exportKey('spki',key));
    const p=envelope('Dowód podpisu SVGDoc','Podpis Ed25519');
    const files=[{name:'document.sig',data:parts.signature},{name:'public.pem',data:encode(pem(spki))}];
    const state={...S.initial(p),notes:'Podpis obejmuje plik bez końcowego znacznika metadanych dsllm-signature.\n\nSHA-256 podpisanych bajtów\n'+await S.sha(encode(parts.original))+'\n\nSHA-256 klucza autora\n'+info.fingerprint+'\n\nTo techniczny podpis dokumentu. Porównaj odcisk klucza z autorem.'};
    return await render({p,state,files},reader);
  }
  function save(raw,name) {
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([raw],{type:'image/svg+xml'}));
    a.download=name+'.svgdoc.svg';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }

  function mount(host, options) {
    check(host && typeof options.reader==='string','Brak kontenera lub lokalnego czytnika.');
    const {reader,exportSVG,importSVG,online=false,trustedKey=''}=options;
    const file = (id,label,accept='.svg,image/svg+xml') =>
      '<label>'+label+'<input type="file" data-s30="'+id+'" accept="'+accept+'"></label>';
    const password = (id,label) => '<label>'+label+'<input data-s30="'+id+'" type="password" maxlength="512" autocomplete="new-password" spellcheck="false" autocapitalize="off"></label>';
    const tick=(id,label,on=false)=>'<label class="s30-check"><input type="checkbox" data-s30="'+id+'" '+(on?'checked':'')+'>'+label+'</label>';
    const btn=(id,label,secondary=false)=>'<button data-s30="'+id+'" type="button" class="'+(secondary?'s30-soft':'s30-primary')+'">'+label+'</button>';
    host.classList.add('secure30');
    // Only constant labels enter this markup. No file data, filenames or errors.
    host.innerHTML='<details data-s30="box"><summary><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="10" width="16" height="12" rx="3"/><path d="M7 10V7a5 5 0 1 1 10 0v3M12 14v4"/></svg>Ochrona pliku</summary>'+
      '<div class="s30-inner"><div class="s30-nav" role="group" aria-label="Ochrona dokumentu">'+
      (exportSVG?btn('to-export','Zapisz kopię',true):'')+btn('to-open','Otwórz lub sprawdź',true)+btn('to-keys','Moje klucze',true)+'</div>'+
      (exportSVG?'<div class="s30-page" data-s30="export" hidden>'+
        '<p>Chroń kopię projektu na swoim urządzeniu. Zachowaj hasło osobno i przekaż je innym kanałem.</p>'+
        tick('encrypt','Zabezpiecz hasłem',true)+'<div class="s30-fields" data-s30="seal">'+
        password('new-password','Hasło dokumentu · 12–256 znaków')+password('repeat-password','Powtórz hasło dokumentu')+'</div>'+
        tick('sign','Podpisz moim kluczem')+
        '<div class="s30-fields" data-s30="signing" hidden>'+file('private','Mój prywatny klucz SVGDoc')+
        password('pass-key','Hasło klucza')+'<small>Klucze utworzysz w sekcji „Moje klucze”. Użyj innego hasła niż do projektu.</small></div>'+
        '<small>Każdy zapis tworzy nową kopię. Podpis wcześniejszej wersji pozostaje na oryginale.</small>'+
        btn('save','Pobierz zabezpieczony SVGDoc')+'</div>':'')+
      '<div class="s30-page" data-s30="open" hidden>'+
        file('document','Wybierz SVGDoc')+'<small data-s30="filename"></small>'+
        '<p>Sprawdź podpis przed otwarciem. Odcisk klucza potwierdź z autorem przez inny kanał.</p>'+
        file('public','Zaufany klucz autora · opcjonalnie','.svg,.pem,image/svg+xml')+
        btn('verify','Sprawdź podpis',true)+
        '<div data-s30="evidence" hidden>'+btn('proof','Pobierz dowód podpisu',true)+'</div>'+
        password('unlock','Hasło dokumentu · tylko dla zaszyfrowanych')+
        (online && importSVG ? tick('consent','Zgadzam się wysłać odszyfrowaną kopię na serwer mojego konta.'):'')+
        '<small>Po otwarciu pracujesz na danych bez podpisu. Przed przekazaniem kolejnej wersji podpisz ją ponownie.</small>'+
        (importSVG ? btn('load','Wczytaj do edycji') : '')+
        btn('unseal','Pobierz jawną kopię',true)+'</div>'+
      '<div class="s30-page" data-s30="keys" hidden>'+
        '<p>Utwórz własną parę kluczy Ed25519. To podpis techniczny dokumentu. Klucz prywatny zachowaj wyłącznie dla siebie.</p>'+
        password('create-key','Hasło prywatnego klucza · 12–256 znaków')+password('repeat-key','Powtórz hasło klucza')+
        btn('generate','Utwórz parę kluczy')+
        '<div data-s30="pair" class="s30-fields" hidden>'+btn('save-private','Zachowaj klucz prywatny')+
        btn('save-public','Pobierz klucz publiczny',true)+'<small>Pobierz oba pliki przed zamknięciem panelu. Możesz wysłać wyłącznie klucz publiczny. Nie da się odzyskać hasła.</small></div></div>'+
        '<output role="status" aria-live="polite" data-s30="status"></output></div></details>';
    const get=id=>host.querySelector('[data-s30="'+id+'"]');
    const on=(id,event,handler)=>get(id)?.addEventListener(event,handler);
    const box=get('box'),status=get('status');
    let selected=null, generated=null, busy=false;
    const message=(text,err=false)=>{
      status.textContent=text;
      status.classList.toggle('s30-error',err);
    };
    const download=(raw,name)=>options.save?options.save(raw,name+'.svgdoc.svg'):save(raw,name);
    function clearPasswords() {
      host.querySelectorAll('input[type=password]').forEach(x=>{x.value='';});
    }
    function resetRead() {
      get('evidence').hidden=true;
      get('unlock').value='';
      if(get('consent'))get('consent').checked=false;
      message('');
    }
    function select(name) {
      for (const id of ['export','open','keys']) {
        if (!get(id))continue;
        get('to-'+id).setAttribute('aria-pressed',String(name===id));
        get(id).hidden=name!==id;
      }
      clearPasswords();
      resetRead();
    }
    function mode() {
      const sealed=get('encrypt').checked, signIt=get('sign').checked;
      get('seal').hidden=!sealed;
      get('signing').hidden=!signIt;
      if(!sealed) {get('new-password').value='';get('repeat-password').value='';}
      if(!signIt)get('pass-key').value='';
      get('save').textContent=sealed?(signIt?'Zaszyfruj i podpisz':'Zaszyfruj i pobierz'):'Podpisz i pobierz jawną kopię';
      get('save').disabled=!sealed&&!signIt;
      message(!sealed&&!signIt?'Wybierz szyfrowanie lub podpis.':'');
    }
    function paired(name,repeat) {
      const value=get(name).value;
      check(value===get(repeat).value,'Powtórzone hasło jest inne.');
      check(value.trim() && Array.from(value).length>=12 && Array.from(value).length<=256,'Użyj hasła o długości od 12 do 256 znaków.');
      return value;
    }
    function describe(info) {
      if(!info.signed) return 'Ten plik nie ma podpisu.';
      return (info.trusted?'Podpis prawidłowy. Zgodny z zaufanym kluczem.':'Podpis prawidłowy. Tożsamość autora niepotwierdzona.')+
        '\nOdcisk SHA-256\n'+info.fingerprint;
    }
    async function read(checkOnly) {
      const raw=await fileText(selected);
      const keyFile=get('public').files[0];
      const expected=keyFile?await readPublic(await fileText(keyFile,1000000)):
        (typeof trustedKey==='function'?await trustedKey():trustedKey);
      const info=await verify(raw,expected);
      if(keyFile)check(info.trusted,'Brak prawidłowego podpisu wskazanym kluczem autora.');
      if(checkOnly) get('evidence').hidden=!info.signed;
      return {raw,info};
    }
    async function run(id) {
      if(id==='generate') {
        generated=await makeKeys(paired('create-key','repeat-key'),reader);
        get('pair').hidden=false;
        get('generate').hidden=true;
        message('Utworzono klucze lokalnie. Odcisk SHA-256\n'+generated.fingerprint);
      }else if(id==='save-private' || id==='save-public'){
        check(generated,'Najpierw utwórz klucze.');
        const secret=id==='save-private';
        await download(secret?generated.privateSVG:generated.publicSVG,
          'klucz-'+(secret?'prywatny-':'publiczny-')+generated.fingerprint.slice(0,12));
        message('Przygotowano plik. Odcisk SHA-256\n'+generated.fingerprint);
      }else if(id==='save'){
        const locked=get('encrypt').checked,signIt=get('sign').checked;
        check(locked||signIt,'Wybierz szyfrowanie lub podpis.');
        const newPassword=locked?paired('new-password','repeat-password'):'';
        const privateSVG=signIt?await fileText(get('private').files[0],1000000):'';
        const keyPassword=signIt?get('pass-key').value:'';
        const raw=await exportSVG();
        const result=await transform(raw,{reader,newPassword,privateSVG,keyPassword});
        await download(result,(locked?'prywatny':'jawny')+(signIt?'-podpisany':'')+'-projekt');
        message('Kopia przygotowana lokalnie. '+(locked?'Zaszyfrowano. ':'Plik jest jawny. ')+(signIt?'Dodano podpis Ed25519.':''));
      }else if(id==='verify'||id==='proof'){
        const {raw,info}=await read(true);
        if(id==='proof')await download(await proof(raw,reader),'dowod-podpisu');
        message(describe(info));
      }else{
        check(id!=='load'||!online||get('consent')?.checked,'Potwierdź wysłanie odszyfrowanej kopii do swojego konta.');
        const {raw,info}=await read(false);
        const plain=await transform(raw,{reader,password:get('unlock').value});
        if(id==='load')await importSVG(plain);
        else await download(plain,'jawna-kopia');
        message((id==='load'?'Wczytano do edycji. ':'Przygotowano jawną kopię. ')+'Oryginał\n'+describe(info));
      }
    }
    async function execute(id) {
      if (busy) return;
      const fields=[...host.querySelectorAll('button,input')].filter(n=>!n.disabled);
      busy=true;
      fields.forEach(x=>{x.disabled=true;});
      message('Przetwarzanie…');
      try { await run(id); }
      catch(e){
        const msg=e?.name==='NotSupportedError'?'Ta przeglądarka nie obsługuje potrzebnej funkcji kryptograficznej.':
          e?.name==='Error'?e.message:'Sprawdź plik, hasło i obsługę Web Crypto w przeglądarce.';
        message(msg,true);
      }finally{
        if(id!=='verify'&&id!=='proof')clearPasswords();
        fields.forEach(x=>{x.disabled=false;});
        busy=false;
      }
    }
    for (const id of ['export','open','keys'])on('to-'+id,'click',()=>select(id));
    for (const id of ['save','load','unseal','verify','proof','generate','save-private','save-public'])on(id,'click',()=>execute(id));
    on('encrypt','change',mode);on('sign','change',mode);
    on('document','change',()=>{
      selected=get('document').files[0]||null;
      get('filename').textContent='';
      resetRead();
    });
    on('public','change',resetRead);
    on('box','toggle',()=>{
      if(!box.open) {
        clearPasswords();
        resetRead();
        generated=null;
        selected=null;
        get('pair').hidden=true;
        get('generate').hidden=false;
        get('filename').textContent='';
        host.querySelectorAll('input[type=file]').forEach(x=>{x.value='';});
      }
    });
    select(exportSVG?'export':'open');
    if(exportSVG)mode();
    return {openFile(file){
      check(!busy,'Zaczekaj na zakończenie trwającej operacji.');
      selected=file;
      box.open=true;
      select('open');
      get('document').value='';
      get('filename').textContent='Wybrano plik · '+file.name;
      box.scrollIntoView({block:'start'});
      get('verify').focus({preventScroll:true});
    }};
  }
  return Object.freeze({mount,makeKeys,readPublic,verify,transform,proof});
})();
