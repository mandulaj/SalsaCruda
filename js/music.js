// Song player: a personal playlist of YouTube songs, played in an embedded player above the beat dock.
// While a song plays the synth drums step aside and the count (and with it the dancers) can be locked
// to the song by tapping along on the beat.
window.SalsaApp = window.SalsaApp || {};

(function () {
  const { audio, storage } = window.SalsaApp;

  const $ = (id) => document.getElementById(id);
  const el = {
    panel: $('musicPanel'),
    dockBtn: $('dockMusicBtn'),
    closeBtn: $('musicCloseBtn'),
    expandBtn: $('musicExpandBtn'),
    now: $('musicNow'),
    hint: $('musicVideoHint'),
    prev: $('musicPrev'),
    toggle: $('musicToggle'),
    next: $('musicNext'),
    stop: $('musicStop'),
    drums: $('musicDrums'),
    tap: $('musicTap'),
    one: $('musicOne'),
    syncInfo: $('musicSyncInfo'),
    form: $('musicAddForm'),
    input: $('musicInput'),
    search: $('musicSearch'),
    status: $('musicStatus'),
    list: $('musicList')
  };
  if (!el.panel) return;

  const YT_ID = /^[\w-]{11}$/;
  const YT = { ENDED: 0, PLAYING: 1, PAUSED: 2, BUFFERING: 3, CUED: 5 };
  const DEFAULT_SEARCH = 'salsa cubana timba';

  let list = storage.getPlaylist().map((s) => ({ ...s }));
  let panelState = 'hidden'; // 'hidden' | 'mini' | 'open'
  let player = null;
  let playerReady = null;    // promise resolving to the ready player
  let apiPromise = null;
  let currentId = null;
  let ytState = -1;
  let skipChain = 0;         // consecutive songs skipped because they cannot be embedded

  // Song clock: (video time, wall time) pairs caught at the moment the player reports a new time.
  let clockSamples = [];
  let lastVideoTime = -1;
  let needAlign = false;
  let lastAlignCheck = 0;
  let tickId = null;
  let taps = [];

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  const entry = (id) => list.find((s) => s.id === id);
  const current = () => entry(currentId);
  const persist = () => storage.setPlaylist(list);
  const watchUrl = (id) => `https://www.youtube.com/watch?v=${id}`;

  function setStatus(html) {
    el.status.innerHTML = html || '';
  }

  // ---------- Link parsing ----------
  function parseInput(text) {
    const raw = String(text || '').trim();
    if (!raw) return {};
    let url = null;
    try {
      url = new URL(/^https?:\/\//i.test(raw) ? raw : /^[\w.-]*youtu(\.be|be\.com|be-nocookie\.com)\b/i.test(raw) ? `https://${raw}` : '');
    } catch (err) {
      url = null;
    }
    if (!url) return { query: raw };
    const host = url.hostname.replace(/^(www|m|music)\./, '');
    const parts = url.pathname.split('/').filter(Boolean);
    let videoId = '';
    if (host === 'youtu.be') videoId = parts[0] || '';
    else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      if (url.searchParams.get('v')) videoId = url.searchParams.get('v');
      else if (['shorts', 'embed', 'live', 'v'].includes(parts[0])) videoId = parts[1] || '';
    } else return { query: raw };
    const listId = url.searchParams.get('list') || '';
    return {
      videoId: YT_ID.test(videoId) ? videoId : '',
      listId: /^[\w-]{10,64}$/.test(listId) ? listId : ''
    };
  }

  // ---------- YouTube IFrame API ----------
  function loadApi() {
    if (window.YT && window.YT.Player) return Promise.resolve();
    if (apiPromise) return apiPromise;
    apiPromise = new Promise((resolve, reject) => {
      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof prevReady === 'function') prevReady();
        resolve();
      };
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.onerror = () => {
        apiPromise = null;
        tag.remove();
        reject(new Error('YouTube could not be loaded'));
      };
      document.head.appendChild(tag);
    });
    return apiPromise;
  }

  function makePlayer(mountId, events) {
    return new window.YT.Player(mountId, {
      host: 'https://www.youtube-nocookie.com',
      width: '100%',
      height: '100%',
      playerVars: { playsinline: 1, rel: 0, origin: location.origin },
      events
    });
  }

  function ensurePlayer() {
    if (playerReady) return playerReady;
    playerReady = loadApi()
      .then(
        () =>
          new Promise((resolve) => {
            player = makePlayer('musicPlayer', {
              onReady: () => resolve(player),
              onStateChange: onPlayerState,
              onError: onPlayerError,
              onPlaybackRateChange: resetClock
            });
          })
      )
      .catch((err) => {
        playerReady = null;
        throw err;
      });
    return playerReady;
  }

  // ---------- Song clock ----------
  function resetClock() {
    clockSamples = [];
    lastVideoTime = -1;
    needAlign = true;
  }

  function playbackRate() {
    try {
      return (player && player.getPlaybackRate && player.getPlaybackRate()) || 1;
    } catch (err) {
      return 1;
    }
  }

  // The player only refreshes its reported time a few times a second. A new value is accurate at the
  // moment it appears, so the best recent "offset" (largest = caught soonest) gives a smooth clock.
  function sampleClock() {
    let v = -1;
    try {
      v = player.getCurrentTime();
    } catch (err) {
      return;
    }
    if (typeof v !== 'number' || v === lastVideoTime) return;
    lastVideoTime = v;
    const off = v - (performance.now() / 1000) * playbackRate();
    if (clockSamples.length && Math.abs(off - Math.max(...clockSamples)) > 0.35) {
      clockSamples = []; // seek or stall: start over
      needAlign = true;
    }
    clockSamples.push(off);
    if (clockSamples.length > 8) clockSamples.shift();
  }

  function videoNow() {
    if (!clockSamples.length) {
      try {
        return player.getCurrentTime() || 0;
      } catch (err) {
        return 0;
      }
    }
    return Math.max(...clockSamples) + (performance.now() / 1000) * playbackRate();
  }

  const wrap16 = (x) => ((x % 16) + 16) % 16;

  function expectedPosition(song) {
    return wrap16(song.anchor.pos + (videoNow() - song.anchor.t) * (song.bpm / 60) * 2);
  }

  function tick() {
    if (!player || ytState !== YT.PLAYING) return;
    sampleClock();
    const song = current();
    if (!audio.isPlaying) {
      // Something else stopped the count (the Rueda caller ending, for one): the song is still the clock.
      audio.start(false);
      needAlign = true;
      return;
    }
    if (!song || !song.anchor || clockSamples.length < 3) return;
    const now = performance.now();
    if (!needAlign && now - lastAlignCheck < 1000) return;
    lastAlignCheck = now;
    const want = expectedPosition(song);
    let diff = want - audio.getPosition();
    if (diff > 8) diff -= 16;
    if (diff < -8) diff += 16;
    const eighthSec = 30 / (audio.bpm * audio.speed);
    if (needAlign || Math.abs(diff) * eighthSec > 0.07) audio.alignTo(want);
    needAlign = false;
  }

  function startTicking() {
    if (!tickId) tickId = setInterval(tick, 20);
  }

  function stopTicking() {
    if (tickId) clearInterval(tickId);
    tickId = null;
  }

  // ---------- Player events ----------
  function applyMute() {
    audio.setMuted(isActive() && !storage.getPrefs().songDrums);
  }

  function onPlayerState(e) {
    ytState = e.data;
    const song = current();
    if (ytState === YT.PLAYING) {
      skipChain = 0;
      if (song) {
        let changed = false;
        if (song.blocked) {
          delete song.blocked;
          changed = true;
        }
        try {
          const data = player.getVideoData();
          if (data && data.video_id === song.id && data.title && data.title !== song.title) {
            song.title = data.title;
            changed = true;
          }
        } catch (err) { /* title stays as it is */ }
        if (changed) persist();
        if (song.bpm) audio.setBpm(song.bpm);
      }
      try {
        if (Math.abs(playbackRate() - audio.speed) > 0.01) player.setPlaybackRate(audio.speed);
      } catch (err) { /* rate stays */ }
      applyMute();
      resetClock();
      if (!audio.isPlaying) audio.start(false);
      startTicking();
    } else if (ytState === YT.PAUSED || ytState === YT.BUFFERING || ytState === YT.ENDED) {
      stopTicking();
      if (audio.isPlaying) audio.pause();
      if (ytState === YT.ENDED) step(1, true);
    }
    render();
  }

  function onPlayerError(e) {
    const song = current();
    const code = e && e.data;
    const noEmbed = code === 101 || code === 150;
    if (song) {
      song.blocked = true;
      persist();
    }
    const name = song ? esc(song.title || song.id) : 'This video';
    setStatus(
      noEmbed
        ? `${name}: the owner does not allow playing it on other sites. <a href="${song ? watchUrl(song.id) : '#'}" target="_blank" rel="noopener noreferrer">Open on YouTube ↗</a>`
        : `${name} could not be played (removed, private or invalid).`
    );
    stopTicking();
    if (audio.isPlaying) audio.pause();
    render();
    skipChain += 1;
    if (skipChain < list.length && list.some((s) => !s.blocked)) step(1, true);
  }

  // ---------- Playback control ----------
  function isActive() {
    return Boolean(currentId);
  }

  function play(id) {
    const song = entry(id);
    if (!song) return;
    audio.ensureContext(); // inside the click, so the beat clock is allowed to run
    currentId = id;
    ytState = -1;
    if (panelState === 'hidden') setPanel('open');
    render();
    ensurePlayer()
      .then((p) => {
        if (currentId === id) p.loadVideoById(id);
      })
      .catch(() => {
        currentId = null;
        setStatus('YouTube could not be reached. Check your connection and try again.');
        applyMute();
        render();
      });
  }

  function step(dir, auto) {
    if (!list.length) return;
    let idx = list.findIndex((s) => s.id === currentId);
    for (let n = 0; n < list.length; n++) {
      idx = (idx + dir + list.length) % list.length;
      if (!auto || !list[idx].blocked) return play(list[idx].id);
    }
  }

  function toggle() {
    if (!player || !isActive()) return;
    audio.ensureContext();
    try {
      if (ytState === YT.PLAYING || ytState === YT.BUFFERING) player.pauseVideo();
      else player.playVideo();
    } catch (err) { /* player not ready yet */ }
  }

  function unload() {
    stopTicking();
    currentId = null;
    ytState = -1;
    try {
      if (player) player.stopVideo();
    } catch (err) { /* nothing to stop */ }
    if (audio.isPlaying) audio.pause();
    applyMute();
    audio.setBpm(storage.getPrefs().bpm);
    if (panelState === 'mini') setPanel('hidden');
    render();
  }

  // ---------- Sync by tapping ----------
  function saveAnchor() {
    const song = current();
    if (!song || ytState !== YT.PLAYING) return;
    song.bpm = audio.bpm;
    song.anchor = { t: videoNow(), pos: audio.getPosition() };
    needAlign = false;
    lastAlignCheck = performance.now();
    persist();
  }

  function tap() {
    audio.ensureContext();
    const now = performance.now();
    if (taps.length && now - taps[taps.length - 1] > 1600) taps = [];
    taps.push(now);
    if (taps.length > 16) taps.shift();

    if (taps.length >= 4) {
      // Least-squares slope of tap time over tap number = one beat, steadier than averaging gaps.
      const n = taps.length;
      const mx = (n - 1) / 2;
      const my = taps.reduce((a, b) => a + b, 0) / n;
      let num = 0;
      let den = 0;
      taps.forEach((t, i) => {
        num += (i - mx) * (t - my);
        den += (i - mx) * (i - mx);
      });
      const bpm = 60000 / (num / den) / audio.speed;
      if (bpm >= 70 && bpm <= 250) {
        audio.setBpm(Math.round(bpm * 10) / 10);
        if (!isActive()) storage.setPrefs({ bpm: Math.round(bpm) });
      }
    }
    // Every tap is a beat: pull the nearest beat of the count onto it.
    if (audio.isPlaying) audio.alignTo(Math.round(audio.getPosition() / 2) * 2);
    saveAnchor();
    renderSync();
  }

  function markOne() {
    audio.ensureContext();
    taps = [];
    if (audio.isPlaying) audio.alignTo(0);
    saveAnchor();
    renderSync();
  }

  // ---------- Adding songs ----------
  function fetchTitle(song) {
    return fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(watchUrl(song.id))}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && data.title && entry(song.id)) {
          entry(song.id).title = String(data.title).slice(0, 200);
          persist();
          render();
        }
      })
      .catch(() => { /* offline: the title arrives when the song is first played */ });
  }

  function addVideos(ids) {
    const fresh = ids.filter((id) => YT_ID.test(id) && !entry(id));
    fresh.forEach((id) => list.push({ id, title: '' }));
    if (fresh.length) {
      persist();
      render();
      // One request at a time: playlists can be long.
      fresh.reduce((chain, id) => chain.then(() => entry(id) && fetchTitle(entry(id))), Promise.resolve());
    }
    return fresh.length;
  }

  // Reads the video ids of a YouTube playlist with a throw-away player, so the song that is playing is left alone.
  function importPlaylist(listId) {
    setStatus('Reading playlist…');
    loadApi()
      .then(
        () =>
          new Promise((resolve, reject) => {
            const mount = document.createElement('div');
            mount.id = `musicImport${Date.now()}`;
            const box = document.createElement('div');
            box.className = 'music-import-box';
            box.appendChild(mount);
            document.body.appendChild(box);
            let done = false;
            let temp = null;
            const finish = (ids, err) => {
              if (done) return;
              done = true;
              clearTimeout(timer);
              try {
                temp.destroy();
              } catch (e2) { /* already gone */ }
              box.remove();
              if (err) reject(err);
              else resolve(ids);
            };
            const timer = setTimeout(() => finish(null, new Error('timeout')), 12000);
            const read = () => {
              let ids = [];
              try {
                ids = temp.getPlaylist() || [];
              } catch (e2) { /* not ready */ }
              if (ids.length) finish(ids);
            };
            temp = makePlayer(mount.id, {
              onReady: () => temp.cuePlaylist({ listType: 'playlist', list: listId }),
              onStateChange: read,
              onError: () => finish(null, new Error('unavailable'))
            });
          })
      )
      .then((ids) => {
        const added = addVideos(ids);
        setStatus(`Playlist read: ${ids.length} song${ids.length === 1 ? '' : 's'}, ${added} new.`);
      })
      .catch(() => setStatus('Could not read that playlist. It must be public or unlisted, and "Mix" lists cannot be imported.'));
  }

  function onAdd(e) {
    e.preventDefault();
    const parsed = parseInput(el.input.value);
    if (parsed.videoId) {
      const added = addVideos([parsed.videoId]);
      el.input.value = '';
      setStatus(
        (added ? 'Song added.' : 'Already in your list.') +
          (parsed.listId ? ` This link belongs to a playlist. <button type="button" class="link-btn" data-import-list="${esc(parsed.listId)}">Add the whole playlist</button>` : '')
      );
    } else if (parsed.listId) {
      el.input.value = '';
      importPlaylist(parsed.listId);
    } else if (parsed.query) {
      setStatus('That is not a YouTube link. Use Search to find the song on YouTube, then paste its link here.');
    }
  }

  function onSearch() {
    const parsed = parseInput(el.input.value);
    const q = parsed.query || DEFAULT_SEARCH;
    window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`, '_blank', 'noopener');
  }

  // ---------- Rendering ----------
  function setPanel(state) {
    panelState = state;
    el.panel.dataset.state = state;
    el.dockBtn.setAttribute('aria-expanded', String(state === 'open'));
  }

  function togglePanel() {
    if (panelState === 'open') setPanel(isActive() ? 'mini' : 'hidden');
    else setPanel('open');
  }

  function renderSync() {
    const song = current();
    const need = Math.max(0, 4 - taps.length);
    let text;
    if (taps.length && need) text = `Keep tapping: ${need} more`;
    else if (taps.length) text = `${Math.round(audio.bpm)} BPM, keep tapping to tighten`;
    else if (song && song.anchor) text = `Synced at ${Math.round(song.bpm)} BPM. Drifting? Tap a few beats again.`;
    else if (song) text = 'Not synced yet: tap along on every beat, then press "1" on a count of one.';
    else text = 'Tap along on every beat to set the tempo.';
    el.syncInfo.textContent = text;
  }

  function render() {
    const song = current();
    const playing = ytState === YT.PLAYING || ytState === YT.BUFFERING;
    el.now.textContent = song ? song.title || 'Loading…' : 'No song loaded';
    el.hint.classList.toggle('hidden', Boolean(song));
    el.toggle.textContent = playing ? '⏸' : '▶';
    el.toggle.disabled = !song;
    el.stop.disabled = !song;
    el.prev.disabled = el.next.disabled = list.length < 2;
    el.drums.checked = Boolean(storage.getPrefs().songDrums);
    el.dockBtn.classList.toggle('active', Boolean(song));
    el.panel.classList.toggle('has-song', Boolean(song));

    el.list.innerHTML = list.length
      ? list
          .map((s) => {
            const meta = s.blocked ? 'cannot be embedded' : s.bpm ? `${Math.round(s.bpm)} BPM${s.anchor ? ' · synced' : ''}` : '';
            return `<li class="music-item${s.id === currentId ? ' active' : ''}${s.blocked ? ' blocked' : ''}">
              <button type="button" class="music-item-play" data-play="${s.id}">
                <span class="music-item-title">${esc(s.title || `YouTube video ${s.id}`)}</span>
                ${meta ? `<span class="music-item-meta">${esc(meta)}</span>` : ''}
              </button>
              <a class="music-item-btn" href="${watchUrl(s.id)}" target="_blank" rel="noopener noreferrer" title="Open on YouTube" aria-label="Open on YouTube">↗</a>
              <button type="button" class="music-item-btn" data-remove="${s.id}" title="Remove from list" aria-label="Remove from list">✕</button>
            </li>`;
          })
          .join('')
      : '<li class="music-empty">No songs yet. Paste a YouTube link above, or press Search to look for one.</li>';
    renderSync();
  }

  // ---------- Wiring ----------
  el.dockBtn.addEventListener('click', togglePanel);
  el.closeBtn.addEventListener('click', togglePanel);
  el.expandBtn.addEventListener('click', () => setPanel('open'));
  el.prev.addEventListener('click', () => step(-1));
  el.next.addEventListener('click', () => step(1));
  el.toggle.addEventListener('click', toggle);
  el.stop.addEventListener('click', unload);
  el.tap.addEventListener('click', tap);
  el.one.addEventListener('click', markOne);
  el.form.addEventListener('submit', onAdd);
  el.search.addEventListener('click', onSearch);
  el.drums.addEventListener('change', () => {
    storage.setPrefs({ songDrums: el.drums.checked });
    applyMute();
  });
  el.status.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-import-list]');
    if (btn) importPlaylist(btn.getAttribute('data-import-list'));
  });
  el.list.addEventListener('click', (e) => {
    const rm = e.target.closest('[data-remove]');
    if (rm) {
      const id = rm.getAttribute('data-remove');
      if (id === currentId) unload();
      list = list.filter((s) => s.id !== id);
      persist();
      render();
      return;
    }
    const pl = e.target.closest('[data-play]');
    if (pl) {
      skipChain = 0;
      setStatus('');
      play(pl.getAttribute('data-play'));
    }
  });

  audio.subscribe((ev) => {
    if (ev.type !== 'state' || !player || !isActive()) return;
    // Slow motion slows the song too.
    try {
      if (Math.abs(playbackRate() - audio.speed) > 0.01) player.setPlaybackRate(audio.speed);
    } catch (err) { /* rate stays */ }
    // Tempo changed by hand (slider, arrow keys): that fine-tunes this song from here on.
    const song = current();
    if (song && song.anchor && ytState === YT.PLAYING && Math.abs(audio.bpm - song.bpm) > 0.01) {
      saveAnchor();
      render();
    }
  });

  setPanel('hidden');
  render();

  window.SalsaApp.music = {
    isActive,
    toggle,
    tap,
    togglePanel,
    minimise() {
      if (panelState === 'open') togglePanel();
    },
    // The count was moved by hand (beat dots, arrow keys): keep that as the song's new alignment.
    reanchor: saveAnchor,
    // After a backup import the stored playlist is the truth again.
    refresh() {
      list = storage.getPlaylist().map((s) => ({ ...s }));
      if (currentId && !entry(currentId)) unload();
      render();
    },
    _parseInput: parseInput
  };
})();
