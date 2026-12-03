import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
const sb = createClient('https://vymyepzpdpnubdictoae.supabase.co', 'sb_publishable_zOIb3O7Ju8-i_42jols4Aw_F6A3AXsb', { auth: { storageKey: 'sb-admin' } });
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const app = $('#app');
const toast = m => { const e = $('#toast'); e.textContent = m; e.classList.add('show'); setTimeout(() => e.classList.remove('show'), 2800); };
const EGP = 'ج.م';
const ST = { searching:'بيدور', accepted:'تم القبول', on_the_way:'في الطريق', arrived:'وصل', in_progress:'شغال', completed:'خلص', cancelled:'ملغي', no_provider:'مفيش مقدم' };
const ROLE = { patient:'مريض', nurse:'ممرض', doctor:'دكتور', lab:'معمل', pharmacy:'صيدلية', admin:'أدمن', owner:'مالك' };
const PM = { cash:'كاش', vodafone_cash:'فودافون كاش', instapay:'إنستاباي' };
const AROLES = ['admin','owner'];
let session = null, me = null, tab = 'orders', timer = null;
const fmt = d => d ? new Date(d).toLocaleString('ar-EG') : '-';
const chk = async p => { const { data, error } = await p; if (error) { toast(error.message); return null; } return data; };

function viewLogin(msg){
  app.innerHTML = `<div class="page" style="max-width:420px"><div class="brand">ميدآب · الأدمن</div><h1>لوحة التحكم 🛠️</h1>
  <div class="g" style="margin-bottom:12px">للأدمن فقط. حسابات المرضى ومقدمي الخدمة مش هتدخل هنا.</div>
  ${msg ? `<div class="banner">${esc(msg)}</div>` : ''}
  <form id="f"><input class="in" id="em" type="email" placeholder="الإيميل" required><input class="in" id="pw" type="password" placeholder="كلمة المرور" required><button class="btn">تسجيل الدخول</button></form></div>`;
  $('#f').onsubmit = async e => { e.preventDefault(); const { error } = await sb.auth.signInWithPassword({ email:$('#em').value.trim(), password:$('#pw').value }); if (error) toast('الإيميل أو كلمة المرور غلط'); };
}
async function start(){
  if (timer) { clearInterval(timer); timer = null; }
  if (!session) return viewLogin();
  const { data } = await sb.from('profiles').select('*').eq('id', session.user.id).single();
  me = data;
  if (!me || !AROLES.includes(me.role)) { await sb.auth.signOut({ scope: 'local' }); return viewLogin('الحساب ده مش أدمن.'); }
  render();
  timer = setInterval(() => { if (!document.hidden && !document.activeElement?.matches?.('input,select')) render(true); }, 10000);
}
async function boot(){
  const { data } = await sb.auth.getSession(); session = data.session;
  sb.auth.onAuthStateChange((ev, s) => { const had = !!session; session = s; if (!!s !== had) start(); });
  start();
}
const shell = body => `<div class="wide"><div style="display:flex;justify-content:space-between;align-items:center"><h1 style="margin:0">🛠️ الأدمن</h1><button class="sm gray" id="lo">خروج</button></div>
<div class="nav">${[['orders','📋 الطلبات'],['users','👥 المستخدمين'],['settle','💸 التسويات'],['ratings','⭐ التقييمات'],['settings','⚙️ الإعدادات']].map(([k,l]) => `<button class="${tab===k?'on':''}" data-t="${k}">${l}</button>`).join('')}</div>${body}</div>`;
function bind(){
  document.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tab = b.dataset.t; render(); });
  $('#lo').onclick = () => sb.auth.signOut({ scope: 'local' }).then(() => location.reload());
}
async function render(quiet){
  if (tab === 'orders') return vOrders();
  if (tab === 'users') return vUsers();
  if (tab === 'settle') return vSettle();
  if (tab === 'ratings') return vRatings();
  return vSettings();
}
async function vOrders(){
  const d = await chk(sb.rpc('admin_orders')) || [];
  app.innerHTML = shell(`<div class="g" style="margin-bottom:8px">${d.length} طلب · بيتحدث تلقائي</div><div class="wrap"><table><tr><th>الخدمة</th><th>الحالة</th><th>المريض</th><th>مقدم الخدمة</th><th>المبلغ</th><th>الدفع</th><th>العمولة</th><th>الوقت</th><th></th></tr>
  ${d.map(o => `<tr><td>${esc(o.service)}</td><td><span class="tag ${o.status==='cancelled'||o.status==='no_provider'?'off':o.status==='searching'?'wait':''}">${ST[o.status]}</span></td><td>${esc(o.patient)}</td><td>${esc(o.provider || '-')}</td><td>${o.total} ${EGP}</td><td>${PM[o.pay_method]}</td><td>${o.commission != null ? o.commission + ' ' + EGP : '-'}</td><td>${fmt(o.created_at)}</td><td>${['searching','accepted','on_the_way','arrived','in_progress'].includes(o.status) ? `<button class="sm red" data-c="${o.id}">إلغاء</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="9">مفيش طلبات</td></tr>'}</table></div>`);
  bind();
  document.querySelectorAll('[data-c]').forEach(b => b.onclick = async () => { if (!confirm('تلغي الطلب ده؟')) return; const r = await sb.rpc('admin_cancel_order', { p_order:b.dataset.c }); if (r.error) return toast(r.error.message); toast('اتلغى'); vOrders(); });
}
async function vUsers(){
  const d = await chk(sb.rpc('admin_users')) || [];
  const wk = d.filter(u => !['patient','admin','owner'].includes(u.role) || (u.role !== 'patient' && false));
  app.innerHTML = shell(`<div class="g" style="margin-bottom:8px">${d.length} مستخدم. مفيش صور هوية أو بيانات طبية هنا. لتفعيل ممرض جديد: اختار الدور واضغط تفعيل.</div><div class="wrap"><table><tr><th>الاسم</th><th>الإيميل</th><th>الدور</th><th>الحالة</th><th>طلبات</th><th>انضم</th><th>إدارة</th></tr>
  ${d.map(u => { const adm = AROLES.includes(u.role); return `<tr><td>${esc(u.full_name || '-')}</td><td dir="ltr">${esc(u.email)}</td><td>${ROLE[u.role]}</td><td>${adm ? '-' : u.role === 'patient' ? '<span class="tag">مريض</span>' : u.active ? '<span class="tag">مفعّل</span>' : '<span class="tag off">متوقف</span>'}</td><td>${u.orders_n}</td><td>${fmt(u.created_at)}</td><td>${adm ? '' : `<select class="in" data-r="${u.id}">${['nurse','doctor','lab','pharmacy'].map(r => `<option value="${r}" ${u.role===r?'selected':''}>${ROLE[r]}</option>`).join('')}</select> <button class="sm" data-a="${u.id}">${u.role==='patient'?'تفعيل كعامل':'تفعيل'}</button> ${u.role!=='patient' && u.active ? `<button class="sm red" data-d="${u.id}">إيقاف</button>` : ''}${u.role!=='patient' ? `<button class="sm gray" data-p="${u.id}">رجوع مريض</button>` : ''}`}</td></tr>`; }).join('')}</table></div>`);
  bind();
  const setW = async (id, role, act, msg) => { const r = await sb.rpc('admin_set_worker', { p_user:id, p_role:role, p_active:act }); if (r.error) return toast(r.error.message); toast(msg); vUsers(); };
  document.querySelectorAll('[data-a]').forEach(b => b.onclick = () => setW(b.dataset.a, document.querySelector(`[data-r="${b.dataset.a}"]`).value, true, 'اتفعّل ✅'));
  document.querySelectorAll('[data-d]').forEach(b => b.onclick = () => setW(b.dataset.d, document.querySelector(`[data-r="${b.dataset.d}"]`).value, false, 'اتوقف'));
  document.querySelectorAll('[data-p]').forEach(b => b.onclick = () => setW(b.dataset.p, 'patient', true, 'رجع مريض'));
}
async function vSettle(){
  const d = await chk(sb.rpc('admin_settlements')) || [];
  app.innerHTML = shell(`<div class="g" style="margin-bottom:8px">تسوية يدوي بدون بوابة دفع. في النسخة التجريبية رفع صورة التحويل متوقف ومفيش أي تحويل حقيقي، فبتتأكد من الطلب وتعلّمه "تمت".</div><div class="wrap"><table><tr><th>مقدم الخدمة</th><th>المبلغ</th><th>الحالة</th><th>صورة التحويل</th><th>الطلب</th><th>القرار</th><th></th></tr>
  ${d.map(s => `<tr><td>${esc(s.provider)}</td><td>${s.amount} ${EGP}</td><td><span class="tag ${s.status==='pending'?'wait':s.status==='rejected'?'off':''}">${s.status==='pending'?'قيد المراجعة':s.status==='paid'?'تمت':'مرفوض'}</span></td><td class="g">غير متاحة (تجريبي)</td><td>${fmt(s.created_at)}</td><td>${fmt(s.decided_at)}</td><td>${s.status==='pending' ? `<button class="sm" data-ok="${s.id}">موافقة وتمت ✅</button><button class="sm red" data-no="${s.id}">رفض</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="7">مفيش طلبات تسوية</td></tr>'}</table></div>`);
  bind();
  const dec = async (id, st) => { const r = await sb.rpc('admin_decide_settlement', { p_id:id, p_status:st }); if (r.error) return toast(r.error.message); toast(st==='paid' ? 'اتسجلت التسوية ✅' : 'اترفضت'); vSettle(); };
  document.querySelectorAll('[data-ok]').forEach(b => b.onclick = () => dec(b.dataset.ok, 'paid'));
  document.querySelectorAll('[data-no]').forEach(b => b.onclick = () => dec(b.dataset.no, 'rejected'));
}
async function vRatings(){
  const d = await chk(sb.rpc('admin_ratings')) || [];
  const box = (title, rows) => `<h2 style="margin:14px 0 6px">${title} (${rows.length})</h2><div class="wrap"><table><tr><th>من</th><th>إلى</th><th>النجوم</th><th>تعليق</th><th>الوقت</th></tr>${rows.map(r => `<tr><td>${esc(r.rater)}</td><td>${esc(r.ratee)}</td><td>${'⭐'.repeat(r.stars)}</td><td>${esc(r.comment || '-')}</td><td>${fmt(r.created_at)}</td></tr>`).join('') || '<tr><td colspan="5">مفيش تقييمات لسه</td></tr>'}</table></div>`;
  app.innerHTML = shell(box('المريض ← مقدم الخدمة', d.filter(r => r.direction === 'patient_to_worker')) + box('مقدم الخدمة ← المريض', d.filter(r => r.direction === 'worker_to_patient')));
  bind();
}
async function vSettings(){
  const { data } = await sb.from('app_settings').select('key,value').in('key', ['commission_pct','settle_threshold']);
  const c = Object.fromEntries((data || []).map(r => [r.key, r.value]));
  app.innerHTML = shell(`<div class="card"><h2 style="margin-top:0">العمولة والتسوية</h2>
  <div class="g">نسبة العمولة (%)</div><input class="in" id="cp" type="number" min="0" max="100" value="${esc(c.commission_pct)}">
  <div class="g">حد التسوية (${EGP})</div><input class="in" id="st" type="number" min="0" value="${esc(c.settle_threshold)}">
  <button class="btn" id="sv">حفظ</button>
  <div class="g" style="margin-top:10px">أي تغيير بيتبعت للمالكين وبيتطبق بعد موافقة 2 من 4. بيسري على الطلبات الجاية. أسعار الخدمات بتتغير بموافقة 2 من 4 مالكين (مش من هنا).</div></div>
  <div class="card" style="margin-top:12px"><b>محاكاة</b><div class="g">الدفع في النسخة التجريبية محاكاة ومفيش أرقام تحويل حقيقية. موقع مقدم الخدمة محاكى.</div></div>`);
  bind();
  $('#sv').onclick = async () => { let n = 0; for (const [k, v] of [['commission_pct', $('#cp').value], ['settle_threshold', $('#st').value]]) { if (String(Number(v)) === String(Number(c[k]))) continue; const r = await sb.rpc('admin_set_setting', { p_key:k, p_value:v }); if (r.error) return toast(r.error.message); n++; } toast(n ? 'اتبعت للمالكين للموافقة (لازم 2 من 4) ✅' : 'مفيش تغيير'); };
}
boot();
