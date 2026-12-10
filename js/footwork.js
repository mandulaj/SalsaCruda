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
    'closed-up': 'Closed embrace with the joined hands lifted',
    'open': 'Open Guapea — L-left ↔ F-right at waist height',
    'palm': 'Guapea — free palms tap on 5',
    'two-hands': 'Two-hand hold — both hands connected',
    'crossed': 'Crossed hold — right-to-right on top, left-to-left below',
    'right-right': 'Right-to-right hand hold',
    'raise-left': '↑ Overhead turn — L-left & F-right arch above her head',
    'raise-right': '↑ Overhead turn — right-to-right hands above her head',
    'two-up': '↑ Both joined hands lift over the follower’s head',
    'two-up-own': '↑ Both joined hands lift over the leader’s head',
    'raise-own': '↑ Leader turns under the joined hand',
    'alarde': '↑ Alarde — leader’s right hand passes over his own head',
    'sombrero': 'Sombrero — his right arm behind her neck, his left behind his own',
    'hat-r': 'Half hat — right hands rest behind her neck',
    'hammer-up': '↑ Hammerlock entry — one hand lifts, the other stays low',
    'hammerlock': 'Hammerlock — F left arm folded behind her back',
    'behind': 'Hand passed low behind the leader’s back',
    'wrap': 'Roll-in — she is wrapped with her back to his chest',
    'shadow': 'Shadow — follower in front, hands at her shoulders',
    'front': 'Leader in front — her hands over his shoulders',
    'arms-out': 'Arms out to the neighbours',
    'clap-high': '👏 Clap HIGH (Fly)',
    'clap-mid': '👏 Clap at hip height',
    'clap-low': '👏 Clap LOW near the floor',
    'free': 'Hands released',
    'center-up': '↑ Arms sweep up toward the centre'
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

  // ==================== BLOCK AUTHORING ====================
  // Every animation is a chain of half-bar BLOCKS (three keyframes each: beats 1-2-3 or 5-6-7).
  // Couple keyframe: `phi` = direction from leader to follower, `d` = distance between them.
  // la / fa = facing of leader / follower (default: facing each other).
  // ls / fs = forced turn direction ('cw' | 'ccw') while arriving at this key. lc / fc = crouch 0..1.
  function K(phi, d, o = {}) {
    const r = phi * DEG;
    const ux = Math.cos(r);
    const uy = Math.sin(r);
    const b = o.bias === undefined ? 0.5 : o.bias;
    const cx = o.cx || 0;
    const cy = o.cy || 0;
    return {
      l: { x: cx - ux * d * b, y: cy - uy * d * b, a: o.la === undefined ? phi : o.la, turn: o.ls, c: o.lc || 0 },
      f: { x: cx + ux * d * (1 - b), y: cy + uy * d * (1 - b), a: o.fa === undefined ? phi + 180 : o.fa, turn: o.fs, c: o.fc || 0 },
      arm: o.arm
    };
  }
  const P = (x, y, a, turn, c) => ({ x, y, a, turn, c: c || 0 });
  const R3 = (arm, rows) => rows.map((r) => ({ l: P(...r[0]), f: P(...r[1]), arm: r[2] || arm }));
  // Keyframe distances are authored on a roomy grid; this brings partners within real arm's reach.
  const POS_SCALE = 0.7;

  // Block: { in, out } = couple orientation (phi) the block expects / leaves, in its own frame.
  // 180 = open / Guapea side (leader on +x), 0 = closed side (leader on -x). When chained, a block is
  // rotated by a half turn if the couple currently stands the other way round, so e.g. a second
  // Enchufla from the swapped position runs mirrored through the circle exactly as it is danced.
  // abs: never rotated (figures tied to the circle: Dile Que No, partner changes, centre moves).
  const BLOCKS = {};
  const def = (id, o) => { BLOCKS[id] = { in: 180, out: 180, ...o }; };

  // ---- Basics ----
  def('guapea-123', { keys: () => [
    K(180, 94, { la: 198, fa: -18, cy: 4, arm: 'open' }),
    K(180, 90, { la: 188, fa: -8, cy: 2, arm: 'open' }),
    K(180, 86, { arm: 'open' })] });
  def('guapea-567', { keys: () => [
    K(180, 64, { arm: 'palm' }), K(180, 74, { arm: 'open' }), K(180, 84, { arm: 'open' })] });
  // Follower's right turn on the spot under the leader's left arm (Vuelta a la derecha).
  def('vuelta-567', { keys: () => [
    K(180, 70, { fa: 120, fs: 'cw', arm: 'raise-left' }),
    K(180, 72, { fa: 250, fs: 'cw', arm: 'raise-left' }),
    K(180, 84, { fa: 360, fs: 'cw', arm: 'open' })] });
  def('settle-567', { in: 0, out: 0, keys: () => [
    K(0, 70, { arm: 'open' }), K(0, 80, { arm: 'open' }), K(0, 84, { arm: 'open' })] });
  def('basic-123', { in: 0, out: 0, keys: () => [
    K(0, 53, { la: -10, fa: 190, arm: 'closed' }), K(0, 49, { arm: 'closed' }), K(0, 46, { arm: 'closed' })] });
  def('basic-567', { in: 0, out: 0, keys: () => [
    K(0, 52, { la: 8, fa: 172, arm: 'closed' }), K(0, 49, { arm: 'closed' }), K(0, 46, { arm: 'closed' })] });
  def('regroup-567', { in: 0, out: 0, keys: () => [
    K(0, 60, { arm: 'free' }), K(0, 50, { arm: 'closed' }), K(0, 46, { arm: 'closed' })] });
  def('medio-123', { in: 0, out: 0, abs: true, keys: () => [
    K(0, 46, { cy: 10, arm: 'closed-up' }), K(0, 46, { cy: 15, arm: 'closed-up' }), K(0, 46, { cy: 9, arm: 'closed-up' })] });
  def('medio-567', { in: 0, out: 0, abs: true, keys: () => [
    K(0, 46, { cy: -8, arm: 'closed' }), K(0, 46, { cy: -15, arm: 'closed' }), K(0, 46, { cy: -6, arm: 'closed' })] });
  const walkKeys = () => [K(0, 46, { cy: -1, arm: 'closed' }), K(0, 46, { cy: 1, arm: 'closed' }), K(0, 46, { cy: -1, arm: 'closed' })];
  def('arriba-123', { in: 0, out: 0, abs: true, drift: 20, keys: walkKeys });
  def('arriba-567', { in: 0, out: 0, abs: true, drift: 20, keys: walkKeys });
  def('abajo-123', { in: 0, out: 0, abs: true, drift: -14, keys: walkKeys });
  def('abajo-567', { in: 0, out: 0, abs: true, drift: -14, keys: walkKeys });
  // Fly while the circle walks: the same walk with one clap above the head on 1.
  const flyWalk = () => walkKeys().map((k, i) => (i === 0 ? { ...k, arm: 'clap-high' } : k));
  def('flyarriba-123', { in: 0, out: 0, abs: true, drift: 20, keys: flyWalk });
  def('flyabajo-123', { in: 0, out: 0, abs: true, drift: -14, keys: flyWalk });

  // ---- Dile Que No / Sí (tied to the circle: follower crosses on the centre side) ----
  def('dqn-123', { in: 0, out: 0, abs: true, keys: () => [
    K(-8, 48, { bias: 0.42, arm: 'closed' }),
    K(-32, 48, { bias: 0.42, arm: 'closed' }),
    K(-75, 50, { bias: 0.42, la: -95, arm: 'closed' })] });
  def('dqn-567', { in: 0, out: 180, abs: true, keys: () => [
    K(-102, 56, { bias: 0.42, fa: 143, arm: 'closed' }),
    K(-150, 66, { fa: 65, arm: 'open' }),
    K(-180, 84, { arm: 'open' })] });
  def('coca-567', { in: 0, out: 0, abs: true, keys: () => [
    K(-102, 56, { bias: 0.42, fa: 143, arm: 'raise-left' }),
    K(-215, 50, { la: -215, ls: 'ccw', fa: -60, fs: 'ccw', arm: 'raise-left' }),
    K(-360, 46, { ls: 'ccw', fs: 'ccw', arm: 'closed' })] });
  def('hookdqn-567', { in: 0, out: 180, abs: true, keys: () => [
    K(-102, 56, { bias: 0.42, la: 40, ls: 'cw', fa: 143, arm: 'raise-right' }),
    K(-150, 66, { la: 130, ls: 'cw', fa: 65, arm: 'raise-right' }),
    K(-180, 84, { arm: 'open' })] });
  def('si-123', { keys: () => [
    K(180, 94, { la: 195, fa: -15, arm: 'open' }),
    K(184, 84, { arm: 'raise-left' }),
    K(200, 58, { fa: 140, fs: 'cw', arm: 'raise-left' })] });
  def('si-567', { out: 0, keys: () => [
    K(250, 48, { fa: 330, fs: 'cw', arm: 'raise-left' }),
    K(310, 46, { arm: 'closed' }),
    K(360, 46, { arm: 'closed' })] });

  // ---- Enchufla family: follower turns left under the arm passing on the leader's right ----
  const enchufla = (up, end) => () => [
    K(188, 64, { la: 200, fa: -25, arm: up }),
    K(250, 40, { la: 268, ls: 'cw', fa: -92, fs: 'ccw', arm: up }),
    K(352, 74, { ls: 'cw', fs: 'ccw', arm: end })];
  def('enchufla-123', { out: 0, keys: enchufla('raise-left', 'open') });
  def('enchufla2h-123', { out: 0, keys: enchufla('two-up', 'two-hands') });
  def('enchuflaR-123', { out: 0, keys: enchufla('raise-right', 'right-right') });
  def('enchuflaX-123', { out: 0, keys: enchufla('two-up', 'crossed') });
  def('check-567', { in: 0, out: 180, keys: () => [
    K(15, 54, { arm: 'two-hands' }),
    K(250, 44, { la: 265, ls: 'ccw', fa: -88, fs: 'cw', arm: 'open' }),
    K(180, 84, { ls: 'ccw', fs: 'cw', arm: 'open' })] });
  const mambo = (dx) => () => R3('free', [
    [[-8 + dx, 14, 0], [8 + dx, -14, 0]],
    [[-8 - dx, 14, 0], [8 - dx, -14, 0]],
    [[-8 + dx, 14, 0], [8 + dx, -14, 0]]]);
  def('mambo-567', { in: 0, out: 0, keys: mambo(5) });
  def('mambo-123', { in: 0, out: 0, keys: mambo(-5) });
  // Pelota Loca: stomp, clap, stomp, clap | stomp, clap, clap, clap - side by side like the mambo taps.
  def('loca-123', { in: 0, out: 0, keys: () => mambo(-5)().map((k, i) => ({ ...k, arm: i === 1 ? 'clap-mid' : 'free' })) });
  def('loca-567', { in: 0, out: 0, keys: () => mambo(5)().map((k, i) => ({ ...k, arm: i === 0 ? 'free' : 'clap-mid' })) });

  // ---- Follower's travelling right turns across the leader's front, to his right side ----
  const vacila123 = (a, lead) => () => [
    K(184, 84, { la: 190, fa: -5, arm: a[0] }),
    K(215, 62, { la: lead ? 280 : 205, ls: lead ? 'cw' : '', fa: 150, fs: 'cw', arm: a[1] }),
    K(250, 52, { la: lead ? 20 : 225, ls: lead ? 'cw' : '', fa: 340, fs: 'cw', arm: a[2] })];
  const vacila567 = (a, lead) => () => [
    K(290, 48, { la: lead ? 130 : 245, ls: lead ? 'cw' : '', fa: 140, fs: 'cw', arm: a[3] }),
    K(330, 44, { la: 262, ls: lead ? 'cw' : '', fa: 200, arm: a[4] }),
    K(360, 38, { la: 285, fa: 250, arm: a[5] })];
  const VAC = ['open', 'free', 'free', 'free', 'free', 'closed'];
  const SOM = ['crossed', 'two-up', 'two-up', 'crossed', 'two-up', 'sombrero'];
  const SOR = ['right-right', 'raise-right', 'raise-right', 'raise-right', 'raise-right', 'hat-r'];
  def('vacila-123', { keys: vacila123(VAC) });
  def('vacila-567', { out: 0, keys: vacila567(VAC) });
  def('vacilaL-123', { keys: vacila123(VAC, true) });
  def('vacilaL-567', { out: 0, keys: vacila567(VAC, true) });
  def('sombrero-123', { keys: vacila123(SOM) });
  def('hat-567', { out: 0, keys: vacila567(SOM) });
  def('sombreroR-123', { keys: vacila123(SOR) });
  def('hat1-567', { out: 0, keys: vacila567(SOR) });
  def('hatpose-567', { in: 0, out: 0, keys: () => [
    K(0, 50, { la: -40, fa: -140, arm: 'two-up' }),
    K(0, 40, { la: -70, fa: -110, arm: 'two-up' }),
    K(0, 36, { la: -80, fa: -100, arm: 'sombrero' })] });
  def('crossleft-567', { in: 0, out: 180, keys: () => [
    K(-60, 44, { la: -90, fa: 150, arm: 'two-up' }),
    K(-130, 40, { la: -90, fa: -30, fs: 'ccw', arm: 'two-up' }),
    K(-180, 34, { la: -95, fa: -85, fs: 'ccw', arm: 'front' })] });
  def('kiss-123', { keys: () => [
    K(180, 30, { la: 262, fa: 278, arm: 'front' }),
    K(180, 26, { la: 255, fa: 285, arm: 'sombrero' }),
    K(180, 22, { la: 240, fa: 300, arm: 'sombrero' })] });
  def('exhibe-123', { in: 0, out: 0, keys: () => [
    K(0, 52, { la: -8, fa: 188, arm: 'closed' }),
    K(-10, 50, { arm: 'closed' }),
    K(-25, 50, { la: -50, arm: 'raise-left' })] });
  def('exhibe-567', { in: 0, out: 0, keys: () => [
    K(-35, 50, { la: -60, fa: 290, fs: 'cw', arm: 'raise-left' }),
    K(-20, 48, { la: -40, fa: 70, fs: 'cw', arm: 'raise-left' }),
    K(0, 46, { fs: 'cw', arm: 'closed' })] });
  def('sacala-123', { in: 0, out: 0, abs: true, keys: () => R3('right-right', [
    [[-18, 6, -75], [22, -12, -95]],
    [[-18, 6, -80], [16, -34, -90]],
    [[-18, 6, -85], [8, -54, -90]]]) });
  def('sacala-567', { in: 0, out: 0, abs: true, keys: () => R3('raise-right', [
    [[-18, 6, -85], [8, -44, 20, 'cw']],
    [[-18, 6, -80], [18, -20, 110, 'cw']],
    [[-18, 6, -75], [26, -2, 262, 'cw'], 'closed']]) });
  def('paseo-123', { in: 0, out: 0, abs: true, keys: () => [
    K(-50, 40, { la: -85, fa: 215, arm: 'open' }),
    K(-110, 40, { la: -90, fa: 190, arm: 'open' }),
    K(-165, 40, { la: -95, fa: 120, arm: 'open' })] });
  def('paseo-567', { in: 0, out: 0, abs: true, keys: () => [
    K(-120, 40, { la: -90, fa: -30, arm: 'open' }),
    K(-60, 40, { la: -88, fa: -10, arm: 'open' }),
    K(0, 40, { la: -80, fa: -100, arm: 'closed' })] });
  def('rollin-123', { keys: () => [
    K(180, 70, { fa: 40, fs: 'cw', arm: 'open' }),
    K(180, 44, { fa: 130, fs: 'cw', arm: 'open' }),
    K(185, 24, { fa: 185, arm: 'wrap' })] });
  def('rollout-567', { keys: () => [
    K(180, 44, { fa: 120, fs: 'ccw', arm: 'open' }),
    K(180, 70, { fa: 30, fs: 'ccw', arm: 'open' }),
    K(180, 84, { arm: 'open' })] });
  def('cocaout-567', { out: 0, keys: () => [
    K(140, 40, { fa: 60, fs: 'ccw', arm: 'raise-left' }),
    K(60, 44, { fa: -100, fs: 'ccw', arm: 'raise-left' }),
    K(0, 44, { fs: 'ccw', arm: 'closed' })] });
  def('orbitcw-567', { keys: () => [
    K(330, 40, { la: 270, fa: 90, arm: 'two-up-own' }),
    K(70, 34, { la: 270, fa: 180, arm: 'two-up-own' }),
    K(170, 34, { la: 270, fa: 268, arm: 'front' })] });
  def('orbitccw-123', { in: 0, out: 0, keys: () => [
    K(-50, 40, { la: -90, fa: 200, arm: 'open' }),
    K(-120, 40, { la: -90, fa: 150, arm: 'open' }),
    K(-180, 36, { la: -90, fa: 90, arm: 'open' })] });
  def('orbitccw-567', { in: 0, out: 180, keys: () => [
    K(-230, 34, { la: -90, fa: 20, arm: 'behind' }),
    K(-262, 32, { la: -90, fa: -40, arm: 'behind' }),
    K(-270, 30, { la: -90, fa: -90, arm: 'behind' })] });
  const walkHalf = () => [
    K(60, 30, { arm: 'two-hands' }), K(120, 30, { arm: 'two-hands' }), K(180, 30, { arm: 'two-hands' })];
  def('walk-123', { in: 0, out: 180, keys: walkHalf });
  def('walk-567', { in: 0, out: 180, keys: walkHalf });

  // ---- Hammerlock / right-to-right entries (follower walks out and round, no net swap / swap) ----
  const hammer123 = (a0, a1) => () => [
    K(184, 82, { la: 190, fa: 0, arm: a0 }),
    K(210, 60, { la: 210, fa: 150, fs: 'cw', arm: a1 }),
    K(235, 48, { la: 232, fa: 330, fs: 'cw', arm: a1 })];
  def('hammer-123', { keys: hammer123('two-hands', 'hammer-up') });
  def('hammerR-123', { keys: hammer123('crossed', 'hammer-up') });
  def('hammerwalk-567', { keys: () => [
    K(225, 46, { la: 225, fa: 120, fs: 'cw', arm: 'hammer-up' }),
    K(200, 44, { fa: 260, fs: 'cw', arm: 'hammerlock' }),
    K(180, 46, { fs: 'cw', arm: 'hammerlock' })] });
  const dedo123 = (a0, a1) => () => [
    K(184, 82, { la: 190, fa: 0, arm: a0 }),
    K(215, 60, { fa: 150, fs: 'cw', arm: a1 }),
    K(260, 50, { fa: 330, fs: 'cw', arm: a1 })];
  const dedo567 = (a0, a1) => () => [
    K(300, 52, { fa: 120, fs: 'cw', arm: a1 }),
    K(335, 62, { fa: 150, arm: a0 }),
    K(360, 76, { arm: a0 })];
  def('dedo-123', { keys: dedo123('right-right', 'raise-right') });
  def('dedowalk-567', { out: 0, keys: dedo567('right-right', 'raise-right') });
  def('dedoX-123', { keys: dedo123('crossed', 'two-up') });
  def('dedowalkX-567', { out: 0, keys: dedo567('crossed', 'two-up') });

  // ---- Shadow positions (both face the centre) ----
  def('shadowin-123', { abs: true, out: 0, keys: () => R3('shadow', [
    [[30, 4, 190], [-34, 0, -10], 'right-right'],
    [[14, 14, 230], [-10, -8, -60], 'crossed'],
    [[-8, 16, 268], [8, -10, -90]]]) });
  def('shadow-567', { abs: true, in: 0, out: 0, keys: () => R3('shadow', [
    [[2, 16, 270], [-2, -10, -90]], [[10, 16, 272], [-10, -10, -92]], [[12, 16, 270], [-12, -10, -90]]]) });
  def('shadow-123', { abs: true, in: 0, out: 0, keys: () => R3('shadow', [
    [[-2, 16, 270], [2, -10, -90]], [[-10, 16, 268], [10, -10, -88]], [[-12, 16, 270], [12, -10, -90]]]) });
  def('shadowout-123', { abs: true, in: 0, out: 0, keys: () => [
    ...R3('raise-right', [[[0, 16, 270], [0, -10, -90]], [[-14, 10, 300], [12, -6, -170, 'ccw']]]),
    K(0, 70, { arm: 'right-right' })] });
  def('frontin-567', { abs: true, in: 0, out: 0, keys: () => R3('front', [
    [[-20, -4, -40], [20, 6, 200], 'right-right'],
    [[-4, -12, -80], [8, 12, 230], 'crossed'],
    [[4, -14, -90], [-2, 14, 268]]]) });
  def('frontrock-123', { abs: true, in: 0, out: 0, keys: () => R3('front', [
    [[10, -14, -90], [-10, 14, 270]], [[14, -14, -90], [-14, 14, 270]], [[8, -14, -90], [-8, 14, 270]]]) });
  def('frontrock-567', { abs: true, in: 0, out: 0, keys: () => R3('front', [
    [[-2, -14, -90], [0, 14, 270]], [[-6, -14, -90], [-10, 12, 270]], [[-4, -14, -90], [-22, 8, 275]]]) });
  def('around-123', { abs: true, in: 0, out: 180, keys: () => R3('two-up', [
    [[0, 0, -90], [-30, 6, 300, 'cw']],
    [[0, 0, -85], [-30, -24, 80, 'cw']],
    [[0, 0, -80], [-8, -40, 220, 'cw']]]) });

  // ---- Leader's own turns ----
  def('alarde-567', { out: 0, keys: () => [
    K(170, 56, { arm: 'alarde' }),
    K(95, 34, { la: 95, ls: 'ccw', fa: -10, arm: 'alarde' }),
    K(0, 74, { ls: 'ccw', fs: 'cw', arm: 'open' })] });
  def('alardeshort-567', { in: 0, out: 0, keys: () => [
    K(0, 56, { la: -30, arm: 'alarde' }),
    K(0, 44, { la: -60, fa: -120, arm: 'alarde' }),
    K(0, 38, { la: -75, fa: -105, arm: 'free' })] });
  const hook = (arm) => () => [
    K(0, 62, { la: 120, ls: 'cw', arm }),
    K(0, 52, { la: 250, ls: 'cw', arm }),
    K(0, 46, { ls: 'cw', arm: 'closed' })];
  def('hook-567', { in: 0, out: 0, keys: hook('behind') });
  def('hookup-567', { in: 0, out: 0, keys: hook('two-up-own') });
  const under = () => [
    K(0, 56, { la: 120, ls: 'cw', arm: 'raise-own' }),
    K(0, 60, { la: 250, ls: 'cw', arm: 'raise-own' }),
    K(0, 70, { ls: 'cw', arm: 'open' })];
  def('under-123', { in: 0, out: 0, keys: under });
  def('under-567', { in: 0, out: 0, keys: under });
  def('prima-123', { keys: () => [
    K(180, 94, { la: 195, fa: -15, arm: 'open' }),
    K(180, 78, { arm: 'open' }),
    K(188, 38, { arm: 'closed-up' })] });
  def('prima-567', { out: 0, keys: () => [
    K(250, 38, { arm: 'closed-up' }), K(310, 38, { arm: 'closed-up' }), K(360, 40, { arm: 'closed-up' })] });

  // ---- Partner changes. `west` = follower currently stands on the -x (Guapea) side of her slot. ----
  const arrive = (west, armEnd) => (west
    ? [{ l: P(-137, 0, 200), f: P(-46, 4, -18), arm: 'free' },
       { l: P(-105, -8, 285), f: P(-44, 0, -80), arm: 'free' },
       K(-12, 46, { cx: -30, arm: armEnd })]
    : [{ l: P(-120, 0, 0), f: P(36, 2, 195), arm: 'free' },
       { l: P(-70, -8, 0), f: P(33, 3, 200), arm: 'free' },
       K(-8, 46, { cx: 8, arm: armEnd })]);
  def('dame-123', { abs: true, out: 0, travel: { t0: -0.4, t1: 2, shift: 1 }, keys: (c) => arrive(c.west, 'closed') });
  // Directo: on to the next follower and straight into Guapea with her, no Dile Que No.
  def('directo-123', { abs: true, out: 180, travel: { t0: -0.4, t1: 2, shift: 1 }, keys: () => [
    { l: P(-120, -30, 0), f: P(-47, 0, -18), arm: 'free' },
    { l: P(-10, -40, 60), f: P(-45, 0, -8), arm: 'free' },
    K(180, 86, { arm: 'open' })] });
  def('dame2-123', { abs: true, out: 0, travel: { t0: -0.4, t1: 2, shift: 2 }, keys: (c) => arrive(c.west, 'closed') });
  def('cruz-123', { abs: true, out: 0, travel: { t0: -0.4, t1: 2, shift: 2, cross: true }, keys: (c) => arrive(c.west, 'closed') });
  def('scatter-123', { abs: true, out: 0, travel: { t0: -0.4, t1: 2, shift: 1, random: true, cross: true }, keys: (c) => arrive(c.west, 'closed') });
  def('release-567', { abs: true, out: 0, travel: { t0: -0.8, t1: 2, shift: 1 }, keys: (c) => arrive(c.west, 'closed') });
  def('releaseclap-567', { abs: true, out: 0, travel: { t0: -0.8, t1: 2, shift: 1 }, keys: (c) => arrive(c.west, 'clap-mid') });
  def('tarro-123', { abs: true, in: 0, out: 0, travel: { t0: 0, t1: 2, shift: 1 }, keys: () => [
    K(0, 50, { arm: 'raise-left' }), K(0, 46, { arm: 'free' }), K(0, 46, { arm: 'closed' })] });
  def('tocenter-567', { abs: true, in: 0, out: 0, keys: () => R3('free', [
    [[-40, -20, -60], [36, 2, 190]], [[-30, -70, -90], [36, 4, 190]], [[-24, -108, -90], [36, 4, 190], 'arms-out']]) });
  def('skate-123', { abs: true, in: 0, out: 0, keys: () => R3('arms-out', [
    [[-16, -108, -90], [40, 6, 200]], [[-6, -108, -90], [38, 4, 195]], [[-2, -108, -90], [36, 4, 190]]]) });
  def('skate-567', { abs: true, in: 0, out: 0, keys: () => R3('arms-out', [
    [[-12, -108, -90], [36, 0, 190]], [[-24, -108, -90], [38, 4, 195]], [[-28, -108, -90], [36, 4, 190]]]) });

  // ---- Claps & group calls ----
  const clap1 = (mode, crouch) => () => [
    K(180, 92, { la: 250, fa: -70, arm: mode, lc: crouch, fc: crouch }),
    K(180, 90, { la: 215, fa: -35, arm: 'free', lc: crouch * 0.3, fc: crouch * 0.3 }),
    K(180, 86, { arm: 'open' })];
  def('fly-123', { abs: true, keys: clap1('clap-high', 0) });
  def('linea-123', { abs: true, keys: clap1('clap-mid', 0.15) });
  def('rolin-123', { abs: true, keys: clap1('clap-low', 1) });
  def('tres-123', { abs: true, keys: () => [
    K(180, 90, { la: 250, fa: -70, arm: 'clap-high' }),
    K(180, 90, { la: 250, fa: -70, arm: 'clap-mid', lc: 0.2, fc: 0.2 }),
    K(180, 90, { la: 250, fa: -70, arm: 'clap-low', lc: 1, fc: 1 })] });
  def('clap7-567', { abs: true, keys: () => [
    K(180, 64, { arm: 'palm' }),
    K(180, 78, { la: 225, fa: -45, arm: 'free' }),
    K(180, 86, { la: 265, fa: -80, arm: 'clap-mid' })] });
  def('inout-123', { abs: true, in: 0, out: 0, keys: () => R3('free', [
    [[-30, -14, -90], [30, 8, -90]], [[-30, -34, -90], [30, 16, -90]], [[-30, -30, -90], [30, 14, -90]]]) });
  def('outin-567', { abs: true, in: 0, out: 0, keys: () => R3('free', [
    [[-30, -8, -90], [30, -10, -90]], [[-28, 8, -80], [30, -28, -90]], [[-28, 4, -60], [30, -6, -120]]]) });
  def('flor-123', { abs: true, in: 0, out: 0, keys: () => R3('arms-out', [
    [[-30, -30, -90, '', 0.3], [30, 8, -90], 'arms-out'],
    [[-30, -60, -90, '', 0.7], [30, 16, -90], 'center-up'],
    [[-30, -56, -90, '', 0.4], [30, 14, -90], 'center-up']]) });
  def('flor-567', { abs: true, in: 0, out: 0, keys: () => R3('arms-out', [
    [[-30, -20, -90], [30, -30, -90, '', 0.3], 'center-up'],
    [[-30, 6, -90], [30, -60, -90, '', 0.7], 'arms-out'],
    [[-30, 4, -90], [30, -56, -90, '', 0.4], 'arms-out']]) });
  def('centerclap-567', { abs: true, in: 0, out: 0, keys: () => R3('free', [
    [[-44, 6, -40], [36, 0, 190]], [[-30, -30, -90], [36, 2, 190]], [[-30, -34, -90], [36, 2, 190], 'clap-mid']]) });
  def('spinout-123', { abs: true, in: 0, out: 0, keys: () => R3('free', [
    [[-34, -12, -200, 'ccw'], [36, 6, 200]],
    [[-40, 4, -330, 'ccw'], [30, -26, 270]],
    [[-44, 4, 0, 'ccw'], [30, -30, 270], 'clap-mid']]) });

  const BEAT_T = [0, 1, 2, 4, 5, 6]; // beats 1,2,3,5,6,7 inside an 8-count bar
  const L_FEET = ['L', 'R', 'L', 'R', 'L', 'R'];
  const F_FEET = ['R', 'L', 'R', 'L', 'R', 'L'];

  const rotKey = (k, R) => {
    if (!R) return k;
    const one = (p) => ({ ...p, x: -p.x, y: -p.y, a: p.a + 180 });
    return { l: one(k.l), f: one(k.f), arm: k.arm };
  };

  // Chain block ids (one per half-bar) into a keyframe list plus travel windows.
  function chainBlocks(names) {
    const list = names.slice();
    if (list.length % 2) list.push('stay');
    const T = (list.length / 2) * 8;
    const keys = [];
    const windows = [];
    let phiNow = null;
    let drift = 0;
    let lastKey = null;
    list.forEach((nm, hi) => {
      const base = Math.floor(hi / 2) * 8 + (hi % 2 ? 4 : 0);
      const blk = BLOCKS[nm];
      let made;
      if (!blk) {
        // 'stay' or an unknown id: hold the current position, stepping in place.
        // 'freeze': hold it without moving at all (Rojo / Foto).
        const src = lastKey || BLOCKS['guapea-123'].keys({})[2];
        const still = nm === 'freeze';
        made = [0, 1, 2].map(() => ({ l: { ...src.l, turn: '', still }, f: { ...src.f, turn: '', still }, arm: src.arm }));
      } else {
        const start = phiNow === null ? blk.in : phiNow;
        const R = blk.abs ? 0 : Math.round(wrap180(start - blk.in) / 180) * 180;
        const west = Math.abs(wrap180(start - 180)) < 90;
        made = blk.keys({ west }).map((k) => rotKey(k, R));
        phiNow = blk.out + R;
        if (blk.drift) drift = blk.drift;
        if (blk.travel) {
          const from = mod(base - 2, T);
          windows.push({ from, t0: Math.max(0, base + blk.travel.t0), t1: base + blk.travel.t1, shift: blk.travel.shift, cross: !!blk.travel.cross, random: !!blk.travel.random });
        }
      }
      made.forEach((k, i) => keys.push({ ...k, t: base + i }));
      lastKey = made[2];
    });
    return { keys, T, windows, drift };
  }

  function compilePattern(id, def) {
    const keys = def.keys.map((k) => {
      const bi = BEAT_T.indexOf(k.t % 8);
      const one = (p, feet) => ({ x: p.x * POS_SCALE, y: p.y * POS_SCALE, a: p.a, turn: p.turn || '', c: p.c || 0, foot: feet[bi], still: !!p.still });
      return { t: k.t, arm: k.arm || 'open', l: one(k.l, L_FEET), f: one(k.f, F_FEET) };
    });
    const n = keys.length;
    const T = def.T;
    const first = keys[0];
    const last = keys[n - 1];
    const jump = (w) => Math.hypot(last[w].x - first[w].x, last[w].y - first[w].y);
    const pat = {
      id, label: def.label, keys, n, T,
      numBars: T / 8,
      windows: def.windows || [],
      drift: (def.drift || 0) * POS_SCALE,
      // A pattern that does not end where it starts fades back to its start pose instead of sliding.
      // (A follower who merely walks back to her place, as in Flor, is not a reset: she just walks.)
      resetF: jump('f') > 34 && (jump('l') > 34 || jump('f') > 60),
      resetL: jump('l') > 34,
      loopDelta: { l: 0, f: 0 },
      plants: { l: [], f: [] },
      mk: { l: [], f: [] },
      orbit: []
    };
    ['l', 'f'].forEach((w) => {
      for (let i = 1; i < n; i++) keys[i][w].a = unwrapAngle(keys[i][w].a, keys[i - 1][w].a, keys[i][w].turn);
      pat.loopDelta[w] = unwrapAngle(first[w].a, last[w].a, first[w].turn) - first[w].a;
    });
    pat.reset = pat.resetF;
    // Motion keys = the step keys plus a "hold" one beat after every 3 and 7: salsa pauses on 4 and 8,
    // so the body only eases a little toward the next step there instead of gliding straight through.
    ['l', 'f'].forEach((w) => {
      const cyc = !(w === 'l' ? pat.resetL : pat.resetF);
      const mk = [];
      for (let i = 0; i < n; i++) {
        const k = keyVal(pat, w, i, false);
        mk.push(k);
        const nx = i < n - 1 ? keyVal(pat, w, i + 1, false) : cyc ? keyVal(pat, w, n, true) : null;
        if (nx && nx.t - k.t > 1.5) {
          mk.push({ t: k.t + 1, x: lerp(k.x, nx.x, HOLD_FRAC), y: lerp(k.y, nx.y, HOLD_FRAC), a: lerp(k.a, nx.a, HOLD_FRAC), c: lerp(k.c, nx.c, HOLD_FRAC) });
        }
      }
      pat.mk[w] = mk;
    });
    // Segments where the straight line between two keys would take the partners through each other
    // (a badly matched chain, or a big change of side in one step): there they circle round each other.
    const bothCyc = !pat.resetF && !pat.resetL;
    for (let i = 0; i < n; i++) {
      pat.orbit.push(null);
      if (i === n - 1 && !bothCyc) continue;
      const a = keys[i];
      const b = keys[(i + 1) % n];
      const ax = a.f.x - a.l.x;
      const ay = a.f.y - a.l.y;
      const bx = b.f.x - b.l.x;
      const by = b.f.y - b.l.y;
      const dx = bx - ax;
      const dy = by - ay;
      const len2 = dx * dx + dy * dy;
      if (len2 < 1) continue;
      const sMin = clamp01(-(ax * dx + ay * dy) / len2);
      const dMin = Math.hypot(ax + dx * sMin, ay + dy * sMin);
      const d0 = Math.hypot(ax, ay);
      const d1 = Math.hypot(bx, by);
      if (dMin < ORBIT_MIN && Math.min(d0, d1) > dMin + 4) {
        const phi0 = Math.atan2(ay, ax) / DEG;
        pat.orbit[i] = { ax, ay, dx, dy, len2, phi0, dphi: wrap180(Math.atan2(by, bx) / DEG - phi0), d0: Math.max(d0, ORBIT_MIN), d1: Math.max(d1, ORBIT_MIN) };
      }
    }
    ['l', 'f'].forEach((w) => { pat.plants[w] = buildPlants(pat, w); });
    return pat;
  }

  const HOLD_FRAC = 0.18; // how far the body has eased toward the next step by the end of count 4 / 8
  const ORBIT_MIN = 15;   // partners' centres never come closer than this while changing sides

  function mkVal(pat, w, idx, cyclic) {
    const mk = pat.mk[w];
    const m = mk.length;
    if (!cyclic) return mk[Math.max(0, Math.min(m - 1, idx))];
    const loops = Math.floor(idx / m);
    const k = mk[mod(idx, m)];
    return loops ? { t: k.t + loops * pat.T, x: k.x, y: k.y, a: k.a + loops * pat.loopDelta[w], c: k.c } : k;
  }

  // Key value with loop wrap-around (idx may be < 0 or >= n).
  function keyVal(pat, w, idx, cyclic) {
    if (!cyclic) {
      const k = pat.keys[Math.max(0, Math.min(pat.n - 1, idx))];
      return { t: k.t, x: k[w].x, y: k[w].y, a: k[w].a, c: k[w].c };
    }
    const loops = Math.floor(idx / pat.n);
    const k = pat.keys[mod(idx, pat.n)];
    return { t: k.t + loops * pat.T, x: k[w].x, y: k[w].y, a: k[w].a + loops * pat.loopDelta[w], c: k[w].c };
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
      return { x: k.x, y: k.y, a: k.a, c: k.c, spin: '' };
    }
    const reset = w === 'l' ? pat.resetL && !(hold && hold.wraps) : pat.resetF;
    const i = segIndex(pat, t);
    if (reset && i === pat.n - 1) {
      const k = t > pat.T - RESET_SWAP ? pat.keys[0][w] : pat.keys[pat.n - 1][w];
      return { x: k.x, y: k.y, a: k.a, c: k.c, spin: '' };
    }
    const cyc = !reset;
    const mk = pat.mk[w];
    let j = mk.length - 1;
    for (let k = 0; k < mk.length; k++) {
      if (mk[k].t <= t) j = k;
      else break;
    }
    const p0 = mkVal(pat, w, j - 1, cyc);
    const p1 = mkVal(pat, w, j, cyc);
    const p2 = mkVal(pat, w, j + 1, cyc);
    const p3 = mkVal(pat, w, j + 2, cyc);
    if (p2.t <= p1.t) return { x: p1.x, y: p1.y, a: p1.a, c: p1.c, spin: '' };
    const s = (t - p1.t) / (p2.t - p1.t);
    const nextKey = pat.keys[mod(i + 1, pat.n)][w];
    return {
      x: hermite(p0, p1, p2, p3, s, (p) => p.x),
      y: hermite(p0, p1, p2, p3, s, (p) => p.y),
      a: hermite(p0, p1, p2, p3, s, (p) => p.a),
      c: Math.max(0, lerp(p1.c, p2.c, smooth(s))),
      spin: s > 0.03 && s < 0.97 ? nextKey.turn : ''
    };
  }

  // Both dancers at pattern time t, kept from passing through each other on "orbit" segments.
  function samplePair(pat, t, hold) {
    const f = sampleWho(pat, 'f', t, null);
    const l = sampleWho(pat, 'l', t, hold);
    const ob = pat.orbit[segIndex(pat, t)];
    if (!ob || (hold && hold.busy(t))) return { l, f };
    const rx = f.x - l.x;
    const ry = f.y - l.y;
    const e = clamp01(((rx - ob.ax) * ob.dx + (ry - ob.ay) * ob.dy) / ob.len2);
    const ang = (ob.phi0 + ob.dphi * e) * DEG;
    const half = lerp(ob.d0, ob.d1, e) / 2;
    const cx = (l.x + f.x) / 2;
    const cy = (l.y + f.y) / 2;
    return {
      l: { ...l, x: cx - Math.cos(ang) * half, y: cy - Math.sin(ang) * half },
      f: { ...f, x: cx + Math.cos(ang) * half, y: cy + Math.sin(ang) * half }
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
        const pl = { t: k.t, foot, a: k.a, x: kx + mx - Math.sin(r) * side, y: ky + my + Math.cos(r) * side, still: pat.keys[i][w].still };
        // Frozen: the foot stays exactly where it last stood.
        if (pl.still) {
          for (let q = out.length - 1; q >= 0; q--) {
            if (out[q].foot !== foot) continue;
            pl.x = out[q].x + pat.drift * (pl.t - out[q].t);
            pl.y = out[q].y;
            break;
          }
        }
        out.push(pl);
      }
    });

    // The foot that takes the step after the pause (5 or 1) was last used two steps ago. If the body has
    // travelled on since, it is collected under the body on the pause (the tap on 4 / 8) instead of being dragged.
    const extra = [];
    for (let p = 1; p < out.length; p++) {
      const cur = out[p];
      if (cur.still || cur.t - out[p - 1].t < 1.5) continue;
      let same = null;
      for (let q = p - 1; q >= 0 && !same; q--) if (out[q].foot === cur.foot) same = out[q];
      if (!same || cur.t - same.t < 2.5) continue;
      const tc = cur.t - 1;
      const lp = Math.floor(tc / pat.T);
      if (!cyc && lp !== 0) continue;
      const b = sampleWho(pat, w, tc - lp * pat.T, null);
      const ba = (b.a + lp * pat.loopDelta[w]) * DEG;
      const side = cur.foot === 'L' ? -7 : 7;
      const x = b.x + pat.drift * tc - Math.sin(ba) * side;
      const y = b.y + Math.cos(ba) * side;
      if (Math.hypot(x - same.x, y - same.y) > 6) extra.push({ t: tc, foot: cur.foot, a: b.a + lp * pat.loopDelta[w], x, y, soft: true });
    }
    const all = out.concat(extra).sort((p, q) => p.t - q.t);

    // Two shoes never land on the same spot (after a pivot the plain side offset can put them there).
    const lastOf = { L: null, R: null };
    all.forEach((pl) => {
      const other = lastOf[pl.foot === 'L' ? 'R' : 'L'];
      if (other) {
        let ux = pl.x - other.x;
        let uy = pl.y - other.y;
        const d = Math.hypot(ux, uy);
        if (d < FOOT_GAP) {
          if (d < 0.5) {
            const sgn = pl.foot === 'L' ? -1 : 1;
            ux = -Math.sin(pl.a * DEG) * sgn;
            uy = Math.cos(pl.a * DEG) * sgn;
          } else {
            ux /= d;
            uy /= d;
          }
          pl.x = other.x + ux * FOOT_GAP;
          pl.y = other.y + uy * FOOT_GAP;
        }
      }
      lastOf[pl.foot] = pl;
    });
    return all;
  }

  const MAX_REACH = 24;    // how far from the hip a planted foot may trail
  const FOOT_GAP = 9;      // minimum distance between the two planted feet
  const SWING_LEAD = 0.5;  // beats before a step at which the foot leaves the floor

  // Feet (relative to the body frame), weight transfer and step glow at time t.
  function gait(pat, w, t, body) {
    const ev = pat.plants[w];
    const bx = body.x + pat.drift * t;
    const by = body.y;
    const r = body.a * DEG;
    const c = Math.cos(r);
    const s = Math.sin(r);
    const res = { hipShift: 0, bob: 0 };
    // Weight changes only on real steps, not on the collect / tap.
    let lastEv = null;
    let nextEv = null;
    for (let i = 0; i < ev.length; i++) {
      if (ev[i].soft || ev[i].still) continue;
      if (ev[i].t <= t) lastEv = ev[i];
      else { nextEv = ev[i]; break; }
    }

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
        const ts = Math.max(p0.t + 0.12, p1.t - SWING_LEAD);
        const u = clamp01((t - ts) / (p1.t - ts));
        const e = smooth(u);
        wx = lerp(p0.x, p1.x, e);
        wy = lerp(p0.y, p1.y, e);
        lift = p1.still ? 0 : Math.sin(Math.PI * u) * (p1.soft ? 3 : 5.5);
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
      // A long stride is taken with the trailing heel lifted and the hips a little lower, as people do;
      // only beyond that is the foot pulled along.
      const reach = Math.hypot(rx, ry - hy);
      if (reach > MAX_REACH) { rx *= MAX_REACH / reach; ry = hy + (ry - hy) * (MAX_REACH / reach); }
      const stretch = clamp01((Math.min(reach, MAX_REACH) - 14) / (MAX_REACH - 14));
      const glow = p0 && !p0.soft && !p0.still ? clamp01(1 - (t - p0.t) / 0.7) : 0;
      res[foot] = { x: rx, y: ry, z: lift + stretch * 2.5, glow };
      res.bob += lift * 0.12 + stretch * 3;
    });

    // The weight starts moving just before the step lands and has settled shortly after it,
    // well before the other foot lifts.
    const ref = nextEv && t > nextEv.t - 0.25 ? nextEv : lastEv;
    if (ref) {
      const sw = smooth((t - ref.t + 0.25) / 0.4);
      const wL = ref.foot === 'L' ? sw : 1 - sw;
      res.hipShift = (1 - 2 * wL) * 3;
    }
    return res;
  }

  const compiled = {};
  const CATEGORY_ANIM = {
    'basic': ['basic-123', 'basic-567'],
    'partner-change': ['dame-123', 'dqn-567'],
    'enchufla': ['enchufla-123', 'settle-567', 'dqn-123', 'dqn-567'],
    'turns': ['vacila-123', 'vacila-567', 'dqn-123', 'dqn-567'],
    'arm-lock': ['sombrero-123', 'hat-567', 'dqn-123', 'dqn-567'],
    'group-call': ['guapea-123', 'guapea-567']
  };

  function patternFromAnim(anim) {
    const key = anim.join('|');
    if (!compiled[key]) compiled[key] = compilePattern(key, chainBlocks(anim));
    return compiled[key];
  }

  // A figure is animated from its own block chain (fig.anim); only figures without one fall back
  // to a generic chain for their category, and say so under the canvas.
  function resolvePattern(fig) {
    const own = Array.isArray(fig.anim) && fig.anim.length ? fig.anim : null;
    const pat = patternFromAnim(own || CATEGORY_ANIM[fig.category] || CATEGORY_ANIM['group-call']);
    return {
      ...pat,
      base: pat,
      label: fig.name || 'Figure',
      isExact: !!own && fig.animExact !== false,
      note: !own
        ? 'No animation defined for this figure — showing a generic one for its category.'
        : fig.animExact === false
        ? 'Approximate animation — check the description and a video for the exact arm work.'
        : ''
    };
  }

  // ---- Partner changes: when leaders travel, and how far ----
  // from = time of the key whose pose the leader holds until he leaves (t0); t1 = arrival.
  function travelConfig(fig, pat) {
    return { windows: pat.windows, fake: false };
  }

  // Leader "hold" helper: stay on the key pose between `from` and `t0` (may wrap past the loop point).
  function makeHold(pat, cfg) {
    const spans = cfg.windows.map((wn) => {
      let keyIdx = 0;
      pat.keys.forEach((k, i) => { if (Math.abs(k.t - wn.from) < 0.01) keyIdx = i; });
      return { from: wn.from, t0: wn.t0, t1: wn.t1, keyIdx, wraps: wn.from > wn.t0 };
    });
    if (!spans.length) return null;
    const hold = {
      keyIdx: 0,
      wraps: spans.some((sp) => sp.wraps),
      // Leader is waiting to leave or on his way: his place in the couple frame means nothing then.
      busy(t) {
        return spans.some((sp) => (sp.wraps ? t >= sp.from || t < sp.t1 : t >= sp.from && t < sp.t1));
      },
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

  // ---- Who ends up with whom. Normal partner changes advance every leader by `shift` slots;
  // a "random" window (scatter calls) re-pairs everyone with a seeded shuffle where nobody keeps
  // their partner, different on every loop.
  const derangeCache = new Map();
  function derangement(seed) {
    if (!derangeCache.has(seed)) {
      if (derangeCache.size > 500) derangeCache.clear();
      derangeCache.set(seed, makeDerangement(seed));
    }
    return derangeCache.get(seed);
  }

  function makeDerangement(seed) {
    let x = (seed * 2654435761 + 12345) >>> 0;
    const rnd = () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; };
    for (let attempt = 0; attempt < 50; attempt++) {
      const d = [];
      for (let k = 0; k < RUEDA_N; k++) d.push(k);
      for (let k = RUEDA_N - 1; k > 0; k--) {
        const j = Math.floor(rnd() * (k + 1));
        const tmp = d[k]; d[k] = d[j]; d[j] = tmp;
      }
      if (d.every((v, k) => v !== k)) return d;
    }
    return [1, 2, 3, 0];
  }

  function windowShift(win, loop, wIdx, slot) {
    if (!win.random) return win.shift;
    const cur = mod(slot, RUEDA_N);
    const d = derangement(loop * 7 + wIdx + 1);
    return mod(d[cur] - cur, RUEDA_N) || 1;
  }

  function loopStartSlots(pat, loop) {
    if (!pat.slotCache) {
      const first = [];
      for (let i = 0; i < RUEDA_N; i++) first.push(i);
      pat.slotCache = [first];
    }
    const cache = pat.slotCache;
    const want = Math.max(0, loop);
    while (cache.length <= want) {
      const lp = cache.length - 1;
      cache.push(cache[lp].map((start) => {
        let slot = start;
        pat.windows.forEach((win, w) => { slot += windowShift(win, lp, w, slot); });
        return slot;
      }));
    }
    return cache[want];
  }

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
    const arm = sampleArm(pat, t);

    const pair = samplePair(pat, t, hold);
    const fLocal = pair.f;
    let lLocal = pair.l;
    // A pattern that snaps back to its start also takes its opening stance from that moment on.
    const swapped = t > T - RESET_SWAP;
    const fGait = gait(pat, 'f', swapped && pat.resetF ? 0 : t, fLocal);
    const lGait = gait(pat, 'l', swapped && pat.resetL && !(hold && hold.wraps) ? 0 : t, lLocal);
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
        a: local.a + rho / DEG,
        c: local.c || 0
      };
    };
    // Which follower slot leader i is at (before any window still in progress) at pattern time `time`.
    const startSlots = loopStartSlots(pat.base || pat, loop);
    const leaderSlot = (i, time) => {
      let slot = startSlots[i];
      for (let w = 0; w < cfg.windows.length; w++) {
        const cand = cfg.windows[w];
        const sh = windowShift(cand, loop, w, slot);
        if (time >= cand.t1) slot += sh;
        else if (time >= cand.t0) return { slot, win: cand, shift: sh };
        else break;
      }
      return { slot, win: null, shift: 0 };
    };
    const leaderWorld = (i, time) => {
      // Pure function of time so the travel trail can be sampled backwards.
      const st = leaderSlot(i, time);
      const wn = st.win;
      const slot = st.slot;
      const wnShift = st.shift;
      if (!wn) {
        let loc = sampleWho(pat, 'l', time, hold);
        if (cfg.fake) loc = fakeOffset(loc, time);
        return place(slot, loc);
      }
      const w = smooth((time - wn.t0) / (wn.t1 - wn.t0));
      const A = place(slot, leaderKeyAt(wn.from));
      const B = place(slot + wnShift, sampleWho(pat, 'l', wn.t1, null));
      let x;
      let y;
      if (wn.cross) {
        const dx = B.x - A.x;
        const dy = B.y - A.y;
        const len = Math.max(1, Math.hypot(dx, dy));
        // Everyone bears the same way, so paths that cross in the middle turn into a small roundabout.
        const side = 34 * Math.sin(Math.PI * w);
        x = lerp(A.x, B.x, w) - (dy / len) * side;
        y = lerp(A.y, B.y, w) + (dx / len) * side;
      } else {
        // Along the circle (counter-clockwise), dipping to the inside to pass.
        const thA = Math.atan2(A.y, A.x);
        let dTh = Math.atan2(B.y, B.x) - thA;
        while (dTh > 0.05) dTh -= Math.PI * 2;
        while (dTh < -Math.PI * 2) dTh += Math.PI * 2;
        const th = thA + dTh * w;
        const rad = lerp(Math.hypot(A.x, A.y), Math.hypot(B.x, B.y), w) - 24 * wnShift * Math.sin(Math.PI * w);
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
      const stNow = leaderSlot(i, t);
      const slotNow = stNow.slot + (stNow.win && winW >= 0.5 ? stNow.shift : 0);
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
    const crouch = (pose.c || 0) * 16;
    const hipZ = 43 * hgt - bob - crouch;
    const sl = -0.35 * hs;
    const Z = (z) => z * hgt - bob - crouch * 1.25;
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
      case 'palm': // Guapea: joined hand stays low, free palms tap
        join(midZ(skL.shL, skF.shR, 49), 'LL', 'FR');
        join(midZ(skL.shR, skF.shL, 58), 'LR', 'FL');
        break;
      case 'closed-up':
        join(midZ(skL.shL, skF.shR, Math.max(skL.headZ, skF.headZ) + 10), 'LL', 'FR');
        h.LR = pt(skF.pose, -2, -10, skF.shL.z - 8);
        h.FL = pt(skL.pose, 2, 13.5, skL.shR.z - 3);
        break;
      case 'right-right':
        join(midZ(skL.shR, skF.shR, 52), 'LR', 'FR');
        break;
      case 'raise-right':
        join(above(15), 'LR', 'FR');
        break;
      case 'hat-r':
        join(pt(skF.pose, -4, 10, skF.shR.z + 3), 'LR', 'FR');
        break;
      case 'alarde': // leader's right hand (her left) lifted over his own head
        join(pt(skL.pose, 0, 4, skL.headZ + 13), 'LR', 'FL');
        break;
      case 'raise-own': // joined left/right hand held over the leader's head while he turns under it
        join(pt(skL.pose, 2, -3, skL.headZ + 14), 'LL', 'FR');
        break;
      case 'two-up-own':
        join(pt(skL.pose, 2, -5, skL.headZ + 14), 'LL', 'FR');
        join(pt(skL.pose, 2, 5, skL.headZ + 13), 'LR', 'FL');
        break;
      case 'behind': // hand passed low behind the leader's back
        join(pt(skL.pose, -9, 0, 46), 'LL', 'FR');
        h.LR = pt(skL.pose, -8, 6, 46);
        break;
      case 'wrap': // Siete: her right arm wrapped across her waist, his right hand on her shoulder
        join(pt(skF.pose, 7, -6, 48), 'LL', 'FR');
        h.LR = pt(skF.pose, 0, 11, skF.shR.z + 1);
        break;
      case 'shadow': // follower in front, hands at her shoulders
        join(pt(skF.pose, 0, 12, skF.shR.z + 1), 'LR', 'FR');
        join(pt(skF.pose, 2, -12, 50), 'LL', 'FL');
        break;
      case 'front': // leader in front, her hands over his shoulders
        join(pt(skL.pose, -1, 12.5, skL.shR.z + 2), 'LR', 'FR');
        join(pt(skL.pose, -1, -12.5, skL.shL.z + 2), 'LL', 'FL');
        break;
      case 'arms-out': {
        const out = (sk, sgn) => pt(sk.pose, 3, sgn * 26, sk.shL.z + 1);
        h.LL = out(skL, -1); h.LR = out(skL, 1); h.FL = out(skF, -1); h.FR = out(skF, 1);
        break;
      }
      case 'clap-high':
      case 'clap-mid':
      case 'clap-low': {
        const clapAt = (sk) => {
          const z = mode === 'clap-high' ? sk.headZ + 12 : mode === 'clap-mid' ? sk.pelvis.z + 6 : Math.max(9, sk.pelvis.z - 16);
          return pt(sk.pose, mode === 'clap-high' ? 6 : 13, 0, z);
        };
        h.LL = clapAt(skL); h.LR = h.LL; h.FL = clapAt(skF); h.FR = h.FL;
        h.joins.push(h.LL, h.FL);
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

  // Arm IK for one side: where the elbow goes for a given hand target (clamped to arm's length).
  function solveArm(sk, isF, sh, sgn, want) {
    const armLen = isF ? 14.5 : 16;
    let hand = want;
    const full = vLen(vSub(hand, sh));
    if (full > armLen * 2) hand = vAdd(sh, vMul(vSub(hand, sh), (armLen * 2) / full));
    const out = pt({ x: 0, y: 0, a: sk.pose.a }, -0.25, sgn, 0);
    const back = pt({ x: 0, y: 0, a: sk.pose.a }, -1, 0, 0);
    // The elbow always leans out, a little back and down. One fixed direction: switching it by hand height
    // (as before) made the elbow jump every time a hand crossed shoulder level.
    const pole = v3(out.x * 0.9 + back.x * 0.25, out.y * 0.9 + back.y * 0.25, -0.45);
    return { hand, elbow: solveJoint(sh, hand, armLen, armLen, pole), armLen };
  }

  function drawScene(canvas, scene) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(260, Math.round(rect.width || 320));
    const h = Math.max(210, Math.round(rect.height || 255));
    // Rounded: at fractional pixel ratios the comparison never matched and the canvas was re-created every frame.
    const pw = Math.round(w * dpr);
    const ph = Math.round(h * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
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
        const arm = solveArm(sk, isF, sh, sgn, hands[side] || relaxedHands(sk)[side]);
        const target = arm.hand;
        const elbow = arm.elbow;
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

    // Nothing moved since the last frame (paused, camera untouched): keep the picture, skip the work.
    const cv = anim.canvas;
    const sig = [anim.tau, cam.viewMode, cam.ruedaMode, cam.yaw, cam.pitch, anim.rolePref, cv.clientWidth, cv.clientHeight, window.devicePixelRatio].join('|');
    if (sig === anim.drawnSig && anim.drawnFig === anim.fig && anim.drawnCanvas === cv) return;
    anim.drawnSig = sig;
    anim.drawnFig = anim.fig;
    anim.drawnCanvas = cv;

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
    blocks: BLOCKS,
    _internals: { buildScene, drawScene, patternFromAnim, cam, buildSkeleton, handsFor, solveArm }
  };
})();
