'use client';

import { useEffect } from 'react';

/**
 * Gives every [data-scene] element its scroll progress as --p (0 to 1); the CSS
 * does the rest. "stay" scenes run while they are pinned, "pass" scenes from
 * entering the window to leaving it, "leave" scenes while they scroll away.
 * data-steps="0.2 0.4" also sets data-step to the number of marks passed.
 * Nothing runs while the page is still, or when less motion is asked for.
 */
export default function Motion() {
  useEffect(() => {
    if (!('motion' in document.documentElement.dataset)) return;
    const scenes = [...document.querySelectorAll('[data-scene]')].map((el) => ({
      el,
      kind: el.dataset.scene,
      steps: el.dataset.steps?.split(' ').map(Number),
      now: null,
    }));
    let frame = 0;
    let last = 0;

    const target = ({ el, kind }, view) => {
      if (kind === 'leave') return scrollY / view;
      const { top, height } = el.getBoundingClientRect();
      return kind === 'stay' ? -top / (height - view) : (view - top) / (view + height);
    };

    const draw = (time) => {
      const ease = 1 - Math.exp(-Math.min(time - last, 50) / 90);
      last = time;
      let moving = false;
      const goals = scenes.map((s) => Math.min(1, Math.max(0, target(s, innerHeight))));
      scenes.forEach((s, i) => {
        const gap = s.now === null ? 0 : goals[i] - s.now;
        const next = Math.abs(gap) < 0.0005 ? goals[i] : s.now + gap * ease;
        if (next === s.now) return;
        s.now = next;
        s.el.style.setProperty('--p', next.toFixed(4));
        if (s.steps) s.el.dataset.step = s.steps.filter((mark) => next >= mark).length;
        if (next !== goals[i]) moving = true;
      });
      frame = moving ? requestAnimationFrame(draw) : 0;
    };
    const wake = () => {
      if (frame) return;
      last = performance.now() - 16;
      frame = requestAnimationFrame(draw);
    };

    wake();
    addEventListener('scroll', wake, { passive: true });
    addEventListener('resize', wake);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('scroll', wake);
      removeEventListener('resize', wake);
    };
  }, []);
  return null;
}
