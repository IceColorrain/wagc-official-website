/*
 * 公告页（notices.html）：单一公告栏目。
 * 列表：生效中的公告置顶，按类别和发布方筛选；详情：关键信息在前，正文简短，并链接到受影响的场次和页面。
 * 路由：#list[/{类别|all}[/{WG|LOC|all}]]、#{公告id}。只显示发布时间不晚于演示时间的公告。
 */
(function () {
  var P = window.PROTO, U = window.UI, L = window.LAYOUT, T = window.TERM;
  var esc = L.esc, zh = P.lang === 'zh', NOW = P.simNow(), TODAY = NOW.slice(0, 10);

  var X = {
    zh: {
      title: '公告', all: '全部', pinned: '生效中', inEffect: '生效中', ended: '已结束', updated: '已更新',
      published: '发布于', updatedAt: '更新于', effective: '生效时间', related: '相关公告', allNotices: '全部公告', links: '相关页面', affects: '受影响的安排',
      back: '公告', more: '显示更多', less: '收起', none: '暂无符合条件的公告', count: function (n) { return '共 ' + n + ' 条'; },
      translated: '本公告译自 World Gymnastics 英文原文，如有出入以英文原文为准。', sub: function (n) { return '第 ' + n + ' 组'; },
      src: { all: '全部发布方' }
    },
    en: {
      title: 'Notices', all: 'All', pinned: 'In effect', inEffect: 'In effect', ended: 'Ended', updated: 'Updated',
      published: 'Published', updatedAt: 'Updated', effective: 'In effect', related: 'Related notices', allNotices: 'All notices', links: 'Related pages', affects: 'Affected sessions',
      back: 'Notices', more: 'Show more', less: 'Show less', none: 'No notices match these filters', count: function (n) { return n + (n === 1 ? ' notice' : ' notices'); },
      translated: '', sub: function (n) { return 'Subdivision ' + n; },
      src: { all: 'All publishers' }
    }
  }[P.lang];

  var CATS = ['competition', 'ticketing', 'transport', 'security', 'venue', 'general'];
  var LIST = window.NOTICES.filter(function (n) { return n.date <= TODAY; })
    .sort(function (a, b) { return (b.date + (b.time || '')) < (a.date + (a.time || '')) ? -1 : 1; });

  function inEffect(n) { return n.from && n.from <= NOW && NOW <= n.to; }
  function ended(n) { return n.to && NOW > n.to; }
  function isUpdated(n) { return n.updated && n.updated <= TODAY; }
  function range(n) {
    var a = L.fmtDate(n.from.slice(0, 10)), b = L.fmtDate(n.to.slice(0, 10));
    return a === b ? a : a + (zh ? '—' : ' – ') + b;
  }
  function tags(n) {
    return (U.level[n.level] ? '<span class="lv lv-' + n.level + '">' + esc(U.level[n.level]) + '</span>' : '') +
      // "生效中"标签用户反馈难以理解，暂不显示；生效时间段仍用于置顶和置顶卡片上的生效时间
      (isUpdated(n) ? '<span class="nt">' + esc(X.updated) + '</span>' : '');
  }

  // ---------- 列表 ----------
  function listView(cat, src) {
    cat = CATS.indexOf(cat) >= 0 ? cat : 'all';
    src = src === 'WG' || src === 'LOC' ? src : 'all';
    var pinned = LIST.filter(inEffect).slice(0, 3);
    var pins = pinned.length ? '<div class="pin-row">' + pinned.map(function (n) {
      return '<a class="pin-card lvl-' + n.level + '" href="#' + n.id + '"><div class="pin-top">' + tags(n) + '<span class="ncat">' + esc(U.noticeCat[n.cat]) + '</span></div>' +
        '<h3>' + esc(P.t(n.title)) + '</h3><small>' + esc(X.effective) + ' ' + esc(range(n)) + '</small></a>';
    }).join('') + '</div>' : '';

    var bySrc = LIST.filter(function (n) { return src === 'all' || n.src === src; });
    var chips = '<div class="chips">' + ['all'].concat(CATS).filter(function (c) { return c === 'all' || bySrc.some(function (n) { return n.cat === c; }); }).map(function (c) {
      var k = c === 'all' ? bySrc.length : bySrc.filter(function (n) { return n.cat === c; }).length;
      return '<a class="chip' + (c === cat ? ' on' : '') + '" href="#list/' + c + '/' + src + '">' + esc(c === 'all' ? X.all : U.noticeCat[c]) + ' <small>' + k + '</small></a>';
    }).join('') + '</div>';
    var seg = '<div class="seg-tabs seg-sm">' + ['all', 'WG', 'LOC'].map(function (s) {
      return '<a class="' + (s === src ? 'on' : '') + '" href="#list/' + cat + '/' + s + '">' + esc(s === 'all' ? X.src.all : U.src[s]) + '</a>';
    }).join('') + '</div>';

    var rows = bySrc.filter(function (n) { return cat === 'all' || n.cat === cat; });
    var LIMIT = 12;
    var list = rows.length ? '<ul class="notice-list notice-list-full" id="nlist">' + rows.map(function (n, i) {
      return '<li class="' + (i >= LIMIT ? 'is-more' : '') + (ended(n) ? ' is-ended' : '') + '"><time>' + L.fmtDate(n.date) + '</time><span class="ncat">' + esc(U.noticeCat[n.cat]) + '</span>' +
        '<a href="#' + n.id + '">' + tags(n) + esc(P.t(n.title)) + '</a>' + L.src(n.src) + '</li>';
    }).join('') + '</ul>' + (rows.length > LIMIT ? '<button class="btn-more" data-more-notices>' + esc(X.more) + '</button>' : '')
      : '<div class="notice-box">' + esc(X.none) + '</div>';

    return pins + '<div class="n-tools">' + chips + seg + '</div><p class="muted small n-count">' + esc(X.count(rows.length)) + '</p>' + list;
  }

  // ---------- 详情 ----------
  function affectLink(a) {
    if (a.session) {
      var s = window.SCHEDULE.filter(function (x) { return x.id === a.session; })[0];
      var href = s.round === 'qualifications' && a.sub ? 'results.html#session/' + s.id + '/' + a.sub : 'results.html#day/' + s.date;
      return [L.fmtDate(s.date) + ' ' + L.roundName(s) + (a.sub ? (zh ? ' ' : ' · ') + X.sub(a.sub) : ''), href];
    }
    var p = a.final.split('-'), round = p[1] === 'TF' ? 'teamFinal' : (p[1] === 'AA' ? 'aaFinal' : 'apparatusFinals');
    return [L.roundName({ disc: p[0], round: round }), 'results.html#final/' + p[0] + '/' + p[1]];
  }

  function detailView(n) {
    var meta = '<p class="nd-meta muted">' + esc(X.published) + ' ' + L.fmtDate(n.date) + ' ' + esc(n.time || '') +
      (isUpdated(n) ? ' · ' + esc(X.updatedAt) + ' ' + L.fmtDate(n.updated) + (n.updateNote ? (zh ? '：' : ': ') + esc(P.t(n.updateNote)) : '') : '') + '</p>';
    var facts = (n.facts || []).slice();
    if (n.from && !facts.length) facts.push([{ zh: X.effective, en: X.effective }, range(n)]);
    var dl = facts.length ? '<dl class="nd-facts">' + facts.map(function (f) { return '<div><dt>' + esc(P.t(f[0])) + '</dt><dd>' + esc(P.t(f[1])) + '</dd></div>'; }).join('') + '</dl>' : '';
    var body = (n.body || []).map(function (b) { return '<p>' + esc(P.t(b)) + '</p>'; }).join('');
    var aff = (n.affects || []).map(function (a) { var l = affectLink(a); return '<a class="nd-link nd-aff" href="' + P.href(l[1]) + '"><span>' + esc(l[0]) + '</span>' + L.icon('arrow', 'ico-sm') + '</a>'; }).join('');
    var links = (n.links || []).map(function (l) { return '<a class="nd-link" href="' + P.href(l.href) + '"><span>' + esc(P.t(l.label)) + '</span>' + L.icon('arrow', 'ico-sm') + '</a>'; }).join('');
    var tr = zh && n.src === 'WG' && X.translated ? '<p class="nd-tr small muted">' + esc(X.translated) + '</p>' : '';

    var related = LIST.filter(function (x) { return x.cat === n.cat && x.id !== n.id; }).slice(0, 4);
    var aside = '<aside class="nd-aside"><h3>' + esc(X.related) + '</h3>' + (related.length ? related.map(function (x) {
      return '<a href="#' + x.id + '"><time>' + L.fmtDate(x.date) + '</time><span>' + esc(P.t(x.title)) + '</span></a>';
    }).join('') : '<p class="muted small">—</p>') + '<a class="nd-all" href="#list">' + esc(X.allNotices) + ' →</a></aside>';

    return '<a class="back" href="#list">← ' + esc(X.back) + '</a><div class="nd-grid"><article class="nd-main">' +
      '<div class="nd-tags"><span class="ncat">' + esc(U.noticeCat[n.cat]) + '</span>' + L.src(n.src) + tags(n) + (ended(n) ? '<span class="nt">' + esc(X.ended) + '</span>' : '') + '</div>' +
      '<h1>' + esc(P.t(n.title)) + '</h1>' + meta + dl + '<div class="nd-body">' + body + '</div>' +
      (aff ? '<h3 class="nd-h">' + esc(X.affects) + '</h3><div class="nd-links">' + aff + '</div>' : '') +
      (links ? '<h3 class="nd-h">' + esc(X.links) + '</h3><div class="nd-links">' + links + '</div>' : '') + tr +
      '</article>' + aside + '</div>';
  }

  function route() {
    var parts = location.hash.replace(/^#/, '').split('/');
    var n = LIST.filter(function (x) { return x.id === parts[0]; })[0];
    document.getElementById('nview').innerHTML = n ? detailView(n) : listView(parts[1], parts[2]);
    document.title = (n ? P.t(n.title) + ' | ' : X.title + ' | ') + U.siteName;
  }

  L.mount('notices', { title: X.title });
  document.getElementById('main').innerHTML =
    '<section class="page-banner page-banner-sm" style="background-image:url(assets/img/hero-pre.jpg)"><div class="hero-shade"></div><div class="wrap"><h1>' + esc(X.title) + '</h1></div></section>' +
    '<div class="wrap rpage" id="nview"></div>';
  route();
  window.addEventListener('hashchange', function () {
    route();
    var top = document.getElementById('nview').offsetTop - 90;
    if (window.scrollY > top) window.scrollTo({ top: top, behavior: 'smooth' });
  });
  document.getElementById('main').addEventListener('click', function (e) {
    var b = e.target.closest('[data-more-notices]');
    if (!b) return;
    var open = document.getElementById('nlist').classList.toggle('show-all');
    b.textContent = open ? X.less : X.more;
  });
})();
