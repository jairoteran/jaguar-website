"use client";

import { useAnimatedDialog } from "./use-animated-dialog";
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
  const { dialog, close, onAnimationEnd } = useAnimatedDialog(open, onClose);

  return (
    <dialog
      ref={dialog}
      className="booking-dialog animated-dialog"
      onAnimationEnd={onAnimationEnd}
      aria-labelledby="booking-dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        close();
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
              onClick={close}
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
