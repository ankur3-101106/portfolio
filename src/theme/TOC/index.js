import React, { useEffect, useRef } from 'react';
import clsx from 'clsx';
import OriginalTOC from '@theme-original/TOC';

function OnThisPageIcon() {
  return (
    <svg
      className="mintlify-toc__icon"
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2.5 4h11M2.5 8h8M2.5 12h5.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Wraps Docusaurus's built-in TOC to add a Mintlify-style pinned header and
 * keep the active heading visible within the TOC's independent scroll container.
 */
export default function TOC({ className, ...props }) {
  const wrapperRef = useRef(null);
  const lastActiveRef = useRef(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return undefined;

    const scrollContainer = wrapper.querySelector('.mintlify-toc__scroll');
    if (!scrollContainer) return undefined;

    lastActiveRef.current = null;

    const syncActiveItemIntoView = () => {
      const activeLink = scrollContainer.querySelector(
        '.table-of-contents__link--active',
      );
      if (!activeLink || activeLink === lastActiveRef.current) {
        return;
      }
      lastActiveRef.current = activeLink;

      if (scrollContainer.scrollHeight <= scrollContainer.clientHeight) {
        return;
      }

      const containerRect = scrollContainer.getBoundingClientRect();
      const linkRect = activeLink.getBoundingClientRect();
      const padding = 28;
      const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth';

      // Scroll only the TOC container so page scrolling is never hijacked.
      if (linkRect.top < containerRect.top + padding) {
        const delta = linkRect.top - (containerRect.top + padding);
        scrollContainer.scrollTo({
          top: scrollContainer.scrollTop + delta,
          behavior,
        });
      } else if (linkRect.bottom > containerRect.bottom - padding) {
        const delta = linkRect.bottom - (containerRect.bottom - padding);
        scrollContainer.scrollTo({
          top: scrollContainer.scrollTop + delta,
          behavior,
        });
      }
    };

    syncActiveItemIntoView();

    // Observe active class updates driven by Docusaurus's built-in useTOCHighlight.
    const observer = new MutationObserver(syncActiveItemIntoView);
    observer.observe(scrollContainer, {
      attributes: true,
      attributeFilter: ['class'],
      subtree: true,
    });

    return () => observer.disconnect();
  }, [props.toc]);

  return (
    <aside
      ref={wrapperRef}
      className={clsx('mintlify-toc', className)}
      aria-label="Table of contents"
    >
      <div className="mintlify-toc__header">
        <OnThisPageIcon />
        <span>On this page</span>
      </div>
      <OriginalTOC {...props} className="mintlify-toc__scroll" />
    </aside>
  );
}
