import type { Metadata } from "next";
import { OwnerConsole } from "@/components/admin/owner-console";

export const metadata: Metadata = {
  title: "Owner login",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <OwnerConsole />;
}
