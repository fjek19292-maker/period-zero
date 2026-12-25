// 메인 화면: 달빛이 드는 빈 교실, 13번 책상 위의 VR 기기
import * as T from 'three';
export const SEAT13 = [4.79, 3.59];
export function headset(scene) {
  const g = new T.Group(), mats = [], S = o => { const m = new T.MeshStandardMaterial(o); mats.push(m); return m; };
  const shell = S({ color: '#d9dcdc', roughness: .32 }), dark = S({ color: '#17191c', roughness: .22 }), foam = S({ color: '#26282b', roughness: .95 }), band = S({ color: '#3a3d42', roughness: .85, side: T.DoubleSide });
  const rr = (w, h, r) => { const s = new T.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(-.018, -y); s.quadraticCurveTo(0, -y + .026, .018, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s; };
  const add = (geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; }, ex = (s, d, b) => new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 5, curveSegments: 14 });
  add(ex(rr(.165, .083, .034), .04, .011), shell, 0, .053, 0); add(ex(rr(.142, .062, .026), .004, .004), dark, 0, .053, .052); add(ex(rr(.15, .074, .03), .022, .006), foam, 0, .053, -.032);
  const pts = []; for (let i = 0; i <= 30; i++) { const a = Math.PI * i / 30; pts.push([Math.cos(a) * .092, -.012 - Math.sin(a) * .15]); } // 머리띠
  const bp = [], bi = [], w = .017; pts.forEach(([x, z], i) => { const y = .053 - .012 * Math.sin(Math.PI * i / 30); bp.push(x, y - w, z, x, y + w, z); if (i < 30) { const k = i * 2; bi.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }); const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute(bp, 3)); bg.setIndex(bi); bg.computeVertexNormals(); add(bg, band);
  for (const s of [-1, 1]) { const c = add(new T.CylinderGeometry(.013, .013, .008, 20), dark, s * .096, .053, -.004); c.rotation.z = Math.PI / 2; const l = add(new T.CylinderGeometry(.019, .019, .004, 24), dark, s * .034, .055, -.041); l.rotation.x = Math.PI / 2; }
  const led = add(new T.SphereGeometry(.0022, 10, 8), new T.MeshBasicMaterial({ color: '#ff5a72' }), .058, .053, .0615); led.castShadow = false;
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'), gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,110,130,1)'); gr.addColorStop(.25, 'rgba(255,70,95,.35)'); gr.addColorStop(1, 'rgba(255,60,90,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64);
  const glow = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(cv), blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); glow.scale.setScalar(.055); glow.position.set(.058, .053, .068); g.add(glow);
  g.position.set(SEAT13[0] - .02, .7068, SEAT13[1] - .06); g.rotation.y = 1.5; scene.add(g);
  const home = [g.position.clone(), g.rotation.y], copies = [0, 1, 2, 3, 4].map(() => { const c = g.clone(); c.visible = false; scene.add(c); return c; }), put = (o, [x, z], dz = .13) => { o.position.set(x - .45, .7068, z + dz); o.rotation.y = 1.45; o.visible = true; };
  return { group: g, mats, home() { g.position.copy(home[0]); g.rotation.y = home[1]; g.visible = true; copies.forEach(c => { c.visible = false; }); }, hide() { g.visible = false; copies.forEach(c => { c.visible = false; }); }, desks(mine, others) { put(g, mine, -.03); others.forEach((s, i) => { if (copies[i]) put(copies[i], s); }); }, pulse(t) { const p = .35 + .65 * Math.pow(.5 + .5 * Math.sin(t * 1.7), 3); led.material.color.setRGB(2.6 * p, .35 * p, .5 * p); glow.material.opacity = p; } };
}
const a = new T.Vector3(), b = new T.Vector3();
export function titleCam(cam, t, still) { // 숨 쉬듯 아주 조금 움직인다
  const w = still ? 0 : 1, tall = cam.aspect < 1; a.set(5.33 + Math.sin(t * .21) * .012 * w, .99 + Math.sin(t * .33) * .006 * w, 3.13 + Math.sin(t * .17) * .016 * w); if (tall) a.set(a.x + .12, a.y + .04, a.z - .1);
  tall ? b.set(4.86, .56, 3.52) : b.set(4.93, .84, 3.8); cam.position.copy(a); cam.up.set(0, 1, 0); cam.lookAt(b);
}
