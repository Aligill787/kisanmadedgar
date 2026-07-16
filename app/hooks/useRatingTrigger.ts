// app/hooks/useRatingTrigger.ts
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../../lib/AuthContext'; // corrected import path

/**
 * Hook to determine whether to show the rating modal for a given task.
 * It checks AsyncStorage for a flag `${userId}:${task}` to ensure one rating per user per task.
 */
export const useRatingTrigger = (task: string) => {
  const { currentCnic } = useAuth();
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const checkRating = async () => {
      if (!currentCnic) return;
      const key = `${currentCnic}:${task}`;
      const already = await AsyncStorage.getItem(key);
      if (!already) {
        // Show modal after a brief delay so UI is rendered
        setTimeout(() => setShowModal(true), 1000);
      }
    };
    checkRating();
  }, [currentCnic, task]);

  const onClose = async () => {
    if (currentCnic) {
      const key = `${currentCnic}:${task}`;
      await AsyncStorage.setItem(key, 'rated');
    }
    setShowModal(false);
  };

  return { showModal, onClose };
};
