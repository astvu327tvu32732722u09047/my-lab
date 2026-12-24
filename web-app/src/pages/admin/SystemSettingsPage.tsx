import React, { useState } from 'react';
import { Server, Shield, Bell } from 'lucide-react';
import { AppLayout } from '../../layouts/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useToast } from '../../store/ToastContext';

export const SystemSettingsPage: React.FC = () => {
  const { showToast } = useToast();
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [allowSignups, setAllowSignups] = useState(true);
  const [auditLogging, setAuditLogging] = useState(true);

  return (
    <AppLayout title="System Settings">
      <div className="max-w-3xl space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Server className="h-4 w-4 text-slate-500" /> Backend Connection
            </CardTitle>
            <Badge variant="success">Django REST + MySQL</Badge>
          </CardHeader>
          <CardContent className="text-sm text-slate-600 space-y-2">
            <p>
              API Endpoint Base:{' '}
              <code className="px-2 py-0.5 rounded bg-slate-100 text-slate-900 text-xs">
                {import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'}
              </code>
            </p>
            <p>Database Engine: Shared MySQL (`asset_lab`)</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-slate-500" /> Platform Controls
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <p className="text-sm font-medium text-slate-900">Allow Public User Registration</p>
                <p className="text-xs text-slate-500">Enable new users to sign up from /signup</p>
              </div>
              <input
                type="checkbox"
                checked={allowSignups}
                onChange={(e) => setAllowSignups(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <p className="text-sm font-medium text-slate-900">Maintenance Mode</p>
                <p className="text-xs text-slate-500">Temporarily restrict non-admin access</p>
              </div>
              <input
                type="checkbox"
                checked={maintenanceMode}
                onChange={(e) => setMaintenanceMode(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-sm font-medium text-slate-900">Audit Event Logging</p>
                  <p className="text-xs text-slate-500">Track admin and AI analysis events</p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={auditLogging}
                onChange={(e) => setAuditLogging(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600"
              />
            </label>

            <div className="pt-2">
              <Button
                variant="primary"
                onClick={() => showToast('System settings updated', 'success')}
              >
                Save System Settings
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
};
