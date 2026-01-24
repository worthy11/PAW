import { useEffect, useRef } from 'react';
import { ref, onValue, type Unsubscribe } from 'firebase/database';
import { database } from '../config/firebaseConfig';

export function useFirebaseRealtime(
  path: string,
  onUpdate: () => void,
  enabled: boolean = true
) {
  const unsubscribeRef = useRef<Unsubscribe | null>(null);

  useEffect(() => {
    if (!enabled || !database) {
      return;
    }

    const dbRef = ref(database, path);
    
    unsubscribeRef.current = onValue(dbRef, () => {
      onUpdate();
    });

    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
        unsubscribeRef.current = null;
      }
    };
  }, [path, onUpdate, enabled]);
}

export function useFirebaseDoctorsRealtime(onUpdate: () => void, enabled: boolean = true) {
  useFirebaseRealtime('doctors', onUpdate, enabled);
}
