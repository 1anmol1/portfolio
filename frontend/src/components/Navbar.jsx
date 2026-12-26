import React, { useContext, useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Moon, Sun, FileText, Download } from "lucide-react";
import { PortfolioContext, ThemeContext } from "../App";
import { DynamicIcon } from "../utils/iconMap";

function Navbar({ visible = true }) {
  const { portfolioData } = useContext(PortfolioContext);
  const { theme, toggleTheme } = useContext(ThemeContext);
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === "/";
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navItems = [...(portfolioData.navbar || [])]
    .filter((item) => item.visible !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const mobileItems = navItems
    .filter((item) => item.showOnMobile !== false && item.href !== "/downloads")
    .slice(0, 4);

  const handleNavClick = (e, item) => {
    const href = item.href || "#";
    if (item.isExternal || href.startsWith("http")) {
      return;
    }
    if (href.startsWith("#")) {
      e.preventDefault();
      const targetId = href.slice(1);
      if (!isHome) {
        navigate("/");
        setTimeout(() => {
          document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth" });
        }, 120);
      } else {
        document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth" });
      }
      return;
    }
    if (href.startsWith("/#")) {
      e.preventDefault();
      const targetId = href.slice(2);
      if (!isHome) {
        navigate("/");
        setTimeout(() => {
          document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth" });
        }, 120);
      } else {
        document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth" });
      }
      return;
    }
    if (href.startsWith("/")) {
      e.preventDefault();
      navigate(href);
    }
  };

  return (
    <>
      <div className={`nav-wrapper ${visible || !isHome ? "visible" : "hidden"} ${scrolled ? "is-scrolled" : ""}`}>
        <nav className="navbar" aria-label="Primary navigation">
          <Link
            to="/"
            className="nav-logo-link"
            onClick={() => {
              if (isHome) window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            <span className="nav-logo-dot" />
            <span>{portfolioData.brandText || portfolioData.name}</span>
          </Link>

          <div className="nav-links-group">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={item.href}
                target={item.isExternal || item.href?.startsWith("http") ? "_blank" : undefined}
                rel={item.isExternal || item.href?.startsWith("http") ? "noopener noreferrer" : undefined}
                className="nav-link"
                onClick={(e) => handleNavClick(e, item)}
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="nav-actions-group">
            <button
              type="button"
              className="theme-toggle"
              onClick={toggleTheme}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun size={14} /> : <Moon size={14} />}
              <span>{theme === "dark" ? "Light" : "Dark"}</span>
            </button>

            {portfolioData.contact?.resume && (
              <Link
                to="/downloads"
                className="btn btn-primary nav-resume-btn"
              >
                <FileText size={13} />
                Resume
              </Link>
            )}
          </div>
        </nav>
      </div>

      {/* Mobile bottom nav */}
      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        <div className="mobile-bottom-nav-inner">
          <a
            href="/#hero"
            className="mobile-nav-item"
            onClick={(e) => handleNavClick(e, { href: "#hero", isExternal: false })}
          >
            <DynamicIcon name="Home" size={18} />
            <span>Home</span>
          </a>

          {mobileItems.map((item) => (
            <a
              key={item.id}
              href={item.href}
              target={item.isExternal || item.href?.startsWith("http") ? "_blank" : undefined}
              rel={item.isExternal || item.href?.startsWith("http") ? "noopener noreferrer" : undefined}
              className="mobile-nav-item"
              onClick={(e) => handleNavClick(e, item)}
            >
              <DynamicIcon name={item.icon || "Link"} size={18} />
              <span>{item.label}</span>
            </a>
          ))}

          <Link
            to="/downloads"
            className={`mobile-nav-item ${location.pathname === "/downloads" ? "is-active" : ""}`}
            aria-label="Downloads"
          >
            <Download size={18} />
            <span>Downloads</span>
          </Link>
        </div>
      </nav>

      {/* Floating theme toggle for mobile view */}
      <button
        type="button"
        className="floating-theme-toggle"
        onClick={toggleTheme}
        title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
        aria-label="Toggle theme"
      >
        {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
      </button>
    </>
  );
}

export default Navbar;
