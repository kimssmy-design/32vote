// ===== vote-steps.js : 투표 질문 화면 (한 화면에 한 질문) =====
var VoteSteps = (function () {
  var esc = UI.esc;
  var TITLES = ['🤝 우정상', '😇 선행상', '🍔 메뉴', '📅 날짜'];

  function shortNo(id) { return Number(String(id).slice(-2)) + '번'; }

  function friendGrid(classmates, selected, key) {
    return '<div class="grid">' + classmates.map(function (c) {
      return '<button class="chip' + (selected === c.id ? ' on' : '') + '" data-key="' + key + '" data-val="' + esc(c.id) + '">' +
        '<small>' + shortNo(c.id) + '</small>' + esc(c.name) + '</button>';
    }).join('') + '</div>';
  }

  function stepFriend(d, sel) {
    return '<h2 class="q-title">🤝 우리반 우정상</h2>' +
      '<p class="q-sub">친구들과 사이좋게 지내고 반을 따뜻하게 만든 친구 <b>1명</b>을 골라 주세요.</p>' +
      friendGrid(d.classmates, sel.friend, 'friend');
  }

  function stepKind(d, sel) {
    return '<h2 class="q-title">😇 우리반 선행상</h2>' +
      '<div class="notice">⚠️ <b>친한 친구를 고르는 상이 아니에요!</b><br>올해 실제로 남을 돕거나 착한 일을 한 모습이 떠오르는 친구 <b>1명</b>을 골라 주세요.</div>' +
      friendGrid(d.classmates, sel.kind, 'kind');
  }

  function stepMenu(d, sel) {
    return '<h2 class="q-title">🍔 배달 음식 메뉴</h2>' +
      '<div class="info">💰 반 예산 <b>' + d.budget.toLocaleString() + '원</b><br>🍔 햄버거 단품 + 🥤 캔콜라<br>🍟 감자튀김은 없어요</div>' +
      '<p class="q-sub">먹고 싶은 가게 <b>1곳</b>을 골라 주세요.</p>' +
      '<div class="opts">' + d.menus.map(function (m) {
        return '<button class="opt' + (sel.menu === m.name ? ' on' : '') + '" data-key="menu" data-val="' + esc(m.name) + '">' +
          '<span class="mark"></span><span class="opt-text">' + esc(m.emoji) + ' ' + esc(m.name) + '</span></button>';
      }).join('') + '</div>';
  }

  function stepDate(d, sel) {
    return '<h2 class="q-title">📅 배달 날짜</h2>' +
      '<div class="info">🕒 모두 <b>방과 후</b>에 받아서 집에 들고 가요</div>' +
      '<p class="q-sub">가능한 날을 <b>모두</b> 골라 주세요. (여러 개 가능)</p>' +
      '<div class="opts">' + d.dates.map(function (x) {
        return '<button class="opt check' + (sel.dates.indexOf(x) !== -1 ? ' on' : '') + '" data-key="dates" data-val="' + esc(x) + '">' +
          '<span class="mark"></span><span class="opt-text">' + esc(x) + '</span></button>';
      }).join('') + '</div>';
  }

  function nameOf(d, id) {
    for (var i = 0; i < d.classmates.length; i++) if (d.classmates[i].id === id) return d.classmates[i].name;
    return '-';
  }

  function stepConfirm(d, sel) {
    var rows = [
      ['🤝 우정상', nameOf(d, sel.friend), 0],
      ['😇 선행상', nameOf(d, sel.kind), 1],
      ['🍔 메뉴', sel.menu, 2],
      ['📅 날짜', sel.dates.join(', '), 3]
    ];
    return '<h2 class="q-title">✅ 마지막 확인</h2>' +
      '<p class="q-sub">이대로 낼까요? 고칠 곳은 <b>고치기</b>를 눌러요.</p>' +
      '<div class="summary">' + rows.map(function (r) {
        return '<div class="sum-row"><span class="sum-k">' + r[0] + '</span><span class="sum-v">' + esc(r[1]) + '</span>' +
          '<button class="link" data-goto="' + r[2] + '">고치기</button></div>';
      }).join('') + '</div>' +
      '<p class="hint">🔒 누가 누구를 골랐는지는 친구들에게 보이지 않아요.</p>';
  }

  var RENDER = [stepFriend, stepKind, stepMenu, stepDate, stepConfirm];

  function render(step, d, sel) { return RENDER[step](d, sel); }

  function isDone(step, sel) {
    if (step === 0) return !!sel.friend;
    if (step === 1) return !!sel.kind;
    if (step === 2) return !!sel.menu;
    if (step === 3) return sel.dates.length > 0;
    return true;
  }

  // 선택 처리 (data-key / data-val 버튼)
  function pick(sel, key, val, dateOrder) {
    if (key === 'dates') {
      var i = sel.dates.indexOf(val);
      if (i === -1) sel.dates.push(val); else sel.dates.splice(i, 1);
      sel.dates.sort(function (a, b) { return dateOrder.indexOf(a) - dateOrder.indexOf(b); });
    } else {
      sel[key] = val;
    }
  }

  return { COUNT: RENDER.length, TITLES: TITLES, render: render, isDone: isDone, pick: pick };
})();
