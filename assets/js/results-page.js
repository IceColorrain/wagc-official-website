/*
 * 赛程成绩页（results.html）：赛程和成绩合并为一页，按日期查看。
 * 每个场次一张卡片，卡片只给结论（状态、进度或领奖台），细节进入分组详情 / 决赛详情。
 * 路由：#day[/日期[/MAG|WAG]]、#session/{场次id}[/{分组}]、#final/{G}/{TF|AA|器械}、#athlete/{id}。
 */
(function () {
  var P = window.PROTO, L = window.LAYOUT, T = window.TERM, R = window.RESULTS, H = window.SCHEDULE_HELPERS, U = window.UI, Q = window.RUI;
  var X = Q.X, esc = L.esc, NOW = R.NOW, zh = P.lang === 'zh', st = P.state;
  var pill = Q.pill, fed = Q.fed, f3 = Q.f3, time = Q.time, medalIcon = Q.medalIcon, lk = Q.lk;

  var DAYS = [];
  window.SCHEDULE.forEach(function (s) { if (DAYS.indexOf(s.date) < 0) DAYS.push(s.date); });
  var TODAY = NOW.slice(0, 10);
  // 赛中默认今天；赛前默认首个比赛日（跳过台上训练）；赛后默认最后一天
  function defaultDay() {
    if (DAYS.indexOf(TODAY) >= 0) return TODAY;
    return TODAY < DAYS[0] ? DAYS[2] : DAYS[DAYS.length - 1];
  }

  function sessFinalKey(s) { return s.round === 'teamFinal' ? 'TF' : 'AA'; }
  function gTag(G) { return '<span class="g-tag g-' + G + '">' + esc(X.gShort[G]) + '</span>'; }
  function btn(label, href, primary) { return '<a class="btn-s' + (primary ? ' btn-s-primary' : '') + '" href="' + href + '">' + esc(label) + '</a>'; }
  function ticketBtn(status) { return st.phase !== 'post' && status === 'upcoming' ? btn(X.btn.ticket, P.href('visit.html#ticket')) : ''; }
  // 出场名单赛前一天随 Start Lists 发布；参赛名单 9 月初公布前不显示人数
  var START_LISTS = NOW >= '2027-09-28', ENTRIES = NOW >= '2027-09-01';
  // 已发布公告中声明影响某场次 / 决赛的，赛程成绩页反向显示标签并链回公告
  function noticesFor(match) {
    return (window.NOTICES || []).filter(function (n) { return n.date <= TODAY && (n.affects || []).some(match); }).map(function (n) {
      var a = n.affects.filter(match)[0];
      return { n: n, a: a, html: '<a class="ntc-tag" href="' + P.href('notices.html#' + n.id) + '">' + esc(P.t(a.tag)) + ' →</a>' };
    });
  }
  function sessionNotices(id) { return noticesFor(function (a) { return a.session === id; }); }
  function finalNotices(G, ev) { return noticesFor(function (a) { return a.final === G + '-' + ev; }); }
  function subDots(list) { return '<span class="sub-dots">' + list.map(function (x) { return '<i class="sd sd-' + x.st + '"></i>'; }).join('') + '</span>'; }

  // ---------- 按日期 ----------
  function dayView(date, G) {
    date = DAYS.indexOf(date) >= 0 ? date : defaultDay();
    var gPart = G ? '/' + G : '';
    var chips = '<div class="day-strip">' + DAYS.map(function (d) {
      var ss = H.sessionsOn(d), rounds = [];
      ss.forEach(function (s) { var r = X.roundShort[s.round]; if (rounds.indexOf(r) < 0) rounds.push(r); });
      var medal = ss.some(function (s) { return s.medal; });
      return '<a class="day-chip2' + (d === date ? ' on' : '') + (d === TODAY ? ' is-today' : '') + '" href="#day/' + d + gPart + '"><b>' + L.fmtDate(d) + '</b><small>' +
        (medal ? '<i class="gold-dot" title="' + esc(X.medalDay) + '"></i>' : '') + esc(rounds.join(' · ')) + '</small></a>';
    }).join('') + '</div>';
    var filter = '<div class="seg-tabs seg-sm">' + ['', 'MAG', 'WAG'].map(function (g) {
      return '<a class="' + ((G || '') === g ? 'on' : '') + '" href="#day/' + date + (g ? '/' + g : '') + '">' + esc(X.gShort[g || 'all']) + '</a>';
    }).join('') + '</div>';

    var cards = H.sessionsOn(date).map(function (s) { return card(s, G); }).filter(Boolean).join('');
    if (!cards) cards = '<div class="notice-box">' + esc(zh ? '当天没有' + X.gShort[G] + '比赛' : 'No ' + X.gShort[G].toLowerCase() + "'s sessions on this day") + '</div>';
    return chips + '<div class="day-tools">' + filter + Q.tzSeg() + '</div><div class="sc2-list">' + cards + '</div>' +
      '<p class="muted small day-note">' + esc(X.dataNote) + '</p>';
  }

  function card(s, G) {
    var stt = H.status(s, NOW), mix = s.disc === 'MAG+WAG';
    if (G && !mix && s.disc !== G) return '';
    var title, sum = '', acts = '', status = stt, body = '';

    if (s.round === 'podiumTraining') {
      title = T('podiumTraining');
      sum = '<span class="muted">' + esc(X.training) + '</span>';
      status = null;
    } else if (s.round === 'qualifications') {
      var q = R.qual(s.disc), nums = s.subs.map(function (x) { return x[0]; });
      var ss = q.subs.filter(function (x) { return nums.indexOf(x.n) >= 0; });
      var doneN = ss.filter(function (x) { return x.st === 'done'; }).length, live = ss.filter(function (x) { return x.st === 'live'; })[0];
      title = T('qualifications') + ' · ' + X.subRange(nums[0], nums[nums.length - 1]);
      var count = R.FIELD[s.disc].filter(function (g) { return nums.indexOf(g.sub) >= 0; }).length;
      var txt = live ? X.qLive(live.n, doneN, nums.length) : (doneN === nums.length ? X.qDone(nums.length) : (doneN ? X.qPart(doneN, nums.length) : (ENTRIES ? X.qUpcoming(nums.length, count) : '')));
      sum = txt ? (stt === 'upcoming' ? '' : subDots(ss)) + '<span>' + esc(txt) + '</span>' : '';
      var rank = btn(X.btn.rank, lk('standings', 'qual/' + s.disc + '/AA'));
      if (live) acts = btn(X.btn.live, '#session/' + s.id + '/' + live.n, true) + rank;
      else if (stt === 'upcoming') acts = (START_LISTS ? btn(X.btn.start, '#session/' + s.id) : '') + ticketBtn(stt);
      else acts = btn(X.btn.sub, '#session/' + s.id) + rank;
    } else if (s.round === 'apparatusFinals') {
      title = T('apparatusFinals');
      var evs = s.events.filter(function (ev) { return !G || ev.indexOf(G) === 0; });
      if (!evs.length) return '';
      body = '<div class="ev-rows">' + evs.map(function (ev) {
        var p = ev.split('-'), f = R.appFinal(p[0], p[1]), res;
        if (Q.finalDone(f)) { var w = f.rows[0]; res = medalIcon(1) + '<span class="ev-win">' + esc(w.g.name) + ' ' + fed(w.nf, false) + '</span><b>' + f3(w.total) + '</b>'; }
        else if (f.status === 'live') res = pill('live');
        else res = '';
        return '<a class="ev-row" href="#final/' + p[0] + '/' + p[1] + '"><span class="ev-t">' + time(s.date, f.start.slice(11)) + '</span>' + gTag(p[0]) + '<b class="ev-name2">' + esc(T(p[1])) + '</b><span class="ev-res">' + res + '</span><span class="ev-go">→</span></a>';
      }).join('') + '</div>';
      acts = ticketBtn(stt);
    } else {
      var ev = sessFinalKey(s), f = R.final(s.disc, ev), n = f.rows.length;
      title = T(s.round);
      status = f.status === 'pending' ? 'upcoming' : f.status;
      var href = '#final/' + s.disc + '/' + ev;
      if (f.status === 'pending') { sum = '<span class="muted">' + esc(X.pendingShort) + '</span>'; acts = ticketBtn('upcoming'); }
      else if (f.status === 'upcoming') { sum = '<span>' + esc(ev === 'TF' ? X.nTeams(n) : X.nGym(n)) + '</span>'; acts = btn(X.btn.start, href) + ticketBtn('upcoming'); }
      else if (f.status === 'live') {
        var lead = f.appsDone ? ' · ' + esc(X.leader) + ' ' + (f.rows[0].g ? esc(f.rows[0].g.name) + ' ' : '') + fed(f.rows[0].nf, false) : '';
        sum = '<span>' + esc(X.fLive(f.appsDone, f.apps.length)) + lead + '</span>';
        acts = btn(X.btn.live, href, true);
      } else {
        body = '<div class="mini-pod">' + f.rows.slice(0, 3).map(function (r, i) {
          return '<span>' + medalIcon(i + 1) + (r.g ? '<b>' + esc(r.g.name) + '</b> ' + fed(r.nf, false) : fed(r.nf)) + ' <em>' + f3(r.total) + '</em></span>';
        }).join('') + '</div>';
        acts = btn(X.btn.full, href);
      }
    }

    var ntc = sessionNotices(s.id).concat(s.round === 'teamFinal' || s.round === 'aaFinal' ? finalNotices(s.disc, sessFinalKey(s)) : [])
      .map(function (x) { return x.html; }).join('');
    var gk = mix ? 'MIX' : s.disc;
    return '<article class="sc2 sc2-' + gk + (status === 'live' ? ' is-live' : '') + (status === null ? ' is-muted' : '') + '">' +
      '<div class="sc2-time"><b>' + time(s.date, s.start) + '</b><small>' + time(s.date, s.end) + '</small></div>' +
      '<div class="sc2-main"><div class="sc2-top">' + (mix ? gTag('MAG') + gTag('WAG') : gTag(s.disc)) + '<h3>' + esc(title) +
      (s.medal ? ' <i class="gold-dot" title="' + esc(X.medalDay) + '"></i>' : '') + '</h3>' + ntc + (status ? pill(status) : '') + '</div>' +
      (sum ? '<div class="sc2-sum">' + sum + '</div>' : '') + body + (acts ? '<div class="sc2-act">' + acts + '</div>' : '') + '</div></article>';
  }

  function backToDay(date) { return '<a class="back" href="#day/' + date + '">← ' + esc(X.backDay(L.fmtDate(date))) + '</a>'; }
  function detailHead(G, title, date, t1, t2, status) {
    return '<div class="final-head"><div>' + (G === 'MIX' ? '' : gTag(G)) + '<h2>' + esc(title) + '</h2><p class="muted">' + L.fmtDate(date) + ' ' + time(date, t1) + (t2 ? '–' + time(date, t2) : '') + ' · ' + esc(U.venueName) + '</p></div>' + (status ? pill(status) : '') + '</div>';
  }

  // ---------- 资格赛场次：分组成绩 ----------
  function sessionView(id, n) {
    var s = window.SCHEDULE.filter(function (x) { return x.id === id; })[0];
    if (!s || s.round !== 'qualifications') return dayView();
    var G = s.disc, q = R.qual(G), nums = s.subs.map(function (x) { return x[0]; });
    var ss = q.subs.filter(function (x) { return nums.indexOf(x.n) >= 0; });
    var live = ss.filter(function (x) { return x.st === 'live'; })[0];
    var done = ss.filter(function (x) { return x.st === 'done'; });
    n = parseInt(n, 10);
    if (nums.indexOf(n) < 0) n = live ? live.n : (done.length && done.length < ss.length ? done[done.length - 1].n : nums[0]);

    var chips = '<div class="sub-chips">' + s.subs.map(function (x) {
      var sx = q.subs[x[0] - 1];
      return '<a class="sub-chip sch-' + sx.st + (x[0] === n ? ' on' : '') + '" href="#session/' + id + '/' + x[0] + '"><b>' + esc(X.subN(x[0])) + '</b><small>' + time(s.date, x[1]) + '</small></a>';
    }).join('') + '</div>';

    var subNtc = sessionNotices(id).filter(function (x) { return x.a.sub === n; }).map(function (x) {
      return '<a class="ntc-line" href="' + P.href('notices.html#' + x.n.id) + '">' + L.icon('file', 'ico-sm') + '<span>' + esc(P.t(x.n.title)) + '</span><b>→</b></a>';
    }).join('');
    var sd = R.subdivision(G, n), apps = sd.apps;
    var state = sd.st === 'live' ? '<div class="sub-state">' + pill('live') + '<span>' + esc(X.liveNow(n, sd.appsDone, apps.length)) + '</span></div>'
      : (sd.st === 'upcoming' ? '<div class="sub-state muted">' + esc(X.upcoming) + '</div>' : '');
    var lastNf = null;
    var rows = sd.rows.map(function (r) {
      var first = r.nf !== lastNf; lastNf = r.nf;
      var cells = apps.map(function (a) {
        if (r.g.apps.indexOf(a) < 0) return '<td class="num"></td>';
        var sc = r.scores[a];
        return sc ? '<td class="num">' + f3(sc.total) + (sc.adjusted ? ' <span class="adj">' + (zh ? '已调整' : 'adj.') + '</span>' : '') + '</td>' : '<td class="num muted">·</td>';
      }).join('');
      var hasScore = Object.keys(r.scores).length > 0;
      return '<tr class="' + (first ? 'nf-first' : '') + '"' + (hasScore ? ' data-expand' : '') + '><td>' + Q.gLink(r.g) + '</td><td>' + (first ? fed(r.nf) : '') + '</td>' + cells +
        '<td class="num"><b>' + (r.aaTotal != null ? f3(r.aaTotal) : '') + '</b></td></tr>' +
        (hasScore ? '<tr class="detail-row" hidden><td colspan="' + (apps.length + 3) + '"><div class="detail-grid">' + Object.keys(r.scores).map(function (a) { return '<div><b>' + esc(T(a)) + '</b><span>' + Q.detail(r.scores[a]) + '</span></div>'; }).join('') + '</div></td></tr>' : '');
    }).join('');
    var table = '<div class="tbl-scroll"><table class="board board-q board-sub"><thead><tr><th>' + T('gymnast') + '</th><th>' + T('NF') + '</th>' +
      apps.map(function (a) { return '<th class="num" title="' + esc(T(a)) + '">' + a + '</th>'; }).join('') + '<th class="num">' + esc(T('AA')) + '</th></tr></thead><tbody>' + rows + '</tbody></table></div>';

    var cta = '<a class="cta-card" href="' + lk('standings', 'qual/' + G + '/AA') + '"><div><b>' + esc(X.rankCta) + '</b><small>' + esc(X.rankCtaSub) + '</small></div><span>→</span></a>';
    return backToDay(s.date) + detailHead(G, T('qualifications') + ' · ' + X.subRange(nums[0], nums[nums.length - 1]), s.date, s.start, s.end, H.status(s, NOW)) +
      chips + subNtc + state + table + cta + '<p class="muted small">' + esc(X.dataNote) + '</p>';
  }

  // ---------- 决赛详情 ----------
  function finalView(G, ev) {
    if (!R.APPS[G] || (ev !== 'TF' && ev !== 'AA' && R.APPS[G].indexOf(ev) < 0)) return dayView();
    var f = R.final(G, ev);
    var date = ev === 'TF' || ev === 'AA' ? f.session.date : f.start.slice(0, 10);
    var t1 = ev === 'TF' || ev === 'AA' ? f.session.start : f.start.slice(11);
    var t2 = ev === 'TF' || ev === 'AA' ? f.session.end : f.end.slice(11);
    var title = ev === 'TF' ? X.final.team : (ev === 'AA' ? X.final.AA : T(ev) + (zh ? '' : ' ') + X.final.app);
    var status = f.status === 'pending' ? 'upcoming' : f.status;

    // 单项决赛日一个场次有 5 个决赛，给同场切换
    var sib = '';
    if (f.kind === 'AF') {
      sib = '<div class="sib-chips"><span class="muted small">' + esc(X.sameSession) + '</span>' + f.session.events.map(function (e) {
        var p = e.split('-');
        return '<a class="' + (p[0] === G && p[1] === ev ? 'on' : '') + '" href="#final/' + p[0] + '/' + p[1] + '">' + esc(X.gShort[p[0]] + (zh ? '' : ' ') + T(p[1])) + '</a>';
      }).join('') + '</div>';
    }

    var podium = '';
    if (Q.finalDone(f)) {
      podium = '<div class="podium3">' + f.rows.slice(0, 3).map(function (r, i) {
        return '<div class="pod pod-' + (i + 1) + '">' + medalIcon(i + 1) + '<div><b>' + (r.g ? Q.gLink(r.g) : esc(P.t(window.FEDS[r.nf]))) + '</b><small>' + (r.g ? fed(r.nf) : r.nf) + '</small></div><em>' + f3(r.total) + '</em></div>';
      }).join('') + '</div>';
    }
    var body;
    if (f.status === 'pending') body = '<div class="notice-box">' + esc(X.pending) + '</div>';
    else body = (f.status === 'upcoming' ? '<p class="sub-state muted">' + esc(X.upcoming) + '</p>' : '') + (ev === 'TF' ? Q.finalTeam(f) : (ev === 'AA' ? Q.finalAA(f) : Q.finalApp(f)));
    var fNtc = finalNotices(G, ev).map(function (x) {
      return '<a class="ntc-line" href="' + P.href('notices.html#' + x.n.id) + '">' + L.icon('file', 'ico-sm') + '<span>' + esc(P.t(x.n.title)) + '</span><b>→</b></a>';
    }).join('');
    return backToDay(date) + sib + detailHead(G, title, date, t1, t2, status) + fNtc + podium + body + '<p class="muted small">' + esc(X.dataNote) + '</p>';
  }

  // ---------- 路由 ----------
  function route() {
    var parts = location.hash.replace(/^#/, '').split('/');
    var v = parts[0], html;
    if (v === 'session') html = sessionView(parts[1], parts[2]);
    else if (v === 'final') html = finalView(parts[1], parts[2]);
    else if (v === 'athlete') html = Q.viewAthlete([parts[1]]);
    else html = dayView(parts[1], parts[2] === 'MAG' || parts[2] === 'WAG' ? parts[2] : '');
    document.getElementById('rview').innerHTML = html;
    // 手机上日期条横向滚动，保证选中的日期可见
    var on = document.querySelector('.day-chip2.on');
    if (on) on.parentNode.scrollLeft = on.offsetLeft - on.parentNode.offsetLeft - 16;
  }

  Q.shell('results', X.page.results, 'news-vault');
  route();
  Q.bind(document.getElementById('main'), route);
  window.addEventListener('hashchange', function () {
    route();
    var top = document.getElementById('rview').offsetTop - 90;
    if (window.scrollY > top) window.scrollTo({ top: top, behavior: 'smooth' });
  });
})();
