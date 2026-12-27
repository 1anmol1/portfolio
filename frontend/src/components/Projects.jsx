import React, { useContext, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, ChevronDown, ChevronUp } from "lucide-react";
import { PortfolioContext } from "../App";
import { saveHomeScroll } from "../utils/visited";
import { SectionTitle, collectSkillTerms, renderRichText } from "./RichText";
import ImageSlideshow from "./ImageSlideshow";
import SectionPhoto from "./SectionPhoto";

function ProjectCard({ project, isFeatured, index, portfolioData }) {
  const navigate = useNavigate();
  const accent = project.color || "#2563eb";
  const allowUnderlines = portfolioData.enableUnderlines !== false;

  const skillTerms = useMemo(
    () => collectSkillTerms(portfolioData, project.tags),
    [portfolioData, project.tags]
  );

  const openProject = () => {
    saveHomeScroll();
    navigate(`/project/${project.id}`);
  };

  return (
    <motion.article
      className={`project-card ${isFeatured ? "is-featured" : ""}`}
      data-card-key={`project:${project.id}`}
      style={{ "--project-accent": accent }}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.2) }}
      onClick={openProject}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && openProject()}
    >
      <div className="project-card-media">
        <ImageSlideshow
          images={project.images?.length ? project.images : project.image ? [{ url: project.image, caption: project.name }] : []}
          title={project.name}
          fallbackSubtitle={project.subtitle}
          accentColor={accent}
          aspectRatio="16/10"
          autoPlay={false}
          allowLightbox={false}
          showCounter={false}
          compact={true}
          fallbackIcon={null}
        />
      </div>

      <div className="project-card-body">
        <div className="card-head-aligned">
          <div className="card-head-left">
            <h3 className="project-card-name">
              {renderRichText(project.name, { allowUnderlines })}
            </h3>
            <p className="project-card-subtitle">
              {renderRichText(project.subtitle, { allowUnderlines })}
            </p>
          </div>
          <div className="card-head-right">
            {project.date && <time className="duration-text">{project.date}</time>}
            <span className="project-arrow" aria-hidden="true">
              <ArrowUpRight size={16} />
            </span>
          </div>
        </div>

        <p className="project-card-desc">
          {renderRichText(project.shortDescription, { skillTerms, allowUnderlines })}
        </p>

        {(project.category || project.status) && (
          <div className="project-card-meta-bottom">
            {project.category && (
              <span className="meta-text-accent" style={{ color: accent }}>
                {project.category}
              </span>
            )}
            {project.category && project.status && <span className="meta-sep">|</span>}
            {project.status && <span className="meta-text-muted">{project.status}</span>}
          </div>
        )}

        <div className="meta-inline-list">
          {(project.tags || []).slice(0, isFeatured ? 7 : 5).map((tag, i) => (
            <span className="tag-plain" key={i}>{tag}</span>
          ))}
          {(project.tags || []).length > (isFeatured ? 7 : 5) && (
            <span className="tag-plain">+{project.tags.length - (isFeatured ? 7 : 5)}</span>
          )}
        </div>

        {project.achievement && (
          <div className="project-achievement-text">
            {renderRichText(project.achievement, { allowUnderlines })}
          </div>
        )}
      </div>
    </motion.article>
  );
}

function Projects({ meta }) {
  const { portfolioData } = useContext(PortfolioContext);
  const showTitleUnderline = portfolioData.enableTitleUnderlines !== false;
  const visibleProjects = (portfolioData.projects || []).filter((p) => p.visible !== false);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    const onExpand = () => setShowAll(true);
    window.addEventListener("portfolio:expand-projects", onExpand);
    return () => window.removeEventListener("portfolio:expand-projects", onExpand);
  }, []);

  if (visibleProjects.length === 0) return null;

  const MAX_INITIAL = 5;
  const hasMore = visibleProjects.length > MAX_INITIAL;
  const displayedProjects = showAll ? visibleProjects : visibleProjects.slice(0, MAX_INITIAL);
  const hiddenCount = visibleProjects.length - MAX_INITIAL;

  return (
    <section id="projects" className="section section-alt">
      <div className="container">
        <div className="section-head-row">
          <div>
            <SectionTitle
              text={meta?.headline || "Projects"}
              showUnderline={showTitleUnderline}
            />
            {meta?.description && (
              <p className="section-body">
                {renderRichText(meta.description, {
                  allowUnderlines: portfolioData.enableUnderlines !== false,
                })}
              </p>
            )}
          </div>
        </div>

        <SectionPhoto photo={portfolioData.sectionPhotos?.projects} fallbackAlt="Projects" variant="banner" />

        <div className="projects-grid">
          {displayedProjects.map((project, i) => (
            <ProjectCard
              key={project.id}
              project={project}
              isFeatured={i === 0}
              index={i}
              portfolioData={portfolioData}
            />
          ))}
        </div>

        {hasMore && (
          <div className="projects-toggle-wrap">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setShowAll((prev) => !prev)}
            >
              {showAll ? (
                <>
                  Show Fewer Projects <ChevronUp size={15} />
                </>
              ) : (
                <>
                  View {hiddenCount} More Project{hiddenCount !== 1 ? "s" : ""} <ChevronDown size={15} />
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default Projects;
