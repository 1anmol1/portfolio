import React from "react";
import { motion } from "framer-motion";

export default function SectionPhoto({ photo, fallbackAlt = "Section photo", variant = "banner" }) {
  if (!photo || !photo.visible || !photo.url) return null;

  return (
    <motion.figure
      className={`section-photo-frame variant-${photo.style || variant}`}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
    >
      <img src={photo.url} alt={photo.alt || fallbackAlt} loading="lazy" />
      {photo.caption && <figcaption>{photo.caption}</figcaption>}
    </motion.figure>
  );
}
