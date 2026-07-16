import { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { collection, onSnapshot, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { logActivity } from '../utils/activityLogger';

interface Question {
  docId: string;
  userId: string;
  questionText: string;
  voiceRecordingUrl: string | null;
  status: 'pending' | 'answered';
  answer?: string;
  createdAt: any;
  answeredAt?: any;
}

export default function FarmerQuestions() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [activeTab, setActiveTab] = useState<'pending' | 'answered'>('pending');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editAnswerText, setEditAnswerText] = useState('');
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'questions'), (snapshot) => {
      setLoadError(null);
      const data: Question[] = [];
      snapshot.forEach((doc) => {
        data.push({ docId: doc.id, ...doc.data() } as Question);
      });
      
      data.sort((a, b) => {
        const timeA = a.createdAt?.seconds || 0;
        const timeB = b.createdAt?.seconds || 0;
        return timeB - timeA;
      });
      
      setQuestions(data);
    }, (error) => {
      console.error('Questions listener error:', error);
      setLoadError('Could not load questions. Check your internet connection or Firestore permissions.');
    });

    return () => unsubscribe();
  }, []);

  const handleAnswerChange = (questionId: string, val: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: val }));
  };

  const submitAnswer = async (q: Question) => {
    const answerText = answers[q.docId]?.trim();
    if (!answerText) return;

    try {
      await updateDoc(doc(db, 'questions', q.docId), {
        answer: answerText,
        status: 'answered',
        answeredAt: serverTimestamp(),
      });
      
      // Log Activity
      if (auth.currentUser?.email) {
        await logActivity(
          auth.currentUser.email,
          'Answered Question',
          `Answered question from user ${q.userId}`
        );
      }

      setAnswers((prev) => {
        const updated = { ...prev };
        delete updated[q.docId];
        return updated;
      });
    } catch (error) {
      console.error('Error submitting answer:', error);
      alert('Failed to submit answer.');
    }
  };

  const handleStartEdit = (q: Question) => {
    setEditingId(q.docId);
    setEditAnswerText(q.answer || '');
  };

  const saveEditedAnswer = async (q: Question) => {
    if (!editAnswerText.trim()) return;

    try {
      await updateDoc(doc(db, 'questions', q.docId), {
        answer: editAnswerText.trim(),
        answeredAt: serverTimestamp(),
      });

      // Log Activity
      if (auth.currentUser?.email) {
        await logActivity(
          auth.currentUser.email,
          'Edited Answer',
          `Edited answer for user ${q.userId}`
        );
      }

      setEditingId(null);
    } catch (error) {
      console.error('Error updating answer:', error);
      alert('Failed to update answer.');
    }
  };

  const filteredQuestions = questions.filter((q) => q.status === activeTab);

  const formatDate = (ts: any) => {
    if (!ts) return 'Unknown';
    if (ts.toDate) return ts.toDate().toLocaleString();
    if (ts.seconds) return new Date(ts.seconds * 1000).toLocaleString();
    return new Date(ts).toLocaleString();
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="flex justify-between items-center p-6 border-b border-gray-200">
        <h2 className="text-xl font-bold text-gray-800">Farmer Questions Manager</h2>
        
        <div className="flex bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setActiveTab('pending')}
            className={`px-4 py-2 rounded-md font-medium text-sm transition ${
              activeTab === 'pending'
                ? 'bg-orange-500 text-white shadow'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            ⏳ Pending ({questions.filter((q) => q.status === 'pending').length})
          </button>
          <button
            onClick={() => setActiveTab('answered')}
            className={`px-4 py-2 rounded-md font-medium text-sm transition ${
              activeTab === 'answered'
                ? 'bg-green-600 text-white shadow'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            ✅ Answered ({questions.filter((q) => q.status === 'answered').length})
          </button>
        </div>
      </div>

      <div className="p-6">
        {loadError && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {loadError}
          </div>
        )}

        {filteredQuestions.length === 0 ? (
          <div className="text-center py-12 text-gray-500 italic">
            No {activeTab} questions found.
          </div>
        ) : (
          <div className="space-y-6">
            {filteredQuestions.map((q) => (
              <div
                key={q.docId}
                className={`border rounded-xl p-5 transition ${
                  q.status === 'answered' ? 'border-green-100 bg-green-50/10' : 'border-orange-100 bg-orange-50/10'
                }`}
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <span className="bg-gray-100 text-gray-800 text-xs px-2.5 py-1 rounded-full font-bold">
                      CNIC: {q.userId}
                    </span>
                    {q.voiceRecordingUrl && (
                      <span className="ml-2 bg-blue-100 text-blue-800 text-xs px-2.5 py-1 rounded-full font-bold">
                        🎙️ Voice Recording
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-gray-500 font-medium bg-white px-2 py-1 rounded border border-gray-100">
                    {formatDate(q.createdAt)}
                  </span>
                </div>

                <p className="text-gray-900 text-lg font-medium mb-3">{q.questionText}</p>

                {q.voiceRecordingUrl && (
                  <div className="mb-4 bg-white p-3 rounded-lg border border-gray-200">
                    <p className="text-xs text-gray-500 mb-2 font-semibold uppercase tracking-wider">🎙️ Play Audio</p>
                    <audio src={q.voiceRecordingUrl} controls className="w-full h-10" />
                  </div>
                )}

                {q.status === 'pending' ? (
                  <div className="mt-4">
                    <textarea
                      rows={3}
                      className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none resize-y"
                      placeholder="Write expert answer here..."
                      value={answers[q.docId] || ''}
                      onChange={(e) => handleAnswerChange(q.docId, e.target.value)}
                    />
                    <div className="flex justify-end mt-3">
                      <button
                        onClick={() => submitAnswer(q)}
                        disabled={!answers[q.docId]?.trim()}
                        className="px-5 py-2 text-sm font-semibold rounded-lg text-white bg-orange-500 hover:bg-orange-600 disabled:opacity-50 transition shadow-sm"
                      >
                        🚀 Send Answer
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 border-t pt-4 border-green-100">
                    {editingId === q.docId ? (
                      <div>
                        <textarea
                          rows={3}
                          className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                          value={editAnswerText}
                          onChange={(e) => setEditAnswerText(e.target.value)}
                        />
                        <div className="flex justify-end gap-2 mt-3">
                          <button
                            onClick={() => setEditingId(null)}
                            className="px-4 py-2 text-sm font-semibold rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => saveEditedAnswer(q)}
                            className="px-4 py-2 text-sm font-semibold rounded-lg text-white bg-green-600 hover:bg-green-700 transition shadow-sm"
                          >
                            Save Changes
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-white p-4 rounded-lg border border-green-50">
                        <div className="flex justify-between items-start mb-2">
                          <span className="text-xs font-bold text-green-700 uppercase tracking-wide flex items-center gap-1">
                            <span>💡</span> Expert Response
                          </span>
                          <button
                            onClick={() => handleStartEdit(q)}
                            className="text-xs text-blue-600 hover:text-blue-800 underline font-medium"
                          >
                            Edit Answer
                          </button>
                        </div>
                        <p className="text-gray-800 text-sm whitespace-pre-line leading-relaxed">
                          {q.answer}
                        </p>
                        <p className="text-[10px] text-gray-400 mt-2 text-right">
                          Answered at: {formatDate(q.answeredAt)}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
