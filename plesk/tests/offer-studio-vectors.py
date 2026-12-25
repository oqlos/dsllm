"""Print the decisions of the reference evaluator: offer-studio-vectors.py <policy-dsl checkout>.

One line for each combination of facts and approval, with the SHA-256 of the whole decision.
"""
import hashlib
import importlib.util
import itertools
import json
import pathlib
import subprocess
import sys

root = pathlib.Path(sys.argv[1]).resolve()
spec = importlib.util.spec_from_file_location("reference", root / "profiles/offer-studio/reference_engine.py")
engine = importlib.util.module_from_spec(spec)
spec.loader.exec_module(engine)

current, other = "sha256:" + "a" * 64, "sha256:" + "b" * 64
vectors = []
for *values, approved in itertools.product((None, False, True), (None, False, True), (None, False, True), (None, current, other)):
    request = {"schema": engine.REQUEST_SCHEMA, "offer_id": "offer-1", "current_revision": current,
               "approved_revision": approved, "facts": dict(zip(engine.FACT_SYMBOLS, values))}
    decision = json.dumps(engine.decide(request), ensure_ascii=False, separators=(",", ":"))
    vectors.append([*values, approved, hashlib.sha256(decision.encode()).hexdigest()])
source = {
    "commit": subprocess.check_output(["git", "-C", root, "rev-parse", "HEAD"], text=True).strip(),
    "policy_sha256": hashlib.sha256(engine.POLICY_PATH.read_bytes()).hexdigest(),
}
print('{"source":' + json.dumps(source, separators=(",", ":")) + ',\n"vectors":[\n'
      + ",\n".join(json.dumps(v, separators=(",", ":")) for v in vectors) + "\n]}")
