#!/usr/bin/env python3
"""Real P2 queue, no network. Run two workers against the same temporary store."""
import concurrent.futures
import datetime
import hashlib
import json
import os
import pathlib
import subprocess
import tempfile
from benchmark import SERVER, ROOT, clock, check, stats


def batch(n):
    with tempfile.TemporaryDirectory(prefix='qa36-cad-') as tmp:
        root=pathlib.Path(tmp).resolve()
        (root/'.benchmark36').touch()
        env={k:v for k,v in os.environ.items() if not k.startswith(('SW_','DSLLM_','OQLLM_', 'OPENROUTER_'))}
        env.update(SW_DATA=str(root),SW_PROFILE='demo',OQLLM_MODE='mock')
        def run(*cmd):
            reply=subprocess.check_output(['php','-d','memory_limit=64M',*cmd],env=env,timeout=120)
            return json.loads(reply)
        def step(mode):
            return run(ROOT/'cad.php',mode,str(n))
        seed=step('seed')
        t0=clock()
        with concurrent.futures.ThreadPoolExecutor(2) as pool:
            batches=list(pool.map(step,['worker','worker']))
        drain=clock()-t0
        check(all(batches) and sum(map(len,batches))==n,'Parallel workers')
        check(run(SERVER/'bin/worker36.php','--once')=={'status':'idle'},'Queue not empty')
        shops=step('check')
        return dict(jobs=n,done=shops,inputs_deleted=True,triangles_per_job=800,model_calls=0,
                    drain_ms=round(drain/1e6,3),steps=stats(sum(batches,[])),
                    submissions=stats(seed['submit_ns']),worker_ns=batches,**seed)


if __name__=='__main__':
    check(not (SERVER/'config/local.php').exists(),'A pristine laboratory source tree is required')
    queue_hash=lambda: hashlib.sha256((SERVER/'src/Queue36.php').read_bytes()).hexdigest()
    before=queue_hash()
    doc=dict(start_utc=datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds'),
             queue_php_sha256=before,workers=2,profile='demo',runs=[batch(n) for n in (30,60,100)])
    check(before==queue_hash(),'Queue implementation changed during test')
    print(json.dumps(doc,indent=2))
