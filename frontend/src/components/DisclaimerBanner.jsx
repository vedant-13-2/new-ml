import React from 'react';

export default function DisclaimerBanner() {
  return (
    <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 mb-6 backdrop-blur-md flex items-start gap-3 text-amber-200 text-sm shadow-lg">
      <div className="p-2 bg-amber-500/20 rounded-lg text-amber-400 shrink-0 mt-0.5">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
        </svg>
      </div>
      <div className="space-y-1">
        <span className="font-semibold text-amber-300 block">Responsible AI & Decision-Support Safeguard</span>
        <p className="text-amber-200/90 text-xs sm:text-sm leading-relaxed">
          PerformAI predictions and recommendations are engineered solely as <strong>analytical decision-support tools</strong> for operational planning. 
          Models must <strong>NEVER</strong> be used as the sole basis for hiring, promotion, compensation, disciplinary action, or termination decisions. Human oversight and contextual evaluation are strictly mandatory.
        </p>
      </div>
    </div>
  );
}
