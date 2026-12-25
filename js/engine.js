// 제0교시 이야기 실행기. 화면과 무관한 순수 로직이라 대본 시험판, 자동 검사, 3D 게임이 함께 쓴다.
export const SAVE_VERSION = 1;
export const VARS = { sanity: 80, reality: 50, teacher: 50, error: 10 };
export const FRIENDS = { doha: 40, jian: 40, minjae: 40, yuna: 40, siu: 40 };
export const SOFT = { sanity: 0.6, reality: 0.35 };
export const TOTAL = { E: 12, M: 10, X: 5 };

const clamp = n => Math.max(0, Math.min(100, n));
const clone = o => JSON.parse(JSON.stringify(o));

/* ---------- 조사 처리: {n아} {food을} ---------- */
const JOSA = { '아': ['아', '야'], '이': ['이', '가'], '은': ['은', '는'], '을': ['을', '를'], '과': ['과', '와'], '이라': ['이라', '라'], '이야': ['이야', '야'] };
const hasFinal = w => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 > 0; };
export function fill(text, st) {
  return text.replace(/\{([a-z]+)([가-힣]*)\}/g, (_, key, j) => {
    const w = key === 'n' ? st.name : (st.words[key] ?? '');
    return w + (j ? (JOSA[j] ? JOSA[j][hasFinal(w) ? 0 : 1] : j) : '');
  });
}

/* ---------- 조건: a>=60 & ch02.report=tell & !has:E05 ---------- */
export function test(cond, st) {
  if (!cond) return true;
  return cond.split('&').every(raw => {
    let t = raw.trim(), neg = false;
    if (t[0] === '!') { neg = true; t = t.slice(1); }
    return neg !== atom(t, st);
  });
}
function atom(t, st) {
  let m;
  if ((m = t.match(/^has:(\w+)$/))) return st.got.includes(m[1]);
  if ((m = t.match(/^flag:(\w+)$/))) return !!st.flags[m[1]];
  if ((m = t.match(/^([\w]+\.[\w]+)=(\w+)$/))) return st.choices[m[1]] === m[2];
  if ((m = t.match(/^(\w+)(>=|<)(\d+)$/))) { const v = value(m[1], st); return m[2] === '>=' ? v >= +m[3] : v < +m[3]; }
  throw new Error('알 수 없는 조건: ' + t);
}
export function value(k, st) {
  if (k in TOTAL) return st.got.filter(g => g[0] === k).length;
  if (k in st.vars) return st.vars[k];
  if (k in st.friends) return st.friends[k];
  if (k === 'refuted') return st.refuted;
  throw new Error('알 수 없는 변수: ' + k);
}

/* ---------- 효과: +E01 sanity-5 flag:x say:food=카레 ---------- */
export function apply(fx, st) {
  if (!fx) return;
  for (const t of fx.trim().split(/\s+/)) {
    let m;
    if (!t) continue;
    if ((m = t.match(/^\+([EMX]\d+)$/))) { if (!st.got.includes(m[1])) { st.got.push(m[1]); st.fresh.push(m[1]); } }
    else if ((m = t.match(/^flag:(\w+)$/))) st.flags[m[1]] = true;
    else if ((m = t.match(/^say:(\w+)=(.+)$/))) st.words[m[1]] = m[2].replace(/_/g, ' ');
    else if ((m = t.match(/^(\w+)([+-]\d+)$/))) {
      const box = m[1] in st.vars ? st.vars : m[1] in st.friends ? st.friends : null;
      if (!box) throw new Error('알 수 없는 효과: ' + t);
      const v = box[m[1]], d = +m[2];
      // 정신 안정도와 현실 인식도는 자주 변하므로 끝값에 붙지 않게, 끝에 가까울수록 천천히 움직인다.
      if (m[1] in SOFT) box[m[1]] = Math.round(10 * clamp(v + d * SOFT[m[1]] * (d > 0 ? 100 - v : v) / 50)) / 10;
      else box[m[1]] = clamp(v + d);
    } else throw new Error('알 수 없는 효과: ' + t);
  }
}

/* ---------- 엔딩 판정. 설계 보고서의 분기도와 같은 순서 ---------- */
export function judge({ reset, decision, declare, E, M, X, refuted, teacher }) {
  if (reset) return 'C';
  if (decision === 'rescue') {
    if (X >= 5 && declare && E >= 10 && M >= 8) return 'F';
    if (E >= 12 && M >= 10 && refuted >= 3) return 'A';
    return 'E';
  }
  if (decision === 'repair') return teacher >= 60 ? 'D' : 'C';
  return E >= 6 ? 'B' : 'E';
}
export const judgeState = st => judge({
  reset: !!st.flags.reset, declare: !!st.flags.declare, decision: st.choices['ch11.decision'],
  E: value('E', st), M: value('M', st), X: value('X', st), refuted: st.refuted, teacher: st.vars.teacher,
});

/* ---------- 진행 ---------- */
export function create(name) {
  return {
    version: SAVE_VERSION, name: name || '하람', pos: { c: 0, s: 0, i: 0, o: null, k: 0 },
    vars: { ...VARS }, friends: { ...FRIENDS }, got: [], fresh: [], flags: {}, words: {}, choices: {},
    seen: {}, tries: {}, refuted: 0, recover: null, ending: null, over: false,
  };
}
export const load = json => {
  const st = typeof json === 'string' ? JSON.parse(json) : clone(json);
  if (st.version !== SAVE_VERSION) throw new Error('지원하지 않는 저장 버전: ' + st.version);
  st.words.first ??= '눈이 온 날'; // 1교시 장면이 생기기 전의 저장
  return st;
};

const scene = (book, st) => book.chapters[st.pos.c].scenes[st.pos.s];
function opAt(book, st) {
  const ops = scene(book, st).ops, p = st.pos;
  return p.o === null ? ops[p.i] : ops[p.i].options[p.o].body[p.k];
}
function step(st, op) {
  const p = st.pos;
  if (p.o === null) p.i++;
  else { p.k++; }
}
function jump(book, st, id) {
  const s = book.chapters[st.pos.c].scenes.findIndex(x => x.id === id);
  if (s < 0) throw new Error('없는 장면: ' + id);
  st.pos = { c: st.pos.c, s, i: 0, o: null, k: 0 };
}

// 화면에 보여 줄 것이 나올 때까지 진행하고, 그 내용을 돌려준다.
export function view(book, st) {
  for (let guard = 0; guard < 5000; guard++) {
    if (st.over) return { type: 'over', ending: st.ending };
    const p = st.pos;
    if (p.o !== null && p.k >= scene(book, st).ops[p.i].options[p.o].body.length) { p.o = null; p.k = 0; p.i++; }
    if (p.o === null && p.i >= scene(book, st).ops.length) {
      if (p.s + 1 < book.chapters[p.c].scenes.length) st.pos = { c: p.c, s: p.s + 1, i: 0, o: null, k: 0 };
      else if (p.c + 1 < book.chapters.length) st.pos = { c: p.c + 1, s: 0, i: 0, o: null, k: 0 };
      else st.over = true;
      continue;
    }
    const op = opAt(book, st);
    if (op.type !== 'explore' && !test(op.cond, st)) { step(st, op); continue; }
    switch (op.type) {
      case 'fx': apply(op.fx, st); step(st, op); continue;
      case 'goto': jump(book, st, op.to); continue;
      case 'line': case 'note': case 'cue': return { ...op, text: fill(op.text, st) };
      case 'explore': {
        const spots = op.spots.filter(x => test(x.cond, st)).map(x => ({ id: x.id, name: fill(x.name, st), must: x.must, seen: !!st.seen[x.id] }));
        if (!spots.length) { step(st, op); continue; }
        return { type: 'explore', spots, canLeave: spots.every(x => !x.must || x.seen) };
      }
      case 'choice': return { type: 'choice', id: op.id, text: fill(op.text, st), options: op.options.map((o, i) => ({ i, text: fill(o.text, st), ok: test(o.cond, st) })).filter(o => o.ok) };
      case 'puzzle': return { type: 'puzzle', id: op.id, text: fill(op.text, st), options: op.options.map(o => fill(o, st)), hints: op.hints.slice(0, st.tries[op.id] || 0) };
      case 'refute': return { type: 'refute', id: op.id, text: fill(op.text, st), held: st.got.filter(g => g[0] === 'E').sort(), left: op.tries ? op.tries - (st.tries[op.id] || 0) : null, miss: st.tries[op.id] || 0 };
      case 'recover': {
        if (!st.recover) st.recover = { E: op.e, M: op.m, active: null, miss: 0 };
        const r = st.recover;
        const list = Object.keys(book.recover).filter(id => !st.got.includes(id) && r[id[0]] > 0);
        if (!list.length) { step(st, op); continue; }
        const q = r.active && book.recover[r.active];
        return { type: 'recover', list, leftE: r.E, leftM: r.M, active: r.active, miss: r.miss, question: q && { text: q.text, options: q.options } };
      }
      case 'ending': {
        st.ending = judgeState(st);
        st.pos = { c: book.chapters.findIndex(c => c.id === 'ep'), s: 0, i: 0, o: null, k: 0 };
        jump(book, st, 'ep-' + st.ending);
        continue;
      }
      case 'end': st.over = true; continue;
      default: throw new Error('알 수 없는 단계: ' + op.type);
    }
  }
  throw new Error('진행이 끝나지 않음: ' + JSON.stringify(st.pos));
}

// 플레이어의 행동 하나를 처리하고, 바로 보여 줄 반응을 돌려준다.
export function act(book, st, a) {
  st.fresh = [];
  const op = opAt(book, st), out = { lines: [], got: [] };
  switch (op.type) {
    case 'line': case 'note': case 'cue': step(st, op); break;
    case 'explore':
      if (a.leave) {
        // 살피지 않고 지나친 이상 현상이 많을수록 현실 인식도가 조금씩 내려간다.
        const left = op.spots.filter(x => test(x.cond, st) && !st.seen[x.id]).length;
        if (left) apply('reality-' + left * 3, st);
        step(st, op);
      }
      else {
        const s = op.spots.find(x => x.id === a.id);
        out.lines = s.text.map(t => fill(t, st));
        if (!st.seen[s.id]) { st.seen[s.id] = 1; apply(s.fx, st); }
      }
      break;
    case 'choice': {
      const o = op.options[a.i];
      if (!test(o.cond, st)) throw new Error('고를 수 없는 선택');
      st.choices[op.id] = o.key; apply(o.fx, st);
      Object.assign(st.pos, { o: a.i, k: 0 });
      break;
    }
    case 'puzzle':
      out.ok = a.i === op.answer;
      if (out.ok) { apply(op.right, st); step(st, op); }
      else { st.tries[op.id] = (st.tries[op.id] || 0) + 1; apply(op.wrong, st); }
      break;
    case 'refute':
      if (a.skip) { out.ok = false; out.done = true; step(st, op); break; }
      out.ok = op.answers.includes(a.id);
      if (out.ok) { out.lines = op.win.map(t => fill(t, st)); apply(op.right, st); if (op.tries) st.refuted++; out.done = true; step(st, op); }
      else {
        st.tries[op.id] = (st.tries[op.id] || 0) + 1;
        if (op.tries && st.tries[op.id] >= op.tries) { out.done = true; step(st, op); }
      }
      break;
    case 'recover': {
      const r = st.recover;
      if (a.leave) { step(st, op); break; }
      if (a.pick) { r.active = a.pick; r.miss = 0; break; }
      out.ok = a.i === book.recover[r.active].answer;
      if (out.ok) { apply('+' + r.active, st); r[r.active[0]]--; r.active = null; r.miss = 0; } else r.miss++;
      break;
    }
  }
  out.got = st.fresh.slice();
  return out;
}
