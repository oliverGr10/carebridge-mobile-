import { useMutation } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';

import {
  forgotPasswordClient,
  forgotPasswordStaff,
  loginClient,
  loginStaff,
  registerClient,
  resetPassword,
  type RegisterClientPayload,
} from '@/features/auth/api';
import { ApiError, ApiErrorCode } from '@/lib/api-client';
import { registerPushToken } from '@/lib/push';
import { useSessionStore, type Role } from '@/lib/session';

export function useLogin() {
  const setSession = useSessionStore((s) => s.setSession);

  return useMutation({
    mutationFn: async ({
      role,
      email,
      password,
    }: {
      role: Role;
      email: string;
      password: string;
    }) => {
      const login = role === 'client' ? loginClient : loginStaff;
      const response = await login({ email, password });
      await setSession({
        accessToken: response.access_token,
        refreshToken: response.refresh_token,
        user: { id: response.id, name: response.name, role: response.role },
      });
      return response;
    },
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      void registerPushToken();
    },
    onError: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    },
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: ({ role, email }: { role: Role; email: string }) =>
      role === 'client' ? forgotPasswordClient(email) : forgotPasswordStaff(email),
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    },
    onError: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    },
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: resetPassword,
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    },
    onError: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    },
  });
}

export function useRegisterClient() {
  const setSession = useSessionStore((s) => s.setSession);

  return useMutation({
    mutationFn: async (payload: RegisterClientPayload) => {
      const response = await registerClient(payload);
      await setSession({
        accessToken: response.access_token,
        refreshToken: response.refresh_token,
        user: { id: response.id, name: response.name, role: response.role },
      });
      return response;
    },
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      void registerPushToken();
    },
    onError: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    },
  });
}

export function authErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.code === ApiErrorCode.AUTHENTICATION_FAILED) {
      return error.message;
    }
    if (error.code === ApiErrorCode.DUPLICATE) {
      return 'Ya existe una cuenta con ese correo.';
    }
    if (error.code === ApiErrorCode.RATE_LIMIT_EXCEEDED) {
      return 'Demasiados intentos. Intenta de nuevo en unos minutos.';
    }
    return error.message;
  }
  return 'No se pudo conectar. Verifica tu conexión e intenta de nuevo.';
}

export const loginErrorMessage = authErrorMessage;
