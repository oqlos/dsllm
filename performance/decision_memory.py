#!/usr/bin/env python3
"""Memory of one loaded decision model. Every variant runs in its own process.

  python performance/decision_memory.py --models DIR --result FILE

`private_mb` cannot be shared. File pages of a mapped model are shared between
processes and can be dropped, so they are in `rss_mb` but not in `private_mb`.
"""

from __future__ import annotations

import argparse
import json
import subprocess
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent / "core")]

import decision_benchmark as bench  # noqa: E402

TEXTS = [o["test"][lang] for o in bench.DATA["operations"][:4] for lang in bench.LANGS]
GEMMA, QWEN = "functiongemma-270m-it-q8_0.gguf", "Qwen3-0.6B-Q8_0.gguf"


def status():
    rows = dict(line.split(":", 1) for line in open("/proc/self/smaps_rollup") if ":" in line and "kB" in line)
    size = {k: int(v.split()[0]) / 1024 for k, v in rows.items()}
    return {"rss_mb": round(size["Rss"], 1), "private_mb": round(size["Private_Dirty"] + size.get("Swap", 0), 1),
            "peak_mb": bench.peak_rss_mb()}


def json_tokens(folder):
    from tokenizers import Tokenizer

    tokenizer = Tokenizer.from_file(str(folder / "e5/tokenizer.json"))
    return lambda text: tokenizer.encode(text).ids


def small_tokens(folder):
    """The original SentencePiece file, with the id order of the published model."""
    import sentencepiece

    model = sentencepiece.SentencePieceProcessor(model_file=str(folder / "e5/sentencepiece.bpe.model"))
    return lambda text: [0, *(i + 1 if i else 3 for i in model.encode(text)), 2]


def onnx(folder, arena=True, graph="all", prepack=True, tokens=json_tokens):
    import numpy as np
    import onnxruntime as ort

    options = ort.SessionOptions()
    options.intra_op_num_threads = options.inter_op_num_threads = 1
    options.enable_cpu_mem_arena = options.enable_mem_pattern = arena
    if graph == "basic":
        options.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_BASIC
    if not prepack:
        options.add_session_config_entry("session.disable_prepacking", "1")
    session = ort.InferenceSession(str(folder / bench.E5), options, providers=["CPUExecutionProvider"])
    encode = tokens(folder)
    names = {i.name for i in session.get_inputs()}

    def run(text):
        ids = np.array([encode("query: " + text)], dtype=np.int64)
        feed = {"input_ids": ids, "attention_mask": np.ones_like(ids), "token_type_ids": np.zeros_like(ids)}
        return float(session.run(None, {k: v for k, v in feed.items() if k in names})[0].sum())
    return run


def llama(folder, name, context):
    import llama_cpp

    model = llama_cpp.Llama(str(folder / name), n_ctx=context, n_threads=2, n_threads_batch=2, n_gpu_layers=0, verbose=False, seed=1)
    prompt = list(range(100, 100 + min(900, context - 8)))

    def run(_text):
        model.reset()
        model.eval(prompt)
    return run


VARIANTS = {
    "python only": lambda _d: str,
    "e5 tokenizer.json only": json_tokens,
    "e5 SentencePiece only": small_tokens,
    "e5 default": onnx,
    "e5 without arena": lambda d: onnx(d, arena=False),
    "e5 without arena, no prepacking": lambda d: onnx(d, arena=False, prepack=False),
    "e5 without arena, basic graph": lambda d: onnx(d, arena=False, graph="basic"),
    "e5 with SentencePiece": lambda d: onnx(d, tokens=small_tokens),
    **{f"{label} context {n}": (lambda d, f=f, n=n: llama(d, f, n))
       for label, f in (("functiongemma", GEMMA), ("qwen3", QWEN)) for n in (4096, 2048, 1024)},
}


def one(name, folder):
    start = time.perf_counter()
    run = VARIANTS[name](folder)
    load = time.perf_counter() - start
    texts = TEXTS[:1] if "context" in name else TEXTS
    spent = []
    for text in texts:
        begin = time.process_time()
        run(text)
        spent.append((time.process_time() - begin) * 1000)
    return {"load_s": round(load, 2), "cpu_ms_per_call": round(sorted(spent)[len(spent) // 2], 1), **status()}


def same_tokens(folder, texts):
    """How many texts get the same token ids from both tokenizers."""
    large, small = json_tokens(folder), small_tokens(folder)
    return {"same": sum(large(t) == small(t) for t in texts), "total": len(texts)}


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--models", type=Path, required=True)
    parser.add_argument("--result", type=Path)
    parser.add_argument("--catalog", type=Path)
    parser.add_argument("--one")
    args = parser.parse_args()
    if args.one:
        print("RESULT " + json.dumps(one(args.one, args.models)))
        return
    texts = {c[2] for part in ("test", "final") for c in bench.cases(bench.DATA, part)}
    if args.catalog:
        for o in json.loads(args.catalog.read_text()):
            texts |= {o["description"], *o["phrases"]} - {""}
    tokens = same_tokens(args.models, sorted(texts))
    print("same tokens", tokens)
    rows = {}
    for name in VARIANTS:
        done = subprocess.run([sys.executable, __file__, "--models", str(args.models), "--one", name],
                              capture_output=True, text=True, timeout=120)
        line = [x for x in done.stdout.splitlines() if x.startswith("RESULT ")]
        rows[name] = json.loads(line[0][7:]) if line else {"error": done.stderr.strip()[-200:]}
        print(name, rows[name], flush=True)
    if args.result:
        args.result.write_text(json.dumps(
            {"schema": "oqlos.dsllm.decision-memory/v1", "tokenizers": tokens, "variants": rows}, indent=1) + "\n")


if __name__ == "__main__":
    main()
