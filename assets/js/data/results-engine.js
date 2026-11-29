/*
 * 成绩引擎（原型 mock）：按固定种子生成虚构运动员与分数，再按"模拟当前时间"决定哪些成绩可见、
 * 处于什么状态，并计算多条晋级线、决赛、奖牌与 LA28 名额。首页和成绩页共用这一份结果，保证演示时数字一致。
 * 晋级规则按 FIG 赛制说明：团体决赛 8 队；全能决赛 24 人、单项决赛 8 人，均每协会最多 2 人；替补取 3 名。
 * LA28 名额规则按 World Gymnastics 资格体系（2026-01-31 版）Criteria 1–5。
 */
(function () {
  var H = window.SCHEDULE_HELPERS, P = window.PROTO;
  var NOW = P.simNow();

  var APPS = { MAG: ['FX', 'PH', 'SR', 'VT', 'PB', 'HB'], WAG: ['VT', 'UB', 'BB', 'FX'] };
  // [D 下限, D 上限, E 下限, E 上限]
  var RANGE = {
    MAG: { FX: [4.6, 6.4, 7.3, 8.7], PH: [4.4, 6.6, 7.0, 8.7], SR: [4.4, 6.2, 7.4, 8.8], VT: [4.4, 5.6, 8.6, 9.5], PB: [4.8, 6.6, 7.3, 8.8], HB: [4.6, 6.4, 7.0, 8.6] },
    WAG: { VT: [4.2, 5.6, 8.4, 9.4], UB: [4.6, 6.6, 6.8, 8.5], BB: [4.6, 6.2, 6.6, 8.3], FX: [4.4, 5.8, 7.0, 8.4] }
  };
  // 2026 鹿特丹团体决赛前三（Criteria 1，虚构），不参与成都的团体名额分配
  var C1 = { MAG: ['ARA', 'BOR', 'FEN'], WAG: ['BOR', 'CAL', 'DUN'] };
  var QUOTA_N = { MAG: { team: 9, ind: 3, aa: 8 }, WAG: { team: 9, ind: 3, aa: 14 } };
  var N_SUBS = { MAG: 8, WAG: 10 };

  // ---------- 确定性随机 ----------
  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rnd(key) {
    var t = hash(key) + 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function clamp(x) { return Math.max(0, Math.min(1, x)); }
  function r1(x) { return Math.round(x * 10) / 10; }
  function r3(x) { return Math.round(x * 1000) / 1000; }

  // ---------- 名字 ----------
  var FIRST = {
    WAG: ['Mira', 'Sofia', 'Lena', 'Yuna', 'Ida', 'Hana', 'Clara', 'Noa', 'Elin', 'Aya', 'Lea', 'Nina', 'Mai', 'Zoe', 'Iris', 'Rina', 'Tess', 'Vera', 'Ada', 'Kira', 'Luna', 'Maya', 'Ines', 'Sara', 'Emi', 'Livia', 'Petra', 'Alma', 'Jade', 'Rosa'],
    MAG: ['Kai', 'Theo', 'Ren', 'Leo', 'Ivan', 'Max', 'Jonas', 'Elias', 'Hugo', 'Noel', 'Sami', 'Tomas', 'Ryo', 'Aron', 'Felix', 'Mateo', 'Oskar', 'Dario', 'Emil', 'Luca', 'Niko', 'Pavel', 'Rafael', 'Sven', 'Yuto', 'Adam', 'Bruno', 'Cyril', 'Dimo', 'Erik']
  };
  var LA = ['LIN', 'KAR', 'OR', 'TES', 'VOS', 'REI', 'AR', 'MAR', 'IS', 'HOL', 'BER', 'DAL', 'FEN', 'GRA', 'HAL', 'KES', 'LOR', 'MOR', 'NAR', 'PEL', 'QUIN', 'ROS', 'SAL', 'TOR', 'VAL', 'WEN', 'ZAR', 'BRI', 'COR', 'DEV'];
  var LB = ['DEN', 'VEN', 'LA', 'SA', 'KO', 'NE', 'TON', 'RA', 'DI', 'MI', 'SEN', 'VIK', 'RIN', 'DOR', 'LAN', 'TAS', 'NO', 'BEL', 'MER', 'GAN'];
  var usedNames = {};
  function makeName(G, key) {
    for (var k = 0; k < 50; k++) {
      var h = hash(key + '#' + k);
      var n = FIRST[G][h % 30] + ' ' + LA[(h >>> 5) % LA.length] + LB[(h >>> 10) % LB.length];
      if (!usedNames[n]) { usedNames[n] = 1; return n; }
    }
    return key;
  }

  // ---------- 参赛名单 ----------
  var FIELD = { MAG: [], WAG: [] }, BY_ID = {}, UNITS = { MAG: [], WAG: [] };
  var feds = Object.keys(window.FEDS).map(function (c) { return window.FEDS[c]; }).sort(function (a, b) { return a.order - b.order; });

  ['WAG', 'MAG'].forEach(function (G) {
    var apps = APPS[G];
    feds.forEach(function (f) {
      var fs = f.team ? 0.92 - f.order * 0.022 : 0.56 - (f.order - 24) * 0.012;
      fs += (rnd(G + f.code + 'fs') - 0.5) * 0.06;
      var count = f.team ? 5 : 1 + hash(G + f.code + 'n') % 3;
      var unit = { nf: f.code, team: f.team, members: [] };
      for (var i = 0; i < count; i++) {
        var id = G + '-' + f.code + '-' + i;
        // 团体协会：前 3 人全能、后 2 人单项；个人协会：第 2 人起为单项专项选手（只报 2 个器械）
        var role = (f.team && i >= 3) || (!f.team && i >= 1) ? 'SP' : 'AA';
        var base = role === 'AA' ? fs * 0.85 + rnd(id + 'sk') * 0.2 : fs * 0.6 + rnd(id + 'sk') * 0.25;
        var spSlot = hash(id + 'sp') % apps.length;
        var myApps = role === 'AA' ? apps.slice()
          : (f.team ? apps.filter(function (a, j) { return j % 2 === (i === 3 ? 0 : 1); }) : [apps[spSlot], apps[(spSlot + 1) % apps.length]]);
        var spBoost = f.team ? 0.25 : 0.5;
        var skill = {};
        apps.forEach(function (a) { skill[a] = clamp(base + (rnd(id + a) - 0.5) * 0.16 + (role === 'SP' && myApps.indexOf(a) >= 0 ? spBoost : 0)); });
        var g = {
          id: id, gender: G, nf: f.code, name: makeName(G, id), role: role, team: f.team, apps: myApps, skill: skill,
          twoVT: myApps.indexOf('VT') >= 0 && (role === 'SP' || skill.VT > 0.72)
        };
        FIELD[G].push(g); BY_ID[id] = g; unit.members.push(g);
      }
      UNITS[G].push(unit);
    });
    // 分组：按种子打乱后轮流分配
    var order = UNITS[G].slice().sort(function (a, b) { return hash(G + a.nf + 'sub') - hash(G + b.nf + 'sub'); });
    order.forEach(function (u, i) { u.sub = (i % N_SUBS[G]) + 1; u.members.forEach(function (g) { g.sub = u.sub; }); });
  });

  // ---------- 分数 ----------
  function genScore(g, app, round, vaultNo) {
    var key = g.id + '|' + app + '|' + round + '|' + (vaultNo || 1);
    var R = RANGE[g.gender][app], sk = g.skill[app];
    var s = clamp(sk + (rnd(key + 'd') - 0.5) * 0.16);
    var d = r1(R[0] + (R[1] - R[0]) * s - (vaultNo === 2 ? 0.2 : 0));
    var e = R[2] + (R[3] - R[2]) * clamp(sk * 0.65 + rnd(key + 'e') * 0.35);
    var fall = rnd(key + 'f') < 0.04 + 0.08 * (1 - sk);
    if (fall) e -= 1.0;
    e = r3(e);
    var pr = rnd(key + 'p');
    var pen = pr < 0.02 ? 0.3 : (pr < 0.08 ? 0.1 : 0);
    return { d: d, e: e, pen: pen, total: r3(d + e - pen), fall: fall };
  }

  // 申诉改分示例：WAG-CAL-0 资格赛高低杠 D 分申诉成功 +0.1
  var ADJUST = { 'WAG-CAL-0|UB|Q': 0.1 };
  var QSCORE = {};
  FIELD.MAG.concat(FIELD.WAG).forEach(function (g) {
    QSCORE[g.id] = {};
    g.apps.forEach(function (a) {
      var s = genScore(g, a, 'Q', 1);
      var adj = ADJUST[g.id + '|' + a + '|Q'];
      if (adj) { s.adjFrom = s.d; s.d = r1(s.d + adj); s.total = r3(s.d + s.e - s.pen); s.adjusted = true; }
      if (a === 'VT' && g.twoVT) { s.v2 = genScore(g, a, 'Q', 2); s.avg = r3((s.total + s.v2.total) / 2); }
      QSCORE[g.id][a] = s;
    });
  });

  // ---------- 时间与状态 ----------
  function ms(ts) { return new Date(ts + ':00+08:00').getTime(); }
  var SUBT = { MAG: {}, WAG: {} };
  window.SCHEDULE.forEach(function (s) {
    if (s.round === 'qualifications') s.subs.forEach(function (sub) { SUBT[s.disc][sub[0]] = { date: s.date, start: sub[1], end: sub[2] }; });
  });
  function subState(G, n) {
    var t = SUBT[G][n], a = t.date + 'T' + t.start, b = t.date + 'T' + t.end;
    if (NOW < a) return { st: 'upcoming' };
    if (NOW <= b) return { st: 'live', frac: (ms(NOW) - ms(a)) / (ms(b) - ms(a)) };
    return { st: 'done' };
  }
  function doneStatus(endTs) { return ms(NOW) - ms(endTs) < 3 * 3600 * 1000 ? 'unofficial' : 'official'; }

  // ---------- 晋级标记 ----------
  // 按排名依次分配 Q / R1–R3；max2=true 时每协会最多 2 人，被跳过的标 X
  function assignMarks(rows, qN, max2) {
    var cnt = {}, q = 0, r = 0;
    rows.forEach(function (row, i) {
      row.rank = i + 1;
      if (q >= qN && r >= 3) { row.mark = ''; return; }
      if (max2 && (cnt[row.nf] || 0) >= 2) { row.mark = 'X'; return; }
      cnt[row.nf] = (cnt[row.nf] || 0) + 1;
      if (q < qN) { row.mark = 'Q'; q++; } else { r++; row.mark = 'R' + r; }
    });
    return rows;
  }

  // ---------- 资格赛 ----------
  var cache = {};
  function qual(G) {
    if (cache['q' + G]) return cache['q' + G];
    var apps = APPS[G], n = N_SUBS[G];
    var subs = [], done = 0, liveSub = null, lastEnd = null;
    for (var i = 1; i <= n; i++) {
      var ss = subState(G, i); ss.n = i; ss.time = SUBT[G][i]; subs.push(ss);
      if (ss.st === 'done') done++;
      if (ss.st === 'live') liveSub = ss;
      lastEnd = SUBT[G][i].date + 'T' + SUBT[G][i].end;
    }
    var complete = done === n;
    var status = liveSub ? 'live' : (complete ? doneStatus(lastEnd) : (done > 0 ? 'inprogress' : 'upcoming'));
    var subMap = {}; subs.forEach(function (s) { subMap[s.n] = s; });

    function visible(g) { return subMap[g.sub].st === 'done'; }
    var vis = FIELD[G].filter(visible);

    var aa = vis.filter(function (g) { return g.role === 'AA'; }).map(function (g) {
      var t = 0; apps.forEach(function (a) { t += QSCORE[g.id][a].total; });
      return { g: g, nf: g.nf, total: r3(t), scores: QSCORE[g.id] };
    }).sort(function (a, b) { return b.total - a.total; });
    assignMarks(aa, 24, true);

    var app = {};
    apps.forEach(function (a) {
      var list = vis.filter(function (g) { return g.apps.indexOf(a) >= 0 && (a !== 'VT' || g.twoVT); }).map(function (g) {
        var s = QSCORE[g.id][a];
        return { g: g, nf: g.nf, s: s, total: a === 'VT' ? s.avg : s.total };
      }).sort(function (x, y) { return y.total - x.total; });
      assignMarks(list, 8, true);
      app[a] = list;
    });
    var oneVault = vis.filter(function (g) { return g.apps.indexOf('VT') >= 0 && !g.twoVT; }).length;

    var team = UNITS[G].filter(function (u) { return u.team && subMap[u.sub].st === 'done'; }).map(function (u) {
      var per = {}, total = 0;
      apps.forEach(function (a) {
        var sc = u.members.filter(function (g) { return g.apps.indexOf(a) >= 0; })
          .map(function (g) { return { g: g, total: QSCORE[g.id][a].total }; })
          .sort(function (x, y) { return y.total - x.total; });
        sc.forEach(function (x, i) { x.counted = i < 3; });
        per[a] = { sum: r3(sc.slice(0, 3).reduce(function (s, x) { return s + x.total; }, 0)), list: sc };
        total += per[a].sum;
      });
      return { nf: u.nf, members: u.members, per: per, total: r3(total) };
    }).sort(function (a, b) { return b.total - a.total; });
    assignMarks(team, 8, false);

    // 正在比赛的分组：按进度展示已完成的器械
    var live = null;
    if (liveSub) {
      var k = Math.floor(liveSub.frac * apps.length);
      live = { sub: liveSub.n, appsDone: k, gymnasts: FIELD[G].filter(function (g) { return g.sub === liveSub.n; }).map(function (g) {
        var sc = {}; apps.slice(0, k).forEach(function (a) { if (QSCORE[g.id][a]) sc[a] = QSCORE[g.id][a]; });
        return { g: g, scores: sc };
      }) };
    }
    var res = { G: G, apps: apps, subs: subs, done: done, total: n, complete: complete, status: status, aa: aa, app: app, team: team, live: live, oneVault: oneVault };
    cache['q' + G] = res;
    return res;
  }

  // 单个分组：出场名单 + 已出分数（进行中的分组按进度显示已完成的器械）
  function subdivision(G, n) {
    var q = qual(G), ss = q.subs[n - 1], apps = APPS[G];
    var k = ss.st === 'done' ? apps.length : (ss.st === 'live' ? Math.floor(ss.frac * apps.length) : 0);
    var units = UNITS[G].filter(function (u) { return u.sub === n; });
    var rows = [];
    units.forEach(function (u) {
      u.members.forEach(function (g) {
        var sc = {}, t = 0;
        apps.slice(0, k).forEach(function (a) { if (QSCORE[g.id][a]) { sc[a] = QSCORE[g.id][a]; t += sc[a].total; } });
        rows.push({ g: g, nf: g.nf, scores: sc, aaTotal: g.role === 'AA' && k === apps.length ? r3(t) : null });
      });
    });
    return { G: G, n: n, st: ss.st, time: ss.time, appsDone: k, apps: apps, units: units, rows: rows };
  }

  // ---------- 决赛 ----------
  var SESS = { 'TF-MAG': 'tf-mag', 'TF-WAG': 'tf-wag', 'AA-MAG': 'aa-mag', 'AA-WAG': 'aa-wag' };
  function sessionById(id) { return window.SCHEDULE.filter(function (s) { return s.id === id; })[0]; }
  // 单项决赛：一个场次里按顺序平均切分各项目时段
  function afSlot(G, a) {
    var ev = G + '-' + a;
    var s = window.SCHEDULE.filter(function (x) { return x.events && x.events.indexOf(ev) >= 0; })[0];
    var idx = s.events.indexOf(ev), len = (ms(s.date + 'T' + s.end) - ms(s.date + 'T' + s.start)) / s.events.length;
    var st = ms(s.date + 'T' + s.start) + idx * len;
    function fmt(t) { var d = new Date(t + 8 * 3600 * 1000); return d.toISOString().slice(0, 16); }
    return { session: s, start: fmt(st), end: fmt(st + len) };
  }
  function windowState(startTs, endTs) {
    if (NOW < startTs) return { status: 'upcoming', frac: 0 };
    if (NOW <= endTs) return { status: 'live', frac: (ms(NOW) - ms(startTs)) / (ms(endTs) - ms(startTs)) };
    return { status: doneStatus(endTs), frac: 1 };
  }

  function teamFinal(G) {
    var key = 'tf' + G; if (cache[key]) return cache[key];
    var q = qual(G), apps = APPS[G], s = sessionById(SESS['TF-' + G]);
    var ws = windowState(s.date + 'T' + s.start, s.date + 'T' + s.end);
    var teams = q.complete ? q.team.filter(function (t) { return t.mark === 'Q'; }) : [];
    var k = Math.floor(ws.frac * apps.length + 1e-9);
    var rows = teams.map(function (t) {
      var per = {}, total = 0;
      apps.forEach(function (a, ai) {
        var three = t.per[a].list.slice(0, 3).map(function (x) { return { g: x.g, s: ai < k ? genScore(x.g, a, 'TF') : null }; });
        var sum = ai < k ? r3(three.reduce(function (acc, x) { return acc + x.s.total; }, 0)) : null;
        per[a] = { list: three, sum: sum };
        if (sum != null) total += sum;
      });
      return { nf: t.nf, per: per, total: r3(total), qRank: t.rank };
    });
    if (k > 0) rows.sort(function (a, b) { return b.total - a.total; });
    rows.forEach(function (r, i) { r.rank = k > 0 ? i + 1 : null; });
    var res = { kind: 'TF', G: G, session: s, status: teams.length ? ws.status : 'pending', rows: rows, appsDone: k, apps: apps };
    cache[key] = res; return res;
  }

  function aaFinal(G) {
    var key = 'aaf' + G; if (cache[key]) return cache[key];
    var q = qual(G), apps = APPS[G], s = sessionById(SESS['AA-' + G]);
    var ws = windowState(s.date + 'T' + s.start, s.date + 'T' + s.end);
    var k = Math.floor(ws.frac * apps.length + 1e-9);
    var rows = (q.complete ? q.aa.filter(function (r) { return r.mark === 'Q'; }) : []).map(function (r) {
      var sc = {}, t = 0;
      apps.forEach(function (a, ai) { if (ai < k) { sc[a] = genScore(r.g, a, 'AAF'); t += sc[a].total; } });
      return { g: r.g, nf: r.nf, scores: sc, total: r3(t), qRank: r.rank };
    });
    if (k > 0) rows.sort(function (a, b) { return b.total - a.total; });
    rows.forEach(function (r, i) { r.rank = k > 0 ? i + 1 : null; });
    var res = { kind: 'AA', G: G, session: s, status: rows.length ? ws.status : 'pending', rows: rows, appsDone: k, apps: apps };
    cache[key] = res; return res;
  }

  function appFinal(G, a) {
    var key = 'af' + G + a; if (cache[key]) return cache[key];
    var q = qual(G), slot = afSlot(G, a);
    var ws = windowState(slot.start, slot.end);
    var list = q.complete ? q.app[a].filter(function (r) { return r.mark === 'Q'; }) : [];
    var k = Math.floor(ws.frac * list.length + 1e-9);
    var rows = list.map(function (r, i) {
      var s = null, total = null;
      if (i < k) {
        s = genScore(r.g, a, 'AF', 1);
        if (a === 'VT') { s.v2 = genScore(r.g, a, 'AF', 2); total = r3((s.total + s.v2.total) / 2); } else total = s.total;
      }
      return { g: r.g, nf: r.nf, s: s, total: total, qRank: r.rank };
    });
    if (k > 0) rows.sort(function (x, y) { return (y.total || -1) - (x.total || -1); });
    rows.forEach(function (r, i) { r.rank = r.total != null ? i + 1 : null; });
    var res = { kind: 'AF', G: G, app: a, session: slot.session, start: slot.start, end: slot.end, status: list.length ? ws.status : 'pending', rows: rows };
    cache[key] = res; return res;
  }

  // ---------- 奖牌 ----------
  var EVENTS = [['MAG', 'TF'], ['WAG', 'TF'], ['MAG', 'AA'], ['WAG', 'AA'], ['MAG', 'FX'], ['WAG', 'VT'], ['MAG', 'PH'], ['WAG', 'UB'], ['MAG', 'SR'],
    ['MAG', 'VT'], ['WAG', 'BB'], ['MAG', 'PB'], ['WAG', 'FX'], ['MAG', 'HB']];
  function final(G, ev) { return ev === 'TF' ? teamFinal(G) : (ev === 'AA' ? aaFinal(G) : appFinal(G, ev)); }
  function medals() {
    if (cache.medals) return cache.medals;
    var table = {}, events = [], decided = 0, allOfficial = true;
    EVENTS.forEach(function (e) {
      var f = final(e[0], e[1]);
      var ok = f.status === 'unofficial' || f.status === 'official';
      var podium = ok ? f.rows.slice(0, 3) : [];
      if (ok) decided++;
      if (f.status !== 'official') allOfficial = false;
      podium.forEach(function (r, i) {
        table[r.nf] = table[r.nf] || [0, 0, 0];
        table[r.nf][i]++;
      });
      events.push({ G: e[0], ev: e[1], status: f.status, podium: podium, final: f });
    });
    var rows = Object.keys(table).map(function (nf) { var m = table[nf]; return { nf: nf, g: m[0], s: m[1], b: m[2], t: m[0] + m[1] + m[2] }; })
      .sort(function (a, b) { return b.g - a.g || b.s - a.s || b.b - a.b; });
    cache.medals = { rows: rows, events: events, decided: decided, status: decided === 0 ? 'pending' : (allOfficial ? 'official' : 'unofficial') };
    return cache.medals;
  }

  // ---------- LA28 名额 ----------
  function quota(G) {
    var key = 'quota' + G; if (cache[key]) return cache[key];
    var q = qual(G), N = QUOTA_N[G], c1 = C1[G];
    var teamRank = q.team.filter(function (t) { return c1.indexOf(t.nf) < 0; });
    var c2 = teamRank.slice(0, N.team), c3 = teamRank.slice(N.team, N.team + N.ind);
    var teamNOC = c1.concat(c2.map(function (t) { return t.nf; }));
    var c4 = [], c4NOC = {}, c4Rows = [];
    for (var i = 0; i < q.aa.length && c4.length < N.aa; i++) {
      var r = q.aa[i], outcome;
      if (teamNOC.indexOf(r.nf) >= 0) outcome = 'teamNOC';
      else if (c4NOC[r.nf]) outcome = 'nocHasOne';
      else { outcome = 'quota'; c4NOC[r.nf] = 1; c4.push(r); }
      c4Rows.push({ row: r, outcome: outcome });
    }
    var c4Ids = c4.map(function (r) { return r.g.id; }), c5Ids = [];
    var c5 = APPS[G].map(function (a) {
      var f = appFinal(G, a);
      var ok = f.status === 'unofficial' || f.status === 'official';
      if (!ok) return { app: a, status: f.status, winner: null, checked: [] };
      var checked = [], winner = null;
      f.rows.slice(0, 3).forEach(function (r) {
        if (winner) return;
        var why = teamNOC.indexOf(r.nf) >= 0 ? 'teamNOC' : (c4Ids.indexOf(r.g.id) >= 0 ? 'hasAA' : (c5Ids.indexOf(r.g.id) >= 0 ? 'hasApp' : null));
        checked.push({ row: r, outcome: why || 'quota' });
        if (!why) { winner = r; c5Ids.push(r.g.id); }
      });
      return { app: a, status: f.status, winner: winner, checked: checked };
    });
    var res = { G: G, status: q.status, complete: q.complete, c1: c1, c2: c2, c3: c3, c4: c4, c4Rows: c4Rows, c5: c5, N: N };
    cache[key] = res; return res;
  }

  // ---------- 运动员 ----------
  function athlete(id) {
    var g = BY_ID[id]; if (!g) return null;
    var G = g.gender, q = qual(G), seen = q.subs[g.sub - 1].st === 'done';
    var lines = [];
    if (g.team) {
      var t = q.team.filter(function (x) { return x.nf === g.nf; })[0];
      lines.push({ line: 'team', mark: t ? t.mark : null, rank: t ? t.rank : null });
    }
    if (g.role === 'AA') {
      var aa = q.aa.filter(function (x) { return x.g.id === id; })[0];
      lines.push({ line: 'AA', mark: aa ? aa.mark : null, rank: aa ? aa.rank : null });
    }
    g.apps.forEach(function (a) {
      if (a === 'VT' && !g.twoVT) { lines.push({ line: a, mark: null, rank: null, oneVault: true }); return; }
      var r = q.app[a].filter(function (x) { return x.g.id === id; })[0];
      lines.push({ line: a, mark: r ? r.mark : null, rank: r ? r.rank : null });
    });
    var qt = quota(G), quotaInfo = null;
    if (qt.c4.some(function (r) { return r.g.id === id; })) quotaInfo = { type: 'aa' };
    qt.c5.forEach(function (c) { if (c.winner && c.winner.g.id === id) quotaInfo = { type: 'app', app: c.app }; });
    if (!quotaInfo && qt.c2.concat(qt.c1.map(function (x) { return { nf: x }; })).some(function (t) { return t.nf === g.nf; }) && g.team) quotaInfo = { type: 'teamNOC' };
    var finals = [];
    EVENTS.forEach(function (e) {
      if (e[0] !== G) return;
      var f = final(G, e[1]);
      f.rows.forEach(function (r) {
        if (e[1] === 'TF') { if (r.nf === g.nf && Object.keys(r.per).some(function (a) { return r.per[a].list.some(function (x) { return x.g.id === id; }); })) finals.push({ ev: 'TF', f: f, row: r }); }
        else if (r.g.id === id) finals.push({ ev: e[1], f: f, row: r });
      });
    });
    return { g: g, seen: seen, sub: q.subs[g.sub - 1], scores: QSCORE[id], lines: lines, quota: quotaInfo, finals: finals, qStatus: q.status, qComplete: q.complete };
  }

  window.RESULTS = {
    APPS: APPS, NOW: NOW, FIELD: FIELD, UNITS: UNITS, EVENTS: EVENTS, C1: C1, subdivision: subdivision,
    gymnast: function (id) { return BY_ID[id]; },
    qual: qual, teamFinal: teamFinal, aaFinal: aaFinal, appFinal: appFinal, final: final,
    medals: medals, quota: quota, athlete: athlete
  };
})();
