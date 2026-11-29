"use client";

import { motion } from "framer-motion";

export function TrailRoute({
  checkpoints,
}: {
  checkpoints: { name: string; detail: string }[];
}) {
  return (
    <section className="route-card">
      <div className="route-heading">
        <div>
          <span className="eyebrow">Take the long way down</span>
          <h2>The trail, one pause at a time.</h2>
        </div>
        <span className="route-count">{checkpoints.length} checkpoints</span>
      </div>
      <div className="route-content">
        <svg
          className="route-drawing"
          viewBox="0 0 52 360"
          role="img"
          aria-label="Illustrated trail connecting the route checkpoints"
        >
          <path
            d="M26 16 C 44 72, 8 100, 26 145 S 44 220, 25 260 S 12 316, 26 344"
            fill="none"
            stroke="#d7d9d0"
            strokeWidth="3"
            strokeDasharray="5 6"
          />
          <motion.path
            d="M26 16 C 44 72, 8 100, 26 145 S 44 220, 25 260 S 12 316, 26 344"
            fill="none"
            stroke="#1fb5b0"
            strokeWidth="4"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
          />
          {checkpoints.map((checkpoint, index) => (
            <motion.circle
              key={checkpoint.name}
              cx="26"
              cy={16 + (328 / Math.max(checkpoints.length - 1, 1)) * index}
              r={index === checkpoints.length - 1 ? 8 : 6}
              fill={index === checkpoints.length - 1 ? "#f2b632" : "#1f4d3a"}
              stroke="#fdf9f0"
              strokeWidth="2"
              initial={{ scale: 0.6, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                type: "spring",
                stiffness: 280,
                damping: 17,
                delay: index * 0.14,
              }}
            />
          ))}
        </svg>
        <ol className="route-list">
          {checkpoints.map((checkpoint, index) => (
            <li key={checkpoint.name}>
              <span className="route-number">0{index + 1}</span>
              <div>
                <h3>{checkpoint.name}</h3>
                <p>{checkpoint.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
