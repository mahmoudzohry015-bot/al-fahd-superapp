/**
 * Orderak SuperApp — Full Bilingual Arabic (Egyptian) / English Engine & First-Launch Onboarding Gate
 */
(function () {
  const DICT = {
    ar: {
      brandName: 'أوردرك',
      brandSub: 'كفر شكر • بنها • كل المناطق',
      pageTitle: 'أوردرك | Orderak SuperApp',
      locPrompt: 'اكتب منطقتك وعنوانك بحرية',
      searchPlaceholder: 'دور بالمصري: بروستاكي، بروستاتو، فرسان الشام، بيتزا، شاورما...',
      askBtn: '✨ اسأل',
      savingsBar: 'أسعار المطاعم الرسمية • الدفع عند الاستلام كاش',
      refreshDeals: 'تحديث مباشر ↻',
      reelsHeading: 'فيديوهات وعروض المطاعم الحقيقية',
      seeAll: 'شاهد الكل ←',
      qaReels: 'الريلز',
      qaAddr: 'عناويني',
      qaCart: 'السلة',
      qaAsk: 'اسأل أوردرك',
      cravingsTitle: '🍽️ نفسك في إيه النهاردة؟',
      cravingsSub: 'اختر الأكلة فوراً',
      aiRecsTitle: '✨ ترشيحاتنا الذكية لك',
      aiMealDefault: 'مخصص لك',
      storesTitle: '🏪 المطاعم والمتاجر المعتمدة',
      tabHome: 'الرئيسية',
      tabReels: 'الريلز',
      tabCart: 'السلة',
      tabMy: 'طلباتي',
      tabAddresses: 'عناويني',
      addBtn: '+ أضف',
      addMoreBtn: '+ أضف المزيد',
      removeTitle: 'إزالة',
      plusTitle: 'زيادة',
      cartFloatReady: 'طلبك جاهز',
      cartFloatItems: 'أصناف',
      cartFloatGo: 'عرض السلة ⬅️',
      cartHeading: '🛒 السلة وإرسال الطلب للمطعم',
      cartEmptyTitle: 'سلتك فاضية حالياً',
      cartEmptyDesc: 'اختر مطعمك المفضل وأضف وجباتك بالسعر الرسمي للمطعم',
      browseRestaurants: 'تصفح المطاعم',
      cartDirectBanner: '🛡️ طلب مباشر للمطعم عبر واتساب — أسعار رسمية 100%',
      cartCodHighlight: '💵 الدفع الأساسي: عند الاستلام كاش مباشرة للمندوب',
      cartUpsellTitle: '🥤 إضافات ومشروبات تكمل طلبك من',
      promoLabel: '🎟️ كود خصم (اختياري)',
      promoRemove: 'إزالة الكود',
      promoPlaceholder: 'لو معاك كود خاص اكتبه هنا...',
      promoApply: 'تطبيق',
      payLabel: '💳 طريقة الدفع',
      payCash: '💵 الدفع عند الاستلام كاش',
      payVodafone: '📱 فودافون كاش',
      addrSectionTitle: '📍 منطقة التوصيل والعنوان',
      savedAddrBtn: 'عناويني المحفوظة',
      areaLabel: 'المنطقة / القرية (اكتب أي منطقة بحرية تامة)',
      areaPlaceholder: 'اكتب منطقتك أو قريتك بحرية (مثال: تصفا، المنطقة الجديدة، بنها...)',
      nameLabel: 'الاسم الكامل',
      namePlaceholder: 'اسمك الكامل',
      phoneLabel: 'رقم الموبايل',
      addrLabel: 'العنوان بالتفصيل',
      addrPlaceholder: 'اكتب اسم الشارع / القرية / رقم البيت كما تحب...',
      landmarkLabel: 'أقرب علامة مميزة',
      landmarkPlaceholder: 'مثال: بجوار مسجد / أمام صيدلية...',
      notesLabel: 'ملاحظات للمطعم',
      notesPlaceholder: 'اختياري',
      subtotalLabel: 'إجمالي الوجبات (السعر الرسمي)',
      deliveryLabel: 'رسوم التوصيل',
      deliveryTbd: 'يُحدد مع المطعم',
      totalUnknownLabel: 'قيمة الطلبات (+ التوصيل من المطعم)',
      totalKnownLabel: 'الإجمالي المطلوب تحصيله',
      confirmOrdBtn: '📲 تأكيد وإرسال الطلب للمطعم',
      egp: 'ج',
      reviewsWord: 'تقييم',
      verifiedTitle: 'متجر موثق',
      closedNow: 'مغلق مؤقتاً',
      minuteShort: 'د',
      itemWord: 'صنف',
      browseOnlyBadge: '👀 عرض أسعار الفروع فقط (بدون توصيل)',
      marketBadge: '🛵 سوبر ماركت — توصيل للمنازل',
      officialMenuBadge: '📋 المنيو الرسمي للمطعم',
      officialOffersWord: 'عروض رسمية',
      specialtyPrefix: '⭐ مميز بـ:',
      askTitle: '🤖 مساعد أوردرك الذكي',
      askIntro: 'أهلاً بيك في أوردرك! قولي نفسك في إيه أو اسألني عن أي مطعم أو تقييم أو سعر!',
      voiceBtnTitle: 'بحث صوتي',
      myHeading: '📋 طلباتي ومتابعة المطعم',
      addrHeading: '📍 عناويني المحفوظة',
      offlineTitle: 'يلزم الاتصال بالإنترنت لتشغيل أوردرك',
      offlineDesc: 'نعتمد على الإنترنت لجلب أحدث عروض المطاعم لحظة بلحظة وإرسال طلبك لواتساب المطعم.',
      offlineBtn: '🔄 إعادة فحص الاتصال الآن',
      dailyOffersTitle: '🔥 عروض المطاعم الحقيقية اليوم',
      catsTitle: 'الأقسام',
      cityAll: '📍 كل المناطق',
      cityKs: '🏙️ كفر شكر',
      cityBn: '🌆 بنها',
      sortAll: 'الكل',
      sortRating: '⭐ الأعلى تقييماً',
      sortFast: '⏱️ الأسرع تحضيراً',
      sortOffers: '🔥 بها عروض',
      sortOpen: '✅ مفتوح الآن',
      storeTabMenu: '🍽️ المنيو',
      storeTabReviews: '⭐ التقييمات',
      storeTabInfo: '📞 تواصل ومعلومات',
      askPlaceholder: 'اسألني عن أي مطعم أو وجبة...',
      sendBtn: 'إرسال',
      waBtnShort: 'واتساب',
      bioTitle: 'حماية أوردرك 🔐',
      noResults: 'لا توجد نتائج مطابقة للبحث'
    },
    en: {
      brandName: 'Orderak',
      brandSub: 'Kafr Shukr • Banha • All Areas',
      pageTitle: 'Orderak | Food & Groceries SuperApp',
      locPrompt: 'Set your area & address',
      searchPlaceholder: 'Search food or places: Shawarma, Brostaky, Yaqoot, Pizza, Coffee...',
      askBtn: '✨ Ask AI',
      savingsBar: '🛡️ Official Restaurant Prices • 💵 Cash on Delivery',
      refreshDeals: '✨ Live Sync ↻',
      reelsHeading: '🎥 Real Restaurant Reels & Deals',
      seeAll: 'Watch All ▶',
      qaReels: 'Reels',
      qaAddr: 'My Areas',
      qaCart: 'Cart',
      qaAsk: 'Ask Orderak',
      cravingsTitle: '🍽️ What are you craving today?',
      cravingsSub: 'Pick a dish fast',
      aiRecsTitle: '✨ Smart Picks For You',
      aiMealDefault: 'Picked for you',
      storesTitle: '🏪 Verified Restaurants & Stores',
      tabHome: 'Home',
      tabReels: 'Reels',
      tabCart: 'Cart',
      tabMy: 'Orders',
      tabAddresses: 'Areas',
      addBtn: '+ Add',
      addMoreBtn: '+ Add More',
      removeTitle: 'Remove',
      plusTitle: 'Increase',
      cartFloatReady: 'Ready to Order',
      cartFloatItems: 'items',
      cartFloatGo: 'View Cart →',
      cartHeading: '🛒 Your Cart & Checkout',
      cartEmptyTitle: 'Your cart is empty',
      cartEmptyDesc: 'Choose a restaurant and add meals at official store prices',
      browseRestaurants: 'Browse Restaurants',
      cartDirectBanner: '🛡️ Direct WhatsApp Order — 100% Official Menu Prices',
      cartCodHighlight: '💵 Primary Payment: Cash on Delivery directly to the courier',
      cartUpsellTitle: '🥤 Drinks & sides that go great from',
      promoLabel: '🎟️ Promo Code (Optional)',
      promoRemove: 'Remove code',
      promoPlaceholder: 'Enter special promo code...',
      promoApply: 'Apply',
      payLabel: '💳 Payment Method',
      payCash: '💵 Cash on Delivery (COD)',
      payVodafone: '📱 Vodafone Cash',
      addrSectionTitle: '📍 Delivery Area & Address',
      savedAddrBtn: 'Saved Addresses',
      areaLabel: 'District / Village (Enter any area freely)',
      areaPlaceholder: 'Enter your area freely (e.g., New Extension, Tasfa, Banha...)',
      nameLabel: 'Full Name',
      namePlaceholder: 'Your full name',
      phoneLabel: 'Mobile Phone',
      addrLabel: 'Street & Building Details',
      addrPlaceholder: 'Street name, building number, floor...',
      landmarkLabel: 'Nearest Landmark',
      landmarkPlaceholder: 'e.g., Near Central Mosque / Pharmacy...',
      notesLabel: 'Notes for Restaurant',
      notesPlaceholder: 'Optional notes',
      subtotalLabel: 'Items Total (Official Prices)',
      deliveryLabel: 'Delivery Fee',
      deliveryTbd: 'Confirmed by restaurant',
      totalUnknownLabel: 'Order Subtotal (+ Delivery fee)',
      totalKnownLabel: 'Total Due on Delivery',
      confirmOrdBtn: '📲 Send Order via WhatsApp',
      egp: 'EGP',
      reviewsWord: 'reviews',
      verifiedTitle: 'Verified Store',
      closedNow: 'Closed temporarily',
      minuteShort: 'min',
      itemWord: 'items',
      browseOnlyBadge: '👀 Browse Branch Prices Only',
      marketBadge: '🛵 Supermarket — Home Delivery Available',
      officialMenuBadge: '📋 Official Restaurant Menu',
      officialOffersWord: 'Official Offers',
      specialtyPrefix: '⭐ Known for:',
      askTitle: '🤖 Orderak Smart Assistant',
      askIntro: 'Welcome to Orderak! Ask me about any restaurant, shawarma, broasted combo, ratings, or delivery!',
      voiceBtnTitle: 'Voice Search',
      myHeading: '📋 My Orders & Status',
      addrHeading: '📍 Saved Delivery Areas',
      offlineTitle: 'Internet Connection Required for Orderak',
      offlineDesc: 'We use your internet connection to fetch live offers and send orders directly to the restaurant via WhatsApp.',
      offlineBtn: '🔄 Re-check Connection',
      dailyOffersTitle: '🔥 Today\'s Real Store Deals',
      catsTitle: 'Categories',
      cityAll: '📍 All Areas',
      cityKs: '🏙️ Kafr Shukr',
      cityBn: '🌆 Banha',
      sortAll: 'All',
      sortRating: '⭐ Top Rated',
      sortFast: '⏱️ Fastest',
      sortOffers: '🔥 Offers',
      sortOpen: '✅ Open Now',
      storeTabMenu: '🍽️ Menu',
      storeTabReviews: '⭐ Reviews',
      storeTabInfo: '📞 Contact & Info',
      askPlaceholder: 'Ask about any restaurant or dish...',
      sendBtn: 'Send',
      waBtnShort: 'WhatsApp',
      bioTitle: 'Orderak Biometric Lock 🔐',
      noResults: 'No matching restaurants or dishes found'
    }
  };

  const CAT_EN = {
    'الكل': 'All',
    'مطاعم': 'Restaurants',
    'شاورما وسوري': 'Syrian & Shawarma',
    'فراخ وكريب وبيتزا': 'Fried Chicken & Pizza',
    'مشويات ومندي': 'Grills & Mandi',
    'أسماك': 'Seafood',
    'كشري وطواجن': 'Koshary & Tajines',
    'حلويات ومخبوزات': 'Sweets & Bakery',
    'كافيه': 'Cafes & Drinks',
    'ماركت': 'Supermarkets'
  };

  const STORE_EN_NAMES = {
    forsanalsham: 'Forsan El Sham — Kafr Shukr & Banha',
    fawaz_souri: 'Fawaz El Soury — Shawarma & Fatteh',
    mx3ychntkag5o1: 'Brostaky (Prostaky) — Crispy Broasted',
    brostaky_lait: 'Brostaky Light — Healthy 2026 Menu',
    yaqoot_ks: 'Yaqoot Restaurant — Charcoal Burger & Manakish',
    mx3ye5f99ihaja: 'Koshary Wesaya — Koshary, Tajines & Hawawshi',
    mx3ye5pghclo6h: 'Gusto Banha — Jumbo Crepes & Pizza',
    mx3ye4xmwks01r: 'Hadramout El Moez — Mandi & Grills',
    mx3ye5u6xwvxbz: 'El Qersh Seafood — Fish & Shrimp',
    hussein_kebab_ks: 'El Hussein New Kababgy — Charcoal Grills',
    mx3ye4slukam1t: 'Abou El Kheir — Egyptian Grills',
    tabarak_sweets_ks: 'Tabarak Bakery & Oriental Sweets',
    casablanca_ks: 'Casablanca Cafe & Corniche Lounge',
    kazyon_ks: 'Kazyon Market — Official Weekly Offers',
    omran_ks: 'Omran Supermarket — Groceries',
    goda_ks: 'Goda Market — Daily Essentials',
    banha_markets: 'Banha Hypermarkets',
    mxgrinta0001: 'Grinta Burger & Street Grill',
    mx3ye56vt7lc8u: 'Pizza House — Kafr Shukr',
    mx3ye6awq2hkzj: 'Masaya Lounge Cafe',
    mx3ye67dsfikmm: 'Dahab Cafe — Corniche',
    bastille_banha: 'Bastille Cafe & Drinks',
    makany_banha: 'Makany Cafe',
    moon_banha: 'Moon Cafe',
    mx3ye5ks9il2z7: 'El Sanousi Restaurant',
    mx3ye5yqkd52dn: 'El Hanaa Home Kitchen',
    mx3ye5bcn59z59: 'Darb Nar Street Kitchen'
  };

  window.getAppLang = function () {
    return localStorage.getItem('orderak.lang') === 'en' ? 'en' : 'ar';
  };

  window.t = function (key) {
    const lang = window.getAppLang();
    return (DICT[lang] && DICT[lang][key]) || DICT.ar[key] || key;
  };

  window.trCat = function (cat) {
    if (window.getAppLang() === 'en') return CAT_EN[cat] || cat;
    return cat;
  };

  window.trStoreName = function (st) {
    if (!st) return '';
    if (window.getAppLang() === 'en') return STORE_EN_NAMES[st.id] || st.name;
    return st.name;
  };

  window.trCity = function (city) {
    if (window.getAppLang() !== 'en') return city;
    return String(city || '')
      .replace(/كفر شكر/g, 'Kafr Shukr')
      .replace(/بنها/g, 'Banha')
      .replace(/تصفا/g, 'Tasfa')
      .replace(/المنطقة الجديدة/g, 'New Extension');
  };

  window.applyStaticI18n = function () {
    const lang = window.getAppLang();
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'en' ? 'ltr' : 'rtl';
    document.title = window.t('pageTitle');
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.getAttribute('data-i18n');
      if (k) el.textContent = window.t(k);
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(el => {
      const k = el.getAttribute('data-i18n-ph');
      if (k) el.setAttribute('placeholder', window.t(k));
    });
    const toggleBtn = document.getElementById('langSwitchBtn');
    if (toggleBtn) toggleBtn.textContent = lang === 'en' ? 'عربي' : 'EN';
    const hdrAddr = document.getElementById('hdrAddr');
    if (hdrAddr) {
      const saved = (typeof STATE !== 'undefined' && STATE.profile)
        ? [STATE.profile.area, STATE.profile.addr].filter(Boolean).join(' — ')
        : '';
      hdrAddr.textContent = saved || window.t('locPrompt');
    }
  };

  window.setAppLang = function (lang, rerender = true) {
    const clean = lang === 'en' ? 'en' : 'ar';
    localStorage.setItem('orderak.lang', clean);
    window.applyStaticI18n();
    if (typeof syncOnboardingGateLanguage === 'function') syncOnboardingGateLanguage();
    if (rerender && typeof STATE !== 'undefined' && Array.isArray(STATE.stores) && STATE.stores.length) {
      if (typeof renderAllHome === 'function') renderAllHome();
      if (STATE.ctab === 'cart' && typeof openCart === 'function') openCart(true);
      if (STATE.ctab === 'my' && typeof loadMyOrders === 'function') loadMyOrders();
      if (STATE.ctab === 'addresses' && typeof renderAddressesTab === 'function') renderAddressesTab();
      if (STATE.openStoreId && typeof openStore === 'function') openStore(STATE.openStoreId);
    }
  };

  window.toggleAppLang = function () {
    window.setAppLang(window.getAppLang() === 'en' ? 'ar' : 'en', true);
  };

  window.syncOnboardingGateLanguage = function () {
    const lang = window.getAppLang();
    const isEn = lang === 'en';
    document.getElementById('wgLangAr')?.classList.toggle('on', !isEn);
    document.getElementById('wgLangEn')?.classList.toggle('on', isEn);
    const setTxt = (id, txt) => { const e = document.getElementById(id); if (e) e.textContent = txt; };
    const setPh = (id, ph) => { const e = document.getElementById(id); if (e) e.setAttribute('placeholder', ph); };
    setTxt('wgTitle', isEn ? 'Welcome to Orderak' : 'أهلاً بك في أوردرك (Orderak)');
    setTxt('wgSub', isEn ? 'Choose your language, then enter your name, phone & area' : 'اختر لغتك أولاً ثم سجل اسمك ورقمك ومنطقتك للدخول');
    setTxt('wgLangLbl', '1️⃣ اختر لغة التطبيق / Choose App Language:');
    setTxt('wgNameLbl', isEn ? 'Full Name (1 to 3 words max)' : 'الاسم الكامل (حتى 3 أسماء بحد أقصى)');
    setPh('wgName', isEn ? 'e.g., John David Smith' : 'مثال: أحمد محمد علي');
    setTxt('wgPhoneLbl', isEn ? 'Mobile Phone (11 Egyptian digits)' : 'رقم الموبايل (11 رقم مصري)');
    setTxt('wgAreaLbl', isEn ? 'Select Your Village / District' : 'اختر منطقتك / قريتك');
    setTxt('wgStreetLbl', isEn ? 'Street & Landmark Details (Required)' : 'العنوان بالتفصيل داخل المنطقة (مطلوب)');
    setPh('wgStreet', isEn ? 'Main Street, near Mosque, building no...' : 'مثال: الشارع الكبير، بجوار المسجد الكبير، منزل 5...');
    setTxt('wgStartBtn', isEn ? '🚀 Start Ordering Now' : '🚀 ابدأ الطلب الآن');
    setPh('wgCustomArea', isEn ? 'Type your street or village name...' : 'اكتب اسم قريتك أو منطقتك...');
    const sel = document.getElementById('wgZoneSelect');
    if (sel && sel.options.length >= 11) {
      sel.options[0].text = isEn ? '🏙️ Kafr Shukr Center' : '🏙️ وسط كفر شكر (شارع جمال عبد الناصر والمدينة)';
      sel.options[1].text = isEn ? '✨ New Extension / Gamal Abdel Nasser' : '✨ المنطقة الجديدة / امتداد جمال عبد الناصر ومجلس المدينة';
      sel.options[2].text = isEn ? '🌊 Eastern Bank & New Corniche Walkway' : '🌊 البر الشرقي وكورنيش الممشى الجديد';
      sel.options[3].text = isEn ? '📍 Tasfa Village (Separate Zone)' : '📍 قرية تصفا (منفصلة)';
      sel.options[4].text = isEn ? '📍 Kafr Tasfa Village (Separate Zone)' : '📍 قرية كفر تصفا (منفصلة)';
      sel.options[5].text = isEn ? '📍 Asneet Village' : '📍 قرية أسنيت';
      sel.options[6].text = isEn ? '📍 Kafr Mansour Village' : '📍 قرية كفر منصور';
      sel.options[7].text = isEn ? '📍 El Shaqr Village' : '📍 قرية الشقر';
      sel.options[8].text = isEn ? '📍 Barqata Village' : '📍 قرية برقطا';
      sel.options[9].text = isEn ? '🌆 Banha City (Stadium / Villas / Corniche)' : '🌆 مدينة بنها (الاستاد / الفلل / الكورنيش)';
      sel.options[10].text = isEn ? '✍️ Other Village / Area (Enter freely)' : '✍️ قرية أو منطقة أخرى (اكتبها بنفسك)';
    }
  };

  window.pickGateLang = function (lang) {
    window.setAppLang(lang, true);
  };

  window.onGateZoneChange = function () {
    const sel = document.getElementById('wgZoneSelect');
    const custom = document.getElementById('wgCustomArea');
    if (sel && custom) custom.classList.toggle('hide', sel.value !== '__custom');
  };

  window.completeWelcomeOnboarding = async function () {
    const isEn = window.getAppLang() === 'en';
    const rawName = (document.getElementById('wgName')?.value || '').trim().replace(/\s+/g, ' ');
    const nameWords = rawName ? rawName.split(' ') : [];
    const rawPhone = (document.getElementById('wgPhone')?.value || '').replace(/[\s-]/g, '').trim();
    const selVal = document.getElementById('wgZoneSelect')?.value || '';
    const customArea = (document.getElementById('wgCustomArea')?.value || '').trim();
    const area = selVal === '__custom' ? customArea : selVal;
    const street = (document.getElementById('wgStreet')?.value || '').trim();

    if (nameWords.length < 1 || nameWords.length > 3 || rawName.length < 2 || rawName.length > 42 || /\d/.test(rawName)) {
      if (typeof toast === 'function') toast(isEn ? 'Enter a valid name (1–3 words max, no digits)' : 'اكتب اسم حقيقي صحيح (من اسم واحد إلى 3 أسماء بحد أقصى)');
      return;
    }
    if (!/^01[0125]\d{8}$/.test(rawPhone)) {
      if (typeof toast === 'function') toast(isEn ? 'Mobile number must be exactly 11 Egyptian digits starting with 010/011/012/015' : 'رقم الموبايل غير صحيح — يجب أن يكون 11 رقم ويبدأ بـ 010 أو 011 أو 012 أو 015');
      return;
    }
    if (!area) {
      if (typeof toast === 'function') toast(isEn ? 'Please choose or enter your village/area' : 'اختر قريتك أو منطقتك أولاً');
      return;
    }
    if (!street || street.length < 4) {
      if (typeof toast === 'function') toast(isEn ? 'Please enter detailed street or landmark (e.g., Main Street)' : 'اكتب العنوان بالتفصيل داخل المنطقة (مثال: الشارع الكبير، بجوار مسجد...)');
      return;
    }

    const combinedAddr = `${area} — ${street}`;
    if (typeof STATE !== 'undefined') {
      STATE.profile = STATE.profile || {};
      STATE.profile.name = rawName;
      STATE.profile.phone = rawPhone;
      STATE.profile.area = area;
      STATE.profile.addr = street;
      STATE.profile.landmark = '';
      STATE.profile.zoneId = '';
      if (typeof setLS === 'function') setLS('alfahd.profile', STATE.profile);
    } else {
      try { localStorage.setItem('alfahd.profile', JSON.stringify({ name: rawName, phone: rawPhone, area, addr: street, landmark: '', zoneId: '' })); } catch {}
    }
    const hdr = document.getElementById('hdrAddr');
    if (hdr) hdr.textContent = combinedAddr;
    localStorage.setItem('orderak.onboarded', '1');
    try {
      if (typeof api === 'function') {
        await api('/api/customer/register', 'POST', {
          cid: typeof STATE !== 'undefined' ? (STATE.cid || '') : '',
          name: rawName, phone: rawPhone, area, addrDetail: street,
          lang: window.getAppLang()
        });
      }
    } catch (err) {
      if (err && err.message && typeof toast === 'function') toast(err.message);
    }
    document.getElementById('welcomeGate')?.classList.add('hide');
    if (typeof renderAllHome === 'function' && typeof STATE !== 'undefined' && Array.isArray(STATE.stores) && STATE.stores.length) renderAllHome();
    if (typeof toast === 'function') toast(isEn ? `Welcome ${rawName}! Enjoy Orderak 🚀` : `أهلاً بك يا ${rawName} في أوردرك 🚀`);
  };

  window.openSettingsSheet = function () {
    const isEn = window.getAppLang() === 'en';
    const sheet = document.getElementById('settingsSheet');
    const body = document.getElementById('settingsBody');
    const titleEl = document.getElementById('stHeadTitle');
    if (!sheet || !body) return;
    if (titleEl) titleEl.textContent = isEn ? '⚙️ Settings, Security & Live Sync' : '⚙️ الإعدادات والأمان والتوصيل';
    const prof = (typeof STATE !== 'undefined' && STATE.profile) || JSON.parse(localStorage.getItem('alfahd.profile') || '{}');
    const pinEnabled = localStorage.getItem('orderak.pinLock') === '1';
    const notifEnabled = localStorage.getItem('orderak.notifSound') !== '0';
    body.innerHTML = `
      <div class="settings-row">
        <div>
          <div style="font-weight:900;font-size:14px">${isEn ? '🌐 App Language' : '🌐 لغة التطبيق'}</div>
          <div style="font-size:11.5px;color:var(--muted)">${isEn ? 'Arabic (Egypt) or Full English UI' : 'التبديل الفوري بين العربية (مصري) والإنجليزية'}</div>
        </div>
        <div style="display:flex;gap:6px">
          <button class="chip ${!isEn ? 'on' : ''}" onclick="setAppLang('ar',true);openSettingsSheet()">عربي</button>
          <button class="chip ${isEn ? 'on' : ''}" onclick="setAppLang('en',true);openSettingsSheet()">EN</button>
        </div>
      </div>

      <div class="settings-row" style="display:block">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <div style="font-weight:900;font-size:14px">${isEn ? '👤 Verified Profile & Address' : '👤 بياناتي الموثقة للتوصيل'}</div>
          <button class="chip on" onclick="closeSheet('settingsSheet');localStorage.removeItem('orderak.onboarded');syncOnboardingGateLanguage();document.getElementById('welcomeGate').classList.remove('hide')">${isEn ? 'Edit' : 'تعديل البيانات'}</button>
        </div>
        <div style="font-size:12.5px;color:#334155;line-height:1.8">
          <div><b>${isEn ? 'Name:' : 'الاسم:'}</b> ${esc(prof.name || (isEn ? 'Not set' : 'غير مسجل'))}</div>
          <div><b>${isEn ? 'Phone:' : 'الموبايل:'}</b> <span dir="ltr">${esc(prof.phone || '—')}</span></div>
          <div><b>${isEn ? 'Area & Street:' : 'المنطقة والعنوان:'}</b> ${esc([prof.area, prof.addr].filter(Boolean).join(' — ') || '—')}</div>
        </div>
      </div>

      <div class="settings-row">
        <div>
          <div style="font-weight:900;font-size:14px">${isEn ? '🔐 App PIN Lock & Privacy' : '🔐 قفل الأمان وخصوصية الرقم'}</div>
          <div style="font-size:11.5px;color:var(--muted)">${isEn ? 'Require PIN/biometric on app resume' : 'حماية طلباتك وبياناتك عند فتح التطبيق'}</div>
        </div>
        <button class="chip ${pinEnabled ? 'on' : ''}" onclick="localStorage.setItem('orderak.pinLock','${pinEnabled ? '0' : '1'}');openSettingsSheet();toast('${isEn ? 'Security preference updated' : 'تم تحديث إعداد الأمان ✅'}')">${pinEnabled ? (isEn ? 'ON' : 'مفعّل') : (isEn ? 'OFF' : 'متاح')}</button>
      </div>

      <div class="settings-row">
        <div>
          <div style="font-weight:900;font-size:14px">${isEn ? '🔔 Instant Order Callback Alerts' : '🔔 إشعارات تأكيد المطعم والمندوب'}</div>
          <div style="font-size:11.5px;color:var(--muted)">${isEn ? 'Alert when store/courier confirms 15–30 min ETA' : 'تنبيه فوري بمجرد تأكيد المطعم أو المندوب للطلب'}</div>
        </div>
        <button class="chip ${notifEnabled ? 'on' : ''}" onclick="localStorage.setItem('orderak.notifSound','${notifEnabled ? '0' : '1'}');openSettingsSheet()">${notifEnabled ? (isEn ? 'ON' : 'مفعّل') : (isEn ? 'OFF' : 'صامت')}</button>
      </div>

      <div class="settings-row">
        <div>
          <div style="font-weight:900;font-size:14px">${isEn ? '🎬 OTA Auto-Sync Reels & Menus' : '🎬 التحديث السحابي التلقائي للفيديوهات'}</div>
          <div style="font-size:11.5px;color:var(--muted)">${isEn ? 'New videos stream live without APK updates' : 'ينزل أي فيديو أو عرض جديد تلقائياً بدون تحديث APK'}</div>
        </div>
        <button class="chip on" onclick="syncOtaLiveFeed(true)">${isEn ? 'Sync Now' : 'مزامنة الآن ↻'}</button>
      </div>

      <div class="settings-row" style="border-color:#fed7aa;background:#fff7ed">
        <div>
          <div style="font-weight:900;font-size:14px;color:#9a3412">${isEn ? '🚀 Share Orderak & Printable QR Poster' : '🚀 انشر التطبيق + كود QR للمحلات والميكروباصات'}</div>
          <div style="font-size:11.5px;color:#c2410c">${isEn ? '1-tap WhatsApp invite & scannable store/microbus poster' : 'مشاركة سريعة لواتساب مع بوستر QR جاهز للطباعة والتحميل الفوري'}</div>
        </div>
        <button class="chip on" onclick="closeSheet('settingsSheet');if(typeof openViralGrowthHub==='function')openViralGrowthHub()">${isEn ? 'Open' : 'انشر واطبع QR'}</button>
      </div>

      <div class="settings-row" style="border-color:#bfdbfe;background:#eff6ff">
        <div>
          <div style="font-weight:900;font-size:14px;color:#1e3a8a">${isEn ? '📣 Facebook Page Post & Growth Studio' : '📣 صانع منشورات صفحة فيسبوك لزيادة المشاهدات'}</div>
          <div style="font-size:11.5px;color:#1d4ed8">${isEn ? 'Generate daily high-reach posts with APK link' : 'جهز بوستات يومية جاهزة للنسخ والنشر على صفحة أوردرك مع رابط الـ APK'}</div>
        </div>
        <button class="chip on" style="background:#1877f2;border-color:#1877f2" onclick="closeSheet('settingsSheet');if(typeof openFbViralStudio==='function')openFbViralStudio()">${isEn ? 'Open' : 'افتح الاستوديو'}</button>
      </div>

      <div class="settings-row" style="border-color:#a7f3d0;background:#ecfdf5">
        <div>
          <div style="font-weight:900;font-size:14px;color:#065f46">${isEn ? '💬 Meta WhatsApp Support & Complaints Bot' : '💬 بوت خدمة العملاء والشكاوى (Meta WhatsApp API)'}</div>
          <div style="font-size:11.5px;color:#047857">${isEn ? 'Auto-reply guide & complaint tickets via Meta Cloud API' : 'يرد تلقائياً على أسئلة العملاء ويسجل الشكاوى — اضغط للاختبار والربط'}</div>
        </div>
        <button class="chip on" style="background:#059669;border-color:#059669" onclick="closeSheet('settingsSheet');if(typeof openWaBotStudio==='function')openWaBotStudio()">${isEn ? 'Test & Link' : 'تجربة وربط'}</button>
      </div>

      <div class="settings-row" style="display:block;background:#f8fafc">
        <div style="font-weight:900;font-size:13.5px;margin-bottom:6px">${isEn ? '🛵 Courier Dispatch Hub (Non-Delivery Stores)' : '🛵 خدمة مناديب التوصيل (للمحلات بدون طيار)'}</div>
        <div style="font-size:12px;color:#475569;line-height:1.6">${isEn ? 'Stores like McDonald\'s, KFC, Omran Market & Tabarak are picked up fresh by Orderak Couriers who call your registered mobile immediately with ETA & fee.' : 'المطاعم والمحلات بدون طيار خاص لكفر شكر (مثل ماكدونالدز، كنتاكي، عمران، أولاد فتح الله، تبارك) بيستلم طلبها مكتب وكباتن التوصيل فوراً وبيكلموك على رقمك بالوصول خلال دقائق.'}</div>
      </div>

      <div class="settings-row" style="border-color:#fecaca;background:#fef2f2">
        <div>
          <div style="font-weight:900;font-size:14px;color:#991b1b">${isEn ? '🗑️ Reset Saved Device Data' : '🗑️ مسح بياناتي المحفوظة (بدء جديد)'}</div>
          <div style="font-size:11.5px;color:#b91c1c">${isEn ? 'Clear saved name, phone, addresses & cart from this device' : 'حذف الاسم والموبايل والعناوين والسلة وإعادة فتح شاشة الترحيب'}</div>
        </div>
        <button class="chip" style="background:#dc2626;color:#fff;border-color:#dc2626" onclick="localStorage.removeItem('orderak.onboarded');localStorage.removeItem('alfahd.profile');localStorage.removeItem('alfahd.addrs');localStorage.removeItem('alfahd.carts');location.reload()">${isEn ? 'Reset' : 'مسح وبدء جديد'}</button>
      </div>
    `;
    sheet.classList.remove('hide');
  };

  let lastFeedSig = '';
  window.syncOtaLiveFeed = async function (showToast = false) {
    try {
      if (window.AlFahdLocalApi) {
        if (typeof tryRemoteCatalogSync === 'function') await tryRemoteCatalogSync(showToast);
        return;
      }
      const r = await fetch('/api/live-feed');
      if (!r.ok) return;
      const d = await r.json();
      if (d.feedSig && lastFeedSig && d.feedSig !== lastFeedSig && typeof STATE !== 'undefined') {
        if (typeof loadBootstrap === 'function') await loadBootstrap();
        if (typeof toast === 'function') toast(window.getAppLang() === 'en' ? '🎬 New live Reels & offers synced!' : '🎬 نزل الآن فيديوهات وعروض جديدة تلقائياً!');
      } else if (showToast && typeof toast === 'function') {
        toast(window.getAppLang() === 'en' ? `✅ Live feed up to date (${d.reelsCount} Reels)` : `✅ متصل ومحدّث لحظياً (${d.reelsCount} فيديو حقيقي)`);
      }
      if (d.feedSig) lastFeedSig = d.feedSig;
    } catch {}
  };

  document.addEventListener('DOMContentLoaded', () => {
    window.applyStaticI18n();
    const gate = document.getElementById('welcomeGate');
    if (gate && !localStorage.getItem('orderak.onboarded')) {
      window.syncOnboardingGateLanguage();
      gate.classList.remove('hide');
    }
    setInterval(() => window.syncOtaLiveFeed(false), 45000);
    window.addEventListener('focus', () => window.syncOtaLiveFeed(false));
  });
})();
