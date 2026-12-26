import React, { useContext } from "react";
import { PortfolioContext } from "../App";

function Footer() {
  const { portfolioData } = useContext(PortfolioContext);
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-left">
          © {year} {portfolioData.name}.
          {portfolioData.footer?.left ? ` ${portfolioData.footer.left}` : ""}
        </div>
        <div className="footer-right">
          <span>
            {portfolioData.footer?.right || `Designed and engineered by ${portfolioData.name}`}
          </span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
