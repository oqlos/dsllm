"""One short ranking of operations from a lexical and a semantic order.

The lexical order comes from dockuri/uri-router-rs. This module adds the E5 order
and joins both with weighted Reciprocal Rank Fusion (the method of uritime/autonom).
A ranking is a proposal. It never gives permission to run an operation.
"""

from __future__ import annotations

from collections.abc import Callable, Mapping, Sequence
from pathlib import Path
from typing import Any

RRF_K = 60
SEMANTIC_WEIGHT = 2.0  # chosen on the dev partition, see performance/retrieval_benchmark.py
NEAREST = 3
MAX_TOKENS = 512
SMALL = 5000  # texts; a larger catalogue uses the two-step search
DIRECTIONS = 128
SHORTLIST = 300


class LightE5:
    """multilingual-e5-small with its SentencePiece file. tokenizer.json needs about 230 MB more."""

    def __init__(self, folder: Path, model: str = "model_int8.onnx", threads: int = 1):
        import numpy
        import onnxruntime
        import sentencepiece

        self.np = numpy
        options = onnxruntime.SessionOptions()
        options.intra_op_num_threads, options.inter_op_num_threads = threads, 1
        self.session = onnxruntime.InferenceSession(str(folder / model), options, providers=["CPUExecutionProvider"])
        self.names = {item.name for item in self.session.get_inputs()}
        self.pieces = sentencepiece.SentencePieceProcessor(model_file=str(folder / "sentencepiece.bpe.model"))

    def tokens(self, text: str) -> list[int]:
        """The ids of the XLM-R vocabulary: <s>, pieces moved by one, </s>. Unknown is 3.

        Repeated and outer spaces are removed, because tokenizer.json and SentencePiece treat them differently.
        """
        return [0, *(i + 1 if i else 3 for i in self.pieces.encode(" ".join(text.split())))][:MAX_TOKENS - 1] + [2]

    def embed(self, text: str) -> Any:
        np = self.np
        ids = np.array([self.tokens(text)], dtype=np.int64)
        feed = {"input_ids": ids, "attention_mask": np.ones_like(ids), "token_type_ids": np.zeros_like(ids)}
        mean = self.session.run(None, {k: v for k, v in feed.items() if k in self.names})[0][0].mean(axis=0)
        return (mean / np.linalg.norm(mean)).astype(np.float32)


def _nearest_mean(near: Any, starts: Any, owners: Any) -> Any:
    """Mean of the (at most) three best values of each owner. Changes `near`."""
    import numpy as np

    total, count = np.zeros(len(starts)), np.zeros(len(starts))
    for _ in range(NEAREST):
        best = np.maximum.reduceat(near, starts)
        found = np.isfinite(best)
        total[found] += best[found]
        count += found
        # Remove one text with the best value from each operation. Equal texts count one by one.
        place = np.flatnonzero((near == best[owners]) & found[owners])
        owner = owners[place]
        near[place[np.r_[True, owner[1:] != owner[:-1]][:len(place)]]] = -np.inf
    return total / count


class SemanticIndex:
    """Vectors of all texts of one registry revision.

    A large catalogue keeps two smaller copies instead of the full vectors: the main
    directions for a first choice of SHORTLIST operations, and half precision to
    measure those again. One byte for each dimension changed 3 to 7% of the first places.
    """

    def __init__(self, ids: Sequence[str], owners: Any, vectors: Any, registry_sha256: str, small: int = SMALL):
        import numpy as np

        self.np = np
        self.ids, self.owners, self.registry_sha256 = list(ids), np.asarray(owners, dtype=np.int32), registry_sha256
        if len(self.owners) != len(vectors) or list(np.unique(self.owners)) != list(range(len(self.ids))):
            raise ValueError("every operation needs a text and every text an operation")
        if (np.diff(self.owners) < 0).any():
            raise ValueError("texts of one operation must stand together")
        self.starts = np.flatnonzero(np.r_[True, self.owners[1:] != self.owners[:-1]])
        self.basis = None
        if len(vectors) <= small:
            self.vectors = np.asarray(vectors, dtype=np.float32)
            return
        middle = vectors.mean(axis=0)
        spread = vectors.T @ vectors / len(vectors) - np.outer(middle, middle)
        self.basis = np.linalg.eigh(spread)[1][:, -DIRECTIONS:].astype(np.float32)
        self.coarse = vectors @ self.basis
        self.vectors = vectors.astype(np.float16)

    @classmethod
    def build(cls, encoder: Any, operations: Mapping[str, Sequence[str]], registry_sha256: str) -> SemanticIndex:
        import numpy

        owners = [n for n, texts in enumerate(operations.values()) for _ in texts]
        vectors = [encoder.embed("passage: " + text) for texts in operations.values() for text in texts]
        return cls(list(operations), owners, numpy.stack(vectors), registry_sha256)

    def save(self, path: Path) -> None:
        large = {} if self.basis is None else {"basis": self.basis, "coarse": self.coarse}
        self.np.savez(path, ids=self.np.array(self.ids), owners=self.owners, vectors=self.vectors,
                      registry=self.np.array(self.registry_sha256), **large)

    @classmethod
    def load(cls, path: Path, registry_sha256: str) -> SemanticIndex:
        import numpy

        with numpy.load(path, allow_pickle=False) as data:
            if str(data["registry"]) != registry_sha256:
                raise ValueError("the index belongs to another registry revision")
            vectors = data["vectors"]
            index = cls([str(i) for i in data["ids"]], data["owners"], vectors, registry_sha256, small=len(vectors))
            if "basis" in data:
                index.vectors, index.basis = vectors, data["basis"]
                index.coarse = data["coarse"]
        return index

    def rank(self, query_vector: Any, top: int | None = None) -> list[tuple[str, float]]:
        """The first `top` operations by the mean similarity of their (at most) three nearest texts.

        A large catalogue returns at most SHORTLIST operations.
        """
        np = self.np
        if self.basis is None:
            score = _nearest_mean(self.vectors @ query_vector, self.starts, self.owners)
            return [(self.ids[n], float(score[n])) for n in np.argsort(-score, kind="stable")[:top]]
        rough = _nearest_mean(self.coarse @ (query_vector @ self.basis), self.starts, self.owners)
        size = min(SHORTLIST, len(self.ids))
        chosen = np.sort(np.argpartition(-rough, size - 1)[:size])
        ends = np.r_[self.starts[1:], len(self.owners)]
        lengths = ends[chosen] - self.starts[chosen]
        rows = np.concatenate([np.arange(a, b) for a, b in zip(self.starts[chosen], ends[chosen])])
        near = self.vectors[rows].astype(np.float32) @ query_vector
        score = _nearest_mean(near, np.r_[0, np.cumsum(lengths)[:-1]], np.repeat(np.arange(size), lengths))
        return [(self.ids[chosen[n]], float(score[n])) for n in np.argsort(-score, kind="stable")[:top]]


def fuse(lexical: Sequence[str], semantic: Sequence[str], weight: float = SEMANTIC_WEIGHT) -> list[str]:
    """Weighted Reciprocal Rank Fusion. An operation missing from one order gets no points there."""
    points: dict[str, float] = {}
    for ranking, share in ((lexical, 1.0), (semantic, weight)):
        for place, operation in enumerate(ranking, 1):
            points[operation] = points.get(operation, 0.0) + share / (RRF_K + place)
    return sorted(points, key=lambda operation: (-points[operation], operation))


def certainty(lexical: Sequence[str], semantic: Sequence[tuple[str, float]]) -> float:
    """Distance between the two best semantic scores, or 0 when the two orders disagree on the first place."""
    if not lexical or not semantic or lexical[0] != semantic[0][0]:
        return 0.0
    return semantic[0][1] - (semantic[1][1] if len(semantic) > 1 else 0.0)


def entry_examples(entry: Mapping[str, Any]) -> dict[str, list[str]]:
    """`examples` that a wellmanifest/registry projection recorded for an operation, by language."""
    recorded = {item["key"]: item["value"] for item in entry.get("recorded", ())}
    return recorded.get("examples") or {}


def entry_texts(entry: Mapping[str, Any]) -> list[str]:
    """All texts of a Registry entry that help to find it, each one once."""
    phrases = [entry.get("desc") or "", *entry.get("triggers", ())]
    for own in entry_examples(entry).values():
        phrases += own
    return list(dict.fromkeys(p.strip() for p in phrases if p.strip())) or [entry["uri"]]


def entry_label(entry: Mapping[str, Any], language: str) -> str:
    """What a person reads: the first example in their language, or the description."""
    return (entry_examples(entry).get(language) or [entry.get("desc") or entry["uri"]])[0]


class CandidateRanker:
    """`lexical` returns the ids for a text, `semantic` the ids with scores. One of them can be missing."""

    def __init__(self, lexical: Callable[[str], Sequence[str]] | None = None,
                 semantic: Callable[[str], Sequence[tuple[str, float]]] | None = None):
        if lexical is None and semantic is None:
            raise ValueError("a ranker needs a lexical or a semantic order")
        self.lexical, self.semantic = lexical, semantic

    def rank(self, text: str) -> list[str]:
        first = self.lexical(text) if self.lexical else []
        return fuse(first, [operation for operation, _score in self.semantic(text)] if self.semantic else [])
