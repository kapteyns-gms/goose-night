/* Draws a view from the engine: Tv for the big screen, Phone for the controllers. */
(function (G) {
  const A = G.Art, esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const has = (a, x) => (a || []).indexOf(x) >= 0;
  const btn = (a, label, cls, extra) => `<button type="button" class="${cls || ''}" data-a='${esc(JSON.stringify(a))}' ${extra || ''}>${label}</button>`;
  const placeName = (v, id) => (G.DATA[v.lang].places.find(p => p.id === id) || {}).name;
  const SHAPES = ['M10 4 18 18H2Z', 'M10 1 19 10 10 19 1 10Z', 'M10 2A8 8 0 1 0 10.010 2Z', 'M3 3H17V17H3Z'];
  const shape = i => `<svg class="shape" viewBox="0 0 20 20" aria-hidden="true"><path d="${SHAPES[i]}" fill="currentColor"/></svg>`;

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
      this.fresh(fresh, old); this.paint(fresh);
    }
    fresh() {}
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
      if (!this.v || !this.end) return;
      const left = Math.max(0, this.end - performance.now()), s = Math.ceil(left / 1000);
      const bar = this.root.querySelector('[data-bar]'), t = this.root.querySelector('[data-clock]');
      if (bar) bar.style.transform = `scaleX(${left / this.v.total})`;
      if (t) { const x = s > 59 ? Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') : String(s); if (t.textContent !== x) { t.textContent = x; if (s && s <= 5 && this.count) this.count(); } t.classList.toggle('hurry', s <= 5); }
    }
  }

  const MUSIC = { lobby: 'lobby', 'q-intro': 'lobby', 'q-power': 'evil', 'q-ask': 'think', 'spy-brief': 'sneaky', 'spy-talk': 'sneaky' };
  const STING = { 'q-power': 'power', 'q-ask': 'question', 'q-end': 'win', 'spy-stop': 'stop', 'spy-drum': 'drum', 'spy-end': 'win', 'spy-miss': 'miss', 'spy-brief': 'power', 'spy-talk': 'turn' };

  class Tv extends Screen {
    constructor(root, act, opt) {
      root.innerHTML = '<div class="bg"></div><div class="fg"></div><div class="fx"></div>';
      super(root, act, root.children[1]); this.opt = opt || {}; root.classList.add('tv'); A.preload(true);
      const fit = () => { const w = root.clientWidth, h = root.clientHeight; root.style.setProperty('--u', Math.min(w / 100, h / 56.25) + 'px'); };
      if (G.ResizeObserver) { this.ro = new ResizeObserver(fit); this.ro.observe(root); } addEventListener('resize', fit); fit();
    }
    local(m) { if (m.a === 'sound') { Sound.set(!Sound.on); if (Sound.on) this.tunes(); this.paint(); return true; } }
    count() { Sound.play('tick'); }
    tunes() { Sound.music(MUSIC[this.v.phase] || null); }
    fresh(f, old) {
      const v = this.v, fam = v.phase === 'lobby' ? 'lobby' : /^spy/.test(v.phase) ? 'spy' : 'quiz';
      if (this.fam !== fam) { this.fam = fam; this.root.children[0].innerHTML = A.backdrop(fam); }
      if (f) {
        this.root.children[2].innerHTML = /-end$/.test(v.phase) ? this.confetti() : '';
        this.talk(v.line); this.tunes();
        const good = v.phase === 'q-show' && Object.keys(v.gain).some(k => v.gain[k]);
        Sound.play(v.phase === 'q-show' ? (good ? 'right' : 'wrong') : STING[v.phase]);
        if (v.line) { clearTimeout(this.st); const say = v.line + (v.phase === 'q-ask' ? ' ' + v.q : ''); this.st = setTimeout(() => this.v.key === v.key && Sound.speak(say, v.lang), /show|end|stop|power|brief/.test(v.phase) ? 1100 : 350); }
      } else if (old) {
        const n = x => (x.done || x.ready || []).length;
        if (v.players.length > old.players.length) Sound.play('join'); else if (n(v) > n(old)) Sound.play('lock'); else if (v.said && v.said !== old.said) Sound.play('pop');
      }
    }
    confetti() { return Array.from({ length: 60 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${A.COLORS[i % 8]};animation-delay:${(Math.random() * 1.8).toFixed(2)}s;animation-duration:${(2.6 + Math.random() * 2).toFixed(2)}s"></i>`).join(''); }
    talk(line) {
      clearTimeout(this.tt); this.root.classList.toggle('talking', !!line);
      this.tt = setTimeout(() => this.root.classList.remove('talking'), 600 + (line || '').length * 60);
    }
    p(id) { return this.v.players.find(p => p.id === id) || { name: '?', av: 0 }; }
    strip(fn) { return `<div class="strip">${this.v.players.map(p => { const x = fn(p) || {}; return `<div class="who ${x.cls || ''} ${p.on ? '' : 'off'}">${A.avatar(p.av, '', x.mood)}<div class="tag"><b>${esc(p.name)}</b>${x.note === undefined ? '' : `<span>${x.note}</span>`}</div></div>`; }).join('')}</div>`; }
    says(kind) { return `<div class="host">${A.goose(kind)}</div><p class="bubble">${esc(this.v.line)}</p>`; }
    draw(v) {
      const t = this.t, boss = v.phase === 'lobby' ? '' : btn({ a: 'home' }, t.back);
      const corner = `<div class="corner">${boss || btn({ a: 'lang', lang: v.lang === 'pl' ? 'en' : 'pl' }, t.other)}${btn({ a: 'sound' }, Sound.on ? t.soundOn : t.soundOff)}</div>`;
      const fam = v.phase === 'lobby' ? 'lobby' : /^spy/.test(v.phase) ? 'spy' : 'quiz';
      return `<div class="scene-${fam} ph-${v.phase}"><div class="frame">${this[v.phase.replace(/-(.)/, (m, c) => c.toUpperCase())](v)}${corner}</div></div>`;
    }
    lobby(v) {
      const t = this.t, n = v.players.filter(p => p.on).length;
      return `<h1>${t.title2.join('<br>')}</h1><div class="host">${A.goose()}</div>
        <section class="join">${this.opt.qr ? `<div class="qr">${this.opt.qr}</div><div><p>${t.scan}</p><p class="url">${esc(this.opt.url)}</p><p>${t.andType}</p><strong>${esc(v.code)}</strong></div>` : `<div><p>${t.pvJoin}</p><p>${t.pvJoin2}</p></div>`}</section>
        <div class="games">${btn({ a: 'start', game: 'quiz' }, `<b>${t.quiz}</b><span>${t.quizSub}</span>`, 'g-quiz', n ? '' : 'disabled')}${btn({ a: 'start', game: 'spy' }, `<b>${t.spy}</b><span>${n < 3 ? t.spyNeed : t.spySub}</span>`, 'g-spy', n < 3 ? 'disabled' : '')}</div>
        ${n ? this.strip(p => ({ note: p.id === v.cap ? t.captain : p.bot ? t.robot : undefined, mood: 'happy' })) : `<div class="strip"><p class="empty">${t.waiting}</p></div>`}
        <div class="bots">${btn({ a: 'robot' }, t.addBot, '', n > 7 ? 'disabled' : '')}${v.players.some(p => p.bot) && !this.opt.preview ? btn({ a: 'unrobot' }, t.delBot) : ''}</div>`;
    }
    // Quiz
    qIntro(v) { return `<h2 class="big">${this.t.quiz}</h2>${this.says()}${this.strip(() => ({}))}`; }
    qPower(v) { return `<h2 class="big">${this.t.power}</h2><p class="lead">${this.t.powerLead}</p><span class="clock" data-clock></span>${this.says()}${this.strip(p => ({ cls: has(v.done, p.id) ? 'ok' : '', note: has(v.done, p.id) ? this.t.plotting : this.t.choosing }))}`; }
    board(v, show) {
      return `<div class="board"><p class="count">${this.t.count(v.round, v.rounds)}</p><h2>${esc(v.q)}</h2>${show ? '' : '<i class="bar"><i data-bar></i></i>'}<ol>${v.opts.map((o, i) => {
        const by = show ? v.players.filter(p => v.answers[p.id] === i).map(p => A.avatar(p.av)).join('') : '';
        return `<li class="o${i} ${show ? (i === v.right ? 'right' : 'wrong') : ''}">${shape(i)}<span>${esc(o)}</span><em>${by}</em></li>`; }).join('')}</ol></div>`;
    }
    qAsk(v) { return `${this.board(v)}<span class="clock" data-clock></span>${this.says()}${this.strip(p => { const h = (v.hit[p.id] || [])[0]; return { cls: has(v.done, p.id) ? 'ok' : '', note: has(v.done, p.id) ? this.t.locked : h ? this.t[h.kind === 'ice' ? 'iced' : 'slimed'](esc(this.p(h.by).name)) : this.t.thinking }; })}`; }
    qShow(v) { return `${this.board(v, true)}${this.says()}${this.strip(p => ({ cls: v.gain[p.id] ? 'ok' : '', mood: v.gain[p.id] ? 'happy' : 'sad', note: `${p.q}${v.gain[p.id] ? ` <u>+${v.gain[p.id]}</u>` : ''}` }))}`; }
    qEnd(v) {
      const r = v.players.slice().sort((a, b) => b.q - a.q), max = Math.max(1, r[0] ? r[0].q : 1);
      const top = r.filter(p => p.q === max);
      return `<h2 class="big ${top.length > 1 ? 'tie' : ''}">${!top.length ? this.t.nobody : top.length > 1 ? this.t.tie : this.t.wins(esc(top[0].name))}</h2>${this.says('win')}<div class="podium">${r.slice(0, 8).map((p, i) => `<div style="--h:${Math.round(p.q / max * 100)};--c:${A.COLORS[p.av]}">${A.avatar(p.av, '', i && p.q < max ? '' : 'happy')}<b>${esc(p.name)}</b><i>${p.q}</i></div>`).join('')}</div><div class="again">${btn({ a: 'start', game: 'quiz' }, this.t.again)}${btn({ a: 'home' }, this.t.otherGame)}</div>`;
    }
    // Spy
    wall(mark) { return `<ul class="wall">${G.DATA[this.v.lang].places.map(p => `<li class="${mark ? (mark === p.id ? 'mark' : 'dim') : ''}">${A.place(p.id)}<span>${p.name}</span></li>`).join('')}</ul>`; }
    spyStrip(v, fn) { return this.strip(p => !has(v.ids, p.id) ? { cls: 'off', note: this.t.nextRound } : fn ? fn(p) : { note: has(v.used, p.id) ? this.t.noGuess : undefined, cls: v.asked === p.id ? 'ok' : '' }); }
    spyBrief(v) { const t = this.t; return `<div class="talk"><h2>${t.briefH}</h2><ul class="rules">${t.rules.map(x => `<li>${x}</li>`).join('')}</ul></div>${this.wall()}${this.says('spy')}${this.spyStrip(v, p => ({ cls: has(v.ready, p.id) ? 'ok' : '', note: has(v.ready, p.id) ? t.ready : t.peeking }))}`; }
    spyTalk(v) { const p = this.p(v.asked); return `<div class="talk"><div class="hot">${A.avatar(p.av)}</div><p class="name">${this.t.aloud(esc(p.name))}</p><h2>${esc(v.q)}</h2>${v.said ? `<p class="said">${v.lang === 'pl' ? '„' : '“'}${esc(v.said)}”</p>` : ''}</div>${this.wall()}<span class="clock" data-clock></span>${this.spyStrip(v)}`; }
    spyStop(v) { const p = this.p(v.by); return `<div class="talk alarm"><h2 class="stop">${this.t.stop}</h2><div class="hot">${A.avatar(p.av)}</div><p class="name">${this.t.about(esc(p.name))}</p></div>${this.wall()}<span class="clock" data-clock></span>${this.spyStrip(v)}`; }
    spyDrum(v) { const t = this.t, p = esc(this.p(v.by).name); return `<div class="talk drum">${v.who ? `<p class="name">${t.says(p)}</p><div class="hot">${A.avatar(this.p(v.who).av, '', 'sad')}</div><h2>${t.isSpy(esc(this.p(v.who).name))}</h2>` : `<p class="name">${t.iAmSpy(p)}</p><div class="card">${A.place(v.place)}</div><h2>${t.thisIs(placeName(v, v.place))}</h2>`}</div>${this.wall()}${this.spyStrip(v)}`; }
    spyMiss(v) { return `<div class="talk"><div class="hot">${A.avatar(this.p(v.who).av, '', 'happy')}</div><h2>${this.t.innocent(esc(this.p(v.who).name))}</h2><p class="name">${this.t.missed(esc(this.p(v.by).name))}</p></div>${this.wall()}${this.spyStrip(v)}`; }
    spyEnd(v) {
      const t = this.t, s = this.p(v.spy), won = v.why === 'placeRight' || v.why === 'escaped';
      return `<div class="talk end"><h2>${t.end[v.why]}</h2><div class="pair"><figure>${A.avatar(s.av, '', won ? 'happy' : 'sad')}<figcaption>${t.wasSpy(esc(s.name))}</figcaption></figure><figure class="print">${A.place(v.place)}<figcaption>${t.wasPlace(placeName(v, v.place))}</figcaption></figure></div></div>${this.says('spy')}${this.spyStrip(v, p => ({ cls: (p.id === v.spy) === won ? 'ok' : '', mood: (p.id === v.spy) === won ? 'happy' : 'sad', note: `${p.spy} <u>+${v.pts[p.id] || 0}</u>` }))}<div class="again">${btn({ a: 'start', game: 'spy' }, t.newRound)}${btn({ a: 'home' }, t.otherGame)}</div>`;
    }
  }

  class Phone extends Screen {
    constructor(root, act) {
      super(root, act); root.classList.add('phone'); A.preload();
      const peek = on => { this.peek = on; const c = root.querySelector('.secret'); if (c) c.classList.toggle('open', on); };
      root.addEventListener('pointerdown', e => { if (e.target.closest('.secret')) peek(true); });
      ['pointerup', 'pointercancel'].forEach(t => addEventListener(t, () => this.peek && peek(false)));
      root.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && e.target.closest('.secret')) { e.preventDefault(); peek(true); } });
      root.addEventListener('keyup', () => this.peek && peek(false));
      root.addEventListener('contextmenu', e => { if (e.target.closest('.secret')) e.preventDefault(); });
    }
    touch(m) { if (!this.quiet && m.a !== 'crack' && m.a !== 'wipe') Sound.play('tap'); }
    fresh(f, old) {
      if (!f) return; const v = this.v; this.sub = null; this.victim = null; const h = v.phase === 'q-ask' ? v.hit : [];
      this.ice = h.filter(x => x.kind === 'ice').length ? 6 : 0; this.slime = h.some(x => x.kind === 'slime') ? [1, 1, 1, 1] : [0, 0, 0, 0];
      const mine = v.phase === 'spy-talk' && v.asked === v.me && (!old || old.phase !== 'spy-stop');
      if (mine && !this.quiet) Sound.play('turn');
      if (navigator.vibrate && (v.phase === 'spy-stop' || mine)) try { navigator.vibrate(80); } catch (e) { /* no */ }
    }
    local(m) {
      if (m.a === 'crack') { this.ice--; Sound.play('crack'); } else if (m.a === 'wipe') { this.slime[m.i] = 0; Sound.play('wipe'); } else if (m.a === 'sub') this.sub = m.to; else if (m.a === 'victim') this.victim = m.who; else return false;
      this.paint(); return true;
    }
    draw(v) {
      const t = this.t, me = v.players.find(p => p.id === v.me); if (!me) return `<div class="pad is-lobby"><h2>${t.gone}</h2></div>`;
      const spy = /^spy/.test(v.phase);
      const body = spy && !v.playing ? `<h2>${t.wait1}</h2><p>${t.wait2}</p>` : this[v.phase.replace(/-(.)/, (m, c) => c.toUpperCase())](v, me);
      return `<div class="pad ${v.phase === 'lobby' ? 'is-lobby' : spy ? 'is-spy' : 'is-quiz'}"><header>${A.avatar(me.av)}<b>${esc(me.name)}</b><span>${v.phase === 'lobby' ? '' : t.pts(spy ? me.spy : me.q)}</span></header><main>${body}</main></div>`;
    }
    p(id) { return this.v.players.find(p => p.id === id) || { name: '?', av: 0 }; }
    n(id) { return esc(this.p(id).name); }
    boss(v) { return v.me === v.cap; }
    menu(v, label, game) { return this.boss(v) ? `<div class="stack">${btn({ a: 'start', game }, label, 'main')}${btn({ a: 'home' }, this.t.otherGame)}</div>` : `<p>${this.t.bossPicks(this.n(v.cap))}</p>`; }
    big(me, mood) { return `<div class="me">${A.avatar(me.av, '', mood)}</div>`; }
    lobby(v, me) {
      const t = this.t, n = v.players.filter(p => p.on).length;
      return this.big(me, 'happy') + (this.boss(v) ? `<h2>${t.youCap}</h2><p>${t.capHint}</p><div class="stack">${btn({ a: 'start', game: 'quiz' }, t.quiz, 'main redb')}${btn({ a: 'start', game: 'spy' }, n < 3 ? `${t.spy}<small>${t.spyNeed}</small>` : t.spy, 'main spyb', n < 3 ? 'disabled' : '')}</div><div class="pairb">${btn({ a: 'robot' }, t.addBot, '', n > 7 ? 'disabled' : '')}${btn({ a: 'lang', lang: v.lang === 'pl' ? 'en' : 'pl' }, t.other)}</div>` : `<h2>${t.in}</h2><p>${t.inHint(this.n(v.cap))}</p>`);
    }
    qIntro(v) { const t = this.t; return `<div class="me">${A.goose()}</div><h2>${t.eyes}</h2><p>${t.eyesHint}</p>${this.boss(v) ? btn({ a: 'skip' }, t.skip) : ''}`; }
    qPower(v, me) {
      const t = this.t;
      if (has(v.done, v.me)) return `${this.big(me, 'happy')}<h2>${t.planned}</h2><p>${t.act}</p>`;
      const others = v.players.filter(p => p.id !== v.me && p.on);
      if (!this.victim) return `<h2>${t.who}</h2>${this.faces(others, 'victim')}`;
      return `<h2>${t.what(this.n(this.victim))}</h2><div class="stack">${btn({ a: 'power', who: this.victim, kind: 'ice' }, `<b>${t.freeze}</b><span>${t.freezeSub}</span>`, 'ice')}${btn({ a: 'power', who: this.victim, kind: 'slime' }, `<b>${t.slime}</b><span>${t.slimeSub}</span>`, 'slime')}</div>${btn({ a: 'victim', who: null }, t.someone)}`;
    }
    faces(list, a) { return `<div class="grid">${list.map(p => btn({ a, who: p.id }, A.avatar(p.av) + esc(p.name), 'face')).join('')}</div>`; }
    qAsk(v) {
      const t = this.t, by = k => v.hit.filter(h => h.kind === k).map(h => this.n(h.by)).join(t.and);
      if (v.mine !== undefined) return `<h2>${t.lockedH}</h2><div class="opt o${v.mine} solo">${shape(v.mine)}<span>${esc(v.opts[v.mine])}</span></div><p>${t.noBack}</p>`;
      if (this.ice > 0) return btn({ a: 'crack' }, `<b>${t.frozen}</b><span>${t.from(by('ice'))}</span><span>${t.taps(this.ice)}</span><svg viewBox="0 0 100 60" aria-hidden="true"><path d="${['M50 0 42 22 60 34 48 60', 'M42 22 10 14', 'M60 34 96 26', 'M48 42 16 56', 'M42 22 60 10 90 4'].slice(0, 6 - this.ice).join('')}" fill="none" stroke="#fff" stroke-width="2"/></svg>`, 'iceblock');
      return `<h3>${esc(v.q)}</h3>${this.slime.some(x => x) ? `<p>${t.slimeBy(by('slime'))}</p>` : ''}<div class="opts">${v.opts.map((o, i) => this.slime[i] ? btn({ a: 'wipe', i }, t.wipe, 'opt goo') : btn({ a: 'answer', i }, shape(i) + `<span>${esc(o)}</span>`, 'opt o' + i)).join('')}</div>`;
    }
    qShow(v, me) {
      const t = this.t, g = v.gain[v.me], a = v.answers[v.me];
      return `${this.big(me, g ? 'happy' : 'sad')}<h2>${g ? t.right : a === undefined ? t.late : t.wrong}</h2><p class="huge">${g ? '+' + g : '0'}</p>${g ? '' : `<p>${t.was(esc(v.opts[v.right]))}</p>`}${this.boss(v) ? btn({ a: 'skip' }, t.next) : ''}`;
    }
    qEnd(v, me) { const t = this.t, r = v.players.filter(p => p.q > me.q).length + 1; return `${this.big(me, r === 1 ? 'happy' : 'sad')}<h2>${r === 1 ? t.youWon : t.place(r)}</h2><p>${r === 1 ? t.furious : t.delighted}</p>${this.menu(v, t.again, 'quiz')}`; }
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
      return `<h2>${t.where}</h2><div class="grid">${G.DATA[v.lang].places.map(p => btn({ a: 'place', place: p.id }, A.place(p.id) + p.name, 'face')).join('')}</div><div class="stack">${used ? '' : btn({ a: 'sub', to: 'accuse' }, t.bluff)}${back}</div>`;
    }
    spyDrum() { return `<h2>${this.t.drum}</h2><p>${this.t.eyes}.</p>`; }
    spyMiss(v) { return `<h2>${v.who === v.me ? this.t.cleared : this.t.innocent(this.n(v.who))}</h2><p>${this.t.goesOn}</p>`; }
    spyEnd(v, me) { const t = this.t, x = v.pts[v.me] || 0; return `${this.big(me, x ? 'happy' : 'sad')}<h2>${x ? t.scored : t.unlucky}</h2><p class="huge">+${x}</p><p>${t.sum(this.n(v.spy), placeName(v, v.place))}</p>${this.menu(v, t.newRound, 'spy')}`; }
  }
  G.Tv = Tv; G.Phone = Phone;
})(window);
