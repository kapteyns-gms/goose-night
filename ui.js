/* Draws a view from the engine: Tv for the big screen, Phone for the controllers. */
(function (G) {
  const A = G.Art, esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const has = (a, x) => (a || []).indexOf(x) >= 0;
  const btn = (a, label, cls, extra) => `<button type="button" class="${cls || ''}" data-a='${esc(JSON.stringify(a))}' ${extra || ''}>${label}</button>`;
  const placeName = id => (G.DATA.places.find(p => p.id === id) || {}).name;
  const SHAPES = ['M10 4 18 18H2Z', 'M10 1 19 10 10 19 1 10Z', 'M10 2A8 8 0 1 0 10.010 2Z', 'M3 3H17V17H3Z'];
  const shape = i => `<svg class="shape" viewBox="0 0 20 20" aria-hidden="true"><path d="${SHAPES[i]}" fill="currentColor"/></svg>`;

  class Screen {
    constructor(root, act) {
      this.root = root; this.act = act; this.v = null; this.html = '';
      root.addEventListener('click', e => {
        const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
        const m = JSON.parse(b.dataset.a); if (this.local && this.local(m)) return; this.act(m);
      });
      this.clock = setInterval(() => this.tick(), 200);
    }
    render(v) {
      const fresh = !this.v || this.v.key !== v.key; this.v = v; this.end = v.total ? performance.now() + v.left : 0;
      this.fresh(fresh); this.paint(fresh);
    }
    fresh() {}
    paint(fresh) {
      const html = this.draw(this.v);
      if (html !== this.html) {
        const f = document.activeElement, id = f && this.root.contains(f) && f.dataset.a;
        this.root.innerHTML = this.html = html;
        this.root.firstElementChild && this.root.firstElementChild.classList.toggle('enter', !!fresh);
        if (id) { const n = [...this.root.querySelectorAll('[data-a]')].find(b => b.dataset.a === id); if (n) n.focus({ preventScroll: true }); }
      }
      this.tick();
    }
    tick() {
      if (!this.v || !this.end) return;
      const left = Math.max(0, this.end - performance.now()), s = Math.ceil(left / 1000);
      const bar = this.root.querySelector('[data-bar]'), t = this.root.querySelector('[data-clock]');
      if (bar) bar.style.transform = `scaleX(${left / this.v.total})`;
      if (t) { const x = s > 59 ? Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') : String(s); if (t.textContent !== x) t.textContent = x; t.classList.toggle('hurry', s <= 5); }
    }
  }

  class Tv extends Screen {
    constructor(root, act, opt) {
      super(root, act); this.opt = opt || {}; this.sound = !!this.opt.sound; root.classList.add('tv');
      const fit = () => { const w = root.clientWidth, h = root.clientHeight; root.style.setProperty('--u', Math.min(w / 100, h / 56.25) + 'px'); };
      if (G.ResizeObserver) { this.ro = new ResizeObserver(fit); this.ro.observe(root); } addEventListener('resize', fit); fit();
    }
    local(m) { if (m.a === 'sound') { this.sound = !this.sound; if (!this.sound && G.speechSynthesis) speechSynthesis.cancel(); else this.speak(this.v.line); this.paint(); return true; } }
    fresh(f) {
      const v = this.v; if (!f) return;
      this.talk(v.line);
      if (this.sound) { this.speak(v.line + (v.phase === 'q-ask' ? ' ' + v.q : '')); this.jingle(v.phase); }
    }
    talk(line) {
      clearTimeout(this.tt); this.root.classList.toggle('talking', !!line);
      this.tt = setTimeout(() => this.root.classList.remove('talking'), 600 + (line || '').length * 55);
    }
    speak(t) {
      if (!this.sound || !G.speechSynthesis || !t) return;
      try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'en-GB'; u.pitch = 1.5; u.rate = 1.05; speechSynthesis.speak(u); } catch (e) { /* captions remain */ }
    }
    jingle(ph) {
      const tunes = { 'q-ask': [440, 554, 659], 'q-show': [659, 523], 'q-end': [523, 659, 784, 1047], 'q-power': [330, 311, 294], 'spy-stop': [880, 440, 880, 440], 'spy-drum': [110, 110, 110, 110, 110, 110], 'spy-end': [392, 523, 659], 'spy-miss': [220, 165] }[ph]; if (!tunes) return;
      try {
        const c = this.ac = this.ac || new (G.AudioContext || G.webkitAudioContext)();
        tunes.forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + i * .13; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .25); o.connect(g).connect(c.destination); o.start(t); o.stop(t + .26); });
      } catch (e) { /* silent */ }
    }
    p(id) { return this.v.players.find(p => p.id === id) || { name: 'Somebody', av: 0 }; }
    strip(fn) { return `<div class="strip">${this.v.players.map(p => { const x = fn(p) || {}; return `<div class="who ${x.cls || ''} ${p.on ? '' : 'off'}">${A.avatar(p.av)}<b>${esc(p.name)}</b><span>${x.note === undefined ? '&nbsp;' : x.note}</span></div>`; }).join('')}</div>`; }
    says(kind) { return `<div class="host">${A.goose(kind)}</div><p class="bubble">${esc(this.v.line)}</p>`; }
    draw(v) {
      const boss = v.phase === 'lobby' ? '' : btn({ a: 'home' }, 'Back to lobby');
      const corner = `<div class="corner">${boss}${btn({ a: 'sound' }, this.sound ? 'Sound on' : 'Sound off')}</div>`;
      const fam = v.phase === 'lobby' ? 'lobby' : /^spy/.test(v.phase) ? 'spy' : 'quiz';
      return `<div class="scene-${fam} ph-${v.phase}"><div class="frame">${this[v.phase.replace(/-(.)/, (m, c) => c.toUpperCase())](v)}${corner}</div></div>`;
    }
    lobby(v) {
      const seats = v.players.map(p => `<div class="who ${p.on ? '' : 'off'}">${A.avatar(p.av)}<b>${esc(p.name)}</b><span>${p.id === v.cap ? 'captain' : p.bot ? 'robot' : '&nbsp;'}</span></div>`).join('');
      const n = v.players.filter(p => p.on).length;
      return `<h1>Goose<br>Night</h1><div class="host">${A.goose()}</div>
        <section class="join">${this.opt.qr ? `<div class="qr">${this.opt.qr}</div><div><p>Scan with your phone, or open</p><p class="url">${esc(this.opt.url)}</p><p>and type</p><strong>${esc(v.code)}</strong></div>` : `<div><p>In your living room, a QR code sits here. Family members scan it and their phone becomes a controller.</p><p>Here you play with three robots.</p></div>`}</section>
        <div class="games">${btn({ a: 'start', game: 'quiz' }, `<b>Honk Quiz</b><span>Six questions, one rude goose</span>`, 'g-quiz', n ? '' : 'disabled')}${btn({ a: 'start', game: 'spy' }, `<b>Spy</b><span>${n < 3 ? 'Needs three players' : 'One of you is lying'}</span>`, 'g-spy', n < 3 ? 'disabled' : '')}</div>
        <div class="strip">${seats || '<p class="empty">Waiting for the first player</p>'}</div>
        <div class="bots">${btn({ a: 'robot' }, 'Add a robot', '', n > 7 ? 'disabled' : '')}${v.players.some(p => p.bot) && !this.opt.preview ? btn({ a: 'unrobot' }, 'Remove a robot') : ''}</div>`;
    }
    // Quiz
    qIntro(v) { return `<h2 class="big">Honk Quiz</h2>${this.says()}${this.strip(() => ({}))}`; }
    qPower(v) { return `<h2 class="big">Power play!</h2><p class="lead">Pick a victim on your phone. Freeze them, or slime them.</p><span class="clock" data-clock></span>${this.says()}${this.strip(p => ({ cls: has(v.done, p.id) ? 'ok' : '', note: has(v.done, p.id) ? 'plotting' : 'choosing' }))}`; }
    board(v, show) {
      return `<div class="board"><p class="count">Question ${v.round} of ${v.rounds}</p><h2>${esc(v.q)}</h2>${show ? '' : '<i class="bar"><i data-bar></i></i>'}<ol>${v.opts.map((o, i) => {
        const by = show ? v.players.filter(p => v.answers[p.id] === i).map(p => A.avatar(p.av)).join('') : '';
        return `<li class="o${i} ${show ? (i === v.right ? 'right' : 'wrong') : ''}">${shape(i)}<span>${esc(o)}</span><em>${by}</em></li>`; }).join('')}</ol></div>`;
    }
    qAsk(v) { return `${this.board(v)}<span class="clock" data-clock></span>${this.says()}${this.strip(p => { const h = (v.hit[p.id] || [])[0]; return { cls: has(v.done, p.id) ? 'ok' : '', note: has(v.done, p.id) ? 'locked in' : h ? (h.kind === 'ice' ? 'frozen by ' : 'slimed by ') + esc(this.p(h.by).name) : 'thinking' }; })}`; }
    qShow(v) { return `${this.board(v, true)}${this.says()}${this.strip(p => ({ cls: v.gain[p.id] ? 'ok' : '', note: `${p.q}${v.gain[p.id] ? ` <u>+${v.gain[p.id]}</u>` : ''}` }))}`; }
    qEnd(v) {
      const r = v.players.slice().sort((a, b) => b.q - a.q), max = Math.max(1, r[0] ? r[0].q : 1);
      const top = r.filter(p => p.q === max);
      return `<h2 class="big ${top.length > 1 ? 'tie' : ''}">${!top.length ? 'Nobody wins!' : top.length > 1 ? 'It is a tie!' : esc(top[0].name) + ' wins!'}</h2>${this.says()}<div class="podium">${r.slice(0, 8).map((p, i) => `<div style="--h:${Math.round(p.q / max * 100)};--c:${A.COLORS[p.av]}">${A.avatar(p.av)}<b>${esc(p.name)}</b><i>${p.q}</i></div>`).join('')}</div><div class="again">${btn({ a: 'start', game: 'quiz' }, 'Play again')}${btn({ a: 'home' }, 'Pick another game')}</div>`;
    }
    // Spy
    wall(mark) { return `<ul class="wall">${G.DATA.places.map(p => `<li class="${mark ? (mark === p.id ? 'mark' : 'dim') : ''}">${A.place(p.id)}<span>${p.name}</span></li>`).join('')}</ul>`; }
    spyStrip(v, fn) { return this.strip(p => !has(v.ids, p.id) ? { cls: 'off', note: 'next round' } : fn ? fn(p) : { note: has(v.used, p.id) ? 'no guesses left' : undefined, cls: v.asked === p.id ? 'ok' : '' }); }
    spyBrief(v) { return `<div class="talk"><h2>One of you is the spy</h2><ul class="rules"><li>Everyone else shares one secret place from the wall.</li><li>Take turns answering a question out loud. Be vague, but not too vague.</li><li>Think you know the spy? Press Stop. You get one accusation.</li><li>Spy: press Stop when you know the place.</li></ul></div>${this.wall()}${this.says('spy')}${this.spyStrip(v, p => ({ cls: has(v.ready, p.id) ? 'ok' : '', note: has(v.ready, p.id) ? 'ready' : 'peeking' }))}`; }
    spyTalk(v) { const p = this.p(v.asked); return `<div class="lamp"></div><div class="talk"><div class="hot">${A.avatar(p.av)}</div><p class="name">${esc(p.name)}, answer out loud</p><h2>${esc(v.q)}</h2>${v.said ? `<p class="said">“${esc(v.said)}”</p>` : ''}</div>${this.wall()}<span class="clock" data-clock></span>${this.spyStrip(v)}`; }
    spyStop(v) { const p = this.p(v.by); return `<div class="talk alarm"><h2 class="stop">Stop!</h2><div class="hot">${A.avatar(p.av)}</div><p class="name">${esc(p.name)} is about to make a guess</p></div>${this.wall()}<span class="clock" data-clock></span>${this.spyStrip(v)}`; }
    spyDrum(v) { const p = this.p(v.by); return `<div class="talk drum"><p class="name">${esc(p.name)} says</p>${v.who ? `<div class="hot">${A.avatar(this.p(v.who).av)}</div><h2>${esc(this.p(v.who).name)} is the spy</h2>` : `<div class="card">${A.place(v.place)}</div><h2>I am the spy, and this is the ${placeName(v.place).toLowerCase()}</h2>`}</div>${this.wall()}${this.spyStrip(v)}`; }
    spyMiss(v) { return `<div class="talk"><div class="hot">${A.avatar(this.p(v.who).av)}</div><h2>${esc(this.p(v.who).name)} is innocent</h2><p class="name">${esc(this.p(v.by).name)} has no accusations left. The spy is still here.</p></div>${this.wall()}${this.spyStrip(v)}`; }
    spyEnd(v) {
      const s = this.p(v.spy), won = v.why === 'placeRight' || v.why === 'escaped';
      const t = { caught: `${this.p(v.by).name} caught the spy!`, escaped: 'The spy got away!', placeRight: 'The spy found the place!', placeWrong: 'The spy guessed wrong!' }[v.why];
      return `<div class="talk end"><h2>${esc(t)}</h2><div class="pair"><figure>${A.avatar(s.av)}<figcaption>${esc(s.name)} was the spy</figcaption></figure><figure>${A.place(v.place)}<figcaption>${placeName(v.place)} was the place</figcaption></figure></div></div>${this.says('spy')}${this.spyStrip(v, p => ({ cls: (p.id === v.spy) === won ? 'ok' : '', note: `${p.spy} <u>+${v.pts[p.id] || 0}</u>` }))}<div class="again">${btn({ a: 'start', game: 'spy' }, 'New round')}${btn({ a: 'home' }, 'Pick another game')}</div>`;
    }
  }

  class Phone extends Screen {
    constructor(root, act) {
      super(root, act); root.classList.add('phone');
      const peek = on => { this.peek = on; const c = root.querySelector('.secret'); if (c) c.classList.toggle('open', on); };
      root.addEventListener('pointerdown', e => { if (e.target.closest('.secret')) peek(true); });
      ['pointerup', 'pointercancel'].forEach(t => addEventListener(t, () => this.peek && peek(false)));
      root.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && e.target.closest('.secret')) { e.preventDefault(); peek(true); } });
      root.addEventListener('keyup', () => this.peek && peek(false));
      root.addEventListener('contextmenu', e => { if (e.target.closest('.secret')) e.preventDefault(); });
    }
    fresh(f) {
      if (!f) return; this.sub = null; this.victim = null; const h = this.v.phase === 'q-ask' ? this.v.hit : [];
      this.ice = h.filter(x => x.kind === 'ice').length ? 6 : 0; this.slime = h.some(x => x.kind === 'slime') ? [1, 1, 1, 1] : [0, 0, 0, 0];
      if (navigator.vibrate && (this.v.phase === 'spy-stop' || this.v.asked === this.v.me)) try { navigator.vibrate(80); } catch (e) { /* no */ }
    }
    local(m) {
      if (m.a === 'crack') this.ice--; else if (m.a === 'wipe') this.slime[m.i] = 0; else if (m.a === 'sub') this.sub = m.to; else if (m.a === 'victim') this.victim = m.who; else return false;
      this.paint(); return true;
    }
    draw(v) {
      const me = v.players.find(p => p.id === v.me); if (!me) return '<div class="pad"><h2>You left the game</h2></div>';
      const spy = /^spy/.test(v.phase);
      const body = spy && !v.playing ? '<h2>Round in progress</h2><p>You are in from the next round.</p>' : this[v.phase.replace(/-(.)/, (m, c) => c.toUpperCase())](v, me);
      return `<div class="pad ${v.phase === 'lobby' ? '' : spy ? 'is-spy' : 'is-quiz'}"><header>${A.avatar(me.av)}<b>${esc(me.name)}</b><span>${spy ? me.spy + ' pts' : v.phase === 'lobby' ? '' : me.q + ' pts'}</span></header><main>${body}</main></div>`;
    }
    p(id) { return this.v.players.find(p => p.id === id) || { name: 'Somebody', av: 0 }; }
    boss(v) { return v.me === v.cap; }
    menu(v, label, game) { return this.boss(v) ? `<div class="stack">${btn({ a: 'start', game }, label, 'main')}${btn({ a: 'home' }, 'Pick another game')}</div>` : `<p>${esc(this.p(v.cap).name)} picks what happens next.</p>`; }
    lobby(v) {
      const n = v.players.filter(p => p.on).length;
      return this.boss(v) ? `<h2>You are the captain</h2><p>Pick a game when everybody is in.</p><div class="stack">${btn({ a: 'start', game: 'quiz' }, 'Honk Quiz', 'main')}${btn({ a: 'start', game: 'spy' }, n < 3 ? 'Spy (needs three players)' : 'Spy', 'main spyb', n < 3 ? 'disabled' : '')}${n < 8 ? btn({ a: 'robot' }, 'Add a robot player') : ''}</div>` : `<h2>You are in!</h2><p>Look at the TV. ${esc(this.p(v.cap).name)} starts the game.</p>`;
    }
    qIntro(v) { return `<h2>Eyes on the TV</h2><p>Monty is talking. He hates being ignored.</p>${this.boss(v) ? btn({ a: 'skip' }, 'Skip the speech') : ''}`; }
    qPower(v) {
      if (has(v.done, v.me)) return '<h2>Evil plan saved</h2><p>Now look innocent.</p>';
      const others = v.players.filter(p => p.id !== v.me && p.on);
      if (!this.victim) return `<h2>Who deserves it?</h2><div class="grid">${others.map(p => btn({ a: 'victim', who: p.id }, A.avatar(p.av) + esc(p.name), 'face')).join('')}</div>`;
      return `<h2>What happens to ${esc(this.p(this.victim).name)}?</h2><div class="stack">${btn({ a: 'power', who: this.victim, kind: 'ice' }, '<b>Freeze</b><span>They must smash the ice first</span>', 'ice')}${btn({ a: 'power', who: this.victim, kind: 'slime' }, '<b>Slime</b><span>They must wipe their answers clean</span>', 'slime')}</div>${btn({ a: 'victim', who: null }, 'Somebody else')}`;
    }
    qAsk(v) {
      const by = k => esc(v.hit.filter(h => h.kind === k).map(h => this.p(h.by).name).join(' and '));
      if (v.mine !== undefined) return `<h2>Locked in</h2><div class="opt o${v.mine} solo">${shape(v.mine)}<span>${esc(v.opts[v.mine])}</span></div><p>No take-backs.</p>`;
      if (this.ice > 0) return btn({ a: 'crack' }, `<b>Frozen by ${by('ice')}!</b><span>Tap ${this.ice} more ${this.ice === 1 ? 'time' : 'times'}</span><svg viewBox="0 0 100 60" aria-hidden="true"><path d="${['M50 0 42 22 60 34 48 60', 'M42 22 10 14', 'M60 34 96 26', 'M48 42 16 56', 'M42 22 60 10 90 4'].slice(0, 6 - this.ice).join('')}" fill="none" stroke="#fff" stroke-width="2"/></svg>`, 'iceblock');
      return `<h3>${esc(v.q)}</h3>${this.slime.some(x => x) ? `<p>Slimed by ${by('slime')}! Tap to wipe.</p>` : ''}<div class="opts">${v.opts.map((o, i) => this.slime[i] ? btn({ a: 'wipe', i }, 'Wipe', 'opt goo') : btn({ a: 'answer', i }, shape(i) + `<span>${esc(o)}</span>`, 'opt o' + i)).join('')}</div>`;
    }
    qShow(v) {
      const g = v.gain[v.me], a = v.answers[v.me];
      return `<h2>${g ? 'Correct!' : a === undefined ? 'Too slow!' : 'Nope!'}</h2><p class="huge">${g ? '+' + g : '0'}</p>${g ? '' : `<p>It was ${esc(v.opts[v.right])}.</p>`}${this.boss(v) ? btn({ a: 'skip' }, 'Next') : ''}`;
    }
    qEnd(v, me) { const r = v.players.filter(p => p.q > me.q).length + 1; return `<h2>${r === 1 ? 'You won!' : 'You came ' + ['', '', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'][r]}</h2><p>${r === 1 ? 'Monty is furious.' : 'Monty is delighted.'}</p>${this.menu(v, 'Play again', 'quiz')}`; }
    // The card looks the same for everybody until it is held down.
    card(v) {
      return `<div class="secret ${this.peek ? 'open' : ''}" tabindex="0" role="button" aria-label="Hold to peek at your secret"><div class="back"><b>Top secret</b><span>Hold to peek</span></div><div class="face">${v.isSpy ? A.spyIcon() + '<b>You are the spy</b><span>Find out where everyone is</span>' : A.place(v.secret) + `<b>${placeName(v.secret)}</b><span>You are not the spy</span>`}</div></div>`;
    }
    spyBrief(v) { return `${this.card(v)}${has(v.ready, v.me) ? '<p>Waiting for the others.</p>' : btn({ a: 'ready' }, 'I have seen it', 'main')}`; }
    spyTalk(v) {
      const mine = v.asked === v.me;
      return `${this.card(v)}${mine ? `<h3>Your turn: ${esc(v.q)}</h3>${btn({ a: 'next' }, 'I have answered', 'main')}` : `<p>Listen to ${esc(this.p(v.asked).name)}.</p>${this.boss(v) ? btn({ a: 'next' }, 'Next question') : ''}`}${btn({ a: 'stop' }, v.canStop ? 'Stop!' : 'No guesses left', 'stopb', v.canStop ? '' : 'disabled')}`;
    }
    spyStop(v) {
      if (v.by !== v.me) return `<h2>${esc(this.p(v.by).name)} pressed stop</h2><p>Act natural.</p>`;
      const used = has(v.used, v.me), back = btn({ a: 'cancel' }, 'Never mind');
      const accuse = `<h2>Who is the spy?</h2><div class="grid">${v.ids.filter(i => i !== v.me).map(i => this.p(i)).map(p => btn({ a: 'accuse', who: p.id }, A.avatar(p.av) + esc(p.name), 'face')).join('')}</div>`;
      if (!v.isSpy) return accuse + back;
      if (this.sub === 'accuse') return accuse + btn({ a: 'sub', to: null }, 'Back');
      return `<h2>Where is everyone?</h2><div class="grid">${G.DATA.places.map(p => btn({ a: 'place', place: p.id }, A.place(p.id) + p.name, 'face')).join('')}</div><div class="stack">${used ? '' : btn({ a: 'sub', to: 'accuse' }, 'Bluff: accuse somebody')}${back}</div>`;
    }
    spyDrum() { return '<h2>Drum roll</h2><p>Eyes on the TV.</p>'; }
    spyMiss(v) { return `<h2>${v.who === v.me ? 'You are cleared' : esc(this.p(v.who).name) + ' is innocent'}</h2><p>The round goes on.</p>`; }
    spyEnd(v) { return `<h2>${v.pts[v.me] ? 'You scored!' : 'Unlucky!'}</h2><p class="huge">+${v.pts[v.me] || 0}</p><p>${esc(this.p(v.spy).name)} was the spy, the place was the ${placeName(v.place).toLowerCase()}.</p>${this.menu(v, 'New round', 'spy')}`; }
  }
  G.Tv = Tv; G.Phone = Phone;
})(window);
