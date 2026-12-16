/* 포트폴리오 열람 기록
   - ?from=회사명 : 회사별 링크. 팝업 없이 회사명 기록
   - ?via=saramin : 유입 경로 기록(사람인). 회사명은 팝업으로 입력
   - ?me=1        : 본인 기기 표시(기록 안 함), ?me=0 으로 해제
   기록은 구글 시트(Apps Script 웹 앱)로 전송 */
(function () {
  var EP = 'https://script.google.com/macros/s/AKfycbzxV87QQpJqPPo3MfK0EqhxW_ZBpi0gJECzZn35mqY5sgY2td_w5yWfQ3CA8QJjVmJF7A/exec';
  function get(k) { try { return localStorage.getItem(k) } catch (e) { return null } }
  function put(k, v) { try { localStorage.setItem(k, v) } catch (e) {} }
  function del(k) { try { localStorage.removeItem(k) } catch (e) {} }
  function rid() { return Math.random().toString(36).slice(2, 10) }

  var q = new URLSearchParams(location.search);
  if (q.get('me') === '1') put('pf_me', '1');
  if (q.get('me') === '0') del('pf_me');
  var me = get('pf_me') === '1';
  var from = (q.get('from') || '').trim().slice(0, 60);
  if (from) { put('pf_co', from); put('pf_src', '전용 링크') }
  var via = (q.get('via') || '').trim().slice(0, 30);
  if (via) put('pf_via', via);

  var vid = get('pf_vid'); if (!vid) { vid = rid(); put('pf_vid', vid) }
  var sid; try { sid = sessionStorage.getItem('pf_sid'); if (!sid) { sid = rid(); sessionStorage.setItem('pf_sid', sid) } } catch (e) { sid = rid() }
  var dev = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? '휴대폰' : 'PC';
  var page = decodeURIComponent(location.pathname.split('/').pop() || 'index.html');
  var t0 = Date.now();

  function send(ev, detail, beacon) {
    if (me || EP.indexOf('http') !== 0) return;
    var body = JSON.stringify({
      t: ev, co: get('pf_co') || '', via: get('pf_via') || '', src: get('pf_src') || '',
      page: page, hash: decodeURIComponent(location.hash.slice(1)), detail: detail || '',
      dev: dev, w: innerWidth, vid: vid, sid: sid, ref: (function () { try { return new URL(document.referrer).hostname } catch (e) { return '' } })()
    });
    try {
      if (beacon && navigator.sendBeacon && navigator.sendBeacon(EP, new Blob([body], { type: 'text/plain' }))) return;
      fetch(EP, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain' }, body: body }).catch(function () {});
    } catch (e) {}
  }

  function start() {
    send('열람');
    addEventListener('hashchange', function () { send('이동') });
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
      var h = a.getAttribute('href') || '';
      if (/\.pdf(\?|$)/i.test(h)) send('PDF', decodeURIComponent(h.split('/').pop()));
      else if (/^https?:/i.test(h)) send('외부 링크', h.slice(0, 150));
    }, true);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') send('이탈', Math.round((Date.now() - t0) / 1000) + '초', true);
    });
  }

  if (me || get('pf_co')) { start(); return }

  /* 회사명 입력 팝업 (필수) */
  var css = '.pf-gate{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:24px max(20px,env(safe-area-inset-right)) 24px max(20px,env(safe-area-inset-left));background:rgba(246,246,243,.72);-webkit-backdrop-filter:blur(18px) saturate(1.4);backdrop-filter:blur(18px) saturate(1.4);font-family:"Pretendard Variable",Pretendard,-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;color:#111311}'
    + '.pf-card{width:100%;max-width:400px;padding:32px 28px 28px;border-radius:24px;background:#fff;box-shadow:0 0 0 1px rgba(17,19,17,.06),0 24px 60px -20px rgba(17,19,17,.28)}'
    + '.pf-card h2{margin:0;font-size:21px;font-weight:700;line-height:1.4;letter-spacing:-.035em}'
    + '.pf-card p{margin:8px 0 0;font-size:14.5px;line-height:1.6;color:#5d605b;letter-spacing:-.01em}'
    + '.pf-card form{margin-top:22px;display:grid;gap:10px}'
    + '.pf-card input{width:100%;box-sizing:border-box;height:50px;padding:0 16px;border:1px solid rgba(17,19,17,.16);border-radius:14px;font:inherit;font-size:16px;color:#111311;background:#fff;outline:none;transition:border-color .2s,box-shadow .2s}'
    + '.pf-card input:focus{border-color:#0f6a48;box-shadow:0 0 0 4px rgba(15,106,72,.12)}'
    + '.pf-card button{height:50px;border:0;border-radius:14px;font:inherit;font-size:16px;font-weight:600;color:#fff;background:#111311;cursor:pointer;transition:opacity .2s}'
    + '.pf-card button:disabled{opacity:.35;cursor:default}'
    + '.pf-card small{display:block;margin-top:14px;font-size:12.5px;line-height:1.55;color:#8a8d87}'
    + 'html.pf-lock,html.pf-lock body{overflow:hidden}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  document.documentElement.classList.add('pf-lock');
  var g = document.createElement('div'); g.className = 'pf-gate'; g.setAttribute('role', 'dialog'); g.setAttribute('aria-modal', 'true'); g.setAttribute('aria-labelledby', 'pf-t');
  g.innerHTML = '<div class="pf-card"><h2 id="pf-t">백태현 포트폴리오</h2>'
    + '<p>보시는 분의 회사명을 입력해 주세요.</p>'
    + '<form novalidate><input id="pf-co" name="co" type="text" autocomplete="organization" maxlength="60" placeholder="회사명" aria-label="회사명">'
    + '<button type="submit" disabled>포트폴리오 보기</button></form>'

    + '</div>';
  function mount() {
    document.body.appendChild(g);
    var f = g.querySelector('form'), i = g.querySelector('input'), b = g.querySelector('button');
    i.addEventListener('input', function () { b.disabled = !i.value.trim() });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var v = i.value.trim().slice(0, 60); if (!v) return;
      put('pf_co', v); if (!get('pf_src')) put('pf_src', '팝업 입력');
      g.remove(); document.documentElement.classList.remove('pf-lock');
      send('회사명 입력'); start();
    });
    setTimeout(function () { try { i.focus({ preventScroll: true }) } catch (e) {} }, 60);
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
