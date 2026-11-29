/*
 * 双语术语库：页面上的竞赛术语只从这里取，避免各页各写各的。
 * en 以 FIG 规则 / FIG Live 原文为准；FIG 没有官方中文，zh 采用中国体操协会通用译法。
 * status: verified = 已对照来源；tbc = 待向 World Gymnastics / 中国体操协会核实。
 */
window.GLOSSARY = [
  // 项目与组织
  { id: 'MAG', group: 'org', en: "Men's Artistic Gymnastics", zh: '男子竞技体操', abbr: 'MAG', src: 'FIG Live', status: 'verified' },
  { id: 'WAG', group: 'org', en: "Women's Artistic Gymnastics", zh: '女子竞技体操', abbr: 'WAG', src: 'FIG Live', status: 'verified' },
  { id: 'WG', group: 'org', en: 'World Gymnastics', zh: '世界体操联合会（World Gymnastics）', abbr: 'WG', src: '2025-12-09 更名公告', status: 'tbc',
    note: '2025-12-09 起 FIG 对外品牌改为 World Gymnastics，法律实体仍为 FIG；中文品牌名待官方确认。' },
  { id: 'LOC', group: 'org', en: 'Local Organising Committee', zh: '组委会', abbr: 'LOC', src: '通用', status: 'verified' },
  { id: 'NF', group: 'org', en: 'National Federation', zh: '国家/地区协会', abbr: 'NF', src: 'FIG Live 赛制说明', status: 'verified' },
  { id: 'NOC', group: 'org', en: 'National Olympic Committee', zh: '国家/地区奥委会', abbr: 'NOC', src: 'LA28 资格体系', status: 'verified',
    note: '奥运名额分配给 NOC 或运动员本人，与比赛中的 NF 概念不同。' },

  // 轮次
  { id: 'podiumTraining', group: 'round', en: 'Podium Training', zh: '台上训练', src: 'FIG TR', status: 'verified' },
  { id: 'qualifications', group: 'round', en: 'Qualifications', zh: '资格赛', src: 'FIG Live', status: 'verified' },
  { id: 'subdivision', group: 'round', en: 'Subdivision', zh: '分组', src: 'FIG Live', status: 'tbc', note: '中文展示为"第 N 组"。' },
  { id: 'teamFinal', group: 'round', en: 'Team Final', zh: '团体决赛', src: 'FIG TR', status: 'verified' },
  { id: 'aaFinal', group: 'round', en: 'All-Around Final', zh: '个人全能决赛', src: 'FIG Live', status: 'verified' },
  { id: 'apparatusFinals', group: 'round', en: 'Apparatus Finals', zh: '单项决赛', src: 'FIG Live', status: 'verified' },

  // 器械（FIG Live 缩写写法见 abbr）
  { id: 'FX', group: 'app', en: 'Floor Exercise', zh: '自由体操', abbr: 'FX', src: 'FIG CoP', status: 'verified' },
  { id: 'PH', group: 'app', en: 'Pommel Horse', zh: '鞍马', abbr: 'PH', src: 'FIG CoP', status: 'verified' },
  { id: 'SR', group: 'app', en: 'Rings', zh: '吊环', abbr: 'SR', src: 'FIG CoP', status: 'verified' },
  { id: 'VT', group: 'app', en: 'Vault', zh: '跳马', abbr: 'VT', src: 'FIG CoP', status: 'verified' },
  { id: 'PB', group: 'app', en: 'Parallel Bars', zh: '双杠', abbr: 'PB', src: 'FIG CoP', status: 'verified' },
  { id: 'HB', group: 'app', en: 'Horizontal Bar', zh: '单杠', abbr: 'HB', src: 'FIG CoP', status: 'verified' },
  { id: 'UB', group: 'app', en: 'Uneven Bars', zh: '高低杠', abbr: 'UB', src: 'FIG CoP', status: 'verified' },
  { id: 'BB', group: 'app', en: 'Balance Beam', zh: '平衡木', abbr: 'BB', src: 'FIG CoP', status: 'verified' },
  { id: 'AA', group: 'app', en: 'All-Around', zh: '个人全能', abbr: 'AA', src: 'FIG Live', status: 'verified' },
  { id: 'team', group: 'app', en: 'Team', zh: '团体', src: 'FIG TR', status: 'verified' },

  // 成绩
  { id: 'dScore', group: 'score', en: 'D Score', zh: '难度分', abbr: 'D', src: 'FIG CoP', status: 'verified' },
  { id: 'eScore', group: 'score', en: 'E Score', zh: '完成分', abbr: 'E', src: 'FIG CoP', status: 'verified' },
  { id: 'penalty', group: 'score', en: 'Penalty', zh: '扣分', abbr: 'Pen.', src: 'FIG 成绩册', status: 'tbc' },
  { id: 'total', group: 'score', en: 'Total', zh: '总分', src: 'FIG 成绩册', status: 'verified' },
  { id: 'rank', group: 'score', en: 'Rank', zh: '名次', abbr: 'Rk', src: 'FIG 成绩册', status: 'verified' },
  { id: 'gymnast', group: 'score', en: 'Gymnast', zh: '运动员', src: 'FIG Live', status: 'verified' },
  { id: 'vault1', group: 'score', en: 'Vault 1', zh: '第一跳', src: 'FIG 成绩册', status: 'verified' },
  { id: 'vault2', group: 'score', en: 'Vault 2', zh: '第二跳', src: 'FIG 成绩册', status: 'verified' },
  { id: 'vtAvg', group: 'score', en: 'Average', zh: '平均分', src: 'FIG 成绩册', status: 'verified', note: '跳马单项排名用两跳平均分；只跳一跳的运动员不参与跳马决赛排名。' },
  { id: 'inquiry', group: 'score', en: 'Inquiry', zh: '难度分申诉', src: 'FIG TR', status: 'tbc', note: '只能对 D 分提出。' },
  { id: 'startList', group: 'score', en: 'Start List', zh: '出场名单', src: 'FIG Live', status: 'verified' },
  { id: 'liveScoring', group: 'score', en: 'Live Scoring', zh: '实时打分', src: 'FIG Live', status: 'verified' },
  { id: 'resultsBook', group: 'score', en: 'Results Book', zh: '成绩册', src: 'FIG Live', status: 'verified' },
  { id: 'entryList', group: 'score', en: 'Entry List', zh: '参赛名单', src: 'FIG Live', status: 'verified' },
  { id: 'medalStandings', group: 'score', en: 'Medal Standings', zh: '奖牌榜', src: 'FIG Live', status: 'verified' },
  { id: 'competitionFormat', group: 'score', en: 'Competition Format', zh: '赛制', src: 'FIG Live', status: 'verified' },

  // 状态（成绩状态与晋级状态是两套）
  { id: 'stInProgress', group: 'status', en: 'In Progress', zh: '进行中', src: '本站暂定', status: 'tbc', note: '轮次状态：部分分组已完成、当前没有分组在比赛（如跨天间隔）。' },
  { id: 'stUpcoming', group: 'status', en: 'Upcoming', zh: '未开始', src: '本站暂定', status: 'tbc' },
  { id: 'stPending', group: 'status', en: 'To be determined', zh: '待定', src: '本站暂定', status: 'tbc', note: '决赛名单须等资格赛全部结束。' },
  { id: 'stLive', group: 'status', en: 'Live', zh: '实时', src: '本站暂定', status: 'tbc', note: '成绩状态：比赛进行中。' },
  { id: 'stUnofficial', group: 'status', en: 'Unofficial', zh: '待确认', src: '本站暂定', status: 'tbc', note: '成绩状态：本场结束，申诉期内。英文措辞待对照 FIG 成绩册确认。' },
  { id: 'stOfficial', group: 'status', en: 'Official', zh: '正式', src: '本站暂定', status: 'tbc', note: '成绩状态：裁判长签字确认。' },
  { id: 'stAdjusted', group: 'status', en: 'Score changed after inquiry', zh: '已调整', src: '本站暂定', status: 'tbc' },
  { id: 'qProjected', group: 'status', en: 'Projected', zh: '暂列', src: '本站定义', status: 'tbc', note: '晋级状态：还有分组没比完时使用，不代表已晋级。' },
  { id: 'qQ', group: 'status', en: 'Qualified', zh: '晋级', abbr: 'Q', src: 'FIG 成绩册', status: 'verified' },
  { id: 'qR', group: 'status', en: 'Reserve', zh: '替补', abbr: 'R1–R3', src: 'FIG 成绩册', status: 'verified' },
  { id: 'max2', group: 'status', en: 'Max. 2 per NF', zh: '每协会限 2 人', src: 'FIG Live 赛制说明', status: 'verified' },
  { id: 'quotaPlace', group: 'status', en: 'Quota Place', zh: '奥运资格名额', src: 'LA28 资格体系', status: 'verified' },
  { id: 'medalEvent', group: 'status', en: 'Medal Event', zh: '决出奖牌', src: 'FIG Live', status: 'verified' }
];

window.TERM = (function () {
  var map = {};
  window.GLOSSARY.forEach(function (t) { map[t.id] = t; });
  return function (id, lang) {
    var t = map[id];
    if (!t) return '[' + id + ']';
    return t[lang || window.PROTO.lang] || t.en;
  };
})();
