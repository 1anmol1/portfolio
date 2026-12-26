import React, { useState, useEffect, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, X, Images } from "lucide-react";

export function ImageSlideshow({
  images = [],
  title = "",
  accentColor = "#2563eb",
  aspectRatio = "16/10",
  autoPlay = true,
  interval = 4200,
  showThumbnails = false,
  allowLightbox = true,
  compact = false,
  fallbackSubtitle = "",
  fallbackIcon = null,
}) {
  const validImages = (Array.isArray(images) ? images : []).filter((img) =>
    typeof img === "string" ? Boolean(img.trim()) : Boolean(img?.url?.trim())
  ).map((img) => (typeof img === "string" ? { url: img, caption: "" } : img));

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const count = validImages.length;

  const safeIndex = count > 0 ? index % count : 0;

  const next = useCallback(
    (e) => {
      if (e) e.stopPropagation();
      if (count <= 1) return;
      setIndex((prev) => (prev + 1) % count);
    },
    [count]
  );

  const prev = useCallback(
    (e) => {
      if (e) e.stopPropagation();
      if (count <= 1) return;
      setIndex((prev) => (prev - 1 + count) % count);
    },
    [count]
  );

  useEffect(() => {
    setIndex(0);
  }, [count]);

  useEffect(() => {
    if (!autoPlay || count <= 1 || paused || lightboxOpen) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % count);
    }, interval);
    return () => clearInterval(timer);
  }, [autoPlay, count, paused, interval, lightboxOpen]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [lightboxOpen, next, prev]);

  if (count === 0) {
    return (
      <div
        className={`slideshow-placeholder ${compact ? "is-compact" : ""}`}
        style={{
          aspectRatio,
          background: `linear-gradient(135deg, ${accentColor}16 0%, ${accentColor}07 60%, var(--bg-2) 100%)`,
        }}
      >
        <div
          className="slideshow-placeholder-orb"
          style={{ background: `${accentColor}26` }}
        />
        <div className="slideshow-placeholder-content">
          {fallbackIcon && (
            <div
              className="slideshow-placeholder-icon"
              style={{ color: accentColor, borderColor: `${accentColor}30`, background: `${accentColor}12` }}
            >
              {fallbackIcon}
            </div>
          )}
          <div className="slideshow-placeholder-title" style={{ color: accentColor }}>
            {title}
          </div>
          {fallbackSubtitle && (
            <div className="slideshow-placeholder-sub">{fallbackSubtitle}</div>
          )}
        </div>
      </div>
    );
  }

  const current = validImages[safeIndex];

  return (
    <>
      <div
        className={`slideshow ${compact ? "is-compact" : ""}`}
        style={{ aspectRatio }}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <AnimatePresence mode="wait">
          <motion.img
            key={`${current.url}-${safeIndex}`}
            src={current.url}
            alt={current.caption || title || "Slide"}
            className="slideshow-img"
            initial={{ opacity: 0.2, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.2, scale: 0.99 }}
            transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            loading="lazy"
          />
        </AnimatePresence>

        <div className="slideshow-gradient" />

        {count > 1 && (
          <div className="slideshow-counter">
            <Images size={12} />
            {safeIndex + 1} / {count}
          </div>
        )}

        {allowLightbox && (
          <button
            type="button"
            className="slideshow-expand-btn"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxOpen(true);
            }}
            aria-label="Expand image"
            title="View full image"
          >
            <Expand size={14} />
          </button>
        )}

        {count > 1 && (
          <>
            <button
              type="button"
              className="slideshow-arrow slideshow-arrow-left"
              onClick={prev}
              aria-label="Previous image"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              className="slideshow-arrow slideshow-arrow-right"
              onClick={next}
              aria-label="Next image"
            >
              <ChevronRight size={18} />
            </button>
            <div className="slideshow-dots" onClick={(e) => e.stopPropagation()}>
              {validImages.map((_, i) => (
                <button
                  type="button"
                  key={i}
                  className={`slideshow-dot ${i === safeIndex ? "active" : ""}`}
                  style={i === safeIndex ? { background: "#ffffff" } : undefined}
                  onClick={(e) => {
                    e.stopPropagation();
                    setIndex(i);
                  }}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>
          </>
        )}

        {current.caption && !compact && (
          <div className="slideshow-caption">{current.caption}</div>
        )}
      </div>

      {showThumbnails && count > 1 && (
        <div className="slideshow-thumbs">
          {validImages.map((img, i) => (
            <button
              type="button"
              key={`${img.url}-${i}`}
              className={`slideshow-thumb ${i === safeIndex ? "active" : ""}`}
              style={i === safeIndex ? { borderColor: accentColor } : undefined}
              onClick={() => setIndex(i)}
            >
              <img src={img.url} alt={img.caption || `Thumbnail ${i + 1}`} />
            </button>
          ))}
        </div>
      )}

      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            className="lightbox-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxOpen(false)}
          >
            <motion.div
              className="lightbox-content"
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="lightbox-close"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close lightbox"
              >
                <X size={20} />
              </button>

              <img
                src={current.url}
                alt={current.caption || title}
                className="lightbox-img"
              />

              {count > 1 && (
                <>
                  <button
                    type="button"
                    className="lightbox-nav lightbox-prev"
                    onClick={prev}
                    aria-label="Previous image"
                  >
                    <ChevronLeft size={24} />
                  </button>
                  <button
                    type="button"
                    className="lightbox-nav lightbox-next"
                    onClick={next}
                    aria-label="Next image"
                  >
                    <ChevronRight size={24} />
                  </button>
                </>
              )}

              <div className="lightbox-meta">
                <span>{current.caption || title}</span>
                {count > 1 && (
                  <span className="lightbox-count">
                    {safeIndex + 1} / {count}
                  </span>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default ImageSlideshow;
