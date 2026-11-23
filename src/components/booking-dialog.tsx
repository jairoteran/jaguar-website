"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { BookingForm } from "./booking-form";

export function BookingDialog({
  open,
  service,
  revision,
  onClose,
}: {
  open: boolean;
  service: string;
  revision: number;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    if (!open || !element) return;
    const previousOverflow = document.documentElement.style.overflow;
    element.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => {
      element.close();
      document.documentElement.style.overflow = previousOverflow;
    };
  }, [open]);

  return (
    <dialog
      ref={dialog}
      className="booking-dialog"
      aria-labelledby="booking-dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      {open && (
        <>
          <div className="booking-dialog-header">
            <div>
              <p className="eyebrow">TU VISITA A JAGUAR</p>
              <h2 id="booking-dialog-title">Agenda tu experiencia.</h2>
            </div>
            <button
              type="button"
              className="booking-dialog-close"
              onClick={onClose}
              aria-label="Cerrar agenda"
            >
              <X size={22} />
            </button>
          </div>
          <BookingForm key={revision} initialService={service} />
        </>
      )}
    </dialog>
  );
}
