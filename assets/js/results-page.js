/*
 * 成绩模块：赛程与成绩、资格赛（多条晋级线 + LA28 资格）、决赛、奖牌榜、运动员页。
 * 用 hash 路由，例如 #qual/WAG/AA、#final/MAG/TF、#athlete/WAG-ARA-0。数据全部来自 RESULTS 引擎。
 */
(function () {
  var P = window.PROTO, U = window.UI, L = window.LAYOUT, T = window.TERM, R = window.RESULTS, H = window.SCHEDULE_HELPERS;
  var st = P.state, lang = P.lang, zh = lang === 'zh', esc = L.esc, NOW = R.NOW;

  var X = {
    zh: {
      title: '成绩', tabs: { overview: '赛程与成绩', qual: '资格赛', final: '决赛', medals: '奖牌榜', oly: 'LA28 奥运资格' },
      tz: { bj: '北京时间', local: '我的时间' }, notOpen: '成绩查询将于 10 月 1 日资格赛开赛时开放，以下为赛程。',
      training: '台上训练，不产生成绩', startList: '出场名单', results: '成绩', liveScore: '实时打分',
      progress: function (d, n) { return '已完成 ' + d + '/' + n + ' 组'; }, liveNow: function (n, k, m) { return '第 ' + n + ' 组正在比赛 · 已完成 ' + k + '/' + m + ' 轮'; },
      showAll: function (n) { return '显示全部（' + n + '）'; }, collapse: '收起', team: '团体', nf: '协会', final: { team: '团体决赛', AA: '全能决赛', app: '单项决赛' },
      oneVault: function (n) { return n + ' 名运动员只跳一跳，不参与跳马单项决赛排名。'; },
      legend: '图例', counted: '计入团体成绩的分数', dropped: '未计入',
      pending: '决赛名单待资格赛全部结束后确定', upcoming: '尚未开始，以下为出场名单', notCompeted: '尚未出场',
      projected: '暂列', projNote: '资格赛还有分组未比完，晋级状态为暂列，以全部分组结束后的正式成绩为准。',
      max2: '每协会限 2 人', reserve: '替补', qualified: '晋级', notQ: '未晋级',
      oly: {
        note: '团体、个人、全能名额依据资格赛排名；单项名额依据单项决赛前三名。以 World Gymnastics 正式公布为准。',
        c1: '已获资格（2026 鹿特丹团体决赛前三）', c2: '团体名额 · 给 NOC', c3: '个人名额 · 给 NOC（未获团体名额的 NOC 中团体排名前 3）',
        c4: '全能名额 · 给运动员（每 NOC 最多 1 人）', c5: '单项名额 · 给运动员（各单项决赛前 3 名中排名最高的合格者）',
        teamRank: '团体排名', aaRank: '全能排名', got: '获得名额', skipTeam: '所属 NOC 已获团体名额', skipOne: '该 NOC 已有 1 人获得名额',
        skipAA: '已通过全能获得名额', skipApp: '已通过其他单项获得名额', none: '前 3 名均不符合条件，名额转入 2028 单项世界杯系列赛分配',
        afterAF: function (d) { return '单项决赛后产生（' + d + '）'; }, filled: function (a, b) { return a + '/' + b; }
      },
      medalsEvents: '各项目奖牌', noMedals: '首枚金牌将于 10 月 4 日男子团体决赛产生',
      ath: { profile: '运动员', role: { AA: '全能', SP: '单项' }, sub: '资格赛分组', lines: '晋级情况', quota: 'LA28 奥运资格', qScores: '资格赛成绩', finals: '决赛成绩',
        notYet: '资格赛尚未出场', teamMember: '团体成员', individual: '个人参赛', quotaAA: '通过全能获得 LA28 个人名额', quotaApp: function (a) { return '通过' + a + '单项获得 LA28 个人名额'; },
        quotaTeam: '所属 NOC 已获 LA28 团体名额', noQuota: '暂未获得名额', back: '返回成绩' },
      docs: '官方文件', docList: ['竞赛规程（Directives）', '赛程', '参赛名单', '成绩册（Results Book）'], dataNote: '数据来源：World Gymnastics'
    },
    en: {
      title: 'Results', tabs: { overview: 'Schedule & Results', qual: 'Qualifications', final: 'Finals', medals: 'Medal Standings', oly: 'LA28 Qualification' },
      tz: { bj: 'Beijing time', local: 'My time' }, notOpen: 'Results open with Qualifications on 1 October. The schedule is shown below.',
      training: 'Podium Training — no results', startList: 'Start List', results: 'Results', liveScore: 'Live Scoring',
      progress: function (d, n) { return d + ' of ' + n + ' subdivisions completed'; }, liveNow: function (n, k, m) { return 'Subdivision ' + n + ' live · rotation ' + k + ' of ' + m + ' completed'; },
      showAll: function (n) { return 'Show all (' + n + ')'; }, collapse: 'Show less', team: 'Team', nf: 'NF', final: { team: 'Team Final', AA: 'All-Around Final', app: 'Apparatus Finals' },
      oneVault: function (n) { return n + ' gymnasts performed one vault only and are not ranked for the Vault Final.'; },
      legend: 'Legend', counted: 'Counting score', dropped: 'Dropped',
      pending: 'Finalists will be confirmed when Qualifications are completed', upcoming: 'Not started — start list below', notCompeted: 'Not yet competed',
      projected: 'Projected', projNote: 'Some subdivisions are still to compete. Qualification marks are projected until all subdivisions are completed and results are official.',
      max2: 'Max. 2 per NF', reserve: 'Reserve', qualified: 'Qualified', notQ: 'Not qualified',
      oly: {
        note: 'Team, individual and All-Around places are based on Qualifications; apparatus places on the top 3 of each Apparatus Final. Subject to official confirmation by World Gymnastics.',
        c1: 'Already qualified (top 3, Team Final Rotterdam 2026)', c2: 'Team places · to NOC', c3: 'Individual places · to NOC (top 3 NOCs without a team place)',
        c4: 'All-Around places · by name (max. 1 per NOC)', c5: 'Apparatus places · by name (highest eligible among the top 3 of each Apparatus Final)',
        teamRank: 'Team rank', aaRank: 'AA rank', got: 'Quota place', skipTeam: 'NOC has a team place', skipOne: 'NOC already has a place',
        skipAA: 'Already qualified via All-Around', skipApp: 'Already qualified on another apparatus', none: 'No eligible athlete in the top 3 — place goes to the 2028 Apparatus World Cup Series',
        afterAF: function (d) { return 'Decided at the Apparatus Final (' + d + ')'; }, filled: function (a, b) { return a + '/' + b; }
      },
      medalsEvents: 'Medallists by event', noMedals: 'First medals: MAG Team Final, 4 October',
      ath: { profile: 'Gymnast', role: { AA: 'All-Around', SP: 'Apparatus' }, sub: 'Qualifications subdivision', lines: 'Qualification lines', quota: 'LA28 Olympic Qualification', qScores: 'Qualifications', finals: 'Finals',
        notYet: 'Has not competed yet', teamMember: 'Team member', individual: 'Individual', quotaAA: 'LA28 quota place via All-Around', quotaApp: function (a) { return 'LA28 quota place via ' + a; },
        quotaTeam: 'NOC holds an LA28 team place', noQuota: 'No quota place yet', back: 'Back to results' },
      docs: 'Official documents', docList: ['Directives', 'Competition Schedule', 'Entry List', 'Results Book'], dataNote: 'Data: World Gymnastics'
    }
  }[lang];

  // ---------- 通用 ----------
  var TZ_KEY = 'wagc-tz';
  var tz = localStorage.getItem(TZ_KEY) || 'bj';
  var localZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  function time(date, t) {
    if (tz === 'bj') return t;
    var d = new Date(date + 'T' + t + ':00+08:00');
    return d.toLocaleTimeString(zh ? 'zh-CN' : 'en-GB', { hour: '2-digit', minute: '2-digit', hour12: false });
  }
  function pill(s) {
    var map = { live: 'stLive', inprogress: 'stInProgress', unofficial: 'stUnofficial', official: 'stOfficial', upcoming: 'stUpcoming', pending: 'stPending' };
    return '<span class="pill pill-' + s + '">' + (s === 'live' ? '<i class="dot"></i>' : '') + esc(T(map[s])) + '</span>';
  }
  function f3(x) { return x == null ? '' : x.toFixed(3); }
  function f1(x) { return x == null ? '' : x.toFixed(1); }
  function fed(code, full) { return '<span class="fed"><b>' + code + '</b>' + (full !== false ? '<small>' + esc(P.t(window.FEDS[code])) + '</small>' : '') + '</span>'; }
  function gLink(g) { return '<a class="g-link" href="#athlete/' + g.id + '">' + esc(g.name) + '</a>'; }
  function appName(a) { return T(a); }
  function sp() { return zh ? '' : ' '; }
  function medalIcon(rank) { return rank && rank <= 3 ? '<span class="medal m' + rank + '">' + rank + '</span>' : (rank || ''); }

  // 晋级标记：资格赛未结束时显示"暂列"
  function mark(m, complete) {
    if (!m) return '';
    if (m === 'X') return '<span class="qtag qtag-x" title="' + esc(U.excludedHint) + '">' + esc(X.max2) + '</span>';
    var label = m === 'Q' ? 'Q' : m;
    if (!complete) return '<span class="qtag qtag-p">' + esc(X.projected) + ' ' + label + '</span>';
    return '<span class="qtag ' + (m === 'Q' ? 'qtag-q' : 'qtag-r') + '" title="' + esc(m === 'Q' ? X.qualified : X.reserve) + '">' + label + '</span>';
  }
  function scoreCell(s) {
    if (!s) return '<td class="num muted">—</td>';
    var adj = s.adjusted ? ' <span class="adj" title="' + esc(T('stAdjusted') + ' D ' + f1(s.adjFrom) + ' → ' + f1(s.d)) + '">' + (zh ? '已调整' : 'adj.') + '</span>' : '';
    return '<td class="num">' + f3(s.total) + adj + '</td>';
  }
  function detail(s) {
    if (!s) return '—';
    var adj = s.adjusted ? ' <span class="adj">' + (zh ? '申诉后 D ' : 'Inquiry D ') + f1(s.adjFrom) + '→' + f1(s.d) + '</span>' : '';
    return 'D ' + f1(s.d) + ' · E ' + f3(s.e) + (s.pen ? ' · −' + s.pen.toFixed(1) : '') + adj;
  }
  function genderSeg(base, G) {
    return '<div class="seg-tabs">' + ['MAG', 'WAG'].map(function (g) {
      return '<a class="' + (g === G ? 'on' : '') + '" href="' + base.replace('{G}', g) + '">' + esc(T(g)) + '</a>';
    }).join('') + '</div>';
  }
  function moreToggle(id, total, shown) {
    if (total <= shown) return '';
    return '<button class="btn-more" data-more="' + id + '">' + X.showAll(total) + '</button>';
  }

  // ---------- 赛程与成绩 ----------
  function viewOverview(params) {
    var days = [];
    window.SCHEDULE.forEach(function (s) { if (days.indexOf(s.date) < 0) days.push(s.date); });
    var today = NOW.slice(0, 10);
    var sel = params[0] || (days.indexOf(today) >= 0 ? today : (today < days[0] ? days[2] : days[days.length - 1]));
    var chips = '<div class="day-chips">' + days.map(function (d, i) {
      var label = L.fmtDate(d);
      return '<a class="day-chip' + (d === sel ? ' on' : '') + (d === today ? ' is-today' : '') + '" href="#overview/' + d + '"><small>' + (zh ? '第 ' + (i + 1) + ' 天' : 'Day ' + (i + 1)) + '</small><b>' + label + '</b></a>';
    }).join('') + '</div>';
    var tzSeg = '<div class="seg-tabs seg-sm">' + ['bj', 'local'].map(function (k) {
      return '<a class="' + (tz === k ? 'on' : '') + '" data-tz="' + k + '">' + X.tz[k] + (k === 'local' ? ' <small>' + esc(localZone) + '</small>' : '') + '</a>';
    }).join('') + '</div>';

    var notOpen = NOW < '2027-10-01T10:00' ? '<div class="notice-box">' + L.icon('calendar', 'ico-sm') + esc(X.notOpen) + '</div>' : '';

    var cards = H.sessionsOn(sel).map(function (s) {
      var stt = H.status(s, NOW);
      var head = '<div class="sc-head"><div class="sc-time"><b>' + time(s.date, s.start) + '</b><small>– ' + time(s.date, s.end) + '</small></div>' +
        '<div class="sc-title"><h3>' + esc(L.roundName(s)) + (s.medal ? ' <span class="medal-mark" title="' + esc(T('medalEvent')) + '">●</span>' : '') + '</h3></div>';
      var body = '';
      if (s.round === 'podiumTraining') {
        head += '<span class="muted small">' + X.training + '</span></div>';
      } else if (s.round === 'qualifications') {
        var q = R.qual(s.disc);
        var stt2 = stt === 'live' ? 'live' : (stt === 'upcoming' ? 'upcoming' : (q.complete ? q.status : 'inprogress'));
        head += pill(stt2) + '</div>';
        body = '<ul class="sub-rows">' + s.subs.map(function (sub) {
          var ss = q.subs[sub[0] - 1];
          var act = ss.st === 'upcoming' ? X.startList : (ss.st === 'live' ? X.liveScore : X.results);
          var sp2 = ss.st === 'live' ? pill('live') : (ss.st === 'done' ? '<span class="tick">✓</span>' : '');
          return '<li class="sub-' + ss.st + '"><span class="sub-n">' + (zh ? '第 ' + sub[0] + ' 组' : T('subdivision') + ' ' + sub[0]) + '</span><span class="sub-t">' + time(s.date, sub[1]) + '–' + time(s.date, sub[2]) + '</span>' + sp2 +
            '<a href="#qual/' + s.disc + '/AA">' + act + ' →</a></li>';
        }).join('') + '</ul>';
      } else if (s.round === 'apparatusFinals') {
        head += pill(stt === 'unofficial' || stt === 'official' ? stt : stt) + '</div>';
        body = '<ul class="sub-rows">' + s.events.map(function (ev) {
          var p = ev.split('-'), f = R.appFinal(p[0], p[1]);
          return '<li class="sub-' + (f.status === 'live' ? 'live' : '') + '"><span class="sub-n">' + esc(T(p[0]) + sp() + T(p[1])) + '</span><span class="sub-t">' + time(s.date, f.start.slice(11)) + '</span>' + pill(f.status === 'pending' ? 'upcoming' : f.status) +
            '<a href="#final/' + p[0] + '/' + p[1] + '">' + (f.status === 'upcoming' || f.status === 'pending' ? X.startList : X.results) + ' →</a></li>';
        }).join('') + '</ul>';
      } else {
        var f = R.final(s.disc, s.round === 'teamFinal' ? 'TF' : 'AA');
        head += pill(f.status === 'pending' ? 'upcoming' : f.status) + '<a class="sc-link" href="#final/' + s.disc + '/' + (s.round === 'teamFinal' ? 'TF' : 'AA') + '">' + (f.status === 'upcoming' || f.status === 'pending' ? X.startList : X.results) + ' →</a></div>';
        if (f.status === 'unofficial' || f.status === 'official') {
          body = '<div class="mini-podium">' + f.rows.slice(0, 3).map(function (r, i) {
            return '<span>' + medalIcon(i + 1) + (r.g ? esc(r.g.name) + ' ' : '') + fed(r.nf, false) + ' <b>' + f3(r.total) + '</b></span>';
          }).join('') + '</div>';
        }
      }
      return '<div class="sess-card sc-' + stt + '">' + head + body + '</div>';
    }).join('');

    var docs = '<aside class="docs-box"><h3>' + X.docs + '</h3>' + X.docList.map(function (d) { return '<a href="#">' + L.icon('file', 'ico-sm') + esc(d) + ' <small>PDF</small></a>'; }).join('') + '</aside>';
    return '<div class="ov-head">' + chips + tzSeg + '</div>' + notOpen + '<div class="ov-grid"><div class="sess-list2">' + cards + '</div>' + docs + '</div>';
  }

  // ---------- 资格赛 ----------
  function viewQual(params) {
    var G = params[0] || 'MAG', line = params[1] || 'AA';
    var q = R.qual(G), apps = R.APPS[G];
    var lines = ['team', 'AA'].concat(apps).concat(['OLY']);
    var tabs = '<div class="line-tabs line-tabs-lg">' + lines.map(function (k) {
      var label = k === 'team' ? T('team') : (k === 'OLY' ? X.tabs.oly : T(k));
      return '<a class="' + (k === line ? 'on' : '') + '" href="#qual/' + G + '/' + k + '">' + esc(label) + '</a>';
    }).join('') + '</div>';
    if (q.status === 'upcoming') {
      return genderSeg('#qual/{G}/' + line, G) + tabs + '<div class="notice-box">' + esc(zh ? '资格赛尚未开始。' : 'Qualifications have not started.') + '</div>';
    }
    var bar = '<div class="status-bar">' + pill(q.status) + '<span>' + esc(X.progress(q.done, q.total)) + '</span>' +
      '<div class="sub-dots">' + q.subs.map(function (s) { return '<i class="sd sd-' + s.st + '" title="' + s.n + '"></i>'; }).join('') + '</div>' +
      '<span class="muted small">' + X.dataNote + '</span></div>';
    var proj = !q.complete ? '<p class="proj-note">' + esc(X.projNote) + '</p>' : '';
    var body = line === 'OLY' ? olyView(G) : (line === 'team' ? qualTeam(q) : (line === 'AA' ? qualAA(q) : qualApp(q, line)));
    var live = (q.live && line !== 'OLY') ? liveBlock(q, line) : '';
    return genderSeg('#qual/{G}/' + line, G) + tabs + bar + (line === 'OLY' ? '' : proj) + live + body;
  }

  function liveBlock(q, line) {
    var apps = q.apps, lv = q.live;
    var rows = lv.gymnasts.filter(function (x) { return line === 'AA' ? x.g.role === 'AA' : (line === 'team' ? true : x.g.apps.indexOf(line) >= 0); }).slice(0, 12).map(function (x) {
      return '<tr><td>' + gLink(x.g) + '</td><td>' + fed(x.g.nf) + '</td>' + apps.map(function (a) { return x.scores[a] ? '<td class="num">' + f3(x.scores[a].total) + '</td>' : '<td class="num muted">·</td>'; }).join('') + '</tr>';
    }).join('');
    return '<details class="live-block" open><summary>' + pill('live') + ' ' + esc(X.liveNow(lv.sub, lv.appsDone, apps.length)) + '</summary><div class="tbl-scroll"><table class="board"><thead><tr><th>' + T('gymnast') + '</th><th>' + T('NF') + '</th>' +
      apps.map(function (a) { return '<th class="num">' + a + '</th>'; }).join('') + '</tr></thead><tbody>' + rows + '</tbody></table></div></details>';
  }

  function qualAA(q) {
    var apps = q.apps, LIMIT = 30;
    var rows = q.aa.map(function (r, i) {
      return '<tr class="' + (r.mark === 'X' ? 'is-excluded ' : '') + (r.mark === 'Q' ? 'is-q ' : '') + (i >= LIMIT ? 'is-more' : '') + '" data-expand>' +
        '<td class="num">' + r.rank + '</td><td>' + gLink(r.g) + '</td><td>' + fed(r.nf) + '</td>' +
        apps.map(function (a) { return scoreCell(r.scores[a]); }).join('').replace(/<td class="num">/g, '<td class="num hide-sm">') +
        '<td class="num"><b>' + f3(r.total) + '</b></td><td>' + mark(r.mark, q.complete) + '</td></tr>' +
        '<tr class="detail-row" hidden><td></td><td colspan="' + (apps.length + 4) + '"><div class="detail-grid">' +
        apps.map(function (a) { return '<div><b>' + esc(T(a)) + '</b><span>' + detail(r.scores[a]) + '</span></div>'; }).join('') + '</div></td></tr>';
    }).join('');
    return '<div class="tbl-scroll"><table class="board board-q" id="tbl-aa"><thead><tr><th class="num">' + T('rank') + '</th><th>' + T('gymnast') + '</th><th>' + T('NF') + '</th>' +
      apps.map(function (a) { return '<th class="num hide-sm" title="' + esc(T(a)) + '">' + a + '</th>'; }).join('') + '<th class="num">' + T('total') + '</th><th>' + esc(X.final.AA) + '</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      moreToggle('tbl-aa', q.aa.length, LIMIT) + legend();
  }

  function qualApp(q, a) {
    var LIMIT = 16, vt = a === 'VT';
    var rows = q.app[a].map(function (r, i) {
      var s = r.s;
      var cells = vt
        ? '<td class="num">' + f3(s.total) + '<small class="sub-d">' + detail(s) + '</small></td><td class="num">' + f3(s.v2.total) + '<small class="sub-d">' + detail(s.v2) + '</small></td><td class="num"><b>' + f3(s.avg) + '</b></td>'
        : '<td class="num">' + f1(s.d) + (s.adjusted ? ' <span class="adj" title="' + esc(T('stAdjusted') + ' ' + f1(s.adjFrom) + ' → ' + f1(s.d)) + '">' + (zh ? '已调整' : 'adj.') + '</span>' : '') + '</td><td class="num">' + f3(s.e) + '</td><td class="num">' + (s.pen ? '−' + s.pen.toFixed(1) : '') + '</td><td class="num"><b>' + f3(s.total) + '</b></td>';
      return '<tr class="' + (r.mark === 'X' ? 'is-excluded ' : '') + (r.mark === 'Q' ? 'is-q ' : '') + (i >= LIMIT ? 'is-more' : '') + '"><td class="num">' + r.rank + '</td><td>' + gLink(r.g) + '</td><td>' + fed(r.nf) + '</td>' + cells + '<td>' + mark(r.mark, q.complete) + '</td></tr>';
    }).join('');
    var headCells = vt ? '<th class="num">' + T('vault1') + '</th><th class="num">' + T('vault2') + '</th><th class="num">' + T('vtAvg') + '</th>'
      : '<th class="num">D</th><th class="num">E</th><th class="num">' + T('penalty') + '</th><th class="num">' + T('total') + '</th>';
    return '<div class="tbl-scroll"><table class="board board-q" id="tbl-app"><thead><tr><th class="num">' + T('rank') + '</th><th>' + T('gymnast') + '</th><th>' + T('NF') + '</th>' + headCells + '<th>' + esc(T(a) + sp() + X.final.app) + '</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      moreToggle('tbl-app', q.app[a].length, LIMIT) + (vt && q.oneVault ? '<p class="muted small">' + esc(X.oneVault(q.oneVault)) + '</p>' : '') + legend();
  }

  function qualTeam(q) {
    var apps = q.apps;
    var rows = q.team.map(function (t) {
      var members = t.members.map(function (g) {
        return '<tr class="member-row"><td></td><td>' + gLink(g) + '</td>' + apps.map(function (a) {
          var x = t.per[a].list.filter(function (y) { return y.g.id === g.id; })[0];
          return x ? '<td class="num ' + (x.counted ? '' : 'dropped') + '">' + f3(x.total) + '</td>' : '<td class="num muted">—</td>';
        }).join('') + '<td></td><td></td></tr>';
      }).join('');
      return '<tr class="' + (t.mark === 'Q' ? 'is-q' : '') + '" data-expand-team><td class="num">' + t.rank + '</td><td>' + fed(t.nf) + ' <span class="exp">＋</span></td>' +
        apps.map(function (a) { return '<td class="num">' + f3(t.per[a].sum) + '</td>'; }).join('') +
        '<td class="num"><b>' + f3(t.total) + '</b></td><td>' + mark(t.mark, q.complete) + '</td></tr>' +
        '<tbody class="members" hidden>' + members + '</tbody>';
    }).join('</tbody><tbody>');
    return '<div class="tbl-scroll"><table class="board board-q board-team"><thead><tr><th class="num">' + T('rank') + '</th><th>' + T('team') + '</th>' +
      apps.map(function (a) { return '<th class="num">' + a + '</th>'; }).join('') + '<th class="num">' + T('total') + '</th><th>' + esc(X.final.team) + '</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p class="muted small">' + esc(zh ? '每个器械取本队最好的 3 个分数计入团体成绩；点击协会查看队员，灰色为未计入的分数。' : 'Best 3 scores per apparatus count. Click a team to see its gymnasts; grey scores are dropped.') + '</p>' + legend();
  }

  function legend() {
    return '<div class="legend"><span class="qtag qtag-q">Q</span>' + esc(X.qualified) + '<span class="qtag qtag-r">R1–R3</span>' + esc(X.reserve) +
      '<span class="qtag qtag-p">' + esc(X.projected) + '</span>' + esc(zh ? '未全部比完' : 'not final') +
      '<span class="qtag qtag-x">' + esc(X.max2) + '</span><span class="adj">' + (zh ? '已调整' : 'adj.') + '</span>' + esc(zh ? '申诉后改分' : 'changed after inquiry') + '</div>';
  }

  // ---------- LA28 ----------
  function olyView(G) {
    var qt = R.quota(G), O = X.oly, complete = qt.complete;
    var tag = complete ? '' : ' <span class="qtag qtag-p">' + esc(X.projected) + '</span>';
    var c1 = '<div class="oly-sec"><h3>' + esc(O.c1) + '</h3><div class="noc-chips">' + qt.c1.map(function (c) { return '<span class="noc-chip done">' + fed(c) + '</span>'; }).join('') + '</div></div>';
    function nocList(list, title, n) {
      return '<div class="oly-sec"><h3>' + esc(title) + ' <em>' + O.filled(list.length, n) + '</em>' + tag + '</h3><div class="noc-chips">' +
        list.map(function (t) { return '<span class="noc-chip"><small>' + O.teamRank + ' ' + t.rank + '</small>' + fed(t.nf) + '</span>'; }).join('') + '</div></div>';
    }
    var c4rows = qt.c4Rows.map(function (x) {
      var o = x.outcome, cls = o === 'quota' ? 'got' : 'skip';
      var txt = o === 'quota' ? O.got : (o === 'teamNOC' ? O.skipTeam : O.skipOne);
      // 被跳过的运动员默认折叠，只展示获得名额者
      return '<tr class="' + (o === 'quota' ? '' : 'is-excluded is-more') + '"><td class="num">' + x.row.rank + '</td><td>' + gLink(x.row.g) + '</td><td>' + fed(x.row.nf) + '</td><td class="num">' + f3(x.row.total) + '</td><td><span class="o-' + cls + '">' + esc(txt) + '</span></td></tr>';
    }).join('');
    var c4 = '<div class="oly-sec"><h3>' + esc(O.c4) + ' <em>' + O.filled(qt.c4.length, qt.N.aa) + '</em>' + tag + '</h3><div class="tbl-scroll"><table class="board" id="tbl-c4"><thead><tr><th class="num">' + O.aaRank + '</th><th>' + T('gymnast') + '</th><th>' + T('NOC') + '</th><th class="num">' + T('total') + '</th><th></th></tr></thead><tbody>' + c4rows + '</tbody></table></div>' + moreToggle('tbl-c4', qt.c4Rows.length, qt.c4.length) + '</div>';
    var c5 = '<div class="oly-sec"><h3>' + esc(O.c5) + '</h3><div class="c5-grid">' + qt.c5.map(function (c) {
      var inner;
      if (!(c.status === 'unofficial' || c.status === 'official')) {
        var f = R.appFinal(G, c.app);
        inner = '<p class="muted">' + esc(O.afterAF(L.fmtDate(f.start.slice(0, 10)))) + '</p>';
      } else {
        inner = c.checked.map(function (x) {
          var o = x.outcome, txt = o === 'quota' ? O.got : (o === 'teamNOC' ? O.skipTeam : (o === 'hasAA' ? O.skipAA : O.skipApp));
          return '<div class="c5-row ' + (o === 'quota' ? 'got' : 'skip') + '">' + medalIcon(x.row.rank) + '<span>' + gLink(x.row.g) + ' ' + fed(x.row.nf, false) + '</span><em>' + esc(txt) + '</em></div>';
        }).join('') + (c.winner ? '' : '<p class="muted small">' + esc(O.none) + '</p>');
      }
      return '<div class="c5-card"><h4>' + esc(T(c.app)) + ' ' + pill(c.status === 'pending' ? 'upcoming' : c.status) + '</h4>' + inner + '</div>';
    }).join('') + '</div></div>';
    return '<div class="oly-head">' + pill(qt.status) + '<p>' + esc(O.note) + '</p></div>' + c1 + nocList(qt.c2, O.c2, qt.N.team) + nocList(qt.c3, O.c3, qt.N.ind) + c4 + c5 +
      '<p class="muted small">' + esc(U.olySource) + '</p>';
  }

  // ---------- 决赛 ----------
  function viewFinal(params) {
    var G = params[0] || 'MAG', ev = params[1] || 'TF', apps = R.APPS[G];
    var evs = ['TF', 'AA'].concat(apps);
    var tabs = '<div class="line-tabs line-tabs-lg">' + evs.map(function (k) {
      var label = k === 'TF' ? X.final.team : (k === 'AA' ? X.final.AA : T(k));
      return '<a class="' + (k === ev ? 'on' : '') + '" href="#final/' + G + '/' + k + '">' + esc(label) + '</a>';
    }).join('') + '</div>';
    var f = R.final(G, ev);
    var when = ev === 'TF' || ev === 'AA' ? f.session.date + 'T' + f.session.start : f.start;
    var title = ev === 'TF' ? X.final.team : (ev === 'AA' ? X.final.AA : T(ev) + sp() + X.final.app);
    var head = '<div class="final-head"><div><small>' + esc(T(G)) + '</small><h2>' + esc(title) + ' <span class="medal-mark">●</span></h2><p class="muted">' + L.fmtDate(when.slice(0, 10)) + ' ' + time(when.slice(0, 10), when.slice(11)) + ' · ' + esc(U.venueName) + '</p></div>' + pill(f.status) + '</div>';
    var body;
    if (f.status === 'pending') body = '<div class="notice-box">' + esc(X.pending) + '</div>';
    else if (ev === 'TF') body = finalTeam(f);
    else if (ev === 'AA') body = finalAA(f);
    else body = finalApp(f);
    return genderSeg('#final/{G}/' + ev, G) + tabs + head + (f.status === 'upcoming' ? '<p class="proj-note">' + esc(X.upcoming) + '</p>' : '') + body + '<p class="muted small">' + X.dataNote + '</p>';
  }
  function finalDone(f) { return f.status === 'unofficial' || f.status === 'official'; }

  function finalTeam(f) {
    var apps = f.apps, done = finalDone(f);
    var rows = f.rows.map(function (t) {
      var members = apps.map(function (a) {
        return '<div><b>' + esc(T(a)) + '</b>' + t.per[a].list.map(function (x) { return '<span>' + gLink(x.g) + ' ' + (x.s ? f3(x.s.total) : '') + '</span>'; }).join('') + '</div>';
      }).join('');
      return '<tr data-expand><td class="num">' + (done ? medalIcon(t.rank) : (t.rank || '')) + '</td><td>' + fed(t.nf) + ' <span class="exp">＋</span></td>' +
        apps.map(function (a) { return '<td class="num hide-sm">' + f3(t.per[a].sum) + '</td>'; }).join('') + '<td class="num"><b>' + (f.appsDone ? f3(t.total) : '') + '</b></td>' +
        (f.appsDone ? '' : '<td class="num muted">' + (zh ? '资格赛第 ' : 'Q rank ') + t.qRank + '</td>') + '</tr>' +
        '<tr class="detail-row" hidden><td></td><td colspan="' + (apps.length + 2) + '"><div class="detail-grid">' + members + '</div></td></tr>';
    }).join('');
    return '<div class="tbl-scroll"><table class="board board-q"><thead><tr><th class="num">' + T('rank') + '</th><th>' + T('team') + '</th>' + apps.map(function (a) { return '<th class="num hide-sm">' + a + '</th>'; }).join('') +
      '<th class="num">' + T('total') + '</th>' + (f.appsDone ? '' : '<th></th>') + '</tr></thead><tbody>' + rows + '</tbody></table></div>';
  }
  function finalAA(f) {
    var apps = f.apps, done = finalDone(f);
    var rows = f.rows.map(function (r) {
      return '<tr data-expand><td class="num">' + (done ? medalIcon(r.rank) : (r.rank || '')) + '</td><td>' + gLink(r.g) + '</td><td>' + fed(r.nf) + '</td>' +
        apps.map(function (a) { return r.scores[a] ? '<td class="num hide-sm">' + f3(r.scores[a].total) + '</td>' : '<td class="num hide-sm muted">·</td>'; }).join('') +
        '<td class="num"><b>' + (f.appsDone ? f3(r.total) : '') + '</b></td>' + (f.appsDone ? '' : '<td class="num muted">' + (zh ? '资格赛第 ' : 'Q rank ') + r.qRank + '</td>') + '</tr>' +
        '<tr class="detail-row" hidden><td></td><td colspan="' + (apps.length + 3) + '"><div class="detail-grid">' + apps.map(function (a) { return '<div><b>' + esc(T(a)) + '</b><span>' + detail(r.scores[a]) + '</span></div>'; }).join('') + '</div></td></tr>';
    }).join('');
    return '<div class="tbl-scroll"><table class="board board-q"><thead><tr><th class="num">' + T('rank') + '</th><th>' + T('gymnast') + '</th><th>' + T('NF') + '</th>' + apps.map(function (a) { return '<th class="num hide-sm">' + a + '</th>'; }).join('') +
      '<th class="num">' + T('total') + '</th>' + (f.appsDone ? '' : '<th></th>') + '</tr></thead><tbody>' + rows + '</tbody></table></div>';
  }
  function finalApp(f) {
    var vt = f.app === 'VT', done = finalDone(f);
    var rows = f.rows.map(function (r) {
      var s = r.s, cells;
      if (!s) cells = '<td colspan="' + (vt ? 3 : 4) + '" class="muted">' + esc(X.notCompeted) + ' · ' + (zh ? '资格赛第 ' : 'Q rank ') + r.qRank + '</td>';
      else if (vt) cells = '<td class="num">' + f3(s.total) + '<small class="sub-d">' + detail(s) + '</small></td><td class="num">' + f3(s.v2.total) + '<small class="sub-d">' + detail(s.v2) + '</small></td><td class="num"><b>' + f3(r.total) + '</b></td>';
      else cells = '<td class="num">' + f1(s.d) + '</td><td class="num">' + f3(s.e) + '</td><td class="num">' + (s.pen ? '−' + s.pen.toFixed(1) : '') + '</td><td class="num"><b>' + f3(s.total) + '</b></td>';
      return '<tr><td class="num">' + (done ? medalIcon(r.rank) : (r.rank || '')) + '</td><td>' + gLink(r.g) + '</td><td>' + fed(r.nf) + '</td>' + cells + '</tr>';
    }).join('');
    var hc = vt ? '<th class="num">' + T('vault1') + '</th><th class="num">' + T('vault2') + '</th><th class="num">' + T('vtAvg') + '</th>'
      : '<th class="num">D</th><th class="num">E</th><th class="num">' + T('penalty') + '</th><th class="num">' + T('total') + '</th>';
    return '<div class="tbl-scroll"><table class="board board-q"><thead><tr><th class="num">' + T('rank') + '</th><th>' + T('gymnast') + '</th><th>' + T('NF') + '</th>' + hc + '</tr></thead><tbody>' + rows + '</tbody></table></div>';
  }

  // ---------- 奖牌榜 ----------
  function viewMedals() {
    var m = R.medals();
    var table = !m.rows.length ? '<div class="empty-medal">' + L.icon('award', 'ico-lg') + '<p>' + esc(X.noMedals) + '</p></div>' :
      '<table class="board board-medals"><thead><tr><th class="num">#</th><th>' + T('NF') + '</th><th class="num"><span class="mdot g"></span>' + U.gold + '</th><th class="num"><span class="mdot s"></span>' + U.silver + '</th><th class="num"><span class="mdot b"></span>' + U.bronze + '</th><th class="num">' + U.total + '</th></tr></thead><tbody>' +
      m.rows.map(function (r, i) { return '<tr><td class="num">' + (i + 1) + '</td><td>' + fed(r.nf) + '</td><td class="num">' + r.g + '</td><td class="num">' + r.s + '</td><td class="num">' + r.b + '</td><td class="num"><b>' + r.t + '</b></td></tr>'; }).join('') + '</tbody></table>';
    var evs = m.events.map(function (e) {
      var name = e.ev === 'TF' ? T('team') : (e.ev === 'AA' ? T('AA') : T(e.ev));
      // 卡片内不放运动员链接，避免链接嵌套；整卡跳转到对应决赛
      var pod = e.podium.length ? e.podium.map(function (r, i) { return '<div class="ev-pod">' + medalIcon(i + 1) + '<span>' + (r.g ? '<b class="ev-name">' + esc(r.g.name) + '</b> ' : '') + fed(r.nf, !r.g) + '</span><b>' + f3(r.total) + '</b></div>'; }).join('')
        : '<p class="muted small">' + esc(e.status === 'pending' || e.status === 'upcoming' ? T('stUpcoming') : '') + '</p>';
      return '<a class="ev-card" href="#final/' + e.G + '/' + e.ev + '"><div class="ev-head"><span>' + esc(T(e.G)) + '</span><h4>' + esc(name) + '</h4>' + pill(e.status === 'pending' ? 'upcoming' : e.status) + '</div>' + pod + '</a>';
    }).join('');
    return '<div class="status-bar">' + (m.status === 'pending' ? '' : pill(m.status)) + '<span>' + esc(U.medalEventsDone(m.decided)) + '</span><span class="muted small">' + X.dataNote + '</span></div>' +
      '<div class="medal-layout"><div class="panel-plain">' + table + '</div><div><h3 class="h3">' + X.medalsEvents + '</h3><div class="ev-grid">' + evs + '</div></div></div>';
  }

  // ---------- 运动员 ----------
  function viewAthlete(params) {
    var a = R.athlete(params[0]);
    if (!a) return '<div class="notice-box">—</div>';
    var g = a.g, A = X.ath, apps = R.APPS[g.gender];
    var sub = a.sub.time;
    var info = '<div class="ath-head"><div class="ath-avatar">' + esc(g.name.split(' ').map(function (s) { return s[0]; }).join('')) + '</div><div>' +
      '<small>' + esc(T(g.gender)) + ' · ' + esc(A.role[g.role]) + (g.role === 'SP' ? '（' + g.apps.map(function (x) { return T(x); }).join(zh ? '、' : ', ') + '）' : '') + '</small><h2>' + esc(g.name) + '</h2>' +
      '<p>' + fed(g.nf) + ' · ' + (g.team ? A.teamMember : A.individual) + ' · ' + A.sub + ' ' + (zh ? '第 ' + g.sub + ' 组' : g.sub) + '（' + L.fmtDate(sub.date) + ' ' + time(sub.date, sub.start) + '）</p></div></div>';
    if (!a.seen) return '<a class="back" href="#qual/' + g.gender + '/AA">← ' + A.back + '</a>' + info + '<div class="notice-box">' + esc(A.notYet) + '</div>';

    var lines = '<div class="ath-lines">' + a.lines.map(function (l) {
      var name = l.line === 'team' ? X.final.team : (l.line === 'AA' ? X.final.AA : T(l.line) + sp() + X.final.app);
      var m;
      if (l.oneVault) m = '<span class="muted small">' + esc(zh ? '只跳一跳，不参与排名' : 'One vault — not ranked') + '</span>';
      else if (l.mark) m = mark(l.mark, a.qComplete);
      else m = '<span class="qtag qtag-n">' + esc(X.notQ) + '</span>';
      return '<div class="ath-line"><span>' + esc(name) + '</span>' + m + (l.rank ? '<small>' + (zh ? '资格赛第 ' + l.rank + ' 名' : 'Q rank ' + l.rank) + '</small>' : '') + '</div>';
    }).join('') + '</div>';

    var qinfo = a.quota ? (a.quota.type === 'aa' ? A.quotaAA : (a.quota.type === 'app' ? A.quotaApp(T(a.quota.app)) : A.quotaTeam)) : A.noQuota;
    var quota = '<div class="ath-quota ' + (a.quota && a.quota.type !== 'teamNOC' ? 'has' : '') + '"><span class="oly-mini">LA28</span>' + esc(qinfo) + (a.qComplete ? '' : ' <span class="qtag qtag-p">' + esc(X.projected) + '</span>') + '</div>';

    var qRows = g.apps.map(function (ap) {
      var s = a.scores[ap];
      var extra = s.v2 ? '<br><small class="muted">' + T('vault2') + ' ' + f3(s.v2.total) + ' · ' + T('vtAvg') + ' ' + f3(s.avg) + '</small>' : '';
      return '<tr><td>' + esc(T(ap)) + '</td><td class="num">' + f1(s.d) + (s.adjusted ? ' <span class="adj" title="' + esc(T('stAdjusted') + ' ' + f1(s.adjFrom) + ' → ' + f1(s.d)) + '">' + (zh ? '已调整' : 'adj.') + '</span>' : '') + '</td><td class="num">' + f3(s.e) + '</td><td class="num">' + (s.pen ? '−' + s.pen.toFixed(1) : '') + '</td><td class="num"><b>' + f3(s.total) + '</b>' + extra + '</td></tr>';
    }).join('');
    var qTable = '<table class="board"><thead><tr><th>' + (zh ? '器械' : 'Apparatus') + '</th><th class="num">D</th><th class="num">E</th><th class="num">' + T('penalty') + '</th><th class="num">' + T('total') + '</th></tr></thead><tbody>' + qRows + '</tbody></table>';

    var finals = a.finals.length ? a.finals.map(function (x) {
      var name = x.ev === 'TF' ? X.final.team : (x.ev === 'AA' ? X.final.AA : T(x.ev) + sp() + X.final.app);
      var done = finalDone(x.f), score = x.ev === 'TF' ? '' : f3(x.row.total);
      var rk = !done || !x.row.rank ? '' : (x.row.rank <= 3 ? medalIcon(x.row.rank) : '<small>' + (zh ? '第 ' + x.row.rank + ' 名' : 'Rank ' + x.row.rank) + '</small>');
      return '<a class="ath-final" href="#final/' + g.gender + '/' + x.ev + '"><span>' + esc(name) + (x.ev === 'TF' ? ' <small class="muted">' + fed(x.row.nf, false) + '</small>' : '') + '</span>' + pill(x.f.status) + '<b>' + rk + ' ' + (x.row.total ? score : '') + '</b></a>';
    }).join('') : '<p class="muted">—</p>';

    return '<a class="back" href="#qual/' + g.gender + '/AA">← ' + A.back + '</a>' + info +
      '<div class="ath-grid"><div><h3 class="h3">' + A.lines + '</h3>' + lines + quota + '<h3 class="h3">' + A.finals + '</h3><div class="ath-finals">' + finals + '</div></div>' +
      '<div><h3 class="h3">' + A.qScores + ' ' + pill(a.qStatus) + '</h3>' + qTable + '</div></div>';
  }

  // ---------- 路由 ----------
  function route() {
    var parts = (location.hash.replace(/^#/, '') || 'overview').split('/');
    var view = parts[0], params = parts.slice(1), html, active = view;
    if (view === 'qual' && params[1] === 'OLY') active = 'oly';
    if (view === 'athlete') active = 'qual';
    if (view === 'qual') html = viewQual(params);
    else if (view === 'final') html = viewFinal(params);
    else if (view === 'medals') html = viewMedals();
    else if (view === 'athlete') html = viewAthlete(params);
    else { html = viewOverview(params); active = 'overview'; }
    var links = { overview: '#overview', qual: '#qual/MAG/AA', final: '#final/MAG/TF', medals: '#medals', oly: '#qual/MAG/OLY' };
    document.getElementById('subnav').innerHTML = Object.keys(links).map(function (k) {
      return '<a class="' + (k === active ? 'on' : '') + '" href="' + links[k] + '">' + esc(X.tabs[k]) + '</a>';
    }).join('');
    document.getElementById('rview').innerHTML = html;
  }

  L.mount('results', { title: X.title, wagDone: true });
  document.getElementById('main').innerHTML =
    '<section class="page-banner page-banner-sm" style="background-image:url(assets/img/news-vault.jpg)"><div class="hero-shade"></div><div class="wrap"><h1>' + esc(X.title) + '</h1></div></section>' +
    '<nav class="subnav"><div class="wrap" id="subnav"></div></nav><div class="wrap rpage" id="rview"></div>';
  window.addEventListener('hashchange', function () { route(); window.scrollTo({ top: document.querySelector('.subnav').offsetTop - 60, behavior: 'smooth' }); });
  route();

  // 交互：展开详情、显示全部、时区切换
  document.getElementById('main').addEventListener('click', function (e) {
    var tzb = e.target.closest('[data-tz]');
    if (tzb) { tz = tzb.dataset.tz; localStorage.setItem(TZ_KEY, tz); route(); return; }
    var more = e.target.closest('[data-more]');
    if (more) {
      var tbl = document.getElementById(more.dataset.more);
      var open = tbl.classList.toggle('show-all');
      more.textContent = open ? X.collapse : X.showAll(tbl.querySelectorAll('tbody tr:not(.detail-row)').length);
      return;
    }
    if (e.target.closest('a')) return;
    var tr = e.target.closest('[data-expand]');
    if (tr && tr.nextElementSibling && tr.nextElementSibling.classList.contains('detail-row')) {
      tr.nextElementSibling.hidden = !tr.nextElementSibling.hidden; tr.classList.toggle('open'); return;
    }
    var tt = e.target.closest('[data-expand-team]');
    if (tt) { var mb = tt.parentNode.nextElementSibling; if (mb && mb.classList.contains('members')) { mb.hidden = !mb.hidden; tt.classList.toggle('open'); } }
  });
})();
