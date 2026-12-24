import { apiClient } from './apiClient';
import type { SystemReportsResponse } from '../types/api';

export const reportService = {
  async getSystemReports(): Promise<SystemReportsResponse> {
    const { data } = await apiClient.get<SystemReportsResponse>('/api/system-reports/');
    return data;
  },
};
