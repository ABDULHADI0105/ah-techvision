import { useEffect } from 'react';

export function ScrollExperience() {
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let observer;
    if (!reduceMotion && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -45px 0px' });
      const revealItems = document.querySelectorAll(
        'main > .section > .container > *, .services-grid > *, .projects-grid > *, .process-track > *, .pricing-grid > *, .why-item, .faq-item, .hero-copy, .hero-visual'
      );
      revealItems.forEach((element, index) => {
        element.classList.add('scroll-reveal');
        if (element.matches('.services-grid > *, .projects-grid > *, .process-track > *, .pricing-grid > *, .why-item, .faq-item')) {
          element.style.setProperty('--reveal-delay', `${(index % 5) * 75}ms`);
        }
        observer.observe(element);
      });
    }

    let frame = 0;
    const updateProgress = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
        document.documentElement.style.setProperty('--scroll-progress', `${Math.min(1, Math.max(0, progress)) * 100}%`);
      });
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    updateProgress();
    return () => {
      observer?.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, []);

  return <div className="scroll-progress" aria-hidden="true"/>;
}
