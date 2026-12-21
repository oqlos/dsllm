#!/usr/bin/env python3
"""Read only. Recalculate metrics from anonymous traces and render Markdown."""
from collections import Counter
import gzip, hashlib, json, math, pathlib, sys
from benchmark import SHOPS, ROOT, check, stats, overlap


def verify(meta, run, trace):
    n = run['visits']
    samples=[(op,shop,status,t0,t1) for size,kind,shop,op,status,t0,t1 in trace if size==n and kind=='http']
    visits=[(op,shop,rev,t0,t1) for size,kind,shop,op,rev,t0,t1 in trace if size==n and kind=='visit']
    check(len(samples)==run['total_http'] and len(visits)==n and
          all(0<=r[3]<r[4] for r in samples+visits), 'Trace length or clock')
    code=Counter(str(r[2]) for r in samples)
    check(code==run['http_status'] and set(code)=={'200','302','303','409'} and run['unexpected_errors']==0,'HTTP')
    check(code['409']==run['forced_conflicts']+run['racing_conflicts'] and run['forced_conflicts']==3,'409')
    check(math.ceil(n/100)==run['received_orders']==sum(r[0]=='buyer' for r in visits),'Buyer count')
    check(run['staff_pairs_per_shop']==math.ceil(n/60), 'Writers')
    check(run['queue_last_pickup_ms']==round(max(r[3] for r in visits)/1e6,3)
          and run['queue_drain_ms']==round(max(r[4] for r in visits)/1e6,3),'Drain')
    end=max(r[4] for r in samples+visits)/1e9
    check(run['all_done_ms']==round(end*1000,3) and run['jobs_per_s']==round(n/end,2)
          and run['requests_per_s']==round(len(samples)/end,2),'Throughput')
    def lengths(rows):
        return stats([r[4]-r[3] for r in rows])
    check(lengths(samples)==run['http'] and lengths(visits)==run['visit']
          and stats([r[3] for r in visits])==run['wait']
          and stats([r[4] for r in visits])==run['visit_with_queue'],'Percentiles')
    for kind in ['buyer','nonbuyer']:
        check(lengths(r for r in visits if r[0]==kind)==run[kind],kind)
    by_op=lambda r: r[0]+('_conflict' if r[2]==409 else '')
    check(set(map(by_op,samples))==set(run['http_groups']),'Unexpected operation')
    for op,metrics in run['http_groups'].items():
        check(lengths(r for r in samples if by_op(r)==op)==metrics,op)
    check(run['commits']==run['http_groups']['publish']['n'],'Write count')
    check(set(run['sites'])==set(shop[0] for shop in SHOPS),'Shops')
    for i,(slug,_,price,_,actions) in enumerate(SHOPS):
        x=run['sites'][slug]
        jobs=[r for r in visits if r[1]==slug]
        endpoints=[r for r in samples if r[1]==slug]
        orders=len(range(i*100,n,300))
        check(x['visits']==len(jobs)==len(range(i,n,3)) and orders==x['orders_checked']==x['purchases']
              and orders==sum(r[0]=='buyer' for r in jobs),'Per-shop volumes')
        rounds=run['staff_pairs_per_shop']
        expected=Counter(profile=len(jobs),catalog=len(jobs),quote=len(jobs),publish=rounds*2,
                         editor_read=2*(rounds-1),customer_auth=orders*5,create_order=orders,
                         order_action=orders*len(actions.split()),receipt=orders)
        check(Counter(r[0] for r in endpoints)==expected,'Lifecycle')
        for op in ('profile','quote','publish'):
            check(lengths(r for r in endpoints if by_op(r)==op)==x[op],slug+' '+op)
        check(x['conflicts']==sum(r[2]==409 for r in endpoints)==x['racing_conflicts']+1
              and x['forced_conflicts']==1 and x['commits']==x['publish']['n']==x['revisions_checked']-2,
              'Version count')
        check(sorted(set(r[2] for r in jobs))==x['read_revisions']
              and all(2<=r[2]<=x['revisions_checked'] for r in jobs),'Published versions')
        check(x['overlaps']>0 and overlap(endpoints)==(x['overlaps'],x['peak_profile_and_publish_in_flight']),
              'Concurrency')
        check(x['documents_checked']>0 and x['svgdoc_bytes']>0 and x['gross_grosz']==price*orders
              and x['fee_grosz']==price*orders*8//100,'Amounts')


def table(head, rows):
    print('| '+' | '.join(head)+' |')
    print('| '+' | '.join('---' for h in head)+' |')
    for row in rows:
        print('| '+' | '.join(f'{v:.3f}'.replace('.',',') if type(v)==float else str(v) for v in row)+' |')
    print()


def main(folder):
    raw=(folder/'samples.jsonl.gz').read_bytes()
    doc=json.loads((folder/'benchmark.json').read_text(encoding='utf-8'))
    meta,runs=doc['metadata'],doc['runs']
    check(meta['schema']=='dsllm.c7/1' and hashlib.sha256(raw).hexdigest()==meta['trace_sha256'],'SHA-256')
    trace=[json.loads(line) for line in gzip.decompress(raw).splitlines()]
    check(len(trace)==sum(r['visits']+r['total_http'] for r in runs),'Trace total')
    for run in runs:
        verify(meta,run,trace)
    print('## Wyniki pomiaru\n')
    print(f"Start {meta['utc']} · PHP {meta['php']} · Python {meta['python']} · "
          f"{meta['php_processes_per_shop']} procesy PHP na firmę · "
          f"{meta['visitors_in_flight']} równoległych wizyt · {meta['editor_sessions']} sesji edycji.\n")
    print('Każdy wiersz to osobny przebieg z nowymi dokumentami. Czasy w milisekundach.\n')
    table(['Wizyty','HTTP','Zakupy','P50 wizyty','P95 wizyty','P95 HTTP','P95 z kolejką','Ostatnie pobranie','Opróżnienie'],
        [[r['visits'],r['total_http'],r['received_orders'],r['visit']['p50_ms'],r['visit']['p95_ms'],
          r['http']['p95_ms'],r['visit_with_queue']['p95_ms'],r['queue_last_pickup_ms'],r['queue_drain_ms']] for r in runs])
    table(['Wizyty','P95 profil','P95 katalog','P95 wycena','P95 zapis','Zapisy OK','409 kontrolne','409 w kolejnych próbach','HTTP/s'],
        [[r['visits'],*(r['http_groups'][op]['p95_ms'] for op in ['profile','catalog','quote','publish']),
          r['commits'],r['forced_conflicts'],r['racing_conflicts'],r['requests_per_s']] for r in runs])
    table(['Próba','Firma','Wizyty','Zakupy','P95 wyceny','Zapisy OK','409 razem','Sprawdzone wersje','SVGDoc w B'],
        [[r['visits'],slug,x['visits'],x['purchases'],x['quote']['p95_ms'],x['commits'],x['conflicts'],
          x['revisions_checked'],x['svgdoc_bytes']] for r in runs for slug,x in r['sites'].items()])
    print(f"Zweryfikowano {len(trace)} rekordów pomiaru i SHA-256 archiwum. "
          f"Łącznie obsłużono {sum(r['visits'] for r in runs)} wizyt, "
          f"{sum(r['total_http'] for r in runs)} żądań HTTP i {sum(r['received_orders'] for r in runs)} "
          "testowych zakupów. Brak nieoczekiwanych odpowiedzi HTTP.\n")
    if (folder/'queue.json').is_file():
        jobs=json.loads((folder/'queue.json').read_text(encoding='utf-8'))
        check(jobs['workers']==2 and [r['jobs'] for r in jobs['runs']]==[30,60,100],'CAD profile')
        for r in jobs['runs']:
            check(r['steps']==stats(sum(r['worker_ns'],[])) and r['submissions']==stats(r['submit_ns'])
                  and r['jobs']==r['steps']['n']==sum(r['done'].values())==r['submissions']['n']
                  and len(r['worker_ns'])==2 and all(r['worker_ns'])
                  and r['drain_ms']>=r['steps']['max_ms'] and r['inputs_deleted']
                  and r['model_calls']==0 and r['triangles_per_job']==800,'CAD statistics')
        print('Dodatkowo sprawdzono statystyki przyjęcia i obsługi 190 zadań CAD.\n')


if __name__=='__main__':
    main(pathlib.Path(sys.argv[1]) if len(sys.argv)>1 else ROOT/'evidence')

