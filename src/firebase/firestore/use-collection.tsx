'use client';

import {
  Query,
  onSnapshot,
  QuerySnapshot,
  FirestoreError,
} from 'firebase/firestore';
import { useEffect, useState, useRef } from 'react';
import { useFirestore } from '../provider';

export function useCollection<T>(query: Query | null) {
  const db = useFirestore();
  const [data, setData] = useState<T[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<FirestoreError | null>(null);
  const queryRef = useRef(query);

  useEffect(() => {
    if (!db || !query) return;

    // Check if the query has changed
    if (
      queryRef.current &&
      JSON.stringify(query) === JSON.stringify(queryRef.current)
    ) {
      return;
    }
    queryRef.current = query;

    const unsubscribe = onSnapshot(
      query,
      (snapshot: QuerySnapshot) => {
        const docs = snapshot.docs.map(
          (doc) => ({ ...doc.data(), id: doc.id } as T)
        );
        setData(docs);
        setLoading(false);
      },
      (err: FirestoreError) => {
        setError(err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [db, query]);

  return { data, loading, error };
}
