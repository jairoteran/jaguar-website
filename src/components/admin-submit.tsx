"use client";
import { useFormStatus } from "react-dom";
export function AdminSubmit({ disabled = false }: { disabled?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button className="dash-button primary full" disabled={disabled || pending}>
      {pending ? "Entrando…" : "Entrar al estudio"}
    </button>
  );
}
