#!/usr/bin/env python3
"""python3 website/offline.py [FOLDER]: puts the site in FOLDER (default _offline) so index.html works by double-click, with no server.
The data files and the part downloads become _off/<name>.js, which offline.js reads when the page is opened from disk."""
import base64, json, os, shutil, subprocess, sys
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(here)
out = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(root, '_offline'))
tmp = out + '.tmp'
shutil.rmtree(tmp, ignore_errors=True)
subprocess.run(['sh', os.path.join(here, 'build.sh'), tmp], check=True, stdout=subprocess.DEVNULL)
def put(path, kind, data):
    f = os.path.join(tmp, '_off', path + '.js'); os.makedirs(os.path.dirname(f), exist_ok=True)
    open(f, 'w', encoding='utf-8').write('__off(%s,%s,%s)' % (json.dumps(path), json.dumps(kind), json.dumps(data, ensure_ascii=False)))
for name in sorted(os.listdir(tmp)):
    if name.endswith('.json') or name == 'builder.html':
        put(name, 'text', open(os.path.join(tmp, name), encoding='utf-8').read())
for folder in ('models', 'order'):
    for dp, _, files in os.walk(os.path.join(tmp, folder)):
        for fn in files:
            p = os.path.relpath(os.path.join(dp, fn), tmp)
            put(p, 'b64', base64.b64encode(open(os.path.join(tmp, p), 'rb').read()).decode())
shutil.rmtree(os.path.join(tmp, 'models'), ignore_errors=True)
shutil.rmtree(os.path.join(tmp, 'order'), ignore_errors=True)
for fn in ('offline.py',):
    try: os.remove(os.path.join(tmp, fn))
    except FileNotFoundError: pass
shutil.rmtree(out, ignore_errors=True); os.rename(tmp, out)
print('Built', out)
