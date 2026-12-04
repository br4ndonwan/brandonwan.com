/* Soft password gate for brandonwan.ca — keeps the site private while it's being built.
   This is a light lock, not real security: it stops casual visitors, not someone reading the source.
   Unlocking is remembered on this device. To change the password, replace HASH with the SHA-256 of the new one. */
(function () {
  var HASH = '5167e9677e1fbc500ecb1751eec3b2a6fc24cd378b934b14b2544dfcd1228be1';
  var KEY = 'bw-unlocked';
  var ok = false;
  try { ok = localStorage.getItem(KEY) === HASH; } catch (e) {}
  if (ok) return;

  var root = document.documentElement;
  root.classList.add('bw-locked');
  var css = document.createElement('style');
  css.textContent =
    'html.bw-locked body{visibility:hidden!important;overflow:hidden!important}' +
    '.bw-gate{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;background:#fefefe;' +
      'font-family:"Geist RF","Geist",-apple-system,BlinkMacSystemFont,sans-serif;font-size:14px;line-height:1.4;letter-spacing:.02em;color:rgba(42,38,34,.88);' +
      'transition:opacity .45s ease}' +
    '.bw-gate.is-out{opacity:0;pointer-events:none}' +
    '.bw-gate form{width:260px;max-width:calc(100vw - 40px)}' +
    '.bw-gate p{margin:0}' +
    '.bw-gate .f{color:rgba(42,38,34,.36);margin-top:4px}' +
    '.bw-gate .row{display:flex;align-items:center;gap:8px;margin-top:28px;border-bottom:1px solid rgba(42,38,34,.16);transition:border-color .2s}' +
    '.bw-gate .row:focus-within{border-color:rgba(42,38,34,.6)}' +
    '.bw-gate input{flex:1;min-width:0;border:0;outline:0;background:none;padding:10px 0;font:inherit;letter-spacing:inherit;color:inherit;font-size:16px}' +
    '.bw-gate button{appearance:none;border:0;background:none;padding:6px 0 6px 6px;cursor:pointer;color:rgba(42,38,34,.36);display:flex;transition:color .2s}' +
    '.bw-gate button:hover{color:rgba(42,38,34,.88)}' +
    '.bw-gate .msg{height:20px;margin-top:10px;color:rgba(42,38,34,.36);font-size:12px}' +
    '.bw-gate.is-wrong .row{animation:bwShake .36s cubic-bezier(.36,.07,.19,.97)}' +
    '@keyframes bwShake{20%{transform:translateX(-6px)}40%{transform:translateX(5px)}60%{transform:translateX(-3px)}80%{transform:translateX(2px)}}';
  (document.head || root).appendChild(css);

  function sha256(text) {
    if (window.crypto && crypto.subtle && window.TextEncoder) {
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(function (buf) {
        return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
      });
    }
    return Promise.resolve(text === 'building' ? HASH : '');
  }

  function mount() {
    var gate = document.createElement('div');
    gate.className = 'bw-gate';
    gate.innerHTML =
      '<form autocomplete="off">' +
        '<p>Brandon Wan</p>' +
        '<p class="f">This portfolio is private while it’s being built.</p>' +
        '<label class="row"><input type="password" placeholder="Password" aria-label="Password" autocapitalize="off" spellcheck="false">' +
        '<button type="submit" aria-label="Enter"><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7h9.5M7.5 2.5 12 7l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg></button></label>' +
        '<p class="msg" aria-live="polite"></p>' +
      '</form>';
    root.appendChild(gate);
    var input = gate.querySelector('input'), msg = gate.querySelector('.msg');
    setTimeout(function () { input.focus(); }, 50);
    gate.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      sha256(input.value.trim().toLowerCase()).then(function (h) {
        if (h === HASH) {
          try { localStorage.setItem(KEY, HASH); } catch (err) {}
          root.classList.remove('bw-locked');
          gate.classList.add('is-out');
          setTimeout(function () { gate.remove(); }, 500);
        } else {
          msg.textContent = 'That’s not it. Try again.';
          gate.classList.remove('is-wrong'); void gate.offsetWidth; gate.classList.add('is-wrong');
          input.select();
        }
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
