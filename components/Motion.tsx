'use client';

import { useEffect } from 'react';

export default function Motion() {
  useEffect(() => {
    let ctx: { revert: () => void } | undefined;
    let dead = false;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);
      if (dead) return;
      gsap.registerPlugin(ScrollTrigger);
      gsap.defaults({ ease: 'power2.out' });
      (window as unknown as { __motionReady?: boolean }).__motionReady = true;
      document.documentElement.classList.add('motion');

      ctx = gsap.context(() => {
        if (!reduced) {
          const tl = gsap.timeline({ delay: 0.05 });
          tl.to('.m-hero > *', { opacity: 1, y: 0, duration: 0.85, stagger: 0.08 });
          tl.to('.m-demo', { opacity: 1, y: 0, duration: 0.9 }, '-=0.5');
        } else {
          gsap.set('.m-hero > *, .m-demo', { opacity: 1, y: 0 });
        }

        const reveal = (el: Element) => {
          gsap.to(el, { opacity: 1, y: 0, duration: 0.9, ease: 'power2.out' });
        };
        const items = gsap.utils.toArray<HTMLElement>('[data-reveal]');
        if (reduced) {
          gsap.set(items, { opacity: 1, y: 0 });
        } else if ('IntersectionObserver' in window) {
          const io = new IntersectionObserver((entries) => {
            entries.forEach((en) => {
              if (en.isIntersecting) { reveal(en.target); io.unobserve(en.target); }
            });
          }, { rootMargin: '0px 0px -10% 0px' });
          items.forEach((el) => io.observe(el));
          window.setTimeout(() => items.forEach((el) => {
            if (Number(getComputedStyle(el).opacity) < 0.9) reveal(el);
          }), 2600);
        } else {
          gsap.set(items, { opacity: 1, y: 0 });
        }

        const bar = document.querySelector<HTMLElement>('.sys-bar span');
        if (bar && !reduced) {
          gsap.fromTo(bar, { scaleY: 0 }, {
            scaleY: 1, ease: 'none',
            scrollTrigger: { trigger: '.sys-list', start: 'top 72%', end: 'bottom 62%', scrub: 0.5 },
          });
        }

        const photo = document.querySelector<HTMLElement>('.dev-photo img');
        if (photo && !reduced) {
          gsap.fromTo(photo, { yPercent: -3 }, {
            yPercent: 3, ease: 'none',
            scrollTrigger: { trigger: '.dev-photo', start: 'top bottom', end: 'bottom top', scrub: 0.6 },
          });
        }

        document.querySelectorAll<HTMLElement>('.step').forEach((step, i) => {
          gsap.to(step, {
            '--line': 1, duration: 0,
            scrollTrigger: {
              trigger: step, start: 'top 85%', once: true,
              onEnter: () => step.classList.add('in'),
            },
            delay: i * 0.02,
          });
        });
      });
    })();

    return () => {
      dead = true;
      ctx?.revert();
    };
  }, []);

  return null;
}
