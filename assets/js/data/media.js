/*
 * 媒体服务 mock 数据：注册时间线、新闻通稿、赛前发布会、图片与素材。
 * 日期与地点均为示意，以组委会《媒体指南》和 World Gymnastics 正式通知为准。
 * 赛后发布会与混合采访区不在此配置，由媒体页按赛程自动生成。
 */
window.MEDIA = {
  // 媒体注册：申请期 → 审核 → 现场领证；场馆媒体中心开放时间
  accr: {
    open: '2027-05-20', close: '2027-07-31', notify: '2027-08-31',
    pickup: { from: '2027-09-25', to: '2027-10-08', hours: '09:00–20:00', place: { zh: '东安湖体育公园南广场 媒体注册中心', en: "Media Accreditation Centre, South Plaza, Dong'an Lake Sports Park" } },
    vmc: { from: '2027-09-27', to: '2027-10-08', hours: { zh: '08:00 至当日最后一场比赛结束后 2 小时', en: '08:00 until 2 hours after the last session of the day' } }
  },

  // 新闻通稿：src 标注发布方；news 指向同主题的新闻详情
  press: [
    { id: 'p1', src: 'WG', date: '2027-02-18', news: 'w0b', title: { zh: '第55届世界体操锦标赛竞赛日程框架公布', en: 'Competition framework for the 55th Artistic Gymnastics World Championships announced' } },
    { id: 'p2', src: 'LOC', date: '2027-05-20', title: { zh: '媒体注册开放，《媒体指南》同步发布', en: 'Media accreditation opens; Media Guide published' } },
    { id: 'p3', src: 'LOC', date: '2027-08-31', title: { zh: '媒体注册审核结果已通知申请人', en: 'Media accreditation decisions sent to applicants' } },
    { id: 'p4', src: 'LOC', date: '2027-09-26', news: 'w5', title: { zh: '各代表队抵蓉，赛前新闻发布会 9 月 28 日举行', en: 'Teams arrive; pre-event press conference on 28 September' } },
    { id: 'p5', src: 'LOC', date: '2027-10-02', news: 'w6', title: { zh: '男子资格赛结束', en: 'MAG Qualifications completed' } },
    { id: 'p6', src: 'WG', date: '2027-10-04', title: { zh: '男子团体决赛结果', en: 'MAG Team Final results' } },
    { id: 'p7', src: 'LOC', date: '2027-10-06', news: 'w8', title: { zh: '男子个人全能决赛结果', en: 'MAG All-Around Final results' } },
    { id: 'p8', src: 'LOC', date: '2027-10-09', news: 'w9', title: { zh: '第55届世界体操锦标赛闭幕通稿', en: 'Closing release: 55th Artistic Gymnastics World Championships' } }
  ],

  // 赛前发布会等固定安排（赛后发布会按赛程生成）
  conf: [
    { date: '2027-09-28', time: '15:00', title: { zh: '赛前新闻发布会', en: 'Pre-event press conference' }, place: 'room' }
  ],
  places: {
    room: { zh: '场馆媒体中心 新闻发布厅', en: 'Press Conference Room, Venue Media Centre' },
    mz: { zh: '混合采访区', en: 'Mixed Zone' }
  },

  // 图片与素材：photo 为图片库外链，kit 为可下载素材；restricted = 须提交申请
  photo: [
    { src: 'WG', title: { zh: 'World Gymnastics 官方图片库', en: 'World Gymnastics photo library' }, desc: { zh: '比赛图片，赛中每日更新', en: 'Competition photos, updated daily during the event' } },
    { src: 'LOC', title: { zh: '组委会图片库', en: 'LOC photo library' }, desc: { zh: '场馆、城市与赛事运行图片', en: 'Venue, city and event operations' } }
  ],
  kit: [
    { src: 'LOC', fmt: 'ZIP', title: { zh: '媒体素材包（场馆与城市图片、赛事简介）', en: 'Press kit (venue & city photos, event fact sheet)' } },
    { src: 'LOC', fmt: 'PDF', title: { zh: '媒体指南', en: 'Media Guide' } },
    { src: 'LOC', fmt: 'ZIP', restricted: true, title: { zh: '赛事标志与品牌使用规范', en: 'Event marks & brand guidelines' } }
  ]
};
