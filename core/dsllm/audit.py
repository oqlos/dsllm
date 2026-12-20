"""Relay the commit outbox to a locally managed uritime/uribus store."""

from contextlib import closing
from pathlib import Path
import time

from .engine import Engine
from .model import names

ACTION = "proc://dsllm/registry/profile/published"


def receive(arguments, envelope):
    return {"recorded": arguments["id"], "sha256": arguments["sha256"]}


def drain(engine, bus, limit=50):
    if not 1 <= limit <= 500:
        raise ValueError("Niepoprawny limit.")
    seen = 0
    with engine.db() as c:
        pending = c.execute(
            "SELECT id,platform,tenant,revision,sha,at FROM dsl26_outbox WHERE receipt IS NULL ORDER BY at LIMIT ?",
            (limit,),
        ).fetchall()
    for row in pending:
        args = dict(
            id=row["id"],
            at=row["at"],
            revision=row["revision"],
            sha256=row["sha"],
            **names(row["platform"], row["tenant"]),
        )
        receipt = bus.call(
            ACTION,
            args,
            actor="service:dsllm",
            roles=("observer",),
            idempotency_key=args["id"],
        )
        if (
            receipt.get("ok") is not True
            or receipt.get("status") != "succeeded"
            or receipt.get("result") != receive(args, None)
            or not receipt.get("plan_event_id")
            or not receipt.get("log_event_id")
        ):
            raise RuntimeError("Brak potwierdzenia zapisu przez URI Bus.")
        with engine.db(True) as c:
            seen += c.execute(
                "UPDATE dsl26_outbox SET receipt=? WHERE id=? AND receipt IS NULL",
                (receipt["log_event_id"], args["id"]),
            ).rowcount
    return seen


def relay(db_path, store_dir, watch=False, stop=None):
    from uribus import UrtLogStore, UriBus
    import sqlite3

    target = Path(store_dir)
    target.mkdir(mode=0o700, parents=True, exist_ok=True)
    engine = Engine(db_path)
    with closing(sqlite3.connect(target / "relay.sqlite", timeout=0)) as lock:
        lock.execute("BEGIN IMMEDIATE")
        with closing(UrtLogStore(str(target))) as store, closing(UriBus(store)) as bus:
            bus.register_handler(ACTION, receive, allowed_roles=("observer",))
            while True:
                count = drain(engine, bus)
                if not watch or (stop and stop.is_set()):
                    return count
                if count < 50:
                    if stop is None:
                        time.sleep(3)
                    elif stop.wait(3):
                        return count


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--db", required=True)
    parser.add_argument("--out", required=True)
    parser.add_argument("--watch", action="store_true")
    args = parser.parse_args()
    import signal
    from threading import Event

    stop = Event()
    if args.watch:
        signal.signal(signal.SIGTERM, lambda *_: stop.set())
    print(relay(args.db, args.out, args.watch, stop))
