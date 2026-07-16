import { useState, useRef } from 'react';
import { db, auth } from '../firebase';
import { collection, getDocs, writeBatch, doc } from 'firebase/firestore';
import { logActivity } from '../utils/activityLogger';
import { Download, Upload, Database, HardDrive, RefreshCw, AlertTriangle } from 'lucide-react';

export default function BackupRestore() {
  const [loading, setLoading] = useState(false);
  const [restoreStatus, setRestoreStatus] = useState('');
  const [selectedCollection, setSelectedCollection] = useState('all');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const collectionsList = ['user_accounts', 'questions', 'notifications', 'activity_logs', 'diseases', 'weather_tips', 'market_prices', 'soil_tips', 'seasonal_advice'];

  const handleBackup = async () => {
    setLoading(true);
    try {
      const backupData: Record<string, any> = {};
      const colsToBackup = selectedCollection === 'all' ? collectionsList : [selectedCollection];

      for (const colName of colsToBackup) {
        const querySnapshot = await getDocs(collection(db, colName));
        backupData[colName] = {};
        querySnapshot.forEach((doc) => {
          backupData[colName][doc.id] = doc.data();
        });
      }

      const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `kisaan_pro_backup_${selectedCollection}_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      if (auth.currentUser?.email) {
        await logActivity(auth.currentUser.email, 'Database Backup', `Downloaded backup of ${selectedCollection}`);
      }

    } catch (error) {
      console.error('Backup failed:', error);
      alert('Failed to generate backup.');
    } finally {
      setLoading(false);
    }
  };

  const handleRestoreClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const confirmRestore = window.confirm(
      "WARNING: Restoring will write data to the database. Existing documents with the same IDs will be overwritten. Proceed?"
    );
    if (!confirmRestore) return;

    setLoading(true);
    setRestoreStatus('Reading file...');

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        setRestoreStatus('Uploading data to Firestore...');

        // Firestore batch limits to 500 operations. For huge backups, we'd chunk this.
        let batch = writeBatch(db);
        let count = 0;
        let totalCount = 0;

        for (const [colName, docs] of Object.entries(json)) {
          if (typeof docs === 'object' && docs !== null) {
            for (const [docId, docData] of Object.entries(docs)) {
              const docRef = doc(db, colName, docId);
              batch.set(docRef, docData as any);
              count++;
              totalCount++;

              if (count >= 490) { // Safety margin
                await batch.commit();
                batch = writeBatch(db);
                count = 0;
              }
            }
          }
        }

        if (count > 0) {
          await batch.commit();
        }

        setRestoreStatus(`Restore complete! Uploaded ${totalCount} documents.`);
        
        if (auth.currentUser?.email) {
          await logActivity(auth.currentUser.email, 'Database Restore', `Restored ${totalCount} documents from file.`);
        }

      } catch (error) {
        console.error('Restore failed:', error);
        setRestoreStatus('Error: Failed to parse or upload JSON.');
      } finally {
        setLoading(false);
        setTimeout(() => setRestoreStatus(''), 5000);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Backup & Restore</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Backup Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Download size={24} className="text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-800">Generate Backup</h3>
              <p className="text-sm text-gray-500">Download your database as JSON</p>
            </div>
          </div>

          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">Select Collection</label>
            <select 
              value={selectedCollection}
              onChange={(e) => setSelectedCollection(e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500 mb-6"
            >
              <option value="all">All Collections (Full Backup)</option>
              {collectionsList.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <button 
            onClick={handleBackup}
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-lg transition shadow flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? <RefreshCw className="animate-spin" size={18} /> : <Database size={18} />}
            {loading ? 'Processing Backup...' : 'Download Backup JSON'}
          </button>
        </div>

        {/* Restore Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <Upload size={24} className="text-orange-600" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-800">Restore Database</h3>
              <p className="text-sm text-gray-500">Upload a backup JSON to restore data</p>
            </div>
          </div>

          <div className="flex-1 space-y-4">
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 flex gap-3 text-orange-800">
              <AlertTriangle size={24} className="shrink-0" />
              <p className="text-sm">Restoring from a backup will overwrite existing documents if they share the same IDs. Proceed with caution.</p>
            </div>
            {restoreStatus && (
              <p className="text-sm font-medium text-center text-gray-700 bg-gray-100 p-2 rounded">
                {restoreStatus}
              </p>
            )}
          </div>

          <input 
            type="file" 
            accept="application/json" 
            className="hidden" 
            ref={fileInputRef}
            onChange={handleFileChange}
          />
          <button 
            onClick={handleRestoreClick}
            disabled={loading}
            className="mt-6 w-full bg-orange-500 hover:bg-orange-600 text-white font-medium py-3 rounded-lg transition shadow flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? <RefreshCw className="animate-spin" size={18} /> : <HardDrive size={18} />}
            Upload & Restore JSON
          </button>
        </div>
      </div>
    </div>
  );
}
