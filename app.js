import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
const sb = createClient('https://vymyepzpdpnubdictoae.supabase.co', 'sb_publishable_zOIb3O7Ju8-i_42jols4Aw_F6A3AXsb');
import { registerSW, enablePush, disablePush, pushState, syncPush } from './push.js';
const CONSENT_VERSION = 'v1';
const FEE = 50, FREE_MIN = 4;

const T = {
 ar: {
  app:'ميدآب', create:'أنشئ حسابك', login:'تسجيل الدخول', email:'الإيميل', pass:'كلمة المرور', name:'الاسم بالكامل', phone:'رقم الموبايل', dob:'تاريخ الميلاد', gender:'النوع', male:'ذكر', female:'أنثى', illnesses:'الأمراض السابقة (اختياري)',
  consent:'أوافق على مشاركة بياناتي وتاريخي المرضي مع مقدم الخدمة', cont:'متابعة', have:'عندي حساب؟', noacc:'ماعنديش حساب؟', signup:'إنشاء حساب', phoneTab:'رقم موبايل', phoneSoon:'الدخول برقم الموبايل هيتفعل قريبًا. استخدم الإيميل دلوقتي.',
  confirmMail:'بعتنالك إيميل تأكيد. افتحه وبعدين سجل دخول.', hello:'أهلًا', need:'محتاج إيه النهاردة؟', deliverTo:'التوصيل إلى', change:'تغيير',
  nurse:'ممرض للبيت', nurseS:'حقن، جروح، رعاية', doctor:'دكتور', doctorS:'زيارة أو أونلاين', lab:'تحاليل منزلية', labS:'سحب عينة في البيت', pharmacy:'أدوية', pharmacyS:'روشتة أو من القائمة',
  current:'طلبك الحالي', track:'تتبع ←', emergency:'للحالات الطارئة اتصل بالإسعاف 123', home:'الرئيسية', orders:'طلباتي', settings:'الإعدادات',
  forWho:'الطلب لمين؟', addr:'العنوان', addrPh:'اكتب العنوان بالتفصيل', pin:'حرّك الدبوس على الخريطة أو اضغط موقعي', myloc:'موقعي', notes:'ملاحظات (اختياري)', pay:'طريقة الدفع', cash:'كاش', vf:'فودافون كاش', ip:'إنستاباي',
  service:'الخدمة', price:'سعر الخدمة', feeAdded:'رسوم إلغاء سابقة', total:'الإجمالي', egp:'ج.م', confirm:'تأكيد الطلب', ph:'تحويل يدوي: حوّل الإجمالي على الرقم ده وبعدين ارفع سكرين شوت التحويل.', trNum:'رقم التحويل', proof:'سكرين شوت إثبات الدفع', proofOff:'رفع الإثبات معطّل في النسخة التجريبية',
  searching:'بنبحث عن أقرب مقدم خدمة...', searchingS:'هنبعت طلبك للأقرب. لو محدش رد هنكمل للي بعده.', accepted:'تم قبول طلبك', on_the_way:'مقدم الخدمة في الطريق ليك', arrived:'وصل', in_progress:'جاري تنفيذ الخدمة', completed:'الطلب خلص', cancelled:'الطلب اتلغى', no_provider:'مفيش مقدم خدمة متاح دلوقتي',
  cancel:'إلغاء الطلب', freeLeft:'إلغاء مجاني لمدة', feeCancel:'الإلغاء دلوقتي بـ 50 جنيه', cancelAsk:'متأكد إنك عايز تلغي؟', cancelFee:'هتتسجل عليك رسوم 50 جنيه وتتضاف على الطلب الجاي.', cancelled2:'اتلغى', feeNote:'اتسجل عليك رسوم إلغاء',
  rate:'قيّم', rateSend:'إرسال التقييم', skip:'تخطي', comment:'اكتب تعليقك (اختياري)', thanks:'شكرًا على تقييمك', rated:'تم التقييم',
  chat:'شات', msgPh:'اكتب رسالة...', mic:'اضغط للتسجيل', noOrders:'مفيش طلبات لسه', logout:'تسجيل خروج', lang:'English', profiles:'ملفات المرضى', addProfile:'إضافة مريض', self:'أنا', feeDue:'رسوم إلغاء مستحقة', save:'حفظ',
  idTitle:'صورة بطاقة الرقم القومي', idSub:'بتتخزن بشكل خاص. محدش يشوفها غير الأدمن المصرح له.', upload:'ارفع الصورة', later:'لاحقًا', uploaded:'اتحفظت', err:'حصلت مشكلة', provider:'مقدم الخدمة', orderNo:'طلب', minutes:'دقيقة', back:'→',
  fillReq:'املأ البيانات المطلوبة', consentReq:'لازم توافق على مشاركة البيانات', eta:'الحالة', callSoon:'الاتصال هيتفعل مع تطبيق الأندرويد',
  notifTitle:'الإشعارات', notifOff:'الإشعارات مقفولة', notifOn:'الإشعارات شغالة 🔔', notifEnable:'فعّل الإشعارات 🔔', notifDisable:'إيقاف الإشعارات', notifDenied:'الإشعارات مرفوضة من المتصفح. فعّلها من إعدادات الموقع (أيقونة القفل جنب العنوان).', notifUnsup:'المتصفح ده مش بيدعم إشعارات الخلفية. على آيفون: ضيف التطبيق للشاشة الرئيسية الأول (iOS 16.4 أو أحدث).', notifTrack:'فعّل الإشعارات عشان يوصلك تحديث حالة الطلب وانت قافل التطبيق'
 },
 en: {
  app:'MedApp', create:'Create your account', login:'Log in', email:'Email', pass:'Password', name:'Full name', phone:'Mobile number', dob:'Date of birth', gender:'Gender', male:'Male', female:'Female', illnesses:'Previous illnesses (optional)',
  consent:'I agree to share my data and medical history with the service provider', cont:'Continue', have:'Have an account?', noacc:'No account?', signup:'Sign up', phoneTab:'Mobile', phoneSoon:'Mobile login is coming soon. Use email for now.',
  confirmMail:'We sent you a confirmation email. Open it, then log in.', hello:'Hello', need:'What do you need today?', deliverTo:'Deliver to', change:'Change',
  nurse:'Home nurse', nurseS:'Injections, wounds, care', doctor:'Doctor', doctorS:'Visit or online', lab:'Home lab tests', labS:'Sample at home', pharmacy:'Medicines', pharmacyS:'Prescription or from the list',
  current:'Your current order', track:'Track →', emergency:'For emergencies call the ambulance on 123', home:'Home', orders:'My orders', settings:'Settings',
  forWho:'Who is it for?', addr:'Address', addrPh:'Write the full address', pin:'Move the pin on the map or tap my location', myloc:'My location', notes:'Notes (optional)', pay:'Payment method', cash:'Cash', vf:'Vodafone Cash', ip:'InstaPay',
  service:'Service', price:'Service price', feeAdded:'Earlier cancellation fee', total:'Total', egp:'EGP', confirm:'Confirm order', ph:'Manual transfer: send the total to the number below, then upload the proof screenshot.', trNum:'Transfer number', proof:'Payment proof screenshot', proofOff:'Proof upload is disabled in the demo',
  searching:'Looking for the nearest provider...', searchingS:'We send your order to the nearest one. If nobody replies we move to the next.', accepted:'Your order was accepted', on_the_way:'Your provider is on the way', arrived:'Arrived', in_progress:'Service in progress', completed:'Order completed', cancelled:'Order cancelled', no_provider:'No provider available right now',
  cancel:'Cancel order', freeLeft:'Free cancellation for', feeCancel:'Cancelling now costs 50 EGP', cancelAsk:'Are you sure you want to cancel?', cancelFee:'A 50 EGP fee will be added to your next order.', cancelled2:'Cancelled', feeNote:'Cancellation fee recorded',
  rate:'Rate', rateSend:'Send rating', skip:'Skip', comment:'Write a comment (optional)', thanks:'Thanks for your rating', rated:'Rated',
  chat:'Chat', msgPh:'Type a message...', mic:'Tap to record', noOrders:'No orders yet', logout:'Log out', lang:'عربي', profiles:'Patient profiles', addProfile:'Add patient', self:'Me', feeDue:'Cancellation fee due', save:'Save',
  idTitle:'National ID photo', idSub:'Stored privately. Only an authorised admin can open it.', upload:'Upload photo', later:'Later', uploaded:'Saved', err:'Something went wrong', provider:'Provider', orderNo:'Order', minutes:'min', back:'←',
  fillReq:'Fill the required fields', consentReq:'You must agree to share your data', eta:'Status', callSoon:'Calling will arrive with the Android app',
  notifTitle:'Notifications', notifOff:'Notifications are off', notifOn:'Notifications on 🔔', notifEnable:'Enable notifications 🔔', notifDisable:'Turn off notifications', notifDenied:'Notifications are blocked by the browser. Enable them in the site settings (lock icon next to the address).', notifUnsup:'This browser does not support background notifications. On iPhone: add the app to your Home Screen first (iOS 16.4+).', notifTrack:'Enable notifications to get order status updates while the app is closed'
 }
};
let lang = localStorage.getItem('lang') || 'ar';
const t = k => (T[lang][k] ?? k);
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const app = $('#app');
function setLang(l){ lang=l; localStorage.setItem('lang',l); document.documentElement.lang=l; document.documentElement.dir=l==='ar'?'rtl':'ltr'; document.title=t('app'); }
setLang(lang);
function toast(m){ const e=$('#toast'); e.textContent=m; e.classList.add('show'); setTimeout(()=>e.classList.remove('show'),2600); }
const ICON = {
 nurse:'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/><rect x="3" y="3" width="18" height="18" rx="5"/></svg>',
 doctor:'<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-4 3-6 7-6s7 2 7 6"/></svg>',
 lab:'<svg viewBox="0 0 24 24"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/></svg>',
 pharmacy:'<svg viewBox="0 0 24 24"><rect x="3" y="9" width="18" height="7" rx="3.5" transform="rotate(-35 12 12)"/><path d="M9 9l6 6"/></svg>'
};
const BG = {nurse:'#e6f5f2',doctor:'#e8f0fb',lab:'#fdf0e4',pharmacy:'#f4e9f8'};

let session = null, me = null, state = { service:null, order:null, subs:[] };
let notifState = 'off';
const clearSubs = () => { state.subs.forEach(s => sb.removeChannel(s)); state.subs = []; if (state.timer) { clearInterval(state.timer); state.timer = null; } if (state.map) { state.map.remove(); state.map = null; } };

// ---------- routing ----------
window.addEventListener('hashchange', route);
const go = h => { location.hash = h; };
async function route(){
  clearSubs();
  const h = location.hash.slice(1) || 'home';
  const [name, arg] = h.split('/');
  if (!session) return viewAuth(name === 'signup' ? 'signup' : 'login');
  if (!me) { await loadMe(); syncPush(sb, session.user.id).then(st => { notifState = st; }); }
  if (!me.consented) return viewOnboard();
  ({ home:viewHome, services:viewServices, order:viewOrder, track:viewTrack, orders:viewOrders, rate:viewRate, chat:viewChat, settings:viewSettings, patients:viewPatients }[name] || viewHome)(arg);
}
async function loadMe(){
  const uid = session.user.id;
  const [p, c, pp] = await Promise.all([
    sb.from('profiles').select('*').eq('id', uid).single(),
    sb.from('consents').select('id').eq('user_id', uid).is('withdrawn_at', null).limit(1),
    sb.from('patient_profiles').select('*').eq('owner_id', uid).order('created_at')
  ]);
  me = { ...(p.data||{}), consented: !!(c.data && c.data.length), patients: pp.data || [] };
  if (me.lang && !localStorage.getItem('lang')) setLang(me.lang);
}
sb.auth.onAuthStateChange((ev, s) => { const had = !!session; session = s; if (ev === 'SIGNED_OUT') { me = null; } if (!!s !== had || ev === 'SIGNED_IN') { me = null; route(); } });
(async () => { registerSW(); const { data } = await sb.auth.getSession(); session = data.session; route(); })();

const nav = on => `<div class="tab"><button class="${on==='settings'?'on':''}" onclick="go('settings')">${t('settings')}</button><button class="${on==='orders'?'on':''}" onclick="go('orders')">${t('orders')}</button><button class="${on==='home'?'on':''}" onclick="go('home')">${t('home')}</button></div>`;
window.go = go;

// ---------- auth ----------
function viewAuth(mode){
  const su = mode === 'signup';
  app.innerHTML = `<div class="page"><div class="brand">${t('app')}</div><h1>${su?t('create'):t('login')}</h1>
  <div class="g" style="margin-bottom:10px">${su?'':''}</div>
  <div class="tabs2"><button class="on" id="te">${t('email')}</button><button id="tp">${t('phoneTab')}</button></div>
  <div id="phoneNote" class="banner" style="display:none">${t('phoneSoon')}</div>
  <form id="f">
   ${su?`<input class="in" name="name" placeholder="${t('name')}" required>
   <input class="in" name="phone" type="tel" placeholder="${t('phone')}" required>`:''}
   <input class="in" name="email" type="email" placeholder="${t('email')}" required autocomplete="email">
   <input class="in" name="pass" type="password" minlength="6" placeholder="${t('pass')}" required autocomplete="${su?'new-password':'current-password'}">
   ${su?`<div style="display:flex;gap:10px"><div style="flex:1"><div class="g">${t('dob')}</div><input class="in" name="dob" type="date" required></div>
   <div style="flex:1"><div class="g">${t('gender')}</div><select class="in" name="gender"><option value="male">${t('male')}</option><option value="female">${t('female')}</option></select></div></div>
   <input class="in" name="ill" placeholder="${t('illnesses')}">
   <label class="chk"><input type="checkbox" name="consent"><span>${t('consent')}</span></label>`:''}
   <button class="btn" id="go">${su?t('signup'):t('login')}</button>
  </form>
  <div class="g center" style="margin-top:14px">${su?t('have'):t('noacc')} <a href="#${su?'login':'signup'}" style="color:#0f9d8a;font-weight:600">${su?t('login'):t('signup')}</a> &nbsp;·&nbsp; <a href="#" id="lg" style="color:#6b7b7e">${t('lang')}</a></div></div>`;
  $('#tp').onclick = () => { $('#phoneNote').style.display = 'block'; };
  $('#lg').onclick = e => { e.preventDefault(); setLang(lang==='ar'?'en':'ar'); viewAuth(mode); };
  $('#f').onsubmit = async e => {
    e.preventDefault(); const f = new FormData(e.target); $('#go').disabled = true;
    try {
      if (su) {
        if (!f.get('consent')) { toast(t('consentReq')); return; }
        const { data, error } = await sb.auth.signUp({ email: f.get('email'), password: f.get('pass'), options: { data: { full_name: f.get('name'), phone: f.get('phone'), birth_date: f.get('dob'), gender: f.get('gender'), previous_illnesses: f.get('ill'), consent_version: CONSENT_VERSION } } });
        if (error) throw error;
        if (!data.session) { toast(t('confirmMail')); app.querySelector('h1').insertAdjacentHTML('afterend', `<div class="banner">${t('confirmMail')}</div>`); }
      } else {
        const { error } = await sb.auth.signInWithPassword({ email: f.get('email'), password: f.get('pass') });
        if (error) throw error;
      }
    } catch (err) { toast(err.message || t('err')); } finally { const b=$('#go'); if (b) b.disabled = false; }
  };
}

// ---------- onboarding: consent + id photo ----------
function viewOnboard(){
  const meta = session.user.user_metadata || {};
  const agreed = meta.consent_version === CONSENT_VERSION;
  app.innerHTML = `<div class="page"><div class="brand">${t('app')}</div><h1>${t('idTitle')}</h1><div class="g" style="margin-bottom:14px">${t('idSub')}</div>
  <label class="drop"><input type="file" id="idf" accept="image/*" hidden><span id="idl">${t('upload')}</span></label>
  ${agreed?'':`<label class="chk"><input type="checkbox" id="cons"><span>${t('consent')}</span></label>`}
  <button class="btn" id="ok">${t('cont')}</button>
  <button class="btn sec" id="skip" style="margin-top:10px">${t('later')}</button></div>`;
  let file = null;
  $('#idf').onchange = e => { file = e.target.files[0]; $('#idl').textContent = file ? file.name : t('upload'); };
  const finish = async withFile => {
    if (!agreed && !$('#cons').checked) return toast(t('consentReq'));
    $('#ok').disabled = true;
    try {
      const uid = session.user.id;
      if (withFile && file) {
        const path = `${uid}/id-${Date.now()}.${(file.name.split('.').pop()||'jpg').toLowerCase()}`;
        const up = await sb.storage.from('id-photos').upload(path, file, { upsert: true, contentType: file.type });
        if (up.error) throw up.error;
        await sb.from('patient_profiles').update({ id_photo_path: path }).eq('owner_id', uid).eq('is_self', true);
      }
      const c = await sb.from('consents').insert({ user_id: uid, version: CONSENT_VERSION });
      if (c.error) throw c.error;
      me = null; route();
    } catch (err) { toast(err.message || t('err')); $('#ok').disabled = false; }
  };
  $('#ok').onclick = () => finish(true);
  $('#skip').onclick = () => finish(false);
}

// ---------- home ----------
async function viewHome(){
  const first = (me.full_name || '').split(' ')[0];
  const { data: cur } = await sb.from('orders').select('id,status,services(name_ar,name_en)').in('status', ['searching','accepted','on_the_way','arrived','in_progress']).order('created_at', { ascending:false }).limit(1);
  const o = cur && cur[0];
  const card = (k) => `<button class="card svc" onclick="go('services/${k}')"><div class="ic" style="background:${BG[k]}">${ICON[k]}</div><div><b>${t(k)}</b><div class="g">${t(k+'S')}</div></div></button>`;
  app.innerHTML = `<div class="page"><div class="g">${t('hello')} ${esc(first)}</div><h1 style="font-size:19px">${t('need')}</h1>
  ${me.cancel_fee_due>0?`<div class="banner">${t('feeDue')}: ${me.cancel_fee_due} ${t('egp')}</div>`:''}
  <div class="grid2" style="margin-top:14px">${['nurse','doctor','lab','pharmacy'].map(card).join('')}</div>
  ${o?`<div class="card" style="margin-top:16px;background:#f0faf8;box-shadow:none"><b>${t('current')}</b><div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px"><div><div>${esc(lang==='ar'?o.services.name_ar:o.services.name_en)}</div><div class="g">${t(o.status)}</div></div><a href="#track/${o.id}" style="color:#0f9d8a;font-weight:600">${t('track')}</a></div></div>`:''}
  <div class="warn">${t('emergency')}</div></div>${nav('home')}`;
}

// ---------- services ----------
async function viewServices(kind){
  const { data } = await sb.from('services').select('*').eq('profession', kind).eq('active', true).order('price');
  const nm = s => lang==='ar'?s.name_ar:s.name_en;
  app.innerHTML = `<div class="page"><div class="topbar"><button class="back" onclick="go('home')">${t('back')}</button><h1 style="margin:0;font-size:20px">${t(kind)}</h1></div>
  ${(data||[]).map(s=>`<div class="row" data-id="${s.id}"><div class="ic" style="background:${BG[kind]}">${ICON[kind]}</div><div class="grow"><b>${esc(nm(s))}</b>${s.specialty?`<div class="g">${esc(s.specialty)}</div>`:''}${s.description?`<div class="g">${esc(s.description)}</div>`:''}</div><b style="color:#0f9d8a">${s.price} ${t('egp')}</b></div>`).join('')}</div>${nav('home')}`;
  app.querySelectorAll('.row').forEach(r => r.onclick = () => { state.service = data.find(s => s.id === r.dataset.id); go('order'); });
}

// ---------- order form ----------
async function viewOrder(){
  const s = state.service; if (!s) return go('home');
  const nm = lang==='ar'?s.name_ar:s.name_en;
  const fee = Number(me.cancel_fee_due||0);
  app.innerHTML = `<div class="page"><div class="topbar"><button class="back" onclick="history.back()">${t('back')}</button><h1 style="margin:0;font-size:20px">${t('confirm')}</h1></div>
  <div class="card" style="margin-bottom:12px"><b>${esc(nm)}</b></div>
  <div class="g">${t('forWho')}</div><select class="in" id="pp">${me.patients.map(p=>`<option value="${p.id}">${esc(p.full_name)}${p.is_self?' ('+t('self')+')':''}</option>`).join('')}</select>
  <div class="g">${t('addr')}</div><input class="in" id="ad" placeholder="${t('addrPh')}">
  <div class="g" style="margin-bottom:6px">${t('pin')}</div><div class="mapbox" id="m"></div>
  <button class="btn sec" id="loc" style="height:40px;margin-bottom:10px">${t('myloc')}</button>
  <textarea class="in" id="nt" placeholder="${t('notes')}"></textarea>
  <div class="g">${t('pay')}</div><select class="in" id="pm"><option value="cash">${t('cash')}</option><option value="vodafone_cash">${t('vf')}</option><option value="instapay">${t('ip')}</option></select>
  <div class="card" id="phn" style="display:none;margin-bottom:10px;background:#fff7e6;border:1px solid #f0c36d"><b>⚠️ محاكاة فقط</b><div class="g" style="margin-top:6px">ده نموذج تجريبي. مفيش أي فلوس مطلوبة ولا تحويل. متحولش أي مبلغ. / Simulation only: no money is due, do not transfer anything.</div></div>
  <div class="card"><div class="kv"><span>${t('price')}</span><b>${s.price} ${t('egp')}</b></div>${fee?`<div class="kv"><span>${t('feeAdded')}</span><b>${fee} ${t('egp')}</b></div>`:''}<div class="kv" style="border:0"><span>${t('total')}</span><b style="color:#0f9d8a">${Number(s.price)+fee} ${t('egp')}</b></div></div>
  <button class="btn" id="go" style="margin-top:14px">${t('confirm')}</button></div>${nav('home')}`;
  let pos = { lat: 30.0444, lng: 31.2357 };
  const map = L.map('m', { zoomControl:false }).setView([pos.lat, pos.lng], 13); state.map = map;
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution:'© OpenStreetMap', maxZoom:19 }).addTo(map);
  const mk = L.marker([pos.lat, pos.lng], { draggable:true }).addTo(map);
  mk.on('dragend', () => { const p = mk.getLatLng(); pos = { lat:p.lat, lng:p.lng }; });
  map.on('click', e => { mk.setLatLng(e.latlng); pos = { lat:e.latlng.lat, lng:e.latlng.lng }; });
  $('#loc').onclick = () => navigator.geolocation && navigator.geolocation.getCurrentPosition(p => { pos = { lat:p.coords.latitude, lng:p.coords.longitude }; mk.setLatLng([pos.lat,pos.lng]); map.setView([pos.lat,pos.lng],16); }, () => toast(t('err')));
  $('#pm').onchange = e => { $('#phn').style.display = e.target.value==='cash'?'none':'block'; };
  $('#go').onclick = async () => {
    const addr = $('#ad').value.trim(); if (!addr) return toast(t('fillReq'));
    $('#go').disabled = true;
    const { data, error } = await sb.rpc('create_order', { p_profile: $('#pp').value, p_service: s.id, p_address: addr, p_lat: pos.lat, p_lng: pos.lng, p_notes: $('#nt').value, p_pay: $('#pm').value, p_scheduled: null });
    if (error) { toast(error.message); $('#go').disabled = false; return; }
    state.service = null; me = null; go('track/' + data);
  };
}

// ---------- tracking ----------
const STEPS = ['searching','accepted','on_the_way','arrived','in_progress'];
async function viewTrack(id){
  const { data: o } = await sb.from('orders').select('*, services(name_ar,name_en)').eq('id', id).single();
  if (!o) return go('orders');
  app.innerHTML = `<div class="full"><div class="map" id="m"></div><div id="sheet" class="sheet"></div></div>
  <button class="back" style="position:fixed;top:14px;right:14px;z-index:1100;background:#fff;box-shadow:0 2px 10px rgba(0,0,0,.2)" onclick="go('home')">${t('back')}</button>`;
  const map = L.map('m', { zoomControl:false }).setView([o.lat||30.0444, o.lng||31.2357], 14); state.map = map;
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution:'© OpenStreetMap', maxZoom:19 }).addTo(map);
  L.marker([o.lat||30.0444, o.lng||31.2357]).addTo(map);
  let pm = null, cur = o, prov = null;
  const LIVE = ['accepted','on_the_way','arrived','in_progress'];
  function locAge(){ return prov && prov.loc_at && prov.lat != null ? Date.now() - new Date(prov.loc_at).getTime() : null; }
  function locLine(){
    if (!cur.provider_id || !LIVE.includes(cur.status)) return '';
    const a = locAge();
    if (a == null || a > 600000) return '<div class="g center" style="margin:8px 0">📍 لسه مفيش موقع مباشر للممرض. هيظهر على الخريطة أول ما موقعه يوصل.</div>';
    if (a > 45000) return '<div class="g center" style="margin:8px 0">📍 آخر موقع معروف من ' + (a < 90000 ? 'دقيقة' : Math.round(a/60000) + ' دقايق') + ' (الموقع المباشر متوقف)</div>';
    return '<div class="g center" style="margin:8px 0">📡 موقع الممرض مباشر (GPS)</div>';
  }
  function updateLoc(){
    const a = locAge(), show = a != null && a <= 600000 && LIVE.includes(cur.status);
    if (show) {
      const ll = [prov.lat, prov.lng];
      if (!pm) { pm = L.circleMarker(ll, { radius:9, color:'#fff', weight:3, fillColor:'#1c2a2e', fillOpacity:1 }).addTo(map); map.fitBounds([[o.lat||30.0444, o.lng||31.2357], ll], { paddingTopLeft:[50,70], paddingBottomRight:[50,380], maxZoom:16 }); } else { pm.setLatLng(ll); if (!map.getBounds().pad(-0.15).contains(ll)) map.fitBounds([[o.lat||30.0444, o.lng||31.2357], ll], { paddingTopLeft:[50,70], paddingBottomRight:[50,380], maxZoom:16 }); }
      pm.setStyle({ fillOpacity: a > 45000 ? .35 : 1 });
    } else if (pm) { map.removeLayer(pm); pm = null; }
    const el = $('#ploc'); if (el) el.innerHTML = locLine();
  }
  async function loadProv(){ if (!cur.provider_id) return; const r = await sb.rpc('order_provider', { oid: id }); prov = r.data && r.data[0]; updateLoc(); }
  function paint(){
    const st = cur.status, idx = STEPS.indexOf(st);
    const closed = ['completed','cancelled','no_provider'].includes(st);
    let body = `<div class="handle"></div><b style="font-size:16px">${t(st)}</b>`;
    if (!closed) body += `<div class="steps">${STEPS.map((s,i)=>`<i class="${i<=idx?'on':''}"></i>`).join('')}</div>`;
    if (st === 'searching') body += `<div class="pulse"></div><div class="g center">${t('searchingS')}</div>`;
    if (prov && cur.provider_id) body += `<div style="display:flex;gap:12px;align-items:center;margin:10px 0"><div class="avatar">${esc((prov.full_name||'?')[0])}</div><div style="flex:1"><b>${esc(prov.full_name)}</b><div class="g">★ ${prov.avg_stars ?? '-'} · ${prov.n} ${t('orders')}</div></div><button class="round" style="background:#e6f5f2;color:#0f9d8a" onclick="go('chat/${id}')">✉</button></div>`;
    body += '<div id="ploc">' + locLine() + '</div>';
    body += `<div class="kv"><span>${t('pay')}: <b>${t(cur.pay_method==='cash'?'cash':cur.pay_method==='vodafone_cash'?'vf':'ip')}</b></span><span>${t('total')}: <b>${cur.total} ${t('egp')}</b></span></div>`;
    if (cur.status === 'cancelled' && Number(cur.cancel_fee) > 0) body += `<div class="banner">${t('feeNote')}: ${cur.cancel_fee} ${t('egp')}</div>`;
    if (st === 'completed') body += `<button class="btn" style="margin-top:12px" onclick="go('rate/${id}')">${t('rate')}</button>`;
    if (!closed) body += `<div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px"><button class="btn red" id="cn" style="width:auto;padding:0 20px;height:40px;font-size:14px">${t('cancel')}</button><span class="g" id="cd"></span></div>`;
    if (notifState !== 'on') body += `<div class="card" style="margin-top:12px;background:#fff7e6;border:1px solid #f0c36d"><b>🔔 ${t('notifOff')}</b><div class="g" style="margin:6px 0">${notifState==='denied'?t('notifDenied'):notifState==='unsupported'?t('notifUnsup'):t('notifTrack')}</div>${notifState==='off'?`<button class="btn" id="npe" style="height:40px">${t('notifEnable')}</button>`:''}</div>`;
    $('#sheet').innerHTML = body;
    const cb = $('#cn'); if (cb) cb.onclick = doCancel;
    const npe = $('#npe'); if (npe) npe.onclick = async () => { npe.disabled = true; notifState = await enablePush(sb, session.user.id); toast(notifState==='on'?t('notifOn'):notifState==='denied'?t('notifDenied'):t('err')); paint(); };
    tick();
  }
  function tick(){
    const cd = $('#cd'); if (!cd) return;
    if (cur.status === 'searching') { cd.textContent = ''; return; }
    if (!cur.accepted_at) { cd.textContent = ''; return; }
    const left = new Date(cur.accepted_at).getTime() + FREE_MIN*60000 - Date.now();
    if (left > 0) { const m = Math.floor(left/60000), s = Math.floor(left%60000/1000); cd.textContent = `${t('freeLeft')} ${m}:${String(s).padStart(2,'0')}`; cd.style.color = '#6b7b7e'; }
    else { cd.textContent = t('feeCancel'); cd.style.color = '#c0392b'; }
  }
  async function doCancel(){
    const late = cur.accepted_at && Date.now() > new Date(cur.accepted_at).getTime() + FREE_MIN*60000 && !['searching','no_provider'].includes(cur.status);
    if (!confirm(late ? t('cancelAsk') + '\n' + t('cancelFee') : t('cancelAsk'))) return;
    const { error } = await sb.rpc('cancel_order', { p_order: id });
    if (error) toast(error.message); else { me = null; const r = await sb.from('orders').select('*, services(name_ar,name_en)').eq('id', id).single(); cur = r.data; paint(); }
  }
  state.timer = setInterval(() => { tick(); if (state.n5++ % 5 === 0) updateLoc(); }, 1000); state.n5 = 0;
  const ch = sb.channel('order-' + id)
    .on('postgres_changes', { event:'UPDATE', schema:'public', table:'orders', filter:`id=eq.${id}` }, async p => { cur = { ...cur, ...p.new }; await loadProv(); paint(); })
    .on('postgres_changes', { event:'*', schema:'public', table:'provider_locations' }, async () => { await loadProv(); paint(); })
    .subscribe();
  state.subs.push(ch);
  await loadProv(); paint();
}

// ---------- orders ----------
async function viewOrders(){
  const { data } = await sb.from('orders').select('id,status,total,created_at,services(name_ar,name_en)').order('created_at', { ascending:false }).limit(50);
  app.innerHTML = `<div class="page"><h1>${t('orders')}</h1>${(data&&data.length)?data.map(o=>`<div class="row" onclick="go('track/${o.id}')"><div class="grow"><b>${esc(lang==='ar'?o.services.name_ar:o.services.name_en)}</b><div class="g">${new Date(o.created_at).toLocaleString(lang==='ar'?'ar-EG':'en-GB')}</div></div><div style="text-align:end"><div class="pill ${o.status==='cancelled'?'x':''}">${t(o.status)}</div><div class="g">${o.total} ${t('egp')}</div></div></div>`).join(''):`<div class="g center" style="margin-top:40px">${t('noOrders')}</div>`}</div>${nav('orders')}`;
}

// ---------- rating ----------
async function viewRate(id){
  const { data: o } = await sb.from('orders').select('id,status,provider_id,services(name_ar,name_en)').eq('id', id).single();
  const { data: ex } = await sb.from('ratings').select('id').eq('order_id', id).eq('rater_id', session.user.id);
  if (ex && ex.length) { toast(t('rated')); return go('orders'); }
  let stars = 0;
  app.innerHTML = `<div class="page center"><div style="width:84px;height:84px;border-radius:50%;background:#e6f5f2;margin:30px auto 14px;display:flex;align-items:center;justify-content:center;font-size:38px;color:#0f9d8a">✓</div>
  <h1>${t('completed')}</h1><div class="g" style="margin-bottom:20px">${esc(lang==='ar'?o.services.name_ar:o.services.name_en)}</div>
  <div class="card"><div class="stars" id="st">${[1,2,3,4,5].map(i=>`<span data-i="${i}">★</span>`).join('')}</div><textarea class="in" id="cm" placeholder="${t('comment')}" style="margin-top:12px"></textarea></div>
  <button class="btn" id="sd" style="margin-top:20px">${t('rateSend')}</button><button class="btn sec" style="margin-top:10px" onclick="go('orders')">${t('skip')}</button></div>`;
  $('#st').onclick = e => { const i = +e.target.dataset.i; if (!i) return; stars = i; [...$('#st').children].forEach((s,k) => s.classList.toggle('on', k < i)); };
  $('#sd').onclick = async () => { if (!stars) return toast(t('rate')); const { error } = await sb.rpc('rate_order', { p_order:id, p_stars:stars, p_comment:$('#cm').value }); if (error) return toast(error.message); toast(t('thanks')); go('orders'); };
}

// ---------- chat (text + voice) ----------
async function viewChat(id){
  app.innerHTML = `<div class="page"><div class="topbar"><button class="back" onclick="go('track/${id}')">${t('back')}</button><h1 style="margin:0;font-size:20px">${t('chat')}</h1></div><div class="chat" id="ch"></div></div>
  <div class="chatbar"><input class="in" id="mi" placeholder="${t('msgPh')}"><button class="round" id="mic" title="${t('mic')}">🎤</button><button class="round" id="snd">➤</button></div>`;
  const uid = session.user.id, seen = new Set();
  async function add(m){
    if (seen.has(m.id)) return; seen.add(m.id);
    let inner = esc(m.body || '');
    if (m.kind === 'voice' && m.audio_path) { const { data } = await sb.storage.from('voice-notes').createSignedUrl(m.audio_path, 3600); inner = data ? `<audio controls src="${data.signedUrl}"></audio>` : '🎤'; }
    $('#ch').insertAdjacentHTML('beforeend', `<div class="msg ${m.sender_id===uid?'me':''}">${inner}</div>`); window.scrollTo(0, document.body.scrollHeight);
  }
  const { data } = await sb.from('messages').select('*').eq('order_id', id).order('created_at');
  for (const m of data || []) await add(m);
  state.subs.push(sb.channel('chat-' + id).on('postgres_changes', { event:'INSERT', schema:'public', table:'messages', filter:`order_id=eq.${id}` }, p => add(p.new)).subscribe());
  const send = async () => { const v = $('#mi').value.trim(); if (!v) return; $('#mi').value = ''; const { error } = await sb.from('messages').insert({ order_id:id, sender_id:uid, kind:'text', body:v }); if (error) toast(error.message); };
  $('#snd').onclick = send; $('#mi').onkeydown = e => { if (e.key === 'Enter') send(); };
  let rec = null, chunks = [];
  $('#mic').onclick = async () => {
    if (rec) { rec.stop(); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio:true });
      rec = new MediaRecorder(stream); chunks = [];
      rec.ondataavailable = e => chunks.push(e.data);
      rec.onstop = async () => {
        stream.getTracks().forEach(x => x.stop()); $('#mic').classList.remove('rec'); rec = null;
        const blob = new Blob(chunks, { type: chunks[0]?.type || 'audio/webm' });
        const ext = blob.type.includes('mp4') ? 'm4a' : 'webm';
        const path = `${id}/${uid}-${Date.now()}.${ext}`;
        const up = await sb.storage.from('voice-notes').upload(path, blob, { contentType: blob.type });
        if (up.error) return toast(up.error.message);
        const { error } = await sb.from('messages').insert({ order_id:id, sender_id:uid, kind:'voice', audio_path:path });
        if (error) toast(error.message);
      };
      rec.start(); $('#mic').classList.add('rec');
    } catch { toast(t('err')); }
  };
}

// ---------- patients + settings ----------
async function viewPatients(){
  app.innerHTML = `<div class="page"><div class="topbar"><button class="back" onclick="go('settings')">${t('back')}</button><h1 style="margin:0;font-size:20px">${t('addProfile')}</h1></div>
  <form id="f"><input class="in" name="name" placeholder="${t('name')}" required><div style="display:flex;gap:10px"><div style="flex:1"><div class="g">${t('dob')}</div><input class="in" name="dob" type="date" required></div><div style="flex:1"><div class="g">${t('gender')}</div><select class="in" name="gender"><option value="male">${t('male')}</option><option value="female">${t('female')}</option></select></div></div>
  <input class="in" name="ill" placeholder="${t('illnesses')}"><button class="btn">${t('save')}</button></form></div>${nav('settings')}`;
  $('#f').onsubmit = async e => { e.preventDefault(); const f = new FormData(e.target); const { error } = await sb.from('patient_profiles').insert({ owner_id: session.user.id, full_name: f.get('name'), gender: f.get('gender'), birth_date: f.get('dob'), previous_illnesses: f.get('ill') }); if (error) return toast(error.message); me = null; go('settings'); };
}
function viewSettings(){
  app.innerHTML = `<div class="page"><h1>${t('settings')}</h1><div class="card"><b>${esc(me.full_name)}</b><div class="g">${esc(session.user.email)}</div></div>
  <h2>${t('profiles')}</h2>${me.patients.map(p=>`<div class="row"><div class="grow"><b>${esc(p.full_name)}</b><div class="g">${p.is_self?t('self'):''} ${p.birth_date?'· '+p.birth_date:''}</div></div></div>`).join('')}
  <button class="btn sec" style="margin:12px 0" onclick="go('patients')">+ ${t('addProfile')}</button>
  <h2>${t('notifTitle')}</h2><div class="row"><div class="grow"><b>${notifState==='on'?t('notifOn'):t('notifOff')}</b><div class="g">${notifState==='denied'?t('notifDenied'):notifState==='unsupported'?t('notifUnsup'):notifState==='on'?t('notifTrack'):t('notifTrack')}</div></div>${notifState==='on'?`<button class="btn sec" id="npd" style="width:auto;padding:0 16px;height:38px;font-size:13px">${t('notifDisable')}</button>`:notifState==='off'?`<button class="btn" id="npe" style="width:auto;padding:0 16px;height:38px;font-size:13px">${t('notifEnable')}</button>`:''}</div>
  <button class="btn sec" id="lg" style="margin:12px 0 10px">${t('lang')}</button><button class="btn red" id="out">${t('logout')}</button></div>${nav('settings')}`;
  $('#lg').onclick = async () => { setLang(lang==='ar'?'en':'ar'); await sb.from('profiles').update({ lang }).eq('id', session.user.id); viewSettings(); };
  const npe2 = $('#npe'); if (npe2) npe2.onclick = async () => { npe2.disabled = true; notifState = await enablePush(sb, session.user.id); toast(notifState==='on'?t('notifOn'):notifState==='denied'?t('notifDenied'):t('err')); viewSettings(); };
  const npd = $('#npd'); if (npd) npd.onclick = async () => { npd.disabled = true; notifState = await disablePush(sb); toast(t('notifOff')); viewSettings(); };
  $('#out').onclick = () => sb.auth.signOut().then(() => location.reload());
}
