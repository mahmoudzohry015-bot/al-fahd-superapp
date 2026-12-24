/* ==========================================================================
   Customer Super-App: Home, Discount Engine, Store Menu + Add-ons, Multi-Cart
   + Authoritative Server-Verified Checkout & Dedicated Coupons Hub
   ========================================================================== */
const CATS = [
  { k: '', l: 'الكل', img: 'img/offer1.jpg' },
  { k: 'مطاعم', l: 'مطاعم', img: 'img/burger.jpg' },
  { k: 'ماركت', l: 'ماركت', img: 'img/market.jpg' },
  { k: 'كافيه', l: 'كافيه', img: 'img/coffee.jpg' }
];

const DISH_CRAVINGS = [
  { label: 'كشري وصاية', en: 'Koshary Wesaya', img: 'img/koshary.jpg', kw: ['كشري', 'دقة'] },
  { label: 'طواجن وحواوشي', en: 'Tajines & Hawawshi', img: 'img/tajine_pasta.jpg', kw: ['طاجن مكرونة', 'طواجن', 'حواوشي', 'بشاميل'] },
  { label: 'شاورما فواز السوري', en: 'Fawaz Shawarma', img: 'img/shawarma_sandwich.jpg', kw: ['شاورما فراخ سوري', 'فواز', 'عربي مقطع', 'فتة شاورما'] },
  { label: 'شاورما فرسان الشام', en: 'Forsan Shawarma', img: 'img/shawarma_mix_wrap.jpg', kw: ['عيش سوري', 'فرسان الشام', 'الفرانشيسكو', 'دلوعة'] },
  { label: 'فرايد تشيكن وبروست', en: 'Broasted Chicken', img: 'img/broasted.jpg', kw: ['بروست', 'استربس', 'كرسبي', 'بانيه', 'زنجر'] },
  { label: 'كريب جوستو', en: 'Gusto Crepes', img: 'img/crepe_savory.jpg', kw: ['كريب', 'جوستو', 'ميكس'] },
  { label: 'بيتزا', en: 'Pizza', img: 'img/pizza.jpg', kw: ['بيتزا', 'مرجريتا', 'بيبروني'] },
  { label: 'أسماك وساندوتش جمبري', en: 'Seafood & Shrimp', img: 'img/shrimp_sandwich.jpg', kw: ['سمك', 'جمبري', 'بلطي', 'سي فود', 'سبيط'] },
  { label: 'مشويات فحم', en: 'Charcoal Grills', img: 'img/grills.jpg', kw: ['كفتة', 'كباب', 'مندي', 'طرب', 'شيش'] },
  { label: 'سوبرماركت وبقالة', en: 'Supermarkets', img: 'img/market.jpg', kw: ['لبن', 'جبنة', 'زيت', 'أرز', 'سكر', 'مكرونة', 'شاي', 'لانشون'] },
  { label: 'آيس كوفي وموهيتو', en: 'Iced Coffee & Mojito', img: 'img/iced_coffee.jpg', kw: ['آيس', 'لاتيه', 'قهوة', 'موهيتو', 'سموزي'] }
];

function renderAllHome() {
  renderStories();
  renderHomeReels();
  renderHeroBanner();
  renderQuickReorder();
  renderDishCravings();
  renderFbOffers();
  renderFlashDeals();
  renderCats();
  renderStores();
  updateCartBadges();
}

function renderHomeReels() {
  const box = $('homeReelsBar');
  if (!box) return;
  const list = STATE.reels || [];
  if (!list.length) { box.innerHTML = ''; return; }
  const isEnR = typeof getAppLang === 'function' && getAppLang() === 'en';
  box.innerHTML = list.map((r, ix) => {
    const st = r.store || STATE.stores.find(s => s.id === r.storeId);
    const rawThumb = r.poster || st?.logo || 'img/hero.jpg';
    const thumb = typeof resolveVideoUrl === 'function' ? resolveVideoUrl(rawThumb) : rawThumb;
    return `
      <div class="reel-thumb-card" onclick="openReelsAt(${ix})">
        <img src="${esc(thumb)}" loading="lazy" onerror="this.src='/logo.jpg'" alt="${esc(r.title)}" style="width:100%;height:100%;object-fit:cover;display:block">
        <div class="reel-thumb-play"><svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg> ${isEnR ? 'Reel' : 'فيديو'}</div>
        <div class="reel-thumb-cap">
          <div style="font-size:10px;color:#fbbf24;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(st ? (typeof trStoreName === 'function' ? trStoreName(st) : st.name) : 'أوردرك')}</div>
          <div style="font-size:11px;font-weight:800;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(r.title)}</div>
        </div>
      </div>
    `;
  }).join('');
}

function renderDishCravings() {
  const box = $('dishCravingsBar');
  if (!box) return;
  const isEn = typeof getAppLang === 'function' && getAppLang() === 'en';
  box.innerHTML = DISH_CRAVINGS.map((d, ix) => `
    <div class="dish-crave-card" onclick="openDishDiscovery(${ix})">
      <img src="${esc(d.img)}" onerror="this.src='/logo.jpg'" alt="${esc(isEn ? d.en : d.label)}">
      <span>${esc(isEn ? d.en : d.label)}</span>
    </div>
  `).join('');
}

function openDishDiscovery(ix) {
  const d = DISH_CRAVINGS[ix];
  if (!d) return;
  const matches = [];
  for (const st of dedupeStoreList(STATE.stores)) {
    for (const it of (st.items || [])) {
      const hay = `${it.name || ''} ${it.cat || ''} ${it.descr || ''}`;
      if (d.kw.some(k => hay.includes(k))) {
        matches.push({ store: st, item: it });
      }
    }
  }
  matches.sort((a, b) => (b.store.rating || 4.5) - (a.store.rating || 4.5) || a.item.price - b.item.price);
  const top = matches.slice(0, 35);
  openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
      <div>
        <div style="font-weight:900;font-size:16px;color:var(--brand)">🍽️ ${esc(d.label)}</div>
        <div style="font-size:11.5px;color:var(--muted)">تم العثور على ${matches.length} صنف بالأسعار الرسمية للمطاعم</div>
      </div>
      <button onclick="closeModal()" style="border:none;background:var(--bg);width:32px;height:32px;border-radius:50%;font-weight:900;cursor:pointer">✕</button>
    </div>
    <div style="display:flex;flex-direction:column;gap:8px">
      ${top.length ? top.map(({ store, item }) => `
        <div style="display:flex;align-items:center;gap:10px;padding:9px;border:1px solid var(--line);border-radius:14px;background:var(--bg)">
          <img src="${esc(item.img || store.logo)}" onerror="this.src='/logo.jpg'" style="width:58px;height:58px;border-radius:12px;object-fit:cover;flex-shrink:0">
          <div style="flex:1;min-width:0;cursor:pointer" onclick="closeModal();openStore('${store.id}')">
            <div style="font-size:11px;color:var(--brand);font-weight:800">${esc(store.name)} • ⭐ ${store.rating || 4.8}</div>
            <div style="font-weight:900;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(item.name)}</div>
            <div style="font-size:13px;font-weight:900;color:var(--green)">${fmt(item.price)} ج</div>
          </div>
          <button class="chip on" style="flex-shrink:0" onclick="openCustomizeModal('${store.id}','${item.id}')">+ أضف</button>
        </div>
      `).join('') : '<div style="text-align:center;padding:24px;color:var(--muted)">لا توجد أصناف مطابقة حالياً</div>'}
    </div>
  `);
}

function renderQuickReorder() {
  const sec = $('quickReorderSection');
  if (!sec) return;
  const orders = (STATE.myOrders || []).filter(o => o.lines && o.storeId && o.storeId !== 'rides').slice(0, 5);
  if (!orders.length) {
    sec.classList.add('hide');
    sec.innerHTML = '';
    return;
  }
  sec.classList.remove('hide');
  sec.innerHTML = `
    <div class="sec-h">
      <div class="sec-t">🔁 اطلب تاني بنقرة واحدة</div>
      <span class="sec-more">طلباتك السابقة</span>
    </div>
    <div class="reorder-scroll">
      ${orders.map(o => `
        <div class="reorder-card">
          <div>
            <div style="font-weight:900;font-size:13.5px;color:var(--brand);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">🏪 ${esc(o.restaurant)}</div>
            <div style="font-size:11.5px;color:var(--muted);margin-top:3px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(o.items || '')}</div>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px">
            <b style="font-size:13px">${fmt(o.totalDue || o.price)} ج</b>
            <button class="chip on" style="font-size:11.5px;padding:5px 11px" onclick="reorderOneClick('${o.id}')">🔁 إعادة الطلب</button>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function renderFbOffers() {
  const box = $('fbOffersBox');
  if (!box) return;
  box.innerHTML = (STATE.fbOffers || []).map(f => `
    <div class="fb-offer-card" onclick="openStore('${f.storeId}')">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
        <span class="badge b-acc" style="font-size:10px">📘 ${esc(f.badge)}</span>
        <span style="font-size:10.5px;color:var(--muted)">${esc(f.postedAgo)}</span>
      </div>
      <div style="font-weight:900;font-size:13.5px;color:var(--brand)">${esc(f.storeName)} <span style="font-size:11px;color:var(--muted)">(${esc(f.city)})</span></div>
      <div style="font-size:12.5px;font-weight:700;margin:5px 0;line-height:1.45">${esc(f.title)}</div>
      <div class="price-pair">
        <span class="price-new">${fmt(f.appPrice)} ج</span>
      </div>
    </div>
  `).join('');
}

function renderStories() {
  const box = $('storiesBar');
  if (!box) return;
  box.innerHTML = (STATE.stories || []).map((st, idx) => `
    <div class="story-node" onclick="openStoryViewer(${idx})">
      <div class="story-ring">
        <img src="${esc(st.logo)}" onerror="this.src='/logo.jpg'" alt="">
        <span class="story-badge">${esc(st.badge || 'عرض')}</span>
      </div>
      <div class="story-name">${esc(st.storeName)}</div>
    </div>
  `).join('');
}

let activeStoryIdx = 0;
let storyAutoTimer = null;
let storyProgTimer = null;
let storyTouchStartX = 0;

function closeStoryViewer() {
  if (storyAutoTimer) { clearTimeout(storyAutoTimer); storyAutoTimer = null; }
  if (storyProgTimer) { clearInterval(storyProgTimer); storyProgTimer = null; }
  const fs = $('storyFullscreen');
  if (fs) {
    fs.classList.add('hide');
    fs.innerHTML = '';
  }
}

function nextStory() {
  const total = (STATE.stories || []).length;
  if (!total) return closeStoryViewer();
  if (activeStoryIdx < total - 1) openStoryViewer(activeStoryIdx + 1);
  else closeStoryViewer();
}

function prevStory() {
  if (activeStoryIdx > 0) openStoryViewer(activeStoryIdx - 1);
  else openStoryViewer(0);
}

function openStoryViewer(idx) {
  const stories = STATE.stories || [];
  const st = stories[idx];
  if (!st) return closeStoryViewer();
  activeStoryIdx = idx;
  if (storyAutoTimer) { clearTimeout(storyAutoTimer); storyAutoTimer = null; }
  if (storyProgTimer) { clearInterval(storyProgTimer); storyProgTimer = null; }

  const store = STATE.stores.find(s => s.id === st.storeId);
  const fs = $('storyFullscreen');
  if (!fs) return;
  const isVid = st.mediaType === 'video' || String(st.media || '').toLowerCase().endsWith('.mp4');
  const vidUrl = isVid && typeof resolveVideoUrl === 'function' ? resolveVideoUrl(st.media) : st.media;
  fs.innerHTML = `
      ${isVid
      ? `<video class="story-fs-media" src="${esc(vidUrl)}" autoplay loop muted playsinline style="object-fit:cover"></video>`
      : `<img class="story-fs-media" src="${esc(st.media)}" onerror="this.src='/logo.jpg'" alt="${esc(st.storeName)}">`}
    <div class="story-fs-scrim"></div>
    <div class="story-fs-top">
      <div class="story-fs-bars">
        ${stories.map((_, i) => `<div class="story-fs-bar"><i id="stBar-${i}" style="width:${i < idx ? '100%' : '0%'}"></i></div>`).join('')}
      </div>
      <div class="story-fs-head">
        <img src="${esc(st.logo)}" onerror="this.src='/logo.jpg'" style="width:44px;height:44px;border-radius:50%;border:2px solid #fbbf24;object-fit:cover;flex-shrink:0">
        <div style="flex:1;min-width:0">
          <div style="font-weight:900;font-size:15.5px;display:flex;align-items:center;gap:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">
            <span>${esc(st.storeName)}</span>
            ${store?.verified ? '<span style="font-size:13px">✅</span>' : ''}
          </div>
          <div style="font-size:11.5px;color:rgba(255,255,255,0.82);font-weight:700">${esc(st.badge || store?.city || 'كفر شكر وبنها')} • ${idx + 1} / ${stories.length}</div>
        </div>
        <button class="story-fs-close" aria-label="إغلاق" onclick="closeStoryViewer()">✕</button>
      </div>
    </div>

    <div class="story-fs-tap-prev" onclick="prevStory()" title="السابق"></div>
    <div class="story-fs-tap-next" onclick="nextStory()" title="التالي"></div>

    <div class="story-fs-bottom">
      <div style="display:inline-flex;align-items:center;gap:6px;background:rgba(255,107,0,0.92);color:#fff;font-size:11.5px;font-weight:900;padding:4px 12px;border-radius:999px;margin-bottom:10px">🔥 عرض رسمي مباشر من المطعم</div>
      <div style="font-size:20px;font-weight:900;line-height:1.45;margin-bottom:10px;text-shadow:0 2px 10px rgba(0,0,0,0.6)">${esc(st.title)}</div>
      ${store ? `<div style="font-size:12.5px;color:rgba(255,255,255,0.85);margin-bottom:14px">📍 ${esc(store.city || 'كفر شكر')} • ⭐ ${store.rating || 4.8} • 📦 ${store.items?.length || 0} صنف بالسعر الرسمي</div>` : ''}
      <div style="display:flex;gap:8px;align-items:center">
        ${idx > 0 ? `<button onclick="prevStory()" style="border:1px solid rgba(255,255,255,0.3);background:rgba(15,23,42,0.72);color:#fff;border-radius:14px;padding:13px 14px;font-family:inherit;font-weight:900;font-size:13px;cursor:pointer">→ السابق</button>` : ''}
        ${store ? `<button class="btn" style="margin:0;flex:1;padding:14px 16px;font-size:15px" onclick="closeStoryViewer();openStore('${store.id}')">${esc(st.cta || 'تصفح المنيو واطلب الآن')} ←</button>` : ''}
        ${idx < stories.length - 1 ? `<button onclick="nextStory()" style="border:1px solid rgba(255,255,255,0.3);background:rgba(15,23,42,0.72);color:#fff;border-radius:14px;padding:13px 14px;font-family:inherit;font-weight:900;font-size:13px;cursor:pointer">التالي ←</button>` : ''}
      </div>
    </div>
  `;
  fs.classList.remove('hide');
  fs.ontouchstart = (e) => { storyTouchStartX = e.touches?.[0]?.clientX || 0; };
  fs.ontouchend = (e) => {
    const endX = e.changedTouches?.[0]?.clientX || 0;
    const dx = endX - storyTouchStartX;
    if (Math.abs(dx) > 45) {
      if (dx > 0) nextStory(); else prevStory();
    }
  };

  let pct = 0;
  const durationMs = 6000;
  const stepMs = 100;
  const barEl = $('stBar-' + idx);
  storyProgTimer = setInterval(() => {
    pct = Math.min(100, pct + (stepMs / durationMs) * 100);
    if (barEl) barEl.style.width = pct + '%';
  }, stepMs);
  storyAutoTimer = setTimeout(() => { nextStory(); }, durationMs);
}

function formatEgyptWaPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '201024713976';
  if (digits.startsWith('20')) return digits;
  if (digits.startsWith('0')) return '2' + digits;
  return '20' + digits;
}

function dedupeAddressUi(...parts) {
  const norm = s => String(s || '').trim()
    .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
    .replace(/طسفا/g, 'تصفا').replace(/[\s\u064B-\u065F]+/g, ' ').toLowerCase();
  const seen = [];
  for (const rawPart of parts) {
    for (const piece of String(rawPart || '').split(/[-—،,()]+/).map(x => x.trim()).filter(Boolean)) {
      const np = norm(piece);
      if (np.length < 2) continue;
      if (!seen.some(s => s.norm === np || s.norm.includes(np) || np.includes(s.norm))) {
        seen.push({ raw: piece, norm: np });
      }
    }
  }
  return seen.map(s => s.raw).join(' — ');
}

function buildRestaurantWaInvoiceUrl(orderObj, storePhone, landmark = '') {
  const waPhone = formatEgyptWaPhone(storePhone);
  const cleanFullAddr = dedupeAddressUi(orderObj.addr, landmark);
  const isCourierHub = orderObj.deliveryMode === 'courier';
  const lines = [
    isCourierHub
      ? `🛵 *طلب توصيل جديد عبر مناديب أوردرك (${orderObj.restaurant})*`
      : '🛍️ *طلب جديد عبر تطبيق أوردرك - Orderak*',
    '━━━━━━━━━━━━━━',
    `🧾 *رقم الطلب:* ${orderObj.id}`,
    `👤 *اسم العميل:* ${orderObj.customer}`,
    `📞 *موبايل العميل للتأكيد الفوري:* ${orderObj.phone}`,
    `📍 *العنوان بالتفصيل:* ${cleanFullAddr}`,
    '━━━━━━━━━━━━━━',
    ...(isCourierHub ? [`🏪 *المطلوب شراؤه من:* ${orderObj.restaurant}`] : []),
    '🍽️ *تفاصيل الطلب:*',
    `${orderObj.items}`,
    ...(orderObj.notes && String(orderObj.notes).trim() ? [`📝 *ملاحظات العميل:* ${String(orderObj.notes).trim()}`] : []),
    '━━━━━━━━━━━━━━',
    `💵 *إجمالي الطلبات (السعر الرسمي):* ${fmt(orderObj.originalPrice)} ج`,
    '🛵 *رسوم التوصيل:* يُرجى تحديد قيمة التوصيل لهذه المنطقة وإبلاغ العميل بها فوراً (نظراً لاختلاف المسافة وأسعار المواصلات الحالية)',
    ...(orderObj.promoDiscount > 0 ? [`🎟️ *خصم الكود (${orderObj.promoCode}):* -${fmt(orderObj.promoDiscount)} ج`] : []),
    `✅ *المطلوب تحصيله عند الاستلام:* *${fmt(orderObj.price)} ج* + ثمن التوصيل`,
    '💳 *طريقة الدفع:* عند الاستلام كاش للمندوب (COD)',
    '━━━━━━━━━━━━━━',
    `⏱️ *مطلوب الآن:* يرجى الرد على الواتساب أو الاتصال فوراً برقم العميل (${orderObj.phone}) لتحديد ثمن التوصيل وإبلاغه أن الطلب في التجهيز وموعد الوصول خلال ${orderObj.etaWindow || '15–30 دقيقة'}.`
  ];
  return `https://wa.me/${waPhone}?text=${encodeURIComponent(lines.join('\n'))}`;
}

function renderHeroBanner() {
  const box = $('heroBanner');
  if (!box) return;
  const hr = new Date().getHours();
  const isEn = typeof getAppLang === 'function' && getAppLang() === 'en';
  const mealGreeting = isEn
    ? (hr < 12 ? 'Good Morning • Fast Breakfast & Coffee' : hr < 18 ? 'Lunch Time • Fresh Local Kitchens' : 'Evening • Fresh Meals & Express Courier')
    : (hr < 12 ? 'صباح الخير • فطارك وقهوتك في دقائق' : hr < 18 ? 'وقت الغداء • أشهى مطاعم كفر شكر وبنها' : 'اطلب عشاك الآن • توصيل سريع لحد باب البيت');
  const bn = isEn
    ? {
        title: 'Order Top Restaurants, McDonald\'s, KFC & Groceries at Official Prices',
        subtitle: 'Kafr Shukr, New Extension, Tasfa, Kafr Tasfa & Banha • Cash on Delivery',
        tag: 'Cash on Delivery • Live Sync',
        img: 'img/hero.jpg'
      }
    : ((STATE.meta.banners && STATE.meta.banners[0]) || {
        title: 'اطلب أشهى الأكلات والمقاضي بسعر المطعم الرسمي',
        subtitle: 'كفر شكر وتصفا وكفر تصفا وبنها • الدفع عند الاستلام كاش',
        tag: 'الدفع عند الاستلام كاش',
        img: 'img/hero.jpg'
      });
  box.innerHTML = `
    <div class="hero-editorial" style="background-image:url('${esc(bn.img || 'img/hero.jpg')}')">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;position:relative;z-index:2">
        <span style="background:rgba(255,90,0,0.28);color:#fed7aa;border:1px solid rgba(251,146,60,0.45);font-size:10.5px;font-weight:800;padding:3px 10px;border-radius:999px;letter-spacing:0.2px">${esc(bn.tag)}</span>
        <span style="font-size:11px;font-weight:800;color:#6ee7b7">${mealGreeting}</span>
      </div>
      <div style="font-size:16.5px;font-weight:900;margin-top:10px;line-height:1.45;color:#ffffff;position:relative;z-index:2;letter-spacing:-0.01em">${esc(bn.title)}</div>
      <div style="font-size:12px;color:#e2e8f0;margin-top:5px;position:relative;z-index:2">${esc(bn.subtitle)}</div>
      <div class="hero-cta-row">
        <button class="hero-cta-btn primary" onclick="goTab('reels')">🎬 ${isEn ? 'Watch Food Reels' : 'شاهد الريلز والعروض'}</button>
        <button class="hero-cta-btn glass" onclick="if(typeof openViralGrowthHub==='function')openViralGrowthHub()">📲 ${isEn ? 'Share & QR Poster' : 'انشر التطبيق + كود QR'}</button>
      </div>
    </div>
  `;
}

let flashTickTimer = null;
function renderFlashDeals() {
  const box = $('flashDealsBox');
  if (!box) return;
  box.innerHTML = (STATE.flashDeals || []).map(fd => {
    const pctLeft = Math.min(100, Math.round((fd.claimed / (fd.limit || 50)) * 100));
    return `
      <div class="flash-card" onclick="openStore('${fd.storeId}')">
        <div class="flash-img" style="background-image:url('${esc(fd.img)}')">
          <span class="flash-timer" data-ends="${fd.endsAt}">00:00:00</span>
          <span class="flash-pct">خصم ${fd.discountPct}%</span>
        </div>
        <div class="flash-body">
          <div style="font-size:11px;color:var(--brand);font-weight:800">${esc(fd.storeName)}</div>
          <div class="flash-title">${esc(fd.title)}</div>
          <div class="price-pair" style="margin-top:6px">
            <span class="price-new">${fmt(fd.flashPrice)} ج</span>
            <span class="price-old">${fmt(fd.originalPrice)} ج</span>
          </div>
          <div class="flash-prog"><div style="width:${pctLeft}%"></div></div>
          <div style="font-size:10.5px;color:var(--muted);margin-top:4px">تم حجز ${fd.claimed} من ${fd.limit}</div>
        </div>
      </div>
    `;
  }).join('');
  updateFlashCountdowns();
  if (!flashTickTimer) flashTickTimer = setInterval(updateFlashCountdowns, 1000);
}

function updateFlashCountdowns() {
  document.querySelectorAll('.flash-timer[data-ends]').forEach(el => {
    const diff = Math.max(0, Number(el.dataset.ends) - Date.now());
    const h = String(Math.floor(diff / 3600000)).padStart(2, '0');
    const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
    const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
    el.textContent = `⏳ ${h}:${m}:${s}`;
  });
}

function renderCats() {
  const box = $('catsGrid');
  if (!box) return;
  box.innerHTML = CATS.map(c => `
    <div class="cat-pill ${STATE.catFilter === c.k ? 'on' : ''}" onclick="STATE.catFilter='${c.k}';renderCats();renderStores()">
      <img src="${c.img}" onerror="this.src='/logo.jpg'" alt="">
      <span>${esc(typeof trCat === 'function' ? trCat(c.l) : c.l)}</span>
    </div>
  `).join('');
}

async function loadAiRecs() {
  const box = $('aiRecsBox');
  if (!box) return;
  try {
    const r = await api('/api/recommendations?cid=' + encodeURIComponent(STATE.cid));
    $('aiMealTime').textContent = r.mealTime || 'مخصص لك';
    const isEn = typeof getAppLang === 'function' && getAppLang() === 'en';
    const egpLabel = typeof t === 'function' ? t('egp') : 'ج';
    box.innerHTML = (r.picks || []).map(p => {
      const fullSt = STATE.stores.find(x => x.id === p.storeId);
      const dispStore = typeof trStoreName === 'function' ? trStoreName(fullSt || { id: p.storeId, name: p.storeName }) : p.storeName;
      return `
      <div class="ai-card" onclick="openStore('${p.storeId}')">
        <div class="ai-card-img" style="background-image:url('${esc(p.item.img || p.storeLogo)}')">
          <span class="ai-card-reason">${isEn ? (p.item.isRealOffer ? 'Official Deal' : 'Official Price') : (p.item.isRealOffer ? 'عرض رسمي' : 'السعر الرسمي')}</span>
        </div>
        <div style="padding:8px">
          <div style="font-size:10.5px;color:var(--brand);font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(dispStore)}</div>
          <div style="font-size:12.5px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.item.name)}</div>
          <div class="price-pair" style="margin-top:4px;margin-bottom:6px">
            <span class="price-new" style="font-size:13px">${fmt(p.item.price)} ${egpLabel}</span>
          </div>
          <div data-step="${p.storeId}:${p.item.id}">${renderInlineStepper(p.storeId, p.item.id, false)}</div>
        </div>
      </div>
    `; }).join('');
  } catch {}
}

let searchDebounce = null;
function onSmartSearch() {
  clearTimeout(searchDebounce);
  searchDebounce = setTimeout(async () => {
    const q = ($('q')?.value || '').trim();
    if (!q) { renderStores(); return; }
    try {
      const r = await api('/api/search?q=' + encodeURIComponent(q));
      renderStores((r.results || []).map(x => x.store || x));
    } catch { renderStores(); }
  }, 180);
}

let storeSortMode = 'all';
let storeCityFilter = 'all';
function setCityFilter(city) {
  storeCityFilter = city;
  $('city-all')?.classList.toggle('on', city === 'all');
  $('city-ks')?.classList.toggle('on', city === 'كفر شكر');
  $('city-bn')?.classList.toggle('on', city === 'بنها');
  renderStores();
}
function setStoreSort(mode) {
  storeSortMode = mode;
  ['all', 'rating', 'fast', 'offers', 'open'].forEach(k => $('srt-' + k)?.classList.toggle('on', k === mode));
  renderStores();
}

function launchConfetti() {
  const colors = ['#ff6b00', '#fbbf24', '#10b981', '#ef4444', '#3b82f6'];
  for (let i = 0; i < 26; i++) {
    const el = document.createElement('div');
    el.className = 'confetti-piece';
    el.style.left = Math.random() * 100 + 'vw';
    el.style.background = colors[i % colors.length];
    el.style.animationDelay = (Math.random() * 0.4) + 's';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2200);
  }
}

function dedupeStoreList(list) {
  const seenIds = new Set();
  const seenNames = new Set();
  return (list || []).filter(s => {
    if (!s || !s.id || seenIds.has(s.id)) return false;
    const norm = String(s.name || '').replace(/\(.*?\)|-|\s+/g, '').toLowerCase();
    if (norm && seenNames.has(norm)) return false;
    seenIds.add(s.id);
    if (norm) seenNames.add(norm);
    return true;
  });
}

function renderStores(customList = null) {
  const q = ($('q')?.value || '').trim();
  let base = dedupeStoreList(customList || STATE.stores.filter(s => {
    if (!q && STATE.catFilter && s.category !== STATE.catFilter) return false;
    if (!q) return true;
    const ql = q.toLowerCase();
    return s.name.toLowerCase().includes(ql) || String(s.address || '').toLowerCase().includes(ql) || (s.items || []).some(i => i.name.toLowerCase().includes(ql));
  }));
  if (storeCityFilter !== 'all') base = base.filter(s => String(s.city || '').includes(storeCityFilter));
  if (storeSortMode === 'open') base = base.filter(s => s.isOpen !== false);
  else if (storeSortMode === 'offers') base = base.filter(s => (s.realOffersCount || 0) > 0).sort((a, b) => (b.realOffersCount || 0) - (a.realOffersCount || 0));
  else if (storeSortMode === 'fast') base = [...base].sort((a, b) => (a.prepMinutes || 30) - (b.prepMinutes || 30));
  else if (storeSortMode === 'rating') base = [...base].sort((a, b) => (b.rating || 0) - (a.rating || 0));
  $('storesTitle').textContent = STATE.catFilter
    ? (typeof trCat === 'function' ? trCat(STATE.catFilter) : STATE.catFilter)
    : (typeof t === 'function' ? t('storesTitle') : 'المطاعم والمتاجر المتاحة');
  const isEn = typeof getAppLang === 'function' && getAppLang() === 'en';
  const egpLbl = typeof t === 'function' ? t('egp') : 'ج';
  $('storesCount').textContent = isEn ? `${base.length} places` : `${base.length} متجر`;
  const box = $('storesList');
  if (!base.length) {
    box.innerHTML = `<div class="fcard" style="text-align:center;color:var(--muted)">${isEn ? 'No matching results for' : 'لا توجد نتائج مطابقة للبحث'} "${esc(q)}"</div>`;
    return;
  }
  box.innerHTML = base.map(s => {
    const isFav = STATE.favs.includes(s.id);
    const dispName = typeof trStoreName === 'function' ? trStoreName(s) : s.name;
    const dispCity = typeof trCity === 'function' ? trCity(s.city || 'كفر شكر') : (s.city || 'كفر شكر');
    const specTxt = isEn ? (s.specialtyEn || s.specialty) : s.specialty;
    const previews = (s.items || []).slice(0, 6).map(it => `
      <div class="pv-item">
        <img src="${esc(it.img || s.logo)}" onerror="this.src='/logo.jpg'" alt="">
        <div class="pv-item-tx">
          <div>
            <div class="pv-item-nm">${esc(it.name)}</div>
            <div class="price-pair" style="margin-top:2px">
              <span class="price-new" style="font-size:12px">${fmt(it.price)} ${egpLbl}</span>
            </div>
          </div>
          ${s.browseOnly ? '' : `<div data-step="${s.id}:${it.id}">${renderInlineStepper(s.id, it.id, false)}</div>`}
        </div>
      </div>
    `).join('');
    return `
      <div class="store-card" onclick="openStore('${s.id}')">
        <button class="fav-btn ${isFav ? 'on' : ''}" onclick="event.stopPropagation();toggleFav('${s.id}')">${isFav ? '❤️' : '🤍'}</button>
        <div class="store-top">
          <img class="store-logo" src="${esc(s.logo)}" onerror="this.src='/logo.jpg'" alt="${esc(dispName)}">
          <div class="store-info">
            <div class="store-name">${esc(dispName)} ${s.verified ? `<svg title="${isEn ? 'Verified Store' : 'متجر موثق'}" width="15" height="15" viewBox="0 0 24 24" fill="#2563eb" style="flex-shrink:0"><path d="M12 2l2.4 2.4 3.4-.5 1.1 3.2 2.9 1.7-.9 3.3 1.5 3.1-2.5 2.3-.2 3.4-3.3.7-2 2.8-3.1-1.3-3.1 1.3-2-2.8-3.3-.7-.2-3.4-2.5-2.3 1.5-3.1-.9-3.3 2.9-1.7 1.1-3.2 3.4.5L12 2zm-1.2 13.6l5.3-5.3-1.4-1.4-3.9 3.9-1.8-1.8-1.4 1.4 3.2 3.2z" fill-rule="evenodd"/></svg>` : ''} ${!s.isOpen ? `<span class="badge b-cancel">${isEn ? 'Closed' : 'مغلق مؤقتاً'}</span>` : ''}</div>
            <div class="store-meta">
              <span>📍 ${esc(dispCity)}</span>
              <span>⭐ ${s.rating || 4.8} (${fmt(s.reviewsCount || 250)} ${isEn ? 'reviews' : 'تقييم'})</span>
              <span>⏱️ ${s.prepMinutes || 25} ${isEn ? 'm' : 'د'}</span>
              <span>📦 ${s.items?.length || 0}</span>
            </div>
            <span class="badge ${s.browseOnly ? 'deliv-pill-browse' : (s.deliveryMode === 'courier' ? 'deliv-pill-courier' : 'deliv-pill-direct')}">${s.browseOnly ? (isEn ? '👀 Browse Only (No Delivery)' : '👀 للعرض بالفرع فقط (بدون توصيل)') : (s.deliveryMode === 'courier' ? (isEn ? '⚡ Courier Hub Delivery' : '⚡ توصيل عبر كباتن وشركات التوصيل') : (isEn ? '🛵 Direct Store Delivery' : '🛵 توصيل مباشر من المطعم'))}</span>
            ${specTxt ? `<div class="specialty-pill">${typeof t === 'function' ? t('specialtyPrefix') : '⭐ مميز بـ:'} ${esc(specTxt)}</div>` : ''}
          </div>
        </div>
        ${previews ? `<div class="store-preview">${previews}</div>` : ''}
      </div>
    `;
  }).join('');
}

function toggleFav(sid) {
  if (STATE.favs.includes(sid)) STATE.favs = STATE.favs.filter(x => x !== sid);
  else STATE.favs.push(sid);
  setLS('alfahd.favs', STATE.favs);
  renderStores();
}

let storeMenuFilter = '';
let storeCatSelected = '';
function openStore(sid) {
  STATE.openStoreId = sid;
  STATE.storeTab = 'menu';
  storeMenuFilter = '';
  storeCatSelected = '';
  const s = STATE.stores.find(x => x.id === sid);
  if (!s) return;
  const isEnSt = typeof getAppLang === 'function' && getAppLang() === 'en';
  const stDispName = typeof trStoreName === 'function' ? trStoreName(s) : s.name;
  const stSpec = isEnSt ? (s.specialtyEn || s.specialty) : s.specialty;
  const stOffer = isEnSt ? (s.openingOfferEn || s.openingOffer) : s.openingOffer;
  $('spName').textContent = stDispName;
  $('spCover').innerHTML = `
    <div class="fcard">
      <div style="display:flex;gap:12px;align-items:center">
        <img src="${esc(s.logo)}" onerror="this.src='/logo.jpg'" style="width:76px;height:76px;border-radius:18px;object-fit:cover">
        <div style="flex:1">
          <div style="font-size:17px;font-weight:900">${esc(stDispName)}</div>
          <div style="font-size:11.5px;color:var(--muted);margin:3px 0">📍 ${esc(typeof trCity === 'function' ? trCity(s.city || 'كفر شكر') : (s.city || 'كفر شكر'))} • ⭐ ${s.rating || 4.8} (${fmt(s.reviewsCount || 250)} ${isEnSt ? 'reviews' : 'تقييم'}) • ⏱️ ${s.prepMinutes} ${isEnSt ? 'm' : 'د'}</div>
          <span class="badge ${s.browseOnly ? 'deliv-pill-browse' : (s.deliveryMode === 'courier' ? 'deliv-pill-courier' : 'deliv-pill-direct')}">${s.browseOnly ? (isEnSt ? '👀 Browse Store Prices Only (No Delivery)' : '👀 للعرض والمشاهدة فقط (بدون توصيل)') : (s.deliveryMode === 'courier' ? (isEnSt ? '⚡ Express Orderak Courier Dispatch' : '⚡ توصيل عبر مناديب وشركات التوصيل (يشتريه ويجيبهولك)') : (isEnSt ? '🛵 Direct Store Delivery' : '🛵 توصيل مباشر من المطعم'))}</span>
        </div>
      </div>
      ${stSpec ? `<div class="specialty-pill" style="margin-top:9px">${isEnSt ? '⭐ Specialty:' : '⭐ مميز بـ:'} ${esc(stSpec)}</div>` : ''}
      ${stOffer ? `<div style="margin-top:6px;padding:7px 10px;border-radius:10px;background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46;font-size:11.5px;font-weight:800">${esc(stOffer)}</div>` : ''}
      ${s.browseOnly ? `<div style="margin-top:8px;padding:8px 10px;border-radius:10px;background:#fef3c7;color:#92400e;font-size:12px;font-weight:800">📢 هذا المتجر لعرض الكتالوج وعروض الفروع فقط — لا يدعم التوصيل عبر التطبيق.</div>` : ''}
      <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">
        <button class="chip" style="flex:1;justify-content:center" onclick="openExternalLink('tel:${esc(s.phone)}')">📞 ${isEnSt ? (s.browseOnly ? 'Hotline' : 'Call Store') : (s.browseOnly ? 'الخط الساخن للفروع' : 'اتصال بالمتجر')} (${esc(s.phone)})</button>
        ${s.browseOnly ? '' : `<button class="chip on" style="flex:1;justify-content:center" onclick="openExternalLink('https://wa.me/${formatEgyptWaPhone(s.phone)}')">💬 ${isEnSt ? 'Store WhatsApp' : 'واتساب المتجر'}</button>`}
        ${s.facebookUrl ? `<button class="chip" style="justify-content:center;background:#eff6ff;color:#1d4ed8;border-color:#bfdbfe" onclick="openExternalLink('${esc(s.facebookUrl)}')">📘 ${isEnSt ? 'Facebook' : 'فيسبوك'}</button>` : ''}
      </div>
      ${Array.isArray(s.branches) && s.branches.length ? `
        <div style="margin-top:10px;padding-top:10px;border-top:1px dashed var(--line)">
          <div style="font-weight:900;font-size:12px;color:var(--brand);margin-bottom:6px">📍 ${isEnSt ? `Branches (${s.branches.length}):` : `فروع ${esc(s.name)} (${s.branches.length} فروع):`}</div>
          <div style="display:flex;flex-direction:column;gap:5px">
            ${s.branches.map(b => `
              <div style="font-size:11.5px;background:var(--bg);padding:6px 9px;border-radius:10px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
                <span><b>${esc(b.name)}:</b> ${esc(b.address)}</span>
                <span dir="ltr" style="font-weight:900;color:var(--brand)">${(b.phones || []).map(p => `<a href="tel:${esc(p)}" onclick="event.preventDefault();openExternalLink('tel:${esc(p)}')" style="color:var(--brand);text-decoration:none;margin-inline-start:6px">📞 ${esc(p)}</a>`).join('')}</span>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    </div>
  `;
  switchStoreTab('menu');
  $('storeSheet').classList.remove('hide');
  updateCartBadges();
}

function switchStoreTab(tab) {
  STATE.storeTab = tab;
  ['menu', 'reviews', 'info'].forEach(t => $('spT-' + t)?.classList.toggle('on', t === tab));
  const s = STATE.stores.find(x => x.id === STATE.openStoreId);
  if (!s) return;
  const body = $('spBody');

  if (tab === 'menu') {
    const allItems = s.items || [];
    const uniqueCats = [...new Set(allItems.filter(i => !i.isRealOffer && i.cat).map(i => i.cat))];
    const qMenu = storeMenuFilter.trim().toLowerCase();
    const filtered = allItems.filter(i => {
      if (storeCatSelected && i.cat !== storeCatSelected) return false;
      if (qMenu) {
        return String(i.name || '').toLowerCase().includes(qMenu) || String(i.descr || '').toLowerCase().includes(qMenu) || String(i.cat || '').toLowerCase().includes(qMenu);
      }
      return true;
    });
    const realOffers = filtered.filter(i => i.isRealOffer);
    const regularItems = filtered.filter(i => !i.isRealOffer);
    const isEnM = typeof getAppLang === 'function' && getAppLang() === 'en';
    const htmlTop = '';
    const renderItemCard = (it) => {
      const inCartQty = getStoreItemQty(s.id, it.id);
      return `
        <div class="menu-item ${it.available === false ? 'unavail' : ''}">
          <img src="${esc(it.img || s.logo)}" onerror="this.src='/logo.jpg'" alt="">
          <div style="flex:1;min-width:0">
            <div style="font-weight:900;font-size:14.5px">${esc(it.name)}</div>
            ${it.descr ? `<div style="font-size:11.5px;color:var(--muted);margin:2px 0">${esc(it.descr)}</div>` : ''}
            <div class="price-pair" style="margin-top:4px">
              <span class="price-new">${fmt(it.price)} ${isEnM ? 'EGP' : 'ج'}</span>
              ${Array.isArray(it.sizes) && it.sizes.length > 1 ? `<span class="badge b-acc" style="font-size:10px">${it.sizes.map(sz => `${esc(sz.label)}: ${fmt(Number(it.price) + Number(sz.extra || 0))} ${isEnM ? 'EGP' : 'ج'}`).join(' • ')}</span>` : (it.isRealOffer ? `<span class="badge b-new" style="font-size:10px">${isEnM ? '🔥 Deal' : '🔥 عرض رسمي'}</span>` : `<span style="font-size:10.5px;color:var(--muted)">${isEnM ? 'Official price' : 'السعر الرسمي'}</span>`)}
            </div>
            ${it.available === false ? `<div style="color:var(--red);font-size:11px;font-weight:900;margin-top:4px">${isEnM ? 'Unavailable' : 'غير متاح حالياً'}</div>` : ''}
          </div>
          ${it.available === false ? '' : (s.browseOnly ? `<span class="badge b-acc" style="font-size:10px;white-space:nowrap">${isEnM ? '👀 View Only' : '👀 للعرض فقط'}</span>` : `
            <div class="step">
              ${inCartQty > 0 ? `<button onclick="quickAdjustItem('${s.id}','${it.id}',-1)">−</button><b style="min-width:18px;text-align:center">${inCartQty}</b>` : ''}
              <button onclick="openCustomizeModal('${s.id}','${it.id}')">+</button>
            </div>
          `)}
        </div>
      `;
    };

    const popularTop = !qMenu && !storeCatSelected ? allItems.filter(i => i.popular && i.available !== false).slice(0, 6) : [];
    const storeReels = !qMenu && !storeCatSelected ? (STATE.reels || []).map((r, ix) => ({ r, ix })).filter(x => x.r.storeId === s.id) : [];
    let html = `
      <div class="store-sticky-bar">
        <div style="padding:0 14px 4px">
          <input id="spMenuSearch" value="${esc(storeMenuFilter)}" placeholder="${isEnM ? `🔍 Search ${esc(trStoreName(s))} menu...` : `🔍 ابحث في منيو ${esc(s.name)}...`}" oninput="storeMenuFilter=this.value;switchStoreTab('menu')">
        </div>
        ${uniqueCats.length > 1 ? `
          <div class="store-cat-bar">
            <button class="chip ${storeCatSelected === '' ? 'on' : ''}" onclick="storeCatSelected='';switchStoreTab('menu')">${isEnM ? 'All' : 'الكل'} (${allItems.length})</button>
            ${uniqueCats.map(c => `<button class="chip ${storeCatSelected === c ? 'on' : ''}" onclick="storeCatSelected=decodeURIComponent('${encodeURIComponent(c)}');switchStoreTab('menu')">${esc(c)}</button>`).join('')}
          </div>
        ` : ''}
      </div>
      ${storeReels.length ? `
        <div class="sec-h" style="padding-top:10px"><div class="sec-t">${isEnM ? `🎬 Reels & Videos (${storeReels.length})` : `🎬 فيديوهات وريلز ${esc(s.name)} (${storeReels.length})`}</div></div>
        <div class="reels-strip">
          ${storeReels.map(({ r, ix }) => {
            const rawThumb = r.poster || s.logo || 'img/hero.jpg';
            const thumb = typeof resolveVideoUrl === 'function' ? resolveVideoUrl(rawThumb) : rawThumb;
            return `
            <div class="reel-thumb-card" onclick="closeSheet('storeSheet');openReelsAt(${ix})">
              <img src="${esc(thumb)}" loading="lazy" onerror="this.src='/logo.jpg'" alt="${esc(r.title)}" style="width:100%;height:100%;object-fit:cover;display:block">
              <div class="reel-thumb-play">${isEnM ? '▶ Play' : '▶ تشغيل'}</div>
              <div class="reel-thumb-cap">
                <div style="font-size:10.5px;font-weight:800;line-height:1.3">${esc(r.title)}</div>
              </div>
            </div>
          `; }).join('')}
        </div>
      ` : ''}
      ${popularTop.length ? `
        <div class="sec-h" style="padding-top:10px"><div class="sec-t">${isEnM ? '⭐ Popular Picks' : `⭐ الأكثر طلباً في ${esc(s.name)}`}</div></div>
        <div class="pop-scroll">
          ${popularTop.map(pit => `
            <div class="pop-item-card" onclick="${s.browseOnly ? "toast('👀 للعرض بالفرع فقط — لا يوجد توصيل')" : `openCustomizeModal('${s.id}','${pit.id}')`}">
              <img src="${esc(pit.img || s.logo)}" onerror="this.src='/logo.jpg'" alt="${esc(pit.name)}">
              <div style="padding:8px">
                <div style="font-weight:900;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(pit.name)}</div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-top:5px">
                  <b style="color:var(--brand);font-size:13px">${fmt(pit.price)} ج</b>
                  ${s.browseOnly ? '<span class="badge b-acc" style="font-size:10px">بالفرع</span>' : '<span class="chip on" style="padding:2px 8px;font-size:11px">+</span>'}
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      ` : ''}
    `;
    if (realOffers.length) {
      html += `<div class="sec-h"><div class="sec-t">${isEnM ? `🔥 Official Deals (${realOffers.length})` : `🔥 عروض المطعم الحقيقية (${realOffers.length})`}</div></div>` + realOffers.map(renderItemCard).join('');
    }
    let lastCat = '';
    if (regularItems.length) {
      html += `<div class="sec-h"><div class="sec-t">${isEnM ? `📋 Full Menu (${regularItems.length} items • Official Prices)` : `📋 المنيو (${regularItems.length} صنف بالسعر الرسمي)`}</div></div>`;
      html += regularItems.map(it => {
        let head = '';
        if (it.cat && it.cat !== lastCat) {
          lastCat = it.cat;
          head = `<div style="padding:10px 16px 2px;font-weight:900;font-size:13.5px;color:var(--brand)">• ${esc(it.cat)}</div>`;
        }
        return head + renderItemCard(it);
      }).join('');
    } else if (!realOffers.length) {
      html += '<div class="fcard" style="text-align:center;color:var(--muted)">لا توجد أصناف مطابقة للبحث في هذا القسم</div>';
    }
    body.innerHTML = html;
    if (qMenu) {
      const inp = $('spMenuSearch');
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    }
  } else if (tab === 'reviews') {
    const isEnRv = typeof getAppLang === 'function' && getAppLang() === 'en';
    const liveRevs = (STATE.reviews || []).filter(r => r.storeId === s.id);
    const seedRevs = (s.seedReviews || []).map(sr => ({ author: sr.user, foodRating: sr.stars || 5, driverRating: 5, comment: sr.text, verified: true, createdAt: Date.now() }));
    const combinedRevs = [...liveRevs, ...seedRevs];
    body.innerHTML = `
      <div class="fcard" style="background:linear-gradient(135deg,#fffbeb,#ffffff);border-color:#fde68a">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <div>
            <div style="font-size:22px;font-weight:900;color:#d97706">⭐ ${s.rating || 4.8} <span style="font-size:13px;color:var(--muted)">/ 5</span></div>
            <div style="font-size:12px;color:#475569;font-weight:800">${fmt(s.reviewsCount || 250)} ${isEnRv ? 'verified reviews' : 'تقييم ومراجعة موثقة'}</div>
          </div>
          <button class="btn" style="width:auto;padding:10px 14px;margin:0" onclick="openReviewModal('${s.id}')">${isEnRv ? '📸 Add Review' : '📸 أضف تقييمك'}</button>
        </div>
        ${(s.specialty || s.specialtyEn) ? `<div class="specialty-pill">${isEnRv ? '⭐ Signature Specialty:' : '⭐ تميّز المطعم:'} ${esc(isEnRv ? (s.specialtyEn || s.specialty) : s.specialty)}</div>` : ''}
      </div>
      ${combinedRevs.map(r => `
        <div class="fcard">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <b>${esc(r.author)} ${r.verified ? '✅' : ''}</b>
            <span style="font-size:11.5px;color:var(--muted)">${new Date(r.createdAt || Date.now()).toLocaleDateString(isEnRv ? 'en-US' : 'ar-EG')}</span>
          </div>
          <div style="font-size:12px;margin:4px 0">🍔 ${isEnRv ? 'Food:' : 'جودة الطعام:'} ${'⭐'.repeat(r.foodRating || 5)} &nbsp;|&nbsp; 🛵 ${isEnRv ? 'Delivery:' : 'الخدمة والتوصيل:'} ${'⭐'.repeat(r.driverRating || 5)}</div>
          <div style="font-size:13.5px;margin-top:4px;line-height:1.5">${esc(r.comment)}</div>
          ${r.photo ? `<img src="${esc(r.photo)}" style="width:100%;max-height:180px;object-fit:cover;border-radius:12px;margin-top:8px">` : ''}
        </div>
      `).join('')}
    `;
  } else {
    const isEnInfo = typeof getAppLang === 'function' && getAppLang() === 'en';
    body.innerHTML = `
      <div class="fcard">
        <div><b>📍 ${isEnInfo ? 'Address:' : 'العنوان الحقيقي:'}</b> ${esc(s.address)}</div>
        <div style="margin-top:6px"><b>📞 ${isEnInfo ? 'Phone:' : 'هاتف الدليفري:'}</b> <span dir="ltr">${esc(s.phone)}</span> ${s.phone2 ? ` / <span dir="ltr">${esc(s.phone2)}</span>` : ''}</div>
        ${Array.isArray(s.branches) && s.branches.length ? `
          <div style="margin-top:10px;padding:10px;background:var(--bg);border-radius:12px">
            <b style="color:var(--brand)">🏢 ${isEnInfo ? 'All Branches:' : 'جميع الفروع والأرقام:'}</b>
            ${s.branches.map(b => `
              <div style="margin-top:6px;font-size:12.5px">
                <div><b>${esc(b.name)}:</b> ${esc(b.address)}</div>
                <div dir="ltr" style="color:var(--brand);font-weight:900">${(b.phones || []).join(' — ')}</div>
              </div>
            `).join('')}
          </div>
        ` : ''}
        <div style="margin-top:6px"><b>📧 ${isEnInfo ? 'Email:' : 'البريد الإلكتروني:'}</b> <span dir="ltr">${esc(s.email)}</span></div>
        <div style="margin-top:6px"><b>📋 ${isEnInfo ? 'Pricing:' : 'التسعير:'}</b> ${isEnInfo ? '100% Official Restaurant Prices (Cash on Delivery)' : 'السعر الرسمي للمطعم 100% (تُطبّق الخصومات بأكواد البرومو فقط عند الدفع)'}</div>
        <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
          <button class="btn green" style="margin:0;flex:1" onclick="openExternalLink('tel:${esc(s.phone)}')">📞 ${isEnInfo ? (s.browseOnly ? 'Branch Hotline' : 'Call Store') : (s.browseOnly ? 'الخط الساخن للفروع' : 'اتصال مباشر بالمتجر')}</button>
          ${s.browseOnly ? '' : `<button class="btn dark" style="margin:0;flex:1" onclick="openExternalLink('https://wa.me/${formatEgyptWaPhone(s.phone)}')">💬 ${isEnInfo ? 'Store WhatsApp' : 'واتساب المتجر'}</button>`}
        </div>
      </div>
    `;
  }
}

function openCustomizeModal(sid, iid) {
  const s = STATE.stores.find(x => x.id === sid);
  const it = s?.items.find(x => x.id === iid);
  if (!it) return;
  if (s.browseOnly) { toast('👀 هذا المتجر لعرض الأسعار والعروض فقط — الشراء من الفرع مباشرة', 'err'); return; }
  const addons = it.addons || [];
  const sizeOptions = Array.isArray(it.sizes) && it.sizes.length
    ? it.sizes.map(sz => `<option value="${esc(sz.label)}|${Number(sz.extra || 0)}">${esc(sz.label)} (${fmt(Number(it.price) + Number(sz.extra || 0))} ج)</option>`).join('')
    : `<option value="عادي|0">عادي (${fmt(it.price)} ج)</option><option value="وسط|15">وسط (+15 ج)</option><option value="عائلي / جامبو|30">عائلي / جامبو (+30 ج)</option>`;
  openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
      <span style="font-weight:900;font-size:13px;color:var(--brand)">تخصيص الصنف</span>
      <button onclick="closeModal()" style="border:none;background:var(--bg);width:30px;height:30px;border-radius:50%;font-weight:900;cursor:pointer">✕</button>
    </div>
    <div style="display:flex;gap:12px;align-items:center;margin-bottom:12px">
      <img src="${esc(it.img || s.logo)}" style="width:68px;height:68px;border-radius:14px;object-fit:cover">
      <div style="flex:1">
        <div style="font-weight:900;font-size:16px">${esc(it.name)}</div>
        <div class="price-pair"><span class="price-new">${fmt(it.price)} ج</span></div>
      </div>
    </div>
    <label>الحجم / الاختيار</label>
    <select id="custSize">${sizeOptions}</select>
    ${addons.length ? `
      <label>إضافات وصوصات اختيارية</label>
      <div style="display:flex;flex-direction:column;gap:6px;margin-top:4px">
        ${addons.map((a) => `
          <label style="display:flex;align-items:center;gap:8px;margin:0;padding:8px 10px;background:var(--bg);border-radius:10px;color:var(--text)">
            <input type="checkbox" class="cust-addon" value="${esc(a.name)}|${a.price}" style="width:auto">
            <span style="flex:1">${esc(a.name)}</span>
            <b>+${a.price} ج</b>
          </label>
        `).join('')}
      </div>
    ` : ''}
    <label>ملاحظات خاصة للمطبخ</label>
    <input id="custNote" placeholder="مثال: بدون بصل / سبايسي / صوص منفصل">
    <button class="btn" onclick="confirmAddCustomized('${sid}','${iid}')">إضافة للسلة الموحدة 🛒</button>
  `);
}

function confirmAddCustomized(sid, iid) {
  const s = STATE.stores.find(x => x.id === sid);
  const it = s?.items.find(x => x.id === iid);
  if (!it || s?.browseOnly) return;
  const [sizeName, sizeExtra] = ($('custSize').value || 'عادي|0').split('|');
  const chosenAddons = [];
  let extra = Number(sizeExtra || 0);
  document.querySelectorAll('.cust-addon:checked').forEach(ch => {
    const [nm, pr] = ch.value.split('|');
    chosenAddons.push(nm);
    extra += Number(pr || 0);
  });
  const note = ($('custNote').value || '').trim();
  const addonsText = [sizeName !== 'عادي' ? sizeName : '', ...chosenAddons, note].filter(Boolean).join('، ');
  const key = `${iid}__${addonsText}`;

  STATE.carts[sid] = STATE.carts[sid] || {};
  if (!STATE.carts[sid][key]) {
    STATE.carts[sid][key] = {
      itemId: iid, name: it.name, addonsText,
      unitPrice: Number(it.price) + extra,
      originalUnitPrice: Number(it.originalPrice || it.price) + extra,
      qty: 0
    };
  }
  STATE.carts[sid][key].qty += 1;
  saveCartsState();
  bounceCartUi();
  syncInlineSteppers(sid, iid);
  closeModal();
  toast(`تمت إضافة "${it.name}" للسلة ✅`);
  if (STATE.openStoreId === sid) switchStoreTab('menu');
}

function bounceCartUi() {
  ['cartCnt', 'cartNavNb', 'spCartFloat'].forEach(id => {
    const el = $(id);
    if (!el) return;
    el.classList.remove('cart-pop');
    void el.offsetWidth;
    el.classList.add('cart-pop');
  });
}

function renderInlineStepper(sid, iid, browseOnly = false) {
  if (browseOnly) return '';
  const qty = getStoreItemQty(sid, iid);
  const addTxt = typeof t === 'function' ? t('addBtn') : '+ أضف';
  const remTitle = typeof t === 'function' ? t('removeTitle') : 'إزالة';
  const addTitle = typeof t === 'function' ? t('plusTitle') : 'زيادة';
  if (qty > 0) {
    return `<div class="pv-step" onclick="event.stopPropagation()"><button class="sub" type="button" onclick="event.stopPropagation();quickAdjustItem('${sid}','${iid}',-1)" title="${esc(remTitle)}">${qty === 1 ? '🗑️' : '−'}</button><span>${qty}</span><button type="button" onclick="event.stopPropagation();quickAdjustItem('${sid}','${iid}',1)" title="${esc(addTitle)}">+</button></div>`;
  }
  return `<button class="pv-add-btn" type="button" onclick="event.stopPropagation();quickAddRealItem('${sid}','${iid}',true)">${esc(addTxt)}</button>`;
}

function syncInlineSteppers(sid, iid) {
  const s = STATE.stores.find(x => x.id === sid);
  const html = renderInlineStepper(sid, iid, Boolean(s?.browseOnly));
  document.querySelectorAll(`[data-step="${sid}:${iid}"]`).forEach(node => { node.innerHTML = html; });
}

function quickAddRealItem(sid, iid, stayOnPage = false) {
  const s = STATE.stores.find(x => x.id === sid);
  const it = s?.items?.find(x => x.id === iid);
  if (!s || !it) return;
  if (!s.isOpen) return toast('المتجر مغلق مؤقتاً الآن');
  STATE.carts[sid] = STATE.carts[sid] || {};
  const key = `${iid}__`;
  if (!STATE.carts[sid][key]) {
    STATE.carts[sid][key] = { itemId: iid, name: it.name, addonsText: '', unitPrice: Number(it.price), originalUnitPrice: Number(it.originalPrice || it.price), qty: 0 };
  }
  STATE.carts[sid][key].qty += 1;
  saveCartsState();
  bounceCartUi();
  syncInlineSteppers(sid, iid);
  toast(`تمت إضافة "${it.name}" للسلة ✅`);
  if (!stayOnPage) openCart(true);
}

function quickAdjustItem(sid, iid, delta) {
  const storeCart = STATE.carts[sid];
  if (!storeCart) return;
  const key = Object.keys(storeCart).find(k => storeCart[k].itemId === iid);
  if (!key) return;
  storeCart[key].qty += delta;
  if (storeCart[key].qty <= 0) delete storeCart[key];
  if (!Object.keys(storeCart).length) delete STATE.carts[sid];
  saveCartsState();
  syncInlineSteppers(sid, iid);
  if (STATE.openStoreId === sid) switchStoreTab('menu');
}

function getStoreItemQty(sid, iid) {
  const sc = STATE.carts[sid] || {};
  return Object.values(sc).filter(x => x.itemId === iid).reduce((a, b) => a + b.qty, 0);
}

function saveCartsState() {
  setLS('alfahd.carts', STATE.carts);
  localStorage.setItem('alfahd.cartUpdatedAt', String(Date.now()));
  updateCartBadges();
}

function getCartMetrics() {
  let count = 0, subtotal = 0, originalSubtotal = 0;
  const storeIds = Object.keys(STATE.carts).filter(sid => Object.keys(STATE.carts[sid] || {}).length > 0);
  for (const sid of storeIds) {
    for (const line of Object.values(STATE.carts[sid])) {
      count += line.qty;
      subtotal += line.unitPrice * line.qty;
      originalSubtotal += (line.originalUnitPrice || line.unitPrice) * line.qty;
    }
  }
  return { count, storeIds, subtotal: Math.round(subtotal * 100) / 100, originalSubtotal: Math.round(originalSubtotal * 100) / 100 };
}

function updateCartBadges() {
  const m = getCartMetrics();
  const cntEl = $('cartCnt');
  if (cntEl) { cntEl.textContent = m.count; cntEl.classList.toggle('hide', m.count === 0); }
  const navNb = $('cartNavNb');
  if (navNb) { navNb.textContent = m.count; navNb.classList.toggle('hide', m.count === 0); }
  const egpLbl = typeof t === 'function' ? t('egp') : 'ج';
  const floatEl = $('spCartFloat');
  if (floatEl) {
    floatEl.classList.toggle('hide', m.count === 0);
    if ($('spCartCnt')) $('spCartCnt').textContent = m.count;
    if ($('spCartTotal')) $('spCartTotal').textContent = fmt(m.subtotal) + ' ' + egpLbl;
  }
  const homeFloat = $('homeCartFloat');
  if (homeFloat) {
    homeFloat.classList.toggle('hide', m.count === 0 || STATE.ctab !== 'home');
    if ($('homeCartCnt')) $('homeCartCnt').textContent = m.count;
    if ($('homeCartTotal')) $('homeCartTotal').textContent = fmt(m.subtotal) + ' ' + egpLbl;
  }
  const vFab = $('voiceFab');
  if (vFab) vFab.classList.toggle('above-cart', m.count > 0);
}

function checkAbandonedCart() {
  const m = getCartMetrics();
  const last = Number(localStorage.getItem('alfahd.cartUpdatedAt') || 0);
  const banner = $('abandonedBanner');
  if (banner) banner.classList.toggle('hide', !(m.count > 0 && Date.now() - last > 15000));
}

// ===== 🔒 Server-Authoritative Multi-Store Checkout + Smart Coupon Zone =====
let selectedPayment = 'cash';

function syncCheckoutDraftInputs() {
  let dirty = false;
  if ($('coArea')) { STATE.profile.area = $('coArea').value.trim(); dirty = true; }
  if ($('coName')) { STATE.profile.name = $('coName').value.trim(); dirty = true; }
  if ($('coPhone')) { STATE.profile.phone = $('coPhone').value.trim(); dirty = true; }
  if ($('coAddr')) { STATE.profile.addr = $('coAddr').value.trim(); dirty = true; }
  if ($('coLandmark')) { STATE.profile.landmark = $('coLandmark').value.trim(); dirty = true; }
  if ($('coNotes')) STATE._draftNotes = $('coNotes').value;
  if ($('coPayRef')) STATE._draftPayRef = $('coPayRef').value;
  if (dirty) setLS('alfahd.profile', STATE.profile);
}

async function openCart(alreadyInTab = false) {
  if (!alreadyInTab && STATE.ctab !== 'cart') {
    goTab('cart');
    return;
  }
  syncCheckoutDraftInputs();
  if (typeof reconcileCartWithStores === 'function') reconcileCartWithStores();
  const m = getCartMetrics();
  const body = $('cartBody');
  if (!body) return;
  if (!m.count) {
    body.innerHTML = `<div class="cart-store-card" style="text-align:center;padding:42px 16px"><div style="font-size:50px">🛍️</div><div style="font-weight:900;font-size:17px;margin-top:8px">${t('cartEmptyTitle')}</div><div style="font-size:12.5px;color:var(--muted);margin:6px 0 16px">${t('cartEmptyDesc')}</div><button class="btn" style="max-width:260px;margin:0 auto" onclick="goTab('home')">${t('browseRestaurants')}</button></div>`;
    return;
  }

  const freeArea = (STATE.profile.area || '').trim();
  const freeAddr = (STATE.profile.addr || '').trim();
  const combinedAddr = (typeof dedupeAddressUi === 'function' ? dedupeAddressUi(freeArea, freeAddr) : [freeArea, freeAddr].filter(Boolean).join(' - ')) || 'اكتب منطقتك';

  let quote = null;
  try {
    const qRes = await api('/api/checkout/quote', 'POST', {
      cid: STATE.cid,
      lines: STATE.carts,
      promoCode: STATE.appliedCode?.code || '',
      phone: STATE.profile.phone || '',
      zoneId: STATE.profile.zoneId || '',
      addr: combinedAddr,
      lat: STATE.profile.lat || 30.5471,
      lng: STATE.profile.lng || 31.2673,
      useWallet: false
    });
    quote = qRes.summary;
  } catch (e) {
    if (STATE.appliedCode) {
      toast(e.message || 'تم إلغاء الكود لعدم مطابقة شروط السلة');
      STATE.appliedCode = null;
      return openCart(true);
    }
    body.innerHTML = `
      <div class="fcard" style="text-align:center;padding:28px 16px">
        <div style="font-size:38px">🔄</div>
        <div style="font-weight:900;margin-top:8px">تم تحديث قوائم بعض المطاعم</div>
        <div style="font-size:12.5px;color:var(--muted);margin:6px 0 14px">${esc(e.message || 'بعض الأصناف في السلة القديمة لم تعد متوفرة')}</div>
        <button class="btn" onclick="STATE.carts={};saveCartsState();openCart(true)">🧹 تفريغ السلة وإعادة الطلب</button>
      </div>
    `;
    return;
  }

  const egpLbl = t('egp');
  const isEnCart = typeof getAppLang === 'function' && getAppLang() === 'en';
  body.innerHTML = `
    <div class="cart-store-card" style="background:linear-gradient(135deg,#ecfdf5,#ffffff);border-color:#a7f3d0">
      <div style="font-size:13px;font-weight:900;color:#15803d">${t('cartDirectBanner')}</div>
      <div style="font-size:12px;color:#065f46;font-weight:800;margin-top:5px">${t('cartCodHighlight')}</div>
    </div>

    ${m.storeIds.map(sid => {
      const st = STATE.stores.find(x => x.id === sid);
      const stTitle = typeof trStoreName === 'function' ? trStoreName(st) : (st?.name || 'Store');
      const lines = Object.entries(STATE.carts[sid]);
      const inCartIds = new Set(lines.map(([, ln]) => ln.itemId));
      const drinkOrDessertRe = /مياه|كانز|كولا|بيبسي|سفن|نوتيلا|وافل|أرز باللبن|دقة|شطة|كولسلو|ثومية|تومية|بطاطس شيدر/;
      const seenUpsellImgs = new Set();
      const upsellPicks = [];
      for (const it of (st?.items || [])
        .filter(i => i.available !== false && !inCartIds.has(i.id) && Number(i.price) <= 55)
        .sort((a, b) => (drinkOrDessertRe.test(b.name + ' ' + b.cat) ? 1 : 0) - (drinkOrDessertRe.test(a.name + ' ' + a.cat) ? 1 : 0))) {
        const imgKey = it.img || st?.logo || '';
        if (seenUpsellImgs.has(imgKey)) continue;
        seenUpsellImgs.add(imgKey);
        upsellPicks.push(it);
        if (upsellPicks.length >= 6) break;
      }
      return `
        <div class="cart-store-card">
          <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:10px;border-bottom:1px solid #f1f5f9">
            <div style="display:flex;align-items:center;gap:8px;min-width:0">
              <img src="${esc(st?.logo || '/logo.jpg')}" onerror="this.src='/logo.jpg'" style="width:34px;height:34px;border-radius:10px;object-fit:cover">
              <b style="font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(stTitle)}</b>
            </div>
            <button class="chip on" style="white-space:nowrap;padding:5px 11px;font-size:11.5px" onclick="openStore('${sid}')">${t('addMoreBtn')}</button>
          </div>
          <div>
            ${lines.map(([key, ln]) => {
              const menuIt = st?.items?.find(x => x.id === ln.itemId);
              const thumb = menuIt?.img || st?.logo || '/logo.jpg';
              return `
              <div class="cart-item-row">
                <img class="cart-item-thumb" src="${esc(thumb)}" onerror="this.src='/logo.jpg'" alt="">
                <div style="flex:1;min-width:0">
                  <div style="font-weight:900;font-size:13.5px;color:#0f172a;line-height:1.3">${esc(ln.name)}</div>
                  ${ln.addonsText ? `<div style="font-size:11px;color:var(--muted);margin-top:2px">${esc(ln.addonsText)}</div>` : ''}
                  <div style="font-weight:900;font-size:13px;color:#ea580c;margin-top:3px">${fmt(ln.unitPrice * ln.qty)} ${egpLbl}</div>
                </div>
                <div class="pv-step">
                  <button class="sub" type="button" onclick="adjustCartLine('${sid}',decodeURIComponent('${encodeURIComponent(key)}'),-1)">${ln.qty === 1 ? '🗑️' : '−'}</button>
                  <span>${ln.qty}</span>
                  <button type="button" onclick="adjustCartLine('${sid}',decodeURIComponent('${encodeURIComponent(key)}'),1)">+</button>
                </div>
              </div>
            `; }).join('')}
          </div>
        </div>
        ${upsellPicks.length ? `
          <div style="margin:6px 0 4px">
            <div class="sec-h" style="padding:2px 14px"><div class="sec-t" style="font-size:13px">${t('cartUpsellTitle')} ${esc(stTitle)}</div></div>
            <div class="upsell-scroll">
              ${upsellPicks.map(u => `
                <div class="upsell-card">
                  <img src="${esc(u.img || st?.logo)}" onerror="this.src='/logo.jpg'" alt="${esc(u.name)}">
                  <div style="font-weight:800;font-size:11.5px;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(u.name)}</div>
                  <div style="display:flex;justify-content:space-between;align-items:center">
                    <b style="color:var(--brand);font-size:12px">${fmt(u.price)} ${egpLbl}</b>
                    <button class="chip on" style="padding:2px 8px;font-size:11px" onclick="quickAddRealItem('${sid}','${u.id}')">${t('addBtn')}</button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      `;
    }).join('')}

    <div class="cart-store-card">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <label style="margin:0;font-weight:900">${t('promoLabel')}</label>
        ${quote.promoCode ? `<button class="chip" style="font-size:11px" onclick="STATE.appliedCode=null;openCart(true)">${t('promoRemove')}</button>` : ''}
      </div>
      <div style="display:flex;gap:8px;margin-top:8px">
        <input id="coCode" value="${esc(STATE.appliedCode?.code || '')}" placeholder="${esc(t('promoPlaceholder'))}" style="text-transform:uppercase;letter-spacing:1px">
        <button class="chip on" style="white-space:nowrap;padding:0 16px" onclick="applyCartCode()">${t('promoApply')}</button>
      </div>
      ${quote.promoCode ? `<div style="margin-top:6px;font-size:12px;color:var(--green);font-weight:800">✅ ${esc(quote.promoCode)} (-${fmt(quote.promoDiscount)} ${egpLbl})</div>` : ''}
    </div>

    <div class="cart-store-card">
      <label style="font-weight:900">${t('payLabel')}</label>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px">
        <button class="chip ${selectedPayment === 'cash' ? 'on' : ''}" style="justify-content:center;padding:11px 6px;border-color:${selectedPayment === 'cash' ? '#16a34a' : ''}" onclick="selectedPayment='cash';openCart(true)">${t('payCash')}</button>
        <button class="chip ${selectedPayment === 'vodafone' ? 'on' : ''}" style="justify-content:center;padding:11px 6px" onclick="selectedPayment='vodafone';openCart(true)">${t('payVodafone')}</button>
      </div>
      ${selectedPayment === 'vodafone' ? `<div style="margin-top:8px;font-size:12px;color:var(--brand);font-weight:800">${isEnCart ? 'Optional ref digits:' : 'اختياري: رقم المرجع بعد التحويل:'} <input id="coPayRef" value="${esc(STATE._draftPayRef || '')}" placeholder="1234" style="margin-top:4px" oninput="STATE._draftPayRef=this.value"></div>` : ''}
    </div>

    <div class="cart-store-card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
        <label style="margin:0;font-weight:900">${t('addrSectionTitle')}</label>
        <button class="chip" onclick="syncCheckoutDraftInputs();goTab('addresses')">${t('savedAddrBtn')}</button>
      </div>
      ${STATE.addrs.length ? `
        <div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:8px">
          ${STATE.addrs.map((a, idx) => `<button class="chip ${STATE.profile.addr === a.addr ? 'on' : ''}" onclick="syncCheckoutDraftInputs();selectSavedAddr(${idx}, true)">📍 ${esc(a.label)}</button>`).join('')}
        </div>
      ` : ''}
      <label>${t('areaLabel')}</label>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 6px">
        ${['قرية تصفا', 'قرية كفر تصفا', 'وسط كفر شكر', 'المنطقة الجديدة', 'مدينة بنها', 'قرية أسنيت'].map(ar => `<button type="button" class="chip ${freeArea === ar ? 'on' : ''}" style="font-size:11px;padding:4px 10px" onclick="syncCheckoutDraftInputs();STATE.profile.area='${ar}';STATE.profile.zoneId='';setLS('alfahd.profile',STATE.profile);openCart(true)">📍 ${esc(typeof trCity === 'function' ? trCity(ar) : ar)}</button>`).join('')}
      </div>
      <input id="coArea" value="${esc(freeArea)}" placeholder="${esc(t('areaPlaceholder'))}" oninput="STATE.profile.area=this.value.trim();STATE.profile.zoneId='';setLS('alfahd.profile',STATE.profile)" onchange="syncCheckoutDraftInputs();openCart(true)">
      <label>${t('nameLabel')}</label><input id="coName" value="${esc(STATE.profile.name || '')}" placeholder="${esc(t('namePlaceholder'))}" oninput="STATE.profile.name=this.value.trim();setLS('alfahd.profile',STATE.profile)">
      <label>${t('phoneLabel')}</label><input id="coPhone" inputmode="tel" maxlength="11" value="${esc(STATE.profile.phone || '')}" placeholder="01xxxxxxxxx" oninput="STATE.profile.phone=this.value.trim();setLS('alfahd.profile',STATE.profile)">
      <label>${t('addrLabel')}</label><input id="coAddr" value="${esc(freeAddr)}" placeholder="${esc(t('addrPlaceholder'))}" oninput="STATE.profile.addr=this.value.trim();STATE.profile.zoneId='';setLS('alfahd.profile',STATE.profile)">
      <label>${t('landmarkLabel')}</label><input id="coLandmark" value="${esc(STATE.profile.landmark || '')}" placeholder="${esc(t('landmarkPlaceholder'))}" oninput="STATE.profile.landmark=this.value.trim();setLS('alfahd.profile',STATE.profile)">
      <label>${t('notesLabel')}</label><input id="coNotes" value="${esc(STATE._draftNotes || '')}" placeholder="${esc(t('notesPlaceholder'))}" oninput="STATE._draftNotes=this.value">
    </div>

    <div class="cart-store-card" style="background:linear-gradient(135deg,#fff7ed,#ffffff);border-color:#fed7aa">
      <div style="display:flex;justify-content:space-between;padding:4px 0"><span>${t('subtotalLabel')}</span><b>${fmt(quote.originalSubtotal)} ${egpLbl}</b></div>
      <div style="display:flex;justify-content:space-between;padding:4px 0;gap:8px"><span>${t('deliveryLabel')} (${esc(quote.deliveryReason)})</span><b style="${quote.deliveryFeeKnown === false ? 'color:#d97706' : ''}">${quote.deliveryFeeKnown === false ? t('deliveryTbd') : fmt(quote.deliveryFee) + ' ' + egpLbl}</b></div>
      ${quote.promoDiscount ? `<div style="display:flex;justify-content:space-between;padding:4px 0;color:var(--green)"><span>${esc(quote.promoCode)}</span><b>-${fmt(quote.promoDiscount)} ${egpLbl}</b></div>` : ''}
      <div style="display:flex;justify-content:space-between;padding-top:10px;border-top:1px solid #fed7aa;font-size:17px;font-weight:900">
        <span>${quote.deliveryFeeKnown === false ? t('totalUnknownLabel') : t('totalKnownLabel')}</span><span style="color:#ea580c">${fmt(quote.finalTotal)} ${egpLbl}</span>
      </div>
    </div>

    <div style="padding:0 14px">
      <button id="submitOrdBtn" class="btn green" style="font-size:15.5px;padding:15px" onclick="submitUnifiedOrder()">${t('confirmOrdBtn')} (${fmt(quote.finalTotal)} ${egpLbl}${quote.deliveryFeeKnown === false ? (isEnCart ? ' + delivery' : ' + التوصيل') : ''})</button>
    </div>
  `;
}

function adjustCartLine(sid, key, delta) {
  const sc = STATE.carts[sid];
  if (!sc || !sc[key]) return;
  sc[key].qty += delta;
  if (sc[key].qty <= 0) delete sc[key];
  if (!Object.keys(sc).length) delete STATE.carts[sid];
  saveCartsState();
  openCart(true);
}

function addUpsellItem(sid, name, price) {
  STATE.carts[sid] = STATE.carts[sid] || {};
  const key = 'upsell_' + name;
  if (!STATE.carts[sid][key]) {
    STATE.carts[sid][key] = { itemId: key, name, addonsText: 'إضافة سريعة', unitPrice: price, originalUnitPrice: price, qty: 0 };
  }
  STATE.carts[sid][key].qty += 1;
  saveCartsState();
  toast('تمت إضافة ' + name + ' ✅');
  openCart(true);
}

async function applyCartCode() {
  const code = ($('coCode')?.value || '').trim().toUpperCase();
  if (!code) { STATE.appliedCode = null; openCart(true); return; }
  try {
    const r = await api('/api/codes/validate', 'POST', {
      cid: STATE.cid,
      code,
      lines: STATE.carts,
      phone: STATE.profile.phone || '',
      zoneId: STATE.profile.zoneId || '',
      addr: STATE.profile.addr || '',
      lat: STATE.profile.lat || 30.5471,
      lng: STATE.profile.lng || 31.2673
    });
    STATE.appliedCode = { code: r.summary.promoCode, pct: r.summary.promoPct };
    launchConfetti();
    toast(`✅ تم تفعيل الكود ${r.summary.promoCode} بخصم ${fmt(r.summary.promoDiscount)} ج`);
  } catch (e) {
    STATE.appliedCode = null;
    toast(e.message || 'الكود غير صالح أو انتهى حد استخدامه');
  }
  openCart(true);
}

let isSubmittingOrder = false;
let currentCheckoutIdemKey = '';
async function submitUnifiedOrder() {
  if (isSubmittingOrder) return;
  if (typeof isAppOnline === 'function' && !isAppOnline()) {
    if (typeof updateOnlineUiBanner === 'function') updateOnlineUiBanner();
    toast('📡 لا يوجد اتصال بالإنترنت — فعّل الواي فاي أو باقة الموبايل لإرسال الطلب للمطعم عبر واتساب');
    return;
  }
  const isEnOrd = typeof getAppLang === 'function' && getAppLang() === 'en';
  const name = ($('coName')?.value || '').trim().replace(/\s+/g, ' ');
  const phone = ($('coPhone')?.value || '').replace(/[\s-]/g, '').trim();
  const area = ($('coArea')?.value || '').trim();
  const addrInput = ($('coAddr')?.value || '').trim();
  const landmark = ($('coLandmark')?.value || '').trim();
  const zoneId = '';
  const nameWords = name ? name.split(' ') : [];
  if (nameWords.length < 1 || nameWords.length > 3 || name.length < 2 || name.length > 42 || /\d/.test(name)) {
    toast(isEnOrd ? 'Name must be 1–3 words max without numbers' : 'اكتب اسمك الحقيقي صحيحاً (3 أسماء بحد أقصى وبدون أرقام)');
    return;
  }
  if (!/^01[0125]\d{8}$/.test(phone)) {
    toast(isEnOrd ? 'Mobile number must be exactly 11 Egyptian digits starting with 01' : 'رقم الموبايل غير صحيح — يجب أن يكون 11 رقم مصري يبدأ بـ 010/011/012/015');
    return;
  }
  if (!area || (addrInput.length < 4 && landmark.length < 4)) {
    toast(isEnOrd ? 'Enter your village/area AND specific street or landmark (e.g., Main St)' : 'اكتب المنطقة والعنوان بالتفصيل (مثال: تصفا — الشارع الكبير / بجوار مسجد)');
    return;
  }
  const addr = addrInput || area;

  isSubmittingOrder = true;
  if (!currentCheckoutIdemKey) currentCheckoutIdemKey = 'idem_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
  const btn = $('submitOrdBtn');
  if (btn) { btn.disabled = true; btn.textContent = '⏳ جاري تجهيز الفاتورة وتوجيهك لواتساب المطعم...'; }

  STATE.profile = { ...STATE.profile, name, phone, area, addr: dedupeAddressUi(addrInput) || area, landmark, zoneId };
  setLS('alfahd.profile', STATE.profile);
  const fullAddr = dedupeAddressUi(area, addrInput, landmark);
  if ($('hdrAddr')) $('hdrAddr').textContent = dedupeAddressUi(area, addrInput) || addr;

  const payRef = $('coPayRef') ? $('coPayRef').value.trim() : '';
  const notes = ($('coNotes')?.value || '').trim();
  const m = getCartMetrics();
  const firstStore = STATE.stores.find(s => s.id === m.storeIds[0]);

  try {
    const res = await api('/api/orders', 'POST', {
      cid: STATE.cid,
      idempotencyKey: currentCheckoutIdemKey,
      customer: name,
      phone,
      addr: fullAddr,
      zoneId,
      lat: STATE.profile.lat || 30.5471,
      lng: STATE.profile.lng || 31.2673,
      lines: STATE.carts,
      promoCode: STATE.appliedCode?.code || '',
      useWallet: false,
      paymentMethod: selectedPayment || 'cash',
      paymentRef: payRef,
      notes
    });

    const storePhone = res.dispatchWhatsapp || firstStore?.whatsappPhone || firstStore?.phone || res.order?.storePhone || '01024713976';
    const waUrl = buildRestaurantWaInvoiceUrl(res.order, storePhone, landmark);
    currentCheckoutIdemKey = '';
    STATE.carts = {};
    STATE.appliedCode = null;
    STATE.useWallet = false;
    saveCartsState();
    launchConfetti();
    goTab('my');
    showOrderSentConfirmation(res.order, storePhone, waUrl, firstStore);
    if (window.AlFahdNative) {
      setTimeout(() => openExternalLink(waUrl), 350);
    } else {
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    }
  } catch (e) {
    toast(e.message || 'حدث خطأ أثناء إرسال الطلب');
  } finally {
    isSubmittingOrder = false;
    if (btn) btn.disabled = false;
  }
}

function showOrderSentConfirmation(order, storePhone, waUrl, storeObj = null) {
  if (!order) return;
  const isCourierDispatch = order.deliveryMode === 'courier';
  const rawTxt = decodeURIComponent((waUrl.split('text=')[1] || ''));
  window._lastOrderWaTxt = rawTxt;
  const branchBtns = !isCourierDispatch && Array.isArray(storeObj?.branches) && storeObj.branches.length > 1
    ? `<div style="margin:8px 0 4px;font-size:11.5px;font-weight:800;color:var(--muted)">أو اختر رقم فرع محدد للاتصال/الواتساب:</div><div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-bottom:8px">${storeObj.branches.slice(0, 2).map(b => `<a class="chip" style="text-decoration:none" href="https://wa.me/${formatEgyptWaPhone(b.phones?.[0] || storePhone)}?text=${encodeURIComponent(rawTxt)}" target="_blank" rel="noopener">💬 واتساب ${esc(b.name)} (${esc(b.phones?.[0] || '')})</a>`).join('')}</div>`
    : '';
  openModal(`
    <div style="text-align:center">
      <div style="font-size:44px">${isCourierDispatch ? '🛵' : '📲'}</div>
      <h3 style="font-weight:900;margin:4px 0;color:var(--green)">${isCourierDispatch ? 'تم إرسال طلبك لشركات وكباتن التوصيل فوراً!' : 'تم إرسال الإشعار للمطعم وتجهيز الفاتورة!'}</h3>
      <div style="font-size:12px;color:var(--muted);margin-bottom:10px">رقم الطلب: <b dir="ltr">${esc(order.id)}</b> • الإجمالي: <b style="color:var(--brand)">${fmt(order.totalDue)} ج${order.deliveryFeeKnown === false ? ' + التوصيل' : ''}</b></div>
      <div class="fcard" style="margin:0 0 10px;text-align:right;background:#f8fafc;border-color:#cbd5e1">
        <div style="font-weight:900;font-size:13px;color:var(--brand);margin-bottom:6px">📌 خطوات التوصيل في نفس اليوم وتأكيد المكالمة:</div>
        <div style="font-size:12.5px;line-height:1.75;color:#1e293b">
          ${isCourierDispatch ? `1️⃣ <b>${esc(order.restaurant)}</b> لا يملك طيار خاص — حوّلنا طلبك فوراً لكباتن وشركات التوصيل المعتمدة لشرائه وتوصيله لباب بيتك اليوم.<br>` : `1️⃣ وصل الإشعار لنظام <b>${esc(order.restaurant)}</b>؛ اضغط الزر الأخضر لفتح واتساب المطعم ثم اضغط <b>إرسال ➤</b>.<br>`}
          2️⃣ الفاتورة تحتوي رقم موبايلك (<b dir="ltr">${esc(order.phone)}</b>) والعنوان بالتفصيل علشان ${isCourierDispatch ? 'المندوب' : 'المطعم'} يتصل بيك أو يرد عليك الآن بميعاد الوصول (${esc(order.etaWindow || '15–30 دقيقة')})${order.deliveryFeeKnown === false ? ' وسعر التوصيل' : ''}.<br>
          3️⃣ الدفع عند الاستلام كاش ليد المندوب!
        </div>
      </div>
      ${branchBtns}
      <div style="display:flex;flex-direction:column;gap:8px">
        <a class="btn green" style="margin:0;text-decoration:none;display:block;text-align:center" href="${esc(waUrl)}" target="_blank" rel="noopener" onclick="if(window.AlFahdNative){event.preventDefault();openExternalLink('${esc(waUrl)}');}">💬 افتح واتساب ${isCourierDispatch ? 'شركة/مكتب التوصيل' : 'المطعم'} الآن</a>
        <div style="display:flex;gap:8px">
          <a class="btn" style="margin:0;flex:1;text-decoration:none;text-align:center" href="tel:${esc(storePhone)}" onclick="if(window.AlFahdNative){event.preventDefault();openExternalLink('tel:${esc(storePhone)}');}">📞 اتصال (${esc(storePhone)})</a>
          <button class="btn ghost" style="margin:0;flex:1" onclick="navigator.clipboard?.writeText(window._lastOrderWaTxt||'');toast('تم نسخ فاتورة الطلب بالكامل 📋')">📋 نسخ الفاتورة</button>
        </div>
        <button class="btn ghost" style="margin:0" onclick="updateOrderCustomerStatus('${esc(order.id)}','accepted');closeModal()">✅ تم التواصل والتأكيد وجاري التوصيل</button>
        <button class="btn" style="margin:4px 0 0;background:linear-gradient(135deg,#0f172a,#ea580c);font-size:12.5px" onclick="if(typeof shareAppOnWhatsapp==='function'){shareAppOnWhatsapp();}else{openViralGrowthHub?.();}">🚀 عجبتك السهولة؟ ابعت تطبيق أوردرك لجيرانك وصحبك على واتساب</button>
      </div>
    </div>
  `);
}

// Offers / Real Deals Only (ZERO Promo Codes Displayed in Customer UI)
function renderOffersTab(mode) {
  const box = $('offersContent');
  if (!box) return;
  box.innerHTML = `
    <div class="sec-h"><div class="sec-t">🔥 عروض المطاعم الرسمية (${(STATE.fbOffers || []).length})</div></div>
    ${(STATE.fbOffers || []).map(f => `
      <div class="fcard" onclick="openStore('${f.storeId}')" style="cursor:pointer">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <b style="color:var(--brand)">${esc(f.storeName)}</b>
          <span class="badge b-new">${esc(f.badge)}</span>
        </div>
        <div style="font-size:13.5px;font-weight:700;margin:6px 0">${esc(f.title)}</div>
        <div style="font-weight:900;color:var(--green)">${fmt(f.appPrice)} ج (السعر الرسمي للعرض)</div>
      </div>
    `).join('')}
  `;
}

function shareStore() {
  const s = STATE.stores.find(x => x.id === STATE.openStoreId);
  if (!s) return;
  const dl = (typeof ORDERAK_APK_LINK !== 'undefined' ? ORDERAK_APK_LINK : 'https://github.com/mahmoudzohry015-bot/al-fahd-superapp/releases/download/v4.0.0/Orderak-v4.0.0.apk');
  const txt = `🍽️ اطلب دلوقتي من «${s.name}» على تطبيق أوردرك (Orderak) بنفس سعر المطعم الرسمي 100% والدفع كاش عند الاستلام!\n\n📥 رابط تحميل التطبيق المجاني للأندرويد:\n${dl}`;
  if (navigator.share) navigator.share({ title: s.name, text: txt, url: dl }).catch(() => {});
  else openExternalLink(`https://wa.me/?text=${encodeURIComponent(txt)}`);
}
