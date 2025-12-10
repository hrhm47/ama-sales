import React, { useState } from 'react';
import { Upload, Loader2, FileSpreadsheet, CheckCircle, XCircle } from 'lucide-react';
import api from '../api';
import clsx from 'clsx';

const InventorySimulator = ({ onComplete }) => {
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null); // 'available', 'oos'

  const handleSimulateUpload = async () => {
    setScanning(true);
    setResult(null);
    
    // Create dummy file for simulation
    const blob = new Blob(["dummy content"], { type: 'text/plain' });
    const formData = new FormData();
    formData.append('file', blob, "inventory_check.xlsx");

    try {
      const res = await api.post('/inventory/check-simulation', formData);
      setResult(res.data.available ? 'available' : 'oos');
      if (onComplete) onComplete(res.data.available ? 'available' : 'oos');
    } catch (error) {
      console.error('Simulation failed', error);
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="w-full">
      {!result && !scanning && (
        <button 
          onClick={handleSimulateUpload}
          className="w-full py-12 border-2 border-dashed border-gray-300 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all flex flex-col items-center justify-center text-gray-500 group"
        >
          <div className="bg-blue-100 p-4 rounded-full mb-4 group-hover:scale-110 transition-transform">
            <Upload className="text-blue-600" size={32} />
          </div>
          <span className="font-bold text-lg text-gray-700">Upload Stock Sheet</span>
          <span className="text-sm text-gray-400 mt-2">Supports .xlsx, .csv (Simulated)</span>
        </button>
      )}

      {scanning && (
        <div className="flex flex-col items-center justify-center py-12 animate-fade-in">
          <div className="relative mb-4">
            <div className="absolute inset-0 bg-blue-100 rounded-full animate-ping"></div>
            <div className="relative bg-white p-4 rounded-full border-2 border-blue-100">
               <Loader2 className="animate-spin text-blue-600" size={40} />
            </div>
          </div>
          <p className="text-gray-800 font-bold text-lg">Analyzing Inventory...</p>
          <p className="text-gray-400 text-sm">Parsing Excel Rows</p>
        </div>
      )}

      {result === 'available' && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-6 text-center animate-fade-in">
          <div className="flex justify-center mb-3">
            <CheckCircle size={48} className="text-green-500" />
          </div>
          <h3 className="text-xl font-bold text-green-800 mb-1">Stock Verified!</h3>
          <p className="text-green-700 mb-4">Found 150 units in Bin A-12</p>
        </div>
      )}

      {result === 'oos' && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center animate-fade-in">
          <div className="flex justify-center mb-3">
            <XCircle size={48} className="text-red-500" />
          </div>
          <h3 className="text-xl font-bold text-red-800 mb-1">Out of Stock</h3>
          <p className="text-red-700 mb-4">No inventory found in current warehouse</p>
        </div>
      )}
    </div>
  );
};

export default InventorySimulator;
