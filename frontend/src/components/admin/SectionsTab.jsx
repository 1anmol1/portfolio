import React, { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Plus,
  Trash2,
} from "lucide-react";
import { makeId } from "../../data/portfolioData";
import { ICON_OPTIONS } from "../../utils/iconMap";
import AdminMediaUploader from "./AdminMediaUploader";
import { CustomFieldsEditor, SinglePhotoEditor, StringListEditor, TagsEditor } from "./AdminEditors";

export default function SectionsTab({ draft, updateDraft, token, existingPhotos = [] }) {
  const [expandedCustom, setExpandedCustom] = useState(null);
  const [expandedItem, setExpandedItem] = useState(null);

  const sections = [...(draft.sections || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const navbar = [...(draft.navbar || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const customSections = draft.customSections || [];

  const updateSections = (next) => {
    updateDraft({
      sections: next.map((s, idx) => ({ ...s, order: idx })),
    });
  };

  const moveSection = (idx, dir) => {
    const next = [...sections];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    updateSections(next);
  };

  const editSection = (id, patch) => {
    updateSections(sections.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const updateNavbar = (next) => {
    updateDraft({
      navbar: next.map((n, idx) => ({ ...n, order: idx })),
    });
  };

  const moveNav = (idx, dir) => {
    const next = [...navbar];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    updateNavbar(next);
  };

  const editNav = (id, patch) => {
    updateNavbar(navbar.map((n) => (n.id === id ? { ...n, ...patch } : n)));
  };

  const addNavItem = () => {
    updateNavbar([
      ...navbar,
      {
        id: makeId("nav"),
        label: "New Link",
        href: "#projects",
        icon: "Link",
        visible: true,
        showOnMobile: false,
        isExternal: false,
        order: navbar.length,
      },
    ]);
  };

  const removeNav = (id) => {
    updateNavbar(navbar.filter((n) => n.id !== id));
  };

  const addCustomSection = () => {
    const id = makeId("section");
    const newCustom = {
      id,
      label: "Certifications",
      eyebrow: "Credentials",
      headline: "Certifications & Courses",
      description: "Verified credentials, technical courses, and specializations.",
      layout: "cards",
      visible: true,
      items: [],
    };
    const nextCustom = [...customSections, newCustom];
    const contactIdx = sections.findIndex((s) => s.id === "contact");
    const newSectionEntry = {
      id,
      type: "custom",
      label: newCustom.label,
      eyebrow: newCustom.eyebrow,
      headline: newCustom.headline,
      description: newCustom.description,
      visible: true,
      order: sections.length,
    };
    const nextSections = [...sections];
    if (contactIdx >= 0) nextSections.splice(contactIdx, 0, newSectionEntry);
    else nextSections.push(newSectionEntry);

    updateDraft({
      customSections: nextCustom,
      sections: nextSections.map((s, i) => ({ ...s, order: i })),
      navbar: [
        ...navbar,
        {
          id: makeId("nav"),
          label: newCustom.label,
          href: `#${id}`,
          icon: "Award",
          visible: true,
          showOnMobile: false,
          isExternal: false,
          order: navbar.length,
        },
      ],
    });
    setExpandedCustom(id);
  };

  const updateCustomSection = (id, patch) => {
    const nextCustom = customSections.map((cs) => (cs.id === id ? { ...cs, ...patch } : cs));
    const nextSections = sections.map((s) =>
      s.id === id
        ? {
            ...s,
            label: patch.label ?? s.label,
            eyebrow: patch.eyebrow ?? s.eyebrow,
            headline: patch.headline ?? s.headline,
            description: patch.description ?? s.description,
            visible: patch.visible ?? s.visible,
          }
        : s
    );
    updateDraft({ customSections: nextCustom, sections: nextSections });
  };

  const deleteCustomSection = (id) => {
    updateDraft({
      customSections: customSections.filter((cs) => cs.id !== id),
      sections: sections.filter((s) => s.id !== id).map((s, i) => ({ ...s, order: i })),
      navbar: navbar.filter((n) => n.href !== `#${id}`).map((n, i) => ({ ...n, order: i })),
    });
  };

  const addCustomItem = (secId) => {
    const newItemId = makeId("item");
    const nextCustom = customSections.map((cs) => {
      if (cs.id !== secId) return cs;
      return {
        ...cs,
        items: [
          ...(cs.items || []),
          {
            id: newItemId,
            title: "New Item",
            subtitle: "",
            date: "",
            description: "",
            longDescription: "",
            link: "",
            color: "#2563eb",
            tags: [],
            highlights: [],
            images: [],
            customFields: [],
            visible: true,
          },
        ],
      };
    });
    updateDraft({ customSections: nextCustom });
    setExpandedItem(newItemId);
  };

  const updateCustomItem = (secId, itemId, patch) => {
    updateDraft({
      customSections: customSections.map((cs) =>
        cs.id === secId
          ? {
              ...cs,
              items: (cs.items || []).map((it) => (it.id === itemId ? { ...it, ...patch } : it)),
            }
          : cs
      ),
    });
  };

  const deleteCustomItem = (secId, itemId) => {
    updateDraft({
      customSections: customSections.map((cs) =>
        cs.id === secId
          ? { ...cs, items: (cs.items || []).filter((it) => it.id !== itemId) }
          : cs
      ),
    });
  };

  return (
    <div>
      <div className="admin-section-header">
        <div>
          <h2>Sections & Navbar</h2>
          <p>Reorder or hide sections, create new custom sections, manage navbar links, and attach photos to any section.</p>
        </div>
        <button type="button" className="admin-btn admin-btn-primary" onClick={addCustomSection}>
          <Plus size={15} /> Create Custom Section
        </button>
      </div>

      {/* Navbar Manager */}
      <div className="admin-card">
        <div className="admin-card-header">
          <div className="admin-card-title">Navbar Links Manager</div>
          <button type="button" className="admin-btn admin-btn-sm" onClick={addNavItem}>
            <Plus size={13} /> Add Navbar Item
          </button>
        </div>
        {navbar.map((item, idx) => (
          <div className={`admin-item-card ${item.visible === false ? "is-hidden-item" : ""}`} key={item.id} style={{ padding: 12 }}>
            <div className="admin-form-grid cols-3" style={{ alignItems: "end" }}>
              <div className="admin-field">
                <label>Label</label>
                <input
                  type="text"
                  className="admin-input"
                  value={item.label}
                  onChange={(e) => editNav(item.id, { label: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Target (#section, /route, or https://)</label>
                <input
                  type="text"
                  className="admin-input"
                  value={item.href}
                  onChange={(e) => editNav(item.id, { href: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Mobile Icon</label>
                <select
                  className="admin-select"
                  value={item.icon || "Link"}
                  onChange={(e) => editNav(item.id, { icon: e.target.value })}
                >
                  {ICON_OPTIONS.map((ic) => (
                    <option key={ic} value={ic}>{ic}</option>
                  ))}
                </select>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10, flexWrap: "wrap", gap: 8 }}>
              <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
                <label className="admin-checkbox-row">
                  <input
                    type="checkbox"
                    checked={item.showOnMobile !== false}
                    onChange={(e) => editNav(item.id, { showOnMobile: e.target.checked })}
                  />
                  Show on mobile nav
                </label>
                <label className="admin-checkbox-row">
                  <input
                    type="checkbox"
                    checked={Boolean(item.isExternal)}
                    onChange={(e) => editNav(item.id, { isExternal: e.target.checked })}
                  />
                  External link
                </label>
              </div>
              <div style={{ display: "flex", gap: 5 }}>
                <button type="button" className="admin-icon-btn" disabled={idx === 0} onClick={() => moveNav(idx, -1)} title="Move up">
                  <ArrowUp size={14} />
                </button>
                <button type="button" className="admin-icon-btn" disabled={idx === navbar.length - 1} onClick={() => moveNav(idx, 1)} title="Move down">
                  <ArrowDown size={14} />
                </button>
                <button type="button" className="admin-icon-btn" onClick={() => editNav(item.id, { visible: item.visible === false })} title="Show/Hide">
                  {item.visible === false ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
                <button type="button" className="admin-icon-btn is-danger" onClick={() => removeNav(item.id)} title="Delete">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Section Order, Visibility & Headings */}
      <div className="admin-card">
        <div className="admin-card-header">
          <div className="admin-card-title">Section Order, Visibility & Headings</div>
        </div>
        {sections.map((sec, idx) => (
          <div className={`admin-item-card ${sec.visible === false ? "is-hidden-item" : ""}`} key={sec.id} style={{ padding: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10, gap: 10, flexWrap: "wrap" }}>
              <div>
                <strong>{sec.label || sec.id}</strong>{" "}
                <span className="admin-tab-count">#{sec.id} ({sec.type})</span>
              </div>
              <div style={{ display: "flex", gap: 5 }}>
                <button type="button" className="admin-icon-btn" disabled={idx === 0} onClick={() => moveSection(idx, -1)} title="Move up">
                  <ArrowUp size={14} />
                </button>
                <button type="button" className="admin-icon-btn" disabled={idx === sections.length - 1} onClick={() => moveSection(idx, 1)} title="Move down">
                  <ArrowDown size={14} />
                </button>
                <button type="button" className="admin-icon-btn" onClick={() => editSection(sec.id, { visible: sec.visible === false })} title="Toggle visibility">
                  {sec.visible === false ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>
            {sec.type !== "hero" && (
              <div className="admin-form-grid cols-3">
                <div className="admin-field">
                  <label>Eyebrow</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={sec.eyebrow || ""}
                    onChange={(e) => editSection(sec.id, { eyebrow: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Headline</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={sec.headline || ""}
                    onChange={(e) => editSection(sec.id, { headline: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Subtitle</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={sec.description || ""}
                    onChange={(e) => editSection(sec.id, { description: e.target.value })}
                  />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Custom Sections Editor */}
      <div className="admin-card">
        <div className="admin-card-header">
          <div className="admin-card-title">Custom Sections ({customSections.length})</div>
          <button type="button" className="admin-btn admin-btn-sm admin-btn-primary" onClick={addCustomSection}>
            <Plus size={13} /> New Section
          </button>
        </div>

        {customSections.length === 0 ? (
          <p style={{ fontSize: "0.86rem", color: "var(--text-3)" }}>
            Create custom sections like Certifications, Publications, Talks, Clubs, Gallery, or Research. Each section automatically adds a navbar link and supports photo slideshows, tags, and custom fields.
          </p>
        ) : (
          customSections.map((cs) => {
            const isOpen = expandedCustom === cs.id;
            return (
              <div className={`admin-item-card ${cs.visible === false ? "is-hidden-item" : ""}`} key={cs.id}>
                <div className="admin-item-summary" onClick={() => setExpandedCustom(isOpen ? null : cs.id)}>
                  <div className="admin-item-summary-left">
                    <div>
                      <div className="admin-item-title">{cs.headline || cs.label}</div>
                      <div className="admin-item-sub">
                        #{cs.id} · Layout: {cs.layout} · {(cs.items || []).length} items
                      </div>
                    </div>
                  </div>
                  <div className="admin-item-actions" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      className="admin-icon-btn"
                      onClick={() => updateCustomSection(cs.id, { visible: cs.visible === false })}
                    >
                      {cs.visible === false ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                    <button
                      type="button"
                      className="admin-icon-btn is-danger"
                      onClick={() => deleteCustomSection(cs.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                    <button
                      type="button"
                      className="admin-icon-btn"
                      onClick={() => setExpandedCustom(isOpen ? null : cs.id)}
                    >
                      {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="admin-item-body">
                    <div className="admin-form-grid">
                      <div className="admin-field">
                        <label>Nav Label</label>
                        <input
                          type="text"
                          className="admin-input"
                          value={cs.label}
                          onChange={(e) => updateCustomSection(cs.id, { label: e.target.value })}
                        />
                      </div>
                      <div className="admin-field">
                        <label>Layout Style</label>
                        <select
                          className="admin-select"
                          value={cs.layout || "cards"}
                          onChange={(e) => updateCustomSection(cs.id, { layout: e.target.value })}
                        >
                          <option value="cards">3-Column Cards</option>
                          <option value="grid">2-Column Grid</option>
                          <option value="list">List Stack</option>
                          <option value="gallery">Photo Gallery</option>
                        </select>
                      </div>
                      <div className="admin-field">
                        <label>Eyebrow</label>
                        <input
                          type="text"
                          className="admin-input"
                          value={cs.eyebrow || ""}
                          onChange={(e) => updateCustomSection(cs.id, { eyebrow: e.target.value })}
                        />
                      </div>
                      <div className="admin-field">
                        <label>Headline</label>
                        <input
                          type="text"
                          className="admin-input"
                          value={cs.headline || ""}
                          onChange={(e) => updateCustomSection(cs.id, { headline: e.target.value })}
                        />
                      </div>
                      <div className="admin-field span-2">
                        <label>Section Description</label>
                        <textarea
                          className="admin-textarea"
                          value={cs.description || ""}
                          onChange={(e) => updateCustomSection(cs.id, { description: e.target.value })}
                        />
                      </div>
                    </div>

                    <div style={{ marginTop: 18 }}>
                      <div className="admin-card-header">
                        <strong style={{ fontSize: "0.9rem" }}>Section Items ({(cs.items || []).length})</strong>
                        <button type="button" className="admin-btn admin-btn-sm admin-btn-primary" onClick={() => addCustomItem(cs.id)}>
                          <Plus size={12} /> Add Item
                        </button>
                      </div>
                      {(cs.items || []).map((item) => {
                        const open = expandedItem === item.id;
                        return (
                          <div className="admin-item-card" key={item.id}>
                            <div className="admin-item-summary" onClick={() => setExpandedItem(open ? null : item.id)}>
                              <div className="admin-item-summary-left">
                                <div>
                                  <div className="admin-item-title">{item.title}</div>
                                  <div className="admin-item-sub">{item.subtitle || item.date || "Item"}</div>
                                </div>
                              </div>
                              <div className="admin-item-actions" onClick={(e) => e.stopPropagation()}>
                                <button
                                  type="button"
                                  className="admin-icon-btn"
                                  onClick={() => updateCustomItem(cs.id, item.id, { visible: item.visible === false })}
                                >
                                  {item.visible === false ? <EyeOff size={14} /> : <Eye size={14} />}
                                </button>
                                <button
                                  type="button"
                                  className="admin-icon-btn is-danger"
                                  onClick={() => deleteCustomItem(cs.id, item.id)}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </div>
                            {open && (
                              <div className="admin-item-body">
                                <div className="admin-form-grid">
                                  <div className="admin-field">
                                    <label>Title</label>
                                    <input className="admin-input" value={item.title} onChange={(e) => updateCustomItem(cs.id, item.id, { title: e.target.value })} />
                                  </div>
                                  <div className="admin-field">
                                    <label>Subtitle</label>
                                    <input className="admin-input" value={item.subtitle || ""} onChange={(e) => updateCustomItem(cs.id, item.id, { subtitle: e.target.value })} />
                                  </div>
                                  <div className="admin-field">
                                    <label>Date</label>
                                    <input className="admin-input" value={item.date || ""} onChange={(e) => updateCustomItem(cs.id, item.id, { date: e.target.value })} />
                                  </div>
                                  <div className="admin-field">
                                    <label>Accent Color</label>
                                    <input type="color" className="admin-input" style={{ height: 38, padding: 4 }} value={item.color || "#2563eb"} onChange={(e) => updateCustomItem(cs.id, item.id, { color: e.target.value })} />
                                  </div>
                                  <div className="admin-field span-2">
                                    <label>External Link</label>
                                    <input className="admin-input" value={item.link || ""} onChange={(e) => updateCustomItem(cs.id, item.id, { link: e.target.value })} />
                                  </div>
                                  <div className="admin-field span-2">
                                    <label>Short Description</label>
                                    <textarea className="admin-textarea" value={item.description || ""} onChange={(e) => updateCustomItem(cs.id, item.id, { description: e.target.value })} />
                                  </div>
                                  <div className="admin-field span-2">
                                    <label>Full Story / Detail Page Description</label>
                                    <textarea className="admin-textarea" value={item.longDescription || ""} onChange={(e) => updateCustomItem(cs.id, item.id, { longDescription: e.target.value })} />
                                  </div>
                                  <TagsEditor tags={item.tags || []} onChange={(tags) => updateCustomItem(cs.id, item.id, { tags })} />
                                  <StringListEditor label="Highlights" items={item.highlights || []} onChange={(highlights) => updateCustomItem(cs.id, item.id, { highlights })} />
                                  <CustomFieldsEditor fields={item.customFields || []} onChange={(customFields) => updateCustomItem(cs.id, item.id, { customFields })} />
                                  <AdminMediaUploader
                                    images={item.images || []}
                                    onChange={(images) =>
                                      updateCustomItem(cs.id, item.id, {
                                        images,
                                        image: images[0]?.url || "",
                                      })
                                    }
                                    folder={`custom/${cs.id}`}
                                    token={token}
                                    label="Item Photos (Slideshow)"
                                  />
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Section Photos Assignment */}
      <div className="admin-card">
        <div className="admin-card-header">
          <div className="admin-card-title">Assign Photos to Any Section</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {sections.map((sec) => (
            <SinglePhotoEditor
              key={sec.id}
              sectionLabel={sec.label || sec.id}
              photo={draft.sectionPhotos?.[sec.id] || {}}
              token={token}
              existingPhotos={existingPhotos}
              onChange={(photo) =>
                updateDraft({
                  sectionPhotos: {
                    ...(draft.sectionPhotos || {}),
                    [sec.id]: photo,
                  },
                })
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
}
