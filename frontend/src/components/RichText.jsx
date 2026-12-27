import React from "react";
import { motion } from "framer-motion";

export function formatScore(score) {
  if (!score || typeof score !== "string") return "";
  return score.replace(/^\s*CGPA\s*:?\s*/i, "").trim();
}

export function ScrollUnderline({
  children,
  className = "",
  delay = 0.12,
  duration = 0.52,
  thick = false,
  enabled = true,
}) {
  if (!enabled) return <>{children}</>;
  return (
    <motion.span
      className={`sharp-u-inline ${thick ? "is-thick" : ""} ${className}`}
      initial={{ backgroundSize: "0% 2px" }}
      whileInView={{ backgroundSize: thick ? "100% 2.5px" : "100% 2px" }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.span>
  );
}

export function SectionTitle({ text, className = "", showUnderline = true }) {
  const cleanTitle = typeof text === "string" ? text.replace(/<\/?u>/gi, "") : text;
  return (
    <motion.h2
      className={`section-headline ${showUnderline ? "with-reveal-line" : ""} ${className}`}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.45 }}
    >
      {showUnderline ? (
        <motion.span
          className="section-headline-text has-title-underline"
          initial={{ backgroundSize: "0% 3px" }}
          whileInView={{ backgroundSize: "100% 3px" }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.65, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
        >
          {cleanTitle}
        </motion.span>
      ) : (
        <span className="section-headline-text">
          {renderRichText(text, { allowUnderlines: true })}
        </span>
      )}
    </motion.h2>
  );
}

export function collectSkillTerms(portfolioData, extraTags = []) {
  const raw = new Set();
  (portfolioData?.skillGroups || []).forEach((g) => {
    (g?.items || []).forEach((item) => {
      if (typeof item === "string" && item.trim().length >= 2) {
        raw.add(item.trim());
      }
    });
  });
  (extraTags || []).forEach((t) => {
    if (typeof t === "string" && t.trim().length >= 2) {
      raw.add(t.trim());
    }
  });

  const blocked = new Set(["c", "r", "ai", "ml", "ui", "ux", "api", "sql", "git", "css", "html"]);
  const filtered = [];
  raw.forEach((term) => {
    const lower = term.toLowerCase();
    const clean = term.replace(/\s*\([^)]*\)\s*/g, "").trim();
    if (clean.length >= 2 && !blocked.has(clean.toLowerCase())) {
      filtered.push(clean);
    }
    if (term.includes("/") && term.length >= 3) {
      term.split("/").forEach((part) => {
        const p = part.trim();
        if (p.length >= 3 && !blocked.has(p.toLowerCase())) {
          filtered.push(p);
        }
      });
    }
    if (!blocked.has(lower) && lower.length >= 3 && lower !== clean.toLowerCase()) {
      filtered.push(term);
    }
  });

  const byLower = new Map();
  filtered.forEach((t) => {
    const k = t.toLowerCase();
    if (!byLower.has(k)) byLower.set(k, t);
  });
  return Array.from(byLower.values()).sort((a, b) => b.length - a.length);
}

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function highlightSkillsInPlainText(text, skillTerms, keyPrefix, activeSkill = "") {
  if (!text) return text;
  const list = Array.isArray(skillTerms) ? [...skillTerms] : [];
  if (activeSkill && !list.some((t) => t.toLowerCase() === activeSkill.toLowerCase())) {
    list.unshift(activeSkill);
  }
  if (list.length === 0) return text;
  const escaped = list.map(escapeRegex).join("|");
  if (!escaped) return text;
  const regex = new RegExp(`(?<![A-Za-z0-9])(${escaped})(?![A-Za-z0-9])`, "gi");
  const activeLower = (activeSkill || "").replace(/\s*\([^)]*\)\s*/g, "").trim().toLowerCase();
  const parts = [];
  let lastIndex = 0;
  let match;
  let i = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const foundLower = match[0].toLowerCase();
    const isPopped =
      Boolean(activeLower) &&
      (foundLower === activeLower ||
        foundLower.includes(activeLower) ||
        activeLower.includes(foundLower));
    parts.push(
      <mark
        className={`skill-inline-highlight ${isPopped ? "is-skill-popped" : ""}`}
        data-skill-hit={isPopped ? "true" : undefined}
        key={`${keyPrefix}-sk-${i++}`}
      >
        {match[0]}
      </mark>
    );
    lastIndex = match.index + match[0].length;
    if (match[0].length === 0) regex.lastIndex++;
  }
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts.length > 0 ? parts : text;
}

/**
 * Safely renders inline `<u>...</u>` underlines controlled by Admin (Ctrl+U / Cmd+U),
 * plus optional automatic skill highlighting and active skill pop state.
 */
export function renderRichText(
  text,
  { skillTerms = [], allowUnderlines = true, activeSkill = "" } = {}
) {
  if (!text || typeof text !== "string") return text;

  const uRegex = /<u>([\s\S]*?)<\/u>/gi;
  const segments = [];
  let lastIndex = 0;
  let match;
  let idx = 0;

  while ((match = uRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      const before = highlightSkillsInPlainText(
        text.slice(lastIndex, match.index).replace(/<\/?u>/gi, ""),
        skillTerms,
        `p-${idx}`,
        activeSkill
      );
      if (before) segments.push(<React.Fragment key={`pre-${idx}`}>{before}</React.Fragment>);
    }
    const inner = match[1].replace(/<\/?u>/gi, "");
    segments.push(
      allowUnderlines ? (
        <ScrollUnderline key={`u-${idx}`} delay={0.1}>
          {highlightSkillsInPlainText(inner, skillTerms, `ui-${idx}`, activeSkill)}
        </ScrollUnderline>
      ) : (
        <React.Fragment key={`u-${idx}`}>
          {highlightSkillsInPlainText(inner, skillTerms, `ui-${idx}`, activeSkill)}
        </React.Fragment>
      )
    );
    lastIndex = match.index + match[0].length;
    idx++;
  }

  if (lastIndex < text.length) {
    const rest = highlightSkillsInPlainText(
      text.slice(lastIndex).replace(/<\/?u>/gi, ""),
      skillTerms,
      `end-${idx}`,
      activeSkill
    );
    if (rest) segments.push(<React.Fragment key={`post-${idx}`}>{rest}</React.Fragment>);
  }

  return segments.length > 0
    ? segments
    : highlightSkillsInPlainText(text.replace(/<\/?u>/gi, ""), skillTerms, "full", activeSkill);
}
