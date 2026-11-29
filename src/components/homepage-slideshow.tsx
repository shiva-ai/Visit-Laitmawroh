"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

export type SlideshowSlide =
  | {
      type: "image";
      src: string;
      alt: string;
      caption: string;
      objectPosition?: string;
      durationMs?: number;
      mobileOnly?: boolean;
    }
  | {
      type: "video";
      src: string;
      poster: string;
      alt: string;
      objectPosition?: string;
      durationMs?: number;
    };

export function HomepageSlideshow({
  slides,
  className,
  label,
  interval = 7000,
}: {
  slides: SlideshowSlide[];
  className: string;
  label: string;
  interval?: number;
}) {
  const slideshowRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [isReducedMotion, setIsReducedMotion] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const visibleSlides = slides.filter(
    (slide) => !("mobileOnly" in slide && slide.mobileOnly) || isMobile,
  );
  const activeSlideIndex = Math.min(activeIndex, Math.max(visibleSlides.length - 1, 0));
  const shouldRotate = visibleSlides.length > 1 && isVisible && !isReducedMotion && !isPaused;
  const activeDuration = visibleSlides[activeSlideIndex]?.durationMs ?? interval;

  useEffect(() => {
    const mobilePreference = window.matchMedia("(max-width: 800px)");
    const updateMobileLayout = () => setIsMobile(mobilePreference.matches);
    updateMobileLayout();
    mobilePreference.addEventListener("change", updateMobileLayout);
    return () => mobilePreference.removeEventListener("change", updateMobileLayout);
  }, []);

  useEffect(() => {
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = () => setIsReducedMotion(motionPreference.matches);
    updateMotionPreference();
    motionPreference.addEventListener("change", updateMotionPreference);
    return () => motionPreference.removeEventListener("change", updateMotionPreference);
  }, []);

  useEffect(() => {
    const element = slideshowRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { rootMargin: "0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!shouldRotate) return;
    const timer = window.setTimeout(() => {
      setActiveIndex(
        (index) => (Math.min(index, visibleSlides.length - 1) + 1) % visibleSlides.length,
      );
    }, activeDuration);
    return () => window.clearTimeout(timer);
  }, [activeDuration, activeIndex, shouldRotate, visibleSlides.length]);

  function showSlide(index: number) {
    setActiveIndex((index + visibleSlides.length) % visibleSlides.length);
  }

  return (
    <div
      className={`homepage-slideshow ${className}`}
      ref={slideshowRef}
      role="region"
      aria-label={label}
    >
      {visibleSlides.map((slide, index) => {
        const isActive = index === activeSlideIndex;
        const showVideo =
          isActive && slide.type === "video" && shouldRotate;

        return (
          <div
            className={`homepage-slideshow-slide${isActive ? " is-active" : ""}`}
            key={slide.src}
            aria-hidden={!isActive}
          >
            {showVideo && slide.type === "video" ? (
              <video
                className="homepage-slideshow-media"
                autoPlay
                muted
                loop
                playsInline
                preload="none"
                poster={slide.poster}
                style={{ objectPosition: slide.objectPosition ?? "center" }}
                aria-label={slide.alt}
              >
                <source src={slide.src} type="video/mp4" />
              </video>
            ) : (
              <Image
                className="homepage-slideshow-media"
                src={slide.type === "video" ? slide.poster : slide.src}
                alt={isActive ? slide.alt : ""}
                fill
                sizes="(max-width: 700px) 100vw, 75vw"
                loading="lazy"
                style={{ objectPosition: slide.objectPosition ?? "center" }}
              />
            )}
            {slide.type === "image" && (
              <span className="homepage-slideshow-caption">{slide.caption}</span>
            )}
          </div>
        );
      })}
      {visibleSlides.length > 1 && (
        <div className="homepage-slideshow-controls" aria-label={`${label} controls`}>
          <button type="button" onClick={() => showSlide(activeSlideIndex - 1)} aria-label="Previous slide">
            <ChevronLeft size={16} aria-hidden="true" />
          </button>
          {!isReducedMotion && (
            <button
              type="button"
              onClick={() => setIsPaused((paused) => !paused)}
              aria-label={isPaused ? "Resume slideshow" : "Pause slideshow"}
              aria-pressed={isPaused}
            >
              {isPaused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
            </button>
          )}
          <span className="homepage-slideshow-count" aria-hidden="true">
            {String(activeSlideIndex + 1).padStart(2, "0")} / {String(visibleSlides.length).padStart(2, "0")}
          </span>
          <button type="button" onClick={() => showSlide(activeSlideIndex + 1)} aria-label="Next slide">
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
