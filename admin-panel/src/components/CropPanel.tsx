import { collection, deleteDoc, doc, getDocs, setDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { db } from '../firebase';

type BasicInfo = {
  englishName: string;
  urduName: string;
  scientificName: string;
  family: string;
};

type CropDoc = {
  docId: string;
  id: string;
  name: string;
  season: 'rabi' | 'kharif';
  emoji: string;
  time?: string;
  water?: string;
  fertilizer?: string;
  diseases?: string;
  yield?: string;
  tip?: string;
  infoTitle?: string;
  intro?: string;
  basicInfo?: Partial<BasicInfo>;
  importance?: string[];
  climate?: string[];
  soil?: string[];
  stages?: string[];
  sowingTime?: string;
  harvestingTime?: string;
  commonDiseases?: string[];
  uses?: string[];
  nutrition?: string[];
  productionAreas?: string[];
  productionNote?: string;
};

type CropForm = {
  docId: string;
  id: string;
  name: string;
  season: 'rabi' | 'kharif';
  emoji: string;
  time: string;
  water: string;
  fertilizer: string;
  diseases: string;
  yield: string;
  tip: string;
  infoTitle: string;
  intro: string;
  englishName: string;
  urduName: string;
  scientificName: string;
  family: string;
  importance: string;
  climate: string;
  soil: string;
  stages: string;
  sowingTime: string;
  harvestingTime: string;
  commonDiseases: string;
  uses: string;
  nutrition: string;
  productionAreas: string;
  productionNote: string;
};

const defaultForm: CropForm = {
  docId: '',
  id: '',
  name: '',
  season: 'rabi',
  emoji: '🌾',
  time: '',
  water: '',
  fertilizer: '',
  diseases: '',
  yield: '',
  tip: '',
  infoTitle: '',
  intro: '',
  englishName: '',
  urduName: '',
  scientificName: '',
  family: '',
  importance: '',
  climate: '',
  soil: '',
  stages: '',
  sowingTime: '',
  harvestingTime: '',
  commonDiseases: '',
  uses: '',
  nutrition: '',
  productionAreas: '',
  productionNote: '',
};

function toLines(value: string): string[] {
  return value
    .split('\n')
    .map((x) => x.trim())
    .filter(Boolean);
}

function toText(value?: string[]): string {
  if (!value || value.length === 0) return '';
  return value.join('\n');
}

function buildPayload(form: CropForm) {
  const payload: Record<string, unknown> = {
    id: form.id.trim(),
    name: form.name.trim(),
    season: form.season,
    emoji: form.emoji.trim() || '🌿',
  };

  const simpleFields: Array<keyof CropForm> = ['time', 'water', 'fertilizer', 'diseases', 'yield', 'tip'];
  simpleFields.forEach((field) => {
    const value = form[field].trim();
    if (value) payload[field] = value;
  });

  if (form.infoTitle.trim()) payload.infoTitle = form.infoTitle.trim();
  if (form.intro.trim()) payload.intro = form.intro.trim();

  const basicInfo: Partial<BasicInfo> = {};
  if (form.englishName.trim()) basicInfo.englishName = form.englishName.trim();
  if (form.urduName.trim()) basicInfo.urduName = form.urduName.trim();
  if (form.scientificName.trim()) basicInfo.scientificName = form.scientificName.trim();
  if (form.family.trim()) basicInfo.family = form.family.trim();
  if (Object.keys(basicInfo).length) payload.basicInfo = basicInfo;

  const listFields: Array<[keyof CropForm, string]> = [
    ['importance', 'importance'],
    ['climate', 'climate'],
    ['soil', 'soil'],
    ['stages', 'stages'],
    ['commonDiseases', 'commonDiseases'],
    ['uses', 'uses'],
    ['nutrition', 'nutrition'],
    ['productionAreas', 'productionAreas'],
  ];
  listFields.forEach(([formKey, payloadKey]) => {
    const lines = toLines(form[formKey]);
    if (lines.length) payload[payloadKey] = lines;
  });

  if (form.sowingTime.trim()) payload.sowingTime = form.sowingTime.trim();
  if (form.harvestingTime.trim()) payload.harvestingTime = form.harvestingTime.trim();
  if (form.productionNote.trim()) payload.productionNote = form.productionNote.trim();

  return payload;
}

function toForm(crop: CropDoc): CropForm {
  return {
    docId: crop.docId || '',
    id: crop.id || '',
    name: crop.name || '',
    season: crop.season || 'rabi',
    emoji: crop.emoji || '🌿',
    time: crop.time || '',
    water: crop.water || '',
    fertilizer: crop.fertilizer || '',
    diseases: crop.diseases || '',
    yield: crop.yield || '',
    tip: crop.tip || '',
    infoTitle: crop.infoTitle || '',
    intro: crop.intro || '',
    englishName: crop.basicInfo?.englishName || '',
    urduName: crop.basicInfo?.urduName || '',
    scientificName: crop.basicInfo?.scientificName || '',
    family: crop.basicInfo?.family || '',
    importance: toText(crop.importance),
    climate: toText(crop.climate),
    soil: toText(crop.soil),
    stages: toText(crop.stages),
    sowingTime: crop.sowingTime || '',
    harvestingTime: crop.harvestingTime || '',
    commonDiseases: toText(crop.commonDiseases),
    uses: toText(crop.uses),
    nutrition: toText(crop.nutrition),
    productionAreas: toText(crop.productionAreas),
    productionNote: crop.productionNote || '',
  };
}

export default function CropPanel() {
  const [crops, setCrops] = useState<CropDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingDocId, setEditingDocId] = useState<string | null>(null);
  const [formData, setFormData] = useState<CropForm>(defaultForm);

  useEffect(() => {
    fetchCrops();
  }, []);

  const fetchCrops = async () => {
    try {
      const snap = await getDocs(collection(db, 'crops'));
      const data = snap.docs.map((x) => ({ docId: x.id, ...(x.data() as Omit<CropDoc, 'docId'>) }));
      data.sort((a, b) => (a.id || '').localeCompare(b.id || ''));
      setCrops(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching crops:', error);
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setFormData(defaultForm);
    setEditingDocId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const docId = formData.docId.trim() || formData.id.trim();
    if (!docId) {
      alert('Please enter Route ID / Doc ID');
      return;
    }
    try {
      const payload = buildPayload(formData);
      await setDoc(doc(db, 'crops', docId), payload, { merge: true });
      await fetchCrops();
      resetForm();
    } catch (error) {
      console.error('Error saving crop:', error);
    }
  };

  const handleDelete = async (docId: string) => {
    if (confirm('Are you sure?')) {
      try {
        await deleteDoc(doc(db, 'crops', docId));
        fetchCrops();
      } catch (error) {
        console.error('Error deleting crop:', error);
      }
    }
  };

  const handleEdit = (crop: CropDoc) => {
    setFormData(toForm(crop));
    setEditingDocId(crop.docId);
    setShowForm(true);
  };

  if (loading) return <div className="text-center py-8">Loading...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Crop Management</h2>
        <button
          onClick={() => {
            if (showForm) {
              resetForm();
            } else {
              setShowForm(true);
              setEditingDocId(null);
              setFormData(defaultForm);
            }
          }}
          className="btn-primary"
        >
          {showForm ? 'Cancel' : '+ Add Crop'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card mb-8 space-y-4">
          <h3 className="text-lg font-bold mb-4">{editingDocId ? 'Edit' : 'Add New'} Crop</h3>

          <div className="grid grid-cols-2 gap-4">
            <input
              type="text"
              name="docId"
              value={formData.docId}
              onChange={handleInputChange}
              placeholder="Route ID / Doc ID (e.g., r1)"
              className="form-input"
              required
            />
            <input
              type="text"
              name="id"
              value={formData.id}
              onChange={handleInputChange}
              placeholder="Crop ID (e.g., r1)"
              className="form-input"
              required
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="Crop Name"
              className="form-input"
              required
            />
            <select name="season" value={formData.season} onChange={handleInputChange} className="form-input">
              <option value="rabi">Rabi</option>
              <option value="kharif">Kharif</option>
            </select>
            <input
              type="text"
              name="emoji"
              value={formData.emoji}
              onChange={handleInputChange}
              placeholder="Emoji (e.g., 🌾)"
              className="form-input"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <input type="text" name="time" value={formData.time} onChange={handleInputChange} placeholder="Planting time" className="form-input" />
            <input type="text" name="water" value={formData.water} onChange={handleInputChange} placeholder="Water requirement" className="form-input" />
            <input type="text" name="fertilizer" value={formData.fertilizer} onChange={handleInputChange} placeholder="Fertilizer" className="form-input" />
            <input type="text" name="diseases" value={formData.diseases} onChange={handleInputChange} placeholder="Common diseases (short)" className="form-input" />
            <input type="text" name="yield" value={formData.yield} onChange={handleInputChange} placeholder="Yield" className="form-input" />
            <input type="text" name="tip" value={formData.tip} onChange={handleInputChange} placeholder="Tip" className="form-input" />
          </div>

          <h4 className="font-semibold text-gray-700 pt-2">Detailed Info (Optional, for Wheat-style screen)</h4>

          <input
            type="text"
            name="infoTitle"
            value={formData.infoTitle}
            onChange={handleInputChange}
            placeholder="Info title"
            className="form-input"
          />
          <textarea
            name="intro"
            value={formData.intro}
            onChange={handleInputChange}
            placeholder="Introduction paragraph"
            className="form-input"
            rows={3}
          />

          <div className="grid grid-cols-2 gap-4">
            <input type="text" name="englishName" value={formData.englishName} onChange={handleInputChange} placeholder="Basic info: English name" className="form-input" />
            <input type="text" name="urduName" value={formData.urduName} onChange={handleInputChange} placeholder="Basic info: Urdu name" className="form-input" />
            <input type="text" name="scientificName" value={formData.scientificName} onChange={handleInputChange} placeholder="Basic info: Scientific name" className="form-input" />
            <input type="text" name="family" value={formData.family} onChange={handleInputChange} placeholder="Basic info: Family" className="form-input" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <textarea name="importance" value={formData.importance} onChange={handleInputChange} placeholder="Importance (one line per point)" className="form-input" rows={4} />
            <textarea name="climate" value={formData.climate} onChange={handleInputChange} placeholder="Climate (one line per point)" className="form-input" rows={4} />
            <textarea name="soil" value={formData.soil} onChange={handleInputChange} placeholder="Soil requirements (one line per point)" className="form-input" rows={4} />
            <textarea name="stages" value={formData.stages} onChange={handleInputChange} placeholder="Growing stages (one line per stage)" className="form-input" rows={4} />
            <textarea name="commonDiseases" value={formData.commonDiseases} onChange={handleInputChange} placeholder="Common diseases (one line per point)" className="form-input" rows={4} />
            <textarea name="uses" value={formData.uses} onChange={handleInputChange} placeholder="Uses (one line per point)" className="form-input" rows={4} />
            <textarea name="nutrition" value={formData.nutrition} onChange={handleInputChange} placeholder="Nutrition (one line per point)" className="form-input" rows={4} />
            <textarea name="productionAreas" value={formData.productionAreas} onChange={handleInputChange} placeholder="Production areas (one line per area)" className="form-input" rows={4} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <input type="text" name="sowingTime" value={formData.sowingTime} onChange={handleInputChange} placeholder="Sowing time" className="form-input" />
            <input type="text" name="harvestingTime" value={formData.harvestingTime} onChange={handleInputChange} placeholder="Harvesting time" className="form-input" />
          </div>

          <textarea
            name="productionNote"
            value={formData.productionNote}
            onChange={handleInputChange}
            placeholder="Production note"
            className="form-input"
            rows={2}
          />

          <button type="submit" className="btn-primary w-full">
            {editingDocId ? 'Update' : 'Add'} Crop
          </button>
        </form>
      )}

      <div className="grid gap-4">
        {crops.map((crop) => (
          <div key={crop.docId} className="card flex justify-between items-start">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xl">{crop.emoji || '🌿'}</span>
                <h3 className="text-xl font-bold text-gray-800">{crop.name || crop.id}</h3>
                <span className="bg-green-100 text-green-800 text-xs px-3 py-1 rounded">{crop.season}</span>
                <span className="bg-gray-100 text-gray-700 text-xs px-3 py-1 rounded">doc: {crop.docId}</span>
              </div>
              <p className="text-gray-600 text-sm">
                <strong>ID:</strong> {crop.id || '-'} | <strong>Time:</strong> {crop.time || '-'} | <strong>Water:</strong> {crop.water || '-'}
              </p>
              {crop.infoTitle ? (
                <p className="text-gray-600 text-sm mt-1">
                  <strong>Detailed Mode:</strong> Yes ({crop.infoTitle})
                </p>
              ) : null}
            </div>
            <div className="flex gap-2 ml-4">
              <button onClick={() => handleEdit(crop)} className="btn-secondary text-sm">
                Edit
              </button>
              <button onClick={() => handleDelete(crop.docId)} className="btn-danger text-sm">
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
