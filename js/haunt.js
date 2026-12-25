// 보지 않는 사이에 바뀌는 것들. 갑자기 튀어나오지 않고, 다시 보았을 때 달라져 있다
import * as T from 'three';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
const v = new T.Vector3(), LOOP = { figure: 1, whisper: 1 };
// turn: 아이들이 고개를 돌리는 데 걸리는 시간(초), to: 바라보는 곳. figure: 멀리 서 있는 아이. ajar: 저절로 열린 문. mom: 불 꺼진 부엌에 선 사람
export const PLAN = {
  'ch02/look': { turn: 70, ajar: ['doorF', 30] }, 'ch02/talk': { turn: 20 }, 'ch03/gone': { turn: 60 }, 'ch03/traces': { turn: 45, ajar: ['doorB', 40] },
  'ch04/loop1': LOOP, 'ch04/loop2': LOOP, 'ch04/loop3': LOOP, 'ch04/dark': { whisper: 1 }, 'ch05/tv': { mom: [-3.05, -2.5, Math.PI] },
  'ch06/proof': { turn: 60, to: [7.03, 1.1, 6.23] }, 'ch06/lunch': { turn: 60, to: [5.9, 1.4, -11.9] }, 'ch07/plan': { whisper: 1 }, 'ch07/office': { whisper: 1 },
};
export function createHaunt(X) {
  const { scene, cam, player, crowd, people, world, doors, snd, cfg } = X; let P = null, t = 0, fig = null, state = 0, wait = 0, held = 0, wAt = 0, momOn = 0, hb = 0, br = 0, n = 0, saw = 0, dark = 0;
  const seen = (x, y, z, m = 1.12) => { v.set(x, y, z).project(cam); return v.z < 1 && Math.abs(v.x) < m && Math.abs(v.y) < m + .15; };
  async function body() { if (fig) return; fig = new T.Group(); fig.visible = false; await crowd.load(); const g = crowd.src[2], r = clone(g.scene), m = new T.MeshStandardMaterial({ color: '#07080a', roughness: 1, envMapIntensity: .05 }), mix = new T.AnimationMixer(r); r.traverse(o => { if (o.isMesh) { o.material = m; o.frustumCulled = false; o.layers.set(2); } }); mix.clipAction(g.animations.find(a => a.name.startsWith('Idle'))).play(); mix.update(.5); fig.add(r); scene.add(fig); }
  const hide = () => { if (fig) fig.visible = false; state = 0; };
  const H = {
    get log() { return { state, n, saw, x: fig?.position.x, mom: momOn }; }, need: k => PLAN[k]?.mom ? ['mom'] : [], prepare: k => PLAN[k]?.figure ? body() : null,
    start(k, same) { P = PLAN[k] || null; t = 0; hide(); wait = 14; n = 0; wAt = 24 + Math.random() * 20; if (!same) { momOn = 0; crowd.turn(null); } for (const d of Object.values(doors)) d.ajar = 0; },
    stop() { P = null; hide(); crowd.turn(null); for (const d of Object.values(doors)) d.ajar = 0; momOn = 0; },
    blackout: () => dark, // 불이 한순간 흔들리는 정도
    update(dt, free, sanity, tense) {
      dark = Math.max(0, dark - dt * 4); const low = Math.max(0, (55 - sanity) / 55); if (free && low > .25) { if ((hb -= dt) < 0) { hb = 7 - 3.5 * low; snd.heart(.25 + .5 * low); } if (low > .5 && (br -= dt) < 0) { br = 16 + Math.random() * 14; snd.breath(); } }
      if (!P || cfg.calm) { if (cfg.calm && state) hide(); return; } if (!free) return; t += dt; cam.updateMatrixWorld();
      if (P.turn) crowd.turn((x, y, z) => seen(x, y, z), P.to || [player.x, 1.2, player.z], Math.min(1, Math.max(0, t - 8) / P.turn));
      if (P.ajar) { const d = doors[P.ajar[0]]; if (!d.open && !d.ajar && t > P.ajar[1] && Math.hypot(player.x - d.x, player.z) > 2.2 && !seen(d.x, 1.2, -.2, 1.3)) { d.ajar = .16; } }
      if (P.whisper && t > wAt) { wAt = t + 45 + Math.random() * 40; const p = { x: player.x + Math.sin(player.yaw) * 1.1, z: player.z + Math.cos(player.yaw) * 1.1 }; snd.whisper(p, X.eye()); X.caption('속삭임', p); }
      if (P.mom && people.mom && t > 12) { const [x, z, ry] = P.mom, a = people.mom, d = Math.hypot(player.x - x, player.z - z), s = seen(x, 1.2, z, 1.25); if (momOn === 0 && !s && d > 3.6) { a.put(x, z, ry); a.play('Idle', 0); a.dest = null; a.face2 = undefined; a.look = false; a.stare = false; a.smile = 0; a.root.visible = true; momOn = 1; } else if (momOn === 1 && s && d < 5.5) { saw += dt; if (saw > .5) momOn = 2; } else if (momOn === 2 && !s) { a.root.visible = false; momOn = 3; saw = 0; } }
      if (P.figure && fig) {
        if (state === 0 && (wait -= dt) < 0 && n < 3) { const D = Math.min(12, 1.02 / (scene.fog.density || .1)); for (const s of [1, -1]) { const x = player.x + s * D; if (Math.abs(x) > 16.2 || seen(x, 1.1, -1.5, 1.3)) continue; fig.position.set(x, 0, -1.5); fig.rotation.y = -s * Math.PI / 2 + Math.PI; fig.visible = true; state = 1; held = 0; saw = 0; break; } }
        else if (state) { const d = Math.abs(player.x - fig.position.x), s = seen(fig.position.x, 1.1, -1.5, 1.02); if (state === 1 && s && (saw += dt) > .35) { state = 2; n++; snd.presence(); } held += dt; if (state === 2 && (!s || d < 4.6)) { if (s) { dark = 1; snd.blip(70); } hide(); wait = 26 + Math.random() * 22; } else if (state === 1 && held > 20 && !s) { hide(); wait = 3; } }
      }
    },
  };
  return H;
}
