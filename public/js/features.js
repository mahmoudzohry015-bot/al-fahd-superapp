/* ==========================================================================
   Super-App Features: Live GPS Radar, Chat/Voice/Masked Call, Spin Wheel,
   VIP Tiers, Referrals, Group Cart, Voice Search, AI Chatbot, Reviews
   ========================================================================== */

// ===== Feature 2, 10, 11: My Orders + Live GPS Captain Radar + Reorder + Chat =====
async function loadMyOrders(silentHomeSync = false) {
  try {
    const r = await api(`/api/my?cid=${encodeURIComponent(STATE.cid)}`);
    STATE.myOrders = r.orders || [];
    renderMyOrders();
    if (typeof renderQuickReorder === 'function') renderQuickReorder();
  } catch {}
}

function renderMyOrders() {
  const list = STATE.myOrders || [];
  const activeCount = list.filter(o => o.status === 'new' || o.status === 'accepted').length;
  const nb = $('myNb');
  if (nb) {
    nb.textContent = activeCount;
    nb.classList.toggle('hide', activeCount === 0);
  }
  const box = $('myList');
  if (!box) return;
  if (!list.length) {
    box.innerHTML = `<div class="fcard" style="text-align:center;padding:36px 16px"><div style="font-size:44px">🛵</div><div style="font-weight:900;margin-top:8px">لا توجد طلبات حتى الآن</div></div>`;
    return;
  }

  const stMap = { new: ['في انتظار تأكيد المطعم', 'b-new'], accepted: ['المطعم أكد الطلب وبيدهّز', 'b-acc'], done: ['تم الاستلام بنجاح', 'b-done'], cancel: ['ملغي', 'b-cancel'] };
  box.innerHTML = list.map(o => {
    const [stLbl, stCls] = stMap[o.status] || stMap.new;
    const isTrackable = o.status === 'accepted';
    const stepIdx = o.status === 'done' ? 3 : o.status === 'accepted' ? 2 : 1;
    const stObj = STATE.stores.find(s => s.id === o.storeId);
    const stPhone = o.storePhone || stObj?.phone || '01024713976';
    return `
      <div class="fcard">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">
          <div>
            <div style="font-weight:900;font-size:15.5px">${esc(o.restaurant)}</div>
            <div style="font-size:11.5px;color:var(--muted)">${new Date(o.created_at).toLocaleString('ar-EG')} • ${esc(o.paymentMethod === 'cash' || !o.paymentMethod ? 'الدفع عند الاستلام' : o.paymentMethod)}</div>
          </div>
          <span class="badge ${stCls}">${stLbl}</span>
        </div>
        ${o.status !== 'cancel' ? `
          <div class="ord-stepper">
            <div class="ord-step ${stepIdx >= 1 ? 'on' : ''}">1️⃣ واتساب المطعم</div>
            <div class="ord-step ${stepIdx >= 2 ? 'on' : ''}">2️⃣ تأكيد وتجهيز</div>
            <div class="ord-step ${stepIdx >= 3 ? 'on' : ''}">3️⃣ الاستلام</div>
          </div>
        ` : ''}
        <div style="font-size:13px;margin:8px 0;line-height:1.6">${esc(o.items || o.notes)}</div>
        <div style="display:flex;gap:12px;font-size:13px;font-weight:800;flex-wrap:wrap">
          <span>الإجمالي: <b style="color:var(--brand)">${fmt(o.totalDue || o.price)} ج</b></span>
          ${o.fee ? `<span style="color:var(--muted)">توصيل: ${fmt(o.fee)} ج</span>` : ''}
          ${o.savings > 0 ? `<span style="color:var(--green)">خصم الكود: -${fmt(o.savings)} ج</span>` : ''}
        </div>
        <div style="font-size:11.5px;color:var(--muted);margin-top:6px;background:var(--bg);padding:8px 10px;border-radius:10px;line-height:1.5">
          📌 المطعم بيتواصل معاك على رقمك (<b dir="ltr">${esc(o.phone || STATE.profile.phone || '')}</b>) أو بالرد على واتساب لتأكيد خروج الدليفري.
        </div>

        ${isTrackable ? `
          <div class="radar-box" id="radar-${o.id}" style="margin-top:8px">
            <div class="radar-grid"></div>
            <svg viewBox="0 0 320 200" style="position:absolute;inset:0;width:100%;height:100%">
              <path d="M 45 150 Q 160 55 275 55" stroke="#3b82f6" stroke-width="3" stroke-dasharray="6 5" fill="none"/>
            </svg>
            <div style="position:absolute;left:12%;bottom:18%;font-size:22px" title="المطعم">🏪</div>
            <div style="position:absolute;right:12%;top:20%;font-size:22px" title="منزلك">🏠</div>
            <div class="radar-pulse" id="pulse-${o.id}" style="left:55%;top:45%"></div>
            <div id="capPin-${o.id}" style="position:absolute;left:55%;top:45%;transform:translate(-50%,-50%);font-size:26px;transition:all 1.5s linear">🛵</div>
            <div style="position:absolute;bottom:8px;left:8px;right:8px;background:rgba(15,23,42,0.85);color:#fff;padding:7px 12px;border-radius:12px;display:flex;justify-content:space-between;font-size:12px;font-weight:800">
              <span>📡 ${esc(o.courier || 'المطعم يجهز طلبك')}</span>
              <span id="eta-${o.id}" style="color:#22c55e">الوقت المتوقع: ${o.etaMinutes || 20} دقيقة</span>
            </div>
          </div>
        ` : ''}

        <div style="display:flex;gap:7px;margin-top:10px;flex-wrap:wrap">
          <button class="chip on" onclick="resendOrderToWhatsapp('${o.id}')">📲 واتساب المطعم</button>
          <button class="chip" onclick="openExternalLink('tel:${esc(stPhone)}')">📞 اتصل (${esc(stPhone)})</button>
          ${o.status === 'new' ? `<button class="chip" style="border-color:var(--green);color:var(--green)" onclick="updateOrderCustomerStatus('${o.id}','accepted')">✅ المطعم أكد</button>` : ''}
          ${o.status === 'accepted' ? `<button class="chip" style="border-color:var(--green);color:var(--green)" onclick="updateOrderCustomerStatus('${o.id}','done')">🎉 استلمت الطلب</button>` : ''}
          ${o.storeId && o.storeId !== 'rides' ? `<button class="chip" onclick="reorderOneClick('${o.id}')">🔁 أعد الطلب</button>` : ''}
        </div>
      </div>
    `;
  }).join('');
}

async function updateOrderCustomerStatus(oid, status) {
  try {
    await api(`/api/orders/${oid}/customer-status`, 'POST', { cid: STATE.cid, status });
    toast(status === 'accepted' ? '✅ تم تحديث الحالة: المطعم أكد الطلب وبيدهّز الآن' : '🎉 بالهنا والشفا! تم إغلاق الطلب كمُستلم');
    await loadMyOrders();
  } catch (e) {
    toast(e.message || 'تعذر تحديث حالة الطلب');
  }
}

function resendOrderToWhatsapp(oid) {
  const o = STATE.myOrders.find(x => x.id === oid);
  if (!o) return;
  const st = STATE.stores.find(s => s.id === o.storeId);
  const url = typeof buildRestaurantWaInvoiceUrl === 'function'
    ? buildRestaurantWaInvoiceUrl(o, st?.phone || '01024713976', '')
    : `https://wa.me/${formatEgyptWaPhone(st?.phone || '01024713976')}?text=${encodeURIComponent(o.items || '')}`;
  openExternalLink(url);
}

function updateRadarPins(activeList) {
  for (const o of activeList) {
    const pin = $('capPin-' + o.id);
    const pulse = $('pulse-' + o.id);
    const eta = $('eta-' + o.id);
    if (!pin) continue;
    // Map lat/lng progress smoothly between 20% and 82%
    const prog = Math.max(0.18, Math.min(0.84, 1 - ((o.etaMinutes || 10) / 22)));
    const leftPct = Math.round(18 + prog * 66);
    const topPct = Math.round(70 - prog * 45);
    pin.style.left = leftPct + '%';
    pin.style.top = topPct + '%';
    if (pulse) { pulse.style.left = leftPct + '%'; pulse.style.top = topPct + '%'; }
    if (eta) eta.textContent = `الوقت المتوقع: ${o.etaMinutes || 1} دقيقة`;
  }
}

// Feature 10: 1-Click Reorder
function reorderOneClick(oid) {
  const o = STATE.myOrders.find(x => x.id === oid);
  if (!o) return;
  if (o.lines) {
    try {
      const parsed = JSON.parse(o.lines);
      STATE.carts = parsed;
      saveCartsState();
      toast('تمت إعادة تحميل أصناف الطلب في السلة بنقرة واحدة 🔁');
      openCart();
      return;
    } catch {}
  }
  if (o.storeId) openStore(o.storeId);
}

// Feature 11: In-App Live Chat, Voice Notes & Masked Calling
function openOrderChat(oid) {
  const o = STATE.myOrders.find(x => x.id === oid) || { id: oid, restaurant: 'الطلب', chat: [] };
  const msgs = (o.chat || []).map(c => `
    <div style="padding:8px 12px;border-radius:14px;margin:6px 0;max-width:85%;${c.sender === 'customer' ? 'margin-inline-start:auto;background:var(--brand);color:#fff' : 'background:var(--bg);border:1px solid var(--line)'}">
      <div style="font-size:10.5px;opacity:0.8;font-weight:800">${esc(c.name)}</div>
      <div style="font-size:13.5px;margin-top:2px">${c.voiceDuration ? `🎙️ رسالة صوتية (${c.voiceDuration} ثانية) ▶` : esc(c.text)}</div>
    </div>
  `).join('');

  openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
      <h3 style="font-weight:900;margin:0">💬 تواصل مباشر — ${esc(o.restaurant)}</h3>
      <button onclick="closeModal()" style="border:none;background:var(--bg);width:32px;height:32px;border-radius:50%;font-weight:900;cursor:pointer">✕</button>
    </div>
    <div id="ordChatLog" style="max-height:260px;overflow-y:auto;padding:4px">${msgs || '<div style="text-align:center;color:var(--muted);padding:20px">ابدأ المحادثة مع الكابتن أو الدعم</div>'}</div>
    <div style="display:flex;gap:6px;margin-top:10px">
      <button class="chip" id="recVoiceBtn" onclick="sendSimulatedVoice('${oid}')">🎙️ بصمة صوت</button>
      <input id="ordChatIn" placeholder="اكتب رسالتك..." onkeydown="if(event.key==='Enter')sendOrderChat('${oid}')">
      <button class="btn" style="width:76px;margin:0" onclick="sendOrderChat('${oid}')">إرسال</button>
    </div>
  `);
}

async function sendOrderChat(oid) {
  const text = ($('ordChatIn')?.value || '').trim();
  if (!text) return;
  await api(`/api/orders/${oid}/chat`, 'POST', { sender: 'customer', name: STATE.profile.name || 'العميل', text });
  await loadMyOrders();
  openOrderChat(oid);
}

async function sendSimulatedVoice(oid) {
  const sec = Math.floor(3 + Math.random() * 8);
  await api(`/api/orders/${oid}/chat`, 'POST', { sender: 'customer', name: STATE.profile.name || 'العميل', text: 'رسالة صوتية', voiceDuration: sec });
  toast(`تم إرسال رسالة صوتية (${sec} ث) 🎙️`);
  await loadMyOrders();
  openOrderChat(oid);
}

function openMaskedCall(target) {
  openModal(`
    <div style="text-align:center;padding:18px 10px">
      <div style="width:76px;height:76px;border-radius:50%;background:var(--green-soft);color:var(--green);display:flex;align-items:center;justify-content:center;font-size:34px;margin:0 auto 12px;animation:pulseGlow 1.5s infinite">📞</div>
      <h3 style="font-weight:900">اتصال مشفّر (Masked Calling)</h3>
      <p style="font-size:13px;color:var(--muted);margin:6px 0 14px">يتم الاتصال بـ <b>${esc(target)}</b> عبر بدالة أوردرك الآمنة لحماية خصوصية رقمك الشخصي</p>
      <div style="font-weight:900;color:var(--green);margin-bottom:14px">🔒 جاري الربط عبر رقم وسيط: 010-XXXX-976</div>
      <button class="btn" style="background:var(--red)" onclick="closeModal()">إنهاء المكالمة</button>
    </div>
  `);
}

// ===== Feature 4: Daily Spin-the-Wheel & Gamification =====
const WHEEL_LABELS = ['رصيد 15 ج', 'خصم 10%', 'توصيل مجاني', 'رصيد 25 ج', 'خصم 20%', 'رصيد 10 ج'];
function openSpinWheel() {
  openModal(`
    <div style="text-align:center">
      <h3 style="font-weight:900">🎡 عجلة الحظ اليومية من أوردرك</h3>
      <p style="font-size:12.5px;color:var(--muted);margin-top:4px">لف العجلة مرة كل يوم واكسب رصيد محفظة أو كوبونات خصم فورية!</p>
      <div class="wheel-wrap">
        <div class="wheel-pointer"></div>
        <div class="wheel-disc" id="wheelDisc"></div>
      </div>
      <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-bottom:12px">
        ${WHEEL_LABELS.map(l => `<span class="chip" style="font-size:11px">${l}</span>`).join('')}
      </div>
      <button class="btn" id="spinBtn" onclick="runSpinWheel()">🎯 لف العجلة الآن!</button>
    </div>
  `);
}

async function runSpinWheel() {
  const btn = $('spinBtn');
  if (btn) btn.disabled = true;
  try {
    const r = await api('/api/spin', 'POST', { cid: STATE.cid, phone: STATE.profile.phone || STATE.cid });
    const angle = 1440 + (r.idx * 60) + 30;
    $('wheelDisc').style.transform = `rotate(${angle}deg)`;
    setTimeout(async () => {
      await refreshWallet();
      toast(`🎉 مبروك! كسبت: ${r.prize.label}` + (r.prize.code ? ` (انسخ الكود وأدخله يدوياً في السلة: ${r.prize.code})` : ''));
      if (btn) { btn.disabled = false; btn.textContent = `مبروك: ${r.prize.label} 🎉`; }
    }, 4300);
  } catch (e) {
    toast(e.message || 'استخدمت لفتك النهارده');
    if (btn) btn.disabled = false;
  }
}

// ===== Feature 1, 6, 7: Wallet, VIP Tiers, Viral Referral =====
function openWalletModal() {
  refreshWallet();
  const w = STATE.wallet;
  openModal(`
    <div style="text-align:center">
      <div style="font-size:12.5px;color:var(--muted);font-weight:800">رصيد محفظة أوردرك والكاش باك</div>
      <div style="font-size:36px;font-weight:900;color:var(--brand);margin:4px 0">${fmt(w.balance)} ج</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0">
        <div class="stat-card"><div class="stat-v" style="color:var(--green)">${fmt(w.totalSaved || 0)} ج</div><div class="stat-l">إجمالي توفيرك</div></div>
        <div class="stat-card"><div class="stat-v" style="color:var(--purple)">${fmt(w.totalCashback || 0)} ج</div><div class="stat-l">كاش باك مكتسب</div></div>
      </div>
      <p style="font-size:12.5px;color:var(--muted);line-height:1.7">تكسب كاش باك تلقائي مع كل طلب مكتمل، ويمكنك خصم الرصيد مباشرة في السلة الموحدة.</p>
      <button class="btn" onclick="closeModal();openSpinWheel()">🎡 اكسب رصيد مجاني من عجلة الحظ</button>
    </div>
  `);
}

function openVipModal() {
  const w = STATE.wallet;
  const tiers = [
    { name: 'Bronze', min: 0, perk: 'كاش باك 3% + خصومات المتاجر الحصرية' },
    { name: 'Silver', min: 600, perk: 'كاش باك 4% + أولوية في التوصيل' },
    { name: 'Gold', min: 1800, perk: 'أولوية قصوى في تجهيز الطلبات' },
    { name: 'Orderak Black VIP', min: 4000, perk: 'دعم فوري خاص وأولوية في التوصيل' }
  ];
  openModal(`
    <h3 style="font-weight:900;margin-bottom:8px">👑 نادي الولاء — أوردرك VIP</h3>
    <div class="fcard" style="margin:0 0 12px;background:linear-gradient(135deg,#111827,#291a10);color:#fff">
      <div>مستواك الحالي: <b style="color:#fbbf24">${esc(w.tier || 'Bronze')}</b></div>
      <div style="font-size:12px;opacity:0.85;margin-top:4px">إجمالي إنفاقك: ${fmt(w.totalSpent || 0)} ج • الطلبات: ${w.totalOrders || 0}</div>
    </div>
    ${tiers.map(t => `
      <div style="padding:10px;border:1.5px solid ${w.tier === t.name ? '#fbbf24' : 'var(--line)'};border-radius:14px;margin-bottom:8px">
        <div style="display:flex;justify-content:space-between"><b>${t.name}</b><span style="font-size:11.5px;color:var(--muted)">من ${t.min} ج</span></div>
        <div style="font-size:12px;color:var(--muted);margin-top:3px">${t.perk}</div>
      </div>
    `).join('')}
  `);
}

function openReferralModal() {
  const code = STATE.wallet.referralCode || ('ORD' + STATE.cid.slice(-4).toUpperCase());
  openModal(`
    <div style="text-align:center">
      <h3>🤝 ادعُ أصحابك واكسب 25 ج لكل دعوة</h3>
      <p style="font-size:12.5px;color:var(--muted);margin:6px 0 12px">شارك كودك مع أصدقائك، أو فعّل كود صديقك واحصلوا معاً على رصيد فوري في المحفظة!</p>
      <div style="font-size:26px;font-weight:900;letter-spacing:3px;color:var(--brand);padding:12px;background:var(--bg);border-radius:14px;border:1.5px dashed var(--brand)">${esc(code)}</div>
      <button class="btn" onclick="navigator.clipboard?.writeText('${code}');toast('تم نسخ كود الدعوة 📋')">📋 نسخ كود الدعوة</button>
      <label style="text-align:right">هل لديك كود دعوة من صديق؟</label>
      <div style="display:flex;gap:8px">
        <input id="refIn" placeholder="أدخل كود الصديق">
        <button class="chip on" onclick="claimReferral()">تفعيل</button>
      </div>
    </div>
  `);
}

async function claimReferral() {
  const refCode = ($('refIn')?.value || '').trim().toUpperCase();
  if (!refCode) return;
  try {
    const r = await api('/api/wallet', 'POST', { action: 'referral', phone: STATE.profile.phone || STATE.cid, refCode });
    await refreshWallet();
    toast(`تم شحن ${r.reward} ج في محفظتك! 🎉`);
    closeModal();
  } catch (e) { toast(e.message); }
}

// ===== Feature 14: Group Ordering Cart Link =====
async function openGroupCartModal() {
  if (!STATE.groupCartId) {
    openModal(`
      <h3 style="font-weight:900">👥 الطلب الجماعي المشترك</h3>
      <p style="font-size:12.5px;color:var(--muted);margin:6px 0 12px">أنشئ رابط سلة مشتركة وابعثه لصحابك في الشغل أو البيت عشان كل واحد يضيف وجبته في طلب واحد!</p>
      <button class="btn" onclick="createGroupCart()">🚀 إنشاء رابط طلب جماعي الآن</button>
    `);
    return;
  }
  try {
    const r = await api('/api/group-cart/' + STATE.groupCartId);
    const g = r.groupCart;
    const shareUrl = `${location.origin}/?group=${g.id}`;
    openModal(`
      <h3 style="font-weight:900">👥 سلة المجموعة (${esc(g.hostName)})</h3>
      <div style="font-size:12px;color:var(--muted);margin:4px 0 10px">المشاركون: ${g.participants.map(p => esc(p.name)).join('، ')}</div>
      <div style="padding:10px;background:var(--bg);border-radius:12px;font-size:12px;word-break:break-all;margin-bottom:10px">${esc(shareUrl)}</div>
      <div style="display:flex;gap:8px">
        <button class="btn" style="margin:0;flex:1" onclick="navigator.clipboard?.writeText('${shareUrl}');toast('تم نسخ رابط المجموعة 📋')">📋 نسخ الرابط</button>
        <button class="btn green" style="margin:0;flex:1" onclick="mergeGroupCartToMine('${g.id}')">دمج بالسلة وطلب</button>
      </div>
    `);
  } catch {
    STATE.groupCartId = null;
    openGroupCartModal();
  }
}

async function createGroupCart() {
  const r = await api('/api/group-cart', 'POST', { hostName: STATE.profile.name || 'مضيف أوردرك', carts: STATE.carts });
  STATE.groupCartId = r.groupCart.id;
  openGroupCartModal();
}

async function mergeGroupCartToMine(gid) {
  const r = await api('/api/group-cart/' + gid);
  Object.assign(STATE.carts, r.groupCart.carts || {});
  saveCartsState();
  closeModal();
  openCart();
}

// ===== Feature 25 + Pro 1: Smart GPS Address Auto-Detect & Landmark Helper =====
function openAddressPicker() {
  openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
      <h3 style="font-weight:900;margin:0">📍 العناوين والمناطق (كتابة حرة)</h3>
      <button onclick="closeModal()" style="border:none;background:var(--bg);width:32px;height:32px;border-radius:50%;font-weight:900;cursor:pointer">✕</button>
    </div>
    <button class="btn green" style="margin-bottom:10px" onclick="detectBrowserGPS()">🛰️ حدد موقعي تلقائياً الآن (GPS)</button>
    ${STATE.addrs.map((a, i) => `
      <div style="display:flex;align-items:center;gap:10px;padding:10px;border:1px solid var(--line);border-radius:14px;margin-bottom:8px;cursor:pointer" onclick="selectSavedAddr(${i})">
        <span style="font-size:20px">📍</span>
        <div style="flex:1"><b>${esc(a.label)}</b><div style="font-size:12px;color:var(--muted)">${esc(a.addr)} ${a.landmark ? '• ' + esc(a.landmark) : ''}</div></div>
        <button class="chip" onclick="event.stopPropagation();deleteAddr(${i})">حذف</button>
      </div>
    `).join('')}
    <div style="background:var(--bg);padding:12px;border-radius:14px;margin-top:10px">
      <div style="font-weight:900;font-size:13px;margin-bottom:6px">+ اكتب منطقتك وعنوانك بحرية</div>
      <input id="newAdLbl" placeholder="المنطقة / القرية (مثال: تصفا، بنها، كفر شكر، أو أي منطقة)">
      <input id="newAdTxt" placeholder="الشارع / العنوان بالتفصيل" style="margin-top:6px">
      <input id="newAdMark" placeholder="علامة مميزة (مثال: بجوار مسجد / أمام صيدلية...)" style="margin-top:6px">
      <button class="btn" style="margin-top:8px" onclick="saveNewAddr()">حفظ وتحديد العنوان ✅</button>
    </div>
  `);
}

function applyLocalZone(zid) {
  const z = (STATE.zones || []).find(x => x.id === zid);
  if (!z) return;
  if ($('newAdLbl')) $('newAdLbl').value = z.city;
  if ($('newAdTxt')) $('newAdTxt').value = z.name;
  if ($('newAdMark')) $('newAdMark').value = z.landmark || '';
  STATE.profile.lat = z.lat;
  STATE.profile.lng = z.lng;
}

function selectSavedAddr(i, refreshCartTab = false) {
  const a = STATE.addrs[i];
  if (!a) return;
  STATE.profile.area = a.area || a.label || '';
  STATE.profile.addr = a.addr;
  STATE.profile.landmark = a.landmark || '';
  STATE.profile.zoneId = '';
  STATE.profile.lat = a.lat;
  STATE.profile.lng = a.lng;
  setLS('alfahd.profile', STATE.profile);
  if ($('hdrAddr')) $('hdrAddr').textContent = STATE.profile.addr;
  closeModal();
  toast('تم تحديد التوصيل إلى: ' + a.label);
  if (refreshCartTab || STATE.ctab === 'cart') openCart(true);
  if (STATE.ctab === 'addresses') renderAddressesTab();
}

function deleteAddr(i) {
  STATE.addrs.splice(i, 1);
  setLS('alfahd.addrs', STATE.addrs);
  if (STATE.ctab === 'addresses') renderAddressesTab();
  else openAddressPicker();
}

// ===== Dedicated Tab 4: عناويني (Free-Form Saved Addresses per Device — No Forced Dropdown) =====
function renderAddressesTab() {
  const box = $('addressesTabBody');
  if (!box) return;
  box.innerHTML = `
    <div style="padding:0 14px">
      <button class="btn green" style="margin-bottom:10px" onclick="detectTabGPS()">🛰️ حدد موقعي تلقائياً عبر GPS</button>
      ${STATE.addrs.length ? `
        <div class="sec-h" style="padding-right:0"><div class="sec-t">عناويني المحفوظة (${STATE.addrs.length})</div></div>
        ${STATE.addrs.map((a, i) => `
          <div class="fcard" style="margin:0 0 8px;display:flex;align-items:center;gap:10px;border-right:${STATE.profile.addr.startsWith(a.addr) ? '4px solid var(--brand)' : '1px solid var(--line)'}" onclick="selectSavedAddr(${i})">
            <span style="font-size:22px">📍</span>
            <div style="flex:1">
              <b>${esc(a.label)}</b>
              <div style="font-size:12px;color:var(--muted)">${esc(a.area ? a.area + ' - ' : '')}${esc(a.addr)}${a.landmark ? ' • ' + esc(a.landmark) : ''}</div>
            </div>
            <button class="chip" onclick="event.stopPropagation();deleteAddr(${i})">حذف</button>
          </div>
        `).join('')}
      ` : '<div class="fcard" style="margin:0 0 10px;text-align:center;color:var(--muted)">لا توجد عناوين محفوظة بعد — أضف منطقتك وعنوانك بحرية لمرة واحدة لاستخدامه في كل طلباتك</div>'}

      <div class="fcard" style="margin:10px 0 0">
        <div style="font-weight:900;font-size:14.5px;margin-bottom:8px">➕ إضافة عنوان دائم جديد (اكتب منطقتك بحرية)</div>
        <label>المنطقة / القرية / المدينة</label>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 6px">
          ${['تصفا', 'كفر شكر', 'بنها', 'أسنيت', 'الشقر'].map(ar => `<button type="button" class="chip" style="font-size:11px;padding:4px 10px" onclick="document.getElementById('tabAdArea').value='${ar}';document.getElementById('tabAdLbl').value='${ar}'">📍 ${ar}</button>`).join('')}
        </div>
        <input id="tabAdArea" value="${esc(STATE.profile.area || '')}" placeholder="اكتب قريتك أو منطقتك على مزاجك (مثال: تصفا، ميت الدريج، بنها...)">
        <label>تسمية العنوان (مثال: البيت / الشغل)</label>
        <input id="tabAdLbl" placeholder="البيت">
        <label>العنوان بالتفصيل</label>
        <input id="tabAdTxt" placeholder="اكتب اسم الشارع / القرية / رقم المنزل بحرية">
        <label>علامة مميزة</label>
        <input id="tabAdMark" placeholder="بجوار مسجد / أمام صيدلية...">
        <label>الاسم (يُحفظ للطلبات)</label>
        <input id="tabAdName" value="${esc(STATE.profile.name || '')}" placeholder="اسمك">
        <label>رقم الموبايل</label>
        <input id="tabAdPhone" inputmode="tel" value="${esc(STATE.profile.phone || '')}" placeholder="01xxxxxxxxx">
        <button class="btn" onclick="saveTabAddress()">💾 حفظ العنوان وتحديده للطلبات</button>
      </div>

      <div class="fcard" style="margin:12px 0 0;text-align:center">
        <div style="font-weight:900;font-size:13.5px;margin-bottom:6px">🛡️ عن أوردرك — الخصوصية والدعم</div>
        <div style="font-size:11.5px;color:var(--muted);margin-bottom:10px">الإصدار النهائي v3.9.1 • جميع الأسعار مطابقة لقوائم المطاعم الرسمية</div>
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
          <button class="chip" onclick="openPrivacyModal()">📄 سياسة الخصوصية والشروط</button>
          <button class="chip on" onclick="openWhatsappSupport()">💬 الدعم الفني واتساب</button>
        </div>
      </div>
    </div>
  `;
}

function openPrivacyModal() {
  openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
      <h3 style="font-weight:900;margin:0">📄 سياسة الخصوصية وشروط الاستخدام</h3>
      <button onclick="closeModal()" style="border:none;background:var(--bg);width:32px;height:32px;border-radius:50%;font-weight:900;cursor:pointer">✕</button>
    </div>
    <div style="font-size:12.5px;line-height:1.8;color:var(--text)">
      <p><b>1. طبيعة التطبيق:</b> تطبيق <b>أوردرك (Orderak)</b> هو وسيط ذكي مباشر لعرض قوائم الطعام الحقيقية لمطاعم ومتاجر كفر شكر وبنها والقرى المجاورة بالأسعار الرسمية للمطعم بدون أي زيادة، ويتم إرسال الفاتورة مباشرة من العميل للمطعم عبر تطبيق واتساب والدفع عند الاستلام.</p>
      <p><b>2. البيانات والصلاحيات:</b></p>
      <ul style="padding-inline-start:18px;margin:4px 0">
        <li><b>الموقع (GPS):</b> يُستخدم اختيارياً لتسهيل كتابة منطقة التوصيل فقط ولا يتم بيعه أو مشاركته مع أي طرف إعلاني.</li>
        <li><b>الميكروفون:</b> يُستخدم فقط عند ضغطك على زر المساعد الصوتي لتحويل صوتك إلى نص والبحث في المنيو.</li>
        <li><b>الاسم والهاتف والعنوان:</b> تُحفظ على جهازك وتُرسل فقط في فاتورة واتساب للمطعم الذي طلبت منه ليتواصل معك لتأكيد وتسليم الطلب.</li>
      </ul>
      <p><b>3. الحذف والتواصل:</b> يمكنك حذف عناوينك أو بياناتك في أي وقت من جهازك، أو التواصل مع الدعم الفني عبر الواتساب الرسمي للتطبيق.</p>
    </div>
    <button class="btn green" style="margin-top:10px" onclick="closeModal()">موافق وتمام ✅</button>
  `);
}

function applyTabZone(zid) {
  const z = (STATE.zones || []).find(x => x.id === zid);
  if (!z) return;
  if ($('tabAdArea')) $('tabAdArea').value = z.name;
  if ($('tabAdLbl')) $('tabAdLbl').value = z.city;
  if ($('tabAdTxt')) $('tabAdTxt').value = z.name;
  if ($('tabAdMark')) $('tabAdMark').value = z.landmark || '';
  STATE.profile.lat = z.lat;
  STATE.profile.lng = z.lng;
}

function detectTabGPS() {
  if (!navigator.geolocation) return toast('GPS غير مدعوم');
  navigator.geolocation.getCurrentPosition(async (pos) => {
    STATE.profile.lat = pos.coords.latitude;
    STATE.profile.lng = pos.coords.longitude;
    try {
      const r = await api(`/api/geo/reverse?lat=${pos.coords.latitude}&lng=${pos.coords.longitude}`);
      if (r.zone) {
        applyTabZone(r.zone.id);
        toast(`تم تحديد أقرب منطقة: ${r.zone.name} 🛰️`);
        return;
      }
    } catch {}
    toast('تم التقاط موقعك GPS بنجاح 🛰️');
  }, () => toast('اسمح بصلاحية الموقع لاكتشاف منطقتك'));
}

function saveTabAddress() {
  const area = ($('tabAdArea')?.value || '').trim();
  const label = ($('tabAdLbl')?.value || '').trim() || area || 'عنواني';
  const addr = ($('tabAdTxt')?.value || '').trim() || area;
  const landmark = ($('tabAdMark')?.value || '').trim();
  const name = ($('tabAdName')?.value || '').trim();
  const phone = ($('tabAdPhone')?.value || '').trim();
  if (!addr) return toast('اكتب منطقتك أو عنوانك أولاً');
  if (name) STATE.profile.name = name;
  if (phone) STATE.profile.phone = phone;
  STATE.addrs.push({ area, label, addr, landmark, zoneId: '', lat: STATE.profile.lat || 30.5471, lng: STATE.profile.lng || 31.2673 });
  setLS('alfahd.addrs', STATE.addrs);
  selectSavedAddr(STATE.addrs.length - 1);
}

function detectBrowserGPS() {
  if (!navigator.geolocation) { toast('المتصفح لا يدعم GPS'); return; }
  navigator.geolocation.getCurrentPosition(async (pos) => {
    STATE.profile.lat = pos.coords.latitude;
    STATE.profile.lng = pos.coords.longitude;
    try {
      const r = await api(`/api/geo/reverse?lat=${pos.coords.latitude}&lng=${pos.coords.longitude}`);
      if (r.zone) {
        if ($('newAdLbl')) $('newAdLbl').value = r.zone.city;
        if ($('newAdTxt')) $('newAdTxt').value = r.zone.name;
        if ($('newAdMark')) $('newAdMark').value = r.zone.landmark || '';
        toast(`تم تحديد أقرب منطقة: ${r.zone.name} 🛰️`);
        return;
      }
    } catch {}
    toast('تم التقاط إحداثيات GPS بدقة 🛰️');
  }, () => toast('يرجى السماح بصلاحية الموقع أو اختيار المنطقة من القائمة'));
}

function saveNewAddr() {
  const label = ($('newAdLbl').value || '').trim() || 'موقع جديد';
  const addr = ($('newAdTxt').value || '').trim();
  const landmark = ($('newAdMark')?.value || '').trim();
  if (!addr) { toast('اكتب العنوان أولاً'); return; }
  STATE.addrs.push({ label, addr, landmark, lat: STATE.profile.lat || 30.5471, lng: STATE.profile.lng || 31.2673 });
  setLS('alfahd.addrs', STATE.addrs);
  selectSavedAddr(STATE.addrs.length - 1);
}

// ===== Feature 9: Smart Egyptian-Arabic Voice Assistant (Mic + Gemini AI + Voice Reply + Add to Cart) =====
function startVoiceSearch() {
  openVoiceAssistant(true);
}

function openVoiceAssistant(autoListen = false) {
  openModal(`
    <div style="text-align:center">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
        <span style="font-weight:900;font-size:15px;color:var(--brand)">🎙️ المساعد الصوتي الذكي</span>
        <button onclick="closeModal()" style="border:none;background:var(--bg);width:32px;height:32px;border-radius:50%;font-weight:900;cursor:pointer">✕</button>
      </div>
      <div style="font-size:12px;color:var(--muted);margin:4px 0 10px">اتكلم بالمصري بحرية (سلام، سؤال عن التوصيل، أو طلب أكل)</div>
      <button id="vaMicBtn" onclick="triggerVoiceMic()" style="width:74px;height:74px;border-radius:50%;border:none;background:linear-gradient(135deg,#ff6b00,#f59e0b);color:#fff;font-size:30px;box-shadow:0 10px 24px rgba(255,107,0,0.35);cursor:pointer">🎙️</button>
      <div id="vaStatus" style="font-size:12.5px;font-weight:800;color:var(--brand);margin:8px 0">اضغط على المايك واتكلم بالمصري أو اكتب تحت</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-bottom:10px">
        <button class="chip" onclick="sendVoiceQuery('السلام عليكم')">🤝 السلام عليكم</button>
        <button class="chip" onclick="sendVoiceQuery('عامل إيه؟')">👋 عامل إيه؟</button>
        <button class="chip" onclick="sendVoiceQuery('عايز شاورما من فواز السوري')">🌯 فواز السوري</button>
        <button class="chip" onclick="sendVoiceQuery('عايز أطلب كشري من وصاية')">🍲 كشري وصاية</button>
        <button class="chip" onclick="sendVoiceQuery('التوصيل لتصفا بكام؟')">🛵 توصيل تصفا</button>
      </div>
      <div style="display:flex;gap:6px;margin-bottom:10px">
        <input id="vaInput" placeholder="اكتب أي جملة أو سؤال بالمصري..." onkeydown="if(event.key==='Enter')sendVoiceQuery()">
        <button class="chip on" style="white-space:nowrap;padding:0 14px" onclick="sendVoiceQuery()">اسأل</button>
      </div>
      <div id="vaResults" style="text-align:right;max-height:280px;overflow-y:auto"></div>
    </div>
  `);
  if (autoListen) setTimeout(() => triggerVoiceMic(), 250);
}

function triggerVoiceMic() {
  if (window.AlFahdNative && typeof window.AlFahdNative.startVoiceCapture === 'function') {
    if ($('vaStatus')) $('vaStatus').textContent = '🎧 جاري الاستماع... اتكلم بالمصري الآن';
    window.__onNativeVoiceResult = (spoken) => {
      if (spoken && spoken.trim()) {
        if ($('vaInput')) $('vaInput').value = spoken.trim();
        sendVoiceQuery(spoken.trim());
      } else {
        if ($('vaStatus')) $('vaStatus').textContent = 'لم يتم التقاط صوت — اضغط المايك وجرب تاني أو اكتب طلبك';
      }
    };
    window.AlFahdNative.startVoiceCapture();
    return;
  }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    if ($('vaStatus')) $('vaStatus').textContent = 'اكتب طلبك في الخانة بالأسفل أو اختر من الأمثلة';
    toast('اكتب طلبك في خانة المساعد الصوتي');
    return;
  }
  if ($('vaStatus')) $('vaStatus').textContent = '🎧 جاري الاستماع بالمصري...';
  const rec = new SR();
  rec.lang = 'ar-EG';
  rec.onresult = (e) => {
    const txt = e.results[0][0].transcript;
    if ($('vaInput')) $('vaInput').value = txt;
    sendVoiceQuery(txt);
  };
  rec.onerror = () => { if ($('vaStatus')) $('vaStatus').textContent = 'تعذر سماع الصوت، اكتب طلبك أو حاول مجدداً'; };
  rec.start();
}

function speakVoiceReply(txt) {
  if (!txt) return;
  if (window.AlFahdNative && typeof window.AlFahdNative.speakArabic === 'function') {
    window.AlFahdNative.speakArabic(txt);
    return;
  }
  try {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(txt);
      u.lang = (typeof getAppLang === 'function' && getAppLang() === 'en') ? 'en-US' : 'ar-EG';
      u.rate = 1.0;
      window.speechSynthesis.speak(u);
    }
  } catch {}
}

async function sendVoiceQuery(overrideText = '') {
  const q = String(overrideText || $('vaInput')?.value || '').trim();
  if (!q) return;
  if (typeof isAppOnline === 'function' && !isAppOnline()) {
    const offMsg = 'لا يوجد اتصال بالإنترنت حالياً! من فضلك شغّل الواي فاي أو باقة الموبايل علشان أقدر أرد عليك وأبحث في أحدث المنيوهات.';
    if ($('vaStatus')) $('vaStatus').textContent = '📡 تأكد من تشغيل الإنترنت';
    speakVoiceReply(offMsg);
    if ($('vaResults')) {
      $('vaResults').innerHTML = `<div class="fcard" style="margin:0;background:#fef2f2;border-color:#fca5a5;color:#991b1b;font-weight:800">${offMsg}</div>`;
    }
    return;
  }
  if ($('vaInput')) $('vaInput').value = q;
  const vaLang = typeof getAppLang === 'function' ? getAppLang() : 'ar';
  if ($('vaStatus')) $('vaStatus').textContent = vaLang === 'en' ? '🤖 Understanding your request...' : '🤖 جاري الفهم والرد بالمصري...';
  try {
    const r = await api('/api/voice-assistant', 'POST', { query: q, cid: STATE.cid, lang: vaLang });
    const hasItems = (r.suggestedItems || []).length > 0;
    if ($('vaStatus')) $('vaStatus').textContent = vaLang === 'en' ? (hasItems ? '🔊 Answered — Add to Cart below' : '🔊 Answered — Ask anything else!') : (hasItems ? '🔊 تم الرد — تقدر تضيف للسلة مباشرة' : '🔊 تم الرد — اسألني أي حاجة تانية!');
    window.__lastVoiceReply = r.reply || '';
    speakVoiceReply(r.reply);
    const box = $('vaResults');
    if (box) {
      box.innerHTML = `
        <div style="background:var(--brand);color:#fff;padding:8px 12px;border-radius:14px 14px 4px 14px;margin-bottom:8px;font-size:12.5px;font-weight:700;display:inline-block">🗣️ ${esc(q)}</div>
        <div class="fcard" style="margin:0 0 8px;background:rgba(255,107,0,0.08);border:1px solid rgba(255,107,0,0.28)">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
            <b style="color:var(--brand);font-size:12.5px">${vaLang === 'en' ? '🤖 Orderak Assistant:' : '🤖 رد مساعد أوردرك:'}</b>
            <button class="chip" style="font-size:11px;padding:3px 8px" onclick="speakVoiceReply(window.__lastVoiceReply)">🔊 ${vaLang === 'en' ? 'Replay' : 'اسمع تاني'}</button>
          </div>
          <div style="font-size:13.5px;font-weight:700;line-height:1.65">${esc(r.reply)}</div>
        </div>
        ${(r.suggestedItems || []).map(it => `
          <div class="fcard" style="margin:0 0 8px;display:flex;align-items:center;gap:10px;padding:10px">
            <img src="${esc(it.img || 'logo.jpg')}" onerror="this.src='/logo.jpg'" style="width:52px;height:52px;border-radius:12px;object-fit:cover">
            <div style="flex:1;min-width:0">
              <div style="font-size:11px;color:var(--brand);font-weight:800">${esc(it.storeName)}</div>
              <div style="font-size:13px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(it.name)}</div>
              <div style="font-size:12.5px;font-weight:900;color:var(--green)">${fmt(it.price)} ج</div>
            </div>
            <button class="chip on" onclick="addVoiceSuggestedItem('${esc(it.storeId)}','${esc(it.itemId)}')">+ أضف للسلة</button>
          </div>
        `).join('')}
        ${r.matchedStore ? `<button class="btn" style="margin-top:4px" onclick="closeModal();openStore('${esc(r.matchedStore.id)}')">عرض منيو ${esc(r.matchedStore.name)} بالكامل</button>` : ''}
      `;
    }
  } catch (e) {
    if ($('vaStatus')) $('vaStatus').textContent = 'حصل خطأ، جرب مرة تانية';
  }
}

function addVoiceSuggestedItem(sid, iid) {
  const st = STATE.stores.find(x => x.id === sid);
  const it = st?.items?.find(x => x.id === iid);
  if (!st || !it) return;
  if (st.browseOnly) { toast('👀 هذا المتجر للعرض فقط — الشراء من الفرع مباشرة', 'err'); return; }
  STATE.carts[sid] = STATE.carts[sid] || {};
  const key = `${it.id}__`;
  if (!STATE.carts[sid][key]) {
    STATE.carts[sid][key] = { itemId: it.id, name: it.name, addonsText: '', unitPrice: Number(it.price), originalUnitPrice: Number(it.originalPrice || it.price), qty: 0 };
  }
  STATE.carts[sid][key].qty += 1;
  saveCartsState();
  if (typeof bounceCartUi === 'function') bounceCartUi();
  if (typeof syncInlineSteppers === 'function') syncInlineSteppers(sid, it.id);
  toast(`تمت إضافة ${it.name} إلى السلة 🛒`);
}

// ===== Feature 19: 24/7 AI Chatbot + WhatsApp Support =====
function openAsk() {
  $('askSheet').classList.remove('hide');
  const log = $('askLog');
  if (!log.children.length) {
    addAskBubble('ai', typeof t === 'function' ? t('askIntro') : 'أهلاً بيك في مساعد أوردرك الذكي! اسألني عن أي مطعم أو تقييم أو سعر.');
  }
}

function addAskBubble(who, text, stores = []) {
  const d = document.createElement('div');
  d.style.cssText = `padding:11px 14px;border-radius:16px;margin:8px 0;max-width:86%;font-size:13.5px;line-height:1.7;${who === 'me' ? 'margin-inline-start:auto;background:var(--brand);color:#fff' : 'background:var(--surface-solid);border:1px solid var(--line)'}`;
  d.innerHTML = `<div>${esc(text)}</div>` + (stores.length ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">${stores.map(s => `<button class="chip on" onclick="closeSheet('askSheet');openStore('${s.id}')">${esc(s.name)}</button>`).join('')}</div>` : '');
  $('askLog').appendChild(d);
  d.scrollIntoView({ block: 'end' });
}

async function sendAsk() {
  const inp = $('askIn');
  const q = (inp.value || '').trim();
  if (!q) return;
  if (typeof isAppOnline === 'function' && !isAppOnline()) {
    addAskBubble('ai', '📡 لا يوجد اتصال بالإنترنت — فعّل الواي فاي أو الداتا للمحادثة والبحث الحي.');
    return;
  }
  inp.value = '';
  addAskBubble('me', q);
  try {
    const r = await api('/api/ask', 'POST', { q, cid: STATE.cid, lang: typeof getAppLang === 'function' ? getAppLang() : 'ar' });
    addAskBubble('ai', r.reply, r.stores || []);
    if (r.action === 'track') {
      addAskBubble('ai', 'يمكنك متابعة حالة الطلب أو الاتصال بالمطعم مباشرة من تبويب طلباتي 🛵');
    }
  } catch { addAskBubble('ai', 'حصل خطأ في الاتصال، جرب تاني'); }
}

function openWhatsappSupport() {
  openExternalLink(`https://wa.me/${STATE.settings.officeWhatsapp || '201024713976'}?text=${encodeURIComponent('مرحباً دعم أوردرك، أحتاج مساعدة')}`);
}

// ===== Feature 18: Photo & Video Verified Reviews =====
function openReviewModal(sid) {
  openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
      <h3 style="font-weight:900;margin:0">⭐ تقييم موثق بالصور والفيديو</h3>
      <button onclick="closeModal()" style="border:none;background:var(--bg);width:32px;height:32px;border-radius:50%;font-weight:900;cursor:pointer">✕</button>
    </div>
    <label>تقييم جودة الطعام (1 إلى 5)</label>
    <select id="rvFood"><option value="5">⭐⭐⭐⭐⭐ ممتاز جداً</option><option value="4">⭐⭐⭐⭐ جيد جداً</option><option value="3">⭐⭐⭐ مقبول</option></select>
    <label>تقييم سرعة الكابتن (1 إلى 5)</label>
    <select id="rvDriver"><option value="5">⚡⭐⭐⭐⭐⭐ سريع جداً</option><option value="4">⭐⭐⭐⭐ جيد</option><option value="3">⭐⭐⭐ عادي</option></select>
    <label>تعليقك</label>
    <textarea id="rvTxt" rows="3" placeholder="احكيلنا تجربتك مع المطعم والكابتن..."></textarea>
    <label>إرفاق صورة أو فيديو للطلب (اختياري)</label>
    <input type="file" id="rvFile" accept="image/*,video/*">
    <button class="btn" onclick="submitReview('${esc(sid)}')">نشر التقييم الموثق ✅</button>
  `);
}

async function submitReview(sid) {
  const comment = ($('rvTxt').value || '').trim();
  if (!comment) { toast('اكتب تعليقك أولاً'); return; }
  let photo = '';
  const f = $('rvFile')?.files[0];
  if (f && f.type.startsWith('image/')) {
    photo = await new Promise(res => {
      const fr = new FileReader();
      fr.onload = () => res(fr.result);
      fr.readAsDataURL(f);
    });
  }
  await api('/api/reviews', 'POST', {
    storeId: sid || STATE.stores[0]?.id,
    author: STATE.profile.name || 'عميل أوردرك',
    foodRating: Number($('rvFood').value),
    driverRating: Number($('rvDriver').value),
    comment,
    photo
  });
  toast('شكراً! تم نشر تقييمك الموثق ⭐');
  closeModal();
  await loadBootstrap(true);
  if (STATE.openStoreId) switchStoreTab('reviews');
}

// ===== Account, Codes, Notifications, Add Store =====
function renderAccountTab() {
  $('accName').textContent = STATE.profile.name || 'زائر أوردرك';
  $('accPhone').textContent = STATE.profile.phone || 'اضغط تعديل لإدخال رقمك وحفظ كاش باك';
  refreshWallet();
}

function editProfileModal() {
  openModal(`
    <h3 style="font-weight:900">👤 بيانات الحساب</h3>
    <label>الاسم</label><input id="epName" value="${esc(STATE.profile.name || '')}">
    <label>رقم الموبايل (يربط محفظتك ونقاط VIP)</label><input id="epPhone" inputmode="tel" value="${esc(STATE.profile.phone || '')}">
    <button class="btn" onclick="STATE.profile.name=$('epName').value.trim();STATE.profile.phone=$('epPhone').value.trim();setLS('alfahd.profile',STATE.profile);closeModal();renderAccountTab();toast('تم حفظ بياناتك ✅')">حفظ</button>
  `);
}

function openCodesModal() {
  closeModal();
  goTab('cart');
}

function openCustomerAuthModal(mode = 'login') {
  openModal(`
    <h3 style="font-weight:900;margin-bottom:8px">${mode === 'login' ? '👤 تسجيل دخول لحسابك المستقل' : '✨ إنشاء حساب عميل جديد'}</h3>
    <div style="font-size:12px;color:var(--muted);margin-bottom:8px">بياناتك وطلباتك وعناوينك معزولة تماماً ولا تظهر لأي جهاز آخر.</div>
    ${mode === 'register' ? '<label>الاسم</label><input id="caName" placeholder="اسمك">' : ''}
    <label>رقم الموبايل</label><input id="caPhone" inputmode="tel" placeholder="01xxxxxxxxx">
    <label>كلمة المرور (6 أحرف فأكثر)</label><input id="caPw" type="password" placeholder="••••••">
    <button class="btn" onclick="${mode === 'login' ? 'doCustomerLogin()' : 'doCustomerRegister()'}">${mode === 'login' ? 'دخول' : 'إنشاء الحساب'}</button>
    <button class="btn ghost" onclick="openCustomerAuthModal('${mode === 'login' ? 'register' : 'login'}')">${mode === 'login' ? 'ليس لديك حساب؟ أنشئ حساباً' : 'لديك حساب بالفعل؟ سجّل دخول'}</button>
  `);
}

async function doCustomerRegister() {
  try {
    const r = await api('/api/customer/register', 'POST', { name: $('caName').value, phone: $('caPhone').value, password: $('caPw').value });
    switchToCustomerAccount(r);
    toast('تم إنشاء حسابك المستقل بنجاح ✅');
  } catch (e) { toast(e.message); }
}

async function doCustomerLogin() {
  try {
    const r = await api('/api/customer/login', 'POST', { phone: $('caPhone').value, password: $('caPw').value });
    switchToCustomerAccount(r);
    toast('أهلاً بك ' + r.user.name + ' ✅');
  } catch (e) { toast(e.message); }
}

function switchToCustomerAccount(r) {
  STATE.cid = r.cid;
  STATE.customerToken = r.token;
  STATE.profile = { name: r.user.name, phone: r.user.phone, addr: '', landmark: '', lat: null, lng: null };
  STATE.carts = {};
  STATE.addrs = [];
  STATE.myOrders = [];
  localStorage.setItem('alfahd.cid', r.cid);
  localStorage.setItem('alfahd.customerToken', r.token);
  setLS('alfahd.profile', STATE.profile);
  setLS('alfahd.carts', {});
  setLS('alfahd.addrs', []);
  closeModal();
  renderAccountTab();
  refreshWallet();
  updateCartBadges();
}

function openFavsModal() {
  const favStores = STATE.stores.filter(s => STATE.favs.includes(s.id));
  openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
      <h3 style="font-weight:900;margin:0">❤️ المتاجر المفضلة</h3>
      <button onclick="closeModal()" style="border:none;background:var(--bg);width:32px;height:32px;border-radius:50%;font-weight:900;cursor:pointer">✕</button>
    </div>
    ${favStores.length ? favStores.map(s => `<div style="display:flex;align-items:center;gap:10px;padding:8px;border-bottom:1px solid var(--line);cursor:pointer" onclick="closeModal();openStore('${s.id}')"><img src="${esc(s.logo)}" style="width:44px;height:44px;border-radius:12px;object-fit:cover"><div style="flex:1"><b>${esc(s.name)}</b><div style="font-size:11.5px;color:var(--green)">${esc(s.city || 'كفر شكر')} • المنيو الرسمي</div></div></div>`).join('') : '<div style="padding:20px;text-align:center;color:var(--muted)">اضغط على علامة ❤️ في أي متجر لإضافته هنا</div>'}
  `);
}

function openNotifications() {
  openModal(`
    <h3 style="font-weight:900;margin-bottom:8px">🔔 مركز الإشعارات الذكية</h3>
    ${(STATE.notifications || []).map(n => `
      <div style="padding:10px;border:1px solid var(--line);border-radius:12px;margin-bottom:8px">
        <div style="font-weight:900;font-size:13.5px">${esc(n.title)}</div>
        <div style="font-size:12px;color:var(--muted);margin-top:3px">${esc(n.body)}</div>
      </div>
    `).join('')}
  `);
}

function openAddStoreModal() {
  openModal(`
    <h3 style="font-weight:900;margin-bottom:8px">🏪 سجّل مطعمك أو متجرك في أوردرك</h3>
    <label>اسم المتجر</label><input id="asName" placeholder="مثال: مطعم البركة">
    <label>القسم</label><select id="asCat"><option>مطاعم</option><option>ماركت</option><option>كافيه</option><option>خدمات</option></select>
    <label>نسبة الخصم الحصري لتطبيق أوردرك %</label><input id="asDisc" type="number" value="15">
    <label>أصناف مبدئية (الصنف - السعر في كل سطر)</label><textarea id="asItems" rows="3" placeholder="وجبة فراخ - 150&#10;كريب ميكس - 110"></textarea>
    <button class="btn" onclick="submitNewStore()">إضافة المتجر فوراً ✅</button>
  `);
}

async function submitNewStore() {
  const name = ($('asName').value || '').trim();
  if (!name) return toast('اكتب اسم المتجر');
  const items = ($('asItems').value || '').split('\n').map(l => {
    const [nm, pr] = l.split('-');
    return nm && pr ? { name: nm.trim(), price: Number(pr.trim()) || 100 } : null;
  }).filter(Boolean);
  await api('/api/stores', 'POST', { name, category: $('asCat').value, discountPct: Number($('asDisc').value || 15), items });
  closeModal();
  await loadBootstrap(true);
  toast('تمت إضافة المتجر بنجاح 🎉');
}

// ===== Live Social Proof Ticker =====
(async function initLiveTicker() {
  let feed = ['🔥 طلب الآن من بروستاكي — وفّر 32 ج!'];
  let ix = 0;
  async function pull() {
    try {
      const r = await api('/api/live-ticker');
      if (r.feed && r.feed.length) feed = r.feed;
      if ($('liveActiveUsers') && r.activeUsers) $('liveActiveUsers').textContent = r.activeUsers + ' نشط';
    } catch {}
  }
  await pull();
  setInterval(() => {
    const el = $('liveTickerText');
    if (el && feed.length) {
      el.textContent = feed[ix % feed.length];
      ix++;
    }
  }, 4200);
  setInterval(pull, 20000);
})();

// ===== AI Surprise Mystery Combo Box =====
function openSurpriseBoxModal() {
  openModal(`
    <div style="text-align:center">
      <div style="font-size:44px">🎁</div>
      <h3 style="font-weight:900">صندوق مفاجآت أوردرك الذكي</h3>
      <p style="font-size:12.5px;color:var(--muted);margin:6px 0 12px">اختر ميزانيتك وسيقوم الذكاء الاصطناعي بتجميع أفضل وجبة مخفضة بأعلى توفير لك!</p>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:12px">
        <button class="chip on" style="justify-content:center;padding:12px" onclick="buildSurpriseBox(120)">120 ج</button>
        <button class="chip on" style="justify-content:center;padding:12px" onclick="buildSurpriseBox(180)">180 ج</button>
        <button class="chip on" style="justify-content:center;padding:12px" onclick="buildSurpriseBox(260)">260 ج</button>
      </div>
      <div id="surpriseResult"></div>
    </div>
  `);
}

let lastSurpriseBox = null;
async function buildSurpriseBox(budget) {
  const box = $('surpriseResult');
  box.innerHTML = '<div style="padding:16px">⏳ جاري تجهيز أفضل كومبو مخفّض...</div>';
  try {
    const r = await api('/api/surprise-box', 'POST', { budget });
    lastSurpriseBox = r;
    box.innerHTML = `
      <div class="fcard" style="margin:0;text-align:right;border:1.5px solid var(--brand)">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
          <img src="${esc(r.store.logo)}" style="width:40px;height:40px;border-radius:10px;object-fit:cover">
          <div><b>${esc(r.store.name)}</b><div style="font-size:11px;color:var(--green)">خصم ${r.store.discountPct}% حصري</div></div>
        </div>
        ${r.items.map(it => `<div style="font-size:13px;padding:4px 0;border-bottom:1px dashed var(--line)">• ${esc(it.name)} — <b>${fmt(it.price)} ج</b> <span class="price-old">${fmt(it.originalPrice)} ج</span></div>`).join('')}
        <div style="display:flex;justify-content:space-between;margin-top:8px;font-weight:900">
          <span>الإجمالي: <b style="color:var(--brand)">${fmt(r.totalAppPrice)} ج</b></span>
          <span style="color:var(--green)">وفّرت ${fmt(r.savings)} ج</span>
        </div>
        <button class="btn" style="margin-top:10px" onclick="addSurpriseBoxToCart()">🛒 أضف الكومبو للسلة فوراً</button>
      </div>
    `;
  } catch { box.innerHTML = 'تعذر التجهيز، حاول مجدداً'; }
}

function addSurpriseBoxToCart() {
  if (!lastSurpriseBox) return;
  const sid = lastSurpriseBox.store.id;
  STATE.carts[sid] = STATE.carts[sid] || {};
  for (const it of lastSurpriseBox.items) {
    const key = it.id + '__';
    if (!STATE.carts[sid][key]) {
      STATE.carts[sid][key] = { itemId: it.id, name: it.name, addonsText: '', unitPrice: it.price, originalUnitPrice: it.originalPrice || it.price, qty: 0 };
    }
    STATE.carts[sid][key].qty += 1;
  }
  saveCartsState();
  closeModal();
  launchConfetti();
  toast('تمت إضافة صندوق المفاجآت إلى سلتك 🎉');
  openCart();
}

// ===== Daily Missions & Streak Gamification =====
async function openMissionsModal() {
  try {
    const key = encodeURIComponent(STATE.profile.phone || STATE.cid);
    const r = await api('/api/missions?phone=' + key);
    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
        <h3 style="font-weight:900">🏆 مهام أوردرك اليومية</h3>
        <span class="app-disc-badge">🔥 ستريك ${r.streak} يوم</span>
      </div>
      <div style="font-size:12px;color:var(--muted);margin-bottom:10px">أكمل المهام اليومية واستلم رصيد فوري في محفظتك!</div>
      ${r.missions.map(m => `
        <div style="display:flex;align-items:center;gap:10px;padding:12px;border:1px solid var(--line);border-radius:14px;margin-bottom:8px">
          <div style="font-size:22px">${m.claimed ? '✅' : m.done ? '🎁' : '⏳'}</div>
          <div style="flex:1">
            <div style="font-weight:800;font-size:13.5px">${esc(m.title)}</div>
            <div style="font-size:11.5px;color:var(--green);font-weight:800">المكافأة: +${m.reward} ج بالمحفظة</div>
          </div>
          ${m.claimed ? '<span class="badge b-done">تم الاستلام</span>' : m.done ? `<button class="chip on" onclick="claimMissionReward('${m.id}')">استلم الآن</button>` : '<span class="badge b-new">قيد التنفيذ</span>'}
        </div>
      `).join('')}
    `);
  } catch { toast('تعذر تحميل المهام'); }
}

async function claimMissionReward(missionId) {
  try {
    const r = await api('/api/missions/claim', 'POST', { phone: STATE.profile.phone || STATE.cid, missionId });
    await refreshWallet();
    launchConfetti();
    toast(`🎉 تم شحن +${r.reward} ج في محفظتك!`);
    openMissionsModal();
  } catch (e) { toast(e.message); }
}

// ===== Daily Facebook Page Growth & Viral Post Generator =====
const ORDERAK_APK_LINK = 'https://github.com/mahmoudzohry015-bot/al-fahd-superapp/releases/download/v3.9.1/Orderak-v3.9.1.apk';

const FB_VIRAL_TEMPLATES = [
  {
    id: 'beginner_intro',
    label: '✨ تعريف أوردرك للناس الجديدة (تصفا وكفر شكر)',
    text: `أهلاً بأهلنا الغاليين في تصفا وكفر شكر وبنها 🌙✨\nلكل الناس اللي بتسأل: إيه هو تطبيق «أوردرك - Orderak» وإزاي تقدر تطلب بيه أكلك ومقاضيك في دقايق؟ 👇\n\n📱 إيه هو تطبيق أوردرك؟\nتطبيق موبايل مجاني معمول مخصوص لأهالي تصفا وكفر شكر والمنطقة الجديدة وبنها، بيجمع لك كل المطاعم والكافيهات والسوبر ماركت في مكان واحد على تليفونك!\n\n🔥 1️⃣ نفس سعر المطعم الرسمي 100% من غير ولا جنيه زيادة\n2️⃣ تطلب بضغطة واحدة على واتساب المطعم والدفع كاش عند الاستلام\n3️⃣ فيديوهات ريلز للأكل + مساعد صوتي بيتكلم مصري («آكل إيه النهاردة؟»)\n4️⃣ بتحمّله مرة واحدة والعروض والمنيوهات بتتجدد جواه لوحدها!\n\n📥 حمّل تطبيق أوردرك دلوقتي مجاناً:\n${ORDERAK_APK_LINK}\n\n#تصفا #أهالي_تصفا #كفر_شكر #بنها #أوردرك #Orderak`
  },
  {
    id: 'microbus_buzz',
    label: '🚌 ضجة الميكروباص والشارع (جديد v3.9.1!)',
    text: `اركب معانا بسرعة! 🚌🔥 خط كفر شكر ⇄ تصفا ⇄ بنها كله بيتكلم عن أوردرك!\nنزل التحديث الجديد رسمياً (Orderak v3.9.1) بالفيلم الإعلاني الموحد 90 ثانية والشكل العالمي الجديد وتحديث المنيوهات والريلز أونلاين تلقائياً من غير ما تحمل التطبيق تاني!\n\n✅ منيو ماكدونالدز وكنتاكي وفواز السوري وفرسان الشام وبروستاكي وكشري وصاية وياقوت وجوستو وكازيون في جيبك\n✅ نفس السعر الرسمي للمطعم بالملّيم + الدفع كاش عند الاستلام\n\nحمّل التحديث الجديد v3.9.1 دلوقتي:\n${ORDERAK_APK_LINK}\n\n#أوردرك #كفر_شكر #تصفا #بنها #ضجة_أوردرك`
  },
  {
    id: 'new_year_2027',
    label: '🎆 عروض رأس السنة 2027 والتحديث المباشر',
    text: `🎆 احتفالات وعروض رأس السنة بدأت في كفر شكر وبنها! 🍗🍔\nتطبيق أوردرك (v3.9.1) بيتحدث دلوقتي لوحده أول بأول بكل عروض المطاعم وفيديوهات الريلز الجديدة لحظة بلحظة!\nاطلب بالسعر الرسمي، شوف الفيديوهات جوه التطبيق، وتواصل مباشر مع المطعم على واتساب.\n\nحمّل التحديث الجديد v3.9.1 الآن:\n${ORDERAK_APK_LINK}\n\n#رأس_السنة #عروض_كفر_شكر #بنها #أوردرك #Orderak`
  },
  {
    id: 'launch_tease',
    label: '🚀 بوست المزايا الشامل والتوصيل المباشر',
    text: `أخيراً لأهالي كفر شكر وتصفا وكفر تصفا وبنها 🔥👇\nدلوقتي كل منيوهات مطاعمنا وكافيهاتنا (فواز السوري، فرسان الشام، بروستاكي، ياقوت، كشري وصاية، ماكدونالدز، كنتاكي وسمايل كافيه) في تطبيق واحد وبسعر المطعم الرسمي 100% بدون أي زيادة جنيه واحد!\n\n✅ اطلب بالصوت أو بضغطة واحدة\n✅ الطلب بيوصل للمطعم فوراً على واتساب\n✅ الدفع عند الاستلام كاش\n\nحمّل تطبيق أوردرك (Orderak v3.9.1) للأندرويد دلوقتي:\n${ORDERAK_APK_LINK}\n\n👇 اكتب في الكومنتات أول مطعم عايز تطلب منه النهاردة؟\n#كفر_شكر #تصفا #بنها #اوردرك #Orderak`
  },
  {
    id: 'cheapest_challenge',
    label: '💸 بوست تحدي أرخص وأوفر وجبة',
    text: `لو معاك ميزانية بسيطة وعايز تتغدى أو تتعشى صح في كفر شكر وبنها؟ 😍🔥\nتطبيق أوردرك جابلك أرخص الوجبات والسندوتشات الرسمية من غير أي عمولة زيادة:\n🍗 عروض بروستاكي وفواز السوري وفرسان الشام\n🍝 كشري وطواجن وصاية\n🎈 وكمان دخول الكيدز إيريا في سمايل كافيه بـ 30 جنيه بس!\n\nجرب تسأل المساعد الصوتي جوه التطبيق "أرخص وجبة في بروستاكي إيه؟" وهيرد عليك فوراً بالأسعار!\n\nرابط التحميل المباشر (v3.9.1):\n${ORDERAK_APK_LINK}\n\nمنشن صاحبك اللي دايماً محتار ياكل إيه! 👇\n#عروض_كفر_شكر #اوردرك #توفير`
  },
  {
    id: 'big_brands',
    label: '🍔 بوست ماكدونالدز وكنتاكي لباب بيتك',
    text: `مفاجأة لسكان كفر شكر والقرى! 🛵⚡\nمش لازم تنزل بنها عشان تاكل بيج ماك أو ماك رويال أو بوكس كنتاكي! من خلال أوردرك تقدر تشوف المنيو الكامل وتطلب، والمناديب المعتمدين يوصلولك الطلب سخن لحد باب بيتك والدفع كاش عند الاستلام!\n\nحمّل التحديث الجديد v3.9.1 مجاناً الآن:\n${ORDERAK_APK_LINK}\n\n#ماكدونالدز_بنها #كنتاكي #كفر_شكر #اوردرك`
  }
];

function openFbViralStudio() {
  openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
      <h3 style="font-weight:900;margin:0">📣 استوديو صفحة فيسبوك وزيادة المشاهدات</h3>
      <button onclick="closeModal()" style="border:none;background:var(--bg);width:32px;height:32px;border-radius:50%;font-weight:900;cursor:pointer">✕</button>
    </div>
    <p style="font-size:12px;color:var(--muted);line-height:1.6;margin-bottom:10px">اختر قالب بوست يومي (ننصح بنشر بوست واحد أو ريل قصير كل يوم الساعة 2 ظهراً و8 مساءً مع سؤال في آخره لرفع التفاعل والمشاهدات على فيسبوك):</p>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
      ${FB_VIRAL_TEMPLATES.map((tpl, ix) => `<button class="chip ${ix === 0 ? 'on' : ''}" onclick="selectFbTemplate(${ix},this)">${esc(tpl.label)}</button>`).join('')}
    </div>
    <textarea id="fbPostText" rows="8" style="font-size:12.5px;line-height:1.65">${esc(FB_VIRAL_TEMPLATES[0].text)}</textarea>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px">
      <button class="btn" onclick="copyFbPostText()">📋 نسخ البوست كاملاً</button>
      <button class="btn green" style="background:#1877f2" onclick="sharePostToFacebook()">📘 نشر على فيسبوك</button>
    </div>
    <div style="margin-top:10px;padding:10px;background:var(--bg);border-radius:12px;border:1px solid var(--line)">
      <div style="font-weight:900;font-size:12.5px;margin-bottom:6px">📢 انشر البوست في الجروبات المحلية الحقيقية:</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        <button class="chip on" onclick="copyFbPostText();openExternalLink('https://www.facebook.com/groups/1687642458365390/')">أهالي تصفا (14K) ↗</button>
        <button class="chip" onclick="copyFbPostText();openExternalLink('https://www.facebook.com/groups/1180876885920087/')">مجتمع كفر تصفا (24K) ↗</button>
        <button class="chip" onclick="copyFbPostText();openExternalLink('https://www.facebook.com/groups/2543992675814866/')">كفر شكر اليوم (115K) ↗</button>
        <button class="chip" onclick="copyFbPostText();openExternalLink('https://www.facebook.com/groups/282046052992270/')">مجتمع كفر شكر (73K) ↗</button>
        <button class="chip" onclick="copyFbPostText();openExternalLink('https://www.facebook.com/groups/752112871501438/')">بوابة كفر شكر (107K) ↗</button>
        <button class="chip" onclick="copyFbPostText();openExternalLink('https://www.facebook.com/groups/3162058577177723/')">Banha Fans (571K) ↗</button>
      </div>
    </div>
    <button class="btn" style="margin-top:10px;background:linear-gradient(135deg,#0f172a,#ea580c)" onclick="openViralGrowthHub()">📲 حملة الانتشار السريع + كود QR للمحلات والميكروباصات</button>
  `);
}

function getOrderakViralShareText() {
  const dl = (typeof STATE !== 'undefined' && STATE.meta?.latestApkUrl) || ORDERAK_APK_LINK;
  return `🚌🔥 لكل أهالي تصفا وكفر شكر والمنطقة الجديدة وبنها!\n\nلو بتطلب أكل من فرسان الشام أو فواز السوري أو بروستاكي أو جوستو بنها أو كشري وصاية أو ياقوت أو كنتاكي وماكدونالدز — نزّل تطبيق «أوردرك - Orderak» المجاني على موبايلك:\n✅ المنيوهات كاملة بالصور والأسعار الرسمية للمطعم 100% (بدون زيادة جنيه!)\n✅ فيديوهات ريلز للأكل + مساعد صوتي بيفهم مصري\n✅ تطلب بضغطة والدفع كاش عند الاستلام!\n\n📥 رابط التحميل المباشر:\n${dl}\n📘 صفحتنا الرسمية: https://www.facebook.com/profile.php?id=61597954343156`;
}

function shareAppOnWhatsapp() {
  const txt = getOrderakViralShareText();
  openExternalLink(`https://wa.me/?text=${encodeURIComponent(txt)}`);
}

function nativeShareOrderak() {
  const dl = (typeof STATE !== 'undefined' && STATE.meta?.latestApkUrl) || ORDERAK_APK_LINK;
  const txt = getOrderakViralShareText();
  if (navigator.share) {
    navigator.share({ title: 'أوردرك - Orderak لتوصيل الطعام والمقاضي', text: txt, url: dl }).catch(() => shareAppOnWhatsapp());
  } else {
    shareAppOnWhatsapp();
  }
}

function downloadViralQrPoster() {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) return toast('تعذر إنشاء الصورة');

  const qrImg = new Image();
  const logoImg = new Image();
  let loaded = 0;
  const renderAndSave = () => {
    loaded += 1;
    if (loaded < 2) return;
    const grad = ctx.createLinearGradient(0, 0, 1080, 1350);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(0.55, '#1e293b');
    grad.addColorStop(1, '#c2410c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1350);

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(70, 90, 940, 1170, 46);
    else ctx.rect(70, 90, 940, 1170);
    ctx.fill();

    try { ctx.drawImage(logoImg, 455, 135, 170, 170); } catch {}
    ctx.fillStyle = '#0f172a';
    ctx.textAlign = 'center';
    ctx.font = '900 58px Cairo, Arial, sans-serif';
    ctx.fillText('أوردرك — Orderak', 540, 375);

    ctx.fillStyle = '#ea580c';
    ctx.font = '800 34px Cairo, Arial, sans-serif';
    ctx.fillText('اطلب أكلك بسعر المطعم الرسمي 100%', 540, 435);

    ctx.fillStyle = '#475569';
    ctx.font = '700 28px Cairo, Arial, sans-serif';
    ctx.fillText('كفر شكر • تصفا • كفر تصفا • بنها', 540, 488);

    ctx.strokeStyle = '#ff6b00';
    ctx.lineWidth = 10;
    ctx.strokeRect(275, 535, 530, 530);
    try { ctx.drawImage(qrImg, 290, 550, 500, 500); } catch {}

    ctx.fillStyle = '#059669';
    ctx.font = '900 36px Cairo, Arial, sans-serif';
    ctx.fillText('📱 امسح الكود بكاميرا الموبايل للتحميل فوراً', 540, 1135);

    ctx.fillStyle = '#64748b';
    ctx.font = '700 25px Cairo, Arial, sans-serif';
    ctx.fillText('منيو بالصور + ريلز + مساعد صوتي مصري + الدفع كاش عند الاستلام', 540, 1192);

    try {
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = 'Orderak-QR-Poster.png';
      a.click();
      toast('تم حفظ بوستر الـ QR جاهز للطباعة والنشر 🎉');
    } catch {
      openExternalLink('/img/orderak_download_qr.png');
    }
  };
  qrImg.onload = renderAndSave;
  qrImg.onerror = renderAndSave;
  logoImg.onload = renderAndSave;
  logoImg.onerror = renderAndSave;
  qrImg.src = '/img/orderak_download_qr.png';
  logoImg.src = '/logo.jpg?v=390';
}

function openViralGrowthHub() {
  const dl = (typeof STATE !== 'undefined' && STATE.meta?.latestApkUrl) || ORDERAK_APK_LINK;
  openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
      <h3 style="font-weight:900;margin:0">🚀 انشر أوردرك في كفر شكر وتصفا وبنها</h3>
      <button onclick="closeModal()" style="border:none;background:var(--bg);width:32px;height:32px;border-radius:50%;font-weight:900;cursor:pointer">✕</button>
    </div>
    <p style="font-size:12px;color:var(--muted);line-height:1.6;margin:0 0 8px">شارك التطبيق على حالات واتساب وجروبات البلد، أو اطبع كود الـ QR للمطاعم والميكروباصات عشان أي حد يمسحه بالكاميرا ويحمل التطبيق في ثواني!</p>
    <div class="viral-qr-box">
      <img class="qr-code-img" src="/img/orderak_download_qr.png" alt="Orderak Download QR">
      <div style="font-weight:900;font-size:14px;margin-top:8px;color:#0f172a">امسح الكود وحمّل أوردرك مجاناً</div>
      <div style="font-size:11.5px;color:var(--muted);margin-top:3px">سعر المطعم الرسمي 100% • الدفع كاش عند الاستلام</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px">
        <button class="btn" style="margin:0;font-size:12px" onclick="downloadViralQrPoster()">💾 حفظ بوستر QR</button>
        <button class="btn ghost" style="margin:0;font-size:12px" onclick="window.print()">🖨️ طباعة الملصق</button>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px">
      <button class="btn green" style="margin:0;font-size:12.5px" onclick="shareAppOnWhatsapp()">💬 ابعت على واتساب</button>
      <button class="btn" style="margin:0;font-size:12.5px;background:#0f172a" onclick="nativeShareOrderak()">📲 مشاركة سريعة</button>
    </div>
    <div style="display:flex;gap:8px;margin-top:8px">
      <button class="btn ghost" style="margin:0;flex:1;font-size:12px" onclick="navigator.clipboard?.writeText('${esc(dl)}');toast('تم نسخ رابط التحميل المباشر 📋')">📋 نسخ رابط الـ APK</button>
      <button class="btn ghost" style="margin:0;flex:1;font-size:12px" onclick="openFbViralStudio()">📘 ستوديو بوستات فيسبوك</button>
    </div>
  `);
}

function selectFbTemplate(idx, btn) {
  const tpl = FB_VIRAL_TEMPLATES[idx];
  if (tpl && $('fbPostText')) $('fbPostText').value = tpl.text;
  btn?.parentElement?.querySelectorAll('.chip').forEach(b => b.classList.remove('on'));
  btn?.classList.add('on');
}

function copyFbPostText() {
  const txt = $('fbPostText')?.value || ORDERAK_APK_LINK;
  if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(() => {});
  toast('تم نسخ البوست مع رابط التطبيق بنجاح 📋');
}

function sharePostToFacebook() {
  const txt = $('fbPostText')?.value || '';
  if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(() => {});
  openExternalLink(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(ORDERAK_APK_LINK)}&quote=${encodeURIComponent(txt)}`);
}

// ===== Official Meta WhatsApp Cloud API Tester & Webhook Info =====
function openWaBotStudio() {
  const baseHook = `${location.origin}/api/whatsapp/webhook`;
  openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
      <h3 style="font-weight:900;margin:0">💬 بوت واتساب الرسمي (Meta Cloud API)</h3>
      <button onclick="closeModal()" style="border:none;background:var(--bg);width:32px;height:32px;border-radius:50%;font-weight:900;cursor:pointer">✕</button>
    </div>
    <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:10px;font-size:12px;line-height:1.7;margin-bottom:10px">
      <div><b>🔗 Callback URL لـ Meta:</b> <code dir="ltr" style="word-break:break-all">${esc(baseHook)}</code></div>
      <div><b>🔑 Verify Token:</b> <code dir="ltr">orderak_meta_verify_2026</code></div>
      <div style="color:var(--muted);margin-top:4px">يرد تلقائياً على أسئلة العملاء (إزاي أطلب؟ أرخص وجبة؟) ويسجل الشكاوى برقم تذكرة فوري.</div>
    </div>
    <label style="font-size:12px;font-weight:800">جرّب رسالة عميل على البوت الآن:</label>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0">
      <button class="chip on" onclick="$('waSimTxt').value='انا ازاي اتعامل مع البرنامج؟ ازاي اطلب؟';runWaBotSim()">إزاي أطلب؟</button>
      <button class="chip" onclick="$('waSimTxt').value='عندي شكوى الطلب اتاخر';runWaBotSim()">عندي شكوى</button>
      <button class="chip" onclick="$('waSimTxt').value='ارخص وجبه على بروستاكي';runWaBotSim()">أرخص وجبة بروستاكي</button>
    </div>
    <div style="display:flex;gap:8px">
      <input id="waSimTxt" placeholder="اكتب أي رسالة واتساب لتجربة رد البوت...">
      <button class="btn" style="width:90px;margin:0" onclick="runWaBotSim()">اختبار</button>
    </div>
    <div id="waSimRes" style="margin-top:10px;font-size:12.5px;white-space:pre-line;line-height:1.7"></div>
  `);
}

async function runWaBotSim() {
  const txt = ($('waSimTxt')?.value || '').trim();
  const box = $('waSimRes');
  if (!txt || !box) return;
  box.innerHTML = '⏳ جاري تجربة رد البوت الرسمي...';
  try {
    const r = await api('/api/whatsapp/simulate', 'POST', { from: STATE.profile.phone || '201012345678', senderName: STATE.profile.name || 'عميل', text: txt });
    box.innerHTML = `<div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:12px;padding:10px;color:#065f46">${r.ticketId ? `<div style="font-weight:900;margin-bottom:4px">🎫 تذكرة مسجلة: ${esc(r.ticketId)}</div>` : ''}${esc(r.reply)}</div>`;
  } catch (e) {
    box.innerHTML = `<div style="color:var(--red)">${esc(e.message || 'تعذر الاختبار')}</div>`;
  }
}
