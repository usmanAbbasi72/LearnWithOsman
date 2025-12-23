'use client';

import { FirebaseProvider, initializeFirebase } from '.';
import { ReactNode, useMemo } from 'react';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener';

export function FirebaseClientProvider({ children }: { children: ReactNode }) {
  const GSS = typeof window === 'undefined';

  const { firebaseApp, firestore, auth } = useMemo(() => {
    if (GSS) return { firebaseApp: null, firestore: null, auth: null };
    return initializeFirebase();
  }, [GSS]);

  return (
    <FirebaseProvider
      firebaseApp={firebaseApp}
      firestore={firestore}
      auth={auth}
    >
      <FirebaseErrorListener />
      {children}
    </FirebaseProvider>
  );
}
