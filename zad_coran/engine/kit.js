// Flat-illustration kit (warm cream / maroon palette). Panel is 1080 x 1200.
const W = 1080, H = 1200;
const C = {
  cream: '#F3E8D6', maroon: '#6B1D1F', gold: '#C08A3E', olive: '#5E6B3B',
  sand1: '#EDD8B6', sand2: '#E4C79C', sand3: '#D9B484', sand4: '#CDA26F', sand5: '#C19160',
  rock1: '#D2B394', rock2: '#C09C7B', rock3: '#AA8463', rock4: '#946E50',
  wall: '#DFC398', wallSh: '#CCA97C', wallDk: '#B8936A', wood: '#7A4E2E', woodDk: '#5A3820',
  trunk: '#8E6644', trunkDk: '#76512F', leaf: '#748F4F', leaf2: '#5E7A41', leaf3: '#8AA35E',
  white: '#F8F4EC', whiteSh: '#E7DFD1', black: '#2B2522', blackSh: '#1E1A18',
  red: '#A8423A', brown: '#8B5E3C', green: '#55795A', navy: '#34405E'
};
let _uid = 0; const uid = p => `${p}${++_uid}`;
function rng(seed) { let s = seed * 9301 + 49297; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
const shade = (o = .1) => `fill="#000" opacity="${o}"`;

// ---------------------------------------------------------------- sky & nature
function sky(o) {
  const T = {
    day: [[0, C.cream], [.5, '#F1E0C4'], [1, '#EACFA6']],
    sunset: [[0, C.cream], [.38, '#F3D6AC'], [.72, '#EDB582'], [1, '#E4A070']],
    dawn: [[0, C.cream], [.5, '#EEDDCA'], [1, '#E9C6A9']],
    night: [[0, '#2C3754'], [.55, '#3F4A69'], [1, '#5E5F7C']],
    dusk: [[0, '#E9D8C4'], [.4, '#C9A9A0'], [.75, '#8D7C8E'], [1, '#5F6280']],
    interior: [[0, '#E9D5B6'], [1, '#DCC29C']],
  }[o.type || 'day'];
  const id = uid('sky');
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${T.map(s => `<stop offset="${s[0]}" stop-color="${s[1]}"/>`).join('')}</linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/>`;
}
function sunglow(o) {
  const id = uid('g'), r = o.r || 70, col = o.color || '#FFF0C4';
  return `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity=".95"/><stop offset=".35" stop-color="${col}" stop-opacity=".45"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs><circle cx="${o.x}" cy="${o.y}" r="${r * 3.6}" fill="url(#${id})"/>`;
}
function sun(o) { const r = o.r || 70; return `<circle cx="${o.x}" cy="${o.y}" r="${r}" fill="${o.color || '#F8D88F'}"/><circle cx="${o.x - r * .25}" cy="${o.y - r * .25}" r="${r * .55}" fill="#FFF" opacity=".18"/>`; }
function moon(o) {
  const r = o.r || 46, id = uid('m');
  return `<defs><mask id="${id}"><rect x="${o.x - r * 2}" y="${o.y - r * 2}" width="${r * 4}" height="${r * 4}" fill="#000"/><circle cx="${o.x}" cy="${o.y}" r="${r}" fill="#fff"/><circle cx="${o.x + r * .45}" cy="${o.y - r * .25}" r="${r * .88}" fill="#000"/></mask></defs><circle cx="${o.x}" cy="${o.y}" r="${r}" fill="#F6E6BE" mask="url(#${id})"/>`;
}
function stars(o) {
  const R = rng(o.seed || 3); let s = '';
  for (let i = 0; i < (o.n || 30); i++) {
    const x = R() * W, y = (o.y0 || 40) + R() * ((o.y1 || 560) - (o.y0 || 40)), r = 1.5 + R() * 3.2;
    if (R() < .3) { const k = r * 2.4; s += `<path d="M${x} ${y - k}Q${x} ${y} ${x + k} ${y}Q${x} ${y} ${x} ${y + k}Q${x} ${y} ${x - k} ${y}Q${x} ${y} ${x} ${y - k}Z" fill="#FBEFD0"/>`; }
    else s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#FBEFD0" opacity="${.6 + R() * .4}"/>`;
  }
  return s;
}
function cloud(o) {
  const s = o.s || 1, x = o.x, y = o.y, f = o.color || '#FBF4E7';
  return `<g transform="translate(${x} ${y}) scale(${s})" fill="${f}" opacity="${o.op || .92}"><ellipse cx="0" cy="0" rx="120" ry="34"/><circle cx="-40" cy="-22" r="42"/><circle cx="22" cy="-36" r="52"/><circle cx="74" cy="-14" r="34"/><ellipse cx="0" cy="8" rx="128" ry="22" fill="#000" opacity=".03"/></g>`;
}
function birds(o) { // two-frame flap: o.frame 0/1
  const R = rng(o.seed || 7); let s = '';
  for (let i = 0; i < (o.n || 3); i++) {
    const x = R() * 160, y = R() * 70, k = (o.s || 1) * (0.7 + R() * .5), up = (o.frame || 0) ? -1 : 1;
    s += `<path d="M${x - 18 * k} ${y - 6 * up * k}Q${x - 8 * k} ${y - 2 * up * k} ${x} ${y + 4 * k}Q${x + 8 * k} ${y - 2 * up * k} ${x + 18 * k} ${y - 6 * up * k}" stroke="${o.color || '#5B4636'}" stroke-width="${3.2 * k}" fill="none" stroke-linecap="round"/>`;
  }
  return `<g transform="translate(${o.x} ${o.y})">${s}</g>`;
}
function mountains(o) {
  const base = o.y || 760, col = o.color || C.rock2, R = rng(o.seed || 13), id = uid('mt');
  const prof = x => { let m = 0; for (const [px, h, w] of o.peaks) { const d = Math.abs(x - px) / (w / 2); if (d < 1) m = Math.max(m, h * Math.pow(1 - d * d, 0.9)); } return m; };
  const pts = []; for (let x = -60; x <= W + 60; x += 22) pts.push([x, base - prof(x) * (0.94 + R() * 0.1)]);
  let d = `M-60 ${H}L${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; d += `Q${pts[i][0]} ${pts[i][1]} ${mx} ${my}`; }
  d += `L${W + 60} ${H}Z`;
  let sh = '';
  for (const [px, h, w] of o.peaks) { // shaded right slopes with jagged inner edge
    const top = base - h; let p = `M${px} ${top - 4}`;
    for (let x = px; x <= px + w / 2 + 30; x += 22) p += `L${x} ${base - prof(x) + 2}`;
    p += `L${px + w * .08} ${base + 4}`;
    for (let k = 1; k <= 5; k++) { const t = 1 - k / 6; p += `L${px + w * .08 * t + (k % 2 ? -16 : 10) * t} ${top + (base - top) * t}`; }
    sh += `<path d="${p}Z" fill="#000" opacity=".11"/>`;
    sh += `<path d="M${px - 30} ${top + 34}Q${px - 8} ${top + 6} ${px + 2} ${top + 2}L${px - 6} ${top + 60}Q${px - 20} ${top + 46} ${px - 30} ${top + 34}Z" fill="#fff" opacity=".1"/>`;
  }
  return `<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><path d="${d}" fill="${col}"/><g clip-path="url(#${id})">${sh}</g>`;
}
function dune(o) {
  const R = rng(o.seed || 1), y = o.y, a = o.amp || 40; let d = `M-40 ${H}L-40 ${y}`;
  let x = -40; const n = o.n || 3, step = (W + 80) / n;
  for (let i = 0; i < n; i++) { const x2 = x + step, cy = y + (R() * 2 - 1) * a; d += `C${x + step * .35} ${cy - a * .8} ${x + step * .65} ${cy - a * .8} ${x2} ${y + (R() * 2 - 1) * a * .4}`; x = x2; }
  d += `L${W + 40} ${H}Z`;
  const ridge = o.ridge ? `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="3"/>` : '';
  return `<path d="${d}" fill="${o.color || C.sand3}"/>${ridge}`;
}
function ground(o) {
  const y = o.y, R = rng(o.seed || 5); let s = `<rect x="0" y="${y}" width="${W}" height="${H - y}" fill="${o.color || C.sand3}"/>`;
  for (let i = 0; i < (o.n || 18); i++) { const x = R() * W, yy = y + 20 + R() * (H - y - 30), w = 20 + R() * 60; s += `<path d="M${x} ${yy}h${w}" stroke="#000" stroke-opacity=".06" stroke-width="4" stroke-linecap="round"/>`; }
  return s;
}
function floor(o) { // interior floor with perspective lines
  const y = o.y; let s = `<rect x="0" y="${y}" width="${W}" height="${H - y}" fill="${o.color || '#C9A57A'}"/><rect x="0" y="${y}" width="${W}" height="10" fill="#000" opacity=".08"/>`;
  return s;
}
function palm(o) {
  const s = o.s || 1, h = 380, lean = o.lean || 0;
  const tx = lean * h, top = -h;
  let segs = '';
  for (let i = 1; i < 14; i++) { const t = i / 14, x = tx * t * t, y = -h * t, w = 15 - 5 * t; segs += `<path d="M${x - w} ${y}Q${x} ${y + 7} ${x + w} ${y}" stroke="${C.trunkDk}" stroke-width="3" fill="none" opacity=".7"/>`; }
  const trunk = `<path d="M-17 0C-16 ${-h * .4} ${tx * .3 - 13} ${-h * .75} ${tx - 9} ${top}L${tx + 9} ${top}C${tx * .3 + 13} ${-h * .75} 16 ${-h * .4} 17 0Z" fill="${C.trunk}"/>${segs}`;
  let fr = '';
  const angs = [-170, -140, -112, -80, -52, -24, 6, -96, -150, -36];
  angs.forEach((a, i) => {
    const L = 170 + (i % 3) * 24, col = [C.leaf, C.leaf2, C.leaf3][i % 3];
    fr += `<g transform="rotate(${a})"><path d="M0 0C${L * .3} -26 ${L * .7} -18 ${L} 26C${L * .66} 4 ${L * .3} 8 0 0Z" fill="${col}"/><path d="M0 0C${L * .3} -10 ${L * .66} -6 ${L * .98} 24" stroke="#000" stroke-opacity=".15" stroke-width="2" fill="none"/></g>`;
  });
  const dates = o.dates ? `<g fill="#B5652E"><circle cx="${tx - 14}" cy="${top + 22}" r="8"/><circle cx="${tx - 4}" cy="${top + 30}" r="8"/><circle cx="${tx + 8}" cy="${top + 22}" r="8"/><circle cx="${tx - 8}" cy="${top + 16}" r="7"/></g>` : '';
  return `<g transform="translate(${o.x} ${o.y}) scale(${o.flip ? -s : s} ${s})">${trunk}${dates}<g transform="translate(${tx} ${top})">${fr}<circle r="12" fill="${C.trunkDk}"/></g></g>`;
}
function bush(o) { const s = o.s || 1; return `<g transform="translate(${o.x} ${o.y}) scale(${s})"><ellipse cx="0" cy="-22" rx="52" ry="30" fill="${C.leaf2}"/><ellipse cx="-30" cy="-14" rx="34" ry="22" fill="${C.leaf}"/><ellipse cx="30" cy="-12" rx="30" ry="20" fill="${C.leaf3}"/></g>`; }
function rocks(o) { const s = o.s || 1; return `<g transform="translate(${o.x} ${o.y}) scale(${s})"><path d="M-60 0Q-58 -40 -20 -46Q20 -52 40 -26Q62 -8 60 0Z" fill="${C.rock3}"/><path d="M10 -48Q40 -30 60 0L20 0Z" ${shade(.12)}/><path d="M40 0Q46 -26 76 -24Q96 -20 98 0Z" fill="${C.rock2}"/></g>`; }

// ---------------------------------------------------------------- architecture
function house(o) {
  const { x, y } = o, w = o.w || 220, h = o.h || 200, d = o.depth ?? 34, col = o.color || C.wall;
  let s = `<g transform="translate(${x} ${y})">`;
  s += `<rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="${col}"/>`;
  if (d) s += `<path d="M${w / 2} ${-h}l${d} ${-d * .35}v${h}l${-d} ${d * .35}Z" fill="${col}"/><path d="M${w / 2} ${-h}l${d} ${-d * .35}v${h}l${-d} ${d * .35}Z" ${shade(.16)}/>`;
  // parapet
  const n = Math.max(3, Math.round(w / 34));
  for (let i = 0; i < n; i++) { const px = -w / 2 + (i + .5) * (w / n) - 7; s += `<rect x="${px}" y="${-h - 14}" width="14" height="16" rx="3" fill="${col}"/>`; }
  s += `<rect x="${-w / 2}" y="${-h}" width="${w}" height="8" ${shade(.08)}/>`;
  // spouts
  s += `<rect x="${-w / 2 + 18}" y="${-h + 10}" width="22" height="7" rx="2" fill="${C.wood}"/>`;
  if (o.door !== false) { const dw = o.dw || 58, dx = o.doorX ?? 0; s += `<path d="M${dx - dw / 2} 0V${-86}Q${dx - dw / 2} ${-dw / 2 - 98} ${dx} ${-dw / 2 - 98}Q${dx + dw / 2} ${-dw / 2 - 98} ${dx + dw / 2} ${-86}V0Z" fill="${o.open ? '#3A2618' : C.wood}"/><path d="M${dx} ${-dw / 2 - 98}V0" stroke="${C.woodDk}" stroke-width="3"/>${o.open ? '' : `<circle cx="${dx + 9}" cy="-52" r="3.5" fill="${C.gold}"/><circle cx="${dx - 9}" cy="-52" r="3.5" fill="${C.gold}"/>`}<rect x="${dx - dw / 2 - 8}" y="-6" width="${dw + 16}" height="8" fill="${C.wallDk}"/>`; }
  for (const wx of (o.windows || [-w * .3, w * .3])) s += `<rect x="${wx - 15}" y="${-h * .72}" width="30" height="36" rx="4" fill="#4A2F1E"/><rect x="${wx - 19}" y="${-h * .72 + 34}" width="38" height="6" fill="${C.wood}"/>`;
  // brick hints
  const R = rng(o.seed || 11);
  for (let i = 0; i < 6; i++) s += `<rect x="${-w / 2 + R() * (w - 40)}" y="${-h + 30 + R() * (h - 60)}" width="${18 + R() * 14}" height="7" rx="2" ${shade(.05)}/>`;
  return s + `</g>`;
}
function oldMosque(o) {
  const { x, y } = o, w = o.w || 520, h = o.h || 170;
  let s = `<g transform="translate(${x} ${y})"><rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="${C.wall}"/><rect x="${-w / 2}" y="${-h}" width="${w}" height="10" ${shade(.08)}/>`;
  s += `<path d="M${-w / 2 - 10} ${-h}h${w + 20}l-14 -16h${-w + 8}Z" fill="#9C7A4E"/>`; // palm-frond roof edge
  for (let i = 0; i < 26; i++) s += `<path d="M${-w / 2 - 6 + i * (w + 12) / 25} ${-h - 2}l-5 10" stroke="#7E6038" stroke-width="3"/>`;
  const n = o.arches || 5;
  for (let i = 0; i < n; i++) { const ax = -w / 2 + (i + .5) * w / n; s += `<path d="M${ax - 30} 0V-70Q${ax - 30} -116 ${ax} -116Q${ax + 30} -116 ${ax + 30} -70V0Z" fill="#5B3F2A"/><rect x="${ax - 6}" y="-112" width="12" height="112" fill="${C.trunk}" opacity=".85"/>`; }
  return s + `</g>`;
}
function haram(o) { // modern arcade + minarets background around the Kaaba
  const y = o.y || 640; let s = `<rect x="0" y="${y - 150}" width="${W}" height="170" fill="#E9DFCE"/><rect x="0" y="${y - 150}" width="${W}" height="14" fill="#D9CCB6"/>`;
  for (let i = 0; i < 14; i++) { const ax = i * 80 + 20; s += `<path d="M${ax} ${y + 20}V${y - 60}Q${ax} ${y - 104} ${ax + 30} ${y - 104}Q${ax + 60} ${y - 104} ${ax + 60} ${y - 60}V${y + 20}Z" fill="#CDBFA7"/>`; }
  for (const mx of (o.minarets || [90, 990])) s += `<rect x="${mx - 16}" y="${y - 430}" width="32" height="300" fill="#EFE7DA"/><rect x="${mx - 22}" y="${y - 340}" width="44" height="14" fill="#DCCFB9"/><rect x="${mx - 22}" y="${y - 250}" width="44" height="14" fill="#DCCFB9"/><path d="M${mx - 16} ${y - 430}Q${mx} ${y - 480} ${mx + 16} ${y - 430}Z" fill="#CBB48A"/><path d="M${mx} ${y - 480}v-26" stroke="${C.gold}" stroke-width="4"/><circle cx="${mx}" cy="${y - 510}" r="5" fill="${C.gold}"/>`;
  return s;
}
function mataf(o) {
  const y = o.y || 800; let s = `<rect x="0" y="${y - 160}" width="${W}" height="${H - y + 160}" fill="#EEE9E1"/>`;
  for (let i = 0; i < 5; i++) s += `<ellipse cx="540" cy="${y + 40}" rx="${180 + i * 120}" ry="${60 + i * 50}" fill="none" stroke="#D9D2C6" stroke-width="3"/>`;
  return s;
}
function kaaba(o) {
  const { x, y } = o, s = o.s || 1;
  return `<g transform="translate(${x} ${y}) scale(${s})">
  <ellipse cx="20" cy="6" rx="190" ry="24" fill="#000" opacity=".12"/>
  <path d="M-140 0V-280L120 -280V0Z" fill="#1E1A18"/>
  <path d="M120 -280L190 -300V-22L120 0Z" fill="#141110"/>
  <path d="M-140 -280L-70 -300L190 -300L120 -280Z" fill="#2E2826"/>
  <path d="M-140 -232H120V-212H-140Z" fill="#C9A24D"/><path d="M120 -232L190 -252V-232L120 -212Z" fill="#A8863C"/>
  <path d="M-128 -228H108" stroke="#E8CB82" stroke-width="2" stroke-dasharray="10 6"/>
  <rect x="38" y="-176" width="54" height="120" rx="3" fill="#C9A24D"/><rect x="44" y="-170" width="42" height="108" fill="none" stroke="#8F6F2C" stroke-width="2"/>
  <path d="M-140 -10H120L190 -30V-22L120 0H-140Z" fill="#CFC6B8"/></g>`;
}
function interior(o) {
  const y = o.floorY || 860, col = o.color || '#E2C79F';
  let s = `<rect width="${W}" height="${y}" fill="${col}"/><rect width="${W}" height="${y}" fill="url(#none)"/>`;
  for (const ax of (o.niches || [])) s += `<path d="M${ax - 70} ${y - 90}V${y - 380}Q${ax - 70} ${y - 470} ${ax} ${y - 470}Q${ax + 70} ${y - 470} ${ax + 70} ${y - 380}V${y - 90}Z" ${shade(.07)}/>`;
  s += `<rect x="0" y="${y - 60}" width="${W}" height="60" ${shade(.05)}/>`;
  s += `<rect x="0" y="${y}" width="${W}" height="${H - y}" fill="${o.floor || '#B88E63'}"/><rect x="0" y="${y}" width="${W}" height="8" ${shade(.12)}/>`;
  return s;
}
function windowArch(o) { // night window with crescent & stars
  const { x, y } = o, w = o.w || 200, h = o.h || 300, id = uid('wn');
  return `<g transform="translate(${x} ${y})"><defs><clipPath id="${id}"><path d="M${-w / 2} 0V${-h + w / 2}Q${-w / 2} ${-h} 0 ${-h}Q${w / 2} ${-h} ${w / 2} ${-h + w / 2}V0Z"/></clipPath></defs>
  <path d="M${-w / 2 - 16} 10V${-h + w / 2}Q${-w / 2 - 16} ${-h - 16} 0 ${-h - 16}Q${w / 2 + 16} ${-h - 16} ${w / 2 + 16} ${-h + w / 2}V10Z" fill="${C.wood}"/>
  <g clip-path="url(#${id})"><rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="${o.day ? '#EBCB98' : '#2E3956'}"/>${o.day ? `<circle cx="20" cy="${-h * .55}" r="40" fill="#F8D88F"/>` : moon({ x: 30, y: -h * .62, r: 26 }) + stars({ n: 9, seed: 4, y0: -h, y1: -40 }).replace(/(\d+\.?\d*)( cy=)/g, '$1$2')}</g>
  <path d="M0 ${-h}V0M${-w / 2} ${-h * .45}H${w / 2}" stroke="${C.wood}" stroke-width="8"/><rect x="${-w / 2 - 26}" y="4" width="${w + 52}" height="14" rx="3" fill="${C.woodDk}"/></g>`;
}
function lantern(o) {
  const { x, y } = o, s = o.s || 1;
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 ${-(o.chain || 200)}V-60" stroke="#5A4030" stroke-width="3"/><path d="M-26 -60H26L36 -40H-36Z" fill="#8F6A2E"/><path d="M-30 -40H30L24 40H-24Z" fill="#F4C66B"/><path d="M-30 -40H30L24 40H-24Z" fill="none" stroke="#8F6A2E" stroke-width="5"/><path d="M0 -40V40M-27 0H27" stroke="#8F6A2E" stroke-width="3"/><path d="M-24 40H24L14 58H-14Z" fill="#8F6A2E"/></g>`;
}
function glow(o) { // soft warm light blob
  const id = uid('gl'), r = o.r || 160, col = o.color || '#FFD58A';
  return `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${o.op || .75}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs><circle cx="${o.x}" cy="${o.y}" r="${r}" fill="url(#${id})"/>`;
}
function rays(o) {
  const id = uid('ry'); let s = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF3D2" stop-opacity=".75"/><stop offset="1" stop-color="#FFF3D2" stop-opacity="0"/></linearGradient></defs>`;
  const cx = o.x ?? 540, cy = o.y ?? -40;
  for (let i = 0; i < (o.n || 7); i++) { const a = -32 + i * (64 / ((o.n || 7) - 1)), r = (o.len || 1100), rad = a * Math.PI / 180, w = 0.045; const x1 = cx + Math.sin(rad - w) * r, y1 = cy + Math.cos(rad - w) * r, x2 = cx + Math.sin(rad + w) * r, y2 = cy + Math.cos(rad + w) * r; s += `<path d="M${cx} ${cy}L${x1} ${y1}L${x2} ${y2}Z" fill="url(#${id})"/>`; }
  return s;
}
function rug(o) {
  const { x, y } = o, w = o.w || 380, h = o.h || 90;
  return `<g transform="translate(${x} ${y})"><path d="M${-w / 2 + 40} ${-h / 2}H${w / 2 - 40}L${w / 2} ${h / 2}H${-w / 2}Z" fill="${o.color || '#9E3B32'}"/><path d="M${-w / 2 + 58} ${-h / 2 + 12}H${w / 2 - 58}L${w / 2 - 26} ${h / 2 - 12}H${-w / 2 + 26}Z" fill="none" stroke="${C.gold}" stroke-width="4"/><path d="M-30 0L0 -18L30 0L0 18Z" fill="${C.gold}"/></g>`;
}
function tent(o) {
  const { x, y } = o, w = o.w || 420;
  return `<g transform="translate(${x} ${y})"><path d="M${-w / 2} 0L${-w / 2 + 20} -120Q${-w / 4} -190 0 -190Q${w / 4} -190 ${w / 2 - 20} -120L${w / 2} 0Z" fill="#4A3A30"/><path d="M${-w / 2 + 20} -120Q${-w / 4} -190 0 -190Q${w / 4} -190 ${w / 2 - 20} -120" stroke="#6B584A" stroke-width="10" fill="none"/><path d="M-80 0V-130H80V0Z" fill="#2A201A"/><path d="M-80 -130H80" stroke="#8B6B4A" stroke-width="6"/><path d="M${-w / 2 + 20} -120L${-w / 2 - 30} 0M${w / 2 - 20} -120L${w / 2 + 30} 0" stroke="#6B584A" stroke-width="3"/>${[-150, -110, 110, 150].map(i => `<path d="M${i} -150V0" stroke="#000" stroke-opacity=".15" stroke-width="3"/>`).join('')}</g>`;
}
function camel(o) {
  const s = o.s || 1, c = '#C99A63', c2 = '#B4844F';
  return `<g transform="translate(${o.x} ${o.y}) scale(${o.flip ? -s : s} ${s})">
  <path d="M-70 -150L-74 -4M-40 -150L-34 -4M60 -150L54 -4M84 -150L92 -4" stroke="${c2}" stroke-width="16" stroke-linecap="round"/>
  <path d="M-90 -150Q-100 -200 -60 -215Q-30 -280 10 -230Q50 -290 90 -215Q120 -200 110 -150Q20 -126 -90 -150Z" fill="${c}"/>
  <path d="M100 -180Q150 -190 160 -250Q165 -290 190 -292Q218 -294 222 -276Q224 -262 200 -262Q186 -260 184 -232Q176 -170 110 -150Z" fill="${c}"/>
  <ellipse cx="206" cy="-280" rx="22" ry="14" fill="${c}"/><circle cx="210" cy="-284" r="2.5" fill="#3a2a1a"/>
  <path d="M-92 -160Q-110 -150 -112 -110" stroke="${c2}" stroke-width="6" fill="none" stroke-linecap="round"/>
  ${o.saddle !== false ? `<path d="M-40 -214Q10 -238 56 -214L50 -160Q8 -150 -34 -160Z" fill="${C.red}"/><path d="M-36 -168Q8 -158 50 -168" stroke="${C.gold}" stroke-width="5" fill="none"/>` : ''}
  </g>`;
}
function sheep(o) {
  const s = o.s || 1, f = o.flip ? -1 : 1;
  return `<g transform="translate(${o.x} ${o.y}) scale(${f * s} ${s})"><path d="M-28 -24V0M-12 -24V0M14 -24V0M28 -24V0" stroke="#4A3B32" stroke-width="7" stroke-linecap="round"/><g fill="#F3EEE4"><circle cx="-26" cy="-46" r="22"/><circle cx="0" cy="-54" r="25"/><circle cx="26" cy="-46" r="22"/><ellipse cx="0" cy="-34" rx="44" ry="20"/></g><ellipse cx="4" cy="-26" rx="40" ry="8" fill="#000" opacity=".07"/><ellipse cx="50" cy="-50" rx="14" ry="18" fill="#4A3B32" transform="rotate(-20 50 -50)"/><ellipse cx="40" cy="-60" rx="8" ry="4" fill="#3A2D26" transform="rotate(-30 40 -60)"/></g>`;
}
function flock(o) {
  const R = rng(o.seed || 21); let s = ''; const pts = [];
  for (let i = 0; i < (o.n || 12); i++) pts.push([o.x0 + R() * (o.x1 - o.x0), o.y0 + R() * (o.y1 - o.y0), R() < .5]);
  pts.sort((a, b) => a[1] - b[1]);
  for (const p of pts) { const sc = (o.s || .7) * (0.75 + .5 * (p[1] - o.y0) / Math.max(1, o.y1 - o.y0)); s += sheep({ x: p[0], y: p[1], s: sc, flip: p[2] }); }
  return s;
}
function bubble(o) {
  const { x, y } = o, fs = o.fs || 34, txt = o.text || '';
  const w = o.w || Math.max(120, txt.length * fs * .52 + 50), h = fs * 1.9;
  const tail = o.tail === 'left' ? `M${-w / 2 + 30} ${h / 2 - 2}l-18 26l40 -26Z` : o.tail === 'none' ? '' : `M${w / 2 - 30} ${h / 2 - 2}l18 26l-40 -26Z`;
  return `<g transform="translate(${x} ${y})"><rect x="${-w / 2 + 4}" y="${-h / 2 + 6}" width="${w}" height="${h}" rx="${h / 2}" fill="#000" opacity=".08"/><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${h / 2}" fill="#FFFDF8" stroke="${o.stroke || '#C9B596'}" stroke-width="3"/>${tail ? `<path d="${tail}" fill="#FFFDF8"/>` : ''}<text x="0" y="${fs * .36}" text-anchor="middle" font-family="Naskh" font-weight="700" font-size="${fs}" direction="rtl" fill="${o.color || C.maroon}">${txt}</text></g>`;
}
function label(o) { // pill tag inside scene
  const fs = o.fs || 30, w = o.w || 200, h = fs * 1.8;
  return `<g transform="translate(${o.x} ${o.y})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${h / 2}" fill="${o.bg || '#FFFDF8'}" stroke="${o.stroke || C.gold}" stroke-width="3"/><text x="0" y="${fs * .36}" text-anchor="middle" font-family="Naskh" font-weight="700" font-size="${fs}" direction="rtl" fill="${o.color || C.maroon}">${o.text}</text></g>`;
}
function coins(o) { const s = o.s || 1; let c = ''; const R = rng(o.seed || 9); for (let i = 0; i < (o.n || 9); i++) { const x = (R() - .5) * 90, y = -R() * 40 - (i > 5 ? 20 : 0); c += `<ellipse cx="${x}" cy="${y}" rx="18" ry="7" fill="#C9A24D"/><ellipse cx="${x}" cy="${y - 3}" rx="18" ry="7" fill="#E6C46C"/>`; } return `<g transform="translate(${o.x} ${o.y}) scale(${s})">${c}</g>`; }
function bag(o) { const s = o.s || 1; return `<g transform="translate(${o.x} ${o.y}) scale(${s})"><path d="M-40 0Q-56 -50 -22 -78L22 -78Q56 -50 40 0Z" fill="#B48A55"/><path d="M-22 -78Q0 -92 22 -78L16 -70H-16Z" fill="#8E6A3C"/><path d="M-18 -72H18" stroke="${C.maroon}" stroke-width="5"/><path d="M-10 -40H10M0 -52V-28" stroke="#8E6A3C" stroke-width="4"/></g>`; }
function bowl(o) { const s = o.s || 1; return `<g transform="translate(${o.x} ${o.y}) scale(${s})"><g fill="#8A3F22"><ellipse cx="-24" cy="-36" rx="12" ry="8"/><ellipse cx="0" cy="-40" rx="12" ry="8"/><ellipse cx="22" cy="-36" rx="12" ry="8"/><ellipse cx="-10" cy="-46" rx="11" ry="7"/><ellipse cx="12" cy="-47" rx="11" ry="7"/></g><path d="M-56 -36Q-50 0 0 0Q50 0 56 -36Z" fill="#9C6A3E"/><path d="M-56 -36H56" stroke="#7A4E2C" stroke-width="5"/></g>`; }
function cloth(o) { const s = o.s || 1; return `<g transform="translate(${o.x} ${o.y}) scale(${s})"><path d="M-60 0L-50 -40H50L60 0Z" fill="${o.color || '#E9E0CC'}"/><path d="M-50 -40H50" stroke="${C.gold}" stroke-width="5"/><path d="M-56 -16H56" stroke="#000" stroke-opacity=".08" stroke-width="4"/><path d="M-50 -40Q-30 -56 0 -48Q30 -56 50 -40" fill="${o.color || '#E9E0CC'}"/></g>`; }
function book(o) { const s = o.s || 1; return `<g transform="translate(${o.x} ${o.y}) scale(${s})"><path d="M-60 0L0 -40L60 0M-60 0L0 30L60 0" stroke="${C.wood}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M-64 -40Q-32 -54 0 -40Q32 -54 64 -40L58 -96Q30 -108 0 -96Q-30 -108 -58 -96Z" fill="#F6EEDC"/><path d="M0 -96V-40" stroke="#C9B596" stroke-width="3"/><path d="M-64 -40Q-32 -54 0 -40Q32 -54 64 -40" stroke="${C.green}" stroke-width="6" fill="none"/></g>`; }
function stamp(o) { return `<g transform="translate(${o.x} ${o.y}) rotate(${o.rot || -8})"><circle r="${o.r || 90}" fill="#FFFDF8" stroke="${C.maroon}" stroke-width="6"/><circle r="${(o.r || 90) - 12}" fill="none" stroke="${C.maroon}" stroke-width="2"/><text y="-6" text-anchor="middle" font-family="Naskh" font-weight="700" font-size="${o.fs || 40}" fill="${C.maroon}" direction="rtl">${o.l1 || ''}</text><text y="${(o.fs || 40) + 4}" text-anchor="middle" font-family="Naskh" font-weight="700" font-size="${o.fs || 40}" fill="${C.maroon}" direction="rtl">${o.l2 || ''}</text></g>`; }

// ---------------------------------------------------------------- people (faceless)
const OUT = {
  bedouin: { robe: C.white, head: 'ghutra', hc: C.white, beard: '#3B2A20', skin: C.wall && '#D9A57B' },
  bedouin2: { robe: '#E8DCC4', head: 'ghutra', hc: '#F4EFE6', check: true, beard: '#3B2A20', skin: '#C98E64' },
  man: { robe: '#D9C3A0', head: 'turban', hc: '#F1E9D8', beard: '#3B2A20', skin: '#D9A57B' },
  elder: { robe: C.white, bisht: '#7A5536', head: 'turban', hc: C.white, beard: '#F2EFEA', skin: '#D9A57B' },
  rich: { robe: C.white, bisht: '#3A2C24', trim: C.gold, head: 'ghutra', hc: C.white, check: true, beard: '#2B201A', skin: '#D9A57B' },
  poor: { robe: '#A3927C', head: 'wrap', hc: '#C9B89D', beard: '#3B2A20', skin: '#B9845C', patches: true },
  traveler: { robe: '#B99A72', bisht: '#6E553E', head: 'ghutra', hc: '#E9DFCC', beard: '#3B2A20', skin: '#C98E64' },
  woman: { robe: C.black, head: 'hijab', hc: C.black, skin: '#D9A57B', female: true },
  woman2: { robe: '#6A3A34', head: 'hijab', hc: '#E7D9C2', skin: '#D9A57B', female: true },
  woman3: { robe: '#4E5A47', head: 'hijab', hc: '#3A4236', skin: '#C98E64', female: true },
  child: { robe: C.white, head: 'kufi', hc: C.white, skin: '#D9A57B' },
  child2: { robe: '#D7C6A6', head: 'none', hair: '#3B2A20', skin: '#C98E64' },
};
function person(o) {
  const st = Object.assign({}, OUT[o.outfit || 'bedouin'], o.style || {});
  const pose = o.pose || 'stand', s = o.s || 1, flip = o.flip ? -1 : 1;
  const sit = pose === 'sit', off = sit ? 72 : 0;
  const sy = -232 + off, hy = -262 + off;
  const robe = st.robe, sk = st.skin || '#D9A57B';
  let b = '';
  b += `<ellipse cx="0" cy="2" rx="${sit ? 100 : 66}" ry="10" fill="#000" opacity=".12"/>`;
  if (pose === 'sujud') {
    b += `<path d="M-96 0C-100 -70 -40 -120 16 -108C64 -98 84 -54 96 0Z" fill="${robe}"/><path d="M20 -108C64 -98 84 -54 96 0H40Z" ${shade(.07)}/><ellipse cx="-92" cy="-4" rx="16" ry="7" fill="#3A2A1E"/>`;
    b += `<circle cx="104" cy="-18" r="24" fill="${sk}"/>` + headwear(st, 104, -18, .82, true);
    return `<g transform="translate(${o.x} ${o.y}) scale(${flip * s} ${s})">${b}</g>`;
  }
  if (!sit) b += `<ellipse cx="-22" cy="0" rx="17" ry="6" fill="#3A2A1E"/><ellipse cx="${pose === 'walk' ? 34 : 22}" cy="0" rx="17" ry="6" fill="#3A2A1E"/>`;
  if (sit) b += `<path d="M-98 -8Q-104 -46 -60 -50L60 -50Q104 -46 98 -8Q92 2 62 2L-62 2Q-92 2 -98 -8Z" fill="${robe}"/><path d="M-98 -8Q-92 2 -62 2L62 2Q92 2 98 -8Q60 -14 0 -14Q-60 -14 -98 -8Z" ${shade(.1)}/><ellipse cx="-74" cy="-2" rx="16" ry="6" fill="#3A2A1E"/><ellipse cx="74" cy="-2" rx="16" ry="6" fill="#3A2A1E"/>`;
  const bot = sit ? -24 : 2, wb = st.female ? 76 : 68;
  b += `<path d="M-44 ${sy}C-58 ${sy + 2} -62 ${sy + 20} -62 ${sy + 36}L${-wb} ${bot - 8}Q${-wb} ${bot} ${-wb + 10} ${bot}L${wb - 10} ${bot}Q${wb} ${bot} ${wb} ${bot - 8}L62 ${sy + 36}C62 ${sy + 20} 58 ${sy + 2} 44 ${sy}Z" fill="${robe}"/>`;
  b += `<path d="M10 ${sy}L44 ${sy}C58 ${sy + 2} 62 ${sy + 20} 62 ${sy + 36}L${wb} ${bot - 8}Q${wb} ${bot} ${wb - 10} ${bot}L20 ${bot}Z" ${shade(.07)}/>`;
  if (!st.female && !st.bisht) b += `<path d="M0 ${sy + 4}V${sy + 80}" stroke="#000" stroke-opacity=".1" stroke-width="3"/>`;
  if (st.patches) b += `<rect x="-40" y="${sy + 110}" width="22" height="20" rx="3" fill="#8C7A64"/><rect x="18" y="${sy + 170}" width="20" height="18" rx="3" fill="#B7A68E"/>`;
  if (st.bisht) {
    b += `<path d="M-46 ${sy - 2}C-62 ${sy} -66 ${sy + 20} -66 ${sy + 36}L${-wb - 6} ${bot - 6}L-26 ${bot - 6}L-14 ${sy + 2}Z" fill="${st.bisht}"/><path d="M46 ${sy - 2}C62 ${sy} 66 ${sy + 20} 66 ${sy + 36}L${wb + 6} ${bot - 6}L26 ${bot - 6}L14 ${sy + 2}Z" fill="${st.bisht}"/>`;
    if (st.trim) b += `<path d="M-14 ${sy + 2}L-26 ${bot - 6}M14 ${sy + 2}L26 ${bot - 6}" stroke="${st.trim}" stroke-width="5"/>`;
  }
  // arms
  const arm = (side, pts, palm) => {
    const [sx, sy2] = [side * 46, sy + 26];
    const col = st.bisht || robe;
    let a = `<path d="M${sx} ${sy2}Q${pts[0][0]} ${pts[0][1]} ${pts[1][0]} ${pts[1][1]}" stroke="${col}" stroke-width="26" fill="none" stroke-linecap="round"/><path d="M${sx} ${sy2}Q${pts[0][0]} ${pts[0][1]} ${pts[1][0]} ${pts[1][1]}" stroke="#000" stroke-opacity=".06" stroke-width="26" fill="none" stroke-linecap="round"/>`;
    a += palm ? `<ellipse cx="${pts[1][0]}" cy="${pts[1][1] - 10}" rx="11" ry="15" fill="${sk}"/>` : `<circle cx="${pts[1][0]}" cy="${pts[1][1] + 4}" r="11" fill="${sk}"/>`;
    return a;
  };
  const A = {
    stand: [[-1, [[-62, sy + 90], [-56, sy + 142]]], [1, [[62, sy + 90], [56, sy + 142]]]],
    walk: [[-1, [[-64, sy + 86], [-44, sy + 138]]], [1, [[66, sy + 80], [70, sy + 132]]]],
    dua: [[-1, [[-70, sy + 92], [-32, sy + 50]], 1], [1, [[70, sy + 92], [32, sy + 50]], 1]],
    give: [[-1, [[-62, sy + 90], [-56, sy + 142]]], [1, [[84, sy + 50], [124, sy + 60]]]],
    ask: [[-1, [[-62, sy + 90], [-56, sy + 142]]], [1, [[78, sy + 96], [108, sy + 86]], 1]],
    point: [[-1, [[-62, sy + 90], [-56, sy + 142]]], [1, [[86, sy + 10], [120, sy - 36]]]],
    hug: [[-1, [[-40, sy + 80], [10, sy + 84]]], [1, [[40, sy + 80], [-6, sy + 92]]]],
    sad: [[-1, [[-50, sy + 60], [-14, sy + 0]]], [1, [[62, sy + 90], [56, sy + 142]]]],
    sit: [[-1, [[-66, sy + 70], [-34, sy + 128]]], [1, [[66, sy + 70], [34, sy + 128]]]],
    sitdua: [[-1, [[-70, sy + 92], [-32, sy + 50]], 1], [1, [[70, sy + 92], [32, sy + 50]], 1]],
    carry: [[-1, [[-62, sy + 90], [-56, sy + 142]]], [1, [[64, sy + 40], [40, sy - 2]]]],
  }[o.arms || pose] || [];
  const armsBack = pose === 'carry' ? '' : '';
  // neck + head
  let head = `<rect x="-10" y="${hy + 22}" width="20" height="16" fill="${sk}"/><rect x="-10" y="${hy + 22}" width="20" height="16" ${shade(.12)}/>`;
  head += `<circle cx="0" cy="${hy}" r="30" fill="${sk}"/>`;
  if (st.beard && !st.female) head += `<path d="M-26 ${hy + 6}C-27 ${hy + 30} -12 ${hy + 39} 0 ${hy + 39}C12 ${hy + 39} 27 ${hy + 30} 26 ${hy + 6}C20 ${hy + 18} 10 ${hy + 21} 0 ${hy + 21}C-10 ${hy + 21} -20 ${hy + 18} -26 ${hy + 6}Z" fill="${st.beard}"/>`;
  head += headwear(st, 0, hy, 1);
  let item = '';
  if (o.hold === 'bag') item = bag({ x: 136, y: sy + 100, s: .6 });
  if (o.hold === 'cloth') item = cloth({ x: 136, y: sy + 72, s: .6 });
  if (o.hold === 'bowl') item = bowl({ x: 136, y: sy + 76, s: .6 });
  if (o.hold === 'coin') item = `<circle cx="126" cy="${sy + 56}" r="10" fill="#E6C46C" stroke="#C9A24D" stroke-width="3"/>`;
  if (o.hold === 'sword') item = `<path d="M-34 ${sy + 118}L30 ${sy + 222}" stroke="#4A3020" stroke-width="12" stroke-linecap="round"/><path d="M-44 ${sy + 104}L-30 ${sy + 124}" stroke="${C.gold}" stroke-width="8" stroke-linecap="round"/><path d="M-52 ${sy + 118}L-24 ${sy + 104}" stroke="${C.gold}" stroke-width="6" stroke-linecap="round"/>`;
  if (o.hold === 'staff') item = `<path d="M-60 ${sy + 120}L-64 0" stroke="${C.wood}" stroke-width="8" stroke-linecap="round"/>`;
  if (o.hold === 'sack') item = `<path d="M10 ${sy - 10}Q60 ${sy - 60} 96 ${sy - 10}Q110 ${sy + 50} 60 ${sy + 70}Q10 ${sy + 60} 10 ${sy - 10}Z" fill="#B99A6A"/><path d="M30 ${sy - 30}Q60 ${sy - 20} 86 ${sy - 30}" stroke="#8E7448" stroke-width="5" fill="none"/>`;
  const armsSvg = A.map(a => arm(a[0], a[1], a[2])).join('');
  return `<g transform="translate(${o.x} ${o.y}) scale(${flip * s} ${s})">${b}${pose === 'carry' ? item : ''}${head}${armsSvg}${pose !== 'carry' ? item : ''}</g>`;
}
function headwear(st, x, y, k, side) {
  const hc = st.hc || C.white;
  const g = inner => `<g transform="translate(${x} ${y}) scale(${k})">${inner}</g>`;
  if (st.head === 'ghutra') {
    let s = `<path d="M-34 4C-36 -40 -18 -44 0 -44C18 -44 36 -40 34 4L40 44C44 56 52 62 58 66L36 62C30 48 28 26 27 10C18 -2 -18 -2 -27 10C-28 26 -30 48 -36 62L-58 66C-52 62 -44 56 -40 44Z" fill="${hc}"/>`;
    if (st.check) s += `<path d="M-30 -20H30M-32 -4H32M-20 -40V0M0 -44V-4M20 -40V0" stroke="${C.red}" stroke-opacity=".55" stroke-width="3"/>`;
    s += `<path d="M34 4L40 44C44 56 52 62 58 66L36 62C30 48 28 26 27 10Z" ${shade(.08)}/>`;
    s += `<ellipse cx="0" cy="-28" rx="33" ry="7" fill="none" stroke="#1E1A18" stroke-width="6"/><ellipse cx="0" cy="-20" rx="34" ry="7" fill="none" stroke="#1E1A18" stroke-width="5" opacity=".9"/>`;
    return g(s);
  }
  if (st.head === 'turban') return g(`<path d="M-33 -4C-38 -38 -16 -50 0 -50C16 -50 38 -38 33 -4C20 -12 -20 -12 -33 -4Z" fill="${hc}"/><path d="M-30 -18Q0 -32 30 -14M-26 -34Q4 -44 24 -30" stroke="#000" stroke-opacity=".1" stroke-width="4" fill="none"/><path d="M28 -8Q40 14 34 44" stroke="${hc}" stroke-width="12" fill="none" stroke-linecap="round"/>`);
  if (st.head === 'wrap') return g(`<path d="M-33 -2C-36 -40 -14 -46 0 -46C14 -46 36 -40 33 -2C22 -14 -22 -14 -33 -2Z" fill="${hc}"/><path d="M-28 -20Q0 -30 28 -18" stroke="#000" stroke-opacity=".12" stroke-width="4" fill="none"/>`);
  if (st.head === 'hijab') return g(`<path d="M-38 4C-40 -38 -20 -44 0 -44C20 -44 40 -38 38 4C40 26 52 40 56 56C30 66 -30 66 -56 56C-52 40 -40 26 -38 4Z" fill="${hc}"/><ellipse cx="0" cy="0" rx="21" ry="26" fill="${st.skin || '#D9A57B'}"/><path d="M38 4C40 26 52 40 56 56C40 62 30 63 20 64L22 20Z" ${shade(.1)}/>`);
  if (st.head === 'kufi') return g(`<path d="M-29 -8C-28 -38 28 -38 29 -8Z" fill="${hc}"/><path d="M-29 -8H29" stroke="#000" stroke-opacity=".1" stroke-width="3"/>`);
  if (st.head === 'none') return g(`<path d="M-30 -2C-32 -36 32 -36 30 -2C20 -18 -20 -18 -30 -2Z" fill="${st.hair || '#3B2A20'}"/>`);
  return '';
}

function hands(o) { // close-up of two hands raised in dua
  const s = o.s || 1, sk = o.skin || '#D9A57B', sl = o.sleeve || C.white;
  const side = m => `<g transform="scale(${m} 1)">
    <path d="M18 0L30 -250Q70 -268 128 -252L170 0Z" fill="${sl}"/><path d="M98 -258Q120 -256 128 -252L170 0H118Z" ${shade(.08)}/>
    <path d="M26 -238Q74 -262 130 -246L126 -224Q76 -238 30 -216Z" fill="#000" opacity=".07"/>
    <path d="M36 -246C30 -330 40 -410 70 -440C92 -462 126 -456 134 -424C142 -380 138 -310 126 -250Z" fill="${sk}"/>
    <path d="M70 -440C80 -410 84 -360 82 -300" stroke="#000" stroke-opacity=".08" stroke-width="5" fill="none"/>
    <path d="M100 -452C108 -420 110 -370 106 -310" stroke="#000" stroke-opacity=".08" stroke-width="5" fill="none"/>
    <path d="M40 -300C14 -318 -2 -300 6 -280C14 -262 34 -268 44 -276Z" fill="${sk}"/><path d="M40 -300C14 -318 -2 -300 6 -280C14 -262 34 -268 44 -276Z" ${shade(.06)}/>
  </g>`;
  return `<g transform="translate(${o.x} ${o.y}) scale(${s})">${side(-1)}${side(1)}</g>`;
}
function crowd(o) {
  const R = rng(o.seed || 31); let s = ''; const outs = o.outfits || ['bedouin', 'man', 'bedouin2', 'woman', 'elder', 'woman2', 'traveler'];
  const pts = []; for (let i = 0; i < (o.n || 8); i++) pts.push([o.x0 + R() * (o.x1 - o.x0), o.y0 + R() * (o.y1 - o.y0), outs[Math.floor(R() * outs.length)], R() < .5]);
  pts.sort((a, b) => a[1] - b[1]);
  for (const p of pts) s += person({ x: p[0], y: p[1], outfit: p[2], flip: o.face === 'left' ? true : o.face === 'right' ? false : p[3], s: (o.s || .45) * (0.85 + .3 * (p[1] - o.y0) / Math.max(1, o.y1 - o.y0)), pose: o.pose || 'stand' });
  return s;
}
function nabawi(o) { // green dome + minarets (Prophet's mosque, today)
  const { x, y } = o, s = o.s || 1;
  return `<g transform="translate(${x} ${y}) scale(${s})">
  <rect x="-300" y="-150" width="600" height="150" fill="#EDE5D6"/><rect x="-300" y="-150" width="600" height="12" fill="#D9CCB6"/>
  ${[-240, -160, -80, 0, 80, 160, 240].map(ax => `<path d="M${ax - 26} 0V-70Q${ax - 26} -110 ${ax} -110Q${ax + 26} -110 ${ax + 26} -70V0Z" fill="#CDBFA7"/>`).join('')}
  <rect x="-70" y="-210" width="140" height="64" fill="#E4DACA"/>
  <path d="M-80 -210Q-80 -330 0 -340Q80 -330 80 -210Z" fill="#4E8A5E"/><path d="M0 -340Q80 -330 80 -210H30Q40 -300 0 -340Z" ${shade(.12)}/>
  <path d="M0 -340V-380" stroke="${C.gold}" stroke-width="6"/><path d="M-10 -392Q0 -404 10 -392Q4 -386 0 -386Q-4 -386 -10 -392Z" fill="${C.gold}"/>
  ${[-340, 340].map(mx => `<rect x="${mx - 20}" y="-470" width="40" height="470" fill="#F2ECE1"/><rect x="${mx - 27}" y="-360" width="54" height="16" fill="#D9CCB6"/><rect x="${mx - 27}" y="-240" width="54" height="16" fill="#D9CCB6"/><path d="M${mx - 20} -470Q${mx} -530 ${mx + 20} -470Z" fill="#4E8A5E"/><path d="M${mx} -530v-30" stroke="${C.gold}" stroke-width="5"/>`).join('')}
  </g>`;
}
function well(o) { const s = o.s || 1; return `<g transform="translate(${o.x} ${o.y}) scale(${s})"><path d="M-90 0V-80H90V0Z" fill="${C.wallSh}"/><ellipse cx="0" cy="-80" rx="90" ry="22" fill="${C.wall}"/><ellipse cx="0" cy="-80" rx="66" ry="14" fill="#3A2A20"/><path d="M-80 -80V-200M80 -80V-200M-96 -200H96" stroke="${C.wood}" stroke-width="12" stroke-linecap="round"/><path d="M0 -200V-110" stroke="#8E7448" stroke-width="3"/><path d="M-16 -110H16L12 -84H-12Z" fill="${C.wood}"/></g>`; }
function grave(o) { const s = o.s || 1; return `<g transform="translate(${o.x} ${o.y}) scale(${s})"><ellipse cx="0" cy="-10" rx="140" ry="30" fill="#B58E63"/><path d="M-130 -10Q-120 -54 0 -60Q120 -54 130 -10Z" fill="#C49C70"/><path d="M-20 -50V-120Q0 -134 20 -120V-50Z" fill="#9C8B78"/><path d="M110 -40V-90Q120 -98 130 -90V-30Z" fill="#9C8B78"/></g>`; }
function market(o) { const { x, y } = o; return `<g transform="translate(${x} ${y})"><path d="M-160 -200H160L190 -150H-190Z" fill="${o.color || '#B5503E'}"/>${[-150, -90, -30, 30, 90, 150].map(i => `<path d="M${i} -150q15 22 30 0" fill="${o.color || '#B5503E'}"/>`).join('')}<path d="M-150 -150V0M150 -150V0" stroke="${C.wood}" stroke-width="10"/><rect x="-150" y="-70" width="300" height="70" fill="${C.wood}"/><g fill="#C9752F"><circle cx="-100" cy="-80" r="16"/><circle cx="-76" cy="-82" r="16"/><circle cx="-88" cy="-100" r="16"/></g><g fill="#7A8F43"><circle cx="40" cy="-82" r="16"/><circle cx="64" cy="-82" r="16"/><circle cx="52" cy="-100" r="16"/></g></g>`; }

function nur(o) { // the Prophet ﷺ is never drawn: only a column of soft light
  const s = o.s || 1, g1 = uid('nr'), g2 = uid('nb'), f = uid('nf');
  return `<g transform="translate(${o.x} ${o.y}) scale(${s})"><defs>
  <radialGradient id="${g1}" cx=".5" cy=".55" r=".5"><stop offset="0" stop-color="#FFFFFF" stop-opacity="1"/><stop offset=".3" stop-color="#FFF6D8" stop-opacity=".9"/><stop offset=".62" stop-color="#FFE3A0" stop-opacity=".45"/><stop offset="1" stop-color="#FFD98A" stop-opacity="0"/></radialGradient>
  <linearGradient id="${g2}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FFF3CF" stop-opacity=".1"/><stop offset=".35" stop-color="#FFF3CF" stop-opacity=".6"/><stop offset="1" stop-color="#FFF3CF" stop-opacity="0"/></linearGradient>
  <filter id="${f}" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="14"/></filter></defs>
  <ellipse cx="0" cy="-4" rx="150" ry="26" fill="#FFE6A6" opacity=".55" filter="url(#${f})"/>
  <path d="M-70 0L-26 -640L26 -640L70 0Z" fill="url(#${g2})" filter="url(#${f})"/>
  <ellipse cx="0" cy="-175" rx="175" ry="265" fill="url(#${g1})"/>
  <ellipse cx="0" cy="-175" rx="62" ry="150" fill="#FFFFFF" opacity=".75" filter="url(#${f})"/>
  <ellipse cx="0" cy="-175" rx="120" ry="215" fill="none" stroke="#F3C766" stroke-opacity=".35" stroke-width="3" filter="url(#${f})"/></g>`;
}
function sparkles(o) {
  const R = rng(o.seed || 17); let s = '';
  for (let i = 0; i < (o.n || 10); i++) {
    const a = R() * Math.PI * 2, r = (o.r || 200) * (0.4 + R() * 0.6), x = o.x + Math.cos(a) * r * 0.75, y = o.y + Math.sin(a) * r, k = 4 + R() * 7;
    s += `<path d="M${x} ${y - k * 2}Q${x} ${y} ${x + k * 2} ${y}Q${x} ${y} ${x} ${y + k * 2}Q${x} ${y} ${x - k * 2} ${y}Q${x} ${y} ${x} ${y - k * 2}Z" fill="${o.color || '#FFF4CC'}"/>`;
  }
  return s;
}

function aqsa(o) { // Dome of the Rock
  const s = o.s || 1, wins = n => [...Array(n)].map((_, i) => i);
  return `<g transform="translate(${o.x} ${o.y}) scale(${s})">
  <path d="M-330 0H330L300 -30H-300Z" fill="#E6DCCB"/><rect x="-300" y="-46" width="600" height="18" fill="#D8CCB6"/>
  <path d="M-150 -46V-250H150V-46Z" fill="#EFEAE0"/><path d="M-150 -46V-250L-235 -228V-56Z" fill="#DCD5C8"/><path d="M150 -46V-250L235 -228V-56Z" fill="#E4DED2"/>
  <path d="M-150 -250V-150H150V-250Z" fill="#3E6FA6"/><path d="M-150 -250V-150L-235 -146V-228Z" fill="#335E8F"/><path d="M150 -250V-150L235 -146V-228Z" fill="#3767A0"/>
  <path d="M-235 -232H235" stroke="#E9D8A6" stroke-width="7"/><path d="M-150 -160H150" stroke="#7FB4D6" stroke-width="5"/>
  ${wins(6).map(i => `<path d="M${-132 + i * 50} -168V-206Q${-132 + i * 50} -224 ${-118 + i * 50} -224Q${-104 + i * 50} -224 ${-104 + i * 50} -206V-168Z" fill="#1F3B5E"/>`).join('')}
  ${wins(5).map(i => `<path d="M${-130 + i * 60} -60V-110Q${-130 + i * 60} -130 ${-112 + i * 60} -130Q${-94 + i * 60} -130 ${-94 + i * 60} -110V-60Z" fill="#C9BCA5"/>`).join('')}
  <rect x="-105" y="-320" width="210" height="72" fill="#3E6FA6"/><rect x="-105" y="-320" width="210" height="10" fill="#E9D8A6"/>
  ${wins(5).map(i => `<rect x="${-90 + i * 40}" y="-300" width="16" height="36" rx="8" fill="#1F3B5E"/>`).join('')}
  <path d="M-118 -318Q-122 -470 0 -486Q122 -470 118 -318Z" fill="#D9A93A"/><path d="M0 -486Q122 -470 118 -318H46Q62 -430 0 -486Z" fill="#000" opacity=".1"/><path d="M-80 -360Q-80 -440 -20 -466" stroke="#FFF0B8" stroke-opacity=".6" stroke-width="10" fill="none" stroke-linecap="round"/>
  <path d="M0 -486V-530" stroke="#C99B2E" stroke-width="6"/><path d="M-12 -540Q0 -556 12 -540Q4 -534 0 -534Q-4 -534 -12 -540Z" fill="#C99B2E"/></g>`;
}
function arc(o) { // luminous path between two points
  const id = uid('ar'), f = uid('af'), { x1, y1, x2, y2 } = o, h = o.h || 300;
  const d = `M${x1} ${y1}Q${(x1 + x2) / 2} ${Math.min(y1, y2) - h} ${x2} ${y2}`;
  return `<defs><filter id="${f}" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="9"/></filter></defs>
  <path d="${d}" stroke="#FFE7A0" stroke-width="26" fill="none" opacity=".55" filter="url(#${f})"/><path d="${d}" stroke="#FFF8E2" stroke-width="5" fill="none" stroke-dasharray="2 16" stroke-linecap="round"/>`;
}
function buraq(o) {
  const s = o.s || 1, c = '#F8F5EF', c2 = '#E3DCD0', m = '#E9D9B4';
  return `<g transform="translate(${o.x} ${o.y}) scale(${o.flip ? -s : s} ${s})">
  <ellipse cx="0" cy="0" rx="170" ry="16" fill="#000" opacity=".12"/>
  <path d="M-92 -150L-104 -4M88 -150L104 -4" stroke="${c2}" stroke-width="20" stroke-linecap="round"/>
  <path d="M-70 -150L-62 -4M66 -150L60 -4" stroke="${c}" stroke-width="22" stroke-linecap="round"/>
  ${[-104, -62, 60, 104].map(x => `<rect x="${x - 13}" y="-10" width="26" height="12" rx="3" fill="#8C8172"/>`).join('')}
  <path d="M-128 -196Q-176 -170 -170 -86" stroke="${m}" stroke-width="20" fill="none" stroke-linecap="round"/>
  <ellipse cx="0" cy="-178" rx="138" ry="62" fill="${c}"/><path d="M-120 -150Q0 -110 120 -150Q100 -120 0 -116Q-90 -118 -120 -150Z" fill="${c2}"/>
  <path d="M84 -206Q118 -300 156 -330L196 -306Q158 -262 132 -160Z" fill="${c}"/>
  <path d="M150 -338Q176 -356 204 -340L252 -296Q262 -278 244 -270L206 -278Q182 -292 160 -304Z" fill="${c}"/><circle cx="236" cy="-288" r="3" fill="#8C8172"/>
  <path d="M160 -336L168 -366L182 -340Z" fill="${c2}"/>
  <path d="M150 -334Q112 -300 92 -214Q108 -252 120 -262Q128 -292 160 -320Z" fill="${m}"/>
  <path d="M-46 -232Q6 -248 58 -232L52 -170Q6 -162 -40 -170Z" fill="${C.green}"/><path d="M-42 -178Q6 -170 54 -178" stroke="${C.gold}" stroke-width="5" fill="none"/><path d="M-46 -232Q6 -248 58 -232" stroke="${C.gold}" stroke-width="4" fill="none"/></g>`;
}
function plane(o) {
  const s = o.s || 1;
  return `<g transform="translate(${o.x} ${o.y}) scale(${s})"><path d="M-120 0Q-130 -18 -100 -22L90 -22Q130 -20 140 0Q130 16 90 18L-100 18Q-128 16 -120 0Z" fill="#F4F1EC"/>
  <path d="M-110 -18L-140 -62H-112L-80 -20Z" fill="#B5503E"/><path d="M-10 4L-60 60H-30L40 6Z" fill="#C9C3BA"/><path d="M-10 -8L-40 -40H-20L30 -10Z" fill="#DAD5CD"/>
  ${[0, 1, 2, 3, 4, 5, 6].map(i => `<circle cx="${-60 + i * 22}" cy="-6" r="4" fill="#7E9BB5"/>`).join('')}<path d="M104 -16Q126 -12 132 -2H108Z" fill="#7E9BB5"/></g>`;
}
function stonewall(o) {
  const y = o.y || 1000, top = o.top || 380, R = rng(o.seed || 41); let s = `<rect x="0" y="${top}" width="${W}" height="${y - top}" fill="#D9C7A5"/>`;
  for (let r = 0, yy = top; yy < y; r++, yy += 70) for (let x = (r % 2) * -70; x < W; x += 140) s += `<rect x="${x + 4}" y="${yy + 4}" width="132" height="62" rx="6" fill="${['#E2D2B2', '#D4C09C', '#DCCAA8'][Math.floor(R() * 3)]}"/>`;
  return s;
}
function ring(o) { return `<g transform="translate(${o.x} ${o.y})"><rect x="-10" y="-10" width="20" height="20" fill="#5E5345"/><circle cx="0" cy="22" r="20" fill="none" stroke="#6E6252" stroke-width="7"/></g>`; }
function rope(o) { return `<path d="M${o.x1} ${o.y1}Q${(o.x1 + o.x2) / 2} ${Math.max(o.y1, o.y2) + 60} ${o.x2} ${o.y2}" stroke="#A6814F" stroke-width="7" fill="none" stroke-linecap="round"/>`; }
function tree(o) {
  const s = o.s || 1, c = o.color || '#7FA35B', c2 = o.color2 || '#6A8E4A';
  return `<g transform="translate(${o.x} ${o.y}) scale(${s})"><path d="M-12 0L-8 -120H8L12 0Z" fill="${C.trunk}"/><circle cx="0" cy="-170" r="70" fill="${c2}"/><circle cx="-46" cy="-140" r="50" fill="${c}"/><circle cx="44" cy="-142" r="52" fill="${c}"/><circle cx="0" cy="-196" r="54" fill="${c}"/>${o.fruit ? [[-30, -150], [26, -180], [40, -128], [-10, -210], [-50, -116]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="9" fill="${o.fruit}"/>`).join('') : ''}<circle cx="-18" cy="-214" r="16" fill="#fff" opacity=".12"/></g>`;
}
function sapling(o) { const s = o.s || 1; return `<g transform="translate(${o.x} ${o.y}) scale(${s})"><ellipse cx="0" cy="0" rx="46" ry="12" fill="#8A6A44"/><path d="M0 0V-70" stroke="#6E8B3D" stroke-width="7"/><path d="M0 -40Q-36 -52 -44 -80Q-10 -76 0 -46Z" fill="#8DB35E"/><path d="M0 -58Q34 -72 42 -100Q8 -94 0 -64Z" fill="#7FA35B"/></g>`; }
function river(o) { const y = o.y || 1000; return `<path d="M-40 ${y + 40}C200 ${y - 30} 380 ${y + 90} 560 ${y + 30}S900 ${y - 10} 1120 ${y + 50}L1120 ${y + 110}C900 ${y + 50} 760 ${y + 140} 560 ${y + 100}S200 ${y + 50} -40 ${y + 120}Z" fill="#8FC4D8"/><path d="M120 ${y + 50}h70M480 ${y + 70}h90M820 ${y + 50}h60" stroke="#fff" stroke-opacity=".6" stroke-width="5" stroke-linecap="round"/>`; }
function flowers(o) { const R = rng(o.seed || 3); let s = ''; for (let i = 0; i < (o.n || 30); i++) { const x = R() * W, y = o.y0 + R() * (o.y1 - o.y0); s += `<circle cx="${x}" cy="${y}" r="${5 + R() * 4}" fill="${['#F2C1C8', '#FBE7A1', '#FFFFFF', '#E8A9B3'][Math.floor(R() * 4)]}"/>`; } return s; }
function palace(o) {
  const s = o.s || 1;
  return `<g transform="translate(${o.x} ${o.y}) scale(${s})"><rect x="-260" y="-200" width="520" height="200" fill="#FBF6EC"/><rect x="-260" y="-200" width="520" height="14" fill="#E9C46A"/>
  ${[-200, -120, -40, 40, 120, 200].map(x => `<path d="M${x - 26} 0V-90Q${x - 26} -130 ${x} -130Q${x + 26} -130 ${x + 26} -90V0Z" fill="#E8D9B6"/>`).join('')}
  <rect x="-90" y="-290" width="180" height="92" fill="#FBF6EC"/><path d="M-100 -288Q-100 -420 0 -432Q100 -420 100 -288Z" fill="#E9C46A"/><path d="M0 -432V-470" stroke="#D4A63A" stroke-width="6"/>
  ${[-230, 230].map(x => `<rect x="${x - 26}" y="-330" width="52" height="130" fill="#FBF6EC"/><path d="M${x - 32} -328Q${x} -400 ${x + 32} -328Z" fill="#E9C46A"/>`).join('')}</g>`;
}
function goldwall(o) {
  const y = o.y || 1000, top = o.top || 520; let s = `<rect x="0" y="${top}" width="${W}" height="${y - top}" fill="#5A3E2B"/>`;
  for (let r = 0, yy = top; yy < y; r++, yy += 64) for (let x = (r % 2) * -64, k = r; x < W; x += 128, k++) {
    const gold = k % 2 === 0; s += `<rect x="${x + 5}" y="${yy + 5}" width="118" height="54" rx="5" fill="${gold ? '#E2B94E' : '#D9DEE4'}"/><rect x="${x + 12}" y="${yy + 10}" width="60" height="8" rx="4" fill="#fff" opacity="${gold ? .35 : .55}"/>`;
  }
  return s;
}
function gems(o) {
  const R = rng(o.seed || 5); let s = '';
  for (let i = 0; i < (o.n || 40); i++) {
    const x = R() * W, y = o.y0 + R() * (o.y1 - o.y0), r = (8 + R() * 10) * (0.7 + 0.6 * (y - o.y0) / (o.y1 - o.y0));
    if (R() < .62) s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#F6F1EA"/><circle cx="${x + r * .2}" cy="${y + r * .25}" r="${r * .8}" fill="#E2DACF"/><circle cx="${x - r * .35}" cy="${y - r * .35}" r="${r * .3}" fill="#fff"/>`;
    else s += `<path d="M${x} ${y - r * 1.2}L${x + r} ${y - r * .2}L${x} ${y + r}L${x - r} ${y - r * .2}Z" fill="#C2334A"/><path d="M${x} ${y - r * 1.2}L${x + r} ${y - r * .2}L${x} ${y - r * .1}Z" fill="#E25A6E"/>`;
  }
  return s;
}

function streaks(o) { const R = rng(o.seed || 9); let s = ''; for (let i = 0; i < (o.n || 9); i++) { const x = R() * W, y = o.y0 + R() * (o.y1 - o.y0), l = 80 + R() * 160; s += `<path d="M${x} ${y}h${l}" stroke="${o.color || '#FFF4D2'}" stroke-opacity="${.35 + R() * .4}" stroke-width="${3 + R() * 4}" stroke-linecap="round"/>`; } return s; }

// ---------------------------------------------------------------- registry
const KIT = { sky, sunglow, sun, moon, stars, cloud, birds, mountains, dune, ground, floor, palm, bush, rocks, house, oldMosque, haram, mataf, kaaba, interior, windowArch, lantern, glow, rays, rug, tent, camel, sheep, flock, bubble, label, coins, bag, bowl, cloth, book, stamp, person, hands, crowd, nabawi, well, grave, market, nur, sparkles, aqsa, arc, buraq, plane, stonewall, ring, rope, tree, sapling, river, flowers, palace, goldwall, gems, streaks };
function itemSVG(it) { const f = KIT[it.k]; if (!f) throw new Error('unknown item ' + it.k); return f(it); }

// Render a list of items into the stage at panel size; returns tight bbox (panel coords)
window.setItems = function (items, w, h) {
  _uid = 0;
  const st = document.getElementById('stage');
  w = w || W; h = h || H;
  st.style.width = w + 'px'; st.style.height = h + 'px';
  st.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="overflow:visible"><g id="root">${items.map(itemSVG).join('')}</g></svg>`;
  const bb = document.getElementById('root').getBBox();
  return { x: bb.x, y: bb.y, w: bb.width, h: bb.height };
};

// Text block: returns size + word rects
window.setText = function (o) {
  const st = document.getElementById('stage');
  st.style.width = (o.width || 1000) + 'px'; st.style.height = 'auto';
  const words = o.words || [o.text];
  const hl = new Set(o.highlight || []);
  const col = o.color || C.maroon, hcol = o.hcolor || C.gold;
  const spans = words.map((w, i) => `<span class="w" data-i="${i}" style="color:${hl.has(i) ? hcol : col}">${w}</span>`).join(' ');
  st.innerHTML = `<div class="t" id="tb" style="direction:${o.dir || 'rtl'};letter-spacing:${o.ls || 0}px;width:${o.width || 1000}px;font-family:${o.font || "Naskh,'Segoe UI',sans-serif"};font-size:${o.size || 80}px;font-weight:${o.weight || 700};line-height:${o.lh || 1.55};white-space:normal;padding:${o.pad || 20}px 0;${o.shadow ? 'text-shadow:' + o.shadow + ';' : ''}">${spans}</div>`;
  const tb = document.getElementById('tb').getBoundingClientRect();
  const rects = [...document.querySelectorAll('.w')].map(e => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
  return { w: tb.width, h: tb.height, rects };
};
window.setPill = function (o) {
  const st = document.getElementById('stage');
  st.style.width = 'auto'; st.style.height = 'auto';
  st.innerHTML = `<div id="pill" style="display:inline-block;font-family:Naskh,'Segoe UI',sans-serif;font-weight:700;direction:rtl;font-size:${o.size || 40}px;line-height:1.2;color:${o.color || '#F6EBDD'};background:${o.bg || C.maroon};padding:10px 40px 14px;border-radius:999px;box-shadow:0 4px 0 rgba(0,0,0,.12)">${o.text}</div>`;
  const r = document.getElementById('pill').getBoundingClientRect();
  return { w: Math.ceil(r.width) + 2, h: Math.ceil(r.height) + 6 };
};
window.KIT = KIT;
