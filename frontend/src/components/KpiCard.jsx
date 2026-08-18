import React from 'react';

export default function KpiCard({ title, value, subtitle, icon, badge, trendColor = 'text-emerald-400' }) {
  return (
    <div className="glass-panel glass-panel-hover rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between">
      <div className="flex items-start justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-1">
            {title}
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-outfit">
            {value}
          </div>
        </div>
        {icon && (
          <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
            {icon}
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between pt-3 border-t border-white/5 text-xs">
        <span className="text-slate-400">{subtitle}</span>
        {badge && (
          <span className={`font-semibold px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 ${trendColor}`}>
            {badge}
          </span>
        )}
      </div>
    </div>
  );
}
