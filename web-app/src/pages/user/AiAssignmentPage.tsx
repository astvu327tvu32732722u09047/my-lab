import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { AppLayout } from '../../layouts/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useAssets } from '../../store/AssetContext';
import { useToast } from '../../store/ToastContext';

export const AiAssignmentPage: React.FC = () => {
  const { assets, assignments, addAssignment } = useAssets();
  const { showToast } = useToast();

  const [selectedAsset, setSelectedAsset] = useState('');
  const [assignmentType, setAssignmentType] = useState<'Temporary' | 'Permanent'>('Temporary');
  const [notes, setNotes] = useState('');

  const handleAssign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAsset) {
      showToast('Please choose an asset to assign', 'warning');
      return;
    }
    addAssignment({
      assetName: selectedAsset,
      assignmentType,
      notes: notes.trim() || 'Standard AI monitoring',
    });
    showToast('AI assignment created!', 'success');
    setSelectedAsset('');
    setNotes('');
  };

  return (
    <AppLayout title="AI Assign">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Assign Asset to AI Monitoring</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAssign} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-700">Select Asset</label>
                <select
                  value={selectedAsset}
                  onChange={(e) => setSelectedAsset(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                >
                  <option value="">Choose an asset...</option>
                  {assets.map((asset) => (
                    <option key={asset.id} value={`${asset.name} - ${asset.category}`}>
                      {asset.name} - {asset.category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-700">Assignment Type</label>
                <select
                  value={assignmentType}
                  onChange={(e) => setAssignmentType(e.target.value as 'Temporary' | 'Permanent')}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                >
                  <option value="Temporary">Temporary</option>
                  <option value="Permanent">Permanent</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-700">Notes (Optional)</label>
                <textarea
                  rows={3}
                  placeholder="Inspection frequency or priority notes..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>

              <Button type="submit" variant="primary" className="w-full" leftIcon={<Sparkles className="h-4 w-4" />}>
                Confirm AI Assignment
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Active AI Assignments ({assignments.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {assignments.length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center">
                No AI assignments yet. Assign an asset using the form.
              </p>
            ) : (
              <div className="space-y-3">
                {assignments.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 p-4 flex items-start justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{item.assetName}</p>
                      <p className="text-xs text-slate-500 mt-1">{item.notes}</p>
                      <p className="text-[11px] text-slate-400 mt-1">{item.assignedAt}</p>
                    </div>
                    <Badge variant={item.assignmentType === 'Permanent' ? 'info' : 'warning'}>
                      {item.assignmentType}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
};
