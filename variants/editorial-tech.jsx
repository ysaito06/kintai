// Option 3: Editorial Tech
// Magazine-style layout. Dark editorial palette with restrained neon accent.
// Serif display + sans body + mono captions. Asymmetric grid, large numbers,
// generous whitespace.
//
// Variant key: 'editorial'

(function () {
  const { useState, useMemo } = React;

  const themes = {
    dark: {
      bg: '#0e0e10',
      panel: '#16161a',
      panel2: '#1c1c22',
      border: '#26262e',
      borderHover: '#3a3a45',
      dim: '#5b5b66',
      mid: '#8e8e9a',
      fg: '#c8c8d2',
      bright: '#f5f5f8',
      accent: '#c9ff66', // restrained neon lime
      accent2: '#ff8a4c',
      ruleColor: '#26262e',
    },
    light: {
      bg: '#f5f3ec',
      panel: '#ffffff',
      panel2: '#f9f7f0',
      border: '#dcd8cd',
      borderHover: '#aeaa9d',
      dim: '#9a9486',
      mid: '#5a5448',
      fg: '#2a2620',
      bright: '#0a0806',
      accent: '#5a8a18',
      accent2: '#a85a14',
      ruleColor: '#dcd8cd',
    },
  };

  function relTime(d) {
    if (!d) return '—';
    const diff = (new Date() - new Date(d)) / 86400000;
    if (diff < 7) return Math.max(1, Math.floor(diff)) + ' days ago';
    if (diff < 30) return Math.floor(diff / 7) + ' weeks ago';
    if (diff < 365) return Math.floor(diff / 30) + ' months ago';
    return Math.floor(diff / 365) + ' years ago';
  }

  function formatDate(d) {
    if (!d) return '';
    const dt = new Date(d);
    return dt.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: '2-digit' }).toUpperCase();
  }

  if (!document.getElementById('editorial-styles')) {
    const s = document.createElement('style');
    s.id = 'editorial-styles';
    s.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,700&family=Geist:wght@400;500;600&family=JetBrains+Mono:wght@400&display=swap');
      .ed-root { font-family: 'Geist', system-ui, sans-serif; }
      .ed-root *, .ed-root *::before, .ed-root *::after { box-sizing: border-box; }
      .ed-serif { font-family: 'Fraunces', Georgia, serif; font-feature-settings: 'ss01' 1; }
      .ed-mono { font-family: 'JetBrains Mono', ui-monospace, monospace; font-size: 11px; letter-spacing: .12em; text-transform: uppercase; }
      .ed-card { background: var(--ed-panel); border: 1px solid var(--ed-border); padding: 26px 24px 22px; transition: border-color .2s, background .2s; position: relative; }
      .ed-card:hover { border-color: var(--ed-border-hover); }
      .ed-card.ed-dragging { opacity: .35; }
      .ed-card.ed-drag-over { border-color: var(--ed-accent); border-style: dashed; }
      .ed-grid-cards { display: grid; gap: 0; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); border-top: 1px solid var(--ed-border); border-left: 1px solid var(--ed-border); }
      .ed-grid-cards .ed-card { border-top: none; border-left: none; }
      .ed-list { display: flex; flex-direction: column; }
      .ed-list .ed-card { padding: 18px 24px; border-bottom: none; }
      .ed-list .ed-card:last-child { border-bottom: 1px solid var(--ed-border); }
      .ed-btn { font-family: 'Geist', sans-serif; font-size: 12.5px; font-weight: 500;
        padding: 7px 14px; background: transparent; border: 1px solid var(--ed-border); color: var(--ed-mid);
        cursor: pointer; transition: all .15s; border-radius: 999px; }
      .ed-btn:hover { color: var(--ed-bright); border-color: var(--ed-borderHover); }
      .ed-btn.is-active { color: var(--ed-bg); background: var(--ed-bright); border-color: var(--ed-bright); }
      .ed-btn.is-primary { color: var(--ed-bg); background: var(--ed-accent); border-color: var(--ed-accent); font-weight: 600; }
      .ed-btn.is-primary:hover { background: var(--ed-accent); filter: brightness(1.1); }
      .ed-input { background: transparent; border: none; outline: none; color: var(--ed-bright); font: inherit; padding: 0; width: 100%; }
      .ed-input::placeholder { color: var(--ed-dim); }
      .ed-tag { font-family: 'Geist', sans-serif; font-size: 11.5px; padding: 3px 9px; border-radius: 999px;
        background: var(--ed-panel2); color: var(--ed-mid); cursor: pointer; transition: all .12s; border: 1px solid transparent; }
      .ed-tag:hover { color: var(--ed-bright); }
      .ed-tag.is-active { background: var(--ed-bright); color: var(--ed-bg); }
      .ed-link { color: var(--ed-bright); text-decoration: none; border-bottom: 1px solid var(--ed-border); padding-bottom: 1px; transition: border-color .15s; }
      .ed-link:hover { border-color: var(--ed-accent); }
      .ed-link-accent { color: var(--ed-accent); text-decoration: none; border-bottom: 1px solid var(--ed-accent); padding-bottom: 1px; }
      .ed-modal-bg { position: fixed; inset: 0; background: rgba(0,0,0,.6); backdrop-filter: blur(4px); z-index: 200; display: flex; align-items: center; justify-content: center; }
      .ed-modal { background: var(--ed-panel); border: 1px solid var(--ed-border); padding: 36px 32px 28px; width: min(580px, 92vw); max-height: 90vh; overflow: auto; }
      .ed-field { display: block; margin-bottom: 16px; }
      .ed-field label { display: block; font: 11px/1 'JetBrains Mono', monospace; letter-spacing: .12em; text-transform: uppercase; color: var(--ed-mid); margin-bottom: 6px; }
      .ed-field input, .ed-field textarea { width: 100%; background: var(--ed-bg); border: 1px solid var(--ed-border); color: var(--ed-bright); padding: 10px 12px; font: inherit; outline: none; border-radius: 4px; }
      .ed-field input:focus, .ed-field textarea:focus { border-color: var(--ed-accent); }
      .ed-field textarea { resize: vertical; min-height: 70px; font-family: inherit; }
      .ed-rule { height: 1px; background: var(--ed-border); border: none; margin: 0; }
      .ed-grip { cursor: grab; color: var(--ed-dim); user-select: none; padding-right: 6px; font-size: 12px; }
      .ed-grip:active { cursor: grabbing; }
    `;
    document.head.appendChild(s);
  }

  function EditorialTech() {
    const portfolio = window.usePortfolio('editorial');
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
      '--ed-bg': t.bg, '--ed-panel': t.panel, '--ed-panel2': t.panel2,
      '--ed-border': t.border, '--ed-border-hover': t.borderHover, '--ed-borderHover': t.borderHover,
      '--ed-dim': t.dim, '--ed-mid': t.mid, '--ed-fg': t.fg, '--ed-bright': t.bright,
      '--ed-accent': t.accent, '--ed-accent2': t.accent2,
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
      <div className="ed-root" style={{ ...cssVars, background: t.bg, color: t.fg, minHeight: '100vh' }}>
        <div style={{ maxWidth: 1240, margin: '0 auto', padding: '32px 36px 80px' }}>

          {/* MASTHEAD */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 18, borderBottom: `1px solid ${t.border}` }}>
            <div className="ed-mono" style={{ color: t.dim }}>
              VOL.01 · ISSUE.{String(projects.length).padStart(2, '0')} · {new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }).toUpperCase()}
            </div>
            <div className="ed-mono" style={{ color: t.dim }}>{about.name.toUpperCase()} / PORTFOLIO</div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="ed-btn" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} style={{ fontSize: 11, padding: '4px 10px' }}>
                {theme === 'dark' ? 'Dark' : 'Light'}
              </button>
              <button className="ed-btn" onClick={exportJson} style={{ fontSize: 11, padding: '4px 10px' }}>Export</button>
              <button className="ed-btn" onClick={() => { if (confirm('Reset?')) reset(); }} style={{ fontSize: 11, padding: '4px 10px' }}>Reset</button>
            </div>
          </div>

          {/* HERO */}
          <header style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 0, padding: '70px 0 60px' }}>
            <div className="ed-mono" style={{ color: t.accent, marginBottom: 22 }}>— A FULLSTACK FIELD JOURNAL</div>
            <h1 className="ed-serif" style={{
              fontSize: 'clamp(60px, 11vw, 156px)', fontWeight: 400, lineHeight: .95,
              letterSpacing: '-.03em', margin: '0 0 30px', color: t.bright, textWrap: 'balance',
            }}>
              <span style={{ fontStyle: 'italic', fontWeight: 500 }}>{about.name}</span>
              <span style={{ color: t.accent }}>.</span>
            </h1>
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.6fr)', gap: 50, alignItems: 'start' }}>
              <div>
                <div className="ed-mono" style={{ color: t.dim, marginBottom: 8 }}>BYLINE</div>
                <div className="ed-serif" style={{ fontSize: 24, lineHeight: 1.25, color: t.bright, fontWeight: 500, fontStyle: 'italic' }}>
                  {about.tagline}
                </div>
                <div style={{ marginTop: 26, display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13 }}>
                  <div><span className="ed-mono" style={{ color: t.dim }}>WEB ↗</span> <a href={about.github} target="_blank" rel="noreferrer" className="ed-link">{about.github.replace(/^https?:\/\//, '')}</a></div>
                  <div><span className="ed-mono" style={{ color: t.dim }}>EMAIL ↗</span> <a href={`mailto:${about.email}`} className="ed-link">{about.email}</a></div>
                </div>
              </div>
              <div>
                <div className="ed-mono" style={{ color: t.dim, marginBottom: 8 }}>ABOUT</div>
                <p className="ed-serif" style={{
                  fontSize: 22, lineHeight: 1.45, color: t.fg, margin: 0, fontWeight: 400, textWrap: 'pretty',
                  columnCount: 1,
                }}>
                  <span style={{ fontSize: 64, lineHeight: .8, float: 'left', marginRight: 8, marginTop: 6, color: t.accent, fontWeight: 500 }}>
                    {about.bio.charAt(0)}
                  </span>
                  {about.bio.slice(1)}
                </p>
              </div>
            </div>
          </header>

          <hr className="ed-rule" />

          {/* SECTION HEAD */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '28px 0 18px' }}>
            <div>
              <div className="ed-mono" style={{ color: t.dim, marginBottom: 4 }}>SECTION 02</div>
              <h2 className="ed-serif" style={{ margin: 0, fontSize: 38, fontWeight: 500, letterSpacing: '-.02em', color: t.bright }}>
                Selected Works <span style={{ color: t.dim, fontWeight: 400 }}>/ {projects.length}</span>
              </h2>
            </div>
            <button className="ed-btn is-primary" onClick={() => setModal('add')}>+ Add Project</button>
          </div>

          {/* CONTROLS */}
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap',
            padding: '14px 0', borderTop: `1px solid ${t.border}`, borderBottom: `1px solid ${t.border}`, marginBottom: 0 }}>
            <span style={{ color: t.dim }}>⌕</span>
            <input className="ed-input" style={{ flex: 1, minWidth: 200, fontSize: 14 }}
              placeholder="Search by title, description, tag..." value={query} onChange={(e) => setQuery(e.target.value)} />
            <span className="ed-mono" style={{ color: t.dim }}>{filtered.length}/{projects.length}</span>
            <span style={{ width: 1, height: 18, background: t.border }} />
            {['newest', 'name', 'manual'].map((s) => (
              <button key={s} className={`ed-btn ${sort === s ? 'is-active' : ''}`} onClick={() => setSort(s)} style={{ fontSize: 11.5, padding: '5px 11px' }}>{s}</button>
            ))}
            <span style={{ width: 1, height: 18, background: t.border }} />
            {['grid', 'list'].map((l) => (
              <button key={l} className={`ed-btn ${layout === l ? 'is-active' : ''}`} onClick={() => setLayout(l)} style={{ fontSize: 11.5, padding: '5px 11px' }}>{l}</button>
            ))}
          </div>

          {allTags.length > 0 && (
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', padding: '14px 0', borderBottom: `1px solid ${t.border}` }}>
              <span className="ed-mono" style={{ color: t.dim, marginRight: 6 }}>TAGS</span>
              {allTags.map((tag) => (
                <span key={tag} className={`ed-tag ${activeTags.includes(tag) ? 'is-active' : ''}`} onClick={() => toggleTag(tag)}>{tag}</span>
              ))}
              {activeTags.length > 0 && (
                <span className="ed-tag" onClick={() => setActiveTags([])} style={{ color: t.accent2 }}>× clear</span>
              )}
            </div>
          )}

          {/* PROJECTS */}
          <div style={{ marginTop: 22 }}>
            {filtered.length === 0 ? (
              <div style={{ padding: 60, textAlign: 'center', color: t.dim, border: `1px dashed ${t.border}` }}>
                <div className="ed-serif" style={{ fontSize: 22, fontStyle: 'italic', marginBottom: 6 }}>Nothing to show.</div>
                <div className="ed-mono">try clearing the filters</div>
              </div>
            ) : (
              <div className={layout === 'grid' ? 'ed-grid-cards' : 'ed-list'}>
                {filtered.map((p, i) => (
                  <EditorialCard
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
          </div>

          <footer style={{ marginTop: 80, paddingTop: 22, borderTop: `1px solid ${t.border}`, display: 'flex', justifyContent: 'space-between' }}>
            <span className="ed-mono" style={{ color: t.dim }}>© {new Date().getFullYear()} {about.name}</span>
            <span className="ed-mono" style={{ color: t.dim }}>END OF ISSUE — THANK YOU FOR READING</span>
          </footer>
        </div>

        {modal && (
          <EditorialModal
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

  function EditorialCard({ project, layout, theme, index, isDragging, isDragOver, onDragStart, onDragOver, onDrop, onDragEnd, onEdit, onDelete, onTagClick }) {
    const cls = `ed-card ${isDragging ? 'ed-dragging' : ''} ${isDragOver ? 'ed-drag-over' : ''}`;
    const idx = String(index + 1).padStart(2, '0');

    if (layout === 'list') {
      return (
        <div className={cls} draggable onDragStart={onDragStart} onDragOver={onDragOver} onDrop={onDrop} onDragEnd={onDragEnd}
          style={{ borderBottom: `1px solid ${theme.border}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <span className="ed-grip">⋮⋮</span>
            <span className="ed-serif" style={{ color: theme.accent, fontSize: 22, fontStyle: 'italic', minWidth: 36 }}>№{idx}</span>
            <span className="ed-serif" style={{ fontSize: 19, fontWeight: 500, color: theme.bright, minWidth: 160 }}>{project.title}</span>
            <span className="ed-mono" style={{ color: theme.dim, minWidth: 100 }}>{formatDate(project.createdAt)}</span>
            <span style={{ color: theme.mid, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0, fontSize: 13.5 }}>{project.description}</span>
            <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
              {(project.tags || []).slice(0, 3).map((tag) => (<span key={tag} className="ed-tag" onClick={() => onTagClick(tag)}>{tag}</span>))}
            </div>
            <div style={{ display: 'flex', gap: 8, flexShrink: 0, alignItems: 'center' }}>
              {project.repo && <a href={project.repo} target="_blank" rel="noreferrer" className="ed-link" style={{ fontSize: 12 }}>repo ↗</a>}
              {project.url && <a href={project.url} target="_blank" rel="noreferrer" className="ed-link-accent" style={{ fontSize: 12 }}>live ↗</a>}
              <button className="ed-btn" onClick={onEdit} style={{ fontSize: 10.5, padding: '3px 9px' }}>edit</button>
              <button className="ed-btn" onClick={onDelete} style={{ fontSize: 10.5, padding: '3px 9px' }}>×</button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className={cls} draggable onDragStart={onDragStart} onDragOver={onDragOver} onDrop={onDrop} onDragEnd={onDragEnd}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 18 }}>
          <span className="ed-serif" style={{ color: theme.accent, fontSize: 38, fontStyle: 'italic', lineHeight: 1, fontWeight: 500 }}>№{idx}</span>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <span className="ed-grip">⋮⋮</span>
            <button className="ed-btn" onClick={onEdit} style={{ fontSize: 10.5, padding: '3px 9px' }}>edit</button>
            <button className="ed-btn" onClick={onDelete} style={{ fontSize: 10.5, padding: '3px 9px' }}>×</button>
          </div>
        </div>
        <div className="ed-mono" style={{ color: theme.dim, marginBottom: 8 }}>{formatDate(project.createdAt)} · {relTime(project.createdAt)}</div>
        <h3 className="ed-serif" style={{ margin: '0 0 12px', fontSize: 28, fontWeight: 500, color: theme.bright, letterSpacing: '-.015em', lineHeight: 1.1 }}>
          {project.title}
        </h3>
        <p style={{ margin: '0 0 18px', fontSize: 14, lineHeight: 1.6, color: theme.fg, minHeight: 66, textWrap: 'pretty' }}>
          {project.description}
        </p>
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 16 }}>
          {(project.tags || []).map((tag) => (<span key={tag} className="ed-tag" onClick={() => onTagClick(tag)}>{tag}</span>))}
        </div>
        <div style={{ display: 'flex', gap: 16, paddingTop: 14, borderTop: `1px solid ${theme.border}`, fontSize: 12.5 }}>
          {project.repo && <a href={project.repo} target="_blank" rel="noreferrer" className="ed-link">repository ↗</a>}
          {project.url && <a href={project.url} target="_blank" rel="noreferrer" className="ed-link-accent">visit site ↗</a>}
          {!project.url && !project.repo && <span className="ed-mono" style={{ color: theme.dim }}>no links</span>}
        </div>
      </div>
    );
  }

  function EditorialModal({ initial, theme, onClose, onSave }) {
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
      <div className="ed-modal-bg" onClick={onClose}>
        <div className="ed-modal" onClick={(e) => e.stopPropagation()}>
          <div className="ed-mono" style={{ color: theme.dim, marginBottom: 4 }}>{initial ? 'EDIT' : 'NEW ENTRY'}</div>
          <h3 className="ed-serif" style={{ margin: '0 0 22px', fontSize: 32, fontWeight: 500, color: theme.bright, fontStyle: 'italic' }}>
            {initial ? 'Edit Project' : 'A New Project'}
          </h3>
          <form onSubmit={submit}>
            <div className="ed-field"><label>Title *</label><input value={form.title} onChange={upd('title')} required autoFocus /></div>
            <div className="ed-field"><label>Description</label><textarea rows={3} value={form.description} onChange={upd('description')} /></div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="ed-field"><label>Repo URL</label><input value={form.repo} onChange={upd('repo')} placeholder="https://github.com/..." /></div>
              <div className="ed-field"><label>Live URL</label><input value={form.url} onChange={upd('url')} placeholder="https://..." /></div>
            </div>
            <div className="ed-field"><label>Thumbnail URL</label><input value={form.thumbnail} onChange={upd('thumbnail')} /></div>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 10 }}>
              <div className="ed-field"><label>Tags</label><input value={form.tags} onChange={upd('tags')} placeholder="rust, cli, devtools" /></div>
              <div className="ed-field"><label>Date</label><input type="date" value={form.createdAt} onChange={upd('createdAt')} /></div>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 6 }}>
              <button type="button" className="ed-btn" onClick={onClose}>Cancel</button>
              <button type="submit" className="ed-btn is-primary">{initial ? 'Save' : 'Publish'}</button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  window.EditorialTech = EditorialTech;
})();
