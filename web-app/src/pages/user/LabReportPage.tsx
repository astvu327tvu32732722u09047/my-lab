import React from 'react';
import { FileDown, CheckCircle2 } from 'lucide-react';
import { AppLayout } from '../../layouts/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useAssets } from '../../store/AssetContext';
import { useToast } from '../../store/ToastContext';

export const LabReportPage: React.FC = () => {
  const { assets } = useAssets();
  const { showToast } = useToast();

  const handleExportCsv = () => {
    const header = 'ID,Name,Category,Risk,Status,Location,LastInspected\n';
    const rows = assets
      .map((a) => `"${a.id}","${a.name}","${a.category}","${a.riskLevel}","${a.status}","${a.location}","${a.lastInspected}"`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `assetlab-report-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Lab report CSV downloaded', 'success');
  };

  return (
    <AppLayout title="Lab Reports">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Laboratory Inspection Report</h2>
            <p className="text-sm text-slate-500">
              Summary of asset health, inspection dates, and compliance status
            </p>
          </div>
          <Button variant="primary" leftIcon={<FileDown className="h-4 w-4" />} onClick={handleExportCsv}>
            Download CSV Report
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Compliance Summary</CardTitle>
            <Badge variant="success" className="gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" /> Audit Ready
            </Badge>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                <tr>
                  <th className="px-6 py-3 font-medium">Asset</th>
                  <th className="px-6 py-3 font-medium">Location</th>
                  <th className="px-6 py-3 font-medium">Last Inspected</th>
                  <th className="px-6 py-3 font-medium">Condition</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {assets.map((asset) => (
                  <tr key={asset.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5 font-medium text-slate-900">{asset.name}</td>
                    <td className="px-6 py-3.5 text-slate-500">{asset.location}</td>
                    <td className="px-6 py-3.5 text-slate-500">{asset.lastInspected}</td>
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
      </div>
    </AppLayout>
  );
};
