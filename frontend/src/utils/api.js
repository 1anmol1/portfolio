import { defaultPortfolioData, normalizePortfolioData } from "../data/portfolioData";

const LOCAL_DATA_KEY = "portfolio-cms-local-data-v1";
const PUBLIC_CACHE_KEY = "portfolio-public-cache-v1";
const ADMIN_TOKEN_KEY = "portfolio-admin-token";

export const getCachedPortfolio = () => {
  try {
    const raw = localStorage.getItem(PUBLIC_CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const setCachedPortfolio = (data) => {
  try {
    if (!data) return;
    localStorage.setItem(PUBLIC_CACHE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors (e.g., many inline base64 images)
  }
};

export const getApiBase = () => {
  if (process.env.REACT_APP_API_URL) {
    return process.env.REACT_APP_API_URL.replace(/\/$/, "");
  }
  return process.env.NODE_ENV === "production" ? "" : "http://localhost:5005";
};

export const getStoredToken = () => localStorage.getItem(ADMIN_TOKEN_KEY) || "";
export const setStoredToken = (token) => {
  if (token) localStorage.setItem(ADMIN_TOKEN_KEY, token);
  else localStorage.removeItem(ADMIN_TOKEN_KEY);
};

export const getLocalDraft = () => {
  try {
    const raw = localStorage.getItem(LOCAL_DATA_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export const saveLocalDraft = (data) => {
  try {
    localStorage.setItem(LOCAL_DATA_KEY, JSON.stringify(data));
    return true;
  } catch (err) {
    console.warn("Could not save draft locally (storage full?):", err);
    return false;
  }
};

export const clearLocalDraft = () => {
  localStorage.removeItem(LOCAL_DATA_KEY);
};

export async function checkHealth() {
  try {
    const res = await fetch(`${getApiBase()}/api/health`);
    if (!res.ok) return { reachable: false, dbConnected: false, storageMode: "inline" };
    const json = await res.json();
    return { reachable: true, ...json };
  } catch {
    return { reachable: false, dbConnected: false, storageMode: "inline" };
  }
}

export async function fetchPortfolio() {
  const localDraft = getLocalDraft();
  try {
    const res = await fetch(`${getApiBase()}/api/portfolio`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const dbConnected = Boolean(json?._meta?.dbConnected);
    const meta = json?._meta || { source: "mongodb", dbConnected };

    // If DB is not connected yet and user has edited locally in preview mode, show local edits
    if (!dbConnected && localDraft) {
      return {
        data: normalizePortfolioData(localDraft),
        meta: { source: "local", dbConnected: false },
      };
    }

    return {
      data: normalizePortfolioData(json),
      meta,
    };
  } catch {
    if (localDraft) {
      return {
        data: normalizePortfolioData(localDraft),
        meta: { source: "local", dbConnected: false },
      };
    }
    return {
      data: normalizePortfolioData(defaultPortfolioData),
      meta: { source: "default", dbConnected: false },
    };
  }
}

export async function waitForPortfolio({
  requireLiveServer = process.env.NODE_ENV === "production",
  onAttempt,
  signal,
  maxAttempts = 20,
  retryDelayMs = 3000,
  timeoutMs = 15000,
} = {}) {
  const sleep = (ms) =>
    new Promise((resolve) => {
      const id = setTimeout(resolve, ms);
      if (signal) {
        signal.addEventListener(
          "abort",
          () => {
            clearTimeout(id);
            resolve();
          },
          { once: true }
        );
      }
    });

  let lastError = null;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    if (signal?.aborted) {
      throw new Error("ABORTED");
    }
    if (onAttempt) onAttempt(attempt);

    const controller = new AbortController();
    const abortParent = () => controller.abort();
    if (signal) signal.addEventListener("abort", abortParent, { once: true });
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await fetch(`${getApiBase()}/api/portfolio`, {
        signal: controller.signal,
        cache: "no-store",
      });
      if (!res.ok) {
        lastError = new Error(`Server returned HTTP ${res.status}`);
      } else {
        const json = await res.json();
        const dbConnected = Boolean(json?._meta?.dbConnected);
        const source = json?._meta?.source || (dbConnected ? "mongodb" : "default");
        if (!requireLiveServer || dbConnected || source === "mongodb") {
          return {
            data: normalizePortfolioData(json),
            meta: { source, dbConnected },
          };
        }
        lastError = new Error("Waiting for database connection.");
      }
    } catch (err) {
      if (signal?.aborted) {
        throw new Error("ABORTED");
      }
      lastError = err;
    } finally {
      clearTimeout(timer);
      if (signal) signal.removeEventListener("abort", abortParent);
    }

    if (attempt < maxAttempts) {
      await sleep(retryDelayMs);
    }
  }

  throw lastError || new Error("Unable to reach server.");
}

export async function loginAdmin(username, password) {
  const res = await fetch(`${getApiBase()}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.message || "Invalid username or password.");
  }
  setStoredToken(json.token);
  return json;
}

export async function verifyAdminToken(token) {
  if (!token) return { valid: false };
  try {
    const res = await fetch(`${getApiBase()}/api/auth/verify`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return { valid: false };
    return await res.json();
  } catch {
    return { valid: false, offline: true };
  }
}

export async function fetchActivityLogs(token) {
  if (!token) return [];
  try {
    const res = await fetch(`${getApiBase()}/api/logs`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return [];
    const json = await res.json();
    return Array.isArray(json) ? json : [];
  } catch {
    return [];
  }
}

export async function savePortfolio(data, token, logAction = "SAVE") {
  const cleanPayload = { ...data, _logAction: logAction };
  delete cleanPayload._meta;
  delete cleanPayload._id;
  delete cleanPayload.__v;
  delete cleanPayload.createdAt;
  delete cleanPayload.updatedAt;

  // Always update local copy so preview stays responsive even offline
  try {
    const res = await fetch(`${getApiBase()}/api/portfolio`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(cleanPayload),
    });
    const json = await res.json().catch(() => ({}));
    if (res.status === 401) {
      throw new Error("UNAUTHORIZED");
    }
    if (!res.ok) {
      // Fallback to localStorage when DB isn't connected yet
      if (res.status === 503) {
        saveLocalDraft(cleanPayload);
        return {
          data: normalizePortfolioData(cleanPayload),
          meta: { source: "local", dbConnected: false },
          warning: json.message || "Saved locally. Connect MONGO_URI to persist to MongoDB.",
        };
      }
      throw new Error(json.message || "Failed to save portfolio.");
    }
    clearLocalDraft();
    setCachedPortfolio(json);
    return {
      data: normalizePortfolioData(json),
      meta: json._meta || { source: "mongodb", dbConnected: true },
    };
  } catch (err) {
    if (err.message === "UNAUTHORIZED") throw err;
    saveLocalDraft(cleanPayload);
    return {
      data: normalizePortfolioData(cleanPayload),
      meta: { source: "local", dbConnected: false },
      warning: "Backend unreachable. Changes saved locally in this browser until your database is connected.",
    };
  }
}

// Strict high-quality WebP compression keeping visual clarity intact at small file sizes
export function compressImageToWebp(
  file,
  { maxWidth = 1280, initialQuality = 0.84, minQuality = 0.62, maxBytes = 280 * 1024 } = {}
) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file."));
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";

        let width = img.width;
        let height = img.height;
        const baseScale = Math.min(1, maxWidth / Math.max(width, 1));
        width = Math.max(1, Math.round(width * baseScale));
        height = Math.max(1, Math.round(height * baseScale));

        const estimateBytes = (dataUrl) => {
          const base64 = dataUrl.split(",")[1] || "";
          return Math.floor((base64.length * 3) / 4);
        };

        let result = "";
        let finalBytes = 0;
        let quality = initialQuality;

        for (let attempt = 0; attempt < 8; attempt++) {
          canvas.width = width;
          canvas.height = height;
          ctx.clearRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);

          result = canvas.toDataURL("image/webp", quality);
          if (!result.startsWith("data:image/webp")) {
            reject(new Error("Your browser does not support WebP encoding."));
            return;
          }

          finalBytes = estimateBytes(result);
          if (finalBytes <= maxBytes) break;

          if (quality > minQuality) {
            quality = Math.max(minQuality, Number((quality - 0.08).toFixed(2)));
          } else {
            width = Math.max(540, Math.round(width * 0.85));
            height = Math.max(360, Math.round(height * 0.85));
          }
        }

        resolve({
          dataUrl: result,
          originalBytes: file.size || finalBytes,
          compressedBytes: finalBytes,
          format: "webp",
        });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export function safeHref(url) {
  if (!url || typeof url !== "string") return "";
  const trimmed = url.trim();
  if (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("mailto:") ||
    trimmed.startsWith("tel:") ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("#")
  ) {
    return trimmed;
  }
  return "";
}

export async function uploadResumePdf(file, token = "") {
  if (!file || file.type !== "application/pdf") {
    throw new Error("Please select a valid PDF file.");
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error("Resume PDF must be smaller than 10 MB.");
  }

  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read PDF file."));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });

  const res = await fetch(`${getApiBase()}/api/upload-resume`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({
      dataUrl,
      filename: file.name || "Anmol_Patil_Resume.pdf",
    }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.message || "Failed to upload resume PDF.");
  }
  return json;
}

export async function uploadImage(file, folder = "portfolio", token = "") {
  const { dataUrl, originalBytes, compressedBytes } = await compressImageToWebp(file);
  const webpFilename =
    (file.name || "image")
      .replace(/\.[^.]+$/, "")
      .replace(/[^a-zA-Z0-9_-]/g, "-")
      .slice(0, 48) + ".webp";

  let res;
  try {
    res = await fetch(`${getApiBase()}/api/upload`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        dataUrl,
        filename: webpFilename,
        folder,
      }),
    });
  } catch {
    return {
      url: dataUrl,
      storage: "inline",
      format: "webp",
      originalBytes,
      compressedBytes,
    };
  }

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) {
      throw new Error("Admin session expired. Please sign in again and re-upload.");
    }
    throw new Error(json.message || `Image upload failed (HTTP ${res.status}).`);
  }
  return {
    url: json.url || dataUrl,
    storage: json.storage || "inline",
    format: "webp",
    originalBytes,
    compressedBytes,
  };
}
