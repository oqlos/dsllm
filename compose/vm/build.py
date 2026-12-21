#!/usr/bin/env python3
"""Build a network-free x86/64 lab from a trusted Debian 13 /usr tree. Host only."""
import io,os,re,sys,stat,subprocess,tarfile,hashlib
from pathlib import Path
src=Path(__file__).resolve().parents[1]
stage=src.parent
sysroot=Path(os.environ.get("DEBIAN_ROOT","/"))
output=Path(sys.argv[1])
output.mkdir(parents=True,exist_ok=True)
root=output/'guest.cpio'
# Recreate the same Debian runtime in a sparse, offline image.
def read(s):
    return Path(s).read_bytes()
def u(s):
    return sysroot/'usr'/s
busybox=u("bin/busybox")
def libs(target, exe):
    for line in subprocess.check_output(['ldd',str(exe)],text=True).splitlines():
        if 'not found' in line:raise SystemExit(line)
        m=re.search(r'^\s*([^/\s]+) => (/\S+) \(',line)
        if m:target['lib/'+m[1]]=Path(m[2])
    target['lib64/ld-linux-x86-64.so.2']=Path('/lib64/ld-linux-x86-64.so.2')
passwd=b"root:x:0:0:root:/root:/bin/sh\nwww-data:x:33:33:www-data:/tmp:/bin/false\nsw34-fpm:x:10001:10001:sw34:/tmp:/bin/false\n"
group=b"root:x:0:\nwww-data:x:33:\nsw34-fpm:x:10001:\ndocker:x:970:\n"
binaries={'bin/php':u('bin/php8.4'),'bin/php-fpm':u("sbin/php-fpm8.4"),'bin/nginx':u("sbin/nginx")}
exts=['mbstring','ctype','fileinfo','iconv','posix','sockets']
ini=b"date.timezone=Europe/Warsaw\nextension_dir=/ext\nmemory_limit=384M\nexpose_php=0\n"
binaries['ext/opcache.so']=u("lib/php/20240924/opcache.so")
ini+=b"zend_extension=/ext/opcache.so\nopcache.enable=1\nopcache.enable_cli=0\nopcache.jit=disable\nopcache.memory_consumption=48\n"
for name in exts:
    binaries['ext/'+name+'.so']=u("lib/php/20240924/"+name+".so")
    ini+=('extension='+name+'\n').encode()
for exe in list(binaries.values()):libs(binaries,exe)
# Extra runtime dependency for Sorust. Do not execute ldd on the project binary.
binaries['lib/libgcc_s.so.1']=Path('/lib/x86_64-linux-gnu/libgcc_s.so.1')
with tarfile.open(output/'php36.tar','w') as archive:
    def add(name,data,mode=0o644,link=None):
        info=tarfile.TarInfo(name)
        info.mode=mode
        if link:
            info.type=tarfile.SYMTYPE
            info.linkname=link
        info.size=len(data)
        archive.addfile(info,io.BytesIO(data))
    for to,path in sorted(binaries.items()):add(to,read(path),0o755)
    add('bin/busybox',read(busybox),0o755)
    for app in ['sh','mkdir','chmod','chown','rm','sleep','cat','sed','test','id','grep','ls','touch','su','cp','tail','find','date','sha256sum','mv','echo','head','sort','awk','env','wc']:
        add('bin/'+app,b'',0o777,'busybox')
    for zone in ['UTC','Europe/Warsaw']:
        add("usr/share/zoneinfo/"+zone,read('/usr/share/zoneinfo/'+zone))
    add('etc/passwd',passwd)
    add('etc/group',group)
    add('etc/php.ini',ini)
    add('usr/lib/ssl/openssl.cnf',b'[req]\ndistinguished_name=dn\n[dn]\n')
    add('var/log/.keep',b'')
    add('tmp/.keep',b'')
if '--image' in sys.argv:sys.exit(0)
scripts=[src/x for x in ('run.sh','compose.yaml','vm/init','vm/replay.sh','vm/build.py')]+sorted((src/'runtime').glob('*'))
scripts+=[stage/x for x in ('qa-linux/http-cycle.php','gateway/mock.php','gateway/e2e.php')]
scripts+=[stage.parent/x for x in ('wdrozenie/portal/test36.php','wdrozenie/settlement/monitor.php')]
scripts+=[stage/'jobs/e2e.php',stage.parent/'szybkawycena/geometry/fixtures.json']
scripts+=[stage.parent/'application-pl/showcase'/(slug+'-edit.jpg') for slug in ('kuchnie-poznan','cnc-lodz','serwis-gdansk')]
for f in scripts:
    if not f.is_file() or f.resolve()!=f:raise ValueError(f.name)
    print('INPUT36',hashlib.sha256(read(f)).hexdigest(),f.relative_to(stage.parent))
print('IMAGE36',hashlib.sha256(read(output/'php36.tar')).hexdigest())
with root.open('wb') as out:
    seen=set()
    def entry(name,mode,body=b'',maj=0,minr=0):
        if name in seen: raise ValueError(name)
        seen.add(name)
        if '/' in name:
            d=name.rsplit('/',1)[0]
            if d not in seen:entry(d,stat.S_IFDIR|0o755)
        vals=[len(seen),mode,0,0,1,1,len(body),0,0,maj,minr,len(name)+1,0]
        head=b'070701'+''.join('%08x'%v for v in vals).encode()+name.encode()+b'\0'
        for part in [head,body]:
            out.write(part)
            out.write(b'\0'*((-len(part))%4))
    def regular(name,p,mode=0o755):
        entry(name,stat.S_IFREG|mode,read(p))
    for name in 'tmp proc sys dev run var etc bin sbin root usr usr/bin usr/sbin opt'.split():
        entry(name,stat.S_IFDIR|0o755)
    for path,nums in {'console':(5,1),'null':(1,3),'urandom':(1,9)}.items():
        entry("dev/"+path,stat.S_IFCHR|0o600,b'',*nums)
    entry('etc/passwd',stat.S_IFREG|0o644,passwd)
    entry('etc/group',stat.S_IFREG|0o644,group)
    entry('etc/resolv.conf',stat.S_IFREG|0o644,b'nameserver 127.0.0.1\n')
    entry('etc/hosts',stat.S_IFREG|0o644,b'127.0.0.1 localhost dsllm36\n')
    regular('init',src/'vm/init')
    regular('bin/busybox',busybox)
    tools={'bin/'+name:u('bin/'+name) for name in ('docker','containerd','containerd-shim-runc-v2','tini')}
    tools.update({'bin/'+name:u('sbin/'+name) for name in ('dockerd','runc','docker-proxy')})
    plugin='libexec/docker/cli-plugins/docker-compose'
    tools['usr/'+plugin]=u(plugin)
    for exe in list(tools.values()):libs(tools,exe)
    for name,p in sorted(tools.items()):regular(name,p)
    regular('php36.tar',output/'php36.tar',0o644)
    for p in scripts:
        if p.parent!=src/'vm':
            regular('opt/'+str(p.relative_to(stage.parent)),p,0o644)
    manifest=stage/'plesk/SHA256SUMS.txt'
    regular('opt/dsllm/plesk/SHA256SUMS.txt',manifest,0o644)
    print('Manifest SHA256',hashlib.sha256(read(manifest)).hexdigest())
    for line in manifest.read_text().splitlines():
        digest,name=line.split("  ",1)
        p=stage/'plesk'/name
        if not re.fullmatch(r'[\w./-]+',name) or '..' in name or name.startswith(('/','var/')) or name in ('config/local.php','.env') or p.resolve()!=p or hashlib.sha256(read(p)).hexdigest()!=digest:raise ValueError(name)
        regular('opt/dsllm/plesk/'+name,p,0o755 if name.startswith('sorust/component/_bin/') else 0o644)
    entry('TRAILER!!!',0)
print('Guest bytes',root.stat().st_size)
