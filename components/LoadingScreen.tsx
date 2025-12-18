import React from 'react';
import { Wallet } from 'lucide-react';

export const LoadingScreen: React.FC = () => {
  return (
    <div className="fixed inset-0 bg-slate-950 z-50 flex flex-col items-center justify-center">
      <div className="relative">
        <div className="absolute inset-0 bg-emerald-500 rounded-full blur-xl opacity-20 animate-ping"></div>
        <div className="relative z-10 w-20 h-20 bg-slate-900 border border-slate-800 rounded-2xl shadow-xl flex items-center justify-center">
          <Wallet className="text-emerald-500 animate-bounce" size={40} />
        </div>
      </div>
      
      <div className="mt-8 flex flex-col items-center">
        <h2 className="text-xl font-bold text-slate-200 tracking-tight">Outflow</h2>
        <div className="flex items-center gap-1 mt-2">
          <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
          <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
          <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce"></span>
        </div>
        <p className="text-xs text-slate-500 mt-2 font-medium">Connecting to database...</p>
      </div>
    </div>
  );
};
