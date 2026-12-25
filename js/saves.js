// 저장: 자동 3칸, 수동 5칸, 챕터 시작 기록, 엔딩 기록. 모두 이 브라우저 안에 둔다.
import * as G from './engine.js';
const K = 'p0.save.', raw = { get(k) { try { return localStorage.getItem(K + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(K + k, v); return true; } catch { return false; } } };
const sum = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
const pack = o => { const s = JSON.stringify(o); return sum(s) + '|' + s; };
// 글자가 하나라도 깨지면 null. 부르는 쪽은 다음 자동 저장으로 넘어간다
const unpack = t => { if (!t) return null; const i = t.indexOf('|'), s = t.slice(i + 1); if (i < 1 || sum(s) !== t.slice(0, i)) return null; try { return JSON.parse(s); } catch { return null; } };
export const VERSION = 2;
export function valid(s, book) { try { if (!s || s.v !== VERSION) return false; const st = G.load(s.st); const c = book.chapters[st.pos.c], sc = c && c.scenes[st.pos.s]; return !!sc && st.pos.i <= sc.ops.length; } catch { return false; } }
export const Saves = {
  ok: true, book: null,
  put(k, s) { this.ok = raw.set(k, pack(s)); return this.ok; }, get(k) { const s = unpack(raw.get(k)); return valid(s, this.book) ? s : null; },
  auto(s, mark) { if (mark) { const a = raw.get('auto1'), b = raw.get('auto2'); if (b) raw.set('auto3', b); if (a) raw.set('auto2', a); } return this.put('auto1', s); },
  list() { return ['auto1', 'auto2', 'auto3', 'm1', 'm2', 'm3', 'm4', 'm5'].map(k => ({ k, s: this.get(k) })); },
  latest() { return this.list().filter(x => x.s && x.k.startsWith('auto')).sort((a, b) => b.s.at - a.s.at)[0]?.s || this.list().filter(x => x.s).sort((a, b) => b.s.at - a.s.at)[0]?.s || null; },
  mark(id, s) { this.put('ch.' + id, s); }, marked(id) { return this.get('ch.' + id); },
  ends() { return unpack(raw.get('ends')) || {}; }, addEnd(k) { const e = this.ends(); e[k] = Date.now(); raw.set('ends', pack(e)); },
  merge(got, from) { // 챕터 다시 하기로 찾은 것을 원래 진행에 합친다
    for (const k of ['auto1', 'auto2', 'auto3']) { const s = this.get(k); if (s && s.st.pos.c >= from) { for (const g of got) if (!s.st.got.includes(g)) s.st.got.push(g); this.put(k, s); } }
    this.book.chapters.forEach((c, i) => { if (i <= from) return; const s = this.marked(c.id); if (s) { for (const g of got) if (!s.st.got.includes(g)) s.st.got.push(g); this.mark(c.id, s); } });
  },
  code(s) { const b = new TextEncoder().encode(pack({ ...s, log: [] })); // 지난 대화는 빼고 짧게
    let t = ''; for (const x of b) t += String.fromCharCode(x); return 'P0-' + btoa(t); },
  decode(t) { try { const b = atob(t.trim().replace(/^P0-/, '').replace(/\s+/g, '')), s = unpack(new TextDecoder().decode(Uint8Array.from(b, c => c.charCodeAt(0)))); return valid(s, this.book) ? s : null; } catch { return null; } },
};
