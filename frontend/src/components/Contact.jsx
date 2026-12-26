import React, { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Code2, Copy, Download, ExternalLink, FileText, Mail, MapPin, Phone } from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { PortfolioContext } from "../App";
import { SectionTitle, renderRichText } from "./RichText";
import { getResumeDownloadUrl, getResumeFilename } from "../utils/resume";

function isMobileDevice() {
  if (typeof window === "undefined") return false;
  const uaMobile = /Android|iPhone|iPad|iPod|IEMobile|Opera Mini|Mobile/i.test(
    navigator.userAgent || ""
  );
  const coarsePointer =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(pointer: coarse)").matches &&
    window.innerWidth <= 1024;
  return uaMobile || coarsePointer;
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  document.execCommand("copy");
  document.body.removeChild(textarea);
}

function FixedWidthSwap({ original, swapped, active }) {
  return (
    <span className="fixed-swap-grid">
      <span className="fixed-swap-spacer" aria-hidden="true">
        {original}
      </span>
      <span className="fixed-swap-visible">{active ? swapped : original}</span>
    </span>
  );
}

function Contact({ meta }) {
  const { portfolioData } = useContext(PortfolioContext);
  const [copiedKey, setCopiedKey] = useState(null);
  const contact = portfolioData.contact || {};
  const contactPhoto = portfolioData.sectionPhotos?.contact;
  const email = contact.email || "";
  const phone = contact.phone || portfolioData.phone || "";
  const location = contact.location !== undefined ? contact.location : (portfolioData.location || "");

  const socialLinks = [
    contact.linkedin && { label: "LinkedIn", href: contact.linkedin, icon: <FaLinkedin size={15} /> },
    contact.github && { label: "GitHub", href: contact.github, icon: <FaGithub size={15} /> },
    contact.leetcode && { label: "LeetCode", href: contact.leetcode, icon: <Code2 size={15} /> },
    ...(Array.isArray(contact.extraLinks)
      ? contact.extraLinks
          .filter((l) => l.visible !== false && l.label && l.url)
          .map((l) => ({ label: l.label, href: l.url, icon: <ExternalLink size={13} /> }))
      : []),
  ].filter(Boolean);

  const handleSmartContactClick = async (e, key, field, value) => {
    if (!value) return;
    if (isMobileDevice()) return;
    e.preventDefault();
    try {
      await copyText(value);
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1700);
    } catch {
      window.location.href =
        field === "email"
          ? `mailto:${value}`
          : `tel:${value.replace(/\s+/g, "")}`;
    }
  };

  return (
    <section id="contact" className="contact-section">
      <div className="contact-glow" />
      <div className="container contact-inner">
        {contactPhoto?.visible && contactPhoto?.url && (
          <motion.div
            className="contact-avatar-wrap"
            initial={{ opacity: 0, scale: 0.92 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: "some" }}
          >
            <img src={contactPhoto.url} alt={contactPhoto.alt || portfolioData.name} />
          </motion.div>
        )}

        <SectionTitle
          text={meta?.headline || "Got a project or AI idea in mind?"}
          className="contact-headline"
          showUnderline={portfolioData.enableTitleUnderlines !== false}
        />

        {meta?.description && (
          <motion.p
            className="contact-description"
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ delay: 0.1 }}
          >
            {renderRichText(meta.description, { allowUnderlines: portfolioData.enableUnderlines !== false })}
          </motion.p>
        )}

        {email && (
          <motion.a
            href={`mailto:${email}`}
            className="contact-email-link"
            onClick={(e) => handleSmartContactClick(e, "big-email", "email", email)}
            title={isMobileDevice() ? "Open email app" : "Click to copy email"}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ delay: 0.12 }}
          >
            <span>{email}</span>
          </motion.a>
        )}

        <motion.div
          className="contact-direct-pills"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ delay: 0.16 }}
        >
          {email && (
            <a
              href={`mailto:${email}`}
              className="contact-pill is-interactive"
              onClick={(e) => handleSmartContactClick(e, "pill-email", "email", email)}
              title={isMobileDevice() ? "Open email app" : "Click to copy email"}
            >
              <Mail size={14} />
              <FixedWidthSwap
                original={email}
                swapped="Copied"
                active={copiedKey === "pill-email"}
              />
              {!isMobileDevice() && <Copy size={12} className="contact-copy-hint" />}
            </a>
          )}
          {phone && (
            <a
              href={`tel:${phone.replace(/\s+/g, "")}`}
              className="contact-pill is-interactive"
              onClick={(e) => handleSmartContactClick(e, "pill-phone", "phone", phone)}
              title={isMobileDevice() ? "Call phone number" : "Click to copy phone number"}
            >
              <Phone size={14} />
              <FixedWidthSwap
                original={phone}
                swapped="Copied"
                active={copiedKey === "pill-phone"}
              />
              {!isMobileDevice() && <Copy size={12} className="contact-copy-hint" />}
            </a>
          )}
          {location && (
            <span className="contact-pill">
              <MapPin size={14} /> {location}
            </span>
          )}
        </motion.div>

        <motion.div
          className="contact-social-row"
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ delay: 0.2 }}
        >
          {socialLinks.map((s) => (
            <a
              key={`${s.label}-${s.href}`}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className="social-link"
              aria-label={s.label}
              title={s.label}
            >
              {s.icon}
              <span>{s.label}</span>
            </a>
          ))}
          {contact.resume && (
            <>
              <Link to="/downloads" className="btn btn-ghost">
                <FileText size={14} /> View Resume
              </Link>
              <a
                href={getResumeDownloadUrl(contact.resume)}
                download={getResumeFilename(contact.resume)}
                className="btn btn-primary"
              >
                <Download size={14} /> Download Resume
              </a>
            </>
          )}
        </motion.div>
      </div>
    </section>
  );
}

export default Contact;
