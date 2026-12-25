// 파일 읽기: 연결이 잠깐 끊겨도 몇 번 다시 시도한다
const wait = ms => new Promise(r => setTimeout(r, ms));
export async function again(f, n = 4) { for (let i = 0; ; i++) try { return await f(); } catch (e) { if (i >= n - 1) throw e; await wait(500 * 2 ** i); } }
export const getJSON = u => again(async () => { const r = await fetch(u); if (!r.ok) throw Error(`${u} ${r.status}`); return r.json(); });
export function bytes(s) { if (Uint8Array.fromBase64) return Uint8Array.fromBase64(s).buffer; const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; }
