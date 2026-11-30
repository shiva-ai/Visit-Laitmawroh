import type { Metadata } from "next";
import Link from "@/components/site-link";
import { ArrowLeft, ArrowUpRight, CarFront, Sprout } from "lucide-react";
import { getGalleryMedia } from "@/lib/content";
import { MediaImage } from "@/components/media-image";

export const metadata: Metadata = {
  title: "Our village",
  description:
    "Meet the village cooperative, find your way from Shillong, and see how your visit supports Khasi Hills families.",
  alternates: { canonical: "/village" },
};

export default async function VillagePage() {
  const photos = await getGalleryMedia();
  return (
    <main id="main-content" className="interior-page">
      <section className="simple-page-hero village-page-hero">
        <Link className="back-link" href="/">
          <ArrowLeft size={15} /> Back to the hills
        </Link>
        <span className="eyebrow eyebrow-gold">This is where we belong</span>
        <h1>A place to<br /><em>arrive slowly.</em></h1>
        <p>
          Wei Kyllang isn&apos;t just a waterfall on a map. It&apos;s our home,
          our forest, and a story we&apos;re happy to share.
        </p>
      </section>
      <section className="getting-here">
        <div>
          <span className="eyebrow eyebrow-gold">Getting here</span>
          <h2>Out of the city.<br /><em>Into the hills.</em></h2>
          <div className="village-note village-note-dark">
            <CarFront size={19} />
            <span>Plan your route from Shillong.<br /><small>A scenic route of about 1 hour from Shillong.</small></span>
          </div>
          <Link className="button button-primary" href="/trek">
            Plan a visit <ArrowUpRight size={15} />
          </Link>
        </div>
        <figure className="map-placeholder">
          <MediaImage
            src="/images/shillong-to-village-route.png"
            alt="Map showing a scenic route from Shillong through the Khasi Hills."
            className="map-placeholder-image"
          />
          <figcaption className="map-caption">Scenic route from Shillong · about 1 hour</figcaption>
        </figure>
      </section>
      <section className="visitor-gallery">
        <div className="page-intro-row">
          <div>
            <span className="eyebrow">A few moments from here</span>
            <h2>Seen through<br /><em>your eyes.</em></h2>
          </div>
          <p>Visitor photographs will appear here as our community shares them.</p>
        </div>
        {photos.length > 0 ? (
          <div className="village-gallery-grid">
            {photos.map((photo) => (
              <figure className="gallery-photo" key={photo.id}>
                <MediaImage src={photo.url} alt={photo.alt_text || photo.title} />
                <figcaption>{photo.title}</figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <div className="gallery-empty">
            <Sprout size={23} />
            <span>Visitor photos will be added by the cooperative.</span>
          </div>
        )}
      </section>
    </main>
  );
}
