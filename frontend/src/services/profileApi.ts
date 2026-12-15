import { apiFetch } from './apiClient';
import type { Profile } from '../types/profile';

export async function fetchProfiles(): Promise<Profile[]> {
  return apiFetch<Profile[]>('/profiles');
}