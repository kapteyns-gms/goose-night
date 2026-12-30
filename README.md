# Goose Night

Family party game: the TV is the screen, phones are the controllers.
Play it at https://kapteyns-gms.github.io/goose-night/

- `data.js` holds the quiz questions, the Spy places and Monty's jokes. Add more there.
- `engine.js` has the rules, `ui.js` the screens, `art.js` the drawings, `net.js` the phone connection.
- `preview.html` is a one-screen version with robot players.
- Phones talk straight to the TV over WebRTC. PeerJS's free public server only introduces them.
- `node tests/engine.test.js` checks the rules. There is no build step.

`peerjs.min.js` (PeerJS 1.5.5) and `qrcode.js` (qrcode-generator 1.4.4) are third-party, both MIT licensed.
