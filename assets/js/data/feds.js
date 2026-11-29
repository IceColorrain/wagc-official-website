/*
 * 虚构的国家/地区协会（三字码已与 IOC 现行及历史代码比对，无重名）。
 * team=true 的协会男女都报团体；其余只报个人。原型中 NF 与 NOC 视为同一主体。
 */
window.FEDS = {};
[
  ['ARA', '阿拉维亚', 'Aravia', 1], ['BOR', '博雷利亚', 'Borealia', 1], ['CAL', '卡尔德拉', 'Caldera', 1], ['DUN', '邓莫尔', 'Dunmore', 1],
  ['ELY', '埃律西亚', 'Elysia', 1], ['FEN', '芬威克', 'Fenwick', 1], ['GLN', '格伦马克', 'Glenmark', 1], ['HAV', '海文尼亚', 'Havenia', 1],
  ['IST', '伊斯特罗瓦', 'Istrova', 1], ['KEL', '凯兰', 'Kelan', 1], ['LUM', '卢米纳', 'Lumina', 1], ['MIR', '米拉多', 'Mirado', 1],
  ['NOV', '诺瓦里亚', 'Novaria', 1], ['ORI', '奥里安', 'Orian', 1], ['PEL', '佩兰', 'Pelan', 1], ['QUE', '奎恩斯', 'Quenns', 1],
  ['SOR', '索伦', 'Soren', 1], ['TAV', '塔维亚', 'Tavia', 1], ['VAL', '瓦伦', 'Valen', 1], ['WEN', '文索尔', 'Wensor', 1],
  ['ALT', '阿尔特里亚', 'Altheria', 1], ['BRY', '布林莫尔', 'Brynmoor', 1], ['COV', '科尔瓦纳', 'Corvana', 1], ['DEL', '德尔莫拉', 'Delmora', 1],
  ['ESR', '埃斯特雷尔', 'Estrel', 0], ['FIO', '菲奥拉纳', 'Fiorana', 0], ['GAL', '加尔维亚', 'Galvia', 0], ['HOL', '霍林', 'Hollin', 0],
  ['IVA', '伊万塔', 'Ivanta', 0], ['JOV', '约尔维克', 'Jorvik', 0], ['KES', '凯斯特里亚', 'Kestria', 0], ['LOR', '洛兰', 'Lorran', 0],
  ['MAE', '马伦', 'Marenne', 0], ['NOD', '诺达尔', 'Nordhal', 0], ['OST', '奥斯塔瓦', 'Ostava', 0], ['PRN', '佩林', 'Perrin', 0],
  ['RAV', '拉韦勒', 'Ravelle', 0], ['SER', '塞拉特', 'Serrat', 0], ['TOL', '托尔瓦', 'Tolvar', 0], ['ULM', '乌尔梅拉', 'Ulmera', 0],
  ['VRN', '瓦尼斯', 'Varnis', 0], ['WES', '韦斯特马', 'Westmar', 0], ['ZEP', '泽菲里亚', 'Zephyria', 0]
].forEach(function (f, i) {
  window.FEDS[f[0]] = { code: f[0], zh: f[1], en: f[2], team: !!f[3], order: i };
});
