'use strict';
/* ============ ثيم فريقك — ألوان التطبيق ولوجو الموقع يتبعوا ناديك ============
   كل نادي: id, name, emoji, region, green (اللون الرئيسي), lime (الثانوي/التمييز), cid (رقم النادي في المصدر — منه لوجو النادي)
*/
const CLUBS = [
  { id: 'default', name: 'الافتراضي (SNACES)', emoji: '⚽', region: 'default', green: '#3dff7a', lime: '#c9ff70' },

  /* ---------- الخليج ---------- */
  { id: 'hilal', name: 'الهلال', emoji: '💙', region: 'gulf', green: '#1E5BC6', lime: '#7FB2F0', cid: 5457 },
  { id: 'nasr', name: 'النصر', emoji: '💛', region: 'gulf', green: '#F5C518', lime: '#123A8C', cid: 7549 },
  { id: 'ahlis', name: 'الأهلي (السعودية)', emoji: '💚', region: 'gulf', green: '#0E7A3C', lime: '#C8F5D5', cid: 8946 },
  { id: 'ittihad', name: 'الاتحاد', emoji: '💛', region: 'gulf', green: '#FFD400', lime: '#111111', cid: 8593 },
  { id: 'shabab', name: 'الشباب', emoji: '⚪', region: 'gulf', green: '#E9EDF5', lime: '#1B3A73', cid: 8945 },
  { id: 'qadisiya', name: 'القادسية', emoji: '💛', region: 'gulf', green: '#FFD700', lime: '#8A8A8A', cid: 8947 },
  { id: 'ettifaq', name: 'الاتفاق', emoji: '💚', region: 'gulf', green: '#12874A', lime: '#F2F4F7', cid: 8943 },
  { id: 'fateh', name: 'الفتح', emoji: '💙', region: 'gulf', green: '#1673C7', lime: '#F2F4F7', cid: 8942 },
  { id: 'taawoun', name: 'التعاون', emoji: '💛', region: 'gulf', green: '#F2C200', lime: '#0E3A70', cid: 8941 },
  { id: 'khaleej', name: 'الخليج', emoji: '💙', region: 'gulf', green: '#0E5AA7', lime: '#FFD400', cid: 12138 },
  { id: 'riyadh', name: 'الرياض', emoji: '💙', region: 'gulf', green: '#2A6BD6', lime: '#F2F4F7', cid: 12135 },
  { id: 'sadd', name: 'السد', emoji: '⚪', region: 'gulf', green: '#EDEFF3', lime: '#111111', cid: 6992 },
  { id: 'rayyan', name: 'الريان', emoji: '🔴', region: 'gulf', green: '#C8102E', lime: '#111111', cid: 7077 },
  { id: 'duhail', name: 'الدحيل', emoji: '🔴', region: 'gulf', green: '#D0021B', lime: '#F2F4F7', cid: 8329 },
  { id: 'ain', name: 'العين', emoji: '💜', region: 'gulf', green: '#6B2C91', lime: '#F2C200', cid: 8353 },
  { id: 'wasl', name: 'الوصل', emoji: '💛', region: 'gulf', green: '#F2C200', lime: '#111111', cid: 8346 },
  { id: 'shababahlahly', name: 'شباب الأهلي', emoji: '🔴', region: 'gulf', green: '#C8102E', lime: '#F2F4F7', cid: 8347 },
  { id: 'wehdat', name: 'الوحدات', emoji: '💚', region: 'gulf', green: '#12874A', lime: '#111111', cid: 8275 },

  /* ---------- العرب ---------- */
  { id: 'ahlie', name: 'الأهلي (مصر)', emoji: '❤️', region: 'arab', green: '#E30613', lime: '#F2F4F7', cid: 8200 },
  { id: 'zamalek', name: 'الزمالك', emoji: '⚪', region: 'arab', green: '#F2F4F7', lime: '#E30613', cid: 8201 },
  { id: 'pyramids', name: 'بيراميدز', emoji: '💙', region: 'arab', green: '#0E5AA7', lime: '#F2F4F7', cid: 22143 },
  { id: 'masry', name: 'المصري', emoji: '💚', region: 'arab', green: '#0E7A3C', lime: '#F2F4F7', cid: 8303 },
  { id: 'smouha', name: 'سموحة', emoji: '💙', region: 'arab', green: '#1C64B4', lime: '#F2F4F7', cid: 8309 },
  { id: 'wydad', name: 'الوداد', emoji: '❤️', region: 'arab', green: '#E30613', lime: '#F2F4F7', cid: 8326 },
  { id: 'raja', name: 'الرجاء', emoji: '💚', region: 'arab', green: '#0E7A3C', lime: '#F2F4F7', cid: 8204 },
  { id: 'far', name: 'الجيش الملكي', emoji: '❤️', region: 'arab', green: '#C8102E', lime: '#12874A', cid: 5455 },
  { id: 'berkane', name: 'نهضة بركان', emoji: '🟠', region: 'arab', green: '#F26522', lime: '#111111', cid: 9974 },
  { id: 'esperance', name: 'الترجي', emoji: '❤️', region: 'arab', green: '#E30613', lime: '#FFD700', cid: 8235 },
  { id: 'clubafricain', name: 'النادي الإفريقي', emoji: '❤️', region: 'arab', green: '#C8102E', lime: '#111111', cid: 8239 },
  { id: 'sfaxien', name: 'الصفاقسي', emoji: '⚪', region: 'arab', green: '#EDEFF3', lime: '#111111', cid: 8232 },
  { id: 'mca', name: 'مولودية الجزائر', emoji: '💚', region: 'arab', green: '#12874A', lime: '#C8102E', cid: 8218 },
  { id: 'usma', name: 'اتحاد الجزائر', emoji: '❤️', region: 'arab', green: '#C8102E', lime: '#111111', cid: 8220 },
  { id: 'crb', name: 'شباب بلوزداد', emoji: '⚪', region: 'arab', green: '#EDEFF3', lime: '#C8102E', cid: 8225 },

  /* ---------- أوروبا ---------- */
  { id: 'real', name: 'ريال مدريد', emoji: '⚪', region: 'euro', green: '#FEBE10', lime: '#F2F4F7', cid: 131 },
  { id: 'barca', name: 'برشلونة', emoji: '🔵', region: 'euro', green: '#A50044', lime: '#004D98', cid: 132 },
  { id: 'atletico', name: 'أتلتيكو مدريد', emoji: '❤️', region: 'euro', green: '#CB3524', lime: '#F2F4F7', cid: 134 },
  { id: 'sevilla', name: 'إشبيلية', emoji: '⚪', region: 'euro', green: '#F2F4F7', lime: '#C8102E', cid: 135 },
  { id: 'villarreal', name: 'فياريال', emoji: '💛', region: 'euro', green: '#FFE667', lime: '#005187', cid: 133 },
  { id: 'sociedad', name: 'ريال سوسيداد', emoji: '🔵', region: 'euro', green: '#0067B1', lime: '#F2F4F7', cid: 154 },
  { id: 'athletic', name: 'أتلتيك بلباو', emoji: '❤️', region: 'euro', green: '#EE2523', lime: '#111111', cid: 144 },
  { id: 'liverpool', name: 'ليفربول', emoji: '❤️', region: 'euro', green: '#C8102E', lime: '#00B2A9', cid: 108 },
  { id: 'mancity', name: 'مانشستر سيتي', emoji: '💙', region: 'euro', green: '#6CABDD', lime: '#1C2C5B', cid: 110 },
  { id: 'manutd', name: 'مانشستر يونايتد', emoji: '❤️', region: 'euro', green: '#DA291C', lime: '#FBE122', cid: 105 },
  { id: 'arsenal', name: 'آرسنال', emoji: '❤️', region: 'euro', green: '#EF0107', lime: '#F2F4F7', cid: 104 },
  { id: 'chelsea', name: 'تشيلسي', emoji: '💙', region: 'euro', green: '#034694', lime: '#DBA111', cid: 106 },
  { id: 'tottenham', name: 'توتنهام', emoji: '⚪', region: 'euro', green: '#F2F4F7', lime: '#132257', cid: 114 },
  { id: 'newcastle', name: 'نيوكاسل', emoji: '⚫', region: 'euro', green: '#111111', lime: '#EDEFF3', cid: 116 },
  { id: 'bayern', name: 'بايرن ميونخ', emoji: '❤️', region: 'euro', green: '#DC052D', lime: '#F2F4F7', cid: 331 },
  { id: 'dortmund', name: 'بوروسيا دورتموند', emoji: '💛', region: 'euro', green: '#FDE100', lime: '#111111', cid: 341 },
  { id: 'leverkusen', name: 'باير ليفركوزن', emoji: '🔴', region: 'euro', green: '#E32221', lime: '#111111', cid: 333 },
  { id: 'leipzig', name: 'لايبزيغ', emoji: '🔴', region: 'euro', green: '#DD0741', lime: '#F2F4F7', cid: 7171 },
  { id: 'frankfurt', name: 'آينتراخت فرانكفورت', emoji: '⚫', region: 'euro', green: '#111111', lime: '#E1000F', cid: 337 },
  { id: 'juventus', name: 'يوفنتوس', emoji: '⚪', region: 'euro', green: '#F2F4F7', lime: '#111111', cid: 226 },
  { id: 'milan', name: 'ميلان', emoji: '❤️', region: 'euro', green: '#FB090B', lime: '#111111', cid: 227 },
  { id: 'inter', name: 'إنتر ميلان', emoji: '🔵', region: 'euro', green: '#00529F', lime: '#111111', cid: 224 },
  { id: 'napoli', name: 'نابولي', emoji: '🔵', region: 'euro', green: '#12A0D7', lime: '#F2F4F7', cid: 234 },
  { id: 'roma', name: 'روما', emoji: '🟠', region: 'euro', green: '#8E1F2F', lime: '#F0BC42', cid: 225 },
  { id: 'lazio', name: 'لاتسيو', emoji: '🔵', region: 'euro', green: '#87D8F7', lime: '#F2F4F7', cid: 236 },
  { id: 'psg', name: 'باريس سان جيرمان', emoji: '💙', region: 'euro', green: '#004170', lime: '#E30613', cid: 480 },
  { id: 'marseille', name: 'مارسيليا', emoji: '🔵', region: 'euro', green: '#2FAEE0', lime: '#F2F4F7', cid: 469 },
  { id: 'lyon', name: 'ليون', emoji: '🔵', region: 'euro', green: '#0E3A8C', lime: '#C8102E', cid: 465 },
  { id: 'monaco', name: 'موناكو', emoji: '🔴', region: 'euro', green: '#E51B22', lime: '#F2F4F7', cid: 471 },
  { id: 'lille', name: 'ليل', emoji: '🔴', region: 'euro', green: '#E01E13', lime: '#0E3A8C', cid: 478 },
  { id: 'ajax', name: 'أياكس', emoji: '❤️', region: 'euro', green: '#D2122E', lime: '#F2F4F7', cid: 690 },
  { id: 'porto', name: 'بورتو', emoji: '🔵', region: 'euro', green: '#00428C', lime: '#F2F4F7', cid: 887 },
  { id: 'benfica', name: 'بنفيكا', emoji: '🔴', region: 'euro', green: '#E83030', lime: '#F2F4F7', cid: 888 },
  { id: 'sporting', name: 'سبورتنغ لشبونة', emoji: '💚', region: 'euro', green: '#0E7A3C', lime: '#F2F4F7', cid: 890 },
  { id: 'galatasaray', name: 'غلطة سراي', emoji: '💛', region: 'euro', green: '#F5B800', lime: '#A90432', cid: 945 },
  { id: 'fener', name: 'فنربخشة', emoji: '💛', region: 'euro', green: '#FFED00', lime: '#0E2A5A', cid: 946 },
  { id: 'besiktas', name: 'بشكتاش', emoji: '⚫', region: 'euro', green: '#111111', lime: '#EDEFF3', cid: 947 },

  /* ---------- الأمريكتان ---------- */
  { id: 'flamengo', name: 'فلامنغو', emoji: '❤️', region: 'amer', green: '#C8102E', lime: '#111111', cid: 1215 },
  { id: 'palmeiras', name: 'بالميراس', emoji: '💚', region: 'amer', green: '#0E7A3C', lime: '#F2F4F7', cid: 1222 },
  { id: 'botafogo', name: 'بوتافوغو', emoji: '⚫', region: 'amer', green: '#111111', lime: '#EDEFF3', cid: 1211 },
  { id: 'santos', name: 'سانتوس', emoji: '⚪', region: 'amer', green: '#F2F4F7', lime: '#111111', cid: 1224 },
  { id: 'river', name: 'ريفر بليت', emoji: '⚪', region: 'amer', green: '#F2F4F7', lime: '#C8102E', cid: 868 },
  { id: 'boca', name: 'بوكا جونيورز', emoji: '💙', region: 'amer', green: '#103F79', lime: '#F2C200', cid: 866 }
];

/* لوجو النادي من نفس مصدر الصور المستخدم في التطبيق */
function clubCrest(id, size) {
  const c = CLUBS.find(x => x.id === id);
  if (!c || !c.cid) return '';
  const w = size || 80;
  return 'https://imagecache.365scores.com/image/upload/f_png,w_' + w + ',h_' + w + ',c_limit,q_auto:eco/v1/Competitors/' + c.cid;
}

/* سطوع اللون — عشان نختار لون الكتابة فوق اللون الأساسي (تباين مقروء) */
function lumOf(hex) {
  let h = String(hex || '').replace('#', '');
  if (h.length === 3) h = h.split('').map(x => x + x).join('');
  const ch = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
    .map(v => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}

/* ---------- بالِت كامل مشتق من لون النادي ----------
   اللون الأساسي + الخلفية والبطاقات والحدود بنفس درجة اللون، ودرجة ثانوية (lime)
   ولون الكتابة فوق اللون الأساسي بيتحسب بالتباين عشان يفضل مقروء. */
function hexToHsl(hex) {
  let h = String(hex || '').replace('#', '');
  if (h.length === 3) h = h.split('').map(x => x + x).join('');
  const r = parseInt(h.slice(0, 2), 16) / 255;
  const g = parseInt(h.slice(2, 4), 16) / 255;
  const b = parseInt(h.slice(4, 6), 16) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let hue = 0;
  if (d) {
    if (mx === r) hue = ((g - b) / d) % 6;
    else if (mx === g) hue = (b - r) / d + 2;
    else hue = (r - g) / d + 4;
    hue *= 60;
    if (hue < 0) hue += 360;
  }
  const l = (mx + mn) / 2;
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  return { h: hue, s: Math.min(1, s), l };
}
function hslCss(h, s, l) {
  return 'hsl(' + ((Math.round(h) % 360) + 360) % 360 + ' ' + Math.round(Math.max(0, Math.min(1, s)) * 100) +
    '% ' + Math.round(Math.max(0, Math.min(1, l)) * 100) + '%)';
}
/* لون الواجهة المناسب للثيم: الغوامق تتفتّح شوية، والفاتحة تتغمّق شوية */
function accentOf(hex, mode) {
  const c = hexToHsl(hex);
  let { h, s, l } = c;
  if (mode === 'dark') {
    if (l < 0.32) { l = 0.58; s = Math.max(0.30, s * 0.95); }
    if (s < 0.10 && l > 0.92) l = 0.88;
  } else {
    if (l > 0.62) { l = 0.37; s = Math.max(0.45, s); }
    if (s < 0.10) { s = 0.06; l = Math.min(l, 0.34); }
  }
  return { h, s, l };
}
function hslLum(h, s, l) {
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const lin = (v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  return 0.2126 * lin(f(0)) + 0.7152 * lin(f(8)) + 0.0722 * lin(f(4));
}
function paletteFor(a, mode) {
  const { h, s, l } = a;
  const sf = Math.min(0.30, 0.05 + s * 0.45);
  const lum = hslLum(h, s, l);
  /* لون الكتابة فوق لون النادي: الأوضح تبايُنًا، بشرط ميبقاش الفرق بسيط */
  const ratioW = 1.05 / (lum + 0.05);
  const ratioK = (lum + 0.05) / 0.065;
  const ink = (ratioK > ratioW + 1.2 || ratioW < 3) ? '#052014' : '#ffffff';
  if (mode === 'dark') {
    return {
      green: hslCss(h, s, l),
      lime: s < 0.12 ? hslCss(h, s, Math.min(0.95, l + 0.16))
        : hslCss(h + 26, s * 0.85 + 0.12, Math.min(0.9, l + 0.08)),
      bg: hslCss(h, sf * 0.55, 0.05),
      panel: hslCss(h, sf * 0.85, 0.105),
      panel2: hslCss(h, sf * 0.85, 0.15),
      line: hslCss(h, sf * 0.75, 0.245),
      onBrand: ink
    };
  }
  return {
    green: hslCss(h, s, l),
    lime: s < 0.12 ? hslCss(h, s, Math.max(0.2, l + 0.16))
      : hslCss(h + 26, s * 0.9 + 0.06, Math.max(0.24, l - 0.05)),
    bg: hslCss(h, sf * 0.45, 0.965),
    panel: '#ffffff',
    panel2: hslCss(h, sf * 0.5, 0.925),
    line: hslCss(h, sf * 0.45, 0.82),
    onBrand: ink
  };
}
function applyClubPalette(c) {
  const d = paletteFor(accentOf(c.green, 'dark'), 'dark');
  const li = paletteFor(accentOf(c.green, 'light'), 'light');
  const grad = (color) => 'linear-gradient(135deg,' + color + ' 0%,color-mix(in srgb,' + color +
    ' 72%,#000) 62%,color-mix(in srgb,' + color + ' 52%,#000) 100%)';
  let st = document.getElementById('clubVars');
  if (!st) {
    st = document.createElement('style');
    st.id = 'clubVars';
    document.head.appendChild(st);
  }
  st.textContent =
    ':root{--green:' + d.green + ';--lime:' + d.lime + ';--bg:' + d.bg + ';--panel:' + d.panel +
    ';--panel2:' + d.panel2 + ';--line:' + d.line + ';--on-brand:' + d.onBrand + ';--brand-grad:' + grad(d.green) + '}\n' +
    ':root[data-theme="light"]{--green:' + li.green + ';--lime:' + li.lime + ';--bg:' + li.bg + ';--panel:' + li.panel +
    ';--panel2:' + li.panel2 + ';--line:' + li.line + ';--on-brand:' + li.onBrand + ';--brand-grad:' + grad(li.green) + '}\n' +
    ':root[data-theme="light"] body{background:radial-gradient(ellipse at 85% -10%,color-mix(in srgb,var(--green) 16%,transparent) 0,transparent 40%),var(--bg)}\n' +
    ':root[data-theme="light"] .topbar{background:color-mix(in srgb,var(--bg) 93%,transparent)}\n';
}

function clubLogoOn() {
  try { return store.get('snaces_club_logo', '1') !== '0'; } catch (e) { return true; }
}

/* لوجو الموقع + أيقونة التبويب + لون شريط المتصفح */
function applyClubBranding(c) {
  const on = clubLogoOn();
  const crest = on ? clubCrest(c.id, 80) : '';
  const img = document.querySelector('.brand img');
  if (img) {
    if (!img.dataset.defaultIcon) img.dataset.defaultIcon = img.getAttribute('src') || 'assets/icon-192.png';
    const src = crest || img.dataset.defaultIcon;
    if (img.getAttribute('src') !== src) img.setAttribute('src', src);
    img.classList.toggle('clubCrest', !!crest);
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', c.id === 'default' ? '#07130f' : c.green);
  const icon = crest ? clubCrest(c.id, 64) : (img ? img.dataset.defaultIcon : 'assets/icon-192.png');
  document.querySelectorAll('link[rel="icon"],link[rel="apple-touch-icon"]').forEach(l => {
    if (l.getAttribute('href') !== icon) l.setAttribute('href', icon);
  });
}

function applyClubTheme(id, silent) {
    const c = CLUBS.find(x => x.id === id) || CLUBS[0];

  /* نادي لونه الأساسي أسود/رمادي؟ بناخد لونه الثانوي الملوّن كلون واجهة */
  let base = c.green;
  const h0 = hexToHsl(c.green);
  if (h0.s < 0.12 && h0.l < 0.34) {
    const h2 = hexToHsl(c.lime);
    if (h2.s >= 0.35) base = c.lime;
  }

  /* بالِت كامل للثيمين مبني على لون النادي (الأساسي + الأسطح + الحدود + التباين) */
  applyClubPalette({ id: c.id, green: base });
  document.documentElement.setAttribute('data-club', c.id);
  try { store.set('snaces_club', c.id); } catch (e) { }
  try { applyClubBranding(c); } catch (e) { }
  if (!silent) toast('ثيم ' + c.name + ' ✓');
  return c;
}

function initClubTheme() {
  const id = (typeof store !== 'undefined') ? store.get('snaces_club', 'default') : 'default';
  applyClubTheme(id, true);
}

function clubName(id) {
  const c = CLUBS.find(x => x.id === id);
  return c ? c.name : 'الافتراضي (SNACES)';
}

const CLUB_GROUPS = [
  { id: 'default', name: 'الافتراضي' },
  { id: 'gulf', name: 'الخليج' },
  { id: 'arab', name: 'العرب' },
  { id: 'euro', name: 'أوروبا' },
  { id: 'amer', name: 'الأمريكتان' }
];

screen('clubtheme', {
  title: 'ثيم فريقك', tab: 'more', back: true,
  async render(q, el) {
    const cur = (typeof store !== 'undefined') ? store.get('snaces_club', 'default') : 'default';
    const curC = CLUBS.find(c => c.id === cur) || CLUBS[0];
    const logoOn = clubLogoOn();
    const cardHtml = (c) => `
      <button class="clubCard${c.id === cur ? ' active' : ''}" type="button" data-club="${c.id}"
              data-search="${esc((c.name + ' ' + c.id).toLowerCase())}" style="--cc:${c.green}">
        ${clubCrest(c.id, 80)
        ? `<img class="crestImg" src="${clubCrest(c.id, 80)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'clubDot',style:'background:${c.green}'}))">`
        : `<span class="clubDot" style="background:${c.green}"></span>`}
        <span class="clubName">${esc(c.name)}</span>
      </button>`;

    el.innerHTML = `
      <div class="dataPanel" style="padding:14px;margin-bottom:12px">
        <div class="row" style="justify-content:space-between;align-items:center">
          <span>الثيم الحالي</span>
          <span class="side" style="display:flex;align-items:center;gap:8px">
            ${clubCrest(curC.id, 80) ? `<img id="clCurCrest" src="${clubCrest(curC.id, 80)}" alt="" width="24" height="24" style="object-fit:contain;border-radius:6px" referrerpolicy="no-referrer">` : ''}
            <b id="clCur">${esc(curC.name)}</b>
          </span>
        </div>
        <div class="row" style="justify-content:space-between;align-items:center;margin-top:10px;padding-top:10px;border-top:1px solid var(--line)">
          <span>لوجو الموقع</span>
          <span class="clSeg">
            <button type="button" class="clSegBtn${logoOn ? ' on' : ''}" data-logo="1">لوجو النادي</button>
            <button type="button" class="clSegBtn${logoOn ? '' : ' on'}" data-logo="0">SNACES</button>
          </span>
        </div>
        <p class="muted tiny" style="margin:10px 0 0">${CLUBS.length} نادي • الألوان + اللوجو + شريط المتصفح كلهم يتبعوا اختيارك، ومحفوظ على الجهاز (بدون حساب).</p>
      </div>
      <div style="margin-bottom:10px">
        <input class="control search" id="clSearch" type="search" placeholder="🔎 دوّر على ناديك…" style="width:100%" aria-label="بحث في الأندية">
      </div>
      ${CLUB_GROUPS.map(g => {
      const list = CLUBS.filter(c => c.region === g.id);
      if (!list.length) return '';
      return `
        <div class="section clubGroup" data-group="${g.id}">
          <div class="head"><h2>${g.name}</h2><p>${list.length} فريق</p></div>
          <div class="clubGrid">${list.map(cardHtml).join('')}</div>
        </div>`;
    }).join('')}
    `;

    el.querySelectorAll('[data-club]').forEach(b => {
      b.onclick = () => {
        const c = applyClubTheme(b.dataset.club);
        el.querySelectorAll('[data-club]').forEach(x => x.classList.toggle('active', x.dataset.club === c.id));
        const nm = el.querySelector('#clCur');
        if (nm) nm.textContent = c.name;
        const ci = el.querySelector('#clCurCrest');
        const src = clubCrest(c.id, 80);
        if (ci && src) ci.setAttribute('src', src);
        else if (ci) ci.remove();
      };
    });

    el.querySelectorAll('[data-logo]').forEach(b => {
      b.onclick = () => {
        const on = b.dataset.logo === '1';
        try { store.set('snaces_club_logo', on ? '1' : '0'); } catch (e) { }
        el.querySelectorAll('[data-logo]').forEach(x => x.classList.toggle('on', (x.dataset.logo === '1') === on));
        applyClubBranding(CLUBS.find(c => c.id === (store.get('snaces_club', 'default'))) || CLUBS[0]);
        toast(on ? 'لوجو الموقع بقى لوجو ناديك' : 'رجّعنا لوجو SNACES');
      };
    });

    const si = el.querySelector('#clSearch');
    if (si) si.oninput = () => {
      const v = si.value.trim().toLowerCase();
      el.querySelectorAll('.clubGroup').forEach(g => {
        let vis = 0;
        g.querySelectorAll('.clubCard').forEach(b => {
          const hit = !v || String(b.dataset.search || '').includes(v);
          b.hidden = !hit;
          if (hit) vis++;
        });
        g.hidden = !vis;
        const p = g.querySelector('.head p');
        if (p) p.textContent = vis + ' فريق';
      });
    };
  }
});

/* تطبيق الثيم المحفوظ فورًا — قبل أول رسم للشاشة (من غير وميض ألوان) */
try { initClubTheme(); } catch (e) { }
