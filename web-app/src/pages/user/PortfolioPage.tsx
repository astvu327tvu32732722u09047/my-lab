import React, { useState } from 'react';
import { PieChart, TrendingUp, Layers } from 'lucide-react';
import { AppLayout } from '../../layouts/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { useAssets } from '../../store/AssetContext';

type TabKey = 'allocation' | 'performance' | 'holdings';

const ALLOCATION_DATA = [
  { label: 'Laboratory Equipment', pct: 48, color: 'bg-blue-600' },
  { label: 'Advanced Equipment', pct: 32, color: 'bg-purple-600' },
  { label: 'Analysis Tools', pct: 20, color: 'bg-emerald-500' },
];

const PERFORMANCE_SERIES = [
  { quarter: 'Q1 2026', returnPct: 4.2 },
  { quarter: 'Q2 2026', returnPct: 6.1 },
  { quarter: 'Q3 2026', returnPct: 3.8 },
  { quarter: 'Q4 2026', returnPct: 4.6 },
];

export const PortfolioPage: React.FC = () => {
  const { assets } = useAssets();
  const [activeTab, setActiveTab] = useState<TabKey>('allocation');

  return (
    <AppLayout title="Portfolio">
      <div className="space-y-6">
        {/* Tabs */}
        <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1 shadow-xs">
          <button
            type="button"
            onClick={() => setActiveTab('allocation')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              activeTab === 'allocation'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <PieChart className="h-4 w-4" />
            Asset Allocation
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('performance')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              activeTab === 'performance'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <TrendingUp className="h-4 w-4" />
            Performance
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('holdings')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              activeTab === 'holdings'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="h-4 w-4" />
            Top Holdings
          </button>
        </div>

        {activeTab === 'allocation' && (
          <Card>
            <CardHeader>
              <CardTitle>Asset Allocation Breakdown</CardTitle>
              <Badge variant="info">Total: {assets.length} Assets</Badge>
            </CardHeader>
            <CardContent className="space-y-5">
              {ALLOCATION_DATA.map((item) => (
                <div key={item.label} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-slate-800">{item.label}</span>
                    <span className="font-semibold text-slate-900">{item.pct}%</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div className={`h-full rounded-full ${item.color}`} style={{ width: `${item.pct}%` }} />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {activeTab === 'performance' && (
          <Card>
            <CardHeader>
              <CardTitle>Quarterly Performance</CardTitle>
              <Badge variant="success">+18.7% YTD</Badge>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {PERFORMANCE_SERIES.map((pt) => (
                  <div key={pt.quarter} className="rounded-xl border border-slate-200 p-4 bg-slate-50/50">
                    <p className="text-xs font-medium text-slate-500">{pt.quarter}</p>
                    <p className="text-2xl font-bold text-emerald-600 mt-1">+{pt.returnPct}%</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {activeTab === 'holdings' && (
          <Card>
            <CardHeader>
              <CardTitle>Top Holdings</CardTitle>
            </CardHeader>
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                  <tr>
                    <th className="px-6 py-3 font-medium">Asset</th>
                    <th className="px-6 py-3 font-medium">Category</th>
                    <th className="px-6 py-3 font-medium">Estimated Value</th>
                    <th className="px-6 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {assets.map((asset) => (
                    <tr key={asset.id} className="hover:bg-slate-50/70">
                      <td className="px-6 py-3.5 font-medium text-slate-900">{asset.name}</td>
                      <td className="px-6 py-3.5 text-slate-500">{asset.category}</td>
                      <td className="px-6 py-3.5 font-semibold text-slate-900">{asset.value}</td>
                      <td className="px-6 py-3.5">
                        <Badge variant={asset.status === 'Active' ? 'success' : 'warning'}>
                          {asset.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
};
