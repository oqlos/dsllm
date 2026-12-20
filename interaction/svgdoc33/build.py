"""Reproducibly extend the trusted Studio reader; never use HTML from user input."""

import argparse
import base64
import hashlib
from pathlib import Path

HERE = Path(__file__).resolve().parent
BASE = HERE.parent / "svgdoc18"
UPSTREAM = "4765b924a2a81dbfd2b00a4bd1f94b476ac9e9486ee8870a898662bc76be6209"


def replace_once(data, source, target):
    if data.count(source) != 1:
        raise ValueError(f"Niezgodny czytnik. Sprawdź wzorzec {source[:48]!r}")
    return data.replace(source, target, 1)


def compile_reader():
    raw = base64.b64decode((BASE / "reader.b64").read_bytes().strip(), validate=True)
    if hashlib.sha256(raw).hexdigest() != UPSTREAM:
        raise ValueError("Zweryfikuj bazowy czytnik Studio i dostosuj rozszerzenie.")
    html = raw.decode()
    tail = (BASE / "bootstrap.svgpart").read_text(encoding="utf-8")
    # Keep a single copy of SDPUBLIC1 / SDC1 in the XML, even for large payloads.
    before, after = 'html.replace("@@PAYLOAD@@", t)', 'html.replace("@@PAYLOAD@@", "")'
    html = replace_once(html, before, after)
    tail = replace_once(tail, before, after)
    html = replace_once(
        html,
        't = document.getElementById("payload").textContent,',
        't = window.parent.document.getElementById("svgdoc-collection").textContent,',
    )
    html = replace_once(
        html,
        "return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));",
        """if (Uint8Array.fromBase64) return Uint8Array.fromBase64(s);
    const raw=atob(s), out=new Uint8Array(raw.length);
    for(let i=0;i<raw.length;i++)out[i]=raw.charCodeAt(i);
    return out;""",
    )
    html = replace_once(
        html,
        'el("h2", "", S.sections[m])',
        'el("h2", "", m==="files"?"Zawartość":S.sections[m])',
    )
    html = replace_once(html, "Jawny · bez hasła", "Jawna kolekcja")
    html = replace_once(
        html,
        'put(el("label", "no-print", "Dodaj pliki · łącznie do 12 MiB"), a)',
        'put(el("details","no-print"),el("summary","muted","Dodaj plik do kolekcji"),put(el("label", "", "Łącznie do 12 MiB"),a))',
    )
    style = (HERE / "deck.css").read_text(encoding="utf-8")
    js = (HERE / "deck.js").read_text(encoding="utf-8")
    html = replace_once(html, "</style></head>", style + "\n</style></head>")
    editor = "  function editor(mount, model, pwd, reader, onSave) {"
    html = replace_once(html, editor, js + "\n" + editor)
    start = html.index(
        "          for (const f of files) {",
        html.index("        function grid() {", html.index(editor)),
    )
    end = html.index("        a.onchange = async () => {", start)
    html = (
        html[:start]
        + """          fileDeck33(g,files.filter(f=>!manifest||!Parts.hidden(f.name)),releaseMedia,u=>urls.push(u),f=>{
            const i=files.indexOf(f);
            if(i<0)return;
            files.splice(i,1);
            mount.dispatchEvent(new Event("svgdoc-files"));
            grid();
            mark();
          });
        }
"""
        + html[end:]
    )
    # Only the explicitly selected offline distribution gets a larger allowance.
    # Nested documents always retain the normal 12 MiB limit, including in this mode.
    dist = replace_once(
        html, "maxBytes = 12 * 1024 ** 2;", "maxBytes = 64 * 1024 ** 2;"
    )
    dist = dist.replace("12 MiB", "64 MiB")
    dist = replace_once(
        dist,
        "async function zip(a, reverse = false)",
        "async function zip(a, reverse = false, size = 96)",
    )
    dist = replace_once(
        dist,
        "(n += x.value.length) > 20 * 1024 ** 2",
        "(n += x.value.length) > size * 1024 ** 2",
    )
    dist = replace_once(
        dist,
        'async function open(t, pwd = "")',
        'async function open(t, pwd = "", nested = false)',
    )
    dist = replace_once(
        dist, "await zip(raw, true)", "await zip(raw, true, nested ? 20 : 96)"
    )
    dist = replace_once(
        dist,
        "filesOk(p, files);\n    validState(p, state);",
        """filesOk(p, files);
    if(nested) ensure(files.reduce((n,f)=>n+f.data.length,0)<=12*1024**2, "SIZE");
    validState(p, state);""",
    )
    # The extra order comparison is available only in the publisher's offline profile.
    dist = replace_once(
        dist,
        "    const tabs=new Map();",
        (HERE / "orders.js").read_text() + "\n    const tabs=new Map();",
    )
    dist = replace_once(
        dist,
        "child(f)&&!releases.includes(f)",
        "child(f)&&!releases.includes(f)&&!orders.includes(f)",
    )
    dist = replace_once(
        dist, "    if(releases.length){", "    addOrders33();\n    if(releases.length){"
    )
    dist = replace_once(
        dist,
        "        contents(f,model,isLocked,sha);",
        "        if(orders.includes(f))showOrder(f,model);else contents(f,model,isLocked,sha);",
    )
    return {
        "reader.b64": base64.b64encode(html.encode()),
        "distribution.b64": base64.b64encode(dist.encode()),
        "bootstrap.svgpart": tail.encode(),
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    for name, value in compile_reader().items():
        target = HERE / name
        if args.check:
            if target.read_bytes() != value:
                raise SystemExit("Niezgodny plik " + name)
        else:
            target.write_bytes(value)
        print(hashlib.sha256(value).hexdigest(), name)
