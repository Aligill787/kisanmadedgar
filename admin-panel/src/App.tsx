import { onAuthStateChanged } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { auth } from './firebase';
import './index.css';

// Layout
import MainLayout from './layouts/MainLayout';

// Pages
import Login from './pages/Login';
import AnalyticsDashboard from './pages/AnalyticsDashboard';
import UserManagement from './pages/UserManagement';
import FarmerQuestions from './pages/FarmerQuestions';
import Notifications from './pages/Notifications';
import BackupRestore from './pages/BackupRestore';
import ActivityLogs from './pages/ActivityLogs';

// Existing Panels (now pages)
import CropPanel from './components/CropPanel';
import DiseasesPanel from './components/DiseasesPanel';
import WeatherPanel from './components/WeatherPanel';
import MarketPanel from './components/MarketPanel';
import SoilPanel from './components/SoilPanel';
import SeasonalAdvicePanel from './components/SeasonalAdvicePanel';

function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return <div className="flex items-center justify-center h-screen text-xl bg-gray-50 text-gray-700">Loading Kisaan Madedgar Admin...</div>;
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Route */}
        <Route 
          path="/login" 
          element={!user ? <Login /> : <Navigate to="/" replace />} 
        />

        {/* Protected Routes inside MainLayout */}
        <Route 
          path="/" 
          element={user ? <MainLayout /> : <Navigate to="/login" replace />}
        >
          <Route index element={<AnalyticsDashboard />} />
          <Route path="crops" element={<CropPanel />} />
          <Route path="diseases" element={<DiseasesPanel />} />
          <Route path="weather" element={<WeatherPanel />} />
          <Route path="market" element={<MarketPanel />} />
          <Route path="soil" element={<SoilPanel />} />
          <Route path="advice" element={<SeasonalAdvicePanel />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="questions" element={<FarmerQuestions />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="backup" element={<BackupRestore />} />
          <Route path="logs" element={<ActivityLogs />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;

