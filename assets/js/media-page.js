/*
 * 媒体服务（media.html）：hash 路由 #accr | #press | #conf | #book | #photo，与首页媒体模块的入口一一对应。
 * 页头下方的三张状态卡随演示时间变化；发布会与混合采访区、每场成绩 PDF 由赛程自动生成。
 */
(function () {
  var P = window.PROTO, U = window.UI, L = window.LAYOUT, H = window.SCHEDULE_HELPERS, M = window.MEDIA;
  var esc = L.esc, st = P.state;
  var now = P.simNow(), today = now.slice(0, 10);
  var TABS = ['accr', 'press', 'conf', 'book', 'photo'];

  var X = {
    zh: {
      intro: '媒体注册、新闻通稿、发布会安排、成绩册与图片素材',
      accrState: {
        soon: function (a) { return L.fmtDate(a.open) + '开放申请'; },
        open: function (a) { return '申请开放中，' + L.fmtDate(a.close) + '截止'; },
        closed: function (a) { return '申请已截止，' + L.fmtDate(a.pickup.from) + '起现场领证'; },
        pickup: function (a) { return '现场领证中 · ' + a.pickup.hours; },
        over: function () { return '本届媒体注册已结束'; }
      },
      nextConf: '下一场', noConf: '全部发布会已结束',
      bookState: { pre: '比赛开始后发布每场正式成绩', during: function (n) { return '已发布 ' + n + ' 场正式成绩 PDF'; }, post: '成绩册已发布' },
      applyCta: '前往媒体注册系统', applyClosed: '申请已截止',
      steps: ['在线申请', '审核结果通知', '现场领取证件', '场馆媒体中心开放'],
      stepDesc: ['通过 World Gymnastics 媒体注册系统提交申请', '以电子邮件通知申请人', '凭证件确认函和有效证件领取', '工作区、网络和成绩打印服务'],
      before: function (d) { return L.fmtDate(d) + '前'; },
      who: '申请条件',
      whoList: ['持有效记者证、为媒体机构执行报道任务的文字记者和摄影记者', '持权转播商的注册另行安排，请联系 World Gymnastics', '证件仅限本人使用，进入场馆须佩戴'],
      pdfZh: '中文 PDF', pdfEn: 'English PDF', relNews: '相关新闻', noPress: '暂无新闻通稿',
      kind: { conf: '发布会', mz: '混合采访区' },
      confWho: '赛后发布会，奖牌获得者出席', mzWho: '比赛结束后开放', mzWhoQ: '每个分组结束后开放',
      cs: { done: '已结束', live: '进行中', upcoming: '未开始' },
      today: '今天', pastDays: function (n) { return '已过去的 ' + n + ' 天'; }, tz: '时间均为北京时间（UTC+8），发布会时间以现场通知为准',
      bookTitle: T('resultsBook'), bookDesc: '全部 14 个项目的正式成绩汇编，英文版，由 World Gymnastics 发布',
      bookDate: function (d) { return '预计 ' + L.fmtDate(d) + '发布'; },
      perSession: '每场成绩', perCols: ['日期', '场次', '状态', '文件'],
      sess: { live: '进行中', unofficial: '待确认', official: '正式' },
      noSession: '比赛开始后，每场正式成绩 PDF 将在此发布',
      moreDocs: '竞赛规程、参赛名单等见官方文件', toDocs: '官方文件', toResults: '查看在线成绩',
      photoTitle: '官方图片库', visitLib: '访问图片库', kitTitle: '媒体素材', download: '下载', apply: '提交申请',
      terms: '使用规定',
      termList: ['图片与素材仅限新闻报道使用，须注明来源（如"图片：World Gymnastics"）', '比赛视频画面仅向持权转播商提供，非持权媒体不得使用比赛视频', '赛事标志须经组委会书面同意后使用'],
      contact: '媒体联系', contactLoc: '组委会媒体运行团队', contactWg: 'World Gymnastics 媒体事务', contactWgVia: '通过 World Gymnastics 官网联系'
    },
    en: {
      intro: 'Accreditation, press releases, press conferences, results and photos',
      accrState: {
        soon: function (a) { return 'Applications open ' + L.fmtDate(a.open); },
        open: function (a) { return 'Applications open until ' + L.fmtDate(a.close); },
        closed: function (a) { return 'Applications closed; pick-up from ' + L.fmtDate(a.pickup.from); },
        pickup: function (a) { return 'Accreditation pick-up open · ' + a.pickup.hours; },
        over: function () { return 'Media accreditation has closed'; }
      },
      nextConf: 'Next', noConf: 'All press conferences have taken place',
      bookState: { pre: 'Official results PDFs are published after each session', during: function (n) { return n + ' official results PDF' + (n === 1 ? '' : 's') + ' published'; }, post: 'Results Book published' },
      applyCta: 'Go to the accreditation system', applyClosed: 'Applications closed',
      steps: ['Apply online', 'Decision', 'Pick up accreditation', 'Venue Media Centre opens'],
      stepDesc: ['Apply through the World Gymnastics media accreditation system', 'Applicants are notified by email', 'Bring your confirmation letter and photo ID', 'Workspace, internet and results printing'],
      before: function (d) { return 'By ' + L.fmtDate(d); },
      who: 'Who can apply',
      whoList: ['Accredited journalists and photographers on assignment for a media organisation', 'Rights-holding broadcasters are accredited separately; please contact World Gymnastics', 'Accreditation is personal and must be worn at the venue'],
      pdfZh: '中文 PDF', pdfEn: 'English PDF', relNews: 'Related story', noPress: 'No press releases yet',
      kind: { conf: 'Press conference', mz: 'Mixed Zone' },
      confWho: 'Post-event, with the medallists', mzWho: 'Opens after the session', mzWhoQ: 'Opens after each subdivision',
      cs: { done: 'Ended', live: 'Now', upcoming: 'Upcoming' },
      today: 'Today', pastDays: function (n) { return 'Earlier (' + n + ' day' + (n === 1 ? '' : 's') + ')'; }, tz: 'All times are Beijing time (UTC+8); press conference times are subject to change on site',
      bookTitle: T('resultsBook'), bookDesc: 'Official results for all 14 events, in English, published by World Gymnastics',
      bookDate: function (d) { return 'Expected ' + L.fmtDate(d); },
      perSession: 'Results by session', perCols: ['Date', 'Session', 'Status', 'File'],
      sess: { live: 'Live', unofficial: 'Unofficial', official: 'Official' },
      noSession: 'Official results PDFs will be published here after each session',
      moreDocs: 'Directives, Entry List and other documents are under Official Documents', toDocs: 'Official Documents', toResults: 'Live results',
      photoTitle: 'Photo libraries', visitLib: 'Open library', kitTitle: 'Media kit', download: 'Download', apply: 'Request access',
      terms: 'Terms of use',
      termList: ['Photos and materials are for editorial use only and must be credited (e.g. "Photo: World Gymnastics")', 'Competition video is available to rights-holding broadcasters only', 'Event marks may be used only with written approval from the LOC'],
      contact: 'Media contacts', contactLoc: 'LOC Media Operations', contactWg: 'World Gymnastics media', contactWgVia: 'Via the World Gymnastics website'
    }
  }[P.lang];
  function T(id) { return window.TERM(id); }

  var BOOK_DATE = '2027-10-09';

  // ---------- 状态 ----------
  function accrState() {
    var a = M.accr;
    if (today < a.open) return 'soon';
    if (today <= a.close) return 'open';
    if (today < a.pickup.from) return 'closed';
    if (today <= a.pickup.to) return 'pickup';
    return 'over';
  }

  function addMin(date, time, mins) {
    var d = new Date(new Date(date + 'T' + time + ':00+08:00').getTime() + mins * 60000 + 8 * 3600000);
    return d.toISOString().slice(11, 16);
  }

  // 发布会与混合采访区：固定安排 + 按赛程生成（奖牌场次赛后 30 分钟发布会，所有比赛场次赛后开放混合采访区）
  var CONFS = M.conf.map(function (c) {
    return { kind: 'conf', date: c.date, time: c.time, title: P.t(c.title), place: c.place, dur: 60, src: 'LOC' };
  });
  window.SCHEDULE.forEach(function (s) {
    if (s.round === 'podiumTraining') return;
    var name = L.roundName(s);
    // 资格赛的混合采访区从第一个分组结束开放到整场结束后 30 分钟
    if (s.subs) CONFS.push({ kind: 'mz', date: s.date, time: s.subs[0][2], end: addMin(s.date, s.end, 30), title: name, who: X.mzWhoQ, place: 'mz', src: 'LOC' });
    else CONFS.push({ kind: 'mz', date: s.date, time: s.end, title: name, who: X.mzWho, place: 'mz', dur: 60, src: 'LOC' });
    if (s.medal) CONFS.push({ kind: 'conf', date: s.date, time: addMin(s.date, s.end, 30), title: name, who: X.confWho, place: 'room', dur: 45, src: 'LOC' });
  });
  CONFS.sort(function (a, b) { return (a.date + a.time) < (b.date + b.time) ? -1 : 1; });
  function confStatus(c) {
    var start = c.date + 'T' + c.time, end = c.date + 'T' + (c.end || addMin(c.date, c.time, c.dur));
    if (now < start) return 'upcoming';
    return now <= end ? 'live' : 'done';
  }

  // 已结束的比赛场次（待确认 / 正式）及进行中的场次
  function resultSessions() {
    return window.SCHEDULE.filter(function (s) { return s.round !== 'podiumTraining'; })
      .map(function (s) { return { s: s, st: H.status(s, now) }; })
      .filter(function (x) { return x.st !== 'upcoming'; });
  }

  function cs(status) {
    var cls = { done: 'pending', live: 'live', upcoming: 'upcoming' }[status];
    return '<span class="pill pill-' + cls + '">' + (status === 'live' ? '<i class="dot"></i>' : '') + esc(X.cs[status]) + '</span>';
  }

  // ---------- 状态卡 ----------
  function statusCards() {
    var a = accrState();
    var next = CONFS.filter(function (c) { return c.kind === 'conf' && confStatus(c) !== 'done'; })[0];
    var official = resultSessions().filter(function (x) { return x.st === 'official'; }).length;
    var book = today >= BOOK_DATE ? X.bookState.post : (official ? X.bookState.during(official) : X.bookState.pre);
    var cards = [
      ['accr', U.media.accr, X.accrState[a](M.accr), a === 'open' || a === 'pickup'],
      ['conf', U.media.conf, next ? X.nextConf + ' · ' + L.fmtDate(next.date) + ' ' + next.time + ' ' + next.title : X.noConf, !!next && next.date === today],
      ['book', U.media.book, book, today >= BOOK_DATE]
    ];
    return '<div class="ms-cards">' + cards.map(function (c) {
      return '<a class="ms-card' + (c[3] ? ' is-hot' : '') + '" href="#' + c[0] + '"><small>' + esc(c[1]) + '</small><b>' + esc(c[2]) + '</b></a>';
    }).join('') + L.note('data', '随演示时间变化') + '</div>';
  }

  // ---------- 各视图 ----------
  function accrView() {
    var a = M.accr, s = accrState();
    // 每一步：[开始, 结束, 时间文案, 来源, 地点]；审核通知从申请截止后开始
    var steps = [
      [a.open, a.close, L.fmtDate(a.open) + '—' + L.fmtDate(a.close), 'WG'],
      [a.close + '+', a.notify, X.before(a.notify), 'WG'],
      [a.pickup.from, a.pickup.to, L.fmtDate(a.pickup.from) + '—' + L.fmtDate(a.pickup.to) + ' · ' + a.pickup.hours, 'LOC', P.t(a.pickup.place)],
      [a.vmc.from, a.vmc.to, L.fmtDate(a.vmc.from) + '—' + L.fmtDate(a.vmc.to) + ' · ' + P.t(a.vmc.hours), 'LOC']
    ].map(function (x, i) {
      // 'YYYY-MM-DD+' 比当天大，表示"该日之后"开始
      var state = today > x[1] ? 'done' : (today >= x[0] ? 'now' : 'next');
      return '<li class="tl-' + state + '"><span class="tl-dot"></span><div><b>' + esc(X.steps[i]) + '</b> ' + L.src(x[3]) +
        '<p class="tl-when">' + esc(x[2]) + '</p><p class="muted small">' + esc(X.stepDesc[i]) + (x[4] ? ' · ' + esc(x[4]) : '') + '</p></div></li>';
    }).join('');
    var cta = s === 'open' ? '<a class="btn btn-primary" href="#">' + esc(X.applyCta) + ' ↗</a>' :
      (s === 'soon' ? '' : '<span class="btn btn-disabled">' + esc(X.applyClosed) + '</span>');
    return '<div class="m-hero"><div><h2>' + esc(X.accrState[s](a)) + '</h2></div>' + cta + '</div>' +
      '<div class="m-split"><div><h3 class="h3">' + esc(U.media.accr) + L.note('ops', '时间节点后台配置') + '</h3><ol class="timeline">' + steps + '</ol></div>' +
      '<div><h3 class="h3">' + esc(X.who) + '</h3><ul class="rule-list">' + X.whoList.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul></div></div>';
  }

  function pressView() {
    var list = M.press.filter(function (p) { return p.date <= today; }).reverse();
    if (!list.length) return '<p class="notice-box">' + esc(X.noPress) + '</p>';
    var newsById = {};
    window.NEWS.forEach(function (n) { newsById[n.id] = n; });
    return '<h3 class="h3">' + esc(U.media.press) + L.note('ops', '中英文 PDF 分别上传') + '</h3><ul class="press-list">' + list.map(function (p) {
      var n = p.news && newsById[p.news];
      return '<li><time>' + L.fmtDate(p.date) + '</time><div class="pr-main"><b>' + esc(P.t(p.title)) + '</b>' +
        (n && n.date <= today ? '<a class="pr-rel" href="' + P.href('news.html#' + n.id) + '">' + esc(X.relNews) + ' →</a>' : '') + '</div>' + L.src(p.src) +
        '<span class="pr-files"><a class="btn-s" href="#">' + esc(X.pdfZh) + '</a><a class="btn-s" href="#">' + esc(X.pdfEn) + '</a></span></li>';
    }).join('') + '</ul>';
  }

  function confView() {
    var days = [];
    CONFS.forEach(function (c) { if (days.indexOf(c.date) < 0) days.push(c.date); });
    function dayBlock(d) {
      var rows = CONFS.filter(function (c) { return c.date === d; }).map(function (c) {
        var stt = confStatus(c);
        return '<li class="cf-' + stt + '"><span class="cf-time">' + c.time + '</span><span class="cf-kind cf-' + c.kind + '">' + esc(X.kind[c.kind]) + '</span>' +
          '<div class="cf-main"><b>' + esc(c.title) + '</b><small>' + esc(P.t(M.places[c.place])) + (c.who ? ' · ' + esc(c.who) : '') + '</small></div>' + cs(stt) + '</li>';
      }).join('');
      return '<div class="cf-day' + (d === today ? ' is-today' : '') + '"><h3 class="h3">' + esc(L.fmtDate(d)) + (d === today ? ' <span class="cf-today">' + esc(X.today) + '</span>' : '') + '</h3><ul class="cf-list">' + rows + '</ul></div>';
    }
    // 赛期内今天及以后的安排在前，已过去的日期收起
    var past = days.filter(function (d) { return d < today; }), coming = days.filter(function (d) { return d >= today; });
    var html = coming.length && past.length ?
      coming.map(dayBlock).join('') + '<details class="cf-past"><summary>' + esc(X.pastDays(past.length)) + '</summary>' + past.map(dayBlock).join('') + '</details>' :
      days.map(dayBlock).join('');
    return '<p class="muted small">' + esc(X.tz) + L.note('data', '赛后发布会与混采区按赛程生成') + '</p>' + html;
  }

  function bookView() {
    var published = today >= BOOK_DATE;
    var book = '<div class="m-hero m-book"><div>' + L.icon('file', 'ico-lg') + '</div><div class="m-book-text"><h2>' + esc(X.bookTitle) + ' ' + L.src('WG') + '</h2><p class="muted">' + esc(X.bookDesc) + '</p></div>' +
      (published ? '<a class="btn btn-primary" href="#">PDF · ' + L.fmtDate(BOOK_DATE) + '</a>' : '<span class="btn btn-disabled">' + esc(X.bookDate(BOOK_DATE)) + '</span>') + '</div>';
    var rows = resultSessions().reverse().map(function (x) {
      var s = x.s, pill = { live: 'live', unofficial: 'unofficial', official: 'official' }[x.st];
      return '<tr><td class="muted">' + L.fmtDate(s.date) + '</td><td><b>' + esc(L.roundName(s)) + '</b></td><td><span class="pill pill-' + pill + '">' + (x.st === 'live' ? '<i class="dot"></i>' : '') + esc(X.sess[x.st]) + '</span></td>' +
        '<td class="num">' + (x.st === 'official' ? '<a class="btn-s" href="#">PDF</a>' : '<span class="muted small">—</span>') + '</td></tr>';
    }).join('');
    var table = rows ? '<div class="tbl-scroll"><table class="board doc-table"><thead><tr>' + X.perCols.map(function (c, i) { return '<th' + (i === 3 ? ' class="num"' : '') + '>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows + '</tbody></table></div>' :
      '<p class="notice-box">' + esc(X.noSession) + '</p>';
    return book + '<h3 class="h3">' + esc(X.perSession) + L.note('data', '正式成绩后自动出 PDF') + '</h3>' + table +
      '<p class="m-links">' + esc(X.moreDocs) + '：<a href="' + P.href('competition.html#docs') + '">' + esc(X.toDocs) + ' →</a> <a href="' + P.href('results.html') + '">' + esc(X.toResults) + ' →</a></p>';
  }

  function photoView() {
    var libs = M.photo.map(function (p) {
      return '<a class="lib-card" href="#"><div><b>' + esc(P.t(p.title)) + '</b> ' + L.src(p.src) + '<p class="muted small">' + esc(P.t(p.desc)) + '</p></div><span class="btn-s">' + esc(X.visitLib) + ' ↗</span></a>';
    }).join('');
    var kit = M.kit.map(function (k) {
      return '<li>' + L.icon('file', 'ico-sm') + '<b>' + esc(P.t(k.title)) + '</b>' + L.src(k.src) + '<span class="muted small">' + k.fmt + '</span>' +
        '<a class="btn-s" href="#">' + esc(k.restricted ? X.apply : X.download) + '</a></li>';
    }).join('');
    return '<h3 class="h3">' + esc(X.photoTitle) + L.note('ops', '外链地址后台配置') + '</h3><div class="lib-grid">' + libs + '</div>' +
      '<h3 class="h3">' + esc(X.kitTitle) + '</h3><ul class="kit-list">' + kit + '</ul>' +
      '<div class="na-disclaimer"><b>' + esc(X.terms) + '</b><ul class="rule-list">' + X.termList.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>';
  }

  function contactBox() {
    return '<div class="m-contact"><h3 class="h3">' + esc(X.contact) + L.note('ops', '联系方式为示意') + '</h3><div class="m-contact-grid">' +
      '<div><b>' + esc(X.contactLoc) + '</b> ' + L.src('LOC') + '<p><a href="mailto:media@chengdu2027.example">media@chengdu2027.example</a></p></div>' +
      '<div><b>' + esc(X.contactWg) + '</b> ' + L.src('WG') + '<p class="muted">' + esc(X.contactWgVia) + '</p></div></div></div>';
  }

  // ---------- 路由 ----------
  function defaultTab() { return st.phase === 'post' ? 'book' : (st.phase === 'during' ? 'conf' : 'accr'); }
  var VIEWS = { accr: accrView, press: pressView, conf: confView, book: bookView, photo: photoView };

  function route() {
    var v = location.hash.replace(/^#/, '');
    if (TABS.indexOf(v) < 0) v = defaultTab();
    document.getElementById('subnav').innerHTML = TABS.map(function (k) {
      return '<a class="' + (k === v ? 'on' : '') + '" href="#' + k + '">' + esc(U.media[k]) + '</a>';
    }).join('');
    document.getElementById('mview').innerHTML = VIEWS[v]() + contactBox();
  }

  L.mount('media', { title: U.nav.media });
  document.getElementById('main').innerHTML =
    '<section class="page-banner page-banner-sm" style="background-image:url(assets/img/news-highbar.jpg)"><div class="hero-shade"></div><div class="wrap"><h1>' + esc(U.mediaTitle) + '</h1><p class="banner-sub">' + esc(X.intro) + '</p></div></section>' +
    '<div class="wrap">' + statusCards() + '</div>' +
    '<nav class="subnav" id="subnav-wrap"><div class="wrap" id="subnav"></div></nav><div class="wrap rpage" id="mview"></div>';
  route();
  window.addEventListener('hashchange', function () {
    route();
    var top = document.getElementById('subnav-wrap').offsetTop - 60;
    if (window.scrollY > top) window.scrollTo({ top: top, behavior: 'smooth' });
  });
})();
