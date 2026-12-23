'use client';

import { useEffect, useRef } from 'react';
import type { DependencyList, RefObject } from 'react';

// Figures that follow the scroll position. A track turns the place of an element in the window into a progress
// from 0 to 1 and draws the figure there. There is one listener for the page; it sleeps once every track has arrived.
// The HTML always holds the finished figure, so nothing is missing without JavaScript or with reduced motion.
type Track = { read: () => number; draw: (p: number) => void; value: number; goal: number; keep: boolean };

const tracks = new Set<Track>();
let frame = 0;
let before = 0;

export const clamp = (v: number) => Math.min(1, Math.max(0, v));
export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function tick(now: number) {
  const step = reducedMotion() ? 1 : 1 - Math.exp(-Math.max(0, now - before) / 110);
  before = now;
  frame = 0;
  // Read every position first and draw afterwards, so the browser lays the page out once.
  for (const t of tracks) t.goal = t.keep ? Math.max(t.goal, clamp(t.read())) : clamp(t.read());
  let moving = false;
  for (const t of tracks) {
    if (t.value === t.goal) continue;
    const gap = t.goal - t.value;
    t.value = step === 1 || Math.abs(gap) < 0.002 ? t.goal : t.value + gap * step;
    if (t.value !== t.goal) moving = true;
    t.draw(t.value);
  }
  if (moving) frame = requestAnimationFrame(tick);
}

function wake() {
  if (frame) return;
  before = performance.now();
  frame = requestAnimationFrame(tick);
}

function finish() {
  for (const t of tracks) if (t.keep) t.draw((t.value = t.goal = 1));
}

function add(track: Track) {
  if (!tracks.size) {
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', wake);
    window.addEventListener('beforeprint', finish);
  }
  tracks.add(track);
  return () => {
    tracks.delete(track);
    if (tracks.size) return;
    window.removeEventListener('scroll', wake);
    window.removeEventListener('resize', wake);
    window.removeEventListener('beforeprint', finish);
  };
}

/** Progress of a box whose top edge travels from one height in the window to another. */
export const travel = (top: number, from: number, to: number) => (from - top) / (from - to);

type Options = {
  /** Never run backwards: data that has been drawn stays drawn. */
  keep?: boolean;
  /** Follow the scroll position even with reduced motion, for things that only report where you are. */
  always?: boolean;
  /** Draw again when one of these changes. */
  deps?: DependencyList;
};

export function useScrollTrack<T extends Element>(ref: RefObject<T | null>, at: (box: DOMRect, height: number) => number, draw: (p: number) => void, { keep = true, always = false, deps = [] }: Options = {}) {
  const latest = useRef({ at, draw });
  const track = useRef<Track | null>(null);

  useEffect(() => {
    latest.current = { at, draw };
    if (track.current) draw(track.current.value);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    if (reducedMotion() && !always) return;
    const read = () => (ref.current ? latest.current.at(ref.current.getBoundingClientRect(), window.innerHeight) : 1);
    const start = clamp(read());
    const own: Track = { read, draw: (p) => latest.current.draw(p), value: start, goal: start, keep };
    track.current = own;
    own.draw(start);
    return add(own);
  }, [ref, keep, always]);
}
