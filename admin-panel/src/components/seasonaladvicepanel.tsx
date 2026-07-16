import { addDoc, collection, deleteDoc, doc, getDocs, updateDoc } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { db } from '../firebase';

interface Advice {
  id: number;
  title: string;
  season: string;
  crops: string;
  action: string;
  icon: string;
}

export default function SeasonalAdvicePanel() {
  const [advice, setAdvice] = useState<Advice[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState<Advice>({
    id: 0,
    title: '',
    season: '',
    crops: '',
    action: '',
    icon: '🌾'
  });

  useEffect(() => {
    fetchAdvice();
  }, []);

  const fetchAdvice = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'seasonal_advice'));
      const data = querySnapshot.docs.map(doc => ({ docId: doc.id, ...doc.data() })) as any[];
      setAdvice(data.sort((a, b) => a.id - b.id));
      setLoading(false);
    } catch (error) {
      console.error('Error fetching advice:', error);
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'id' ? parseInt(value) : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateDoc(doc(db, 'seasonal_advice', editingId), formData as any);
      } else {
        const newId = Math.max(...advice.map(a => a.id), 0) + 1;
        await addDoc(collection(db, 'seasonal_advice'), { ...formData, id: newId });
      }
      setFormData({ id: 0, title: '', season: '', crops: '', action: '', icon: '🌾' });
      setEditingId(null);
      setShowForm(false);
      fetchAdvice();
    } catch (error) {
      console.error('Error saving advice:', error);
    }
  };

  const handleDelete = async (docId: string) => {
    if (confirm('Are you sure?')) {
      try {
        await deleteDoc(doc(db, 'seasonal_advice', docId));
        fetchAdvice();
      } catch (error) {
        console.error('Error deleting advice:', error);
      }
    }
  };

  const handleEdit = (adviceItem: any) => {
    setFormData(adviceItem);
    setEditingId(adviceItem.docId);
    setShowForm(true);
  };

  if (loading) return <div className="text-center py-8">Loading...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Seasonal Advice Management</h2>
        <button
          onClick={() => {
            setShowForm(!showForm);
            setEditingId(null);
            setFormData({ id: 0, title: '', season: '', crops: '', action: '', icon: '🌾' });
          }}
          className="btn-primary"
        >
          {showForm ? 'Cancel' : '+ Add Advice'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card mb-8 space-y-4">
          <h3 className="text-lg font-bold mb-4">{editingId ? 'Edit' : 'Add New'} Seasonal Advice</h3>
          
          <div className="grid grid-cols-2 gap-4">
            <input
              type="number"
              name="id"
              value={formData.id}
              onChange={handleInputChange}
              placeholder="ID"
              className="form-input"
              required
            />
            <input
              type="text"
              name="icon"
              value={formData.icon}
              onChange={handleInputChange}
              placeholder="Icon (e.g., 🌾)"
              className="form-input"
              required
            />
          </div>

          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleInputChange}
            placeholder="Title"
            className="form-input"
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <input
              type="text"
              name="season"
              value={formData.season}
              onChange={handleInputChange}
              placeholder="Season (e.g., Rabi)"
              className="form-input"
              required
            />
            <input
              type="text"
              name="crops"
              value={formData.crops}
              onChange={handleInputChange}
              placeholder="Crops (e.g., Wheat, Chickpea)"
              className="form-input"
              required
            />
          </div>

          <textarea
            name="action"
            value={formData.action}
            onChange={handleInputChange}
            placeholder="Recommended Action"
            className="form-input"
            rows={3}
            required
          />

          <button type="submit" className="btn-primary w-full">
            {editingId ? 'Update' : 'Add'} Advice
          </button>
        </form>
      )}

      <div className="grid gap-4">
        {advice.map((adviceItem: any) => (
          <div key={adviceItem.docId} className="card flex justify-between items-start">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">{adviceItem.icon}</span>
                <h3 className="text-xl font-bold text-gray-800">{adviceItem.title}</h3>
                <span className="bg-blue-100 text-blue-800 text-xs px-3 py-1 rounded">
                  {adviceItem.season}
                </span>
              </div>
              <p className="text-gray-600 mb-2"><strong>Crops:</strong> {adviceItem.crops}</p>
              <p className="text-gray-600"><strong>Action:</strong> {adviceItem.action}</p>
            </div>
            <div className="flex gap-2 ml-4">
              <button
                onClick={() => handleEdit(adviceItem)}
                className="btn-secondary text-sm"
              >
                Edit
              </button>
              <button
                onClick={() => handleDelete(adviceItem.docId)}
                className="btn-danger text-sm"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}