const http = require('node:http');
const os = require('node:os');
const fs = require('node:fs');
const path = require('node:path');
const QRCode = require('qrcode');

const base = path.join(__dirname, '..');
const root = path.join(base, 'dist');
const port = 8765;
const local = ip => /^(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.)/.test(ip);
const interfaces = Object.entries(os.networkInterfaces())
  .flatMap(([name, list]) => list.map(info => ({ name, ...info })))
  .filter(i => i.family === 'IPv4' && !i.internal && local(i.address))
  .sort((a, b) => Number(/virtual|vpn|docker|vethernet/i.test(a.name)) - Number(/virtual|vpn|docker|vethernet/i.test(b.name)));
const ip = interfaces.find(i => i.address === process.env.LEOS_IP)?.address || interfaces[0]?.address;
if (!ip) throw Error('Conecta el PC al router y vuelve a abrir Probar Leos.cmd.');
const url = 'http://' + ip + ':' + port + '/';
const types = {
  '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css',
  '.json':'application/json', '.ico':'image/x-icon', '.png':'image/png', '.ttf':'font/ttf',
  '.jpg':'image/jpeg', '.webp':'image/webp', '.woff2':'font/woff2', '.otf':'font/otf'
};
if (!fs.existsSync(path.join(root, 'index.html'))) throw Error('Falta la versión web. Ejecuta npm run build:web.');
// Only serve generated assets, never the project directory or an API for notes.
const files = new Map();
for (const name of fs.readdirSync(root, { recursive: true })) {
  if (types[path.extname(name)] && fs.statSync(path.join(root, name)).isFile())
    files.set('/' + name.split(path.sep).join('/'), path.join(root, name));
}
const server = http.createServer((req, res) => {
  const end = status => { res.writeHead(status); res.end(); };
  if (req.headers.host !== ip + ':' + port || !local(req.socket.remoteAddress || '')) return end(403);
  if (!['GET','HEAD'].includes(req.method)) return end(405);
  let name;
  try { name = decodeURIComponent(req.url.split('?')[0]); } catch { return end(400); }
  if (name === '/.leos-preview') {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    return res.end('leos-local-v1');
  }
  const file = files.get(name === '/' ? '/index.html' : name);
  if (!file || !fs.existsSync(file)) return end(404);
  res.writeHead(200, {
    'Content-Type': types[path.extname(file)], 'Content-Length': fs.statSync(file).size,
    'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY',
    'Cache-Control': file.endsWith('.html') ? 'no-store' : 'no-cache'
  });
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(file).on('error', () => res.destroy()).pipe(res);
});

async function ready() {
  const png = await QRCode.toBuffer(url, { width: 540, margin: 4, errorCorrectionLevel: 'M', color: { dark: '#102d2c' } });
  fs.writeFileSync(path.join(base, 'QR-iPhone.png'), png);
  const html = `<!doctype html><html lang="es"><meta charset="utf-8"><title>Probar Leos en el iPhone</title>
  <style>body{display:grid;min-height:96vh;place-items:center;background:#e4ede7;font:17px/1.5 system-ui;color:#162f30;text-align:center}
  main{background:white;border-radius:32px;padding:34px;max-width:430px}a{color:#12685d}h1{margin:0}img{width:min(310px,80vw)}</style>
  <main><h1>Leos en tu iPhone</h1><p>Conecta el iPhone al mismo router que el PC y escanea este código con la cámara.</p>
  <img alt="Abrir Leos en Safari" src="data:image/png;base64,${png.toString('base64')}"><br>
  <a href="${url}">${url}</a><p>Mantén el PC encendido y el servidor abierto mientras haces la prueba.</p>
  <small>Las notas se guardan por separado en cada navegador.</small></main></html>`;
  fs.writeFileSync(path.join(base, 'Abrir-Leos.html'), html);
  console.log('Leos disponible en ' + url + '\nEscanea QR-iPhone.png con la camara del iPhone.');
  if (process.argv.includes('--open')) {
    require('node:child_process').spawn('explorer.exe', [path.join(base, 'Abrir-Leos.html')], { windowsHide: true });
  }
}
server.on('error', async error => {
  if (error.code === 'EADDRINUSE') {
    const running = await fetch(url + '.leos-preview').then(r => r.text()).catch(() => '');
    if (running === 'leos-local-v1') return ready();
  }
  console.error(error.message);
  process.exitCode = 1;
});
server.listen(port, ip, () => {
  const stop = path.join(base, '.stop-leos');
  if (fs.existsSync(stop)) fs.unlinkSync(stop);
  setInterval(() => {
    if (fs.existsSync(stop)) {
      fs.unlinkSync(stop);
      server.close();
    }
  }, 750).unref();
  ready();
});
