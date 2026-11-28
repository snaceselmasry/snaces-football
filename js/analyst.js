'use strict';
/* ============ محلل الأداء + صانع فيديو تيك توك ============
   شاشة: #/analyst?l=PL&id=<matchId>
   - تحليل احترافي (خطة لعب، قوة، ضعف، مفاتيح، سيناريوهات) من أرقام المباراة
   - ذكاء اصطناعي عبر /api/analyst (مفتاح المالك على السيرفر) ومحرك محلي كخطة بديلة
   - تصدير فيديو تيك توك رأسي (1080×1920) من المشاهد جوه المتصفح
*/
(function () {
  const SCENE_SEC = 3.6;

  /* ---------- أدوات ---------- */
  const pct = (a, b) => (b > 0 ? Math.round(a / b * 100) : 0);
  const num = v => (typeof v === 'number' && isFinite(v) ? v : 0);
  const fx = (v, d) => num(v).toFixed(d == null ? 2 : d);
  const list = arr => arr.filter(Boolean);

  function metrics(D, tid) {
    const rows = D.standings || [];
    const row = rows.find(r => String(r.team.id) === String(tid)) || null;
    const fin = finOf(D).filter(x => String(x.home.id) === String(tid) || String(x.away.id) === String(tid));
    let w = 0, dr = 0, l = 0, gf = 0, ga = 0, cs = 0, fs = 0, hw = 0, hd = 0, hl = 0, aw = 0, ad = 0, al = 0;
    fin.forEach(x => {
      const home = String(x.home.id) === String(tid);
      const f = home ? x.hg : x.ag, a = home ? x.ag : x.hg;
      gf += f; ga += a;
      if (f > a) w++; else if (f === a) dr++; else l++;
      if (a === 0) cs++;
      if (f === 0) fs++;
      if (home) { if (f > a) hw++; else if (f === a) hd++; else hl++; }
      else { if (f > a) aw++; else if (f === a) ad++; else al++; }
    });
    const sample = fin.length;
    /* المعدلات الموسمية من جدول الترتيب (أدق من عيّنة المباريات المحفوظة) */
    const played = row ? Math.max(1, num(row.p)) : sample;
    const seasonGf = row ? num(row.gf) : gf;
    const seasonGa = row ? num(row.ga) : ga;
    const n = played;
    /* ترتيب الهجوم والدفاع داخل البطولة بمعدل الأهداف */
    const rankBy = (key, dir) => {
      const arr = rows.filter(r => num(r.p) > 0)
        .map(r => ({ id: String(r.team.id), v: num(r[key]) / Math.max(1, num(r.p)) }))
        .sort((a, b) => (dir === 'asc' ? a.v - b.v : b.v - a.v));
      const i = arr.findIndex(x => x.id === String(tid));
      return i >= 0 ? i + 1 : null;
    };
    return {
      tid, row, n, sample, w: row ? num(row.w) : w, d: row ? num(row.d) : dr, l: row ? num(row.l) : l,
      gf: seasonGf, ga: seasonGa, cs, fs,
      gpm: seasonGf / n, cpm: seasonGa / n,
      home: { n: hw + hd + hl, w: hw, d: hd, l: hl },
      away: { n: aw + ad + al, w: aw, d: ad, l: al },
      atkRank: rankBy('gf', 'desc'), defRank: rankBy('ga', 'asc'),
      teams: Math.max(1, rows.length)
    };
  }

  function styleOf(T, name, live) {
    const parts = [];
    if (live && live.poss != null) {
      if (live.poss >= 57) parts.push('بيمسك الكرة ويبني من الخلف (' + live.poss + '% استحواذ)');
      else if (live.poss <= 43) parts.push('بيسيب الكرة وبيضرب بالمرتدات (' + live.poss + '% استحواذ)');
      else parts.push('متوازن في الاستحواذ (' + live.poss + '%)');
    } else if (T.gpm >= 2.1) parts.push('هجومه غزير (' + fx(T.gpm) + ' هدف/مباراة)');
    else if (T.gpm <= 0.9) parts.push('هجومه شحيح (' + fx(T.gpm) + ' هدف/مباراة)');
    else parts.push('هجومه متوسط (' + fx(T.gpm) + ' هدف/مباراة)');

    if (live && live.shots != null && live.shots >= 15) parts.push('بيولّد فرص كتير (' + live.shots + ' تسديدة)');
    if (T.cpm >= 1.5) parts.push('دفاعه مكشوف — بيستقبل ' + fx(T.cpm) + ' هدف/مباراة');
    else if (T.cpm <= 0.8) parts.push('دفاعه صلب — ' + fx(T.cpm) + ' هدف/مباراة فقط');
    if (T.sample >= 3 && T.home.n >= 2 && T.away.n >= 2) {
      const hp = pct(T.home.w, T.home.n), ap = pct(T.away.w, T.away.n);
      if (hp - ap >= 20) parts.push('قوته في أرضه (' + hp + '% فوز)');
      else if (ap - hp >= 20) parts.push('أقوى بره أرضه (' + ap + '% فوز)');
    }
    return name + ': ' + parts.join('، ') + '.';
  }

  /* ---------- المحرك المحلي (شغال دايما بدون أي مفتاح) ---------- */
  function localReport(ctx) {
    const { D, m, T, U, formA, formB, h2h, live, absH, absA, pred, topNames } = ctx;
    const h = m.home.name, a = m.away.name;

    const headline = (() => {
      if (T.row && U.row) {
        const gap = Math.abs(num(T.row.pts) - num(U.row.pts));
        if (gap >= 12) return 'الفارق ' + gap + ' نقطة — مباراة اتجاه واحد على الورق؟';
        if (formA.filter(x => x === 'W').length >= 3 && formB.filter(x => x === 'W').length >= 3)
          return 'الاتنين في أحسن حالاتهم — الفورمة هتحسم';
        if (h2h.length && h2h[0]) return 'آخر لقاء ' + h2h[0].hg + '-' + h2h[0].ag + ' — هل يتكرر السيناريو؟';
      }
      return h + ' × ' + a + ' — الأرقام قبل صافرة البداية';
    })();

    const strengths = {
      home: list([
        T.atkRank && T.atkRank <= 3 ? 'تاني/تالت أقوى هجوم في البطولة (' + fx(T.gpm) + ' هدف/مباراة)' : null,
        T.sample >= 3 && T.cs >= 2 ? T.cs + ' مباراة بشباك نظيفة' : null,
        T.sample >= 3 && T.home.n >= 3 && pct(T.home.w, T.home.n) >= 55 ? 'أرضه بتدعمه: ' + pct(T.home.w, T.home.n) + '% فوز على ملعبه' : null,
        formA.filter(x => x === 'W').length >= 3 ? 'الفورمة طالعة: ' + formA.filter(x => x === 'W').length + ' انتصارات في آخر 5' : null,
        topNames.home ? 'ورقة هجومية: ' + topNames.home : null,
        live && live.xg != null && live.xg >= 1.5 ? 'خلق فرص بقيمة ' + live.xg + ' xG' : null
      ]),
      away: list([
        U.defRank && U.defRank <= 3 ? 'من أفضل دفاعات البطولة (' + fx(U.cpm) + ' هدف/مباراة)' : null,
        U.sample >= 3 && U.cs >= 2 ? U.cs + ' مباراة بشباك نظيفة' : null,
        U.sample >= 3 && U.away.n >= 3 && pct(U.away.w, U.away.n) >= 45 ? 'بيرتاح بره أرضه: ' + pct(U.away.w, U.away.n) + '% فوز' : null,
        formB.filter(x => x === 'W').length >= 3 ? 'الفورمة طالعة: ' + formB.filter(x => x === 'W').length + ' انتصارات في آخر 5' : null,
        topNames.away ? 'ورقة هجومية: ' + topNames.away : null
      ])
    };

    const weaknesses = {
      home: list([
        T.cpm >= 1.4 ? 'بيستقبل ' + fx(T.cpm) + ' هدف/مباراة — خط دفاعه بيتفتح' : null,
        T.sample >= 3 && T.fs >= 2 ? 'فشل في التسجيل في ' + T.fs + ' مباراة' : null,
        T.sample >= 3 && T.away.n >= 3 && pct(T.away.w, T.away.n) < 25 ? 'بره أرضه ضعيف: ' + T.away.w + ' فوز من ' + T.away.n : null,
        formA.filter(x => x === 'L').length >= 3 ? 'الفورمة متعثرة: ' + formA.filter(x => x === 'L').length + ' خسائر في آخر 5' : null,
        absH.length ? 'غيابات: ' + absH.slice(0, 4).join('، ') : null
      ]),
      away: list([
        U.cpm >= 1.4 ? 'بيستقبل ' + fx(U.cpm) + ' هدف/مباراة' : null,
        U.sample >= 3 && U.fs >= 2 ? 'فشل في التسجيل في ' + U.fs + ' مباراة' : null,
        U.sample >= 3 && U.home.n >= 3 && pct(U.home.w, U.home.n) < 25 ? 'على ملعبه مش قوي: ' + U.home.w + ' فوز من ' + U.home.n : null,
        formB.filter(x => x === 'L').length >= 3 ? 'الفورمة متعثرة: ' + formB.filter(x => x === 'L').length + ' خسائر في آخر 5' : null,
        absA.length ? 'غيابات: ' + absA.slice(0, 4).join('، ') : null
      ])
    };

    const keyBattles = list([
      topNames.home && topNames.away ? topNames.home + ' ضد ' + topNames.away + ' — مين اللي يفرض إيقاعه؟' : null,
      'الوسط: ' + h + ' بـ ' + fx(T.gpm) + ' هدف/مباراة مقابل دفاع ' + a + ' بـ ' + fx(U.cpm) + ' هدف/مباراة',
      h2h.length ? 'المواجهات: ' + h + ' ' + h2h.filter(x => {
        const home = String(x.home.id) === String(m.home.id);
        return (home ? x.hg : x.ag) > (home ? x.ag : x.hg);
      }).length + ' فوز في ' + h2h.length + ' لقاء' : null
    ]);

    const plan = list([
      T.gpm > U.gpm ? h + ' الأقرب للسيطرة: يستغل ' + (T.atkRank ? 'مركز ' + T.atkRank + ' هجوميًا' : 'أفضليته الهجومية') + ' ويضغط بدري' : a + ' أفضل هجوميًا — على ' + h + ' يقفل المساحات ويلعب على المرتدة',
      U.cpm >= 1.4 ? a + ' بيدخل بخط دفاع مكشوف: الكرات العرضية والعمق هما المفتاح' : 'دفاع ' + a + ' منظم — الحل في التسديد من بره المنطقة والكرات الثابتة',
      absH.length || absA.length ? 'الغيابات بتغيّر الخطة: ' + [absH.length ? h + ' (' + absH.length + ')' : '', absA.length ? a + ' (' + absA.length + ')' : ''].filter(Boolean).join(' و') : null
    ]);

    const watch = [
      'أول 15 دقيقة: مين اللي هيمسك الإيقاع ومن أول هجمة هيعرف شكل المباراة',
      'الكرات الثابتة: أسرع طريق لهدف في مباراة متكافئة',
      'التبديلات بعد الدقيقة 60: الفريق اللي عنده حلول على الدكة هو اللي يخطف'
    ];

    const scenarios = pred ? [
      { label: 'فوز ' + h, prob: pred.w + '%' },
      { label: 'تعادل', prob: pred.d + '%' },
      { label: 'فوز ' + a, prob: pred.l + '%' }
    ] : [];

    const tiktok = {
      hook: headline,
      scenes: [
        { title: 'البداية', line: h + ' × ' + a + ' — الرقم اللي محدش بيركز فيه', big: m.hg != null && m.ag != null ? m.hg + '-' + m.ag : 'VS' },
        { title: 'الفورمة', line: h + ': ' + (formA.map(x => ({ W: 'ف', D: 'ت', L: 'خ' })[x] || '').join(' ') || '—') + ' • ' + a + ': ' + (formB.map(x => ({ W: 'ف', D: 'ت', L: 'خ' })[x] || '').join(' ') || '—'), big: '+' + (T.row ? T.row.pts : 0) + ' / ' + (U.row ? U.row.pts : 0) },
        { title: 'الخطر', line: (weaknesses.away[0] || weaknesses.home[0] || 'المباراة متكافئة على الورق'), big: '⚠️' },
        { title: 'القوة', line: (strengths.home[0] || strengths.away[0] || h + ' بيلعب على أرضه'), big: '💪' },
        { title: 'التوقع', line: pred ? 'أرجح نتيجة ' + pred.score[0] + '-' + pred.score[1] : 'المباراة مفتوحة على كل الاحتمالات', big: pred ? pred.w + '%' : '؟' },
        { title: 'تابعنا', line: 'تحليل بالأرقام لكل مباراة — SNACES FOOTBALL', big: '⚽' }
      ],
      caption: h + ' × ' + a + ': ' + headline,
      hashtags: ['#كرة_قدم', '#تحليل_المباريات', '#SNACES', '#' + h.replace(/\s+/g, '_'), '#دوري']
    };

    return {
      engine: 'local',
      headline,
      playStyle: { home: styleOf(T, h, live && live.home), away: styleOf(U, a, live && live.away) },
      strengths, weaknesses, keyBattles, plan, watch, scenarios, tiktok
    };
  }

  /* ---------- ملخص البيانات اللي بيتبعت للـAI ---------- */
  function briefOf(ctx) {
    const { D, m, T, U, formA, formB, h2h, absH, absA, pred } = ctx;
    const r = (x) => x ? { مركز: x.pos, نقاط: x.pts, لعب: x.p, فاز: x.w, تعادل: x.d, خسر: x.l, له: x.gf, عليه: x.ga } : null;
    return JSON.stringify({
      البطولة: D.nameAr || D.name || '',
      المباراة: m.home.name + ' × ' + m.away.name,
      النتيجة: (m.hg != null ? m.hg + '-' + m.ag : 'لم تبدأ'),
      الجولة: m.md || null,
      ترتيب_المستضيف: r(T.row),
      ترتيب_الضيف: r(U.row),
      معدلات_المستضيف: { أهداف_لكل_مباراة: fx(T.gpm), أهداف_مستقبلة: fx(T.cpm), شباك_نظيفة: T.cs, فشل_في_التسجيل: T.fs, أرضه: T.home, خارجه: T.away, ترتيب_الهجوم: T.atkRank, ترتيب_الدفاع: T.defRank },
      معدلات_الضيف: { أهداف_لكل_مباراة: fx(U.gpm), أهداف_مستقبلة: fx(U.cpm), شباك_نظيفة: U.cs, فشل_في_التسجيل: U.fs, أرضه: U.home, خارجه: U.away, ترتيب_الهجوم: U.atkRank, ترتيب_الدفاع: U.defRank },
      آخر_5_للمستضيف: formA, آخر_5_للضيف: formB,
      مواجهات: h2h.slice(0, 6).map(x => x.home.name + ' ' + x.hg + '-' + x.ag + ' ' + x.away.name),
      غيابات_المستضيف: absH, غيابات_الضيف: absA,
      توقع_احصائي: pred ? { فوز_المستضيف: pred.w + '%', تعادل: pred.d + '%', فوز_الضيف: pred.l + '%', أرجح_نتيجة: pred.score.join('-') } : null,
      ارقام_المباراة: ctx.live ? { استحواذ: [ctx.live.home && ctx.live.home.poss, ctx.live.away && ctx.live.away.poss], xg: [ctx.live.home && ctx.live.home.xg, ctx.live.away && ctx.live.away.xg], تسديدات: [ctx.live.home && ctx.live.home.shots, ctx.live.away && ctx.live.away.shots] } : null
    }).slice(0, 12000);
  }

  /* ---------- رسم الفيديو ---------- */
  function wrap(c, text, maxW) {
    const words = String(text || '').split(/\s+/);
    const lines = [];
    let cur = '';
    words.forEach(w => {
      const t = cur ? cur + ' ' + w : w;
      if (c.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; }
      else cur = t;
    });
    if (cur) lines.push(cur);
    return lines;
  }

  function loadImg(src) {
    return new Promise(res => {
      if (!src) return res(null);
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = () => res(im);
      im.onerror = () => res(null);
      im.referrerPolicy = 'no-referrer';
      im.src = src;
    });
  }

  function drawFrame(c, W, H, sc, fade, accent, meta, imgs, idx, total) {
    const bg = c.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#07130f');
    bg.addColorStop(0.6, '#0b1c15');
    bg.addColorStop(1, '#05100b');
    c.fillStyle = bg; c.fillRect(0, 0, W, H);

    /* هالة لون النادي */
    const gl = c.createRadialGradient(W * 0.82, H * 0.12, 20, W * 0.82, H * 0.12, W * 0.95);
    gl.addColorStop(0, accent + '77');
    gl.addColorStop(1, 'transparent');
    c.fillStyle = gl; c.fillRect(0, 0, W, H);

    c.save();
    c.globalAlpha = 0.12;
    c.strokeStyle = accent; c.lineWidth = 6;
    for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(W * 0.95, H * 0.95, 260 + i * 150, 0, Math.PI * 2); c.stroke(); }
    c.restore();

    /* هيدر */
    c.direction = 'rtl'; c.textAlign = 'right';
    c.fillStyle = '#ffffff'; c.font = '800 40px Cairo, Tahoma, sans-serif';
    c.fillText('SNACES FOOTBALL', W - 64, 104);
    c.font = '600 28px Cairo, Tahoma, sans-serif'; c.fillStyle = accent;
    c.fillText(meta.comp, W - 64, 146);

    if (imgs && imgs.home) c.drawImage(imgs.home, 64, 66, 84, 84);
    if (imgs && imgs.away) c.drawImage(imgs.away, 168, 66, 84, 84);

    /* محتوى المشهد */
    const a = Math.max(0, Math.min(1, fade));
    c.save();
    c.globalAlpha = a;
    c.direction = 'rtl'; c.textAlign = 'right';

    const x = W - 64, maxW = W - 128;

    c.font = '800 46px Cairo, Tahoma, sans-serif';
    c.fillStyle = accent;
    c.fillText(sc.title || '', x, 330 + (1 - a) * 24);

    c.font = '800 84px Cairo, Tahoma, sans-serif';
    c.fillStyle = '#ffffff';
    const tl = wrap(c, sc.big || '', maxW);
    tl.forEach((ln, i) => c.fillText(ln, x, 470 + i * 96 + (1 - a) * 30));

    c.font = '500 52px Cairo, Tahoma, sans-serif';
    c.fillStyle = 'rgba(240,250,244,.9)';
    const bl = wrap(c, sc.line || '', maxW);
    const baseY = 470 + tl.length * 96 + 40;
    bl.slice(0, 8).forEach((ln, i) => c.fillText(ln, x, baseY + i * 74 + (1 - a) * 30));
    c.restore();

    /* الفوتر */
    c.direction = 'rtl'; c.textAlign = 'center';
    c.font = '700 34px Cairo, Tahoma, sans-serif'; c.fillStyle = 'rgba(255,255,255,.6)';
    c.fillText(meta.score + '  •  ' + meta.date, W / 2, H - 150);

    const barW = W - 128, prog = (idx + fade) / total;
    c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(64, H - 96, barW, 10);
    c.fillStyle = accent; c.fillRect(64, H - 96, barW * Math.min(1, prog), 10);

    c.font = '600 26px Cairo, Tahoma, sans-serif'; c.fillStyle = 'rgba(255,255,255,.45)';
    c.fillText('@snacesfootball', W / 2, H - 46);
  }

  /* ---------- فهرس الفرق: بحث + مفضلات ---------- */
  const crestOf = (id, size) => 'https://imagecache.365scores.com/image/upload/f_png,w_' + (size || 40) +
    ',h_' + (size || 40) + ',c_limit,q_auto:eco/v1/Competitors/' + id;
  const normTxt = (s) => String(s || '').toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآا]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ').trim();
  let TEAMS = null;
  function arNames() {
    const m = {};
    try { (typeof CLUBS !== 'undefined' ? CLUBS : []).forEach(c => { if (c.cid) m[String(c.cid)] = c.name; }); } catch (e) { }
    return m;
  }
  async function loadTeams() {
    if (TEAMS) return TEAMS;
    const r = await fetch('data/teams.json').then(x => (x.ok ? x.json() : null)).catch(() => null);
    TEAMS = (r || []).map(x => ({ id: String(x[0]), name: x[1], code: x[2] }));
    return TEAMS;
  }
  const favTeams = () => { try { return (ACC.favs().k || []); } catch (e) { return []; } };

  /* ---------- الصفحة الرئيسية: مفضلاتك + بحث في كل الفرق ---------- */
  async function renderHomeView(el) {
    const ar = arNames();
    const favs = favTeams();
    const chips = favs.map(t => `<a class="anChip" href="#/analyst?team=${encodeURIComponent(t.id)}&l=${encodeURIComponent(t.league || 'PL')}">
        <img src="${esc(t.crest || crestOf(t.id, 40))}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.visibility='hidden'">
        <span>${esc(ar[t.id] || t.name)}</span></a>`).join('');

    el.innerHTML = `
      <div class="anHero">
        <span class="anHeroTag">🤖 محلل الأداء</span>
        <h2>تحليل مباريات فريقك</h2>
        <p class="muted small">اختار فريق من مفضلاتك أو ابحث عنه — هتشوف مبارياته وتحليل جاهز لكل مباراة: خطة لعب، قوة، ضعف، مفاتيح، وسكربت فيديو تيك توك.</p>
        <div class="anSearchWrap">
          <input id="anSearch" class="control search anSearch" type="search" placeholder="ابحث عن فريق… مثال: مانشستر، الأهلي، Milan" autocomplete="off">
        </div>
      </div>

      <div class="stCard">
        <div class="stHead">⭐ مفضلاتك <small>${favs.length ? favs.length + ' فريق' : 'فاضية'}</small></div>
        ${chips ? `<div class="anChips">${chips}</div>` : `<p class="muted small" style="margin:0">مفيش فرق في المفضلة لسه. ابحث فوق، افتح الفريق، واضغط ⭐ عشان يظهر هنا.</p>`}
      </div>

      <div id="anRes"></div>`;

    const input = $('#anSearch', el), res = $('#anRes', el);
    const teams = await loadTeams();
    const box = (html) => { res.innerHTML = html ? '<div class="stCard">' + html + '</div>' : ''; };

    const search = () => {
      const qs = normTxt(input.value);
      if (qs.length < 2) {
        box('<p class="muted small" style="margin:0;text-align:center">اكتب حرفين على الأقل للبحث في ' + teams.length + ' فريق.</p>');
        return;
      }
      const hits = teams.filter(t => normTxt(t.name).includes(qs) || normTxt(ar[t.id] || '').includes(qs))
        .sort((a, b) => {
          const sa = normTxt(ar[a.id] || '').startsWith(qs) || normTxt(a.name).startsWith(qs) ? 0 : 1;
          const sb = normTxt(ar[b.id] || '').startsWith(qs) || normTxt(b.name).startsWith(qs) ? 0 : 1;
          return sa - sb;
        }).slice(0, 40);
      if (!hits.length) {
        box('<p class="muted small" style="margin:0;text-align:center">مفيش فريق بالاسم ده. جرّب الاسم بالإنجليزي كمان.</p>');
        return;
      }
      box('<div class="stHead">نتايج البحث <small>' + hits.length + '</small></div><div class="anList">' +
        hits.map(t => `<a class="anRow" href="#/analyst?team=${encodeURIComponent(t.id)}&l=${encodeURIComponent(t.code)}">
          <img class="anCrest" src="${esc(crestOf(t.id, 40))}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.visibility='hidden'">
          <span class="anRowMain"><b>${esc(ar[t.id] || t.name)}</b><small>${esc(ar[t.id] ? t.name : '')}</small></span>
          <span class="anLeague">${esc(LN[t.code] || t.code)}</span></a>`).join('') + '</div>');
    };

    let tm = null;
    input.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(search, 120); });
    search();
  }

  /* ---------- صفحة الفريق: أرقام الموسم + مبارياته ---------- */
  /* ---------- تحليل موسمي للفريق (من أرقام البطولة) ---------- */
  function teamReport(D, T, teamName) {
    const rows = (D.standings || []).filter(r => num(r.p) > 0);
    const mean = (key) => rows.length ? rows.reduce((a, r) => a + num(r[key]) / Math.max(1, num(r.p)), 0) / rows.length : 0;
    const avgGf = mean('gf'), avgGa = mean('ga');
    /* مش بنعتمد على D.kind: البطولات المباشرة بترجع كائن من غير النوع.
       وبنستثني البطولات القارية والكؤوس — مبارياتها مش دوري ذهاب وإياب. */
    const INTL = ['CL', 'UEL', 'UECL', 'LIB', 'SUDA', 'ARBCL', 'ASIAN', 'AFCON', 'GULF', 'ARB', 'CWC'];
    const isLeague = rows.length >= 8 && !rows.some(r => r.group) && INTL.indexOf(D.code) < 0;
    const totalGames = isLeague ? (rows.length - 1) * 2 : 0;

    let proj = null;
    if (isLeague && T.row) {
      const arr = rows.map(r => {
        const p = Math.max(1, num(r.p));
        return { id: String(r.team.id), v: num(r.pts) + (num(r.pts) / p) * Math.max(0, totalGames - p) };
      }).sort((a, b) => b.v - a.v);
      const i = arr.findIndex(x => x.id === String(T.tid));
      if (i >= 0) proj = { pos: i + 1, pts: Math.round(arr[i].v), left: Math.max(0, totalGames - Math.max(1, num(T.row.p))) };
    }

    const pos = T.row ? num(T.row.pos) : null;
    const headline = pos == null ? ''
      : pos === 1 ? 'متصدّر البطولة — الفريق اللي الكل بيطارده'
      : pos <= 4 ? 'في منطقة دوري الأبطال على الورق'
      : pos <= 6 ? 'في منطقة البطولات الأوروبية'
      : pos >= Math.max(3, rows.length - 2) ? 'قريب من منطقة الهبوط — كل نقطة بتفرق'
      : 'في المنطقة الدافئة — موسم عادي لحد دلوقتي';

    const upPct = (v, base) => Math.round((v / base - 1) * 100);
    const dnPct = (v, base) => Math.round((1 - v / base) * 100);

    const strengths = list([
      T.atkRank && T.atkRank <= 3 ? 'من أقوى ٣ هجمات في البطولة (' + fx(T.gpm) + ' هدف/مباراة)' : null,
      T.defRank && T.defRank <= 3 ? 'من أقوى ٣ دفاعات (' + fx(T.cpm) + ' هدف/مباراة)' : null,
      avgGf && T.gpm > avgGf * 1.15 ? 'بيسجل أعلى من متوسط البطولة بـ' + upPct(T.gpm, avgGf) + '%' : null,
      avgGa && T.cpm < avgGa * 0.85 ? 'بيستقبل أقل من متوسط البطولة بـ' + dnPct(T.cpm, avgGa) + '%' : null,
      T.cs >= 3 ? T.cs + ' مباراة بشباك نظيفة' : null,
      T.home.n >= 3 && pct(T.home.w, T.home.n) >= 55 ? 'أرضه حصن: ' + pct(T.home.w, T.home.n) + '% فوز' : null
    ]).slice(0, 4);

    const weaknesses = list([
      avgGf && T.gpm < avgGf * 0.85 ? 'هجومه أقل من متوسط البطولة بـ' + dnPct(T.gpm, avgGf) + '%' : null,
      avgGa && T.cpm > avgGa * 1.15 ? 'بيستقبل أعلى من متوسط البطولة بـ' + upPct(T.cpm, avgGa) + '%' : null,
      T.fs >= 3 ? 'فشل في التسجيل في ' + T.fs + ' مباراة' : null,
      T.away.n >= 3 && pct(T.away.w, T.away.n) < 30 ? 'بره أرضه: ' + T.away.w + ' فوز من ' + T.away.n : null,
      proj && pos && proj.pos > pos + 1 ? 'الإيقاع الحالي بيوديه لمركز ' + proj.pos + ' — أقل من مكانه' : null
    ]).slice(0, 4);

    const tips = list([
      T.cpm >= 1.3 ? 'تقليل الأهداف المستقبلة أولوية: تمركز الدفاع والكرات الثابتة' : null,
      T.gpm <= 1.1 ? 'محتاج مصدر أهداف تاني غير المهاجم الأساسي' : null,
      T.away.n >= 3 && pct(T.away.w, T.away.n) < 33 ? 'خطة بره أرضه: يلعب على المرتدة مش على الاستحواذ' : null,
      T.cs <= 1 && T.sample >= 3 ? 'الضغط العالي مش جايب نتيجة — جرّب كتلة منخفضة' : null,
      proj && pos && proj.pos < pos ? 'الإيقاع أحسن من المركز — كمّل بنفس التشكيل' : null
    ]).slice(0, 3);

    return {
      headline, proj, style: styleOf(T, teamName),
      strengths: strengths.length ? strengths : ['الأرقام الموسمية لسه قليلة — التحليل بيبان أكتر مع تقدم الموسم'],
      weaknesses: weaknesses.length ? weaknesses : ['مفيش ضعف واضح في الأرقام لحد دلوقتي'],
      tips: tips.length ? tips : ['حافظ على نفس الإيقاع وقلّل الأخطاء الفردية'],
      avgGf, avgGa
    };
  }

  async function renderTeamView(q, el) {
    const tid = String(q.team);
    const order = LN[q.l] ? [q.l].concat(Object.keys(LN).filter(x => x !== q.l)) : Object.keys(LN);
    let D = null, team = null;
    for (const c of order) {
      const d = await leagueData(c).catch(() => null);
      if (!d) continue;
      const row = (d.standings || []).find(r => String(r.team.id) === tid);
      if (row) { D = d; team = row.team; break; }
    }
    if (!D || !team) {
      el.innerHTML = emptyBox('مش لاقيين الفريق ده في البيانات حالياً.',
        '<br><br><a class="btn secondary" href="#/analyst">رجوع للبحث</a>');
      return;
    }

    const code = D.code || q.l;
    const ar = arNames()[tid] || '';
    const T = metrics(D, tid);
    const form = formOf(D, team.id);
    const all = (D.matches || []).filter(x => String(x.home.id) === tid || String(x.away.id) === tid);
    const now = Date.now();
    const up = all.filter(x => Date.parse(x.date) >= now - 3 * 3600e3).sort((a, b) => Date.parse(a.date) - Date.parse(b.date));
    const done = all.filter(x => Date.parse(x.date) < now - 3 * 3600e3).sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
    const isFav = (() => { try { return ACC.inFav('k', { id: tid }); } catch (e) { return false; } })();
    const R = teamReport(D, T, ar || team.name);

    const row = (x) => {
      const home = String(x.home.id) === tid;
      const opp = home ? x.away : x.home;
      const mine = home ? x.hg : x.ag, theirs = home ? x.ag : x.hg;
      const played = x.status === 'FINISHED' && mine != null;
      const cls = played ? (mine > theirs ? 'won' : mine === theirs ? 'draw' : 'lost') : '';
      const res = played ? (mine > theirs ? 'ف' : mine === theirs ? 'ت' : 'خ') : '';
      const d = new Date(x.date);
      return `<a class="anM" href="#/analyst?l=${encodeURIComponent(code)}&id=${x.id}">
        <span class="anMDate">${d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' })}<small>${home ? 'أرضه' : 'بره'}</small></span>
        <img class="anCrest sm" src="${esc(opp.crest || crestOf(opp.id, 40))}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.visibility='hidden'">
        <span class="anMName">${esc(opp.name)}</span>
        ${played ? '<b class="anMScore">' + mine + '-' + theirs + '</b>' : '<b class="anMScore soon">' + d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }) + '</b>'}
        ${res ? '<i class="anRes ' + cls + '">' + res + '</i>' : '<i class="anRes"></i>'}
        <span class="anGo">حلّل ›</span></a>`;
    };

    el.innerHTML = `
      <div class="anTeamHead">
        <img src="${esc(team.crest || crestOf(tid, 80))}" alt="" referrerpolicy="no-referrer" onerror="this.style.visibility='hidden'">
        <div class="anTeamMeta">
          <b>${esc(ar || team.name)}</b>
          <span class="muted small">${esc(ar ? team.name + ' · ' : '')}${esc(D.nameAr || LN[code] || code)}</span>
        </div>
        <button class="anFav${isFav ? ' on' : ''}" type="button" id="anFav" title="${isFav ? 'شيل من المفضلة' : 'ضيف للمفضلة'}">${isFav ? '★' : '☆'}</button>
      </div>

      <div class="kpis">
        ${kpi('المركز', T.row ? '#' + T.row.pos : '—')}
        ${kpi('النقاط', T.row ? T.row.pts : '—', 'green')}
        ${kpi('أهداف/مباراة', fx(T.gpm))}
        ${kpi('مستقبلة/مباراة', fx(T.cpm))}
      </div>

      <div class="stCard">
        <div class="stHead">🔎 تحليل الفريق <small>موسمي · من أرقام البطولة</small></div>
        <p class="anStyle">${esc(R.style)}</p>
        ${R.headline ? '<p class="anVerdict">' + esc(R.headline) + '</p>' : ''}
        <div class="anCols">
          <div class="anCol"><b>✅ نقاط القوة</b><ul>${R.strengths.map(x => '<li>' + esc(x) + '</li>').join('')}</ul></div>
          <div class="anCol"><b>⚠️ نقاط الضعف</b><ul>${R.weaknesses.map(x => '<li>' + esc(x) + '</li>').join('')}</ul></div>
        </div>
        ${R.proj ? `<div class="anProj">
          <div><small>توقع نهاية الموسم</small><b>#${R.proj.pos}</b></div>
          <div><small>على نفس الإيقاع</small><b>${R.proj.pts} نقطة</b></div>
          <div><small>فاضل</small><b>${R.proj.left} مباراة</b></div>
        </div>` : ''}
        <div class="anTips">
          <b>🎯 مفاتيح التحسن</b>
          <ul>${R.tips.map(x => '<li>' + esc(x) + '</li>').join('')}</ul>
        </div>
      </div>

      <div class="stCard" style="margin-top:12px">
        <div class="stHead">📈 آخر ٥ مباريات <small>${form.length ? 'من الأحدث' : 'مفيش بيانات'}</small></div>
        <div class="anFormRow">${formChips(form) || '<span class="muted small">—</span>'}</div>
      </div>

      <div class="stCard">
        <div class="stHead">📅 المباريات الجاية <small>${up.length}</small></div>
        <div class="anList">${up.length ? up.slice(0, 8).map(row).join('') : '<p class="muted small" style="margin:0">مفيش مباريات قادمة في البطولة دي.</p>'}</div>
      </div>

      <div class="stCard">
        <div class="stHead">🕓 آخر المباريات <small>${done.length}</small></div>
        <div class="anList">${done.length ? done.slice(0, 10).map(row).join('') : '<p class="muted small" style="margin:0">مفيش مباريات لعبت في البطولة دي.</p>'}</div>
      </div>

      <div class="stFoot">
        <a class="btn secondary" style="flex:1" href="#/analyst">🔍 فريق تاني</a>
        <a class="btn secondary" style="flex:1" href="#/leagues?l=${encodeURIComponent(code)}">🏆 البطولة</a>
      </div>`;

    $('#anFav', el).onclick = (ev) => {
      let on = false;
      try {
        on = ACC.toggleFav('k', { id: tid, name: team.name, crest: team.crest || crestOf(tid, 40), league: code });
      } catch (e) { toast('المفضلة محتاجة تسجيل دخول؟'); return; }
      ev.currentTarget.classList.toggle('on', on);
      ev.currentTarget.textContent = on ? '★' : '☆';
      toast(on ? 'اتضاف لمفضلتك ✓' : 'اتشال من المفضلة');
    };
  }

  screen('analyst', {
    title: 'تحليل المباريات', tab: 'more', back: true,
    async render(q, el) {
      if (q.team && !q.id) return renderTeamView(q, el);
      if (!q.id && !q.l) return renderHomeView(el);
      return renderMatchView(q, el);
    }
  });

  /* ---------- صفحة تحليل مباراة واحدة ---------- */
  async function renderMatchView(q, el) {
      const l = LN[q.l] ? q.l : 'PL';
      const D = await leagueData(l);
      const matches = (D && D.matches) || [];
      const pick = () => {
        const now = Date.now();
        return matches.filter(x => Date.parse(x.date) >= now - 3 * 3600e3)
          .sort((a, b) => Date.parse(a.date) - Date.parse(b.date))[0]
          || matches.slice().sort((a, b) => Date.parse(b.date) - Date.parse(a.date))[0] || null;
      };
      const m = (q.id ? matches.find(x => String(x.id) === String(q.id)) : null) || (q.id ? null : pick());
      if (!m) {
        el.innerHTML = emptyBox('مفيش مباراة متاحة في البطولة دي.',
          '<br><br><a class="btn secondary" href="#/leagues?l=' + l + '">رجوع للبطولة</a>');
        return;
      }

      let info = null;
      if (typeof liveMatch === 'function' && typeof LIVE_COMPS !== 'undefined' && LIVE_COMPS[l]) {
        try { info = await liveMatch(l, m.id); } catch (e) { }
      }
      const g = info && info.game;
      const members = {};
      if (g) (g.members || []).forEach(x => { members[x.id] = x; });
      const nameOf = id => (members[id] && (members[id].shortName || members[id].name)) || '';

      /* أرقام المباراة الحية (لو لعبت) */
      const stats = (info && info.stats) || [];
      const HC = g && g.homeCompetitor && g.homeCompetitor.id, AC = g && g.awayCompetitor && g.awayCompetitor.id;
      const pickStat = (compId, needle) => {
        const row = stats.find(s => String(s.competitorId) === String(compId) && String(s.name || '').toLowerCase().includes(needle));
        if (!row) return null;
        const v = statNum(row.value);
        return v == null ? null : v;
      };
      const live = {
        home: { poss: pickStat(HC, 'possession'), xg: pickStat(HC, 'expected goals'), shots: pickStat(HC, 'total shots') },
        away: { poss: pickStat(AC, 'possession'), xg: pickStat(AC, 'expected goals'), shots: pickStat(AC, 'total shots') }
      };

      /* غيابات */
      const missingOf = (comp) => ((comp && comp.lineups && comp.lineups.members) || [])
        .filter(x => x.status === 3).map(x => nameOf(x.id)).filter(Boolean);
      const absH = missingOf(g && g.homeCompetitor), absA = missingOf(g && g.awayCompetitor);

      /* أفضل لاعبين */
      const tp = g && g.topPerformers && g.topPerformers.categories;
      const topNames = { home: '', away: '' };
      if (Array.isArray(tp)) {
        tp.forEach(cat => {
          if (!topNames.home && cat.homePlayer && cat.homePlayer.name) topNames.home = cat.homePlayer.name;
          if (!topNames.away && cat.awayPlayer && cat.awayPlayer.name) topNames.away = cat.awayPlayer.name;
        });
      }

      const h2h = finOf(D).filter(x =>
        (String(x.home.id) === String(m.home.id) && String(x.away.id) === String(m.away.id)) ||
        (String(x.home.id) === String(m.away.id) && String(x.away.id) === String(m.home.id))
      ).sort((a, b) => Date.parse(b.date) - Date.parse(a.date));

      const ctx = {
        D, m,
        T: metrics(D, m.home.id), U: metrics(D, m.away.id),
        formA: formOf(D, m.home.id), formB: formOf(D, m.away.id),
        h2h, absH, absA, live, topNames,
        pred: (typeof predictMatch === 'function' && m.status !== 'FINISHED') ? predictMatch(D, m.home.id, m.away.id) : null
      };

      const meta = {
        comp: (D.nameAr || LN[l] || l),
        score: (m.hg != null && m.ag != null) ? (m.home.name + ' ' + m.hg + ' - ' + m.ag + ' ' + m.away.name) : (m.home.name + ' × ' + m.away.name),
        date: new Date(m.date).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' }),
        accent: getComputedStyle(document.documentElement).getPropertyValue('--green').trim() || '#3dff7a',
        crestHome: m.home.crest, crestAway: m.away.crest,
        fileName: 'snaces-' + String(m.id) + '.webm'
      };

      el.innerHTML = `
        <div class="anCrumb">
          <a href="#/analyst">كل الفرق</a> ‹
          <a href="#/analyst?team=${encodeURIComponent(m.home.id)}&l=${encodeURIComponent(l)}">${esc(m.home.name)}</a> ‹
          <span>${esc(m.away.name)}</span>
        </div>
        <div class="stHero">
          <div class="stHeroTop">
            <span class="stBadge">🤖 محلل الأداء</span>
            <span class="mSt ${m.status === 'FINISHED' ? 'done' : m.status === 'IN_PLAY' ? 'live' : 'soon'}">
              ${m.status === 'FINISHED' ? 'انتهت' : m.status === 'IN_PLAY' ? 'مباشر' : 'لم تبدأ'}</span>
          </div>
          <div class="stTeams">
            <div class="stTeam">${m.home.crest ? '<img class="stCrest" src="' + esc(m.home.crest) + '" alt="" referrerpolicy="no-referrer">' : '<span class="stCrest ph">⚽</span>'}<b>${esc(m.home.name)}</b></div>
            <div class="stScore">${m.hg != null && m.ag != null ? m.hg + '<i>-</i>' + m.ag : 'VS'}</div>
            <div class="stTeam">${m.away.crest ? '<img class="stCrest" src="' + esc(m.away.crest) + '" alt="" referrerpolicy="no-referrer">' : '<span class="stCrest ph">⚽</span>'}<b>${esc(m.away.name)}</b></div>
          </div>
          <div class="stTools">
            <button class="btn primary" type="button" id="aiRun">🤖 حلّل المباراة</button>
            <button class="btn secondary" type="button" id="aiVideo">🎬 فيديو تيك توك</button>
          </div>
          <div class="row" style="justify-content:space-between;align-items:center;margin-top:10px;font-size:12px">
            <span class="muted">المحرك: <b id="aiEngine">محلي</b></span>
            <span class="clSeg">
              <button type="button" class="clSegBtn on" data-engine="local">محلي</button>
              <button type="button" class="clSegBtn" data-engine="ai">AI</button>
            </span>
          </div>
        </div>
        <div id="aiBody"></div>
        <p class="muted tiny" style="text-align:center;margin:8px 0 0">التحليل مبني على أرقام البطولة والمصدر الرسمي. التوقع إحصائي تقديري — مش ضمان.</p>
      `;

      const body = $('#aiBody', el);
      const engineLabel = $('#aiEngine', el);
      let engine = 'local';
      let report = null;

      el.querySelectorAll('[data-engine]').forEach(b => {
        b.onclick = () => {
          engine = b.dataset.engine;
          el.querySelectorAll('[data-engine]').forEach(x => x.classList.toggle('on', x === b));
          engineLabel.textContent = engine === 'ai' ? 'ذكاء اصطناعي' : 'محلي';
          if (engine === 'ai') toast('هيتم استخدام AI — لو المفتاح مش متظبط هيشتغل المحرك المحلي');
        };
      });

      const runAi = async () => {
        const res = await fetch('/api/analyst', {
          method: 'POST', headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ brief: briefOf(ctx) })
        });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data || !data.ok) {
          const err = data && data.error;
          if (err === 'ai-not-configured') toast('AI محتاج مفتاح على السيرفر — هنستخدم المحرك المحلي');
          else toast('AI مش متاح دلوقتي — المحرك المحلي شغال');
          return null;
        }
        return data.data;
      };

      const paint = (rep, note) => {
        report = rep;
        const S = rep.strengths || {}, Wk = rep.weaknesses || {}, PS = rep.playStyle || {};
        const li = arr => (arr && arr.length ? arr.map(x => '<li>' + esc(x) + '</li>').join('') : '<li class="muted">مفيش أرقام كفاية</li>');
        body.innerHTML = `
          ${note ? '<p class="muted tiny" style="margin:0 0 8px">' + esc(note) + '</p>' : ''}
          <div class="stCard"><div class="stHead">🎯 الخلاصة <small>${rep.engine === 'ai' ? 'AI' : 'محرك محلي'}</small></div>
            <p class="anHeadline">${esc(rep.headline || '')}</p></div>

          <div class="stCard"><div class="stHead">🧠 خطة اللعب</div>
            <p class="anP">${esc(PS.home || '')}</p>
            <p class="anP">${esc(PS.away || '')}</p></div>

          <div class="stCard"><div class="stHead">💪 نقاط القوة</div>
            <div class="two anTwo">
              <div><b class="anT">${esc(m.home.name)}</b><ul class="anUl">${li(S.home)}</ul></div>
              <div><b class="anT">${esc(m.away.name)}</b><ul class="anUl">${li(S.away)}</ul></div>
            </div></div>

          <div class="stCard"><div class="stHead">⚠️ نقاط الضعف</div>
            <div class="two anTwo">
              <div><b class="anT">${esc(m.home.name)}</b><ul class="anUl">${li(Wk.home)}</ul></div>
              <div><b class="anT">${esc(m.away.name)}</b><ul class="anUl">${li(Wk.away)}</ul></div>
            </div></div>

          <div class="stCard"><div class="stHead">⚔️ مفاتيح المباراة</div><ul class="anUl">${li(rep.keyBattles)}</ul></div>

          <div class="stCard"><div class="stHead">🗺️ الخطة المقترحة</div><ul class="anUl">${li(rep.plan)}</ul></div>

          <div class="stCard"><div class="stHead">👀 راقب في الماتش</div><ul class="anUl">${li(rep.watch)}</ul></div>

          ${(rep.scenarios || []).length ? '<div class="stCard"><div class="stHead">📊 السيناريوهات</div>' +
            rep.scenarios.map(s => '<div class="row" style="justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--line)"><span>' + esc(s.label) + '</span><b>' + esc(String(s.prob)) + '</b></div>').join('') + '</div>' : ''}

          <div class="stCard"><div class="stHead">🎬 سكربت تيك توك <small>${(rep.tiktok && rep.tiktok.scenes ? rep.tiktok.scenes.length : 0)} مشهد</small></div>
            ${(rep.tiktok && rep.tiktok.scenes || []).map((s2, i) => '<div class="anScene"><span class="anSceneNo">' + (i + 1) + '</span><div><b>' + esc(s2.title || '') + '</b><p>' + esc(s2.line || '') + '</p>' + (s2.big ? '<span class="anBig">' + esc(s2.big) + '</span>' : '') + '</div></div>').join('')}
            <div class="stFoot" style="margin-top:10px">
              <button class="btn secondary" type="button" id="aiCopy" style="flex:1">📋 انسخ الكابشن والهاشتاجات</button>
            </div>
          </div>
        `;
        const cp = $('#aiCopy', body);
        if (cp) cp.onclick = () => {
          const tt = rep.tiktok || {};
          const txt = (tt.caption || rep.headline || '') + '\n' + (tt.hashtags || []).join(' ');
          navigator.clipboard.writeText(txt).then(() => toast('الكابشن اتنسخ ✓')).catch(() => toast('النسخ مش متاح'));
        };
        window.__anReport = rep;
        window.__anMeta = meta;
      };

      $('#aiRun', el).onclick = async (ev) => {
        const btn = ev.currentTarget;
        btn.disabled = true; btn.textContent = '⏳ بيحلل…';
        try {
          let rep = null;
          if (engine === 'ai') rep = await runAi();
          if (!rep) rep = localReport(ctx);
          paint(rep, engine === 'ai' && rep.engine !== 'ai' ? 'المحرك المحلي اشتغل بدل الـAI.' : '');
          $('#aiVideo', el).disabled = false;
        } finally {
          btn.disabled = false; btn.textContent = '🤖 حلّل المباراة';
        }
      };

      /* ---------- فيديو تيك توك ---------- */
      $('#aiVideo', el).onclick = async (ev) => {
        const btn = ev.currentTarget;
        if (!report) { toast('اعمل التحليل الأول'); return; }
        const scenes = (report.tiktok && report.tiktok.scenes) || [];
        if (!scenes.length) { toast('مفيش مشاهد في السكربت'); return; }
        if (!window.MediaRecorder) { toast('المتصفح مش بيدعم تسجيل الفيديو'); return; }

        const W = 1080, H = 1920;
        const cv = document.createElement('canvas');
        cv.width = W; cv.height = H;
        const c = cv.getContext('2d');
        const imgs = { home: await loadImg(meta.crestHome), away: await loadImg(meta.crestAway) };

        /* MP4 (H.264) أولاً — ده اللي تيك توك بيقبله على طول، وWebM خطة بديلة */
        const mp4 = ['video/mp4;codecs=avc1.42E01E', 'video/mp4;codecs=avc1', 'video/mp4']
          .find(x => MediaRecorder.isTypeSupported(x));
        const mime = mp4 || ['video/webm;codecs=vp8', 'video/webm;codecs=vp9', 'video/webm']
          .find(x => MediaRecorder.isTypeSupported(x)) || 'video/webm';
        const ext = mp4 ? 'mp4' : 'webm';
        const stream = cv.captureStream(30);
        let rec;
        try { rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 4500000 }); }
        catch (e) { toast('التسجيل غير مدعوم على الجهاز ده'); return; }

        const chunks = [];
        rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
        const stopped = new Promise(r => { rec.onstop = r; });

        const bar = document.createElement('div');
        bar.className = 'anProg';
        bar.innerHTML = '<i></i>';
        btn.parentNode.parentNode.appendChild(bar);
        const fill = bar.firstChild;

        btn.disabled = true; btn.textContent = '🎥 بيسجّل…';
        drawFrame(c, W, H, scenes[0], 0, meta.accent, meta, imgs, 0, scenes.length);
        rec.start(200);
        const t0 = performance.now();
        const total = scenes.length * SCENE_SEC;

        await new Promise(res => {
          const step = () => {
            const t = (performance.now() - t0) / 1000;
            const idx = Math.min(scenes.length - 1, Math.floor(t / SCENE_SEC));
            const local = t - idx * SCENE_SEC;
            drawFrame(c, W, H, scenes[idx], Math.min(1, local / 0.45), meta.accent, meta, imgs, idx, scenes.length);
            fill.style.width = Math.min(100, (t / total) * 100) + '%';
            if (t >= total) return res();
            requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        });

        rec.stop();
        await stopped;
        const blob = new Blob(chunks, { type: mime });
        window.__anBlob = blob;
        const url = URL.createObjectURL(blob);
        bar.remove();
        btn.disabled = false; btn.textContent = '🎬 فيديو تيك توك';

        const box = document.createElement('div');
        box.className = 'stCard';
        box.innerHTML = '<div class="stHead">✅ الفيديو جاهز <small>' + (blob.size / 1048576).toFixed(1) + ' ميجا • ' + Math.round(total) + ' ثانية • 1080×1920</small></div>' +
          '<video class="anVid" controls playsinline preload="metadata" src="' + url + '"></video>' +
          '<div class="stFoot" style="margin-top:10px">' +
          '<a class="btn primary" style="flex:1" download="' + esc('snaces-' + m.id + '.' + ext) + '" href="' + url + '">⬇️ حمّل الفيديو</a>' +
          '<button class="btn secondary" type="button" id="anAgain" style="flex:1">🔄 من الأول</button></div>' +
          '<p class="muted tiny" style="margin:8px 0 0">الفيديو صامت (من غير صوت) — نزّله على تيك توك وضيف الموسيقى الرايجة من التطبيق.</p>';
        body.appendChild(box);
        box.scrollIntoView({ behavior: 'smooth', block: 'center' });
        toast('الفيديو اتعمل ✓');
      };

      $('#aiVideo', el).disabled = true;
      toast('اضغط «حلّل المباراة» الأول');
  }
})();
