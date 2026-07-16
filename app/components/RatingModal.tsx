// app/components/RatingModal.tsx
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Modal, Alert } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useTranslation } from '../../context/LanguageContext';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase'; // corrected path

interface RatingModalProps {
  visible: boolean;
  onClose: () => void;
  userId: string; // authenticated user ID
  task: string; // description of the task that triggered rating (e.g., 'Disease Detection')
}

export const RatingModal: React.FC<RatingModalProps> = ({ visible, onClose, userId, task }) => {
  const { t } = useTranslation();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (rating === 0) {
      Alert.alert(t('ratingSelectPrompt') ?? 'Please select a rating');
      return;
    }
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'app_feedback'), {
        userId,
        task,
        rating,
        comment,
        createdAt: serverTimestamp(),
      });
      Alert.alert(t('ratingThankYou') ?? 'Thank you for your feedback!');
      onClose();
    } catch (e) {
      console.error('Feedback submit error', e);
      Alert.alert(t('ratingSubmitError') ?? 'Failed to submit feedback');
    } finally {
      setSubmitting(false);
    }
  };

  const stars = Array.from({ length: 5 }, (_, i) => i + 1);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.title}>{t('ratingTitle') ?? 'Rate the Experience'}</Text>
          <View style={styles.starsRow}>
            {stars.map((s) => (
              <TouchableOpacity key={s} onPress={() => setRating(s)} disabled={submitting}>
                <FontAwesome
                  name={s <= rating ? 'star' : 'star-o'}
                  size={32}
                  color={s <= rating ? '#FFD700' : '#CCCCCC'}
                />
              </TouchableOpacity>
            ))}
          </View>
          <TextInput
            style={styles.input}
            placeholder={t('ratingCommentPlaceholder') ?? 'Leave a comment (optional)'}
            multiline
            numberOfLines={3}
            value={comment}
            onChangeText={setComment}
            editable={!submitting}
          />
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.button} onPress={onClose} disabled={submitting}>
              <Text style={styles.buttonText}>{t('ratingCancel') ?? 'Cancel'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.button, styles.submitButton]} onPress={submit} disabled={submitting}>
              <Text style={styles.buttonText}>{t('ratingSubmit') ?? 'Submit'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: '85%',
    backgroundColor: '#1e1e1e',
    borderRadius: 12,
    padding: 20,
    // glassmorphism effect
    // Note: React Native doesn't support CSS backdropFilter directly; using semi‑transparent background for effect
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 12,
    textAlign: 'center',
  },
  starsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginVertical: 8,
  },
  input: {
    backgroundColor: '#2a2a2a',
    color: '#fff',
    borderRadius: 8,
    padding: 10,
    marginTop: 12,
    textAlignVertical: 'top',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  button: {
    flex: 1,
    paddingVertical: 10,
    marginHorizontal: 5,
    backgroundColor: '#444',
    borderRadius: 6,
    alignItems: 'center',
  },
  submitButton: {
    backgroundColor: '#1565c0',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '500',
  },
});
