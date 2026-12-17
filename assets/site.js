(function () {
  'use strict';
  function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* the grade the student picked on this device. it is remembered the moment the
     chip is tapped, and a registered student's own grade follows it. */
  var PICK_KEY = 'esam_pick';
  function rememberGrade(grade) {
    if (!grade) return;
    try { localStorage.setItem(PICK_KEY, JSON.stringify({ grade: grade, at: Date.now() })); } catch (err) {}
    var st = null;
    try { st = JSON.parse(localStorage.getItem('esam_student') || 'null'); } catch (err) {}
    if (st && st.name) {
      st.grade = grade;
      try { localStorage.setItem('esam_student', JSON.stringify(st)); } catch (err) {}
    }
  }

  /* ================= home: stage tabs, grade chips, subject cards ================= */
  var STAGES = {
    'الابتدائي': ['الثالث', 'الرابع', 'الخامس', 'السادس'],
    'الإعدادي': ['الأول', 'الثاني', 'الثالث'],
    'الثانوي': ['الأول', 'الثاني', 'الثالث']
  };
  var stageBar = document.querySelector('.stagebar');
  var yearsBox = document.querySelector('.years');
  var subsBox = document.querySelector('.subs');

  function selectedStage() {
    var s = stageBar ? stageBar.querySelector('.sg.on') : null;
    return s ? s.textContent.trim() : '';
  }
  function selectedYear() {
    var y = yearsBox ? yearsBox.querySelector('.yr.on') : null;
    return y ? y.textContent.trim() : '';
  }
  function coursesHref(subject) {
    var q = [];
    if (window.__SV) q.push('v=' + window.__SV);
    if (selectedStage()) q.push('stage=' + encodeURIComponent(selectedStage()));
    if (selectedYear()) q.push('year=' + encodeURIComponent(selectedYear()));
    if (subject) q.push('subject=' + encodeURIComponent(subject));
    return 'courses.html' + (q.length ? '?' + q.join('&') : '');
  }
  function refreshHomeLinks() {
    if (subsBox) {
      all('.sub', subsBox).forEach(function (a) {
        var b = a.querySelector('b');
        a.setAttribute('href', coursesHref(b ? b.textContent.trim() : ''));
      });
    }
    all('.more, .pill').forEach(function (a) { a.setAttribute('href', coursesHref('')); });
  }
  function renderYears() {
    if (!yearsBox) return;
    var list = STAGES[selectedStage()] || ['الأول', 'الثاني', 'الثالث'];
    yearsBox.innerHTML = '';
    list.forEach(function (label, i) {
      var a = document.createElement('a');
      a.className = 'yr' + (i === 0 ? ' on' : '');
      a.setAttribute('href', '#');
      a.textContent = label;
      yearsBox.appendChild(a);
    });
  }
  if (stageBar) {
    stageBar.addEventListener('click', function (e) {
      var s = e.target.closest('.sg');
      if (!s) return;
      e.preventDefault();
      all('.sg', stageBar).forEach(function (x) { x.classList.remove('on'); });
      s.classList.add('on');
      renderYears();
      refreshHomeLinks();
    });
    renderYears();
  }
  if (yearsBox) {
    yearsBox.addEventListener('click', function (e) {
      var y = e.target.closest('.yr');
      if (!y) return;
      e.preventDefault();
      all('.yr', yearsBox).forEach(function (x) { x.classList.remove('on'); });
      y.classList.add('on');
      refreshHomeLinks();
    });
  }
  refreshHomeLinks();

  /* ================= courses: subject filter ================= */
  var frow = document.querySelector('.frow');
  var clist = document.querySelector('.clist');
  function applyFilter(label) {
    if (!clist) return;
    all('.ccv', clist).forEach(function (card) {
      var cat = card.querySelector('.cat');
      var text = cat ? cat.textContent : '';
      var show = !label || label === 'الكل' || text.indexOf(label) >= 0;
      card.style.display = show ? '' : 'none';
    });
  }
  if (frow) {
    frow.addEventListener('click', function (e) {
      var p = e.target.closest('.fpill');
      if (!p) return;
      e.preventDefault();
      all('.fpill', frow).forEach(function (x) { x.classList.remove('on'); });
      p.classList.add('on');
      applyFilter(p.textContent.trim());
    });
    var want = '';
    try { want = new URLSearchParams(location.search).get('subject') || ''; } catch (err) {}
    if (want) {
      var match = all('.fpill', frow).filter(function (x) { return x.textContent.trim() === want; })[0];
      if (match) {
        all('.fpill', frow).forEach(function (x) { x.classList.remove('on'); });
        match.classList.add('on');
        applyFilter(want);
      }
    }
  }

  /* ================= home course carousel ================= */
  var car = document.querySelector('.carwrap');
  if (car) {
    var keys = ['nx', 'm', 'pr'];
    var move = function (dir) {
      var cards = all('.cc', car);
      var cur = cards.map(function (c) {
        for (var i = 0; i < keys.length; i++) if (c.classList.contains(keys[i])) return i;
        return 1;
      });
      cards.forEach(function (c, i) {
        keys.forEach(function (k) { c.classList.remove(k); });
        c.classList.add(keys[(cur[i] + dir + keys.length) % keys.length]);
      });
    };
    all('.cbtn.l', car).forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); move(-1); }); });
    all('.cbtn.r', car).forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); move(1); }); });
  }

  /* ================= exam: answer selection ================= */
  all('.opts').forEach(function (box) {
    box.addEventListener('click', function (e) {
      var o = e.target.closest('.opt');
      if (!o) return;
      all('.opt', box).forEach(function (x) { x.classList.remove('sel'); });
      o.classList.add('sel');
    });
  });

  /* ================= controls with nothing behind them yet ================= */
  /* the lesson has no video file and the exam has one question, so these are
     shown as not available rather than left looking pressable */
  function notYet(el) {
    el.setAttribute('aria-disabled', 'true');
    el.style.opacity = '.45';
    el.style.cursor = 'default';
    el.addEventListener('click', function (e) { e.preventDefault(); });
  }
  all('.video .pb').forEach(notYet);
  all('.xact a.btn, a.skip').forEach(notYet);

  /* ================= signup: show / hide the password ================= */
  var eye = document.getElementById('eye');
  var pass = document.querySelector('input[name="password"]');
  if (eye && pass) {
    eye.addEventListener('click', function () {
      var show = pass.type === 'password';
      pass.type = show ? 'text' : 'password';
      eye.style.opacity = show ? '1' : '.6';
    });
  }

  /* ================= signup: step 1 stages, step 2 writes ================= */
  var SU_URL = 'https://kzuazeqnymafyphcdwnx.supabase.co';
  var SU_KEY = 'sb_publishable_RUAuQ3l5XVDOj0A6V8iO0w_ScvnsVJ5';
  var SU_STAGE_KEY = 'esam_signup_stage';
  var suNext = document.getElementById('next');
  var suCreate = document.getElementById('create');
  var suPhone = document.querySelector('input[name="phone"]');
  var suPass = pass;
  var suName = document.querySelector('input[name="name"]');
  var suCCBtn = document.getElementById('ccbtn');
  var suCCMenu = document.getElementById('ccmenu');
  var suCCFlag = document.getElementById('ccflag');
  var suCCNum = document.getElementById('ccnum');
  var suCCOpts = suCCMenu ? all('.ccopt', suCCMenu) : [];
  var suCCValue = '20';

  function suNormalizePhone(v) {
    return (v || '').replace(/[\u0660-\u0669\u06F0-\u06F9]/g, function (d) {
      var c = d.charCodeAt(0);
      return String(c >= 0x06F0 ? c - 0x06F0 : c - 0x0660);
    }).replace(/\D/g, '');
  }
  /* the country the student picked and the shape a number from there has.
     egypt keeps the local form the table already holds (01 + 9 digits), so rows
     written before today still match; every other country is stored with its
     dialing code, so the same local digits in two countries never collide. */
  var SU_COUNTRIES = {
    '20': { cc: '20', name: 'مصر', re: /^01\d{9}$/,
            flag: '<svg viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="16" fill="#fff"/><rect width="24" height="5.4" fill="#CE1126"/><rect y="10.6" width="24" height="5.4" fill="#000"/><path d="M12 6.7l.8 1.7 1.9.3-1.4 1.3.3 1.9-1.6-.9-1.6.9.3-1.9-1.4-1.3 1.9-.3z" fill="#C9A227"/></svg>',
            stored: function (d) { return d; },
            ph: '01xxxxxxxxx', hint: '11 رقم يبدأ ب 01' },
    '966': { cc: '966', name: 'السعودية', re: /^05\d{8}$/,
             flag: '<svg viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="16" fill="#006C35"/><path d="M4.2 6.6h15.6" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><path d="M4.4 10.4h13" stroke="#fff" stroke-width="1.1" stroke-linecap="round"/><path d="M17.6 9.1v2.6" stroke="#fff" stroke-width="1.1" stroke-linecap="round"/><path d="M3.4 9.1v2.6" stroke="#fff" stroke-width="1.1" stroke-linecap="round"/></svg>',
             stored: function (d) { return '966' + d.replace(/^0/, ''); },
             ph: '05xxxxxxxx', hint: '10 أرقام تبدأ ب 05' }
  };
  function suCountry() {
    return SU_COUNTRIES[suCCValue] || SU_COUNTRIES['20'];
  }
  /* a number typed or pasted with its dialing code, in either form (00966…,
     +966…, 0020…, +20…), is read back as the local number for that country.
     the country prefix is only stripped when the digits left match its rule,
     so a wrong-country number is still rejected by the validation below. */
  function suLocal(digits, c) {
    var d = digits;
    if (d.indexOf('00') === 0) d = d.slice(2);
    if (d.indexOf(c.cc) === 0 && d.length > c.cc.length) {
      var rest = d.slice(c.cc.length);
      if (c.cc === '20' && rest.length === 10 && rest.charAt(0) === '1') return '0' + rest;
      if (c.cc === '966' && rest.length === 9 && rest.charAt(0) === '5') return '0' + rest;
    }
    return d;
  }
  function suHex(bytes) {
    return Array.prototype.map.call(new Uint8Array(bytes), function (b) {
      return ('0' + b.toString(16)).slice(-2);
    }).join('');
  }
  function suNewSalt() {
    var a = new Uint8Array(16);
    crypto.getRandomValues(a);
    return suHex(a);
  }
  function suHash(pw, saltHex) {
    var enc = new TextEncoder();
    var salt = new Uint8Array(saltHex.match(/../g).map(function (h) { return parseInt(h, 16); }));
    return crypto.subtle.importKey('raw', enc.encode(pw), { name: 'PBKDF2' }, false, ['deriveBits'])
      .then(function (key) {
        return crypto.subtle.deriveBits(
          { name: 'PBKDF2', salt: salt, iterations: 100000, hash: 'SHA-256' }, key, 256);
      })
      .then(suHex);
  }
  function suHeaders() {
    return {
      'apikey': SU_KEY,
      'Authorization': 'Bearer ' + SU_KEY,
      'Content-Type': 'application/json'
    };
  }
  function suPhoneTaken(digits) {
    return fetch(SU_URL + '/rest/v1/rpc/phone_taken', {
      method: 'POST', headers: suHeaders(), body: JSON.stringify({ p_phone: digits })
    }).then(function (res) {
      if (!res.ok) throw new Error('check failed: ' + res.status);
      return res.json();
    }).then(function (v) { return v === true; });
  }
  function suMark(box, on) {
    if (!box) return;
    if (on) { box.classList.add('err'); } else { box.classList.remove('err'); }
    var row = box.closest ? box.closest('.phrow') : null;
    if (row) { if (on) { row.classList.add('err'); } else { row.classList.remove('err'); } }
  }
  function suStage(digits, pw) {
    var salt = suNewSalt();
    return suHash(pw, salt).then(function (hash) {
      try {
        sessionStorage.setItem(SU_STAGE_KEY, JSON.stringify({ phone: digits, hash: hash, salt: salt }));
      } catch (err) {}
      window.location.href = suNext.getAttribute('href');
    });
  }
  if (suNext && suPhone) {
    var suPhoneBox = suPhone.closest('.box');
    var suPassBox = suPass ? suPass.closest('.box') : null;
    var suHintField = suPhone.closest('.fld');
    var suHint = suHintField ? suHintField.querySelector('.errhint') : null;
    var suHintDefault = suHint ? suHint.textContent : '';
    var suBusy1 = false;
    var suSetHint = function (t) { if (suHint) suHint.textContent = t; };
    suNext.addEventListener('click', function (e) {
      e.preventDefault();
      if (suBusy1) return;
      var country = suCountry();
      var digits = suLocal(suNormalizePhone(suPhone.value), country);
      var stored = country.stored(digits);
      var pw = suPass ? suPass.value : '';
      if (!country.re.test(digits)) {
        suSetHint(country.hint);
        suMark(suPhoneBox, true);
        suPhone.focus();
        return;
      }
      suMark(suPhoneBox, false);
      if (pw.length < 6) {
        suMark(suPassBox, true);
        if (suPass) suPass.focus();
        return;
      }
      suMark(suPassBox, false);
      suBusy1 = true;
      suPhoneTaken(stored).then(function (taken) {
        if (taken) {
          suBusy1 = false;
          suSetHint('الرقم ده متسجل قبل كده');
          suMark(suPhoneBox, true);
          suPhone.focus();
          return;
        }
        return suStage(stored, pw);
      }).catch(function () {
        suBusy1 = false;
        suStage(stored, pw);
      });
    });
    suPhone.addEventListener('input', function () {
      suSetHint(suHintDefault);
      suMark(suPhoneBox, false);
    });
    function suOpenMenu(open) {
      if (!suCCMenu || !suCCBtn) return;
      if (open) { suCCMenu.removeAttribute('hidden'); } else { suCCMenu.setAttribute('hidden', ''); }
      suCCBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      var box = suCCBtn.closest ? suCCBtn.closest('.ccbox') : null;
      if (box) { if (open) { box.classList.add('open'); } else { box.classList.remove('open'); } }
    }
    function suSetCountry(cc) {
      suCCValue = SU_COUNTRIES[cc] ? cc : '20';
      var picked = suCountry();
      if (suCCFlag) suCCFlag.innerHTML = picked.flag;
      if (suCCNum) suCCNum.textContent = '+' + picked.cc;
      if (suCCBtn) suCCBtn.setAttribute('aria-label', 'كود الدولة: ' + picked.name + ' +' + picked.cc);
      suCCOpts.forEach(function (o) {
        var on = o.getAttribute('data-cc') === suCCValue;
        if (on) { o.classList.add('on'); } else { o.classList.remove('on'); }
        o.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      suPhone.setAttribute('placeholder', picked.ph);
      suHintDefault = picked.hint;
      suSetHint(picked.hint);
      suMark(suPhoneBox, false);
    }
    if (suCCBtn && suCCMenu) {
      suCCBtn.addEventListener('click', function (e) {
        e.preventDefault();
        suOpenMenu(suCCMenu.hasAttribute('hidden'));
      });
      suCCOpts.forEach(function (o) {
        o.addEventListener('click', function (e) {
          e.preventDefault();
          suSetCountry(o.getAttribute('data-cc'));
          suOpenMenu(false);
          suCCBtn.focus();
        });
        o.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
            e.preventDefault();
            suSetCountry(o.getAttribute('data-cc'));
            suOpenMenu(false);
            suCCBtn.focus();
          }
        });
      });
      document.addEventListener('click', function (e) {
        if (suCCMenu.hasAttribute('hidden')) return;
        if (suCCBtn.contains(e.target) || suCCMenu.contains(e.target)) return;
        suOpenMenu(false);
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !suCCMenu.hasAttribute('hidden')) { suOpenMenu(false); suCCBtn.focus(); }
      });
    }
    if (suPass) {
      suPass.addEventListener('input', function () { suMark(suPassBox, false); });
    }
  }

  if (suCreate) {
    var suChips = all('.chips span');
    var suGrade = '';
    var suPick = null;
    try { suPick = JSON.parse(localStorage.getItem(PICK_KEY) || 'null'); } catch (err) {}
    if (suPick && suPick.grade) {
      var suMatch = suChips.filter(function (c) { return c.textContent.trim() === suPick.grade; })[0];
      if (suMatch) {
        suChips.forEach(function (x) { x.classList.remove('on'); });
        suMatch.classList.add('on');
      }
    }
    suChips.forEach(function (chip) {
      if (chip.classList.contains('on')) suGrade = chip.textContent.trim();
      chip.addEventListener('click', function (e) {
        e.preventDefault();
        suChips.forEach(function (x) { x.classList.remove('on'); });
        chip.classList.add('on');
        suGrade = chip.textContent.trim();
        rememberGrade(suGrade);
      });
    });
    var suNameBox = suName ? suName.closest('.box') : null;
    var suBusy2 = false;
    var suErr = document.getElementById('saveErr');
    function suShowSaveError() {
      if (suErr) { suErr.classList.add('on'); }
      if (suCreate) { suCreate.setAttribute('aria-disabled', 'false'); }
    }
    function suClearSaveError() {
      if (suErr) { suErr.classList.remove('on'); }
    }
    if (suName) {
      suName.addEventListener('input', function () { suMark(suNameBox, false); suClearSaveError(); });
    }
    suCreate.addEventListener('click', function (e) {
      e.preventDefault();
      if (suBusy2) return;
      var nm = suName ? suName.value.trim() : '';
      if (!nm) {
        suMark(suNameBox, true);
        if (suName) suName.focus();
        return;
      }
      suMark(suNameBox, false);
      var stage = null;
      try { stage = JSON.parse(sessionStorage.getItem(SU_STAGE_KEY) || 'null'); } catch (err) {}
      if (!stage || !stage.phone || !stage.hash) {
        window.location.href = 'signup.html';
        return;
      }
      var done = suCreate.getAttribute('href');
      suBusy2 = true;
      var headers = suHeaders();
      headers['Prefer'] = 'return=minimal';
      fetch(SU_URL + '/rest/v1/students', {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({
          phone: stage.phone,
          password_hash: stage.hash,
          password_salt: stage.salt,
          name: nm,
          grade: suGrade
        })
      }).then(function (res) {
        suBusy2 = false;
        if (res.ok) {
          try { localStorage.setItem('esam_student', JSON.stringify({ grade: suGrade, name: nm, phone: stage.phone })); } catch (err) {}
          try { sessionStorage.removeItem(SU_STAGE_KEY); } catch (err) {}
          /* a short welcome that greets the student by the name they just typed.
             it only ever runs on a real successful save. */
          var welc = document.getElementById('welc');
          if (welc) {
            var wn = document.getElementById('welcName');
            if (wn) wn.textContent = nm;
            var frm = document.querySelector('section.form');
            if (frm) frm.style.display = 'none';
            var step = document.querySelector('.shero .step');
            if (step) step.style.display = 'none';
            welc.classList.add('on');
            try { window.scrollTo(0, 0); } catch (err) {}
            return;
          }
          window.location.href = done;
          return;
        }
        if (res.status === 409) {
          try { sessionStorage.removeItem(SU_STAGE_KEY); } catch (err) {}
          window.location.href = 'signup.html';
          return;
        }
        throw new Error('save failed: ' + res.status);
      }).catch(function () {
        suBusy2 = false;
        suShowSaveError();
      });
    });
  }
})();
