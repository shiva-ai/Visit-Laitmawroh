export const COOPERATIVE_NAME = "Laitmawroh Ramkheng Village Cooperative";
export const COOPERATIVE_LOGO_PATH = "/images/laitmawroh-ramkheng-logo.png";
export const INVENTORY_WORKBOOK_URL =
  "https://docs.google.com/spreadsheets/d/1nLmMMc2ZBGszrfHHh8DNS-gl101xlaUV/preview";
export const SITE_URL =
  (process.env.NEXT_PUBLIC_SITE_URL || "https://visit-laitmawroh.vercel.app").replace(/\/+$/, "");

export function absoluteUrl(path: string) {
  return new URL(path, `${SITE_URL}/`).toString();
}

export function getWhatsAppUrl(message: string) {
  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "");
  const base = number ? `https://wa.me/${number}` : "https://wa.me/";
  return `${base}?text=${encodeURIComponent(message)}`;
}

export function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}
