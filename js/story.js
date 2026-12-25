// 이야기 진행: 대본 실행기가 내놓는 것을 대사, 선택지, 조사 대상으로 바꿔 보여 준다.
import * as G from './engine.js';
import { STAGES, BACK } from './stages.js';
import { Saves, VERSION } from './saves.js';
const $ = i => document.getElementById(i), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
export const EPI = { A: '다음 화는 같이 그린다.', B: '하루에 한 번씩, 이름을 부른다.', C: '좋은 아침입니다. 오늘도.', D: '괜찮아요. 아직 수업 시간이에요.', E: '구름은 열두 번째에서 돌아온다.', F: '나는 여기에 있다.' };
export const HINT = { A: '기록과 기억을 모두 되찾고, 다 함께 나간다면.', B: '혼자서 문을 연다면.', C: '맑은 아침을 한 번 더 바란다면.', D: '선생님을 끝까지 믿고, 이곳을 고치려 한다면.', E: '무언가를 놓친 채 다 함께 나간다면.', F: '빈 이름표의 주인이 스스로 대답한다면.' };
export const ENDS = { A: '진짜 하교', B: '혼자만의 현실', C: '영원한 수업', D: '새로운 선생님', E: '가짜 탈출', F: '존재하지 않는 아이' };
export const chapName = c => c.id === 'ep' ? '에필로그' : c.id === 'ch00' ? '프롤로그' : +c.id.slice(2) + '장';
const LOW = {
  doha: '방금 네가 먼저 말했잖아. 똑같은 말을. 이번이 두 번째야.', jian: '출석부에 네 이름이 두 번 적혀 있어요. 하나는 흐려지고 있고요.', minjae: '야, 너 언제부터 거기 서 있었어? ……아까부터? 아까가 언젠데.', yuna: '네 숨소리가 반 박자 늦게 들려. 너한테서 말고, 네 뒤에서.',
  siu: '잡음이 커졌어. 네가 가까이 오면 더 커져.', mom: '밥은 먹었니? ……방금 먹었지. 그럼 다시 먹자.', eun: '방금 거울에 네가 안 보였다? 히히, 장난이야.', teacher: '표정이 안 좋네요. 괜찮아요. 곧 잊어버리게 될 거예요.',
};
const WHO = { '도하': 'doha', '지안': 'jian', '민재': 'minjae', '유나': 'yuna', '시우': 'siu', '선생님': 'teacher', '엄마': 'mom', '은별': 'eun', '진짜 선생님': 'real' };
const LINE = new RegExp(`^(또 다른 나|${Object.keys(WHO).join('|')}|나|화면|기록): (.+)$`);

export class Story {
  constructor(book, d) { this.book = book; this.d = d; this.on = false; this.queue = []; this.log = []; this.busy = false; this.key = ''; this.mode = 'none'; $('dlg').onclick = () => this.tap(); }
  get roam() { return this.on && !this.busy && (this.mode === 'free' || this.mode === 'go'); }
  get picking() { return this.mode === 'free' && this.pick3d; }
  get answer() { const p = this.st.pos, op = this.chapter.scenes[p.s].ops[p.i]; return (p.o === null ? op : op.options[p.o].body[p.k])?.answer; }
  get stage() { return this.stageOf(this.key); }
  stageOf(key) { let s = STAGES[key]; if (typeof s === 'function') s = s(this.st); if (s?.rooms) { const i = this.st?.amb?.[key + '#'] || 0; s = { ...s, ...s.rooms[i], room: i }; } return s; }
  async hop(to) { // 문을 열면 엉뚱한 장소가 나온다
    if (this.busy) return; this.busy = true; this.mode = 'wait'; this.clear(); await this.d.fade(true); if (!this.on) return; this.st.amb[this.key + '#'] = to; const g = this.stage; await this.d.ready(g); this.d.setStage(g, null, false, {}); await this.d.fade(false); this.busy = false; this.show(this.v); this.save(); }
  get chapter() { return this.book.chapters[this.st.pos.c]; }
  snapshot() { return { v: VERSION, at: Date.now(), sec: Math.round(this.sec), st: JSON.parse(JSON.stringify(this.st)), sc: this.scid(), log: this.log.slice(-40), world: this.mode === 'go' ? null : this.d.where() }; }
  scid() { const s = this.chapter?.scenes[this.st.pos.s]; return s ? s.id + ':' + s.ops.length : ''; }
  mend(sc) { // 대본이 늘어난 뒤에도 예전 저장을 이어 쓴다: 바뀐 장면은 그 장면 처음으로
    const c = this.chapter, p = this.st.pos; if (sc === undefined) { if (p.c < 2) this.st.pos = { c: p.c, s: 0, i: 0, o: null, k: 0 }; return p.c < 2; } if (!c || sc === this.scid()) return false; const i = c.scenes.findIndex(x => x.id === String(sc).split(':')[0]); this.st.pos = { c: p.c, s: Math.max(0, i), i: 0, o: null, k: 0 }; return true; }
  save(mark) { if (!this.on || this.st.over) return true; if (this.replay) return true; return Saves.auto(this.snapshot(), mark); }

  async begin(s, { fresh = false, replay = false } = {}) { this.on = true; this.boxOpen = false; this.st = G.load(s.st); this.st.amb ??= {}; this.sec = s.sec || 0; this.log = s.log || []; this.replay = replay ? { from: this.st.pos.c, got: [] } : null; this.queue = []; this.key = ''; this.world = fresh ? null : s.world; if (!fresh && this.mend(s.sc)) this.world = null; this.arrive?.(false); this.run = (this.run || 0) + 1; this.clear(); await this.next(true); }
  stop() { this.on = false; this.arrive?.(false); this.arrive = null; this.clear(); this.mode = 'none'; }
  clear() { $('dlg').hidden = $('pick').hidden = $('leave').hidden = true; $('pick').replaceChildren(); clearInterval(this.typing); this.full = null; this.pick3d = null; this.d.task(null); }

  async next(first) {
    if (!this.on) return; this.clear();
    const had = this.st.got.length, ch = this.st.pos.c, v = G.view(this.book, this.st), c = this.chapter, key = c.id + '/' + c.scenes[this.st.pos.s].id;
    this.st.got.slice(had).forEach(g => this.got(g));
    if (v.type === 'over') return this.over();
    if (this.replay && c !== this.book.chapters[this.replay.from] && c.id !== 'ep') { this.mode = 'wait'; this.d.replayEnd(); return; }
    if (key !== this.key) { const n = this.run; if (!await this.enter(key, first, ch) || n !== this.run || !this.on) return; }
    if (this.st.got.length > had) this.save(true); this.show(v);
  }
  async enter(key, first) {
    const c = this.chapter, s = c.scenes[this.st.pos.s], old = this.key, newCh = !old || old.split('/')[0] !== c.id, was = this.stage; if (was?.out && !first && !this.d.instant && !await this.walk(was.out)) return false; this.busy = true; this.mode = 'wait'; const now = this.stageOf(key);
    const same = was && now && now.keep && !newCh; if (!same) await this.d.fade(true, newCh ? `${chapName(c)}. ${c.title}` : ''); this.key = key;
    this.flat = !now; document.body.classList.toggle('flat', this.flat); $('place').textContent = s.map; $('place').hidden = !this.flat;
    if (now) await this.d.ready(now); if (now) this.d.setStage(now, first ? this.world : null, same, { done: s.ops.slice(0, this.st.pos.i).some(o => o.type === 'puzzle'), kicked: !!this.st.seen['ch00.kick'], past: s.ops.slice(0, this.st.pos.i).map(o => o.text).filter(Boolean) }); else this.d.setFlat(BACK[c.id]);
    this.st.amb ??= {}; if (newCh && !first && !this.replay) { Saves.mark(c.id, this.snapshot()); this.save(true); } else if (first && !this.world && !this.replay && this.st.pos.s === 0) { Saves.mark(c.id, this.snapshot()); this.save(true); }
    this.world = null; if (!same) { if (newCh) await this.d.wait(900); this.d.goal(c.id === 'ep' ? '' : s.goal); await this.d.fade(false); } else this.d.goal(s.goal); this.busy = false; return true;
  }
  walk(o) { this.clear(); this.mode = 'go'; this.d.free(true); this.d.goal(o.goal); this.d.target(o.at); return new Promise(res => { this.arrive = ok => { this.arrive = null; this.d.target(null); this.d.free(false); this.mode = 'wait'; res(ok); }; }); } // 다음 장면으로 직접 걸어간다
  got(id) { const it = this.book.items[id]; this.d.toast(`얻음: ${it.name}`); this.log.push(['', `얻음: ${it.name}`]); if (this.replay) { this.replay.got.push(id); Saves.merge([id], this.replay.from); } }

  show(v) {
    this.v = v; const actor = WHO[v.who];
    if (v.type === 'cue') { this.d.cue(v.text); this.hook(v.text); if (!this.flat) { this.mode = 'wait'; this.d.wait(700).then(() => { if (this.on && this.v === v && !this.busy) this.step({}); }); return; } return this.speak('', v.text, 'cue'); }
    if (v.type === 'line' || v.type === 'note') { this.hook(v.text); this.log.push([v.who || '', v.text]); if (!this.flat && actor) this.d.speaker(actor, v.text); else this.d.speaker(null); if (v.who === '화면' && !this.flat) this.d.screen(v.text); return this.speak(v.who || '', v.text, v.type === 'note' ? 'note' : v.who === '화면' || v.who === '방송' ? 'screen' : ''); }
    this.d.speaker(null);
    switch (v.type) {
      case 'explore': {
        if (!this.flat) { this.mode = 'free'; if (v.canLeave && v.spots.every(s => s.seen)) return this.step({ leave: 1 }); $('leave').hidden = !v.canLeave; this.d.free(true); return; }
        const L = v.spots.map(s => [s.seen ? '살펴봄: ' + s.name : s.name, () => this.step({ id: s.id }), s.seen ? 'seen' : '']); if (v.canLeave) L.push(['다음으로 넘어간다', () => this.step({ leave: 1 }), 'main']); return this.options('무엇을 살펴볼까', L, v.canLeave ? '' : '꼭 살펴봐야 할 것이 남아 있습니다.');
      }
      case 'choice': if (this.in3d(v, '')) return; return this.options(v.text, v.options.map(o => [o.text, () => { this.log.push(['선택', o.text]); this.mark = true; this.step({ i: o.i }); }]));
      case 'puzzle': if (this.in3d(v, (this.miss === v.id ? '아닌 것 같다. ' : '') + v.hints.map((h, i) => `힌트 ${i + 1}. ${h}`).join(' '))) return; return this.options(v.text, v.options.map((o, i) => [o, () => this.step({ i })]), (this.miss === v.id ? '아닌 것 같다. ' : '') + v.hints.map((h, i) => `힌트 ${i + 1}. ${h}`).join(' '));
      case 'refute': if (!this.flat) this.d.screen(v.text.replace(/^화면이 말한다\. /, '')); return this.options(v.text, [...v.held.map(id => [this.book.items[id].name, () => this.step({ id })]), ['반박하지 못하고 넘어간다', () => this.step({ skip: 1 }), 'seen']], v.miss ? `이 증거로는 부족하다.${v.left ? ` 남은 기회 ${v.left}번` : ''}` : '맞는 증거를 고른다.');
      case 'recover': if (this.stage?.boxAt && !this.boxOpen && !v.active && (!this.d.instant || this.use3d)) { this.mode = 'free'; this.pick3d = v; this.d.single('유실물 보관함을 연다', this.stage.boxAt, () => { this.boxOpen = true; this.clear(); this.show(v); }); this.d.free(true); return; } return v.active ? this.options(v.question.text, v.question.options.map((o, i) => [o, () => this.step({ i })]), v.miss ? '다시 떠올려 보자.' : '') : this.options(`되찾을 것을 고른다. 증거 ${v.leftE}개, 기억 ${v.leftM}개까지 가능하다.`, [...v.list.map(id => [this.book.items[id].name, () => this.step({ pick: id })]), ['상자를 닫는다', () => this.step({ leave: 1 }), 'main']]);
    }
  }
  dial(v, hint) { // 번호 자물쇠: 숫자를 눌러 돌린다
    this.mode = 'pick'; this.d.free(false); this.d.cursor(true); const p = $('pick'), set = this.stage.dialSet?.[v.id] || [...'0123456789'], row = el('div', set.some(x => x.length > 1 && isNaN(x)) ? 'dial word' : 'dial'), n = v.options[0].split(', ').map(() => 0); p.replaceChildren(el('p', '', v.text)); if (hint) p.append(el('p', 'hint', hint)); n.forEach((_, i) => { const b = el('button', '', set[0]); b.setAttribute('aria-label', `${i + 1}번째 숫자`); b.onclick = () => { n[i] = (n[i] + 1) % set.length; b.textContent = set[n[i]]; this.d.tick?.(); }; row.append(b); }); const L = el('div', 'list'), go = el('button', 'main', this.stage.dialGo?.[v.id] || (typeof this.stage.dialGo === 'string' ? this.stage.dialGo : '이 번호로 열어 본다')); go.onclick = () => { if (this.busy) return; this.d.cursor(false); const i = v.options.indexOf(n.map(k => set[k]).join(', ')); this.step({ i: i < 0 ? (this.answer ? 0 : 1) : i }); }; L.append(go); p.append(row, L); p.hidden = false;
  }
  in3d(v, hint) { // 가상현실 안에서는 물건을 바라보고 고른다
    if (this.flat || (this.d.instant && !this.use3d) || this.text === v.id) return false; const P = this.d.picks(v, a => { if (this.v !== v || this.busy) return; if (a.dial === 2) { this.text = v.id; this.clear(); this.show(v); return; } if (a.dial) { this.clear(); return this.dial(v, hint); } if (v.type === 'choice') { this.log.push(['선택', v.options.find(o => o.i === a.i).text]); this.mark = true; } this.step(a); }); if (!P) return false; this.pick3d = v; this.mode = 'free'; this.d.task(v.type === 'choice' ? this.stage.zone ? '화면을 보고 고른다' : v.text : this.stage.task?.[v.id] || v.text, hint); this.d.free(true); return true;
  }
  byText() { const v = this.pick3d; if (!v) return; this.text = v.id; this.clear(); this.show(v); }
  speak(who, text, cls) { // 글자가 차례로 나타난다. 두드리면 한 번에, 다시 두드리면 다음으로
    this.mode = 'talk'; this.d.free(false); const box = $('dlg'); box.className = cls; $('who').textContent = who; $('who').hidden = !who; const t = $('line'); this.full = text; box.hidden = false; let i = 0; clearInterval(this.typing);
    if (this.d.instant) { t.textContent = text; this.full = null; return; } t.textContent = ''; const m = WHO[who] || { 방송: '#pa', 화면: '#scr' }[who]; if (m === '#pa' && this.pa !== this.v) { this.pa = this.v; this.d.chime(/지금은/.test(text)); } if (m === '#scr' && /ERROR|오류|실패|없습니다/.test(text) && this.pa !== this.v) { this.pa = this.v; this.d.chime(true); } this.typing = setInterval(() => { i++; t.textContent = text.slice(0, i); if (m && i % (m === '#scr' ? 2 : 3) === 1) this.d.voice(m); if (i >= text.length) { clearInterval(this.typing); this.full = null; } }, 28);
  }
  tap() { if (this.mode !== 'talk' || this.busy) return false; if (this.full != null) { clearInterval(this.typing); $('line').textContent = this.full; this.full = null; return true; } this.step({}); return true; }
  options(text, list, hint) {
    this.mode = 'pick'; this.d.free(false); this.d.cursor(true); const p = $('pick'), L = el('div', 'list'), born = performance.now(); /* 대화를 빨리 넘기다 잘못 고르지 않게 */ p.replaceChildren(); if (text) p.append(el('p', '', text)); if (hint) p.append(el('p', 'hint', hint));
    list.forEach(([t, fn, c], i) => { const b = el('button', c || '', t); b.dataset.n = i + 1; b.onclick = () => { if (this.busy || (!this.d.instant && performance.now() - born < 380)) return; this.d.cursor(false); fn(); }; L.append(b); }); p.append(L); p.hidden = false; p.scrollTop = 0; L.firstChild?.focus({ preventScroll: true });
  }
  step(a) {
    if (!this.on || this.busy) return; if (this.reading) return this.read(false);
    const v = this.v, out = G.act(this.book, this.st, a); this.miss = v.type === 'puzzle' && out.ok === false ? v.id : null;
    out.lines.forEach(t => { const m = t.match(LINE); this.queue.push(m ? { type: 'line', who: m[1], text: m[2] } : { type: 'note', text: t }); });
    out.got.forEach(g => this.got(g)); const mk = this.mark || out.got.length > 0; this.mark = false; this.read(mk);
  }
  read(mk) { // 조사 결과를 먼저 읽고 대본으로 돌아간다
    if (this.queue.length) { const q = this.queue.shift(); this.clear(); this.reading = true; this.show(q); this.save(mk); return; } this.reading = false; this.next().then(() => this.save(mk));
  }
  examine(id) { if (this.mode === 'free') { this.d.free(false); this.step({ id }); } }
  leave() { if (this.mode === 'free') { this.mode = 'wait'; this.step({ leave: 1 }); } }
  // 마음이 약해지면 친구들의 말도 달라진다. 한 사람에게 장면마다 한 번만
  lines(who) { const L = this.stage?.talk?.[who], c = this.st.pos.c; return L && LOW[who] && c > 1 && c < 12 && c !== 6 && (this.st.vars.sanity < 45 || this.st.amb['low' + this.key]) ? [...L, LOW[who]] : L; }
  chat(who) { const L = this.lines(who), k = this.key + who, i = this.st.amb[k] || 0; if (!L || i >= L.length) return; this.st.amb[k] = i + 1; if (L[i] === LOW[who]) this.st.amb['low' + this.key] = 1; const name = Object.keys(WHO).find(n => WHO[n] === who); this.queue.push({ type: 'line', who: name, text: L[i] }); this.d.free(false); this.read(false); }
  canChat(who) { const L = this.lines(who); return this.roam && L && (this.st.amb[this.key + who] || 0) < L.length; }
  peeked(n) { return !!this.st.amb[this.stageMap + n.id]; }
  get stageMap() { return this.key.split('/')[0] + ':'; }
  peek(n) { const k = this.stageMap + n.id, i = this.st.amb[k] || 0; this.st.amb[k] = i + 1; const t = n.t[Math.min(i, n.t.length - 1)]; this.queue.push(...(Array.isArray(t) ? t : [t]).map(x => ({ type: n.who ? 'line' : 'note', who: n.who, text: x }))); this.d.free(false); this.read(false); } // 읽을거리와 다른 반 아이들
  hook(t) { for (const [k, f] of this.stage?.on || []) if (t.includes(k)) f(this.d); }
  spots() { return this.mode === 'free' && this.v?.type === 'explore' ? this.v.spots : []; }
  over() { this.mode = 'over'; const e = this.st.ending; Saves.addEnd(e); this.d.ending(e, ENDS[e], `증거 ${G.value('E', this.st)}/12, 기억 ${G.value('M', this.st)}/10${G.value('X', this.st) ? `, 존재 조각 ${G.value('X', this.st)}/5` : ''}`); }
}
