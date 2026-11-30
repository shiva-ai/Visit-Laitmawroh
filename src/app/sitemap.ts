import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/content";
import { absoluteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const fixedRoutes = [
    "",
    "/trek",
    "/wei-kyllang-trek",
    "/experiences",
    "/shop",
    "/village",
  ];
  const products = await getProducts();
  return [
    ...fixedRoutes.map((route) => ({
      url: absoluteUrl(route),
      changeFrequency: "weekly" as const,
      priority: route === "" ? 1 : 0.7,
    })),
    ...products.map((product) => ({
      url: absoluteUrl(`/shop/${product.slug}`),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
