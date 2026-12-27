#!/usr/bin/env python3
"""Compare cheap candidate rankings on requests written by other people (MASSIVE 1.1).

  embed:  python performance/retrieval_benchmark.py embed --data DIR --models DIR --lang pl
  select: python performance/retrieval_benchmark.py select --data DIR --result FILE
  score:  python performance/retrieval_benchmark.py score --data DIR --router DIR --part test --lang pl --examples 5 --result FILE
  scale:  python performance/retrieval_benchmark.py scale --data DIR --models DIR --router DIR --size 10000 --result FILE
  learn:  python performance/retrieval_benchmark.py learn --data DIR --router DIR --mistakes 0.05 --result FILE
  two-step: python performance/retrieval_benchmark.py two-step --data DIR --result FILE
  tokens: python performance/retrieval_benchmark.py tokens --data DIR --models DIR --result FILE
  report: python performance/retrieval_benchmark.py report --data DIR --result FILE

An intent of MASSIVE stands for one operation. Its examples come from the `train`
partition. Methods and limits are chosen on `dev`. The `test` partition is scored once,
with the code of core/dsllm and the choice that is already fixed. Ten intents are not in
the catalogue: requests for them must be refused.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import random
import subprocess
import sys
import tempfile
import time
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent / "core")]

from decision_benchmark import wilson  # noqa: E402
from dsllm.candidate_ranking import LightE5, SemanticIndex, certainty, fuse  # noqa: E402

LANGS = {"pl": "pl-PL", "en": "en-US", "de": "de-DE"}
EXAMPLES = (0, 1, 3, 5, 10, 20, 50, 100)
QUERIES = {"dev": 600, "test": 1000}
HIDDEN = 10
RRF_K = 60  # as in uritime/autonom
DEPTH = 200  # later places add less than 1/260 to a score


def digest(text):
    return hashlib.sha256(("retrieval-v1:" + text).encode()).hexdigest()


def load(data, lang):
    rows = [json.loads(x) for x in open(data / f"1.1/data/{LANGS[lang]}.jsonl", encoding="utf-8")]
    rows.sort(key=lambda r: digest(r["id"]))  # the same requests in each language
    intents = sorted({r["intent"] for r in rows})
    hidden = set(random.Random(23).sample(intents, HIDDEN))
    train = {i: [] for i in intents if i not in hidden}
    for r in rows:
        if r["partition"] == "train" and r["intent"] in train and len(train[r["intent"]]) < max(EXAMPLES):
            train[r["intent"]].append(r["utt"])
    queries = {p: [(r["utt"], r["intent"] if r["intent"] in train else None)
                   for r in rows if r["partition"] == p][:n] for p, n in QUERIES.items()}
    return train, queries


def described(intent):
    return intent.replace("_", " ")


def embed(args):
    encoder = LightE5(args.models / "e5")
    vector = encoder.embed
    train, queries = load(args.data, args.lang)
    start = time.process_time()
    arrays = {f"train/{i}": np.stack([vector("passage: " + t) for t in [described(i), *texts]]) for i, texts in train.items()}
    arrays |= {p: np.stack([vector("query: " + t) for t, _i in rows]) for p, rows in queries.items()}
    count = sum(map(len, arrays.values()))
    np.savez(args.data / f"e5-{args.lang}.npz", **arrays)
    print(args.lang, count, "vectors", round((time.process_time() - start) * 1000 / count, 2), "CPU ms each")


class Catalogue:
    """Scores of each query for each operation, for one number of examples."""

    def __init__(self, data, langs, examples, router=None):
        self.loaded = {lang: load(data, lang) for lang in langs}
        self.vectors = {lang: np.load(data / f"e5-{lang}.npz") for lang in langs}
        self.intents = list(self.loaded[langs[0]][0])
        self.texts, self.owner, parts = [], [], []
        for n, intent in enumerate(self.intents):
            self.texts.append(described(intent))
            self.owner.append(n)
            parts.append(self.vectors[langs[0]][f"train/{intent}"][:1])
            for lang in langs:
                own = self.loaded[lang][0][intent][:examples]
                self.texts += own
                self.owner += [n] * len(own)
                parts.append(self.vectors[lang][f"train/{intent}"][1:1 + examples])
        self.matrix, self.owner = np.concatenate(parts), np.array(self.owner)
        self.router = router

    def best(self, scores):
        """Best text of each operation. The texts of one operation stand together."""
        starts = np.flatnonzero(np.r_[True, self.owner[1:] != self.owner[:-1]])
        return np.maximum.reduceat(scores, starts, axis=1)

    def nearest(self, scores, count):
        """Mean of the best `count` texts of each operation instead of the single best."""
        edges = [*np.flatnonzero(np.r_[True, self.owner[1:] != self.owner[:-1]]), len(self.owner)]
        return np.stack([np.sort(scores[:, a:b], axis=1)[:, -count:].mean(axis=1)
                         for a, b in zip(edges, edges[1:])], axis=1)

    def lexical(self, queries, analyzer, ngrams):
        from sklearn.feature_extraction.text import TfidfVectorizer

        model = TfidfVectorizer(analyzer=analyzer, ngram_range=ngrams, sublinear_tf=True, token_pattern=r"(?u)\b\w+\b")
        texts = model.fit_transform(self.texts)
        return self.best(np.asarray((model.transform(queries) @ texts.T).todense()))

    def bm25(self, queries, k1=1.2, b=0.75):
        from sklearn.feature_extraction.text import CountVectorizer

        model = CountVectorizer(token_pattern=r"(?u)\b\w+\b")
        joined = [" ".join(t for t, o in zip(self.texts, self.owner) if o == n) for n in range(len(self.intents))]
        counts = np.asarray(model.fit_transform(joined).todense(), dtype=np.float32)
        length = counts.sum(axis=1, keepdims=True)
        seen = (counts > 0).sum(axis=0)
        idf = np.log(1 + (len(joined) - seen + 0.5) / (seen + 0.5))
        weight = idf * counts * (k1 + 1) / (counts + k1 * (1 - b + b * length / length.mean()))
        asked = model.transform(queries)
        asked.data[:] = 1
        return np.asarray(asked @ weight.T)

    def routed(self, queries):
        """The ranking that dockuri/uri-router-rs gives today."""
        candidates = [{"uri": str(n), "description": described(i),
                       "examples": [t for t, o in zip(self.texts, self.owner) if o == n][1:]} for n, i in enumerate(self.intents)]
        result = np.zeros((len(queries), len(self.intents)), dtype=np.float32)
        for row, text in enumerate(queries):
            for item in self.router(text, candidates, top_k=len(candidates))["ranked"]:
                result[row, int(item["uri"])] = item["score"]
        return result

    def scores(self, lang, part, only=None):
        rows = self.loaded[lang][1][part]
        asked = [t for t, _i in rows]
        near = self.vectors[lang][part] @ self.matrix.T
        e5 = self.best(near)
        methods = {"e5": e5, "e5 best 3": self.nearest(near, 3), "words tf-idf": self.lexical(asked, "word", (1, 2)),
                   "characters 3-5": self.lexical(asked, "char_wb", (3, 5)), "bm25": self.bm25(asked)}
        if self.router:
            methods["uri-router-rs"] = self.routed(asked)
        lexical = [m for m in methods if not m.startswith("e5")]
        for name in lexical:
            for weight in (1, 2, 4):
                methods[f"rrf {name} + {weight} e5"] = rrf(methods[name], e5, weight)
                methods[f"rrf {name} + {weight} e5 best 3"] = rrf(methods[name], methods["e5 best 3"], weight)
            for weight in (0.1, 0.2, 0.4):
                methods[f"sum {weight} {name} + e5"] = e5 + weight * unit(methods[name])
        methods = {k: v for k, v in methods.items() if only is None or k in only}
        return methods, [i for _t, i in rows]


def unit(scores):
    return scores / np.maximum(scores.max(axis=1, keepdims=True), 1e-9) * (scores.max(axis=1, keepdims=True) > 0)


def ranks(scores):
    return np.argsort(np.argsort(-scores, axis=1, kind="stable"), axis=1, kind="stable")


def rrf(first, second, weight):
    return 1 / (RRF_K + 1 + ranks(first)) + weight / (RRF_K + 1 + ranks(second))


def recall(scores, wanted, intents):
    column = {i: n for n, i in enumerate(intents)}
    rows = [n for n, i in enumerate(wanted) if i]
    place = ranks(scores)[rows, [column[wanted[n]] for n in rows]]
    return {f"@{k}": {"good": int((place < k).sum()), "total": len(rows), "ci95": wilson(int((place < k).sum()), len(rows))}
            for k in (1, 3, 5)}


def add(one, two):
    return {k: {"good": one[k]["good"] + two[k]["good"], "total": one[k]["total"] + two[k]["total"]} for k in one}


def percent(value):
    return round(100 * value["good"] / value["total"], 1)


def evaluate(args, part, only=None, counts=EXAMPLES):
    router = None
    if args.router:
        import uri_router_rs

        assert uri_router_rs.is_cdylib_ready(), "build uri-router-rs first"
        router = uri_router_rs.route_query
    table = {}
    for examples in counts:
        catalogue = Catalogue(args.data, list(LANGS), examples, router)
        for lang in LANGS:
            methods, wanted = catalogue.scores(lang, part, only)
            for name, scores in methods.items():
                found = recall(scores, wanted, catalogue.intents)
                cell = table.setdefault(f"{examples} examples", {}).setdefault(name, {})
                cell[lang] = found
                cell["all"] = add(cell["all"], found) if "all" in cell else found
    return table


def score(args):
    """Both orders of each request, from the code that a product uses."""
    import uri_router_rs

    train, queries = load(args.data, args.lang)
    loaded = {lang: (load(args.data, lang)[0], np.load(args.data / f"e5-{lang}.npz")) for lang in LANGS}
    texts, owners, parts = {}, [], []
    for n, intent in enumerate(train):
        texts[intent] = [described(intent)]
        parts.append(loaded["pl"][1][f"train/{intent}"][:1])
        for own, vectors in loaded.values():
            texts[intent] += own[intent][:args.examples]
            parts.append(vectors[f"train/{intent}"][1:1 + args.examples])
        owners += [n] * len(texts[intent])
    registry = hashlib.sha256(json.dumps(texts, sort_keys=True).encode()).hexdigest()
    index = SemanticIndex(list(texts), owners, np.concatenate(parts), registry)
    candidates = [{"uri": i, "description": t[0], "examples": t[1:]} for i, t in texts.items()]
    rows = []
    for (text, wanted), vector in zip(queries[args.part], np.load(args.data / f"e5-{args.lang}.npz")[args.part]):
        start = time.perf_counter()
        lexical = [i["uri"] for i in uri_router_rs.route_query(text, candidates, top_k=len(candidates))["ranked"]]
        middle = time.perf_counter()
        semantic = index.rank(vector)
        merged = fuse(lexical, [i for i, _s in semantic])
        rows.append({"wanted": wanted, "first": merged[:5], "sure": round(certainty(lexical, semantic), 5),
                     "agreed": lexical[0] if lexical else None,
                     "lexical": lexical[:5], "semantic": [i for i, _s in semantic[:5]],
                     "router_ms": round((middle - start) * 1000, 2), "rank_ms": round((time.perf_counter() - middle) * 1000, 2)})
    args.result.write_text(json.dumps({"lang": args.lang, "examples": args.examples, "part": args.part, "rows": rows}))


def memory_mb(field):
    line, = (x for x in Path("/proc/self/status").read_text().splitlines() if x.startswith(field))
    return round(int(line.split()[1]) / 1024)


def scale(args):
    """Time and memory of the whole path for a synthetic catalogue: 11 texts for each operation.

    Texts are shuffled words of the train partition and vectors are noisy copies of real ones.
    This measures speed only. It says nothing about quality in a large catalogue.
    """
    import uri_router_rs

    draw, noise = random.Random(7), np.random.default_rng(7)
    train, queries = load(args.data, "pl")
    words = sorted({w for texts in train.values() for t in texts for w in t.split()})
    real = np.concatenate([v for k, v in np.load(args.data / "e5-pl.npz").items() if k.startswith("train/")])
    candidates = [{"uri": f"op://{n}", "description": " ".join(draw.sample(words, 6)),
                   "examples": [" ".join(draw.sample(words, 6)) for _ in range(10)]} for n in range(args.size)]
    vectors = real[noise.integers(len(real), size=args.size * 11)]
    vectors += noise.normal(0, 0.02, vectors.shape).astype(np.float32)
    names = [c["uri"] for c in candidates]
    with tempfile.TemporaryDirectory() as folder:
        place = Path(folder)
        (place / "catalogue.json").write_text(json.dumps(candidates))
        (place / "queries.json").write_text(json.dumps([text for text, _wanted in queries["dev"][:310]]))
        SemanticIndex(names, np.repeat(np.arange(args.size), 11), vectors, "synthetic").save(place / "index.npz")
        # A new process, because the texts and vectors above would count as memory of the search.
        subprocess.run([sys.executable, __file__, "loaded", "--size", str(args.size), "--models", str(args.models),
                        "--data", str(place), "--router", str(args.router), "--result", str(args.result)], check=True)


def loaded(args):
    """The second half of `scale`: only what a running service loads."""
    import uri_router_rs

    queries = json.loads((args.data / "queries.json").read_text())
    candidates = json.loads((args.data / "catalogue.json").read_text())
    start = time.perf_counter()
    registry = uri_router_rs.load_catalogue(candidates)
    load_ms = (time.perf_counter() - start) * 1000
    del candidates
    index = SemanticIndex.load(args.data / "index.npz", "synthetic")
    without_model = memory_mb("VmRSS")
    encoder = LightE5(args.models / "e5")
    times = {"embedding": [], "lexical": [], "semantic and fusion": [], "all": []}
    for text in queries:
        marks = [time.perf_counter()]
        vector = encoder.embed("query: " + text)
        marks.append(time.perf_counter())
        lexical = [i["uri"] for i in uri_router_rs.route_loaded(text, registry, top_k=DEPTH)["ranked"]]
        marks.append(time.perf_counter())
        fuse(lexical, [i for i, _s in index.rank(vector, DEPTH)])
        marks.append(time.perf_counter())
        for name, ms in zip(times, [*np.diff(marks), marks[-1] - marks[0]]):
            times[name].append(ms * 1000)
    result = {"operations": args.size, "texts": args.size * 11, "queries": 300, "threads": 1, "lexical_index_ms": round(load_ms),
              "ms": {k: {f"p{q}": round(float(np.percentile(v[10:], q)), 1) for q in (50, 95, 99)} for k, v in times.items()},
              "rss_mb_without_model": without_model, "rss_mb": memory_mb("VmRSS"), "peak_mb": memory_mb("VmHWM")}
    args.result.write_text(json.dumps(result))
    print(json.dumps(result))


def two_step(args):
    """Compare the two-step search with the exact one on all real training texts, ten for each operation.

    `all-LANG-PART.npz` hold their vectors (`v`) and intents (`i`).
    """
    parts = [np.load(path) for path in sorted(args.data.glob("all-*-?.npz"))]
    vectors, intents = np.concatenate([p["v"] for p in parts]), np.concatenate([p["i"] for p in parts])
    order = np.argsort(intents, kind="stable")
    vectors, owners = vectors[order], np.arange(len(order)) // 10
    names = [str(n) for n in range(owners[-1] + 1)]
    exact = SemanticIndex(names, owners, vectors, "0" * 64, small=len(vectors))
    fast = SemanticIndex(names, owners, vectors, "0" * 64)
    asked = np.concatenate([np.load(args.data / f"e5-{lang}.npz")["dev"][:200] for lang in LANGS])
    same, times = {1: 0, 3: 0, 10: 0}, {"exact": [], "two steps": []}
    for vector in asked:
        found = []
        for name, index in (("exact", exact), ("two steps", fast)):
            start = time.perf_counter()
            found.append([i for i, _s in index.rank(vector, 10)])
            times[name].append((time.perf_counter() - start) * 1000)
        for k in same:
            same[k] += len(set(found[0][:k]) & set(found[1][:k])) == k
    result = {"operations": len(names), "texts": len(vectors), "queries": len(asked), "same_first_places": {f"@{k}": v for k, v in same.items()},
              "ms": {k: {f"p{q}": round(float(np.percentile(v, q)), 1) for q in (50, 95)} for k, v in times.items()},
              "vectors_mb": {"exact": round(vectors.nbytes / 1e6), "two steps": round((fast.vectors.nbytes + fast.coarse.nbytes) / 1e6)}}
    args.result.write_text(json.dumps(result))
    print(json.dumps(result))


def learn(args):
    """How far confirmed phrases raise Recall@3 on dev, and what wrong confirmations cost.

    The catalogue starts with five examples for each language. People send new requests of the
    train partition. A person confirms the right operation when it is in the first three.
    With the share `args.mistakes` the person confirms another of the three.
    """
    import uri_router_rs

    draw = random.Random(11)
    start, dev = {}, []
    vectors = {lang: np.load(args.data / f"e5-{lang}.npz") for lang in LANGS}
    stream, used = [], set()
    for lang, name in LANGS.items():
        train, queries = load(args.data, lang)
        for intent, own in train.items():
            first = start.setdefault(intent, [(described(intent), vectors["pl"][f"train/{intent}"][0])])
            first += list(zip(own[:5], vectors[lang][f"train/{intent}"][1:6]))
            used |= {(lang, t) for t in own[:5]}
        dev += [(t, w, v) for (t, w), v in zip(queries["dev"], vectors[lang]["dev"]) if w]
        rows = [json.loads(x) for x in open(args.data / f"1.1/data/{name}.jsonl", encoding="utf-8")]
        rows = sorted((x["intent"], x["id"], x["utt"]) for x in rows if x["partition"] == "train")
        for part in range(3):
            with np.load(args.data / f"all-{name}-{part}.npz") as data:
                stream += [(t, i, v) for (i, _d, t), v in zip(rows[part::3], data["v"]) if i in train and (lang, t) not in used]
    draw.shuffle(stream)

    def ranker(texts):
        candidates = [{"uri": i, "description": t[0][0], "examples": [x for x, _v in t[1:]]} for i, t in texts.items()]
        registry = uri_router_rs.load_catalogue(candidates)
        owners = np.repeat(np.arange(len(texts)), [len(t) for t in texts.values()])
        index = SemanticIndex(list(texts), owners, np.stack([v for t in texts.values() for _x, v in t]), registry)

        def rank(text, vector):
            lexical = [i["uri"] for i in uri_router_rs.route_loaded(text, registry, top_k=len(texts))["ranked"]]
            return fuse(lexical, [i for i, _s in index.rank(vector)])[:3]
        return rank

    texts, steps, seen, added, wrong = {i: list(t) for i, t in start.items()}, [], 0, 0, 0
    for target in (0, 250, 500, 1000, 2000, 4000):
        while seen < target:  # the ranking changes after each review, not after each answer
            rank = ranker(texts)
            batch = stream[seen:min(seen + 250, target)]
            for text, intent, vector in batch:
                first = rank(text, vector)
                if intent in first:
                    chosen = intent
                    if draw.random() < args.mistakes:
                        chosen = draw.choice([i for i in first if i != intent])
                        wrong += 1
                    texts[chosen].append((text, vector))
                    added += 1
            seen += len(batch)
        rank = ranker(texts)
        good = sum(w in rank(t, v) for t, w, v in dev)
        steps.append({"requests": target, "confirmed": added, "wrong": wrong, "recall_at_3": share(good, len(dev))})
        print(args.mistakes, steps[-1]["requests"], added, wrong, steps[-1]["recall_at_3"]["percent"], flush=True)
    args.result.write_text(json.dumps({"mistakes": args.mistakes, "steps": steps}))


def share(good, total):
    return {"good": good, "total": total, "percent": round(100 * good / total, 1) if total else None, "ci95": wilson(good, total)}


def session(rows, limit):
    """One question at most. The person knows the operation and chooses it when it is shown."""
    known, unknown = [r for r in rows if r["wanted"]], [r for r in rows if not r["wanted"]]
    auto = [r for r in rows if r["sure"] >= limit]
    right = [r for r in auto if r["agreed"] == r["wanted"]]
    shown = [r for r in known if r["sure"] < limit and r["wanted"] in r["first"][:3]]
    refused = [r for r in unknown if r["sure"] < limit]
    return {"accepted_without_question": share(len(auto), len(rows)), "accepted_and_right": share(len(right), len(auto)),
            "false_acceptance_of_unknown": share(len(unknown) - len(refused), len(unknown)),
            "refused_unknown": share(len(refused), len(unknown)),
            "session_right_known": share(len(right) + len(shown), len(known)),
            "session_right": share(len(right) + len(shown) + len(refused), len(rows)),
            "questions_per_request": round(1 - len(auto) / len(rows), 3)}


def calibrate(rows, wanted=0.99):
    """Smallest limit at which 99% of the choices accepted on dev are right."""
    best = 1.0
    for limit in sorted({r["sure"] for r in rows if r["sure"] > 0}, reverse=True):
        auto = [r for r in rows if r["sure"] >= limit]
        if sum(r["agreed"] == r["wanted"] for r in auto) / len(auto) >= wanted:
            best = limit
    return best


def tokens(args):
    """tokenizer.json and the SentencePiece file must give the same tokens for all requests of MASSIVE."""
    from tokenizers import Tokenizer

    old, new = Tokenizer.from_file(str(args.models / "e5/tokenizer.json")), LightE5(args.models / "e5")
    texts = [json.loads(x)["utt"] for name in LANGS.values() for x in open(args.data / f"1.1/data/{name}.jsonl", encoding="utf-8")]
    texts = ["query: " + " ".join(t.split()) for t in texts]
    same = [t for t in texts if old.encode(t).ids == new.tokens(t)]
    sample = same[::len(same) // 200]
    ids = [np.array([old.encode(t).ids], dtype=np.int64) for t in sample]
    vectors = []
    for i in ids:
        feed = {"input_ids": i, "attention_mask": np.ones_like(i), "token_type_ids": np.zeros_like(i)}
        mean = new.session.run(None, {k: v for k, v in feed.items() if k in new.names})[0][0].mean(axis=0)
        vectors.append((mean / np.linalg.norm(mean)).astype(np.float32))
    train = np.load(args.data / "e5-pl.npz")
    names = [k for k in train if k.startswith("train/")]
    index = SemanticIndex(names, np.repeat(np.arange(len(names)), [len(train[k]) for k in names]),
                          np.concatenate([train[k] for k in names]), "0" * 64)
    ranked = sum(index.rank(v) == index.rank(new.embed(t)) for t, v in zip(sample, vectors))
    result = {"texts": len(texts), "same_tokens": len(same), "rankings_compared": len(sample), "same_ranking_and_scores": ranked}
    args.result.write_text(json.dumps(result))
    print(result)


def summary(args):
    """Evidence of docs/ANALYSIS/CONFIRMED_PHRASES_AND_SCALE.md."""
    sizes = sorted(args.data.glob("scale-*.json"), key=lambda path: int(path.stem.split("-")[1]))
    result = {"confirmed_phrases_on_dev": [json.loads(path.read_text()) for path in sorted(args.data.glob("learn-*.json"))],
              "two_step_search": json.loads((args.data / "two-step.json").read_text()),
              "scale": [json.loads(path.read_text()) for path in sizes]}
    args.result.write_text(json.dumps(result, indent=1) + "\n")


def report(args):
    result = {"source": "AmazonScience/massive 1.1, CC BY 4.0", "languages": list(LANGS), "intents": 60 - HIDDEN,
              "intents_not_in_catalogue": HIDDEN, "test_requests_per_language": QUERIES["test"], "catalogues": {}}
    for examples in args.examples:
        parts = {}
        for part in ("dev", "test"):
            files = [json.loads((args.data / f"score-{part}-{examples}-{lang}.json").read_text()) for lang in LANGS]
            parts[part] = {f["lang"]: f["rows"] for f in files}
        limit = calibrate([r for rows in parts["dev"].values() for r in rows])
        rows = [r for group in parts["test"].values() for r in group]
        known = [r for r in rows if r["wanted"]]

        def hits(group, field, k):
            return share(sum(r["wanted"] in r[field][:k] for r in group), len(group))

        total = np.array([r["router_ms"] + r["rank_ms"] for r in rows])
        result["catalogues"][f"{examples} examples per language"] = {
            "limit_from_dev": limit,
            "recall": {name: {f"@{k}": hits(known, field, k) for k in (1, 3, 5)}
                       for name, field in (("merged", "first"), ("lexical", "lexical"), ("semantic", "semantic"))},
            "union_of_both_top3": share(sum(r["wanted"] in r["lexical"][:3] + r["semantic"][:3] for r in known), len(known)),
            "merged_at3_by_language": {lang: hits([r for r in group if r["wanted"]], "first", 3) for lang, group in parts["test"].items()},
            "session": session(rows, limit), "session_always_ask": session(rows, 9.0),
            "session_on_dev": session([r for g in parts["dev"].values() for r in g], limit),
            "ranking_ms_without_embedding": {f"p{q}": round(float(np.percentile(total, q)), 1) for q in (50, 95, 99)}}
    result["selection_on_dev"] = {}
    for path in sorted(args.data.glob("dev-*.json"), key=lambda path: int(path.stem.split("-")[1]) if path.stem[4:].isdigit() else -1):
        if path.stem[4:].isdigit():
            (name, methods), = json.loads(path.read_text()).items()
            result["selection_on_dev"][name] = {m: {k: percent(cell["all"][k]) for k in ("@1", "@3", "@5")} for m, cell in methods.items()}
    result["tokenizer"] = json.loads((args.data / "tokens.json").read_text())
    sizes = sorted(args.data.glob("scale-*.json"), key=lambda path: int(path.stem.split("-")[1]))
    result["scale"] = [json.loads(path.read_text()) for path in sizes]
    args.result.write_text(json.dumps(result, indent=1) + "\n")
    print(json.dumps({k: {"limit": v["limit_from_dev"],
                          "recall": {m: [x["percent"] for x in y.values()] for m, y in v["recall"].items()},
                          "union": v["union_of_both_top3"]["percent"],
                          "lang": {m: x["percent"] for m, x in v["merged_at3_by_language"].items()},
                          "session": {m: x["percent"] if isinstance(x, dict) else x for m, x in v["session"].items()},
                          "dev": {m: x["percent"] if isinstance(x, dict) else x for m, x in v["session_on_dev"].items()},
                          "ask": v["session_always_ask"]["session_right"]["percent"],
                          "ms": v["ranking_ms_without_embedding"]} for k, v in result["catalogues"].items()}, indent=0))


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("command", choices=("embed", "select", "score", "scale", "loaded", "learn", "two-step", "tokens", "report", "summary"))
    parser.add_argument("--data", type=Path, required=True)
    for name in ("--models", "--router", "--result"):
        parser.add_argument(name, type=Path)
    parser.add_argument("--lang", choices=LANGS)
    parser.add_argument("--part", choices=QUERIES, default="dev")
    parser.add_argument("--mistakes", type=float, default=0.0)
    parser.add_argument("--size", type=int, default=1000)
    parser.add_argument("--examples", type=int, nargs="+", default=EXAMPLES)
    args = parser.parse_args()
    if args.router:
        sys.path.insert(0, str(args.router / "python"))
    if args.command == "embed":
        embed(args)
        return
    if args.command == "report":
        report(args)
        return
    if args.command == "summary":
        summary(args)
        return
    if args.command == "learn":
        learn(args)
        return
    if args.command == "two-step":
        two_step(args)
        return
    if args.command == "tokens":
        tokens(args)
        return
    if args.command in ("scale", "loaded"):
        (scale if args.command == "scale" else loaded)(args)
        return
    if args.command == "score":
        args.examples, = args.examples
        score(args)
        return
    table = evaluate(args, "dev", counts=args.examples)
    args.result.write_text(json.dumps(table, indent=1) + "\n")
    for examples, methods in table.items():
        print(examples)
        for name, cell in sorted(methods.items(), key=lambda x: -x[1]["all"]["@3"]["good"])[:9] + [(n, methods[n]) for n in ("e5", "e5 best 3", "bm25", "characters 3-5", "words tf-idf", "uri-router-rs") if n in methods]:
            print(f"  {name:32}", *(f"{k} {percent(cell['all'][k])}" for k in ("@1", "@3", "@5")),
                  *(f"{lang}@3 {percent(cell[lang]['@3'])}" for lang in LANGS))


if __name__ == "__main__":
    main()
