/*
 * 观赛指南（visit.html）：单页分段，锚点 #ticket #venue #transport #security #access #etiquette #faq #city 与首页、公告中的链接对应。
 * 内容保持简短；日期、地点与规定为示意，以组委会正式发布为准。
 */
(function () {
  var P = window.PROTO, U = window.UI, L = window.LAYOUT;
  var esc = L.esc, today = P.simNow().slice(0, 10);
  var SALE = '2027-07-01';

  var X = {
    zh: {
      intro: '购票、交通、安检与现场须知',
      saleSoon: '7 月 1 日 10:00 开售', saleOpen: '门票销售中', saleOver: '本届比赛已结束',
      ticket: ['本届门票只在官方购票 App 实名销售，官网不售票', '每张门票对应一个场次，入场时核验身份证件', '境外观众购票方式另行公告'],
      venue: ['每个场次开赛前 60 分钟开放入场', '座区图随门票开售公布，购票时可选座区'],
      transport: ['建议乘坐地铁或接驳车，具体线路和站点赛前公布', '场馆周边停车位有限', '10 月 1 日—7 日 08:00—23:00 场馆周边交通管制'],
      security: ['入场须安检，请预留 30 分钟以上', '禁止携带：易燃易爆物品、管制刀具、自拍杆、无人机'],
      access: ['场馆设无障碍入口和轮椅席位', '轮椅席位请在购票 App 中选择'],
      etiquette: ['比赛进行中请勿使用闪光灯', '运动员完成动作前请保持安静，落地后再鼓掌', '请勿在通道和楼梯上停留拍摄'],
      faq: [
        ['儿童需要购票吗？', '儿童购票规则以官方购票 App 公布为准。'],
        ['中途离场后还能再进吗？', '原则上每张门票限入场一次，以现场规定为准。'],
        ['可以拍照吗？', '可以拍照，但不能使用闪光灯；比赛视频不得用于商业用途。']
      ],
      city: ['东安湖体育公园位于成都市区东部的龙泉驿区', '赛期恰逢国庆假期，酒店和交通请提前预订', '城市景点与美食推荐见成都文旅官方渠道'],
      notices: '最新交通、安检通知请看', note: '以上为示意内容，以组委会正式发布为准'
    },
    en: {
      intro: 'Tickets, getting there, security and what to know on the day',
      saleSoon: 'On sale 1 July, 10:00', saleOpen: 'Tickets on sale', saleOver: 'The Championships have ended',
      ticket: ['Tickets are sold by name in the official ticketing app only, not on this website', 'Each ticket is valid for one session; photo ID is checked at entry', 'Arrangements for overseas visitors will be announced separately'],
      venue: ['Doors open 60 minutes before each session', 'The seating plan is published when tickets go on sale; choose your area in the app'],
      transport: ['Take the metro or shuttle buses; routes and stops will be confirmed before the event', 'Parking near the venue is limited', 'Traffic control around the venue 1–7 Oct, 08:00–23:00'],
      security: ['Allow at least 30 minutes for security screening', 'Not allowed: flammables, knives, selfie sticks, drones'],
      access: ['Accessible entrances and wheelchair spaces are available', 'Book wheelchair spaces in the ticketing app'],
      etiquette: ['No flash photography during competition', 'Stay quiet while a gymnast is performing and applaud after the landing', 'Do not stop to take photos in aisles or on stairs'],
      faq: [
        ['Do children need a ticket?', 'Rules for children are set out in the official ticketing app.'],
        ['Can I leave and come back in?', 'In principle each ticket allows one entry; on-site rules apply.'],
        ['Can I take photos?', 'Yes, without flash. Competition video may not be used commercially.']
      ],
      city: ["Dong'an Lake Sports Park is in Longquanyi District, east of central Chengdu", 'The Championships coincide with the National Day holiday; book hotels and travel early', 'For sights and food, see the official Chengdu tourism channels'],
      notices: 'For the latest transport and security updates, see', note: 'Sample content; official LOC publications prevail'
    }
  }[P.lang];

  function list(items) { return '<ul class="rule-list">' + items.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>'; }
  function section(id, body, note) {
    return '<section class="v-sec" id="' + id + '"><h2>' + esc(U.visit[id]) + (note || '') + '</h2>' + body + '</section>';
  }

  function ticketBlock() {
    var phase = P.state.phase;
    var status = phase === 'post' ? X.saleOver : (today < SALE ? X.saleSoon : X.saleOpen);
    var cta = phase === 'post' || today < SALE ? '' : '<a class="btn btn-primary" href="#">' + esc(U.ticketCta) + ' ↗</a>';
    return '<section class="v-sec v-ticket" id="ticket"><div><h2>' + esc(U.visit.ticket) + L.note('ops', '开售状态按日期切换') + '</h2>' +
      '<p class="v-status">' + esc(status) + '</p>' + list(X.ticket) + '</div>' + cta + '</section>';
  }

  var faq = '<div class="v-faq">' + X.faq.map(function (q) {
    return '<details><summary>' + esc(q[0]) + '</summary><p>' + esc(q[1]) + '</p></details>';
  }).join('') + '</div>';

  var nav = ['ticket', 'venue', 'transport', 'security', 'access', 'etiquette', 'faq', 'city'].map(function (k) {
    return '<a href="#' + k + '">' + esc(U.visit[k]) + '</a>';
  }).join('');

  L.mount('visit', { title: U.nav.visit });
  document.getElementById('main').innerHTML =
    '<section class="page-banner page-banner-sm" style="background-image:url(assets/img/news-venue.jpg)"><div class="hero-shade"></div><div class="wrap"><h1>' + esc(U.visitTitle) + '</h1><p class="banner-sub">' + esc(X.intro) + '</p></div></section>' +
    '<nav class="subnav"><div class="wrap">' + nav + '</div></nav>' +
    '<div class="wrap rpage">' +
    '<p class="v-venue">' + L.icon('pin', 'ico-sm') + '<b>' + esc(U.venueName) + '</b><span class="muted">' + esc(U.venueAddr) + '</span></p>' +
    ticketBlock() +
    '<div class="v-grid">' +
    section('venue', list(X.venue)) +
    section('transport', list(X.transport)) +
    section('security', list(X.security)) +
    section('access', list(X.access)) +
    section('etiquette', list(X.etiquette)) +
    section('city', list(X.city)) +
    '</div>' +
    section('faq', faq) +
    '<p class="muted small v-foot">' + esc(X.notices) + ' <a href="' + P.href('notices.html') + '">' + esc(U.nav.notices) + ' →</a> · ' + esc(X.note) + L.note('ops', '各段内容后台编辑，中英文分别填写') + '</p>' +
    '</div>';

  // 内容由脚本渲染，带锚点进入时需要手动定位
  if (location.hash) {
    var target = document.getElementById(location.hash.slice(1));
    // 全局开启了平滑滚动，这里直接跳到位置
    if (target) target.scrollIntoView({ behavior: 'instant' });
  }
})();
