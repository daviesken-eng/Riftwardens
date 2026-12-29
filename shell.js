// Shared by the portal and every game: home-screen install, offline copy, and updates.
// Raise VERSION with every release; installed copies compare it with the hosted one.
(() => {
  const VERSION = '3.1';
  const root = new URL('.', document.currentScript.src).href;
  let hosted = false;
  try { hosted = window.top === window.self && (location.protocol === 'https:' || location.hostname === 'localhost'); } catch {}

  let updateReady = null, lastCheck = 0;
  const Shell = window.Shell = {
    VERSION, root, hosted,
    canReload: () => true,          // a game replaces this so a run in progress is never interrupted
    applyUpdate() {
      if (!updateReady || !Shell.canReload()) return;
      try {
        if (sessionStorage.getItem('riftwardens.reloaded') === updateReady) return;   // never reload twice for one version
        sessionStorage.setItem('riftwardens.reloaded', updateReady);
      } catch { return; }
      location.reload();
    },
    async checkForUpdate(force) {
      if (!force && Date.now() - lastCheck < 60000) return;
      lastCheck = Date.now();
      try {
        const res = await fetch(root + 'shell.js', { cache: 'no-store' });
        if (!res.ok) return;
        const found = /const VERSION = '([^']+)'/.exec(await res.text());
        if (found && found[1] !== VERSION) { updateReady = found[1]; Shell.applyUpdate(); }
      } catch {}
    },
  };
  if (!hosted) return;

  const head = (rel, file) => { const l = document.createElement('link'); l.rel = rel; l.href = root + file; document.head.appendChild(l); };
  head('manifest', 'manifest.webmanifest');
  head('apple-touch-icon', 'icon-180.png');
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register(root + 'sw.js', { updateViaCache: 'none' })
      .then(reg => document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); }))
      .catch(() => {});
  }
  setTimeout(() => Shell.checkForUpdate(), 2500);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) Shell.checkForUpdate(); });
})();
