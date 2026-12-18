// ===== student.js : 학생 화면 흐름 =====
(function () {
  var $ = UI.$;
  var S = {
    id: '', name: '', pw: '', hasPw: false,
    data: null, step: 0,
    sel: { friend: '', kind: '', menu: '', dates: [] }
  };

  // ---------- 1. 로그인 ----------
  function goLogin() {
    UI.show('sLogin');
    UI.setBottom([{ text: '다음 →', primary: true, id: 'btnCheck', onClick: doCheck }]);
  }

  async function doCheck() {
    var id = $('inId').value.trim();
    var name = $('inName').value.replace(/\s/g, '');
    $('loginErr').textContent = '';
    if (!/^\d{4}$/.test(id)) { $('loginErr').textContent = '학번 4자리를 입력해 주세요. (예: 3205)'; return; }
    if (!name) { $('loginErr').textContent = '이름을 입력해 주세요.'; return; }

    var btn = $('btnCheck');
    UI.busy(btn, '확인 중...');
    try {
      var res = await API.gas('check', { id: id, name: name });
      if (!res.ok) { $('loginErr').textContent = res.msg; UI.idle(btn); return; }
      S.id = id; S.name = name; S.hasPw = res.hasPw;
      goPw();
    } catch (e) {
      $('loginErr').textContent = '연결이 안 돼요. 와이파이를 확인하고 다시 눌러 주세요.';
      UI.idle(btn);
    }
  }

  // ---------- 2. 비밀번호 ----------
  function goPw() {
    $('inPw').value = ''; $('inPw2').value = ''; $('pwErr').textContent = '';
    if (S.hasPw) {
      $('pwTitle').textContent = '🔒 비밀번호 4자리를 입력해 주세요';
      $('pwSub').textContent = S.name + ' 학생, 처음에 만든 비밀번호예요.';
      $('pw2Wrap').style.display = 'none';
      $('pwForgot').style.display = 'block';
    } else {
      $('pwTitle').textContent = '🔑 비밀번호를 만들어 주세요';
      $('pwSub').textContent = '투표를 고칠 때 필요해요. 숫자 4자리로 만들고 꼭 기억해요!';
      $('pw2Wrap').style.display = 'block';
      $('pwForgot').style.display = 'none';
    }
    UI.show('sPw');
    UI.setBottom([
      { text: '← 이전', onClick: goLogin },
      { text: S.hasPw ? '들어가기' : '만들기', primary: true, id: 'btnPw', onClick: doPw }
    ]);
    setTimeout(function () { $('inPw').focus(); }, 100);
  }

  async function doPw() {
    var pw = $('inPw').value.trim();
    $('pwErr').textContent = '';
    if (!/^\d{4}$/.test(pw)) { $('pwErr').textContent = '숫자 4자리를 입력해 주세요.'; return; }
    if (!S.hasPw && pw !== $('inPw2').value.trim()) { $('pwErr').textContent = '두 비밀번호가 달라요. 다시 입력해 주세요.'; return; }

    var btn = $('btnPw');
    UI.busy(btn, '확인 중...');
    try {
      var res = await API.gas(S.hasPw ? 'login' : 'setpw', { id: S.id, name: S.name, pw: pw });
      if (!res.ok) { $('pwErr').textContent = res.msg; UI.idle(btn); return; }
      S.pw = pw;
      S.data = res;
      if (res.myVote) {
        S.sel = {
          friend: res.myVote.friend, kind: res.myVote.kind,
          menu: res.myVote.menu, dates: res.myVote.dates.slice()
        };
        goDone(true);
      } else {
        S.sel = { friend: '', kind: '', menu: '', dates: [] };
        goStep(0);
      }
    } catch (e) {
      $('pwErr').textContent = '연결이 안 돼요. 다시 눌러 주세요.';
      UI.idle(btn);
    }
  }

  // ---------- 3. 투표 ----------
  function goStep(n) {
    S.step = n;
    var steps = $('steps').children;
    for (var i = 0; i < steps.length; i++) steps[i].classList.toggle('on', i <= n);
    $('stepLabel').textContent = n < 4 ? (n + 1) + ' / 4  ' + VoteSteps.TITLES[n] : '마지막 확인';
    $('qBox').innerHTML = VoteSteps.render(n, S.data, S.sel);
    UI.show('sVote');
    refreshBottom();
  }

  function refreshBottom() {
    var n = S.step;
    var last = n === VoteSteps.COUNT - 1;
    UI.setBottom([
      { text: '← 이전', disabled: n === 0, onClick: function () { goStep(n - 1); } },
      {
        text: last ? '📤 제출하기' : '다음 →', primary: true, id: 'btnNext',
        disabled: !VoteSteps.isDone(n, S.sel),
        onClick: last ? doSubmit : function () { goStep(n + 1); }
      }
    ]);
  }

  $('qBox').addEventListener('click', function (e) {
    var go = e.target.closest('[data-goto]');
    if (go) { goStep(Number(go.dataset.goto)); return; }
    var b = e.target.closest('[data-key]');
    if (!b) return;
    VoteSteps.pick(S.sel, b.dataset.key, b.dataset.val, S.data.dates);
    $('qBox').innerHTML = VoteSteps.render(S.step, S.data, S.sel);
    refreshBottom();
  });

  async function doSubmit() {
    var btn = $('btnNext');
    UI.busy(btn, '저장하는 중...');
    try {
      var res = await API.gas('submit', {
        id: S.id, name: S.name, pw: S.pw,
        friend: S.sel.friend, kind: S.sel.kind, menu: S.sel.menu, dates: S.sel.dates
      });
      if (!res.ok) { UI.toast(res.msg); UI.idle(btn, '📤 다시 제출하기'); return; }
      S.data.myVote = { friend: S.sel.friend, kind: S.sel.kind, menu: S.sel.menu, dates: S.sel.dates.slice() };
      goDone(false, res.updated);
    } catch (e) {
      UI.toast('연결이 안 돼요. 다시 눌러 주세요.');
      UI.idle(btn, '📤 다시 제출하기');
    }
  }

  // ---------- 4. 완료 + 결과 ----------
  function goDone(already, updated) {
    $('doneEmoji').textContent = already ? '🙌' : '🎉';
    $('doneTitle').textContent = already ? '이미 투표했어요' : (updated ? '수정 완료!' : '투표 완료!');
    $('doneSub').textContent = already ? '고치고 싶으면 아래 [내 투표 고치기]를 눌러요.' : '참여해 줘서 고마워요 😊';
    UI.show('sDone');
    UI.setBottom([
      { text: '✏️ 내 투표 고치기', onClick: function () { goStep(0); } },
      { text: '🔄 결과 새로고침', primary: true, id: 'btnRefresh', onClick: loadPublic }
    ]);
    loadPublic();
  }

  async function loadPublic() {
    var btn = $('btnRefresh');
    UI.busy(btn, '불러오는 중...');
    try {
      var res = await API.gas('public', {});
      if (res.ok) {
        $('pubCount').textContent = res.voted + ' / ' + res.total + '명 참여';
        UI.bars($('pubMenu'), res.menu, res.voted);
        UI.bars($('pubDate'), res.date, res.voted);
      }
    } catch (e) {
      UI.toast('결과를 못 불러왔어요. 다시 눌러 주세요.');
    }
    UI.idle(btn, '🔄 결과 새로고침');
  }

  // ---------- 시작 ----------
  $('inId').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('inName').focus(); });
  $('inName').addEventListener('keydown', function (e) { if (e.key === 'Enter') doCheck(); });
  $('inPw').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { if (S.hasPw) doPw(); else $('inPw2').focus(); }
  });
  $('inPw2').addEventListener('keydown', function (e) { if (e.key === 'Enter') doPw(); });
  $('helpBtn').addEventListener('click', function () { UI.openModal('helpModal'); });
  UI.bindModal('helpModal');

  if (!API.hasUrl()) {
    $('loginErr').textContent = '⚙️ 선생님: js/config.js에 GAS 주소를 넣어 주세요.';
  }
  API.warmup();
  goLogin();
})();
