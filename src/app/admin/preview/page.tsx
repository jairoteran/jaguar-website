import { notFound } from "next/navigation";
import { AdminDashboard } from "@/components/admin-dashboard";
import { previewAdminData } from "@/lib/admin-preview";
import { loyaltyConfig } from "@/lib/loyalty";
import { today } from "@/lib/schedule";
export const dynamic = "force-dynamic";
export default function AdminPreview() {
  if (process.env.NODE_ENV !== "development") notFound();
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
