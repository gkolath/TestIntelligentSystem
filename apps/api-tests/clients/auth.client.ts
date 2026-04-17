import { AxiosResponse } from 'axios';
import { BaseApiClient } from './base.client';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  userId: string;
  expiresIn: number;
}

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  role: string;
}

export class AuthClient extends BaseApiClient {
  async login(credentials: LoginRequest): Promise<AxiosResponse<LoginResponse>> {
    return this.post<LoginResponse>('/auth/login', credentials);
  }

  async logout(): Promise<AxiosResponse<void>> {
    return this.post<void>('/auth/logout');
  }

  async getProfile(): Promise<AxiosResponse<UserProfile>> {
    return this.get<UserProfile>('/auth/me');
  }

  async refreshToken(token: string): Promise<AxiosResponse<LoginResponse>> {
    return this.post<LoginResponse>('/auth/refresh', { token });
  }
}
