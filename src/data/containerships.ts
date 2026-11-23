import type { Containership } from '../types/containerships';

const media = `${import.meta.env.BASE_URL}containerships/`;
export const DEFAULT_IMAGE = `${media}containerships-default.svg`;
export const DEFAULT_VIDEO = `${media}containerships-default.mp4`;

// Демонстрационные данные проекта. Характеристики не являются реестром реальных судов.
export const containerships: readonly Containership[] = [
  { id: 1, name: 'MSC Aurora', ship_type: 'New Panamax', capacity: 12000, draft: 12.5, likes_count: 14 },
  { id: 2, name: 'One Spirit', ship_type: 'New Panamax', capacity: 15000, draft: 13.2, likes_count: 9 },
  { id: 3, name: 'One Triumph', ship_type: 'ULCV', capacity: 18000, draft: 14, likes_count: 21 },
  { id: 4, name: 'Atlantic Carrier', ship_type: 'Post-Panamax', capacity: 8000, draft: 11.8, likes_count: 6 },
  { id: 5, name: 'Northern Star', ship_type: 'New Panamax', capacity: 15000, draft: 15.1, likes_count: 11 },
  { id: 6, name: 'Blue Horizon', ship_type: 'Post-Panamax', capacity: 10000, draft: 12.8, likes_count: 8 },
  { id: 7, name: 'Ocean Pioneer', ship_type: 'New Panamax', capacity: 12000, draft: 13.7, likes_count: 17 },
].map((ship) => ({
  ...ship,
  status: 'published' as const,
  short_description: `${ship.name} — контейнеровоз для морских перевозок. На борту предусмотрены места для стандартных и рефрижераторных контейнеров. Вместимость указана в TEU, осадка — в метрах.`,
  // Последняя карточка намеренно не содержит медиа: используется локальная замена.
  image_url: ship.id === 7 ? '' : `${media}containerships-${ship.id}.jpg`,
  video_url: '',
}));
