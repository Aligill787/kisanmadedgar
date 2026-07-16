import { collection, deleteDoc, doc, getDocs, updateDoc, setDoc, writeBatch } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { db } from '../firebase';
import { staticDiseases, DISEASE_IMAGE_URLS } from '../data/allDiseases';

interface FirebaseDisease {
  docId?: string;
  id: string;
  crop: string;
  nameEnglish: string;
  nameUrdu: string;
  causalOrganism: string;
  causalOrganismUrdu?: string;
  yieldLoss: string;
  yieldLossUrdu?: string;
  symptoms: string[];
  symptomsUrdu?: string[];
  organicRemedy?: string;
  organicRemedyUrdu?: string;
  preventionTips?: string[];
  preventionTipsUrdu?: string[];
  chemicalSolutions?: {
    productName: string;
    activeIngredient: string;
    dosage: string;
    priceRange: string;
    timing: string;
    applicationMethod: string;
  }[];
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  color: string;
  isCustom?: boolean;
}

export default function DiseasesPanel() {
  const [diseases, setDiseases] = useState<FirebaseDisease[]>([]);
  const [loading, setLoading] = useState(true);
  const [seedingText, setSeedingText] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    id: '',
    crop: '',
    nameEnglish: '',
    nameUrdu: '',
    causalOrganism: '',
    causalOrganismUrdu: '',
    yieldLoss: '',
    yieldLossUrdu: '',
    symptoms: '',
    symptomsUrdu: '',
    organicRemedy: '',
    organicRemedyUrdu: '',
    preventionTips: '',
    preventionTipsUrdu: '',
    primaryProduct: '',
    primaryDosage: '',
    severity: 'Medium' as 'Low' | 'Medium' | 'High' | 'Critical',
    color: '#FF5252',
    isCustom: true
  });

  const [activeTab, setActiveTab] = useState<'All' | 'Wheat' | 'Cotton' | 'Rice'>('All');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchFirebaseDiseases();
  }, []);

  const fetchFirebaseDiseases = async () => {
    try {
      setLoading(true);
      const querySnapshot = await getDocs(collection(db, 'diseases'));
      let data = querySnapshot.docs.map(doc => ({ docId: doc.id, ...doc.data() })) as FirebaseDisease[];

      // Seeding check: If there are less than 60 diseases in Firestore, upload the remaining static ones!
      if (querySnapshot.size < 60) {
        setSeedingText(`Seeding database: Only ${querySnapshot.size} diseases found. Populating static library (60)...`);
        
        const batch = writeBatch(db);
        let writesCount = 0;

        staticDiseases.forEach((sd) => {
          // Check if this disease is already present by checking id
          const exists = data.some(fd => fd.id === sd.id || fd.docId === sd.id);
          if (!exists) {
            const docRef = doc(db, 'diseases', sd.id);
            batch.set(docRef, {
              id: sd.id,
              crop: sd.crop,
              nameEnglish: sd.nameEnglish,
              nameUrdu: sd.nameUrdu,
              causalOrganism: sd.causalOrganism,
              causalOrganismUrdu: sd.nameUrdu ? `${sd.nameUrdu} کا سبب` : '',
              yieldLoss: sd.yieldLoss,
              yieldLossUrdu: sd.yieldLoss,
              symptoms: sd.symptoms,
              symptomsUrdu: sd.symptomsUrdu || [],
              organicRemedy: 'Neem extract / Organic methods',
              organicRemedyUrdu: 'نیم کا عرق اور نامیاتی طریقے',
              preventionTips: ['Use certified seed', 'Rotate crops'],
              preventionTipsUrdu: ['تصدیق شدہ بیج استعمال کریں', 'فصلیں بدل کر بوئیں'],
              chemicalSolutions: [{
                productName: sd.primaryProduct,
                activeIngredient: '',
                dosage: sd.primaryDosage,
                priceRange: '',
                timing: 'At first sight',
                applicationMethod: 'Foliar spray'
              }],
              severity: sd.severity,
              color: sd.crop === 'Wheat' ? '#F59E0B' : sd.crop === 'Cotton' ? '#3B82F6' : '#10B981',
              infectedImageUrl: DISEASE_IMAGE_URLS[sd.id] || '',
              isCustom: false
            });
            writesCount++;
          }
        });

        if (writesCount > 0) {
          await batch.commit();
          const freshSnapshot = await getDocs(collection(db, 'diseases'));
          data = freshSnapshot.docs.map(doc => ({ docId: doc.id, ...doc.data() })) as FirebaseDisease[];
        }
      }

      // Back-fill infectedImageUrl for existing documents that are missing it
      const missingImageDocs = data.filter(d => !(d as any).infectedImageUrl);
      if (missingImageDocs.length > 0) {
        const patchBatch = writeBatch(db);
        missingImageDocs.forEach(d => {
          const url = DISEASE_IMAGE_URLS[d.id] || '';
          if (url) {
            const docRef = doc(db, 'diseases', d.docId || d.id);
            patchBatch.update(docRef, { infectedImageUrl: url });
          }
        });
        await patchBatch.commit();
        // Refresh data with updated image URLs
        const patchedSnapshot = await getDocs(collection(db, 'diseases'));
        data = patchedSnapshot.docs.map(doc => ({ docId: doc.id, ...doc.data() })) as FirebaseDisease[];
      }

      // Remove any custom/unknown diseases — keep only the 60 canonical ones
      const knownIds = new Set(staticDiseases.map(sd => sd.id));
      const customDocs = data.filter(d => !knownIds.has(d.id));
      if (customDocs.length > 0) {
        const deleteBatch = writeBatch(db);
        customDocs.forEach(d => {
          const docRef = doc(db, 'diseases', d.docId || d.id);
          deleteBatch.delete(docRef);
        });
        await deleteBatch.commit();
        data = data.filter(d => knownIds.has(d.id));
      }

      // Safe Sorting: avoid undefined field access crashes
      data.sort((a, b) => {
        const cropA = a.crop || '';
        const cropB = b.crop || '';
        const cropCompare = cropA.localeCompare(cropB);
        if (cropCompare !== 0) return cropCompare;

        const nameA = a.nameEnglish || (a as any).name || '';
        const nameB = b.nameEnglish || (b as any).name || '';
        return nameA.localeCompare(nameB);
      });

      setDiseases(data);
      setSeedingText('');
      setLoading(false);
    } catch (error) {
      console.error('Error fetching/seeding diseases:', error);
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const resetForm = () => {
    setFormData({
      id: '',
      crop: '',
      nameEnglish: '',
      nameUrdu: '',
      causalOrganism: '',
      causalOrganismUrdu: '',
      yieldLoss: '',
      yieldLossUrdu: '',
      symptoms: '',
      symptomsUrdu: '',
      organicRemedy: '',
      organicRemedyUrdu: '',
      preventionTips: '',
      preventionTipsUrdu: '',
      primaryProduct: '',
      primaryDosage: '',
      severity: 'Medium',
      color: '#FF5252',
      isCustom: true
    });
    setEditingId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const generatedId = formData.id || `${formData.crop.toLowerCase().replace(/\s+/g, '_')}_${formData.nameEnglish.toLowerCase().replace(/\s+/g, '_')}`;
      
      const payload: FirebaseDisease = {
        id: generatedId,
        crop: formData.crop,
        nameEnglish: formData.nameEnglish,
        nameUrdu: formData.nameUrdu,
        causalOrganism: formData.causalOrganism,
        causalOrganismUrdu: formData.causalOrganismUrdu,
        yieldLoss: formData.yieldLoss,
        yieldLossUrdu: formData.yieldLossUrdu,
        symptoms: formData.symptoms.split('\n').map(s => s.trim()).filter(Boolean),
        symptomsUrdu: formData.symptomsUrdu.split('\n').map(s => s.trim()).filter(Boolean),
        organicRemedy: formData.organicRemedy,
        organicRemedyUrdu: formData.organicRemedyUrdu,
        preventionTips: formData.preventionTips.split('\n').map(s => s.trim()).filter(Boolean),
        preventionTipsUrdu: formData.preventionTipsUrdu.split('\n').map(s => s.trim()).filter(Boolean),
        chemicalSolutions: formData.primaryProduct ? [{
          productName: formData.primaryProduct,
          activeIngredient: '',
          dosage: formData.primaryDosage,
          priceRange: '',
          timing: 'At disease first sight',
          applicationMethod: 'Foliar spray'
        }] : [],
        severity: formData.severity,
        color: formData.color,
        isCustom: formData.isCustom
      };

      if (editingId) {
        await updateDoc(doc(db, 'diseases', editingId), payload as any);
      } else {
        await setDoc(doc(db, 'diseases', generatedId), payload);
      }

      resetForm();
      setShowForm(false);
      fetchFirebaseDiseases();
    } catch (error) {
      console.error('Error saving disease:', error);
    }
  };

  const handleDelete = async (docId: string, name: string) => {
    if (confirm(`Are you sure you want to delete "${name}"? This will remove it from the mobile app as well.`)) {
      try {
        await deleteDoc(doc(db, 'diseases', docId));
        fetchFirebaseDiseases();
      } catch (error) {
        console.error('Error deleting disease:', error);
      }
    }
  };

  const handleEdit = (disease: FirebaseDisease) => {
    setFormData({
      id: disease.id || '',
      crop: disease.crop || '',
      nameEnglish: disease.nameEnglish || (disease as any).name || '',
      nameUrdu: disease.nameUrdu || '',
      causalOrganism: disease.causalOrganism || '',
      causalOrganismUrdu: disease.causalOrganismUrdu || '',
      yieldLoss: disease.yieldLoss || '',
      yieldLossUrdu: disease.yieldLossUrdu || '',
      symptoms: Array.isArray(disease.symptoms) 
        ? disease.symptoms.join('\n') 
        : (typeof disease.symptoms === 'string' ? disease.symptoms : ''),
      symptomsUrdu: Array.isArray(disease.symptomsUrdu) 
        ? disease.symptomsUrdu.join('\n') 
        : (typeof disease.symptomsUrdu === 'string' ? disease.symptomsUrdu : ''),
      organicRemedy: disease.organicRemedy || '',
      organicRemedyUrdu: disease.organicRemedyUrdu || '',
      preventionTips: Array.isArray(disease.preventionTips) 
        ? disease.preventionTips.join('\n') 
        : (typeof disease.preventionTips === 'string' ? disease.preventionTips : ''),
      preventionTipsUrdu: Array.isArray(disease.preventionTipsUrdu) 
        ? disease.preventionTipsUrdu.join('\n') 
        : (typeof disease.preventionTipsUrdu === 'string' ? disease.preventionTipsUrdu : ''),
      primaryProduct: disease.chemicalSolutions?.[0]?.productName || (disease as any).solution || '',
      primaryDosage: disease.chemicalSolutions?.[0]?.dosage || '',
      severity: disease.severity || 'Medium',
      color: disease.color || '#FF5252',
      isCustom: disease.isCustom !== false
    });
    setEditingId(disease.docId || disease.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Stats calculation
  const totalCount = diseases.length;
  const wheatCount = diseases.filter(d => d.crop && d.crop.toLowerCase() === 'wheat').length;
  const cottonCount = diseases.filter(d => d.crop && d.crop.toLowerCase() === 'cotton').length;
  const riceCount = diseases.filter(d => d.crop && d.crop.toLowerCase() === 'rice').length;
  const customCount = diseases.filter(d => d.isCustom !== false).length;
  const builtInCount = totalCount - customCount;

  // Filtered diseases
  const filteredDiseases = diseases.filter(d => {
    const crop = d.crop || '';
    const matchesTab = activeTab === 'All' || crop.toLowerCase() === activeTab.toLowerCase();
    const term = searchTerm.trim().toLowerCase();
    if (!term) return matchesTab;

    const nameEng = d.nameEnglish || (d as any).name || '';
    const nameUr = d.nameUrdu || '';
    const causal = d.causalOrganism || '';
    const product = d.chemicalSolutions?.[0]?.productName || (d as any).solution || '';
    
    const syms = Array.isArray(d.symptoms) 
      ? d.symptoms 
      : (typeof d.symptoms === 'string' ? [d.symptoms] : []);

    const matchesSearch =
      nameEng.toLowerCase().includes(term) ||
      nameUr.toLowerCase().includes(term) ||
      crop.toLowerCase().includes(term) ||
      causal.toLowerCase().includes(term) ||
      product.toLowerCase().includes(term) ||
      syms.some(s => s.toLowerCase().includes(term));

    return matchesTab && matchesSearch;
  });

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'Critical':
        return <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-red-100 text-red-800 border border-red-200">Critical</span>;
      case 'High':
        return <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-orange-100 text-orange-800 border border-orange-200">High</span>;
      case 'Medium':
        return <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800 border border-yellow-200">Medium</span>;
      case 'Low':
      default:
        return <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-green-100 text-green-800 border border-green-200">Low</span>;
    }
  };

  const getCropBadge = (crop: string) => {
    if (!crop) return <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-gray-100 text-gray-800 border border-gray-200">N/A</span>;
    switch (crop.toLowerCase()) {
      case 'wheat':
        return <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-amber-100 text-amber-800 border border-amber-200">Wheat</span>;
      case 'cotton':
        return <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-blue-100 text-blue-800 border border-blue-200">Cotton</span>;
      case 'rice':
        return <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">Rice</span>;
      default:
        return <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-gray-100 text-gray-800 border border-gray-200">{crop}</span>;
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12 space-y-4">
        <div className="text-gray-600 text-lg font-medium">Loading Disease Panel...</div>
        {seedingText && <div className="text-sm text-green-600 animate-pulse">{seedingText}</div>}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card flex items-center justify-between p-4 bg-gradient-to-br from-green-50 to-white hover:shadow-lg transition duration-200">
          <div>
            <p className="text-sm font-semibold text-gray-500 uppercase">Total Diseases</p>
            <p className="text-3xl font-bold text-green-700">{totalCount}</p>
            <p className="text-xs text-gray-400 mt-1">{builtInCount} Built-in + {customCount} Custom</p>
          </div>
          <div className="p-3 bg-green-100 rounded-full text-green-600 font-extrabold text-xl">🦠</div>
        </div>

        <div className="card flex items-center justify-between p-4 bg-gradient-to-br from-amber-50 to-white hover:shadow-lg transition duration-200">
          <div>
            <p className="text-sm font-semibold text-gray-500 uppercase">Wheat Diseases</p>
            <p className="text-3xl font-bold text-amber-600">{wheatCount}</p>
            <p className="text-xs text-gray-400 mt-1">Managed dynamically</p>
          </div>
          <div className="p-3 bg-amber-100 rounded-full text-amber-600 font-extrabold text-xl">🌾</div>
        </div>

        <div className="card flex items-center justify-between p-4 bg-gradient-to-br from-blue-50 to-white hover:shadow-lg transition duration-200">
          <div>
            <p className="text-sm font-semibold text-gray-500 uppercase">Cotton Diseases</p>
            <p className="text-3xl font-bold text-blue-600">{cottonCount}</p>
            <p className="text-xs text-gray-400 mt-1">Managed dynamically</p>
          </div>
          <div className="p-3 bg-blue-100 rounded-full text-blue-600 font-extrabold text-xl">☁️</div>
        </div>

        <div className="card flex items-center justify-between p-4 bg-gradient-to-br from-emerald-50 to-white hover:shadow-lg transition duration-200">
          <div>
            <p className="text-sm font-semibold text-gray-500 uppercase">Rice Diseases</p>
            <p className="text-3xl font-bold text-emerald-600">{riceCount}</p>
            <p className="text-xs text-gray-400 mt-1">Managed dynamically</p>
          </div>
          <div className="p-3 bg-emerald-100 rounded-full text-emerald-600 font-extrabold text-xl">🍚</div>
        </div>
      </div>

      {/* Title & Action Panel */}
      <div className="flex justify-between items-center bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Disease Database (Firestore)</h2>
          <p className="text-sm text-gray-500">Add, edit, or delete any built-in or custom crop diseases.</p>
        </div>
        <button
          onClick={() => {
            if (showForm) {
              resetForm();
              setShowForm(false);
            } else {
              setShowForm(true);
            }
          }}
          className="btn-primary flex items-center gap-2"
        >
          {showForm ? 'Cancel Form' : '+ Add New Disease'}
        </button>
      </div>

      {/* Add/Edit Disease Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="card bg-gray-50 border-2 border-green-500/20 space-y-4 animate-fadeIn">
          <h3 className="text-lg font-bold text-gray-800">{editingId ? '✍️ Edit Disease Details' : '➕ Add New Disease'}</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Disease ID (leave blank to auto-generate)</label>
              <input
                type="text"
                name="id"
                value={formData.id}
                onChange={handleInputChange}
                placeholder="e.g. wheat_leaf_rust"
                className="form-input"
                disabled={!!editingId}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Target Crop</label>
              <input
                type="text"
                name="crop"
                value={formData.crop}
                onChange={handleInputChange}
                placeholder="Crop Name (e.g. Wheat, Cotton, Rice)"
                className="form-input"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Disease Name (English)</label>
              <input
                type="text"
                name="nameEnglish"
                value={formData.nameEnglish}
                onChange={handleInputChange}
                placeholder="English Disease Name"
                className="form-input"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Disease Name (Urdu)</label>
              <input
                type="text"
                name="nameUrdu"
                value={formData.nameUrdu}
                onChange={handleInputChange}
                placeholder="Urdu Disease Name"
                className="form-input text-right font-urdu"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Pathogen / Causal Organism (English)</label>
              <input
                type="text"
                name="causalOrganism"
                value={formData.causalOrganism}
                onChange={handleInputChange}
                placeholder="e.g. Puccinia striiformis"
                className="form-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Pathogen / Causal Organism (Urdu)</label>
              <input
                type="text"
                name="causalOrganismUrdu"
                value={formData.causalOrganismUrdu}
                onChange={handleInputChange}
                placeholder="اردو پیتھوجین نام"
                className="form-input text-right font-urdu"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Estimated Yield Loss (English)</label>
              <input
                type="text"
                name="yieldLoss"
                value={formData.yieldLoss}
                onChange={handleInputChange}
                placeholder="e.g. 15-40% grain loss"
                className="form-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Estimated Yield Loss (Urdu)</label>
              <input
                type="text"
                name="yieldLossUrdu"
                value={formData.yieldLossUrdu}
                onChange={handleInputChange}
                placeholder="نقصان کا تخمینہ اردو میں"
                className="form-input text-right font-urdu"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Key Symptoms English (one symptom per line)</label>
              <textarea
                name="symptoms"
                value={formData.symptoms}
                onChange={handleInputChange}
                placeholder="Symptom 1&#10;Symptom 2"
                className="form-input text-sm"
                rows={3}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Key Symptoms Urdu (one symptom per line)</label>
              <textarea
                name="symptomsUrdu"
                value={formData.symptomsUrdu}
                onChange={handleInputChange}
                placeholder="علامت 1&#10;علامت 2"
                className="form-input text-right font-urdu text-sm"
                rows={3}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Prevention Tips English (one tip per line)</label>
              <textarea
                name="preventionTips"
                value={formData.preventionTips}
                onChange={handleInputChange}
                placeholder="Tip 1&#10;Tip 2"
                className="form-input text-sm"
                rows={3}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Prevention Tips Urdu (one tip per line)</label>
              <textarea
                name="preventionTipsUrdu"
                value={formData.preventionTipsUrdu}
                onChange={handleInputChange}
                placeholder="احتیاطی تدابیر 1&#10;احتیاطی تدابیر 2"
                className="form-input text-right font-urdu text-sm"
                rows={3}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Organic Remedy (English)</label>
              <textarea
                name="organicRemedy"
                value={formData.organicRemedy}
                onChange={handleInputChange}
                placeholder="Organic / biological remedies"
                className="form-input text-sm"
                rows={2}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Organic Remedy (Urdu)</label>
              <textarea
                name="organicRemedyUrdu"
                value={formData.organicRemedyUrdu}
                onChange={handleInputChange}
                placeholder="نامیاتی علاج"
                className="form-input text-right font-urdu text-sm"
                rows={2}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Chemical Recommended Product (English)</label>
              <input
                type="text"
                name="primaryProduct"
                value={formData.primaryProduct}
                onChange={handleInputChange}
                placeholder="e.g. Tilt 250 EC (Propiconazole)"
                className="form-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Recommended Product Dosage</label>
              <input
                type="text"
                name="primaryDosage"
                value={formData.primaryDosage}
                onChange={handleInputChange}
                placeholder="e.g. 300-400 ml / acre"
                className="form-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Severity Risk</label>
              <select
                name="severity"
                value={formData.severity}
                onChange={handleInputChange}
                className="form-input"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Theme Accent Color</label>
              <div className="flex gap-2 items-center">
                <input
                  type="color"
                  name="color"
                  value={formData.color}
                  onChange={handleInputChange}
                  className="w-12 h-10 border border-gray-300 rounded-lg cursor-pointer"
                />
                <span className="text-sm text-gray-600 font-mono">{formData.color}</span>
              </div>
            </div>
          </div>

          <div className="flex gap-4">
            <button type="submit" className="btn-primary flex-1 py-2.5 text-base font-semibold shadow-md">
              {editingId ? 'Save Disease Changes' : 'Publish Disease'}
            </button>
            <button type="button" onClick={() => { resetForm(); setShowForm(false); }} className="btn-secondary px-6">
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Tabs & Search Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        {/* Search Bar */}
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 text-lg">🔍</span>
          <input
            type="text"
            placeholder="Search by name, pathogen, solutions, or symptoms..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="form-input pl-9"
          />
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm('')}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 font-bold"
            >
              ✕
            </button>
          )}
        </div>

        {/* Tab Filters */}
        <div className="flex bg-gray-100 p-1 rounded-lg">
          {(['All', 'Wheat', 'Cotton', 'Rice'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-1.5 rounded-md text-sm font-semibold transition ${
                activeTab === tab 
                  ? 'bg-white text-green-700 shadow-sm border border-gray-200' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Disease Card Grid */}
      {filteredDiseases.length === 0 ? (
        <div className="card text-center py-12 text-gray-500">
          <p className="text-lg font-medium mb-1">No diseases match your search criteria.</p>
          <p className="text-sm text-gray-400">Try adjusting your filters or search keywords.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredDiseases.map((disease) => {
            const symsList = Array.isArray(disease.symptoms) 
              ? disease.symptoms 
              : (typeof disease.symptoms === 'string' ? (disease.symptoms as string).split('\n').filter(Boolean) : []);
            
            const prevTips = Array.isArray(disease.preventionTips)
              ? disease.preventionTips
              : (typeof disease.preventionTips === 'string' ? (disease.preventionTips as string).split('\n').filter(Boolean) : []);

            const solutionProduct = disease.chemicalSolutions?.[0]?.productName || (disease as any).solution || '';
            const solutionDosage = disease.chemicalSolutions?.[0]?.dosage || '';

            return (
              <div 
                key={disease.id} 
                className={`card flex flex-col justify-between hover:shadow-md transition duration-200 border-l-4`}
                style={{ borderLeftColor: disease.color }}
              >
                <div>
                  {/* Meta details */}
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex flex-wrap gap-2">
                      {getCropBadge(disease.crop)}
                      {getSeverityBadge(disease.severity)}
                      {disease.isCustom !== false ? (
                        <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-purple-100 text-purple-800 border border-purple-200">Custom Entry</span>
                      ) : (
                        <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-sky-100 text-sky-800 border border-sky-200">System Original</span>
                      )}
                    </div>
                    
                    {/* Action Controls for all entries */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(disease)}
                        className="text-xs text-blue-600 hover:underline font-semibold"
                      >
                        Edit
                      </button>
                      <span className="text-gray-300">|</span>
                      <button
                        onClick={() => handleDelete(disease.docId || disease.id, disease.nameEnglish || (disease as any).name || 'Disease')}
                        className="text-xs text-red-600 hover:underline font-semibold"
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  {/* Disease Name */}
                  <div className="mb-3">
                    <h3 className="text-xl font-bold text-gray-800 flex items-baseline gap-2">
                      <span>{disease.nameEnglish || (disease as any).name}</span>
                      {disease.nameUrdu && (
                        <span className="text-sm font-semibold text-green-700 font-urdu">{disease.nameUrdu}</span>
                      )}
                    </h3>
                    {(disease.causalOrganism || disease.causalOrganismUrdu) && (
                      <p className="text-xs text-gray-400 mt-0.5">
                        <strong>Pathogen:</strong> <span className="italic">{disease.causalOrganism || 'N/A'}</span>
                        {disease.causalOrganismUrdu && <span className="font-urdu ml-1 text-green-700 font-semibold text-[10px]">({disease.causalOrganismUrdu})</span>}
                      </p>
                    )}
                  </div>

                  {/* Details list */}
                  <div className="space-y-2 text-sm text-gray-600 mb-4">
                    <p>
                      <strong>Estimated Yield Loss:</strong> {disease.yieldLoss || 'N/A'}
                      {disease.yieldLossUrdu && <span className="font-urdu ml-1 text-green-700 font-semibold text-xs">({disease.yieldLossUrdu})</span>}
                    </p>
                    
                    {/* Symptoms list */}
                    {symsList.length > 0 && (
                      <div>
                        <strong className="block mb-1">Key Symptoms:</strong>
                        <ul className="list-disc pl-5 space-y-1 text-xs">
                          {symsList.slice(0, 3).map((sym, index) => (
                            <li key={index} className="leading-relaxed">{sym}</li>
                          ))}
                          {symsList.length > 3 && (
                            <li className="text-gray-400 list-none pl-1">...and {symsList.length - 3} more symptoms</li>
                          )}
                        </ul>
                      </div>
                    )}

                    {/* Prevention Tips */}
                    {prevTips.length > 0 && (
                      <div>
                        <strong className="block mb-0.5 text-xs text-gray-500">Prevention:</strong>
                        <p className="text-xs italic text-gray-600 truncate">{prevTips.join(', ')}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Chemical Recommendation box */}
                {solutionProduct && (
                  <div className="mt-2 pt-3 border-t border-gray-100">
                    <div className="bg-green-50 p-3 rounded-lg border border-green-100 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] uppercase font-bold tracking-wider text-green-600 block">Recommended Solution</span>
                        <strong className="text-gray-800 text-sm">{solutionProduct}</strong>
                      </div>
                      {solutionDosage && (
                        <div className="text-right">
                          <span className="text-[10px] uppercase font-bold tracking-wider text-green-600 block">Typical Dosage</span>
                          <span className="text-xs font-semibold text-gray-700">{solutionDosage}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
