/* Dragão de origami em grafo (nós + arestas + facetas), sobe conforme a rolagem. */
(() => {
  const c = document.getElementById('dragon');
  if (!c) return;
  const x = c.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W, H;
  const rs = () => { const d = devicePixelRatio || 1; W = c.clientWidth; H = c.clientHeight; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); };
  rs(); addEventListener('resize', rs);

  const N = 34;
  const PAL = ['#e3a1a1', '#d98a8a', '#e6cf94', '#c9a24f', '#f1bcbc', '#2b2626'];
  const prog = () => { const m = document.documentElement.scrollHeight - innerHeight; return m > 0 ? scrollY / m : 0; };
  let sp = 0;

  const tri = (a, b, d, fill) => {
    x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.lineTo(d[0], d[1]); x.closePath();
    x.fillStyle = fill; x.fill();
  };
  const edge = (a, b) => { x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); };
  const node = (p, r = 2) => { x.beginPath(); x.arc(p[0], p[1], r, 0, 7); x.fillStyle = '#1d1a1a'; x.fill(); x.strokeStyle = '#e6cf94'; x.lineWidth = 1; x.stroke(); };

  function frame(t) {
    if (reduce) t = 0;
    sp += (prog() - sp) * 0.08;
    x.clearRect(0, 0, W, H);

    const seg = H / 26;
    const headY = H * (0.9 - 1.15 * sp);
    const C = [], L = [], R = [];
    for (let i = 0; i < N; i++) {
      const amp = W * 0.2 * (0.5 + 0.5 * i / N);
      C.push([W / 2 + Math.sin(t / 700 + i * 0.4) * amp, headY + i * seg]);
    }
    for (let i = 0; i < N; i++) {
      const a = C[Math.max(i - 1, 0)], b = C[Math.min(i + 1, N - 1)];
      let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      const w = Math.max(3, 26 * Math.min(i / 5, 1) * Math.pow(1 - i / N, 0.8));
      L.push([C[i][0] - dy * w, C[i][1] + dx * w]);
      R.push([C[i][0] + dy * w, C[i][1] - dx * w]);
    }

    // facetas (cauda -> cabeça para a cabeça ficar por cima)
    for (let i = N - 2; i >= 0; i--) {
      const k = i % 2 ? 0 : 1;
      tri(L[i], R[i], L[i + 1], PAL[k]);
      tri(R[i], R[i + 1], L[i + 1], PAL[k + 4 > 5 ? 4 : (i % 4 === 0 ? 4 : k === 0 ? 1 : 0)]);
      tri(C[i], L[i + 1], R[i + 1], 'rgba(29,26,26,.10)');
      // nadadeiras/espinhos dourados
      if (i % 3 === 1 && i > 2) {
        const s = i % 2 ? 1 : -1, P = s > 0 ? R : L, q = P[i];
        const o = [q[0] + (q[0] - C[i][0]) * 0.9, q[1] + (q[1] - C[i][1]) * 0.9 - 4];
        tri(q, P[i + 1], o, PAL[3]);
      }
    }

    // arestas do grafo
    x.strokeStyle = 'rgba(29,26,26,.55)'; x.lineWidth = 0.8;
    for (let i = 0; i < N; i++) {
      edge(L[i], R[i]);
      if (i < N - 1) { edge(L[i], L[i + 1]); edge(R[i], R[i + 1]); edge(L[i], R[i + 1]); edge(C[i], C[i + 1]); }
    }
    for (let i = 0; i < N; i++) { node(L[i], 1.8); node(R[i], 1.8); if (i % 2 === 0) node(C[i], 1.5); }

    // cabeça
    const p0 = C[0], p1 = C[2];
    let fx = p0[0] - p1[0], fy = p0[1] - p1[1]; const fl = Math.hypot(fx, fy) || 1; fx /= fl; fy /= fl;
    const hs = seg * 1.5;
    const T = (f, s) => [p0[0] + (f * fx - s * fy) * hs, p0[1] + (f * fy + s * fx) * hs];
    const ring = [[-0.5, -0.9], [0.6, -1.1], [1.8, -0.5], [2.4, 0], [1.8, 0.5], [0.6, 1.1], [-0.5, 0.9]].map(a => T(...a));
    const ctr = T(0.4, 0);
    // chifres
    [-1, 1].forEach(s => tri(T(0.2, s * 0.7), T(-1.4, s * 1.7), T(-0.4, s * 0.2), PAL[3]));
    ring.forEach((p, i) => tri(ctr, p, ring[(i + 1) % ring.length], PAL[(i % 2) ? 0 : 1]));
    tri(ring[2], ring[3], ring[4], PAL[2]);
    // bigodes
    x.strokeStyle = '#c9a24f'; x.lineWidth = 1.4;
    [-1, 1].forEach(s => { x.beginPath(); const a = T(2.1, s * 0.25), b = T(3.2, s * 1.4 + Math.sin(t / 300) * 0.3), m = T(2.8, s * 0.2); x.moveTo(a[0], a[1]); x.quadraticCurveTo(m[0], m[1], b[0], b[1]); x.stroke(); });
    x.strokeStyle = 'rgba(29,26,26,.6)'; x.lineWidth = 0.8;
    ring.forEach((p, i) => { edge(ctr, p); edge(p, ring[(i + 1) % ring.length]); });
    ring.forEach(p => node(p, 1.8)); node(ctr, 2);
    // olhos
    [-1, 1].forEach(s => { const e = T(1.0, s * 0.55); x.beginPath(); x.arc(e[0], e[1], 2.6, 0, 7); x.fillStyle = '#fbf6ee'; x.fill(); x.beginPath(); x.arc(e[0], e[1], 1.3, 0, 7); x.fillStyle = '#1d1a1a'; x.fill(); });

    if (!reduce) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  if (reduce) addEventListener('scroll', () => requestAnimationFrame(frame), { passive: true });
})();
