/**
 * Collects all home-page cards across Projects, Experience, Honours, Education,
 * and Custom Sections for automatic text-matching skill discovery.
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
        p.category,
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

const buildSkillRegex = (skillName) => {
  const rawLower = normalizeKey(skillName);
  const cleanLower = rawLower.replace(/\s*\([^)]*\)\s*/g, "").trim();
  const candidates = [rawLower, cleanLower]
    .concat(cleanLower.includes("/") ? cleanLower.split("/").map((p) => p.trim()) : [])
    .concat(cleanLower.includes("&") ? cleanLower.split("&").map((p) => p.trim()) : [])
    .filter((c) => c && c.length >= 1);

  const unique = Array.from(new Set(candidates)).sort((a, b) => b.length - a.length);
  if (unique.length === 0) return null;
  const escaped = unique.map((c) => c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  return new RegExp(`(?<![a-z0-9])(${escaped})(?![a-z0-9])`, "i");
};

export function collectAllSkills(portfolioData) {
  const set = new Set();
  (portfolioData?.skillGroups || []).forEach((g) => {
    if (g?.visible === false) return;
    (g?.items || []).forEach((s) => {
      if (typeof s === "string" && s.trim()) set.add(s.trim());
    });
  });
  return Array.from(set);
}

/**
 * Returns every card whose text matches `skillName`, annotated with how many
 * other portfolio skills also match that card (`otherSkillCount`).
 */
export function findMatchingTargets(portfolioData, skillName, targetsCache, allSkillsCache) {
  const targets = targetsCache || collectLinkTargets(portfolioData);
  const allSkills = allSkillsCache || collectAllSkills(portfolioData);
  const mainRegex = buildSkillRegex(skillName);
  if (!mainRegex) return [];

  const targetLower = normalizeKey(skillName);
  const otherSkillRegexes = allSkills
    .filter((s) => normalizeKey(s) !== targetLower)
    .map((s) => buildSkillRegex(s))
    .filter(Boolean);

  return targets
    .filter((t) => mainRegex.test(t.searchText))
    .map((t) => {
      const otherSkillCount = otherSkillRegexes.reduce(
        (count, rx) => count + (rx.test(t.searchText) ? 1 : 0),
        0
      );
      return { ...t, otherSkillCount };
    })
    .sort((a, b) => a.otherSkillCount - b.otherSkillCount);
}

export function hasMatchingTarget(portfolioData, skillName, targetsCache, allSkillsCache) {
  return findMatchingTargets(portfolioData, skillName, targetsCache, allSkillsCache).length > 0;
}

const lastPickedBySkill = new Map();

/**
 * Automatically selects a card matching `skillName` via text matching.
 * If more than two cards match, randomly picks from the matching cards that
 * contain fewer other skills (preferring less crowded cards on every tap).
 */
export function pickSkillTarget(portfolioData, skillName, targetsCache, allSkillsCache) {
  const matches = findMatchingTargets(portfolioData, skillName, targetsCache, allSkillsCache);
  if (matches.length === 0) return null;
  if (matches.length === 1) return matches[0];

  let pool = matches;
  if (matches.length > 2) {
    const counts = matches.map((m) => m.otherSkillCount);
    const maxCount = Math.max(...counts);
    const fewer = matches.filter((m) => m.otherSkillCount < maxCount);
    // Keep cards with fewer other skills; if all share identical count, use all matches
    pool = fewer.length > 0 ? fewer : matches;
  }

  const key = normalizeKey(skillName);
  const lastKey = lastPickedBySkill.get(key);
  const candidates = pool.length > 1 ? pool.filter((m) => m.key !== lastKey) : pool;
  const chosen = candidates[Math.floor(Math.random() * candidates.length)] || pool[0];
  lastPickedBySkill.set(key, chosen.key);
  return chosen;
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
