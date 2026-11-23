export function dateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function calendarCells(month: string): (string | null)[] {
  const first = new Date(`${month}-01T12:00:00Z`);
  const offset = (first.getUTCDay() + 6) % 7;
  const days = new Date(
    Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0),
  ).getUTCDate();
  return Array.from(
    { length: Math.ceil((offset + days) / 7) * 7 },
    (_, index) => {
      const day = index - offset + 1;
      return day > 0 && day <= days
        ? `${month}-${String(day).padStart(2, "0")}`
        : null;
    },
  );
}

export function selectableDate(
  value: string,
  minDate: string,
  weekdays: number[],
) {
  return (
    value >= minDate &&
    weekdays.includes(new Date(`${value}T12:00:00Z`).getUTCDay())
  );
}

export function shiftDate(value: string, days: number) {
  const date = new Date(`${value}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return dateKey(date);
}

export function shiftMonth(month: string, delta: number) {
  const date = new Date(`${month}-01T12:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + delta);
  return dateKey(date).slice(0, 7);
}
