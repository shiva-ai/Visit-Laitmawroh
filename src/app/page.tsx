import Link from "@/components/site-link";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Citrus,
  MoveUpRight,
  Waves,
} from "lucide-react";
import { EnquiryButton } from "@/components/enquiry-button";
import { HomepageSlideshow, type SlideshowSlide } from "@/components/homepage-slideshow";
import { MediaImage } from "@/components/media-image";
import { StoryScene } from "@/components/story-scene";
import {
  getExperiencePhoto,
  getExperiences,
  getPackages,
  getPackagePriceUnit,
  getProducts,
  getSiteSettings,
  getTrek,
} from "@/lib/content";
import { COOPERATIVE_NAME, formatPrice } from "@/lib/site";
import { serializeJsonLd } from "@/lib/structured-data";

const heroSlides: SlideshowSlide[] = [
  {
    type: "video",
    src: "/videos/wei-kyllang-waterfall.mp4",
    poster: "/images/wei-kyllang-waterfall.jpg",
    alt: "Water cascading into the Wei Kyllang pool",
  },
  {
    type: "video",
    src: "/videos/wei-kyllang-pool.mp4",
    poster: "/images/wei-kyllang-pool.jpg",
    alt: "The clear pool below Wei Kyllang waterfall",
    objectPosition: "center 68%",
    durationMs: 3000,
  },
];

const waterfallSlides: SlideshowSlide[] = [
  {
    type: "image",
    src: "/images/wei-kyllang-waterfall-wide.jpeg",
    alt: "Wei Kyllang waterfall cascading into the forest pool",
    caption: "The waterfall",
    objectPosition: "center 40%",
  },
  {
    type: "image",
    src: "/images/wei-kyllang-rainbow-pool.jpeg",
    alt: "A rainbow over the clear pool below Wei Kyllang waterfall",
    caption: "A rainbow at the pool",
    mobileOnly: true,
  },
  {
    type: "image",
    src: "/images/wei-kyllang-pool-overlook.jpeg",
    alt: "Sunlit view over Wei Kyllang pool, surrounded by forest",
    caption: "The pool from above",
  },
];

const villageSlides: SlideshowSlide[] = [
  {
    type: "image",
    src: "/images/village-makers-preparing-food.jpg",
    alt: "Village cooperative members preparing food together",
    caption: "Made together",
  },
  {
    type: "image",
    src: "/images/village-trail.jpg",
    alt: "A grassy path leading through the Khasi Hills",
    caption: "A path through the hills",
  },
  {
    type: "image",
    src: "/images/cooperative-kitchen.jpg",
    alt: "The cooperative kitchen where village makers work",
    caption: "Our cooperative kitchen",
  },
];

function ProductTile({
  name,
  category,
  description,
  price,
  slug,
  imageUrl,
  index,
}: {
  name: string;
  category: string;
  description: string;
  price: number;
  slug: string;
  imageUrl: string | null;
  index: number;
}) {
  const productArt = ["art-potato", "art-spice", "art-orange"][index % 3];
  return (
    <article className="product-card">
      <Link
        className={`product-art ${productArt}${imageUrl ? " has-product-photo" : ""}`}
        href={`/shop/${slug}`}
        aria-label={`View ${name}`}
      >
        <MediaImage src={imageUrl} alt={name} className="product-card-image" />
        {!imageUrl && (
          <>
            <span className="product-art-label">{category}</span>
            <span className="product-art-stamp" aria-hidden="true">
              {index === 2 ? <Citrus size={38} /> : <Waves size={38} />}
            </span>
            <span className="product-art-caption">Made in the hills</span>
          </>
        )}
      </Link>
      <div className="product-card-copy">
        <div className="product-title-line">
          <div>
            <span className="eyebrow">{category}</span>
            <h3>
              <Link href={`/shop/${slug}`}>{name}</Link>
            </h3>
          </div>
          <span className="price">{formatPrice(price)}</span>
        </div>
        <p>{description}</p>
        <Link className="text-link" href={`/shop/${slug}`}>
          Meet the maker <ArrowUpRight size={15} />
        </Link>
      </div>
    </article>
  );
}

export default async function Home() {
  const [trek, packages, products, experiences, settings] = await Promise.all([
    getTrek(),
    getPackages(),
    getProducts(),
    getExperiences(),
    getSiteSettings(),
  ]);
  const [dayHeadline, nightHeadline] = settings.hero_headline.split(/(?<=\.)\s+/, 2);
  const highlights = [
    { label: "Round trip", value: trek.distance },
    { label: "On the trail", value: trek.duration },
    { label: "Trail feel", value: trek.difficulty },
  ];
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "LocalBusiness",
        "@id": "#laitmawroh-ramkheng-cooperative",
        name: COOPERATIVE_NAME,
        description:
          "A village cooperative near Shillong sharing guided waterfall walks, village experiences, and homegrown food.",
        areaServed: { "@type": "AdministrativeArea", name: "Khasi Hills, Meghalaya, India" },
        knowsAbout: ["Village-led trekking", "Village homestays", "Stargazing"],
      },
      {
        "@type": "TouristTrip",
        name: trek.name,
        description:
          "A village-guided forest walk to Wei Kyllang waterfall and pool in Meghalaya.",
        provider: { "@id": "#laitmawroh-ramkheng-cooperative" },
        touristType: ["Nature travelers", "Cultural travelers"],
      },
    ],
  };

  return (
    <main id="main-content">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
      />
      <section className="hero-section">
        <div className="hero-landscape" aria-hidden="true" />
        <HomepageSlideshow
          className="hero-background"
          slides={heroSlides}
          label="Wei Kyllang waterfall videos"
          interval={12000}
        />
        <div className="hero-shade" />
        <div className="hero-inner">
          <div className="hero-copy">
            <h1>
              {dayHeadline?.replace(/\.$/, "")}
              <br />
              <em>{nightHeadline ?? "Stars by night."}</em>
            </h1>
            <p>
              Follow the forest down to a turquoise pool. Stay for warm food,
              slower evenings, and a sky that goes on forever.
            </p>
            <div className="hero-actions">
              <EnquiryButton packageName="Wei Kyllang waterfall trek">
                Book the trek <ArrowUpRight size={17} />
              </EnquiryButton>
              <Link className="button button-quiet" href="/shop">
                Taste the village <ArrowRight size={16} />
              </Link>
            </div>
          </div>
          <div className="hero-side-note">
            <span>Meghalaya, India</span>
          </div>
        </div>
        <a className="scroll-cue" href="#the-trail">
          <span>Scroll to wander</span>
          <ArrowDown size={16} />
        </a>
      </section>

      <section className="intro-strip" aria-label="Our promise">
        <p>Come for the water.</p>
        <span className="intro-star">✳</span>
        <p>Stay for the sky.</p>
        <span className="intro-star">✳</span>
        <p>Leave a little closer.</p>
      </section>

      <section className="trail-section content-section" id="the-trail">
        <div className="section-heading">
          <div>
            <span className="eyebrow">01 — The way down</span>
            <h2>A trail with a<br /><em>little more at the end.</em></h2>
          </div>
          <div className="section-aside">
            <p>{trek.description}</p>
            <Link className="text-link" href="/wei-kyllang-trek">
              Get to know the trail <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
        <div className="trail-layout">
          <HomepageSlideshow
            className="trail-art"
            slides={waterfallSlides}
            label="Photos of Wei Kyllang waterfall and pool"
            interval={2000}
          />
          <div className="trail-details">
            <span className="eyebrow">The waterfall trail</span>
            <h3>Follow the sound<br />of falling water.</h3>
            <p>
              There&apos;s no rush here. Take the forest at its own pace, stop
              where the valley opens, and let your guide show you the way.
            </p>
            <div className="trail-stats">
              {highlights.map((stat) => (
                <div className="trail-stat" key={stat.label}>
                  <span>{stat.label}</span>
                  <strong>{stat.value}</strong>
                </div>
              ))}
            </div>
            <EnquiryButton packageName="Wei Kyllang waterfall trek" className="button button-dark">
              Find your way here <ArrowUpRight size={16} />
            </EnquiryButton>
          </div>
        </div>
      </section>

      <section className="packages-section content-section">
        <div className="section-heading section-heading-compact">
          <div>
            <span className="eyebrow">Make a day of it</span>
            <h2>Choose your kind<br /><em>of somewhere.</em></h2>
          </div>
          <p>Come for a few hours. Or give the hills a whole evening.</p>
        </div>
        <div className="package-grid">
          {packages.map((item) => (
            <article
              className={`package-card${item.is_featured ? " package-featured" : ""}`}
              key={item.id}
            >
              <div className="package-topline">
                {item.is_featured && <span className="package-badge">A favourite</span>}
              </div>
              <h3>{item.name}</h3>
              <p className="package-summary">{item.summary}</p>
              {item.description && <p className="package-description">{item.description}</p>}
              <div className="package-bottom">
                <span className="package-price">
                  {formatPrice(item.price)}<small> / {getPackagePriceUnit(item)}</small>
                </span>
                <EnquiryButton
                  packageName={item.name}
                  className={item.is_featured ? "round-arrow round-arrow-gold" : "round-arrow"}
                >
                  <ArrowUpRight size={19} />
                  <span className="sr-only">Enquire about {item.name}</span>
                </EnquiryButton>
              </div>
            </article>
          ))}
        </div>
      </section>

      <StoryScene />

      <section className="night-section">
        <div className="night-stars" aria-hidden="true">
          {Array.from({ length: 28 }, (_, index) => (
            <span className={`night-star night-star-${index % 4}`} key={index} />
          ))}
        </div>
        <div className="night-copy">
          <span className="eyebrow eyebrow-gold">02 — When the light changes</span>
          <h2>And then the<br /><em>hills go quiet.</em></h2>
          <p>
            Trade the trail for a homestay, a shared meal, or a few unhurried
            hours beneath the night sky.
          </p>
          <Link className="button button-outline-light" href="/experiences">
            Explore village evenings <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className="night-moon" aria-hidden="true" />
        <div className="night-land">
          <div className="night-hill hill-a" />
          <div className="night-hill hill-b" />
          <div className="night-hill hill-c" />
          <span className="night-land-label">A little farther from the city lights.</span>
        </div>
        <div className="experience-peek">
          {experiences.map((experience, index) => {
            const photo = getExperiencePhoto(experience.slug);
            return (
              <Link
                className={`experience-peek-card${photo ? " has-photo" : ""}`}
                href="/experiences"
                key={experience.id}
              >
                {photo && (
                  <span className="experience-peek-thumb" aria-hidden="true">
                    <MediaImage src={photo.src} alt="" className="experience-peek-thumb-image" />
                  </span>
                )}
                <span className="experience-index">0{index + 1}</span>
                <span>
                  <strong>{experience.name}</strong>
                  <small>{experience.description}</small>
                </span>
                <ArrowUpRight size={17} />
              </Link>
            );
          })}
        </div>
      </section>

      <section className="shop-section content-section" id="shop-preview">
        <div className="section-heading">
          <div>
            <span className="eyebrow">03 — A little taste of here</span>
            <h2>Good things,<br /><em>grown close to home.</em></h2>
          </div>
          <div className="section-aside">
            <p>
              Small-batch village favourites, made with the season and shared
              straight from our cooperative.
            </p>
            <Link className="text-link" href="/shop">
              Visit the village shop <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
        <div className="product-grid">
          {products.map((product, index) => (
            <ProductTile
              key={product.id}
              name={product.name}
              category={product.category}
              description={product.description}
              price={product.price}
              slug={product.slug}
              imageUrl={product.image_url}
              index={index}
            />
          ))}
        </div>
      </section>

      <section className="village-section content-section">
        <HomepageSlideshow
          className="village-image"
          slides={villageSlides}
          label="Village cooperative and hillside photos"
          interval={2000}
        />
        <div className="village-copy">
          <span className="eyebrow">04 — People make a place</span>
          <h2>Our home is<br /><em>part of the journey.</em></h2>
          <p>
            We&apos;re a village cooperative sharing the paths, food, and
            everyday stories that make this corner of the Khasi Hills ours.
            Every visit supports local guides and makers.
          </p>
          <div className="village-note">
            <MoveUpRight size={18} />
            <span>Village guides can help you plan the journey from Shillong.</span>
          </div>
          <Link className="text-link" href="/village">
            Get to know our village <ArrowUpRight size={15} />
          </Link>
        </div>
      </section>

      <section className="closing-cta">
        <div className="closing-ornament" aria-hidden="true">✳</div>
        <span className="eyebrow eyebrow-gold">A slower kind of getaway</span>
        <h2>Some places stay<br />with you.</h2>
        <p>Come see what the hills have been keeping.</p>
        <EnquiryButton packageName="General visit enquiry" className="button button-primary">
          Start planning <ArrowUpRight size={17} />
        </EnquiryButton>
      </section>
    </main>
  );
}
