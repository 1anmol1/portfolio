import React, { useState, useEffect, useCallback, useRef, lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home.jsx";
import ScrollToTop from "./components/ScrollToTop.jsx";
import { defaultPortfolioData } from "./data/portfolioData";
import { waitForPortfolio, setCachedPortfolio } from "./utils/api";
import "./App.css";

// Code-split secondary & admin routes so visitors never download admin code on initial load
const ProjectDetail = lazy(() => import("./pages/ProjectDetail.jsx"));
const EntityDetail = lazy(() => import("./pages/EntityDetail.jsx"));
const Downloads = lazy(() => import("./pages/Downloads.jsx"));
const Admin = lazy(() => import("./pages/Admin.jsx"));

export const ThemeContext = React.createContext({
  theme: "light",
  toggleTheme: () => {},
});

export const PortfolioContext = React.createContext({
  portfolioData: defaultPortfolioData,
  setPortfolioData: () => {},
  dbMeta: { source: "loading", dbConnected: false },
  setDbMeta: () => {},
  reloadPortfolio: async () => {},
});

const THEME_KEY = "portfolio-theme-v2";

function PageSkeleton({ wakingUp = false, error = "", onRetry = null }) {
  if (error) {
    return (
      <div className="skeleton-shell" role="alert">
        <div className="container">
          <div className="skeleton-error-card">
            <h2>Server is still starting up</h2>
            <p>{error}</p>
            {onRetry && (
              <button type="button" className="btn btn-primary" onClick={onRetry}>
                Retry
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="skeleton-shell" role="status" aria-label="Loading portfolio">
      <div className="skeleton-nav container">
        <div className="skeleton-block sk-brand" />
        <div className="skeleton-nav-links">
          <div className="skeleton-block sk-nav-link" />
          <div className="skeleton-block sk-nav-link" />
          <div className="skeleton-block sk-nav-link" />
          <div className="skeleton-block sk-nav-link" />
        </div>
        <div className="skeleton-block sk-btn" />
      </div>
      <div className="container">
        {wakingUp && (
          <div className="skeleton-status-bar">
            <span className="skeleton-status-dot" aria-hidden="true" />
            <span>Starting Render server… loading live portfolio.</span>
          </div>
        )}
      </div>
      <div className="container skeleton-hero">
        <div className="skeleton-hero-copy">
          <div className="skeleton-block sk-eyebrow" />
          <div className="skeleton-block sk-title" />
          <div className="skeleton-block sk-subtitle" />
          <div className="skeleton-block sk-line" />
          <div className="skeleton-block sk-line is-short" />
          <div className="skeleton-stats">
            <div className="skeleton-block sk-stat" />
            <div className="skeleton-block sk-stat" />
            <div className="skeleton-block sk-stat" />
            <div className="skeleton-block sk-stat" />
          </div>
        </div>
        <div className="skeleton-block sk-photo" />
      </div>
    </div>
  );
}

function App() {
  const [portfolioData, setPortfolioData] = useState(defaultPortfolioData);
  const [dbMeta, setDbMeta] = useState({ source: "loading", dbConnected: false });
  const [serverReady, setServerReady] = useState(false);
  const [wakingUp, setWakingUp] = useState(false);
  const [loadError, setLoadError] = useState("");
  const abortRef = useRef(null);

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem(THEME_KEY) || "light";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(THEME_KEY, theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", theme === "dark" ? "#09090b" : "#f8fafc");
    }
  }, [theme]);

  useEffect(() => {
    if (portfolioData?.siteTitle) {
      document.title = portfolioData.siteTitle;
    }
  }, [portfolioData?.siteTitle]);

  const reloadPortfolio = useCallback(async () => {
    if (abortRef.current) {
      abortRef.current.abort();
    }
    const controller = new AbortController();
    abortRef.current = controller;

    setLoadError("");
    const slowTimer = setTimeout(() => {
      if (!controller.signal.aborted) setWakingUp(true);
    }, 2200);

    try {
      const { data, meta } = await waitForPortfolio({
        requireLiveServer: process.env.NODE_ENV === "production",
        signal: controller.signal,
        onAttempt: (attempt) => {
          if (attempt > 1) setWakingUp(true);
        },
      });
      if (controller.signal.aborted) return;
      setPortfolioData(data);
      setDbMeta(meta);
      if (meta?.source === "mongodb" || meta?.dbConnected) {
        setCachedPortfolio(data);
      }
      if (!localStorage.getItem(THEME_KEY) && data?.defaultTheme) {
        setTheme(data.defaultTheme);
      }
      setWakingUp(false);
      setServerReady(true);
    } catch (err) {
      if (err?.message === "ABORTED" || controller.signal.aborted) return;
      setWakingUp(false);
      setLoadError("Could not connect to the Render backend yet. Please tap retry in a moment.");
    } finally {
      clearTimeout(slowTimer);
    }
  }, []);

  useEffect(() => {
    reloadPortfolio();
    return () => {
      if (abortRef.current) abortRef.current.abort();
    };
  }, [reloadPortfolio]);

  const toggleTheme = () => setTheme((t) => (t === "light" ? "dark" : "light"));

  return (
    <PortfolioContext.Provider
      value={{ portfolioData, setPortfolioData, dbMeta, setDbMeta, reloadPortfolio }}
    >
      <ThemeContext.Provider value={{ theme, toggleTheme }}>
        <BrowserRouter>
          <ScrollToTop />
          {!serverReady ? (
            <PageSkeleton wakingUp={wakingUp} error={loadError} onRetry={reloadPortfolio} />
          ) : (
            <Suspense fallback={<PageSkeleton />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/project/:id" element={<ProjectDetail />} />
                <Route path="/education/:id" element={<EntityDetail type="education" />} />
                <Route path="/experience/:id" element={<EntityDetail type="experience" />} />
                <Route path="/achievement/:id" element={<EntityDetail type="achievement" />} />
                <Route path="/section/:sectionId/:itemId" element={<EntityDetail type="custom" />} />
                <Route path="/downloads" element={<Downloads />} />
                <Route path="/admin/anmolpatiladmin/access44" element={<Admin />} />
              </Routes>
            </Suspense>
          )}
        </BrowserRouter>
      </ThemeContext.Provider>
    </PortfolioContext.Provider>
  );
}

export default App;
