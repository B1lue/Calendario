export type AppointmentStatus = 'confirmed' | 'pending' | 'cancelled';

export interface Appointment {
  id: string;
  clientName: string;
  date: string; // YYYY-MM-DD format
  time: string; // HH:MM format
  status: AppointmentStatus;
  observations?: string;
  phone?: string;
  email?: string;
  address?: string;
  isOnline?: boolean;
  meetingLink?: string;
}

export interface CalendarDay {
  date: string; // YYYY-MM-DD format
  dayNumber: number;
  isCurrentMonth: boolean;
  appointments: Appointment[];
}

export interface CalendarWeek {
  days: CalendarDay[];
}

export interface CalendarMonth {
  year: number;
  month: number; // 0-based (0 = January)
  weeks: CalendarWeek[];
}

export interface AppointmentFormData {
  clientName: string;
  date: string;
  time: string;
  status: AppointmentStatus;
  observations: string;
  phone?: string;
  email?: string;
  address?: string;
  isOnline?: boolean;
  meetingLink?: string;
}

export const APPOINTMENT_STATUS_COLORS = {
  confirmed: 'bg-calendar-confirmed text-calendar-confirmed-foreground',
  pending: 'bg-calendar-pending text-calendar-pending-foreground',
  cancelled: 'bg-calendar-cancelled text-calendar-cancelled-foreground',
} as const;

export const APPOINTMENT_STATUS_LABELS = {
  confirmed: 'Confirmada',
  pending: 'Pendente',
  cancelled: 'Cancelada',
} as const;

export const DAYS_OF_WEEK = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];

export const MONTHS_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];
