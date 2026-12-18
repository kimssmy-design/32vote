// ===== teacher-dash.js : 대시보드 =====
var TeacherDash = (function () {
  var $ = UI.$;

  async function load(tpw) {
    var btn = $('btnStats');
    UI.busy(btn, '불러오는 중...');
    try {
      var res = await API.gas('tStats', { tpw: tpw });
      if (!res.ok) { UI.toast(res.msg); return; }
      render(res);
    } catch (e) {
      UI.toast('연결이 안 돼요. 다시 눌러 주세요.');
    } finally {
      UI.idle(btn, '🔄 새로고침');
    }
  }

  function render(r) {
    $('dashTime').textContent = '마지막 확인: ' + r.updatedAt;
    $('joinNum').textContent = r.voted + ' / ' + r.total + '명';
    $('joinBar').style.width = (r.total ? Math.round(r.voted / r.total * 100) : 0) + '%';
    $('notVoted').innerHTML = r.notVoted.length
      ? r.notVoted.map(function (s) {
          return '<span class="nv-chip">' + Number(s.id.slice(-2)) + ' ' + UI.esc(s.name) + '</span>';
        }).join('')
      : '<span class="all-done">🎉 모두 참여했어요!</span>';

    $('dBudget').textContent = '💰 예산 ' + r.budget.toLocaleString() + '원 · 햄버거 단품 + 캔콜라';
    UI.bars($('dFriend'), r.friend, r.voted, { medal: true });
    UI.bars($('dKind'), r.kind, r.voted, { medal: true });
    UI.bars($('dMenu'), r.menu, r.voted, { medal: true });
    UI.bars($('dDate'), r.date, r.voted, { medal: true });
  }

  return { load: load };
})();
