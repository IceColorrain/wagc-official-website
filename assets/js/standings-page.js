/*
 * 排名页（standings.html）：按比赛结构查看——资格赛排名（团体 / 全能 / 单项）、LA28 奥运资格、奖牌榜。
 * 路由：#qual/{MAG|WAG}/{team|AA|器械}、#oly/{MAG|WAG}、#medals。
 */
(function () {
  var R = window.RESULTS, Q = window.RUI, X = Q.X;

  // 默认：已有奖牌产生时看奖牌榜，否则看最近开赛项目的资格赛全能排名
  function defaultRoute() {
    if (R.medals().decided > 0) return ['medals'];
    return ['qual', R.qual('WAG').status !== 'upcoming' ? 'WAG' : 'MAG', 'AA'];
  }

  function route() {
    var parts = location.hash.replace(/^#/, '').split('/');
    if (['qual', 'oly', 'medals'].indexOf(parts[0]) < 0) parts = defaultRoute();
    var v = parts[0], G = parts[1] === 'WAG' ? 'WAG' : 'MAG', html;
    if (v === 'qual') html = Q.viewQual([G, parts[2] || 'AA']);
    else if (v === 'oly') html = Q.genderSeg('oly/{G}', G) + Q.olyView(G);
    else html = Q.viewMedals();
    var g = v === 'medals' ? 'MAG' : G;
    Q.subnav([['qual', X.stTabs.qual, 'qual/' + g + '/AA'], ['oly', X.stTabs.oly, 'oly/' + g], ['medals', X.stTabs.medals, 'medals']], v);
    document.getElementById('rview').innerHTML = html;
  }

  Q.shell('standings', X.page.standings, 'news-bars');
  route();
  Q.bind(document.getElementById('main'), route);
  window.addEventListener('hashchange', function () {
    route();
    var top = document.getElementById('subnav-wrap').offsetTop - 60;
    if (window.scrollY > top) window.scrollTo({ top: top, behavior: 'smooth' });
  });
})();
