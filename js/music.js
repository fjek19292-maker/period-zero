// 음악: 짧은 가락 하나를 장면의 기분에 맞춰 그때그때 다르게 연주한다
import { ctx, busOut } from './sound.js';
const R = () => Math.random(), hz = n => 440 * 2 ** ((n - 69) / 12); let bus, echo, cur = null, vol = .6, low = false, owner;
// 가락(반음): 등굣길 주제. 숫자는 다장조 '도'에서 몇 칸인지, 둘째 값은 박자
const TUNE = [[4, 1], [7, 1], [9, 1.5], [7, .5], [4, 1], [2, 1], [0, 2], [2, 1], [4, 1], [7, 1.5], [4, .5], [2, 3], [null, 1]], MIN = n => n === null ? n : n + ({ 4: -1, 9: -1, 11: -1 }[((n % 12) + 12) % 12] || 0);
const THEMES = {
  morning: { bpm: 84, root: 72, inst: 'box', gap: 3, chords: [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [-5, -1, 2]], pad: .016 },
  title: { bpm: 52, root: 72, inst: 'box', gap: 7, map: MIN, drop: .22, chords: [[0, 3, 7], [-4, 0, 3]], pad: .014, slow: 1 },
  uneasy: { bpm: 60, root: 72, inst: 'box', gap: 6, map: MIN, drop: .3, det: 28, chords: [[0, 3, 6], [-1, 3, 6]], pad: .012 },
  dread: { drone: [[36, 43.1], [35, 42.2], [36, 41.9], [33, 40.1]], every: 9, vol: .05 },
  red: { drone: [[33, 34.1, 45], [32, 33.1, 44], [33, 34, 46.1]], every: 6, vol: .05, pulse: 1.05 },
  sad: { bpm: 58, root: 60, inst: 'piano', gap: 4, map: MIN, chords: [[-12, -5, 3], [-16, -9, 0], [-14, -7, 2], [-17, -10, -1]], pad: .014 },
  home: { bpm: 76, root: 67, inst: 'piano', gap: 3, chords: [[-12, -5, 4], [-15, -8, 0], [-7, 0, 5], [-10, -3, 2]], pad: .012 },
  dream: { bpm: 66, root: 72, inst: 'box', gap: 3, back: 1, chords: [[0, 4, 7], [-3, 0, 4]], pad: .02 },
  deep: { drone: [[36, 43, 50], [34, 41, 50], [31, 43, 48], [33, 40, 48]], every: 8, vol: .055, soft: 1 },
  hope: { bpm: 80, root: 67, inst: 'piano', gap: 2, chords: [[-12, -5, 0, 4], [-15, -8, -3, 0], [-7, 0, 5, 9], [-5, -1, 2, 7]], pad: .024, bass: 1 },
};
const setBus = () => { if (bus) bus.gain.setTargetAtTime(vol * (low ? .35 : 1), ctx().currentTime, .3); };
export const volume = v => { vol = v; setBus(); }; export const duck = on => { low = on; setBus(); };
export const hush = sec => { if (!bus) return; const t = ctx().currentTime; bus.gain.cancelScheduledValues(t); bus.gain.setTargetAtTime(0, t, .05); setTimeout(setBus, sec * 1000); };
function ready() { const ac = ctx(); if (!ac) return null; if (owner !== ac) { owner = ac; cur = null; bus = ac.createGain(); bus.gain.value = vol; bus.connect(busOut()); const d = ac.createDelay(1), f = ac.createGain(), l = ac.createBiquadFilter(); d.delayTime.value = .37; f.gain.value = .34; l.type = 'lowpass'; l.frequency.value = 1900; echo = ac.createGain(); echo.gain.value = .5; echo.connect(d); d.connect(l); l.connect(f); f.connect(d); l.connect(bus); } return ac; }
function note(g, n, t, len, v, inst, det = 0) { const ac = ctx(), a = ac.createGain(); a.connect(g); if (inst !== 'pad') a.connect(echo); const P = inst === 'box' ? [[1, 1, 1.6], [3.01, .22, .5], [5.8, .08, .18]] : inst === 'piano' ? [[1, 1, 1.9], [2.003, .34, 1.1], [3.01, .14, .7], [4.02, .06, .4]] : [[1, 1, 0], [1.004, .8, 0]]; if (inst === 'pad') { a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(v, t + len * .4); a.gain.linearRampToValueAtTime(0, t + len * 1.25); } else { a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(v, t + (inst === 'box' ? .003 : .012)); a.gain.setTargetAtTime(v * .9, t + .02, .1); } for (const [h, k, dec] of P) { const o = ac.createOscillator(), b = ac.createGain(); o.type = inst === 'pad' ? 'triangle' : 'sine'; o.frequency.value = hz(n) * h; o.detune.value = det; b.gain.setValueAtTime(k, t); if (dec) b.gain.exponentialRampToValueAtTime(.0004, t + dec * 1.3); o.connect(b).connect(a); o.start(t); o.stop(t + (dec ? dec * 1.35 : len * 1.3)); } }
function round(me) { // 한 번 연주하고 다음 차례를 잡아 둔다
  if (me.off) return; const ac = ctx(), T = me.T, t0 = ac.currentTime + .1; if (ac.state !== 'running' && !me.test || document.hidden) { me.timer = setTimeout(() => round(me), 1500); return; } let end;
  if (T.drone) { const c = T.drone[me.n % T.drone.length]; end = T.every; c.forEach((n, i) => { note(me.g, n + 12 * (i > 1 ? 1 : 0), t0, end * 1.15, T.vol * (T.soft ? .8 : 1) / (1 + i * .5), 'pad', R() * 8 - 4); }); if (T.pulse) for (let k = 0; k * T.pulse < end; k++) note(me.g, 33, t0 + k * T.pulse, .3, k % 2 ? .035 : .06, 'piano'); }
  else { const b = 60 / T.bpm; let L = TUNE.map(([n, d]) => [T.map ? T.map(n) : n, d]); if (T.back) L = L.reverse(); if (me.n % 3 === 2) L = L.slice(0, 7); let q = t0; for (const [n, d] of L) { if (n !== null && !(T.drop && R() < T.drop)) note(me.g, T.root + n + (me.n % 4 === 3 ? 12 : 0) * (T.inst === 'box' ? 0 : 1), q, d * b, (T.inst === 'box' ? .05 : .075) * (.8 + R() * .3), T.inst, T.det ? (R() * 2 - 1) * T.det : 0); q += d * b * (T.slow ? 1.25 + R() * .1 : 1); } const len = q - t0, C = T.chords; C.forEach((c, i) => { const s = t0 + len * i / C.length, w = len / C.length; c.forEach(n => note(me.g, T.root - 12 + n, s, w, T.pad, 'pad', R() * 6 - 3)); if (T.bass) note(me.g, T.root - 24 + c[0], s, w, .07, 'piano'); }); end = len + T.gap + R() * T.gap; }
  me.n++; me.timer = setTimeout(() => round(me), (end + (t0 - ac.currentTime) - .1) * 1000);
}
export function play(k, test) { const ac = ready(); if (!ac || cur?.k === k) return cur; if (cur) { const c = cur; c.off = true; clearTimeout(c.timer); c.g.gain.setTargetAtTime(0, ac.currentTime, 1.1); setTimeout(() => c.g.disconnect(), 6000); } cur = null; const T = THEMES[k]; if (!T) return null; const g = ac.createGain(); g.gain.setValueAtTime(0, ac.currentTime); g.gain.setTargetAtTime(1, ac.currentTime + .2, 1); g.connect(bus); cur = { k, T, g, n: 0, off: false, test }; const me = cur; if (test) round(me); else me.timer = setTimeout(() => round(me), 1200); return cur; }
export const themes = Object.keys(THEMES);
