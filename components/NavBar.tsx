
import React from 'react';
import { TabId } from '../types';
import { TABS } from '../constants';

interface NavBarProps {
  activeTab: TabId;
  setActiveTab: (tabId: TabId) => void;
}

const NavBar: React.FC<NavBarProps> = ({ activeTab, setActiveTab }) => {
  return (
    <nav className="flex items-center p-1 overflow-x-auto whitespace-nowrap">
      {TABS.map((tab) => {
        const isActive = activeTab === tab.id;
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex flex-col items-center justify-center flex-shrink-0 w-24 p-2 rounded-lg transition-all duration-300 ease-in-out transform hover:bg-green-100 focus:outline-none ${
              isActive ? 'text-green-600' : 'text-gray-500'
            }`}
          >
            <Icon className={`w-7 h-7 mb-1 transition-transform duration-300 ${isActive ? 'scale-110' : 'scale-100'}`} />
            <span className={`text-xs font-semibold ${isActive ? 'font-bold' : 'font-normal'}`}>
              {tab.label}
            </span>
             {isActive && (
              <div className="w-8 h-1 bg-green-600 rounded-full mt-1 transition-all duration-300"></div>
            )}
          </button>
        );
      })}
    </nav>
  );
};

export default NavBar;