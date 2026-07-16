import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, getDocs, updateDoc, doc, onSnapshot, query, where } from 'firebase/firestore';
import { Search, Download, ShieldBan, CheckCircle, FileText, X } from 'lucide-react';
import * as XLSX from 'xlsx';

interface User {
  id: string;
  cnic: string;
  name: string;
  email: string;
  isGuest: boolean;
  createdAt: any;
  lastLogin: any;
  disabled?: boolean;
}

export default function UserManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  
  // History Modal State
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userHistory, setUserHistory] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => {
    // Try user_accounts first (registered users from mobile app)
    const unsub = onSnapshot(collection(db, 'user_accounts'), (snapshot) => {
      if (!snapshot.empty) {
        const data: User[] = [];
        snapshot.forEach(doc => {
          const d = doc.data();
          // Document ID is the CNIC in user_accounts
          data.push({
            id: doc.id,
            cnic: d.cnic || doc.id,
            name: d.name || d.cnic || doc.id,
            email: d.email || 'N/A',
            isGuest: d.isGuest || false,
            createdAt: d.createdAt,
            lastLogin: d.lastLoginAt || d.lastLogin,
            disabled: d.disabled || false,
          } as User);
        });
        setUsers(data);
        setLoading(false);
      } else {
        // Fallback: load from user_sessions if user_accounts is empty
        getDocs(collection(db, 'user_sessions')).then(snap => {
          const data: User[] = [];
          snap.forEach(doc => {
            const d = doc.data();
            data.push({
              id: doc.id,
              cnic: d.cnic || doc.id,
              name: d.cnic || doc.id,
              email: 'N/A',
              isGuest: d.cnic === 'guest',
              createdAt: d.lastLoginAt,
              lastLogin: d.lastLoginAt,
              disabled: false,
            } as User);
          });
          setUsers(data);
          setLoading(false);
        }).catch(e => {
          console.error('user_sessions also failed:', e);
          setLoading(false);
        });
      }
    }, (error) => {
      console.error("Error fetching user_accounts", error);
      setLoading(false);
    });

    return () => unsub();
  }, []);

  const handleToggleStatus = async (userId: string, currentStatus: boolean) => {
    try {
      await updateDoc(doc(db, 'user_accounts', userId), {
        disabled: !currentStatus
      });
    } catch (error) {
      console.error("Error updating user status", error);
      alert("Failed to update status. Check permissions.");
    }
  };

  const exportToCSV = () => {
    const dataToExport = users.map(u => ({
      ID: u.id,
      Name: u.name || 'N/A',
      CNIC: u.cnic || 'N/A',
      Email: u.email || 'N/A',
      Status: u.disabled ? 'Disabled' : 'Active',
      RegistrationDate: u.createdAt?.seconds ? new Date(u.createdAt.seconds * 1000).toLocaleDateString() : 'N/A'
    }));
    
    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Users");
    XLSX.writeFile(wb, "farmers_list.xlsx");
  };

  const viewHistory = async (user: User) => {
    setSelectedUser(user);
    setLoadingHistory(true);
    try {
      const q = query(collection(db, 'soil_calculations'), where('userCnic', '==', user.id));
      const snap = await getDocs(q);
      const historyData: any[] = [];
      snap.forEach(d => historyData.push({ id: d.id, ...d.data() }));
      setUserHistory(historyData);
    } catch (error) {
      console.error("Error fetching history", error);
    } finally {
      setLoadingHistory(false);
    }
  };

  const filteredUsers = users.filter(u => 
    (u.name && u.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (u.cnic && u.cnic.includes(searchTerm))
  );

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200 flex flex-col sm:flex-row justify-between items-center gap-4">
        <h2 className="text-xl font-bold text-gray-800">User Management</h2>
        <div className="flex gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <input 
              type="text" 
              placeholder="Search by Name or CNIC..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search size={18} className="text-gray-400 absolute left-3 top-2.5" />
          </div>
          <button 
            onClick={exportToCSV}
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition font-medium"
          >
            <Download size={18} /> Export
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-600 text-sm border-b border-gray-200">
              <th className="p-4 font-medium">Name</th>
              <th className="p-4 font-medium">CNIC</th>
              <th className="p-4 font-medium">Email</th>
              <th className="p-4 font-medium">Joined</th>
              <th className="p-4 font-medium">Status</th>
              <th className="p-4 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="text-center p-8 text-gray-500">Loading users...</td></tr>
            ) : filteredUsers.length === 0 ? (
              <tr><td colSpan={6} className="text-center p-8 text-gray-500">No users found.</td></tr>
            ) : (
              filteredUsers.map(user => (
                <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="p-4">
                    <div className="font-medium text-gray-800">{user.name || 'Unnamed'}</div>
                    {user.isGuest && <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full mt-1 inline-block">Guest</span>}
                  </td>
                  <td className="p-4 text-sm text-gray-600">{user.cnic || 'N/A'}</td>
                  <td className="p-4 text-sm text-gray-600">{user.email || 'N/A'}</td>
                  <td className="p-4 text-sm text-gray-600">
                    {user.createdAt?.seconds ? new Date(user.createdAt.seconds * 1000).toLocaleDateString() : 'Unknown'}
                  </td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 text-xs rounded-full font-medium ${user.disabled ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                      {user.disabled ? 'Disabled' : 'Active'}
                    </span>
                  </td>
                  <td className="p-4 flex gap-2">
                    <button 
                      onClick={() => viewHistory(user)}
                      className="p-1.5 bg-blue-50 text-blue-600 rounded hover:bg-blue-100"
                      title="View History"
                    >
                      <FileText size={18} />
                    </button>
                    <button 
                      onClick={() => handleToggleStatus(user.id, !!user.disabled)}
                      className={`p-1.5 rounded ${user.disabled ? 'bg-green-50 text-green-600 hover:bg-green-100' : 'bg-red-50 text-red-600 hover:bg-red-100'}`}
                      title={user.disabled ? 'Enable User' : 'Disable User'}
                    >
                      {user.disabled ? <CheckCircle size={18} /> : <ShieldBan size={18} />}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* History Modal */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-2xl overflow-hidden flex flex-col max-h-[80vh]">
            <div className="flex justify-between items-center p-5 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-800">
                Soil History: {selectedUser.name || selectedUser.cnic}
              </h3>
              <button onClick={() => setSelectedUser(null)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <div className="p-5 overflow-y-auto flex-1">
              {loadingHistory ? (
                <p className="text-center text-gray-500 py-8">Loading history...</p>
              ) : userHistory.length === 0 ? (
                <p className="text-center text-gray-500 py-8">No soil calculations found for this user.</p>
              ) : (
                <div className="space-y-4">
                  {userHistory.map(record => (
                    <div key={record.id} className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                      <div className="flex justify-between mb-2">
                        <span className="font-medium text-gray-800">Crop: {record.crop || 'Unknown'}</span>
                        <span className="text-xs text-gray-500">
                          {record.createdAt?.seconds ? new Date(record.createdAt.seconds * 1000).toLocaleString() : 'N/A'}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-sm mt-3">
                        <div className="bg-white p-2 rounded border border-gray-100 text-center">
                          <p className="text-gray-400 text-xs">Nitrogen</p>
                          <p className="font-semibold text-gray-700">{record.parsed?.n || record.inputs?.nitrogen || 0}</p>
                        </div>
                        <div className="bg-white p-2 rounded border border-gray-100 text-center">
                          <p className="text-gray-400 text-xs">Phosphorus</p>
                          <p className="font-semibold text-gray-700">{record.parsed?.p || record.inputs?.phosphorus || 0}</p>
                        </div>
                        <div className="bg-white p-2 rounded border border-gray-100 text-center">
                          <p className="text-gray-400 text-xs">Potassium</p>
                          <p className="font-semibold text-gray-700">{record.parsed?.k || record.inputs?.potassium || 0}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
