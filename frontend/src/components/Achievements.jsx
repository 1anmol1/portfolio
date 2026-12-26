import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, Images } from "lucide-react";
import { PortfolioContext } from "../App";
import { saveHomeScroll } from "../utils/visited";
import { SectionTitle, renderRichText } from "./RichText";
import ImageSlideshow from "./ImageSlideshow";
import SectionPhoto from "./SectionPhoto";

export default function Achievements({ meta }) {
  const { portfolioData } = useContext(PortfolioContext);
  const navigate = useNavigate();
  const showTitleUnderline = portfolioData.enableTitleUnderlines !== false;
  const allowUnderlines = portfolioData.enableUnderlines !== false;
  const items = (portfolioData.achievements || []).filter((a) => a.visible !== false);
  if (items.length === 0) return null;

  return (
    <section id="achievements" className="section section-alt">
      <div className="container">
        <div className="section-head-row">
          <div>
            <SectionTitle
              text={meta?.headline || "Honours & Achievements"}
              showUnderline={showTitleUnderline}
            />
            {meta?.description && <p className="section-body">{meta.description}</p>}
          </div>
        </div>

        <SectionPhoto
          photo={portfolioData.sectionPhotos?.achievements}
          fallbackAlt="Achievements"
          variant="banner"
        />

        <div className="achievements-cards-grid">
          {items.map((ach, i) => {
            const accent = ach.color || "#2563eb";
            const imgs = ach.images || [];
            const open = () => {
              saveHomeScroll();
              navigate(`/achievement/${ach.id}`);
            };
            return (
              <motion.article
                key={ach.id || i}
                className="achievement-card"
                data-card-key={`achievement:${ach.id}`}
                style={{ "--ach-accent": accent }}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.42, delay: Math.min(i * 0.05, 0.22) }}
                role="button"
                tabIndex={0}
                onClick={open}
                onKeyDown={(e) => e.key === "Enter" && open()}
              >
                <div className="achievement-card-media">
                  <ImageSlideshow
                    images={imgs}
                    title={ach.title}
                    fallbackSubtitle={ach.subtitle || ach.date || ""}
                    accentColor={accent}
                    aspectRatio="16/9"
                    compact={true}
                    allowLightbox={false}
                  />
                </div>

                <div className="achievement-card-body">
                  <div className="achievement-card-title-row">
                    <h3 className="achievement-card-title">{ach.title}</h3>
                    <div className="project-arrow" aria-hidden="true">
                      <ArrowUpRight size={15} />
                    </div>
                  </div>

                  {ach.subtitle && (
                    <p className="achievement-card-sub">{ach.subtitle}</p>
                  )}

                  <p className="achievement-card-desc">
                    {renderRichText(ach.description, { allowUnderlines })}
                  </p>

                  {(ach.category || ach.date) && (
                    <div className="achievement-meta-bottom">
                      {ach.category && (
                        <span className="meta-text-accent" style={{ color: accent }}>
                          {ach.category}
                        </span>
                      )}
                      {ach.date && <time className="duration-text">{ach.date}</time>}
                    </div>
                  )}

                  {imgs.length > 0 && (
                    <div className="achievement-card-foot">
                      <span className="entity-media-hint">
                        <Images size={12} /> {imgs.length} photo{imgs.length > 1 ? "s" : ""}
                      </span>
                    </div>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
