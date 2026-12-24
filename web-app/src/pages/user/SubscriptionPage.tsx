import React from 'react';
import { Check, Sparkles } from 'lucide-react';
import { AppLayout } from '../../layouts/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useToast } from '../../store/ToastContext';

export const SubscriptionPage: React.FC = () => {
  const { showToast } = useToast();

  return (
    <AppLayout title="Subscription">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Choose Your Plan</h2>
          <p className="text-sm text-slate-500">Upgrade for unlimited AI inspections and team seats</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Standard</CardTitle>
              <Badge variant="neutral">Current Plan</Badge>
            </CardHeader>
            <CardContent className="space-y-5">
              <div>
                <span className="text-3xl font-bold text-slate-900">$0</span>
                <span className="text-sm text-slate-500"> / month</span>
              </div>
              <ul className="space-y-2.5 text-sm text-slate-600">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500" /> Up to 25 tracked assets
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500" /> Standard AI damage scans
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500" /> CSV lab report exports
                </li>
              </ul>
              <Button variant="outline" className="w-full" disabled>
                Active
              </Button>
            </CardContent>
          </Card>

          <Card className="border-blue-300 ring-1 ring-blue-100">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-blue-600" /> AssetLab Premium
              </CardTitle>
              <Badge variant="info">Recommended</Badge>
            </CardHeader>
            <CardContent className="space-y-5">
              <div>
                <span className="text-3xl font-bold text-slate-900">$49</span>
                <span className="text-sm text-slate-500"> / month</span>
              </div>
              <ul className="space-y-2.5 text-sm text-slate-600">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-blue-600" /> Unlimited laboratory &amp; portfolio assets
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-blue-600" /> Priority AI structural stress analytics
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-blue-600" /> Multi-user admin &amp; audit exports
                </li>
              </ul>
              <Button
                variant="secondary"
                className="w-full"
                onClick={() => showToast('Premium Subscription Started!', 'success')}
              >
                Start Premium
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
};
