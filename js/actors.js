// 인물: 골격 동작, 시선, 눈 깜빡임, 말하기, 걷기
import * as T from 'three';
import { getJSON, bytes, again } from './load.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const pics = {}, TX = new T.TextureLoader(); // 여러 인물이 같은 그림을 함께 쓴다
export async function readChar(name) { // 그림은 <img>로 읽어 웹페이지 보안 규칙에서도 열린다
  const ld = new GLTFLoader(); ld.register(p => { p.textureLoader = { load(u, ok, _, no) { (pics[u] ??= again(() => TX.loadAsync(u)).catch(e => { delete pics[u]; throw e; })).then(ok, no); } }; return { name: 'plain_images' }; });
  const d = await getJSON(`ch/${name}.json`), b = new Uint8Array(bytes(d.bin)), j = new TextEncoder().encode(JSON.stringify(d.gltf)), n = Math.ceil(j.length / 4) * 4, out = new Uint8Array(28 + n + b.length), v = new DataView(out.buffer);
  v.setUint32(0, 0x46546c67, true); v.setUint32(4, 2, true); v.setUint32(8, out.length, true); v.setUint32(12, n, true); v.setUint32(16, 0x4e4f534a, true); out.fill(32, 20, 20 + n); out.set(j, 20); v.setUint32(20 + n, b.length, true); v.setUint32(24 + n, 0x004e4942, true); out.set(b, 28 + n); return ld.parseAsync(out.buffer, 'ch/');
}
const FACE = /Skin|Mouth|Eye|Teeth|Tongue/i, up = new T.Vector3(0, 1, 0), v1 = new T.Vector3(), v2 = new T.Vector3(), q1 = new T.Quaternion();
export class Actor {
  static async load(name, scene, world, tick) {
    const g = await readChar(name); tick(); return new Actor(name, g, scene, world);
  }
  constructor(name, g, scene, world) {
    this.name = name; this.world = world; this.root = new T.Group(); this.root.add(g.scene); scene.add(this.root); this.mix = new T.AnimationMixer(g.scene); this.clips = {}; g.animations.forEach(a => { a.tracks = a.tracks.filter(t => !t.name.includes('morphTarget')); this.clips[a.name] = this.mix.clipAction(a); });
    this.bones = {}; this.face = []; this.mats = []; this.sun = { value: 1 };
    g.scene.traverse(o => { if (o.isBone) this.bones[o.name] = o; if (!o.isMesh) return; o.receiveShadow = true; o.castShadow = !/Teeth|Tongue|Mouth|Eye|laces|outline|number|midsole|details/i.test(o.material.name); o.visible = !/laces/i.test(o.material.name) || name === 'doha'; o.boundingSphere = new T.Sphere(new T.Vector3(0, .75, 0), 1.35); o.frustumCulled = true; o.layers.set(2); const m = o.material; if (!this.mats.includes(m)) this.mats.push(m);
      if (FACE.test(m.name)) this.face.push(o); else { o.geometry.morphAttributes = {}; o.morphTargetInfluences = undefined; }
      if (/Skin$/.test(m.name)) m.roughness = .52; if (/Hair/.test(m.name)) { m.roughness = .55; m.side = T.DoubleSide; } });
    for (const m of this.mats) { m.onBeforeCompile = s => { s.uniforms.uSun = this.sun; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uSun;').replace('#include <lights_fragment_begin>', T.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight ); directLight.color *= uSun;')); }; m.customProgramCacheKey = () => 'actor'; }
    this.rest = ['Spine2', 'Neck', 'Head', 'LeftEye', 'RightEye'].filter(b => this.bones[b]).map(b => [this.bones[b], this.bones[b].quaternion.clone()]);
    this.now = null; this.yaw = this.pitch = 0; this.blinkAt = 1; this.blinkT = 9; this.steady = false; this.stare = false; this.talking = 0; this.path = []; this.wait = 0; this.step = 0; this.speed = 1.05; this.onStep = null;
  }
  play(n, fade = .35, rate = 1) { const a = this.clips[n]; if (!a || this.now === a) return; a.reset().setEffectiveTimeScale(rate).setEffectiveWeight(1).fadeIn(fade).play(); if (fade === 0) a.setEffectiveWeight(1); this.now?.fadeOut(fade); this.now = a; }
  put(x, z, ry, y = 0) { this.root.position.set(x, y, z); this.root.rotation.y = ry; }
  sit(x, y, z) { // 엉덩이가 의자에 닿도록 맞춘다
    this.mix.update(0); this.root.updateMatrixWorld(true); const h = this.bones.Hips.getWorldPosition(new T.Vector3()); this.root.position.x += x - h.x; this.root.position.y += y - h.y; this.root.position.z += z - h.z;
  }
  morph(n, v) { for (const o of this.face) { const i = o.morphTargetDictionary?.[n]; if (i !== undefined) o.morphTargetInfluences[i] = v; } }
  route(L, ry, rest = 'Idle') { this.face2 = undefined; const go = () => { const p = L.shift(); if (p) { this.arrive = go; this.walkTo(...p); } else { this.arrive = null; this.face2 = ry; this.play(rest); } }; go(); }
  walkTo(x, z) { this.dest = [x, z]; this.play('Walk'); }
  update(dt, eye, L) {
    if (this.frozen) return;
    const p = this.root.position; if (this.shiver) this.root.rotation.z = Math.sin(performance.now() * .043) * .006;
    if (this.dest) { const dx = this.dest[0] - p.x, dz = this.dest[1] - p.z, d = Math.hypot(dx, dz), want = Math.atan2(dx, dz); let t = want - this.root.rotation.y; t = Math.atan2(Math.sin(t), Math.cos(t)); this.root.rotation.y += T.MathUtils.clamp(t, -dt * 3.6, dt * 3.6);
      if (d < .06) { this.dest = null; if (!this.arrive) this.play('Idle'); this.arrive?.(); } else { const s = Math.min(d, dt * this.speed * Math.max(.15, Math.cos(t))); p.x += dx / d * s; p.z += dz / d * s; this.step += s; if (this.step > .62) { this.step = 0; this.onStep?.(p); } } }
    else if (this.face2 !== undefined) { let t = this.face2 - this.root.rotation.y; t = Math.atan2(Math.sin(t), Math.cos(t)); this.root.rotation.y += T.MathUtils.clamp(t, -dt * 2.6, dt * 2.6); }
    for (const [o, r] of this.rest) o.quaternion.copy(r); this.mix.update(dt); for (const [o, r] of this.rest) r.copy(o.quaternion);
    // 플레이어가 가까우면 고개와 눈이 따라온다
    const H = this.bones.Head; this.root.updateMatrixWorld(true); H.getWorldPosition(v1); v2.copy(eye).sub(v1); const dist = v2.length(); let ty = Math.atan2(v2.x, v2.z) - this.root.rotation.y; ty = Math.atan2(Math.sin(ty), Math.cos(ty)); const tp = Math.atan2(v2.y, Math.hypot(v2.x, v2.z));
    const see = this.look !== false && (this.stare || dist < 4.2) && Math.abs(ty) < 1.9; const gy = see ? T.MathUtils.clamp(ty, -1.15, 1.15) : 0, gp = see ? T.MathUtils.clamp(tp, -.5, .45) : 0, k = 1 - Math.exp(-dt * (this.stare ? 9 : 3.5)); this.yaw += (gy - this.yaw) * k; this.pitch += (gp - this.pitch) * k;
    const right = v2.set(Math.cos(this.root.rotation.y + this.yaw), 0, -Math.sin(this.root.rotation.y + this.yaw));
    for (const [b, w] of [['Spine2', .15], ['Neck', .35], ['Head', .5]]) { const o = this.bones[b]; o.rotateOnWorldAxis(up, this.yaw * w); o.updateMatrixWorld(true); }
    H.rotateOnWorldAxis(right, -this.pitch * .8); H.updateMatrixWorld(true);
    for (const b of ['LeftEye', 'RightEye']) this.bones[b]?.rotateOnWorldAxis(up, T.MathUtils.clamp((see ? ty : 0) - this.yaw, -.35, .35));
    // 눈 깜빡임. 선생님은 언제나 같은 간격으로 깜빡인다.
    this.blinkAt -= dt; if (this.blinkAt < 0 && !this.stare) { this.blinkT = 0; this.blinkAt = this.steady ? 4 : 1.6 + Math.random() * 4; } this.blinkT += dt; const b = this.blinkT < .07 ? this.blinkT / .07 : this.blinkT < .19 ? 1 - (this.blinkT - .07) / .12 : 0; this.morph('eyeBlinkLeft', b); this.morph('eyeBlinkRight', b);
    this.talking = Math.max(0, this.talking - dt); const t = performance.now() / 1000; this.morph('jawOpen', this.talking > 0 ? .16 + .16 * Math.sin(t * 17) * Math.sin(t * 5.3 + 1) : 0); this.morph('mouthSmile', this.smile || 0);
    // 서 있는 자리의 밝기
    const [d, l] = this.world.probe(p.x, p.z), E = d * L.day + l * (p.z < -.1 && !L.out ? L.hall : L.lamp), I = E / Math.max(.05, L.center) * L.env * 1.4; this.sun.value = L.out || p.z > 0 ? 1 : 0; for (const m of this.mats) m.envMapIntensity = I;
  }
  // 보이지 않고 그림자만 남긴다
  shade(on) { for (const m of this.mats) { m.colorWrite = !on; m.depthWrite = !on; m.needsUpdate = true; } }
  layer(n) { this.root.traverse(o => { if (o.isMesh) o.layers.set(n); }); }
  head(out = new T.Vector3()) { return this.bones.Head.getWorldPosition(out); }
}
