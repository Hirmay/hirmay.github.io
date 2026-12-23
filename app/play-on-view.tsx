'use client';

import { useEffect } from 'react';
import { reducedMotion } from './scroll';

// Short drawings that should start when they are seen, not when the page loads. Those still below the window get
// `data-wait`, which holds them at their first frame, until they come up. The words themselves never wait.
const items = '.text-highlight, .paper-list li, .entries li, .timeline > div, .contact-email, .qoc-hero-figure, .qoc-plot, .qoc-dirac-figure';

export function PlayOnView() {
  useEffect(() => {
    if (reducedMotion()) return;
    const show = (element: Element) => element.removeAttribute('data-wait');
    const watch = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        show(target);
        watch.unobserve(target);
      }
    }, { rootMargin: '0px 0px -20% 0px' });
    const waiting = [...document.querySelectorAll(items)].filter((element) => element.getBoundingClientRect().top > 0.8 * window.innerHeight);
    for (const element of waiting) {
      element.setAttribute('data-wait', '');
      watch.observe(element);
    }
    const all = () => waiting.forEach(show);
    // The last lines of the page may never reach that height.
    const atEnd = () => { if (window.scrollY + window.innerHeight > document.documentElement.scrollHeight - 40) all(); };
    window.addEventListener('scroll', atEnd, { passive: true });
    window.addEventListener('beforeprint', all);
    return () => {
      watch.disconnect();
      window.removeEventListener('scroll', atEnd);
      window.removeEventListener('beforeprint', all);
    };
  }, []);
  return null;
}
