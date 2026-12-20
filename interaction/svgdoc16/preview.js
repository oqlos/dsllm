"use strict";
// Script-free artwork; no prompt, filenames or file contents enter a public thumbnail.
globalThis.SVGDocPreview = (() => {
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (x) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&apos;",
        })[x],
    );
  const rect = (x, y, w, h, r, c) =>
    `<rect x="` +
    x +
    `" y="` +
    y +
    `" width="` +
    w +
    `" height="` +
    h +
    `" rx="` +
    r +
    `" fill="` +
    c +
    `"/>`;
  const txt = (x, y, s, size = 18, color = "#14373c", weight = 500) =>
    '<text x="' +
    x +
    '" y="' +
    y +
    '" font-size="' +
    size +
    '" fill="' +
    color +
    '" font-weight="' +
    weight +
    '">' +
    esc(s) +
    "</text>";
  const small = (s, n) =>
    Array.from(s).length > n
      ? Array.from(s)
          .slice(0, n - 1)
          .join("") + "…"
      : s;
  const line = (d, c, w = 3) =>
    '<path d="' +
    d +
    '" stroke="' +
    c +
    '" stroke-width="' +
    w +
    '" stroke-linecap="round" stroke-linejoin="round" fill="none"/>';
  const names = {
    map: "Mapa",
    notes: "Notatki",
    checklist: "Lista zadań",
    form: "Formularz",
    source: "Edytor tekstu",
    files: "Pliki",
    chat: "Czat",
    table: "Tabela",
    timeline: "Historia",
    video: "Wideo",
    poster: "Plakat",
    chart: "Wykres",
    invoice: "Faktura",
    scan: "OCR",
    pdfgrid: "PDF",
    calc: "Koszty",
    captions: "Napisy",
    board: "Tablica",
    quiz: "Quiz",
    tone: "Dźwięk",
    photo: "Zdjęcia",
    draw: "Rysunek",
    sheet: "Kolaż",
    compare: "Porównanie",
    timer: "Zegar",
    codes: "Kody",
    palette: "Paleta",
  };
  function artwork(keys, i, c) {
    let x =
      rect(310, 88, 288, 209, 17, "#ffffff") +
      rect(332, 108, 76, 8, 4, c) +
      rect(518, 108, 57, 8, 4, "#e0e9e9");
    if (i === 0) {
      for (let j = 0; j < 3; j++) {
        let y = 139 + 42 * j;
        x +=
          rect(331, y, 246, 35, 8, "#f0f5f4") +
          rect(342, y + 7, 17, 21, 3, c) +
          rect(372, y + 11, 102 - j * 13, 5, 3, "#557174") +
          rect(372, y + 21, 66, 4, 2, "#acbfbe") +
          line("M545 " + (y + 17) + "l5 5 10 -11", c, 2.7);
      }
    } else if (i === 3) {
      for (let j = 0; j < 3; j++)
        x +=
          rect(339 + 67 * j, 149, 58, 77, 9, j === 2 ? c : "#dfecea") +
          txt(
            354 + 67 * j,
            195,
            "v" + (j + 1),
            19,
            j === 2 ? "#fff" : "#426966",
            700,
          );
      x +=
        rect(338, 246, 220, 9, 5, "#dbe9e6") +
        rect(338, 246, 190, 9, 5, c) +
        line("M549 179v23m-10 -10 10 10 10 -10", c);
    } else if (i === 2 && keys.includes("map")) {
      x +=
        rect(331, 135, 246, 135, 10, "#d9efdf") +
        line(
          "M340 209L447 154L570 220M410 144L392 261M489 263L527 145",
          "#fff",
          9,
        ) +
        line("M335 248L422 207L455 218L536 172", c, 4) +
        '<path d="M470 213 Q427 163 470 157 Q513 163 470 213" fill="' +
        c +
        '"/><circle cx="470" cy="177" r="7" fill="white"/>';
    } else if (
      i === 2 &&
      keys.some((k) =>
        ["video", "photo", "poster", "sheet", "draw"].includes(k),
      )
    ) {
      x +=
        rect(332, 134, 242, 110, 9, "#203b49") +
        '<path d="M445 166l33 22-33 22Z" fill="#adf1da"/>' +
        rect(332, 255, 242, 6, 3, "#c3d6d5") +
        rect(332, 255, 137, 6, 3, c);
    } else if (
      i === 2 &&
      keys.some((k) => ["chart", "calc", "table", "invoice"].includes(k))
    ) {
      for (const [j, h] of [47, 88, 59, 103, 73, 125].entries())
        x += rect(338 + j * 40, 265 - h, 28, h, 5, j % 2 ? c : "#bededb");
    } else if (i === 2 && keys.includes("chat")) {
      x +=
        rect(330, 137, 151, 35, 13, "#dae9e8") +
        rect(392, 182, 179, 35, 13, c) +
        rect(330, 227, 137, 35, 13, "#dae9e8");
      for (let j = 0; j < 3; j++)
        x += rect(
          j === 1 ? 413 : 349,
          153 + j * 45,
          89 + j * 2,
          5,
          2,
          j === 1 ? "white" : "#6c9395",
        );
    } else {
      for (let j = 0; j < 4; j++)
        x +=
          rect(331, 140 + j * 32, 15, 15, 4, j <= i ? c : "#d8e6e3") +
          rect(
            357,
            144 + j * 32,
            [159, 194, 138, 178][j],
            8,
            4,
            j <= i ? "#50777a" : "#d8e6e3",
          );
    }
    return x;
  }
  function render(p = {}, mode = "animated", version = 1) {
    const locked = p.protection === "sealed",
      ks = locked ? [] : (p.tags || []).filter((k) => Object.hasOwn(names, k)),
      t = locked ? "Prywatny dokument" : p.title || "Projekt SVGDoc",
      accent = ks.includes("map")
        ? "#0c765a"
        : ks.includes("video")
          ? "#63569c"
          : ks.includes("table")
            ? "#225d9e"
            : "#126961",
      actions = locked
        ? [
            "Dokument prywatny",
            "Dostęp z hasłem",
            "Dane ukryte",
            "Otwórz lokalnie",
          ]
        : [
            "Dodaj materiały",
            "Ułóż narzędzia",
            ks.includes("map")
              ? "Oznacz punkt"
              : ks.includes("video")
                ? "Sprawdź ujęcie"
                : ks.includes("table")
                  ? "Porównaj dane"
                  : "Edytuj treść",
            "Zapisz wersję",
          ];
    let out =
      '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360" role="img" aria-label="' +
      esc(t) +
      '"><title>' +
      esc(t) +
      '</title><style>@media(prefers-reduced-motion:reduce){.sd16step{opacity:0!important}.sd16first{opacity:1!important}}</style><g font-family="DejaVu Sans, sans-serif">' +
      rect(0, 0, 640, 360, 0, "#102d35") +
      rect(24, 22, 29, 29, 9, "#a7f4ce") +
      line("M31 33l8 4 8 -4M31 39l8 4 8 -4", "#123c40", 2.4) +
      txt(62, 44, "SVGDoc", 21, "#fff", 700) +
      txt(
        493,
        43,
        locked
          ? "AES-GCM"
          : "PODGLĄD  /  v" + Math.max(1, parseInt(version) || 1),
        13,
        "#b5dfd9",
        700,
      ) +
      line("M28 66h583", "#31515a", 1);
    const count = mode === "animated" ? 4 : 1;
    for (let j = 0; j < count; j++) {
      let i = count === 1 ? 2 : j,
        colors = ["#bde7f5", "#e2d5ff", "#a7f4ce", "#f5d6ac"];
      out +=
        '<g class="sd16step ' +
        (!j ? "sd16first" : "") +
        '" opacity="' +
        (!j ? 1 : 0) +
        '">';
      if (count === 4)
        out +=
          '<animate attributeName="opacity" calcMode="discrete" values="' +
          [0, 1, 2, 3, 0].map((n) => Number(n === i)).join(";") +
          '" keyTimes="0;0.25;0.5;0.75;1" dur="8s" repeatCount="indefinite"/>';
      out +=
        txt(32, 113, "0" + (i + 1) + "   /   04", 15, colors[i], 700) +
        txt(32, 147, actions[i], 23, "white", 700) +
        txt(32, 184, small(t, 22), 17, "#c1d9de");
      for (const [idx, k] of ks.slice(0, 3).entries())
        out +=
          rect(33, 205 + 25 * idx, 7, 7, 2, colors[i]) +
          txt(52, 214 + 25 * idx, names[k], 15, "#d5e8e8");
      if (locked)
        out +=
          rect(322, 88, 277, 204, 16, "#1d454b") +
          line("M424 175v-21a36 36 0 0 1 72 0v21", colors[i], 9) +
          rect(409, 170, 102, 77, 12, colors[i]) +
          rect(454, 195, 12, 28, 5, "#12353b");
      else out += artwork(ks, i, accent);
      for (let k = 0; k < 4; k++)
        out += rect(
          32 + k * 147,
          324,
          134,
          6,
          3,
          k === i ? colors[i] : "#35565e",
        );
      out += "</g>";
    }
    return out + "</g></svg>";
  }
  return { render };
})();
