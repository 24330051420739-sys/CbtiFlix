(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (v = '') => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const hue = t => [...t].reduce((a, c) => a + c.charCodeAt(0) * 7, 0) % 360;

  
  const D = (id,title,type,year,rating,duration,age,genres,synopsis,featured=false) =>
    ({id,title,type,year,rating,duration,age,genres,synopsis,featured});
  const DEMO = [
    D(1,'Noche Eterna','series',2025,9.1,'3 temporadas','16+',['Suspenso','Drama'],'Una detective regresa a su ciudad natal y descubre que cada desaparición ocurre bajo la misma luna llena.',true),
    D(2,'Horizonte Rojo','movie',2024,8.4,'2 h 14 min','13+',['Ciencia ficción','Acción'],'La última misión a Marte se desvía de su rumbo y la tripulación debe decidir si regresar o seguir una señal imposible.'),
    D(3,'La Casa del Faro','movie',2023,7.8,'1 h 52 min','16+',['Terror','Suspenso'],'Una familia hereda un faro abandonado donde las luces siguen encendiéndose solas.'),
    D(4,'Cenizas de Oro','series',2024,8.7,'2 temporadas','16+',['Drama','Crimen'],'Dos hermanos heredan un imperio y los secretos que lo sostienen.'),
    D(5,'Código Aurora','series',2025,8.2,'1 temporada','13+',['Ciencia ficción','Misterio'],'Un equipo de jóvenes hackers descubre un mensaje oculto en la red eléctrica del planeta.'),
    D(6,'Sabor a Domingo','movie',2022,7.5,'1 h 39 min','7+',['Comedia','Romance'],'Una chef y un crítico gastronómico rivales quedan atrapados en el mismo restaurante durante una tormenta.'),
    D(7,'Ruta 66 Bis','movie',2023,7.9,'2 h 03 min','13+',['Aventura','Comedia'],'Cuatro amigos cruzan el país en una camioneta prestada para llegar a una boda que ya empezó.'),
    D(8,'Mar de Fondo','series',2023,8.0,'4 temporadas','13+',['Drama','Romance'],'Los habitantes de un pueblo costero cruzan sus vidas cada verano, y cada verano algo cambia.'),
    D(9,'Último Aliento','movie',2025,8.6,'1 h 58 min','16+',['Acción','Suspenso'],'Una ex buzo militar tiene noventa minutos para rescatar a un equipo atrapado bajo el hielo.'),
    D(10,'Los Inventores','series',2022,7.7,'2 temporadas','7+',['Comedia','Familia'],'Tres niños convierten su garaje en un laboratorio y casi destruyen el barrio. Casi.'),
    D(11,'Sombras del Norte','series',2024,8.9,'1 temporada','18+',['Crimen','Suspenso'],'Un pueblo minero guarda un crimen de hace treinta años que alguien quiere enterrar de nuevo.'),
    D(12,'Eco','movie',2024,8.1,'1 h 47 min','13+',['Ciencia ficción','Drama'],'Una acústica descubre que puede oír conversaciones del pasado en las paredes de su casa.')
  ];

  const state = { titles: [], filter: 'all', query: '', cart: new Set(), owned: new Set() };
  let tick;
  try { state.cart = new Set(JSON.parse(localStorage.getItem('mp:cart') || '[]')); state.owned = new Set(JSON.parse(localStorage.getItem('mp:owned') || '[]')); } catch {}

 
  async function load() {
    const { SUPABASE_URL: url, SUPABASE_ANON_KEY: key } = window.Cbtiflix_CONFIG || {};
    if (url && key && window.supabase) {
      console.log("URL:", url);
console.log("Supabase cargado:", !!window.supabase);
console.log("Configuración cargada:", !!window.Cbtiflix_CONFIG);
      const db = window.supabase.createClient(url, key);
      const { data, error } = await db.from('titles').select('*').order('created_at', { ascending: false });
      if (!error && data?.length) return data;
      console.warn('Supabase no respondió; se usan datos de ejemplo.', error);
    }
    return DEMO;
  }

  
  const rnd = s => { let x = 0; for (const c of s) x = (x * 31 + c.charCodeAt(0)) >>> 0; return (x % 1000) / 1000; };
  const uri = svg => 'data:image/svg+xml,' + encodeURIComponent(svg).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29');
  const cache = new Map();
  function scene(t) {
    if (cache.has(t.id)) return cache.get(t.id);
    const h = hue(t.title), g = (t.genres || [])[0] || '', k = `hsl(${h} 60% 5%)`;
    const stars = [...Array(36)].map((_, i) => `<circle cx="${rnd('x' + i + t.title) * 100}" cy="${rnd('y' + i + t.title) * 70}" r="${.2 + rnd('r' + i) * .45}" fill="#fff" opacity="${.35 + rnd('o' + i) * .6}"/>`).join('');
    const city = [...Array(11)].map((_, i) => { const hh = 18 + rnd('c' + i + t.title) * 38; return `<rect x="${i * 9.2 - 2}" y="${122 - hh}" width="9" height="${hh + 30}" fill="${k}"/><rect x="${i * 9.2 + 1.5}" y="${126 - hh}" width="1.6" height="2" fill="#ffd166"/>`; }).join('');
    const refl = [0, 1, 2, 3, 4].map(i => `<rect x="${50 - (14 - i * 2.5) / 2}" y="${90 + i * 5}" width="${14 - i * 2.5}" height="1.2" fill="#ffb347" opacity=".7"/>`).join('');
    const scenes = {
      scifi: `<circle cx="62" cy="62" r="19" fill="hsl(${h + 150} 65% 58%)"/><ellipse cx="62" cy="62" rx="34" ry="6.5" fill="none" stroke="#fffa" stroke-width="1.3" transform="rotate(-18 62 62)"/><path d="M0 120 Q30 100 55 116 T100 108 V150 H0Z" fill="${k}"/>`,
      terror: `<circle cx="30" cy="48" r="17" fill="#f3ead0"/><path d="M62 124 L66 82 H74 L78 124Z" fill="${k}"/><rect x="65" y="74" width="10" height="8" fill="#ffd166"/><path d="M75 78 L100 64 V90Z" fill="#ffd16655"/><path d="M0 122 Q50 112 100 122 V150 H0Z" fill="${k}"/>`,
      city: `<circle cx="70" cy="48" r="10" fill="#f3ead0" opacity=".9"/>${city}`,
      sea: `<circle cx="50" cy="82" r="15" fill="#ffb347"/><rect y="88" width="100" height="62" fill="${k}" opacity=".88"/>${refl}`,
      hills: `<circle cx="70" cy="68" r="12" fill="#ffb347"/><path d="M0 100 Q30 80 60 98 T100 92 V150 H0Z" fill="hsl(${h} 45% 14%)"/><path d="M0 118 Q40 100 100 116 V150 H0Z" fill="${k}"/><path d="M44 150 L48 112 H52 L58 150Z" fill="hsl(${h} 30% 22%)"/>`,
      peaks: `<circle cx="50" cy="72" r="16" fill="#ff5a5f"/><path d="M0 110 L22 76 L40 100 L62 66 L100 112 V150 H0Z" fill="hsl(${h} 50% 12%)"/><path d="M0 130 L30 104 L58 126 L100 100 V150 H0Z" fill="${k}"/>`
    };
    const pick = { 'Ciencia ficción': 'scifi', Terror: 'terror', Suspenso: 'city', Crimen: 'city', Misterio: 'city', Drama: 'sea', Romance: 'sea', Comedia: 'hills', Aventura: 'hills', Familia: 'hills', Acción: 'peaks' }[g] || 'peaks';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 150" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="hsl(${h} 70% 9%)"/><stop offset=".62" stop-color="hsl(${h + 25} 65% 32%)"/><stop offset="1" stop-color="hsl(${h + 40} 70% 10%)"/></linearGradient></defs><rect width="100" height="150" fill="url(#g)"/>${stars}${scenes[pick]}</svg>`;
    const u = uri(svg); cache.set(t.id, u); return u;
  }


  const safe = u => encodeURI(u).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29');
  const art = t => `url('${t.backdrop_url ? safe(t.backdrop_url) : scene(t)}')`;
  const kind = t => t.type === 'series' ? 'Serie' : 'Película';

  function card(t) {
    const poster = t.poster_url
      ? `<img src="${esc(t.poster_url)}" alt="Póster de ${esc(t.title)}" loading="lazy">`
      : `<div class="ph"><img src="${scene(t)}" alt=""><span>${esc(t.title)}</span><small>${kind(t)} · ${t.year ?? ''}</small></div>`;
    return `<button class="card" data-id="${t.id}" aria-label="${esc(t.title)}">${poster}
      <span class="tag${state.owned.has(t.id) ? ' own' : ''}">${state.owned.has(t.id) ? '✓ TUYO' : money(priceOf(t))}</span>
      <div class="over"><b>${esc(t.title)}</b><i>${Math.round(t.rating * 10)}% para ti</i> · ${esc(t.genres?.[0] ?? '')}</div></button>`;
  }

  const row = (name, items) => items.length ? `<section class="row"><h2>${esc(name)}</h2>
    <div class="track-wrap"><button class="arrow prev" aria-label="Anterior">‹</button>
    <div class="track">${items.map(card).join('')}</div>
    <button class="arrow next" aria-label="Siguiente">›</button></div></section>` : '';

  function visible() {
    const q = state.query.trim().toLowerCase();
    return state.titles.filter(t =>
      (state.filter === 'all' || (state.filter === 'list' ? state.owned.has(t.id) : t.type === state.filter)) &&
      (!q || [t.title, ...(t.genres || [])].join(' ').toLowerCase().includes(q)));
  }

  function renderHero(items) {
    const t = items.find(x => x.featured) || items[0];
    const hero = $('#hero');
    if (!t || state.query) { hero.hidden = true; return; }
    hero.hidden = false;
    hero.style.backgroundImage = art(t);
    hero.innerHTML = `<div class="hero-body">
      <div class="badge"><b>${kind(t)}</b> destacada de la semana</div>
      <h1>${esc(t.title)}</h1>
      <div class="meta"><span class="match">${Math.round(t.rating * 10)}% para ti</span><span>${t.year ?? ''}</span><span class="age">${esc(t.age)}</span><span>${esc(t.duration)}</span><span>${esc((t.genres || []).join(', '))}</span></div>
      <p>${esc(t.synopsis)}</p>
      <div class="actions">
        ${state.owned.has(t.id) ? `<button class="btn primary" data-play="${t.id}">▶ Reproducir</button>` : `<button class="btn primary" data-buy="${t.id}">🛒 Comprar · ${money(priceOf(t))}</button><button class="btn ghost" data-play="${t.id}">▶ Tráiler</button>`}<button class="btn ghost" data-id="${t.id}">ⓘ Detalles</button></div></div>`;
  }

  function render() {
    const items = visible();
    renderHero(items);
    const main = $('#rows');
    if (!items.length) {
      main.innerHTML = `<div class="empty"><h2>${state.filter === 'list' ? 'Tu biblioteca está vacía' : 'Sin resultados'}</h2>
        <p>${state.filter === 'list' ? 'Compra una película o serie y aparecerá aquí.' : 'Prueba con otro título o género.'}</p></div>`;
      return;
    }
    if (state.query) { main.innerHTML = `<div style="height:110px"></div>` + row(`Resultados para “${state.query}”`, items); return; }
    const top = [...items].sort((a, b) => b.rating - a.rating);
    const genres = [...new Set(items.flatMap(t => t.genres || []))];
    main.innerHTML =
      row('Tendencias ahora', top.slice(0, 10)) +
      (state.filter === 'all' ? row('Mi biblioteca', items.filter(t => state.owned.has(t.id))) : '') +
      genres.map(g => row(g, items.filter(t => t.genres?.includes(g)))).join('');
  }

  
  function openModal(id) {
    const t = state.titles.find(x => String(x.id) === String(id)); if (!t) return;
    const own = state.owned.has(t.id), inCart = state.cart.has(t.id), m = $('#modal');
    m.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(t.title)}">
      <button class="close" aria-label="Cerrar">✕</button>
      <div class="sheet-top" style="background-image:${art(t)}"><div><h2>${esc(t.title)}</h2>
        <div class="actions">${own ? `<button class="btn primary" data-play="${t.id}">▶ Reproducir</button>` : `<button class="btn primary" data-buy="${t.id}">Comprar · ${money(priceOf(t))}</button><button class="btn ghost" data-cart="${t.id}">${inCart ? '✓ En el carrito' : '🛒 Al carrito'}</button><button class="btn ghost" data-play="${t.id}">▶ Tráiler</button>`}</div></div></div>
      <div class="sheet-body"><div><div class="meta"><span class="match">${Math.round(t.rating * 10)}% para ti</span><span>${t.year ?? ''}</span><span class="age">${esc(t.age)}</span><span>${esc(t.duration)}</span></div>
        <p>${esc(t.synopsis)}</p></div>
        <dl><dt>Tipo</dt><dd>${kind(t)}</dd><dt>Géneros</dt><dd>${esc((t.genres || []).join(', '))}</dd><dt>Valoración</dt><dd>${t.rating} / 10</dd><dt>Precio</dt><dd>${money(priceOf(t))}${t.type === 'series' ? ' · serie completa' : ''}</dd></dl></div></div>`;
    m.hidden = false; document.body.style.overflow = 'hidden'; $('.close', m).focus();
  }
  const closeModal = () => { clearInterval(tick); const m = $('#modal'); m.hidden = true; m.innerHTML = ''; document.body.style.overflow = ''; };

  function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 2200); }

  
  const money = n => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(n);

  const priceOf = t => Number(t.price) || (t.type === 'series' ? 149 : t.rating >= 8.5 ? 99 : t.rating >= 8 ? 79 : 59);
  const find = id => state.titles.find(x => String(x.id) === String(id));
  const save = () => { try { localStorage.setItem('mp:cart', JSON.stringify([...state.cart])); localStorage.setItem('mp:owned', JSON.stringify([...state.owned])); } catch {} };

  function renderCart() {
    const items = state.titles.filter(t => state.cart.has(t.id));
    $('#cartBody').innerHTML = items.length ? items.map(t => `<div class="line"><img src="${t.poster_url ? esc(t.poster_url) : scene(t)}" alt="">
      <div><b>${esc(t.title)}</b><small>${kind(t)} · ${money(priceOf(t))}</small></div><button data-rm="${t.id}" aria-label="Quitar ${esc(t.title)}">✕</button></div>`).join('')
      : '<p class="muted">Tu carrito está vacío.</p>';
    $('#cartTotal').textContent = money(items.reduce((n, t) => n + priceOf(t), 0));
    $('#pay').disabled = !items.length;
  }
  const cartUI = () => { const n = state.cart.size, b = $('#cartCount'); b.textContent = n; b.hidden = !n; renderCart(); };
  const openCart = () => { renderCart(); $('#cart').classList.add('open'); $('#scrim').hidden = false; };
  const closeCart = () => { $('#cart').classList.remove('open'); $('#scrim').hidden = true; };

  function toggleCart(id) {
    const t = find(id); if (!t || state.owned.has(t.id)) return;
    state.cart.has(t.id) ? state.cart.delete(t.id) : state.cart.add(t.id);
    save(); toast(state.cart.has(t.id) ? 'Añadido al carrito' : 'Quitado del carrito'); openModal(t.id); cartUI();
  }
  function buyNow(id) { const t = find(id); if (!t) return; state.cart.add(t.id); save(); closeModal(); cartUI(); openCart(); }
  function removeFromCart(id) { const t = find(id); if (t) state.cart.delete(t.id); save(); cartUI(); }

  
  function checkout() {
    const items = state.titles.filter(t => state.cart.has(t.id)); if (!items.length) return;
    const btn = $('#pay'); btn.disabled = true; btn.textContent = 'Procesando pago…';
    setTimeout(() => {
      items.forEach(t => state.owned.add(t.id)); state.cart.clear(); save();
      btn.textContent = 'Pagar'; closeCart(); cartUI(); render(); toast('¡Compra realizada! Ya está en tu biblioteca');
    }, 1300);
  }

  function play(id) {
    const t = state.titles.find(x => String(x.id) === String(id));
    if (t) player(t);
  }

  
  
  function player(t) {
    const m = $('#modal'), u = t.trailer_url || '', yt = u.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/);
    let screen;
    if (yt) screen = `<iframe src="https://www.youtube.com/embed/${yt[1]}?autoplay=1&rel=0" allow="autoplay; fullscreen" allowfullscreen title="Tráiler de ${esc(t.title)}"></iframe>`;
    else if (/\.(mp4|webm)(\?|$)/i.test(u)) screen = `<video src="${esc(u)}" controls autoplay playsinline></video>`;
    else screen = `<div class="demo"><img class="kb" src="${t.backdrop_url ? esc(t.backdrop_url) : scene(t)}" alt=""><div class="shade"></div><div class="cap" id="cap"></div>
      <div class="ctrl"><button id="pp" aria-label="Pausar">⏸</button><div class="prog"><i id="pi"></i></div><span id="tm">0:00 / 0:30</span><button id="fs" aria-label="Pantalla completa">⛶</button></div></div>`;
    m.innerHTML = `<div class="sheet vid"><button class="close" aria-label="Cerrar">✕</button><div class="screen">${screen}</div></div>`;
    m.hidden = false; document.body.style.overflow = 'hidden';
    const demo = $('.demo', m); if (!demo) return;

    const DUR = 30, caps = [[0, `${kind(t)} · ${t.year ?? ''} · ${(t.genres || []).join(' / ')}`], [7, t.synopsis], [19, 'Solo en Cbtiflix'], [25, t.title.toUpperCase()]];
    const kb = $('.kb', m), cap = $('#cap', m), pp = $('#pp', m);
    let el = 0, on = true, last = -1;
    const fmt = n => `${Math.floor(n / 60)}:${String(Math.floor(n) % 60).padStart(2, '0')}`;
    const restart = node => { node.style.animation = 'none'; void node.offsetWidth; node.style.animation = ''; };
    const draw = () => {
      $('#pi', m).style.width = el / DUR * 100 + '%';
      $('#tm', m).textContent = `${fmt(el)} / ${fmt(DUR)}`;
      const i = caps.findLastIndex(c => el >= c[0]);
      if (i !== last) { last = i; cap.className = 'cap c' + i; cap.textContent = caps[i][1]; restart(cap); }
    };
    clearInterval(tick);
    tick = setInterval(() => {
      if (!on) return;
      el = Math.min(DUR, el + .1); draw();
      if (el >= DUR) { on = false; pp.textContent = '↻'; kb.style.animationPlayState = 'paused'; }
    }, 100);
    pp.onclick = () => {
      if (el >= DUR) { el = 0; last = -1; restart(kb); on = true; } else on = !on;
      kb.style.animationPlayState = on ? 'running' : 'paused'; pp.textContent = on ? '⏸' : '▶'; draw();
    };
    $('#fs', m).onclick = () => $('.screen', m).requestFullscreen?.();
    draw();
  }

  
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-id],[data-play],[data-cart],[data-buy],[data-rm],.arrow,.close,[data-filter]');
    if (e.target === $('#modal')) return closeModal();
    if (!a) return;
    if (a.dataset.filter) {
      state.filter = a.dataset.filter; state.query = ''; $('#search').value = '';
      document.querySelectorAll('.menu button').forEach(b => b.classList.toggle('active', b === a)); render();
    } else if (a.matches('.close')) closeModal();
    else if (a.matches('.arrow')) { const tr = $('.track', a.parentElement); tr.scrollBy({ left: (a.classList.contains('next') ? 1 : -1) * tr.clientWidth * .85, behavior: 'smooth' }); }
    else if (a.dataset.play) play(a.dataset.play);
    else if (a.dataset.cart) toggleCart(a.dataset.cart);
    else if (a.dataset.buy) buyNow(a.dataset.buy);
    else if (a.dataset.rm) removeFromCart(a.dataset.rm);
    else if (a.dataset.id) openModal(a.dataset.id);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); closeCart(); } });
  $('#search').addEventListener('input', e => { state.query = e.target.value; render(); });
  addEventListener('scroll', () => $('#nav').classList.toggle('solid', scrollY > 40), { passive: true });

  $('#cartBtn').onclick = openCart; $('#cartClose').onclick = closeCart; $('#scrim').onclick = closeCart; $('#pay').onclick = checkout;
  load().then(data => { state.titles = data; render(); cartUI(); });
})();