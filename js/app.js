(() => {
  const C = window.ORIGAMIND;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const getJSON = async u => { const r = await fetch(u); if (!r.ok) throw new Error(u + ' (' + r.status + ')'); return r.json(); };
  const link = (s, sub) => `secao.html?s=${s}${sub ? `&sub=${sub}` : ''}`;

  /* ---------- header / footer ---------- */
  function renderHeader(menu) {
    $('#site-header').innerHTML = `
    <div class="bar">
      <a class="brand" href="index.html"><img src="${esc(C.logo)}" alt="Logo ${esc(C.nome)}"><span>${esc(C.nome)}</span></a>
      <button class="burger" aria-label="Abrir menu" aria-expanded="false">☰</button>
      <nav id="nav" aria-label="Principal"><ul>
        ${menu.map(m => `<li class="${m.subs?.length ? 'has-sub' : ''}">
          <a href="${link(m.id)}">${esc(m.nome)}</a>
          ${m.subs?.length ? `<ul class="sub">${m.subs.map(s => `<li><a href="${link(m.id, s.id)}">${esc(s.nome)}</a></li>`).join('')}</ul>` : ''}
        </li>`).join('')}
      </ul></nav>
    </div>`;
    const nav = $('#nav'), b = $('.burger');
    b.onclick = () => { const on = nav.classList.toggle('on'); b.setAttribute('aria-expanded', on); };
    document.querySelectorAll('.has-sub>a').forEach(a => a.addEventListener('click', e => {
      if (innerWidth <= 900 && !a.parentNode.classList.contains('open')) { e.preventDefault(); a.parentNode.classList.add('open'); }
    }));
  }
  function renderFooter() {
    $('#site-footer').innerHTML = `
      <a class="brand" href="index.html"><img src="${esc(C.logo)}" alt=""><span>${esc(C.nome)}</span></a>
      <div class="socials">${C.redes.map(r => `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.nome)}</a>`).join('')}</div>
      <p>© ${new Date().getFullYear()} ${esc(C.nome)} · Feito com papel, calma e criatividade.</p>`;
  }

  /* ---------- carrossel ---------- */
  function carousel(el, slides, auto = true) {
    let i = 0, timer;
    el.innerHTML = `<div class="c-track">${slides.map(s => { const cap = s.title ? `<div class="c-cap"><b>${esc(s.title)}</b>${s.sub ? `<div>${esc(s.sub)}</div>` : ''}</div>` : ''; const inner = `<img src="${esc(s.src)}" alt="${esc(s.alt || s.title || '')}">${cap}`; return `<div class="c-slide" style="--bg:url('${esc(encodeURI(s.src))}')">${s.href ? `<a class="c-link" href="${esc(s.href)}">${inner}</a>` : inner}</div>`; }).join('')}</div>
      ${slides.length > 1 ? `<button class="c-btn c-prev" aria-label="Anterior">‹</button><button class="c-btn c-next" aria-label="Próximo">›</button>
      <div class="c-dots">${slides.map((_, k) => `<button aria-label="Slide ${k + 1}"></button>`).join('')}</div>` : ''}`;
    const track = $('.c-track', el), dots = el.querySelectorAll('.c-dots button');
    const go = n => { i = (n + slides.length) % slides.length; track.style.transform = `translateX(-${i * 100}%)`; dots.forEach((d, k) => d.classList.toggle('on', k === i)); };
    go(0);
    if (slides.length > 1) {
      $('.c-prev', el).onclick = () => { go(i - 1); reset(); };
      $('.c-next', el).onclick = () => { go(i + 1); reset(); };
      dots.forEach((d, k) => d.onclick = () => { go(k); reset(); });
      const reset = () => { clearInterval(timer); if (auto) timer = setInterval(() => go(i + 1), 5000); };
      reset();
    }
    return { go };
  }

  /* ---------- lightbox ---------- */
  let lb;
  function openLightbox(item, start = 0) {
    if (!lb) {
      lb = document.createElement('div'); lb.className = 'lb';
      lb.innerHTML = `<button class="c-btn lb-x" aria-label="Fechar">✕</button><button class="c-btn c-prev" aria-label="Anterior">‹</button><button class="c-btn c-next" aria-label="Próximo">›</button><div class="lb-in"><img alt=""><div class="lb-cap"></div></div>`;
      document.body.appendChild(lb);
      lb.addEventListener('click', e => { if (e.target === lb || e.target.classList.contains('lb-x')) lb.classList.remove('on'); });
      document.addEventListener('keydown', e => {
        if (!lb.classList.contains('on')) return;
        if (e.key === 'Escape') lb.classList.remove('on');
        if (e.key === 'ArrowLeft') lb._step(-1);
        if (e.key === 'ArrowRight') lb._step(1);
      });
    }
    const imgs = item.imagens?.length ? item.imagens : ['img/placeholder.svg'];
    let i = start;
    const show = () => {
      $('img', lb).src = imgs[i]; $('img', lb).alt = item.nome;
      $('.lb-cap', lb).innerHTML = `<b>${esc(item.nome)}</b> · ${i + 1}/${imgs.length}<div>${esc(item.legenda)}</div>`;
    };
    lb._step = d => { i = (i + d + imgs.length) % imgs.length; show(); };
    $('.c-prev', lb).onclick = () => lb._step(-1);
    $('.c-next', lb).onclick = () => lb._step(1);
    lb.querySelectorAll('.c-prev,.c-next').forEach(b => b.style.display = imgs.length > 1 ? '' : 'none');
    lb.querySelector('.c-prev').style.left = '1rem'; lb.querySelector('.c-next').style.right = '1rem';
    show(); lb.classList.add('on');
  }

  /* ---------- dados ---------- */
  async function loadItems() {
    const idx = await getJSON('data/indice.json');   // ex.: "animais/dino.json"
    const res = await Promise.allSettled(idx.map(f => getJSON('data/origamis/' + f).then(d => ({ ...d, _arquivo: f }))));
    res.forEach((r, i) => { if (r.status === 'rejected') console.warn('JSON ignorado (ausente ou inválido):', idx[i]); });
    return res.filter(r => r.status === 'fulfilled').map(r => r.value);
  }
  const inCat = (item, key, exact) => (item.categorias || []).some(c => c === key || (!exact && c.startsWith(key + '/')));

  const PLANE = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M21 3 3 10.5l6.5 2.5L12 19.5 21 3z"/><path d="M9.5 13 21 3"/></svg>';

  function toast(msg) {
    let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), 2200);
  }
  async function share(item, id) {
    const url = location.origin + location.pathname + location.search + '#' + id;
    const data = { title: `${item.nome} · ${C.nome}`, text: item.legenda, url };
    try { if (navigator.share) { await navigator.share(data); return; } } catch (e) { if (e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(url); toast('Link copiado!'); }
    catch { window.prompt('Copie o link:', url); }
  }

  function card(item) {
    const imgs = item.imagens?.length ? item.imagens : ['img/placeholder.svg'];
    const id = 'o-' + item._arquivo.replace(/\.json$/, '').replace(/\//g, '-');
    const el = document.createElement('article'); el.className = 'card'; el.id = id;
    el.innerHTML = `<button class="thumb" style="--bg:url('${esc(encodeURI(imgs[0]))}')" aria-label="Ver fotos de ${esc(item.nome)}"><img src="${esc(imgs[0])}" alt="${esc(item.nome)}" loading="lazy">${imgs.length > 1 ? `<span class="badge">${imgs.length} fotos</span>` : ''}</button>
      <div class="body"><div class="row"><h3>${esc(item.nome)}</h3><button class="share" aria-label="Compartilhar ${esc(item.nome)}" title="Compartilhar">${PLANE}</button></div><p class="leg">${esc(item.legenda)}</p><p class="mat"><b>Material:</b> ${esc(item.material)}</p></div>`;
    $('.thumb', el).onclick = () => openLightbox(item);
    $('.share', el).onclick = () => share(item, id);
    return el;
  }

  /* ---------- páginas ---------- */
  async function pageHome(menu) {
    $('#home-sections').innerHTML = menu.map(m => `<a class="tile" href="${link(m.id)}"><h3>${esc(m.nome)}</h3>${m.subs?.length ? `<small>${m.subs.length} subseções</small>` : ''}</a>`).join('');
    // Destaques: fotos da pasta img/origamis/home, listadas em data/destaques.json
    let dest = [];
    try { dest = await getJSON('data/destaques.json'); } catch (e) { console.warn('destaques.json ausente', e); }
    const slides = dest.filter(d => d.img).map(d => ({ src: d.img, title: d.titulo, sub: d.legenda, href: d.link }));
    if (!slides.length) { $('#home-carousel').closest('section').hidden = true; return; }
    carousel($('#home-carousel'), slides);
  }

  async function pageSecao(menu) {
    const q = new URLSearchParams(location.search), s = q.get('s'), sub = q.get('sub');
    const sec = menu.find(m => m.id === s);
    if (!sec) { $('#sec-title').textContent = 'Seção não encontrada'; $('#grid').innerHTML = '<p class="empty">Volte para a <a href="index.html">página inicial</a>.</p>'; return; }
    const subObj = sec.subs?.find(x => x.id === sub);
    const nome = subObj ? subObj.nome : sec.nome;
    document.title = `${nome} · ${C.nome}`;
    $('#sec-title').textContent = nome;
    $('#sec-desc').textContent = (subObj?.descricao) || sec.descricao || '';
    $('#crumbs').innerHTML = `<a href="index.html">Início</a> › ${subObj ? `<a href="${link(sec.id)}">${esc(sec.nome)}</a> › ${esc(subObj.nome)}` : esc(sec.nome)}`;
    if (sec.subs?.length) {
      $('#sec-chips').innerHTML = `<a class="chip ${!sub ? 'on' : ''}" href="${link(sec.id)}">Todos</a>` + sec.subs.map(x => `<a class="chip ${x.id === sub ? 'on' : ''}" href="${link(sec.id, x.id)}">${esc(x.nome)}</a>`).join('');
    }
    const key = subObj ? `${sec.id}/${subObj.id}` : sec.id;
    const items = (await loadItems()).filter(it => inCat(it, key, !!subObj));
    const grid = $('#grid');
    if (!items.length) { grid.innerHTML = '<p class="empty">Ainda não há origamis aqui. Em breve! 🍃</p>'; return; }
    items.forEach(it => grid.appendChild(card(it)));
    if (location.hash) {   // link compartilhado de um origami específico
      const t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (t) { t.scrollIntoView({ block: 'center' }); t.classList.add('hl'); }
    }
  }

  (async () => {
    try {
      const menu = await getJSON('data/menu.json');
      renderHeader(menu); renderFooter();
      const p = document.body.dataset.page;
      if (p === 'home') await pageHome(menu);
      if (p === 'secao') await pageSecao(menu);
    } catch (e) {
      console.error(e);
      renderFooter();
      const t = document.querySelector('main') || document.body;
      t.insertAdjacentHTML('afterbegin', `<p class="error wrap">Não foi possível carregar os dados (JSON). Abra o site por um servidor (ex.: <code>python -m http.server</code> na pasta) ou publique-o numa hospedagem — navegadores bloqueiam <code>fetch</code> em arquivos abertos direto (file://).</p>`);
    }
  })();
})();
