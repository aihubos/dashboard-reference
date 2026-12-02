/*
 * ★ 여기가 내 대시보드의 "설정 파일"이에요. (코딩을 몰라도 고칠 수 있어요)
 *
 * 1) modules 목록: 위에서부터 화면에 나오는 순서예요.
 *      on: true  → 보여요 / on: false → 숨겨요
 *      size: 'half' → 반 칸 / 'full' → 한 줄 전체
 *    줄을 위아래로 옮기면 순서가 바뀌어요.
 * 2) settings: 모듈마다 처음 값을 정할 수 있어요 (예: 날씨 지역).
 * 3) 고친 뒤에는 version 숫자를 1 올리세요. 그래야 이미 열어 본 브라우저에도 새 배치가 적용돼요.
 *
 * 화면에서 직접 하는 방법도 있어요: [모듈 추가] 버튼 → 추가·빼기·순서 바꾸기 (내 브라우저에만 저장).
 */
window.DASHBOARD_CONFIG = {
  version: 2,

  // 브라우저 탭 제목 (검색 결과에 보이는 제목은 index.html 의 <title> 을 고치세요)
  title: '나의 대시보드 레퍼런스 · 루틴·뉴스·날씨 모듈형 대시보드 | AI빌더스랩',
  siteName: '나의 대시보드',
  tagline: 'AI빌더스랩 레퍼런스',

  // 왼쪽 아래에 보이는 프로필 (내 이름으로 바꿔 보세요)
  profile: { name: '빌더', role: '나의 대시보드' },

  // 홈 화면 맨 위 안내 문구 (지워도 돼요. HTML 가능)
  intro: '<b>수강생 참고용 레퍼런스</b>예요. 화면의 일정·숫자·회의 내용은 모두 <b>예시</b>이고, 내가 적은 내용은 <b>이 브라우저에만</b> 저장돼요. 따라 만들려면 저장소를 <b>Fork</b>한 뒤 이 파일(config.js)부터 고쳐 보세요.',

  modules: [
    // ── 먼저 보이는 3가지: 날씨 · 루틴 · 뉴스 ──
    { id: 'weather',   on: true,  size: 'full', settings: { place: 'dongtan' } },   // 지역: dongtan, seoul, suwon, pangyo, busan ...
    { id: 'routine',   on: true,  size: 'half' },
    { id: 'news',      on: true,  size: 'half', settings: { category: 'general', feed: 'all', count: 8 } },  // category: general(종합) | economy(경제) | it(IT·과학)

    // ── 일정·업무 ──
    { id: 'calendar',  on: true,  size: 'full' },  // 월간 달력
    { id: 'todo',      on: true,  size: 'half' },
    { id: 'meetings',  on: true,  size: 'half' },   // 회의·미팅 노트 (사업자용)
    { id: 'kpi',       on: true,  size: 'half' },   // 매출·KPI (사업자용)
    { id: 'projects',  on: true,  size: 'full' },

    // ── 도구 ──
    { id: 'links',     on: true,  size: 'half' },
    { id: 'memo',      on: true,  size: 'half' },
    { id: 'clock',     on: false, size: 'half' },
    { id: 'expenses',  on: false, size: 'half' },   // 지출 합계 + 검산
    { id: 'pomodoro',  on: false, size: 'half' }    // 집중 타이머
  ]
};
