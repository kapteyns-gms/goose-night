/* The pictures are 3D models rendered in Blender (see art/), saved in img/. This file only picks the right one. */
(function (G) {
  const COLORS = ['#1f7a78', '#d99a2a', '#8c1c28', '#c94f1c', '#5f7a45', '#c2a878', '#2b5a8a', '#6a4a86'];
  const KIN = ['fox', 'cat', 'lion', 'frog', 'pig', 'owl', 'croc', 'bear'], PLACES = G.DATA.pl.places.map(p => p.id), KINDS = ['ice', 'slime', 'steal', 'swap', 'bet'];
  const src = n => `img/${n}.webp${G.PREVIEW_ONLY ? '' : '?v=5'}`;
  const img = (n, cls, css) => `<img class="${cls || ''}"${css ? ` style="${css}"` : ''} src="${src(n)}" alt="" decoding="sync" draggable="false">`;
  const avatar = (i, cls, mood) => img(`${KIN[i % 8]}_${mood || 'calm'}`, 'av ' + (cls || ''), '--c:' + COLORS[i % 8]);
  // Three pictures on top of each other: the mouth and the blink are switched on by CSS.
  const goose = (kind, cls) => kind === 'win' ? `<span class="goose win ${cls || ''}">${img('quizu')}</span>`
    : (k => `<span class="goose ${k} ${cls || ''}">${img(k + '0')}${img(k + 'b', 'g-blink')}${img(k + '1', 'g-open')}</span>`)(kind === 'spy' ? 'spy' : 'quiz');
  const place = (id, cls) => `<span class="scene pl-${id} ${cls || ''}">${img('p_' + id)}</span>`;
  const spyIcon = cls => `<span class="scene pl-spy ${cls || ''}">${img('spy0')}</span>`;
  const icon = (n, cls) => img(n, 'icon ' + (cls || '')); // k_* sabotage, c_* quiz categories, cup, vote
  const PIC = { lobby: 'b_lobby', quiz: 'b_quiz', spy: 'b_spy', likely: 'b_lobby', gala: 'b_quiz', ny: 'b_ny' };
  const bits = { lobby: 14, quiz: 16, spy: 26, likely: 14, gala: 22, ny: 24 };
  const backdrop = k => `<div class="backdrop bd-${k}" style="background-image:url(${src(PIC[k])})">${Array.from({ length: bits[k] }, (_, i) => `<i class="t${i % 3}" style="left:${(i * 37 + 6) % 100}%;top:${(i * 23 + 4) % (k === 'spy' ? 70 : 60)}%"></i>`).join('')}</div>`;
  // Load everything early, so nothing pops in during a game.
  const keep = [], load = l => l.forEach(n => { const x = new Image(); x.src = src(n); keep.push(x); });
  const preload = tv => {
    load([].concat(...KIN.map(k => ['calm', 'happy', 'sad'].map(m => `${k}_${m}`)), KINDS.map(k => 'k_' + k), Object.keys(G.CATS).map(c => 'c_' + c), ['quiz0', 'spy0']));
    if (tv) load(['quiz1', 'quizb', 'quizu', 'spy1', 'spyb', 'b_lobby', 'b_quiz', 'b_spy', 'b_ny', 'cup', 'vote'].concat(PLACES.map(p => 'p_' + p)));
  };
  const places = l => load(l.map(p => 'p_' + p));
  G.Art = { avatar, goose, place, spyIcon, icon, backdrop, preload, places, COLORS };
})(window);
