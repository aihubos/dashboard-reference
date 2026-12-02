/* 구글 캘린더 — 로그인(OAuth) 없이, 구글 캘린더의 '삽입 코드' 주소를 붙여 넣어 화면에 띄워요.
 * + '오늘 일정' 목록(직접 적는 예시 목록)을 같이 보여 줘요. */
(function () {
  // 붙여 넣은 값(삽입 주소, <iframe> 코드, iCal 주소, 캘린더 ID)을 구글 삽입 주소로 바꿔요.
  function toEmbed(raw) {
    raw = String(raw || '').trim(); if (!raw) return '';
    var m = raw.match(/src=["']([^"']+)["']/); if (m && /<iframe/i.test(raw)) raw = m[1];
    raw = raw.replace(/&amp;/g, '&');
    var id = null;
    if (/^https:\/\/calendar\.google\.com\/calendar\/(u\/\d+\/)?embed\?/.test(raw)) {
      return raw.indexOf('ctz=') < 0 ? raw + '&ctz=Asia%2FSeoul' : raw;
    }
    var ical = raw.match(/^https:\/\/calendar\.google\.com\/calendar\/ical\/([^/]+)\/(public|private-[^/]+)\/basic\.ics/);
    if (ical) id = decodeURIComponent(ical[1]);
    else if (/^[^\s@<>"'\/]+@([\w-]+\.)+[a-z]{2,}$/i.test(raw)) id = raw;
    if (!id) return '';
    return 'https://calendar.google.com/calendar/embed?src=' + encodeURIComponent(id) + '&ctz=Asia%2FSeoul&hl=ko&mode=AGENDA&showTitle=0&showPrint=0';
  }
  // .ics 텍스트에서 일정(제목·날짜·시간)만 뽑아요. 한 줄이 길어 접힌 부분(공백으로 시작)도 합쳐요.
  function parseIcs(txt) {
    var lines = txt.replace(/\r/g, '').replace(/\n[ \t]/g, '').split('\n'), out = [], cur = null;
    lines.forEach(function (ln) {
      if (ln === 'BEGIN:VEVENT') cur = {};
      else if (ln === 'END:VEVENT') { if (cur && cur.date && cur.title) out.push(cur); cur = null; }
      else if (cur) {
        var k = ln.split(':')[0], v = ln.slice(ln.indexOf(':') + 1);
        if (/^SUMMARY/.test(k)) cur.title = v.replace(/\\,/g, ',').replace(/\\n/g, ' ').trim();
        else if (/^DTSTART/.test(k)) {
          var m = v.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2}))?(Z)?/); if (!m) return;
          var date = m[1] + '-' + m[2] + '-' + m[3], time = m[4] ? m[4] + ':' + m[5] : '';
          if (m[6] && m[4]) { var dt = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5])); date = Dashboard.today(dt); time = ('0' + dt.getHours()).slice(-2) + ':' + ('0' + dt.getMinutes()).slice(-2); }
          cur.date = date; cur.time = time;
        }
      }
    });
    return out;
  }
  var HELP = '<details class="help"><summary aria-label="삽입 주소 얻는 법">' + Dashboard.icon('info') + '</summary><div class="help-pop"><strong>구글 캘린더 삽입 주소 얻는 법 (PC)</strong><ol>' +
    '<li>calendar.google.com 접속 → 오른쪽 위 ⚙ <b>설정</b></li>' +
    '<li>왼쪽 <b>내 캘린더의 설정</b>에서 보여 줄 캘린더 선택</li>' +
    '<li><b>캘린더 통합</b> → <b>삽입 코드</b>의 &lt;iframe …&gt; 전체를 복사</li>' +
    '<li>이 카드의 입력칸에 붙여 넣고 <b>연결</b></li></ol>' +
    '<p style="margin-top:8px">· 캘린더 ID(…@group.calendar.google.com)나 <b>공개 주소(iCal)</b>를 넣어도 돼요.<br>· <b>공개로 설정한 캘린더</b>는 누구에게나 보여요. 공개하지 않은 캘린더는 그 구글 계정으로 로그인한 브라우저에서만 보일 수 있어요.<br>· <b>비밀 주소(iCal)</b>는 비밀번호와 같아요. 다른 사람에게 보여 주지 마세요.</p></div></details>';

  Dashboard.registerModule({
    id: 'calendar',
    title: '구글 캘린더',
    icon: 'calendar',
    size: 'half',
    description: '구글 캘린더 삽입 주소를 붙여 넣으면 일정이 떠요(로그인 연동 없음). 오늘 일정 목록도 함께.',
    settings: [
      { key: 'embed', label: '구글 캘린더 삽입 주소', type: 'text', placeholder: 'https://calendar.google.com/calendar/embed?src=…', help: '삽입 코드(<iframe>) 전체, embed 주소, 캘린더 ID, 공개 iCal 주소 중 하나를 넣으세요.' }
    ],
    defaults: function () {
      return { ics: [], events: [
        { id: 1, time: '10:00', title: '팀 주간 회의 (예시)' },
        { id: 2, time: '13:30', title: '거래처 미팅 (예시)' },
        { id: 3, time: '19:00', title: '운동 30분 (예시)' }
      ] };
    },
    metric: function (ctx) {
      var ev = ctx.data.events || [], now = new Date(), cur = ('0' + now.getHours()).slice(-2) + ':' + ('0' + now.getMinutes()).slice(-2);
      var next = ev.slice().sort(function (a, b) { return a.time < b.time ? -1 : 1; }).find(function (e) { return e.time >= cur; });
      return { label: '오늘 일정', value: ev.length, unit: '개', note: next ? '다음 ' + next.time + ' ' + next.title : '남은 일정 없음' };
    },
    render: function (el, ctx) {
      var h = ctx.h, d = ctx.data, src = toEmbed(ctx.settings.embed);
      var events = d.events.slice().sort(function (a, b) { return a.time < b.time ? -1 : a.time > b.time ? 1 : 0; });
      el.innerHTML =
        (src ? '<iframe class="cal-frame" src="' + h(src) + '" title="구글 캘린더" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe><div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px"><span class="small muted">구글 캘린더 삽입 화면</span><span>' + HELP + '</span></div>'
          : '<form class="stack" data-connect style="padding:12px;border:1px dashed var(--line);border-radius:10px;background:#FAFCFF"><div style="display:flex;justify-content:space-between;align-items:center"><strong class="small">구글 캘린더 연결</strong>' + HELP + '</div><div class="field"><input type="text" name="embed" placeholder="삽입 코드나 캘린더 주소를 붙여 넣기" aria-label="구글 캘린더 삽입 주소"><button class="btn primary small">연결</button></div><p class="small muted">로그인 연동 없이, 캘린더의 \'삽입 코드\'만 있으면 돼요. ⓘ를 눌러 방법을 보세요.</p></form>') +
        '<h3 style="font-size:14px;margin:14px 0 4px;display:flex;justify-content:space-between">오늘 일정 <span class="chip gray">직접 적는 목록</span></h3>' +
        (events.length ? '<ul class="list">' + events.map(function (e) { return '<li><span class="routine-time" style="width:48px">' + h(e.time) + '</span><span class="grow">' + h(e.title) + '</span><button class="icon-btn" data-del="' + e.id + '" aria-label="일정 삭제">' + ctx.icon('trash') + '</button></li>'; }).join('') + '</ul>' : '<p class="empty">오늘 일정이 없어요.</p>') +
        '<form class="field" data-add style="margin-top:8px"><input type="time" name="time" value="09:00" style="max-width:120px" aria-label="시간"><input type="text" name="title" maxlength="80" placeholder="일정 추가" aria-label="일정 이름"><button class="btn small">추가</button></form>';
      var c = el.querySelector('[data-connect]');
      if (c) c.addEventListener('submit', function (e) {
        e.preventDefault(); e.stopPropagation(); var v = e.target.embed.value.trim();
        if (!toEmbed(v)) { ctx.toast('구글 캘린더 주소가 아니에요. ⓘ 안내를 확인해 주세요'); return; }
        var s = ctx.settings; s.embed = v; ctx.saveSettings(s); ctx.toast('캘린더를 연결했어요');
      });
      el.querySelector('[data-add]').addEventListener('submit', function (e) {
        e.preventDefault(); e.stopPropagation(); var t = e.target.elements.namedItem('title').value.trim(); if (!t) return;
        d.events.push({ id: Date.now(), time: e.target.time.value || '09:00', title: t }); ctx.save(d);
      });
      el.addEventListener('click', function (e) { var b = e.target.closest('[data-del]'); if (!b) return; d.events = d.events.filter(function (x) { return String(x.id) !== b.dataset.del; }); ctx.save(d); });

      // ---- ICS 파일 가져오기 (구글 캘린더 → 설정 → 가져오기·내보내기 → 내보내기 로 받은 .ics) ----
      var up = (d.ics || []).filter(function (e) { return e.date >= ctx.today(); }).sort(function (a, b) { return (a.date + a.time) < (b.date + b.time) ? -1 : 1; }).slice(0, 8);
      var box = document.createElement('div');
      box.innerHTML = '<h3 style="font-size:14px;margin:14px 0 4px;display:flex;justify-content:space-between;align-items:center">다가오는 일정 <span class="chip gray">ICS 파일</span></h3>' +
        (up.length ? '<ul class="list">' + up.map(function (e) { return '<li><span class="small muted" style="width:44px">' + h(e.date.slice(5).replace('-', '/')) + '</span><span class="routine-time" style="width:44px">' + h(e.time || '종일') + '</span><span class="grow small">' + h(e.title) + '</span></li>'; }).join('') + '</ul>' : '<p class="small muted">구글 캘린더에서 내려받은 .ics 파일을 가져오면 여기에 다가오는 일정이 떠요. (반복 일정은 첫 일정만 읽어요)</p>') +
        '<label class="btn small" style="margin-top:6px">' + ctx.icon('upload') + 'ICS 파일 가져오기<input type="file" accept=".ics,text/calendar" hidden></label>' + (d.ics && d.ics.length ? ' <button class="btn small ghost" data-clear-ics>지우기</button>' : '');
      el.appendChild(box);
      box.querySelector('input[type=file]').addEventListener('change', function (e) {
        var f = e.target.files[0]; if (!f) return; var r = new FileReader();
        r.onload = function () { var ev = parseIcs(String(r.result)); if (!ev.length) { ctx.toast('일정을 찾지 못했어요. .ics 파일이 맞나요?'); return; } d.ics = ev.slice(0, 300); ctx.save(d); ctx.toast(ev.length + '개 일정을 가져왔어요'); };
        r.readAsText(f);
      });
      var clr = box.querySelector('[data-clear-ics]'); if (clr) clr.addEventListener('click', function () { d.ics = []; ctx.save(d); });
    }
  });
})();
