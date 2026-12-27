import React, { useContext, useEffect, useMemo } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  PlayCircle,
  UserCheck,
  Users,
  Calendar,
  CheckCircle2,
} from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { PortfolioContext } from "../App";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import ImageSlideshow from "../components/ImageSlideshow.jsx";
import ScrollProgress from "../components/ScrollProgress.jsx";
import { markReturningTo } from "../components/ScrollToTop.jsx";
import { getNextUnvisited, markVisited } from "../utils/visited";
import { collectSkillTerms, renderRichText } from "../components/RichText";
import { isSkillMatch } from "../utils/skillLinks";

function ProjectDetail() {
  const { portfolioData } = useContext(PortfolioContext);
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const activeSkill = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return (params.get("skill") || "").trim();
  }, [location.search]);

  const projects = (portfolioData.projects || []).filter((p) => p.visible !== false);
  const project = projects.find((p) => p.id === id) || (portfolioData.projects || []).find((p) => p.id === id);
  const nextProject = project ? getNextUnvisited("projects", projects, project.id) : null;
  const allowUnderlines = portfolioData.enableUnderlines !== false;

  useEffect(() => {
    if (id) markVisited("projects", id);
  }, [id]);

  useEffect(() => {
    if (!activeSkill) return undefined;
    const t = setTimeout(() => {
      const target = document.querySelector('[data-skill-hit="true"], .tag-plain.is-skill-popped');
      if (target) target.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 280);
    return () => clearTimeout(t);
  }, [activeSkill, id]);

  const skillTerms = useMemo(
    () => collectSkillTerms(portfolioData, project?.tags || []),
    [portfolioData, project?.tags]
  );

  if (!project) {
    return (
      <>
        <Navbar visible={true} />
        <div className="container" style={{ paddingTop: 150, paddingBottom: 120, textAlign: "center" }}>
          <h1 style={{ marginBottom: 12 }}>Project not found</h1>
          <p style={{ color: "var(--text-2)", marginBottom: 24 }}>
            This project may have been renamed, hidden, or removed.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              markReturningTo("/");
              navigate("/");
            }}
          >
            <ArrowLeft size={15} /> Back to Portfolio
          </button>
        </div>
        <Footer />
      </>
    );
  }

  const accent = project.color || "#2563eb";
  const slides =
    project.images?.length > 0
      ? project.images
      : project.image
      ? [{ url: project.image, caption: project.name }]
      : [];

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
          <button
            type="button"
            className="back-btn"
            onClick={() => {
              if (location.state?.fromProjectId) {
                markReturningTo(`/project/${location.state.fromProjectId}`);
                navigate(`/project/${location.state.fromProjectId}`);
              } else {
                markReturningTo("/");
                navigate("/");
              }
            }}
          >
            <ArrowLeft size={15} />
            {location.state?.fromProject ? `Back to ${location.state.fromProject}` : "All Projects"}
          </button>

          <motion.header
            className="project-detail-header"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <h1 className="project-detail-title">
              {renderRichText(project.name, { allowUnderlines })}
            </h1>
            {project.subtitle && (
              <p className="project-detail-subtitle">
                {renderRichText(project.subtitle, { allowUnderlines })}
              </p>
            )}

            {/* Metadata neatly below title */}
            {(project.category || project.status || project.date || project.achievement) && (
              <div className="detail-meta-inline">
                {project.category && (
                  <span className="meta-text-accent" style={{ color: accent }}>
                    {project.category}
                  </span>
                )}
                {project.status && <span className="meta-text-muted">{project.status}</span>}
                {project.date && <time className="duration-text">{project.date}</time>}
                {project.achievement && (
                  <span className="meta-text-amber">
                    {renderRichText(project.achievement, { allowUnderlines })}
                  </span>
                )}
              </div>
            )}

            {activeSkill && (
              <div className="skill-evidence-banner">
                Showing applied skill: <strong>{activeSkill}</strong>
              </div>
            )}

            <div className="project-detail-meta">
              {project.link && (
                <a
                  href={project.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  Live Site <ExternalLink size={14} />
                </a>
              )}
              {project.github && (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost"
                >
                  <FaGithub size={15} /> Source Code
                </a>
              )}
              {project.demoVideo && (
                <a
                  href={project.demoVideo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost"
                >
                  <PlayCircle size={15} /> Demo Video
                </a>
              )}
            </div>
          </motion.header>

          <motion.div
            className="project-detail-hero-media"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.06 }}
          >
            <ImageSlideshow
              images={slides}
              title={project.name}
              fallbackSubtitle={project.subtitle}
              accentColor={accent}
              aspectRatio="16/8"
              showThumbnails={true}
              allowLightbox={true}
            />
          </motion.div>

          <div className="project-detail-grid">
            <div className="project-detail-body">
              <section>
                <h2>Overview</h2>
                <p>
                  {renderRichText(project.longDescription || project.shortDescription, {
                    skillTerms,
                    allowUnderlines,
                    activeSkill,
                  })}
                </p>
              </section>

              {Array.isArray(project.highlights) && project.highlights.length > 0 && (
                <section>
                  <h2>Key Engineering Highlights</h2>
                  <ul className="project-highlights">
                    {project.highlights.map((h, i) => (
                      <li key={i}>
                        <CheckCircle2 size={17} style={{ color: accent, flexShrink: 0, marginTop: 3 }} />
                        <span>{renderRichText(h, { skillTerms, allowUnderlines, activeSkill })}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>

            <aside className="project-sidebar">
              {(project.role || project.teamSize || project.date) && (
                <div className="sidebar-block">
                  <p className="sidebar-label">Project Info</p>
                  <div className="sidebar-info-list">
                    {project.role && (
                      <div className="sidebar-info-item">
                        <UserCheck size={14} />
                        <div>
                          <span>Role</span>
                          <strong>{renderRichText(project.role, { allowUnderlines })}</strong>
                        </div>
                      </div>
                    )}
                    {project.teamSize && (
                      <div className="sidebar-info-item">
                        <Users size={14} />
                        <div>
                          <span>Team</span>
                          <strong>{project.teamSize}</strong>
                        </div>
                      </div>
                    )}
                    {project.date && (
                      <div className="sidebar-info-item">
                        <Calendar size={14} />
                        <div>
                          <span>Timeline</span>
                          <strong>{project.date}</strong>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {Array.isArray(project.customFields) && project.customFields.length > 0 && (
                <div className="sidebar-block">
                  <p className="sidebar-label">Specifications</p>
                  <div className="sidebar-specs-list">
                    {project.customFields.map((cf, i) => (
                      <div className="sidebar-spec-row" key={i}>
                        <span>{renderRichText(cf.label, { allowUnderlines })}</span>
                        <strong>{renderRichText(cf.value, { allowUnderlines })}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {Array.isArray(project.tags) && project.tags.length > 0 && (
                <div className="sidebar-block">
                  <p className="sidebar-label">Tech Stack</p>
                  <div className="meta-inline-list">
                    {project.tags.map((t, i) => {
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

              {(project.link || project.github || project.demoVideo) && (
                <div className="sidebar-block">
                  <p className="sidebar-label">Links</p>
                  <div className="sidebar-links-col">
                    {project.link && (
                      <a href={project.link} target="_blank" rel="noopener noreferrer" className="sidebar-link-btn">
                        <span>Live Site</span> <ExternalLink size={14} />
                      </a>
                    )}
                    {project.github && (
                      <a href={project.github} target="_blank" rel="noopener noreferrer" className="sidebar-link-btn">
                        <span>GitHub Repository</span> <FaGithub size={14} />
                      </a>
                    )}
                    {project.demoVideo && (
                      <a href={project.demoVideo} target="_blank" rel="noopener noreferrer" className="sidebar-link-btn">
                        <span>Demo Video</span> <PlayCircle size={14} />
                      </a>
                    )}
                  </div>
                </div>
              )}
            </aside>
          </div>

          {nextProject && (
            <div className="next-project-section">
              <p className="section-label">Next Project</p>
              <button
                type="button"
                className="next-project-btn"
                onClick={() =>
                  navigate(`/project/${nextProject.id}`, {
                    state: { fromProject: project.name, fromProjectId: project.id },
                  })
                }
              >
                <span className="next-project-label">
                  {nextProject.name}
                  <ArrowRight size={28} />
                </span>
                <span className="next-project-sub">{nextProject.subtitle}</span>
              </button>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default ProjectDetail;
