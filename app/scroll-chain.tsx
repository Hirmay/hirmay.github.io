'use client';

import { useEffect, useRef, useState } from 'react';
import { useScrollTrack } from './scroll';

// The page as a small matrix product state on the lower edge of the header: one tensor per section, all with an odd
// label, and the bond to the right of each carries q_R = q_L ⊕ 1. White is even and gold is odd, as in the figures.
const EVEN = '#f7f5ee';
const ODD = '#dfb650';

export function ScrollChain() {
  const ref = useRef<HTMLDivElement>(null);
  const [marks, setMarks] = useState<number[]>([]);
  const sections = useRef<HTMLElement[]>([]);

  useEffect(() => {
    sections.current = [...document.querySelectorAll<HTMLElement>('main > section')].slice(1);
    const measure = () => {
      const room = document.documentElement.scrollHeight - window.innerHeight;
      // A section counts as reached when its top is 40 % down the window.
      setMarks(sections.current.map((s) => Math.min(0.985, Math.max(0.015, (s.getBoundingClientRect().top + window.scrollY - 0.4 * window.innerHeight) / room))));
    };
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    return () => observer.disconnect();
  }, []);

  useScrollTrack(ref, () => window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight), (p) => {
    const box = ref.current;
    if (!box) return;
    box.style.setProperty('--read', `${(100 * (1 - p)).toFixed(2)}%`);
    [...box.querySelectorAll('b')].forEach((node, k) => node.classList.toggle('on', p >= marks[k]));
    const header = box.closest('header');
    const title = document.querySelector('main h1');
    header?.classList.toggle('past-title', !!title && title.getBoundingClientRect().bottom < 40);
    // The menu shows the section being read; a section without an entry belongs to the one before it.
    const reached = sections.current.slice(0, marks.filter((m) => p >= m).length).map((s) => s.id);
    const links = [...(header?.querySelectorAll<HTMLAnchorElement>('nav a[href^="#"]') ?? [])];
    const current = links.findLast((a) => reached.includes(a.hash.slice(1)));
    links.forEach((a) => (a === current ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')));
  }, { keep: false, always: true, deps: [marks] });

  const stops = [0, ...marks, 1];
  const bonds = stops.slice(1).map((end, k) => `${k % 2 ? ODD : EVEN} ${(100 * stops[k]).toFixed(2)}% ${(100 * end).toFixed(2)}%`).join(', ');
  return (
    <div ref={ref} className="scroll-chain" aria-hidden="true">
      <i style={{ background: `linear-gradient(90deg, ${bonds})` }} />
      {marks.map((m, k) => <b key={k} style={{ left: `${(100 * m).toFixed(2)}%` }} />)}
    </div>
  );
}
