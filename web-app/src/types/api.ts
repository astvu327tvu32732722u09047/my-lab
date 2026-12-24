export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  status: 'success' | 'error';
  message: string;
  user_id?: number;
  email?: string;
  full_name?: string;
  age?: number | null;
  is_admin?: boolean;
}

export interface SignupRequest {
  email: string;
  password: string;
  full_name: string;
  age: number;
  is_active?: boolean;
}

export interface UserModel {
  id: number;
  email: string;
  full_name: string;
  age: number;
  is_active: boolean;
}

export interface UserGrowthPoint {
  month: string;
  count: number;
}

export interface SystemReportsResponse {
  total_users: number;
  active_percentage: number;
  inactive_percentage: number;
  pending_percentage: number;
  active_count: number;
  inactive_count: number;
  pending_count: number;
  user_growth: UserGrowthPoint[];
}

export interface AnalysisResponse {
  status: 'success' | 'error';
  damage_score?: number;
  damage_status?: string;
  analysis_details?: string;
  message?: string;
}

export type UserRole = 'user' | 'admin';

export interface AuthUser {
  userId: number;
  email: string;
  fullName: string;
  age: number | null;
  isAdmin: boolean;
  role: UserRole;
}

export interface AssetItem {
  id: string;
  name: string;
  category: string;
  assetClass: 'Equity' | 'Fixed Income' | 'Real Estate' | 'Commodities' | 'Laboratory Equipment' | 'Analysis Tools' | 'Advanced Equipment';
  riskLevel: 'Low' | 'Medium' | 'High';
  value: string;
  status: 'Active' | 'Maintenance' | 'Action Required';
  location: string;
  lastInspected: string;
}

export interface AiAssignmentRecord {
  id: string;
  assetName: string;
  assignmentType: 'Temporary' | 'Permanent';
  notes: string;
  assignedAt: string;
  status: 'Active' | 'Completed';
}
