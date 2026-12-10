// LocalStorage persistence for My Figures, custom renames/notes/links, custom figures, and preferences
window.SalsaApp = window.SalsaApp || {};

(function () {
  const STORAGE_KEY = 'salsa_rueda_trainer_v1';

  const DEFAULT_STATE = {
    version: 1,
    // Map of figureId -> { status: 'none'|'learning'|'solid', customName: '', notes: '', videoUrl: '' }
    userFigures: {},
    // User-created custom figures (same shape as catalog figures + isCustom: true)
    customFigures: [],
    // Songs for the embedded YouTube player: { id, title, bpm?, anchor?: { t, pos }, blocked? }
    playlist: [],
    prefs: {
      role: 'both',      // 'both' | 'leader' | 'follower'
      bpm: 155,
      clave: '2-3',      // '2-3' | '3-2'
      songDrums: false,  // keep the synth drums audible while a song plays
      instruments: {
        clave: true,
        conga: true,
        cowbell: true,
        tick: false
      }
    }
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  // Backups and saved state are untrusted input: keep only well-formed figures and known status values,
  // so one bad entry can neither break rendering on every start-up nor inject markup.
  function sanitizeUserFigures(obj) {
    const out = {};
    if (!obj || typeof obj !== 'object') return out;
    Object.keys(obj).forEach((id) => {
      const m = obj[id];
      if (!m || typeof m !== 'object') return;
      out[id] = { ...m, status: ['none', 'learning', 'solid'].includes(m.status) ? m.status : 'none' };
    });
    return out;
  }

  function sanitizeCustomFigures(list) {
    if (!Array.isArray(list)) return [];
    const halfOk = (h) => h && typeof h === 'object';
    return list
      .filter((f) => f && typeof f === 'object' && typeof f.id === 'string' && f.id && typeof f.name === 'string')
      .map((f) => {
        const steps = (Array.isArray(f.steps) ? f.steps : []).filter((st) => st && halfOk(st.c123) && halfOk(st.c567));
        return {
          ...f,
          level: Number(f.level) || 1,
          counts: Number(f.counts) || Math.max(1, steps.length) * 8,
          aliases: Array.isArray(f.aliases) ? f.aliases.filter((a) => typeof a === 'string') : [],
          buildsOn: Array.isArray(f.buildsOn) ? f.buildsOn.filter((b) => typeof b === 'string') : [],
          anim: Array.isArray(f.anim) ? f.anim.filter((b) => typeof b === 'string') : undefined,
          sources: undefined,
          variants: undefined,
          steps
        };
      });
  }

  function sanitizePlaylist(list) {
    if (!Array.isArray(list)) return [];
    const seen = new Set();
    return list
      .filter((s) => s && typeof s === 'object' && typeof s.id === 'string' && /^[\w-]{11}$/.test(s.id))
      .filter((s) => !seen.has(s.id) && seen.add(s.id))
      .slice(0, 500)
      .map((s) => {
        const out = { id: s.id, title: typeof s.title === 'string' ? s.title.slice(0, 200) : '' };
        const bpm = Number(s.bpm);
        if (bpm >= 70 && bpm <= 250) out.bpm = bpm;
        if (out.bpm && s.anchor && Number.isFinite(Number(s.anchor.t)) && Number.isFinite(Number(s.anchor.pos))) {
          out.anchor = { t: Number(s.anchor.t), pos: Number(s.anchor.pos) };
        }
        if (s.blocked) out.blocked = true;
        return out;
      });
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return clone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        version: 1,
        userFigures: sanitizeUserFigures(parsed.userFigures),
        customFigures: sanitizeCustomFigures(parsed.customFigures),
        playlist: sanitizePlaylist(parsed.playlist),
        prefs: {
          ...DEFAULT_STATE.prefs,
          ...(parsed.prefs || {}),
          instruments: {
            ...DEFAULT_STATE.prefs.instruments,
            ...((parsed.prefs && parsed.prefs.instruments) || {})
          }
        }
      };
    } catch (err) {
      console.warn('Could not load saved state, using defaults:', err);
      return clone(DEFAULT_STATE);
    }
  }

  let state = load();

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('Could not save state:', err);
    }
  }

  function getUserMeta(id) {
    return state.userFigures[id] || { status: 'none', customName: '', customSummary: '', notes: '', videoUrl: '' };
  }

  function setUserMeta(id, patch) {
    const prev = getUserMeta(id);
    const next = { ...prev, ...patch };
    if (
      next.status === 'none' &&
      !next.customName &&
      !next.customSummary &&
      !next.notes &&
      !next.videoUrl
    ) {
      delete state.userFigures[id];
    } else {
      state.userFigures[id] = next;
    }
    save();
    return next;
  }

  function cycleStatus(id) {
    const current = getUserMeta(id).status;
    const order = ['none', 'learning', 'solid'];
    const nextStatus = order[(order.indexOf(current) + 1) % order.length];
    return setUserMeta(id, { status: nextStatus });
  }

  function getPrefs() {
    return state.prefs;
  }

  function setPrefs(patch) {
    state.prefs = {
      ...state.prefs,
      ...patch,
      instruments: {
        ...state.prefs.instruments,
        ...(patch.instruments || {})
      }
    };
    save();
    return state.prefs;
  }

  function getPlaylist() {
    return state.playlist;
  }

  function setPlaylist(list) {
    state.playlist = sanitizePlaylist(list);
    save();
    return state.playlist;
  }

  function getAllFigures() {
    const builtIn = window.SalsaApp.FIGURES || [];
    return [...state.customFigures, ...builtIn];
  }

  function addCustomFigure(fig) {
    const slug =
      'custom-' +
      Date.now().toString(36) +
      '-' +
      (fig.name || 'figure').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 20);

    // Built from half-bar blocks: the same chain drives the 3D animation and the step text.
    const anim = (Array.isArray(fig.anim) ? fig.anim : []).filter((b) => typeof b === 'string');
    if (anim.length < 2) anim.splice(0, anim.length, 'guapea-123', 'guapea-567');
    if (anim.length % 2) anim.push('stay');
    const steps = window.SalsaApp.stepsFromAnim(anim);

    const newFig = {
      id: slug,
      name: fig.name.trim(),
      aliases: fig.aliases || [],
      translation: (fig.translation || '').trim(),
      level: Number(fig.level) || 2,
      category: fig.category || 'turns',
      handHold: fig.handHold || 'open',
      counts: steps.length * 8,
      buildsOn: [],
      summary: (fig.summary || '').trim() || 'Custom figure added from class.',
      anim,
      steps,
      tip: (fig.tip || '').trim(),
      isCustom: true
    };

    state.customFigures.unshift(newFig);
    // Automatically enable custom figures as "learning"
    setUserMeta(newFig.id, { status: 'learning', videoUrl: (fig.videoUrl || '').trim() });
    save();
    return newFig;
  }

  function deleteCustomFigure(id) {
    state.customFigures = state.customFigures.filter((f) => f.id !== id);
    delete state.userFigures[id];
    save();
  }

  function exportJson() {
    return JSON.stringify(state, null, 2);
  }

  function importJson(jsonText) {
    const parsed = JSON.parse(jsonText);
    if (!parsed || typeof parsed !== 'object' || !parsed.userFigures) {
      throw new Error('Invalid backup file format.');
    }
    state = {
      version: 1,
      userFigures: sanitizeUserFigures(parsed.userFigures),
      customFigures: sanitizeCustomFigures(parsed.customFigures),
        playlist: sanitizePlaylist(parsed.playlist),
      prefs: {
        ...DEFAULT_STATE.prefs,
        ...(parsed.prefs || {}),
        instruments: {
          ...DEFAULT_STATE.prefs.instruments,
          ...((parsed.prefs && parsed.prefs.instruments) || {})
        }
      }
    };
    save();
    return state;
  }

  function getStats() {
    const all = getAllFigures();
    let learning = 0;
    let solid = 0;
    all.forEach((f) => {
      const st = getUserMeta(f.id).status;
      if (st === 'learning') learning += 1;
      else if (st === 'solid') solid += 1;
    });
    return {
      total: all.length,
      enabled: learning + solid,
      learning,
      solid
    };
  }

  window.SalsaApp.storage = {
    getUserMeta,
    setUserMeta,
    cycleStatus,
    getPrefs,
    setPrefs,
    getPlaylist,
    setPlaylist,
    getAllFigures,
    addCustomFigure,
    deleteCustomFigure,
    exportJson,
    importJson,
    getStats
  };
})();
