import { apiClient } from './apiClient';
import type { AnalysisResponse } from '../types/api';

export const aiService = {
  async analyzeAsset(imageFile: File): Promise<AnalysisResponse> {
    const formData = new FormData();
    formData.append('image', imageFile, imageFile.name);

    const { data } = await apiClient.post<AnalysisResponse>('/api/analyze/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return data;
  },
};
