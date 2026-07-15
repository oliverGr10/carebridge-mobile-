import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';

export type Role = 'client' | 'staff';

type SessionUser = {
  id: string;
  name: string;
  role: Role;
};

type SessionState = {
  accessToken: string | null;
  refreshToken: string | null;
  user: SessionUser | null;
  isHydrated: boolean;
  hydrate: () => Promise<void>;
  setSession: (params: {
    accessToken: string;
    refreshToken: string;
    user: SessionUser;
  }) => Promise<void>;
  setTokens: (accessToken: string, refreshToken: string) => Promise<void>;
  clearSession: () => Promise<void>;
};

const KEYS = {
  accessToken: 'icn.accessToken',
  refreshToken: 'icn.refreshToken',
  user: 'icn.user',
} as const;

export const useSessionStore = create<SessionState>((set) => ({
  accessToken: null,
  refreshToken: null,
  user: null,
  isHydrated: false,

  hydrate: async () => {
    const [accessToken, refreshToken, userRaw] = await Promise.all([
      SecureStore.getItemAsync(KEYS.accessToken),
      SecureStore.getItemAsync(KEYS.refreshToken),
      SecureStore.getItemAsync(KEYS.user),
    ]);
    set({
      accessToken,
      refreshToken,
      user: userRaw ? (JSON.parse(userRaw) as SessionUser) : null,
      isHydrated: true,
    });
  },

  setSession: async ({ accessToken, refreshToken, user }) => {
    await Promise.all([
      SecureStore.setItemAsync(KEYS.accessToken, accessToken),
      SecureStore.setItemAsync(KEYS.refreshToken, refreshToken),
      SecureStore.setItemAsync(KEYS.user, JSON.stringify(user)),
    ]);
    set({ accessToken, refreshToken, user });
  },

  setTokens: async (accessToken, refreshToken) => {
    await Promise.all([
      SecureStore.setItemAsync(KEYS.accessToken, accessToken),
      SecureStore.setItemAsync(KEYS.refreshToken, refreshToken),
    ]);
    set({ accessToken, refreshToken });
  },

  clearSession: async () => {
    await Promise.all([
      SecureStore.deleteItemAsync(KEYS.accessToken),
      SecureStore.deleteItemAsync(KEYS.refreshToken),
      SecureStore.deleteItemAsync(KEYS.user),
    ]);
    set({ accessToken: null, refreshToken: null, user: null });
  },
}));
