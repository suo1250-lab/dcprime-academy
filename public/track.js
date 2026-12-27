/* 문의 버튼 누른 횟수를 GA4 이벤트로 남긴다 (이름·전화번호 등 개인정보는 보내지 않음)
   call_click          전화 버튼 (branch: 능곡관 / 장곡관 / 기타)
   kakao_click         카카오톡 버튼
   winter_apply_click  겨울특강 '특강 신청하기' (구글 설문으로 가는 버튼)
   generate_lead       상담 신청 완료 (InquiryForm.astro에서 직접 보냄)
   Layout을 쓰는 페이지는 Gtm.astro가, public/ 단독 페이지는 <script src="/track.js">가 불러온다. */
(function () {
  if (window.__dcTrack) return;
  window.__dcTrack = true;
  function send(name, params) {
    try { if (typeof window.gtag === 'function') window.gtag('event', name, params); } catch (e) {}
  }
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    var page = location.pathname;
    if (/^tel:/i.test(href)) {
      var d = href.replace(/\D/g, '');
      var branch = d.indexOf('0313130979') > -1 ? '능곡관' : d.indexOf('03180424950') > -1 ? '장곡관' : '기타';
      send('call_click', { branch: branch, page_path: page });
    } else if (/(open|pf)\.kakao\.com/i.test(href)) {
      send('kakao_click', { page_path: page });
    } else if (/docs\.google\.com\/forms/i.test(href) && page.indexOf('/winter') === 0) {
      send('winter_apply_click', { page_path: page });
    }
  }, true);
})();
