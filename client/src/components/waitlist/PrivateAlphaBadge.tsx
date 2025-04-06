import React from 'react';

export function PrivateAlphaBadge() {
  return (
    <div className="fixed top-4 right-4 z-40 flex items-center">
      <div 
        className="px-4 py-2 bg-green-500/10 text-white-500 border border-green-500/20 rounded-full text-xs font-medium flex items-center gap-2 cursor-pointer group relative"
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-pulse absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
        </span>
        Prescient - Private Alpha

        {/* Responsive tooltip */}
        <div className="absolute top-full right-0 mt-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50 pointer-events-none">
          <div className="bg-white px-6 py-5 rounded-2xl shadow-xl w-[320px] max-w-sm text-[12px] leading-[1.6] text-gray-800">
            <p className="font-medium mb-3">
              Prescient is a predictive health platform that lets you upload and organize your complete medical history, analyze it with AI, and instantly connect with verified doctors worldwide for second opinions or consultations — all from a private, user-controlled dashboard.
            </p>
            <p className="font-medium text-green-600">
              V2 Alpha launching soon — fully HIPAA and GDPR compliant
            </p>
          </div>
          <div className="w-4 h-4 bg-white transform rotate-45 absolute -top-2 right-4 shadow-xl"></div>
        </div>
      </div>
    </div>
  );
}
