import { lazy, StrictMode, Suspense, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes, useSearchParams } from 'react-router-dom';
import Showcase from './showcase/Showcase';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';

const Studio = lazy(() => import('./StudioRoute'));

function Site() {
  const [params] = useSearchParams();
  const invitation = Boolean(params.get('invite')?.trim());
  useEffect(() => {
    if (!invitation) return;
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex, nofollow';
    document.head.appendChild(robots);
    return () => robots.remove();
  }, [invitation]);
  // Invitations shared before the showroom launched use the root URL.
  if (invitation) return <Studio />;
  return (
    <Routes>
      <Route path="/studio" element={<Studio />} />
      <Route path="*" element={<Showcase />} />
    </Routes>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <Suspense fallback={<p className="p-8" role="status">Opening Chère Carte…</p>}>
          <Site />
        </Suspense>
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>,
);
