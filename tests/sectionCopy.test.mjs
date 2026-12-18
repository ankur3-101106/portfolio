import test from 'node:test';
import assert from 'node:assert/strict';
import {compile} from '@mdx-js/mdx';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkDirective from 'remark-directive';
import remarkSectionCopy from '../src/plugins/remarkSectionCopy.mjs';

const syntax = [remarkGfm, remarkMath, remarkDirective];

async function sections(value, path = '/workspace/docs/Sem-6/Theory/example.mdx') {
  const result = [];
  await compile({value, path}, {
    remarkPlugins: [...syntax, remarkSectionCopy, () => tree => {
      function visit(node) {
        const props = node.data?.hProperties || {};
        if (props['data-section-copy-source']) result.push(JSON.parse(props['data-section-copy-source']));
        if (props['data-section-copy-disabled']) result.push({disabled: true});
        node.children?.forEach(visit);
      }
      visit(tree);
    }],
  });
  return result;
}

test('opening title is excluded; H2 includes subsections and H3 stops at a peer', async () => {
  const result = await sections('# Unit\n\n:::info[TITLE]\n## Unit title\n:::\n\n## Main\nIntro\n\n### First\nFirst content\n\n### Second\nSecond content\n\n## Next\nNext content');
  assert.deepEqual(result[0], {disabled: true});
  assert.match(result[1].mdx, /Second content/);
  assert.doesNotMatch(result[1].mdx, /Next content/);
  assert.doesNotMatch(result[2].mdx, /Second content/);
  assert.match(result.at(-1).mdx, /Next content/);
});

test('MDX preserves React imports/components; Markdown flattens all tabs', async () => {
  const source = `import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

## Setup

<Tabs groupId="runtime">
<TabItem value="node" label="Node.js">

\`\`\`sh
npm install
\`\`\`

</TabItem>
<TabItem value="bun" label="Bun">

\`\`\`sh
bun install
\`\`\`

</TabItem>
</Tabs>

| Tool | Version |
| --- | --- |
| Node | 22 |

$x^2$
`;
  const [section] = await sections(source);
  assert.match(section.mdx, /import Tabs/);
  assert.match(section.mdx, /<Tabs groupId="runtime">/);
  assert.match(section.mdx, /<TabItem/);
  assert.doesNotMatch(section.markdown, /import Tabs|<Tabs|<TabItem/);
  assert.match(section.markdown, /\*\*Node.js\*\*/);
  assert.match(section.markdown, /\*\*Bun\*\*/);
  assert.match(section.markdown, /```sh\nnpm install/);
  assert.match(section.markdown, /bun install/);
  assert.match(section.markdown, /\| Tool/);
  assert.match(section.markdown, /\$x\^2\$/);
  await compile(section.mdx, {remarkPlugins: syntax});
});

test('nested and explicit JSX headings produce balanced MDX snippets', async () => {
  const result = await sections('<details>\n<summary><h3>Syllabus</h3></summary>\n\n## Scheme\n\n### Teaching\nTwo hours\n\n## Outcomes\nLearn\n\n</details>');
  assert.equal(result.length, 4);
  for (const section of result) await compile(section.mdx, {remarkPlugins: syntax});
  assert.match(result[2].mdx, /Two hours/);
  assert.doesNotMatch(result[2].mdx, /Learn/);
});

test('other semesters are untouched; practicals and ordinary admonition headings work', async () => {
  assert.deepEqual(await sections('## Other', '/workspace/docs/Sem-5/Theory/test.mdx'), []);
  assert.equal((await sections('## Index', '/workspace/docs/Sem-6/Practical/test.mdx')).length, 1);
  const result = await sections(':::note[Exercise]\n## Task\nDo it\n:::');
  assert.match(result[0].markdown, /> \*\*Exercise\*\*/);
  assert.match(result[0].markdown, /> ## Task/);
});
