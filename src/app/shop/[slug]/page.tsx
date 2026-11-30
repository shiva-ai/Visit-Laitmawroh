import type { Metadata } from "next";
import Link from "@/components/site-link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, ArrowUpRight, HeartHandshake } from "lucide-react";
import { MediaImage } from "@/components/media-image";
import { OrderProductButton } from "@/components/order-product-button";
import { getProducts, getSiteSettings } from "@/lib/content";
import { absoluteUrl, COOPERATIVE_NAME, formatPrice } from "@/lib/site";
import { serializeJsonLd } from "@/lib/structured-data";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = (await getProducts()).find((item) => item.slug === slug);
  if (!product) return { title: "Village shop" };
  return {
    title: product.name,
    description: product.description,
    alternates: { canonical: `/shop/${product.slug}` },
    openGraph: { title: product.name, description: product.description, type: "website" },
  };
}

export default function ProductPage({ params }: Props) {
  return (
    <Suspense fallback={<ProductLoading />}>
      <ProductDetail params={params} />
    </Suspense>
  );
}

function ProductLoading() {
  return (
    <main id="main-content" className="interior-page product-detail-page" aria-busy="true">
      <p className="sr-only" role="status">Loading product details.</p>
      <section className="product-detail" aria-hidden="true">
        <div className="product-detail-art product-skeleton" />
        <div className="product-detail-copy">
          <span className="product-skeleton-line product-skeleton-short" />
          <span className="product-skeleton-line product-skeleton-heading" />
          <span className="product-skeleton-line" />
          <span className="product-skeleton-line product-skeleton-medium" />
        </div>
      </section>
    </main>
  );
}

async function ProductDetail({ params }: Props) {
  const { slug } = await params;
  const [products, settings] = await Promise.all([getProducts(), getSiteSettings()]);
  const product = products.find((item) => item.slug === slug);
  if (!product) notFound();
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    ...(product.image_url ? { image: [product.image_url] } : {}),
    brand: { "@type": "Brand", name: COOPERATIVE_NAME },
    ...(product.is_placeholder
      ? {}
      : {
          offers: {
            "@type": "Offer",
            priceCurrency: "INR",
            price: product.price,
            availability: product.in_stock
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
            url: absoluteUrl(`/shop/${product.slug}`),
          },
        }),
  };

  return (
    <main id="main-content" className="interior-page product-detail-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
      />
      <section className="product-detail">
        <div className={`product-detail-art${product.image_url ? " has-product-photo" : ""}`}>
          <MediaImage src={product.image_url} alt={product.name} className="product-detail-image" eager />
          {!product.image_url && (
            <div className="detail-art-placeholder">
              <span className="eyebrow">Owner photo coming soon</span>
              <span>{product.category}</span>
            </div>
          )}
        </div>
        <div className="product-detail-copy">
          <Link className="back-link back-link-dark" href="/shop">
            <ArrowLeft size={15} /> Back to the shop
          </Link>
          <span className="eyebrow">{product.category}</span>
          <h1>{product.name}</h1>
          <p className="product-detail-description">{product.description}</p>
          <div className="product-detail-price">
            <strong>{formatPrice(product.price)}</strong>
          </div>
          {product.in_stock ? (
            <OrderProductButton
              name={product.name}
              price={formatPrice(product.price)}
              whatsappNumber={settings.whatsapp_number}
            />
          ) : (
            <p className="stock-status">Currently unavailable. Message us to ask about the next batch.</p>
          )}
          <div className="maker-story">
            <span className="maker-story-icon"><HeartHandshake size={18} /></span>
            <div>
              <span className="eyebrow">Made by the cooperative</span>
              <h2>A little piece of home.</h2>
              <p>{product.maker_story}</p>
            </div>
          </div>
          <Link className="text-link" href="/village">
            See where it&apos;s made <ArrowUpRight size={15} />
          </Link>
        </div>
      </section>
    </main>
  );
}
