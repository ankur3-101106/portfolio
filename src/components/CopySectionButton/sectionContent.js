const blockTags = new Set(['P', 'DIV', 'SECTION', 'ARTICLE', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'UL', 'OL', 'BLOCKQUOTE', 'DETAILS', 'SUMMARY', 'TABLE']);

function plainText(node) {
  if (node.nodeType === 3) return node.textContent;
  if (node.nodeType !== 1) return '';
  if (node.tagName === 'BR') return '\n';
  if (node.tagName === 'IMG') return node.getAttribute('alt') || '';
  if (node.tagName === 'PRE') return `\n\n${node.textContent}\n\n`;
  if (node.tagName === 'TR') {
    return `${Array.from(node.children, plainText).map(text => text.trim()).join('\t')}\n`;
  }
  const text = Array.from(node.childNodes, plainText).join('');
  if (node.tagName === 'LI') return `\n• ${text.trim()}\n`;
  return blockTags.has(node.tagName) ? `\n\n${text}\n\n` : text;
}

export function getSectionContent(heading) {
  const article = heading?.closest('.theme-doc-markdown');
  if (!article) throw new Error('Document content not found');
  const headings = Array.from(article.querySelectorAll('h1, h2, h3, h4, h5, h6'));
  const level = Number(heading.tagName.slice(1));
  const nextHeading = headings.slice(headings.indexOf(heading) + 1)
    .find(candidate => Number(candidate.tagName.slice(1)) <= level);

  // A Range also handles headings nested inside details, tabs, or other wrappers.
  const range = document.createRange();
  range.setStartBefore(heading);
  if (nextHeading) range.setEndBefore(nextHeading);
  else range.setEnd(article, article.childNodes.length);

  const content = document.createElement('div');
  content.append(range.cloneContents());
  content.querySelectorAll('button, .hash-link, script, style, [data-section-copy]').forEach(node => node.remove());
  content.querySelectorAll('details').forEach(node => node.setAttribute('open', ''));
  // KaTeX renders both MathML and HTML; copy one readable formula, not both.
  content.querySelectorAll('.katex').forEach(node => {
    const formula = node.querySelector('annotation[encoding="application/x-tex"]');
    if (formula) node.replaceWith(document.createTextNode(formula.textContent));
  });
  content.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));

  return {
    text: plainText(content).replace(/\n[\t ]+\n/g, '\n\n').replace(/\n{3,}/g, '\n\n').trim(),
    html: content.innerHTML,
  };
}
