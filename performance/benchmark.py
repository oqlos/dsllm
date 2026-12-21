#!/usr/bin/env python3
"""P2 C7: local-only HTTP load against the unmodified PHP application.
One immutable codebase, three disposable SVGDoc volumes, two writers per site.
No URL parameters, real credentials or connection to an existing installation.
"""
import argparse
import concurrent.futures as cf
import contextlib
import datetime as dt
import hashlib
import http.client
import json
import math
import os
import pathlib
import queue
import re
import shutil
import socket
import subprocess as sp
import tempfile
import threading
import time
import urllib.parse as url
import zoneinfo
from collections import Counter, defaultdict

ROOT = pathlib.Path(__file__).resolve().parent
SERVER = ROOT.parent / 'plesk'
SHOPS = [('kuchnie-poznan', 'korpus', 149900, '', 'pay ship deliver approve finish receive'),
         ('cnc-lodz', 'panel', 42500, '2', 'pay ship deliver receive'),
         ('serwis-gdansk', 'opony', 24000, '3', 'pay finish receive')]
CONFIG = '/api/core/szybkawycena/config'
HOST = '127.0.0.1:8413'
LOGIN = '127.0.0.1:8414'
clock = time.perf_counter_ns


def check(ok, label):
    if not ok:
        raise RuntimeError(label)


def stats(values):
    rows = sorted(values)
    def metric(q):
        return round(rows[math.ceil(q*len(rows))-1]/1e6, 3) if rows else None
    return {'n': len(rows), 'p50_ms': metric(.50), 'p95_ms': metric(.95),
            'p99_ms': metric(.99), 'max_ms': metric(1.)}


class Trace:
    def __init__(self):
        self.lock = threading.Lock()
        self.requests = []
        self.visits = []
        self.sales = defaultdict(list)
        self.commits = defaultdict(dict)
        self.collision = defaultdict(Counter)

    def commit(self, slug, revision, label):
        with self.lock:
            check(revision not in self.commits[slug], 'Duplicate revision')
            self.commits[slug][revision] = label


class Client:
    def __init__(self, site):
        self.site = site
        self.cookies = {}

    def send(self, path, body=None, *, label='', host=HOST, expected=(200,), form=False, verb=None):
        check(host in (HOST, LOGIN) and path.startswith('/') and not path.startswith('//'), 'Invalid URL')
        h = {'Host': host, 'Origin': 'http://'+host, 'X-DSLLM': '1', 'Connection': 'close'}
        if host in self.cookies:
            h['Cookie'] = self.cookies[host]
        if body is not None:
            data = (url.urlencode(body) if form else json.dumps(body)).encode()
            h['Content-Type'] = 'application/x-www-form-urlencoded' if form else 'application/json'
        else:
            data = None
        port = self.site.next_port()
        client = http.client.HTTPConnection('127.0.0.1', port, timeout=30)
        t0 = clock()
        try:
            client.request(verb or ('POST' if data is not None else 'GET'), path, data, h)
            resp = client.getresponse()
            raw = resp.read()
            t1 = clock()
            c = resp.getheader('Set-Cookie')
            if c:
                self.cookies[host] = c.split(';', 1)[0]
            if label:
                trace = self.site.trace
                with trace.lock:
                    trace.requests.append((label, self.site.slug, resp.status, t0, t1))
            check(resp.status in expected, f'{self.site.slug}: {label or "setup"} HTTP {resp.status}')
            return resp.status, raw, resp.getheader('Location')
        finally:
            client.close()

    def api(self, path, body=None, label=''):
        return json.loads(self.send(path, body, label=label)[1])

    def login(self, user, *, step=False, timed=False):
        kw = {'label': 'customer_auth' if timed else ''}
        _, _, location = self.send('/auth/start'+('?step_up=1' if step else ''), expected=(302,), **kw)
        check(location.startswith('http://'+LOGIN+'/authorize?'), 'Issuer origin')
        page = self.send(location.removeprefix('http://'+LOGIN), host=LOGIN, **kw)[1].decode()
        fields = {'user': user, 'password': self.site.code}
        for field in ('ticket', '_csrf'):
            fields[field] = re.search('name="'+field+'" value="([^"]+)"', page).group(1)
        _, _, cb = self.send('/authorize', fields, host=LOGIN, expected=(303,), form=True, **kw)
        check(cb.startswith('http://'+HOST+'/auth/callback?'), 'Callback origin')
        self.send(cb.removeprefix('http://'+HOST), expected=(303,), **kw)
        a = self.api('/auth/me', **kw)['actor']
        check(a['sub']=='p0-'+user and (not step or a['step_up_at'] > 0), 'Role or confirmation')


class Site:
    def __init__(self, php, data, index, processes, trace):
        self.slug, self.item, self.price, self.suffix, actions = SHOPS[index]
        self.actions = actions.split()
        self.base = '/api/p1/commerce/'+self.slug
        self.php, self.data, self.trace = php, data, trace
        self.ports, self.children = [], []
        self.lock = threading.Lock()
        self.cursor = 0
        self.processes = processes
        self.env = {k:v for k,v in os.environ.items() if not k.startswith(('SW_','DSLLM_','OQLLM_', 'OPENROUTER_','PHP_CLI_SERVER_WORKERS'))}
        self.env.update(SW_DATA=str(data), SW_PROFILE='demo', SW_VERIFY_DNS='0', SW_ACCOUNTING='simulation')
        self.day = dt.datetime.now(zoneinfo.ZoneInfo('Europe/Warsaw')).date()

    def next_port(self):
        with self.lock:
            result = self.ports[self.cursor % len(self.ports)]
            self.cursor += 1
            return result

    def serve(self):
        self.data.mkdir(mode=0o700)
        (self.data/'.benchmark36').touch()
        self.code = sp.check_output([self.php,SERVER/'bin/console.php','code'], env=self.env, text=True).strip()
        check(re.fullmatch('[a-f0-9]{24}',self.code), 'Local login unavailable')
        for _ in range(self.processes):
            with socket.socket() as sock:
                sock.bind(('127.0.0.1',0))
                port = sock.getsockname()[1]
            child = sp.Popen([self.php,'-d','memory_limit=64M','-d','session.gc_probability=0',
                              '-S','127.0.0.1:'+str(port), '-t',SERVER/'public',SERVER/'public/index.php'],
                             env=self.env, stdout=sp.DEVNULL,stderr=sp.DEVNULL,stdin=sp.DEVNULL)
            self.children.append(child)
            for _ in range(200):
                check(child.poll() is None, 'PHP worker failed')
                try:
                    with socket.create_connection(('127.0.0.1',port),timeout=.1):
                        break
                except OSError:
                    time.sleep(.025)
            else:
                raise RuntimeError('No local listener')
            self.ports.append(port)
        for _ in self.ports:
            h = Client(self).api('/healthz')
            check(h['environment']=='demo' and h['runtime']=='php' and h['fees']=='php','Unexpected backend')
        self.seller = Client(self)
        self.seller.login('business'+self.suffix)
        self.seller_lock = threading.Lock()
        self.admins = [Client(self),Client(self)]
        for a in self.admins:
            a.login('admin')
            a.login('admin',step=True)
        a = self.admins[0]
        self.seed = self.publish(a, a.api(CONFIG), 'seed', '', False)
        check(self.seed['revision']==2, 'Initial revision')
        anon = Client(self)
        anon.send(CONFIG, expected=(401,))
        anon.send('/api/apps/szybkawycena/config?tenant=other', expected=(403,))
        self.inspect(anon.api('/api/apps/szybkawycena/config'))

    def close(self):
        for p in self.children:
            if p.poll() is None:
                p.terminate()
        for p in self.children:
            try:
                p.wait(timeout=3)
            except sp.TimeoutExpired:
                p.kill()
                p.wait()
        self.children.clear()

    def publish(self, who, source, tag, bucket, timed=True):
        rev = source['revision']
        draft = dict(source, name=self.slug+' v'+str(rev+1), tagline=tag)
        status, raw, _ = who.send(CONFIG, {'revision':rev, 'draft':draft, 'note':tag}, verb='PUT',
                                  expected=(200,409),label='publish' if timed else '')
        out = json.loads(raw)
        if status==409:
            check(out['code']=='HTTP_409' and 'Inna sesja' in out['detail'], 'Unexpected conflict')
            with self.trace.lock:
                self.trace.collision[self.slug][bucket] += 1
            return None
        check(out['revision']==rev+1 and out['name']==draft['name'] and out['tagline']==tag, 'Publish mismatch')
        self.trace.commit(self.slug, rev+1, tag)
        return out

    def inspect(self, data):
        check(data['tenant']=='demo' and data['name']==self.slug+' v'+str(data['revision'])
              and data['platform']=='szybkawycena' and 'roles' not in data, 'Profile mismatch')
        return data['revision'], data['tagline']

    def visit(self, n):
        client = Client(self)
        seen = self.inspect(client.api('/api/apps/szybkawycena/config',label='profile'))
        items = client.api(self.base+'/catalog',label='catalog')
        item = next(i for i in items['items'] if i['id']==self.item)
        check(items['slug']==self.slug and item['price_grosz']==self.price,'Catalog mismatch')
        order = n%100==0
        body = {'item_id':self.item}
        if self.item=='korpus':
            body.update(assembly=True,slot='12:00')
        elif self.item=='opony':
            body.update(slot='09:00')
        else:
            body.update(revision='corrected')
        if 'slot' in body:
            body['day'] = str(self.day+dt.timedelta(days=(2+n//100 if order else 60)))
        r = client.api(self.base+'/plan',body,label='quote')
        q = r['plan']
        check(r['slug']==self.slug and q['decision']=='suggest' and q['item_id']==self.item
              and q['price_grosz']==self.price and q['currency']=='PLN', 'Invalid quote')
        if order:
            client.login('customer'+self.suffix,timed=True)
            body['request_id']='order-test-36-'+str(n)
            url0 = self.base+'/orders'
            o = client.api(url0,body,label='create_order')
            check(o['stage']=='draft' and o['price_grosz']==self.price, 'Bad draft')
            order_id = o['id']
            url1 = url0+'/'+order_id
            for action in self.actions:
                with (contextlib.nullcontext() if action in ('pay','receive') else self.seller_lock):
                    user = client if action in ('pay','receive') else self.seller
                    o = user.api(url1,{'action':action},label='order_action')
                if action!='receive':
                    check(o['fee_grosz']==o['seller_grosz']==0, 'Early settlement')
            check(o['stage']=='received' and o['fee_grosz']==self.price*8//100
                  and o['seller_grosz']+o['fee_grosz']==self.price, 'Settlement')
            raw = client.send(url1+'/file',label='receipt')[1]
            check(b'<svg' in raw[:500] and b'dsllm-signature' in raw,'Receipt SVGDoc')
            with self.trace.lock:
                self.trace.sales[self.slug].append(order_id)
        return seen, order

    def verify(self):
        committed = self.trace.commits[self.slug]
        ids = self.trace.sales[self.slug]
        rev = len(committed)+1
        check(sorted(committed)==list(range(2,rev+1)), 'Revision gap')
        check(self.trace.collision[self.slug]['forced']==1, 'Expected one conflict in preloaded pair')
        history = self.admins[0].api('/api/core/szybkawycena/history')['items']
        check([v['revision'] for v in history]==list(range(rev,0,-1)), 'History mismatch')
        check(self.inspect(Client(self).api('/api/apps/szybkawycena/config'))==(rev,committed[rev]), 'Final revision')
        check(len(ids)==len(set(ids)), 'Duplicate order')
        self.close()
        # The reading process starts from a cold state without an HTTP session.
        values = {'slug':self.slug,'orders':ids,'revision':rev,'commits':committed}
        result = sp.check_output([self.php,ROOT/'verify.php'],env=self.env,text=True,input=json.dumps(values))
        return json.loads(result)

def overlap(requests):
    intervals = []
    for label, _, _, start, end in requests:
        if label in ('profile','publish'):
            intervals += [(start,1,label),(end,-1,label)]
    active = Counter()
    simultaneous = 0
    peak = 0
    for _, delta, label in sorted(intervals):
        active[label] += delta
        if active['profile'] and active['publish']:
            simultaneous += int(delta>0)
            peak = max(peak,sum(active.values()))
    return simultaneous,peak


def scenario(php, tmp, visitors, consumers, processes):
    """Visits arrive in a single batch. Each staff pair starts on revision 2.
    Later edits use whatever version the operator actually observed via HTTP.
    """
    t = Trace()
    sites = [Site(php,tmp/slug,i,processes,t) for i,(slug,*_) in enumerate(SHOPS)]
    q = queue.Queue()
    for i in range(visitors):
        q.put(i)
    rounds = math.ceil(visitors/60)
    gate = threading.Condition()
    completed = 0
    release = None
    failed = threading.Event()
    def start():
        nonlocal release
        release=clock()
    barrier = threading.Barrier(consumers+6+1,action=start,timeout=60)

    def visit_worker():
        nonlocal completed
        barrier.wait()
        while not failed.is_set():
            try:
                i=q.get_nowait()
            except queue.Empty:
                return
            t0=clock()
            site=sites[i%len(sites)]
            (rev,tag),order = site.visit(i)
            t1=clock()
            with gate:
                t.visits.append((site.slug,order,rev,tag,t0,t1))
                completed+=1
                gate.notify_all()
                q.task_done()

    def publisher(site, who):
        client=site.admins[who]
        barrier.wait()
        for i in range(rounds):
            with gate:
                if not gate.wait_for(lambda: failed.is_set() or completed>=i*visitors//rounds,timeout=100):
                    raise RuntimeError('No progress')
            if failed.is_set():
                return
            snapshot=client.api(CONFIG,label='editor_read') if i else site.seed
            tag=f'{site.slug} publisher {who} attempt {i}'
            site.publish(client,snapshot,tag,'natural' if i else 'forced')

    def guard(fn,*args):
        try:
            fn(*args)
        except BaseException:
            failed.set()
            with gate:
                gate.notify_all()
            raise

    try:
        for site in sites:
            site.serve()
        with cf.ThreadPoolExecutor(max_workers=consumers+6) as pool:
            jobs=[pool.submit(guard,visit_worker) for _ in range(consumers)]
            jobs.extend(pool.submit(guard,publisher,s,i) for s in sites for i in range(2))
            barrier.wait()
            for f in cf.as_completed(jobs):
                f.result()
        check(q.empty() and q.unfinished_tasks==0 and completed==visitors,'Incomplete queue')
        for slug,_,rev,tag,_,_ in t.visits:
            check(t.commits[slug].get(rev)==tag,'Observed an uncommitted revision or another site')
        by_site={}
        for s in sites:
            checks=s.verify()
            requests=[r for r in t.requests if r[1]==s.slug]
            visits=[v for v in t.visits if v[0]==s.slug]
            count=sum(v[1] for v in visits)
            check(checks['orders_checked']==count,'Order count after restart')
            sim,peak=overlap(requests)
            commit=sum(1 for r in requests if r[0]=='publish' and r[2]==200)
            conflicts=sum(1 for r in requests if r[0]=='publish' and r[2]==409)
            check(commit+conflicts==rounds*2 and commit==checks['revisions_checked']-2,'Lost write')
            check(sim>0, 'No concurrent profile reads and publications for '+s.slug)
            by_site[s.slug]=dict(visits=len(visits),purchases=count,overlaps=sim,
                peak_profile_and_publish_in_flight=peak,commits=commit,conflicts=conflicts,
                forced_conflicts=t.collision[s.slug]['forced'],racing_conflicts=t.collision[s.slug]['natural'],
                profile=stats([r[4]-r[3] for r in requests if r[0]=='profile']),
                quote=stats([r[4]-r[3] for r in requests if r[0]=='quote']),
                publish=stats([r[4]-r[3] for r in requests if r[0]=='publish' and r[2]==200]),
                read_revisions=sorted(set(v[2] for v in visits)),**checks)
    finally:
        for s in sites:
            s.close()

    by_method = defaultdict(list)
    for endpoint,_,status,t0,t1 in t.requests:
        by_method[endpoint+('_conflict' if status==409 else '')].append(t1-t0)
    for key in ('profile','catalog','quote'):
        check(len(by_method[key])==visitors,key+' count')
    orders=len(by_method['receipt'])
    check(orders==math.ceil(visitors/100) and orders==len(by_method['create_order']),'Receipt count')
    check(len(by_method['publish_conflict'])==sum(row['conflicts'] for row in by_site.values()),'Conflict count')
    job_done=max(v[-1] for v in t.visits)
    all_done=max(job_done,max(r[4] for r in t.requests))
    elapsed=(all_done-release)/1e9
    stats_result=dict(visits=visitors, received_orders=orders, total_http=len(t.requests),
                      http_status=dict(sorted(Counter(r[2] for r in t.requests).items())),
                      unexpected_errors=0, queue_last_pickup_ms=round((max(v[4] for v in t.visits)-release)/1e6,3),
                      queue_drain_ms=round((job_done-release)/1e6,3),
                      all_done_ms=round(elapsed*1000,3),
                      jobs_per_s=round(visitors/elapsed,2),requests_per_s=round(len(t.requests)/elapsed,2),
                      visit=stats([v[-1]-v[-2] for v in t.visits]),
                      wait=stats([v[-2]-release for v in t.visits]),
                      visit_with_queue=stats([v[-1]-release for v in t.visits]),
                      buyer=stats([v[-1]-v[-2] for v in t.visits if v[1]]),
                      nonbuyer=stats([v[-1]-v[-2] for v in t.visits if not v[1]]),
                      http=stats([r[4]-r[3] for r in t.requests]),
                      http_groups={op:stats(vals) for op,vals in sorted(by_method.items())},
                      staff_pairs_per_shop=rounds, forced_conflicts=3,
                      racing_conflicts=sum(x['racing_conflicts'] for x in by_site.values()),
                      commits=sum(x['commits'] for x in by_site.values()),sites=by_site)
    records=[]
    for op,slug,status,t0,t1 in t.requests:
        records.append([visitors,'http',slug,op,status,t0-release,t1-release])
    for slug,buyer,revision,_,t0,t1 in t.visits:
        records.append([visitors,'visit',slug,'buyer' if buyer else 'nonbuyer',revision,t0-release,t1-release])
    return stats_result,sorted(records,key=lambda r:r[-2])


def main():
    import gzip,platform
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--out',required=True,type=pathlib.Path)
    p.add_argument('--sizes',nargs='+',type=int,default=[300,600,1000])
    p.add_argument('--visitors-in-flight',type=int,default=9)
    p.add_argument('--processes-per-shop',type=int,default=3)
    args=p.parse_args()
    check(not args.out.exists(), 'Choose a new directory')
    check(not (SERVER/'config/local.php').exists(),'A pristine laboratory source tree is required')
    check(1<=len(args.sizes)<=6 and len(set(args.sizes))==len(args.sizes)
          and all(300<=n<=3000 for n in args.sizes),'Sizes: 300 to 3000, no duplicates')
    check(6<=args.visitors_in_flight<=30 and 2<=args.processes_per_shop<=4,'Parallelism out of range')
    php=shutil.which('php')
    check(php is not None, 'PHP CLI required')
    stamp=dt.datetime.now(dt.timezone.utc).isoformat(timespec='seconds')
    info=sp.check_output([php,'-r','echo PHP_VERSION;'],text=True).strip()
    src=['public/index.php','src/Core.php','src/Commerce.php','src/CommerceProvider.php','src/SvgDoc.php',
         'src/Studio.php','src/StudioDsl.php','src/Auth.php']
    meta=dict(schema='dsllm.c7/1',utc=stamp,php=info,python=platform.python_version(),kernel=platform.release(),
              cpu_affinity=len(os.sched_getaffinity(0)),mode='local-php-cli-server',fees='php',
              backend_sha256={k:hashlib.sha256((SERVER/k).read_bytes()).hexdigest() for k in src},
              independent_data_roots=3,php_processes_per_shop=args.processes_per_shop,
              visitors_in_flight=args.visitors_in_flight,editor_sessions=6,
              queue='one synthetic batch per scenario',external_calls=False,synthetic=True,
              quantiles='nearest rank',trace_schema=['batch_visitors','type','shop','operation',
              'http_status_or_revision','start_ns','end_ns'])
    results=[]
    samples=[]
    os.umask(0o077)
    for size in args.sizes:
        with tempfile.TemporaryDirectory(prefix='c7-') as tmp:
            profile,observations=scenario(php,pathlib.Path(tmp).resolve(),size,args.visitors_in_flight,
                                          args.processes_per_shop)
        results.append(profile)
        samples.extend(observations)
        print(f"PASS {size} visits, {profile['total_http']} HTTP, {profile['received_orders']} received, "
              f"p95 visit {profile['visit']['p95_ms']} ms, commits {profile['commits']}, "
              f"409 forced 3 + racing {profile['racing_conflicts']}, queue {profile['queue_drain_ms']} ms",
              flush=True)
    data=''.join(json.dumps(s,separators=(',',':'))+'\n' for s in samples).encode()
    archive=gzip.compress(data,mtime=0)
    meta['trace_sha256']=hashlib.sha256(archive).hexdigest()
    args.out.mkdir(parents=True,mode=0o700,exist_ok=False)
    (args.out/'samples.jsonl.gz').write_bytes(archive)
    (args.out/'benchmark.json').write_text(json.dumps(dict(metadata=meta,runs=results),
                                                     ensure_ascii=False,indent=2)+'\n',encoding='utf-8')


if __name__=='__main__':
    main()
