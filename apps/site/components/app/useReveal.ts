'use client';

import { useEffect } from 'react';

/**
 * Sections rise gently into place as they scroll into view, on almost every page.
 *
 * Progressive: the server HTML is fully visible, and only this script hides an element
 * (attribute `data-rvs`) just before observing it, so a page without JavaScript, a crawler or a screenshot shows
 * everything. People who ask their system for less motion get no animation at all.
 *
 * What rises: every `.ap-section`, every element marked `data-rv` or `.v3-rv`, and the children of
 * `.v3-stagger` one after the other. Content that arrives later (a list read from the API) is
 * picked up by the MutationObserver.
 */
const SELECTOR = 'main .ap-section, main [data-rv], main .v3-rv, main .v3-stagger > *, main .ap-page > .ap-stack > *, main .ap-cardgrid > *, main .ap-grid > *, main .ap-page > section, main .ap-info > section';

let firstDone = false;

export function useReveal(key: string) {
  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          el.setAttribute('data-rvs', 'in');
          io.unobserve(el);
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    );
    const seen = new WeakSet<Element>();
    const scan = () => {
      document.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        const parent = el.parentElement;
        if (parent?.classList.contains('v3-stagger') || parent?.classList.contains('ap-cardgrid') || parent?.classList.contains('ap-stack') || parent?.classList.contains('ap-grid')) {
          const i = Array.prototype.indexOf.call(parent.children, el) as number;
          el.setAttribute('data-rvd', String(Math.min(i, 8)));
        }
        // Attributes, not classes or styles: React never compares an attribute it did not render,
        // so this cannot clash with hydration or be wiped by a re-render.
        if (!el.hasAttribute('data-rvs')) el.setAttribute('data-rvs', '');
        io.observe(el);
      });
    };
    const mo = new MutationObserver(() => scan());
    const start = () => {
      scan();
      const main = document.querySelector('main');
      if (main) mo.observe(main, { childList: true, subtree: true });
    };
    // The first page is hydrated by React after it loads: touching its elements before that makes
    // React see attributes it did not render. Later pages are rendered by the client, so they can
    // be scanned at once.
    let timer: ReturnType<typeof setTimeout> | undefined;
    const afterLoad = () => {
      timer = setTimeout(start, firstDone ? 0 : 300);
      firstDone = true;
    };
    if (document.readyState === 'complete') afterLoad();
    else window.addEventListener('load', afterLoad, { once: true });
    return () => {
      window.removeEventListener('load', afterLoad);
      if (timer) clearTimeout(timer);
      io.disconnect();
      mo.disconnect();
    };
  }, [key]);
}
