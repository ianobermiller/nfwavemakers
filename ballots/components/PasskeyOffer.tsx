import { lazy, Suspense, useEffect } from 'react';
import { useAppUser } from '../hooks/auth.tsx';
import { clearPasskeyOffer, offerIsPending } from '../lib/passkeyOffer.ts';
import { loadRoute } from '../../src/lazyRoute.ts';

const PasskeyPrompt = lazy(() =>
  loadRoute(import('./PasskeyPrompt.tsx').then((module) => ({ default: module.PasskeyPrompt }))),
);

export function PasskeyOffer(): React.JSX.Element | null {
  const user = useAppUser();

  useEffect(() => {
    if (!user) clearPasskeyOffer();
  }, [user]);

  if (!user || !offerIsPending()) return null;

  return (
    <Suspense fallback={null}>
      <PasskeyPrompt />
    </Suspense>
  );
}
