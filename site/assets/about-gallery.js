/* Gallery on the About page (index.html, the "Gallery" section): the gallery page's map, Toner (assets/gallery-map.js),
   with a numbered pin for every place in data/gallery.json, and a card per place under it. The places marked
   "about": true come first, newest first, numbered 1, 2, ...; their cards show. The other places follow, newest first,
   numbered on from there: they have pins, and their cards wait behind "Load more". A pin or a card opens that place in
   the gallery (gallery.html#<id>); pointing at one highlights the other.

   The cards are drawn at once. Leaflet, MapLibre and the map's tiles load only when the section comes near the screen,
   so visitors who never scroll that far don't fetch the map. The map opens on all the pins (fitBounds, as on the
   gallery page) and opens again on them when its box changes width, unless the visitor has moved it. Pins that would
   overlap sit side by side (spreadPins() in assets/gallery-map.js). Where Toner can't be drawn (no WebGL), Terrain is
   shown instead; if Leaflet can't load, the map box is hidden and the cards stay.

   From a place in gallery.json the card uses: title; "place", a short location for the card, else "where"; then the
   date, with month names shortened, and the number of photos and the video; and as its picture the photo named in
   "cover", else the first photo that is not "wide", else the video's poster, cropped at the photo's "position" if it
   has one. */
(() => {
  'use strict';
  const box = document.getElementById('ab-gl');
  if (!box) return;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
  const short = d => String(d || '').replace(/\b(January|February|March|April|June|July|August|September|October|November|December)\b/g, m => m.slice(0, 3));
  // For ordering, newest first: the date's year and its last month ("July–September 2022" counts as September 2022).
  const when = d => {
    const s = String(d || '').toLowerCase(), y = +(s.match(/\d{4}(?!.*\d{4})/) || [0])[0];
    let m = 0; MONTHS.forEach((name, i) => { if (s.includes(name)) m = i + 1; });
    return y * 12 + m;
  };
  // "7 photos and 3 videos" (clips among the photos count as videos); a place with one video and nothing else: "Video".
  const count = p => {
    const n = p.photos.filter(f => !f.video).length, v = (p.video ? 1 : 0) + p.photos.filter(f => f.video).length;
    const photos = n ? `${n} ${n === 1 ? 'photo' : 'photos'}` : '', videos = v ? `${v} ${v === 1 ? 'video' : 'videos'}` : '';
    return !n && v === 1 ? 'Video' : [photos, videos].filter(Boolean).join(' and ');
  };
  const coverPhoto = p => (p.cover && p.photos.find(f => f.file === p.cover)) || p.photos.find(f => !f.wide) || p.photos[0];
  const cover = p => { const photo = coverPhoto(p); return photo ? `assets/gallery/${photo.file}-sm.webp` : (p.video && p.video.poster) || ''; };
  const coverPos = p => { const photo = coverPhoto(p); return photo && photo.position ? ` style="object-position:${esc(photo.position)}"` : ''; };
  const href = p => `gallery.html#${encodeURIComponent(p.id)}`;
  const PLAY = '<span class="ab-gl-play" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M5 3l8 5-8 5z"/></svg></span>';
  const CHEVRON = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg>';
  const KINDS = { field: 'Field campaign', talk: 'Talk', visit: 'Research visit' };
  const kind = p => (KINDS[p.kind] ? p.kind : 'field');
  const small = () => matchMedia('(max-width: 520px)').matches; // pins are 28 px wide there, else 34 px (assets/about.css)

  // no-cache: check with the server each time (as gallery.js does), so a change to gallery.json shows at once.
  fetch('data/gallery.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(data => {
    const all = (data.places || []).map((p, i) => ({ ...p, photos: p.photos || [], i }));
    const newest = (a, b) => when(b.date) - when(a.date) || a.i - b.i;
    const first = all.filter(p => p.about).sort(newest), rest = all.filter(p => !p.about).sort(newest);
    const places = [...first, ...rest];
    if (!places.length) return;
    // With no place marked "about", every card shows and there is nothing to load.
    const waiting = first.length ? rest.length : 0;
    const kinds = Object.keys(KINDS).filter(k => places.some(p => kind(p) === k));
    const card = (p, n) => `<li${n >= places.length - waiting ? ' hidden' : ''}><a class="ab-gl-card" href="${href(p)}" data-id="${esc(p.id)}">` +
      `<span class="ab-gl-pic"><img src="${esc(cover(p))}" alt=""${coverPos(p)} loading="lazy" decoding="async">` +
      `<span class="ab-gl-num k-${kind(p)}" aria-hidden="true">${n + 1}</span>${p.photos.length ? '' : PLAY}</span>` +
      `<span class="ab-gl-text"><span class="ab-gl-title">${esc(p.title)}</span>` +
      `<span class="ab-gl-meta">${esc(p.place || p.where)}<br>${[esc(short(p.date)), count(p)].filter(Boolean).join(' · ')}</span></span></a></li>`;
    box.innerHTML = `<ul class="ab-gl-key" aria-label="Pins">${kinds.map(k =>
        `<li><span class="ab-gl-dot k-${k}" aria-hidden="true"></span>${KINDS[k]}</li>`).join('')}</ul>` +
      `<div class="ab-gl-map" role="region" aria-label="Map of where the pictures were taken"></div>` +
      `<ol class="ab-gl-places" id="ab-gl-places">${places.map(card).join('')}</ol>` +
      (waiting ? `<button type="button" class="ab-gl-more" aria-controls="ab-gl-places" aria-expanded="false">Load more ` +
        `<span class="ab-gl-more-n">${waiting} more ${waiting === 1 ? 'place' : 'places'}</span>${CHEVRON}</button>` : '');

    // Load more: shows the waiting cards and goes away; focus moves to the first of them.
    const more = box.querySelector('.ab-gl-more');
    more?.addEventListener('click', () => {
      const shown = [...box.querySelectorAll('.ab-gl-places li[hidden]')];
      shown.forEach(li => { li.hidden = false; });
      more.remove();
      shown[0]?.querySelector('a').focus({ preventScroll: true });
    });

    // Pointing at a pin highlights its card, and the other way round.
    const mark = (id, on) => box.querySelectorAll(`[data-id="${CSS.escape(id)}"]`).forEach(el => el.classList.toggle('is-on', on));
    box.addEventListener('pointerover', e => { const el = e.target.closest('[data-id]'); if (el) mark(el.dataset.id, true); });
    box.addEventListener('pointerout', e => { const el = e.target.closest('[data-id]'); if (el && !el.contains(e.relatedTarget)) mark(el.dataset.id, false); });
    box.addEventListener('focusin', e => { const el = e.target.closest('[data-id]'); if (el) mark(el.dataset.id, true); });
    box.addEventListener('focusout', e => { const el = e.target.closest('[data-id]'); if (el) mark(el.dataset.id, false); });

    // The map, once the section is near the screen.
    const mapBox = box.querySelector('.ab-gl-map');
    const GM = window.GalleryMap;
    if (!GM) { mapBox.hidden = true; return; }
    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      GM.loadLeaflet().then(() => draw(mapBox, places, GM)).catch(err => { console.warn('The gallery map could not be drawn.', err); mapBox.hidden = true; });
    };
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); start(); } }, { rootMargin: '600px 0px' });
      io.observe(mapBox);
    } else start();
  }).catch(() => { /* the section keeps its text and the Open the gallery link */ });

  function draw(mapBox, places, GM) {
    const map = L.map(mapBox, { scrollWheelZoom: false, worldCopyJump: true, zoomSnap: .25 });
    map.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
    // Toner, as on the gallery page; Terrain where it can't be drawn.
    const fallBack = layer => {
      if (!map.hasLayer(layer)) return;
      map.removeLayer(layer);
      const { url, ...opts } = GM.TERRAIN;
      L.tileLayer(url, opts).addTo(map); mapBox.dataset.base = 'terrain';
    };
    GM.tonerLayer(GM.TONER, fallBack).addTo(map); mapBox.dataset.base = 'toner';

    const markers = new Map();
    const spread = z => GM.spreadPins(map, places, markers, z, (small() ? 28 : 34) + 4);
    map.on('zoomanim', e => spread(e.zoom));
    map.on('zoomend', () => spread(map.getZoom()));
    // The view first: Leaflet adds markers only once the map has one.
    const fit = () => {
      const pad = small() ? 24 : 40;
      map.fitBounds(L.latLngBounds(places.map(p => [p.lat, p.lon])), { maxZoom: 5, padding: [pad, pad], animate: false });
      spread(map.getZoom());
    };
    fit();
    places.forEach((p, n) => {
      const label = `${n + 1}. ${p.title}, ${p.place || p.where}`;
      // The icon has no size of its own: the pin is centred on its place by assets/about.css, at the size the screen gets.
      const icon = L.divIcon({ className: 'ab-gl-mk', html: `<span class="ab-gl-pin k-${kind(p)}" aria-hidden="true">${n + 1}</span>`, iconSize: [0, 0], iconAnchor: [0, 0] });
      const m = L.marker([p.lat, p.lon], { icon, keyboard: true, riseOnHover: true }).addTo(map);
      m.bindTooltip(`<strong>${esc(p.title)}</strong><br>${esc(short(p.date))}`, { direction: 'top', offset: [0, small() ? -16 : -19] });
      m.on('click', () => { location.href = href(p); });
      const el = m.getElement();
      el.dataset.id = p.id; el.setAttribute('aria-label', label); el.setAttribute('role', 'link');
      markers.set(p.id, m);
    });
    spread(map.getZoom());

    // Open on all the pins again when the box changes width (a turned phone, a resized window), unless the visitor has
    // dragged or zoomed the map.
    let moved = false, fitting = false, width = mapBox.clientWidth;
    map.on('dragstart', () => { moved = true; });
    map.on('zoomstart', () => { if (!fitting) moved = true; });
    const refit = () => { fitting = true; fit(); fitting = false; };
    new ResizeObserver(() => {
      if (mapBox.clientWidth === width) return;
      width = mapBox.clientWidth;
      map.invalidateSize();
      if (!moved) refit();
    }).observe(mapBox);
  }
})();
