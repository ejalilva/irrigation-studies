/* Blog: each post's picture (button.bl-zoom) opens larger in a dialog, with its caption. Escape, the × button or a
   click outside the picture closes it, and focus goes back to the picture. Without this script the pictures simply
   show in the list. */
(() => {
  'use strict';
  const buttons = document.querySelectorAll('.bl-zoom');
  if (!buttons.length || typeof HTMLDialogElement !== 'function') return;
  const dlg = document.createElement('dialog');
  dlg.className = 'bl-viewer';
  dlg.setAttribute('aria-label', 'Picture');
  dlg.innerHTML = '<figure><img alt=""><figcaption></figcaption></figure><button type="button" class="bl-close" aria-label="Close">×</button>';
  document.body.append(dlg);
  const img = dlg.querySelector('img'), cap = dlg.querySelector('figcaption');
  let from = null;
  buttons.forEach(b => b.addEventListener('click', () => {
    const thumb = b.querySelector('img');
    from = b;
    img.src = b.dataset.full || thumb.currentSrc || thumb.src;
    img.alt = thumb.alt;
    cap.textContent = b.dataset.caption || '';
    cap.hidden = !cap.textContent;
    dlg.showModal();
  }));
  dlg.querySelector('.bl-close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => { img.removeAttribute('src'); from?.focus({ preventScroll: true }); });
})();

/* Loops in a post (.blog-loop): short silent recordings of the site's pages. Each plays while it is in view and rests
   when it is not; the button in its corner pauses it. With reduced motion or data saver on, it waits for the button.
   Without this script they keep the browser's own controls. */
(() => {
  'use strict';
  const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches || Boolean(navigator.connection && navigator.connection.saveData);
  const ICON = { pause: 'M3 2h4v12H3zM9 2h4v12H9z', play: 'M4 2l10 6-10 6z' };
  document.querySelectorAll('.blog-loop video').forEach(v => {
    if (!('IntersectionObserver' in window)) return;
    const b = document.createElement('button');
    let wanted = !quiet, seen = false;
    const label = () => {
      const text = v.paused ? 'Play the recording' : 'Pause the recording';
      b.setAttribute('aria-label', text); b.title = text;
      b.innerHTML = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${ICON[v.paused ? 'play' : 'pause']}"/></svg>`;
    };
    const sync = () => { if (wanted && seen && !document.hidden) v.play().catch(() => {}); else v.pause(); };
    b.type = 'button'; b.className = 'blog-loop-btn';
    b.addEventListener('click', () => { wanted = v.paused; sync(); });
    v.controls = false; v.after(b);
    ['play', 'pause'].forEach(t => v.addEventListener(t, label));
    new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; sync(); }, { threshold: 0.3 }).observe(v);
    document.addEventListener('visibilitychange', sync);
    label();
  });
})();
