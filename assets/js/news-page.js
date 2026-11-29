/*
 * 新闻栏目（news.html）：hash 路由，#cat/{news|feature|interview} 为分类列表，#{新闻 id} 为详情。
 * 只显示发布日期不晚于模拟当前时间的新闻，与首页新闻模块一致。
 */
(function () {
  var P = window.PROTO, U = window.UI, L = window.LAYOUT, T = window.TERM, R = window.RESULTS;
  var esc = L.esc, N = U.newsPage, zhLang = P.lang === 'zh';
  var today = P.simNow().slice(0, 10);
  var CATS = ['news', 'feature', 'interview'];

  var published = window.NEWS.filter(function (n) { return n.date <= today; })
    .sort(function (a, b) { return a.date < b.date ? 1 : -1; });

  function img(name) { return 'assets/img/' + name + '.jpg'; }
  function byId(list, id) { return list.filter(function (x) { return x.id === id; })[0]; }
  function meta(n) {
    return '<div class="na-meta"><span class="cat">' + esc(U.newsCat[n.cat]) + '</span>' + L.src(n.src) + '<time>' + L.fmtDate(n.date) + '</time></div>';
  }

  // ---------- 列表 ----------
  function card(n) {
    return '<a class="nc" href="#' + n.id + '"><div class="nc-img" style="background-image:url(' + img(n.img) + ')"></div>' +
      '<div class="nc-body">' + meta(n) + '<h3>' + esc(P.t(n.title)) + '</h3><p>' + esc(P.t(n.sum)) + '</p></div></a>';
  }

  function listView(cat) {
    var list = cat ? published.filter(function (n) { return n.cat === cat; }) : published;
    var chips = [['', U.all, published.length]].concat(CATS.map(function (c) {
      return [c, U.newsCat[c], published.filter(function (n) { return n.cat === c; }).length];
    })).map(function (c) {
      return '<a class="chip' + (c[0] === (cat || '') ? ' on' : '') + '" href="#' + (c[0] ? 'cat/' + c[0] : '') + '">' + esc(c[1]) + ' <small>' + c[2] + '</small></a>';
    }).join('');
    var bar = '<div class="news-bar"><div class="chips">' + chips + '</div>' +
      '<p class="news-hint">' + esc(N.noticeHint) + ' <a href="' + P.href('notices.html') + '">' + esc(U.nav.notices) + ' ' + L.icon('arrow', 'ico-sm') + '</a></p></div>';
    if (!list.length) return bar + '<p class="empty-page">' + esc(N.empty) + '</p>';

    var lead = list[0];
    var leadHtml = '<a class="news-lead" href="#' + lead.id + '"><div class="nl-img" style="background-image:url(' + img(lead.img) + ')"></div>' +
      '<div class="nl-body">' + meta(lead) + '<h2>' + esc(P.t(lead.title)) + '</h2><p>' + esc(P.t(lead.sum)) + '</p></div></a>';
    return bar + '<p class="muted small news-count">' + esc(N.count(list.length)) + L.note('ops', '置顶为最新一篇，可人工指定推荐位') + '</p>' +
      leadHtml + '<div class="news-grid">' + list.slice(1).map(card).join('') + '</div>';
  }

  // ---------- 详情 ----------
  function finalName(G, ev) {
    var round = T(ev === 'TF' ? 'teamFinal' : 'aaFinal');
    return zhLang ? T(G) + round : T(G) + ' – ' + round;
  }

  // 相关链接对应赛程成绩页路由：资格赛 #session/{场次id}，其他场次 #day/{日期}，决赛 #final/{G}/{TF|AA}，运动员 #athlete/{id}
  function relItem(r) {
    var kind = r.k, label, href, extra = '';
    if (r.k === 'session') {
      var s = byId(window.SCHEDULE, r.id);
      label = L.roundName(s);
      extra = L.fmtDate(s.date) + ' ' + s.start;
      href = P.href('results.html#' + (s.round === 'qualifications' ? 'session/' + s.id : 'day/' + s.date));
    } else if (r.k === 'final' || r.k === 'champ') {
      var f = R.final(r.G, r.ev);
      var decided = f.status === 'unofficial' || f.status === 'official';
      if (r.k === 'champ') {
        // 冠军由成绩数据生成，决出之前不显示
        if (!decided || !f.rows.length) return '';
        var g = f.rows[0].g;
        label = g.name + ' (' + g.nf + ')';
        extra = finalName(r.G, r.ev) + ' · ' + N.champion;
        href = P.href('results.html#athlete/' + g.id);
      } else {
        label = finalName(r.G, r.ev);
        extra = L.fmtDate(f.session.date);
        href = P.href('results.html#final/' + r.G + '/' + r.ev);
      }
    } else if (r.k === 'notice') {
      var n = byId(window.NOTICES, r.id);
      if (!n || n.date > today) return '';
      label = P.t(n.title);
      extra = L.fmtDate(n.date);
      href = P.href('notices.html#' + n.id);
    } else {
      label = P.t(r.label);
      href = P.href(r.href);
    }
    return '<li><a href="' + href + '"><span class="rel-kind">' + esc(N.relKind[kind]) + '</span><span class="rel-text"><b>' + esc(label) + '</b>' +
      (extra ? '<small>' + esc(extra) + '</small>' : '') + '</span>' + L.icon('arrow', 'ico-sm') + '</a></li>';
  }

  function detailView(n) {
    var back = '<a class="back" href="#">← ' + esc(N.back) + '</a>';
    if (!n) return back + '<p class="empty-page">' + esc(N.notFound) + '</p>';

    var rel = (n.rel || []).map(relItem).join('');
    var hasChamp = (n.rel || []).some(function (r) { return r.k === 'champ'; });
    // 更多新闻：优先同分类，不足时用最新的补齐
    var others = published.filter(function (x) { return x.id !== n.id; });
    var more = others.filter(function (x) { return x.cat === n.cat; }).concat(others.filter(function (x) { return x.cat !== n.cat; })).slice(0, 3);

    var article = '<article class="na">' + meta(n) + L.note('ops', '正文与配图中英文分别编辑') +
      '<h1>' + esc(P.t(n.title)) + '</h1><p class="na-lead">' + esc(P.t(n.sum)) + '</p>' +
      '<div class="na-img" style="background-image:url(' + img(n.img) + ')"></div>' +
      '<div class="na-body">' + P.t(n.body).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div>' +
      (n.src === 'MEDIA' ? '<p class="na-disclaimer">' + esc(N.mediaNote) + '</p>' : '') +
      '<p class="na-pub muted small">' + esc(N.publisher + U.src[n.src]) + '</p></article>';
    var side = '<aside class="na-side">' +
      (rel ? '<div class="na-box"><h3>' + esc(N.related) + (hasChamp ? L.note('data', '运动员由成绩数据生成') : '') + '</h3><ul class="rel-list">' + rel + '</ul></div>' : '') +
      (more.length ? '<div class="na-box"><h3>' + esc(N.moreNews) + '</h3>' + more.map(function (x) {
        return '<a class="news-item news-item-sm" href="#' + x.id + '"><div class="ni-img" style="background-image:url(' + img(x.img) + ')"></div>' +
          '<div class="ni-body"><span class="cat">' + esc(U.newsCat[x.cat]) + '</span><h3>' + esc(P.t(x.title)) + '</h3><time>' + L.fmtDate(x.date) + '</time></div></a>';
      }).join('') + '</div>' : '') + '</aside>';
    return back + '<div class="na-grid">' + article + side + '</div>';
  }

  // ---------- 路由 ----------
  function route() {
    var parts = location.hash.replace(/^#/, '').split('/');
    var isList = !parts[0] || parts[0] === 'cat';
    var banner = document.getElementById('news-banner');
    banner.hidden = !isList;
    var html;
    if (isList) html = listView(CATS.indexOf(parts[1]) >= 0 ? parts[1] : '');
    else {
      var n = byId(published, parts[0]);
      html = detailView(n);
      document.title = (n ? P.t(n.title) + ' | ' : '') + U.nav.news + ' | ' + U.siteName;
    }
    if (isList) document.title = U.nav.news + ' | ' + U.siteName;
    document.getElementById('nview').innerHTML = html;
  }

  L.mount('news', { title: U.nav.news });
  document.getElementById('main').innerHTML =
    '<section class="page-banner page-banner-sm" id="news-banner" style="background-image:url(' + img('news-chalk') + ')"><div class="hero-shade"></div><div class="wrap"><h1>' + esc(U.nav.news) + '</h1><p class="banner-sub">' + esc(N.intro) + '</p></div></section>' +
    '<div class="wrap page news-page" id="nview"></div>';
  route();
  window.addEventListener('hashchange', function () { route(); window.scrollTo(0, 0); });
})();
