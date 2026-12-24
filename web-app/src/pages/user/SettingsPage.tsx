import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CreditCard, Shield, LogOut } from 'lucide-react';
import { AppLayout } from '../../layouts/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../store/AuthContext';
import { useToast } from '../../store/ToastContext';

export const SettingsPage: React.FC = () => {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [emailAlerts, setEmailAlerts] = useState(true);
  const [aiAlerts, setAiAlerts] = useState(true);

  const handleSave = () => {
    showToast('Preferences saved', 'success');
  };

  return (
    <AppLayout title="Settings">
      <div className="max-w-3xl space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Profile Information</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-slate-500">Full Name</p>
              <p className="font-semibold text-slate-900 mt-0.5">{user?.fullName}</p>
            </div>
            <div>
              <p className="text-slate-500">Email Address</p>
              <p className="font-semibold text-slate-900 mt-0.5">{user?.email}</p>
            </div>
            <div>
              <p className="text-slate-500">Age</p>
              <p className="font-semibold text-slate-900 mt-0.5">{user?.age ?? 'N/A'}</p>
            </div>
            <div>
              <p className="text-slate-500">Account Role</p>
              <p className="font-semibold text-slate-900 mt-0.5 capitalize">{user?.role}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-slate-500" /> Notifications
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <p className="text-sm font-medium text-slate-900">Email Alerts</p>
                <p className="text-xs text-slate-500">Receive weekly portfolio &amp; lab summaries</p>
              </div>
              <input
                type="checkbox"
                checked={emailAlerts}
                onChange={(e) => setEmailAlerts(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <p className="text-sm font-medium text-slate-900">AI Damage Alerts</p>
                <p className="text-xs text-slate-500">Notify immediately on Critical damage scores</p>
              </div>
              <input
                type="checkbox"
                checked={aiAlerts}
                onChange={(e) => setAiAlerts(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
            </label>

            <div className="pt-2">
              <Button variant="primary" size="sm" onClick={handleSave}>
                Save Preferences
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-slate-500" /> Plan &amp; Session
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center justify-between gap-4">
            <Button
              variant="outline"
              leftIcon={<CreditCard className="h-4 w-4" />}
              onClick={() => navigate('/subscription')}
            >
              Manage Subscription
            </Button>
            <Button
              variant="danger"
              leftIcon={<LogOut className="h-4 w-4" />}
              onClick={() => {
                logout();
                navigate('/');
              }}
            >
              Sign Out
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
};
