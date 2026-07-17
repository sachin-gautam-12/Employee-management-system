import { api } from '../api/axios';
import { ApiResponse, CurrentUser } from '../types';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResult {
  accessToken: string;
  user: CurrentUser;
}

export const authService = {
  login: async (payload: LoginPayload) => {
    const { data } = await api.post<ApiResponse<LoginResult>>('/auth/login', payload);
    return data.data;
  },
  logout: async () => {
    await api.post('/auth/logout');
  },
  me: async () => {
    const { data } = await api.get<ApiResponse<CurrentUser>>('/auth/me');
    return data.data;
  },
};
