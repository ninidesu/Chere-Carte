import { lazy, Suspense } from 'react';
import { useSearchParams } from 'react-router-dom';
import { firebaseConfig } from './firebaseConfig';

const Studio = lazy(() => import('./App'));

export default function StudioRoute() {
  const [params] = useSearchParams();
  if (!firebaseConfig?.projectId || !firebaseConfig.appId || !firebaseConfig.apiKey || !firebaseConfig.authDomain) {
    const isInvitation = Boolean(params.get('invite')?.trim());
    return (
      <main className="min-h-screen grid place-items-center bg-[#f8f5ef] p-6 text-[#302820]">
        <div className="max-w-md space-y-5 text-center">
          <h1 className="text-3xl">{isInvitation ? 'Invitation unavailable' : 'Chère Carte Studio'}</h1>
          <p>{isInvitation
            ? 'Please contact your host for the latest invitation link.'
            : 'Studio setup is incomplete. Connect Firebase as described in SETUP.md, then restart the site.'}</p>
          <a className="inline-block underline underline-offset-4" href="/">Browse Chère Carte</a>
        </div>
      </main>
    );
  }
  return (
    <Suspense fallback={<p className="p-8 text-center" role="status">Loading…</p>}>
      <Studio />
    </Suspense>
  );
}
