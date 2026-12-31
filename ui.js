/* Draws a view from the engine: Tv for the big screen, Phone for the controllers. */
(function (G) {
  const A = G.Art, esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const has = (a, x) => (a || []).indexOf(x) >= 0;
  const btn = (a, label, cls, extra) => `<button type="button" class="${cls || ''}" data-a='${esc(JSON.stringify(a))}' ${extra || ''}>${label}</button>`;
  const placeName = (v, id) => (G.DATA[v.lang].places.find(p => p.id === id) || {}).name;
  const SHAPES = ['M10 4 18 18H2Z', 'M10 1 19 10 10 19 1 10Z', 'M10 2A8 8 0 1 0 10.010 2Z', 'M3 3H17V17H3Z'];
  const shape = i => `<svg class="shape" viewBox="0 0 20 20" aria-hidden="true"><path d="${SHAPES[i]}" fill="currentColor"/></svg>`;

  const EVE = /^(eve|awards)$/;
  const family = ph => ph === 'lobby' ? 'lobby' : /^spy/.test(ph) ? 'spy' : /^m-/.test(ph) ? 'likely' : EVE.test(ph) ? 'gala' : ph === 'ny' ? 'ny' : 'quiz';
  const method = ph => ph.replace(/-(.)/, (m, c) => c.toUpperCase());
  const uniq = a => a.filter((x, i) => a.indexOf(x) === i);
  // Milliseconds to midnight, only on 31 December.
  const toMidnight = G.toMidnight = () => { const d = new Date(); return d.getMonth() === 11 && d.getDate() === 31 ? new Date(d.getFullYear() + 1, 0, 1) - d : 0; };
  const hms = ms => { const s = Math.ceil(ms / 1000), z = n => String(n).padStart(2, '0'); return `${Math.floor(s / 3600)}:${z(Math.floor(s / 60) % 60)}:${z(s % 60)}`; };
  const year = () => new Date(Date.now() + 1728e5).getFullYear();
  const num = (to, from, wait, pre) => `<span data-n="${to}" data-f="${from || 0}" data-d="${wait || 0}" data-p="${pre || ''}">${to < 0 ? '−' : to ? pre || '' : ''}${Math.abs(to)}</span>`;
  // The attacks on the big screen start here, one every second. The phones use the same times.
  const HIT0 = 1300, HIT1 = 1000, FLY = 560;

  class Screen {
    constructor(root, act, mount) {
      this.root = root; this.mount = mount || root; this.act = act; this.v = null; this.html = '';
      root.addEventListener('click', e => {
        const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
        const m = JSON.parse(b.dataset.a); if (this.touch) this.touch(m); if (this.local && this.local(m)) return; this.act(m);
      });
      this.clock = setInterval(() => this.tick(), 200);
    }
    get t() { return G.TEXT[this.v.lang]; }
    render(v) {
      const old = this.v, fresh = !old || old.key !== v.key; this.v = v; this.end = v.total ? performance.now() + v.left : 0;
      this.fresh(fresh, old); this.paint(fresh); this.after(fresh, old);
    }
    fresh() {}
    after() {}
    paint(fresh) {
      const html = this.draw(this.v);
      if (html !== this.html) {
        const f = document.activeElement, id = f && this.root.contains(f) && f.dataset.a;
        this.mount.innerHTML = this.html = html;
        this.mount.firstElementChild && this.mount.firstElementChild.classList.toggle('enter', !!fresh);
        if (id) { const n = [...this.root.querySelectorAll('[data-a]')].find(b => b.dataset.a === id); if (n) n.focus({ preventScroll: true }); }
      }
      this.tick();
    }
    tick() {
      if (!this.v) return; if (this.beat) this.beat(); if (!this.end) return;
      const left = Math.max(0, this.end - performance.now()), s = Math.ceil(left / 1000);
      const bar = this.root.querySelector('[data-bar]'), t = this.root.querySelector('[data-clock]');
      if (bar) bar.style.transform = `scaleX(${left / this.v.total})`;
      if (t) { const x = s > 59 ? Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') : String(s); if (t.textContent !== x) { t.textContent = x; if (s && s <= 5 && this.count) this.count(); } t.classList.toggle('hurry', s <= 5); }
    }
  }

  const MUSIC = { lobby: 'lobby', 'q-intro': 'lobby', 'q-pick': 'lobby', 'q-power': 'evil', 'q-hit': 'evil', 'q-ask': 'think', 'spy-brief': 'sneaky', 'spy-talk': 'sneaky', 'm-intro': 'disco', 'm-ask': 'disco', 'm-end': 'disco', eve: 'lobby' };
  const STING = { 'q-pick': 'join', 'q-power': 'power', 'q-hit': 'stop', 'q-ask': 'question', 'q-end': 'win', 'spy-stop': 'stop', 'spy-drum': 'drum', 'spy-end': 'win', 'spy-miss': 'miss', 'spy-brief': 'power', 'spy-talk': 'turn', 'm-intro': 'question', 'm-ask': 'question', 'm-show': 'roll', 'm-end': 'win', eve: 'question', awards: 'award' };
  const WIPE = /^(lobby|q-intro|q-pick|q-power|q-hit|spy-brief|spy-end|m-intro|m-end|q-end|eve)$/;

  class Tv extends Screen {
    constructor(root, act, opt) {
      root.innerHTML = '<div class="bg"></div><div class="fg"></div><div class="fx"></div><div class="wipe"></div>';
      super(root, act, root.children[1]); this.opt = opt || {}; root.classList.add('tv'); A.preload(true); this.x = new G.Fx(root);
      const fit = () => { const w = root.clientWidth, h = root.clientHeight; root.style.setProperty('--u', Math.min(w / 100, h / 56.25) + 'px'); };
      if (G.ResizeObserver) { this.ro = new ResizeObserver(fit); this.ro.observe(root); } addEventListener('resize', fit); fit();
      this.lips = setInterval(() => { const l = Sound.level(); root.classList.toggle('open', l > .035); }, 55);
    }
    local(m) { if (m.a === 'sound') { Sound.set(!Sound.on); if (Sound.on) this.tunes(); this.html = ''; this.paint(); return true; } }
    count() { Sound.play('tick'); }
    tunes() { const v = this.v; Sound.music(v.phase === 'ny' ? (v.boom ? 'disco' : 'evil') : v.phase === 'awards' ? (v.i >= v.list.length ? 'disco' : null) : MUSIC[v.phase] || null); }
    fresh(f, old) {
      const v = this.v, fam = family(v.phase);
      if (this.fam !== fam) { this.fam = fam; this.root.children[0].innerHTML = A.backdrop(fam); }
      if (f) {
        this.x.clear(); this.marks = {};
        const last = v.phase === 'awards' && v.i >= v.list.length;
        this.root.children[2].innerHTML = /-end$/.test(v.phase) || last || v.boom ? this.confetti() : '';
        if (WIPE.test(v.phase) && (!old || old.phase !== v.phase)) { const w = this.root.children[3]; w.className = 'wipe'; w.innerHTML = '<i></i><i></i><i></i><i></i>'; void w.offsetWidth; w.className = 'wipe go wp-' + (fam === 'spy' ? 'spy' : 'show'); Sound.play('whoosh'); }
        this.tunes();
        const good = v.phase === 'q-show' && Object.keys(v.good).some(k => v.good[k]);
        if (v.phase === 'q-show') this.x.later(650, () => Sound.play(good ? 'right' : 'wrong')); else Sound.play(v.boom ? 'bells' : last ? 'win' : STING[v.phase]);
        this.talk(v);
      } else if (old) {
        const n = x => (x.done || x.ready || []).length;
        if (v.players.length > old.players.length) Sound.play('join'); else if (n(v) > n(old)) Sound.play('lock'); else if (v.said && v.said !== old.said) Sound.play('pop'); else if (v.phase === 'q-pick' && v.cat && !old.cat) Sound.play('award');
      }
    }
    // The host speaks. The beak follows the recording; without sound it just moves for as long as the line takes to read.
    talk(v) {
      const r = this.root, say = (v.voice || []).filter(Boolean); clearTimeout(this.st); clearTimeout(this.tt); r.classList.remove('talking', 'flap'); Sound.speak(null); if (!v.line) return;
      Sound.warm(say, v.lang);
      this.st = setTimeout(() => {
        r.classList.add('talking'); const end = () => r.classList.remove('talking', 'flap');
        if (!Sound.speak(say, v.lang, end)) { r.classList.add('flap'); this.tt = setTimeout(end, 600 + v.line.length * 55); }
      }, v.phase === 'm-show' ? 2600 : /show|end|stop|power|brief|hit/.test(v.phase) ? 1250 : v.phase === 'awards' ? 900 : 450);
    }
    who(id) { return this.root.querySelector(`.strip [data-p="${id}"]`); }
    // Things that move after the picture is in place.
    after(f, old) {
      const v = this.v, x = this.x, u = this.root.clientWidth / 100;
      if (!f) {
        if (old) v.players.forEach(p => { if (!old.players.some(o => o.id === p.id)) { const e = this.who(p.id); if (e) { e.animate([{ transform: `translateY(${10 * u}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.9,.3,1)' }); const a = x.at(e, .3); x.burst(a.x, a.y, { n: 16, c: Fx.CONF, v: 20, life: .7 }); } } });
        if (old && v.done && old.done) v.done.filter(id => old.done.indexOf(id) < 0).forEach(id => { const e = this.who(id); if (e) { const a = x.at(e, .35); x.burst(a.x, a.y, { n: 9, c: ['#f2b233', '#fff0c8'], v: 18, s: .5, life: .5, k: 'dot' }); } });
        if (v.phase === 'q-hit') Object.keys(this.marks).forEach(id => this.stick(id));
        if (v.phase === 'q-pick' && v.cat && old && !old.cat) x.later(150, () => { const a = x.at('.cats .on'); x.burst(a.x, a.y, { n: 60, c: Fx.CONF, v: 46, w: a.w, h: a.h }); });
        return;
      }
      x.count();
      if (v.phase === 'q-hit') v.list.forEach((h, i) => x.later(HIT0 + i * HIT1, () => this.attack(h, i)));
      if (v.phase === 'q-show') {
        if (Object.keys(v.good).some(k => v.good[k])) x.later(700, () => { const a = x.at('.board .right'); x.burst(a.x, a.y, { n: 46, c: Fx.CONF, v: 40, w: a.w, h: a.h, life: .9 }); });
        else x.later(700, () => x.jolt(this.root.querySelector('.board'), u));
        v.fx.forEach((e, i) => x.later(1700 + i * 650, () => this.payout(e)));
      }
      if (v.phase === 'spy-stop') x.jolt(this.root.querySelector('.talk'), u * 1.4);
      if (v.phase === 'spy-drum' && v.place) { const li = [...this.root.querySelectorAll('.wall li')]; let k = 0; const hop = () => { li.forEach(e => e.classList.remove('hl')); if (k < 22) { li[Math.floor(Math.random() * li.length)].classList.add('hl'); x.later(70 + k * 7, hop); } k++; }; hop(); }
      if (v.phase === 'spy-end') x.later(620, () => { const a = x.at('.print'); x.burst(a.x, a.y, { n: 40, c: ['#e0202c', '#f4f1ea', '#5a5a60'], v: 40 }); Sound.play('boom'); });
      if (v.phase === 'm-show' && v.top.length) x.later(2050, () => v.top.forEach(id => { const a = x.at(this.root.querySelector(`.tally [data-p="${id}"] .av`)); x.burst(a.x, a.y, { n: 60, c: Fx.CONF, v: 44 }); }));
      if (v.phase === 'awards') x.later(v.i < v.list.length ? 380 : 500, () => { const a = x.at('.prize .av,.podium .av'); x.burst(a.x, a.y, { n: 70, c: ['#f2b233', '#fff0c8', '#ff6a2b', '#e0202c'], v: 50 }); });
      if (v.boom) x.fireworks(38000);
    }
    beat() {
      const c = this.root.querySelector('[data-midnight]'), m = toMidnight(); if (c) c.textContent = m ? hms(m) : '';
      const b = this.root.querySelector('[data-big]'); if (!b || this.v.boom) return;
      const s = Math.max(1, Math.ceil((this.end - performance.now()) / 1000)); if (b.textContent === String(s)) return;
      b.textContent = s; b.classList.toggle('last', s <= 10);
      if (s <= 10) { Sound.play('beat'); b.animate([{ transform: 'scale(1.7)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: .25 }, { transform: 'scale(.92)', opacity: 1 }], { duration: 950, easing: 'ease-out' }); }
    }
    stick(id) { const e = this.who(id); if (e) (this.marks[id] || []).forEach(k => { e.classList.add('st-' + k); const b = e.querySelector('.badges'); if (b && !b.querySelector('.b-' + k)) b.insertAdjacentHTML('beforeend', `<span class="b-${k}">${A.icon('k_' + k)}</span>`); }); }
    attack(h) {
      const x = this.x, a = this.who(h.by), b = this.who(h.who), u = this.root.clientWidth / 100, card = this.root.querySelector('.duel'); if (!a || !b) return;
      const A1 = this.p(h.by), B1 = this.p(h.who);
      if (card) { card.innerHTML = `<div>${A.avatar(A1.av, '', 'happy')}<b>${esc(A1.name)}</b></div><figure class="k-${h.kind}">${A.icon('k_' + h.kind)}<figcaption>${this.t.kinds[h.kind][2]}</figcaption></figure><div>${A.avatar(B1.av, '', 'sad')}<b>${esc(B1.name)}</b></div>`; card.classList.remove('go'); void card.offsetWidth; card.classList.add('go'); }
      Sound.play('whoosh'); a.animate([{ transform: 'none' }, { transform: 'translateY(-14%) scale(1.12)' }, { transform: 'none' }], { duration: 480, easing: 'ease-out' });
      x.fly(A.icon('k_' + h.kind), x.at(a, .3), x.at(b, .35), { cls: 'big', ms: FLY, s0: .35, s1: 1.15, spin: h.kind === 'steal' || h.kind === 'ice' ? 0 : 360, arc: 17 * u, done: () => {
        const p = x.at(b, .35); (this.marks[h.who] = this.marks[h.who] || []).push(h.kind); this.stick(h.who); x.burst(p.x, p.y, Fx.HIT[h.kind]); Sound.play(h.kind); Sound.play('boom'); x.jolt(b, u * 1.2);
        const im = b.querySelector('.av'); if (im) im.src = im.src.replace(/_(calm|happy)/, '_sad');
      } });
    }
    payout(e) {
      const x = this.x, a = this.who(e.by), b = this.who(e.who); if (!a || !b) return; const pa = x.at(a, .3), pb = x.at(b, .3), t = this.t;
      const label = () => { const d = document.createElement('div'); d.className = 'flyer pay ' + (e.n ? '' : 'nil'); d.style.left = pa.x + 'px'; d.style.top = pa.y + 'px'; d.innerHTML = `${A.icon('k_' + e.kind)}<b>${e.n ? '+' + e.n : '0'}</b><span>${e.kind === 'steal' ? t.stolen : e.n ? t.betWon : t.betLost}</span>`; this.root.appendChild(d); x.later(2600, () => d.remove()); };
      if (!e.n) return label();
      for (let i = 0; i < 6; i++) x.later(i * 70, () => x.fly('<i class="coin"></i>', pb, pa, { ms: 520, s0: .8, s1: 1, arc: this.root.clientHeight * (.12 + Math.random() * .16), spin: 500, done: i ? null : () => { Sound.play('steal'); label(); x.burst(pa.x, pa.y, Fx.HIT.steal); } }));
    }
    confetti() { return Array.from({ length: 70 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${A.COLORS[i % 8]};animation-delay:${(Math.random() * 1.8).toFixed(2)}s;animation-duration:${(2.6 + Math.random() * 2).toFixed(2)}s"></i>`).join(''); }
    p(id) { return this.v.players.find(p => p.id === id) || { name: '?', av: 0 }; }
    strip(fn) { return `<div class="strip n${this.v.players.length}">${this.v.players.map((p, i) => { const x = fn(p) || {}, ks = x.kinds || []; return `<div class="who ${x.cls || ''} ${ks.map(k => 'st-' + k).join(' ')} ${p.on ? '' : 'off'}" data-p="${p.id}" style="--i:${i}"><div class="pic">${A.avatar(p.av, '', x.mood)}<i class="ov ov-ice"></i><i class="ov ov-goo"></i><div class="badges">${ks.map(k => `<span class="b-${k}">${A.icon('k_' + k)}</span>`).join('')}</div></div><div class="tag"><b>${esc(p.name)}</b>${x.note === undefined ? '' : `<span>${x.note}</span>`}</div></div>`; }).join('')}</div>`; }
    says(kind) { return `<div class="host">${A.goose(kind)}</div>${this.v.line ? `<p class="bubble">${this.v.line.split(' ').map((w, i) => `<span style="--i:${i}">${esc(w)}</span>`).join(' ')}</p>` : ''}`; }
    draw(v) {
      const t = this.t, boss = v.phase === 'lobby' ? '' : v.phase === 'ny' ? ' ' : btn({ a: 'home' }, t.back), fam = family(v.phase);
      const corner = `<div class="corner">${boss || btn({ a: 'lang', lang: v.lang === 'pl' ? 'en' : 'pl' }, t.other)}${btn({ a: 'sound' }, Sound.on ? t.soundOn : t.soundOff)}</div>`;
      return `<div class="scene-${fam === 'lobby' || fam === 'spy' ? fam : 'quiz'} fam-${fam} ph-${v.phase}"><div class="frame">${this[method(v.phase)](v)}${corner}</div></div>`;
    }
    eveBtn(v) { return v.games ? btn({ a: 'eve' }, this.t.evening) : ''; }
    menu(v, game, label) { return `<div class="again">${btn({ a: 'start', game }, label)}${this.eveBtn(v)}${btn({ a: 'home' }, this.t.otherGame)}</div>`; }
    lobby(v) {
      const t = this.t, n = v.players.filter(p => p.on).length, few = n < 3, m = toMidnight();
      const g = (game, cls, name, sub, icon, off) => btn({ a: 'start', game }, `${A.icon(icon)}<b>${name}</b><span>${sub}</span>`, cls, off ? 'disabled' : '');
      return `<h1>${t.title2.join('<br>')}</h1><div class="host">${A.goose()}</div>
        <section class="join">${this.opt.qr ? `<div class="qr">${this.opt.qr}</div><div><p>${t.scan}</p><p class="url">${esc(this.opt.url)}</p><p>${t.andType}</p><strong>${esc(v.code)}</strong></div>` : `<div><p>${t.pvJoin}</p><p>${t.pvJoin2}</p></div>`}</section>
        <div class="games">${g('quiz', 'g-quiz', t.quiz, t.quizSub, 'c_body', !n)}${g('spy', 'g-spy', t.spy, few ? t.spyNeed : t.spySub, 'k_steal', few)}${g('likely', 'g-likely', t.likely, few ? t.spyNeed : t.likelySub, 'vote', few)}${g('y2026', 'g-26', t.y26, t.y26Sub, 'c_y2026', !n)}</div>
        ${n ? this.strip(p => ({ note: p.id === v.cap ? t.captain : p.bot ? t.robot : undefined, mood: 'happy' })) : `<div class="strip"><p class="empty">${t.waiting}</p></div>`}
        <div class="bots">${btn({ a: 'robot' }, t.addBot, '', n > 7 ? 'disabled' : '')}${v.players.some(p => p.bot) && !this.opt.preview ? btn({ a: 'unrobot' }, t.delBot) : ''}${v.games ? btn({ a: 'eve' }, t.evening, 'gold') : ''}
        ${m ? `<div class="night"><span>${t.toMidnight}</span><b data-midnight></b></div>${m > 120000 ? btn({ a: 'midnight' }, t.rehearse) : ''}` : ''}</div>`;
    }
    // The whole evening
    eve(v) {
      const t = this.t, max = Math.max(1, ...v.rank.map(r => r.pts));
      return `<h2 class="big">${t.evening}</h2><p class="under">${t.games(v.games)}</p>${this.says()}<ol class="table">${v.rank.map((r, i) => `<li style="--i:${i};--w:${Math.round(r.pts / max * 100)};--c:${A.COLORS[r.av]}"><em>${i + 1}</em>${A.avatar(r.av, '', i ? '' : 'happy')}<b>${esc(r.name)}</b><i>${num(r.pts, 0, 300 + i * 90)}</i></li>`).join('')}</ol><div class="again">${btn({ a: 'gala' }, t.gala)}${btn({ a: 'home' }, t.back)}</div>`;
    }
    medal(l) { return `<li>${A.avatar(l.av)}<span><b>${this.t.awards[l.k][0]}</b>${esc(l.name)}</span></li>`; }
    awards(v) {
      const t = this.t, l = v.list[v.i];
      if (l) return `<h2 class="big">${t.galaH}</h2>${this.says('win')}<div class="prize"><i class="rays"></i>${A.avatar(l.av, '', 'happy')}<div><h3>${t.awards[l.k][0]}</h3><p>${t.awards[l.k][1]}</p><strong>${esc(l.name)}</strong></div>${A.icon('cup')}</div>`;
      const top = v.rank.slice(0, 3), max = Math.max(1, top.length ? top[0].pts : 1);
      return `<h2 class="big tie">${top[0] ? t.champion(esc(top[0].name)) : t.nobody}</h2>${this.says('win')}<div class="podium three">${[1, 0, 2].filter(i => top[i]).map(i => `<div class="r${i}" style="--h:${Math.round(top[i].pts / max * 100)};--c:${A.COLORS[top[i].av]}">${i ? '' : A.icon('cup')}${A.avatar(top[i].av, '', i ? '' : 'happy')}<b>${esc(top[i].name)}</b><i>${num(top[i].pts, 0, 500)}</i></div>`).join('')}</div><ul class="medals">${v.list.map(x => this.medal(x)).join('')}</ul><div class="again">${btn({ a: 'fresh' }, t.fresh)}${btn({ a: 'home' }, t.back)}</div>`;
    }
    ny(v) {
      const t = this.t; return v.boom ? `<h2 class="year">${year()}</h2><p class="kiss">${t.nyKiss}</p>${this.says('win')}${this.strip(() => ({ mood: 'happy' }))}` : `<p class="kiss">${t.toMidnight}</p><div class="count10"><b data-big></b></div>${this.says()}${this.strip(() => ({}))}`;
    }
    // Who is most likely to
    mIntro(v) { return `<h2 class="big">${this.t.likely}…</h2>${this.says()}<p class="lead low">${this.t.likelyLead}</p>${this.strip(() => ({}))}`; }
    mAsk(v) { const t = this.t; return `<div class="board ask"><p class="count">${t.count(v.round, v.rounds)}</p><p class="kto">${t.likelyStart}</p><h2 class="${v.q.length > 30 ? 'long' : ''}">${esc(v.q)}</h2><i class="bar"><i data-bar></i></i>${A.icon('vote')}</div><span class="clock" data-clock></span>${this.says()}${this.strip(p => ({ cls: has(v.done, p.id) ? 'ok' : '', note: has(v.done, p.id) ? t.voted : t.deciding }))}`; }
    mShow(v) {
      const t = this.t, list = v.players.filter(p => v.n[p.id]).sort((a, b) => v.n[a.id] - v.n[b.id]), max = Math.max(1, ...list.map(p => v.n[p.id]));
      return `<div class="board ask tallyb"><p class="kto">${t.likelyStart}</p><h2 class="${v.q.length > 30 ? 'long' : ''}">${esc(v.q)}</h2><div class="tally">${list.length ? list.map((p, i) => `<div data-p="${p.id}" class="${has(v.top, p.id) ? 'top' : ''}" style="--h:${Math.round(v.n[p.id] / max * 100)};--i:${i};--c:${A.COLORS[p.av]}">${A.avatar(p.av, '', has(v.top, p.id) ? 'sad' : 'happy')}<b>${esc(p.name)}</b><i>${num(v.n[p.id], 0, 700)}</i></div>`).join('') : `<p>${t.noVotes}</p>`}</div></div>${this.says(v.top.length === 1 ? 'win' : '')}${this.strip(p => ({ cls: v.gain[p.id] ? 'ok' : '', mood: v.gain[p.id] ? 'happy' : '', note: `${p.m}${v.gain[p.id] ? ' <u>+1</u>' : ''}` }))}`;
    }
    mEnd(v) {
      const t = this.t, r = v.players.slice().sort((a, b) => b.m - a.m), top = r.filter(p => p.m && p.m === r[0].m), g = v.got.slice().sort((a, b) => b[1] - a[1])[0];
      return `<h2 class="big tie">${!top.length ? t.nobody : top.length > 1 ? t.tie : t.crowdWin(esc(top[0].name))}</h2>${g && g[1] ? `<p class="under">${t.faceOf(esc(this.p(g[0]).name), t.votes(g[1]))}</p>` : ''}${this.says('win')}${this.podium(r, 'm')}${this.menu(v, 'likely', t.again)}`;
    }
    podium(r, k) { const max = Math.max(1, r[0] ? r[0][k] : 1); return `<div class="podium">${r.slice(0, 8).map((p, i) => `<div style="--i:${r.length - i};--h:${Math.round(p[k] / max * 100)};--c:${A.COLORS[p.av]}">${A.avatar(p.av, '', p[k] < max ? '' : 'happy')}<b>${esc(p.name)}</b><i>${num(p[k], 0, 300)}</i></div>`).join('')}</div>`; }
    // Quiz
    qIntro(v) { return `<h2 class="big">${v.y26 ? this.t.y26 : this.t.quiz}</h2>${this.says()}${this.strip(() => ({}))}`; }
    qPick(v) {
      const t = this.t, c = id => G.CATS[id][v.lang];
      return `<h2 class="big tie">${t.catH(esc(this.p(v.by).name))}</h2>${this.says()}<ul class="cats ${v.cat ? 'done' : ''}">${v.cats.map((id, i) => `<li class="ct-${id} ${v.cat === id ? 'on' : ''}" style="--i:${i}">${A.icon('c_' + id)}<b>${c(id)}</b></li>`).join('')}</ul>${this.strip(p => ({ cls: p.id === v.by ? 'ok' : '', note: p.id === v.by ? (v.cat ? c(v.cat) : t.deciding) : String(p.q) }))}`;
    }
    qPower(v) { const t = this.t; return `<h2 class="big">${t.power}</h2><p class="lead">${t.powerLead}</p><ul class="arms">${G.Host.KINDS.map((k, i) => `<li class="k-${k}" style="--i:${i}">${A.icon('k_' + k)}<b>${t.kinds[k][2]}</b></li>`).join('')}</ul><span class="clock" data-clock></span>${this.says()}${this.strip(p => ({ cls: has(v.done, p.id) ? 'ok' : '', note: has(v.done, p.id) ? t.plotting : t.choosing }))}`; }
    qHit() { return `<h2 class="big">${this.t.hitH}</h2>${this.says()}<div class="duel"></div>${this.strip(() => ({}))}`; }
    board(v, show) {
      const c = v.cat && G.CATS[v.cat];
      return `<div class="board">${c ? `<div class="cat ct-${v.cat}">${A.icon('c_' + v.cat)}</div>` : ''}<p class="count">${this.t.count(v.round, v.rounds)}${c ? ` <span>${c[v.lang]}</span>` : ''}</p><h2 class="${v.q.length > 46 ? 'long' : ''}">${esc(v.q)}</h2>${show ? '' : '<i class="bar"><i data-bar></i></i>'}<ol>${v.opts.map((o, i) => {
        const by = show ? v.players.filter(p => v.answers[p.id] === i).map((p, k) => A.avatar(p.av, 'k' + k, i === v.right ? 'happy' : 'sad')).join('') : '';
        return `<li class="o${i} ${show ? (i === v.right ? 'right' : 'wrong') : ''}">${shape(i)}<span>${esc(o)}</span><em>${by}</em></li>`; }).join('')}</ol></div>`;
    }
    kinds(v, id) { return uniq((v.hit[id] || []).map(h => h.kind)); }
    qAsk(v) { return `${this.board(v)}<span class="clock" data-clock></span>${this.says()}${this.strip(p => { const ok = has(v.done, p.id); return { cls: ok ? 'ok' : '', kinds: this.kinds(v, p.id).filter(k => !ok || (k !== 'ice' && k !== 'slime')), note: ok ? this.t.locked : this.t.thinking }; })}`; }
    qShow(v) { const none = !Object.keys(v.good).some(k => v.good[k]); return `${this.board(v, true)}${this.says(none ? 'win' : '')}${this.strip(p => { const g = v.gain[p.id] || 0; return { cls: v.good[p.id] ? 'ok' : '', mood: g > 0 ? 'happy' : 'sad', note: `${num(p.q, p.q - g, 900)}${g ? ` <u>${g > 0 ? '+' : '−'}${Math.abs(g)}</u>` : ''}` }; })}`; }
    qEnd(v) {
      const r = v.players.slice().sort((a, b) => b.q - a.q), max = Math.max(1, r[0] ? r[0].q : 1), top = r.filter(p => p.q === max);
      return `<h2 class="big ${top.length > 1 ? 'tie' : ''}">${!top.length ? this.t.nobody : top.length > 1 ? this.t.tie : this.t.wins(esc(top[0].name))}</h2>${this.says('win')}${this.podium(r, 'q')}${this.menu(v, v.y26 ? 'y2026' : 'quiz', this.t.again)}`;
    }
    // Spy
    wall() { return `<ul class="wall">${this.v.wall.map((id, i) => `<li style="--i:${i}">${A.place(id)}<span>${placeName(this.v, id)}</span></li>`).join('')}</ul>`; }
    spyStrip(v, fn) { return this.strip(p => !has(v.ids, p.id) ? { cls: 'off', note: this.t.nextRound } : fn ? fn(p) : { note: has(v.used, p.id) ? this.t.noGuess : undefined, cls: v.asked === p.id ? 'ok' : '' }); }
    spyBrief(v) { const t = this.t; return `<div class="talk"><h2>${t.briefH}</h2><ul class="rules">${t.rules.map(x => `<li>${x}</li>`).join('')}</ul></div>${this.wall()}${this.says('spy')}${this.spyStrip(v, p => ({ cls: has(v.ready, p.id) ? 'ok' : '', note: has(v.ready, p.id) ? t.ready : t.peeking }))}`; }
    spyTalk(v) { const p = this.p(v.asked); return `<div class="talk"><div class="hot">${A.avatar(p.av)}</div><p class="name">${this.t.aloud(esc(p.name))}</p><h2>${esc(v.q)}</h2>${v.said ? `<p class="said">${v.lang === 'pl' ? '„' : '“'}${esc(v.said)}”</p>` : ''}</div>${this.wall()}<span class="clock" data-clock></span>${this.spyStrip(v)}`; }
    spyStop(v) { const p = this.p(v.by); return `<div class="talk alarm"><h2 class="stop">${this.t.stop}</h2><div class="hot">${A.avatar(p.av)}</div><p class="name">${this.t.about(esc(p.name))}</p></div>${this.wall()}<span class="clock" data-clock></span>${this.spyStrip(v)}`; }
    spyDrum(v) { const t = this.t, p = esc(this.p(v.by).name); return `<div class="talk drum">${v.who ? `<p class="name">${t.says(p)}</p><div class="hot">${A.avatar(this.p(v.who).av, '', 'sad')}</div><h2>${t.isSpy(esc(this.p(v.who).name))}</h2>` : `<p class="name">${t.iAmSpy(p)}</p><div class="card">${A.place(v.place)}</div><h2>${t.thisIs(placeName(v, v.place))}</h2>`}</div>${this.wall()}${this.spyStrip(v)}`; }
    spyMiss(v) { return `<div class="talk"><div class="hot">${A.avatar(this.p(v.who).av, '', 'happy')}</div><h2>${this.t.innocent(esc(this.p(v.who).name))}</h2><p class="name">${this.t.missed(esc(this.p(v.by).name))}</p></div>${this.wall()}${this.spyStrip(v)}`; }
    spyEnd(v) {
      const t = this.t, s = this.p(v.spy), won = v.why === 'placeRight' || v.why === 'escaped';
      return `<div class="talk end"><h2>${t.end[v.why]}</h2><div class="pair"><figure>${A.avatar(s.av, '', won ? 'happy' : 'sad')}<figcaption>${t.wasSpy(esc(s.name))}</figcaption></figure><figure class="print">${A.place(v.place)}<b class="stamp">${v.why === 'caught' || v.why === 'placeWrong' ? t.caughtS : t.escapedS}</b><figcaption>${t.wasPlace(placeName(v, v.place))}</figcaption></figure></div></div>${this.says('spy')}${this.spyStrip(v, p => ({ cls: (p.id === v.spy) === won ? 'ok' : '', mood: (p.id === v.spy) === won ? 'happy' : 'sad', note: `${p.spy} <u>+${v.pts[p.id] || 0}</u>` }))}${this.menu(v, 'spy', t.newRound)}`;
    }
  }

  class Phone extends Screen {
    constructor(root, act) {
      root.innerHTML = '<div class="pg"></div>'; super(root, act, root.firstElementChild); root.classList.add('phone'); A.preload(); this.x = new G.Fx(root);
      const peek = on => { this.peek = on; const c = root.querySelector('.secret'); if (c) c.classList.toggle('open', on); };
      root.addEventListener('pointerdown', e => { if (e.target.closest('.secret')) peek(true); });
      ['pointerup', 'pointercancel'].forEach(t => addEventListener(t, () => this.peek && peek(false)));
      root.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && e.target.closest('.secret')) { e.preventDefault(); peek(true); } });
      root.addEventListener('keyup', () => this.peek && peek(false));
      root.addEventListener('contextmenu', e => { if (e.target.closest('.secret')) e.preventDefault(); });
    }
    touch(m) { if (!this.quiet && m.a !== 'crack' && m.a !== 'wipe') Sound.play('tap'); }
    buzz(p) { if (navigator.vibrate) try { navigator.vibrate(p); } catch (e) { /* no */ } }
    play(n) { if (!this.quiet) Sound.play(n); }
    fresh(f, old) {
      const v = this.v; if (v.wall && (!old || !old.wall || old.wall[0] !== v.wall[0])) A.places(v.wall);
      if (!f) return; this.x.clear(); this.sub = null; this.weapon = null; const h = v.phase === 'q-ask' ? v.hit : [], hit = k => h.some(x => x.kind === k);
      this.ice = hit('ice') ? 6 : 0; this.slime = hit('slime') ? [1, 1, 1, 1] : [0, 0, 0, 0]; this.order = [0, 1, 2, 3]; this.mix = hit('swap') ? performance.now() + 2600 : 0;
      const mine = v.phase === 'spy-talk' && v.asked === v.me && (!old || old.phase !== 'spy-stop');
      if (mine) this.play('turn'); if (mine || v.phase === 'spy-stop' || (v.phase === 'q-pick' && v.by === v.me)) this.buzz(80);
    }
    after(f, old) {
      const v = this.v, x = this.x, w = this.root.clientWidth, h = this.root.clientHeight; if (!f) return; x.count();
      if (v.phase === 'q-hit') v.list.forEach((e, i) => { if (e.who === v.me) x.later(HIT0 + i * HIT1 + FLY, () => this.struck(e)); });
      const win = (v.phase === 'q-show' && v.good[v.me]) || (v.phase === 'm-show' && v.gain[v.me]) || (v.phase === 'spy-end' && v.playing && v.pts[v.me]) || v.boom || (v.phase === 'awards' && v.i < v.list.length && v.list[v.i].id === v.me);
      if (win && old) x.later(v.phase === 'm-show' ? 2000 : 500, () => { x.burst(w / 2, h * .36, { n: 60, c: Fx.CONF, v: 52, life: 1.2 }); this.buzz(40); });
      if (v.phase === 'q-show' && old && !v.good[v.me]) x.later(450, () => { x.jolt(this.root.querySelector('main'), 10); this.buzz([30, 40, 30]); });
      if (v.phase === 'm-show' && has(v.top, v.me)) x.later(2000, () => this.buzz([60, 50, 160]));
    }
    // An attack lands on this phone, at the same moment as on the TV.
    struck(e) {
      const x = this.x, box = this.root.querySelector('.strikes'), w = this.root.clientWidth, h = this.root.clientHeight; if (!box) return; const t = this.t;
      const idle = this.root.querySelector('.idle'); if (idle) idle.remove();
      box.insertAdjacentHTML('beforeend', `<div class="strike k-${e.kind}">${A.icon('k_' + e.kind)}<p><b>${this.n(e.by)}</b> ${t.kinds[e.kind][3]}</p></div>`);
      x.burst(w / 2, h * .45, Object.assign({}, Fx.HIT[e.kind], { n: 60, v: 55 })); x.jolt(this.root.querySelector('.pad'), 14); this.play(e.kind); this.buzz([120, 40, 200]);
      const fl = document.createElement('div'); fl.className = 'flyer flash k-' + e.kind; this.root.appendChild(fl); x.later(500, () => fl.remove());
    }
    // Scrambled answers trade places every few seconds.
    beat() {
      const v = this.v; if (v.phase === 'ny') { const b = this.root.querySelector('[data-big]'); if (b && !v.boom) b.textContent = Math.max(1, Math.ceil((this.end - performance.now()) / 1000)); }
      if (v.phase !== 'q-ask' || !this.mix || v.mine !== undefined || this.ice > 0 || performance.now() < this.mix) return;
      this.mix = performance.now() + 2600; const was = {}; const el = () => [...this.root.querySelectorAll('.opts [data-o]')]; el().forEach(e => { was[e.dataset.o] = e.getBoundingClientRect().top; });
      const o = this.order, k = 1 + Math.floor(Math.random() * 3); this.order = o.map((_, i) => o[(i + k) % 4]); if (Math.random() < .5) this.order.reverse();
      this.paint(); this.play('whoosh'); el().forEach(e => { const d = was[e.dataset.o] - e.getBoundingClientRect().top; if (d) e.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,1.2,.5,1)' }); });
    }
    local(m) {
      if (m.a === 'crack') {
        this.ice--; this.play('crack'); this.buzz(20); const b = this.x.at('.iceblock'); this.x.burst(b.x, b.y, { n: this.ice ? 16 : 90, c: ['#bfeaff', '#7fc4ea', '#fff'], k: 'shard', v: this.ice ? 34 : 70, s: this.ice ? 1.2 : 2, w: b.w * .6, h: b.h * .6 });
        if (this.ice) { this.paint(); this.x.jolt(this.root.querySelector('.iceblock'), 7); return true; } this.play('ice'); this.mix = this.mix && performance.now() + 2600;
      } else if (m.a === 'wipe') { const b = this.x.at(`[data-o="${m.i}"]`); this.slime[m.i] = 0; this.play('wipe'); this.x.burst(b.x, b.y, { n: 34, c: Fx.HIT.slime.c, k: 'drop', v: 42, s: 1.4, w: b.w * .7, h: b.h * .5 }); }
      else if (m.a === 'sub') this.sub = m.to; else if (m.a === 'weapon') this.weapon = m.kind; else return false;
      this.paint(); return true;
    }
    draw(v) {
      const t = this.t, me = v.players.find(p => p.id === v.me); if (!me) return `<div class="pad is-lobby"><h2>${t.gone}</h2></div>`;
      const spy = /^spy/.test(v.phase);
      const body = spy && !v.playing ? `<h2>${t.wait1}</h2><p>${t.wait2}</p>` : this[method(v.phase)](v, me), fam = family(v.phase);
      return `<div class="pad is-${fam} on-${v.phase}"><header>${A.avatar(me.av)}<b>${esc(me.name)}</b><span>${/lobby|gala|ny/.test(fam) ? '' : t.pts(spy ? me.spy : fam === 'likely' ? me.m : me.q)}</span></header><main>${body}</main></div>`;
    }
    p(id) { return this.v.players.find(p => p.id === id) || { name: '?', av: 0 }; }
    n(id) { return esc(this.p(id).name); }
    boss(v) { return v.me === v.cap; }
    menu(v, label, game) { return this.boss(v) ? `<div class="stack">${btn({ a: 'start', game }, label, 'main')}${btn({ a: 'eve' }, this.t.evening)}${btn({ a: 'home' }, this.t.otherGame)}</div>` : `<p>${this.t.bossPicks(this.n(v.cap))}</p>`; }
    big(me, mood) { return `<div class="me">${A.avatar(me.av, '', mood)}</div>`; }
    lobby(v, me) {
      const t = this.t, n = v.players.filter(p => p.on).length, few = n < 3;
      if (!this.boss(v)) return `${this.big(me, 'happy')}<h2>${t.in}</h2><p>${t.inHint(this.n(v.cap))}</p>`;
      const g = (game, cls, name, icon, off) => btn({ a: 'start', game }, `${A.icon(icon)}<b>${name}</b>${off ? `<small>${t.spyNeed}</small>` : ''}`, 'gm ' + cls, off ? 'disabled' : '');
      return `<div class="me small">${A.avatar(me.av, '', 'happy')}</div><h2>${t.youCap}</h2><p>${t.capHint}</p><div class="pairb">${g('quiz', 'redb', t.quiz, 'c_body')}${g('spy', 'spyb', t.spy, 'k_steal', few)}${g('likely', 'likb', t.likely, 'vote', few)}${g('y2026', 'y26b', t.y26, 'c_y2026')}</div>${v.games ? btn({ a: 'eve' }, t.evening) : ''}<div class="pairb">${btn({ a: 'robot' }, t.addBot, '', n > 7 ? 'disabled' : '')}${btn({ a: 'lang', lang: v.lang === 'pl' ? 'en' : 'pl' }, t.other)}</div>`;
    }
    eve(v) { const t = this.t, i = v.rank.findIndex(r => r.id === v.me), r = v.rank[i], me = this.p(v.me); return `${this.big(me, i ? '' : 'happy')}<h2>${t.evening}</h2>${r ? `<p>${t.eveYou(i + 1, r.pts)}</p>` : ''}${this.boss(v) ? `<div class="stack">${btn({ a: 'gala' }, t.gala, 'main')}${btn({ a: 'home' }, t.back)}</div>` : ''}`; }
    awards(v) {
      const t = this.t, l = v.list[v.i], mine = v.list.find(x => x.id === v.me), me = this.p(v.me), show = x => `<div class="trophy">${A.icon('cup')}</div><h2>${t.awards[x.k][0]}</h2><p>${t.awards[x.k][1]}</p>`;
      if (l) return l.id === v.me ? `<h3>${t.yourAward}</h3>${show(l)}` : `${this.big(me)}<h2>${t.eyes}</h2><p>${t.awardNow}</p>`;
      const i = v.rank.findIndex(r => r.id === v.me);
      return `${mine ? show(mine) : this.big(me, 'happy')}${i >= 0 ? `<p class="huge">${t.eveYou(i + 1, v.rank[i].pts)}</p>` : ''}${this.boss(v) ? `<div class="stack">${btn({ a: 'home' }, t.back, 'main')}${btn({ a: 'fresh' }, `${t.fresh}<small>${t.freshHint}</small>`)}</div>` : ''}`;
    }
    ny(v, me) { const t = this.t; return v.boom ? `${this.big(me, 'happy')}<h2 class="yr">${year()}</h2><h2>${t.nyKiss}</h2><p>${t.nyPhone}</p>` : `<h3>${t.toMidnight}</h3><div class="yr" data-big></div><p>${t.nyPhone}</p>`; }
    mIntro(v) { const t = this.t; return `<div class="trophy">${A.icon('vote')}</div><h2>${t.likely}…</h2><p>${t.likelyLead}</p>${this.boss(v) ? btn({ a: 'skip' }, t.skip) : ''}`; }
    mAsk(v) {
      const t = this.t; if (v.mine) return `<div class="me">${A.avatar(this.p(v.mine).av)}</div><h2>${t.votedH}</h2><p>${t.votedSub(this.n(v.mine))}</p>`;
      return `<h3>${t.likelyStart} ${esc(v.q)}</h3>${this.faces(v.players.filter(p => p.on), 'vote')}`;
    }
    mShow(v, me) {
      const t = this.t, n = v.n[v.me] || 0, top = has(v.top, v.me);
      return `<div class="late">${this.big(me, top ? 'sad' : 'happy')}<h2>${top ? t.itsYou : n ? t.youGot(n) : t.clean}</h2><p>${top ? t.youGot(n) + '. ' : ''}${v.gain[v.me] ? t.majority : t.alone}</p></div>${this.boss(v) ? btn({ a: 'skip' }, t.next) : ''}`;
    }
    mEnd(v, me) { const t = this.t, r = v.players.filter(p => p.m > me.m).length + 1; return `${this.big(me, r === 1 && me.m ? 'happy' : 'sad')}<h2>${r === 1 && me.m ? t.youKnow : t.place(r)}</h2><p>${t.youGot((v.got.find(g => g[0] === v.me) || [0, 0])[1])}</p>${this.menu(v, t.again, 'likely')}`; }
    qPick(v) {
      const t = this.t, c = (id, x) => `${A.icon('c_' + id)}<b>${G.CATS[id][v.lang]}</b>`;
      if (v.cat) return `<div class="catb solo ct-${v.cat}">${c(v.cat)}</div>`;
      if (v.by !== v.me) return `<h2>${t.catWait(this.n(v.by))}</h2><p>${t.catWaitSub}</p>`;
      return `<h2>${t.catYou}</h2><div class="stack">${v.cats.map(id => btn({ a: 'cat', cat: id }, c(id), 'catb ct-' + id)).join('')}</div>`;
    }
    qIntro(v) { const t = this.t; return `<div class="me">${A.goose()}</div><h2>${t.eyes}</h2><p>${t.eyesHint}</p>${this.boss(v) ? btn({ a: 'skip' }, t.skip) : ''}`; }
    qPower(v, me) {
      const t = this.t, w = v.pick;
      if (w) return `<div class="armed k-${w.kind}">${A.icon('k_' + w.kind)}</div><h2>${t.planned}</h2><p>${t.yourHit(t.kinds[w.kind][2], this.n(w.who))}</p><p>${t.act}</p>`;
      if (!v.offer) return `${this.big(me)}<h2>${t.eyes}</h2>`;
      if (!this.weapon) return `<h2>${t.weapon}</h2><div class="stack">${v.offer.map((k, i) => btn({ a: 'weapon', kind: k }, `${A.icon('k_' + k)}<span><b>${t.kinds[k][0]}</b>${t.kinds[k][1]}</span>`, 'arm k-' + k, `style="--i:${i}"`)).join('')}</div>`;
      return `<div class="armed small k-${this.weapon}">${A.icon('k_' + this.weapon)}</div><h2>${t.who}</h2><div class="grid">${v.players.filter(p => p.id !== v.me && p.on).map(p => btn({ a: 'power', who: p.id, kind: this.weapon }, A.avatar(p.av) + esc(p.name), 'face')).join('')}</div>${btn({ a: 'weapon', kind: null }, t.backBtn)}`;
    }
    qHit(v, me) {
      const t = this.t, on = v.list.filter(h => h.who === v.me), my = v.list.find(h => h.by === v.me);
      return `${on.length ? `<h2 class="late1">${t.hitYou}</h2><div class="strikes"></div><div class="idle">${this.big(me)}</div>` : `${this.big(me, 'happy')}<h2>${t.hitNone}</h2><p>${t.hitNoneSub}</p>`}${my ? `<p>${t.yourHit(t.kinds[my.kind][2], this.n(my.who))}</p>` : ''}`;
    }
    faces(list, a) { return `<div class="grid">${list.map(p => btn({ a, who: p.id }, A.avatar(p.av) + esc(p.name), 'face')).join('')}</div>`; }
    qAsk(v) {
      const t = this.t, by = k => uniq(v.hit.filter(h => h.kind === k).map(h => this.n(h.by))).join(t.and), warn = ['swap', 'steal', 'bet', 'slime'].filter(k => by(k) && (k !== 'slime' || this.slime.some(x => x))).map(k => `<p class="warn k-${k}">${A.icon('k_' + k)}<span><b>${by(k)}</b> ${t.kinds[k][3]}</span></p>`).join('');
      if (v.mine !== undefined) return `<h2>${t.lockedH}</h2><div class="opt o${v.mine} solo lockin">${shape(v.mine)}<span>${esc(v.opts[v.mine])}</span></div><p>${t.noBack}</p>`;
      if (this.ice > 0) return btn({ a: 'crack' }, `${A.icon('k_ice')}<b>${t.frozen}</b><span>${t.from(by('ice'))}</span><span>${t.taps(this.ice)}</span><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${['M50 40 38 30 30 12 34 0', 'M50 40 66 34 80 16 100 12', 'M50 40 58 58 52 76 60 100', 'M50 40 34 50 18 48 0 60M34 50 28 70 10 84', 'M58 58 78 66 100 60M66 34 84 40M38 30 14 28 0 20M52 76 34 88 30 100M78 66 84 84 100 90'].slice(0, 6 - this.ice).join('')}"/></svg>`, 'iceblock c' + (6 - this.ice));
      return `<h3>${esc(v.q)}</h3>${warn}<div class="opts">${this.order.map(i => this.slime[i] ? btn({ a: 'wipe', i }, t.wipe, 'opt goo', `data-o="${i}"`) : btn({ a: 'answer', i }, shape(i) + `<span>${esc(v.opts[i])}</span>`, 'opt o' + i, `data-o="${i}"`)).join('')}</div>`;
    }
    qShow(v, me) {
      const t = this.t, g = v.gain[v.me] || 0, ok = v.good[v.me], a = v.answers[v.me], fx = v.fx.filter(e => e.n && (e.by === v.me || (e.who === v.me && e.kind === 'steal')));
      return `${this.big(me, g > 0 ? 'happy' : 'sad')}<h2>${ok ? t.right : a === undefined ? t.late : t.wrong}</h2><p class="huge">${num(g, 0, 300, '+')}</p>${ok ? '' : `<p>${t.was(esc(v.opts[v.right]))}</p>`}${fx.map(e => `<p class="warn k-${e.kind}">${A.icon('k_' + e.kind)}<span><b>${e.by === v.me ? this.n(e.who) : this.n(e.by)}</b> ${e.by === v.me ? '+' : '−'}${e.n}</span></p>`).join('')}${this.boss(v) ? btn({ a: 'skip' }, t.next) : ''}`;
    }
    qEnd(v, me) { const t = this.t, r = v.players.filter(p => p.q > me.q).length + 1; return `${this.big(me, r === 1 ? 'happy' : 'sad')}<h2>${r === 1 ? t.youWon : t.place(r)}</h2><p>${r === 1 ? t.furious : t.delighted}</p>${this.menu(v, t.again, v.y26 ? 'y2026' : 'quiz')}`; }
    // The card looks the same for everybody until it is held down.
    card(v) {
      const t = this.t;
      return `<div class="secret ${this.peek ? 'open' : ''}" tabindex="0" role="button" aria-label="${t.peekLabel}"><div class="back"><i>${t.secret}</i><span>${t.peek}</span></div><div class="face">${v.isSpy ? A.spyIcon() + `<b>${t.youSpy}</b><span>${t.youSpySub}</span>` : A.place(v.secret) + `<b>${placeName(v, v.secret)}</b><span>${t.notSpy}</span>`}</div></div>`;
    }
    spyBrief(v) { return `${this.card(v)}${has(v.ready, v.me) ? `<p>${this.t.waitOthers}</p>` : btn({ a: 'ready' }, this.t.seen, 'main')}`; }
    spyTalk(v) {
      const t = this.t, mine = v.asked === v.me;
      return `${this.card(v)}${mine ? `<h3>${t.yourTurn} ${esc(v.q)}</h3>${btn({ a: 'next' }, t.answered, 'main')}` : `<p>${t.listen(this.n(v.asked))}</p>${this.boss(v) ? btn({ a: 'next' }, t.nextQ) : ''}`}${btn({ a: 'stop' }, v.canStop ? t.stop : t.noGuess, 'stopb', v.canStop ? '' : 'disabled')}`;
    }
    spyStop(v) {
      const t = this.t;
      if (v.by !== v.me) return `<h2>${t.stopped(this.n(v.by))}</h2><p>${t.natural}</p>`;
      const used = has(v.used, v.me), back = btn({ a: 'cancel' }, t.never);
      const accuse = `<h2>${t.whoSpy}</h2>${this.faces(v.ids.filter(i => i !== v.me).map(i => this.p(i)).filter(p => p.id), 'accuse')}`;
      if (!v.isSpy) return accuse + back;
      if (this.sub === 'accuse') return accuse + btn({ a: 'sub', to: null }, t.backBtn);
      return `<h2>${t.where}</h2><div class="grid">${v.wall.map(id => btn({ a: 'place', place: id }, A.place(id) + placeName(v, id), 'face')).join('')}</div><div class="stack">${used ? '' : btn({ a: 'sub', to: 'accuse' }, t.bluff)}${back}</div>`;
    }
    spyDrum() { return `<h2>${this.t.drum}</h2><p>${this.t.eyes}.</p>`; }
    spyMiss(v) { return `<h2>${v.who === v.me ? this.t.cleared : this.t.innocent(this.n(v.who))}</h2><p>${this.t.goesOn}</p>`; }
    spyEnd(v, me) { const t = this.t, x = v.pts[v.me] || 0; return `${this.big(me, x ? 'happy' : 'sad')}<h2>${x ? t.scored : t.unlucky}</h2><p class="huge">${num(x, 0, 300, '+')}</p><p>${t.sum(this.n(v.spy), placeName(v, v.place))}</p>${this.menu(v, t.newRound, 'spy')}`; }
  }
  G.Tv = Tv; G.Phone = Phone;
})(window);
