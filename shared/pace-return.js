/* PACE // RETURN LINK: a small fixed "◂ PACE" button added to every lab, pointing back to the hub.
 * Included by each lab as <script defer src="../../shared/pace-return.js"></script>. Styled in shared/pace-nav.css. */
(function () {
  if (document.getElementById('pace-return')) return;
  const a = document.createElement('a');
  a.id = 'pace-return';
  a.href = '../../index.html';
  a.title = 'Back to the PACE hub';
  a.innerHTML = '<i aria-hidden="true"></i>◂ PACE';
  a.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0 || !window.paceLeave) return;
    e.preventDefault();
    window.paceLeave(a.href, '#ff3b1d');
  });
  document.body.appendChild(a);
})();
