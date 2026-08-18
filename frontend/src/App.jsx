import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Predict from './pages/Predict';
import BatchPredict from './pages/BatchPredict';
import Analytics from './pages/Analytics';
import History from './pages/History';
import About from './pages/About';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div className="min-h-screen bg-[#0f0f17] text-slate-100 flex flex-col font-sans">
      <Navbar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
        <main className="flex-1 p-6 sm:p-8 overflow-y-auto max-w-7xl mx-auto w-full">
          {activeTab === 'dashboard' && <Dashboard onNavigatePredict={() => setActiveTab('predict')} />}
          {activeTab === 'predict' && <Predict />}
          {activeTab === 'batch' && <BatchPredict />}
          {activeTab === 'analytics' && <Analytics />}
          {activeTab === 'history' && <History />}
          {activeTab === 'about' && <About />}
        </main>
      </div>
    </div>
  );
}
