(function () {
  var siteHeader = document.querySelector('header');
  if (!siteHeader) return;
  var mobileHeader = window.matchMedia('(max-width: 980px)');
  var anchorY = window.scrollY || 0;
  var scrollTicking = false;
  var scrollDelta = 10;

  function syncHeader() {
    scrollTicking = false;
    var y = window.scrollY || 0;
    if (y < 0) y = 0;
    if (!mobileHeader.matches) {
      siteHeader.classList.remove('header-hidden');
      anchorY = y;
      return;
    }
    if (y <= 48) {
      siteHeader.classList.remove('header-hidden');
      anchorY = y;
      return;
    }
    var delta = y - anchorY;
    if (delta > scrollDelta) {
      siteHeader.classList.add('header-hidden');
      anchorY = y;
    } else if (delta < -scrollDelta) {
      siteHeader.classList.remove('header-hidden');
      anchorY = y;
    }
  }

  window.addEventListener('scroll', function () {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(syncHeader);
    }
  }, { passive: true });

  function showHeaderOnDesktop() {
    if (!mobileHeader.matches) siteHeader.classList.remove('header-hidden');
  }
  if (mobileHeader.addEventListener) {
    mobileHeader.addEventListener('change', showHeaderOnDesktop);
  }
  window.addEventListener('resize', showHeaderOnDesktop);
})();
