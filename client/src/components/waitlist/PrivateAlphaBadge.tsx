import React from 'react';

export function PrivateAlphaBadge() {
  return (
    <div className="fixed top-4 right-4 z-40 flex items-center">
      <div 
        className="px-3 py-1.5 bg-green-500/10 text-white-500 border border-green-500/20 rounded-full text-xs font-medium flex items-center gap-2 cursor-pointer group relative"
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-pulse absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
        </span>
        Prescient - Private Alpha
        
        {/* Custom tooltip implementation */}
        <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-full mt-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50 pointer-events-none">
          <div className="bg-white p-4 rounded-lg shadow-lg max-w-md mt-2 text-sm">
            <p className="font-medium mb-2 text-gray-800">
              Prescient is a predictive health platform that lets you upload and organize your complete medical history, analyze it with AI, and instantly connect with verified doctors worldwide for second opinions or consultations — all from a private, user-controlled dashboard.
            </p>
            <p className="font-medium text-green-600">
              V2 Alpha launching soon — fully HIPAA and GDPR compliant
            </p>
          </div>
          <div className="w-4 h-4 bg-white transform rotate-45 absolute -top-2 left-1/2 -translate-x-1/2 shadow-lg"></div>
        </div>
      </div>
    </div>
  );
}