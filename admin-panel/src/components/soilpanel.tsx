import { collection, doc, getDocs, updateDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { db } from '../firebase';

export default function SoilPanel() {
  const [soilTips, setSoilTips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTips, setEditingTips] = useState<string[]>([]);

  useEffect(() => {
    fetchSoilTips();
  }, []);

  const fetchSoilTips = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'soil_tips'));
      const data = querySnapshot.docs.map(doc => ({ docId: doc.id, ...doc.data() })) as any[];
      setSoilTips(data.sort((a, b) => a.id - b.id));
      setLoading(false);
    } catch (error) {
      console.error('Error fetching soil tips:', error);
      setLoading(false);
    }
  };

  const handleEditTips = (id: string, tips: string[]) => {
    setEditingId(id);
    setEditingTips([...tips]);
  };

  const handleUpdateTips = async (id: string) => {
    try {
      await updateDoc(doc(db, 'soil_tips', id), { tips: editingTips });
      setEditingId(null);
      fetchSoilTips();
    } catch (error) {
      console.error('Error updating:', error);
    }
  };

  const handleTipChange = (index: number, value: string) => {
    const newTips = [...editingTips];
    newTips[index] = value;
    setEditingTips(newTips);
  };

  const handleAddTip = () => {
    setEditingTips([...editingTips, '']);
  };

  const handleRemoveTip = (index: number) => {
    setEditingTips(editingTips.filter((_, i) => i !== index));
  };

  if (loading) return <div className="text-center py-8">Loading...</div>;

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Soil Tips Management</h2>
      
      <div className="grid gap-4">
        {soilTips.map((tip: any) => (
          <div key={tip.docId} className="card">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-bold text-gray-800">{tip.icon} {tip.name}</h3>
              </div>
              {editingId !== tip.docId && (
                <button
                  onClick={() => handleEditTips(tip.docId, tip.tips)}
                  className="btn-secondary text-sm"
                >
                  Edit
                </button>
              )}
            </div>

            {editingId === tip.docId ? (
              <div className="space-y-3">
                {editingTips.map((tipText, idx) => (
                  <div key={idx} className="flex gap-2">
                    <textarea
                      value={tipText}
                      onChange={(e) => handleTipChange(idx, e.target.value)}
                      className="form-input flex-1"
                      rows={2}
                    />
                    <button
                      onClick={() => handleRemoveTip(idx)}
                      className="btn-danger"
                    >
                      Remove
                    </button>
                  </div>
                ))}
                <button
                  onClick={handleAddTip}
                  className="btn-secondary w-full"
                >
                  + Add Tip
                </button>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleUpdateTips(tip.docId)}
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
                {tip.tips?.map((tipText: string, idx: number) => (
                  <li key={idx} className="text-gray-700 flex items-start">
                    <span className="mr-2">•</span>
                    <span>{tipText}</span>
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