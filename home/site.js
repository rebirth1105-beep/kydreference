{
  // 모바일 메뉴
  const btn = document.querySelector('.menu-btn');
  const nav = document.querySelector('.nav');
  if (btn && nav) {
    const set = open => { nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); btn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기'); };
    btn.addEventListener('click', () => set(!nav.classList.contains('open')));
    nav.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  }

  // 요청 유형 미리 선택 (report.html?type=partner)
  const type = new URLSearchParams(location.search).get('type');
  const sel = document.getElementById('t-type');
  if (type && sel) sel.value = type;

  // 다음 기자단 설명회: 매월 마지막 토요일 오후 1시
  const nextEl = document.querySelector('[data-next]');
  if (nextEl) {
    const last = (y, mo) => { const d = new Date(y, mo + 1, 0, 13); d.setDate(d.getDate() - (d.getDay() + 1) % 7); if (d.getMonth() === 11 && d.getDate() === 25) d.setDate(18); return d; }; // 성탄절이면 한 주 앞당김
    const now = new Date();
    let d = last(now.getFullYear(), now.getMonth());
    if (d <= now) d = last(now.getFullYear(), now.getMonth() + 1);
    const day = (d.getMonth() + 1) + '월 ' + d.getDate() + '일(토)';
    nextEl.textContent = '다음 설명회 ' + day;
    nextEl.hidden = false;
    const w = document.querySelector('[data-way]');
    w.value = '설명회 참석 ' + day;
    w.textContent = '설명회 참석 (' + day + ' 오후 1시)';
  }

  // 폼 전송: 취재 요청·설명회 신청 → 구글시트 + 메일 (src/apps-script.gs). 주소가 없으면 접수된 척하지 않고 안내만 표시
  const ENDPOINT = 'https://script.google.com/macros/s/AKfycbyXZlx5ioyG1XFxKnGWi0NUJnZjPwlM0VgKLadmF8Bfex803l2cFDv468IEMkazOE1h/exec';
  for (const f of document.querySelectorAll('form.form')) {
    const done = f.querySelector('.done');
    const okText = done.innerHTML;
    const say = html => { done.innerHTML = html; done.classList.add('show'); };
    const mail = '<a href="mailto:media@koreayouthdaily.com">media@koreayouthdaily.com</a>';
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const b = f.querySelector('button[type=submit]');
      const url = ENDPOINT;
      if (!url) return say('<b>아직 접수 준비 중입니다.</b><br>' + mail + '로 보내주세요.');
      const label = b.textContent;
      b.disabled = true; b.textContent = '보내는 중';
      try {
        const data = { ...Object.fromEntries(new FormData(f)), kind: f.dataset.kind, agree: f.querySelector('.check input').checked };
        const res = await fetch(url, { method: 'POST', body: JSON.stringify(data) });
        if (!(await res.json()).ok) throw new Error('rejected');
        b.textContent = '접수 완료';
        say(okText);
      } catch {
        b.disabled = false; b.textContent = label;
        say('<b>전송하지 못했습니다.</b><br>잠시 후 다시 시도하거나 ' + mail + '로 보내주세요.');
      }
    });
  }
}
