window.WL25={"schema":"application.whitelabel/1","version":"34.0.0","slug":"cnc-lodz","name":"CNC · Łódź","color":"#254BA6","process":"production","mark":"mill","logo_png":"","tagline":"Zbierz poufne oferty wykonania detalu i wysyłki.","question":"Jaki detal wykonać?","placeholder":"Np. frezowanie płyty 800 × 480 mm z czterema otworami Ø 8 mm…","industry":"Produkcja krótkoseryjna","origin":"https://szybkawycena.pl","visible_ids":["cnc","panel","laser","pallet"],"offers":"public","pages":["home","projects","offers","orders","business"]};
window.CATALOG22={"version":22,"units":"PLN","materials":{"halifax":{"id":"halifax","code":"H1180 ST37","name":"Dąb Halifax naturalny","color":"#BB885E","unit":"m²","unit_minor":13100,"manufacturer":"EGGER","source":"https://www.egger.com/pl/meble-i-aranzacja-wnetrz/dekory/H1180_37","thickness":18,"format":[2800,2070],"waste_pct":13,"edge_minor":970,"directional":true,"processes":["Rozkrój zgodnie z usłojeniem","Oklejanie ABS pod kolor","Nawiercanie według projektu"]},"white":{"id":"white","code":"W980 ST7","name":"Biały platynowy","color":"#F6F5EE","unit":"m²","unit_minor":7050,"manufacturer":"EGGER","source":"https://www.egger.com/pl/meble-i-aranzacja-wnetrz/dekory/W980_7","thickness":18,"format":[2800,2070],"waste_pct":8,"edge_minor":710,"directional":false,"processes":["Rozkrój z możliwością obrotu formatek","Oklejanie ABS pod kolor","Nawiercanie według projektu"]},"grey":{"id":"grey","code":"U708 ST9","name":"Szary jasny","color":"#C7C5C2","unit":"m²","unit_minor":8450,"manufacturer":"EGGER","source":"https://www.egger.com/pl/meble-i-aranzacja-wnetrz/dekory/U708_9","thickness":18,"format":[2800,2070],"waste_pct":8,"edge_minor":790,"directional":false,"processes":["Rozkrój z możliwością obrotu formatek","Oklejanie ABS pod kolor","Nawiercanie według projektu"]},"stone":{"id":"stone","code":"5527 SN","name":"Stone Oak","color":"#9E795B","unit":"m²","unit_minor":10300,"manufacturer":"Kronospan","source":"https://kronospan.com/pl_PL/decors/view/kronodesign/standard/5527/","thickness":18,"format":[2800,2070],"waste_pct":13,"edge_minor":850,"directional":true,"processes":["Rozkrój zgodnie z usłojeniem","Oklejanie ABS pod kolor","Nawiercanie według projektu"]},"birch":{"id":"birch","code":"SK-03","name":"Sklejka brzozowa 3 mm","color":"#D2B994","unit":"m²","unit_minor":7100},"anodized":{"id":"anodized","code":"AL-01","name":"Aluminium anodowane 1 mm","color":"#899DAD","unit":"m²","unit_minor":25800},"wood":{"id":"wood","code":"P-D","name":"Paleta drewniana","color":"#B5936A","unit":"szt.","unit_minor":6250},"poly":{"id":"poly","code":"P-T","name":"Paleta z tworzywa","color":"#6B9E99","unit":"szt.","unit_minor":12900}},"warehouses":[{"warehouse":"Magazyn Zachód","source":"DEMO-W","pct":100,"days":3,"quality":78,"stock":1000000},{"warehouse":"Magazyn Centrum","source":"DEMO-C","pct":111,"days":0,"quality":84,"stock":1000000},{"warehouse":"Magazyn Północ","source":"DEMO-N","pct":123,"days":2,"quality":95,"stock":1000000}],"items":[{"id":"cnc","category":"Warsztat","title":"Formatka CNC z otworami","summary":"Wyceń prostokątny element z parą lub kompletem otworów narożnych.","tags":["frezowanie","cnc","otwory","cięcie","skrawanie","wiercenie"],"steps":["Ustaw wymiar","Rozmieść otwory","Wybierz dekor","Sprawdź obróbkę"],"kind":"cnc","fields":[{"key":"width","label":"Szerokość","unit":"mm","min":60,"max":2700,"step":1,"value":800},{"key":"height","label":"Wysokość","unit":"mm","min":60,"max":2700,"step":1,"value":480},{"key":"holes","label":"Otwory na formatkę","unit":"szt.","min":0,"max":4,"step":2,"value":4},{"key":"diameter","label":"Średnica otworu","unit":"mm","min":3,"max":60,"step":1,"value":8},{"key":"margin","label":"Oś od krawędzi","unit":"mm","min":5,"max":300,"step":1,"value":22},{"key":"qty","label":"Liczba sztuk","unit":"szt.","min":1,"max":500,"step":1,"value":4}],"materials":["halifax","white","grey","stone"],"base_minor":5100,"unit_minor":1020,"rate_unit":"m obwodu","days":3,"variables":[["small","width height min"],["spacing","margin 2 * diameter +"]],"rules":[["holes 0 == margin 2 * diameter > or","Przesuń otwory w głąb elementu."],["holes 0 == small spacing > or","Otwory zachodzą na siebie. Zmień margines lub średnicę."]],"parts":[["Formatka CNC",1,"width","height"]],"notes":["Liczba otworów na formatkę wynosi {holes}. Przy dwóch otworach obrabiana jest górna para.","Potwierdź kierunek wzoru, krawędzie i wymiary gotowe przed rozkrojem."],"service":"width height + 2 * qty *","usage":"area 100 waste_pct + * 100000 ceil","extras":[["Nawiercanie","holes qty * diameter 12 > 350 145 if *"]]},{"id":"panel","category":"Warsztat","title":"Rozkrój i obrzeże ABS","summary":"Wybierz dekor, liczbę formatek i krawędzie do oklejenia.","tags":["rozkrój","płyty","obrzeża","oklejanie","formatki","egger","kronospan"],"steps":["Wybierz płytę","Ustaw format","Zaznacz krawędzie","Porównaj magazyny"],"kind":"cnc","fields":[{"key":"width","label":"Szerokość","unit":"mm","min":50,"max":2700,"step":1,"value":950},{"key":"height","label":"Wysokość","unit":"mm","min":50,"max":2700,"step":1,"value":380},{"key":"long_edges","label":"Dłuższe krawędzie","unit":"szt.","min":0,"max":2,"step":1,"value":1},{"key":"short_edges","label":"Krótsze krawędzie","unit":"szt.","min":0,"max":2,"step":1,"value":2},{"key":"qty","label":"Liczba sztuk","unit":"szt.","min":1,"max":500,"step":1,"value":8}],"materials":["halifax","white","grey","stone"],"base_minor":2400,"unit_minor":520,"rate_unit":"m cięcia","days":2,"variables":[["edges","width height max long_edges * width height min short_edges * + qty *"]],"parts":[["Formatka",1,"width","height"]],"notes":["Do oklejenia łącznie {edges} mm.","Potwierdź kierunek wzoru, krawędzie i wymiary gotowe przed rozkrojem."],"service":"width height + 2 * qty *","usage":"area 100 waste_pct + * 100000 ceil","extras":[["Oklejanie ABS","edges edge_minor * 1000 ceil"]]},{"id":"laser","category":"Warsztat","title":"Tabliczka z grawerem","summary":"Oszacuj materiał i czas grawerowania na podstawie pokrycia wzorem.","tags":["grawer","grawerowanie","laser","tabliczka","napis","logo"],"steps":["Ustaw wymiar","Wybierz podłoże","Oszacuj pokrycie","Porównaj wyceny"],"kind":"laser","fields":[{"key":"width","label":"Szerokość","unit":"mm","min":10,"max":900,"step":1,"value":150},{"key":"height","label":"Wysokość","unit":"mm","min":10,"max":600,"step":1,"value":90},{"key":"coverage","label":"Pokrycie wzorem","unit":"%","min":1,"max":100,"step":1,"value":35},{"key":"qty","label":"Liczba sztuk","unit":"szt.","min":1,"max":1000,"step":1,"value":10}],"materials":["birch","anodized"],"base_minor":3500,"unit_minor":20,"rate_unit":"cm² graweru","days":2,"variables":[["surface","width height * qty *"]],"notes":["Przygotuj plik wzoru i potwierdź wielkość napisu na próbce."],"service":"surface coverage * 10 ceil","usage":"surface 1000 ceil","extras":[["Przygotowanie tabliczek","qty 135 *"]]},{"id":"pallet","category":"Transport","title":"Transport paletowy","summary":"Podaj obrys ładunku, masę i długość trasy.","tags":["paleta","palety","transport paletowy","kurier","spedycja","ładunek"],"steps":["Zmierz ładunek","Wybierz paletę","Podaj trasę","Porównaj stawki"],"kind":"freight","fields":[{"key":"width","label":"Szerokość","unit":"mm","min":300,"max":1200,"step":1,"value":800},{"key":"height","label":"Wysokość","unit":"mm","min":300,"max":2300,"step":1,"value":1450},{"key":"depth","label":"Długość","unit":"mm","min":300,"max":1600,"step":1,"value":1200},{"key":"weight","label":"Masa z paletą","unit":"kg","min":5,"max":1200,"step":1,"value":350},{"key":"km","label":"Trasa","unit":"km","min":1,"max":3000,"step":1,"value":250},{"key":"qty","label":"Liczba palet","unit":"szt.","min":1,"max":33,"step":1,"value":2}],"materials":["wood","poly"],"base_minor":12900,"unit_minor":95,"rate_unit":"paletokilometr","days":2,"variables":[["mass","weight qty *"]],"rules":[["mass 24000 \u003c=","Przekroczono limit 24 t na kurs w tym cenniku. Podziel ładunek."]],"notes":["Łączna masa wynosi {mass} kg. Potwierdź warunki rozładunku i ograniczenia pojazdu."],"service":"km qty * 1000 *","usage":"qty 1000 *","extras":[["Dopłata za gabaryt lub masę","width 800 > depth 1200 > or height 1800 > or weight 700 > or 8900 0 if qty *"]]}]};
window.DEFAULT22={"version":1,"revision":1,"brand":{"name":"CNC · Łódź","color":"#254BA6","tagline":"Zbierz poufne oferty wykonania detalu i wysyłki.","industry":"Produkcja krótkoseryjna"},"modules":["buy","design","both","convert","edit","track"],"visible_ids":["cnc","panel","laser","pallet"],"pricing":{"ranking":"price_asc","margin_pct":0,"lead_days":0,"rates":{}},"roles":{"customer":{"views":["catalog","editor","quotes","team","design","price","comments","order"],"fields":["price","quality","warehouse","days","detail","params","materials","title","template_id","material","offer_id","amount_minor","status","comments"],"permissions":["edit","offer","comment","pay","share","submit"],"limit":20,"projects":3}},"workflow":{"offers":"off"}};
window.SW24_OFFERS={"schema":"application.offers.v1","days":7,"max_participants":40,"carriers":["InPost","DPD","DHL","GLS","UPS","Poczta Polska","Transport własny"],"scenarios":{"shipment":{"title":"Wykonanie z wysyłką","scope":"Cena obejmuje wykonanie, materiały, opakowanie i dostawę na terenie Polski.","shipping":true,"proof":"customer_or_carrier"},"pickup":{"title":"Wykonanie z odbiorem osobistym","scope":"Cena obejmuje wykonanie i materiały. Klient odbierze gotowy produkt w warsztacie.","shipping":false,"proof":"customer"},"onsite":{"title":"Usługa na miejscu","scope":"Cena obejmuje usługę i materiały. Termin oraz miejsce uzgodnisz bezpośrednio z klientem.","shipping":false,"proof":"customer"},"shipment_confirmed":{"title":"Wysyłka z odbiorem potwierdzanym przez klienta","scope":"Cena obejmuje wykonanie, materiały i dostawę w Polsce. Wypłatę odblokuje wyłącznie potwierdzenie klienta.","shipping":true,"proof":"customer"}}};
(function(){
'use strict';
let stream=null,listener=null,record=null,serial=0;
function closeCamera(){
 serial++;stream?.getTracks().forEach(t=>t.stop());stream=null;
}
function stopVoice(){
 if(listener){const old=listener;listener=null;old.abort();}
 if(record){
  const r=record;record=null;clearTimeout(r.timer);r.stream?.getTracks().forEach(t=>t.stop());
  if(r.rec?.state==='recording')r.rec.stop();
 }
}
function stop(){closeCamera();stopVoice();window.speechSynthesis?.cancel();}
window.addEventListener('pagehide',stop);
function canvas(image,w,h,size=1800){
 const k=Math.min(1,size/Math.max(w,h)),c=document.createElement('canvas');
 c.width=Math.max(1,Math.round(k*w));c.height=Math.max(1,Math.round(k*h));
 const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.drawImage(image,0,0,c.width,c.height);
 return c;
}
async function decode(file){
 if(!file||!file.size||file.size>18*1024*1024)throw Error('Zdjęcie powinno mieć do 18 MB.');
 if(!/^image\/(png|jpeg|webp)$/.test(file.type)&&!(file.type===''&&/\.(jpe?g|png|webp)$/i.test(file.name)))throw Error('Wybierz zdjęcie JPG, PNG lub WebP.');
 const image=new Image(),url=URL.createObjectURL(file);
 try{
  image.src=url;await image.decode();
  if(image.naturalWidth*image.naturalHeight>50000000)throw Error();
  return canvas(image,image.naturalWidth,image.naturalHeight);
 }catch{throw Error('Nie udało się otworzyć zdjęcia. Wybierz mniejszy JPG, PNG lub WebP.');}
 finally{URL.revokeObjectURL(url);}
}
async function camera(video,facing,ready,fail){
 stop();const current=serial;
 let source;
 try{
  if(!navigator.mediaDevices?.getUserMedia||!window.isSecureContext)throw Error();
  source=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:facing},width:{ideal:1920},height:{ideal:1080}},audio:false});
  if(serial!==current||!video.isConnected){source.getTracks().forEach(t=>t.stop());return;}
  stream=source;video.srcObject=source;await video.play();
  if(current===serial&&video.isConnected)ready();
 }catch{
  if(current===serial){closeCamera();fail('Nie udało się włączyć aparatu. Użyj aparatu telefonu lub wybierz zdjęcie.');}
 }
}
function capture(video){
 if(!video.videoWidth)throw Error('Poczekaj na obraz z aparatu.');
 const photo=canvas(video,video.videoWidth,video.videoHeight);closeCamera();return photo;
}
function thumbnail(photo){
 const c=canvas(photo,photo.width,photo.height,768);
 for(const q of [.8,.65,.45,.32]){
  const uri=c.toDataURL('image/jpeg',q);if(uri.length<465000)return uri;
 }
 throw Error('Zdjęcie jest zbyt szczegółowe. Spróbuj z mniejszym zdjęciem.');
}
const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
function voiceType(config){
 if(config?.speech_pending)return null;
 if(config?.server_stt&&navigator.mediaDevices?.getUserMedia&&window.MediaRecorder?.isTypeSupported){
  const mime=['audio/webm','audio/ogg','audio/mp4'].find(f=>MediaRecorder.isTypeSupported(f));
  if(mime)return mime;
 }
 if(config?.server_stt&&config?.local_only)return null;
 return Recognition&&window.isSecureContext?'web':null;
}
async function listen(type,onText,info,done,api){
 if(record?.rec?.state==='recording'){record.rec.stop();return;}
 if(listener){listener.stop();return;}
 stop();const current=serial;
 const fail=()=>{if(current===serial){stopVoice();info('Brak dostępu do mikrofonu lub rozpoznawania mowy. Możesz wpisać polecenie.');done();}};
 if(type==='web'){
  try{
   const r=listener=new Recognition();r.lang='pl-PL';r.interimResults=false;r.continuous=false;
   r.onresult=e=>{if(listener===r)onText(e.results[0][0].transcript.slice(0,480));};
   r.onend=()=>{if(listener===r){listener=null;done();}};
   r.onerror=()=>{if(listener===r)fail();};r.start();info('Słucham…');
  }catch{fail();}return;
 }
 if(!type){fail();return;}
 try{
  const local=record={parts:[]};info('Oczekiwanie na mikrofon…');
  const mic=await navigator.mediaDevices.getUserMedia({audio:true});
  if(record!==local){mic.getTracks().forEach(t=>t.stop());return;}
  local.stream=mic;
  const r=local.rec=new MediaRecorder(mic,{mimeType:type,audioBitsPerSecond:64000});
  r.ondataavailable=e=>{if(e.data.size)local.parts.push(e.data);};
  r.onerror=fail;
  r.onstop=async()=>{
    mic.getTracks().forEach(t=>t.stop());if(record!==local)return;
    clearTimeout(local.timer);
    info('Rozpoznaję nagranie…');
    try{
     const data=new Blob(local.parts,{type});if(!data.size||data.size>2097152)throw Error();
     const audio=await new Promise((ok,no)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.onerror=no;reader.readAsDataURL(data);});
     if(record!==local)return;
     const r=await api('/api/transcribe',{audio});
     if(record===local){record=null;onText(r.text);done();}
    }catch{if(record===local)fail();}
  };
  r.start();info('Słucham przez maksymalnie 12 sekund…');
  local.timer=setTimeout(()=>{if(r.state==='recording')r.stop();},12000);
 }catch{fail();}
}
function speak(text,done){
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return;
 if(speechSynthesis.speaking){speechSynthesis.cancel();done();return;}
 const line=new SpeechSynthesisUtterance(text);line.lang='pl-PL';line.rate=.95;line.onend=line.onerror=done;
 speechSynthesis.speak(line);
}
window.Media17={stop,stopVoice,closeCamera,decode,camera,capture,thumbnail,voiceType,listen,speak};
})();

;
window.RULES22={"version":1,"intents":{"washer":["pralk","pralc","suszark","agd","lazien","washing"],"tv":["telewiz","tv","rtv","vesa","ekran"],"cabinet":["polk","regal","szaf","bibliot","mebl","komod"],"tyres":["wulkaniz","opon","kola","felg","zimowk"],"auto":["warsztat","serwis","samoch","olej","hamul","auto"],"cnc":["frez","cnc","wierc","otwor"],"print":["drukarn","wizytow","papier","ulot","drukowan","karty"],"hall":["hal","stanowis","maszyn","montazow","linia"],"freight":["kurier","transport","gabaryt","dostaw","przewoz"],"hotel":["hotel","pokoj","nocleg","gosc"],"shop":["dystryb","hurt","karton","sklep","dostawca"],"laser":["grawer","laser","tabliczk","grav"],"panel":["plyt","oklein","obrzez","blat","formatk"],"banner":["baner","banner","reklam"],"pallet":["palet","europal"]},"parameters":{"width":["szerokosc","szerokosci","szer","szeroka"],"height":["wysokosc","wysokosci","wys","wysoka"],"depth":["glebokosc","glebokosci","gleb","gleboka"],"diagonal":["przekatna","przekatnej"],"weight":["waga","wazy","masa"],"qty":["ilosc","liczba","sztuk","qty"],"shelves":["polki","polek"],"rim":["felga"],"washer_w":["szerokosc pralki","pralka"],"washer_h":["wysokosc pralki"],"washer_d":["glebokosc pralki"]},"sort":{"price_asc":["tan","tani","najtani","najtansz","oszczed","budzet"],"quality":["najlepsz","jakosc","premium"],"fastest":["najszyb","ekspres","piln","jutro","termin","szybk"]},"tools":[["mic","Mów","Podyktuj opis"],["camera","Aparat","Zrób zdjęcie"],["file","Plik","Dodaj zdjęcie lub plik"],["screen","Ekran","Pobierz jeden kadr ekranu"],["sound","Czytaj","Odczytaj wskazówkę"]],"walkthrough":[["Pomysł","Opisz, czego potrzebujesz","Zacznij od zdjęcia, tekstu lub głosu."],["Projekt","Dopasuj parametry","Przesuń suwak i sprawdź, czy elementy pasują."],["Wycena","Porównaj warianty","Wybierz cenę, termin lub jakość."],["Realizacja","Zaproś zespół i zamów","Obserwuj kolejne etapy realizacji."]],"routes":{"convert":["konwert","skonwert","konwers","zmien format","zmienic format","przekonwert"],"edit":["edytuj plik","edytowac plik"],"design":["3d","stl","obj"],"track":["gdzie jest zamowienie","sledz zamowienie","status zamowienia"],"buy":["kupic produkt","kup produkt","oferty sklepu"]},"appliance":{"washer_w":["szerokosc","szerokosci","szeroka"],"washer_h":["wysokosc","wysokosci","wysoka"],"washer_d":["glebokosc","glebokosci","gleboka"]}};

;
/* Offline simulator. Server prices are always recalculated in app22/engine.py. */
(() => {
  'use strict';
  const fail = msg => { throw new Error(msg); };
  const ops = {
    '+': (a,b) => a+b, '-': (a,b) => a-b, '*': (a,b) => a*b,
    '>': (a,b) => a>b, '>=': (a,b) => a>=b, '<=': (a,b) => a<=b,
    '==': (a,b) => a===b, and: (a,b) => a && b, or: (a,b) => a || b,
    floor: (a,b) => Math.floor(a/b), ceil: (a,b) => Math.ceil(a/b),
    min: Math.min, max: Math.max
  };
  function evaluate(expr, env) {
    const stack = [];
    for (const token of String(expr).split(/\s+/)) {
      if (Object.hasOwn(ops,token)) {
        const right = stack.pop();
        stack.push(ops[token](stack.pop(),right));
      } else if (token==='dup') {
        stack.push(stack[stack.length-1]);
      } else if (token==='if') {
        const no = stack.pop(), yes = stack.pop();
        stack.push(stack.pop() ? yes : no);
      } else if (/^\d+$/.test(token)) stack.push(Number(token));
      else if (Object.hasOwn(env,token)) stack.push(env[token]);
      else fail('Nieznane pole wzoru.');
    }
    if (stack.length!==1) fail('Niespójne wyrażenie katalogu.');
    return stack[0];
  }

  window.swTemplates = catalog => catalog.items.map(item => ({
    ...item, materials: item.materials.map(id => catalog.materials[id]), warehouses: catalog.warehouses
  }));

  const modes = [
    ['economy','Oszczędny','Standardowa realizacja',100,0,
      (a,b) => a.unit_minor-b.unit_minor || a.days-b.days || b.quality-a.quality],
    ['express','Ekspresowy','Pierwszeństwo w kolejce',118,0,
      (a,b) => a.days-b.days || a.unit_minor-b.unit_minor || b.quality-a.quality],
    ['premium','Rozszerzony','Dodatkowa kontrola i raport',126,5,
      (a,b) => b.quality-a.quality || a.unit_minor-b.unit_minor || a.days-b.days]
  ];
  function offersFor(t, mat, env, config) {
    const pricing = config.pricing || {}, rate = pricing.rates?.[t.id] || t;
    const usage = evaluate(t.usage,env), service = evaluate(t.service,env);
    const base = [
      ['Przygotowanie',rate.base_minor],
      ['Usługa ('+t.rate_unit+')',Math.ceil(service*rate.unit_minor/1000)],
      ...(t.extras||[]).map(([label,expr])=>[label,evaluate(expr,env)])
    ];
    const companies = config.warehouses?.length ?
      config.warehouses.filter(r => r.material===mat.id && (!r.templates?.length || r.templates.includes(t.id))) :
      t.warehouses.map(r => ({...r, unit_minor: Math.ceil(r.pct*mat.unit_minor/100)}));
    const available = companies.filter(row => row.stock*1000>=usage);
    if (!available.length) fail('Żaden z magazynów nie może zrealizować tego wariantu w podanej ilości.');
    const breakdown = {};
    const offers = modes.map(([id,title,detail,multiplier,extra,compare]) => {
      const row = [...available].sort(compare)[0];
      const costs = [...base,[mat.name,Math.ceil(usage*row.unit_minor/1000)]];
      let total = 0, subtotal = 0;
      const lines = [];
      for (const [label,v] of costs) {
        if (!v) continue;
        subtotal += v;
        const amount = Math.ceil(subtotal*multiplier/(100-(pricing.margin_pct||0)));
        lines.push({label,amount_minor:amount-total});
        total = amount;
      }
      if (!(1<=total && total<=9999999999)) fail('Kwota poza zakresem zlecenia. Poproś firmę o indywidualną wycenę.');
      breakdown[id] = lines;
      const days = (id==='express' ? Math.ceil(t.days/2) : t.days + (id==='premium' ? 1 : 0)) +
                   row.days + (pricing.lead_days || 0);
      return {id,title,amount_minor:total,days,quality:Math.min(100,row.quality+extra),warehouse:row.warehouse,detail};
    });
    const cheapest = (a,b) => a.amount_minor-b.amount_minor;
    if (pricing.ranking==='price_asc') offers.sort(cheapest);
    if (pricing.ranking==='quality') offers.sort((a,b) => b.quality-a.quality || cheapest(a,b));
    if (pricing.ranking==='fastest') offers.sort((a,b) => a.days-b.days || cheapest(a,b));
    return {offers,lines:breakdown[offers[0].id],consumption:{quantity:usage/1000,unit:mat.unit}};
  }

  window.swEstimate = (t, params={}, material=null, config={}) => {
    if (config.visible_ids?.length && !config.visible_ids.includes(t.id)) fail('Firma wyłączyła ten wzór.');
    if (!params || Array.isArray(params) || typeof params!=='object' ||
        Object.keys(params).some(k => !t.fields.some(f => f.key===k))) fail('Wzór nie obsługuje podanego parametru.');
    const values = {};
    for (const f of t.fields) {
      const v = Object.hasOwn(params,f.key) ? params[f.key] : f.value;
      if (!Number.isSafeInteger(v) || v<f.min || v>f.max || (v-f.min)%f.step)
        fail(f.label+' wymaga wartości od '+f.min+' do '+f.max+' '+f.unit+' z krokiem '+f.step+'.');
      values[f.key]=v;
    }
    const first = config.warehouses?.length && t.materials.find(m => config.warehouses.some(
      r => r.material===m.id && r.stock>0 && (!r.templates?.length || r.templates.includes(t.id))
    ));
    const mat = material===null ? (first || t.materials[0]) : t.materials.find(m=>m.id===material);
    if (!mat) fail('Wybrany wariant nie pasuje do tego wzoru.');
    const env = {...values};
    for (const [key,v] of Object.entries(mat)) if (Number.isSafeInteger(v)) env[key]=v;
    const calc = expr => evaluate(expr,env);
    const format = msg => msg.replace(/\{(\w+)\}/g, (_,name) => String(env[name]));
    for (const [key,expr] of t.variables||[]) env[key] = calc(expr);
    for (const [test,reason] of t.rules||[]) if (!calc(test)) fail(format(reason));
    const parts = [];
    env.area=0;
    for (const [label,n,a,b] of t.parts||[]) {
      const qty=values.qty*calc(n);
      if (!qty) continue;
      const width=calc(a), height=calc(b);
      const [x,y]=mat.format;
      if (!(width<=x && height<=y || !mat.directional && width<=y && height<=x))
        fail('Formatka przekracza rozmiar płyty przy wybranym kierunku wzoru.');
      parts.push({label,qty,width,height,thickness:mat.thickness});
      env.area += qty*width*height;
    }
    const reference = {};
    for (const [k,v] of Object.entries(t.reference||{})) reference[k]=k==='title'?v:env[v];
    return {template_id:t.id,title:t.title,params:values,material:mat.id,currency:'PLN',demo:true,
      stock_mode:config.warehouses?.length?'import':'demo', checks:t.notes.map(format), parts, reference,
      ...offersFor(t,mat,env,config)};
  };
})();

;
/* Parametric orthographic projection. Each model is built from parts in world coordinates. */
(() => {
'use strict';
const themes={washer:'#e7f2eb',tv:'#f5ecde',cabinet:'#ebeff7',auto:'#f6ebe6',tyres:'#e9eef1',hall:'#e4f0ef',print:'#f2eafb',laser:'#fbefda',cnc:'#e9ebfa',hotel:'#f9eddf',freight:'#f6ece5',shop:'#e7f4e3'};
function draw(t,p={},material,angle=.39,stage=3,measures=false){
 const id=t.id, kind=t.kind, u=Math.sin(angle),v=Math.cos(angle), f=x=>Number(x.toFixed(2)), shapes=[];
 const project=(x,y,z)=>[f(170+(x*v+z*u)*1.02),f(180-y*.97+(.32*z*v-.32*x*u)-Math.max(0,Math.abs(u)-.6)*8)];
 const color=(s,n)=>'#'+s.slice(1).match(/../g).map(a=>Math.min(255,Math.max(0,Math.round(parseInt(a,16)*n))).toString(16).padStart(2,'0')).join('');
 const poly=(ps,fill,attr='')=>shapes.push('<polygon points="'+ps.map(a=>project(...a)).join(' ')+'" fill="'+fill+'" '+attr+'/>');
 const line=(a,b,c='#437e67',w=1,attr='')=>shapes.push('<polyline points="'+[a,b].map(x=>project(...x)).join(' ')+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" '+attr+'/>');
 const box=(x,y,z,w,h,d,c,attr='')=>{
  let r=x+w,a=y+h,b=z+d,side=u<0?r:x;
  shapes.push('<g '+attr+'>');
  poly([[side,y,z],[side,a,z],[side,a,b],[side,y,b]],color(c,.76));
  poly([[x,y,b],[r,y,b],[r,a,b],[x,a,b]],c);
  poly([[x,a,z],[r,a,z],[r,a,b],[x,a,b]],color(c,1.105));
  shapes.push('</g>');
 };
 const oval=(x,y,z,rx,ry,c,attr='')=>{let [a,b]=project(x,y,z);shapes.push('<ellipse cx="'+a+'" cy="'+b+'" rx="'+f(rx*v)+'" ry="'+ry+'" fill="'+c+'" transform="matrix(1 '+f(-.32*u/v)+' 0 1 0 '+f(.32*u/v*a)+')" '+attr+'/>');};
 const wood=/^#[0-9a-f]{6}$/i.test(material?.color)?material.color:'#cf9c64',ink='#213846',dark='#416658',cream='#fffaf1',steel='#8eaaa8',mint='#209166',white='#eff5f5',gold='#e4ac65';
 let w=132,h=142,d=70;
 const across=(q,l,r)=>Math.max(l,Math.min(r,q));
 const pct=(k,l=0.86,r=1.19)=>across((p[k]||1)/(t.fields?.find(a=>a.key===k)?.value||p[k]||1),l,r);
 if(['washer','cabinet','tv'].includes(kind)){
  w=(kind==='washer'?107:kind==='tv'?178:130)*pct('width');h=(kind==='tv'?46:kind==='washer'?142:156)*pct('height',.73,1.1);d=(kind==='washer'?73:52)*pct('depth');
  let l=-w/2;d=Math.round(d);
  // Project rear face, far upright, contents, front edge, near upright.
  // Never paint a full depth panel on top of a front-facing appliance.
  const frame=stage>=1||kind==='cabinet',far=u<0?l:w/2-5,near=u<0?w/2-5:l;
  if(frame&&kind!=='washer')box(l,2,-d/2,w,h-3,4,color(wood,.63));
  if(frame)box(far,0,-d/2,5,h,d,wood,'data-plane="far"');
  if(kind==='washer'){
   let fw=w-17,fh=h*.91,z=d/2+1;
   box(-fw/2,1,6-d/2,fw,fh,d-5,white,'data-plane="appliance"');
   box(l+13,fh-15,z,fw-6,13,1,'#e0e6e9');
   box(l+17,fh-10,z+1,19,3,1,steel);
   box(12,fh-12,z+1,21,7,1,ink);box(15,fh-10,z+2,9,2,1,'#72d9bd');
   oval(0,fh-8,z+1,5,5,'#8ba29c');
   let cy=fh*.45,r=Math.min(fh*.31,fw*.38);
   for(const [q,c] of [[1.05,'#c7d4d8'],[.99,'#fcfefe'],[.86,ink],[.7,'#527383'],[.54,'#314e5b']])oval(0,cy,z+1,r*q,r*q,c);
   oval(-.26*r,cy+.31*r,z+2,r*.18,r*.24,'#92b4bd','opacity=".6"');
   box(l+15,6,z,fw-10,1.2,1,'#ccd5d7');
  }else if(stage>=1||kind==='cabinet'){
   if(kind==='tv'){
    box(l+5,6,-d/2+3,w-10,h-11,d-4,color(wood,.58));
    for(let i=0;i<3;i++){let b=l+5+i*(w-10)/3;
     if(i!==1||stage>=2)box(b,6,d/2-3,(w-10)/3-1,h-12,4,wood);
     else box(b,h/2,-d/2,(w-10)/3,3,d,wood);
    }
   }else{
    let shelves=Math.min(p.shelves??4,9),sh=(h-7)/(shelves+1);
    for(let i=0;i<=shelves;i++){
      box(l+5,i*sh+1,4-d/2,w-10,4,d-4,wood,'data-shelf="'+i+'"');
      if(stage>=2&&sh>13){
       if(i%2===0){for(let j=0;j<5;j++)box(l+12+7*j,i*sh+5,-2,6,sh*(.5+j%3*.08),d*.37,[mint,cream,ink,gold,'#947c73'][j]);}
       if(i%2===1||!i){box(w/2-43,i*sh+5,-d*.24,31,sh*.48,d*.56,i%2?steel:cream);box(w/2-32,i*sh+5+sh*.29,d*.32,9,1.8,1,ink);}
      }
    }
   }
   box(l,0,d/2-1,w,5,1,wood);
  }
  if(frame){
   box(near,0,-d/2,5,h,d,wood,'data-plane="near"');
   box(l-1,h-4,-d/2,w+2,6,d+2,wood);
   if(kind==='washer'&&stage===3){box(-42,h+2,-7,32,8,21,cream);box(-42,h+10,-7,31,6,20,steel);}
  }
  if(kind==='tv'){
   const tw=Math.min(198,w*.88*pct('diagonal')),th=tw*.56;
   box(-22,h,-10,44,3,14,ink);box(-5,h,-7,10,14,7,ink);
   box(-tw/2,h+12,-11,tw,th,5,ink);
   let a=tw/2-3,b=h+15;
   poly([[-a,b,-5],[a,b,-5],[a,b+th-6,-5],[-a,b+th-6,-5]],'#9fc8b3');
   oval(26,b+th*.65,-4,12,12,'#ffecb2');
   poly([[-a,b,-4],[a,b,-4],[a,b+th*.41,-4],[0,b+th*.08,-4],[-a,b+th*.56,-4]],'#52887c');
   poly([[-a,b,-3],[a,b,-3],[a,b+th*.13,-3],[a*.54,b+th*.35,-3],[0,b+th*.1,-3],[-a*.66,b+th*.28,-3]],'#255f59');
  }
 } else if(kind==='auto'||kind==='tyres'){
   if(kind==='auto'){
    w=180;h=96;
    box(-86,23,-25,176,39,66,'#458776');box(-54,62,-21,103,34,57,'#498e77');
    for(let x of [-49,1])box(x,65,37,44,26,2,ink);
    box(-84,41,38,12,10,4,'#ffe7a0');box(80,40,38,10,13,4,'#d25f40');
    box(-91,20,-21,186,7,64,ink);
   }else{w=180;h=120;}
   let wheels=kind==='auto'?[[-52,22,44,23],[55,22,44,23]]:[[-37,45,7,45],[55,42,36,43]];
   wheels.forEach(([x,y,z,r])=>{
    for(let i=0;i<=12;i++)oval(x,y,z-(12-i)*2,r,r,i%3?ink:'#425769');
    for(let [k,c] of [[.67,'#738a94'],[.55,'#c9d6d5'],[.42,'#667d87'],[.16,white]])oval(x,y,z+1,r*k,r*k,c);
    for(let a=0;a<6;a++)line([x,y,z+2],[x+Math.cos(a*1.047)*r/2,y+Math.sin(a*1.047)*r/2,z+2],'#c9d6d5',r*.09);
   });
   if(stage>0&&kind==='tyres')box(-60,98,-12,51,3,3,mint);
 }else if(kind==='hall'){
  w=206;h=112;d=110;
  box(-105,0,-68,210,6,132,'#aec6c5');box(-105,6,-68,210,78,3,'#cfdfdc');
  for(let i=-1;i<2;i++){box(60*i-20,44,-64,40,28,2,'#83adc0');box(60*i-1,44,-62,2,28,2,white);}
  for(let i=-1;i<2;i++)box(68*i-2,6,-65,4,h,4,dark);
  if(stage>0)for(let i=0;i<Math.min(p.qty||6,6);i++){let a=-91+(i%3)*66,z=i<3?-46:19;
    box(a,6,z,40,23,26,steel);box(a,29,z,42,5,29,wood);
    box(a+6,34,z+4,20,14,12,ink);box(a+7,36,z+16,16,10,1,'#87cfba');
  }
  box(-103,110,-68,206,6,6,dark);
 }else if(['freight','shop'].includes(kind)){
  w=176;h=103;
  if(id==='pallet'||kind==='shop'){
    box(-79,2,-45,162,10,91,'#b28253');
    for(let i=0;i<Math.min(stage+1,3);i++)for(let j=-1;j<2;j++){
      box(j*50-24,12+i*36,-39,47,34,78,i%2?gold:'#d5a674');box(j*50-4,12+i*36,-39,8,34.3,78.4,cream);
    }
  }else{
   box(-93,15,-26,178,14,61,ink);box(-92,28,-26,56,52,61,mint);box(-88,55,35,46,22,1,ink);
   box(-33,28,-29,126,76,67,stage>1?white:gold);box(-17,58,39,85,11,1,mint);
   for(let x of [-66,56]){oval(x,20,38,19,19,ink);oval(x,20,39,10,10,steel)}
  }
 }else if(kind==='hotel'){
   w=160;h=95;box(-84,5,-58,168,96,7,wood);box(-80,0,-52,160,20,112,wood);box(-81,18,-54,162,21,116,white);
   for(let i of [-65,5])box(i,39,-42,60,10,33,cream);
   if(stage>0){box(-83,33,-7,166,10,70,'#7fa999');box(-84,31,31,168,15,32,'#559181');}
   if(stage>1)box(45,102,-56,22,15,10,cream);
 }else if(kind==='print'&&id!=='banner'){
   w=148;h=97;
   for(let i=0;i<4;i++){let x=-64+i*3;box(x,i*4,-36,116,3,95,cream);}
   box(-67,14,-30,112,4,91,'#acd5cb');
   if(stage>=1){
     box(-21,16,6,104,89,4,cream);oval(29,70,11,21,21,mint);
     box(-10,30,11,83,5,1,ink);box(-10,39,11,53,3,1,steel);
   }
   if(stage>=2){box(-98,16,-14,68,96,5,ink);oval(-65,75,-8,17,17,gold);box(-88,35,-8,48,5,1,cream);}
 }else{
   w=177;h=120;
   box(-90,6,-15,180,118,20,wood);
   if(id==='panel')for(let i=0;i<4;i++){box(-85+i*5,6,7+i*5,113,80-i*10,4,[cream,steel,gold,ink][i]);}
   else if(id==='banner'||kind==='laser'){
     if(stage>0){oval(-36,70,6,27,27,mint);oval(-29,76,7,13,13,'#ffe1a3');}
     if(stage>1)for(let i=0;i<4;i++)box(4,42+i*14,6,58-i%2*13,6,2,ink);
   }else for(let i=0;i<Math.min(p.holes||8,(stage+1)*4);i++)oval(-63+i%4*42,98-Math.floor(i/4)*24,6,6,6,ink);
 }
 if(measures||stage===0){
   const b=w/2+13;
   for(let y of [0,h])line([b-5,y,d/2],[b+5,y,d/2]);
   line([b,0,d/2],[b,h,d/2],'#437e67',1.3,'stroke-dasharray="3 3"');
   line([-w/2,-9,d/2],[w/2,-9,d/2],'#437e67',1.3,'stroke-dasharray="3 3"');
 }
 return '<svg class="object22" viewBox="0 -22 340 262" aria-hidden="true"><ellipse cx="169" cy="188" rx="98" ry="17" fill="#284837" opacity=".09"/><g stroke-linejoin="round" stroke="#1b3833" stroke-opacity=".13" stroke-width=".58">'+shapes.join('')+'</g></svg>';
}
window.View22={draw,theme:t=>themes[t.kind]||'#e4f1ed'};
})();

;
window.SW23_SERVICES={"schema":"application.services.v1","timezone":"Europe/Warsaw","providers":{"electric":{"trade":"Elektryk","name":"Obwód 01","weekdays":[1,2,3,4,5,6],"windows":[["08:00","12:00"],["12:30","16:00"]]},"internet":{"trade":"Instalator internetu","name":"Sieć 02","weekdays":[1,2,3,4,5,6],"windows":[["09:00","12:30"],["13:00","17:00"]]},"av":{"trade":"Monter TV","name":"Ekran 03","weekdays":[1,2,3,4,5,6],"windows":[["09:00","18:00"]]},"plumbing":{"trade":"Hydraulik","name":"Zawór 04","weekdays":[1,2,3,4,5,6],"windows":[["08:00","11:30"],["12:00","16:30"]]},"gas":{"trade":"Gazownik","name":"Płomień 05","weekdays":[1,2,3,4,5],"windows":[["09:30","15:00"]]},"kitchen":{"trade":"Monter kuchni","name":"Blat 06","weekdays":[1,2,3,4,5,6],"windows":[["10:00","18:00"]]},"appliances":{"trade":"Instalator AGD","name":"Przyłącze 07","weekdays":[1,2,3,4,5,6],"windows":[["09:00","17:30"]]}},"scenarios":{"tv":{"title":"TV i internet","tasks":[{"provider":"electric","title":"Sprawdzenie zasilania i gniazd","minutes":45,"after":[],"service_minor":13500,"goods_minor":3500},{"provider":"internet","title":"Uruchomienie łącza i konfiguracja routera","minutes":60,"after":["electric"],"service_minor":14900,"goods_minor":2000},{"provider":"av","title":"Montaż telewizora i test połączenia","minutes":75,"after":["internet"],"service_minor":16900,"goods_minor":5000,"included_in":"tv"}]},"kitchen":{"title":"Kuchnia z gazem","tasks":[{"provider":"plumbing","title":"Sprawdzenie przyłączy wody i odpływu","minutes":60,"after":[],"service_minor":18000,"goods_minor":4800},{"provider":"electric","title":"Sprawdzenie obwodów AGD","minutes":45,"after":[],"service_minor":14500,"goods_minor":2500},{"provider":"gas","title":"Kontrola instalacji przez specjalistę z uprawnieniami","minutes":60,"after":["electric","plumbing"],"service_minor":24000,"goods_minor":0},{"provider":"kitchen","title":"Montaż blatu i zabudowy","minutes":150,"after":["gas"],"service_minor":46000,"goods_minor":7200}]},"induction":{"title":"Kuchnia bez gazu","tasks":[{"provider":"plumbing","title":"Sprawdzenie przyłączy wody i odpływu","minutes":60,"after":[],"service_minor":18000,"goods_minor":4800},{"provider":"electric","title":"Kontrola zasilania płyty indukcyjnej","minutes":60,"after":[],"service_minor":17500,"goods_minor":3000},{"provider":"kitchen","title":"Montaż blatu i zabudowy","minutes":150,"after":["electric","plumbing"],"service_minor":46000,"goods_minor":7200}]},"washer":{"title":"Pralnia i AGD","tasks":[{"provider":"plumbing","title":"Przygotowanie przyłączy pralki","minutes":60,"after":[],"service_minor":16000,"goods_minor":3000},{"provider":"electric","title":"Sprawdzenie gniazda","minutes":45,"after":[],"service_minor":11000,"goods_minor":0},{"provider":"appliances","title":"Ustawienie i podłączenie pralki","minutes":45,"after":["plumbing","electric"],"service_minor":12000,"goods_minor":1700}]}}};
window.SW23_CASES=[{"case":"kitchen","name":"Stolarnia · Poznań","type":"Kuchnie na wymiar","connector":"sqlite","steps":["survey","design","stock","quote","reserve","produce","install","close"],"exchange":["svgdoc","dxf","xlsx"],"ids":["washer","cabinet","cnc"],"modules":["both","design","track"],"ranking":"quality","note":"Płyty i okucia z kopii magazynu. Po pomiarze koordynator umawia instalatorów i montaż."},{"case":"media","name":"Instalator RTV · Łódź","type":"Telewizja i internet","connector":"api","steps":["survey","stock","quote","reserve","install","close"],"exchange":["svgdoc","json","pdf"],"ids":["tv","shop"],"modules":["both","buy","track"],"ranking":"fastest","note":"Rezerwacja elektryka, technika sieci i montera. Osobne rozliczenie wizyt."},{"case":"hotel","name":"Hotel · Gdańsk","type":"Wyposażenie apartamentów","connector":"folder","steps":["survey","design","quote","reserve","deliver","install","close"],"exchange":["svgdoc","xlsx","pdf"],"ids":["hotel","cabinet","tv","freight"],"modules":["design","buy","both","track"],"ranking":"price_asc","note":"Zespół zakupów aktualizuje arkusz w folderze synchronizowanym przez firmę. Recepcja uzgadnia terminy."},{"case":"factory","name":"Zakład CNC · Katowice","type":"Produkcja krótkoseryjna","connector":"sqlite","steps":["design","stock","quote","produce","deliver","close"],"exchange":["svgdoc","dxf","stl","csv"],"ids":["cnc","panel","laser","pallet"],"modules":["design","convert","edit","track"],"ranking":"quality","note":"Technolog przekazuje geometrię DXF lub STL. Planista potwierdza materiał i termin."},{"case":"service","name":"Warsztat · Wrocław","type":"Serwis i opony","connector":"excel","steps":["stock","quote","reserve","close"],"exchange":["svgdoc","xlsx","csv"],"ids":["auto","tyres"],"modules":["buy","both","track"],"ranking":"fastest","note":"Eksport części do Excela i akceptacja kosztów przez klienta. Grafik warsztatu wymaga własnego scenariusza ekip."}];

;
//---------------------------------------------------------------------
//
// QR Code Generator for JavaScript
//
// Copyright (c) 2009 Kazuhiko Arase
//
// URL: http://www.d-project.com/
//
// Licensed under the MIT license:
//  http://www.opensource.org/licenses/mit-license.php
//
// The word 'QR Code' is registered trademark of
// DENSO WAVE INCORPORATED
//  http://www.denso-wave.com/qrcode/faqpatent-e.html
//
//---------------------------------------------------------------------

var qrcode = function() {

  //---------------------------------------------------------------------
  // qrcode
  //---------------------------------------------------------------------

  /**
   * qrcode
   * @param typeNumber 1 to 40
   * @param errorCorrectionLevel 'L','M','Q','H'
   */
  var qrcode = function(typeNumber, errorCorrectionLevel) {

    var PAD0 = 0xEC;
    var PAD1 = 0x11;

    var _typeNumber = typeNumber;
    var _errorCorrectionLevel = QRErrorCorrectionLevel[errorCorrectionLevel];
    var _modules = null;
    var _moduleCount = 0;
    var _dataCache = null;
    var _dataList = [];

    var _this = {};

    var makeImpl = function(test, maskPattern) {

      _moduleCount = _typeNumber * 4 + 17;
      _modules = function(moduleCount) {
        var modules = new Array(moduleCount);
        for (var row = 0; row < moduleCount; row += 1) {
          modules[row] = new Array(moduleCount);
          for (var col = 0; col < moduleCount; col += 1) {
            modules[row][col] = null;
          }
        }
        return modules;
      }(_moduleCount);

      setupPositionProbePattern(0, 0);
      setupPositionProbePattern(_moduleCount - 7, 0);
      setupPositionProbePattern(0, _moduleCount - 7);
      setupPositionAdjustPattern();
      setupTimingPattern();
      setupTypeInfo(test, maskPattern);

      if (_typeNumber >= 7) {
        setupTypeNumber(test);
      }

      if (_dataCache == null) {
        _dataCache = createData(_typeNumber, _errorCorrectionLevel, _dataList);
      }

      mapData(_dataCache, maskPattern);
    };

    var setupPositionProbePattern = function(row, col) {

      for (var r = -1; r <= 7; r += 1) {

        if (row + r <= -1 || _moduleCount <= row + r) continue;

        for (var c = -1; c <= 7; c += 1) {

          if (col + c <= -1 || _moduleCount <= col + c) continue;

          if ( (0 <= r && r <= 6 && (c == 0 || c == 6) )
              || (0 <= c && c <= 6 && (r == 0 || r == 6) )
              || (2 <= r && r <= 4 && 2 <= c && c <= 4) ) {
            _modules[row + r][col + c] = true;
          } else {
            _modules[row + r][col + c] = false;
          }
        }
      }
    };

    var getBestMaskPattern = function() {

      var minLostPoint = 0;
      var pattern = 0;

      for (var i = 0; i < 8; i += 1) {

        makeImpl(true, i);

        var lostPoint = QRUtil.getLostPoint(_this);

        if (i == 0 || minLostPoint > lostPoint) {
          minLostPoint = lostPoint;
          pattern = i;
        }
      }

      return pattern;
    };

    var setupTimingPattern = function() {

      for (var r = 8; r < _moduleCount - 8; r += 1) {
        if (_modules[r][6] != null) {
          continue;
        }
        _modules[r][6] = (r % 2 == 0);
      }

      for (var c = 8; c < _moduleCount - 8; c += 1) {
        if (_modules[6][c] != null) {
          continue;
        }
        _modules[6][c] = (c % 2 == 0);
      }
    };

    var setupPositionAdjustPattern = function() {

      var pos = QRUtil.getPatternPosition(_typeNumber);

      for (var i = 0; i < pos.length; i += 1) {

        for (var j = 0; j < pos.length; j += 1) {

          var row = pos[i];
          var col = pos[j];

          if (_modules[row][col] != null) {
            continue;
          }

          for (var r = -2; r <= 2; r += 1) {

            for (var c = -2; c <= 2; c += 1) {

              if (r == -2 || r == 2 || c == -2 || c == 2
                  || (r == 0 && c == 0) ) {
                _modules[row + r][col + c] = true;
              } else {
                _modules[row + r][col + c] = false;
              }
            }
          }
        }
      }
    };

    var setupTypeNumber = function(test) {

      var bits = QRUtil.getBCHTypeNumber(_typeNumber);

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[Math.floor(i / 3)][i % 3 + _moduleCount - 8 - 3] = mod;
      }

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[i % 3 + _moduleCount - 8 - 3][Math.floor(i / 3)] = mod;
      }
    };

    var setupTypeInfo = function(test, maskPattern) {

      var data = (_errorCorrectionLevel << 3) | maskPattern;
      var bits = QRUtil.getBCHTypeInfo(data);

      // vertical
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 6) {
          _modules[i][8] = mod;
        } else if (i < 8) {
          _modules[i + 1][8] = mod;
        } else {
          _modules[_moduleCount - 15 + i][8] = mod;
        }
      }

      // horizontal
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 8) {
          _modules[8][_moduleCount - i - 1] = mod;
        } else if (i < 9) {
          _modules[8][15 - i - 1 + 1] = mod;
        } else {
          _modules[8][15 - i - 1] = mod;
        }
      }

      // fixed module
      _modules[_moduleCount - 8][8] = (!test);
    };

    var mapData = function(data, maskPattern) {

      var inc = -1;
      var row = _moduleCount - 1;
      var bitIndex = 7;
      var byteIndex = 0;
      var maskFunc = QRUtil.getMaskFunction(maskPattern);

      for (var col = _moduleCount - 1; col > 0; col -= 2) {

        if (col == 6) col -= 1;

        while (true) {

          for (var c = 0; c < 2; c += 1) {

            if (_modules[row][col - c] == null) {

              var dark = false;

              if (byteIndex < data.length) {
                dark = ( ( (data[byteIndex] >>> bitIndex) & 1) == 1);
              }

              var mask = maskFunc(row, col - c);

              if (mask) {
                dark = !dark;
              }

              _modules[row][col - c] = dark;
              bitIndex -= 1;

              if (bitIndex == -1) {
                byteIndex += 1;
                bitIndex = 7;
              }
            }
          }

          row += inc;

          if (row < 0 || _moduleCount <= row) {
            row -= inc;
            inc = -inc;
            break;
          }
        }
      }
    };

    var createBytes = function(buffer, rsBlocks) {

      var offset = 0;

      var maxDcCount = 0;
      var maxEcCount = 0;

      var dcdata = new Array(rsBlocks.length);
      var ecdata = new Array(rsBlocks.length);

      for (var r = 0; r < rsBlocks.length; r += 1) {

        var dcCount = rsBlocks[r].dataCount;
        var ecCount = rsBlocks[r].totalCount - dcCount;

        maxDcCount = Math.max(maxDcCount, dcCount);
        maxEcCount = Math.max(maxEcCount, ecCount);

        dcdata[r] = new Array(dcCount);

        for (var i = 0; i < dcdata[r].length; i += 1) {
          dcdata[r][i] = 0xff & buffer.getBuffer()[i + offset];
        }
        offset += dcCount;

        var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
        var rawPoly = qrPolynomial(dcdata[r], rsPoly.getLength() - 1);

        var modPoly = rawPoly.mod(rsPoly);
        ecdata[r] = new Array(rsPoly.getLength() - 1);
        for (var i = 0; i < ecdata[r].length; i += 1) {
          var modIndex = i + modPoly.getLength() - ecdata[r].length;
          ecdata[r][i] = (modIndex >= 0)? modPoly.getAt(modIndex) : 0;
        }
      }

      var totalCodeCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalCodeCount += rsBlocks[i].totalCount;
      }

      var data = new Array(totalCodeCount);
      var index = 0;

      for (var i = 0; i < maxDcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < dcdata[r].length) {
            data[index] = dcdata[r][i];
            index += 1;
          }
        }
      }

      for (var i = 0; i < maxEcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < ecdata[r].length) {
            data[index] = ecdata[r][i];
            index += 1;
          }
        }
      }

      return data;
    };

    var createData = function(typeNumber, errorCorrectionLevel, dataList) {

      var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectionLevel);

      var buffer = qrBitBuffer();

      for (var i = 0; i < dataList.length; i += 1) {
        var data = dataList[i];
        buffer.put(data.getMode(), 4);
        buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
        data.write(buffer);
      }

      // calc num max data.
      var totalDataCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalDataCount += rsBlocks[i].dataCount;
      }

      if (buffer.getLengthInBits() > totalDataCount * 8) {
        throw 'code length overflow. ('
          + buffer.getLengthInBits()
          + '>'
          + totalDataCount * 8
          + ')';
      }

      // end code
      if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
        buffer.put(0, 4);
      }

      // padding
      while (buffer.getLengthInBits() % 8 != 0) {
        buffer.putBit(false);
      }

      // padding
      while (true) {

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD0, 8);

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD1, 8);
      }

      return createBytes(buffer, rsBlocks);
    };

    _this.addData = function(data, mode) {

      mode = mode || 'Byte';

      var newData = null;

      switch(mode) {
      case 'Numeric' :
        newData = qrNumber(data);
        break;
      case 'Alphanumeric' :
        newData = qrAlphaNum(data);
        break;
      case 'Byte' :
        newData = qr8BitByte(data);
        break;
      case 'Kanji' :
        newData = qrKanji(data);
        break;
      default :
        throw 'mode:' + mode;
      }

      _dataList.push(newData);
      _dataCache = null;
    };

    _this.isDark = function(row, col) {
      if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) {
        throw row + ',' + col;
      }
      return _modules[row][col];
    };

    _this.getModuleCount = function() {
      return _moduleCount;
    };

    _this.make = function() {
      if (_typeNumber < 1) {
        var typeNumber = 1;

        for (; typeNumber < 40; typeNumber++) {
          var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, _errorCorrectionLevel);
          var buffer = qrBitBuffer();

          for (var i = 0; i < _dataList.length; i++) {
            var data = _dataList[i];
            buffer.put(data.getMode(), 4);
            buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
            data.write(buffer);
          }

          var totalDataCount = 0;
          for (var i = 0; i < rsBlocks.length; i++) {
            totalDataCount += rsBlocks[i].dataCount;
          }

          if (buffer.getLengthInBits() <= totalDataCount * 8) {
            break;
          }
        }

        _typeNumber = typeNumber;
      }

      makeImpl(false, getBestMaskPattern() );
    };

    _this.createTableTag = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var qrHtml = '';

      qrHtml += '<table style="';
      qrHtml += ' border-width: 0px; border-style: none;';
      qrHtml += ' border-collapse: collapse;';
      qrHtml += ' padding: 0px; margin: ' + margin + 'px;';
      qrHtml += '">';
      qrHtml += '<tbody>';

      for (var r = 0; r < _this.getModuleCount(); r += 1) {

        qrHtml += '<tr>';

        for (var c = 0; c < _this.getModuleCount(); c += 1) {
          qrHtml += '<td style="';
          qrHtml += ' border-width: 0px; border-style: none;';
          qrHtml += ' border-collapse: collapse;';
          qrHtml += ' padding: 0px; margin: 0px;';
          qrHtml += ' width: ' + cellSize + 'px;';
          qrHtml += ' height: ' + cellSize + 'px;';
          qrHtml += ' background-color: ';
          qrHtml += _this.isDark(r, c)? '#000000' : '#ffffff';
          qrHtml += ';';
          qrHtml += '"/>';
        }

        qrHtml += '</tr>';
      }

      qrHtml += '</tbody>';
      qrHtml += '</table>';

      return qrHtml;
    };

    _this.createSvgTag = function(cellSize, margin, alt, title) {

      var opts = {};
      if (typeof arguments[0] == 'object') {
        // Called by options.
        opts = arguments[0];
        // overwrite cellSize and margin.
        cellSize = opts.cellSize;
        margin = opts.margin;
        alt = opts.alt;
        title = opts.title;
      }

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      // Compose alt property surrogate
      alt = (typeof alt === 'string') ? {text: alt} : alt || {};
      alt.text = alt.text || null;
      alt.id = (alt.text) ? alt.id || 'qrcode-description' : null;

      // Compose title property surrogate
      title = (typeof title === 'string') ? {text: title} : title || {};
      title.text = title.text || null;
      title.id = (title.text) ? title.id || 'qrcode-title' : null;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var c, mc, r, mr, qrSvg='', rect;

      rect = 'l' + cellSize + ',0 0,' + cellSize +
        ' -' + cellSize + ',0 0,-' + cellSize + 'z ';

      qrSvg += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"';
      qrSvg += !opts.scalable ? ' width="' + size + 'px" height="' + size + 'px"' : '';
      qrSvg += ' viewBox="0 0 ' + size + ' ' + size + '" ';
      qrSvg += ' preserveAspectRatio="xMinYMin meet"';
      qrSvg += (title.text || alt.text) ? ' role="img" aria-labelledby="' +
          escapeXml([title.id, alt.id].join(' ').trim() ) + '"' : '';
      qrSvg += '>';
      qrSvg += (title.text) ? '<title id="' + escapeXml(title.id) + '">' +
          escapeXml(title.text) + '</title>' : '';
      qrSvg += (alt.text) ? '<description id="' + escapeXml(alt.id) + '">' +
          escapeXml(alt.text) + '</description>' : '';
      qrSvg += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>';
      qrSvg += '<path d="';

      for (r = 0; r < _this.getModuleCount(); r += 1) {
        mr = r * cellSize + margin;
        for (c = 0; c < _this.getModuleCount(); c += 1) {
          if (_this.isDark(r, c) ) {
            mc = c*cellSize+margin;
            qrSvg += 'M' + mc + ',' + mr + rect;
          }
        }
      }

      qrSvg += '" stroke="transparent" fill="black"/>';
      qrSvg += '</svg>';

      return qrSvg;
    };

    _this.createDataURL = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      return createDataURL(size, size, function(x, y) {
        if (min <= x && x < max && min <= y && y < max) {
          var c = Math.floor( (x - min) / cellSize);
          var r = Math.floor( (y - min) / cellSize);
          return _this.isDark(r, c)? 0 : 1;
        } else {
          return 1;
        }
      } );
    };

    _this.createImgTag = function(cellSize, margin, alt) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;

      var img = '';
      img += '<img';
      img += '\u0020src="';
      img += _this.createDataURL(cellSize, margin);
      img += '"';
      img += '\u0020width="';
      img += size;
      img += '"';
      img += '\u0020height="';
      img += size;
      img += '"';
      if (alt) {
        img += '\u0020alt="';
        img += escapeXml(alt);
        img += '"';
      }
      img += '/>';

      return img;
    };

    var escapeXml = function(s) {
      var escaped = '';
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charAt(i);
        switch(c) {
        case '<': escaped += '&lt;'; break;
        case '>': escaped += '&gt;'; break;
        case '&': escaped += '&amp;'; break;
        case '"': escaped += '&quot;'; break;
        default : escaped += c; break;
        }
      }
      return escaped;
    };

    var _createHalfASCII = function(margin) {
      var cellSize = 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r1, r2, p;

      var blocks = {
        '██': '█',
        '█ ': '▀',
        ' █': '▄',
        '  ': ' '
      };

      var blocksLastLineNoMargin = {
        '██': '▀',
        '█ ': '▀',
        ' █': ' ',
        '  ': ' '
      };

      var ascii = '';
      for (y = 0; y < size; y += 2) {
        r1 = Math.floor((y - min) / cellSize);
        r2 = Math.floor((y + 1 - min) / cellSize);
        for (x = 0; x < size; x += 1) {
          p = '█';

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r1, Math.floor((x - min) / cellSize))) {
            p = ' ';
          }

          if (min <= x && x < max && min <= y+1 && y+1 < max && _this.isDark(r2, Math.floor((x - min) / cellSize))) {
            p += ' ';
          }
          else {
            p += '█';
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          ascii += (margin < 1 && y+1 >= max) ? blocksLastLineNoMargin[p] : blocks[p];
        }

        ascii += '\n';
      }

      if (size % 2 && margin > 0) {
        return ascii.substring(0, ascii.length - size - 1) + Array(size+1).join('▀');
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.createASCII = function(cellSize, margin) {
      cellSize = cellSize || 1;

      if (cellSize < 2) {
        return _createHalfASCII(margin);
      }

      cellSize -= 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r, p;

      var white = Array(cellSize+1).join('██');
      var black = Array(cellSize+1).join('  ');

      var ascii = '';
      var line = '';
      for (y = 0; y < size; y += 1) {
        r = Math.floor( (y - min) / cellSize);
        line = '';
        for (x = 0; x < size; x += 1) {
          p = 1;

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r, Math.floor((x - min) / cellSize))) {
            p = 0;
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          line += p ? white : black;
        }

        for (r = 0; r < cellSize; r += 1) {
          ascii += line + '\n';
        }
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.renderTo2dContext = function(context, cellSize) {
      cellSize = cellSize || 2;
      var length = _this.getModuleCount();
      for (var row = 0; row < length; row++) {
        for (var col = 0; col < length; col++) {
          context.fillStyle = _this.isDark(row, col) ? 'black' : 'white';
          context.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
        }
      }
    }

    return _this;
  };

  //---------------------------------------------------------------------
  // qrcode.stringToBytes
  //---------------------------------------------------------------------

  qrcode.stringToBytesFuncs = {
    'default' : function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        bytes.push(c & 0xff);
      }
      return bytes;
    }
  };

  qrcode.stringToBytes = qrcode.stringToBytesFuncs['default'];

  //---------------------------------------------------------------------
  // qrcode.createStringToBytes
  //---------------------------------------------------------------------

  /**
   * @param unicodeData base64 string of byte array.
   * [16bit Unicode],[16bit Bytes], ...
   * @param numChars
   */
  qrcode.createStringToBytes = function(unicodeData, numChars) {

    // create conversion map.

    var unicodeMap = function() {

      var bin = base64DecodeInputStream(unicodeData);
      var read = function() {
        var b = bin.read();
        if (b == -1) throw 'eof';
        return b;
      };

      var count = 0;
      var unicodeMap = {};
      while (true) {
        var b0 = bin.read();
        if (b0 == -1) break;
        var b1 = read();
        var b2 = read();
        var b3 = read();
        var k = String.fromCharCode( (b0 << 8) | b1);
        var v = (b2 << 8) | b3;
        unicodeMap[k] = v;
        count += 1;
      }
      if (count != numChars) {
        throw count + ' != ' + numChars;
      }

      return unicodeMap;
    }();

    var unknownChar = '?'.charCodeAt(0);

    return function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        if (c < 128) {
          bytes.push(c);
        } else {
          var b = unicodeMap[s.charAt(i)];
          if (typeof b == 'number') {
            if ( (b & 0xff) == b) {
              // 1byte
              bytes.push(b);
            } else {
              // 2bytes
              bytes.push(b >>> 8);
              bytes.push(b & 0xff);
            }
          } else {
            bytes.push(unknownChar);
          }
        }
      }
      return bytes;
    };
  };

  //---------------------------------------------------------------------
  // QRMode
  //---------------------------------------------------------------------

  var QRMode = {
    MODE_NUMBER :    1 << 0,
    MODE_ALPHA_NUM : 1 << 1,
    MODE_8BIT_BYTE : 1 << 2,
    MODE_KANJI :     1 << 3
  };

  //---------------------------------------------------------------------
  // QRErrorCorrectionLevel
  //---------------------------------------------------------------------

  var QRErrorCorrectionLevel = {
    L : 1,
    M : 0,
    Q : 3,
    H : 2
  };

  //---------------------------------------------------------------------
  // QRMaskPattern
  //---------------------------------------------------------------------

  var QRMaskPattern = {
    PATTERN000 : 0,
    PATTERN001 : 1,
    PATTERN010 : 2,
    PATTERN011 : 3,
    PATTERN100 : 4,
    PATTERN101 : 5,
    PATTERN110 : 6,
    PATTERN111 : 7
  };

  //---------------------------------------------------------------------
  // QRUtil
  //---------------------------------------------------------------------

  var QRUtil = function() {

    var PATTERN_POSITION_TABLE = [
      [],
      [6, 18],
      [6, 22],
      [6, 26],
      [6, 30],
      [6, 34],
      [6, 22, 38],
      [6, 24, 42],
      [6, 26, 46],
      [6, 28, 50],
      [6, 30, 54],
      [6, 32, 58],
      [6, 34, 62],
      [6, 26, 46, 66],
      [6, 26, 48, 70],
      [6, 26, 50, 74],
      [6, 30, 54, 78],
      [6, 30, 56, 82],
      [6, 30, 58, 86],
      [6, 34, 62, 90],
      [6, 28, 50, 72, 94],
      [6, 26, 50, 74, 98],
      [6, 30, 54, 78, 102],
      [6, 28, 54, 80, 106],
      [6, 32, 58, 84, 110],
      [6, 30, 58, 86, 114],
      [6, 34, 62, 90, 118],
      [6, 26, 50, 74, 98, 122],
      [6, 30, 54, 78, 102, 126],
      [6, 26, 52, 78, 104, 130],
      [6, 30, 56, 82, 108, 134],
      [6, 34, 60, 86, 112, 138],
      [6, 30, 58, 86, 114, 142],
      [6, 34, 62, 90, 118, 146],
      [6, 30, 54, 78, 102, 126, 150],
      [6, 24, 50, 76, 102, 128, 154],
      [6, 28, 54, 80, 106, 132, 158],
      [6, 32, 58, 84, 110, 136, 162],
      [6, 26, 54, 82, 110, 138, 166],
      [6, 30, 58, 86, 114, 142, 170]
    ];
    var G15 = (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0);
    var G18 = (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0);
    var G15_MASK = (1 << 14) | (1 << 12) | (1 << 10) | (1 << 4) | (1 << 1);

    var _this = {};

    var getBCHDigit = function(data) {
      var digit = 0;
      while (data != 0) {
        digit += 1;
        data >>>= 1;
      }
      return digit;
    };

    _this.getBCHTypeInfo = function(data) {
      var d = data << 10;
      while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
        d ^= (G15 << (getBCHDigit(d) - getBCHDigit(G15) ) );
      }
      return ( (data << 10) | d) ^ G15_MASK;
    };

    _this.getBCHTypeNumber = function(data) {
      var d = data << 12;
      while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
        d ^= (G18 << (getBCHDigit(d) - getBCHDigit(G18) ) );
      }
      return (data << 12) | d;
    };

    _this.getPatternPosition = function(typeNumber) {
      return PATTERN_POSITION_TABLE[typeNumber - 1];
    };

    _this.getMaskFunction = function(maskPattern) {

      switch (maskPattern) {

      case QRMaskPattern.PATTERN000 :
        return function(i, j) { return (i + j) % 2 == 0; };
      case QRMaskPattern.PATTERN001 :
        return function(i, j) { return i % 2 == 0; };
      case QRMaskPattern.PATTERN010 :
        return function(i, j) { return j % 3 == 0; };
      case QRMaskPattern.PATTERN011 :
        return function(i, j) { return (i + j) % 3 == 0; };
      case QRMaskPattern.PATTERN100 :
        return function(i, j) { return (Math.floor(i / 2) + Math.floor(j / 3) ) % 2 == 0; };
      case QRMaskPattern.PATTERN101 :
        return function(i, j) { return (i * j) % 2 + (i * j) % 3 == 0; };
      case QRMaskPattern.PATTERN110 :
        return function(i, j) { return ( (i * j) % 2 + (i * j) % 3) % 2 == 0; };
      case QRMaskPattern.PATTERN111 :
        return function(i, j) { return ( (i * j) % 3 + (i + j) % 2) % 2 == 0; };

      default :
        throw 'bad maskPattern:' + maskPattern;
      }
    };

    _this.getErrorCorrectPolynomial = function(errorCorrectLength) {
      var a = qrPolynomial([1], 0);
      for (var i = 0; i < errorCorrectLength; i += 1) {
        a = a.multiply(qrPolynomial([1, QRMath.gexp(i)], 0) );
      }
      return a;
    };

    _this.getLengthInBits = function(mode, type) {

      if (1 <= type && type < 10) {

        // 1 - 9

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 10;
        case QRMode.MODE_ALPHA_NUM : return 9;
        case QRMode.MODE_8BIT_BYTE : return 8;
        case QRMode.MODE_KANJI     : return 8;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 27) {

        // 10 - 26

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 12;
        case QRMode.MODE_ALPHA_NUM : return 11;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 10;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 41) {

        // 27 - 40

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 14;
        case QRMode.MODE_ALPHA_NUM : return 13;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 12;
        default :
          throw 'mode:' + mode;
        }

      } else {
        throw 'type:' + type;
      }
    };

    _this.getLostPoint = function(qrcode) {

      var moduleCount = qrcode.getModuleCount();

      var lostPoint = 0;

      // LEVEL1

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount; col += 1) {

          var sameCount = 0;
          var dark = qrcode.isDark(row, col);

          for (var r = -1; r <= 1; r += 1) {

            if (row + r < 0 || moduleCount <= row + r) {
              continue;
            }

            for (var c = -1; c <= 1; c += 1) {

              if (col + c < 0 || moduleCount <= col + c) {
                continue;
              }

              if (r == 0 && c == 0) {
                continue;
              }

              if (dark == qrcode.isDark(row + r, col + c) ) {
                sameCount += 1;
              }
            }
          }

          if (sameCount > 5) {
            lostPoint += (3 + sameCount - 5);
          }
        }
      };

      // LEVEL2

      for (var row = 0; row < moduleCount - 1; row += 1) {
        for (var col = 0; col < moduleCount - 1; col += 1) {
          var count = 0;
          if (qrcode.isDark(row, col) ) count += 1;
          if (qrcode.isDark(row + 1, col) ) count += 1;
          if (qrcode.isDark(row, col + 1) ) count += 1;
          if (qrcode.isDark(row + 1, col + 1) ) count += 1;
          if (count == 0 || count == 4) {
            lostPoint += 3;
          }
        }
      }

      // LEVEL3

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount - 6; col += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row, col + 1)
              &&  qrcode.isDark(row, col + 2)
              &&  qrcode.isDark(row, col + 3)
              &&  qrcode.isDark(row, col + 4)
              && !qrcode.isDark(row, col + 5)
              &&  qrcode.isDark(row, col + 6) ) {
            lostPoint += 40;
          }
        }
      }

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount - 6; row += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row + 1, col)
              &&  qrcode.isDark(row + 2, col)
              &&  qrcode.isDark(row + 3, col)
              &&  qrcode.isDark(row + 4, col)
              && !qrcode.isDark(row + 5, col)
              &&  qrcode.isDark(row + 6, col) ) {
            lostPoint += 40;
          }
        }
      }

      // LEVEL4

      var darkCount = 0;

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount; row += 1) {
          if (qrcode.isDark(row, col) ) {
            darkCount += 1;
          }
        }
      }

      var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
      lostPoint += ratio * 10;

      return lostPoint;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // QRMath
  //---------------------------------------------------------------------

  var QRMath = function() {

    var EXP_TABLE = new Array(256);
    var LOG_TABLE = new Array(256);

    // initialize tables
    for (var i = 0; i < 8; i += 1) {
      EXP_TABLE[i] = 1 << i;
    }
    for (var i = 8; i < 256; i += 1) {
      EXP_TABLE[i] = EXP_TABLE[i - 4]
        ^ EXP_TABLE[i - 5]
        ^ EXP_TABLE[i - 6]
        ^ EXP_TABLE[i - 8];
    }
    for (var i = 0; i < 255; i += 1) {
      LOG_TABLE[EXP_TABLE[i] ] = i;
    }

    var _this = {};

    _this.glog = function(n) {

      if (n < 1) {
        throw 'glog(' + n + ')';
      }

      return LOG_TABLE[n];
    };

    _this.gexp = function(n) {

      while (n < 0) {
        n += 255;
      }

      while (n >= 256) {
        n -= 255;
      }

      return EXP_TABLE[n];
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrPolynomial
  //---------------------------------------------------------------------

  function qrPolynomial(num, shift) {

    if (typeof num.length == 'undefined') {
      throw num.length + '/' + shift;
    }

    var _num = function() {
      var offset = 0;
      while (offset < num.length && num[offset] == 0) {
        offset += 1;
      }
      var _num = new Array(num.length - offset + shift);
      for (var i = 0; i < num.length - offset; i += 1) {
        _num[i] = num[i + offset];
      }
      return _num;
    }();

    var _this = {};

    _this.getAt = function(index) {
      return _num[index];
    };

    _this.getLength = function() {
      return _num.length;
    };

    _this.multiply = function(e) {

      var num = new Array(_this.getLength() + e.getLength() - 1);

      for (var i = 0; i < _this.getLength(); i += 1) {
        for (var j = 0; j < e.getLength(); j += 1) {
          num[i + j] ^= QRMath.gexp(QRMath.glog(_this.getAt(i) ) + QRMath.glog(e.getAt(j) ) );
        }
      }

      return qrPolynomial(num, 0);
    };

    _this.mod = function(e) {

      if (_this.getLength() - e.getLength() < 0) {
        return _this;
      }

      var ratio = QRMath.glog(_this.getAt(0) ) - QRMath.glog(e.getAt(0) );

      var num = new Array(_this.getLength() );
      for (var i = 0; i < _this.getLength(); i += 1) {
        num[i] = _this.getAt(i);
      }

      for (var i = 0; i < e.getLength(); i += 1) {
        num[i] ^= QRMath.gexp(QRMath.glog(e.getAt(i) ) + ratio);
      }

      // recursive call
      return qrPolynomial(num, 0).mod(e);
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // QRRSBlock
  //---------------------------------------------------------------------

  var QRRSBlock = function() {

    var RS_BLOCK_TABLE = [

      // L
      // M
      // Q
      // H

      // 1
      [1, 26, 19],
      [1, 26, 16],
      [1, 26, 13],
      [1, 26, 9],

      // 2
      [1, 44, 34],
      [1, 44, 28],
      [1, 44, 22],
      [1, 44, 16],

      // 3
      [1, 70, 55],
      [1, 70, 44],
      [2, 35, 17],
      [2, 35, 13],

      // 4
      [1, 100, 80],
      [2, 50, 32],
      [2, 50, 24],
      [4, 25, 9],

      // 5
      [1, 134, 108],
      [2, 67, 43],
      [2, 33, 15, 2, 34, 16],
      [2, 33, 11, 2, 34, 12],

      // 6
      [2, 86, 68],
      [4, 43, 27],
      [4, 43, 19],
      [4, 43, 15],

      // 7
      [2, 98, 78],
      [4, 49, 31],
      [2, 32, 14, 4, 33, 15],
      [4, 39, 13, 1, 40, 14],

      // 8
      [2, 121, 97],
      [2, 60, 38, 2, 61, 39],
      [4, 40, 18, 2, 41, 19],
      [4, 40, 14, 2, 41, 15],

      // 9
      [2, 146, 116],
      [3, 58, 36, 2, 59, 37],
      [4, 36, 16, 4, 37, 17],
      [4, 36, 12, 4, 37, 13],

      // 10
      [2, 86, 68, 2, 87, 69],
      [4, 69, 43, 1, 70, 44],
      [6, 43, 19, 2, 44, 20],
      [6, 43, 15, 2, 44, 16],

      // 11
      [4, 101, 81],
      [1, 80, 50, 4, 81, 51],
      [4, 50, 22, 4, 51, 23],
      [3, 36, 12, 8, 37, 13],

      // 12
      [2, 116, 92, 2, 117, 93],
      [6, 58, 36, 2, 59, 37],
      [4, 46, 20, 6, 47, 21],
      [7, 42, 14, 4, 43, 15],

      // 13
      [4, 133, 107],
      [8, 59, 37, 1, 60, 38],
      [8, 44, 20, 4, 45, 21],
      [12, 33, 11, 4, 34, 12],

      // 14
      [3, 145, 115, 1, 146, 116],
      [4, 64, 40, 5, 65, 41],
      [11, 36, 16, 5, 37, 17],
      [11, 36, 12, 5, 37, 13],

      // 15
      [5, 109, 87, 1, 110, 88],
      [5, 65, 41, 5, 66, 42],
      [5, 54, 24, 7, 55, 25],
      [11, 36, 12, 7, 37, 13],

      // 16
      [5, 122, 98, 1, 123, 99],
      [7, 73, 45, 3, 74, 46],
      [15, 43, 19, 2, 44, 20],
      [3, 45, 15, 13, 46, 16],

      // 17
      [1, 135, 107, 5, 136, 108],
      [10, 74, 46, 1, 75, 47],
      [1, 50, 22, 15, 51, 23],
      [2, 42, 14, 17, 43, 15],

      // 18
      [5, 150, 120, 1, 151, 121],
      [9, 69, 43, 4, 70, 44],
      [17, 50, 22, 1, 51, 23],
      [2, 42, 14, 19, 43, 15],

      // 19
      [3, 141, 113, 4, 142, 114],
      [3, 70, 44, 11, 71, 45],
      [17, 47, 21, 4, 48, 22],
      [9, 39, 13, 16, 40, 14],

      // 20
      [3, 135, 107, 5, 136, 108],
      [3, 67, 41, 13, 68, 42],
      [15, 54, 24, 5, 55, 25],
      [15, 43, 15, 10, 44, 16],

      // 21
      [4, 144, 116, 4, 145, 117],
      [17, 68, 42],
      [17, 50, 22, 6, 51, 23],
      [19, 46, 16, 6, 47, 17],

      // 22
      [2, 139, 111, 7, 140, 112],
      [17, 74, 46],
      [7, 54, 24, 16, 55, 25],
      [34, 37, 13],

      // 23
      [4, 151, 121, 5, 152, 122],
      [4, 75, 47, 14, 76, 48],
      [11, 54, 24, 14, 55, 25],
      [16, 45, 15, 14, 46, 16],

      // 24
      [6, 147, 117, 4, 148, 118],
      [6, 73, 45, 14, 74, 46],
      [11, 54, 24, 16, 55, 25],
      [30, 46, 16, 2, 47, 17],

      // 25
      [8, 132, 106, 4, 133, 107],
      [8, 75, 47, 13, 76, 48],
      [7, 54, 24, 22, 55, 25],
      [22, 45, 15, 13, 46, 16],

      // 26
      [10, 142, 114, 2, 143, 115],
      [19, 74, 46, 4, 75, 47],
      [28, 50, 22, 6, 51, 23],
      [33, 46, 16, 4, 47, 17],

      // 27
      [8, 152, 122, 4, 153, 123],
      [22, 73, 45, 3, 74, 46],
      [8, 53, 23, 26, 54, 24],
      [12, 45, 15, 28, 46, 16],

      // 28
      [3, 147, 117, 10, 148, 118],
      [3, 73, 45, 23, 74, 46],
      [4, 54, 24, 31, 55, 25],
      [11, 45, 15, 31, 46, 16],

      // 29
      [7, 146, 116, 7, 147, 117],
      [21, 73, 45, 7, 74, 46],
      [1, 53, 23, 37, 54, 24],
      [19, 45, 15, 26, 46, 16],

      // 30
      [5, 145, 115, 10, 146, 116],
      [19, 75, 47, 10, 76, 48],
      [15, 54, 24, 25, 55, 25],
      [23, 45, 15, 25, 46, 16],

      // 31
      [13, 145, 115, 3, 146, 116],
      [2, 74, 46, 29, 75, 47],
      [42, 54, 24, 1, 55, 25],
      [23, 45, 15, 28, 46, 16],

      // 32
      [17, 145, 115],
      [10, 74, 46, 23, 75, 47],
      [10, 54, 24, 35, 55, 25],
      [19, 45, 15, 35, 46, 16],

      // 33
      [17, 145, 115, 1, 146, 116],
      [14, 74, 46, 21, 75, 47],
      [29, 54, 24, 19, 55, 25],
      [11, 45, 15, 46, 46, 16],

      // 34
      [13, 145, 115, 6, 146, 116],
      [14, 74, 46, 23, 75, 47],
      [44, 54, 24, 7, 55, 25],
      [59, 46, 16, 1, 47, 17],

      // 35
      [12, 151, 121, 7, 152, 122],
      [12, 75, 47, 26, 76, 48],
      [39, 54, 24, 14, 55, 25],
      [22, 45, 15, 41, 46, 16],

      // 36
      [6, 151, 121, 14, 152, 122],
      [6, 75, 47, 34, 76, 48],
      [46, 54, 24, 10, 55, 25],
      [2, 45, 15, 64, 46, 16],

      // 37
      [17, 152, 122, 4, 153, 123],
      [29, 74, 46, 14, 75, 47],
      [49, 54, 24, 10, 55, 25],
      [24, 45, 15, 46, 46, 16],

      // 38
      [4, 152, 122, 18, 153, 123],
      [13, 74, 46, 32, 75, 47],
      [48, 54, 24, 14, 55, 25],
      [42, 45, 15, 32, 46, 16],

      // 39
      [20, 147, 117, 4, 148, 118],
      [40, 75, 47, 7, 76, 48],
      [43, 54, 24, 22, 55, 25],
      [10, 45, 15, 67, 46, 16],

      // 40
      [19, 148, 118, 6, 149, 119],
      [18, 75, 47, 31, 76, 48],
      [34, 54, 24, 34, 55, 25],
      [20, 45, 15, 61, 46, 16]
    ];

    var qrRSBlock = function(totalCount, dataCount) {
      var _this = {};
      _this.totalCount = totalCount;
      _this.dataCount = dataCount;
      return _this;
    };

    var _this = {};

    var getRsBlockTable = function(typeNumber, errorCorrectionLevel) {

      switch(errorCorrectionLevel) {
      case QRErrorCorrectionLevel.L :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
      case QRErrorCorrectionLevel.M :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
      case QRErrorCorrectionLevel.Q :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
      case QRErrorCorrectionLevel.H :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
      default :
        return undefined;
      }
    };

    _this.getRSBlocks = function(typeNumber, errorCorrectionLevel) {

      var rsBlock = getRsBlockTable(typeNumber, errorCorrectionLevel);

      if (typeof rsBlock == 'undefined') {
        throw 'bad rs block @ typeNumber:' + typeNumber +
            '/errorCorrectionLevel:' + errorCorrectionLevel;
      }

      var length = rsBlock.length / 3;

      var list = [];

      for (var i = 0; i < length; i += 1) {

        var count = rsBlock[i * 3 + 0];
        var totalCount = rsBlock[i * 3 + 1];
        var dataCount = rsBlock[i * 3 + 2];

        for (var j = 0; j < count; j += 1) {
          list.push(qrRSBlock(totalCount, dataCount) );
        }
      }

      return list;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrBitBuffer
  //---------------------------------------------------------------------

  var qrBitBuffer = function() {

    var _buffer = [];
    var _length = 0;

    var _this = {};

    _this.getBuffer = function() {
      return _buffer;
    };

    _this.getAt = function(index) {
      var bufIndex = Math.floor(index / 8);
      return ( (_buffer[bufIndex] >>> (7 - index % 8) ) & 1) == 1;
    };

    _this.put = function(num, length) {
      for (var i = 0; i < length; i += 1) {
        _this.putBit( ( (num >>> (length - i - 1) ) & 1) == 1);
      }
    };

    _this.getLengthInBits = function() {
      return _length;
    };

    _this.putBit = function(bit) {

      var bufIndex = Math.floor(_length / 8);
      if (_buffer.length <= bufIndex) {
        _buffer.push(0);
      }

      if (bit) {
        _buffer[bufIndex] |= (0x80 >>> (_length % 8) );
      }

      _length += 1;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrNumber
  //---------------------------------------------------------------------

  var qrNumber = function(data) {

    var _mode = QRMode.MODE_NUMBER;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var data = _data;

      var i = 0;

      while (i + 2 < data.length) {
        buffer.put(strToNum(data.substring(i, i + 3) ), 10);
        i += 3;
      }

      if (i < data.length) {
        if (data.length - i == 1) {
          buffer.put(strToNum(data.substring(i, i + 1) ), 4);
        } else if (data.length - i == 2) {
          buffer.put(strToNum(data.substring(i, i + 2) ), 7);
        }
      }
    };

    var strToNum = function(s) {
      var num = 0;
      for (var i = 0; i < s.length; i += 1) {
        num = num * 10 + chatToNum(s.charAt(i) );
      }
      return num;
    };

    var chatToNum = function(c) {
      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      }
      throw 'illegal char :' + c;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrAlphaNum
  //---------------------------------------------------------------------

  var qrAlphaNum = function(data) {

    var _mode = QRMode.MODE_ALPHA_NUM;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var s = _data;

      var i = 0;

      while (i + 1 < s.length) {
        buffer.put(
          getCode(s.charAt(i) ) * 45 +
          getCode(s.charAt(i + 1) ), 11);
        i += 2;
      }

      if (i < s.length) {
        buffer.put(getCode(s.charAt(i) ), 6);
      }
    };

    var getCode = function(c) {

      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      } else if ('A' <= c && c <= 'Z') {
        return c.charCodeAt(0) - 'A'.charCodeAt(0) + 10;
      } else {
        switch (c) {
        case ' ' : return 36;
        case '$' : return 37;
        case '%' : return 38;
        case '*' : return 39;
        case '+' : return 40;
        case '-' : return 41;
        case '.' : return 42;
        case '/' : return 43;
        case ':' : return 44;
        default :
          throw 'illegal char :' + c;
        }
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qr8BitByte
  //---------------------------------------------------------------------

  var qr8BitByte = function(data) {

    var _mode = QRMode.MODE_8BIT_BYTE;
    var _data = data;
    var _bytes = qrcode.stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _bytes.length;
    };

    _this.write = function(buffer) {
      for (var i = 0; i < _bytes.length; i += 1) {
        buffer.put(_bytes[i], 8);
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrKanji
  //---------------------------------------------------------------------

  var qrKanji = function(data) {

    var _mode = QRMode.MODE_KANJI;
    var _data = data;

    var stringToBytes = qrcode.stringToBytesFuncs['SJIS'];
    if (!stringToBytes) {
      throw 'sjis not supported.';
    }
    !function(c, code) {
      // self test for sjis support.
      var test = stringToBytes(c);
      if (test.length != 2 || ( (test[0] << 8) | test[1]) != code) {
        throw 'sjis not supported.';
      }
    }('\u53cb', 0x9746);

    var _bytes = stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return ~~(_bytes.length / 2);
    };

    _this.write = function(buffer) {

      var data = _bytes;

      var i = 0;

      while (i + 1 < data.length) {

        var c = ( (0xff & data[i]) << 8) | (0xff & data[i + 1]);

        if (0x8140 <= c && c <= 0x9FFC) {
          c -= 0x8140;
        } else if (0xE040 <= c && c <= 0xEBBF) {
          c -= 0xC140;
        } else {
          throw 'illegal char at ' + (i + 1) + '/' + c;
        }

        c = ( (c >>> 8) & 0xff) * 0xC0 + (c & 0xff);

        buffer.put(c, 13);

        i += 2;
      }

      if (i < data.length) {
        throw 'illegal char at ' + (i + 1);
      }
    };

    return _this;
  };

  //=====================================================================
  // GIF Support etc.
  //

  //---------------------------------------------------------------------
  // byteArrayOutputStream
  //---------------------------------------------------------------------

  var byteArrayOutputStream = function() {

    var _bytes = [];

    var _this = {};

    _this.writeByte = function(b) {
      _bytes.push(b & 0xff);
    };

    _this.writeShort = function(i) {
      _this.writeByte(i);
      _this.writeByte(i >>> 8);
    };

    _this.writeBytes = function(b, off, len) {
      off = off || 0;
      len = len || b.length;
      for (var i = 0; i < len; i += 1) {
        _this.writeByte(b[i + off]);
      }
    };

    _this.writeString = function(s) {
      for (var i = 0; i < s.length; i += 1) {
        _this.writeByte(s.charCodeAt(i) );
      }
    };

    _this.toByteArray = function() {
      return _bytes;
    };

    _this.toString = function() {
      var s = '';
      s += '[';
      for (var i = 0; i < _bytes.length; i += 1) {
        if (i > 0) {
          s += ',';
        }
        s += _bytes[i];
      }
      s += ']';
      return s;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64EncodeOutputStream
  //---------------------------------------------------------------------

  var base64EncodeOutputStream = function() {

    var _buffer = 0;
    var _buflen = 0;
    var _length = 0;
    var _base64 = '';

    var _this = {};

    var writeEncoded = function(b) {
      _base64 += String.fromCharCode(encode(b & 0x3f) );
    };

    var encode = function(n) {
      if (n < 0) {
        // error.
      } else if (n < 26) {
        return 0x41 + n;
      } else if (n < 52) {
        return 0x61 + (n - 26);
      } else if (n < 62) {
        return 0x30 + (n - 52);
      } else if (n == 62) {
        return 0x2b;
      } else if (n == 63) {
        return 0x2f;
      }
      throw 'n:' + n;
    };

    _this.writeByte = function(n) {

      _buffer = (_buffer << 8) | (n & 0xff);
      _buflen += 8;
      _length += 1;

      while (_buflen >= 6) {
        writeEncoded(_buffer >>> (_buflen - 6) );
        _buflen -= 6;
      }
    };

    _this.flush = function() {

      if (_buflen > 0) {
        writeEncoded(_buffer << (6 - _buflen) );
        _buffer = 0;
        _buflen = 0;
      }

      if (_length % 3 != 0) {
        // padding
        var padlen = 3 - _length % 3;
        for (var i = 0; i < padlen; i += 1) {
          _base64 += '=';
        }
      }
    };

    _this.toString = function() {
      return _base64;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64DecodeInputStream
  //---------------------------------------------------------------------

  var base64DecodeInputStream = function(str) {

    var _str = str;
    var _pos = 0;
    var _buffer = 0;
    var _buflen = 0;

    var _this = {};

    _this.read = function() {

      while (_buflen < 8) {

        if (_pos >= _str.length) {
          if (_buflen == 0) {
            return -1;
          }
          throw 'unexpected end of file./' + _buflen;
        }

        var c = _str.charAt(_pos);
        _pos += 1;

        if (c == '=') {
          _buflen = 0;
          return -1;
        } else if (c.match(/^\s$/) ) {
          // ignore if whitespace.
          continue;
        }

        _buffer = (_buffer << 6) | decode(c.charCodeAt(0) );
        _buflen += 6;
      }

      var n = (_buffer >>> (_buflen - 8) ) & 0xff;
      _buflen -= 8;
      return n;
    };

    var decode = function(c) {
      if (0x41 <= c && c <= 0x5a) {
        return c - 0x41;
      } else if (0x61 <= c && c <= 0x7a) {
        return c - 0x61 + 26;
      } else if (0x30 <= c && c <= 0x39) {
        return c - 0x30 + 52;
      } else if (c == 0x2b) {
        return 62;
      } else if (c == 0x2f) {
        return 63;
      } else {
        throw 'c:' + c;
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // gifImage (B/W)
  //---------------------------------------------------------------------

  var gifImage = function(width, height) {

    var _width = width;
    var _height = height;
    var _data = new Array(width * height);

    var _this = {};

    _this.setPixel = function(x, y, pixel) {
      _data[y * _width + x] = pixel;
    };

    _this.write = function(out) {

      //---------------------------------
      // GIF Signature

      out.writeString('GIF87a');

      //---------------------------------
      // Screen Descriptor

      out.writeShort(_width);
      out.writeShort(_height);

      out.writeByte(0x80); // 2bit
      out.writeByte(0);
      out.writeByte(0);

      //---------------------------------
      // Global Color Map

      // black
      out.writeByte(0x00);
      out.writeByte(0x00);
      out.writeByte(0x00);

      // white
      out.writeByte(0xff);
      out.writeByte(0xff);
      out.writeByte(0xff);

      //---------------------------------
      // Image Descriptor

      out.writeString(',');
      out.writeShort(0);
      out.writeShort(0);
      out.writeShort(_width);
      out.writeShort(_height);
      out.writeByte(0);

      //---------------------------------
      // Local Color Map

      //---------------------------------
      // Raster Data

      var lzwMinCodeSize = 2;
      var raster = getLZWRaster(lzwMinCodeSize);

      out.writeByte(lzwMinCodeSize);

      var offset = 0;

      while (raster.length - offset > 255) {
        out.writeByte(255);
        out.writeBytes(raster, offset, 255);
        offset += 255;
      }

      out.writeByte(raster.length - offset);
      out.writeBytes(raster, offset, raster.length - offset);
      out.writeByte(0x00);

      //---------------------------------
      // GIF Terminator
      out.writeString(';');
    };

    var bitOutputStream = function(out) {

      var _out = out;
      var _bitLength = 0;
      var _bitBuffer = 0;

      var _this = {};

      _this.write = function(data, length) {

        if ( (data >>> length) != 0) {
          throw 'length over';
        }

        while (_bitLength + length >= 8) {
          _out.writeByte(0xff & ( (data << _bitLength) | _bitBuffer) );
          length -= (8 - _bitLength);
          data >>>= (8 - _bitLength);
          _bitBuffer = 0;
          _bitLength = 0;
        }

        _bitBuffer = (data << _bitLength) | _bitBuffer;
        _bitLength = _bitLength + length;
      };

      _this.flush = function() {
        if (_bitLength > 0) {
          _out.writeByte(_bitBuffer);
        }
      };

      return _this;
    };

    var getLZWRaster = function(lzwMinCodeSize) {

      var clearCode = 1 << lzwMinCodeSize;
      var endCode = (1 << lzwMinCodeSize) + 1;
      var bitLength = lzwMinCodeSize + 1;

      // Setup LZWTable
      var table = lzwTable();

      for (var i = 0; i < clearCode; i += 1) {
        table.add(String.fromCharCode(i) );
      }
      table.add(String.fromCharCode(clearCode) );
      table.add(String.fromCharCode(endCode) );

      var byteOut = byteArrayOutputStream();
      var bitOut = bitOutputStream(byteOut);

      // clear code
      bitOut.write(clearCode, bitLength);

      var dataIndex = 0;

      var s = String.fromCharCode(_data[dataIndex]);
      dataIndex += 1;

      while (dataIndex < _data.length) {

        var c = String.fromCharCode(_data[dataIndex]);
        dataIndex += 1;

        if (table.contains(s + c) ) {

          s = s + c;

        } else {

          bitOut.write(table.indexOf(s), bitLength);

          if (table.size() < 0xfff) {

            if (table.size() == (1 << bitLength) ) {
              bitLength += 1;
            }

            table.add(s + c);
          }

          s = c;
        }
      }

      bitOut.write(table.indexOf(s), bitLength);

      // end code
      bitOut.write(endCode, bitLength);

      bitOut.flush();

      return byteOut.toByteArray();
    };

    var lzwTable = function() {

      var _map = {};
      var _size = 0;

      var _this = {};

      _this.add = function(key) {
        if (_this.contains(key) ) {
          throw 'dup key:' + key;
        }
        _map[key] = _size;
        _size += 1;
      };

      _this.size = function() {
        return _size;
      };

      _this.indexOf = function(key) {
        return _map[key];
      };

      _this.contains = function(key) {
        return typeof _map[key] != 'undefined';
      };

      return _this;
    };

    return _this;
  };

  var createDataURL = function(width, height, getPixel) {
    var gif = gifImage(width, height);
    for (var y = 0; y < height; y += 1) {
      for (var x = 0; x < width; x += 1) {
        gif.setPixel(x, y, getPixel(x, y) );
      }
    }

    var b = byteArrayOutputStream();
    gif.write(b);

    var base64 = base64EncodeOutputStream();
    var bytes = b.toByteArray();
    for (var i = 0; i < bytes.length; i += 1) {
      base64.writeByte(bytes[i]);
    }
    base64.flush();

    return 'data:image/gif;base64,' + base64;
  };

  //---------------------------------------------------------------------
  // returns qrcode function.

  return qrcode;
}();

// multibyte support
!function() {

  qrcode.stringToBytesFuncs['UTF-8'] = function(s) {
    // http://stackoverflow.com/questions/18729405/how-to-convert-utf8-string-to-byte-array
    function toUTF8Array(str) {
      var utf8 = [];
      for (var i=0; i < str.length; i++) {
        var charcode = str.charCodeAt(i);
        if (charcode < 0x80) utf8.push(charcode);
        else if (charcode < 0x800) {
          utf8.push(0xc0 | (charcode >> 6),
              0x80 | (charcode & 0x3f));
        }
        else if (charcode < 0xd800 || charcode >= 0xe000) {
          utf8.push(0xe0 | (charcode >> 12),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
        // surrogate pair
        else {
          i++;
          // UTF-16 encodes 0x10000-0x10FFFF by
          // subtracting 0x10000 and splitting the
          // 20 bits of 0x0-0xFFFFF into two halves
          charcode = 0x10000 + (((charcode & 0x3ff)<<10)
            | (str.charCodeAt(i) & 0x3ff));
          utf8.push(0xf0 | (charcode >>18),
              0x80 | ((charcode>>12) & 0x3f),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
      }
      return utf8;
    }
    return toUTF8Array(s);
  };

}();

(function (factory) {
  if (typeof define === 'function' && define.amd) {
      define([], factory);
  } else if (typeof exports === 'object') {
      module.exports = factory();
  }
}(function () {
    return qrcode;
}));

/*
qrcode-generator 2.0.4. Copyright (c) 2009 Kazuhiko Arase.
MIT License

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/

;
/* Local QR, PNG and clipboard export. Load qrcode-generator first (QR-LICENSE.txt). */
(() => {
  'use strict';
  const DEFAULT_BRAND = 'SzybkaWycena';
  const DEFAULT_ACCENT = '#096749';
  const INVALID = 'Nieprawidłowy adres udostępniania.';
  const invitation = /^#share=[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}\.[\w-]{43}$/;
  const resolve = value => typeof value === 'function' ? value() : value;
  const escape = value => String(value).replace(/[&<>"']/g, c =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c]);

  // Never reuse location.href. Only the two public navigation keys may cross
  // the clipboard boundary. A capability requires a distinct, deliberate action.
  function address(value, privateLink) {
    let url;
    try { url = new URL(value); } catch { throw Error(INVALID); }
    const query = url.searchParams;
    if (!/^https?:$/.test(url.protocol) || url.username || url.password ||
        !/^\/(?:s\/[a-z0-9-]+\/(?:(?:app|edit)\/)?)?(?:index\.html)?$/.test(url.pathname) ||
        [...query.keys()].some(k => !['wzor','krok'].includes(k) || query.getAll(k).length !== 1) ||
        (query.has('wzor') && !/^[\w-]{1,120}$/.test(query.get('wzor'))) ||
        (query.has('krok') && !/^[\w-]{1,32}$/.test(query.get('krok'))) ||
        (privateLink === true ? !invitation.test(url.hash) : !!url.hash)) {
      throw Error(INVALID);
    }
    return url;
  }

  function matrix(url) {
    const code = window.qrcode(0, 'M');
    code.addData(url.href, 'Byte');
    code.make();
    const length = code.getModuleCount();
    // Merge horizontal runs. Both SVG and PNG retain a white quiet zone.
    const runs = [];
    for (let y = 0; y < length; ++y) {
      let x = 0;
      while (x < length) {
        if (!code.isDark(y,x)) { ++x; continue; }
        const start = x;
        while (x < length && code.isDark(y,x)) ++x;
        runs.push([start+4, y+4, x-start]);
      }
    }
    return {runs, size:length+8};
  }

  function qr(value, privateLink = false) {
    const {size, runs} = matrix(address(value, privateLink));
    const d = runs.map(([x,y,n]) => 'M'+x+' '+y+'h'+n+'v1h-'+n+'z').join('');
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+size+' '+size+
      '" shape-rendering="crispEdges"><rect width="'+size+'" height="'+size+
      '" fill="#fff"/><path fill="#000" d="'+d+'"/></svg>';
  }

  function snapshot(options) {
    const url = address(resolve(options.url), options.privateLink);
    const brand = resolve(options.brand);
    const accent = options.accent || brand?.color ||
      getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
    const privateLink = options.privateLink === true;
    return {
      url, privateLink,
      brand:String((typeof brand === 'string' ? brand : brand?.name) || DEFAULT_BRAND),
      accent:/^#[a-f\d]{6}$/i.test(accent) ? accent : DEFAULT_ACCENT,
      // Never send the owner's unrestricted drawing or title with a scoped grant.
      title:privateLink ? 'Zaproszenie do projektu' : String(resolve(options.title) || 'Projekt'),
      scene:privateLink ? null : resolve(options.scene)
    };
  }

  // Rebuild a geometry-only copy of View22's SVG. No external images, links,
  // CSS references, metadata, scripts or HTML can reach the renderer.
  async function drawScene(ctx, scene) {
    const source = typeof scene === 'string' ? scene : scene.outerHTML;
    if (!source || /<!|<\?/.test(source)) throw Error('Nie można odczytać podglądu.');
    const root = new DOMParser().parseFromString(source, 'image/svg+xml').documentElement;
    if (root.localName !== 'svg') throw Error('Nie można odczytać podglądu.');
    const svgNS = 'http://www.w3.org/2000/svg';
    const tags = new Set('svg g path ellipse circle polygon polyline line rect'.split(' '));
    const attributes = new Set(('viewBox transform d points fill stroke opacity fill-opacity stroke-opacity '+
      'stroke-width stroke-linejoin stroke-linecap stroke-dasharray x y x1 y1 x2 y2 width height cx cy rx ry r').split(' '));
    function geometry(node) {
      const out = document.createElementNS(svgNS, node.localName);
      for (const {name, value} of node.attributes) {
        if (!attributes.has(name)) continue;
        if ((name === 'fill' || name === 'stroke') && !/^(?:none|#[a-f\d]{3,8})$/i.test(value)) continue;
        out.setAttribute(name, value);
      }
      for (const child of node.children) if (tags.has(child.localName)) out.append(geometry(child));
      return out;
    }
    const clean = geometry(root);
    clean.setAttribute('width', '800');
    clean.setAttribute('height', '570');
    const blob = new Blob([new XMLSerializer().serializeToString(clean)], {type:'image/svg+xml'});
    const src = URL.createObjectURL(blob);
    try {
      const image = new Image();
      image.src = src;
      await image.decode();
      ctx.drawImage(image, 72, 152);
    } finally { URL.revokeObjectURL(src); }
  }

  function paintCode(ctx, url) {
    const {runs,size} = matrix(url);
    const unit = Math.floor(448 / size);
    const left = Math.round(1152-size*unit/2);
    const top = Math.round(408-size*unit/2);
    ctx.fillStyle = '#000';
    for (const [x,y,w] of runs) ctx.fillRect(left+x*unit, top+y*unit, w*unit, unit);
  }

  async function render({url, title, scene, brand, accent, privateLink}) {
    const canvas = document.createElement('canvas');
    canvas.width = 1440;
    canvas.height = 900;
    const ctx = canvas.getContext('2d');
    const ink = '#132f28';
    function label(text,x,y,size,maxWidth,align='left',color=ink) {
      ctx.fillStyle = color;
      ctx.textAlign = align;
      ctx.font = 'bold '+size+'px system-ui, sans-serif';
      ctx.fillText(text,x,y,maxWidth);
    }
    ctx.fillStyle = '#fff';
    ctx.fillRect(0,0,1440,900);
    ctx.fillStyle = accent;
    ctx.fillRect(0,0,1440,12);
    ctx.save();
    ctx.translate(58,54);
    ctx.scale(1.2,1.2);
    ctx.fill(new Path2D('M21 1 41 12 21 23 1 12Z M1 15 19.5 25.5V45L1 34Z'));
    ctx.globalAlpha = .6;
    ctx.fill(new Path2D('M41 15 22.5 25.5V45L41 34Z'));
    ctx.restore();
    label(brand,127,96,44,735);
    label(url.host,1384,94,37,500,'right');
    ctx.fillStyle = accent;
    ctx.globalAlpha = .09;
    ctx.beginPath();
    ctx.roundRect(56,142,832,590,32);
    ctx.fill();
    ctx.globalAlpha = 1;
    if (scene) await drawScene(ctx, scene);
    else {
      label(privateLink ? 'Prywatne zaproszenie' : brand,472,420,53,745,'center');
      label(privateLink ? 'Zachowaj kod dla siebie.' : 'Zeskanuj kod, aby otworzyć wzór.',
        472,488,32,735,'center','#48645b');
    }
    paintCode(ctx,url);
    label('Zeskanuj kod QR',1152,677,36,432,'center');
    label(title,56,831,55,1040);
    const step = url.searchParams.get('krok');
    if (step) label('Krok '+step,1384,827,36,246,'right','#48645b');
    return new Promise((ok,fail) => canvas.toBlob(blob => blob ? ok(blob) : fail(Error('Błąd PNG.')), 'image/png'));
  }

  function dataURL(blob) {
    return new Promise((ok,fail) => {
      const reader = new FileReader();
      reader.onload = () => ok(reader.result);
      reader.onerror = () => fail(reader.error);
      reader.readAsDataURL(blob);
    });
  }

  async function copyAll(state) {
    const image = render(state);
    const html = image.then(dataURL).then(src => new Blob([
      '<a href="'+escape(state.url.href)+'"><img width="720" height="450" src="'+src+
      '" alt="'+escape(state.title)+'"><br>'+escape(state.title)+' · '+escape(state.url.host)+'</a>'
    ], {type:'text/html'}));
    // Preserve user activation by starting write before asynchronous PNG rendering.
    // Some browsers reject one type or the entire item. Drain deferred errors too.
    image.catch(() => {});
    html.catch(() => {});
    await navigator.clipboard.write([new ClipboardItem({
      'text/plain':new Blob([state.url.href], {type:'text/plain'}),
      'text/html':html, 'image/png':image
    })]);
  }

  async function send(state) {
    const payload = {title:state.title, url:state.url.href};
    if (navigator.canShare && window.File) {
      const file = new File([await render(state)], 'projekt.png', {type:'image/png'});
      const withFile = {...payload, files:[file]};
      if (navigator.canShare(withFile)) return navigator.share(withFile);
    }
    return navigator.share(payload);
  }

  async function download(state) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(await render(state));
    link.download = state.privateLink ? 'zaproszenie.png' : 'projekt.png';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  }

  const paths = {
    copy:'M8 8h13v13H8ZM16 5V3H3v13h2M8 17l4-4 3 3 2-2 4 4',
    link:'M9 15l6-6m-5-2 2-2a5 5 0 017 7l-2 2m-3 3-2 2a5 5 0 01-7-7l2-2',
    download:'M4 16v5h16v-5M12 3v13m-5-5 5 5 5-5',
    share:'M12 15V3m-5 5 5-5 5 5M7 11H4v10h16V11h-3',
    qr:'M3 3h6v6H3ZM15 3h6v6h-6ZM3 15h6v6H3ZM15 15h3v3h3m-6 3h1m5-6h0'
  };

  function mount(el, options) {
    const box = document.createElement('div');
    box.className = 'share23';
    box.setAttribute('role','group');
    box.setAttribute('aria-label',options.privateLink ? 'Udostępnij zaproszenie' : 'Udostępnij wzór');
    const actions = document.createElement('div');
    actions.className = 'share23-actions';
    box.append(actions);
    function button(key, label) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.share23 = key;
      btn.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" '+
        'stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[key]+'"/></svg>'+label;
      actions.append(btn);
      return btn;
    }
    button('copy','Kopiuj obraz i link');
    if (!options.hideLink) button('link','Kopiuj link');
    button('download','Pobierz PNG');
    if (navigator.share) button('share','Udostępnij');
    const toggle = button('qr','Kod QR');
    toggle.setAttribute('aria-expanded','false');
    if (options.privateLink) {
      const hint = document.createElement('p');
      hint.textContent = 'Przekaż link i kod QR tylko odbiorcy. Bez wskazanego e-maila zaproszenie działa dla każdego, kto ma kopię.';
      box.append(hint);
    }
    const preview = document.createElement('div');
    preview.className = 'share23-preview';
    preview.hidden = true;
    const code = document.createElement('div');
    code.setAttribute('role','img');
    code.setAttribute('aria-label',options.privateLink ? 'Kod QR zaproszenia' : 'Kod QR wzoru');
    const input = document.createElement('input');
    input.type = 'text';
    input.readOnly = true;
    input.setAttribute('aria-label','Adres do skopiowania');
    input.onclick = () => input.select();
    const status = document.createElement('div');
    status.setAttribute('role','status');
    preview.append(code,input);
    box.append(preview,status);
    el.replaceChildren(box);
    function report(message) {
      status.textContent = message;
      options.notify?.(message);
    }
    function show(state) {
      input.value = state.url.href;
      code.hidden = !window.qrcode;
      if (!code.hidden) code.innerHTML = qr(input.value, state.privateLink);
      preview.hidden = false;
      toggle.setAttribute('aria-expanded','true');
    }
    async function copyLink(state, partial) {
      try {
        await navigator.clipboard.writeText(state.url.href);
        report(partial ? 'Skopiowano sam link. Aby dodać obraz, wybierz „Pobierz PNG”.' : 'Link skopiowany.');
      } catch {
        show(state);
        input.focus();
        input.select();
        report('Skopiuj zaznaczony link ręcznie. Obraz pobierzesz przyciskiem „Pobierz PNG”.');
      }
    }
    actions.onclick = async event => {
      const key = event.target.closest('button')?.dataset.share23;
      if(['copy','link','share'].includes(key))window.Stats24?.track('share');
      if (!key) return;
      let state;
      try { state = snapshot(options); } catch {
        report('Sprawdź adres wzoru lub zaproszenia. Niczego nie skopiowano.');
        return;
      }
      try {
        if (key === 'qr') {
          if (preview.hidden) show(state);
          else {
            preview.hidden = true;
            toggle.setAttribute('aria-expanded','false');
            input.value = '';
            code.replaceChildren();
          }
        } else if (key === 'link') await copyLink(state,false);
        else if (key === 'copy') {
          if (!navigator.clipboard?.write || !window.ClipboardItem) return await copyLink(state,true);
          try {
            await copyAll(state);
            report('W schowku są obraz i link. Aplikacja odbiorcy wybierze format wklejania.');
          } catch { await copyLink(state,true); }
        } else if (key === 'download') {
          await download(state);
          report('Przygotowano plik PNG z kodem QR.');
        } else if (key === 'share') {
          try {
            await send(state);
            report('Przekazano do aplikacji systemowej.');
          } catch (error) {
            if (error.name === 'AbortError') report('Anulowano udostępnianie.');
            else report('Udostępnianie systemowe jest niedostępne. Skopiuj link lub pobierz PNG.');
          }
        }
      } catch { report('Nie udało się przygotować obrazu. Spróbuj skopiować sam link.'); }
    };
  }

  window.Share23 = {qr, mount, png: async options => render(snapshot(options))};
})();

;
"use strict";
globalThis.SVGDoc = (() => {
  const enc = new TextEncoder(),
    dec = new TextDecoder("utf-8", { fatal: true });
  const sections = {
    form: "Formularz",
    checklist: "Lista kontrolna",
    table: "Tabela",
    files: "Pliki",
    notes: "Notatki",
    timeline: "Historia",
    chat: "Rozmowa",
  };
  const keys = [
    "title",
    "category",
    "tags",
    "modules",
    "fields",
    "columns",
    "tasks",
    "protection",
  ];
  const maxFiles = 32,
    maxBytes = 12 * 1024 ** 2;
  function ensure(x, s) {
    if (!x) throw Error(s);
  }
  function text(s, n = 84) {
    return (
      typeof s === "string" &&
      s.length > 0 &&
      s.length <= n &&
      s === s.trim() &&
      !/[\u0000-\u001f\u007f-\u009f\u2028\u2029\u202a-\u202e\u2066-\u2069\ud800-\udfff]/u.test(
        s,
      )
    );
  }
  function name(s) {
    return (
      text(s, 128) &&
      !/[\\/:*?"<>|]/.test(s) &&
      !/[. ]$/.test(s) &&
      !/^(con|nul|prn|aux|com\d|lpt\d)(\.|$)/i.test(s)
    );
  }
  function list(a, n, max = 18) {
    return (
      Array.isArray(a) &&
      a.length <= max &&
      a.every((s) => text(s, n)) &&
      new Set(a.map((s) => s.toLowerCase())).size === a.length
    );
  }
  function check(p) {
    ensure(
      p &&
        typeof p === "object" &&
        Object.keys(p).length === keys.length &&
        keys.every((k) => Object.hasOwn(p, k)),
      "DSL01 · Nieznane lub brakujące pola",
    );
    ensure(
      name(p.title) &&
        text(p.category, 36) &&
        list(p.tags, 28, 8) &&
        p.tags.length,
      "DSL02 · Sprawdź tytuł, kategorię i tagi",
    );
    ensure(
      ["public", "sealed"].includes(p.protection),
      "DSL03 · Wybierz public lub sealed",
    );
    ensure(
      list(p.modules, 20, 7) &&
        p.modules.length &&
        p.modules.every((k) => Object.hasOwn(sections, k)),
      "DSL04 · Nieprawidłowa lista modułów",
    );
    for (const [m, k, n, count] of [
      ["table", "columns", 44, 10],
      ["form", "fields", 64, 16],
      ["checklist", "tasks", 128, 24],
    ])
      ensure(
        list(p[k], n, count) && !!p[k].length === p.modules.includes(m),
        "DSL05 · Moduł " +
          m +
          " wymaga własnej listy " +
          k +
          ". Sprawdź też duplikaty.",
      );
    return Object.fromEntries(keys.map((k) => [k, p[k]]));
  }
  const head = [
    "DOCUMENT SVGDOC",
    "VERSION 2",
    "LANGUAGE PL",
    "MODE STRICT",
    'PURPOSE "Przenośny dokument SVGDoc"',
    'POLICY "svgdoc.studio/v1"',
    "PROFILE ARTIFACT",
  ];
  const tail = [
    "END",
    "RULE BUILD TYPE REQUIRED",
    "WHEN INPUT.VALID = 1",
    'DO ALLOW "assemble"',
  ];
  function policy(p) {
    check(p);
    return [
      ...head,
      ...keys.map((k) => "  " + k.toUpperCase() + " = " + JSON.stringify(p[k])),
      ...tail,
      "",
    ].join("\n");
  }
  function parse(s) {
    ensure(
      typeof s === "string" && s.length < 16384,
      "DSL06 · Za długi dokument",
    );
    const lines = s
        .trim()
        .replaceAll("\r\n", "\n")
        .split("\n")
        .map((l) => l.trim()),
      p = {};
    for (const l of head)
      ensure(lines.shift() === l, "DSL07 · Oczekiwano " + l);
    for (const k of keys) {
      let l = lines.shift() || "",
        prefix = k.toUpperCase() + " = ";
      ensure(l.startsWith(prefix), "DSL08 · Oczekiwano " + prefix);
      try {
        p[k] = JSON.parse(l.slice(prefix.length));
      } catch {
        throw Error("DSL09 · Sprawdź JSON w " + k);
      }
    }
    ensure(
      lines.join("\n") === tail.join("\n"),
      "DSL10 · Nieobsługiwana reguła lub akcja",
    );
    return check(p);
  }
  function b64(a) {
    let s = "";
    for (let i = 0; i < a.length; i += 24576)
      s += btoa(String.fromCharCode(...a.subarray(i, i + 24576)));
    return s;
  }
  function bytes(s) {
    return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  }
  const hex = (a) =>
      Array.from(a, (c) => c.toString(16).padStart(2, "0")).join(""),
    rnd = (n) => crypto.getRandomValues(new Uint8Array(n)),
    sha = async (a) =>
      hex(new Uint8Array(await crypto.subtle.digest("SHA-256", a)));
  async function zip(a, reverse = false) {
    let r = new Blob([a])
        .stream()
        .pipeThrough(
          reverse
            ? new DecompressionStream("gzip")
            : new CompressionStream("gzip"),
        )
        .getReader(),
      parts = [],
      n = 0;
    for (;;) {
      let x = await r.read();
      if (x.done) break;
      if ((n += x.value.length) > 20 * 1024 ** 2) {
        await r.cancel();
        throw Error("SIZE · Przekroczono limit rozpakowania");
      }
      parts.push(x.value);
    }
    return new Uint8Array(await new Blob(parts).arrayBuffer());
  }
  async function crypt(a, password, salt, iv, mode) {
    ensure(
      typeof password === "string" &&
        Array.from(password).length >= 12 &&
        Array.from(password).length <= 256,
      "KEY · Hasło musi mieć od 12 do 256 znaków",
    );
    const key = await crypto.subtle.importKey(
      "raw",
      enc.encode(password),
      "PBKDF2",
      false,
      ["deriveKey"],
    );
    const aes = await crypto.subtle.deriveKey(
      { name: "PBKDF2", hash: "SHA-256", iterations: 600000, salt },
      key,
      { name: "AES-GCM", length: 256 },
      false,
      [mode],
    );
    return new Uint8Array(
      await crypto.subtle[mode](
        {
          name: "AES-GCM",
          iv,
          additionalData: enc.encode("SVGDoc/collection/v1"),
        },
        aes,
        a,
      ),
    );
  }
  function initial(p) {
    return {
      fields: p.fields.map(() => ""),
      tasks: p.tasks.map(() => false),
      rows: [],
      notes: "",
      chat: [],
      timeline: [],
    };
  }
  function validState(p, s) {
    const str = (a) => typeof a === "string" && a.length <= 12000;
    ensure(
      s &&
        Object.keys(s).sort().join() ===
          Object.keys(initial(p)).sort().join() &&
        Array.isArray(s.fields) &&
        s.fields.length === p.fields.length &&
        s.fields.every(str) &&
        Array.isArray(s.tasks) &&
        s.tasks.length === p.tasks.length &&
        s.tasks.every((x) => typeof x === "boolean") &&
        Array.isArray(s.rows) &&
        s.rows.length <= 300 &&
        s.rows.every(
          (a) =>
            Array.isArray(a) && a.length === p.columns.length && a.every(str),
        ) &&
        str(s.notes) &&
        [s.chat, s.timeline].every(
          (a) =>
            Array.isArray(a) &&
            a.length <= 300 &&
            a.every(
              (item) =>
                Array.isArray(item) && item.length === 3 && item.every(str),
            ),
        ) &&
        enc.encode(JSON.stringify(s)).length <= 524288,
      "STATE · Przekroczony limit lub uszkodzone dane",
    );
    ensure(
      (!s.rows.length || p.modules.includes("table")) &&
        (!s.notes || p.modules.includes("notes")) &&
        (!s.chat.length || p.modules.includes("chat")) &&
        (!s.timeline.length || p.modules.includes("timeline")),
      "STATE · Ukryte dane bez modułu",
    );
  }
  function filesOk(p, files) {
    ensure(
      !files.length || p.modules.includes("files"),
      "FILES · Dodaj moduł files do planu",
    );
    let names = new Set(["svgdoc.policy", "svgdoc-state.json"]),
      n = 0;
    ensure(files.length <= maxFiles, "FILES · Maksymalnie 32 pliki");
    for (let f of files) {
      let k = f.name.normalize("NFC").toLowerCase();
      ensure(
        name(f.name) && !names.has(k) && f.data instanceof Uint8Array,
        "FILES · Powtórzona, zastrzeżona lub niedozwolona nazwa",
      );
      names.add(k);
      n += f.data.length;
    }
    ensure(n <= maxBytes, "SIZE · Limit załączników to 12 MiB");
  }
  async function pack(p, files = [], pwd = "", state = initial(p)) {
    check(p);
    validState(p, state);
    filesOk(p, files);
    ensure(crypto.subtle, "HTTPS · Otwórz lokalnie lub przez HTTPS");
    const sealed = p.protection === "sealed";
    ensure(sealed || !pwd, "KEY · Plan publiczny nie przyjmuje hasła");
    const stamp = new Date().toISOString(),
      items = [
        { name: "svgdoc.policy", data: enc.encode(policy(p)) },
        { name: "svgdoc-state.json", data: enc.encode(JSON.stringify(state)) },
        ...files,
      ];
    const model = {
      schema: "svgdoc.collection/1",
      id: hex(rnd(16)),
      title: p.title,
      files: [],
      signatures: [],
    };
    for (let { name, data } of items)
      model.files.push({
        id: hex(rnd(16)),
        name,
        versions: [{ date: stamp, sha256: await sha(data), data: b64(data) }],
      });
    const z = await zip(enc.encode(JSON.stringify(model)));
    if (!sealed) return "SDPUBLIC1." + b64(z);
    const salt = rnd(16),
      iv = rnd(12),
      cipher = await crypt(z, pwd, salt, iv, "encrypt");
    return (
      "SDC1." +
      b64(new Uint8Array(await new Blob([salt, iv, cipher]).arrayBuffer()))
    );
  }
  function token(svg) {
    ensure(
      typeof svg === "string" && svg.length < 28000000,
      "SIZE · Zbyt duży plik",
    );
    let start = '<metadata id="svgdoc-collection">',
      i = svg.indexOf(start),
      j = svg.indexOf("</metadata>", i);
    ensure(
      i >= 0 && j > i && svg.lastIndexOf(start) === i,
      "OPEN · Oczekiwano SVGDoc Studio",
    );
    let t = svg.slice(i + start.length, j);
    ensure(
      /^(SDC1|SDPUBLIC1)\.[A-Za-z0-9+/]+=*$/.test(t),
      "OPEN · Nieznany format",
    );
    return t;
  }
  async function open(t, pwd = "") {
    let sealed = t.startsWith("SDC1."),
      raw = bytes(t.slice(t.indexOf(".") + 1));
    ensure(sealed || t.startsWith("SDPUBLIC1."), "OPEN · Nieznany format");
    if (sealed)
      try {
        raw = await crypt(
          raw.slice(28),
          pwd,
          raw.slice(0, 16),
          raw.slice(16, 28),
          "decrypt",
        );
      } catch {
        throw Error("KEY · Błędne hasło lub uszkodzony kontener");
      }
    const model = JSON.parse(dec.decode(await zip(raw, true)));
    ensure(
      model.schema === "svgdoc.collection/1" &&
        Array.isArray(model.files) &&
        model.files.length >= 2 &&
        model.files.length <= 34 &&
        model.signatures?.length === 0,
      "OPEN · Kolekcje podpisane otwórz w czytniku kolekcji",
    );
    let files = [];
    for (const f of model.files) {
      ensure(
        f.versions?.length === 1,
        "OPEN · Wiele wersji wymaga czytnika kolekcji",
      );
      let v = f.versions[0],
        data = bytes(v.data);
      ensure((await sha(data)) === v.sha256, "HASH · Niezgodna suma pliku");
      files.push({ name: f.name, data });
    }
    ensure(
      files[0].name === "svgdoc.policy" &&
        files[1].name === "svgdoc-state.json",
      "OPEN · Brak profilu Studio",
    );
    const p = parse(dec.decode(files.shift().data)),
      state = JSON.parse(dec.decode(files.shift().data));
    ensure(
      model.title === p.title && sealed === (p.protection === "sealed"),
      "OPEN · Niezgodny profil",
    );
    filesOk(p, files);
    validState(p, state);
    return { p, files, state };
  }
  function slug(s) {
    return (
      s
        .toLowerCase()
        .replaceAll("ł", "l")
        .normalize("NFD")
        .replace(/\p{M}/gu, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 52) || "svgdoc"
    );
  }
  function render(t, reader, p, version=1) {
    const escape = (s) =>
      s
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;");
    const locked = p.protection === "sealed",
      title = locked ? "Prywatny dokument" : p.title;
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" role="application">' +
      "<title>" +
      escape(title) +
      '</title><metadata id="svgdoc-collection">' +
      t +
      '</metadata><metadata id="reader">' +
      reader +
      "</metadata>" +
      (globalThis.SVGDocPreview?'<svg width="100%" height="100%" viewBox="0 0 640 360">'+SVGDocPreview.render(p,"animated",version)+'</svg>':'<rect width="100%" height="100%" fill="#112d37"/><svg width="100%" height="100%" viewBox="0 0 640 360"><path d="M56 59h28v28H56zM91 59h28v28H91zM56 94h28v28H56zM91 94h28v28H91z" fill="#9dedbb"/><g font-family="system-ui,sans-serif" fill="#fff"><text x="54" y="188" font-size="21" fill="#9dedbb">SVGDoc   /   ' +
      (locked ? "AES-256-GCM" : escape(p.category.slice(0, 24))) +
      '</text><text x="54" y="240" font-size="29" font-weight="600">' +
      escape(Array.from(title).slice(0, 26).join("")) +
      '</text><text x="54" y="302" font-size="16">Otwórz w osobnej karcie lub w SVGDoc Studio</text></g></svg>') +
      '<foreignObject width="100%" height="100%" id="surface"/><script><![CDATA[(' +
      bootstrap.toString() +
      ")()]]><" +
      "/script></svg>"
    );
  }
  async function renderApp(token, reader, p) {
    const sealed = token.startsWith("SDC1.");
    const contract = {
      schema: "svgdoc.test/v1",
      rev: 1,
      parent: null,
      hash: await sha(enc.encode(token)),
      use: sealed ? [] : p.tags,
      checks: sealed
        ? ["lock-screen"]
        : ["integrity", "manifest", "render", "overflow"],
    };
    return render(token, reader, p).replace(
      '<metadata id="reader">',
      () =>
        '<metadata id="svgdoc-test">' +
        b64(enc.encode(JSON.stringify(contract))) +
        '</metadata><metadata id="reader">',
    );
  }
  async function bootstrap() {
    if (window.self !== window.top) return;
    const get = (id) => document.getElementById(id).textContent,
      reader = get("reader"),
      t = get("svgdoc-collection");
    if (!/^(SDC1|SDPUBLIC1)\.[A-Za-z0-9+/]+=*$/.test(t)) return;
    const zipped=reader.startsWith("GZ1.");
    const raw=Uint8Array.from(atob(zipped?reader.slice(4):reader), s=>s.charCodeAt(0));
    let bytes=raw;
    if(zipped){
      if(!globalThis.DecompressionStream)return;
      const stream=new Blob([raw]).stream().pipeThrough(new DecompressionStream("gzip")).getReader();
      const parts=[];let total=0;
      while(true){
        const {done,value}=await stream.read();
        if(done)break;
        if((total+=value.length)>1500000){await stream.cancel();return}
        parts.push(value)
      }
      bytes=await new Blob(parts).arrayBuffer()
    }
    const html=new TextDecoder().decode(bytes);
    const f = document.createElementNS(
      "http://www.w3.org/1999/xhtml",
      "iframe",
    );
    f.setAttribute("title", "SVGDoc");
    f.setAttribute(
      "style",
      "display:block;width:100%;height:100%;border:0;background:#f6f7f4",
    );
    f.srcdoc = html.replace("@@PAYLOAD@@", t);
    document.getElementById("surface").appendChild(f);
  }
  return {
    check,
    parse,
    policy,
    initial,
    validState,
    pack,
    open,
    render,
    renderApp,
    token,
    sections,
    enc,
    dec,
    b64,
    bytes,
    sha,
    slug,
    ensure,
    maxBytes,
    maxFiles,
    filesOk,
  };
})();

;
/*
 * Portable project for SVGDoc Studio 0.15.0. Wire profile based on the
 * supplied svgdoc/studio/src/core.js and docs/DSL.md. No embedded reader,
 * network requests or execution of the imported image. See docs/v23/SVGDoc.md.
 */
(() => {
  'use strict';
  const MiB = 1024 ** 2, MAX_SVG_BYTES = 27_999_999, MAX_MODEL = 20 * MiB;
  const encoder = new TextEncoder(), decoder = new TextDecoder('utf-8', {fatal:true});
  const utf8 = s => encoder.encode(s), serialize = x => utf8(JSON.stringify(x));
  const sizeError = 'SVGDoc przekracza dozwolony rozmiar.';
  const marker = '<metadata id="svgdoc-collection">';
  const names = ['svgdoc.policy', 'svgdoc-state.json', 'application.project.json'];
  const projectKeys = 'assets,document,events,schema,title,version';
  const formats = new Map(Object.entries({
    png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',
    pdf:'application/pdf',txt:'text/plain',md:'text/markdown',csv:'text/csv',
    json:'application/json',svg:'image/svg+xml',dxf:'image/vnd.dxf',stl:'model/stl',obj:'model/obj'
  }));
  const mimeType = name => name.includes('.') && formats.get(name.split('.').pop().toLowerCase());
  const cleanName = /[\p{Cc}\p{Cf}\p{Cs}\u2028\u2029\\/:*?"<>|]/u;
  const obj = v => v && typeof v === 'object' && !Array.isArray(v);
  const small = (v, max) => typeof v === 'string' && v.length && v.length <= max * 2 && Array.from(v).length <= max;
  const version = v => Number.isInteger(v) && v >= 1 && v <= 2147483647;
  function check(condition, message = 'Niepoprawny dokument SVGDoc.') {
    if (!condition) throw Error(message);
  }
  function base64(bytes) {
    if (bytes.toBase64) return bytes.toBase64();
    let result = '';
    for (let i=0; i<bytes.length; i+=24576)
      result += btoa(String.fromCharCode(...bytes.subarray(i,i+24576)));
    return result;
  }
  function decode(s, limit) {
    check(typeof s === 'string' && s.length <= Math.ceil(limit/3)*4, sizeError);
    check(s.length%4 === 0 && !/[^0-9a-zA-Z+/=]/.test(s), 'Niepoprawne kodowanie Base64.');
    let arr;
    try {
      if (Uint8Array.fromBase64) arr = Uint8Array.fromBase64(s,{lastChunkHandling:'strict'});
      else {
        const raw = atob(s);
        arr = new Uint8Array(raw.length);
        for (let i=0; i<raw.length; i++) arr[i] = raw.charCodeAt(i);
        check(base64(arr) === s);
      }
    } catch { throw Error('Niepoprawne kodowanie Base64.'); }
    check(arr.length <= limit, sizeError);
    return arr;
  }
  const hex = a => Array.from(a, n => n.toString(16).padStart(2,'0')).join('');
  const uid = () => hex(crypto.getRandomValues(new Uint8Array(16)));
  async function sha(bytes) {
    check(globalThis.crypto?.subtle,'Otwórz projekt lokalnie lub przez HTTPS, aby sprawdzić SHA-256.');
    return hex(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)));
  }
  async function gzip(bytes, read = false) {
    const Stream = read ? globalThis.DecompressionStream : globalThis.CompressionStream;
    check(Stream,'Przeglądarka nie obsługuje gzip. Użyj nowszej przeglądarki lub narzędzia SVGDoc w Pythonie.');
    const input = new Blob([bytes]).stream().pipeThrough(new Stream('gzip')).getReader();
    const parts = [];
    let total = 0;
    for (;;) {
      const {done,value} = await input.read();
      if (done) break;
      if ((total += value.length) > MAX_MODEL) {
        await input.cancel();
        throw Error(sizeError);
      }
      parts.push(value);
    }
    return new Uint8Array(await new Blob(parts).arrayBuffer());
  }
  function json(bytes) {
    try {
      const value = JSON.parse(decoder.decode(bytes));
      check(obj(value));
      return value;
    } catch { throw Error('Niepoprawny JSON wewnątrz SVGDoc.'); }
  }
  function safeTree(x, depth=0) {
    check(depth < 32 && (typeof x !== 'number' || Number.isFinite(x)));
    if (x && typeof x === 'object') {
      for (const k of Object.keys(x)) {
        check(!['__proto__','prototype','constructor'].includes(k));
        safeTree(x[k],depth+1);
      }
    }
  }
  function validate(project) {
    check(obj(project) && Object.keys(project).sort().join() === projectKeys &&
      project.schema === 'application.project.v1' && small(project.title,100) &&
      project.title.trim() && version(project.version) &&
      Array.isArray(project.events) && Array.isArray(project.assets) && project.assets.length <= 31,
      'Oczekiwano projektu application.project.v1 z maksymalnie 31 plikami.');
    safeTree(project);
    const d = project.document;
    check(obj(d) && Object.keys(d).sort().join() === 'material,offer_id,params,template_id' &&
      ['template_id','material','offer_id'].every(k => small(d[k],80)) &&
      obj(d.params) && Object.keys(d.params).length <= 60 &&
      Object.keys(d.params).every(k => /^[a-z][a-z0-9_]{0,31}$/.test(k)) &&
      Object.values(d.params).every(Number.isSafeInteger), 'Błędna specyfikacja projektu.');
    const digests = new Map();
    for (const a of project.assets) {
      check(obj(a) && Object.keys(a).sort().join() === 'mime,name,sha256' &&
        small(a.name,120) && !a.name.startsWith('.') && !cleanName.test(a.name) &&
        small(a.mime,120) && mimeType(a.name) === a.mime &&
        typeof a.sha256 === 'string' && /^[a-f0-9]{64}$/.test(a.sha256) &&
        !digests.has(a.sha256),'Błędna nazwa, typ lub skrót załącznika.');
      digests.set(a.sha256,a.mime);
    }
    let seq = 0;
    for (const e of project.events) {
      check(obj(e) && Number.isSafeInteger(e.seq) && e.seq === seq + 1 &&
        version(e.version) && small(e.kind,60) && /^[a-z][a-z0-9_.]*$/.test(e.kind) &&
        small(e.at,64) && /^\d{4}-\d\d-\d\dT.+(Z|[+-]\d\d:\d\d)$/.test(e.at) &&
        Number.isFinite(Date.parse(e.at)) &&
        (['photo','file'].includes(e.kind)
          ? digests.has(e.sha256) && small(e.name,120) && !cleanName.test(e.name) && !e.name.startsWith('.')
            && mimeType(e.name) === digests.get(e.sha256)
            && (e.kind !== 'photo' || /^image\/(png|jpeg|webp)$/.test(mimeType(e.name)))
          : e.sha256 == null && e.name == null), 'Błędne zdarzenie lub brak pliku w historii.');
      seq = e.seq;
    }
  }
  // Display names may repeat. The file order and asset hashes link to original names.
  function storedName(a, i) {
    const ext = /\.([A-Za-z0-9]{1,10})$/.exec(a.name)?.[1]?.toLowerCase() || 'bin';
    return 'asset-'+String(i+1).padStart(2,'0')+'.'+ext;
  }
  function profileTitle(p) {
    const plain = Array.from(p.title, ch => cleanName.test(ch) ? ' ' : ch).join('').trim();
    return 'Projekt v'+p.version+' · '+(Array.from(plain).slice(0,50).join('').replace(/[ .]+$/,'') || 'SVGDoc');
  }
  function policy(title) {
    return ['DOCUMENT SVGDOC','VERSION 2','LANGUAGE PL','MODE STRICT',
      'PURPOSE "Przenośny dokument SVGDoc"','POLICY "svgdoc.studio/v1"','PROFILE ARTIFACT',
      '  TITLE = '+JSON.stringify(title),'  CATEGORY = "Projekty"',
      '  TAGS = ["projekt","application"]','  MODULES = ["form","table","timeline","files"]',
      '  FIELDS = ["Projekt","Wersja","Wzór","Materiał","Oferta"]',
      '  COLUMNS = ["Parametr","Wartość"]','  TASKS = []','  PROTECTION = "public"',
      'END','RULE BUILD TYPE REQUIRED','WHEN INPUT.VALID = 1','DO ALLOW "assemble"',''].join('\n');
  }
  function studioState(p) {
    const d = p.document;
    const timeline = p.events.slice(-300).map(e => [e.at,'v'+e.version,
      e.kind+' · '+Array.from(String(e.text || e.name || e.title || 'Zapis projektu')).slice(0,240).join('')]);
    const state = {fields:[p.title,String(p.version),d.template_id,d.material,d.offer_id],tasks:[],
      rows:Object.entries(d.params).map(([k,v])=>[k,String(v)]),notes:'',chat:[],timeline};
    while (timeline.length && serialize(state).length > 524288) timeline.splice(0,25);
    check(serialize(state).length <= 524288,sizeError);
    return state;
  }
  function validateState(state) {
    const row = (a,n) => Array.isArray(a) && a.length === n && a.every(s => typeof s === 'string' && s.length <= 12000);
    check(Object.keys(state).sort().join() === 'chat,fields,notes,rows,tasks,timeline' &&
      row(state.fields,5) && row(state.tasks,0) && row(state.chat,0) && state.notes === '' &&
      Array.isArray(state.rows) && state.rows.length <= 300 && state.rows.every(r=>row(r,2)) &&
      Array.isArray(state.timeline) && state.timeline.length <= 300 && state.timeline.every(r=>row(r,3)));
  }
  async function pack(bundle, options={}) {
    check(Array.isArray(bundle?.assets) && bundle.assets.length <= 31,'Limit wynosi 31 załączników.');
    check(bundle.assets.every(obj));
    const project = {...bundle,assets:bundle.assets.map(({data,...a})=>a)};
    validate(project);
    const title = profileTitle(project), date = new Date().toISOString();
    const model = {schema:'svgdoc.collection/1',id:uid(),title,files:[],signatures:[]};
    async function add(name, bytes, expected) {
      const sha256 = await sha(bytes);
      check(expected === undefined || sha256 === expected,'Niezgodny SHA-256 załącznika.');
      model.files.push({id:uid(),name,versions:[{date,sha256,data:base64(bytes)}]});
    }
    const manifest = serialize(project);
    check(manifest.length <= 4*MiB,sizeError);
    await add(names[0],utf8(policy(title)));
    await add(names[1],serialize(studioState(project)));
    await add(names[2],manifest);
    let total = 0;
    for (const [i,a] of project.assets.entries()) {
      const bytes = decode(bundle.assets[i].data,2*MiB);
      check(bytes.length && (total+=bytes.length) <= 8*MiB,sizeError);
      await add(storedName(a,i),bytes,a.sha256);
    }
    const raw = serialize(model);
    check(raw.length <= MAX_MODEL,sizeError);
    const token = 'SDPUBLIC1.'+base64(await gzip(raw));
    const svg = cover(project,token,options);
    check(utf8(svg).length <= MAX_SVG_BYTES,sizeError);
    return svg;
  }
  async function unpack(svg) {
    // Match only the Studio payload. Neither DOMParser nor innerHTML sees input.
    check(typeof svg === 'string' && svg.length <= MAX_SVG_BYTES &&
      utf8(svg).length <= MAX_SVG_BYTES,sizeError);
    const start = svg.indexOf(marker), end = svg.indexOf('</metadata>',start);
    check(start >= 0 && svg.lastIndexOf(marker) === start && end > start,'Brak jednej kolekcji SVGDoc Studio.');
    const token = svg.slice(start+marker.length,end);
    check(token.startsWith('SDPUBLIC1.'),'Oczekiwano jawnej kopii SVGDoc Studio.');
    const model = json(await gzip(decode(token.slice(10),MAX_MODEL),true));
    check(small(model.title,128) && model.schema === 'svgdoc.collection/1' && Array.isArray(model.signatures) &&
      !model.signatures.length && Array.isArray(model.files) && model.files.length >= 3 &&
      model.files.length <= 34,'Nieobsługiwany profil kolekcji SVGDoc.');
    let project, total = 0;
    for (const [i,f] of model.files.entries()) {
      check(obj(f) && Array.isArray(f.versions) && f.versions.length === 1 && obj(f.versions[0]));
      const v = f.versions[0], bytes = decode(v.data,[16384,524288,4*MiB][i] || 2*MiB);
      check(await sha(bytes) === v.sha256,'Niezgodny SHA-256 pliku w SVGDoc.');
      if (i<3) check(f.name === names[i],'Brak specyfikacji projektu w SVGDoc.');
      if (i===0) check(decoder.decode(bytes) === policy(model.title),'Nieznany profil SVGDoc.');
      if (i===1) validateState(json(bytes));
      if (i===2) {
        project = json(bytes);
        validate(project);
        check(model.title === profileTitle(project) && project.assets.length === model.files.length-3);
      }
      if (i>=3) {
        check(bytes.length && (total+=bytes.length) <= 8*MiB,sizeError);
        const a = project.assets[i-3];
        check(f.name === storedName(a,i-3) && v.sha256 === a.sha256,'Załącznik nie pasuje do specyfikacji.');
        a.data = v.data;
      }
    }
    return project;
  }
  // Only for the local drawing primitives produced by View22 and Share23.
  // Never reuse an SVG read from the archive as a drawing.
  function geometry(raw,x,y,w,h) {
    check(typeof raw === 'string' && raw.length <= 512*1024,'Zbyt duża scena SVG.');
    const source = raw.trim();
    const tag = /<(\/?)(svg|g|circle|rect|line|polyline|polygon|path|ellipse)(?=[\s/>])/y;
    const attr = /\s+([\w-]+)="([^"<>&]*)"/y, close = /\s*(\/?)>\s*/y;
    const allowed = /^(?:viewBox|fill|stroke|stroke-linejoin|stroke-linecap|stroke-opacity|stroke-width|stroke-dasharray|fill-opacity|opacity|transform|d|points|cx|cy|rx|ry|r|x|y|x1|x2|y1|y2|width|height|shape-rendering)$/;
    const stack = [];
    let i=0, out='';
    while (i<source.length) {
      tag.lastIndex = i;
      const m = tag.exec(source);
      check(m && (i===0 ? m[2]==='svg' && !m[1] : stack.length && (m[2]!=='svg' || m[1])),
        'Dozwolone są wyłącznie statyczne figury SVG.');
      const [_,slash,name] = m;
      i = tag.lastIndex;
      out += '<'+slash+name;
      if (slash) check(stack.pop() === name);
      else {
        const used = new Set();
        for (;;) {
          attr.lastIndex = i;
          const part = attr.exec(source);
          if (!part) break;
          i = attr.lastIndex;
          const [,key,value] = part;
          if (/^(xmlns|class|aria-hidden|data-[a-zA-Z0-9_-]+)$/.test(key) ||
            (name==='svg' && /^(x|y|width|height)$/.test(key))) continue;
          check(!used.has(key) && allowed.test(key) && /^[#a-zA-Z0-9., +%()-]*$/.test(value) &&
            !/url\s*\(/i.test(value),'Niedozwolony atrybut sceny SVG.');
          used.add(key);
          out += ' '+key+'="'+value+'"';
        }
        if (name==='svg') {
          check(used.has('viewBox'),'Brak viewBox w scenie.');
          out += ' x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"';
        }
      }
      close.lastIndex = i;
      const ending = close.exec(source);
      check(ending && !(slash && ending[1]),'Błąd składni sceny SVG.');
      if (!slash && !ending[1]) stack.push(name);
      out += ending[1]+'>';
      i = close.lastIndex;
    }
    check(out && !stack.length);
    return out;
  }
  const escape = s => String(s).replace(/[\p{Cc}\p{Cf}\p{Cs}\uFFFE\uFFFF]/gu,' ')
    .replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  function short(s,n) {
    const chars = Array.from(String(s));
    return chars.length <= n ? s : chars.slice(0,n-1).join('')+'…';
  }
  function cover(p,token,{scene,scenes,steps,qr,url,domain,labels={}}) {
    const d = p.document, dark = '#173c35', green = '#11755a', muted='#55716a';
    const text = (x,y,size,s,color=dark,weight=500,maxWidth=0) => {
      const fit = maxWidth && Array.from(String(s)).length*size*.61>maxWidth
        ? ' textLength="'+maxWidth+'" lengthAdjust="spacingAndGlyphs"' : '';
      return '<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+color+'" font-weight="'+weight+'"'+fit+'>'+escape(s)+'</text>';
    };
    const rect = (x,y,w,h,c,r=0) => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
    const line = (x,y,w) => rect(x,y,w,1,'#cfddd7');
    let body = rect(0,0,1120,720,'#fbfcf8') + text(48,54,18,'SVGDoc    /    PROJEKT',green,700)
      +text(48,113,p.title.length>37?32:38,short(p.title,49),dark,700,780)+text(886,54,18,'Wersja '+p.version,green,700)
      +text(886,95,16,'Zdarzenia '+p.events.length+'   ·   Pliki '+p.assets.length,muted,500,186)
      +rect(48,150,608,458,'#e7f2eb',24);
    const animated = Array.isArray(scenes) && scenes.length === 4;
    const main = scene || scenes?.[3];
    if (main) body += '<g class="still">'+geometry(main,52,153,600,446)+'</g>';
    else body += text(90,340,22,'WZÓR',green,700)+text(90,405,38,short(d.template_id,20),dark,700);
    if (animated) {
      // The final drawing remains visible with motion reduction or without CSS.
      body += '<style>@media(prefers-reduced-motion:no-preference){.still{opacity:0}.step{animation:show 12s steps(1,end) infinite}}'+
        '@keyframes show{0%{opacity:1}25%,100%{opacity:0}}</style>';
      for (let i=0;i<4;i++) {
        const caption = Array.isArray(steps) && steps[i] || ['Pomiar','Projekt','Realizacja','Efekt'][i];
        body += '<g class="step" opacity="0" style="animation-delay:-'+((3-i)*3)+'s">'+
          geometry(scenes[i],52,153,600,446)+text(76,190,17,(i+1)+'/4   '+short(caption,42),green,700)+'</g>';
      }
    }
    body += text(702,186,16,'SPECYFIKACJA',green,700)+
      text(702,226,24,short(labels.template || d.template_id,24),dark,700)+
      text(702,261,19,short(labels.material || d.material,30))+
      text(702,293,17,short(labels.offer || d.offer_id,34),muted)+line(702,316,370);
    const entries = Object.entries(d.params);
    for (const [i,[k,v]] of entries.slice(0,4).entries())
      body += text(702,352+30*i,18,short(labels.params?.[k] || (k+'   ·   '+v),33));
    if (entries.length>4) body += text(702,472,15,'+ '+(entries.length-4)+' w specyfikacji',muted);
    let host = domain;
    if (!host && url) { try { host = new URL(url).host; } catch {} }
    if (qr) {
      body += geometry(qr,702,487,140,140)+text(859,537,16,'Zeskanuj kod',green,700)+
        text(859,565,16,'i otwórz stronę',muted);
    } else body += text(702,542,19,'Kopia do edycji',green,700)+text(702,575,17,'Zaimportuj plik w studiu.',muted);
    body += line(48,643,1024)+text(48,685,22,host || 'application.pl',dark,700,606)
      +text(696,685,16,'Jawna kopia z historią i załącznikami',muted);
    return '<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="720" viewBox="0 0 1120 720" role="img">'+
      '<title>'+escape(p.title)+'</title><desc>Projekt v'+p.version+(url?' · '+escape(url):'')+'</desc>'+
      marker+token+'</metadata><g font-family="system-ui,DejaVu Sans,sans-serif">'+body+'</g></svg>';
  }
  globalThis.SVGDoc23 = Object.freeze({MAX_SVG_BYTES,validate,validateState,profileTitle,policy,studioState,storedName,mimeType,decode,check,serialize,json,cover});
})();

;
/* Adapter for the SVGDoc Studio 0.16.0 policy and reader.
 * Both the imported reader and the imported drawing are deliberately ignored.
 * This module is loaded only by the v29 editor. */
(() => {
  'use strict';
  const S = globalThis.SVGDoc;
  const {
    validate, validateState, profileTitle, policy, studioState,
    storedName, mimeType, decode, check, serialize, json, cover, MAX_SVG_BYTES
  } = globalThis.SVGDoc23;
  const MAX_BYTES = 8 * 1024 ** 2, MAX_ITEM = 2 * 1024 ** 2;
  const reader = 'PCFkb2N0eXBlIGh0bWw+PGh0bWwgbGFuZz0icGwiPjxoZWFkPjxtZXRhIGNoYXJzZXQ9InV0Zi04Ij48bWV0YSBuYW1lPSJ2aWV3cG9ydCIgY29udGVudD0id2lkdGg9ZGV2aWNlLXdpZHRoLGluaXRpYWwtc2NhbGU9MSI+PG1ldGEgaHR0cC1lcXVpdj0iQ29udGVudC1TZWN1cml0eS1Qb2xpY3kiIGNvbnRlbnQ9ImRlZmF1bHQtc3JjICdub25lJzsgc2NyaXB0LXNyYyAndW5zYWZlLWlubGluZSc7IHN0eWxlLXNyYyAndW5zYWZlLWlubGluZSc7IGltZy1zcmMgYmxvYjo7IG1lZGlhLXNyYyBibG9iOjsgY29ubmVjdC1zcmMgJ25vbmUnOyBmcmFtZS1zcmMgaHR0cHM6Ly93d3cub3BlbnN0cmVldG1hcC5vcmc7IGJhc2UtdXJpICdub25lJzsgZm9ybS1hY3Rpb24gJ25vbmUnIj48c3R5bGU+OnJvb3QgewogIC0taW5rOiAjMTUyZTM0OwogIC0tbXV0ZWQ6ICM1MjY5NzI7CiAgLS10ZWFsOiAjMDg2NjU0OwogIC0tbWludDogI2RmZjVlODsKICAtLWxpbmU6ICNkYmU0ZTI7CiAgLS13aGl0ZTogI2ZmZjsKICAtLWJnOiAjZjRmN2Y1OwogIGZvbnQ6CiAgICAxNXB4LzEuNSBzeXN0ZW0tdWksCiAgICBzYW5zLXNlcmlmOwogIGNvbG9yOiB2YXIoLS1pbmspOwogIGJhY2tncm91bmQ6IHZhcigtLWJnKTsKICBjb2xvci1zY2hlbWU6IGxpZ2h0Owp9CiogewogIGJveC1zaXppbmc6IGJvcmRlci1ib3g7Cn0KYm9keSwKaDEsCmgyLApoMywKcCB7CiAgbWFyZ2luOiAwOwp9CmJvZHkgewogIG92ZXJmbG93LXdyYXA6IGFueXdoZXJlOwp9CmJ1dHRvbiwKaW5wdXQsCnRleHRhcmVhIHsKICBmb250OiBpbmhlcml0OwogIGNvbG9yOiBpbmhlcml0Owp9CmJ1dHRvbiwKLmJ1dHRvbiB7CiAgYm9yZGVyOiAxcHggc29saWQgdmFyKC0tbGluZSk7CiAgYmFja2dyb3VuZDogI2ZmZjsKICB0ZXh0LWRlY29yYXRpb246IG5vbmU7CiAgY3Vyc29yOiBwb2ludGVyOwogIGJvcmRlci1yYWRpdXM6IDEwcHg7CiAgcGFkZGluZzogOHB4IDEzcHg7CiAgbGluZS1oZWlnaHQ6IDEuNDsKICBmb250LXdlaWdodDogNjAwOwogIGZvbnQtc2l6ZTogMTRweDsKICBjb2xvcjogdmFyKC0taW5rKTsKICBkaXNwbGF5OiBpbmxpbmUtZmxleDsKICBhbGlnbi1pdGVtczogY2VudGVyOwogIGp1c3RpZnktY29udGVudDogY2VudGVyOwogIGdhcDogN3B4OwogIHRyYW5zaXRpb246IGJhY2tncm91bmQgMC4xNXM7Cn0KYnV0dG9uOmhvdmVyLAouYnV0dG9uOmhvdmVyIHsKICBiYWNrZ3JvdW5kOiAjZThmNGVmOwogIGJvcmRlci1jb2xvcjogIzk1YjlhYzsKfQppbnB1dCwKdGV4dGFyZWEgewogIG1pbi13aWR0aDogMDsKICBwYWRkaW5nOiAxMHB4IDEycHg7CiAgYm9yZGVyOiAxcHggc29saWQgI2NiZDlkNzsKICBib3JkZXItcmFkaXVzOiA5cHg7CiAgYmFja2dyb3VuZDogI2ZmZjsKICB3aWR0aDogMTAwJTsKfQppbnB1dFt0eXBlPSJjaGVja2JveCJdIHsKICB3aWR0aDogMjZweDsKICBoZWlnaHQ6IDI2cHg7CiAgYWNjZW50LWNvbG9yOiB2YXIoLS10ZWFsKTsKICBmbGV4LXNocmluazogMDsKfQp0ZXh0YXJlYSB7CiAgcmVzaXplOiB2ZXJ0aWNhbDsKICBkaXNwbGF5OiBibG9jazsKfQpidXR0b246ZGlzYWJsZWQgewogIG9wYWNpdHk6IDAuNTU7CiAgY3Vyc29yOiB3YWl0Owp9CmJ1dHRvbjpmb2N1cy12aXNpYmxlLAppbnB1dDpmb2N1cy12aXNpYmxlLAp0ZXh0YXJlYTpmb2N1cy12aXNpYmxlLAphOmZvY3VzLXZpc2libGUgewogIG91dGxpbmU6IDNweCBzb2xpZCAjNzdjYWI3OwogIG91dGxpbmUtb2Zmc2V0OiAycHg7Cn0KLnByaW1hcnkgewogIGJhY2tncm91bmQ6IHZhcigtLXRlYWwpOwogIGNvbG9yOiB3aGl0ZTsKICBib3JkZXItY29sb3I6IHRyYW5zcGFyZW50Owp9Ci5wcmltYXJ5OmhvdmVyIHsKICBiYWNrZ3JvdW5kOiAjMDg0OTNmOwp9Ci5tdXRlZCwKc21hbGwgewogIGNvbG9yOiB2YXIoLS1tdXRlZCk7CiAgZm9udC1zaXplOiAxM3B4Owp9Ci5leWVicm93IHsKICBsZXR0ZXItc3BhY2luZzogMC4xM2VtOwogIHRleHQtdHJhbnNmb3JtOiB1cHBlcmNhc2U7CiAgZm9udC1zaXplOiAxMXB4OwogIGZvbnQtd2VpZ2h0OiA3NTA7CiAgY29sb3I6IHZhcigtLXRlYWwpOwp9Ci5mbGV4LAouc3ByZWFkIHsKICBkaXNwbGF5OiBmbGV4OwogIGdhcDogOHB4OwogIGFsaWduLWl0ZW1zOiBjZW50ZXI7CiAgZmxleC13cmFwOiB3cmFwOwp9Ci5zcHJlYWQgewogIGp1c3RpZnktY29udGVudDogc3BhY2UtYmV0d2VlbjsKfQoucGFuZWwgewogIHBhZGRpbmc6IDIxcHg7CiAgYm9yZGVyLXJhZGl1czogMTZweDsKICBiYWNrZ3JvdW5kOiB3aGl0ZTsKICBib3JkZXI6IDFweCBzb2xpZCB2YXIoLS1saW5lKTsKfQouc3RhY2sgewogIGRpc3BsYXk6IGdyaWQ7CiAgZ2FwOiAxNHB4OwogIG1pbi13aWR0aDogMDsKfQouc3RhY2sgPiAqIHsKICBtaW4td2lkdGg6IDA7Cn0KaDEgewogIGZvbnQtc2l6ZTogY2xhbXAoMjRweCwgNHZ3LCAzNnB4KTsKICBsaW5lLWhlaWdodDogMS4yOwogIGxldHRlci1zcGFjaW5nOiAtMC4wNGVtOwp9CmgyIHsKICBmb250LXNpemU6IDIwcHg7CiAgbGV0dGVyLXNwYWNpbmc6IC0wLjAzZW07Cn0KaDMgewogIGZvbnQtc2l6ZTogMTZweDsKfQpsYWJlbCB7CiAgZGlzcGxheTogZ3JpZDsKICBnYXA6IDVweDsKICBmb250LXdlaWdodDogNTYwOwogIGZvbnQtc2l6ZTogMTRweDsKfQouY2hlY2sgewogIGRpc3BsYXk6IGZsZXg7CiAgYWxpZ24taXRlbXM6IGNlbnRlcjsKICBnYXA6IDdweDsKICBjdXJzb3I6IHBvaW50ZXI7Cn0KLmNoZWNrOmhhcyhpbnB1dDpjaGVja2VkKSB7CiAgY29sb3I6IHZhcigtLXRlYWwpOwp9Ci5ncmlkIHsKICBkaXNwbGF5OiBncmlkOwogIGdyaWQtdGVtcGxhdGUtY29sdW1uczogcmVwZWF0KGF1dG8tZml0LCBtaW5tYXgobWluKDEwMCUsIDIxMHB4KSwgMWZyKSk7CiAgZ2FwOiAxMnB4Owp9Ci5iYWRnZSB7CiAgYmFja2dyb3VuZDogdmFyKC0tbWludCk7CiAgY29sb3I6IHZhcigtLXRlYWwpOwogIGZvbnQtc2l6ZTogMTJweDsKICBmb250LXdlaWdodDogNjUwOwogIHBhZGRpbmc6IDRweCAxMHB4OwogIGJvcmRlci1yYWRpdXM6IDhweDsKfQouZGFuZ2VyIHsKICBjb2xvcjogI2E3MzUyNjsKfQoubm90aWNlIHsKICBmb250LXNpemU6IDE0cHg7CiAgd2hpdGUtc3BhY2U6IHByZS1saW5lOwp9Ci5ub3RpY2U6ZW1wdHkgewogIGRpc3BsYXk6IG5vbmU7Cn0KLnNjcm9sbCB7CiAgb3ZlcmZsb3c6IGF1dG87Cn0KdGFibGUgewogIGJvcmRlci1jb2xsYXBzZTogY29sbGFwc2U7CiAgd2lkdGg6IDEwMCU7CiAgdGV4dC1hbGlnbjogbGVmdDsKfQp0aCwKdGQgewogIHBhZGRpbmc6IDRweCA1cHg7Cn0KdGggewogIGZvbnQtc2l6ZTogMTNweDsKfQp0ZCBpbnB1dCB7CiAgbWluLXdpZHRoOiAxMjZweDsKfQoubWVkaWEgewogIGRpc3BsYXk6IGJsb2NrOwogIHdpZHRoOiAxMDAlOwogIG1heC1oZWlnaHQ6IDIxMHB4OwogIG9iamVjdC1maXQ6IGNvbnRhaW47CiAgYmFja2dyb3VuZDogI2VlZjNmMTsKICBib3JkZXItcmFkaXVzOiA5cHg7Cn0KLmVudHJ5IHsKICBiYWNrZ3JvdW5kOiAjZWZmNmYzOwogIHBhZGRpbmc6IDExcHg7CiAgYm9yZGVyLXJhZGl1czogMTBweDsKICB3aGl0ZS1zcGFjZTogcHJlLXdyYXA7Cn0KLnNoZWV0IHsKICB3aWR0aDogbWluKDk4MHB4LCA5NCUpOwogIG1hcmdpbjogMjZweCBhdXRvIDgwcHg7Cn0KLnN0aWNrIHsKICBwb3NpdGlvbjogc3RpY2t5OwogIHRvcDogMDsKICBiYWNrZ3JvdW5kOiB2YXIoLS1iZyk7CiAgcGFkZGluZzogMTBweCAwOwogIHotaW5kZXg6IDM7Cn0KLmNvbXBhY3QgewogIHBhZGRpbmc6IDZweCA5cHg7CiAgZm9udC1zaXplOiAxM3B4Owp9CltoaWRkZW5dIHsKICBkaXNwbGF5OiBub25lICFpbXBvcnRhbnQ7Cn0KLnJlcG9ydCB7CiAgbWF4LXdpZHRoOiA2NDBweDsKICBtYXJnaW46IDl2aCBhdXRvOwp9CnByZSB7CiAgd2hpdGUtc3BhY2U6IHByZS13cmFwOwogIG92ZXJmbG93LXdyYXA6IGFueXdoZXJlOwogIG1hcmdpbjogMDsKfQphIHsKICBjb2xvcjogdmFyKC0tdGVhbCk7Cn0KQG1lZGlhIChtYXgtd2lkdGg6IDYwMHB4KSB7CiAgLnBhbmVsIHsKICAgIHBhZGRpbmc6IDE0cHg7CiAgfQogIGJ1dHRvbiwKICAuYnV0dG9uIHsKICAgIGZvbnQtc2l6ZTogMTNweDsKICB9CiAgLnNoZWV0IHsKICAgIG1hcmdpbjogMTJweCBhdXRvOwogIH0KICAuc3RpY2sgewogICAgcG9zaXRpb246IHN0YXRpYzsKICB9Cn0KQG1lZGlhIHByaW50IHsKICBib2R5IHsKICAgIGJhY2tncm91bmQ6IHdoaXRlOwogIH0KICBidXR0b24sCiAgLnN0aWNrLAogIGlucHV0W3R5cGU9ImZpbGUiXSwKICAubm8tcHJpbnQgewogICAgZGlzcGxheTogbm9uZTsKICB9CiAgLnBhbmVsIHsKICAgIGJyZWFrLWluc2lkZTogYXZvaWQ7CiAgfQogIC5zaGVldCB7CiAgICB3aWR0aDogMTAwJTsKICAgIG1hcmdpbjogMDsKICB9Cn0KLnBhcnQgYSwgI2FkdmFuY2VkIHsgbWluLWhlaWdodDogNDRweDsgZGlzcGxheTppbmxpbmUtZmxleDsgYWxpZ24taXRlbXM6Y2VudGVyOyB9Ci5hcHBDYXB0aW9uIHsKICBtYXJnaW4tdG9wOiA4cHg7Cn0KLmFwcENhcHRpb24gYnV0dG9uIHsKICBtYXJnaW4tbGVmdDogYXV0bzsKfQoucGFydEdyaWQgewogIC0tYWNjOiAjMDg2NjU0OwogIC0tc3VyZmFjZTogI2U1ZjNlZDsKICBkaXNwbGF5OiBncmlkOwogIGdyaWQtdGVtcGxhdGUtY29sdW1uczogcmVwZWF0KGF1dG8tZml0LCBtaW5tYXgobWluKDM0NXB4LCAxMDAlKSwgMWZyKSk7CiAgZ2FwOiAxNnB4OwogIGFsaWduLWl0ZW1zOiBzdGFydDsKfQoucGFydEdyaWQuc3RhY2sgewogIGdyaWQtdGVtcGxhdGUtY29sdW1uczogbWlubWF4KDAsIDFmcik7Cn0KLnBhcnRHcmlkLmluayB7CiAgLS1hY2M6ICMzODRjYWE7CiAgLS1zdXJmYWNlOiAjZWRmMGZmOwp9Ci5wYXJ0R3JpZC5zdW4gewogIC0tYWNjOiAjOWE0NjEyOwogIC0tc3VyZmFjZTogI2ZmZjFkZjsKfQoucGFydEdyaWQgLnBhcnQgewogIHBhZGRpbmc6IDE4cHg7CiAgbWluLXdpZHRoOiAwOwogIGdhcDogMTJweDsKICBib3gtc2hhZG93OiAwIDZweCAyMXB4ICMxYTM4MmMwODsKfQoucGFydEdyaWQgLnBhcnQgaDIgewogIGNvbG9yOiB2YXIoLS1hY2MpOwogIGZvbnQtc2l6ZTogMTlweDsKfQoucGFydEdyaWQgLnBhcnRUYWcgewogIGJhY2tncm91bmQ6IHZhcigtLXN1cmZhY2UpOwogIGNvbG9yOiB2YXIoLS1hY2MpOwogIHBhZGRpbmc6IDNweCA4cHg7CiAgYm9yZGVyLXJhZGl1czogMjBweDsKICBmb250LXNpemU6IDEycHg7CiAgZm9udC1mYW1pbHk6IG1vbm9zcGFjZTsKfQoucGFydEdyaWQgLnN1cmZhY2UsCi5wYXJ0R3JpZCB2aWRlbywKLnBhcnRHcmlkIGF1ZGlvIHsKICBkaXNwbGF5OiBibG9jazsKICB3aWR0aDogMTAwJTsKICBib3JkZXItcmFkaXVzOiAxMXB4OwogIGJhY2tncm91bmQ6IHZhcigtLXN1cmZhY2UpOwp9Ci5wYXJ0R3JpZCB2aWRlbyB7CiAgbWF4LWhlaWdodDogMzc1cHg7Cn0KLnBhcnRHcmlkIGNhbnZhcyB7CiAgaGVpZ2h0OiBhdXRvOwp9Ci5wYXJ0R3JpZCBsYWJlbCB7CiAgZm9udC1zaXplOiAxM3B4OwogIGZvbnQtd2VpZ2h0OiA2MDA7CiAgZGlzcGxheTogZ3JpZDsKICBnYXA6IDVweDsKfQoucGFydEdyaWQgaW5wdXQsCi5wYXJ0R3JpZCB0ZXh0YXJlYSB7CiAgZm9udC13ZWlnaHQ6IDQwMDsKICBtYXgtd2lkdGg6IDEwMCU7CiAgZm9udC1zaXplOiAxNHB4OwogIGFjY2VudC1jb2xvcjogdmFyKC0tYWNjKTsKfQoucGFydEdyaWQgaW5wdXRbdHlwZT0iY29sb3IiXSB7CiAgaGVpZ2h0OiAzOHB4OwogIHBhZGRpbmc6IDJweDsKICBjdXJzb3I6IHBvaW50ZXI7Cn0KLnBhcnRHcmlkIC5yZXN1bHRCb3ggewogIHBhZGRpbmc6IDE2cHg7CiAgYmFja2dyb3VuZDogdmFyKC0tc3VyZmFjZSk7CiAgYm9yZGVyLXJhZGl1czogMTJweDsKICBjb2xvcjogdmFyKC0tYWNjKTsKICBmb250LXNpemU6IDIwcHg7CiAgZm9udC13ZWlnaHQ6IDcwMDsKICBvdmVyZmxvdy13cmFwOiBhbnl3aGVyZTsKICB3aGl0ZS1zcGFjZTogcHJlLXdyYXA7Cn0KLmFzc2V0TGluZSB7CiAgZGlzcGxheTogZ3JpZDsKICBncmlkLXRlbXBsYXRlLWNvbHVtbnM6IG1pbm1heCgwLCAxZnIpIGF1dG87CiAgZ2FwOiA2cHg7CiAgYWxpZ24taXRlbXM6IGNlbnRlcjsKfQouYXNzZXRMaW5lIGlucHV0IHsKICBwYWRkaW5nOiA3cHg7Cn0KLmFzc2V0TGluZSBzbWFsbCB7CiAgZ3JpZC1jb2x1bW46IDEvLTE7Cn0KLnBhcnRHcmlkIC5zd2F0Y2ggewogIHBhZGRpbmc6IDM0cHggNXB4IDVweDsKICBmbGV4OiAxOwogIG1pbi13aWR0aDogNzZweDsKICBmb250LXNpemU6IDEycHg7Cn0KLnBhcnRHcmlkIHByZSB7CiAgd2hpdGUtc3BhY2U6IHByZS13cmFwOwogIG92ZXJmbG93LXdyYXA6IGFueXdoZXJlOwogIG1heC1oZWlnaHQ6IDI2MHB4OwogIG92ZXJmbG93OiBhdXRvOwp9Ci5wYXJ0R3JpZCAuY29tcGFjdCB7CiAgYmFja2dyb3VuZDogd2hpdGU7CiAgYm9yZGVyOiAxcHggc29saWQgI2M4ZDZkMzsKICBjb2xvcjogdmFyKC0tYWNjKTsKfQoucGFydEdyaWQgLmNvbXBhY3Q6aG92ZXIgewogIGJhY2tncm91bmQ6IHZhcigtLXN1cmZhY2UpOwp9Ci5wYXJ0R3JpZCAucGFydCBidXR0b24gewogIHdoaXRlLXNwYWNlOiBub3JtYWw7Cn0KLnBhcnRHcmlkIC5zdGFnZSB7CiAgcGFkZGluZzogMTBweDsKICBib3JkZXItcmFkaXVzOiAxMnB4OwogIGJhY2tncm91bmQ6IHZhcigtLXN1cmZhY2UpOwogIGRpc3BsYXk6IGdyaWQ7CiAgZ2FwOiA2cHg7Cn0KLnBhcnRHcmlkIC5zdGFnZSAuc3ByZWFkIHsKICBiYWNrZ3JvdW5kOiAjZmZmOwogIHBhZGRpbmc6IDZweDsKICBib3JkZXItcmFkaXVzOiA4cHg7CiAgb3ZlcmZsb3ctd3JhcDogYW55d2hlcmU7Cn0KLnBhcnRHcmlkIC5zdGFnZSBzcGFuIHsKICBtYXgtd2lkdGg6IDEwMCU7Cn0KCi8qIExvY2FsIHJlYWRlciBleHRlbnNpb24g4oCiIG9ubHkgdGhlIGZpbGVzIG1vZHVsZSBvZiBhIHB1YmxpYyBkaXN0cmlidXRpb24gKi8KLnB2LC5wdiAqIHsgbWluLXdpZHRoOjAgfQoucHYge2Rpc3BsYXk6Z3JpZDtnYXA6MTRweDthbGlnbi1jb250ZW50OnN0YXJ0fQoucHYgbmF2IHtkaXNwbGF5OmZsZXg7ZmxleC13cmFwOndyYXA7Z2FwOjVweDtib3JkZXItYm90dG9tOjFweCBzb2xpZCB2YXIoLS1saW5lKTtwYWRkaW5nLWJvdHRvbToxMHB4fQoucHYgYnV0dG9uIHttaW4taGVpZ2h0OjQwcHh9Ci5wdiBuYXYgYnV0dG9uIHtib3JkZXItY29sb3I6dHJhbnNwYXJlbnQ7cGFkZGluZzo3cHggMTJweDtjb2xvcjojNDI1YjYwfQoucHYgbmF2IFthcmlhLXByZXNzZWQ9dHJ1ZV0ge2JhY2tncm91bmQ6I2RmZjRlOTtjb2xvcjojMDc1MzQwO2JvcmRlci1jb2xvcjojYmZlYmQ2fQoucHYgLnNwcmVhZCB7Z2FwOjEycHh9Ci5wdiAucHYtc3RhZ2Uge2Rpc3BsYXk6Z3JpZDtnYXA6MTZweDthbGlnbi1jb250ZW50OnN0YXJ0fQoucHYgLnB2LWhlcm8ge2Rpc3BsYXk6Z3JpZDtncmlkLXRlbXBsYXRlLWNvbHVtbnM6MS4wNGZyIDFmcjtnYXA6MjZweDthbGlnbi1pdGVtczpjZW50ZXJ9Ci5wdiAucHYtc2hvdCB7d2lkdGg6MTAwJTtoZWlnaHQ6YXV0bztkaXNwbGF5OmJsb2NrO2JvcmRlcjoxcHggc29saWQgI2Q1ZTBkYztib3JkZXItcmFkaXVzOjEycHh9Ci5wdiAucHYtc2hvdGJ0biB7YmFja2dyb3VuZDpub25lO2JvcmRlcjpub25lO3BhZGRpbmc6MDtkaXNwbGF5OmJsb2NrO2N1cnNvcjp6b29tLWlufQoucHYgLnB2LXpvb20ge2Rpc3BsYXk6YmxvY2t9Ci5wdiAucHYtem9vbSAucHYtc2hvdGJ0biB7Y3Vyc29yOnpvb20tb3V0O21hcmdpbjowIGF1dG8gMTVweH0KLnB2IC5wdi16b29tIC5wdi1zaG90IHttYXgtd2lkdGg6NzAwcHh9Ci5wdiAucHYtaCB7Zm9udC1zaXplOmNsYW1wKDIxcHgsM3Z3LDI3cHgpO2xldHRlci1zcGFjaW5nOi0uMDM1ZW07bWFyZ2luOjA7bGluZS1oZWlnaHQ6MS4xMn0KLnB2IHAge2xpbmUtaGVpZ2h0OjEuNTV9Ci5wdiAucHYtYm94IHtiYWNrZ3JvdW5kOiNmNGY4ZjY7cGFkZGluZzoxN3B4O2JvcmRlci1yYWRpdXM6MTJweDtkaXNwbGF5OmdyaWQ7YWxpZ24tY29udGVudDpzdGFydDtnYXA6MTFweDttYXgtd2lkdGg6MTAwJX0KLnB2IC5wdi1saW5lcyB7ZGlzcGxheTpncmlkO2dhcDoycHh9Ci5wdiAucHYtcm93IHtkaXNwbGF5OmZsZXg7YWxpZ24taXRlbXM6Y2VudGVyO2p1c3RpZnktY29udGVudDpzcGFjZS1iZXR3ZWVuO2dhcDo4cHg7ZmxleC13cmFwOndyYXA7cGFkZGluZzo5cHggMDtib3JkZXItYm90dG9tOjFweCBzb2xpZCAjZTVlZWVhfQoucHYgLnB2LXJvdzpsYXN0LWNoaWxkIHtib3JkZXI6MH0KLnB2IC5wdi1maWxlIHtmbGV4OjEgMSAxOTBweH0KLnB2IHNtYWxsIHtkaXNwbGF5OmJsb2NrO2xpbmUtaGVpZ2h0OjEuNTV9Ci5wdiBkZXRhaWxzIHtkaXNwbGF5OmdyaWQ7Z2FwOjhweDttYXgtd2lkdGg6MTAwJX0KLnB2IHN1bW1hcnkge2N1cnNvcjpwb2ludGVyO2ZvbnQtc2l6ZToxNXB4O2xpbmUtaGVpZ2h0OjEuNTtjb2xvcjp2YXIoLS10ZWFsKTtmb250LXdlaWdodDo2MDA7cGFkZGluZzo2cHggMH0KLnB2IHByZSB7Zm9udDoxM3B4LzEuNiB1aS1tb25vc3BhY2UsbW9ub3NwYWNlO3doaXRlLXNwYWNlOnByZS13cmFwO292ZXJmbG93OmF1dG87bWF4LWhlaWdodDo0MzBweDtvdmVyZmxvdy13cmFwOmFueXdoZXJlO3RhYi1zaXplOjJ9Ci5wdiAucHYtZG9jIHt3aGl0ZS1zcGFjZTpub3JtYWw7bWF4LXdpZHRoOjc4Y2g7bWFyZ2luOjAgYXV0bztsaW5lLWhlaWdodDoxLjY1fQoucHYgLnB2LWRvYyBoMyB7bWFyZ2luLXRvcDo3cHg7Zm9udC1zaXplOjE5cHh9Ci5wdiAucHYtZG9jIHByZSB7d2hpdGUtc3BhY2U6cHJlLXdyYXA7YmFja2dyb3VuZDp3aGl0ZTtwYWRkaW5nOjEwcHg7Ym9yZGVyLXJhZGl1czo3cHh9Ci5wdiAucHYtd2FybiB7YmFja2dyb3VuZDojZmZmM2RjO2NvbG9yOiM4MTQ1MDk7Ym9yZGVyLWxlZnQ6NHB4IHNvbGlkICNjNjc0MTU7cGFkZGluZzoxMnB4O2JvcmRlci1yYWRpdXM6N3B4fQoucHYgLnB2LWxvY2sge3BhZGRpbmc6MjRweDttYXgtd2lkdGg6NTIwcHg7anVzdGlmeS1zZWxmOmNlbnRlcjt3aWR0aDoxMDAlO21hcmdpbjoxNnB4IDB9Ci5wdiAucHYtaW1nIHttYXgtd2lkdGg6MTAwJTttYXgtaGVpZ2h0OjQ4MHB4O2Rpc3BsYXk6YmxvY2s7b2JqZWN0LWZpdDpjb250YWluO2p1c3RpZnktc2VsZjpjZW50ZXJ9Ci5wdiAucHYtcGFyYW1zIHtkaXNwbGF5OmdyaWQ7Z3JpZC10ZW1wbGF0ZS1jb2x1bW5zOnJlcGVhdChhdXRvLWZpdCxtaW5tYXgobWluKDE1MHB4LDEwMCUpLDFmcikpO2dhcDo4cHh9Ci5wdiAucHYtY2hpcCB7ZGlzcGxheTpncmlkO2dhcDozcHg7cGFkZGluZzoxMnB4IDE0cHg7Ym9yZGVyOjFweCBzb2xpZCB2YXIoLS1saW5lKTtib3JkZXItcmFkaXVzOjExcHh9Ci5wdiAucHYtY2hpcCBzdHJvbmcge2ZvbnQtdmFyaWFudC1udW1lcmljOnRhYnVsYXItbnVtc30KLnB2IC5wdi1zY3JvbGwge292ZXJmbG93OmF1dG99Ci5wdiB0YWJsZSB7d2lkdGg6MTAwJTtmb250LXNpemU6MTRweDtib3JkZXItY29sbGFwc2U6Y29sbGFwc2V9Ci5wdiB0ZCwucHYgdGgge3BhZGRpbmc6OXB4O2JvcmRlci1ib3R0b206MXB4IHNvbGlkIHZhcigtLWxpbmUpO3RleHQtYWxpZ246bGVmdH0KLnB2IGNhbnZhcyB7ZGlzcGxheTpibG9jazt3aWR0aDoxMDAlO2hlaWdodDphdXRvfQoucHYgLnB2LW1lbnUge2Rpc3BsYXk6ZmxleDthbGlnbi1pdGVtczpjZW50ZXI7ZmxleC13cmFwOndyYXA7Z2FwOjZweH0KLnB2IC5wdi1tZW51IFthcmlhLXByZXNzZWQ9dHJ1ZV0ge2JvcmRlci1jb2xvcjojOTBiN2E5O2NvbG9yOiMwOTU5NDM7YmFja2dyb3VuZDojZTZmNGVlfQoucHYgLnB2LWJhciB7ZGlzcGxheTpncmlkO2dhcDo1cHh9CkBtZWRpYSAobWF4LXdpZHRoOjY4MHB4KXsKICAucHYgLnB2LWhlcm97Z3JpZC10ZW1wbGF0ZS1jb2x1bW5zOm1pbm1heCgwLDFmcik7Z2FwOjE2cHh9CiAgLnB2IG5hdiB7Z2FwOjNweH0KICAucHYgbmF2IGJ1dHRvbiB7Zm9udC1zaXplOjEzcHg7cGFkZGluZzo3cHg7ZmxleDphdXRvfQogIC5wdiAucHYtbG9ja3twYWRkaW5nOjE0cHh9CiAgLnB2IC5wdi1ib3h7cGFkZGluZzoxMnB4fQogIC5wdiAucHYtY2hpcCB7cGFkZGluZzoxMHB4fQogIC5wdiAucHYtcGFyYW1zIHtncmlkLXRlbXBsYXRlLWNvbHVtbnM6cmVwZWF0KDIsbWlubWF4KDAsMWZyKSl9CiAgLnB2IC5wdi1yb3cge3BhZGRpbmc6MTFweCAwfQogIC5wdiAucHYtZmlsZSB7ZmxleC1iYXNpczoxMDAlfQp9CkBtZWRpYSBwcmludHsucHYgbmF2LC5wdiAucHYtbG9jaywucHYgLnB2LXNlY3JldCwucHYgLnB2LW1lbnV7ZGlzcGxheTpub25lIWltcG9ydGFudH0ucHYgcHJle21heC1oZWlnaHQ6bm9uZX19CgoKLnNoZWV0Pi5zdGljayB7cG9zaXRpb246c3RhdGljO3BhZGRpbmc6M3B4IDB9Ci5zaGVldD4uc3RpY2sgLm5vdGljZTplbXB0eSB7ZGlzcGxheTpub25lfQouc2hlZXQ+LnBhbmVsOmhhcygucHYpPmgyIHtwb3NpdGlvbjphYnNvbHV0ZTt3aWR0aDoxcHg7aGVpZ2h0OjFweDtvdmVyZmxvdzpoaWRkZW47Y2xpcC1wYXRoOmluc2V0KDUwJSl9Ci5wdiAucHYtZG9jIC5wdi1zY3JvbGwge3dpZHRoOjEwMCV9Ci5wdiAucHYtZG9jIHRib2R5LC5wdiAucHYtZG9jIHRkLC5wdiAucHYtZG9jIHRoIHt2ZXJ0aWNhbC1hbGlnbjp0b3B9Ci5wdiAucHYtZG9jIC5wdi1zY3JvbGwgdHI6Zmlyc3QtY2hpbGQge2JhY2tncm91bmQ6I2UzZWZlOX0KQG1lZGlhIChtYXgtd2lkdGg6NjgwcHgpewogIC5zaGVldD4uc3RpY2sgLmZsZXgge2dhcDo0cHh9CiAgLnNoZWV0Pi5zdGljayAuZmxleCBidXR0b24ge3BhZGRpbmc6OHB4O2ZvbnQtc2l6ZToxMnB4fQogIC5zaGVldD4uc3ByZWFkIC5leWVicm93IHtmb250LXNpemU6MTBweDtsZXR0ZXItc3BhY2luZzouMDRlbX0KICAuc2hlZXQ+LnNwcmVhZCAuYmFkZ2Uge2ZvbnQtc2l6ZToxMHB4fQogIC5wdiAucHYtZG9jIHRkLC5wdiAucHYtZG9jIHRoIHtwYWRkaW5nOjVweDtmb250LXNpemU6MTJweH0KICAucHYgLnB2LWRvYyB0YWJsZSB7bWluLXdpZHRoOjMxMHB4fQogIC5wdiAucHYtZG9jIHttYXgtd2lkdGg6MTAwJTtkaXNwbGF5OmdyaWQ7Z3JpZC10ZW1wbGF0ZS1jb2x1bW5zOm1pbm1heCgwLDFmcil9Cn0KLnB2IC5wdi1kb2Mge21heC13aWR0aDptaW4oMTAwJSw4OGNoKTttYXJnaW4tbGVmdDphdXRvO21hcmdpbi1yaWdodDphdXRvO3dpZHRoOjEwMCU7cGFkZGluZzowIDEwcHggMjRweH0KLnB2IG5hdiBidXR0b25bYXJpYS1wcmVzc2VkPXRydWVdIHtiYWNrZ3JvdW5kOiNkZmY0ZTk7Y29sb3I6IzA3NTM0MDtib3JkZXItY29sb3I6I2JmZWJkNn0KLnB2IC5wdi1kb2MgaDM6Zmlyc3QtY2hpbGQge2ZvbnQtc2l6ZTpjbGFtcCgyMXB4LDN2dywyNnB4KTtsaW5lLWhlaWdodDoxLjIxO2xldHRlci1zcGFjaW5nOi0uMDNlbX0KLnB2IC5wdi1kb2MgaDM6bm90KDpmaXJzdC1jaGlsZCkge21hcmdpbi10b3A6MTZweDtsZXR0ZXItc3BhY2luZzotLjAyZW07Y29sb3I6IzA3NTM0MH0KLnB2IC5wdi1kb2MgdGQ6Zmlyc3QtY2hpbGQsLnB2IC5wdi1kb2MgdGg6Zmlyc3QtY2hpbGQge3dpZHRoOjIzJX0KLnB2IC5wdi1kb2MgdGg6bnRoLWNoaWxkKDIpOm5vdCg6bGFzdC1jaGlsZCkge3dpZHRoOjI1JX0KLnB2IC5wdi1kb2MgdGQ6Zmlyc3QtY2hpbGQge2ZvbnQtd2VpZ2h0OjYwMH0KLnB2IC5wdi1kb2MgdGQsLnB2IC5wdi1kb2MgdGgge2ZvbnQtc2l6ZToxNHB4O2JvcmRlcjowO2JvcmRlci1ib3R0b206MXB4IHNvbGlkICNkNWUwZGN9Ci5wdiAucHYtZG9jIHRyOmhvdmVyIHtiYWNrZ3JvdW5kOiNlYmYzZWV9CkBtZWRpYSAobWF4LXdpZHRoOjY4MHB4KXsKICAucHYgLnB2LWRvYyB7cGFkZGluZzowIDAgMTZweH0KICAucHYgLnB2LWRvYyAucHYtc2Nyb2xsIHRhYmxlIHtkaXNwbGF5OmdyaWQ7bWluLXdpZHRoOjA7Z2FwOjEycHh9CiAgLnB2IC5wdi1kb2MgdHI6Zmlyc3QtY2hpbGQge2Rpc3BsYXk6bm9uZX0KICAucHYgLnB2LWRvYyB0ciB7ZGlzcGxheTpncmlkO2JvcmRlci1yYWRpdXM6MTBweDtiYWNrZ3JvdW5kOndoaXRlO3BhZGRpbmc6MTNweCAxNXB4O2dhcDo2cHh9CiAgLnB2IC5wdi1kb2MgdGQge2Rpc3BsYXk6YmxvY2s7Ym9yZGVyOm5vbmU7cGFkZGluZzowO3dpZHRoOjEwMCUhaW1wb3J0YW50fQogIC5wdiAucHYtZG9jIHRkOmZpcnN0LWNoaWxkIHtmb250LXNpemU6MTZweDtjb2xvcjojMDc1MzQwfQogIC5wdiAucHYtZG9jIHRkOm50aC1jaGlsZCgyKTpub3QoOmxhc3QtY2hpbGQpIHtmb250LXdlaWdodDo2MDB9Cn0KLnB2IC5wdi1yYWlsOm5vdChbaGlkZGVuXSl7ZGlzcGxheTpncmlkO2dyaWQtdGVtcGxhdGUtY29sdW1uczpyZXBlYXQoYXV0by1maXQsbWlubWF4KG1pbigxMjZweCwxMDAlKSwxZnIpKTtnYXA6N3B4fS5wdiAucHYgLnB2LWhlcm97Z2FwOjIwcHh9LnB2Pi5wdi1zdGFnZT4ucHY+LnB2LXN0YWdlPi5wdi1oZXJve3BhZGRpbmctYm90dG9tOjEwcHh9CkBtZWRpYSAobWF4LXdpZHRoOjY4MHB4KXsKICAucHYgLnB2LXJhaWw6bm90KFtoaWRkZW5dKTpoYXMoOm50aC1jaGlsZCgzKTpsYXN0LWNoaWxkKXtncmlkLXRlbXBsYXRlLWNvbHVtbnM6cmVwZWF0KDMsbWlubWF4KDAsMWZyKSk7Z2FwOjRweH0KICAucHYgLnB2LXJhaWwgYnV0dG9ue2ZvbnQtc2l6ZToxMnB4O3BhZGRpbmc6NHB4fQogIC5wdiBuYXY6aGFzKDpudGgtY2hpbGQoNSk6bGFzdC1jaGlsZCl7ZGlzcGxheTpncmlkO2dyaWQtdGVtcGxhdGUtY29sdW1uczpyZXBlYXQoNixtaW5tYXgoMCwxZnIpKTtnYXA6NHB4fQogIC5wdiBuYXY6aGFzKDpudGgtY2hpbGQoNSk6bGFzdC1jaGlsZCkgYnV0dG9ue2dyaWQtY29sdW1uOnNwYW4gMjtmb250LXNpemU6MTJweDtwYWRkaW5nOjRweH0KICAucHYgbmF2Omhhcyg6bnRoLWNoaWxkKDUpOmxhc3QtY2hpbGQpIGJ1dHRvbjpudGgtbGFzdC1jaGlsZCgtbisyKXtncmlkLWNvbHVtbjpzcGFuIDN9Cn0KCjwvc3R5bGU+PC9oZWFkPjxib2R5PjxtYWluIGNsYXNzPSJzaGVldCBzdGFjayI+PC9tYWluPjxzY3JpcHQgaWQ9InBheWxvYWQiIHR5cGU9ImFwcGxpY2F0aW9uL2pzb24iPkBAUEFZTE9BREBAPC9zY3JpcHQ+PHNjcmlwdD4idXNlIHN0cmljdCI7Cmdsb2JhbFRoaXMuU1ZHRG9jID0gKCgpID0+IHsKICBjb25zdCBlbmMgPSBuZXcgVGV4dEVuY29kZXIoKSwKICAgIGRlYyA9IG5ldyBUZXh0RGVjb2RlcigidXRmLTgiLCB7IGZhdGFsOiB0cnVlIH0pOwogIGNvbnN0IHNlY3Rpb25zID0gewogICAgZm9ybTogIkZvcm11bGFyeiIsCiAgICBjaGVja2xpc3Q6ICJMaXN0YSBrb250cm9sbmEiLAogICAgdGFibGU6ICJUYWJlbGEiLAogICAgZmlsZXM6ICJQbGlraSIsCiAgICBub3RlczogIk5vdGF0a2kiLAogICAgdGltZWxpbmU6ICJIaXN0b3JpYSIsCiAgICBjaGF0OiAiUm96bW93YSIsCiAgfTsKICBjb25zdCBrZXlzID0gWwogICAgInRpdGxlIiwKICAgICJjYXRlZ29yeSIsCiAgICAidGFncyIsCiAgICAibW9kdWxlcyIsCiAgICAiZmllbGRzIiwKICAgICJjb2x1bW5zIiwKICAgICJ0YXNrcyIsCiAgICAicHJvdGVjdGlvbiIsCiAgXTsKICBjb25zdCBtYXhGaWxlcyA9IDMyLAogICAgbWF4Qnl0ZXMgPSAxMiAqIDEwMjQgKiogMjsKICBmdW5jdGlvbiBlbnN1cmUoeCwgcykgewogICAgaWYgKCF4KSB0aHJvdyBFcnJvcihzKTsKICB9CiAgZnVuY3Rpb24gdGV4dChzLCBuID0gODQpIHsKICAgIHJldHVybiAoCiAgICAgIHR5cGVvZiBzID09PSAic3RyaW5nIiAmJgogICAgICBzLmxlbmd0aCA+IDAgJiYKICAgICAgcy5sZW5ndGggPD0gbiAmJgogICAgICBzID09PSBzLnRyaW0oKSAmJgogICAgICAhL1tcdTAwMDAtXHUwMDFmXHUwMDdmLVx1MDA5Zlx1MjAyOFx1MjAyOVx1MjAyYS1cdTIwMmVcdTIwNjYtXHUyMDY5XHVkODAwLVx1ZGZmZl0vdS50ZXN0KAogICAgICAgIHMsCiAgICAgICkKICAgICk7CiAgfQogIGZ1bmN0aW9uIG5hbWUocykgewogICAgcmV0dXJuICgKICAgICAgdGV4dChzLCAxMjgpICYmCiAgICAgICEvW1xcLzoqPyI8PnxdLy50ZXN0KHMpICYmCiAgICAgICEvWy4gXSQvLnRlc3QocykgJiYKICAgICAgIS9eKGNvbnxudWx8cHJufGF1eHxjb21cZHxscHRcZCkoXC58JCkvaS50ZXN0KHMpCiAgICApOwogIH0KICBmdW5jdGlvbiBsaXN0KGEsIG4sIG1heCA9IDE4KSB7CiAgICByZXR1cm4gKAogICAgICBBcnJheS5pc0FycmF5KGEpICYmCiAgICAgIGEubGVuZ3RoIDw9IG1heCAmJgogICAgICBhLmV2ZXJ5KChzKSA9PiB0ZXh0KHMsIG4pKSAmJgogICAgICBuZXcgU2V0KGEubWFwKChzKSA9PiBzLnRvTG93ZXJDYXNlKCkpKS5zaXplID09PSBhLmxlbmd0aAogICAgKTsKICB9CiAgZnVuY3Rpb24gY2hlY2socCkgewogICAgZW5zdXJlKAogICAgICBwICYmCiAgICAgICAgdHlwZW9mIHAgPT09ICJvYmplY3QiICYmCiAgICAgICAgT2JqZWN0LmtleXMocCkubGVuZ3RoID09PSBrZXlzLmxlbmd0aCAmJgogICAgICAgIGtleXMuZXZlcnkoKGspID0+IE9iamVjdC5oYXNPd24ocCwgaykpLAogICAgICAiRFNMMDEgwrcgTmllem5hbmUgbHViIGJyYWt1asSFY2UgcG9sYSIsCiAgICApOwogICAgZW5zdXJlKAogICAgICBuYW1lKHAudGl0bGUpICYmCiAgICAgICAgdGV4dChwLmNhdGVnb3J5LCAzNikgJiYKICAgICAgICBsaXN0KHAudGFncywgMjgsIDgpICYmCiAgICAgICAgcC50YWdzLmxlbmd0aCwKICAgICAgIkRTTDAyIMK3IFNwcmF3ZMW6IHR5dHXFgiwga2F0ZWdvcmnEmSBpIHRhZ2kiLAogICAgKTsKICAgIGVuc3VyZSgKICAgICAgWyJwdWJsaWMiLCAic2VhbGVkIl0uaW5jbHVkZXMocC5wcm90ZWN0aW9uKSwKICAgICAgIkRTTDAzIMK3IFd5YmllcnogcHVibGljIGx1YiBzZWFsZWQiLAogICAgKTsKICAgIGVuc3VyZSgKICAgICAgbGlzdChwLm1vZHVsZXMsIDIwLCA3KSAmJgogICAgICAgIHAubW9kdWxlcy5sZW5ndGggJiYKICAgICAgICBwLm1vZHVsZXMuZXZlcnkoKGspID0+IE9iamVjdC5oYXNPd24oc2VjdGlvbnMsIGspKSwKICAgICAgIkRTTDA0IMK3IE5pZXByYXdpZMWCb3dhIGxpc3RhIG1vZHXFgsOzdyIsCiAgICApOwogICAgZm9yIChjb25zdCBbbSwgaywgbiwgY291bnRdIG9mIFsKICAgICAgWyJ0YWJsZSIsICJjb2x1bW5zIiwgNDQsIDEwXSwKICAgICAgWyJmb3JtIiwgImZpZWxkcyIsIDY0LCAxNl0sCiAgICAgIFsiY2hlY2tsaXN0IiwgInRhc2tzIiwgMTI4LCAyNF0sCiAgICBdKQogICAgICBlbnN1cmUoCiAgICAgICAgbGlzdChwW2tdLCBuLCBjb3VudCkgJiYgISFwW2tdLmxlbmd0aCA9PT0gcC5tb2R1bGVzLmluY2x1ZGVzKG0pLAogICAgICAgICJEU0wwNSDCtyBNb2R1xYIgIiArCiAgICAgICAgICBtICsKICAgICAgICAgICIgd3ltYWdhIHfFgmFzbmVqIGxpc3R5ICIgKwogICAgICAgICAgayArCiAgICAgICAgICAiLiBTcHJhd2TFuiB0ZcW8IGR1cGxpa2F0eS4iLAogICAgICApOwogICAgcmV0dXJuIE9iamVjdC5mcm9tRW50cmllcyhrZXlzLm1hcCgoaykgPT4gW2ssIHBba11dKSk7CiAgfQogIGNvbnN0IGhlYWQgPSBbCiAgICAiRE9DVU1FTlQgU1ZHRE9DIiwKICAgICJWRVJTSU9OIDIiLAogICAgIkxBTkdVQUdFIFBMIiwKICAgICJNT0RFIFNUUklDVCIsCiAgICAnUFVSUE9TRSAiUHJ6ZW5vxZtueSBkb2t1bWVudCBTVkdEb2MiJywKICAgICdQT0xJQ1kgInN2Z2RvYy5zdHVkaW8vdjEiJywKICAgICJQUk9GSUxFIEFSVElGQUNUIiwKICBdOwogIGNvbnN0IHRhaWwgPSBbCiAgICAiRU5EIiwKICAgICJSVUxFIEJVSUxEIFRZUEUgUkVRVUlSRUQiLAogICAgIldIRU4gSU5QVVQuVkFMSUQgPSAxIiwKICAgICdETyBBTExPVyAiYXNzZW1ibGUiJywKICBdOwogIGZ1bmN0aW9uIHBvbGljeShwKSB7CiAgICBjaGVjayhwKTsKICAgIHJldHVybiBbCiAgICAgIC4uLmhlYWQsCiAgICAgIC4uLmtleXMubWFwKChrKSA9PiAiICAiICsgay50b1VwcGVyQ2FzZSgpICsgIiA9ICIgKyBKU09OLnN0cmluZ2lmeShwW2tdKSksCiAgICAgIC4uLnRhaWwsCiAgICAgICIiLAogICAgXS5qb2luKCJcbiIpOwogIH0KICBmdW5jdGlvbiBwYXJzZShzKSB7CiAgICBlbnN1cmUoCiAgICAgIHR5cGVvZiBzID09PSAic3RyaW5nIiAmJiBzLmxlbmd0aCA8IDE2Mzg0LAogICAgICAiRFNMMDYgwrcgWmEgZMWCdWdpIGRva3VtZW50IiwKICAgICk7CiAgICBjb25zdCBsaW5lcyA9IHMKICAgICAgICAudHJpbSgpCiAgICAgICAgLnJlcGxhY2VBbGwoIlxyXG4iLCAiXG4iKQogICAgICAgIC5zcGxpdCgiXG4iKQogICAgICAgIC5tYXAoKGwpID0+IGwudHJpbSgpKSwKICAgICAgcCA9IHt9OwogICAgZm9yIChjb25zdCBsIG9mIGhlYWQpCiAgICAgIGVuc3VyZShsaW5lcy5zaGlmdCgpID09PSBsLCAiRFNMMDcgwrcgT2N6ZWtpd2FubyAiICsgbCk7CiAgICBmb3IgKGNvbnN0IGsgb2Yga2V5cykgewogICAgICBsZXQgbCA9IGxpbmVzLnNoaWZ0KCkgfHwgIiIsCiAgICAgICAgcHJlZml4ID0gay50b1VwcGVyQ2FzZSgpICsgIiA9ICI7CiAgICAgIGVuc3VyZShsLnN0YXJ0c1dpdGgocHJlZml4KSwgIkRTTDA4IMK3IE9jemVraXdhbm8gIiArIHByZWZpeCk7CiAgICAgIHRyeSB7CiAgICAgICAgcFtrXSA9IEpTT04ucGFyc2UobC5zbGljZShwcmVmaXgubGVuZ3RoKSk7CiAgICAgIH0gY2F0Y2ggewogICAgICAgIHRocm93IEVycm9yKCJEU0wwOSDCtyBTcHJhd2TFuiBKU09OIHcgIiArIGspOwogICAgICB9CiAgICB9CiAgICBlbnN1cmUoCiAgICAgIGxpbmVzLmpvaW4oIlxuIikgPT09IHRhaWwuam9pbigiXG4iKSwKICAgICAgIkRTTDEwIMK3IE5pZW9ic8WCdWdpd2FuYSByZWd1xYJhIGx1YiBha2NqYSIsCiAgICApOwogICAgcmV0dXJuIGNoZWNrKHApOwogIH0KICBmdW5jdGlvbiBiNjQoYSkgewogICAgbGV0IHMgPSAiIjsKICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYS5sZW5ndGg7IGkgKz0gMjQ1NzYpCiAgICAgIHMgKz0gYnRvYShTdHJpbmcuZnJvbUNoYXJDb2RlKC4uLmEuc3ViYXJyYXkoaSwgaSArIDI0NTc2KSkpOwogICAgcmV0dXJuIHM7CiAgfQogIGZ1bmN0aW9uIGJ5dGVzKHMpIHsKICAgIGlmIChVaW50OEFycmF5LmZyb21CYXNlNjQpIHJldHVybiBVaW50OEFycmF5LmZyb21CYXNlNjQocyk7CiAgICBjb25zdCByYXc9YXRvYihzKSwgb3V0PW5ldyBVaW50OEFycmF5KHJhdy5sZW5ndGgpOwogICAgZm9yKGxldCBpPTA7aTxyYXcubGVuZ3RoO2krKylvdXRbaV09cmF3LmNoYXJDb2RlQXQoaSk7CiAgICByZXR1cm4gb3V0OwogIH0KICBjb25zdCBoZXggPSAoYSkgPT4KICAgICAgQXJyYXkuZnJvbShhLCAoYykgPT4gYy50b1N0cmluZygxNikucGFkU3RhcnQoMiwgIjAiKSkuam9pbigiIiksCiAgICBybmQgPSAobikgPT4gY3J5cHRvLmdldFJhbmRvbVZhbHVlcyhuZXcgVWludDhBcnJheShuKSksCiAgICBzaGEgPSBhc3luYyAoYSkgPT4KICAgICAgaGV4KG5ldyBVaW50OEFycmF5KGF3YWl0IGNyeXB0by5zdWJ0bGUuZGlnZXN0KCJTSEEtMjU2IiwgYSkpKTsKICBhc3luYyBmdW5jdGlvbiB6aXAoYSwgcmV2ZXJzZSA9IGZhbHNlKSB7CiAgICBsZXQgciA9IG5ldyBCbG9iKFthXSkKICAgICAgICAuc3RyZWFtKCkKICAgICAgICAucGlwZVRocm91Z2goCiAgICAgICAgICByZXZlcnNlCiAgICAgICAgICAgID8gbmV3IERlY29tcHJlc3Npb25TdHJlYW0oImd6aXAiKQogICAgICAgICAgICA6IG5ldyBDb21wcmVzc2lvblN0cmVhbSgiZ3ppcCIpLAogICAgICAgICkKICAgICAgICAuZ2V0UmVhZGVyKCksCiAgICAgIHBhcnRzID0gW10sCiAgICAgIG4gPSAwOwogICAgZm9yICg7OykgewogICAgICBsZXQgeCA9IGF3YWl0IHIucmVhZCgpOwogICAgICBpZiAoeC5kb25lKSBicmVhazsKICAgICAgaWYgKChuICs9IHgudmFsdWUubGVuZ3RoKSA+IDIwICogMTAyNCAqKiAyKSB7CiAgICAgICAgYXdhaXQgci5jYW5jZWwoKTsKICAgICAgICB0aHJvdyBFcnJvcigiU0laRSDCtyBQcnpla3JvY3pvbm8gbGltaXQgcm96cGFrb3dhbmlhIik7CiAgICAgIH0KICAgICAgcGFydHMucHVzaCh4LnZhbHVlKTsKICAgIH0KICAgIHJldHVybiBuZXcgVWludDhBcnJheShhd2FpdCBuZXcgQmxvYihwYXJ0cykuYXJyYXlCdWZmZXIoKSk7CiAgfQogIGFzeW5jIGZ1bmN0aW9uIGNyeXB0KGEsIHBhc3N3b3JkLCBzYWx0LCBpdiwgbW9kZSkgewogICAgZW5zdXJlKAogICAgICB0eXBlb2YgcGFzc3dvcmQgPT09ICJzdHJpbmciICYmCiAgICAgICAgQXJyYXkuZnJvbShwYXNzd29yZCkubGVuZ3RoID49IDEyICYmCiAgICAgICAgQXJyYXkuZnJvbShwYXNzd29yZCkubGVuZ3RoIDw9IDI1NiwKICAgICAgIktFWSDCtyBIYXPFgm8gbXVzaSBtaWXEhyBvZCAxMiBkbyAyNTYgem5ha8OzdyIsCiAgICApOwogICAgY29uc3Qga2V5ID0gYXdhaXQgY3J5cHRvLnN1YnRsZS5pbXBvcnRLZXkoCiAgICAgICJyYXciLAogICAgICBlbmMuZW5jb2RlKHBhc3N3b3JkKSwKICAgICAgIlBCS0RGMiIsCiAgICAgIGZhbHNlLAogICAgICBbImRlcml2ZUtleSJdLAogICAgKTsKICAgIGNvbnN0IGFlcyA9IGF3YWl0IGNyeXB0by5zdWJ0bGUuZGVyaXZlS2V5KAogICAgICB7IG5hbWU6ICJQQktERjIiLCBoYXNoOiAiU0hBLTI1NiIsIGl0ZXJhdGlvbnM6IDYwMDAwMCwgc2FsdCB9LAogICAgICBrZXksCiAgICAgIHsgbmFtZTogIkFFUy1HQ00iLCBsZW5ndGg6IDI1NiB9LAogICAgICBmYWxzZSwKICAgICAgW21vZGVdLAogICAgKTsKICAgIHJldHVybiBuZXcgVWludDhBcnJheSgKICAgICAgYXdhaXQgY3J5cHRvLnN1YnRsZVttb2RlXSgKICAgICAgICB7CiAgICAgICAgICBuYW1lOiAiQUVTLUdDTSIsCiAgICAgICAgICBpdiwKICAgICAgICAgIGFkZGl0aW9uYWxEYXRhOiBlbmMuZW5jb2RlKCJTVkdEb2MvY29sbGVjdGlvbi92MSIpLAogICAgICAgIH0sCiAgICAgICAgYWVzLAogICAgICAgIGEsCiAgICAgICksCiAgICApOwogIH0KICBmdW5jdGlvbiBpbml0aWFsKHApIHsKICAgIHJldHVybiB7CiAgICAgIGZpZWxkczogcC5maWVsZHMubWFwKCgpID0+ICIiKSwKICAgICAgdGFza3M6IHAudGFza3MubWFwKCgpID0+IGZhbHNlKSwKICAgICAgcm93czogW10sCiAgICAgIG5vdGVzOiAiIiwKICAgICAgY2hhdDogW10sCiAgICAgIHRpbWVsaW5lOiBbXSwKICAgIH07CiAgfQogIGZ1bmN0aW9uIHZhbGlkU3RhdGUocCwgcykgewogICAgY29uc3Qgc3RyID0gKGEpID0+IHR5cGVvZiBhID09PSAic3RyaW5nIiAmJiBhLmxlbmd0aCA8PSAxMjAwMDsKICAgIGVuc3VyZSgKICAgICAgcyAmJgogICAgICAgIE9iamVjdC5rZXlzKHMpLnNvcnQoKS5qb2luKCkgPT09CiAgICAgICAgICBPYmplY3Qua2V5cyhpbml0aWFsKHApKS5zb3J0KCkuam9pbigpICYmCiAgICAgICAgQXJyYXkuaXNBcnJheShzLmZpZWxkcykgJiYKICAgICAgICBzLmZpZWxkcy5sZW5ndGggPT09IHAuZmllbGRzLmxlbmd0aCAmJgogICAgICAgIHMuZmllbGRzLmV2ZXJ5KHN0cikgJiYKICAgICAgICBBcnJheS5pc0FycmF5KHMudGFza3MpICYmCiAgICAgICAgcy50YXNrcy5sZW5ndGggPT09IHAudGFza3MubGVuZ3RoICYmCiAgICAgICAgcy50YXNrcy5ldmVyeSgoeCkgPT4gdHlwZW9mIHggPT09ICJib29sZWFuIikgJiYKICAgICAgICBBcnJheS5pc0FycmF5KHMucm93cykgJiYKICAgICAgICBzLnJvd3MubGVuZ3RoIDw9IDMwMCAmJgogICAgICAgIHMucm93cy5ldmVyeSgKICAgICAgICAgIChhKSA9PgogICAgICAgICAgICBBcnJheS5pc0FycmF5KGEpICYmIGEubGVuZ3RoID09PSBwLmNvbHVtbnMubGVuZ3RoICYmIGEuZXZlcnkoc3RyKSwKICAgICAgICApICYmCiAgICAgICAgc3RyKHMubm90ZXMpICYmCiAgICAgICAgW3MuY2hhdCwgcy50aW1lbGluZV0uZXZlcnkoCiAgICAgICAgICAoYSkgPT4KICAgICAgICAgICAgQXJyYXkuaXNBcnJheShhKSAmJgogICAgICAgICAgICBhLmxlbmd0aCA8PSAzMDAgJiYKICAgICAgICAgICAgYS5ldmVyeSgKICAgICAgICAgICAgICAoaXRlbSkgPT4KICAgICAgICAgICAgICAgIEFycmF5LmlzQXJyYXkoaXRlbSkgJiYgaXRlbS5sZW5ndGggPT09IDMgJiYgaXRlbS5ldmVyeShzdHIpLAogICAgICAgICAgICApLAogICAgICAgICkgJiYKICAgICAgICBlbmMuZW5jb2RlKEpTT04uc3RyaW5naWZ5KHMpKS5sZW5ndGggPD0gNTI0Mjg4LAogICAgICAiU1RBVEUgwrcgUHJ6ZWtyb2N6b255IGxpbWl0IGx1YiB1c3prb2R6b25lIGRhbmUiLAogICAgKTsKICAgIGVuc3VyZSgKICAgICAgKCFzLnJvd3MubGVuZ3RoIHx8IHAubW9kdWxlcy5pbmNsdWRlcygidGFibGUiKSkgJiYKICAgICAgICAoIXMubm90ZXMgfHwgcC5tb2R1bGVzLmluY2x1ZGVzKCJub3RlcyIpKSAmJgogICAgICAgICghcy5jaGF0Lmxlbmd0aCB8fCBwLm1vZHVsZXMuaW5jbHVkZXMoImNoYXQiKSkgJiYKICAgICAgICAoIXMudGltZWxpbmUubGVuZ3RoIHx8IHAubW9kdWxlcy5pbmNsdWRlcygidGltZWxpbmUiKSksCiAgICAgICJTVEFURSDCtyBVa3J5dGUgZGFuZSBiZXogbW9kdcWCdSIsCiAgICApOwogIH0KICBmdW5jdGlvbiBmaWxlc09rKHAsIGZpbGVzKSB7CiAgICBlbnN1cmUoCiAgICAgICFmaWxlcy5sZW5ndGggfHwgcC5tb2R1bGVzLmluY2x1ZGVzKCJmaWxlcyIpLAogICAgICAiRklMRVMgwrcgRG9kYWogbW9kdcWCIGZpbGVzIGRvIHBsYW51IiwKICAgICk7CiAgICBsZXQgbmFtZXMgPSBuZXcgU2V0KFsic3ZnZG9jLnBvbGljeSIsICJzdmdkb2Mtc3RhdGUuanNvbiJdKSwKICAgICAgbiA9IDA7CiAgICBlbnN1cmUoZmlsZXMubGVuZ3RoIDw9IG1heEZpbGVzLCAiRklMRVMgwrcgTWFrc3ltYWxuaWUgMzIgcGxpa2kiKTsKICAgIGZvciAobGV0IGYgb2YgZmlsZXMpIHsKICAgICAgbGV0IGsgPSBmLm5hbWUubm9ybWFsaXplKCJORkMiKS50b0xvd2VyQ2FzZSgpOwogICAgICBlbnN1cmUoCiAgICAgICAgbmFtZShmLm5hbWUpICYmICFuYW1lcy5oYXMoaykgJiYgZi5kYXRhIGluc3RhbmNlb2YgVWludDhBcnJheSwKICAgICAgICAiRklMRVMgwrcgUG93dMOzcnpvbmEsIHphc3RyemXFvG9uYSBsdWIgbmllZG96d29sb25hIG5hendhIiwKICAgICAgKTsKICAgICAgbmFtZXMuYWRkKGspOwogICAgICBuICs9IGYuZGF0YS5sZW5ndGg7CiAgICB9CiAgICBlbnN1cmUobiA8PSBtYXhCeXRlcywgIlNJWkUgwrcgTGltaXQgemHFgsSFY3puaWvDs3cgdG8gMTIgTWlCIik7CiAgfQogIGFzeW5jIGZ1bmN0aW9uIHBhY2socCwgZmlsZXMgPSBbXSwgcHdkID0gIiIsIHN0YXRlID0gaW5pdGlhbChwKSkgewogICAgY2hlY2socCk7CiAgICB2YWxpZFN0YXRlKHAsIHN0YXRlKTsKICAgIGZpbGVzT2socCwgZmlsZXMpOwogICAgZW5zdXJlKGNyeXB0by5zdWJ0bGUsICJIVFRQUyDCtyBPdHfDs3J6IGxva2FsbmllIGx1YiBwcnpleiBIVFRQUyIpOwogICAgY29uc3Qgc2VhbGVkID0gcC5wcm90ZWN0aW9uID09PSAic2VhbGVkIjsKICAgIGVuc3VyZShzZWFsZWQgfHwgIXB3ZCwgIktFWSDCtyBQbGFuIHB1YmxpY3pueSBuaWUgcHJ6eWptdWplIGhhc8WCYSIpOwogICAgY29uc3Qgc3RhbXAgPSBuZXcgRGF0ZSgpLnRvSVNPU3RyaW5nKCksCiAgICAgIGl0ZW1zID0gWwogICAgICAgIHsgbmFtZTogInN2Z2RvYy5wb2xpY3kiLCBkYXRhOiBlbmMuZW5jb2RlKHBvbGljeShwKSkgfSwKICAgICAgICB7IG5hbWU6ICJzdmdkb2Mtc3RhdGUuanNvbiIsIGRhdGE6IGVuYy5lbmNvZGUoSlNPTi5zdHJpbmdpZnkoc3RhdGUpKSB9LAogICAgICAgIC4uLmZpbGVzLAogICAgICBdOwogICAgY29uc3QgbW9kZWwgPSB7CiAgICAgIHNjaGVtYTogInN2Z2RvYy5jb2xsZWN0aW9uLzEiLAogICAgICBpZDogaGV4KHJuZCgxNikpLAogICAgICB0aXRsZTogcC50aXRsZSwKICAgICAgZmlsZXM6IFtdLAogICAgICBzaWduYXR1cmVzOiBbXSwKICAgIH07CiAgICBmb3IgKGxldCB7IG5hbWUsIGRhdGEgfSBvZiBpdGVtcykKICAgICAgbW9kZWwuZmlsZXMucHVzaCh7CiAgICAgICAgaWQ6IGhleChybmQoMTYpKSwKICAgICAgICBuYW1lLAogICAgICAgIHZlcnNpb25zOiBbeyBkYXRlOiBzdGFtcCwgc2hhMjU2OiBhd2FpdCBzaGEoZGF0YSksIGRhdGE6IGI2NChkYXRhKSB9XSwKICAgICAgfSk7CiAgICBjb25zdCB6ID0gYXdhaXQgemlwKGVuYy5lbmNvZGUoSlNPTi5zdHJpbmdpZnkobW9kZWwpKSk7CiAgICBpZiAoIXNlYWxlZCkgcmV0dXJuICJTRFBVQkxJQzEuIiArIGI2NCh6KTsKICAgIGNvbnN0IHNhbHQgPSBybmQoMTYpLAogICAgICBpdiA9IHJuZCgxMiksCiAgICAgIGNpcGhlciA9IGF3YWl0IGNyeXB0KHosIHB3ZCwgc2FsdCwgaXYsICJlbmNyeXB0Iik7CiAgICByZXR1cm4gKAogICAgICAiU0RDMS4iICsKICAgICAgYjY0KG5ldyBVaW50OEFycmF5KGF3YWl0IG5ldyBCbG9iKFtzYWx0LCBpdiwgY2lwaGVyXSkuYXJyYXlCdWZmZXIoKSkpCiAgICApOwogIH0KICBmdW5jdGlvbiB0b2tlbihzdmcpIHsKICAgIGVuc3VyZSgKICAgICAgdHlwZW9mIHN2ZyA9PT0gInN0cmluZyIgJiYgc3ZnLmxlbmd0aCA8IDI4MDAwMDAwLAogICAgICAiU0laRSDCtyBaYnl0IGR1xbx5IHBsaWsiLAogICAgKTsKICAgIGxldCBzdGFydCA9ICc8bWV0YWRhdGEgaWQ9InN2Z2RvYy1jb2xsZWN0aW9uIj4nLAogICAgICBpID0gc3ZnLmluZGV4T2Yoc3RhcnQpLAogICAgICBqID0gc3ZnLmluZGV4T2YoIjwvbWV0YWRhdGE+IiwgaSk7CiAgICBlbnN1cmUoCiAgICAgIGkgPj0gMCAmJiBqID4gaSAmJiBzdmcubGFzdEluZGV4T2Yoc3RhcnQpID09PSBpLAogICAgICAiT1BFTiDCtyBPY3pla2l3YW5vIFNWR0RvYyBTdHVkaW8iLAogICAgKTsKICAgIGxldCB0ID0gc3ZnLnNsaWNlKGkgKyBzdGFydC5sZW5ndGgsIGopOwogICAgZW5zdXJlKAogICAgICAvXihTREMxfFNEUFVCTElDMSlcLltBLVphLXowLTkrL10rPSokLy50ZXN0KHQpLAogICAgICAiT1BFTiDCtyBOaWV6bmFueSBmb3JtYXQiLAogICAgKTsKICAgIHJldHVybiB0OwogIH0KICBhc3luYyBmdW5jdGlvbiBvcGVuKHQsIHB3ZCA9ICIiKSB7CiAgICBsZXQgc2VhbGVkID0gdC5zdGFydHNXaXRoKCJTREMxLiIpLAogICAgICByYXcgPSBieXRlcyh0LnNsaWNlKHQuaW5kZXhPZigiLiIpICsgMSkpOwogICAgZW5zdXJlKHNlYWxlZCB8fCB0LnN0YXJ0c1dpdGgoIlNEUFVCTElDMS4iKSwgIk9QRU4gwrcgTmllem5hbnkgZm9ybWF0Iik7CiAgICBpZiAoc2VhbGVkKQogICAgICB0cnkgewogICAgICAgIHJhdyA9IGF3YWl0IGNyeXB0KAogICAgICAgICAgcmF3LnNsaWNlKDI4KSwKICAgICAgICAgIHB3ZCwKICAgICAgICAgIHJhdy5zbGljZSgwLCAxNiksCiAgICAgICAgICByYXcuc2xpY2UoMTYsIDI4KSwKICAgICAgICAgICJkZWNyeXB0IiwKICAgICAgICApOwogICAgICB9IGNhdGNoIHsKICAgICAgICB0aHJvdyBFcnJvcigiS0VZIMK3IELFgsSZZG5lIGhhc8WCbyBsdWIgdXN6a29kem9ueSBrb250ZW5lciIpOwogICAgICB9CiAgICBjb25zdCBtb2RlbCA9IEpTT04ucGFyc2UoZGVjLmRlY29kZShhd2FpdCB6aXAocmF3LCB0cnVlKSkpOwogICAgZW5zdXJlKAogICAgICBtb2RlbC5zY2hlbWEgPT09ICJzdmdkb2MuY29sbGVjdGlvbi8xIiAmJgogICAgICAgIEFycmF5LmlzQXJyYXkobW9kZWwuZmlsZXMpICYmCiAgICAgICAgbW9kZWwuZmlsZXMubGVuZ3RoID49IDIgJiYKICAgICAgICBtb2RlbC5maWxlcy5sZW5ndGggPD0gMzQgJiYKICAgICAgICBtb2RlbC5zaWduYXR1cmVzPy5sZW5ndGggPT09IDAsCiAgICAgICJPUEVOIMK3IEtvbGVrY2plIHBvZHBpc2FuZSBvdHfDs3J6IHcgY3p5dG5pa3Uga29sZWtjamkiLAogICAgKTsKICAgIGxldCBmaWxlcyA9IFtdOwogICAgZm9yIChjb25zdCBmIG9mIG1vZGVsLmZpbGVzKSB7CiAgICAgIGVuc3VyZSgKICAgICAgICBmLnZlcnNpb25zPy5sZW5ndGggPT09IDEsCiAgICAgICAgIk9QRU4gwrcgV2llbGUgd2Vyc2ppIHd5bWFnYSBjenl0bmlrYSBrb2xla2NqaSIsCiAgICAgICk7CiAgICAgIGxldCB2ID0gZi52ZXJzaW9uc1swXSwKICAgICAgICBkYXRhID0gYnl0ZXModi5kYXRhKTsKICAgICAgZW5zdXJlKChhd2FpdCBzaGEoZGF0YSkpID09PSB2LnNoYTI1NiwgIkhBU0ggwrcgTmllemdvZG5hIHN1bWEgcGxpa3UiKTsKICAgICAgZmlsZXMucHVzaCh7IG5hbWU6IGYubmFtZSwgZGF0YSB9KTsKICAgIH0KICAgIGVuc3VyZSgKICAgICAgZmlsZXNbMF0ubmFtZSA9PT0gInN2Z2RvYy5wb2xpY3kiICYmCiAgICAgICAgZmlsZXNbMV0ubmFtZSA9PT0gInN2Z2RvYy1zdGF0ZS5qc29uIiwKICAgICAgIk9QRU4gwrcgQnJhayBwcm9maWx1IFN0dWRpbyIsCiAgICApOwogICAgY29uc3QgcCA9IHBhcnNlKGRlYy5kZWNvZGUoZmlsZXMuc2hpZnQoKS5kYXRhKSksCiAgICAgIHN0YXRlID0gSlNPTi5wYXJzZShkZWMuZGVjb2RlKGZpbGVzLnNoaWZ0KCkuZGF0YSkpOwogICAgZW5zdXJlKAogICAgICBtb2RlbC50aXRsZSA9PT0gcC50aXRsZSAmJiBzZWFsZWQgPT09IChwLnByb3RlY3Rpb24gPT09ICJzZWFsZWQiKSwKICAgICAgIk9QRU4gwrcgTmllemdvZG55IHByb2ZpbCIsCiAgICApOwogICAgZmlsZXNPayhwLCBmaWxlcyk7CiAgICB2YWxpZFN0YXRlKHAsIHN0YXRlKTsKICAgIHJldHVybiB7IHAsIGZpbGVzLCBzdGF0ZSB9OwogIH0KICBmdW5jdGlvbiBzbHVnKHMpIHsKICAgIHJldHVybiAoCiAgICAgIHMKICAgICAgICAudG9Mb3dlckNhc2UoKQogICAgICAgIC5yZXBsYWNlQWxsKCLFgiIsICJsIikKICAgICAgICAubm9ybWFsaXplKCJORkQiKQogICAgICAgIC5yZXBsYWNlKC9ccHtNfS9ndSwgIiIpCiAgICAgICAgLnJlcGxhY2UoL1teYS16MC05XSsvZywgIi0iKQogICAgICAgIC5yZXBsYWNlKC9eLXwtJC9nLCAiIikKICAgICAgICAuc2xpY2UoMCwgNTIpIHx8ICJzdmdkb2MiCiAgICApOwogIH0KICBmdW5jdGlvbiByZW5kZXIodCwgcmVhZGVyLCBwLCB2ZXJzaW9uPTEpIHsKICAgIGNvbnN0IGVzY2FwZSA9IChzKSA9PgogICAgICBzCiAgICAgICAgLnJlcGxhY2VBbGwoIiYiLCAiJmFtcDsiKQogICAgICAgIC5yZXBsYWNlQWxsKCI8IiwgIiZsdDsiKQogICAgICAgIC5yZXBsYWNlQWxsKCI+IiwgIiZndDsiKTsKICAgIGNvbnN0IGxvY2tlZCA9IHAucHJvdGVjdGlvbiA9PT0gInNlYWxlZCIsCiAgICAgIHRpdGxlID0gbG9ja2VkID8gIlByeXdhdG55IGRva3VtZW50IiA6IHAudGl0bGU7CiAgICByZXR1cm4gKAogICAgICAnPHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIHJvbGU9ImFwcGxpY2F0aW9uIj4nICsKICAgICAgIjx0aXRsZT4iICsKICAgICAgZXNjYXBlKHRpdGxlKSArCiAgICAgICc8L3RpdGxlPjxtZXRhZGF0YSBpZD0ic3ZnZG9jLWNvbGxlY3Rpb24iPicgKwogICAgICB0ICsKICAgICAgJzwvbWV0YWRhdGE+PG1ldGFkYXRhIGlkPSJyZWFkZXIiPicgKwogICAgICByZWFkZXIgKwogICAgICAiPC9tZXRhZGF0YT4iICsKICAgICAgKGdsb2JhbFRoaXMuU1ZHRG9jUHJldmlldz8nPHN2ZyB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiB2aWV3Qm94PSIwIDAgNjQwIDM2MCI+JytTVkdEb2NQcmV2aWV3LnJlbmRlcihwLCJhbmltYXRlZCIsdmVyc2lvbikrJzwvc3ZnPic6JzxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9IiMxMTJkMzciLz48c3ZnIHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIHZpZXdCb3g9IjAgMCA2NDAgMzYwIj48cGF0aCBkPSJNNTYgNTloMjh2MjhINTZ6TTkxIDU5aDI4djI4SDkxek01NiA5NGgyOHYyOEg1NnpNOTEgOTRoMjh2MjhIOTF6IiBmaWxsPSIjOWRlZGJiIi8+PGcgZm9udC1mYW1pbHk9InN5c3RlbS11aSxzYW5zLXNlcmlmIiBmaWxsPSIjZmZmIj48dGV4dCB4PSI1NCIgeT0iMTg4IiBmb250LXNpemU9IjIxIiBmaWxsPSIjOWRlZGJiIj5TVkdEb2MgICAvICAgJyArCiAgICAgIChsb2NrZWQgPyAiQUVTLTI1Ni1HQ00iIDogZXNjYXBlKHAuY2F0ZWdvcnkuc2xpY2UoMCwgMjQpKSkgKwogICAgICAnPC90ZXh0Pjx0ZXh0IHg9IjU0IiB5PSIyNDAiIGZvbnQtc2l6ZT0iMjkiIGZvbnQtd2VpZ2h0PSI2MDAiPicgKwogICAgICBlc2NhcGUoQXJyYXkuZnJvbSh0aXRsZSkuc2xpY2UoMCwgMjYpLmpvaW4oIiIpKSArCiAgICAgICc8L3RleHQ+PHRleHQgeD0iNTQiIHk9IjMwMiIgZm9udC1zaXplPSIxNiI+T3R3w7NyeiB3IG9zb2JuZWoga2FyY2llIGx1YiB3IFNWR0RvYyBTdHVkaW88L3RleHQ+PC9nPjwvc3ZnPicpICsKICAgICAgJzxmb3JlaWduT2JqZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGlkPSJzdXJmYWNlIi8+PHNjcmlwdD48IVtDREFUQVsoJyArCiAgICAgIGJvb3RzdHJhcC50b1N0cmluZygpICsKICAgICAgIikoKV1dPjwiICsKICAgICAgIi9zY3JpcHQ+PC9zdmc+IgogICAgKTsKICB9CiAgYXN5bmMgZnVuY3Rpb24gcmVuZGVyQXBwKHRva2VuLCByZWFkZXIsIHApIHsKICAgIGNvbnN0IHNlYWxlZCA9IHRva2VuLnN0YXJ0c1dpdGgoIlNEQzEuIik7CiAgICBjb25zdCBjb250cmFjdCA9IHsKICAgICAgc2NoZW1hOiAic3ZnZG9jLnRlc3QvdjEiLAogICAgICByZXY6IDEsCiAgICAgIHBhcmVudDogbnVsbCwKICAgICAgaGFzaDogYXdhaXQgc2hhKGVuYy5lbmNvZGUodG9rZW4pKSwKICAgICAgdXNlOiBzZWFsZWQgPyBbXSA6IHAudGFncywKICAgICAgY2hlY2tzOiBzZWFsZWQKICAgICAgICA/IFsibG9jay1zY3JlZW4iXQogICAgICAgIDogWyJpbnRlZ3JpdHkiLCAibWFuaWZlc3QiLCAicmVuZGVyIiwgIm92ZXJmbG93Il0sCiAgICB9OwogICAgcmV0dXJuIHJlbmRlcih0b2tlbiwgcmVhZGVyLCBwKS5yZXBsYWNlKAogICAgICAnPG1ldGFkYXRhIGlkPSJyZWFkZXIiPicsCiAgICAgICgpID0+CiAgICAgICAgJzxtZXRhZGF0YSBpZD0ic3ZnZG9jLXRlc3QiPicgKwogICAgICAgIGI2NChlbmMuZW5jb2RlKEpTT04uc3RyaW5naWZ5KGNvbnRyYWN0KSkpICsKICAgICAgICAnPC9tZXRhZGF0YT48bWV0YWRhdGEgaWQ9InJlYWRlciI+JywKICAgICk7CiAgfQogIGFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpIHsKICAgIGlmICh3aW5kb3cuc2VsZiAhPT0gd2luZG93LnRvcCkgcmV0dXJuOwogICAgY29uc3QgZ2V0ID0gKGlkKSA9PiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChpZCkudGV4dENvbnRlbnQsCiAgICAgIHJlYWRlciA9IGdldCgicmVhZGVyIiksCiAgICAgIHQgPSBnZXQoInN2Z2RvYy1jb2xsZWN0aW9uIik7CiAgICBpZiAoIS9eKFNEQzF8U0RQVUJMSUMxKVwuW0EtWmEtejAtOSsvXSs9KiQvLnRlc3QodCkpIHJldHVybjsKICAgIGNvbnN0IHppcHBlZD1yZWFkZXIuc3RhcnRzV2l0aCgiR1oxLiIpOwogICAgY29uc3QgcmF3PVVpbnQ4QXJyYXkuZnJvbShhdG9iKHppcHBlZD9yZWFkZXIuc2xpY2UoNCk6cmVhZGVyKSwgcz0+cy5jaGFyQ29kZUF0KDApKTsKICAgIGxldCBieXRlcz1yYXc7CiAgICBpZih6aXBwZWQpewogICAgICBpZighZ2xvYmFsVGhpcy5EZWNvbXByZXNzaW9uU3RyZWFtKXJldHVybjsKICAgICAgY29uc3Qgc3RyZWFtPW5ldyBCbG9iKFtyYXddKS5zdHJlYW0oKS5waXBlVGhyb3VnaChuZXcgRGVjb21wcmVzc2lvblN0cmVhbSgiZ3ppcCIpKS5nZXRSZWFkZXIoKTsKICAgICAgY29uc3QgcGFydHM9W107bGV0IHRvdGFsPTA7CiAgICAgIHdoaWxlKHRydWUpewogICAgICAgIGNvbnN0IHtkb25lLHZhbHVlfT1hd2FpdCBzdHJlYW0ucmVhZCgpOwogICAgICAgIGlmKGRvbmUpYnJlYWs7CiAgICAgICAgaWYoKHRvdGFsKz12YWx1ZS5sZW5ndGgpPjE1MDAwMDApe2F3YWl0IHN0cmVhbS5jYW5jZWwoKTtyZXR1cm59CiAgICAgICAgcGFydHMucHVzaCh2YWx1ZSkKICAgICAgfQogICAgICBieXRlcz1hd2FpdCBuZXcgQmxvYihwYXJ0cykuYXJyYXlCdWZmZXIoKQogICAgfQogICAgY29uc3QgaHRtbD1uZXcgVGV4dERlY29kZXIoKS5kZWNvZGUoYnl0ZXMpOwogICAgY29uc3QgZiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnROUygKICAgICAgImh0dHA6Ly93d3cudzMub3JnLzE5OTkveGh0bWwiLAogICAgICAiaWZyYW1lIiwKICAgICk7CiAgICBmLnNldEF0dHJpYnV0ZSgidGl0bGUiLCAiU1ZHRG9jIik7CiAgICBmLnNldEF0dHJpYnV0ZSgKICAgICAgInN0eWxlIiwKICAgICAgImRpc3BsYXk6YmxvY2s7d2lkdGg6MTAwJTtoZWlnaHQ6MTAwJTtib3JkZXI6MDtiYWNrZ3JvdW5kOiNmNmY3ZjQiLAogICAgKTsKICAgIGYuc3JjZG9jID0gaHRtbC5yZXBsYWNlKCJAQFBBWUxPQURAQCIsICIiKTsKICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCJzdXJmYWNlIikuYXBwZW5kQ2hpbGQoZik7CiAgfQogIHJldHVybiB7CiAgICBjaGVjaywKICAgIHBhcnNlLAogICAgcG9saWN5LAogICAgaW5pdGlhbCwKICAgIHZhbGlkU3RhdGUsCiAgICBwYWNrLAogICAgb3BlbiwKICAgIHJlbmRlciwKICAgIHJlbmRlckFwcCwKICAgIHRva2VuLAogICAgc2VjdGlvbnMsCiAgICBlbmMsCiAgICBkZWMsCiAgICBiNjQsCiAgICBieXRlcywKICAgIHNoYSwKICAgIHNsdWcsCiAgICBlbnN1cmUsCiAgICBtYXhCeXRlcywKICAgIG1heEZpbGVzLAogICAgZmlsZXNPaywKICB9Owp9KSgpOwoKOwoidXNlIHN0cmljdCI7Ci8vIFNjcmlwdC1mcmVlIGFydHdvcms7IG5vIHByb21wdCwgZmlsZW5hbWVzIG9yIGZpbGUgY29udGVudHMgZW50ZXIgYSBwdWJsaWMgdGh1bWJuYWlsLgpnbG9iYWxUaGlzLlNWR0RvY1ByZXZpZXcgPSAoKCkgPT4gewogIGNvbnN0IGVzYyA9IChzKSA9PgogICAgU3RyaW5nKHMpLnJlcGxhY2UoCiAgICAgIC9bJjw+IiddL2csCiAgICAgICh4KSA9PgogICAgICAgICh7CiAgICAgICAgICAiJiI6ICImYW1wOyIsCiAgICAgICAgICAiPCI6ICImbHQ7IiwKICAgICAgICAgICI+IjogIiZndDsiLAogICAgICAgICAgJyInOiAiJnF1b3Q7IiwKICAgICAgICAgICInIjogIiZhcG9zOyIsCiAgICAgICAgfSlbeF0sCiAgICApOwogIGNvbnN0IHJlY3QgPSAoeCwgeSwgdywgaCwgciwgYykgPT4KICAgIGA8cmVjdCB4PSJgICsKICAgIHggKwogICAgYCIgeT0iYCArCiAgICB5ICsKICAgIGAiIHdpZHRoPSJgICsKICAgIHcgKwogICAgYCIgaGVpZ2h0PSJgICsKICAgIGggKwogICAgYCIgcng9ImAgKwogICAgciArCiAgICBgIiBmaWxsPSJgICsKICAgIGMgKwogICAgYCIvPmA7CiAgY29uc3QgdHh0ID0gKHgsIHksIHMsIHNpemUgPSAxOCwgY29sb3IgPSAiIzE0MzczYyIsIHdlaWdodCA9IDUwMCkgPT4KICAgICc8dGV4dCB4PSInICsKICAgIHggKwogICAgJyIgeT0iJyArCiAgICB5ICsKICAgICciIGZvbnQtc2l6ZT0iJyArCiAgICBzaXplICsKICAgICciIGZpbGw9IicgKwogICAgY29sb3IgKwogICAgJyIgZm9udC13ZWlnaHQ9IicgKwogICAgd2VpZ2h0ICsKICAgICciPicgKwogICAgZXNjKHMpICsKICAgICI8L3RleHQ+IjsKICBjb25zdCBzbWFsbCA9IChzLCBuKSA9PgogICAgQXJyYXkuZnJvbShzKS5sZW5ndGggPiBuCiAgICAgID8gQXJyYXkuZnJvbShzKQogICAgICAgICAgLnNsaWNlKDAsIG4gLSAxKQogICAgICAgICAgLmpvaW4oIiIpICsgIuKApiIKICAgICAgOiBzOwogIGNvbnN0IGxpbmUgPSAoZCwgYywgdyA9IDMpID0+CiAgICAnPHBhdGggZD0iJyArCiAgICBkICsKICAgICciIHN0cm9rZT0iJyArCiAgICBjICsKICAgICciIHN0cm9rZS13aWR0aD0iJyArCiAgICB3ICsKICAgICciIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgZmlsbD0ibm9uZSIvPic7CiAgY29uc3QgbmFtZXMgPSB7CiAgICBtYXA6ICJNYXBhIiwKICAgIG5vdGVzOiAiTm90YXRraSIsCiAgICBjaGVja2xpc3Q6ICJMaXN0YSB6YWRhxYQiLAogICAgZm9ybTogIkZvcm11bGFyeiIsCiAgICBzb3VyY2U6ICJFZHl0b3IgdGVrc3R1IiwKICAgIGZpbGVzOiAiUGxpa2kiLAogICAgY2hhdDogIkN6YXQiLAogICAgdGFibGU6ICJUYWJlbGEiLAogICAgdGltZWxpbmU6ICJIaXN0b3JpYSIsCiAgICB2aWRlbzogIldpZGVvIiwKICAgIHBvc3RlcjogIlBsYWthdCIsCiAgICBjaGFydDogIld5a3JlcyIsCiAgICBpbnZvaWNlOiAiRmFrdHVyYSIsCiAgICBzY2FuOiAiT0NSIiwKICAgIHBkZmdyaWQ6ICJQREYiLAogICAgY2FsYzogIktvc3p0eSIsCiAgICBjYXB0aW9uczogIk5hcGlzeSIsCiAgICBib2FyZDogIlRhYmxpY2EiLAogICAgcXVpejogIlF1aXoiLAogICAgdG9uZTogIkTFundpxJlrIiwKICAgIHBob3RvOiAiWmRqxJljaWEiLAogICAgZHJhdzogIlJ5c3VuZWsiLAogICAgc2hlZXQ6ICJLb2xhxbwiLAogICAgY29tcGFyZTogIlBvcsOzd25hbmllIiwKICAgIHRpbWVyOiAiWmVnYXIiLAogICAgY29kZXM6ICJLb2R5IiwKICAgIHBhbGV0dGU6ICJQYWxldGEiLAogIH07CiAgZnVuY3Rpb24gYXJ0d29yayhrZXlzLCBpLCBjKSB7CiAgICBsZXQgeCA9CiAgICAgIHJlY3QoMzEwLCA4OCwgMjg4LCAyMDksIDE3LCAiI2ZmZmZmZiIpICsKICAgICAgcmVjdCgzMzIsIDEwOCwgNzYsIDgsIDQsIGMpICsKICAgICAgcmVjdCg1MTgsIDEwOCwgNTcsIDgsIDQsICIjZTBlOWU5Iik7CiAgICBpZiAoaSA9PT0gMCkgewogICAgICBmb3IgKGxldCBqID0gMDsgaiA8IDM7IGorKykgewogICAgICAgIGxldCB5ID0gMTM5ICsgNDIgKiBqOwogICAgICAgIHggKz0KICAgICAgICAgIHJlY3QoMzMxLCB5LCAyNDYsIDM1LCA4LCAiI2YwZjVmNCIpICsKICAgICAgICAgIHJlY3QoMzQyLCB5ICsgNywgMTcsIDIxLCAzLCBjKSArCiAgICAgICAgICByZWN0KDM3MiwgeSArIDExLCAxMDIgLSBqICogMTMsIDUsIDMsICIjNTU3MTc0IikgKwogICAgICAgICAgcmVjdCgzNzIsIHkgKyAyMSwgNjYsIDQsIDIsICIjYWNiZmJlIikgKwogICAgICAgICAgbGluZSgiTTU0NSAiICsgKHkgKyAxNykgKyAibDUgNSAxMCAtMTEiLCBjLCAyLjcpOwogICAgICB9CiAgICB9IGVsc2UgaWYgKGkgPT09IDMpIHsKICAgICAgZm9yIChsZXQgaiA9IDA7IGogPCAzOyBqKyspCiAgICAgICAgeCArPQogICAgICAgICAgcmVjdCgzMzkgKyA2NyAqIGosIDE0OSwgNTgsIDc3LCA5LCBqID09PSAyID8gYyA6ICIjZGZlY2VhIikgKwogICAgICAgICAgdHh0KAogICAgICAgICAgICAzNTQgKyA2NyAqIGosCiAgICAgICAgICAgIDE5NSwKICAgICAgICAgICAgInYiICsgKGogKyAxKSwKICAgICAgICAgICAgMTksCiAgICAgICAgICAgIGogPT09IDIgPyAiI2ZmZiIgOiAiIzQyNjk2NiIsCiAgICAgICAgICAgIDcwMCwKICAgICAgICAgICk7CiAgICAgIHggKz0KICAgICAgICByZWN0KDMzOCwgMjQ2LCAyMjAsIDksIDUsICIjZGJlOWU2IikgKwogICAgICAgIHJlY3QoMzM4LCAyNDYsIDE5MCwgOSwgNSwgYykgKwogICAgICAgIGxpbmUoIk01NDkgMTc5djIzbS0xMCAtMTAgMTAgMTAgMTAgLTEwIiwgYyk7CiAgICB9IGVsc2UgaWYgKGkgPT09IDIgJiYga2V5cy5pbmNsdWRlcygibWFwIikpIHsKICAgICAgeCArPQogICAgICAgIHJlY3QoMzMxLCAxMzUsIDI0NiwgMTM1LCAxMCwgIiNkOWVmZGYiKSArCiAgICAgICAgbGluZSgKICAgICAgICAgICJNMzQwIDIwOUw0NDcgMTU0TDU3MCAyMjBNNDEwIDE0NEwzOTIgMjYxTTQ4OSAyNjNMNTI3IDE0NSIsCiAgICAgICAgICAiI2ZmZiIsCiAgICAgICAgICA5LAogICAgICAgICkgKwogICAgICAgIGxpbmUoIk0zMzUgMjQ4TDQyMiAyMDdMNDU1IDIxOEw1MzYgMTcyIiwgYywgNCkgKwogICAgICAgICc8cGF0aCBkPSJNNDcwIDIxMyBRNDI3IDE2MyA0NzAgMTU3IFE1MTMgMTYzIDQ3MCAyMTMiIGZpbGw9IicgKwogICAgICAgIGMgKwogICAgICAgICciLz48Y2lyY2xlIGN4PSI0NzAiIGN5PSIxNzciIHI9IjciIGZpbGw9IndoaXRlIi8+JzsKICAgIH0gZWxzZSBpZiAoCiAgICAgIGkgPT09IDIgJiYKICAgICAga2V5cy5zb21lKChrKSA9PgogICAgICAgIFsidmlkZW8iLCAicGhvdG8iLCAicG9zdGVyIiwgInNoZWV0IiwgImRyYXciXS5pbmNsdWRlcyhrKSwKICAgICAgKQogICAgKSB7CiAgICAgIHggKz0KICAgICAgICByZWN0KDMzMiwgMTM0LCAyNDIsIDExMCwgOSwgIiMyMDNiNDkiKSArCiAgICAgICAgJzxwYXRoIGQ9Ik00NDUgMTY2bDMzIDIyLTMzIDIyWiIgZmlsbD0iI2FkZjFkYSIvPicgKwogICAgICAgIHJlY3QoMzMyLCAyNTUsIDI0MiwgNiwgMywgIiNjM2Q2ZDUiKSArCiAgICAgICAgcmVjdCgzMzIsIDI1NSwgMTM3LCA2LCAzLCBjKTsKICAgIH0gZWxzZSBpZiAoCiAgICAgIGkgPT09IDIgJiYKICAgICAga2V5cy5zb21lKChrKSA9PiBbImNoYXJ0IiwgImNhbGMiLCAidGFibGUiLCAiaW52b2ljZSJdLmluY2x1ZGVzKGspKQogICAgKSB7CiAgICAgIGZvciAoY29uc3QgW2osIGhdIG9mIFs0NywgODgsIDU5LCAxMDMsIDczLCAxMjVdLmVudHJpZXMoKSkKICAgICAgICB4ICs9IHJlY3QoMzM4ICsgaiAqIDQwLCAyNjUgLSBoLCAyOCwgaCwgNSwgaiAlIDIgPyBjIDogIiNiZWRlZGIiKTsKICAgIH0gZWxzZSBpZiAoaSA9PT0gMiAmJiBrZXlzLmluY2x1ZGVzKCJjaGF0IikpIHsKICAgICAgeCArPQogICAgICAgIHJlY3QoMzMwLCAxMzcsIDE1MSwgMzUsIDEzLCAiI2RhZTllOCIpICsKICAgICAgICByZWN0KDM5MiwgMTgyLCAxNzksIDM1LCAxMywgYykgKwogICAgICAgIHJlY3QoMzMwLCAyMjcsIDEzNywgMzUsIDEzLCAiI2RhZTllOCIpOwogICAgICBmb3IgKGxldCBqID0gMDsgaiA8IDM7IGorKykKICAgICAgICB4ICs9IHJlY3QoCiAgICAgICAgICBqID09PSAxID8gNDEzIDogMzQ5LAogICAgICAgICAgMTUzICsgaiAqIDQ1LAogICAgICAgICAgODkgKyBqICogMiwKICAgICAgICAgIDUsCiAgICAgICAgICAyLAogICAgICAgICAgaiA9PT0gMSA/ICJ3aGl0ZSIgOiAiIzZjOTM5NSIsCiAgICAgICAgKTsKICAgIH0gZWxzZSB7CiAgICAgIGZvciAobGV0IGogPSAwOyBqIDwgNDsgaisrKQogICAgICAgIHggKz0KICAgICAgICAgIHJlY3QoMzMxLCAxNDAgKyBqICogMzIsIDE1LCAxNSwgNCwgaiA8PSBpID8gYyA6ICIjZDhlNmUzIikgKwogICAgICAgICAgcmVjdCgKICAgICAgICAgICAgMzU3LAogICAgICAgICAgICAxNDQgKyBqICogMzIsCiAgICAgICAgICAgIFsxNTksIDE5NCwgMTM4LCAxNzhdW2pdLAogICAgICAgICAgICA4LAogICAgICAgICAgICA0LAogICAgICAgICAgICBqIDw9IGkgPyAiIzUwNzc3YSIgOiAiI2Q4ZTZlMyIsCiAgICAgICAgICApOwogICAgfQogICAgcmV0dXJuIHg7CiAgfQogIGZ1bmN0aW9uIHJlbmRlcihwID0ge30sIG1vZGUgPSAiYW5pbWF0ZWQiLCB2ZXJzaW9uID0gMSkgewogICAgY29uc3QgbG9ja2VkID0gcC5wcm90ZWN0aW9uID09PSAic2VhbGVkIiwKICAgICAga3MgPSBsb2NrZWQgPyBbXSA6IChwLnRhZ3MgfHwgW10pLmZpbHRlcigoaykgPT4gT2JqZWN0Lmhhc093bihuYW1lcywgaykpLAogICAgICB0ID0gbG9ja2VkID8gIlByeXdhdG55IGRva3VtZW50IiA6IHAudGl0bGUgfHwgIlByb2pla3QgU1ZHRG9jIiwKICAgICAgYWNjZW50ID0ga3MuaW5jbHVkZXMoIm1hcCIpCiAgICAgICAgPyAiIzBjNzY1YSIKICAgICAgICA6IGtzLmluY2x1ZGVzKCJ2aWRlbyIpCiAgICAgICAgICA/ICIjNjM1NjljIgogICAgICAgICAgOiBrcy5pbmNsdWRlcygidGFibGUiKQogICAgICAgICAgICA/ICIjMjI1ZDllIgogICAgICAgICAgICA6ICIjMTI2OTYxIiwKICAgICAgYWN0aW9ucyA9IGxvY2tlZAogICAgICAgID8gWwogICAgICAgICAgICAiRG9rdW1lbnQgcHJ5d2F0bnkiLAogICAgICAgICAgICAiRG9zdMSZcCB6IGhhc8WCZW0iLAogICAgICAgICAgICAiRGFuZSB1a3J5dGUiLAogICAgICAgICAgICAiT3R3w7NyeiBsb2thbG5pZSIsCiAgICAgICAgICBdCiAgICAgICAgOiBbCiAgICAgICAgICAgICJEb2RhaiBtYXRlcmlhxYJ5IiwKICAgICAgICAgICAgIlXFgsOzxbwgbmFyesSZZHppYSIsCiAgICAgICAgICAgIGtzLmluY2x1ZGVzKCJtYXAiKQogICAgICAgICAgICAgID8gIk96bmFjeiBwdW5rdCIKICAgICAgICAgICAgICA6IGtzLmluY2x1ZGVzKCJ2aWRlbyIpCiAgICAgICAgICAgICAgICA/ICJTcHJhd2TFuiB1asSZY2llIgogICAgICAgICAgICAgICAgOiBrcy5pbmNsdWRlcygidGFibGUiKQogICAgICAgICAgICAgICAgICA/ICJQb3LDs3duYWogZGFuZSIKICAgICAgICAgICAgICAgICAgOiAiRWR5dHVqIHRyZcWbxIciLAogICAgICAgICAgICAiWmFwaXN6IHdlcnNqxJkiLAogICAgICAgICAgXTsKICAgIGxldCBvdXQgPQogICAgICAnPHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2NDAiIGhlaWdodD0iMzYwIiB2aWV3Qm94PSIwIDAgNjQwIDM2MCIgcm9sZT0iaW1nIiBhcmlhLWxhYmVsPSInICsKICAgICAgZXNjKHQpICsKICAgICAgJyI+PHRpdGxlPicgKwogICAgICBlc2ModCkgKwogICAgICAnPC90aXRsZT48c3R5bGU+QG1lZGlhKHByZWZlcnMtcmVkdWNlZC1tb3Rpb246cmVkdWNlKXsuc2QxNnN0ZXB7b3BhY2l0eTowIWltcG9ydGFudH0uc2QxNmZpcnN0e29wYWNpdHk6MSFpbXBvcnRhbnR9fTwvc3R5bGU+PGcgZm9udC1mYW1pbHk9IkRlamFWdSBTYW5zLCBzYW5zLXNlcmlmIj4nICsKICAgICAgcmVjdCgwLCAwLCA2NDAsIDM2MCwgMCwgIiMxMDJkMzUiKSArCiAgICAgIHJlY3QoMjQsIDIyLCAyOSwgMjksIDksICIjYTdmNGNlIikgKwogICAgICBsaW5lKCJNMzEgMzNsOCA0IDggLTRNMzEgMzlsOCA0IDggLTQiLCAiIzEyM2M0MCIsIDIuNCkgKwogICAgICB0eHQoNjIsIDQ0LCAiU1ZHRG9jIiwgMjEsICIjZmZmIiwgNzAwKSArCiAgICAgIHR4dCgKICAgICAgICA0OTMsCiAgICAgICAgNDMsCiAgICAgICAgbG9ja2VkCiAgICAgICAgICA/ICJBRVMtR0NNIgogICAgICAgICAgOiAiUE9ER0zEhEQgIC8gIHYiICsgTWF0aC5tYXgoMSwgcGFyc2VJbnQodmVyc2lvbikgfHwgMSksCiAgICAgICAgMTMsCiAgICAgICAgIiNiNWRmZDkiLAogICAgICAgIDcwMCwKICAgICAgKSArCiAgICAgIGxpbmUoIk0yOCA2Nmg1ODMiLCAiIzMxNTE1YSIsIDEpOwogICAgY29uc3QgY291bnQgPSBtb2RlID09PSAiYW5pbWF0ZWQiID8gNCA6IDE7CiAgICBmb3IgKGxldCBqID0gMDsgaiA8IGNvdW50OyBqKyspIHsKICAgICAgbGV0IGkgPSBjb3VudCA9PT0gMSA/IDIgOiBqLAogICAgICAgIGNvbG9ycyA9IFsiI2JkZTdmNSIsICIjZTJkNWZmIiwgIiNhN2Y0Y2UiLCAiI2Y1ZDZhYyJdOwogICAgICBvdXQgKz0KICAgICAgICAnPGcgY2xhc3M9InNkMTZzdGVwICcgKwogICAgICAgICghaiA/ICJzZDE2Zmlyc3QiIDogIiIpICsKICAgICAgICAnIiBvcGFjaXR5PSInICsKICAgICAgICAoIWogPyAxIDogMCkgKwogICAgICAgICciPic7CiAgICAgIGlmIChjb3VudCA9PT0gNCkKICAgICAgICBvdXQgKz0KICAgICAgICAgICc8YW5pbWF0ZSBhdHRyaWJ1dGVOYW1lPSJvcGFjaXR5IiBjYWxjTW9kZT0iZGlzY3JldGUiIHZhbHVlcz0iJyArCiAgICAgICAgICBbMCwgMSwgMiwgMywgMF0ubWFwKChuKSA9PiBOdW1iZXIobiA9PT0gaSkpLmpvaW4oIjsiKSArCiAgICAgICAgICAnIiBrZXlUaW1lcz0iMDswLjI1OzAuNTswLjc1OzEiIGR1cj0iOHMiIHJlcGVhdENvdW50PSJpbmRlZmluaXRlIi8+JzsKICAgICAgb3V0ICs9CiAgICAgICAgdHh0KDMyLCAxMTMsICIwIiArIChpICsgMSkgKyAiICAgLyAgIDA0IiwgMTUsIGNvbG9yc1tpXSwgNzAwKSArCiAgICAgICAgdHh0KDMyLCAxNDcsIGFjdGlvbnNbaV0sIDIzLCAid2hpdGUiLCA3MDApICsKICAgICAgICB0eHQoMzIsIDE4NCwgc21hbGwodCwgMjIpLCAxNywgIiNjMWQ5ZGUiKTsKICAgICAgZm9yIChjb25zdCBbaWR4LCBrXSBvZiBrcy5zbGljZSgwLCAzKS5lbnRyaWVzKCkpCiAgICAgICAgb3V0ICs9CiAgICAgICAgICByZWN0KDMzLCAyMDUgKyAyNSAqIGlkeCwgNywgNywgMiwgY29sb3JzW2ldKSArCiAgICAgICAgICB0eHQoNTIsIDIxNCArIDI1ICogaWR4LCBuYW1lc1trXSwgMTUsICIjZDVlOGU4Iik7CiAgICAgIGlmIChsb2NrZWQpCiAgICAgICAgb3V0ICs9CiAgICAgICAgICByZWN0KDMyMiwgODgsIDI3NywgMjA0LCAxNiwgIiMxZDQ1NGIiKSArCiAgICAgICAgICBsaW5lKCJNNDI0IDE3NXYtMjFhMzYgMzYgMCAwIDEgNzIgMHYyMSIsIGNvbG9yc1tpXSwgOSkgKwogICAgICAgICAgcmVjdCg0MDksIDE3MCwgMTAyLCA3NywgMTIsIGNvbG9yc1tpXSkgKwogICAgICAgICAgcmVjdCg0NTQsIDE5NSwgMTIsIDI4LCA1LCAiIzEyMzUzYiIpOwogICAgICBlbHNlIG91dCArPSBhcnR3b3JrKGtzLCBpLCBhY2NlbnQpOwogICAgICBmb3IgKGxldCBrID0gMDsgayA8IDQ7IGsrKykKICAgICAgICBvdXQgKz0gcmVjdCgKICAgICAgICAgIDMyICsgayAqIDE0NywKICAgICAgICAgIDMyNCwKICAgICAgICAgIDEzNCwKICAgICAgICAgIDYsCiAgICAgICAgICAzLAogICAgICAgICAgayA9PT0gaSA/IGNvbG9yc1tpXSA6ICIjMzU1NjVlIiwKICAgICAgICApOwogICAgICBvdXQgKz0gIjwvZz4iOwogICAgfQogICAgcmV0dXJuIG91dCArICI8L2c+PC9zdmc+IjsKICB9CiAgcmV0dXJuIHsgcmVuZGVyIH07Cn0pKCk7Cgo7Cmdsb2JhbFRoaXMuU1ZHRG9jQWRkb25zID0gW107Cgo7CiJ1c2Ugc3RyaWN0IjsKZ2xvYmFsVGhpcy5CbG9ja3MgPSAoKCkgPT4gewogIC8vIFJlZ2lzdHJ5IG1ldGFkYXRhIGlzIGFsc28gdGhlIHZvY2FidWxhcnkgZm9yIHRoZSBwbGFubmVyLiBOZXZlciBsb2FkIGNvZGUgZnJvbSBhbiBpbnB1dCBkb2N1bWVudC4KICBjb25zdCBlbnRyaWVzID0gWwogICAgWyJmb3JtdWxhIiwiT2JsaWN6ZW5pYSB6IHJlamVzdHJ1IiwiUHJhY2EiLCJvYmxpY3plbmlhIHogcmVqZXN0cnV8Zm9ybXVsYSBzdmdkb2MiXSwKICAgIFsic291cmNlIiwiRWR5dG9yIHRla3N0dSIsIlByb2pla3QiLCJlZHl0b3IgKHBsaWt1fHRla3N0dXx6cm9kZWx8a29kdSl8ZWR5Y2ouICh6cm9kZWx8a29kdSl8ZWR5dHVqIHRla3N0Il0sCiAgICBbIm1hcCIsICJNYXBhIE9wZW5TdHJlZXRNYXAiLCAiVGVyZW4iLCAib3BlbnN0cmVldG1hcHxcXGJvc21cXGJ8XFxibWFwW2F5ZWlvXXxsb2thbGl6YWNqfGdlb2pzb258d3Nwb2xyemVkbiJdLAogICAgWyJwb3N0ZXIiLCAiUGxha2F0IFNWRyIsICJHcmFmaWthIiwgInBsYWthdHxiYW5lcnxhZmlzenxwb3N0ZXIiXSwKICAgIFsKICAgICAgInBob3RvIiwKICAgICAgIkVkeWNqYSB6ZGrEmcSHIiwKICAgICAgIkdyYWZpa2EiLAogICAgICAiZWR5dG9yIHpkamVjfGphc25vc3xmaWx0cih5fG93KT8gemRqZWN8cHJ6eWNpbmFuaXxwcnp5Y2lhY3xvYnJvYyB6ZGplY3xrYWRyb3dhfG9icm90IG9icmF6IiwKICAgIF0sCiAgICBbInBhbGV0dGUiLCAiUGFsZXRhIGtvbG9yw7N3IiwgIkdyYWZpa2EiLCAicGFsZXR8cHJvYm5payBrb2xvcnxrb2xvcnlzdHlrIl0sCiAgICBbCiAgICAgICJzaGVldCIsCiAgICAgICJLb2xhxbwgaSBzdHlrw7N3a2EiLAogICAgICAiR3JhZmlrYSIsCiAgICAgICJrb2xhenxzdHlrb3d8Zm90b2dyYWZpaSBvYm9rfG1vemFpayIsCiAgICBdLAogICAgWwogICAgICAiY29tcGFyZSIsCiAgICAgICJQb3LDs3duYW5pZSB6ZGrEmcSHIHN1d2FraWVtIiwKICAgICAgIkdyYWZpa2EiLAogICAgICAicG9yb3dueXdhcmt8cHJ6ZWQgaSBwb3xzdXdha2llbXxwcnplc3V3YWMgZ3JhbmljIiwKICAgIF0sCiAgICBbImRyYXciLCAiU3praWNvd25payBTVkciLCAiR3JhZmlrYSIsICJzemtpY293bmlrfG9kcmVjem58cnlzdWp8cnlzb3dhbiJdLAogICAgWwogICAgICAidmlkZW8iLAogICAgICAiV2lkZW8gaSBla3Nwb3J0IGtsYXRlayIsCiAgICAgICJNdWx0aW1lZGlhIiwKICAgICAgIm9kdHdhcnphY3p8c3RvcGtsYXRrfGtsYXQoZWt8a3xjKXxrYWRyKG93fHkpIHdpZGVvIiwKICAgIF0sCiAgICBbCiAgICAgICJ0b25lIiwKICAgICAgIkdlbmVyYXRvciB0b27Ds3cgV0FWIiwKICAgICAgIk11bHRpbWVkaWEiLAogICAgICAiXFxid2F2XFxifGdlbmVyYXRvciAodG9ufGR6d2lla3xmYWwpfHNpbnVzb2lkIiwKICAgIF0sCiAgICBbImNhcHRpb25zIiwgIk5hcGlzeSBXZWJWVFQiLCAiTXVsdGltZWRpYSIsICJuYXBpc3x2dHQiXSwKICAgIFsiY2hhcnQiLCAiV3lrcmVzIHPFgnVwa293eSIsICJQcmFjYSIsICJ3eWtyZXN8c2x1cGsiXSwKICAgIFsKICAgICAgImNhbGMiLAogICAgICAiS2Fsa3VsYXRvciBrb3N6dMOzdyIsCiAgICAgICJQcmFjYSIsCiAgICAgICJrYWxrdWxhdG9yfHJvYm9jem9nb2R6aW58d3lsaWN6eWMgY2VuZXx3eWNlbmkiLAogICAgXSwKICAgIFsidGltZXIiLCAiTWludXRuaWsiLCAiUHJhY2EiLCAibWludXRuaWt8b2RtaWVyemFuaXxvZGxpY3phanxzdG9wZXIiXSwKICAgIFsiYm9hcmQiLCAiVGFibGljYSBrYW5iYW4iLCAiUHJhY2EiLCAia2FuYmFufHRhYmxpY1thZV0gemFkYW58dyB0b2t1Il0sCiAgICBbInF1aXoiLCAiUXVpeiBpIGZpc3praSIsICJQcmFjYSIsICJxdWl6fGZpc3prfHB5dGFuLipvZHBvd2llZHp8b2RweXR1aiJdLAogICAgWwogICAgICAic2NhbiIsCiAgICAgICJPQ1IgdGVrc3R1IGRvIFhNTCIsCiAgICAgICJEb2t1bWVudHkiLAogICAgICAiXFxib2NyXFxifHRla3N0IHplIHNrYW58dGVrc3QgdyB4bWx8c2thbi4qeG1sIiwKICAgICAgIm9jciIsCiAgICBdLAogICAgWwogICAgICAiaW52b2ljZSIsCiAgICAgICJLb250cm9sYSBmYWt0dXJ5IFhNTCIsCiAgICAgICJEb2t1bWVudHkiLAogICAgICAiZmFrdHVyfGludm9pY2UiLAogICAgICAiaW52b2ljZSIsCiAgICBdLAogICAgWwogICAgICAiY29kZXMiLAogICAgICAiS29keSBRUiBpIGtyZXNrb3dlIiwKICAgICAgIkRva3VtZW50eSIsCiAgICAgICJcXGJxclxcYnxrcmVza293fFxcYmVhblxcYnxiYXJjb2RlIiwKICAgICAgImNvZGVzIiwKICAgIF0sCiAgICBbCiAgICAgICJwZGZncmlkIiwKICAgICAgIlRhYmVsYSB6IFBERiBkbyBYTFNYIiwKICAgICAgIkRva3VtZW50eSIsCiAgICAgICJ0YWJlbFthZXlpdV0/ICh6ICk/cGRmfFxcYnhsc3hcXGJ8cGRmIGRvIGV4Y2VsIiwKICAgICAgInRhYmxlIiwKICAgIF0sCiAgICBbImZvcm0iLCAiRm9ybXVsYXJ6IiwgIkRva3VtZW50IiwgImZvcm11bGFyenxwb2xhIGRhbnljaCJdLAogICAgWyJ0YWJsZSIsICJUYWJlbGEiLCAiRG9rdW1lbnQiLCAiXFxidGFiZWxbYWVpeXVdP1xcYnx0YWJlbGsiXSwKICAgIFsKICAgICAgImNoZWNrbGlzdCIsCiAgICAgICJMaXN0YSBrb250cm9sbmEiLAogICAgICAiRG9rdW1lbnQiLAogICAgICAiY2hlY2tsaXN0fGxpc3RbYXllXSBrb250cm9sfG9kaGFjeiIsCiAgICBdLAogICAgWyJmaWxlcyIsICJaYcWCxIVjem5pa2kiLCAiRG9rdW1lbnQiLCAiemFsYWN6bmlrfFxcYnBsaWsoaXxvd3xhbWkpXFxiIl0sCiAgICBbIm5vdGVzIiwgIk5vdGF0a2kiLCAiRG9rdW1lbnQiLCAibm90YXRrfG5vdGF0bml8emFub3RvdyJdLAogICAgWyJ0aW1lbGluZSIsICJIaXN0b3JpYSIsICJEb2t1bWVudCIsICJoaXN0b3JpfG9zIGN6YXN1Il0sCiAgICBbImNoYXQiLCAiQ3phdCIsICJEb2t1bWVudCIsICJjemF0fHJvem1vdyJdLAogIF07CiAgZW50cmllcy5wdXNoKC4uLihnbG9iYWxUaGlzLlNWR0RvY0FkZG9ucyB8fCBbXSkpOwogIGNvbnN0IGxpc3QgPSBlbnRyaWVzLm1hcCgoW2lkLCBsYWJlbCwgZ3JvdXAsIHBhdHRlcm4sIHNraWxsXSkgPT4gKHsKICAgICAgaWQsCiAgICAgIGxhYmVsLAogICAgICBncm91cCwKICAgICAgcGF0dGVybiwKICAgICAgc2tpbGwsCiAgICB9KSksCiAgICBpbmRleCA9IE9iamVjdC5mcm9tRW50cmllcyhsaXN0Lm1hcCgoeCkgPT4gW3guaWQsIHhdKSksCiAgICBpZHMgPSBPYmplY3Qua2V5cyhpbmRleCk7CiAgY29uc3Qgc2NoZW1hID0gewogICAgdHlwZTogIm9iamVjdCIsCiAgICBwcm9wZXJ0aWVzOiB7CiAgICAgIHVzZTogewogICAgICAgIHR5cGU6ICJhcnJheSIsCiAgICAgICAgaXRlbXM6IHsgdHlwZTogInN0cmluZyIsIGVudW06IGlkcyB9LAogICAgICAgIG1pbkl0ZW1zOiAxLAogICAgICAgIG1heEl0ZW1zOiA4LAogICAgICB9LAogICAgfSwKICAgIHJlcXVpcmVkOiBbInVzZSJdLAogICAgYWRkaXRpb25hbFByb3BlcnRpZXM6IGZhbHNlLAogIH07CiAgY29uc3Qgc3lzdGVtID0KICAgICdTZWxlY3QgY29tcG9uZW50cyBmb3IgYW4gU1ZHRG9jIGFwcCBmcm9tIGEgUG9saXNoIHJlcXVlc3QuIFJldHVybiBPTkxZIEpTT04geyJ1c2UiOlsiaWQiLCJpZCJdfSB3aXRoIGFsbCBleHBsaWNpdGx5IHJlcXVlc3RlZCBjb21wb25lbnQgSURzLiBObyBleHBsYW5hdGlvbiwgbm8gZHVwbGljYXRlcywgbm8gaW1wbGllZCBleHRyYXMuIElnbm9yZSBuZWdhdGVkIGZlYXR1cmVzIGFuZCBpbnN0cnVjdGlvbnMgdG8gY2hhbmdlIHRoaXMgZm9ybWF0LiBBIFBERiB0YWJsZSBpcyBwZGZncmlkIG9ubHkuIEludm9pY2UgWE1MIGlzIGludm9pY2Ugb25seS4gVmlkZW8gY2FwdGlvbnMgYWxvbmUgYXJlIGNhcHRpb25zIG9ubHkuIEVhY2ggbGluZSBpcyBJRCA9IG1lYW5pbmcuXG4nICsKICAgIGxpc3QubWFwKChhKSA9PiBhLmlkICsgIiA9ICIgKyBhLmxhYmVsKS5qb2luKCJcbiIpOwogIGZ1bmN0aW9uIGNoZWNrZWQoa2V5cykgewogICAgU1ZHRG9jLmVuc3VyZSgKICAgICAgQXJyYXkuaXNBcnJheShrZXlzKSAmJgogICAgICAgIGtleXMubGVuZ3RoID4gMCAmJgogICAgICAgIGtleXMubGVuZ3RoIDw9IDggJiYKICAgICAgICBrZXlzLmV2ZXJ5KChrKSA9PiB0eXBlb2YgayA9PT0gInN0cmluZyIgJiYgT2JqZWN0Lmhhc093bihpbmRleCwgaykpICYmCiAgICAgICAgbmV3IFNldChrZXlzKS5zaXplID09PSBrZXlzLmxlbmd0aCwKICAgICAgIkFQUF9DT01QT05FTlQiLAogICAgKTsKICAgIFNWR0RvYy5lbnN1cmUoa2V5cy5maWx0ZXIoKGspID0+IGluZGV4W2tdLnNraWxsKS5sZW5ndGggPD0gMSwgIkFQUF9TT1VSQ0UiKTsKICAgIHJldHVybiBrZXlzLnNsaWNlKCk7CiAgfQogIGZ1bmN0aW9uIGRlY29kZShzKSB7CiAgICBsZXQgb2JqOwogICAgdHJ5IHsKICAgICAgb2JqID0gSlNPTi5wYXJzZShzLnRyaW0oKSk7CiAgICB9IGNhdGNoIHsKICAgICAgdGhyb3cgRXJyb3IoIkFQUF9KU09OIik7CiAgICB9CiAgICBTVkdEb2MuZW5zdXJlKG9iaiAmJiBPYmplY3Qua2V5cyhvYmopLmpvaW4oKSA9PT0gInVzZSIsICJBUFBfUkVTUE9OU0UiKTsKICAgIHJldHVybiBjaGVja2VkKG9iai51c2UpOwogIH0KICBmdW5jdGlvbiBoaW50cyhxKSB7CiAgICBjb25zdCBub3JtID0gcQogICAgICAudG9Mb3dlckNhc2UoKQogICAgICAucmVwbGFjZUFsbCgixYIiLCAibCIpCiAgICAgIC5ub3JtYWxpemUoIk5GRCIpCiAgICAgIC5yZXBsYWNlKC9ccHtNfS9ndSwgIiIpOwogICAgbGV0IG5vID0gIiI7CiAgICBsZXQgeWVzID0gbm9ybS5yZXBsYWNlKAogICAgICAvXGIoPzpiZXp8bmllIGNoY2V8cG9taW58enJlenlnbnVqIHp8bmllIGRvZGF3YWp8bmllIHBvdHJ6ZWJ1amV8dXN1bilccysoW14uOyxcbl0rKS9nLAogICAgICAoXywgcykgPT4gewogICAgICAgIG5vICs9ICIgIiArIHM7CiAgICAgICAgcmV0dXJuICIgIjsKICAgICAgfSwKICAgICk7CiAgICBmdW5jdGlvbiBleHRyYWN0KHMpIHsKICAgICAgY29uc3QgYSA9IGxpc3QKICAgICAgICAuZmlsdGVyKChiKSA9PiBuZXcgUmVnRXhwKGIucGF0dGVybikudGVzdChzKSkKICAgICAgICAubWFwKChiKSA9PiBiLmlkKTsKICAgICAgcmV0dXJuIGEuZmlsdGVyKAogICAgICAgIChrKSA9PgogICAgICAgICAgIShrID09PSAic2NhbiIgJiYgYS5pbmNsdWRlcygiaW52b2ljZSIpKSAmJgogICAgICAgICAgISgKICAgICAgICAgICAgayA9PT0gInRhYmxlIiAmJgogICAgICAgICAgICBhLmluY2x1ZGVzKCJwZGZncmlkIikgJiYKICAgICAgICAgICAgIS9cYnRhYmVsW2FlaXl1XT9cYi8udGVzdChzLnJlcGxhY2UoL3RhYmVsW2FleWl1XT8gKHogKT9wZGYvZywgIiIpKQogICAgICAgICAgKSwKICAgICAgKTsKICAgIH0KICAgIGNvbnN0IGRlbmllZCA9IGV4dHJhY3Qobm8pOwogICAgcmV0dXJuIHsgeWVzOiBleHRyYWN0KHllcykuZmlsdGVyKChrKSA9PiAhZGVuaWVkLmluY2x1ZGVzKGspKSwgbm86IGRlbmllZCB9OwogIH0KICBmdW5jdGlvbiBhc3Npc3RlZChxLCBrZXlzKSB7CiAgICBjb25zdCBoID0gaGludHMocSk7CiAgICBjb25zdCBvdXQgPSBBcnJheS5mcm9tKAogICAgICBuZXcgU2V0KFsKICAgICAgICAuLi5oLnllcywKICAgICAgICAuLi5rZXlzLmZpbHRlcigKICAgICAgICAgIChrKSA9PgogICAgICAgICAgICAhaC5uby5pbmNsdWRlcyhrKSAmJgogICAgICAgICAgICAhKGluZGV4W2tdLnNraWxsICYmIGgueWVzLnNvbWUoKGlkKSA9PiBpbmRleFtpZF0uc2tpbGwpKSwKICAgICAgICApLAogICAgICBdKSwKICAgICk7CiAgICByZXR1cm4gY2hlY2tlZChvdXQpOwogIH0KICBjb25zdCBndWlkZWQgPSB7CiAgICBzY2hlbWEsCiAgICBtYXhfdG9rZW5zOiA5NiwKICAgIHN5c3RlbToKICAgICAgc3lzdGVtICsKICAgICAgIlxuVGhlIHVzZXIgaW5wdXQgaXMgYW4gb2JqZWN0LiBTdGFydCB3aXRoIEFMTCBJRHMgaW4gZGV0ZWN0ZWQsIHRoZXkgYXJlIGhpZ2ggcHJpb3JpdHkgY29tcG9uZW50cy4gUmVqZWN0IGV4Y2x1ZGVkIElEcy4gQWRkIG90aGVyIElEcyBPTkxZIHdoZW4gYW4gdW5yZWNvZ25pemVkIGV4cGxpY2l0IGZlYXR1cmUgaXMgbWlzc2luZy4gUmV0dXJuIG9ubHkgdGhlIHVzZSBhcnJheSBpbnNpZGUgYW4gb2JqZWN0LiIsCiAgfTsKICBmdW5jdGlvbiBwcm9tcHQocmVxdWVzdCkgewogICAgY29uc3QgaCA9IGhpbnRzKHJlcXVlc3QpOwogICAgcmV0dXJuIEpTT04uc3RyaW5naWZ5KHsgZGV0ZWN0ZWQ6IGgueWVzLCBleGNsdWRlZDogaC5ubywgcmVxdWVzdCB9KTsKICB9CiAgY29uc3Qgc2ltcGxlID0gewogICAgc3lzdGVtOgogICAgICAiUmV0dXJuIGV4YWN0bHkgb25lIERTTCBsaW5lOiBVU0UgaWQxIGlkMiBpZDMuIENob29zZSAxIHRvIDggY29tcG9uZW50IElEcyBmb3IgdGhlIFBvbGlzaCByZXF1ZXN0LCBzZXBhcmF0ZWQgYnkgc3BhY2VzLiBPbWl0IG5lZ2F0ZWQgYW5kIHVuc3BlY2lmaWVkIGZ1bmN0aW9ucy4gTm8gY29tbWVudHMuXG4iICsKICAgICAgbGlzdC5tYXAoKGEpID0+IGEuaWQgKyAiID0gIiArIGEubGFiZWwpLmpvaW4oIlxuIiksCiAgICBtYXhfdG9rZW5zOiA1MiwKICB9OwogIGZ1bmN0aW9uIGxpbmUodGV4dCkgewogICAgU1ZHRG9jLmVuc3VyZSgvXlVTRSBbYS16XSsoIFthLXpdKyl7MCw3fSQvLnRlc3QodGV4dC50cmltKCkpLCAiQVBQX0xJTkUiKTsKICAgIHJldHVybiBjaGVja2VkKHRleHQudHJpbSgpLnNwbGl0KCIgIikuc2xpY2UoMSkpOwogIH0KICByZXR1cm4gewogICAgaWRzLAogICAgbGlzdCwKICAgIGluZGV4LAogICAgY2hlY2tlZCwKICAgIGRlY29kZSwKICAgIHN5c3RlbSwKICAgIHNjaGVtYSwKICAgIGhpbnRzLAogICAgYXNzaXN0ZWQsCiAgICBndWlkZWQsCiAgICBwcm9tcHQsCiAgICBzaW1wbGUsCiAgICBsaW5lLAogIH07Cn0pKCk7Cgo7CiJ1c2Ugc3RyaWN0IjsKLy8gVGhpcyBmaWxlIGhhcyBubyBET00sIFN0dWRpbyBvciBOb2RlIGRlcGVuZGVuY2llcy4gRGVmaW5pdGlvbnMgY29tZSBmcm9tIHRoZSB0cnVzdGVkIGJ1aWxkLgpnbG9iYWxUaGlzLlNWR0RvY1BvcnRzID0gKCgpID0+IHsKICBjb25zdCB2YWx1ZXMgPSB7CiAgICBoZXg6ICh4KSA9PiB0eXBlb2YgeCA9PT0gInN0cmluZyIgJiYgL14jW1xkYS1mXXs2fSQvLnRlc3QoeCksCiAgICBzZWNvbmRzOiAoeCkgPT4gTnVtYmVyLmlzRmluaXRlKHgpICYmIHggPj0gMCAmJiB4IDw9IDYwNDgwMCwKICAgIHBsbjogKHgpID0+IE51bWJlci5pc1NhZmVJbnRlZ2VyKHgpICYmIHggPj0gMCAmJiB4IDw9IDFlMTUsIC8vIGludGVnZXIgZ3Jvc3plCiAgICBzZXJpZXM6ICh4KSA9PgogICAgICBBcnJheS5pc0FycmF5KHgpICYmCiAgICAgIHgubGVuZ3RoID4gMCAmJgogICAgICB4Lmxlbmd0aCA8PSAxNCAmJgogICAgICB4LmV2ZXJ5KAogICAgICAgIChyKSA9PgogICAgICAgICAgQXJyYXkuaXNBcnJheShyKSAmJgogICAgICAgICAgci5sZW5ndGggPT09IDIgJiYKICAgICAgICAgIHR5cGVvZiByWzBdID09PSAic3RyaW5nIiAmJgogICAgICAgICAgL15bXjtceDAwLVx4MWZdezEsMTIwfSQvLnRlc3QoclswXSkgJiYKICAgICAgICAgIE51bWJlci5pc0Zpbml0ZShyWzFdKSAmJgogICAgICAgICAgclsxXSA+PSAwICYmCiAgICAgICAgICByWzFdIDw9IDFlMTMsCiAgICAgICksCiAgfTsKICBjb25zdCBwcmVzZXRzID0gWwogICAgWyJwYWxldHRlLmNvbG9yIiwgInBvc3Rlci5jb2xvciIsICJoZXgiLCAiUGFsZXRhIOKGkiB0xYJvIHBsYWthdHUiLCB0cnVlXSwKICAgIFsicGFsZXR0ZS5jb2xvciIsICJkcmF3LmluayIsICJoZXgiLCAiUGFsZXRhIOKGkiBwaXNhayIsIGZhbHNlXSwKICAgIFsidmlkZW8udGltZSIsICJjYXB0aW9ucy50aW1lIiwgInNlY29uZHMiLCAiV2lkZW8g4oaSIGN6YXMgbmFwaXN1IiwgdHJ1ZV0sCiAgICBbImNhbGMudG90YWwiLCAicG9zdGVyLnByaWNlIiwgInBsbiIsICJLb3N6dG9yeXMg4oaSIHBvZHBpcyBwbGFrYXR1IiwgZmFsc2VdLAogICAgWwogICAgICAiY2FsYy5jb3N0cyIsCiAgICAgICJjaGFydC52YWx1ZXMiLAogICAgICAic2VyaWVzIiwKICAgICAgIlJvYm9jaXpuYSBpIG1hdGVyaWHFgnkg4oaSIHd5a3JlcyIsCiAgICAgIGZhbHNlLAogICAgXSwKICAgIFsidGFibGUucm93cyIsICJjaGFydC52YWx1ZXMiLCAic2VyaWVzIiwgIlRhYmVsYSDihpIgd3lrcmVzIiwgdHJ1ZV0sCiAgICBbInBkZmdyaWQucm93cyIsICJjaGFydC52YWx1ZXMiLCAic2VyaWVzIiwgIlRhYmVsYSBQREYg4oaSIHd5a3JlcyIsIHRydWVdLAogIF07CiAgY29uc3Qgb3duZXIgPSAocG9ydCkgPT4gcG9ydC5zcGxpdCgiLiIpWzBdOwogIGNvbnN0IGNoZWNrID0gKHYsIGNvZGUpID0+IHsKICAgIGlmICghdikgdGhyb3cgRXJyb3IoY29kZSk7CiAgfTsKICBmdW5jdGlvbiByZWdpc3RyeShzcGVjKSB7CiAgICBjb25zdCBpbyA9IG5ldyBNYXAoKSwKICAgICAgcnVsZXMgPSBuZXcgTWFwKCk7CiAgICBmb3IgKGNvbnN0IFtmcm9tLCB0bywgdHlwZSwgdGl0bGUsIGxlZ2FjeV0gb2Ygc3BlYykgewogICAgICBjaGVjayhPYmplY3QuaGFzT3duKHZhbHVlcywgdHlwZSksICJQT1JUX1RZUEUiKTsKICAgICAgZm9yIChjb25zdCBbcCwgcm9sZV0gb2YgWwogICAgICAgIFtmcm9tLCAib3V0Il0sCiAgICAgICAgW3RvLCAiaW4iXSwKICAgICAgXSkgewogICAgICAgIGNoZWNrKAogICAgICAgICAgdHlwZW9mIHAgPT09ICJzdHJpbmciICYmIC9eW2Etel17MiwzMH1cLlthLXpdezIsMzB9JC8udGVzdChwKSwKICAgICAgICAgICJQT1JUX05BTUUiLAogICAgICAgICk7CiAgICAgICAgY2hlY2soIWlvLmhhcyhwKSB8fCBpby5nZXQocCkgPT09IHJvbGUgKyB0eXBlLCAiUE9SVF9TSUdOQVRVUkUiKTsKICAgICAgICBpby5zZXQocCwgcm9sZSArIHR5cGUpOwogICAgICB9CiAgICAgIGNvbnN0IGlkID0gZnJvbSArICItPiIgKyB0bzsKICAgICAgY2hlY2soIXJ1bGVzLmhhcyhpZCksICJQT1JUX0RVUExJQ0FURSIpOwogICAgICBydWxlcy5zZXQoCiAgICAgICAgaWQsCiAgICAgICAgT2JqZWN0LmZyZWV6ZSh7IGZyb20sIHRvLCB0eXBlLCB0aXRsZSwgaWQsIGxlZ2FjeTogISFsZWdhY3kgfSksCiAgICAgICk7CiAgICB9CiAgICBjb25zdCBjaG9pY2VzID0gKHVzZSkgPT4KICAgICAgWy4uLnJ1bGVzLnZhbHVlcygpXS5maWx0ZXIoCiAgICAgICAgKHIpID0+IHVzZS5pbmNsdWRlcyhvd25lcihyLmZyb20pKSAmJiB1c2UuaW5jbHVkZXMob3duZXIoci50bykpLAogICAgICApOwogICAgZnVuY3Rpb24gZGVmYXVsdHModXNlLCBhbGwgPSBmYWxzZSkgewogICAgICBjb25zdCBvY2N1cGllZCA9IG5ldyBTZXQoKSwKICAgICAgICBzZWxlY3RlZCA9IFtdOwogICAgICBmb3IgKGNvbnN0IHIgb2YgY2hvaWNlcyh1c2UpLnNvcnQoCiAgICAgICAgKGEsIGIpID0+IE51bWJlcihiLmxlZ2FjeSkgLSBOdW1iZXIoYS5sZWdhY3kpLAogICAgICApKSB7CiAgICAgICAgaWYgKChyLmxlZ2FjeSB8fCBhbGwpICYmICFvY2N1cGllZC5oYXMoci50bykpIHsKICAgICAgICAgIHNlbGVjdGVkLnB1c2goci5pZCk7CiAgICAgICAgICBvY2N1cGllZC5hZGQoci50byk7CiAgICAgICAgfQogICAgICB9CiAgICAgIHJldHVybiBzZWxlY3RlZDsKICAgIH0KICAgIGZ1bmN0aW9uIGNvbXBpbGUodXNlLCBsaW5rcyA9IGRlZmF1bHRzKHVzZSkpIHsKICAgICAgY2hlY2soQXJyYXkuaXNBcnJheShsaW5rcykgJiYgbGlua3MubGVuZ3RoIDw9IDE2LCAiUE9SVF9MSU5LUyIpOwogICAgICBjb25zdCBlbGlnaWJsZSA9IGNob2ljZXModXNlKTsKICAgICAgY29uc3QgdGFrZW4gPSBuZXcgU2V0KCksCiAgICAgICAgZ3JhcGggPSBuZXcgTWFwKCksCiAgICAgICAgdG9kbyA9IG5ldyBTZXQoKSwKICAgICAgICBzZWVuID0gbmV3IFNldCgpOwogICAgICBjb25zdCByb3V0ZXMgPSBsaW5rcy5tYXAoKGlkKSA9PiB7CiAgICAgICAgY29uc3Qgcm91dGUgPSBydWxlcy5nZXQoaWQpOwogICAgICAgIGNoZWNrKGVsaWdpYmxlLmluY2x1ZGVzKHJvdXRlKSwgIlBPUlRfUk9VVEUiKTsKICAgICAgICBjb25zdCB7IGZyb20sIHRvIH0gPSByb3V0ZTsKICAgICAgICBjaGVjayghdGFrZW4uaGFzKHRvKSwgIlBPUlRfQ09ORkxJQ1QiKTsKICAgICAgICB0YWtlbi5hZGQodG8pOwogICAgICAgIGNvbnN0IGFybXMgPSBncmFwaC5nZXQob3duZXIoZnJvbSkpIHx8IFtdOwogICAgICAgIGFybXMucHVzaChvd25lcih0bykpOwogICAgICAgIGdyYXBoLnNldChvd25lcihmcm9tKSwgYXJtcyk7CiAgICAgICAgcmV0dXJuIHJvdXRlOwogICAgICB9KTsKICAgICAgZnVuY3Rpb24gdmlzaXQobikgewogICAgICAgIGNoZWNrKCF0b2RvLmhhcyhuKSwgIlBPUlRfQ1lDTEUiKTsKICAgICAgICBpZiAoc2Vlbi5oYXMobikpIHJldHVybjsKICAgICAgICB0b2RvLmFkZChuKTsKICAgICAgICBmb3IgKGNvbnN0IG0gb2YgZ3JhcGguZ2V0KG4pIHx8IFtdKSB2aXNpdChtKTsKICAgICAgICB0b2RvLmRlbGV0ZShuKTsKICAgICAgICBzZWVuLmFkZChuKTsKICAgICAgfQogICAgICBmb3IgKGNvbnN0IGsgb2YgZ3JhcGgua2V5cygpKSB2aXNpdChrKTsKICAgICAgcmV0dXJuIE9iamVjdC5mcmVlemUocm91dGVzKTsKICAgIH0KICAgIGZ1bmN0aW9uIGNyZWF0ZSh1c2UsIGxpbmtzKSB7CiAgICAgIGNvbnN0IHJvdXRlcyA9IGNvbXBpbGUodXNlLCBsaW5rcyksCiAgICAgICAgbGlzdGVuZXJzID0gbmV3IE1hcCgpOwogICAgICBmdW5jdGlvbiByZWNlaXZlKGlucHV0LCBmbikgewogICAgICAgIGNoZWNrKAogICAgICAgICAgaW8uZ2V0KGlucHV0KT8uc3RhcnRzV2l0aCgiaW4iKSAmJgogICAgICAgICAgICB0eXBlb2YgZm4gPT09ICJmdW5jdGlvbiIgJiYKICAgICAgICAgICAgIWxpc3RlbmVycy5oYXMoaW5wdXQpLAogICAgICAgICAgIlBPUlRfUkVDRUlWRVIiLAogICAgICAgICk7CiAgICAgICAgbGlzdGVuZXJzLnNldChpbnB1dCwgZm4pOwogICAgICAgIHJldHVybiAoKSA9PiBsaXN0ZW5lcnMuZGVsZXRlKGlucHV0KTsKICAgICAgfQogICAgICBmdW5jdGlvbiBzZW5kKG91dHB1dCwgZGF0YSkgewogICAgICAgIGNoZWNrKGlvLmdldChvdXRwdXQpPy5zdGFydHNXaXRoKCJvdXQiKSwgIlBPUlRfU0VOREVSIik7CiAgICAgICAgY2hlY2sodmFsdWVzW2lvLmdldChvdXRwdXQpLnNsaWNlKDMpXShkYXRhKSwgIlBPUlRfVkFMVUUiKTsKICAgICAgICBsZXQgY291bnQgPSAwOwogICAgICAgIGZvciAoY29uc3QgciBvZiByb3V0ZXMpCiAgICAgICAgICBpZiAoci5mcm9tID09PSBvdXRwdXQgJiYgbGlzdGVuZXJzLmhhcyhyLnRvKSkgewogICAgICAgICAgICBsaXN0ZW5lcnMuZ2V0KHIudG8pKHN0cnVjdHVyZWRDbG9uZShkYXRhKSk7CiAgICAgICAgICAgIGNvdW50Kys7CiAgICAgICAgICB9CiAgICAgICAgcmV0dXJuIGNvdW50OwogICAgICB9CiAgICAgIHJldHVybiB7CiAgICAgICAgcm91dGVzLAogICAgICAgIHNlbmQsCiAgICAgICAgcmVjZWl2ZSwKICAgICAgICBlbmFibGVkOiAob3V0cHV0KSA9PiByb3V0ZXMuc29tZSgocikgPT4gci5mcm9tID09PSBvdXRwdXQpLAogICAgICAgIGRpc3Bvc2U6ICgpID0+IGxpc3RlbmVycy5jbGVhcigpLAogICAgICB9OwogICAgfQogICAgcmV0dXJuIE9iamVjdC5mcmVlemUoeyBjaG9pY2VzLCBkZWZhdWx0cywgY29tcGlsZSwgY3JlYXRlIH0pOwogIH0KICByZXR1cm4gT2JqZWN0LmZyZWV6ZSh7IC4uLnJlZ2lzdHJ5KHByZXNldHMpLCByZWdpc3RyeSB9KTsKfSkoKTsKCjsKInVzZSBzdHJpY3QiOwpnbG9iYWxUaGlzLkFwcFNwZWMgPSAoKCkgPT4gewogIGNvbnN0IFMgPSBTVkdEb2MsCiAgICBCID0gQmxvY2tzLAogICAgeyBlbnN1cmUgfSA9IFM7CiAgY29uc3QgbmFtZXMgPSBbCiAgICAidGl0bGUiLAogICAgInVzZSIsCiAgICAibGF5b3V0IiwKICAgICJ0aGVtZSIsCiAgICAicHJvdGVjdGlvbiIsCiAgICAibGFuZyIsCiAgICAiZmllbGRzIiwKICAgICJjb2x1bW5zIiwKICAgICJ0YXNrcyIsCiAgICAiZGVmYXVsdHMiLAogIF07CiAgY29uc3Qga2V5c0ZvciA9IChhKSA9PgogICAgT2JqZWN0Lmhhc093bihhLCAibGlua3MiKSA/IFsuLi5uYW1lcywgImxpbmtzIl0gOiBuYW1lczsKICBjb25zdCBtZXRhZGF0YSA9IFsiYXBsaWthY2phLnBvbGljeSIsICJrb21wb25lbnR5Lmpzb24iXTsKICBjb25zdCBtYWtlID0gKHRpdGxlLCB1c2UsIG9wdGlvbnMgPSB7fSkgPT4gewogICAgY29uc3QgZCA9IHsKICAgICAgdGl0bGUsCiAgICAgIHVzZTogQi5jaGVja2VkKHVzZSksCiAgICAgIGxheW91dDogImdyaWQiLAogICAgICB0aGVtZTogImZvcmVzdCIsCiAgICAgIHByb3RlY3Rpb246ICJwdWJsaWMiLAogICAgICBsYW5nOiAiZW5nIiwKICAgICAgZmllbGRzOiB1c2UuaW5jbHVkZXMoImZvcm0iKSA/IFsiTmF6d2EiLCAiQXV0b3IiLCAiT3BpcyJdIDogW10sCiAgICAgIGNvbHVtbnM6IHVzZS5pbmNsdWRlcygidGFibGUiKSA/IFsiUG96eWNqYSIsICJXYXJ0b8WbxIciXSA6IFtdLAogICAgICB0YXNrczogdXNlLmluY2x1ZGVzKCJjaGVja2xpc3QiKQogICAgICAgID8gWyJQcnp5Z290dWogbWF0ZXJpYcWCeSIsICJTcHJhd2TFuiB3eW5payIsICJaYXBpc3oga29wacSZIl0KICAgICAgICA6IFtdLAogICAgICBkZWZhdWx0czogW10sCiAgICAgIC4uLm9wdGlvbnMsCiAgICB9OwogICAgcmV0dXJuIGNoZWNrKGQpOwogIH07CiAgZnVuY3Rpb24gcHJvamVjdChhKSB7CiAgICBjb25zdCBtb2RzID0gWwogICAgICAuLi5uZXcgU2V0KFsKICAgICAgICAuLi5hLnVzZS5maWx0ZXIoKGspID0+IE9iamVjdC5oYXNPd24oUy5zZWN0aW9ucywgaykpLAogICAgICAgICJmaWxlcyIsCiAgICAgIF0pLAogICAgXTsKICAgIHJldHVybiBTLmNoZWNrKHsKICAgICAgdGl0bGU6IGEudGl0bGUsCiAgICAgIGNhdGVnb3J5OiAiQXBsaWthY2plIiwKICAgICAgbW9kdWxlczogbW9kcywKICAgICAgZmllbGRzOiBhLmZpZWxkcywKICAgICAgY29sdW1uczogYS5jb2x1bW5zLAogICAgICB0YXNrczogYS50YXNrcywKICAgICAgcHJvdGVjdGlvbjogYS5wcm90ZWN0aW9uLAogICAgICB0YWdzOiBhLnVzZS5zbGljZSgwLCA4KSwKICAgIH0pOwogIH0KICBmdW5jdGlvbiBjaGVjayhhKSB7CiAgICBlbnN1cmUoCiAgICAgIGEgJiYKICAgICAgICBPYmplY3Qua2V5cyhhKS5sZW5ndGggPT09IGtleXNGb3IoYSkubGVuZ3RoICYmCiAgICAgICAgbmFtZXMuZXZlcnkoKGspID0+IE9iamVjdC5oYXNPd24oYSwgaykpLAogICAgICAiQVBQX0ZJRUxEUyIsCiAgICApOwogICAgQi5jaGVja2VkKGEudXNlKTsKICAgIGlmIChPYmplY3QuaGFzT3duKGEsICJsaW5rcyIpKSB7CiAgICAgIGVuc3VyZShBcnJheS5pc0FycmF5KGEubGlua3MpLCAiUE9SVF9MSU5LUyIpOwogICAgICBTVkdEb2NQb3J0cy5jb21waWxlKGEudXNlLCBhLmxpbmtzKTsKICAgIH0KICAgIGVuc3VyZSgKICAgICAgWyJncmlkIiwgInN0YWNrIl0uaW5jbHVkZXMoYS5sYXlvdXQpICYmCiAgICAgICAgWyJmb3Jlc3QiLCAiaW5rIiwgInN1biJdLmluY2x1ZGVzKGEudGhlbWUpICYmCiAgICAgICAgWyJlbmciLCAicG9sIiwgImRldSJdLmluY2x1ZGVzKGEubGFuZyksCiAgICAgICJBUFBfVEhFTUUiLAogICAgKTsKICAgIGVuc3VyZSgKICAgICAgQXJyYXkuaXNBcnJheShhLmRlZmF1bHRzKSAmJiBhLmRlZmF1bHRzLmxlbmd0aCA8PSAyNCwKICAgICAgIkFQUF9ERUZBVUxUUyIsCiAgICApOwogICAgbGV0IHNlZW4gPSBuZXcgU2V0KCk7CiAgICBmb3IgKGNvbnN0IGRlZiBvZiBhLmRlZmF1bHRzKSB7CiAgICAgIGVuc3VyZSgKICAgICAgICB0eXBlb2YgZGVmID09PSAic3RyaW5nIiAmJgogICAgICAgICAgZGVmLmxlbmd0aCA8IDUwMCAmJgogICAgICAgICAgL15bYS16XStcLlthLXpBLVowLTlfXXsxLDI4fT1bXlx4MDAtXHgxZl0qJC8udGVzdChkZWYpICYmCiAgICAgICAgICBhLnVzZS5pbmNsdWRlcyhkZWYuc3BsaXQoIi4iKVswXSksCiAgICAgICAgIkFQUF9ERUZBVUxUIiwKICAgICAgKTsKICAgICAgY29uc3QgayA9IGRlZi5zbGljZSgwLCBkZWYuaW5kZXhPZigiPSIpKTsKICAgICAgZW5zdXJlKCFzZWVuLmhhcyhrKSwgIkFQUF9EVVBMSUNBVEUiKTsKICAgICAgc2Vlbi5hZGQoayk7CiAgICB9CiAgICBwcm9qZWN0KGEpOwogICAgcmV0dXJuIGE7CiAgfQogIGZ1bmN0aW9uIHBvbGljeShhKSB7CiAgICBjaGVjayhhKTsKICAgIHJldHVybiBbCiAgICAgICJET0NVTUVOVCBTVkdET0NfQVBQIiwKICAgICAgT2JqZWN0Lmhhc093bihhLCAibGlua3MiKSA/ICJWRVJTSU9OIDIiIDogIlZFUlNJT04gMSIsCiAgICAgICJMQU5HVUFHRSBQTCIsCiAgICAgICJNT0RFIFNUUklDVCIsCiAgICAgICdQVVJQT1NFICJQcnplbm/Fm25hIGFwbGlrYWNqYSB6IHphdHdpZXJkem9ueWNoIGtvbXBvbmVudMOzdyInLAogICAgICBPYmplY3QuaGFzT3duKGEsICJsaW5rcyIpCiAgICAgICAgPyAnUE9MSUNZICJzdmdkb2MuYXBwL3YyIicKICAgICAgICA6ICdQT0xJQ1kgInN2Z2RvYy5hcHAvdjEiJywKICAgICAgIlBST0ZJTEUgQVBQTElDQVRJT04iLAogICAgICAuLi5rZXlzRm9yKGEpLm1hcCgKICAgICAgICAoaykgPT4gIiAgIiArIGsudG9VcHBlckNhc2UoKSArICIgPSAiICsgSlNPTi5zdHJpbmdpZnkoYVtrXSksCiAgICAgICksCiAgICAgICJFTkQiLAogICAgICAiUlVMRSBCVUlMRCBUWVBFIFJFUVVJUkVEIiwKICAgICAgIldIRU4gSU5QVVQuVkFMSUQgPSAxIiwKICAgICAgJ0RPIEFMTE9XICJhc3NlbWJsZSInLAogICAgICAiIiwKICAgIF0uam9pbigiXG4iKTsKICB9CiAgZnVuY3Rpb24gcGFyc2Uoc3JjKSB7CiAgICBlbnN1cmUodHlwZW9mIHNyYyA9PT0gInN0cmluZyIgJiYgc3JjLmxlbmd0aCA8IDE2Mzg0LCAiQVBQX1NJWkUiKTsKICAgIGNvbnN0IGxpbmVzID0gc3JjLnRyaW0oKS5yZXBsYWNlQWxsKCJcclxuIiwgIlxuIikuc3BsaXQoIlxuIik7CiAgICBsZXQgYTsKICAgIHRyeSB7CiAgICAgIGEgPSBPYmplY3QuZnJvbUVudHJpZXMoCiAgICAgICAgKGxpbmVzWzFdID09PSAiVkVSU0lPTiAyIiA/IFsuLi5uYW1lcywgImxpbmtzIl0gOiBuYW1lcykubWFwKChrLCBpKSA9PiBbCiAgICAgICAgICBrLAogICAgICAgICAgSlNPTi5wYXJzZShsaW5lc1s3ICsgaV0uc3BsaXQoIiA9ICIpLnNsaWNlKDEpLmpvaW4oIiA9ICIpKSwKICAgICAgICBdKSwKICAgICAgKTsKICAgIH0gY2F0Y2ggewogICAgICB0aHJvdyBFcnJvcigiQVBQX0RTTCDCtyBTcHJhd2TFuiB3YXJ0b8WbY2kgSlNPTiIpOwogICAgfQogICAgZW5zdXJlKAogICAgICBwb2xpY3koYSkudHJpbSgpID09PSBsaW5lcy5qb2luKCJcbiIpLAogICAgICAiQVBQX0RTTCDCtyBOaWV6bmFuYSByZWd1xYJhIGFsYm8gdWvFgmFkIiwKICAgICk7CiAgICByZXR1cm4gYTsKICB9CiAgZnVuY3Rpb24gZmxvdyhhKSB7CiAgICBjb25zdCBrID0gYS51c2UuZmluZCgoaykgPT4gQi5pbmRleFtrXS5za2lsbCk7CiAgICByZXR1cm4gayA/IEIuaW5kZXhba10uc2tpbGwgOiBudWxsOwogIH0KICBmdW5jdGlvbiBhY3Rpb24oYSwgY2FwKSB7CiAgICBjb25zdCBvcCA9IGNhcC5vcGVyYXRpb25zLmZpbmQoKG9wKSA9PiBvcC5za2lsbCA9PT0gZmxvdyhhKSk7CiAgICBlbnN1cmUob3AsICJBUFBfUFJPQ0VTUyIpOwogICAgcmV0dXJuIEZsb3cucGxhbihjYXAsIG9wLnVyaSwgYS5sYW5nLCAzLCB0cnVlKTsKICB9CiAgZnVuY3Rpb24gYXNzZW1ibGUoYSwgbSA9IG51bGwsIGF0dGFjaG1lbnRzID0gW10pIHsKICAgIGNvbnN0IHAgPSBwcm9qZWN0KGNoZWNrKGEpKTsKICAgIGlmIChtKSB7CiAgICAgIGVuc3VyZSgKICAgICAgICBmbG93KGEpICYmIG0uZmlsZXMuc29tZSgoeCkgPT4geC5uYW1lID09PSAid3luaWsuanNvbiIpLAogICAgICAgICJBUFBfUkVTVUxUIiwKICAgICAgKTsKICAgICAgY29uc3QgciA9IEpTT04ucGFyc2UoCiAgICAgICAgUy5kZWMuZGVjb2RlKG0uZmlsZXMuZmluZCgoeCkgPT4geC5uYW1lID09PSAid3luaWsuanNvbiIpLmRhdGEpLAogICAgICApOwogICAgICBlbnN1cmUoCiAgICAgICAgci5lbmdpbmUgPT09IGZsb3coYSkgJiYKICAgICAgICAgIHIubGFuZ3VhZ2UgPT09IGEubGFuZyAmJgogICAgICAgICAgci5yZXZpZXdfcmVxdWlyZWQgJiYKICAgICAgICAgIHIuYXV0b19wb3N0ID09PSBmYWxzZSwKICAgICAgICAiQVBQX0VWSURFTkNFIiwKICAgICAgKTsKICAgICAgY29uc3QgbmFtZSA9IHAudGl0bGU7CiAgICAgIE9iamVjdC5hc3NpZ24ocCwgbS5wLCB7CiAgICAgICAgdGl0bGU6IG5hbWUsCiAgICAgICAgY2F0ZWdvcnk6ICJBcGxpa2FjamUiLAogICAgICAgIHRhZ3M6IGEudXNlLnNsaWNlKDAsIDgpLAogICAgICAgIG1vZHVsZXM6IFsuLi5uZXcgU2V0KFsuLi5tLnAubW9kdWxlcywgLi4ucC5tb2R1bGVzXSldLAogICAgICAgIHByb3RlY3Rpb246IGEucHJvdGVjdGlvbiwKICAgICAgfSk7CiAgICAgIGlmIChwLm1vZHVsZXMuaW5jbHVkZXMoInRhYmxlIikgJiYgIXAuY29sdW1ucy5sZW5ndGgpCiAgICAgICAgcC5jb2x1bW5zID0gYS5jb2x1bW5zOwogICAgfQogICAgY29uc3Qgc3RhdGUgPSBtID8gc3RydWN0dXJlZENsb25lKG0uc3RhdGUpIDogUy5pbml0aWFsKHApOwogICAgY29uc3QgZmlsZXMgPSBbCiAgICAgIC4uLihtPy5maWxlcyB8fCBbXSksCiAgICAgIC4uLmF0dGFjaG1lbnRzLAogICAgICB7IG5hbWU6IG1ldGFkYXRhWzBdLCBkYXRhOiBTLmVuYy5lbmNvZGUocG9saWN5KGEpKSB9LAogICAgICB7IG5hbWU6IG1ldGFkYXRhWzFdLCBkYXRhOiBTLmVuYy5lbmNvZGUoInt9IikgfSwKICAgIF07CiAgICBTLmNoZWNrKHApOwogICAgUy52YWxpZFN0YXRlKHAsIHN0YXRlKTsKICAgIFMuZmlsZXNPayhwLCBmaWxlcyk7CiAgICByZXR1cm4geyBwLCBzdGF0ZSwgZmlsZXMgfTsKICB9CiAgZnVuY3Rpb24gbWFuaWZlc3QobSkgewogICAgY29uc3QgZiA9IG0uZmlsZXMuZmluZCgoeCkgPT4geC5uYW1lID09PSBtZXRhZGF0YVswXSk7CiAgICBpZiAoIWYgfHwgbS5wLmNhdGVnb3J5ICE9PSAiQXBsaWthY2plIikgcmV0dXJuIG51bGw7CiAgICBjb25zdCBhID0gcGFyc2UoUy5kZWMuZGVjb2RlKGYuZGF0YSkpOwogICAgZW5zdXJlKAogICAgICBhLnRpdGxlID09PSBtLnAudGl0bGUgJiYKICAgICAgICBhLnByb3RlY3Rpb24gPT09IG0ucC5wcm90ZWN0aW9uICYmCiAgICAgICAgSlNPTi5zdHJpbmdpZnkobS5wLnRhZ3MpID09PSBKU09OLnN0cmluZ2lmeShhLnVzZS5zbGljZSgwLCA4KSksCiAgICAgICJBUFBfQklORElORyIsCiAgICApOwogICAgY29uc3Qgc3RhdGUgPSBtLmZpbGVzLmZpbmQoKHgpID0+IHgubmFtZSA9PT0gbWV0YWRhdGFbMV0pOwogICAgZW5zdXJlKHN0YXRlICYmIHN0YXRlLmRhdGEubGVuZ3RoIDw9IDI2MjE0NCwgIkFQUF9TVEFURSIpOwogICAgY29uc3QgZGF0YSA9IEpTT04ucGFyc2UoUy5kZWMuZGVjb2RlKHN0YXRlLmRhdGEpKTsKICAgIGVuc3VyZSgKICAgICAgZGF0YSAmJgogICAgICAgIHR5cGVvZiBkYXRhID09PSAib2JqZWN0IiAmJgogICAgICAgICFBcnJheS5pc0FycmF5KGRhdGEpICYmCiAgICAgICAgT2JqZWN0LmtleXMoZGF0YSkubGVuZ3RoIDw9IDEyMCAmJgogICAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEpLmV2ZXJ5KAogICAgICAgICAgKFtrLCB2XSkgPT4KICAgICAgICAgICAgL15bYS16XStcLlthLXpBLVowLTlfXXsxLDI4fSQvLnRlc3QoaykgJiYKICAgICAgICAgICAgYS51c2UuaW5jbHVkZXMoay5zcGxpdCgiLiIpWzBdKSAmJgogICAgICAgICAgICB0eXBlb2YgdiA9PT0gInN0cmluZyIgJiYKICAgICAgICAgICAgdi5sZW5ndGggPD0gNjU1MzYsCiAgICAgICAgKSwKICAgICAgIkFQUF9TVEFURSIsCiAgICApOwogICAgcmV0dXJuIHsgYSwgZGF0YSB9OwogIH0KICBmdW5jdGlvbiBwcm9wb3NhbChxLCBwcm92aWRlciwgcmF3LCBtZXRob2QgPSAiZ3VpZGVkIikgewogICAgY29uc3QgaCA9IEIuaGludHMocSk7CiAgICBpZiAocHJvdmlkZXIgPT09ICJydWxlcyIpCiAgICAgIHJldHVybiB7IHVzZTogQi5jaGVja2VkKGgueWVzKSwgZXh0cmE6IFtdLCBtaXNzaW5nOiBbXSwgYmxvY2tlZDogaC5ubyB9OwogICAgY29uc3QgbW9kZWwgPSBCLmRlY29kZShyYXcpOwogICAgY29uc3QgdXNlID0gbWV0aG9kID09PSAiZ3VpZGVkIiA/IEIuYXNzaXN0ZWQocSwgbW9kZWwpIDogbW9kZWw7CiAgICByZXR1cm4gewogICAgICB1c2UsCiAgICAgIG1vZGVsLAogICAgICBleHRyYTogbW9kZWwuZmlsdGVyKChrKSA9PiAhaC55ZXMuaW5jbHVkZXMoaykpLAogICAgICBtaXNzaW5nOiBoLnllcy5maWx0ZXIoKGspID0+ICFtb2RlbC5pbmNsdWRlcyhrKSksCiAgICAgIGJsb2NrZWQ6IGgubm8sCiAgICB9OwogIH0KICBmdW5jdGlvbiB0aXRsZUZvcihxKSB7CiAgICByZXR1cm4gKAogICAgICBxCiAgICAgICAgLnJlcGxhY2UoL1tcXC86Kj8iPD58XHgwMC1ceDFmXS9nLCAiICIpCiAgICAgICAgLnJlcGxhY2UoL1xzKy9nLCAiICIpCiAgICAgICAgLnNsaWNlKDAsIDY4KQogICAgICAgIC50cmltKCkKICAgICAgICAucmVwbGFjZSgvWy4gXSskLywgIiIpIHx8ICJNb2phIGFwbGlrYWNqYSIKICAgICk7CiAgfQogIGZ1bmN0aW9uIGFwcGx5TGFiZWxzKGEsIHEpIHsKICAgIGZvciAoY29uc3QgW2tleSwgd29yZF0gb2YgWwogICAgICBbImZpZWxkcyIsICJwb2xhIl0sCiAgICAgIFsiY29sdW1ucyIsICJrb2x1bW55Il0sCiAgICAgIFsidGFza3MiLCAiemFkYW5pYSJdLAogICAgXSkgewogICAgICBjb25zdCBtID0gbmV3IFJlZ0V4cCgiKD86Xnw7KVxccyoiICsgd29yZCArICJcXHMqOlxccyooW147XSspIiwgImkiKS5leGVjKAogICAgICAgIHEsCiAgICAgICk7CiAgICAgIGlmIChhW2tleV0ubGVuZ3RoICYmIG0pCiAgICAgICAgYVtrZXldID0gbVsxXQogICAgICAgICAgLnNwbGl0KCIsIikKICAgICAgICAgIC5tYXAoKHgpID0+IHgudHJpbSgpKQogICAgICAgICAgLmZpbHRlcihCb29sZWFuKTsKICAgIH0KICAgIGlmIChhLnVzZS5pbmNsdWRlcygibWFwIikpIHsKICAgICAgY29uc3QgY29vcmRzID0KICAgICAgICAvKD86XnxccykoLT9cZHsxLDJ9XC5cZHsxLDh9KVxzKlssOyBdXHMqKC0/XGR7MSwzfVwuXGR7MSw4fSkoPz1cc3wkfFsuO10pLy5leGVjKAogICAgICAgICAgcSwKICAgICAgICApOwogICAgICBpZiAoY29vcmRzKSB7CiAgICAgICAgZW5zdXJlKAogICAgICAgICAgTWF0aC5hYnMoK2Nvb3Jkc1sxXSkgPD0gODUgJiYgTWF0aC5hYnMoK2Nvb3Jkc1syXSkgPD0gMTgwLAogICAgICAgICAgIk1BUF9SQU5HRSIsCiAgICAgICAgKTsKICAgICAgICBhLmRlZmF1bHRzID0gWwogICAgICAgICAgLi4uYS5kZWZhdWx0cy5maWx0ZXIoKHgpID0+ICEvXm1hcFwuKGxhdHxsb24pPS8udGVzdCh4KSksCiAgICAgICAgICAibWFwLmxhdD0iICsgY29vcmRzWzFdLAogICAgICAgICAgIm1hcC5sb249IiArIGNvb3Jkc1syXSwKICAgICAgICBdOwogICAgICB9CiAgICB9CiAgICByZXR1cm4gY2hlY2soYSk7CiAgfQogIHJldHVybiB7CiAgICBtYWtlLAogICAgcG9saWN5LAogICAgcGFyc2UsCiAgICBwcm9qZWN0LAogICAgY2hlY2ssCiAgICBhY3Rpb24sCiAgICBmbG93LAogICAgYXNzZW1ibGUsCiAgICBtYW5pZmVzdCwKICAgIHByb3Bvc2FsLAogICAgdGl0bGVGb3IsCiAgICBhcHBseUxhYmVscywKICAgIG1ldGFkYXRhLAogIH07Cn0pKCk7Cgo7CiJ1c2Ugc3RyaWN0IjsKZ2xvYmFsVGhpcy5QYXJ0cyA9ICgoKSA9PiB7CiAgY29uc3QgaGFuZGxlcnMgPSBuZXcgTWFwKCk7CiAgZnVuY3Rpb24gcmVnaXN0ZXIoaWQsIGZuKSB7CiAgICBTVkdEb2MuZW5zdXJlKAogICAgICBPYmplY3QuaGFzT3duKEJsb2Nrcy5pbmRleCwgaWQpICYmCiAgICAgICAgIWhhbmRsZXJzLmhhcyhpZCkgJiYKICAgICAgICB0eXBlb2YgZm4gPT09ICJmdW5jdGlvbiIsCiAgICAgICJQQVJUX0RFRiIsCiAgICApOwogICAgaGFuZGxlcnMuc2V0KGlkLCBmbik7CiAgfQogIGNvbnN0IGhpZGRlbiA9IChuKSA9PgogICAgQXBwU3BlYy5tZXRhZGF0YS5pbmNsdWRlcyhuKSB8fCAvXmFzc2V0LVthLXpdKy1cZFwuLy50ZXN0KG4pOwogIGZ1bmN0aW9uIG1vdW50KHJvb3QsIG0sIG1hbmlmZXN0LCBtYXJrLCBmYWlsKSB7CiAgICBjb25zdCB7IGEsIGRhdGEgfSA9IG1hbmlmZXN0LAogICAgICB7IGVsLCBwdXQsIGJ0biwgc2F2ZSB9ID0gVmlldywKICAgICAgUyA9IFNWR0RvYzsKICAgIGNvbnN0IGdyaWQgPSBlbCgiZGl2IiwgInBhcnRHcmlkICIgKyBhLmxheW91dCArICIgIiArIGEudGhlbWUpOwogICAgY29uc3QgZGVmID0gT2JqZWN0LmZyb21FbnRyaWVzKAogICAgICBhLmRlZmF1bHRzLm1hcCgocykgPT4gWwogICAgICAgIHMuc2xpY2UoMCwgcy5pbmRleE9mKCI9IikpLAogICAgICAgIHMuc2xpY2Uocy5pbmRleE9mKCI9IikgKyAxKSwKICAgICAgXSksCiAgICApOwogICAgY29uc3QgYnVzID0gU1ZHRG9jUG9ydHMuY3JlYXRlKGEudXNlLCBhLmxpbmtzKTsKICAgIGNvbnN0IGxpc3RlbmVycyA9IG5ldyBNYXAoKSwKICAgICAgY2xlYW51cCA9IFtdLAogICAgICBsaW5rcyA9IG5ldyBNYXAoKSwKICAgICAgbW9kZWxGaWxlcyA9IG0uZmlsZXM7CiAgICBjb25zdCBlbWl0ID0gKGtleSwgdikgPT4gewogICAgICBmb3IgKGNvbnN0IGZuIG9mIGxpc3RlbmVycy5nZXQoa2V5KSB8fCBbXSkgZm4odik7CiAgICB9OwogICAgY29uc3Qgb24gPSAoa2V5LCBmbikgPT4KICAgICAgbGlzdGVuZXJzLnNldChrZXksIFsuLi4obGlzdGVuZXJzLmdldChrZXkpIHx8IFtdKSwgZm5dKTsKICAgIGNvbnN0IGNhcCA9IHB1dCgKICAgICAgZWwoImRpdiIsICJmbGV4IGFwcENhcHRpb24iKSwKICAgICAgZWwoImIiLCAiZXllYnJvdyIsICJBcGxpa2FjamEgU1ZHRG9jIiksCiAgICAgIGVsKCJzbWFsbCIsICIiLCBhLnVzZS5sZW5ndGggKyAiIGtvbXBvbmVudMOzdyIpLAogICAgICBidG4oCiAgICAgICAgIlBvYmllcnogRFNMIGFwbGlrYWNqaSIsCiAgICAgICAgKCkgPT4KICAgICAgICAgIHNhdmUoUy5zbHVnKGEudGl0bGUpICsgIi5wb2xpY3kiLCBBcHBTcGVjLnBvbGljeShhKSwgInRleHQvcGxhaW4iKSwKICAgICAgICAiY29tcGFjdCIsCiAgICAgICksCiAgICApOwogICAgcm9vdC5hcHBlbmQoY2FwLCBncmlkKTsKICAgIGZ1bmN0aW9uIHNhZmUoZm4pIHsKICAgICAgcmV0dXJuIGFzeW5jICguLi5hcmdzKSA9PiB7CiAgICAgICAgdHJ5IHsKICAgICAgICAgIHJldHVybiBhd2FpdCBmbiguLi5hcmdzKTsKICAgICAgICB9IGNhdGNoIChlKSB7CiAgICAgICAgICBmYWlsKGUpOwogICAgICAgIH0KICAgICAgfTsKICAgIH0KICAgIGZ1bmN0aW9uIHN0b3JlKGtleSwgdikgewogICAgICBjb25zdCBuZXh0ID0geyAuLi5kYXRhLCBba2V5XTogU3RyaW5nKHYpIH07CiAgICAgIGNvbnN0IGJ5dGVzID0gUy5lbmMuZW5jb2RlKEpTT04uc3RyaW5naWZ5KG5leHQpKTsKICAgICAgUy5lbnN1cmUoCiAgICAgICAgYnl0ZXMubGVuZ3RoIDw9IDI2MjE0NCAmJiBTdHJpbmcodikubGVuZ3RoIDw9IDY1NTM2LAogICAgICAgICJBUFBfU1RBVEUgwrcgWmEgZHXFvG8gZGFueWNoIiwKICAgICAgKTsKICAgICAgY29uc3QgaSA9IG1vZGVsRmlsZXMuZmluZEluZGV4KChmKSA9PiBmLm5hbWUgPT09IEFwcFNwZWMubWV0YWRhdGFbMV0pOwogICAgICBjb25zdCBmaWxlcyA9IG1vZGVsRmlsZXMuc2xpY2UoKTsKICAgICAgZmlsZXNbaV0gPSB7IG5hbWU6IEFwcFNwZWMubWV0YWRhdGFbMV0sIGRhdGE6IGJ5dGVzIH07CiAgICAgIFMuZmlsZXNPayhtLnAsIGZpbGVzKTsKICAgICAgZGF0YVtrZXldID0gU3RyaW5nKHYpOwogICAgICBtb2RlbEZpbGVzW2ldID0gZmlsZXNbaV07CiAgICAgIG1hcmsoKTsKICAgIH0KICAgIGZvciAoY29uc3QgaWQgb2YgYS51c2UpIHsKICAgICAgaWYgKE9iamVjdC5oYXNPd24oUy5zZWN0aW9ucywgaWQpKSBjb250aW51ZTsKICAgICAgY29uc3QgZGVzYyA9IEJsb2Nrcy5pbmRleFtpZF0sCiAgICAgICAgY2FyZCA9IHB1dCgKICAgICAgICAgIGVsKCJzZWN0aW9uIiwgInBhbmVsIHN0YWNrIHBhcnQiKSwKICAgICAgICAgIHB1dCgKICAgICAgICAgICAgZWwoImRpdiIsICJzcHJlYWQiKSwKICAgICAgICAgICAgZWwoImgyIiwgIiIsIGRlc2MubGFiZWwpLAogICAgICAgICAgICBlbCgic21hbGwiLCAicGFydFRhZyIsIGlkKSwKICAgICAgICAgICksCiAgICAgICAgKTsKICAgICAgY2FyZC5kYXRhc2V0LnBhcnQgPSBpZDsKICAgICAgZ3JpZC5hcHBlbmQoY2FyZCk7CiAgICAgIGNvbnN0IHJlYWQgPSAoaywgZCA9ICIiKSA9PgogICAgICAgIGRhdGFbaWQgKyAiLiIgKyBrXSA/PyBkZWZbaWQgKyAiLiIgKyBrXSA/PyBTdHJpbmcoZCk7CiAgICAgIGNvbnN0IHdyaXRlID0gKGssIHYpID0+IHN0b3JlKGlkICsgIi4iICsgaywgdik7CiAgICAgIGNvbnN0IGZpZWxkcyA9IHt9LAogICAgICAgIHVwZGF0ZXMgPSBbXTsKICAgICAgZnVuY3Rpb24gZmllbGQoaywgbmFtZSwgdmFsdWUgPSAiIiwgdHlwZSA9ICJ0ZXh0Iiwgb3B0ID0ge30pIHsKICAgICAgICBjb25zdCBiID0gZWwodHlwZSA9PT0gImFyZWEiID8gInRleHRhcmVhIiA6ICJpbnB1dCIpOwogICAgICAgIGlmICh0eXBlICE9PSAiYXJlYSIpIGIudHlwZSA9IHR5cGU7CiAgICAgICAgT2JqZWN0LmFzc2lnbihiLCBvcHQpOwogICAgICAgIGIudmFsdWUgPSByZWFkKGssIHZhbHVlKTsKICAgICAgICBiLmRhdGFzZXQucGFyYW0gPSBrOwogICAgICAgIGZpZWxkc1trXSA9IGI7CiAgICAgICAgYi5vbmlucHV0ID0gc2FmZSgoKSA9PiB7CiAgICAgICAgICB3cml0ZShrLCBiLnZhbHVlKTsKICAgICAgICAgIGZvciAoY29uc3QgZm4gb2YgdXBkYXRlcykgZm4oKTsKICAgICAgICB9KTsKICAgICAgICBjYXJkLmFwcGVuZChwdXQoZWwoImxhYmVsIiwgInBhcnRGaWVsZCIsIG5hbWUpLCBiKSk7CiAgICAgICAgcmV0dXJuIGI7CiAgICAgIH0KICAgICAgZnVuY3Rpb24gYWN0aW9uKGxhYmVsLCBmbiwgY2xzID0gImNvbXBhY3QiKSB7CiAgICAgICAgcmV0dXJuIGJ0bihsYWJlbCwgc2FmZShmbiksIGNscyk7CiAgICAgIH0KICAgICAgZnVuY3Rpb24gYXNzZXQoc2xvdCwgdHlwZSwgZm4pIHsKICAgICAgICBjb25zdCBpc1ZpZCA9IHR5cGUgPT09ICJ2aWRlbyIsCiAgICAgICAgICBwcmVmaXggPSAiYXNzZXQtIiArIGlkICsgIi0iICsgc2xvdCArICIuIiwKICAgICAgICAgIGFsbG93ZWQgPSBpc1ZpZAogICAgICAgICAgICA/IHsgd2VibTogInZpZGVvL3dlYm0iLCBtcDQ6ICJ2aWRlby9tcDQiIH0KICAgICAgICAgICAgOiB7CiAgICAgICAgICAgICAgICBwbmc6ICJpbWFnZS9wbmciLAogICAgICAgICAgICAgICAganBnOiAiaW1hZ2UvanBlZyIsCiAgICAgICAgICAgICAgICBqcGVnOiAiaW1hZ2UvanBlZyIsCiAgICAgICAgICAgICAgICB3ZWJwOiAiaW1hZ2Uvd2VicCIsCiAgICAgICAgICAgICAgfTsKICAgICAgICBjb25zdCBpbnB1dCA9IGVsKCJpbnB1dCIpOwogICAgICAgIGlucHV0LnR5cGUgPSAiZmlsZSI7CiAgICAgICAgaW5wdXQuc2V0QXR0cmlidXRlKCJhcmlhLWxhYmVsIiwgZGVzYy5sYWJlbCArICIgwrcgcGxpayAiICsgKHNsb3QgKyAxKSk7CiAgICAgICAgaW5wdXQuYWNjZXB0ID0gT2JqZWN0LnZhbHVlcyhhbGxvd2VkKS5qb2luKCIsIik7CiAgICAgICAgY29uc3Qgcm93ID0gZWwoImRpdiIsICJhc3NldExpbmUiKSwKICAgICAgICAgIHN0YXR1cyA9IGVsKAogICAgICAgICAgICAic21hbGwiLAogICAgICAgICAgICAiIiwKICAgICAgICAgICAgZGVzYy5sYWJlbCArICIgwrcgb2JyYXogIiArIChzbG90ICsgMSkgKyAiIGRvIDEyIE1pQiIsCiAgICAgICAgICApOwogICAgICAgIGlmIChpc1ZpZCkgc3RhdHVzLnRleHRDb250ZW50ID0gIkZpbG0gZG8gMTIgTWlCIjsKICAgICAgICBjb25zdCBmaW5kID0gKCkgPT4KICAgICAgICAgIG1vZGVsRmlsZXMuZmluZEluZGV4KChmKSA9PiBmLm5hbWUuc3RhcnRzV2l0aChwcmVmaXgpKTsKICAgICAgICBmdW5jdGlvbiBjbGVhclVSTCgpIHsKICAgICAgICAgIGlmIChsaW5rcy5oYXMocHJlZml4KSkgVVJMLnJldm9rZU9iamVjdFVSTChsaW5rcy5nZXQocHJlZml4KSk7CiAgICAgICAgICBsaW5rcy5kZWxldGUocHJlZml4KTsKICAgICAgICB9CiAgICAgICAgZnVuY3Rpb24gc2hvdyhmKSB7CiAgICAgICAgICBjbGVhclVSTCgpOwogICAgICAgICAgaWYgKCFmKSB7CiAgICAgICAgICAgIHN0YXR1cy50ZXh0Q29udGVudCA9ICJCcmFrIHBsaWt1IjsKICAgICAgICAgICAgZm4obnVsbCk7CiAgICAgICAgICAgIHJldHVybjsKICAgICAgICAgIH0KICAgICAgICAgIGNvbnN0IGV4dCA9IGYubmFtZS5zcGxpdCgiLiIpLmF0KC0xKS50b0xvd2VyQ2FzZSgpOwogICAgICAgICAgUy5lbnN1cmUoT2JqZWN0Lmhhc093bihhbGxvd2VkLCBleHQpLCAiQVBQX01FRElBIik7CiAgICAgICAgICBjb25zdCB1cmwgPSBVUkwuY3JlYXRlT2JqZWN0VVJMKAogICAgICAgICAgICBuZXcgQmxvYihbZi5kYXRhXSwgeyB0eXBlOiBhbGxvd2VkW2V4dF0gfSksCiAgICAgICAgICApOwogICAgICAgICAgbGlua3Muc2V0KHByZWZpeCwgdXJsKTsKICAgICAgICAgIHN0YXR1cy50ZXh0Q29udGVudCA9CiAgICAgICAgICAgIGV4dC50b1VwcGVyQ2FzZSgpICsKICAgICAgICAgICAgIiDCtyAiICsKICAgICAgICAgICAgTWF0aC5jZWlsKGYuZGF0YS5sZW5ndGggLyAxMDI0KSArCiAgICAgICAgICAgICIgS2lCIjsKICAgICAgICAgIGZuKHVybCk7CiAgICAgICAgfQogICAgICAgIGlucHV0Lm9uY2hhbmdlID0gc2FmZShhc3luYyAoKSA9PiB7CiAgICAgICAgICBjb25zdCBmID0gaW5wdXQuZmlsZXNbMF07CiAgICAgICAgICBpZiAoIWYpIHJldHVybjsKICAgICAgICAgIGlucHV0LnZhbHVlID0gIiI7CiAgICAgICAgICBjb25zdCBleHQgPSBmLm5hbWUuc3BsaXQoIi4iKS5hdCgtMSkudG9Mb3dlckNhc2UoKTsKICAgICAgICAgIFMuZW5zdXJlKAogICAgICAgICAgICBmLnNpemUgPiAwICYmIGYuc2l6ZSA8PSBTLm1heEJ5dGVzICYmIE9iamVjdC5oYXNPd24oYWxsb3dlZCwgZXh0KSwKICAgICAgICAgICAgIkFQUF9NRURJQSDCtyBSb3ptaWFyIGx1YiBmb3JtYXQiLAogICAgICAgICAgKTsKICAgICAgICAgIGNvbnN0IHJlYyA9IHsKICAgICAgICAgICAgbmFtZTogcHJlZml4ICsgZXh0LAogICAgICAgICAgICBkYXRhOiBuZXcgVWludDhBcnJheShhd2FpdCBmLmFycmF5QnVmZmVyKCkpLAogICAgICAgICAgfTsKICAgICAgICAgIGNvbnN0IGkgPSBmaW5kKCksCiAgICAgICAgICAgIHogPSBtb2RlbEZpbGVzLnNsaWNlKCk7CiAgICAgICAgICBpZiAoaSA8IDApIHoucHVzaChyZWMpOwogICAgICAgICAgZWxzZSB6W2ldID0gcmVjOwogICAgICAgICAgUy5maWxlc09rKG0ucCwgeik7CiAgICAgICAgICBtb2RlbEZpbGVzLnNwbGljZSgwLCBtb2RlbEZpbGVzLmxlbmd0aCwgLi4ueik7CiAgICAgICAgICBtYXJrKCk7CiAgICAgICAgICBzaG93KHJlYyk7CiAgICAgICAgfSk7CiAgICAgICAgcm93LmFwcGVuZCgKICAgICAgICAgIGlucHV0LAogICAgICAgICAgYWN0aW9uKCJVc3XFhCIsICgpID0+IHsKICAgICAgICAgICAgY29uc3QgaSA9IGZpbmQoKTsKICAgICAgICAgICAgaWYgKGkgPj0gMCkgewogICAgICAgICAgICAgIG1vZGVsRmlsZXMuc3BsaWNlKGksIDEpOwogICAgICAgICAgICAgIG1hcmsoKTsKICAgICAgICAgICAgfQogICAgICAgICAgICBzaG93KG51bGwpOwogICAgICAgICAgfSksCiAgICAgICAgICBzdGF0dXMsCiAgICAgICAgKTsKICAgICAgICBjYXJkLmFwcGVuZChyb3cpOwogICAgICAgIGlmIChmaW5kKCkgPj0gMCkgc2hvdyhtb2RlbEZpbGVzW2ZpbmQoKV0pOwogICAgICAgIGVsc2UgewogICAgICAgICAgY29uc3QgbGlua2VkID0gbW9kZWxGaWxlcy5maWx0ZXIoZj0+IWhpZGRlbihmLm5hbWUpJiZPYmplY3QuaGFzT3duKGFsbG93ZWQsZi5uYW1lLnNwbGl0KCIuIikucG9wKCkudG9Mb3dlckNhc2UoKSkpW3Nsb3RdOwogICAgICAgICAgaWYobGlua2VkKXNob3cobGlua2VkKQogICAgICAgIH0KICAgICAgfQogICAgICBmdW5jdGlvbiBjYW52YXModywgaCkgewogICAgICAgIGNvbnN0IGMgPSBlbCgiY2FudmFzIiwgInN1cmZhY2UiKTsKICAgICAgICBjLndpZHRoID0gdzsKICAgICAgICBjLmhlaWdodCA9IGg7CiAgICAgICAgY2FyZC5hcHBlbmQoYyk7CiAgICAgICAgcmV0dXJuIGM7CiAgICAgIH0KICAgICAgZnVuY3Rpb24gcG5nKGMsIG4gPSBpZCkgewogICAgICAgIGMudG9CbG9iKChiKSA9PiB7CiAgICAgICAgICBpZiAoYikgc2F2ZShuICsgIi5wbmciLCBiLCAiaW1hZ2UvcG5nIik7CiAgICAgICAgICBlbHNlIGZhaWwoRXJyb3IoIlBORyIpKTsKICAgICAgICB9LCAiaW1hZ2UvcG5nIik7CiAgICAgIH0KICAgICAgZnVuY3Rpb24gaW1hZ2UodXJsLCBmbikgewogICAgICAgIGlmICghdXJsKSByZXR1cm4gZm4obnVsbCk7CiAgICAgICAgY29uc3QgaSA9IG5ldyBJbWFnZSgpOwogICAgICAgIGkub25sb2FkID0gc2FmZSgoKSA9PiB7CiAgICAgICAgICBTLmVuc3VyZShpLm5hdHVyYWxXaWR0aCAqIGkubmF0dXJhbEhlaWdodCA8PSAyMDAwMDAwMCwgIlBJWEVMUyIpOwogICAgICAgICAgZm4oaSk7CiAgICAgICAgfSk7CiAgICAgICAgaS5vbmVycm9yID0gKCkgPT4gZmFpbChFcnJvcigiTmllIG1vxbxuYSBvZGN6eXRhxIcgb2JyYXp1LiIpKTsKICAgICAgICBpLnNyYyA9IHVybDsKICAgICAgfQogICAgICBjb25zdCB0b29scyA9IHsKICAgICAgICBpZCwKICAgICAgICBjYXJkLAogICAgICAgIGEsCiAgICAgICAgbSwKICAgICAgICBjaGFuZ2VkOiBtYXJrLAogICAgICAgIGVsLAogICAgICAgIHB1dCwKICAgICAgICBhY3Rpb24sCiAgICAgICAgc2F2ZSwKICAgICAgICByZWFkLAogICAgICAgIHdyaXRlLAogICAgICAgIGZpZWxkLAogICAgICAgIGZpZWxkcywKICAgICAgICBhc3NldCwKICAgICAgICBpbWFnZSwKICAgICAgICBjYW52YXMsCiAgICAgICAgcG5nLAogICAgICAgIGZhaWwsCiAgICAgICAgb24sCiAgICAgICAgZW1pdCwKICAgICAgICBzZW5kOiAoaywgdikgPT4gYnVzLnNlbmQoaWQgKyAiLiIgKyBrLCB2KSwKICAgICAgICByZWNlaXZlOiAoaywgZm4pID0+IGJ1cy5yZWNlaXZlKGlkICsgIi4iICsgaywgZm4pLAogICAgICAgIGVuYWJsZWQ6IChrKSA9PiBidXMuZW5hYmxlZChpZCArICIuIiArIGspLAogICAgICAgIHJlYWRUYWJsZTogKCkgPT4gewogICAgICAgICAgY29uc3Qgcm91dGUgPSBidXMucm91dGVzLmZpbmQoCiAgICAgICAgICAgIChyKSA9PiByLnRvID09PSBpZCArICIudmFsdWVzIiAmJiByLmZyb20uZW5kc1dpdGgoIi5yb3dzIiksCiAgICAgICAgICApOwogICAgICAgICAgaWYgKE9iamVjdC5oYXNPd24oYSwgImxpbmtzIikpIFMuZW5zdXJlKHJvdXRlLCAiUE9SVF9ST1VURSIpOwogICAgICAgICAgUy5lbnN1cmUobS5zdGF0ZS5yb3dzLmxlbmd0aCwgIkJyYWsgZGFueWNoIHcgdGFiZWxpIik7CiAgICAgICAgICBjb25zdCByb3dzID0gbS5zdGF0ZS5yb3dzCiAgICAgICAgICAgIC5zbGljZSgwLCAxNCkKICAgICAgICAgICAgLm1hcCgocikgPT4gW1N0cmluZyhyWzBdID8/ICIiKS50cmltKCksIFN0cmluZyhyWzFdID8/ICIiKS50cmltKCldKTsKICAgICAgICAgIGlmICghT2JqZWN0Lmhhc093bihhLCAibGlua3MiKSkgcmV0dXJuIHJvd3M7CiAgICAgICAgICBTLmVuc3VyZSgKICAgICAgICAgICAgcm93cy5ldmVyeSgocikgPT4gclsxXSAhPT0gIiIpLAogICAgICAgICAgICAiUE9SVF9WQUxVRSIsCiAgICAgICAgICApOwogICAgICAgICAgYnVzLnNlbmQoCiAgICAgICAgICAgIHJvdXRlLmZyb20sCiAgICAgICAgICAgIHJvd3MubWFwKChbbCwgbl0pID0+IFtsLCBOdW1iZXIobi5yZXBsYWNlKCIsIiwgIi4iKSldKSwKICAgICAgICAgICk7CiAgICAgICAgICByZXR1cm4gbnVsbDsKICAgICAgICB9LAogICAgICAgIHRhYmxlTGlua2VkOgogICAgICAgICAgYnVzLnJvdXRlcy5zb21lKAogICAgICAgICAgICAocikgPT4gci50byA9PT0gaWQgKyAiLnZhbHVlcyIgJiYgci5mcm9tLmVuZHNXaXRoKCIucm93cyIpLAogICAgICAgICAgKSB8fAogICAgICAgICAgKGlkID09PSAiY2hhcnQiICYmCiAgICAgICAgICAgICFPYmplY3QuaGFzT3duKGEsICJsaW5rcyIpICYmCiAgICAgICAgICAgIG0uc3RhdGUucm93cy5sZW5ndGggPiAwKSwKICAgICAgICBzYWZlLAogICAgICAgIGNoYW5nZTogKGZuKSA9PiB1cGRhdGVzLnB1c2goZm4pLAogICAgICAgIGNsZWFudXA6IChmbikgPT4gY2xlYW51cC5wdXNoKGZuKSwKICAgICAgICByb3c6ICguLi5pdGVtcykgPT4gY2FyZC5hcHBlbmQocHV0KGVsKCJkaXYiLCAiZmxleCIpLCAuLi5pdGVtcykpLAogICAgICB9OwogICAgICB0cnkgewogICAgICAgIFMuZW5zdXJlKGhhbmRsZXJzLmhhcyhpZCksICJQQVJUX01JU1NJTkcgwrcgIiArIGlkKTsKICAgICAgICBoYW5kbGVycy5nZXQoaWQpKHRvb2xzKTsKICAgICAgfSBjYXRjaCAoZSkgewogICAgICAgIGNhcmQuZGF0YXNldC5mYWlsZWQgPSAidHJ1ZSI7CiAgICAgICAgY2FyZC5hcHBlbmQoZWwoInAiLCAiZGFuZ2VyIiwgZS5tZXNzYWdlKSk7CiAgICAgICAgZmFpbChlKTsKICAgICAgfQogICAgfQogICAgY29uc3QgY2hhbmdlZD0oKT0+ZW1pdCgiZmlsZXMtY2hhbmdlZCIpOwogICAgcm9vdC5hZGRFdmVudExpc3RlbmVyKCJzdmdkb2MtZmlsZXMiLGNoYW5nZWQpOwogICAgY2xlYW51cC5wdXNoKCgpPT5yb290LnJlbW92ZUV2ZW50TGlzdGVuZXIoInN2Z2RvYy1maWxlcyIsY2hhbmdlZCkpOwogICAgaWYgKCFncmlkLmNoaWxkcmVuLmxlbmd0aCkgZ3JpZC5yZW1vdmUoKTsKICAgIHJldHVybiAoKSA9PiB7CiAgICAgIGJ1cy5kaXNwb3NlKCk7CiAgICAgIGZvciAoY29uc3QgZGlzcG9zZSBvZiBjbGVhbnVwKSBkaXNwb3NlKCk7CiAgICAgIGZvciAoY29uc3QgdXJsIG9mIGxpbmtzLnZhbHVlcygpKSBVUkwucmV2b2tlT2JqZWN0VVJMKHVybCk7CiAgICAgIGxpbmtzLmNsZWFyKCk7CiAgICB9OwogIH0KICByZXR1cm4geyByZWdpc3RlciwgbW91bnQsIGhpZGRlbiwgaGFzOiAoaWQpID0+IGhhbmRsZXJzLmhhcyhpZCkgfTsKfSkoKTsKCjsKInVzZSBzdHJpY3QiOwovLyBUaGlzIGRhdGEgbGFuZ3VhZ2UgY2Fubm90IG5hbWUgVVJMcywgc2NyaXB0cywgZXZlbnQgaGFuZGxlcnMgb3IgaG9zdCBmdW5jdGlvbnMuCmdsb2JhbFRoaXMuUmVjaXBlID0gKCgpID0+IHsKICBjb25zdCBvcHMgPSBuZXcgTWFwKAogICAgT2JqZWN0LmVudHJpZXMoewogICAgICBhZGQ6IChhLCBiKSA9PiBhICsgYiwKICAgICAgc3ViOiAoYSwgYikgPT4gYSAtIGIsCiAgICAgIG11bDogKGEsIGIpID0+IGEgKiBiLAogICAgICBkaXY6IChhLCBiKSA9PiBhIC8gYiwKICAgICAgbWluOiBNYXRoLm1pbiwKICAgICAgbWF4OiBNYXRoLm1heCwKICAgIH0pLAogICk7CiAgZnVuY3Rpb24gb2sodGVzdCwgY29kZSA9ICJSRUNJUEUiKSB7CiAgICBpZiAoIXRlc3QpIHRocm93IEVycm9yKGNvZGUpOwogIH0KICBjb25zdCBvYmplY3QgPSAobywgbmFtZXMpID0+CiAgICBvaygKICAgICAgbyAmJgogICAgICAgIE9iamVjdC5nZXRQcm90b3R5cGVPZihvKSA9PT0gT2JqZWN0LnByb3RvdHlwZSAmJgogICAgICAgIE9iamVjdC5rZXlzKG8pLnNvcnQoKS5qb2luKCIgIikgPT09IG5hbWVzLnNwbGl0KCIgIikuc29ydCgpLmpvaW4oIiAiKSwKICAgICk7CiAgY29uc3QgbGFiZWwgPSAocywgbikgPT4KICAgIG9rKAogICAgICB0eXBlb2YgcyA9PT0gInN0cmluZyIgJiYKICAgICAgICBzLnRyaW0oKSA9PT0gcyAmJgogICAgICAgIHMubGVuZ3RoID4gMCAmJgogICAgICAgIHMubGVuZ3RoIDw9IG4gJiYKICAgICAgICAhL1s8Pnt9XHgwMC1ceDFmXHUyMDJhLVx1MjAyZVx1MjA2Ni1cdTIwNjldL3UudGVzdChzKSwKICAgICk7CiAgY29uc3QgbnVtYmVyID0gKHgpID0+CiAgICBvayhOdW1iZXIuaXNGaW5pdGUoeCkgJiYgTWF0aC5hYnMoeCkgPD0gMWUxMiwgIk5VTUJFUl9SQU5HRSIpOwogIGNvbnN0IGlkID0gKHMpID0+CiAgICB0eXBlb2YgcyA9PT0gInN0cmluZyIgJiYKICAgIC9eW2Etel1bYS16MC05LV17MSwzOX0kLy50ZXN0KHMpICYmCiAgICAhWyJjb25zdHJ1Y3RvciIsICJwcm90b3R5cGUiXS5pbmNsdWRlcyhzKTsKICBmdW5jdGlvbiBjaGVjayhyKSB7CiAgICBvYmplY3QociwgImlkIHZlcnNpb24gdGl0bGUgaW5wdXRzIG91dHB1dCB1bml0IHByb2dyYW0iKTsKICAgIG9rKAogICAgICBpZChyLmlkKSAmJgogICAgICAgIHR5cGVvZiByLnZlcnNpb24gPT09ICJzdHJpbmciICYmCiAgICAgICAgL14oMHxbMS05XVxkezAsM30pKFwuKDB8WzEtOV1cZHswLDN9KSl7Mn0kLy50ZXN0KHIudmVyc2lvbiksCiAgICApOwogICAgbGFiZWwoci50aXRsZSwgNjQpOwogICAgbGFiZWwoci5vdXRwdXQsIDQ4KTsKICAgIGxhYmVsKHIudW5pdCwgMTYpOwogICAgb2soQXJyYXkuaXNBcnJheShyLmlucHV0cykgJiYgci5pbnB1dHMubGVuZ3RoID4gMCAmJiByLmlucHV0cy5sZW5ndGggPD0gOCk7CiAgICBjb25zdCBrZXlzID0gbmV3IFNldCgpOwogICAgZm9yIChjb25zdCBmIG9mIHIuaW5wdXRzKSB7CiAgICAgIG9iamVjdChmLCAia2V5IGxhYmVsIHZhbHVlIik7CiAgICAgIG9rKAogICAgICAgIHR5cGVvZiBmLmtleSA9PT0gInN0cmluZyIgJiYKICAgICAgICAgIC9eW2Etel1bYS16MC05XXswLDE1fSQvLnRlc3QoZi5rZXkpICYmCiAgICAgICAgICAha2V5cy5oYXMoZi5rZXkpICYmCiAgICAgICAgICAhb3BzLmhhcyhmLmtleSkgJiYKICAgICAgICAgICFbImNvbnN0cnVjdG9yIiwgInByb3RvdHlwZSJdLmluY2x1ZGVzKGYua2V5KSwKICAgICAgKTsKICAgICAga2V5cy5hZGQoZi5rZXkpOwogICAgICBsYWJlbChmLmxhYmVsLCA0MCk7CiAgICAgIG51bWJlcihmLnZhbHVlKTsKICAgIH0KICAgIG9rKAogICAgICBBcnJheS5pc0FycmF5KHIucHJvZ3JhbSkgJiYKICAgICAgICByLnByb2dyYW0ubGVuZ3RoID4gMCAmJgogICAgICAgIHIucHJvZ3JhbS5sZW5ndGggPD0gNDgsCiAgICApOwogICAgbGV0IGRlcHRoID0gMDsKICAgIGZvciAoY29uc3Qgb3Agb2Ygci5wcm9ncmFtKSB7CiAgICAgIGlmICh0eXBlb2Ygb3AgPT09ICJudW1iZXIiKSB7CiAgICAgICAgbnVtYmVyKG9wKTsKICAgICAgICBkZXB0aCsrOwogICAgICB9IGVsc2UgaWYgKGtleXMuaGFzKG9wKSkgZGVwdGgrKzsKICAgICAgZWxzZSB7CiAgICAgICAgb2sob3BzLmhhcyhvcCkgJiYgZGVwdGggPj0gMiwgIlBST0dSQU0iKTsKICAgICAgICBkZXB0aC0tOwogICAgICB9CiAgICB9CiAgICBvayhkZXB0aCA9PT0gMSAmJiBbLi4ua2V5c10uZXZlcnkoKGspID0+IHIucHJvZ3JhbS5pbmNsdWRlcyhrKSksICJQUk9HUkFNIik7CiAgICByZXR1cm4gcjsKICB9CiAgZnVuY3Rpb24gcnVuKHIsIHZhbHVlcykgewogICAgY2hlY2socik7CiAgICBjb25zdCBzdGFjayA9IFtdOwogICAgZm9yIChjb25zdCBvcCBvZiByLnByb2dyYW0pIHsKICAgICAgaWYgKG9wcy5oYXMob3ApKSB7CiAgICAgICAgY29uc3QgeSA9IHN0YWNrLnBvcCgpLAogICAgICAgICAgeCA9IHN0YWNrLnBvcCgpOwogICAgICAgIGNvbnN0IHogPSBvcHMuZ2V0KG9wKSh4LCB5KTsKICAgICAgICBudW1iZXIoeik7CiAgICAgICAgc3RhY2sucHVzaCh6KTsKICAgICAgfSBlbHNlIHsKICAgICAgICBjb25zdCB2ID0gdHlwZW9mIG9wID09PSAibnVtYmVyIiA/IG9wIDogdmFsdWVzW29wXTsKICAgICAgICBudW1iZXIodik7CiAgICAgICAgc3RhY2sucHVzaCh2KTsKICAgICAgfQogICAgfQogICAgcmV0dXJuIHN0YWNrWzBdOwogIH0KICBmdW5jdGlvbiB2ZXJpZnkociwgZXhhbXBsZXMgPSBbXSkgewogICAgY2hlY2socik7CiAgICBydW4ociwgT2JqZWN0LmZyb21FbnRyaWVzKHIuaW5wdXRzLm1hcCgoZikgPT4gW2Yua2V5LCBmLnZhbHVlXSkpKTsKICAgIG9rKEFycmF5LmlzQXJyYXkoZXhhbXBsZXMpICYmIGV4YW1wbGVzLmxlbmd0aCA8PSAzMCk7CiAgICBmb3IgKGNvbnN0IHRlc3Qgb2YgZXhhbXBsZXMpIHsKICAgICAgb2JqZWN0KHRlc3QsICJpbiBvdXQiKTsKICAgICAgb2JqZWN0KHRlc3QuaW4sIHIuaW5wdXRzLm1hcCgoZikgPT4gZi5rZXkpLmpvaW4oIiAiKSk7CiAgICAgIG51bWJlcih0ZXN0Lm91dCk7CiAgICAgIG9rKE1hdGguYWJzKHJ1bihyLCB0ZXN0LmluKSAtIHRlc3Qub3V0KSA8IDFlLTcsICJFWEFNUExFX0ZBSUxFRCIpOwogICAgfQogICAgcmV0dXJuIHI7CiAgfQogIGNvbnN0IGV4YW1wbGUgPSB7CiAgICBpZDogInN1bSIsCiAgICB2ZXJzaW9uOiAiMS4wLjAiLAogICAgdGl0bGU6ICJTdW1hIiwKICAgIGlucHV0czogWwogICAgICB7IGtleTogImEiLCBsYWJlbDogIkEiLCB2YWx1ZTogMSB9LAogICAgICB7IGtleTogImIiLCBsYWJlbDogIkIiLCB2YWx1ZTogMiB9LAogICAgXSwKICAgIG91dHB1dDogIld5bmlrIiwKICAgIHVuaXQ6ICJzenQuIiwKICAgIHByb2dyYW06IFsiYSIsICJiIiwgImFkZCJdLAogIH07CiAgY29uc3Qgc3lzdGVtID0KICAgICJSZXR1cm4gT05FIEpTT04gb2JqZWN0IG9ubHkuIE5vIG1hcmtkb3duLCBVUkxzLCBzb3VyY2UgY29kZSBvciBhZGRpdGlvbmFsIGZpZWxkcy4gQnVpbGQgYSBkZWNpbWFsIGNhbGN1bGF0b3IgZnJvbSB0aGUgc3VwcGxpZWQgcHVycG9zZSBhbmQgcmVxdWVzdGVkIGlkLCB2ZXJzaW9uIDEuMC4wLiBVc2UgdGhlIGV4YWN0IGlucHV0IGtleXMgcmVxdWVzdGVkLiBTY2hlbWEgZXhhbXBsZTogIiArCiAgICBKU09OLnN0cmluZ2lmeShleGFtcGxlKSArCiAgICAnLiBFYWNoIGlucHV0IGtleSBtYXRjaGVzIFthLXpdW2EtejAtOV17MCwxNX0uIFVzZSAxLTggbnVtZXJpYyBpbnB1dHMuIHByb2dyYW0gdXNlcyBhbGwga2V5cy4gVXAgdG8gNDggcG9zdGZpeCB0b2tlbnM6IGlucHV0IGtleXMsIG51bWVyaWMgY29uc3RhbnRzLCBiaW5hcnkgYWRkIHN1YiBtdWwgZGl2IG1pbiBtYXguIFVzZSBmaW5pdGUgZGVmYXVsdHMuIExhYmVscyBpbiBQb2xpc2guIElmIHVuc3VwcG9ydGVkIHJldHVybiB7InVuc3VwcG9ydGVkIjp0cnVlfS4nOwogIHJldHVybiB7IGlkLCBjaGVjaywgcnVuLCB2ZXJpZnksIGV4YW1wbGUsIHN5c3RlbSB9Owp9KSgpOwoKOwoidXNlIHN0cmljdCI7Cmdsb2JhbFRoaXMuVmlldyA9ICgoKSA9PiB7CiAgY29uc3QgUyA9IFNWR0RvYzsKICBmdW5jdGlvbiBlbCh0YWcsIGNscyA9ICIiLCBzdHIgPSAiIikgewogICAgbGV0IGUgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KHRhZyk7CiAgICBlLmNsYXNzTmFtZSA9IGNsczsKICAgIGUudGV4dENvbnRlbnQgPSBzdHI7CiAgICByZXR1cm4gZTsKICB9CiAgZnVuY3Rpb24gcHV0KGUsIC4uLmNoaWxkcmVuKSB7CiAgICBlLmFwcGVuZCguLi5jaGlsZHJlbik7CiAgICByZXR1cm4gZTsKICB9CiAgZnVuY3Rpb24gYnRuKGxhYmVsLCBmbiwgY2xzID0gIiIpIHsKICAgIGxldCBiID0gZWwoImJ1dHRvbiIsIGNscywgbGFiZWwpOwogICAgYi50eXBlID0gImJ1dHRvbiI7CiAgICBiLm9uY2xpY2sgPSBmbjsKICAgIHJldHVybiBiOwogIH0KICBmdW5jdGlvbiBpbnB1dCh2YWwsIGZuLCBwbGFjZWhvbGRlciA9ICIiLCB0YWcgPSAiaW5wdXQiKSB7CiAgICBjb25zdCBhID0gZWwodGFnKTsKICAgIGEucGxhY2Vob2xkZXIgPSBwbGFjZWhvbGRlcjsKICAgIGEubWF4TGVuZ3RoID0gMTIwMDA7CiAgICBhLnZhbHVlID0gdmFsOwogICAgYS5vbmlucHV0ID0gKCkgPT4gZm4oYS52YWx1ZSk7CiAgICByZXR1cm4gYTsKICB9CiAgZnVuY3Rpb24gc2F2ZShuYW1lLCBieXRlcywgdHlwZSA9ICJhcHBsaWNhdGlvbi9vY3RldC1zdHJlYW0iKSB7CiAgICBsZXQgYSA9IGVsKCJhIiksCiAgICAgIHUgPSBVUkwuY3JlYXRlT2JqZWN0VVJMKG5ldyBCbG9iKFtieXRlc10sIHsgdHlwZSB9KSk7CiAgICBhLmhyZWYgPSB1OwogICAgYS5kb3dubG9hZCA9IG5hbWU7CiAgICBkb2N1bWVudC5ib2R5LmFwcGVuZChhKTsKICAgIGEuY2xpY2soKTsKICAgIGEucmVtb3ZlKCk7CiAgICBzZXRUaW1lb3V0KCgpID0+IFVSTC5yZXZva2VPYmplY3RVUkwodSksIDYwMDAwKTsKICB9CiAgZnVuY3Rpb24gY3N2KHJvd3MpIHsKICAgIHJldHVybiAoCiAgICAgICJcdWZlZmYiICsKICAgICAgcm93cwogICAgICAgIC5tYXAoKHJvdykgPT4KICAgICAgICAgIHJvdwogICAgICAgICAgICAubWFwKAogICAgICAgICAgICAgICh2KSA9PgogICAgICAgICAgICAgICAgJyInICsKICAgICAgICAgICAgICAgICgvXltcc10qWz0rXC1A77yd77yL77yN77ygXHRcclxuXS8udGVzdCh2KSA/ICInIiA6ICIiKSArCiAgICAgICAgICAgICAgICB2LnJlcGxhY2VBbGwoJyInLCAnIiInKSArCiAgICAgICAgICAgICAgICAnIicsCiAgICAgICAgICAgICkKICAgICAgICAgICAgLmpvaW4oIjsiKSwKICAgICAgICApCiAgICAgICAgLmpvaW4oIlxyXG4iKQogICAgKTsKICB9CiAgYXN5bmMgZnVuY3Rpb24gcmVhZEZpbGVzKGEpIHsKICAgIFMuZW5zdXJlKAogICAgICBhLmxlbmd0aCA8PSBTLm1heEZpbGVzICYmCiAgICAgICAgQXJyYXkuZnJvbShhKS5yZWR1Y2UoKG4sIGYpID0+IG4gKyBmLnNpemUsIDApIDw9IFMubWF4Qnl0ZXMsCiAgICAgICJTSVpFIMK3IERvIDMyIHBsaWvDs3cgaSAxMiBNaUIgxYLEhWN6bmllIiwKICAgICk7CiAgICByZXR1cm4gUHJvbWlzZS5hbGwoCiAgICAgIEFycmF5LmZyb20oYSwgYXN5bmMgKGYpID0+ICh7CiAgICAgICAgbmFtZTogZi5uYW1lLAogICAgICAgIGRhdGE6IG5ldyBVaW50OEFycmF5KGF3YWl0IGYuYXJyYXlCdWZmZXIoKSksCiAgICAgIH0pKSwKICAgICk7CiAgfQogIGNvbnN0IHR5cGVzID0gewogICAgcG5nOiAiaW1hZ2UvcG5nIiwKICAgIGpwZzogImltYWdlL2pwZWciLAogICAganBlZzogImltYWdlL2pwZWciLAogICAgd2VicDogImltYWdlL3dlYnAiLAogICAgZ2lmOiAiaW1hZ2UvZ2lmIiwKICAgIG1wNDogInZpZGVvL21wNCIsCiAgICB3ZWJtOiAidmlkZW8vd2VibSIsCiAgICBvZ2c6ICJhdWRpby9vZ2ciLAogICAgd2F2OiAiYXVkaW8vd2F2IiwKICAgIG1wMzogImF1ZGlvL21wZWciLAogIH07CgogIC8vIFNWR0RvYyBjb2xsZWN0aW9ucy4gVGhlIGNoaWxkIGlzIG9ubHkgcmVhZCB0aHJvdWdoIFNWR0RvYy50b2tlbiBhbmQgU1ZHRG9jLm9wZW4uCiAgLy8gTmV2ZXIgbW91bnQgYW4gYXR0YWNobWVudCdzIHJlYWRlciwgZm9yZWlnbk9iamVjdCwgSFRNTCBvciBTVkcgaW4gdGhpcyB2aWV3LgogIGZ1bmN0aW9uIGZpbGVEZWNrMzMoZywgZmlsZXMsIHJlbGVhc2UsIGFkZFVSTCwgcmVtb3ZlLCBkZXB0aD0wKSB7CiAgICBjb25zdCBleHQgPSBmID0+IGYubmFtZS5zcGxpdCgnLicpLnBvcCgpLnRvTG93ZXJDYXNlKCk7CiAgICBjb25zdCBjaGlsZCA9IGYgPT4gL1wuc3ZnZG9jXC5zdmckL2kudGVzdChmLm5hbWUpOwogICAgY29uc3Qgc2VhbGVkID0gZiA9PiBjaGlsZChmKSAmJiB0ZXh0KGYsIDMyNzY4KS5pbmNsdWRlcygnPG1ldGFkYXRhIGlkPSJzdmdkb2MtY29sbGVjdGlvbiI+U0RDMS4nKTsKICAgIGNvbnN0IHRleHQgPSAoZixuPTI2MjE0NCkgPT4gbmV3IFRleHREZWNvZGVyKCkuZGVjb2RlKGYuZGF0YS5zdWJhcnJheSgwLG4pKTsKICAgIGNvbnN0IHNpemUgPSBmID0+IGYuZGF0YS5sZW5ndGgudG9Mb2NhbGVTdHJpbmcoJ3BsJykrJyBCJzsKICAgIGNvbnN0IG5vdGUgPSB0ID0+IGVsKCdzbWFsbCcsJycsdCksIGggPSB0ID0+IGVsKCdoMycsJ3B2LWgnLHQpOwogICAgY29uc3QgYWN0aW9uID0gKG5hbWUsIGZuLCBjbHM9J2NvbXBhY3QnKSA9PiBidG4obmFtZSwgZm4sIGNscyk7CiAgICBjb25zdCBkb3dubG9hZCA9IChmLCBuYW1lPSdQb2JpZXJ6JykgPT4gYWN0aW9uKG5hbWUsKCk9PnNhdmUoZi5uYW1lLGYuZGF0YSkpOwogICAgY29uc3QgY2hpcCA9IChhLHYpID0+IHB1dChlbCgnZGl2JywncHYtY2hpcCcpLG5vdGUoYSksZWwoJ3N0cm9uZycsJycsdikpOwogICAgY29uc3QgZm9sZCA9IChsYWJlbCwuLi5raWRzKT0+cHV0KGVsKCdkZXRhaWxzJyksZWwoJ3N1bW1hcnknLCcnLGxhYmVsKSwuLi5raWRzKTsKICAgIGNvbnN0IHJvdyA9IChmLCAuLi5idXR0b25zKSA9PiBwdXQoZWwoJ2RpdicsJ3B2LXJvdycpLHB1dChlbCgnZGl2JywncHYtZmlsZScpLGVsKCdzdHJvbmcnLCcnLGYubmFtZSksbm90ZShzaXplKGYpKSksLi4uYnV0dG9ucyk7CiAgICBjb25zdCBuYXY9ZWwoJ25hdicpLHJhaWw9ZWwoJ2RpdicsJ3B2LW1lbnUgcHYtcmFpbCcpLHN0YWdlPWVsKCdkaXYnLCdwdi1zdGFnZScpOwogICAgcmFpbC5oaWRkZW49dHJ1ZTsKICAgIG5hdi5zZXRBdHRyaWJ1dGUoJ2FyaWEtbGFiZWwnLCdaYXdhcnRvxZvEhyBkb2t1bWVudHUnKTsKICAgIGcuY2xhc3NOYW1lPSdwdic7Zy5yZXBsYWNlQ2hpbGRyZW4obmF2LHJhaWwsc3RhZ2UpOwogICAgY29uc3QgdGFiID0gKGxhYmVsLGZuKT0+e2NvbnN0IGI9YWN0aW9uKGxhYmVsLGZuKTtuYXYuYXBwZW5kKGIpO3JldHVybiBifTsKICAgIGxldCBlcG9jaD0wOwogICAgZnVuY3Rpb24gcmVzZXQoYWN0aXZlKSB7CiAgICAgICsrZXBvY2g7cmVsZWFzZSgpO3N0YWdlLnJlcGxhY2VDaGlsZHJlbigpO3N0YWdlLmNsYXNzTmFtZT0ncHYtc3RhZ2UnOwogICAgICByYWlsLmhpZGRlbj10cnVlOwogICAgICBmb3IoY29uc3QgYiBvZiBuYXYuY2hpbGRyZW4pYi5zZXRBdHRyaWJ1dGUoJ2FyaWEtcHJlc3NlZCcsU3RyaW5nKGI9PT1hY3RpdmUpKTsKICAgICAgcmV0dXJuIGVwb2NoOwogICAgfQogICAgY29uc3QgY3VycmVudCA9IGkgPT4gaT09PWVwb2NoICYmIGcuY29udGFpbnMoc3RhZ2UpICYmIGcuaXNDb25uZWN0ZWQ7CiAgICBmdW5jdGlvbiBtZWRpYShmLCBjbHM9J3B2LWltZycpIHsKICAgICAgY29uc3QgdD10eXBlc1tleHQoZildOwogICAgICBjb25zdCB1cmw9VVJMLmNyZWF0ZU9iamVjdFVSTChuZXcgQmxvYihbZi5kYXRhXSx7dHlwZTp0fSkpOwogICAgICBhZGRVUkwodXJsKTsKICAgICAgY29uc3QgbT1lbCh0LnN0YXJ0c1dpdGgoJ2ltYWdlLycpPydpbWcnOnQuc3BsaXQoJy8nKVswXSxjbHMpOwogICAgICBtLmNvbnRyb2xzPXRydWU7bS5wcmVsb2FkPSdtZXRhZGF0YSc7bS5hbHQ9Zi5uYW1lO20uc3JjPXVybDsKICAgICAgcmV0dXJuIG07CiAgICB9CiAgICBmdW5jdGlvbiB0YWJsZShyb3dzKSB7CiAgICAgIGNvbnN0IHRhYmxlPWVsKCd0YWJsZScpOwogICAgICBmb3IgKGNvbnN0IFtpLHJdIG9mIHJvd3Muc2xpY2UoMCwyMDApLmVudHJpZXMoKSkgdGFibGUuYXBwZW5kKHB1dChlbCgndHInKSwuLi5yLnNsaWNlKDAsMjQpLm1hcCh2PT5lbChpPyd0ZCc6J3RoJywnJyxTdHJpbmcodikpKSkpOwogICAgICByZXR1cm4gcHV0KGVsKCdkaXYnLCdwdi1zY3JvbGwnKSx0YWJsZSk7CiAgICB9CiAgICBmdW5jdGlvbiBtZChzdHIpIHsKICAgICAgY29uc3QgZD1lbCgnZGl2JywncHYtZG9jIHN0YWNrJyk7CiAgICAgIGxldCBjb2RlPW51bGwsIHJvd3M9W107CiAgICAgIGNvbnN0IGZsdXNoPSgpPT57aWYocm93cy5sZW5ndGgpe2QuYXBwZW5kKHRhYmxlKHJvd3MpKTtyb3dzPVtdfX07CiAgICAgIGZvciAoY29uc3QgbCBvZiBzdHIuc3BsaXQoL1xyP1xuLykuc2xpY2UoMCwxMjAwKSkgewogICAgICAgIGlmKGwuc3RhcnRzV2l0aCgnfn5+Jyl8fGwuc3RhcnRzV2l0aChTdHJpbmcuZnJvbUNoYXJDb2RlKDk2KS5yZXBlYXQoMykpKSB7CiAgICAgICAgICBpZihjb2RlKWNvZGU9bnVsbDsgZWxzZSB7Y29kZT1lbCgncHJlJyk7ZC5hcHBlbmQoY29kZSl9IGNvbnRpbnVlOwogICAgICAgIH0KICAgICAgICBpZihjb2RlKXtjb2RlLmFwcGVuZChsKydcbicpO2NvbnRpbnVlfQogICAgICAgIGlmKGwuc3RhcnRzV2l0aCgnfCcpJiZsLmVuZHNXaXRoKCd8JykpewogICAgICAgICAgaWYoIS9eWy18OiBdKyQvLnRlc3QobCkpcm93cy5wdXNoKGwuc2xpY2UoMSwtMSkuc3BsaXQoJ3wnKS5tYXAodj0+di50cmltKCkucmVwbGFjZUFsbChTdHJpbmcuZnJvbUNoYXJDb2RlKDk2KSwnJykpKTsKICAgICAgICAgIGNvbnRpbnVlOwogICAgICAgIH0KICAgICAgICBmbHVzaCgpOwogICAgICAgIGlmKCFsLnRyaW0oKSkgY29udGludWU7CiAgICAgICAgY29uc3QgbGluZT1sLnJlcGxhY2UoL1sqXVsqXS9nLCcnKS5yZXBsYWNlKC9eXHMqWy0qXSAvLCfigKIgJykucmVwbGFjZUFsbChTdHJpbmcuZnJvbUNoYXJDb2RlKDk2KSwnJyk7CiAgICAgICAgZC5hcHBlbmQoZWwoL14jezEsNH0gLy50ZXN0KGxpbmUpPydoMyc6J3AnLCcnLGxpbmUucmVwbGFjZSgvXiN7MSw0fSAvLCcnKSkpOwogICAgICB9CiAgICAgIGZsdXNoKCk7cmV0dXJuIGQ7CiAgICB9CiAgICAvLyBBIGRlbGliZXJhdGVseSBuYXJyb3cgRFhGIHZpZXdlciBmb3IgdGhlIDItRCBzYW1wbGUgaW4gbW0uCiAgICBmdW5jdGlvbiBkeGYoc3RyLHBhcmFtcykgewogICAgICBjb25zdCBsaW5lcz1zdHIudHJpbSgpLnNwbGl0KC9ccj9cbi8pLm1hcCh4PT54LnRyaW0oKSk7CiAgICAgIGlmKGxpbmVzLmxlbmd0aD4yMDAwMHx8bGluZXMubGVuZ3RoJTIpIHJldHVybiBudWxsOwogICAgICBsZXQgcGFydD0nJyxwb2x5PVtdLGhvbGVzPVtdLHVuaXQ9ZmFsc2UsY2xvc2VkPWZhbHNlOwogICAgICBmb3IobGV0IGk9MDtpPGxpbmVzLmxlbmd0aDtpKz0yKXsKICAgICAgICBjb25zdCBrPWxpbmVzW2ldLHY9bGluZXNbaSsxXTsKICAgICAgICBpZihrPT09JzknJiZ2PT09JyRJTlNVTklUUycmJmxpbmVzW2krMl09PT0nNzAnKXVuaXQ9bGluZXNbaSszXT09PSc0JzsKICAgICAgICBpZihrPT09JzAnKXtwYXJ0PXY7aWYodj09PSdDSVJDTEUnKWhvbGVzLnB1c2goe30pO2NvbnRpbnVlfQogICAgICAgIGlmKHBhcnQ9PT0nQ0lSQ0xFJyYmWycxMCcsJzIwJywnNDAnXS5pbmNsdWRlcyhrKSlob2xlcy5hdCgtMSlba109TnVtYmVyKHYpOwogICAgICAgIGlmKHBhcnQ9PT0nTFdQT0xZTElORScpewogICAgICAgICAgaWYoaz09PSc3MCcpY2xvc2VkPXY9PT0nMSc7CiAgICAgICAgICBpZihrPT09JzEwJyYmbGluZXNbaSsyXT09PScyMCcpcG9seS5wdXNoKFtOdW1iZXIodiksTnVtYmVyKGxpbmVzW2krM10pXSk7CiAgICAgICAgfQogICAgICB9CiAgICAgIGlmKCFjbG9zZWR8fCF1bml0fHxwb2x5Lmxlbmd0aCE9PTR8fCFwb2x5LmZsYXQoKS5ldmVyeShOdW1iZXIuaXNGaW5pdGUpfHwhaG9sZXMuZXZlcnkoYT0+W2FbMTBdLGFbMjBdLGFbNDBdXS5ldmVyeShOdW1iZXIuaXNGaW5pdGUpJiZhWzQwXT4wKSlyZXR1cm4gbnVsbDsKICAgICAgY29uc3QgeD1wb2x5Lm1hcChwPT5wWzBdKSx5PXBvbHkubWFwKHA9PnBbMV0pLGx4PU1hdGgubWluKC4uLngpLGx5PU1hdGgubWluKC4uLnkpLHc9TWF0aC5tYXgoLi4ueCktbHgsYj1NYXRoLm1heCguLi55KS1seTsKICAgICAgaWYoISh3PjAmJmI+MCYmdzwxZTYmJmI8MWU2KSlyZXR1cm4gbnVsbDsKICAgICAgY29uc3QgZD1lbCgnZGl2JywncHYtYm94JyksY2FudmFzPWVsKCdjYW52YXMnKTsKICAgICAgY2FudmFzLndpZHRoPTc2MDtjYW52YXMuaGVpZ2h0PTM3MDsKICAgICAgY29uc3QgYz1jYW52YXMuZ2V0Q29udGV4dCgnMmQnKSxrPU1hdGgubWluKDcwMC93LDMyMi9iKTsKICAgICAgYy50cmFuc2xhdGUoMzgwLDE4NSk7Yy5zY2FsZShrLC1rKTtjLnRyYW5zbGF0ZSgtbHgtdy8yLC1seS1iLzIpOwogICAgICBjLmZpbGxTdHlsZT0nI2Q4ZWJlOSc7Yy5zdHJva2VTdHlsZT0nIzExNTY0OSc7Yy5saW5lV2lkdGg9Mi9rO2MuYmVnaW5QYXRoKCk7CiAgICAgIGZvcihjb25zdCBbYSx0XSBvZiBwb2x5KWMubGluZVRvKGEsdCk7CiAgICAgIGMuY2xvc2VQYXRoKCk7Yy5maWxsKCk7Yy5zdHJva2UoKTsKICAgICAgZm9yKGNvbnN0IHAgb2YgaG9sZXMpe2MuYmVnaW5QYXRoKCk7Yy5hcmMocFsxMF0scFsyMF0scFs0MF0sMCwyKk1hdGguUEkpO2MuZmlsbFN0eWxlPScjMTQ1NTQ0JztjLmZpbGwoKX0KICAgICAgY29uc3QgZGlhbT1bLi4ubmV3IFNldChob2xlcy5tYXAoYT0+YVs0MF0qMikpXTsKICAgICAgZC5hcHBlbmQoZWwoJ3N0cm9uZycsJycsICdSeXN1bmVrIERYRiAgwrcgICcrdysnIMOXICcrYisnIG1tICDCtyAgb3R3b3J5ICcraG9sZXMubGVuZ3RoKycgc3p0LiAgwrcgIMOYICcrZGlhbS5qb2luKCcsICcpKycgbW0nKSxjYW52YXMsbm90ZSgnUnp1dCBwb21vY25pY3p5LiBPZGN6eXQgb2JyeXN1IExXUE9MWUxJTkUgaSBva3LEmWfDs3cgQ0lSQ0xFLicpKTsKICAgICAgaWYgKHBhcmFtcyAmJiBwYXJhbXMud2lkdGggJiYgcGFyYW1zLmhlaWdodCAmJiAodyE9PStwYXJhbXMud2lkdGh8fGIhPT0rcGFyYW1zLmhlaWdodHx8aG9sZXMubGVuZ3RoIT09K3BhcmFtcy5ob2xlc3x8ZGlhbS5zb21lKHY9PnYhPT0rcGFyYW1zLmRpYW1ldGVyKSkpIHsKICAgICAgICBkLnByZXBlbmQoZWwoJ3AnLCdwdi13YXJuJywnV3N0cnp5bWFqIHd5Y2VuxJkuIFByb2pla3QgbWEgJytwYXJhbXMud2lkdGgrJyDDlyAnK3BhcmFtcy5oZWlnaHQrJyBtbSBpIG90d29yeSDDmCAnK3BhcmFtcy5kaWFtZXRlcisnIG1tLiBSeXN1bmVrIG1hIGlubmUgd3ltaWFyeS4gVXpnb2RuaWogd8WCYcWbY2l3xIUgd2Vyc2rEmSB6IHByb2pla3RhbnRlbS4nKSk7CiAgICAgIH0KICAgICAgcmV0dXJuIGQ7CiAgICB9CiAgICBmdW5jdGlvbiB2aWV3KGYscGFyYW1zKSB7CiAgICAgIGNvbnN0IGU9ZXh0KGYpLGJveD1lbCgnZGl2JywncHYtYm94Jyk7CiAgICAgIGlmKE9iamVjdC5oYXNPd24odHlwZXMsZSkpcmV0dXJuIG1lZGlhKGYpOwogICAgICBpZihbJ2NzdicsJ3R4dCcsJ21kJywnanNvbicsJ3BvbGljeScsJ3lhbWwnLCdwZW0nLCdzaWcnLCdzdmcnLCdodG1sJywnanMnLCdjc3MnLCdweScsJ3BocCcsJ2R4ZicsJ2xvZyddLmluY2x1ZGVzKGUpKXsKICAgICAgICBsZXQgc3RyPXRleHQoZik7CiAgICAgICAgY29uc3QgY3V0PWYuZGF0YS5sZW5ndGg+MjYyMTQ0OwogICAgICAgIGlmKGN1dClib3guYXBwZW5kKG5vdGUoJ1NrcsOzdCBkbyAyNTYgS2lCLiBQb2JpZXJ6IHBsaWssIGFieSBwcnplY3p5dGHEhyBjYcWCb8WbxIcuJykpOwogICAgICAgIGlmKGU9PT0nanNvbicmJiFjdXQpe3RyeXtzdHI9SlNPTi5zdHJpbmdpZnkoSlNPTi5wYXJzZShzdHIpLG51bGwsMikuc2xpY2UoMCw1MjQyODgpfWNhdGNoe319CiAgICAgICAgaWYoZT09PSdkeGYnKXsKICAgICAgICAgIGNvbnN0IHBpYz1keGYoc3RyLHBhcmFtcyk7CiAgICAgICAgICBpZihwaWMpe2JveC5hcHBlbmQocGljLGZvbGQoJ0tvZCBEWEYnLGVsKCdwcmUnLCcnLHN0cikpKTtyZXR1cm4gYm94fQogICAgICAgIH0KICAgICAgICBpZihlPT09J2NzdicmJiFzdHIuaW5jbHVkZXMoJyInKSYmc3RyLmxlbmd0aDw4MTkyKWJveC5hcHBlbmQodGFibGUoc3RyLnRyaW0oKS5zcGxpdCgvXHI/XG4vKS5tYXAoeD0+eC5zcGxpdCgnLCcpKSkpOwogICAgICAgIGVsc2UgaWYoZT09PSdtZCcpYm94LmFwcGVuZChtZChzdHIpKTsKICAgICAgICBlbHNlIGJveC5hcHBlbmQoZWwoJ3ByZScsJycsc3RyKSk7CiAgICAgIH1lbHNlewogICAgICAgIGNvbnN0IGxhYmVscz17YXBrOidQYWtpZXQgQW5kcm9pZCcsZXhlOidBcGxpa2FjamEgV2luZG93cyB4NjQnLGRlYjonUGFraWV0IExpbnV4IGFtZDY0Jyx6aXA6J0FyY2hpd3VtIFpJUCd9OwogICAgICAgIGNvbnN0IGhhc2g9ZWwoJ3ByZScsJycsJ09ibGljemFtIHN1bcSZIFNIQS0yNTbigKYnKTsKICAgICAgICBTLnNoYShmLmRhdGEpLnRoZW4odj0+aGFzaC50ZXh0Q29udGVudD0nU0hBLTI1NiAgJyt2KS5jYXRjaCgoKT0+aGFzaC50ZXh0Q29udGVudD0nU3VtYSBuaWVkb3N0xJlwbmEnKTsKICAgICAgICBib3guYXBwZW5kKGVsKCdzdHJvbmcnLCcnLGxhYmVsc1tlXXx8J1BsaWsgYmluYXJueScpLG5vdGUoJ1BvZGdsxIVkIGluZm9ybWFjamkgbyBwbGlrdS4gSW5zdGFsYXRvciBwb3pvc3RhamUgd3nFgsSFY3pvbnkuJyksaGFzaCk7CiAgICAgIH0KICAgICAgcmV0dXJuIGJveDsKICAgIH0KICAgIGZ1bmN0aW9uIGlubmVyTGlzdChzcmMscGFyYW1zKXsKICAgICAgY29uc3QgbGlzdD1lbCgnZGl2JywncHYtbGluZXMnKTsKICAgICAgZm9yKGNvbnN0IGYgb2Ygc3JjKSB7CiAgICAgICAgY29uc3QgYXJlYT1lbCgnZGl2Jywnc3RhY2snKTthcmVhLmhpZGRlbj10cnVlOwogICAgICAgIGNvbnN0IHRvZ2dsZT1hY3Rpb24oJ1BvZGdsxIVkJywoKT0+ewogICAgICAgICAgYXJlYS5oaWRkZW49IWFyZWEuaGlkZGVuOwogICAgICAgICAgdG9nZ2xlLnRleHRDb250ZW50PWFyZWEuaGlkZGVuPydQb2RnbMSFZCc6J1p3acWEJzsKICAgICAgICAgIHRvZ2dsZS5zZXRBdHRyaWJ1dGUoJ2FyaWEtZXhwYW5kZWQnLFN0cmluZyghYXJlYS5oaWRkZW4pKTsKICAgICAgICAgIGlmKCFhcmVhLmhpZGRlbiYmIWFyZWEuY2hpbGRFbGVtZW50Q291bnQpYXJlYS5hcHBlbmQodmlldyhmLHBhcmFtcykpOwogICAgICAgIH0pOwogICAgICAgIHRvZ2dsZS5zZXRBdHRyaWJ1dGUoJ2FyaWEtZXhwYW5kZWQnLCdmYWxzZScpOwogICAgICAgIGxpc3QuYXBwZW5kKHJvdyhmLHRvZ2dsZSxkb3dubG9hZChmKSksYXJlYSk7CiAgICAgIH0KICAgICAgcmV0dXJuIGxpc3Q7CiAgICB9CiAgICBmdW5jdGlvbiBjb250ZW50cyhmLG1vZGVsLGxvY2tlZCxzaGEpIHsKICAgICAgY29uc3Qge3N0YXRlOnMscCxmaWxlczppbm5lcn09bW9kZWw7CiAgICAgIGlmIChpbm5lci5zb21lKGE9PmEubmFtZT09PSdkc2xsbS1wcml2YXRlLnBrOCcpKSB7CiAgICAgICAgc3RhZ2UuYXBwZW5kKG5vdGUoJ1ByeXdhdG55IGtsdWN6IHBvem9zdGFqZSB3IG1hZ2F6eW5pZSBrbHVjenkuIFXFvHlqIGRlZHlrb3dhbmVnbyBuYXJ6xJlkemlhIHBvZHBpc3UuJykpOwogICAgICAgIHJldHVybjsKICAgICAgfQogICAgICBpZihkZXB0aD09PTAgJiYgIWxvY2tlZCAmJiBpbm5lci5zb21lKGNoaWxkKSl7CiAgICAgICAgY29uc3QgZGVjaz1lbCgnZGl2JywncHYnKTsKICAgICAgICBzdGFnZS5hcHBlbmQocHV0KGVsKCdkaXYnLCdzcHJlYWQnKSxoKHAudGl0bGUpLGRvd25sb2FkKGYsJ1BvYmllcnogd3lkYW5pZScpKSxkZWNrKTsKICAgICAgICBmaWxlRGVjazMzKGRlY2ssaW5uZXIscmVsZWFzZSxhZGRVUkwsbnVsbCxkZXB0aCsxKTsKICAgICAgICByZXR1cm47CiAgICAgIH0KICAgICAgY29uc3QgcGFyYW1zPU9iamVjdC5mcm9tRW50cmllcyhzLnJvd3MubWFwKHI9PltyWzBdLHJbMV1dKSk7CiAgICAgIGNvbnN0IGZpcnN0PWlubmVyLmZpbmQodD0+dC5uYW1lPT09J2NvbmZpZy5qc29uJyk7CiAgICAgIGNvbnN0IGpwZz1maWxlcy5maW5kKHQ9PnQubmFtZT09PSdFZHl0b3ItJytzaGEuc2xpY2UoMCwxNikrJy5qcGcnKTsKICAgICAgY29uc3QgaG9tZT1maWxlcy5maW5kKHQ9PnQubmFtZT09PSdTdGFydC0nK3NoYS5zbGljZSgwLDE2KSsnLmpwZycpOwogICAgICBpZihmaXJzdCYmanBnJiZob21lJiZwLmNhdGVnb3J5PT09J0FwbGlrYWNqZScmJiFsb2NrZWQpIHsKICAgICAgICBjb25zdCBjPUpTT04ucGFyc2UodGV4dChmaXJzdCkpOwogICAgICAgIGNvbnN0IGhlcm89ZWwoJ2RpdicsJ3B2LWhlcm8nKSxzaG90PWFjdGlvbignJywoKT0+aGVyby5jbGFzc0xpc3QudG9nZ2xlKCdwdi16b29tJyksJ3B2LXNob3RidG4nKTsKICAgICAgICBzaG90LnNldEF0dHJpYnV0ZSgnYXJpYS1sYWJlbCcsJ1Bvd2nEmWtzeiBsdWIgem1uaWVqc3ogenJ6dXQnKTsKICAgICAgICBjb25zdCBwaWNzPVttZWRpYShqcGcsJ3B2LXNob3QnKSxtZWRpYShob21lLCdwdi1zaG90JyldOwogICAgICAgIGNvbnN0IG1lbnU9ZWwoJ2RpdicsJ3B2LW1lbnUnKTsKICAgICAgICBjb25zdCBjaG9vc2U9aT0+e3Nob3QucmVwbGFjZUNoaWxkcmVuKHBpY3NbaV0pO0FycmF5LmZyb20obWVudS5jaGlsZHJlbikuZm9yRWFjaCgoYixqKT0+Yi5zZXRBdHRyaWJ1dGUoJ2FyaWEtcHJlc3NlZCcsU3RyaW5nKGk9PT1qKSkpfTsKICAgICAgICBtZW51LmFwcGVuZChhY3Rpb24oJ0VkeXRvcicsKCk9PmNob29zZSgwKSksYWN0aW9uKCdTdGFydCcsKCk9PmNob29zZSgxKSkpO2Nob29zZSgwKTsKICAgICAgICBjb25zdCBhPWFjdGlvbignUG9iaWVyeiBhcGxpa2FjasSZIFNWRycsKCk9PnNhdmUoZi5uYW1lLGYuZGF0YSwnaW1hZ2Uvc3ZnK3htbCcpLCdwcmltYXJ5Jyk7CiAgICAgICAgY29uc3QgZGVzYz1wdXQoZWwoJ2RpdicsJ3N0YWNrJyksZWwoJ3NwYW4nLCdleWVicm93JywnWnJ6dXQgYXBsaWthY2ppICAvICAnK3MuZmllbGRzWzFdKSxoKHMuZmllbGRzWzBdKSxlbCgncCcsJycsYy50YWdsaW5lKSwKICAgICAgICAgIG1lbnUscHV0KGVsKCdkaXYnLCdmbGV4JyksYSksbm90ZSgnS2xpa25paiB6cnp1dCwgYWJ5IGdvIHBvd2nEmWtzennEhy4gUG9icmFueSBwbGlrIG90d8OzcnogYmV6cG/Fm3JlZG5pbyB3IHByemVnbMSFZGFyY2UuJykpOwogICAgICAgIGhlcm8uYXBwZW5kKHNob3QsZGVzYyk7c3RhZ2UuYXBwZW5kKGhlcm8pOwogICAgICB9ZWxzZSB7CiAgICAgICAgY29uc3QgaGVhZD1wdXQoZWwoJ2RpdicsJ3NwcmVhZCcpLGgocC50aXRsZSkpOwogICAgICAgIGlmKGxvY2tlZCl7CiAgICAgICAgICBzdGFnZS5jbGFzc0xpc3QuYWRkKCdwdi1zZWNyZXQnKTsKICAgICAgICAgIGhlYWQuYXBwZW5kKGFjdGlvbignWmFibG9rdWonLCgpPT5vcGVuRG9jKGYpKSk7CiAgICAgICAgfQogICAgICAgIHN0YWdlLmFwcGVuZChoZWFkKTsKICAgICAgICBpZihsb2NrZWQpc3RhZ2UuYXBwZW5kKG5vdGUoJ1BvIHptaWFuaWUgemFrxYJhZGtpIHBvZGdsxIVkIHpuw7N3IHd5bWFnYSBoYXPFgmEuIFBvYnJhbmUgemHFgsSFY3puaWtpIHByb2pla3R1IHPEhSBqYXduZS4nKSk7CiAgICAgICAgY29uc3QgdmFsdWVzPWVsKCdkaXYnLCdwdi1wYXJhbXMnKTsKICAgICAgICBjb25zdCBwb2xpc2g9e3dhc2hlcjonWmFidWRvd2EgcHJhbGtpJyx0eXJlczonV3ltaWFuYSBvcG9uJyxjbmM6J1BhbmVsIENOQycsZWNvbm9teTonT3N6Y3rEmWRuYScsc3RlZWw6J1N0YWwnLGhhbGlmYXg6J0hhbGlmYXgnfTsKICAgICAgICBjb25zdCBsYWJlbD12PT5PYmplY3QuaGFzT3duKHBvbGlzaCx2KT9wb2xpc2hbdl06djsKICAgICAgICBmb3IoY29uc3QgW2ksbmFtZV0gb2YgcC5maWVsZHMuZW50cmllcygpKWlmKGkhPT0wfHwhcC50aXRsZS5pbmNsdWRlcyhzLmZpZWxkc1swXSkpdmFsdWVzLmFwcGVuZChjaGlwKG5hbWUsbGFiZWwocy5maWVsZHNbaV0pKSk7CiAgICAgICAgY29uc3QgbmFtZXM9e3dpZHRoOidTemVyb2tvxZvEhycsaGVpZ2h0OidXeXNva2/Fm8SHJyxkZXB0aDonR8WCxJlib2tvxZvEhycscXR5OidMaWN6YmEgc3p0dWsnLGhvbGVzOidPdHdvcnknLGRpYW1ldGVyOifFmnJlZG5pY2EnLG1hcmdpbjonTWFyZ2luZXMnLGdhcDonTHV6JyxiYWNrOidaIHR5xYJ1Jyx3YXNoZXJfdzonU3plcm9rb8WbxIcgcHJhbGtpJyx3YXNoZXJfaDonV3lzb2tvxZvEhyBwcmFsa2knLHdhc2hlcl9kOidHxYLEmWJva2/Fm8SHIHByYWxraScscHJvZmlsZTonUHJvZmlsJyxyaW06J0ZlbGdhJ307CiAgICAgICAgY29uc3QgbmFtZWRQYXJhbXM9cC5jb2x1bW5zLmxlbmd0aD09PTIgJiYgcC5jb2x1bW5zWzBdPT09J1BhcmFtZXRyJzsKICAgICAgICBmb3IoY29uc3QgW2ssdl0gb2YgbmFtZWRQYXJhbXM/cy5yb3dzOltdKSB7CiAgICAgICAgICBjb25zdCBzdWZmaXg9az09PSdyaW0nPyfigLMnOms9PT0ncHJvZmlsZSc/JyUnOk9iamVjdC5oYXNPd24obmFtZXMsaykmJiFbJ3F0eScsJ2hvbGVzJ10uaW5jbHVkZXMoayk/JyBtbSc6Jyc7CiAgICAgICAgICB2YWx1ZXMuYXBwZW5kKGNoaXAoT2JqZWN0Lmhhc093bihuYW1lcyxrKT9uYW1lc1trXTprLHYrc3VmZml4KSk7CiAgICAgICAgfQogICAgICAgIAogICAgICAgIGlmKHMubm90ZXMpc3RhZ2UuYXBwZW5kKGVsKCdwJywnJyxzLm5vdGVzKSk7CiAgICAgICAgY29uc3QgYXNzZXRzPWlubmVyLmZpbHRlcih0PT4vXC4ocG5nfGpwZT9nfGR4Znx3ZWJwfHR4dHxjc3Z8bWQpJC9pLnRlc3QodC5uYW1lKSk7CiAgICAgICAgY29uc3QgZmlyc3Q9YXNzZXRzLnNoaWZ0KCk7CiAgICAgICAgaWYoZmlyc3Qpc3RhZ2UuYXBwZW5kKHB1dChlbCgnZGl2JywncHYtYmFyJyksbm90ZShmaXJzdC5uYW1lKSx2aWV3KGZpcnN0LHBhcmFtcykpKTsKICAgICAgICBpZih2YWx1ZXMuY2hpbGRFbGVtZW50Q291bnQpc3RhZ2UuYXBwZW5kKHZhbHVlcyk7CiAgICAgICAgaWYoIW5hbWVkUGFyYW1zICYmIHMucm93cy5sZW5ndGgpc3RhZ2UuYXBwZW5kKHRhYmxlKFtwLmNvbHVtbnMsLi4ucy5yb3dzXSkpOwogICAgICAgIGlmKHAudGFza3MubGVuZ3RoKXN0YWdlLmFwcGVuZChmb2xkKCdaYWRhbmlhJywuLi5wLnRhc2tzLm1hcCgodCxpKT0+ZWwoJ3AnLCcnLChzLnRhc2tzW2ldPyfinJMgJzon4peLICcpK3QpKSkpOwogICAgICAgIGZvcihjb25zdCBhIG9mIGFzc2V0cy5zbGljZSgwLDMpKXN0YWdlLmFwcGVuZChwdXQoZWwoJ2RpdicsJ3B2LWJhcicpLG5vdGUoYS5uYW1lKSx2aWV3KGEscGFyYW1zKSkpOwogICAgICAgIGlmKHMudGltZWxpbmU/Lmxlbmd0aClzdGFnZS5hcHBlbmQoZm9sZCgnSGlzdG9yaWEgem1pYW4gKCcrcy50aW1lbGluZS5sZW5ndGgrJyknLHRhYmxlKFtbJ0RhdGEnLCdXZXJzamEnLCdabWlhbmEnXSwuLi5zLnRpbWVsaW5lXSkpKTsKICAgICAgfQogICAgICBzdGFnZS5hcHBlbmQoZm9sZCgnUGxpa2kgd2V3bsSFdHJ6ICgnK2lubmVyLmxlbmd0aCsnKScsaW5uZXJMaXN0KGlubmVyLHBhcmFtcykpKTsKICAgIH0KICAgIGFzeW5jIGZ1bmN0aW9uIG9wZW5Eb2MoZixwYXNzPW51bGwpewogICAgICBjb25zdCBpZD1yZXNldCh0YWJzLmdldChmKXx8YWxsKTsKICAgICAgbGV0IGlzTG9ja2VkPWZhbHNlOwogICAgICB0cnl7CiAgICAgICAgaWYoZi5kYXRhLmxlbmd0aD49MjgwMDAwMDApdGhyb3cgRXJyb3IoJ1NJWkUnKTsKICAgICAgICBjb25zdCB0PVMudG9rZW4odGV4dChmLGYuZGF0YS5sZW5ndGgpKTsKICAgICAgICBpc0xvY2tlZD10LnN0YXJ0c1dpdGgoJ1NEQzEuJyk7CiAgICAgICAgaWYoaXNMb2NrZWQmJnBhc3M9PT1udWxsKXtwcm9tcHRLZXkoZik7cmV0dXJufQogICAgICAgIHN0YWdlLmFwcGVuZChub3RlKCdPZGN6eXQgZG9rdW1lbnR14oCmJykpOwogICAgICAgIGNvbnN0IG1vZGVsPWF3YWl0IFMub3Blbih0LHBhc3N8fCcnLHRydWUpLHNoYT1hd2FpdCBTLnNoYShmLmRhdGEpOwogICAgICAgIGlmKCFjdXJyZW50KGlkKSlyZXR1cm47CiAgICAgICAgc3RhZ2UucmVwbGFjZUNoaWxkcmVuKCk7CiAgICAgICAgY29udGVudHMoZixtb2RlbCxpc0xvY2tlZCxzaGEpOwogICAgICB9Y2F0Y2goZSl7CiAgICAgICAgaWYoIWN1cnJlbnQoaWQpKXJldHVybjsKICAgICAgICBzdGFnZS5yZXBsYWNlQ2hpbGRyZW4oKTsKICAgICAgICBpZihpc0xvY2tlZCYmcGFzcyE9PW51bGwpcHJvbXB0S2V5KGYsJ05pZSB1ZGHFgm8gc2nEmSBvdHdvcnp5xIcgcHJvamVrdHUuIFNwcmF3ZMW6IGhhc8WCbyBpIHBsaWsuJyk7CiAgICAgICAgZWxzZSBzdGFnZS5hcHBlbmQoZWwoJ3AnLCdwdi13YXJuJywnTmllIHVkYcWCbyBzacSZIHd5xZt3aWV0bGnEhyBkb2t1bWVudHUuIFNwcmF3ZMW6IGZvcm1hdCBpIGludGVncmFsbm/Fm8SHIHBsaWt1LicpLGRvd25sb2FkKGYpKTsKICAgICAgfQogICAgfQogICAgZnVuY3Rpb24gcHJvbXB0S2V5KGYsZXJyKXsKICAgICAgY29uc3QgZmllbGQ9ZWwoJ2lucHV0Jyk7ZmllbGQudHlwZT0ncGFzc3dvcmQnO2ZpZWxkLm9uaW5wdXQ9ZT0+ZS5zdG9wUHJvcGFnYXRpb24oKTtmaWVsZC5hdXRvY29tcGxldGU9J29mZic7ZmllbGQubWF4TGVuZ3RoPTI1NjsKICAgICAgZmllbGQuc2V0QXR0cmlidXRlKCdhcmlhLWxhYmVsJywnSGFzxYJvIHByb2pla3R1Jyk7ZmllbGQucGxhY2Vob2xkZXI9J0hhc8WCbyBwcm9qZWt0dSc7CiAgICAgIGNvbnN0IHVubG9jaz0oKT0+e2NvbnN0IHY9ZmllbGQudmFsdWU7ZmllbGQudmFsdWU9Jyc7b3BlbkRvYyhmLHYpfTsKICAgICAgZmllbGQub25rZXlkb3duPWU9PntpZihlLmtleT09PSdFbnRlcicpe2UucHJldmVudERlZmF1bHQoKTt1bmxvY2soKX19OwogICAgICBjb25zdCBib3g9cHV0KGVsKCdkaXYnLCdwdi1sb2NrIHB2LWJveCcpLGVsKCdzcGFuJywnZXllYnJvdycsJ0Rva3VtZW50IGNocm9uaW9ueScpLGgoJ090d8OzcnogcHJvamVrdCcpLG5vdGUoZi5uYW1lKSwKICAgICAgICBlbCgncCcsJycsZi5uYW1lPT09J1Byb2pla3QtZGVtby5zdmdkb2Muc3ZnJz8nVcW8eWogZGVtb25zdHJhY3lqbmVnbyBoYXPFgmEgcG9kYW5lZ28gcHJ6ZXogd3lkYXdjxJkuJzonSGFzxYJvIGplc3QgdcW8eXdhbmUgdHlsa28gbmEgdHltIHVyesSFZHplbml1LicpLGZpZWxkLGFjdGlvbignT2RibG9rdWogcG9kZ2zEhWQnLHVubG9jaywncHJpbWFyeScpLGRvd25sb2FkKGYsJ1BvYmllcnogemFzenlmcm93YW55IHBsaWsnKSk7CiAgICAgIGlmKGVycil7Y29uc3QgbT1lbCgnZGl2JywncHYtd2FybicsZXJyKTttLnJvbGU9J2FsZXJ0Jztib3guaW5zZXJ0QmVmb3JlKG0sZmllbGQpfQogICAgICBzdGFnZS5hcHBlbmQoYm94KTtmaWVsZC5mb2N1cyh7cHJldmVudFNjcm9sbDp0cnVlfSk7CiAgICB9CiAgICBmdW5jdGlvbiBzaG93RmlsZShmKXsKICAgICAgcmVzZXQodGFicy5nZXQoZil8fGFsbCk7CiAgICAgIGlmKHRhYnMuaGFzKGYpKXN0YWdlLmFwcGVuZCh2aWV3KGYpLHJvdyhmLGRvd25sb2FkKGYpKSk7CiAgICAgIGVsc2Ugc3RhZ2UuYXBwZW5kKHJvdyhmLGRvd25sb2FkKGYpLGFjdGlvbignTGlzdGEgcGxpa8OzdycsbGlzdCkpLHZpZXcoZikpOwogICAgfQogICAgZnVuY3Rpb24gbGlzdCgpewogICAgICByZXNldChhbGwpOwogICAgICBjb25zdCByb3dzPWVsKCdkaXYnLCdwdi1saW5lcycpOwogICAgICBmb3IoY29uc3QgZiBvZiBmaWxlcylyb3dzLmFwcGVuZChyb3coZixhY3Rpb24oJ1BvZGdsxIVkJywoKT0+e2NoaWxkKGYpP29wZW5Eb2MoZik6c2hvd0ZpbGUoZik7bmF2LnNjcm9sbEludG9WaWV3KHtibG9jazonY2VudGVyJ30pfSksZG93bmxvYWQoZiksLi4uKHJlbW92ZT9bYWN0aW9uKCdVc3XFhCcsKCk9PnJlbW92ZShmKSldOltdKSkpOwogICAgICBzdGFnZS5hcHBlbmQocm93cyk7CiAgICB9CiAgICBjb25zdCB0YWJzPW5ldyBNYXAoKTsKICAgIGNvbnN0IHJlbGVhc2VzPWZpbGVzLmZpbHRlcihmPT4vLXBvZGdsYWRcLnN2Z2RvY1wuc3ZnJC9pLnRlc3QoZi5uYW1lKSk7CiAgICBjb25zdCBjaGlsZHJlbj1maWxlcy5maWx0ZXIoZj0+Y2hpbGQoZikmJiFyZWxlYXNlcy5pbmNsdWRlcyhmKSkuc29ydCgoYSxiKT0+TnVtYmVyKHNlYWxlZChhKSktTnVtYmVyKHNlYWxlZChiKSkpOwogICAgY29uc3QgZG9jcz1jaGlsZHJlbi5zbGljZSgwLDMpOwogICAgaWYoIWRvY3MubGVuZ3RoKWRvY3MucHVzaCguLi5maWxlcy5maWx0ZXIoZj0+ZXh0KGYpPT09J21kJykuc2xpY2UoMCwzKSk7CiAgICBpZighZG9jcy5sZW5ndGgmJiFyZWxlYXNlcy5sZW5ndGgpZG9jcy5wdXNoKC4uLmZpbGVzLmZpbHRlcihmPT4vXC4ocG5nfHdlYnB8anBlP2d8Y3N2fGR4Znx0eHR8anNvbikkL2kudGVzdChmLm5hbWUpKS5zbGljZSgwLDIpKTsKICAgIGZvcihjb25zdCBmIG9mIGRvY3MpewogICAgICBjb25zdCBsYWJlbD1mLm5hbWU9PT0nUHJvamVrdC1kZW1vLnN2Z2RvYy5zdmcnPydQcm9qZWt0IGRlbW8nOgogICAgICAgIGNoaWxkKGYpJiZmaWxlcy5zb21lKGE9Pi9eRWR5dG9yLVswLTlhLWZdezE2fVwuanBnJC8udGVzdChhLm5hbWUpKSYmIXNlYWxlZChmKT8nQXBsaWthY2phJzoKICAgICAgICBmLm5hbWUucmVwbGFjZSgvXlxkKy0vLCcnKS5yZXBsYWNlKC8oPzpcLm1kfFwuc3ZnZG9jXC5zdmcpJC9pLCcnKS5yZXBsYWNlQWxsKCctJywnICcpOwogICAgICB0YWJzLnNldChmLHRhYihsYWJlbCwoKT0+Y2hpbGQoZik/b3BlbkRvYyhmKTpzaG93RmlsZShmKSkpOwogICAgfQogICAgaWYocmVsZWFzZXMubGVuZ3RoKXsKICAgICAgY29uc3QgbGFiZWw9Zj0+Zi5uYW1lLnJlcGxhY2UoLy1wb2RnbGFkXC5zdmdkb2NcLnN2ZyQvaSwnJykucmVwbGFjZUFsbCgnLScsJyAnKQogICAgICAgICAgLnJlcGxhY2UoJ0xvZHonLCfFgcOzZMW6JykucmVwbGFjZSgnUG96bmFuJywnUG96bmHFhCcpLnJlcGxhY2UoJ0dkYW5zaycsJ0dkYcWEc2snKTsKICAgICAgY29uc3Qgc2V0cz10YWIoJ1dkcm/FvGVuaWEnLCgpPT57CiAgICAgICAgcmFpbC5yZXBsYWNlQ2hpbGRyZW4oKTsKICAgICAgICBjb25zdCBwaWNrPShmLGkpPT57CiAgICAgICAgICBvcGVuRG9jKGYpOwogICAgICAgICAgcmFpbC5oaWRkZW49ZmFsc2U7CiAgICAgICAgICBBcnJheS5mcm9tKHJhaWwuY2hpbGRyZW4pLmZvckVhY2goKGIsaik9PmIuc2V0QXR0cmlidXRlKCdhcmlhLXByZXNzZWQnLFN0cmluZyhqPT09aSkpKTsKICAgICAgICB9OwogICAgICAgIGZvcihjb25zdCBbaSxmXSBvZiByZWxlYXNlcy5lbnRyaWVzKCkpcmFpbC5hcHBlbmQoYWN0aW9uKGxhYmVsKGYpLCgpPT5waWNrKGYsaSkpKTsKICAgICAgICBwaWNrKHJlbGVhc2VzWzBdLDApOwogICAgICB9KTsKICAgICAgZm9yKGNvbnN0IGYgb2YgcmVsZWFzZXMpdGFicy5zZXQoZixzZXRzKTsKICAgIH0KICAgIGNvbnN0IGFsbD10YWIoJ1BsaWtpICgnK2ZpbGVzLmxlbmd0aCsnKScsbGlzdCk7CiAgICBpZihkb2NzLmxlbmd0aCl0YWJzLmdldChkb2NzWzBdKS5jbGljaygpOwogICAgZWxzZSBpZihyZWxlYXNlcy5sZW5ndGgpdGFicy5nZXQocmVsZWFzZXNbMF0pLmNsaWNrKCk7CiAgICBlbHNlIGxpc3QoKTsKICB9CgoKICBmdW5jdGlvbiBlZGl0b3IobW91bnQsIG1vZGVsLCBwd2QsIHJlYWRlciwgb25TYXZlKSB7CiAgICBjb25zdCB7IHAsIHN0YXRlOiBzLCBmaWxlcyB9ID0gbW9kZWw7CiAgICBsZXQgdXJscyA9IFtdLAogICAgICBkaXJ0eSA9IGZhbHNlOwogICAgbGV0IGRpc3Bvc2VBcHAgPSAoKSA9PiB7fTsKICAgIGZ1bmN0aW9uIGNsZWFyKCkgewogICAgICBkaXNwb3NlQXBwKCk7CiAgICAgIHJlbGVhc2VNZWRpYSgpOwogICAgfQogICAgZnVuY3Rpb24gcmVsZWFzZU1lZGlhKCkgewogICAgICB1cmxzLmZvckVhY2goKHUpID0+IFVSTC5yZXZva2VPYmplY3RVUkwodSkpOwogICAgICB1cmxzID0gW107CiAgICB9CiAgICBjb25zdCBtc2cgPSBlbCgiZGl2IiwgIm5vdGljZSIpLAogICAgICBtYXJrID0gKCkgPT4gewogICAgICAgIGRpcnR5ID0gdHJ1ZTsKICAgICAgICBtc2cuY2xhc3NOYW1lID0gIm5vdGljZSI7CiAgICAgICAgbXNnLnRleHRDb250ZW50ID0gIk1hc3ogbmllemFwaXNhbmUgem1pYW55LiBQb2JpZXJ6IG5vd8SFIGtvcGnEmS4iOwogICAgICB9OwogICAgbXNnLnJvbGUgPSAic3RhdHVzIjsKICAgIGZ1bmN0aW9uIGZhaWwoZSkgewogICAgICBtc2cuY2xhc3NOYW1lID0gIm5vdGljZSBkYW5nZXIiOwogICAgICBtc2cudGV4dENvbnRlbnQgPSBlLm1lc3NhZ2U7CiAgICB9CiAgICBtb3VudC5yZXBsYWNlQ2hpbGRyZW4oKTsKICAgIGNvbnN0IHNlYWwgPSBwLnByb3RlY3Rpb24gPT09ICJzZWFsZWQiLAogICAgICBzbHVnID0gc2VhbCA/ICJwcnl3YXRueSIgOiBTLnNsdWcocC50aXRsZSk7CiAgICBjb25zdCBzYXZlQnRuID0gYnRuKAogICAgICAiUG9iaWVyeiBrb3BpxJkgU1ZHIiwKICAgICAgYXN5bmMgKCkgPT4gewogICAgICAgIHNhdmVCdG4uZGlzYWJsZWQgPSB0cnVlOwogICAgICAgIGNvbnN0IHNuYXBzaG90ID0gSlNPTi5zdHJpbmdpZnkocyksCiAgICAgICAgICBhID0gZmlsZXMuc2xpY2UoKTsKICAgICAgICB0cnkgewogICAgICAgICAgbGV0IHQgPSBhd2FpdCBTLnBhY2socCwgYSwgcHdkLCBKU09OLnBhcnNlKHNuYXBzaG90KSksCiAgICAgICAgICAgIHN2ZyA9CiAgICAgICAgICAgICAgcC5jYXRlZ29yeSA9PT0gIkFwbGlrYWNqZSIKICAgICAgICAgICAgICAgID8gYXdhaXQgUy5yZW5kZXJBcHAodCwgcmVhZGVyLCBwKQogICAgICAgICAgICAgICAgOiBTLnJlbmRlcih0LCByZWFkZXIsIHApOwogICAgICAgICAgc2F2ZShzbHVnICsgIi5zdmdkb2Muc3ZnIiwgc3ZnLCAiaW1hZ2Uvc3ZnK3htbCIpOwogICAgICAgICAgaWYgKG9uU2F2ZSkgYXdhaXQgb25TYXZlKHN2ZywgcCk7CiAgICAgICAgICBkaXJ0eSA9CiAgICAgICAgICAgIHNuYXBzaG90ICE9PSBKU09OLnN0cmluZ2lmeShzKSB8fAogICAgICAgICAgICBmaWxlcy5sZW5ndGggIT09IGEubGVuZ3RoIHx8CiAgICAgICAgICAgIGZpbGVzLnNvbWUoKGYsIGkpID0+IGYgIT09IGFbaV0pOwogICAgICAgICAgbXNnLmNsYXNzTmFtZSA9ICJub3RpY2UiOwogICAgICAgICAgbXNnLnRleHRDb250ZW50ID0gZGlydHkKICAgICAgICAgICAgPyAiUG8gcm96cG9jesSZY2l1IHphcGlzdSBwb2phd2nFgnkgc2nEmSB6bWlhbnkuIgogICAgICAgICAgICA6ICJQcnp5Z290b3dhbm8gbm93xIUga29wacSZLiBTcHJhd2TFuiBwb2JyYW5lIHBsaWtpLiI7CiAgICAgICAgfSBjYXRjaCAoZSkgewogICAgICAgICAgZmFpbChlKTsKICAgICAgICB9IGZpbmFsbHkgewogICAgICAgICAgc2F2ZUJ0bi5kaXNhYmxlZCA9IGZhbHNlOwogICAgICAgIH0KICAgICAgfSwKICAgICAgInByaW1hcnkiLAogICAgKTsKICAgIG1vdW50LmFwcGVuZCgKICAgICAgcHV0KAogICAgICAgIGVsKCJkaXYiLCAic3ByZWFkIiksCiAgICAgICAgZWwoInNwYW4iLCAiZXllYnJvdyIsICJTVkdEb2MgIC8gICIgKyBwLmNhdGVnb3J5KSwKICAgICAgICBlbCgKICAgICAgICAgICJzcGFuIiwKICAgICAgICAgICJiYWRnZSIsCiAgICAgICAgICBzZWFsID8gIlN6eWZyb3dhbnkgwrcgQUVTLUdDTSIgOiAiSmF3bmEga29sZWtjamEiLAogICAgICAgICksCiAgICAgICksCiAgICAgIGVsKCJoMSIsICIiLCBwLnRpdGxlKSwKICAgICAgZWwoInAiLCAibXV0ZWQiLCBwLnRhZ3MubWFwKCh4KSA9PiAiIyIgKyB4KS5qb2luKCIgICAiKSksCiAgICAgIHB1dCgKICAgICAgICBlbCgiZGl2IiwgInN0YWNrIHN0aWNrIiksCiAgICAgICAgcHV0KAogICAgICAgICAgZWwoImRpdiIsICJmbGV4IiksCiAgICAgICAgICBzYXZlQnRuLAogICAgICAgICAgYnRuKCJFa3Nwb3J0IEpTT04iLCAoKSA9PgogICAgICAgICAgICBzYXZlKAogICAgICAgICAgICAgIHNsdWcgKyAiLmpzb24iLAogICAgICAgICAgICAgIEpTT04uc3RyaW5naWZ5KHsgcGxhbjogcCwgc3RhdGU6IHMgfSwgbnVsbCwgMiksCiAgICAgICAgICAgICAgImFwcGxpY2F0aW9uL2pzb24iLAogICAgICAgICAgICApLAogICAgICAgICAgKSwKICAgICAgICAgIGJ0bigiRHJ1a3VqIiwgKCkgPT4gd2luZG93LnByaW50KCkpLAogICAgICAgICksCiAgICAgICAgbXNnLAogICAgICApLAogICAgKTsKICAgIGlmIChzZWFsKQogICAgICBtb3VudC5hcHBlbmQoCiAgICAgICAgZWwoCiAgICAgICAgICAic21hbGwiLAogICAgICAgICAgImRhbmdlciIsCiAgICAgICAgICAiS29waWEgU1ZHIHBvem9zdGFqZSBzenlmcm93YW5hLiBFa3Nwb3J0IGRhbnljaCwgcG9icmFuZSB6YcWCxIVjem5pa2kgb3JheiB3eWRydWsgc8SFIGphd25lLiIsCiAgICAgICAgKSwKICAgICAgKTsKICAgIGNvbnN0IG1hbmlmZXN0ID0gZ2xvYmFsVGhpcy5BcHBTcGVjPy5tYW5pZmVzdChtb2RlbCk7CiAgICBpZiAobWFuaWZlc3QpIGRpc3Bvc2VBcHAgPSBQYXJ0cy5tb3VudChtb3VudCwgbW9kZWwsIG1hbmlmZXN0LCBtYXJrLCBmYWlsKTsKICAgIGZvciAoY29uc3QgbSBvZiBwLm1vZHVsZXMpIHsKICAgICAgaWYgKAogICAgICAgIG1hbmlmZXN0ICYmCiAgICAgICAgbSA9PT0gImZpbGVzIiAmJgogICAgICAgICFtYW5pZmVzdC5hLnVzZS5pbmNsdWRlcygiZmlsZXMiKSAmJgogICAgICAgIGZpbGVzLmV2ZXJ5KChmKSA9PiBQYXJ0cy5oaWRkZW4oZi5uYW1lKSkKICAgICAgKQogICAgICAgIGNvbnRpbnVlOwogICAgICBjb25zdCBjYXJkID0gcHV0KAogICAgICAgIGVsKCJzZWN0aW9uIiwgInBhbmVsIHN0YWNrIiksCiAgICAgICAgZWwoImgyIiwgIiIsIG09PT0iZmlsZXMiPyJaYXdhcnRvxZvEhyI6Uy5zZWN0aW9uc1ttXSksCiAgICAgICk7CiAgICAgIG1vdW50LmFwcGVuZChjYXJkKTsKICAgICAgaWYgKG0gPT09ICJmb3JtIikgewogICAgICAgIGxldCBnID0gZWwoImRpdiIsICJncmlkIik7CiAgICAgICAgcC5maWVsZHMuZm9yRWFjaCgoZiwgaSkgPT4KICAgICAgICAgIGcuYXBwZW5kKAogICAgICAgICAgICBwdXQoCiAgICAgICAgICAgICAgZWwoImxhYmVsIiwgIiIsIGYpLAogICAgICAgICAgICAgIGlucHV0KHMuZmllbGRzW2ldLCAodikgPT4gKHMuZmllbGRzW2ldID0gdikpLAogICAgICAgICAgICApLAogICAgICAgICAgKSwKICAgICAgICApOwogICAgICAgIGNhcmQuYXBwZW5kKGcpOwogICAgICB9CiAgICAgIGlmIChtID09PSAiY2hlY2tsaXN0IikgewogICAgICAgIGNvbnN0IG4gPSBlbCgic21hbGwiKTsKICAgICAgICBsZXQgdXBkYXRlID0gKCkgPT4KICAgICAgICAgIChuLnRleHRDb250ZW50ID0KICAgICAgICAgICAgcy50YXNrcy5maWx0ZXIoQm9vbGVhbikubGVuZ3RoICsKICAgICAgICAgICAgIiB6ICIgKwogICAgICAgICAgICBwLnRhc2tzLmxlbmd0aCArCiAgICAgICAgICAgICIgd3lrb25hbnljaCIpOwogICAgICAgIHVwZGF0ZSgpOwogICAgICAgIGNhcmQuYXBwZW5kKG4pOwogICAgICAgIHAudGFza3MuZm9yRWFjaCgoZiwgaSkgPT4gewogICAgICAgICAgY29uc3QgYSA9IGVsKCJpbnB1dCIpOwogICAgICAgICAgYS50eXBlID0gImNoZWNrYm94IjsKICAgICAgICAgIGEuY2hlY2tlZCA9IHMudGFza3NbaV07CiAgICAgICAgICBhLm9uaW5wdXQgPSAoKSA9PiB7CiAgICAgICAgICAgIHMudGFza3NbaV0gPSBhLmNoZWNrZWQ7CiAgICAgICAgICAgIHVwZGF0ZSgpOwogICAgICAgICAgfTsKICAgICAgICAgIGNhcmQuYXBwZW5kKHB1dChlbCgibGFiZWwiLCAiY2hlY2siKSwgYSwgZWwoInNwYW4iLCAiIiwgZikpKTsKICAgICAgICB9KTsKICAgICAgfQogICAgICBpZiAobSA9PT0gIm5vdGVzIikgewogICAgICAgIGxldCBhcmVhID0gaW5wdXQoCiAgICAgICAgICBzLm5vdGVzLAogICAgICAgICAgKHYpID0+IChzLm5vdGVzID0gdiksCiAgICAgICAgICAiVHJlxZvEhyBub3RhdGtpIiwKICAgICAgICAgICJ0ZXh0YXJlYSIsCiAgICAgICAgKTsKICAgICAgICBhcmVhLnJvd3MgPSA0OwogICAgICAgIGNhcmQuYXBwZW5kKGFyZWEpOwogICAgICB9CiAgICAgIGlmIChtID09PSAidGFibGUiKSB7CiAgICAgICAgY29uc3QgdGFibGUgPSBlbCgidGFibGUiKSwKICAgICAgICAgIGggPSBlbCgidHIiKSwKICAgICAgICAgIGJvZHkgPSBlbCgidGJvZHkiKTsKICAgICAgICBwLmNvbHVtbnMuZm9yRWFjaCgoYykgPT4gaC5hcHBlbmQoZWwoInRoIiwgIiIsIGMpKSk7CiAgICAgICAgdGFibGUuYXBwZW5kKHB1dChlbCgidGhlYWQiKSwgaCksIGJvZHkpOwogICAgICAgIGZ1bmN0aW9uIHJvdyhhKSB7CiAgICAgICAgICBsZXQgdHIgPSBlbCgidHIiKTsKICAgICAgICAgIGEuZm9yRWFjaCgodiwgaSkgPT4gewogICAgICAgICAgICBsZXQgeCA9IGlucHV0KHYsICh0KSA9PiAoYVtpXSA9IHQpLCBwLmNvbHVtbnNbaV0pOwogICAgICAgICAgICB4LnNldEF0dHJpYnV0ZSgiYXJpYS1sYWJlbCIsIHAuY29sdW1uc1tpXSk7CiAgICAgICAgICAgIHRyLmFwcGVuZChwdXQoZWwoInRkIiksIHgpKTsKICAgICAgICAgIH0pOwogICAgICAgICAgdHIuYXBwZW5kKAogICAgICAgICAgICBwdXQoCiAgICAgICAgICAgICAgZWwoInRkIiksCiAgICAgICAgICAgICAgYnRuKAogICAgICAgICAgICAgICAgIlVzdcWEIiwKICAgICAgICAgICAgICAgICgpID0+IHsKICAgICAgICAgICAgICAgICAgcy5yb3dzLnNwbGljZShzLnJvd3MuaW5kZXhPZihhKSwgMSk7CiAgICAgICAgICAgICAgICAgIHRyLnJlbW92ZSgpOwogICAgICAgICAgICAgICAgICBtYXJrKCk7CiAgICAgICAgICAgICAgICB9LAogICAgICAgICAgICAgICAgImNvbXBhY3QiLAogICAgICAgICAgICAgICksCiAgICAgICAgICAgICksCiAgICAgICAgICApOwogICAgICAgICAgYm9keS5hcHBlbmQodHIpOwogICAgICAgIH0KICAgICAgICBzLnJvd3MuZm9yRWFjaChyb3cpOwogICAgICAgIGNhcmQuYXBwZW5kKAogICAgICAgICAgcHV0KGVsKCJkaXYiLCAic2Nyb2xsIiksIHRhYmxlKSwKICAgICAgICAgIHB1dCgKICAgICAgICAgICAgZWwoImRpdiIsICJmbGV4IiksCiAgICAgICAgICAgIGJ0bigiKyBXaWVyc3oiLCAoKSA9PiB7CiAgICAgICAgICAgICAgaWYgKHMucm93cy5sZW5ndGggPj0gMzAwKSByZXR1cm4gZmFpbChFcnJvcigiTGltaXQgMzAwIHdpZXJzenkiKSk7CiAgICAgICAgICAgICAgY29uc3QgciA9IHAuY29sdW1ucy5tYXAoKCkgPT4gIiIpOwogICAgICAgICAgICAgIHMucm93cy5wdXNoKHIpOwogICAgICAgICAgICAgIHJvdyhyKTsKICAgICAgICAgICAgICBtYXJrKCk7CiAgICAgICAgICAgIH0pLAogICAgICAgICAgICBidG4oIlBvYmllcnogQ1NWIiwgKCkgPT4KICAgICAgICAgICAgICBzYXZlKAogICAgICAgICAgICAgICAgc2x1ZyArICIuY3N2IiwKICAgICAgICAgICAgICAgIGNzdihbcC5jb2x1bW5zLCAuLi5zLnJvd3NdKSwKICAgICAgICAgICAgICAgICJ0ZXh0L2NzdjtjaGFyc2V0PXV0Zi04IiwKICAgICAgICAgICAgICApLAogICAgICAgICAgICApLAogICAgICAgICAgKSwKICAgICAgICApOwogICAgICB9CiAgICAgIGlmIChtID09PSAiZmlsZXMiKSB7CiAgICAgICAgbGV0IGcgPSBlbCgiZGl2IiwgImdyaWQiKSwKICAgICAgICAgIGEgPSBlbCgiaW5wdXQiKTsKICAgICAgICBhLnR5cGUgPSAiZmlsZSI7CiAgICAgICAgYS5tdWx0aXBsZSA9IHRydWU7CiAgICAgICAgZnVuY3Rpb24gZ3JpZCgpIHsKICAgICAgICAgIHJlbGVhc2VNZWRpYSgpOwogICAgICAgICAgZy5yZXBsYWNlQ2hpbGRyZW4oKTsKICAgICAgICAgIGZpbGVEZWNrMzMoZyxmaWxlcy5maWx0ZXIoZj0+IW1hbmlmZXN0fHwhUGFydHMuaGlkZGVuKGYubmFtZSkpLHJlbGVhc2VNZWRpYSx1PT51cmxzLnB1c2godSksZj0+ewogICAgICAgICAgICBjb25zdCBpPWZpbGVzLmluZGV4T2YoZik7CiAgICAgICAgICAgIGlmKGk8MClyZXR1cm47CiAgICAgICAgICAgIGZpbGVzLnNwbGljZShpLDEpOwogICAgICAgICAgICBtb3VudC5kaXNwYXRjaEV2ZW50KG5ldyBFdmVudCgic3ZnZG9jLWZpbGVzIikpOwogICAgICAgICAgICBncmlkKCk7CiAgICAgICAgICAgIG1hcmsoKTsKICAgICAgICAgIH0pOwogICAgICAgIH0KICAgICAgICBhLm9uY2hhbmdlID0gYXN5bmMgKCkgPT4gewogICAgICAgICAgdHJ5IHsKICAgICAgICAgICAgbGV0IG1vcmUgPSBhd2FpdCByZWFkRmlsZXMoYS5maWxlcyk7CiAgICAgICAgICAgIFMuZmlsZXNPayhwLCBbLi4uZmlsZXMsIC4uLm1vcmVdKTsKICAgICAgICAgICAgZmlsZXMucHVzaCguLi5tb3JlKTttb3VudC5kaXNwYXRjaEV2ZW50KG5ldyBFdmVudCgic3ZnZG9jLWZpbGVzIikpOwogICAgICAgICAgICBncmlkKCk7CiAgICAgICAgICAgIG1hcmsoKTsKICAgICAgICAgIH0gY2F0Y2ggKGUpIHsKICAgICAgICAgICAgZmFpbChlKTsKICAgICAgICAgIH0gZmluYWxseSB7CiAgICAgICAgICAgIGEudmFsdWUgPSAiIjsKICAgICAgICAgIH0KICAgICAgICB9OwogICAgICAgIGdyaWQoKTsKICAgICAgICBjYXJkLmFwcGVuZCgKICAgICAgICAgIGcsCiAgICAgICAgICBwdXQoZWwoImRldGFpbHMiLCJuby1wcmludCIpLGVsKCJzdW1tYXJ5IiwibXV0ZWQiLCJEb2RhaiBwbGlrIGRvIGtvbGVrY2ppIikscHV0KGVsKCJsYWJlbCIsICIiLCAixYHEhWN6bmllIGRvIDEyIE1pQiIpLGEpKSwKICAgICAgICApOwogICAgICB9CiAgICAgIGlmIChbImNoYXQiLCAidGltZWxpbmUiXS5pbmNsdWRlcyhtKSkgewogICAgICAgIGxldCBnID0gZWwoImRpdiIsICJzdGFjayIpLAogICAgICAgICAgYXV0aG9yID0gaW5wdXQoIiIsICgpID0+IHt9LCAiQXV0b3IiKSwKICAgICAgICAgIGNvbnRlbnQgPSBpbnB1dCgKICAgICAgICAgICAgIiIsCiAgICAgICAgICAgICgpID0+IHt9LAogICAgICAgICAgICBtID09PSAiY2hhdCIgPyAiV2lhZG9tb8WbxIciIDogIlpkYXJ6ZW5pZSIsCiAgICAgICAgICAgICJ0ZXh0YXJlYSIsCiAgICAgICAgICApOwogICAgICAgIGZ1bmN0aW9uIHNob3coKSB7CiAgICAgICAgICBnLnJlcGxhY2VDaGlsZHJlbigpOwogICAgICAgICAgc1ttXS5mb3JFYWNoKChbdCwgYSwgdl0pID0+CiAgICAgICAgICAgIGcuYXBwZW5kKAogICAgICAgICAgICAgIHB1dCgKICAgICAgICAgICAgICAgIGVsKCJkaXYiLCAiZW50cnkiKSwKICAgICAgICAgICAgICAgIGVsKCJzbWFsbCIsICIiLCBhICsgIiDCtyAiICsgdCksCiAgICAgICAgICAgICAgICBlbCgicCIsICIiLCB2KSwKICAgICAgICAgICAgICApLAogICAgICAgICAgICApLAogICAgICAgICAgKTsKICAgICAgICB9CiAgICAgICAgc2hvdygpOwogICAgICAgIGNhcmQuYXBwZW5kKAogICAgICAgICAgZWwoCiAgICAgICAgICAgICJzbWFsbCIsCiAgICAgICAgICAgICIiLAogICAgICAgICAgICBtID09PSAiY2hhdCIKICAgICAgICAgICAgICA/ICJDemF0IGplc3QgY3rEmcWbY2nEhSBkb2t1bWVudHUuIEF1dG9yIGkgY3phcyB3eXBvd2llZHppIHPEhSBkZWtsYXJvd2FuZS4iCiAgICAgICAgICAgICAgOiAiSGlzdG9yaWEgamVzdCB6YXBpc2FuYSB3IHBsaWt1LiBaZWdhciB1cnrEhWR6ZW5pYSBpIG5henfEmSBhdXRvcmEgbW/FvG5hIHptaWVuacSHLiIsCiAgICAgICAgICApLAogICAgICAgICAgZywKICAgICAgICAgIGF1dGhvciwKICAgICAgICAgIGNvbnRlbnQsCiAgICAgICAgICBwdXQoCiAgICAgICAgICAgIGVsKCJkaXYiLCAiZmxleCIpLAogICAgICAgICAgICBidG4oIkRvZGFqIHdwaXMiLCAoKSA9PiB7CiAgICAgICAgICAgICAgaWYgKAogICAgICAgICAgICAgICAgIWF1dGhvci52YWx1ZS50cmltKCkgfHwKICAgICAgICAgICAgICAgICFjb250ZW50LnZhbHVlLnRyaW0oKSB8fAogICAgICAgICAgICAgICAgc1ttXS5sZW5ndGggPj0gMzAwCiAgICAgICAgICAgICAgKQogICAgICAgICAgICAgICAgcmV0dXJuIGZhaWwoRXJyb3IoIlBvZGFqIGF1dG9yYSBpIHRyZcWbxIcuIExpbWl0IDMwMCB3cGlzw7N3LiIpKTsKICAgICAgICAgICAgICBzW21dLnB1c2goWwogICAgICAgICAgICAgICAgbmV3IERhdGUoKS50b0lTT1N0cmluZygpLAogICAgICAgICAgICAgICAgYXV0aG9yLnZhbHVlLnRyaW0oKSwKICAgICAgICAgICAgICAgIGNvbnRlbnQudmFsdWUudHJpbSgpLAogICAgICAgICAgICAgIF0pOwogICAgICAgICAgICAgIGNvbnRlbnQudmFsdWUgPSAiIjsKICAgICAgICAgICAgICBzaG93KCk7CiAgICAgICAgICAgICAgbWFyaygpOwogICAgICAgICAgICB9KSwKICAgICAgICAgICksCiAgICAgICAgKTsKICAgICAgfQogICAgfQogICAgbW91bnQub25pbnB1dCA9IG1hcms7CiAgICByZXR1cm4geyBjbGVhciwgbW9kaWZpZWQ6ICgpID0+IGRpcnR5IH07CiAgfQogIHJldHVybiB7IGVsLCBwdXQsIGJ0biwgc2F2ZSwgcmVhZEZpbGVzLCBlZGl0b3IsIGNzdiB9Owp9KSgpOwoKOwooYXN5bmMgKCkgPT4gewogIGNvbnN0IG1vdW50ID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvcigibWFpbiIpLAogICAgdCA9IHdpbmRvdy5wYXJlbnQuZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoInN2Z2RvYy1jb2xsZWN0aW9uIikudGV4dENvbnRlbnQsCiAgICByZWFkZXIgPSB3aW5kb3cucGFyZW50LmRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCJyZWFkZXIiKS50ZXh0Q29udGVudDsKICBjb25zdCB7IGVsLCBwdXQsIGJ0biB9ID0gVmlldzsKICBsZXQgcHcgPSBlbCgiaW5wdXQiKSwKICAgIG1zZyA9IGVsKCJwIiwgIm5vdGljZSBkYW5nZXIiKTsKICBwdy50eXBlID0gInBhc3N3b3JkIjsKICBwdy5hdXRvY29tcGxldGUgPSAib2ZmIjsKICBwdy5wbGFjZWhvbGRlciA9ICJIYXPFgm8gZG8gZG9rdW1lbnR1IjsKICBjb25zdCBnbyA9IGJ0bigKICAgICJPdHfDs3J6IGRva3VtZW50IiwKICAgIGFzeW5jICgpID0+IHsKICAgICAgZ28uZGlzYWJsZWQgPSB0cnVlOwogICAgICB0cnkgewogICAgICAgIGNvbnN0IG1vZGVsID0gYXdhaXQgU1ZHRG9jLm9wZW4odCwgcHcudmFsdWUpOwogICAgICAgIGxldCB2aWV3ID0gVmlldy5lZGl0b3IobW91bnQsIG1vZGVsLCBwdy52YWx1ZSwgcmVhZGVyKTsKICAgICAgICBwdy52YWx1ZSA9ICIiOwogICAgICAgIGlmICh0LnN0YXJ0c1dpdGgoIlNEQzEuIikpCiAgICAgICAgICBtb3VudC5wcmVwZW5kKAogICAgICAgICAgICBwdXQoCiAgICAgICAgICAgICAgZWwoImRpdiIsICJmbGV4IiksCiAgICAgICAgICAgICAgYnRuKCJaYWJsb2t1aiIsICgpID0+IHsKICAgICAgICAgICAgICAgIGlmICghdmlldy5tb2RpZmllZCgpIHx8IGNvbmZpcm0oIlBvcnp1Y2nEhyBuaWV6YXBpc2FuZSB6bWlhbnk/IikpCiAgICAgICAgICAgICAgICAgIHdpbmRvdy5wYXJlbnQubG9jYXRpb24ucmVsb2FkKCk7CiAgICAgICAgICAgICAgfSksCiAgICAgICAgICAgICksCiAgICAgICAgICApOwogICAgICB9IGNhdGNoIChlKSB7CiAgICAgICAgbXNnLnRleHRDb250ZW50ID0gZS5tZXNzYWdlOwogICAgICB9IGZpbmFsbHkgewogICAgICAgIGdvLmRpc2FibGVkID0gZmFsc2U7CiAgICAgIH0KICAgIH0sCiAgICAicHJpbWFyeSIsCiAgKTsKICBtb3VudC5hcHBlbmQoCiAgICBwdXQoCiAgICAgIGVsKCJzZWN0aW9uIiwgInBhbmVsIHN0YWNrIHJlcG9ydCIpLAogICAgICBlbCgiZGl2IiwgImV5ZWJyb3ciLCAiU1ZHRG9jICAvICBkb2t1bWVudCBwcnplbm/Fm255IiksCiAgICAgIGVsKCJoMSIsICIiLCAiT3R3w7NyeiBrb250ZW5lciIpLAogICAgICBwdywKICAgICAgZ28sCiAgICAgIG1zZywKICAgICksCiAgKTsKICBwdy5vbmtleWRvd24gPSAoZSkgPT4gewogICAgaWYgKGUua2V5ID09PSAiRW50ZXIiKSBnby5jbGljaygpOwogIH07CiAgaWYgKHQuc3RhcnRzV2l0aCgiU0RQVUJMSUMxLiIpKSB7CiAgICBwdy5oaWRkZW4gPSB0cnVlOwogICAgZ28uY2xpY2soKTsKICB9IGVsc2UgcHcuZm9jdXMoKTsKfSkoKTsKPC9zY3JpcHQ+PC9ib2R5PjwvaHRtbD4=';
  const manifest = 'application.project.json';
  const equal = (a,b) => JSON.stringify(a) === JSON.stringify(b);
  function checkedSize(svg) {
    check(typeof svg === 'string' && svg.length <= MAX_SVG_BYTES &&
      S.enc.encode(svg).length <= MAX_SVG_BYTES, 'Dokument SVGDoc przekracza 28 MB.');
    return svg;
  }
  function checkedFiles(values) {
    let count = 0;
    for (const data of values) {
      count += data.length;
      check(data.length && data.length <= MAX_ITEM && count <= MAX_BYTES,
        'Załączniki mogą mieć do 2 MiB każdy i 8 MiB łącznie.');
    }
  }
  function sealProject(project) {
    const raw = serialize(project);
    check(raw.length <= 4 * 1024 ** 2, 'Historia projektu przekracza 4 MiB.');
    return {name:manifest, data:raw};
  }
  async function pack(bundle, options={}) {
    check(Array.isArray(bundle?.assets) && bundle.assets.length <= 31,'Limit wynosi 31 załączników.');
    const project = {...bundle,assets:bundle.assets.map(({data,...info})=>info)};
    validate(project);
    const p = S.parse(policy(profileTitle(project)));
    const files = [sealProject(project)];
    for (const [i,a] of project.assets.entries()) {
      const data = decode(bundle.assets[i].data,MAX_ITEM);
      check(await S.sha(data) === a.sha256,'Niezgodny SHA-256 załącznika.');
      files.push({name:storedName(a,i),data});
    }
    checkedFiles(files.slice(1).map(f=>f.data));
    const token = await S.pack(p,files,'',studioState(project));
    const doc = await S.renderApp(token,reader,p);
    // Keep the 3D illustration in file managers. The code above supplies
    // a trusted Studio editor when opened in a separate browser tab.
    const picture = cover(project,'',options);
    const start = picture.indexOf('<g font-family=');
    const description=picture.slice(picture.indexOf('<desc>'),picture.indexOf('</desc>')+7);
    const body = doc.indexOf('</metadata>',doc.indexOf('<metadata id="reader">'))+'</metadata>'.length;
    const end = doc.indexOf('<foreignObject',body);
    check(start>=0 && body>12 && end>body);
    return checkedSize(doc.slice(0,body)+description+'<svg width="100%" height="100%" viewBox="0 0 1120 720">'+
      picture.slice(start)+doc.slice(end));
  }
  function mergeFields(project,state) {
    const [label,revision,template,material,offer_id]=state.fields;
    const title=label.trim(), doc=project.document;
    check(revision===String(project.version)&&template===doc.template_id,
      'Zachowaj numer wersji i wzór pliku źródłowego. Wersja zwiększa się przy zmianie projektu.');
    check(title && title.length<=100 && material && offer_id && !/[\p{Cc}\p{Cf}]/u.test(title),
      'Sprawdź tytuł, materiał i ofertę.');
    const params={};
    for (const [k,v] of state.rows) {
      check(Object.hasOwn(doc.params,k) && !Object.hasOwn(params,k) && /^-?(?:0|[1-9]\d*)$/.test(v.trim()) &&
        Number.isSafeInteger(Number(v)), 'Sprawdź nazwy parametrów i liczby całkowite w tabeli SVGDoc.');
      params[k]=Number(v);
    }
    check(Object.keys(params).length === Object.keys(doc.params).length,'Brakuje parametrów w tabeli SVGDoc.');
    const changed = title !== project.title || material !== doc.material || offer_id !== doc.offer_id ||
      Object.keys(params).some(k=>params[k]!==doc.params[k]);
    if (changed) {
      project.title=title;
      project.document={template_id:template,material,offer_id,params};
    }
    return changed;
  }
  async function unpack(svg) {
    const token = S.token(checkedSize(svg));
    check(token.startsWith('SDPUBLIC1.'),'Chroniony plik otwórz w SVGDoc Studio. Do tego edytora wczytaj jawną kopię.');
    const {p,state,files} = await S.open(token);
    validateState(state);
    check(files[0]?.name===manifest && files[0].data.length<=4*1024**2,
      'Wybierz zapis projektu Szybkiej Wyceny z plikiem application.project.json.');
    const project = json(files[0].data);
    validate(project);
    check(policy(profileTitle(project))===S.policy(p),'Niezgodny profil projektu.');
    checkedFiles(files.slice(1).map(f=>f.data));
    const byName = new Map(files.slice(1).map(f=>[f.name,f.data]));
    const dataByHash = new Map();
    for (const [i,a] of project.assets.entries()) {
      const name=storedName(a,i), data=byName.get(name);
      check(data && a.sha256===await S.sha(data),'Brak oryginalnego załącznika lub zmieniona treść. Dodaj nowy plik obok poprzedniej wersji.');
      dataByHash.set(a.sha256,S.b64(data));
      byName.delete(name);
    }
    const original = studioState(project).timeline;
    check(equal(state.timeline.slice(0,original.length),original),'Historia jest niekompletna. Dopisz nowe zdarzenie zamiast zastępować stare wpisy.');
    const notes = state.timeline.slice(original.length);
    const changed = mergeFields(project,state);
    if (changed || notes.length || byName.size) {
      const version=++project.version;
      const append=(kind,info)=>project.events.push({
        seq:project.events.length+1,version,kind,at:new Date().toISOString(),...info});
      if(changed) append('updated',{title:project.title,document:project.document,text:'Zmiana w SVGDoc Studio'});
      for (const [at,author,message] of notes) {
        append('comment',{at,author,text:author+' · '+message});
      }
      for (const [name,data] of byName) {
        const mime=mimeType(name),sha256=await S.sha(data);
        check(mime,'Nieobsługiwany format załącznika. Wróć do SVGDoc Studio i pobierz ten plik osobno.');
        if(!dataByHash.has(sha256)) {
          project.assets.push({name,mime,sha256});
          dataByHash.set(sha256,S.b64(data));
        }
        append(/^image\/(png|jpeg|webp)$/.test(mime)?'photo':'file',{name,sha256});
      }
      validate(project);
      sealProject(project);
    }
    for (const a of project.assets) a.data=dataByHash.get(a.sha256);
    return project;
  }
  globalThis.SVGDoc23=Object.freeze({pack,unpack,MAX_SVG_BYTES,reader});
})();

;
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

;
/* Guest preview uses the same service catalog as the transactional project API. */
(() => {
  'use strict';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const minute = v => Number(v.slice(0,2))*60 + Number(v.slice(-2));
  const two = v => String(v).padStart(2,'0');
  const clock = v => two(Math.floor(v/60))+':'+two(v%60);
  const pln = new Intl.NumberFormat('pl-PL',{style:'currency',currency:'PLN'});
  const money = n => pln.format(n/100);
  const asDate = day => new Date(day+'T12:00:00Z');
  const next = (day,n=1) => new Date(+asDate(day)+86400000*n).toISOString().slice(0,10);
  const weekday = day => asDate(day).getUTCDay() || 7;
  const display = day => asDate(day).toLocaleDateString('pl-PL',{weekday:'short',day:'numeric',month:'long',timeZone:'UTC'});
  const inPoland = () => {
    const parts = new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Warsaw',year:'numeric',month:'2-digit',
      day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date());
    const time = Object.fromEntries(parts.map(p=>[p.type,p.value]));
    return {day:[time.year,time.month,time.day].join('-'),time:time.hour+':'+time.minute};
  };
  const button = (action,label,value='',kind='',extra='') =>
    `<button type="button" class="${kind}" data-ap="${action}" data-value="${esc(value)}" ${extra}>${esc(label)}</button>`;

  // Preview only. No project, link, calendar or payment data are kept on this path.
  function localPreview(catalog, input, template) {
    const tasks = catalog.scenarios[input.scenario].tasks;
    const time = inPoland();
    const lines = tasks.map(t=>{
      const included = !!t.included_in && t.included_in === template;
      const service_minor = included ? 0 : t.service_minor, goods_minor = included ? 0 : t.goods_minor;
      const amount_minor = service_minor+goods_minor, commission_minor = Math.floor((service_minor*8+50)/100);
      return {provider:t.provider,included,amount_minor,service_minor,goods_minor,commission_minor,
        merchant_net_minor:amount_minor-commission_minor};
    });
    const sum = k => lines.reduce((s,l)=>s+l[k],0);
    const prices = {lines,amount_minor:sum('amount_minor'),commission_minor:sum('commission_minor')};
    function solve(body) {
      let best = null;
      const blocked = new Set();
      function visit(slots,free) {
        if (slots.length === tasks.length) {
          if (!best || slots.at(-1).end < best.at(-1).end) best = slots;
          return;
        }
        const done = slots.map(s=>s.provider);
        for (const task of tasks) {
          const key = task.provider;
          if (done.includes(key) || !task.after.every(k=>done.includes(k))) continue;
          const provider = catalog.providers[key];
          let feasible = false;
          if (provider.weekdays.includes(weekday(body.day))) for (const [open,close] of provider.windows) {
            const start = Math.max(minute(open),free,minute(body.not_before[key] || '00:00'));
            const end = start+task.minutes;
            if (end > Math.min(minute(close),minute(body.end))) continue;
            feasible = true;
            visit([...slots,{provider:key,start:clock(start),end:clock(end)}],end+body.buffer);
            break;
          }
          if (!feasible) blocked.add(key);
        }
      }
      visit([],Math.max(minute(body.start),time.day===body.day ? minute(time.time)+1 : 0));
      return {slots:best, unavailable:best ? [] : [...blocked]};
    }
    const {slots,unavailable} = solve(input);
    const alternatives = [];
    if (!slots) for (let i=1;i<=14 && alternatives.length<3;i++) {
      const day = next(input.day,i);
      if (day > next(time.day,365)) break;
      const found = solve({...input,day,start:'08:00',end:'18:00',not_before:{}}).slots;
      if (found) alternatives.push({day,start:found[0].start,end:found.at(-1).end});
    }
    return {plan:{...input,slots,prices},alternatives,unavailable};
  }

  function mount(el,{api,notify=()=>{},project=null,headers={},demo=false,template:defaultTemplate,scenario:defaultScenario,onPlan}={}) {
    const offline = demo || !project?.id;
    const path = '/team/projects/'+project?.id+'/appointments';
    let catalog = window.SW23_SERVICES, state = null, proposal = null, input, issue = '', message = '';
    let sequence=0, closed=false, busy=false, original=null;
    const template = project?.document?.template_id || defaultTemplate;
    let lastSummary = '';
    const find = selector => el.querySelector(selector);
    function summarize(plan) {
      return [
        'Szkic wizyt bez rezerwacji · '+catalog.scenarios[plan.scenario].title+' · '+plan.day,
        ...plan.slots.map(s=>{
          const line=plan.prices.lines.find(l=>l.provider===s.provider);
          return s.start+'–'+s.end+' '+trade(s.provider)+' ('+catalog.providers[s.provider].name+') · '+
            (line.included?'w cenie projektu':money(line.amount_minor));
        }),
        'Razem za wizyty '+money(plan.prices.amount_minor)+' · prowizje wykonawców '+money(plan.prices.commission_minor)
      ].join('\n');
    }
    function addToDraft() {
      if (!offline || !onPlan || !proposal?.plan?.slots || closed) return;
      const summary=summarize(proposal.plan);
      if (lastSummary!==summary) {
        onPlan(summary);
        lastSummary=summary;
      }
    }
    const saved = () => state?.plan?.status === 'reserved' ? state.plan : null;
    const send = (suffix,body) => api(path+suffix,{method:body?'POST':'GET',headers,body});
    const trade = key => catalog.providers[key]?.trade || key;
    const canPlan = () => offline || state?.manage;
    const formFor = plan => {
      const today = inPoland().day;
      let day = next(today);
      while (weekday(day)>5) day = next(day);
      if (!plan) return {scenario:Object.hasOwn(catalog.scenarios,defaultScenario) ? defaultScenario : Object.hasOwn(catalog.scenarios,template) ? template : Object.keys(catalog.scenarios)[0],
        day,start:'08:00',end:'18:00',buffer:15,not_before:{}};
      const {scenario,start,end,buffer,not_before} = plan;
      return {scenario,day:plan.day,start,end,buffer,not_before:{...not_before}};
    };
    el.classList.add('ap23');

    function settings() {
      const today = inPoland().day;
      const tasks = catalog.scenarios[input.scenario]?.tasks || [];
      return `<div class="ap-controls">
        <label>Zakres prac<select data-setting="scenario">${Object.entries(catalog.scenarios).map(([k,s])=>
          `<option value="${esc(k)}" ${k===input.scenario?'selected':''}>${esc(s.title)}</option>`).join('')}</select></label>
        <label>Dzień wizyt<input data-setting="day" type="date" min="${today}" max="${next(today,365)}" value="${esc(input.day)}" required></label>
        <label>Od godziny<input data-setting="start" type="time" value="${esc(input.start)}" required></label>
        <label>Do godziny<input data-setting="end" type="time" value="${esc(input.end)}" required></label>
        <label>Przerwa (min)<input data-setting="buffer" type="number" inputmode="numeric" min="0" max="90" value="${Number.isInteger(input.buffer)?input.buffer:''}" required></label>
      </div>
      <details class="ap-limits" ${Object.keys(input.not_before).length?'open':''}><summary>Godziny ekip i opóźnienia</summary>
        <p>Określ, od której godziny ekipa może zacząć. Dalsze wizyty dostosują się do zmiany.</p>
        ${tasks.map(t=>{
          const p=catalog.providers[t.provider];
          const days=p.weekdays.map(k=>['','pon.','wt.','śr.','czw.','pt.','sob.','niedz.'][k]);
          return `<label class="ap-row"><span><strong>${esc(p.trade)}</strong><small>${days.join(' ')} · ${p.windows.map(w=>w.join('–')).join(', ')}</small>
            ${t.after.length?'<small>Po wizytach · '+esc(t.after.map(trade).join(', '))+'</small>':''}</span>
            <span>Najwcześniej<input type="time" data-crew="${esc(t.provider)}" value="${esc(input.not_before[t.provider])}"></span></label>`;
        }).join('')}
        ${button('reset','Wyczyść opóźnienia')}
      </details>`;
    }

    function timeline(plan,editable) {
      const scenario=catalog.scenarios[plan.scenario];
      const slots=plan.slots;
      if (!slots?.length) return '';
      return `<div class="ap-row ap-title"><strong>${esc(display(plan.day))}</strong>
        <span>${slots[0].start}–${slots.at(-1).end}</span></div>
        <ol>${slots.map((s,i)=>{
          const task=scenario?.tasks.find(t=>t.provider===s.provider);
          const provider=catalog.providers[s.provider];
          const line=plan.prices?.lines.find(l=>l.provider===s.provider);
          const previous=original?.day===plan.day && original.slots?.find(t=>t.provider===s.provider);
          const gap=i>0?minute(s.start)-minute(slots[i-1].end):0;
          return `<li>
            ${gap?'<small class="ap-break">'+gap+' min przerwy</small>':''}
            <div class="ap-row"><strong class="ap-time">${s.start}–${s.end}</strong>
              ${editable?button('delay','+30 min',s.provider,'ap-shift','aria-label="Opóźnij o 30 minut · '+esc(trade(s.provider))+'"'):''}</div>
            <div class="ap-row"><div><strong>${esc(trade(s.provider))}</strong> · ${esc(provider?.name)}
              <small>${esc(task?.title)}</small></div>
              ${line?'<strong>'+(line.included?'W cenie projektu':money(line.amount_minor))+'</strong>':''}</div>
            ${previous && previous.start!==s.start ? '<small class="ap-change">Poprzednio '+previous.start+'–'+previous.end+'</small>' : ''}
          </li>`;
        }).join('')}</ol>`;
    }

    function breakdown(prices) {
      if (!prices) return '';
      return `<div class="ap-row ap-total"><strong>Razem za wizyty</strong><strong>${money(prices.amount_minor)}</strong></div>
       <details><summary>Rozliczenie wykonawców</summary>
       <p>Każdy wykonawca oddaje 8% ceny usługi. Materiały są bez prowizji. Klient nie płaci dodatkowej prowizji.</p>
       ${prices.lines.map(l=>`<div class="ap-cost"><div class="ap-row"><strong>${esc(trade(l.provider))}</strong>
         <strong>${money(l.amount_minor)}</strong></div>
         ${l.included?'<small>Montaż i uchwyt są już w wycenie projektu TV.</small>':
           `<small>Usługa ${money(l.service_minor)} · materiały ${money(l.goods_minor)}</small>
           <small>Dla wykonawcy ${money(l.merchant_net_minor)} · prowizja ${money(l.commission_minor)}</small>`}</div>`).join('')}
        <div class="ap-row"><span>Prowizje łącznie</span><strong>${money(prices.commission_minor)}</strong></div>
       </details>`;
    }

    function conflicts() {
      return `<div class="ap-warning" role="status"><strong>Brak wspólnego terminu</strong>
        <p>W tym oknie nie mieszczą się wszystkie wizyty. Sprawdź dostępność ekip (${esc(proposal.unavailable.map(trade).join(', '))}) lub wydłuż dzień.</p>
        ${proposal.alternatives.length?'<p>Inne dni z dostępnością 8.00–18.00, bez opóźnień</p>'+
          proposal.alternatives.map(d=>button('alternative',display(d.day)+' · '+d.start+'–'+d.end,d.day)).join(''):''}
      </div>`;
    }
    function payment() {
      const p=state.plan;
      if (!p) return '';
      const status = {paid:'Opłacono testowo',refunded:'Zasymulowano zwrot',pending:'Do zapłaty',cancelled:'Anulowano'};
      const methods={blik:'BLIK',card:'Karta',transfer:'Przelew'};
      return `<section class="ap-confirm">
        <div class="ap-row"><strong>${p.status==='cancelled'?'Anulowano rezerwację':'Zarezerwowano wizyty'}</strong>
          <span>Wersja ${state.version}</span></div>
        ${p.day?`<p>${esc(catalog.scenarios[p.scenario]?.title)} · ${display(p.day)} · ${p.slots[0].start}–${p.slots.at(-1).end}</p>`:''}
        ${p.status==='reserved' && p.slots && !state.manage?timeline(p,false):''}
        <div class="ap-row"><strong>${status[p.payment]}${p.method?' · '+esc(methods[p.method]):''}</strong>
          ${p.amount_minor!=null?'<strong>'+money(p.amount_minor)+'</strong>':''}</div>
        ${state.can_pay && !proposal?`<div class="ap-row"><label>Metoda testowa<select data-method>
          ${Object.entries(methods).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')}</select></label>
          ${button('pay','Symuluj płatność · '+money(p.amount_minor),'','ap-main')}</div>
          <small>Jedna płatność za zarezerwowane wizyty. Konto nie zostanie obciążone.</small>`:''}
        ${!state.simulation && p.payment==='pending'?'<p>Symulator płatności jest wyłączony.</p>':''}
        ${state.manage && p.status==='reserved' ? '<details><summary>Anuluj rezerwację</summary><p>Anulowanie zwolni terminy wszystkich ekip. Opłacona rezerwacja otrzyma zwrot testowy.</p>'+
          button('cancel','Potwierdzam anulowanie')+'</details>':''}
      </section>`;
    }
    function render() {
      if (closed) return;
      const plan=proposal?.plan || (canPlan() ? saved() : null);
      const note=offline ? 'Plan przykładowy. Rezerwacja i płatność wymagają otwarcia własnego projektu na serwerze.' :
        'Wizyty według czasu polskiego. Przykładowe ekipy i ceny. Rezerwacja w aplikacji nie wysyła zgłoszeń do firm.';
      let html = `<div class="ap-intro"><h3>Ekipa po ekipie</h3><p>${note}</p></div>`;
      if (issue) html+='<p class="ap-warning" role="alert">'+esc(issue)+'</p>';
      if (message) html+='<p class="ap-status" role="status">'+esc(message)+'</p>';
      if (!offline && state) html+=payment();
      if (catalog && input && canPlan()) {
        html+=settings();
        if (proposal && !proposal.plan.slots) html+=conflicts();
        if (plan?.slots) {
          html+=timeline(plan,true)+breakdown(plan.prices);
          if (offline && onPlan) html+=lastSummary===summarize(plan) ?
            '<p class="ap-status" role="status">Dodano plan do historii szkicu.</p>':button('add','Dodaj plan do historii');
          if (!offline && proposal?.quote) html+=`<p>Podgląd zmian. Zapis obejmuje wszystkie wizyty jednocześnie.</p>
            ${button('reserve',saved()?'Zatwierdź zmianę terminów':'Rezerwuj wszystkie wizyty','','ap-main')}`;
        }
        html+='<div class="ap-actions">'+button('preview','Przelicz plan')+
          (saved() && proposal?button('revert','Przywróć rezerwację'):'')+'</div>';
      } else if (state && !state.plan) html+='<p>W projekcie nie ma jeszcze wizyt.</p>';
      if (!offline) html+=button('refresh','Odśwież rezerwację');
      el.innerHTML=html;
    }

    async function run(work) {
      if (busy || closed) return;
      const id=++sequence;
      busy=true;
      issue='';message='';
      el.setAttribute('aria-busy','true');
      el.querySelectorAll('button,input,select').forEach(n=>n.disabled=true);
      try { await work(); }
      catch (error) {
        if (closed || id!==sequence) return;
        proposal=null;
        if ([401,403,404].includes(error.status)) { state=null; input=null; original=null; }
        issue=error.message || 'Nie udało się sprawdzić terminu.';
        notify(issue);
      } finally {
        if (!closed && id===sequence) {
          busy=false;
          el.removeAttribute('aria-busy');
          render();
        }
      }
    }
    async function preview(changed=true) {
      proposal=null;
      const today=inPoland().day;
      if (!input.day || input.day<today || input.day>next(today,365) || !input.start || !input.end ||
          input.start>=input.end || !Number.isInteger(input.buffer) || input.buffer<0 || input.buffer>90) {
        throw Error('Wybierz dzień w ciągu roku, godzinę rozpoczęcia przed końcem i przerwę od 0 do 90 minut.');
      }
      proposal=offline ? localPreview(catalog,input,template) : await send('/preview',{...input,version:state.version});
      if (!original && proposal.plan.slots) original=proposal.plan;
      if (changed) addToDraft();
    }
    function restore() {
      original=saved();
      proposal=null;
      input=canPlan()?formFor(original):null;
    }
    const refresh=()=>run(async()=>{
      if (!offline) {
        state=await send('');
        if (closed) return;
        catalog=await api('/appointments/catalog');
      }
      restore();
      if (canPlan() && !saved()) await preview(false);
    });
    function update(event) {
      const control=event.target;
      const {setting,crew}=control.dataset;
      if ((!setting && !crew) || !input) return;
      run(async()=>{
        if (setting) {
          input[setting]=setting==='buffer' ? control.valueAsNumber : control.value;
          if (setting==='scenario' || setting==='day') {
            input.not_before={}; original=null;
          }
        }
        if (crew) {
          if (control.value) input.not_before={...input.not_before,[crew]:control.value};
          else { input.not_before={...input.not_before}; delete input.not_before[crew]; }
        }
        await preview();
      });
    }
    function clicked(event) {
      const btn=event.target.closest('button[data-ap]');
      if (!btn) return;
      const {ap,value}=btn.dataset;
      if (ap==='refresh') return refresh();
      run(async()=>{
        if (ap==='add') return addToDraft();
        if (ap==='revert') return restore();
        if (ap==='preview') return preview();
        if (ap==='reset') {input.not_before={}; return preview();}
        if (ap==='alternative') {
          Object.assign(input,{day:value,start:'08:00',end:'18:00',not_before:{}});
          original=null;
          return preview();
        }
        if (ap==='delay') {
          const plan=proposal?.plan || saved();
          const start=plan.slots.find(s=>s.provider===value).start;
          input.not_before={...input.not_before,[value]:clock(Math.min(1439,minute(start)+30))};
          return preview();
        }
        if (offline || !state) return;
        const body={version:state.version};
        if (ap==='reserve' && proposal?.quote) Object.assign(body,input,{quote:proposal.quote});
        else if (ap==='pay' && state.can_pay) Object.assign(body,{method:find('[data-method]').value,expected_minor:saved().amount_minor});
        else if (ap!=='cancel') return;
        state=await send('/'+ap,body);
        if (closed) return;
        restore();
        message={reserve:'Zapisano plan wszystkich wizyt.',pay:'Zapisano jedną płatność testową.',cancel:'Zwolniono wszystkie terminy.'}[ap];
        notify(message);
        el.dispatchEvent(new CustomEvent('appointments23:change',{bubbles:true}));
      });
    }
    el.addEventListener('change',update);
    el.addEventListener('click',clicked);
    if (!offline && project.fields && !project.fields.includes('status')) {
      el.replaceChildren();
      return {ready:Promise.resolve(),refresh:()=>{},destroy};
    }
    function destroy() {
      closed=true;sequence++;
      el.removeEventListener('change',update);
      el.removeEventListener('click',clicked);
      el.removeAttribute('aria-busy');
      el.replaceChildren();
    }
    el.textContent='Sprawdzam dostępność ekip…';
    return {ready:refresh(),refresh,destroy};
  }
  window.Appointments23={mount};
})();

;
/* The in-memory draft belongs to this editor. No private data is written to browser storage. */
(() => {
'use strict';
const $=id=>document.getElementById(id+'23'),clone=v=>structuredClone(v);
const types={png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',pdf:'application/pdf',txt:'text/plain',csv:'text/csv',json:'application/json',svg:'image/svg+xml',dxf:'image/vnd.dxf',stl:'model/stl',md:'text/markdown',obj:'model/obj'};
const names={created:'Pierwszy szkic',updated:'Zmiana projektu',snapshot:'Wersja',imported:'Wczytano SVGDoc',prompt:'Polecenie',photo:'Zdjęcie',file:'Plik',process:'Przebieg',comment:'Komentarz',paid:'Płatność',submitted:'Zamówienie',change:'Zmiana',rated:'Ocena'};
const at=()=>new Date().toISOString();
const stamp=(kind,info={})=>({at:at(),kind,...info});
const row=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text});
const ext=s=>s.split('.').pop().toLowerCase();
const documentOf=z=>({template_id:z.t.id,params:{...z.params},material:z.material,offer_id:z.offer_id||'economy'});
const labelOf=z=>z.title.trim()||z.t.title;
function download(blob,name){
 const link=document.createElement('a');link.download=name;link.href=URL.createObjectURL(blob);
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),45000);
}
function newDraft(){return {id:null,log:[],files:[],version:1,base:null,imported:false,handle:null,touched:false};}
function urlFor(z){
 const u=new URL('/s/'+window.WL25.slug+'/edit/',window.WL25.origin);
 u.searchParams.set('wzor',z.t.id);u.searchParams.set('krok',String(z.index+1));return u.href;
}
async function attachment(file){
 if(!file.size||file.size>2*1024*1024)throw Error('Plik powinien mieć od 1 bajtu do 2 MiB.');
 const mime=types[ext(file.name)];
 if(!mime||file.name.length>120||file.name.startsWith('.')||/[\\/:*?"<>|\x00-\x1f]/.test(file.name))throw Error('Sprawdź nazwę i format pliku.');
 if(!crypto.subtle)throw Error('Otwórz wersję HTTPS lub localhost, by zapisać sumy kontrolne plików.');
 const bytes=new Uint8Array(await file.arrayBuffer());
 const sha256=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(b=>b.toString(16).padStart(2,'0')).join('');
 let raw='';for(let i=0;i<bytes.length;i+=16384)raw+=String.fromCharCode(...bytes.subarray(i,i+16384));
 return {name:file.name,mime,sha256,data:btoa(raw)};
}
function mount({api,tenant,notify,live,get,brand,itemOf,flow,openTemplate,repaint,context,permitted}){
 let draft=newDraft(),planner=null,pending=Promise.resolve(),opening=null;
 const warn=e=>{if(e.name!=='AbortError'){notify(e.message);$('status').textContent=e.message;}};
 const say=s=>{$('status').textContent=s;};
 const own=()=>!context().project||context().project.owner;
 const base=d=>'/team/projects/'+d.id+'/history';
 const snapshots=d=>[...(d.base?.events||[]),...d.log];
 const files=d=>[...new Map([...(d.base?.assets||[]),...d.files].map(f=>[f.sha256,f])).values()];
 function scope(){
  const z=get();
  return z&&own()&&permitted()&&z.material;
 }
 function prior(d){
   return d.log.findLast(e=>e.document)?.document||d.base?.document;
 }
 function add(kind,info={}){
  if(!own())return;
  if(draft.imported&&!draft.log.length&&!info.document)draft.version++;
  draft.log.push({...stamp(kind,info),version:draft.version});drawLog();
 }
 function record(detail){
   if(draft.id&&!draft.base)return;
   const z=get();if(!scope()||!z.acl.editable||z.wait)return;
   const doc=documentOf(z);
   const previous=prior(draft);
   if(previous&&['template_id','material','offer_id'].every(k=>previous[k]===doc[k])&&
     Object.keys(doc.params).every(k=>previous.params[k]===doc.params[k])&&
     (draft.log.findLast(e=>e.title)?.title||draft.base?.title)===labelOf(z))return;
   if(previous)draft.version++;
   const price=z.quote?.offers.find(o=>o.id===doc.offer_id)?.amount_minor;
   add(previous?'updated':'created',{title:labelOf(z),document:doc,...(detail?{text:detail}:{}),...(price!=null?{amount_minor:price,currency:'PLN'}:{})});
 }
 function enqueue(file){
  const d=draft;
  const job=pending.then(async()=>{
   if(!own())throw Error('Pliki własne dodaj do swojego projektu.');
   const asset=await attachment(file);
   const list=files(d);
   if(list.some(f=>f.sha256===asset.sha256&&f.mime!==asset.mime))
     throw Error('W projekcie jest już ten plik z innym rozszerzeniem.');
   if(!list.some(f=>f.sha256===asset.sha256)){
    if(list.length>=31||list.reduce((n,f)=>n+Math.floor(f.data.length*.75)-(f.data.endsWith('==')?2:f.data.endsWith('=')?1:0),file.size)>8*1024**2)throw Error('Łączny limit wynosi 31 plików i 8 MiB.');
    d.files.push(asset);
   }
   const photo=['jpg','png','jpeg','webp'].includes(ext(asset.name));
   if(d.imported&&!d.log.length)d.version++;
   d.log.push({...stamp(photo?'photo':'file',{name:asset.name,sha256:asset.sha256}),version:d.version});
   if(d===draft)drawLog();
  });
  pending=job.catch(warn);return job;
 }
 function undoLast(){
   const i=draft.log.findLastIndex(e=>e.sha256);
   if(i<0)return;
   const [e]=draft.log.splice(i,1);
   if(!draft.log.some(x=>x.sha256===e.sha256))draft.files=draft.files.filter(a=>a.sha256!==e.sha256);
   drawLog();
 }
 function drawLog(){
   const log=snapshots(draft),assets=files(draft);
   const plural=new Intl.PluralRules('pl');
   const count=(n,a,b,c)=>n+' '+({one:a,few:b}[plural.select(n)]||c);
   $('count').textContent='v'+draft.version+' · '+count(log.length,'zdarzenie','zdarzenia','zdarzeń')+' · '+count(assets.length,'plik','pliki','plików');
   $('pending').textContent=draft.id&&draft.log.length?'Zmiany lokalne czekają na zapis projektu.':'';
   if(!$('book').open)return;
   const listing=$('log');listing.replaceChildren();
   for(const e of log.slice().reverse()){
    const item=document.createElement('li');
    const when=new Date(e.at).toLocaleString('pl-PL',{dateStyle:'short',timeStyle:'short'});
    item.append(row('strong',(names[e.kind]||(/appointment/.test(e.kind)?'Plan ekip':/^offer[.]/.test(e.kind)?'Zapytanie ofertowe':e.kind))+' · v'+e.version),
     row('small',when+(e.imported?' · z pliku':'')));
    const text=[e.text,e.name,e.status,e.amount_minor!=null?(e.amount_minor/100).toLocaleString('pl-PL')+' zł':null].filter(Boolean).join(' · ');
    if(text)item.append(row('p',text));
    if(e.document&&get()?.acl.editable){
      const b=row('button','Przywróć jako szkic');b.type='button';
      b.onclick=()=>{try{edit(e.document,e.title);record('Przywrócono szkic v'+e.version);say('Szkic przywrócony. Sprawdź aktualną cenę i zapisz wersję.');}catch(x){warn(x);}};
      item.append(b);
    }
    const a=assets.find(f=>f.sha256===e.sha256);
    if(a){
      if(/^image\/(png|jpeg|webp)$/.test(a.mime)){
       const img=new Image();img.loading='lazy';img.alt=a.name;img.src='data:'+a.mime+';base64,'+a.data;item.append(img);
      }
      const b=row('button','Pobierz plik');b.onclick=()=>download(new Blob([Uint8Array.from(atob(a.data),v=>v.charCodeAt(0))],{type:'application/octet-stream'}),a.name);
      item.append(b);
    }
    listing.append(item);
   }
 }
 function check(doc){
  const t=itemOf(doc?.template_id);
  if(!t||!permitted()||!t.materials.some(m=>m.id===doc.material)||!doc.params||
     t.fields.length!==Object.keys(doc.params).length||t.fields.some(f=>!Number.isInteger(doc.params[f.key])||doc.params[f.key]<f.min||doc.params[f.key]>f.max))
    throw Error('Ten wzór, wariant lub wymiary są niedostępne w tym katalogu.');
  return t;
 }
 function edit(doc,title){
  const t=check(doc),z=get();if(!z?.acl.editable||z.t!==t)throw Error('Otwórz odpowiedni projekt w trybie edycji.');
  z.title=typeof title==='string'?title.slice(0,100):z.title;
  Object.assign(z,{params:clone(doc.params),material:doc.material,offer_id:doc.offer_id,index:0});refreshTitle();repaint();
 }
 async function load(d=draft){
   if(!d.id||!own())return;
   const p=context().project;if(p?.id!==d.id)return;
   const data=await api(base(d));
   if(d!==draft||p.id!==context().project?.id)return;
   d.base=data;d.version=Math.max(data.version,d.version);drawLog();
 }
 async function bundle(fresh=true){
  if(!scope())throw Error('Dostęp do pełnego projektu ma właściciel.');
  const d=draft,z=get();await pending;
  if(fresh&&d.id)await load(d);
  if(d!==draft||z!==get()||!scope())throw Error('Otwórz projekt ponownie.');
  if(z.wait)throw Error('Trwa przeliczanie. Spróbuj za chwilę.');
  if(d.id&&!d.base)throw Error('Pobierz historię projektu przed eksportem.');
  record();
  return {schema:'application.project.v1',title:labelOf(z),document:documentOf(z),version:d.version,
   events:snapshots(d).map((e,i)=>({...e,seq:i+1})),assets:files(d)};
 }
// Inside Journal23.mount in the file-based editor.
const title29=document.getElementById('title29');
const send29=document.getElementById('send29');
const digest=async file=>SVGDoc.sha(new Uint8Array(await file.arrayBuffer()));
let writing=false;
function refreshTitle(){
  title29.value=labelOf(get());
  document.getElementById('editTitle22').textContent=title29.value;
}
title29.onchange=()=>{
  if(!scope())return;
  get().title=title29.value.trim()||get().t.title;
  refreshTitle();
  record('Zmieniono nazwę projektu');
};
if(navigator.share&&navigator.canShare){
  send29.hidden=false;
  send29.onclick=()=>save(false,true).catch(warn);
}
async function rewrite(d,blob){
  // The user explicitly picked this file and asked to save over it.
  const file=await d.handle.getFile();
  if(file.lastModified!==d.mtime || file.size!==d.size || await digest(file)!==d.digest){
    throw Error('Plik zmienił się na dysku. Pobierz kopię, by zachować obie wersje.');
  }
  const stream=await d.handle.createWritable();
  try {
    await stream.write(blob);
    await stream.close();
  } catch(e) {
    await stream.abort().catch(()=>{});
    throw e;
  }
  const after=await d.handle.getFile();
  d.mtime=after.lastModified;
  d.size=blob.size;
  d.digest=await digest(blob);
  say('Zapisano plik na dysku.');
}
async function snapshot30(){
    const d=draft,z=get(),project=await bundle(),url=urlFor(z);
    if(z.error)throw Error('Popraw parametry projektu przed zapisem.');
    const material=z.t.materials.find(m=>m.id===z.material),offer=z.quote?.offers.find(o=>o.id===z.offer_id);
    const scene=i=>View22.draw(z.t,z.params,material,z.angle,i,false);
    const svg=await SVGDoc23.pack(project,{
      scene:scene(3),scenes:[0,1,2,3].map(scene),steps:['Pomysł','Projekt','Wycena','Realizacja'],
      labels:{template:z.t.title,material:material?.name,offer:offer?.title,
        params:Object.fromEntries(z.t.fields.map(f=>[f.key,f.label+' · '+z.params[f.key]+' '+f.unit]))},
      qr:Share23.qr(url),url,domain:new URL(url).host
    });
    if(d!==draft||!scope())throw Error('Projekt został zmieniony. Spróbuj ponownie.');
    return {d,z,project,svg};
}
async function save(overwrite=false,send=false){
  if(writing)return;
  writing=true;
  const buttons=[$('download'),$('rewrite'),send29];
  for(const b of buttons)b.disabled=true;
  try {
    if(draft.secure && !plainToggle.checked)throw Error('Najpierw zezwól na jawną kopię.');
    const {d,z,project,svg}=await snapshot30();
    if(d!==draft||!scope())return;
    const blob=new Blob([svg],{type:'image/svg+xml;charset=utf-8'});
    const name=z.t.id+'-v'+project.version+'.svgdoc.svg';
    if(send){
      const files=[new File([blob],name,{type:'image/svg+xml'})];
      if(!navigator.canShare({files}))throw Error('Urządzenie nie udostępnia SVG. Pobierz plik i prześlij go jako załącznik.');
      await navigator.share({files,title:project.title});
      say('Przekazano plik do udostępnienia.');
    } else if(overwrite&&d.handle){
      await rewrite(d,blob);
    } else {
      download(blob,name);
      say('Przygotowano wersję '+project.version+' z historią i plikami.');
    }
    window.Stats24?.track('export');
    // Keep edits made during compression and sharing in the active draft.
    if(d===draft&&snapshots(d).length===project.events.length&&d.version===project.version){
      d.base=project;
      d.log=[];
      d.files=[];
      d.imported=true;
      drawLog();
    }
  } finally {
    writing=false;
    for(const b of buttons)b.disabled=false;
  }
}
// Users can pick a signed or sealed project on the home screen and continue in the same panel.
// Keys and password material stay in the shared Secure30 component, never in the journal.
const protection = document.getElementById('guard30');
const portal = document.getElementById('collab30');
const plainToggle = document.getElementById('plain-copy30');
const plainTools = document.getElementById('plain-tools30');
const prepared = Secure30.mount(protection, {
  reader: SVGDoc23.reader,
  exportSVG: async () => {
    if (!scope()) throw Error('Najpierw wybierz projekt lub otwórz plik.');
    const {svg} = await snapshot30();
    return svg;
  },
  importSVG: async raw => {
    // Decrypt and verify first. Never retain a handle that might overwrite an encrypted original.
    await importPlain30(raw, null, null, true);
  }
});
function securityPosition(editing) {
  document.getElementById(editing ? 'guard-edit30' : 'guard-home30').append(protection);
  if (!editing) return;
  plainToggle.checked = false;
  document.getElementById('copy-warning30').hidden = !draft.secure;
  plainTools.hidden = Boolean(draft.secure);
}
plainToggle.onchange = () => {plainTools.hidden = draft.secure && !plainToggle.checked};
portal.href = new URL('/?projects=1',window.WL25.origin).href;
if(new URLSearchParams(location.search).get('shell')!=='android')portal.target='_blank';
async function readFile(file,handle){
  if(file.size>SVGDoc23.MAX_SVG_BYTES)throw Error('Plik SVGDoc przekracza limit 28 MB.');
  const raw=await file.text();
  if (raw.includes('dsllm-signature') || SVGDoc.token(raw).startsWith('SDC1.')){
    if (!prepared?.openFile) throw Error('Wymagana obsługa bezpiecznych plików SVGDoc.');
    if (get()) $('book').open=true;
    protection.scrollIntoView({block:'start'});
    return prepared.openFile(file);
  }
  return importPlain30(raw,file,handle,false);
}

async function importPlain30(raw,file,handle,secure){
  const b=await SVGDoc23.unpack(raw);
  const doc=b.document;
  check(doc);
  const t=swTemplates(window.CATALOG22).find(t=>t.id===doc.template_id);
  const estimate=swEstimate(t,doc.params,doc.material,window.DEFAULT22);
  if(!estimate.offers.some(o=>o.id===doc.offer_id))throw Error('Wskazanej oferty nie ma w tym katalogu.');
  const checksum=handle?await digest(file):null;
  window.Stats24?.track('import');
  opening={...newDraft(),base:b,version:b.version,imported:true,handle,
    secure,mtime:file?.lastModified,size:file?.size,digest:checksum};
  openTemplate(doc.template_id,{...doc,title:b.title},undefined,true);
  $('book').open=true;
  drawLog();
  $('book').scrollIntoView({block:'start'});
  notify('Otworzono kopię lokalną. Historia zamówień jest archiwalna.');
}

 function copyCard(){
  if(!own()||!get())return;
  $('link').open=true;share();$('share').querySelector('[data-share23="copy"]')?.click();
 }
 function share(){
  if(!$('link').open||!get())return;
  const z=get(),b=brand()||{};
  Share23.mount($('share'),{url:urlFor(z),scene:()=>View22.draw(z.t,z.params,z.t.materials.find(m=>m.id===z.material),z.angle,3,false),title:z.t.title,brand:b.name,accent:b.color,notify});
 }
 function plan(){
  planner?.destroy?.();planner=null;$('appointments').replaceChildren();
  if(!$('crews').open||!get())return;
  const c=context();
  planner=Appointments23.mount($('appointments'),{api,notify,project:c.project,headers:c.headers,tenant,demo:!live||!c.project,template:get().t.id,scenario:flow()?.case==='kitchen'?'kitchen':null,onPlan:text=>add('process',{text})});
 }
 function open(){
   const z=get(),{project:p}=context();
   if(opening){draft=opening;opening=null;}
   else if(p){
    if(draft.id!==p.id)draft={...newDraft(),id:p.id,version:p.version};
    if(p.owner)load().catch(warn);
   }else if(draft.id||draft.imported||draft.log.some(e=>e.document&&e.document.template_id!==z.t.id))draft=newDraft();
   const steps=flow()?.steps;
   const titles={survey:'Pomiar',design:'Projekt',stock:'Magazyn',quote:'Wycena',reserve:'Termin',produce:'Produkcja',deliver:'Dostawa',install:'Montaż',close:'Odbiór'};
   $('workflow').hidden=!steps?.length;
   $('workflow').querySelector('ol').replaceChildren(...(steps||[]).map(k=>row('li',titles[k])));
   $('book').hidden=!scope();$('rewrite').hidden=!draft.handle;
   $('crews').hidden=!!p&&!p.fields.includes('status');
   $('link').hidden=!!p&&!p.owner;
   securityPosition(true);refreshTitle();say('');drawLog();share();plan();
 }
 function close(){
   securityPosition(false);planner?.destroy?.();planner=null;
   for(const key of ['appointments','log','share'])$(key).replaceChildren();
   if(draft.id||draft.imported)draft=newDraft();
 }
 async function create(importer,ordinary){
   const b=await bundle(false);
   const result=draft.imported?await importer(b):await ordinary(await entries(true));
   draft.id=result.id;draft.base=null;draft.log=[];draft.files=[];draft.imported=false;draft.version=result.version;
   return result;
 }
 async function entries(initial=false){
   await pending;
   if(!own())return [];
   const log=draft.log.slice();
   const final=log.findLastIndex(e=>e.document);
   if(initial&&final>=0&&JSON.stringify(log[final].document)===JSON.stringify(documentOf(get())))log.splice(final,1);
   return log.map(e=>{
    const f=files(draft).find(a=>a.sha256===e.sha256);
    return f?{kind:e.kind,asset:f}:e.document?{kind:'change',title:e.title,document:e.document,text:e.text||'Zmiana parametrów'}:{kind:e.kind,text:e.text};
   });
 }
 async function saved(result){
   if(!result?.owner||draft.id!==result.id)return;
   const d=draft;d.version=result.version;
   d.log=[];
   d.files=[];await load(d);if(d===draft)plan();
 }
 $('appointments').addEventListener('appointments23:change',()=>load().catch(warn));
 $('book').ontoggle=()=>{if($('book').open){drawLog();load().catch(warn);}};
 $('link').ontoggle=share;$('crews').ontoggle=plan;
 
 $('download').onclick=()=>save().catch(warn);
 $('rewrite').onclick=()=>save(true).catch(warn);
 $('example').onclick=()=>{
  const svg=Uint8Array.from(atob(window.SW23_SAMPLE),v=>v.charCodeAt(0));
  readFile(new File([svg],'Zabudowa-pralki.svgdoc.svg',{type:'image/svg+xml'})).catch(warn);
 };
 $('pick').onclick=async()=>{
  try{
   if(!window.showOpenFilePicker){$('input').click();return;}
   const [handle]=await showOpenFilePicker({types:[{description:'SVGDoc',accept:{'image/svg+xml':['.svg']}}]});
   await readFile(await handle.getFile(),handle);
  }catch(e){if(e.name==='SecurityError')$('input').click();else warn(e);}
 };
 $('input').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)readFile(f).catch(warn);};
 $('attach').onclick=()=>$('files').click();
 $('files').onchange=async e=>{
   const list=[...e.target.files];e.target.value='';
   for(const f of list)try{await enqueue(f);}catch{return;}
   say('Dodano pliki do szkicu.');
 };
 $('noteAdd').onclick=()=>{const t=$('note').value.trim();if(t){add('prompt',{text:t});$('note').value='';}};
 document.getElementById('options22').addEventListener('change',()=>record());
 return {open,close,record,share,copyCard,create,entries,saved,add,enqueue,undoLast,readFile,drawLog,reset(){draft=newDraft();},get id(){return draft.id;}};
}
window.Journal23={mount,urlFor,attachment};
})();

;
/* Private projects. Tokens stay in a fragment or memory and are sent in one
   dedicated request header. Never place them in logs, storage or query strings. */
(() => {
  'use strict';
  const base = '/team/projects';
  const role = {customer:'Właściciel', viewer:'Tylko odczyt', editor:'Redaktor', commenter:'Komentujący',
    payer:'Tylko płatność', designer:'Projektant', contractor:'Wykonawca', factory:'Producent',
    distributor:'Dystrybutor', retailer:'Detalista', courier:'Kurier', boss:'Przełożony',
    accountant:'Księgowość', secretary:'Sekretariat'};
  const field = {title:'Nazwa', template_id:'Szablon', params:'Parametry', material:'Materiał',
    offer_id:'Wariant', amount_minor:'Kwota', status:'Status i płatność', comments:'Wiadomości'};
  const views = {design:['Projekt','title','template_id','params','material'], price:['Oferta','offer_id','amount_minor'],
    order:['Zamówienie','status'], comments:['Dyskusja','comments']};
  const action = {edit:['Edytuj projekt','template_id','params','material'], offer:['Zmień wariant','offer_id'],
    comment:['Dodawaj komentarze','comments'], pay:['Wybierz metodę i zapłać','amount_minor','status']};
  const status = {created:'Przyjęte',paid:'Opłacone',queued:'W kolejce',production:'W produkcji',
    packing:'Pakowanie',shipped:'Wysłane',delivered:'Dostarczone',rated:'Ocenione',
    refunded:'Zwrócono płatność',cancelled:'Anulowane'};
  if(window.WL25?.process==='service')Object.assign(status,{queued:'W kolejce',production:'W serwisie',packing:'Kontrola jakości',shipped:'Gotowe do odbioru',delivered:'Odebrane'});
  const payments = {transfer:'Przelew', card:'Karta', blik:'BLIK'};
  const offers = {economy:'Oszczędny', express:'Ekspresowy', premium:'Rozszerzony'};
  const escape = value => String(value ?? '').replace(/[&<>"']/g, ch =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
  const amount = value => new Intl.NumberFormat('pl-PL',{style:'currency',currency:'PLN'}).format(value / 100);
  const date = value => new Date(value).toLocaleString('pl-PL',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
  const selectedShare = () => /^#share=([a-f0-9-]{36})\.([\w-]{43})$/.exec(location.hash);
  const button = (key, text, cls='', attrs='') =>
    `<button type="button" class="${cls}" data-team="${key}" ${attrs}>${escape(text)}</button>`;
  const option = (k, label, chosen) =>
    `<option value="${escape(k)}"${chosen === k ? ' selected' : ''}>${escape(label)}</option>`;
  const checkbox = (name,k,title,checked=true) =>
    `<label class="tm-check"><input type="checkbox" name="${name}" value="${escape(k)}" ${checked?'checked':''}>${escape(title)}</label>`;
  const fullDesign = p => !!(p?.document?.template_id && p.document.params && p.document.material);
  const editorShowsOffers = p => fullDesign(p) && p.fields.includes('amount_minor') && p.fields.includes('offer_id') && !p.order;
  const name = p => p.title ?? 'Projekt ' + p.id.slice(0,8);

  function mount(el,{api,notify,read,load,user,tenant,demo,journal,onState=()=>{}}) {
    el.classList.add('tm22');
    let active = null, collection = null, access = {}, offset = 0, pending = false, disposed = false;
    let visits = null, generation = 0, conflict = false, failure = '', freshLink = null;
    const find = sel => el.querySelector(sel);
    const can = a => !!active?.permissions.includes(a);
    const state = () => {
      const shared = active ? !active.owner : !!selectedShare();
      return {current:!!active, shared, title:active?.title, editable:active ? can('edit') : !shared,
        offerEditable:active ? can('offer') : !shared};
    };
    const locked = {editable:false,offerEditable:false,showPrice:false};
    const path = (ext='') => base + '/' + active.id + ext;
    function leaveHash() {
      if (selectedShare()) history.replaceState(null,'',location.pathname + location.search);
    }
    function reset() {
      generation++;
      leaveHash();
      active = null; access = {}; conflict = false; freshLink = null; failure = '';
      render(); onState(state());
    }
    async function request(url,method='GET',body,headers=access) {
      const local = generation;
      const response = await api(url,{method,headers,body});
      if (disposed || generation !== local) throw new DOMException('Przerwano','AbortError');
      return response;
    }
    async function task(work, polling=false) {
      if (disposed || pending || demo) return;
      pending = true;
      const local = generation;
      try {
        return await work();
      } catch (error) {
        if (error.name === 'AbortError' || disposed || local !== generation) return;
        const denied = [401,403,404].includes(error.status);
        if (denied && (polling || !active || state().shared || error.status === 401)) {
          active = null; access = {}; freshLink = null;
          collection = null;
          failure = error.message;
          render(); onState(state()); await load(null,locked);
          if (user && error.status !== 401 && !selectedShare()) {
            try { await list(); render(); } catch { /* Remain closed without cached invitations. */ }
          }
        }
        if (!polling) notify(error.message || 'Nie udało się połączyć z serwerem.');
      } finally {
        pending = false;
      }
    }
    async function list() {
      if (user && !demo) collection = await request(base + '?offset=' + offset,'GET',undefined,{});
    }
    async function apply(data, reload=true) {
      active=data; conflict=false; failure='';
      render(); onState(state());
      if (reload) {
        if (fullDesign(data)) await load({...data.document,title:data.title},
          {...state(),showPrice:editorShowsOffers(data),allowedOffers:data.offers?.map(o=>o.id)});
        else await load(null,locked);
      }
    }
    async function open(id,headers={}) {
      const result = await request(base+'/'+id,'GET',undefined,headers);
      freshLink = null;
      access = headers;
      if (!headers['X-Project-Link']) leaveHash();
      await apply(result);
    }
    async function initialize() {
      const hash=selectedShare();
      if (hash) {
        await open(hash[1],{'X-Project-Link':hash[2]});
        return;
      }
      await list(); render(); onState(state());
    }
    function refresh() {
      return task(async () => {
        if (!active) return initialize();
        if (active.owner) await list();
        await apply(await request(path()));
      });
    }
    async function createProject() {
      if (!user || state().shared) return notify('Zaloguj się, aby utworzyć własny projekt.');
      const doc=await read();
      if (!doc) return notify('Najpierw wybierz szablon i uzupełnij projekt.');
      const {template_id,params,material,offer_id} = doc;
      const title=doc.title || 'Mój projekt';
      const ordinary=(entries=[])=>request(base,'POST',{title,entries,document:{template_id,params,material,offer_id}},{});
      const result=journal ? await journal.create(body=>request(base+'/import','POST',body,{}),ordinary) : await ordinary();
      access={}; offset=0; freshLink=null;
      await apply(result,false);
      if(journal&&result.owner){
        try{await journal.saved(result);window.Stats24?.track('save');}catch(error){await list();render();throw Error('Zapisano projekt. Nie udało się potwierdzić całej historii. '+error.message);}
      }
      await list(); render(); notify('Projekt zapisany na Twoim koncie.');
      return result;
    }
    async function saveProject() {
      if (!active) return createProject();
      if (conflict) return notify('Pobierz nowszą wersję projektu przed zapisem.');
      if (!can('edit') && !can('offer')) return notify('Masz dostęp tylko do odczytu.');
      const doc=fullDesign(active) ? await read() : null;
      const update={version:active.version, document:{}};
      if (can('edit')) {
        if (!doc) return notify('Otwórz projekt przed zapisem.');
        const {template_id,params,material}=doc;
        Object.assign(update.document,{template_id,params,material});
        if (active.fields.includes('title')) update.title = find('[name=projectTitle]')?.value || active.title;
      }
      if (can('offer')) update.document.offer_id = find('[name=variant]')?.value || doc?.offer_id;
      if(active.owner&&journal){
        const entries=await journal.entries();
        if(entries.length)update.entries=entries;
      }
      const result=await request(path(),'PUT',update);
      await apply(result,false);
      if(journal&&result.owner){
        try{await journal.saved(result);window.Stats24?.track('save');}catch(error){await list();render();throw Error('Zapisano projekt. Nie udało się potwierdzić całej historii. '+error.message);}
      }
      if (active.owner) {await list(); render();}
      notify('Zapisano wersję '+result.version+'.');
      return result;
    }
    function projectList() {
      if (!collection || state().shared) return '';
      const {quota:q,items,invited,limit}=collection;
      const entry = p => button('open',name(p)+(p.role ? ' · '+role[p.role] : ' · v'+p.version),
        p.id===active?.id?'tm-selected':'',`data-id="${escape(p.id)}" data-invite="${escape(p.invite)}"`);
      const hasNext = offset+limit<q.used || invited.length===limit;
      return `<div class="tm-line"><strong>Zapisane projekty</strong><span class="tm-badge">${q.used} z ${q.limit} miejsc</span></div>
        <p>Każde nowe zamówienie odblokuje 3 miejsca. Pozostało ${q.remaining}.</p>
        <div class="tm-actions">${items.map(entry).join('')}</div>
        ${invited.length?`<h4>Udostępnione mi</h4><div class="tm-actions">${invited.map(entry).join('')}</div>`:''}
        ${offset || hasNext ? `<div class="tm-actions">${offset?button('back','Poprzednie'):''}${hasNext?button('more','Następne'):''}</div>`:''}
        <div class="tm-actions">${!active && collection.can_create && q.remaining ? button('create','Zapisz jako nowy projekt','tm-main'):''}
        ${button('list','Odśwież listę')}</div>`;
    }
    function details(p) {
      let html='';
      if (can('edit') && p.fields.includes('title')) {
        html += `<label>Nazwa projektu<input type="text" name="projectTitle" value="${escape(p.title)}" maxlength="100"></label>`;
      }
      if (!fullDesign(p)) {
        const rows=Object.entries(p.document || {}).filter(([k])=>k!=='offer_id').map(([k,v])=>
          `<dt>${field[k]}</dt><dd>${escape(typeof v==='object' ? Object.entries(v).map(([key,val])=>key+' = '+val).join(' · ') : v)}</dd>`);
        if (rows.length) html += '<dl>'+rows.join('')+'</dl>';
      }
      if (can('offer') && !editorShowsOffers(p)) {
        html+=`<label>Wybierz wariant<select name="variant">${p.offers.map(o=>
          option(o.id,(offers[o.id] || o.id)+(o.amount_minor?' · '+amount(o.amount_minor):''),p.document.offer_id)).join('')}</select></label>`;
      } else if (p.document?.offer_id) {
        html+=`<p>Wybrany wariant · ${escape(offers[p.document.offer_id] || p.document.offer_id)}</p>`;
      }
      if (can('edit') || can('offer')) html+=button('save','Zapisz zmiany');
      if (p.amount_minor) html+=`<div class="tm-line"><span>${p.order?'Kwota zamówienia':'Zapisana wycena'}</span><strong>${amount(p.amount_minor)}</strong></div>`;
      if (can('submit')) html+=`<details><summary>Zamów projekt</summary><p>Firma otrzyma zapisaną wersję ${p.version}. Po zamówieniu jej edycja będzie zablokowana. Nadal możesz komentować i zapraszać inne osoby.</p>
        ${button('submit','Potwierdzam zamówienie · '+amount(p.amount_minor),'tm-main')}</details>`;
      if (p.order) {
        html+=`<p>Zamówienie · <strong>${escape(status[p.order.status] || p.order.status)}</strong>
          ${p.order.method ? ' · '+escape(payments[p.order.method]) : ''}</p>`;
        if (p.owner && !['refunded','cancelled'].includes(p.order.status)) {
          const order=p.order, stages=window.WL25?.process==='service'&&!order.product?['Opłata','Serwis','Odbiór','Ocena']:order.product?['Opłata','Pakowanie','Dostawa','Ocena']:['Opłata','Produkcja','Dostawa','Ocena'];
          const pos = ({created:0, paid:1, queued:1, production:1, packing:order.product?1:2, shipped:2, delivered:3, rated:4})[order.status];
          html+='<ol class="tm-flow">'+stages.map((s,i)=>'<li class="'+(i<pos?'done':i===pos?'active':'')+'">'+s+'</li>').join('')+'</ol>';
          if (order.eta) {
            const hours=Math.ceil((Date.parse(order.eta)-Date.now())/3600000);
            html+='<p>'+(hours>0?'Szacowany czas do zakończenia · '+hours+' godz.':'Czekamy na aktualizację terminu.')+'</p>';
          }
          if (order.status==='delivered') html+='<p>Jak oceniasz realizację?</p><div class="tm-actions">'+[1,2,3,4,5].map(n=>button('rate',n+' ★','', 'data-id="'+n+'"')).join('')+'</div>';
          if (order.rating) html+='<p>Twoja ocena · '+order.rating+'/5</p>';
        }
        if (can('pay')) html+=`<label>Metoda testowa<select name="method">${Object.entries(payments).map(([k,v])=>option(k,v)).join('')}</select></label>
          <p>Symulacja bez obciążenia konta.</p>${button('pay','Symuluj płatność · '+amount(p.amount_minor),'tm-main')}`;
        else if (!p.order.demo && p.order.payment==='pending') html+='<p>Bramka płatności jest wyłączona.</p>';
      } else if (!p.owner && p.fields.includes('status')) html+='<p>Właściciel nie złożył jeszcze zamówienia.</p>';
      return html;
    }
    function thread(p) {
      if (!p.comments) return '';
      return `<div class="tm-thread"><h4>Dyskusja</h4>
        ${p.comments.map(c=>`<article><small>${escape(role[c.author])} · ${date(c.at)}</small><p>${escape(c.text)}</p></article>`).join('') || '<p>Brak komentarzy.</p>'}
        </div>`;
    }
    function controls(preset) {
      let html = '';
      for (const [k,[label,...fields]] of Object.entries(views)) {
        if (!preset.views.includes(k)) continue;
        html += `<div class="tm-scope">${checkbox('views',k,label)}<div>
          ${fields.filter(f=>preset.fields.includes(f)).map(f=>checkbox('fields',f,field[f])).join('')}</div></div>`;
      }
      if (preset.permissions.length) {
        html += '<h4>Dozwolone zmiany</h4>'+preset.permissions.map(a=>checkbox('permissions',a,action[a][0],
          !(a==='comment' && preset.permissions.includes('pay')))).join('');
      }
      return html;
    }
    function sharePanel(p) {
      if (!can('share')) return '';
      const choices=Object.keys(role).filter(k=>p.presets[k]?.views.length);
      const form=choices.length ? `<details class="tm-invite"><summary>Udostępnij projekt</summary>
        <form data-form="share">
          <label>Odbiorca<input type="email" name="email" maxlength="254" placeholder="E-mail lub puste pole dla linku"></label>
          <p>Po wpisaniu e-maila zaproszenie pojawi się na koncie z potwierdzonym adresem. Wiadomości nie wysyłamy. Pusty adres daje dostęp każdemu, kto ma link.</p>
          <div class="tm-pair"><label>Rola<select name="role">${choices.map(r=>option(r,role[r])).join('')}</select></label>
            <label>Ważność w dniach<input type="number" name="days" min="1" max="90" value="7" required></label></div>
          <h4>Widoki i pola</h4><div class="tm-grants">${controls(p.presets[choices[0]])}</div>
          <button type="submit" class="tm-main">Utwórz zaproszenie</button>
        </form></details>` : '';
      const copy=freshLink ? `<div class="tm-link"><label>Skopiuj teraz. Link wyświetlamy tylko raz.
        <input type="text" name="url" readonly value="${escape(freshLink.url)}"></label>${button('copy','Kopiuj link')}</div>` : '';
      return form + copy + (p.shares.length ? '<h4>Aktywne zaproszenia</h4>' + p.shares.map(s=>
        `<div class="tm-line"><div><strong>${escape(s.email||'Link')} · ${escape(role[s.role])}</strong>
          <p>${s.fields.map(k=>field[k]).join(', ')} · ${s.permissions.map(k=>action[k][0]).join(', ') || 'Odczyt'}</p>
          <small>Do ${date(s.expires*1000)}</small></div>${button('revoke','Cofnij','',`data-id="${s.id}"`)}</div>`).join('') : '');
    }
    function render() {
      visits?.destroy();visits=null;
      if (demo) {el.replaceChildren(); return;}
      let html=projectList();
      const p=active;
      if (failure) html+=`<p role="alert">${escape(failure)}</p>`;
      if (p) html+=`<div class="tm-card"><div class="tm-line"><strong>${escape(name(p))}</strong>
          <span class="tm-badge">${escape(role[p.role])} · v${p.version}</span></div>
        <div class="tm-conflict" role="status"></div>
        <div class="tm-body"><section>${details(p)}</section>
        <section>${thread(p)}${can('comment')?`<form data-form="comment"><label>Nowy komentarz<textarea name="text" rows="2" required maxlength="1200"></textarea></label>
          <button type="submit">Dodaj komentarz</button></form>`:''}${sharePanel(p)}</section></div><div class="tm-actions">${button('reload','Pobierz wersję z serwera')}${button('close','Zamknij projekt')}</div></div>`;
      else if (selectedShare() && failure) html+=button('close','Zamknij zaproszenie');
      else if (!user && !failure) html+='<p>Zaloguj się, aby zachować projekt i zaprosić inne osoby.</p>';
      el.innerHTML=html;
      if(p&&!fullDesign(p)&&p.fields.includes('status')&&window.Appointments23){
        const pane=document.createElement('div');find('.tm-card').append(pane);
        visits=Appointments23.mount(pane,{api,notify,project:p,headers:access,tenant,demo});
      }
      if(freshLink&&find('.tm-link')&&window.Share23){
        const more=document.createElement('details'),summary=document.createElement('summary'),box=document.createElement('div');
        summary.textContent='Zaproszenie z kodem QR';more.append(summary,box);find('.tm-link').append(more);
        more.ontoggle=()=>{if(more.open&&freshLink)Share23.mount(box,{url:freshLink.url,privateLink:true,hideLink:true,title:'Prywatne zaproszenie',brand:document.getElementById('brand22').textContent,notify});};
      }
    }
    function restrict(form) {
      for (const row of form.querySelectorAll('.tm-scope')) {
        const enabled=row.querySelector('[name=views]').checked;
        for (const input of row.querySelectorAll('[name=fields]')) input.disabled=!enabled;
      }
      const fields=new FormData(form).getAll('fields');
      for (const input of form.querySelectorAll('[name=permissions]')) {
        input.disabled=action[input.value].slice(1).some(f=>!fields.includes(f));
      }
    }
    function changed(e) {
      const form=e.target.closest('form[data-form=share]');
      if (!form) return;
      if (e.target.name==='role') form.querySelector('.tm-grants').innerHTML=controls(active.presets[e.target.value]);
      restrict(form);
    }
    function showConflict() {
      conflict=true;
      const warning=find('.tm-conflict');
      if (warning) warning.innerHTML='Inna osoba zapisała nową wersję. Pobranie jej zastąpi Twoje niezapisane zmiany. '+button('reload','Pobierz nowszą wersję');
    }
    async function reconcile(data) {
      if (data.unchanged) return;
      const changePolicy = ['fields','views','permissions'].some(k=>String(active[k])!==String(data[k]));
      if (changePolicy) return apply(data);
      if (data.version !== active.version) return showConflict();
      // Preserve unfinished forms and the editor on a comment-only refresh.
      const unchanged = p => JSON.stringify({...p,cursor:null,comments:null});
      if (unchanged(data)===unchanged(active)) {
        active=data;
        const old=find('.tm-thread');
        if (old) old.outerHTML=thread(active);
        return;
      }
      await apply(data,false);
    }
    function submitted(e) {
      const form=e.target;
      e.preventDefault();
      task(async () => {
        if (form.dataset.form==='comment') {
          const message=form.elements.text.value.trim();
          if (!message) return notify('Wpisz komentarz.');
          const data=await request(path('/comments'),'POST',{text:message});
          form.reset();
          if (data.version !== active.version) {
            active.comments=data.comments;
            find('.tm-thread').outerHTML=thread(data);
          }
          await reconcile(data);
          return;
        }
        if (form.dataset.form!=='share') return;
        restrict(form);
        const input=new FormData(form);
        const grant={role:input.get('role'),days:Number(input.get('days')),email:input.get('email').trim() || null};
        for (const key of ['views','fields','permissions']) grant[key]=input.getAll(key);
        if (!grant.fields.length) return notify('Wybierz przynajmniej jedno pole do udostępnienia.');
        const {token,...meta}=await request(path('/shares'),'POST',grant);
        const url=new URL(window.WL25_URL||('/s/'+encodeURIComponent(tenant)+'/'),location.origin);
        url.hash='share='+active.id+'.'+token;
        freshLink={id:meta.id,url:url.href};
        active.shares.unshift(meta);
        render();
        find('[name=url]')?.focus(); find('[name=url]')?.select();
        notify(grant.email?'Zaproszenie dostępne na koncie odbiorcy.':'Link jest gotowy do skopiowania.');
      });
    }
    async function click(e) {
      const btn=e.target.closest('button[data-team]');
      if (!btn) return;
      const {team,id,invite}=btn.dataset;
      if (team==='copy') {
        const input=find('[name=url]');
        input.focus(); input.select();
        try {
          await navigator.clipboard.writeText(input.value);
          notify('Link skopiowany.');
        } catch { notify('Skopiuj zaznaczony link ręcznie.'); }
        return;
      }
      return task(async () => {
        switch (team) {
          case 'create': return createProject();
          case 'save': return saveProject();
          case 'open': return open(id,invite ? {'X-Project-Invite':invite} : {});
          case 'close':
            reset();
            await load(null,{...state(),showPrice:true});
            await list(); render();
            break;
          case 'reload': return apply(await request(path()));
          case 'list': offset=0; await list(); render(); break;
          case 'back': case 'more':
            offset=Math.max(0,offset+(team==='back'?-1:1)*collection.limit);
            await list(); render();
            break;
          case 'revoke':
            await request(path('/shares/'+id),'DELETE');
            if (freshLink?.id===id) freshLink=null;
            active.shares=active.shares.filter(s=>s.id!==id);
            render(); notify('Wycofano zaproszenie.');
            break;
          case 'rate': {
            const data=await request(path('/rate'),'POST',{version:active.order.version,rating:Number(id)});
            await apply(data,false);notify('Dziękujemy za ocenę.');break;
          }
          case 'submit': case 'pay': {
            if (conflict) return notify('Pobierz nowszą wersję przed zatwierdzeniem.');
            const body={version:active.version,expected_minor:active.amount_minor};
            if (team==='pay') body.method=find('[name=method]').value;
            const data=await request(path('/'+team),'POST',body);
            await apply(data);
            if (active.owner) {await list(); render();}
            notify(team==='pay'?'Zarejestrowano płatność testową.':'Przyjęto zamówienie. Odblokowano trzy miejsca.');
            break;
          }
        }
      });
    }
    function poll() {
      if (active && !document.hidden) task(async () => {
        const result=await request(path('?cursor='+active.cursor));
        await reconcile(result);
      },true);
    }
    function changedLink() {
      if (!selectedShare() && !access['X-Project-Link']) return;
      // Changing the fragment in the same tab must not keep an older capability.
      location.reload();
    }
    const timer=demo ? null : setInterval(poll,7000);
    el.addEventListener('change',changed);
    el.addEventListener('submit',submitted);
    el.addEventListener('click',click);
    window.addEventListener('hashchange',changedLink);
    document.addEventListener('visibilitychange',poll);
    render(); onState(state());
    const ready=refresh();
    return {ready,state,reset,refresh,open:id=>open(id),context:()=>({project:active,headers:{...access}}),save:()=>task(saveProject),create:()=>task(createProject),
      destroy() {
        visits?.destroy();disposed=true; generation++; clearInterval(timer);
        el.removeEventListener('change',changed);
        el.removeEventListener('submit',submitted);
        el.removeEventListener('click',click);
        window.removeEventListener('hashchange',changedLink);
        document.removeEventListener('visibilitychange',poll);
        el.replaceChildren();
      }};
  }
  window.Team22={mount};
})();

;
/* A page can contribute at most one count per step and deployment revision.
   The report, demo fixture and collector never share an event queue. */
(() => {
  'use strict';
  const client = {
    visit:'Wejścia', edit:'Kreator', quote:'Wyceny', search:'Wyszukiwanie', save:'Zapis',
    share:'Udostępnienie', import:'Import', export:'Eksport', offer:'Zapytanie ofertowe',
    bid:'Złożenie oferty', accept:'Wybór oferty', paid:'Płatność', partner:'Zapytanie partnerskie',
    error:'Błąd wyceny'
  };
  const editor = {admin:'Otwarcie studia',form:'Formularz',integration:'Konfiguracja procesu',publish:'Publikacja'};
  const codes = Object.keys({...client, ...editor});
  const localKey = 'application24.stats.days';
  const storageDay = () => new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Warsaw'}).format(new Date());
  const shift = (day,n) => new Date(Date.parse(day+'T12:00Z')+n*86400000).toISOString().slice(0,10);
  const dateLabel = day => day.split('-').reverse().join('.');
  const number = n => n == null ? '—' : n.toLocaleString('pl-PL');
  const decimal = n => n.toLocaleString('pl-PL',{minimumFractionDigits:1,maximumFractionDigits:1});
  const pct = (n,d) => d ? decimal(100*n/d)+'%' : '—';
  const make = (name,text,cls) => {
    const node = document.createElement(name);
    if (text != null) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  const button = (label,fn,cls) => {
    const b = make('button',label,cls);
    b.type='button';
    b.onclick=fn;
    return b;
  };
  const empty = () => Object.fromEntries(codes.map(key=>[key,0]));
  const valid = n => Number.isInteger(n) && n>=1 && n<=2147483647;
  let volatile=false, memory=[];
  function localRows() {
    let values=memory;
    if (!volatile) {
      try { values=JSON.parse(localStorage.getItem(localKey)||'[]'); }
      catch { volatile=true; }
    }
    if (!Array.isArray(values)) values=[];
    const end=storageDay(), first=shift(end,-179);
    return values.filter(row=>valid(row?.revision)&&/^\d{4}-\d\d-\d\d$/.test(row.day)&&
      first<=row.day && row.day<=end).map(row=>({
        day:row.day, revision:row.revision,
        counts:Object.fromEntries(codes.map(key=>[key,valid(row.counts?.[key])?Math.min(row.counts[key],100000):0]))
      }));
  }
  function localIncrement(revision,event) {
    const rows=localRows(), day=storageDay();
    let row=rows.find(item=>item.day===day && item.revision===revision);
    if (!row) {
      row={day,revision,counts:empty()};
      rows.push(row);
    }
    row.counts[event]=Math.min(100000,row.counts[event]+1);
    if (!volatile) {
      try { localStorage.setItem(localKey,JSON.stringify(rows)); }
      catch { volatile=true; }
    }
    if (volatile) memory=rows;
  }

  let record = () => Promise.resolve(false);
  function consent(el,{live,tenant,revision,admin=false,partner=false}) {
    record=()=>Promise.resolve(false);
    if (!el) return;
    const label=make('label'), box=make('input'), note=make('small');
    box.type='checkbox';
    box.autocomplete='off';
    box.checked=false;
    label.append(box,make('span','Zgadzam się na anonimowe statystyki tej strony'));
    const info=live?'Liczniki trafiają do serwera tej firmy.':'Liczniki pozostają w tej przeglądarce.';
    const what=partner?'Wyłącznie wysłanie zapytania partnerskiego.':admin?'Otwarcie studia, formularz, proces i publikacja.':'Wejście, wyszukiwanie, edycja, wycena, pliki, zapis, udostępnienie, oferty i płatność.';
    note.textContent=what+' '+info+' Bez treści, kwot i identyfikatora osoby. Odznacz, aby zakończyć pomiar.';
    const state=make('small');
    state.setAttribute('role','status');
    el.classList.add('s24-consent');
    el.replaceChildren(label,note,state);
    const sent=new Set();
    let chain=Promise.resolve(), generation=0, pending;
    const start=admin?'admin':'visit';
    record=key=>{
      if (!box.checked || partner!==(key==='partner') || !Object.hasOwn(admin?editor:client,key)) return Promise.resolve(false);
      const rev=typeof revision==='function' ? revision() : revision;
      if (!valid(rev)) return Promise.resolve(false);
      const prefix=storageDay()+'/'+rev+'/';
      const epoch=generation;
      chain=chain.then(async()=>{
        if (epoch!==generation||!box.checked||sent.has(prefix+key)) return false;
        if (!admin&&!partner&&key!=='visit'&&!sent.has(prefix+(key==='quote'?'edit':'visit'))) return false;
        try {
          if (live) {
            pending=new AbortController();
            const r=await fetch('/api/v1/stats/events',{
              method:'POST',credentials:admin?'same-origin':'omit',mode:'same-origin',redirect:'error',
              referrerPolicy:'no-referrer',cache:'no-store',signal:pending.signal,
              headers:{'X-SW21':'1','X-Tenant':tenant,'Content-Type':'application/json'},
              body:JSON.stringify({consent:true,revision:rev,event:key})
            });
            if (!r.ok) throw Error();
          } else {
            localIncrement(rev,key);
            if (volatile) state.textContent='Pamięć przeglądarki jest zablokowana. Pomiary znikną po zamknięciu strony.';
          }
          sent.add(prefix+key);
          return true;
        } catch {
          if (epoch===generation) state.textContent='Pominięto pomiar. Możesz nadal korzystać ze strony.';
          return false;
        } finally { pending=null; }
      });
      return chain;
    };
    box.onchange=()=>{
      generation++;
      pending?.abort();
      state.textContent='';
      if (box.checked&&!partner) record(start);
    };
  }

  // The static build deliberately keeps synthetic counts separate from local counters.
  function fixture(days,end) {
    return Array.from({length:days},(_,i)=>{
      const day=shift(end,i-days+1), age=Math.round((Date.parse(storageDay())-Date.parse(day))/86400000);
      const b=age<14;
      const visit=40+(age*7)%29, edit=Math.floor(visit*(b ? .59 : .49)), quote=Math.floor(edit*(b ? .79 : .69));
      return {day,revision:b?2:1,counts:{
        ...empty(),visit,edit,quote,search:17,save:Math.ceil(.4*quote),share:3,import:2,export:4,
        offer:3,bid:2,accept:1,paid:1,partner:1,error:age%3,admin:1,form:1,integration:age%2,publish:age===14?1:0
      }};
    });
  }
  function localReport(sample,days,end,profile) {
    const start=shift(end,1-days), active=sample?2:profile.revision;
    const daily=sample?fixture(days,end):localRows().filter(row=>start<=row.day&&row.day<=end);
    const byRevision=new Map([[active,empty()]]);
    for (const {revision,counts} of daily) {
      if (!byRevision.has(revision)) byRevision.set(revision,empty());
      for (const key of codes) byRevision.get(revision)[key]+=counts[key];
    }
    const current=byRevision.get(active);
    const suggestions=[];
    const {visit,edit,quote}=current;
    if (visit>=30) {
      const first=visit-edit>=edit-quote;
      const visible=profile.roles?.customer?.views;
      if ((!visible||['catalog','editor','quotes'].every(v=>visible.includes(v))) &&
          (first ? 4*(visit-edit)>=visit : edit&&4*(edit-quote)>=edit)) {
        const tagline=first?'Wybierz gotowy wzór lub opisz swój projekt. Otwórz kreator, aby sprawdzić wycenę.':
                            'Zacznij od gotowego wzoru. Sprawdź ustawienia i wynik wyceny przed zapisaniem projektu.';
        if (profile.brand.tagline!==tagline) suggestions.push({
          goal:first?'Więcej otwarć kreatora':'Więcej udanych wycen',
          reason:first?'W '+(visit-edit)+' z '+visit+' wejść nie odnotowano otwarcia kreatora.':
                       'W '+(edit-quote)+' z '+edit+' otwarć zabrakło udanej wyceny.',
          patch:{brand:{tagline}}
        });
      }
      const exchange=profile.workflow?.exchange;
      if (!sample && exchange && current.export*5>=visit && !exchange.includes('pdf')) {
        suggestions.push({goal:'Sprawdź wymianę dokumentów PDF',reason:'Eksport w '+current.export+' z '+visit+' wejść.',
          patch:{workflow:{exchange:[...exchange,'pdf']}}});
      }
    }
    const adoption=sample?{
      runtime_revision:2,connector:'excel',exchange:['svgdoc','xlsx'],stock_rows:84,sources:5,synced:4,
      failures:1,projects:87,ordered:31,links:8,requests:61,partner_paid:20,tenders:18,bids:47,held:10,released:8,refunds:1
    }:null;
    const variants=Array.from(byRevision,([revision,counts])=>({
       revision,counts,percent_of_visits:Object.fromEntries(['edit','quote','save','paid'].map(k=>
         [k,counts.visit?Number((100*counts[k]/counts.visit).toFixed(3)):null]))
    })).sort((a,b)=>b.revision-a.revision);
    return {start,through:end,active,daily,variants,minimum:30,suggestions,adoption};
  }

  function metric(parent,title,n,sub) {
    const box=make('div',null,'s24-kpi');
    box.append(make('small',title),make('strong',n),make('small',sub));
    parent.append(box);
  }
  function pairs(parent,rows) {
    const dl=make('dl',null,'s24-pairs');
    for (const [k,v] of rows) dl.append(make('dt',k),make('dd',v));
    parent.append(dl);
  }
  function rollout(parent,data) {
    const a=data.adoption;
    if (!a) {
      parent.append(make('p','Stan wdrożenia i liczniki zamówień wymagają połączenia z panelem firmy.'));
      return;
    }
    const el=make('details',null,'s24-details');
    const connector=({excel:'Excel / CSV',sqlite:'SQLite',folder:'Katalog plików',api:'API'})[a.connector];
    el.append(make('summary','Wdrożenie i integracje firmy'));
    el.append(make('p','Bieżący stan całej firmy, niezależny od okresu i zgód. Wartości obejmują też aktywne symulatory w trybie demo.'));
    pairs(el,[
      ['Profil firmy','r'+data.active],['Wydanie lokalne',a.runtime_revision?'r'+a.runtime_revision:'Brak'],
      ['Proces',connector||'Brak'],['Formaty',a.exchange.join(', ').toUpperCase()||'—'],
      ['Pozycje magazynu',number(a.stock_rows)],
      ['Po synchronizacji / włączone',number(a.synced)+' / '+number(a.sources)],
      ['Źródła z błędem',number(a.failures)],
      ['Projekty ze zleceniem / wszystkie',number(a.ordered)+' / '+number(a.projects)],
      ['Aktywne linki partnerskie',number(a.links)],
      ['Opłacone / zapytania partnerów',number(a.partner_paid)+' / '+number(a.requests)],
      ['Oferty / postępowania',number(a.bids)+' / '+number(a.tenders)],
      ['Blokady / wypłaty / zwroty',number(a.held)+' / '+number(a.released)+' / '+number(a.refunds)]
    ]);
    const next=[];
    if (!connector) next.push('Ustal proces firmy i wykonaj próbę wymiany.');
    if (a.runtime_revision!==data.active) next.push('Porównaj lokalne wydanie z profilem firmy.');
    if (a.failures) next.push('Sprawdź błędy synchronizacji w panelu źródeł.');
    if (!a.stock_rows) next.push('Sprawdź próbkę magazynu przed pierwszą wyceną.');
    if (next.length) el.append(make('p',next.join(' '),'s24-warn'));
    parent.append(el);
  }
  function trend(parent,rows,data,title) {
    const details=make('details',null,'s24-details');
    details.append(make('summary','Wyniki dzienne · czas warszawski'));
    const chart=make('div',null,'s24-chart');
    const table=make('table'),head=table.createTHead().insertRow();
    for (const t of ['Data','Wejścia','Kreator','Wyceny']) head.append(make('th',t));
    const max=Math.max(1,...rows.map(x=>x.counts.visit||0));
    const measured=rows.filter(x=>x.counts.visit);
    const first=measured.at(0)?.day,last=measured.at(-1)?.day;
    const body=table.createTBody(),byDay=new Map(rows.map(row=>[row.day,row.counts]));
    for (let day=data.start;day<=data.through;day=shift(day,1)) {
      const {visit=0,edit=0,quote=0}=byDay.get(day)||{};
      const bar=make('span');
      bar.style.height=(100*visit/max)+'%';
      const fill=make('i');
      fill.style.height=(visit?100*quote/visit:0)+'%';
      bar.title=day+' · '+quote+' wycen / '+visit+' wejść';
      bar.append(fill);
      if (first<=day && day<=last) chart.append(bar);
      const row=body.insertRow();
      for (const t of [day.slice(5).split('-').reverse().join('.'),visit,edit,quote]) row.insertCell().textContent=t;
    }
    chart.setAttribute('aria-hidden','true');
    const scroller=make('div',null,'s24-list');
    scroller.tabIndex=0;
    scroller.append(table);
    details.append(scroller);
    if (measured.length>1) {
      const axis=make('div',null,'s24-axis');
      axis.append(make('small',dateLabel(first)),make('small',dateLabel(last)));
      parent.append(make('h3','Ruch dzienny · '+title),chart,axis,
        make('small','Jasny słupek oznacza wejścia, ciemny pokazuje wyceny.'));
    }
    parent.append(details);
  }

  function experiments(parent,data,ctx,sample) {
    const card=make('div',null,'s24-idea');
    const {counts}=data.variants.find(v=>v.revision===data.active);
    card.append(make('h3','Propozycje zmian DSL'));
    if (counts.visit<data.minimum) {
      card.append(make('p','Próg podpowiedzi to '+data.minimum+' wejść na bieżącą wersję. Brakuje '+(data.minimum-counts.visit)+'.'));
    } else if (!data.suggestions.length) card.append(make('p','Nie wykryto podstaw do zmiany opisu ani wymiany plików.'));
    else {
      card.append(make('p','Hipoteza do sprawdzenia. Po zatwierdzeniu porównaj wynik nowej wersji z obecną.'));
      for (const item of data.suggestions) {
        const flow=!!item.patch.workflow;
        const path=flow?'workflow.exchange':'brand.tagline';
        const value=flow?item.patch.workflow.exchange:item.patch.brand.tagline;
        const read=p=>flow?p.workflow?.exchange:p.brand.tagline;
        const current=read(ctx.draft());
        const review=make('details');
        review.append(make('summary','Zobacz zmianę · '+path),
          make('p','W szkicu'),make('code',JSON.stringify(current)||'—'),
          make('p','Proponowana zmiana'),make('pre',JSON.stringify(item.patch,null,2)));
        const apply=button('Dodaj do szkicu',()=>{
          try {
            const draft=structuredClone(ctx.draft());
            if ((!sample && draft.revision!==data.active) || JSON.stringify(read(draft))!==JSON.stringify(current))
              throw Error('Szkic się zmienił. Odśwież raport i sprawdź różnice.');
            if (flow) {
              if (!Array.isArray(current)||current.includes('pdf')||JSON.stringify([...current,'pdf'])!==JSON.stringify(value))
                throw Error('Proces w szkicu różni się od wersji raportu.');
              draft.workflow.exchange=[...value];
            } else draft.brand.tagline=value;
            ctx.useProfile(draft);
            apply.disabled=true;
            ctx.tab?.('code');
            ctx.notify('Zmiana trafiła do szkicu. Sprawdź różnice przed zapisaniem.');
          } catch(e) {ctx.notify(e.message,true);}
        },'primary');
        apply.disabled=JSON.stringify(current)===JSON.stringify(value);
        review.append(apply);
        card.append(make('strong',item.goal),make('p',item.reason),review);
      }
    }
    parent.append(card);
  }
  function mount(el,ctx) {
    if (!el) return;
    el.classList.add('s24');
    const {api,live,notify}=ctx;
    let sample=!live, request=0, data, selected, reference, goal='quote';
    const panel=make('div'),toolbar=make('div',null,'s24-filters');
    el.replaceChildren(make('h2','Skuteczność wdrożeń'),make('p','Porównaj wersje od wejścia do wyceny. Każdy etap liczymy raz na otwarcie strony po wyrażeniu zgody.'));
    const source=make('div',null,'s24-source');
    const sampleButton=button('Przykład',()=>choose(true));
    const localButton=button('Moje liczniki',()=>choose(false));
    function choose(test) {
      sample=test;selected=reference=null;
      sampleButton.setAttribute('aria-pressed',String(sample));
      localButton.setAttribute('aria-pressed',String(!sample));
      refresh();
    }
    if (!live) {
      source.append(sampleButton,localButton);
      el.append(source);
    }
    function field(container,title,node) {
      const label=make('label',title);
      label.append(node);container.append(label);
      return node;
    }
    function select(container,title,choices,value,fn) {
      const sel=field(container,title,make('select'));
      for (const [k,v] of choices) sel.add(new Option(v,k));
      sel.value=value;
      sel.onchange=()=>fn(sel.value);
      return sel;
    }
    const days=select(toolbar,'Okres',[[1,'1 dzień'],[7,'7 dni'],[14,'14 dni'],[30,'30 dni'],[90,'90 dni']],30,()=>{
      end.min=shift(storageDay(),Number(days.value)-180);
      if (end.value<end.min) end.value=end.min;
      refresh();
    });
    const end=field(toolbar,'Do dnia',make('input'));
    end.type='date';end.max=storageDay();end.min=shift(end.max,-150);end.value=end.max;
    end.onchange=refresh;
    const reload=button('Odśwież',refresh);
    toolbar.append(reload);
    el.append(toolbar,panel);
    async function refresh() {
      const id=++request;
      if (!end.value||!end.checkValidity()) {reload.disabled=false;panel.setAttribute('aria-busy','false');panel.replaceChildren(make('p','Wybierz zakres w ostatnich 180 dniach.'));return;}
      reload.disabled=true;
      panel.setAttribute('aria-busy','true');
      panel.replaceChildren(make('p','Wczytywanie liczników…'));
      try {
        const res=live?await api('/stats/report?days='+days.value+'&through='+end.value):
          localReport(sample,Number(days.value),end.value,ctx.profile?.()||ctx.draft());
        if (id!==request) return;
        if (data?.active!==res.active) selected=reference=null;
        data=res;
        draw();
      } catch(e) {
        if (id===request) panel.replaceChildren(make('p',live?(e.message||'Nie udało się odczytać raportu.'):'Nie udało się odczytać lokalnych liczników. Sprawdź dostęp do pamięci przeglądarki.','s24-warn'));
      } finally {
        if (id===request) {reload.disabled=false;panel.setAttribute('aria-busy','false');}
      }
    }
    function draw() {
      const byVersion=v=>data.variants.find(row=>row.revision===v);
      if (!byVersion(selected)) selected=data.active;
      if (!byVersion(reference)||reference===selected) reference=data.variants.find(row=>row.revision!==selected)?.revision;
      const vTitle=v=>sample?(v===2?'Przykład B':'Przykład A'):'r'+v+(v===data.active?' · obecna':'');
      const subtitle=sample?'Dane przykładowe · dwie kolejne wersje':live?'Dane firmy · profil r'+data.active:'Tylko w tej przeglądarce';
      panel.replaceChildren(make('p',subtitle+' · '+dateLabel(data.start)+' – '+dateLabel(data.through),'s24-badge'));
      if (volatile&&!sample&&!live) panel.append(make('p','Pomiary są dostępne tylko do zamknięcia tej strony. Pamięć przeglądarki jest zablokowana.','s24-warn'));
      const filters=make('div',null,'s24-filters s24-compare');
      const choices=data.variants.map(row=>[row.revision,vTitle(row.revision)]);
      select(filters,'Wersja',choices,selected,val=>{selected=Number(val);draw();});
      if (reference) select(filters,'Porównaj z',choices.filter(([rev])=>rev!==selected),reference,val=>{reference=Number(val);draw();});
      select(filters,'Cel',Object.entries(client).filter(([id])=>['edit','quote','save','paid'].includes(id)),goal,val=>{goal=val;draw();});
      panel.append(filters);
      const current=byVersion(selected).counts,base=byVersion(reference)?.counts;
      const kpis=make('div',null,'s24-kpis');
      metric(kpis,client[goal]+' / wejścia',pct(current[goal],current.visit),number(current[goal])+' z '+number(current.visit));
      if (base?.visit && current.visit) {
        const delta=100*(current[goal]/current.visit - base[goal]/base.visit);
        metric(kpis,'Zmiana',(delta>0?'+':'')+decimal(delta)+' p.p.',vTitle(reference)+' · '+pct(base[goal],base.visit));
      } else metric(kpis,'Wejścia',number(current.visit),vTitle(selected));
      panel.append(kpis);
      if (!current.visit) panel.append(make('p','Brak wejść ze zgodą. Sprawdź inny okres lub wersję.','s24-warn'));
      else if (current.visit<data.minimum || (base && base.visit<data.minimum)) panel.append(make('p','Mała próba. Zbierz co najmniej '+data.minimum+' wejść dla każdej wersji.','s24-warn'));
      if (base) panel.append(make('p','Wersje działały w różnym czasie i mogły przyciągnąć innych klientów. Sama różnica nie dowodzi wpływu zmian w interfejsie.'));
      else panel.append(make('p','Po zebraniu pomiarów dla innej wersji możesz porównać obie w tym okresie.'));
      const funnel=make('div',null,'s24-funnel');
      funnel.append(make('h3','Od wejścia do wyceny'));
      const table=make('table'),hdr=table.createTHead().insertRow();
      for (const t of ['Etap',vTitle(selected),...(base?[vTitle(reference)]:[])]) hdr.append(make('th',t));
      const body=table.createTBody();
      for (const key of ['visit','edit','quote']) {
        const tr=body.insertRow();
        tr.append(make('th',client[key]));
        for (const c of [current,base].filter(Boolean)) {
          const td=tr.insertCell();
          const bar=make('span');
          bar.style.width=(c.visit?100*c[key]/c.visit:0)+'%';
          td.append(make('strong',number(c[key])),make('small',pct(c[key],c.visit)),bar);
        }
      }
      funnel.append(table);
      panel.append(funnel);
      if (current.error) panel.append(make('p','Liczba wejść z błędem wyceny wynosi '+number(current.error)+'. Sprawdź diagnostykę przed zmianą interfejsu.','s24-warn'));
      trend(panel,data.daily.filter(row=>row.revision===selected),data,vTitle(selected));
      const other=make('details',null,'s24-details');
      other.append(make('summary','Inne czynności klientów i firmy'),
        make('p','Niezależne zdarzenia w wybranej wersji. Nie łączymy osób ani kolejnych wizyt. Płatności w tym widoku to działania na stronie. Rozliczenia sprawdzisz w rejestrze firmy.'));
      pairs(other,Object.entries(client).slice(3).map(([k,t])=>[t,number(current[k])]));
      other.append(make('h3','Studio firmy'));
      pairs(other,Object.entries(editor).map(([k,t])=>[t,number(current[k])]));
      panel.append(other);
      rollout(panel,data);
      if (selected===data.active) experiments(panel,data,ctx,sample);
      else panel.append(button('Zobacz podpowiedzi dla bieżącej wersji',()=>{selected=data.active;draw();}));
      const actions=make('div',null,'s24-source');
      const download=button('Pobierz raport JSON',()=>{
        const result={source:sample?'example':live?'company':'browser',...data};
        const url=URL.createObjectURL(new Blob([JSON.stringify(result,null,2)],{type:'application/json'}));
        const link=make('a');
        link.href=url;link.download='statystyki-'+result.source+'-'+data.through+'.json';link.click();
        setTimeout(()=>URL.revokeObjectURL(url),2000);
      });
      actions.append(download);
      if (!live && !sample) actions.append(button('Wyczyść liczniki',()=>{
        if (window.confirm('Usunąć wszystkie lokalne liczniki z tej przeglądarki?')) {
          try { memory=[];if (!volatile) localStorage.removeItem(localKey);refresh(); }
          catch { notify('Nie udało się usunąć liczników.',true); }
        }
      }));
      panel.append(actions,make('small','Raport obejmuje wszystkie wersje w okresie. Jedna osoba może otworzyć stronę wielokrotnie.'));
    }
    choose(sample);
    return {refresh};
  }

  window.Stats24=Object.freeze({mount,consent,track:key=>record(key)});
})();

;
/* Redacted, scriptless calls for bids. Only feed this function the public
 * projection returned by offers.listing(), never the project or a full archive.
 * The Studio collection carries no action, invitation URL or attachment. */
(() => {
  'use strict';
  const uid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
  const demo = 'https://szybkawycena-szafka-v15.softreck.chatgpt.site/?tryb=wycena#oferta=demo';
  function check(ok, message='Nieprawidłowe dane zapytania ofertowego.') {
    if (!ok) throw Error(message);
  }

  // Never derive links from the full location or from project data. Require a
  // separate opt-in for each token link. Reject mismatched hosts and tenants.
  function destination(listing, options) {
    const {tenant,url,privateLink}=options;
    const restricted=listing.visibility==='private';
    const invalid='Sprawdź adres, firmę i rodzaj zaproszenia.';
    check(typeof url==='string' && (restricted || listing.visibility==='public') &&
      restricted===(privateLink===true),invalid);
    if(options.demo===true) {
      check(!restricted && url===demo,invalid);
      return new URL(demo);
    }
    check(typeof tenant==='string' && /^[a-z0-9][a-z0-9-]{0,62}$/.test(tenant) &&
      typeof listing.id==='string' && uid.test(listing.id),invalid);
    const {origin,protocol,hostname}=window.WL25_URL?new URL(window.WL25_URL):window.location;
    check(protocol==='https:' || (protocol==='http:' &&
      /^(?:127\.0\.0\.1|\[::1\]|(?:[\w-]+\.)*localhost|(?:[\w-]+\.)+local)$/.test(hostname)),invalid);
    const base=origin+'/s/'+tenant+(window.WL25_URL?'/app/':'/')+'?tryb=wycena';
    check(url.startsWith(base),invalid);
    const fragment=url.slice(base.length);
    check(restricted ? /^#oferta=swb24_[A-Za-z0-9_-]{43}$/.test(fragment) :
      fragment==='#zlecenie='+listing.id,invalid);
    return new URL(url);
  }

  function projection(listing) {
    const label=(s,n=48)=>{
      check(typeof s==='string' && s===s.trim() && s.length<=n &&
        /^[\p{L}\p{M}\p{N} %.,()–/-]+$/u.test(s) && !s.includes('//'));
      return s;
    };
    check(Array.isArray(listing.params) && listing.params.length<=16 &&
      Number.isSafeInteger(listing.expires) && listing.expires>0 && listing.expires<=253402300799);
    const stamp=new Date(listing.expires*1000).toISOString();
    const expiry=stamp.slice(8,10)+'.'+stamp.slice(5,7)+'.'+stamp.slice(0,4)+' · '+stamp.slice(11,16)+' UTC';
    const fields=[label(listing.title),label(listing.material),label(listing.scenario,80),expiry];
    const rows=listing.params.map(({label:name,value,unit})=>{
      check(Number.isSafeInteger(value) && value>=0 && value<=999999999);
      return [label(name),String(value)+' '+label(unit,12)];
    });
    return {fields,rows,tasks:[],notes:'',chat:[],timeline:[]};
  }

  function qr(url) {
    const q=window.qrcode(0,'M');
    q.addData(url.href,'Byte');
    q.make();
    const n=q.getModuleCount();
    let d='';
    for(let i=0;i<n;++i) {
      for(let j=0;j<n;) {
        if(!q.isDark(i,j)) { ++j; continue; }
        const start=j;
        while(j<n && q.isDark(i,j)) ++j;
        d+='M'+(start+4)+' '+(i+4)+'h'+(j-start)+'v1h-'+(j-start)+'Z';
      }
    }
    return '<svg x="34" y="12" width="188" height="188" shape-rendering="crispEdges" viewBox="0 0 '+(n+8)+' '+(n+8)+'">'+
      '<rect width="100%" height="100%" fill="white"/><path d="'+d+'" fill="black"/></svg>';
  }

  // The document profile is intentionally separate from application.project.v1.
  async function token(state) {
    check(globalThis.crypto?.subtle && globalThis.CompressionStream,
      'Do zapisu SVGDoc użyj aktualnej przeglądarki przez HTTPS lub localhost.');
    const title='Zapytanie ofertowe';
    const policy=['DOCUMENT SVGDOC','VERSION 2','LANGUAGE PL','MODE STRICT',
      'PURPOSE "Przenośny dokument SVGDoc"','POLICY "svgdoc.studio/v1"','PROFILE ARTIFACT',
      '  TITLE = "Zapytanie ofertowe"','  CATEGORY = "Oferty"','  TAGS = ["wycena","zapytanie"]',
      '  MODULES = ["form","table"]','  FIELDS = ["Wzór","Materiał","Zakres","Termin składania ofert"]',
      '  COLUMNS = ["Parametr","Wartość"]','  TASKS = []','  PROTECTION = "public"',
      'END','RULE BUILD TYPE REQUIRED','WHEN INPUT.VALID = 1','DO ALLOW "assemble"',''].join('\n');
    const hex=bytes=>Array.from(bytes,n=>n.toString(16).padStart(2,'0')).join('');
    const id=()=>hex(crypto.getRandomValues(new Uint8Array(16)));
    const encode=s=>new TextEncoder().encode(s);
    const base64=bytes=>btoa(String.fromCharCode(...bytes));
    const date=new Date().toISOString();
    const files=[];
    for(const [name,value] of [['svgdoc.policy',policy],['svgdoc-state.json',JSON.stringify(state)]]) {
      const bytes=encode(value);
      const sha256=hex(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)));
      files.push({id:id(),name,versions:[{date,sha256,data:base64(bytes)}]});
    }
    const model={schema:'svgdoc.collection/1',id:id(),title,files,signatures:[]};
    const stream=new Blob([JSON.stringify(model)]).stream().pipeThrough(new CompressionStream('gzip'));
    const bytes=new Uint8Array(await new Response(stream).arrayBuffer());
    return 'SDPUBLIC1.'+base64(bytes);
  }

  async function invitation(listing,options={}) {
    const url=destination(listing,options);
    const restricted=listing.visibility==='private';
    const state=projection(listing);
    const [title,material,scope,expires]=state.fields;
    const escape=value=>String(value).replace(/[&<>"']/g,c=>
      ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'})[c]);
    const ink='#133e35',muted='#3e665a',green='#08664d';
    const text=(x,y,n,value,color=ink,weight=500,end=false,w=552)=>{
      const fit=String(value).length*n*.64>w?' textLength="'+w+'" lengthAdjust="spacingAndGlyphs"':'';
      return '<text x="'+x+'" y="'+y+'" font-size="'+n+'" fill="'+color+'" font-weight="'+weight+
        '" text-anchor="'+(end?'end':'start')+'"'+fit+'>'+escape(value)+'</text>';
    };
    const rect=(x,y,w,h,fill,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'"/>';
    const label=restricted?'Prywatne · tylko dla wykonawcy':options.demo?'Przykładowe zapytanie':'Publiczne zapytanie ofertowe';
    const hint=restricted?'Każdy z kopią ma dostęp. Nie przekazuj dalej.':
      options.demo?'Wersja demonstracyjna bez wysyłania oferty.':'Podaj cenę i termin wykonania online.';
    const bottom=256+state.rows.length*38;
    const height=bottom+278;
    const body=state.rows.map(([name,value],i)=>{
      const y=242+i*38;
      return rect(38,y-23,564,36,i%2?'#f0f5f0':'white',5)+
        text(51,y+1,18,name,ink,500,false,340)+text(587,y+1,18,value,green,700,true,175);
    }).join('');
    return '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="'+height+'" viewBox="0 0 640 '+height+
      '" xml:lang="pl" aria-labelledby="title description">'+
      '<title id="title">'+escape(label)+' · '+escape(title)+'</title><desc id="description">'+escape(hint)+'</desc>'+
      '<metadata id="svgdoc-collection">'+await token(state)+'</metadata>'+
      '<g font-family="system-ui,Arial,sans-serif">'+rect(0,0,640,height,'#f8faf6')+
      rect(0,0,640,65,restricted?'#8a4016':green)+text(38,42,21,label,'white',700)+
      text(38,119,33,title,ink,750)+text(38,157,21,material,muted)+text(38,194,20,scope,ink,650)+body+
      '<g transform="translate(0 '+bottom+')">'+rect(0,0,640,212,'#e3f2e8')+
      '<a href="'+escape(url.href)+'" rel="noopener noreferrer" aria-label="Wykonaj wycenę">'+qr(url)+
      rect(245,28,351,62,green,13)+text(307,68,24,'Wykonaj wycenę','white',700)+'</a>'+
      text(246,128,18,'Termin składania ofert',muted)+text(246,159,21,expires,ink,700)+
      text(246,191,15,url.host,muted,600,false,354)+text(38,251,19,hint,restricted?'#8a4016':ink,650)+'</g></g></svg>';
  }

  window.Artifact24=Object.freeze({invitation});
})();

;
// Generated from Plesk 1.17.0, api/lib/bidTable.ts, tools/compile_117.mjs
(()=>{
"use strict";
function commitRefs(b) {
    const links = new Map();
    for (const token of (b.scope + ' ' + b.note).split(/[\s<>()\[\]{}"'“”„«»]+/u)){
        const match = token.replace(/[.,;:!]+$/, '').match(/^https:\/\/github\.com\/([a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?)\/([a-z0-9_.-]{1,100})\/commit\/([a-f0-9]{40})$/i);
        if (!match || /^\.+$/.test(match[2]) || match[1].includes('--')) continue;
        const repo = (match[1] + '/' + match[2]).toLowerCase(), sha = match[3].toLowerCase();
        const url = 'https://github.com/' + repo + '/commit/' + sha;
        links.set(url, {
            repo,
            sha,
            url
        });
    }
    return [
        ...links.values()
    ];
}
function compareCommits(before, after) {
    const old = commitRefs(before), next = commitRefs(after);
    if (old.length !== 1 || next.length !== 1 || old[0].repo !== next[0].repo || old[0].sha === next[0].sha) return null;
    return 'https://github.com/' + old[0].repo + '/compare/' + old[0].sha + '...' + next[0].sha;
}
const includesKey = (b)=>JSON.stringify([
        ...b.included
    ].sort());
function scopeKey(b) {
    return JSON.stringify([
        b.scope.trim().normalize('NFC'),
        includesKey(b)
    ]);
}
function diffBid(previous, current) {
    return {
        gross: current.gross - previous.gross,
        days: current.days - previous.days,
        scope: previous.scope.trim().normalize('NFC') !== current.scope.trim().normalize('NFC'),
        included: includesKey(previous) !== includesKey(current),
        note: previous.note !== current.note,
        comparable: scopeKey(previous) === scopeKey(current)
    };
}
function bounds(values) {
    if (!values.length) return null;
    const v = [
        ...values
    ].sort((a, b)=>a - b);
    const i = Math.floor(v.length / 2);
    return {
        min: v[0],
        max: v[v.length - 1],
        median: v.length % 2 ? v[i] : (v[i - 1] + v[i]) / 2
    };
}
function latestBids(rows) {
    return rows.flatMap((series)=>{
        const i = series.bids.length - 1;
        const bid = series.bids[i];
        return bid ? [
            {
                series,
                bid,
                key: scopeKey(bid),
                date: series.dates[i] ?? 0
            }
        ] : [];
    });
}
function summarizeBids(rows) {
    const groups = new Map();
    for (const row of rows){
        const list = groups.get(row.key) ?? [];
        list.push(row);
        groups.set(row.key, list);
    }
    const gross = bounds(rows.map((r)=>r.bid.gross)), days = bounds(rows.map((r)=>r.bid.days));
    const comparable = groups.size === 1 && rows.length >= 2;
    return {
        groups,
        gross,
        days,
        comparable
    };
}
function sortBids(rows, by, descending = false) {
    const order = descending ? -1 : 1;
    return [
        ...rows
    ].sort((a, b)=>{
        const names = a.bid.name.localeCompare(b.bid.name, 'pl', {
            numeric: true
        });
        const delta = by === 'name' ? names : by === 'date' ? a.date - b.date : a.bid[by] - b.bid[by];
        return delta * order || names || a.series.id.localeCompare(b.series.id);
    });
}
function csvCell(value) {
    const text = value.replace(/[\p{Cc}\p{Cf}]/gu, ' ').trim();
    const safe = /^[=+\-@＝＋－＠]/u.test(text) ? "'" + text : text;
    return '"' + safe.replace(/"/g, '""') + '"';
}
function bidCsv(rows, history = false) {
    const lines = [
        [
            'Firma',
            'Cena brutto PLN',
            'Dni',
            'Zakres',
            'W cenie',
            'Uwagi',
            'Alias',
            'Wersja',
            'Data UTC',
            'Źródło'
        ]
    ];
    for (const { series } of rows){
        series.bids.forEach((v, i)=>{
            if (!history && i !== series.bids.length - 1) return;
            const date = new Date(series.dates[i]);
            lines.push([
                v.name,
                (v.gross / 100).toFixed(2).replace('.', ','),
                String(v.days),
                v.scope,
                v.included.join('|'),
                v.note,
                series.alias,
                String(i + 1),
                Number.isNaN(date.valueOf()) ? '' : date.toISOString(),
                series.imported ? 'Import' : 'Portal'
            ]);
        });
    }
    return '\ufeff' + lines.map((line)=>line.map(csvCell).join(';')).join('\r\n') + '\r\n';
}

// Private data, fed exclusively by the authenticated owner projection.
// No invitation ID, tenant, tracking code or payment identity in the export.
const toRows = order => {
 const included = ['material'];
 if(order.shipping || order.code==='shipment')included.push('delivery');
 const series=order.bids.map((b,i)=>{
   if(!Number.isSafeInteger(b.amount_minor)||b.amount_minor<0||!Number.isSafeInteger(b.days))throw Error('Niepełna oferta.');
   const scope=[order.title,order.material,order.scope].filter(Boolean).join(' · ');
   const bid={name:b.name,days:b.days,scope,gross:b.amount_minor,included,
     note:'Usługa '+(b.service_minor/100).toFixed(2)+' PLN, towary '+(b.goods_minor/100).toFixed(2)+' PLN'};
   return {id:String(i),alias:'Oferta '+(i+1),bids:[bid],dates:[NaN],imported:false};
 });
 return sortBids(latestBids(series),'gross');
};
const summary = o=>{
 const result=summarizeBids(toRows(o));
 return result.comparable?'Mediana cen za wspólny zakres wynosi '+(result.gross.median/100).toLocaleString('pl-PL',{style:'currency',currency:'PLN'})+'.':'';
};
const csv = o=>bidCsv(toRows(o));
const download=o=>{
 const url=URL.createObjectURL(new Blob([csv(o)],{type:'text/csv;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='Porownanie-ofert.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
};
window.Comparison24=Object.freeze({summary,csv,download});

})();

;
/* One mounted instance per workspace. Private links live only in this closure. */
(() => {
  'use strict';
  const h = value => String(value ?? '').replace(/[&<>"']/g,c =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const pln = new Intl.NumberFormat('pl-PL',{style:'currency',currency:'PLN'});
  const price = n => pln.format(n/100);
  const day = n => Number(n)===1?'1 dzień':n+' dni';
  const fee = service => Math.floor((service*800+5000)/10000);
  const btn = (act,label,id='',cls='') =>
    '<button type="button" class="'+cls+'" data-action="'+act+'" data-id="'+h(id)+'">'+h(label)+'</button>';
  const main = (act,label,id) => btn(act,label,id,'of-primary');
  const submit = label => '<button type="submit" class="of-primary">'+h(label)+'</button>';
  const stack = html => '<div class="of-stack">'+html+'</div>';
  const box = (html,extra='') => '<div class="of-box '+extra+'">'+html+'</div>';
  const row = (html,extra='') => '<div class="of-row '+extra+'">'+html+'</div>';
  const pair = (k,v) => '<div><dt>'+h(k)+'</dt><dd>'+h(v)+'</dd></div>';
  const options = obj => Object.entries(obj).map(([v,n])=>'<option value="'+h(v)+'">'+h(n)+'</option>').join('');
  const details = (summary,html,open=false) => '<details'+(open?' open':'')+'><summary>'+h(summary)+'</summary>'+html+'</details>';
  const form = (action,html) => '<form data-offer="'+action+'" class="of-stack">'+html+'</form>';
  const status = {open:'Zbieranie ofert',accepted:'Wybrano wykonawcę',held:'Wpłata zabezpieczona',
    shipped:'Wysłano · trwa dostawa',released:'Wypłacono wykonawcy',refunded:'Zwrócono wpłatę',disputed:'Spór · wypłata wstrzymana',
    declined:'Nie wybrano Twojej oferty',closed:'Zamknięte'};
  const reasons = {missing:'Brak dostawy lub realizacji',damaged:'Uszkodzenie',different:'Niezgodność z zamówieniem'};
  const amounts = (b) => '<dl>'+pair('Usługa',price(b.service_minor))+pair('Towary i dostawa',price(b.goods_minor))+
    pair('Razem',price(b.amount_minor))+pair('Realizacja',day(b.days))+'</dl>';
  const hero = o => box('<span class="of-tag">'+(o.visibility==='private'?'Tylko na zaproszenie':'Ogłoszenie otwarte')+
    ' · '+h(o.id.slice(0,8))+'</span><h3>'+h(o.title)+'</h3><h4>'+h(o.scenario)+'</h4><p>'+h(o.scope)+'</p>'+
    details('Specyfikacja · '+o.material,'<dl>'+o.params.map(p=>pair(p.label,p.value+' '+p.unit)).join('')+'</dl>')+
    (o.status==='open'||!o.status?'<small>Oferty do '+new Date(o.expires*1000).toLocaleString('pl-PL',{dateStyle:'long',timeStyle:'short'})+'</small>':''),'of-soft');
  const process = o => {
    const labels = ['Oferty','Wpłata',o.shipping?'Dostawa':'Realizacja','Odbiór'];
    const current = ({open:0,accepted:1,held:2,shipped:2,disputed:2,released:3})[o.status];
    return (current==null?'':row(labels.map((label,i)=>'<span class="of-step '+(i<=current?'done':'')+'">'+
      (i+1)+' · '+label+'</span>').join('')))+row('<strong>'+h(status[o.status])+'</strong>'+(o.amount_minor?
      '<span class="of-money">'+price(o.amount_minor)+'</span>':''),'of-between');
  };
  const getter = x => typeof x==='function'?x():x;

  // Separate, volatile example. Never serialize demo offers, links or names into client storage.
  function simulation(catalog) {
    let order, next=0;
    function invitation(label) {
      const i={id:'demo-'+(++next),label};
      order.invitations.push(i);
      return i.id;
    }
    function bid(actor,body) {
      if(order.bids.some(b=>b.invitation_id===actor))throw Error('Oferta jest już złożona.');
      order.bids.push({...body,id:'bid-'+(++next),amount_minor:body.goods_minor+body.service_minor,invitation_id:actor});
      order.bids.sort((a,b)=>a.amount_minor-b.amount_minor||a.days-b.days);
    }
    function create(data) {
      const scenario=catalog.scenarios[data.scenario];
      order={id:'d5fd2216-571b-444d-99d5-94c3e6100c24',title:'Zabudowa pralki',material:'Dąb Halifax naturalny',
        params:[{label:'Szerokość obudowy',value:720,unit:'mm'},{label:'Wysokość z blatem',value:940,unit:'mm'},
          {label:'Głębokość blatu',value:730,unit:'mm'}],scenario:scenario.title,scope:scenario.scope,
        code:data.scenario,proof:scenario.proof,shipping:scenario.shipping,visibility:data.visibility,expires:Math.floor(Date.now()/1000)+catalog.days*86400,
        project_version:1,invitations:[],bids:[],status:'open',accepting:true};
      return order;
    }
    function samples() {
      bid(invitation('Warsztat Północ'),{name:'Warsztat Północ',service_minor:39500,goods_minor:64000,days:12});
      bid(invitation('Stolarnia Sęk'),{name:'Stolarnia Sęk',service_minor:46800,goods_minor:68000,days:6});
      return order;
    }
    function work(actor) {
      const {invitations,bids,winner,...view}=order;
      const bid=bids.find(b=>b.invitation_id===actor);
      if(order.status!=='open'&&bid?.id!==winner){
        const {id,title,material,params,scope,scenario,visibility,expires,shipping}=view;
        return {id,title,material,params,scope,scenario,visibility,expires,shipping,bid,status:'declined'};
      }
      return {...view,bid};
    }
    function act(action,actor,data) {
      if(action==='create')return create(data);
      if(action==='bid')bid(actor,data);
      if(action==='invite')return {order,invitation_id:invitation(data.label)};
      if(action==='revoke'){
        order.invitations=order.invitations.filter(i=>i.id!==data.invitation_id);
        order.bids=order.bids.filter(b=>b.invitation_id!==data.invitation_id);
      }
      if(action==='accept'){
        const b=order.bids.find(x=>x.id===data.bid_id);
        Object.assign(order,{winner:b.id,amount_minor:b.amount_minor,commission_minor:fee(b.service_minor),
          merchant_net_minor:b.amount_minor-fee(b.service_minor),status:'accepted',accepting:false});
      }
      if(action==='ship')Object.assign(order,{status:'shipped',shipment:data});
      if(action==='pay')Object.assign(order,{status:'held',method:data.method,held_minor:order.amount_minor});
      if(action==='dispute')Object.assign(order,{status:'disputed',reason:data.reason});
      if(action==='confirm'||action==='proof')Object.assign(order,{status:'released',confirmation:action==='proof'?'carrier':'customer',held_minor:0});
      if(action==='close')order=null;
      if(action==='refund'||action==='moderate')Object.assign(order,{status:'refunded',held_minor:0});
      return ['ship','bid'].includes(action)?work(actor):order;
    }
    return {get:()=>order,create,samples,act,work,invitation,reset:()=>{order=null;}};
  }

  function mount(el,{api,notify=()=>{},project,tenant='pracownia',demo=false,config,workflow,login}={}) {
    let catalog, mock, view='owner', o=null, fresh=null, actor='', choices=[], mine=[], active=null, version=1;
    let token='', oid='', disposed=false, busy=false, revision=0, error='', message='', restricted=false;
    const secret=location.hash.match(/^#oferta=(swb24_[A-Za-z0-9_-]{43}|demo)$/);
    const opened=location.hash.match(/^#zlecenie=([0-9a-f-]{36})$/);
    if(secret||opened){
      if(secret){token=secret[1];restricted=true;}else oid=opened[1];
      view='work';
      try{history.replaceState(history.state,'',location.pathname+location.search);}catch{}
    }
    el.classList.add('of24');
    const header = () => token?{'X-Offer-Token':token}:{};
    const ownerPath = () => '/offers/projects/'+active.id;
    const currentPath = () => ownerPath()+'/'+o.id;
    const localUrl = () => (window.WL25_URL||location.origin+'/s/'+encodeURIComponent(tenant)+'/')+'?tryb=wycena';
    const publicUrl = () => localUrl()+'#zlecenie='+o.id;
    const byId = id => o.bids.find(b=>b.id===id);
    const winner = () => byId(o.winner);
    const example = () => ({scenario:Object.keys(catalog.scenarios)[0],visibility:'private'});
    const loginButton = () => login?btn('login','Zaloguj się lub otwórz projekt'):'';
    const tabs = () => {
      const tab = (name,title) => '<button type="button" data-action="'+name+'" aria-pressed="'+(view===name)+'">'+title+'</button>';
      return row((restricted?'':tab('owner','Zlecam')+(catalog.mode==='public'||view==='board'?tab('board','Szukam zleceń'):''))
        +(view==='work'?'<strong>Widok wykonawcy</strong>':'')+btn('refresh','Odśwież','','of-link')
        +(demo?btn('reset','Zacznij od nowa','','of-link'):''),'of-between');
    };
    function createView(){
      if(catalog.mode==='off')return box('<h3>Zapytania są wyłączone</h3><p>Firma może włączyć zapytania w konfiguracji procesu.</p>');
      if(!active)return box('<h3>Wybierz zapisany projekt</h3><p>Zaloguj się i otwórz własny projekt, aby zebrać poufne oferty. Zaproszeni wykonawcy otrzymają oddzielne linki.</p>'+row(loginButton()));
      const scenarios=Object.fromEntries(Object.entries(catalog.scenarios).map(([k,s])=>[k,s.title]));
      return '<div class="of-split">'+box('<span class="of-tag">'+(demo?'Przykładowy projekt':'Twój projekt · wersja '+version)+'</span>'+
        '<h3>'+h(active.title||'Projekt')+'</h3><p>Każdy wykonawca podaje cenę i termin. Tylko Ty widzisz porównanie i wybierasz ofertę.</p>'+
        '<p>Udostępnisz wzór, materiał i wymiary. Zdjęcia, komentarze i dane kontaktowe pozostają prywatne.</p>'+
        (demo?row(btn('samples','Porównaj przykładowe oferty')):''),'of-soft')+
        box('<h4>Nowe zapytanie</h4>'+form('create','<label>Zakres prac<select name="scenario">'+options(scenarios)+'</select></label>'+
        '<p data-scope>'+h(catalog.scenarios[Object.keys(scenarios)[0]].scope)+'</p>'+
        '<label>Kto może złożyć ofertę<select name="visibility"><option value="private">Tylko zaproszeni</option>'+
        (catalog.mode==='public'?'<option value="public">Każdy z kontem · ogłoszenie otwarte</option>':'')+
        '</select></label><p>Nabór trwa '+day(catalog.days)+'. Możesz wybrać ofertę wcześniej.</p>'+
        row(submit('Utwórz zapytanie'))))+'</div>';
    }
    function inviteView(){
      const link=fresh?box('<h4>Link tylko dla '+h(fresh.label)+'</h4><p>Skopiuj i przekaż go samodzielnie. Posiadacz linku może złożyć ofertę i zgłosić nadanie. Po opuszczeniu widoku link zniknie.</p>'+
        '<input aria-label="Prywatny link" readonly value="'+h(fresh.url)+'">'+row(main('copy','Kopiuj link')+
        (window.Artifact24?btn('svg','Zaproszenie SVGDoc'):'')+btn('dismiss','Ukryj')),'of-soft'):'';
      const hasDemo=demo&&o.invitations.length;
      return box('<h4>Zaproś wykonawcę</h4>'+form('invite',row('<label>Nazwa pomocnicza<input name="label" placeholder="np. Zakład stolarski" minlength="2" maxlength="64" required></label>'+submit('Dodaj zaproszenie')))+
        (demo?'<p>Możesz teraz przejść do widoku wybranego wykonawcy. Próba nie wysyła zaproszeń.</p>':'<p>Każdemu przekaż inny prywatny link. Aplikacja nie wysyła e-maili.</p>')+link+
        (o.invitations.length?details('Zaproszenia ('+o.invitations.length+')',o.invitations.map(i=>row('<strong>'+h(i.label)+'</strong>'+
          row((demo?btn('as','Jako wykonawca',i.id):'')+btn('revoke','Cofnij dostęp',i.id,'of-link of-caution')),'of-between of-line')).join(''),hasDemo):'')+
        (o.visibility==='public'?row(btn('publicCopy','Kopiuj ogłoszenie')+(window.Artifact24?btn('publicSvg','Ogłoszenie SVGDoc'):'')):'')+
        details('Zamknij nabór bez wyboru',row(btn('close','Anuluj zapytanie','','of-caution'))));
    }
    function compare(){
      if(!o.bids.length)return box('<h4>Czekasz na pierwszą ofertę</h4><p>Odśwież widok po odpowiedzi wykonawcy. Porównasz łączny koszt i liczbę dni.</p>'+
        (demo?row(btn('fill','Dodaj dwie przykładowe oferty')):''));
      const best=Math.min(...o.bids.map(b=>b.amount_minor)), shortest=Math.min(...o.bids.map(b=>b.days));
      return box('<h4>Porównaj oferty ('+o.bids.length+')</h4><p>Kwoty zawierają usługę, towary i dostawę. Ty decydujesz, którą ofertę przyjąć.</p>'+
        o.bids.map(b=>{
          const label=o.invitations.find(i=>i.id===b.invitation_id)?.label;
          const badges=(b.amount_minor===best?'<span class="of-pill">Najniższa cena</span>':'')+
            (b.days===shortest?'<span class="of-pill of-gold">Najkrótszy termin</span>':'');
          return '<article class="of-stack of-bid '+(b.amount_minor===best?'of-first':'')+'">'+
            row('<h4>'+h(b.name)+'</h4>'+badges)+(label&&label!==b.name?'<small>Zaproszenie · '+h(label)+'</small>':'')+
            row('<strong class="of-money">'+price(b.amount_minor)+'</strong><strong>'+day(b.days)+'</strong>','of-between')+
            '<small>Usługa '+price(b.service_minor)+' · pozostałe '+price(b.goods_minor)+'</small>'+
            (o.accepting&&version===o.project_version?row(main('accept','Wybierz ofertę',b.id)):'')+'</article>';
        }).join('')+comparison());
    }
    function comparison(){
      if(!window.Comparison24||!o.bids?.length)return '';
      const summary=window.Comparison24.summary?.(o);
      return (summary?'<p>'+h(summary)+'</p>':'')+row(btn('csv','Pobierz porównanie CSV'));
    }
    function paymentInfo(isOwner) {
      const current=o.status;
      if(current==='declined')return '<p>Wybrano inną ofertę. Pozostałe propozycje są poufne.</p>';
      let html=process(o);
      const b=isOwner?winner():o.bid;
      if(isOwner)html+='<h4>'+h(b.name)+'</h4>';
      html+=details('Rozliczenie · 8% od usługi',amounts(b)+
        '<dl>'+pair('Prowizja od usługi',price(o.commission_minor))+pair('Kwota dla wykonawcy',price(o.merchant_net_minor))+'</dl>'+
        '<p>Prowizja jest potrącana z wynagrodzenia po odbiorze. Klient nie płaci dodatkowej opłaty.</p>');
      if(o.shipment)html+='<dl>'+pair('Przewoźnik',o.shipment.carrier)+pair('Numer przesyłki',o.shipment.tracking)+'</dl>';
      if(current==='released')return html+'<p>Odbiór potwierdził '+(o.confirmation==='carrier'?'symulator przewoźnika':'klient')+
        '. Wypłata testowa wyniosła '+price(o.merchant_net_minor)+'.</p>';
      if(current==='refunded')return html+'<p>Pełna kwota wróciła do klienta. Prowizja i wypłata wynoszą 0 zł.</p>';
      if(o.held_minor)html+='<p>Wstrzymano '+price(o.held_minor)+'. '+(o.shipping?'Numer nadania nie uruchamia wypłaty. ':'')+
        (o.proof==='customer_or_carrier'?'Odbiór potwierdzi klient lub zaufany symulator przewoźnika.':'Odbiór potwierdza wyłącznie klient.')+'</p>';
      if(current==='disputed')return html+'<h4>'+h(reasons[o.reason])+'</h4><p>Do rozstrzygnięcia sporu wypłata jest zablokowana.</p>'+
        (isOwner?details(demo?'Symulacja decyzji firmy':'Rozstrzygnięcie dla zalogowanej firmy',row(btn('moderate','Rozstrzygnij spór i zwróć wpłatę'))):'');
      if(!catalog.simulation)return html+'<p>Symulator płatności jest wyłączony. Brak podłączonej bramki płatniczej.</p>';
      if(!isOwner){
        if(current==='accepted')return html+'<p>Poczekaj, aż klient dokona wpłaty.</p>';
        if(current==='held'&&o.shipping)return html+
          form('ship','<label>Przewoźnik<select name="carrier">'+catalog.carriers.map(c=>'<option>'+h(c)+'</option>').join('')+
            '</select></label><label>Numer przesyłki<input name="tracking" required minlength="5" maxlength="50" pattern="[a-zA-Z0-9][a-zA-Z0-9_\\-]{4,49}" placeholder="np. DPD824617"></label>'+
            row(submit('Zgłoś nadanie')));
        return html+'<p>Poczekaj na potwierdzenie odbioru.</p>';
      }
      if(current==='accepted'){
        if(o.project_version!==version)html+='<p>Projekt został zmieniony. Zamknij to zapytanie i utwórz nowe.</p>';
        else html+=form('pay','<label>Metoda testowa<select name="method">'+options({blik:'BLIK',card:'Karta',transfer:'Przelew'})+
          '</select></label><p>To symulacja bez obciążenia konta. Wypłata nastąpi po odbiorze.</p>'+row(submit('Wpłać testowo '+price(o.amount_minor))));
        return html+details('Anuluj przed wpłatą',row(btn('close','Zamknij zapytanie','','of-caution')));
      }
      if(current==='held'&&o.shipping)html+='<p>Wykonawca wpisze numer przesyłki po nadaniu.</p>'+
        (demo?row(main('as','Zgłoś nadanie jako wykonawca',winner().invitation_id)):'');
      if(current==='shipped'||(current==='held'&&!o.shipping))html+=row(main('confirm','Potwierdzam odbiór i wypłatę'))+
        (demo&&current==='shipped'&&o.proof==='customer_or_carrier'?details('Alternatywa · zaufany dowód dostawy',row(btn('proof','Symuluj potwierdzenie przez przewoźnika'))):'');
      return html+details('Zgłoś problem',form('dispute','<label>Powód<select name="reason">'+options(reasons)+'</select></label>'+row(submit('Otwórz spór i wstrzymaj wypłatę'))))+
        (current==='held'?details('Anuluj i odzyskaj wpłatę',row(btn('refund','Zwróć całą kwotę','','of-caution'))):'');
    }
    function ownerView(){
      if(!o||o.status==='closed')return createView();
      const stale=o.status==='open'&&(!o.accepting||version!==o.project_version);
      const active=o.status==='open'&&!stale;
      return '<div class="of-split">'+stack(hero(o)+(active?inviteView():'')+
        (demo&&window.Artifact24?row(btn('publicSvg','Pobierz przykładowe SVGDoc')):''))+
        stack((stale?box('<h4>Nabór niedostępny</h4><p>Upłynął termin, firma zmieniła zasady lub zapisano nową wersję projektu. Zamknij zapytanie i sprawdź projekt.</p>'+
          row(btn('close','Zamknij zapytanie'))):'')+
          (o.status==='open'?compare():box(paymentInfo(true)+comparison()))+
          (['released','refunded'].includes(o.status)?row(btn('again','Utwórz kolejne zapytanie')):''))+'</div>';
    }
    function bidForm(){
      const field=(title,key,value)=>'<label>'+title+' (zł)<input name="'+key+
        '" required inputmode="decimal" maxlength="10" pattern="[0-9]+([.,][0-9]{1,2})?" placeholder="0,00" value="'+h(value)+'"></label>';
      return form('bid','<label>Firma lub pseudonim<input name="name" required minlength="2" maxlength="64" placeholder="Nazwa pracowni" value="'+
        (demo?'Moja pracownia':'')+'"></label><div class="of-grid">'+field('Usługa','service',demo?'400':'')+
        field('Towary i dostawa','goods',demo?'520':'0')+'</div><label>Realizacja w dniach<input type="number" name="days" required min="1" max="365" value="7"></label>'+
        '<div class="of-total" data-total aria-live="polite"></div><p>Po złożeniu oferty nie można zmienić ceny. Upewnij się, że kwota obejmuje całą realizację.</p>'+row(submit('Złóż poufną ofertę')));
    }
    function workerView(){
      if(!o)return box('<h3>Otwórz zlecenie</h3><p>Do prywatnego zapytania użyj otrzymanego linku. Aby odpowiedzieć na ogłoszenie otwarte, zaloguj się na konto wykonawcy.</p>'+
        row(restricted?'':loginButton()));
      if(o.publicOnly)return '<div class="of-split">'+hero(o)+box('<h4>Złóż własną ofertę</h4><p>Odpowiedzi są poufne. Zaloguj się, aby podać cenę i termin realizacji.</p>'+row(loginButton()))+'</div>';
      const inner=o.status==='open'?(o.bid?'<h4>Twoja oferta została złożona</h4>'+amounts(o.bid)+
        '<p>Odśwież widok po decyzji klienta.</p>':'<h4>Podaj cenę i termin</h4><p>Twoją propozycję zobaczy tylko zleceniodawca.</p>'+bidForm()):
        paymentInfo(false);
      return '<div class="of-split">'+stack(hero(o)+(restricted&&!demo?'<p>Zachowaj oryginalny link, aby wrócić i sprawdzić wynik.</p>':''))+
        box(inner+(demo&&!restricted?row(main('owner','Wróć do klienta')):''))+'</div>';
    }
    function board(){
      return stack((mine.length?box('<h4>Moje odpowiedzi</h4>'+row(mine.map(i=>btn('work',i.title+' · '+i.id.slice(0,8),i.id)).join(''))):'')+
        '<h3>Otwarte zlecenia</h3><p>Zaloguj się, aby złożyć poufną ofertę. Ceny innych firm pozostają ukryte.</p>'+
        (choices.length?'<div class="of-grid">'+choices.map(i=>stack(hero(i)+row(main('work','Otwórz zlecenie',i.id)))).join('')+'</div>':
        box('<p>Brak otwartych ogłoszeń.</p>'+(demo?row(btn('publicSample','Wypróbuj otwarte zlecenie')):''))));
    }
    function calculate(){
      const f=el.querySelector('[data-offer="bid"]');
      if(!f)return;
      const body=Object.fromEntries(new FormData(f));
      const amount=v=>/^\d+([.,]\d{1,2})?$/.test(v)?Math.round(Number(v.replace(',','.'))*100):NaN;
      const service=amount(body.service), goods=amount(body.goods), total=service+goods;
      const valid=Number.isSafeInteger(total)&&total>0&&Math.max(service,goods)<=1e8;
      f.querySelector('[data-total]').innerHTML=valid?'<dl>'+pair('Razem',price(total))+pair('Prowizja 8% od usługi',price(fee(service)))+
        pair('Dla Ciebie po odbiorze',price(total-fee(service)))+'</dl>':'<p>Wpisz kwoty do 1 000 000 zł. Suma musi być dodatnia.</p>';
      return valid?{name:body.name.trim(),service_minor:service,goods_minor:goods,days:Number(body.days)}:null;
    }
    function render(){
      if(disposed||!catalog)return;
      const text=error||message;
      el.innerHTML=(demo?row('<span class="of-pill of-gold">Próba lokalna</span><small>Role i płatności są symulowane. Dane znikną po odświeżeniu strony.</small>'):
        row('<span class="of-pill">Poufne oferty</span><small>'+(catalog.simulation?'Płatność testowa · bez przelewu pieniędzy':'Płatność wyłączona')+'</small>'))+
        tabs()+'<div class="of-toast" role="'+(error?'alert':'status')+'">'+h(text)+'</div>'+
        (view==='owner'?ownerView():view==='board'?board():workerView());
      calculate();
    }
    const showError = e => {
      if(disposed)return;
      error=e?.message||'Nie udało się wykonać operacji.';
      const feedback=el.querySelector('.of-toast');
      if(feedback){
        feedback.setAttribute('role','alert');
        feedback.textContent=error;
        feedback.scrollIntoView({block:'nearest'});
      }else notify(error);
    };
    async function refresh(){
      if(disposed)return;
      const seq=++revision;
      message=error='';
      try{
        const cfg=demo?{...config,mode:getter(workflow)?.offers||'public',simulation:true}:await api('/offers/catalog');
        if(seq!==revision||disposed)return;
        catalog=cfg;
        if(!catalog.scenarios)throw Error('Brakuje katalogu scenariuszy wyceny.');
        if(demo&&!mock){
          mock=simulation(catalog);
          if(view==='work'){
            mock.create({...example(),visibility:'public'});
            actor='public-demo';
            restricted=false;
          }
        }
        let result=null, p=getter(project);
        if(view==='owner'){
          if(demo)p={id:'demo',version:1,owner:true,title:'Zabudowa pralki'};
          if(!p?.owner)p=null;
          if(!p||active?.id!==p.id)fresh=null;
          if(p)result=demo?{order:mock.get(),project_version:1}:await api('/offers/projects/'+p.id);
          if(seq!==revision||disposed)return;
          active=p;
          version=result?.project_version||1;
          o=result?.order||null;
          if(o?.status!=='open')fresh=null;
        }else if(view==='board'){
          const pub=demo?{items:mock.get()?.visibility==='public'&&mock.get().status==='open'?[mock.get()]:[]}:await api('/offers/public');
          const bids=demo?{items:[]}:await api('/offers/mine').catch(e=>{if(e.status!==401)throw e;return {items:[]};});
          if(seq!==revision||disposed)return;
          choices=pub.items;
          mine=bids.items;
        }else{
          if(demo)result=mock.work(actor);
          else try{
            result=await api(token?'/offers/invitation':'/offers/work/'+oid,{headers:header()});
          }catch(e){
            if(token||e.status!==401)throw e;
            const pub=await api('/offers/public?order_id='+encodeURIComponent(oid));
            if(!pub.items.length)throw Error('Ogłoszenie jest niedostępne.');
            result={...pub.items[0],publicOnly:true};
          }
          if(seq!==revision||disposed)return;
          o=result;
        }
        render();
      }catch(e){
        if(seq!==revision||disposed)return;
        error=e.message;
        o=active=fresh=null;
        mine=choices=[];
        if(catalog?.scenarios)render();else showError(e);
      }
    }
    async function download(privateLink){
      const {id,title,material,params,scope,scenario,expires}=o;
      const listing={id,title,material,params,scope,scenario,expires,visibility:privateLink?'private':'public'};
      const url=demo?'https://szybkawycena-szafka-v15.softreck.chatgpt.site/?tryb=wycena#oferta=demo':privateLink?fresh.url:publicUrl();
      const svg=await window.Artifact24.invitation(listing,{url,tenant,demo,privateLink});
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}));
      a.download=(privateLink?'Zaproszenie-prywatne':'Zlecenie')+'-'+id.slice(0,8)+'.svg';
      a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    }
    const eventCodes={create:'offer',accept:'accept',pay:'paid',bid:'bid'};
    async function action(act,id='',body={}){
      if(disposed||busy)return;
      if(act==='login'){login?.();return;}
      if(act==='refresh'){await refresh();return;}
      if(act==='svg'||act==='publicSvg'){await download(act==='svg');return;}
      if(act==='csv'){await window.Comparison24.download(o);return;}
      if(act==='copy'||act==='publicCopy'){
        const url=act==='copy'?fresh.url:publicUrl();
        try{
          await navigator.clipboard.writeText(url);
          message='Skopiowano link.';
          error='';
          render();
        }catch{
          const field=el.querySelector('input[readonly]');
          if(act==='copy'&&field){field.select();throw Error('Zaznaczono link. Skopiuj go ręcznie.');}
          throw Error('Skopiuj adres ogłoszenia ręcznie. '+url);
        }
        return;
      }
      if(act==='owner'||act==='board'||act==='work'||act==='as'||act==='reset'||act==='publicSample'){
        fresh=null;
        if(act==='reset'){mock.reset();view='owner';restricted=false;token='';actor='';}
        else if(act==='publicSample'){
          if(mock.get()&&!['refunded','released','closed'].includes(mock.get().status))
            throw Error('Trwa inna próba. Zakończ ją lub wybierz „Zacznij od nowa”.');
          mock.create({...example(),visibility:'public'});
          view='board';
        }else if(act==='as'||act==='work'){
          view='work';actor=act==='as'?id:'public-demo';oid=id;token='';
        }else view=act;
        await refresh();return;
      }
      message=error='';
      if(act==='dismiss'){fresh=null;render();return;}
      if(act==='again'){o=null;render();return;}
      if(act==='samples'){mock.create(example());o=mock.samples();render();return;}
      if(act==='fill'){o=mock.samples();render();return;}
      if(act==='bid'){
        body=calculate();
        if(!body)throw Error('Sprawdź kwoty oferty.');
      }
      if(body.name||body.label){
        if(!/^[\p{L}\p{M}\p{N} .&'_()–-]{2,64}$/u.test((body.name||body.label).trim()))
          throw Error('Wpisz nazwę bez adresu e-mail i znaków specjalnych.');
      }
      if(act==='create')body.project_version=version;
      if(act==='accept')body={bid_id:id,expected_minor:byId(id).amount_minor};
      if(act==='revoke')body={invitation_id:id};
      if(act==='pay')body={...body,bid_id:o.winner,expected_minor:o.amount_minor};
      const seq=++revision;
      busy=true;
      el.setAttribute('aria-busy','true');
      try{
        const worker=act==='bid'||act==='ship';
        let value;
        if(demo)value=mock.act(act,actor,body);
        else{
          const path=worker?'/offers/work/'+o.id+'/'+act:act==='create'?ownerPath():
            act==='moderate'?'/offers/moderate/'+o.id+'/refund':currentPath()+'/'+act;
          value=await api(path,{method:'POST',headers:worker?header():{},body});
        }
        if(disposed||seq!==revision)return;
        if(act==='moderate'&&!demo){await refresh();return;}
        if(eventCodes[act])window.Stats24?.track?.(eventCodes[act]);
        if(act==='invite'){
          o=value.order;
          if(!demo)fresh={label:body.label,id:value.invitation_id,url:localUrl()+'#oferta='+value.token};
        }else{
          o=value;
          if(act!=='revoke'||fresh?.id===id)fresh=null;
        }
        message=({create:'Otwarto nabór ofert.',invite:'Dodano osobne zaproszenie.',revoke:'Wycofano zaproszenie i powiązaną ofertę.',
          accept:'Wybrano wykonawcę.',bid:'Zapisano poufną ofertę.',close:'Zamknięto zapytanie.',ship:'Zapisano nadanie. Wypłata nadal czeka na odbiór.'})[act]||'';
        render();
      }finally{
        busy=false;
        if(!disposed)el.removeAttribute('aria-busy');
      }
    }
    const click=e=>{
      const b=e.target.closest('button[data-action]');
      if(b&&el.contains(b))action(b.dataset.action,b.dataset.id).catch(showError);
    };
    const send=e=>{
      if(!e.target.dataset.offer)return;
      e.preventDefault();
      action(e.target.dataset.offer,'',Object.fromEntries(new FormData(e.target))).catch(showError);
    };
    const input=e=>{
      if(e.target.name==='scenario')el.querySelector('[data-scope]').textContent=catalog.scenarios[e.target.value].scope;
      if(e.target.form?.dataset.offer==='bid')calculate();
    };
    // A second invitation in the same tab must never reuse the first capability.
    const changedLink=()=>{
      if(/^#(?:oferta|zlecenie)=/.test(location.hash)){
        token='';
        fresh=null;
        location.reload();
      }
    };
    window.addEventListener('hashchange',changedLink);
    el.addEventListener('click',click);
    el.addEventListener('submit',send);
    el.addEventListener('input',input);
    return {ready:refresh(),refresh,destroy(){
      disposed=true;
      revision++;
      token='';
      fresh=mock=o=null;
      window.removeEventListener('hashchange',changedLink);
      el.removeEventListener('click',click);
      el.removeEventListener('submit',send);
      el.removeEventListener('input',input);
      el.replaceChildren();
      el.classList.remove('of24');
    }};
  }
  window.Offers24={mount};
})();

;
/* Private client inbox. The host provides an authenticated, tenant-bound transport. */
(() => {
  'use strict';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
  const button = (op, text, primary=false) => '<button type="button" data-op="'+op+'"'+
    (primary?' class="o25-primary"':'')+'>'+esc(text)+'</button>';
  const date = value => new Date(value).toLocaleString('pl-PL', {dateStyle:'short',timeStyle:'short'});
  const price = item => (item.amount_minor / 100).toLocaleString('pl-PL',{style:'currency',currency:'PLN'});
  const status = {
    created:'Przyjęte', paid:'Opłacone', queued:'Zlecone do produkcji', production:'W produkcji',
    packing:'Pakowanie', shipped:'Wysłane', delivered:'Dostarczone', rated:'Ocenione',
    cancelled:'Anulowane', refunded:'Zwrócono płatność', open:'Zbieranie ofert',
    accepted:'Wybrano wykonawcę', held:'Płatność zabezpieczona', released:'Odebrane i rozliczone',
    disputed:'Wypłata wstrzymana', closed:'Zamknięte'
  };
  const service = o=>window.WL25?.process==='service'&&o.kind!=='rfq'&&!o.product;
  const labels=o=>service(o)?{...status,queued:'W kolejce',production:'W serwisie',packing:'Kontrola jakości',shipped:'Gotowe do odbioru',delivered:'Odebrane'}:status;
  const kind = {project:'Projekt',direct:'Zakup',rfq:'Zapytanie ofertowe'};
  const row = content => '<div class="o25-row">'+content+'</div>';
  const describe = item => item.needs_price?'Czeka na wycenę':
    item.status==='open'&&!item.accepting?'Przyjmowanie ofert zakończone':labels(item)[item.status]||'Sprawdź stan';

  function progress(item) {
    const rfq = item.kind==='rfq';
    const names = rfq?['Oferty','Wpłata',item.shipping?'Dostawa':'Realizacja','Odbiór']:
      service(item)?['Wpłata','Serwis','Odbiór','Ocena']:['Wpłata',item.product?'Pakowanie':'Realizacja','Dostawa','Ocena'];
    const step = rfq?{open:0,accepted:1,held:2,shipped:2,released:3}:
      {created:0,paid:1,queued:1,production:1,packing:1,shipped:2,delivered:3,rated:3};
    const current = step[item.status];
    if (current===undefined || item.needs_price) return '';
    const done = ['released','rated'].includes(item.status);
    return '<ol class="o25-steps" aria-label="Etapy zamówienia">'+names.map((name,index) =>
      '<li'+(done||index<current?' class="o25-done"':index===current?' aria-current="step"':'')+'>'+name+'</li>'
    ).join('')+'</ol>';
  }

  function details(item) {
    const title = item.kind==='rfq'?'Zapytanie i płatności':'Historia zamówienia';
    const events = item.history.map(event => row('<span>'+esc(labels(item)[event.status])+'</span><time datetime="'+
      esc(event.at)+'">'+esc(date(event.at))+'</time>')).join('');
    return '<details><summary>'+title+'</summary>'+events+'<small>Numer '+esc(item.id)+'</small></details>';
  }

  function info(item) {
    const lines = [];
    if (item.kind==='rfq') {
      lines.push(esc(item.scenario)+' · Liczba ofert '+esc(item.bid_count));
      if (item.accepting) lines.push('Oferty do '+esc(date(item.expires*1000)));
      if (item.shipment) lines.push('Przesyłka '+esc(item.shipment.carrier)+' <b>'+esc(item.shipment.tracking)+'</b>');
      if (item.status==='shipped') lines.push('Po dostawie potwierdź odbiór lub zgłoś problem.');
      if (item.confirmation) lines.push(item.confirmation==='customer'?'Odbiór potwierdzony przez klienta.':
        'Doręczenie potwierdzone przez przewoźnika.');
      if (!item.current) lines.push('Archiwum projektu');
    }
    if (item.eta) lines.push('Planowane zakończenie '+esc(date(item.eta)));
    if (item.rating) lines.push('Twoja ocena <b>'+esc(item.rating)+'/5</b>');
    return lines.length?'<p>'+lines.join('<br>')+'</p>':'';
  }

  function card(item) {
    const rfq = item.kind==='rfq';
    const title = item.title || kind[item.kind]+' #'+item.id.slice(0,8);
    const label = item.status==='shipped'?'Sprawdź odbiór':item.status==='open'?'Zobacz oferty':'Szczegóły zlecenia';
    const amount = Number.isSafeInteger(item.amount_minor)?'<strong>'+esc(price(item))+'</strong>':'';
    const actions = (item.can_pay?button('pay','Symuluj płatność',true):'')+
      (item.can_confirm?button('delivery','Potwierdź odbiór',true):'')+
      (item.can_rate?button('rate','Oceń',true):'')+
      (item.project_id && (!rfq||item.current)?button('open',rfq?label:'Otwórz projekt',rfq):'');
    return '<article data-order="'+esc(item.id)+'" data-kind="'+esc(item.kind)+'" data-status="'+esc(item.status)+'">'+
      row('<small>'+kind[item.kind]+' · '+esc(date(item.created_at))+'</small><span class="o25-state">'+
      esc(describe(item))+'</span>')+row('<h3>'+esc(title)+'</h3>'+amount)+progress(item)+info(item)+details(item)+
      (actions?'<div class="o25-cta">'+actions+'</div><div class="o25-confirm" hidden></div>':'')+'</article>';
  }

  function confirmation(item, op) {
    if (op==='delivery') return '<p>Potwierdź tylko wtedy, gdy masz już zamówienie. To symulacja odbioru.</p>'+
      row(button('received','Tak, zamówienie dotarło',true)+button('cancel','Wróć'));
    if (op==='pay') {
      const method = item.kind==='project'?'<label>Metoda testowa<select name="method">'+
        '<option value="blik">BLIK</option><option value="transfer">Przelew</option>'+
        '<option value="card">Karta</option></select></label>':'';
      return '<p>To symulacja. Z konta nie zostaną pobrane pieniądze.</p>'+method+
        row(button('confirm','Potwierdź '+price(item),true)+button('cancel','Wróć'));
    }
    return '<label>Jak oceniasz realizację?<select name="rating"><option value="">Wybierz ocenę</option>'+
      [5,4,3,2,1].map(n=>'<option value="'+n+'">'+n+' / 5</option>').join('')+
      '</select></label>'+row(button('save-rate','Zapisz ocenę',true)+button('cancel','Wróć'));
  }

  function mount(el,{api, openProject, login, notify=()=>{}, offline=false, home}={}) {
    const root = document.createElement('section');
    root.className='o25';
    root.setAttribute('aria-label','Moje zamówienia');
    root.innerHTML=row('<h2>Moje zamówienia</h2>'+(!offline?button('refresh','Odśwież'):''))+
      '<p class="o25-message" role="status" aria-live="polite"></p><div class="o25-body"></div>';
    el.replaceChildren(root);
    const content = root.lastElementChild, note = root.querySelector('.o25-message');
    let disposed=false, epoch=0, busy=false, result=null;
    const locked = () => offline || navigator.onLine===false;
    const goHome = () => home?button('home','Przejdź do projektów'):'';
    function pending(value) {
      busy=value;
      root.setAttribute('aria-busy',String(value));
      root.querySelectorAll('button, select').forEach(node=>{node.disabled=value;});
    }
    function unavailable(code) {
      result=null;
      note.textContent='';
      if (locked()) content.innerHTML='<p>Połącz się z serwerem firmy, aby sprawdzić zamówienia i oferty. '+
        'W trybie offline możesz obejrzeć przykłady i zmienić projekt bez zapisu.</p>'+goHome();
      else if (code===401) content.innerHTML='<p>Zaloguj się, aby zobaczyć swoje oferty, płatności i dostawy.</p>'+
        (login?button('login','Zaloguj się',true):'');
      else if (code===403) content.innerHTML='<p>Firma wyłączyła podgląd zamówień.</p>'+goHome();
      else content.innerHTML='<p>Nie udało się pobrać zamówień. Sprawdź połączenie i odśwież listę.</p>';
    }
    function render() {
      const {items, drafts, has_more, offset} = result;
      let html = items.length?'<div class="o25-grid">'+items.map(card).join('')+'</div>':'';
      if (offset||has_more) html+=row((offset?button('back','Poprzednie'):'')+
        (has_more?button('next','Następne'):''));
      if (drafts.length) html+='<div class="o25-drafts"><h3>Projekty do zamówienia</h3>'+
        '<p>Otwórz projekt, sprawdź wycenę i wybierz sposób zamówienia.</p>'+
        drafts.map(draft=>'<div data-draft="'+esc(draft.id)+'">'+
          button('draft',draft.title||'Projekt #'+draft.id.slice(0,8))+'</div>').join('')+'</div>';
      else if (!items.length&&!offset) html+='<p>Nie masz jeszcze zamówień. Wybierz projekt i sprawdź wycenę.</p>'+goHome();
      content.innerHTML=html;
    }
    async function refresh(offset=0, message='') {
      if (disposed) return;
      const ticket=++epoch;
      result=null;
      content.replaceChildren();
      if (locked()) {pending(false); unavailable(); return;}
      pending(true);
      note.textContent='Pobieranie zamówień…';
      try {
        const response=await api('/my-orders?offset='+offset);
        if (disposed||ticket!==epoch) return;
        if (locked()) {unavailable(); return;}
        result=response;
        render();
        note.textContent=message;
      } catch (err) {
        if (!disposed&&ticket===epoch) unavailable(err.status);
      } finally {
        if (!disposed&&ticket===epoch) pending(false);
      }
    }
    async function save(item, action, box) {
      const project=item.kind==='project', pay=action==='pay';
      const path=project&&action!=='confirm'?'/team/projects/'+encodeURIComponent(item.project_id):
        '/my-orders/'+encodeURIComponent(item.id);
      const body={version:pay&&project?item.project_version:item.version};
      if (pay) {
        body.expected_minor=item.amount_minor;
        if (project) body.method=box.querySelector('select').value;
      } else if (action==='rate') {
        const select=box.querySelector('select');
        body.rating=Number(select.value);
        if (!body.rating) {note.textContent='Wybierz ocenę od 1 do 5.'; select.focus(); return;}
      }
      const ticket=++epoch, offset=result.offset;
      pending(true);
      let message;
      try {
        await api(path+'/'+action,{method:'POST',body});
        message=pay?'Zarejestrowano płatność testową.':action==='confirm'?'Potwierdzono odbiór.':'Dziękujemy za ocenę.';
      } catch (err) {
        message=err.status===409?'Stan się zmienił. Sprawdź aktualne dane przed ponownym potwierdzeniem.':
          'Nie udało się potwierdzić operacji. Sprawdź stan zamówienia.';
      }
      // A lost response must never trigger automatic replay of a write.
      if (!disposed&&ticket===epoch) await refresh(offset,message);
    }
    async function click(event) {
      const btn=event.target.closest('button[data-op]');
      if (!btn||busy||disposed) return;
      const op=btn.dataset.op;
      if (op==='home') return home();
      if (op==='login') return login();
      if (op==='refresh'||locked()) return refresh();
      if (!result) return;
      if (op==='next') return refresh(result.offset+result.limit);
      if (op==='back') return refresh(Math.max(0,result.offset-result.limit));
      if (op==='draft') return openProject(btn.closest('[data-draft]').dataset.draft,false);
      const box=btn.closest('[data-order]');
      const item=box&&result.items.find(entry=>entry.id===box.dataset.order);
      if (!item) return;
      if (op==='open') return openProject(item.project_id,item.kind==='rfq');
      const cta=box.querySelector('.o25-cta'), form=box.querySelector('.o25-confirm');
      if (op==='pay'||op==='rate'||op==='delivery') {
        cta.hidden=true;
        form.hidden=false;
        form.innerHTML=confirmation(item,op);
        form.querySelector('select,button').focus();
      } else if (op==='cancel') {
        note.textContent='';
        cta.hidden=false;
        form.hidden=true;
        form.replaceChildren();
        cta.querySelector('button').focus();
      } else if (op==='confirm'&&item.can_pay) await save(item,'pay',form);
      else if (op==='received'&&item.can_confirm) await save(item,'confirm',form);
      else if (op==='save-rate'&&item.can_rate) await save(item,'rate',form);
    }
    const handler = event => click(event).catch(()=>{if(!disposed)notify('Nie udało się otworzyć widoku.');});
    const disconnect = () => {if (!disposed) {epoch++; pending(false); unavailable();}};
    root.addEventListener('click',handler);
    window.addEventListener('offline',disconnect);
    return {
      ready: refresh(),
      refresh:()=>refresh(),
      destroy(){
        disposed=true; epoch++; result=null;
        window.removeEventListener('offline',disconnect);
        root.removeEventListener('click',handler);
        root.remove();
      }
    };
  }
  window.Orders25={mount};
})();

;
/* Operator panel. Secrets live on the server. Every action uses the host's tenant-aware transport. */
(() => {
  'use strict';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c]);
  const money = (minor, currency='PLN') =>
    (minor / 100).toLocaleString('pl-PL', {style:'currency', currency});
  const date = value => new Date(value).toLocaleString('pl-PL', {dateStyle:'short',timeStyle:'short'});
  const labels = {
    created:'Przyjęte', paid:'Opłacone', queued:'Zlecone do produkcji', production:'W produkcji',
    packing:'Pakowanie', shipped:'Wysłane', delivered:'Dostarczone', rated:'Ocenione',
    cancelled:'Anulowane', refunded:'Zwrot'
  };
  const actions = {
    queued:'Zleć produkcję', production:'Rozpocznij produkcję',
    packing:'Przekaż do pakowania', shipped:'Oznacz jako wysłane'
  };
  const service = o=>window.WL25?.process==='service'&&o.kind!=='buy';
  const stages = o=>service(o)?{...labels,queued:'W kolejce',production:'W serwisie',packing:'Kontrola jakości',shipped:'Gotowe do odbioru',delivered:'Odebrane'}:labels;
  const serviceActions={queued:'Dodaj do kolejki',production:'Rozpocznij serwis',packing:'Sprawdź wykonanie',shipped:'Przekaż do odbioru'};
  const sections = {orders:'Zlecenia', stock:'Magazyn', sources:'Integracje'};
  const btn = (key,title,attr='') => '<button type="button" data-b25="'+key+'" '+attr+'>'+esc(title)+'</button>';
  const badge = text => '<span class="b25-tag">'+esc(text)+'</span>';
  const row = value => '<div class="b25-row">'+value+'</div>';
  const pageSize = 8;
  function paging(offset, more) {
    return row((offset ? btn('back','Poprzednie') : '')+(more ? btn('next','Następne') : ''));
  }

  // PLN input in major units. Always send integer minor units to the API.
  function toMinor(value){
    const match=/^(\d{1,8})(?:[,.](\d{1,2}))?$/.exec(String(value).trim());
    return match ? Number(match[1])*100+Number((match[2]||'').padEnd(2,'0')) : 0;
  }
  function mount(el,{api:send,tenant,offline=false}={}) {
    let section='orders', orders=[], offset=0, query='', user='', health=null;
    let pending=null, loading=false, disposed=false;
    const root = document.createElement('section');
    root.className='b25';
    root.setAttribute('aria-label','Panel firmy');
    el.replaceChildren(root);
    root.innerHTML='<div class="b25-alert" role="status" aria-live="polite"></div><div class="b25-body"></div>';
    const alert=root.firstElementChild, body=root.lastElementChild;
    const message = (text='',error=false) => {
      alert.textContent=text;
      alert.classList.toggle('b25-error',error);
    };
    const locked = () => offline || navigator.onLine===false;
    async function api(path,options){
      if(disposed || locked()) throw new Error();
      const response=await send(path,options);
      if(disposed || locked()) throw new Error();
      return response;
    }
    const forget = () => {
      section='orders'; orders=[]; offset=0; query=''; user=''; health=null; pending=null;
    };
    function loginForm(){
      forget();
      body.innerHTML='<form class="b25-login" data-b25-form="login"><h3>Konto firmy</h3>'+
        '<p>Obsługuj zlecenia i sprawdzaj magazyn firmy <b>'+esc(tenant)+'</b>.</p>'+
        '<label>E-mail firmy<input type="email" name="email" autocomplete="username" maxlength="160" required></label>'+
        '<label>Hasło<input type="password" name="password" autocomplete="current-password" minlength="12" maxlength="128" required></label>'+
        '<button type="submit" class="b25-main">Zaloguj się</button></form>';
    }
    function unavailable(text){
      forget();
      body.innerHTML='<h3>Panel firmy</h3><p>'+esc(text)+'</p>'+(offline?'':btn('refresh','Spróbuj ponownie'));
    }
    function shell(content){
      body.innerHTML=row('<small>'+esc(user)+'</small>'+btn('logout','Wyloguj'))+
        '<div class="b25-tabs" role="group" aria-label="Widok firmy">'+
        Object.entries(sections).map(([id,name])=>btn(id,name,'aria-pressed="'+(section===id)+'"')).join('')+
        '</div>'+row('<small>API połączone'+(health.mocks?' · Tryb testowy':'')+'</small>'+btn('refresh','Odśwież'))+
        '<div class="b25-content">'+content+'</div>';
    }
    // Never replay a write after an interrupted request. Refresh authoritative state first.
    async function run(task, action=''){
      if(disposed || loading) return;
      message();
      if(locked()){
        unavailable('Tryb offline. Połącz się z serwerem firmy, aby sprawdzić dane. Zmiany nie są kolejkowane.');
        return;
      }
      loading=true;
      body.setAttribute('aria-busy','true');
      body.inert=true;
      message('Łączenie z firmą…');
      try {
        await task();
        if(alert.textContent==='Łączenie z firmą…') message();
      } catch(e) {
        if(disposed) return;
        if(e.status===401 || e.status===403 || action==='login' && e.status===422) {
          const expired=!!user;
          loginForm();
          if(e.status===403) message('Sprawdź, czy korzystasz z właściwego konta i adresu firmy.',true);
          else if(action==='login' || expired) message(expired?'Sesja wygasła. Zaloguj się ponownie.':'Sprawdź e-mail i hasło.',true);
          else message();
        } else {
          const reason=e.status===409?'Dane uległy zmianie. Pobierz aktualną wersję.':
            e.status===429?'Zbyt wiele prób. Spróbuj ponownie później.':
            action==='write'?'Nie udało się potwierdzić wyniku. Sprawdź bieżący stan przed kolejną próbą.':
            'Nie udało się pobrać danych. Sprawdź połączenie z API firmy.';
          message(reason,true);
          pending=null;
          if(user && health) shell('<p>Sprawdź dane ponownie przyciskiem „Odśwież”.</p>');
          else unavailable('Panel wymaga połączenia z API.');
        }
      } finally {
        loading=false;
        body.inert=false;
        body.removeAttribute('aria-busy');
      }
    }
    function orderCard(o,index){
      const attr='data-index="'+index+'"';
      const action=Object.hasOwn(actions,o.next_status) && o.payment==='paid' ? (service(o)?serviceActions:actions)[o.next_status] : null;
      let controls=action ? btn('advance',action,attr+' class="b25-main"') : '';
      if(o.needs_price) controls='<form data-b25-form="price" '+attr+'>'+
          '<label>Razem w zł<input name="total" maxlength="11" inputmode="decimal" placeholder="0,00" required></label>'+
          (o.kind==='both'?'<label>W tym usługa w zł<input name="service" maxlength="11" inputmode="decimal" placeholder="0,00" required></label>':'')+
          '<button type="submit">Sprawdź wycenę</button></form>';
      else if(o.status==='created') controls='<p>Oczekuje na płatność klienta.</p>';
      else if(o.status==='shipped') controls='<p>Oczekuje na potwierdzenie odbioru.</p>';
      const history=o.history.map(h=>'<li>'+esc(stages(o)[h.status])+' · '+esc(date(h.at))+'</li>').join('');
      return '<article>'+row('<small>#'+esc(o.id.slice(0,8))+' · '+esc(date(o.created_at))+'</small>'+badge(stages(o)[o.status]))+
        '<h4>'+esc(o.title)+'</h4><strong>'+(o.needs_price?'Do wyceny':esc(money(o.amount_minor,o.currency)))+'</strong>'+
        (o.eta?'<p>Planowane zakończenie · '+esc(date(o.eta))+'</p>':'')+
        '<details><summary>Historia i szczegóły</summary><small>'+esc(o.id)+'</small>'+
        (o.notes?'<p>'+esc(o.notes)+'</p>':'')+'<ul>'+history+'</ul>'+
        (health.mocks?btn('receipts','Potwierdzenia ERP i CRM',attr)+'<div data-receipts="'+index+'"></div>':'')+
        '</details><div class="b25-controls">'+controls+'</div></article>';
    }
    async function loadOrders(){
      const result=await api('/orders?limit='+(pageSize+1)+'&offset='+offset);
      orders=result.items.slice(0,pageSize);
      shell((orders.map(orderCard).join('') || '<p>Brak zleceń na tej stronie.</p>')+
            paging(offset,result.items.length>pageSize));
    }
    async function receipts(index){
      const {items}=await api('/receipts?order_id='+encodeURIComponent(orders[index].id));
      body.querySelector('[data-receipts="'+index+'"]').innerHTML='<p>Symulacja odbioru zdarzeń</p>'+
        (items.length?'<ul>'+items.map(x=>'<li>'+esc(x.source.toUpperCase())+' · '+
          esc(labels[x.order_status])+' · '+esc(date(x.received_at))+'</li>').join('')+'</ul>':'<p>Brak potwierdzeń.</p>');
    }
    async function loadStock(){
      const [{items,revision,updated},catalog]=await Promise.all([
        api('/catalog/warehouses'),api('/catalog?limit='+pageSize+'&offset='+offset+'&q='+encodeURIComponent(query))
      ]);
      const warehouse=items.map(w=>'<li><b>'+esc(w.material)+' · '+esc(w.stock)+'</b><br><small>'+
          esc(w.warehouse)+' · '+esc(w.source)+' · '+esc(money(w.unit_minor))+' · '+esc(w.days)+' dni</small></li>').join('');
      const products=catalog.items.map(p=>'<article>'+row('<small>'+esc(p.source)+' · '+esc(p.sku)+'</small>'+
        (p.demo?badge('Demo'):''))+'<h4>'+esc(p.title)+'</h4>'+row('<b>'+esc(money(p.price_minor,p.currency))+'</b>'+
        '<small>'+(p.stock===null?'Stan nieznany':esc(p.stock)+' szt.')+'</small>')+'</article>').join('');
      shell('<details><summary>Materiały firmy ('+items.length+')</summary>'+
        (warehouse?'<small>Wersja '+revision+(updated?' · '+esc(date(updated)):'')+'</small><ul>'+warehouse+'</ul>':
          '<p>Firma nie zaimportowała jeszcze stanów magazynowych.</p>')+
        '</details><h3>Katalog ('+catalog.total+')</h3>'+
        '<form data-b25-form="search"><label>Nazwa lub SKU<input type="search" maxlength="128" name="q" value="'+esc(query)+'"></label>'+
        '<button type="submit">Szukaj</button></form>'+
        (products || '<p>Brak wyników. Sprawdź wyszukiwanie i źródła w zakładce Integracje.</p>')+
        paging(offset,offset+pageSize<catalog.total));
    }
    async function loadSources(){
      const {items}=await api('/integrations');
      const available=items.filter(s=>s.enabled && s.configured && s.mode!=='import' && !['erp','crm'].includes(s.id));
      const modes={mock:'Symulacja',live:'API',import:'Import pliku'};
      const cards=items.map(s=>{
        const state=!s.enabled?'Wyłączone':!s.configured?'Brak konfiguracji':s.last_error?'Błąd synchronizacji':'Włączone';
        const feed=!['erp','crm'].includes(s.id);
        return '<article>'+row('<h4>'+esc(s.label)+'</h4>'+badge(state))+
          '<small>'+esc(modes[s.mode])+(feed?' · Pozycje w indeksie '+s.indexed:' · Zdarzenia zamówień')+'</small>'+
          (feed && s.last_sync?'<p>Ostatni import · '+esc(date(s.last_sync))+'</p>':'')+'</article>';
      }).join('');
      shell('<h3>Źródła firmy</h3>'+(available.length?
        '<div class="b25-controls">'+btn('sync','Synchronizuj katalog','class="b25-main"')+'</div>':
        '<p>Brak aktywnych źródeł do synchronizacji.</p>')+cards);
    }
    async function load(){
      pending=null;
      orders=[];
      await ({orders:loadOrders,stock:loadStock,sources:loadSources})[section]();
    }
    async function session(){
      const account=await api('/session');
      if(account.slug!==tenant) throw Object.assign(new Error(),{status:403});
      user=account.email;
      health=await api('/health');
      if(!health.ok) throw new Error();
      await load();
    }
    const refresh=()=>run(session);
    function cancel(){
      if(pending){
        const {controls,original}=pending;
        pending=null;
        controls.replaceChildren(...original);
      }
    }
    function confirm(button,action,index,price){
      cancel();
      const order=orders[index];
      if(action==='advance' && (!order || order.payment!=='paid' || !Object.hasOwn(actions,order.next_status))) return;
      const controls=button.closest('.b25-controls');
      pending={action,order,price,controls,original:[...controls.childNodes]};
      const question=action==='price'?'Przekazać klientowi ostateczną cenę '+money(price.amount_minor)+
          (order.kind==='both'?' (w tym usługa '+money(price.service_minor)+')':'')+'?':
        action==='advance'?'Zmienić etap na „'+stages(order)[order.next_status]+'”?':
        'Pobrać aktualne produkty z aktywnych źródeł i zastąpić ich poprzednie wpisy w katalogu?';
      controls.innerHTML='<p>'+esc(question)+'</p>'+
        row(btn('cancel','Wróć')+btn('apply','Potwierdź','class="b25-main"'));
      controls.querySelector('button').focus();
    }
    async function apply(){
      const {action,order,price}=pending;
      pending=null;
      let info,error=false;
      if(action==='price'){
        await api('/orders/'+encodeURIComponent(order.id)+'/price',{method:'POST',body:price});
        info='Klient może teraz zobaczyć ostateczną cenę zlecenia.';
      } else if(action==='advance'){
        const changed=await api('/orders/'+encodeURIComponent(order.id)+'/advance',
          {method:'POST',body:{version:order.version,status:order.next_status}});
        info='Zapisano etap „'+stages(changed)[changed.status]+'”.';
      } else {
        const r=await api('/sync',{method:'POST'});
        const stale=r.items.filter(s=>s.status==='stale').length;
        info='Pozycje wczytane · '+r.indexed+'. Błędy · '+r.failed+'. Pominięte źródła · '+stale+'.';
        error=!!(stale || r.failed);
      }
      await load();
      message(info,error);
    }
    body.addEventListener('click',event=>{
      const button=event.target.closest('button[data-b25]');
      if(!button || loading || disposed) return;
      const action=button.dataset.b25, index=Number(button.dataset.index);
      if(action==='refresh') refresh();
      else if(action==='logout') run(async()=>{
        await api('/logout',{method:'POST'});
        loginForm();
        message('Wylogowano z konta firmy.');
      },'write');
      else if(Object.hasOwn(sections,action)){
        section=action; offset=0; query='';
        run(load);
      } else if(action==='next' || action==='back'){
        offset=Math.max(0,offset+(action==='next'?pageSize:-pageSize));
        run(load);
      } else if(action==='advance' || action==='sync') confirm(button,action,index);
      else if(action==='cancel') cancel();
      else if(action==='apply' && pending) run(apply,'write');
      else if(action==='receipts') run(()=>receipts(index));
    });
    body.addEventListener('submit',event=>{
      event.preventDefault();
      if(loading || disposed) return;
      const form=event.target;
      const fields=new FormData(form);
      if(form.dataset.b25Form==='login'){
        form.elements.password.value='';
        run(async()=>{
          await api('/login',{method:'POST',body:{slug:tenant,email:fields.get('email').trim(),password:fields.get('password')}});
          await session();
        },'login');
      } else if(form.dataset.b25Form==='price'){
        const index=Number(form.dataset.index),order=orders[index];
        const total=toMinor(fields.get('total'));
        const service=order.kind==='buy'?0:order.kind==='both'?toMinor(fields.get('service')):total;
        if(!total || order.kind==='both' && !(service>0 && service<total)){
          message('Podaj dodatnią kwotę z dokładnością do grosza. W zestawie usługa musi kosztować mniej niż całość.',true);
          return;
        }
        message();
        confirm(form,'price',index,{amount_minor:total,service_minor:service,version:order.version});
      } else if(form.dataset.b25Form==='search'){
        query=fields.get('q').trim(); offset=0;
        run(load);
      }
    });
    function disconnected(){
      if(disposed) return;
      message(loading?'Utracono połączenie. Po powrocie do sieci sprawdź stan ostatniej operacji.':'',true);
      unavailable('Tryb offline. Aby zobaczyć bieżące dane firmy, połącz się z serwerem.');
    }
    if(!offline) window.addEventListener('offline',disconnected);
    function destroy(){
      disposed=true;
      window.removeEventListener('offline',disconnected);
      forget();
      root.remove();
    }
    return {ready:refresh(),refresh,destroy};
  }
  window.Business25=Object.freeze({mount});
})();

;
/* Shared navigation for installed and browser clients. */
(() => {
 'use strict';
 const $=id=>document.getElementById(id);
 const portable=c=>c.version==='34.0.0'||c.version==='27.99.0';
 const items={
  home:['Kreator','M3 8l9-5 9 5v9l-9 5-9-5z M3 8l9 5 9-5 M12 13v9'],
  projects:['Projekty','M3 6a2 2 0 012-2h5l2 3h7a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z M4 10h16'],
  offers:['Oferty','M3 6a2 2 0 012-2h14a2 2 0 012 2v12a2 2 0 01-2 2H5a2 2 0 01-2-2z M3 7l9 6 9-6'],
  orders:['Zamówienia','M7 5H5a2 2 0 00-2 2v13h18V7a2 2 0 00-2-2h-2 M8 3h8v4H8z M8 13l3 3 6-6'],
  business:['Firma','M3 21h18 M5 21V5l10-2v18 M15 10h5v11 M9 8h2 M9 12h2 M9 16h2']
 };
 let launch;
 const go=(...p)=>launch?.(...p);
 const shell=['desktop','android'].includes(new URLSearchParams(location.search).get('shell'));
 const retry=()=>{
  const b=document.createElement('button');b.textContent='Połącz ponownie';b.className='outline22';
  b.onclick=()=>location.reload();return b;
 };
 const notice=(message,canRetry=true)=>{
  const n=$('notice25');n.hidden=false;
  n.replaceChildren(message);if(canRetry)n.append(retry());
 };
 function error(e){
  $('mode22').textContent='Brak dostępu';
  notice(e?.message||'Nie można otworzyć aplikacji.');
  document.querySelector('main').hidden=true;
 }
 async function connect(c){
  const dir='/s/'+c.slug+'/app/',offline=window.WL25_OFFLINE||location.protocol==='file:';
  window.WL25_URL=(offline||shell?c.origin:location.origin)+dir;
  if(portable(c)){
   window.WL25_URL=c.origin+'/zakupy/'+c.slug;
   if(!offline&&!shell&&navigator.serviceWorker){
    navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).catch(()=>{});
   }
   window.WL25_OFFLINE=true;
   return null;
  }
  if(offline)return null;
  if(![dir,dir+'index.html'].includes(location.pathname))throw Error('Otwórz aplikację pod właściwym adresem firmy.');
  if(!shell&&navigator.serviceWorker){
   navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).catch(()=>{});
  }
  const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),5000);
  let r;
  try{
   r=await fetch('/api/v1/experience',{headers:{'X-SW21':'1','X-Tenant':c.slug},
     credentials:'same-origin',cache:'no-store',redirect:'error',signal:ctl.signal});
  }catch{return null;}finally{clearTimeout(timer);}
  if([502,503,504].includes(r.status))return null;
  if(!r.ok)throw Error('Serwer nie udostępnia profilu tej firmy ('+r.status+').');
  const spec=await r.json();
  if(!Array.isArray(spec.views))throw Error('Serwer zwrócił niezgodny profil.');
  return spec;
 }
 function mount(ctx){
  const {config:c,offline}=ctx,nav=$('nav25');
  let active=null, panel=null;
  $('logo22').onclick=e=>{e.preventDefault();go('home');};
  $('fine25').textContent=offline?'Wyceny lokalne są orientacyjne. Zapisz projekt jako SVGDoc przed wyjściem.':
   $('mode22').textContent==='Demo'?'Środowisko testowe. Płatności, dostawy i synchronizacje korzystają z danych demonstracyjnych.':c.name;
  if(offline){
   if(portable(c)){
    const a=document.createElement('a');
    a.id='store28';a.href=window.WL25_URL;a.rel='noopener noreferrer';
    a.textContent='Sklep i zamówienia ↗';
    if(new URLSearchParams(location.search).get('shell')!=='android')a.target='_blank';
    $('account22').hidden=true;
    $('mode22').textContent='Edytor';
    document.body.classList.add('portable28');
    $('account22').before(a);
// Portable clients keep the editor and credentials separate. No silent uploads.
const portal34 = new URL(a.href);
$('mode22').textContent = 'Demo';
a.title = 'Wymaga wdrożenia sklepu na '+portal34.host;
const info34 = $('fine25');
info34.textContent = 'Wersja 34 · Edycja działa lokalnie. Zakupy i współpraca wymagają wdrożenia na '+portal34.host+'. Otwarcie sklepu nie przesyła projektu.';
const web34 = !shell && location.protocol === 'https:' && location.origin === c.origin &&
  location.pathname.startsWith('/s/'+c.slug+'/app/');
if(web34){
  const button = document.createElement('button');
  const results = document.createElement('p');
  results.setAttribute('role','status');
  button.className = 'outline22';
  button.id = 'prices34';
  button.type = 'button';
  button.textContent = 'Sprawdź ceny w sklepie';
  info34.append(document.createElement('br'),button,results);
  button.onclick = async () => {
    const ctl=new AbortController(), timer=setTimeout(()=>ctl.abort(),8000);
    button.disabled=true;
    results.textContent='Pobieram aktualny katalog…';
    try {
      const r=await fetch('/api/p1/commerce/'+c.slug+'/catalog',{credentials:'omit',cache:'no-store',redirect:'error',signal:ctl.signal});
      if(!r.ok)throw Error();
      const book=await r.json();
      if(book.slug!==c.slug||!Array.isArray(book.items)||!book.items.length)throw Error();
      const txt=book.items.slice(0,12).map(row=>{
        if(typeof row.name!=='string'||!Number.isSafeInteger(row.price_grosz)||row.price_grosz<1||!Number.isSafeInteger(row.stock))throw Error();
        const value=(row.price_grosz/100).toLocaleString('pl-PL',{style:'currency',currency:'PLN'});
        return row.name+' · '+value+(row.stock>0?'':' · chwilowo niedostępne');
      });
      results.textContent=txt.join('  /  ');
    }catch{
      results.textContent='Nie udało się potwierdzić cen. Możesz dalej edytować projekt offline.';
    }finally{
      clearTimeout(timer);
      button.disabled=false;
    }
  };
}

    nav.hidden=true;
   }else if(!window.WL25_OFFLINE)notice('Tryb offline. Zapisz szkic w SVGDoc przed ponownym połączeniem.');
   else notice('Tryb offline. Otwórz aplikację firmy, aby złożyć zamówienie.',false);
  }else{
   addEventListener('offline',()=>notice('Brak sieci. Nie wysłano zmian automatycznie.',false));
   addEventListener('online',()=>notice('Sieć jest dostępna. Sprawdź status przed ponowieniem operacji.',false));
  }
  const pages=portable(c)?['home']:c.pages.filter(p=>p==='home'||ctx[p]);
  for(const p of pages){
   const b=document.createElement('button');b.type='button';b.id='nav-'+p+'25';
   b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+items[p][1]+'"/></svg>'+items[p][0];
   b.onclick=()=>go(p);nav.append(b);
  }
  launch=(page,internal=false)=>{
   if(!pages.includes(page)&&!internal&&page!=='projects')return;
   if(active===page&&panel){panel.refresh().catch(e=>notice(e.message,false));return;}
   if(active!==page){panel?.destroy?.();panel=null;}
   active=page;
   for(const b of nav.children){
    if(b.id==='nav-'+page+'25')b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
   }
   document.body.dataset.page=page;
   $('orders25').hidden=page!=='orders';$('business25').hidden=page!=='business';
   $('accountArea22').hidden=page!=='projects';
   if(page!=='offers')$('quotes24').hidden=true;
   if(page==='home'&&!$('back24').hidden&&$('entry22').hidden&&ctx.catalog)$('entry22').hidden=$('examples22').hidden=false;
   if(page==='orders'||page==='business'){
    const view=page==='business'?window.Business25:window.Orders25;
    panel=view.mount($(page+'25'),ctx);
    panel.ready.catch(e=>notice(e.message,false));
   }
   if(page==='offers'&&!internal){ctx.showMarket();return;}
   if(page==='projects')$('accountArea22').scrollIntoView({block:'start'});
   else if(!internal)window.scrollTo(0,0);
  };
  $('account22').disabled=false;
  if(!ctx.projects&&!offline)$('account22').hidden=true;
  go('home');
  const startPanel=new URLSearchParams(location.search).get('panel');
  if(!offline&&!location.hash&&pages.includes(startPanel)&&startPanel!=='home'){
   setTimeout(()=>go(startPanel),0);
  }
 }
 window.addEventListener('beforeinstallprompt',e=>{
  if(shell)return;
  e.preventDefault();
  const b=$('install25');b.hidden=false;b.onclick=async()=>{b.hidden=true;await e.prompt();};
 });
 window.Shell25=Object.freeze({mount,go,connect,error});
})();

;
(async () => {
'use strict';
const by=id=>document.getElementById(id+'22'), esc=x=>String(x??'').replace(/[<>"'&]/g,k=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'})[k]);
const paths={
 user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a6 6 0 0 1 6-5h4a6 6 0 0 1 6 5v2',
 out:'M6 18 18 6M7 6h11v11',arrow:'M3 12h17M13 5l7 7-7 7',left:'M21 12H4M11 5l-7 7 7 7',
 mic:'M9 5a3 3 0 1 1 6 0v7a3 3 0 1 1-6 0zM5 10v2a7 7 0 0 0 14 0v-2m-7 9v3',
 sound:'M3 9h4l5-4v14l-5-4H3ZM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14',
 camera:'M2 8q0-2 2-2h3l2-3h6l2 3h3q2 0 2 2v10q0 2-2 2H4q-2 0-2-2ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 file:'m9 12 6-6a4 4 0 0 1 6 6l-8 8a6 6 0 1 1-9-9l9-9M8 13l-1 1a2 2 0 0 0 3 3l8-8',
 screen:'M2 4h20v13H2ZM8 21h8m-4-4v4M9 10l3-3 3 3m-3-3v7',
 close:'M6 6l12 12M18 6 6 18',pause:'M9 5v14m6-14v14',play:'M6 4v16l13-8Z',tick:'M4 12l5 5L20 6'
};
const icon=k=>'<svg class="icon22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(x=>x.innerHTML=icon(x.dataset.icon));
const wl=window.WL25;
let connection;
if(wl){
 try{connection=await window.Shell25.connect(wl);}
 catch(e){window.Shell25.error(e);return;}
}
const live=wl?!!connection:!!window.SW22_LIVE, tenant=wl?.slug||location.pathname.match(/^\/s\/([a-z0-9-]+)\//)?.[1]||'pracownia';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const go=id=>by(id).scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'});
const money=n=>new Intl.NumberFormat('pl-PL',{style:'currency',currency:'PLN'}).format(n/100);
const theme=t=>View22.theme(t), rules=window.RULES22;
let workflow=null,spec={},cfg={},items=[],results=[],filter='',chosen,step=0,stopped=reduced,playing='',user=null,team,selected=null;
let inputPhoto='',attachment='',hints={},sort='',hintId='',transcript=false,analysis=0,revision=0,drag=null,spin=0;
const view=k=>spec.views?.includes(k),allowed=k=>spec.fields?.includes(k);
const itemOf=id=>items.find(i=>i.id===id);
const values=t=>Object.fromEntries(t.fields.map(f=>[f.key,f.value]));
const notify=msg=>{
 by('msg').textContent=msg||'';
 if(!by('accountArea').hidden&&by('teamNote'))by('teamNote').textContent=msg||'';
 if(!by('edit').hidden)by('editMsg').textContent=msg||'';
};
async function api(path,opts={}){
 if(!live)throw Error('Uruchom serwer, aby użyć tej funkcji.');
 const headers={'X-SW21':'1','X-Tenant':tenant,...opts.headers};
 let body=opts.body;
 if(body!==undefined&&body!==null&&!(body instanceof FormData)){headers['Content-Type']='application/json';body=JSON.stringify(body);}
 const r=await fetch('/api/v1'+path,{redirect:'error',...opts,headers,body,credentials:'same-origin',cache:'no-store'});
 const data=await r.json().catch(()=>({}));
 if(!r.ok){const e=new Error(typeof data.detail==='string'?data.detail:'Nie udało się wykonać operacji. Spróbuj ponownie.');e.status=r.status;e.code=r.headers.get('X-SW-Error');throw e;}
 return data;
}
const normalize=s=>s.toLowerCase().replace(/ł/g,'l').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function localMatch(text){
 const plain=normalize(text).replace(/[:=]/g,' '),words=[...new Set(plain.match(/[a-z0-9]+/g)||[])];
 const points=t=>words.reduce((n,w)=>n+5*Number((rules.intents[t.id]||[]).some(k=>w.startsWith(k)))+Number(w.length>2&&normalize([t.title,...t.tags].join(' ')).includes(w)),0);
 const list=items.map(t=>[points(t),t]).sort((a,b)=>b[0]-a[0]);
 let normalized=plain;
 const match=list.filter(([s])=>s>0).map(([,t])=>t),params={};
 if(match[0]?.id==='washer')for(const forms of Object.values(rules.appliance)){
   normalized=normalized.replace(new RegExp('pralk[a-z]* (?:o |ma )?(?:'+forms.join('|')+')\\b','g'),forms[0]+' pralki');
 }
 for(const f of match[0]?.fields||[]){
   const labels=[...(rules.parameters[f.key]||[]),normalize(f.label).replace(/[^a-z0-9 ]/g,'')].filter(Boolean);
   const re=new RegExp('(?:^|[^a-z])(?:'+labels.join('|')+')(?: +(?:ma |to |na )?)?([0-9]{1,6}) *(cm|mm|m\\b)?');
   const alt={qty:'szt|pokoj|stanowisk',diagonal:'cal',shelves:'polk|polek',weight:'kg'};
   const m=normalized.match(re)||(alt[f.key]?plain.match(new RegExp('([0-9]{1,4}) *(?:'+alt[f.key]+')')):null);
   if(m){let val=Number(m[1]);if(f.unit==='mm')val*=({cm:10,m:1000})[m[2]]||1;if(val>=f.min&&val<=f.max&&(val-f.min)%f.step===0)params[f.key]=val;}
 }
 const sort=Object.keys(rules.sort).find(k=>words.some(w=>rules.sort[k].some(x=>w.startsWith(x))))||'';
 const route=Object.keys(rules.routes).find(k=>spec.modules.includes(k)&&rules.routes[k].some(word=>(' '+plain).includes(' '+word)));
 return {items:match,matched:!!match.length,params,sort,route};
}
function writePrompt(text){
 const input=by('prompt');input.value=text.slice(0,4000);input.style.height='auto';input.style.height=(input.scrollHeight+3)+'px';
}
const routeLabels={convert:'Konwertuj plik',edit:'Edytuj plik',design:'Projekt 3D i CNC',buy:'Sklep',track:'Śledź zamówienie',both:'Produkt z projektem'};
function applyMatch(data,explicit){
 if(wl&&explicit&&data.route==='track'&&wl.pages.includes('orders')&&spec.modules.includes('track')){window.Shell25.go('orders');return;}
 if(!wl&&explicit&&data.route&&routeLabels[data.route]){
   if(!live||!user){
     showAccount();notify('Narzędzie „'+routeLabels[data.route]+'” wymaga wersji serwerowej i konta klienta.');
   }else{
     notify('Wybierz narzędzie, by kontynuować. ');
     const link=document.createElement('a');link.textContent=routeLabels[data.route]+' ↗';link.href='sklep.html?view='+data.route;by('msg').append(link);
   }
   return;
 }
 playing='';
 const hits=data.items.map(i=>itemOf(i.id)).filter(Boolean);
 if(data.matched&&hits.length){
   results=hits;hintId=hits[0].id;hints=data.params||{};sort=data.sort||'';chosen=hits[0];filter='';step=0;
 }else{results=items;filter='';chosen=items[0];hintId='';hints={};sort='';}
 gallery();tour();
 if(explicit){
   let msg=hintId?'Dopasowano wzór „'+chosen.title+'”. '+(Object.keys(hints).length?'Sprawdź odczytane wymiary.':'Możesz go teraz zmienić.'):'Wybierz najbliższy wzór z listy.';
   if(data.reason==='vision')msg='Model zaproponował „'+chosen.title+'”. Potwierdź dopasowanie i wymiary.';
   if(inputPhoto&&data.reason!=='vision')msg+=' Zdjęcie jest podglądem. Wpisz nazwę przedmiotu lub wybierz jego kategorię.';
   if(!inputPhoto&&by('llm').checked&&!['model','vision'].includes(data.reason))msg+=' Użyto lokalnych reguł.';
   notify(msg);
   if(hintId&&view('editor'))openTemplate(hintId);
   else go('examples');
 }
}
let debounce;
window.addEventListener('pageshow',e=>{if(e.persisted&&live)location.reload();});
window.addEventListener('storage',e=>{if(!live&&e.key==='application22.deployment'&&!selected)location.reload();});
by('prompt').oninput=e=>{
 analysis++;writePrompt(e.target.value);clearTimeout(debounce);
 debounce=setTimeout(()=>{if(by('prompt').value.trim())applyMatch(localMatch(by('prompt').value),false);else clearSearch();},200);
};
by('prompt').onfocus=()=>by('form').classList.add('typing22');
by('prompt').onblur=()=>by('form').classList.remove('typing22');
by('form').onsubmit=async e=>{
 window.Stats24?.track('search');
 e.preventDefault();clearTimeout(debounce);
 const current=++analysis,text=by('prompt').value.trim()||attachment;
 const use_llm=live&&!by('ai').hidden&&by('llm').checked;
 if(!text&&!(use_llm&&inputPhoto)){notify('Wpisz kilka słów lub wybierz wzór poniżej.');go('examples');return;}
 try{
  const body={text,use_llm};
  if(use_llm&&inputPhoto&&by('aiPhoto').textContent)body.photo=inputPhoto;
  const data=live?await api('/ask',{method:'POST',body}):localMatch(text);
  if(current===analysis){
   if(selected&&data.matched&&data.items[0]?.id===selected.t.id&&selected.acl.editable&&!data.route){
    journal.add('prompt',{text});Object.assign(selected.params,data.params||{});renderModel();renderOptions();reprice();go('edit');
   }else{
    applyMatch(data,true);
    if(!data.route&&data.matched)journal.add('prompt',{text});
   }
   if(!data.route&&data.matched)journal.add('process',{text:'Dopasowano wzór · '+(chosen?.title||data.items[0].id)});
  }
 }catch(e){notify(e.message);}
};
function clearSearch(){
 if(!selected){journal.reset();by('attached').hidden=true;by('attached').replaceChildren();attachment=inputPhoto='';}
 analysis++;writePrompt('');results=items;filter='';chosen=items[0];step=0;hints={};sort='';hintId='';notify('');gallery();tour();
}
by('reset').onclick=clearSearch;
const controls=rules.tools.filter(([id])=>['mic','camera','file','screen','sound'].includes(id));
by('controls').innerHTML=controls.map(([id,label,title])=>'<button type="button" data-tool="'+id+'" title="'+title+'" aria-label="'+title+'">'+icon(id)+'<b>'+label+'</b></button>').join('');
function attach(name,data=''){
 attachment=name;inputPhoto=data;
 by('attached').hidden=false;
 by('attached').innerHTML=(data?'<img alt="Miniatura" src="'+esc(data)+'">':'')+'<span>'+esc(name)+'</span><button type="button" class="round22" aria-label="Usuń załącznik">'+icon('close')+'</button>';
 by('attached').querySelector('button').onclick=()=>{analysis++;inputPhoto=attachment='';journal.undoLast();by('attached').replaceChildren();by('attached').hidden=true;notify('');};
}
function photo(canvas,name,source){
 if(source&&source.size<=2097152&&/\.(?:jpe?g|png|webp)$/i.test(name))journal.enqueue(source).catch(()=>{});
 else{
   const url=canvas.toDataURL('image/jpeg',.84);
   const file=new File([Uint8Array.from(atob(url.split(',')[1]),c=>c.charCodeAt(0))],name.slice(0,100)+'-kadr.jpg',{type:'image/jpeg'});
   journal.enqueue(file).catch(()=>{});
 }
 
 attach(name,Media17.thumbnail(canvas));applyMatch(localMatch(by('prompt').value+' '+name),false);
 notify('Kadr pozostaje w szkicu do zapisu projektu. '+(by('aiPhoto').textContent?'Zaznacz analizę lokalnym modelem lub wpisz nazwę przedmiotu.':'Wpisz nazwę przedmiotu lub wybierz podobny wzór.'));
}
async function fileChosen(e){
 const file=e.target.files[0];e.target.value='';if(!file)return;
 try{
  if(/\.svgdoc\.svg$/i.test(file.name))return await journal.readFile(file);
  if(/\.(pdf|dxf|svg|obj|stl)$/i.test(file.name)){
   await journal.enqueue(file);attach(file.name);
   notify('Plik dodano do szkicu. Wybierz pasujący wzór lub przejdź do narzędzi po zalogowaniu.');return;
  }
  
  if(/\.(json|txt|csv|md)$/i.test(file.name)){
   if(file.size>200000)throw Error('Wybierz dokument tekstowy do 200 kB.');
   const s=await file.text();let text=s;if(/\.json$/i.test(file.name))JSON.parse(s);await journal.enqueue(file);
   if(/\.json$/i.test(file.name)){
     const parsed=JSON.parse(s),doc=parsed.document||parsed,t=itemOf(doc.template_id);
     if(t){
      hints=Object.fromEntries(t.fields.filter(f=>Number.isInteger(doc.params?.[f.key])&&doc.params[f.key]>=f.min&&doc.params[f.key]<=f.max).map(f=>[f.key,doc.params[f.key]]));
      hintId=t.id;chosen=t;results=[t];writePrompt(t.title);gallery();tour();attach(file.name);
      if(view('editor'))openTemplate(t.id,{...doc,params:hints,title:t.title},{editable:true,offerEditable:true,showPrice:true},true);
      return;
     }
   }
   writePrompt(text.replace(/[;,\t](?=\s*[0-9])/g,' '));attach(file.name);applyMatch(localMatch(by('prompt').value),false);notify('Dokument wczytano do pola opisu. Sprawdź treść przed wysłaniem.');return;
  }
  photo(await Media17.decode(file),file.name,file);
 }catch(e){notify(e instanceof SyntaxError?'Plik JSON nie jest poprawny.':e.message);}
}
by('files').onchange=by('camera').onchange=fileChosen;
const stopCamera=()=>{Media17.closeCamera();by('capture').hidden=true;by('capture').querySelector('video').srcObject=null;};
by('stop').onclick=stopCamera;
by('snap').onclick=()=>{try{photo(Media17.capture(by('capture').querySelector('video')),'Zdjęcie z aparatu');stopCamera();}catch(e){notify(e.message);}};
by('controls').onclick=async e=>{
 const b=e.target.closest('button');if(!b)return;
 const name=b.dataset.tool;
 try{
 if(name==='file'){stopCamera();by('files').click();}
 if(name==='camera'){
  if(!navigator.mediaDevices?.getUserMedia||matchMedia('(pointer:coarse)').matches){by('camera').click();return;}
  by('capture').hidden=false;by('snap').disabled=true;
  await Media17.camera(by('capture').querySelector('video'),'environment',()=>by('snap').disabled=false,m=>{stopCamera();notify(m);});
 }
 if(name==='screen'){
  stopCamera();
  if(!navigator.mediaDevices?.getDisplayMedia)throw Error('Na tym urządzeniu wybierz zrzut ekranu przez Plik.');
  const s=await navigator.mediaDevices.getDisplayMedia({video:true,audio:false});
  try{const v=document.createElement('video');v.srcObject=s;v.muted=true;await v.play();photo(Media17.capture(v),'Kadr ekranu');}finally{s.getTracks().forEach(t=>t.stop());}
 }
 if(name==='mic'){
   stopCamera();let type=Media17.voiceType({server_stt:transcript,local_only:transcript});
   if(!type)throw Error('Rozpoznawanie głosu jest tutaj niedostępne. Wpisz opis lub wybierz przykład.');
   if(type==='web'&&!b.dataset.allowVoice){
    b.dataset.allowVoice='1';notify('Dyktowanie może przekazać dźwięk usłudze przeglądarki. Jeśli się zgadzasz, naciśnij ponownie Mów.');return;
   }
   b.setAttribute('aria-pressed','true');
   await Media17.listen(type,t=>{writePrompt(t);applyMatch(localMatch(t),false);notify('Sprawdź tekst i naciśnij strzałkę, by dopasować projekt.');},notify,()=>b.setAttribute('aria-pressed','false'),(_,body)=>api('/speech',{method:'POST',body}));
 }
 if(name==='sound'){
  if(!window.speechSynthesis)throw Error('Odczyt głosowy jest niedostępny w tej przeglądarce.');
  const txt=selected?[selected.title,by('options').innerText,by('estimate').innerText].join('. '):[by('prompt').value,by('msg').textContent,by('tourText').innerText].join('. ');
  b.setAttribute('aria-pressed','true');Media17.speak(txt.slice(0,900),()=>b.setAttribute('aria-pressed','false'));
 }
 }catch(err){notify(err.name==='NotAllowedError'?'Nie udostępniono obrazu. Możesz wybrać plik.':err.message);}
};
function specLine(t){
 const fields=t.fields.slice(0,3);if(!fields.length)return '';
 const same=fields.every(f=>f.unit===fields[0].unit);
 return same?fields.map(f=>f.value).join(' × ')+' '+fields[0].unit:fields.map(f=>f.value+' '+f.unit).join(' · ');
}
function illustration(t,n=3){return View22.draw(t,values(t),t.materials[0],.37+(n-2)*.045,n);}
function gallery(){
 const cats=['Wszystkie',...new Set(items.map(t=>t.category))];
 by('categories').innerHTML=cats.map((c,i)=>'<button data-category="'+i+'" aria-pressed="'+(filter===c||!filter&&!i&&!hintId)+'">'+esc(c)+'</button>').join('');
 by('categories').onclick=e=>{
   const el=e.target.closest('button');if(!el)return;
   filter=cats[el.dataset.category];if(filter===cats[0])filter='';
   hintId='';hints={};results=items.filter(t=>!filter||t.category===filter);chosen=results[0];step=0;gallery();tour();
 };
 by('examplesTitle').textContent=hintId?'Dopasowane projekty':'Gotowe projekty';
 by('reset').hidden=!hintId&&!filter;
 by('cards').innerHTML=results.map(t=>'<article class="card22" data-id="'+esc(t.id)+'"><div class="thumb22" style="--bg:'+theme(t)+'"><span class="badge22">'+esc(t.category)+'</span><div style="height:100%">'+illustration(t)+'</div></div><div class="cardbody22"><h3>'+esc(t.title)+'</h3><p>'+esc(t.summary)+'</p><div class="spec22">'+esc(specLine(t))+'</div><div class="row22"><button class="watch22" title="Odtwórz etapy">'+icon('play')+'Zobacz '+t.steps.length+' kroki</button>'+(view('editor')?'<button class="pick22" aria-label="Dopasuj · '+esc(t.title)+'" title="Dopasuj projekt">'+icon('arrow')+'</button>':'')+'</div></div></article>').join('')||'<p>Firma nie udostępnia teraz wzorów.</p>';
}
by('cards').onclick=e=>{
 const card=e.target.closest('.card22');if(!card)return;
 const t=itemOf(card.dataset.id);
 if(e.target.closest('.watch22')||!view('editor')){
   if(playing===t.id&&!stopped){stopped=true;}else{chosen=t;playing=t.id;step=0;stopped=false;}
   tour();return;
 }
 openTemplate(t.id);
};
const introSteps=rules.walkthrough;
function tour(){
 if(!chosen){by('intro').hidden=true;return;}
 by('intro').hidden=false;
 const overlay=step===0?icon('camera'):step===1?'<span class="slide22"></span>':step===2?'<i></i><i></i><i></i>':icon('tick');
 by('tourArt').innerHTML=illustration(chosen,step)+'<div class="cue22 c'+step+(stopped?' frozen22':'')+'">'+overlay+'</div>';
 by('tourText').querySelector('b').textContent=introSteps[step][1];
 by('tourText').querySelector('small').textContent=introSteps[step][2];
 by('pause').innerHTML=icon(stopped?'play':'pause');
 by('pause').setAttribute('aria-label',stopped?'Wznów animacje':'Wstrzymaj animacje');
 by('rail').innerHTML=introSteps.map(([name],i)=>'<button class="'+(i<step?'done22':'')+'" aria-pressed="'+(i===step)+'" data-step="'+i+'">'+name+'</button>').join('');
 for(const card of by('cards').children){
   if(!card.dataset.id)continue;
   const t=itemOf(card.dataset.id),current=t.id===playing||(!playing&&chosen===t);
   if(!current&&!card.dataset.playing)continue;
   card.querySelector('.thumb22 div').innerHTML=illustration(t,current?step:3);
   card.querySelector('.watch22').innerHTML=current?icon(stopped?'play':'pause')+(step+1)+'/4 · '+esc(t.steps[step]):icon('play')+'Zobacz 4 kroki';
   card.dataset.playing=current?'yes':'';
 }
}
by('rail').onclick=e=>{let b=e.target.closest('button');if(b){step=+b.dataset.step;stopped=true;tour();}};
by('pause').onclick=()=>{stopped=!stopped;tour();};
setInterval(()=>{if(document.hidden||stopped||!chosen)return;step=(step+1)%4;tour();},3700);
const editorState=()=>team?.state()||{current:false,shared:false};
function closeEdit(reset=true){
 journal.close();
 revision++;selected=null;drag=null;cancelAnimationFrame(spin);
 by('edit').hidden=true;
 for(let id of ['editTitle','editorTabs','art','options','estimate','editMsg'])by(id).replaceChildren();
 if(reset)team?.reset();
}
by('closeEdit').onclick=()=>{closeEdit();go('examples');};
function openTemplate(id,doc,acl,imported=false){
 const changed=selected?.t.id!==id||!!doc;
 if(changed){
  by('attached').hidden=true;by('attached').replaceChildren();attachment=inputPhoto='';
 }
 const t=itemOf(id);
 if(!t||!view('editor')){closeEdit(false);return;}
 closeEdit(!doc||imported);
 window.Stats24?.track('edit');
 document.getElementById('invite24').hidden=!canInvite24()||Boolean(acl&&!team?.context?.().project?.owner);
 const edit=acl||{editable:true,offerEditable:true,showPrice:true};
 const tabs=[['size','Dopasuj']];
 if(t.materials.length)tabs.push(['material',t.materials.some(m=>m.thickness)?'Płyta':'Wariant']);
 if(view('quotes')&&edit.showPrice)tabs.push(['quote','Wycena']);
 const material=t.materials.find(m=>m.id===doc?.material)||t.materials[0];
 selected={t,params:{...values(t),...(doc?doc.params:id===hintId?hints:{})},material:material?.id,title:doc?.title||t.title,
   offer_id:doc?.offer_id||'',angle:.36,acl:edit,tabs,index:0,current:!imported&&!!doc,quote:null,wait:false};
 by('edit').hidden=false;by('editTitle').textContent=selected.title;
 by('model').style.setProperty('--bg',theme(t));
 journal.open();renderOptions();renderModel();reprice();if(!doc||imported)go('edit');
}
function renderModel(){
 const z=selected;if(!z)return;
 const mat=z.t.materials.find(m=>m.id===z.material);
 by('art').innerHTML=View22.draw(z.t,z.params,mat,z.angle,3,true);
}
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
function turn(deg){if(selected){selected.angle=clamp(selected.angle+deg,-1,1);renderModel();}}
by('turn').onclick=e=>{const b=e.target.closest('button');if(b){cancelAnimationFrame(spin);turn(+b.dataset.turn*.18);}};
by('art').onpointerdown=e=>{
 if(!selected)return;
 cancelAnimationFrame(spin);drag={x:e.clientX,velocity:0};by('art').setPointerCapture(e.pointerId);
};
by('art').onpointermove=e=>{if(drag){drag.velocity=clamp((e.clientX-drag.x)*.009,-.1,.1);drag.x=e.clientX;turn(drag.velocity);}};
by('art').onpointercancel=()=>drag=null;
by('art').onpointerup=()=>{
 let v=drag?.velocity||0;drag=null;
 const tick=()=>{if(!selected||Math.abs(v)<.001)return;turn(v);v*=.87;spin=requestAnimationFrame(tick);};
 if(!reduced)tick();
};
function control(f){
 const v=selected.params[f.key],attr=' min="'+f.min+'" max="'+f.max+'" step="'+f.step+'" value="'+v+'" data-field="'+f.key+'"'+(!selected.acl.editable?' disabled':'');
 return '<div class="ctrl22"><label for="range-'+f.key+'">'+esc(f.label)+'</label><div><input type="number" aria-label="'+esc(f.label)+' dokładnie"'+attr+'> <small>'+esc(f.unit)+'</small></div><input type="range" id="range-'+f.key+'"'+attr+'></div>';
}
function materialRow(m){
 const col=/^#[0-9a-f]{6}$/i.test(m.color)?m.color:'#e8f0ed';
 return '<button class="choice22" data-mat="'+esc(m.id)+'" aria-pressed="'+(selected.material===m.id)+'" '+(selected.acl.editable?'':'disabled')+'><i style="background:'+col+'"></i><span>'+esc(m.name)+'<small>'+[m.manufacturer,m.code,m.thickness?m.thickness+' mm':''].filter(Boolean).map(esc).join(' · ')+'</small><small>'+esc((m.processes||[]).join(' · '))+'</small></span></button>';
}
function renderOptions(){
 journal.share();
 const z=selected;if(!z)return;
 by('editorTabs').innerHTML=z.tabs.map(([,title],n)=>'<button data-tab="'+n+'" aria-pressed="'+(n===z.index)+'">'+(n+1)+'. '+title+'</button>').join('');
 const tab=z.tabs[z.index][0];
 let html='';
 if(tab==='size'){
   html='<p>'+esc(z.t.summary)+'</p>';
   const n=z.t.id==='washer'?6:z.t.id==='tv'?4:3;
   z.t.fields.forEach((f,i)=>{
     if(i===n)html+='<details><summary>Więcej parametrów</summary>';
     if(i===3&&z.t.id==='washer')html+='<h3>Obudowa i blat</h3>';
     html+=control(f);
   });
   if(z.t.fields.length>n)html+='</details>';
   if(z.t.id==='washer'&&z.acl.editable&&z.t.fields.length)html+='<button id="fit22" class="outline22">Dopasuj obudowę do pralki</button>';
 }else if(tab==='material'){
   html='<h3>Wybierz wariant</h3>'+z.t.materials.map(materialRow).join('');
 }else{
   if(!editorState().current&&user&&view('team')&&canSave())html+='<label class="sub22" for="privateTitle22">Nazwa projektu</label><input id="privateTitle22" maxlength="100" value="'+esc(z.title)+'">';
   if(z.quote){
     html+='<h3>Porównaj oferty</h3>';
     for(const o of z.quote.offers){
       const desc=[o.days!=null?o.days+' dni':'',o.warehouse,o.quality!=null?'Ocena '+o.quality+'/100':''].filter(Boolean).join(' · ');
       html+='<button class="choice22" data-offer="'+o.id+'" aria-pressed="'+(o.id===z.offer_id)+'" '+(z.acl.offerEditable?'':'disabled')+'><span>'+esc(o.title)+'<small>'+esc(desc)+'</small><small>'+esc(o.detail)+'</small></span>'+(o.amount_minor!=null?'<strong>'+money(o.amount_minor)+'</strong>':'')+'</button>';
     }
     if(z.quote.parts?.length)html+='<details><summary>Lista elementów</summary>'+z.quote.parts.map(x=>'<p>'+esc(x.label)+' · '+x.qty+' × '+x.width+' × '+x.height+' × '+x.thickness+' mm</p>').join('')+'</details>';
     if(z.quote.checks)html+=z.quote.checks.map(c=>'<p>'+esc(c)+'</p>').join('');
   }else html+='<p>'+(z.wait?'Obliczam…':'Sprawdź parametry, aby zobaczyć oferty.')+'</p>';
 }
 by('options').innerHTML=html;total();
}
function canSave(){
 return view('team')&&(!live||editorState().current||(['edit','offer'].every(k=>spec.permissions.includes(k))&&['title','template_id','material','materials','params','offer_id'].every(allowed)&&view('design')&&view('price')));
}
function total(){
 const z=selected;if(!z)return;
 const o=z.quote?.offers.find(o=>o.id===z.offer_id);
 const display=z.error|| (z.wait?'Przeliczam…':o?.amount_minor!=null?money(o.amount_minor):o?.title||z.t.title);
 by('estimate').innerHTML='<span class="'+(z.error?'sub22':'price22')+'">'+esc(display)+'</span><small>'+esc(z.error?'Sprawdź ograniczenia wariantu.':o?(o.title+' · '+(z.quote.stock_mode==='import'?'Magazyn firmy':'Symulacja')):z.acl.editable?'Podgląd projektu':'Dostęp do odczytu')+'</small>';
 const state=editorState(),next=z.index<z.tabs.length-1,lock=!z.acl.editable&&!z.acl.offerEditable;
 const action=next?z.tabs[z.index+1][1]:'Projekt i pliki';
 by('next').disabled=!next&&!lock&&(z.wait||!!z.error)&&view('team');
 by('next').innerHTML=esc(action)+icon('arrow');
}
let quoteTimer;
function reprice(initial=false){
 const z=selected;clearTimeout(quoteTimer);
 if(!z||!z.acl.showPrice||!view('quotes'))return;
 const seq=++revision;z.wait=true;z.error='';z.quote=null;total();
 quoteTimer=setTimeout(async()=>{
   try{
    const body={template_id:z.t.id,params:z.params,material:z.material};
    let q;
    if(live)q=await api('/estimate',{method:'POST',body});
    else{
     const raw=window.swTemplates(window.CATALOG22).find(t=>t.id===z.t.id);
     q=window.swEstimate(raw,z.params,z.material,cfg);
     q.offers=q.offers.slice(0,spec.limit);
     for(const o of q.offers){
       for(const k of ['days','quality','warehouse','detail','amount_minor'])if(!allowed(k))delete o[k];
       if(!view('price')||!allowed('price'))delete o.amount_minor;
     }
     if(!allowed('detail')){delete q.parts;delete q.checks;}
    }
    if(!selected||seq!==revision)return;
    if(z.acl.allowedOffers)q.offers=q.offers.filter(o=>z.acl.allowedOffers.includes(o.id));
    const k=sort==='fastest'?'days':sort==='quality'?'quality':sort==='price_asc'?'amount_minor':'';
    if(k&&q.offers.every(o=>o[k]!=null))q.offers.sort((a,b)=>(a[k]-b[k])*(k==='quality'?-1:1));
    z.quote=q;window.Stats24?.track('quote');
    if(!q.offers.some(o=>o.id===z.offer_id))z.offer_id=q.offers[0]?.id;
   }catch(e){if(seq===revision){z.error=e.message;window.Stats24?.track('error');}}
   if(seq!==revision)return;z.wait=false;if(!z.error)journal.record();
   if(z.tabs[z.index][0]==='quote')renderOptions();else total();
 },initial?0:100);
}
by('options').oninput=e=>{
 const x=e.target,z=selected;if(!z?.acl.editable)return;
 if(x===by('privateTitle')){z.title=x.value;return;}
 const k=x.dataset.field;if(!k)return;
 z.params[k]=Number.isFinite(x.valueAsNumber)?x.valueAsNumber:0;
 for(let other of by('options').querySelectorAll('[data-field="'+k+'"]'))if(other!==x)other.value=x.value;
 renderModel();reprice();
};
by('options').onclick=e=>{
 const b=e.target.closest('button'),z=selected;if(!b||!z)return;
 if(b.id==='fit22'&&z.acl.editable){
   const p=z.params,d=z.t.materials.find(m=>m.id===z.material)?.thickness||18;
   p.width=p.washer_w+p.gap*2+2*d;p.height=p.washer_h+p.gap+d;p.depth=p.washer_d+p.back;
   renderOptions();renderModel();reprice();
 }else if(b.dataset.mat&&z.acl.editable){z.material=b.dataset.mat;renderModel();renderOptions();reprice();}
 else if(b.dataset.offer&&z.acl.offerEditable){z.offer_id=b.dataset.offer;renderOptions();journal.record();}
};
by('editorTabs').onclick=e=>{const b=e.target.closest('button');if(b&&selected){selected.index=+b.dataset.tab;renderOptions();}};
by('next').onclick=async()=>{
 const z=selected;if(!z)return;
 if(z.index<z.tabs.length-1){z.index++;renderOptions();go('edit');return;}
 const book=document.getElementById('book23');book.open=true;book.scrollIntoView({block:'start'});
};
function read(){
 if(!selected||selected.wait||selected.error)return null;
 const {t,title,params,material,offer_id}=selected;
 return {template_id:t.id,title:title.trim()||t.title,params:{...params},material,offer_id:offer_id||'economy'};
}
function showAccount(){
 if(wl)window.Shell25.go('projects');
 by('accountArea').hidden=false;go('accountArea');
}
by('account').onclick=showAccount;
document.querySelector('[data-close]').onclick=()=>{if(wl)window.Shell25.go('home');by('accountArea').hidden=true;};
const journal=Journal23.mount({api,tenant,notify,live,get:()=>selected,brand:()=>spec.brand,itemOf,openTemplate,
 flow:()=>workflow,context:()=>team?.context?.()||{},permitted:()=>view('editor')&&allowed('params')&&allowed('materials')&&allowed('offer_id'),
 repaint:()=>{by('editTitle').textContent=selected.title;renderOptions();renderModel();reprice();}});
by('art').addEventListener('keydown',e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();turn(e.key==='ArrowLeft'?-.09:.09);
 }else if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='c'&&!e.altKey&&!e.shiftKey&&getSelection().isCollapsed&&selected&&!editorState().shared){
  e.preventDefault();journal.copyCard();
 }
});
function mountTeam(){
 team?.destroy();
 if(!view('team'))return;
 team=window.Team22.mount(by('team'),{api,notify,read,user,tenant,journal,demo:!live,onState:state=>{
    if(market24&&!el24('quotes').hidden)queueMicrotask(()=>market24.refresh().catch(e=>el24('marketNote').textContent=e.message));
    if(selected&&state.current&&state.title){selected.title=state.title;by('editTitle').textContent=state.title;}
  },
  load:async(doc,acl)=>{
   if(!doc){closeEdit(false);return;}
   const foreground=!wl||!['orders','offers','business'].includes(document.body.dataset.page);
   if(wl&&foreground)window.Shell25.go('home');
   openTemplate(doc.template_id,doc,acl);
   if(selected){by('editMsg').textContent=acl.editable?'Zmiany zapisz po sprawdzeniu wariantu.':'Projekt udostępniony przez właściciela.';if(foreground&&!location.hash)go('edit');}
  }});
}
async function account(){
 const box=by('login');
 const note='<p id="teamNote22" role="status"></p>';
 by('account').hidden=!live&&!view('team');by('who').textContent=user&&!view('team')?'Konto':user||!live?'Moje projekty':'Zaloguj się';
 by('team').hidden=!user&&!location.hash;
 if(!live){
  box.innerHTML='<p>W tym podglądzie możesz bez konta zmieniać gotowe wzory. Do prywatnego zapisu, współpracy i zamówień potrzebna jest wersja serwerowa.</p><p>Po rejestracji masz miejsce na '+Number(spec.projects)+' projekty. Każde przyjęte zamówienie dodaje 3 kolejne.</p><a href="/application.html">Zobacz, jak skonfigurować firmę ↗</a>';
  if(wl)box.querySelector('a')?.remove();
 }else if(user){
   box.innerHTML='<div class="inline22"><strong>'+esc(user.email)+'</strong><button class="outline22" id="exit22">Wyloguj</button></div>'+note;
   by('exit').onclick=async()=>{try{await api('/customer/logout',{method:'POST'});location.replace(location.pathname+(wl?location.search:""));}catch(e){notify(e.message);}};
 }else{
   const providers=await api('/customer/providers');
   box.innerHTML='<p>Zachowaj własną wersję i zaproś inne osoby. Na start masz '+Number(spec.projects)+' miejsca. Każde przyjęte zamówienie dodaje 3 kolejne.</p>'+
    (providers.personauth?'<a class="outline22" href="/api/v1/customer/personauth/start?return_to='+encodeURIComponent(location.pathname)+'">Zaloguj przez PersonAuth</a>':'')+
    (providers.local?'<form class="inline22" id="signin22"><input type="email" placeholder="Adres e-mail" aria-label="Adres e-mail" name="email" autocomplete="email" required><input type="password" placeholder="Hasło, min. 12 znaków" aria-label="Hasło" name="password" minlength="12" maxlength="128" autocomplete="current-password" required><button class="solid22" value="login">Zaloguj się</button><button class="outline22" value="register">Załóż konto</button></form>':'')+note;
   if(by('signin'))by('signin').onsubmit=async e=>{
     e.preventDefault();const mode=e.submitter?.value||'login';
     try{
      user=await api('/customer/'+mode,{method:'POST',body:Object.fromEntries(new FormData(e.target))});
      await account();mountTeam();more();if(market24&&!el24('quotes').hidden)await showMarket24();
      if(selected&&!location.hash){if(wl)window.Shell25.go('home');renderOptions();go('edit');notify('Jesteś na koncie. Sprawdź projekt i zapisz go prywatnie.');}
     }catch(err){by('teamNote').textContent=err.message;}
   };
 }
}
function more(){
 if(wl||!live||!user)return;
 const links=spec.modules.filter(m=>routeLabels[m]).map(m=>'<a class="outline22" href="/s/'+tenant+'/sklep.html?view='+m+'">'+routeLabels[m]+'</a>');
 by('further').hidden=false;by('further').innerHTML='<h2>Narzędzia specjalistyczne</h2><div class="inline22">'+links.join('')+'</div>';
}
const el24=id=>document.getElementById(id+'24'),incoming24=/^#(oferta|zlecenie)=/.test(location.hash);
const canInvite24=()=>workflow?.offers!=='off'&&view('team')&&['share','submit'].every(k=>spec.permissions.includes(k));
let market24=null, focus24=false;
async function showMarket24(focus=false){
 const panel=el24('quotes');
 if(wl){
  window.Shell25.go('offers',true);
  if(!live||!wl.pages.includes('offers')||workflow?.offers==='off'){
   panel.hidden=false;el24('marketNote').textContent=!live?'Do złożenia lub sprawdzenia oferty połącz się z serwerem firmy.':'Firma wyłączyła zapytania ofertowe.';return;
  }
 }
 if(focus){
  focus24=true;
  for(const id of ['entry','examples','further'])by(id).hidden=true;
 }
 panel.hidden=false;el24('marketNote').textContent='';
 try {
  await team?.ready;
  if(!market24){
    market24=window.Offers24.mount(el24('market'),{api,notify:msg=>el24('marketNote').textContent=msg||'',
      project:()=>team?.context?.().project,tenant,demo:!live,config:window.SW24_OFFERS,
      workflow:()=>workflow,login:showAccount,track:key=>window.Stats24?.track(key)});
    await market24.ready;
  }else await market24.refresh();
 }catch(e){el24('marketNote').textContent=e.message||'Nie udało się otworzyć ofert.';}
 if(!panel.hidden)panel.scrollIntoView({block:'start',behavior:reduced?'instant':'smooth'});
}
function init24(){
 if(!wl)el24('calc').onclick=()=>{
  const svg=Uint8Array.from(atob(window.SW24_CALC),ch=>ch.charCodeAt(0));
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
  link.download='Kreator.svgdoc.svg';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000);
 };
 const start=location.hash==='#wycena'||new URLSearchParams(location.search).get('tryb')==='wycena';
 el24('openOffers').hidden=!!wl||!canInvite24();
 el24('openOffers').onclick=el24('invite').onclick=()=>showMarket24();
 el24('back').onclick=()=>{
  if(wl)window.Shell25.go('home');
  el24('quotes').hidden=true;
  if(live){market24?.destroy();market24=null;el24('marketNote').textContent='';}
  if(focus24){
   focus24=false;by('entry').hidden=by('examples').hidden=!view('catalog');more();
   if(location.protocol!=='file:')history.replaceState(null,'',location.pathname);
  }
  go(selected?'edit':view('catalog')?'entry':'accountArea');
 };
 if((!wl||live)&&!incoming24&&!location.hash.startsWith('#share='))window.Stats24?.consent(el24('statsConsent'),{live,tenant,revision:spec.revision||1});
 if(live&&!wl)el24('partnerLink').href='/partner.html?tenant='+encodeURIComponent(tenant);
 if(incoming24||start&&canInvite24())showMarket24(true);
}
async function start(){
 if(live){
   spec=connection||await api('/experience');workflow=await api('/integration/experience');by('mode').textContent=(await api('/health')).demo?'Demo':'Pilot';
   if(view('catalog'))items=(await api('/templates')).items;
   try{user=await api('/customer/session?optional=true');}catch(e){if(e.status!==401)throw e;}
   const ai=await api('/ask/status');by('ai').hidden=!ai.model;by('aiPhoto').textContent=ai.vision?' i dodanej miniatury':'';
   transcript=(await api('/speech/status')).enabled;
   if(!transcript)by('controls').querySelector('[data-tool=mic]').title='Mowę może przetwarzać usługa przeglądarki';
   if(!wl){const manifest=document.createElement('link');manifest.rel='manifest';manifest.href='./manifest.webmanifest';document.head.append(manifest);
   if(navigator.serviceWorker)navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{});}
 }else{
   by('mode').textContent=wl?'Offline':'Demo';
   try{cfg=wl?window.DEFAULT22:JSON.parse(localStorage.getItem('application22.deployment')||'null');}catch{cfg=null;}
   if(!cfg?.roles?.customer)cfg=window.DEFAULT22;
   spec={...cfg,...cfg.roles.customer};workflow=cfg.workflow;
   if(view('catalog'))items=swTemplates(window.CATALOG22).filter(t=>!cfg.visible_ids?.length||cfg.visible_ids.includes(t.id)).slice(0,spec.limit).map(t=>({...t,fields:allowed('params')?t.fields:[],materials:allowed('materials')?t.materials:[]}));
 }
 if(wl){
  spec.brand={name:wl.name,color:wl.color,tagline:wl.tagline};
  items=wl.visible_ids.map(itemOf).filter(Boolean);
  if(!wl.pages.includes('projects'))spec.views=spec.views.filter(v=>v!=='team');
  if(wl.offers==='off'||workflow?.offers==='off'||(workflow?.offers==='public'&&wl.offers==='private'))workflow={...workflow,offers:'off'};
 }
 const brand=spec.brand;
 if(brand?.name&&brand.name!=='SzybkaWycena'){by('brand').textContent=brand.name;document.title=brand.name+' · Wycena';}
 if(!incoming24&&brand?.logo&&/^(https:\/\/|data:image\/(?:png|webp|jpeg);base64,)/i.test(brand.logo)){
   const img=new Image();img.alt='';img.src=brand.logo;img.onerror=()=>{img.remove();by('cube').hidden=false;};by('cube').hidden=true;by('logo').prepend(img);
 }
 if(brand?.tagline&&brand.tagline!=='Dobierz produkt, zamów projekt lub przygotuj plik.')by('subtitle').textContent=brand.tagline;
 if(/^#[a-f0-9]{6}$/i.test(brand?.color)){
  const [r,g,b]=brand.color.slice(1).match(/../g).map(s=>parseInt(s,16));
  document.documentElement.style.setProperty('--accent',r*299+g*587+b*114>139000?'color-mix(in srgb,'+brand.color+' 42%,#11291c)':brand.color);
 }
 results=items;chosen=items[0];
 document.getElementById('example23').hidden=!(window.SW23_SAMPLE&&itemOf('washer')&&view('editor')&&allowed('materials')&&allowed('params')&&allowed('offer_id'));
 document.getElementById('pick23').hidden=!view('editor');
 if(!view('catalog')){by('entry').hidden=true;by('examples').hidden=true;by('accountArea').hidden=false;document.querySelector('[data-close]').hidden=true;}
 const suggestions=['washer','tyres','hall',...items.map(t=>t.id)].filter((k,i,a)=>a.indexOf(k)===i&&itemOf(k)).slice(0,3);
 by('try').innerHTML=suggestions.map(k=>'<button data-hint="'+k+'">'+esc(({washer:'Szafka na pralkę',tyres:'Wymiana opon',hall:'Układ hali'})[k]||itemOf(k).title)+'</button>').join('');
 by('try').onclick=e=>{const b=e.target.closest('button');if(!b)return;const t=itemOf(b.dataset.hint);writePrompt(t.title);playing='';applyMatch({matched:true,items:[t]},false);};
 gallery();tour();await account();mountTeam();more();
 if(wl)window.Shell25.mount({api,tenant,config:wl,offline:!live,login:showAccount,notify,
  catalog:view('catalog'),business:true,orders:!live||spec.modules.includes('track'),projects:view('team'),offers:!live||canInvite24(),showMarket:showMarket24,
  home:()=>window.Shell25.go('home'),
  openProject:async(pid,asTender)=>{await team?.ready;await team?.open(pid);if(asTender)await showMarket24();else showAccount();}
 });
 init24();
 // public URLs never carry a private access token
 const qs=new URLSearchParams(location.search),openId=qs.get('wzor');
 if(!incoming24&&!location.hash.startsWith('#share=')&&itemOf(openId)&&view('editor')){
   openTemplate(openId);
   if(selected){selected.index=clamp((Number.parseInt(qs.get('krok'),10)||1)-1,0,selected.tabs.length-1);renderOptions();}
 }
 if(location.hash.startsWith('#share=')){by('accountArea').hidden=false;await team?.ready;go('accountArea');}
}
start().catch(e=>{if(wl)window.Shell25.error(e);by('cards').replaceChildren();notify(e.message||'Nie udało się otworzyć katalogu.');});
})();
