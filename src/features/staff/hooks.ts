import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';

import {
  cancelAppointment,
  checkIn,
  checkOut,
  createAvailability,
  deleteAvailability,
  deleteStaffProfilePhoto,
  getAppointment,
  getMyAppointments,
  getMyAvailability,
  getMyPayroll,
  getMyShifts,
  getStaffProfile,
  updateStaffProfile,
  uploadStaffProfilePhoto,
  type ShiftType,
} from '@/features/staff/api';
import { ApiError, ApiErrorCode } from '@/lib/api-client';

const APPOINTMENTS_KEY = ['staff-appointments'];
const AVAILABILITY_KEY = ['staff-availability'];

export function useMyAppointments(params: { date_from?: string; date_to?: string } = {}) {
  return useQuery({
    queryKey: [...APPOINTMENTS_KEY, params],
    queryFn: () => getMyAppointments(params),
  });
}

export function useAppointment(id: string | undefined) {
  return useQuery({
    queryKey: [...APPOINTMENTS_KEY, 'detail', id],
    queryFn: () => getAppointment(id as string),
    enabled: Boolean(id),
  });
}

export function useCheckIn() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: checkIn,
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      queryClient.invalidateQueries({ queryKey: APPOINTMENTS_KEY });
    },
    onError: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    },
  });
}

export function useCheckOut() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: checkOut,
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      queryClient.invalidateQueries({ queryKey: APPOINTMENTS_KEY });
    },
    onError: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    },
  });
}

export function useCancelAppointment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelAppointment,
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      queryClient.invalidateQueries({ queryKey: APPOINTMENTS_KEY });
    },
    onError: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    },
  });
}

export function useMyShifts() {
  return useQuery({
    queryKey: ['staff-shifts'],
    queryFn: getMyShifts,
  });
}

export function useMyAvailability(year: number, month: number) {
  return useQuery({
    queryKey: [...AVAILABILITY_KEY, year, month],
    queryFn: () => getMyAvailability(year, month),
  });
}

export function useCreateAvailability() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ date, shift }: { date: string; shift: ShiftType }) => createAvailability(date, shift),
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      queryClient.invalidateQueries({ queryKey: AVAILABILITY_KEY });
    },
    onError: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    },
  });
}

export function useDeleteAvailability() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteAvailability,
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      queryClient.invalidateQueries({ queryKey: AVAILABILITY_KEY });
    },
    onError: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    },
  });
}

export function useMyPayroll(year: number, month: number) {
  return useQuery({
    queryKey: ['staff-payroll', year, month],
    queryFn: () => getMyPayroll(year, month),
  });
}

export function useStaffProfile() {
  return useQuery({
    queryKey: ['staff-profile'],
    queryFn: getStaffProfile,
  });
}

export function useUpdateStaffProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateStaffProfile,
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      queryClient.invalidateQueries({ queryKey: ['staff-profile'] });
    },
    onError: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    },
  });
}

export function useUploadStaffProfilePhoto() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: uploadStaffProfilePhoto,
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      queryClient.invalidateQueries({ queryKey: ['staff-profile'] });
    },
    onError: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    },
  });
}

export function useDeleteStaffProfilePhoto() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteStaffProfilePhoto,
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      queryClient.invalidateQueries({ queryKey: ['staff-profile'] });
    },
  });
}

function translateBackendMessage(message: string): string {
  return message
    .replace(/hacer check-in/gi, 'registrar la llegada')
    .replace(/hacer check-out/gi, 'registrar la salida')
    .replace(/check-in/gi, 'la llegada')
    .replace(/check-out/gi, 'la salida');
}

export function staffErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.code === ApiErrorCode.NOT_FOUND) {
      return 'Ya no está disponible.';
    }
    return translateBackendMessage(error.message);
  }
  return 'No se pudo conectar. Verifica tu conexión e intenta de nuevo.';
}
