#!/usr/bin/env python3
"""Does an advisory model improve the short list on requests that nobody has scored yet?

  prepare: rank requests with uri-router-rs + E5 (no model)       ask: one model answers the same requests
  report:  choose limits on dev, then score the held-out requests

The requests are the rows of the MASSIVE `test` partition after the first 1000 of each language.
Those first 1000 were used by candidate-ranking.json. The rule was fixed before the first reading:
a model chooses among the first five operations or `none`; its limit is the smallest confidence at
which no more than 1% of the dev requests are recognised wrongly. The same rule sets the baseline, on all
dev requests, because it needs no model.
"""
import argparse, json, random, sys, time, urllib.request
from pathlib import Path
import numpy as np

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent / "core")]
import retrieval_benchmark as base  # noqa: E402
from dsllm.candidate_ranking import LightE5, SemanticIndex, certainty, fuse  # noqa: E402

EXAMPLES, SHOWN, SEED = 5, 5, 675


def rows_of(data, lang, part, count):
    train, _ = base.load(data, lang)
    rows = [json.loads(x) for x in open(data / f"1.1/data/{base.LANGS[lang]}.jsonl", encoding="utf-8")]
    rows = [r for r in sorted(rows, key=lambda r: base.digest(r["id"])) if r["partition"] == part]
    rows = rows[base.QUERIES[part]:]  # everything that an earlier benchmark has read is left out
    return [(r["id"], r["utt"], r["intent"] if r["intent"] in train else None) for r in rows][:count]


def prepare(args):
    import uri_router_rs
    assert uri_router_rs.is_cdylib_ready(), "build uri-router-rs first"
    encoder, texts, owners, parts = LightE5(args.models / "e5"), {}, [], []
    loaded = {lang: (base.load(args.data, lang)[0], np.load(args.data / f"e5-{lang}.npz")) for lang in base.LANGS}
    for n, intent in enumerate(loaded["pl"][0]):
        texts[intent] = [base.described(intent)]
        parts.append(loaded["pl"][1][f"train/{intent}"][:1])
        for own, vectors in loaded.values():
            texts[intent] += own[intent][:EXAMPLES]
            parts.append(vectors[f"train/{intent}"][1:1 + EXAMPLES])
        owners += [n] * len(texts[intent])
    index = SemanticIndex(list(texts), owners, np.concatenate(parts), "advisory")
    candidates = [{"uri": i, "description": t[0], "examples": t[1:]} for i, t in texts.items()]
    out = []
    for part, count in (("dev", args.dev), ("test", args.test)):
        for lang in base.LANGS:
            for key, text, wanted in rows_of(args.data, lang, part, count):
                start = time.perf_counter()
                lexical = [i["uri"] for i in uri_router_rs.route_query(text, candidates, top_k=len(candidates))["ranked"]]
                semantic = index.rank(encoder.embed("query: " + text))
                merged = fuse(lexical, [i for i, _s in semantic])
                out.append({"part": part, "lang": lang, "id": key, "text": text, "wanted": wanted, "first": merged[:SHOWN],
                            "lexical": lexical[:SHOWN], "semantic": [i for i, _s in semantic[:SHOWN]],
                            "sure": round(certainty(lexical, semantic), 5), "ms": round((time.perf_counter() - start) * 1000, 2)})
    args.result.write_text(json.dumps({"texts": texts, "rows": out}, ensure_ascii=False))
    print({p: sum(r["part"] == p for r in out) for p in ("dev", "test")})


def post(url, body, timeout=180):
    request = urllib.request.Request(url, json.dumps(body).encode(), {"Content-Type": "application/json"})
    with urllib.request.urlopen(request, timeout=timeout) as answer:
        return json.loads(answer.read())


def ask(args):
    """Answers go to a file line by line, so a stopped run continues. The candidate order is shuffled."""
    prepared = json.loads(args.prepared.read_text())
    done = {tuple(json.loads(x)["key"]) for x in open(args.result)} if args.result.exists() else set()
    chosen, taken = [], {}
    for row in prepared["rows"]:
        group = (row["part"], row["lang"])
        taken[group] = taken.get(group, 0) + 1
        if taken[group] <= (args.dev if row["part"] == "dev" else args.test):
            chosen.append(row)
    random.Random(SEED).shuffle(chosen)
    with open(args.result, "a") as out:
        for row in chosen:
            key = (row["part"], row["lang"], row["id"])
            if key in done:
                continue
            order = list(row["first"])
            random.Random(f"{SEED}{key}").shuffle(order)
            texts = prepared["texts"]
            own = {"pl": 1, "en": 1 + EXAMPLES, "de": 1 + 2 * EXAMPLES}[row["lang"]]
            criteria = {i: f"{texts[i][0]}, e.g. {texts[i][own]}; {texts[i][own + 1]}" for i in order}
            criteria["none"] = "None of these operations fits the request."
            start = time.perf_counter()
            if args.model.startswith("d1"):
                answer = post(args.url + "/v1/systemone", {"model": args.model, "state": f"User request: {row['text']}", "questions": {
                    "op": {"type": "choice", "instructions": "Select the operation that the user asks for.", "criteria": criteria}}})["answers"]["op"]
                choice, sure = answer["choice"], answer["confidence"]
            else:
                answer = post(args.url + "/api/chat", {"model": args.model, "stream": False, "think": False, "options": {"temperature": 0, "num_predict": 40},
                    "format": {"type": "object", "properties": {"operation": {"enum": list(criteria)}}, "required": ["operation"]},
                    "messages": [{"role": "user", "content": "Select the operation that the user asks for. Answer with JSON.\n" + "\n".join(f"{k}: {v}" for k, v in criteria.items()) + "\nUser request: " + row["text"]}]})
                try:
                    choice = json.loads(answer["message"]["content"])["operation"]
                except (ValueError, KeyError):
                    choice = "none"
                sure = 1.0
            out.write(json.dumps({"key": key, "choice": choice, "sure": sure, "ms": round((time.perf_counter() - start) * 1000)}) + "\n")
            out.flush()


def limit_of(rows):
    """Smallest limit at which at most 1% of all dev requests are recognised wrongly."""
    best = float("inf")
    for limit in sorted({r[1] for r in rows if r[0]}, reverse=True):
        if sum(bool(c) and s >= limit and c != w for c, s, w in rows) > 0.01 * len(rows):
            break
        best = limit
    return best


def outcome(rows, limit):
    known, unknown = [r for r in rows if r[2]], [r for r in rows if not r[2]]
    taken = lambda r: bool(r[0]) and r[1] >= limit
    return {"recognised": base.share(sum(taken(r) and r[0] == r[2] for r in known), len(known)),
            "wrong_operation": base.share(sum(taken(r) and r[0] != r[2] for r in known), len(known)),
            "unknown_accepted": base.share(sum(map(taken, unknown)), len(unknown))}


def report(args):
    prepared = json.loads(args.prepared.read_text())["rows"]
    table = {tuple((r["part"], r["lang"], r["id"])): r for r in prepared}
    full = [r for r in prepared if r["part"] == "test" and r["wanted"]]
    result = {"held_out_requests": sum(r["part"] == "test" for r in prepared), "recall": {}, "models": {}}
    for name, field in (("lexical", "lexical"), ("E5", "semantic"), ("merged", "first")):
        result["recall"][name] = {f"@{k}": base.share(sum(r["wanted"] in r[field][:k] for r in full), len(full)) for k in (1, 3, 5)}
    base_rows = {p: [(r["lexical"][0] if r["lexical"] else None, r["sure"], r["wanted"]) for r in prepared if r["part"] == p] for p in ("dev", "test")}
    base_limit = limit_of(base_rows["dev"])
    result["baseline_on_all_requests"] = {"limit": base_limit, **outcome(base_rows["test"], base_limit)}
    given = {path: {tuple(a["key"]): a for a in map(json.loads, open(path))} for path in args.answers}
    shared = set.intersection(*map(set, given.values())) if given else set()  # all models are scored on the same requests
    for path, every in given.items():
        answers = {k: a for k, a in every.items() if k in shared}
        cell = {}
        for part in ("dev", "test"):
            keys = [k for k in answers if k[0] == part]
            cell[part] = {"model": [(None if answers[k]["choice"] == "none" else answers[k]["choice"], answers[k]["sure"], table[k]["wanted"]) for k in keys],
                          "baseline": [(table[k]["lexical"][0] if table[k]["lexical"] else None, table[k]["sure"], table[k]["wanted"]) for k in keys],
                          "first": [(table[k]["first"][0], 1, table[k]["wanted"]) for k in keys]}
        ms = [answers[k]["ms"] for k in answers]
        limits = {"model": limit_of(cell["dev"]["model"]), "baseline": base_limit}
        result["models"][Path(path).stem] = {"dev_requests": len(cell["dev"]["model"]), "test_requests": len(cell["test"]["model"]),
            "limits_from_dev": {k: v if np.isfinite(v) else None for k, v in limits.items()},
            "baseline_with_limit": outcome(cell["test"]["baseline"], limits["baseline"]), "model_with_limit": outcome(cell["test"]["model"], limits["model"]),
            "first_of_ranking_always": outcome(cell["test"]["first"], 0), "model_always": outcome(cell["test"]["model"], 0),
            "ms": {f"p{q}": int(np.percentile(ms, q)) for q in (50, 95)}}
    ms = [r["ms"] for r in prepared]
    result["ranking_ms"] = {f"p{q}": round(float(np.percentile(ms, q)), 1) for q in (50, 95)}
    args.result.write_text(json.dumps(result, indent=1) + "\n")
    print(json.dumps(result, indent=1))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("step", choices=("prepare", "ask", "report"))
    for name in ("data", "models", "router", "prepared", "result"):
        parser.add_argument("--" + name, type=Path)
    parser.add_argument("--answers", type=Path, nargs="*", default=[])
    parser.add_argument("--model", default="d1:2b")
    parser.add_argument("--url", default="http://127.0.0.1:18962")
    parser.add_argument("--dev", type=int, default=500)
    parser.add_argument("--test", type=int, default=1974)
    args = parser.parse_args()
    if args.router:
        sys.path.insert(0, str(args.router))
    {"prepare": prepare, "ask": ask, "report": report}[args.step](args)
