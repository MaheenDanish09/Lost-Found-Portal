import { useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';

export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export { gsap };

// Staggered entrance for every [data-reveal] inside the scope, once per page load
export function useReveal(scope, selector = '[data-reveal]') {
  useLayoutEffect(() => {
    if (reduced() || !scope.current) return;
    const ctx = gsap.context(() => {
      gsap.from(selector, { y: 24, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.09, clearProps: 'transform,opacity' });
    }, scope);
    return () => ctx.revert();
    // eslint-disable-next-line
  }, []);
}

// Row entrance the first time data arrives (not on every live refresh)
export function useRowsIntro(scope, ready, selector = '.row-anim') {
  const done = useRef(false);
  useEffect(() => {
    if (!ready || done.current || reduced() || !scope.current || !scope.current.querySelector(selector)) return;
    done.current = true;
    gsap.context(() => {
      gsap.from(selector, { opacity: 0, x: -16, duration: 0.45, ease: 'power2.out', stagger: 0.05, clearProps: 'transform,opacity' });
    }, scope);
  }, [ready, scope, selector]);
}
