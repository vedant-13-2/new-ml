import React, { useState } from 'react';
import { apiService } from '../services/api';

export default function BatchPredict() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [batchData, setBatchData] = useState(null);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected && selected.name.endsWith('.csv')) {
      setFile(selected);
      setError(null);
    } else {
      setError('Please upload a valid .csv file.');
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Select a CSV file first.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await apiService.predictBatch(file);
      setBatchData(res);
    } catch (err) {
      setError(err.message || 'Failed to process CSV file.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadCSV = () => {
    if (!batchData || !batchData.predictions) return;

    const headers = ['Quarter', 'Department', 'Day', 'Team', 'TargetedProductivity', 'PredictedProductivity', 'PerformanceCategory'];
    const rows = batchData.predictions.map(p => [
      p.quarter || 'Quarter1',
      p.department || 'sewing',
      p.day || 'Thursday',
      p.team || 1,
      p.targeted_productivity,
      p.predicted_productivity,
      `"${p.performance_category}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `performai_batch_results_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredPredictions = batchData?.predictions?.filter(p => 
    p.department?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.performance_category?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div className="space-y-6 animate-fadeIn">
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight font-outfit">
          Batch CSV Performance Prediction
        </h1>
        <p className="text-slate-400 text-xs sm:text-sm mt-1">
          Upload operational CSV spreadsheets to evaluate multiple teams simultaneously and export actionable predictions.
        </p>
      </div>

      {/* CSV File Upload Dropzone */}
      <div className="glass-panel rounded-2xl p-8 text-center border-2 border-dashed border-indigo-500/30 hover:border-indigo-500/60 transition-all">
        <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-400 mx-auto flex items-center justify-center mb-3">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
        </div>

        <h3 className="text-base font-bold text-white mb-1">Select or Drag CSV File</h3>
        <p className="text-xs text-slate-400 max-w-md mx-auto mb-4">
          Required columns: <code>quarter, department, day, team, targeted_productivity, smv, over_time, incentive, no_of_workers</code>
        </p>

        <input
          type="file"
          accept=".csv"
          onChange={handleFileChange}
          className="hidden"
          id="csv-file-input"
        />

        <div className="flex flex-wrap items-center justify-center gap-3">
          <label
            htmlFor="csv-file-input"
            className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs border border-slate-700 cursor-pointer transition-all"
          >
            {file ? file.name : 'Choose CSV File'}
          </label>

          <button
            onClick={handleUpload}
            disabled={!file || loading}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 text-white font-bold text-xs shadow-lg shadow-indigo-500/30 transition-all flex items-center gap-2"
          >
            {loading ? 'Processing Batch...' : 'Run Batch Prediction'}
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs max-w-lg mx-auto">
            {error}
          </div>
        )}
      </div>

      {/* Batch Results Output */}
      {batchData && (
        <div className="space-y-6 animate-fadeIn">
          {/* Summary KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="glass-panel rounded-xl p-4">
              <span className="text-xs text-slate-400 block">Total Teams Evaluated</span>
              <span className="text-2xl font-bold text-white font-outfit">{batchData.total_rows} Records</span>
            </div>
            <div className="glass-panel rounded-xl p-4">
              <span className="text-xs text-slate-400 block">Average Predicted Score</span>
              <span className="text-2xl font-bold text-indigo-400 font-outfit">
                {(batchData.average_predicted_productivity * 100).toFixed(1)}%
              </span>
            </div>
            <div className="glass-panel rounded-xl p-4 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400 block">Export Options</span>
                <span className="text-xs text-emerald-400 font-semibold">CSV Ready</span>
              </div>
              <button
                onClick={handleDownloadCSV}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download CSV Report
              </button>
            </div>
          </div>

          {/* Table Container */}
          <div className="glass-panel rounded-2xl p-6 overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <h3 className="text-base font-bold text-white">Batch Output Preview</h3>
              <input
                type="text"
                placeholder="Search department or performance category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-1.5 text-xs text-white outline-none w-full sm:w-64"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900/80 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                  <tr>
                    <th className="p-3">Index</th>
                    <th className="p-3">Target Prod</th>
                    <th className="p-3">Predicted Score</th>
                    <th className="p-3">Performance Category</th>
                    <th className="p-3">Primary Factor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredPredictions.slice(0, 15).map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-3 font-mono text-slate-400">#{idx + 1}</td>
                      <td className="p-3 text-slate-300">{(item.targeted_productivity * 100).toFixed(0)}%</td>
                      <td className="p-3 font-bold text-white font-mono">
                        {(item.predicted_productivity * 100).toFixed(1)}%
                      </td>
                      <td className="p-3">
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-800 text-indigo-300 border border-indigo-500/30">
                          {item.performance_category}
                        </span>
                      </td>
                      <td className="p-3 text-slate-400 capitalize">
                        {item.shap_contributions?.[0]?.feature?.replace(/_/g, ' ') || 'SMV Target'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
