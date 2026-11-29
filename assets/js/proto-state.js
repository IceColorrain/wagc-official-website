/*
 * 原型状态：模拟后台的"阶段切换"和演示开关，存到 localStorage，跨页面保持。
 * 正式上线时 phase 默认按赛程时间自动判定，后台可手动覆盖（如延期）。
 */
(function () {
  var KEY = 'wagc-proto-state-v2';
  var LANG_KEY = 'wagc-lang';

  var defaults = {
    phase: 'during',      // pre | during | post
    sub: 'live',          // pre: far | near；during: live | gap
    wagDone: 5,           // 女子资格赛已完成分组数（0–10），驱动"暂列"演示
    alert: false,         // 紧急通知条
    notes: false,         // 开发标注（配置类型、模板顺序），演示时默认关闭
    panelOpen: false
  };

  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { saved = {}; }
  var state = Object.assign({}, defaults, saved);

  // URL 参数可直接指定演示场景，便于分享链接，如 ?phase=pre&sub=far
  var q = new URLSearchParams(location.search);
  if (q.get('phase')) state.phase = q.get('phase');
  if (q.get('sub')) state.sub = q.get('sub');
  if (q.get('wagDone')) state.wagDone = Math.max(0, Math.min(10, parseInt(q.get('wagDone'), 10) || 0));
  if (['pre', 'during', 'post'].indexOf(state.phase) < 0) state.phase = defaults.phase;

  // 语言：URL 参数优先（便于分享），其次记忆的偏好，默认中文
  var urlLang = new URLSearchParams(location.search).get('lang');
  var lang = urlLang || localStorage.getItem(LANG_KEY) || 'zh';
  if (lang !== 'zh' && lang !== 'en') lang = 'zh';
  localStorage.setItem(LANG_KEY, lang);
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';

  var SUBS = { pre: ['far', 'near'], during: ['live', 'gap'], post: ['none'] };

  function normalize() {
    if (SUBS[state.phase].indexOf(state.sub) < 0) state.sub = SUBS[state.phase][0];
  }
  normalize();
  localStorage.setItem(KEY, JSON.stringify(state));

  // 每个阶段对应的模拟"当前时间"（北京时间）
  function simNow() {
    if (state.phase === 'pre') return state.sub === 'far' ? '2027-06-01T10:00' : '2027-09-12T10:00';
    if (state.phase === 'post') return '2027-10-12T10:00';
    if (state.sub === 'gap') return '2027-10-06T16:30';
    var sd = window.SCHEDULE_HELPERS ? window.SCHEDULE_HELPERS.wagSubdivisionStart(state.wagDone + 1) : null;
    return sd || '2027-10-03T22:30';
  }

  window.PROTO = {
    state: state,
    lang: lang,
    SUBS: SUBS,
    simNow: simNow,
    set: function (patch, reload) {
      Object.assign(state, patch);
      normalize();
      localStorage.setItem(KEY, JSON.stringify(state));
      if (reload === false) return;
      // 去掉 URL 里的场景参数，否则会覆盖面板刚做的选择
      var p = new URLSearchParams(location.search);
      ['phase', 'sub', 'wagDone'].forEach(function (k) { p.delete(k); });
      location.search = p.toString();
    },
    switchLang: function (to) {
      // 切换语言停留在当前页面，并保留其他查询参数
      localStorage.setItem(LANG_KEY, to);
      var p = new URLSearchParams(location.search);
      p.set('lang', to);
      location.search = p.toString();
    },
    t: function (obj) {
      // 双语内容对象 {zh, en}
      if (obj == null) return '';
      if (typeof obj === 'string') return obj;
      return obj[lang] != null ? obj[lang] : obj.zh;
    },
    href: function (page) {
      // 保证 lang 参数在 # 之前
      var i = page.indexOf('#'), hash = i >= 0 ? page.slice(i) : '', path = i >= 0 ? page.slice(0, i) : page;
      return path + (path.indexOf('?') >= 0 ? '&' : '?') + 'lang=' + lang + hash;
    }
  };
})();
