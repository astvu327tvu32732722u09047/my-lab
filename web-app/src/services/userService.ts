import { apiClient } from './apiClient';
import type { LoginResponse, SignupRequest, UserModel } from '../types/api';

export const userService = {
  async getUsers(): Promise<UserModel[]> {
    const { data } = await apiClient.get<UserModel[]>('/api/users/');
    return data;
  },

  async createUser(payload: SignupRequest): Promise<LoginResponse> {
    const { data } = await apiClient.post<LoginResponse>('/api/register/', payload);
    return data;
  },
};
