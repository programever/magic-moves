// Pikachu theme, shared by every game: voice, sound effects, music, drawings, colors.
//
//   import { PIKA, loadVoice, pika, sfx, music, drawPikachu, drawPokeball, drawBolt, drawMeadow, CUP } from '../../shared/pika.js';
//   loadVoice(ac)          once, after the AudioContext is made (in startGame)
//   pika('pikachu')        say a Pikachu word: pika, pikapika, pikachu, chu, pikapi, yay, sad, go
//   sfx(ac, 'zap')         sounds: zap, pop, gold, bad, beep, go, end, boing, whoosh
//   music.start(ac) / music.stop() / music.winner() / music.toggle() / music.songs (give to recStart)
//
// Voice: short clips made with the Mac voice (`say`), in shared/pika/. Played faster = squeaky, like Pikachu.
// If Iker puts his own clips in shared/private/sounds/<name>.mp3 (not in git), those are used instead.
// Music: shared/music/pika-game.mp3 + pika-winner.mp3 if they exist (not in git), else a happy tune made by code.

export const PIKA = {
  yellow: '#ffd629', yellowDark: '#e8a800', red: '#ff3b3b', cheek: '#ff4a3a', black: '#2a1a00',
  brown: '#8a5a1a', sky: '#7fd3ff', grass: '#6cd35a', ballRed: '#ee2b2b',
  font: '"Fredoka", "Arial Rounded MT Bold", sans-serif',
  fontLink: 'https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&display=swap',
};
export const font = (weight, px) => `${weight} ${px}px ${PIKA.font}`;

// ---------- voice ----------
const WORDS = ['pika', 'pikapika', 'pikachu', 'chu', 'pikapi', 'yay', 'sad', 'go'];
const base = new URL('.', import.meta.url).href;
let vac = null, voice = {}, lastSay = 0;
async function loadClip(ac, w) {
  for (const url of [`${base}private/sounds/${w}.mp3`, `${base}pika/${w}.m4a`]) {
    try {
      const r = await fetch(url);
      if (r.ok) return await ac.decodeAudioData(await r.arrayBuffer());
    } catch {}
  }
  return null;
}
export function loadVoice(ac) {
  if (vac === ac) return;
  vac = ac;
  WORDS.forEach(w => loadClip(ac, w).then(b => { if (b) voice[w] = b; }));
}
// say a word. Not more than one word every 0.35 s, so the kids hear each one clearly.
export function pika(word = 'pika', { force = false, vol = 1 } = {}) {
  if (!vac || !voice[word]) return;
  const now = vac.currentTime;
  if (!force && now - lastSay < 0.35) return;
  lastSay = now;
  const s = vac.createBufferSource(), g = vac.createGain();
  s.buffer = voice[word];
  s.playbackRate.value = (word === 'sad' ? 1.2 : 1.4) * (0.95 + Math.random() * 0.1); // faster = higher = squeaky
  g.gain.value = vol;
  s.connect(g); g.connect(vac.destination);
  s.start();
}
// a random happy word, for catching things
export const pikaHappy = () => pika(['pika', 'pikapika', 'chu', 'pikapi'][Math.floor(Math.random() * 4)]);

// ---------- sound effects ----------
function tone(ac, type, f1, f2, dur, vol, delay = 0) {
  const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.connect(g); g.connect(ac.destination);
  o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.start(t); o.stop(t + dur + 0.02);
}
let noiseBuf = null;
function noise(ac, dur, vol, delay = 0, hp = 2000) { // electric crackle
  if (!noiseBuf || noiseBuf.sampleRate !== ac.sampleRate) {
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() < 0.08 ? Math.random() * 2 - 1 : 0; // crackly, not hiss
  }
  const t = ac.currentTime + delay, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = hp;
  s.connect(f); f.connect(g); g.connect(ac.destination);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
}
export function sfx(ac, kind) {
  if (!ac) return;
  if (kind === 'zap') { tone(ac, 'sawtooth', 1800, 300, 0.25, 0.12); tone(ac, 'square', 2400, 600, 0.15, 0.06, 0.03); noise(ac, 0.3, 0.5); }
  if (kind === 'pop') { tone(ac, 'square', 880, 1760, 0.08, 0.1); tone(ac, 'square', 1320, 2640, 0.1, 0.08, 0.07); }
  if (kind === 'gold') { [1047, 1319, 1568, 2093].forEach((f, i) => tone(ac, 'square', f, f, 0.12, 0.09, i * 0.07)); noise(ac, 0.4, 0.4, 0.1); }
  if (kind === 'bad') { tone(ac, 'square', 400, 90, 0.35, 0.16); tone(ac, 'triangle', 200, 60, 0.4, 0.35); } // bonk
  if (kind === 'boing') tone(ac, 'square', 300, 900, 0.18, 0.1);
  if (kind === 'whoosh') { tone(ac, 'triangle', 300, 1200, 0.2, 0.15); noise(ac, 0.2, 0.25, 0, 4000); }
  if (kind === 'beep') tone(ac, 'square', 880, 880, 0.12, 0.12);
  if (kind === 'go') { tone(ac, 'square', 1320, 1320, 0.3, 0.12); noise(ac, 0.3, 0.4); }
  if (kind === 'end') // happy video-game win jingle
    [[784, 0, .12], [988, .13, .12], [1175, .26, .12], [1568, .39, .3], [1319, .72, .12], [1568, .85, .6]]
      .forEach(([f, d, len]) => { tone(ac, 'square', f, f, len, 0.08, d); tone(ac, 'triangle', f / 2, f / 2, len, 0.2, d); });
}

// ---------- music ----------
// Happy, bouncy 8-bit tune in C major (made by code). Each step = an eighth note.
const MEL = [72, 0, 76, 79, 81, 79, 76, 0,  74, 0, 77, 81, 79, 77, 74, 0,
             76, 79, 84, 79, 76, 72, 74, 76, 77, 76, 74, 71, 72, 0, 0, 0];
const BASS = [48, 55, 50, 55, 53, 57, 55, 50]; // one note per quarter
const STEP = 60 / 150 / 2;
const midi = m => 440 * 2 ** ((m - 69) / 12);
const gameSong = new Audio(base + 'music/pika-game.mp3'), winnerSong = new Audio(base + 'music/pika-winner.mp3');
gameSong.loop = true; gameSong.volume = 0.4; winnerSong.volume = 0.7;
let mac = null, on = true, timer = null, step = 0, next = 0, gain = null, winnerTimer = null, playing = false;
function note(f, t, dur, type, vol) {
  const o = mac.createOscillator(), g = mac.createGain();
  o.type = type; o.frequency.value = f; o.connect(g); g.connect(gain);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.start(t); o.stop(t + dur + 0.02);
}
function playStep(i, t) {
  const m = MEL[i % MEL.length];
  if (m) note(midi(m), t, STEP * 0.9, 'square', 0.22);
  if (i % 2 === 0) note(midi(BASS[(i / 2) % BASS.length]), t, STEP * 1.6, 'triangle', 0.6);
  if (i % 4 === 2) note(5000, t, 0.03, 'square', 0.05); // little hi-hat tick
}
function startSynth() {
  if (!mac || !on || timer) return;
  gain = mac.createGain(); gain.gain.value = 0.11; gain.connect(mac.destination);
  step = 0; next = mac.currentTime + 0.05;
  timer = setInterval(() => { while (next < mac.currentTime + 0.12) { playStep(step++, next); next += STEP; } }, 25);
}
function stopSynth() {
  if (!timer) return;
  clearInterval(timer); timer = null;
  gain.gain.setTargetAtTime(0, mac.currentTime, 0.1);
}
export const music = {
  songs: [gameSong, winnerSong], // pass to recStart so the songs are recorded
  get on() { return on; },
  start(ac) {
    mac = ac || mac; playing = true;
    if (!on) return;
    music.stopWinner(); stopSynth();
    gameSong.currentTime = 0;
    gameSong.play().catch(startSynth);
  },
  stop() { playing = false; gameSong.pause(); stopSynth(); },
  winner(delay = 2000) {
    if (!on) return;
    winnerTimer = setTimeout(() => { winnerSong.currentTime = 0; winnerSong.play().catch(() => {}); }, delay);
  },
  stopWinner() { clearTimeout(winnerTimer); winnerSong.pause(); },
  // M key. Returns true if music is now on.
  toggle() {
    on = !on;
    if (!on) { gameSong.pause(); stopSynth(); music.stopWinner(); }
    else if (playing) music.start();
    return on;
  },
};

// ---------- drawings ----------
// Pikachu, standing, centered at (x, y). size = head width in pixels.
// opts: mood 'happy' | 'sad' | 'wow' | 'sleep', t = seconds (ears + tail wiggle), flip = look left, body = false for head only,
//       arms = 'down' | 'up' (cheering), shadow = glow color
export function drawPikachu(ctx, x, y, size, opts = {}) {
  const { mood = 'happy', t = performance.now() / 1000, flip = false, body = true, arms = 'down', shadow } = opts;
  const s = size / 100, Y = PIKA.yellow, K = PIKA.black;
  ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -s : s, s);
  if (shadow) { ctx.shadowColor = shadow; ctx.shadowBlur = 30; }
  ctx.lineWidth = 3; ctx.strokeStyle = '#7a5200'; ctx.lineJoin = 'round';
  const wig = Math.sin(t * 6) * 0.08;
  if (body) {
    // lightning-bolt tail, behind the body
    ctx.save(); ctx.translate(40, 95); ctx.rotate(-0.3 + wig);
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(25, -20); ctx.lineTo(15, -35); ctx.lineTo(45, -60); ctx.lineTo(35, -75);
    ctx.lineTo(80, -120); ctx.lineTo(95, -100); ctx.lineTo(60, -72); ctx.lineTo(70, -58); ctx.lineTo(38, -32); ctx.lineTo(48, -18); ctx.lineTo(10, 8);
    ctx.closePath(); ctx.fillStyle = Y; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(25, -20); ctx.lineTo(18, -28); ctx.lineTo(6, 6); ctx.closePath();
    ctx.fillStyle = PIKA.brown; ctx.fill();
    ctx.restore();
    // body
    ctx.beginPath(); ctx.ellipse(0, 95, 52, 62, 0, 0, 7); ctx.fillStyle = Y; ctx.fill(); ctx.stroke();
    // back stripes would be hidden; feet
    for (const fx of [-28, 28]) { ctx.beginPath(); ctx.ellipse(fx, 152, 20, 10, 0, 0, 7); ctx.fill(); ctx.stroke(); }
    // arms
    for (const side of [-1, 1]) {
      ctx.save(); ctx.translate(side * 34, 70);
      ctx.rotate(arms === 'up' ? side * -2.4 + Math.sin(t * 10) * 0.2 : side * 0.5);
      ctx.beginPath(); ctx.ellipse(0, 18, 11, 22, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  }
  ctx.shadowBlur = 0;
  // ears (long, black tips)
  for (const side of [-1, 1]) {
    ctx.save(); ctx.translate(side * 30, -30); ctx.rotate(side * (0.45 + (side > 0 ? wig : -wig)));
    ctx.beginPath(); ctx.moveTo(-14, 0); ctx.quadraticCurveTo(-16, -60, 0, -100); ctx.quadraticCurveTo(16, -60, 14, 0); ctx.closePath();
    ctx.fillStyle = Y; ctx.fill(); ctx.stroke();
    ctx.save(); ctx.clip();
    ctx.fillStyle = K; ctx.fillRect(-20, -110, 40, 38);
    ctx.restore(); ctx.restore();
  }
  // head
  ctx.beginPath(); ctx.ellipse(0, 0, 55, 45, 0, 0, 7); ctx.fillStyle = Y; ctx.fill(); ctx.stroke();
  // eyes
  for (const ex of [-22, 22]) {
    if (mood === 'sleep' || mood === 'sad') {
      ctx.beginPath(); ctx.strokeStyle = K; ctx.lineWidth = 4;
      if (mood === 'sleep') ctx.arc(ex, -6, 7, 0.2, Math.PI - 0.2); else ctx.arc(ex, 0, 7, Math.PI + 0.3, -0.3);
      ctx.stroke(); ctx.strokeStyle = '#7a5200'; ctx.lineWidth = 3;
    } else {
      const er = mood === 'wow' ? 11 : 9.5;
      ctx.beginPath(); ctx.arc(ex, -6, er, 0, 7); ctx.fillStyle = K; ctx.fill();
      ctx.beginPath(); ctx.arc(ex - 3, -10, er * 0.4, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
    }
  }
  // red cheeks
  ctx.fillStyle = PIKA.cheek;
  for (const cx of [-38, 38]) { ctx.beginPath(); ctx.arc(cx, 14, 11, 0, 7); ctx.fill(); }
  // nose
  ctx.fillStyle = K; ctx.beginPath(); ctx.ellipse(0, 4, 3, 2, 0, 0, 7); ctx.fill();
  // mouth
  ctx.strokeStyle = K; ctx.lineWidth = 2.5; ctx.beginPath();
  if (mood === 'wow') { ctx.ellipse(0, 18, 7, 9, 0, 0, 7); ctx.fillStyle = '#c0392b'; ctx.fill(); ctx.stroke(); }
  else if (mood === 'sad') { ctx.arc(0, 22, 7, Math.PI + 0.4, -0.4); ctx.stroke(); }
  else if (mood === 'happy') {
    ctx.moveTo(-10, 11); ctx.quadraticCurveTo(-5, 16, 0, 11); ctx.quadraticCurveTo(5, 16, 10, 11); ctx.stroke(); // ω
    ctx.beginPath(); ctx.moveTo(-6, 13); ctx.quadraticCurveTo(0, 26, 6, 13); ctx.fillStyle = '#e0503c'; ctx.fill();
  } else { ctx.moveTo(-8, 12); ctx.quadraticCurveTo(-4, 16, 0, 12); ctx.quadraticCurveTo(4, 16, 8, 12); ctx.stroke(); }
  ctx.restore();
}

// Poké Ball centered at (x, y), radius r. spin = angle.
export function drawPokeball(ctx, x, y, r, { spin = 0, color = PIKA.ballRed, glow } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(spin);
  if (glow) { ctx.shadowColor = glow; ctx.shadowBlur = r * 0.8; }
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = '#fafafa'; ctx.fill();
  ctx.shadowBlur = 0;
  ctx.beginPath(); ctx.arc(0, 0, r, Math.PI, 0); ctx.closePath(); ctx.fillStyle = color; ctx.fill();
  ctx.lineWidth = r * 0.12; ctx.strokeStyle = '#222';
  ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.3, 0, 7); ctx.fillStyle = '#fafafa'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.14, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.lineWidth = r * 0.05; ctx.stroke();
  ctx.beginPath(); ctx.arc(-r * 0.4, -r * 0.5, r * 0.15, 0, 7); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fill(); // shine
  ctx.restore();
}

// Lightning bolt centered at (x, y), height h.
export function drawBolt(ctx, x, y, h, { color = PIKA.yellow, glow = '#fff27a', angle = 0, outline = '#b07800' } = {}) {
  const k = h / 100;
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(k, k);
  ctx.beginPath();
  ctx.moveTo(10, -50); ctx.lineTo(-25, 5); ctx.lineTo(-2, 5); ctx.lineTo(-12, 50); ctx.lineTo(28, -10); ctx.lineTo(4, -10); ctx.lineTo(18, -50);
  ctx.closePath();
  if (glow) { ctx.shadowColor = glow; ctx.shadowBlur = 25; }
  ctx.fillStyle = color; ctx.fill(); ctx.shadowBlur = 0;
  if (outline) { ctx.lineWidth = 4; ctx.strokeStyle = outline; ctx.lineJoin = 'round'; ctx.stroke(); }
  ctx.restore();
}

// Sunny Pokémon meadow background: blue sky, sun, clouds, green hills. k = strength 0..1 (camera setting).
// The middle of the screen stays light so the kids can see themselves.
const clouds = Array.from({ length: 6 }, (_, i) => ({ x: i / 6 + Math.random() * 0.1, y: 0.06 + Math.random() * 0.18, s: 0.7 + Math.random() * 0.6 }));
export function drawMeadow(ctx, W, H, k = 1, { night = false } = {}) {
  const S = H / 900, t = performance.now() / 1000;
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  if (night) { sky.addColorStop(0, `rgba(20,30,80,${.9 * k})`); sky.addColorStop(1, `rgba(60,40,110,${.4 * k})`); }
  else { sky.addColorStop(0, `rgba(80,190,255,${.85 * k})`); sky.addColorStop(.7, `rgba(170,230,255,${.35 * k})`); sky.addColorStop(1, `rgba(255,250,200,${.25 * k})`); }
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  // sun (or moon)
  ctx.save(); ctx.globalAlpha = 0.5 + 0.5 * k; ctx.shadowColor = night ? '#fff8dc' : '#ffe14d'; ctx.shadowBlur = 60 * S;
  ctx.fillStyle = night ? '#fff8dc' : '#ffe14d'; ctx.beginPath(); ctx.arc(W * 0.88, 95 * S, 50 * S, 0, 7); ctx.fill(); ctx.restore();
  // clouds drift slowly
  ctx.fillStyle = `rgba(255,255,255,${0.35 + 0.5 * k})`;
  for (const c of clouds) {
    const cx = ((c.x + t * 0.008 * c.s) % 1.2 - 0.1) * W, cy = c.y * H, r = 34 * S * c.s;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.arc(cx + r, cy - r * .4, r * 1.1, 0, 7); ctx.arc(cx + r * 2, cy, r * .9, 0, 7); ctx.fill();
  }
  // green hills at the bottom
  ctx.fillStyle = `rgba(90,200,80,${0.45 + 0.45 * k})`;
  ctx.beginPath(); ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += W / 40) ctx.lineTo(x, H * 0.93 - Math.sin(x / W * 9) * 14 * S - Math.sin(x / W * 3.3) * 18 * S);
  ctx.lineTo(W, H); ctx.fill();
}

// Trophy for the end screen (SVG): gold cup with a Poké Ball and a bolt.
export const CUP = `<svg viewBox="0 0 200 240"><defs><linearGradient id="gold" x1="0" x2="1">
  <stop offset="0" stop-color="#b07800"/><stop offset=".35" stop-color="#fff6a8"/><stop offset=".6" stop-color="#ffd629"/>
  <stop offset="1" stop-color="#b07800"/></linearGradient></defs>
  <path d="M48 35 C5 35 5 105 62 112" fill="none" stroke="url(#gold)" stroke-width="12"/>
  <path d="M152 35 C195 35 195 105 138 112" fill="none" stroke="url(#gold)" stroke-width="12"/>
  <path d="M38 20 H162 C162 105 132 135 100 140 C68 135 38 105 38 20Z" fill="url(#gold)"/>
  <rect x="90" y="138" width="20" height="38" fill="url(#gold)"/>
  <path d="M62 176 H138 L150 202 H50Z" fill="url(#gold)"/>
  <rect x="36" y="202" width="128" height="30" rx="15" fill="#ee2b2b" stroke="#222" stroke-width="3"/>
  <text x="100" y="223" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="18"
    fill="#fff">⚡ CHAMPION ⚡</text></svg>`;
