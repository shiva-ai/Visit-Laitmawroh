import type { Metadata } from "next";
import { DemandInventoryInsights } from "@/components/admin/demand-inventory-insights";
import "@/components/admin/demand-inventory-insights.css";

export const metadata: Metadata = {
  title: "Demand & Inventory Insights",
  robots: { index: false, follow: false },
};

export default function InsightsPage() {
  return <DemandInventoryInsights />;
}
