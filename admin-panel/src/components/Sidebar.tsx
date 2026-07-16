import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Leaf, 
  Bug, 
  CloudSun, 
  TrendingUp, 
  Sprout, 
  BookOpen, 
  Users, 
  MessageSquare, 
  Bell, 
  DatabaseBackup, 
  ActivitySquare
} from 'lucide-react';

export default function Sidebar() {
  const navItems = [
    { name: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> },
    { name: 'Crops', path: '/crops', icon: <Leaf size={20} /> },
    { name: 'Diseases', path: '/diseases', icon: <Bug size={20} /> },
    { name: 'Weather Tips', path: '/weather', icon: <CloudSun size={20} /> },
    { name: 'Market Prices', path: '/market', icon: <TrendingUp size={20} /> },
    { name: 'Soil Tips', path: '/soil', icon: <Sprout size={20} /> },
    { name: 'Seasonal Advice', path: '/advice', icon: <BookOpen size={20} /> },
    { name: 'User Management', path: '/users', icon: <Users size={20} /> },
    { name: 'Farmer Questions', path: '/questions', icon: <MessageSquare size={20} /> },
    { name: 'Notifications', path: '/notifications', icon: <Bell size={20} /> },
    { name: 'Backup & Restore', path: '/backup', icon: <DatabaseBackup size={20} /> },
    { name: 'Activity Logs', path: '/logs', icon: <ActivitySquare size={20} /> },
  ];

  return (
    <div className="w-64 bg-gray-900 text-white min-h-screen flex flex-col">
      <div className="p-5 border-b border-gray-800">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <span>🌾</span> Kisaan Madedgar
        </h2>
        <p className="text-xs text-gray-400 mt-1">Admin Panel</p>
      </div>
      
      <nav className="flex-1 overflow-y-auto py-4">
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-5 py-3 text-sm font-medium transition-colors ${
                    isActive 
                      ? 'bg-green-600 text-white' 
                      : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                  }`
                }
              >
                {item.icon}
                {item.name}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
