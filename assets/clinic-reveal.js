const motion = matchMedia('(prefers-reduced-motion: reduce)');

if (!motion.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (!motion.matches) entry.target.classList.add('entered');
    }
  }, { threshold: 0.1 });

  for (const element of document.querySelectorAll('[data-reveal]')) {
    const bounds = element.getBoundingClientRect();
    if (bounds.top >= innerHeight) observer.observe(element);
    else if (bounds.bottom > 0) element.classList.add('entered');
  }
}
