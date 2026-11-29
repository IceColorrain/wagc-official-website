/* 双语术语库页面：供评审核对，status=tbc 的条目需向官方确认。 */
(function () {
  var P = window.PROTO, L = window.LAYOUT, esc = L.esc;
  var zh = P.lang === 'zh';
  var GROUPS = { org: zh ? '项目与组织' : 'Disciplines & bodies', round: zh ? '轮次' : 'Rounds', app: zh ? '器械与项目' : 'Apparatus & events',
    score: zh ? '成绩与文件' : 'Scores & documents', status: zh ? '状态与标记' : 'Statuses & marks' };
  L.mount('', { title: window.UI.footer.glossary });
  var html = '<div class="wrap page"><h1>' + esc(window.UI.footer.glossary) + '</h1>' +
    '<p class="muted">' + (zh ? '英文以 FIG 规则 / FIG Live 原文为准；FIG 无官方中文，中文采用中国体操协会通用译法。"待核实"条目上线前需确认。'
      : 'English follows FIG rules / FIG Live. FIG publishes no official Chinese; Chinese follows Chinese Gymnastics Association usage. Items marked TBC must be confirmed before launch.') + '</p>';
  Object.keys(GROUPS).forEach(function (g) {
    var rows = window.GLOSSARY.filter(function (t) { return t.group === g; });
    html += '<h2>' + GROUPS[g] + '</h2><table class="board gloss"><thead><tr><th>English</th><th>中文</th><th>' + (zh ? '缩写' : 'Abbr.') + '</th><th>' + (zh ? '依据' : 'Source') + '</th><th>' + (zh ? '状态' : 'Status') + '</th><th>' + (zh ? '备注' : 'Note') + '</th></tr></thead><tbody>' +
      rows.map(function (t) {
        return '<tr><td>' + esc(t.en) + '</td><td>' + esc(t.zh) + '</td><td>' + esc(t.abbr || '') + '</td><td class="muted">' + esc(t.src) + '</td><td>' +
          (t.status === 'verified' ? '<span class="pill pill-official">' + (zh ? '已核对' : 'Verified') + '</span>' : '<span class="pill pill-unofficial">' + (zh ? '待核实' : 'TBC') + '</span>') +
          '</td><td class="muted small">' + esc(t.note || '') + '</td></tr>';
      }).join('') + '</tbody></table>';
  });
  document.getElementById('main').innerHTML = html + '</div>';
})();
