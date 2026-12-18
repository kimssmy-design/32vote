// ===== teacher-roster.js : 명단 입력·저장·비밀번호 초기화 =====
var TeacherRoster = (function () {
  var $ = UI.$;
  var C = APP_CONFIG;

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  // 1~MAX_NO 중 SKIP_NO 뺀 번호 목록
  function numbers() {
    var out = [];
    for (var n = 1; n <= C.MAX_NO; n++) if (C.SKIP_NO.indexOf(n) === -1) out.push(n);
    return out;
  }

  function idOf(n) { return C.CLASS_PREFIX + pad2(n); }

  function draw(list) {
    var map = {};
    (list || []).forEach(function (s) { map[s.id] = s; });
    $('rosterBody').innerHTML = numbers().map(function (n) {
      var id = idOf(n);
      var s = map[id];
      var pw = s ? (s.hasPw
        ? '<span class="tag ok">설정됨</span> <button class="link" data-reset="' + id + '">초기화</button>'
        : '<span class="tag">미설정</span>') : '<span class="tag">-</span>';
      var voted = s && s.voted ? '<span class="tag ok">완료</span>' : '<span class="tag">-</span>';
      return '<tr><td>' + n + '</td><td>' + id + '</td>' +
        '<td><input class="name-in" data-id="' + id + '" value="' + UI.esc(s ? s.name : '') + '" placeholder="이름"></td>' +
        '<td>' + pw + '</td><td>' + voted + '</td></tr>';
    }).join('');
  }

  async function load(tpw) {
    draw([]);
    try {
      var res = await API.gas('tRoster', { tpw: tpw });
      if (!res.ok) { UI.toast(res.msg); return; }
      draw(res.list);
    } catch (e) {
      UI.toast('명단을 못 불러왔어요.');
    }
  }

  async function save(tpw) {
    var list = [];
    var empty = 0;
    document.querySelectorAll('.name-in').forEach(function (inp) {
      var name = inp.value.replace(/\s/g, '');
      if (name) list.push({ id: inp.dataset.id, name: name }); else empty++;
    });
    if (empty && !confirm('이름이 빈 칸이 ' + empty + '개 있어요. 그대로 저장할까요?')) return;
    if (!confirm('명단을 저장할까요?\n(이름이 바뀐 학생은 비밀번호와 투표가 지워져요)')) return;

    var btn = $('btnSaveRoster');
    UI.busy(btn, '저장 중...');
    try {
      var res = await API.gas('tSaveRoster', { tpw: tpw, list: list });
      if (!res.ok) { UI.toast(res.msg); return; }
      UI.toast('✅ ' + res.count + '명 저장했어요');
      await load(tpw);
    } catch (e) {
      UI.toast('저장이 안 됐어요. 다시 눌러 주세요.');
    } finally {
      UI.idle(btn, '💾 명단 저장');
    }
  }

  async function resetPw(tpw, id) {
    if (!confirm(id + ' 학생의 비밀번호를 초기화할까요?\n(투표 내용은 그대로 남아요)')) return;
    try {
      var res = await API.gas('tResetPw', { tpw: tpw, id: id });
      if (!res.ok) { UI.toast(res.msg); return; }
      UI.toast('🔑 초기화했어요. 학생이 새로 만들면 돼요.');
      await load(tpw);
    } catch (e) {
      UI.toast('연결이 안 돼요.');
    }
  }

  // 붙여넣기: 줄마다 이름 1개 (번호가 같이 있으면 숫자는 지움)
  function applyPaste() {
    var lines = $('pasteArea').value.split(/\r?\n/).map(function (l) {
      var cells = l.split('\t').map(function (c) { return c.trim(); }).filter(function (c) { return c && !/^\d+$/.test(c); });
      return cells.length ? cells[cells.length - 1].replace(/\s/g, '') : '';
    }).filter(function (x) { return x; });
    var inputs = document.querySelectorAll('.name-in');
    if (!lines.length) { $('pasteErr').textContent = '붙여 넣은 이름이 없어요.'; return; }
    if (lines.length !== inputs.length && !confirm('이름이 ' + lines.length + '개예요. (칸은 ' + inputs.length + '개) 그래도 채울까요?')) return;
    inputs.forEach(function (inp, i) { if (lines[i] !== undefined) inp.value = lines[i]; });
    UI.closeModal('pasteModal');
    UI.toast('채웠어요. 확인 후 💾 저장을 눌러 주세요.');
  }

  return { load: load, save: save, resetPw: resetPw, applyPaste: applyPaste };
})();
