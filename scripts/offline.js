(() => {
  function show(message) {
    const banner = document.createElement('div');
    banner.setAttribute('role', 'status');
    banner.textContent = message;
    banner.style.cssText = 'position:fixed;bottom:calc(86px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:max-content;max-width:80vw;text-align:center;background:#143f3c;color:white;font:600 14px/1.5 system-ui;padding:12px 18px;border-radius:20px;z-index:100;pointer-events:none';
    document.body.appendChild(banner);
    setTimeout(() => banner.remove(), 4800);
  }

  async function prepare() {
    if (!('serviceWorker' in navigator)) {
      show('El modo sin conexión requiere un sitio HTTPS compatible.');
      return;
    }
    const first = !navigator.serviceWorker.controller;
    const registration = await navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' });
    if (!first) return;
    const installer = registration.installing;
    if (installer) {
      installer.addEventListener('statechange', () => {
        if (installer.state === 'redundant' && !registration.active) show('No se pudo guardar la app. Vuelve a abrirla con conexión.');
      });
    }
    await navigator.serviceWorker.ready;
    show('Leos ya funciona sin conexión');
  }
  prepare().catch(() => {
    if (!navigator.serviceWorker?.controller) show('Vuelve a abrir Leos con conexión para completar la instalación.');
  });
})();
