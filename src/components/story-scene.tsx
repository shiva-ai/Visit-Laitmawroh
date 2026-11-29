"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function StoryScene() {
  const sceneRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (!sceneRef.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lowPower = window.matchMedia("(max-width: 700px)").matches;
    if (reducedMotion) return;

    const context = gsap.context(() => {
      const scene = sceneRef.current;
      if (!scene) return;
      const nightLayer = scene.querySelector<HTMLElement>(".story-night-layer");
      const sun = scene.querySelector<HTMLElement>(".story-sun");
      const moon = scene.querySelector<HTMLElement>(".story-moon");
      const message = scene.querySelector<HTMLElement>(".story-scene-message");
      const stars = scene.querySelectorAll<HTMLElement>(".story-scene-star");
      if (!nightLayer || !sun || !moon || !message) return;

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: scene,
          start: "top top",
          end: lowPower ? "+=380" : "+=620",
          scrub: lowPower ? 0.6 : 1,
          pin: !lowPower,
          anticipatePin: 1,
        },
      });

      timeline
        .to(sun, { x: 120, y: 145, scale: 0.72, opacity: 0.25, ease: "none" }, 0)
        .to(message, { opacity: 0, y: -16, ease: "none" }, 0.23)
        .to(nightLayer, { opacity: 1, ease: "none" }, 0.45)
        .to(moon, { opacity: 1, y: 0, ease: "none" }, 0.47)
        .to(stars, { opacity: 1, stagger: 0.012, ease: "none" }, 0.46)
        .fromTo(
          scene.querySelector(".story-night-message"),
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, ease: "none" },
          0.58,
        );
    }, sceneRef);

    return () => context.revert();
  }, []);

  return (
    <section className="story-scene" ref={sceneRef} aria-label="Day turns to night in the hills">
      <div className="story-sky">
        <div className="story-night-layer" aria-hidden="true" />
        <div className="story-scene-stars" aria-hidden="true">
          {Array.from({ length: 20 }, (_, index) => (
            <span className="story-scene-star" key={index} />
          ))}
        </div>
        <div className="story-sun" aria-hidden="true" />
        <div className="story-moon" aria-hidden="true" />
        <div className="story-horizon" aria-hidden="true">
          <span />
          <span />
        </div>
        <div className="story-scene-message story-day-message">
          <span className="eyebrow">From the water’s edge</span>
          <p>Let the afternoon<br />take its time.</p>
        </div>
        <div className="story-scene-message story-night-message">
          <span className="eyebrow eyebrow-gold">When the hills go quiet</span>
          <p>Look up.<br />You’re right where<br />you should be.</p>
        </div>
        <span className="story-scene-caption">The day gives way to night · Wei Kyllang</span>
      </div>
    </section>
  );
}
