/*
 * 赛事信息页（competition.html）：导航「赛程成绩」下拉菜单中的一项，页面内用子 Tab 承载赛制、参赛名单、官方文件。
 * 路由：#format、#entries[/{MAG|WAG}]、#docs。
 */
(function () {
  var P = window.PROTO, L = window.LAYOUT, T = window.TERM, R = window.RESULTS, U = window.UI, Q = window.RUI;
  var X = Q.X, esc = L.esc, NOW = R.NOW, zh = P.lang === 'zh', lk = Q.lk;

  var C = {
    zh: {
      stats: [['10', '天', '9月29日—10月8日'], ['14', '个金牌项目', '男子 8 项 · 女子 6 项'], ['6 + 4', '项器械', '男子 6 项 · 女子 4 项']],
      flow: '晋级路线',
      q: ['资格赛', '全部运动员', '每队每个器械 4 人上场，取最好的 3 个分数计入团体成绩'],
      tf: ['团体决赛', '8 队', '每个器械 3 人上场，3 个分数全部计入'],
      aa: ['全能决赛', '24 人', '每协会最多 2 人'],
      af: ['单项决赛', '每项 8 人', '每协会最多 2 人'],
      oly: ['LA28 奥运资格', '奥运名额', '团体、个人、全能名额看资格赛，单项名额看单项决赛'],
      apps: '比赛器械', more: '详细规则',
      rules: [
        '每条晋级线都另设 3 名替补（R1–R3），决赛选手因伤病退出时依次递补。',
        '全能决赛只接受在资格赛完成全部器械的运动员。',
        '跳马单项决赛须在资格赛完成两跳，按两跳平均分排名；只跳一跳的不参与跳马决赛排名。',
        '每个器械的得分 = D 分（难度）+ E 分（完成，满分 10 分）− 扣分。',
        '比赛结束后可对 D 分提出申诉，改分后成绩旁会标注"已调整"。'
      ],
      basis: '依据 World Gymnastics 竞赛规程，以正式发布的竞赛规程（Directives）为准。',
      dates: { q: '10月1日—3日', tf: '男子 10月4日 · 女子 10月5日', aa: '10月6日', af: '10月7日—8日', oly: '名额分配说明' },
      entries: { notYet: '参赛名单将在报名截止后公布。', stats: function (n, m, w) { return n + ' 个协会 · 男子 ' + m + ' 人 · 女子 ' + w + ' 人'; },
        search: '搜索协会或运动员', team: '团体', ind: '个人', count: function (n) { return n + ' 人'; }, sub: function (n) { return '资格赛第 ' + n + ' 组'; },
        none: '没有找到匹配的协会或运动员', updated: '更新于 9月8日' },
      docCols: ['文件', '发布方', '更新日期', ''], pending: '待发布', daily: '每日更新'
    },
    en: {
      stats: [['10', 'days', '29 Sep – 8 Oct'], ['14', 'medal events', "8 men's · 6 women's"], ['6 + 4', 'apparatus', "6 men's · 4 women's"]],
      flow: 'How gymnasts qualify',
      q: ['Qualifications', 'All gymnasts', 'Four per team on each apparatus; the best three scores count'],
      tf: ['Team Final', '8 teams', 'Three per team on each apparatus; all three scores count'],
      aa: ['All-Around Final', '24 gymnasts', 'Max. 2 per NF'],
      af: ['Apparatus Finals', '8 per apparatus', 'Max. 2 per NF'],
      oly: ['LA28 Qualification', 'Quota places', 'Team, individual and All-Around places from Qualifications; apparatus places from the Apparatus Finals'],
      apps: 'Apparatus', more: 'Detailed rules',
      rules: [
        'Each final has three reserves (R1–R3) who replace withdrawn finalists in order.',
        'Only gymnasts who competed on every apparatus in Qualifications can qualify for the All-Around Final.',
        'Vault finalists must perform two vaults in Qualifications and are ranked on the average; gymnasts with one vault are not ranked.',
        'Each score = D Score (difficulty) + E Score (execution, out of 10) − penalties.',
        'Coaches may submit an inquiry on the D Score; changed scores are marked "adj.".'
      ],
      basis: 'Based on the World Gymnastics competition rules. The official Directives prevail.',
      dates: { q: '1–3 Oct', tf: 'Men 4 Oct · Women 5 Oct', aa: '6 Oct', af: '7–8 Oct', oly: 'How places are allocated' },
      entries: { notYet: 'The Entry List will be published after the entry deadline.', stats: function (n, m, w) { return n + ' federations · ' + m + ' men · ' + w + ' women'; },
        search: 'Search federation or gymnast', team: 'Team', ind: 'Individual', count: function (n) { return n + (n === 1 ? ' gymnast' : ' gymnasts'); }, sub: function (n) { return 'Qualifications subdivision ' + n; },
        none: 'No matching federation or gymnast', updated: 'Updated 8 Sep' },
      docCols: ['Document', 'Publisher', 'Updated', ''], pending: 'Not yet published', daily: 'Updated daily'
    }
  }[P.lang];

  // ---------- 赛制 ----------
  function formatView() {
    var stats = '<div class="fmt-stats">' + C.stats.map(function (s) { return '<div><b>' + s[0] + '</b><span>' + esc(s[1]) + '</span><small>' + esc(s[2]) + '</small></div>'; }).join('') + '</div>';
    function node(k, href, cls) {
      var n = C[k];
      return '<a class="fmt-node ' + (cls || '') + '" href="' + href + '"><small>' + esc(C.dates[k]) + '</small><h3>' + esc(n[0]) + '</h3><b>' + esc(n[1]) + '</b><p>' + esc(n[2]) + '</p></a>';
    }
    var flow = '<h2 class="sec-h">' + esc(C.flow) + '</h2><div class="fmt-flow">' + node('q', lk('results', 'day/2027-10-01'), 'fmt-q') +
      '<div class="fmt-arrows"></div><div class="fmt-outs">' + node('tf', lk('results', 'day/2027-10-04')) + node('aa', lk('results', 'day/2027-10-06')) + node('af', lk('results', 'day/2027-10-07')) +
      node('oly', lk('standings', 'oly/MAG'), 'fmt-oly') + '</div></div>';
    var apps = '<h2 class="sec-h">' + esc(C.apps) + '</h2><div class="fmt-apps">' + ['MAG', 'WAG'].map(function (G) {
      return '<div><span class="g-tag g-' + G + '">' + esc(X.gShort[G]) + '</span>' + R.APPS[G].map(function (a) { return '<span class="app-chip">' + esc(T(a)) + '</span>'; }).join('') + '</div>';
    }).join('') + '</div>';
    var rules = '<details class="fmt-rules"><summary>' + esc(C.more) + '</summary><ul>' + C.rules.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul></details>';
    return stats + flow + apps + rules + '<p class="muted small">' + esc(C.basis) + '</p>';
  }

  // ---------- 参赛名单 ----------
  function entriesView(G) {
    G = G === 'WAG' ? 'WAG' : 'MAG';
    if (NOW < '2027-09-01') return '<div class="notice-box">' + L.icon('users', 'ico-sm') + esc(C.entries.notYet) + '</div>';
    var E = C.entries;
    var stats = '<p class="ent-stats">' + esc(E.stats(Object.keys(window.FEDS).length, R.FIELD.MAG.length, R.FIELD.WAG.length)) + ' <span class="muted small">· ' + L.src('WG') + ' ' + esc(E.updated) + '</span></p>';
    var units = R.UNITS[G].slice().sort(function (a, b) { return a.nf < b.nf ? -1 : 1; });
    var list = units.map(function (u) {
      var names = u.members.map(function (g) { return g.name; }).join(' ');
      var key = (u.nf + ' ' + P.t(window.FEDS[u.nf]) + ' ' + window.FEDS[u.nf].en + ' ' + names).toLowerCase();
      return '<details class="nf-entry" data-key="' + esc(key) + '"><summary><b>' + u.nf + '</b><span class="nf-name">' + esc(P.t(window.FEDS[u.nf])) + '</span>' +
        '<span class="nf-tag' + (u.team ? ' is-team' : '') + '">' + esc(u.team ? E.team : E.ind) + '</span><span class="muted small nf-meta">' + esc(E.count(u.members.length)) + ' · ' + esc(E.sub(u.sub)) + '</span></summary>' +
        '<ul>' + u.members.map(function (g) {
          return '<li>' + Q.gLink(g) + '<span class="muted small">' + esc(g.role === 'AA' ? T('AA') : g.apps.map(function (a) { return T(a); }).join(zh ? '、' : ', ')) + '</span></li>';
        }).join('') + '</ul></details>';
    }).join('');
    return '<div class="ent-tools">' + Q.genderSeg('entries/{G}', G) + '<input class="ent-search" type="search" placeholder="' + esc(E.search) + '" data-search></div>' + stats +
      '<div class="ent-list">' + list + '</div><p class="notice-box ent-none" hidden>' + esc(E.none) + '</p>';
  }

  // ---------- 官方文件 ----------
  function docsView() {
    var D = [
      ['WG', { zh: '竞赛规程', en: 'Directives' }, '2027-03-20', true],
      ['WG', { zh: '赛程', en: 'Competition Schedule' }, '2027-05-10', true],
      ['WG', { zh: T('entryList', 'zh'), en: T('entryList', 'en') }, '2027-09-08', NOW >= '2027-09-01'],
      ['WG', { zh: '出场顺序', en: 'Start Lists' }, null, NOW >= '2027-09-28'],
      ['WG', { zh: T('resultsBook', 'zh'), en: T('resultsBook', 'en') }, '2027-10-09', NOW >= '2027-10-09'],
      ['LOC', { zh: '观众须知', en: 'Spectator Guide' }, '2027-05-20', true],
      ['LOC', { zh: '媒体指南', en: 'Media Guide' }, '2027-05-20', true]
    ];
    var rows = D.map(function (d) {
      var date = d[3] ? (d[2] ? L.fmtDate(d[2]) : C.daily) : '';
      return '<tr><td><span class="doc-name">' + L.icon('file', 'ico-sm') + '<b>' + esc(P.t(d[1])) + '</b></span></td><td>' + L.src(d[0]) + '</td><td class="muted">' + esc(date) + '</td><td class="num">' +
        (d[3] ? '<a class="btn-s" href="#">PDF</a>' : '<span class="muted small">' + esc(C.pending) + '</span>') + '</td></tr>';
    }).join('');
    return '<div class="tbl-scroll"><table class="board doc-table"><thead><tr>' + C.docCols.map(function (c, i) { return '<th' + (i === 3 ? ' class="num"' : '') + '>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows + '</tbody></table></div>';
  }

  function route() {
    var parts = location.hash.replace(/^#/, '').split('/'), v = parts[0];
    if (['format', 'entries', 'docs'].indexOf(v) < 0) v = 'format';
    var html = v === 'entries' ? entriesView(parts[1]) : (v === 'docs' ? docsView() : formatView());
    Q.subnav([['format', T('competitionFormat'), 'format'], ['entries', T('entryList'), 'entries'], ['docs', U.docs, 'docs']], v);
    document.getElementById('rview').innerHTML = html;
  }

  Q.shell('competition', X.page.competition, 'hero-pre');
  route();
  window.addEventListener('hashchange', function () {
    route();
    var top = document.getElementById('subnav-wrap').offsetTop - 60;
    if (window.scrollY > top) window.scrollTo({ top: top, behavior: 'smooth' });
  });

  // 参赛名单搜索：按协会代码、名称、运动员姓名过滤
  document.getElementById('main').addEventListener('input', function (e) {
    if (!e.target.matches('[data-search]')) return;
    var k = e.target.value.trim().toLowerCase(), shown = 0;
    document.querySelectorAll('.nf-entry').forEach(function (d) {
      var hit = !k || d.dataset.key.indexOf(k) >= 0;
      d.hidden = !hit; if (hit) shown++;
      d.open = !!k && hit;
    });
    document.querySelector('.ent-none').hidden = shown > 0;
  });
})();
