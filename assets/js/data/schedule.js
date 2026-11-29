/*
 * 示意赛程（原型 mock）：日期范围 2027-09-29 至 10-08 已核实，场次安排为虚构，
 * 以 World Gymnastics 正式公布的 Competition Schedule 为准。时间均为北京时间（UTC+8）。
 */
(function () {
  var S = [
    { id: 'pt-mag', date: '2027-09-29', start: '10:00', end: '20:00', disc: 'MAG', round: 'podiumTraining', medal: false, publicTbc: true },
    { id: 'pt-wag', date: '2027-09-30', start: '10:00', end: '20:00', disc: 'WAG', round: 'podiumTraining', medal: false, publicTbc: true },

    { id: 'q-mag-1', date: '2027-10-01', start: '10:00', end: '20:10', disc: 'MAG', round: 'qualifications', medal: false,
      subs: [[1, '10:00', '11:40'], [2, '11:50', '13:30'], [3, '14:15', '15:55'], [4, '16:05', '17:45'], [5, '18:30', '20:10']] },
    { id: 'q-mag-2', date: '2027-10-02', start: '10:00', end: '15:20', disc: 'MAG', round: 'qualifications', medal: false,
      subs: [[6, '10:00', '11:40'], [7, '11:50', '13:30'], [8, '13:40', '15:20']] },
    { id: 'q-wag-1', date: '2027-10-02', start: '17:00', end: '20:35', disc: 'WAG', round: 'qualifications', medal: false,
      subs: [[1, '17:00', '18:05'], [2, '18:15', '19:20'], [3, '19:30', '20:35']] },
    { id: 'q-wag-2', date: '2027-10-03', start: '10:00', end: '20:20', disc: 'WAG', round: 'qualifications', medal: false,
      subs: [[4, '10:00', '11:05'], [5, '11:15', '12:20'], [6, '12:30', '13:35'], [7, '14:30', '15:35'], [8, '15:45', '16:50'], [9, '18:00', '19:05'], [10, '19:15', '20:20']] },

    { id: 'tf-mag', date: '2027-10-04', start: '19:00', end: '21:30', disc: 'MAG', round: 'teamFinal', medal: true },
    { id: 'tf-wag', date: '2027-10-05', start: '19:00', end: '21:00', disc: 'WAG', round: 'teamFinal', medal: true },
    { id: 'aa-mag', date: '2027-10-06', start: '14:00', end: '16:15', disc: 'MAG', round: 'aaFinal', medal: true },
    { id: 'aa-wag', date: '2027-10-06', start: '19:00', end: '21:00', disc: 'WAG', round: 'aaFinal', medal: true },
    { id: 'af-1', date: '2027-10-07', start: '14:00', end: '17:30', disc: 'MAG+WAG', round: 'apparatusFinals', medal: true,
      events: ['MAG-FX', 'WAG-VT', 'MAG-PH', 'WAG-UB', 'MAG-SR'] },
    { id: 'af-2', date: '2027-10-08', start: '14:00', end: '17:30', disc: 'MAG+WAG', round: 'apparatusFinals', medal: true,
      events: ['MAG-VT', 'WAG-BB', 'MAG-PB', 'WAG-FX', 'MAG-HB'] }
  ];

  function ts(date, time) { return date + 'T' + time; }

  window.SCHEDULE = S;
  window.SCHEDULE_HELPERS = {
    // 第 n 组开始 40 分钟后的时刻（约完成 2/4 轮），用于"女子资格赛已完成 n-1 组"的演示；n 超出范围返回 null
    wagSubdivisionStart: function (n) {
      var found = null;
      S.forEach(function (s) {
        if (s.disc === 'WAG' && s.round === 'qualifications') {
          s.subs.forEach(function (sub) {
            if (sub[0] === n) {
              var parts = sub[1].split(':');
              var mins = parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10) + 40;
              var h = Math.floor(mins / 60), m = mins % 60;
              found = ts(s.date, (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m);
            }
          });
        }
      });
      return found;
    },
    sessionsOn: function (date) {
      return S.filter(function (s) { return s.date === date; });
    },
    // 场次状态：upcoming / live / done；done 后 3 小时内视为"待确认"
    status: function (s, now) {
      var a = ts(s.date, s.start), b = ts(s.date, s.end);
      if (now < a) return 'upcoming';
      if (now <= b) return 'live';
      var endMs = new Date(b + ':00+08:00').getTime();
      var nowMs = new Date(now + ':00+08:00').getTime();
      return nowMs - endMs < 3 * 3600 * 1000 ? 'unofficial' : 'official';
    },
    currentSub: function (s, now) {
      if (!s.subs) return null;
      var t = now.slice(11);
      for (var i = 0; i < s.subs.length; i++) {
        if (t >= s.subs[i][1] && t <= s.subs[i][2]) return s.subs[i][0];
      }
      return null;
    },
    next: function (now) {
      for (var i = 0; i < S.length; i++) if (ts(S[i].date, S[i].start) > now) return S[i];
      return null;
    },
    toUTC: function (date, time) {
      var d = new Date(ts(date, time) + ':00+08:00');
      var h = d.getUTCHours(), m = d.getUTCMinutes();
      return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
    }
  };
})();
