import React, { useContext, useEffect, useMemo } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";
import { PortfolioContext } from "../App";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import ImageSlideshow from "../components/ImageSlideshow.jsx";
import ScrollProgress from "../components/ScrollProgress.jsx";
import { markReturningTo } from "../components/ScrollToTop.jsx";
import { getNextUnvisited, markVisited } from "../utils/visited";
import { collectSkillTerms, formatScore, renderRichText } from "../components/RichText";
import { isSkillMatch } from "../utils/skillLinks";

export default function EntityDetail({ type }) {
  const { portfolioData } = useContext(PortfolioContext);
  const { id, sectionId, itemId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const allowUnderlines = portfolioData.enableUnderlines !== false;
  const activeSkill = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return (params.get("skill") || "").trim();
  }, [location.search]);

  const visitedKey = type === "custom" ? `custom-${sectionId || "default"}` : type;

  useEffect(() => {
    const currentId = type === "custom" ? itemId : id;
    if (currentId) markVisited(visitedKey, currentId);
  }, [type, id, sectionId, itemId, visitedKey]);

  useEffect(() => {
    if (!activeSkill) return undefined;
    const t = setTimeout(() => {
      const target = document.querySelector('[data-skill-hit="true"], .tag-plain.is-skill-popped');
      if (target) target.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 280);
    return () => clearTimeout(t);
  }, [activeSkill, id, itemId]);

  let backLabel = "Back to Portfolio";
  let badgeLabel = "";
  let accent = "#2563eb";
  let list = [];
  let currentIdx = -1;
  let item = null;
  let nextRoute = null;
  let nextTitle = "";
  let nextSubtitle = "";
  let nextEyebrow = "Next";

  if (type === "education") {
    list = (portfolioData.education || []).filter((e) => e.visible !== false);
    currentIdx = list.findIndex((e) => e.id === id);
    const raw = list[currentIdx] || (portfolioData.education || []).find((e) => e.id === id);
    backLabel = "All Education";
    badgeLabel = "";
    accent = "#059669";
    nextEyebrow = "Next Institution";
    if (raw) {
      item = {
        id: raw.id,
        title: raw.school,
        subtitle: raw.degree,
        score: formatScore(raw.score),
        duration: raw.duration,
        location: raw.location,
        description: raw.description,
        highlights: raw.highlights || [],
        highlightsTitle: "Academic Highlights",
        tags: raw.tags || [],
        tagsTitle: "Coursework & Focus",
        images: raw.images || [],
        customFields: raw.customFields || [],
        link: raw.website || "",
      };
      const next = getNextUnvisited("education", list, raw.id);
      if (next) {
        nextRoute = `/education/${next.id}`;
        nextTitle = next.school;
        nextSubtitle = next.degree;
      }
    }
  } else if (type === "experience") {
    list = (portfolioData.experience || []).filter((e) => e.visible !== false);
    currentIdx = list.findIndex((e) => e.id === id);
    const raw = list[currentIdx] || (portfolioData.experience || []).find((e) => e.id === id);
    backLabel = "All Experience";
    badgeLabel = "Experience";
    accent = "#2563eb";
    nextEyebrow = "Next Experience";
    if (raw) {
      item = {
        id: raw.id,
        title: raw.company,
        subtitle: raw.role,
        duration: raw.duration,
        location: raw.location,
        description: raw.description,
        highlights: raw.points || [],
        highlightsTitle: "Key Responsibilities & Impact",
        tags: raw.tags || [],
        tagsTitle: "Technologies Used",
        images: raw.images || [],
        customFields: raw.customFields || [],
        link: raw.website || "",
      };
      const next = getNextUnvisited("experience", list, raw.id);
      if (next) {
        nextRoute = `/experience/${next.id}`;
        nextTitle = next.company;
        nextSubtitle = next.role;
      }
    }
  } else if (type === "achievement") {
    list = (portfolioData.achievements || []).filter((a) => a.visible !== false);
    currentIdx = list.findIndex((a) => a.id === id);
    const raw = list[currentIdx] || (portfolioData.achievements || []).find((a) => a.id === id);
    backLabel = "All Achievements";
    nextEyebrow = "Next Achievement";
    if (raw) {
      badgeLabel = raw.category || "Achievement";
      accent = raw.color || "#d97706";
      item = {
        id: raw.id,
        title: raw.title,
        subtitle: raw.subtitle,
        duration: raw.date,
        description: raw.longDescription || raw.description,
        highlights: raw.highlights || [],
        highlightsTitle: "Highlights",
        tags: raw.tags || [],
        tagsTitle: "Tags",
        images: raw.images || [],
        customFields: raw.customFields || [],
        link: raw.link || "",
      };
      const next = getNextUnvisited("achievement", list, raw.id);
      if (next) {
        nextRoute = `/achievement/${next.id}`;
        nextTitle = next.title;
        nextSubtitle = next.subtitle || next.date;
      }
    }
  } else if (type === "custom") {
    const section = (portfolioData.customSections || []).find((cs) => cs.id === sectionId);
    list = section ? (section.items || []).filter((it) => it.visible !== false) : [];
    currentIdx = list.findIndex((it) => it.id === itemId);
    const raw = list[currentIdx] || (section?.items || []).find((it) => it.id === itemId);
    backLabel = section ? section.label : "Back";
    badgeLabel = section ? section.label : "Item";
    nextEyebrow = section ? `Next in ${section.label}` : "Next Item";
    if (raw) {
      accent = raw.color || "#2563eb";
      item = {
        id: raw.id,
        title: raw.title,
        subtitle: raw.subtitle,
        duration: raw.date,
        description: raw.longDescription || raw.description,
        highlights: raw.highlights || [],
        highlightsTitle: "Highlights",
        tags: raw.tags || [],
        tagsTitle: "Tags",
        images: raw.images || [],
        customFields: raw.customFields || [],
        link: raw.link || "",
      };
      const next = getNextUnvisited(`custom-${section.id}`, list, raw.id);
      if (next) {
        nextRoute = `/section/${section.id}/${next.id}`;
        nextTitle = next.title;
        nextSubtitle = next.subtitle || next.date;
      }
    }
  }

  const handleBack = () => {
    markReturningTo("/");
    navigate("/");
  };

  if (!item) {
    return (
      <>
        <Navbar visible={true} />
        <div className="container" style={{ paddingTop: 150, paddingBottom: 120, textAlign: "center" }}>
          <h1 style={{ marginBottom: 12 }}>Entry not found</h1>
          <p style={{ color: "var(--text-2)", marginBottom: 24 }}>
            This item may have been removed or hidden.
          </p>
          <button type="button" className="btn btn-primary" onClick={handleBack}>
            <ArrowLeft size={15} /> Back to Portfolio
          </button>
        </div>
        <Footer />
      </>
    );
  }

  const hasSidebarContent =
    item.duration ||
    item.location ||
    item.score ||
    item.customFields.length > 0 ||
    item.tags.length > 0 ||
    item.link;

  return (
    <div className="page-enter">
      <ScrollProgress />
      <Navbar visible={true} />

      <div
        className="project-accent-top"
        style={{ background: `linear-gradient(90deg, ${accent}, transparent)` }}
      />

      <main className="project-detail">
        <div className="container">
          <button type="button" className="back-btn" onClick={handleBack}>
            <ArrowLeft size={15} /> {backLabel}
          </button>

          <motion.header
            className="project-detail-header"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <h1 className="project-detail-title">
              {renderRichText(item.title, { allowUnderlines })}
            </h1>
            {item.subtitle && (
              <p className="project-detail-subtitle">
                {renderRichText(item.subtitle, { allowUnderlines })}
              </p>
            )}

            {/* Clean metadata below title (no icons, no pill capsules, no "CGPA:" prefix) */}
            <div className="detail-meta-inline">
              {badgeLabel && (
                <span className="meta-text-accent" style={{ color: accent }}>
                  {badgeLabel}
                </span>
              )}
              {item.score && (
                <span className="entity-score-text">
                  {renderRichText(item.score, { allowUnderlines })}
                </span>
              )}
              {item.duration && <time className="duration-text">{item.duration}</time>}
              {item.location && (
                <span className="meta-text-muted">
                  {renderRichText(item.location, { allowUnderlines })}
                </span>
              )}
            </div>

            {activeSkill && (
              <div className="skill-evidence-banner">
                Showing applied skill: <strong>{activeSkill}</strong>
              </div>
            )}

            {item.link && (
              <div className="project-detail-meta">
                <a
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  Visit Website <ExternalLink size={14} />
                </a>
              </div>
            )}
          </motion.header>

          <motion.div
            className="project-detail-hero-media"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.06 }}
          >
            <ImageSlideshow
              images={item.images}
              title={item.title}
              fallbackSubtitle={item.subtitle}
              accentColor={accent}
              aspectRatio="16/8"
              showThumbnails={true}
              allowLightbox={true}
            />
          </motion.div>

          <div className={hasSidebarContent ? "project-detail-grid" : "project-detail-body"}>
            <div className="project-detail-body">
              {item.description && (
                <section>
                  <h2>Overview</h2>
                  <p>
                    {renderRichText(item.description, {
                      skillTerms: collectSkillTerms(portfolioData, item.tags),
                      allowUnderlines,
                      activeSkill,
                    })}
                  </p>
                </section>
              )}

              {item.highlights.length > 0 && (
                <section>
                  <h2>{item.highlightsTitle}</h2>
                  <ul className="project-highlights">
                    {item.highlights.map((h, i) => (
                      <li key={i}>
                        <CheckCircle2 size={17} style={{ color: accent, flexShrink: 0, marginTop: 3 }} />
                        <span>
                          {renderRichText(h, {
                            skillTerms: collectSkillTerms(portfolioData, item.tags),
                            allowUnderlines,
                            activeSkill,
                          })}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>

            {hasSidebarContent && (
              <aside className="project-sidebar">
                {(item.duration || item.location || item.score) && (
                  <div className="sidebar-block">
                    <p className="sidebar-label">Summary</p>
                    <div className="sidebar-specs-list">
                      {item.score && (
                        <div className="sidebar-spec-row">
                          <span>Score</span>
                          <strong>{renderRichText(item.score, { allowUnderlines })}</strong>
                        </div>
                      )}
                      {item.duration && (
                        <div className="sidebar-spec-row">
                          <span>Timeline</span>
                          <strong>{item.duration}</strong>
                        </div>
                      )}
                      {item.location && (
                        <div className="sidebar-spec-row">
                          <span>Location</span>
                          <strong>{renderRichText(item.location, { allowUnderlines })}</strong>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {item.customFields.length > 0 && (
                  <div className="sidebar-block">
                    <p className="sidebar-label">Details</p>
                    <div className="sidebar-specs-list">
                      {item.customFields.map((cf, i) => (
                        <div className="sidebar-spec-row" key={i}>
                          <span>{renderRichText(cf.label, { allowUnderlines })}</span>
                          <strong>{renderRichText(cf.value, { allowUnderlines })}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {item.tags.length > 0 && (
                  <div className="sidebar-block">
                    <p className="sidebar-label">{item.tagsTitle}</p>
                    <div className="meta-inline-list">
                      {item.tags.map((t, i) => {
                        const popped = isSkillMatch(t, activeSkill);
                        return (
                          <span
                            className={`tag-plain ${popped ? "is-skill-popped" : ""}`}
                            data-skill-hit={popped ? "true" : undefined}
                            key={i}
                          >
                            {t}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}

                {activeSkill && (
              <div className="skill-evidence-banner">
                Showing applied skill: <strong>{activeSkill}</strong>
              </div>
            )}

            {item.link && (
                  <div className="sidebar-block">
                    <p className="sidebar-label">Link</p>
                    <div className="sidebar-links-col">
                      <a
                        href={item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="sidebar-link-btn"
                      >
                        <span>Visit Website</span> <ExternalLink size={14} />
                      </a>
                    </div>
                  </div>
                )}
              </aside>
            )}
          </div>

          {nextRoute && (
            <div className="next-project-section">
              <p className="section-label">{nextEyebrow}</p>
              <button
                type="button"
                className="next-project-btn"
                onClick={() => navigate(nextRoute)}
              >
                <span className="next-project-label">
                  {nextTitle}
                  <ArrowRight size={28} />
                </span>
                {nextSubtitle && <span className="next-project-sub">{nextSubtitle}</span>}
              </button>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
