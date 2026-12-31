/* SMart Startups — Shared Site Shell Interactions
 * Mobile menu, scroll reveals, and sticky section jump rail tracking.
 */
(function () {
  window.toggleMobileMenu = function () {
    const menu = document.getElementById('mobileMenu');
    const btn = document.getElementById('mobileMenuBtn');
    const iconOpen = document.getElementById('menuIconOpen');
    const iconClose = document.getElementById('menuIconClose');
    if (!menu || !btn) return;
    const isHidden = menu.classList.toggle('hidden');
    btn.setAttribute('aria-expanded', String(!isHidden));
    if (iconOpen) iconOpen.classList.toggle('hidden', !isHidden);
    if (iconClose) iconClose.classList.toggle('hidden', isHidden);
  };

  window.closeMobileMenu = function () {
    const menu = document.getElementById('mobileMenu');
    const btn = document.getElementById('mobileMenuBtn');
    const iconOpen = document.getElementById('menuIconOpen');
    const iconClose = document.getElementById('menuIconClose');
    if (!menu || !btn) return;
    menu.classList.add('hidden');
    btn.setAttribute('aria-expanded', 'false');
    if (iconOpen) iconOpen.classList.remove('hidden');
    if (iconClose) iconClose.classList.add('hidden');
  };

  // Quiet scroll reveal (graceful if IntersectionObserver unavailable)
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05 }
    );
    revealEls.forEach((el) => revealObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in-view'));
  }

  // Highlight active section in sticky blueprint rail
  const railLinks = Array.from(document.querySelectorAll('.section-rail a[href^="#"]'));
  if (railLinks.length && 'IntersectionObserver' in window) {
    const sectionMap = new Map();
    railLinks.forEach((link) => {
      const id = link.getAttribute('href').slice(1);
      const sec = document.getElementById(id);
      if (sec) sectionMap.set(sec, link);
    });
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            railLinks.forEach((l) => l.classList.remove('active'));
            const active = sectionMap.get(entry.target);
            if (active) active.classList.add('active');
          }
        });
      },
      { rootMargin: '-25% 0px -65% 0px' }
    );
    sectionMap.forEach((_, sec) => spy.observe(sec));
  }
})();
