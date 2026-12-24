import React from 'react';
import { useNavigate } from 'react-router-dom';
import { User, ShieldCheck, ArrowRight } from 'lucide-react';
import { AuthLayout } from '../../layouts/AuthLayout';
import { useAuth } from '../../store/AuthContext';
import { Button } from '../../components/ui/Button';

export const RoleSelectPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <AuthLayout>
      <div className="text-center mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          Welcome to AssetLab AI
        </h1>
        <p className="text-sm text-slate-500 mt-2">Select your login type to continue</p>
      </div>

      {isAuthenticated && (
        <div className="mb-6 rounded-2xl border border-blue-200 bg-blue-50/70 p-4 flex items-center justify-between gap-3">
          <div className="text-sm text-blue-900">
            <span className="font-semibold">Active session detected</span>
            <p className="text-xs text-blue-700 mt-0.5">
              Continue as {isAdmin ? 'Administrator' : 'User'}
            </p>
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => navigate(isAdmin ? '/admin/dashboard' : '/dashboard')}
          >
            Resume
          </Button>
        </div>
      )}

      <div className="space-y-4">
        <button
          type="button"
          onClick={() => navigate('/login')}
          className="w-full text-left rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-blue-300 hover:shadow-md transition-all flex items-center gap-4 group cursor-pointer"
        >
          <div className="h-12 w-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-colors">
            <User className="h-6 w-6" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-base font-semibold text-slate-900">User Login</h2>
            <p className="text-sm text-slate-500 mt-0.5">Access your portfolio, assets, and AI lab</p>
          </div>
          <ArrowRight className="h-5 w-5 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => navigate('/admin/login')}
          className="w-full text-left rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-purple-300 hover:shadow-md transition-all flex items-center gap-4 group cursor-pointer"
        >
          <div className="h-12 w-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0 group-hover:bg-purple-600 group-hover:text-white transition-colors">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-base font-semibold text-slate-900">Admin Login</h2>
            <p className="text-sm text-slate-500 mt-0.5">Manage users, system reports, and settings</p>
          </div>
          <ArrowRight className="h-5 w-5 text-slate-400 group-hover:text-purple-600 group-hover:translate-x-0.5 transition-all shrink-0" />
        </button>
      </div>
    </AuthLayout>
  );
};
