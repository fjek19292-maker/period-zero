// 장소들(교실과 복도, 운동장, 1층 현관): 묶음 파일을 읽어 화면에 올리고, 미리 계산한 간접광을 재질에 섞는다.
import * as T from 'three';
import { getJSON, bytes, again } from './load.js';
export const light = { uDay: { value: new T.Color(1, 1, 1) }, uLamp: { value: new T.Color(1, 1, 1) }, uHall: { value: new T.Color(1, 1, 1) }, uMirror: { value: null }, uMirrorM: { value: new T.Matrix4() }, uMirrorK: { value: 0 }, uMode: { value: 0 } };

function patch(mat, floor, leaf) { // 간접광을 꼭짓점 값으로 바꾸고, 바닥에는 비친 모습을 더한다
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, light);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 bake; varying vec4 vBake; varying vec2 vZone; uniform mat4 uMirrorM; uniform float uMode; varying vec4 vMir;`)
      .replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wp = modelMatrix * vec4(transformed, 1.); vBake = bake; vZone = uMode > .5 ? vec2(0., 1.) : vec2(step(wp.z, -.12), step(-.12, wp.z) * step(-.4, wp.x) * step(wp.x, 9.4)); vMir = uMirrorM * wp;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 vBake; varying vec2 vZone; varying vec4 vMir; uniform vec3 uDay, uLamp, uHall; uniform sampler2D uMirror; uniform float uMirrorK;`)
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>' + (leaf ? '\n normal = normalize(vNormal);' : ''))
      .replace('#include <lights_fragment_begin>', T.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight ); directLight.color *= vZone.y;'))
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
      vec3 bk = vBake.rgb * vBake.rgb * 6. * uDay + vBake.a * vBake.a * 6. * mix(uLamp, uHall, vZone.x);
      irradiance = bk; radiance *= clamp(dot(bk, vec3(.4)), 0.02, 1.2);`)
      .replace('#include <opaque_fragment>', floor ? `
      if (uMirrorK > 0.) { vec2 mu = vMir.xy / vMir.w + normal.xz * .012; float gl = pow(1. - clamp(dot(normalize(vViewPosition), normal), 0., 1.), 3.);
        vec3 m = textureLod(uMirror, mu, ${floor.lod.toFixed(1)}).rgb * .5 + textureLod(uMirror, mu + vec2(.0, .004), ${(floor.lod + 1).toFixed(1)}).rgb * .3 + textureLod(uMirror, mu - vec2(.0, .006), ${(floor.lod + 1.6).toFixed(1)}).rgb * .2;
        outgoingLight = mix(outgoingLight, m, uMirrorK * (${floor.base} + ${floor.edge} * gl)); }
      #include <opaque_fragment>` : '#include <opaque_fragment>');
  };
  mat.customProgramCacheKey = () => 'bake' + (floor ? floor.lod : '') + (leaf ? 'leaf' : '');
  return mat;
}

const TL = new T.TextureLoader(), tex = (n, srgb = true, rep = true) => again(() => TL.loadAsync('tex/' + n)).then(t => { t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; });
const S = (o, f, l) => patch(new T.MeshStandardMaterial({ vertexColors: true, ...o }), f, l), NOCAST = ['glass', 'tube', 'floor', 'hall', 'sand', 'pave', 'road'];
async function readMap(file, mats, S) { // 묶음 파일 하나를 읽어 그릴 수 있는 모양으로 만든다
  const meta = await getJSON(`data/${file}.json`), bin = bytes(meta.bin); delete meta.bin;
  const group = new T.Group(), nodes = {}, A = (p, t, n, c, norm) => new T.BufferAttribute(new t(bin, p, n * c), c, norm); group.name = file;
  for (const p of meta.parts) {
    if (p.node === 'sky') continue;
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Int16Array(bin, p.pos, p.n * 4), 4, true)); g.setAttribute('normal', A(p.nor, Int8Array, p.n, 4, true)); g.setAttribute('uv', A(p.uv, Float32Array, p.n, 2)); g.setAttribute('bake', A(p.bake, Uint8Array, p.n, 4, true));
    // 색은 화면용 값이라 선형 값으로 바꾼다
    const c = new Uint8Array(bin, p.col, p.n * 4), f = new Float32Array(p.n * 3), k = new T.Color(); for (let i = 0; i < p.n; i++) { k.setRGB(c[i * 4] / 255, c[i * 4 + 1] / 255, c[i * 4 + 2] / 255, T.SRGBColorSpace); f[i * 3] = k.r; f[i * 3 + 1] = k.g; f[i * 3 + 2] = k.b; } g.setAttribute('color', new T.BufferAttribute(f, 3));
    g.setIndex(new T.BufferAttribute(p.big ? new Uint32Array(bin, p.ind, p.idx) : new Uint16Array(bin, p.ind, p.idx), 1)); g.computeBoundingSphere();
    const m = new T.Mesh(g, p.node === 'tint' ? mats.tint : p.node === 'food' ? mats.food : p.node.startsWith('lit') ? mats[p.node] : mats[p.mat]); m.scale.setScalar(p.scale); m.name = p.node + ':' + p.mat; m.castShadow = !NOCAST.includes(p.mat); m.receiveShadow = p.mat !== 'glass';
    if (p.mat === 'floor' || p.mat === 'hall') m.layers.set(1); if (p.mat === 'glass') m.renderOrder = 2;
    (nodes[p.node] ??= (() => { const q = new T.Group(); q.name = p.node; group.add(q); return q; })()).add(m);
  }
  const { x, z, nx, nz, step } = meta.grid || { x: -18, z: -2.9, nx: 73, nz: 22, step: .5 }, P = meta.probe, q = (a, b) => P[b * nx + a];
  const probe = (px, pz) => { const fx = T.MathUtils.clamp((px - x) / step, 0, nx - 1.01), fz = T.MathUtils.clamp((pz - z) / step, 0, nz - 1.01), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j; return [0, 1].map(k => (q(i, j)[k] * (1 - u) + q(i + 1, j)[k] * u) * (1 - v) + (q(i, j + 1)[k] * (1 - u) + q(i + 1, j + 1)[k] * u) * v); };
  return { group, nodes, solids: meta.solids, seats: meta.seats, spots: meta.spots, probe };
}
export { S as baked };
export async function loadWorld(scene, tick) {
  const tk = p => p.then(t => { tick(); return t; });
  const [floor, floorN, hall, wall, wallN, ceil, desk, door, board, atlas, cloth, outside, chalk, atlas3] = await Promise.all([tex('floor.jpg'), tex('floor_n.jpg', false), tex('hall.jpg'), tex('wall.jpg'), tex('wall_n.jpg', false), tex('ceil.jpg'), tex('desk.jpg'), tex('door.jpg'), tex('board.jpg', true, false), tex('atlas.jpg', true, false), tex('cloth.jpg'), tex('outside.jpg', true, false), tex('chalk.png', true, false), tex('atlas3.jpg', true, false)].map(tk));
  const mats = {
    floor: S({ map: floor, normalMap: floorN, normalScale: new T.Vector2(.5, .5), roughness: .42 }, { lod: 2.2, base: '.05', edge: '.5' }), hall: S({ map: hall, roughness: .28 }, { lod: 1.4, base: '.1', edge: '.62' }),
    wall: S({ map: wall, normalMap: wallN, normalScale: new T.Vector2(.35, .35), roughness: .82 }), ceil: S({ map: ceil, roughness: .95 }), desk: S({ map: desk, roughness: .46 }), door: S({ map: door, roughness: .5 }), board: S({ map: board, roughness: .62 }),
    atlas: S({ map: atlas, roughness: .72 }), cloth: S({ map: cloth, roughness: .95, side: T.DoubleSide }), matte: S({ roughness: .8 }), atlas3: S({ map: atlas3, roughness: .7 }), tint: S({ map: cloth, roughness: .95, side: T.DoubleSide }), food: S({ roughness: .5 }), gloss: S({ roughness: .3 }), metal: S({ roughness: .36, metalness: .75 }),
    frost: S({ roughness: .4, emissive: '#aebfc4', emissiveIntensity: .35 }), glass: S({ roughness: .04, transparent: true, opacity: .1, depthWrite: false, side: T.DoubleSide }),
    tube: new T.MeshBasicMaterial({ color: '#fff' }), sky: new T.MeshBasicMaterial({ map: outside, side: T.DoubleSide, fog: false }),
  };
  outside.wrapS = T.MirroredRepeatWrapping; outside.repeat.set(4, 1); const dg = new T.CylinderGeometry(60, 60, 100, 64, 1, true), du = dg.attributes.uv; for (let i = 0; i < du.count; i++) du.setY(i, du.getY(i) * 2); const dome = new T.Mesh(dg, mats.sky); dome.position.y = 30.8; dome.rotation.y = 1.02; scene.add(dome);
  const maps = { class: await tk(readMap('world', mats, S)) }, C = maps.class, group = C.group; scene.add(group);
  const ch = new T.Mesh(new T.PlaneGeometry(4.2, 1.2), new T.MeshBasicMaterial({ map: chalk, transparent: true, depthWrite: false })); ch.position.set(.0385, 1.53, 3.75); ch.rotation.y = Math.PI / 2; ch.renderOrder = 1; group.add(ch);
  for (const y of [2.83, -.03]) { const c = new T.Mesh(new T.PlaneGeometry(37, 11), new T.MeshBasicMaterial({ color: '#1a1815', side: T.DoubleSide })); c.rotation.x = Math.PI / 2; c.position.set(0, y, 2.2); c.layers.set(1); c.castShadow = y > 1; group.add(c); } // 천장과 바닥 틈 막기
  // 벽시계 바늘
  const hands = [[.085, .012], [.125, .008], [.135, .0035]].map(([l, w], i) => { const g = new T.PlaneGeometry(w, l); g.translate(0, l * .38, 0); const h = new T.Mesh(g, new T.MeshBasicMaterial({ color: i === 2 ? '#a82820' : '#1c1c1c' })); h.rotation.order = 'YXZ'; h.rotation.y = Math.PI / 2; h.position.set(C.spots.clock[0] - .012 + i * .002, C.spots.clock[1], C.spots.clock[2]); group.add(h); return h; });
  const today = chalk, wipe = () => { if (ch.material.map !== today) ch.material.map.dispose(); }, write = async lines => { if (!lines) { wipe(); ch.material.map = today; ch.material.needsUpdate = true; return; } try { await document.fonts.load('60px Pen', lines.map(l => l[0]).join('')); } catch { } const c = document.createElement('canvas'); c.width = 1792; c.height = 512; const x = c.getContext('2d'); for (const [t, px, py, sz, col] of lines) { x.font = `${sz}px Pen, cursive`; x.fillStyle = col || '#f3f1e6'; x.fillText(t, px, py); }
    const im = x.getImageData(0, 0, 1792, 512); for (let i = 3; i < im.data.length; i += 4) if (im.data[i]) im.data[i] *= .55 + .45 * Math.random(); x.putImageData(im, 0, 0); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; wipe(); ch.material.map = t; ch.material.needsUpdate = true; };
  let more, more3, map = 'class', recent = ['class']; const loading = {};
  const extra = () => more ??= Promise.all(['atlas2.jpg', 'sand.jpg', 'pave.jpg', 'road.jpg', 'brick.jpg', 'plaster.jpg', 'hedge.jpg', 'leaf.png'].map((n, i) => tex(n, true, i > 0 && i < 7))).then(([atlas2, sand, pave, road, brick, plaster, hedge, leaf]) => Object.assign(mats, { atlas2: S({ map: atlas2, roughness: .75 }), sand: S({ map: sand, roughness: .97 }), pave: S({ map: pave, roughness: .9 }), road: S({ map: road, roughness: .93 }), brick: S({ map: brick, roughness: .88 }), plaster: S({ map: plaster, roughness: .92 }), hedge: S({ map: hedge, roughness: .95 }), leaf: S({ map: leaf, roughness: .9, alphaTest: .45, side: T.DoubleSide }, null, true) }));
  const extra3 = () => more3 ??= Promise.all([tex('tile.jpg'), tex('books.jpg'), tex('atlas4.jpg', true, false)]).then(([tile, books, atlas4]) => Object.assign(mats, { atlas4: S({ map: atlas4, roughness: .7 }), lit: new T.MeshBasicMaterial({ map: atlas4 }), lit24: new T.MeshBasicMaterial({ map: atlas4 }), tile: S({ map: tile, roughness: .3 }), books: S({ map: books, roughness: .75 }) }));
  const W = {
    mats, write, chalk: ch, hands, maps, dome, nodes: C.nodes, seats: C.seats, get map() { return map; }, get solids() { return maps[map].solids; }, probe: (x, z) => maps[map].probe(x, z),
    // 장소는 처음 쓸 때 읽는다. 만들어 넣는 장소(가상현실)는 add로 넣는다
    ready(m) { return maps[m] ? Promise.resolve() : loading[m] ??= Promise.all([extra(), m === 'yard' ? 0 : extra3()]).then(() => readMap(m, mats, S)).then(r => { r.group.visible = false; maps[m] = r; scene.add(r.group); }).catch(e => { delete loading[m]; more = more3 = null; throw e; }); },
    add(m, r) { r.group.visible = false; maps[m] = r; scene.add(r.group); },
    // 떠난 장소의 모양과 그림을 그래픽 메모리에서 내린다. 다시 가면 저절로 올라간다
    trim() { recent = [map, ...recent.filter(k => k !== map)]; for (const k of recent.splice(2)) { maps[k].group.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh) o.geometry.dispose(); }); } if (!recent.includes('yard')) for (const n of ['sand', 'pave', 'road', 'hedge', 'leaf']) mats[n]?.map.dispose(); },
    use(m) { map = m; for (const [k, r] of Object.entries(maps)) r.group.visible = k === m; light.uMode.value = m === 'class' ? 0 : 1; dome.visible = !maps[m].nosky; dome.scale.set(m === 'yard' ? 1.7 : 1, m === 'yard' ? 1.25 : 1, m === 'yard' ? 1.7 : 1); dome.position.y = m === 'yard' ? 38 : 30.8; },
  };
  return W;
}

// 바닥에 비치는 모습. y=0 평면 기준으로 뒤집은 시점에서 한 번 더 그린다.
export class Mirror {
  constructor() { this.cam = new T.PerspectiveCamera(); this.rt = new T.WebGLRenderTarget(512, 512, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }); this.size = 0; }
  render(renderer, scene, camera) {
    if (!this.size || this.off) { light.uMirrorK.value = 0; return; }
    const d = renderer.getDrawingBufferSize(new T.Vector2()).multiplyScalar(this.size), w = d.x | 0, h = d.y | 0; if (this.rt.width !== w || this.rt.height !== h) this.rt.setSize(w, h);
    const p = camera.getWorldPosition(new T.Vector3()), f = camera.getWorldDirection(new T.Vector3()), c = this.cam; c.position.set(p.x, -p.y, p.z); const up = new T.Vector3(0, 1, 0).applyQuaternion(camera.quaternion); up.y *= -1; c.up.copy(up).negate();
    c.lookAt(p.x + f.x, -p.y - f.y, p.z + f.z); c.projectionMatrix.copy(camera.projectionMatrix); c.projectionMatrixInverse.copy(camera.projectionMatrixInverse); c.updateMatrixWorld(); c.matrixWorldInverse.copy(c.matrixWorld).invert(); c.layers.set(0); if (this.people) c.layers.enable(2);
    light.uMirrorM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    const nu = renderer.shadowMap.needsUpdate, su = renderer.shadowMap.autoUpdate, tm = renderer.toneMapping; renderer.shadowMap.autoUpdate = renderer.shadowMap.needsUpdate = false; renderer.toneMapping = T.NoToneMapping; light.uMirrorK.value = 0; light.uMirror.value = null;
    renderer.setRenderTarget(this.rt); renderer.clear(); renderer.render(scene, c); renderer.setRenderTarget(null);
    renderer.shadowMap.autoUpdate = su; renderer.shadowMap.needsUpdate = nu; renderer.toneMapping = tm; light.uMirror.value = this.rt.texture; light.uMirrorK.value = 1;
  }
}
