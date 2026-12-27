"""Fusion and agreement of the two orders. The index part runs where numpy is installed."""

import sys
import tempfile
import zipfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from dsllm.candidate_ranking import (  # noqa: E402
    CandidateRanker, SemanticIndex, certainty, entry_label, entry_texts, fuse)


def main():
    assert fuse(["a", "b", "c"], ["b", "a", "c"]) == ["b", "a", "c"], "the semantic order counts twice"
    assert fuse([], ["b", "a"]) == ["b", "a"] and fuse(["a"], []) == ["a"]
    assert certainty(["a", "b"], [("a", 0.9), ("b", 0.8)]) > 0.09
    assert certainty(["b", "a"], [("a", 0.9), ("b", 0.8)]) == 0.0 == certainty([], [("a", 0.9)])
    entry = {"uri": "proc://a", "desc": "Show", "triggers": ["show it"],
             "recorded": [{"key": "examples", "value": {"en": ["show it"], "pl": ["pokaż"]}}]}
    assert entry_texts(entry) == ["Show", "show it", "pokaż"] and entry_texts({"uri": "x"}) == ["x"]
    assert [entry_label(entry, x) for x in ("pl", "de")] == ["pokaż", "Show"]
    ranker = CandidateRanker(lambda _t: ["a", "b"], lambda _t: [("b", 0.9), ("a", 0.1)])
    assert ranker.rank("x") == ["b", "a"] and CandidateRanker(lambda _t: ["a"]).rank("x") == ["a"]
    try:
        import numpy as np
    except ImportError:
        print("candidate ranking: ok, index not tested (no numpy)")
        return
    vectors = np.eye(4, dtype=np.float32)[[0, 0, 0, 0, 1, 2]]
    index = SemanticIndex(["a", "b", "c"], [0, 0, 0, 0, 1, 2], vectors, "a" * 64)
    assert [i for i, _s in index.rank(np.array([0.5, 0.8, 0.1, 0], dtype=np.float32))] == ["b", "a", "c"]
    mixed = SemanticIndex(["a", "b"], [0, 0, 0, 0, 1], np.eye(4, dtype=np.float32)[[0, 0, 0, 1, 2]], "a" * 64)
    assert abs(dict(mixed.rank(np.array([0.9, 0.0, 0.5, 0], dtype=np.float32)))["a"] - 0.9) < 1e-6, "three nearest texts"
    rng = np.random.default_rng(1)
    owners = np.sort(np.r_[np.arange(400), rng.integers(400, size=3000)])
    many = SemanticIndex([str(n) for n in range(400)], owners, rng.integers(-2, 3, size=(3400, 4)).astype(np.float32), "a" * 64)
    for query in rng.integers(-2, 3, size=(50, 4)).astype(np.float32):
        near = many.vectors @ query
        slow = [np.sort(near[owners == n])[-3:].astype(float).mean() for n in range(400)]
        expected = [str(n) for n in np.argsort(-np.array(slow), kind="stable")]
        for top in (1, 40, None):
            assert [i for i, _s in many.rank(query, top)] == expected[:top], "differs from the plain calculation"
    # Two-step search: 6000 texts around 600 centres. The first places must match the exact ones.
    centres = rng.normal(size=(600, 384))
    texts = centres[np.repeat(np.arange(600), 10)] + rng.normal(size=(6000, 384)) * 0.6
    texts = (texts / np.linalg.norm(texts, axis=1, keepdims=True)).astype(np.float32)
    names, owners = [str(n) for n in range(600)], np.repeat(np.arange(600), 10)
    exact, large = SemanticIndex(names, owners, texts, "a" * 64, small=6000), SemanticIndex(names, owners, texts, "a" * 64)
    assert exact.basis is None and large.basis is not None and large.vectors.dtype == np.float16
    for n in range(0, 600, 20):
        query = (centres[n] / np.linalg.norm(centres[n])).astype(np.float32)
        one, two = exact.rank(query, 1)[0], large.rank(query, 1)[0]
        assert one[0] == two[0] == str(n) and abs(one[1] - two[1]) < 0.001
    with tempfile.TemporaryDirectory() as folder:
        large.save(Path(folder) / "large.npz")
        again = SemanticIndex.load(Path(folder) / "large.npz", "a" * 64)
        assert again.rank(query) == large.rank(query) and len(again.rank(query)) == 300
        assert not isinstance(again.vectors, np.ndarray) and len(again.vectors) == 6000
        rows = np.array([0, 1, 7, 5998, 5999])
        assert (again.vectors[rows] == large.vectors[rows]).all()
        again.save(Path(folder) / "copy.npz")
        assert SemanticIndex.load(Path(folder) / "copy.npz", "a" * 64).rank(query) == large.rank(query)
        saved = dict(np.load(Path(folder) / "large.npz"))
        np.savez(Path(folder) / "older.npz", **{k: v for k, v in saved.items() if k != "scale"})
        np.savez_compressed(Path(folder) / "packed.npz", **saved)
        damaged = bytearray((Path(folder) / "large.npz").read_bytes())
        damaged[damaged.index(large.vectors.tobytes()[:64]) + 5000] ^= 255
        (Path(folder) / "damaged.npz").write_bytes(damaged)
        for name in ("older", "packed", "damaged"):
            try:
                SemanticIndex.load(Path(folder) / f"{name}.npz", "a" * 64)
            except (ValueError, zipfile.BadZipFile):
                continue
            raise AssertionError(f"the {name} index was accepted")
    with tempfile.TemporaryDirectory() as folder:
        path = Path(folder) / "index.npz"
        index.save(path)
        assert SemanticIndex.load(path, "a" * 64).ids == index.ids
        for call in (lambda: SemanticIndex.load(path, "b" * 64),
                     lambda: SemanticIndex(["a", "b"], [0, 0], vectors[:2], "a" * 64),
                     lambda: SemanticIndex(["a", "b"], [0, 1, 0], vectors[:3], "a" * 64)):
            try:
                call()
            except ValueError:
                continue
            raise AssertionError("a wrong index was accepted")
    print("candidate ranking: ok")


if __name__ == "__main__":
    main()
