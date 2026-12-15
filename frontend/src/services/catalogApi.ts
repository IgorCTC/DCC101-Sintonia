import { apiFetch } from './apiClient';
import type { ContentItem } from '../types/content';

export async function listCatalog(): Promise<ContentItem[]> {
  return apiFetch<ContentItem[]>('/catalog');
}