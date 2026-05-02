// Option 2: Neon Grid
// Cyber/SF aesthetic. Grid lines, glow effects, neon cyan/magenta on deep
// near-black. Light mode = clean grid on warm white with the same geometry.
//
// Uses Space Grotesk display + JetBrains Mono accents. No emoji. No gradients
// other than the soft radial glow under the hero.
//
// Variant key: 'neon'

(function () {
  const { useState, useMemo } = React;

  const themes = {
    dark: {
      bg: '#070914',
      bg2: '#0c1126',
      panel: 'rgba(15, 20, 40, 0.55)',
      panelSolid: '#0c1126',
      grid: 'rgba(127, 165, 255, 0.06)',
      gridStrong: 'rgba(127, 165, 255, 0.14)',
      border: 'rgba(127, 165, 255, 0.18)',
      borderHover: 'rgba(95, 247, 199, 0.55)',
      dim: '#5a6a8a',
      mid: '#8fa3c8',
      fg: '#cdd9ee',
      bright: '#f3f7ff',
      accent: '#5ff7c7',  // cyan-mint
      accent2: '#ff4fbd', // magenta
      accent3: '#7dc8ff', // blue
      glow: 'rgba(95, 247, 199, 0.18)',
      glow2: 'rgba(255, 79, 189, 0.12)',
    },
    light: {
      bg: '#f8f6f0',
      bg2: '#efece2',
      panel: 'rgba(255, 255, 255, 0.65)',
      panelSolid: '#ffffff',
      grid: 'rgba(20, 30, 60, 0.05)',
      gridStrong: 'rgba(20, 30, 60, 0.10)',
      border: 'rgba(20, 30, 60, 0.14)',
      borderHover: 'rgba(20, 100, 80, 0.6)',
      dim: '#9a8e74',
      mid: '#5a5040',
      fg: '#2a2418',
      bright: '#0a0806',
      accent: '#0a8a64',
      accent2: '#c4337c',
      accent3: '#1f5fb3',
      glow: 'rgba(10, 138, 100, 0.10)',
      glow2: 'rgba(196, 51, 124, 0.08)',
    },
  };

  function relTime(d) {
    if (!d) return '';
    const diff = (new Date() - new Date(d)) / 86400000;
    if (diff < 7) return Math.max(1, Math.floor(diff)) + 'd';
    if (diff < 30) return Math.floor(diff / 7) + 'w';
    if (diff < 365) return Math.floor(diff / 30) + 'mo';
    return Math.floor(diff / 365) + 'y';
  }

  if (!document.getElementById('neon-grid-styles')) {
    const s = document.createElement('style');
    s.id = 'neon-grid-styles';
    s.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
      .neon-root { font-family: 'Space Grotesk', system-ui, sans-serif; }
      .neon-root *, .neon-root *::before, .neon-root *::after { box-sizing: border-box; }
      .neon-mono { font-family: 'JetBrains Mono', ui-monospace, monospace; font-size: 11px; letter-spacing: .04em; }
      .neon-bg-grid {
        position: absolute; inset: 0; pointer-events: none;
        background-image:
          linear-gradient(to right, var(--neon-grid) 1px, transparent 1px),
          linear-gradient(to bottom, var(--neon-grid) 1px, transparent 1px);
        background-size: 56px 56px;
        mask-image: radial-gradient(ellipse 1200px 800px at 50% 0%, #000 30%, transparent 80%);
      }
      .neon-glow {
        position: absolute; inset: 0; pointer-events: none;
        background:
          radial-gradient(ellipse 700px 400px at 20% 10%, var(--neon-glow), transparent 60%),
          radial-gradient(ellipse 600px 350px at 85% 30%, var(--neon-glow2), transparent 60%);
      }
      .neon-card {
        position: relative;
        background: var(--neon-panel);
        backdrop-filter: blur(8px);
        border: 1px solid var(--neon-border);
        padding: 18px 18px 16px;
        transition: border-color .2s, transform .2s, box-shadow .2s;
        overflow: hidden;
      }
      .neon-card::before {
        content: ''; position: absolute; top: 0; left: 0; width: 14px; height: 14px;
        border-top: 1.5px solid var(--neon-accent); border-left: 1.5px solid var(--neon-accent);
        opacity: .7; transition: opacity .2s, width .2s, height .2s;
      }
      .neon-card::after {
        content: ''; position: absolute; bottom: 0; right: 0; width: 14px; height: 14px;
        border-bottom: 1.5px solid var(--neon-accent2); border-right: 1.5px solid var(--neon-accent2);
        opacity: .7; transition: opacity .2s, width .2s, height .2s;
      }
      .neon-card:hover { border-color: var(--neon-border-hover); transform: translateY(-2px); box-shadow: 0 12px 30px -10px var(--neon-glow); }
      .neon-card:hover::before, .neon-card:hover::after { width: 20px; height: 20px; opacity: 1; }
      .neon-card.neon-dragging { opacity: .35; }
      .neon-card.neon-drag-over { box-shadow: 0 0 0 2px var(--neon-accent); }
      .neon-btn { font-family: 'JetBrains Mono', monospace; font-size: 11px; letter-spacing: .08em; text-transform: uppercase;
        padding: 7px 14px; background: transparent; border: 1px solid var(--neon-border); color: var(--neon-mid);
        cursor: pointer; transition: all .15s; position: relative; }
      .neon-btn:hover { color: var(--neon-bright); border-color: var(--neon-accent); box-shadow: inset 0 0 0 1px var(--neon-accent); }
      .neon-btn.is-active { color: var(--neon-bg); background: var(--neon-accent); border-color: var(--neon-accent); }
      .neon-btn.is-primary { color: var(--neon-accent); border-color: var(--neon-accent); }
      .neon-btn.is-primary:hover { background: var(--neon-accent); color: var(--neon-bg); }
      .neon-input { background: transparent; border: none; outline: none; color: var(--neon-bright); font: inherit; padding: 0; width: 100%; }
      .neon-input::placeholder { color: var(--neon-dim); }
      .neon-tag { font-family: 'JetBrains Mono', monospace; font-size: 10px; letter-spacing: .04em;
        padding: 3px 8px; border: 1px solid var(--neon-border); color: var(--neon-mid);
        cursor: pointer; transition: all .12s; text-transform: lowercase; background: transparent; }
      .neon-tag:hover { color: var(--neon-accent); border-color: var(--neon-accent); }
      .neon-tag.is-active { background: var(--neon-accent); color: var(--neon-bg); border-color: var(--neon-accent); }
      .neon-link { color: var(--neon-accent); text-decoration: none; font-family: 'JetBrains Mono', monospace; font-size: 11px; letter-spacing: .08em; text-transform: uppercase; }
      .neon-link:hover { color: var(--neon-bright); text-shadow: 0 0 12px var(--neon-accent); }
      .neon-link2 { color: var(--neon-accent2); text-decoration: none; font-family: 'JetBrains Mono', monospace; font-size: 11px; letter-spacing: .08em; text-transform: uppercase; }
      .neon-link2:hover { color: var(--neon-bright); text-shadow: 0 0 12px var(--neon-accent2); }
      .neon-grid-cards { display: grid; gap: 16px; grid-template-columns: repeat(auto-fill, minmax(310px, 1fr)); }
      .neon-list { display: flex; flex-direction: column; gap: 6px; }
      .neon-list .neon-card { padding: 12px 16px; }
      .neon-modal-bg { position: fixed; inset: 0; background: rgba(0,0,0,.7); backdrop-filter: blur(4px); z-index: 200; display: flex; align-items: center; justify-content: center; }
      .neon-modal { background: var(--neon-bg2); border: 1px solid var(--neon-accent); padding: 28px; width: min(560px, 92vw); max-height: 90vh; overflow: auto;
        position: relative; }
      .neon-modal::before { content: ''; position: absolute; top: -1px; left: -1px; right: -1px; height: 2px; background: linear-gradient(to right, var(--neon-accent), var(--neon-accent2)); }
      .neon-field { display: block; margin-bottom: 14px; }
      .neon-field label { display: block; color: var(--neon-mid); font: 11px/1 'JetBrains Mono', monospace; letter-spacing: .12em; text-transform: uppercase; margin-bottom: 5px; }
      .neon-field input, .neon-field textarea { width: 100%; background: var(--neon-panel-solid); border: 1px solid var(--neon-border); color: var(--neon-bright); padding: 9px 11px; font: inherit; outline: none; }
      .neon-field input:focus, .neon-field textarea:focus { border-color: var(--neon-accent); box-shadow: 0 0 0 2px var(--neon-glow); }
      .neon-field textarea { resize: vertical; min-height: 64px; font-family: inherit; }
      .neon-thumb { aspect-ratio: 16 / 9; background: var(--neon-bg2); border-bottom: 1px solid var(--neon-border); margin: -18px -18px 14px;
        position: relative; overflow: hidden;
        background-image: repeating-linear-gradient(135deg, transparent 0 14px, var(--neon-grid-strong) 14px 15px); }
      .neon-thumb-label { position: absolute; bottom: 6px; right: 8px; font: 10px/1 'JetBrains Mono', monospace; color: var(--neon-dim); letter-spacing: .08em; }
      .neon-grip { cursor: grab; color: var(--neon-dim); padding: 0 6px 0 0; user-select: none; font: 11px/1 'JetBrains Mono', monospace; }
      .neon-grip:active { cursor: grabbing; }
      .neon-divider { height: 1px; background: var(--neon-border); margin: 14px 0; }
    `;
    document.head.appendChild(s);
  }

  function NeonGrid() {
    const portfolio = window.usePortfolio('neon');
    const [theme, setTheme] = useState('dark');
    const [layout, setLayout] = useState('grid');
    const [query, setQuery] = useState('');
    const [activeTags, setActiveTags] = useState([]);
    const [sort, setSort] = useState('newest');
    const [modal, setModal] = useState(null);
    const [dragId, setDragId] = useState(null);
    const [dragOverId, setDragOverId] = useState(null);

    const t = themes[theme];
    const cssVars = {
      '--neon-bg': t.bg, '--neon-bg2': t.bg2, '--neon-panel': t.panel, '--neon-panel-solid': t.panelSolid,
      '--neon-grid': t.grid, '--neon-grid-strong': t.gridStrong, '--neon-border': t.border, '--neon-border-hover': t.borderHover,
      '--neon-dim': t.dim, '--neon-mid': t.mid, '--neon-fg': t.fg, '--neon-bright': t.bright,
      '--neon-accent': t.accent, '--neon-accent2': t.accent2, '--neon-accent3': t.accent3,
      '--neon-glow': t.glow, '--neon-glow2': t.glow2,
    };

    const projects = portfolio.data?.projects || [];
    const about = portfolio.data?.about || { name: '', tagline: '', bio: '', email: '', github: '' };

    const allTags = useMemo(() => {
      const set = new Set();
      projects.forEach((p) => (p.tags || []).forEach((tg) => set.add(tg)));
      return [...set].sort();
    }, [projects]);

    const filtered = useMemo(() => {
      let list = projects;
      if (query) {
        const q = query.toLowerCase();
        list = list.filter((p) =>
          p.title.toLowerCase().includes(q) ||
          (p.description || '').toLowerCase().includes(q) ||
          (p.tags || []).some((tg) => tg.includes(q))
        );
      }
      if (activeTags.length) list = list.filter((p) => activeTags.every((tg) => (p.tags || []).includes(tg)));
      const sorted = [...list];
      if (sort === 'newest') sorted.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      else if (sort === 'name') sorted.sort((a, b) => a.title.localeCompare(b.title));
      return sorted;
    }, [projects, query, activeTags, sort]);

    if (!portfolio.data) {
      return <div style={{ ...cssVars, background: t.bg, color: t.fg, minHeight: '100vh', padding: 40 }}>...</div>;
    }
    const { addProject, updateProject, deleteProject, reorderProjects, exportJson, reset } = portfolio;

    const toggleTag = (tag) => setActiveTags((a) => a.includes(tag) ? a.filter((x) => x !== tag) : [...a, tag]);
    const onDrop = (targetId) => {
      if (!dragId || dragId === targetId) { setDragId(null); setDragOverId(null); return; }
      const newOrder = [...projects];
      const fromIdx = newOrder.findIndex((p) => p.id === dragId);
      const toIdx = newOrder.findIndex((p) => p.id === targetId);
      const [moved] = newOrder.splice(fromIdx, 1);
      newOrder.splice(toIdx, 0, moved);
      reorderProjects(newOrder);
      setDragId(null); setDragOverId(null); setSort('manual');
    };

    return (
      <div className="neon-root" style={{ ...cssVars, background: t.bg, color: t.fg, minHeight: '100vh', position: 'relative', overflow: 'hidden' }}>
        <div className="neon-bg-grid" />
        <div className="neon-glow" />

        <div style={{ position: 'relative', maxWidth: 1180, margin: '0 auto', padding: '36px 32px 80px' }}>

          {/* TOP BAR */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 50 }}>
            <div className="neon-mono" style={{ color: t.dim }}>
              <span style={{ color: t.accent }}>●</span> SYS.PORTFOLIO <span style={{ color: t.dim }}>/</span> v2.0.26
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="neon-btn" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? 'DARK' : 'LIGHT'}</button>
              <button className="neon-btn" onClick={exportJson}>Export</button>
              <button className="neon-btn" onClick={() => { if (confirm('Reset to projects.json?')) reset(); }}>Reset</button>
            </div>
          </div>

          {/* HERO */}
          <header style={{ marginBottom: 56, position: 'relative' }}>
            <div className="neon-mono" style={{ color: t.dim, marginBottom: 14 }}>
              <span style={{ color: t.accent2 }}>▼</span> IDENTITY · 0x01
            </div>
            <h1 style={{
              fontSize: 'clamp(56px, 11vw, 132px)', fontWeight: 700, letterSpacing: '-.04em', lineHeight: .92,
              margin: '0 0 18px', color: t.bright,
            }}>
              {about.name}<span style={{ color: t.accent }}>.</span>
            </h1>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 18, flexWrap: 'wrap', marginBottom: 22 }}>
              <span style={{ fontSize: 22, color: t.accent, fontWeight: 500 }}>{about.tagline}</span>
              <span className="neon-mono" style={{ color: t.dim }}>// {projects.length} projects · live</span>
            </div>
            <p style={{ fontSize: 15, lineHeight: 1.65, color: t.fg, margin: 0, maxWidth: 600 }}>
              {about.bio}
            </p>
            <div style={{ display: 'flex', gap: 22, marginTop: 22 }}>
              <a href={about.github} target="_blank" rel="noreferrer" className="neon-link">→ github</a>
              <a href={`mailto:${about.email}`} className="neon-link2">→ email</a>
            </div>
          </header>

          {/* CONTROL BAR */}
          <div style={{ marginBottom: 22 }}>
            <div className="neon-mono" style={{ color: t.dim, marginBottom: 10 }}>
              <span style={{ color: t.accent2 }}>▼</span> PROJECTS · 0x02
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap',
              border: `1px solid ${t.border}`, padding: '10px 14px', background: t.panel, backdropFilter: 'blur(8px)' }}>
              <span style={{ color: t.accent }}>⌕</span>
              <input className="neon-input" style={{ flex: 1, minWidth: 200 }}
                placeholder="search projects..." value={query} onChange={(e) => setQuery(e.target.value)} />
              <span className="neon-mono" style={{ color: t.dim }}>{filtered.length}/{projects.length}</span>
              <span style={{ width: 1, height: 18, background: t.border }} />
              <span className="neon-mono" style={{ color: t.dim }}>SORT</span>
              {['newest', 'name', 'manual'].map((s) => (
                <button key={s} className={`neon-btn ${sort === s ? 'is-active' : ''}`} onClick={() => setSort(s)}
                  style={{ padding: '4px 10px' }}>{s}</button>
              ))}
              <span style={{ width: 1, height: 18, background: t.border }} />
              <span className="neon-mono" style={{ color: t.dim }}>VIEW</span>
              {['grid', 'list'].map((l) => (
                <button key={l} className={`neon-btn ${layout === l ? 'is-active' : ''}`} onClick={() => setLayout(l)}
                  style={{ padding: '4px 10px' }}>{l}</button>
              ))}
              <button className="neon-btn is-primary" onClick={() => setModal('add')} style={{ padding: '4px 12px' }}>+ NEW</button>
            </div>

            {allTags.length > 0 && (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 12, alignItems: 'center' }}>
                <span className="neon-mono" style={{ color: t.dim, marginRight: 6 }}>FILTER:</span>
                {allTags.map((tag) => (
                  <span key={tag} className={`neon-tag ${activeTags.includes(tag) ? 'is-active' : ''}`} onClick={() => toggleTag(tag)}>#{tag}</span>
                ))}
                {activeTags.length > 0 && (
                  <span className="neon-tag" onClick={() => setActiveTags([])} style={{ color: t.accent2, borderColor: t.accent2 }}>× clear</span>
                )}
              </div>
            )}
          </div>

          {/* PROJECTS */}
          {filtered.length === 0 ? (
            <div style={{ border: `1px dashed ${t.border}`, padding: 56, textAlign: 'center', color: t.dim }}>
              <div style={{ fontSize: 14 }}>No matches.</div>
              <div className="neon-mono" style={{ marginTop: 6 }}>try clearing filters</div>
            </div>
          ) : (
            <div className={layout === 'grid' ? 'neon-grid-cards' : 'neon-list'}>
              {filtered.map((p, i) => (
                <NeonCard
                  key={p.id} project={p} layout={layout} theme={t} index={i}
                  isDragging={dragId === p.id} isDragOver={dragOverId === p.id && dragId !== p.id}
                  onDragStart={() => setDragId(p.id)}
                  onDragOver={(e) => { e.preventDefault(); setDragOverId(p.id); }}
                  onDrop={() => onDrop(p.id)}
                  onDragEnd={() => { setDragId(null); setDragOverId(null); }}
                  onEdit={() => setModal({ id: p.id })}
                  onDelete={() => { if (confirm(`Delete "${p.title}"?`)) deleteProject(p.id); }}
                  onTagClick={toggleTag}
                />
              ))}
            </div>
          )}

          <footer style={{ marginTop: 80, paddingTop: 22, borderTop: `1px solid ${t.border}`,
            display: 'flex', justifyContent: 'space-between' }}>
            <span className="neon-mono" style={{ color: t.dim }}>© {new Date().getFullYear()} {about.name}</span>
            <span className="neon-mono" style={{ color: t.dim }}>STATUS <span style={{ color: t.accent }}>● ONLINE</span></span>
          </footer>
        </div>

        {modal && (
          <NeonModal
            initial={modal === 'add' ? null : projects.find((p) => p.id === modal.id)}
            theme={t}
            onClose={() => setModal(null)}
            onSave={(p) => {
              if (modal === 'add') addProject(p);
              else updateProject(modal.id, p);
              setModal(null);
            }}
          />
        )}
      </div>
    );
  }

  function NeonCard({ project, layout, theme, index, isDragging, isDragOver, onDragStart, onDragOver, onDrop, onDragEnd, onEdit, onDelete, onTagClick }) {
    const cls = `neon-card ${isDragging ? 'neon-dragging' : ''} ${isDragOver ? 'neon-drag-over' : ''}`;
    const idx = String(index + 1).padStart(2, '0');

    if (layout === 'list') {
      return (
        <div className={cls} draggable onDragStart={onDragStart} onDragOver={onDragOver} onDrop={onDrop} onDragEnd={onDragEnd}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 14 }}>
            <span className="neon-grip">⋮⋮</span>
            <span className="neon-mono" style={{ color: theme.accent, width: 22 }}>{idx}</span>
            <span style={{ fontWeight: 600, color: theme.bright, flexShrink: 0, minWidth: 140 }}>{project.title}</span>
            <span className="neon-mono" style={{ color: theme.dim }}>{relTime(project.createdAt)}</span>
            <span style={{ color: theme.mid, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0, fontSize: 13 }}>{project.description}</span>
            <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
              {(project.tags || []).slice(0, 3).map((tag) => (<span key={tag} className="neon-tag" onClick={() => onTagClick(tag)}>#{tag}</span>))}
            </div>
            <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
              {project.repo && <a href={project.repo} target="_blank" rel="noreferrer" className="neon-link">git</a>}
              {project.url && <a href={project.url} target="_blank" rel="noreferrer" className="neon-link2">live</a>}
              <button className="neon-btn" onClick={onEdit} style={{ padding: '2px 7px', fontSize: 10 }}>EDIT</button>
              <button className="neon-btn" onClick={onDelete} style={{ padding: '2px 7px', fontSize: 10 }}>×</button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className={cls} draggable onDragStart={onDragStart} onDragOver={onDragOver} onDrop={onDrop} onDragEnd={onDragEnd}>
        <div className="neon-thumb">
          <span className="neon-thumb-label">// {project.title.toUpperCase()}</span>
          <div style={{ position: 'absolute', top: 8, left: 10, display: 'flex', gap: 5 }}>
            <span style={{ width: 6, height: 6, background: theme.accent, borderRadius: '50%', boxShadow: `0 0 8px ${theme.accent}` }} />
            <span style={{ width: 6, height: 6, background: theme.accent2, borderRadius: '50%' }} />
            <span style={{ width: 6, height: 6, background: theme.accent3, borderRadius: '50%' }} />
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <span className="neon-mono" style={{ color: theme.accent }}>0x{idx} · {relTime(project.createdAt)}</span>
          <span style={{ display: 'flex', gap: 4 }}>
            <span className="neon-grip" style={{ fontSize: 13 }}>⋮⋮</span>
            <button className="neon-btn" onClick={onEdit} style={{ padding: '1px 6px', fontSize: 9 }}>EDIT</button>
            <button className="neon-btn" onClick={onDelete} style={{ padding: '1px 6px', fontSize: 9 }}>×</button>
          </span>
        </div>
        <h3 style={{ margin: '0 0 8px', fontSize: 22, fontWeight: 600, color: theme.bright, letterSpacing: '-.01em' }}>{project.title}</h3>
        <p style={{ margin: '0 0 14px', fontSize: 13.5, lineHeight: 1.55, color: theme.fg, minHeight: 60 }}>{project.description}</p>
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 14 }}>
          {(project.tags || []).map((tag) => (<span key={tag} className="neon-tag" onClick={() => onTagClick(tag)}>#{tag}</span>))}
        </div>
        <div style={{ display: 'flex', gap: 14, paddingTop: 12, borderTop: `1px solid ${theme.border}` }}>
          {project.repo && <a href={project.repo} target="_blank" rel="noreferrer" className="neon-link">→ source</a>}
          {project.url && <a href={project.url} target="_blank" rel="noreferrer" className="neon-link2">→ live</a>}
          {!project.url && !project.repo && <span className="neon-mono" style={{ color: theme.dim }}>// no links</span>}
        </div>
      </div>
    );
  }

  function NeonModal({ initial, theme, onClose, onSave }) {
    const [form, setForm] = useState({
      title: initial?.title || '', description: initial?.description || '',
      url: initial?.url || '', repo: initial?.repo || '', thumbnail: initial?.thumbnail || '',
      tags: (initial?.tags || []).join(', '),
      createdAt: initial?.createdAt || new Date().toISOString().slice(0, 10),
    });
    const upd = (k) => (e) => setForm({ ...form, [k]: e.target.value });
    const submit = (e) => {
      e.preventDefault();
      if (!form.title.trim()) return;
      onSave({ ...form, tags: window.parseTags(form.tags) });
    };
    return (
      <div className="neon-modal-bg" onClick={onClose}>
        <div className="neon-modal" onClick={(e) => e.stopPropagation()}>
          <div className="neon-mono" style={{ color: theme.dim, marginBottom: 18 }}>
            <span style={{ color: theme.accent }}>▶</span> {initial ? 'EDIT_PROJECT' : 'NEW_PROJECT'}
          </div>
          <form onSubmit={submit}>
            <div className="neon-field"><label>Title *</label><input value={form.title} onChange={upd('title')} required autoFocus /></div>
            <div className="neon-field"><label>Description</label><textarea rows={3} value={form.description} onChange={upd('description')} /></div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="neon-field"><label>Repo URL</label><input value={form.repo} onChange={upd('repo')} placeholder="https://github.com/..." /></div>
              <div className="neon-field"><label>Live URL</label><input value={form.url} onChange={upd('url')} placeholder="https://..." /></div>
            </div>
            <div className="neon-field"><label>Thumbnail URL</label><input value={form.thumbnail} onChange={upd('thumbnail')} placeholder="optional" /></div>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 10 }}>
              <div className="neon-field"><label>Tags</label><input value={form.tags} onChange={upd('tags')} placeholder="rust, cli, devtools" /></div>
              <div className="neon-field"><label>Date</label><input type="date" value={form.createdAt} onChange={upd('createdAt')} /></div>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 4 }}>
              <button type="button" className="neon-btn" onClick={onClose}>Cancel</button>
              <button type="submit" className="neon-btn is-primary">{initial ? 'Save' : 'Create'}</button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  window.NeonGrid = NeonGrid;
})();
