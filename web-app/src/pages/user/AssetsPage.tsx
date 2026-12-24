import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Box } from 'lucide-react';
import { AppLayout } from '../../layouts/AppLayout';
import { Card, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { useAssets } from '../../store/AssetContext';
import { useDebounce } from '../../hooks/useDebounce';

const CLASS_OPTIONS = [
  'All Classes',
  'Laboratory Equipment',
  'Analysis Tools',
  'Advanced Equipment',
  'Equity',
  'Fixed Income',
  'Real Estate',
  'Commodities',
];

const RISK_OPTIONS = ['All Risks', 'High', 'Medium', 'Low'];

export const AssetsPage: React.FC = () => {
  const navigate = useNavigate();
  const { assets } = useAssets();

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 250);
  const [selectedClass, setSelectedClass] = useState('All Classes');
  const [selectedRisk, setSelectedRisk] = useState('All Risks');

  const filteredAssets = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return assets.filter((item) => {
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q);
      const matchesClass =
        selectedClass === 'All Classes' ||
        item.assetClass === selectedClass ||
        item.category === selectedClass;
      const matchesRisk = selectedRisk === 'All Risks' || item.riskLevel === selectedRisk;
      return matchesSearch && matchesClass && matchesRisk;
    });
  }, [assets, debouncedSearch, selectedClass, selectedRisk]);

  return (
    <AppLayout title="Assets">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Asset Inventory</h2>
            <p className="text-sm text-slate-500">
              Search, filter, and manage laboratory and portfolio assets
            </p>
          </div>
          <Button
            variant="primary"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => navigate('/assets/new')}
          >
            Add Asset
          </Button>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div className="md:col-span-2">
                <Input
                  placeholder="Search by asset name, ID, category, or location..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  leftIcon={<Search className="h-4 w-4" />}
                />
              </div>
              <select
                aria-label="Filter by asset class"
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                {CLASS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filter by risk level"
                value={selectedRisk}
                onChange={(e) => setSelectedRisk(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                {RISK_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        {filteredAssets.length === 0 ? (
          <EmptyState
            icon={<Box className="h-6 w-6" />}
            title="No matching assets"
            description="Try adjusting your search query or filters, or add a new asset."
            action={
              <Button variant="primary" onClick={() => navigate('/assets/new')}>
                Add Asset
              </Button>
            }
          />
        ) : (
          <Card>
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                  <tr>
                    <th className="px-6 py-3.5 font-medium">ID</th>
                    <th className="px-6 py-3.5 font-medium">Asset Name</th>
                    <th className="px-6 py-3.5 font-medium">Category</th>
                    <th className="px-6 py-3.5 font-medium">Location</th>
                    <th className="px-6 py-3.5 font-medium">Value</th>
                    <th className="px-6 py-3.5 font-medium">Risk</th>
                    <th className="px-6 py-3.5 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAssets.map((asset) => (
                    <tr key={asset.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-6 py-4 font-mono text-xs text-slate-500">{asset.id}</td>
                      <td className="px-6 py-4 font-semibold text-slate-900">{asset.name}</td>
                      <td className="px-6 py-4 text-slate-600">{asset.category}</td>
                      <td className="px-6 py-4 text-slate-500">{asset.location}</td>
                      <td className="px-6 py-4 font-medium text-slate-900">{asset.value}</td>
                      <td className="px-6 py-4">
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
                      <td className="px-6 py-4">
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
        )}
      </div>
    </AppLayout>
  );
};
