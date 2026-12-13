import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DemandInventoryInsights } from "@/components/admin/demand-inventory-insights";
import "@/components/admin/demand-inventory-insights.css";
import { OwnerConsole } from "@/components/admin/owner-console";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Demand & Inventory Insights",
  robots: { index: false, follow: false },
};

export default async function InsightsPage() {
  const client = await createSupabaseServerClient();
  if (!client) return <OwnerConsole />;

  const { data, error } = await client.auth.getUser();
  if (error) {
    throw new Error(`Could not verify owner access: ${error.message}`);
  }
  if (data.user?.app_metadata.role !== "owner") {
    redirect("/admin");
  }

  return <DemandInventoryInsights />;
}
