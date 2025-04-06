import React from 'react';
import { useAuth } from '@/lib/auth-context';

export function PrivateAlphaBadge() {
  const { isLoggedIn, logout } = useAuth();
  
  if (!isLoggedIn) return null;
  
  return (
    <div className="fixed top-4 right-4 z-40 flex items-center">
      <div className="px-3 py-1.5 bg-green-500/10 text-green-500 border border-green-500/20 rounded-full text-xs font-medium flex items-center gap-2">
        <span className="relative flex h-2 w-2">
          <span className="animate-pulse absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
        </span>
        Private Alpha
      </div>
      <button 
        onClick={logout}
        className="ml-3 text-xs text-muted-foreground hover:text-foreground transition-colors"
      >
        Log out
      </button>
    </div>
  );
}