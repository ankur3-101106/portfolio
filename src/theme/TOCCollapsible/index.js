import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import { useLocation } from '@docusaurus/router';
import { useThemeConfig, useWindowSize } from '@docusaurus/theme-common';
import { translate } from '@docusaurus/Translate';
import TOCItems from '@theme/TOCItems';
import {
  LiquidGlassSurface,
  detectLiquidGlassEngine,
} from '@site/src/components/LiquidGlassNavbar';
import {
  ListNavigationIcon,
  OnThisPageIcon,
  scrollActiveItemIntoView,
  useSyncActiveTOCItem,
} from '@theme/TOC/shared';

// Distinct from desktop's `toc-highlight` so desktop useTOCHighlight never
// matches hidden mobile links, while still reusing `.table-of-contents__link--active`.
const MOBILE_LINK_CLASS_NAME = 'table-of-contents__link toc-highlight-mobile';
const MOBILE_LINK_ACTIVE_CLASS_NAME = 'table-of-contents__link--active';

function CloseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M4 4l8 8M12 4l-8 8"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Mintlify-inspired mobile TOC: replaces Docusaurus's top-of-page collapsible
 * box with a floating bottom-right trigger and accessible bottom-sheet drawer
 * sharing the desktop TOC visual system and built-in scrollspy tracking.
 */
export default function TOCCollapsible({
  toc,
  className,
  minHeadingLevel,
  maxHeadingLevel,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeHeading, setActiveHeading] = useState('');
  const [isChromium, setIsChromium] = useState(false);
  const [fabEl, setFabEl] = useState(null);
  const [panelEl, setPanelEl] = useState(null);
  const windowSize = useWindowSize();
  const isMobileViewport = windowSize === 'mobile';
  const { pathname } = useLocation();
  const themeConfig = useThemeConfig();

  const panelId = useId();
  const titleId = useId();

  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const setTriggerRefs = useCallback((node) => {
    triggerRef.current = node;
    setFabEl(node);
  }, []);
  const setPanelRefs = useCallback((node) => {
    panelRef.current = node;
    setPanelEl(node);
  }, []);
  const closeButtonRef = useRef(null);
  const scrollRef = useRef(null);
  const savedOverflowRef = useRef(null);
  const shouldRestoreFocusRef = useRef(false);

  const resolvedMin =
    minHeadingLevel ?? themeConfig.tableOfContents.minHeadingLevel;
  const resolvedMax =
    maxHeadingLevel ?? themeConfig.tableOfContents.maxHeadingLevel;

  const hasHeadings = useMemo(
    () =>
      Array.isArray(toc) &&
      toc.some((item) => item.level >= resolvedMin && item.level <= resolvedMax),
    [toc, resolvedMin, resolvedMax],
  );

  const unlockScroll = useCallback(() => {
    const saved = savedOverflowRef.current;
    if (!saved) return;
    document.documentElement.style.overflow = saved.html;
    document.body.style.overflow = saved.body;
    savedOverflowRef.current = null;
  }, []);

  const closePanel = useCallback(
    (restoreFocus = true) => {
      shouldRestoreFocusRef.current = restoreFocus;
      if (!restoreFocus) {
        unlockScroll();
      }
      setIsOpen(false);
    },
    [unlockScroll],
  );

  useSyncActiveTOCItem(scrollRef, toc, isMobileViewport, undefined, {
    scrollIntoView: isOpen,
    onActiveChange: setActiveHeading,
  });

  useEffect(() => {
    setIsChromium(detectLiquidGlassEngine() === 'chromium');
  }, []);

  // Close drawer when crossing to desktop or navigating to another page.
  useEffect(() => {
    if (windowSize === 'desktop' && isOpen) {
      closePanel(false);
    }
  }, [windowSize, isOpen, closePanel]);

  useEffect(() => {
    setActiveHeading('');
    if (isOpen) {
      closePanel(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // Lock background scrolling and manage dialog focus + keyboard trapping.
  useEffect(() => {
    if (!isOpen) {
      unlockScroll();
      if (shouldRestoreFocusRef.current) {
        shouldRestoreFocusRef.current = false;
        triggerRef.current?.focus({ preventScroll: true });
      }
      return undefined;
    }

    savedOverflowRef.current = {
      html: document.documentElement.style.overflow,
      body: document.body.style.overflow,
    };
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    const rafId = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus({ preventScroll: true });
      scrollActiveItemIntoView(scrollRef.current, 'auto');
    });

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closePanel(true);
        return;
      }

      if (event.key !== 'Tab' || !panelRef.current) return;

      const focusables = Array.from(
        panelRef.current.querySelectorAll(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (!focusables.length) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener('keydown', handleKeyDown);
      unlockScroll();
    };
  }, [isOpen, closePanel, unlockScroll]);

  if (!hasHeadings) {
    return null;
  }

  const label = translate({
    id: 'theme.TOCCollapsible.toggleButtonLabel',
    message: 'On this page',
    description: 'The label used by the button on the collapsible TOC component',
  });
  const buttonText = activeHeading || label;

  const handleTocClick = (event) => {
    const link = event.target.closest('a.table-of-contents__link');
    if (link) {
      closePanel(false);
    }
  };

  return (
    <div
      className={clsx(
        'mintlify-mobile-toc',
        isOpen && 'mintlify-mobile-toc--open',
        className,
      )}
    >
      <button
        ref={setTriggerRefs}
        type="button"
        className="mintlify-mobile-toc__fab"
        aria-label={
          activeHeading
            ? `Open table of contents: ${activeHeading}`
            : 'Open table of contents'
        }
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={panelId}
        title={buttonText}
        onClick={() => setIsOpen(true)}
      >
        <ListNavigationIcon className="mintlify-mobile-toc__fab-icon" />
        <span className="mintlify-mobile-toc__fab-label">{buttonText}</span>
      </button>

      {isChromium && isMobileViewport && (
        <LiquidGlassSurface
          targetEl={fabEl}
          engine="chromium"
          filterId="liquid-glass-toc-fab-refraction"
          idPrefix="lg-toc-fab"
          rimGlowId="liquid-glass-toc-fab-rim-glow"
        />
      )}

      <div
        className="mintlify-mobile-toc__backdrop"
        aria-hidden="true"
        onClick={() => closePanel(true)}
      />

      <div
        ref={setPanelRefs}
        id={panelId}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-hidden={!isOpen}
        inert={!isOpen ? true : undefined}
        className="mintlify-mobile-toc__panel"
      >
        <div className="mintlify-mobile-toc__handle" aria-hidden="true" />
        <div className="mintlify-mobile-toc__header">
          <div className="mintlify-mobile-toc__title" id={titleId}>
            <OnThisPageIcon />
            <span>{label}</span>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="mintlify-mobile-toc__close"
            aria-label="Close table of contents"
            onClick={() => closePanel(true)}
          >
            <CloseIcon />
          </button>
        </div>

        <div
          ref={scrollRef}
          className="mintlify-mobile-toc__scroll thin-scrollbar"
          onClick={handleTocClick}
        >
          <TOCItems
            key={pathname}
            toc={toc}
            minHeadingLevel={resolvedMin}
            maxHeadingLevel={resolvedMax}
            linkClassName={MOBILE_LINK_CLASS_NAME}
            linkActiveClassName={
              isMobileViewport ? MOBILE_LINK_ACTIVE_CLASS_NAME : undefined
            }
          />
        </div>
      </div>

      {isChromium && isMobileViewport && isOpen && (
        <LiquidGlassSurface
          targetEl={panelEl}
          engine="chromium"
          filterId="liquid-glass-toc-panel-refraction"
          idPrefix="lg-toc-panel"
          rimGlowId="liquid-glass-toc-panel-rim-glow"
        />
      )}
    </div>
  );
}
