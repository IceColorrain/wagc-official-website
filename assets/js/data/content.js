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

// 新闻：资讯 / 花絮 / 专访，与公告物理隔离。正文中英文分别编辑（运营可配）。
// rel 为相关链接：session = 赛程中的场次；final = 决赛成绩；champ = 该决赛冠军（由成绩数据生成，决出后才显示）；
// notice = 公告；page = 站内页面。
window.NEWS = [
  { id: 'w0b', img: 'news-bars', cat: 'news', src: 'WG', date: '2027-02-18',
    title: { zh: '成都世锦赛竞赛日程框架公布：十天决出 14 项世界冠军', en: 'Chengdu 2027 competition framework: 14 world titles over ten days' },
    sum: { zh: '世锦赛将于 2027 年 9 月 29 日至 10 月 8 日举行，先进行资格赛，随后是团体决赛、个人全能决赛和单项决赛。', en: 'The Championships run from 29 September to 8 October 2027: Qualifications first, then the Team, All-Around and Apparatus Finals.' },
    body: {
      zh: ['World Gymnastics 公布了第55届世界体操锦标赛的竞赛日程框架。本届比赛在成都东安湖体育公园多功能体育馆举行，只设竞技体操项目，男子和女子共决出 14 项世界冠军。',
        '赛程按"资格赛 → 团体决赛 / 个人全能决赛 → 单项决赛"的顺序进行。所有决赛的参赛者都从资格赛产生，资格赛会同时产生团体、全能和各单项的晋级名单。',
        '分组安排和具体出场时间将在赛前公布，以 World Gymnastics 正式发布的竞赛日程为准。'],
      en: ['World Gymnastics has published the competition framework for the 55th Artistic Gymnastics World Championships. Held at the Dong\'an Lake Multi-purpose Pavilion in Chengdu, the Championships feature artistic gymnastics only, with 14 world titles across the men\'s and women\'s programmes.',
        'The order is Qualifications, then the Team and All-Around Finals, then the Apparatus Finals. Every final is filled from Qualifications, which produce the team, All-Around and apparatus rankings at the same time.',
        'Subdivisions and start times will be confirmed before the event; the official World Gymnastics competition schedule prevails.']
    },
    rel: [{ k: 'session', id: 'q-mag-1' }, { k: 'session', id: 'tf-mag' }, { k: 'session', id: 'af-1' }] },

  { id: 'w0', img: 'news-chengdu', cat: 'feature', src: 'LOC', date: '2027-03-05',
    title: { zh: '成都，准备好了：世锦赛城市氛围营造启动', en: 'Chengdu gets ready: city dressing for the Worlds begins' },
    sum: { zh: '主题景观、地铁站导视和街头装饰陆续亮相，城市以体操元素迎接世界各地的观众。', en: 'Themed installations, metro wayfinding and street dressing are appearing across the city ahead of the Worlds.' },
    body: {
      zh: ['组委会宣布启动世锦赛城市氛围营造工作。首批主题景观已在天府广场、春熙路和东安湖周边落地，地铁站将陆续增加双语导视。',
        '组委会表示，城市氛围营造将持续到赛事结束，并结合国庆假期推出观赛与文旅联动活动，具体安排将另行公布。'],
      en: ['The LOC has launched the city dressing programme for the World Championships. The first themed installations are up at Tianfu Square, Chunxi Road and around Dong\'an Lake, with bilingual signage coming to metro stations.',
        'City dressing will continue until the end of the Championships, alongside visitor activities during the National Day holiday. Details will be announced separately.']
    },
    rel: [{ k: 'page', href: 'visit.html#city', label: { zh: '城市指南', en: 'Discover Chengdu' } }] },

  { id: 'w1', img: 'news-venue', cat: 'feature', src: 'LOC', date: '2027-04-12',
    title: { zh: '东安湖畔的"银色魔方"：走进世锦赛主场馆', en: "Inside the Worlds venue at Dong'an Lake" },
    sum: { zh: '东安湖体育公园多功能体育馆将承担全部比赛，场馆正按体操赛事要求完成场地与观众区调整。', en: "The Dong'an Lake Multi-purpose Pavilion will host every session, with the field of play and seating being adapted for gymnastics." },
    body: {
      zh: ['世锦赛全部比赛都将在东安湖体育公园多功能体育馆进行。场馆位于成都市龙泉驿区，曾承办多项国际赛事。',
        '为满足竞技体操比赛要求，场馆将搭建比赛台和热身馆，并调整观众座区视线。观众交通、入场与安检安排将在观赛指南中陆续发布。'],
      en: ['Every session of the Championships will take place at the Dong\'an Lake Multi-purpose Pavilion in Longquanyi, Chengdu, a venue with a record of hosting international events.',
        'A competition podium and warm-up hall will be installed, and sightlines in the seating bowl adjusted for gymnastics. Transport, entry and security information will be published in the visitor guide.']
    },
    rel: [{ k: 'page', href: 'visit.html#venue', label: { zh: '场馆与座区', en: 'Venue & seating' } }, { k: 'notice', id: 'n4' }, { k: 'notice', id: 'n5' }] },

  { id: 'w2', img: 'news-volunteers', cat: 'news', src: 'LOC', date: '2027-05-28',
    title: { zh: '世锦赛志愿者招募启动', en: 'Volunteer recruitment opens' },
    sum: { zh: '组委会面向社会招募赛会志愿者，岗位涵盖观众服务、语言服务、竞赛支持和媒体运行。', en: 'The LOC is recruiting volunteers for spectator services, language services, competition support and media operations.' },
    body: {
      zh: ['第55届世界体操锦标赛赛会志愿者招募正式启动。志愿者将在观众服务、语言服务、竞赛支持、媒体运行等岗位为赛事提供服务。',
        '报名人员需年满 18 周岁，能保证赛期全程在岗；具备外语能力者优先。报名方式和培训安排以组委会后续通知为准。'],
      en: ['Recruitment of volunteers for the 55th Artistic Gymnastics World Championships is now open, covering spectator services, language services, competition support and media operations.',
        'Applicants must be 18 or older and available for the full event period; language skills are an advantage. Application and training details will follow from the LOC.']
    },
    rel: [] },

  { id: 'w3', img: 'news-chalk', cat: 'interview', src: 'MEDIA', date: '2027-08-18',
    title: { zh: '专访：资格赛为何是体操最难的一天', en: 'Interview: why Qualifications is the hardest day in gymnastics' },
    sum: { zh: '一位资深国际级教练谈资格赛：一套动作同时决定团体、全能、单项多条晋级线，还要面对"每协会限 2 人"。', en: 'A veteran international coach explains why one routine in Qualifications can decide team, All-Around and apparatus places at once.' },
    body: {
      zh: ['"在资格赛里，你的每一套动作都同时在为好几张榜单计分。"这位执教二十余年的教练这样形容体操资格赛。',
        '团体决赛、个人全能决赛和单项决赛的名额都在资格赛决定。全能和单项决赛每个协会最多 2 人，一名排名靠前的运动员也可能因为队友分数更高而无缘决赛。',
        '"所以资格赛没有保守的选择。决赛可以重新开始，资格赛只有一次。"'],
      en: ['"In Qualifications, every routine counts towards several rankings at once," says the coach, who has more than twenty years of experience on the international circuit.',
        'Team Final, All-Around Final and Apparatus Final places are all decided in Qualifications. With a limit of two gymnasts per federation in the All-Around and Apparatus Finals, a high-ranked gymnast can still miss out if two teammates score higher.',
        '"So there is no safe option in Qualifications. Finals are a fresh start; Qualifications happen once."']
    },
    rel: [{ k: 'session', id: 'q-mag-1' }, { k: 'session', id: 'q-wag-1' }] },

  { id: 'w4', img: 'news-vault', cat: 'news', src: 'WG', date: '2027-09-05',
    title: { zh: '成都世锦赛：通往洛杉矶 2028 的关键一站', en: 'Chengdu 2027: a key step on the road to LA28' },
    sum: { zh: '本届世锦赛将产生 LA28 奥运会竞技体操的团体、个人、全能和单项名额。', en: 'Chengdu 2027 will allocate team, individual, All-Around and apparatus quota places for LA28.' },
    body: {
      zh: ['根据 World Gymnastics LA28 竞技体操资格体系（2026-01-31 版），成都世锦赛是奥运资格的重要赛事。',
        '团体与个人名额依据资格赛团体排名分配（已在 2026 鹿特丹世锦赛获得资格的 3 队除外）；全能名额依据资格赛全能排名按人名分配；单项名额依据各单项决赛结果产生。',
        '最终名额以 World Gymnastics 正式公布为准。'],
      en: ['Under the World Gymnastics LA28 Qualification System for artistic gymnastics (version of 31 January 2026), Chengdu 2027 is a key qualification event.',
        'Team and individual places come from the team ranking of Qualifications (excluding the three teams already qualified at Rotterdam 2026); All-Around places are allocated by name from the All-Around ranking; apparatus places come from the Apparatus Finals.',
        'Final allocations are subject to official confirmation by World Gymnastics.']
    },
    rel: [{ k: 'notice', id: 'n1b' }, { k: 'session', id: 'q-mag-1' }] },

  { id: 'w5', img: 'news-bars', cat: 'feature', src: 'LOC', date: '2027-09-26',
    title: { zh: '各代表队陆续抵蓉，开启适应训练', en: 'Teams arrive in Chengdu for training' },
    sum: { zh: '首批代表队已抵达成都，在训练馆开始适应训练；台上训练将于 9 月 29 日开始。', en: 'The first teams have arrived and begun training; Podium Training starts on 29 September.' },
    body: {
      zh: ['随着赛期临近，各代表队陆续抵达成都。组委会在机场和酒店设置了接待点，并安排专线车辆往返酒店、训练馆和比赛场馆。',
        '男子和女子台上训练分别于 9 月 29 日和 30 日进行，随后 10 月 1 日开始资格赛。'],
      en: ['With the Championships approaching, teams are arriving in Chengdu. The LOC has set up welcome desks at the airport and hotels, with shuttles between hotels, the training hall and the venue.',
        'Men\'s and women\'s Podium Training take place on 29 and 30 September, followed by Qualifications from 1 October.']
    },
    rel: [{ k: 'session', id: 'pt-mag' }, { k: 'session', id: 'q-mag-1' }, { k: 'notice', id: 'n6' }] },

  { id: 'w6', img: 'news-pommel', cat: 'news', src: 'LOC', date: '2027-10-02',
    title: { zh: '男子资格赛收官，团体前八出炉在即', en: 'MAG Qualifications wrap up' },
    sum: { zh: '男子资格赛 8 个分组全部结束，团体决赛 8 队和全能、单项决赛名单待裁判长确认后公布。', en: 'All eight MAG subdivisions are complete; Team, All-Around and Apparatus Final qualifiers are pending confirmation.' },
    body: {
      zh: ['10 月 2 日下午，男子资格赛最后一个分组比赛结束。两天里，各协会运动员共完成 8 个分组的比赛。',
        '资格赛团体排名前 8 的队伍晋级团体决赛，全能前 24 名、各单项前 8 名晋级相应决赛（每协会限 2 人）。正式晋级名单以 World Gymnastics 发布的正式成绩为准。'],
      en: ['The final MAG subdivision finished on the afternoon of 2 October, completing eight subdivisions over two days.',
        'The top eight teams advance to the Team Final, with the top 24 to the All-Around Final and the top eight on each apparatus to the Apparatus Finals (max. two per federation). Qualifiers are confirmed by World Gymnastics official results.']
    },
    rel: [{ k: 'session', id: 'q-mag-2' }, { k: 'final', G: 'MAG', ev: 'TF' }] },

  { id: 'w7', img: 'news-chengdu', cat: 'feature', src: 'MEDIA', date: '2027-10-03',
    title: { zh: '花絮：资格赛场边的成都味道', en: 'Behind the scenes: a taste of Chengdu at Qualifications' },
    sum: { zh: '盖碗茶、熊猫玩偶和川剧变脸：资格赛间隙，各国运动员和观众感受成都。', en: 'Tea, pandas and face-changing: athletes and fans soak up Chengdu between sessions.' },
    body: {
      zh: ['女子资格赛间隙，场馆外的城市展示区排起了长队。不少外国观众第一次尝试盖碗茶，也有运动员在混采区展示刚收到的熊猫玩偶。',
        '"这里的观众很懂体操，落地稳了就会鼓掌。"一位随队记者说。'],
      en: ['Between WAG Qualifications sessions, queues formed at the city showcase outside the venue. Many overseas fans tried gaiwan tea for the first time, and some gymnasts showed off panda mascots in the mixed zone.',
        '"The crowd here knows gymnastics. They applaud every stuck landing," said one travelling reporter.']
    },
    rel: [{ k: 'session', id: 'q-wag-2' }] },

  { id: 'w8', img: 'news-highbar', cat: 'news', src: 'LOC', date: '2027-10-06',
    title: { zh: '男子个人全能决赛：新科冠军诞生', en: 'MAG All-Around Final: a new world champion' },
    sum: { zh: '24 名选手经过六项比拼，男子个人全能新科世界冠军在东安湖诞生。', en: 'After six apparatus, a new men\'s All-Around world champion was crowned at Dong\'an Lake.' },
    body: {
      zh: ['10 月 6 日下午，男子个人全能决赛在东安湖体育公园多功能体育馆举行。24 名选手依次完成自由体操、鞍马、吊环、跳马、双杠和单杠六项比赛。',
        '冠军和完整成绩见相关链接，成绩以 World Gymnastics 正式发布为准。'],
      en: ['The MAG All-Around Final took place on the afternoon of 6 October. Twenty-four gymnasts competed on Floor Exercise, Pommel Horse, Rings, Vault, Parallel Bars and Horizontal Bar.',
        'See the related links for the champion and full results; World Gymnastics official results prevail.']
    },
    rel: [{ k: 'champ', G: 'MAG', ev: 'AA' }, { k: 'final', G: 'MAG', ev: 'AA' }, { k: 'session', id: 'aa-wag' }] },

  { id: 'w9', img: 'hero-post', cat: 'news', src: 'LOC', date: '2027-10-09',
    title: { zh: '十天十四金：成都世锦赛全回顾', en: 'Ten days, 14 titles: Chengdu 2027 in review' },
    sum: { zh: '第55届世界体操锦标赛落幕，14 项世界冠军全部产生，LA28 奥运资格名额同步揭晓。', en: 'The 55th Artistic Gymnastics World Championships are over: 14 world titles decided and LA28 quota places allocated.' },
    body: {
      zh: ['10 月 8 日，最后一个单项决赛结束，第55届世界体操锦标赛在成都落下帷幕。十天里，男子和女子共决出 14 项世界冠军。',
        '全部比赛的正式成绩册已由 World Gymnastics 发布。组委会感谢所有运动员、技术官员、志愿者和观众。'],
      en: ['The last Apparatus Final on 8 October brought the 55th Artistic Gymnastics World Championships in Chengdu to a close, with 14 world titles decided over ten days.',
        'World Gymnastics has published the official Results Book for all sessions. The LOC thanks every athlete, technical official, volunteer and spectator.']
    },
    rel: [{ k: 'champ', G: 'MAG', ev: 'AA' }, { k: 'champ', G: 'WAG', ev: 'AA' }, { k: 'final', G: 'MAG', ev: 'TF' }, { k: 'final', G: 'WAG', ev: 'TF' }, { k: 'notice', id: 'n11' }] }
];

// 紧急通知条：运营可配，按阶段给一条示例
window.ALERTS = {
  pre: { src: 'LOC', text: { zh: '官方购票 App 将于 2027 年 7 月 1 日 10:00 开放实名购票', en: 'Ticket sales open on 1 July 2027, 10:00 CST in the official app' } },
  during: { src: 'LOC', text: { zh: '今日北广场入口临时调整，请由南广场安检口入场', en: 'Today the North Plaza entrance is closed; please enter via the South Plaza security gate' } },
  post: { src: 'LOC', text: { zh: '失物招领将于 10 月 20 日截止领取', en: 'Lost & found closes on 20 October' } }
};
