import React, {useEffect, useId, useRef, useState} from 'react';
import {getSectionContent} from './sectionContent';
import styles from './styles.module.css';

const formats = [
  {id: 'formatted', label: 'Copy section', info: 'Copy the heading and section with formatting.'},
  {id: 'markdown', label: 'Copy Markdown', info: 'Copy Markdown with tables, code fences, and flattened component content.'},
  {id: 'mdx', label: 'Copy MDX', info: 'Copy MDX source, including React components and document imports.'},
];

function CopyIcon({format, status}) {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {status === 'copied' ? <path d="m5 12 4 4L19 6" />
        : status === 'error' ? <><path d="M12 4 2 21h20L12 4Z" /><path d="M12 10v4m0 3v.1" /></>
          : format === 'formatted' ? <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /></>
            : format === 'markdown' ? <><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M5 15V9l3 3 3-3v6m6-6v6m-2-2 2 2 2-2" /></>
              : <><ellipse cx="12" cy="12" rx="10" ry="4" /><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" /><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" /><circle cx="12" cy="12" r="1" fill="currentColor" /></>}
    </svg>
  );
}

export default function CopySectionButton({source}) {
  const [feedback, setFeedback] = useState({format: null, status: 'idle'});
  const tooltipId = useId();
  const resetTimer = useRef();
  useEffect(() => () => clearTimeout(resetTimer.current), []);

  async function copySection(event, format) {
    event.preventDefault();
    event.stopPropagation();
    const heading = event.currentTarget.closest('h2, h3');
    clearTimeout(resetTimer.current);
    setFeedback({format, status: 'copying'});

    try {
      if (!navigator.clipboard) throw new Error('Clipboard unavailable');
      if (format !== 'formatted') {
        const sectionSource = JSON.parse(source);
        await navigator.clipboard.writeText(sectionSource[format]);
      } else if (typeof ClipboardItem !== 'undefined' && navigator.clipboard.write) {
        const {text, html} = getSectionContent(heading);
        try {
          await navigator.clipboard.write([new ClipboardItem({
            'text/plain': new Blob([text], {type: 'text/plain'}),
            'text/html': new Blob([html], {type: 'text/html'}),
          })]);
        } catch {
          // Some browsers allow text copying but reject rich clipboard data.
          await navigator.clipboard.writeText(text);
        }
      } else {
        await navigator.clipboard.writeText(getSectionContent(heading).text);
      }
      setFeedback({format, status: 'copied'});
    } catch {
      setFeedback({format, status: 'error'});
    }
    resetTimer.current = setTimeout(() => setFeedback({format: null, status: 'idle'}), 3000);
  }

  return (
    <span className={styles.group} data-section-copy role="group" aria-label="Copy section options">
      {formats.map(format => {
        const status = feedback.format === format.id ? feedback.status : 'idle';
        return (
          <span className={styles.control} key={format.id}>
            <button
              type="button"
              className={styles.button}
              data-status={status}
              data-copy-format={format.id}
              onClick={event => copySection(event, format.id)}
              disabled={feedback.status === 'copying'}
              aria-label={format.label}
              aria-describedby={`${tooltipId}-${format.id}`}
            >
              <CopyIcon format={format.id} status={status} />
            </button>
            <span className={styles.tooltip} id={`${tooltipId}-${format.id}`} role="tooltip">
              {status === 'copied' ? 'Copied!' : status === 'error' ? 'Copy failed. Check clipboard permissions and try again.' : status === 'copying' ? 'Copying…' : format.info}
            </span>
          </span>
        );
      })}
      <span className={styles.status} role="status" aria-live="polite">
        {feedback.status === 'copied' ? `${feedback.format} section copied to clipboard.` : feedback.status === 'error' ? 'Could not copy. Check clipboard permissions and try again.' : ''}
      </span>
    </span>
  );
}
