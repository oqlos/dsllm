"""Fusion and agreement of the two orders. The index part runs where numpy is installed."""

import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from dsllm.candidate_ranking import SemanticIndex, certainty, fuse  # noqa: E402


def main():
    assert fuse(["a", "b", "c"], ["b", "a", "c"]) == ["b", "a", "c"], "the semantic order counts twice"
    assert fuse([], ["b", "a"]) == ["b", "a"] and fuse(["a"], []) == ["a"]
    assert certainty(["a", "b"], [("a", 0.9), ("b", 0.8)]) > 0.09
    assert certainty(["b", "a"], [("a", 0.9), ("b", 0.8)]) == 0.0 == certainty([], [("a", 0.9)])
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
