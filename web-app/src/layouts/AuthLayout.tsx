import React from 'react';
import { FlaskConical } from 'lucide-react';
import { Link } from 'react-router-dom';

export const AuthLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
      <header className="px-6 py-5">
        <Link to="/" className="inline-flex items-center gap-2.5 group">
          <div className="h-9 w-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-sm group-hover:bg-blue-600 transition-colors">
            <FlaskConical className="h-5 w-5" />
          </div>
          <div>
            <span className="text-base font-bold tracking-tight text-slate-900">AssetLab AI</span>
            <span className="block text-[11px] font-medium text-slate-500 leading-none">
              Laboratory &amp; Asset Intelligence
            </span>
          </div>
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md">{children}</div>
      </main>

      <footer className="py-5 text-center text-xs text-slate-400">
        AssetLab AI Platform &bull; Shared Django &amp; MySQL Backend
      </footer>
    </div>
  );
};
