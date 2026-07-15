import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';

import {
  createPatient,
  deletePatient,
  getPatients,
  updatePatient,
  type UpdatePatientPayload,
} from '@/features/patients/api';
import { ApiError, ApiErrorCode } from '@/lib/api-client';

const PATIENTS_KEY = ['patients'];

export function usePatients() {
  return useQuery({
    queryKey: PATIENTS_KEY,
    queryFn: getPatients,
  });
}

export function useCreatePatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createPatient,
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      queryClient.invalidateQueries({ queryKey: PATIENTS_KEY });
    },
    onError: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    },
  });
}

export function useUpdatePatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdatePatientPayload }) => updatePatient(id, payload),
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      queryClient.invalidateQueries({ queryKey: PATIENTS_KEY });
    },
    onError: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    },
  });
}

export function useDeletePatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deletePatient,
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      queryClient.invalidateQueries({ queryKey: PATIENTS_KEY });
    },
    onError: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    },
  });
}

export function patientErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.code === ApiErrorCode.NOT_FOUND) {
      return 'Este paciente ya no existe.';
    }
    return error.message;
  }
  return 'No se pudo conectar. Verifica tu conexión e intenta de nuevo.';
}
