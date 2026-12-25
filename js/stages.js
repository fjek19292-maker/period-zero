import { height } from './deep.js';
// 3D로 보여 주는 장면의 무대. 여기에 없는 장면은 글로 진행된다.
// 자리 번호 = 창 쪽으로 몇째 줄 * 5 + 앞에서 몇째. 12: 13번 자리, 23: 도하, 24: 나
const ME = [7.03, .74, 6.23], S13 = [4.79, .74, 3.59], DOOR = [7.95, .95, Math.PI - .75], BOX = [8.7, 1.25, 6.6, 2.4];
const CLASS = { doha: { seat: 23 }, yuna: { seat: 21 }, siu: { seat: 17 }, minjae: { seat: 8 }, jian: { seat: 2 } };
const DOHA_IN = [[7.97, -1.2], [7.97, .75], [8.32, 1.3], [8.3, 5.5], [6.5, 5.57]]; // 뒷문에서 도하 자리까지
const RING = (x, z) => ({ at: [x, z], ry: Math.atan2(-x, .9 - z) });
const VRCAST = { doha: { ...RING(1.75, -.7), y: .34 }, yuna: { ...RING(-1.9, -.9), y: .14 }, jian: RING(-2.7, .4), minjae: { ...RING(2.75, .5), y: .22 }, siu: RING(-1.3, 2.2) };
const HALLNOTES = [
  { id: 'fish', at: [8.9, 1.7, 4.35, 2.6], name: '그림 게시판 보기', t: ['가을 소풍 그림. 스물네 장이 네 줄로 붙어 있다.', '맨 아랫줄 끝에 압정만 하나 꽂혀 있다. 한 장이 더 있었던 것처럼.'] },
];
const PEN = i => [2.6 + 1.12 * (i % 5), .78, .95 + 1.32 * Math.floor(i / 5), 1.9], HIDE = tv => [{ name: '소파 뒤를 본다', at: [2.2, .7, 1.75, 2.2], i: 0 }, { name: '식탁 밑을 본다', at: [-2.4, .45, -.6, 2.2], i: 1 }, tv ? { name: '텔레비전 속을 들여다본다', at: [2.2, 1, -3.3, 3], i: 2 } : { name: '책장 옆을 본다', at: [.15, 1.1, 3.2, 2.2], i: 2 }];
const WEST0 = Math.PI / 2, MEMO0 = ['골 넣는 건 민재가 하고,', '키는 네가 더 크고,', '퍼런 장갑은 내가 빌려 옴.'], MEMO2 = ['기분 별로지?', '억지로 웃지 마.', '해 줄 말 있어. 쉬는 시간에 사물함 앞.', '줘 봐, 네 알림장. 나도 적을게.'];
export const STAGES = {
  'ch00/gate': {
    mood: 'yard', start: [.2, 30.4, 0], kids: 'gate', cast: { doha: { at: [.9, 31.6], ry: Math.PI }, minjae: { at: [-6.5, 14.4], ry: 1.2 } }, follow: ['doha'],
    on: [['가방을 툭', d => d.walkIn('doha', [.9, 31.5], [[1.15, 29.2], [.75, 28.7]], -.35)], ['공책을 펼친다', d => d.pic('comic')], ['이따 쉬는 시간에 그린다', d => d.pic(null)]],
    out: { at: [0, 17.4, 2.4], goal: '도하와 함께 운동장 쪽으로 걸어간다' },
    talk: { doha: ['어제 꿈에서도 학교에 왔다? 종이 계속 치는데 아무도 안 일어나는 거야.', '꿈에서도 지각할까 봐 뛰었어. 억울해.', '은행 밟지 마. 냄새 하루 종일 간다.'] },
    notes: [
      { id: 'plate', at: [3.2, 1.4, 26.45, 3], name: '학교 이름 읽기', t: ['온새벽초등학교. 글자 하나하나를 손으로 새긴 나무판이다.', '새벽의 새 자에 누가 스티커를 붙였다 뗀 자국이 있다.'] },
      { id: 'banner', at: [8.4, 1.05, 26.2, 5], name: '현수막 읽기', t: ['EDU-VR 체험 교육 선도학교. 지난주부터 걸려 있던 것 같은데, 언제 걸었는지는 못 봤다.'] },
    ],
  },
  'ch00/yard': {
    mood: 'yard', keep: true, start: [0, 17.2, 0], kids: 'yard', cast: { doha: { at: [.9, 17.8], ry: 3, keep: true }, minjae: { at: [-6.5, 14.4], ry: 1.2 } }, follow: ['doha'],
    spots: { 'ch00.kick': '@ball' },
    on: [['공이 데굴데굴', d => d.ball('roll')], ['발끝으로 공을 찬다', d => d.ball('kick')]],
    out: { at: [0, .75, 1.5], goal: '현관으로 들어간다' },
    talk: {
      doha: ['민재 쟤, 체육 창고 얘기만 나오면 말이 빨라져.', '교실까지 계단 시합 할 거지? 오늘은 안 봐준다.', '저기 구름 좀 봐. 아가미까지 있어.'],
      minjae: ['공 돌려줘서 고맙다. 아니, 뭐. 네가 차고 싶어서 찬 거지?', '10번은 아무나 다는 거 아니야. 연습을 매일 해야 돼.', '창고 전등은 스위치가 문 안쪽에 있어. 그러니까, 한 발은 들어가야 켤 수 있다고.'],
    },
    notes: [
      { id: 'plate', at: [3.2, 1.4, 26.45, 3], name: '학교 이름 읽기', t: ['온새벽초등학교. 글자 하나하나를 손으로 새긴 나무판이다.', '새벽의 새 자에 누가 스티커를 붙였다 뗀 자국이 있다.'] },
      { id: 'motto', at: [5.6, .9, 5.6, 2.6], name: '교훈이 새겨진 돌 보기', t: ['바르게, 슬기롭게, 함께. 함께의 께 자에 이끼가 조금 끼었다.', '뒷면에는 졸업생들이 몰래 새긴 이름이 있다. 하나는 돌로 긁어 지웠다.'] },
      { id: 'tap', at: [-9.4, .95, 1.3, 2.4], name: '수돗가 보기', t: ['수도꼭지 다섯 개. 맨 끝 것은 아무리 잠가도 한 방울씩 떨어진다.', '똑, 똑, 똑, 쉬고, 똑. 누가 박자를 맞추는 것 같다.'] },
      { id: 'slide', at: [-22.4, 1.0, 3.8, 3.4], name: '미끄럼틀 보기', t: ['1학년 때는 엄청 높았는데 지금은 내 가슴 높이다.', '……1학년 때 여기서 놀았던가? 놀았겠지. 다들 그랬으니까.'] },
      { id: 'bars', at: [-15, 1.3, 3.3, 2.6], name: '철봉 보기', t: ['제일 높은 철봉 아래만 흙이 파여 있다. 거꾸로 오르기 연습한 자리다.'] },
      { id: 'leaf', at: [4.6, .25, 17.4, 2.6], name: '떨어진 은행잎 보기', t: ['노란 잎이 동그랗게 쌓여 있다. 바람이 부는데도 모양이 흐트러지지 않는다.'] },
    ],
  },
  'ch00/hall': {
    mood: 'lobby', start: [0, -.75, 0], cast: { doha: { at: [1.1, -2.3], ry: -.3 } }, follow: ['doha'],
    spots: { 'ch00.shoes': [-4.45, .85, -2.75, 1.8], 'ch00.poster': [-3.86, 1.68, -7.9], 'ch00.photo': [5.6, 1.62, -7.9], 'ch00.lost': [-2.32, 1.66, -7.9] },
    out: { at: [-5.3, -7.1, 1.1], goal: '교무실 옆 방송실로 간다' },
    talk: { doha: ['나는 벌써 갈아 신었지. 실내화 신고 온 거 아니다. 진짜 아니다.', '교무실 앞에서는 조용히. 저 문은 소리가 없어도 열려.', '유나가 9월 독서왕이래. 책을 읽는 게 아니라 먹는 수준이야.'] },
    notes: [
      { id: 'menu', at: [-3.08, 1.68, -7.9], name: '급식 식단표 읽기', t: ['오늘은 쌀밥, 미역국, 불고기. 맨 아래에 우리 반 급식 인원이 적혀 있다. 24명.'] },
      { id: 'king', at: [-1.56, 1.66, -7.9], name: '독서왕 안내 읽기', t: ['9월의 독서왕, 6-3 오유나. 『거울 나라의 지도』 외 31권.', '유나는 상 받는 날에도 책을 읽고 있었다.'] },
      { id: 'map', at: [-6.95, 1.68, -1.55], name: '층별 안내 읽기', t: ['우리 학교는 3층까지 있다. 6학년은 전부 3층. 계단이 힘들다고 하면 선생님들은 그게 체력 교육이라고 한다.'] },
      { id: 'vote', at: [6.95, 1.55, -6.93], name: '전교 안전 약속 읽기', t: ['뛰지 않아요. 혼자 다니지 않아요. 종이 치면 자리로. 선생님 말씀 듣기.', '넷째 줄만 새로 붙인 것처럼 하얗다.'] },
      { id: 'cup', at: [6.5, 1.15, -6.3], name: '상장 진열장 보기', t: ['축구, 합창, 과학 상자. 작은 컵 하나에는 민재 이름이 있다. 저학년부 장려상.'] },
      { id: 'office', at: [-5.3, 1.3, -7.9], name: '교무실 문 살펴보기', t: ['불투명한 유리 너머로 누가 서 있는 것 같다. 가까이 가니 옷걸이였다.', '다시 보니 아무것도 없다. 옷걸이도.'] },
      { id: 'brolly', at: [3.75, .75, -.5, 1.8], name: '우산꽂이 보기', t: ['비도 안 오는데 우산이 여섯 개. 이름표는 다 떨어지고 없다.'] },
    ],
  },
  'ch00/radio': {
    mood: 'studioM', start: [-1.6, -.75, -.3], props: ['leds'], cast: { siu: { at: [.75, -1.75], ry: -.9 }, doha: { at: [-2.3, -1.3], ry: 1.2 } },
    spots: { 'ch00.sched': [-1.4, 2.0, -3.28, 2.8], 'ch00.tapes': [-2.8, 1.45, -1.7], 'ch00.safe': [2.46, .74, -2.6, 2.4] },
    picks: { 'ch00.patch': { seq: [{ name: '종 스위치', at: [-1.15, .93, -2.68, 2.4] }, { name: '마이크 스위치', at: [-.7, .93, -2.68, 2.4] }, { name: '음악 스위치', at: [-.25, .93, -2.68, 2.4] }], want: [0, 1, 2], fx: (d, i) => d.props.led(i) } },
    enter: (d, done) => { if (done) for (const i of [0, 1, 2]) d.props.led(i); }, on: [['초록 불이 차례로', d => { for (const i of [0, 1, 2]) d.props.led(i); }], ['우린 계단 두 칸씩', d => d.leave('doha', [[-1.9, -.5]])]],
    talk: { siu: ['선 하나만 헐거워도 소리가 울어. 사람이랑 비슷해.', '교장 선생님 방송 때 삐이 하면 나 진짜 전학 가야 돼.'], doha: ['여기 벽 만져 봐. 폭신해. 여기서 자면 잘 자겠다.', '시우는 긴장하면 더 어려운 말을 써. 지금 엄청 긴장한 거야.'] },
    notes: [
      { id: 'booth0', at: [-.55, 1.5, -3.3, 2.4], name: '유리 너머 보기', t: ['녹음하는 칸이다. 마이크가 천장에서 내려와 있다.', '유리에 우리 셋이 비친다. 내 모습만 조금 흐리다. 유리가 더러운가 보다.'] },
      { id: 'rec0', at: [-.08, 2.36, -3.2, 3.2], name: '빨간 표시등 보기', t: ['녹음 중. 시우는 저 불이 고장 났다고 했다. 고장 난 불치고는 아주 또렷하다.'] },
    ],
  },
  'ch00/floor3': {
    mood: 'morning', board: 'today', start: [13.4, -1.7, Math.PI / 2 - .1], crowd: 'sit', cast: { doha: { at: [11.9, -1.35], ry: 1.75 }, yuna: { seat: 21 }, siu: { seat: 17 }, jian: { seat: 2 } }, follow: ['doha'],
    spots: { 'ch00.vrposter': [-.6, 1.6, -.25], 'ch00.sky': [10.6, 1.6, -2.75, 2.4] },
    on: [['뒷문으로 들어가자', d => d.door('doorB', true)]],
    out: { at: [7.97, .3, .75], goal: '뒷문으로 6-3 교실에 들어간다' },
    talk: { doha: ['3층은 다 좋은데 화장실이 멀어.', '앞문은 끼이익 소리가 나. 뒷문이 정답이야.'] },
  },
  'ch00/class': {
    mood: 'morning', board: 'today', keep: true, start: DOOR, doors: { doorB: true }, crowd: 'sit', cast: { doha: { seat: 23, walk: DOHA_IN }, yuna: { seat: 21 }, siu: { seat: 17 }, jian: { seat: 2 } }, notes: HALLNOTES,
    spots: { 'ch00.seat': [...S13], 'ch00.back': [...ME], 'ch00.board': [.05, 1.5, 3.75], 'ch00.under': [ME[0], .5, ME[2]], 'ch00.bag': [ME[0] + .15, .78, ME[2]] },
    on: [['뒷문으로 민재가', d => { d.door('doorB', true); d.walkSeat('minjae', [7.97, -1.6], [[7.97, .75], [8.2, 1.62], [6.4, 1.61], [5.1, 1.61]], 8, 2.7); }], ['교실 문이 열린다', d => { d.door('doorF', true); d.walkIn('teacher', [1.03, -1.2], [[1.03, .55], [.75, 2.7]], Math.PI / 2); }], ['자, 1교시', d => { d.door('doorF', false); d.door('doorB', false); }]],
    talk: {
      doha: ['삼식이 이름은 네가 지은 거다? 삼 더하기 식이. 아직도 웃겨.', '너 가방 안 풀어? 1교시 곧 시작해.', '마지막 컷은 이따가 같이 그리자. 혼자 그리면 재미없어.'],
      jian: ['알림장은 꺼내 뒀어? 아니, 꺼내 뒀어요?', '교실에서는 뛰지 말아 주세요. ……뛸 것 같아서 미리 말했어요.', '오늘 결석은 없을 거예요. 명단에 그렇게 되어 있으니까.'],
      minjae: ['야, 이따 점심시간에 축구 한 판. 골키퍼는 네가 해.', '창고 청소 얘기 꺼내지 마라. 나 바쁘다고 했다.', '등번호 10번 아무나 다는 거 아니다. 내가 다는 거지.'],
      yuna: ['……이 책, 결말이 계속 바뀌는 것 같아. 읽을 때마다.', '비 온다고 했는데. 오늘이 아니었나.', '여기 앉으면 운동장이 다 보여. 구름도.'],
      siu: ['오늘 방송은 잡음이 좀 있었어. 들었어? 아무도 못 들었대.', 'VR 기기는 스물네 대야. 어제 세어 봤어. 왜 세었는지는 묻지 마.', '형광등 소리도 음이 있어. 저건 시 플랫에 가까워.'],
    },
  },
  'ch00/lesson': {
    mood: 'morning', board: 'today', seated: 24, crowd: 'sit', cast: { ...CLASS, teacher: { at: [1.9, 3.2], ry: Math.PI / 2 } },
    on: [['선생님이 공책에', d => d.walkIn('teacher', null, [[1.1, 3.6]], Math.PI / 2)], ['도하의 글씨다. 세 줄', d => d.memo(MEMO0)], ['줄마다 첫 글자. 골', d => d.memo(MEMO0, true)], ['앞을 볼까요', d => d.memo()]],
  },
  'ch01/science': {
    mood: 'science', start: [2.05, -3.5, 0], props: ['candles'], cast: { jian: { at: [.55, -4.45], ry: Math.PI / 2 }, yuna: { at: [3.75, -4.4], ry: -Math.PI / 2 }, doha: { at: [1.45, -5.6], ry: 0 }, minjae: { at: [2.15, -5.62], ry: 0 }, siu: { at: [2.9, -5.6], ry: -.1 }, teacher: { at: [-.5, -1.15], ry: Math.PI - .5 } },
    enter: (d, done) => d.props.candle(done ? 2 : 0), spots: { 'ch01.frame': [1.95, .95, -4.6, 2.4], 'ch01.model': [4.6, 1.1, -1.0, 2.6], 'ch01.tank': [5.05, 1.05, -6.6, 2.4] },
    picks: { 'ch01.jar': { seq: [{ name: '작은 병', at: [1.55, .93, -4.27, 2.4] }, { name: '가운데 병', at: [2.05, .95, -4.27, 2.4] }, { name: '큰 병', at: [2.6, .98, -4.27, 2.4] }], want: [0, 1, 2] } },
    on: [['작은 병의 불이', d => { d.props.candle(1); d.gaze([1.55, .93, -4.27], 5); }], ['가운데 병의 불이', d => { d.props.candle(2); d.gaze([2.05, .93, -4.27], 5); }], ['큰 병의 불꽃은 그대로', d => d.gaze([2.6, .95, -4.27], 9)], ['선생님이 다가와', d => { d.walkIn('teacher', null, [[-.4, -3.6], [1.3, -3.6]], Math.PI - .5); d.wait(3600).then(() => d.props.candle(3)); }], ['검은 천 밑이', d => { d.props.candle(3); d.gaze([2.6, .95, -4.27], 6); }]],
    talk: { jian: ['성냥은 선생님만 켜는 거예요. 안전 약속 여섯째.', '저는 본 것만 적어요. 생각한 건 따로 적고요.'], minjae: ['불은 안 무서워. 불은 밝잖아.', '누가 더 오래 숨 참나 시합할래? 촛불이랑.'], yuna: ['불꽃 안쪽은 파래. 파란 데가 더 뜨겁대. ……안 그래 보이는데.'], siu: ['산소 이십일 퍼센트에서 십육 퍼센트쯤 되면 꺼져. 대충.'], doha: ['삼식이는 산소가 필요 없어. 로봇이니까. 근데 촛불 끄는 건 무서워해.'], teacher: ['친구들과 의논해서 정해요.', '서두르지 않아도 돼요. 수업 시간은 넉넉해요.'] },
    notes: [{ id: 'cell0', at: [5.4, 1.6, -3.9, 2.6], name: '벽 그림 보기', t: ['식물 세포와 동물 세포. 5학년 때 외운 그림이다. 외운 건 기억나는데 외우던 날은 기억나지 않는다.'] }, { id: 'med0', at: [-5.0, 1.4, -4.2, 2.6], name: '약품장 보기', t: ['유리문이 잠겨 있다. 갈색 병마다 이름표가 단정하다.'] }],
  },
  'ch01/lunch': {
    mood: 'cafe', start: [-4.6, -9.0, 0], crowd: 'sit', seatsAt: ['cafe', 'eat'], cast: { doha: { at: [-3.4, -8.75], ry: -1.6 } }, follow: ['doha'],
    spots: { 'ch01.tray': [8.25, .95, -9.4, 2.4], 'ch01.soup': [-1.9, 1.05, -10.2, 2.6], 'ch01.board6': [3.2, 1.6, -11.9, 3] },
    talk: { doha: ['국은 처음 푸는 게 제일 맛있어. 건더기가 많거든.', '2학년 때 너 진짜 많이 울었어. 케첩 로봇이 없었으면 우리 안 친했을걸.', '유나는 저기 창가 쪽. 또 책 읽는다.'] },
    notes: [{ id: 'cup1', at: [8.5, 1.0, -1, 2.2], name: '물통 보기', t: ['컵이 가지런히 엎어져 있다. 물은 시원하다.'] }, { id: 'menu1', at: [6.0, 1.5, -11.95, 3], name: '주방 유리창 보기', t: ['유리 너머에서 김이 오른다. 줄 선 아이들이 비친다. 도하 옆자리만 유난히 희미하다. 김 때문이다.'] }],
  },
  'ch01/table': {
    mood: 'cafe', seated: [-5.34, -2.86, Math.PI], pitch: -.24, crowd: 'sit', seatsAt: ['cafe', 'eat'], cast: { doha: { sit: [-4.58, .47, -1.52], ry: Math.PI - .25, smile: .4 }, minjae: { sit: [-6.1, .47, -1.52], ry: Math.PI + .25 }, yuna: { sit: [-3.82, .47, -2.88], ry: -.35, smile: 0 } },
  },
  'ch01/goal': {
    mood: 'yard', start: [-6.05, 13.7, Math.PI / 2], kids: 'yard', cast: { minjae: { at: [-12.1, 13.75], ry: WEST0 }, doha: { at: [-8.2, 17.4], ry: 2.6 }, siu: { at: [-7.4, 18.2], ry: 2.4 } }, still: true,
    enter: d => d.shot('set'), picks: { 'ch01.shot': [{ name: '왼쪽으로 몸을 던진다', at: [-7.3, 1.1, 15.4, 5], i: 0 }, { name: '가운데를 지킨다', at: [-7.6, 1.3, 13.7, 5], i: 1 }, { name: '오른쪽으로 몸을 던진다', at: [-7.3, 1.1, 12.0, 5], i: 2 }] },
    on: [['민재가 왼쪽을 노려본다', d => d.face('minjae', 1.95)], ['첫 번째 슛', d => { d.shot('R'); }], ['민재가 이번에는 오른쪽', d => d.face('minjae', 1.2)], ['두 번째 슛', d => { d.shot('L'); }], ['마지막이다. 민재가', d => d.face('minjae', 1.2)], ['세 번째 슛', d => d.shot('save')], ['입을 벌리고 서 있다', d => d.walkIn('minjae', null, [[-7.9, 13.9]], WEST0)], ['구름 봐, 구름', d => d.gaze([-40, 22, 10], 6)], ['창문을 두드린다', d => d.gaze([-8.2, 8.4, 0], 6)]],
  },
  'ch01/break': {
    mood: 'morning', board: 'today', start: [7.62, 5.57, 1.0], crowd: 'sit', cast: CLASS, doors: { doorB: true }, notes: HALLNOTES,
    spots: { 'ch01.jian': 'jian', 'ch01.minjae': 'minjae', 'ch01.yuna': 'yuna', 'ch01.siu': 'siu', 'ch01.box': BOX },
    on: [['도하가 공책을 펼친다', d => d.pic('comic')], ['5교시까지 십 분', d => d.pic(null)], ['예비 종이', d => d.door('doorB', false)]],
    talk: { doha: ['눈썹이 자꾸 화난 것처럼 돼. 삼식이는 화 안 내는데.', '지우개 좀. 아, 고마워. 이거 네 거였어?', '한 바퀴 돌고 와. 나는 어디 안 가.'] },
  },
  'ch01/hand': {
    mood: 'dim', board: 'today', seated: 24, crowd: 'sit', cast: { ...CLASS, teacher: { at: [1.9, 3.0], ry: Math.PI / 2 } }, vr: ['mine'],
    spots: { 'ch01.wear': [6.98, .77, 6.2] },
    on: [['선생님이 줄마다 기기를 놓는다', d => { d.headsets(true); d.walkIn('teacher', null, [[2.0, 4.25], [1.4, 4.7]], Math.PI / 2); }], ['시야가 좁아지고', d => d.iris()]],
  },
  'ch01/space': {
    mood: 'space', zone: 'space', start: [0, .9, 0], cast: VRCAST,
    spots: { 'ch01.star1': [-1.12, 2.25, -3.7, 9], 'ch01.star2': [0, 1.75, -3.7, 9], 'ch01.earth': [13, 5.2, -21, 60] },
    on: [['정답입니다', d => d.space.solved()]],
    talk: {
      doha: ['발이 안 닿는데 서 있을 수 있어. 이거 어떻게 하는 거지?', '삼식이 우주 편도 그려야겠다. 25화? 아니, 26화쯤.'],
      jian: ['교실에서 뛰지 말라고 했지만, 여기는 교실이 아니니까요. 아니, 교실인가?'],
      minjae: ['여기서 공 차면 어디까지 날아갈까? 아마 안 돌아오겠지.'],
      yuna: ['별이 스물네 개야. 하나는 꺼져 있고. ……꺼진 것도 세어야 하나.'],
      siu: ['머리를 돌려도 화면이 안 밀려. 말이 안 되는 성능이야. 이 가격에 이건 못 만들어.'],
    },
  },
  'ch01/cell': {
    mood: 'space', zone: 'cell', start: [0, .9, 0], cast: VRCAST,
    spots: { 'ch01.spark': [.35, 1.12, -1.7, 3.4], 'ch01.wall': [-5.6, 1.3, -.6, 7] },
    on: [['신경 세포의 가지 끝에서', d => { d.space.solved(); d.space.flash(); }]],
    talk: {
      doha: ['세포 안에 들어오니까 배 속에 온 것 같아. 기분 이상해.'],
      jian: ['이건 5학년 때 배운 거예요. 아니, 6학년 2학기였나?'],
      minjae: ['저 주황색 콩 같은 거 뭐야? 먹는 거 아니지?'],
      yuna: ['숨소리 들려? 벽이 숨을 쉬어. 우리랑 같은 박자로.'],
      siu: ['여기 온도까지 있어. 기기에 그런 부품은 없는데.'],
    },
  },
  'ch01/quiz': {
    mood: 'space', zone: 'quiz', start: [0, .6, 0], cast: {},
    on: [['불이 켜지듯', d => { d.space.light(); d.appear('doha', { at: [1.25, -.55], ry: -.8 }); }]],
  },
  'ch01/exit': {
    mood: 'space', zone: 'exit', start: [0, .7, 0], cast: { doha: { ...RING(1.25, -1.5), y: .1 }, minjae: RING(2.3, -.7), jian: RING(-1.3, -1.6), yuna: RING(-2.3, -.8), siu: RING(-2.8, .5) },
    spots: { 'ch01.button': [0, 1.06, -1.75, 2.6] },
    on: [['하나둘 친구들이', d => d.vanish(['siu', 'yuna', 'jian', 'minjae'])], ['밖에서 봐', d => d.vanish(['doha'], 0, 1600)], ['버튼을 누른다', d => d.space.press()], ['모든 별이', d => d.space.dark()]],
  },
  'ch02/wake': {
    mood: 'odd', board: 'notover', crowd: 'still', clock: 'back', seated: 24, bell: 1, cast: { doha: { seat: 23 }, yuna: { seat: 21 }, siu: { seat: 17 }, minjae: { seat: 2 }, jian: { seat: 8 }, teacher: { at: [.95, 3.0], ry: Math.PI / 2 } }, headsets: true,
  },
  'ch02/look': {
    mood: 'odd', board: 'notover', crowd: 'still', clock: 'back', keep: true, start: [7.62, 5.57, 1.1], cast: { doha: { seat: 23 }, yuna: { seat: 21 }, siu: { seat: 17 }, minjae: { seat: 2 }, jian: { seat: 8 }, teacher: { at: [.95, 5.0], ry: Math.PI / 2, stare: true } }, headsets: true,
    spots: { 'ch02.date': [.05, 1.95, 2.2], 'ch02.diary': [...ME], 'ch02.clock': [.05, 2.46, 5, 4.2], 'ch02.names': 'jian', 'ch02.window': [3.6, 1.6, 7.5, 2.8], 'ch02.photo': [8.95, 1.8, 4.35, 2.8], 'ch02.chart': [1.45, .9, 3.75], 'ch02.tape': [...S13] },
    talk: {
      doha: ['하나씩 보자. 나는 이쪽, 너는 저쪽.', '근데 선생님 아까부터 눈을 한 번도 안 떼셔.', '적어 둬. 꼭 적어 둬. 나중에 네가 못 믿을지도 모르니까.'],
      yuna: ['창문 말고 구름을 봐. ……아니야, 보지 마.', '이 책, 아까 읽은 데가 백지가 됐어.'],
      siu: ['기기 온도가 이상해. 끈 지 꽤 됐는데 아직 따뜻해.', '내 이름표? 아. 이거 내 이름 아니네.'],
      minjae: ['제자리에 앉아 주세요.', '……방금 내가 뭐라고 했어?'],
      teacher: ['무엇을 찾고 있나요?', '쉬는 시간은 짧아요. 아주 짧아요.'],
    },
  },
  'ch02/talk': {
    mood: 'odd', board: 'notover', crowd: 'still', clock: 'back', keep: true, start: [7.62, 5.57, 1.1], cast: { doha: { seat: 23 }, yuna: { seat: 21 }, siu: { seat: 17 }, minjae: { seat: 2 }, jian: { seat: 8 }, teacher: { at: [.95, 5.0], ry: Math.PI / 2 } }, headsets: true,
    on: [['뭘 봐요', d => d.mask('minjae', 'jian')], ['내 목소리가 뭐', d => d.mask()]],
  },
  'ch02/gear': {
    mood: 'odd', board: 'notover', crowd: 'still', clock: 'back', keep: true, start: [7.62, 5.57, 1.1], vrAt: [12], cast: { doha: { seat: 23 }, yuna: { seat: 21 }, siu: { seat: 17 }, minjae: { seat: 2 }, jian: { seat: 8 }, teacher: { at: [.95, 5.0], ry: Math.PI / 2 } }, headsets: true,
    enter: d => d.headsets(true), spots: { 'ch02.g1': 'minjae', 'ch02.g2': 'jian', 'ch02.g3': [...ME], 'ch02.g4': [...S13] },
    picks: { 'ch02.live': [{ name: '13번 기기에 손을 대 본다', at: [...S13], i: 2 }, { name: '내 기기에 손을 대 본다', at: [...ME], i: 3 }] },
    on: [['소매를 잡아당긴다', d => d.walkIn('siu', [5.3, 4.25], [[6.4, 4.25], [7.6, 4.35]], .1)], ['손을 대자 따뜻하다', d => d.gaze(S13, 6)], ['숨소리가 들린다', d => { let n = 0; d.breath(); d.props.beat(3.2, () => { n++; if (n < 5) d.breath(); return 3.6; }); }], ['숨소리가 멈춘다', d => { d.props.kf = null; }], ['뚝. 연결이', d => { d.props.kf = null; }]],
    talk: { siu: ['켜진 기기는 손등을 대 봐. 손바닥보다 손등이 온도를 잘 알아.', '우리 아빠가…… 아니야. 그냥 어디서 들었어.'], yuna: ['기기가 하나 더 숨을 쉬어. 우리 반보다 하나 더.'], teacher: ['장난감이 아니에요. 제자리에 두세요.'] },
  },
  'ch02/count': {
    mood: 'odd', board: 'count', crowd: 'still', clock: 'back', keep: true, seated: 24, cast: { doha: { seat: 23 }, yuna: { seat: 21 }, siu: { seat: 17 }, minjae: { seat: 2 }, jian: { seat: 8 }, teacher: { at: [.95, 4.9], ry: Math.PI / 2, stare: true } }, headsets: true,
    on: [['얼굴이 한꺼번에', d => d.heads(true)], ['연필 소리가 한꺼번에', d => d.heads(false)], ['네 줄이다', d => d.memo(MEMO2)], ['기, 억, 해, 줘', d => d.memo(MEMO2, true)], ['어깨너머로 엄지', d => d.memo()]],
  },
  'ch02/report': {
    mood: 'odd', board: 'notover', crowd: 'still', clock: 'back', seated: 24, cast: { doha: { seat: 23 }, yuna: { seat: 21 }, siu: { seat: 17 }, minjae: { seat: 2 }, jian: { seat: 8 }, teacher: { at: [6.45, 5.42], ry: 1.05 } }, headsets: true,
    on: [['자, 자리에 앉아요', d => d.walkIn('teacher', null, [[2.2, 5.5], [.95, 4.9]], Math.PI / 2)]],
  },
};
/* ===== 2장 화장실부터 6장까지 ===== */
const EAST = -Math.PI / 2, WEST = Math.PI / 2, HALL0 = [1.0, -1.55, EAST];
const C3 = { yuna: { seat: 21 }, siu: { seat: 17 }, minjae: { seat: 2 }, jian: { seat: 8 } }, C6 = Object.fromEntries(Object.entries({ yuna: 21, siu: 17, minjae: 8, jian: 2 }).map(([k, seat]) => [k, { seat, blind: 1 }]));
const pals = (x, z) => st => st.flags.toldMinjae ? { minjae: { at: [x, z], ry: WEST } } : { yuna: { at: [x, z], ry: WEST } };
const DOORS = (order, name) => order.map(([k, i]) => ({ name: name || `6-${k} 교실 문을 연다`, at: [-18 + (k - 1) * 9 + 1.03, 1.25, -.35, 2.1], i, door: 1 }));
const drips = d => { let n = 0; d.props.beat(.4, () => { d.drip(); n = (n + 1) % 4; return n === 3 ? 1.5 : .62; }); };
Object.assign(STAGES, {
  'ch02/toilet': {
    mood: 'toilet', start: [1.2, -1.0, 0], cast: {}, need: ['me'], props: ['mirror'], enter: drips,
    spots: { 'ch02.m1': [-.2, 1.5, -4.35, 2.4], 'ch02.m2': [.85, 1.5, -4.35, 2.4], 'ch02.m3': [1.9, 1.5, -4.35, 2.4] },
    on: [['손을 든다', d => d.props.wave(2.6)], ['먼저 손을 내렸다', d => d.props.still()], ['등 뒤에서 문이 열린다', d => d.walkIn('doha', [1.4, -.4], [[1.15, -1.5]], Math.PI)]],
    notes: [
      { id: 'stall', at: [-1.2, 1.3, -3.3, 2], name: '열려 있는 칸 보기', t: ['맨 안쪽 칸만 문이 조금 열려 있다. 아무도 없다.', '아까보다 조금 더 열려 있다.'] },
      { id: 'soap', at: [-.8, 1.7, -4.35, 2], name: '안내문 읽기', t: ['물을 아껴 써요. 밑에 연필로 누가 적었다. 물도 우리를 아껴 써요?'] },
      { id: 'pane', at: [2.55, 1.9, -2.3, 2], name: '창문 보기', t: ['불투명한 유리. 바깥이 밝은 건 알겠는데, 낮인지 저녁인지는 모르겠다.'] },
    ],
  },
  'ch02/corridor': {
    mood: 'odd', clock: 'back', start: [7.0, -1.75, EAST + .5], sealed: true, crowd: 'still', props: ['milk'], enter: d => { d.props.move('milk', 0, 0); d.props.show('milk'); }, cast: { doha: { at: [8.6, -1.9], ry: -1.9 } }, follow: ['doha'],
    spots: { 'ch02.milk': [6.75, .2, -.52, 2.2], 'ch02.tree': [10.6, 1.6, -2.75, 2.4], 'ch02.class62': [-1.6, 1.6, -.25, 2.8], 'ch02.bell2': [4.5, 2.35, -.3, 3.2] },
    on: [['도하가 창틀에 기대어', d => d.walkIn('doha', null, [[9.6, -2.35]], Math.PI)], ['들어가자. 선생님이', d => d.walkIn('doha', null, [[8.3, -1.2]], 0)]],
    talk: { doha: ['시계 말고, 배꼽시계도 말고. 진짜로 시간을 아는 것들 있잖아.', '창문에 손 대지 마. 차가워. 유리가 아니라 그냥 차가워.', '선생님은 안 나와. 문턱을 안 넘더라고. 봐 봐.'] },
    notes: [{ id: 'arrow2', at: [9.35, 1.62, -.25, 2.4], name: '안내판 보기', t: ['복도에서는 오른쪽으로 걸어요. 화살표가 아침과 반대쪽을 가리킨다. 아침에 어느 쪽이었는지는 자신이 없다.'] }, { id: 'ext2', at: [3.62, .6, -2.65, 2.4], name: '소화기 보기', t: ['점검표에 도장이 찍혀 있다. 10월 14일. 그 아래 칸도 10월 14일.'] }],
  },
  'ch03/gone': {
    mood: 'odd', board: 'notover', clock: 'back', seated: 24, crowd: 'sit', props: ['gone'], doors: { doorB: true }, cast: { ...C3, teacher: { at: [.95, 4.9], ry: WEST } },
  },
  'ch03/traces': {
    mood: 'odd', board: 'notover', clock: 'back', keep: true, start: [7.62, 5.57, 1.1], crowd: 'sit', cast: { ...C3, teacher: { at: [.95, 4.9], ry: WEST, stare: true } },
    spots: { 'ch03.photo': [8.95, 1.8, 4.1, 2.8], 'ch03.photo2': [8.95, 1.8, 4.75, 2.8], 'ch03.desk': [5.95, .12, 6.23, 2.6], 'ch03.glue': [8.6, .8, 2.9], 'ch03.seat13': S13 },
    out: { at: [7.97, -.6, .85], goal: '뒷문으로 나가 1층 보건실로 간다' },
    talk: {
      minjae: ['네 자리는 저쪽이잖아. 창가 맨 뒤. 왜 자꾸 빈 데를 봐?', '이상하네. 나 오늘 아침에 누구 욕을 한 것 같은데, 누구였지.'],
      yuna: ['바닥에 자국이 있어. 책상 자국. 나만 보여?', '이름을 적어 둬. 잊으면 이름부터 없어지거든.'],
      siu: ['기기 번호가 1번부터 24번까지 다 있어. 그런데 한 대는 쓴 사람이 없다고 나와.', '기록이 빈 게 아니야. 기록을 비운 거지.'],
      jian: ['명단은 틀리지 않아요. 명단이 틀리면…… 뭘 믿어야 하죠?'],
      teacher: ['무엇을 찾고 있나요?', '없는 것을 찾으면 피곤해져요. 앉아요.'],
    },
  },
  'ch03/nurse': {
    mood: 'nurse', start: [-2.2, -.65, 0], cast: {},
    spots: { 'ch03.shoes': [.98, .12, -4.1, 2.6], 'ch03.logbook': [-2.55, .8, -4.5], 'ch03.eyes': [1.94, 1.5, -.05], 'ch03.curtain': [1.04, 1.35, -4.15, 2.1] },
    enter: d => { let n = 0; d.props.beat(2, () => { n++; d.breath(); return 3.4; }); }, on: [['커튼을 걷었다', d => { d.props.kf = null; }], ['안에서 누가 숨을', d => { d.props.kf = null; }]],
    notes: [
      { id: 'pills', at: [-3.3, 1.4, -2.3, 2.2], name: '약장 보기', t: ['약병마다 이름표가 있는데 전부 같은 글씨다. 이름표의 이름은 병마다 다르다.', '맨 아래 칸 구석의 병에는 약 대신 분필 가루가 들어 있다.'] },
      { id: 'bed1', at: [2.0, .7, -1.35, 2.2], name: '빈 침대 보기', t: ['이불이 반듯하게 개어져 있다. 한 번도 쓴 적이 없는 것처럼.'] },
      { id: 'tall', at: [3.3, 1.45, -.33, 2.2], name: '키 재는 기계 보기', t: ['눈금이 135에 멈춰 있다. 올라가 보니 내 키도 135다.', '내려와서 다시 봐도 135다. 처음부터 거기 있었다.'] },
    ],
  },
  'ch03/hide': {
    mood: 'lobbyO', start: [5.7, -1.7, 1.2], cast: {}, spots: { 'ch03.rack7': [4.6, 1.0, -2.75, 2.2], 'ch03.glass7': [.9, 1.2, -.1, 2.6] },
    patrol: { id: 'ch03.slip', path: [[1.9, -6.7], [-2.5, -6.7], [-2.5, -1.5], [1.9, -1.5]], range: 6, speed: () => .95, safe: (x, z) => x > 4.7 && z > -2.75 },
    task: { 'ch03.slip': '선생님이 왼쪽으로 멀어질 때 신발장 사이를 지나 계단으로 간다. 신발장 뒤에서 숙이면 보이지 않는다.' },
    picks: { 'ch03.slip': [{ name: '계단을 올라간다', at: [2.2, 1.1, -7.95, 1.7], i: 1 }] },
    on: [['계단 그늘에', d => { d.appear('teacher', { at: [1.8, -4.4], ry: Math.PI, smile: .45, stare: true }); d.gaze([1.8, 1.4, -4.4], 8); }], ['다시 멀어진다', d => d.leave('teacher', [[-2.5, -4.3], [-2.5, -1.2]])]],
    notes: [{ id: 'board7', at: [-2.32, 1.66, -7.9], name: '게시판 보기', t: ['아침에 도하와 함께 본 게시판이다. 유실물 칸에 줄이 하나 늘었다. 아직 글씨가 마르지 않았다.'] }, { id: 'plant7', at: [-.35, .8, -7.6, 1.9], name: '화분 보기', t: ['잎에 먼지가 없다. 흙은 진짜 흙 냄새가 난다. 그 냄새만은 진짜 같다.'] }],
  },
  'ch03/books': {
    mood: 'library', start: [6.4, -.75, .3], echo: 2.4, props: [], cast: pals(5.6, -2.6), follow: ['yuna', 'minjae'],
    enter: (d, done) => d.props.show('scraps', !!done), live: { 'ch03.story3': d => d.props.show('scraps') },
    spots: { 'ch03.s1': [-1.38, 1.3, -3.6, 2.2], 'ch03.s2': [-3.68, 1.25, -6.4, 2.2], 'ch03.s3': [4.6, .5, -7.25, 2.4], 'ch03.search': [4.35, 1.2, -1.65, 2.4] },
    picks: { 'ch03.story3': { seq: [{ name: '우산을 나눠 쓴 장면', at: [5.15, .8, -5.42, 2.6] }, { name: '급식판 위의 로봇', at: [4.6, .8, -5.42, 2.6] }, { name: '학교 문 앞의 로봇', at: [4.05, .8, -5.42, 2.6] }], want: [1, 0, 2] } },
    on: [['벌떡 일어나 있다', d => d.pic('scrap1')], ['2학년 때 그 급식 줄이다', d => d.pic()], ['우산 하나를 나눠', d => d.pic('scrap2')], ['나중에 그리려고', d => d.pic()], ['졸기 좋은 자리다', d => d.pic('scrap3')], ['세 장을 책상에 나란히', d => { d.pic(); d.props.show('scraps'); d.gaze([4.6, .8, -5.42], 5); }], ['책 한 권이 저절로', d => d.kick()]],
    talk: { yuna: ['여기 앉으면 비 소리가 제일 잘 들려. 지금은 비가 안 오는데도.', '책은 원래 자리에 꽂아 둬야 해. 그래야 다음 사람이 찾아.'], minjae: ['나 여기 와 본 적 있나? 몸은 길을 아는데 머리가 몰라.', '조용히 하라니까 더 떠들고 싶다.'] },
    notes: [{ id: 'dust3', at: [-4.35, 1.4, -4.0, 2.2], name: '책등 훑어보기', t: ['책 제목이 하나 걸러 하나씩 똑같다. 표지를 펴면 내용도 똑같다.'] }, { id: 'king3', at: [1.9, 1.35, -.05, 2.2], name: '독서왕 안내 읽기', t: ['9월의 독서왕 오유나. 10월 칸은 아직 비어 있다.'] }, { id: 'lamp3', at: [6.9, 1.0, -7.3, 2.4], name: '창밖 보기', t: ['창밖이 하얗다. 안개가 아니다. 아직 아무것도 그리지 않은 종이 같다.'] }],
  },
  'ch03/locker': {
    mood: 'hallA', start: [12.2, -1.6, WEST], props: ['gone'], sealed: true, cast: {}, enter: (d, done) => { if (done) { d.props.locker(1, true); d.props.light({ at: [9.0, .95, -1.25], color: '#fff0d0', i: 1.1, r: 3 }); } },
    spots: { 'ch03.note': [9.24, .56, -.45, 2.4] }, picks: { 'ch03.lock': [{ name: '자물쇠 번호 맞추기', at: [9.07, .64, -.6, 2.2], dial: 1 }] },
    on: [['딸깍. 문이', d => { d.props.locker(1); d.sfx(); d.props.light({ at: [9.0, .95, -1.25], color: '#fff0d0', i: 1.1, r: 3 }); }], ['그거 그 애 글씨지', d => d.walkIn('yuna', [13.6, -1.7], [[10.9, -1.5]], WEST)], ['진짜네. 이 그림', d => d.walkIn('minjae', [13.6, -1.7], [[10.9, -1.5]], WEST)]],
  },
  'ch04/loop1': {
    mood: 'hallA', start: HALL0, loop: true, sealed: true, echo: 1.3, props: ['gone', 'paper'], cast: pals(2.7, -1.35), follow: ['yuna', 'minjae'],
    spots: { 'ch04.cloud': [6.5, 1.65, -2.8, 2.6], 'ch04.ext': [3.62, .6, -2.65, 2.4], 'ch04.shoes': [-4.3, .6, -.42, 2.4], 'ch04.sign': [9.35, 1.62, -.25, 2.4], 'ch04.paper': [-2.2, .08, -1.75, 2.6] },
    picks: { 'ch04.d1': DOORS([[4, 0], [3, 1], [1, 2], [2, 0]]) },
    talk: { yuna: ['발소리가 하나 더 들려. 셋인데, 넷처럼.', '창밖은 보지 마. 구름이 우리를 세고 있는 것 같아.'], minjae: ['야, 끝까지 뛰어 봤거든? 끝이 처음이야.', '너 뒤에서 걷지 마. 옆에서 걸어. 아니, 그냥 그게 편해서.'] },
    notes: [{ id: 'hyd', at: [2.99, .7, -2.7, 2], name: '소화전 보기', t: ['유리 안에 호스가 가지런히 감겨 있다. 몇 번을 지나가도 감긴 수가 같다. 열일곱 바퀴.'] }],
  },
  'ch04/loop2': {
    mood: 'hallB', start: HALL0, loop: true, sealed: true, echo: 1.3, props: ['gone', 'bricks', 'tagp'], cast: pals(2.4, -1.35), follow: ['yuna', 'minjae'],
    spots: { 'ch04.brick': [6.5, 1.65, -2.8, 2.6], 'ch04.tag6': [-4.4, .08, -1.4, 2.6] }, picks: { 'ch04.d2': DOORS([[2, 0], [3, 1], [1, 2], [4, 0]]) },
    talk: { yuna: ['벽돌에 날짜가 새겨져 있어. 다 같은 날.', '웃음소리, 우리 반 애들이야. 내 웃음소리도 있어.'], minjae: ['안 무서워. 진짜 안 무서워. 근데 손은 왜 이러냐.', '불 꺼진 데로는 가지 말자. 알았지? 알았냐고.'] },
  },
  'ch04/spot': {
    mood: 'hallA', start: [4.6, -1.55, WEST], sealed: true, echo: 1.3, props: ['gone', 'four', 'milk'], cast: pals(5.6, -1.3), follow: ['yuna', 'minjae'],
    enter: d => { d.props.move('milk', -13.85, -2.03); d.props.spot(0); },
    spots: { 'ch04.u1': [1.9, .6, -2.6, 2.2], 'ch04.u2': [-.63, 1.48, -2.78, 2.3], 'ch04.u3': [-4.1, .35, -2.55, 2.2], 'ch04.u4': [-7.1, .2, -2.55, 2.3] },
    live: { 'ch04.s1': d => d.props.spot(1), 'ch04.s2': d => d.props.spot(2), 'ch04.s3': d => d.props.spot(3) },
    picks: Object.fromEntries(['s1', 's2', 's3'].map(k => ['ch04.' + k, [['우산', 1.9, .6, -2.6], ['로봇 그림', -.63, 1.48, -2.78], ['화분', -4.1, .35, -2.55], ['우유 상자', -7.1, .2, -2.55]].map(([n, x, y, z], i) => ({ name: `${n}이 달라졌다`.replace('자이', '자가'), at: [x, y, z, 2.3], i }))])),
    on: [['첫 번째 어둠', d => d.dim(() => d.props.spot(1))], ['두 번째 어둠', d => d.dim(() => d.props.spot(2))], ['세 번째 어둠', d => d.dim(() => d.props.spot(3))]],
    talk: { yuna: ['소리 내서 외우면 덜 잊어. 우산, 로봇, 화분, 우유.', '넷 중 하나는 거짓말을 안 해. 화분은 살아 있잖아.'], minjae: ['우산, 로봇, 화분, 우유. 우산, 로봇, 화분…… 뭐였지?', '이런 문제 게임에서 많이 풀어 봤어. 다 틀렸지만.'] },
  },
  'ch04/dark': {
    mood: 'black', start: [-5.5, -1.55, EAST], sealed: true, props: ['gone'], cast: { minjae: { sit: [6.4, .17, -2.62], ry: 0, floor: 1, shiver: 1, blind: 1, smile: 0 } },
    spots: { 'ch04.find': 'minjae' }, enter: d => { d.props.light({ at: () => d.eye(), color: '#8fa3c8', i: .5, r: 3.4 }); let n = 0; d.props.beat(1, () => { if (d.has('minjae')) { d.say2('minjae'); d.caption('하나, 둘, 셋', 'minjae'); } n = (n + 1) % 3; return n ? .75 : 1.7; }); },
    on: [['무릎을 세우고', d => { d.props.kf = null; }], ['벽에 등을 대고', d => { d.low(true); d.roll(5); }], ['형광등이 한꺼번에', d => { d.low(false); d.props.light(null); d.swapMood('hallA'); d.appear('minjae', { at: [6.2, -1.7], ry: WEST }); }]],
  },
  'ch04/loop3': {
    mood: 'hallA', start: HALL0, loop: true, sealed: true, echo: 1.3, props: ['gone', 'flip'], cast: { minjae: { at: [2.4, -1.35], ry: WEST } }, follow: ['minjae'],
    spots: { 'ch04.mirror3': [-.6, 1.62, -.25, 2.4] }, picks: { 'ch04.d3': DOORS([[3, 0], [4, 1], [1, 2], [2, 0]]) },
    talk: { minjae: ['왼손을 들었는데 오른손이 올라가. 기분 나빠.', '6-3이 뒤집히면 3-6인가? 아니지. 아니, 맞나?'] },
  },
  'ch04/class64': {
    mood: 'dusk', board: 'review', start: DOOR, clock: 'back', sealed: true, props: ['pencils'], cast: { minjae: { at: [6.9, 1.5], ry: WEST } }, follow: ['minjae'],
    spots: { 'ch04.n1': PEN(8), 'ch04.n2': PEN(16), 'ch04.n3': PEN(12), 'ch04.n4': PEN(3) },
    picks: { 'ch04.pencil': { seq: [{ name: '긴 연필', at: PEN(8) }, { name: '반쯤 쓴 연필', at: PEN(16) }, { name: '손가락만 한 연필', at: PEN(12) }, { name: '몽당연필', at: PEN(3) }], want: [0, 1, 2, 3] } },
    on: [['칠판 쪽에서', d => { d.write('review2'); d.kick(); d.gaze([1, 1.6, 3.7], 5); }]],
    talk: { minjae: ['6-4라니. 우리 학교에 4반 생기면 축구 시합 한 번 더 할 수 있는데.', '연필 씹는 버릇, 너도 있지 않냐?'] },
    notes: [{ id: 'win64', at: [4.5, 1.5, 7.4, 2.8], name: '창밖 보기', t: ['창밖에 운동장이 없다. 다른 교실의 창문이 마주 보고 있다. 그 교실에도 아무도 없다.'] }, { id: 'lock64', at: [8.6, .8, 2.9, 2.2], name: '사물함 보기', t: ['이름표가 전부 비어 있다. 하나만 연필로 적다 말았다. 첫 글자의 첫 획뿐이다.'] }],
  },
  'ch04/loop4': {
    mood: 'hallC', start: HALL0, sealed: true, echo: 1.3, props: ['gone', 'signs'], cast: { minjae: { at: [2.2, -1.35], ry: WEST } }, follow: ['minjae'],
    enter: (d, done) => { if (done) { d.props.use(['prints'], d.st()); d.swapMood('hallA'); } },
    picks: { 'ch04.d4': [...DOORS([[3, 0], [4, 0], [2, 0]], '6-3 교실 문을 연다'), { name: '벽시계 종소리를 기다린다', at: [5.0, 2.0, -.3, 3.2], i: 1, door: 1 }, { name: '뒤로 돌아 온 길을 되짚는다', at: [-1.7, 1.3, -1.55, 3.6], i: 2 }] },
    on: [['돌아선다. 지금까지', d => { d.props.use(['prints'], d.st()); d.swapMood('hallA'); d.gaze([-9, .3, -1.55], 9); }]],
  },
  'ch04/out': {
    mood: 'lobbyN', start: [2.2, -7.3, Math.PI - .35], cast: { minjae: { at: [1.0, -5.9], ry: Math.PI } },
    spots: { 'ch04.rack13': [-4.45, .8, -2.75, 1.9], 'ch04.lost2': [-2.32, 1.66, -7.9] },
    on: [['교실에 다시 가 볼게', d => d.leave('minjae', [[2.2, -6.9], [2.2, -7.85]])], ['난 여기서 간다', d => d.leave('minjae', [[.6, -2.4], [.6, -.35]])], ['벌써 가나요', d => d.appear('teacher', { at: [-5.2, -7.15], ry: .75, stare: true, smile: .4 })], ['돌아보지 않았다', d => d.gaze([0, 1.3, 0], 6)]],
    notes: [
      { id: 'menu2', at: [-3.08, 1.68, -7.9], name: '급식 식단표 읽기', t: ['수요일 칸에 동그라미가 열일곱 겹 그려져 있다.'] },
      { id: 'photo9', at: [5.6, 1.62, -7.9], name: '단체 사진 보기', t: ['아이들이 모두 유리문 쪽을 보고 있다. 아침에는 카메라를 보고 있었다.'] },
    ],
  },
  'ch05/road': {
    mood: 'road', start: [0, 29.0, Math.PI], cast: {}, props: ['winlit'],
    spots: { 'ch05.gate2': [3.2, 1.4, 26.45, 3], 'ch05.phone': [-3.2, 1.1, 26.45, 3] }, out: { at: [7.6, 30.1, 1.4], goal: '집 쪽으로 걸어간다' },
    on: [['뒤를 돌아본다', d => d.gaze([-8.2, 8.4, 0], 12)], ['창가에 누가 서 있다', d => { d.gaze([-8.2, 8.4, 0], 8); d.wait(1700).then(() => d.props.window(true)); }]],
    notes: [
      { id: 'ban2', at: [8.4, 1.05, 26.2, 4], name: '현수막 읽기', t: ['EDU-VR 체험 교육 선도학교. 바람이 없는데 현수막이 숨 쉬듯 움직인다.'] },
      { id: 'walk', at: [0, .1, 33, 4.5], name: '횡단보도 보기', t: ['차가 한 대도 다니지 않는다. 신호등 소리만 난다. 건너도 된다는 소리.'] },
    ],
  },
  'ch05/home': {
    mood: 'home', start: [-3.9, 2.9, 0], props: ['toon'], cast: { mom: { at: [-3.05, -2.5], ry: Math.PI }, eun: { sit: [2.6, .57, .76], ry: Math.PI, smile: .4 } },
    spots: { 'ch05.tvset': [2.2, 1, -3.3, 3], 'ch05.shelf5': [3.6, 1.5, 3.5], 'ch05.hands': [-4.3, 1.0, -3.0] },
    talk: {
      mom: ['거의 다 됐어. 조금만 기다려.', '오늘 학교는 재미있었니? 재미있었지? 그럴 거야.', '손부터 씻어야지. 손부터 씻어야지.'],
      eun: ['이 만화 스물네 번 봤어. 그래도 다음이 궁금해.', '쟤는 왜 문 앞에만 서 있을까? 들어가면 되는데.', '내 옆에 앉아도 돼. 거기 네 자리야.'],
    },
    notes: [
      { id: 'books', at: [-.3, 1.2, 3.2], name: '책장 보기', t: ['교과서와 만화책. 전부 6학년 것뿐이다.', '책을 한 권 뽑았다. 앞의 스무 쪽만 글씨가 있고 나머지는 비어 있다.'] },
      { id: 'cush', at: [1.25, .75, 1.0, 1.8], name: '쿠션 보기', t: ['내가 제일 좋아하는 색이다. 누구한테 말한 적이 있었나.'] },
      { id: 'pan', at: [-3.0, 1.1, -3.2, 1.8], name: '냄비 보기', t: ['국이 끓는다. 거품이 똑같은 자리에서 똑같이 터진다.'] },
      { id: 'draw5', at: [-1.5, 1.5, 3.5], name: '벽에 붙은 그림 보기', t: ['은별이가 그린 우리 가족. 사람이 둘뿐이다. 하나는 나, 하나는 은별이.'] },
    ],
  },
  'ch05/seek': {
    mood: 'home', keep: true, start: [.2, 1.9, .2], props: ['toon'], cast: { mom: { at: [-3.05, -2.5], ry: Math.PI }, eun: { at: [1.2, 1.9], ry: -1.2, smile: .5 } },
    live: { 'ch05.h1': d => { d.hidden('eun'); d.giggle([2.2, .5, 1.9]); }, 'ch05.h2': d => { d.hidden('eun'); d.giggle([-2.4, .4, -.6], 2.6); }, 'ch05.h3': d => { d.hidden('eun'); d.giggle([2.2, 1, -3.3], 2.8); d.props.show('pink'); } },
    picks: { 'ch05.h1': HIDE(), 'ch05.h2': HIDE(), 'ch05.h3': HIDE(true) },
    on: [['타다닥 멀어진다', d => d.hidden('eun')], ['으악! 어떻게', d => { d.props.kf = null; d.appear('eun', { at: [2.25, 1.85], ry: -1.6, smile: .5 }); }], ['하나, 둘, 셋!', d => d.hidden('eun')], ['두 번이나! 너무해', d => { d.props.kf = null; d.appear('eun', { at: [-1.35, -.4], ry: .8, smile: .4 }); }], ['눈을 감고 열을', d => d.hidden('eun')], ['화면 속, 로봇이', d => { d.props.kf = null; d.gaze([2.1, 1, -3.3], 7); }], ['땡! 시간', d => { d.props.kf = null; d.props.show('pink', false); d.appear('eun', { sit: [2.6, .57, .76], ry: Math.PI, smile: .1, stare: true }); }]],
    talk: { mom: ['뛰면 아래층에서 올라와. 아래층은 없지만.'] },
  },
  'ch05/dinner': {
    mood: 'home', seated: [-2.4, .2, 0], props: [], cast: { mom: { sit: [-2.75, .5, -1.33], ry: .2, smile: .45 }, eun: { sit: [-2.05, .5, -1.33], ry: -.2, smile: .4 } },
    on: [['왜 안 먹어? 힘든', d => { d.stare('mom'); d.stare('eun'); }], ['은별아, 밥 먹을 때는', d => d.stare('mom', false)]],
  },
  'ch05/ask': {
    mood: 'home', start: [-1.2, .9, .2], props: [], cast: { mom: { at: [-3.5, -2.35], ry: .9, smile: .45 }, eun: { sit: [2.6, .57, .76], ry: Math.PI, smile: .4 } },
    spots: { 'ch05.mom': 'mom', 'ch05.sis': 'eun', 'ch05.fridge': [-1.83, 1.43, -2.92], 'ch05.window': [4.9, 1.35, -.4, 3], 'ch05.album': [.32, 1.15, 3.2] },
    on: [['엄마가 웃는 얼굴로 멈춘다', d => d.freeze('mom', true)], ['괜찮아. 아직 수업', d => d.freeze('mom', false)]],
    notes: [{ id: 'cal5', at: [-.7, 1.5, -3.55], name: '달력 보기', t: ['10월. 오늘 날짜에 동그라미가 쳐져 있다. 며칠인지는 숫자가 번져서 안 보인다.'] }],
  },
  'ch05/call': {
    mood: 'home', keep: true, dialGo: '이 번호로 전화를 건다', start: [-1.2, .9, 1.2], props: ['phone'], cast: { mom: { at: [-4.1, -2.35], ry: Math.PI, smile: 0, blind: 1 }, eun: { sit: [2.6, .57, .76], ry: Math.PI, smile: 0 } }, enter: d => d.props.show('phone'),
    spots: { 'ch05.dial5': [-4.92, 1.42, .75, 2.1], 'ch05.list5': [-4.96, 1.45, .37, 2.1], 'ch05.back5': 'mom' }, picks: { 'ch05.num13': [{ name: '전화기 번호 누르기', at: [-4.92, 1.42, .75, 2.1], dial: 1 }] },
    on: [['수화기를 든다. 뚜', d => d.tone(1, 659)], ['도하의 번호를 누른다', d => d.tone(2)], ['신호음이 다르다', d => d.tone(1, 392)], ['받았다. 아무 말이', d => { let n = 0; d.breath(); d.props.beat(3.4, () => (++n < 7 && d.breath(), 3.7)); }], ['숨소리가 잠깐 멈춘다', d => { d.props.kf = null; }], ['책상을 두드린다', d => d.kick()], ['뚝. 뚜, 하고', d => d.tone(1, 659)], ['엄마가 돌아서 있다', d => { d.freeze('mom', false); d.blind('mom', false); d.face('mom', .85); d.stare('mom'); d.gaze([-4.1, 1.4, -2.35], 6); }]],
    talk: { eun: ['전화는 왜? 다 여기 있는데.', '나한테 걸어 봐. 나 전화 받아 본 적 없어.'] },
  },
  'ch05/tv': {
    mood: 'homeN', start: [3.6, 2.75, .2], props: ['tv', 'night'], need: ['me'], film: true, cast: {}, enter: (d, done) => { d.film('tv'); d.props.light({ at: () => d.eye(), color: '#a9b8dd', i: .9, r: 4.5 }); d.props.swap(done ? 2 : 1); if (done) d.props.tv(1); },
    spots: { 'ch05.rack': [-4.6, .7, 2.75, 2.4], 'ch05.chairs': [-2.4, .75, .2, 2.4], 'ch05.cal': [-.7, 1.5, -3.55, 2.4], 'ch05.form': [2.14, .5, -3.1, 2.6] },
    on: [['등 뒤에서 의자 끄는', d => { d.props.swap(2); d.drag([-2.4, 0, .2]); }], ['텔레비전이 저절로', d => { d.props.tv(1); d.gaze([2.2, 1, -3.3], 7); }], ['천천히 고개를 돌려', d => { d.props.turn(); d.gaze([2.2, 1, -3.3], 7); }]],
    picks: { 'ch05.pose': [{ name: '텔레비전을 끈다', at: [2.95, .6, -3.2, 2.4], i: 0 }, { name: '소파에 화면 속 나와 똑같이 앉는다', at: [2.2, .65, .75, 2.6], i: 1 }, { name: '화면에 대고 큰 소리로 부른다', at: [2.0, 1.05, -3.3, 2.8], i: 2 }] },
  },
  'ch05/bye': {
    mood: 'homeN', start: [-3.75, .9, Math.PI], props: ['portal', 'night'], film: true, cast: { eun: { at: [-2.75, 2.35], ry: -1.9, smile: 0 } }, enter: d => { d.film('door'); d.props.portal(); d.props.swap(2); d.props.light({ at: [-3.9, 1.3, 2.7], color: '#ffe3b0', i: 5, r: 7 }); },
    on: [['등 뒤에서', d => d.leave('eun', [[-2.4, 1.2]])]],
  },
  'ch06/roll': {
    mood: 'morning', board: 'today', seated: 24, crowd: 'still', props: ['gone'], doors: { doorB: true }, cast: { ...C6, teacher: { at: [1.0, 4.9], ry: WEST } },
  },
  'ch06/ghost': {
    mood: 'morning', board: 'today', keep: true, start: [7.62, 5.57, 1.1], crowd: 'still', cast: { ...C6, teacher: { at: [1.0, 4.9], ry: WEST, blind: 1 } },
    spots: { 'ch06.chalk6': [.4, 1.5, 3.0, 2.6], 'ch06.pencil6': 'minjae', 'ch06.radio6': 'siu', 'ch06.jian6': 'jian', 'ch06.book6': 'yuna' },
    dialSet: { 'ch06.words': ['나무', '나', '바람', '문', '여기', '없어', '있어'] }, dialGo: '이 차례로 글자를 짚는다', picks: { 'ch06.words': [{ name: '유나의 책에서 글자를 짚는다', at: [3.67, .85, 6.0, 2.4], dial: 1 }] },
    on: [['분필을 들고 크게', d => { d.write('mine'); d.chalk(); }], ['선생님이 지우개를', d => d.write('today')], ['책장이 사락', d => d.kick()]],
  },
  'ch06/proof': {
    mood: 'morning', board: 'today', keep: true, start: [7.62, 5.57, 1.1], crowd: 'still', cast: { ...C6, teacher: { at: [1.0, 4.9], ry: WEST, blind: 1 } },
    spots: { 'ch06.roster': [1.37, 1.08, 3.93, 2.4], 'ch06.height': [7.29, 1.45, .08, 2.4], 'ch06.wall6': [8.95, 1.6, 5.6, 2.8], 'ch06.seat': ME },
    out: { at: [7.97, -.6, .85], goal: '아이들을 따라 급식실로 간다' },
    talk: { minjae: ['(민재가 내 쪽을 본다. 정확히는, 내 뒤쪽을 본다.)', '방금 누가 불렀어? 아닌가.'], yuna: ['……책장이 저절로 넘어갔어. 바람인가.'], siu: ['라디오가 또 지직거려. 이 근처만.'], jian: ['창가 맨 뒤 자리는 왜 비어 있죠? 원래 비어 있었나.'] },
  },
  'ch06/lunch': {
    mood: 'cafe', start: [-6.5, -.75, 0], crowd: 'still', seatsAt: ['cafe', 'eat'], need: ['me'], props: ['ghost'], cast: { siu: { at: [4.6, -9.6], ry: 0, blind: 1 } },
    spots: { 'ch06.count': [3.2, 1.6, -11.9, 3], 'ch06.glass': [5.9, 1.55, -11.95, 3], 'ch06.tray': [8.25, .95, -9.4], 'ch06.line6': [3.4, .95, -4.6, 2.6] },
    notes: [
      { id: 'food6', at: [-1.9, 1.0, -10.2, 2.4], name: '배식대 보기', t: ['여섯 칸 모두 김이 나는데 냄새가 나지 않는다.', '국자가 저절로 한 번 젓고 멈춘다. 아니, 처음부터 멈춰 있었다.'] },
      { id: 'cup6', at: [8.5, 1.0, -1, 2.2], name: '물통 보기', t: ['컵이 스물네 개. 하나는 거꾸로 엎어져 있다.'] },
    ],
  },
  'ch06/library': {
    mood: 'library', start: [6.4, -.75, .3], props: ['bookY'], echo: 2.4, cast: { yuna: { sit: [-4.62, .17, -6.7], ry: EAST, floor: 1, blind: 1, smile: .1 } },
    spots: { 'ch06.card': [3.1, 1.12, -1.7], 'ch06.hand': [3.68, 1.06, -1.72], 'ch06.yuna': 'yuna' }, on: [['빌린 사람 칸에 내 이름', d => d.card()]],
    notes: [
      { id: 'map6', at: [4.3, .8, -5.05, 2.2], name: '펼쳐진 책 보기', t: ['『거울 나라의 지도』. 펼쳐진 쪽에 이렇게 적혀 있다. 거울 나라에서는 떠난 사람이 먼저 도착해 있다.'] },
      { id: 'quiet', at: [2.4, 1.85, -9.9, 2.4], name: '안내판 읽기', t: ['도서관에서는 조용히. 그 밑에 작은 글씨. 이름을 부르지 마세요.'] },
      { id: 'hist', at: [-6.1, 1.4, -3.7, 2.4], name: '역사 책장 보기', t: ['책 제목이 전부 비슷하다. 『우리 학교의 하루』 1권부터 17권까지.', '18권 자리는 비어 있다. 먼지는 없다.'] },
      { id: 'king6', at: [1.9, 1.35, -.05, 2.2], name: '독서왕 안내 읽기', t: ['9월의 독서왕 오유나. 10월 칸에는 내 이름이 적혔다가 지워진 자국이 있다.'] },
    ],
  },
  'ch06/bed': {
    mood: 'nurse', start: [-2.2, -.65, 0], cast: {}, spots: { 'ch06.q1': [.35, 1.35, -4.15, 2.6], 'ch06.q2': [.8, .95, -4.15, 2.6], 'ch06.q3': [1.3, 1.6, -4.15, 2.6], 'ch06.q4': [1.75, 1.1, -4.15, 2.6] },
    enter: d => { d.props.beat(2, () => { d.breath(); return 4.2; }); }, on: [['커튼 안쪽에서 손가락', d => { d.kick(); d.gaze([1.04, 1.1, -4.15], 4); }], ['처음으로 목소리가', d => { d.props.kf = null; }]],
    notes: [{ id: 'log6', at: [-2.55, .8, -4.5], name: '보건 일지 보기', t: ['13번. 입실 시각 13시 00분. 나간 시각은 아직 비어 있다. 아래에 새 줄이 생겼다. 보호자 연락: 한 번. 받음.'] }, { id: 'eye6', at: [1.94, 1.5, -.05], name: '시력 검사표 보기', t: ['맨 아랫줄의 13 옆에 아주 작은 글씨가 하나 더 있다. 13. 그리고 또 13.'] }],
  },
  'ch06/jian': {
    mood: 'dusk', board: 'today', start: DOOR, props: ['gone'], cast: { jian: { seat: 2, blind: 1 } },
    on: [['처음으로 나를 스친다', d => d.blind('jian', false)], ['구두 소리. 규칙적이다', d => d.walkIn('teacher', [7.97, -2.4], [[7.97, -.95]], 0)], ['누구랑 이야기하고', d => d.door('doorB', true)]],
  },
});
/* ===== 7장부터 12장까지 ===== */
const FIVE = ['doha', 'minjae', 'jian', 'yuna', 'siu'], ALL5 = { doha: 23, yuna: 21, siu: 17, minjae: 8, jian: 2 }, seats5 = (x = {}) => Object.fromEntries(Object.entries(ALL5).map(([k, seat]) => [k, { seat, ...x }]));
const DINE = [-2.4, .2, 0];
const roomAt = i => [(i % 2 ? 1 : -1) * 3.1, height(0, -3.4 - i * 2.32) + 1.3, -3.4 - i * 2.32, 5.5];
const LAST = {
  minjae: { mood: 'scienceR', start: [-1.2, -5.6, EAST], props: ['mem'], cast: { minjae: { at: [.6, -5.75], ry: -1.4 } } },
  jian: { mood: 'pcR', start: [.25, -7.7, -.6], cast: { jian: { at: [1.6, -8.0], ry: -1.2 } } },
  siu: { mood: 'studioR', start: [-1.7, -1.4, -.9], cast: { siu: { at: [.4, -1.7], ry: -1.4 } } },
};
const below = (z = -47.6) => st => { const c = st.choices['ch11.decision'], o = {}; if (c !== 'alone') FIVE.forEach((k, i) => { o[k] = { at: [[-1.0, -2.0, 1.1, 2.0, -2.9][i], z + [.3, .9, .2, .8, .0][i]], ry: Math.PI, keep: true }; }); if (st.choices['ch09.path'] === 'trust' || c === 'repair') o.teacher = { at: [2.9, z - .9], ry: -2.2 }; return o; };
Object.assign(STAGES, {
  'ch07/still': {
    mood: 'hallD', start: [4.2, -1.55, WEST], sealed: true, props: ['gone'], cast: { teacher: { at: [-9.2, -1.6], ry: -Math.PI / 2, blind: 1, smile: 0 } }, statue: { id: 'ch07.touch', at: [-9.2, -1.6], ry: -Math.PI / 2 },
    task: { 'ch07.touch': '선생님이 벽을 보고 외우는 동안만 다가간다. 돌아보면 멈춘다. 등에 손이 닿으면 이긴다.' }, picks: { 'ch07.touch': [{ name: '선생님의 등에 손을 댄다', at: [-9.0, 1.15, -1.6, 1.5], i: 1 }] },
    on: [['등에 손이 닿았다', d => d.gaze([-9.2, 1.4, -1.6], 5)], ['진짜로 놀란 소리', d => { d.blind('teacher', false); d.face('teacher', Math.PI / 2); }], ['계단을 내려오며', d => { d.blind('teacher', true); d.stare('teacher', false); d.face('teacher', -Math.PI / 2); }]],
  },
  'ch07/onair': {
    mood: 'studio', keep: true, start: [-1.6, -.9, -.3], props: ['leds'], cast: { siu: { at: [.75, -1.75], ry: -.9 } }, enter: d => d.props.show('leds'), live: { 'ch07.power': d => d.props.show('leds') },
    spots: { 'ch07.now': [-2.55, 1.9, -3.28, 2.8], 'ch07.week': [-1.4, 2.0, -3.28, 2.8] },
    picks: { 'ch07.power': { seq: [{ name: '종 스위치', at: [-1.15, .93, -2.68, 2.4] }, { name: '마이크 스위치', at: [-.7, .93, -2.68, 2.4] }, { name: '음악 스위치', at: [-.25, .93, -2.68, 2.4] }], want: [0, 1, 2], fx: (d, i) => d.props.led(i) }, 'ch07.period': [{ name: '방송할 교시를 정한다', at: [-1.85, .95, -2.7, 2.4], dial: 1 }] },
    dialSet: { 'ch07.period': ['1', '2', '3', '4', '5', '6'] }, dialGo: '이 교시로 방송한다',
    on: [['지금은 4교시입니다', d => d.chime()]], talk: { siu: ['방송은 거짓말을 해도 들켜. 규칙을 지키면서 거짓말해야 안 들키지.', '문 쪽은 내가 볼게. 손잡이, 아까 한 번 돌아갔어.'] },
  },
  'ch07/plan': {
    mood: 'lobbyD', start: [2.2, -7.95, Math.PI - .25], cast: { siu: { at: [3.3, -7.75], ry: -1.4 } },
    patrol: { id: 'ch07.sneak', path: [[5.6, -6.7], [-2.65, -6.7], [-2.65, -1.4], [5.6, -1.4]], range: 6.5, speed: st => st.choices['ch02.report'] === 'tell' ? 1.3 : 1.0, safe: (x, z) => z < -7.4 && x > .15 && x < 4.25 },
    task: { 'ch07.sneak': '선생님이 등을 돌리고 멀어질 때 왼쪽 안쪽 교무실 문으로 간다. 신발장 뒤에서는 숙이면 보이지 않는다.' },
    picks: { 'ch07.sneak': [{ name: '교무실 문을 열고 들어간다', at: [-5.3, 1.1, -7.9, 1.9], i: 1 }] },
    talk: { siu: ['선생님이 등을 돌리고 멀어질 때 벽을 따라가. 교무실은 왼쪽 안쪽이야.', '들키면 여기로 돌아와. 계단 그늘은 안 보여.', '신발장 뒤에서 몸을 숙이면 눈에 안 띄어.'] },
  },
  'ch07/office': {
    mood: 'office', start: [3.2, -.7, .35], cast: { siu: { at: [2.1, -.85], ry: .8 } },
    spots: { 'ch07.photo7': [.87, .8, -3.5], 'ch07.fridge7': [-4.95, .9, -6.9], 'ch07.memo': [-2.23, .8, -4.5], 'ch07.table': [-5.4, 1.6, -4.4, 2.6], 'ch07.consent': [4.95, .72, -1.72], 'ch07.report': [3.42, .8, -5.68], 'ch07.memory': [3.42, .8, -5.22], 'ch07.survey': [3.75, .8, -6.1], 'ch07.b13': [4.92, .7, -.98] },
    talk: { siu: ['문은 내가 볼게. 발소리가 스무 걸음 넘게 멀어지면 말해 줄게.', '선생님 책상이 여덟 갠데 의자가 따뜻한 건 하나도 없어.'] },
    notes: [
      { id: 'files7', at: [-3.5, 1.2, -.6, 2.4], name: '서류장 보기', t: ['학년별 서류. 6학년 칸만 자물쇠가 새것이다.', '이름표마다 연도가 적혀 있는데 전부 2026년이다. 다른 해는 없다.'] },
      { id: 'clock7', at: [0, 2.5, -8.3, 3.4], name: '교무실 시계 보기', t: ['시계가 40분에서 41분으로 넘어갈 듯 말 듯 떨린다. 넘어가지는 않는다.'] },
    ],
  },
  'ch07/file': { mood: 'office', keep: true, start: [3.2, -2.4, .35], cast: { siu: { at: [2.4, -2.9], ry: .3 } } },
  'ch07/broadcast': {
    mood: 'studio', start: [-1.9, -.7, -.35], cast: { siu: { at: [.6, -1.6], ry: -1.2 } },
    dialSet: { 'ch07.tape': ['3', '6', '14'] }, picks: { 'ch07.tape': [{ name: '보관함 번호 맞추기', at: [2.45, .74, -2.62, 2.4], dial: 1 }] },
    spots: { 'ch07.real': [2.72, 1.22, -2.5], 'ch07.mic': [-1.85, .8, -2.7] },
    talk: { siu: ['빈 곳끼리 겹치면 돼. 앞에서 난 소리, 가운데서 난 소리, 뒤에서 난 소리.', '저 빨간 불, 내가 방송부 하는 동안 꺼진 적이 없어.'] },
    notes: [
      { id: 'deck', at: [2.45, 1.2, -1.2, 2.2], name: '테이프 재생기 보기', t: ['세 대가 나란히 있다. 첫째는 가운데, 둘째는 맨 뒤, 셋째는 맨 앞에서만 소리가 난다.', '되감기 단추가 닳아서 글자가 없다. 열일곱 번보다는 많이 눌렀을 것이다.'] },
      { id: 'booth', at: [-.55, 1.5, -3.3, 2.4], name: '유리 너머 보기', t: ['녹음 칸은 비어 있다. 마이크만 천천히 흔들린다.', '유리에 손자국이 하나 있다. 안쪽에서 찍힌 자국이다.'] },
    ],
  },
  'ch07/caught': {
    mood: 'lobbyD', start: [-4.9, -7.0, -1.5], cast: { teacher: { at: [-2.9, -6.8], ry: -1.65, stare: true, smile: .5 } }, on: [['제0교시를 시작합니다', d => d.swapMood('red')]],
  },
  'ch08/call': {
    mood: 'red', duty: true, start: [2.2, -7.85, Math.PI], props: ['planp'], cast: { siu: { at: [3.7, -7.7], ry: -1 }, minjae: { at: [3.2, -8.15], ry: -.6 }, jian: { at: [.75, -7.75], ry: .8 }, yuna: { at: [1.3, -8.2], ry: .6 } },
    spots: { 'ch08.plan': [-.95, 1.72, -7.9, 2.4], 'ch08.planTake': [-.95, 1.35, -7.9, 2.4] },
    talk: { siu: ['뛰면 다 같이 멈춰서 쳐다봐. 얼굴이 없는데 쳐다보는 건 알겠어.'], minjae: ['저 운동화, 우리 반 애 거야. 진짜로.', '손전등 있는 사람? ……없어도 돼.'], jian: ['팔 간격, 앞사람 발뒤꿈치. 줄은 그렇게 맞추는 거야.'], yuna: ['완장 글씨, 다 같은 사람이 썼어.'] },
  },
  'ch08/names': {
    mood: 'red', duty: true, start: [2.1, -4.3, 0], cast: { siu: { at: [.4, -4.4], ry: Math.PI + .2 }, minjae: { at: [3.7, -4.1], ry: Math.PI - .2 }, jian: { at: [-.6, -3.8], ry: Math.PI + .4 }, yuna: { at: [4.9, -4.2], ry: Math.PI - .5 } }, enter: (d, done) => { d.line(done ? 3 : 0); d.props.light({ at: [2.2, 1.9, -5.4], color: '#ffe0c0', i: 2.2, r: 5 }); },
    live: { 'ch08.n12': d => d.line(0), 'ch08.n11': d => d.line(1), 'ch08.n15': d => d.line(2) },
    picks: Object.fromEntries([['n12', 0], ['n11', 1], ['n15', 2]].map(([k, i]) => ['ch08.' + k, [{ name: `${[12, 11, 15][i]}번 완장을 찬 아이의 이름을 부른다`, at: [.7 + i * 1.45, 1.1, -6.95, 2.8], dial: 2 }]])),
    on: [['완장이 툭', d => { d.line(1); d.kick(); }], ['네! ……아, 출석', d => d.line(2)], ['이안은 대답 대신', d => d.line(3)]],
  },
  'ch08/bell': {
    mood: 'hallR', start: [3.4, -1.6, WEST], sealed: true, props: ['bells'], cast: {}, enter: d => d.props.light({ at: [-.63, 1.6, -2.3], color: '#ffd9a0', i: 1.2, r: 2.6 }),
    spots: { 'ch08.bars': [-.68, 1.45, -2.74, 2.3], 'ch08.hear': [-.395, 1.22, -2.74, 2.3] },
    picks: { 'ch08.ring': { seq: ['솔', '도', '레', '미'].map((n, i) => ({ name: `${n} 막대`, at: [-.81 + i * .115, 1.45 - i * .02, -2.73, 2.2] })), want: [3, 1, 2, 0], fx: (d, i) => { if (i !== null) d.bar(i); } } },
    on: [['딩, 동, 댕, 동', d => d.tune()], ['네 음이 복도 끝까지', d => { d.tune(); d.flash(.7); }], ['창밖으로 아침 운동장', d => { d.swapMood('morning'); d.gaze([.6, 1.3, -6], 6); }], ['눈을 깜빡이자 다시', d => { d.swapMood('hallR'); d.props.light({ at: [-.63, 1.6, -2.3], color: '#ffd9a0', i: 1.2, r: 2.6 }); }]],
    notes: [{ id: 'win8', at: [3.4, 1.5, -2.78, 2.4], name: '창밖 보기', t: ['불 꺼진 운동장. 가로등 하나가 종과 같은 박자로 깜빡인다.'] }],
  },
  'ch08/minjae': {
    mood: 'scienceR', start: [-4.2, -.8, -.5], props: ['mem'], cast: st => st.choices['ch04.wait'] === 'stay' ? { minjae: { at: [-3.1, -.95], ry: 1.2 } } : {},
    task: { 'ch08.minMem': '첫 번째 수업에서 민재에게 일어난 순서대로 물건을 고른다.' }, picks: { 'ch08.minMem': { order: [0, 1, 2], items: ['끊어진 기기 끈', '넘어진 의자', '꺼진 손전등'] } },
    on: [['민재가 벌떡 일어나', d => { d.flash(.5); d.appear('minjae', { at: [.55, -5.7], ry: 1.2 }); d.gaze([.55, 1.2, -5.7], 7); }], ['다음 순간 민재의 눈이', d => d.flash(.35)]],
    notes: [
      { id: 'dummy', at: [4.6, 1.5, -1.0, 2.4], name: '인체 모형 보기', t: ['고개가 문 쪽으로 돌아가 있다.', '다시 봤다. 이번에는 나를 보고 있다. 붉은 불빛 때문일 것이다.'] },
      { id: 'tank', at: [5.1, 1.0, -6.6, 2.4], name: '어항 보기', t: ['물은 있는데 물고기가 없다. 벽에 물고기 그림자만 천천히 지나간다.'] },
      { id: 'cell8', at: [5.45, 1.6, -3.9, 2.4], name: '세포 그림 보기', t: ['동물 세포와 식물 세포. 누가 연필로 하나를 더 그려 놓았다. 가지가 많은 세포. 밑에 이름이 없다.'] },
    ],
  },
  'ch08/jian': {
    mood: 'pcR', start: [4.2, -.8, .3], cast: { jian: { at: [1.1, -7.75], ry: .3 } },
    picks: { 'ch08.jianMem': [{ name: '화면 속 수첩을 읽는다', at: [2.35, 1.05, -6.72, 2.2], dial: 2 }] },
    talk: { jian: ['수첩은 저기, 맨 뒷줄 화면에 있어요. 부끄러우니까 빨리 읽어요.'] },
    notes: [{ id: 'keys', at: [1.35, .8, -2.1, 2.2], name: '저절로 눌리는 자판 보기', t: ['자판이 저절로 눌린다. 화면에는 같은 줄이 반복된다. 이상 없음. 이상 없음. 이상 없음.'] }],
  },
  'ch08/siu': {
    mood: 'studioR', start: [-1.9, -.7, -.3], cast: { siu: { at: [.7, -1.5], ry: -1.3 }, siu2: { sit: [-.4, .5, -5.32], ry: 0, blind: 1, smile: 0 } },
    picks: { 'ch08.siuMem': [{ name: '유리 너머의 시우를 살핀다', at: [-.5, 1.35, -3.4, 2.4], dial: 2 }] }, on: [['안의 시우가 고개를', d => { d.blind('siu2', false); d.stare('siu2'); }]],
    talk: { siu: ['저 안에 있는 거, 나야. 전날 밤의 나. 돋보기 들고 있잖아.'] },
  },
  'ch08/last': st => ({ ...LAST[st.choices['ch08.last']] || LAST.siu, on: [['초기화가 끝났는데', d => { const [x, z, yaw] = (LAST[st.choices['ch08.last']] || LAST.siu).start; d.appear('teacher', { at: [x + Math.sin(yaw) * 1.6 * (st.choices['ch08.last'] === 'siu' ? .4 : 1), z + Math.cos(yaw) * (st.choices['ch08.last'] === 'siu' ? .6 : .9)], ry: yaw + Math.PI, stare: true, smile: .2 }); }]] }),
  'ch09/server': {
    mood: 'pc', start: [4.2, -.8, .35], cast: {},
    spots: { 'ch09.mon1': [1.35, 1.05, -3.8], 'ch09.mon24': [3.35, 1.05, -6.72], 'ch09.mon0': [-4.7, 1.0, -.7], 'ch09.cable': [-5.2, 2.0, -8.3, 2.8], 'ch09.time': [-.85, 1.1, -2.38], 'ch09.core': [-4.4, 1.3, -8.15, 2.6] },
    dialSet: { 'ch09.cam': ['3', '6', '13', '24'] }, dialGo: '이 번호의 카메라를 켠다', picks: { 'ch09.cam': [{ name: '24번 모니터의 번호판을 맞춘다', at: [3.35, 1.05, -6.72, 2.2], dial: 1 }] },
    notes: [
      { id: 'blind9', at: [5.4, 1.7, -6.8, 2.4], name: '블라인드 틈 보기', t: ['창밖에 운동장이 없다. 어두운 교실 천장 같은 것이 멀리 보인다.', '다시 보니 운동장이다. 다만 그림자가 하나도 없다.'] },
      { id: 'white9', at: [-1, 1.6, -.1, 2.6], name: '흰 칠판 보기', t: ['지워진 글씨 자국. 오늘의 학습: 친구에게 편지 쓰기. 받는 사람 칸이 전부 비어 있다.'] },
    ],
  },
  'ch09/sit': {
    mood: 'pc', seated: [1.7, -8.0, WEST], props: ['duo'], cast: {}, replay: true,
    on: [['이번에는 숨기지 않는다', d => d.walkIn('teacher', [.25, -2], [[.25, -7.0], [.62, -7.9]], WEST)], ['선생님이 앉는다. 의자가', d => d.appear('teacher', { sit: [.12, .5, -8.0], ry: WEST, smile: .15 })], ['눈을 두 번 깜빡인다', d => d.stare('teacher', false)], ['다음 말을 찾지 못한', d => d.appear('teacher', { sit: [.12, .5, -8.0], ry: WEST, smile: 0 })]],
  },
  'ch09/cctv': {
    mood: 'cctv', board: 'today', crowd: 'still', seated: [8.35, 6.75, .98], h: 2.5, pitch: -.36, need: ['me'], props: ['gear', 'no24', 'drapes'], cast: seats5({ blind: 1, smile: 0 }), enter: d => { d.seatMe(12); d.gear(); },
    on: [['문 두드리는 소리', d => { let n = 0; d.props.beat(.2, () => (d.kick(), ++n % 3 ? .45 : 5.5)); }], ['가슴이 천천히', d => d.breath()], ['가운데 줄에 13번', d => d.gaze([4.79, .9, 3.59], 6)], ['그리고 창가 맨 뒤', d => d.gaze([7.0, .3, 6.2], 7)], ['화면이 끊긴다', d => { d.props.kf = null; }]],
  },
  'ch09/diary': {
    mood: 'pc', start: [.2, -5.0, 0], props: ['duo', 'diary'], cast: { teacher: { at: [.25, -7.5], ry: 0 } },
    spots: { 'ch09.d1': [-1.85, 1.05, -6.72, 3.3], 'ch09.d2': [-.85, 1.05, -6.72, 3.3], 'ch09.d3': [1.35, 1.05, -6.72, 3.3], 'ch09.d4': [2.35, 1.05, -6.72, 3.3] },
    picks: { 'ch09.fake': [['이름을 잘못 부른 날', -1.85], ['도시락을 엎은 날', -.85], ['전원 정상이라고 적은 날', 1.35], ['유나를 기다린 날', 2.35]].map(([n, x], i) => ({ name: n, at: [x, 1.05, -6.72, 3.3], i })) },
    on: [['세 번째 화면 앞에', d => d.walkIn('teacher', null, [[.62, -6.15]], 2.26)]],
    talk: { teacher: ['천천히 읽어도 돼요. 나는 천 번쯤 읽었어요.', '마지막 줄에서 늘 멈춰요. 사탕을 왜 다 줘 버렸을까. 김밥 꼬리는 왜.'] },
  },
  'ch09/path': {
    mood: 'pc', start: [.95, -7.75, EAST + .15], props: ['duo'], cast: { teacher: { sit: [.12, .5, -8.0], ry: WEST, smile: 0 }, minjae: { at: [2.5, -7.45], ry: -1.6 }, jian: { at: [2.9, -8.05], ry: -1.6 }, siu: { at: [2.35, -8.6], ry: -1.2 }, yuna: { at: [3.6, -7.6], ry: -1.6 } },
    on: [['천장이 갈라지고', d => d.flash(.4)], ['바닥이 기울어진다', d => d.flash(1.4)]],
  },
  'ch10/again': {
    mood: 'dream', start: [.2, 30.4, 0], follow: ['doha'], cast: st => ({ doha: { at: [.9, 31.6], ry: Math.PI }, ...(st.choices['ch09.path'] === 'destroy' ? { minjae: { at: [-1.5, 28.4], ry: .4 } } : st.choices['ch09.path'] === 'trust' ? { teacher: { at: [-1.6, 28.2], ry: .4 } } : {}) }),
    on: [['가방을 툭 치는', d => d.walkIn('doha', [.9, 31.5], [[1.15, 29.2], [.75, 28.7]], -.35)]], out: { at: [0, 24.6, 1.8], goal: '도하와 함께 교문 안으로 걸어간다' },
  },
  'ch10/marks': {
    rooms: [
      { mood: 'dream', start: [0, 24.0, 0], cast: {}, props: ['marksY'], spots: { 'ch10.pic10': [-4.2, .1, 17.6, 3], 'ch10.c1': [-.2, .1, 21.2, 3] }, gates: [{ name: '현관문을 연다', at: [0, 1.25, .1, 3], to: 1 }] },
      { mood: 'dreamT', start: [1.2, -1.0, 0], cast: {}, need: ['me'], props: ['mirror', 'marksT'], spots: { 'ch10.c2': [.85, 1.6, -4.35, 2.6] }, gates: [{ name: '화장실 문을 연다', at: [1.4, 1.2, -.1, 2.2], to: 2 }], on: [['고개를 끄덕인다', d => d.props.wave(1.6)]] },
      { mood: 'dreamL', start: [6.4, -.75, .3], cast: { yuna: { sit: [4.15, .5, -4.45], ry: Math.PI, blind: 1 } }, props: ['marksL'], enter: d => d.rain(true), spots: { 'ch10.c3': [2.4, .1, -3.6, 2.8], 'ch10.yuna': 'yuna' }, gates: [{ name: '도서관 문을 연다', at: [6.4, 1.2, -.1, 2.2], to: 3 }] },
      { mood: 'dreamC', start: [11.6, -1.6, WEST], sealed: true, cast: {}, props: ['marksC'], spots: { 'ch10.c4': [7.96, .8, -.35, 2.4] }, on: [['분필 가루가 손에', d => { d.props.G.marksC.word.visible = false; }]] },
    ],
  },
  'ch10/selves': {
    mood: 'dreamC', start: [6.2, -1.55, WEST], sealed: true, cast: { me3: { at: [2.6, -.95], ry: 1.9, stare: true, smile: 0 }, me4: { at: [.2, -2.25], ry: 1.2, stare: true, smile: .25 }, me5: { at: [-2.6, -.75], ry: 1.7, smile: 0, blind: 1 } },
    spots: { 'ch10.i3': 'me3', 'ch10.i8': 'me4', 'ch10.i16': 'me5' },
    picks: { 'ch10.wrong': [['세 번째의 나', 2.6, -.95], ['여덟 번째의 나', .2, -2.25], ['열여섯 번째의 나', -2.6, -.75]].map(([n, x, z], i) => ({ name: n, at: [x, 1.25, z, 2.4], i })) },
    on: [['고개를 푹 숙인다', d => d.gaze([-2.6, 1.2, -.75], 6)], ['둘 다 조금 웃었다', d => d.blind('me5', false)], ['코를 훌쩍인다', d => d.blind('me5', false)], ['발소리가 점점 하나로', d => { d.flash(.6); for (const k of ['me3', 'me4', 'me5']) d.hidden(k); }]],
  },
  'ch10/order': {
    mood: 'dreamC', start: [-9.2, -1.55, EAST], sealed: true, props: ['frames'], cast: { doha: { at: [-7.9, -1.9], ry: -1.4 } }, follow: ['doha'],
    task: { 'ch10.o1': '여섯 장면 가운데 가장 먼저 있었던 장면의 액자를 고른다.' }, picks: { 'ch10.o1': [['우주 그림', 2], ['오류 화면 그림', 0], ['기기를 나눠 주는 그림', 1], ['뽑힌 이름표 그림', 0], ['붉은 종 그림', 2], ['교문 그림', 0]].map(([n, i], k) => ({ name: '가장 먼저: ' + n, at: [-6.6 + k * 2.65, 1.62, k % 2 ? -.6 : -2.5, 2.3], i })) },
    talk: { doha: ['액자가 여섯 개. 전부 네가 본 거야. 만화 칸처럼.', '첫 칸이 어디인지만 찾으면 나머지는 저절로 이어져.'] },
  },
  'ch10/doha': {
    mood: 'rain', start: [6.1, 3.0, WEST - .1], cast: { doha: { at: [2.05, 3.8], ry: EAST, blind: 1, smile: 0 } }, enter: d => d.rain(true), on: [['도하도 사라진다', d => { d.pop('doha'); d.vanish(['doha'], 0, 0); }]],
  },
  'ch10/first': {
    mood: 'first', board: 'today', crowd: 'still', start: [7.62, 5.57, 1.1], need: ['me'], props: ['gear', 'drapes'], cast: seats5({ blind: 1, smile: 0 }), enter: d => { d.seatMe(12); d.gear(); },
    spots: { 'ch10.log': [1.4, 1.1, 3.62, 2.4], 'ch10.count': [1.45, 1.1, 4.05, 2.4], 'ch10.s13': [4.95, 1.0, 3.59, 2.4] },
    notes: [{ id: 'me24', at: [7.03, .75, 6.23, 2.2], name: '내 책상 보기', t: ['책상 위에 아무것도 없다. 기기도, 가방도, 이름표도.', '의자를 만져 본다. 차갑다. 아직 아무도 앉은 적이 없는 것처럼.'] }],
  },
  'ch11/empty': { mood: 'bare', board: 'last', start: [7.9, 1.2, Math.PI - .9], props: ['bare'], cast: { teacher: { at: [1.0, 4.7], ry: WEST, stare: true } } },
  'ch11/lost': { mood: 'bare', board: 'last', keep: true, start: [7.6, 5.0, -1.4], props: ['bare'], boxAt: BOX, cast: { teacher: { at: [1.0, 4.7], ry: WEST, stare: true } } },
  'ch11/call': {
    mood: 'bare', board: 'last', seated: 24, props: ['bare'], need: ['me'], replay: true, cast: { teacher: { at: [1.0, 4.9], ry: WEST } },
    on: [['왔다. 야, 나 있다', d => { d.desk(8, true); d.appear('minjae', { seat: 8 }); }], ['네. 신호 양호', d => { d.desk(17, true); d.appear('siu', { seat: 17 }); }], ['대답 늦어서 미안', d => { d.desk(17, true); d.appear('siu', { seat: 17 }); }], ['나 여기 있어', d => { d.desk(2, true); d.appear('jian', { seat: 2 }); }], ['나 왔어', d => { d.desk(21, true); d.appear('yuna', { seat: 21 }); }], ['이 말 하고 싶어서', d => { d.desk(23, true); d.appear('doha', { seat: 23 }); }], ['두 목소리가 겹쳤다', d => { d.desk(12, true); d.seatMe(12); }]],
  },
  'ch11/rebut': {
    mood: 'bare', seated: 24, props: ['bare', 'says'], need: ['me'], cast: { ...seats5(), teacher: { at: [1.25, 5.35], ry: 1.2 } }, enter: d => { [2, 8, 12, 17, 21, 23].forEach(i => d.desk(i, true)); d.seatMe(12); }, on: [['화면이 꺼진다', d => d.screen('')], ['교탁을 짚는다', d => d.stare('teacher', false)]],
  },
  'ch11/seats': {
    replay: true,
    mood: 'bare', board: 'last', start: [2.0, 1.75, -2.15], wantKids: true, props: ['bare'], need: ['me'], cast: { ...seats5(), teacher: { at: [.75, 3.7], ry: Math.PI / 2 } }, enter: d => { [2, 8, 12, 17, 21, 23].forEach(i => d.desk(i, true)); d.seatMe(12); },
    dialSet: { 'ch11.desks': ['박서준', '배하린', '서이안'] }, dialGo: '이 차례로 자리표에 적는다', picks: { 'ch11.desks': [{ name: '출석부에 자리를 적는다', at: [1.37, 1.08, 3.93, 2.4], dial: 1 }] },
    on: [['비어 있던 자리마다', d => { d.flash(.5); d.desk('rest', true); d.kids(true); d.gaze([5.2, .9, 4.4], 9); }], ['선생님이 출석부를 덮는다', d => d.gaze([.75, 1.4, 3.7], 6)], ['연필 소리가 멈추자', d => d.gaze([5.9, .9, 2.3], 6)]],
  },
  'ch11/draw': {
    mood: 'morning', board: 'rest', crowd: 'sit', seated: 24, need: ['me'], props: ['paper'], cast: { doha: { at: [6.1, 5.5], ry: .75 }, minjae: { at: [5.75, 6.55], ry: 1.35 }, jian: { at: [7.95, 5.45], ry: -.7 }, yuna: { at: [6.6, 7.0], ry: 2.2 }, siu: { at: [7.2, 5.25], ry: .1 }, teacher: { at: [1.0, 4.9], ry: Math.PI / 2 } }, enter: d => d.seatMe(12),
    on: [['얼굴이 비어 있다', d => d.pic('scrap2')], ['연필을 받았다', d => d.pic('scrap2')], ['이 얼굴이었어. 이제 안', d => d.pic('face1')], ['이거 너무 어렵잖아', d => d.pic('face2')], ['표정이 없네', d => d.pic('face3')], ['둘이 쓰기엔', d => d.pic(null)], ['책상에 엎드린다', d => d.kids(true, true)]],
  },
  'ch11/decide': {
    mood: 'bare', board: 'last', start: [2.4, 2.5, .55], doors: { doorF: true }, props: ['bare', 'abyss'], sealed: true, cast: { teacher: { at: [1.75, .75], ry: .4 }, doha: { at: [3.3, 1.5], ry: -1.0 }, minjae: { at: [3.9, 2.2], ry: -1.3 }, jian: { at: [3.6, 3.0], ry: -1.9 }, siu: { at: [2.9, 3.7], ry: -2.6 }, yuna: { at: [1.6, 3.2 - .9], ry: .9 } }, enter: d => [2, 8, 12, 17, 21, 23].forEach(i => d.desk(i, true)), out: { at: [1.03, .28, .7], goal: '앞문 너머로 간다' },
  },
  'ch12/down': {
    mood: 'deep', start: [0, 1.7, 0], props: ['mirrorD'], need: ['me'], follow: FIVE.filter(k => k).slice(),
    picks: { 'ch12.floors': { seq: [3, 5, 8, 10, 12, 14, 16].map(n => { const r = roomAt(n - 1); return { name: `${n}번째 교실`, at: [r[0], r[1], r[2], 5.5] }; }), want: [0, 2, 4, 6], fx: (d, i) => { if (i !== null) { const r = roomAt([3, 5, 8, 10, 12, 14, 16][i] - 1); d.props.light({ at: [r[0] * .8, r[1] + .6, r[2]], color: '#ffe9c4', i: 3, r: 5 }); d.bar(i % 4); } } } },
    task: { 'ch12.floors': '계단을 내려가면서, 분필 표시를 남겼던 회차의 교실만 위에서부터 차례로 디딘다.' },
    cast: st => { const c = st.choices['ch11.decision'], o = {}; FIVE.forEach((k, i) => { o[k] = { at: [[.7, -.7, 1.4, -1.4, 0][i], [1.0, 1.2, 1.9, 2.0, 2.3][i]], ry: Math.PI }; }); if (c === 'alone') for (const k of FIVE) o[k].wall = 1; if (st.choices['ch09.path'] === 'trust') o.teacher = { at: [0, -7.5], ry: Math.PI }; return o; },
    spots: { 'ch12.r1': roomAt(0), 'ch12.r9': roomAt(8), 'ch12.r17': roomAt(16) }, out: { at: [0, -45.4, 1.7], goal: '가장 깊은 곳으로 내려간다' },
    talk: { doha: ['진짜 나야. 녹음 아니고. ……녹음이 뭐래?', '계단이 끝나면 문이 있을 거야. 만화에서는 늘 그래.'], minjae: ['난간 꼭 잡아. 무서워서 그러는 게 아니라, 규칙이야. 방금 내가 만든.'], jian: ['하나, 둘, 셋, 넷, 다섯, 여섯. 여섯 명 다 있어요.'], yuna: ['교실마다 구름이 달라. 물고기가 헤엄쳐서 여기까지 왔어.'], siu: ['소리가 돌아오는 데 이 초. 꽤 깊어.'] },
  },
  'ch12/offer': { mood: 'deep', start: [0, -46.6, 0], props: ['mirrorD'], need: ['me'], cast: below() },
  'ch12/roll': { mood: 'deep', keep: true, start: [0, -47.6, 0], props: ['mirrorD'], need: ['me'], cast: below(), on: [['거울 속의 내가 먼저 입을', d => d.gaze([0, height(0, -60) + 1.25, -51], 8)]] },
  'ch12/testify': { mood: 'deep', keep: true, start: [0, -47.6, 0], props: ['mirrorD'], need: ['me'], cast: below() },
  'ch12/leave': {
    mood: 'deep', keep: true, start: [0, -47.6, 0], props: ['mirrorD'], need: ['me'], cast: below(),
    on: [['민재가 멈칫하더니', d => d.walkIn('minjae', null, [[-.3, -49.2]], Math.PI)], ['밖에서 불 켜 놓을게', d => { d.deep().glow(.75); d.leave('minjae', [[0, -50.5]]); }], ['한 명도 안 빠지게', d => { d.deep().glow(.75); d.leave('siu', [[0, -49], [0, -50.5]]); d.leave('yuna', [[.3, -48.6], [0, -50.5]]); }], ['문고리에 손을 댄다', d => d.gaze([.5, height(0, -60) + 1.05, -50.9], 6)]],
  },
  'ch12/door': { mood: 'deep', start: [0, -48.9, 0], props: ['mirrorD'], need: ['me'], cast: st => { const b = below(-46.9)(st); if (st.flags.reset) return {}; return b; }, on: [['손잡이를 돌린다', d => d.deep().glow(.5)], ['문 열리는 소리', d => { d.deep().glow(1.3); d.flash(6); }]] },
});
/* ===== 에필로그 여섯 편 ===== */
const HOMEWARD = { doha: { at: [.8, 3.6], ry: Math.PI }, yuna: { at: [-1.0, 3.3], ry: 2.2 }, minjae: { at: [1.5, 2.6], ry: -2.4 }, jian: { at: [-1.7, 2.4], ry: 1.8 }, siu: { at: [-.3, 4.3], ry: Math.PI } };
Object.assign(STAGES, {
  'ep/ep-A': {
    mood: 'real', board: 'today', seated: 12, crowd: 'sit', props: ['no24'], headsets: true, doors: { doorF: true }, cast: { ...seats5(), real: { at: [4.15, 2.85], ry: .7, smile: 0 } },
    spots: { 'ep.seat25': [7.0, .8, 6.3, 5], 'ep.tag25': [4.45, .74, 3.85, 2], 'ep.gear25': [4.5, .1, 2.7, 3] },
    on: [['저, 드릴 말씀이', d => d.walkIn('real', null, [[3.4, 3.0]], 1.2)], ['야. 나 여기 있다', d => d.stare('doha')]],
  },
  'ep/ep-Ab': {
    mood: 'gold0', board: 'none', start: [3.1, 4.25, 1.2], props: ['no24'], doors: { doorB: true, doorF: true }, cast: { real: { at: [1.15, 4.9], ry: 1.9, smile: .15 } },
    spots: { 'ep.rollA': [1.37, 1.08, 3.93, 2.4], 'ep.boxA': [7.5, .4, 1.0, 2.6], 'ep.sunA': [7.0, .2, 6.2, 3] }, on: [['자리를 하나 더 놓을까', d => d.gaze([7, .4, 6.2], 5)], ['진짜 의자는', d => d.desk(24, true)]],
    talk: { real: ['너희 숨소리가 들릴 때까지 문을 두드렸어. 손이 아픈 줄도 몰랐네.', '사탕 먹을래? 서랍에 늘 있어. 내 건 자꾸 없어지지만.'] },
  },
  'ep/ep-A2': {
    mood: 'gold', start: [0, 1.9, Math.PI], cast: HOMEWARD, follow: ['doha', 'yuna', 'minjae', 'jian', 'siu'], out: { at: [0, 24.8, 1.7], goal: '친구들과 교문까지 걸어간다' },
    on: [['비 온다. 같이', d => { d.rain(true); d.props.use(['umb'], d.st()); }]],
    talk: { doha: ['삼식이한테 드디어 친구가 생기네. 24화 걸렸다.'], minjae: ['내일 축구 할 거지? 골키퍼 말고 공격수 해라.'], jian: ['여섯 명 다 있어. 이제 안 세도 되는데, 자꾸 세게 돼.'], yuna: ['그 책, 다 읽었어. 결말이 안 바뀌더라.'], siu: ['라디오에 이제 잡음밖에 안 나와. 좋은 거야, 그거.'] },
  },
  'ep/ep-A3': {
    mood: 'gold', start: [0, 25.6, Math.PI], need: ['me', 'me2'], props: ['shadow', 'umb'], cast: { doha: { at: [1.0, 27.8], ry: Math.PI }, yuna: { at: [-1.0, 27.6], ry: Math.PI }, minjae: { at: [1.9, 28.6], ry: Math.PI }, jian: { at: [-1.9, 28.5], ry: Math.PI }, siu: { at: [0, 29.0], ry: Math.PI } },
    on: [['저녁 햇빛에 그림자가', d => { d.gaze([.9, -.4, 23.4], 14); d.wait(2600).then(() => { d.props.join = true; }); }]],
  },
  'ep/ep-B': {
    mood: 'real', board: 'today', start: [7.62, 5.57, 1.1], props: ['bare'], doors: { doorB: true }, cast: { real: { at: [5.7, 5.3], ry: 1.4, smile: .2 } },
    spots: { 'ep.photoB': [8.95, 1.8, 4.1, 2.8], 'ep.lockB': [8.6, .8, 3.0, 2.6], 'ep.deskB': ME }, out: { at: [7.97, -.6, .85], goal: '집으로 돌아간다' },
    talk: { real: ['처음부터 너 하나였어. 그래도 선생님은 매일 출석을 불렀지.', '창밖에 뭐가 있니? ……그래, 구름이 예쁘네.'] },
  },
  'ep/ep-Bb': {
    mood: 'home', start: [-1.2, .9, .9], cast: { mom: { at: [-3.05, -2.3], ry: .5, smile: .35 } }, spots: { 'ep.shoesB': [-4.6, .7, 3.6, 2.4], 'ep.phoneB': [-2.4, .8, -.6, 2.2], 'ep.cupB': [-3.6, 1.7, -3.2, 2.6] },
    talk: { mom: ['국 식겠다. 얼른 앉아.', '전학 온 지 얼마 안 됐으니까, 친구는 천천히 사귀면 돼.'] },
  },
  'ep/ep-B2': {
    mood: 'alone', start: [0, 3.2, Math.PI], cast: {}, spots: { 'ep.nMinjae': [-5.7, .9, 13.8, 3.2], 'ep.nJian': [0, 1.3, .3, 3], 'ep.nSiu': [8, 1.2, 3.4, 3.2], 'ep.nYuna': [4.6, .7, 17.2, 2.8], 'ep.nDoha': [3.2, 1.3, 25.7, 3] },
  },
  'ep/ep-C': {
    mood: 'yard', start: [.2, 30.4, 0], kids: 'gate', cast: { doha: { at: [.9, 31.6], ry: Math.PI }, minjae: { at: [-6.5, 14.4], ry: 1.2 } }, follow: ['doha'],
    on: [['가방을 툭', d => d.walkIn('doha', [.9, 31.5], [[1.15, 29.2], [.75, 28.7]], -.35)], ['우리 만화 24화', d => d.pic('comic')], ['공 좀 차 줘', d => d.pic(null)], ['공이 데굴데굴', d => { d.ball('roll'); d.gaze([-1.5, .3, 15.4], 6); }]], out: { at: [0, 20, 2.2], goal: '도하와 함께 운동장 쪽으로 걸어간다' },
    talk: { doha: ['오늘 급식 미역국이래. ……어떻게 알았지?'] },
  },
  'ep/ep-Cb': {
    mood: 'lobby', start: [.9, -1.6, 0], cast: { doha: { at: [1.7, -3.2], ry: .4 } }, follow: ['doha'], need: ['me'], spots: { 'ep.boardC': [-2.32, 1.66, -7.9, 2.6], 'ep.lostC': [-.95, 1.6, -7.9, 2.6], 'ep.glassC': [.9, 1.3, -.1, 2.4] },
    on: [['먼저 간다', d => d.leave('doha', [[2.2, -7.7]])]], talk: { doha: ['이상하게 오늘은 계단 개수를 알 것 같아. 스물두 개. 맞지?', '3층까지 숨 안 쉬고 가기. 어때?'] },
  },
  'ep/ep-C2': { mood: 'morning', board: 'today', seated: 24, crowd: 'sit', cast: { ...seats5(), teacher: { at: [1.0, 4.9], ry: WEST } }, on: [['조금 특별한 수업을', d => d.stare('teacher')]] },
  'ep/ep-D': {
    mood: 'stay', board: 'none', start: [.8, 3.75, EAST], eye: 1.56, cast: {}, spots: { 'ep.rollD': [1.37, 1.08, 3.93, 2.4], 'ep.rowsD': [4.79, .8, 3.59, 4.6], 'ep.windowD': [4.8, 1.6, 7.4, 3.4] },
  },
  'ep/ep-Db': {
    mood: 'toilet', start: [1.2, -1.0, 0], eye: 1.5, cast: {}, need: ['me'], props: ['mirror'], spots: { 'ep.mirD': [.85, 1.5, -4.35, 2.6], 'ep.tapD': [1.7, .95, -4.1, 2.2], 'ep.doorD': [-2.0, 1.2, -3.0, 2.8] }, enter: drips,
  },
  'ep/ep-D2': {
    mood: 'dim', board: 'none', start: [.8, 3.75, EAST], eye: 1.56, crowd: 'still', props: ['gear'], cast: {}, enter: d => { d.gear(); }, on: [['나는 웃는다', d => d.swapMood('odd')]],
  },
  'ep/ep-E': {
    mood: 'home', start: [-3.9, 2.9, 0], props: ['sea'], cast: { mom: { at: [-3.05, -2.4], ry: .5, smile: .45 }, eun: { at: [-1.2, .9], ry: -1.0, smile: .4 } },
    spots: { 'ep.fridgeE': [-1.83, 1.43, -2.92], 'ep.calE': [-.69, 1.5, -3.55] },
    talk: { mom: ['많이 먹어. 오늘은 힘든 날이었잖아.', '문단속은 했니?'], eun: ['또 문 열고 온 거야? 이번엔 진짜 문이었어?', '나 오늘 우리 가족 그렸어. 네 명. 어, 세 명인가.'] },
  },
  'ep/ep-Eb': {
    mood: 'home', seated: DINE, props: ['sea'], cast: { mom: { sit: [-2.75, .5, -1.33], ry: .2, smile: .45 }, eun: { sit: [-2.05, .5, -1.33], ry: -.2, smile: .4 } }, on: [['시간은 이제 아주', d => d.stare('mom')], ['뭘 물어봤는지', d => d.stare('eun')]],
  },
  'ep/ep-E2': { mood: 'homeN', seated: [3.85, -.4, EAST], props: ['fish', 'sea'], cast: {}, enter: d => { d.props.light({ at: [1.5, 2.1, .6], color: '#ffd9a0', i: 3.2, r: 7 }); d.gaze([12, 3.6, -.4], 30); }, on: [['아주 멀리서', d => d.props.light({ at: [1.5, 2.1, .6], color: '#ffd9a0', i: .8, r: 6 })]] },
  'ep/ep-F': {
    mood: 'stay', board: 'last', start: [7.62, 5.57, 1.1], props: ['bare', 'tagF'], cast: { teacher: { at: [1.0, 4.7], ry: WEST } }, enter: d => { d.props.G.tagF.visible = false; }, spots: { 'ep.tagF': [ME[0], .5, ME[2], 2.4] }, on: [['책상 위에 붙인다', d => { d.props.G.tagF.visible = true; }], ['책을 읽어도 될까요', d => d.stare('teacher')]],
  },
  'ep/ep-Fb': {
    mood: 'library', start: [6.4, -.75, .3], cast: { teacher: { sit: [4.15, .5, -4.45], ry: Math.PI, smile: .2 } }, props: [], enter: d => d.rain(true), spots: { 'ep.cardF': [3.1, 1.12, -1.7], 'ep.windowF': [7.8, 1.5, -6.0, 2.8], 'ep.shelfF': [-6.1, 1.4, -3.7, 2.4] }, on: [['비가 그친다', d => d.rain(false)]],
    talk: { teacher: ['이 책의 주인공은 자꾸 틀려요. 그런데 다음 쪽이 궁금해요.', '사탕이 나오는 책도 있나요? 왜 다 줘 버리는지 알고 싶어요.'] },
  },
  'ep/ep-F2': {
    mood: 'stay', board: 'last', start: [3.9, 6.95, Math.PI], props: ['bare', 'below', 'tagF'], ground: true, cast: Object.fromEntries(FIVE.map((k, i) => [k, { at: [3.9 + [0, 1.7, -1.6, -3.2, 3.2][i], 22 + [.3, 1.0, .9, 2.0, 1.9][i]], ry: Math.PI, y: -7, wave: 1 }])), enter: d => d.gaze([3.9, -5.6, 22], 40),
  },
});
// 칠판 글씨: [글, x, y, 크기, 색]. 칠판 크기 1792 x 512
export const BOARDS = {
  count: [['10월 32일 수요일', 1390, 80, 72], ['10   11   12   14   15', 330, 300, 140], ['우리 반 24명', 70, 100, 62], ['마지막 번호는?', 1200, 440, 70]],
  review: [['복습', 760, 96, 96], ['1. 앞으로 간다     (틀림)', 120, 210, 60], ['2. 문을 연다       (틀림)', 120, 300, 60], ['3. 기다린다        (틀림)', 120, 390, 60], ['4.', 120, 480, 60]],
  review2: [['복습 끝.', 700, 250, 120]],
  rest: [['쉼', 780, 220, 260]],
  none: [[' ', 10, 10, 20]],
  last: [['마지막 출석', 520, 290, 170], ['10월 14일 수요일', 1300, 80, 60]],
  notover: [['10월 32일 수요일', 1390, 80, 72], ['주번: 백시우', 1500, 150, 52], ['아직 수업이 끝나지 않았습니다.', 250, 300, 128], ['오늘 할 일', 70, 90, 62], ['1. 앉아 있기', 70, 440, 50]],
};
// 글로 진행하는 장면의 배경 분위기
export const BACK = { ch00: 'morning', ch01: 'title', ch02: 'odd', ch03: 'odd', ch04: 'dusk', ch05: 'dusk', ch06: 'odd', ch07: 'title', ch08: 'zero', ch09: 'title', ch10: 'dusk', ch11: 'title', ch12: 'zero', ep: 'morning' };
