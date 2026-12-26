import React from "react";
import { motion } from "framer-motion";

export default function SectionPhoto({ photo, fallbackAlt = "Section photo", variant = "banner" }) {
  if (!photo || !photo.visible || !photo.url) return null;
  const title = photo.title || photo.caption || "";
  const description = photo.description || "";

  return (
    <motion.figure
      className={`section-photo-frame variant-${photo.style || variant}`}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
    >
      <img src={photo.url} alt={photo.alt || title || fallbackAlt} loading="lazy" />
      {(title || description) && (
        <figcaption style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {title && <strong style={{ color: "var(--text-1)", fontSize: "0.88rem" }}>{title}</strong>}
          {description && <span>{description}</span>}
        </figcaption>
      )}
    </motion.figure>
  );
}
