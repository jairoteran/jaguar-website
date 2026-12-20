"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  [key: `ga-disable-${string}`]: boolean;
};
const id = process.env.NEXT_PUBLIC_GA_ID || "";
export function ConsentAnalytics({ allowed }: { allowed: boolean }) {
  const path = usePathname();
  useEffect(() => {
    if (!/^G-[A-Z0-9]+$/.test(id)) return;
    const target = window as unknown as AnalyticsWindow;
    target[`ga-disable-${id}`] = !allowed;
    if (!allowed) {
      document.cookie.split(";").forEach((cookie) => {
        const name = cookie.split("=")[0].trim();
        if (name !== "_ga" && !name.startsWith("_ga_")) return;
        const parts = location.hostname.split(".");
        document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax`;
        for (let i = 0; i < parts.length - 1; i++)
          document.cookie = `${name}=; Max-Age=0; Path=/; Domain=.${parts.slice(i).join(".")}; SameSite=Lax`;
      });
      return;
    }
    target.dataLayer ??= [];
    target.gtag ??= function (...args: unknown[]) {
      target.dataLayer!.push(args);
    };
    if (!document.getElementById("jaguar-analytics")) {
      target.gtag("js", new Date());
      target.gtag("config", id, {
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        cookie_expires: 15552000,
      });
      const script = document.createElement("script");
      script.id = "jaguar-analytics";
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
      document.head.appendChild(script);
    }
    target.gtag("event", "page_view", {
      page_location: location.origin + path,
      page_title: document.title,
      page_referrer: "",
    });
    return () => {
      target[`ga-disable-${id}`] = true;
    };
  }, [allowed, path]);
  return null;
}
