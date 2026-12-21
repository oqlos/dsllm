#!/usr/bin/env python3
"""Check resolved Docker Compose configuration on the operator's host."""
from pathlib import Path
import hashlib
import json
import os
import subprocess

root = Path(__file__).resolve().parents[1]
cli = [os.environ['COMPOSE_CLI']] if 'COMPOSE_CLI' in os.environ else ['docker','compose']

def require(ok, label):
    if not ok:
        raise SystemExit('Invalid Compose configuration: '+label)

def check(dev):
    files = ['compose.yaml'] + (['dev.yaml'] if dev else [])
    args = [p for name in files for p in ('-f',name)]
    raw = subprocess.check_output(cli + args + ['config','--format','json'],cwd=root)
    services = json.loads(raw)['services']
    modes = {'fees':'none','php':'service:nginx','oqllm':'service:nginx','nginx':'bridge' if dev else 'none'}
    if dev:
        modes['worker']='service:nginx'
    require(set(services)==set(modes),'services')
    published = []
    for name,c in services.items():
        require(c['image']=='dsllm/php36:lab' and c['pull_policy']=='never',name+' image')
        require(c['read_only'] and not c.get('privileged',False),name+' filesystem')
        require(c['network_mode']==modes[name],name+' network')
        for port in c.get('ports',[]):
            require(name=='nginx' and port['host_ip']=='127.0.0.1' and
                    port['target']==int(port['published']) and port['protocol']=='tcp','port')
            published.append(port['target'])
        for vol in c.get('volumes',[]):
            if vol['type']=='bind':
                p=Path(vol['source'])
                require(p.exists() and p==p.resolve() and p.is_relative_to(root.parents[1])
                        and vol['read_only'],name+' bind mount')
            else:
                require(vol['type']=='volume' and vol['source'] in ('sockets','orders'),'test volume')
        if name in ('worker','php'):
            env=c['environment']
            require(env['SW_PROFILE']=='demo' and env['OQLLM_MODE']=='mock' and
                    env['OQLLM_MOCK_BASE']=='http://127.0.0.1:18636/api/v1',name+' environment')
    require(sorted(published)==([8411,8412,8413,8414] if dev else []),'ingress')
    if dev:
        require(services['worker']['user']=='10001:10001' and
                services['worker']['command']==['/bin/sh','/lab/worker.sh'],'worker')
    return {'services':sorted(services),'loopback_ports':sorted(published),'config_ok':True}

checksums={name:hashlib.sha256((root/name).read_bytes()).hexdigest()
    for name in ('compose.yaml','dev.yaml','dev.sh','Dockerfile','runtime/worker.sh')}
print(json.dumps({'sha256':checksums,'qa':check(False),'dev':check(True)},indent=2))

