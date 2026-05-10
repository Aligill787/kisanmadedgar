import { addDoc, collection, deleteDoc, doc, getDocs, updateDoc } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { db } from '../firebase';

interface Disease {
  id: number;
  crop: string;
  name: string;
  symptoms: string;
  solution: string;
  severity: string;
  color: string;
}

export default function DiseasesPanel() {
  const [diseases, setDiseases] = useState<Disease[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState<Disease>({
    id: 0,
    crop: '',
    name: '',
    symptoms: '',
    solution: '',
    severity: 'Medium',
    color: '#FF5252'
  });

  useEffect(() => {
    fetchDiseases();
  }, []);

  const fetchDiseases = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'diseases'));
      const data = querySnapshot.docs.map(doc => ({ docId: doc.id, ...doc.data() })) as any[];
      setDiseases(data.sort((a, b) => a.id - b.id));
      setLoading(false);
    } catch (error) {
      console.error('Error fetching diseases:', error);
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
        const diseaseIndex = diseases.findIndex(d => d.docId === editingId);
        await updateDoc(doc(db, 'diseases', editingId), formData);
      } else {
        const newId = Math.max(...diseases.map(d => d.id), 0) + 1;
        await addDoc(collection(db, 'diseases'), { ...formData, id: newId });
      }
      setFormData({ id: 0, crop: '', name: '', symptoms: '', solution: '', severity: 'Medium', color: '#FF5252' });
      setEditingId(null);
      setShowForm(false);
      fetchDiseases();
    } catch (error) {
      console.error('Error saving disease:', error);
    }
  };

  const handleDelete = async (docId: string) => {
    if (confirm('Are you sure?')) {
      try {
        await deleteDoc(doc(db, 'diseases', docId));
        fetchDiseases();
      } catch (error) {
        console.error('Error deleting disease:', error);
      }
    }
  };

  const handleEdit = (disease: any) => {
    setFormData(disease);
    setEditingId(disease.docId);
    setShowForm(true);
  };

  if (loading) return <div className="text-center py-8">Loading...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Disease Management</h2>
        <button
          onClick={() => {
            setShowForm(!showForm);
            setEditingId(null);
            setFormData({ id: 0, crop: '', name: '', symptoms: '', solution: '', severity: 'Medium', color: '#FF5252' });
          }}
          className="btn-primary"
        >
          {showForm ? 'Cancel' : '+ Add Disease'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card mb-8 space-y-4">
          <h3 className="text-lg font-bold mb-4">{editingId ? 'Edit' : 'Add New'} Disease</h3>
          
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
              name="crop"
              value={formData.crop}
              onChange={handleInputChange}
              placeholder="Crop (e.g., Wheat)"
              className="form-input"
              required
            />
          </div>

          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            placeholder="Disease Name"
            className="form-input"
            required
          />

          <textarea
            name="symptoms"
            value={formData.symptoms}
            onChange={handleInputChange}
            placeholder="Symptoms"
            className="form-input"
            rows={3}
            required
          />

          <textarea
            name="solution"
            value={formData.solution}
            onChange={handleInputChange}
            placeholder="Recommended Solution"
            className="form-input"
            rows={3}
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <select
              name="severity"
              value={formData.severity}
              onChange={handleInputChange}
              className="form-input"
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
              <option>Critical</option>
            </select>
            <input
              type="color"
              name="color"
              value={formData.color}
              onChange={handleInputChange}
              className="form-input"
            />
          </div>

          <button type="submit" className="btn-primary w-full">
            {editingId ? 'Update' : 'Add'} Disease
          </button>
        </form>
      )}

      <div className="grid gap-4">
        {diseases.map((disease: any) => (
          <div key={disease.docId} className="card flex justify-between items-start">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <div
                  className="w-4 h-4 rounded"
                  style={{ backgroundColor: disease.color }}
                />
                <h3 className="text-xl font-bold text-gray-800">{disease.name}</h3>
                <span className="bg-green-100 text-green-800 text-xs px-3 py-1 rounded">
                  {disease.crop}
                </span>
              </div>
              <p className="text-gray-600 mb-2"><strong>Symptoms:</strong> {disease.symptoms}</p>
              <p className="text-gray-600"><strong>Solution:</strong> {disease.solution}</p>
              <div className="mt-2 flex gap-2">
                <span className="text-xs bg-yellow-100 px-2 py-1 rounded">{disease.severity}</span>
              </div>
            </div>
            <div className="flex gap-2 ml-4">
              <button
                onClick={() => handleEdit(disease)}
                className="btn-secondary text-sm"
              >
                Edit
              </button>
              <button
                onClick={() => handleDelete(disease.docId)}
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
