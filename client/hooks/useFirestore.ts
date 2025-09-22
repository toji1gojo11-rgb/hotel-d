import { useState, useEffect } from 'react';
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  where,
  limit,
  QueryConstraint
} from 'firebase/firestore';
import { useFirebase } from '../contexts/FirebaseContext';

// Custom hook for real-time Firestore data
export const useFirestoreCollection = <T>(
  collectionName: string,
  constraints: QueryConstraint[] = []
) => {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { db } = useFirebase();

  useEffect(() => {
    const collectionRef = collection(db, collectionName);
    const q = constraints.length > 0 ? query(collectionRef, ...constraints) : collectionRef;

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const documents: T[] = [];
        snapshot.forEach((doc) => {
          documents.push({
            id: doc.id,
            ...doc.data()
          } as T);
        });
        setData(documents);
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error('Firestore error:', err);
        setError(err.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [db, collectionName, constraints]);

  return { data, loading, error };
};

// Hook for contact submissions (Admin only - requires authentication)
export const useContactSubmissions = () => {
  return useFirestoreCollection('contact', [
    orderBy('timestamp', 'desc')
  ]);
};

// Hook for reservations
export const useReservations = (limit?: number) => {
  const constraints = [orderBy('checkIn', 'asc')];
  if (limit) {
    constraints.push(orderBy('checkIn', 'asc'));
  }

  return useFirestoreCollection('reservations', constraints);
};

// Hook for gallery items (Public access)
export const useGalleryItems = () => {
  return useFirestoreCollection('gallery', [
    orderBy('order', 'asc')
  ]);
};

// Hook for rooms (Public access)
export const useRooms = () => {
  return useFirestoreCollection('rooms', [
    orderBy('type', 'asc')
  ]);
};
