// Capture sections before Docusaurus replaces MDX components and Mermaid fences.
// These serializers are supplied by Docusaurus's MDX/GFM/directive toolchain
// and the existing remark-math integration.
import {toMarkdown} from 'mdast-util-to-markdown';
import {gfmToMarkdown} from 'mdast-util-gfm';
import {mathToMarkdown} from 'mdast-util-math';
import {mdxToMarkdown} from 'mdast-util-mdx';
import {directiveToMarkdown} from 'mdast-util-directive';

const extensions = [gfmToMarkdown(), mathToMarkdown(), mdxToMarkdown(), directiveToMarkdown()];
const text = value => ({type: 'text', value});
const paragraph = children => ({type: 'paragraph', children});

function walk(node, visit, ancestors = []) {
  visit(node, ancestors);
  for (const child of node.children || []) walk(child, visit, [...ancestors, node]);
}

function headingLevel(node) {
  if (node.type === 'heading') return node.depth;
  if (/^mdxJsx/.test(node.type) && /^h[1-6]$/.test(node.name)) return Number(node.name[1]);
  return undefined;
}

function attribute(node, name) {
  const value = node.attributes?.find(attr => attr.name === name)?.value;
  return typeof value === 'string' ? value : '';
}

function nodeText(node) {
  return node.value || (node.children || []).map(nodeText).join('');
}

// Keep ancestor wrappers when a section starts/ends inside a component, so the
// exported MDX has balanced tags even for headings nested inside details/tabs.
function sliceTree(node, start, end) {
  if (node.type === 'mdxjsEsm' || node.type === 'yaml' || node.type === 'toml') return null;
  const position = node.position;
  if (position && (position.end.offset <= start || position.start.offset >= end)) return null;
  if (position && position.start.offset >= start && position.end.offset <= end) {
    return structuredClone(node);
  }
  if (!node.children) return null;
  const children = node.children.map(child => sliceTree(child, start, end)).filter(Boolean);
  if (!children.length) return null;
  const label = node.children.find(child => child.data?.directiveLabel);
  if (label && !children.some(child => child.data?.directiveLabel)) children.unshift(structuredClone(label));
  return {...node, children};
}

function markdownNodes(node) {
  if (node.type === 'mdxjsEsm' || node.type === 'yaml' || node.type === 'toml') return [];
  if (node.type === 'mdxFlowExpression' || node.type === 'mdxTextExpression') {
    // Comments have no visible content. Preserve dynamic expressions as code,
    // rather than evaluating arbitrary JavaScript during the build.
    if (!node.value.trim() || /^\/\*[\s\S]*\*\/$/.test(node.value.trim())) return [];
    const expression = {type: 'inlineCode', value: node.value};
    return [node.type === 'mdxFlowExpression' ? paragraph([expression]) : expression];
  }
  const children = (node.children || []).flatMap(markdownNodes);
  if (node.type === 'containerDirective') {
    const label = node.children.find(child => child.data?.directiveLabel);
    const body = node.children.filter(child => !child.data?.directiveLabel).flatMap(markdownNodes);
    return [{type: 'blockquote', children: [paragraph([{type: 'strong', children: [text(label ? nodeText(label) : node.name)]}]), ...body]}];
  }
  if (/^mdxJsx/.test(node.type)) {
    const name = node.name || '';
    if (/^h[1-6]$/.test(name)) return [{type: 'heading', depth: Number(name[1]), children}];
    if (name === 'br') return [{type: 'break'}];
    if (name === 'img') return [{type: 'image', url: attribute(node, 'src'), alt: attribute(node, 'alt')}];
    if (name === 'a') return [{type: 'link', url: attribute(node, 'href'), children}];
    if (['strong', 'b', 'em', 'i', 'del'].includes(name)) {
      return [{type: name === 'del' ? 'delete' : ['em', 'i'].includes(name) ? 'emphasis' : 'strong', children}];
    }
    if (name === 'code') return [{type: 'inlineCode', value: nodeText(node)}];
    if (name === 'TabItem') {
      const label = attribute(node, 'label') || attribute(node, 'value');
      return [...(label ? [paragraph([{type: 'strong', children: [text(label)]}])] : []), ...children];
    }
    // Tabs/details and other React layout components become ordinary content.
    // Self-closing custom components remain an explicit source-code placeholder.
    if (!children.length && /^[A-Z]/.test(name)) {
      const placeholder = {type: 'inlineCode', value: `<${name} />`};
      return [node.type === 'mdxJsxFlowElement' ? paragraph([placeholder]) : placeholder];
    }
    if (node.type === 'mdxJsxFlowElement' && children.length
      && children.every(child => ['text', 'strong', 'emphasis', 'inlineCode', 'link', 'break'].includes(child.type))) {
      return [paragraph(children)];
    }
    return children;
  }
  return [{...node, ...(node.children ? {children} : {})}];
}

export default function remarkSectionCopy() {
  return (tree, file) => {
    if (!/\/docs\/Sem-6\/(Theory|Practical)\//.test(`/${String(file.path).replaceAll('\\', '/')}`)) return;
    const headings = [];
    walk(tree, (node, ancestors) => {
      const level = headingLevel(node);
      if (level) headings.push({node, level, ancestors});
    });
    const firstH2 = headings.find(heading => heading.level === 2)?.node;
    const imports = tree.children.filter(node => node.type === 'mdxjsEsm');
    // Compute every payload before attaching data, avoiding recursive copies of
    // another heading's payload in parent sections.
    const payloads = headings.filter(({level}) => level === 2 || level === 3).map(({node, level, ancestors}) => {
      const openingTitle = node === firstH2 && ancestors.some(parent =>
        parent.type === 'containerDirective'
        && /^title$/i.test(nodeText(parent.children.find(child => child.data?.directiveLabel) || {}).trim()));
      if (openingTitle) return {node, disabled: true};
      const next = headings.slice(headings.findIndex(heading => heading.node === node) + 1)
        .find(heading => heading.level <= level);
      const section = sliceTree(tree, node.position.start.offset, next?.node.position.start.offset ?? Infinity);
      const mdx = toMarkdown({...section, children: [...imports, ...section.children]}, {extensions}).trim();
      const markdown = toMarkdown(markdownNodes(section)[0], {extensions: [gfmToMarkdown(), mathToMarkdown()]}).trim();
      return {node, source: JSON.stringify({markdown, mdx})};
    });
    for (const {node, source, disabled} of payloads) {
      if (/^mdxJsx/.test(node.type)) {
        // Route explicit <h2>/<h3> through Docusaurus's shared Heading too.
        node.depth = headingLevel(node);
        node.type = 'heading';
        node.data = {hProperties: Object.fromEntries((node.attributes || [])
          .filter(attr => attr.type === 'mdxJsxAttribute' && typeof attr.value === 'string')
          .map(attr => [attr.name, attr.value]))};
        delete node.name;
        delete node.attributes;
      }
      node.data ||= {};
      node.data.hProperties ||= {};
      if (disabled) node.data.hProperties['data-section-copy-disabled'] = 'true';
      else node.data.hProperties['data-section-copy-source'] = source;
    }
  };
}
