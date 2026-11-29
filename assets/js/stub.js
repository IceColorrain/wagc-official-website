/* 未完成栏目页：保留页头大图、导航和语言切换；计划内容只在开发标注模式下显示。 */
(function () {
  var P = window.PROTO, U = window.UI, L = window.LAYOUT;
  var page = document.body.dataset.page;
  var PLAN = {
    news: { nav: 'news', img: 'news-chalk', items: ['资讯 / 花絮 / 专访分类筛选', '来源标注（组委会 / 媒体 / World Gymnastics）', '新闻详情页、相关运动员与场次链接'] },
    notices: { nav: 'notices', img: 'hero-pre', items: ['单一公告列表：来源标签（World Gymnastics / 组委会）+ 类别筛选（竞赛、票务、交通、安检、场馆）', '重要程度、发布时间、生效时间', '公告与受影响页面双向链接（如赛程调整 → 赛程页"赛程已调整"）'] },
    schedule: { nav: 'competition', img: 'hero-pre', items: ['按日赛程：场次 → 分组，北京时间 / 我的时间切换', '赛制与晋级规则（团体 8 队、全能 24 人、单项 8 人、每协会限 2 人、替补 R1–R3）', '参赛名单（Entry List）', '官方文件：竞赛规程（Directives）、赛程、参赛名单、成绩册，对齐 FIG Live 的 General Files'] },
    results: { nav: 'results', img: 'news-vault', items: ['成绩首页：按日 → 场次 → 分组的状态列表', '资格赛结果：团体 / 全能 / 各单项 / LA28 奥运资格 多标签', '决赛结果、运动员页（跨所有晋级线汇总）、奖牌榜', 'D / E / 扣分 / 总分，跳马两跳；实时 → 待确认 → 正式、已调整'] },
    visit: { nav: 'visit', img: 'news-venue', items: ['购票指引（跳转官方购票 App，境外观众说明待确认）', '场馆与座区、交通与停车、安检与禁带物品', '无障碍服务、观赛礼仪（禁止闪光拍照等）、FAQ、城市指南'] },
    media: { nav: 'media', img: 'news-highbar', items: ['媒体注册状态与联系方式', '新闻通稿、发布会与混采区安排', '成绩册 PDF、官方图片库外链'] }
  };
  var p = PLAN[page];
  L.mount(p.nav, { title: U.nav[p.nav] });
  document.getElementById('main').innerHTML =
    '<section class="page-banner" style="background-image:url(assets/img/' + p.img + '.jpg)"><div class="hero-shade"></div><div class="wrap"><h1>' + L.esc(U.nav[p.nav]) + '</h1></div></section>' +
    '<div class="wrap page"><p class="empty-page">' + L.esc(U.stub) + '</p>' +
    (P.state.notes ? '<h2>计划内容</h2><ul class="rule-list">' + p.items.map(function (x) { return '<li>' + L.esc(x) + '</li>'; }).join('') + '</ul>' : '') + '</div>';
})();
