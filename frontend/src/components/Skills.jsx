import React, { useContext, useMemo } from "react";
import { motion } from "framer-motion";
import { PortfolioContext } from "../App";
import { DynamicIcon } from "../utils/iconMap";
import {
  collectAllSkills,
  collectLinkTargets,
  findMatchingTargets,
  pickSkillTarget,
} from "../utils/skillLinks";
import { SectionTitle, renderRichText } from "./RichText";
import SectionPhoto from "./SectionPhoto";

function Skills({ meta }) {
  const { portfolioData } = useContext(PortfolioContext);
  const showTitleUnderline = portfolioData.enableTitleUnderlines !== false;
  const groups = (portfolioData.skillGroups || []).filter(
    (g) => g.visible !== false && Array.isArray(g.items) && g.items.length > 0
  );

  const targets = useMemo(() => collectLinkTargets(portfolioData), [portfolioData]);
  const allSkills = useMemo(() => collectAllSkills(portfolioData), [portfolioData]);

  if (groups.length === 0) return null;

  const handleSkillClick = (skill) => {
    const target = pickSkillTarget(portfolioData, skill, targets, allSkills);
    if (!target) return;
    const selector = `[data-card-key="${target.key}"]`;

    const focusAndPop = () => {
      const el = document.querySelector(selector);
      if (!el) return;
      document.querySelectorAll(".is-card-popped").forEach((node) => {
        node.classList.remove("is-card-popped");
      });
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      setTimeout(() => {
        void el.offsetWidth;
        el.classList.add("is-card-popped");
        setTimeout(() => {
          el.classList.remove("is-card-popped");
        }, 2200);
      }, 320);
    };

    if (!document.querySelector(selector) && target.type === "Project") {
      window.dispatchEvent(new Event("portfolio:expand-projects"));
      setTimeout(focusAndPop, 120);
      return;
    }
    focusAndPop();
  };

  return (
    <section id="skills" className="section">
      <div className="container">
        <div className="section-head-row">
          <div>
            <SectionTitle
              text={meta?.headline === "Skills & Stack" ? "Skills" : (meta?.headline || "Skills")}
              showUnderline={showTitleUnderline}
            />
            <p className="section-body">
              {renderRichText(
                meta?.description ||
                  "Tap any underlined skill to jump to and highlight the project, company, or achievement mentioning it.",
                { allowUnderlines: portfolioData.enableUnderlines !== false }
              )}
            </p>
          </div>
        </div>

        <SectionPhoto photo={portfolioData.sectionPhotos?.skills} fallbackAlt="Skills" variant="banner" />

        <div className="skills-bento-grid">
          {groups.map((group, idx) => (
            <motion.div
              key={group.id || idx}
              className={`skill-group-card ${idx === 0 ? "is-primary-group" : ""}`}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.42, delay: idx * 0.04 }}
            >
              <div className="skill-group-head">
                <DynamicIcon name={group.icon || "Code"} size={18} className="skill-group-icon-plain" />
                <h3 className="skill-group-title">{group.label}</h3>
              </div>

              <div className="skills-plain-list">
                {group.items.map((skill, i) => {
                  const matches = findMatchingTargets(portfolioData, skill, targets, allSkills);
                  if (matches.length > 0) {
                    return (
                      <button
                        type="button"
                        key={i}
                        className="skill-item-text is-clickable"
                        onClick={() => handleSkillClick(skill)}
                        title={
                          matches.length === 1
                            ? `Highlight ${matches[0].type}: ${matches[0].title}`
                            : `Matches ${matches.length} items (tap to highlight)`
                        }
                      >
                        {skill}
                      </button>
                    );
                  }
                  return (
                    <span className="skill-item-text" key={i}>
                      {skill}
                    </span>
                  );
                })}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Skills;
