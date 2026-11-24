import axios from 'axios';
import { ContainershipsApi, type Containership as ApiContainership } from './generated/ContainershipsApi';
import type { Containership } from '../types/containerships';

export const containershipsClient = new ContainershipsApi({ baseURL: '/', timeout: 15000 });
export const CONTAINERSHIPS_TOKEN = 'containerships_access_token';

export function containershipsHeaders(authenticated: boolean) {
  const token = authenticated ? localStorage.getItem(CONTAINERSHIPS_TOKEN) : null;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function containershipsMediaUrl(path: string | undefined) {
  if (!path || path.startsWith('/resources/')) return '';
  if (path.startsWith('/api/media/')) return `/s3/containerships/${encodeURIComponent(path.slice('/api/media/'.length))}`;
  if (!path.includes('/')) return `/s3/containerships/${encodeURIComponent(path)}`;
  // Only the known MinIO origin is mapped, arbitrary URLs are not used as a proxy.
  try {
    const url = new URL(path);
    if (['127.0.0.1', 'localhost'].includes(url.hostname) && url.port === '9000') return `/s3${url.pathname}`;
  } catch { /* Local mock assets are already same origin. */ }
  return path.startsWith('/s3/') || path.startsWith('/containerships/') ? path : '';
}

export function containershipsView(ship: ApiContainership, liked: 0 | 1 = 0): Containership {
  return { id: ship.id, name: ship.name, status: 'published', ship_type: ship.ship_type || 'Тип не указан',
    short_description: ship.short_description || '', capacity: ship.capacity || 0, draft: ship.draft || 0,
    image_url: containershipsMediaUrl(ship.image_url), video_url: containershipsMediaUrl(ship.video_url),
    likes_count: ship.like_count || 0, is_creator: ship.is_creator || 0, is_liked: liked };
}

export function containershipsUnavailable(error: unknown) {
  return axios.isAxiosError(error) && (!error.response || [502, 503, 504].includes(error.response.status));
}

export function containershipsError(error: unknown): string {
  if (axios.isAxiosError<{ error?: string }>(error)) {
    if (error.response?.status === 401) return 'Сессия недействительна. Войдите снова.';
    if (error.response?.data?.error) return error.response.data.error;
    if (!error.response) return 'Нет соединения с сервером. Повторите запрос.';
  }
  return error instanceof Error ? error.message : 'Не удалось выполнить запрос';
}
