// ===== ui.js : 화면 공통 도우미 =====
var UI = (function () {
  function $(id) { return document.getElementById(id); }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function show(id) {
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.toggle('on', s.id === id); });
    window.scrollTo(0, 0);
  }

  function toast(msg) {
    var t = $('toast');
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(t._h);
    t._h = setTimeout(function () { t.classList.remove('on'); }, 2400);
  }

  // 하단 고정 버튼 [{text, primary, disabled, onClick, id}]
  function setBottom(btns) {
    var bar = $('bottomBar');
    bar.innerHTML = '';
    btns.forEach(function (b) {
      var el = document.createElement('button');
      el.className = 'btn' + (b.primary ? ' primary' : '') + (b.small ? ' small' : '');
      el.textContent = b.text;
      if (b.id) el.id = b.id;
      el.disabled = !!b.disabled;
      el.onclick = b.onClick;
      bar.appendChild(el);
    });
    bar.style.display = btns.length ? 'flex' : 'none';
  }

  function busy(btn, text) {
    if (!btn) return;
    btn.dataset.label = btn.textContent;
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span>' + esc(text);
  }

  function idle(btn, text) {
    if (!btn) return;
    btn.disabled = false;
    btn.textContent = text || btn.dataset.label || '';
  }

  // 가로 막대 그래프. total = 기준 인원(너비 %), sort = 많은 순 정렬
  function bars(el, items, total, opts) {
    opts = opts || {};
    var list = items.slice();
    if (opts.sort) list.sort(function (a, b) { return b.count - a.count; });
    if (!list.length || !total) {
      el.innerHTML = '<p class="empty">아직 투표가 없어요</p>';
      return;
    }
    var max = 0;
    list.forEach(function (it) { if (it.count > max) max = it.count; });
    el.innerHTML = list.map(function (it) {
      var pct = total ? Math.round(it.count / total * 100) : 0;
      var top = max > 0 && it.count === max;
      return '<div class="bar-row' + (top ? ' lead-row' : '') + '">' +
        '<div class="bar-top"><span>' + (top && opts.medal ? '🥇 ' : '') + esc(it.label) + '</span>' +
        '<b>' + it.count + '표</b></div>' +
        '<div class="bar-track"><div class="bar-fill" style="width:' + pct + '%"></div></div></div>';
    }).join('');
  }

  function openModal(id) { $(id).classList.add('on'); }
  function closeModal(id) { $(id).classList.remove('on'); }

  function bindModal(id) {
    var m = $(id);
    m.addEventListener('click', function (e) {
      if (e.target === m || e.target.hasAttribute('data-close')) closeModal(id);
    });
  }

  return { $: $, esc: esc, show: show, toast: toast, setBottom: setBottom, busy: busy, idle: idle, bars: bars, openModal: openModal, closeModal: closeModal, bindModal: bindModal };
})();
