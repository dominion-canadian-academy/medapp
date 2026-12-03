// MedApp service worker: receives Web Push when the apps are closed.
const FUNC = 'https://vymyepzpdpnubdictoae.supabase.co/functions/v1/order-push';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => { e.waitUntil(clients.claim()); });

// Lets the backend know the push actually reached this device (delivery log).
async function ack(data){
  try {
    const sub = await self.registration.pushManager.getSubscription();
    if (!sub) return;
    await fetch(FUNC, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ action: 'ack', endpoint: sub.endpoint, kind: (data && data.kind) || 'unknown', order: (data && data.order) || null })
    });
  } catch(e){}
}

self.addEventListener('push', e => {
  let data = {};
  try { data = e.data ? e.data.json() : {}; } catch(err){ data = {}; }
  self.__lastPush = { data, at: Date.now() };
  e.waitUntil((async () => {
    await ack(data);
    // App open and visible: the app itself already alerts (realtime + ringer). No duplicate.
    const wins = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    const visible = wins.some(w => w.visibilityState === 'visible');
    if (visible) {
      wins.forEach(w => { try { w.postMessage({ type: 'push', data }); } catch(err){} });
      return;
    }
    const isOffer = data.kind === 'offer';
    self.__lastShown = { title: data.title || 'ميدآب', body: data.body || '', kind: data.kind || '', at: Date.now() };
    await self.registration.showNotification(data.title || 'ميدآب', {
      body: data.body || '',
      icon: '/medapp/icon-192.png',
      badge: '/medapp/icon-192.png',
      tag: (data.kind || 'msg') + '-' + (data.order || 'x'),
      renotify: true,
      requireInteraction: isOffer,
      vibrate: isOffer ? [500, 200, 500, 200, 500, 200, 500] : [250, 120, 250],
      data: { url: data.url || '/medapp/' }
    });
  })());
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '/medapp/';
  e.waitUntil((async () => {
    const wins = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    const w = wins.find(w => w.url.startsWith(self.location.origin + '/medapp/'));
    if (w) { try { await w.focus(); await w.navigate(url); return; } catch(err){} }
    await clients.openWindow(url);
  })());
});
