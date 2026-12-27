import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { PortfolioContext } from "../App";
import { saveHomeScroll } from "../utils/visited";
import { SectionTitle, renderRichText } from "./RichText";
import ImageSlideshow from "./ImageSlideshow";
import SectionPhoto from "./SectionPhoto";

export default function CustomSection({ section, isAlt = false }) {
  const { portfolioData } = useContext(PortfolioContext);
  const navigate = useNavigate();
  if (!section || section.visible === false) return null;

  const showTitleUnderline = portfolioData.enableTitleUnderlines !== false;
  const allowUnderlines = portfolioData.enableUnderlines !== false;
  const items = (section.items || []).filter((item) => item.visible !== false);
  const sectionPhoto = portfolioData.sectionPhotos?.[section.id];
  const layout = section.layout || "cards";

  return (
    <section id={section.id} className={`section ${isAlt ? "section-alt" : ""}`}>
      <div className="container">
        <div className="section-head-row">
          <div>
            <SectionTitle
              text={section.headline || section.label}
              showUnderline={showTitleUnderline}
            />
            {section.description && (
              <p className="section-body">
                {renderRichText(section.description, { allowUnderlines })}
              </p>
            )}
          </div>
        </div>

        <SectionPhoto photo={sectionPhoto} fallbackAlt={section.label} variant="banner" />

        {items.length > 0 && (
          <div className={`custom-section-items layout-${layout}`}>
            {items.map((item, i) => {
              const accent = item.color || "#2563eb";
              const open = () => {
                saveHomeScroll();
                navigate(`/section/${section.id}/${item.id}`);
              };

              return (
                <motion.article
                  key={item.id || i}
                  className="achievement-card"
                  data-card-key={`custom:${section.id}:${item.id}`}
                  style={{ "--ach-accent": accent }}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{ duration: 0.42, delay: Math.min(i * 0.05, 0.22) }}
                  role="button"
                  tabIndex={0}
                  onClick={open}
                  onKeyDown={(e) => e.key === "Enter" && open()}
                >
                  {(layout !== "list" || (item.images || []).length > 0) && (
                    <div className="achievement-card-media">
                      <ImageSlideshow
                        images={item.images || []}
                        title={item.title}
                        fallbackSubtitle={item.date || item.subtitle}
                        accentColor={accent}
                        aspectRatio={layout === "gallery" ? "4/3" : "16/9"}
                        autoPlay={false}
                        compact={true}
                        showCounter={false}
                        allowLightbox={layout === "gallery"}
                      />
                    </div>
                  )}

                  <div className="achievement-card-body">
                    <div className="achievement-card-title-row">
                      <h3 className="achievement-card-title">
                        {renderRichText(item.title, { allowUnderlines })}
                      </h3>
                      <div className="project-arrow" aria-hidden="true">
                        <ArrowUpRight size={15} />
                      </div>
                    </div>
                    {item.subtitle && (
                      <p className="achievement-card-sub">
                        {renderRichText(item.subtitle, { allowUnderlines })}
                      </p>
                    )}
                    {item.description && (
                      <p className="achievement-card-desc">
                        {renderRichText(item.description, { allowUnderlines })}
                      </p>
                    )}
                    {item.date && (
                      <div className="achievement-meta-bottom">
                        <time className="duration-text">{item.date}</time>
                      </div>
                    )}
                    {Array.isArray(item.tags) && item.tags.length > 0 && (
                      <div className="meta-inline-list" style={{ marginTop: 12 }}>
                        {item.tags.slice(0, 4).map((t, k) => (
                          <span className="tag-plain" key={k}>{t}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
