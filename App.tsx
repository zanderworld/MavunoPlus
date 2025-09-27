
import React, { useState, useMemo } from 'react';
import { TabId } from './types';
import { TABS } from './constants';
import NavBar from './components/NavBar';
import WeatherTab from './components/WeatherTab';
import CropDoctorTab from './components/CropDoctorTab';
import MarketTab from './components/MarketTab';
import LoansTab from './components/LoansTab';
import CommunityTab from './components/CommunityTab';
import RegistrationTab from './components/RegistrationTab';
import AlertsTab from './components/AlertsTab';
import ServicesTab from './components/ServicesTab';
import { PlantIcon } from './components/icons/PlantIcon';

const tabComponents: Record<TabId, React.FC> = {
  weather: WeatherTab,
  crop_doctor: CropDoctorTab,
  market: MarketTab,
  loans: LoansTab,
  community: CommunityTab,
  registration: RegistrationTab,
  alerts: AlertsTab,
  services: ServicesTab,
};


const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabId>('weather');
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  React.useEffect(() => {
    const timer = setTimeout(() => setIsInitialLoad(false), 8000); // Animation duration extended to 8 seconds
    return () => clearTimeout(timer);
  }, []);

  const activeTabIndex = useMemo(() => TABS.findIndex(tab => tab.id === activeTab), [activeTab]);

  if (isInitialLoad) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-green-500 text-white">
        <div className="animate-bounce">
          <PlantIcon className="w-24 h-24 text-white" />
        </div>
        <h1 className="text-4xl font-bold mt-4 animate-pulse">MavunoPlus</h1>
        <p className="text-lg mt-2">Your Farming Companion</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full max-w-md mx-auto bg-white font-sans flex flex-col shadow-2xl">
      <header className="bg-green-600 text-white p-4 flex items-center justify-center sticky top-0 z-10">
        <PlantIcon className="w-8 h-8 mr-2" />
        <h1 className="text-2xl font-bold">MavunoPlus</h1>
      </header>

      <main className="flex-grow relative overflow-hidden">
        {TABS.map((tab, index) => {
          const TabComponent = tabComponents[tab.id];
          const isActive = index === activeTabIndex;
          return (
            <div
              key={tab.id}
              className="absolute inset-0 transition-all duration-500 ease-in-out overflow-y-auto"
              style={{
                transform: `translateX(${(index - activeTabIndex) * 100}%)`,
                opacity: isActive ? 1 : 0,
                pointerEvents: isActive ? 'auto' : 'none',
              }}
            >
              <TabComponent />
            </div>
          );
        })}
      </main>

      <footer className="sticky bottom-0 bg-white border-t border-gray-200 z-10">
        <NavBar activeTab={activeTab} setActiveTab={setActiveTab} />
      </footer>
    </div>
  );
};

export default App;