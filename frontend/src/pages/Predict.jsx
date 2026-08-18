import React, { useState } from 'react';
import { apiService } from '../services/api';

export default function Predict() {
  const [formData, setFormData] = useState({
    quarter: 'Quarter1',
    department: 'sewing',
    day: 'Thursday',
    team: 8,
    targeted_productivity: 0.80,
    smv: 26.16,
    wip: 1108.0,
    over_time: 7080.0,
    incentive: 98.0,
    idle_time: 0.0,
    idle_men: 0.0,
    no_of_style_change: 0,
    no_of_workers: 59.0
  });

  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState(null);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? (value === '' ? '' : parseFloat(value)) : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await apiService.predictPerformance(formData);
      setPrediction(res);
    } catch (err) {
      setError(err.message || 'Failed to generate prediction');
    } finally {
      setLoading(false);
    }
  };

  const handleFillSample = (preset) => {
    if (preset === 'high') {
      setFormData({
        quarter: 'Quarter1',
        department: 'finishing',
        day: 'Sunday',
        team: 1,
        targeted_productivity: 0.80,
        smv: 11.41,
        wip: 968.0,
        over_time: 3960.0,
        incentive: 113.0,
        idle_time: 0.0,
        idle_men: 0.0,
        no_of_style_change: 0,
        no_of_workers: 33.0
      });
    } else {
      setFormData({
        quarter: 'Quarter3',
        department: 'sewing',
        day: 'Tuesday',
        team: 6,
        targeted_productivity: 0.70,
        smv: 30.10,
        wip: 1500.0,
        over_time: 9000.0,
        incentive: 0.0,
        idle_time: 30.0,
        idle_men: 10.0,
        no_of_style_change: 2,
        no_of_workers: 57.0
      });
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight font-outfit">
            Individual / Team Performance Predictor
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Input operational variables matching the exact feature schema used by the trained ML pipeline.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleFillSample('high')}
            className="text-xs px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 transition-all font-medium"
          >
            Load High-Prod Sample
          </button>
          <button
            type="button"
            onClick={() => handleFillSample('low')}
            className="text-xs px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 transition-all font-medium"
          >
            Load Bottleneck Sample
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Container */}
        <form onSubmit={handleSubmit} className="glass-panel rounded-2xl p-6 lg:col-span-7 space-y-6">
          {/* Section 1: Metadata */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400 mb-3 border-b border-white/5 pb-2">
              1. Organizational & Temporal Context
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs text-slate-300 font-medium mb-1">Quarter</label>
                <select
                  name="quarter"
                  value={formData.quarter}
                  onChange={handleChange}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="Quarter1">Quarter 1</option>
                  <option value="Quarter2">Quarter 2</option>
                  <option value="Quarter3">Quarter 3</option>
                  <option value="Quarter4">Quarter 4</option>
                  <option value="Quarter5">Quarter 5</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-300 font-medium mb-1">Department</label>
                <select
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:ring-2 focus:ring-indigo-500 outline-none capitalize"
                >
                  <option value="sewing">Sewing</option>
                  <option value="finishing">Finishing</option>
                  <option value="sweeping">Sweeping</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-300 font-medium mb-1">Day of Week</label>
                <select
                  name="day"
                  value={formData.day}
                  onChange={handleChange}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="Thursday">Thursday</option>
                  <option value="Saturday">Saturday</option>
                  <option value="Sunday">Sunday</option>
                  <option value="Monday">Monday</option>
                  <option value="Tuesday">Tuesday</option>
                  <option value="Wednesday">Wednesday</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-300 font-medium mb-1">Team (1-12)</label>
                <input
                  type="number"
                  name="team"
                  min="1"
                  max="12"
                  value={formData.team}
                  onChange={handleChange}
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Task Parameters */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400 mb-3 border-b border-white/5 pb-2">
              2. Workload & Task Standard
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-slate-300 font-medium mb-1">Target Productivity (0.01-1.00)</label>
                <input
                  type="number"
                  step="0.01"
                  name="targeted_productivity"
                  min="0.01"
                  max="1.0"
                  value={formData.targeted_productivity}
                  onChange={handleChange}
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 font-medium mb-1">SMV (Allocated Mins)</label>
                <input
                  type="number"
                  step="0.1"
                  name="smv"
                  min="0"
                  max="100"
                  value={formData.smv}
                  onChange={handleChange}
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 font-medium mb-1">Style Changes (0-10)</label>
                <input
                  type="number"
                  name="no_of_style_change"
                  min="0"
                  max="10"
                  value={formData.no_of_style_change}
                  onChange={handleChange}
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Operations & Workforce */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400 mb-3 border-b border-white/5 pb-2">
              3. Operational Resources & Incentives
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs text-slate-300 font-medium mb-1">Worker Count</label>
                <input
                  type="number"
                  step="0.5"
                  name="no_of_workers"
                  min="1"
                  max="200"
                  value={formData.no_of_workers}
                  onChange={handleChange}
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 font-medium mb-1">WIP (Unfinished Items)</label>
                <input
                  type="number"
                  name="wip"
                  min="0"
                  value={formData.wip}
                  onChange={handleChange}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 font-medium mb-1">Total Overtime (Mins)</label>
                <input
                  type="number"
                  name="over_time"
                  min="0"
                  value={formData.over_time}
                  onChange={handleChange}
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 font-medium mb-1">Financial Incentive (BDT)</label>
                <input
                  type="number"
                  name="incentive"
                  min="0"
                  value={formData.incentive}
                  onChange={handleChange}
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Interruptions */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400 mb-3 border-b border-white/5 pb-2">
              4. Interruption & Stoppage Metrics
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-300 font-medium mb-1">Idle Time (Mins)</label>
                <input
                  type="number"
                  name="idle_time"
                  min="0"
                  value={formData.idle_time}
                  onChange={handleChange}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 font-medium mb-1">Idle Workers Count</label>
                <input
                  type="number"
                  name="idle_men"
                  min="0"
                  value={formData.idle_men}
                  onChange={handleChange}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-sm shadow-lg shadow-indigo-500/30 transition-all flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Evaluating ML Model & SHAP Explainer...
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Generate Productivity Prediction & SHAP Analysis
              </>
            )}
          </button>
        </form>

        {/* Prediction Results Display */}
        <div className="lg:col-span-5 space-y-6">
          {prediction ? (
            <div className="glass-panel rounded-2xl p-6 border-l-4 border-l-indigo-500 space-y-6 animate-fadeIn">
              {/* Top Score Summary */}
              <div className="text-center pb-4 border-b border-white/10">
                <span className="text-xs uppercase font-bold tracking-wider text-slate-400">Predicted Productivity Score</span>
                <div className="text-4xl font-extrabold text-white font-outfit mt-1">
                  {(prediction.predicted_productivity * 100).toFixed(1)}%
                  <span className="text-sm font-normal text-slate-400 ml-2">({prediction.predicted_productivity})</span>
                </div>

                <div className="mt-3 flex items-center justify-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                    prediction.performance_category === 'Outstanding Performance' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' :
                    prediction.performance_category === 'High Performance' ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40' :
                    prediction.performance_category === 'Meets Expectations' ? 'bg-purple-500/20 text-purple-300 border-purple-500/40' :
                    'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  }`}>
                    {prediction.performance_category}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">
                    Gap vs Target: {prediction.productivity_gap >= 0 ? `+${(prediction.productivity_gap*100).toFixed(1)}%` : `${(prediction.productivity_gap*100).toFixed(1)}%`}
                  </span>
                </div>
              </div>

              {/* SHAP Feature Contribution Chart */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-300">SHAP Feature Impact Breakdown</h4>
                  <span className="text-[10px] text-slate-400">Green = Positive | Red = Drag</span>
                </div>

                <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                  {prediction.shap_contributions.map((item, idx) => {
                    const isPos = item.impact >= 0;
                    return (
                      <div key={idx} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-300 font-medium capitalize">{item.feature.replace(/_/g, ' ')}</span>
                          <span className={isPos ? 'text-emerald-400 font-mono' : 'text-rose-400 font-mono'}>
                            {isPos ? `+${item.impact}` : item.impact}
                          </span>
                        </div>
                        <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${isPos ? 'bg-emerald-500' : 'bg-rose-500'}`}
                            style={{ width: `${Math.min(Math.abs(item.impact) * 500, 100)}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Dynamic HR Recommendations */}
              <div className="pt-4 border-t border-white/10 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-300 flex items-center gap-1.5">
                  <svg className="w-4 h-4 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                  Actionable Decision-Support Recommendations
                </h4>

                <div className="space-y-2">
                  {prediction.recommendations.map((rec, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-slate-900/60 border border-indigo-500/20 text-xs text-slate-300 leading-relaxed flex items-start gap-2">
                      <span className="text-indigo-400 font-bold">•</span>
                      <span>{rec}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="glass-panel rounded-2xl p-8 text-center space-y-3 border-dashed border-2 border-slate-700/60">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-400 mx-auto flex items-center justify-center">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-base font-bold text-white">Awaiting Input Parameters</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Fill out the team performance metrics on the left form and click <strong>Generate Productivity Prediction</strong> to inspect real ML output & SHAP explainability.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
