export function bookingsEnabled() {
  return (
    // La agenda local y Medicloud son independientes.
    !process.env.MEDICLOUD_API_KEY?.trim() &&
    process.env.BOOKINGS_ENABLED === "true" &&
    process.env.BOOKING_CONFIGURATION_READY === "true" &&
    !!process.env.DATABASE_URL &&
    !!process.env.SESSION_SECRET &&
    !!process.env.APP_ORIGIN &&
    !!process.env.SMTP_HOST &&
    !!process.env.SMTP_FROM &&
    !!process.env.SMTP_USER &&
    !!process.env.SMTP_PASSWORD &&
    ["465", "587"].includes(process.env.SMTP_PORT || "")
  );
}
