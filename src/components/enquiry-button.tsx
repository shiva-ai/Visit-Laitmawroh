"use client";

import type { ReactNode } from "react";
import { useEnquiry } from "@/components/site-shell";

export function EnquiryButton({
  packageName,
  children,
  className = "button button-primary",
}: {
  packageName?: string;
  children: ReactNode;
  className?: string;
}) {
  const { openEnquiry } = useEnquiry();
  return (
    <button
      className={className}
      type="button"
      onClick={() => openEnquiry(packageName)}
    >
      {children}
    </button>
  );
}
