import { lazy, Suspense } from 'react';

const MathContent = lazy(() => import('./MathContent'));

export function MathText({ children }: { children: string }) {
  return <Suspense fallback={<p role="status">Загружаем формулы…</p>}>
    <MathContent>{children}</MathContent>
  </Suspense>;
}
