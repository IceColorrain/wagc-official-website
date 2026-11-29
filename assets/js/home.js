/*
 * 首页：模块注册表 + 每个阶段、每种语言一套固定模板（模块集合相同，按语言调序）。
 * 子状态只控制个别模块的内容和显隐，不另起模板。
 */
(function () {
  var P = window.PROTO, U = window.UI, L = window.LAYOUT, T = window.TERM, H = window.SCHEDULE_HELPERS;
  var st = P.state, lang = P.lang, esc = L.esc, zhLang = lang === 'zh';
  var now = P.simNow(), today = now.slice(0, 10);
  var sp = zhLang ? '' : ' ';

  var TEMPLATES = {
    pre: {
      zh: ['hero', 'tiles', 'news', 'visit', 'notices', 'discover', 'media'],
      en: ['hero', 'tiles', 'news', 'discover', 'notices', 'media', 'visit']
    },
    during: {
      zh: ['hero', 'tiles', 'results', 'standings', 'notices', 'news', 'visit', 'media'],
      en: ['hero', 'tiles', 'results', 'standings', 'news', 'notices', 'media', 'visit']
    },
    post: {
      zh: ['hero', 'tiles', 'standings', 'news', 'archive', 'notices', 'media'],
      en: ['hero', 'tiles', 'standings', 'archive', 'news', 'media', 'notices']
    }
  };

  // ---------- 工具 ----------
  function band(cls, inner) { return '<section class="band ' + cls + '"><div class="wrap">' + inner + '</div></section>'; }

  function head(title, opts) {
    opts = opts || {};
    return '<div class="band-head"><h2>' + esc(title) + '</h2>' + (opts.note ? L.note(opts.note, opts.noteExtra) : '') +
      (opts.more ? '<a class="more" href="' + P.href(opts.more) + '">' + U.more + ' ' + L.icon('arrow', 'ico-sm') + '</a>' : '') + '</div>';
  }

  function pill(status) {
    var map = {
      live: ['live', T('stLive')], unofficial: ['unofficial', T('stUnofficial')], official: ['official', T('stOfficial')],
      upcoming: ['upcoming', zhLang ? '未开始' : 'Upcoming']
    };
    var m = map[status];
    return '<span class="pill pill-' + m[0] + '">' + (status === 'live' ? '<i class="dot"></i>' : '') + esc(m[1]) + '</span>';
  }

  function minutesBetween(a, b) { return Math.round((new Date(b + ':00+08:00') - new Date(a + ':00+08:00')) / 60000); }
  function liveSession() { return window.SCHEDULE.filter(function (s) { return H.status(s, now) === 'live'; })[0]; }
  function subLabel(n) { return zhLang ? '第 ' + n + ' 组' : T('subdivision') + ' ' + n; }
  function fed(code) { return '<span class="fed"><b>' + code + '</b><small>' + esc(P.t(window.FEDS[code])) + '</small></span>'; }
  function img(name) { return 'assets/img/' + name + '.jpg'; }

  // ---------- 模块 ----------
  var M = {};

  M.hero = function () {
    var bg, inner;
    if (st.phase === 'pre') {
      var days = Math.ceil(minutesBetween(now, '2027-09-29T00:00') / 1440);
      bg = 'hero-pre';
      inner = '<p class="eyebrow">' + esc(U.siteSub) + '</p><h1>' + esc(U.siteName) + '</h1><p class="lead">' + esc(U.venue) + '</p>' +
        '<div class="hero-row"><div class="countdown"><span class="cd-num">' + days + '</span><span class="cd-meta"><b>' + U.days + '</b><small>' + U.countdown + '</small></span></div>' +
        '<div class="hero-ctas"><a class="btn btn-primary" href="' + P.href('visit.html#ticket') + '">' + U.ticketCta + '</a>' +
        '<a class="btn btn-ghost" href="' + P.href('results.html') + '">' + U.scheduleCta + '</a></div></div>' +
        '<p class="hero-note">' + esc(U.ticketNote) + '</p>';
      return heroWrap(bg, inner, L.note('ops', '首屏图文与按钮'));
    }
    if (st.phase === 'post') {
      inner = '<p class="eyebrow">' + esc(U.siteSub) + '</p><h1>' + esc(U.recapTitle) + '</h1><p class="lead">' + esc(U.recapSub) + '</p>' +
        '<div class="hero-ctas"><a class="btn btn-primary" href="#">' + U.recapCta + '</a><a class="btn btn-ghost" href="' + P.href('results.html') + '">' + U.archive + '</a></div>';
      return heroWrap('hero-post', inner, L.note('ops', '回顾专题'));
    }
    // 赛中：首屏文字由赛程数据驱动，背景图运营可配
    var live = liveSession();
    if (live) {
      var cur = H.currentSub(live, now);
      var isWagQ = live.disc === 'WAG' && live.round === 'qualifications';
      inner = '<p class="eyebrow">' + pill('live') + ' ' + U.beijing + ' ' + now.slice(11) + '</p>' +
        '<h1>' + esc(L.roundName(live)) + '</h1><p class="lead lead-strong">' + (cur ? esc(subLabel(cur)) : '') + '</p>' +
        (isWagQ ? '<div class="progress"><div class="bar" style="width:' + st.wagDone * 10 + '%"></div></div><p class="lead">' + esc(U.remaining(st.wagDone, 10)) + '</p>' : '') +
        '<div class="hero-ctas"><a class="btn btn-primary" href="' + P.href('results.html') + '">' + T('liveScoring') + '</a>' +
        '<a class="btn btn-ghost" href="' + P.href('results.html') + '">' + U.scheduleCta + '</a></div>' +
        '<p class="hero-note">' + esc(U.footer.broadcast) + '</p>';
      return heroWrap('hero-during', inner, L.note('data', '读取当前场次'));
    }
    var nx = H.next(now);
    var mins = minutesBetween(now, nx.date + 'T' + nx.start);
    var wait = mins >= 1440 ? '' : (zhLang ? Math.floor(mins / 60) + ' 小时 ' + (mins % 60) + ' 分钟后开始' : 'Starts in ' + Math.floor(mins / 60) + 'h ' + (mins % 60) + 'm');
    inner = '<p class="eyebrow">' + U.nextUp + ' · ' + L.fmtDate(nx.date) + ' ' + nx.start + ' ' + U.beijing + '</p>' +
      '<h1>' + esc(L.roundName(nx)) + '</h1>' +
      (st.wagDone >= 10 && st.sub === 'live' ? '<p class="lead">' + esc(U.allDoneQ) + '</p>' : '') +
      '<p class="lead lead-strong">' + esc(wait) + '</p>' +
      '<div class="hero-ctas"><a class="btn btn-primary" href="' + P.href('results.html') + '">' + U.resultsCta + '</a><a class="btn btn-ghost" href="' + P.href('visit.html#ticket') + '">' + U.ticketCta + '</a></div>';
    return heroWrap('hero-during', inner, L.note('data', '场次间隙：显示下一场'));
  };

  function heroWrap(bg, inner, note) {
    return '<section class="hero" style="background-image:url(' + img(bg) + ')"><div class="hero-shade"></div>' +
      '<div class="wrap hero-content">' + note + inner + '</div></section>';
  }

  // 首屏下方的快捷入口，随阶段切换
  M.tiles = function () {
    var sets = {
      'pre-far': [['ticket', 'ticket', 'visit.html#ticket'], ['schedule', 'calendar', 'results.html'], ['visit', 'pin', 'visit.html'], ['results', 'chart', null]],
      'pre-near': [['ticket', 'ticket', 'visit.html#ticket'], ['schedule', 'calendar', 'results.html'], ['entries', 'users', 'competition.html#entries'], ['transport', 'nav', 'visit.html#transport'], ['results', 'chart', null]],
      'during': [['live', 'play', 'results.html'], ['standings', 'chart', 'standings.html'], ['medals', 'award', 'standings.html#medals'], ['transport', 'nav', 'visit.html#transport'], ['ticket', 'ticket', 'visit.html#ticket']],
      'post': [['archive', 'chart', 'results.html'], ['medals', 'award', 'standings.html#medals'], ['book', 'file', '#'], ['recap', 'camera', '#']]
    };
    var key = st.phase === 'pre' ? 'pre-' + st.sub : st.phase;
    var list = sets[key].slice();
    if (!zhLang && st.phase === 'pre') list.splice(1, 0, list.shift()); // 英文站：赛程在前，购票第二
    var items = list.map(function (t) {
      var disabled = !t[2];
      return '<a class="tile' + (disabled ? ' is-disabled' : '') + '"' + (disabled ? '' : ' href="' + P.href(t[2]) + '"') + '>' + L.icon(t[1]) +
        '<span><strong>' + esc(U.tiles[t[0]]) + '</strong><small>' + esc(U.tileSub[t[0]]) + '</small></span></a>';
    }).join('');
    return '<div class="tiles-wrap"><div class="wrap"><div class="tiles tiles-' + list.length + '">' + items + '</div>' + L.note('fixed', '快捷入口随阶段切换') + '</div></div>';
  };

  // 赛中：今日赛程 + 实时榜 / 最新结果
  M.results = function () {
    var list = H.sessionsOn(today);
    var changed = window.NOTICES.filter(function (n) { return n.id === 'n8' && n.date <= today; })[0];
    var rows = list.map(function (s) {
      var stt = H.status(s, now);
      var range = s.subs ? (zhLang ? '第 ' + s.subs[0][0] + '–' + s.subs[s.subs.length - 1][0] + ' 组' : T('subdivision') + 's ' + s.subs[0][0] + '–' + s.subs[s.subs.length - 1][0]) : '';
      var evs = s.events ? s.events.map(function (e) { var p = e.split('-'); return T(p[1]); }).join(' · ') : '';
      var chg = (changed && s.id === 'q-wag-2') ? '<a class="changed" href="' + P.href('notices.html#n8') + '">' + (zhLang ? '赛程已调整' : 'Schedule changed') + '</a>' : '';
      return '<li class="tl-item tl-' + stt + '"><div class="tl-time"><strong>' + s.start + '</strong><small>UTC ' + H.toUTC(s.date, s.start) + '</small></div>' +
        '<div class="tl-body"><strong>' + esc(L.roundName(s)) + (s.medal ? ' <span class="medal-mark">●</span>' : '') + '</strong><small>' + esc(range || evs) + '</small>' + chg + '</div>' + pill(stt) + '</li>';
    }).join('');
    var left = '<div class="res-today"><h3>' + U.today + ' <span>' + L.fmtDate(today) + '</span></h3><ul class="timeline">' + rows + '</ul>' +
      '<p class="small dim">● ' + esc(T('medalEvent')) + ' · ' + U.beijing + '</p></div>';

    var right, RS = window.RESULTS;
    var qW = RS.qual('WAG');
    // 最近一项已出结果的决赛（场次间隙时展示）
    var latest = null;
    RS.EVENTS.forEach(function (e) { var f = RS.final(e[0], e[1]); if (f.status === 'unofficial' || f.status === 'official') latest = { G: e[0], ev: e[1], f: f }; });
    if (st.sub === 'gap' && latest) {
      var evName = latest.ev === 'TF' ? T('teamFinal') : (latest.ev === 'AA' ? T('aaFinal') : T(latest.ev) + sp + T('apparatusFinals'));
      var fk = latest.ev === 'TF' || latest.ev === 'AA' ? latest.ev : latest.ev;
      right = '<div class="res-card"><div class="rc-head"><div><small>' + U.latestResult + '</small><h3>' + esc(T(latest.G) + sp + evName) + '</h3></div>' + pill(latest.f.status) + '</div>' +
        '<div class="podium">' + latest.f.rows.slice(0, 3).map(function (r, i) {
          return '<div class="pod pod-' + (i + 1) + '"><span class="medal m' + (i + 1) + '">' + (i + 1) + '</span><strong>' + (r.g ? esc(r.g.name) : esc(P.t(window.FEDS[r.nf]))) + '</strong>' + fed(r.nf) + '<em>' + r.total.toFixed(3) + '</em></div>';
        }).join('') + '</div><p class="small muted">' + esc(U.dataSource) + '</p>' +
        '<a class="btn btn-dark btn-block" href="' + P.href('results.html') + '#final/' + latest.G + '/' + fk + '">' + U.resultsCta + '</a></div>';
    } else {
      var allDone = qW.complete;
      var base = P.href('standings.html') + '#qual/WAG/';
      var tabs = ['AA', 'VT', 'UB', 'BB', 'FX'].map(function (k) { return '<a href="' + base + k + '" class="' + (k === 'AA' ? 'on' : '') + '">' + esc(T(k)) + '</a>'; }).join('') +
        '<a href="' + base + 'OLY">' + esc(U.olyTitle) + '</a>';
      var board = qW.aa.slice(0, 8);
      var trs = board.length ? board.map(function (r) {
        var tag = r.mark === 'X'
          ? '<span class="qtag qtag-x" title="' + esc(U.excludedHint) + '">' + esc(T('max2')) + '</span>'
          : (r.mark === 'Q' ? (allDone ? '<span class="qtag qtag-q">Q</span>' : '<span class="qtag qtag-p">' + esc(T('qProjected')) + ' Q</span>') : '');
        var adj = Object.keys(r.scores).some(function (a) { return r.scores[a].adjusted; });
        return '<tr class="' + (r.mark === 'X' ? 'is-excluded' : '') + '"><td class="num">' + r.rank + '</td><td><a class="g-link" href="' + P.href('results.html') + '#athlete/' + r.g.id + '">' + esc(r.g.name) + '</a></td><td>' + fed(r.nf) + '</td>' +
          '<td class="num"><b>' + r.total.toFixed(3) + '</b>' + (adj ? ' <span class="adj" title="' + esc(T('stAdjusted')) + '">' + (zhLang ? '已调整' : 'adj.') + '</span>' : '') + '</td><td>' + tag + '</td></tr>';
      }).join('') : '<tr><td colspan="5" class="muted">' + esc(zhLang ? '首个分组结束后显示排名' : 'Rankings appear after the first subdivision') + '</td></tr>';
      right = '<div class="res-card"><div class="rc-head"><div><small>' + esc(T('WAG') + sp + T('qualifications')) + '</small><h3>' + esc(T('AA')) + '</h3></div>' + pill(qW.status === 'inprogress' ? 'live' : qW.status) + '</div>' +
        '<div class="line-tabs">' + tabs + '</div>' +
        '<p class="small muted">' + esc(allDone ? U.allDoneQ : U.remaining(qW.done, qW.total)) + '</p>' +
        '<table class="board"><thead><tr><th class="num">#</th><th>' + (zhLang ? '运动员' : 'Gymnast') + '</th><th>' + T('NF') + '</th><th class="num">' + T('total') + '</th><th>' + (zhLang ? '全能决赛' : 'AA Final') + '</th></tr></thead><tbody>' + trs + '</tbody></table>' +
        '<p class="small muted">' + esc(allDone ? U.dataSource : U.projectedHint + ' · ' + U.dataSource) + '</p>' +
        '<a class="btn btn-dark btn-block" href="' + base + 'AA">' + U.resultsCta + '</a></div>';
    }
    return band('band-dark band-results', head(zhLang ? '赛况' : 'Competition today', { note: 'data' }) + '<div class="res-grid">' + left + right + '</div>');
  };

  // 奖牌榜 + LA28 奥运资格
  M.standings = function () {
    var mres = window.RESULTS.medals();
    var data = mres.decided ? { events: mres.decided, rows: mres.rows.map(function (r) { return [r.nf, r.g, r.s, r.b]; }) } : null;
    var medals;
    if (!data) {
      medals = '<div class="empty-medal">' + L.icon('award', 'ico-lg') + '<p>' + esc(U.noMedalsYet) + '</p></div>';
    } else {
      medals = '<div class="tbl-meta">' + pill(mres.status) + '<span class="small muted">' + esc(U.medalEventsDone(data.events)) + '</span></div>' +
        '<table class="board board-medals"><thead><tr><th class="num">#</th><th>' + T('NF') + '</th><th class="num"><span class="mdot g"></span>' + U.gold + '</th><th class="num"><span class="mdot s"></span>' + U.silver + '</th><th class="num"><span class="mdot b"></span>' + U.bronze + '</th><th class="num">' + U.total + '</th></tr></thead><tbody>' +
        data.rows.slice(0, st.phase === 'post' ? 8 : 6).map(function (r, i) {
          return '<tr><td class="num">' + (i + 1) + '</td><td>' + fed(r[0]) + '</td><td class="num">' + r[1] + '</td><td class="num">' + r[2] + '</td><td class="num">' + r[3] + '</td><td class="num"><b>' + (r[1] + r[2] + r[3]) + '</b></td></tr>';
        }).join('') + '</tbody></table>';
    }
    var left = '<div class="panel">' + head(T('medalStandings'), { note: 'data', more: 'standings.html#medals' }) + medals + '<p class="small muted">' + esc(U.dataSource) + '</p></div>';
    return band('band-light', '<div class="split-2">' + left + olyCard() + '</div>');
  };

  function olyCard() {
    var body;
    if (st.phase === 'pre') {
      body = '<ol class="oly-rules">' + U.olyPre.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>';
    } else {
      var counts = zhLang
        ? [['团体', '给 NOC', '男 9 · 女 9'], ['个人', '给 NOC', '男 3 · 女 3'], ['全能', '给运动员', '男 8 · 女 14'], ['单项', '给运动员', '男 6 · 女 4']]
        : [['Teams', 'to NOC', 'M 9 · W 9'], ['Individuals', 'to NOC', 'M 3 · W 3'], ['All-Around', 'by name', 'M 8 · W 14'], ['Apparatus', 'by name', 'M 6 · W 4']];
      body = '<p class="oly-status">' + esc(st.phase === 'post' ? U.olyPost : U.olyDuring) + '</p><div class="quota-grid">' +
        counts.map(function (c, i) {
          var tag = st.phase === 'post' ? '' : '<em>' + esc(i === 3 ? (zhLang ? '单项决赛后产生' : 'After Apparatus Finals') : T('qProjected')) + '</em>';
          return '<div class="quota"><span>' + esc(c[0]) + '<small>' + esc(c[1]) + '</small></span><strong>' + c[2] + '</strong>' + tag + '</div>';
        }).join('') + '</div>';
    }
    return '<div class="panel panel-oly"><div class="oly-badge">LA28</div>' + head(U.olyTitle, { note: st.phase === 'pre' ? 'fixed' : 'data', more: 'standings.html#oly/WAG' }) + body +
      '<p class="small dim">' + esc(U.olySource) + '</p></div>';
  }

  M.news = function () {
    var list = window.NEWS.filter(function (n) { return n.date <= today; }).reverse().slice(0, 4);
    if (!list.length) return '';
    var f = list[0];
    var featured = '<a class="news-feat" href="' + P.href('news.html#' + f.id) + '"><div class="nf-img" style="background-image:url(' + img(f.img) + ')"></div>' +
      '<div class="nf-body"><span class="cat">' + esc(U.newsCat[f.cat]) + '</span><h3>' + esc(P.t(f.title)) + '</h3><time>' + L.fmtDate(f.date) + '</time></div></a>';
    var side = list.slice(1).map(function (n) {
      return '<a class="news-item" href="' + P.href('news.html#' + n.id) + '"><div class="ni-img" style="background-image:url(' + img(n.img) + ')"></div>' +
        '<div class="ni-body"><span class="cat">' + esc(U.newsCat[n.cat]) + '</span><h3>' + esc(P.t(n.title)) + '</h3><time>' + L.fmtDate(n.date) + '</time></div></a>';
    }).join('');
    return band('band-white', head(U.nav.news, { note: 'ops', noteExtra: '推荐位', more: 'news.html' }) + '<div class="news-layout">' + featured + '<div class="news-side">' + side + '</div></div>');
  };

  // 公告：单一栏目，来源标签 + 类别筛选
  M.notices = function () {
    var list = window.NOTICES.filter(function (n) { return n.date <= today; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var cats = ['competition', 'ticketing', 'transport', 'security', 'venue'].filter(function (c) { return list.some(function (n) { return n.cat === c; }); });
    var chips = '<div class="chips" data-filter-group><button class="chip on" data-filter="all">' + U.all + '</button>' +
      cats.map(function (c) { return '<button class="chip" data-filter="' + c + '">' + esc(U.noticeCat[c]) + '</button>'; }).join('') + '</div>';
    var rows = list.map(function (n, i) {
      var lv = U.level[n.level] ? '<span class="lv lv-' + n.level + '">' + U.level[n.level] + '</span>' : '';
      return '<li data-cat="' + n.cat + '"' + (i >= 6 ? ' data-extra hidden' : '') + '><time>' + L.fmtDate(n.date) + '</time><span class="ncat">' + esc(U.noticeCat[n.cat]) + '</span>' +
        '<a href="' + P.href('notices.html#' + n.id) + '">' + lv + esc(P.t(n.title)) + '</a>' + L.src(n.src) + '</li>';
    }).join('');
    return band('band-white band-notices', head(U.nav.notices, { note: 'data', noteExtra: '公告系统', more: 'notices.html' }) + chips + '<ul class="notice-list">' + rows + '</ul>');
  };

  M.visit = function () {
    var keys = st.phase === 'during' ? ['transport', 'security', 'venue', 'etiquette']
      : (st.sub === 'near' ? ['ticket', 'transport', 'security', 'venue', 'access', 'faq'] : ['ticket', 'venue', 'transport', 'city', 'access', 'faq']);
    var links = keys.map(function (k) {
      return '<a href="' + P.href('visit.html#' + k) + '"><span>' + esc(U.visit[k]) + '</span>' + L.icon('arrow', 'ico-sm') + '</a>';
    }).join('');
    return '<section class="band band-visit"><div class="visit-img" style="background-image:url(' + img('news-venue') + ')"></div><div class="wrap"><div class="visit-card">' +
      head(U.visitTitle, { note: 'fixed', noteExtra: st.phase === 'during' ? '赛中只留现场相关' : '' }) +
      '<h3>' + esc(U.venueName) + '</h3><p class="muted">' + esc(U.venueAddr) + '</p>' +
      (keys[0] === 'ticket' ? '<p class="ticket-note">' + L.icon('ticket', 'ico-sm') + esc(U.ticketNote) + '</p>' : '') +
      '<div class="visit-links">' + links + '</div><a class="btn btn-dark" href="' + P.href('visit.html') + '">' + U.visitCta + '</a></div></div></section>';
  };

  M.discover = function () {
    var primer = '<div class="panel">' + head(U.primerTitle, { note: 'fixed' }) + '<div class="primer-list">' +
      U.primer.map(function (p, i) { return '<div class="primer"><span class="pnum">0' + (i + 1) + '</span><div><h3>' + esc(p[0]) + '</h3><p>' + esc(p[1]) + '</p></div></div>'; }).join('') + '</div></div>';
    return band('band-light', '<div class="split-2">' + primer + olyCard() + '</div>');
  };

  M.archive = function () {
    return band('band-dark band-archive', '<div class="archive">' + L.icon('chart', 'ico-lg') + '<div><h2>' + esc(U.archive) + '</h2><p>' + esc(U.archiveSub) + '</p></div>' +
      '<div class="hero-ctas"><a class="btn btn-primary" href="' + P.href('results.html') + '">' + U.archive + '</a><a class="btn btn-ghost" href="#">' + esc(T('resultsBook')) + ' PDF</a></div>' + L.note('data') + '</div>');
  };

  M.media = function () {
    var keys = st.phase === 'post' ? ['book', 'photo', 'press', 'conf', 'accr'] : ['accr', 'press', 'conf', 'book', 'photo'];
    return band('band-media', '<div class="media-row"><div>' + L.icon('camera', 'ico-lg') + '</div><div class="media-text"><h2>' + esc(U.mediaTitle) + '</h2><p>' + esc(U.mediaDesc) + '</p></div>' +
      '<div class="chips">' + keys.map(function (k) { return '<a class="chip chip-light" href="' + P.href('media.html#' + k) + '">' + esc(U.media[k]) + '</a>'; }).join('') + '</div>' + L.note('fixed') + '</div>');
  };

  // ---------- 渲染 ----------
  var order = TEMPLATES[st.phase][lang];
  var zh = window.I18N.zh;
  var tplNote = st.notes ? '<div class="tpl-note wrap">' + L.note('fixed', '首页模板') + ' 当前模板：' + zh.phaseLabel[st.phase] +
    (st.sub !== 'none' ? ' · ' + zh.subLabel[st.sub] : '') + ' · ' + (zhLang ? '中文' : '英文') + '；模块顺序：' + order.join(' → ') + '</div>' : '';

  L.mount('home', { wagDone: true, overlay: true });
  document.getElementById('main').innerHTML = order.map(function (k) { return M[k](); }).join('') + tplNote;

  // 公告类别筛选
  document.querySelectorAll('[data-filter-group]').forEach(function (g) {
    g.addEventListener('click', function (e) {
      var b = e.target.closest('[data-filter]');
      if (!b) return;
      g.querySelectorAll('.chip').forEach(function (c) { c.classList.toggle('on', c === b); });
      var cat = b.dataset.filter, shown = 0;
      g.parentNode.querySelectorAll('.notice-list li').forEach(function (li) {
        var match = cat === 'all' || li.dataset.cat === cat;
        li.hidden = !match || shown >= 6;
        if (match) shown++;
      });
    });
  });
})();
