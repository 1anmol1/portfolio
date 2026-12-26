const PREFIX = "portfolio-visited-";

export function getVisited(category) {
  try {
    const raw = sessionStorage.getItem(`${PREFIX}${category}`);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function markVisited(category, id) {
  if (!category || !id) return;
  try {
    const current = getVisited(category);
    if (!current.includes(id)) {
      sessionStorage.setItem(`${PREFIX}${category}`, JSON.stringify([...current, id]));
    }
  } catch {
    // Ignore storage errors
  }
}

export function getNextUnvisited(category, list = [], currentId = "") {
  const visited = new Set([...getVisited(category), currentId].filter(Boolean));
  const candidates = list.filter((item) => item && item.id && !visited.has(item.id));
  return candidates.length > 0 ? candidates[0] : null;
}

export function saveHomeScroll() {
  try {
    const y = Math.max(0, Math.round(window.scrollY || 0));
    sessionStorage.setItem("portfolio-scroll-pos", String(y));
    const raw = sessionStorage.getItem("portfolio-route-scroll-v3");
    const map = raw ? JSON.parse(raw) : {};
    map["/"] = y;
    sessionStorage.setItem("portfolio-route-scroll-v3", JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}

export function consumeHomeScroll() {
  try {
    const shouldRestore = sessionStorage.getItem("portfolio-restore-scroll") === "1";
    const rawY = sessionStorage.getItem("portfolio-scroll-pos");
    sessionStorage.removeItem("portfolio-restore-scroll");
    if (shouldRestore && rawY !== null) {
      const y = parseInt(rawY, 10);
      return Number.isFinite(y) ? y : null;
    }
    return null;
  } catch {
    return null;
  }
}
