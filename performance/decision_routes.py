#!/usr/bin/env python3
"""Score every decision stage once, then calibrate and measure the cascade.

  score:  python performance/decision_routes.py score --models DIR --catalog FILE \
              --router DIR --stage lexical --out RAW_DIR
  report: python performance/decision_routes.py report --out RAW_DIR --result FILE

Thresholds come from the calibration cases only. The final cases are read once,
with fixed thresholds. The raw rows can contain private phrases: keep them local.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent / "core")]

import decision_benchmark as bench  # noqa: E402
from dsllm.decision_cascade import DecisionCascade, Stage  # noqa: E402

WRONG_COSTS = 4  # one wrong acceptance weighs as much as four right answers
SHORTLIST = 4  # from each retriever, so a model sees at most eight operations


def side(text):
    return int(hashlib.sha256(text.encode()).hexdigest(), 16) % 2


def synthetic(split):
    data = bench.DATA
    first = [o for o in data["operations"] if not o["added_later"]]

    def view(operations):
        return [{"id": o["id"], "description": o["description"],
                 "phrases": [*o["alias"].values()]}
                for o in operations]

    for lang in bench.LANGS:
        for index, o in enumerate(first):
            yield "paraphrase", lang, o[split][lang], view(first), o["id"]
            if index % 2 == 0:
                rest = [x for x in first if x["capability"] != o["capability"]]
                yield "no_permission", lang, o[split][lang], view(rest), None
        for o in data["operations"]:
            if o["added_later"]:
                yield "registry_added", lang, o[split][lang], view(data["operations"]), o["id"]
        for row in data["negatives"]:
            if row["split"] == split:
                yield row["kind"], lang, row["text"][lang], view(first), None


def hidden_phrase(phrases):
    return min(phrases, key=lambda t: hashlib.sha256(t.encode()).hexdigest())


def manifests(catalog, half):
    """One phrase of each real operation is hidden. The rest stays in the catalogue."""
    rows = [{"id": o["id"], "description": o["description"], "phrases": sorted(o["phrases"])} for o in catalog]
    for index, o in enumerate(rows):
        if len(o["phrases"]) < 2 or side(o["id"]) != half:
            continue
        hidden = hidden_phrase(o["phrases"])
        reduced = {**o, "phrases": [t for t in o["phrases"] if t != hidden]}
        yield "manifest", "mixed", hidden, [*rows[:index], reduced, *rows[index + 1:]], o["id"]
        yield "manifest_removed", "mixed", hidden, [*rows[:index], *rows[index + 1:]], None


def all_cases(catalog, part):
    """The phrases of the dev split are training data, so neither part uses them."""
    yield from synthetic("test" if part == "calibration" else "final")
    yield from manifests(catalog, 0 if part == "calibration" else 1)


class Lexical:
    """The existing dockuri/uri-router-rs ranking, not a new one."""

    def __init__(self, router):
        sys.path.insert(0, str(router / "python"))
        import uri_router_rs

        if not uri_router_rs.is_cdylib_ready():
            raise RuntimeError("build uri-router-rs first; the Python fallback ranks differently")
        self.route, self.cache = uri_router_rs.route_query, {}

    def rank(self, prompt, operations):
        key = id(operations)
        if key not in self.cache:
            self.cache = {key: [{"uri": o["id"], "description": o["description"], "examples": o["phrases"]}
                                for o in operations]}
        ranked = self.route(prompt, self.cache[key], top_k=8)["ranked"]
        return [(r["score"], r["uri"]) for r in ranked]


class Semantic(bench.Embedder):
    def rank(self, prompt, operations):
        for o in operations:
            texts = tuple(t for t in (o["description"], *o["phrases"]) if t) or (o["id"],)
            for text in texts:
                if text not in self.cache:
                    self.cache[text] = self.embed("passage: " + text)
        query = self.embed("query: " + prompt)
        scored = [(max(float(self.cache[t] @ query) for t in
                       [t for t in (o["description"], *o["phrases"]) if t] or [o["id"]]), o["id"])
                  for o in operations]
        return sorted(scored, reverse=True)[:8]


def tool_view(operation):
    """What a language model reads about one operation."""
    text = "; ".join(t for t in (operation["description"], *operation["phrases"][:4]) if t)
    return {"id": operation["id"], "description": text[:200]}


def exact(prompt, operations):
    asked = bench.plain(prompt)
    found = {o["id"] for o in operations if asked in {bench.plain(t) for t in o["phrases"]}}
    return [(1.0, found.pop())] if len(found) == 1 else []


def score(args):
    catalog = json.loads(args.catalog.read_text())
    model = None
    init, cpu = time.perf_counter(), time.process_time()
    if args.stage == "exact":
        rank = exact
    elif args.stage == "lexical":
        rank = Lexical(args.router).rank
    elif args.stage == "e5":
        rank = Semantic(args.models, args.threads).rank
    else:
        model = bench.ToolModel(args.gguf, args.threads)
        lists = [json.loads((args.out / f"{name}.json").read_text())["rows"] for name in ("lexical", "e5")]
    init = {"seconds": round(time.perf_counter() - init, 3), "cpu_seconds": round(time.process_time() - cpu, 3)}
    rows, load, position = [], os.getloadavg()[0], 0
    for part in ("calibration", "final"):
        for kind, lang, text, operations, expected in all_cases(catalog, part):
            wall, cpu = time.perf_counter(), time.process_time()
            if model:
                keep = {i for stage in lists for _s, i in stage[position]["ranked"][:SHORTLIST]}
                assert all(stage[position]["text"] == text for stage in lists)
                choice, value = model.choose(text, [
                    tool_view(o)
                    for o in operations if o["id"] in keep])
                ranked = [(value, choice)] if choice else []
            else:
                ranked = rank(text, operations)
            rows.append({"part": part, "kind": kind, "lang": lang, "text": text, "expected": expected,
                         "operations": len(operations), "ranked": ranked,
                         "ms": round((time.perf_counter() - wall) * 1000, 3),
                         "cpu_ms": round((time.process_time() - cpu) * 1000, 3)})
            position += 1
    args.out.mkdir(parents=True, exist_ok=True)
    result = {"stage": args.stage, "init": init, "rss_peak_mb": bench.peak_rss_mb(), "threads": args.threads,
              "load": [round(load, 1), round(os.getloadavg()[0], 1)],
              "model_sha256": bench.file_sha256(args.gguf) if model else None, "rows": rows}
    (args.out / f"{args.stage}.json").write_text(json.dumps(result, ensure_ascii=False))
    print(args.stage, len(rows), init, result["rss_peak_mb"], result["load"])


def answer(row):
    """Choice, score and distance to the second candidate."""
    ranked = row["ranked"]
    if not ranked:
        return None, 0.0, 0.0
    second = ranked[1][0] if len(ranked) > 1 else 0.0
    return ranked[0][1], min(1.0, ranked[0][0]), ranked[0][0] - second


def fit(rows):
    """Threshold and margin with the best balance on the given calibration rows."""
    answers = [(*answer(r), r["expected"]) for r in rows]
    answers = [a for a in answers if a[0]]

    def cuts(values):
        values = sorted(set(values))
        step = max(1, len(values) // 60)
        return [*values[::step], 2.0]

    def value(low, gap):
        taken = [a for a in answers if a[1] >= low and a[2] >= gap]
        right = sum(a[0] == a[3] for a in taken)
        return right - WRONG_COSTS * (len(taken) - right)

    options = [(value(low, gap), low, gap) for low in cuts(a[1] for a in answers) for gap in cuts(a[2] for a in answers)]
    best = max(options, default=(0, 2.0, 2.0))
    return best[1:] if best[0] > 0 else (2.0, 2.0)


def take(row, limits):
    choice, value, gap = answer(row)
    return choice if choice and value >= limits[0] and gap >= limits[1] else None


def measure(rows, got, spent, cpu):
    def rate(good, total):
        return {"good": good, "total": total, "ci95": bench.wilson(good, total)}

    positive = [i for i, r in enumerate(rows) if r["expected"]]
    negative = [i for i, r in enumerate(rows) if not r["expected"]]
    right = [got[i] == r["expected"] for i, r in enumerate(rows)]
    ordered = sorted(spent)

    def quantile(q):
        return round(ordered[min(len(ordered) - 1, int(len(ordered) * q))], 3)

    groups = {}
    for i, r in enumerate(rows):
        for key in (r["kind"], "language " + r["lang"]):
            groups.setdefault(key, []).append(right[i])
    return {
        "all": rate(sum(right), len(rows)),
        "recognition": rate(sum(right[i] for i in positive), len(positive)),
        "abstention": rate(sum(right[i] for i in negative), len(negative)),
        "accepted": sum(g is not None for g in got),
        "wrong_operation": sum(got[i] is not None and not right[i] for i in positive),
        "false_acceptance": sum(got[i] is not None for i in negative),
        "groups": {k: rate(sum(v), len(v)) for k, v in groups.items()},
        "p50_ms": quantile(0.5), "p95_ms": quantile(0.95), "p99_ms": quantile(0.99),
        "cpu_ms_per_right": round(sum(cpu) / max(1, sum(right)), 3),
    }


def recall(rows, lists, k):
    rows_ = [(i, r) for i, r in enumerate(rows) if r["expected"]]
    hit = sum(any(r["expected"] in [x[1] for x in stage[i]["ranked"][:k]] for stage in lists) for i, r in rows_)
    return {"good": hit, "total": len(rows_), "ci95": bench.wilson(hit, len(rows_))}


def report(args):
    raw = {p.stem: json.loads(p.read_text()) for p in sorted(args.out.glob("*.json"))}
    parts = {part: {n: [r for r in s["rows"] if r["part"] == part] for n, s in raw.items()}
             for part in ("calibration", "final")}
    result = {"schema": "oqlos.dsllm.decision-cascade-benchmark/v1", "wrong_costs": WRONG_COSTS,
              "cases_sha256": bench.file_sha256(HERE / "decision_cases.json"),
              "catalog_sha256": bench.file_sha256(args.catalog) if args.catalog else None,
              "cases": {p: len(parts[p]["exact"]) for p in parts},
              "stages": {n: {k: s[k] for k in ("init", "rss_peak_mb", "load", "threads", "model_sha256")}
                         for n, s in raw.items()},
              "recall": {}, "single": {}, "cascade": {}}
    for part in parts:
        groups = {"lexical": ["lexical"], "e5": ["e5"], "lexical+e5": ["lexical", "e5"]}
        result["recall"][part] = {n: {f"@{k}": recall(parts[part]["exact"], [parts[part][x] for x in g], k)
                                      for k in (1, 3, 8)} for n, g in groups.items()}
    for name in raw:
        limits = (1.0, 0.0) if name == "exact" else fit(parts["calibration"][name])
        rows = parts["final"][name]
        got = [take(r, limits) for r in rows]
        result["single"][name] = {"limits": limits, **measure(rows, got, [r["ms"] for r in rows], [r["cpu_ms"] for r in rows])}
    models = [n for n in raw if n not in ("exact", "lexical", "e5")]
    chains = [["exact", "lexical"], ["exact", "e5"], ["exact", "lexical", "e5"], *(["exact", "lexical", "e5", m] for m in models)]
    for chain in chains:
        limits, left = {}, set(range(len(parts["calibration"]["exact"])))
        for name in chain:  # each stage is fitted on what the stages before it passed on
            rows = parts["calibration"][name]
            limits[name] = (1.0, 0.0) if name == "exact" else fit([rows[i] for i in sorted(left)])
            left = {i for i in left if take(rows[i], limits[name]) is None}
        got, spent, cpu, by = [], [], [], dict.fromkeys(chain, 0)
        for i, first in enumerate(parts["final"]["exact"]):
            now = {}

            def load(name, i=i, now=now):
                row = parts["final"][name][i]

                def backend(_request):
                    now["ms"] = now.get("ms", 0) + row["ms"]
                    now["cpu"] = now.get("cpu", 0) + row["cpu_ms"]
                    return {"choice_id": take(row, limits[name]), "score": answer(row)[1]}
                return lambda: backend

            ids = list(dict.fromkeys([*(x[1] for n in raw for x in parts["final"][n][i]["ranked"]), "none://known"]))
            cascade = DecisionCascade([Stage(n, load(n), 0.0) for n in chain])
            decision, trace = cascade.decide(first["text"], ids[:64], result["cases_sha256"])
            got.append(decision["choice_id"])
            if decision["choice_id"]:
                by[trace[-1]["stage"]] += 1
            spent.append(now["ms"])
            cpu.append(now["cpu"])
        result["cascade"][" > ".join(chain)] = {
            "limits": limits, "decided_by": by, **measure(parts["final"]["exact"], got, spent, cpu)}
    args.result.write_text(json.dumps(result, ensure_ascii=False, indent=1) + "\n")
    for section in ("single", "cascade"):
        for name, r in result[section].items():
            print(f"{name:38} all {r['all']['good']}/{r['all']['total']} right {r['recognition']['good']}/{r['recognition']['total']}"
                  f" abstain {r['abstention']['good']}/{r['abstention']['total']} wrong {r['wrong_operation']} false {r['false_acceptance']}"
                  f" p50 {r['p50_ms']} p95 {r['p95_ms']} {r.get('decided_by', '')}")


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("command", choices=("score", "report"))
    parser.add_argument("--out", type=Path, required=True)
    for name in ("--models", "--catalog", "--router", "--gguf", "--result"):
        parser.add_argument(name, type=Path)
    parser.add_argument("--stage")
    parser.add_argument("--threads", type=int, default=2)
    args = parser.parse_args()
    (score if args.command == "score" else report)(args)


if __name__ == "__main__":
    main()
