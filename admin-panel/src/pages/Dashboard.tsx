import { useState } from 'react';
import CropPanel from '../components/CropPanel';
import DiseasesPanel from '../components/DiseasesPanel';
import MarketPanel from '../components/MarketPanel';
import SeasonalAdvicePanel from '../components/SeasonalAdvicePanel';
import SoilPanel from '../components/SoilPanel';
import WeatherPanel from '../components/WeatherPanel';
import QuestionsPanel from '../components/QuestionsPanel';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('diseases');

  const tabs = [
    { id: 'crops', label: '🌾 Crops', icon: '🌾' },
    { id: 'diseases', label: '🦠 Diseases', icon: '🦠' },
    { id: 'weather', label: '🌦️ Weather Tips', icon: '🌦️' },
    { id: 'market', label: '💰 Market Prices', icon: '💰' },
    { id: 'soil', label: '🌱 Soil Tips', icon: '🌱' },
    { id: 'advice', label: '📚 Seasonal Advice', icon: '📚' },
    { id: 'questions', label: '💬 Ask Expert', icon: '💬' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Tab Navigation */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex overflow-x-auto space-x-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-4 font-medium whitespace-nowrap transition ${
                  activeTab === tab.id
                    ? 'border-b-2 border-green-600 text-green-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {activeTab === 'crops' && <CropPanel />}
        {activeTab === 'diseases' && <DiseasesPanel />}
        {activeTab === 'weather' && <WeatherPanel />}
        {activeTab === 'market' && <MarketPanel />}
        {activeTab === 'soil' && <SoilPanel />}
        {activeTab === 'advice' && <SeasonalAdvicePanel />}
        {activeTab === 'questions' && <QuestionsPanel />}
      </div>
    </div>
  );
}