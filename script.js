const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

if (location.pathname.endsWith('/') || location.pathname.endsWith('/index.html')) {
  document.title = 'Nook';
}

document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

const glow = document.querySelector('.cursor-glow');
window.addEventListener('pointermove', (event) => {
  if (glow) {
    glow.style.left = `${event.clientX}px`;
    glow.style.top = `${event.clientY}px`;
  }
}, { passive: true });

document.querySelector('.menu-toggle')?.addEventListener('click', () => {
  document.querySelector('.main-nav')?.classList.toggle('mobile-open');
});

document.querySelectorAll('a[href="#login"]').forEach((link) => {
  link.setAttribute('href', 'login.html');
});

document.querySelectorAll('a[href="#signup"]').forEach((link) => {
  link.setAttribute('href', 'register.html');
});

document.querySelectorAll('a[href="#get-started"]').forEach((link) => {
  link.setAttribute('href', 'register.html');
});
