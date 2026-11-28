'use strict';
/* ============ استوديو التحليل — عرض تلفزيوني للمحللين ============
   شاشة مستقلة: #/studio?l=PL&id=<matchId>
   بتجمع كل اللي المحلل محتاجه على الشاشة: التشكيل على الملعب،
   مقارنة الأرقام، المواجهات، الفورمة، نقاط كلام جاهزة، ووضع تلفزيون.
   كل رقم معروض جاي من البيانات — مفيش أي اختراع.
*/
(function () {
  /* ---------- أدوات صغيرة ---------- */
  const nmOf = (byId, id) => (byId[id] && (byId[id].shortName || byId[id].name)) || '';
  const lastName = s => String(s || '').trim().split(/\s+/).slice(-1)[0];
  const F_LABEL = { W: 'فوز', D: 'تعادل', L: 'خسارة' };

  function formationOf(comp) {
    const lu = comp && comp.lineups;
    if (!lu) return '';
    const f = lu.formation;
    return typeof f === 'string' ? f : (f && (f.name || f.shortName)) || '';
  }

  /* ملعب كبير بنسبة التلفزيون — نفس إحداثيات المصدر (fieldLine/fieldSide) */
  function pitchHtml(homeComp, awayComp, byId) {
    const starters = comp => ((comp && comp.lineups && comp.lineups.members) || []).filter(x => x.status === 1);

    const player = (lm, side) => {
      const y = lm.yardFormation || {};
      const line = Number(y.fieldLine), s = Number(y.fieldSide);
      if (!Number.isFinite(line) || !Number.isFinite(s)) return '';
      const top = side === 'home' ? (96 - line * 0.42) : (4 + line * 0.42);
      const left = side === 'home' ? (6 + s * 0.88) : (94 - s * 0.88);
      const a = byId[lm.id] && byId[lm.id].athleteId;
      const shirt = byId[lm.id] && byId[lm.id].jerseyNumber;
      const label = lastName(nmOf(byId, lm.id));
      return '<div class="xiP ' + side + '" style="top:' + top.toFixed(1) + '%;left:' + left.toFixed(1) + '%">' +
        (a ? '<img src="https://imagecache.365scores.com/image/upload/f_png,w_80,h_80,c_limit,q_auto:eco/v1/Athletes/' + a + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.visibility=\'hidden\'">' : '<img alt="">') +
        '<span class="xiNum">' + esc(String(shirt || '')) + '</span>' +
        '<b>' + esc(label) + '</b>' +
      '</div>';
    };

    const h = starters(homeComp).map(x => player(x, 'home')).join('');
    const a2 = starters(awayComp).map(x => player(x, 'away')).join('');
    if (!h && !a2) return '';
    return '<div class="stPitch"><div class="xiMid"></div><div class="xiCircle"></div>' +
      '<div class="xiBox top"></div><div class="xiBox bot"></div>' + h + a2 + '</div>';
  }

  /* أول 11 + البدلاء كأسماء مختصرة (للمحلل: يقرأ التشكيلة بسرعة) */
  function lineList(comp, byId) {
    const lu = comp && comp.lineups;
    if (!lu || !(lu.members || []).length) return '';
    const rows = (arr) => arr.map(lm => {
      const pos = (lm.formation && (lm.formation.shortName || lm.formation.name)) || (lm.position && lm.position.name) || '';
      const num = (byId[lm.id] && byId[lm.id].jerseyNumber) || '';
      return '<div class="stPl"><b>' + esc(String(num)) + '</b><span>' + esc(nmOf(byId, lm.id)) + '</span><small>' + esc(posAr(pos)) + '</small></div>';
    }).join('');
    const st = (lu.members || []).filter(x => x.status === 1);
    const bn = (lu.members || []).filter(x => x.status === 2);
    const miss = (lu.members || []).filter(x => x.status === 3);
    return rows(st) +
      (bn.length ? '<div class="stSubTitle">البدلاء</div>' + rows(bn) : '') +
      (miss.length ? '<div class="stSubTitle">غيابات</div>' + miss.map(lm =>
        '<div class="stPl"><b>✖</b><span>' + esc(nmOf(byId, lm.id)) + '</span><small>' +
        esc(((lm.suspension && lm.suspension.name) || (lm.injury && lm.injury.name) || '')) + '</small></div>').join('') : '');
  }

  /* سجل الفريق: انتصارات/تعادلات/خسائر + أهداف/مباراة + شباك نظيفة */
  function record(D, tid) {
    const fin = finOf(D);
    const mine = fin.filter(x => String(x.home.id) === String(tid) || String(x.away.id) === String(tid));
    let w = 0, d = 0, l = 0, gf = 0, ga = 0, cs = 0, fs = 0;
    mine.forEach(x => {
      const home = String(x.home.id) === String(tid);
      const f = home ? x.hg : x.ag, a = home ? x.ag : x.hg;
      gf += f; ga += a;
      if (f > a) w++; else if (f === a) d++; else l++;
      if (a === 0) cs++;
      if (f === 0) fs++;
    });
    const n = mine.length;
    return { n, w, d, l, gf, ga, cs, fs, gpm: n ? gf / n : 0, cpm: n ? ga / n : 0 };
  }

  function homeAway(D, tid) {
    const fin = finOf(D);
    const side = (isHome) => {
      const list = fin.filter(x => String(isHome ? x.home.id : x.away.id) === String(tid));
      let w = 0, d = 0, l = 0;
      list.forEach(x => {
        const f = isHome ? x.hg : x.ag, a = isHome ? x.ag : x.hg;
        if (f > a) w++; else if (f === a) d++; else l++;
      });
      return { n: list.length, w, d, l };
    };
    return { home: side(true), away: side(false) };
  }

  screen('studio', {
    title: 'استوديو التحليل', tab: 'leagues', back: true,
    async render(q, el) {
      const l = LN[q.l] ? q.l : 'PL';
      const D = await leagueData(l);
      const list = (D && D.matches) || [];
      /* بدون id: بنفتح أقرب مباراة جاية، وإلا آخر مباراة لعبت */
      const pickFallback = () => {
        const now = Date.now();
        const upcoming = list.filter(x => Date.parse(x.date) >= now - 3 * 3600e3)
          .sort((a, b) => Date.parse(a.date) - Date.parse(b.date))[0];
        if (upcoming) return upcoming;
        return list.slice().sort((a, b) => Date.parse(b.date) - Date.parse(a.date))[0] || null;
      };
      const m = (q.id ? list.find(x => String(x.id) === String(q.id)) : null) || (q.id ? null : pickFallback());
      if (!m) {
        el.innerHTML = emptyBox('المباراة مش موجودة في بيانات البطولة.',
          '<br><br><a class="btn secondary" href="#/leagues?l=' + l + '">رجوع للبطولة</a>');
        return;
      }

      /* تفاصيل حيّة (تشكيلات/إحصائيات/أبرز لاعبين) */
      let info = null;
      if (typeof liveMatch === 'function' && typeof LIVE_COMPS !== 'undefined' && LIVE_COMPS[l]) {
        try { info = await liveMatch(l, m.id); } catch (e) { info = null; }
      }
      const g = info && info.game;
      const homeComp = g && g.homeCompetitor, awayComp = g && g.awayCompetitor;
      const byId = {};
      if (g) (g.members || []).forEach(x => { byId[x.id] = x; });

      const done = typeof liveStatusDone === 'function' ? liveStatusDone(m.status) : m.status === 'FINISHED';
      const liveNow = m.status === 'IN_PLAY';
      const statusTxt = typeof liveStatusLabel === 'function' ? liveStatusLabel(m.status) : (done ? 'انتهت' : liveNow ? 'مباشر' : 'لم تبدأ');

      const A = (D.standings || []).find(r => String(r.team.id) === String(m.home.id));
      const B = (D.standings || []).find(r => String(r.team.id) === String(m.away.id));
      const recA = record(D, m.home.id), recB = record(D, m.away.id);
      const haA = homeAway(D, m.home.id), haB = homeAway(D, m.away.id);

      /* مواجهات مباشرة */
      const h2h = ((D.matches || []).filter(isFin)).filter(x =>
        (String(x.home.id) === String(m.home.id) && String(x.away.id) === String(m.away.id)) ||
        (String(x.home.id) === String(m.away.id) && String(x.away.id) === String(m.home.id))
      ).sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
      let hw = 0, d2 = 0, aw = 0;
      h2h.forEach(x => {
        const homeIsA = String(x.home.id) === String(m.home.id);
        const f = homeIsA ? x.hg : x.ag, a = homeIsA ? x.ag : x.hg;
        if (f > a) hw++; else if (f === a) d2++; else aw++;
      });

      /* إحصائيات المباراة */
      const stats = (info && info.stats) || [];
      const HC = g && g.homeCompetitor && g.homeCompetitor.id, AC = g && g.awayCompetitor && g.awayCompetitor.id;
      const H = {}, AW = {};
      stats.forEach(s => {
        if (String(s.competitorId) === String(HC)) H[s.name] = s;
        else if (String(s.competitorId) === String(AC)) AW[s.name] = s;
      });
      const statNames = [...new Set(stats.map(s => s.name))];
      const majors = statNames.filter(n => (H[n] && H[n].isMajor) || (AW[n] && AW[n].isMajor)).slice(0, 10);
      const pickStat = ['possession', 'total shots', 'shots on target', 'expected goals', 'big chances created', 'corners'];
      const tvStats = (majors.length ? majors : pickStat.filter(n => H[n] || AW[n]));

      const statRow = n => {
        const h = H[n], a = AW[n];
        const hv = h ? h.value : '—', av = a ? a.value : '—';
        const hn = statNum(hv), an = statNum(av);
        let bars = '';
        if (hn != null && an != null && (hn + an) > 0) {
          const hp = Math.round(hn / (hn + an) * 100);
          bars = '<div class="stBar"><i style="width:' + hp + '%"></i><span style="width:' + (100 - hp) + '%"></span></div>';
        }
        return '<div class="stStat"><b>' + esc(hv) + '</b>' +
          '<div class="stStatMid"><span>' + esc(statAr(n)) + '</span>' + bars + '</div>' +
          '<b>' + esc(av) + '</b></div>';
      };

      /* نقاط للمحلل — كلها مشتقة من الأرقام */
      const pts = [];
      const rank = (row) => (row ? row.pos + ' بـ ' + row.pts + ' نقطة' : null);
      if (A && B) {
        const gap = Math.abs((A.pts || 0) - (B.pts || 0));
        pts.push('🏆 الترتيب: ' + m.home.name + ' ' + rank(A) + ' مقابل ' + m.away.name + ' ' + rank(B) +
          (gap ? ' — الفرق ' + gap + ' نقطة' : ' — متساويان في النقاط'));
      } else if (A || B) {
        const only = A ? { t: m.home.name, r: A } : { t: m.away.name, r: B };
        pts.push('🏆 ' + only.t + ' في المركز ' + only.r.pos + ' بـ ' + only.r.pts + ' نقطة');
      }
      const formA = formOf(D, m.home.id), formB = formOf(D, m.away.id);
      const formTxt = (nm, arr) => arr.length
        ? nm + ': ' + arr.map(c => F_LABEL[c]).join(' — ') + ' (' + arr.filter(c => c === 'W').length + ' انتصارات)'
        : '';
      if (formA.length) pts.push('📈 آخر 5: ' + formTxt(m.home.name, formA));
      if (formB.length) pts.push('📈 آخر 5: ' + formTxt(m.away.name, formB));
      if (recA.n >= 3 && recB.n >= 3) {
        pts.push('⚽ معدل الأهداف: ' + m.home.name + ' ' + recA.gpm.toFixed(2) + ' هدف/مباراة، ' +
          m.away.name + ' ' + recB.gpm.toFixed(2) + ' — واستقبال ' + recA.cpm.toFixed(2) + ' مقابل ' + recB.cpm.toFixed(2));
      }
      if (recA.cs || recB.cs) pts.push('🧱 شباك نظيفة: ' + m.home.name + ' ' + recA.cs + ' مرة، ' + m.away.name + ' ' + recB.cs + ' مرة');
      if (recA.fs || recB.fs) {
        const arr = [];
        if (recA.fs) arr.push(m.home.name + ' فشل في التسجيل ' + recA.fs + ' مرة');
        if (recB.fs) arr.push(m.away.name + ' فشل في التسجيل ' + recB.fs + ' مرة');
        pts.push('🚫 ' + arr.join(' و'));
      }
      if (haA.home.n) pts.push('🏟️ على أرضه: ' + m.home.name + ' ' + haA.home.w + ' فوز، ' + haA.home.d + ' تعادل، ' + haA.home.l + ' خسارة');
      if (haB.away.n) pts.push('✈️ خارج أرضه: ' + m.away.name + ' ' + haB.away.w + ' فوز، ' + haB.away.d + ' تعادل، ' + haB.away.l + ' خسارة');
      if (h2h.length) {
        pts.push('🔁 ' + h2h.length + ' مواجهة سابقة: ' + m.home.name + ' ' + hw + ' فوز، ' + d2 + ' تعادل، ' + m.away.name + ' ' + aw + ' فوز');
        const last = h2h[0];
        pts.push('📌 آخر لقاء: ' + last.home.name + ' ' + last.hg + ' - ' + last.ag + ' ' + last.away.name +
          ' (' + new Date(last.date).toLocaleDateString('ar-EG', { month: 'long', year: 'numeric' }) + ')');
      }
      if (H['expected goals'] || AW['expected goals']) {
        pts.push('📊 xG في المباراة: ' + ((H['expected goals'] || {}).value || '—') + ' مقابل ' + ((AW['expected goals'] || {}).value || '—'));
      }
      if (H['possession'] || AW['possession']) {
        pts.push('🎯 الاستحواذ: ' + ((H['possession'] || {}).value || '—') + ' مقابل ' + ((AW['possession'] || {}).value || '—'));
      }
      /* غيابات */
      const missing = (comp) => (((comp && comp.lineups && comp.lineups.members) || []).filter(x => x.status === 3));
      const missH = missing(homeComp), missA = missing(awayComp);
      if (missH.length || missA.length) {
        const txt = [];
        if (missH.length) txt.push(m.home.name + ': ' + missH.slice(0, 4).map(x => nmOf(byId, x.id)).filter(Boolean).join('، '));
        if (missA.length) txt.push(m.away.name + ': ' + missA.slice(0, 4).map(x => nmOf(byId, x.id)).filter(Boolean).join('، '));
        if (txt.length) pts.push('🚑 غيابات: ' + txt.join(' • '));
      }
      /* التوقع */
      const pred = done ? null : predictMatch(D, m.home.id, m.away.id);
      if (pred) {
        pts.push('🔮 التوقع (بواسون): فوز ' + m.home.name + ' ' + pred.w + '% • تعادل ' + pred.d + '% • فوز ' +
          m.away.name + ' ' + pred.l + '% — أرجح نتيجة ' + pred.score[0] + '-' + pred.score[1]);
      }

      /* أبرز اللاعبين */
      const tp = g && g.topPerformers;
      const tpCats = (tp && Array.isArray(tp.categories)) ? tp.categories : [];
      const catAr = { attacker: 'أفضل مهاجم', midfielder: 'أفضل وسط', defender: 'أفضل مدافع', goalkeeper: 'أفضل حارس' };
      const tpHtml = tpCats.map(c => {
        const cell = p => {
          if (!p || !p.name) return '';
          const st = (p.stats || []).filter(s => s && !/[:]/.test(String(s.name || ''))).slice(0, 3)
            .map(s => '<span class="tpStat">' + esc(statAr(s.name)) + ' <b>' + esc(s.value) + '</b></span>').join('');
          return '<div class="stPlBig">' +
            (p.athleteId ? '<img src="https://imagecache.365scores.com/image/upload/f_png,w_80,h_80,c_limit,q_auto:eco/v1/Athletes/' + p.athleteId + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.visibility=\'hidden\'">' : '') +
            '<div><b>' + esc(p.name) + '</b><small>' + esc(posAr(p.positionName)) + '</small><div class="tpStats">' + st + '</div></div></div>';
        };
        const h = cell(c.homePlayer), a = cell(c.awayPlayer);
        if (!h && !a) return '';
        return '<div class="stPair"><div class="stPairTitle">' + esc(catAr[String(c.name || '').toLowerCase()] || c.name) + '</div>' +
          '<div class="two">' + h + a + '</div></div>';
      }).join('');

      const kick = new Date(m.date).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
      const dayTxt = new Date(m.date).toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' });
      const crest = (t) => t.crest ? '<img class="stCrest" src="' + esc(t.crest) + '" alt="" referrerpolicy="no-referrer">' : '<span class="stCrest ph">⚽</span>';

      const venueRows = [];
      if (g && g.venue && g.venue.name) venueRows.push(['🏟️ الملعب', g.venue.name + (g.venue.capacity ? ' — ' + g.venue.capacity.toLocaleString('ar-EG') + ' مقعد' : '')]);
      if (g && g.venue && g.venue.attendance) venueRows.push(['🎟️ الحضور', g.venue.attendance.toLocaleString('ar-EG')]);
      if (g && g.officials && g.officials[0] && g.officials[0].name) venueRows.push(['⚖️ الحكم', g.officials[0].name]);
      if (m.md) venueRows.push(['🔢 الجولة', 'الجولة ' + m.md]);
      venueRows.push(['🏆 البطولة', LN[l] || l]);
      venueRows.push(['🗓️ الموعد', dayTxt + ' • ' + kick]);
      if (formationOf(homeComp) || formationOf(awayComp)) {
        venueRows.unshift(['📐 الخطة', formationOf(homeComp) + '  ×  ' + formationOf(awayComp)]);
      }

      el.innerHTML =
        '<div class="stHero">' +
          '<div class="stHeroTop">' +
            '<span class="stBadge">🎬 استوديو التحليل</span>' +
            '<span class="mSt ' + (done ? 'done' : liveNow ? 'live' : 'soon') + '">' + esc(statusTxt) + '</span>' +
          '</div>' +
          '<div class="stTeams">' +
            '<div class="stTeam">' + crest(m.home) + '<b>' + esc(m.home.name) + '</b>' +
              (A ? '<small>المركز ' + A.pos + ' • ' + A.pts + ' نقطة</small>' : '') + '</div>' +
            '<div class="stScore">' + (m.hg != null && m.ag != null ? m.hg + '<i>-</i>' + m.ag : 'VS') + '</div>' +
            '<div class="stTeam">' + crest(m.away) + '<b>' + esc(m.away.name) + '</b>' +
              (B ? '<small>المركز ' + B.pos + ' • ' + B.pts + ' نقطة</small>' : '') + '</div>' +
          '</div>' +
          '<div class="stTools">' +
            '<a class="btn primary" href="#/analyst?l=' + l + '&id=' + m.id + '">🤖 محلل الأداء AI</a>' +
            '<button class="btn secondary" type="button" id="stTv">📺 وضع التلفزيون</button>' +
            '<button class="btn secondary" type="button" id="stFull">⛶ ملء الشاشة</button>' +
            '<button class="btn secondary" type="button" id="stPrint">🖨️ نسخة ورقية</button>' +
          '</div>' +
        '</div>' +

        (pts.length ? '<div class="stCard"><div class="stHead">🎙️ نقاط للتحليل <small>جاهزة للمحلل</small></div>' +
          '<ol class="stPts">' + pts.map(t => '<li>' + esc(t) + '</li>').join('') + '</ol></div>' : '') +

        (pitchHtml(homeComp, awayComp, byId) ? '<div class="stCard"><div class="stHead">🏟️ التشكيلتان على الملعب' +
          (formationOf(homeComp) ? ' <small>' + esc(formationOf(homeComp)) + ' × ' + esc(formationOf(awayComp)) + '</small>' : '') + '</div>' +
          pitchHtml(homeComp, awayComp, byId) +
          '<div class="stLuGrid"><div class="stLu">' + lineList(homeComp, byId) + '</div><div class="stLu">' + lineList(awayComp, byId) + '</div></div></div>' : '') +

        (tvStats.length ? '<div class="stCard"><div class="stHead">📊 الأرقام على الشاشة</div>' +
          '<div class="stStatNames"><span>' + esc(m.home.name) + '</span><span>' + esc(m.away.name) + '</span></div>' +
          tvStats.map(statRow).join('') +
          '<p class="muted tiny" style="margin:8px 2px 0">' + (stats.length ? 'إحصائيات المباراة من المصدر الرسمي.' : 'مفيش إحصائيات منشورة للمباراة دي — الأرقام هتظهر بعد انطلاقها.') + '</p></div>' : '') +

        (tpHtml ? '<div class="stCard"><div class="stHead">⭐ أبرز اللاعبين</div>' + tpHtml + '</div>' : '') +

        '<div class="stCard"><div class="stHead">📈 الفورمة والسياق</div>' +
          '<div class="stFormRow"><span>' + esc(m.home.name) + '</span>' + formChips(formA) + '<span class="stFormTxt">' + recA.w + 'ف ' + recA.d + 'ت ' + recA.l + 'خ</span></div>' +
          '<div class="stFormRow"><span>' + esc(m.away.name) + '</span>' + formChips(formB) + '<span class="stFormTxt">' + recB.w + 'ف ' + recB.d + 'ت ' + recB.l + 'خ</span></div>' +
          (h2h.length ? '<div class="stH2h"><div class="stH2hTitle">🔁 حصيلة المواجهات (' + h2h.length + ')</div>' +
            '<div class="stH2hBars"><span style="width:' + (hw / h2h.length * 100) + '%"></span><span style="width:' + (d2 / h2h.length * 100) + '%"></span><span style="width:' + (aw / h2h.length * 100) + '%"></span></div>' +
            '<div class="stH2hLbl"><b>' + hw + '</b><i>' + d2 + '</i><b>' + aw + '</b></div>' +
            '<div class="stH2hLbl small"><span>' + esc(m.home.name) + '</span><span>تعادل</span><span>' + esc(m.away.name) + '</span></div></div>' : '') +
        '</div>' +

        (venueRows.length ? '<div class="stCard"><div class="stHead">ℹ️ بطاقة المباراة</div>' +
          venueRows.map(([k, v]) => '<div class="row"><span>' + esc(k) + '</span><span class="side"><b>' + esc(v) + '</b></span></div>').join('') + '</div>' : '') +

        '<div class="stFoot">' +
          '<a class="btn secondary" href="#/match?l=' + l + '&id=' + m.id + '" style="flex:1">📋 صفحة المباراة الكاملة</a>' +
          '<button class="btn secondary" type="button" data-share data-share-title="' + esc(m.home.name + ' × ' + m.away.name) + '" data-share-text="تحليل ' + esc(m.home.name) + ' × ' + esc(m.away.name) + ' — استوديو التحليل على SNACES FOOTBALL" style="flex:1">🔗 مشاركة</button>' +
        '</div>' +
        '<p class="muted tiny" style="text-align:center;margin:10px 0 0">كل الأرقام من بيانات البطولة والمصدر الرسمي — التوقع إحصائي تقديري وليس ضمانًا.</p>';

      /* أدوات العرض */
      const tv = $('#stTv', el), full = $('#stFull', el), pr = $('#stPrint', el);
      const setTv = on => {
        document.documentElement.setAttribute('data-tv', on ? '1' : '0');
        if (tv) tv.textContent = on ? '📱 عرض عادي' : '📺 وضع التلفزيون';
      };
      setTv(false);
      if (tv) tv.onclick = () => {
        const on = document.documentElement.getAttribute('data-tv') !== '1';
        setTv(on);
        if (on) toast('وضع التلفزيون — الأرقام اتكبّرت للعرض');
      };
      if (full) full.onclick = async () => {
        try {
          if (!document.fullscreenElement) { await document.documentElement.requestFullscreen(); setTv(true); }
          else await document.exitFullscreen();
        } catch (e) { toast('المتصفح مش سامح بملء الشاشة'); }
      };
      if (pr) pr.onclick = () => { setTv(true); setTimeout(() => window.print(), 120); };
    }
  });
})();
