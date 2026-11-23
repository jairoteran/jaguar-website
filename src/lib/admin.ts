export type AdminMovement = {
  id: string;
  amount: number;
  reason: string;
  createdAt: string;
};
export type BookingStatus = "PENDING" | "COMPLETED" | "NO_SHOW" | "CANCELLED";
export const bookingStatusLabels: Record<BookingStatus, string> = {
  PENDING: "Pendiente",
  COMPLETED: "Completada",
  NO_SHOW: "No asistió",
  CANCELLED: "Cancelada",
};
export type CustomerAppointment = {
  id: string;
  date: string;
  time: string;
  serviceName: string;
  status: BookingStatus;
};
export type AdminCustomer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  points: number;
  completedVisits: number;
  rewardCount: number;
  movements: AdminMovement[];
  appointments: CustomerAppointment[];
};
export type AdminBooking = {
  id: string;
  date: string;
  time: string;
  completed: boolean;
  status: BookingStatus;
  emailSent: boolean;
  customerId: string;
  service: { name: string; price: number; duration: number };
  professional: { id: string; name: string };
};
export type AdminData = {
  bookings: AdminBooking[];
  customers: AdminCustomer[];
  professionals: { id: string; name: string }[];
};
export type AdminLoyalty = {
  pointsPerVisit: number;
  rewardThreshold: number;
  rewardLabel: string;
};
export type AdminResult = { ok: boolean; message: string };
export type AdminActions = {
  changeBookingStatus: (form: FormData) => Promise<AdminResult>;
  completeVisit: (form: FormData) => Promise<AdminResult>;
  adjustPoints: (form: FormData) => Promise<AdminResult>;
  reward: (form: FormData) => Promise<AdminResult>;
};
export function validAdminDate(value?: string): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T12:00:00Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}
export function shiftAdminDate(value: string, days: number) {
  const date = new Date(`${value}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
export function formatAdminDate(
  value: string,
  options: Intl.DateTimeFormatOptions = { day: "numeric", month: "long" },
) {
  return new Intl.DateTimeFormat("es-EC", {
    ...options,
    timeZone: "UTC",
  }).format(new Date(`${value}T12:00:00Z`));
}
export function money(amount: number) {
  return new Intl.NumberFormat("es-EC", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}
export function adminInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}
export function searchAdminText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}
