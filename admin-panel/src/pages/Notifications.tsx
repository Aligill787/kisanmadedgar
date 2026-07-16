import { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { collection, addDoc, serverTimestamp, query, orderBy, onSnapshot } from 'firebase/firestore';
import { logActivity } from '../utils/activityLogger';
import { Bell, Send, Clock, AlertCircle } from 'lucide-react';

interface Notification {
  id?: string;
  title: string;
  message: string;
  target: string;
  scheduledFor?: string;
  createdAt: any;
  status: 'sent' | 'scheduled';
}

export default function Notifications() {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [target, setTarget] = useState('all');
  const [scheduledFor, setScheduledFor] = useState('');
  const [history, setHistory] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'notifications'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snapshot) => {
      const data: Notification[] = [];
      snapshot.forEach((doc) => {
        data.push({ id: doc.id, ...doc.data() } as Notification);
      });
      setHistory(data);
    }, (error) => {
      console.error("Error fetching notifications", error);
    });

    return () => unsub();
  }, []);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !message) return;

    setLoading(true);
    try {
      const status = scheduledFor ? 'scheduled' : 'sent';
      await addDoc(collection(db, 'notifications'), {
        title,
        message,
        target,
        scheduledFor: scheduledFor || null,
        status,
        createdAt: serverTimestamp(),
        readBy: []
      });

      if (auth.currentUser?.email) {
        await logActivity(
          auth.currentUser.email,
          scheduledFor ? 'Scheduled Notification' : 'Sent Notification',
          `Target: ${target}, Title: ${title}`
        );
      }

      setTitle('');
      setMessage('');
      setTarget('all');
      setScheduledFor('');
      alert(`Notification ${scheduledFor ? 'scheduled' : 'sent'} successfully!`);
    } catch (error) {
      console.error('Error sending notification:', error);
      alert('Failed to send notification.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Push Notifications</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Compose Form */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Send size={20} className="text-blue-600" />
            Compose Notification
          </h3>
          
          <form onSubmit={handleSend} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Target Audience</label>
              <select 
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Farmers</option>
                <option value="wheat">Wheat Farmers</option>
                <option value="rice">Rice Farmers</option>
                <option value="cotton">Cotton Farmers</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notification Title</label>
              <input 
                type="text" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Heavy Rain Alert"
                className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
              <textarea 
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
                placeholder="Write your notification message here..."
                className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500 resize-y"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
                <Clock size={16} /> Schedule (Optional)
              </label>
              <input 
                type="datetime-local" 
                value={scheduledFor}
                onChange={(e) => setScheduledFor(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-xs text-gray-500 mt-1">Leave empty to send immediately.</p>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-lg transition shadow flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? 'Sending...' : scheduledFor ? 'Schedule Notification' : 'Send Now'}
              {!loading && <Send size={18} />}
            </button>
          </form>
        </div>

        {/* Live Preview & History */}
        <div className="space-y-6">
          {/* Mobile Preview */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Bell size={20} className="text-yellow-500" />
              Live Preview
            </h3>
            
            <div className="mx-auto w-[280px] h-[100px] bg-gray-100 rounded-xl overflow-hidden border border-gray-300 relative shadow-inner flex flex-col pt-3">
              {title || message ? (
                <div className="bg-white/90 backdrop-blur-sm mx-2 rounded-lg shadow-sm p-3 border border-gray-200/50">
                  <div className="flex gap-2 items-start">
                    <div className="w-6 h-6 bg-green-600 rounded flex items-center justify-center shrink-0">
                      <span className="text-white text-[10px] font-bold">KP</span>
                    </div>
                    <div>
                      <p className="text-[11px] font-bold text-gray-800 leading-tight">{title || 'Notification Title'}</p>
                      <p className="text-[10px] text-gray-600 mt-0.5 line-clamp-2 leading-snug">{message || 'Your message will appear here.'}</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
                  <AlertCircle size={24} className="mb-2 opacity-50" />
                  <p className="text-xs">Start typing to see preview</p>
                </div>
              )}
            </div>
          </div>

          {/* History */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex-1 max-h-[400px] flex flex-col">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Notification History</h3>
            <div className="overflow-y-auto flex-1 pr-2 space-y-3">
              {history.length === 0 ? (
                <p className="text-center text-gray-500 py-8 italic text-sm">No notifications sent yet.</p>
              ) : (
                history.map(notif => (
                  <div key={notif.id} className="p-3 border border-gray-100 bg-gray-50 rounded-lg">
                    <div className="flex justify-between items-start mb-1">
                      <h4 className="font-semibold text-gray-800 text-sm">{notif.title}</h4>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${notif.status === 'scheduled' ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>
                        {notif.status.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 mb-2 line-clamp-2">{notif.message}</p>
                    <div className="flex justify-between items-center text-[10px] text-gray-500">
                      <span className="uppercase tracking-wider">Target: {notif.target}</span>
                      <span>
                        {notif.scheduledFor 
                          ? `Scheduled: ${new Date(notif.scheduledFor).toLocaleString()}`
                          : `Sent: ${notif.createdAt?.seconds ? new Date(notif.createdAt.seconds * 1000).toLocaleString() : 'N/A'}`}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
