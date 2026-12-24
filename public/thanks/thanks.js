/* 2026 한 해 감사 영상 (메인 첫 화면)
   <dc-thanks until="2027-01-05" href="/inquiry/" auto="5"></dc-thanks>
   until : 이 날짜(한국 시간)까지 보이고, 다음 날부터 저절로 사라집니다.
   href  : 영상이 끝난 뒤 버튼이 가는 주소
   auto  : 0 = 버튼을 눌러야 이동, 5 = 끝나고 5초 뒤 저절로 이동(취소 가능)
   base  : 영상 폴더 주소(기본 /thanks/)  */
if (!customElements.get('dc-thanks')) {
  const PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 3l16 9-16 9z"/></svg>';
  const STOP = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 3h5v18H5zM14 3h5v18h-5z"/></svg>';
  const NAME = { jg: '장곡관', ng: '능곡관' };
  customElements.define('dc-thanks', class extends HTMLElement {
    connectedCallback() {
      const until = this.getAttribute('until');
      if (until && Date.now() > Date.parse(until + 'T23:59:59+09:00')) { this.hidden = true; return; }
      this.base = this.getAttribute('base') || '/thanks/';
      const href = this.getAttribute('href') || '/inquiry/';
      this.auto = Number(this.getAttribute('auto')) || 0;
      this.mq = matchMedia('(max-width: 767px)');
      /* 두 관을 번갈아 먼저 보여 줍니다 */
      let last = null;
      try { last = localStorage.getItem('dct-last'); } catch {}
      this.who = last ? (last === 'jg' ? 'ng' : 'jg') : (Math.random() < .5 ? 'jg' : 'ng');
      try { localStorage.setItem('dct-last', this.who); } catch {}
      this.innerHTML = `
        <div class="dct-stage">
          <canvas width="64" height="36" aria-hidden="true"></canvas>
          <video muted playsinline preload="auto" aria-label="2026 한 해 감사 영상"></video>
          <button type="button" class="dct-big" aria-label="영상 재생" hidden>${PLAY}</button>
          <div class="dct-end" hidden>
            <a class="dct-go" href="${href}" data-astro-reload>상담 신청하기</a>
            <button type="button" class="dct-re" hidden>머무르기</button>
          </div>
        </div>
        <div class="dct-line"><i></i></div>
        <div class="dct-bar">
          <div role="group" aria-label="관 고르기">${Object.keys(NAME).map(k => `<button type="button" class="dct-tab" data-k="${k}">${NAME[k]}</button>`).join('')}</div>
          <div><button type="button" class="dct-play"></button><button type="button" class="dct-snd"></button></div>
        </div>`;
      const q = s => this.querySelector(s);
      const v = this.v = q('video');
      this.big = q('.dct-big'); this.end = q('.dct-end'); this.go = q('.dct-go'); this.re = q('.dct-re');
      this.playBtn = q('.dct-play'); this.snd = q('.dct-snd'); this.line = q('.dct-line i');
      v.muted = true;
      v.addEventListener('timeupdate', () => { this.line.style.transform = `scaleX(${v.duration ? v.currentTime / v.duration : 0})`; });
      /* PC 양옆 빈 곳은 지금 장면을 흐리게 깔아 채웁니다 */
      const cx = q('canvas').getContext('2d');
      const glow = () => { if (!this.mq.matches && v.readyState > 1) cx.drawImage(v, 0, 0, 64, 36); };
      ['timeupdate', 'loadeddata', 'seeked', 'ended'].forEach(e => v.addEventListener(e, glow));
      v.addEventListener('ended', () => this.finish());
      ['play', 'pause', 'ended', 'volumechange'].forEach(e => v.addEventListener(e, () => this.paint()));
      this.big.onclick = () => { v.muted = false; this.play(); };
      this.re.onclick = () => this.cancel();
      this.playBtn.onclick = () => { if (v.paused) this.play(); else { this.held = true; v.pause(); } };
      this.snd.onclick = () => {
        if (!v.muted) { v.muted = true; return; }
        v.muted = false; v.currentTime = 0; this.play();   /* 목소리를 처음부터 듣게 */
      };
      this.querySelectorAll('.dct-tab').forEach(b => { b.onclick = () => { if (b.dataset.k !== this.who) { this.who = b.dataset.k; this.load(0); this.play(); } }; });
      this.onmq = () => { const done = v.ended, t = v.currentTime, run = !v.paused; this.load(t); if (run) this.play(); else if (done) this.showEnd(); };
      this.mq.addEventListener('change', this.onmq);
      /* 화면 밖으로 내려가면 멈추고, 돌아오면 이어서 */
      this.io = new IntersectionObserver(([e]) => {
        this.seen = e.isIntersecting;
        if (!e.isIntersecting && !v.paused) { this.away = true; v.pause(); }
        else if (e.isIntersecting && this.away && !this.held) { this.away = false; this.play(); }
        if (!e.isIntersecting) this.cancel();
      }, { threshold: .15 });
      this.io.observe(q('.dct-stage'));
      this.load(0);
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) this.wait(); else this.play();
    }
    disconnectedCallback() { this.io?.disconnect(); this.mq?.removeEventListener('change', this.onmq); this.cancel(); this.v?.pause(); }
    file() { return this.base + this.who + (this.mq.matches ? '_v' : '_h'); }
    load(t) {
      const v = this.v; this.hideEnd(); this.big.hidden = true;
      v.poster = this.file() + '_start.jpg'; v.src = this.file() + '.mp4';
      if (t) v.addEventListener('loadedmetadata', () => { v.currentTime = t; }, { once: true });
      this.paint();
    }
    play() {
      this.held = this.away = false; this.hideEnd(); this.big.hidden = true;
      this.v.play().catch(e => { if (e.name === 'NotAllowedError') this.wait(); });
    }
    wait() { this.v.poster = this.file() + '_end.jpg'; this.big.hidden = false; }   /* 자동재생이 막힌 기기 */
    finish() { this.showEnd(); if (this.auto && this.seen) this.count(this.auto); }
    showEnd() { this.end.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => this.end.classList.add('on'))); }
    hideEnd() { this.cancel(); this.end.hidden = true; this.end.classList.remove('on'); }
    count(n) {
      this.go.textContent = `상담 신청하기 (${n})`;
      this.re.hidden = false;
      this.tm = setInterval(() => { if (--n <= 0) { this.cancel(); this.go.click(); } else this.go.textContent = `상담 신청하기 (${n})`; }, 1000);
    }
    cancel() {
      clearInterval(this.tm); if (!this.go) return;
      this.re.hidden = true; this.go.textContent = '상담 신청하기';
    }
    paint() {
      const v = this.v;
      this.playBtn.innerHTML = v.ended ? '다시 보기' : v.paused ? PLAY : STOP;
      this.playBtn.setAttribute('aria-label', v.ended ? '다시 보기' : v.paused ? '재생' : '멈춤');
      this.snd.textContent = v.muted ? '소리 켜기' : '소리 끄기';
      this.querySelectorAll('.dct-tab').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === this.who));
    }
  });
}
