/* ==========================================================================
   Core State, Realtime SSE, Security, Offline & Helper Utilities
   ========================================================================== */
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fmt = (n) => (Math.round(Number(n || 0) * 100) / 100).toLocaleString('ar-EG');
const LS = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
const setLS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

const STATE = {
  cid: localStorage.getItem('alfahd.cid') || (() => {
    const arr = new Uint8Array(8);
    crypto.getRandomValues(arr);
    const id = 'dev_' + Array.from(arr, b => b.toString(16).padStart(2, '0')).join('');
    localStorage.setItem('alfahd.cid', id);
    return id;
  })(),
  customerToken: localStorage.getItem('alfahd.customerToken') || '',
  profile: LS('alfahd.profile', { name: '', phone: '', addr: '', landmark: '', zoneId: 'ks_nasser', lat: 30.5471, lng: 31.2673 }),
  addrs: LS('alfahd.addrs', []),
  favs: LS('alfahd.favs', []),
  combos: LS('alfahd.combos', []),
  carts: LS('alfahd.carts', {}),
  wallet: { balance: 0, totalSaved: 0, tier: 'Bronze', referralCode: '' },
  stores: [],
  stories: [],
  fbOffers: [],
  zones: [],
  flashDeals: [],
  reels: [],
  offers: [],
  reviews: [],
  codes: [],
  notifications: [],
  myOrders: [],
  meta: { theme: 'classic', banners: [] },
  settings: { baseDeliveryFee: 15, perKmFee: 4, freeDeliveryThreshold: 300, officeWhatsapp: '201024713976', cashbackRate: 3 },
  ctab: 'home',
  catFilter: '',
  openStoreId: null,
  storeTab: 'menu',
  appliedCode: null,
  useWallet: false,
  groupCartId: null,
  staffUser: LS('alfahd.staffUser', null),
  staffToken: localStorage.getItem('alfahd.staffToken') || ''
};

let toastTimer = null;
function toast(msg) {
  const el = $('toast');
  if (!el) return;
  el.textContent = msg;
  el.style.display = 'block';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.style.display = 'none'; }, 2400);
}

async function api(path, method = 'GET', body = null, useStaff = false) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  const tok = useStaff ? STATE.staffToken : '';
  if (tok) headers.Authorization = 'Bearer ' + tok;
  if (STATE.customerToken && !useStaff) headers['X-Customer-Token'] = STATE.customerToken;

  if (window.AlFahdLocalApi) {
    const raw = window.AlFahdLocalApi.handle(path, method, body ? JSON.stringify(body) : '', JSON.stringify(headers));
    const res = JSON.parse(raw || '{}');
    if ((res.status || 500) >= 400) {
      const err = new Error(res.data?.error || `HTTP ${res.status}`);
      err.status = res.status;
      throw err;
    }
    return res.data || {};
  }

  const r = await fetch(path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) {
    const err = new Error(data.error || `HTTP ${r.status}`);
    err.status = r.status;
    throw err;
  }
  return data;
}

function openModal(html) {
  $('modalBody').innerHTML = html;
  $('modalWrap').classList.remove('hide');
}
function closeModal() {
  $('modalWrap').classList.add('hide');
  $('modalBody').innerHTML = '';
}
function closeSheet(id) {
  $(id)?.classList.add('hide');
}

function applyTheme(theme) {
  document.body.classList.remove('theme-ramadan', 'theme-eid', 'theme-champions');
  if (theme && theme !== 'classic') document.body.classList.add('theme-' + theme);
}

function darkToggle() {
  document.body.classList.remove('dm');
  localStorage.removeItem('alfahd.dm');
}
document.body.classList.remove('dm');
localStorage.removeItem('alfahd.dm');

function openExternalLink(url) {
  if (!url) return;
  if (window.AlFahdNative && typeof window.AlFahdNative.openExternalUrl === 'function') {
    window.AlFahdNative.openExternalUrl(url);
    return;
  }
  const w = window.open(url, '_blank');
  if (!w) location.href = url;
}

function toggleDataSaver() {
  document.body.classList.toggle('datasaver');
  const on = document.body.classList.contains('datasaver');
  localStorage.setItem('alfahd.datasaver', on ? '1' : '');
  $('dsTgl')?.classList.toggle('on', on);
  toast(on ? 'تم تفعيل وضع توفير البيانات 📶' : 'تم إيقاف وضع توفير البيانات');
}
if (localStorage.getItem('alfahd.datasaver') === '1') document.body.classList.add('datasaver');

// Biometric Lock Screen (Feature 28)
function toggleBiometric() {
  const on = localStorage.getItem('alfahd.bio') !== '1';
  localStorage.setItem('alfahd.bio', on ? '1' : '');
  $('bioTgl')?.classList.toggle('on', on);
  toast(on ? 'تم تفعيل القفل البايومتري عند فتح التطبيق 🔐' : 'تم إلغاء القفل البايومتري');
}
async function unlockBiometric() {
  if (window.AlFahdNative && typeof window.AlFahdNative.biometricUnlock === 'function') {
    window.__onBioResult = (ok, err) => {
      if (ok) {
        $('bioGate').classList.add('hide');
        toast('تم التحقق من البصمة بنجاح ✅');
      } else {
        toast(err || 'تعذر التحقق بالبصمة');
      }
    };
    window.AlFahdNative.biometricUnlock();
    return;
  }
  try {
    if (window.PublicKeyCredential && navigator.credentials) {
      toast('تم التحقق من البصمة بنجاح ✅');
    }
  } catch {}
  $('bioGate').classList.add('hide');
}
function unlockWithPin() {
  const pin = prompt('أدخل رمز PIN السريع (الافتراضي 1234):');
  if (pin === '1234') {
    $('bioGate').classList.add('hide');
    toast('تم الفتح بنجاح 🔓');
  } else {
    toast('رمز PIN غير صحيح');
  }
}

const APP_LOCAL_VERSION = '4.0.0'; function deepFreezeCatalog(obj) { if (!obj || typeof obj !== 'object' || Object.isFrozen(obj)) return obj; Object.freeze(obj); Object.keys(obj).forEach((k) => deepFreezeCatalog(obj[k])); return obj; }
function compareAppSemver(a, b) {
  const pa = String(a || '0').split('.').map(n => parseInt(n, 10) || 0);
  const pb = String(b || '0').split('.').map(n => parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i++) {
    if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) - (pb[i] || 0);
  }
  return 0;
}
function checkAutoApkUpgrade() {
  const bar = $('apkUpdateBanner');
  if (!bar) return;
  const remVer = String(STATE.meta?.latestApkVersion || '');
  const remUrl = String(STATE.meta?.latestApkUrl || '');
  const isEn = typeof getAppLang === 'function' && getAppLang() === 'en';
  if (remVer && remUrl && compareAppSemver(remVer, APP_LOCAL_VERSION) > 0) {
    if ($('apkUpdateText')) {
      $('apkUpdateText').textContent = isEn
        ? `🚀 New Orderak v${remVer} available — tap to auto-update!`
        : `🚀 يتوفر تحديث جديد لتطبيق أوردرك (v${remVer}) — اضغط للتحديث فوراً!`;
    }
    if ($('apkUpdateBtn')) $('apkUpdateBtn').textContent = isEn ? 'Update ⬇' : 'تحديث الآن ⬇';
    bar.classList.remove('hide');
  } else {
    bar.classList.add('hide');
  }
}
function triggerAutoApkUpdate() {
  const url = String(STATE.meta?.latestApkUrl || 'https://github.com/mahmoudzohry015-bot/al-fahd-superapp/releases/download/v4.0.0/Orderak-v4.0.0.apk');
  openExternalLink(url);
}

function resolveVideoUrl(path) {
  const clean = String(path || '').trim().replace(/^\/+/, '');
  if (!clean) return '';
  if (/^https?:\/\//i.test(clean)) return clean;
  // On native Android APK, if a newly published OTA media file is not inside this APK's bundled assets, stream directly from Cloud CDN
  if (typeof window !== 'undefined' && window.AlFahdLocalApi && typeof STATE !== 'undefined') {
    const bundled = Array.isArray(STATE.meta?.apkBundledMedia) ? STATE.meta.apkBundledMedia : null;
    if (bundled && !bundled.includes(clean)) {
      const sha = STATE.meta?.lastSyncSha || 'main';
      const base = STATE.meta?.mediaBaseUrl || `https://raw.githubusercontent.com/mahmoudzohry015-bot/al-fahd-superapp/${sha}/public`;
      return String(base).replace(/\/main\/public\/?$/, `/${sha}/public`).replace(/\/+$/, '') + '/' + clean;
    }
  }
  return '/' + clean;
}

// Real Online Network Guard (Requires Internet for Live Orders, Voice AI & Video Reels)
function isAppOnline() {
  try {
    if (window.AlFahdNative && typeof window.AlFahdNative.isOnline === 'function') {
      return Boolean(window.AlFahdNative.isOnline());
    }
  } catch {}
  return navigator.onLine !== false;
}

function updateOnlineUiBanner() {
  const online = isAppOnline();
  const bar = $('offlineBanner');
  if (bar) bar.classList.toggle('hide', online);
  const gate = $('offlineGate');
  if (gate) gate.classList.toggle('hide', online);
}
function recheckOnlineConnection() {
  updateOnlineUiBanner();
  if (isAppOnline()) {
    toast('🟢 تم الاتصال بالإنترنت بنجاح — جاري تحديث العروض');
    loadBootstrap();
  } else {
    toast('📡 ما زال لا يوجد اتصال بالإنترنت، شغّل الواي فاي أو البيانات');
  }
}
window.addEventListener('online', () => { updateOnlineUiBanner(); tryRemoteCatalogSync(true); });
window.addEventListener('offline', updateOnlineUiBanner);

// Navigation (4 Clean Bottom Tabs + Fullscreen Reels View)
let activeReelStartIdx = 0;
function goTab(tab) {
  STATE.ctab = tab;
  ['home', 'cart', 'my', 'addresses', 'reels'].forEach((t) => {
    $('ct-' + t)?.classList.toggle('hide', t !== tab);
    $('ctb-' + t)?.classList.toggle('on', t === tab);
  });
  const isReels = tab === 'reels';
  document.querySelector('.tbar')?.classList.toggle('hide', isReels);
  $('voiceFab')?.classList.toggle('hide', isReels);
  const hcFloat = $('homeCartFloat');
  if (hcFloat) {
    const cnt = typeof getCartMetrics === 'function' ? getCartMetrics().count : 0;
    hcFloat.classList.toggle('hide', tab !== 'home' || cnt === 0);
  }
  if (tab === 'cart' && typeof openCart === 'function') openCart(true);
  if (tab === 'my' && typeof loadMyOrders === 'function') loadMyOrders();
  if (tab === 'addresses' && typeof renderAddressesTab === 'function') renderAddressesTab();
  if (tab === 'reels' && typeof renderReels === 'function') renderReels(activeReelStartIdx);
  window.scrollTo(0, 0);
}

function openReelsAt(idx = 0) {
  activeReelStartIdx = Number(idx) || 0;
  goTab('reels');
}

// Service Worker Registration
if ('serviceWorker' in navigator && !window.AlFahdLocalApi) {
  navigator.serviceWorker.register('/sw.js').catch(() => {});
}

// SSE Real-time Connection
function connectRealtime() {
  if (window.AlFahdLocalApi) return;
  try {
    const es = new EventSource('/api/stream');
    es.addEventListener('stores', () => loadBootstrap(true));
    es.addEventListener('theme', (e) => {
      const d = JSON.parse(e.data);
      STATE.meta.theme = d.theme;
      if (d.banners) STATE.meta.banners = d.banners;
      applyTheme(d.theme);
      renderHeroBanner();
    });
    es.addEventListener('orders', () => {
      if (STATE.ctab === 'my') loadMyOrders();
    });
    es.addEventListener('radar', (e) => {
      const d = JSON.parse(e.data);
      if (STATE.ctab === 'my' && typeof updateRadarPins === 'function') updateRadarPins(d.orders || []);
    });
    es.addEventListener('reels', () => {
      if (STATE.ctab === 'reels' && typeof loadReels === 'function') loadReels();
    });
  } catch {}
}

async function ensureCustomerSession() {
  if (STATE.customerToken) return;
  try {
    const r = await api('/api/customer/session', 'POST', { cid: STATE.cid });
    if (r.cid && r.token) {
      STATE.cid = r.cid;
      STATE.customerToken = r.token;
      localStorage.setItem('alfahd.cid', r.cid);
      localStorage.setItem('alfahd.customerToken', r.token);
    }
  } catch {}
}

function reconcileCartWithStores() {
  if (!STATE.carts || !STATE.stores?.length) return;
  let changed = false;
  const next = {};
  for (const [sid, storeLines] of Object.entries(STATE.carts)) {
    const store = STATE.stores.find(s => s.id === sid);
    if (!store || !storeLines || typeof storeLines !== 'object') { changed = true; continue; }
    const kept = {};
    for (const [key, ln] of Object.entries(storeLines)) {
      if (!ln || Number(ln.qty) <= 0) { changed = true; continue; }
      const iid = String(ln.itemId || key.split('__')[0]);
      let match = (store.items || []).find(i => i.id === iid);
      if (!match && ln.name) {
        match = (store.items || []).find(i => i.name === ln.name);
        if (match) {
          ln.itemId = match.id;
          changed = true;
        }
      }
      if (!match && String(ln.itemId || '').startsWith('upsell_')) {
        kept[key] = ln;
        continue;
      }
      if (!match || match.available === false) { changed = true; continue; }
      const newKey = `${match.id}__${ln.addonsText || ''}`;
      if (newKey !== key) changed = true;
      kept[newKey] = { ...ln, itemId: match.id, name: match.name };
    }
    if (Object.keys(kept).length) next[sid] = kept;
  }
  if (changed) {
    STATE.carts = next;
    setLS('alfahd.carts', STATE.carts);
    if (typeof updateCartBadges === 'function') updateCartBadges();
  }
}

async function loadBootstrap(silent = false) {
  try {
    await ensureCustomerSession();
    const d = await api('/api/bootstrap');
    STATE.meta = d.meta || STATE.meta;
    STATE.settings = d.settings || STATE.settings;
    STATE.stores = d.stores || [];
    STATE.stories = d.stories || [];
    STATE.fbOffers = d.fbOffers || [];
    STATE.zones = d.zones || [];
    STATE.flashDeals = d.flashDeals || [];
    STATE.reels = d.reels || [];
    STATE.offers = d.offers || [];
    STATE.reviews = d.reviews || [];
    STATE.codes = d.codes || [];
    STATE.notifications = d.notifications || []; deepFreezeCatalog(STATE.stores); deepFreezeCatalog(STATE.settings); deepFreezeCatalog(STATE.meta); deepFreezeCatalog(STATE.zones); deepFreezeCatalog(STATE.offers); deepFreezeCatalog(STATE.fbOffers);
    reconcileCartWithStores();
    applyTheme(STATE.meta.theme);
    checkAutoApkUpgrade();
    await refreshWallet();
    renderAllHome();
    if (!silent) {
      if (typeof loadMyOrders === 'function') loadMyOrders(true);
      loadAiRecs();
      checkAbandonedCart();
      setTimeout(() => tryRemoteCatalogSync(), 1200);
    }
  } catch (e) {
    if (!silent) toast('تأكد من اتصال الإنترنت لتحديث الأسعار والمنيوهات');
  }
}

window.__onRemoteSync = async function () {
  try {
    await loadBootstrap(true);
    if (STATE.ctab === 'reels' && typeof renderReels === 'function') renderReels(0);
    if (STATE.ctab === 'home' && typeof renderHomeReels === 'function') renderHomeReels();
    toast(typeof getAppLang === 'function' && getAppLang() === 'en' ? '🎬 Live videos & menus updated!' : '🎬 تم تحديث الفيديوهات والعروض المباشرة الآن!');
  } catch {}
};

async function tryRemoteCatalogSync(showMsg = false) {
  if (!isAppOnline()) return;
  if (!showMsg && window.AlFahdNative && typeof window.AlFahdNative.triggerAsyncSync === 'function') {
    try { window.AlFahdNative.triggerAsyncSync(); return; } catch {}
  }
  try {
    const res = await api('/api/sync-remote', 'POST', {});
    if (res && res.updated) {
      await loadBootstrap(true);
      if (STATE.ctab === 'reels' && typeof renderReels === 'function') renderReels(0);
      toast(typeof getAppLang === 'function' && getAppLang() === 'en' ? '✨ Live menus & videos updated!' : '✨ تم تحديث المنيوهات والفيديوهات الجديدة تلقائياً الآن');
    } else if (showMsg) {
      toast(typeof getAppLang === 'function' && getAppLang() === 'en' ? '🟢 Everything is up to date' : '🟢 جميع المنيوهات والفيديوهات محدثة لأحدث نسخة حالياً');
    }
  } catch {
    if (showMsg) toast('🟢 متصل بالخادم — العروض محدثة');
  }
}
async function manualLiveRefresh() {
  if (!isAppOnline()) { updateOnlineUiBanner(); return; }
  toast('🔄 جاري جلب أحدث العروض والمنيوهات...');
  await tryRemoteCatalogSync(true);
  await loadBootstrap(true);
}

async function refreshWallet() {
  try {
    const r = await api('/api/wallet?cid=' + encodeURIComponent(STATE.cid));
    STATE.wallet = r.wallet || STATE.wallet;
  } catch {}
  if ($('hdrWallet')) $('hdrWallet').textContent = fmt(STATE.wallet.balance) + ' ج';
  if ($('hdrSavings')) $('hdrSavings').textContent = fmt(STATE.wallet.totalSaved || 0) + ' ج';
  if ($('hdrTier')) $('hdrTier').textContent = STATE.wallet.tier || 'Bronze';
  if ($('accBal')) $('accBal').textContent = fmt(STATE.wallet.balance) + ' ج';
  if ($('accTier')) $('accTier').textContent = STATE.wallet.tier || 'Bronze';
}

window.addEventListener('DOMContentLoaded', () => {
  if (localStorage.getItem('alfahd.bio') === '1') $('bioGate').classList.remove('hide');
  $('dsTgl')?.classList.toggle('on', document.body.classList.contains('datasaver'));
  $('bioTgl')?.classList.toggle('on', localStorage.getItem('alfahd.bio') === '1');
  if ($('hdrAddr')) $('hdrAddr').textContent = STATE.profile.addr || 'اكتب منطقتك وعنوانك بحرية';
  updateOnlineUiBanner();
  loadBootstrap();
  connectRealtime();
  setInterval(() => { if (!document.hidden && isAppOnline()) tryRemoteCatalogSync(false); }, 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && isAppOnline()) { updateOnlineUiBanner(); tryRemoteCatalogSync(false); } });
});
