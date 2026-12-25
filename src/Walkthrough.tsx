import { useState } from 'react';
import { MathText } from './MathText';
import styles from './App.module.css';

const reductions = [
  ['PLUS 2 3', 'PLUS\\ C_2\\ C_3', '\\lambda fx.C_2 f(C_3 f x)', '\\lambda fx.C_2 f(f(f(fx)))', '\\lambda fx.f(f(f(f(fx))))=C_5'],
  ['MULT 2 3', 'MULT\\ C_2\\ C_3', '\\lambda fx.C_2(C_3 f)x', '\\lambda fx.(C_3 f)((C_3 f)x)', '\\lambda fx.(C_3 f)(f(f(fx)))', '\\lambda fx.f(f(f(f(f(fx)))))=C_6'],
  ['EXP 2 3 · дополнительно', '(\\lambda mn.n\\,m)\\ C_2\\ C_3', 'C_3\\ C_2', '\\lambda f.C_2(C_2(C_2 f))', '\\lambda f.C_2(C_2(\\lambda x.f(fx)))', '\\lambda f.C_2(\\lambda x.f(f(f(fx))))', '\\lambda fx.f(f(f(f(f(f(f(fx)))))))=C_8'],
];

export function Walkthrough({ id }: { id: string }) {
  const [step, setStep] = useState(0);
  if (id === 'church-arithmetic') return <section className={styles.practice}>
    <h2>Числа Чёрча по шагам</h2>
    <p>Открой переходы по очереди. В каждом раскрывается определение или выполняется несколько β-сокращений.</p>
    {reductions.map(([name, start, ...steps]) => {
      const content = <div key={name}>
      <strong>{name}</strong><MathText>{'$' + start + '$'}</MathText>
      {steps.map((s, i) => <details key={s}><summary>Шаг {i+1}</summary><MathText>{'$\\Rightarrow ' + s + '$'}</MathText></details>)}
    </div>;
      return name.includes('дополнительно')
        ? <details key={name}><summary>Дополнительный материал · возведение в степень</summary>{content}</details>
        : content;
    })}
  </section>;
  if (id !== 'turing-machines') return null;
  const done = step === 4;
  return <section className={styles.practice}>
    <h2>Лента машины · 3 + 1</h2>
    <div className={styles.tape}>{['□','1','1','1',done ? '1' : '□','□'].map((cell,i) =>
      <span key={i}>{i === Math.min(4, step+1) ? <strong>{cell}</strong> : cell}</span>)}</div>
    <div aria-live="polite">Шаг {step} из 4 · {done ? 'qf · Записали единицу и остановились' :
      step === 3 ? 'q · Под головкой пустая ячейка' : 'q · Читаем 1, сдвигаемся вправо'}</div>
    <div className={styles.actions}>
      <button className={styles.secondary} disabled={!step} onClick={() => setStep(step-1)}>Назад</button>
      <button className={styles.primary} onClick={() => setStep(done ? 0 : step+1)}>{done ? 'Сначала' : 'Следующий шаг'}</button>
    </div>
  </section>;
}
