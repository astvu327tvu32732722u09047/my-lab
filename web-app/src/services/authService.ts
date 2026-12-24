import { apiClient } from './apiClient';
import type { LoginRequest, LoginResponse, SignupRequest } from '../types/api';

export const authService = {
  async login(payload: LoginRequest): Promise<LoginResponse> {
    const { data } = await apiClient.post<LoginResponse>('/api/login/', payload);
    return data;
  },

  async register(payload: SignupRequest): Promise<LoginResponse> {
    const { data } = await apiClient.post<LoginResponse>('/api/register/', payload);
    return data;
  },
};
