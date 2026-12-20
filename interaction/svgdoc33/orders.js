    // Optional extra tab in an offline distribution. Only the data model is used.
    const labels33 = {korpus:'Szafka',panel:'Panel CNC',uchwyt:'Uchwyt',opony:'Opony'};
    const orders = depth ? [] : files.filter(f=>/^Zamowienie-(korpus|panel|uchwyt|opony)\.svgdoc\.svg$/.test(f.name) && !sealed(f));
    const sku33 = f => f.name.slice(11,-11);
    function showOrder(f,model){
      const o=JSON.parse(text(model.files.find(t=>t.name==='Zamowienie.json')));
      const sku=sku33(f), shot=files.find(t=>t.name==='Zakup-'+sku+'.jpg');
      const amounts=[o.price_grosz,o.fee_grosz,o.seller_grosz];
      if(o.schema!=='commerce.order/33'||o.item_id!==sku||o.mock!==true||o.stage!=='received'||
         !amounts.every(v=>Number.isSafeInteger(v)&&v>=0)||amounts[1]+amounts[2]!==amounts[0])throw Error('ORDER');
      const price=n=>(n/100).toLocaleString('pl-PL',{style:'currency',currency:'PLN'});
      const actions={create:'Złożenie zamówienia',payment_verified:'Potwierdzenie płatności',pay:'Zapis w Base',ship:'Nadanie',deliver:'Dostarczenie',approve:'Potwierdzenie montażu',finish:'Wykonanie usługi',receive:'Odbiór przez klienta'};
      const body=el('div','stack');
      body.append(note('Zamówienie testowe  /  '+model.state.fields[0]),h(model.p.title),el('p','',o.text),
        chip('Kwota zakupu',price(o.price_grosz)),put(el('div','pv-params'),chip('Prowizja 8%',price(o.fee_grosz)),chip('Dla firmy',price(o.seller_grosz))),
        note('Rozliczenie po odbiorze. Kwoty są symulowane.'),
        put(el('div','flex'),download(f,'Pobierz zamówienie SVGDoc')));
      if(shot){
        const art=media(shot,'pv-shot');
        art.alt='Ekran wyboru w aplikacji testowej';
        art.style.maxHeight='440px';art.style.objectFit='contain';
        stage.append(put(el('div','pv-hero'),art,body));
      }else stage.append(body);
      const events=o.events.map((e,i)=>[String(i+1),Object.hasOwn(actions,e[1])?actions[e[1]]:e[1],e[0]]);
      stage.append(table([['Krok','Etap','Czas (UTC)'],...events]));
      if(o.tracking_id)stage.append(chip('Numer do śledzenia',o.tracking_id));
      if(o.day)stage.append(chip('Termin',o.day+' · '+o.slot));
      const d=model.files.find(t=>t.name==='Panel.dxf');
      if(d)stage.append(put(el('div','pv-bar'),note('Rysunek potwierdzony w demo'),view(d,{})));
      stage.append(fold('Pliki zamówienia',innerList(model.files,{})));
    }
    function addOrders33(){
      if(!orders.length)return;
      const ordersTab=tab('Zamówienia',()=>{
        rail.replaceChildren();
        const pick=(f,i)=>{
          openDoc(f);rail.hidden=false;
          Array.from(rail.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
        };
        for(const [i,f] of orders.entries())rail.append(action(labels33[sku33(f)],()=>pick(f,i)));
        pick(orders[0],0);
      });
      for(const f of orders)tabs.set(f,ordersTab);
    }
