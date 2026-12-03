import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
const sb = createClient('https://vymyepzpdpnubdictoae.supabase.co', 'sb_publishable_zOIb3O7Ju8-i_42jols4Aw_F6A3AXsb', { auth: { storageKey: 'sb-worker' } });
import { registerSW, enablePush, disablePush, pushState, syncPush } from '../push.js';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const app = $('#app');
const toast = m => { const e = $('#toast'); e.textContent = m; e.classList.add('show'); setTimeout(() => e.classList.remove('show'), 2600); };
const EGP = 'ج.م';
const ST = { searching:'بحث', accepted:'تم القبول', on_the_way:'في الطريق', arrived:'وصلت', in_progress:'الخدمة شغالة', completed:'تمت الخدمة', cancelled:'ملغي', no_provider:'مفيش مقدم خدمة' };
const NEXT = { accepted:['on_the_way','🚗 أنا في الطريق'], on_the_way:['arrived','📍 وصلت'], arrived:['in_progress','💉 بدأت الخدمة'], in_progress:['completed','✅ تمت الخدمة'] };
const WROLES = ['nurse','doctor','lab','pharmacy'];
let session = null, me = null, tab = 'home', online = false, pos = null, geo = { state:'idle' }, watchId = null, lastSent = 0;
let active = null, offer = null, map = null, mk = {}, timers = [], chan = null, ringer = null, audioCtx = null, lastRated = null;
let notifState = 'off';

// ---------- helpers ----------
function buzz(p){ try { navigator.vibrate && navigator.vibrate(p); } catch(e){} }
function unlockAudio(){
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const b = audioCtx.createBuffer(1, 1, 22050), src = audioCtx.createBufferSource();
    src.buffer = b; src.connect(audioCtx.destination); src.start(0);
  } catch(e){}
}
['pointerdown','touchstart','keydown','click'].forEach(ev => document.addEventListener(ev, unlockAudio, { passive: true }));
function ring(on){
  if (!on) { if (ringer) { clearInterval(ringer); ringer = null; } return; }
  if (ringer) return;
  const beep = () => {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      [0, .35, .7].forEach(d => { const o = audioCtx.createOscillator(), g = audioCtx.createGain(); o.type = 'sine'; o.frequency.value = d ? 620 : 480; o.connect(g); g.connect(audioCtx.destination); g.gain.setValueAtTime(.35, audioCtx.currentTime + d); g.gain.exponentialRampToValueAtTime(.001, audioCtx.currentTime + d + .28); o.start(audioCtx.currentTime + d); o.stop(audioCtx.currentTime + d + .3); });
    } catch(e){}
    buzz([400, 180, 400, 180, 400]);
  };
  beep(); ringer = setInterval(beep, 1600);
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  unlockAudio();
  if (offer && !ringer) { ring(true); updateCountdown(); }
});
function clearTimers(){ timers.forEach(clearInterval); timers = []; }
function distKm(a, b){ const R = 6371, dLat = (b.lat-a.lat)*Math.PI/180, dLng = (b.lng-a.lng)*Math.PI/180; const x = Math.sin(dLat/2)**2 + Math.cos(a.lat*Math.PI/180)*Math.cos(b.lat*Math.PI/180)*Math.sin(dLng/2)**2; return 2*R*Math.asin(Math.sqrt(x)); }

// ---------- auth ----------
function viewLogin(msg){
  ring(false);
  app.innerHTML = `<div class="page"><div class="brand">ميدآب · مقدمي الخدمة</div><h1>تسجيل الدخول 🩺</h1>
  <div class="g" style="margin-bottom:12px">تطبيق الممرضين والدكاترة والمعامل والصيدليات. الحسابات بتتفعّل من الأدمن.</div>
  ${msg ? `<div class="banner">${esc(msg)}</div>` : ''}
  <form id="f"><input class="in" id="em" type="email" placeholder="الإيميل" required><input class="in" id="pw" type="password" placeholder="كلمة المرور" required><button class="btn">تسجيل الدخول</button></form></div>`;
  $('#f').onsubmit = async e => { e.preventDefault(); const { error } = await sb.auth.signInWithPassword({ email:$('#em').value.trim(), password:$('#pw').value }); if (error) toast('الإيميل أو كلمة المرور غلط'); };
}
async function loadMe(){
  const { data } = await sb.from('profiles').select('*').eq('id', session.user.id).single();
  me = data;
}
async function boot(){
  registerSW();
  const { data } = await sb.auth.getSession(); session = data.session;
  sb.auth.onAuthStateChange((ev, s) => { const had = !!session; session = s; if (!!s !== had) start(); });
  start();
}
async function start(){
  clearTimers(); ring(false); if (chan) { sb.removeChannel(chan); chan = null; }
  if (!session) return viewLogin();
  await loadMe();
  if (me && WROLES.includes(me.role) && me.active === false) { await sb.auth.signOut({ scope: 'local' }); return viewLogin('الحساب ده متوقف. كلم الأدمن.'); }
  if (!me || !WROLES.includes(me.role)) { await sb.auth.signOut({ scope: 'local' }); return viewLogin('الحساب ده مش حساب مقدم خدمة. اتأكد مع الأدمن.'); }
  notifState = await syncPush(sb, me.id);
  const { data: pl } = await sb.from('provider_locations').select('available').eq('provider_id', me.id).maybeSingle();
  online = false;
  if (pl && pl.available) { await sb.from('provider_locations').update({ available:false }).eq('provider_id', me.id); }
  chan = sb.channel('w-' + me.id).on('postgres_changes', { event:'*', schema:'public', table:'orders' }, () => refresh()).subscribe();
  timers.push(setInterval(refresh, 7000));
  timers.push(setInterval(() => { syncGeo(); if (online) pushLoc(false); }, 3000));
  await refresh(true);
}

// ---------- location ----------
// Real GPS only. The watch runs only while the worker is available or has a live order.
const needGeo = () => !!me && (online || !!active);
async function pushLoc(force){
  if (!me) return;
  const every = active ? 10000 : 60000;
  if (!force && Date.now() - lastSent < every) return;
  lastSent = Date.now();
  const row = { provider_id:me.id, available:online, updated_at:new Date().toISOString() };
  // watchPosition only fires on movement: while the watch is healthy the last fix is still the current position
  if (pos && watchId != null && geo.state === 'ok') { row.lat = pos.lat; row.lng = pos.lng; row.loc_at = new Date().toISOString(); }
  await sb.from('provider_locations').upsert(row);
}
function geoOk(p){
  pos = { lat:p.coords.latitude, lng:p.coords.longitude, acc:Math.round(p.coords.accuracy || 0), t:Date.now() };
  const first = geo.state !== 'ok'; geo = { state:'ok' };
  if (first) updateGeoUi();
  if (mk.me) mk.me.setLatLng([pos.lat, pos.lng]);
  pushLoc(first);
  updateGeoUi(true);
}
function geoErr(e){
  if (e && e.code === 1) { geo = { state:'denied' }; stopGeo(); }
  else if (e && e.code === 2) geo = { state:'unavailable' };
  else geo = { state: pos ? 'ok' : 'unavailable' };
  updateGeoUi();
  if (!active && online && geo.state === 'denied') { online = false; pushLoc(true); refresh(true); }
}
function startGeo(){
  if (watchId != null) return;
  if (!navigator.geolocation) { geo = { state:'unsupported' }; updateGeoUi(); return; }
  geo = { state:'asking' };
  watchId = navigator.geolocation.watchPosition(geoOk, geoErr, { enableHighAccuracy:true, maximumAge:5000, timeout:30000 });
  updateGeoUi();
}
function stopGeo(){
  if (watchId != null) { navigator.geolocation.clearWatch(watchId); watchId = null; }
}
function syncGeo(){
  if (needGeo()) { if (watchId == null && geo.state !== 'denied' && geo.state !== 'unsupported') startGeo(); }
  else if (watchId != null) { stopGeo(); pos = null; geo = { state:'idle' }; updateGeoUi(); }
}
document.addEventListener('click', e => { if (e.target && e.target.id === 'geoRetry') { stopGeo(); geo = { state:'idle' }; startGeo(); } });
function geoHtml(){
  const st = geo.state;
  if (st === 'ok' && pos) return '<div class="g center">📡 موقعك الحقيقي (GPS) بيتبعت للمريض لحظيًا · دقة ' + (pos.acc || '?') + ' م</div>';
  if (st === 'asking') return '<div class="warn">📍 وافق على إذن الموقع عشان نحدد مكانك. من غيره مش هتستقبل طلبات.</div>';
  if (st === 'denied') return '<div class="warn">📍 إذن الموقع مرفوض. من غير موقعك مش هينفع تستقبل طلبات ولا المريض يشوفك. على آيفون: إعدادات ← Safari ← الموقع (أو إعدادات ← الخصوصية ← خدمات الموقع ← Safari)، اختار "اسأل" أو "السماح"، وبعدين اضغط إعادة المحاولة.</div><button class="btn" id="geoRetry" style="height:40px;margin-top:8px">إعادة المحاولة</button>';
  if (st === 'unsupported') return '<div class="warn">📍 المتصفح ده مش بيدعم تحديد الموقع. افتح التطبيق من Chrome أو Safari.</div>';
  if (st === 'unavailable') return '<div class="warn">📍 مش قادرين نحدد موقعك دلوقتي. افتح الـ GPS وخليك في مكان مفتوح. الطلبات متوقفة لحد ما الموقع يشتغل.</div><button class="btn" id="geoRetry" style="height:40px;margin-top:8px">إعادة المحاولة</button>';
  return '<div class="g center">📍 الموقع بيشتغل لما تبقى متاح أو يكون معاك طلب.</div>';
}
function updateGeoUi(){
  const el = $('#geo'); if (el) { el.innerHTML = geoHtml(); }
  if (map && pos && !mk.me && window.L) { mk.me = L.circleMarker([pos.lat, pos.lng], { radius:9, color:'#fff', weight:3, fillColor:'#0f9d8a', fillOpacity:1 }).addTo(map); if (active) map.fitBounds([[active.lat || 30.0444, active.lng || 31.2357], [pos.lat, pos.lng]], { padding:[30,30], maxZoom:15 }); }
}

// ---------- data refresh ----------
async function refresh(first){
  if (!me) return;
  if (online) await sb.rpc('advance_dispatch');
  const uid = me.id;
  const [a, o] = await Promise.all([
    sb.from('orders').select('*, services(name_ar,price)').eq('provider_id', uid).in('status', ['accepted','on_the_way','arrived','in_progress']).order('created_at', { ascending:false }).limit(1),
    sb.from('orders').select('*, services(name_ar,price)').eq('offered_to', uid).eq('status', 'searching').gt('offer_expires_at', new Date().toISOString()).limit(1)
  ]);
  const prevActive = active && active.id, prevOffer = offer && offer.id;
  active = (a.data && a.data[0]) || null;
  offer = (o.data && o.data[0]) || null;
  if (active) { const { data } = await sb.rpc('order_patient', { p_order: active.id }); active.patient = data && data[0]; }
  if (!active && prevActive) { const { data: d } = await sb.from('orders').select('id,status').eq('id', prevActive).single(); if (d && d.status === 'completed' && lastRated !== d.id) return viewRate(d.id); }
  if (offer && !active) { if (prevOffer !== offer.id || first || !$('#offer')) return viewOffer(); updateCountdown(); return; }
  ring(false);
  syncGeo();
  if (tab === 'home') return viewHome(prevActive !== (active && active.id) || first || !$('.page'));
  if (tab === 'wallet') return viewWallet();
  if (tab === 'ratings') return viewRatings();
}

// ---------- screens ----------
const nav = () => `<div class="tab"><button class="${tab==='ratings'?'on':''}" onclick="W.tab('ratings')">⭐ تقييماتي</button><button class="${tab==='wallet'?'on':''}" onclick="W.tab('wallet')">💰 المحفظة</button><button class="${tab==='home'?'on':''}" onclick="W.tab('home')">🏠 الطلبات</button></div>`;

function viewHome(full){
  if (map) { map.remove(); map = null; mk = {}; }
  const head = `<div style="display:flex;justify-content:space-between;align-items:center"><div><div class="g">أهلاً</div><h1 style="margin:0;font-size:20px">${esc(me.full_name)}</h1></div><button class="btn ${online?'':'sec'}" id="tg" style="width:auto;padding:0 18px;height:44px;font-size:14px">${online?'🟢 متاح':'⚪ مش متاح'}</button></div>`;
  let body = '';
  if (notifState === 'denied') body += `<div class="warn" style="margin-top:12px">🔕 الإشعارات مرفوضة من المتصفح. فعّلها من إعدادات الموقع (أيقونة القفل جنب العنوان) عشان يوصلك الطلب وانت قافل التطبيق.</div>`;
  else if (notifState === 'unsupported') body += `<div class="warn" style="margin-top:12px">🔕 المتصفح ده مش بيدعم إشعارات الخلفية. على آيفون: ثبّت التطبيق على الشاشة الرئيسية الأول (iOS 16.4 أو أحدث).</div>`;
  else if (notifState !== 'on') body += `<div class="warn" style="margin-top:12px">🔕 الإشعارات مقفولة — الطلب مش هيرن وانت قافل التطبيق.</div><button class="btn" id="np" style="margin:0 0 12px;height:44px">فعّل الإشعارات 🔔</button>`;
  if (active) {
    const p = active.patient || {};
    const nx = NEXT[active.status];
    body += `<div class="card" style="margin-top:14px"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:16px">${esc(active.services.name_ar)}</b><span class="pill">${ST[active.status]}</span></div>
    <div class="kv"><span class="g">المريض</span><b>${esc(p.full_name || '...')}</b></div>
    <div class="kv"><span class="g">⭐ تقييم المريض</span><b>${p.avg_stars ?? '-'} (${p.n ?? 0})</b></div>
    <div class="kv"><span class="g">العنوان</span><b>${esc(active.address_text)}</b></div>
    <div class="kv"><span class="g">الدفع</span><b>${active.pay_method==='cash'?'كاش (حصّل '+active.total+' '+EGP+')':'تحويل (اتدفع)'}</b></div>
    <div class="kv" style="border:0"><span class="g">الإجمالي</span><b>${active.total} ${EGP}</b></div></div>
    <div class="mapbox" id="m" style="margin-top:12px"></div>
    <div id="geo" style="margin-bottom:8px">${geoHtml()}</div>
    ${nx ? `<button class="btn" id="nx">${nx[1]}</button>` : ''}`;
  } else {
    body += `<div class="empty"><span class="em">${online?'📡':'😴'}</span><b>${online?'مستني طلبات...':'انت مش متاح دلوقتي'}</b><div class="g" style="margin-top:6px">${online?'أول ما يجي طلب قريب منك هيرن زي المكالمة 🔔':'دوس "مش متاح" علشان تبقى متاح وتستقبل طلبات'}</div></div>
    ${online ? '<div class="pulse" style="margin-top:20px"></div>' : ''}
    <div id="geo" style="margin-top:14px">${geoHtml()}</div>
    <div class="banner" style="margin-top:20px">بتستقبل الطلبات لحد ما رصيد الكاش المستحق يوصل الحد المسموح. شوف المحفظة 💰</div>`;
  }
  app.innerHTML = `<div class="page">${head}${body}<button class="btn red" id="lo" style="margin-top:24px">تسجيل خروج</button></div>${nav()}`;
  $('#lo').onclick = () => sb.auth.signOut({ scope: 'local' }).then(() => location.reload());
  const npb = $('#np'); if (npb) npb.onclick = async () => { npb.disabled = true; notifState = await enablePush(sb, me.id); toast(notifState === 'on' ? 'الإشعارات شغالة 🔔 هيوصلك الطلب وانت قافل التطبيق' : notifState === 'denied' ? 'الإشعارات اترفضت من المتصفح. فعّلها من إعدادات الموقع' : 'المتصفح مش بيدعم الإشعارات'); viewHome(true); };
  $('#tg').onclick = async () => {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); try { audioCtx.resume(); } catch(e){}
    online = !online; if (online) { if (geo.state === 'denied' || geo.state === 'unavailable') geo = { state:'idle' }; startGeo(); } await pushLoc(true); syncGeo(); if (online) await sb.rpc('advance_dispatch'); toast(online ? 'بقيت متاح 🟢' : 'بقيت مش متاح'); refresh(true);
  };
  if (active) {
    const nb = $('#nx'); if (nb) nb.onclick = async () => { nb.disabled = true; const { error } = await sb.rpc('set_order_status', { p_order:active.id, p_status:NEXT[active.status][0] }); if (error) toast(error.message); buzz(20); await pushLoc(true); refresh(true); };
    drawMap();
  }
}
function drawMap(){
  if (!window.L || !$('#m')) return;
  const tgt = [active.lat || 30.0444, active.lng || 31.2357];
  map = L.map('m', { zoomControl:false }).setView(tgt, 14);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution:'© OpenStreetMap', maxZoom:19 }).addTo(map);
  L.marker(tgt).addTo(map);
  if (pos) { mk.me = L.circleMarker([pos.lat, pos.lng], { radius:9, color:'#fff', weight:3, fillColor:'#0f9d8a', fillOpacity:1 }).addTo(map); map.fitBounds([tgt, [pos.lat, pos.lng]], { padding:[30,30], maxZoom:15 }); }
}

function viewOffer(){
  const o = offer; if (!o) return;
  const d = pos ? distKm(pos, { lat:o.lat || 30.0444, lng:o.lng || 31.2357 }) : null;
  app.innerHTML = `<div id="offer" style="position:fixed;inset:0;background:linear-gradient(160deg,#0f9d8a,#0b6e61);color:#fff;z-index:2000;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center">
  <div class="ringing" style="font-size:64px">📞</div><div style="font-size:14px;opacity:.85;margin-top:6px">طلب جديد قريب منك</div>
  <h1 style="font-size:26px;margin:6px 0">${esc(o.services.name_ar)}</h1>
  <div style="font-size:30px;font-weight:700">${o.total} ${EGP}</div>
  <div style="margin:10px 0;opacity:.9">📍 ${esc(o.address_text)}<br>${d == null ? '' : d.toFixed(1) + ' كم تقريبًا'} · ${o.pay_method==='cash'?'كاش':'تحويل'}</div>
  <div id="cd" style="font-size:40px;font-weight:700;margin:12px 0;font-variant-numeric:tabular-nums">4:00</div>
  <div style="display:flex;gap:12px;width:100%;max-width:360px"><button class="btn" id="dc" style="background:#c0392b">رفض</button><button class="btn" id="ac" style="background:#fff;color:#0b6e61">قبول ✅</button></div>
  <div id="tr" style="display:none;margin-top:14px;font-size:14px;background:rgba(255,255,255,.18);padding:10px 14px;border-radius:12px">🔊 الصوت متقفل من المتصفح — اضغط في أي حتة لتشغيل الرنين</div></div>`;
  unlockAudio(); ring(true); updateCountdown();
  setTimeout(() => { const tr = $('#tr'); if (tr && audioCtx && audioCtx.state !== 'running') tr.style.display = 'block'; }, 700);
  $('#ac').onclick = async () => { ring(false); const { error } = await sb.rpc('accept_order', { p_order:o.id }); if (error) toast('الطلب خلص أو اتحوّل لغيرك'); else { toast('تم قبول الطلب ✅'); tab = 'home'; } offer = null; refresh(true); };
  $('#dc').onclick = async () => { ring(false); await sb.rpc('decline_order', { p_order:o.id }); offer = null; toast('رفضت الطلب'); refresh(true); };
}
function updateCountdown(){
  const cd = $('#cd'); if (!cd || !offer) return;
  const left = Math.max(0, new Date(offer.offer_expires_at).getTime() - Date.now());
  cd.textContent = `${Math.floor(left/60000)}:${String(Math.floor(left%60000/1000)).padStart(2,'0')}`;
  if (left <= 0) { offer = null; ring(false); refresh(true); }
}
setInterval(updateCountdown, 1000);

function viewRate(oid){
  ring(false); lastRated = oid; let stars = 0;
  app.innerHTML = `<div class="page center"><div style="font-size:60px;margin-top:40px">🎉</div><h1>تمت الخدمة</h1><div class="g">قيّم المريض (اختياري)</div>
  <div class="stars" id="st" style="margin:20px 0">${[1,2,3,4,5].map(i => `<span data-i="${i}">★</span>`).join('')}</div>
  <button class="btn" id="sd">إرسال التقييم</button><button class="btn sec" id="sk" style="margin-top:10px">تخطّي</button></div>${nav()}`;
  document.querySelectorAll('#st span').forEach(s => s.onclick = () => { stars = +s.dataset.i; document.querySelectorAll('#st span').forEach(x => x.classList.toggle('on', +x.dataset.i <= stars)); buzz(10); });
  $('#sk').onclick = () => { tab = 'home'; refresh(true); };
  $('#sd').onclick = async () => { if (!stars) return toast('اختار عدد النجوم'); const { error } = await sb.rpc('rate_order', { p_order:oid, p_stars:stars, p_comment:null }); toast(error ? error.message : 'شكرًا ⭐'); tab = 'home'; refresh(true); };
}

async function viewWallet(){
  const [{ data: ent }, { data: st }, { data: stl }] = await Promise.all([
    sb.from('wallet_entries').select('*').eq('provider_id', me.id).order('at', { ascending:false }).limit(30),
    sb.from('app_settings').select('key,value').in('key', ['commission_pct','settle_threshold']),
    sb.from('settlements').select('*').eq('provider_id', me.id).order('created_at', { ascending:false }).limit(5)
  ]);
  const pend = (stl || []).find(x => x.status === 'pending');
  const cfg = Object.fromEntries((st || []).map(r => [r.key, Number(r.value)]));
  const bal = (ent || []).reduce((s, e) => s + Number(e.amount), 0);
  const thr = cfg.settle_threshold || 500, pct = cfg.commission_pct || 20;
  const w = Math.max(0, Math.min(100, bal / thr * 100));
  app.innerHTML = `<div class="page"><h1>💰 المحفظة</h1>
  <div class="card"><div class="g">${bal >= 0 ? 'مستحق للمنصة (عمولة كاش)' : 'مستحق ليك عند المنصة'}</div><div style="font-size:34px;font-weight:700;color:${bal>=thr?'#c0392b':'#0f9d8a'}">${Math.abs(bal)} ${EGP}</div>
  <div style="height:8px;border-radius:4px;background:#dfe7e8;margin:10px 0"><div style="height:8px;border-radius:4px;width:${w}%;background:${bal>=thr?'#c0392b':'#0f9d8a'};transition:width .6s"></div></div>
  <div class="g">حد التسوية: ${thr} ${EGP} · العمولة: ${pct}% من كل طلب</div></div>
  ${bal >= thr ? `<div class="warn">وصلت الحد. مش هتستقبل طلبات جديدة لحد ما تسوّي المبلغ مع الأدمن.</div>` : `<div class="banner" style="margin-top:12px">في الطلبات الكاش بتحصّل الفلوس من المريض وبتدين للمنصة بالعمولة. في طلبات التحويل المنصة بتحوّلك نصيبك.</div>`}
  <button class="btn" id="sl" style="margin:12px 0" ${pend || bal<=0 ? 'disabled' : ''}>${pend ? 'طلب التسوية قيد المراجعة ⏳' : 'اطلب تسوية'}</button><div class="g" style="margin-bottom:8px">محاكاة: التسوية يدوي مع الأدمن. رفع صورة التحويل متوقف في النسخة التجريبية ومفيش تحويل حقيقي.</div>${(stl||[]).map(x=>`<div class="kv"><span>طلب تسوية <div class="g">${new Date(x.created_at).toLocaleString('ar-EG')}</div></span><b>${x.amount} ${EGP} · ${x.status==='pending'?'قيد المراجعة':x.status==='paid'?'تمت ✅':'مرفوض'}</b></div>`).join('')}
  <h2>آخر الحركات</h2>${(ent && ent.length) ? ent.map(e => `<div class="kv"><span>${({cash_commission:'عمولة طلب كاش',online_earning:'ربح طلب تحويل',penalty:'غرامة ⛔',penalty_removed:'إزالة غرامة ✅',adjustment:'تعديل رصيد'})[e.kind]||'تسوية'}${e.note?`<div class="g">${esc(e.note)}</div>`:''}<div class="g">${new Date(e.at).toLocaleString('ar-EG')}</div></span><b style="color:${e.amount>0?'#c0392b':'#0f9d8a'}">${e.amount>0?'+':''}${e.amount} ${EGP}</b></div>`).join('') : '<div class="empty"><span class="em">🪙</span><b>مفيش حركات لسه</b></div>'}</div>${nav()}`;
  $('#sl').onclick = async () => { const { error } = await sb.rpc('request_settlement'); if (error) return toast(error.message); toast('اتبعت طلب التسوية للأدمن'); viewWallet(); };
}

async function viewRatings(){
  const [{ data: r }, { data: s }] = await Promise.all([ sb.from('ratings').select('stars,comment,created_at').eq('ratee_id', me.id).order('created_at', { ascending:false }).limit(30), sb.rpc('user_rating', { uid: me.id }) ]);
  const a = s && s[0];
  app.innerHTML = `<div class="page"><h1>⭐ تقييماتي</h1><div class="card center"><div style="font-size:44px;font-weight:700;color:#f5b301">${a && a.avg_stars ? a.avg_stars : '-'}</div><div class="g">من ${a ? a.n : 0} تقييم</div></div>
  <h2>آخر التقييمات</h2>${(r && r.length) ? r.map(x => `<div class="kv"><span>${'★'.repeat(x.stars)}<span style="color:#dfe3e4">${'★'.repeat(5-x.stars)}</span><div class="g">${esc(x.comment || '')}</div></span><span class="g">${new Date(x.created_at).toLocaleDateString('ar-EG')}</span></div>`).join('') : '<div class="empty"><span class="em">🌟</span><b>مفيش تقييمات لسه</b><div class="g" style="margin-top:6px">بعد أول طلب المريض هيقيّمك</div></div>'}</div>${nav()}`;
}

window.W = { tab: t => { tab = t; refresh(true); } };
boot();
