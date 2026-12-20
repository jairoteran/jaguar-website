"use client";
import { useSyncExternalStore } from "react";
export const privacyKey = "jaguar-privacy-v1";
const eventName = "jaguar:privacy";
let memory: string | null = null;
type Choice = { maps: boolean; analytics: boolean; expires: number };
export function parsePrivacy(value: string | null): Choice | null {
  try {
    const data = JSON.parse(value || "null");
    return data &&
      typeof data.maps === "boolean" &&
      typeof data.analytics === "boolean" &&
      typeof data.expires === "number" &&
      data.expires > Date.now()
      ? data
      : null;
  } catch {
    return null;
  }
}
function snapshot() {
  try {
    return localStorage.getItem(privacyKey) || memory || "unset";
  } catch {
    return memory || "unset";
  }
}
function subscribe(notify: () => void) {
  window.addEventListener(eventName, notify);
  window.addEventListener("storage", notify);
  return () => {
    window.removeEventListener(eventName, notify);
    window.removeEventListener("storage", notify);
  };
}
export function savePrivacy(choice: { maps: boolean; analytics: boolean }) {
  memory = JSON.stringify({ ...choice, expires: Date.now() + 180 * 86400000 });
  try {
    localStorage.setItem(privacyKey, memory);
  } catch {
    /* Preferences still work in this tab when storage is blocked. */
  }
  window.dispatchEvent(new Event(eventName));
}
export function openPrivacy() {
  window.dispatchEvent(new Event("jaguar:privacy-open"));
}
export function usePrivacy() {
  const value = useSyncExternalStore(subscribe, snapshot, () => "server");
  const choice = parsePrivacy(value);
  return {
    ready: value !== "server",
    chosen: !!choice,
    maps: choice?.maps ?? true,
    analytics: choice?.analytics ?? false,
  };
}
