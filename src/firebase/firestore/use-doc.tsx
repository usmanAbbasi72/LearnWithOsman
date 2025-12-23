'use client';

import {
  DocumentReference,
  onSnapshot,
  DocumentSnapshot,
  FirestoreError,
} from 'firebase/firestore';
import { useEffect, useState, useRef } from 'react';
import { useFirestore } from '../provider';

export function useDoc<T>(ref: DocumentReference | null) {
  const db = useFirestore();
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<FirestoreError | null>(null);
  const refRef = useRef(ref);

  useEffect(() => {
    if (!db || !ref) return;
    if (refRef.current && refRef.current.path === ref.path) return;
    refRef.current = ref;

    const unsubscribe = onSnapshot(
      ref,
      (snapshot: DocumentSnapshot) => {
        if (snapshot.exists()) {
          setData({ ...(snapshot.data() as T), id: snapshot.id });
        } else {
          setData(null);
        }
        setLoading(false);
      },
      (err: FirestoreError) => {
        setError(err);
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, [db, ref]);

  return { data, loading, error };
}
