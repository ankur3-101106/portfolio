import React, { useRef } from 'react';
import clsx from 'clsx';
import OriginalTOC from '@theme-original/TOC';
import { OnThisPageIcon, useSyncActiveTOCItem } from './shared';

/**
 * Wraps Docusaurus's built-in TOC to add a Mintlify-style pinned header and
 * keep the active heading visible within the TOC's independent scroll container.
 */
export default function TOC({ className, ...props }) {
  const wrapperRef = useRef(null);

  useSyncActiveTOCItem(wrapperRef, props.toc, true, '.mintlify-toc__scroll');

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
