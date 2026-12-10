// Main UI Controller for Rueda Studio (Stages 1, 2 & 3)
(function () {
  const { audio, storage, footwork, practice, music, LEVELS, CATEGORIES, HAND_HOLDS } = window.SalsaApp;

  // With a song loaded the song is the transport: play/pause drives it and the beat clock follows.
  const togglePlayback = () => (music && music.isActive() ? music.toggle() : audio.toggle());

  const ui = {
    mode: 'catalog',        // 'catalog' | 'quiz' | 'caller'
    searchQuery: '',
    statusFilter: 'all',    // 'all' | 'enabled' | 'learning' | 'solid'
    levelFilter: 'all',     // 'all' | '1'..'4' (library level) | 'tq1'..'tq5' (Tanzquotient course)
    categoryFilter: 'all',
    activeFigureId: null,
    manualBeat: 0,
    currentBeat: 0,
    currentPhrase: 0,
    phraseBase: 0           // bar counter value when the open figure was opened: it starts at its bar 1
  };

  // DOM References
  const el = {
    catalogControls: document.getElementById('catalogControls'),
    catalogView: document.getElementById('catalogView'),
    quizView: document.getElementById('quizView'),
    callerView: document.getElementById('callerView'),
    catalogGrid: document.getElementById('catalogGrid'),
    emptyState: document.getElementById('emptyState'),
    searchInput: document.getElementById('searchInput'),
    categoryFilter: document.getElementById('categoryFilter'),
    statsBadge: document.getElementById('statsBadge'),
    countAll: document.getElementById('countAll'),
    countEnabled: document.getElementById('countEnabled'),
    countLearning: document.getElementById('countLearning'),
    countSolid: document.getElementById('countSolid'),
    btnResetFilters: document.getElementById('btnResetFilters'),

    // Dock & Audio
    dockPlayBtn: document.getElementById('dockPlayBtn'),
    dockBeatDots: document.getElementById('dockBeatDots'),
    dockBpmSlider: document.getElementById('dockBpmSlider'),
    dockBpmLabel: document.getElementById('dockBpmLabel'),
    dockMixerBtn: document.getElementById('dockMixerBtn'),

    // Mixer Modal
    mixerModal: document.getElementById('mixerModal'),
    claveToggle: document.getElementById('claveToggle'),
    instClave: document.getElementById('instClave'),
    instConga: document.getElementById('instConga'),
    instCowbell: document.getElementById('instCowbell'),
    instTick: document.getElementById('instTick'),

    // Detail Modal
    detailModal: document.getElementById('detailModal'),
    detailTitle: document.getElementById('detailTitle'),
    detailTranslation: document.getElementById('detailTranslation'),
    detailBody: document.getElementById('detailBody'),

    // Add Custom Figure Modal
    btnAddFigure: document.getElementById('btnAddFigure'),
    addFigureModal: document.getElementById('addFigureModal'),
    addFigureForm: document.getElementById('addFigureForm'),

    // Backup Modal
    btnBackup: document.getElementById('btnBackup'),
    backupModal: document.getElementById('backupModal'),
    btnExportJson: document.getElementById('btnExportJson'),
    inputImportJson: document.getElementById('inputImportJson'),
    backupStatus: document.getElementById('backupStatus')
  };

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeHttpUrl(url) {
    const trimmed = String(url || '').trim();
    if (!trimmed) return '';
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.href;
      }
    } catch (_) {
      return '';
    }
    return '';
  }

  function parseStartSeconds(tVal) {
    if (!tVal) return 0;
    if (/^\d+$/.test(tVal)) return Number(tVal);
    const match = tVal.match(/(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?/i);
    if (!match) return 0;
    return (Number(match[1] || 0) * 3600) + (Number(match[2] || 0) * 60) + Number(match[3] || 0);
  }

  function buildVideoEmbedHtml(rawUrl) {
    const href = safeHttpUrl(rawUrl);
    if (!href) return '';
    try {
      const u = new URL(href);
      const host = u.hostname.replace(/^www\./, '').toLowerCase();
      let ytId = '';

      if (host === 'youtu.be') {
        ytId = u.pathname.slice(1).split('/')[0];
      } else if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
        if (u.pathname === '/watch') {
          ytId = u.searchParams.get('v') || '';
        } else if (u.pathname.startsWith('/shorts/')) {
          ytId = u.pathname.split('/')[2] || '';
        } else if (u.pathname.startsWith('/embed/')) {
          ytId = u.pathname.split('/')[2] || '';
        }
      }

      if (ytId && /^[a-zA-Z0-9_-]{6,15}$/.test(ytId)) {
        const start = parseStartSeconds(u.searchParams.get('t') || u.searchParams.get('start'));
        const embedSrc = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(ytId)}?rel=0${start > 0 ? `&start=${start}` : ''}`;
        return `
          <div class="video-embed-wrap">
            <iframe
              src="${embedSrc}"
              title="Saved YouTube figure video"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowfullscreen
              loading="lazy"
            ></iframe>
          </div>
        `;
      }

      if (/\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(u.pathname)) {
        return `
          <div class="video-embed-wrap">
            <video controls playsinline src="${esc(href)}"></video>
          </div>
        `;
      }
    } catch (_) {
      return '';
    }
    return '';
  }

  function getFigureById(id) {
    return storage.getAllFigures().find((f) => f.id === id) || null;
  }

  // A figure card can hold sub-variants (Fly / Línea / Rolín, Setenta classic / short...).
  // The chosen variant overrides summary, steps and animation; id and name stay those of the card.
  // Merged variants are cached: the animation tells "same figure" by object identity, and a fresh
  // object on every beat made it restart (and stutter) each beat.
  const variantCache = new WeakMap();
  function applyVariant(fig, key) {
    const list = fig.variants || [];
    const v = list.find((x) => x.key === key);
    if (!v || v === list[0]) return fig;
    let byKey = variantCache.get(fig);
    if (!byKey) variantCache.set(fig, (byKey = {}));
    if (!byKey[key]) byKey[key] = { ...fig, ...v, id: fig.id, name: fig.name, variantName: v.name };
    return byKey[key];
  }

  // Bars counted from the moment the open figure (or variant) was chosen.
  const relPhrase = (phraseIndex) => Math.max(0, phraseIndex - ui.phraseBase);

  // Jump to a beat; `phraseDelta` moves to the next / previous bar when stepping across 8 | 1.
  function seekBeat(b, phraseDelta = 0) {
    const phrase = Math.max(ui.phraseBase, ui.currentPhrase + phraseDelta);
    ui.manualBeat = b;
    audio.seekToBeat(b, phrase);
    if (!audio.isPlaying) syncBeatVisuals(b, phrase); // while playing the engine announces the beat itself
    else if (music && music.isActive()) music.reanchor();
  }

  // Jump to a bar of the open figure (0-based) and a beat in it, staying in the current run-through.
  function seekBar(barIdx, b) {
    const fig = getActiveFigure();
    const numBars = fig && fig.steps ? fig.steps.length : 1;
    const rel = relPhrase(ui.currentPhrase);
    const phrase = ui.phraseBase + Math.floor(rel / numBars) * numBars + Math.max(0, Math.min(numBars - 1, barIdx));
    ui.manualBeat = b;
    audio.seekToBeat(b, phrase);
    if (!audio.isPlaying) syncBeatVisuals(b, phrase);
    else if (music && music.isActive()) music.reanchor();
  }

  // Tempo set by hand. With a song loaded it fine-tunes that song, not the saved drum tempo.
  function setTempo(bpm) {
    audio.setBpm(bpm);
    if (!(music && music.isActive())) storage.setPrefs({ bpm: audio.bpm });
  }

  function getActiveFigure() {
    const fig = getFigureById(ui.activeFigureId);
    return fig ? applyVariant(fig, ui.variantKey) : null;
  }

  function getDisplayName(fig) {
    const meta = storage.getUserMeta(fig.id);
    return meta.customName ? meta.customName : fig.name;
  }

  function statusLabel(status) {
    if (status === 'learning') return 'Learning';
    if (status === 'solid') return '✓ Solid';
    return '+ Enable';
  }

  // ==================== FILTERING & CATALOG RENDER ====================
  function getFilteredFigures() {
    const q = ui.searchQuery.trim().toLowerCase();
    return storage.getAllFigures().filter((fig) => {
      const meta = storage.getUserMeta(fig.id);

      if (ui.statusFilter === 'enabled' && meta.status === 'none') return false;
      if (ui.statusFilter === 'learning' && meta.status !== 'learning') return false;
      if (ui.statusFilter === 'solid' && meta.status !== 'solid') return false;

      if (ui.levelFilter.startsWith('tq')) {
        if (String(fig.courseNo || '') !== ui.levelFilter.slice(2)) return false;
      } else if (ui.levelFilter !== 'all' && String(fig.level) !== ui.levelFilter) return false;
      if (ui.categoryFilter !== 'all' && fig.category !== ui.categoryFilter) return false;

      if (q) {
        const haystack = [
          fig.name,
          meta.customName,
          fig.translation,
          ...(fig.aliases || []),
          fig.course,
          fig.summary,
          meta.customSummary,
          meta.notes
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }

  function renderStats() {
    const stats = storage.getStats();
    el.statsBadge.textContent = `${stats.enabled} / ${stats.total}`;
    el.countAll.textContent = stats.total;
    el.countEnabled.textContent = stats.enabled;
    el.countLearning.textContent = stats.learning;
    el.countSolid.textContent = stats.solid;
  }

  function renderCatalog() {
    renderStats();
    const list = getFilteredFigures();

    if (list.length === 0) {
      el.catalogGrid.innerHTML = '';
      el.emptyState.classList.remove('hidden');
      return;
    }

    el.emptyState.classList.add('hidden');
    const html = list
      .map((fig) => {
        const meta = storage.getUserMeta(fig.id);
        const displayName = meta.customName || fig.name;
        const origHtml = meta.customName
          ? ` <span class="card-orig-name">(${esc(fig.name)})</span>`
          : '';
        const levelInfo = LEVELS[fig.level] || { short: `L${fig.level}` };
        const handLabel = HAND_HOLDS[fig.handHold] || fig.handHold;

        const badges = [
          fig.courseNo ? `<span class="meta-tag meta-course" title="${esc(fig.course)}">🎓 TQ Salsa ${esc(fig.courseNo)}</span>` : '',
          `<span class="meta-tag">${esc(levelInfo.short)}</span>`,
          `<span class="meta-tag">${esc(fig.counts)} cts</span>`,
          `<span class="meta-tag">${esc(handLabel)}</span>`
        ];
        if (fig.isCustom) badges.push('<span class="meta-tag accent-tag">Custom</span>');
        if (meta.notes) badges.push('<span class="meta-tag" title="Has personal notes">📝 Note</span>');
        if (meta.videoUrl) badges.push('<span class="meta-tag" title="Has saved video">🎬 Video</span>');

        const displaySummary = meta.customSummary || fig.summary;
        return `
          <article class="figure-card status-${meta.status}" data-figure-id="${esc(fig.id)}">
            <div class="card-top">
              <div class="card-title-wrap">
                <h2 class="card-title">${esc(displayName)}${origHtml}</h2>
                ${fig.translation ? `<p class="card-translation">“${esc(fig.translation)}”</p>` : ''}
              </div>
              <button
                type="button"
                class="status-pill-btn ${meta.status}"
                data-cycle-status="${esc(fig.id)}"
                title="Tap to cycle: Not enabled → Learning → Solid"
              >${statusLabel(meta.status)}</button>
            </div>
            <p class="card-summary">${esc(displaySummary)}</p>
            <div class="card-meta-row">${badges.join('')}</div>
          </article>
        `;
      })
      .join('');

    el.catalogGrid.innerHTML = html;
  }

  // ==================== DETAIL SHEET & BEAT TRAINER ====================
  function openFigureDetail(id) {
    const baseFig = getFigureById(id);
    if (!baseFig) return;
    if (ui.activeFigureId !== id) {
      ui.variantKey = '';
      ui.phraseBase = ui.currentPhrase;
    }
    ui.activeFigureId = id;
    const fig = applyVariant(baseFig, ui.variantKey);
    const variantList = baseFig.variants || [];
    const activeVariantKey = ui.variantKey || (variantList[0] && variantList[0].key);
    const variantsHtml = variantList.length > 1
      ? `<div class="variant-row" role="group" aria-label="Variants">${variantList
          .map((v) => `<button type="button" class="variant-chip ${v.key === activeVariantKey ? 'active' : ''}" data-variant="${esc(v.key)}">${esc(v.name)}</button>`)
          .join('')}</div>`
      : '';

    const meta = storage.getUserMeta(id);
    const prefs = storage.getPrefs();
    const displayName = meta.customName || fig.name;
    const levelInfo = LEVELS[fig.level] || { label: `Level ${fig.level}` };
    const catLabel = CATEGORIES[fig.category] || fig.category;
    const handLabel = HAND_HOLDS[fig.handHold] || fig.handHold;

    el.detailTitle.textContent = displayName;
    const aliasText = fig.aliases && fig.aliases.length ? ` · Also: ${fig.aliases.join(', ')}` : '';
    el.detailTranslation.textContent =
      (fig.translation ? `“${fig.translation}”` : '') +
      (meta.customName ? ` · Catalog name: ${fig.name}` : '') +
      aliasText;

    // Prerequisites chips
    const prereqsHtml = (fig.buildsOn || [])
      .map((pid) => {
        const pf = getFigureById(pid);
        if (!pf) return '';
        return `<button type="button" class="prereq-chip" data-open-figure="${esc(pf.id)}">↳ ${esc(getDisplayName(pf))}</button>`;
      })
      .filter(Boolean)
      .join('');

    // Step-by-step bars
    const role = prefs.role;
    const stepsHtml = (fig.steps || [])
      .map((bar, barIdx) => {
        const showBarHeader = fig.steps.length > 1;
        const renderRoles = (half) => {
          const lines = [];
          if (role === 'both' || role === 'leader') {
            lines.push(`<p class="role-line"><span class="role-tag leader">Leader</span>${esc(half.leader)}</p>`);
          }
          if (role === 'both' || role === 'follower') {
            lines.push(`<p class="role-line"><span class="role-tag follower">Follower</span>${esc(half.follower)}</p>`);
          }
          return lines.join('');
        };

        return `
          <div class="step-bar-block">
            ${showBarHeader ? `<div class="bar-label">Bar ${barIdx + 1} of ${fig.steps.length}</div>` : ''}
            <div class="step-half" data-step-bar="${barIdx}" data-step-half="1" role="button" tabindex="0" title="Jump to this part">
              <div class="step-half-head">
                <span class="count-badge">1 · 2 · 3</span>
                <span class="step-cue">${esc(bar.c123.cue)}</span>
              </div>
              ${renderRoles(bar.c123)}
            </div>
            <div class="step-half" data-step-bar="${barIdx}" data-step-half="2" role="button" tabindex="0" title="Jump to this part">
              <div class="step-half-head">
                <span class="count-badge">5 · 6 · 7</span>
                <span class="step-cue">${esc(bar.c567.cue)}</span>
              </div>
              ${renderRoles(bar.c567)}
            </div>
          </div>
        `;
      })
      .join('');

    // Published references the description was checked against
    const sourceLinks = (Array.isArray(fig.sources) ? fig.sources : [])
      .map((src) => ({ href: safeHttpUrl(src && src.url), title: src && src.title }))
      .filter((src) => src.href)
      .map((src) => `<a class="source-link" href="${esc(src.href)}" target="_blank" rel="noopener noreferrer">${esc(src.title || src.href)} ↗</a>`)
      .join('');
    const sourcesHtml = sourceLinks
      ? `<p class="source-row"><span class="source-label">${fig.verified === false ? 'See also:' : 'Sources:'}</span>${sourceLinks}</p>`
      : fig.verified === false
      ? '<p class="source-row"><span class="source-label">No published reference found — check with your teacher.</span></p>'
      : '';

    const ytQuery = encodeURIComponent(`salsa cubana rueda ${fig.name}`);
    const ytUrl = `https://www.youtube.com/results?search_query=${ytQuery}`;
    const savedVideoHref = safeHttpUrl(meta.videoUrl);
    const embedHtml = buildVideoEmbedHtml(meta.videoUrl);
    ui.manualBeat = 0;

    el.detailBody.innerHTML = `
      <div class="detail-status-bar" role="group" aria-label="Learning status">
        <button type="button" class="status-choice ${meta.status === 'none' ? 'active-none' : ''}" data-set-status="none">Not Yet</button>
        <button type="button" class="status-choice ${meta.status === 'learning' ? 'active-learning' : ''}" data-set-status="learning">Learning</button>
        <button type="button" class="status-choice ${meta.status === 'solid' ? 'active-solid' : ''}" data-set-status="solid">✓ Solid</button>
      </div>

      ${variantsHtml}
      <p id="detailSummaryText" style="margin:0; font-size:0.9rem;">${esc(meta.customSummary || fig.summary)}</p>
      ${sourcesHtml}

      <div class="detail-meta-chips">
        ${fig.course ? `<span class="meta-tag meta-course" title="Course in which this figure is taught">🎓 ${esc(fig.course)}</span>` : ''}
        <span class="meta-tag">${esc(levelInfo.label)}</span>
        <span class="meta-tag">${esc(catLabel)}</span>
        <span class="meta-tag">Hold: ${esc(handLabel)}</span>
        <span class="meta-tag">${esc(fig.counts)} counts</span>
      </div>

      ${prereqsHtml ? `<div class="prereq-row"><span class="prereq-label">Builds on:</span>${prereqsHtml}</div>` : ''}

      <section class="trainer-box">
        <div id="detailFootworkContainer">
          ${footwork.renderHtml(fig, ui.currentBeat, relPhrase(ui.currentPhrase), prefs.role)}
        </div>
        ${stepsHtml}
        ${fig.tip ? `<div class="tip-box"><strong>Tip:</strong> ${esc(fig.tip)}</div>` : ''}
      </section>

      <details class="section-card fold" ${meta.videoUrl ? 'open' : ''}>
        <summary>Video Reference</summary>
        <div id="detailVideoEmbed">${embedHtml}</div>
        <div class="video-btn-row">
          <a class="btn secondary" href="${ytUrl}" target="_blank" rel="noopener noreferrer">🔍 Search YouTube</a>
          <a
            id="openSavedVideoBtn"
            class="btn primary ${savedVideoHref ? '' : 'hidden'}"
            href="${esc(savedVideoHref || '#')}"
            target="_blank"
            rel="noopener noreferrer"
          >↗ Open Link</a>
        </div>
        <div class="form-group">
          <label class="field-label" for="detailVideoInput">Paste a YouTube URL to embed right here (saved in JSON backup)</label>
          <input id="detailVideoInput" type="url" value="${esc(meta.videoUrl)}" placeholder="https://youtube.com/watch?v=... or youtu.be/..." />
          <p class="video-hint">Supports YouTube links, Shorts, timestamps (?t=30s), or direct .mp4 links.</p>
        </div>
      </details>

      <details class="section-card fold" ${meta.customName || meta.customSummary || meta.notes ? 'open' : ''}>
        <summary>My Notes &amp; Custom Name</summary>
        <div class="form-group">
          <label class="field-label" for="detailRenameInput">Custom Name (what your teacher calls it)</label>
          <input id="detailRenameInput" type="text" value="${esc(meta.customName)}" placeholder="${esc(fig.name)}" />
        </div>
        <div class="form-group">
          <label class="field-label" for="detailSummaryInput">Custom Description (leave blank for default)</label>
          <textarea id="detailSummaryInput" rows="2" placeholder="${esc(fig.summary)}">${esc(meta.customSummary || '')}</textarea>
        </div>
        <div class="form-group">
          <label class="field-label" for="detailNotesInput">Personal Notes</label>
          <textarea id="detailNotesInput" rows="3" placeholder="Hand cues, school variation, things to remember...">${esc(meta.notes)}</textarea>
        </div>
        ${
          fig.isCustom
            ? `<button type="button" id="btnDeleteCustom" class="btn danger">Delete Custom Figure</button>`
            : ''
        }
      </details>
    `;

    openModal('detailModal');
    syncBeatVisuals(ui.currentBeat, ui.currentPhrase);
    wireDetailEvents(fig);
  }

  function wireDetailEvents(fig) {
    // Status buttons
    el.detailBody.querySelectorAll('[data-set-status]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextStatus = btn.getAttribute('data-set-status');
        storage.setUserMeta(fig.id, { status: nextStatus });
        renderCatalog();
        openFigureDetail(fig.id);
      });
    });

    // Prerequisite links
    el.detailBody.querySelectorAll('[data-variant]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.variantKey = btn.getAttribute('data-variant');
        ui.phraseBase = ui.currentPhrase;
        openFigureDetail(fig.id);
      });
    });

    el.detailBody.querySelectorAll('[data-open-figure]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-open-figure');
        openFigureDetail(targetId);
      });
    });

    // Rename input
    const renameInput = document.getElementById('detailRenameInput');
    if (renameInput) {
      renameInput.addEventListener('input', (e) => {
        const val = e.target.value.trim();
        storage.setUserMeta(fig.id, { customName: val });
        el.detailTitle.textContent = val || fig.name;
        renderCatalog();
      });
    }

    // Custom Description input
    const summaryInput = document.getElementById('detailSummaryInput');
    const summaryDisplay = document.getElementById('detailSummaryText');
    if (summaryInput) {
      summaryInput.addEventListener('input', (e) => {
        const val = e.target.value.trim();
        storage.setUserMeta(fig.id, { customSummary: val });
        if (summaryDisplay) {
          summaryDisplay.textContent = val || fig.summary;
        }
        renderCatalog();
      });
    }

    // Notes input
    const notesInput = document.getElementById('detailNotesInput');
    if (notesInput) {
      notesInput.addEventListener('input', (e) => {
        storage.setUserMeta(fig.id, { notes: e.target.value });
        renderCatalog();
      });
    }

    // Video URL input (with live inline YouTube/video embed)
    const videoInput = document.getElementById('detailVideoInput');
    const openVideoBtn = document.getElementById('openSavedVideoBtn');
    const videoEmbedEl = document.getElementById('detailVideoEmbed');
    if (videoInput && openVideoBtn) {
      videoInput.addEventListener('input', (e) => {
        const val = e.target.value.trim();
        storage.setUserMeta(fig.id, { videoUrl: val });
        const href = safeHttpUrl(val);
        if (href) {
          openVideoBtn.href = href;
          openVideoBtn.classList.remove('hidden');
        } else {
          openVideoBtn.classList.add('hidden');
        }
        if (videoEmbedEl) {
          videoEmbedEl.innerHTML = buildVideoEmbedHtml(val);
        }
        renderCatalog();
      });
    }

    // Footwork manual beat scrubber delegation & 3D canvas mount
    const fwContainer = document.getElementById('detailFootworkContainer');
    if (fwContainer) {
      footwork.mount(fwContainer);
    }

    // Delete custom figure
    const delBtn = document.getElementById('btnDeleteCustom');
    if (delBtn) {
      delBtn.addEventListener('click', () => {
        if (confirm(`Delete custom figure "${fig.name}"?`)) {
          storage.deleteCustomFigure(fig.id);
          closeModal('detailModal');
          renderCatalog();
        }
      });
    }
  }

  // ==================== AUDIO & BEAT VISUAL SYNC ====================
  function syncBeatVisuals(beat, phraseIndex) {
    ui.currentBeat = beat;
    ui.currentPhrase = phraseIndex;

    const updateDots = (container) => {
      if (!container) return;
      container.querySelectorAll('.b-dot').forEach((dot) => {
        const b = Number(dot.getAttribute('data-beat'));
        dot.classList.toggle('active', b === beat);
        dot.classList.toggle('accent-one', b === beat && (b === 1 || b === 5));
      });
    };

    updateDots(el.dockBeatDots);
    updateDots(document.getElementById('detailBeatDots'));

    // Highlight active half-bar & update SVG footwork in open detail modal
    if (ui.activeFigureId && !el.detailModal.classList.contains('hidden')) {
      const fig = getActiveFigure();
      const effectiveBeat = beat > 0 ? beat : ui.manualBeat;
      const numBars = fig && fig.steps ? fig.steps.length : 1;
      const activeBar = effectiveBeat > 0 ? relPhrase(phraseIndex) % numBars : -1;
      const activeHalf = effectiveBeat >= 1 && effectiveBeat <= 4 ? 1 : effectiveBeat >= 5 && effectiveBeat <= 8 ? 2 : -1;

      el.detailBody.querySelectorAll('.step-half').forEach((node) => {
        const bIdx = Number(node.getAttribute('data-step-bar'));
        const hIdx = Number(node.getAttribute('data-step-half'));
        node.classList.toggle('active-step', bIdx === activeBar && hIdx === activeHalf);
      });

      const fwContainer = document.getElementById('detailFootworkContainer');
      if (fwContainer && fig) {
        footwork.updateDom(fwContainer, fig, effectiveBeat, relPhrase(phraseIndex), storage.getPrefs().role);
      }
    }
  }

  function syncAudioControls() {
    el.dockPlayBtn.classList.toggle('playing', audio.isPlaying);
    el.dockPlayBtn.innerHTML = audio.isPlaying
      ? '<span class="play-icon">⏸</span>'
      : '<span class="play-icon">▶</span>';
    el.dockBpmSlider.value = audio.bpm;
    el.dockBpmLabel.textContent = `${Math.round(audio.bpm)} BPM`;

    const detailPlayBtn = document.getElementById('detailPlayBtn');
    if (detailPlayBtn) {
      detailPlayBtn.classList.toggle('playing', audio.isPlaying);
      detailPlayBtn.textContent = audio.isPlaying ? '⏸ Pause Beat' : '▶ Play Beat';
    }
    const trainerTitle = el.detailBody.querySelector('.trainer-title');
    if (trainerTitle) {
      trainerTitle.textContent = `Beat Trainer · ${Math.round(audio.bpm)} BPM`;
    }
  }

  // Keep the phone screen on while the beat runs (it would lock mid-practice otherwise).
  let wakeLock = null;
  function syncWakeLock() {
    if (!navigator.wakeLock) return;
    if (audio.isPlaying && !wakeLock && document.visibilityState === 'visible') {
      navigator.wakeLock
        .request('screen')
        .then((lock) => {
          wakeLock = lock;
          lock.addEventListener('release', () => {
            wakeLock = null;
          });
          if (!audio.isPlaying) lock.release();
        })
        .catch(() => { /* not allowed right now (battery saver, hidden tab) */ });
    } else if (!audio.isPlaying && wakeLock) {
      wakeLock.release();
    }
  }
  document.addEventListener('visibilitychange', syncWakeLock);

  // ==================== MODALS ====================
  function openModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.remove('hidden');
  }

  function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.add('hidden');
    if (id === 'detailModal') {
      ui.activeFigureId = null;
      // Tear the sheet down so an embedded class video stops playing and the 3D canvas loop ends.
      el.detailBody.innerHTML = '';
    }
  }

  // ==================== MODE SWITCHING ====================
  function setMode(mode) {
    ui.mode = mode;
    document.querySelectorAll('.mode-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-mode') === mode);
    });

    el.catalogControls.classList.toggle('hidden', mode !== 'catalog');
    el.catalogView.classList.toggle('hidden', mode !== 'catalog');
    el.quizView.classList.toggle('hidden', mode !== 'quiz');
    el.callerView.classList.toggle('hidden', mode !== 'caller');

    if (mode !== 'caller' && practice.isCallerActive()) {
      practice.stopCaller(el.callerView);
    }

    if (mode === 'catalog') {
      renderCatalog();
    } else if (mode === 'quiz') {
      practice.renderQuiz(el.quizView);
    } else if (mode === 'caller') {
      practice.renderCaller(el.callerView);
    }
  }

  window.SalsaApp.onStatsChanged = () => {
    renderStats();
  };

  // ==================== INITIALIZATION ====================
  function initPrefs() {
    const prefs = storage.getPrefs();
    audio.setBpm(prefs.bpm);
    audio.setClave(prefs.clave);
    Object.entries(prefs.instruments).forEach(([k, v]) => audio.setInstrument(k, v));

    // Role buttons
    document.querySelectorAll('.role-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-role') === prefs.role);
    });

    // Mixer UI
    el.claveToggle.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-clave') === prefs.clave);
    });
    el.instClave.checked = prefs.instruments.clave;
    el.instConga.checked = prefs.instruments.conga;
    el.instCowbell.checked = prefs.instruments.cowbell;
    el.instTick.checked = prefs.instruments.tick;

    syncAudioControls();
  }

  function bindEvents() {
    // Audio listener
    audio.subscribe((ev) => {
      if (ev.type === 'beat') {
        syncBeatVisuals(ev.beat, ev.phraseIndex);
        // The caller counts bars, so it only ever hears beats the engine really played.
        if (ui.mode === 'caller' || practice.isCallerActive()) {
          practice.handleCallerBeat(ev.beat, el.callerView);
        }
      } else if (ev.type === 'state') {
        syncAudioControls();
        syncWakeLock();
      }
    });

    // Mode tabs
    document.querySelectorAll('.mode-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        setMode(btn.getAttribute('data-mode'));
      });
    });

    function setRole(role) {
      storage.setPrefs({ role });
      document.querySelectorAll('.role-btn').forEach((b) => {
        b.classList.toggle('active', b.getAttribute('data-role') === role);
      });
      if (ui.activeFigureId && !el.detailModal.classList.contains('hidden')) {
        openFigureDetail(ui.activeFigureId);
      }
      if (ui.mode === 'quiz') {
        practice.renderQuiz(el.quizView);
      }
    }

    // Role switch
    document.querySelectorAll('.role-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        setRole(btn.getAttribute('data-role'));
      });
    });

    // Global keyboard shortcuts (Space = Play/Pause, Up/Down = Tempo, Left/Right or 1-8 = Beat step, B/L/F = Role)
    document.addEventListener('keydown', (e) => {
      const target = e.target;
      const tag = target && target.tagName ? target.tagName.toUpperCase() : '';
      const isCheckbox = tag === 'INPUT' && target.type === 'checkbox';
      const isTextInput =
        (tag === 'INPUT' && target.type !== 'range' && target.type !== 'checkbox') ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        (target && target.isContentEditable);

      if (e.key === 'Escape') {
        ['detailModal', 'mixerModal', 'addFigureModal', 'backupModal'].forEach(closeModal);
        if (music) music.minimise();
        return;
      }

      if (isTextInput || e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.code === 'Space') {
        if (isCheckbox) return; // Space ticks the box, as everywhere else
        e.preventDefault();
        if (!e.repeat) togglePlayback();
        return;
      }

      const delta = e.shiftKey ? 1 : 5;
      if (e.key === 'ArrowUp' || e.key === '+' || e.key === '=' || e.key === ']') {
        e.preventDefault();
        setTempo(Math.min(210, Math.round(audio.bpm) + delta));
        return;
      }
      if (e.key === 'ArrowDown' || e.key === '-' || e.key === '[') {
        e.preventDefault();
        setTempo(Math.max(100, Math.round(audio.bpm) - delta));
        return;
      }

      const detailOpen = ui.activeFigureId && !el.detailModal.classList.contains('hidden');
      if (detailOpen && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        e.preventDefault();
        const cur = ui.currentBeat || 1;
        const fwd = e.key === 'ArrowRight';
        if (!fwd && cur === 1 && ui.currentPhrase <= ui.phraseBase) return; // already at the very start
        seekBeat(fwd ? (cur % 8) + 1 : ((cur + 6) % 8) + 1, fwd ? (cur === 8 ? 1 : 0) : cur === 1 ? -1 : 0);
        return;
      }
      if (detailOpen && /^[1-8]$/.test(e.key)) {
        e.preventDefault();
        seekBeat(Number(e.key));
        return;
      }

      const lower = e.key.toLowerCase();
      if (lower === 's' && ui.cycleSpeed) {
        ui.cycleSpeed();
        return;
      }
      if (lower === 't' && music) {
        music.tap();
        return;
      }
      if (lower === 'm' && music) {
        music.togglePanel();
        return;
      }
      if (lower === 'b') {
        setRole('both');
      } else if (lower === 'l') {
        setRole('leader');
      } else if (lower === 'f') {
        setRole('follower');
      }
    });

    // Search
    el.searchInput.addEventListener('input', (e) => {
      ui.searchQuery = e.target.value;
      renderCatalog();
    });

    // Status tabs
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.statusFilter = btn.getAttribute('data-status-filter');
        document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
        renderCatalog();
      });
    });

    // Level chips
    document.querySelectorAll('.filter-chip[data-level]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.levelFilter = btn.getAttribute('data-level');
        document.querySelectorAll('.filter-chip[data-level]').forEach((b) => b.classList.toggle('active', b === btn));
        renderCatalog();
      });
    });

    // Category select
    el.categoryFilter.addEventListener('change', (e) => {
      ui.categoryFilter = e.target.value;
      renderCatalog();
    });

    // Reset filters
    el.btnResetFilters.addEventListener('click', () => {
      ui.searchQuery = '';
      ui.statusFilter = 'all';
      ui.levelFilter = 'all';
      ui.categoryFilter = 'all';
      el.searchInput.value = '';
      el.categoryFilter.value = 'all';
      document.querySelectorAll('.tab-btn').forEach((b) => {
        b.classList.toggle('active', b.getAttribute('data-status-filter') === 'all');
      });
      document.querySelectorAll('.filter-chip[data-level]').forEach((b) => {
        b.classList.toggle('active', b.getAttribute('data-level') === 'all');
      });
      renderCatalog();
    });

    // Catalog grid delegation (status cycle vs open detail)
    el.catalogGrid.addEventListener('click', (e) => {
      const statusBtn = e.target.closest('[data-cycle-status]');
      if (statusBtn) {
        e.stopPropagation();
        const id = statusBtn.getAttribute('data-cycle-status');
        storage.cycleStatus(id);
        renderCatalog();
        return;
      }
      const card = e.target.closest('[data-figure-id]');
      if (card) {
        openFigureDetail(card.getAttribute('data-figure-id'));
      }
    });

    // Step descriptions double as a scrubber: tap a half-bar to jump the count and the dancers there.
    const jumpToStep = (node) => {
      seekBar(Number(node.getAttribute('data-step-bar')), node.getAttribute('data-step-half') === '2' ? 5 : 1);
    };
    el.detailBody.addEventListener('click', (e) => {
      const node = e.target.closest('.step-half');
      if (node && !String(window.getSelection && window.getSelection()).trim()) jumpToStep(node);
    });
    el.detailBody.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('step-half')) jumpToStep(e.target);
    });

    // Dock Beat Controls
    el.dockPlayBtn.addEventListener('click', togglePlayback);

    el.dockBpmSlider.addEventListener('input', (e) => {
      setTempo(Number(e.target.value));
    });

    el.dockMixerBtn.addEventListener('click', () => openModal('mixerModal'));

    // Slow motion: cycles 1× → ½× → ¼× (music and animation slow down together)
    const slowBtn = document.getElementById('dockSlowBtn');
    const cycleSpeed = () => {
      const next = audio.speed === 1 ? 0.5 : audio.speed === 0.5 ? 0.25 : 1;
      audio.setSpeed(next);
      slowBtn.textContent = next === 1 ? '1×' : next === 0.5 ? '½×' : '¼×';
      slowBtn.classList.toggle('active', next !== 1);
    };
    slowBtn.addEventListener('click', cycleSpeed);
    ui.cycleSpeed = cycleSpeed;

    // Beat dots double as the scrubber: tap a beat to jump there
    el.dockBeatDots.addEventListener('click', (e) => {
      const dot = e.target.closest('[data-beat]');
      if (!dot) return;
      seekBeat(Number(dot.getAttribute('data-beat')));
    });

    // Mixer controls
    el.claveToggle.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-clave]');
      if (!btn) return;
      const clave = btn.getAttribute('data-clave');
      audio.setClave(clave);
      storage.setPrefs({ clave });
      el.claveToggle.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
    });

    const bindInst = (checkbox, name) => {
      checkbox.addEventListener('change', () => {
        audio.setInstrument(name, checkbox.checked);
        storage.setPrefs({ instruments: { [name]: checkbox.checked } });
      });
    };
    bindInst(el.instClave, 'clave');
    bindInst(el.instConga, 'conga');
    bindInst(el.instCowbell, 'cowbell');
    bindInst(el.instTick, 'tick');

    el.mixerModal.querySelectorAll('[data-bpm]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setTempo(Number(btn.getAttribute('data-bpm')));
      });
    });

    // Add Custom Figure
    el.btnAddFigure.addEventListener('click', () => openModal('addFigureModal'));
    // ---- Custom figure: build the animation from half-bar blocks ----
    const BLOCK_INFO = window.SalsaApp.BLOCK_INFO || {};
    const BLOCK_GROUPS = window.SalsaApp.BLOCK_GROUPS || {};
    const barsBox = document.getElementById('newFigBars');
    let newFigAnim = ['guapea-123', 'guapea-567'];
    const blockOptions = (half, selected) =>
      Object.keys(BLOCK_GROUPS)
        .map((g) => {
          const opts = Object.keys(BLOCK_INFO)
            .filter((id) => BLOCK_INFO[id].g === g && (BLOCK_INFO[id].h === half || BLOCK_INFO[id].h === 'any'))
            .map((id) => `<option value="${esc(id)}" ${id === selected ? 'selected' : ''}>${esc(BLOCK_INFO[id].label)}</option>`)
            .join('');
          return opts ? `<optgroup label="${esc(BLOCK_GROUPS[g])}">${opts}</optgroup>` : '';
        })
        .join('');
    function renderBarBuilder() {
      let html = '';
      for (let i = 0; i < newFigAnim.length; i += 2) {
        html += `<div class="bar-builder-row">
          <span class="bar-builder-label">Bar ${i / 2 + 1}</span>
          <label><span class="count-badge">1 · 2 · 3</span><select data-anim-idx="${i}">${blockOptions('123', newFigAnim[i])}</select></label>
          <label><span class="count-badge">5 · 6 · 7</span><select data-anim-idx="${i + 1}">${blockOptions('567', newFigAnim[i + 1])}</select></label>
        </div>`;
      }
      barsBox.innerHTML = html;
    }
    barsBox.addEventListener('change', (e) => {
      const idx = Number(e.target.getAttribute('data-anim-idx'));
      if (!Number.isNaN(idx)) newFigAnim[idx] = e.target.value;
    });
    document.getElementById('btnAddBar').addEventListener('click', () => {
      if (newFigAnim.length < 16) newFigAnim.push('dqn-123', 'dqn-567');
      renderBarBuilder();
    });
    document.getElementById('btnRemoveBar').addEventListener('click', () => {
      if (newFigAnim.length > 2) newFigAnim.splice(-2, 2);
      renderBarBuilder();
    });
    renderBarBuilder();

    el.addFigureForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('newFigName').value.trim();
      if (!name) return;

      const created = storage.addCustomFigure({
        name,
        translation: document.getElementById('newFigTranslation').value,
        level: document.getElementById('newFigLevel').value,
        category: document.getElementById('newFigCategory').value,
        handHold: document.getElementById('newFigHandHold').value,
        summary: document.getElementById('newFigSummary').value,
        anim: newFigAnim.slice(),
        videoUrl: document.getElementById('newFigVideo').value
      });

      el.addFigureForm.reset();
      newFigAnim = ['guapea-123', 'guapea-567'];
      renderBarBuilder();
      closeModal('addFigureModal');
      renderCatalog();
      openFigureDetail(created.id);
    });

    // Backup / Export / Import
    el.btnBackup.addEventListener('click', () => {
      el.backupStatus.textContent = '';
      openModal('backupModal');
    });

    el.btnExportJson.addEventListener('click', () => {
      const json = storage.exportJson();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `salsacruda-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      el.backupStatus.textContent = 'Backup downloaded!';
    });

    el.inputImportJson.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          storage.importJson(String(reader.result || ''));
          initPrefs();
          if (music) music.refresh();
          renderCatalog();
          el.backupStatus.style.color = 'var(--green)';
          el.backupStatus.textContent = 'Backup imported successfully!';
        } catch (err) {
          el.backupStatus.style.color = '#fca5a5';
          el.backupStatus.textContent = 'Import failed: ' + err.message;
        }
        el.inputImportJson.value = '';
      };
      reader.readAsText(file);
    });

    // Modal close buttons & backdrop click & Escape key
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.getAttribute('data-close-modal')));
    });

    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal(backdrop.id);
      });
    });
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    const isLocal = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    if (isLocal) {
      // Unregister SW on localhost so local previews always reflect the latest files immediately
      navigator.serviceWorker.getRegistrations().then((regs) => {
        regs.forEach((r) => r.unregister());
      });
      if ('caches' in window) {
        caches.keys().then((keys) => keys.forEach((k) => caches.delete(k)));
      }
      return;
    }
    if (location.protocol === 'https:') {
      navigator.serviceWorker.register('./sw.js').catch((err) => {
        console.warn('SW registration skipped:', err);
      });
    }
  }

  // Boot
  initPrefs();
  bindEvents();
  renderCatalog();
  registerServiceWorker();
})();
