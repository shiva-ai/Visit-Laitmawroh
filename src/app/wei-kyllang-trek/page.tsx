import type { Metadata } from "next";
import Link from "@/components/site-link";
import { ArrowLeft, ArrowUpRight, Clock3, Footprints, ShieldCheck } from "lucide-react";
import { EnquiryButton } from "@/components/enquiry-button";
import { HomepageSlideshow } from "@/components/homepage-slideshow";
import { MediaImage } from "@/components/media-image";
import { getPackagePriceUnit, getPackages, getTrek } from "@/lib/content";
import { absoluteUrl, COOPERATIVE_NAME, formatPrice } from "@/lib/site";
import { serializeJsonLd } from "@/lib/structured-data";
import { trekPhotoSlides } from "@/lib/trek-media";

export const metadata: Metadata = {
  title: {
    absolute: "Wei Kyllang Trek in Meghalaya | Local Guided Waterfall Trail",
  },
  description:
    "Plan the Wei Kyllang trek in Meghalaya with local guides: a 4.2 km round-trip trail, about 4 hours, and a moderate-to-difficult walk to the waterfall.",
  alternates: { canonical: "/wei-kyllang-trek" },
  openGraph: {
    title: "Wei Kyllang Trek, Meghalaya | Guided Waterfall Trail",
    description:
      "Explore the Wei Kyllang waterfall trek with the Laitmawroh Ramkheng Village Cooperative in Meghalaya.",
    url: absoluteUrl("/wei-kyllang-trek"),
    type: "website",
    images: [
      {
        url: absoluteUrl("/images/wei-kyllang-waterfall-wide.jpeg"),
        width: 1200,
        height: 800,
        alt: "Wei Kyllang waterfall and forest pool in Meghalaya",
      },
    ],
  },
};

export default async function WeiKyllangTrekPage() {
  const [trek, packages] = await Promise.all([getTrek(), getPackages()]);
  const dayTrek = packages.find((item) => item.slug === "day-trek");
  const overnightPackage = packages.find(
    (item) => item.slug === "trek-homestay-stargazing",
  );
  const trekUrl = absoluteUrl("/wei-kyllang-trek");
  const faqs = [
    {
      question: "Where is the Wei Kyllang trek?",
      answer:
        "The Wei Kyllang waterfall trail is in Meghalaya’s Khasi Hills. The Laitmawroh Ramkheng Village Cooperative connects visitors with local guides for a village-led visit.",
    },
    {
      question: "How long is the Wei Kyllang trek?",
      answer: `The walk is about ${trek.distance} round trip and takes around ${trek.duration} on the trail.`,
    },
    {
      question: "How difficult is the Wei Kyllang waterfall trek?",
      answer: `Local guides describe the trail as ${trek.difficulty.toLowerCase()}. Ask the cooperative about current trail conditions and what to bring before you travel.`,
    },
    {
      question: "Can I book a local guide for the trek?",
      answer:
        "Yes. Contact the Laitmawroh Ramkheng Village Cooperative through the visit enquiry form to ask about a local guide and available dates.",
    },
    ...(dayTrek
      ? [
          {
            question: "What is included in the day trek?",
            answer: `${dayTrek.summary}. The current listed price is ${formatPrice(dayTrek.price)} per group. Confirm availability and details with the cooperative when booking.`,
          },
        ]
      : []),
  ];
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TouristTrip",
        "@id": `${trekUrl}#trip`,
        name: "Wei Kyllang waterfall trek",
        description:
          "A village-guided forest walk to Wei Kyllang waterfall and pool in Meghalaya.",
        url: trekUrl,
        image: absoluteUrl("/images/wei-kyllang-waterfall-wide.jpeg"),
        touristType: ["Nature travelers", "Hiking travelers"],
        itinerary: {
          "@type": "ItemList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: `Guided ${trek.distance} round-trip walk`,
            },
            {
              "@type": "ListItem",
              position: 2,
              name: "Visit Wei Kyllang waterfall and forest pool",
            },
          ],
        },
        provider: {
          "@type": "Organization",
          name: COOPERATIVE_NAME,
          url: absoluteUrl("/village"),
        },
      },
      {
        "@type": "FAQPage",
        "@id": `${trekUrl}#faqs`,
        mainEntity: faqs.map(({ question, answer }) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: {
            "@type": "Answer",
            text: answer,
          },
        })),
      },
    ],
  };

  return (
    <main id="main-content" className="interior-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
      />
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
        <span className="eyebrow eyebrow-gold">A local-guided Meghalaya hike</span>
        <h1>Wei Kyllang<br /><em>waterfall trek.</em></h1>
        <p>
          Find practical trail details and plan a village-guided walk to Wei
          Kyllang waterfall with the Laitmawroh Ramkheng Village Cooperative.
        </p>
        <EnquiryButton packageName="Wei Kyllang waterfall trek" className="button button-primary">
          Ask about the trek <ArrowUpRight size={16} />
        </EnquiryButton>
        <span className="interior-photo-note">Khasi Hills · Meghalaya · India</span>
      </section>

      <div className="interior-body trek-seo-content">
        <section className="trek-seo-intro">
          <span className="eyebrow">Plan your Wei Kyllang hike</span>
          <h2>A waterfall walk, guided by the village.</h2>
          <p>
            The Wei Kyllang trek follows a village forest trail to the waterfall
            and pool. Local guides confirm the walk is 4.2 km round trip, takes
            about 4 hours, and feels moderate to difficult. You may also see the
            village name searched with spellings such as Laitamwroh, Laitmawroh,
            or Laitumrah.
          </p>
          <p>
            Contact the cooperative before setting out to arrange a guide and
            check current trail and water conditions. The separate{" "}
            <Link href="/trek">Wei Kyllang trail page</Link> has more photos and
            visitor preparation details.
          </p>
        </section>

        <section className="trek-facts" aria-label="Wei Kyllang trek details">
          <article className="fact-card">
            <Footprints size={18} />
            <span>Round-trip distance</span>
            <strong>4.2 km</strong>
          </article>
          <article className="fact-card">
            <Clock3 size={18} />
            <span>Time on trail</span>
            <strong>About 4 hours</strong>
          </article>
          <article className="fact-card">
            <ShieldCheck size={18} />
            <span>Trail difficulty</span>
            <strong>Moderate to difficult</strong>
          </article>
        </section>

        <section className="trek-seo-gallery">
          <div className="route-heading">
            <div>
              <span className="eyebrow">On the way to Wei Kyllang</span>
              <h2>The trail, in pictures.</h2>
            </div>
          </div>
          <HomepageSlideshow
            className="trek-experience-slideshow"
            slides={trekPhotoSlides}
            label="Photos from the Wei Kyllang trek"
            interval={2000}
          />
        </section>

        <section className="trek-seo-faqs">
          <div className="route-heading">
            <div>
              <span className="eyebrow">Before you set out</span>
              <h2>Wei Kyllang trek FAQs</h2>
            </div>
          </div>
          <div className="trek-seo-faq-list">
            {faqs.map(({ question, answer }) => (
              <details className="trek-seo-faq" key={question}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="trek-seo-booking">
          <div>
            <span className="eyebrow eyebrow-gold">Plan with local guides</span>
            <h2>Ready to explore Wei Kyllang?</h2>
            <p>
              Ask the village cooperative about dates, guide availability, and
              the right trek option for your group.
            </p>
          </div>
          <div className="trek-seo-actions">
            <EnquiryButton packageName="Wei Kyllang waterfall trek" className="button button-primary">
              Plan your visit <ArrowUpRight size={16} />
            </EnquiryButton>
            {overnightPackage && (
              <span>
                Overnight trek option from {formatPrice(overnightPackage.price)} /{" "}
                {getPackagePriceUnit(overnightPackage)}
              </span>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
