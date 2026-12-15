(() => {
  const toggle = document.getElementById('menuBtn');
  const menu = document.getElementById('homeNav');
  function open(yes) {
    menu.hidden = !yes;
    toggle.setAttribute('aria-expanded', String(yes));
    toggle.setAttribute('aria-label', yes ? '关闭导航' : '打开导航');
  }
  toggle.onclick = () => open(menu.hidden);
  document.addEventListener('pointerdown', e => {
    if (!menu.contains(e.target) && !toggle.contains(e.target)) open(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !menu.hidden) {open(false);toggle.focus()}
  });
  document.addEventListener('focusin',e=>{
    if(!menu.hidden && !menu.contains(e.target)&&e.target!==toggle)open(false);
  });
})();
