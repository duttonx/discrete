import { ChevronDown, ChevronUp, Search, X } from 'lucide-react';
import { useEffect, useRef, useState, type RefObject } from 'react';
import styles from './App.module.css';

function findMatches(scope: HTMLElement, query: string) {
  const matches: Range[] = [];
  const escaped = Array.from(query).map((char) => '\\^$.*+?()[]{}|'.includes(char) ? '\\' + char : char).join('');
  const pattern = new RegExp(escaped, 'giu');
  for (const root of scope.querySelectorAll<HTMLElement>('[data-find-content]')) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, (node) => {
      return node.parentElement?.closest('math, annotation, [hidden], script, style')
        ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
    });
    const groups: { block: Element; nodes: Text[] }[] = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const block = node.parentElement?.closest('p, li, h1, h2, h3, h4, blockquote, pre, th, td, .katex-display') ?? root;
      const previous = groups.at(-1);
      if (previous?.block === block) previous.nodes.push(node as Text);
      else groups.push({ block, nodes: [node as Text] });
    }

    for (const { nodes } of groups) {
      const text = nodes.map((node) => node.data).join('');
      for (const match of text.matchAll(pattern)) {
        const range = document.createRange();
        const end = match.index + match[0].length;
        let offset = 0;
        for (const node of nodes) {
          const next = offset + node.length;
          if (offset <= match.index && match.index < next) range.setStart(node, match.index - offset);
          if (offset < end && end <= next) {
            range.setEnd(node, end - offset);
            break;
          }
          offset = next;
        }
        matches.push(range);
      }
    }
  }
  return matches;
}

export function FindBar({ main, close }: { main: RefObject<HTMLElement | null>; close: () => void }) {
  const [query, setQuery] = useState('');
  const [matches, setMatches] = useState<Range[]>([]);
  const [selected, setSelected] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const normalized = query.trim();
  const searching = normalized.length > 0;

  useEffect(() => {
    const previous = document.activeElement;
    input.current?.focus();
    return () => {
      if (document.activeElement === document.body && previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    if (!searching) return;
    const proofs = [...main.current?.querySelectorAll<HTMLDetailsElement>('details[data-find-proof]:not([open])') ?? []];
    for (const proof of proofs) proof.open = true;
    return () => { for (const proof of proofs) proof.open = false; };
  }, [main, searching]);

  useEffect(() => {
    const scope = main.current;
    if (!scope || !normalized) return;
    let timer: number;
    const scan = () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        const found = findMatches(scope, normalized);
        setMatches(found);
        setSelected((index) => Math.min(index, Math.max(0, found.length - 1)));
      }, 110);
    };
    const observer = new MutationObserver(scan);
    observer.observe(scope, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['open'] });
    scan();
    return () => { observer.disconnect(); clearTimeout(timer); };
  }, [main, normalized]);

  useEffect(() => {
    if (!searching || matches.length === 0 || !CSS.highlights) return;
    CSS.highlights.set('discrete-find', new Highlight(...matches));
    return () => { CSS.highlights.delete('discrete-find'); };
  }, [matches, searching]);

  useEffect(() => {
    const range = searching && matches[selected];
    if (!range) return;
    if (CSS.highlights) CSS.highlights.set('discrete-current', new Highlight(range));
    const rect = range.getBoundingClientRect();
    if (rect.height && (rect.top < 125 || rect.bottom > window.innerHeight - 24)) {
      window.scrollBy(0, rect.top - window.innerHeight / 2);
    }
    return () => { CSS.highlights?.delete('discrete-current'); };
  }, [matches, searching, selected]);

  function move(direction: number) {
    if (matches.length) setSelected((index) => (index + direction + matches.length) % matches.length);
  }

  return <div className={styles.findBar} role="search" aria-label="Поиск по текущему материалу">
    <Search size={16} aria-hidden="true" />
    <input ref={input} type="search" aria-label="Найти в текущем материале" placeholder="Найти в текущем материале…" value={query}
      onChange={(event) => {
        setQuery(event.target.value);
        if (event.target.value.trim() !== normalized) {
          setMatches([]);
          setSelected(0);
        }
      }}
      onKeyDown={(event) => {
        if (event.defaultPrevented || event.key !== 'Enter') return;
        event.preventDefault();
        move(event.shiftKey ? -1 : 1);
      }} />
    <span className={styles.findCount} role="status">{searching ? matches.length ? (selected + 1) + ' / ' + matches.length : '0 совпадений' : ''}</span>
    <button type="button" className={styles.iconButton} aria-label="Предыдущее совпадение" onClick={() => move(-1)} disabled={!matches.length}><ChevronUp size={17} /></button>
    <button type="button" className={styles.iconButton} aria-label="Следующее совпадение" onClick={() => move(1)} disabled={!matches.length}><ChevronDown size={17} /></button>
    <button type="button" className={styles.iconButton} aria-label="Закрыть поиск по материалу" onClick={close}><X size={17} /></button>
  </div>;
}
