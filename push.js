// Web Push helpers shared by the patient and worker apps.
export const VAPID_PUBLIC = 'BLJ5JMCqKs3BI5UVU26bKR--lI5x2c9MGLi9SKhh-HO2Qzfp7ulyrueMS0zf3J358pGJXEF6mhZNSMN7ET8UqJs';
const SW_URL = '/medapp/sw.js';
const SCOPE = '/medapp/';

function urlB64ToUint8(base64){
  const pad = '='.repeat((4 - base64.length % 4) % 4);
  const b = (base64 + pad).replace(/-/g, '+').replace(/_/g, '/');
  return Uint8Array.from(atob(b), c => c.charCodeAt(0));
}

export function pushSupported(){
  return ('serviceWorker' in navigator) && ('PushManager' in window) && ('Notification' in window);
}

export async function registerSW(){
  if (!pushSupported()) return null;
  try { return await navigator.serviceWorker.register(SW_URL, { scope: SCOPE }); } catch(e) { return null; }
}

// 'on' | 'off' | 'denied' | 'unsupported'
export async function pushState(){
  if (!pushSupported()) return 'unsupported';
  if (Notification.permission === 'denied') return 'denied';
  try {
    const reg = await navigator.serviceWorker.getRegistration(SCOPE);
    if (!reg) return 'off';
    const sub = await reg.pushManager.getSubscription();
    return sub ? 'on' : 'off';
  } catch(e) { return 'off'; }
}

async function saveSub(sb, userId, sub){
  const j = sub.toJSON();
  await sb.from('push_subscriptions').upsert({
    endpoint: j.endpoint, user_id: userId, keys: j.keys,
    user_agent: navigator.userAgent, last_seen: new Date().toISOString()
  }, { onConflict: 'endpoint' });
}

export async function enablePush(sb, userId){
  if (!pushSupported()) return 'unsupported';
  const reg = await registerSW();
  if (!reg) return 'unsupported';
  let perm = Notification.permission;
  if (perm !== 'granted') perm = await Notification.requestPermission();
  if (perm !== 'granted') return perm === 'denied' ? 'denied' : 'off';
  let sub = await reg.pushManager.getSubscription();
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlB64ToUint8(VAPID_PUBLIC) });
  await saveSub(sb, userId, sub);
  return 'on';
}

export async function disablePush(sb){
  try {
    const reg = await navigator.serviceWorker.getRegistration(SCOPE);
    const sub = reg && await reg.pushManager.getSubscription();
    if (sub) {
      await sb.from('push_subscriptions').delete().eq('endpoint', sub.endpoint);
      await sub.unsubscribe();
    }
  } catch(e){}
  return 'off';
}

// Called on login: repairs drift (new endpoint, missing row, expired sub).
export async function syncPush(sb, userId){
  const st = await pushState();
  if (st !== 'on') return st;
  try {
    const reg = await navigator.serviceWorker.getRegistration(SCOPE);
    const sub = await reg.pushManager.getSubscription();
    if (sub) await saveSub(sb, userId, sub);
  } catch(e){}
  return 'on';
}
