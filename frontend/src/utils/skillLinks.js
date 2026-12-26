/**
 * Builds a unified list of linkable targets across Projects, Experience,
 * Achievements, Education, and Custom Sections for the Admin Skill Linker
 * and automatic skill-to-evidence matching.
 */
export function collectLinkTargets(portfolioData) {
  const targets = [];

  (portfolioData?.projects || []).forEach((p) => {
    if (!p?.id || p.visible === false) return;
    targets.push({
      key: `project:${p.id}`,
      route: `/project/${p.id}`,
      type: "Project",
      title: p.name,
      searchText: [
        p.name,
        p.subtitle,
        p.shortDescription,
        p.longDescription,
        ...(p.tags || []),
        ...(p.highlights || []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase(),
    });
  });

  (portfolioData?.experience || []).forEach((e) => {
    if (!e?.id || e.visible === false) return;
    targets.push({
      key: `experience:${e.id}`,
      route: `/experience/${e.id}`,
      type: "Experience",
      title: `${e.role} | ${e.company}`,
      searchText: [
        e.role,
        e.company,
        e.description,
        ...(e.tags || []),
        ...(e.points || []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase(),
    });
  });

  (portfolioData?.achievements || []).forEach((a) => {
    if (!a?.id || a.visible === false) return;
    targets.push({
      key: `achievement:${a.id}`,
      route: `/achievement/${a.id}`,
      type: "Honour",
      title: a.title,
      searchText: [
        a.title,
        a.subtitle,
        a.description,
        a.longDescription,
        ...(a.customFields || []).map((cf) => `${cf.label} ${cf.value}`),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase(),
    });
  });

  (portfolioData?.education || []).forEach((ed) => {
    if (!ed?.id || ed.visible === false) return;
    targets.push({
      key: `education:${ed.id}`,
      route: `/education/${ed.id}`,
      type: "Education",
      title: ed.school,
      searchText: [
        ed.school,
        ed.degree,
        ed.description,
        ...(ed.tags || []),
        ...(ed.highlights || []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase(),
    });
  });

  (portfolioData?.customSections || []).forEach((cs) => {
    if (cs?.visible === false) return;
    (cs?.items || []).forEach((it) => {
      if (!it?.id || it.visible === false) return;
      targets.push({
        key: `custom:${cs.id}:${it.id}`,
        route: `/section/${cs.id}/${it.id}`,
        type: cs.label || "Section",
        title: it.title,
        searchText: [
          it.title,
          it.subtitle,
          it.description,
          it.longDescription,
          ...(it.tags || []),
          ...(it.highlights || []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase(),
      });
    });
  });

  return targets;
}

const normalizeKey = (s) => String(s || "").trim().toLowerCase();

export function findSkillTarget(portfolioData, skillName, targetsCache) {
  const targets = targetsCache || collectLinkTargets(portfolioData);
  const explicitKey =
    portfolioData?.skillLinks?.[skillName] ||
    portfolioData?.skillLinks?.[normalizeKey(skillName)];

  if (explicitKey) {
    const matched = targets.find((t) => t.key === explicitKey);
    if (matched) return matched;
  }

  // Fallback auto-match by skill name (or base name without parenthetical)
  const rawLower = normalizeKey(skillName);
  const cleanLower = rawLower.replace(/\s*\([^)]*\)\s*/g, "").trim();
  const candidates = [rawLower, cleanLower]
    .concat(cleanLower.includes("/") ? cleanLower.split("/").map((p) => p.trim()) : [])
    .filter((c) => c && c.length >= 2);

  for (const cand of candidates) {
    const escaped = cand.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, "i");
    const hit = targets.find((t) => regex.test(t.searchText));
    if (hit) return hit;
  }

  return null;
}

export function isSkillMatch(tagText, activeSkill) {
  if (!tagText || !activeSkill) return false;
  const a = normalizeKey(tagText).replace(/\s*\([^)]*\)\s*/g, "").trim();
  const b = normalizeKey(activeSkill).replace(/\s*\([^)]*\)\s*/g, "").trim();
  if (!a || !b) return false;
  if (a === b || a.includes(b) || b.includes(a)) return true;
  if (b.includes("/")) {
    return b.split("/").some((p) => p.trim().length >= 2 && a.includes(p.trim()));
  }
  return false;
}
