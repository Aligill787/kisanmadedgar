import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, getDocs, query, orderBy, limit, onSnapshot, where } from 'firebase/firestore';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { 
  Users, AlertCircle, CloudSun, TrendingUp, Sprout, Bug, Activity,
  DatabaseBackup, Bell, RefreshCw
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AnalyticsDashboard() {
  const [stats, setStats] = useState({
    diseases: 0,
    weather: 0,
    market: 0,
    soil: 0,
    advice: 0,
    users: 0,
    questions: 0
  });
  
  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [statsLoading, setStatsLoading] = useState(true);
  const [activitiesLoading, setActivitiesLoading] = useState(true);
  const [statsError, setStatsError] = useState<string | null>(null);

  const fetchStats = async () => {
    setStatsLoading(true);
    setStatsError(null);

    const safeCount = async (colName: string): Promise<number> => {
      try {
        const snap = await getDocs(collection(db, colName));
        console.log(`✅ ${colName}: ${snap.size} docs`);
        return snap.size;
      } catch (e: any) {
        console.warn(`⚠️ ${colName}: ${e.code || e.message}`);
        return 0;
      }
    };

    try {
      const [diseases, weather, market, soil, advice, userAccounts, userSessions] = await Promise.all([
        safeCount('diseases'),
        safeCount('weather_tips'),
        safeCount('market_prices'),
        safeCount('soil_tips'),
        safeCount('seasonal_advice'),
        safeCount('user_accounts'),
        safeCount('user_sessions'),
      ]);

      // Count only PENDING questions
      let pendingQuestions = 0;
      try {
        const pendingQ = query(collection(db, 'questions'), where('status', '==', 'pending'));
        const pendingSnap = await getDocs(pendingQ);
        pendingQuestions = pendingSnap.size;
        console.log(`✅ pending questions: ${pendingQuestions}`);
      } catch (e: any) {
        console.warn(`⚠️ questions (pending): ${e.code || e.message}`);
        // Fallback: count all questions if filter fails
        pendingQuestions = await safeCount('questions');
      }

      // user_accounts = actual registered users; user_sessions is a fallback
      const userCount = userAccounts > 0 ? userAccounts : userSessions;

      setStats({ diseases, weather, market, soil, advice, users: userCount, questions: pendingQuestions });
    } catch (error) {
      console.error("Error fetching stats", error);
      setStatsError("Failed to load stats. Check console for details.");
    } finally {
      setStatsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();

    // Real-time listener for recent activity logs
    const qLogs = query(collection(db, 'activity_logs'), orderBy('timestamp', 'desc'), limit(5));
    const unsubLogs = onSnapshot(qLogs, (snapshot) => {
      const logs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setRecentActivities(logs);
      setActivitiesLoading(false);
    }, (error) => {
      console.error("Error fetching activities", error);
      setActivitiesLoading(false);
    });

    return () => unsubLogs();
  }, []);

  const collectionData = [
    { name: 'Diseases', count: stats.diseases },
    { name: 'Weather', count: stats.weather },
    { name: 'Market', count: stats.market },
    { name: 'Soil', count: stats.soil },
    { name: 'Advice', count: stats.advice },
  ];

  const activityData = [
    { name: 'Week 1', active: 400, new: 240 },
    { name: 'Week 2', active: 300, new: 139 },
    { name: 'Week 3', active: 200, new: 980 },
    { name: 'Week 4', active: 278, new: 390 },
  ];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  const statCards = [
    { title: 'Registered Farmers', value: stats.users, icon: <Users size={24} className="text-blue-600" />, bg: 'bg-blue-50' },
    { title: 'Pending Questions', value: stats.questions, icon: <AlertCircle size={24} className="text-orange-600" />, bg: 'bg-orange-50' },
    { title: 'Total Diseases', value: stats.diseases, icon: <Bug size={24} className="text-red-600" />, bg: 'bg-red-50' },
    { title: 'Weather Tips', value: stats.weather, icon: <CloudSun size={24} className="text-cyan-600" />, bg: 'bg-cyan-50' },
    { title: 'Market Prices', value: stats.market, icon: <TrendingUp size={24} className="text-green-600" />, bg: 'bg-green-50' },
    { title: 'Soil Tips', value: stats.soil, icon: <Sprout size={24} className="text-emerald-600" />, bg: 'bg-emerald-50' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Analytics Dashboard</h2>
        <div className="flex gap-2">
          <button
            onClick={fetchStats}
            disabled={statsLoading}
            className="flex items-center gap-2 bg-white border border-gray-300 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition"
            title="Refresh stats"
          >
            <RefreshCw size={16} className={statsLoading ? 'animate-spin' : ''} /> Refresh
          </button>
          <Link to="/backup" className="flex items-center gap-2 bg-white border border-gray-300 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition">
            <DatabaseBackup size={16} /> Backup
          </Link>
          <Link to="/notifications" className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition">
            <Bell size={16} /> Send Notification
          </Link>
        </div>
      </div>

      {/* Error Banner */}
      {statsError && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-lg">
          ⚠️ {statsError} — <button onClick={fetchStats} className="underline font-medium">Retry</button>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {statCards.map((card, idx) => (
          <div key={idx} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-3 ${card.bg}`}>
              {card.icon}
            </div>
            <p className="text-sm text-gray-500 font-medium">{card.title}</p>
            <p className="text-2xl font-bold text-gray-800 mt-1">
              {statsLoading ? <span className="inline-block w-8 h-6 bg-gray-200 rounded animate-pulse" /> : card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-6">Database Records</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={collectionData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip cursor={{ fill: '#f3f4f6' }} />
                <Bar dataKey="count" fill="#16a34a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Line Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-6">Activity Over Time (Weekly)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={activityData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="active" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="new" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pie Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 lg:col-span-1">
          <h3 className="text-lg font-bold text-gray-800 mb-6">Service Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={collectionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="count"
                >
                  {collectionData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 lg:col-span-2">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-gray-800">Recent Admin Activity</h3>
            <Link to="/logs" className="text-sm text-green-600 hover:underline font-medium">View All</Link>
          </div>
          <div className="space-y-4">
            {activitiesLoading ? (
              <p className="text-gray-400 text-sm">Loading activity...</p>
            ) : recentActivities.length === 0 ? (
              <p className="text-gray-500 text-sm">No recent activity. Actions you take (login, answer questions, backup) will appear here.</p>
            ) : (
              recentActivities.map((log) => (
                <div key={log.id} className="flex items-start gap-4 pb-4 border-b border-gray-50 last:border-0 last:pb-0">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                    <Activity size={16} className="text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{log.action}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{log.details} • {log.adminEmail}</p>
                  </div>
                  <div className="ml-auto text-xs text-gray-400 shrink-0">
                    {log.timestamp?.seconds
                      ? new Date(log.timestamp.seconds * 1000).toLocaleDateString()
                      : 'Just now'}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
