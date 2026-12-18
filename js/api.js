// ===== api.js : GAS 통신 (자동 재시도 3회) =====
var API = (function () {
  function url() { return String(APP_CONFIG.GAS_URL || '').trim(); }

  async function gas(action, data, retries) {
    data = data || {};
    retries = retries || 3;
    if (!url()) throw new Error('GAS 주소가 아직 없어요. js/config.js를 확인해 주세요.');
    var endpoint = url() + '?action=' + encodeURIComponent(action);
    var body = JSON.stringify(Object.assign({}, data, { action: action }));
    for (var i = 1; i <= retries; i++) {
      try {
        var res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: body
        });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return await res.json();
      } catch (e) {
        if (i === retries) throw e;
        await new Promise(function (r) { setTimeout(r, i * 1000); });
      }
    }
  }

  // 페이지 열 때 GAS 깨우기 (첫 응답 지연 줄이기)
  function warmup() {
    if (url()) fetch(url(), { method: 'GET' }).catch(function () {});
  }

  return { gas: gas, warmup: warmup, hasUrl: function () { return !!url(); } };
})();
