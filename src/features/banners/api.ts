import { apiFetch } from '@/lib/api-client';

export type Banner = {
  id: string;
  image_url: string;
  title: string | null;
  link_url: string | null;
  sort_order: number;
  audience: 'web' | 'app' | 'ambos';
};

export function getAppBanners() {
  return apiFetch<Banner[]>('/public/banners?audience=app', { auth: false });
}
