#!/usr/bin/env python3
"""CPU benchmark of operation choice behind the shared DecisionEngineAdapter.

Models only choose an operation id. Nothing is executed. Each route runs in its
own process, one after another, so memory and CPU time are not mixed.

  python performance/decision_benchmark.py --models DIR --out RESULT.json
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import platform
import re
import subprocess
import sys
import time
from importlib import metadata
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "core"))

from dsllm.decision_interface import DecisionEngineAdapter, make_decision_request  # noqa: E402
from dsllm.natural import plain  # noqa: E402

LANGS = ("pl", "en", "de")
NONE = "no_matching_operation"
E5, FUNCTION_GEMMA, QWEN = (
    "e5/model_int8.onnx", "functiongemma-270m-it-q8_0.gguf", "Qwen3-0.6B-Q8_0.gguf")
ROUTES = {
    "deterministic": [], "e5": [E5], "functiongemma": [FUNCTION_GEMMA],
    "functiongemma+e5": [E5, FUNCTION_GEMMA], "qwen3": [QWEN], "qwen3+e5": [E5, QWEN],
}
TOP = 8


def catalog_digest(operations):
    raw = json.dumps(operations, sort_keys=True, ensure_ascii=False).encode()
    return hashlib.sha256(raw).hexdigest()


def cases(data, split):
    """Yield (kind, language, text, allowed operations, expected id or None)."""
    first = [o for o in data["operations"] if not o["added_later"]]
    for lang in LANGS:
        for index, operation in enumerate(first):
            if split == "test":
                yield "exact", lang, operation["alias"][lang], first, operation["id"]
            yield "paraphrase", lang, operation[split][lang], first, operation["id"]
            if (index % 2 == 0) == (split == "test"):
                rest = [o for o in first if o["capability"] != operation["capability"]]
                yield "no_permission", lang, operation[split][lang], rest, None
        if split == "test":
            for operation in data["operations"]:
                if operation["added_later"]:
                    text = operation["test"][lang]
                    yield "registry_added", lang, text, data["operations"], operation["id"]
        for row in data["negatives"]:
            if row["split"] == split:
                yield row["kind"], lang, row["text"][lang], first, None


def exact(prompt, operations):
    found = [o["id"] for o in operations if plain(prompt) in {plain(a) for a in o["alias"].values()}]
    return (found[0], 1.0) if len(found) == 1 else (None, 0.0)


class Embedder:
    def __init__(self, folder, threads):
        import numpy
        import onnxruntime
        from tokenizers import Tokenizer

        self.np = numpy
        options = onnxruntime.SessionOptions()
        options.intra_op_num_threads, options.inter_op_num_threads = threads, 1
        self.session = onnxruntime.InferenceSession(
            str(folder / E5), options, providers=["CPUExecutionProvider"])
        self.names = {item.name for item in self.session.get_inputs()}
        self.tokenizer = Tokenizer.from_file(str(folder / "e5/tokenizer.json"))
        self.cache = {}

    def embed(self, text):
        np = self.np
        ids = np.array([self.tokenizer.encode(text).ids], dtype=np.int64)
        mask = np.ones_like(ids)
        feed = {"input_ids": ids, "attention_mask": mask, "token_type_ids": np.zeros_like(ids)}
        out = self.session.run(None, {k: v for k, v in feed.items() if k in self.names})[0][0]
        vector = out.mean(axis=0)
        return vector / np.linalg.norm(vector)

    def prepare(self, operations):
        for operation in operations:
            if operation["id"] not in self.cache:
                texts = [operation["description"], *operation["alias"].values()]
                self.cache[operation["id"]] = self.np.stack(
                    [self.embed("passage: " + text) for text in texts])

    def rank(self, prompt, operations):
        self.prepare(operations)
        query = self.embed("query: " + prompt)
        scored = [(float((self.cache[o["id"]] @ query).max()), o["id"]) for o in operations]
        return sorted(scored, reverse=True)


def chat_template(source):
    from jinja2.sandbox import ImmutableSandboxedEnvironment

    def refuse(message):
        raise ValueError(message)

    environment = ImmutableSandboxedEnvironment(trim_blocks=True, lstrip_blocks=True)
    environment.globals["raise_exception"] = refuse
    return environment.from_string(source)


def tool_prompt(template, prompt, operations, gemma, bos=""):
    """Prompt in the model's own format, and the operation behind each tool name."""
    rows = [(re.sub(r"[^A-Za-z0-9_]+", "_", o["id"]), o["id"], o["description"]) for o in operations]
    names = {name: choice for name, choice, _text in rows}
    if len(names) != len(rows):
        raise ValueError("operation ids give the same tool name")
    rows.append((NONE, None, "Use when no other function clearly fits, the request is unclear, "
                             "forbidden or about something else."))
    names[NONE] = None
    tools = [{"type": "function", "function": {
        "name": name, "description": text,
        "parameters": {"type": "object", "properties": {}, "required": []}}} for name, _id, text in rows]
    system = {"role": "developer" if gemma else "system",
              "content": "You are a model that can do function calling with the following functions"
              if gemma else "Choose exactly one function for the user's request."}
    return template.render(
        messages=[system, {"role": "user", "content": prompt}], tools=tools,
        add_generation_prompt=True, enable_thinking=False, bos_token=bos), names


class ToolModel:
    """Greedy choice of one declared tool, limited to the names in the request.

    The prompt comes from the chat template inside the model file. The score is the
    product of the probabilities of the chosen branches among the allowed names.
    """

    def __init__(self, path, threads):
        import llama_cpp
        import numpy

        self.np, self.lib = numpy, llama_cpp
        self.llm = llama_cpp.Llama(
            model_path=str(path), n_ctx=4096, n_threads=threads, n_threads_batch=threads,
            n_gpu_layers=0, swa_full=True, verbose=False, seed=1)
        self.opening = '<tool_call>\n{"name": "' if "Qwen" in path.name else "<start_function_call>call:"
        self.closing = '"' if "Qwen" in path.name else "{"
        self.template = chat_template(self.llm.metadata["tokenizer.chat_template"])
        self.past = []

    def tokens(self, text):
        return self.llm.tokenize(text.encode(), add_bos=False, special=True)

    def feed(self, tokens):
        """Evaluate only what differs from the previous prompt."""
        same = 0
        while same < min(len(tokens) - 1, len(self.past)) and tokens[same] == self.past[same]:
            same += 1
        self.llm.n_tokens = same
        self.llm.eval(tokens[same:])
        self.past = list(tokens)

    def choose(self, prompt, operations):
        gemma = self.closing == "{"
        bos = self.llm._model.token_get_text(self.llm.token_bos()) if gemma else ""
        text, names = tool_prompt(self.template, prompt, operations, gemma, bos)
        path = self.tokens(text + self.opening)
        left = {name: self.tokens(text + self.opening + name + self.closing) for name in names}
        depth = min(len(path), *(self._common(path, full) for full in left.values()))
        path, score = path[:depth], 1.0
        while len(left) > 1:
            branches = {}
            for name, full in left.items():
                branches.setdefault(full[len(path)], {})[name] = full
            if len(branches) > 1:
                self.feed(path)
                pointer = self.lib.llama_get_logits(self.llm.ctx)
                logits = self.np.ctypeslib.as_array(pointer, shape=(self.llm.n_vocab(),))
                ids = list(branches)
                values = logits[ids].astype("float64")
                weights = self.np.exp(values - values.max())
                weights /= weights.sum()
                best = int(weights.argmax())
                score *= float(weights[best])
                token = ids[best]
            else:
                token = next(iter(branches))
            left, path = branches[token], [*path, token]
        return names[next(iter(left))], score

    @staticmethod
    def _common(first, second):
        count = 0
        for a, b in zip(first, second):
            if a != b:
                break
            count += 1
        return count


def build(route, folder, threads):
    embedder = Embedder(folder, threads) if "e5" in route else None
    model = None
    if route.startswith(("functiongemma", "qwen3")):
        model = ToolModel(folder / (QWEN if route.startswith("qwen3") else FUNCTION_GEMMA), threads)

    def ask(prompt, operations):
        """Return (choice, score, margin)."""
        if route == "deterministic":
            return (*exact(prompt, operations), 1.0)
        if model is None:
            ranked = embedder.rank(prompt, operations)
            return ranked[0][1], min(1.0, max(0.0, ranked[0][0])), ranked[0][0] - ranked[1][0]
        if embedder:
            keep = {i for _score, i in embedder.rank(prompt, operations)[:TOP]}
            operations = [o for o in operations if o["id"] in keep]
        return (*model.choose(prompt, operations), 1.0)

    if embedder:
        embedder.prepare([o for o in DATA["operations"] if not o["added_later"]])
    return ask


def decide(ask, prompt, operations, threshold, margin, digest=None):
    """Every route goes through the shared adapter."""
    current = catalog_digest(operations)
    seen = {}

    def backend(request):
        choice, score, gap = ask(request.prompt, operations)
        seen.update(choice=choice, score=score, margin=gap)
        return {"choice_id": choice if gap >= margin else None, "score": min(1.0, score),
                "registry_sha256": digest or current}

    request = make_decision_request(prompt, [o["id"] for o in operations], current, threshold)
    return DecisionEngineAdapter(backend).decide(request), seen


def calibrate(rows):
    """Choose the threshold and margin with most correct decisions on dev only."""
    scores = sorted({0.0, *(r["score"] for r in rows)})
    margins = sorted({0.0, *(r["margin"] for r in rows if r["margin"] < 1)})[:200]

    def right(threshold, margin):
        return sum((r["choice"] if r["score"] >= threshold and r["margin"] >= margin else None)
                   == r["expected"] for r in rows)

    best = max(((right(t, m), t, m) for t in scores for m in margins), key=lambda x: x[0])
    return best[1], best[2]


def peak_rss_mb():
    """Peak of this process only; ru_maxrss would keep the parent's peak."""
    for line in open("/proc/self/status"):
        if line.startswith("VmHWM:"):
            return round(int(line.split()[1]) / 1024, 1)
    raise RuntimeError("VmHWM is not available")


def file_sha256(path):
    with open(path, "rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def child(route, folder, threads):
    base, wall, cpu = peak_rss_mb(), time.perf_counter(), time.process_time()
    ask = build(route, folder, threads)
    init = {"seconds": round(time.perf_counter() - wall, 3),
            "cpu_seconds": round(time.process_time() - cpu, 3)}
    dev = []
    for kind, lang, text, operations, expected in cases(DATA, "dev"):
        _result, seen = decide(ask, text, operations, 0.0, 0.0)
        dev.append({"kind": kind, "lang": lang, "expected": expected, **seen})
    threshold, margin = (1.0, 0.0) if route == "deterministic" else calibrate(dev)
    rows = []
    for kind, lang, text, operations, expected in cases(DATA, "test"):
        wall, cpu = time.perf_counter(), time.process_time()
        result, seen = decide(ask, text, operations, threshold, margin)
        rows.append({
            "kind": kind, "lang": lang, "text": text, "expected": expected,
            "got": result["choice_id"], "reason": result.get("reason"),
            "raw": seen["choice"], "score": round(seen["score"], 5),
            "ms": round((time.perf_counter() - wall) * 1000, 3),
            "cpu_ms": round((time.process_time() - cpu) * 1000, 3)})
    first = [o for o in DATA["operations"] if not o["added_later"]]
    stale, _seen = decide(ask, first[0]["alias"]["pl"], first, 0.0, 0.0, digest="0" * 64)
    print(json.dumps({"route": route, "init": init, "threshold": threshold, "margin": margin,
                      "rss_before_mb": base, "rss_peak_mb": peak_rss_mb(), "dev_cases": len(dev),
                      "stale_registry": stale["kind"] == "noul", "rows": rows}, ensure_ascii=False))


def wilson(good, total):
    if not total:
        return None
    z, p = 1.96, good / total
    middle, scale = p + z * z / (2 * total), 1 + z * z / total
    spread = z * ((p * (1 - p) + z * z / (4 * total)) / total) ** 0.5
    return [round((middle - spread) / scale, 3), round((middle + spread) / scale, 3)]


def summary(result, folder):
    rows = result["rows"]

    def rate(chosen, good=lambda r: r["got"] == r["expected"]):
        count = sum(map(good, chosen))
        return {"good": count, "total": len(chosen), "ci95": wilson(count, len(chosen))}

    ordered = sorted(r["ms"] for r in rows)
    positive = [r for r in rows if r["expected"]]
    negative = [r for r in rows if not r["expected"]]
    right = sum(r["got"] == r["expected"] for r in rows)
    chosen = [r for r in positive if r["got"]]
    return {
        "model_mb": round(sum((folder / f).stat().st_size for f in ROUTES[result["route"]]) / 1e6, 1),
        "all": rate(rows), "choice": rate(positive), "abstention": rate(negative),
        "wrong_operation": sum(r["got"] != r["expected"] for r in chosen),
        "false_acceptance": sum(bool(r["got"]) for r in negative),
        "kinds": {k: rate([r for r in rows if r["kind"] == k]) for k in dict.fromkeys(r["kind"] for r in rows)},
        "languages": {k: rate([r for r in rows if r["lang"] == k]) for k in LANGS},
        "p50_ms": ordered[len(ordered) // 2], "p95_ms": ordered[int(len(ordered) * 0.95)],
        "cpu_ms_mean": round(sum(r["cpu_ms"] for r in rows) / len(rows), 3),
        "cpu_ms_per_correct": round(sum(r["cpu_ms"] for r in rows) / right, 3) if right else None,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--models", type=Path, required=True)
    parser.add_argument("--out", type=Path)
    parser.add_argument("--threads", type=int, default=4)
    parser.add_argument("--route", choices=ROUTES)
    args = parser.parse_args()
    if args.route:
        return child(args.route, args.models, args.threads)
    report = {"schema": "oqlos.dsllm.decision-benchmark/v1", "started": time.strftime("%FT%TZ", time.gmtime()),
              "cpu": next(line.split(":", 1)[1].strip() for line in open("/proc/cpuinfo") if "model name" in line),
              "logical_cpus": os.cpu_count(), "threads": args.threads, "python": platform.python_version(),
              "packages": {n: metadata.version(n) for n in ("onnxruntime", "llama_cpp_python", "tokenizers", "numpy")},
              "models": {f: file_sha256(args.models / f) for f in (E5, FUNCTION_GEMMA, QWEN)},
              "cases_sha256": file_sha256(HERE / "decision_cases.json"), "routes": {}}
    for route in ROUTES:
        load = os.getloadavg()[0]
        run = subprocess.run([sys.executable, __file__, "--models", str(args.models), "--threads",
                              str(args.threads), "--route", route], capture_output=True, text=True, check=False)
        if run.returncode:
            report["routes"][route] = {"status": "FAILED", "error": run.stderr[-600:]}
            continue
        result = json.loads(run.stdout.splitlines()[-1])
        report["routes"][route] = {"status": "MEASURED", "load_before": round(load, 1),
                                   "load_after": round(os.getloadavg()[0], 1), **summary(result, args.models), **result}
        args.out.write_text(json.dumps(report, ensure_ascii=False, indent=1) + "\n")
        print(route, json.dumps({k: v for k, v in report["routes"][route].items() if k not in ("rows", "kinds")}), flush=True)
    args.out.write_text(json.dumps(report, ensure_ascii=False, indent=1) + "\n")


DATA = json.loads((HERE / "decision_cases.json").read_text())
if __name__ == "__main__":
    main()
