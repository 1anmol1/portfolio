import { getApiBase } from "./api";

const extractGoogleDriveId = (url) => {
  if (!url || !url.includes("drive.google.com")) return "";
  const fileMatch = url.match(/\/file\/d\/([^/?#]+)/);
  if (fileMatch) return fileMatch[1];
  const idMatch = url.match(/[?&]id=([^&#]+)/);
  if (idMatch) return idMatch[1];
  return "";
};

const normalizeApiResumePath = (rawUrl) => {
  const value = String(rawUrl || "").trim();
  if (!value) return "";
  const apiMatch = value.match(/(\/api\/resume(?:\?[^#]*)?)/i);
  if (apiMatch) {
    const base = getApiBase();
    return base ? `${base}${apiMatch[1]}` : apiMatch[1];
  }
  return value;
};

export function getResumeViewUrl(rawUrl) {
  const normalized = normalizeApiResumePath(rawUrl);
  if (!normalized) return "";

  const driveId = extractGoogleDriveId(normalized);
  if (driveId) {
    return `https://drive.google.com/file/d/${driveId}/preview`;
  }

  if (normalized.includes("dropbox.com")) {
    try {
      const parsed = new URL(normalized);
      parsed.searchParams.delete("dl");
      parsed.searchParams.set("raw", "1");
      return parsed.toString();
    } catch {
      return normalized.replace(/([?&])dl=1/, "$1raw=1");
    }
  }

  // Strip download=1 if mistakenly pasted into the resume URL field
  if (/\/api\/resume/i.test(normalized)) {
    return normalized
      .replace(/([?&])download=(?:1|true)&?/i, "$1")
      .replace(/[?&]$/, "");
  }

  return normalized;
}

export function getResumeEmbedUrl(rawUrl) {
  const viewUrl = getResumeViewUrl(rawUrl);
  if (!viewUrl) return "";
  if (viewUrl.includes("drive.google.com")) return viewUrl;
  return `${viewUrl.split("#")[0]}#toolbar=1&navpanes=0&view=FitH`;
}

export function getResumeDownloadUrl(rawUrl) {
  const normalized = normalizeApiResumePath(rawUrl);
  if (!normalized) return "";

  const driveId = extractGoogleDriveId(normalized);
  if (driveId) {
    return `https://drive.google.com/uc?export=download&id=${driveId}`;
  }

  if (normalized.includes("dropbox.com")) {
    try {
      const parsed = new URL(normalized);
      parsed.searchParams.delete("raw");
      parsed.searchParams.set("dl", "1");
      return parsed.toString();
    } catch {
      return normalized;
    }
  }

  if (/\/api\/resume/i.test(normalized)) {
    const clean = normalized
      .replace(/([?&])download=(?:1|true)&?/i, "$1")
      .replace(/[?&]$/, "");
    return `${clean}${clean.includes("?") ? "&" : "?"}download=1`;
  }

  return normalized;
}

export function getResumeFilename(rawUrl) {
  const value = String(rawUrl || "").trim();
  if (!value) return "Anmol_Patil_Resume.pdf";
  const withoutQuery = value.split("?")[0].split("#")[0];
  const lastSegment = withoutQuery.split("/").pop() || "";
  if (lastSegment.toLowerCase().endsWith(".pdf")) {
    return decodeURIComponent(lastSegment);
  }
  return "Anmol_Patil_Resume.pdf";
}

export function getExternalPdfFallbackUrl(rawUrl) {
  const viewUrl = getResumeViewUrl(rawUrl);
  if (!viewUrl || typeof window === "undefined") return "";
  if (viewUrl.includes("drive.google.com")) return viewUrl;
  const absolute = /^https?:\/\//i.test(viewUrl)
    ? viewUrl
    : `${window.location.origin}${viewUrl.startsWith("/") ? "" : "/"}${viewUrl}`;
  if (/^https?:\/\/(localhost|127\.0\.0\.1)/i.test(absolute)) return absolute;
  return `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(absolute)}`;
}
