// Option 1: Terminal OS
// Full-screen terminal aesthetic. Monospace everywhere, ASCII frames,
// command-style interactions. Adds light theme too (terminal-light: paper-ish).
//
// CRITICAL: every styles object is uniquely named (terminalStyles).

(function () {
  const { useState, useEffect, useMemo, useRef } = React;

  // ---------- theme ----------
  const themes = {
    dark: {
      bg: '#0a0d0c',
      panel: '#0f1413',
      border: '#1b2422',
      dim: '#5a6b66',
      mid: '#8a9d97',
      fg: '#cfdcd7',
      bright: '#e8f1ed',
      accent: '#5fff9a', // neon green
      accent2: '#7afcff', // cyan
      warn: '#ffb86b',
      magenta: '#ff7ad4',
    },
    light: {
      bg: '#f3f1ea',
      panel: '#ebe8df',
      border: '#d6d2c5',
      dim: '#9c9586',
      mid: '#5a5346',
      fg: '#2a2620',
      bright: '#0e0c08',
      accent: '#1e8a4a',
      accent2: '#0c7d8e',
      warn: '#a85a14',
      magenta: '#a4358a',
    },
  };

  // ---------- helpers ----------
  function relTime(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const now = new Date();
    const diff = (now - d) / 86400000;
    if (diff < 1) return 'today';
    if (diff < 7) return Math.floor(diff) + 'd ago';
    if (diff < 30) return Math.floor(diff / 7) + 'w ago';
    if (diff < 365) return Math.floor(diff / 30) + 'mo ago';
    return Math.floor(diff / 365) + 'y ago';
  }

  // Inject scoped CSS
  if (!document.getElementById('terminal-os-styles')) {
    const s = document.createElement('style');
    s.id = 'terminal-os-styles';
    s.textContent = `
      .term-root { font-family: 'JetBrains Mono', 'SF Mono', 'Fira Code', ui-monospace, Menlo, monospace; font-feature-settings: 'liga' 0; }
      .term-root *, .term-root *::before, .term-root *::after { box-sizing: border-box; }
      .term-blink { animation: term-blink 1s steps(2,start) infinite; }
      @keyframes term-blink { to { visibility: hidden; } }
      .term-row { display: flex; align-items: center; }
      .term-btn { background: transparent; border: 1px solid currentColor; color: inherit; cursor: pointer; padding: 4px 10px; font: inherit; letter-spacing: 0.04em; transition: background .12s, color .12s; }
      .term-btn:hover { background: currentColor; color: var(--term-bg); }
      .term-btn.is-active { background: currentColor; color: var(--term-bg); }
      .term-input { background: transparent; border: none; outline: none; color: inherit; font: inherit; width: 100%; padding: 0; }
      .term-input::placeholder { color: var(--term-dim); }
      .term-card { border: 1px solid var(--term-border); padding: 14px 16px; background: var(--term-panel); position: relative; transition: border-color .15s, transform .15s; }
      .term-card:hover { border-color: var(--term-accent); }
      .term-card.term-dragging { opacity: .35; }
      .term-card.term-drag-over::before { content: ''; position: absolute; left: -1px; right: -1px; top: -3px; height: 2px; background: var(--term-accent); }
      .term-tag { display: inline-block; padding: 1px 7px; border: 1px solid var(--term-border); color: var(--term-mid); font-size: 11px; cursor: pointer; transition: all .1s; }
      .term-tag:hover { color: var(--term-accent); border-color: var(--term-accent); }
      .term-tag.is-active { color: var(--term-bg); background: var(--term-accent); border-color: var(--term-accent); }
      .term-link { color: var(--term-accent2); text-decoration: none; cursor: pointer; }
      .term-link:hover { text-decoration: underline; }
      .term-scanline { position: absolute; inset: 0; pointer-events: none; background: repeating-linear-gradient(to bottom, transparent 0, transparent 3px, rgba(255,255,255,.012) 3px, rgba(255,255,255,.012) 4px); z-index: 100; }
      .term-grid { display: grid; gap: 14px; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); }
      .term-list { display: flex; flex-direction: column; gap: 6px; }
      .term-list .term-card { padding: 10px 14px; }
      .term-iconbtn { background: transparent; border: 1px solid var(--term-border); color: var(--term-mid); cursor: pointer; padding: 3px 8px; font: inherit; font-size: 11px; }
      .term-iconbtn:hover { color: var(--term-accent); border-color: var(--term-accent); }
      .term-modal-bg { position: fixed; inset: 0; background: rgba(0,0,0,.6); backdrop-filter: blur(2px); z-index: 200; display: flex; align-items: center; justify-content: center; }
      .term-modal { background: var(--term-bg); border: 1px solid var(--term-accent); padding: 24px; width: min(560px, 92vw); max-height: 90vh; overflow: auto; }
      .term-field { display: block; margin-bottom: 14px; }
      .term-field label { display: block; color: var(--term-mid); font-size: 11px; margin-bottom: 4px; letter-spacing: .08em; }
      .term-field input, .term-field textarea { width: 100%; background: var(--term-panel); border: 1px solid var(--term-border); color: var(--term-fg); padding: 8px 10px; font: inherit; outline: none; }
      .term-field input:focus, .term-field textarea:focus { border-color: var(--term-accent); }
      .term-field textarea { resize: vertical; min-height: 60px; }
      .term-grip { cursor: grab; user-select: none; color: var(--term-dim); padding-right: 8px; }
      .term-grip:active { cursor: grabbing; }
    `;
    document.head.appendChild(s);
  }

  // ---------- ASCII helpers ----------
  function HR({ char = '─', color }) {
    return <div style={{ color: color || 'var(--term-border)', whiteSpace: 'nowrap', overflow: 'hidden', userSelect: 'none' }}>{char.repeat(400)}</div>;
  }

  function Prompt({ user = 'ysaito06', host = 'portfolio', path = '~', children }) {
    return (
      <span>
        <span style={{ color: 'var(--term-accent)' }}>{user}@{host}</span>
        <span style={{ color: 'var(--term-dim)' }}>:</span>
        <span style={{ color: 'var(--term-accent2)' }}>{path}</span>
        <span style={{ color: 'var(--term-dim)' }}>$ </span>
        {children}
      </span>
    );
  }

  // ---------- main ----------
  function TerminalOS() {
    const portfolio = window.usePortfolio('terminal');
    const [theme, setTheme] = useState('dark');
    const [layout, setLayout] = useState('grid');
    const [query, setQuery] = useState('');
    const [activeTags, setActiveTags] = useState([]);
    const [sort, setSort] = useState('newest');
    const [modal, setModal] = useState(null); // null | 'add' | { id }
    const [dragId, setDragId] = useState(null);
    const [dragOverId, setDragOverId] = useState(null);

    const t = themes[theme];
    const cssVars = {
      '--term-bg': t.bg, '--term-panel': t.panel, '--term-border': t.border,
      '--term-dim': t.dim, '--term-mid': t.mid, '--term-fg': t.fg, '--term-bright': t.bright,
      '--term-accent': t.accent, '--term-accent2': t.accent2, '--term-warn': t.warn, '--term-magenta': t.magenta,
    };

    const projects = portfolio.data?.projects || [];
    const about = portfolio.data?.about || { name: '', tagline: '', bio: '', email: '', github: '' };

    // collect all tags
    const allTags = useMemo(() => {
      const set = new Set();
      projects.forEach((p) => (p.tags || []).forEach((t) => set.add(t)));
      return [...set].sort();
    }, [projects]);

    // filter + sort
    const filtered = useMemo(() => {
      let list = projects;
      if (query) {
        const q = query.toLowerCase();
        list = list.filter((p) =>
          p.title.toLowerCase().includes(q) ||
          (p.description || '').toLowerCase().includes(q) ||
          (p.tags || []).some((t) => t.includes(q))
        );
      }
      if (activeTags.length) {
        list = list.filter((p) => activeTags.every((t) => (p.tags || []).includes(t)));
      }
      const sorted = [...list];
      if (sort === 'newest') sorted.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      else if (sort === 'name') sorted.sort((a, b) => a.title.localeCompare(b.title));
      // 'manual' keeps array order
      return sorted;
    }, [projects, query, activeTags, sort]);

    const toggleTag = (tag) => setActiveTags((a) => a.includes(tag) ? a.filter((x) => x !== tag) : [...a, tag]);

    if (!portfolio.data) {
      return <div style={{ ...cssVars, background: t.bg, color: t.fg, minHeight: '100vh', padding: 40, fontFamily: 'monospace' }}>booting...<span className="term-blink">▌</span></div>;
    }

    const { addProject, updateProject, deleteProject, reorderProjects, updateAbout, exportJson, reset } = portfolio;

    // drag & drop
    const onDragStart = (id) => setDragId(id);
    const onDragOver = (e, id) => { e.preventDefault(); setDragOverId(id); };
    const onDrop = (targetId) => {
      if (!dragId || dragId === targetId) { setDragId(null); setDragOverId(null); return; }
      const newOrder = [...projects];
      const fromIdx = newOrder.findIndex((p) => p.id === dragId);
      const toIdx = newOrder.findIndex((p) => p.id === targetId);
      const [moved] = newOrder.splice(fromIdx, 1);
      newOrder.splice(toIdx, 0, moved);
      reorderProjects(newOrder);
      setDragId(null);
      setDragOverId(null);
      setSort('manual');
    };

    return (
      <div className="term-root" style={{ ...cssVars, background: t.bg, color: t.fg, minHeight: '100vh', position: 'relative' }}>
        {theme === 'dark' && <div className="term-scanline" />}
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 28px 80px' }}>

          {/* HEADER */}
          <header style={{ marginBottom: 28 }}>
            <div className="term-row" style={{ justifyContent: 'space-between', marginBottom: 10 }}>
              <div style={{ fontSize: 12, color: t.dim, letterSpacing: '.1em' }}>
                ╭─ SESSION {Math.floor(Math.random() * 9000 + 1000)} ─ {new Date().toISOString().slice(0, 10)} ─╮
              </div>
              <div className="term-row" style={{ gap: 8 }}>
                <button className="term-iconbtn" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} style={{ color: t.mid }}>
                  [{theme === 'dark' ? '◐ DARK' : '◑ LIGHT'}]
                </button>
                <button className="term-iconbtn" onClick={exportJson} style={{ color: t.mid }}>[↓ EXPORT JSON]</button>
                <button className="term-iconbtn" onClick={() => { if (confirm('Reset to projects.json?')) reset(); }} style={{ color: t.mid }}>[↺ RESET]</button>
              </div>
            </div>

            <div style={{ fontSize: 12, color: t.dim, marginBottom: 16 }}>
              <Prompt><span style={{ color: t.fg }}>whoami --verbose</span></Prompt>
            </div>

            <h1 style={{ fontFamily: 'inherit', fontSize: 'clamp(40px, 7vw, 72px)', fontWeight: 700, margin: '0 0 4px', color: t.bright, letterSpacing: '-.02em', lineHeight: 1 }}>
              {about.name}<span className="term-blink" style={{ color: t.accent, fontWeight: 400 }}>_</span>
            </h1>
            <div style={{ fontSize: 16, color: t.mid, marginBottom: 14 }}>
              <span style={{ color: t.accent }}>$</span> role<span style={{ color: t.dim }}>=</span><span style={{ color: t.warn }}>"{about.tagline}"</span>
            </div>
            <p style={{ fontSize: 14, lineHeight: 1.7, color: t.fg, margin: '0 0 16px', maxWidth: 680 }}>
              <span style={{ color: t.dim }}>{'// '}</span>{about.bio}
            </p>
            <div className="term-row" style={{ gap: 18, fontSize: 13 }}>
              <a href={about.github} className="term-link" target="_blank" rel="noreferrer">→ github/{about.github.split('/').pop()}</a>
              <a href={`mailto:${about.email}`} className="term-link">→ {about.email}</a>
            </div>
          </header>

          {/* CONTROL BAR */}
          <div style={{ border: `1px solid ${t.border}`, padding: '12px 14px', marginBottom: 18, background: t.panel }}>
            <div className="term-row" style={{ gap: 12, fontSize: 13, marginBottom: allTags.length ? 10 : 0, flexWrap: 'wrap' }}>
              <span style={{ color: t.accent }}>›</span>
              <span style={{ color: t.dim, flexShrink: 0 }}>grep</span>
              <input
                className="term-input"
                placeholder="filter projects by title, description, tag..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                style={{ flex: 1, minWidth: 180 }}
              />
              <span style={{ color: t.dim, fontSize: 11 }}>{filtered.length}/{projects.length}</span>
              <span style={{ color: t.dim }}>|</span>
              <span style={{ color: t.dim, fontSize: 11 }}>SORT:</span>
              {['newest', 'name', 'manual'].map((s) => (
                <button key={s} className={`term-btn ${sort === s ? 'is-active' : ''}`} onClick={() => setSort(s)} style={{ fontSize: 11, padding: '2px 7px', color: t.mid, borderColor: t.border }}>
                  {s}
                </button>
              ))}
              <span style={{ color: t.dim }}>|</span>
              <span style={{ color: t.dim, fontSize: 11 }}>VIEW:</span>
              {['grid', 'list'].map((l) => (
                <button key={l} className={`term-btn ${layout === l ? 'is-active' : ''}`} onClick={() => setLayout(l)} style={{ fontSize: 11, padding: '2px 7px', color: t.mid, borderColor: t.border }}>
                  {l === 'grid' ? '▦' : '☰'} {l}
                </button>
              ))}
              <button className="term-btn" onClick={() => setModal('add')} style={{ fontSize: 11, padding: '2px 9px', color: t.accent, borderColor: t.accent, fontWeight: 600 }}>
                + new
              </button>
            </div>
            {allTags.length > 0 && (
              <div className="term-row" style={{ gap: 6, fontSize: 12, flexWrap: 'wrap' }}>
                <span style={{ color: t.dim, fontSize: 11, marginRight: 4 }}>TAGS:</span>
                {allTags.map((tag) => (
                  <span key={tag} className={`term-tag ${activeTags.includes(tag) ? 'is-active' : ''}`} onClick={() => toggleTag(tag)}>
                    #{tag}
                  </span>
                ))}
                {activeTags.length > 0 && (
                  <span className="term-tag" onClick={() => setActiveTags([])} style={{ color: t.warn, borderColor: t.warn }}>× clear</span>
                )}
              </div>
            )}
          </div>

          {/* PROJECTS */}
          <div style={{ fontSize: 12, color: t.dim, marginBottom: 10 }}>
            <Prompt path="~/projects"><span style={{ color: t.fg }}>ls -la --tags</span></Prompt>
          </div>

          {filtered.length === 0 ? (
            <div style={{ border: `1px dashed ${t.border}`, padding: 40, textAlign: 'center', color: t.dim }}>
              <div style={{ fontSize: 13 }}>no projects match your filter.</div>
              <div style={{ fontSize: 11, marginTop: 6 }}>try clearing the search or tag filters.</div>
            </div>
          ) : (
            <div className={layout === 'grid' ? 'term-grid' : 'term-list'}>
              {filtered.map((p) => (
                <ProjectCard
                  key={p.id}
                  project={p}
                  layout={layout}
                  theme={t}
                  isDragging={dragId === p.id}
                  isDragOver={dragOverId === p.id && dragId !== p.id}
                  onDragStart={() => onDragStart(p.id)}
                  onDragOver={(e) => onDragOver(e, p.id)}
                  onDrop={() => onDrop(p.id)}
                  onDragEnd={() => { setDragId(null); setDragOverId(null); }}
                  onEdit={() => setModal({ id: p.id })}
                  onDelete={() => { if (confirm(`Delete "${p.title}"?`)) deleteProject(p.id); }}
                  onTagClick={toggleTag}
                />
              ))}
            </div>
          )}

          {/* FOOTER */}
          <footer style={{ marginTop: 60, fontSize: 11, color: t.dim, borderTop: `1px solid ${t.border}`, paddingTop: 14 }}>
            <div className="term-row" style={{ justifyContent: 'space-between' }}>
              <span>© {new Date().getFullYear()} {about.name} · built with html, json &amp; spite</span>
              <span><span className="term-blink">█</span> connection: secure · uptime: 99.97%</span>
            </div>
          </footer>
        </div>

        {modal && (
          <ProjectModal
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

  // ---------- card ----------
  function ProjectCard({ project, layout, theme, isDragging, isDragOver, onDragStart, onDragOver, onDrop, onDragEnd, onEdit, onDelete, onTagClick }) {
    const cls = `term-card ${isDragging ? 'term-dragging' : ''} ${isDragOver ? 'term-drag-over' : ''}`;
    const dateLabel = relTime(project.createdAt);

    if (layout === 'list') {
      return (
        <div
          className={cls}
          draggable
          onDragStart={onDragStart}
          onDragOver={onDragOver}
          onDrop={onDrop}
          onDragEnd={onDragEnd}
        >
          <div className="term-row" style={{ gap: 10, fontSize: 13 }}>
            <span className="term-grip">⋮⋮</span>
            <span style={{ color: theme.accent, flexShrink: 0 }}>▸</span>
            <span style={{ color: theme.bright, fontWeight: 600, flexShrink: 0 }}>{project.title}</span>
            <span style={{ color: theme.dim, fontSize: 11, flexShrink: 0 }}>· {dateLabel}</span>
            <span style={{ color: theme.mid, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>
              — {project.description}
            </span>
            <div className="term-row" style={{ gap: 4, flexShrink: 0 }}>
              {(project.tags || []).slice(0, 3).map((tag) => (
                <span key={tag} className="term-tag" onClick={() => onTagClick(tag)} style={{ fontSize: 10 }}>#{tag}</span>
              ))}
            </div>
            <div className="term-row" style={{ gap: 6, flexShrink: 0 }}>
              {project.repo && <a href={project.repo} target="_blank" rel="noreferrer" className="term-link" style={{ fontSize: 11 }}>[git]</a>}
              {project.url && <a href={project.url} target="_blank" rel="noreferrer" className="term-link" style={{ fontSize: 11 }}>[live]</a>}
              <button className="term-iconbtn" onClick={onEdit} style={{ fontSize: 10, padding: '1px 5px' }}>edit</button>
              <button className="term-iconbtn" onClick={onDelete} style={{ fontSize: 10, padding: '1px 5px', color: theme.warn, borderColor: theme.border }}>×</button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div
        className={cls}
        draggable
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDrop={onDrop}
        onDragEnd={onDragEnd}
      >
        <div className="term-row" style={{ justifyContent: 'space-between', marginBottom: 8, fontSize: 11, color: theme.dim }}>
          <span className="term-grip">⋮⋮ {dateLabel}</span>
          <span>
            <button className="term-iconbtn" onClick={onEdit} style={{ fontSize: 10, padding: '1px 5px', marginRight: 3 }}>edit</button>
            <button className="term-iconbtn" onClick={onDelete} style={{ fontSize: 10, padding: '1px 5px', color: theme.warn }}>×</button>
          </span>
        </div>
        <div style={{ fontSize: 12, color: theme.dim, marginBottom: 4 }}>
          <span style={{ color: theme.accent }}>▸</span> ./{project.title.toLowerCase().replace(/\s+/g, '-')}/
        </div>
        <h3 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 700, color: theme.bright, letterSpacing: '-.01em' }}>
          {project.title}
        </h3>
        <p style={{ margin: '0 0 12px', fontSize: 12.5, lineHeight: 1.55, color: theme.fg, minHeight: 60 }}>
          {project.description}
        </p>
        <div className="term-row" style={{ gap: 4, marginBottom: 12, flexWrap: 'wrap' }}>
          {(project.tags || []).map((tag) => (
            <span key={tag} className="term-tag" onClick={() => onTagClick(tag)}>#{tag}</span>
          ))}
        </div>
        <div className="term-row" style={{ gap: 12, fontSize: 12, paddingTop: 8, borderTop: `1px dashed ${theme.border}` }}>
          {project.repo && <a href={project.repo} target="_blank" rel="noreferrer" className="term-link">→ source</a>}
          {project.url && <a href={project.url} target="_blank" rel="noreferrer" className="term-link">→ live</a>}
          {!project.url && !project.repo && <span style={{ color: theme.dim }}>— no links —</span>}
        </div>
      </div>
    );
  }

  // ---------- modal ----------
  function ProjectModal({ initial, theme, onClose, onSave }) {
    const [form, setForm] = useState({
      title: initial?.title || '',
      description: initial?.description || '',
      url: initial?.url || '',
      repo: initial?.repo || '',
      thumbnail: initial?.thumbnail || '',
      tags: (initial?.tags || []).join(', '),
      createdAt: initial?.createdAt || new Date().toISOString().slice(0, 10),
    });
    const update = (k) => (e) => setForm({ ...form, [k]: e.target.value });
    const submit = (e) => {
      e.preventDefault();
      if (!form.title.trim()) return;
      onSave({ ...form, tags: window.parseTags(form.tags) });
    };
    return (
      <div className="term-modal-bg" onClick={onClose}>
        <div className="term-modal" onClick={(e) => e.stopPropagation()}>
          <div style={{ color: theme.dim, fontSize: 11, marginBottom: 14, letterSpacing: '.1em' }}>
            ╭─ {initial ? 'EDIT_PROJECT' : 'NEW_PROJECT'} ─────────╮
          </div>
          <form onSubmit={submit}>
            <div className="term-field">
              <label>TITLE *</label>
              <input value={form.title} onChange={update('title')} autoFocus required />
            </div>
            <div className="term-field">
              <label>DESCRIPTION</label>
              <textarea rows={3} value={form.description} onChange={update('description')} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="term-field">
                <label>REPO URL</label>
                <input value={form.repo} onChange={update('repo')} placeholder="https://github.com/..." />
              </div>
              <div className="term-field">
                <label>LIVE URL</label>
                <input value={form.url} onChange={update('url')} placeholder="https://..." />
              </div>
            </div>
            <div className="term-field">
              <label>THUMBNAIL URL</label>
              <input value={form.thumbnail} onChange={update('thumbnail')} placeholder="optional" />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 10 }}>
              <div className="term-field">
                <label>TAGS (comma or space separated)</label>
                <input value={form.tags} onChange={update('tags')} placeholder="rust, cli, devtools" />
              </div>
              <div className="term-field">
                <label>DATE</label>
                <input value={form.createdAt} onChange={update('createdAt')} type="date" />
              </div>
            </div>
            <div className="term-row" style={{ gap: 10, justifyContent: 'flex-end', marginTop: 6 }}>
              <button type="button" className="term-btn" onClick={onClose} style={{ color: theme.mid, borderColor: theme.border }}>cancel</button>
              <button type="submit" className="term-btn" style={{ color: theme.accent, borderColor: theme.accent, fontWeight: 600 }}>
                {initial ? 'save' : 'create'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  window.TerminalOS = TerminalOS;
})();
