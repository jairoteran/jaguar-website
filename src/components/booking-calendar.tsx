"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  calendarCells,
  selectableDate,
  shiftDate,
  shiftMonth,
} from "@/lib/calendar";

const weekdays = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const fullDate = (date: string) =>
  new Intl.DateTimeFormat("es-EC", {
    dateStyle: "full",
    timeZone: "UTC",
  }).format(new Date(`${date}T12:00:00Z`));

export function BookingCalendar({
  value,
  minDate,
  maxDate,
  openDays,
  onSelect,
}: {
  value: string;
  minDate: string;
  maxDate?: string;
  openDays: number[];
  onSelect: (date: string) => void;
}) {
  const available = (day: string) =>
    (!maxDate || day <= maxDate) && selectableDate(day, minDate, openDays);
  const [month, setMonth] = useState((value || minDate).slice(0, 7));
  const [cursor, setCursor] = useState(
    () =>
      value ||
      Array.from({ length: 7 }, (_, i) => shiftDate(minDate, i)).find((date) =>
        available(date),
      ) ||
      minDate,
  );
  const calendar = useRef<HTMLDivElement>(null);
  const cells = calendarCells(month);
  const monthLabel = new Intl.DateTimeFormat("es-EC", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${month}-01T12:00:00Z`));
  const firstOpen = cells.find((date) => date && available(date));
  const tabDate = cursor.startsWith(month) ? cursor : firstOpen;

  function navigate(delta: number) {
    setMonth((current) => shiftMonth(current, delta));
  }

  function keyboard(
    event: React.KeyboardEvent<HTMLButtonElement>,
    date: string,
  ) {
    const day = (new Date(`${date}T12:00:00Z`).getUTCDay() + 6) % 7;
    const offsets: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
      Home: -day,
      End: 6 - day,
    };
    if (!(event.key in offsets)) return;
    event.preventDefault();
    let target = shiftDate(date, offsets[event.key]);
    const direction = offsets[event.key] < 0 ? -1 : 1;
    for (let i = 0; i < 7 && !available(target); i++)
      target = shiftDate(target, direction);
    if (!available(target)) return;
    setMonth(target.slice(0, 7));
    setCursor(target);
    requestAnimationFrame(() =>
      calendar.current
        ?.querySelector<HTMLButtonElement>(`[data-date="${target}"]`)
        ?.focus(),
    );
  }

  return (
    <>
      {" "}
      <label className="compact-date">
        Fecha
        <input
          type="date"
          value={value}
          min={minDate}
          max={maxDate}
          onChange={(e) => {
            if (available(e.target.value)) onSelect(e.target.value);
          }}
        />
      </label>{" "}
      <div className="booking-calendar" ref={calendar}>
        <div className="calendar-toolbar">
          <button
            type="button"
            aria-label="Mes anterior"
            disabled={month <= minDate.slice(0, 7)}
            onClick={() => navigate(-1)}
          >
            <ChevronLeft size={18} />
          </button>
          <span id="calendar-month" aria-live="polite">
            {monthLabel}
          </span>
          <button
            type="button"
            aria-label="Mes siguiente"
            disabled={!!maxDate && month >= maxDate.slice(0, 7)}
            onClick={() => navigate(1)}
          >
            <ChevronRight size={18} />
          </button>
        </div>
        <table aria-labelledby="calendar-month">
          <thead>
            <tr>
              {weekdays.map((day) => (
                <th key={day} scope="col">
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: cells.length / 7 }, (_, row) => (
              <tr key={row}>
                {cells.slice(row * 7, row * 7 + 7).map((date, column) => (
                  <td key={date || `empty-${column}`}>
                    {date && (
                      <button
                        type="button"
                        data-date={date}
                        className={value === date ? "calendar-selected" : ""}
                        disabled={!available(date)}
                        tabIndex={tabDate === date ? 0 : -1}
                        aria-label={fullDate(date)}
                        aria-pressed={value === date}
                        aria-current={date === minDate ? "date" : undefined}
                        onKeyDown={(event) => keyboard(event, date)}
                        onClick={() => {
                          setCursor(date);
                          onSelect(date);
                        }}
                      >
                        {Number(date.slice(-2))}
                      </button>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="calendar-caption">
          {value ? fullDate(value) : "Elige un día para ver los horarios."}
        </p>
        <span className="calendar-help">
          Días atenuados: fuera del período de reserva.
        </span>
      </div>
    </>
  );
}
