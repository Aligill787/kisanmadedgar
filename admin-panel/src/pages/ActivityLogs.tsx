import { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { collection, query, orderBy, onSnapshot, getDocs, deleteDoc, doc, where, Timestamp } from 'firebase/firestore';
import { logActivity } from '../utils/activityLogger';
import { Search, Download, Trash2, Calendar, Filter, Activity } from 'lucide-react';
import * as XLSX from 'xlsx';

interface Log {
  id: string;
  adminEmail: string;
  action: string;
  details: string;
  timestamp: any;
}

export default function ActivityLogs() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [actionFilter, setActionFilter] = useState('All');
  const [daysToClear, setDaysToClear] = useState('30');
  const [isClearing, setIsClearing] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'activity_logs'), orderBy('timestamp', 'desc'));
    const unsub = onSnapshot(q, (snapshot) => {
      const data: Log[] = [];
      snapshot.forEach(doc => {
        data.push({ id: doc.id, ...doc.data() } as Log);
      });
      setLogs(data);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching logs", error);
      setLoading(false);
    });

    return () => unsub();
  }, []);

  const uniqueActions = ['All', ...Array.from(new Set(logs.map(l => l.action)))];

  const filteredLogs = logs.filter(log => {
    const matchesSearch = 
      (log.adminEmail && log.adminEmail.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (log.details && log.details.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesAction = actionFilter === 'All' || log.action === actionFilter;
    
    return matchesSearch && matchesAction;
  });

  const handleExport = () => {
    const dataToExport = filteredLogs.map(l => ({
      Date: l.timestamp?.seconds ? new Date(l.timestamp.seconds * 1000).toLocaleString() : 'N/A',
      Admin: l.adminEmail,
      Action: l.action,
      Details: l.details
    }));
    
    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Activity Logs");
    XLSX.writeFile(wb, `activity_logs_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const handleClearOldLogs = async () => {
    if (!window.confirm(`Are you sure you want to delete all logs older than ${daysToClear} days? This cannot be undone.`)) return;
    
    setIsClearing(true);
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - parseInt(daysToClear));
      const cutoffTimestamp = Timestamp.fromDate(cutoffDate);

      const q = query(collection(db, 'activity_logs'), where('timestamp', '<', cutoffTimestamp));
      const snapshot = await getDocs(q);
      
      let count = 0;
      // In production, we'd use batched deletes for large collections
      for (const document of snapshot.docs) {
        await deleteDoc(doc(db, 'activity_logs', document.id));
        count++;
      }

      if (auth.currentUser?.email) {
        await logActivity(auth.currentUser.email, 'Cleared Logs', `Deleted ${count} logs older than ${daysToClear} days`);
      }

      alert(`Successfully deleted ${count} old logs.`);
    } catch (error) {
      console.error('Failed to clear logs:', error);
      alert('Failed to clear old logs.');
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200 flex flex-col md:flex-row justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Activity Logs</h2>
          <p className="text-sm text-gray-500 mt-1">Monitor admin actions and changes across the system.</p>
        </div>
        
        <div className="flex items-center gap-3 bg-gray-50 p-2 rounded-lg border border-gray-200">
          <span className="text-sm text-gray-600 font-medium whitespace-nowrap ml-2"><Trash2 size={16} className="inline mr-1"/> Clear older than:</span>
          <select 
            value={daysToClear} 
            onChange={(e) => setDaysToClear(e.target.value)}
            className="border-gray-300 rounded text-sm py-1"
          >
            <option value="30">30 days</option>
            <option value="60">60 days</option>
            <option value="90">90 days</option>
          </select>
          <button 
            onClick={handleClearOldLogs}
            disabled={isClearing}
            className="bg-red-100 hover:bg-red-200 text-red-700 px-3 py-1 rounded text-sm font-medium transition disabled:opacity-50"
          >
            {isClearing ? 'Clearing...' : 'Clear'}
          </button>
        </div>
      </div>

      <div className="p-4 border-b border-gray-100 bg-gray-50/50 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <input 
            type="text" 
            placeholder="Search by admin email or details..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Search size={18} className="text-gray-400 absolute left-3 top-2.5" />
        </div>
        
        <div className="relative w-full sm:w-64">
          <select 
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none text-sm appearance-none"
          >
            {uniqueActions.map(action => (
              <option key={action} value={action}>{action}</option>
            ))}
          </select>
          <Filter size={18} className="text-gray-400 absolute left-3 top-2.5" />
        </div>

        <button 
          onClick={handleExport}
          className="flex items-center gap-2 bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-900 transition font-medium text-sm whitespace-nowrap"
        >
          <Download size={16} /> Export CSV
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-white text-gray-500 text-xs uppercase tracking-wider border-b border-gray-200">
              <th className="p-4 font-semibold w-48">Date & Time</th>
              <th className="p-4 font-semibold">Admin</th>
              <th className="p-4 font-semibold">Action</th>
              <th className="p-4 font-semibold">Details</th>
            </tr>
          </thead>
          <tbody className="text-sm divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={4} className="text-center p-8 text-gray-500">Loading logs...</td></tr>
            ) : filteredLogs.length === 0 ? (
              <tr><td colSpan={4} className="text-center p-8 text-gray-500">No matching activity logs found.</td></tr>
            ) : (
              filteredLogs.map(log => (
                <tr key={log.id} className="hover:bg-gray-50 transition">
                  <td className="p-4 text-gray-500 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <Calendar size={14} className="text-gray-400" />
                      {log.timestamp?.seconds ? new Date(log.timestamp.seconds * 1000).toLocaleString([], {
                        year: 'numeric', month: 'short', day: 'numeric',
                        hour: '2-digit', minute:'2-digit'
                      }) : 'Unknown'}
                    </div>
                  </td>
                  <td className="p-4 font-medium text-gray-800">{log.adminEmail || 'Unknown'}</td>
                  <td className="p-4">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                      <Activity size={12} />
                      {log.action}
                    </span>
                  </td>
                  <td className="p-4 text-gray-600 truncate max-w-xs xl:max-w-md" title={log.details}>
                    {log.details}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
