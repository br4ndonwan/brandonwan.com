/* Footer pills (after pdepablo.com and Gentle Systems): name, Twitter / LinkedIn / Resume, Contact.
   Drop <script src="bw-footer.js" defer></script> into a page. It fills <footer id="bw-footer"> if the
   page has one, otherwise it adds the footer to the end of the page. */
(function () {
  var EMAIL = 'hello@brandonwan.ca';
  var LINKS = [
    ['Twitter', 'https://x.com/br4ndonwan'],
    ['LinkedIn', 'https://linkedin.com/in/brandontywan'],
    ['Resume', 'BrandonWanResume.pdf']
  ];

  var css = document.createElement('style');
  css.textContent =
    '.site-footer{display:none!important}' +
    '.bw-footer{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:120px;padding:0 clamp(20px,3.333vw,48px) 24px;' +
      'font:400 13px/1 "Geist","Geist RF",-apple-system,BlinkMacSystemFont,sans-serif;letter-spacing:.01em;color:#0a0a0a;-webkit-font-smoothing:antialiased}' +
    
    '.bw-footer .f-row{display:flex;gap:8px;min-width:0}' +
    '.bw-footer .f-social{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:8px}' +
    '.bw-footer .f-pill{display:flex;align-items:center;height:32px;padding:0 12px;border-radius:10px;background:rgba(242,242,242,.5);color:#0a0a0a;' +
      'text-decoration:none;white-space:nowrap;min-width:0;transition:background-color .15s ease-out,scale .15s ease-out;-webkit-tap-highlight-color:transparent}' +
    '.bw-footer .f-line{flex:1 1 auto}' +
    '.bw-footer .f-line span{overflow:hidden;text-overflow:ellipsis}' +
            '.bw-footer .f-social .f-pill{justify-content:flex-start}' +
    '.bw-footer .f-mail{justify-content:space-between;gap:16px;cursor:pointer;border:0;font:inherit;letter-spacing:inherit;width:100%}' +
    '.bw-footer .f-mail .m{color:rgba(0,0,0,.4);overflow:hidden;text-overflow:ellipsis}' +
    '.bw-footer .f-mail.is-copied{animation:bwf-boing .55s ease}' +
    '@keyframes bwf-boing{30%{scale:.96}60%{scale:1.015}100%{scale:1}}' +
    '@media (hover:hover) and (pointer:fine){.bw-footer a.f-pill:hover,.bw-footer .f-mail:hover{background:#f2f2f2}.bw-footer .f-mail:hover .m{color:#0a0a0a}}' +
    '.bw-footer a.f-pill:active,.bw-footer .f-mail:active{scale:.97}' +
    '@media (max-width:900px){.bw-footer{grid-template-columns:1fr;gap:8px;margin-top:80px}}' +
    '@media (max-width:640px){.bw-footer .f-pill{height:40px}}' + /* taller on phones, to match the nav dock */
            '@media (max-width:360px){.bw-footer .f-mail .m{display:none}}';
  document.head.appendChild(css);

  function build() {
    var f = document.getElementById('bw-footer');
    if (!f) { f = document.createElement('footer'); f.id = 'bw-footer'; document.body.appendChild(f); }
    f.className = 'bw-footer';
    if (document.querySelector('.bw-nav, script[src*="bw-nav"]')) f.classList.add('has-nav');
    f.innerHTML =
      '<div class="f-row"><p class="f-pill f-line" style="margin:0"><span>© ' + new Date().getFullYear() + ' Brandon Wan</span></p>' +
      '</div>' +
      '<nav class="f-social" aria-label="Elsewhere">' + LINKS.map(function (l) {
        return '<a class="f-pill" href="' + l[1] + '" target="_blank" rel="noopener">' + l[0] + '</a>';
      }).join('') + '</nav>' +
      '<a class="f-pill f-mail" href="mailto:' + EMAIL + '"><span>Contact</span><span class="m">' + EMAIL + '</span></a>';


    var mail = f.querySelector('.f-mail'), m = mail.querySelector('.m'), timer;
    mail.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || !navigator.clipboard) return;
      e.preventDefault();
      navigator.clipboard.writeText(EMAIL).then(function () {
        mail.classList.remove('is-copied'); void mail.offsetWidth; mail.classList.add('is-copied');
        m.textContent = 'Copied to clipboard';
        clearTimeout(timer);
        timer = setTimeout(function () { m.textContent = EMAIL; mail.classList.remove('is-copied'); }, 1800);
      }, function () { location.href = 'mailto:' + EMAIL; });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
