
import { useState, useEffect } from "react";

import { useAuth } from "../context/AuthContext";

import {
  aktiviteleriDinle,
  profiliDinle,
  rozetleriDinle,
} from "../services/firestoreService";

// Firestore verilerini gerçek zamanlı takip eder.
function useLiveData(subscribe, initialValue) {
  const { user } = useAuth();
  const uid = user?.uid;

  const [data, setData] = useState(initialValue);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setData(initialValue);
    setLoading(true);
    setError(null);

    if (!uid) {
      setLoading(false);
      return;
    }

    const unsubscribe = subscribe(
      uid,
      value => {
        setData(value);
        setLoading(false);
      },
      err => {
        setError(err.message);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [uid, subscribe]);

  return { data, loading, error };
}

const EMPTY = [];

// Kullanıcının aktivitelerini dinler.
export function useActivities() {
  return useLiveData(aktiviteleriDinle, EMPTY);
}

// Kullanıcının profilini dinler.
export function useProfile() {
  return useLiveData(profiliDinle, null);
}

// Kullanıcının rozetlerini dinler.
export function useBadges() {
  return useLiveData(rozetleriDinle, EMPTY);
}
