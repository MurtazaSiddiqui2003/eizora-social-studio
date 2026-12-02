"use client";

import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { ArrowLeft, Check, ImagePlus, Layers3, Plus, Save, Trash2 } from "lucide-react";
import { db } from "@/lib/db";
import type { Brand, BrandVoice } from "@/lib/db/schema";

type Props = {
  brands: Brand[];
  initialBrandId?: string;
  onBrandsChange: (brands: Brand[]) => void;
  onCreateBrand: () => void;
  onBack: () => void;
};

const voices: { value: BrandVoice; label: string; detail: string }[] = [
  { value: "professional", label: "Professional", detail: "Clear, credible and polished" },
  { value: "friendly", label: "Friendly", detail: "Warm, approachable and human" },
  { value: "bold", label: "Bold", detail: "Confident, direct and distinctive" },
  { value: "playful", label: "Playful", detail: "Light, expressive and energetic" },
  { value: "minimal", label: "Minimal", detail: "Simple, concise and refined" },
  { value: "custom", label: "Custom", detail: "Describe your own brand voice" },
];

export default function BrandStudio({ brands, initialBrandId, onBrandsChange, onCreateBrand, onBack }: Props) {
  const [selectedId, setSelectedId] = useState(initialBrandId || brands[0]?.id || "");
  const selected = useMemo(() => brands.find((brand) => brand.id === selectedId), [brands, selectedId]);
  const [form, setForm] = useState<Brand | null>(selected ?? null);
  const [pillarsText, setPillarsText] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialBrandId && initialBrandId !== selectedId) setSelectedId(initialBrandId);
  }, [initialBrandId, selectedId]);

  useEffect(() => {
    setForm(selected ?? null);
    setPillarsText(selected?.contentPillars.join("\n") ?? "");
    setMessage("");
    setError("");
  }, [selected]);

  function update<K extends keyof Brand>(key: K, value: Brand[K]) {
    setForm((current) => current ? { ...current, [key]: value } : current);
    setMessage("");
  }

  async function saveBrand(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form || !form.name.trim()) return;
    setSaving(true);
    setError("");
    setMessage("");
    const updated: Brand = {
      ...form,
      name: form.name.trim(),
      contentPillars: pillarsText.split(/[\n,]/).map((item) => item.trim()).filter(Boolean),
      updatedAt: new Date().toISOString(),
    };
    try {
      await db.brands.put(updated);
      onBrandsChange(brands.map((brand) => brand.id === updated.id ? updated : brand).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)));
      setForm(updated);
      setMessage("Your brand profile has been saved.");
    } catch {
      setError("We couldn't save these changes. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function uploadLogo(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || !form) return;
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError("Please choose an image smaller than 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        update("logoDataUrl", reader.result);
        setError("");
      }
    };
    reader.onerror = () => setError("We couldn't read that image. Please try another file.");
    reader.readAsDataURL(file);
    event.target.value = "";
  }

  async function deleteBrand() {
    if (!form || !window.confirm(`Delete “${form.name}”? This removes its brand profile from this browser.`)) return;
    try {
      await db.brands.delete(form.id);
      const remaining = brands.filter((brand) => brand.id !== form.id);
      onBrandsChange(remaining);
      setSelectedId(remaining[0]?.id ?? "");
      setMessage("");
      setError("");
    } catch {
      setError("We couldn't delete this brand. Please try again.");
    }
  }

  return (
    <div className="page-content brand-studio-page">
      <div className="brand-studio-heading">
        <div>
          <button className="back-link" onClick={onBack}><ArrowLeft size={14} /> Back to overview</button>
          <div className="eyebrow"><span className="eyebrow-dot" /> YOUR BRAND IDENTITIES</div>
          <h1>Brand <span>Studio.</span></h1>
          <p className="welcome-subtitle">Build a distinct identity for every brand you create content for.</p>
        </div>
        <button className="primary-button" onClick={onCreateBrand}><Plus size={16} /> Add a brand</button>
      </div>

      {brands.length === 0 ? (
        <section className="brand-studio-empty">
          <div className="empty-visual"><div><Layers3 size={25} /></div></div>
          <h2>Your brand workspace is ready.</h2>
          <p>Create your first brand profile to define its audience, voice, visual identity and content pillars.</p>
          <button className="primary-button" onClick={onCreateBrand}><Plus size={16} /> Create your first brand</button>
        </section>
      ) : (
        <div className="brand-studio-layout">
          <aside className="brand-picker-panel">
            <div className="brand-picker-heading"><div><strong>Your brands</strong><span>{brands.length} {brands.length === 1 ? "profile" : "profiles"}</span></div><button className="icon-button small-plus" onClick={onCreateBrand} aria-label="Add brand"><Plus size={16} /></button></div>
            <div className="brand-picker-list">
              {brands.map((brand) => (
                <button key={brand.id} className={`brand-picker-item ${selectedId === brand.id ? "selected" : ""}`} onClick={() => setSelectedId(brand.id)}>
                  <span className="brand-picker-avatar" style={{ background: brand.primaryColor }}>{brand.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("")}</span>
                  <span className="brand-picker-copy"><strong>{brand.name}</strong><small>{brand.industry || "Add an industry"}</small></span>
                </button>
              ))}
            </div>
            <p className="brand-picker-note">Your profiles are stored in this browser on this device.</p>
          </aside>

          {form && (
            <form className="brand-editor" onSubmit={saveBrand}>
              <div className="brand-editor-header">
                <div><div className="eyebrow"><span className="eyebrow-dot" /> BRAND PROFILE</div><h2>Identity &amp; guidelines</h2><p>These details will guide future content created for this brand.</p></div>
                <button className="danger-button" type="button" onClick={deleteBrand}><Trash2 size={14} /> Delete brand</button>
              </div>

              <section className="brand-editor-section">
                <div className="editor-section-title"><span>01</span><div><strong>Brand basics</strong><small>The essentials behind this identity.</small></div></div>
                <div className="brand-form-grid">
                  <label>Brand name<input required value={form.name} onChange={(event) => update("name", event.target.value)} placeholder="Your brand name" /></label>
                  <label>Industry<input value={form.industry} onChange={(event) => update("industry", event.target.value)} placeholder="e.g. Fashion, beauty, technology" /></label>
                  <label className="full-field">Description<textarea rows={3} value={form.description} onChange={(event) => update("description", event.target.value)} placeholder="What does this brand do? What makes it different?" /></label>
                  <label className="full-field">Target audience<textarea rows={2} value={form.audience} onChange={(event) => update("audience", event.target.value)} placeholder="Who does this brand serve?" /></label>
                </div>
              </section>

              <section className="brand-editor-section">
                <div className="editor-section-title"><span>02</span><div><strong>Visual identity</strong><small>Set the look and feel for this brand.</small></div></div>
                <div className="visual-identity-grid">
                  <div className="logo-upload-area">
                    <div className="logo-preview" style={{ background: form.secondaryColor }}>{form.logoDataUrl ? <img src={form.logoDataUrl} alt={`${form.name} logo`} /> : <span style={{ color: form.primaryColor }}>{form.name.trim().slice(0, 2).toUpperCase() || "BR"}</span>}</div>
                    <div><strong>Brand logo</strong><p>PNG, JPG, SVG or WebP. Max 2 MB.</p><label className="upload-button"><ImagePlus size={14} /> {form.logoDataUrl ? "Change logo" : "Upload logo"}<input type="file" accept="image/*" onChange={uploadLogo} /></label>{form.logoDataUrl && <button className="remove-logo" type="button" onClick={() => update("logoDataUrl", undefined)}>Remove logo</button>}</div>
                  </div>
                  <label className="color-field">Primary color<span className="color-input-wrap"><input type="color" value={form.primaryColor} onChange={(event) => update("primaryColor", event.target.value)} /><code>{form.primaryColor.toUpperCase()}</code></span></label>
                  <label className="color-field">Secondary color<span className="color-input-wrap"><input type="color" value={form.secondaryColor} onChange={(event) => update("secondaryColor", event.target.value)} /><code>{form.secondaryColor.toUpperCase()}</code></span></label>
                </div>
              </section>

              <section className="brand-editor-section">
                <div className="editor-section-title"><span>03</span><div><strong>Brand voice</strong><small>How should this brand sound?</small></div></div>
                <div className="voice-options">
                  {voices.map((voice) => <button type="button" key={voice.value} className={`voice-option ${form.voice === voice.value ? "active" : ""}`} onClick={() => update("voice", voice.value)}><span className="voice-radio">{form.voice === voice.value && <Check size={11} />}</span><span><strong>{voice.label}</strong><small>{voice.detail}</small></span></button>)}
                </div>
                {form.voice === "custom" && <label className="custom-voice-field">Describe your brand voice<textarea rows={3} value={form.customVoice ?? ""} onChange={(event) => update("customVoice", event.target.value)} placeholder="e.g. Expert but approachable, optimistic and concise..." /></label>}
              </section>

              <section className="brand-editor-section">
                <div className="editor-section-title"><span>04</span><div><strong>Content pillars</strong><small>Core themes this brand should consistently talk about.</small></div></div>
                <label className="pillars-field">Add one pillar per line<textarea rows={4} value={pillarsText} onChange={(event) => setPillarsText(event.target.value)} placeholder={"Product education\nBehind the scenes\nCustomer stories\nTips and inspiration"} /></label>
                <p className="field-hint">You can also separate pillars with commas. These will help organise future content ideas.</p>
              </section>

              <div className="brand-save-row">
                <div className="save-feedback">{error && <span className="save-error">{error}</span>}{message && <span className="save-success"><Check size={14} /> {message}</span>}</div>
                <button className="primary-button" type="submit" disabled={saving || !form.name.trim()}><Save size={15} /> {saving ? "Saving..." : "Save brand profile"}</button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
