import { AdminDashboard } from "@/components/admin-dashboard";
import { previewAdminData } from "@/lib/admin-preview";
import { loyaltyConfig } from "@/lib/loyalty";
import { today } from "@/lib/schedule";
import { notFound } from "next/navigation";
export const dynamic = "force-dynamic";
export default function AdminPreview() {
  if (
    process.env.NODE_ENV === "production" &&
    process.env.ADMIN_PREVIEW_ENABLED !== "true"
  )
    notFound();
  // Public demo: synthetic records and client-only actions, never live data.
  const date = today();
  return (
    <AdminDashboard
      initialData={previewAdminData(date)}
      initialDate={date}
      today={date}
      loyalty={loyaltyConfig()}
      preview
    />
  );
}
