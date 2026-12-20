"""Offline export and verified restore for one core database and its dedicated URI Bus store."""

import json
import shutil
import sqlite3
from contextlib import closing, contextmanager
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory

from .audit import ACTION
from .engine import canonical, digest

FILES = ("core.sqlite", "uribus/urilog.sqlite3", "uribus/events.jsonl")


def _file_sha(path):
    h = sha256()
    if not path.is_file() or path.is_symlink():
        raise ValueError("Brak pliku kopii.")
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def _read(path):
    return closing(sqlite3.connect(path.resolve().as_uri() + "?mode=ro", uri=True))


def _sqlite_copy(src, dest):
    with _read(src) as db, closing(sqlite3.connect(dest)) as output:
        db.backup(output)


@contextmanager
def _new(dest):
    if dest.exists() or dest.is_symlink():
        raise FileExistsError(dest)
    with TemporaryDirectory(dir=dest.parent) as tmp:
        base = Path(tmp) / "data"
        base.mkdir(mode=0o700)
        (base / "uribus").mkdir(mode=0o700)
        yield base
        if dest.exists() or dest.is_symlink():
            raise FileExistsError(dest)
        base.rename(dest)


def verify(root):
    root = Path(root)
    if root.is_symlink() or (root / "uribus").is_symlink():
        raise ValueError("Niedozwolony link.")
    manifest = json.loads((root / "manifest.json").read_text("utf-8"))
    if manifest != {
        "schema": "dsllm.backup/1",
        "files": {name: _file_sha(root / name) for name in FILES},
    }:
        raise ValueError("Kopia ma nieprawidłowe sumy kontrolne.")
    with (
        _read(root / FILES[0]) as db,
        _read(root / FILES[1]) as log,
        (root / FILES[2]).open(encoding="utf-8") as journal,
    ):
        for conn in (db, log):
            if conn.execute("PRAGMA quick_check").fetchall() != [("ok",)]:
                raise ValueError("Błąd SQLite.")
        profiles = {}
        for p, t, rev, raw, sha in db.execute(
            "SELECT platform,tenant,revision,value,sha FROM dsl26_profiles"
        ):
            if digest(raw) != sha:
                raise ValueError("Nieprawidłowy skrót wersji.")
            if rev > 1:
                profiles[p, t, rev] = sha
        outbox = {}
        for key, p, t, rev, sha, receipt in db.execute(
            "SELECT id,platform,tenant,revision,sha,receipt FROM dsl26_outbox"
        ):
            if profiles.pop((p, t, rev), None) != sha:
                raise ValueError("Niespójna publikacja.")
            outbox[key] = (sha, receipt)
        if profiles:
            raise ValueError("Brak zdarzenia publikacji.")
        done = set()
        plans = set()
        for event_id, raw in log.execute("SELECT event_id,record_json FROM events ORDER BY seq"):
            event = json.loads(raw)
            if event != json.loads(journal.readline()) or event_id != event["event_id"]:
                raise ValueError("Dziennik JSONL nie zgadza się z bazą URI Bus.")
            if event["kind"] == "intent":
                plans.add(event_id)
                continue
            if event["status"] != "succeeded":
                continue
            receipt = event["metadata"]["receipt"]
            result = receipt["result"]
            key = result["recorded"]
            if (
                receipt["uri"] != ACTION
                or key in done
                or key not in outbox
                or outbox[key][0] != result["sha256"]
                or outbox[key][1] not in (None, event_id)
                or receipt["log_event_id"] != event_id
                or receipt["plan_event_id"] not in plans
            ):
                raise ValueError("Powtórzone lub niespójne potwierdzenie URI Bus.")
            done.add(key)
        if journal.readline() or any(
            receipt and key not in done for key, (_, receipt) in outbox.items()
        ):
            raise ValueError("Brak zgodności potwierdzeń z rejestrem.")
        return {
            "publications": len(outbox),
            "logical_events": len(done),
            "pending": sum(r is None for _, r in outbox.values()),
        }


def snapshot(db_path, store_dir, dest):
    """Stop the relay first. Its lock and the core writer lock freeze the pair for export."""
    db, store, dest = map(Path, (db_path, store_dir, dest))
    if not db.is_file() or not (store / "urilog.sqlite3").is_file():
        raise ValueError("Uruchom szynę przed wykonaniem kopii.")
    with _new(dest) as base:
        with (
            closing(sqlite3.connect(store / "relay.sqlite", timeout=0)) as gate,
            closing(sqlite3.connect(db)) as writer,
        ):
            gate.execute("BEGIN IMMEDIATE")
            writer.execute("BEGIN IMMEDIATE")
            _sqlite_copy(db, base / FILES[0])
            _sqlite_copy(store / "urilog.sqlite3", base / FILES[1])
            journal = store / "events.jsonl"
            if journal.exists():
                shutil.copyfile(journal, base / FILES[2])
            else:
                (base / FILES[2]).touch()  # A brand-new store may have zero events.
        meta = {
            "schema": "dsllm.backup/1",
            "files": {name: _file_sha(base / name) for name in FILES},
        }
        (base / "manifest.json").write_text(canonical(meta) + "\n", "utf-8")
        return verify(base)


def restore(source, dest):
    """Recover into a NEW directory. The caller runs the relay explicitly after inspection."""
    source = Path(source)
    if (
        source.is_symlink()
        or (source / "uribus").is_symlink()
        or any((source / name).is_symlink() for name in (*FILES, "manifest.json"))
    ):
        raise ValueError("Niedozwolony link.")
    with _new(Path(dest)) as base:
        for name in (*FILES, "manifest.json"):
            shutil.copyfile(source / name, base / name)
        result = verify(base)
        (base / "manifest.json").unlink()
        return result


if __name__ == "__main__":
    from argparse import ArgumentParser

    parser = ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    for name, args in [
        ("snapshot", ["db_path", "store_dir", "dest"]),
        ("verify", ["root"]),
        ("restore", ["source", "dest"]),
    ]:
        cmd = commands.add_parser(name)
        for arg in args:
            cmd.add_argument(arg)
    opts = vars(parser.parse_args())
    fn = {"snapshot": snapshot, "verify": verify, "restore": restore}[opts.pop("command")]
    print(canonical(fn(**opts)))
