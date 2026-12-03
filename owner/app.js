import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
const sb = createClient('https://vymyepzpdpnubdictoae.supabase.co', 'sb_publishable_zOIb3O7Ju8-i_42jols4Aw_F6A3AXsb', { auth: { storageKey: 'sb-owner' } });
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const app = $('#app');
const toast = m => { const e = $('#toast'); e.textContent = m; e.classList.add('show'); setTimeout(() => e.classList.remove('show'), 3000); };
const EGP = 'ج.م';
const ST = { searching:'بيدور', accepted:'تم القبول', on_the_way:'في الطريق', arrived:'وصل', in_progress:'شغال', completed:'خلص', cancelled:'ملغي', no_provider:'مفيش مقدم' };
const ROLE = { nurse:'ممرض', doctor:'دكتور', lab:'معمل', pharmacy:'صيدلية', patient:'مريض', admin:'أدمن', owner:'مالك' };
const PM = { cash:'كاش', vodafone_cash:'فودافون كاش', instapay:'إنستاباي' };
const KIND = { price:'سعر خدمة', commission_pct:'نسبة العمولة %', settle_threshold:'حد التسوية' };
const PST = { pending:'منتظر', applied:'اتطبق ✅', rejected:'مرفوض' };
let session = null, me = null, tab = 'overview', timer = null;
const fmt = d => d ? new Date(d).toLocaleString('ar-EG') : '-';
const n0 = x => Number(x || 0).toLocaleString('ar-EG');
const ERR = { 'owner only':'للمالك فقط', 'email already used':'الإيميل ده مستخدم قبل كده', 'invalid email':'الإيميل مش صحيح', 'password must be at least 8 characters':'كلمة المرور لازم 8 حروف على الأقل', 'name is required':'الاسم مطلوب', 'account not found':'الحساب مش موجود', 'owner accounts':'حسابات المالك مش بتتعدل من هنا', 'live orders':'الحساب عليه طلبات شغالة، حوّلها أو الغيها الأول', 'cannot delete yourself':'مينفعش تحذف نفسك', 'order is not live':'الطلب مش شغال', 'worker is not active':'العامل مش مفعّل', 'role does not match':'دور العامل مش مناسب للخدمة', 'already assigned':'الطلب عند العامل ده أصلًا', 'already has a live order':'العامل عنده طلب شغال دلوقتي', 'already has this status':'الطلب فيه الحالة دي أصلًا', 'completed orders are final':'الطلب المكتمل نهائي (الفلوس اتسجلت)', 'no worker assigned':'مفيش عامل على الطلب، حوّله لعامل الأول', 'amount must be positive':'المبلغ لازم يكون أكبر من صفر', 'amount must not be zero':'المبلغ مينفعش صفر', 'reason is required':'السبب مطلوب', 'not a worker':'ده مش حساب عامل', 'penalty already removed':'الغرامة اتشالت قبل كده', 'bad price':'السعر غلط', 'service name is required':'اسم الخدمة مطلوب' };
const errAr = m => { const k = Object.keys(ERR).find(k => String(m).includes(k)); return k ? ERR[k] : m; };
const chk = async p => { const { data, error } = await p; if (error) { toast(errAr(error.message)); return null; } return data; };
const modalOpen = () => !!document.querySelector('.ovl');
function modal(html){ closeModal(); const d = document.createElement('div'); d.className = 'ovl'; d.innerHTML = `<div class="mdl">${html}</div>`; d.addEventListener('mousedown', e => { if (e.target === d) closeModal(); }); document.body.appendChild(d); return d.querySelector('.mdl'); }
function closeModal(){ document.querySelectorAll('.ovl').forEach(e => e.remove()); }
function confirmBox(msg, label, danger = true){ return new Promise(res => { const m = modal(`<h3 style="margin-top:0">تأكيد</h3><div style="margin:10px 0 16px;line-height:1.7">${msg}</div><div style="display:flex;gap:8px;justify-content:flex-end"><button class="sm gray" id="cx">رجوع</button><button class="sm ${danger?'red':''}" id="cok">${esc(label || 'تأكيد')}</button></div>`); m.querySelector('#cx').onclick = () => { closeModal(); res(false); }; m.querySelector('#cok').onclick = () => { closeModal(); res(true); }; }); }
const rpc = async (name, args, okMsg) => { const { data, error } = await sb.rpc(name, args); if (error) { toast(errAr(error.message)); return { ok:false }; } if (okMsg) toast(okMsg); return { ok:true, data }; };
const oneOf = (a, v) => a.map(([k, l]) => `<option value="${k}" ${String(v)===String(k)?'selected':''}>${l}</option>`).join('');
const WROLES = ['nurse','doctor','lab','pharmacy'];
const MODE = { visit:'زيارة', online:'أونلاين', delivery:'توصيل' };
const WK = { cash_commission:'عمولة طلب كاش', online_earning:'ربح طلب تحويل', settlement:'تسوية', penalty:'غرامة ⛔', penalty_removed:'إزالة غرامة ✅', adjustment:'تعديل رصيد' };
const LIVE = ['searching','accepted','on_the_way','arrived','in_progress'];
const fl = { q:'', role:'', status:'', oq:'', ost:'' };

function viewLogin(msg){
  app.innerHTML = `<div class="page"><div class="brand">ميدآب · المالك</div><h1>تطبيق المالك 👑</h1>
  <div class="g" style="margin-bottom:12px">للمالكين فقط. حسابات الأدمن والمرضى ومقدمي الخدمة مش هتدخل هنا.</div>
  ${msg ? `<div class="banner">${esc(msg)}</div>` : ''}
  <form id="f"><input class="in" id="em" type="email" placeholder="الإيميل" required><input class="in" id="pw" type="password" placeholder="كلمة المرور" required><button class="btn">تسجيل الدخول</button></form></div>`;
  $('#f').onsubmit = async e => { e.preventDefault(); const { error } = await sb.auth.signInWithPassword({ email:$('#em').value.trim(), password:$('#pw').value }); if (error) toast('الإيميل أو كلمة المرور غلط'); };
}
async function start(){
  if (timer) { clearInterval(timer); timer = null; }
  if (!session) return viewLogin();
  const { data } = await sb.from('profiles').select('*').eq('id', session.user.id).single();
  me = data;
  if (!me || me.role !== 'owner' || me.active === false) { await sb.auth.signOut({ scope: 'local' }); return viewLogin('الحساب ده مش حساب مالك.'); }
  render();
  timer = setInterval(() => { if (!document.hidden && !modalOpen() && !document.activeElement?.matches?.('input,select,textarea')) render(); }, 10000);
}
async function boot(){
  const { data } = await sb.auth.getSession(); session = data.session;
  sb.auth.onAuthStateChange((ev, s) => { const had = !!session; session = s; if (!!s !== had) start(); });
  start();
}
const shell = body => `<div class="wide"><div style="display:flex;justify-content:space-between;align-items:center"><h1 style="margin:0">👑 المالك</h1><span class="g">${esc(me.full_name || '')} <button class="sm gray" id="lo">خروج</button></span></div>
<div class="nav">${[['overview','📊 النظرة المالية'],['accounts','👤 الحسابات'],['orders','📋 الطلبات'],['workers','🩺 العمال والمحافظ'],['services','🧾 الخدمات'],['approvals','✅ الموافقات'],['owners','👥 المالكين']].map(([k,l]) => `<button class="${tab===k?'on':''}" data-t="${k}">${l}</button>`).join('')}</div>${body}
<div class="g" style="margin-top:14px">تجريبي: الدفع محاكاة ومفيش أرقام تحويل حقيقية. موقع العمال حقيقي من GPS الموبايل.</div></div>`;
function bind(){ document.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tab = b.dataset.t; render(); }); $('#lo').onclick = () => sb.auth.signOut({ scope: 'local' }).then(() => location.reload()); }
function render(){ return ({ overview:vOverview, approvals:vApprovals, owners:vOwners, orders:vOrders, workers:vWorkers, accounts:vAccounts, services:vServices })[tab](); }
async function vOverview(){
  const [o, w] = await Promise.all([chk(sb.rpc('owner_overview')), chk(sb.rpc('owner_workers'))]);
  const k = (o && o[0]) || {};
  const K = (l, v) => `<div class="kpi"><span class="g">${l}</span><b>${v}</b></div>`;
  app.innerHTML = shell(`<div class="kpis">${K('كل الطلبات', n0(k.orders_n))}${K('الطلبات المكتملة', n0(k.completed_n))}${K('قيمة الطلبات المكتملة', n0(k.orders_value) + ' ' + EGP)}${K('عمولة المنصة', n0(k.commission) + ' ' + EGP)}${K('كاش', n0(k.cash_value) + ' ' + EGP)}${K('فودافون كاش', n0(k.vodafone_value) + ' ' + EGP)}${K('إنستاباي', n0(k.instapay_value) + ' ' + EGP)}${K('تسويات منتظرة', n0(k.pending_settlements) + ' (' + n0(k.pending_amount) + ' ' + EGP + ')')}</div>
  <h2 style="margin:8px 0">إجمالي كل عامل</h2>${workersTable(w || [])}`);
  bind();
}
const workersTable = w => `<div class="wrap"><table><tr><th>العامل</th><th>الدور</th><th>الحالة</th><th>طلبات مكتملة</th><th>القيمة</th><th>العمولة</th><th>الرصيد (كاش مستحق)</th></tr>${w.map(r => `<tr><td>${esc(r.worker)}</td><td>${ROLE[r.role]}</td><td><span class="tag ${r.active?'':'off'}">${r.active?'مفعّل':'متوقف'}</span></td><td>${n0(r.completed_n)}</td><td>${n0(r.value)} ${EGP}</td><td>${n0(r.commission)} ${EGP}</td><td>${n0(r.balance)} ${EGP}</td></tr>`).join('') || '<tr><td colspan="7">مفيش عمال</td></tr>'}</table></div>`;
async function vApprovals(){
  const [d, svc, st, nd] = await Promise.all([chk(sb.rpc('owner_proposals')), sb.from('services').select('id,name_ar,price').order('name_ar'), sb.from('app_settings').select('key,value').in('key', ['commission_pct','settle_threshold']), sb.rpc('owner_need')]);
  const need = Number(nd.data || 2);
  const list = d || [], services = svc.data || [], cfg = Object.fromEntries((st.data || []).map(r => [r.key, r.value]));
  const desc = p => p.kind === 'price' ? `سعر "${esc(p.target)}"` : KIND[p.kind];
  app.innerHTML = shell(`<div class="card" style="margin-bottom:14px"><h2 style="margin-top:0">اقتراح تغيير</h2>
  <div class="g">${need > 1 ? 'أي تغيير في الأسعار أو العمولة أو حد التسوية بيتطبق بعد موافقة 2 من 4 مالكين. اقتراحك بيتحسب موافقة منك.' : 'انت المالك الوحيد دلوقتي، فموافقتك لوحدها كفاية. أول ما يبقى فيه مالك تاني، التغيير هيحتاج موافقة 2.'}</div>
  <select class="in" id="pk"><option value="commission_pct">نسبة العمولة % (حاليًا ${esc(cfg.commission_pct)})</option><option value="settle_threshold">حد التسوية (حاليًا ${esc(cfg.settle_threshold)})</option><option value="price">سعر خدمة</option></select>
  <select class="in" id="ps" style="display:none">${services.map(s => `<option value="${s.id}">${esc(s.name_ar)} (${s.price})</option>`).join('')}</select>
  <input class="in" id="pv" type="number" min="0" placeholder="القيمة الجديدة" style="max-width:220px;display:inline-block">
  <button class="btn" id="pb" style="max-width:220px;display:inline-block">اقترح</button></div>
  <div class="wrap"><table><tr><th>التغيير</th><th>من ← إلى</th><th>اقترحه</th><th>وافق لحد دلوقتي</th><th>الحالة</th><th>الوقت</th><th></th></tr>
  ${list.map(p => `<tr><td>${desc(p)}</td><td>${n0(p.old_value)} ← <b>${n0(p.new_value)}</b></td><td>${esc(p.proposer)} <span class="g">(${ROLE[p.proposer_role]})</span></td><td>${esc(p.approvers || '-')} <span class="g">(${p.approvals}/${p.need || need})</span></td><td><span class="tag ${p.status==='pending'?'wait':p.status==='rejected'?'off':''}">${PST[p.status]}</span></td><td>${fmt(p.created_at)}</td><td>${p.status==='pending' ? `<button class="sm" data-ap="${p.id}">موافقة</button><button class="sm red" data-rj="${p.id}">رفض</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="7">مفيش اقتراحات</td></tr>'}</table></div>`);
  bind();
  $('#pk').onchange = () => { $('#ps').style.display = $('#pk').value === 'price' ? 'inline-block' : 'none'; };
  $('#pb').onclick = async () => { const kind = $('#pk').value, v = $('#pv').value; if (v === '') return toast('اكتب القيمة'); const r = await sb.rpc('propose_change', { p_kind:kind, p_target: kind === 'price' ? $('#ps').value : null, p_value:Number(v) }); if (r.error) return toast(r.error.message); toast(r.data === 'applied' ? 'اتطبق ✅' : 'اتبعت للموافقة'); vApprovals(); };
  const vote = async (id, ok) => { const r = await sb.rpc('vote_change', { p_id:id, p_approve:ok }); if (r.error) return toast(r.error.message); toast(r.data === 'applied' ? 'اتطبق ✅' : r.data === 'rejected' ? 'اترفض' : 'موافقتك اتسجلت، مستني مالك تاني'); vApprovals(); };
  document.querySelectorAll('[data-ap]').forEach(b => b.onclick = () => vote(b.dataset.ap, true));
  document.querySelectorAll('[data-rj]').forEach(b => b.onclick = () => vote(b.dataset.rj, false));
}
async function vOwners(){
  const d = await chk(sb.rpc('owner_owners')) || [];
  const act = d.filter(u => u.active).length, need = act >= 2 ? 2 : 1;
  app.innerHTML = shell(`<div class="g" style="margin-bottom:8px">${act} مالك مفعّل من 4. ${need > 1 ? 'الموافقة المطلوبة: 2.' : 'موافقة المالك الواحد كفاية دلوقتي.'}</div><div class="wrap"><table><tr><th>الاسم</th><th>الإيميل</th><th>الحالة</th><th>انضم</th></tr>${d.map(u => `<tr><td>${esc(u.full_name)}</td><td dir="ltr">${esc(u.email)}</td><td><span class="tag ${u.active?'':'off'}">${u.active?'مفعّل':'متوقف'}</span></td><td>${fmt(u.created_at)}</td></tr>`).join('')}</table></div>`);
  bind();
}
const fld = (l, inner) => `<label style="display:block;margin:8px 0"><span class="g">${l}</span>${inner}</label>`;
// ---------- accounts ----------
async function vAccounts(){
  const d = await chk(sb.rpc('owner_users', { p_q:fl.q || null, p_role:fl.role || null, p_status:fl.status || null })) || [];
  app.innerHTML = shell(`<div class="card" style="margin-bottom:12px"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
  <input class="in" id="fq" placeholder="بحث بالاسم أو الإيميل أو التليفون" value="${esc(fl.q)}" style="max-width:280px;display:inline-block">
  <select class="in" id="fr"><option value="">كل الأدوار</option>${oneOf(Object.entries(ROLE), fl.role)}</select>
  <select class="in" id="fs"><option value="">كل الحالات</option>${oneOf([['active','مفعّل'],['inactive','متوقف']], fl.status)}</select>
  <button class="sm" id="fgo">بحث</button><button class="sm" id="addu" style="margin-inline-start:auto">➕ إضافة حساب</button></div></div>
  <div class="g" style="margin-bottom:6px">${d.length} حساب</div>
  <div class="wrap"><table><tr><th>الاسم</th><th>الإيميل</th><th>التليفون</th><th>الدور</th><th>الحالة</th><th>طلبات</th><th>انضم</th><th>إجراءات</th></tr>
  ${d.map(u => { const own = u.role === 'owner'; return `<tr><td>${esc(u.full_name || '-')}</td><td dir="ltr">${esc(u.email)}</td><td dir="ltr">${esc(u.phone || '-')}</td><td>${ROLE[u.role]}</td><td><span class="tag ${u.active?'':'off'}">${u.active?'مفعّل':'متوقف'}</span></td><td>${n0(u.orders_n)}</td><td>${fmt(u.created_at)}</td><td>${own ? '<span class="g">مالك</span>' : `<button class="sm" data-ed="${u.id}">تعديل</button><button class="sm ${u.active?'gray':''}" data-tg="${u.id}" data-on="${u.active?1:0}">${u.active?'إيقاف':'تفعيل'}</button><button class="sm red" data-dl="${u.id}">حذف</button>`}</td></tr>`; }).join('') || '<tr><td colspan="8">مفيش حسابات</td></tr>'}</table></div>`);
  bind();
  const go = () => { fl.q = $('#fq').value.trim(); fl.role = $('#fr').value; fl.status = $('#fs').value; vAccounts(); };
  $('#fgo').onclick = go; $('#fr').onchange = go; $('#fs').onchange = go; $('#fq').onkeydown = e => { if (e.key === 'Enter') go(); };
  $('#addu').onclick = () => userForm(null);
  const byId = Object.fromEntries(d.map(u => [u.id, u]));
  document.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => userForm(byId[b.dataset.ed]));
  document.querySelectorAll('[data-tg]').forEach(b => b.onclick = async () => { const u = byId[b.dataset.tg], on = b.dataset.on === '1';
    if (on && !await confirmBox(`هتوقف حساب <b>${esc(u.full_name)}</b>؟ مش هيعرف يسجل دخول لحد ما تفعّله تاني.`, 'إيقاف الحساب')) return;
    const r = await rpc('owner_set_active', { p_user:u.id, p_active:!on }, on ? 'اتوقف' : 'اتفعّل ✅'); if (r.ok) { if (on && r.data?.live_orders) toast(`تنبيه: لسه عليه ${r.data.live_orders} طلب شغال، حوّله من تبويب الطلبات`); vAccounts(); } });
  document.querySelectorAll('[data-dl]').forEach(b => b.onclick = async () => { const u = byId[b.dataset.dl];
    if (!await confirmBox(`هتحذف حساب <b>${esc(u.full_name)}</b> (${esc(u.email)}) نهائيًا؟<br><span class="g">لو الحساب ليه طلبات قديمة، بنمسح بياناته الشخصية وبيفضل سجل الطلبات والمالية متسجل باسم "حساب محذوف". مينفعش الحذف لو عليه طلبات شغالة.</span>`, 'حذف نهائي')) return;
    const r = await rpc('owner_delete_user', { p_user:u.id }); if (r.ok) { toast(r.data === 'deleted' ? 'اتحذف' : 'اتحذف (سجل الطلبات القديمة اتحفظ باسم "حساب محذوف")'); vAccounts(); } });
}
function userForm(u){
  const m = modal(`<h3 style="margin-top:0">${u ? 'تعديل حساب' : 'إضافة حساب'}</h3>
  ${fld('الاسم', `<input class="in" id="un" value="${esc(u?.full_name || '')}">`)}${fld('الإيميل', `<input class="in" id="ue" type="email" dir="ltr" value="${esc(u?.email || '')}">`)}${fld('التليفون', `<input class="in" id="up" dir="ltr" value="${esc(u?.phone || '')}">`)}
  ${fld('الدور', `<select class="in" id="ur" style="width:100%">${oneOf(Object.entries(ROLE).filter(([k]) => k !== 'owner'), u?.role || 'nurse')}</select>`)}
  ${fld(u ? 'كلمة مرور جديدة (سيبها فاضية لو مش عايز تغيرها)' : 'كلمة المرور (8 حروف على الأقل)', `<input class="in" id="upw" type="text" dir="ltr" autocomplete="off">`)}
  <div class="g">تجريبي: متكتبش بيانات حقيقية.</div>
  <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px"><button class="sm gray" id="cx">رجوع</button><button class="sm" id="sv">${u ? 'حفظ' : 'إنشاء الحساب'}</button></div>`);
  m.querySelector('#cx').onclick = closeModal;
  m.querySelector('#sv').onclick = async () => {
    const name = m.querySelector('#un').value, em = m.querySelector('#ue').value, ph = m.querySelector('#up').value, role = m.querySelector('#ur').value, pw = m.querySelector('#upw').value;
    const r = u ? await rpc('owner_update_user', { p_user:u.id, p_name:name, p_phone:ph, p_email:em, p_role:role, p_password:pw || null }, 'اتحفظ ✅')
                : await rpc('owner_create_user', { p_email:em, p_password:pw, p_name:name, p_phone:ph, p_role:role }, 'اتعمل الحساب ✅');
    if (r.ok) { closeModal(); vAccounts(); } };
}
// ---------- orders ----------
async function vOrders(){
  const d = await chk(sb.rpc('owner_orders', { p_status:fl.ost || null, p_q:fl.oq || null })) || [];
  app.innerHTML = shell(`<div class="card" style="margin-bottom:12px"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
  <input class="in" id="oq" placeholder="بحث باسم المريض أو العامل أو الخدمة أو رقم الطلب" value="${esc(fl.oq)}" style="max-width:320px;display:inline-block">
  <select class="in" id="os"><option value="">كل الحالات</option>${oneOf(Object.entries(ST), fl.ost)}</select><button class="sm" id="ogo">بحث</button></div></div>
  <div class="wrap"><table><tr><th>الخدمة</th><th>الحالة</th><th>المريض</th><th>مقدم الخدمة</th><th>المبلغ</th><th>الدفع</th><th>الوقت</th><th></th></tr>${d.map(o => `<tr><td>${esc(o.service)}</td><td><span class="tag ${o.status==='cancelled'||o.status==='no_provider'?'off':o.status==='searching'?'wait':''}">${ST[o.status]}</span></td><td>${esc(o.patient)}</td><td>${esc(o.provider || '-')}</td><td>${o.total} ${EGP}</td><td>${PM[o.pay_method]}</td><td>${fmt(o.created_at)}</td><td><button class="sm" data-od="${o.id}">تفاصيل وتحكم</button></td></tr>`).join('') || '<tr><td colspan="8">مفيش طلبات</td></tr>'}</table></div>`);
  bind();
  const go = () => { fl.oq = $('#oq').value.trim(); fl.ost = $('#os').value; vOrders(); };
  $('#ogo').onclick = go; $('#os').onchange = go; $('#oq').onkeydown = e => { if (e.key === 'Enter') go(); };
  document.querySelectorAll('[data-od]').forEach(b => b.onclick = () => orderModal(b.dataset.od));
}
async function orderModal(id){
  const o = await chk(sb.rpc('owner_order_detail', { p_order:id })); if (!o) return;
  const live = LIVE.includes(o.status);
  const kv = (k, v) => `<div class="kv" style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid #edf2f2"><span class="g">${k}</span><b>${v}</b></div>`;
  const m = modal(`<h3 style="margin-top:0">${esc(o.service?.name)} <span class="tag ${o.status==='cancelled'||o.status==='no_provider'?'off':o.status==='searching'?'wait':''}">${ST[o.status]}</span></h3>
  <div class="g" dir="ltr" style="text-align:right">${o.id}</div>
  ${kv('المريض', esc(o.patient?.name || '-') + (o.patient?.phone ? ' · ' + esc(o.patient.phone) : ''))}${kv('مقدم الخدمة', o.provider ? esc(o.provider.name) + ' (' + ROLE[o.provider.role] + ')' : (o.offered_to ? 'عرض مبعوت لـ ' + esc(o.offered_to) : '-'))}${kv('العنوان', esc(o.address || '-'))}${kv('ملاحظات', esc(o.notes || '-'))}${kv('الدفع', PM[o.pay_method])}${kv('سعر الخدمة', o.service_price + ' ' + EGP)}${kv('رسوم إضافية', (o.fee_added || 0) + ' ' + EGP)}${kv('الإجمالي', o.total + ' ' + EGP)}${kv('غرامة الإلغاء', (o.cancel_fee || 0) + ' ' + EGP)}${kv('أُنشئ', fmt(o.created_at))}${kv('رسائل', n0(o.messages_n))}${o.ratings.length ? kv('التقييم', o.ratings.map(r => '⭐'.repeat(r.stars)).join(' ')) : ''}
  <h4 style="margin:12px 0 4px">سجل الحالات</h4>${o.events.map(e => `<div class="g">${fmt(e.at)} · ${ST[e.status]} ${e.by ? '· ' + esc(e.by) : ''} ${e.note ? '· ' + esc(e.note) : ''}</div>`).join('') || '<div class="g">-</div>'}
  <h4 style="margin:12px 0 4px">العروض</h4>${o.offers.map(f => `<div class="g">${fmt(f.at)} · ${esc(f.worker)} · ${esc(f.outcome)}</div>`).join('') || '<div class="g">-</div>'}
  <h4 style="margin:12px 0 4px">إجراءات المالك</h4>
  ${live ? `<div class="card" style="box-shadow:none;border:1px solid #dde"><b>تحويل لعامل تاني</b><div class="g">لو الطلب في الطريق أو وصل، العامل الجديد بيبدأ من "تم القبول". لو الخدمة شغالة بتفضل شغالة.</div><select class="in" id="rw" style="width:100%"><option value="">جاري تحميل العمال…</option></select><input class="in" id="rr" placeholder="السبب (اختياري)"><button class="sm" id="rb">تحويل الطلب</button></div>` : ''}
  ${o.status !== 'completed' ? `<div class="card" style="box-shadow:none;border:1px solid #dde;margin-top:8px"><b>تغيير الحالة بالقوة</b><select class="in" id="fs2" style="width:100%">${oneOf(Object.entries(ST).filter(([k]) => k !== o.status), '')}</select><input class="in" id="fr2" placeholder="السبب (اختياري)"><button class="sm" id="fb">تغيير الحالة</button>${live ? '<button class="sm red" id="cb">إلغاء الطلب</button>' : ''}</div>` : '<div class="g">الطلب المكتمل نهائي.</div>'}
  <div style="text-align:left;margin-top:12px"><button class="sm gray" id="cx">إغلاق</button></div>`);
  m.querySelector('#cx').onclick = closeModal;
  const done = () => { closeModal(); vOrders(); };
  if (live) {
    sb.rpc('owner_assignable_workers', { p_order:id }).then(({ data }) => { const sel = m.querySelector('#rw'); if (sel) sel.innerHTML = '<option value="">اختار العامل…</option>' + (data || []).map(w => `<option value="${w.id}">${esc(w.full_name)} (${ROLE[w.role]})${w.busy ? ' - مشغول' : ''}</option>`).join(''); });
    m.querySelector('#rb').onclick = async () => { const w = m.querySelector('#rw'); if (!w.value) return toast('اختار العامل'); const nm = w.options[w.selectedIndex].text;
      if (!await confirmBox(`تحوّل الطلب لـ <b>${esc(nm)}</b>؟ العامل الحالي هيتشال من الطلب.`, 'تحويل', false)) return;
      const r = await rpc('owner_reassign_order', { p_order:id, p_worker:w.value, p_reason:m.querySelector('#rr').value }, 'اتحوّل ✅'); if (r.ok) done(); };
  }
  const fb = m.querySelector('#fb');
  if (fb) fb.onclick = async () => { const st = m.querySelector('#fs2').value; if (!await confirmBox(`تغيّر حالة الطلب إلى <b>${ST[st]}</b> بالقوة؟`, 'تغيير', st === 'cancelled')) return; const r = await rpc('owner_force_status', { p_order:id, p_status:st, p_reason:m.querySelector('#fr2').value }, 'اتغيرت الحالة ✅'); if (r.ok) done(); };
  const cb = m.querySelector('#cb');
  if (cb) cb.onclick = async () => { if (!await confirmBox('تلغي الطلب ده؟ مفيش غرامة هتتحسب على المريض.', 'إلغاء الطلب')) return; const r = await rpc('owner_force_status', { p_order:id, p_status:'cancelled', p_reason:m.querySelector('#fr2').value || 'إلغاء من المالك' }, 'اتلغى'); if (r.ok) done(); };
}
// ---------- workers & wallets ----------
async function vWorkers(){
  const w = await chk(sb.rpc('owner_workers_full')) || [];
  app.innerHTML = shell(`<div class="g" style="margin-bottom:8px">الرصيد = الكاش المستحق للمنصة (الغرامات بتزوده). التفعيل والإيقاف من تبويب الحسابات.</div><div class="wrap"><table><tr><th>العامل</th><th>الدور</th><th>الحالة</th><th>طلبات مكتملة</th><th>القيمة</th><th>الرصيد</th><th>غرامات سارية</th><th></th></tr>${w.map(r => `<tr><td>${esc(r.worker)}</td><td>${ROLE[r.role]}</td><td><span class="tag ${r.active?'':'off'}">${r.active?'مفعّل':'متوقف'}</span></td><td>${n0(r.completed_n)}</td><td>${n0(r.value)} ${EGP}</td><td>${n0(r.balance)} ${EGP}</td><td>${r.penalties > 0 ? `<span class="tag off">${n0(r.penalties)} ${EGP}</span>` : '-'}</td><td><button class="sm" data-w="${r.id}">المحفظة والغرامات</button></td></tr>`).join('') || '<tr><td colspan="8">مفيش عمال</td></tr>'}</table></div>`);
  bind();
  const byId = Object.fromEntries(w.map(r => [r.id, r]));
  document.querySelectorAll('[data-w]').forEach(b => b.onclick = () => walletModal(byId[b.dataset.w]));
}
async function walletModal(w){
  const e = await chk(sb.rpc('owner_wallet', { p_worker:w.id })) || [];
  const bal = e.reduce((a, x) => a + Number(x.amount), 0);
  const m = modal(`<h3 style="margin-top:0">${esc(w.worker)} · ${ROLE[w.role]}</h3><div class="g">الرصيد الحالي: <b>${n0(bal)} ${EGP}</b></div>
  <div class="card" style="box-shadow:none;border:1px solid #dde;margin:10px 0"><b>إضافة غرامة</b><input class="in" id="pa" type="number" min="1" placeholder="المبلغ"><input class="in" id="pr" placeholder="السبب (مطلوب)"><button class="sm red" id="pb">إضافة الغرامة</button></div>
  <div class="card" style="box-shadow:none;border:1px solid #dde;margin:10px 0"><b>تعديل الرصيد</b><div class="g">موجب = بيزود المستحق على العامل، سالب = بيقلله.</div><input class="in" id="aa" type="number" placeholder="المبلغ (+ أو -)"><input class="in" id="ar" placeholder="السبب (مطلوب)"><button class="sm" id="ab">تسجيل التعديل</button></div>
  <h4 style="margin:10px 0 4px">آخر الحركات</h4><div class="wrap"><table><tr><th>النوع</th><th>المبلغ</th><th>السبب</th><th>الوقت</th><th></th></tr>${e.map(x => `<tr><td>${WK[x.kind] || x.kind}</td><td>${n0(x.amount)}</td><td>${esc(x.note || '-')}</td><td>${fmt(x.at)}</td><td>${x.kind === 'penalty' ? (x.voided_at ? '<span class="g">اتشالت</span>' : `<button class="sm gray" data-rp="${x.id}">إزالة</button>`) : ''}</td></tr>`).join('') || '<tr><td colspan="5">مفيش حركات</td></tr>'}</table></div>
  <div style="text-align:left;margin-top:12px"><button class="sm gray" id="cx">إغلاق</button></div>`);
  m.querySelector('#cx').onclick = () => { closeModal(); vWorkers(); };
  const reopen = () => { closeModal(); walletModal(w); };
  m.querySelector('#pb').onclick = async () => { const a = Number(m.querySelector('#pa').value), rs = m.querySelector('#pr').value; if (!(a > 0)) return toast('اكتب مبلغ'); if (!rs.trim()) return toast('اكتب السبب');
    if (!await confirmBox(`تضيف غرامة <b>${n0(a)} ${EGP}</b> على ${esc(w.worker)}؟<br>السبب: ${esc(rs)}`, 'إضافة الغرامة')) return;
    const r = await rpc('owner_add_penalty', { p_worker:w.id, p_amount:a, p_reason:rs }, 'اتضافت الغرامة'); if (r.ok) reopen(); };
  m.querySelector('#ab').onclick = async () => { const a = Number(m.querySelector('#aa').value), rs = m.querySelector('#ar').value; if (!a) return toast('اكتب مبلغ'); if (!rs.trim()) return toast('اكتب السبب');
    if (!await confirmBox(`تعدّل رصيد ${esc(w.worker)} بمقدار <b>${a > 0 ? '+' : ''}${n0(a)} ${EGP}</b>؟<br>السبب: ${esc(rs)}`, 'تسجيل', false)) return;
    const r = await rpc('owner_adjust_wallet', { p_worker:w.id, p_amount:a, p_reason:rs }, 'اتسجل التعديل'); if (r.ok) reopen(); };
  document.querySelectorAll('[data-rp]').forEach(b => b.onclick = async () => { if (!await confirmBox('تشيل الغرامة دي من على العامل؟', 'إزالة الغرامة', false)) return; const r = await rpc('owner_remove_penalty', { p_entry:Number(b.dataset.rp), p_reason:null }, 'اتشالت الغرامة ✅'); if (r.ok) reopen(); });
}
// ---------- services ----------
async function vServices(){
  const d = await chk(sb.rpc('owner_services')) || [];
  app.innerHTML = shell(`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><div class="g">تعديل السعر بيمشي على نظام الموافقات (مع مالك واحد بيتطبق فورًا). الخدمة اللي ليها طلبات قديمة بتتوقف بدل ما تتمسح.</div><button class="sm" id="adds">➕ إضافة خدمة</button></div>
  <div class="wrap"><table><tr><th>الخدمة</th><th>النوع</th><th>الدور</th><th>السعر</th><th>الحالة</th><th>طلبات</th><th></th></tr>${d.map(s => `<tr><td>${esc(s.name_ar)}<div class="g">${esc(s.name_en || '')}${s.description ? ' · ' + esc(s.description) : ''}</div></td><td>${MODE[s.mode] || s.mode}${s.specialty ? ' · ' + esc(s.specialty) : ''}</td><td>${ROLE[s.profession]}</td><td>${n0(s.price)} ${EGP}</td><td><span class="tag ${s.active?'':'off'}">${s.active?'ظاهرة':'مخفية'}</span></td><td>${n0(s.orders_n)}</td><td><button class="sm" data-se="${s.id}">تعديل</button><button class="sm red" data-sd="${s.id}">حذف</button></td></tr>`).join('')}</table></div>`);
  bind();
  const byId = Object.fromEntries(d.map(s => [s.id, s]));
  $('#adds').onclick = () => svcForm(null);
  document.querySelectorAll('[data-se]').forEach(b => b.onclick = () => svcForm(byId[b.dataset.se]));
  document.querySelectorAll('[data-sd]').forEach(b => b.onclick = async () => { const s = byId[b.dataset.sd];
    if (!await confirmBox(`تحذف خدمة <b>${esc(s.name_ar)}</b>؟${s.orders_n > 0 ? '<br><span class="g">عليها طلبات قديمة، فهتتخفي من تطبيق المريض بس سجل الطلبات هيفضل.</span>' : ''}`, 'حذف')) return;
    const r = await rpc('owner_delete_service', { p_id:s.id }); if (r.ok) { toast(r.data === 'deleted' ? 'اتحذفت' : 'اتخفت (عليها طلبات قديمة)'); vServices(); } });
}
function svcForm(s){
  const m = modal(`<h3 style="margin-top:0">${s ? 'تعديل خدمة' : 'إضافة خدمة'}</h3>
  ${fld('الاسم بالعربي', `<input class="in" id="sa" value="${esc(s?.name_ar || '')}">`)}${fld('الاسم بالإنجليزي', `<input class="in" id="se" dir="ltr" value="${esc(s?.name_en || '')}">`)}${fld('الوصف', `<textarea class="in" id="sdsc" rows="2">${esc(s?.description || '')}</textarea>`)}
  ${fld('الدور', `<select class="in" id="sp" style="width:100%">${oneOf(WROLES.map(r => [r, ROLE[r]]), s?.profession || 'nurse')}</select>`)}${fld('النوع', `<select class="in" id="sm" style="width:100%">${oneOf(Object.entries(MODE), s?.mode || 'visit')}</select>`)}${fld('التخصص (اختياري)', `<input class="in" id="ss" value="${esc(s?.specialty || '')}">`)}
  ${fld(`السعر (${EGP})`, `<input class="in" id="spr" type="number" min="0" value="${s ? s.price : ''}">`)}${fld('الحالة', `<select class="in" id="sac" style="width:100%">${oneOf([['true','ظاهرة للمرضى'],['false','مخفية']], s ? String(s.active) : 'true')}</select>`)}
  <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px"><button class="sm gray" id="cx">رجوع</button><button class="sm" id="sv">حفظ</button></div>`);
  m.querySelector('#cx').onclick = closeModal;
  m.querySelector('#sv').onclick = async () => { const g = i => m.querySelector(i).value;
    const r = await rpc('owner_save_service', { p_id:s?.id || null, p_profession:g('#sp'), p_specialty:g('#ss'), p_mode:g('#sm'), p_name_ar:g('#sa'), p_name_en:g('#se'), p_description:g('#sdsc'), p_price:g('#spr') === '' ? null : Number(g('#spr')), p_active:g('#sac') === 'true' });
    if (r.ok) { toast(r.data === 'price_pending' ? 'اتحفظ، والسعر مستني الموافقات' : 'اتحفظ ✅'); closeModal(); vServices(); } };
}
boot();
