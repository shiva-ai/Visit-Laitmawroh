import type { Metadata } from "next";
import Link from "@/components/site-link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getProducts } from "@/lib/content";
import { formatPrice } from "@/lib/site";
import { MediaImage } from "@/components/media-image";

export const metadata: Metadata = {
  title: "The village shop",
  description:
    "Meet the makers behind small-batch potato chips and Khasi orange squash from our village cooperative.",
  alternates: { canonical: "/shop" },
};

export default async function ShopPage() {
  const products = await getProducts();
  return (
    <main id="main-content" className="interior-page">
      <section className="simple-page-hero shop-page-hero">
        <Link className="back-link" href="/">
          <ArrowLeft size={15} /> Back to the hills
        </Link>
        <span className="eyebrow eyebrow-gold">Made close to home</span>
        <h1>A little taste<br /><em>of the hills.</em></h1>
        <p>
          A few of our favourite things, made in small batches by the families
          who make this village what it is.
        </p>
        <span className="interior-photo-note">Real product photos</span>
      </section>
      <section className="shop-page-body">
        <div className="page-intro-row">
          <div>
            <span className="eyebrow">A kitchen with a view</span>
            <h2>From our hands<br /><em>to your journey.</em></h2>
          </div>
          <p>
            Every order begins with a conversation. Message us to check what&apos;s
            available, arrange a pickup, or ask about taking a taste of the hills home.
          </p>
        </div>
        <div className="shop-list">
          {products.map((product, index) => (
            <article className="shop-row" key={product.id}>
              <Link
                className={`shop-row-art product-art ${["art-potato", "art-spice", "art-orange"][index % 3]}${product.image_url ? " has-product-photo" : ""}`}
                href={`/shop/${product.slug}`}
                aria-label={`Read the maker story for ${product.name}`}
              >
                <MediaImage src={product.image_url} alt={product.name} />
                {!product.image_url && (
                  <>
                    <span className="product-art-label">{product.category}</span>
                    <span className="product-art-caption">Village-made</span>
                  </>
                )}
              </Link>
              <div className="shop-row-copy">
                <span className="eyebrow">{product.category}</span>
                <h2><Link href={`/shop/${product.slug}`}>{product.name}</Link></h2>
                <p>{product.description}</p>
                <Link className="text-link" href={`/shop/${product.slug}`}>
                  Read the maker story <ArrowUpRight size={15} />
                </Link>
              </div>
              <div className="shop-row-action">
                <span className="price">{formatPrice(product.price)}</span>
                <Link className="button button-dark" href={`/shop/${product.slug}`}>
                  Meet the maker <ArrowUpRight size={15} />
                </Link>
              </div>
            </article>
          ))}
        </div>
        {products.length === 0 && (
          <p className="empty-note">The cooperative shop is getting ready. Please check back soon.</p>
        )}
      </section>
      <section className="shop-kitchen">
        <span className="eyebrow eyebrow-gold">Made together</span>
        <h2>Good food is a<br />village thing.</h2>
        <p>Every purchase supports the local makers and families behind each batch.</p>
        <Link className="button button-outline-light" href="/village">
          Meet our cooperative <ArrowUpRight size={15} />
        </Link>
      </section>
    </main>
  );
}
