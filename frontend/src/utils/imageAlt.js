const RAW_FILENAME_RE =
  /^(uploaded[\s_-]*image|image|img|photo|picture|screenshot|whatsapp[\s_-]*image|insta[\s_-]*saver|dsc|pxl|dcim|scan|\d{6,})(?:[\s_.-]|$)/i;

export function isNoisyImageLabel(rawLabel) {
  const candidate = String(rawLabel || "").trim();
  if (!candidate) return true;
  const lower = candidate.toLowerCase();
  if (lower === "uploaded image" || lower === "slide" || lower === "photo" || lower === "image") {
    return true;
  }
  return RAW_FILENAME_RE.test(candidate);
}

export function getCleanImageAlt(rawLabel, sectionName = "Portfolio", index = 0) {
  if (!isNoisyImageLabel(rawLabel)) {
    return String(rawLabel).trim();
  }
  const cleanSection = String(sectionName || "Portfolio").trim();
  return `${cleanSection} image ${index + 1}`;
}
