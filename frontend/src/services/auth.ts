import { api } from './api';

export interface User {
  id: number;
  name: string;
  email: string;
  preferred_role: string;
  experience_level: string;
  preferred_model: string;
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  user: User;
}

export const authService = {
  async register(name: string, email: string, password: string): Promise<AuthResponse> {
    const response = await api.post('/auth/register', { name, email, password });
    return response.data;
  },

  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },

  async getCurrentUser(): Promise<User> {
    const response = await api.get('/auth/me');
    return response.data;
  },

  async updateProfile(data: {
    name: string;
    email: string;
    password?: string;
    preferred_role: string;
    experience_level: string;
    preferred_model: string;
  }): Promise<User> {
    const response = await api.put('/auth/profile/update', data);
    return response.data;
  },

  logout() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
  }
};
