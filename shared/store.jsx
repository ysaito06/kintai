// Shared portfolio data store. Reads data/projects.json once, then keeps
// state in localStorage per-variant key. Exposes a hook + helper functions.
//
// The "JSON file edit" flow: user works in the UI, exports their state via
// the "Export JSON" action (download button), and commits the result to
// data/projects.json in their repo. localStorage is just a working buffer.

(function () {
  const STORAGE_PREFIX = 'ysaito06-portfolio:';
  let _initialDataPromise = null;

  function loadInitial() {
    if (!_initialDataPromise) {
      _initialDataPromise = fetch('data/projects.json')
        .then((r) => r.json())
        .catch(() => ({
          about: { name: 'ysaito06', tagline: 'Fullstack Engineer', bio: '', email: '', github: '' },
          projects: [],
        }));
    }
    return _initialDataPromise;
  }

  function usePortfolio(variantKey) {
    const [data, setData] = React.useState(null);
    const storageKey = STORAGE_PREFIX + variantKey;

    React.useEffect(() => {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        try {
          setData(JSON.parse(stored));
          return;
        } catch (e) {}
      }
      loadInitial().then((d) => setData(JSON.parse(JSON.stringify(d))));
    }, [storageKey]);

    const save = React.useCallback(
      (next) => {
        setData(next);
        try {
          localStorage.setItem(storageKey, JSON.stringify(next));
        } catch (e) {}
      },
      [storageKey]
    );

    const addProject = (p) => {
      const id = 'p' + Math.random().toString(36).slice(2, 9);
      const project = {
        id,
        title: p.title || 'Untitled',
        description: p.description || '',
        url: p.url || '',
        repo: p.repo || '',
        thumbnail: p.thumbnail || '',
        tags: p.tags || [],
        createdAt: p.createdAt || new Date().toISOString().slice(0, 10),
      };
      save({ ...data, projects: [project, ...data.projects] });
    };
    const updateProject = (id, patch) => {
      save({
        ...data,
        projects: data.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      });
    };
    const deleteProject = (id) => {
      save({ ...data, projects: data.projects.filter((p) => p.id !== id) });
    };
    const reorderProjects = (newOrder) => {
      save({ ...data, projects: newOrder });
    };
    const updateAbout = (patch) => {
      save({ ...data, about: { ...data.about, ...patch } });
    };
    const reset = () => {
      localStorage.removeItem(storageKey);
      loadInitial().then((d) => setData(JSON.parse(JSON.stringify(d))));
    };
    const exportJson = () => {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'projects.json';
      a.click();
    };

    return { data, addProject, updateProject, deleteProject, reorderProjects, updateAbout, reset, exportJson };
  }

  // Tag parser: comma or space separated
  function parseTags(s) {
    return (s || '')
      .split(/[,\s]+/)
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);
  }

  Object.assign(window, { usePortfolio, parseTags });
})();
