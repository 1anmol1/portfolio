import React, { useContext } from "react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { PortfolioContext } from "../App";

function Footer() {
  const { portfolioData } = useContext(PortfolioContext);
  const year = new Date().getFullYear();
  const linkedin = portfolioData.contact?.linkedin || "";
  const github = portfolioData.contact?.github || "";

  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-left">
          © {year} {portfolioData.name}.
          {portfolioData.footer?.left ? ` ${portfolioData.footer.left}` : ""}
        </div>
        <div className="footer-right">
          {(linkedin || github) && (
            <div className="footer-social-icons" aria-label="Social links">
              {linkedin && (
                <a
                  href={linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-social-icon"
                  aria-label="LinkedIn"
                  title="LinkedIn"
                >
                  <FaLinkedin size={18} />
                </a>
              )}
              {github && (
                <a
                  href={github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-social-icon"
                  aria-label="GitHub"
                  title="GitHub"
                >
                  <FaGithub size={18} />
                </a>
              )}
            </div>
          )}
          <span>
            {portfolioData.footer?.right || `Designed and engineered by ${portfolioData.name}`}
          </span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
