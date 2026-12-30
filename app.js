/* Picks what this browser is: the TV, a phone, or a one-screen preview with robots. */
{
  const $ = s => document.querySelector(s), app = $('#app');
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } } };
  const awake = async () => { try { await navigator.wakeLock.request('screen'); } catch (e) { /* not supported */ } };

  function landing() {
    app.innerHTML = `<div class="landing"><div class="host">${Art.goose()}</div><div><h1>Goose Night</h1><p>Two party games for the whole sofa. The TV shows the game, your phones are the controllers.</p><button id="as-tv" class="main">This is the TV</button><button id="as-phone">This is a phone</button><button id="as-solo">Try it alone with robots</button></div></div>`;
    $('#as-tv').onclick = tv; $('#as-phone').onclick = () => join(''); $('#as-solo').onclick = preview;
  }

  function tv() {
    app.innerHTML = '<div id="tv" class="full"></div>';
    const root = $('#tv'); root.innerHTML = '<p class="wait">Opening a room</p>';
    if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
    awake(); document.addEventListener('visibilitychange', () => { if (!document.hidden) awake(); });
    let screen, room; const auto = p => p.bot;
    const host = new Host(() => { if (!room) return; if (screen) screen.render(host.view('tv')); room.push(); tick(); }), tick = robots(host, auto);
    room = openRoom(host, (state, x) => {
      if (state === 'error') { root.innerHTML = '<p class="wait">Could not open a room. Check the internet connection, then reload this page.</p>'; return; }
      if (screen) return;
      const base = location.href.replace(/#.*/, ''), qr = qrcode(0, 'M'); qr.addData(base + '#' + x); qr.make();
      root.innerHTML = '';
      screen = new Tv(root, m => host.act('tv', m), { sound: true, qr: qr.createSvgTag({ scalable: true, margin: 2 }), url: base.replace(/^https?:\/\//, '').replace(/\/(index\.html)?$/, '') });
      screen.render(host.view('tv'));
    });
  }

  function join(code) {
    app.innerHTML = `<form class="landing joinform"><h1>Goose Night</h1><label for="code">Code on the TV</label><input id="code" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false"><label for="nick">Your name</label><input id="nick" maxlength="12" autocomplete="nickname"><button class="main">Join</button><p id="msg" role="status"></p></form>`;
    $('#code').value = code; $('#nick').value = store.get('goose-name') || ''; $(code ? '#nick' : '#code').focus();
    $('form').onsubmit = e => {
      e.preventDefault(); const c = $('#code').value.trim().toUpperCase(), n = $('#nick').value.trim();
      if (!/^[A-Z]{4}$/.test(c)) return void ($('#msg').textContent = 'The code is four letters.');
      if (!n) return void ($('#msg').textContent = 'Type your name first.');
      store.set('goose-name', n); store.set('goose-room', c); location.hash = c; $('#msg').textContent = 'Connecting'; play(c, n);
    };
  }
  function play(code, name) {
    let key = store.get('goose-key'); if (!key) { key = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join(''); store.set('goose-key', key); }
    let screen; const note = t => { const m = $('#msg'); if (m) m.textContent = t; else $('#lost').textContent = t; };
    const link = joinRoom(code, name, key, (what, v) => {
      if (what === 'view') {
        if (!screen) { app.innerHTML = '<div id="phone" class="full"></div><p id="lost" role="status"></p>'; screen = new Phone($('#phone'), m => { awake(); link.act(m); }); }
        $('#lost').textContent = ''; screen.render(v);
      }
      if (what === 'lost') note('Reconnecting');
      if (what === 'slow') note('Still trying. Is this phone on the same Wi-Fi as the TV?');
      if (what === 'missing') { store.set('goose-room', ''); if (!$('#msg')) join(code); note('There is no room with that code. Check the TV.'); }
      if (what === 'full') note('This room is full. Eight players is the limit.');
    });
  }

  function preview() {
    app.innerHTML = `<div class="preview"><div class="set"><div id="tv"></div></div><aside><nav id="tabs"></nav><div class="shell"><div id="phone"></div></div><p>You are Boss, and you hold this phone. Robots play the rest. Tap a face to take over their phone.</p></aside></div>`;
    let you, phone, screen;
    const host = new Host(() => paint()), tick = robots(host, p => p.id !== you);
    function paint() {
      if (!screen) return;
      screen.render(host.view('tv')); phone.render(host.view(you)); tick();
      const h = host.players.map(p => `<button type="button" data-p="${p.id}" aria-pressed="${p.id === you}" aria-label="Hold ${p.name}'s phone">${Art.avatar(p.av)}<span>${p.name}</span></button>`).join('');
      if ($('#tabs').dataset.h !== h) { $('#tabs').innerHTML = h; $('#tabs').dataset.h = h; }
    }
    you = host.join('you-local', 'Boss').id; ['Grandma', 'Dad', 'Mia'].forEach(n => host.join('sim-' + n, n));
    // Whoever is being held is the captain here, so every button works from any phone.
    host.captain = () => host.get(you);
    phone = new Phone($('#phone'), m => host.act(you, m));
    screen = new Tv($('#tv'), m => host.act('tv', m), { preview: true });
    $('#tabs').onclick = e => { const b = e.target.closest('[data-p]'); if (b) { you = b.dataset.p; phone.v = null; paint(); } };
    paint();
  }

  const hash = location.hash.slice(1).toUpperCase();
  if (window.PREVIEW_ONLY) preview();
  else if (/^[A-Z]{4}$/.test(hash)) { join(hash); if (store.get('goose-room') === hash && store.get('goose-name')) $('form').requestSubmit(); }
  else landing();
}
