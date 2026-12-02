"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  ArrowUpRight, Bell, CalendarDays, ChevronDown, CircleHelp, Command,
  FileText, FolderOpen, Grid2X2, Layers3, Lightbulb, Menu, MessageSquareText,
  Plus, Search, Settings2, Sparkles, Target, WandSparkles, X, Palette,
} from "lucide-react";
import { db } from "@/lib/db";
import type { Brand } from "@/lib/db/schema";
import BrandStudio from "@/components/brand-studio";

const navigation = [
  { label: "Overview", icon: Grid2X2 },
  { label: "Content Studio", icon: WandSparkles, soon: true },
  { label: "Brand Studio", icon: Palette },
  { label: "Content Planner", icon: CalendarDays, soon: true },
  { label: "Campaigns", icon: Target, soon: true },
  { label: "Ideas & Strategy", icon: Lightbulb, soon: true },
  { label: "My Library", icon: FolderOpen, soon: true },
];

function initials(name: string) {
  return name.trim().split(/\\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "B";
}

export default function DashboardPage() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [activeBrand, setActiveBrand] = useState("all");
  const [activeSection, setActiveSection] = useState<"overview" | "brands">("overview");
  const [showBrandModal, setShowBrandModal] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [brandName, setBrandName] = useState("");
  const [industry, setIndustry] = useState("");
  const [audience, setAudience] = useState("");
  const [voice, setVoice] = useState<Brand["voice"]>("professional");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let alive = true;
    db.brands.orderBy("updatedAt").reverse().toArray()
      .then((items) => { if (alive) setBrands(items); })
      .catch(() => { if (alive) setBrands([]); });
    return () => { alive = false; };
  }, []);

  const selectedBrand = useMemo(
    () => brands.find((brand) => brand.id === activeBrand),
    [brands, activeBrand],
  );

  async function createBrand(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!brandName.trim()) return;
    setSaving(true);
    const now = new Date().toISOString();
    const brand: Brand = {
      id: crypto.randomUUID(),
      name: brandName.trim(),
      description: "",
      industry: industry.trim(),
      audience: audience.trim(),
      voice,
      primaryColor: "#8B5CF6",
      secondaryColor: "#171522",
      contentPillars: [],
      createdAt: now,
      updatedAt: now,
    };
    try {
      await db.brands.add(brand);
      setBrands((current) => [brand, ...current]);
      setActiveBrand(brand.id);
      setBrandName("");
      setIndustry("");
      setAudience("");
      setVoice("professional");
      setShowBrandModal(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="app-shell">
      {mobileNav && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileNav(false)} />}
      <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        <div className="brand-lockup">
          <div className="brand-mark"><Layers3 size={21} strokeWidth={2.2} /></div>
          <div><div className="brand-name">eizora<span>social</span></div><div className="brand-caption">STUDIO</div></div>
          <button className="icon-button sidebar-close" onClick={() => setMobileNav(false)} aria-label="Close menu"><X size={18} /></button>
        </div>

        <button className="workspace-switcher">
          <div className="workspace-avatar">E</div>
          <div className="workspace-copy"><strong>My Workspace</strong><span>Personal workspace</span></div>
          <ChevronDown size={15} className="muted-icon" />
        </button>

        <div className="side-label">WORKSPACE</div>
        <nav className="nav-list" aria-label="Main navigation">
          {navigation.map((item, index) => {
            const Icon = item.icon;
            return (
              <button key={item.label} className={`nav-item ${index === 0 && activeSection === "overview" ? "nav-active" : index === 2 && activeSection === "brands" ? "nav-active" : ""}`} onClick={() => { if (index === 0) setActiveSection("overview"); if (index === 2) setActiveSection("brands"); }}>
                <Icon size={17} /><span>{item.label}</span>
                {item.soon && <span className="nav-soon">SOON</span>}
              </button>
            );
          })}
        </nav>

        <div className="side-label brands-label">YOUR BRANDS <button onClick={() => setShowBrandModal(true)} aria-label="Add brand"><Plus size={15} /></button></div>
        <div className="brand-list">
          {brands.length === 0 ? <div className="brand-list-empty">Your brand profiles will appear here.</div> : brands.map((brand) => (
            <button key={brand.id} className={`brand-list-item ${activeBrand === brand.id ? "brand-list-active" : ""}`} onClick={() => { setActiveBrand(brand.id); setActiveSection("brands"); }}>
              <span className="mini-brand-avatar" style={{ background: brand.primaryColor }}>{initials(brand.name)}</span>
              <span>{brand.name}</span>
            </button>
          ))}
        </div>

        <div className="sidebar-bottom">
          <div className="upgrade-card"><div className="upgrade-icon"><Sparkles size={16} /></div><strong>Your creative space.</strong><p>Build a consistent social presence, one idea at a time.</p></div>
          <button className="nav-item"><Settings2 size={17} /><span>Settings</span></button>
          <div className="sidebar-footer"><div className="footer-mark">E</div><div><strong>Eizora Labs</strong><span>We build. We improve. We grow.</span></div></div>
        </div>
      </aside>

      <section className="main-panel">
        <header className="topbar">
          <div className="topbar-left"><button className="icon-button mobile-menu" onClick={() => setMobileNav(true)} aria-label="Open menu"><Menu size={19} /></button><div className="breadcrumb">Workspace <span>/</span> <strong>{activeSection === "brands" ? "Brand Studio" : "Overview"}</strong></div></div>
          <div className="topbar-actions">
            <div className="search-box"><Search size={15} /><span>Search anything...</span><kbd><Command size={10} /> K</kbd></div>
            <button className="icon-button notification-button" aria-label="Notifications"><Bell size={17} /><i /></button>
            <div className="profile-avatar">M</div>
          </div>
        </header>

        {activeSection === "brands" ? <BrandStudio brands={brands} initialBrandId={activeBrand === "all" ? brands[0]?.id : activeBrand} onBrandsChange={(updated) => { setBrands(updated); if (activeBrand !== "all" && !updated.some((brand) => brand.id === activeBrand)) setActiveBrand(updated[0]?.id ?? "all"); }} onCreateBrand={() => setShowBrandModal(true)} onBack={() => setActiveSection("overview")} /> : <div className="page-content">
          <div className="welcome-row">
            <div><div className="eyebrow"><span className="eyebrow-dot" /> YOUR CREATIVE WORKSPACE</div><h1>Make something <span>worth sharing.</span></h1><p className="welcome-subtitle">Your social media command centre. Ideas, content and campaigns — all in one place.</p></div>
            <button className="primary-button" onClick={() => setShowBrandModal(true)}><Plus size={17} /> Add a brand</button>
          </div>

          <section className="hero-banner">
            <div className="hero-glow" /><div className="hero-content"><div className="hero-kicker"><Sparkles size={13} /> MEET YOUR CREATIVE WORKSPACE</div><h2>One space.<br /><span>Every brand. Every idea.</span></h2><p>Build your brand voice, turn ideas into scroll-stopping content, and keep your entire social presence moving forward.</p><button className="hero-button" onClick={() => setShowBrandModal(true)}>Set up your first brand <ArrowUpRight size={16} /></button></div>
            <div className="hero-art" aria-hidden="true"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="orbit-core"><Layers3 size={42} /></div><div className="float-card float-card-one"><Sparkles size={15} /><span>Ideas, meet execution.</span></div><div className="float-card float-card-two"><MessageSquareText size={15} /><span>Your voice, everywhere.</span></div><div className="float-dot dot-one" /><div className="float-dot dot-two" /></div>
          </section>

          <div className="section-heading"><div><h3>Your overview</h3><p>A quick look at your creative activity.</p></div>{brands.length > 0 && <button className="filter-button" onClick={() => setActiveBrand(activeBrand === "all" ? brands[0].id : "all")}>{selectedBrand?.name ?? "All brands"} <ChevronDown size={14} /></button>}</div>
          <div className="stats-grid">
            <div className="stat-card"><div className="stat-top"><span>Brand profiles</span><div className="stat-icon purple"><Layers3 size={17} /></div></div><div className="stat-number">{brands.length.toString().padStart(2, "0")}</div><div className="stat-foot">Your brand identities</div></div>
            <div className="stat-card"><div className="stat-top"><span>Content pieces</span><div className="stat-icon blue"><FileText size={17} /></div></div><div className="stat-number">—</div><div className="stat-foot">Your content library</div></div>
            <div className="stat-card"><div className="stat-top"><span>Active campaigns</span><div className="stat-icon pink"><Target size={17} /></div></div><div className="stat-number">—</div><div className="stat-foot">Campaigns in progress</div></div>
            <div className="stat-card"><div className="stat-top"><span>Planned posts</span><div className="stat-icon amber"><CalendarDays size={17} /></div></div><div className="stat-number">—</div><div className="stat-foot">Coming up on your calendar</div></div>
          </div>

          <div className="lower-grid">
            <section className="content-panel">
              <div className="panel-heading"><div><h3>Get started</h3><p>Your next steps to a more organised social presence.</p></div><span className="step-count">01 / 03</span></div>
              <div className="getting-started">
                <div className="start-icon"><Palette size={19} /></div><div className="start-copy"><strong>Set up your first brand</strong><p>Add your brand details, audience and voice to make every piece of content feel like you.</p><button className="text-action" onClick={() => setShowBrandModal(true)}>Create brand profile <ArrowUpRight size={14} /></button></div><span className="step-number">01</span>
              </div>
              <div className="getting-started muted-step"><div className="start-icon"><WandSparkles size={19} /></div><div className="start-copy"><strong>Bring your first idea to life</strong><p>Turn a thought into a post, carousel, story or short-form video concept.</p><span className="coming-label">CONTENT STUDIO · COMING NEXT</span></div><span className="step-number">02</span></div>
              <div className="getting-started muted-step"><div className="start-icon"><CalendarDays size={19} /></div><div className="start-copy"><strong>Plan your content</strong><p>Build a rhythm and organise your ideas into a content calendar.</p><span className="coming-label">PLANNER · COMING SOON</span></div><span className="step-number">03</span></div>
            </section>

            <section className="content-panel brand-panel">
              <div className="panel-heading"><div><h3>Your brands</h3><p>Switch between the identities you manage.</p></div><button className="icon-button small-plus" onClick={() => setShowBrandModal(true)} aria-label="Add brand"><Plus size={17} /></button></div>
              {brands.length === 0 ? <div className="empty-brands"><div className="empty-visual"><div><Layers3 size={25} /></div><span className="empty-spark spark-a">✦</span><span className="empty-spark spark-b">✧</span></div><strong>Your brand universe starts here.</strong><p>Create a profile for every brand you manage. Each one gets its own voice, audience and identity.</p><button className="secondary-button" onClick={() => setShowBrandModal(true)}><Plus size={15} /> Create your first brand</button></div> : <div className="brand-cards">{brands.slice(0, 4).map((brand) => <button className="brand-card" key={brand.id} onClick={() => { setActiveBrand(brand.id); setActiveSection("brands"); }}><span className="mini-brand-avatar large" style={{ background: brand.primaryColor }}>{initials(brand.name)}</span><span className="brand-card-copy"><strong>{brand.name}</strong><small>{brand.industry || "Brand profile"}</small></span><ArrowUpRight size={15} /></button>)}</div>}
            </section>
          </div>
          <footer className="page-footer"><span>© 2026 Eizora Labs</span><span>We build. We improve. We grow.</span><a href="mailto:hello@eizoralabs.com"><CircleHelp size={13} /> Need help?</a></footer>
        </div>}
      </section>

      {showBrandModal && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowBrandModal(false); }}><section className="brand-modal" role="dialog" aria-modal="true" aria-labelledby="brand-modal-title"><div className="modal-header"><div><div className="eyebrow"><span className="eyebrow-dot" /> BRAND STUDIO</div><h2 id="brand-modal-title">Create a brand profile</h2><p>Give each brand its own identity and creative direction.</p></div><button className="icon-button" onClick={() => setShowBrandModal(false)} aria-label="Close"><X size={18} /></button></div><form onSubmit={createBrand}><label>Brand name <input autoFocus required value={brandName} onChange={(event) => setBrandName(event.target.value)} placeholder="e.g. Featherhead Baby" /></label><label>Industry <input value={industry} onChange={(event) => setIndustry(event.target.value)} placeholder="e.g. Fashion, beauty, technology" /></label><label>Target audience <input value={audience} onChange={(event) => setAudience(event.target.value)} placeholder="Who are you creating content for?" /></label><label>Brand voice <select value={voice} onChange={(event) => setVoice(event.target.value as Brand["voice"])}><option value="professional">Professional</option><option value="friendly">Friendly</option><option value="bold">Bold</option><option value="playful">Playful</option><option value="minimal">Minimal</option><option value="custom">Customise later</option></select></label><div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setShowBrandModal(false)}>Cancel</button><button type="submit" className="primary-button" disabled={saving || !brandName.trim()}>{saving ? "Creating..." : "Create brand"} <ArrowUpRight size={15} /></button></div></form></section></div>}
    </main>
  );
}
