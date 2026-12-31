const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..', 'dist');
const file = path.join(root, 'index.html');
const head = `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <meta name="theme-color" content="#ffe7c7">
    <meta name="apple-mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-title" content="Leos">
    <link rel="apple-touch-icon" href="/icon.png">
    <style>
      html,body,#root {height:100%;height:100dvh;background:#e2e9e6;overscroll-behavior:none}
      body {-webkit-tap-highlight-color:transparent}
      textarea,input {outline:none; resize:none}
      textarea {field-sizing:content; min-width:0; max-width:100%}
      [role=button]:focus-visible {outline:2px solid #12685d;outline-offset:-2px}
    </style>`;
const html = fs.readFileSync(file, 'utf8')
  .replace(/<html[^>]*>/i, '<html lang="es">')
  .replace(/<meta[^>]*name="viewport"[^>]*>/gi, '')
  .replace(/<\/head>/i, head + '</head>');
fs.writeFileSync(file, html);
fs.copyFileSync(path.join(__dirname, '..', 'assets', 'icon.png'), path.join(root, 'icon.png'));
