import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { RotateCcw, ArrowLeft, CheckCircle2, AlertTriangle, XOctagon } from 'lucide-react';
import { AppLayout } from '../../layouts/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

interface ResultState {
  damage_score: number;
  damage_status: string;
  analysis_details: string;
  assetName?: string;
  previewUrl?: string;
}

export const AnalysisResultsPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as ResultState | null;

  if (!state) {
    return (
      <AppLayout title="Analysis Results">
        <Card className="max-w-lg mx-auto">
          <CardContent className="text-center space-y-4 py-10">
            <p className="text-sm text-slate-600">No recent analysis result found.</p>
            <Button variant="primary" onClick={() => navigate('/ai-analytics')}>
              Go to AI Analytics
            </Button>
          </CardContent>
        </Card>
      </AppLayout>
    );
  }

  const score = state.damage_score;
  const isLow = score < 50;
  const isModerate = score >= 50 && score < 75;

  const colorClasses = isLow
    ? 'text-emerald-600 bg-emerald-50 border-emerald-200'
    : isModerate
      ? 'text-amber-600 bg-amber-50 border-amber-200'
      : 'text-rose-600 bg-rose-50 border-rose-200';

  const scoreTextColor = isLow ? 'text-emerald-600' : isModerate ? 'text-amber-600' : 'text-rose-600';

  const StatusIcon = isLow ? CheckCircle2 : isModerate ? AlertTriangle : XOctagon;

  return (
    <AppLayout title="Analysis Results">
      <div className="max-w-2xl mx-auto space-y-6">
        <button
          type="button"
          onClick={() => navigate('/ai-analytics')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" /> Back to AI Analytics
        </button>

        <Card>
          <CardHeader>
            <CardTitle>AI Inspection Report</CardTitle>
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${colorClasses}`}>
              <StatusIcon className="h-3.5 w-3.5" />
              {state.damage_status.toUpperCase()}
            </span>
          </CardHeader>
          <CardContent className="space-y-6">
            {state.previewUrl && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 flex justify-center">
                <img
                  src={state.previewUrl}
                  alt="Analyzed asset"
                  className="max-h-56 object-contain rounded-lg"
                />
              </div>
            )}

            <div className="text-center py-4 rounded-2xl bg-slate-50 border border-slate-100">
              <p className="text-xs uppercase tracking-wider font-semibold text-slate-500">
                Damage Score
              </p>
              <p className={`text-5xl font-extrabold mt-2 ${scoreTextColor}`}>{score}%</p>
              {state.assetName && (
                <p className="text-xs text-slate-500 mt-2">Asset: {state.assetName}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <h4 className="text-sm font-semibold text-slate-900">Analysis Details</h4>
              <p className="text-sm text-slate-600 leading-relaxed bg-slate-50 rounded-xl p-4 border border-slate-100">
                {state.analysis_details}
              </p>
            </div>

            <Button
              variant="primary"
              className="w-full"
              size="lg"
              leftIcon={<RotateCcw className="h-4 w-4" />}
              onClick={() => navigate('/ai-analytics')}
            >
              Scan Another Asset
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
};
