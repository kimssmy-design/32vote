// ===== teacher.js : 선생님 화면 흐름 =====
(function () {
  var $ = UI.$;
  var tpw = '';

  function saveSession(v) { try { sessionStorage.setItem('cv_tpw', v); } catch (e) {} }
  function readSession() { try { return sessionStorage.getItem('cv_tpw') || ''; } catch (e) { return ''; } }

  async function login(pw, silent) {
    var btn = $('btnTLogin');
    $('tLoginErr').textContent = '';
    if (!pw) { $('tLoginErr').textContent = '비밀번호를 입력해 주세요.'; return; }
    UI.busy(btn, '확인 중...');
    try {
      var res = await API.gas('tLogin', { tpw: pw });
      if (!res.ok) {
        if (!silent) $('tLoginErr').textContent = res.msg;
        saveSession('');
        return;
      }
      tpw = pw;
      saveSession(pw);
      UI.show('tMain');
      switchTab('dash');
    } catch (e) {
      $('tLoginErr').textContent = '연결이 안 돼요. (GAS 주소를 확인해 주세요)';
    } finally {
      UI.idle(btn, '들어가기');
    }
  }

  function switchTab(name) {
    document.querySelectorAll('.nav-btn').forEach(function (b) { b.classList.toggle('on', b.dataset.tab === name); });
    document.querySelectorAll('.tab').forEach(function (t) { t.classList.toggle('on', t.id === 'tab-' + name); });
    if (name === 'dash') TeacherDash.load(tpw);
    else TeacherRoster.load(tpw);
  }

  $('btnTLogin').addEventListener('click', function () { login($('inTpw').value.trim()); });
  $('inTpw').addEventListener('keydown', function (e) { if (e.key === 'Enter') login($('inTpw').value.trim()); });
  document.querySelectorAll('.nav-btn').forEach(function (b) {
    b.addEventListener('click', function () { switchTab(b.dataset.tab); });
  });
  $('btnStats').addEventListener('click', function () { TeacherDash.load(tpw); });
  $('btnSaveRoster').addEventListener('click', function () { TeacherRoster.save(tpw); });
  $('rosterBody').addEventListener('click', function (e) {
    var r = e.target.closest('[data-reset]');
    if (r) TeacherRoster.resetPw(tpw, r.dataset.reset);
  });
  $('btnPaste').addEventListener('click', function () {
    $('pasteArea').value = ''; $('pasteErr').textContent = '';
    UI.openModal('pasteModal');
  });
  $('btnPasteApply').addEventListener('click', TeacherRoster.applyPaste);
  $('tHelpBtn').addEventListener('click', function () { UI.openModal('tHelpModal'); });
  UI.bindModal('pasteModal');
  UI.bindModal('tHelpModal');

  if (!API.hasUrl()) $('tLoginErr').textContent = '⚙️ js/config.js에 GAS 주소를 넣어 주세요.';
  API.warmup();
  var saved = readSession();
  if (saved) login(saved, true);
})();
