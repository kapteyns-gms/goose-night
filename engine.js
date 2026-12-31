/* The rules of all three games. No drawing and no networking here: the TV runs one Host,
   every phone sends it actions, and host.view(id) is all a phone may know. */
(function (G) {
  const MAX = 8, SPY_TIME = 360000, ASK_TIME = 20000, ROUNDS = 8, VOTES = 8, WALL = 12;
  const KINDS = ['ice', 'slime', 'steal', 'swap', 'bet'], BET = 400;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };

  class Host {
    constructor(onChange, lang) { this.lang = lang === 'en' ? 'en' : 'pl'; this.onChange = onChange || (() => {}); this.players = []; this.n = 0; this.code = ''; this.used = {}; this.eve = { games: 0, all: {} }; this.set('lobby', {}); }

    get data() { return G.DATA[this.lang]; }
    // Names the game itself gave follow the language.
    setLang(lang) {
      if (!G.DATA[lang] || lang === this.lang) return;
      const from = this.data; this.lang = lang;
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
        p = { key, id: 'p' + (++this.n), av: [0, 1, 2, 3, 4, 5, 6, 7].find(i => used.indexOf(i) < 0), bot: !!bot, made: !!bot, q: 0, spy: 0, m: 0 };
        this.players.push(p);
      }
      const st = this.eve.all[key] = this.eve.all[key] || { pts: 0 }; st.id = p.id; st.av = p.av;
      let nm = name, k = 2;
      while (this.players.some(x => x !== p && x.name === nm)) nm = name.slice(0, 10) + ' ' + k++;
      p.name = nm; st.name = nm; p.on = true; this.onChange(); return p;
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
      this.s = Object.assign({ phase, key: (this.s ? this.s.key : 0) + 1, ends: ms ? Date.now() + ms : 0, total: ms || 0, voice: data && data.line ? this.voice : [] }, data);
      if (ms) this.timer = setTimeout(next.bind(this), ms);
      this.next = next; this.onChange();
    }
    // Midnight interrupts any game: the clock stops, and the game goes on afterwards.
    midnight(at) {
      if (this.s.phase === 'ny') return;
      const s = this.s, left = this.left(), next = this.next; clearTimeout(this.timer);
      this.set('ny', { at, line: this.say('nyWait') }, Math.max(1, at - Date.now()), () => this.set('ny', { at, boom: true, line: this.say('nyBoom') }, 40000, () => {
        this.s = Object.assign({}, s, { key: this.s.key + 1, ends: left ? Date.now() + left : 0, line: '', voice: [], cat: s.phase === 'q-pick' ? undefined : s.cat }); this.next = next;
        if (left) this.timer = setTimeout(next.bind(this), left); this.onChange(); this.settle();
      }));
    }
    left() { return this.s.ends ? Math.max(0, this.s.ends - Date.now()) : 0; }
    // A line has two forms: what stands in the bubble, and what the recorded voice says. It does not repeat the last joke of its kind.
    say(kind, id) {
      const all = this.data.host[kind], old = this.used[kind] || [], left = all.filter(x => old.indexOf(x) < 0), x = pick(left.length ? left : all), t = x.split('||');
      this.used[kind] = (left.length ? old : []).concat(x); this.voice = [t[t.length - 1]];
      return t[0].split('{n}').join(id ? this.name(id) : this.name((pick(this.live()) || {}).id));
    }
    stat(id, k, n) { const p = this.get(id), st = p && this.eve.all[p.key]; if (st) st[k] = (st[k] || 0) + (n === undefined ? 1 : n); }
    // Somebody left or answered: move on if nobody is left to wait for.
    settle() {
      const s = this.s, on = this.live(); if (!on.length) return;
      if (s.phase === 'spy-brief' && this.crew().every(p => s.ready.indexOf(p.id) >= 0)) return this.turn();
      if (s.phase === 'spy-talk' && !(this.get(s.asked) || {}).on) return this.nextTurn();
      if (s.phase === 'spy-stop' && !(this.get(s.by) || {}).on) return this.turn();
      if (s.phase === 'q-power' && on.every(p => s.picks[p.id])) return this.hurry(700, this.hits);
      if (s.phase === 'q-ask' && on.every(p => s.answers[p.id])) return this.hurry(700, this.show);
      if (s.phase === 'q-pick' && !(this.get(s.by) || {}).on) return this.hurry(100, () => this.picked(s.cats[0]));
      if (s.phase === 'm-ask' && on.every(p => s.votes[p.id])) return this.hurry(900, this.reveal);
    }
    hurry(ms, next) { if (this.s.done) return; this.s.done = true; clearTimeout(this.timer); this.timer = setTimeout(next.bind(this), ms); }

    // --- every tap arrives here; who is a player id, or 'tv'
    act(who, m) {
      const s = this.s, boss = who === 'tv' || (this.captain() || {}).id === who, me = this.get(who);
      if (!m || (!me && who !== 'tv')) return;
      const inRound = this.r && this.r.ids.indexOf(who) >= 0;
      switch (m.a) {
        case 'start': if (boss && /^(lobby|spy-end|q-end|m-end|eve)$/.test(s.phase)) m.game === 'spy' ? this.startSpy() : m.game === 'likely' ? this.startLikely() : this.startQuiz(m.game === 'y2026'); return;
        case 'home': if (boss && s.phase !== 'ny') this.set('lobby', {}); return;
        case 'eve': if (boss && this.eve.games && /^(lobby|spy-end|q-end|m-end)$/.test(s.phase)) this.set('eve', { line: this.say('eve'), rank: this.evening() }); return;
        case 'gala': if (boss && s.phase === 'eve') this.gala(); return;
        case 'fresh': if (boss && s.phase === 'awards' && s.i >= s.list.length) { this.eve = { games: 0, all: {} }; this.players.forEach(p => { this.eve.all[p.key] = { pts: 0, id: p.id, av: p.av, name: p.name }; p.spy = 0; }); this.set('lobby', {}); } return;
        case 'midnight': if (who === 'tv' && /^(lobby|q-end|spy-end|m-end|eve|awards)$/.test(s.phase)) this.midnight(Date.now() + 15000); return;
        case 'lang': if (boss && s.phase === 'lobby') this.setLang(m.lang); return;
        case 'robot': if (boss && s.phase === 'lobby') { const u = this.players.map(p => p.name); this.join('bot' + Math.random(), this.data.robots.find(n => u.indexOf(n) < 0), true); } return;
        case 'unrobot': if (boss && s.phase === 'lobby') { const b = this.players.filter(p => p.bot).pop(); if (b) this.remove(b.id); } return;
        case 'skip': if (boss && s.phase === 'q-intro') this.nextQ(); else if (boss && s.phase === 'q-show') this.nextQ(); else if (boss && s.phase === 'm-show') this.nextVote(); else if (boss && s.phase === 'm-intro') this.nextVote(); return;
        case 'cat': if (s.phase === 'q-pick' && (who === s.by || who === 'tv') && s.cats.indexOf(m.cat) >= 0) this.picked(m.cat); return;
        case 'vote': if (s.phase === 'm-ask' && me && !s.votes[who] && this.get(m.who)) { s.votes[who] = m.who; this.settle(); this.onChange(); } return;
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
          if (s.phase === 'spy-stop' && who === s.by && who === this.r.spy && this.r.wall.indexOf(m.place) >= 0)
            this.set('spy-drum', { by: who, place: m.place, line: this.say('drum') }, 3200, () => this.endSpy(m.place === this.r.place ? 'placeRight' : 'placeWrong', who));
          return;
        case 'power':
          if (s.phase === 'q-power' && me && !s.picks[who] && m.who !== who && this.get(m.who) && s.offer[who] && s.offer[who].indexOf(m.kind) >= 0) { s.picks[who] = { who: m.who, kind: m.kind }; this.settle(); this.onChange(); } return;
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
      const seen = this.seen = (this.seen || []).slice(-15), wall = shuffle(this.data.places.map(p => p.id)).slice(0, WALL);
      const place = pick(wall.filter(p => seen.indexOf(p) < 0).concat(wall.every(p => seen.indexOf(p) >= 0) ? wall : [])); seen.push(place);
      this.r = { ids, spy: pick(ids), place, wall, qs: shuffle(this.data.spyQuestions), i: 0, used: [], left: SPY_TIME };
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
      this.stat(by, 'blunder'); this.stat(who, 'framed');
      const hope = this.crew().some(p => p.id !== r.spy && r.used.indexOf(p.id) < 0);
      this.set('spy-miss', { by, who, line: this.say('miss', who) }, 4500, () => hope ? this.turn() : this.endSpy('escaped', r.spy));
    }
    endSpy(why, by) {
      const r = this.r, pts = {}; this.eve.games++;
      this.stat(r.spy, 'spied'); if (why === 'placeRight' || why === 'escaped') this.stat(r.spy, 'liar'); if (why === 'caught') this.stat(by, 'sleuth');
      r.ids.forEach(id => { pts[id] = id === r.spy ? (why === 'placeRight' ? 3 : why === 'escaped' ? 2 : 0) : why === 'caught' ? (id === by ? 2 : 1) : why === 'placeWrong' ? 1 : 0; const p = this.get(id); if (p) { p.spy += pts[id]; this.stat(id, 'pts', pts[id] * 2); } });
      this.set('spy-end', { why, by, pts, spy: r.spy, place: r.place, line: this.say(why, r.spy) });
    }

    // --- Quiz
    startQuiz(only26) {
      this.players = this.players.filter(p => p.on); if (!this.players.length) return;
      this.players.forEach(p => { p.q = 0; });
      this.quiz = { i: -1, hit: {}, only26: !!only26, cat: null, last: [] };
      this.set('q-intro', { line: this.say(only26 ? 'intro26' : 'intro') }, 11000, this.nextQ);
    }
    // Questions nobody has seen tonight. When a category runs out, it starts again.
    draw(cat) {
      const L = this.lang === 'pl' ? 1 : 2, all = G.QUESTIONS.map((q, i) => i).filter(i => G.QUESTIONS[i][0] === cat);
      this.asked = this.asked || []; let left = all.filter(i => this.asked.indexOf(i) < 0);
      if (!left.length) { this.asked = this.asked.filter(i => all.indexOf(i) < 0); left = all; }
      const i = pick(left), q = G.QUESTIONS[i]; this.asked.push(i); return { cat, q: q[L][0], a: q[L][1].split('|'), fact: q[L][2] };
    }
    nextQ() {
      const z = this.quiz; z.i++; z.hit = {}; z.cur = null;
      if (z.i >= ROUNDS) return this.endQuiz();
      const many = this.live().length > 1;
      if (!z.only26 && many && z.i % 2 === 0) {
        const low = z.i ? this.live().slice().sort((a, b) => a.q - b.q)[0] : pick(this.live()), ids = Object.keys(G.CATS), cats = shuffle(ids.filter(c => c !== z.cat)).slice(0, 3);
        return this.set('q-pick', { by: low.id, cats, line: this.say('pick', low.id) }, 12000, () => this.picked(pick(cats)));
      }
      this.before();
    }
    picked(cat) { if (this.s.phase !== 'q-pick' || this.s.cat) return; clearTimeout(this.timer); this.quiz.cat = cat; this.s.cat = cat; this.onChange(); this.timer = setTimeout(() => this.before(), 1900); }
    before() {
      const z = this.quiz;
      if ((z.i === 2 || z.i === 4 || z.i === 6) && this.live().length > 1) {
        const offer = {}; this.live().forEach(p => { offer[p.id] = shuffle(KINDS).slice(0, 3); });
        return this.set('q-power', { picks: {}, offer, line: this.say('power') }, 25000, this.hits);
      }
      this.ask();
    }
    // Everybody watches the attacks land before the question comes.
    hits() {
      const picks = this.s.picks || {}, list = Object.keys(picks).filter(id => this.get(id) && this.get(picks[id].who)).map(id => ({ by: id, who: picks[id].who, kind: picks[id].kind }));
      if (!list.length) return this.ask();
      this.quiz.hit = {}; list.forEach(h => { (this.quiz.hit[h.who] = this.quiz.hit[h.who] || []).push(h); this.stat(h.by, 'villain'); this.stat(h.who, 'victim'); });
      this.set('q-hit', { list, line: this.say('hit') }, 2600 + list.length * 1000, this.ask);
    }
    ask() {
      const z = this.quiz, q = z.cur = this.draw(z.only26 ? 'y2026' : z.i % 2 === 0 && z.cat ? z.cat : pick(Object.keys(G.CATS).filter(c => c !== z.cat)));
      const opts = shuffle([0, 1, 2, 3]), line = this.say('ask'); this.voice.push(q.q);
      this.set('q-ask', { answers: {}, q: q.q, cat: q.cat, opts: opts.map(i => q.a[i]), right: opts.indexOf(0), line }, ASK_TIME, this.show);
    }
    show() {
      const s = this.s, z = this.quiz, gain = {}, fx = [];
      this.players.forEach(p => {
        const a = s.answers[p.id]; gain[p.id] = 0;
        if (a && a.i === s.right) { gain[p.id] = Math.round((500 + 500 * Math.min(1, a.left / (ASK_TIME - 4000))) / 10) * 10; this.stat(p.id, 'right'); this.stat(p.id, 'fast', a.left); } else if (p.on) this.stat(p.id, 'wrong');
      });
      const ok = this.live().filter(p => gain[p.id]).sort((a, b) => gain[b.id] - gain[a.id]), base = Object.assign({}, gain);
      // Thieves take half of what the victim earned, shared between them. A bet pays when the victim is wrong.
      Object.keys(z.hit).forEach(who => {
        const th = z.hit[who].filter(h => h.kind === 'steal'), cut = Math.floor(base[who] / 2 / Math.max(1, th.length) / 10) * 10;
        th.forEach(h => { if (cut && this.get(h.by)) { gain[h.by] += cut; gain[who] -= cut; this.stat(h.by, 'loot', cut); } fx.push({ by: h.by, who, kind: 'steal', n: cut }); });
        z.hit[who].filter(h => h.kind === 'bet').forEach(h => { const n = base[who] ? 0 : BET; if (this.get(h.by)) gain[h.by] += n; fx.push({ by: h.by, who, kind: 'bet', n }); });
      });
      this.players.forEach(p => { p.q += gain[p.id]; });
      const kind = !ok.length ? 'none' : ok.length === this.live().length && ok.length > 1 ? 'all' : 'some', line = this.say(kind, ok[0] && ok[0].id); this.voice.push(z.cur.fact);
      const good = {}; Object.keys(base).forEach(id => { good[id] = base[id] > 0; });
      this.set('q-show', { q: s.q, cat: s.cat, opts: s.opts, right: s.right, answers: s.answers, gain, good, fx, line: line + ' ' + z.cur.fact }, 13500, this.nextQ);
    }
    endQuiz() {
      const w = this.rank('q'), tie = w[1] && w[0].q === w[1].q; this.eve.games++; this.podium('q', [6, 4, 3, 2, 1, 1, 1, 1]);
      this.set('q-end', { line: this.say(tie ? 'tie' : 'end', w[0].id) });
    }
    rank(k) { return this.players.slice().sort((a, b) => b[k] - a[k]); }
    // Evening points for a place in one game. Equal results get equal points, and zero gets nothing.
    podium(k, prize) { this.players.forEach(p => { if (p[k]) this.stat(p.id, 'pts', prize[this.players.filter(x => x[k] > p[k]).length] || 1); }); }

    // --- Who is most likely to
    startLikely() {
      this.players = this.players.filter(p => p.on); if (this.players.length < 3) return;
      this.players.forEach(p => { p.m = 0; p.got = 0; });
      const all = this.data.likely.map((x, i) => i), old = this.prompts || []; let left = all.filter(i => old.indexOf(i) < 0);
      if (left.length < VOTES) { left = all; this.prompts = []; }
      const list = shuffle(left).slice(0, VOTES); this.prompts = (this.prompts || []).concat(list);
      this.vote = { list, i: -1 }; this.set('m-intro', { line: this.say('likely') }, 9000, this.nextVote);
    }
    nextVote() {
      const v = this.vote; v.i++;
      if (v.i >= v.list.length) return this.endLikely();
      const q = this.data.likely[v.list[v.i]], line = this.say('vote'); this.voice = [(this.lang === 'pl' ? 'Kto najpewniej ' : 'Who is most likely to ') + q, this.voice[0]];
      this.set('m-ask', { q, votes: {}, line }, 25000, this.reveal);
    }
    reveal() {
      const s = this.s, n = {}, gain = {}; Object.keys(s.votes).forEach(id => { const w = s.votes[id]; n[w] = (n[w] || 0) + 1; });
      const max = Math.max(0, ...Object.values(n)), top = Object.keys(n).filter(id => n[id] === max);
      this.players.forEach(p => { gain[p.id] = top.indexOf(s.votes[p.id]) >= 0 && max > 1 ? 1 : 0; p.m += gain[p.id]; p.got = (p.got || 0) + (n[p.id] || 0); if (n[p.id]) this.stat(p.id, 'fame', n[p.id]); if (s.votes[p.id] === p.id) this.stat(p.id, 'honest'); });
      this.set('m-show', { q: s.q, n, top, gain, line: !top.length || top.length > 1 ? this.say('split') : this.say('exposed', top[0]) }, 11000, this.nextVote);
    }
    endLikely() { this.eve.games++; this.podium('m', [5, 3, 2, 1, 1, 1, 1, 1]); this.set('m-end', { got: this.players.map(p => [p.id, p.got || 0]), line: this.say('likelyEnd', this.rank('got')[0].id) }); }

    // --- the whole evening
    evening() { return Object.keys(this.eve.all).map(k => this.eve.all[k]).filter(x => x.pts || this.get(x.id)).sort((a, b) => b.pts - a.pts).slice(0, 8).map(x => ({ id: x.id, av: x.av, name: x.name, pts: x.pts })); }
    // Everyone goes home with exactly one award: the one they stand out for most.
    gala() {
      const all = this.evening().map(e => this.eve.all[Object.keys(this.eve.all).find(k => this.eve.all[k].id === e.id)]);
      const score = { brain: x => x.right, snail: x => x.right ? 0 : x.wrong, turbo: x => x.right > 1 ? x.fast / x.right / 4000 : 0, villain: x => x.villain, victim: x => x.victim, thief: x => (x.loot || 0) / 300, liar: x => (x.liar || 0) * 3, sleuth: x => (x.sleuth || 0) * 3, blunder: x => (x.blunder || 0) * 3, framed: x => (x.framed || 0) * 2, fame: x => (x.fame || 0) / 2, honest: x => (x.honest || 0) * 2, wrong: x => (x.wrong || 0) / 2 };
      const cand = []; Object.keys(score).forEach(k => { const v = all.map(x => score[k](x) || 0), max = Math.max(...v), rest = v.slice().sort((a, b) => b - a)[1] || 0; if (max) all.forEach((x, i) => { if (v[i]) cand.push({ k, x, w: v[i] / max * 2 + (v[i] === max ? 1 + (max - rest) / max : 0) }); }); });
      const list = [], done = []; cand.sort((a, b) => b.w - a.w).forEach(c => { if (done.indexOf(c.x) < 0 && !list.some(l => l.k === c.k)) { done.push(c.x); list.push({ k: c.k, id: c.x.id, av: c.x.av, name: c.x.name }); } });
      all.forEach(x => { if (done.indexOf(x) < 0) list.push({ k: 'there', id: x.id, av: x.av, name: x.name }); });
      const rank = this.evening(), go = i => i < list.length ? this.set('awards', { i, list, rank, line: i ? '' : this.say('awards') }, i ? 5200 : 8500, () => go(i + 1)) : this.set('awards', { i, list, rank, line: rank[0] ? this.say('eveEnd', rank[0].id) : '' });
      if (list.length) go(0);
    }

    // --- what one screen may see
    view(who) {
      const s = this.s, r = this.r, z = this.quiz, cap = this.captain();
      const v = {
        phase: s.phase, lang: this.lang, key: s.key, left: this.left(), total: s.total, line: s.line || '', voice: who === 'tv' ? s.voice : undefined, code: this.code, games: this.eve.games, me: who, cap: cap ? cap.id : null,
        players: this.players.map(p => ({ id: p.id, name: p.name, av: p.av, on: p.on, bot: p.bot, q: p.q, spy: p.spy, m: p.m }))
      };
      if (/^spy/.test(s.phase)) {
        ['ready', 'asked', 'q', 'said', 'turn', 'by', 'who', 'place', 'why', 'pts', 'spy'].forEach(k => { if (s[k] !== undefined) v[k] = s[k]; });
        v.ids = r.ids; v.used = r.used; v.wall = r.wall;
        if (who !== 'tv') {
          v.playing = r.ids.indexOf(who) >= 0;
          if (v.playing) { v.isSpy = who === r.spy; if (!v.isSpy) v.secret = r.place; v.canStop = this.canStop(who); }
        }
      }
      if (/^q-/.test(s.phase) && z) {
        v.round = z.i + 1; v.rounds = ROUNDS; v.y26 = z.only26;
        if (s.q) { v.q = s.q; v.opts = s.opts; v.cat = s.cat; }
        if (s.phase === 'q-pick') { v.by = s.by; v.cats = s.cats; v.cat = s.cat; }
        if (s.phase === 'q-hit') v.list = s.list;
        if (s.phase === 'q-power') { v.done = Object.keys(s.picks); if (who !== 'tv') { v.offer = s.offer[who]; v.pick = s.picks[who]; } }
        if (s.phase === 'q-ask') { v.done = Object.keys(s.answers); v.hit = who === 'tv' ? z.hit : (z.hit[who] || []); if (s.answers[who]) v.mine = s.answers[who].i; }
        if (s.phase === 'q-show') { v.right = s.right; v.gain = s.gain; v.good = s.good; v.fx = s.fx; v.answers = {}; Object.keys(s.answers).forEach(id => { v.answers[id] = s.answers[id].i; }); }
      }
      if (/^m-/.test(s.phase)) {
        v.round = this.vote.i + 1; v.rounds = this.vote.list.length;
        ['q', 'n', 'top', 'gain', 'got'].forEach(k => { if (s[k] !== undefined) v[k] = s[k]; });
        if (s.votes) { v.done = Object.keys(s.votes); if (who !== 'tv') v.mine = s.votes[who]; } // who voted for whom stays secret
      }
      if (/^(eve|awards)$/.test(s.phase)) { v.rank = s.rank; if (s.list) { v.list = s.list; v.i = s.i; } }
      if (s.phase === 'ny') { v.boom = !!s.boom; v.left = this.left(); }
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
        if (s.phase === 'q-power' && others().length) go(wait(2000, 6000), () => ({ a: 'power', who: pick(others()).id, kind: pick(host.s.offer[p.id] || KINDS) }));
        if (s.phase === 'q-pick' && s.by === p.id) go(wait(2500, 4500), () => ({ a: 'cat', cat: pick(s.cats) }));
        if (s.phase === 'm-ask') go(wait(2500, 9000), () => ({ a: 'vote', who: pick(host.live()).id }));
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
          ? { a: 'place', place: Math.random() < .5 ? r.place : pick(r.wall) }
          : { a: 'accuse', who: pick(others().filter(x => r.ids.indexOf(x.id) >= 0)).id });
      });
    };
  }
  G.Host = Host; G.robots = robots; Host.KINDS = KINDS;
})(typeof window === 'undefined' ? globalThis : window);
