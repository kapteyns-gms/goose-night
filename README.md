# Goose Night

Party game for adults and teenagers: the TV is the screen, phones are the controllers.
Play it at https://kapteyns-gms.github.io/goose-night/

- `data.js` holds the questions, Spy places and host jokes in Polish and English, `i18n.js` every other text.
- `engine.js` has the rules, `ui.js` the screens, `art.js` picks the pictures from `img/`, `sound.js` the music and effects, `net.js` the phone connection.
- `preview.html` is a one-screen version with robot players.
- Phones talk straight to the TV over WebRTC. PeerJS's free public server only introduces them.
- `node tests/engine.test.js` checks the rules. There is no build step.

`peerjs.min.js` (PeerJS 1.5.5) and `qrcode.js` (qrcode-generator 1.4.4) are third-party, both MIT licensed. Fonts: Shrikhand, Anton and Archivo from Google Fonts.

The characters, places and backgrounds are 3D models written in Python for Blender, in `art/`. To render them again: `pip install bpy==5.3.1 pillow` (Python 3.13), then in `art/` run `mkdir out`, `python goose.py all`, `python players.py f 0:calm 0:happy 0:sad 1:calm ...` (players 0 to 7), `python places.py f beach zoo ...`, `python back.py f lobby quiz spy`, `python grade.py` (once) and `python conv.py`.
