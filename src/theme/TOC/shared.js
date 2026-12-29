import React, { useEffect, useRef } from 'react';

export function OnThisPageIcon({ className = 'mintlify-toc__icon' }) {
  return (
    <svg
      className={className}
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

export function ListNavigationIcon({
  className = 'mintlify-mobile-toc__fab-icon',
}) {
  return (
    <svg
      className={className}
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="2.75" cy="4" r="0.9" fill="currentColor" />
      <circle cx="2.75" cy="8" r="0.9" fill="currentColor" />
      <circle cx="2.75" cy="12" r="0.9" fill="currentColor" />
      <path
        d="M5.5 4h8M5.5 8h6.5M5.5 12h4.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Extract clean visible text from a TOC link, stripping hidden KaTeX MathML
 * nodes so math headings do not duplicate their text.
 */
export function extractActiveHeadingLabel(link) {
  if (!link) return '';
  if (!link.querySelector('.katex-mathml')) {
    return (link.textContent || '').replace(/\s+/g, ' ').trim();
  }
  const clone = link.cloneNode(true);
  clone.querySelectorAll('.katex-mathml').forEach((node) => node.remove());
  return (clone.textContent || '').replace(/\s+/g, ' ').trim();
}

/**
 * Scroll only the TOC container so the active link stays comfortably in view
 * without interfering with document scrolling.
 */
export function scrollActiveItemIntoView(scrollContainer, behaviorOverride) {
  if (!scrollContainer) return null;

  const activeLink = scrollContainer.querySelector(
    '.table-of-contents__link--active',
  );
  if (!activeLink) return null;

  if (scrollContainer.scrollHeight <= scrollContainer.clientHeight) {
    return activeLink;
  }

  const containerRect = scrollContainer.getBoundingClientRect();
  const linkRect = activeLink.getBoundingClientRect();
  if (!containerRect.height || !linkRect.height) {
    return activeLink;
  }

  const padding = 28;
  const behavior =
    behaviorOverride ??
    (window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'auto'
      : 'smooth');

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

  return activeLink;
}

/**
 * Observe Docusaurus's built-in `.table-of-contents__link--active` updates and
 * keep the active TOC link visible inside its independent scroll container.
 */
export function useSyncActiveTOCItem(
  containerRef,
  tocDep,
  enabled = true,
  scrollChildSelector,
  options = {},
) {
  const { scrollIntoView = true, onActiveChange } = options;
  const lastActiveRef = useRef(undefined);
  const scrollIntoViewRef = useRef(scrollIntoView);
  const onActiveChangeRef = useRef(onActiveChange);
  scrollIntoViewRef.current = scrollIntoView;
  onActiveChangeRef.current = onActiveChange;

  useEffect(() => {
    if (!enabled) return undefined;

    const root = containerRef.current;
    if (!root) return undefined;

    const scrollContainer = scrollChildSelector
      ? root.querySelector(scrollChildSelector)
      : root;
    if (!scrollContainer) return undefined;

    lastActiveRef.current = undefined;

    const syncIfChanged = () => {
      const activeLink =
        scrollContainer.querySelector('.table-of-contents__link--active') ||
        null;
      if (activeLink === lastActiveRef.current) {
        return;
      }
      lastActiveRef.current = activeLink;
      if (onActiveChangeRef.current) {
        onActiveChangeRef.current(extractActiveHeadingLabel(activeLink));
      }
      if (scrollIntoViewRef.current && activeLink) {
        scrollActiveItemIntoView(scrollContainer);
      }
    };

    syncIfChanged();

    const observer = new MutationObserver(syncIfChanged);
    observer.observe(scrollContainer, {
      attributes: true,
      attributeFilter: ['class'],
      childList: true,
      subtree: true,
    });

    return () => observer.disconnect();
  }, [containerRef, tocDep, enabled, scrollChildSelector]);
}
