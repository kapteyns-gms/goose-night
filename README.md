# Goose Night

Party game for adults and teenagers: the TV is the screen, phones are the controllers.
Play it at https://kapteyns-gms.github.io/goose-night/

- `questions.js` holds the quiz questions, `data.js` the Spy places, the voting prompts and the host's jokes, `i18n.js` every other text, all in Polish and English.
- `voice/` holds the host's recorded lines, one file per sentence. After changing a sentence, run `python voice/make.py . 0 1`. It needs `pip install sherpa-onnx soundfile numpy`, `ffmpeg`, and the Supertonic 3 and Whisper small models from the sherpa-onnx releases unpacked in `dl/`. A sentence without a recording is read by the browser.
- `engine.js` has the rules, `ui.js` the screens, `fx.js` the particles, `art.js` picks the pictures from `img/`, `sound.js` the music and effects, `net.js` the phone connection.
- `preview.html` is a one-screen version with robot players.
- Phones talk straight to the TV over WebRTC. PeerJS's free public server only introduces them.
- `node tests/engine.test.js` checks the rules. There is no build step.

`peerjs.min.js` (PeerJS 1.5.5) and `qrcode.js` (qrcode-generator 1.4.4) are third-party, both MIT licensed. Fonts: Shrikhand, Anton and Archivo from Google Fonts.

The characters, places and backgrounds are 3D models written in Python for Blender, in `art/`. To render them again: `pip install bpy==5.3.1 pillow` (Python 3.13), then in `art/` run `mkdir out`, `python goose.py all`, `python players.py f 0:calm 0:happy 0:sad 1:calm ...` (players 0 to 7), `python places.py f beach zoo ...`, `python places3.py f plane casino ...`, `python icons.py f k_ice c_body cup ...`, `python ny.py`, `python back.py f lobby quiz spy`, `python grade.py` (once) and `python conv.py`.
