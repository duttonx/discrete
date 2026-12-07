import cytoscape from 'cytoscape';
import { Maximize, Minus, Plus } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { topics } from './content';
import styles from './App.module.css';

export default function SectionGraph({ category, selected, onSelect }: {
  category: string;
  selected: string;
  onSelect: (id: string) => void;
}) {
  const canvas = useRef<HTMLDivElement>(null);
  const graph = useRef<cytoscape.Core | null>(null);

  useEffect(() => {
    if (!canvas.current) return;
    const nodes = topics.filter((topic) => topic.category === category);
    const ids = new Set(nodes.map(({ id }) => id));
    const elements = [
      ...nodes.map(({ id, title }) => ({ data: { id, label: title } })),
      ...nodes.flatMap((topic) => topic.relations.filter(({ target }) => ids.has(target)).map(({ target, type }) => ({
        data: { id: topic.id + '-' + type + '-' + target, source: target, target: topic.id },
        classes: type === 'prerequisite' ? 'prerequisite' : '',
      }))),
    ];
    const instance = cytoscape({
      container: canvas.current,
      elements,
      minZoom: 0.18,
      maxZoom: 2,
      boxSelectionEnabled: false,
      autoungrabify: true,
      layout: {
        name: 'breadthfirst', directed: true, padding: 28, spacingFactor: 1.25, avoidOverlap: true,
        nodeDimensionsIncludeLabels: true,
        transform: (_node, position) => ({ x: position.x, y: position.y * 0.44 }),
      },
      style: [
        { selector: 'node', style: {
          width: 156, height: 54, shape: 'round-rectangle', 'background-color': '#252334',
          'border-width': 1.5, 'border-color': '#544c65', label: 'data(label)', color: '#f0edf7',
          'font-size': 14, 'font-family': 'Inter Variable, sans-serif', 'text-wrap': 'wrap',
          'text-max-width': '138px', 'text-valign': 'center', 'text-halign': 'center',
        } },
        { selector: 'node.active', style: { 'background-color': '#3c2e53', 'border-width': 3, 'border-color': '#c5adff' } },
        { selector: 'edge', style: {
          width: 1.5, 'curve-style': 'bezier', 'line-color': '#757184', 'line-style': 'dashed',
        } },
        { selector: 'edge.prerequisite', style: {
          'line-style': 'solid', 'target-arrow-shape': 'triangle', 'target-arrow-color': '#a99bc7', 'line-color': '#a99bc7',
        } },
      ],
    });
    graph.current = instance;
    instance.on('tap', 'node', (event) => onSelect(event.target.id()));
    return () => { graph.current = null; instance.destroy(); };
  }, [category, onSelect]);

  useEffect(() => {
    graph.current?.nodes().removeClass('active');
    graph.current?.getElementById(selected).addClass('active');
  }, [category, selected]);

  function zoom(factor: number) {
    const instance = graph.current;
    if (!instance) return;
    instance.zoom({
      level: Math.min(instance.maxZoom(), Math.max(instance.minZoom(), instance.zoom() * factor)),
      renderedPosition: { x: instance.width() / 2, y: instance.height() / 2 },
    });
  }

  return <section className={styles.map} aria-label={'Граф раздела «' + category + '»'}>
    <header className={styles.mapTools}>
      <strong>{category}</strong>
      <div className={styles.mapZoom} role="group" aria-label="Масштаб графа">
        <button type="button" className={styles.iconButton} aria-label="Уменьшить граф" onClick={() => zoom(0.8)}><Minus size={16} /></button>
        <button type="button" className={styles.iconButton} aria-label="Увеличить граф" onClick={() => zoom(1.25)}><Plus size={16} /></button>
        <button type="button" className={styles.iconButton} aria-label="Вместить граф раздела" onClick={() => graph.current?.fit(undefined, 28)}><Maximize size={16} /></button>
      </div>
    </header>
    <div className={styles.mapCanvas} ref={canvas} aria-hidden="true" />
    <div className={styles.mapLegend}><span>Стрелка — от предварительной темы к следующей</span><span>Пунктир — тематическая связь</span></div>
  </section>;
}
