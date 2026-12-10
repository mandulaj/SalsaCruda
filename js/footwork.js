// Stage 2: Interactive 3D & Top-Down Animated Dancer Visualizer (Canvas + 3D projection)
//
// Motion model
// ------------
// * Every pattern is a list of keyframes on the step beats (1-2-3, 5-6-7) of each 8-count bar.
// * The playhead is continuous (fractional beats) and locked to the audio clock, so the dancers
//   glide through the keyframes on a spline instead of snapping from beat to beat.
// * Feet are planted in the world and swing to the next plant, legs/arms are solved with 2-bone IK,
//   hips shift over the supporting foot, and hand holds cross-fade between arm modes.
//
// Coordinate convention (top-down, y grows toward the viewer)
// -----------------------------------------------------------
// * Local couple frame: the centre of the Rueda circle is toward -y, and +x is the
//   counter-clockwise direction of travel around the circle (the way leaders move on "Dame").
// * Angles are in degrees, 0 = facing +x, positive = clockwise (a right turn), negative = a left turn.
// * Closed position: leader on the -x side facing +x (centre on his left), follower on his right.
// * Open / Guapea position: leader on the +x side facing -x, follower on the -x side.
window.SalsaApp = window.SalsaApp || {};

(function () {
  const ARM_LABELS = {
    'closed': 'Closed embrace — L right hand on F back, L-left ↔ F-right',
    'open': 'Open Guapea — L-left ↔ F-right at waist height',
    'two-hands': 'Two-hand hold — both hands connected',
    'crossed': 'Crossed hold — right-to-right on top, left-to-left below',
    'raise-left': '↑ Overhead turn — L-left & F-right arch above her head',
    'two-up': '↑ Both joined hands lift over the follower’s head',
    'sombrero': 'Sombrero — arms drape behind her neck and his neck',
    'hammer-up': '↑ Hammerlock entry — L-left lifts, L-right stays low',
    'hammerlock': 'Hammerlock — F left arm folded behind her back',
    'free': 'Hands released',
    'center-up': '↑ Al Medio — everyone reaches up toward the centre'
  };

  const GOLD = '#f4b942';
  const DEG = Math.PI / 180;

  // ==================== MATH HELPERS ====================
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const smooth = (v) => { const s = clamp01(v); return s * s * (3 - 2 * s); };
  const mod = (a, n) => ((a % n) + n) % n;
  const wrap180 = (d) => mod(d + 180, 360) - 180;

  // Unwrap `a` so it is continuous with `prev`; `turn` forces the direction of rotation.
  function unwrapAngle(a, prev, turn) {
    let d = wrap180(a - prev);
    if (turn === 'cw' && d <= 0) d += 360;
    if (turn === 'ccw' && d >= 0) d -= 360;
    return prev + d;
  }

  const v3 = (x, y, z) => ({ x, y, z });
  const vAdd = (a, b) => v3(a.x + b.x, a.y + b.y, a.z + b.z);
  const vSub = (a, b) => v3(a.x - b.x, a.y - b.y, a.z - b.z);
  const vMul = (a, s) => v3(a.x * s, a.y * s, a.z * s);
  const vDot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
  const vLen = (a) => Math.sqrt(vDot(a, a));
  const vLerp = (a, b, t) => v3(lerp(a.x, b.x, t), lerp(a.y, b.y, t), lerp(a.z, b.z, t));

  // Two-bone IK: joint position between `a` and `b` for bone lengths l1/l2, bending toward `pole`.
  function solveJoint(a, b, l1, l2, pole) {
    const d = vSub(b, a);
    const dist = Math.max(0.001, vLen(d));
    const dir = vMul(d, 1 / dist);
    if (dist >= l1 + l2 - 0.2) return vAdd(a, vMul(dir, dist * (l1 / (l1 + l2))));
    const along = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist);
    const h = Math.sqrt(Math.max(0, l1 * l1 - along * along));
    let perp = vSub(pole, vMul(dir, vDot(pole, dir)));
    const pl = vLen(perp);
    perp = pl < 0.001 ? v3(0, 0, -1) : vMul(perp, 1 / pl);
    return vAdd(vAdd(a, vMul(dir, along)), vMul(perp, h));
  }

  // Point in a dancer's own frame: dx = forward, dy = to the dancer's right, dz = up.
  function pt(pose, dx, dy, dz) {
    const r = pose.a * DEG;
    const c = Math.cos(r);
    const s = Math.sin(r);
    return v3(pose.x + dx * c - dy * s, pose.y + dx * s + dy * c, dz);
  }

  // ==================== PATTERN AUTHORING ====================
  // Couple keyframe: `phi` = direction from leader to follower, `d` = distance between them.
  // la / fa = facing of leader / follower (default: facing each other).
  // ls / fs = forced turn direction ('cw' | 'ccw') while arriving at this key.
  function K(phi, d, o = {}) {
    const r = phi * DEG;
    const ux = Math.cos(r);
    const uy = Math.sin(r);
    const b = o.bias === undefined ? 0.5 : o.bias;
    const cx = o.cx || 0;
    const cy = o.cy || 0;
    return {
      l: { x: cx - ux * d * b, y: cy - uy * d * b, a: o.la === undefined ? phi : o.la, turn: o.ls },
      f: { x: cx + ux * d * (1 - b), y: cy + uy * d * (1 - b), a: o.fa === undefined ? phi + 180 : o.fa, turn: o.fs },
      arm: o.arm
    };
  }
  const P = (x, y, a, turn) => ({ x, y, a, turn });
  // Keyframe distances are authored on a roomy grid; this brings partners within real arm's reach.
  const POS_SCALE = 0.7;
  const withArm = (keys, arms) => keys.map((k, i) => ({ ...k, arm: arms[i] }));

  // Follower crosses in front of the leader (on the centre side) and turns left to face him.
  const DQN_123 = () => [
    K(-8, 48, { bias: 0.42, arm: 'closed' }),
    K(-32, 48, { bias: 0.42, arm: 'closed' }),
    K(-75, 50, { bias: 0.42, la: -95, arm: 'closed' })
  ];
  const DQN_567 = () => [
    K(-102, 56, { bias: 0.42, fa: 143, arm: 'closed' }),
    K(-150, 66, { fa: 65, arm: 'open' }),
    K(-180, 84, { arm: 'open' })
  ];
  // Follower turns left under the raised arm while the leader passes on the centre side turning right.
  const ENCHUFLA_123 = () => [
    K(172, 64, { la: 200, fa: -25, arm: 'raise-left' }),
    K(115, 40, { la: 262, fa: -95, ls: 'cw', fs: 'ccw', arm: 'raise-left' }),
    K(20, 72, { ls: 'cw', fs: 'ccw', arm: 'open' })
  ];
  const GUAPEA_BAR = () => [
    K(180, 94, { la: 198, fa: -18, cy: 4, arm: 'open' }),
    K(180, 90, { la: 188, fa: -8, cy: 2, arm: 'open' }),
    K(180, 86, { arm: 'open' }),
    K(180, 62, { arm: 'two-hands' }),
    K(180, 74, { arm: 'open' }),
    K(180, 84, { arm: 'open' })
  ];
  // Follower walks out in front of the leader with a full right turn, then is collected into DQN.
  const VACILA_BAR = () => [
    K(178, 90, { la: 192, fa: -12, arm: 'open' }),
    K(200, 66, { la: 205, fa: 35, arm: 'open' }),
    K(240, 54, { la: 240, fa: 215, fs: 'cw', arm: 'free' }),
    K(268, 46, { la: 262, fa: 88, fs: 'cw', arm: 'closed' }),
    K(215, 62, { fa: 40, arm: 'open' }),
    K(180, 84, { arm: 'open' })
  ];
  // Incoming leader collects the follower into closed position, then Dile Que No.
  const DAME_BAR = () => [
    { l: P(-137, 0, 200), f: P(-46, 4, -18), arm: 'free' },
    { l: P(-105, -8, 285), f: P(-44, 0, -80), arm: 'free' },
    K(-12, 46, { cx: -56, arm: 'closed' }),
    K(-100, 56, { cx: -40, fa: 145, arm: 'closed' }),
    K(-150, 66, { cx: -14, fa: 65, arm: 'open' }),
    K(-180, 84, { arm: 'open' })
  ];

  const PATTERN_DEFS = {
    'paso-basico': {
      label: 'Cuban Basic (Closed Embrace)',
      bars: [[
        K(0, 53, { la: -10, fa: 190 }), K(0, 49), K(0, 46),
        K(0, 52, { la: 8, fa: 172 }), K(0, 49), K(0, 46)
      ]],
      arm: 'closed'
    },
    'guapea': { label: 'Guapea (Open Rueda Basic)', bars: [GUAPEA_BAR()] },
    'dile-que-no': { label: 'Dile Que No (Closed → Open)', bars: [[...DQN_123(), ...DQN_567()]] },
    'dile-que-si': {
      label: 'Dile Que Sí (Open → Closed, Rotating Right)',
      bars: [[
        K(180, 94, { la: 195, fa: -15, arm: 'open' }), K(182, 88, { arm: 'open' }), K(192, 52),
        K(245, 48), K(305, 47), K(360, 46)
      ]],
      arm: 'closed'
    },
    'enchufla': { label: 'Enchufla (Left Turn & Swap) + Dile Que No', bars: [[...ENCHUFLA_123(), ...DQN_567()]] },
    'enchufla-doble': {
      label: 'Enchufla Doble (Turn, Send Back, Turn Again)',
      bars: [
        [
          ...ENCHUFLA_123(),
          K(22, 54, { arm: 'two-hands' }),
          K(110, 44, { la: 275, fa: -85, fs: 'cw', arm: 'open' }),
          K(176, 82, { arm: 'open' })
        ],
        [...ENCHUFLA_123(), ...DQN_567()]
      ]
    },
    'dame': { label: 'Dame (Leader Moves to Next Follower)', bars: [DAME_BAR()] },
    'pelota': { label: 'Guapea with Clap, then Dame', bars: [GUAPEA_BAR(), DAME_BAR()] },
    'festival-de-pelotas': { label: 'Chained Partner Switches', bars: [DAME_BAR(), DAME_BAR()] },
    'la-cruz': { label: 'La Cruz (Cross the Circle)', bars: [DAME_BAR(), GUAPEA_BAR()] },
    'vacilala': { label: 'Vacílala (Free Right Turn)', bars: [VACILA_BAR()] },
    'vacila-con-ella': {
      label: 'Vacila con Ella (Both Turn Right)',
      bars: [VACILA_BAR().map((k, i) => {
        if (i === 2) return { ...k, l: { ...k.l, a: 300, turn: 'cw' } };
        if (i === 3) return { ...k, l: { ...k.l, a: 262, turn: 'cw' } };
        return k;
      })]
    },
    'exhibela': {
      label: 'Exhíbela (Right Turn Under the Arm)',
      bars: [withArm(VACILA_BAR(), ['open', 'raise-left', 'raise-left', 'closed', 'open', 'open'])]
    },
    'sombrero': {
      label: 'Sombrero (Crossed-Hand Turn & Hat)',
      bars: [[
        K(178, 90, { la: 190, fa: -10, arm: 'crossed' }),
        K(200, 64, { la: 205, fa: 50, fs: 'cw', arm: 'two-up' }),
        K(250, 50, { la: 245, fa: 190, fs: 'cw', arm: 'two-up' }),
        K(345, 36, { la: 275, fa: 272, fs: 'cw', arm: 'sombrero' }),
        K(262, 52, { la: 255, fa: 160, arm: 'sombrero' }),
        K(180, 84, { fs: 'ccw', arm: 'open' })
      ]]
    },
    'setenta': {
      label: 'Setenta (Hammerlock, Unwind, Enchufla)',
      bars: [
        [
          K(178, 88, { la: 190, fa: -10, arm: 'two-hands' }),
          K(195, 62, { la: 200, fa: 60, fs: 'cw', arm: 'hammer-up' }),
          K(205, 44, { la: 205, fa: 285, fs: 'cw', arm: 'hammerlock' }),
          K(195, 50, { la: 200, fa: 200, fs: 'ccw', arm: 'hammer-up' }),
          K(184, 66, { la: 186, fa: 80, fs: 'ccw', arm: 'two-hands' }),
          K(180, 84, { arm: 'two-hands' })
        ],
        [...ENCHUFLA_123(), ...DQN_567()]
      ]
    },
    'coca-cola': {
      label: 'Coca-Cola (Dile Que No + Left Turn)',
      bars: [[
        ...DQN_123(),
        K(-102, 56, { bias: 0.42, fa: 143, arm: 'raise-left' }),
        K(-150, 64, { fa: -70, fs: 'ccw', arm: 'raise-left' }),
        K(-180, 84, { fs: 'ccw', arm: 'open' })
      ]]
    },
    'cero': {
      label: 'Cero (Full Rotation to the Right, Closed)',
      bars: [[K(40, 46), K(100, 46), K(160, 46), K(230, 46), K(300, 46), K(360, 46)]],
      arm: 'closed'
    },
    'cero-al-reves': {
      label: 'Cero al Revés (Full Rotation to the Left)',
      bars: [[K(-40, 46), K(-100, 46), K(-160, 46), K(-230, 46), K(-300, 46), K(-360, 46)]],
      arm: 'closed'
    },
    'arriba': {
      label: 'Arriba (Walk Counter-Clockwise Around the Circle)',
      bars: [[K(0, 46, { cy: -1 }), K(0, 46, { cy: 1 }), K(0, 46, { cy: -1 }), K(0, 46, { cy: 1 }), K(0, 46, { cy: -1 }), K(0, 46, { cy: 1 })]],
      arm: 'closed',
      drift: 20
    },
    'al-medio': {
      label: 'Al Medio (Step to the Centre & Reach Up)',
      bars: [[
        K(180, 94, { la: 198, fa: -18, cy: 5, arm: 'open' }),
        K(180, 90, { la: 195, fa: -15, cy: 2, arm: 'open' }),
        K(180, 86, { la: 232, fa: -52, arm: 'open' }),
        K(180, 70, { la: 268, fa: -88, cy: -34, arm: 'center-up' }),
        K(180, 64, { la: 270, fa: -90, cy: -54, arm: 'center-up' }),
        K(180, 82, { la: 212, fa: -32, cy: -14, arm: 'open' })
      ]]
    }
  };

  // Figures that should use a specific pattern rather than their first prerequisite.
  const PATTERN_ALIAS = {
    'prima': 'dame',
    'puente': 'pelota',
    'trenza': 'pelota'
  };

  const BEAT_T = [0, 1, 2, 4, 5, 6]; // beats 1,2,3,5,6,7 inside an 8-count bar
  const L_FEET = ['L', 'R', 'L', 'R', 'L', 'R'];
  const F_FEET = ['R', 'L', 'R', 'L', 'R', 'L'];

  function compilePattern(id, def) {
    const keys = [];
    def.bars.forEach((bar, b) => {
      bar.forEach((k, i) => {
        keys.push({
          t: b * 8 + BEAT_T[i],
          arm: k.arm || def.arm || 'open',
          l: { x: k.l.x * POS_SCALE, y: k.l.y * POS_SCALE, a: k.l.a, turn: k.l.turn || '', foot: L_FEET[i] },
          f: { x: k.f.x * POS_SCALE, y: k.f.y * POS_SCALE, a: k.f.a, turn: k.f.turn || '', foot: F_FEET[i] }
        });
      });
    });
    const n = keys.length;
    const T = def.bars.length * 8;
    const first = keys[0];
    const last = keys[n - 1];
    const jump = (w) => Math.hypot(last[w].x - first[w].x, last[w].y - first[w].y);
    const pat = {
      id, label: def.label, keys, n, T,
      numBars: def.bars.length,
      drift: (def.drift || 0) * POS_SCALE,
      // A pattern that does not end where it starts fades back to its start pose instead of sliding.
      resetF: jump('f') > 34,
      resetL: jump('l') > 34,
      loopDelta: { l: 0, f: 0 },
      plants: { l: [], f: [] }
    };
    ['l', 'f'].forEach((w) => {
      for (let i = 1; i < n; i++) keys[i][w].a = unwrapAngle(keys[i][w].a, keys[i - 1][w].a, keys[i][w].turn);
      pat.loopDelta[w] = unwrapAngle(first[w].a, last[w].a, first[w].turn) - first[w].a;
    });
    pat.reset = pat.resetF;
    ['l', 'f'].forEach((w) => { pat.plants[w] = buildPlants(pat, w); });
    return pat;
  }

  // Key value with loop wrap-around (idx may be < 0 or >= n).
  function keyVal(pat, w, idx, cyclic) {
    if (!cyclic) {
      const k = pat.keys[Math.max(0, Math.min(pat.n - 1, idx))];
      return { t: k.t, x: k[w].x, y: k[w].y, a: k[w].a };
    }
    const loops = Math.floor(idx / pat.n);
    const k = pat.keys[mod(idx, pat.n)];
    return { t: k.t + loops * pat.T, x: k[w].x, y: k[w].y, a: k[w].a + loops * pat.loopDelta[w] };
  }

  // Monotone cubic tangent: smooth through keys, never overshoots (so rock steps settle cleanly).
  function tangent(d0, d1) {
    if (d0 * d1 <= 0) return 0;
    return (2 * d0 * d1) / (d0 + d1);
  }

  function hermite(p0, p1, p2, p3, s, get) {
    const dt = p2.t - p1.t;
    const dPrev = (get(p1) - get(p0)) / Math.max(0.001, p1.t - p0.t);
    const dCur = (get(p2) - get(p1)) / dt;
    const dNext = (get(p3) - get(p2)) / Math.max(0.001, p3.t - p2.t);
    const m1 = tangent(dPrev, dCur) * dt;
    const m2 = tangent(dCur, dNext) * dt;
    const s2 = s * s;
    const s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * get(p1) + (s3 - 2 * s2 + s) * m1 + (-2 * s3 + 3 * s2) * get(p2) + (s3 - s2) * m2;
  }

  function segIndex(pat, t) {
    let i = pat.n - 1;
    for (let k = 0; k < pat.n; k++) {
      if (pat.keys[k].t <= t) i = k;
      else break;
    }
    return i;
  }

  const RESET_SWAP = 0.45; // beats before the loop point at which a "reset" pattern snaps to its start

  // Local pose of one dancer at pattern time t (0 <= t < T).
  function sampleWho(pat, w, t, hold) {
    if (hold && hold.active(t)) {
      const k = pat.keys[hold.keyIdx][w];
      return { x: k.x, y: k.y, a: k.a, spin: '' };
    }
    const reset = w === 'l' ? pat.resetL && !(hold && hold.wraps) : pat.resetF;
    const i = segIndex(pat, t);
    if (reset && i === pat.n - 1) {
      const k = t > pat.T - RESET_SWAP ? pat.keys[0][w] : pat.keys[pat.n - 1][w];
      return { x: k.x, y: k.y, a: k.a, spin: '' };
    }
    const cyc = !reset;
    const p0 = keyVal(pat, w, i - 1, cyc);
    const p1 = keyVal(pat, w, i, cyc);
    const p2 = keyVal(pat, w, i + 1, cyc);
    const p3 = keyVal(pat, w, i + 2, cyc);
    if (p2.t <= p1.t) return { x: p1.x, y: p1.y, a: p1.a, spin: '' };
    const s = (t - p1.t) / (p2.t - p1.t);
    const nextKey = pat.keys[mod(i + 1, pat.n)][w];
    return {
      x: hermite(p0, p1, p2, p3, s, (p) => p.x),
      y: hermite(p0, p1, p2, p3, s, (p) => p.y),
      a: hermite(p0, p1, p2, p3, s, (p) => p.a),
      spin: s > 0.03 && s < 0.97 ? nextKey.turn : ''
    };
  }

  // Arm mode cross-fade at time t.
  function sampleArm(pat, t) {
    const i = segIndex(pat, t);
    const a = pat.keys[i].arm;
    if (pat.reset && i === pat.n - 1) {
      const m = t > pat.T - RESET_SWAP ? pat.keys[0].arm : a;
      return { a: m, b: m, w: 0 };
    }
    const next = pat.keys[mod(i + 1, pat.n)];
    const t1 = i === pat.n - 1 ? pat.T + pat.keys[0].t : next.t;
    const dt = t1 - pat.keys[i].t;
    const s = (t - pat.keys[i].t) / dt;
    return { a, b: next.arm, w: dt > 1.5 ? smooth((s - 0.35) / 0.65) : smooth(s) };
  }

  // ---- Footwork: where each foot is planted on each step ----
  function buildPlants(pat, w) {
    const cyc = !(w === 'l' ? pat.resetL : pat.resetF);
    const out = [];
    const loops = cyc ? [-1, 0, 1] : [0];
    loops.forEach((lp) => {
      for (let i = 0; i < pat.n; i++) {
        const idx = lp * pat.n + i;
        const k = keyVal(pat, w, idx, cyc);
        const prev = keyVal(pat, w, idx - 1, cyc);
        const kx = k.x + pat.drift * k.t;
        const ky = k.y;
        let mx = (kx - (prev.x + pat.drift * prev.t)) * 0.45;
        let my = (ky - prev.y) * 0.45;
        const ml = Math.hypot(mx, my);
        if (ml > 9) { mx *= 9 / ml; my *= 9 / ml; }
        if (!cyc && i === 0) { mx = 0; my = 0; }
        const foot = pat.keys[i][w].foot;
        const side = foot === 'L' ? -7 : 7;
        const r = k.a * DEG;
        out.push({ t: k.t, foot, x: kx + mx - Math.sin(r) * side, y: ky + my + Math.cos(r) * side });
      }
    });
    return out;
  }

  // Feet (relative to the body frame), weight transfer and step glow at time t.
  function gait(pat, w, t, body) {
    const ev = pat.plants[w];
    const bx = body.x + pat.drift * t;
    const by = body.y;
    const r = body.a * DEG;
    const c = Math.cos(r);
    const s = Math.sin(r);
    const res = { hipShift: 0, bob: 0 };
    let lastEv = null;
    for (let i = 0; i < ev.length; i++) if (ev[i].t <= t) lastEv = ev[i];

    ['L', 'R'].forEach((foot) => {
      let p0 = null;
      let p1 = null;
      for (let i = 0; i < ev.length; i++) {
        if (ev[i].foot !== foot) continue;
        if (ev[i].t <= t) p0 = ev[i];
        else { p1 = ev[i]; break; }
      }
      const side = foot === 'L' ? -7 : 7;
      let wx;
      let wy;
      let lift = 0;
      if (p0 && p1) {
        const ts = Math.max(p0.t + 0.12, p1.t - 0.85);
        const u = clamp01((t - ts) / (p1.t - ts));
        const e = smooth(u);
        wx = lerp(p0.x, p1.x, e);
        wy = lerp(p0.y, p1.y, e);
        lift = Math.sin(Math.PI * u) * 5.5;
      } else if (p0 || p1) {
        wx = (p0 || p1).x;
        wy = (p0 || p1).y;
      } else {
        wx = bx - s * side;
        wy = by + c * side;
      }
      // World -> body frame, then keep the foot within reach of the hip.
      const ox = wx - bx;
      const oy = wy - by;
      let rx = ox * c + oy * s;
      let ry = -ox * s + oy * c;
      const hy = side * 0.85;
      const reach = Math.hypot(rx, ry - hy);
      if (reach > 14) { rx *= 14 / reach; ry = hy + (ry - hy) * (14 / reach); }
      const glow = p0 ? clamp01(1 - (t - p0.t) / 0.7) : 0;
      res[foot] = { x: rx, y: ry, z: lift, glow };
      res.bob += lift * 0.12;
    });

    if (lastEv) {
      const sw = smooth((t - lastEv.t) / 0.4);
      const wL = lastEv.foot === 'L' ? sw : 1 - sw;
      res.hipShift = (1 - 2 * wL) * 3;
    }
    return res;
  }

  const compiled = {};
  function getPattern(id) {
    if (!compiled[id] && PATTERN_DEFS[id]) compiled[id] = compilePattern(id, PATTERN_DEFS[id]);
    return compiled[id] || null;
  }

  function resolvePattern(fig) {
    const exact = getPattern(PATTERN_ALIAS[fig.id] || fig.id);
    if (exact) return { ...exact, isExact: !PATTERN_ALIAS[fig.id], note: PATTERN_ALIAS[fig.id] ? `Simplified motion: ${exact.label} — arm work not shown.` : '' };
    const builds = fig.buildsOn || [];
    for (const pid of builds) {
      const p = getPattern(pid);
      if (p) return { ...p, isExact: false, note: `Base motion only: ${p.label} — this figure’s own arm work is not animated yet.` };
    }
    const catMap = {
      'basic': 'paso-basico',
      'partner-change': 'dame',
      'enchufla': 'enchufla',
      'turns': 'vacilala',
      'arm-lock': 'sombrero',
      'group-call': 'al-medio'
    };
    const p = getPattern(catMap[fig.category] || 'guapea');
    return { ...p, isExact: false, note: `Base motion only: ${p.label} — this figure’s own arm work is not animated yet.` };
  }

  // ---- Partner changes: when leaders travel, and how far ----
  // from = time of the key whose pose the leader holds until he leaves (t0); t1 = arrival.
  function travelConfig(fig, pat) {
    const T = pat.T;
    const one = (shift, extra = {}) => [{ from: T - 2, t0: 0, t1: 2, shift, ...extra }];
    const id = fig ? fig.id : '';
    if (id === 'tarro') return { windows: [], fake: true };
    if (pat.id === 'la-cruz') return { windows: one(2, { t1: 2.6, cross: true }) };
    if (pat.id === 'festival-de-pelotas') {
      return { windows: [{ from: T - 2, t0: 0, t1: 2, shift: 1 }, { from: 6, t0: 8, t1: 10, shift: 1 }] };
    }
    if (pat.id === 'pelota') return { windows: [{ from: 6, t0: 8, t1: 10, shift: 1 }] };
    if (id === 'enchufla-y-dame' && pat.id === 'enchufla') return { windows: [{ from: 2, t0: 2, t1: 4, shift: 1 }] };
    if (pat.id === 'dame') return { windows: one(id === 'dame-dos' ? 2 : 1) };
    return { windows: [] };
  }

  // Leader "hold" helper: stay on the key pose between `from` and `t0` (may wrap past the loop point).
  function makeHold(pat, cfg) {
    const spans = cfg.windows.map((wn) => {
      let keyIdx = 0;
      pat.keys.forEach((k, i) => { if (Math.abs(k.t - wn.from) < 0.01) keyIdx = i; });
      return { from: wn.from, t0: wn.t0, keyIdx, wraps: wn.from > wn.t0 };
    });
    if (!spans.length) return null;
    const hold = {
      keyIdx: 0,
      wraps: spans.some((sp) => sp.wraps),
      active(t) {
        for (const sp of spans) {
          const inside = sp.wraps ? t >= sp.from : t >= sp.from && t < sp.t0;
          if (inside) { hold.keyIdx = sp.keyIdx; return true; }
        }
        return false;
      }
    };
    return hold;
  }

  // ==================== SCENE (who is where at playhead tau) ====================
  const RUEDA_N = 4;
  const RUEDA_R = 118;
  const RUEDA_SCALE = 1;
  const FLAT_SPACING = 150; // single-couple view: distance to the neighbouring couple along the circle

  const SOLO_COLORS = {
    l: { main: '#f05a3b', dark: '#8f2f1f', light: '#ff9a84', skin: '#f2c9a5' },
    f: { main: '#45c4c4', dark: '#1f6e72', light: '#8ee9e6', skin: '#f2c9a5' }
  };
  // Rueda: one hue per couple. Leaders are saturated, followers are the pale tint of the same hue,
  // so after a partner change the mismatch shows exactly who moved where.
  const RUEDA_COLORS = [
    { l: { main: '#ff5a45', dark: '#96281b', light: '#ff9c8f', skin: '#f2c9a5' }, f: { main: '#ffb3a8', dark: '#b8665c', light: '#ffe0db', skin: '#f2c9a5' } },
    { l: { main: '#ffc233', dark: '#9c7208', light: '#ffe08a', skin: '#f2c9a5' }, f: { main: '#ffe7a3', dark: '#b89a4a', light: '#fff5d6', skin: '#f2c9a5' } },
    { l: { main: '#3ddc84', dark: '#1a7d48', light: '#93f0bd', skin: '#f2c9a5' }, f: { main: '#b5f2cf', dark: '#5aa67c', light: '#e2fbee', skin: '#f2c9a5' } },
    { l: { main: '#4da3ff', dark: '#1d5aa3', light: '#9cccff', skin: '#f2c9a5' }, f: { main: '#b9dcff', dark: '#5f8fbf', light: '#e3f1ff', skin: '#f2c9a5' } }
  ];

  function travelFacing(aFrom, aTo, centerFacing, w) {
    let total = wrap180(aTo - aFrom);
    const viaCenter = wrap180(centerFacing - aFrom);
    if (Math.abs(total) > 120 && total * viaCenter < 0) total -= 360 * Math.sign(total);
    return aFrom + total * w;
  }

  function fakeOffset(local, t) {
    const b = t < 3 ? Math.sin(Math.PI * clamp01(t / 3)) : 0;
    return { ...local, x: local.x + 46 * b, y: local.y - 8 * b, a: local.a + 125 * b };
  }

  function buildScene(pat, fig, tau, rueda, rolePref) {
    const cfg = travelConfig(fig, pat);
    const hold = makeHold(pat, cfg);
    const T = pat.T;
    const loop = Math.floor(tau / T);
    const t = tau - loop * T;
    const totalShift = cfg.windows.reduce((sum, wn) => sum + wn.shift, 0);
    const arm = sampleArm(pat, t);

    const fLocal = sampleWho(pat, 'f', t, null);
    const fGait = gait(pat, 'f', t, fLocal);
    let lLocal = sampleWho(pat, 'l', t, hold);
    const lGait = gait(pat, 'l', t, lLocal);
    if (cfg.fake) lLocal = fakeOffset(lLocal, t);

    // Loop-point fade for patterns that do not end where they start.
    let fade = 1;
    if (pat.reset) {
      if (t > T - RESET_SWAP) fade = smooth((t - (T - RESET_SWAP)) / (RESET_SWAP * 0.8));
      else if (t > T - 1) fade = 1 - smooth((t - (T - 1)) / (1 - RESET_SWAP));
    }

    const leaderKeyAt = (time) => {
      let k = pat.keys[0];
      pat.keys.forEach((kk) => { if (Math.abs(kk.t - time) < 0.01) k = kk; });
      return { x: k.l.x, y: k.l.y, a: k.l.a };
    };

    // Active travel window (if any) and number of slots already advanced inside this loop.
    let advanced = 0;
    let win = null;
    for (const wn of cfg.windows) {
      if (t >= wn.t1) advanced += wn.shift;
      else if (t >= wn.t0) { win = wn; break; } else break;
    }
    const winW = win ? smooth((t - win.t0) / (win.t1 - win.t0)) : 0;
    const winRaw = win ? (t - win.t0) / (win.t1 - win.t0) : 0;
    const fakeEnv = cfg.fake && t < 3 ? smooth(Math.sin(Math.PI * clamp01(t / 3)) * 4) : 0;
    const freeEnv = win ? Math.min(smooth(winRaw / 0.15), 1 - smooth((winRaw - 0.75) / 0.25)) : fakeEnv;

    const dancers = [];
    const pairs = [];
    const trails = [];
    const dimL = rolePref === 'follower' ? 0.3 : 1;
    const dimF = rolePref === 'leader' ? 0.3 : 1;

    if (!rueda) {
      const offX = (local, slots) => ({ ...local, x: local.x + slots * FLAT_SPACING });
      dancers.push({ role: 'f', pose: fLocal, gait: fGait, alpha: dimF * fade, colors: SOLO_COLORS.f, label: 'Follower', spin: fLocal.spin });
      if (win) {
        const A = leaderKeyAt(win.from);
        const B = sampleWho(pat, 'l', win.t1, null);
        const mk = (from, to) => ({
          x: lerp(from.x, to.x, winW),
          y: lerp(from.y, to.y, winW) - 12 * Math.sin(Math.PI * winW),
          a: travelFacing(from.a, to.a, 270, winW)
        });
        const incoming = mk(offX(A, -win.shift), B);
        const outgoing = mk(A, offX(B, win.shift));
        dancers.push({ role: 'l', pose: incoming, gait: lGait, alpha: dimL * smooth(winRaw / 0.4), colors: SOLO_COLORS.l, label: 'New leader', spin: '' });
        dancers.push({ role: 'l', pose: outgoing, gait: lGait, alpha: dimL * (1 - smooth((winRaw - 0.3) / 0.6)), colors: SOLO_COLORS.l, label: winRaw < 0.5 ? 'Leader' : '', spin: '', ghost: true });
        const late = winRaw >= 0.5;
        pairs.push({ l: 1, f: late ? 0 : -1, arm, freeEnv: late ? freeEnv : 1 });
        pairs.push({ l: 2, f: late ? -1 : 0, arm, freeEnv: late ? 1 : freeEnv });
      } else {
        dancers.push({ role: 'l', pose: lLocal, gait: lGait, alpha: dimL * fade, colors: SOLO_COLORS.l, label: 'Leader', spin: lLocal.spin });
        pairs.push({ l: 1, f: 0, arm, freeEnv });
      }
      return { dancers, pairs, trails, center: v3(0, -60, 0), drift: pat.drift * tau, travel: cfg.windows.length > 0 || cfg.fake };
    }

    // ---- Rueda circle ----
    const ringDeg = ((pat.drift * RUEDA_SCALE * tau) / RUEDA_R) / DEG;
    const place = (slot, local) => {
      const beta = (90 - slot * (360 / RUEDA_N) - ringDeg) * DEG;
      const rho = beta - Math.PI / 2;
      const c = Math.cos(rho);
      const s = Math.sin(rho);
      return {
        x: RUEDA_R * Math.cos(beta) + (local.x * c - local.y * s) * RUEDA_SCALE,
        y: RUEDA_R * Math.sin(beta) + (local.x * s + local.y * c) * RUEDA_SCALE,
        a: local.a + rho / DEG
      };
    };
    const leaderWorld = (i, time) => {
      // Pure function of time so the travel trail can be sampled backwards.
      let adv = 0;
      let wn = null;
      for (const cand of cfg.windows) {
        if (time >= cand.t1) adv += cand.shift;
        else if (time >= cand.t0) { wn = cand; break; } else break;
      }
      const slot = i + loop * totalShift + adv;
      if (!wn) {
        let loc = sampleWho(pat, 'l', time, hold);
        if (cfg.fake) loc = fakeOffset(loc, time);
        return place(slot, loc);
      }
      const w = smooth((time - wn.t0) / (wn.t1 - wn.t0));
      const A = place(slot, leaderKeyAt(wn.from));
      const B = place(slot + wn.shift, sampleWho(pat, 'l', wn.t1, null));
      let x;
      let y;
      if (wn.cross) {
        // Straight through the middle, keeping right so the leaders do not collide.
        const dx = B.x - A.x;
        const dy = B.y - A.y;
        const len = Math.max(1, Math.hypot(dx, dy));
        const side = 20 * Math.sin(Math.PI * w);
        x = lerp(A.x, B.x, w) - (dy / len) * side;
        y = lerp(A.y, B.y, w) + (dx / len) * side;
      } else {
        // Along the circle (counter-clockwise), dipping to the inside to pass.
        const thA = Math.atan2(A.y, A.x);
        let dTh = Math.atan2(B.y, B.x) - thA;
        while (dTh > 0.05) dTh -= Math.PI * 2;
        while (dTh < -Math.PI * 2) dTh += Math.PI * 2;
        const th = thA + dTh * w;
        const rad = lerp(Math.hypot(A.x, A.y), Math.hypot(B.x, B.y), w) - 14 * wn.shift * Math.sin(Math.PI * w);
        x = rad * Math.cos(th);
        y = rad * Math.sin(th);
      }
      const centerFacing = Math.atan2(-y, -x) / DEG;
      return { x, y, a: travelFacing(A.a, B.a, centerFacing, w) };
    };

    for (let j = 0; j < RUEDA_N; j++) {
      dancers.push({
        role: 'f', pose: place(j, fLocal), gait: fGait,
        alpha: dimF * fade, colors: RUEDA_COLORS[j].f,
        label: j === 0 && rolePref === 'follower' ? 'You' : `F${j + 1}`, spin: fLocal.spin,
        primary: j === 0 && rolePref !== 'leader'
      });
    }
    for (let i = 0; i < RUEDA_N; i++) {
      const slotNow = i + loop * totalShift + advanced + (win && winW >= 0.5 ? win.shift : 0);
      dancers.push({
        role: 'l', pose: leaderWorld(i, t), gait: lGait,
        alpha: dimL * fade, colors: RUEDA_COLORS[i].l,
        label: i === 0 && rolePref === 'leader' ? 'You' : `L${i + 1}`, spin: win ? '' : lLocal.spin,
        primary: i === 0 && rolePref !== 'follower'
      });
      pairs.push({ l: RUEDA_N + i, f: mod(slotNow, RUEDA_N), arm, freeEnv });
      if (win) {
        const ptsTrail = [];
        for (let k = 0; k <= 14; k++) {
          const tt = t - k * 0.13;
          if (tt < win.t0) break;
          const p = leaderWorld(i, tt);
          ptsTrail.push(v3(p.x, p.y, 1));
        }
        trails.push({ pts: ptsTrail, color: RUEDA_COLORS[i].l.main });
      }
    }
    return { dancers, pairs, trails, center: v3(0, 0, 0), drift: 0, travel: cfg.windows.length > 0 || cfg.fake };
  }

  // ==================== SKELETON & HANDS ====================
  function buildSkeleton(d) {
    const pose = d.pose;
    const g = d.gait;
    const isF = d.role === 'f';
    const hgt = isF ? 0.95 : 1;
    const shHalf = isF ? 11.5 : 14;
    const hs = g.hipShift;
    const bob = g.bob;
    const hipZ = 43 * hgt - bob;
    const sl = -0.35 * hs;
    const Z = (z) => z * hgt - bob;
    const sk = {
      pose,
      hipL: pt(pose, 0, hs - 6, hipZ + (hs < 0 ? 0.9 : -0.9) * Math.min(1, Math.abs(hs) / 3)),
      hipR: pt(pose, 0, hs + 6, hipZ + (hs > 0 ? 0.9 : -0.9) * Math.min(1, Math.abs(hs) / 3)),
      pelvis: pt(pose, 0, hs, hipZ),
      shL: pt(pose, 0, sl - shHalf, Z(68)),
      shR: pt(pose, 0, sl + shHalf, Z(68)),
      neck: pt(pose, 0.5, sl, Z(71)),
      head: pt(pose, 1.5, sl, Z(80)),
      nose: pt(pose, 9.5, sl, Z(79.5)),
      hair: pt(pose, -6.5, sl, Z(81)),
      floor: v3(pose.x, pose.y, 0),
      floorFront: pt(pose, 20, 0, 0.5),
      headZ: Z(80)
    };
    ['L', 'R'].forEach((side) => {
      const f = g[side];
      const ankle = pt(pose, f.x - 1, f.y, f.z + 3);
      const hip = side === 'L' ? sk.hipL : sk.hipR;
      const fwd = pt({ x: 0, y: 0, a: pose.a }, 1, 0, 0);
      sk['ankle' + side] = ankle;
      sk['toe' + side] = pt(pose, f.x + 8, f.y + (side === 'L' ? -1.5 : 1.5), f.z + 1.2);
      sk['heel' + side] = pt(pose, f.x - 3.5, f.y, f.z + 1.2);
      sk['knee' + side] = solveJoint(hip, ankle, 22 * hgt, 22 * hgt, v3(fwd.x, fwd.y, 0.15));
      sk['glow' + side] = f.glow;
    });
    return sk;
  }

  const relaxedHands = (sk) => ({
    L: pt(sk.pose, 5, -17.5, sk.shL.z - 23),
    R: pt(sk.pose, 5, 17.5, sk.shR.z - 23)
  });
  const midZ = (a, b, z) => v3((a.x + b.x) / 2, (a.y + b.y) / 2, z);

  // Hand targets for one hold. Returns { LL, LR, FL, FR, joins } (leader left/right, follower left/right).
  function handsFor(skL, skF, mode, center) {
    const rl = relaxedHands(skL);
    const h = { LL: rl.L, LR: rl.R, FL: null, FR: null, joins: [] };
    if (!skF) return h;
    const rf = relaxedHands(skF);
    h.FL = rf.L;
    h.FR = rf.R;
    const shOf = { LL: skL.shL, LR: skL.shR, FL: skF.shL, FR: skF.shR };
    // A joined hand must be reachable by both arms: pull the target toward whichever shoulder is too far.
    const join = (p, a, b) => {
      let q = p;
      for (let it = 0; it < 4; it++) {
        [[shOf[a], a[0] === 'L' ? 31 : 28], [shOf[b], b[0] === 'L' ? 31 : 28]].forEach(([sh, max]) => {
          const dv = vSub(q, sh);
          const dl = vLen(dv);
          if (dl > max) q = vAdd(sh, vMul(dv, max / dl));
        });
      }
      h[a] = q; h[b] = q; h.joins.push(q);
    };
    const above = (dz) => {
      // Over the follower's head, leaning toward the leader so his arm can reach.
      const dx = skL.head.x - skF.head.x;
      const dy = skL.head.y - skF.head.y;
      const len = Math.max(1, Math.hypot(dx, dy));
      const lean = Math.min(6, len * 0.2);
      return v3(skF.head.x + (dx / len) * lean, skF.head.y + (dy / len) * lean, skF.headZ + dz);
    };
    switch (mode) {
      case 'open':
        join(midZ(skL.shL, skF.shR, 49), 'LL', 'FR');
        break;
      case 'two-hands':
        join(midZ(skL.shL, skF.shR, 52), 'LL', 'FR');
        join(midZ(skL.shR, skF.shL, 52), 'LR', 'FL');
        break;
      case 'crossed':
        join(midZ(skL.shR, skF.shR, 55), 'LR', 'FR');
        join(midZ(skL.shL, skF.shL, 49), 'LL', 'FL');
        break;
      case 'closed':
        join(midZ(skL.shL, skF.shR, 62), 'LL', 'FR');
        h.LR = pt(skF.pose, -2, -10, skF.shL.z - 8);
        h.FL = pt(skL.pose, 2, 13.5, skL.shR.z - 3);
        break;
      case 'raise-left':
        join(above(15), 'LL', 'FR');
        break;
      case 'two-up':
        join(vAdd(above(15), pt({ x: 0, y: 0, a: skF.pose.a }, 0, 4, 0)), 'LL', 'FR');
        join(vAdd(above(13), pt({ x: 0, y: 0, a: skF.pose.a }, 0, -4, 0)), 'LR', 'FL');
        break;
      case 'sombrero':
        join(pt(skF.pose, -4, 10, skF.shR.z + 3), 'LR', 'FR');
        join(pt(skL.pose, -4, -11, skL.shL.z + 3), 'LL', 'FL');
        break;
      case 'hammer-up':
        join(above(15), 'LL', 'FR');
        join(pt(skF.pose, -4, -9, 47), 'LR', 'FL');
        break;
      case 'hammerlock':
        join(midZ(skL.shL, skF.shR, 58), 'LL', 'FR');
        join(pt(skF.pose, -9, 3, 46), 'LR', 'FL');
        break;
      case 'center-up': {
        const reach = (sh) => {
          const dx = center.x - sh.x;
          const dy = center.y - sh.y;
          const len = Math.max(1, Math.hypot(dx, dy));
          return v3(sh.x + (dx / len) * 12, sh.y + (dy / len) * 12, sh.z + 23);
        };
        h.LL = reach(skL.shL);
        h.LR = reach(skL.shR);
        h.FL = reach(skF.shL);
        h.FR = reach(skF.shR);
        break;
      }
      default:
        break;
    }
    return h;
  }

  function blendHands(a, b, w) {
    const out = { joins: w < 0.5 ? a.joins : b.joins };
    ['LL', 'LR', 'FL', 'FR'].forEach((k) => {
      out[k] = a[k] && b[k] ? vLerp(a[k], b[k], w) : a[k] || b[k];
    });
    return out;
  }

  // ==================== CAMERA ====================
  const cam = {
    viewMode: '3d',
    ruedaMode: false,
    yaw: 0.35,
    pitch: 0.44,
    defaultYaw: 0.35,
    defaultPitch3d: 0.44,
    defaultPitchTop: 1.5
  };

  function project3D(p, w, h) {
    const cy = Math.cos(cam.yaw);
    const sy = Math.sin(cam.yaw);
    const rx = p.x * cy - p.y * sy;
    const ry = p.x * sy + p.y * cy;
    const rz = p.z - 40;
    const cp = Math.cos(cam.pitch);
    const sp = Math.sin(cam.pitch);
    const camY = ry * sp - rz * cp;
    const depth = ry * cp + rz * sp;
    const camDist = cam.ruedaMode ? 600 : 390;
    const focal = Math.min(w, h) * (cam.ruedaMode ? 1.5 : 2.0);
    const scale = focal / Math.max(95, camDist - depth);
    return { sx: w * 0.5 + rx * scale, sy: h * (cam.ruedaMode ? 0.52 : 0.6) + camY * scale, depth, scale };
  }

  // ==================== RENDERER ====================
  function convexHull(points) {
    const p = points.slice().sort((a, b) => a.sx - b.sx || a.sy - b.sy);
    const cross = (o, a, b) => (a.sx - o.sx) * (b.sy - o.sy) - (a.sy - o.sy) * (b.sx - o.sx);
    const lower = [];
    p.forEach((q) => {
      while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], q) <= 0) lower.pop();
      lower.push(q);
    });
    const upper = [];
    p.slice().reverse().forEach((q) => {
      while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], q) <= 0) upper.pop();
      upper.push(q);
    });
    return lower.slice(0, -1).concat(upper.slice(0, -1));
  }

  function drawScene(canvas, scene) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(260, Math.round(rect.width || 320));
    const h = Math.max(210, Math.round(rect.height || 255));
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }
    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const proj = (p) => project3D(p, w, h);

    const bg = ctx.createRadialGradient(w * 0.5, h * 0.55, 12, w * 0.5, h * 0.55, w * 0.68);
    bg.addColorStop(0, '#27202b');
    bg.addColorStop(1, '#141116');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const ring = (cx, cy, radius, a0 = 0, a1 = Math.PI * 2) => {
      ctx.beginPath();
      for (let i = 0; i <= 56; i++) {
        const ang = a0 + ((a1 - a0) * i) / 56;
        const q = proj(v3(cx + Math.cos(ang) * radius, cy + Math.sin(ang) * radius, 0));
        if (i === 0) ctx.moveTo(q.sx, q.sy);
        else ctx.lineTo(q.sx, q.sy);
      }
    };

    // ---- Floor ----
    const floorR = cam.ruedaMode ? 172 : 76;
    ring(0, 0, floorR);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.strokeStyle = 'rgba(255, 245, 235, 0.12)';
    ctx.lineWidth = 1.2;
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = 'rgba(244, 185, 66, 0.22)';
    if (cam.ruedaMode) {
      ring(0, 0, RUEDA_R);
      ctx.stroke();
      ctx.setLineDash([]);
      const c0 = proj(v3(0, 0, 0));
      ctx.fillStyle = 'rgba(244, 185, 66, 0.35)';
      ctx.beginPath();
      ctx.arc(c0.sx, c0.sy, 3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Arc of the Rueda circle the couple stands on; its centre is toward -y.
      const RC = 210;
      ring(0, -RC, RC, Math.PI / 2 - 0.36, Math.PI / 2 + 0.36);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(244, 185, 66, 0.3)';
      const off = mod(scene.drift / RC, 0.115);
      for (let k = -4; k <= 4; k++) {
        const ang = Math.PI / 2 - k * 0.115 + off;
        if (Math.abs(ang - Math.PI / 2) > 0.36) continue;
        const a = proj(v3(Math.cos(ang) * (RC - 4), -RC + Math.sin(ang) * (RC - 4), 0));
        const b = proj(v3(Math.cos(ang) * (RC + 4), -RC + Math.sin(ang) * (RC + 4), 0));
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.stroke();
      }
      const lab = proj(v3(0, -66, 0));
      ctx.fillStyle = 'rgba(244, 185, 66, 0.5)';
      ctx.font = '600 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('↑ centre of Rueda', lab.sx, lab.sy);
    }
    ctx.restore();

    // ---- Travel trails (partner changes) ----
    scene.trails.forEach((tr) => {
      for (let i = 1; i < tr.pts.length; i++) {
        const a = proj(tr.pts[i - 1]);
        const b = proj(tr.pts[i]);
        ctx.globalAlpha = 0.75 * (1 - i / tr.pts.length);
        ctx.strokeStyle = tr.color;
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    });

    const skels = scene.dancers.map(buildSkeleton);

    // ---- Floor indicators: shadow, facing wedge, spin arrow ----
    scene.dancers.forEach((d, idx) => {
      const sk = skels[idx];
      const sp = proj(sk.floor);
      const squash = Math.max(0.28, Math.sin(cam.pitch));
      ctx.save();
      ctx.globalAlpha = 0.3 * d.alpha;
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.ellipse(sp.sx, sp.sy, 17 * sp.scale, 17 * sp.scale * squash, 0, 0, Math.PI * 2);
      ctx.fill();
      if (cam.ruedaMode) {
        ctx.globalAlpha = (d.primary ? 0.95 : 0.55) * d.alpha;
        ctx.strokeStyle = d.primary ? '#ffffff' : d.colors.main;
        ctx.lineWidth = d.primary ? 2 : 1.4;
        ctx.beginPath();
        ctx.ellipse(sp.sx, sp.sy, 20 * sp.scale, 20 * sp.scale * squash, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Facing arrow on the floor: a solid wedge pointing where the dancer looks
      const tipF = proj(pt(d.pose, 27, 0, 0.5));
      const baseL = proj(pt(d.pose, 13, -8, 0.5));
      const baseR = proj(pt(d.pose, 13, 8, 0.5));
      ctx.globalAlpha = 0.85 * d.alpha;
      ctx.fillStyle = d.colors.main;
      ctx.beginPath();
      ctx.moveTo(tipF.sx, tipF.sy);
      ctx.lineTo(baseL.sx, baseL.sy);
      ctx.lineTo(baseR.sx, baseR.sy);
      ctx.closePath();
      ctx.fill();
      if (d.spin) {
        const base = d.pose.a * DEG;
        const span = Math.PI * 1.1;
        const a0 = d.spin === 'cw' ? base - span : base + span;
        ctx.globalAlpha = 0.9 * d.alpha;
        ctx.strokeStyle = GOLD;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        let tip = null;
        for (let i = 0; i <= 18; i++) {
          const ang = a0 + ((base - a0) * i) / 18;
          const q = proj(v3(d.pose.x + Math.cos(ang) * 23, d.pose.y + Math.sin(ang) * 23, 1));
          if (i === 0) ctx.moveTo(q.sx, q.sy);
          else ctx.lineTo(q.sx, q.sy);
          tip = q;
        }
        ctx.stroke();
        ctx.fillStyle = GOLD;
        ctx.beginPath();
        ctx.arc(tip.sx, tip.sy, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    // ---- Depth-sorted body parts ----
    const items = [];
    const seg = (p1, p2, color, width, alpha, bias = 0) => {
      const a = proj(p1);
      const b = proj(p2);
      items.push({
        depth: (a.depth + b.depth) * 0.5 + bias,
        draw: () => {
          ctx.globalAlpha = alpha;
          ctx.strokeStyle = color;
          ctx.lineWidth = Math.max(1.4, width * (a.scale + b.scale) * 0.5);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy);
          ctx.stroke();
        }
      });
    };
    const poly = (pts3, fill, stroke, alpha, bias = 0, hull = false) => {
      let q = pts3.map(proj);
      const depth = q.reduce((sum, p) => sum + p.depth, 0) / q.length + bias;
      if (hull) q = convexHull(q);
      items.push({
        depth,
        draw: () => {
          ctx.globalAlpha = alpha;
          ctx.fillStyle = fill;
          ctx.beginPath();
          q.forEach((p, i) => (i === 0 ? ctx.moveTo(p.sx, p.sy) : ctx.lineTo(p.sx, p.sy)));
          ctx.closePath();
          ctx.fill();
          if (stroke) {
            ctx.strokeStyle = stroke;
            ctx.lineWidth = 1.2;
            ctx.lineJoin = 'round';
            ctx.stroke();
          }
        }
      });
    };
    const dot = (p3, radius, fill, stroke, alpha, bias = 0) => {
      const q = proj(p3);
      items.push({
        depth: q.depth + bias,
        draw: () => {
          ctx.globalAlpha = alpha;
          ctx.fillStyle = fill;
          ctx.beginPath();
          ctx.arc(q.sx, q.sy, Math.max(1.2, radius * q.scale), 0, Math.PI * 2);
          ctx.fill();
          if (stroke) {
            ctx.strokeStyle = stroke;
            ctx.lineWidth = 1.4;
            ctx.stroke();
          }
        }
      });
    };

    // Hands per pair (leader + current partner), cross-faded between holds.
    const handOf = scene.dancers.map(() => null);
    const joinDots = [];
    scene.pairs.forEach((pr) => {
      const skL = skels[pr.l];
      const skF = pr.f >= 0 ? skels[pr.f] : null;
      let hd = blendHands(handsFor(skL, skF, pr.arm.a, scene.center), handsFor(skL, skF, pr.arm.b, scene.center), pr.arm.w);
      if (pr.freeEnv > 0) {
        const fr = handsFor(skL, skF, 'free', scene.center);
        const joins = pr.freeEnv > 0.5 ? [] : hd.joins;
        hd = blendHands(hd, fr, pr.freeEnv);
        hd.joins = joins;
      }
      handOf[pr.l] = { L: hd.LL, R: hd.LR };
      if (skF) handOf[pr.f] = { L: hd.FL, R: hd.FR };
      const al = Math.min(scene.dancers[pr.l].alpha, skF ? scene.dancers[pr.f].alpha : 1);
      hd.joins.forEach((j) => joinDots.push({ p: j, alpha: al, high: skF && j.z > skF.headZ }));
    });

    scene.dancers.forEach((d, idx) => {
      const sk = skels[idx];
      const c = d.colors;
      const al = d.alpha;
      if (al <= 0.01) return;
      const isF = d.role === 'f';

      // Legs & shoes
      ['L', 'R'].forEach((side) => {
        const hip = sk['hip' + side];
        const knee = sk['knee' + side];
        const ankle = sk['ankle' + side];
        seg(hip, knee, c.dark, isF ? 5 : 5.6, al);
        seg(knee, ankle, c.dark, isF ? 4.2 : 4.8, al);
        const glow = sk['glow' + side];
        seg(sk['heel' + side], sk['toe' + side], glow > 0.05 ? GOLD : '#f3ece4', 4.4 + glow * 1.6, al, -1);
      });

      // Pelvis / skirt
      if (isF) {
        const hem = [];
        for (let k = 0; k < 10; k++) {
          const ang = (k / 10) * Math.PI * 2;
          hem.push(pt(sk.pose, Math.cos(ang) * 11.5, d.gait.hipShift + Math.sin(ang) * 12.5, sk.pelvis.z - 15));
          hem.push(pt(sk.pose, Math.cos(ang) * 5.5, d.gait.hipShift + Math.sin(ang) * 7.5, sk.pelvis.z + 3));
        }
        poly(hem, c.main, c.dark, al, 0.5, true);
      } else {
        seg(sk.hipL, sk.hipR, c.dark, 8, al, 0.3);
      }

      // Torso (filled) + chest stripe so front/back reads at a glance
      const back = (p) => pt({ x: p.x, y: p.y, a: sk.pose.a }, -3.2, 0, p.z);
      const front = (p) => pt({ x: p.x, y: p.y, a: sk.pose.a }, 3.6, 0, p.z);
      poly([back(sk.shL), front(sk.shL), front(sk.shR), back(sk.shR), back(sk.hipR), front(sk.hipR), front(sk.hipL), back(sk.hipL)], c.main, c.dark, al, 1, true);
      // Light chest panel sits on the front only, so a dancer seen from behind shows a plain dark-edged back.
      const chest = (p, inset, dz) => pt({ x: p.x, y: p.y, a: sk.pose.a }, 4.4, inset, p.z + dz);
      poly([chest(sk.shL, 3, -2), chest(sk.shR, -3, -2), chest(sk.hipR, -2.5, 7), chest(sk.hipL, 2.5, 7)], c.light, null, al, 1);

      // Arms
      const hands = handOf[idx] || relaxedHands(sk);
      [['L', sk.shL, -1], ['R', sk.shR, 1]].forEach(([side, sh, sgn]) => {
        let target = hands[side] || relaxedHands(sk)[side];
        const out = pt({ x: 0, y: 0, a: sk.pose.a }, -0.25, sgn, 0);
        const raised = target.z > sh.z + 6;
        const pole = raised ? v3(out.x, out.y, 0.1) : v3(out.x * 0.55, out.y * 0.55, -1);
        const armLen = isF ? 14.5 : 16;
        if (vLen(vSub(target, sh)) > armLen * 2) target = vAdd(sh, vMul(vSub(target, sh), (armLen * 2) / vLen(vSub(target, sh))));
        const elbow = solveJoint(sh, target, armLen, armLen, pole);
        const col = target.z > sk.headZ + 4 ? GOLD : c.light;
        seg(sh, elbow, col, 4.2, al, 1.2);
        seg(elbow, target, col, 3.6, al, 1.2);
        dot(target, 2.6, c.skin, null, al, 1.8);
      });

      // Neck, head, face direction, hair
      seg(sk.neck, sk.head, c.skin, 4, al, 1.5);
      // Head drawn as ONE item (hair ball + face cap clipped to it) so hair and face can never
      // swap draw order mid-turn. `facing` = how much the face points at the camera (-1..1).
      const hairCol = isF ? '#4a2f24' : '#2a2226';
      const sl = -0.35 * d.gait.hipShift;
      const fr = sk.pose.a * DEG;
      const facing = (Math.cos(fr) * Math.sin(cam.yaw) + Math.sin(fr) * Math.cos(cam.yaw)) * Math.cos(cam.pitch);
      const hq = proj(sk.head);
      const fq = proj(pt(sk.pose, 1.5 + 7.2, sl, sk.headZ)); // point on the face, one head-radius forward
      const eyes = [proj(pt(sk.pose, 7.8, sl - 2.7, sk.headZ + 1)), proj(pt(sk.pose, 7.8, sl + 2.7, sk.headZ + 1))];
      const noseQ = proj(pt(sk.pose, 8.6, sl, sk.headZ - 1.7));
      const tailA = proj(pt(sk.pose, -5, sl, sk.headZ + 2));
      const tailB = proj(pt(sk.pose, -10.5, sl, sk.headZ - 10));
      items.push({
        depth: hq.depth + 2.2,
        draw: () => {
          const r = Math.max(2, 7.4 * hq.scale);
          ctx.globalAlpha = al;
          const tail = () => {
            if (!isF) return;
            ctx.strokeStyle = hairCol;
            ctx.lineWidth = Math.max(1.4, 3.6 * hq.scale);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(tailA.sx, tailA.sy);
            ctx.lineTo(tailB.sx, tailB.sy);
            ctx.stroke();
          };
          if (facing > 0) tail();
          ctx.fillStyle = hairCol;
          ctx.beginPath();
          ctx.arc(hq.sx, hq.sy, r, 0, Math.PI * 2);
          ctx.fill();
          const capGrow = smooth((facing + 0.4) / 0.55);
          if (capGrow > 0.01) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(hq.sx, hq.sy, r, 0, Math.PI * 2);
            ctx.clip();
            ctx.fillStyle = c.skin;
            ctx.beginPath();
            ctx.arc(hq.sx + (fq.sx - hq.sx) * 0.6, hq.sy + (fq.sy - hq.sy) * 0.6 + r * 0.12, r * 0.86 * capGrow, 0, Math.PI * 2);
            ctx.fill();
            const faceAlpha = smooth((facing + 0.1) / 0.3);
            if (faceAlpha > 0.01) {
              ctx.globalAlpha = al * faceAlpha;
              ctx.fillStyle = '#1c1418';
              eyes.forEach((e) => {
                ctx.beginPath();
                ctx.arc(e.sx, e.sy, Math.max(0.8, 1.15 * hq.scale), 0, Math.PI * 2);
                ctx.fill();
              });
              ctx.fillStyle = c.dark;
              ctx.beginPath();
              ctx.arc(noseQ.sx, noseQ.sy, Math.max(0.9, 1.4 * hq.scale), 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
            ctx.globalAlpha = al;
          }
          if (facing <= 0) tail();
        }
      });

      if (d.label) {
        const q = proj(sk.head);
        items.push({
          depth: 1e6,
          draw: () => {
            ctx.globalAlpha = Math.min(1, al + 0.15);
            const txt = d.spin === 'cw' ? `${d.label} ↻` : d.spin === 'ccw' ? `${d.label} ↺` : d.label;
            ctx.font = `700 ${cam.ruedaMode && !d.primary ? 9 : 10.5}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.lineWidth = 3;
            ctx.strokeStyle = 'rgba(20, 17, 22, 0.85)';
            ctx.strokeText(txt, q.sx, q.sy - 11.5 * q.scale - 5);
            ctx.fillStyle = d.spin ? GOLD : c.main;
            ctx.fillText(txt, q.sx, q.sy - 11.5 * q.scale - 5);
          }
        });
      }
    });

    joinDots.forEach((j) => dot(j.p, j.high ? 4 : 3.2, j.high ? GOLD : '#ffffff', j.high ? '#ffffff' : GOLD, j.alpha, 3));

    items.sort((a, b) => a.depth - b.depth);
    items.forEach((it) => it.draw());
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  // ==================== PLAYHEAD ====================
  const anim = {
    canvas: null,
    container: null,
    fig: null,
    pattern: null,
    rolePref: 'both',
    tau: 0,          // continuous playhead in beats (unbounded, so partner changes keep progressing)
    target: 0,       // where a paused / scrubbed playhead eases to
    rate: 0,         // beats per millisecond while playing
    runUntil: 0,     // playing: do not run past the next beat before the audio clock confirms it
    lastTime: 0,
    rafId: null,
    dragging: false,
    lastPtrX: 0,
    lastPtrY: 0,
    armShown: ''
  };

  const audioEngine = () => window.SalsaApp.audio;

  function setPlayhead(pattern, beat, phraseIndex, snap) {
    const T = pattern.T;
    const barIdx = beat > 0 ? phraseIndex % pattern.numBars : 0;
    const tLocal = barIdx * 8 + (beat >= 1 && beat <= 8 ? beat - 1 : 0);
    const audio = audioEngine();
    const playing = !!(audio && audio.isPlaying && beat > 0);
    if (snap) {
      anim.tau = tLocal;
      anim.target = tLocal;
      anim.rate = 0;
      anim.runUntil = tLocal;
      return;
    }
    if (playing) {
      // Nearest equivalent of this beat at or just ahead of the playhead.
      let goal = tLocal + Math.ceil((anim.tau - 0.6 - tLocal) / T) * T;
      if (goal - anim.tau > 1.6) anim.tau = goal; // seek / first beat: jump rather than sprint
      const beatMs = 60000 / ((audio.bpm || 155) * (audio.speed || 1));
      anim.runUntil = goal + 1;
      anim.rate = Math.max(0, anim.runUntil - anim.tau) / beatMs;
      anim.target = anim.runUntil;
    } else {
      anim.rate = 0;
      anim.target = tLocal + Math.round((anim.tau - tLocal) / T) * T;
    }
  }

  function stepAnimation(now) {
    if (!anim.canvas || !document.body.contains(anim.canvas)) {
      anim.rafId = null;
      return;
    }
    anim.rafId = requestAnimationFrame(stepAnimation);
    const dt = Math.min(100, now - (anim.lastTime || now));
    anim.lastTime = now;
    if (!anim.pattern || anim.canvas.offsetParent === null) return; // hidden modal: skip the work

    const audio = audioEngine();
    if (anim.rate > 0 && audio && audio.isPlaying) {
      anim.tau = Math.min(anim.runUntil, anim.tau + anim.rate * dt);
    } else {
      anim.rate = 0;
      const diff = anim.target - anim.tau;
      anim.tau = Math.abs(diff) < 0.002 ? anim.target : anim.tau + diff * Math.min(1, dt * 0.009);
    }

    const scene = buildScene(anim.pattern, anim.fig, anim.tau, cam.ruedaMode, anim.rolePref);
    drawScene(anim.canvas, scene);

    const arm = sampleArm(anim.pattern, mod(anim.tau, anim.pattern.T));
    const mode = arm.w < 0.5 ? arm.a : arm.b;
    if (mode !== anim.armShown && anim.container) {
      anim.armShown = mode;
      const cap = anim.container.querySelector('[data-fw-arm-caption]');
      if (cap) cap.textContent = `🙌 ${ARM_LABELS[mode] || ''}`;
    }
  }

  function ensureLoop() {
    if (!anim.rafId) {
      anim.lastTime = 0;
      anim.rafId = requestAnimationFrame(stepAnimation);
    }
  }

  function wireCanvasInteractions(container) {
    const canvas = container.querySelector('.fw-canvas');
    if (!canvas) return;
    anim.canvas = canvas;
    anim.container = container;
    ensureLoop();
    if (canvas.dataset.wired) return;
    canvas.dataset.wired = '1';

    canvas.addEventListener('pointerdown', (e) => {
      anim.dragging = true;
      anim.lastPtrX = e.clientX;
      anim.lastPtrY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!anim.dragging) return;
      const dx = e.clientX - anim.lastPtrX;
      const dy = e.clientY - anim.lastPtrY;
      anim.lastPtrX = e.clientX;
      anim.lastPtrY = e.clientY;
      cam.yaw += dx * 0.012;
      if (cam.viewMode === '3d') {
        cam.pitch = Math.max(0.16, Math.min(1.5, cam.pitch + dy * 0.008));
      }
    });
    const stopDrag = () => { anim.dragging = false; };
    canvas.addEventListener('pointerup', stopDrag);
    canvas.addEventListener('pointercancel', stopDrag);

    container.querySelectorAll('[data-fw-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-fw-view');
        cam.viewMode = mode;
        cam.pitch = mode === 'top' ? cam.defaultPitchTop : cam.defaultPitch3d;
        container.querySelectorAll('[data-fw-view]').forEach((b) => b.classList.toggle('active', b === btn));
      });
    });
    container.querySelectorAll('[data-fw-rueda]').forEach((btn) => {
      btn.addEventListener('click', () => {
        cam.ruedaMode = btn.getAttribute('data-fw-rueda') === '1';
        container.querySelectorAll('[data-fw-rueda]').forEach((b) => b.classList.toggle('active', b === btn));
      });
    });

    const resetBtn = container.querySelector('[data-fw-reset]');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        cam.yaw = cam.defaultYaw;
        cam.pitch = cam.viewMode === 'top' ? cam.defaultPitchTop : cam.defaultPitch3d;
      });
    }
  }

  // Beat number lives in the bottom play bar; here only the bar counter of multi-bar figures.
  function pillText(beat, barIdx, numBars) {
    return numBars > 1 ? `Bar ${barIdx + 1}/${numBars}` : '';
  }

  function renderHtml(fig, beat, phraseIndex, rolePref) {
    const pattern = resolvePattern(fig);
    const numBars = pattern.numBars;
    const barIdx = beat > 0 ? phraseIndex % numBars : 0;

    anim.fig = fig;
    anim.pattern = pattern;
    anim.rolePref = rolePref;
    anim.armShown = '';
    setPlayhead(pattern, beat, phraseIndex, true);

    return `
      <div class="fw-stage-wrap">
        <div class="fw-header-row">
          <span class="fw-pattern-name">💃 ${pattern.label}</span>
          <span class="fw-beat-pill" data-fw-pill ${numBars > 1 ? '' : 'hidden'}>${pillText(beat, barIdx, numBars)}</span>
        </div>

        <div class="fw-view-toolbar">
          <div class="fw-view-toggle" role="group" aria-label="Couple or Rueda circle">
            <button type="button" class="fw-tool-btn ${!cam.ruedaMode ? 'active' : ''}" data-fw-rueda="0">1 Couple</button>
            <button type="button" class="fw-tool-btn ${cam.ruedaMode ? 'active' : ''}" data-fw-rueda="1">Rueda (4)</button>
          </div>
          <div class="fw-view-toggle" role="group" aria-label="Camera perspective">
            <button type="button" class="fw-tool-btn ${cam.viewMode === '3d' ? 'active' : ''}" data-fw-view="3d">3D</button>
            <button type="button" class="fw-tool-btn ${cam.viewMode === 'top' ? 'active' : ''}" data-fw-view="top">Top</button>
          </div>
          <button type="button" class="fw-tool-btn" data-fw-reset title="Reset camera">⟲ Reset view</button>
        </div>

        <div class="fw-canvas-box">
          <canvas class="fw-canvas" aria-label="Interactive 3D dancer animation — drag to rotate"></canvas>
          <span class="fw-drag-hint">Drag to rotate &amp; tilt</span>
        </div>

        <div class="fw-arm-caption" data-fw-arm-caption>🙌 ${ARM_LABELS[pattern.keys[0].arm] || ''}</div>

        ${pattern.note ? `<p class="fw-note">${pattern.note}</p>` : ''}
      </div>
    `;
  }

  function updateDom(container, fig, beat, phraseIndex, rolePref) {
    if (!container || !fig) return;
    if (!container.querySelector('.fw-canvas')) {
      container.innerHTML = renderHtml(fig, beat, phraseIndex, rolePref);
      wireCanvasInteractions(container);
      return;
    }
    wireCanvasInteractions(container);

    const figChanged = anim.fig !== fig;
    const pattern = figChanged || !anim.pattern ? resolvePattern(fig) : anim.pattern;
    anim.fig = fig;
    anim.pattern = pattern;
    anim.rolePref = rolePref;
    setPlayhead(pattern, beat, phraseIndex, figChanged);

    const numBars = pattern.numBars;
    const barIdx = beat > 0 ? phraseIndex % numBars : 0;
    const pill = container.querySelector('[data-fw-pill]');
    if (pill) pill.textContent = pillText(beat, barIdx, numBars);
  }

  window.SalsaApp.footwork = {
    renderHtml,
    updateDom,
    mount: wireCanvasInteractions,
    resolvePattern,
    // Exposed for tests / tooling
    _internals: { buildScene, drawScene, getPattern, PATTERN_DEFS, cam, buildSkeleton, handsFor }
  };
})();
