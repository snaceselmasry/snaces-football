'use strict';
/* ============ ثيم فريقك — ألوان التطبيق تتبع ناديك ============ */

/* كل نادي: id, name, emoji, region, green (اللون الرئيسي), lime (اللون الثانوي/التمييز) */
const CLUBS = [
  { id: 'default', name: 'الافتراضي (SNACES)', emoji: '⚽', region: 'default', green: '#3dff7a', lime: '#c9ff70' },

  /* الخليج */
  { id: 'hilal', name: 'الهلال', emoji: '💙', region: 'gulf', green: '#1E5BC6', lime: '#60A5FA' },
  { id: 'nasr', name: 'النصر', emoji: '💛', region: 'gulf', green: '#F5C518', lime: '#0047AB' },
  { id: 'ahlis', name: 'الأهلي (السعودية)', emoji: '💚', region: 'gulf', green: '#006C35', lime: '#4ADE80' },
  { id: 'ittihad', name: 'الاتحاد', emoji: '💛', region: 'gulf', green: '#FFD700', lime: '#B0B0B0' },
  { id: 'shabab', name: 'الشباب', emoji: '💜', region: 'gulf', green: '#1E90FF', lime: '#FFFFFF' },
  { id: 'qadisiya', name: 'القادسية', emoji: '💛', region: 'gulf', green: '#FFD700', lime: '#888888' },
  { id: 'rayyan', name: 'الريان', emoji: '🔴', region: 'gulf', green: '#8B0000', lime: '#FFD700' },
  { id: 'sadd', name: 'السد', emoji: '⚪', region: 'gulf', green: '#E5E5E5', lime: '#111111' },

  /* العرب */
  { id: 'ahlie', name: 'الأهلي (مصر)', emoji: '❤️', region: 'arab', green: '#E30613', lime: '#FFFFFF' },
  { id: 'zamalek', name: 'الزمالك', emoji: '⚪', region: 'arab', green: '#FFFFFF', lime: '#E30613' },
  { id: 'wydad', name: 'الوداد', emoji: '❤️', region: 'arab', green: '#E30613', lime: '#FFFFFF' },
  { id: 'raja', name: 'الرجاء', emoji: '💚', region: 'arab', green: '#006C35', lime: '#FFFFFF' },
  { id: 'esperance', name: 'الترجي', emoji: '❤️', region: 'arab', green: '#E30613', lime: '#FFD700' },

  /* أوروبا */
  { id: 'real', name: 'ريال مدريد', emoji: '⚪', region: 'euro', green: '#FEBE10', lime: '#FFFFFF' },
  { id: 'barca', name: 'برشلونة', emoji: '🔵', region: 'euro', green: '#A50044', lime: '#004D98' },
  { id: 'liverpool', name: 'ليفربول', emoji: '❤️', region: 'euro', green: '#C8102E', lime: '#00B2A9' },
  { id: 'mancity', name: 'مانشستر سيتي', emoji: '💙', region: 'euro', green: '#6CABDD', lime: '#1C2C5B' },
  { id: 'manutd', name: 'مانشستر يونايتد', emoji: '❤️', region: 'euro', green: '#DA291C', lime: '#FBE122' },
  { id: 'arsenal', name: 'آرسنال', emoji: '❤️', region: 'euro', green: '#EF0107', lime: '#FFFFFF' },
  { id: 'chelsea', name: 'تشيلسي', emoji: '💙', region: 'euro', green: '#034694', lime: '#DBA111' },
  { id: 'bayern', name: 'بايرن ميونخ', emoji: '❤️', region: 'euro', green: '#DC052D', lime: '#FFFFFF' },
  { id: 'dortmund', name: 'بوروسيا دورتموند', emoji: '💛', region: 'euro', green: '#FDE100', lime: '#111111' },
  { id: 'juventus', name: 'يوفنتوس', emoji: '⚪', region: 'euro', green: '#FFFFFF', lime: '#B5B5B5' },
  { id: 'milan', name: 'ميلان', emoji: '❤️', region: 'euro', green: '#FB090B', lime: '#000000' },
  { id: 'psg', name: 'باريس سان جيرمان', emoji: '💙', region: 'euro', green: '#004170', lime: '#E30613' }
];

function applyClubTheme(id, silent) {
  const c = CLUBS.find(x => x.id === id) || CLUBS[0];
  const r = document.documentElement.style;
  r.setProperty('--green', c.green);
  r.setProperty('--lime', c.lime);
  document.documentElement.setAttribute('data-club', c.id);
  try { store.set('snaces_club', c.id); } catch (e) { }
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

screen('clubtheme', {
  title: 'ثيم فريقك', tab: 'more', back: true,
  async render(q, el) {
    const cur = (typeof store !== 'undefined') ? store.get('snaces_club', 'default') : 'default';
    const groups = [
      { name: 'الافتراضي', clubs: CLUBS.filter(c => c.region === 'default') },
      { name: 'الخليج', clubs: CLUBS.filter(c => c.region === 'gulf') },
      { name: 'العرب', clubs: CLUBS.filter(c => c.region === 'arab') },
      { name: 'أوروبا', clubs: CLUBS.filter(c => c.region === 'euro') }
    ];
    el.innerHTML = `
      <div class="dataPanel" style="padding:14px;margin-bottom:12px">
        <p class="muted small" style="margin:0 0 10px">اختر فريقك — ألوان التطبيق تتحول لألوان ناديك. اختيارك يُحفظ على هذا الجهاز (لا حساب مطلوب).</p>
        <div class="row" style="justify-content:space-between">
          <span>الثيم الحالي</span>
          <span class="side"><b>${esc(clubName(cur))}</b></span>
        </div>
      </div>
      ${groups.map(g => `
        <div class="section">
          <div class="head"><h2>${g.name}</h2><p>${g.clubs.length} فريق</p></div>
          <div class="clubGrid">
            ${g.clubs.map(c => `
              <button class="clubCard${c.id === cur ? ' active' : ''}" type="button" data-club="${c.id}" style="--cc:${c.green}">
                <span class="clubDot" style="background:${c.green}"></span>
                <span class="clubName">${c.emoji} ${esc(c.name)}</span>
              </button>`).join('')}
          </div>
        </div>`).join('')}
    `;
    el.querySelectorAll('[data-club]').forEach(b => {
      b.onclick = () => { applyClubTheme(b.dataset.club); render(); };
    });
  }
});

/* تطبيق الثيم المحفوظ فورًا — قبل أول رسم للشاشة (من غير وميض ألوان) */
try { initClubTheme(); } catch (e) { }
