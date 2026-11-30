import type { SlideshowSlide } from "@/components/homepage-slideshow";

export const trekPhotoSlides: SlideshowSlide[] = [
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
];

export const trekExperienceSlides: SlideshowSlide[] = [
  ...trekPhotoSlides,
  {
    type: "video",
    src: "/videos/wei-kyllang-trek.mp4",
    poster: "/images/wei-kyllang-waterfall-wide.jpeg",
    alt: "Video from the Wei Kyllang waterfall trek",
    durationMs: 8000,
  },
];
