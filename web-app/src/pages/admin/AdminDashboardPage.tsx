import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Activity, ShieldCheck, BarChart3, Sliders, UserPlus, RefreshCw } from 'lucide-react';
import { AppLayout } from '../../layouts/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Skeleton } from '../../components/ui/Skeleton';
import { reportService } from '../../services/reportService';
import { userService } from '../../services/userService';
import { extractApiError } from '../../services/apiClient';
import type { SystemReportsResponse, UserModel } from '../../types/api';

export const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [reports, setReports] = useState<SystemReportsResponse | null>(null);
  const [users, setUsers] = useState<UserModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [repData, usersData] = await Promise.all([
        reportService.getSystemReports(),
        userService.getUsers(),
      ]);
      setReports(repData);
      setUsers(usersData);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load admin metrics'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <AppLayout title="Admin Dashboard">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">Overview</p>
            <h2 className="text-2xl font-bold text-slate-900">Welcome back, Admin</h2>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<RefreshCw className="h-4 w-4" />}
              onClick={loadData}
              disabled={loading}
            >
              Refresh
            </Button>
            <Button
              variant="primary"
              leftIcon={<UserPlus className="h-4 w-4" />}
              onClick={() => navigate('/admin/users/new')}
            >
              Add New User
            </Button>
          </div>
        </div>

        {error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 flex items-center justify-between">
            <span>{error}</span>
            <Button size="sm" variant="outline" onClick={loadData}>
              Retry
            </Button>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32 w-full" />)
          ) : (
            <>
              <Card>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <Users className="h-5 w-5" />
                    </span>
                    <Badge variant="info">MySQL</Badge>
                  </div>
                  <p className="text-sm text-slate-500 mt-4">Registered Accounts</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">{users.length}</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <Activity className="h-5 w-5" />
                    </span>
                    <Badge variant="success">{reports?.active_percentage ?? 0}%</Badge>
                  </div>
                  <p className="text-sm text-slate-500 mt-4">Active Users</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">
                    {reports?.active_count ?? 0}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="h-10 w-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                      <ShieldCheck className="h-5 w-5" />
                    </span>
                    <Badge variant="warning">{reports?.pending_percentage ?? 0}%</Badge>
                  </div>
                  <p className="text-sm text-slate-500 mt-4">Pending Users</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">
                    {reports?.pending_count ?? 0}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="h-10 w-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                      <BarChart3 className="h-5 w-5" />
                    </span>
                    <Badge variant="success">Healthy</Badge>
                  </div>
                  <p className="text-sm text-slate-500 mt-4">Reported Total</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">
                    {reports?.total_users ?? 0}
                  </p>
                </CardContent>
              </Card>
            </>
          )}
        </div>

        {/* Quick Navigation Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => navigate('/admin/users')}
            className="text-left rounded-2xl border border-slate-200 bg-white p-5 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer"
          >
            <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
              <Users className="h-5 w-5" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">User Management</h3>
            <p className="text-sm text-slate-500 mt-1">
              View all users, filter by status, and add new accounts.
            </p>
          </button>

          <button
            type="button"
            onClick={() => navigate('/admin/reports')}
            className="text-left rounded-2xl border border-slate-200 bg-white p-5 hover:border-purple-300 hover:shadow-md transition-all cursor-pointer"
          >
            <div className="h-10 w-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-3">
              <BarChart3 className="h-5 w-5" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">System Reports</h3>
            <p className="text-sm text-slate-500 mt-1">
              Inspect 6-month user growth and account status distribution.
            </p>
          </button>

          <button
            type="button"
            onClick={() => navigate('/admin/settings')}
            className="text-left rounded-2xl border border-slate-200 bg-white p-5 hover:border-slate-300 hover:shadow-md transition-all cursor-pointer"
          >
            <div className="h-10 w-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center mb-3">
              <Sliders className="h-5 w-5" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">System Settings</h3>
            <p className="text-sm text-slate-500 mt-1">
              Configure platform policies, notifications, and API diagnostics.
            </p>
          </button>
        </div>

        {/* Recent Users */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Users</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate('/admin/users')}>
              Manage all
            </Button>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            {loading ? (
              <div className="p-6 space-y-3">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                  <tr>
                    <th className="px-6 py-3 font-medium">Name</th>
                    <th className="px-6 py-3 font-medium">Email</th>
                    <th className="px-6 py-3 font-medium">Age</th>
                    <th className="px-6 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.slice(0, 5).map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/70">
                      <td className="px-6 py-3.5 font-medium text-slate-900">{u.full_name}</td>
                      <td className="px-6 py-3.5 text-slate-500">{u.email}</td>
                      <td className="px-6 py-3.5 text-slate-500">{u.age}</td>
                      <td className="px-6 py-3.5">
                        <Badge variant={u.is_active ? 'success' : 'neutral'}>
                          {u.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
};
