import React, { useState, useRef } from "react";
import { Plus, Trash2, Upload, Loader2, Images, FileText, ExternalLink } from "lucide-react";
import { uploadImage, uploadResumePdf } from "../../utils/api";
import { getResumeViewUrl } from "../../utils/resume";

export function CustomFieldsEditor({ fields = [], onChange, label = "Custom Fields (Add any extra info)" }) {
  const safe = Array.isArray(fields) ? fields : [];

  const update = (idx, key, val) => {
    onChange(safe.map((f, i) => (i === idx ? { ...f, [key]: val } : f)));
  };

  const add = () => {
    onChange([...safe, { label: "", value: "" }]);
  };

  const remove = (idx) => {
    onChange(safe.filter((_, i) => i !== idx));
  };

  return (
    <div className="admin-field span-2">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
        <label style={{ margin: 0 }}>{label}</label>
        <button type="button" className="admin-btn admin-btn-sm" onClick={add}>
          <Plus size={12} /> Add Field
        </button>
      </div>
      {safe.length === 0 ? (
        <span style={{ fontSize: "0.78rem", color: "var(--text-3)" }}>
          No custom fields yet. Use this to add extra details like Architecture, Client, Duration, Mentor, Rank, etc.
        </span>
      ) : (
        <div className="cf-list">
          {safe.map((field, idx) => (
            <div className="cf-row" key={idx}>
              <input
                type="text"
                className="admin-input"
                placeholder="Field name (e.g. Client)"
                value={field.label || ""}
                onChange={(e) => update(idx, "label", e.target.value)}
              />
              <input
                type="text"
                className="admin-input"
                placeholder="Value (e.g. Brandkrit)"
                value={field.value || ""}
                onChange={(e) => update(idx, "value", e.target.value)}
              />
              <button
                type="button"
                className="admin-icon-btn is-danger"
                onClick={() => remove(idx)}
                title="Remove field"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function StringListEditor({ items = [], onChange, label, placeholder = "Add bullet point..." }) {
  const safe = Array.isArray(items) ? items : [];

  const update = (idx, value) => {
    onChange(safe.map((item, i) => (i === idx ? value : item)));
  };

  const add = () => onChange([...safe, ""]);
  const remove = (idx) => onChange(safe.filter((_, i) => i !== idx));

  return (
    <div className="admin-field span-2">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
        <label style={{ margin: 0 }}>{label}</label>
        <button type="button" className="admin-btn admin-btn-sm" onClick={add}>
          <Plus size={12} /> Add Point
        </button>
      </div>
      <div className="cf-list">
        {safe.map((item, idx) => (
          <div key={idx} style={{ display: "flex", gap: 8 }}>
            <input
              type="text"
              className="admin-input"
              placeholder={placeholder}
              value={item}
              onChange={(e) => update(idx, e.target.value)}
            />
            <button
              type="button"
              className="admin-icon-btn is-danger"
              onClick={() => remove(idx)}
              title="Remove point"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TagsEditor({ tags = [], onChange, label = "Tags / Skills" }) {
  const safeTags = Array.isArray(tags) ? tags : [];
  const [newItem, setNewItem] = useState("");
  const [editingIdx, setEditingIdx] = useState(null);
  const [editingVal, setEditingVal] = useState("");

  const addItemsFromText = (rawText) => {
    const parts = rawText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;
    const merged = [...safeTags];
    parts.forEach((p) => {
      if (!merged.some((existing) => existing.toLowerCase() === p.toLowerCase())) {
        merged.push(p);
      }
    });
    onChange(merged);
  };

  const addItem = () => {
    addItemsFromText(newItem);
    setNewItem("");
  };

  const handleInputChange = (val) => {
    if (val.includes(",")) {
      const segments = val.split(",");
      const trailing = segments.pop() ?? "";
      addItemsFromText(segments.join(","));
      setNewItem(trailing.trimStart());
    } else {
      setNewItem(val);
    }
  };

  const commitEdit = (idx) => {
    const trimmed = editingVal.trim();
    if (!trimmed) {
      onChange(safeTags.filter((_, i) => i !== idx));
    } else {
      onChange(safeTags.map((item, i) => (i === idx ? trimmed : item)));
    }
    setEditingIdx(null);
    setEditingVal("");
  };

  const removeItem = (idx) => {
    onChange(safeTags.filter((_, i) => i !== idx));
    if (editingIdx === idx) {
      setEditingIdx(null);
      setEditingVal("");
    }
  };

  return (
    <div className="admin-field span-2">
      <label>{label}</label>
      <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
        <input
          type="text"
          className="admin-input"
          placeholder="Type a skill and press comma (,) or Enter"
          value={newItem}
          onChange={(e) => handleInputChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              addItem();
            }
          }}
        />
        <button type="button" className="admin-btn admin-btn-primary admin-btn-sm" onClick={addItem}>
          <Plus size={13} /> Add
        </button>
      </div>

      {safeTags.length === 0 ? (
        <span style={{ fontSize: "0.78rem", color: "var(--text-3)" }}>
          No items added yet.
        </span>
      ) : (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {safeTags.map((item, idx) =>
            editingIdx === idx ? (
              <div key={idx} style={{ display: "inline-flex", gap: 4, alignItems: "center" }}>
                <input
                  type="text"
                  className="admin-input"
                  style={{ width: Math.max(96, editingVal.length * 9 + 24), padding: "4px 8px", fontSize: "0.8rem" }}
                  value={editingVal}
                  onChange={(e) => setEditingVal(e.target.value)}
                  onBlur={() => commitEdit(idx)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      commitEdit(idx);
                    }
                    if (e.key === "Escape") {
                      setEditingIdx(null);
                      setEditingVal("");
                    }
                  }}
                  autoFocus
                />
              </div>
            ) : (
              <span
                key={`${item}-${idx}`}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "4px 8px 4px 10px",
                  borderRadius: 8,
                  border: "1px solid var(--border-strong)",
                  background: "var(--surface)",
                  fontSize: "0.8rem",
                  color: "var(--text-1)",
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setEditingIdx(idx);
                    setEditingVal(item);
                  }}
                  title="Click to edit"
                  style={{
                    background: "none",
                    border: "none",
                    padding: 0,
                    color: "inherit",
                    font: "inherit",
                    cursor: "pointer",
                  }}
                >
                  {item}
                </button>
                <button
                  type="button"
                  onClick={() => removeItem(idx)}
                  title={`Remove ${item}`}
                  style={{
                    background: "none",
                    border: "none",
                    padding: 0,
                    color: "var(--text-3)",
                    cursor: "pointer",
                    display: "inline-flex",
                  }}
                >
                  <Trash2 size={11} />
                </button>
              </span>
            )
          )}
        </div>
      )}
    </div>
  );
}

export function ResumeUploader({ resumeUrl = "", onChange, token = "" }) {
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleFile = async (file) => {
    if (!file) return;
    setError("");
    setSuccess("");
    if (file.type !== "application/pdf") {
      setError("Please select a PDF (.pdf) file.");
      return;
    }
    setUploading(true);
    try {
      const res = await uploadResumePdf(file, token);
      onChange(res.url);
      setSuccess(`Uploaded ${res.filename} (${Math.max(1, Math.round(res.size / 1024))} KB) and updated live resume link.`);
    } catch (err) {
      setError(err.message || "Failed to upload resume PDF.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="admin-card">
      <div className="admin-card-header">
        <div className="admin-card-title">
          <FileText size={16} /> Resume PDF (Shown on Main Page & Navbar)
        </div>
        {resumeUrl && (
          <a
            href={getResumeViewUrl(resumeUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="admin-btn admin-btn-sm"
          >
            <ExternalLink size={13} /> Preview Current Resume
          </a>
        )}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
        <input
          ref={fileRef}
          type="file"
          accept="application/pdf,.pdf"
          style={{ display: "none" }}
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
        <button
          type="button"
          className="admin-btn admin-btn-primary"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
        >
          {uploading ? <Loader2 size={14} className="spin" /> : <Upload size={14} />}
          {uploading ? "Uploading PDF..." : "Upload New Resume (PDF)"}
        </button>

        <input
          type="text"
          className="admin-input"
          style={{ flex: 1, minWidth: 220 }}
          placeholder="Or paste external PDF URL / /Anmol_Patil_Resume_Sept_26.pdf"
          value={resumeUrl}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>

      <p style={{ fontSize: "0.78rem", color: "var(--text-3)", marginTop: 10 }}>
        Uploaded PDFs are stored directly in MongoDB (max 10 MB) and instantly served at <code>/api/resume</code> everywhere on your site.
      </p>

      {error && <div className="admin-error-box" style={{ marginTop: 10, marginBottom: 0 }}>{error}</div>}
      {success && (
        <div
          style={{
            marginTop: 10,
            padding: "9px 12px",
            borderRadius: 10,
            background: "var(--green-soft)",
            color: "var(--green)",
            fontSize: "0.82rem",
            fontWeight: 600,
          }}
        >
          {success}
        </div>
      )}
    </div>
  );
}

export function SinglePhotoEditor({
  photo = {},
  onChange,
  token = "",
  sectionLabel = "Section",
  existingPhotos = [],
}) {
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [showPicker, setShowPicker] = useState(false);

  const handleFile = async (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    setUploading(true);
    try {
      const res = await uploadImage(file, "sections", token);
      onChange({
        ...photo,
        url: res.url,
        visible: true,
        alt: photo.alt || `${sectionLabel} photo`,
      });
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="admin-item-card" style={{ padding: 14 }}>
      <div className="admin-form-grid" style={{ alignItems: "center" }}>
        <div className="admin-field">
          <label>{sectionLabel} Photo</label>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            {photo.url ? (
              <img
                src={photo.url}
                alt={photo.alt || sectionLabel}
                style={{ width: 58, height: 58, objectFit: "contain", objectPosition: "center", background: "var(--bg-2)", borderRadius: 10, border: "1px solid var(--border)" }}
              />
            ) : (
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: 10,
                  border: "1px dashed var(--border-strong)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "0.7rem",
                  color: "var(--text-3)",
                }}
              >
                None
              </div>
            )}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
              <input
                type="text"
                className="admin-input"
                placeholder="Image URL or /Photograph.jpg"
                value={photo.url || ""}
                onChange={(e) => onChange({ ...photo, url: e.target.value })}
              />
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={(e) => handleFile(e.target.files?.[0])}
                />
                <button
                  type="button"
                  className="admin-btn admin-btn-sm admin-btn-primary"
                  disabled={uploading}
                  onClick={() => fileRef.current?.click()}
                >
                  {uploading ? <Loader2 size={12} className="spin" /> : <Upload size={12} />}
                  {uploading ? "Converting to WebP..." : "Upload (WebP)"}
                </button>
                {existingPhotos.length > 0 && (
                  <button
                    type="button"
                    className="admin-btn admin-btn-sm"
                    onClick={() => setShowPicker((prev) => !prev)}
                  >
                    <Images size={12} /> {showPicker ? "Hide Gallery" : "Choose Existing"}
                  </button>
                )}
                {photo.url && (
                  <button
                    type="button"
                    className="admin-btn admin-btn-sm admin-btn-danger"
                    onClick={() => onChange({ ...photo, url: "", visible: false })}
                  >
                    <Trash2 size={12} /> Remove
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="admin-form-grid">
          <div className="admin-field">
            <label>Title / Caption</label>
            <input
              type="text"
              className="admin-input"
              placeholder="Optional title"
              value={photo.title ?? photo.caption ?? ""}
              onChange={(e) => onChange({ ...photo, title: e.target.value, caption: e.target.value })}
            />
          </div>
          <div className="admin-field">
            <label>Display Style</label>
            <select
              className="admin-select"
              value={photo.style || "banner"}
              onChange={(e) => onChange({ ...photo, style: e.target.value })}
            >
              <option value="portrait">Portrait</option>
              <option value="card">Card</option>
              <option value="banner">Banner</option>
              <option value="avatar">Avatar</option>
            </select>
          </div>
          <div className="admin-field span-2">
            <label>Description</label>
            <input
              type="text"
              className="admin-input"
              placeholder="Optional description"
              value={photo.description || ""}
              onChange={(e) => onChange({ ...photo, description: e.target.value })}
            />
          </div>
          <label className="admin-checkbox-row span-2">
            <input
              type="checkbox"
              checked={Boolean(photo.visible)}
              onChange={(e) => onChange({ ...photo, visible: e.target.checked })}
            />
            Show photo in {sectionLabel} section
          </label>
        </div>
      </div>

      {showPicker && existingPhotos.length > 0 && (
        <div className="existing-photo-picker">
          <div className="existing-photo-picker-title">
            Select an already added photo for {sectionLabel}:
          </div>
          <div className="existing-photo-grid">
            {existingPhotos.map((item, idx) => (
              <button
                key={`${item.url.slice(0, 40)}-${idx}`}
                type="button"
                className={`existing-photo-option ${photo.url === item.url ? "is-selected" : ""}`}
                onClick={() => {
                  onChange({
                    ...photo,
                    url: item.url,
                    alt: item.label || `${sectionLabel} photo`,
                    visible: true,
                  });
                  setShowPicker(false);
                }}
                title={item.label}
              >
                <img src={item.url} alt={item.label} />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
