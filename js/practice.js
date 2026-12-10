// Stage 3: Flashcard Quiz & Spoken Rueda Caller (Cantante)
window.SalsaApp = window.SalsaApp || {};

(function () {
  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getPoolFigures(poolKey) {
    const { storage } = window.SalsaApp;
    const all = storage.getAllFigures();
    if (poolKey === 'enabled') {
      return all.filter((f) => storage.getUserMeta(f.id).status !== 'none');
    }
    if (poolKey === 'learning') {
      return all.filter((f) => storage.getUserMeta(f.id).status === 'learning');
    }
    if (poolKey === 'l12') {
      return all.filter((f) => f.level === 1 || f.level === 2);
    }
    return all;
  }

  function displayName(fig) {
    const meta = window.SalsaApp.storage.getUserMeta(fig.id);
    return meta.customName || fig.name;
  }

  // ==================== FLASHCARD QUIZ ====================
  const quizState = {
    pool: 'enabled',       // 'enabled' | 'learning' | 'all'
    direction: 'mixed',    // 'name-to-move' | 'move-to-name' | 'mixed'
    currentFig: null,
    currentPromptType: 'name-to-move',
    revealed: false,
    showHint: false,
    reviewed: 0,
    solidCount: 0,
    streak: 0,
    lastId: null
  };

  function pickNextQuizCard() {
    const { storage } = window.SalsaApp;
    let pool = getPoolFigures(quizState.pool);
    if (pool.length === 0) {
      quizState.currentFig = null;
      return;
    }

    // Weight 'learning' figures 3x so they appear more often
    const weighted = [];
    pool.forEach((f) => {
      if (pool.length > 1 && f.id === quizState.lastId) return;
      const st = storage.getUserMeta(f.id).status;
      const w = st === 'learning' ? 3 : 1;
      for (let i = 0; i < w; i++) weighted.push(f);
    });

    const chosen = weighted[Math.floor(Math.random() * weighted.length)] || pool[0];
    quizState.currentFig = chosen;
    quizState.lastId = chosen.id;
    quizState.revealed = false;
    quizState.showHint = false;
    quizState.currentPromptType =
      quizState.direction === 'mixed'
        ? Math.random() < 0.5
          ? 'name-to-move'
          : 'move-to-name'
        : quizState.direction;
  }

  function renderQuiz(container) {
    const { storage, LEVELS, HAND_HOLDS } = window.SalsaApp;
    const poolFigs = getPoolFigures(quizState.pool);
    if (!quizState.currentFig || !poolFigs.some((f) => f.id === quizState.currentFig.id)) {
      pickNextQuizCard();
    }

    const role = storage.getPrefs().role;
    const fig = quizState.currentFig;

    let cardHtml = '';
    if (!fig) {
      cardHtml = `
        <div class="practice-empty">
          <h3>No figures in this quiz pool yet</h3>
          <p>Enable a few figures in the <strong>Catalog</strong> tab first, or switch the pool to <strong>All Figures</strong>.</p>
          <button type="button" class="btn primary" id="quizUseAllBtn">Quiz All Figures</button>
        </div>
      `;
    } else {
      const name = displayName(fig);
      const meta = storage.getUserMeta(fig.id);
      const summaryText = meta.customSummary || fig.summary;
      const levelInfo = LEVELS[fig.level] || { short: `L${fig.level}` };
      const handLabel = HAND_HOLDS[fig.handHold] || fig.handHold;
      const firstBar = fig.steps && fig.steps[0];

      const isNamePrompt = quizState.currentPromptType === 'name-to-move';
      const promptBadge = isNamePrompt ? 'Name → Move' : 'Move → Name';

      const stepsHtml = (fig.steps || [])
        .map((bar, idx) => {
          const lines = [];
          if (role === 'both' || role === 'leader') {
            lines.push(`<p class="role-line"><span class="role-tag leader">Leader</span> ${esc(bar.c123.leader)} / ${esc(bar.c567.leader)}</p>`);
          }
          if (role === 'both' || role === 'follower') {
            lines.push(`<p class="role-line"><span class="role-tag follower">Follower</span> ${esc(bar.c123.follower)} / ${esc(bar.c567.follower)}</p>`);
          }
          return `
            <div class="quiz-bar-answer">
              ${fig.steps.length > 1 ? `<div class="bar-label">Bar ${idx + 1}</div>` : ''}
              <p class="quiz-cue-line"><strong>1-2-3:</strong> ${esc(bar.c123.cue)} · <strong>5-6-7:</strong> ${esc(bar.c567.cue)}</p>
              ${lines.join('')}
            </div>
          `;
        })
        .join('');

      cardHtml = `
        <div class="quiz-card">
          <div class="quiz-card-top">
            <span class="meta-tag accent-tag">${promptBadge}</span>
            <span class="meta-tag">${esc(levelInfo.short)} · ${esc(fig.counts)} cts</span>
          </div>

          ${
            isNamePrompt
              ? `
                <div class="quiz-prompt">
                  <h2 class="quiz-big-name">${esc(name)}</h2>
                  ${quizState.showHint && fig.translation ? `<p class="quiz-hint">Hint: “${esc(fig.translation)}” · Hold: ${esc(handLabel)}</p>` : ''}
                </div>
              `
              : `
                <div class="quiz-prompt">
                  <p class="quiz-desc-prompt">${esc(summaryText)}</p>
                  ${
                    firstBar
                      ? `<p class="quiz-cue-preview"><strong>1-2-3:</strong> ${esc(firstBar.c123.cue)}<br><strong>5-6-7:</strong> ${esc(firstBar.c567.cue)}</p>`
                      : ''
                  }
                  ${quizState.showHint && fig.translation ? `<p class="quiz-hint">Hint (translation): “${esc(fig.translation)}”</p>` : ''}
                </div>
              `
          }

          ${
            !quizState.revealed
              ? `
                <div class="quiz-reveal-actions">
                  ${!quizState.showHint ? `<button type="button" class="btn secondary" id="quizHintBtn">💡 Hint</button>` : ''}
                  <button type="button" class="btn primary" id="quizRevealBtn">Reveal Answer</button>
                </div>
              `
              : `
                <div class="quiz-answer-box">
                  <div class="quiz-answer-header">
                    <h3>${esc(name)}</h3>
                    ${fig.translation ? `<span class="card-translation">“${esc(fig.translation)}”</span>` : ''}
                  </div>
                  <p style="margin:4px 0 8px; font-size:0.86rem; color:var(--text-muted);">${esc(summaryText)}</p>
                  ${stepsHtml}
                  ${meta.notes ? `<p class="quiz-user-note">📝 Your note: ${esc(meta.notes)}</p>` : ''}
                </div>

                <div class="quiz-grade-row">
                  <button type="button" class="btn grade-learning" id="quizMarkLearning">↻ Still Learning</button>
                  <button type="button" class="btn grade-solid" id="quizMarkSolid">✓ Got It (Solid)</button>
                </div>
              `
          }
        </div>
      `;
    }

    container.innerHTML = `
      <div class="practice-panel">
        <div class="practice-controls-card">
          <div class="practice-control-row">
            <label class="field-label" for="quizPoolSelect">Pool</label>
            <select id="quizPoolSelect">
              <option value="enabled" ${quizState.pool === 'enabled' ? 'selected' : ''}>My Figures (${getPoolFigures('enabled').length})</option>
              <option value="learning" ${quizState.pool === 'learning' ? 'selected' : ''}>Learning Only (${getPoolFigures('learning').length})</option>
              <option value="all" ${quizState.pool === 'all' ? 'selected' : ''}>All Figures (${getPoolFigures('all').length})</option>
            </select>
          </div>
          <div class="practice-control-row">
            <label class="field-label" for="quizDirSelect">Mode</label>
            <select id="quizDirSelect">
              <option value="mixed" ${quizState.direction === 'mixed' ? 'selected' : ''}>Mixed (Both Ways)</option>
              <option value="name-to-move" ${quizState.direction === 'name-to-move' ? 'selected' : ''}>Name → Move</option>
              <option value="move-to-name" ${quizState.direction === 'move-to-name' ? 'selected' : ''}>Move → Name</option>
            </select>
          </div>
          <div class="quiz-score-strip">
            <span>Reviewed: <strong>${quizState.reviewed}</strong></span>
            <span>Streak: <strong>🔥 ${quizState.streak}</strong></span>
          </div>
        </div>
        ${cardHtml}
      </div>
    `;

    // Wire events
    const poolSel = document.getElementById('quizPoolSelect');
    if (poolSel) {
      poolSel.addEventListener('change', (e) => {
        quizState.pool = e.target.value;
        pickNextQuizCard();
        renderQuiz(container);
      });
    }
    const dirSel = document.getElementById('quizDirSelect');
    if (dirSel) {
      dirSel.addEventListener('change', (e) => {
        quizState.direction = e.target.value;
        pickNextQuizCard();
        renderQuiz(container);
      });
    }
    const useAllBtn = document.getElementById('quizUseAllBtn');
    if (useAllBtn) {
      useAllBtn.addEventListener('click', () => {
        quizState.pool = 'all';
        pickNextQuizCard();
        renderQuiz(container);
      });
    }
    const hintBtn = document.getElementById('quizHintBtn');
    if (hintBtn) {
      hintBtn.addEventListener('click', () => {
        quizState.showHint = true;
        renderQuiz(container);
      });
    }
    const revealBtn = document.getElementById('quizRevealBtn');
    if (revealBtn) {
      revealBtn.addEventListener('click', () => {
        quizState.revealed = true;
        renderQuiz(container);
      });
    }
    const markLearning = document.getElementById('quizMarkLearning');
    if (markLearning && fig) {
      markLearning.addEventListener('click', () => {
        storage.setUserMeta(fig.id, { status: 'learning' });
        quizState.reviewed += 1;
        quizState.streak = 0;
        pickNextQuizCard();
        renderQuiz(container);
        if (window.SalsaApp.onStatsChanged) window.SalsaApp.onStatsChanged();
      });
    }
    const markSolid = document.getElementById('quizMarkSolid');
    if (markSolid && fig) {
      markSolid.addEventListener('click', () => {
        storage.setUserMeta(fig.id, { status: 'solid' });
        quizState.reviewed += 1;
        quizState.solidCount += 1;
        quizState.streak += 1;
        pickNextQuizCard();
        renderQuiz(container);
        if (window.SalsaApp.onStatsChanged) window.SalsaApp.onStatsChanged();
      });
    }
  }

  // ==================== SPOKEN RUEDA CALLER (CANTANTE) ====================
  const callerState = {
    active: false,
    pool: 'enabled',       // 'enabled' | 'learning' | 'l12'
    barsPerCall: 2,        // 1, 2, or 4 bars (8, 16, or 32 beats)
    voiceEnabled: true,
    insertGuapea: true,
    currentFig: null,
    nextFig: null,
    barsElapsed: 0,
    lastCalledId: null,
    justCalled: false,
    history: []
  };

  function speakCall(text) {
    if (!callerState.voiceEnabled || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      const esVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('es'));
      if (esVoice) {
        utter.voice = esVoice;
        utter.lang = esVoice.lang;
      } else {
        utter.lang = 'es-ES';
      }
      utter.rate = 1.08;
      utter.pitch = 1.05;
      window.speechSynthesis.speak(utter);
    } catch (err) {
      console.warn('Speech synthesis failed:', err);
    }
  }

  function pickCallerFigure() {
    const pool = getPoolFigures(callerState.pool);
    if (pool.length === 0) return null;

    // If insertGuapea is enabled and last figure wasn't Guapea, alternate with Guapea
    const guapea = window.SalsaApp.storage.getAllFigures().find((f) => f.id === 'guapea');
    if (
      callerState.insertGuapea &&
      guapea &&
      callerState.currentFig &&
      callerState.currentFig.id !== 'guapea' &&
      pool.length > 1
    ) {
      return guapea;
    }

    const candidates = pool.filter((f) => f.id !== callerState.lastCalledId && f.id !== 'guapea');
    const source = candidates.length > 0 ? candidates : pool;
    const chosen = source[Math.floor(Math.random() * source.length)];
    callerState.lastCalledId = chosen.id;
    return chosen;
  }

  function startCaller(container) {
    const { audio, storage } = window.SalsaApp;
    const pool = getPoolFigures(callerState.pool);
    if (pool.length === 0) return;

    const guapea = storage.getAllFigures().find((f) => f.id === 'guapea') || pool[0];
    callerState.active = true;
    callerState.currentFig = guapea;
    callerState.nextFig = null;
    callerState.barsElapsed = 0;
    callerState.justCalled = false;
    callerState.history = [];

    // Full restart, so no beat queued by an earlier run is counted as the first bar.
    audio.stop();
    audio.start(true);
    speakCall('¡Guapea!');
    renderCaller(container);
  }

  function stopCaller(container) {
    const { audio } = window.SalsaApp;
    callerState.active = false;
    callerState.nextFig = null;
    callerState.justCalled = false;
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (audio.isPlaying) {
      audio.stop();
    }
    if (container) renderCaller(container);
  }

  function handleCallerBeat(beat, container) {
    if (!callerState.active) return;

    // Update live beat dots inside caller view
    if (container) {
      container.querySelectorAll('#callerBeatDots .b-dot').forEach((dot) => {
        const b = Number(dot.getAttribute('data-beat'));
        dot.classList.toggle('active', b === beat);
        dot.classList.toggle('accent-one', b === beat && (b === 1 || b === 5));
      });
    }

    if (beat === 1) {
      if (callerState.nextFig) {
        callerState.currentFig = callerState.nextFig;
        callerState.nextFig = null;
        callerState.justCalled = false;
        callerState.barsElapsed = 1;
        callerState.history.unshift(displayName(callerState.currentFig));
        if (callerState.history.length > 6) callerState.history.pop();
        if (container) renderCaller(container);
      } else {
        callerState.barsElapsed += 1;
      }
    }

    // Call the next figure on beat 5 of the final bar (just like a real Rueda cantante!)
    // Never cut a figure short: wait for whole repeats of it, at least as long as the chosen call spacing.
    const figBars = Math.max(1, Math.round(((callerState.currentFig && callerState.currentFig.counts) || 8) / 8));
    const neededBars = Math.ceil(Math.max(callerState.barsPerCall, figBars) / figBars) * figBars;

    if (beat === 5 && callerState.barsElapsed >= neededBars && !callerState.nextFig) {
      const next = pickCallerFigure();
      if (next) {
        callerState.nextFig = next;
        callerState.justCalled = true;
        speakCall(displayName(next));
        if (container) renderCaller(container);
      }
    }
  }

  function renderCaller(container) {
    const poolCount = getPoolFigures(callerState.pool).length;
    const nowFig = callerState.currentFig;
    const nextFig = callerState.nextFig;
    const nowBar = nowFig && nowFig.steps && nowFig.steps[0];

    let stageHtml = '';
    if (poolCount === 0) {
      stageHtml = `
        <div class="practice-empty">
          <h3>Enable figures to start the Rueda Caller</h3>
          <p>Tap <strong>+ Enable</strong> on figures you've learned in the Catalog, or switch the caller pool to <strong>L1–L2 Core</strong>.</p>
          <button type="button" class="btn primary" id="callerUseCoreBtn">Use L1–L2 Core Pool</button>
        </div>
      `;
    } else {
      stageHtml = `
        <div class="caller-stage ${callerState.active ? 'is-live' : ''}">
          <div class="caller-now-box">
            <span class="caller-label">NOW DANCING</span>
            <h2 class="caller-big-title">${nowFig ? esc(displayName(nowFig)) : 'Ready to Dance'}</h2>
            ${
              nowBar
                ? `<p class="caller-cue"><strong>1-2-3:</strong> ${esc(nowBar.c123.cue)} · <strong>5-6-7:</strong> ${esc(nowBar.c567.cue)}</p>`
                : `<p class="caller-cue">Calls out random figures on beat 5 so you start on the next 1.</p>`
            }
          </div>

          <div class="caller-next-box ${nextFig ? 'has-call' : ''}">
            <span class="caller-label">NEXT CALL (ON BEAT 5)</span>
            <div class="caller-next-name">${nextFig ? `📣 ${esc(displayName(nextFig))}!` : callerState.active ? 'Listening for beat 5...' : '—'}</div>
          </div>

          <div class="trainer-beats" id="callerBeatDots">
            <span class="b-dot step" data-beat="1">1</span>
            <span class="b-dot step" data-beat="2">2</span>
            <span class="b-dot step" data-beat="3">3</span>
            <span class="b-dot rest" data-beat="4">4</span>
            <span class="b-dot step" data-beat="5">5</span>
            <span class="b-dot step" data-beat="6">6</span>
            <span class="b-dot step" data-beat="7">7</span>
            <span class="b-dot rest" data-beat="8">8</span>
          </div>

          <div class="caller-btn-row">
            <button type="button" id="callerToggleBtn" class="btn ${callerState.active ? 'danger' : 'primary'} caller-main-btn">
              ${callerState.active ? '⏹ Stop Caller' : '▶ Start Rueda Caller'}
            </button>
            ${
              callerState.active
                ? `<button type="button" id="callerForceBtn" class="btn secondary">📣 Call Next Now</button>`
                : ''
            }
          </div>

          ${
            callerState.history.length
              ? `<div class="caller-history">Recent: ${callerState.history.map((h) => `<span class="meta-tag">${esc(h)}</span>`).join(' ')}</div>`
              : ''
          }
        </div>
      `;
    }

    container.innerHTML = `
      <div class="practice-panel">
        <div class="practice-controls-card">
          <div class="practice-control-row">
            <label class="field-label" for="callerPoolSelect">Pool</label>
            <select id="callerPoolSelect">
              <option value="enabled" ${callerState.pool === 'enabled' ? 'selected' : ''}>My Figures (${getPoolFigures('enabled').length})</option>
              <option value="learning" ${callerState.pool === 'learning' ? 'selected' : ''}>Learning Only (${getPoolFigures('learning').length})</option>
              <option value="l12" ${callerState.pool === 'l12' ? 'selected' : ''}>L1–L2 Core (${getPoolFigures('l12').length})</option>
            </select>
          </div>
          <div class="practice-control-row">
            <label class="field-label" for="callerIntervalSelect">Frequency</label>
            <select id="callerIntervalSelect">
              <option value="1" ${callerState.barsPerCall === 1 ? 'selected' : ''}>Every 1 bar (Fast)</option>
              <option value="2" ${callerState.barsPerCall === 2 ? 'selected' : ''}>Every 2 bars (Normal)</option>
              <option value="4" ${callerState.barsPerCall === 4 ? 'selected' : ''}>Every 4 bars (Relaxed)</option>
            </select>
          </div>
          <div class="caller-toggles">
            <label class="check-pill"><input type="checkbox" id="callerVoiceCheck" ${callerState.voiceEnabled ? 'checked' : ''} /> 🔊 Speak Calls</label>
            <label class="check-pill"><input type="checkbox" id="callerGuapeaCheck" ${callerState.insertGuapea ? 'checked' : ''} /> Guapea Between</label>
          </div>
        </div>
        ${stageHtml}
      </div>
    `;

    // Wire events
    const poolSel = document.getElementById('callerPoolSelect');
    if (poolSel) {
      poolSel.addEventListener('change', (e) => {
        callerState.pool = e.target.value;
        renderCaller(container);
      });
    }
    const intSel = document.getElementById('callerIntervalSelect');
    if (intSel) {
      intSel.addEventListener('change', (e) => {
        callerState.barsPerCall = Number(e.target.value) || 2;
      });
    }
    const voiceChk = document.getElementById('callerVoiceCheck');
    if (voiceChk) {
      voiceChk.addEventListener('change', (e) => {
        callerState.voiceEnabled = e.target.checked;
      });
    }
    const guapeaChk = document.getElementById('callerGuapeaCheck');
    if (guapeaChk) {
      guapeaChk.addEventListener('change', (e) => {
        callerState.insertGuapea = e.target.checked;
      });
    }
    const useCoreBtn = document.getElementById('callerUseCoreBtn');
    if (useCoreBtn) {
      useCoreBtn.addEventListener('click', () => {
        callerState.pool = 'l12';
        renderCaller(container);
      });
    }
    const toggleBtn = document.getElementById('callerToggleBtn');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        if (callerState.active) stopCaller(container);
        else startCaller(container);
      });
    }
    const forceBtn = document.getElementById('callerForceBtn');
    if (forceBtn) {
      forceBtn.addEventListener('click', () => {
        const next = pickCallerFigure();
        if (next) {
          callerState.nextFig = next;
          speakCall(displayName(next));
          renderCaller(container);
        }
      });
    }
  }

  window.SalsaApp.practice = {
    renderQuiz,
    renderCaller,
    handleCallerBeat,
    stopCaller,
    isCallerActive: () => callerState.active
  };
})();
