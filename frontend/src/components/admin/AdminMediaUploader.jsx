import React, { useRef, useState } from "react";
import { Upload, Plus, Trash2, ArrowLeft, ArrowRight, Star, Loader2 } from "lucide-react";
import { uploadImage } from "../../utils/api";

export default function AdminMediaUploader({
  images = [],
  onChange,
  folder = "portfolio",
  token = "",
  label = "Photos & Slideshow Gallery",
  multiple = true,
}) {
  const fileRef = useRef(null);
  const [urlInput, setUrlInput] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const safeImages = Array.isArray(images) ? images : [];

  const handleFiles = async (fileList) => {
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith("image/"));
    if (files.length === 0) return;
    setError("");
    setUploading(true);
    try {
      const uploaded = [];
      for (const file of files) {
        const res = await uploadImage(file, folder, token);
        uploaded.push({
          url: res.url,
          caption: file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
        });
      }
      if (multiple) {
        onChange([...safeImages, ...uploaded]);
      } else {
        onChange([uploaded[0]]);
      }
    } catch (err) {
      setError(err.message || "Image upload failed.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const addByUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    if (multiple) {
      onChange([...safeImages, { url: trimmed, caption: "" }]);
    } else {
      onChange([{ url: trimmed, caption: "" }]);
    }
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

  const updateCaption = (idx, caption) => {
    const next = safeImages.map((img, i) => (i === idx ? { ...img, caption } : img));
    onChange(next);
  };

  const remove = (idx) => {
    onChange(safeImages.filter((_, i) => i !== idx));
  };

  return (
    <div className="admin-field span-2">
      <label>{label}</label>
      <div
        className="media-uploader"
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
            className="admin-btn admin-btn-primary"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
          >
            {uploading ? <Loader2 size={14} className="spin" /> : <Upload size={14} />}
            {uploading ? "Converting to WebP..." : multiple ? "Upload Photo(s) (WebP)" : "Upload Photo (WebP)"}
          </button>

          <div className="media-url-row">
            <input
              type="text"
              className="admin-input"
              placeholder="Or paste image URL (https://... or /file.png)"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addByUrl();
                }
              }}
            />
            <button type="button" className="admin-btn" onClick={addByUrl}>
              <Plus size={14} /> Add URL
            </button>
          </div>
        </div>

        {error && <div className="admin-error-box">{error}</div>}

        {safeImages.length === 0 ? (
          <p style={{ fontSize: "0.8rem", color: "var(--text-3)", margin: 0 }}>
            No photos added yet. Drag and drop images here, upload from your device (automatically compressed and converted to WebP), or paste a direct URL. Multiple photos automatically display as an interactive slideshow.
          </p>
        ) : (
          <div className="media-gallery-grid">
            {safeImages.map((img, idx) => (
              <div className="media-tile" key={`${img.url.slice(0, 40)}-${idx}`}>
                <div className="media-tile-preview">
                  <img src={img.url} alt={img.caption || `Photo ${idx + 1}`} />
                  {idx === 0 && multiple && (
                    <span className="media-cover-badge">Cover</span>
                  )}
                </div>
                <div className="media-tile-body">
                  <input
                    type="text"
                    className="admin-input"
                    style={{ fontSize: "0.76rem", padding: "5px 8px" }}
                    placeholder="Caption (optional)"
                    value={img.caption || ""}
                    onChange={(e) => updateCaption(idx, e.target.value)}
                  />
                  <div className="media-tile-actions">
                    <div style={{ display: "flex", gap: 3 }}>
                      <button
                        type="button"
                        className="admin-icon-btn"
                        style={{ width: 26, height: 26 }}
                        disabled={idx === 0}
                        onClick={() => move(idx, -1)}
                        title="Move left"
                      >
                        <ArrowLeft size={12} />
                      </button>
                      <button
                        type="button"
                        className="admin-icon-btn"
                        style={{ width: 26, height: 26 }}
                        disabled={idx === safeImages.length - 1}
                        onClick={() => move(idx, 1)}
                        title="Move right"
                      >
                        <ArrowRight size={12} />
                      </button>
                      {multiple && idx > 0 && (
                        <button
                          type="button"
                          className="admin-icon-btn"
                          style={{ width: 26, height: 26 }}
                          onClick={() => makeCover(idx)}
                          title="Set as cover"
                        >
                          <Star size={12} />
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      className="admin-icon-btn is-danger"
                      style={{ width: 26, height: 26 }}
                      onClick={() => remove(idx)}
                      title="Remove image"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
