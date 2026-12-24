import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DollarSign,
  TrendingUp,
  Box,
  Sparkles,
  FileDown,
  BrainCircuit,
  ArrowUpRight,
} from 'lucide-react';
import { AppLayout } from '../../layouts/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useAuth } from '../../store/AuthContext';
import { useAssets } from '../../store/AssetContext';

export const UserDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { assets, assignments } = useAssets();

  const activeAssetsCount = assets.filter((a) => a.status === 'Active').length;
  const actionRequiredCount = assets.filter((a) => a.status === 'Action Required').length;

  return (
    <AppLayout title="Dashboard">
      <div className="space-y-6">
        {/* Welcome & Quick Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">Welcome back,</p>
            <h2 className="text-2xl font-bold text-slate-900">{user?.fullName || 'Lab User'}</h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="outline"
              leftIcon={<FileDown className="h-4 w-4" />}
              onClick={() => navigate('/lab-report')}
            >
              Download Report
            </Button>
            <Button
              variant="primary"
              leftIcon={<Sparkles className="h-4 w-4" />}
              onClick={() => navigate('/ai-assign')}
            >
              AI Assign
            </Button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <DollarSign className="h-5 w-5" />
                </span>
                <Badge variant="success">+12.5%</Badge>
              </div>
              <p className="text-sm text-slate-500 mt-4">Total Assets Under Mgmt</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">$2.45B</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <TrendingUp className="h-5 w-5" />
                </span>
                <Badge variant="success">+3.2%</Badge>
              </div>
              <p className="text-sm text-slate-500 mt-4">Portfolio Performance</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">+18.7%</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Box className="h-5 w-5" />
                </span>
                <Badge variant="info">{activeAssetsCount} Active</Badge>
              </div>
              <p className="text-sm text-slate-500 mt-4">Tracked Lab Assets</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{assets.length}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="h-10 w-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                  <BrainCircuit className="h-5 w-5" />
                </span>
                <Badge variant={actionRequiredCount > 0 ? 'warning' : 'neutral'}>
                  {actionRequiredCount} Alerts
                </Badge>
              </div>
              <p className="text-sm text-slate-500 mt-4">AI Assignments</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{assignments.length}</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Tracked Laboratory Assets</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => navigate('/assets')}>
                View all <ArrowUpRight className="h-4 w-4 ml-1" />
              </Button>
            </CardHeader>
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                  <tr>
                    <th className="px-6 py-3 font-medium">Asset</th>
                    <th className="px-6 py-3 font-medium">Category</th>
                    <th className="px-6 py-3 font-medium">Risk</th>
                    <th className="px-6 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {assets.slice(0, 5).map((asset) => (
                    <tr key={asset.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-6 py-3.5 font-medium text-slate-900">{asset.name}</td>
                      <td className="px-6 py-3.5 text-slate-500">{asset.category}</td>
                      <td className="px-6 py-3.5">
                        <Badge
                          variant={
                            asset.riskLevel === 'High'
                              ? 'danger'
                              : asset.riskLevel === 'Medium'
                                ? 'warning'
                                : 'success'
                          }
                        >
                          {asset.riskLevel}
                        </Badge>
                      </td>
                      <td className="px-6 py-3.5">
                        <Badge
                          variant={
                            asset.status === 'Active'
                              ? 'success'
                              : asset.status === 'Action Required'
                                ? 'warning'
                                : 'neutral'
                          }
                        >
                          {asset.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>AI Asset Inspection</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-slate-600 leading-relaxed">
                Upload an image of any industrial or laboratory equipment to run automated structural
                stress and damage detection via the AssetLab AI backend.
              </p>
              <Button
                variant="secondary"
                className="w-full"
                leftIcon={<BrainCircuit className="h-4 w-4" />}
                onClick={() => navigate('/ai-analytics')}
              >
                Launch AI Analytics
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => navigate('/portfolio')}
              >
                Explore Portfolio
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
};
