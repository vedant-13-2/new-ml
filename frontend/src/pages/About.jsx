import React from 'react';

export default function About() {
  return (
    <div className="space-y-6 animate-fadeIn max-w-4xl">
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight font-outfit">
          About PerformAI & Predictive Engine Framework
        </h1>
        <p className="text-slate-400 text-xs sm:text-sm mt-1">
          Full-stack Employee Performance & Productivity Prediction System demonstrating production-style Machine Learning, Explainable AI (SHAP), REST API architecture, and high-performance design.
        </p>
      </div>

      <div className="glass-panel rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-white">System Architecture & Technology Stack</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
            <span className="font-bold text-indigo-400 block text-sm">Machine Learning & Analytics</span>
            <p className="text-slate-300 leading-relaxed">
              Scikit-Learn, XGBoost, LightGBM, SHAP (SHapley Additive exPlanations), Joblib artifact serialization, 5-Fold Cross Validation, and 80/20 train-test benchmark.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
            <span className="font-bold text-indigo-400 block text-sm">Backend & Persistence</span>
            <p className="text-slate-300 leading-relaxed">
              FastAPI asynchronous Python web framework, Pydantic data validation, SQLAlchemy ORM, SQLite database logging, CORS security, and Swagger UI auto-documentation.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
            <span className="font-bold text-indigo-400 block text-sm">Frontend User Experience</span>
            <p className="text-slate-300 leading-relaxed">
              React + Vite, Tailwind CSS, Lucide icons, glassmorphic UI tokens, micro-animations, and dynamic prediction form matching exact trained feature schema.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
            <span className="font-bold text-indigo-400 block text-sm">Testing & DevOps</span>
            <p className="text-slate-300 leading-relaxed">
              Automated Pytest unit & endpoint integration suite, Docker containerization, and Docker Compose orchestration.
            </p>
          </div>
        </div>
      </div>

      <div className="glass-panel rounded-2xl p-6 space-y-3">
        <h2 className="text-lg font-bold text-white">Ethical Considerations & Privacy Protection</h2>
        <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
          <li className="flex items-start gap-2">
            <span className="text-indigo-400 font-bold">•</span>
            <span><strong>No Synthetic Data Fabrication:</strong> Strictly trained on 1,197 real-world observations from the UCI Garment Employees Productivity dataset under CC BY 4.0 license.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-indigo-400 font-bold">•</span>
            <span><strong>Privacy & Anonymization:</strong> No Personally Identifiable Information (PII) such as individual employee names, SSNs, or personal emails are collected or stored. Metrics are aggregated at the operational team unit level.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-indigo-400 font-bold">•</span>
            <span><strong>Human-in-the-Loop Governance:</strong> Automated predictions must serve solely as decision-support indicators. HR managers and human supervisors retain full accountability for operational planning.</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
