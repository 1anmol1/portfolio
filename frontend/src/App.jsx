import React, { useState, useEffect, useCallback, lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home.jsx";
import ScrollToTop from "./components/ScrollToTop.jsx";
import { defaultPortfolioData, normalizePortfolioData } from "./data/portfolioData";
import { fetchPortfolio, getCachedPortfolio, setCachedPortfolio } from "./utils/api";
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
  dbMeta: { source: "default", dbConnected: false },
  setDbMeta: () => {},
  reloadPortfolio: async () => {},
});

const THEME_KEY = "portfolio-theme-v2";

function PageSkeleton() {
  return (
    <div className="skeleton-shell" role="status" aria-label="Loading">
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
  // Instant first paint from cached portfolio (stale-while-revalidate), falling back to defaults immediately
  const [portfolioData, setPortfolioData] = useState(() => {
    const cached = getCachedPortfolio();
    return cached ? normalizePortfolioData(cached) : defaultPortfolioData;
  });
  const [dbMeta, setDbMeta] = useState({ source: "cache", dbConnected: false });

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
    const { data, meta } = await fetchPortfolio();
    setPortfolioData(data);
    setDbMeta(meta);
    if (meta?.source === "mongodb" || meta?.dbConnected) {
      setCachedPortfolio(data);
    }
    if (!localStorage.getItem(THEME_KEY) && data?.defaultTheme) {
      setTheme(data.defaultTheme);
    }
  }, []);

  useEffect(() => {
    reloadPortfolio();
  }, [reloadPortfolio]);

  const toggleTheme = () => setTheme((t) => (t === "light" ? "dark" : "light"));

  return (
    <PortfolioContext.Provider
      value={{ portfolioData, setPortfolioData, dbMeta, setDbMeta, reloadPortfolio }}
    >
      <ThemeContext.Provider value={{ theme, toggleTheme }}>
        <BrowserRouter>
          <ScrollToTop />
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
        </BrowserRouter>
      </ThemeContext.Provider>
    </PortfolioContext.Provider>
  );
}

export default App;
