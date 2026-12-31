/* Particles and flying objects. One canvas on top of a screen; it sleeps when nothing moves. */
(function (G) {
  const calm = () => !!(G.matchMedia && G.matchMedia('(prefers-reduced-motion:reduce)').matches);
  class Fx {
    constructor(root) { this.root = root; this.c = document.createElement('canvas'); this.c.className = 'cv'; root.appendChild(this.c); this.g = this.c.getContext('2d'); this.p = []; this.jobs = []; }
    // --- timers that die with the scene
    later(ms, f) { this.jobs.push(setTimeout(f, ms)); }
    clear(all) { this.jobs.forEach(clearTimeout); this.jobs = []; clearInterval(this.show); this.root.querySelectorAll('.flyer').forEach(x => x.remove()); if (all) this.p = []; }
    // Middle of an element, in pixels from the corner of the screen.
    at(el, dy) { const r = this.root.getBoundingClientRect(), e = (typeof el === 'string' ? this.root.querySelector(el) : el); if (!e) return { x: r.width / 2, y: r.height / 2, w: 0, h: 0 }; const b = e.getBoundingClientRect(); return { x: b.left - r.left + b.width / 2, y: b.top - r.top + b.height * (dy === undefined ? .5 : dy), w: b.width, h: b.height }; }
    burst(x, y, o) {
      if (calm()) return; const k = this.root.clientWidth / 100 * (this.root.clientWidth < 700 ? 2.4 : 1);
      for (let i = 0; i < o.n; i++) {
        const a = o.up ? -Math.PI / 2 + (Math.random() - .5) * o.up : Math.random() * 6.283, v = (o.v || 40) * (.3 + Math.random() * .9) * k;
        this.p.push({ x: x + (Math.random() - .5) * (o.w || 0), y: y + (Math.random() - .5) * (o.h || 0), vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: (o.g === undefined ? 90 : o.g) * k, d: o.drag || 1.2, s: (o.s || .8) * k * (.5 + Math.random()), r: Math.random() * 6, vr: (Math.random() - .5) * 14, c: o.c[i % o.c.length], t: 0, life: (o.life || 1) * (.6 + Math.random() * .7), k: o.k || 'rect', trail: o.trail });
      }
      if (!this.on) { this.on = true; this.last = performance.now(); requestAnimationFrame(t => this.frame(t)); }
    }
    frame(now) {
      const w = this.root.clientWidth, h = this.root.clientHeight, q = Math.min(1.5, devicePixelRatio || 1), g = this.g; if (this.c.width !== Math.round(w * q) || this.c.height !== Math.round(h * q)) { this.c.width = Math.round(w * q); this.c.height = Math.round(h * q); }
      const dt = Math.min(.05, (now - this.last) / 1000); this.last = now; g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, w, h);
      this.p = this.p.filter(p => (p.t += dt) < p.life && p.y < h + 40);
      this.p.forEach(p => {
        const f = Math.exp(-p.d * dt); p.vx *= f; p.vy = p.vy * f + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
        const a = Math.min(1, (p.life - p.t) / p.life * 2.2); g.globalAlpha = a; g.fillStyle = p.c;
        if (p.trail) { g.strokeStyle = p.c; g.lineWidth = p.s * .5; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * .07, p.y - p.vy * .07); g.stroke(); return; }
        g.save(); g.translate(p.x, p.y);
        if (p.k === 'dot') { g.beginPath(); g.arc(0, 0, p.s / 2, 0, 7); g.fill(); }
        else if (p.k === 'drop') { g.rotate(Math.atan2(p.vy, p.vx)); g.beginPath(); g.ellipse(0, 0, p.s * .8, p.s * .45, 0, 0, 7); g.fill(); }
        else if (p.k === 'coin') { g.rotate(p.r * .2); g.scale(Math.cos(p.r * 1.5) || .1, 1); g.beginPath(); g.arc(0, 0, p.s * .7, 0, 7); g.fill(); g.fillStyle = '#8a5a10'; g.beginPath(); g.arc(0, 0, p.s * .38, 0, 7); g.fill(); }
        else if (p.k === 'shard') { g.rotate(p.r); g.beginPath(); g.moveTo(-p.s * .5, p.s * .5); g.lineTo(p.s * .1, -p.s); g.lineTo(p.s * .6, p.s * .4); g.fill(); g.globalAlpha = a * .7; g.fillStyle = '#fff'; g.fillRect(-p.s * .1, -p.s * .3, p.s * .12, p.s * .7); }
        else { g.rotate(p.r); g.scale(1, Math.cos(p.r * 2) || .1); g.fillRect(-p.s / 2, -p.s * .3, p.s, p.s * .6); }
        g.restore();
      });
      g.globalAlpha = 1; if (this.p.length) requestAnimationFrame(t => this.frame(t)); else { this.on = false; g.clearRect(0, 0, w, h); }
    }
    // An element flies along an arc, turning and growing on the way.
    fly(html, from, to, o) {
      if (calm()) { if (o.done) this.later(o.ms || 500, o.done); return; }
      const e = document.createElement('div'); e.className = 'flyer ' + (o.cls || ''); e.innerHTML = html; this.root.appendChild(e);
      const up = o.arc === undefined ? this.root.clientHeight * .3 : o.arc, n = 14, k = []; for (let i = 0; i <= n; i++) { const u = i / n, x = from.x + (to.x - from.x) * u, y = from.y + (to.y - from.y) * u - Math.sin(u * Math.PI) * up; k.push({ transform: `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${(o.spin || 0) * u}deg) scale(${(o.s0 || .3) + ((o.s1 || 1) - (o.s0 || .3)) * Math.min(1, u * 1.6)})`, opacity: u < .06 ? 0 : 1 }); }
      e.animate(k, { duration: o.ms || 520, easing: o.ease || 'cubic-bezier(.45,.05,.8,.7)', fill: 'forwards' }); this.later(o.ms || 520, () => { e.remove(); if (o.done) o.done(); });
    }
    jolt(el, px) { if (calm() || !el) return; const p = px || 10; el.animate([[0, 0], [-p, p * .4], [p * .8, -p * .5], [-p * .5, -p * .2], [p * .3, p * .2], [0, 0]].map(m => ({ transform: `translate(${m[0]}px,${m[1]}px)` })), { duration: 380 }); }
    // Numbers roll up to their value. The page already holds the final number, so nothing breaks if this does not run.
    count() {
      if (calm()) return;
      this.root.querySelectorAll('[data-n]').forEach(e => {
        const to = +e.dataset.n, from = +e.dataset.f || 0, wait = +e.dataset.d || 0, pre = to < 0 ? '−' : e.dataset.p || ''; if (to === from) return; const t0 = performance.now() + wait; e.textContent = pre + Math.abs(from);
        const step = t => { if (!e.isConnected) return; const u = Math.max(0, Math.min(1, (t - t0) / 900)); e.textContent = pre + Math.abs(Math.round(from + (to - from) * (1 - Math.pow(1 - u, 3)))); if (u < 1) requestAnimationFrame(step); }; requestAnimationFrame(step);
      });
    }
    firework() {
      const w = this.root.clientWidth, h = this.root.clientHeight, x = w * (.1 + Math.random() * .8), y = h * (.12 + Math.random() * .3), c = Fx.FIRE[Math.floor(Math.random() * Fx.FIRE.length)];
      this.burst(x, y, { n: 90, v: 34, c, g: 11, drag: 1.5, s: .42, life: 1.7, trail: true }); this.burst(x, y, { n: 24, v: 12, c: ['#fff'], g: 8, drag: 1.5, s: .4, life: .8, k: 'dot' });
      if (G.Sound) Sound.play('firework');
    }
    fireworks(ms) { clearInterval(this.show); this.firework(); this.show = setInterval(() => this.firework(), 620); this.later(ms, () => clearInterval(this.show)); }
  }
  Fx.FIRE = [['#ffd36a', '#ff8a2b', '#fff0c8'], ['#ff4a5a', '#ffb0a0'], ['#5fe0d0', '#c8fff4'], ['#f2b233', '#f6ead3'], ['#8ab4ff', '#e6eeff']];
  Fx.CONF = ['#ff6a2b', '#f2b233', '#1f8a84', '#e0202c', '#f6ead3'];
  // What each sabotage throws around when it lands.
  Fx.HIT = {
    ice: { n: 34, c: ['#bfeaff', '#7fc4ea', '#eafaff'], k: 'shard', v: 34, s: 1.1, life: .9 },
    slime: { n: 40, c: ['#9be02a', '#6fae14', '#c8f060'], k: 'drop', v: 32, s: 1.1, life: .9 },
    steal: { n: 18, c: ['#f2b233', '#ffd36a'], k: 'coin', v: 36, s: 1.3, life: 1, up: 2.4 },
    swap: { n: 26, c: ['#ff6a2b', '#1f9a94', '#e9a92c', '#33508c'], v: 32, s: 1, life: .9 },
    bet: { n: 22, c: ['#a8181c', '#17171a', '#e9a92c', '#f6ead3'], k: 'coin', v: 32, s: 1.2, life: .9, up: 3 }
  };
  G.Fx = Fx;
})(window);
