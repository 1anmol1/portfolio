import React, { useState, useEffect, useCallback } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home.jsx";
import ProjectDetail from "./pages/ProjectDetail.jsx";
import EntityDetail from "./pages/EntityDetail.jsx";
import Admin from "./pages/Admin.jsx";
import ScrollToTop from "./components/ScrollToTop.jsx";
import { defaultPortfolioData } from "./data/portfolioData";
import { fetchPortfolio } from "./utils/api";
import "./App.css";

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

function App() {
  const [portfolioData, setPortfolioData] = useState(defaultPortfolioData);
  const [dbMeta, setDbMeta] = useState({ source: "default", dbConnected: false });
  const [loading, setLoading] = useState(true);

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
    if (!localStorage.getItem(THEME_KEY) && data?.defaultTheme) {
      setTheme(data.defaultTheme);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    reloadPortfolio();
  }, [reloadPortfolio]);

  const toggleTheme = () => setTheme((t) => (t === "light" ? "dark" : "light"));

  if (loading) {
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
            <div className="skeleton-block sk-line" />
            <div className="skeleton-block sk-line is-short" />
            <div className="skeleton-actions">
              <div className="skeleton-block sk-cta" />
              <div className="skeleton-block sk-cta is-alt" />
            </div>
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

  return (
    <PortfolioContext.Provider
      value={{ portfolioData, setPortfolioData, dbMeta, setDbMeta, reloadPortfolio }}
    >
      <ThemeContext.Provider value={{ theme, toggleTheme }}>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/project/:id" element={<ProjectDetail />} />
            <Route path="/education/:id" element={<EntityDetail type="education" />} />
            <Route path="/experience/:id" element={<EntityDetail type="experience" />} />
            <Route path="/achievement/:id" element={<EntityDetail type="achievement" />} />
            <Route path="/section/:sectionId/:itemId" element={<EntityDetail type="custom" />} />
            <Route path="/admin/anmolpatiladmin/access44" element={<Admin />} />
          </Routes>
        </BrowserRouter>
      </ThemeContext.Provider>
    </PortfolioContext.Provider>
  );
}

export default App;
