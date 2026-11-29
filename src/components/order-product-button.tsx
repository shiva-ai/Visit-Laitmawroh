"use client";

import { MessageCircle } from "lucide-react";
import { COOPERATIVE_NAME } from "@/lib/site";

export function OrderProductButton({
  name,
  price,
  whatsappNumber,
}: {
  name: string;
  price: string;
  whatsappNumber: string;
}) {
  const number = whatsappNumber.replace(/\D/g, "");
  const base = number ? `https://wa.me/${number}` : "https://wa.me/";
  const message = encodeURIComponent(
    `Hello ${COOPERATIVE_NAME}! I'd like to order: ${name} (${price}).`,
  );

  return (
    <a
      className="button button-dark"
      href={`${base}?text=${message}`}
      target="_blank"
      rel="noreferrer"
    >
      <MessageCircle size={16} /> Order on WhatsApp
    </a>
  );
}
