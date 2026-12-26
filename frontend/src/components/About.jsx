import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, MapPin, Images } from "lucide-react";
import { PortfolioContext } from "../App";
import { saveHomeScroll } from "../utils/visited";
import { SectionTitle, collectSkillTerms, formatScore, renderRichText } from "./RichText";
import SectionPhoto from "./SectionPhoto";

export function AboutSection({ meta }) {
  const { portfolioData } = useContext(PortfolioContext);
  const showTitleUnderline = portfolioData.enableTitleUnderlines !== false;
  const allowUnderlines = portfolioData.enableUnderlines !== false;
  const aboutPhoto = portfolioData.sectionPhotos?.about;
  const hasAboutPhoto = Boolean(aboutPhoto?.visible && aboutPhoto?.url);

  return (
    <section id="about" className="section">
      <div className="container">
        <div className={`about-hero-row ${hasAboutPhoto ? "has-photo" : "no-photo"}`}>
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

          {hasAboutPhoto && (
            <SectionPhoto photo={aboutPhoto} fallbackAlt={portfolioData.name} variant="card" />
          )}
        </div>
      </div>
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
                    {edu.images.length > 1 && (
                      <span className="entity-photo-count">
                        <Images size={11} /> {edu.images.length}
                      </span>
                    )}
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

                  {edu.images?.length > 0 && !cover && (
                    <span className="entity-media-hint">
                      <Images size={12} /> {edu.images.length} photo{edu.images.length > 1 ? "s" : ""}
                    </span>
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
                    {exp.images.length > 1 && (
                      <span className="entity-photo-count">
                        <Images size={11} /> {exp.images.length}
                      </span>
                    )}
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
