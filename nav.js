const nav = document.querySelector('.site-nav');

if (nav) {
  const toggle = nav.querySelector('.nav-toggle');

  // hamburger button: opens and closes the menu on phones
  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', isOpen);
  });

  // "About ACF": tap to open or close the list on phones
  nav.querySelectorAll('.nav-trigger').forEach((button) => {
    button.addEventListener('click', () => {
      button.parentElement.classList.toggle('open');
    });
  });

    const updateScrolled = () => {
        nav.classList.toggle('scrolled', window.scrollY > 10);
    };
    updateScrolled();
    window.addEventListener('scroll', updateScrolled, { passive: true });
}