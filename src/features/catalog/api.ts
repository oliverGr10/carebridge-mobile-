import { apiFetch } from '@/lib/api-client';

export type ServiceLevel = 'nivel_1' | 'nivel_2' | 'nivel_3';

export type ServiceType = {
  id: string;
  service_id: string;
  name: string;
  description: string | null;
  price: number | null;
  profession: string;
  level: ServiceLevel;
  sunday_surcharge_percent: number;
  requires_material: boolean;
  requires_substance: boolean;
  is_active: boolean;
};

export type Service = {
  id: string;
  category_id: string;
  name: string;
  is_active: boolean;
  sort_order: number;
  service_types: ServiceType[];
};

export type ServiceCategory = {
  id: string;
  name: string;
  is_active: boolean;
  sort_order: number;
  services: Service[];
};

export function getCatalog() {
  return apiFetch<ServiceCategory[]>('/me/catalog');
}
