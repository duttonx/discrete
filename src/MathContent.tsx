import 'katex/dist/katex.min.css';
import { Link } from 'react-router';
import { memo } from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeKatex from 'rehype-katex';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import { LectureLink } from './Lectures';
import { lectureFromHref } from './lectureData';
import styles from './App.module.css';

const mathOptions = { macros: { '\\iffdef': '\\overset{def}{\\Leftrightarrow}' }, strict: 'ignore' as const };

export default memo(function MathContent({ children }: { children: string }) {
  return <div className={styles.markdown} data-find-content><ReactMarkdown
    remarkPlugins={[remarkMath, remarkGfm]}
    rehypePlugins={[[rehypeKatex, mathOptions]]}
    components={{
      table: ({ children: rows }) => <div className={styles.markdownTable}><table>{rows}</table></div>,
      img: ({ src, alt }) => <img src={src} alt={alt} loading="lazy" decoding="async" />,
      a: ({ href, children: label }) => {
        if (href?.startsWith('/topics/')) return <Link to={href}>{label}</Link>;
        const lecture = lectureFromHref(href);
        return lecture ? <LectureLink lecture={lecture} href={href}>{label}</LectureLink>
          : <a href={href} target="_blank" rel="noopener noreferrer">{label}</a>;
      },
    }}>
    {children}
  </ReactMarkdown></div>;
});
