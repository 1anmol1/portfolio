import React, { useContext, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, Download, FileText, Mail, MapPin } from "lucide-react";
import { PortfolioContext } from "../App";
import AnimatedCounter from "./AnimatedCounter";
import { renderRichText } from "./RichText";
import { getResumeDownloadUrl, getResumeFilename } from "../utils/resume";
import { getCleanImageAlt } from "../utils/imageAlt";

function Hero() {
  const { portfolioData } = useContext(PortfolioContext);
  const heroPhoto = portfolioData.sectionPhotos?.hero;
  const heroImages = useMemo(() => {
    const list = [];
    if (Array.isArray(heroPhoto?.images)) {
      heroPhoto.images.forEach((img, idx) => {
        const url = typeof img === "string" ? img.trim() : String(img?.url || "").trim();
        if (!url) return;
        const rawAlt = typeof img === "object" ? img.title || img.caption || img.alt : "";
        const alt = getCleanImageAlt(rawAlt, `${portfolioData.name || "Hero"} Hero`, idx);
        list.push({ url, alt });
      });
    }
    if (list.length === 0 && heroPhoto?.url) {
      list.push({
        url: heroPhoto.url,
        alt: getCleanImageAlt(heroPhoto.alt, `${portfolioData.name || "Hero"} Hero`, 0),
      });
    }
    return list;
  }, [heroPhoto, portfolioData.name]);

  const hasPhoto = heroPhoto?.visible !== false && heroImages.length > 0;
  const [heroImgIdx, setHeroImgIdx] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);

  useEffect(() => {
    setHeroImgIdx(0);
    // Preload all hero images so slide switches never flash blank/white
    heroImages.forEach((img) => {
      const preloader = new Image();
      preloader.src = img.url;
    });
  }, [heroImages]);

  useEffect(() => {
    if (heroImages.length <= 1 || heroPaused) return undefined;
    const timer = setInterval(() => {
      setHeroImgIdx((prev) => (prev + 1) % heroImages.length);
    }, 2600);
    return () => clearInterval(timer);
  }, [heroImages.length, heroPaused]);

  const activeHeroImage = heroImages[heroImgIdx % Math.max(1, heroImages.length)];
  const allowUnderlines = portfolioData.enableUnderlines !== false;
  const visibleStats = (portfolioData.stats || []).filter((s) => s.visible !== false);

  const badgeItems = useMemo(() => {
    const raw = (portfolioData.availabilityBadge || "").trim();
    if (!raw) return [];
    const parts = raw.split(",").map((s) => s.trim()).filter(Boolean);
    if (parts.length <= 1) return [{ prefix: "", text: raw }];
    // Detect shared "Open to " prefix on the first item so only the role word flips cleanly
    const prefixMatch = parts[0].match(/^(open to\s+)(.+)$/i);
    if (prefixMatch) {
      const prefix = prefixMatch[1];
      const first = prefixMatch[2].trim();
      return [first, ...parts.slice(1)].map((text) => ({ prefix, text }));
    }
    return parts.map((text) => ({ prefix: "", text }));
  }, [portfolioData.availabilityBadge]);

  const longestBadgeText = useMemo(() => {
    return badgeItems.reduce((longest, item) => (item.text.length > longest.length ? item.text : longest), "");
  }, [badgeItems]);

  const [badgeIdx, setBadgeIdx] = useState(0);

  useEffect(() => {
    setBadgeIdx(0);
    if (badgeItems.length <= 1) return undefined;
    const timer = setInterval(() => {
      setBadgeIdx((prev) => (prev + 1) % badgeItems.length);
    }, 2400);
    return () => clearInterval(timer);
  }, [badgeItems]);

  const activeBadge = badgeItems[badgeIdx] || badgeItems[0];

  return (
    <section id="hero" className="hero">
      <div className="hero-orb hero-orb-1" />
      <div className="hero-orb hero-orb-2" />
      <div className="hero-orb hero-orb-3" />

      <div className={`container hero-grid ${hasPhoto ? "has-photo" : "no-photo"}`}>
        <div className="hero-content">
          {activeBadge && (
            <motion.div
              className="hero-eyebrow"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="hero-dot" />
              <span className="hero-eyebrow-track">
                {activeBadge.prefix && <span>{activeBadge.prefix}</span>}
                <span className="hero-flip-window">
                  {/* Invisible spacer locks exact width/height to the longest word so the pill never shakes */}
                  <span className="hero-flip-spacer" aria-hidden="true">
                    {longestBadgeText}
                  </span>
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={`${activeBadge.text}-${badgeIdx}`}
                      className="hero-flip-word"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    >
                      {activeBadge.text}
                    </motion.span>
                  </AnimatePresence>
                </span>
              </span>
            </motion.div>
          )}

          <motion.h1
            className="hero-name"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08 }}
          >
            {portfolioData.name}
          </motion.h1>

          {portfolioData.role && (() => {
            const roleParts = String(portfolioData.role).split("|").map((s) => s.trim()).filter(Boolean);
            return (
              <motion.div
                className="hero-role-line"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.14 }}
              >
                {roleParts.length >= 2 ? (
                  <span className="hero-current-pill hero-role-split">
                    <span className="hero-role-primary">
                      {renderRichText(roleParts[0], { allowUnderlines })}
                    </span>
                    <span className="hero-role-sep" aria-hidden="true"> | </span>
                    <span className="hero-role-secondary">
                      {renderRichText(roleParts.slice(1).join(" | "), { allowUnderlines })}
                    </span>
                  </span>
                ) : (
                  <span className="hero-current-pill">
                    {renderRichText(portfolioData.role, { allowUnderlines })}
                  </span>
                )}
              </motion.div>
            );
          })()}

          {portfolioData.tagline && (
            <motion.p
              className="hero-tagline"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              {renderRichText(portfolioData.tagline, { allowUnderlines })}
            </motion.p>
          )}

          <motion.p
            className="hero-sub"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.26 }}
          >
            {renderRichText(portfolioData.summary, { allowUnderlines })}
          </motion.p>

          <motion.div
            className="hero-actions"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.32 }}
          >
            <a
              href="#projects"
              className="btn btn-primary"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              Explore Projects <ArrowDown size={15} />
            </a>
            {portfolioData.contact?.resume && (
              <>
                <Link to="/downloads" className="btn btn-ghost">
                  <FileText size={15} /> View Resume
                </Link>
                <a
                  href={getResumeDownloadUrl(portfolioData.contact.resume)}
                  download={getResumeFilename(portfolioData.contact.resume)}
                  className="btn btn-ghost"
                >
                  <Download size={15} /> Download Resume
                </a>
              </>
            )}
            <a
              href="#contact"
              className="btn btn-ghost"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              <Mail size={15} /> Contact Me
            </a>
          </motion.div>

          {portfolioData.location && (
            <motion.div
              className="hero-location-row"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.42 }}
            >
              <MapPin size={13} />
              <span>{portfolioData.location}</span>
            </motion.div>
          )}
        </div>

        {hasPhoto && activeHeroImage && (
          <motion.div
            className="hero-visual"
            initial={{ opacity: 0, scale: 0.96, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            onMouseEnter={() => setHeroPaused(true)}
            onMouseLeave={() => setHeroPaused(false)}
          >
            <div className="hero-photo-card">
              <AnimatePresence initial={false}>
                <motion.img
                  key={`${heroImgIdx}-${activeHeroImage.url}`}
                  src={activeHeroImage.url}
                  alt={activeHeroImage.alt || portfolioData.name}
                  className="hero-photo-img"
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  initial={{ opacity: 0, scale: 0.99 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                />
              </AnimatePresence>
            </div>
          </motion.div>
        )}

        {visibleStats.length > 0 && (
          <motion.div
            className="hero-mini-stats"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.45 }}
          >
            {visibleStats.map((s) => (
              <div className="hero-mini-stat" key={s.id}>
                <span className="hero-mini-stat-value">
                  <AnimatedCounter value={s.value} duration={1750} delay={150} />
                </span>
                <span className="hero-mini-stat-label">{s.label}</span>
              </div>
            ))}
          </motion.div>
        )}
      </div>
    </section>
  );
}

export default Hero;
