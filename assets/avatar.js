/* the header's profile icon: a plain outline person until a student registers on
   this device, then their first letter as a filled mark. It reads only the record
   this device saved at signup, never anything from the database. */
(function () {
  'use strict';
  function read() {
    try { return JSON.parse(localStorage.getItem('esam_student') || 'null'); } catch (err) { return null; }
  }
  function esc(t) { return String(t).replace(/[&<>"']/g, ''); }
  function init() {
    var st = read();
    var registered = !!(st && st.name);
    var links = document.querySelectorAll('a.pf');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      a.setAttribute('href', registered ? 'profile.html' : 'signup.html');
      a.setAttribute('aria-label', registered ? 'بروفايلك' : 'سجّل بياناتك');
      if (registered) {
        var letter = esc(st.name.trim().charAt(0) || '؟');
        a.classList.add('on');
        a.innerHTML = '<span class="ini">' + letter + '</span>';
      }
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
