import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, CirclePlay, Moon, Utensils, Users } from "lucide-react";
import { MediaImage } from "@/components/media-image";
import { getExperiencePhoto, getExperiences } from "@/lib/content";

export const metadata: Metadata = {
  title: "Village evenings & experiences",
  description:
    "Stay in a village homestay, enjoy stargazing, and experience Khasi Hills life near Shillong.",
  alternates: { canonical: "/experiences" },
};

const icons = [Moon, Users, Utensils];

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
      </section>
    </main>
  );
}
