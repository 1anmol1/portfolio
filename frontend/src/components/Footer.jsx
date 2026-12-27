import React, { useContext } from "react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { PortfolioContext } from "../App";
import { renderRichText } from "./RichText";

function Footer() {
  const { portfolioData } = useContext(PortfolioContext);
  const year = new Date().getFullYear();
  const allowUnderlines = portfolioData.enableUnderlines !== false;
  const linkedin = portfolioData.contact?.linkedin || "";
  const github = portfolioData.contact?.github || "";

  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-left">
          © {year} {portfolioData.name}.
          {portfolioData.footer?.left ? (
            <> {renderRichText(portfolioData.footer.left, { allowUnderlines })}</>
          ) : null}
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
            {renderRichText(
              portfolioData.footer?.right || `Designed and engineered by ${portfolioData.name}`,
              { allowUnderlines }
            )}
          </span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
