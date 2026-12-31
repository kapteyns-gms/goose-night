/* Picks what this browser is: the TV, a phone, or a one-screen preview with robots. */
{
  const $ = s => document.querySelector(s), app = $('#app');
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } } };
  const awake = async () => { try { await navigator.wakeLock.request('screen'); } catch (e) { /* not supported */ } };

  let lang = store.get('goose-lang') === 'en' ? 'en' : 'pl';
  const T = () => TEXT[lang];
  const setLang = l => { lang = l; store.set('goose-lang', l); document.documentElement.lang = l; document.title = T().title; };
  const langBtn = again => { $('#lang').onclick = () => { setLang(lang === 'pl' ? 'en' : 'pl'); again(); }; };

  const dressUp = () => app.classList.add('landing-bg');

  function landing() {
    dressUp();
    const t = T();
    app.innerHTML = `<div class="landing"><div class="host">${Art.goose()}</div><div><h1>${t.title}</h1><p>${t.tagline}</p><button id="as-tv" class="main">${t.asTv}</button><button id="as-phone">${t.asPhone}</button><button id="as-solo">${t.asSolo}</button><button id="lang" class="plain">${t.other}</button></div></div>`; langBtn(landing);
    $('#as-tv').onclick = tv; $('#as-phone').onclick = () => join(''); $('#as-solo').onclick = preview;
  }

  function tv() {
    app.classList.remove('landing-bg');
    app.innerHTML = '<div id="tv" class="full"></div>';
    const root = $('#tv'); root.innerHTML = `<p class="wait">${T().opening}</p>`;
    if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
    awake(); document.addEventListener('visibilitychange', () => { if (!document.hidden) awake(); });
    let screen, room; const auto = p => p.bot;
    const host = new Host(() => { if (!room) return; if (screen) screen.render(host.view('tv')); room.push(); tick(); if (host.lang !== lang) setLang(host.lang); }, lang), tick = robots(host, auto);
    watchMidnight(host);
    room = openRoom(host, (state, x) => {
      if (state === 'error') { root.innerHTML = `<p class="wait">${T().openFail}</p>`; return; }
      if (screen) return;
      const base = location.href.replace(/#.*/, ''), qr = qrcode(0, 'M'); qr.addData(base + '#' + x); qr.make();
      root.innerHTML = '';
      screen = new Tv(root, m => host.act('tv', m), { qr: qr.createSvgTag({ scalable: true, margin: 2 }), url: base.replace(/^https?:\/\//, '').replace(/\/(index\.html)?$/, '') });
      screen.render(host.view('tv'));
    });
  }

  function join(code) {
    dressUp();
    const t = T();
    app.innerHTML = `<form class="landing joinform"><h1>${t.title}</h1><label for="code">${t.codeLabel}</label><input id="code" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false"><label for="nick">${t.nameLabel}</label><input id="nick" maxlength="12" autocomplete="nickname"><button class="main">${t.join}</button><p id="msg" role="status"></p><button type="button" id="lang" class="plain">${t.other}</button></form>`; langBtn(() => join($('#code').value));
    $('#code').value = code; $('#nick').value = store.get('goose-name') || ''; $(code ? '#nick' : '#code').focus();
    $('form').onsubmit = e => {
      e.preventDefault(); const c = $('#code').value.trim().toUpperCase(), n = $('#nick').value.trim();
      if (!/^[A-Z]{4}$/.test(c)) return void ($('#msg').textContent = t.codeBad);
      if (!n) return void ($('#msg').textContent = t.nameBad);
      store.set('goose-name', n); store.set('goose-room', c); location.hash = c; $('#msg').textContent = t.connecting; play(c, n);
    };
  }
  function play(code, name) {
    let key = store.get('goose-key'); if (!key) { key = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join(''); store.set('goose-key', key); }
    let screen; const note = t => { const m = $('#msg'); if (m) m.textContent = t; else $('#lost').textContent = t; };
    const link = joinRoom(code, name, key, (what, v) => {
      if (what === 'view') {
        if (!screen) { app.innerHTML = '<div id="phone" class="full"></div><p id="lost" role="status"></p>'; screen = new Phone($('#phone'), m => { awake(); link.act(m); }); }
        $('#lost').textContent = ''; screen.render(v); if (v.lang !== lang) setLang(v.lang);
      }
      if (what === 'lost') note(T().lost);
      if (what === 'slow') note(T().slow);
      if (what === 'missing') { store.set('goose-room', ''); if (!$('#msg')) join(code); note(T().missing); }
      if (what === 'full') note(T().full);
    });
  }

  // On New Year's Eve the last minute before midnight belongs to the clock, whatever is being played.
  const watchMidnight = host => setInterval(() => { const ms = toMidnight(); if (ms && ms <= 60000 && host.s.phase !== 'ny') host.midnight(Date.now() + ms); }, 500);

  function preview() {
    app.innerHTML = `<div class="preview"><div class="set"><div id="tv"></div></div><aside><nav id="tabs"></nav><div class="shell"><div id="phone"></div></div><p id="hint"></p></aside></div>`;
    let you, phone, screen;
    const host = new Host(() => paint(), lang), tick = robots(host, p => p.id !== you);
    function paint() {
      if (!screen) return;
      if (host.lang !== lang) setLang(host.lang);
      $('#hint').textContent = T().pvHint(host.name(you));
      screen.render(host.view('tv')); phone.render(host.view(you)); tick();
      const h = host.players.map(p => `<button type="button" data-p="${p.id}" aria-pressed="${p.id === you}" aria-label="${T().hold(p.name)}">${Art.avatar(p.av)}<span>${p.name}</span></button>`).join('');
      if ($('#tabs').dataset.h !== h) { $('#tabs').innerHTML = h; $('#tabs').dataset.h = h; }
    }
    host.data.family.forEach((n, i) => { const p = host.join('sim-' + i, n); p.made = true; if (!i) you = p.id; });
    watchMidnight(host);
    // Whoever is being held is the captain here, so every button works from any phone.
    host.captain = () => host.get(you);
    phone = new Phone($('#phone'), m => host.act(you, m));
    screen = new Tv($('#tv'), m => host.act('tv', m), { preview: true });
    $('#tabs').onclick = e => { const b = e.target.closest('[data-p]'); if (b) { you = b.dataset.p; phone.v = null; paint(); } };
    paint();
  }

  setLang(lang);
  const hash = location.hash.slice(1).toUpperCase();
  if (window.PREVIEW_ONLY) preview();
  else if (/^[A-Z]{4}$/.test(hash)) { join(hash); if (store.get('goose-room') === hash && store.get('goose-name')) $('form').requestSubmit(); }
  else landing();
}
