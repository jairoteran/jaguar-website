export const schedule = { open: 10, close: 19, days: [1, 2, 3, 4, 5, 6] };
export function today() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Guayaquil",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}
export function slotsFor(date: string, duration: number) {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    date < today() ||
    !schedule.days.includes(new Date(date + "T12:00:00-05:00").getUTCDay())
  )
    return [];
  if (
    !Number.isFinite(duration) ||
    duration <= 0 ||
    new Date(date + "T12:00:00-05:00").toISOString().slice(0, 10) !== date
  )
    return [];
  const slots: string[] = [];
  for (
    let m = schedule.open * 60;
    m + duration <= schedule.close * 60;
    m += 30
  ) {
    const time = `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
    if (new Date(`${date}T${time}:00-05:00`).getTime() > Date.now())
      slots.push(time);
  }
  return slots;
}
export function overlaps(a: string, ad: number, b: string, bd: number) {
  const mins = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3));
  return mins(a) < mins(b) + bd && mins(b) < mins(a) + ad;
}
