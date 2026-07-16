import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';

export async function logActivity(adminEmail: string, action: string, details: string) {
  try {
    await addDoc(collection(db, 'activity_logs'), {
      adminEmail,
      action,
      details,
      timestamp: serverTimestamp(),
    });
  } catch (error) {
    console.error('Failed to log activity:', error);
  }
}
