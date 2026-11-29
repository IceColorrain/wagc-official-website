/*
 * 公共布局：页头导航、页脚、演示控制面板，以及来源标签和开发标注。
 * 演示控制面板与开发标注是评审用的元信息，固定中文，不随站点语言切换；开发标注默认关闭。
 */
(function () {
  var P = window.PROTO, U = window.UI, st = P.state;

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }

  var NOTE = {
    data: ['数据驱动', '自动读取成绩/赛程数据，运营不可手改'],
    ops: ['运营可配', '后台编辑内容与生效时间，中英文分别填写'],
    fixed: ['模板固定', '按阶段模板开发时定死']
  };

  // 线性图标（feather 风格），只收录页面用到的几个
  var ICONS = {
    ticket: '<path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z"/><line x1="14" y1="7" x2="14" y2="17" stroke-dasharray="2 2"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
    pin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
    chart: '<line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    nav: '<polygon points="3 11 22 2 13 21 11 13 3 11"/>',
    play: '<circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/>',
    award: '<circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
    camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
    arrow: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>'
  };

  var PAGES = { home: 'index.html', news: 'news.html', notices: 'notices.html', results: 'results.html', standings: 'standings.html', visit: 'visit.html', media: 'media.html' };
  // 导航下拉：赛制、参赛名单、官方文件挂在「赛程成绩」下
  var SUBMENU = { results: [['results', 'results.html'], ['format', 'competition.html#format'], ['entries', 'competition.html#entries'], ['docs', 'competition.html#docs']] };

  window.LAYOUT = {
    esc: esc,
    PAGES: PAGES,
    icon: function (name, cls) {
      return '<svg class="ico ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + '</svg>';
    },
    src: function (code) {
      return '<span class="src src-' + code.toLowerCase() + '">' + esc(U.src[code]) + '</span>';
    },
    note: function (type, extra) {
      if (!st.notes) return '';
      var n = NOTE[type];
      return '<span class="proto-note proto-note-' + type + '" title="' + esc(n[1]) + '">' + n[0] + (extra ? ' · ' + esc(extra) : '') + '</span>';
    },
    fmtDate: function (d) {
      var m = parseInt(d.slice(5, 7), 10), day = parseInt(d.slice(8, 10), 10);
      if (P.lang === 'zh') return m + '月' + day + '日';
      return day + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1];
    },
    roundName: function (s) {
      var name = window.TERM(s.round);
      var disc = s.disc === 'MAG+WAG' ? '' : window.TERM(s.disc);
      if (P.lang === 'zh') return disc + name;
      return disc ? disc + ' – ' + name : name;
    },

    header: function (active) {
      var nav = ['home', 'news', 'notices', 'results', 'standings', 'visit', 'media'].map(function (k) {
        var link = '<a class="nav-link' + (k === active ? ' is-active' : '') + '" href="' + P.href(PAGES[k]) + '">' + esc(U.nav[k]) + (SUBMENU[k] ? '<span class="caret"></span>' : '') + '</a>';
        if (!SUBMENU[k]) return link;
        return '<div class="nav-item has-sub">' + link + '<div class="nav-sub">' + SUBMENU[k].map(function (it) {
          return '<a href="' + P.href(it[1]) + '">' + esc(U.navSub[it[0]]) + '</a>';
        }).join('') + '</div></div>';
      }).join('');
      var alert = '';
      if (st.alert && window.ALERTS[st.phase]) {
        var a = window.ALERTS[st.phase];
        var more = a.notice ? '<a class="alert-more" href="' + P.href('notices.html#' + a.notice) + '">' + esc(U.details) + ' →</a>' : '';
        alert = '<div class="alert-bar"><div class="wrap"><span class="alert-dot"></span>' + LAYOUT.src(a.src) + '<span>' + esc(P.t(a.text)) + '</span>' + more + LAYOUT.note('ops', '紧急通知条') + '</div></div>';
      }
      return '<div class="top">' + alert +
        '<header class="site-header"><div class="wrap header-inner">' +
        '<a class="brand" href="' + P.href('index.html') + '"><span class="logo">55</span><span class="brand-text"><strong>' + esc(U.siteName) + '</strong><small>' + esc(U.siteSub) + '</small></span></a>' +
        '<button class="nav-toggle" aria-label="menu" onclick="document.body.classList.toggle(\'nav-open\')">☰</button>' +
        '<nav class="site-nav">' + nav + '<button class="lang-btn" onclick="PROTO.switchLang(\'' + (P.lang === 'zh' ? 'en' : 'zh') + '\')">' + U.langSwitch + '</button></nav>' +
        '</div></header></div>';
    },

    footer: function () {
      var f = U.footer, h = P.href, n = U.nav;
      function col(title, links) {
        return '<div class="f-col"><h4>' + esc(title) + '</h4>' + links.map(function (l) { return '<a href="' + l[1] + '">' + esc(l[0]) + '</a>'; }).join('') + '</div>';
      }
      return '<footer class="site-footer"><div class="wrap">' +
        '<div class="f-grid">' +
        '<div class="f-brand"><span class="logo">55</span><div><strong>' + esc(U.siteName) + '</strong><p>' + esc(U.siteSub) + '</p><p>' + esc(U.venue) + '</p></div></div>' +
        col(U.footerCols.event, [[n.results, h('results.html')], [n.standings, h('standings.html')], [U.navSub.format, h('competition.html#format')], [U.docs, h('competition.html#docs')]]) +
        col(U.footerCols.visit, [[U.tiles.ticket, h('visit.html#ticket')], [U.visit.transport, h('visit.html#transport')], [U.visit.security, h('visit.html#security')], [U.visit.faq, h('visit.html#faq')]]) +
        col(U.footerCols.more, [[n.news, h('news.html')], [n.media, h('media.html')], [f.about, '#'], [f.contact, '#']].concat(st.notes ? [[f.glossary, h('glossary.html')]] : [])) +
        '</div>' +
        '<div class="f-bottom"><p>' + esc(f.dataNote) + ' ' + esc(f.broadcast) + '</p><p><a href="#">' + f.privacy + '</a> · <a href="#">' + f.copyright + '</a></p></div>' +
        '</div></footer>';
    },

    panel: function (showWagDone) {
      function btns(key, values, labels) {
        return values.map(function (v) {
          return '<button class="' + (st[key] === v ? 'on' : '') + '" data-set="' + key + '" data-val="' + v + '">' + labels[v] + '</button>';
        }).join('');
      }
      var zh = window.I18N.zh;
      var subs = P.SUBS[st.phase];
      return '<div class="proto-panel' + (st.panelOpen ? '' : ' closed') + '">' +
        '<div class="pp-head" data-toggle-panel><strong>演示控制</strong><span>' + (st.panelOpen ? '收起' : '展开') + '</span></div>' +
        '<div class="pp-body">' +
        '<div class="pp-row"><label>阶段</label><div class="seg">' + btns('phase', ['pre', 'during', 'post'], zh.phaseLabel) + '</div></div>' +
        (subs[0] !== 'none' ? '<div class="pp-row"><label>子状态</label><div class="seg">' + btns('sub', subs, zh.subLabel) + '</div></div>' : '') +
        (showWagDone && st.phase === 'during' && st.sub === 'live' ?
          '<div class="pp-row"><label>女子资格赛已完成 <b>' + st.wagDone + '</b>/10 组</label><input type="range" min="0" max="10" value="' + st.wagDone + '" data-range="wagDone"></div>' : '') +
        '<div class="pp-row"><label>语言</label><div class="seg"><button class="' + (P.lang === 'zh' ? 'on' : '') + '" data-lang="zh">中文</button><button class="' + (P.lang === 'en' ? 'on' : '') + '" data-lang="en">English</button></div></div>' +
        '<div class="pp-row pp-checks"><label><input type="checkbox" data-check="alert"' + (st.alert ? ' checked' : '') + '> 紧急通知条</label>' +
        '<label><input type="checkbox" data-check="notes"' + (st.notes ? ' checked' : '') + '> 开发标注</label></div>' +
        '<div class="pp-now">模拟当前时间：' + P.simNow().replace('T', ' ') + '（北京时间）</div>' +
        (st.notes ? '<div class="pp-legend"><span class="proto-note proto-note-data">数据驱动</span><span class="proto-note proto-note-ops">运营可配</span><span class="proto-note proto-note-fixed">模板固定</span></div>' : '') +
        '</div></div>';
    },

    mount: function (active, opts) {
      opts = opts || {};
      document.getElementById('header').innerHTML = LAYOUT.header(active);
      document.getElementById('footer').innerHTML = LAYOUT.footer();
      var holder = document.createElement('div');
      holder.innerHTML = LAYOUT.panel(opts.wagDone);
      document.body.appendChild(holder.firstChild);
      document.title = (opts.title ? opts.title + ' | ' : '') + U.siteName;

      // 首页页头叠在首屏大图上，滚动离开首屏后变为实色
      if (opts.overlay) {
        document.body.classList.add('has-overlay');
        var onScroll = function () { document.body.classList.toggle('scrolled', window.scrollY > 40); };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
      }

      document.body.addEventListener('click', function (e) {
        var b = e.target.closest('[data-set]');
        if (b) P.set(JSON.parse('{"' + b.dataset.set + '":"' + b.dataset.val + '"}'));
        var l = e.target.closest('[data-lang]');
        if (l && l.dataset.lang !== P.lang) P.switchLang(l.dataset.lang);
        if (e.target.closest('[data-toggle-panel]')) P.set({ panelOpen: !st.panelOpen });
      });
      document.body.addEventListener('change', function (e) {
        var c = e.target.closest('[data-check]');
        if (c) P.set(JSON.parse('{"' + c.dataset.check + '":' + c.checked + '}'));
        var r = e.target.closest('[data-range]');
        if (r) P.set(JSON.parse('{"' + r.dataset.range + '":' + parseInt(r.value, 10) + '}'));
      });
    }
  };
  var LAYOUT = window.LAYOUT;
})();
