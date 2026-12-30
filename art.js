/* Every picture in the game, drawn as SVG. */
(function (G) {
  const svg = (box, body, cls) => `<svg class="${cls || ''}" viewBox="${box}" aria-hidden="true">${body}</svg>`;
  const COLORS = ['#f0433a', '#2f7df6', '#ff9d1c', '#22a861', '#e84aa0', '#7a4fd6', '#12a5b0', '#8a5a34'];
  const extras = [
    c => `<circle cx="24" cy="26" r="13" fill="${c}"/><circle cx="76" cy="26" r="13" fill="${c}"/><circle cx="24" cy="26" r="6" fill="#fff6"/><circle cx="76" cy="26" r="6" fill="#fff6"/>`,
    c => `<path d="M20 44 22 8 46 28ZM80 44 78 8 54 28Z" fill="${c}"/>`,
    c => `<ellipse cx="36" cy="18" rx="9" ry="21" fill="${c}"/><ellipse cx="64" cy="18" rx="9" ry="21" fill="${c}"/><ellipse cx="36" cy="19" rx="4" ry="14" fill="#fff6"/><ellipse cx="64" cy="19" rx="4" ry="14" fill="#fff6"/>`,
    c => `<path d="M50 30V10" stroke="${c}" stroke-width="5"/><circle cx="50" cy="9" r="8" fill="#ffd23f"/>`,
    c => `<path d="M30 30Q14 24 16 6 30 10 42 26ZM70 30Q86 24 84 6 70 10 58 26Z" fill="#fff3d6"/>`,
    c => `<path d="M26 28 38 6 50 24 62 6 74 28Z" fill="${c}"/>`,
    c => `<path d="M50 28C42 8 60 2 58 14 72 4 74 18 58 26" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`,
    c => `<path d="M20 34Q50-6 80 34Z" fill="#1d1b3a"/><rect x="12" y="30" width="76" height="7" rx="3" fill="#1d1b3a"/>`
  ];
  function avatar(i, cls) {
    const c = COLORS[i % 8];
    return svg('0 0 100 100', `${extras[i % 8](c)}<rect x="12" y="24" width="76" height="72" rx="34" fill="${c}"/><circle cx="37" cy="54" r="10" fill="#fff"/><circle cx="63" cy="54" r="10" fill="#fff"/><circle cx="39" cy="55" r="5" fill="#1d1b3a"/><circle cx="61" cy="55" r="5" fill="#1d1b3a"/><path d="${i % 2 ? 'M38 73Q50 86 62 73Z' : 'M38 74Q50 84 62 74'}" fill="${i % 2 ? '#1d1b3a' : 'none'}" stroke="#1d1b3a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`, 'av ' + (cls || ''));
  }
  function goose(kind, cls) {
    const spy = kind === 'spy', coat = spy ? '#b98b52' : '#e5322d', dark = spy ? '#8c6434' : '#a81c22';
    const sparkle = spy ? '' : [[58, 214], [70, 238], [52, 246], [146, 216], [138, 240], [154, 248], [78, 256], [126, 258]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="#ffd23f"/>`).join('');
    const hat = spy
      ? `<path d="M74 40Q78 8 104 14 132 8 134 40Z" fill="#8c6434"/><path d="M74 34H134V42H74Z" fill="#1d1b3a"/><ellipse cx="104" cy="43" rx="50" ry="8" fill="#8c6434"/>`
      : `<rect x="80" y="-2" width="46" height="38" rx="3" fill="#1d1b3a"/><rect x="80" y="24" width="46" height="8" fill="#ffd23f"/><ellipse cx="103" cy="36" rx="38" ry="6" fill="#1d1b3a"/>`;
    return svg('10 -8 190 278', `
      <path d="M100 176C102 214 172 206 172 270H28C28 206 98 214 100 176Z" fill="${coat}"/>
      <path d="M78 200Q100 190 122 200L100 262Z" fill="#fff"/><path d="M78 200 100 262 62 224ZM122 200 100 262 138 224Z" fill="${dark}"/>${sparkle}
      <g class="g-head"><path d="M100 204C84 160 104 120 102 76" stroke="#fff" stroke-width="36" fill="none" stroke-linecap="round"/>
      <circle cx="104" cy="66" r="33" fill="#fff"/>
      <path class="g-low" d="M128 74Q152 82 168 76 154 98 126 86Z" fill="#d9660b"/><path d="M126 54Q152 48 182 70 154 80 126 77Z" fill="#ff8a1c"/>
      <circle cx="144" cy="62" r="2.5" fill="#a8480a"/>
      <circle cx="113" cy="58" r="10" fill="#1d1b3a"/><circle cx="116" cy="55" r="3.5" fill="#fff"/><path class="g-lid" d="M101 50Q113 40 125 50" stroke="#1d1b3a" stroke-width="5" fill="none" stroke-linecap="round"/>${hat}</g>
      <path d="M100 198 74 184V212ZM100 198 126 184V212Z" fill="${spy ? '#1d1b3a' : '#ffd23f'}"/><circle cx="100" cy="198" r="7" fill="${spy ? '#444' : '#e09b12'}"/>
      <path d="M152 262Q190 230 168 178" stroke="${coat}" stroke-width="26" fill="none" stroke-linecap="round"/><circle cx="168" cy="174" r="14" fill="#fff"/>
      ${spy ? '<circle cx="172" cy="140" r="21" fill="#bfe9ff" stroke="#1d1b3a" stroke-width="7"/><path d="M170 164V186" stroke="#1d1b3a" stroke-width="8" stroke-linecap="round"/>' : '<path d="M168 194 172 146" stroke="#444" stroke-width="9" stroke-linecap="round"/><circle cx="173" cy="136" r="13" fill="#1d1b3a"/><path d="M162 132H184M163 140H183" stroke="#777" stroke-width="2"/>'}`, 'goose ' + (cls || ''));
  }
  const R = (x, y, w, h, f, r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" rx="${r || 0}"/>`;
  const C = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const P = (d, f, s) => `<path d="${d}" fill="${f}" ${s || ''}/>`;
  const scenes = {
    beach: R(0, 0, 120, 90, '#7fd6f5') + C(98, 18, 11, '#ffd23f') + R(0, 44, 120, 22, '#1f8fc4') + P('M0 62Q30 54 60 62T120 60V90H0Z', '#f6d58f') + P('M44 80 56 34', 'none', 'stroke="#8a5a34" stroke-width="3"') + P('M26 44Q32 18 60 24 82 30 84 54Z', '#f0433a') + P('M46 48Q50 28 60 24 66 36 65 52Z', '#fff') + R(74, 74, 30, 7, '#2f7df6', 3),
    zoo: R(0, 0, 120, 90, '#a9e0b0') + R(0, 66, 120, 24, '#6fb36b') + P('M50 78V48H40L36 78ZM62 78V48H76L78 78Z', '#f2b134') + R(38, 40, 40, 22, '#f2b134', 9) + P('M64 46 76 8H88L80 52Z', '#f2b134') + P('M76 6H96Q102 14 92 18H78Z', '#f2b134') + C(88, 10, 2, '#1d1b3a') + C(50, 48, 4, '#a86518') + C(62, 54, 4, '#a86518') + C(78, 28, 3, '#a86518') + C(76, 40, 3, '#a86518') + [6, 22, 100, 114].map(x => R(x, 26, 4, 64, '#444', 2)).join('') + R(0, 34, 28, 4, '#444') + R(98, 34, 22, 4, '#444'),
    space: R(0, 0, 120, 90, '#14163a') + [[10, 12], [30, 24], [52, 8], [104, 20], [90, 8], [16, 52], [70, 18]].map(p => C(p[0], p[1], 1.5, '#fff')).join('') + P('M0 90Q60 52 120 90Z', '#2f9be0') + P('M34 80Q50 68 66 74 60 84 44 84Z', '#43b86b') + R(46, 34, 30, 16, '#e8ecf2', 5) + R(56, 26, 10, 32, '#c3cad6', 3) + R(10, 32, 30, 20, '#3f6fe0') + R(82, 32, 30, 20, '#3f6fe0') + P('M20 32V52M30 32V52M92 32V52M102 32V52M10 42H40M82 42H112', 'none', 'stroke="#bcd0ff" stroke-width="1.5"') + R(40, 40, 42, 3, '#c3cad6'),
    pirate: R(0, 0, 120, 90, '#f8b26a') + C(24, 24, 12, '#fff0c0') + R(0, 66, 120, 24, '#17708f') + P('M20 54H102L90 78H34Z', '#7a4a26') + R(56, 8, 4, 48, '#53301a') + P('M34 14H84Q92 32 84 48H34Q42 32 34 14Z', '#1d1b3a') + C(61, 28, 7, '#fff') + R(57, 32, 8, 6, '#fff', 2) + C(58, 28, 2, '#1d1b3a') + C(64, 28, 2, '#1d1b3a') + P('M0 74Q15 68 30 74T60 74 90 74 120 74V90H0Z', '#1f8fb4'),
    market: R(0, 0, 120, 90, '#fff0cf') + [10, 32].map(y => R(8, y + 14, 104, 4, '#b98b52') + ['#f0433a', '#22a861', '#ffb01c', '#2f7df6', '#e84aa0', '#22a861', '#f0433a'].map((c, i) => R(12 + i * 14, y, 10, 14, c, 2)).join('')).join('') + R(0, 74, 120, 16, '#d9c7a3') + P('M30 52H80L74 70H38ZM80 52 88 44H96', '#dfe5ec', 'stroke="#555" stroke-width="3"') + C(42, 78, 5, '#333') + C(70, 78, 5, '#333') + C(50, 48, 7, '#f0433a') + C(64, 47, 7, '#22a861'),
    castle: R(0, 0, 120, 90, '#b7dcf5') + P('M0 72Q60 50 120 72V90H0Z', '#5aa85c') + R(30, 38, 60, 40, '#a7a9b8') + R(18, 24, 20, 54, '#8d90a3') + R(82, 24, 20, 54, '#8d90a3') + P('M14 24 28 4 42 24ZM78 24 92 4 106 24Z', '#f0433a') + [32, 46, 60, 74].map(x => R(x, 32, 9, 8, '#a7a9b8')).join('') + P('M50 78V60Q60 46 70 60V78Z', '#53301a') + R(25, 36, 6, 10, '#1d1b3a', 3) + R(89, 36, 6, 10, '#1d1b3a', 3),
    dentist: R(0, 0, 120, 90, '#cdeee8') + R(0, 74, 120, 16, '#8fcfc4') + P('M34 14Q48 6 60 14 72 6 86 14 96 30 86 48 84 72 76 72 70 72 68 54 60 46 52 54 50 72 44 72 36 72 34 48 24 30 34 14Z', '#fff', 'stroke="#79b7ad" stroke-width="3"') + C(50, 30, 3, '#1d1b3a') + C(70, 30, 3, '#1d1b3a') + P('M50 39Q60 47 70 39', 'none', 'stroke="#1d1b3a" stroke-width="3" stroke-linecap="round"') + P('M96 74 106 30', 'none', 'stroke="#7d8896" stroke-width="4" stroke-linecap="round"') + C(107, 26, 7, '#e8f6ff') + P('M107 19A7 7 0 1 1 106.900 19', 'none', 'stroke="#7d8896" stroke-width="2"'),
    cinema: R(0, 0, 120, 90, '#3a1220') + P('M0 0H14V70H0ZM106 0H120V70H106Z', '#c4202c') + R(20, 8, 80, 42, '#fdf6de', 2) + C(60, 29, 12, '#ffd23f') + P('M56 22 68 29 56 36Z', '#1d1b3a') + [12, 38, 64, 90].map(x => R(x, 62, 20, 28, '#e5322d', 7)).join('') + C(48, 60, 8, '#1d1b3a') + C(74, 60, 8, '#1d1b3a')
  };
  const place = (id, cls) => svg('0 0 120 90', scenes[id] || '', 'scene ' + (cls || ''));
  const spyIcon = cls => svg('0 0 120 90', R(0, 0, 120, 90, '#0f3b44') + P('M22 90Q24 58 60 58T98 90Z', '#b98b52') + C(60, 44, 20, '#ffd9b0') + P('M36 32Q40 6 60 10 80 6 84 32Z', '#8c6434') + R(36, 26, 48, 7, '#1d1b3a') + `<ellipse cx="60" cy="33" rx="38" ry="5" fill="#8c6434"/>` + R(42, 38, 16, 11, '#1d1b3a', 4) + R(62, 38, 16, 11, '#1d1b3a', 4) + R(56, 41, 8, 3, '#1d1b3a') + P('M52 56Q60 59 68 54', 'none', 'stroke="#1d1b3a" stroke-width="2.500" stroke-linecap="round"'), 'scene ' + (cls || ''));
  G.Art = { avatar, goose, place, spyIcon, COLORS };
})(typeof window === 'undefined' ? globalThis : window);
