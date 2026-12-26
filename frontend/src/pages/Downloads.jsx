import React, { useContext, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Download, ExternalLink, FileText, Eye } from "lucide-react";
import { PortfolioContext } from "../App";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import ScrollProgress from "../components/ScrollProgress.jsx";
import { SectionTitle } from "../components/RichText";
import { markReturningTo } from "../components/ScrollToTop.jsx";
import {
  getExternalPdfFallbackUrl,
  getResumeDownloadUrl,
  getResumeEmbedUrl,
  getResumeFilename,
  getResumeViewUrl,
} from "../utils/resume";

function Downloads() {
  const { portfolioData } = useContext(PortfolioContext);
  const navigate = useNavigate();
  const [viewerMode, setViewerMode] = useState("inline");

  const rawResume = portfolioData.contact?.resume || "";
  const viewUrl = useMemo(() => getResumeViewUrl(rawResume), [rawResume]);
  const embedUrl = useMemo(() => getResumeEmbedUrl(rawResume), [rawResume]);
  const downloadUrl = useMemo(() => getResumeDownloadUrl(rawResume), [rawResume]);
  const filename = useMemo(() => getResumeFilename(rawResume), [rawResume]);
  const altViewerUrl = useMemo(() => getExternalPdfFallbackUrl(rawResume), [rawResume]);

  const activeFrameSrc = viewerMode === "alt" && altViewerUrl ? altViewerUrl : embedUrl;
  const showAltToggle = Boolean(altViewerUrl && altViewerUrl !== viewUrl);

  return (
    <>
      <ScrollProgress />
      <Navbar visible={true} />

      <main className="downloads-page">
        <div className="container">
          <button
            type="button"
            className="back-btn"
            onClick={() => {
              markReturningTo("/");
              navigate("/");
            }}
          >
            <ArrowLeft size={15} /> Back to Portfolio
          </button>

          <div className="downloads-header">
            <SectionTitle
              text="Downloads"
              className="section-title"
              showUnderline={portfolioData.enableTitleUnderlines !== false}
            />
            <p className="downloads-subtitle">
              Preview my latest resume directly below or download a PDF copy for offline viewing.
            </p>
          </div>

          {rawResume ? (
            <motion.section
              className="downloads-card"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              aria-label="Resume download and preview"
            >
              <div className="downloads-card-head">
                <div className="downloads-file-meta">
                  <div className="downloads-file-icon" aria-hidden="true">
                    <FileText size={22} />
                  </div>
                  <div>
                    <h2 className="downloads-file-title">{portfolioData.name} Resume</h2>
                    <p className="downloads-file-name">
                      PDF Document | {filename}
                    </p>
                  </div>
                </div>

                <div className="downloads-actions">
                  <a
                    href={downloadUrl}
                    download={filename}
                    className="btn btn-primary"
                  >
                    <Download size={15} /> Download Resume
                  </a>
                  <a
                    href={viewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-ghost"
                  >
                    <ExternalLink size={15} /> Open in New Tab
                  </a>
                  {showAltToggle && (
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() =>
                        setViewerMode((prev) => (prev === "inline" ? "alt" : "inline"))
                      }
                    >
                      <Eye size={15} />
                      {viewerMode === "inline" ? "Use Web Viewer" : "Use Direct Viewer"}
                    </button>
                  )}
                </div>
              </div>

              <div className="downloads-pdf-wrap">
                <iframe
                  key={activeFrameSrc}
                  src={activeFrameSrc}
                  title={`${portfolioData.name} Resume Preview`}
                  className="downloads-pdf-frame"
                />
              </div>

              <p className="downloads-mobile-note">
                If your mobile browser does not display embedded PDFs inline, tap{" "}
                <strong>Use Web Viewer</strong> above or download the file directly.
              </p>
            </motion.section>
          ) : (
            <div className="downloads-empty">
              <FileText size={32} />
              <h2>No resume uploaded yet</h2>
              <p>Upload a resume PDF from the admin panel to make it available here.</p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}

export default Downloads;
