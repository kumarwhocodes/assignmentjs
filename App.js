import React, { useState } from 'react';
import PurchaseEntry from './components/PurchaseEntry';
import PurchaseReport from './components/PurchaseReport';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('purchase');

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Header */}
      <div className="bg-green-800 text-white px-8 py-6">
        <h1 className="text-3xl font-bold">Inventory Management System UI</h1>
        <p className="text-green-200 mt-1 text-sm">Spring Boot connected React frontend</p>
      </div>

      {/* Tab Buttons */}
      <div className="px-8 mt-4 flex gap-3">
        <button
          onClick={() => setActiveTab('purchase')}
          className={`px-5 py-2 rounded border font-medium text-sm ${
            activeTab === 'purchase'
              ? 'bg-green-800 text-white border-green-800'
              : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
          }`}
        >
          Add Purchase Entry
        </button>
        <button
          onClick={() => setActiveTab('report')}
          className={`px-5 py-2 rounded border font-medium text-sm ${
            activeTab === 'report'
              ? 'bg-green-800 text-white border-green-800'
              : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
          }`}
        >
          Fetch Report
        </button>
      </div>

      {/* Content */}
      <div className="px-8 py-6">
        {activeTab === 'purchase' ? <PurchaseEntry /> : <PurchaseReport />}
      </div>

    </div>
  );
}

export default App;
