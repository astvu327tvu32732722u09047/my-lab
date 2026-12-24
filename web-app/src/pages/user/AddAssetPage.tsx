import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { AppLayout } from '../../layouts/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useAssets } from '../../store/AssetContext';
import { useToast } from '../../store/ToastContext';
import type { AssetItem } from '../../types/api';

const CATEGORIES = ['Laboratory Equipment', 'Analysis Tools', 'Advanced Equipment'] as const;

export const AddAssetPage: React.FC = () => {
  const navigate = useNavigate();
  const { addAsset } = useAssets();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [category, setCategory] = useState<string>('');
  const [riskLevel, setRiskLevel] = useState<AssetItem['riskLevel']>('Low');
  const [value, setValue] = useState('');
  const [location, setLocation] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = 'Asset name is required';
    if (!category) next.category = 'Please select a category';
    if (!value.trim()) next.value = 'Estimated value is required';
    if (!location.trim()) next.location = 'Location is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    addAsset({
      name: name.trim(),
      category,
      assetClass: category as AssetItem['assetClass'],
      riskLevel,
      value: value.trim().startsWith('$') ? value.trim() : `$${value.trim()}`,
      status: 'Active',
      location: location.trim(),
    });

    showToast('Asset saved successfully!', 'success');
    navigate('/assets');
  };

  return (
    <AppLayout title="Add Asset">
      <div className="max-w-2xl mx-auto space-y-6">
        <button
          type="button"
          onClick={() => navigate('/assets')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Assets
        </button>

        <Card>
          <CardHeader>
            <CardTitle>Register New Asset</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Asset Name"
                placeholder="e.g., Electron Microscope"
                value={name}
                onChange={(e) => setName(e.target.value)}
                error={errors.name}
              />

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-700">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 ${
                    errors.category ? 'border-rose-400' : 'border-slate-200'
                  }`}
                >
                  <option value="">Select category</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                {errors.category && <p className="text-xs text-rose-600 font-medium">{errors.category}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Estimated Value (USD)"
                  placeholder="45,000"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  error={errors.value}
                />

                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-slate-700">Risk Level</label>
                  <select
                    value={riskLevel}
                    onChange={(e) => setRiskLevel(e.target.value as AssetItem['riskLevel'])}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              <Input
                label="Location"
                placeholder="e.g., Lab Wing B - Bay 03"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                error={errors.location}
              />

              <div className="pt-2 flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => navigate('/assets')}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary">
                  Save Asset
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
};
