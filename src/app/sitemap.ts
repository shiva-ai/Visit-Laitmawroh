import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/content";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://weikyllang.com";
  const fixedRoutes = ["", "/trek", "/experiences", "/shop", "/village"];
  const products = await getProducts();
  return [
    ...fixedRoutes.map((route) => ({
      url: `${baseUrl}${route}`,
      changeFrequency: "weekly" as const,
      priority: route === "" ? 1 : 0.7,
    })),
    ...products.map((product) => ({
      url: `${baseUrl}/shop/${product.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
