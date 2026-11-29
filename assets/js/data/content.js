/*
 * 原型 mock 内容：新闻、公告、紧急通知。协会见 feds.js，成绩由 results-engine.js 生成。
 * 运动员与协会均为虚构，避免被理解为对真实赛果的预测。
 * src: WG = World Gymnastics（竞赛信息权威源）；LOC = 组委会；MEDIA = 媒体/各国协会。
 */
// 公告：与新闻分开的单一栏目；src 标注发布来源，cat 用于类别筛选。
// 竞赛规程、参赛名单、成绩册等正式文件另放在「赛事 > 官方文件」。
window.NOTICES = [
  { id: 'n0', src: 'LOC', cat: 'general', level: 'normal', date: '2027-02-10', title: { zh: '第55届世界体操锦标赛官方网站及社交媒体账号上线', en: 'Official website and social media channels launched' } },
  { id: 'n1b', src: 'WG', cat: 'competition', level: 'normal', date: '2027-04-30', title: { zh: '参赛资格路径及报名截止时间说明', en: 'Qualification pathway and entry deadlines' } },
  { id: 'n1', src: 'WG', cat: 'competition', level: 'normal', date: '2027-03-15', title: { zh: '第55届世界体操锦标赛竞赛规程（Directives）发布', en: 'Directives for the 55th Artistic Gymnastics World Championships published' } },
  { id: 'n2', src: 'LOC', cat: 'ticketing', level: 'important', date: '2027-05-20', title: { zh: '购票指引：本届门票统一在官方购票 App 实名销售', en: 'Ticketing: all tickets are sold via the official ticketing app' } },
  { id: 'n3', src: 'WG', cat: 'competition', level: 'normal', date: '2027-08-30', title: { zh: '参赛名单（Entry List）公布', en: 'Entry List published' } },
  { id: 'n4', src: 'LOC', cat: 'transport', level: 'normal', date: '2027-09-08', title: { zh: '东安湖体育公园观赛交通与停车指引', en: "Getting to Dong'an Lake Sports Park: transport & parking" } },
  { id: 'n5', src: 'LOC', cat: 'security', level: 'important', date: '2027-09-10', title: { zh: '场馆安检须知及禁带物品清单', en: 'Venue security & prohibited items' } },
  { id: 'n6', src: 'WG', cat: 'competition', level: 'normal', date: '2027-09-27', title: { zh: '资格赛分组抽签结果及出场顺序', en: 'Qualifications subdivisions draw & order of competition' } },
  { id: 'n7', src: 'LOC', cat: 'transport', level: 'important', date: '2027-09-30', title: { zh: '国庆假期期间场馆周边交通管制安排', en: 'Traffic control around the venue during the National Day holiday' } },
  { id: 'n8', src: 'WG', cat: 'competition', level: 'important', date: '2027-10-02', title: { zh: '赛程调整：女子资格赛第 9 组开赛时间调整为 18:00', en: "Schedule change: WAG Qualifications Subdivision 9 now starts at 18:00" }, affects: 'schedule' },
  { id: 'n9', src: 'WG', cat: 'competition', level: 'normal', date: '2027-10-04', title: { zh: '男子团体决赛替补变更', en: "MAG Team Final: reserve change" } },
  { id: 'n10', src: 'LOC', cat: 'venue', level: 'normal', date: '2027-10-06', title: { zh: '单项决赛日观众入场时间提前 30 分钟', en: 'Apparatus Finals: doors open 30 minutes earlier' } },
  { id: 'n11', src: 'WG', cat: 'competition', level: 'normal', date: '2027-10-09', title: { zh: '全部比赛正式成绩册（Results Book）发布', en: 'Official Results Book published' } },
  { id: 'n12', src: 'LOC', cat: 'venue', level: 'normal', date: '2027-10-10', title: { zh: '观众失物招领领取说明', en: 'Lost & found collection' } }
];

window.NEWS = [
  { id: 'w0b', img: 'news-bars', cat: 'news', src: 'WG', date: '2027-02-18', title: { zh: '成都世锦赛竞赛日程框架公布：十天决出 14 项世界冠军', en: 'Chengdu 2027 competition framework: 14 world titles over ten days' } },
  { id: 'w0', img: 'news-chengdu', cat: 'feature', src: 'LOC', date: '2027-03-05', title: { zh: '成都，准备好了：世锦赛城市氛围营造启动', en: 'Chengdu gets ready: city dressing for the Worlds begins' } },
  { id: 'w1', img: 'news-venue', cat: 'feature', src: 'LOC', date: '2027-04-12', title: { zh: '东安湖畔的"银色魔方"：走进世锦赛主场馆', en: "Inside the Worlds venue at Dong'an Lake" } },
  { id: 'w2', img: 'news-volunteers', cat: 'news', src: 'LOC', date: '2027-05-28', title: { zh: '世锦赛志愿者招募启动', en: 'Volunteer recruitment opens' } },
  { id: 'w3', img: 'news-chalk', cat: 'interview', src: 'MEDIA', date: '2027-08-18', title: { zh: '专访：资格赛为何是体操最难的一天', en: 'Interview: why Qualifications is the hardest day in gymnastics' } },
  { id: 'w4', img: 'news-vault', cat: 'news', src: 'WG', date: '2027-09-05', title: { zh: '成都世锦赛：通往洛杉矶 2028 的关键一站', en: 'Chengdu 2027: a key step on the road to LA28' } },
  { id: 'w5', img: 'news-bars', cat: 'feature', src: 'LOC', date: '2027-09-26', title: { zh: '各代表队陆续抵蓉，开启适应训练', en: 'Teams arrive in Chengdu for training' } },
  { id: 'w6', img: 'news-pommel', cat: 'news', src: 'LOC', date: '2027-10-02', title: { zh: '男子资格赛收官，团体前八出炉在即', en: 'MAG Qualifications wrap up' } },
  { id: 'w7', img: 'news-chengdu', cat: 'feature', src: 'MEDIA', date: '2027-10-03', title: { zh: '花絮：资格赛场边的成都味道', en: 'Behind the scenes: a taste of Chengdu at Qualifications' } },
  { id: 'w8', img: 'news-highbar', cat: 'news', src: 'LOC', date: '2027-10-06', title: { zh: '男子个人全能决赛：新科冠军诞生', en: 'MAG All-Around Final: a new world champion' } },
  { id: 'w9', img: 'hero-post', cat: 'news', src: 'LOC', date: '2027-10-09', title: { zh: '十天十四金：成都世锦赛全回顾', en: 'Ten days, 14 titles: Chengdu 2027 in review' } }
];

// 紧急通知条：运营可配，按阶段给一条示例
window.ALERTS = {
  pre: { src: 'LOC', text: { zh: '官方购票 App 将于 2027 年 7 月 1 日 10:00 开放实名购票', en: 'Ticket sales open on 1 July 2027, 10:00 CST in the official app' } },
  during: { src: 'LOC', text: { zh: '今日北广场入口临时调整，请由南广场安检口入场', en: 'Today the North Plaza entrance is closed; please enter via the South Plaza security gate' } },
  post: { src: 'LOC', text: { zh: '失物招领将于 10 月 20 日截止领取', en: 'Lost & found closes on 20 October' } }
};
