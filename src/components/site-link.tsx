"use client";

import Link, { useLinkStatus } from "next/link";
import type { ComponentProps } from "react";

function NavigationStatus() {
  const { pending } = useLinkStatus();

  if (!pending) return null;

  return (
    <span className="site-navigation-status" role="status">
      <span className="site-navigation-spinner" aria-hidden="true" />
      Loading page…
    </span>
  );
}

export default function SiteLink({
  children,
  ...props
}: ComponentProps<typeof Link>) {
  return (
    <Link {...props}>
      {children}
      <NavigationStatus />
    </Link>
  );
}
