import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
const sb = createClient('https://vymyepzpdpnubdictoae.supabase.co', 'sb_publishable_zOIb3O7Ju8-i_42jols4Aw_F6A3AXsb');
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
const chk = async p => { const { data, error } = await p; if (error) { toast(error.message); return null; } return data; };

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
  if (!me || me.role !== 'owner' || me.active === false) { await sb.auth.signOut(); return viewLogin('الحساب ده مش حساب مالك.'); }
  render();
  timer = setInterval(() => { if (!document.hidden && !document.activeElement?.matches?.('input,select')) render(); }, 10000);
}
async function boot(){
  const { data } = await sb.auth.getSession(); session = data.session;
  sb.auth.onAuthStateChange((ev, s) => { const had = !!session; session = s; if (!!s !== had) start(); });
  start();
}
const shell = body => `<div class="wide"><div style="display:flex;justify-content:space-between;align-items:center"><h1 style="margin:0">👑 المالك</h1><span class="g">${esc(me.full_name || '')} <button class="sm gray" id="lo">خروج</button></span></div>
<div class="nav">${[['overview','📊 النظرة المالية'],['approvals','✅ الموافقات'],['owners','👥 المالكين'],['orders','📋 الطلبات'],['workers','🩺 العمال']].map(([k,l]) => `<button class="${tab===k?'on':''}" data-t="${k}">${l}</button>`).join('')}</div>${body}
<div class="g" style="margin-top:14px">تجريبي: الدفع محاكاة ومفيش أرقام تحويل حقيقية. موقع العمال محاكى. الإيميلات والأسماء الحقيقية مقنّعة في النسخة التجريبية.</div></div>`;
function bind(){ document.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tab = b.dataset.t; render(); }); $('#lo').onclick = () => sb.auth.signOut().then(() => location.reload()); }
function render(){ return ({ overview:vOverview, approvals:vApprovals, owners:vOwners, orders:vOrders, workers:vWorkers })[tab](); }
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
async function vOrders(){
  const d = await chk(sb.rpc('admin_orders')) || [];
  app.innerHTML = shell(`<div class="g" style="margin-bottom:8px">عرض فقط. الإجراءات من تطبيق الأدمن.</div><div class="wrap"><table><tr><th>الخدمة</th><th>الحالة</th><th>المريض</th><th>مقدم الخدمة</th><th>المبلغ</th><th>الدفع</th><th>العمولة</th><th>الوقت</th></tr>${d.map(o => `<tr><td>${esc(o.service)}</td><td><span class="tag ${o.status==='cancelled'||o.status==='no_provider'?'off':o.status==='searching'?'wait':''}">${ST[o.status]}</span></td><td>${esc(o.patient)}</td><td>${esc(o.provider || '-')}</td><td>${o.total} ${EGP}</td><td>${PM[o.pay_method]}</td><td>${o.commission != null ? o.commission + ' ' + EGP : '-'}</td><td>${fmt(o.created_at)}</td></tr>`).join('')}</table></div>`);
  bind();
}
async function vWorkers(){
  const w = await chk(sb.rpc('owner_workers')) || [];
  app.innerHTML = shell(`<div class="g" style="margin-bottom:8px">عرض فقط. التفعيل والإيقاف من تطبيق الأدمن.</div>${workersTable(w)}`);
  bind();
}
boot();
