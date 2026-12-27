import React, { useRef, useState } from "react";
import { Upload, Plus, Trash2, ArrowUp, ArrowDown, Star, Loader2 } from "lucide-react";
import { uploadImage, deleteImageAsset } from "../../utils/api";

const formatBytes = (bytes) => {
  if (!bytes || !Number.isFinite(bytes)) return "";
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
};

export default function AdminMediaUploader({
  images = [],
  onChange,
  folder = "portfolio",
  token = "",
  label = "Photos & Slideshow Gallery (Auto WebP)",
  multiple = true,
}) {
  const fileRef = useRef(null);
  const [urlInput, setUrlInput] = useState("");
  const [uploading, setUploading] = useState(false);
  const [lastStats, setLastStats] = useState("");
  const [error, setError] = useState("");

  const safeImages = Array.isArray(images) ? images : [];

  const handleFiles = async (fileList) => {
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith("image/"));
    if (files.length === 0) return;
    setError("");
    setLastStats("");
    setUploading(true);
    try {
      const uploaded = [];
      let totalIn = 0;
      let totalOut = 0;
      for (const file of files) {
        const res = await uploadImage(file, folder, token);
        totalIn += res.originalBytes || 0;
        totalOut += res.compressedBytes || 0;
        uploaded.push({
          url: res.url,
          title: file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
          description: "",
          caption: file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
        });
      }
      if (totalIn > 0 && totalOut > 0) {
        setLastStats(
          `Converted ${files.length} image${files.length > 1 ? "s" : ""} to WebP: ${formatBytes(totalIn)} -> ${formatBytes(totalOut)}`
        );
      }
      onChange(multiple ? [...safeImages, ...uploaded] : [uploaded[0]]);
    } catch (err) {
      setError(err.message || "WebP conversion/upload failed.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const addByUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    const item = { url: trimmed, title: "", description: "", caption: "" };
    onChange(multiple ? [...safeImages, item] : [item]);
    setUrlInput("");
  };

  const move = (idx, dir) => {
    const next = [...safeImages];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    onChange(next);
  };

  const makeCover = (idx) => {
    if (idx === 0) return;
    const next = [...safeImages];
    const [picked] = next.splice(idx, 1);
    next.unshift(picked);
    onChange(next);
  };

  const updateField = (idx, patch) => {
    const next = safeImages.map((img, i) => {
      if (i !== idx) return img;
      const merged = { ...img, ...patch };
      if (patch.title !== undefined) merged.caption = patch.title;
      return merged;
    });
    onChange(next);
  };

  const remove = (idx) => {
    const removed = safeImages[idx];
    const next = safeImages.filter((_, i) => i !== idx);
    onChange(next);
    if (removed?.url && !next.some((item) => item.url === removed.url)) {
      // Remove orphaned MongoDB ImageAsset in background if not referenced elsewhere
      deleteImageAsset(removed.url, token);
    }
  };

  return (
    <div className="admin-field span-2">
      <label>{label}</label>
      <div
        className="media-uploader compact-uploader"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}
      >
        <div className="media-uploader-controls">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple={multiple}
            style={{ display: "none" }}
            onChange={(e) => handleFiles(e.target.files)}
          />
          <button
            type="button"
            className="admin-btn admin-btn-sm admin-btn-primary"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
          >
            {uploading ? <Loader2 size={13} className="spin" /> : <Upload size={13} />}
            {uploading ? "Converting WebP..." : multiple ? "Upload WebP(s)" : "Upload WebP"}
          </button>

          <div className="media-url-row">
            <input
              type="text"
              className="admin-input"
              placeholder="Or paste image URL (https://... or /file.webp)"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addByUrl();
                }
              }}
            />
            <button type="button" className="admin-btn admin-btn-sm" onClick={addByUrl}>
              <Plus size={13} /> Add
            </button>
          </div>
        </div>

        {lastStats && (
          <div style={{ fontSize: "0.75rem", color: "var(--green)", fontWeight: 600, marginBottom: 8 }}>
            {lastStats}
          </div>
        )}
        {error && <div className="admin-error-box" style={{ marginBottom: 8 }}>{error}</div>}

        {safeImages.length === 0 ? (
          <p style={{ fontSize: "0.76rem", color: "var(--text-3)", margin: 0 }}>
            Drop images or click upload. Every image is strictly converted to compressed WebP keeping sharp quality, and each image supports a title and description.
          </p>
        ) : (
          <div className="media-list-compact">
            {safeImages.map((img, idx) => (
              <div className="media-row-card" key={`${img.url.slice(0, 36)}-${idx}`}>
                <div className="media-row-thumb">
                  <img src={img.url} alt={img.title || img.caption || `Photo ${idx + 1}`} />
                  {idx === 0 && multiple && <span className="media-cover-badge">Cover</span>}
                </div>

                <div className="media-row-fields">
                  <input
                    type="text"
                    className="admin-input compact-input"
                    placeholder="Image title (optional)"
                    value={img.title ?? img.caption ?? ""}
                    onChange={(e) => updateField(idx, { title: e.target.value })}
                  />
                  <input
                    type="text"
                    className="admin-input compact-input"
                    placeholder="Image description (shown under image & lightbox)"
                    value={img.description ?? ""}
                    onChange={(e) => updateField(idx, { description: e.target.value })}
                  />
                </div>

                <div className="media-row-actions">
                  <button
                    type="button"
                    className="admin-icon-btn sm"
                    disabled={idx === 0}
                    onClick={() => move(idx, -1)}
                    title="Move up"
                  >
                    <ArrowUp size={12} />
                  </button>
                  <button
                    type="button"
                    className="admin-icon-btn sm"
                    disabled={idx === safeImages.length - 1}
                    onClick={() => move(idx, 1)}
                    title="Move down"
                  >
                    <ArrowDown size={12} />
                  </button>
                  {multiple && idx > 0 && (
                    <button
                      type="button"
                      className="admin-icon-btn sm"
                      onClick={() => makeCover(idx)}
                      title="Set as cover"
                    >
                      <Star size={12} />
                    </button>
                  )}
                  <button
                    type="button"
                    className="admin-icon-btn sm is-danger"
                    onClick={() => remove(idx)}
                    title="Remove image"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
