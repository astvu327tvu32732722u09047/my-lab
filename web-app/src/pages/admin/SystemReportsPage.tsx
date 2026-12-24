import React, { useEffect, useState, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';
import { AppLayout } from '../../layouts/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Skeleton';
import { reportService } from '../../services/reportService';
import { extractApiError } from '../../services/apiClient';
import type { SystemReportsResponse } from '../../types/api';

export const SystemReportsPage: React.FC = () => {
  const [reports, setReports] = useState<SystemReportsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await reportService.getSystemReports();
      setReports(data);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load report metrics'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const maxGrowth = reports?.user_growth?.length
    ? Math.max(...reports.user_growth.map((g) => g.count), 1)
    : 1;

  const activeDeg = ((reports?.active_percentage ?? 0) / 100) * 360;
  const inactiveDeg = ((reports?.inactive_percentage ?? 0) / 100) * 360;

  return (
    <AppLayout title="System Reports">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">System Analytics &amp; Reports</h2>
            <p className="text-sm text-slate-500">
              Live user growth and status breakdown from GET /api/system-reports/
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            leftIcon={<RefreshCw className="h-4 w-4" />}
            onClick={loadReports}
            disabled={loading}
          >
            Refresh Metrics
          </Button>
        </div>

        {error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 flex items-center justify-between">
            <span>{error}</span>
            <Button size="sm" variant="outline" onClick={loadReports}>
              Retry
            </Button>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Skeleton className="h-80 w-full" />
            <Skeleton className="h-80 w-full" />
          </div>
        ) : (
          reports && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Bar Chart: 6-Month User Growth */}
              <Card>
                <CardHeader>
                  <CardTitle>User Growth (Last 6 Months)</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64 flex items-end justify-between gap-3 pt-6 pb-2 px-2">
                    {reports.user_growth.map((point) => {
                      const heightPct = Math.max(8, Math.round((point.count / maxGrowth) * 100));
                      return (
                        <div key={point.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                          <span className="text-xs font-semibold text-slate-700">{point.count}</span>
                          <div className="w-full max-w-[44px] bg-slate-100 rounded-t-lg h-full flex items-end overflow-hidden">
                            <div
                              className="w-full bg-blue-600 rounded-t-lg transition-all duration-500"
                              style={{ height: `${heightPct}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium text-slate-500">{point.month}</span>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Donut Chart: User Status Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle>User Status Distribution</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col sm:flex-row items-center justify-around gap-8 py-8">
                  <div
                    className="relative h-44 w-44 rounded-full flex items-center justify-center shrink-0"
                    style={{
                      background: `conic-gradient(
                        #10b981 0deg ${activeDeg}deg,
                        #64748b ${activeDeg}deg ${activeDeg + inactiveDeg}deg,
                        #f59e0b ${activeDeg + inactiveDeg}deg 360deg
                      )`,
                    }}
                  >
                    <div className="h-28 w-28 rounded-full bg-white flex flex-col items-center justify-center shadow-inner">
                      <span className="text-2xl font-bold text-slate-900">{reports.total_users}</span>
                      <span className="text-xs text-slate-500">Total Users</span>
                    </div>
                  </div>

                  <div className="space-y-3 w-full sm:w-auto">
                    <div className="flex items-center justify-between gap-6 text-sm">
                      <span className="flex items-center gap-2 text-slate-700">
                        <span className="h-3 w-3 rounded-full bg-emerald-500" /> Active
                      </span>
                      <span className="font-semibold text-slate-900">
                        {reports.active_percentage}% ({reports.active_count})
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-6 text-sm">
                      <span className="flex items-center gap-2 text-slate-700">
                        <span className="h-3 w-3 rounded-full bg-slate-500" /> Inactive
                      </span>
                      <span className="font-semibold text-slate-900">
                        {reports.inactive_percentage}% ({reports.inactive_count})
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-6 text-sm">
                      <span className="flex items-center gap-2 text-slate-700">
                        <span className="h-3 w-3 rounded-full bg-amber-500" /> Pending
                      </span>
                      <span className="font-semibold text-slate-900">
                        {reports.pending_percentage}% ({reports.pending_count})
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )
        )}
      </div>
    </AppLayout>
  );
};
