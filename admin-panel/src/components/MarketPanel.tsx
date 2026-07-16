import { collection, doc, getDocs, updateDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { db } from '../firebase';

export default function MarketPanel() {
  const [marketData, setMarketData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingData, setEditingData] = useState<any>(null);

  useEffect(() => {
    fetchMarketData();
  }, []);

  const fetchMarketData = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'market_prices'));
      const data = querySnapshot.docs.map(doc => ({ docId: doc.id, ...doc.data() })) as any[];
      setMarketData(data.sort((a, b) => a.id - b.id));
      setLoading(false);
    } catch (error) {
      console.error('Error fetching market data:', error);
      setLoading(false);
    }
  };

  const handleStartEdit = (item: any) => {
    setEditingId(item.docId);
    setEditingData({ ...item });
  };

  const handleInputChange = (field: string, value: string) => {
    setEditingData((prev: any) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = async () => {
    try {
      const { docId, ...data } = editingData;
      await updateDoc(doc(db, 'market_prices', editingId!), data);
      setEditingId(null);
      fetchMarketData();
    } catch (error) {
      console.error('Error updating:', error);
    }
  };

  if (loading) return <div className="text-center py-8">Loading...</div>;

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Market Prices Management</h2>
      
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead className="bg-green-100">
            <tr>
              <th className="border border-gray-300 px-4 py-2 text-left">Crop</th>
              <th className="border border-gray-300 px-4 py-2 text-left">Price</th>
              <th className="border border-gray-300 px-4 py-2 text-left">Unit</th>
              <th className="border border-gray-300 px-4 py-2 text-left">Trend</th>
              <th className="border border-gray-300 px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {marketData.map((item, idx) => (
              <tr key={item.docId} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                <td className="border border-gray-300 px-4 py-2">
                  {editingId === item.docId ? (
                    <input
                      type="text"
                      value={editingData.crop}
                      onChange={(e) => handleInputChange('crop', e.target.value)}
                      className="form-input"
                    />
                  ) : (
                    item.crop
                  )}
                </td>
                <td className="border border-gray-300 px-4 py-2">
                  {editingId === item.docId ? (
                    <input
                      type="text"
                      value={editingData.price}
                      onChange={(e) => handleInputChange('price', e.target.value)}
                      className="form-input"
                    />
                  ) : (
                    item.price
                  )}
                </td>
                <td className="border border-gray-300 px-4 py-2">
                  {editingId === item.docId ? (
                    <input
                      type="text"
                      value={editingData.unit}
                      onChange={(e) => handleInputChange('unit', e.target.value)}
                      className="form-input"
                    />
                  ) : (
                    item.unit
                  )}
                </td>
                <td className="border border-gray-300 px-4 py-2">
                  {editingId === item.docId ? (
                    <input
                      type="text"
                      value={editingData.trend}
                      onChange={(e) => handleInputChange('trend', e.target.value)}
                      className="form-input"
                    />
                  ) : (
                    item.trend
                  )}
                </td>
                <td className="border border-gray-300 px-4 py-2 text-center space-x-2">
                  {editingId === item.docId ? (
                    <>
                      <button onClick={handleSave} className="btn-primary text-sm">Save</button>
                      <button onClick={() => setEditingId(null)} className="btn-secondary text-sm">Cancel</button>
                    </>
                  ) : (
                    <button onClick={() => handleStartEdit(item)} className="btn-secondary text-sm">Edit</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
