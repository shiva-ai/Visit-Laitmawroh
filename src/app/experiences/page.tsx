import type { Metadata } from "next";
import Link from "@/components/site-link";
import {
  ArrowLeft,
  ArrowUpRight,
  CirclePlay,
  Moon,
  Phone,
  Utensils,
  Users,
} from "lucide-react";
import { HomepageSlideshow, type SlideshowSlide } from "@/components/homepage-slideshow";
import { MediaImage } from "@/components/media-image";
import { EnquiryButton } from "@/components/enquiry-button";
import { getExperiencePhoto, getExperiences } from "@/lib/content";

export const metadata: Metadata = {
  title: "Village evenings & experiences",
  description:
    "Stay in a village homestay, enjoy stargazing, and experience Khasi Hills life near Shillong.",
  alternates: { canonical: "/experiences" },
};

const icons = [Moon, Users, Utensils];

const recommendedStays: {
  name: string;
  description: string;
  galleryLabel: string;
  rate: string;
  contact: "property" | "cooperative";
  actionLabel: string;
  slides: SlideshowSlide[];
}[] = [
  {
    name: "S.G. Homestay",
    description:
      "A guest room at S.G. Homestay & Restaurant. Contact the property directly to check availability and booking details.",
    galleryLabel: "S.G. Homestay photos",
    rate: "₹1,200 / night",
    contact: "property",
    actionLabel: "Call +91 76418 33700",
    slides: [
      {
        type: "image",
        src: "/images/stays/sg-homestay-bedroom.png",
        alt: "Guest bedroom at S.G. Homestay.",
        caption: "Bedroom",
      },
      {
        type: "image",
        src: "/images/stays/sg-homestay-exterior.png",
        alt: "S.G. Homestay and Restaurant sign above the property entrance.",
        caption: "Homestay sign",
      },
    ],
  },
  {
    name: "Pine Paradise Resort",
    description:
      "Cottage-style accommodation and a restaurant in a green hillside setting. Ask the cooperative about rates and availability.",
    galleryLabel: "Pine Paradise Resort photos",
    rate: "Ask about rates & availability",
    contact: "cooperative",
    actionLabel: "Enquire on WhatsApp",
    slides: [
      {
        type: "image",
        src: "/images/stays/pine-paradise-dining.png",
        alt: "Dining table inside Pine Paradise Resort's restaurant.",
        caption: "Dining",
      },
      {
        type: "image",
        src: "/images/stays/pine-paradise-restaurant.png",
        alt: "The restaurant interior at Pine Paradise Resort.",
        caption: "Restaurant",
      },
      {
        type: "image",
        src: "/images/stays/pine-paradise-cottage.png",
        alt: "Raised cottage with a white fence at Pine Paradise Resort.",
        caption: "Cottage",
      },
      {
        type: "image",
        src: "/images/stays/pine-paradise-a-frame.png",
        alt: "A-frame cottage among trees at Pine Paradise Resort.",
        caption: "A-frame cottage",
      },
    ],
  },
];

function getEmbedUrl(url: string | null, type: string | null) {
  if (!url || !type) return null;
  try {
    const parsed = new URL(url);
    if (type === "youtube" && ["youtube.com", "www.youtube.com"].includes(parsed.hostname)) {
      const videoId = parsed.searchParams.get("v");
      return videoId ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}` : null;
    }
    if (type === "youtube" && parsed.hostname === "youtu.be") {
      const videoId = parsed.pathname.slice(1);
      return videoId ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}` : null;
    }
    if (type === "vimeo" && ["vimeo.com", "www.vimeo.com"].includes(parsed.hostname)) {
      const videoId = parsed.pathname.split("/").filter(Boolean)[0];
      return videoId && /^\d+$/.test(videoId) ? `https://player.vimeo.com/video/${videoId}` : null;
    }
  } catch {
    return null;
  }
  return null;
}

export default async function ExperiencesPage() {
  const experiences = await getExperiences();
  return (
    <main id="main-content" className="interior-page">
      <section className="simple-page-hero experience-page-hero">
        <Link className="back-link" href="/">
          <ArrowLeft size={15} /> Back to the hills
        </Link>
        <span className="eyebrow eyebrow-gold">When the afternoon lingers</span>
        <h1>Stay for<br /><em>the in-between.</em></h1>
        <p>
          The best parts don&apos;t always need a plan: a village supper, a sky
          without streetlights, and time to listen.
        </p>
      </section>
      <section className="experiences-page-body">
        <div className="page-intro-row">
          <div>
            <span className="eyebrow">Good things take time</span>
            <h2>Small moments.<br /><em>Big sky.</em></h2>
          </div>
          <p>
            These are the simple experiences our cooperative can host. Details
            are arranged with local families after you get in touch.
          </p>
        </div>
        <div className="experience-card-grid">
          {experiences.map((experience, index) => {
            const Icon = icons[index % icons.length];
            const embedUrl = getEmbedUrl(experience.media_url, experience.media_type);
            const photo = getExperiencePhoto(experience.slug);
            return (
              <article className={`experience-card experience-card-${index % 3}`} key={experience.id}>
                <div className="experience-card-media">
                  {experience.media_type === "video" && experience.media_url ? (
                    <video controls playsInline preload="none" aria-label={`${experience.name} video`}>
                      <source src={experience.media_url} />
                      Your browser does not support video playback.
                    </video>
                  ) : embedUrl ? (
                    <iframe
                      src={embedUrl}
                      title={`${experience.name} video`}
                      loading="lazy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                    />
                  ) : experience.media_type === "image" && experience.media_url ? (
                    <MediaImage
                      src={experience.media_url}
                      alt={experience.name}
                      className="experience-card-photo"
                    />
                  ) : photo ? (
                    <MediaImage src={photo.src} alt={photo.alt} className="experience-card-photo" />
                  ) : (
                    <div className="experience-placeholder">
                      <Icon size={34} strokeWidth={1.4} />
                      <span>Owner-uploaded story coming soon</span>
                      <CirclePlay size={24} className="placeholder-play" />
                    </div>
                  )}
                  <span className="experience-card-count">0{index + 1}</span>
                </div>
                <div className="experience-card-copy">
                  <div>
                    <span className="eyebrow">A village story</span>
                    <h2>{experience.name}</h2>
                  </div>
                  <p>{experience.description}</p>
                  <Link className="text-link" href="/trek">
                    Ask us about it <ArrowUpRight size={15} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
        {experiences.length === 0 && (
          <p className="empty-note">Our village team is adding new experiences. Check back soon.</p>
        )}
        <section className="recommended-stays" aria-labelledby="recommended-stays-title">
          <div className="page-intro-row stay-section-intro">
            <div>
              <span className="eyebrow">Stay a little longer</span>
              <h2 id="recommended-stays-title">Recommended<br /><em>stays.</em></h2>
            </div>
            <p>
              Browse local accommodation and contact the right person to ask
              about your dates.
            </p>
          </div>
          <div className="recommended-stay-grid">
            {recommendedStays.map((stay) => {
              const isCooperativeEnquiry = stay.contact === "cooperative";
              return (
                <article className="recommended-stay-card" key={stay.name}>
                  <HomepageSlideshow
                    className="stay-gallery"
                    slides={stay.slides}
                    label={stay.galleryLabel}
                    interval={2000}
                  />
                  <div className="recommended-stay-copy">
                    <div className="recommended-stay-heading">
                      <h3>{stay.name}</h3>
                      <p className="recommended-stay-rate">{stay.rate}</p>
                    </div>
                    <p className="recommended-stay-description">{stay.description}</p>
                    {isCooperativeEnquiry ? (
                      <EnquiryButton
                        packageName={stay.name}
                        className="button button-dark"
                      >
                        {stay.actionLabel}
                        <ArrowUpRight size={15} aria-hidden="true" />
                      </EnquiryButton>
                    ) : (
                      <a className="button button-dark" href="tel:+917641833700">
                        <Phone size={15} aria-hidden="true" />
                        {stay.actionLabel}
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </section>
    </main>
  );
}
