/**
 * Registro do Service Worker para PWA
 */
export function registerServiceWorker() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return;
  }

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((registration) => {
        console.log('[SW] Registrado:', registration.scope);
      })
      .catch((error) => {
        console.error('[SW] Erro:', error);
      });
  });
}
