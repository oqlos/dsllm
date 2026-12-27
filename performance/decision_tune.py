#!/usr/bin/env python3
"""Fine-tune FunctionGemma 270M to choose one declared operation or none.

  python performance/decision_tune.py --model HF_DIR --catalog FILE --router DIR --out DIR

Training data: aliases and dev phrases of the fixture, and the visible phrases of
real manifests. Calibration, final and hidden phrases are never read here.
LoRA keeps the small updates in 32 bits and needs little memory.
"""

from __future__ import annotations

import argparse
import json
import random
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent / "core")]

import decision_benchmark as bench  # noqa: E402
import decision_routes as routes  # noqa: E402

OPENING, CLOSING = "<start_function_call>call:", "{}<end_function_call>"


def samples(catalog, ranker):
    """(phrase, right operation or None, catalogue, likely wrong operations)"""
    first = [o for o in bench.DATA["operations"] if not o["added_later"]]
    known = [{"id": o["id"], "description": o["description"], "phrases": [*o["alias"].values()]} for o in first]
    rows = []
    for o, view in zip(first, known, strict=True):
        rows += [(o[s][lang], view["id"], known) for s in ("alias", "dev") for lang in bench.LANGS]
    rows += [(r["text"][lang], None, known) for r in bench.DATA["negatives"] if r["split"] == "dev" for lang in bench.LANGS]
    real = []
    for o in catalog:
        phrases = sorted(o["phrases"])
        if len(phrases) > 1:
            phrases.remove(routes.hidden_phrase(phrases))
        real.append({"id": o["id"], "description": o["description"], "phrases": phrases})
    rows += [(t, o["id"], real) for o in real for t in o["phrases"]]
    result = []
    for text, right, operations in rows:
        by = {o["id"]: o for o in operations}
        near = [by[i] for _s, i in ranker.rank(text, operations) if i != right]
        result.append((text, by.get(right), operations, near))
    return result


def example(sample, rng):
    """A list like the one after retrieval. Sometimes the right operation is missing."""
    text, right, operations, near = sample
    wrong = rng.sample(near, min(len(near), rng.randint(2, 6)))
    names = {o["id"] for o in wrong} | ({right["id"]} if right else set())
    wrong += [o for o in rng.sample(operations, 3) if o["id"] not in names]
    if right and rng.random() < 0.35:
        right = None
    shown = wrong[: 7 if right else 8] + ([right] if right else [])
    rng.shuffle(shown)
    # The asked phrase must not stand in the description, or the model learns to copy.
    shown = [{**o, "phrases": [t for t in o["phrases"] if t != text]} for o in shown]
    return text, [routes.tool_view(o) for o in shown], right["id"] if right else None


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    for name in ("--model", "--catalog", "--router", "--out"):
        parser.add_argument(name, type=Path, required=True)
    parser.add_argument("--epochs", type=int, default=8)
    parser.add_argument("--batch", type=int, default=4)
    parser.add_argument("--rate", type=float, default=2e-4)
    parser.add_argument("--seed", type=int, default=17)
    args = parser.parse_args()
    import torch
    from peft import LoraConfig, get_peft_model
    from transformers import AutoModelForCausalLM, AutoTokenizer

    rng = random.Random(args.seed)
    torch.manual_seed(args.seed)
    data = samples(json.loads(args.catalog.read_text()), routes.Lexical(args.router))
    tokenizer = AutoTokenizer.from_pretrained(args.model)
    (args.out).mkdir(parents=True, exist_ok=True)
    template = bench.chat_template((args.model / "chat_template.jinja").read_text())
    device = "cuda" if torch.cuda.is_available() else "cpu"
    model = AutoModelForCausalLM.from_pretrained(args.model, dtype=torch.bfloat16).to(device)
    model.gradient_checkpointing_enable({"use_reentrant": False})
    model = get_peft_model(model, LoraConfig(
        r=16, lora_alpha=32, target_modules="all-linear", task_type="CAUSAL_LM"))
    base = model.get_base_model()
    weights = [p for p in model.parameters() if p.requires_grad]
    optimizer = torch.optim.AdamW(weights, lr=args.rate, weight_decay=0.01)
    print(json.dumps({"samples": len(data), "trained": sum(p.numel() for p in weights), "device": device}), flush=True)

    def batch(rows):
        lines, starts = [], []
        for text, operations, right in rows:
            prompt, names = bench.tool_prompt(template, text, operations, True, tokenizer.bos_token)
            name = next(n for n, choice in names.items() if choice == right)
            head = tokenizer(prompt + OPENING, add_special_tokens=False)["input_ids"]
            tail = tokenizer(prompt + OPENING + name + CLOSING, add_special_tokens=False)["input_ids"]
            lines.append(tail)
            starts.append(len(head) - 1)
        width = max(map(len, lines))
        ids = torch.full((len(lines), width), tokenizer.pad_token_id)
        labels = torch.full((len(lines), width), -100)
        for i, line in enumerate(lines):
            ids[i, : len(line)] = torch.tensor(line)
            labels[i, starts[i]: len(line)] = ids[i, starts[i]: len(line)]
        mask = torch.arange(width)[None] < torch.tensor([len(x) for x in lines])[:, None]
        return ids.to(device), mask.long().to(device), labels.to(device)

    model.train()
    began, history = time.time(), []
    for epoch in range(args.epochs):
        order = [example(s, rng) for s in data]
        rng.shuffle(order)
        total = 0.0
        for at in range(0, len(order), args.batch):
            for row in order[at: at + args.batch]:  # one by one: little GPU memory is free
                ids, mask, labels = batch([row])
                hidden = base.model(input_ids=ids, attention_mask=mask, use_cache=False).last_hidden_state[:, :-1]
                wanted = labels[:, 1:]
                chosen = wanted != -100  # logits only where they count: the vocabulary is large
                logits = base.lm_head(hidden[chosen]).float()
                loss = torch.nn.functional.cross_entropy(logits, wanted[chosen]) / args.batch
                loss.backward()
                total += loss.item()
            torch.nn.utils.clip_grad_norm_(weights, 1.0)
            optimizer.step()
            optimizer.zero_grad(set_to_none=True)
        history.append(round(total / (len(order) / args.batch), 4))
        print(json.dumps({"epoch": epoch + 1, "loss": history[-1], "seconds": round(time.time() - began)}), flush=True)
    model.merge_and_unload().save_pretrained(args.out)
    tokenizer.save_pretrained(args.out)
    peak = round(torch.cuda.max_memory_allocated() / 1e6) if device == "cuda" else None
    (args.out / "training.json").write_text(json.dumps({
        "samples": len(data), "epochs": args.epochs, "batch": args.batch, "rate": args.rate, "seed": args.seed,
        "loss": history, "seconds": round(time.time() - began), "peak_gpu_mb": peak}))


if __name__ == "__main__":
    main()
