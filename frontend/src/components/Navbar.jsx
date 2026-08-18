import React, { useEffect, useState } from 'react';
import { apiService } from '../services/api';

export default function Navbar() {
  const [status, setStatus] = useState({ online: false, model: 'Random Forest' });

  useEffect(() => {
    apiService.getHealth()
      .then(res => setStatus({ online: res.status === 'healthy', model: res.model_name }))
      .catch(() => setStatus({ online: false, model: 'Offline' }));
  }, []);

  return (
    <header className="h-16 border-b border-white/10 bg-[#151521]/80 backdrop-blur-md sticky top-0 z-40 px-6 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <div>
          <span className="font-extrabold text-xl tracking-tight text-white font-outfit flex items-center gap-2">
            Perform<span className="gradient-text">AI</span>
            <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              v1.0 ML SaaS
            </span>
          </span>
          <p className="text-xs text-slate-400 font-medium">Garment Industry Employee Productivity System</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Model Status Pill */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700 text-xs">
          <span className="text-slate-400">Active Model:</span>
          <span className="font-semibold text-indigo-300">{status.model}</span>
        </div>

        {/* Server Health Status */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700 text-xs">
          <span className={`w-2.5 h-2.5 rounded-full ${status.online ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'}`}></span>
          <span className="font-medium text-slate-300">{status.online ? 'Backend Connected' : 'Disconnected'}</span>
        </div>

        {/* API Docs Button */}
        <a
          href="http://localhost:8000/docs"
          target="_blank"
          rel="noreferrer"
          className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-200 border border-indigo-500/40 transition-all flex items-center gap-1.5"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/>
          </svg>
          API Docs (/docs)
        </a>
      </div>
    </header>
  );
}
