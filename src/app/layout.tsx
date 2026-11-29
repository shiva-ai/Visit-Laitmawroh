import type { Metadata } from "next";
import { connection } from "next/server";
import { SiteShell } from "@/components/site-shell";
import { SmoothScroll } from "@/components/smooth-scroll";
import { getPackages, getSiteSettings } from "@/lib/content";
import { COOPERATIVE_NAME } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://weikyllang.com"),
  title: {
    default: `${COOPERATIVE_NAME} — Hills & Stars`,
    template: `%s | ${COOPERATIVE_NAME}`,
  },
  description:
    "Follow a guided forest trail to Wei Kyllang waterfall, stay in a village homestay, and find a little quiet under Meghalaya’s night sky.",
  openGraph: {
    title: "Wei Kyllang by day. Stars by night.",
    description:
      "A village-led waterfall trek, hillside evenings, and small-batch flavours from Meghalaya.",
    siteName: COOPERATIVE_NAME,
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Wei Kyllang by day. Stars by night." }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Wei Kyllang by day. Stars by night.",
    description: "A village-led waterfall trek and hillside evenings near Shillong.",
  },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  await connection();
  const [settings, packages] = await Promise.all([getSiteSettings(), getPackages()]);
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>
        <SmoothScroll>
          <SiteShell settings={settings} packages={packages}>{children}</SiteShell>
        </SmoothScroll>
      </body>
    </html>
  );
}
