/* Phones talk straight to the TV over WebRTC. PeerJS's free public server only introduces them. */
(function (G) {
  const PRE = 'goosenight-', LET = 'ABCDEFGHJKLMNPRSTUVWXYZ';
  // ?dev=9000 uses a PeerJS server on this computer, for testing.
  const dev = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && (location.search.match(/dev=(\d+)/) || [])[1];
  const opts = dev ? { host: '127.0.0.1', port: +dev, secure: false, path: '/' } : {};
  const newCode = () => Array.from({ length: 4 }, () => LET[Math.floor(Math.random() * LET.length)]).join('');

  G.openRoom = function (host, onState) {
    const conns = new Map(); let peer, opened = false;
    const send = (c, m) => { try { if (c.open) c.send(m); } catch (e) { /* closing */ } };
    const drop = c => { const x = conns.get(c); if (!conns.delete(c) || !x.key) return; if (![...conns.values()].some(y => y.key === x.key)) host.leave(x.key); };
    (function start() {
      const code = newCode(); peer = new Peer(PRE + code, opts);
      peer.on('open', () => { opened = true; host.code = code; onState('open', code); });
      peer.on('error', e => { if (e.type === 'unavailable-id' && !opened) { peer.destroy(); start(); } else if (!opened) onState('error', e.type); });
      peer.on('disconnected', () => { if (opened) setTimeout(() => { if (!peer.destroyed && peer.disconnected) peer.reconnect(); }, 2000); });
      peer.on('connection', c => {
        conns.set(c, { seen: Date.now() });
        c.on('data', m => {
          const x = conns.get(c); if (!x || !m || typeof m !== 'object') return; x.seen = Date.now();
          if (m.t === 'hello' && typeof m.key === 'string' && m.key.length > 9) {
            x.key = m.key; const p = host.join(m.key, m.name);
            if (!p) { x.key = null; return send(c, { t: 'full' }); }
            x.id = p.id; send(c, { t: 'view', v: host.view(p.id) });
          } else if (m.t === 'act' && x.id) host.act(x.id, m.m);
        });
        c.on('close', () => drop(c)); c.on('error', () => drop(c));
      });
    })();
    setInterval(() => conns.forEach((x, c) => { if (Date.now() - x.seen > 12000) { drop(c); c.close(); } else send(c, { t: 'ping' }); }), 3000);
    return { push() { conns.forEach((x, c) => { if (x.id && host.get(x.id)) send(c, { t: 'view', v: host.view(x.id) }); }); } };
  };

  G.joinRoom = function (code, name, key, on) {
    let peer, conn, seen = 0, dead = false, joined = false, retry;
    const again = () => { if (dead) return; if (joined) on('lost'); clearTimeout(retry); retry = setTimeout(connect, 1500); };
    function connect() {
      if (dead) return; if (peer) peer.destroy();
      const mine = peer = new Peer(opts); seen = Date.now();
      peer.on('open', () => {
        const c = conn = mine.connect(PRE + code, { reliable: true, serialization: 'json' });
        c.on('open', () => { seen = Date.now(); c.send({ t: 'hello', key, name }); });
        c.on('data', m => { if (c !== conn || !m) return; seen = Date.now(); if (m.t === 'view') { joined = true; on('view', m.v); } if (m.t === 'full') { dead = true; on('full'); } });
        c.on('close', () => { if (c === conn) again(); });
      });
      peer.on('error', e => { if (mine !== peer) return; if (e.type === 'peer-unavailable' && !joined) { dead = true; on('missing'); } else again(); });
    }
    connect();
    const beat = setInterval(() => {
      if (dead) return clearInterval(beat);
      if (conn && conn.open) try { conn.send({ t: 'ping' }); } catch (e) { /* closing */ }
      if (Date.now() - seen > 12000) { if (!joined) on('slow'); again(); seen = Date.now(); }
    }, 3000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && joined && !(conn && conn.open)) again(); });
    return { act(m) { if (conn && conn.open) conn.send({ t: 'act', m }); }, stop() { dead = true; clearInterval(beat); if (peer) peer.destroy(); } };
  };
})(window);
