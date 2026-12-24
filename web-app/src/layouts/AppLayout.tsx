import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Box,
  BrainCircuit,
  PieChart,
  Settings,
  FileText,
  Sparkles,
  CreditCard,
  Users,
  BarChart3,
  Sliders,
  LogOut,
  Menu,
  X,
  FlaskConical,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../store/AuthContext';
import { useToast } from '../store/ToastContext';

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
}

const USER_NAV: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
  { to: '/assets', label: 'Assets', icon: <Box className="h-4 w-4" /> },
  { to: '/ai-analytics', label: 'AI Analytics', icon: <BrainCircuit className="h-4 w-4" /> },
  { to: '/portfolio', label: 'Portfolio', icon: <PieChart className="h-4 w-4" /> },
  { to: '/lab-report', label: 'Lab Reports', icon: <FileText className="h-4 w-4" /> },
  { to: '/ai-assign', label: 'AI Assign', icon: <Sparkles className="h-4 w-4" /> },
  { to: '/subscription', label: 'Subscription', icon: <CreditCard className="h-4 w-4" /> },
  { to: '/settings', label: 'Settings', icon: <Settings className="h-4 w-4" /> },
];

const ADMIN_NAV: NavItem[] = [
  { to: '/admin/dashboard', label: 'Admin Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
  { to: '/admin/users', label: 'User Management', icon: <Users className="h-4 w-4" /> },
  { to: '/admin/reports', label: 'System Reports', icon: <BarChart3 className="h-4 w-4" /> },
  { to: '/admin/settings', label: 'System Settings', icon: <Sliders className="h-4 w-4" /> },
];

export const AppLayout: React.FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => {
  const { user, isAdmin, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = isAdmin ? ADMIN_NAV : USER_NAV;

  const handleLogout = () => {
    logout();
    showToast('Signed out successfully', 'info');
    navigate('/');
  };

  const renderLinks = (onClick?: () => void) => (
    <nav className="space-y-1 px-3">
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={onClick}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
              isActive
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`
          }
        >
          {item.icon}
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200/80 z-30">
        <div className="h-16 px-6 flex items-center gap-2.5 border-b border-slate-100">
          <div className="h-8 w-8 rounded-xl bg-slate-900 text-white flex items-center justify-center">
            {isAdmin ? <ShieldCheck className="h-4 w-4" /> : <FlaskConical className="h-4 w-4" />}
          </div>
          <div>
            <span className="text-sm font-bold text-slate-900 block leading-tight">AssetLab AI</span>
            <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
              {isAdmin ? 'Admin Console' : 'Workspace'}
            </span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-5">{renderLinks()}</div>

        <div className="p-4 border-t border-slate-100">
          <div className="flex items-center gap-3 px-2 py-2 mb-2">
            <div className="h-9 w-9 rounded-full bg-blue-50 text-blue-700 font-semibold text-sm flex items-center justify-center shrink-0">
              {(user?.fullName || 'U').charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-900 truncate">{user?.fullName}</p>
              <p className="text-xs text-slate-500 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full flex flex-col shadow-2xl z-10">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-xl bg-slate-900 text-white flex items-center justify-center">
                  <FlaskConical className="h-4 w-4" />
                </div>
                <span className="text-sm font-bold text-slate-900">AssetLab AI</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-4">{renderLinks(() => setMobileOpen(false))}</div>
            <div className="p-4 border-t border-slate-100">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-lg font-semibold text-slate-900 truncate">{title}</h1>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
              {isAdmin ? 'Admin Role' : 'User Role'}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};
