import React, { useEffect, useState } from 'react';
import Modal from '../components/Modal';
import { apiService } from '../services/api';

export default function History() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    apiService.getHistory(0, 100)
      .then(data => {
        setHistory(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("History fetch error:", err);
        setLoading(false);
      });
  }, []);

  const filtered = history.filter(item => 
    item.department?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.performance_category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    `Team ${item.team}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight font-outfit">
            Prediction History Audit Log
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Persisted historical predictions stored in SQLite database. Re-inspect SHAP attributions and recommendations.
          </p>
        </div>

        <input
          type="text"
          placeholder="Filter by team, department, category..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-xs text-white outline-none w-full sm:w-64"
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48 text-indigo-400 font-medium text-sm">
          Fetching Prediction History Records...
        </div>
      ) : (
        <div className="glass-panel rounded-2xl p-6 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/80 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                <tr>
                  <th className="p-3.5">Log ID</th>
                  <th className="p-3.5">Timestamp (UTC)</th>
                  <th className="p-3.5">Department</th>
                  <th className="p-3.5">Team</th>
                  <th className="p-3.5">Predicted Score</th>
                  <th className="p-3.5">Category</th>
                  <th className="p-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="p-8 text-center text-slate-500">
                      No prediction logs found in history database. Generate predictions on the Predict page to populate logs!
                    </td>
                  </tr>
                ) : (
                  filtered.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-3.5 font-mono text-slate-400">#{item.id}</td>
                      <td className="p-3.5 text-slate-300">{new Date(item.timestamp).toLocaleString()}</td>
                      <td className="p-3.5 capitalize text-slate-200">{item.department}</td>
                      <td className="p-3.5 font-semibold text-slate-300">Team {item.team}</td>
                      <td className="p-3.5 font-bold text-white font-mono">
                        {(item.predicted_score * 100).toFixed(1)}%
                      </td>
                      <td className="p-3.5">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-800 text-indigo-300 border border-indigo-500/30">
                          {item.performance_category}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        <button
                          onClick={() => setSelectedRecord(item)}
                          className="px-3 py-1.5 rounded-lg bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-200 border border-indigo-500/30 font-medium transition-all"
                        >
                          View SHAP Details
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SHAP Inspection Modal */}
      <Modal
        isOpen={!!selectedRecord}
        onClose={() => setSelectedRecord(null)}
        title={`Prediction Audit Details - Record #${selectedRecord?.id}`}
      >
        {selectedRecord && (
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 rounded-xl bg-slate-900 border border-slate-800">
              <div>
                <span className="text-slate-400 text-[11px] block">Predicted Score</span>
                <span className="text-xl font-bold text-white font-mono">
                  {(selectedRecord.predicted_score * 100).toFixed(1)}%
                </span>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
                {selectedRecord.performance_category}
              </span>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-300 mb-2">Historical SHAP Contributions</h4>
              <div className="space-y-2">
                {selectedRecord.shap_contributions?.map((c, idx) => (
                  <div key={idx} className="flex justify-between items-center p-2 rounded-lg bg-slate-900/50 border border-slate-800 text-xs">
                    <span className="text-slate-300 font-medium capitalize">{c.feature.replace(/_/g, ' ')}</span>
                    <span className={c.impact >= 0 ? 'text-emerald-400 font-mono font-bold' : 'text-rose-400 font-mono font-bold'}>
                      {c.impact >= 0 ? `+${c.impact}` : c.impact}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-300 mb-2">Generated Recommendations</h4>
              <div className="space-y-1.5">
                {selectedRecord.recommendations?.map((r, idx) => (
                  <div key={idx} className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300">
                    • {r}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
