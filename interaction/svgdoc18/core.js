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
