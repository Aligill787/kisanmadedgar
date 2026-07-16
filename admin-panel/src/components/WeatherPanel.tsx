import { collection, doc, getDocs, updateDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { db } from '../firebase';

export default function WeatherPanel() {
  const [weatherTips, setWeatherTips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingPoints, setEditingPoints] = useState<string[]>([]);

  useEffect(() => {
    fetchWeatherTips();
  }, []);

  const fetchWeatherTips = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'weather_tips'));
      const data = querySnapshot.docs.map(doc => ({ docId: doc.id, ...doc.data() })) as any[];
      setWeatherTips(data.sort((a, b) => a.id - b.id));
      setLoading(false);
    } catch (error) {
      console.error('Error fetching weather tips:', error);
      setLoading(false);
    }
  };

  const handleEditPoints = (id: string, points: string[]) => {
    setEditingId(id);
    setEditingPoints([...points]);
  };

  const handleUpdatePoints = async (id: string) => {
    try {
      await updateDoc(doc(db, 'weather_tips', id), { points: editingPoints });
      setEditingId(null);
      fetchWeatherTips();
    } catch (error) {
      console.error('Error updating:', error);
    }
  };

  const handlePointChange = (index: number, value: string) => {
    const newPoints = [...editingPoints];
    newPoints[index] = value;
    setEditingPoints(newPoints);
  };

  const handleAddPoint = () => {
    setEditingPoints([...editingPoints, '']);
  };

  const handleRemovePoint = (index: number) => {
    setEditingPoints(editingPoints.filter((_, i) => i !== index));
  };

  if (loading) return <div className="text-center py-8">Loading...</div>;

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Weather Tips Management</h2>
      
      <div className="grid gap-4">
        {weatherTips.map((tip: any) => (
          <div key={tip.docId} className="card">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-bold text-gray-800">{tip.icon} {tip.category}</h3>
              </div>
              {editingId !== tip.docId && (
                <button
                  onClick={() => handleEditPoints(tip.docId, tip.points)}
                  className="btn-secondary text-sm"
                >
                  Edit
                </button>
              )}
            </div>

            {editingId === tip.docId ? (
              <div className="space-y-3">
                {editingPoints.map((point, idx) => (
                  <div key={idx} className="flex gap-2">
                    <textarea
                      value={point}
                      onChange={(e) => handlePointChange(idx, e.target.value)}
                      className="form-input flex-1"
                      rows={2}
                    />
                    <button
                      onClick={() => handleRemovePoint(idx)}
                      className="btn-danger"
                    >
                      Remove
                    </button>
                  </div>
                ))}
                <button
                  onClick={handleAddPoint}
                  className="btn-secondary w-full"
                >
                  + Add Point
                </button>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleUpdatePoints(tip.docId)}
                    className="btn-primary flex-1"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setEditingId(null)}
                    className="btn-secondary flex-1"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <ul className="space-y-2">
                {tip.points?.map((point: string, idx: number) => (
                  <li key={idx} className="text-gray-700 flex items-start">
                    <span className="mr-2">•</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
