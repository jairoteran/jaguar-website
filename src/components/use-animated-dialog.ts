"use client";

import { useEffect, useRef, type AnimationEvent } from "react";

export function useAnimatedDialog(open: boolean, onClose: () => void) {
  const dialog = useRef<HTMLDialogElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const onClosed = useRef(onClose);

  useEffect(() => {
    onClosed.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const element = dialog.current;
    if (!open || !element) return;
    const previousOverflow = document.documentElement.style.overflow;
    delete element.dataset.closing;
    element.showModal();
    element.scrollTop = 0;
    document.documentElement.style.overflow = "hidden";
    return () => {
      clearTimeout(closeTimer.current);
      element.close();
      document.documentElement.style.overflow = previousOverflow;
    };
  }, [open]);

  function close() {
    const element = dialog.current;
    if (!element?.open || element.dataset.closing === "true") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onClosed.current();
      return;
    }
    // Start from the current frame, including when closed during its entrance.
    const style = window.getComputedStyle(element);
    element.style.setProperty("--dialog-exit-opacity", style.opacity);
    element.style.setProperty("--dialog-exit-transform", style.transform);
    element.style.setProperty(
      "--dialog-backdrop-opacity",
      window.getComputedStyle(element, "::backdrop").opacity,
    );
    element.dataset.closing = "true";
    // Keep focus and scrolling locked until the exit finishes.
    closeTimer.current = setTimeout(() => onClosed.current(), 220);
  }

  function onAnimationEnd(event: AnimationEvent<HTMLDialogElement>) {
    if (
      event.target === event.currentTarget &&
      event.animationName === "dialog-panel-out"
    ) {
      clearTimeout(closeTimer.current);
      onClosed.current();
    }
  }

  return { dialog, close, onAnimationEnd };
}
