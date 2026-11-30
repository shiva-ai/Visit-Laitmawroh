import type { Metadata } from "next";
import Link from "@/components/site-link";
import { ArrowLeft, ArrowUpRight, Backpack, Clock3, Footprints, ShieldCheck } from "lucide-react";
import { EnquiryButton } from "@/components/enquiry-button";
import { HomepageSlideshow, type SlideshowSlide } from "@/components/homepage-slideshow";
import { MediaImage } from "@/components/media-image";
import { getPackagePriceUnit, getPackages, getTrek } from "@/lib/content";
import { formatPrice } from "@/lib/site";

export const metadata: Metadata = {
  title: "The Wei Kyllang waterfall trail",
  description:
    "Meet a local guide and follow a forest trail to Wei Kyllang waterfall and pool in Meghalaya.",
  alternates: { canonical: "/trek" },
};

const trekExperienceSlides: SlideshowSlide[] = [
  {
    type: "image",
    src: "/images/wei-kyllang-trail-walk.jpeg",
    alt: "Visitors walking together along the Wei Kyllang trail",
    caption: "The trail through the hills",
  },
  {
    type: "image",
    src: "/images/wei-kyllang-waterfall-wide.jpeg",
    alt: "Wei Kyllang waterfall cascading into the forest pool",
    caption: "The waterfall",
  },
  {
    type: "image",
    src: "/images/wei-kyllang-rainbow-pool.jpeg",
    alt: "A rainbow over the clear pool below Wei Kyllang waterfall",
    caption: "A rainbow at the pool",
  },
  {
    type: "image",
    src: "/images/wei-kyllang-pool-overlook.jpeg",
    alt: "Sunlit view over Wei Kyllang pool, surrounded by forest",
    caption: "The pool from above",
  },
  {
    type: "image",
    src: "/images/wei-kyllang-waterfall-rocks.jpeg",
    alt: "The waterfall and rocks along the Wei Kyllang trail",
    caption: "Along the water",
  },
  {
    type: "video",
    src: "/videos/wei-kyllang-trek.mp4",
    poster: "/images/wei-kyllang-waterfall-wide.jpeg",
    alt: "Video from the Wei Kyllang waterfall trek",
    durationMs: 8000,
  },
];

export default async function TrekPage() {
  const [trek, packages] = await Promise.all([getTrek(), getPackages()]);
  const facts = [
    { icon: Footprints, name: "Distance", value: trek.distance },
    { icon: Clock3, name: "Time on trail", value: trek.duration },
    { icon: ShieldCheck, name: "Difficulty", value: trek.difficulty },
    { icon: Backpack, name: "Best season", value: trek.best_season },
  ];

  return (
    <main id="main-content" className="interior-page">
      <section className="interior-hero trek-hero">
        <div className="trek-hero-background" aria-hidden="true">
          <MediaImage
            src="/images/wei-kyllang-sunlight.jpeg"
            alt=""
            className="trek-hero-photo"
            eager
          />
        </div>
        <Link className="back-link" href="/">
          <ArrowLeft size={15} /> Back to the hills
        </Link>
        <span className="eyebrow eyebrow-gold">The Wei Kyllang trail</span>
        <h1>Into the turquoise<br /><em>quiet.</em></h1>
        <p>{trek.description}</p>
        <EnquiryButton packageName="Wei Kyllang waterfall trek" className="button button-primary">
          Find your trail guide <ArrowUpRight size={16} />
        </EnquiryButton>
        <span className="interior-photo-note">A village-guided forest walk</span>
      </section>
      <div className="interior-body">
        <div className="trek-facts">
          {facts.map(({ icon: Icon, name, value }) => (
            <article className="fact-card" key={name}>
              <Icon size={18} />
              <span>{name}</span>
              <strong>{value}</strong>
            </article>
          ))}
        </div>
        <section className="trek-experience-section">
          <div className="route-heading">
            <div>
              <span className="eyebrow">On the way to Wei Kyllang</span>
              <h2>The trail, in pictures.</h2>
            </div>
          </div>
          <HomepageSlideshow
            className="trek-experience-slideshow"
            slides={trekExperienceSlides}
            label="Photos and video from the Wei Kyllang trek"
            interval={2000}
          />
        </section>
        <div className="trek-prep-grid">
          <section className="prep-card">
            <span className="prep-icon"><Backpack size={19} /></span>
            <span className="eyebrow">Pack light, pack right</span>
            <h2>What to carry</h2>
            <ul>{trek.carry_list.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
          <section className="prep-card safety-card">
            <span className="prep-icon"><ShieldCheck size={19} /></span>
            <span className="eyebrow">A note before you go</span>
            <h2>Stay safe on the trail</h2>
            <p>{trek.safety_notes}</p>
          </section>
        </div>
        <section className="interior-packages">
          <div className="route-heading">
            <div>
              <span className="eyebrow">Find your kind of day</span>
              <h2>One trail, a few ways to stay.</h2>
            </div>
            <Link className="text-link" href="/experiences">
              All experiences <ArrowUpRight size={15} />
            </Link>
          </div>
          <div className="trek-package-list">
            {packages.map((item) => (
              <article className="trek-package" key={item.id}>
                <div>
                  <h3>{item.name}</h3>
                  <p>{item.summary}</p>
                </div>
                <span className="price">
                  {formatPrice(item.price)}<small> / {getPackagePriceUnit(item)}</small>
                </span>
                <EnquiryButton
                  packageName={item.name}
                  className="round-arrow"
                >
                  <ArrowUpRight size={17} />
                  <span className="sr-only">Enquire about {item.name}</span>
                </EnquiryButton>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
