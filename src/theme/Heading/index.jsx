import React from 'react';
import Heading from '@theme-original/Heading';
import {useLocation} from '@docusaurus/router';
import useBaseUrl from '@docusaurus/useBaseUrl';
import CopySectionButton from '@site/src/components/CopySectionButton';

export default function HeadingWithSectionCopy({
  'data-section-copy-source': source,
  'data-section-copy-disabled': disabled,
  ...props
}) {
  const {pathname} = useLocation();
  const semesterRoot = useBaseUrl('/docs/Sem-6/');
  const relativePath = pathname.startsWith(semesterRoot)
    ? pathname.slice(semesterRoot.length)
    : '';
  const enabled = /^(Theory|Practical)(\/|$)/.test(relativePath)
    && (props.as === 'h2' || props.as === 'h3') && !disabled && Boolean(source);

  return (
    <Heading {...props}>
      {props.children}
      {enabled && <CopySectionButton source={source} />}
    </Heading>
  );
}
