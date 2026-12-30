/* The rules of both games. No drawing and no networking here: the TV runs one Host,
   every phone sends it actions, and host.view(id) is all a phone may know. */
(function (G) {
  const MAX = 8, SPY_TIME = 360000, ASK_TIME = 20000, ROUNDS = 6;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };

  class Host {
    constructor(onChange, lang) { this.lang = lang === 'en' ? 'en' : 'pl'; this.onChange = onChange || (() => {}); this.players = []; this.n = 0; this.code = ''; this.deck = []; this.set('lobby', {}); }

    get data() { return G.DATA[this.lang]; }
    // Names the game itself gave follow the language.
    setLang(lang) {
      if (!G.DATA[lang] || lang === this.lang) return;
      const from = this.data; this.lang = lang; this.deck = [];
      ['family', 'robots'].forEach(k => this.players.forEach(p => { const i = p.made ? from[k].indexOf(p.name) : -1; if (i >= 0) p.name = this.data[k][i]; }));
      this.onChange();
    }

    // --- players
    join(key, name, bot) {
      let p = this.players.find(x => x.key === key);
      name = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 12) || (this.lang === 'pl' ? 'Gracz' : 'Player');
      if (!p) {
        if (this.players.length >= MAX) return null;
        const used = this.players.map(x => x.av);
        p = { key, id: 'p' + (++this.n), av: [0, 1, 2, 3, 4, 5, 6, 7].find(i => used.indexOf(i) < 0), bot: !!bot, made: !!bot, q: 0, spy: 0 };
        this.players.push(p);
      }
      let nm = name, k = 2;
      while (this.players.some(x => x !== p && x.name === nm)) nm = name.slice(0, 10) + ' ' + k++;
      p.name = nm; p.on = true; this.onChange(); return p;
    }
    leave(key) {
      const p = this.players.find(x => x.key === key); if (!p) return;
      p.on = false;
      this.settle(); this.onChange();
    }
    remove(id) { this.players = this.players.filter(p => p.id !== id); this.onChange(); }
    get(id) { return this.players.find(p => p.id === id); }
    live() { return this.players.filter(p => p.on); }
    captain() { const h = this.live(); return h.find(p => !p.bot) || h[0]; }
    name(id) { const p = this.get(id); return p ? p.name : this.lang === 'pl' ? 'Ktoś' : 'Somebody'; }

    // --- phases
    set(phase, data, ms, next) {
      clearTimeout(this.timer);
      this.s = Object.assign({ phase, key: (this.s ? this.s.key : 0) + 1, ends: ms ? Date.now() + ms : 0, total: ms || 0 }, data);
      if (ms) this.timer = setTimeout(next.bind(this), ms);
      this.onChange();
    }
    left() { return this.s.ends ? Math.max(0, this.s.ends - Date.now()) : 0; }
    say(kind, id) { return pick(this.data.host[kind]).replace('{n}', id ? this.name(id) : this.name((pick(this.live()) || {}).id)); }
    // Somebody left or answered: move on if nobody is left to wait for.
    settle() {
      const s = this.s, on = this.live(); if (!on.length) return;
      if (s.phase === 'spy-brief' && this.crew().every(p => s.ready.indexOf(p.id) >= 0)) return this.turn();
      if (s.phase === 'spy-talk' && !(this.get(s.asked) || {}).on) return this.nextTurn();
      if (s.phase === 'spy-stop' && !(this.get(s.by) || {}).on) return this.turn();
      if (s.phase === 'q-power' && on.every(p => s.picks[p.id])) return this.hurry(700, this.ask);
      if (s.phase === 'q-ask' && on.every(p => s.answers[p.id])) return this.hurry(700, this.show);
    }
    hurry(ms, next) { if (this.s.done) return; this.s.done = true; clearTimeout(this.timer); this.timer = setTimeout(next.bind(this), ms); }

    // --- every tap arrives here; who is a player id, or 'tv'
    act(who, m) {
      const s = this.s, boss = who === 'tv' || (this.captain() || {}).id === who, me = this.get(who);
      if (!m || (!me && who !== 'tv')) return;
      const inRound = this.r && this.r.ids.indexOf(who) >= 0;
      switch (m.a) {
        case 'start': if (boss && /^(lobby|spy-end|q-end)$/.test(s.phase)) m.game === 'spy' ? this.startSpy() : this.startQuiz(); return;
        case 'home': if (boss) { this.set('lobby', {}); } return;
        case 'lang': if (boss && s.phase === 'lobby') this.setLang(m.lang); return;
        case 'robot': if (boss && s.phase === 'lobby') { const u = this.players.map(p => p.name); this.join('bot' + Math.random(), this.data.robots.find(n => u.indexOf(n) < 0), true); } return;
        case 'unrobot': if (boss && s.phase === 'lobby') { const b = this.players.filter(p => p.bot).pop(); if (b) this.remove(b.id); } return;
        case 'skip': if (boss && s.phase === 'q-intro') this.nextQ(); else if (boss && s.phase === 'q-show') this.nextQ(); return;
        case 'ready': if (s.phase === 'spy-brief' && inRound && s.ready.indexOf(who) < 0) { s.ready.push(who); this.settle(); this.onChange(); } return;
        case 'next': if (s.phase === 'spy-talk' && (boss || who === s.asked)) this.nextTurn(); return;
        case 'say': if (s.phase === 'spy-talk' && who === s.asked && me.bot) { s.said = String(m.text).slice(0, 90); this.onChange(); } return;
        case 'stop': if (s.phase === 'spy-talk' && inRound && this.canStop(who)) { this.r.left = this.left(); this.set('spy-stop', { by: who, line: this.say('stop', who) }, 30000, this.turn); } return;
        case 'cancel': if (s.phase === 'spy-stop' && (who === s.by || who === 'tv')) this.turn(); return;
        case 'accuse':
          if (s.phase === 'spy-stop' && who === s.by && m.who !== who && this.r.ids.indexOf(m.who) >= 0 && this.r.used.indexOf(who) < 0) {
            this.r.used.push(who);
            this.set('spy-drum', { by: who, who: m.who, line: this.say('drum') }, 3200, () => this.verdict(who, m.who));
          } return;
        case 'place':
          if (s.phase === 'spy-stop' && who === s.by && who === this.r.spy && this.data.places.some(p => p.id === m.place))
            this.set('spy-drum', { by: who, place: m.place, line: this.say('drum') }, 3200, () => this.endSpy(m.place === this.r.place ? 'placeRight' : 'placeWrong', who));
          return;
        case 'power':
          if (s.phase === 'q-power' && me && !s.picks[who] && m.who !== who && this.get(m.who) && (m.kind === 'ice' || m.kind === 'slime')) { s.picks[who] = { who: m.who, kind: m.kind }; this.settle(); this.onChange(); } return;
        case 'answer':
          if (s.phase === 'q-ask' && me && !s.answers[who] && m.i >= 0 && m.i < 4) { s.answers[who] = { i: Math.floor(m.i), left: this.left() }; this.settle(); this.onChange(); } return;
      }
    }

    // --- Spy
    crew() { return this.live().filter(p => this.r.ids.indexOf(p.id) >= 0); }
    canStop(id) { return id === this.r.spy || this.r.used.indexOf(id) < 0; }
    startSpy() {
      this.players = this.players.filter(p => p.on);
      const ids = shuffle(this.players.map(p => p.id)); if (ids.length < 3) return;
      const last = this.r && this.r.place;
      this.r = { ids, spy: pick(ids), place: pick(this.data.places.filter(p => p.id !== last)).id, qs: shuffle(this.data.spyQuestions), i: 0, used: [], left: SPY_TIME };
      this.set('spy-brief', { ready: [], line: this.say('brief') }, 45000, this.turn);
    }
    turn() {
      const r = this.r;
      for (let k = 0; k < r.ids.length && !(this.get(r.ids[r.i % r.ids.length]) || {}).on; k++) r.i++;
      this.set('spy-talk', { asked: r.ids[r.i % r.ids.length], q: r.qs[r.i % r.qs.length], said: '', turn: r.i }, Math.max(1000, r.left), () => this.endSpy('escaped', r.spy));
    }
    nextTurn() { this.r.left = this.left(); this.r.i++; this.turn(); }
    verdict(by, who) {
      const r = this.r;
      if (who === r.spy) return this.endSpy('caught', by);
      const hope = this.crew().some(p => p.id !== r.spy && r.used.indexOf(p.id) < 0);
      this.set('spy-miss', { by, who, line: this.say('miss', who) }, 4500, () => hope ? this.turn() : this.endSpy('escaped', r.spy));
    }
    endSpy(why, by) {
      const r = this.r, pts = {};
      r.ids.forEach(id => { pts[id] = id === r.spy ? (why === 'placeRight' ? 3 : why === 'escaped' ? 2 : 0) : why === 'caught' ? (id === by ? 2 : 1) : why === 'placeWrong' ? 1 : 0; const p = this.get(id); if (p) p.spy += pts[id]; });
      this.set('spy-end', { why, by, pts, spy: r.spy, place: r.place, line: this.say(why, r.spy) });
    }

    // --- Quiz
    startQuiz() {
      this.players = this.players.filter(p => p.on); if (!this.players.length) return;
      this.players.forEach(p => { p.q = 0; });
      if (this.deck.length < ROUNDS) this.deck = shuffle(this.data.questions);
      this.quiz = { qs: this.deck.splice(0, ROUNDS), i: -1, hit: {} };
      this.set('q-intro', { line: this.say('intro') }, 9000, this.nextQ);
    }
    nextQ() {
      const z = this.quiz; z.i++; z.hit = {};
      if (z.i >= z.qs.length) { const w = this.rank(), tie = w[1] && w[0].q === w[1].q; return this.set('q-end', { line: this.say(tie ? 'tie' : 'end', w[0].id) }); }
      if ((z.i === 2 || z.i === 4) && this.live().length > 1) return this.set('q-power', { picks: {}, line: this.say('power') }, 20000, this.ask);
      this.ask();
    }
    ask() {
      const z = this.quiz, q = z.qs[z.i], picks = this.s.picks || {};
      Object.keys(picks).forEach(id => { const h = picks[id]; z.hit[h.who] = z.hit[h.who] || []; z.hit[h.who].push({ kind: h.kind, by: id }); });
      const opts = shuffle([0, 1, 2, 3]);
      this.set('q-ask', { answers: {}, q: q.q, opts: opts.map(i => q.a[i]), right: opts.indexOf(0), line: this.say('ask') }, ASK_TIME, this.show);
    }
    show() {
      const s = this.s, z = this.quiz, gain = {};
      this.players.forEach(p => {
        const a = s.answers[p.id]; gain[p.id] = 0;
        if (a && a.i === s.right) { gain[p.id] = Math.round((500 + 500 * Math.min(1, a.left / (ASK_TIME - 4000))) / 10) * 10; p.q += gain[p.id]; }
      });
      const ok = this.live().filter(p => gain[p.id]).sort((a, b) => gain[b.id] - gain[a.id]);
      const kind = !ok.length ? 'none' : ok.length === this.live().length && ok.length > 1 ? 'all' : 'some';
      this.set('q-show', { q: s.q, opts: s.opts, right: s.right, answers: s.answers, gain, line: this.say(kind, ok[0] && ok[0].id) + ' ' + z.qs[z.i].fact }, 11000, this.nextQ);
    }
    rank() { return this.players.slice().sort((a, b) => b.q - a.q); }

    // --- what one screen may see
    view(who) {
      const s = this.s, r = this.r, z = this.quiz, cap = this.captain();
      const v = {
        phase: s.phase, lang: this.lang, key: s.key, left: this.left(), total: s.total, line: s.line || '', code: this.code, me: who, cap: cap ? cap.id : null,
        players: this.players.map(p => ({ id: p.id, name: p.name, av: p.av, on: p.on, bot: p.bot, q: p.q, spy: p.spy }))
      };
      if (/^spy/.test(s.phase)) {
        ['ready', 'asked', 'q', 'said', 'turn', 'by', 'who', 'place', 'why', 'pts', 'spy'].forEach(k => { if (s[k] !== undefined) v[k] = s[k]; });
        v.ids = r.ids; v.used = r.used;
        if (who !== 'tv') {
          v.playing = r.ids.indexOf(who) >= 0;
          if (v.playing) { v.isSpy = who === r.spy; if (!v.isSpy) v.secret = r.place; v.canStop = this.canStop(who); }
        }
      }
      if (/^q-/.test(s.phase) && z) {
        v.round = z.i + 1; v.rounds = z.qs.length;
        if (s.q) { v.q = s.q; v.opts = s.opts; }
        if (s.phase === 'q-power') { v.done = Object.keys(s.picks); }
        if (s.phase === 'q-ask') { v.done = Object.keys(s.answers); v.hit = who === 'tv' ? z.hit : (z.hit[who] || []); if (s.answers[who]) v.mine = s.answers[who].i; }
        if (s.phase === 'q-show') { v.right = s.right; v.gain = s.gain; v.answers = {}; Object.keys(s.answers).forEach(id => { v.answers[id] = s.answers[id].i; }); }
      }
      return v;
    }
  }

  /* Robots: fill empty seats. isAuto(player) says whether the robot should act for them. */
  function robots(host, isAuto) {
    const seen = {};
    return function tick() {
      host.players.forEach(p => {
        if (!isAuto(p)) { delete seen[p.id]; return; }
        const s = host.s, key = s.key; if (seen[p.id] === key) return; seen[p.id] = key;
        const go = (ms, m) => setTimeout(() => { if (host.s.key === key && isAuto(p)) host.act(p.id, typeof m === 'function' ? m() : m); }, ms);
        const wait = (a, b) => a + Math.random() * (b - a), others = () => host.live().filter(x => x.id !== p.id);
        if (s.phase === 'spy-brief') go(wait(1500, 4000), { a: 'ready' });
        if (s.phase === 'q-power' && others().length) go(wait(2000, 6000), () => ({ a: 'power', who: pick(others()).id, kind: pick(['ice', 'slime']) }));
        if (s.phase === 'q-ask') go(wait(3000, 11000), () => ({ a: 'answer', i: Math.random() < .55 ? host.s.right : Math.floor(Math.random() * 4) }));
        const r = host.r; if (!r || r.ids.indexOf(p.id) < 0) return;
        const spy = r.spy === p.id;
        if (s.phase === 'spy-talk') {
          if (s.asked === p.id) {
            const pl = host.data.places.find(x => x.id === r.place);
            go(wait(1500, 2500), () => ({ a: 'say', text: pick(spy ? host.data.vague : pl.hints) }));
            go(wait(6500, 8000), { a: 'next' });
          } else if (s.turn > 6 && Math.random() < (spy ? .25 : .06) && host.canStop(p.id)) go(wait(3000, 6000), { a: 'stop' });
        }
        if (s.phase === 'spy-stop' && s.by === p.id) go(wait(2500, 4500), () => spy
          ? { a: 'place', place: Math.random() < .5 ? r.place : pick(host.data.places).id }
          : { a: 'accuse', who: pick(others().filter(x => r.ids.indexOf(x.id) >= 0)).id });
      });
    };
  }
  G.Host = Host; G.robots = robots;
})(typeof window === 'undefined' ? globalThis : window);
