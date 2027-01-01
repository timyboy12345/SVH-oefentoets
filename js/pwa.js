import { toggle, $ } from './ui.js';

export function setupPWA() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(err => console.warn('Offline gebruik is niet beschikbaar:', err));
  }

  let installPrompt = null;
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    installPrompt = e;
    toggle('btnInstallNav', true);
  });
  $('btnInstallNav').addEventListener('click', async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt = null;
    toggle('btnInstallNav', false);
  });
  window.addEventListener('appinstalled', () => toggle('btnInstallNav', false));

  const updateOnline = () => toggle('offlineBadge', !navigator.onLine);
  window.addEventListener('online', updateOnline);
  window.addEventListener('offline', updateOnline);
  updateOnline();
}
