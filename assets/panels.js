/* the two header icons that used to do nothing: search over the real course list,
   and a suggestions panel built from the same list. nothing here invents a course,
   a lesson or a claim: every row comes from assets/catalog.js, which is the library. */
(function () {
  'use strict';
  var SV = window.__SV || '';
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function list() { return (window.CATALOG || []).slice(); }
  function readJSON(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  /* arabic-insensitive matching: alef forms, ta marbuta, alef maqsura, harakat */
  function norm(s) {
    return String(s || '').toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
      .replace(/\u0649/g, '\u064A').replace(/\u0626/g, '\u064A')
      .replace(/\u0629/g, '\u0647').replace(/\u0624/g, '\u0648')
      .replace(/\s+/g, ' ').trim();
  }
  function href(c) { return c.href + (c.href.indexOf('?') >= 0 ? '&' : '?') + 'v=' + SV; }

  var CSS = ''
    + '.hbtn{border:0;padding:0;margin:0;display:grid;place-items:center;cursor:pointer;-webkit-tap-highlight-color:transparent;color:inherit;font:inherit;background:transparent}'
    + '.pnl{position:fixed;inset:0;z-index:60;background:rgba(16,20,26,.55);display:none}'
    + '.pnl.on{display:block}'
    + '.pnl .sheet{position:absolute;inset-inline:0;top:0;bottom:0;max-width:430px;margin:0 auto;background:#FBF4E4;display:flex;flex-direction:column;animation:pnlIn .26s cubic-bezier(.2,.8,.2,1)}'
    + '@keyframes pnlIn{from{opacity:0;transform:translateY(-12px)}to{opacity:1;transform:none}}'
    + '.pnl .phead{display:flex;align-items:center;gap:10px;padding:14px 16px;background:#23282F;border-bottom:2px solid rgba(243,192,74,.6)}'
    + '.pnl .phead b{flex:1;font-size:17px;font-weight:900;color:#F3C04A}'
    + '.pnl .x{width:34px;height:34px;border:1px solid rgba(243,192,74,.6);border-radius:50%;background:rgba(243,192,74,.12);color:#F3C04A;font-size:20px;font-weight:900;line-height:1;cursor:pointer;display:grid;place-items:center;padding:0;font-family:inherit}'
    + '.pnl .sf{padding:12px 16px 6px}'
    + '.pnl .sf input{width:100%;height:48px;border-radius:14px;border:1.6px solid rgba(35,40,47,.16);background:#FFFDF7;font-family:inherit;font-size:15px;font-weight:800;color:#23282F;padding:0 14px;outline:0;box-sizing:border-box}'
    + '.pnl .sf input:focus{border-color:#E8AE4A;box-shadow:0 0 0 3px rgba(243,192,74,.2)}'
    + '.pnl .lst{flex:1;overflow:auto;padding:6px 16px 96px}'
    + '.pnl .cap{margin:14px 2px 2px;font-size:12.5px;font-weight:900;color:#C9761F}'
    + '.pnl .it{display:flex;align-items:center;gap:11px;background:#FFFDF7;border:1px solid rgba(35,40,47,.09);border-radius:16px;padding:13px 14px;margin-top:9px;text-decoration:none;box-shadow:0 10px 22px -20px rgba(35,40,47,.85)}'
    + '.pnl .it .dot{width:9px;height:9px;border-radius:50%;background:#EF9636;flex:none}'
    + '.pnl .it .tx{min-width:0}'
    + '.pnl .it b{display:block;font-size:14.5px;font-weight:900;color:#23282F}'
    + '.pnl .it .sb{display:block;font-size:12px;font-weight:700;color:#6F6A5B;margin-top:2px}'
    + '.pnl .emp{margin:18px 4px;font-size:13.5px;font-weight:800;color:#6F6A5B;text-align:center;line-height:1.7}'
    + '.pnl .note{margin:12px 2px 2px;padding:12px 14px;border-radius:14px;background:rgba(243,192,74,.16);font-size:12.5px;font-weight:800;color:#6B4A12;line-height:1.7}'
    + '.pnl .note a{color:#B26A12;font-weight:900}'
    + '.pnl .more{display:block;margin:16px 2px 0;text-align:center;font-size:13px;font-weight:900;color:#B26A12;text-decoration:none}';
  var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

  var wrap = document.createElement('div');
  wrap.className = 'pnl';
  wrap.setAttribute('role', 'dialog');
  wrap.setAttribute('aria-modal', 'true');
  wrap.innerHTML = '<div class="sheet"><div class="phead"><b id="pnlTitle"></b>'
    + '<button class="x" type="button" aria-label="إغلاق">×</button></div>'
    + '<div class="sf" id="pnlSearch"><input type="search" id="pnlQ" placeholder="اكتب اسم الكورس أو المادة" aria-label="بحث"></div>'
    + '<div class="lst" id="pnlList"></div></div>';
  document.body.appendChild(wrap);

  var title = wrap.querySelector('#pnlTitle'), listBox = wrap.querySelector('#pnlList'),
      searchBox = wrap.querySelector('#pnlSearch'), input = wrap.querySelector('#pnlQ'),
      lastBtn = null;

  function item(c, note) {
    var sub = esc(c.subject) + (note ? ' · ' + esc(note) : '');
    return '<a class="it" href="' + href(c) + '"><span class="dot"></span><span class="tx"><b>' + esc(c.title)
      + '</b><span class="sb">' + sub + '</span></span></a>';
  }
  function renderSearch(q) {
    var all = list(), needle = norm(q);
    var hits = needle ? all.filter(function (c) {
      return norm(c.title).indexOf(needle) >= 0 || norm(c.subject).indexOf(needle) >= 0
        || norm(c.note).indexOf(needle) >= 0;
    }) : all;
    if (!hits.length) {
      listBox.innerHTML = '<p class="emp">مفيش كورس بالكلمة دي.<br>جرّب اسم تاني، أو شوف المكتبة كلها.</p>'
        + '<a class="more" href="courses.html' + (SV ? '?v=' + SV : '') + '">المكتبة كلها</a>';
      return;
    }
    listBox.innerHTML = (needle ? '' : '<p class="cap">كل الكورسات</p>')
      + hits.map(function (c) { return item(c); }).join('');
  }
  function renderSugg() {
    var all = list(), student = readJSON('esam_student');
    var html = '';
    if (!student || !student.name) {
      html += '<p class="note">لسه مفيش بيانات محفوظة على الجهاز ده. لو سجّلتي، الاقتراحات تبقى على مقاس صفّك. '
        + '<a href="signup.html' + (SV ? '?v=' + SV : '') + '">سجّلي بياناتك</a></p>';
    }
    var byTitle = {};
    all.forEach(function (c) { byTitle[c.title] = c; });
    var groups = [
      ['مراجعة قبل الاختبار', 'كورس مراجعة الوحدة'],
      ['لو لسه بتبدأ', 'كورس النسب والتناسب'],
      ['لو عايز حاجة أصعب', 'كورس الموهبة والذكاء']
    ];
    var used = {};
    groups.forEach(function (g) {
      var c = byTitle[g[1]];
      if (!c) return;
      used[c.title] = 1;
      html += '<p class="cap">' + esc(g[0]) + '</p>' + item(c, c.note);
    });
    var rest = all.filter(function (c) { return !used[c.title]; });
    if (rest.length) {
      html += '<p class="cap">كمان في المكتبة</p>' + rest.map(function (c) { return item(c); }).join('');
    }
    if (!all.length) html = '<p class="emp">مفيش كورسات في المكتبة لسه.</p>';
    html += '<a class="more" href="courses.html' + (SV ? '?v=' + SV : '') + '">شوف المكتبة كلها</a>';
    listBox.innerHTML = html;
  }
  function lock(on) { document.documentElement.style.overflow = on ? 'hidden' : ''; }
  function open(which, btn) {
    lastBtn = btn || null;
    if (which === 'search') {
      title.textContent = 'بحث';
      searchBox.style.display = '';
      input.value = '';
      renderSearch('');
      wrap.classList.add('on'); lock(true);
      setTimeout(function () { try { input.focus(); } catch (e) {} }, 80);
    } else {
      title.textContent = 'اقتراحات';
      searchBox.style.display = 'none';
      renderSugg();
      wrap.classList.add('on'); lock(true);
    }
  }
  function close() {
    wrap.classList.remove('on'); lock(false);
    if (lastBtn && lastBtn.focus) { try { lastBtn.focus(); } catch (e) {} }
  }
  wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
  wrap.querySelector('.x').addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && wrap.classList.contains('on')) close(); });
  input.addEventListener('input', function () { renderSearch(input.value); });
  input.addEventListener('search', function () { renderSearch(input.value); });

  [].slice.call(document.querySelectorAll('[data-panel]')).forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.preventDefault();
      open(b.getAttribute('data-panel'), b);
    });
  });
})();
