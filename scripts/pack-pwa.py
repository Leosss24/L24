"""Make a separate root-hosted, static PWA archive from the web build."""
import hashlib
import json
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

base = Path(__file__).resolve().parents[1]
dist = base / 'dist'
assets = {}
for pattern in ('icon.png', 'favicon.ico', '_expo/static/js/web/*.js', 'assets/**/*.png', 'assets/**/*.ttf'):
    for path in dist.glob(pattern):
        assets[path.relative_to(dist).as_posix()] = path.read_bytes()
html = (dist / 'index.html').read_text(encoding='utf-8')
if not any(k.startswith('_expo/') and k in html for k in assets):
    raise SystemExit('Ejecuta npm run build:web antes de empaquetar.')
assets['index.html'] = html.replace('</head>', '''
    <link rel="manifest" href="/manifest.webmanifest">
    <meta name="robots" content="noindex,nofollow">
    <script defer src="/offline.js"></script>
    </head>''').encode()
assets['manifest.webmanifest'] = json.dumps({
    'id': '/', 'name': 'Leos', 'short_name': 'Leos', 'lang': 'es',
    'start_url': '/', 'scope': '/', 'display': 'standalone',
    'theme_color': '#ffe7c7', 'background_color': '#faf9f5',
    'icons': [{'src': '/icon.png', 'sizes': '1024x1024', 'type': 'image/png'}]
}).encode()
assets['offline.js'] = (base / 'scripts' / 'offline.js').read_bytes()
worker = (base / 'scripts' / 'worker.js').read_bytes()
paths = ['/' if name == 'index.html' else '/' + name for name in assets]
version = hashlib.sha256(worker + b''.join(assets.values())).hexdigest()[:16]
assets['sw.js'] = ('const version = "leos-web-' + version + '";\nconst paths = ' + json.dumps(paths) + ';\n').encode() + worker
assets['_headers'] = b'''/*
  X-Robots-Tag: noindex, nofollow
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: no-referrer
/sw.js
  Cache-Control: no-cache
/offline.js
  Cache-Control: no-cache
/manifest.webmanifest
  Content-Type: application/manifest+json
'''
with ZipFile(base / 'Leos-PWA.zip', 'w', ZIP_DEFLATED) as archive:
    for name, data in assets.items():
        archive.writestr(name, data)
print('Leos-PWA.zip', version, len(assets), 'archivos')
