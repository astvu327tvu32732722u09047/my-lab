import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, BrainCircuit, X, AlertCircle } from 'lucide-react';
import { AppLayout } from '../../layouts/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { aiService } from '../../services/aiService';
import { extractApiError } from '../../services/apiClient';
import { useAssets } from '../../store/AssetContext';
import { useToast } from '../../store/ToastContext';

export const AiAnalyticsPage: React.FC = () => {
  const navigate = useNavigate();
  const { assets } = useAssets();
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedAsset, setSelectedAsset] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleFileChange = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file', 'warning');
      return;
    }
    setErrorMsg('');
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = () => setPreviewUrl(reader.result as string);
    reader.readAsDataURL(file);
  };

  const clearImage = () => {
    setSelectedFile(null);
    setPreviewUrl('');
    setErrorMsg('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAnalyze = async () => {
    if (!selectedFile) {
      showToast('Please select an asset image first', 'warning');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      const result = await aiService.analyzeAsset(selectedFile);
      if (result.status === 'success') {
        navigate('/ai-analytics/results', {
          state: {
            damage_score: result.damage_score ?? 0,
            damage_status: result.damage_status ?? 'Unknown',
            analysis_details: result.analysis_details ?? 'Analysis completed.',
            assetName: selectedAsset || selectedFile.name,
            previewUrl,
          },
        });
      } else {
        const msg = result.message || 'Analysis failed';
        setErrorMsg(msg);
        showToast(msg, 'error');
      }
    } catch (err) {
      const msg = extractApiError(err, 'Analysis failed');
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout title="AI Analytics">
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900">AI Asset Damage Inspection</h2>
          <p className="text-sm text-slate-500">
            Upload an equipment image to run structural stress &amp; wear detection via{' '}
            <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">POST /api/analyze/</code>
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Configure Analysis</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-700">
                Target Asset (Optional)
              </label>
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

            {!previewUrl ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-2xl p-10 text-center cursor-pointer transition-colors bg-slate-50/50"
              >
                <div className="h-12 w-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3">
                  <UploadCloud className="h-6 w-6" />
                </div>
                <p className="text-sm font-semibold text-slate-900">
                  Click to upload an industrial or lab asset image
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  PNG, JPG, or WEBP (human/animal photos are automatically rejected by the AI)
                </p>
              </div>
            ) : (
              <div className="relative rounded-2xl border border-slate-200 overflow-hidden bg-slate-900/5">
                <img
                  src={previewUrl}
                  alt="Selected asset preview"
                  className="max-h-80 w-full object-contain mx-auto"
                />
                <button
                  type="button"
                  onClick={clearImage}
                  className="absolute top-3 right-3 h-8 w-8 rounded-full bg-slate-900/75 text-white flex items-center justify-center hover:bg-slate-900 cursor-pointer"
                  aria-label="Remove image"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFileChange(e.target.files?.[0])}
            />

            {errorMsg && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 flex items-start gap-2.5">
                <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <Button
              variant="primary"
              size="lg"
              className="w-full"
              isLoading={loading}
              leftIcon={<BrainCircuit className="h-4 w-4" />}
              onClick={handleAnalyze}
            >
              {loading ? 'AI Analyzing...' : 'Start AI Analysis'}
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
};
