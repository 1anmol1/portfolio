import React, { useContext, useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BarChart3,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Database,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FolderGit2,
  GraduationCap,
  History,
  Layers,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Moon,
  Plus,
  Save,
  Sun,
  Trash2,
  Trophy,
  Upload,
  User,
  Wrench,
} from "lucide-react";
import { PortfolioContext, ThemeContext } from "../App";
import { makeId, normalizePortfolioData } from "../data/portfolioData";
import {
  checkHealth,
  fetchActivityLogs,
  getStoredToken,
  loginAdmin,
  savePortfolio,
  setStoredToken,
  verifyAdminToken,
} from "../utils/api";
import { ICON_OPTIONS } from "../utils/iconMap";
import { getCleanImageAlt } from "../utils/imageAlt";
import AdminMediaUploader from "../components/admin/AdminMediaUploader";
import {
  CustomFieldsEditor,
  ResumeUploader,
  StringListEditor,
  TagsEditor,
} from "../components/admin/AdminEditors";
import SectionsTab from "../components/admin/SectionsTab";
import "../styles/Admin.css";

const TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "profile", label: "Profile & Hero", icon: User },
  { id: "sections", label: "Sections & Navbar", icon: Layers },
  { id: "stats", label: "Stats & Numbers", icon: BarChart3 },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "projects", label: "Projects", icon: FolderGit2 },
  { id: "skills", label: "Skills", icon: Wrench },
  { id: "achievements", label: "Achievements", icon: Trophy },
  { id: "contact", label: "Contact & Footer", icon: Mail },
  { id: "logs", label: "Activity Logs", icon: History },
];

export default function Admin() {
  const { portfolioData, setPortfolioData, dbMeta, setDbMeta } = useContext(PortfolioContext);
  const { theme, toggleTheme } = useContext(ThemeContext);

  const [token, setToken] = useState(getStoredToken);
  const [authed, setAuthed] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [health, setHealth] = useState({ reachable: false, dbConnected: false, storageMode: "unavailable" });

  const [activeTab, setActiveTab] = useState("overview");
  const [draft, setDraft] = useState(() => JSON.parse(JSON.stringify(portfolioData)));
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [logs, setLogs] = useState([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [toast, setToast] = useState(null);
  const importRef = useRef(null);

  const loadLogs = async (authToken = token) => {
    if (!authToken) return;
    setLoadingLogs(true);
    const list = await fetchActivityLogs(authToken);
    setLogs(list);
    setLoadingLogs(false);
  };

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3800);
  };

  useEffect(() => {
    let alive = true;
    async function init() {
      const h = await checkHealth();
      if (alive) setHealth(h);
      const savedToken = getStoredToken();
      if (savedToken) {
        const check = await verifyAdminToken(savedToken);
        if (alive && check.valid) setAuthed(true);
        else if (alive) {
          setStoredToken("");
          setToken("");
        }
      }
      if (alive) setCheckingAuth(false);
    }
    init();
  return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!dirty) {
      setDraft(JSON.parse(JSON.stringify(portfolioData)));
    }
  }, [portfolioData, dirty]);

  useEffect(() => {
    if (authed && activeTab === "logs") {
      loadLogs();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authed, activeTab]);

  const updateDraft = (patch) => {
    setDraft((prev) => ({ ...prev, ...patch }));
    setDirty(true);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    if (health.reachable) {
      try {
        const res = await loginAdmin(username, password);
        setToken(res.token);
        setAuthed(true);
        setUsername("");
        setPassword("");
      } catch (err) {
        setLoginError(err.message || "Invalid username or password.");
      }
    } else {
      setLoginError("Backend server is not reachable. Start the backend server to sign in.");
    }
  };

  const handleLogout = () => {
    setStoredToken("");
    setToken("");
    setAuthed(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const normalized = normalizePortfolioData(draft);
      const res = await savePortfolio(normalized, token);
      setPortfolioData(res.data);
      setDbMeta(res.meta);
      setDraft(JSON.parse(JSON.stringify(res.data)));
      setDirty(false);
      showToast("All changes saved and published directly to MongoDB!", "success");
      loadLogs();
    } catch (err) {
      if (err.message === "UNAUTHORIZED") {
        handleLogout();
        setLoginError("Session expired. Please sign in again.");
      } else {
        showToast(err.message || "Save failed.", "error");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Backup JSON downloaded.");
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsedRaw = JSON.parse(String(reader.result));
        const unwrapped =
          parsedRaw && typeof parsedRaw === "object" && parsedRaw.data && typeof parsedRaw.data === "object" && !parsedRaw.projects
            ? parsedRaw.data
            : parsedRaw;

        if (!unwrapped || typeof unwrapped !== "object" || Array.isArray(unwrapped)) {
          showToast("Invalid backup JSON structure. Expected a portfolio object.", "error");
          return;
        }

        // Strip MongoDB immutable/meta fields cleanly before normalizing and publishing
        const cleaned = { ...unwrapped };
        delete cleaned._id;
        delete cleaned.__v;
        delete cleaned._meta;
        delete cleaned.createdAt;
        delete cleaned.updatedAt;

        const normalized = normalizePortfolioData(cleaned);
        setDraft(normalized);
        setSaving(true);
        try {
          const res = await savePortfolio(normalized, token, "IMPORT_JSON");
          setPortfolioData(res.data);
          setDbMeta(res.meta);
          setDraft(JSON.parse(JSON.stringify(res.data)));
          setDirty(false);
          showToast("Backup JSON imported and published directly to MongoDB!", "success");
          loadLogs();
        } catch (err) {
          if (err.message === "UNAUTHORIZED") {
            handleLogout();
            setLoginError("Session expired. Please sign in again.");
          } else {
            setDirty(true);
            showToast(err.message || "Loaded JSON into draft, but failed to publish.", "error");
          }
        } finally {
          setSaving(false);
        }
      } catch (parseErr) {
        showToast(`Could not read JSON file: ${parseErr.message}`, "error");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const calculateExperienceYears = () => {
    const parseMY = (str) => {
      if (!str) return null;
      const clean = str.trim().toLowerCase();
      if (clean === "present" || clean === "current" || clean === "now") {
        const now = new Date();
        return now.getFullYear() * 12 + now.getMonth() + 1;
      }
      const m = clean.match(/(\d{1,2})\s*\/\s*(\d{4})/);
      if (m) return parseInt(m[2], 10) * 12 + parseInt(m[1], 10);
      const y = clean.match(/\b(20\d{2})\b/);
      if (y) return parseInt(y[1], 10) * 12 + 1;
      return null;
    };

    const intervals = (draft.experience || [])
      .filter((e) => e.visible !== false && e.duration)
      .map((e) => {
        const parts = e.duration.split(/\s*(?:-|–|to)\s*/i);
        const start = parseMY(parts[0]);
        const end = parseMY(parts[1] || "present");
        return start && end && end >= start ? [start, end] : null;
      })
      .filter(Boolean)
      .sort((a, b) => a[0] - b[0]);

    if (intervals.length === 0) return "0.0";

    const merged = [intervals[0]];
    for (let i = 1; i < intervals.length; i++) {
      const last = merged[merged.length - 1];
      if (intervals[i][0] <= last[1]) {
        last[1] = Math.max(last[1], intervals[i][1]);
      } else {
        merged.push(intervals[i]);
      }
    }
    const totalMonths = merged.reduce((sum, [s, e]) => sum + (e - s + 1), 0);
  return (totalMonths / 12).toFixed(1);
  };

  // Array helpers
  const moveArrayItem = (key, idx, dir) => {
    const list = [...(draft[key] || [])];
    const target = idx + dir;
    if (target < 0 || target >= list.length) return;
    [list[idx], list[target]] = [list[target], list[idx]];
    updateDraft({ [key]: list });
  };

  const updateArrayItem = (key, id, patch) => {
    updateDraft({
      [key]: (draft[key] || []).map((item) => (item.id === id ? { ...item, ...patch } : item)),
    });
  };

  const deleteArrayItem = (key, id) => {
    updateDraft({
      [key]: (draft[key] || []).filter((item) => item.id !== id),
    });
  };

  if (checkingAuth) {
  return (
      <div className="app-loader">
        <div className="app-loader-spinner" />
        <span>Opening Admin CMS...</span>
      </div>
    );
  }

  if (!authed) {
  return (
      <div className="admin-login-page">
        <div className="admin-login-card">
          <div className="admin-login-icon">
            <Lock size={22} />
          </div>
          <h1>Portfolio Admin CMS</h1>
          <p className="admin-login-sub">
            Sign in to edit every number, email, phone, photo slideshow, project, achievement, section, and navbar link.
          </p>

          {loginError && <div className="admin-error-box">{loginError}</div>}

          <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div className="admin-field">
              <label htmlFor="admin-user">Username</label>
              <input
                id="admin-user"
                type="text"
                className="admin-input"
                placeholder="Enter admin username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                required
                autoFocus
              />
            </div>

            <div className="admin-field">
              <label htmlFor="admin-pw">Password</label>
              <input
                id="admin-pw"
                type="password"
                className="admin-input"
                placeholder="Enter admin password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            <button type="submit" className="admin-btn admin-btn-primary" style={{ padding: "11px 16px" }}>
              Sign In to Admin Panel
            </button>
          </form>

          <div className="admin-login-hint">
            <strong>Status:</strong>{" "}
            {health.dbConnected
              ? "Database connected and ready."
              : health.reachable
              ? "Backend online without database connection."
              : "Backend server offline."}
          </div>

          <div style={{ marginTop: 16, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Link to="/" style={{ fontSize: "0.84rem", color: "var(--accent)", display: "inline-flex", alignItems: "center", gap: 5 }}>
              <ArrowLeft size={14} /> Back to Portfolio
            </Link>
            <button type="button" className="admin-icon-btn" onClick={toggleTheme} title="Toggle theme">
              {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const getTabCount = (id) => {
    if (id === "projects") return (draft.projects || []).length;
    if (id === "achievements") return (draft.achievements || []).length;
    if (id === "education") return (draft.education || []).length;
    if (id === "experience") return (draft.experience || []).length;
    if (id === "stats") return (draft.stats || []).length;
    if (id === "skills") return (draft.skillGroups || []).length;
    if (id === "sections") return (draft.sections || []).length;
    return null;
  };

  const getAllExistingPhotos = () => {
    const seen = new Set();
    const list = [];
    const push = (url, label) => {
      if (!url || typeof url !== "string") return;
      const clean = url.trim();
      if (!clean || seen.has(clean)) return;
      seen.add(clean);
      list.push({ url: clean, label: label || "Photo" });
    };

    Object.entries(draft.sectionPhotos || {}).forEach(([secKey, photo]) => {
      const secLabel = secKey.charAt(0).toUpperCase() + secKey.slice(1);
      if (photo?.url) push(photo.url, getCleanImageAlt(photo.caption, secLabel, 0));
      if (Array.isArray(photo?.images)) {
        photo.images.forEach((img, idx) =>
          push(img?.url, getCleanImageAlt(img?.title || img?.caption, secLabel, idx))
        );
      }
    });
    (draft.projects || []).forEach((p) => {
      if (p.image) push(p.image, getCleanImageAlt("", p.name || "Project", 0));
      (p.images || []).forEach((img, i) =>
        push(img.url, getCleanImageAlt(img.title || img.caption, p.name || "Project", i))
      );
    });
    (draft.achievements || []).forEach((a) => {
      (a.images || []).forEach((img, i) =>
        push(img.url, getCleanImageAlt(img.title || img.caption, a.title || "Achievement", i))
      );
    });
    (draft.education || []).forEach((e) => {
      (e.images || []).forEach((img, i) =>
        push(img.url, getCleanImageAlt(img.title || img.caption, e.school || "Education", i))
      );
    });
    (draft.experience || []).forEach((e) => {
      (e.images || []).forEach((img, i) =>
        push(img.url, getCleanImageAlt(img.title || img.caption, e.company || "Experience", i))
      );
    });
    (draft.customSections || []).forEach((cs) => {
      (cs.items || []).forEach((it) => {
        (it.images || []).forEach((img, i) =>
          push(img.url, getCleanImageAlt(img.title || img.caption, it.title || cs.label || "Gallery", i))
        );
      });
    });
    return list;
  };

  const existingPhotos = getAllExistingPhotos();

  const removePhotoEverywhere = (targetUrl) => {
    if (!targetUrl) return;
    const filterList = (arr) =>
      Array.isArray(arr) ? arr.filter((img) => (typeof img === "string" ? img : img?.url) !== targetUrl) : [];

    const nextSectionPhotos = { ...(draft.sectionPhotos || {}) };
    Object.keys(nextSectionPhotos).forEach((secKey) => {
      const sp = nextSectionPhotos[secKey];
      if (!sp || typeof sp !== "object") return;
      const nextImages = Array.isArray(sp.images) ? filterList(sp.images) : sp.images;
      const nextUrl =
        sp.url === targetUrl
          ? (Array.isArray(nextImages) ? nextImages[0]?.url || "" : "")
          : sp.url;
      nextSectionPhotos[secKey] = {
        ...sp,
        ...(Array.isArray(sp.images) ? { images: nextImages } : {}),
        url: nextUrl,
      };
    });

    const cleanCollection = (arr) =>
      (Array.isArray(arr) ? arr : []).map((item) => {
        const nextImages = filterList(item.images);
        const hadInImage = item.image === targetUrl;
        const hadInImages = (item.images || []).length !== nextImages.length;
        if (!hadInImage && !hadInImages) return item;
        return {
          ...item,
          images: nextImages,
          image: hadInImage ? nextImages[0]?.url || "" : item.image,
        };
      });

    updateDraft({
      sectionPhotos: nextSectionPhotos,
      projects: cleanCollection(draft.projects),
      achievements: cleanCollection(draft.achievements),
      education: cleanCollection(draft.education),
      experience: cleanCollection(draft.experience),
      customSections: (draft.customSections || []).map((cs) => ({
        ...cs,
        items: cleanCollection(cs.items),
      })),
    });
    showToast("Image removed from draft. Click Save & Publish to delete from MongoDB.");
  };

  const handleAdminUnderlineShortcut = (e) => {
    if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "u") return;
    const el = e.target;
    if (!el || (el.tagName !== "INPUT" && el.tagName !== "TEXTAREA")) return;
    if (el.tagName === "INPUT" && el.type && !["text", "search"].includes(el.type)) return;
    if (typeof el.selectionStart !== "number" || typeof el.selectionEnd !== "number") return;

    e.preventDefault();
    const val = el.value || "";
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = val.slice(start, end);

    let nextValue;
    let nextStart;
    let nextEnd;
    if (selected.startsWith("<u>") && selected.endsWith("</u>") && selected.length >= 7) {
      const unwrapped = selected.slice(3, -4);
      nextValue = val.slice(0, start) + unwrapped + val.slice(end);
      nextStart = start;
      nextEnd = start + unwrapped.length;
    } else if (start === end) {
      nextValue = val.slice(0, start) + "<u>text</u>" + val.slice(end);
      nextStart = start + 3;
      nextEnd = start + 7;
    } else {
      nextValue = val.slice(0, start) + `<u>${selected}</u>` + val.slice(end);
      nextStart = start + 3;
      nextEnd = end + 3;
    }

    const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
    const nativeSetter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
    if (nativeSetter) {
      nativeSetter.call(el, nextValue);
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }
    requestAnimationFrame(() => {
      try {
        el.focus();
        el.setSelectionRange(nextStart, nextEnd);
      } catch {
        // ignore
      }
    });
  };

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div className="admin-topbar-left">
          <Link to="/" className="admin-icon-btn" title="Back to Portfolio">
            <ArrowLeft size={16} />
          </Link>
          <span className="admin-brand">Portfolio Admin</span>
          <span className={`admin-status-pill ${dbMeta?.dbConnected || health.dbConnected ? "is-connected" : "is-local"}`}>
            <Database size={12} />
            {dbMeta?.dbConnected || health.dbConnected ? "MongoDB Connected" : "Local Preview Mode"}
          </span>
        </div>

        <div className="admin-topbar-actions">
          <button type="button" className="admin-icon-btn" onClick={toggleTheme} title="Toggle theme">
            {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
          </button>
          <Link to="/" className="admin-btn admin-btn-sm">
            <ExternalLink size={13} /> View Site
          </Link>
          <button
            type="button"
            className="admin-btn admin-btn-primary"
            onClick={handleSave}
            disabled={saving}
          >
            <Save size={14} />
            {saving ? "Saving..." : dirty ? "Save & Publish *" : "Saved"}
          </button>
          <button type="button" className="admin-icon-btn" onClick={handleLogout} title="Log out">
            <LogOut size={15} />
          </button>
        </div>
      </header>

      <div className="admin-body">
        <aside className="admin-sidebar">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const count = getTabCount(tab.id);
  return (
              <button
                key={tab.id}
                type="button"
                className={`admin-tab-btn ${activeTab === tab.id ? "active" : ""}`}
                onClick={() => {
                  setActiveTab(tab.id);
                  setExpandedId(null);
                  setSearchQuery("");
                }}
              >
                <span className="admin-tab-btn-inner">
                  <Icon size={16} />
                  {tab.label}
                </span>
                {count !== null && <span className="admin-tab-count">{count}</span>}
              </button>
            );
          })}
        </aside>

        <main className="admin-main" onKeyDownCapture={handleAdminUnderlineShortcut}>
          <div className="admin-banner info" style={{ marginBottom: 16 }}>
            <span>
              <strong>Tip:</strong> Select any text inside a description or highlight field and press <code>Ctrl+U</code> (or <code>Cmd+U</code> on Mac) to add a sharp left-to-right scroll underline (<code>&lt;u&gt;...&lt;/u&gt;</code>).
            </span>
          </div>
          {!health.dbConnected && (
            <div className="admin-banner warning">
              <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <div>
                <strong>Database not connected yet.</strong> All edits are currently saved in this browser preview so you can configure everything right away. Once you connect MongoDB (<code>MONGO_URI</code>) and click <strong>Save & Publish</strong>, all data persists directly to your database.
              </div>
            </div>
          )}

          {health.defaultPasswordWarning && health.reachable && (
            <div className="admin-banner info">
              <Lock size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                Using temporary default admin password. Set <code>ADMIN_PASSWORD</code> in your backend environment variables before production deployment.
              </div>
            </div>
          )}

          {/* ===================== OVERVIEW ===================== */}
          {activeTab === "overview" && (
            <div>
              <div className="admin-section-header">
                <div>
                  <h2>Admin Dashboard</h2>
                  <p>Everything shown on your live portfolio is editable here. Click any tab on the left to modify content, upload photos, or add sections.</p>
                </div>
              </div>

              <div className="admin-stats-row">
                <div className="admin-stat-box">
                  <strong>{(draft.projects || []).length}</strong>
                  <span>Projects</span>
                </div>
                <div className="admin-stat-box">
                  <strong>{(draft.achievements || []).length}</strong>
                  <span>Achievements</span>
                </div>
                <div className="admin-stat-box">
                  <strong>{(draft.experience || []).length}</strong>
                  <span>Experience Roles</span>
                </div>
                <div className="admin-stat-box">
                  <strong>{(draft.education || []).length}</strong>
                  <span>Education Entries</span>
                </div>
                <div className="admin-stat-box">
                  <strong>{(draft.skillGroups || []).reduce((acc, g) => acc + (g.items || []).length, 0)}</strong>
                  <span>Skills Listed</span>
                </div>
                <div className="admin-stat-box">
                  <strong>{(draft.customSections || []).length}</strong>
                  <span>Custom Sections</span>
                </div>
              </div>

              <ResumeUploader
                resumeUrl={draft.contact?.resume || ""}
                token={token}
                onChange={(url) => {
                  updateDraft({ contact: { ...(draft.contact || {}), resume: url } });
                  setPortfolioData((prev) => ({
                    ...prev,
                    contact: { ...(prev.contact || {}), resume: url },
                  }));
                }}
              />

              <div className="admin-card">
                <div className="admin-card-header">
                  <div className="admin-card-title">Backup, Restore & Storage</div>
                </div>
                <p style={{ fontSize: "0.88rem", color: "var(--text-2)", marginBottom: 14 }}>
                  Image storage mode:{" "}
                  <strong>
                    {health.storageMode === "cloudinary"
                      ? "Cloudinary CDN"
                      : health.storageMode === "mongodb"
                        ? "MongoDB Persistent Storage (/api/images)"
                        : "Unavailable (connect MongoDB)"}
                  </strong>
                  . All edits and uploads write directly to MongoDB with no local saves.
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                  <button type="button" className="admin-btn" onClick={handleExport}>
                    <Download size={14} /> Export Backup JSON
                  </button>
                  <input
                    ref={importRef}
                    type="file"
                    accept="application/json"
                    style={{ display: "none" }}
                    onChange={handleImport}
                  />
                  <button type="button" className="admin-btn" onClick={() => importRef.current?.click()}>
                    <Upload size={14} /> Import JSON
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ===================== PROFILE & HERO ===================== */}
          {activeTab === "profile" && (
            <div>
              <div className="admin-section-header">
                <div>
                  <h2>Profile & Hero</h2>
                  <p>Customize identity, AI/ML summary, theme default, and your hero or about photos.</p>
                </div>
              </div>

              <div className="admin-card">
                <div className="admin-form-grid">
                  <div className="admin-field">
                    <label>Full Name</label>
                    <input className="admin-input" value={draft.name || ""} onChange={(e) => updateDraft({ name: e.target.value })} />
                  </div>
                  <div className="admin-field">
                    <label>Brand Text (Navbar)</label>
                    <input className="admin-input" value={draft.brandText || ""} onChange={(e) => updateDraft({ brandText: e.target.value })} />
                  </div>
                  <div className="admin-field">
                    <label>Professional Title</label>
                    <input className="admin-input" value={draft.title || ""} onChange={(e) => updateDraft({ title: e.target.value })} />
                  </div>
                  <div className="admin-field">
                    <label>Current Role Pill</label>
                    <input className="admin-input" value={draft.role || ""} onChange={(e) => updateDraft({ role: e.target.value })} />
                  </div>
                  <div className="admin-field">
                    <label>Browser Tab Title</label>
                    <input className="admin-input" value={draft.siteTitle || ""} onChange={(e) => updateDraft({ siteTitle: e.target.value })} />
                  </div>
                  <div className="admin-field">
                    <label>Default Theme (New Visitors)</label>
                    <select className="admin-select" value={draft.defaultTheme || "light"} onChange={(e) => updateDraft({ defaultTheme: e.target.value })}>
                      <option value="light">Light Mode (Default)</option>
                      <option value="dark">Dark Mode</option>
                    </select>
                  </div>
                  <div className="admin-field">
                    <label>Availability Badge (comma-separated words flip one by one)</label>
                    <input className="admin-input" value={draft.availabilityBadge || ""} onChange={(e) => updateDraft({ availabilityBadge: e.target.value })} />
                  </div>
                  <div className="admin-field">
                    <label>Current Location</label>
                    <input
                      className="admin-input"
                      placeholder="e.g. Pune, Maharashtra, India"
                      value={draft.location ?? ""}
                      onChange={(e) =>
                        updateDraft({
                          location: e.target.value,
                          contact: { ...(draft.contact || {}), location: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div className="admin-field span-2">
                    <label>Hero Tagline</label>
                    <input className="admin-input" value={draft.tagline || ""} onChange={(e) => updateDraft({ tagline: e.target.value })} />
                  </div>
                  <div className="admin-field span-2">
                    <label>Hero Summary</label>
                    <textarea className="admin-textarea" rows={4} value={draft.summary || ""} onChange={(e) => updateDraft({ summary: e.target.value })} />
                  </div>
                  <div className="admin-field span-2">
                    <label>About Section Bio</label>
                    <textarea className="admin-textarea" rows={4} value={draft.about || ""} onChange={(e) => updateDraft({ about: e.target.value })} />
                  </div>
                  <div className="admin-field span-2" style={{ flexDirection: "row", gap: 22, flexWrap: "wrap", paddingTop: 6 }}>
                    <label className="admin-checkbox-row">
                      <input
                        type="checkbox"
                        checked={draft.enableTitleUnderlines !== false}
                        onChange={(e) => updateDraft({ enableTitleUnderlines: e.target.checked })}
                      />
                      Show full-width underlines below section titles
                    </label>
                    <label className="admin-checkbox-row">
                      <input
                        type="checkbox"
                        checked={draft.enableUnderlines !== false}
                        onChange={(e) => updateDraft({ enableUnderlines: e.target.checked })}
                      />
                      Enable description underlines (Ctrl+U / Cmd+U)
                    </label>
                  </div>
                </div>
              </div>

              <div className="admin-card">
                <div className="admin-card-title" style={{ marginBottom: 14 }}>Hero Photos (Auto-Rotating Slideshow)</div>
                {(() => {
                  const heroPhoto = draft.sectionPhotos?.hero || {};
                  const heroGallery =
                    Array.isArray(heroPhoto.images) && heroPhoto.images.length > 0
                      ? heroPhoto.images
                      : heroPhoto.url
                      ? [{ url: heroPhoto.url, title: heroPhoto.caption || "", description: "", caption: heroPhoto.caption || "" }]
                      : [];
                  const updateHeroGallery = (nextImages) => {
                    updateDraft({
                      sectionPhotos: {
                        ...(draft.sectionPhotos || {}),
                        hero: {
                          ...heroPhoto,
                          images: nextImages,
                          url: nextImages[0]?.url || "",
                          visible: nextImages.length > 0 ? heroPhoto.visible !== false : false,
                        },
                      },
                    });
                  };
                  return (
                    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                      <label className="admin-checkbox-row">
                        <input
                          type="checkbox"
                          checked={heroPhoto.visible !== false}
                          onChange={(e) =>
                            updateDraft({
                              sectionPhotos: {
                                ...(draft.sectionPhotos || {}),
                                hero: { ...heroPhoto, visible: e.target.checked },
                              },
                            })
                          }
                        />
                        Show Hero photo slideshow
                      </label>

                      <AdminMediaUploader
                        images={heroGallery}
                        onChange={updateHeroGallery}
                        folder="hero"
                        token={token}
                        multiple={true}
                        label="Hero Photos (Changes automatically every 2.6s, no border)"
                      />

                      {existingPhotos.length > 0 && (
                        <div>
                          <div style={{ fontSize: "0.76rem", color: "var(--text-3)", marginBottom: 6 }}>
                            Click any existing photo to add it to the Hero rotation:
                          </div>
                          <div className="existing-photo-grid">
                            {existingPhotos.map((p) => {
                              const alreadyAdded = heroGallery.some((g) => g.url === p.url);
                              return (
                                <div className="existing-photo-tile" key={p.url}>
                                  <button
                                    type="button"
                                    className={`existing-photo-option ${alreadyAdded ? "is-selected" : ""}`}
                                    onClick={() => {
                                      if (alreadyAdded) return;
                                      updateHeroGallery([
                                        ...heroGallery,
                                        { url: p.url, title: p.label, description: "", caption: p.label },
                                      ]);
                                    }}
                                    title={alreadyAdded ? "Already in Hero rotation" : `Add ${p.label}`}
                                  >
                                    <img src={p.url} alt={p.label} />
                                    <span>{alreadyAdded ? "Added" : p.label}</span>
                                  </button>
                                  <button
                                    type="button"
                                    className="existing-photo-delete-btn"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      removePhotoEverywhere(p.url);
                                    }}
                                    title="Delete this image everywhere (click Save & Publish to apply)"
                                    aria-label={`Delete ${p.label}`}
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>

              <div className="admin-card">
                <div className="admin-card-title" style={{ marginBottom: 10 }}>About Sliding Reel / Slideshow Photos</div>
                <p style={{ fontSize: "0.78rem", color: "var(--text-3)", marginBottom: 12 }}>
                  Upload dedicated WebP photos for the right-to-left sliding reel below About, or pick from already uploaded images.
                </p>
                {(() => {
                  const aboutPhoto = draft.sectionPhotos?.about || {};
                  const aboutGallery =
                    Array.isArray(aboutPhoto.images) && aboutPhoto.images.length > 0
                      ? aboutPhoto.images
                      : aboutPhoto.url
                      ? [{ url: aboutPhoto.url, title: aboutPhoto.caption || "", description: "", caption: aboutPhoto.caption || "" }]
                      : [];
                  const updateAboutGallery = (nextImages) => {
                    updateDraft({
                      sectionPhotos: {
                        ...(draft.sectionPhotos || {}),
                        about: {
                          ...aboutPhoto,
                          images: nextImages,
                          url: nextImages[0]?.url || "",
                          visible: nextImages.length > 0 ? true : aboutPhoto.visible !== false,
                        },
                      },
                    });
                  };
                  return (
                    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                      <label className="admin-checkbox-row">
                        <input
                          type="checkbox"
                          checked={aboutPhoto.visible !== false}
                          onChange={(e) =>
                            updateDraft({
                              sectionPhotos: {
                                ...(draft.sectionPhotos || {}),
                                about: { ...aboutPhoto, visible: e.target.checked },
                              },
                            })
                          }
                        />
                        Show custom About reel photos
                      </label>

                      <label className="admin-checkbox-row">
                        <input
                          type="checkbox"
                          checked={aboutPhoto.includePortfolioPhotos === true}
                          onChange={(e) =>
                            updateDraft({
                              sectionPhotos: {
                                ...(draft.sectionPhotos || {}),
                                about: { ...aboutPhoto, includePortfolioPhotos: e.target.checked },
                              },
                            })
                          }
                        />
                        Optionally also auto-include project, achievement, experience & education photos
                      </label>

                      <AdminMediaUploader
                        images={aboutGallery}
                        onChange={updateAboutGallery}
                        folder="about-reel"
                        token={token}
                        multiple={true}
                        label="About Sliding Reel Images (Auto WebP)"
                      />

                      {existingPhotos.length > 0 && (
                        <div>
                          <div style={{ fontSize: "0.76rem", color: "var(--text-3)", marginBottom: 6 }}>
                            Click any existing photo to add it to the About sliding reel:
                          </div>
                          <div className="existing-photo-grid">
                            {existingPhotos.map((p) => {
                              const alreadyAdded = aboutGallery.some((g) => g.url === p.url);
                              return (
                                <div className="existing-photo-tile" key={`about-pick-${p.url}`}>
                                  <button
                                    type="button"
                                    className={`existing-photo-option ${alreadyAdded ? "is-selected" : ""}`}
                                    onClick={() => {
                                      if (alreadyAdded) return;
                                      updateAboutGallery([
                                        ...aboutGallery,
                                        { url: p.url, title: p.label, description: "", caption: p.label },
                                      ]);
                                    }}
                                    title={alreadyAdded ? "Already in About reel" : `Add ${p.label}`}
                                  >
                                    <img src={p.url} alt={p.label} />
                                    <span>{alreadyAdded ? "Added" : p.label}</span>
                                  </button>
                                  <button
                                    type="button"
                                    className="existing-photo-delete-btn"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      removePhotoEverywhere(p.url);
                                    }}
                                    title="Delete this image everywhere (click Save & Publish to apply)"
                                    aria-label={`Delete ${p.label}`}
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            </div>
          )}

          {/* ===================== SECTIONS & NAVBAR ===================== */}
          {activeTab === "sections" && (
            <SectionsTab draft={draft} updateDraft={updateDraft} token={token} existingPhotos={existingPhotos} />
          )}

          {/* ===================== STATS ===================== */}
          {activeTab === "stats" && (
            <div>
              <div className="admin-section-header">
                <div>
                  <h2>Stats & Numbers</h2>
                  <p>Enter any exact or decimal values (for example: <code>1.5 yrs</code>, <code>1.2</code>, <code>0.8</code>, <code>8.51</code>, or <code>12+</code>). Reorder, hide, add, or remove metrics shown in Hero and About.</p>
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="admin-btn"
                    onClick={() => {
                      const yrs = calculateExperienceYears();
                      const formatted = `${yrs} yrs`;
                      const hasExpStat = (draft.stats || []).some((s) =>
                        /exp/i.test(s.label || "")
                      );
                      if (hasExpStat) {
                        updateDraft({
                          stats: (draft.stats || []).map((s) =>
                            /exp/i.test(s.label || "") ? { ...s, value: formatted } : s
                          ),
                        });
                      } else {
                        updateDraft({
                          stats: [
                            ...(draft.stats || []),
                            { id: makeId("stat"), value: formatted, label: "Industry Exp", visible: true },
                          ],
                        });
                      }
                      showToast(`Calculated ${formatted} from your experience dates (click Save & Publish).`);
                    }}
                  >
                    Auto-calc Exp ({calculateExperienceYears()} yrs)
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn-primary"
                    onClick={() =>
                      updateDraft({
                        stats: [...(draft.stats || []), { id: makeId("stat"), value: "1.0", label: "New Stat", visible: true }],
                      })
                    }
                  >
                    <Plus size={14} /> Add Stat
                  </button>
                </div>
              </div>
              {(draft.stats || []).map((stat, idx) => (
                <div className={`admin-item-card ${stat.visible === false ? "is-hidden-item" : ""}`} key={stat.id} style={{ padding: 14 }}>
                  <div className="admin-form-grid cols-3" style={{ alignItems: "end" }}>
                    <div className="admin-field">
                      <label>Number / Decimal Value</label>
                      <input
                        className="admin-input"
                        placeholder="e.g. 1.5 yrs, 1.2, 8.51"
                        value={stat.value}
                        onChange={(e) => updateArrayItem("stats", stat.id, { value: e.target.value })}
                      />
                    </div>
                    <div className="admin-field">
                      <label>Label</label>
                      <input className="admin-input" value={stat.label} onChange={(e) => updateArrayItem("stats", stat.id, { label: e.target.value })} />
                    </div>
                    <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                      <button type="button" className="admin-icon-btn" disabled={idx === 0} onClick={() => moveArrayItem("stats", idx, -1)}><ArrowUp size={14} /></button>
                      <button type="button" className="admin-icon-btn" disabled={idx === (draft.stats || []).length - 1} onClick={() => moveArrayItem("stats", idx, 1)}><ArrowDown size={14} /></button>
                      <button type="button" className="admin-icon-btn" onClick={() => updateArrayItem("stats", stat.id, { visible: stat.visible === false })}>
                        {stat.visible === false ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                      <button type="button" className="admin-icon-btn is-danger" onClick={() => deleteArrayItem("stats", stat.id)}><Trash2 size={14} /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ===================== EDUCATION ===================== */}
          {activeTab === "education" && (
            <div>
              <div className="admin-section-header">
                <div>
                  <h2>Education</h2>
                  <p>Every college or school is clickable on the live site with its own photos, slideshow, description, and custom fields.</p>
                </div>
                <button
                  type="button"
                  className="admin-btn admin-btn-primary"
                  onClick={() => {
                    const id = makeId("edu");
                    updateDraft({
                      education: [
                        ...(draft.education || []),
                        {
                          id,
                          school: "New College / School",
                          degree: "",
                          duration: "",
                          location: "",
                          score: "",
                          website: "",
                          description: "",
                          highlights: [],
                          tags: [],
                          images: [],
                          customFields: [],
                          visible: true,
                        },
                      ],
                    });
                    setExpandedId(id);
                  }}
                >
                  <Plus size={14} /> Add Education
                </button>
              </div>
              {(draft.education || []).map((edu, idx) => {
                const open = expandedId === edu.id;
  return (
                  <div className={`admin-item-card ${edu.visible === false ? "is-hidden-item" : ""}`} key={edu.id}>
                    <div className="admin-item-summary" onClick={() => setExpandedId(open ? null : edu.id)}>
                      <div className="admin-item-summary-left">
                        {edu.images?.[0]?.url && <img className="admin-item-thumb" src={edu.images[0].url} alt="" />}
                        <div>
                          <div className="admin-item-title">{edu.school}</div>
                          <div className="admin-item-sub">{edu.degree} · {edu.score} · {edu.duration}</div>
                        </div>
                      </div>
                      <div className="admin-item-actions" onClick={(e) => e.stopPropagation()}>
                        <button type="button" className="admin-icon-btn" disabled={idx === 0} onClick={() => moveArrayItem("education", idx, -1)}><ArrowUp size={14} /></button>
                        <button type="button" className="admin-icon-btn" disabled={idx === (draft.education || []).length - 1} onClick={() => moveArrayItem("education", idx, 1)}><ArrowDown size={14} /></button>
                        <button type="button" className="admin-icon-btn" onClick={() => updateArrayItem("education", edu.id, { visible: edu.visible === false })}>
                          {edu.visible === false ? <EyeOff size={14} /> : <Eye size={14} />}
                        </button>
                        <button type="button" className="admin-icon-btn is-danger" onClick={() => deleteArrayItem("education", edu.id)}><Trash2 size={14} /></button>
                        <button type="button" className="admin-icon-btn" onClick={() => setExpandedId(open ? null : edu.id)}>
                          {open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                        </button>
                      </div>
                    </div>
                    {open && (
                      <div className="admin-item-body">
                        <div className="admin-form-grid">
                          <div className="admin-field">
                            <label>College / School Name</label>
                            <input className="admin-input" value={edu.school} onChange={(e) => updateArrayItem("education", edu.id, { school: e.target.value })} />
                          </div>
                          <div className="admin-field">
                            <label>Degree / Program</label>
                            <input className="admin-input" value={edu.degree} onChange={(e) => updateArrayItem("education", edu.id, { degree: e.target.value })} />
                          </div>
                          <div className="admin-field">
                            <label>CGPA / Percentage</label>
                            <input className="admin-input" value={edu.score} onChange={(e) => updateArrayItem("education", edu.id, { score: e.target.value })} />
                          </div>
                          <div className="admin-field">
                            <label>Date Range (e.g. 08/2024 - 05/2027)</label>
                            <input className="admin-input" placeholder="08/2024 - 05/2027" value={edu.duration} onChange={(e) => updateArrayItem("education", edu.id, { duration: e.target.value })} />
                          </div>
                          <div className="admin-field">
                            <label>Location</label>
                            <input className="admin-input" value={edu.location || ""} onChange={(e) => updateArrayItem("education", edu.id, { location: e.target.value })} />
                          </div>
                          <div className="admin-field">
                            <label>Website URL</label>
                            <input className="admin-input" value={edu.website || ""} onChange={(e) => updateArrayItem("education", edu.id, { website: e.target.value })} />
                          </div>
                          <div className="admin-field span-2">
                            <label>Description</label>
                            <textarea className="admin-textarea" value={edu.description || ""} onChange={(e) => updateArrayItem("education", edu.id, { description: e.target.value })} />
                          </div>
                          <StringListEditor label="Highlights / Achievements" items={edu.highlights || []} onChange={(highlights) => updateArrayItem("education", edu.id, { highlights })} />
                          <TagsEditor label="Coursework / Focus Tags (comma-separated)" tags={edu.tags || []} onChange={(tags) => updateArrayItem("education", edu.id, { tags })} />
                          <CustomFieldsEditor fields={edu.customFields || []} onChange={(customFields) => updateArrayItem("education", edu.id, { customFields })} />
                          <AdminMediaUploader
                            images={edu.images || []}
                            onChange={(images) =>
                              updateArrayItem("education", edu.id, {
                                images,
                                image: images[0]?.url || "",
                              })
                            }
                            folder="education"
                            token={token}
                            label="Campus & Certificate Photos (Slideshow)"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* ===================== EXPERIENCE ===================== */}
          {activeTab === "experience" && (
            <div>
              <div className="admin-section-header">
                <div>
                  <h2>Experience</h2>
                  <p>Every company card is clickable with full role descriptions, photos slideshow, website link, and custom fields.</p>
                </div>
                <button
                  type="button"
                  className="admin-btn admin-btn-primary"
                  onClick={() => {
                    const id = makeId("exp");
                    updateDraft({
                      experience: [
                        {
                          id,
                          role: "New Role",
                          company: "Company Name",
                          location: "",
                          duration: "",
                          website: "",
                          description: "",
                          points: [],
                          tags: [],
                          images: [],
                          customFields: [],
                          visible: true,
                        },
                        ...(draft.experience || []),
                      ],
                    });
                    setExpandedId(id);
                  }}
                >
                  <Plus size={14} /> Add Experience
                </button>
              </div>
              {(draft.experience || []).map((exp, idx) => {
                const open = expandedId === exp.id;
  return (
                  <div className={`admin-item-card ${exp.visible === false ? "is-hidden-item" : ""}`} key={exp.id}>
                    <div className="admin-item-summary" onClick={() => setExpandedId(open ? null : exp.id)}>
                      <div className="admin-item-summary-left">
                        {exp.images?.[0]?.url && <img className="admin-item-thumb" src={exp.images[0].url} alt="" />}
                        <div>
                          <div className="admin-item-title">{exp.role}</div>
                          <div className="admin-item-sub">{exp.company} · {exp.duration}</div>
                        </div>
                      </div>
                      <div className="admin-item-actions" onClick={(e) => e.stopPropagation()}>
                        <button type="button" className="admin-icon-btn" disabled={idx === 0} onClick={() => moveArrayItem("experience", idx, -1)}><ArrowUp size={14} /></button>
                        <button type="button" className="admin-icon-btn" disabled={idx === (draft.experience || []).length - 1} onClick={() => moveArrayItem("experience", idx, 1)}><ArrowDown size={14} /></button>
                        <button type="button" className="admin-icon-btn" onClick={() => updateArrayItem("experience", exp.id, { visible: exp.visible === false })}>
                          {exp.visible === false ? <EyeOff size={14} /> : <Eye size={14} />}
                        </button>
                        <button type="button" className="admin-icon-btn is-danger" onClick={() => deleteArrayItem("experience", exp.id)}><Trash2 size={14} /></button>
                        <button type="button" className="admin-icon-btn" onClick={() => setExpandedId(open ? null : exp.id)}>
                          {open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                        </button>
                      </div>
                    </div>
                    {open && (
                      <div className="admin-item-body">
                        <div className="admin-form-grid">
                          <div className="admin-field">
                            <label>Role Title</label>
                            <input className="admin-input" value={exp.role} onChange={(e) => updateArrayItem("experience", exp.id, { role: e.target.value })} />
                          </div>
                          <div className="admin-field">
                            <label>Company Name</label>
                            <input className="admin-input" value={exp.company} onChange={(e) => updateArrayItem("experience", exp.id, { company: e.target.value })} />
                          </div>
                          <div className="admin-field">
                            <label>Date Range (e.g. 12/2025 - Present)</label>
                            <input className="admin-input" placeholder="12/2025 - Present" value={exp.duration} onChange={(e) => updateArrayItem("experience", exp.id, { duration: e.target.value })} />
                          </div>
                          <div className="admin-field">
                            <label>Location</label>
                            <input className="admin-input" value={exp.location || ""} onChange={(e) => updateArrayItem("experience", exp.id, { location: e.target.value })} />
                          </div>
                          <div className="admin-field span-2">
                            <label>Company Website URL</label>
                            <input className="admin-input" value={exp.website || ""} onChange={(e) => updateArrayItem("experience", exp.id, { website: e.target.value })} />
                          </div>
                          <div className="admin-field span-2">
                            <label>Company / Role Overview</label>
                            <textarea className="admin-textarea" value={exp.description || ""} onChange={(e) => updateArrayItem("experience", exp.id, { description: e.target.value })} />
                          </div>
                          <StringListEditor label="Key Bullet Points" items={exp.points || []} onChange={(points) => updateArrayItem("experience", exp.id, { points })} />
                          <TagsEditor label="Technologies Used (comma-separated)" tags={exp.tags || []} onChange={(tags) => updateArrayItem("experience", exp.id, { tags })} />
                          <CustomFieldsEditor fields={exp.customFields || []} onChange={(customFields) => updateArrayItem("experience", exp.id, { customFields })} />
                          <AdminMediaUploader
                            images={exp.images || []}
                            onChange={(images) =>
                              updateArrayItem("experience", exp.id, {
                                images,
                                image: images[0]?.url || "",
                              })
                            }
                            folder="experience"
                            token={token}
                            label="Company Photos / Work Samples (Slideshow)"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* ===================== PROJECTS ===================== */}
          {activeTab === "projects" && (
            <div>
              <div className="admin-section-header">
                <div>
                  <h2>Projects</h2>
                  <p>Upload multiple photos per project (automatic slideshow!), add custom fields, reorder cards, or hide/delete any project.</p>
                </div>
                <button
                  type="button"
                  className="admin-btn admin-btn-primary"
                  onClick={() => {
                    const id = makeId("project");
                    updateDraft({
                      projects: [
                        {
                          id,
                          name: "New Project",
                          subtitle: "",
                          category: "Full Stack & AI",
                          status: "In Progress",
                          date: new Date().getFullYear().toString(),
                          role: "",
                          teamSize: "",
                          link: "",
                          github: "",
                          demoVideo: "",
                          image: "",
                          images: [],
                          color: "#2563eb",
                          tags: [],
                          shortDescription: "",
                          longDescription: "",
                          highlights: [],
                          achievement: "",
                          featured: false,
                          visible: true,
                          customFields: [],
                        },
                        ...(draft.projects || []),
                      ],
                    });
                    setExpandedId(id);
                  }}
                >
                  <Plus size={14} /> Add Project
                </button>
              </div>
              <div style={{ marginBottom: 14 }}>
                <input
                  type="search"
                  className="admin-input"
                  placeholder="Search projects by name, tech, or category..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              {(draft.projects || [])
                .filter((proj) => {
                  const q = searchQuery.trim().toLowerCase();
                  if (!q) return true;
                  return `${proj.name} ${proj.subtitle} ${proj.category} ${(proj.tags || []).join(" ")}`.toLowerCase().includes(q);
                })
                .map((proj, idx) => {
                const open = expandedId === proj.id;
                const cover = proj.images?.[0]?.url || proj.image;
  return (
                  <div className={`admin-item-card ${proj.visible === false ? "is-hidden-item" : ""}`} key={proj.id}>
                    <div className="admin-item-summary" onClick={() => setExpandedId(open ? null : proj.id)}>
                      <div className="admin-item-summary-left">
                        {cover ? (
                          <img className="admin-item-thumb" src={cover} alt={proj.name} />
                        ) : (
                          <div className="admin-item-thumb" style={{ background: `${proj.color || "#2563eb"}22` }} />
                        )}
                        <div>
                          <div className="admin-item-title">
                            {proj.name}
                          </div>
                          <div className="admin-item-sub">
                            {proj.subtitle} · {(proj.images || []).length} photo{(proj.images || []).length !== 1 ? "s" : ""}
                          </div>
                        </div>
                      </div>
                      <div className="admin-item-actions" onClick={(e) => e.stopPropagation()}>
                        <button type="button" className="admin-icon-btn" disabled={Boolean(searchQuery.trim()) || idx === 0} onClick={() => moveArrayItem("projects", idx, -1)}><ArrowUp size={14} /></button>
                        <button type="button" className="admin-icon-btn" disabled={Boolean(searchQuery.trim()) || idx === (draft.projects || []).length - 1} onClick={() => moveArrayItem("projects", idx, 1)}><ArrowDown size={14} /></button>
                        <button type="button" className="admin-icon-btn" onClick={() => updateArrayItem("projects", proj.id, { visible: proj.visible === false })}>
                          {proj.visible === false ? <EyeOff size={14} /> : <Eye size={14} />}
                        </button>
                        <button type="button" className="admin-icon-btn is-danger" onClick={() => deleteArrayItem("projects", proj.id)}><Trash2 size={14} /></button>
                        <button type="button" className="admin-icon-btn" onClick={() => setExpandedId(open ? null : proj.id)}>
                          {open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                        </button>
                      </div>
                    </div>

                    {open && (
                      <div className="admin-item-body">
                        <div className="admin-form-grid">
                          <div className="admin-field">
                            <label>Project Name</label>
                            <input className="admin-input" value={proj.name} onChange={(e) => updateArrayItem("projects", proj.id, { name: e.target.value })} />
                          </div>
                          <div className="admin-field">
                            <label>URL Slug / ID</label>
                            <input className="admin-input" value={proj.id} onChange={(e) => updateArrayItem("projects", proj.id, { id: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") })} />
                          </div>
                          <div className="admin-field">
                            <label>Subtitle</label>
                            <input className="admin-input" value={proj.subtitle || ""} onChange={(e) => updateArrayItem("projects", proj.id, { subtitle: e.target.value })} />
                          </div>
                          <div className="admin-field">
                            <label>Category</label>
                            <input className="admin-input" value={proj.category || ""} onChange={(e) => updateArrayItem("projects", proj.id, { category: e.target.value })} />
                          </div>
                          <div className="admin-field">
                            <label>Status</label>
                            <input className="admin-input" placeholder="Live / Completed / Active" value={proj.status || ""} onChange={(e) => updateArrayItem("projects", proj.id, { status: e.target.value })} />
                          </div>
                          <div className="admin-field">
                            <label>Date / Date Range</label>
                            <input className="admin-input" placeholder="e.g. 2026 or 03/2026 - Present" value={proj.date || ""} onChange={(e) => updateArrayItem("projects", proj.id, { date: e.target.value })} />
                          </div>
                          <div className="admin-field">
                            <label>Your Role</label>
                            <input className="admin-input" value={proj.role || ""} onChange={(e) => updateArrayItem("projects", proj.id, { role: e.target.value })} />
                          </div>
                          <div className="admin-field">
                            <label>Team Size</label>
                            <input className="admin-input" value={proj.teamSize || ""} onChange={(e) => updateArrayItem("projects", proj.id, { teamSize: e.target.value })} />
                          </div>
                          <div className="admin-field">
                            <label>Live URL</label>
                            <input className="admin-input" value={proj.link || ""} onChange={(e) => updateArrayItem("projects", proj.id, { link: e.target.value })} />
                          </div>
                          <div className="admin-field">
                            <label>GitHub URL</label>
                            <input className="admin-input" value={proj.github || ""} onChange={(e) => updateArrayItem("projects", proj.id, { github: e.target.value })} />
                          </div>
                          <div className="admin-field">
                            <label>Demo Video URL</label>
                            <input className="admin-input" value={proj.demoVideo || ""} onChange={(e) => updateArrayItem("projects", proj.id, { demoVideo: e.target.value })} />
                          </div>
                          <div className="admin-field">
                            <label>Accent Color</label>
                            <input type="color" className="admin-input" style={{ height: 38, padding: 4 }} value={proj.color || "#2563eb"} onChange={(e) => updateArrayItem("projects", proj.id, { color: e.target.value })} />
                          </div>
                          <div className="admin-field span-2">
                            <label>Achievement / Recognition Badge (optional)</label>
                            <input className="admin-input" value={proj.achievement || ""} onChange={(e) => updateArrayItem("projects", proj.id, { achievement: e.target.value })} />
                          </div>
                          <div className="admin-field span-2">
                            <label>Short Description (shown on card)</label>
                            <textarea className="admin-textarea" rows={2} value={proj.shortDescription || ""} onChange={(e) => updateArrayItem("projects", proj.id, { shortDescription: e.target.value })} />
                          </div>
                          <div className="admin-field span-2">
                            <label>Long Description (shown on project page)</label>
                            <textarea className="admin-textarea" rows={4} value={proj.longDescription || ""} onChange={(e) => updateArrayItem("projects", proj.id, { longDescription: e.target.value })} />
                          </div>
                          <TagsEditor tags={proj.tags || []} onChange={(tags) => updateArrayItem("projects", proj.id, { tags })} />
                          <StringListEditor label="Key Engineering Highlights" items={proj.highlights || []} onChange={(highlights) => updateArrayItem("projects", proj.id, { highlights })} />
                          <CustomFieldsEditor fields={proj.customFields || []} onChange={(customFields) => updateArrayItem("projects", proj.id, { customFields })} />
                          <AdminMediaUploader
                            images={proj.images || (proj.image ? [{ url: proj.image, caption: proj.name }] : [])}
                            onChange={(images) =>
                              updateArrayItem("projects", proj.id, {
                                images,
                                image: images[0]?.url || "",
                              })
                            }
                            folder={`projects/${proj.id}`}
                            token={token}
                            label="Project Photos (Multiple images create an automatic slideshow)"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* ===================== SKILLS ===================== */}
          {activeTab === "skills" && (
            <div>
              <div className="admin-section-header">
                <div>
                  <h2>Skills</h2>
                  <p>Add categories and list skills. Each skill automatically matches and pops the cards mentioning it via text matching.</p>
                </div>
                <button
                  type="button"
                  className="admin-btn admin-btn-primary"
                  onClick={() =>
                    updateDraft({
                      skillGroups: [
                        ...(draft.skillGroups || []),
                        { id: makeId("sg"), label: "New Category", icon: "Code", visible: true, items: [] },
                      ],
                    })
                  }
                >
                  <Plus size={14} /> Add Skill Group
                </button>
              </div>
              {(draft.skillGroups || []).map((group, idx) => (
                <div className={`admin-item-card ${group.visible === false ? "is-hidden-item" : ""}`} key={group.id} style={{ padding: 16 }}>
                  <div className="admin-form-grid cols-3" style={{ alignItems: "end", marginBottom: 12 }}>
                    <div className="admin-field">
                      <label>Group Name</label>
                      <input className="admin-input" value={group.label} onChange={(e) => updateArrayItem("skillGroups", group.id, { label: e.target.value })} />
                    </div>
                    <div className="admin-field">
                      <label>Icon</label>
                      <select className="admin-select" value={group.icon || "Code"} onChange={(e) => updateArrayItem("skillGroups", group.id, { icon: e.target.value })}>
                        {ICON_OPTIONS.map((ic) => (
                          <option key={ic} value={ic}>{ic}</option>
                        ))}
                      </select>
                    </div>
                    <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                      <button type="button" className="admin-icon-btn" disabled={idx === 0} onClick={() => moveArrayItem("skillGroups", idx, -1)}><ArrowUp size={14} /></button>
                      <button type="button" className="admin-icon-btn" disabled={idx === (draft.skillGroups || []).length - 1} onClick={() => moveArrayItem("skillGroups", idx, 1)}><ArrowDown size={14} /></button>
                      <button type="button" className="admin-icon-btn" onClick={() => updateArrayItem("skillGroups", group.id, { visible: group.visible === false })}>
                        {group.visible === false ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                      <button type="button" className="admin-icon-btn is-danger" onClick={() => deleteArrayItem("skillGroups", group.id)}><Trash2 size={14} /></button>
                    </div>
                  </div>
                  <TagsEditor
                    label="Skills (type & press comma (,) or Enter, click any skill to edit)"
                    tags={group.items || []}
                    onChange={(items) => updateArrayItem("skillGroups", group.id, { items })}
                  />
                </div>
              ))}
            </div>
          )}

          {/* ===================== ACHIEVEMENTS ===================== */}
          {activeTab === "achievements" && (
            <div>
              <div className="admin-section-header">
                <div>
                  <h2>Achievements & Honours</h2>
                  <p>Upload multiple photos for any achievement (awards, hackathons, certificates) to turn cards into interactive slideshows.</p>
                </div>
                <button
                  type="button"
                  className="admin-btn admin-btn-primary"
                  onClick={() => {
                    const id = makeId("ach");
                    updateDraft({
                      achievements: [
                        {
                          id,
                          title: "New Achievement",
                          subtitle: "",
                          date: new Date().getFullYear().toString(),
                          category: "Award",
                          iconName: "Trophy",
                          color: "#d97706",
                          description: "",
                          longDescription: "",
                          link: "",
                          images: [],
                          customFields: [],
                          visible: true,
                        },
                        ...(draft.achievements || []),
                      ],
                    });
                    setExpandedId(id);
                  }}
                >
                  <Plus size={14} /> Add Achievement
                </button>
              </div>
              {(draft.achievements || []).map((ach, idx) => {
                const open = expandedId === ach.id;
                const cover = ach.images?.[0]?.url;
  return (
                  <div className={`admin-item-card ${ach.visible === false ? "is-hidden-item" : ""}`} key={ach.id}>
                    <div className="admin-item-summary" onClick={() => setExpandedId(open ? null : ach.id)}>
                      <div className="admin-item-summary-left">
                        {cover ? (
                          <img className="admin-item-thumb" src={cover} alt={ach.title} />
                        ) : (
                          <div className="admin-item-thumb" style={{ background: `${ach.color || "#d97706"}22` }} />
                        )}
                        <div>
                          <div className="admin-item-title">{ach.title}</div>
                          <div className="admin-item-sub">
                            {ach.category} · {ach.date} · {(ach.images || []).length} photo{(ach.images || []).length !== 1 ? "s" : ""}
                          </div>
                        </div>
                      </div>
                      <div className="admin-item-actions" onClick={(e) => e.stopPropagation()}>
                        <button type="button" className="admin-icon-btn" disabled={idx === 0} onClick={() => moveArrayItem("achievements", idx, -1)}><ArrowUp size={14} /></button>
                        <button type="button" className="admin-icon-btn" disabled={idx === (draft.achievements || []).length - 1} onClick={() => moveArrayItem("achievements", idx, 1)}><ArrowDown size={14} /></button>
                        <button type="button" className="admin-icon-btn" onClick={() => updateArrayItem("achievements", ach.id, { visible: ach.visible === false })}>
                          {ach.visible === false ? <EyeOff size={14} /> : <Eye size={14} />}
                        </button>
                        <button type="button" className="admin-icon-btn is-danger" onClick={() => deleteArrayItem("achievements", ach.id)}><Trash2 size={14} /></button>
                        <button type="button" className="admin-icon-btn" onClick={() => setExpandedId(open ? null : ach.id)}>
                          {open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                        </button>
                      </div>
                    </div>
                    {open && (
                      <div className="admin-item-body">
                        <div className="admin-form-grid">
                          <div className="admin-field">
                            <label>Title</label>
                            <input className="admin-input" value={ach.title} onChange={(e) => updateArrayItem("achievements", ach.id, { title: e.target.value })} />
                          </div>
                          <div className="admin-field">
                            <label>Subtitle / Event / Issuer</label>
                            <input className="admin-input" value={ach.subtitle || ""} onChange={(e) => updateArrayItem("achievements", ach.id, { subtitle: e.target.value })} />
                          </div>
                          <div className="admin-field">
                            <label>Category Badge</label>
                            <input className="admin-input" value={ach.category || ""} onChange={(e) => updateArrayItem("achievements", ach.id, { category: e.target.value })} />
                          </div>
                          <div className="admin-field">
                            <label>Date / Year</label>
                            <input className="admin-input" value={ach.date || ""} onChange={(e) => updateArrayItem("achievements", ach.id, { date: e.target.value })} />
                          </div>
                          <div className="admin-field">
                            <label>Fallback Icon</label>
                            <select className="admin-select" value={ach.iconName || "Trophy"} onChange={(e) => updateArrayItem("achievements", ach.id, { iconName: e.target.value })}>
                              {ICON_OPTIONS.map((ic) => (
                                <option key={ic} value={ic}>{ic}</option>
                              ))}
                            </select>
                          </div>
                          <div className="admin-field">
                            <label>Accent Color</label>
                            <input type="color" className="admin-input" style={{ height: 38, padding: 4 }} value={ach.color || "#d97706"} onChange={(e) => updateArrayItem("achievements", ach.id, { color: e.target.value })} />
                          </div>
                          <div className="admin-field span-2">
                            <label>External Link (certificate, repo, post)</label>
                            <input className="admin-input" value={ach.link || ""} onChange={(e) => updateArrayItem("achievements", ach.id, { link: e.target.value })} />
                          </div>
                          <div className="admin-field span-2">
                            <label>Short Description (shown on card)</label>
                            <textarea className="admin-textarea" rows={2} value={ach.description || ""} onChange={(e) => updateArrayItem("achievements", ach.id, { description: e.target.value })} />
                          </div>
                          <div className="admin-field span-2">
                            <label>Full Story (shown on detail page)</label>
                            <textarea className="admin-textarea" rows={4} value={ach.longDescription || ""} onChange={(e) => updateArrayItem("achievements", ach.id, { longDescription: e.target.value })} />
                          </div>
                          <CustomFieldsEditor fields={ach.customFields || []} onChange={(customFields) => updateArrayItem("achievements", ach.id, { customFields })} />
                          <AdminMediaUploader
                            images={ach.images || []}
                            onChange={(images) =>
                              updateArrayItem("achievements", ach.id, {
                                images,
                                image: images[0]?.url || "",
                              })
                            }
                            folder={`achievements/${ach.id}`}
                            token={token}
                            label="Achievement Photos (Slideshow)"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* ===================== CONTACT & FOOTER ===================== */}
          {activeTab === "contact" && (
            <div>
              <div className="admin-section-header">
                <div>
                  <h2>Contact, Links & Footer</h2>
                  <p>Update email, phone, social links, resume file URL, add custom links, and edit footer copy.</p>
                </div>
              </div>

              <ResumeUploader
                resumeUrl={draft.contact?.resume || ""}
                token={token}
                onChange={(url) => {
                  updateDraft({ contact: { ...(draft.contact || {}), resume: url } });
                  setPortfolioData((prev) => ({
                    ...prev,
                    contact: { ...(prev.contact || {}), resume: url },
                  }));
                }}
              />

              <div className="admin-card">
                <div className="admin-form-grid">
                  <div className="admin-field">
                    <label>Email Address</label>
                    <input
                      className="admin-input"
                      value={draft.contact?.email || ""}
                      onChange={(e) => updateDraft({ contact: { ...(draft.contact || {}), email: e.target.value } })}
                    />
                  </div>
                  <div className="admin-field">
                    <label>Phone Number</label>
                    <input
                      className="admin-input"
                      value={draft.contact?.phone || draft.phone || ""}
                      onChange={(e) =>
                        updateDraft({
                          phone: e.target.value,
                          contact: { ...(draft.contact || {}), phone: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div className="admin-field">
                    <label>Current Location</label>
                    <input
                      className="admin-input"
                      placeholder="e.g. Pune, Maharashtra, India"
                      value={draft.contact?.location ?? draft.location ?? ""}
                      onChange={(e) =>
                        updateDraft({
                          location: e.target.value,
                          contact: { ...(draft.contact || {}), location: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div className="admin-field">
                    <label>Resume URL</label>
                    <input
                      className="admin-input"
                      value={draft.contact?.resume || ""}
                      onChange={(e) => updateDraft({ contact: { ...(draft.contact || {}), resume: e.target.value } })}
                    />
                  </div>
                  <div className="admin-field">
                    <label>LinkedIn URL</label>
                    <input
                      className="admin-input"
                      value={draft.contact?.linkedin || ""}
                      onChange={(e) => updateDraft({ contact: { ...(draft.contact || {}), linkedin: e.target.value } })}
                    />
                  </div>
                  <div className="admin-field">
                    <label>GitHub URL</label>
                    <input
                      className="admin-input"
                      value={draft.contact?.github || ""}
                      onChange={(e) => updateDraft({ contact: { ...(draft.contact || {}), github: e.target.value } })}
                    />
                  </div>
                  <div className="admin-field span-2">
                    <label>LeetCode URL</label>
                    <input
                      className="admin-input"
                      value={draft.contact?.leetcode || ""}
                      onChange={(e) => updateDraft({ contact: { ...(draft.contact || {}), leetcode: e.target.value } })}
                    />
                  </div>
                </div>
              </div>

              <div className="admin-card">
                <div className="admin-card-header">
                  <div className="admin-card-title">Extra Social / Custom Links</div>
                  <button
                    type="button"
                    className="admin-btn admin-btn-sm"
                    onClick={() =>
                      updateDraft({
                        contact: {
                          ...(draft.contact || {}),
                          extraLinks: [
                            ...(draft.contact?.extraLinks || []),
                            { id: makeId("link"), label: "New Link", url: "https://", visible: true },
                          ],
                        },
                      })
                    }
                  >
                    <Plus size={13} /> Add Link
                  </button>
                </div>
                {(draft.contact?.extraLinks || []).map((lnk, idx) => (
                  <div className="cf-row" key={lnk.id || idx} style={{ marginBottom: 8 }}>
                    <input
                      className="admin-input"
                      placeholder="Label (e.g. X / Twitter)"
                      value={lnk.label}
                      onChange={(e) => {
                        const next = [...(draft.contact?.extraLinks || [])];
                        next[idx] = { ...lnk, label: e.target.value };
                        updateDraft({ contact: { ...(draft.contact || {}), extraLinks: next } });
                      }}
                    />
                    <input
                      className="admin-input"
                      placeholder="https://..."
                      value={lnk.url}
                      onChange={(e) => {
                        const next = [...(draft.contact?.extraLinks || [])];
                        next[idx] = { ...lnk, url: e.target.value };
                        updateDraft({ contact: { ...(draft.contact || {}), extraLinks: next } });
                      }}
                    />
                    <button
                      type="button"
                      className="admin-icon-btn is-danger"
                      onClick={() => {
                        const next = (draft.contact?.extraLinks || []).filter((_, i) => i !== idx);
                        updateDraft({ contact: { ...(draft.contact || {}), extraLinks: next } });
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>

              <div className="admin-card">
                <div className="admin-card-title" style={{ marginBottom: 14 }}>Footer Copy</div>
                <div className="admin-form-grid">
                  <div className="admin-field">
                    <label>Left Text</label>
                    <input
                      className="admin-input"
                      value={draft.footer?.left || ""}
                      onChange={(e) => updateDraft({ footer: { ...(draft.footer || {}), left: e.target.value } })}
                    />
                  </div>
                  <div className="admin-field">
                    <label>Right Text</label>
                    <input
                      className="admin-input"
                      value={draft.footer?.right || ""}
                      onChange={(e) => updateDraft({ footer: { ...(draft.footer || {}), right: e.target.value } })}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
          {/* ===================== ACTIVITY LOGS ===================== */}
          {activeTab === "logs" && (
            <div>
              <div className="admin-section-header">
                <div>
                  <h2>Activity Logs</h2>
                  <p>History of logins, saves, backup JSON imports, resume uploads, and image uploads.</p>
                </div>
                <button
                  type="button"
                  className="admin-btn admin-btn-primary"
                  disabled={loadingLogs}
                  onClick={() => loadLogs()}
                >
                  {loadingLogs ? "Refreshing..." : "Refresh Logs"}
                </button>
              </div>

              <div className="admin-card">
                {logs.length === 0 ? (
                  <p style={{ fontSize: "0.88rem", color: "var(--text-3)" }}>
                    {loadingLogs ? "Loading activity logs..." : "No activity recorded yet."}
                  </p>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {logs.map((entry, idx) => (
                      <div
                        key={entry._id || idx}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                          gap: 14,
                          padding: "12px 14px",
                          borderRadius: 12,
                          border: "1px solid var(--border)",
                          background: "var(--surface-2)",
                          flexWrap: "wrap",
                        }}
                      >
                        <div>
                          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
                            <span
                              style={{
                                fontFamily: "'JetBrains Mono', monospace",
                                fontSize: "0.68rem",
                                fontWeight: 700,
                                padding: "2px 8px",
                                borderRadius: 6,
                                background:
                                  entry.action === "IMPORT_JSON"
                                    ? "var(--amber-soft)"
                                    : entry.action === "LOGIN"
                                    ? "var(--green-soft)"
                                    : "var(--accent-soft)",
                                color:
                                  entry.action === "IMPORT_JSON"
                                    ? "var(--amber)"
                                    : entry.action === "LOGIN"
                                    ? "var(--green)"
                                    : "var(--accent)",
                              }}
                            >
                              {entry.action}
                            </span>
                            <strong style={{ fontSize: "0.9rem" }}>{entry.summary}</strong>
                          </div>
                          {entry.details && (
                            <div style={{ fontSize: "0.78rem", color: "var(--text-2)" }}>
                              {entry.details}
                            </div>
                          )}
                        </div>
                        <span
                          style={{
                            fontFamily: "'JetBrains Mono', monospace",
                            fontSize: "0.72rem",
                            color: "var(--text-3)",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {entry.createdAt ? new Date(entry.createdAt).toLocaleString() : ""}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {dirty && (
        <div className="admin-sticky-savebar">
          <span>You have unsaved changes</span>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              className="admin-btn admin-btn-sm"
              onClick={() => {
                setDraft(JSON.parse(JSON.stringify(portfolioData)));
                setDirty(false);
              }}
            >
              Discard
            </button>
            <button
              type="button"
              className="admin-btn admin-btn-sm admin-btn-primary"
              disabled={saving}
              onClick={handleSave}
            >
              <Save size={13} /> {saving ? "Saving..." : "Save & Publish"}
            </button>
          </div>
        </div>
      )}

      {toast && (
        <div className={`admin-toast ${toast.type}`}>
          {toast.type === "success" ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
