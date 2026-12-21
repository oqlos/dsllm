'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c =>
    ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
  const slug = location.pathname.split('/')[2];
  const shop = [...$('shop').children].find(link => link.pathname === location.pathname);
  if (!shop) {
    $('screen').textContent = 'Nie znamy tej firmy. Wróć do portalu, aby wybrać ofertę.';
    $('shop').hidden = true;
    return;
  }
  shop.setAttribute('aria-current', 'page');
  $('plate36').href='/projekt/'+slug;
  const name = shop.textContent;
  document.title = name + ' · Zakupy · SzybkaWycena';
  document.documentElement.dataset.shop = slug;
  const api = '/api/p1/commerce/' + slug;
  const login = '/auth/start?shop=' + encodeURIComponent(slug);
  const isService = slug === 'serwis-gdansk';
  const currency = new Intl.NumberFormat('pl-PL', {style: 'currency', currency: 'PLN'});
  const money = n => Number.isSafeInteger(n) && n >= 0 ? currency.format(n / 100) : 'Do ustalenia';
  const phrase = {
    'kuchnie-poznan': 'Potrzebuję korpusu szafki z montażem',
    'cnc-lodz': 'Szukam uchwytu do szafki',
    'serwis-gdansk': 'Chcę wymienić opony'
  }[slug];
  const delivery = {
    oversize: 'Transport gabarytowy', courier: 'Kurier',
    locker: 'Paczkomat InPost', service: 'Na miejscu w serwisie'
  };
  const labels = {
    draft: 'Do opłacenia', paid: 'Opłacono', shipped: 'W drodze',
    confirmed: 'Potwierdzono', scheduled: 'Termin potwierdzony', delivered: 'Dostarczono', received: 'Odebrano'
  };
  const icons = {
    mic: '<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5m-4 0h8"/>',
    audio: '<path d="M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8m3-11q7 7 0 14"/>',
    truck: '<path d="M3 17V5h12v12H9m6-9h3l3 5v4h-1m-5 0h1"/><circle cx="7" cy="17" r="2"/><circle cx="18" cy="17" r="2"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
    arrow: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
    file: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>'
  };
  const icon = key => `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[key]}</svg>`;
  const deliveryText = item => delivery[item.delivery] || 'Dostawa według oferty';
  const detail = (title, text, cls = '') => `<div class="${cls}"><dt>${esc(title)}</dt><dd>${esc(text)}</dd></div>`;
  const loginLink = (text, cls) => `<a class="button ${cls}" href="${login}" data-login>${text}</a>`;
  const orderPath = id => '/orders/' + encodeURIComponent(id);
  const blank = () => ({
    text: '', item_id: '', day: '', slot: '', revision: 'example', assembly: false, point: ''
  });
  let actor = {role: 'guest'}, catalog = [], orders = [], state = blank(), plan = null;
  let current = null, busy = false, speech = null, pending = null;
  const storageKey = 'commerce33:' + slug;
  const selected = () => catalog.find(item => item.id === state.item_id);
  const customer = () => actor.role === 'customer' && !actor.reviewer;
  const seller = () => actor.role === 'business';
  const signedIn = () => actor.role !== 'guest';
  const serviceDate = o => o.day
    ? new Date(o.day + 'T12:00:00').toLocaleDateString('pl-PL', {
      weekday: 'short', day: 'numeric', month: 'long', year: 'numeric'
    }) + (o.slot ? ' · ' + o.slot : '') : '';

  function announce(message, error = false) {
    const el = $(error ? 'notice' : 'message');
    el.hidden = !message;
    el.textContent = message;
    if (error && message) el.focus();
  }

  class DisplayError extends Error {}
  async function request(url, data) {
    const opts = {credentials: 'same-origin', cache: 'no-store', redirect: 'error'};
    if (data !== undefined) Object.assign(opts, {
      method: 'POST',
      headers: {'Content-Type': 'application/json', 'X-DSLLM': '1'},
      body: JSON.stringify(data)
    });
    const res = await fetch(url, opts);
    const out = await res.json().catch(() => null);
    if (!res.ok) {
      const fallback = {
        401: 'Zaloguj się ponownie, aby dokończyć zamówienie.',
        403: 'Na tym koncie nie możesz wykonać tej czynności.',
        404: 'Nie ma już tej oferty lub tego zamówienia. Odśwież widok.',
        409: 'Dane zmieniły się. Sprawdź dostępność i status zamówienia.',
        422: 'Sprawdź dane i spróbuj ponownie.',
        429: 'Odczekaj chwilę przed kolejną próbą.'
      };
      const msg = out?.detail;
      throw new DisplayError(typeof msg === 'string' && msg.includes(' ') && msg.length < 240
        ? msg : fallback[res.status] || 'Nie ma potwierdzenia. Odśwież listę zamówień przed ponowną próbą.');
    }
    if (!out || (out.slug && out.slug !== slug)) throw new DisplayError('Nie rozpoznano odpowiedzi sklepu.');
    return out;
  }

  async function run(work) {
    if (busy) return;
    busy = true;
    announce('', true);
    announce('');
    const controls = [...document.querySelectorAll('button:enabled,input:enabled,textarea:enabled,select:enabled')];
    controls.forEach(el => {el.disabled = true;});
    $('screen').setAttribute('aria-busy', 'true');
    try {
      await work();
    } catch (e) {
      announce(e instanceof DisplayError ? e.message :
        'Nie udało się potwierdzić operacji. Sprawdź połączenie i listę zamówień.', true);
    } finally {
      controls.forEach(el => {el.disabled = false;});
      $('screen').removeAttribute('aria-busy');
      busy = false;
    }
  }

  // Local illustrations do not depend on third-party assets or tracking.
  function illustration(id) {
    const scenes = {
      korpus: `<path fill="#9f7243" d="M53 62l147-21 56 24-146 25-2 117-55-23Z"/>
        <path fill="#a16f41" d="M110 90l146-25v127l-146 20Z"/>
        <path fill="#e1c59a" d="M119 97l129-22v108l-129 19Z"/>
        <path fill="#8d673d" d="M119 97l129-22-31 21-98 17Z"/>
        <path fill="#b99463" d="M217 96l31-21v108l-31-13Z"/>
        <path fill="#edcfa2" d="M53 62l147-21 56 24-146 25ZM119 182l98-12 31 13-129 19Z"/>
        <path fill="#f1d8b2" d="M119 147l98-15 31 11-129 19Z"/>
        <path fill="#b07f47" d="M119 153l129-19v9l-129 19Z"/>
        <path fill="#c9955b" d="M53 62l57 28v122l-57-28Z"/>
        <path fill="#dbb27d" fill-rule="evenodd" d="M110 90l146-25v127l-146 20ZM119 97v105l129-19V75Z"/>
        <path stroke="#885424" stroke-width="1" opacity=".27" fill="none" d="M60 75q8 33 1 101m6-83q6 38 1 57m7-66q4 47-1 109m11-108q6 60 0 109m8-86q2 35 1 70m8-80q4 32 0 100M87 73l130-21M98 79l134-21M117 84l122-21"/>
        <path d="M111 90v121M53 62l57 28 146-25M119 153l129-19" fill="none" stroke="#f8e5c4" stroke-width="2"/>`,
      panel: `<path fill="#597895" d="M23 127l158-64 111 53v15l-158 68-111-57Z"/>
        <path fill="#89a2b9" d="M23 127l111 56v16L23 142Z"/>
        <path fill="url(#alum)" d="M23 127l158-64 111 53-158 67Z"/>
        <path stroke="#6787a4" stroke-width="2" fill="none" d="M57 128l123-49 77 37-123 51Z"/>
        <path fill="#8ea8bf" d="M96 124l76-29 46 22-76 31Z"/>
        <path fill="#b9cddd" d="M105 128l67-26 39 18-69 28Z"/>
        <g fill="#4a667e"><ellipse cx="46" cy="127" rx="6" ry="3"/><ellipse cx="133" cy="172" rx="6" ry="3"/><ellipse cx="181" cy="72" rx="6" ry="3"/><ellipse cx="270" cy="116" rx="6" ry="3"/></g>
        <g stroke="#537698" fill="none" stroke-width="1.5"><path d="M25 113l-10-6 164-66 11 5M10 103l10 9M174 37l10 9M200 45l101 49m-106-44 10-10m91 59 10-10"/></g>`,
      uchwyt: `<path fill="#536f86" d="M55 115l175-52 28 16v70l-27 8-24-13v-34l-97 28v49l-30 9-25-16Z"/>
        <path fill="url(#alum)" d="M55 115l175-52 28 16-178 55Z"/>
        <path fill="#96aec5" d="M80 134l178-55v70l-27 8v-45l-121 36v39l-30 9Z"/>
        <path fill="#b7c8da" d="M55 115l25 19v62l-25-16Z"/>
        <path fill="none" stroke="white" opacity=".8" d="M55 115l25 19 178-55M80 134v62M110 148l121-36"/>
        <ellipse cx="94" cy="174" rx="4" ry="5" fill="#435b74"/><ellipse cx="244" cy="136" rx="4" ry="5" fill="#435b74"/>`,
      opony: `<g transform="translate(0,-8) rotate(-12,160,130)">
        <path d="M123 39h49c93 0 93 177 0 177h-51Z" fill="#29373e"/>
        <path stroke="#52636c" stroke-width="6" fill="none" d="M141 41l29 4 16-2m-13 9 23 6 16-4m-24 13 24 7 15-5m-31 16 26 7 16-5m-37 18 27 7 14-5m-39 18 26 7 14-5m-42 19 27 7 14-6m-47 19 26 7 16-7m-50 17 26 7 16-8m-59 15 26 7 20-8m-79 12 30 4 21-8"/>
        <ellipse cx="130" cy="127" rx="74" ry="89" fill="#38464d"/>
        <ellipse cx="130" cy="127" rx="61" ry="73" fill="#26353c" stroke="#57656c" stroke-width="2"/>
        <ellipse cx="130" cy="127" rx="45" ry="55" fill="#33454d" stroke="url(#alum)" stroke-width="8"/>
        <path stroke="url(#alum)" stroke-width="14" fill="none" d="M130 73v54l27 43m-70-61 43 18 42-18m-42 18-27 43"/>
        <ellipse cx="130" cy="127" rx="17" ry="21" fill="url(#alum)"/>
        <ellipse cx="130" cy="127" rx="7" ry="9" fill="#4a5a62"/></g>`
    };
    return `<svg aria-hidden="true" class="drawing" viewBox="0 0 320 245">
      <defs><linearGradient id="alum" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".45" stop-color="#e1e9ed"/><stop offset="1" stop-color="#91a9be"/></linearGradient></defs>
      <ellipse cx="158" cy="203" rx="115" ry="16" fill="currentColor" opacity=".08"/>
      <g class="piece">${scenes[id] || ''}</g></svg>`;
  }

  function progress(step) {
    const steps = ['Wybór', 'Szczegóły', 'Płatność', isService ? 'Wizyta' : 'Realizacja'];
    $('progress').innerHTML = steps.map((text, i) => `<li ${i === step ? 'aria-current="step"' : i < step ? 'class="done"' : ''}>
      <span>${i < step ? '✓' : i + 1}</span>${text}</li>`).join('');
  }

  function product(item, editing) {
    const variants = editing && catalog.length > 1 ? `<div class="tabs" role="group" aria-label="Wybór produktu">
      ${catalog.map(v => `<button data-item="${esc(v.id)}" aria-pressed="${item.id === v.id}">${esc(v.name)}</button>`).join('')}</div>` : '';
    return `<section class="product" aria-label="Wybrana oferta">${variants}${illustration(item.id)}
      <div><h2>${esc(item.name)}</h2><p class="price">${money(item.price_grosz)}</p>
      <p class="meta">${icon(isService ? 'clock' : 'truck')}${esc(deliveryText(item))}</p>
      ${editing && item.stock === 0 ? '<strong>Brak dostępności</strong>' : ''}</div></section>`;
  }

  function calendarDay(offset = 0) {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    return new Intl.DateTimeFormat('sv-SE', {timeZone: 'Europe/Warsaw'}).format(date);
  }

  function booking() {
    return `<div id="booking">
      <label for="day"><strong>${isService ? 'Termin wizyty' : 'Proponowany termin montażu'}</strong></label>
      <div class="booking"><input type="date" id="day" min="${calendarDay()}" max="${calendarDay(90)}" value="${esc(state.day)}" required>
      <div class="slots" role="group" aria-label="Godzina">
        ${['09:00','12:00','15:00'].map(t => `<button data-slot="${t}" aria-pressed="${state.slot === t}">${t}</button>`).join('')}
      </div></div></div>`;
  }

  function options() {
    const check = (id, on, title, caption) => `<label class="check">
      <input type="checkbox" id="${id}" ${on ? 'checked' : ''}>
      <span><strong>${title}</strong><small>${caption}</small></span></label>`;
    const corrected = state.revision === 'corrected';
    switch (state.item_id) {
      case 'panel':
        return `<div class="note ${corrected ? '' : 'warn'}">
          <strong>${corrected ? 'Wymiary są zgodne' : 'Projekt i plik DXF różnią się'}</strong>
          <p>Projekt · 800 × 480 mm, otwory Ø 8 mm</p>
          <p>${corrected ? 'Nowy DXF · 800 × 480 mm, otwory Ø 8 mm' : 'DXF · 400 × 250 mm, otwory Ø 6 mm'}</p></div>`
          + check('corrected', corrected, 'Akceptuję poprawioną wersję', '800 × 480 mm, otwory Ø 8 mm');
      case 'uchwyt':
        return check('point', state.point === 'LOD01A', 'Wybieram Paczkomat LOD01A',
          'Przykładowy punkt odbioru w Łodzi.');
      case 'opony':
        return booking() + '<p class="hint">Dostępność sprawdzimy przed rezerwacją. Usługę wykonamy w serwisie.</p>';
      case 'korpus':
        return check('assembly', state.assembly, 'Poproś o montaż',
          'Zapytanie jest bezpłatne. Firma potwierdzi termin osobno.')
          + (state.assembly ? booking() : '');
      default:
        return '';
    }
  }

  function editor() {
    return `<h1 tabindex="-1">${isService ? 'Wybierz termin wizyty' : 'Dopasuj zamówienie'}</h1>
      <div class="composer">
        <textarea id="prompt" rows="2" maxlength="300" aria-label="Opisz, czego potrzebujesz" placeholder="Np. ${phrase}">${esc(state.text)}</textarea>
        <div class="tools">
          <button class="plain" id="dictate" data-act="dictate">${icon('mic')}Mów</button>
          <button class="plain" data-act="read">${icon('audio')}Czytaj</button>
          <button class="small" data-act="match" aria-label="Dopasuj do opisu">Dopasuj ${icon('arrow')}</button>
        </div>
      </div>
      <p class="hint" id="feedback" role="status"></p>
      <div id="options">${options()}</div>
      <button class="primary" data-act="plan" ${selected().stock === 0 ? 'disabled' : ''}>Sprawdź zamówienie ${icon('arrow')}</button>`;
  }

  function summary() {
    const item = selected();
    const next = plan.steps.map(step => step.label).filter(Boolean).join(' · ');
    let confirm = loginLink('Zaloguj się przez PersonAuth', 'primary');
    if (customer()) confirm = `<button class="primary" data-act="create">${isService ? 'Rezerwuję testowo' : 'Zamawiam testowo'}</button>`;
    else if (signedIn()) confirm = '<p class="hint">Zamówienia składa klient. Zmień konto, aby kupić.</p>';
    return `<h1 tabindex="-1">Sprawdź szczegóły</h1>
      <dl class="summary">
        ${detail('Sprzedawca', name)}
        ${item.id === 'panel' ? detail('Projekt CNC', '800 × 480 mm, Ø 8 mm') : ''}
        ${!isService ? detail('Odbiór', state.point || deliveryText(item)) : ''}
        ${state.assembly ? detail('Montaż', 'Zapytanie bez opłat') : ''}
        ${(isService || state.assembly) ? detail(isService ? 'Wizyta' : 'Propozycja terminu', serviceDate(state)) : ''}
        ${detail('Razem', money(plan.price_grosz), 'total')}
      </dl>
      ${next ? `<p class="note">${esc(next)}</p>` : ''}
      <p class="hint">Płatność testową potwierdzisz osobno.${state.assembly ? ' Cena obejmuje tylko korpus.' : ''}</p>
      <div class="actions"><button data-act="edit">Zmień</button>${confirm}</div>`;
  }

  function stage(order) {
    if (order.stage === 'draft' && order.payment_id) return 'Płatność przyjęta';
    if (order.stage === 'scheduled' && order.assembly) return 'Montaż potwierdzony';
    if (order.stage === 'delivered' && isService) return 'Usługa wykonana';
    if (order.stage === 'delivered' && order.assembly_done) return 'Montaż wykonany';
    return labels[order.stage] || 'W trakcie realizacji';
  }
  function actions(order) {
    const inpost = order.payment === 'inpost_pay';
    return {
      pay: order.payment_id ? 'Ponów zapis opłaconego zamówienia' : (inpost ? 'Symuluj InPost Pay' : 'Symuluj płatność') + ' · ' + money(order.price_grosz),
      ship: 'Nadaj przesyłkę', deliver: 'Doręcz przesyłkę', approve: 'Zatwierdź montaż',
      finish: isService ? 'Potwierdź wykonanie usługi' : 'Potwierdź wykonanie montażu',
      receive: isService || order.assembly ? 'Potwierdzam wykonanie' : 'Potwierdzam odbiór'
    };
  }
  function orderView(o) {
    const options = actions(o);
    const next = actor.reviewer ? [] : o.next.filter(a => Object.hasOwn(options, a));
    const actionsHtml = next.map(a => `<button class="primary" data-step="${a}">${esc(options[a])}</button>`).join('');
    const simulated = next.some(a => ['ship','deliver','approve','finish'].includes(a));
    const noAction = o.stage === 'received' ? 'Zamówienie zakończone.' : 'Odśwież status, aby sprawdzić kolejny krok.';
    return `<div><p class="hint">Zamówienie nr ${esc(o.id)}</p><h1 tabindex="-1">${esc(stage(o))}</h1></div>
      <dl class="summary">
        ${o.point ? detail('Punkt odbioru', o.point) : ''}
        ${o.tracking_id ? detail('Numer przesyłki', o.tracking_id) : ''}
        ${o.assembly && !o.assembly_done && !['scheduled', 'received'].includes(o.stage)
          ? detail('Montaż', 'Do potwierdzenia po dostawie') : ''}
        ${o.day ? detail(isService ? 'Wizyta' : 'Termin montażu', serviceDate(o)) : ''}
        ${detail('Płatność', o.stage === 'draft' && !o.payment_id ? 'Do zapłaty' : 'Opłacono testowo')}
      </dl>
      ${simulated ? '<p class="note"><strong>Symulacja po stronie firmy</strong><br>Przejdź do kolejnego etapu tak, jak zrobiłaby to firma.</p>' : ''}
      ${actionsHtml || `<p class="hint">${noAction}</p>`}
      <div class="row"><a class="small" href="${api + orderPath(o.id)}/file" download>Pobierz SVGDoc</a>
        <button data-act="new" class="small">${seller() ? 'Lista zamówień' : 'Nowe zamówienie'}</button></div>`;
  }

  function lists() {
    $('history').innerHTML = !signedIn() || (!customer() && !seller()) ? '' : `<div class="row">
      <h2 tabindex="-1">${seller() ? 'Zamówienia klientów' : 'Twoje zamówienia'}</h2>
      <button class="small" data-act="reload">Odśwież</button></div>
      ${orders.map(o => `<article class="row entry" ${o.id === current?.id ? 'aria-current="true"' : ''}>
        <div><strong>${esc(o.name)}</strong><small>Nr ${esc(o.id)}</small></div>
        <span class="badge">${esc(stage(o))}</span><strong>${money(o.price_grosz)}</strong>
        <button class="small" data-open="${esc(o.id)}">Szczegóły</button>
      </article>`).join('') || '<p class="hint">Nie masz jeszcze zamówień.</p>'}`;
  }

  function markets(rows) {
    const sources = {von_halsky: 'InPost Mobile · Von Halsky', inpsa: 'InPost Mobile', allegro: 'Allegro', shop: 'Sklep'};
    $('external').innerHTML = `<h2>Zamówienia z innych platform</h2>
      <p class="hint">Testowy import przez Base.com. Płatności obsługuje platforma sprzedaży.</p>
      ${rows.map(o => `<article class="row entry">
        <div><strong>${esc(catalog.find(i => i.id === o.item_id)?.name || o.item_id)}</strong>
        <small>${esc(sources[o.source] || o.source)} · Nr ${esc(o.id)}</small></div>
        <span class="badge">${esc(labels[o.status] || o.status)}</span><strong>${money(o.price_grosz)}</strong>
      </article>`).join('') || '<p>Brak zamówień z innych platform.</p>'}`;
  }

  function render(focus = false) {
    const item = current ? {
      ...catalog.find(i => i.id === current.item_id),
      id: current.item_id, price_grosz: current.price_grosz, name: current.name
    } : selected();
    if (seller() && !current) {
      $('progress').innerHTML = $('screen').innerHTML = '';
    } else if (item) {
      const step = current ? current.stage === 'draft' ? 2 : 3 : plan ? 1 : 0;
      progress(step);
      $('screen').innerHTML = `<div class="panel">${product(item, step === 0)}
        <section class="content">${current ? orderView(current) : plan ? summary() : editor()}</section></div>`;
      grow();
    } else {
      $('screen').innerHTML = '<p>Brak dostępnych ofert.</p>';
    }
    lists();
    if (focus) {
      const el = document.querySelector('h1') || document.querySelector('#history h2');
      el?.focus({preventScroll: true});
      if ($('screen').getBoundingClientRect().top < 0) $('progress').scrollIntoView();
    }
  }

  function grow() {
    const el = $('prompt');
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = el.scrollHeight + 'px';
  }

  function dictate() {
    if (speech) return speech.stop();
    const Reader = window.SpeechRecognition || window.webkitSpeechRecognition;
    const hint = $('feedback');
    if (!Reader) {
      hint.textContent = 'W tej przeglądarce nie działa dyktowanie. Wpisz opis lub użyj mikrofonu klawiatury.';
      $('prompt').focus();
      return;
    }
    window.speechSynthesis?.cancel();
    const input = $('prompt');
    const control = $('dictate');
    const recognizer = new Reader();
    recognizer.lang = 'pl-PL';
    recognizer.onresult = e => {
      if (!input.isConnected) return;
      input.value = e.results[0][0].transcript.slice(0, input.maxLength);
      input.dispatchEvent(new Event('input', {bubbles: true}));
      hint.textContent = 'Sprawdź opis i wybierz „Dopasuj”.';
    };
    recognizer.onerror = () => {
      hint.textContent = 'Nie udało się rozpoznać mowy. Spróbuj ponownie albo wpisz opis.';
    };
    recognizer.onend = () => {
      if (speech === recognizer) speech = null;
      control.setAttribute('aria-pressed', 'false');
      control.innerHTML = icon('mic') + 'Mów';
    };
    try {
      recognizer.start();
      speech = recognizer;
      control.setAttribute('aria-pressed', 'true');
      control.innerHTML = icon('mic') + 'Zakończ';
      hint.textContent = 'Słucham…';
    } catch { recognizer.onerror(); }
  }

  function read() {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      $('feedback').textContent = 'Odczyt głosowy jest niedostępny w tej przeglądarce.';
      return;
    }
    if (speech) speech.abort();
    const engine = window.speechSynthesis;
    if (engine.speaking) return engine.cancel();
    const sentence = [name, selected().name, money(selected().price_grosz), state.text, $('options').innerText].join('. ');
    const msg = new SpeechSynthesisUtterance(sentence);
    msg.lang = 'pl-PL';
    engine.speak(msg);
  }

  // Never send a project, contact data or credentials in the login URL.
  // Restore only the selection in this tab, not the dictated text.
  function remember() {
    const {text, ...fields} = state;
    try {
      sessionStorage.setItem(storageKey, JSON.stringify({...fields, time: Date.now()}));
    } catch { /* The customer can still select the item after login. */ }
  }

  function restore() {
    try {
      const draft = JSON.parse(sessionStorage.getItem(storageKey));
      sessionStorage.removeItem(storageKey);
      if (!draft || !customer() || Date.now() - draft.time > 600000
          || !catalog.some(item => item.id === draft.item_id)) return;
      state.item_id = draft.item_id;
      state.day = /^\d{4}-\d\d-\d\d$/.test(draft.day) ? draft.day : '';
      state.slot = ['09:00','12:00','15:00'].includes(draft.slot) ? draft.slot : '';
      state.assembly = draft.assembly === true;
      state.point = draft.point === 'LOD01A' ? draft.point : '';
      state.revision = draft.revision === 'corrected' ? 'corrected' : 'example';
      announce('Przywrócono wybór. Sprawdź szczegóły przed złożeniem zamówienia.');
    } catch { /* No session storage. */ }
  }

  async function reload() {
    const data = await request(api + '/orders');
    orders = data.orders;
    if (current) current = orders.find(o => o.id === current.id) || null;
    render();
    if (seller()) markets((await request(api + '/marketplace')).orders);
  }

  async function start() {
    const [me, result] = await Promise.all([request('/auth/me'), request(api + '/catalog')]);
    actor = me.actor;
    $('account').innerHTML = signedIn() ?
      `<span class="wide">${customer() ? 'Klient' : seller() ? 'Firma' : 'Moje konto'}</span><button data-act="logout">Wyloguj</button>`
      : loginLink('Zaloguj <span class="wide">przez PersonAuth</span>', '');
    catalog = result.items;
    state.item_id = catalog[0]?.id || '';
    restore();
    render();
    if (seller() || customer()) await reload();
  }

  function draft() {
    const id = state.item_id;
    return {
      text: state.text.trim() || selected().name, item_id: id,
      ...(id === 'panel' ? {revision: state.revision} : {}),
      ...(id === 'uchwyt' ? {point: state.point} : {}),
      ...(id === 'korpus' ? {assembly: state.assembly} : {}),
      ...(isService || state.assembly ? {day: state.day, slot: state.slot} : {})
    };
  }

  async function match() {
    if (!state.text.trim()) {
      $('feedback').textContent = 'Najpierw wpisz lub podyktuj opis.';
      return;
    }
    const {plan: suggestion} = await request(api + '/plan', {text: state.text.trim()});
    const item = catalog.find(i => i.id === suggestion.item_id);
    if (item && item.id !== state.item_id) {
      state = {...blank(), item_id: item.id, text: state.text};
    }
    if (state.item_id === 'korpus') {
      state.assembly = suggestion.assembly ?? (/montaż/i.test(state.text) && !/bez\s+montaż/i.test(state.text));
    }
    render();
    $('feedback').textContent = suggestion.reason || 'Sprawdź dopasowaną ofertę poniżej.';
  }

  async function check() {
    if (state.assembly || isService) {
      if (!state.day || state.day < calendarDay() || state.day > calendarDay(90)) throw new DisplayError('Wybierz dzień w ciągu najbliższych 90 dni.');
      if (!state.slot) throw new DisplayError('Wybierz godzinę.');
    }
    const {plan: result} = await request(api + '/plan', draft());
    if (result.decision !== 'suggest') throw new DisplayError(result.reason || 'Sprawdź zaznaczone opcje.');
    if (result.item_id !== state.item_id || result.price_grosz !== selected().price_grosz) {
      throw new DisplayError('Oferta się zmieniła. Odśwież stronę, aby sprawdzić nową cenę.');
    }
    if (state.item_id === 'panel' && state.revision !== 'corrected') throw new DisplayError('Zaakceptuj zgodną wersję DXF.');
    if (state.item_id === 'uchwyt' && state.point !== 'LOD01A') throw new DisplayError('Wybierz punkt odbioru.');
    plan = result;
    render(true);
  }

  // Reuse the same request ID when the order response is interrupted.
  async function create() {
    if (!customer() || !plan || current) return;
    const fields = draft();
    const data = JSON.stringify(fields);
    if (!pending || pending.data !== data) pending = {data, id: crypto.randomUUID()};
    const result = await request(api + '/orders', {...fields, request_id: pending.id});
    accept(result);
    pending = null;
  }

  function accept(result) {
    const order = result.order || result;
    if (!order.id || !Array.isArray(order.next)) throw new DisplayError('Sprawdź status na liście zamówień.');
    current = order;
    plan = null;
    orders = [order, ...orders.filter(o => o.id !== order.id)];
    render(true);
  }

  async function handle(btn) {
    if (btn.dataset.act !== 'dictate') speech?.abort();
    if (btn.dataset.act !== 'read') window.speechSynthesis?.cancel();
    if (btn.hasAttribute('data-item')) {
      const id = btn.dataset.item;
      if (state.item_id !== id) {
        state = {...blank(), item_id: id};
        render();
        [...document.querySelectorAll('[data-item]')].find(el => el.dataset.item === id)?.focus();
      }
      return;
    }
    if (btn.dataset.slot) {
      state.slot = btn.dataset.slot;
      document.querySelectorAll('[data-slot]').forEach(el => el.setAttribute('aria-pressed', String(el.dataset.slot === state.slot)));
      return;
    }
    if (btn.dataset.open) {
      current = orders.find(o => o.id === btn.dataset.open);
      plan = null;
      return render(true);
    }
    if (btn.dataset.step && !actor.reviewer && current?.next.includes(btn.dataset.step)) {
      const result = await request(api + orderPath(current.id), {action: btn.dataset.step});
      return accept(result);
    }
    switch (btn.dataset.act) {
      case 'retry': return location.reload();
      case 'logout':
        await request('/auth/logout', {});
        return location.reload();
      case 'read': return read();
      case 'dictate': return dictate();
      case 'match': return match();
      case 'plan': return check();
      case 'edit':
        plan = null;
        return render(true);
      case 'create': return create();
      case 'new':
        current = plan = null;
        state = {...blank(), item_id: catalog[0]?.id || ''};
        return render(true);
      case 'reload': return reload();
    }
  }

  document.addEventListener('click', event => {
    if (event.target.closest('[data-login]')) remember();
    const btn = event.target.closest('button');
    if (btn && !busy) run(() => handle(btn));
  });
  document.addEventListener('input', event => {
    if (event.target.id === 'prompt') {
      state.text = event.target.value;
      $('feedback').textContent = '';
      grow();
    }
  });
  document.addEventListener('change', event => {
    const el = event.target;
    if (el.id === 'day') state.day = el.value;
    if (el.id === 'point') state.point = el.checked ? 'LOD01A' : '';
    if (el.id === 'assembly' || el.id === 'corrected') {
      if (el.id === 'assembly') state.assembly = el.checked;
      else state.revision = el.checked ? 'corrected' : 'example';
      $('options').innerHTML = options();
      $(el.id).focus({preventScroll: true});
    }
    if ($('feedback')) $('feedback').textContent = '';
    announce('', true);
  });
  window.addEventListener('pagehide', () => {
    speech?.abort();
    window.speechSynthesis?.cancel();
  });
  window.addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
  run(async () => {
    try { await start(); }
    catch (e) {
      if (!catalog.length) $('screen').innerHTML = '<button data-act="retry">Spróbuj ponownie</button>';
      throw e;
    }
  });
})();
