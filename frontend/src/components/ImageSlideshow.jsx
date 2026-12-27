import React, { useState, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, X, Images } from "lucide-react";
import { getCleanImageAlt, isNoisyImageLabel } from "../utils/imageAlt";

export function ImageSlideshow({
  images = [],
  title = "",
  accentColor = "#2563eb",
  aspectRatio = "16/10",
  autoPlay = false,
  interval = 4200,
  showThumbnails = false,
  allowLightbox = true,
  compact = false,
  showCounter = true,
  fallbackSubtitle = "",
  fallbackIcon = null,
}) {
  const validImages = (Array.isArray(images) ? images : [])
    .filter((img) => (typeof img === "string" ? Boolean(img.trim()) : Boolean(img?.url?.trim())))
    .map((img) => {
      if (typeof img === "string") {
        return { url: img, title: "", description: "", caption: "" };
      }
      const imgTitle = img.title || img.caption || "";
      const imgDesc = img.description || "";
      return { url: img.url, title: imgTitle, description: imgDesc, caption: imgTitle };
    });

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
    document.body.classList.add("lightbox-open");
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      document.body.classList.remove("lightbox-open");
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
        <div className="slideshow-placeholder-orb" style={{ background: `${accentColor}26` }} />
        <div className="slideshow-placeholder-content">
          {fallbackIcon && (
            <div className="slideshow-placeholder-icon" style={{ color: accentColor }}>
              {fallbackIcon}
            </div>
          )}
          <div className="slideshow-placeholder-title" style={{ color: accentColor }}>
            {title}
          </div>
          {fallbackSubtitle && <div className="slideshow-placeholder-sub">{fallbackSubtitle}</div>}
        </div>
      </div>
    );
  }

  const current = validImages[safeIndex];
  const hasMetaText = !compact && Boolean(current.title || current.description);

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
            alt={getCleanImageAlt(current.title, title || "Gallery", safeIndex)}
            className="slideshow-img"
            initial={{ opacity: 0.2, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.2, scale: 0.99 }}
            transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            loading="lazy"
          />
        </AnimatePresence>

        <div className="slideshow-gradient" />

        {showCounter && count > 1 && (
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
      </div>

      {/* Editorial title + description below the slideshow image on detail pages */}
      {hasMetaText && (
        <div className="slideshow-meta-strip">
          {current.title && <h4 className="slideshow-meta-title">{current.title}</h4>}
          {current.description && <p className="slideshow-meta-desc">{current.description}</p>}
        </div>
      )}

      {showThumbnails && count > 1 && (
        <div className="slideshow-thumbs">
          {validImages.map((img, i) => (
            <button
              type="button"
              key={`${img.url}-${i}`}
              className={`slideshow-thumb ${i === safeIndex ? "active" : ""}`}
              style={i === safeIndex ? { borderColor: accentColor } : undefined}
              onClick={() => setIndex(i)}
              title={img.title || `Photo ${i + 1}`}
            >
              <img src={img.url} alt={getCleanImageAlt(img.title, title || "Gallery", i)} />
            </button>
          ))}
        </div>
      )}

      {typeof document !== "undefined" &&
        createPortal(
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
                    alt={getCleanImageAlt(current.title, title || "Gallery", safeIndex)}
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

                  <div className="lightbox-meta" style={{ flexDirection: "column", alignItems: "center", textAlign: "center", gap: 4 }}>
                    <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                      <strong>
                        {isNoisyImageLabel(current.title)
                          ? title || `Image ${safeIndex + 1}`
                          : current.title}
                      </strong>
                      {count > 1 && (
                        <span className="lightbox-count">
                          {safeIndex + 1} / {count}
                        </span>
                      )}
                    </div>
                    {current.description && (
                      <span style={{ fontSize: "0.84rem", color: "rgba(255,255,255,0.78)", maxWidth: 640 }}>
                        {current.description}
                      </span>
                    )}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}

export default ImageSlideshow;
