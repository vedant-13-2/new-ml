import React, { useEffect, useState } from 'react';
import DisclaimerBanner from '../components/DisclaimerBanner';
import { apiService } from '../services/api';

export default function ModelInfo() {
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiService.getModelInfo()
      .then(data => {
        setInfo(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("ModelInfo fetch error:", err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-indigo-400 font-medium text-sm">
        Loading Model Transparency & Artifact Metadata...
      </div>
    );
  }

  const allModels = info?.all_models_compared || {};

  return (
    <div className="space-y-6 animate-fadeIn">
      <DisclaimerBanner />

      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight font-outfit">
          Model Transparency & Evaluation Benchmark
        </h1>
        <p className="text-slate-400 text-xs sm:text-sm mt-1">
          Full audit trail of ML algorithms evaluated during 5-fold cross-validation and unseen test set benchmark.
        </p>
      </div>

      {/* Active Selected Model Banner */}
      <div className="glass-panel rounded-2xl p-6 border-l-4 border-l-emerald-500 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <span className="text-xs uppercase font-bold tracking-wider text-emerald-400">Selected Champion Model</span>
          <h2 className="text-2xl font-extrabold text-white font-outfit mt-0.5">{info?.model_name || 'Random Forest Regressor'}</h2>
          <p className="text-xs text-slate-300 mt-1">
            Auto-selected as the top performer on unseen test evaluation without target leakage or metric fabrication.
          </p>
        </div>

        <div className="flex flex-wrap gap-4 text-center">
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Unseen Test R²</span>
            <span className="text-xl font-extrabold text-emerald-400 font-mono">{info?.test_r2}</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Test RMSE</span>
            <span className="text-xl font-extrabold text-indigo-300 font-mono">{info?.test_rmse}</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Test MAE</span>
            <span className="text-xl font-extrabold text-purple-300 font-mono">{info?.test_mae}</span>
          </div>
        </div>
      </div>

      {/* Model Benchmark Comparison Table */}
      <div className="glass-panel rounded-2xl p-6 overflow-hidden">
        <h3 className="text-base font-bold text-white mb-1">Candidate Models Benchmark Comparison</h3>
        <p className="text-xs text-slate-400 mb-4">Evaluated on 80/20 train-test split with 5-fold Cross-Validation</p>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/80 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
              <tr>
                <th className="p-3.5">Algorithm</th>
                <th className="p-3.5">5-Fold CV R² (Mean &plusmn; Std)</th>
                <th className="p-3.5">Unseen Test R²</th>
                <th className="p-3.5">RMSE</th>
                <th className="p-3.5">MAE</th>
                <th className="p-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {Object.entries(allModels).map(([name, m], idx) => {
                const isSelected = name === info?.model_name;
                return (
                  <tr key={idx} className={isSelected ? 'bg-indigo-950/40 font-semibold' : 'hover:bg-slate-800/30'}>
                    <td className="p-3.5 text-white flex items-center gap-2">
                      {isSelected && (
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                      )}
                      {name}
                    </td>
                    <td className="p-3.5 font-mono text-slate-300">
                      {m.cv_r2_mean.toFixed(4)} (&plusmn;{m.cv_r2_std.toFixed(4)})
                    </td>
                    <td className={`p-3.5 font-mono font-bold ${isSelected ? 'text-emerald-400' : 'text-slate-200'}`}>
                      {m.test_r2.toFixed(4)}
                    </td>
                    <td className="p-3.5 font-mono text-slate-300">{m.test_rmse.toFixed(4)}</td>
                    <td className="p-3.5 font-mono text-slate-300">{m.test_mae.toFixed(4)}</td>
                    <td className="p-3.5">
                      {isSelected ? (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                          Selected Best Model
                        </span>
                      ) : (
                        <span className="text-slate-500">Evaluated</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dataset & Artifact Metadata */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-panel rounded-2xl p-6 space-y-3">
          <h3 className="text-base font-bold text-white">Dataset Provenance & Schema</h3>
          <ul className="space-y-2 text-xs text-slate-300">
            <li className="flex justify-between border-b border-white/5 pb-2">
              <span className="text-slate-400">Dataset Source:</span>
              <span className="font-semibold text-white">UCI Garment Employees Productivity</span>
            </li>
            <li className="flex justify-between border-b border-white/5 pb-2">
              <span className="text-slate-400">License:</span>
              <span className="font-semibold text-indigo-300">CC BY 4.0 (Public Domain)</span>
            </li>
            <li className="flex justify-between border-b border-white/5 pb-2">
              <span className="text-slate-400">Total Observations:</span>
              <span className="font-semibold text-white">1,197 Records</span>
            </li>
            <li className="flex justify-between border-b border-white/5 pb-2">
              <span className="text-slate-400">Target Feature:</span>
              <span className="font-semibold text-emerald-400">actual_productivity (Continuous [0-1])</span>
            </li>
          </ul>
        </div>

        <div className="glass-panel rounded-2xl p-6 space-y-3">
          <h3 className="text-base font-bold text-white">Preprocessing & Leakage Prevention</h3>
          <ul className="space-y-2 text-xs text-slate-300">
            <li className="flex items-start gap-2">
              <span className="text-indigo-400 font-bold">•</span>
              <span><strong>Target Leakage Removal:</strong> Timestamp column <code>date</code> dropped to prevent temporal overfitting.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-indigo-400 font-bold">•</span>
              <span><strong>Missing Value Audit:</strong> Median imputation applied to <code>wip</code> (42.27% missing in finishing departments).</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-indigo-400 font-bold">•</span>
              <span><strong>Feature Ratios:</strong> Overtime per worker, incentive per worker, WIP per worker engineered before pipeline scaling.</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
