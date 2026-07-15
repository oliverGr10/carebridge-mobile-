import { useQuery } from '@tanstack/react-query';

import { getAppBanners } from '@/features/banners/api';

export function useAppBanners() {
  return useQuery({
    queryKey: ['banners', 'app'],
    queryFn: getAppBanners,
    staleTime: 5 * 60_000,
  });
}
