import React, { useContext, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, MapPin } from "lucide-react";
import { PortfolioContext } from "../App";
import { saveHomeScroll } from "../utils/visited";
import { SectionTitle, collectSkillTerms, formatScore, renderRichText } from "./RichText";
import SectionPhoto from "./SectionPhoto";
import { getCleanImageAlt } from "../utils/imageAlt";

function collectAboutSlides(portfolioData) {
  const seen = new Set();
  const slides = [];
  const push = (img, fallbackSection = "About", idx = 0) => {
    const url = typeof img === "string" ? img.trim() : String(img?.url || "").trim();
    if (!url || seen.has(url)) return;
    seen.add(url);
    const rawAlt = typeof img === "object" ? img.title || img.caption || img.alt : "";
    const alt = getCleanImageAlt(rawAlt, fallbackSection, idx);
    slides.push({ url, alt });
  };

  const aboutMeta = portfolioData.sectionPhotos?.about || {};
  if (aboutMeta.visible === false) {
    return [];
  }

  if (Array.isArray(aboutMeta.images) && aboutMeta.images.length > 0) {
    aboutMeta.images.forEach((img, i) => push(img, "About", i));
  } else if (aboutMeta.url) {
    push(aboutMeta, "About", 0);
  }

  if (aboutMeta.includePortfolioPhotos === true) {
    (portfolioData.achievements || [])
      .filter((a) => a.visible !== false)
      .forEach((a) => (a.images || []).forEach((img, i) => push(img, a.title || "Achievement", i)));
    (portfolioData.projects || [])
      .filter((p) => p.visible !== false)
      .forEach((p) => {
        (p.images || []).forEach((img, i) => push(img, p.name || "Project", i));
        if (p.image) push(p.image, p.name || "Project", 0);
      });
    (portfolioData.experience || [])
      .filter((e) => e.visible !== false)
      .forEach((e) => (e.images || []).forEach((img, i) => push(img, e.company || "Experience", i)));
    (portfolioData.education || [])
      .filter((e) => e.visible !== false)
      .forEach((e) => (e.images || []).forEach((img, i) => push(img, e.school || "Education", i)));
    (portfolioData.customSections || [])
      .filter((s) => s.visible !== false)
      .forEach((s) =>
        (s.items || [])
          .filter((it) => it.visible !== false)
          .forEach((it) => (it.images || []).forEach((img, i) => push(img, it.title || s.label || "Gallery", i)))
      );
  }

  return slides;
}

export function AboutSection({ meta }) {
  const { portfolioData } = useContext(PortfolioContext);
  const showTitleUnderline = portfolioData.enableTitleUnderlines !== false;
  const allowUnderlines = portfolioData.enableUnderlines !== false;
  const slides = useMemo(() => collectAboutSlides(portfolioData), [portfolioData]);
  const repeatCount = slides.length > 0 ? Math.max(1, Math.ceil(6 / slides.length)) : 1;
  const reelHalf = useMemo(
    () => Array.from({ length: repeatCount }).flatMap(() => slides),
    [slides, repeatCount]
  );
  const marqueeDuration = Math.max(20, reelHalf.length * 4.2);

  return (
    <section id="about" className="section about-section">
      <div className="container">
        <div className="about-hero-row no-photo">
          <div className="about-copy">
            <SectionTitle
              text={meta?.headline || portfolioData.name}
              showUnderline={showTitleUnderline}
            />
            <motion.p
              className="section-body about-text"
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ delay: 0.08 }}
            >
              {renderRichText(portfolioData.about, { allowUnderlines })}
            </motion.p>
          </div>
        </div>
      </div>

      {reelHalf.length > 0 && (
        <div className="about-marquee-bleed" aria-label="Portfolio gallery reel">
          <div
            className="about-marquee-track"
            style={{ animationDuration: `${marqueeDuration}s` }}
          >
            {reelHalf.map((slide, idx) => (
              <div className="about-marquee-item" key={`a-${idx}-${slide.url.slice(-16)}`}>
                <img src={slide.url} alt={slide.alt} loading="lazy" decoding="async" />
              </div>
            ))}
            {reelHalf.map((slide, idx) => (
              <div
                className="about-marquee-item"
                key={`b-${idx}-${slide.url.slice(-16)}`}
                aria-hidden="true"
              >
                <img src={slide.url} alt="" loading="lazy" decoding="async" />
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export function EducationSection({ meta }) {
  const { portfolioData } = useContext(PortfolioContext);
  const navigate = useNavigate();
  const showTitleUnderline = portfolioData.enableTitleUnderlines !== false;
  const allowUnderlines = portfolioData.enableUnderlines !== false;
  const items = (portfolioData.education || []).filter((e) => e.visible !== false);
  if (items.length === 0) return null;

  return (
    <section id="education" className="section section-alt">
      <div className="container">
        <div className="section-head-row">
          <div>
            <SectionTitle
              text={meta?.headline || "Education"}
              showUnderline={showTitleUnderline}
            />
            {meta?.description && <p className="section-body">{meta.description}</p>}
          </div>
        </div>

        <SectionPhoto photo={portfolioData.sectionPhotos?.education} fallbackAlt="Education" variant="banner" />

        <div className="interactive-cards-grid">
          {items.map((edu, i) => {
            const cover = edu.images?.[0]?.url;
            const cleanScore = formatScore(edu.score);
            return (
              <motion.button
                type="button"
                className="entity-card"
                data-card-key={`education:${edu.id}`}
                key={edu.id || i}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.42, delay: i * 0.05 }}
                onClick={() => {
                  saveHomeScroll();
                  navigate(`/education/${edu.id}`);
                }}
                aria-label={`Open ${edu.school}`}
              >
                {cover && (
                  <div className="entity-card-cover">
                    <img src={cover} alt={edu.school} loading="lazy" />
                  </div>
                )}

                <div className="entity-card-inner">
                  <div className="card-head-aligned">
                    <div className="card-head-left">
                      <h3 className="entity-title">{edu.school}</h3>
                      <p className="entity-subtitle">{edu.degree}</p>
                    </div>
                    <div className="card-head-right">
                      {edu.duration && (
                        <time className="duration-text">{edu.duration}</time>
                      )}
                      <span className="project-arrow" aria-hidden="true">
                        <ArrowUpRight size={15} />
                      </span>
                    </div>
                  </div>

                  <div className="entity-meta-row">
                    {cleanScore && (
                      <span className="entity-score-text">{cleanScore}</span>
                    )}
                    {edu.location && (
                      <span className="entity-meta-text">
                        <MapPin size={12} /> {edu.location}
                      </span>
                    )}
                  </div>

                  {edu.description && (
                    <p className="entity-desc">
                      {renderRichText(edu.description, { allowUnderlines })}
                    </p>
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function ExperienceSection({ meta }) {
  const { portfolioData } = useContext(PortfolioContext);
  const navigate = useNavigate();
  const showTitleUnderline = portfolioData.enableTitleUnderlines !== false;
  const allowUnderlines = portfolioData.enableUnderlines !== false;
  const items = (portfolioData.experience || []).filter((e) => e.visible !== false);
  if (items.length === 0) return null;

  return (
    <section id="experience" className="section">
      <div className="container">
        <div className="section-head-row">
          <div>
            <SectionTitle
              text={meta?.headline || "Experience"}
              showUnderline={showTitleUnderline}
            />
            {meta?.description && <p className="section-body">{meta.description}</p>}
          </div>
        </div>

        <SectionPhoto photo={portfolioData.sectionPhotos?.experience} fallbackAlt="Experience" variant="banner" />

        <div className="experience-list">
          {items.map((exp, i) => {
            const cover = exp.images?.[0]?.url;
            const skillTerms = collectSkillTerms(portfolioData, exp.tags);
            return (
              <motion.button
                type="button"
                className="experience-card"
                data-card-key={`experience:${exp.id}`}
                key={exp.id || i}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.42, delay: i * 0.06 }}
                onClick={() => {
                  saveHomeScroll();
                  navigate(`/experience/${exp.id}`);
                }}
                aria-label={`Open ${exp.company}`}
              >
                <div className="experience-card-main">
                  <div className="card-head-aligned">
                    <div className="card-head-left">
                      <h3 className="entity-title">{exp.role}</h3>
                      <p className="entity-subtitle">
                        {exp.company}
                        {exp.location ? ` | ${exp.location}` : ""}
                      </p>
                    </div>

                    <div className="card-head-right">
                      {exp.duration && (
                        <time className="duration-text">{exp.duration}</time>
                      )}
                      <span className="project-arrow" aria-hidden="true">
                        <ArrowUpRight size={15} />
                      </span>
                    </div>
                  </div>

                  {exp.description && (
                    <p className="entity-desc" style={{ marginTop: 12 }}>
                      {renderRichText(exp.description, { skillTerms, allowUnderlines })}
                    </p>
                  )}

                  {Array.isArray(exp.points) && exp.points.length > 0 && (
                    <ul className="timeline-points">
                      {exp.points.slice(0, 3).map((pt, j) => (
                        <li key={j}>{renderRichText(pt, { skillTerms, allowUnderlines })}</li>
                      ))}
                    </ul>
                  )}

                  {Array.isArray(exp.tags) && exp.tags.length > 0 && (
                    <div className="meta-inline-list" style={{ marginTop: 14 }}>
                      {exp.tags.slice(0, 6).map((tag, k) => (
                        <span className="tag-plain" key={k}>{tag}</span>
                      ))}
                      {exp.tags.length > 6 && (
                        <span className="tag-plain">+{exp.tags.length - 6}</span>
                      )}
                    </div>
                  )}
                </div>

                {cover && (
                  <div className="experience-card-thumb">
                    <img src={cover} alt={exp.company} loading="lazy" />
                  </div>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default AboutSection;
