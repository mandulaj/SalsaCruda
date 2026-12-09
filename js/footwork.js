// Stage 2: Interactive 3D & Top-Down Animated Dancer Visualizer (Canvas + 3D Projection)
// Renders Leader (coral) and Follower (teal) with full 3D articulated feet, legs, hips, torso,
// head (with front/back orientation), spin-trail arcs, and high-visibility 3D overhead arm arches.
// Supports drag-to-rotate (360° orbit), vertical tilt, quick rotate buttons, and 3D / Top-Down toggle.
window.SalsaApp = window.SalsaApp || {};

(function () {
  const ARM_LABELS = {
    'closed': 'Closed embrace — L right hand on F back, L-left ↔ F-right',
    'open': 'Open Guapea — L-left ↔ F-right at waist height',
    'two-hands': 'Two-hand hold — both hands connected',
    'raise-left': '↑ OVERHEAD TURN — L-left & F-right arch HIGH above head!',
    'hat-drape': '↑ SOMBRERO HAT — Both arms lift overhead & drape over shoulders!',
    'free-spin': '↻ FREE SPIN — Hands release, solo turn with styling!',
    'hammerlock': '🔒 HAMMERLOCK — F right arm tucks behind back, L-left lifts high',
    'duck-under': '↓ DUCK UNDER — Leader dips head under raised left arm!',
    'center-up': '↑ AL MEDIO — Both dancers reach arms high to center'
  };

  function makeBeatFrames(b1, b2, b3, b5, b6, b7, defaultArm = 'open') {
    const withArm = (b) => ({ ...b, arm: b.arm || defaultArm });
    const f1 = withArm(b1);
    const f2 = withArm(b2);
    const f3 = withArm(b3);
    const f5 = withArm(b5);
    const f6 = withArm(b6);
    const f7 = withArm(b7);
    return {
      1: f1,
      2: f2,
      3: f3,
      4: { l: { ...f3.l, foot: '', spin: '' }, f: { ...f3.f, foot: '', spin: '' }, arm: f3.arm },
      5: f5,
      6: f6,
      7: f7,
      8: { l: { ...f7.l, foot: '', spin: '' }, f: { ...f7.f, foot: '', spin: '' }, arm: f7.arm }
    };
  }

  // Note: angles `a` are continuous/unwrapped in degrees (0 = facing +X right, +90 = CW down, -90 = CCW up, 180 = left)
  // so multi-beat spins always interpolate smoothly in the exact CW (+) or CCW (-) direction!
  const PATTERNS = {
    'paso-basico': {
      label: 'Cuban Basic (Closed Embrace)',
      bars: [
        makeBeatFrames(
          { l: { x: 112, y: 110, a: 0, foot: 'L' }, f: { x: 208, y: 110, a: 180, foot: 'R' } },
          { l: { x: 126, y: 110, a: 0, foot: 'R' }, f: { x: 194, y: 110, a: 180, foot: 'L' } },
          { l: { x: 132, y: 110, a: 0, foot: 'L' }, f: { x: 188, y: 110, a: 180, foot: 'R' } },
          { l: { x: 112, y: 115, a: 0, foot: 'R' }, f: { x: 208, y: 105, a: 180, foot: 'L' } },
          { l: { x: 126, y: 112, a: 0, foot: 'L' }, f: { x: 194, y: 108, a: 180, foot: 'R' } },
          { l: { x: 132, y: 110, a: 0, foot: 'R' }, f: { x: 188, y: 110, a: 180, foot: 'L' } },
          'closed'
        )
      ]
    },

    'guapea': {
      label: 'Guapea (Open Rueda Basic)',
      bars: [
        makeBeatFrames(
          { l: { x: 96, y: 126, a: -18, foot: 'L' }, f: { x: 224, y: 126, a: 198, foot: 'R' }, arm: 'open' },
          { l: { x: 116, y: 116, a: -8, foot: 'R' }, f: { x: 204, y: 116, a: 188, foot: 'L' }, arm: 'open' },
          { l: { x: 128, y: 110, a: 0, foot: 'L' }, f: { x: 192, y: 110, a: 180, foot: 'R' }, arm: 'open' },
          { l: { x: 140, y: 106, a: 0, foot: 'R' }, f: { x: 180, y: 106, a: 180, foot: 'L' }, arm: 'two-hands' },
          { l: { x: 128, y: 110, a: 0, foot: 'L' }, f: { x: 192, y: 110, a: 180, foot: 'R' }, arm: 'open' },
          { l: { x: 116, y: 114, a: -6, foot: 'R' }, f: { x: 204, y: 114, a: 186, foot: 'L' }, arm: 'open' },
          'open'
        )
      ]
    },

    'dile-que-no': {
      label: 'Dile Que No (Cross-Body Arc)',
      bars: [
        makeBeatFrames(
          { l: { x: 108, y: 122, a: -15, foot: 'L' }, f: { x: 204, y: 116, a: 180, foot: 'R' }, arm: 'closed' },
          { l: { x: 122, y: 132, a: -35, foot: 'R' }, f: { x: 196, y: 112, a: 180, foot: 'L' }, arm: 'closed' },
          { l: { x: 140, y: 146, a: -70, foot: 'L' }, f: { x: 184, y: 104, a: 170, foot: 'R' }, arm: 'closed' },
          { l: { x: 168, y: 144, a: -115, foot: 'R', spin: 'ccw' }, f: { x: 152, y: 84, a: 145, foot: 'L', spin: 'ccw' }, arm: 'closed' },
          { l: { x: 192, y: 128, a: -155, foot: 'L', spin: 'ccw' }, f: { x: 124, y: 92, a: 60, foot: 'R', spin: 'ccw' }, arm: 'open' },
          { l: { x: 204, y: 112, a: -180, foot: 'R' }, f: { x: 114, y: 112, a: 0, foot: 'L' }, arm: 'open' },
          'closed'
        )
      ]
    },

    'dile-que-si': {
      label: 'Dile Que Sí (Close & Rotate CW)',
      bars: [
        makeBeatFrames(
          { l: { x: 102, y: 122, a: -15, foot: 'L' }, f: { x: 218, y: 122, a: 195, foot: 'R' }, arm: 'open' },
          { l: { x: 120, y: 114, a: -5, foot: 'R' }, f: { x: 200, y: 114, a: 185, foot: 'L' }, arm: 'open' },
          { l: { x: 136, y: 108, a: 0, foot: 'L' }, f: { x: 182, y: 108, a: 180, foot: 'R' }, arm: 'closed' },
          { l: { x: 148, y: 96, a: 35, foot: 'R', spin: 'cw' }, f: { x: 176, y: 120, a: 215, foot: 'L', spin: 'cw' }, arm: 'closed' },
          { l: { x: 162, y: 94, a: 75, foot: 'L', spin: 'cw' }, f: { x: 162, y: 130, a: 255, foot: 'R', spin: 'cw' }, arm: 'closed' },
          { l: { x: 174, y: 102, a: 110, foot: 'R' }, f: { x: 148, y: 122, a: 290, foot: 'L' }, arm: 'closed' },
          'closed'
        )
      ]
    },

    'enchufla': {
      label: 'Enchufla (Overhead Left Turn & Swap)',
      bars: [
        makeBeatFrames(
          { l: { x: 130, y: 126, a: 10, foot: 'L' }, f: { x: 192, y: 100, a: 180, foot: 'R', spin: 'ccw' }, arm: 'raise-left' },
          { l: { x: 166, y: 134, a: -45, foot: 'R', spin: 'ccw' }, f: { x: 158, y: 84, a: 80, foot: 'L', spin: 'ccw' }, arm: 'raise-left' },
          { l: { x: 202, y: 116, a: -180, foot: 'L' }, f: { x: 118, y: 108, a: 0, foot: 'R', spin: 'ccw' }, arm: 'raise-left' },
          { l: { x: 182, y: 134, a: -135, foot: 'R' }, f: { x: 144, y: 92, a: 25, foot: 'L' }, arm: 'closed' },
          { l: { x: 144, y: 134, a: -65, foot: 'L' }, f: { x: 176, y: 96, a: 115, foot: 'R' }, arm: 'open' },
          { l: { x: 118, y: 112, a: 0, foot: 'R' }, f: { x: 202, y: 112, a: 180, foot: 'L' }, arm: 'open' },
          'open'
        )
      ]
    },

    'enchufla-doble': {
      label: 'Enchufla Doble (Two Overhead Turns)',
      bars: [
        makeBeatFrames(
          { l: { x: 132, y: 124, a: 10, foot: 'L' }, f: { x: 190, y: 102, a: 180, foot: 'R', spin: 'ccw' }, arm: 'raise-left' },
          { l: { x: 166, y: 132, a: -45, foot: 'R' }, f: { x: 158, y: 84, a: 80, foot: 'L', spin: 'ccw' }, arm: 'raise-left' },
          { l: { x: 202, y: 114, a: -180, foot: 'L' }, f: { x: 118, y: 110, a: 0, foot: 'R' }, arm: 'open' },
          { l: { x: 186, y: 112, a: -180, foot: 'R' }, f: { x: 134, y: 112, a: 0, foot: 'L' }, arm: 'two-hands' },
          { l: { x: 200, y: 114, a: -180, foot: 'L' }, f: { x: 120, y: 110, a: 0, foot: 'R' }, arm: 'open' },
          { l: { x: 208, y: 118, a: -180, foot: 'R' }, f: { x: 112, y: 108, a: 0, foot: 'L' }, arm: 'open' }
        ),
        makeBeatFrames(
          { l: { x: 188, y: 126, a: -170, foot: 'L' }, f: { x: 132, y: 100, a: 0, foot: 'R', spin: 'ccw' }, arm: 'raise-left' },
          { l: { x: 154, y: 132, a: -95, foot: 'R' }, f: { x: 164, y: 84, a: -100, foot: 'L', spin: 'ccw' }, arm: 'raise-left' },
          { l: { x: 118, y: 114, a: 0, foot: 'L' }, f: { x: 202, y: 110, a: -180, foot: 'R' }, arm: 'open' },
          { l: { x: 142, y: 132, a: -35, foot: 'R' }, f: { x: 178, y: 92, a: -160, foot: 'L' }, arm: 'closed' },
          { l: { x: 176, y: 130, a: -120, foot: 'L' }, f: { x: 144, y: 96, a: -70, foot: 'R' }, arm: 'open' },
          { l: { x: 202, y: 112, a: -180, foot: 'R' }, f: { x: 118, y: 112, a: 0, foot: 'L' }, arm: 'open' }
        )
      ]
    },

    'dame': {
      label: 'Dame (Release & Partner Switch)',
      bars: [
        makeBeatFrames(
          { l: { x: 104, y: 122, a: -15, foot: 'L' }, f: { x: 214, y: 122, a: 195, foot: 'R' }, arm: 'free-spin' },
          { l: { x: 130, y: 148, a: 20, foot: 'R' }, f: { x: 206, y: 114, a: 185, foot: 'L' }, arm: 'free-spin' },
          { l: { x: 168, y: 156, a: -55, foot: 'L' }, f: { x: 194, y: 108, a: 175, foot: 'R' }, arm: 'closed' },
          { l: { x: 188, y: 140, a: -115, foot: 'R' }, f: { x: 164, y: 90, a: 140, foot: 'L' }, arm: 'closed' },
          { l: { x: 202, y: 122, a: -160, foot: 'L' }, f: { x: 134, y: 96, a: 60, foot: 'R' }, arm: 'open' },
          { l: { x: 208, y: 110, a: -180, foot: 'R' }, f: { x: 118, y: 110, a: 0, foot: 'L' }, arm: 'open' }
        )
      ]
    },

    'vacilala': {
      label: 'Vacílala (Free 360° Clockwise Spin)',
      bars: [
        makeBeatFrames(
          { l: { x: 118, y: 116, a: 0, foot: 'L' }, f: { x: 206, y: 116, a: 180, foot: 'R' }, arm: 'open' },
          { l: { x: 132, y: 126, a: -20, foot: 'R' }, f: { x: 186, y: 104, a: 270, foot: 'L', spin: 'cw' }, arm: 'free-spin' },
          { l: { x: 148, y: 136, a: -55, foot: 'L' }, f: { x: 160, y: 88, a: 390, foot: 'R', spin: 'cw' }, arm: 'free-spin' },
          { l: { x: 170, y: 134, a: -110, foot: 'R' }, f: { x: 136, y: 90, a: 500, foot: 'L', spin: 'cw' }, arm: 'closed' },
          { l: { x: 192, y: 122, a: -155, foot: 'L' }, f: { x: 120, y: 102, a: 530, foot: 'R' }, arm: 'open' },
          { l: { x: 204, y: 112, a: -180, foot: 'R' }, f: { x: 116, y: 112, a: 360, foot: 'L' }, arm: 'open' }
        )
      ]
    },

    'vacila-con-ella': {
      label: 'Vacila con Ella (Both Free Spin 360° CW)',
      bars: [
        makeBeatFrames(
          { l: { x: 118, y: 116, a: 0, foot: 'L' }, f: { x: 206, y: 116, a: 180, foot: 'R' }, arm: 'open' },
          { l: { x: 134, y: 128, a: 120, foot: 'R', spin: 'cw' }, f: { x: 186, y: 104, a: 290, foot: 'L', spin: 'cw' }, arm: 'free-spin' },
          { l: { x: 154, y: 136, a: 240, foot: 'L', spin: 'cw' }, f: { x: 160, y: 88, a: 410, foot: 'R', spin: 'cw' }, arm: 'free-spin' },
          { l: { x: 176, y: 132, a: 360, foot: 'R', spin: 'cw' }, f: { x: 136, y: 90, a: 520, foot: 'L', spin: 'cw' }, arm: 'closed' },
          { l: { x: 194, y: 120, a: 480, foot: 'L' }, f: { x: 120, y: 102, a: 540, foot: 'R' }, arm: 'open' },
          { l: { x: 204, y: 112, a: 540, foot: 'R' }, f: { x: 116, y: 112, a: 360, foot: 'L' }, arm: 'open' }
        )
      ]
    },

    'exhibela': {
      label: 'Exhíbela (Overhead Right Turn)',
      bars: [
        makeBeatFrames(
          { l: { x: 114, y: 120, a: -10, foot: 'L' }, f: { x: 206, y: 114, a: 180, foot: 'R' }, arm: 'raise-left' },
          { l: { x: 132, y: 128, a: -25, foot: 'R' }, f: { x: 186, y: 102, a: 280, foot: 'L', spin: 'cw' }, arm: 'raise-left' },
          { l: { x: 148, y: 136, a: -55, foot: 'L' }, f: { x: 160, y: 88, a: 400, foot: 'R', spin: 'cw' }, arm: 'raise-left' },
          { l: { x: 170, y: 134, a: -110, foot: 'R' }, f: { x: 136, y: 92, a: 510, foot: 'L', spin: 'cw' }, arm: 'closed' },
          { l: { x: 192, y: 122, a: -155, foot: 'L' }, f: { x: 120, y: 104, a: 535, foot: 'R' }, arm: 'open' },
          { l: { x: 204, y: 112, a: -180, foot: 'R' }, f: { x: 116, y: 112, a: 360, foot: 'L' }, arm: 'open' }
        )
      ]
    },

    'sombrero': {
      label: 'Sombrero (Two-Hand Turn & Overhead Hat)',
      bars: [
        makeBeatFrames(
          { l: { x: 124, y: 118, a: 0, foot: 'L' }, f: { x: 198, y: 110, a: 180, foot: 'R' }, arm: 'two-hands' },
          { l: { x: 138, y: 126, a: -25, foot: 'R' }, f: { x: 178, y: 100, a: 290, foot: 'L', spin: 'cw' }, arm: 'hat-drape' },
          { l: { x: 152, y: 134, a: -60, foot: 'L' }, f: { x: 158, y: 92, a: 410, foot: 'R', spin: 'cw' }, arm: 'hat-drape' },
          { l: { x: 174, y: 132, a: -115, foot: 'R', spin: 'ccw' }, f: { x: 136, y: 94, a: 510, foot: 'L' }, arm: 'hat-drape' },
          { l: { x: 194, y: 120, a: -155, foot: 'L' }, f: { x: 120, y: 104, a: 535, foot: 'R' }, arm: 'open' },
          { l: { x: 204, y: 112, a: -180, foot: 'R' }, f: { x: 116, y: 112, a: 360, foot: 'L' }, arm: 'open' }
        )
      ]
    },

    'setenta': {
      label: 'Setenta (16-Count Hammerlock & Duck-Under)',
      bars: [
        makeBeatFrames(
          { l: { x: 122, y: 116, a: 0, foot: 'L' }, f: { x: 198, y: 110, a: 180, foot: 'R' }, arm: 'two-hands' },
          { l: { x: 136, y: 124, a: -15, foot: 'R' }, f: { x: 178, y: 102, a: 300, foot: 'L', spin: 'cw' }, arm: 'hammerlock' },
          { l: { x: 146, y: 126, a: -25, foot: 'L' }, f: { x: 172, y: 98, a: 540, foot: 'R', spin: 'cw' }, arm: 'hammerlock' },
          { l: { x: 162, y: 134, a: -95, foot: 'R', spin: 'ccw' }, f: { x: 164, y: 92, a: 510, foot: 'L' }, arm: 'duck-under' },
          { l: { x: 184, y: 126, a: -150, foot: 'L', spin: 'ccw' }, f: { x: 146, y: 94, a: 430, foot: 'R' }, arm: 'duck-under' },
          { l: { x: 198, y: 114, a: -180, foot: 'R' }, f: { x: 128, y: 106, a: 360, foot: 'L' }, arm: 'two-hands' }
        ),
        makeBeatFrames(
          { l: { x: 184, y: 126, a: -175, foot: 'L' }, f: { x: 140, y: 100, a: 360, foot: 'R', spin: 'ccw' }, arm: 'raise-left' },
          { l: { x: 156, y: 132, a: -100, foot: 'R' }, f: { x: 162, y: 84, a: 250, foot: 'L', spin: 'ccw' }, arm: 'raise-left' },
          { l: { x: 124, y: 116, a: 0, foot: 'L' }, f: { x: 196, y: 108, a: 180, foot: 'R' }, arm: 'open' },
          { l: { x: 148, y: 134, a: -45, foot: 'R' }, f: { x: 174, y: 92, a: 155, foot: 'L' }, arm: 'closed' },
          { l: { x: 180, y: 130, a: -125, foot: 'L' }, f: { x: 142, y: 96, a: 65, foot: 'R' }, arm: 'open' },
          { l: { x: 204, y: 112, a: -180, foot: 'R' }, f: { x: 118, y: 112, a: 0, foot: 'L' }, arm: 'open' }
        )
      ]
    },

    'coca-cola': {
      label: 'Coca-Cola (DQN + Inside Turn)',
      bars: [
        makeBeatFrames(
          { l: { x: 108, y: 122, a: -15, foot: 'L' }, f: { x: 204, y: 114, a: 180, foot: 'R' }, arm: 'closed' },
          { l: { x: 122, y: 132, a: -35, foot: 'R' }, f: { x: 194, y: 110, a: 180, foot: 'L' }, arm: 'closed' },
          { l: { x: 140, y: 144, a: -70, foot: 'L' }, f: { x: 180, y: 104, a: 180, foot: 'R' }, arm: 'closed' },
          { l: { x: 168, y: 142, a: -115, foot: 'R' }, f: { x: 154, y: 86, a: 280, foot: 'L', spin: 'cw' }, arm: 'raise-left' },
          { l: { x: 192, y: 126, a: -155, foot: 'L' }, f: { x: 128, y: 94, a: 410, foot: 'R', spin: 'cw' }, arm: 'raise-left' },
          { l: { x: 204, y: 112, a: -180, foot: 'R' }, f: { x: 116, y: 112, a: 360, foot: 'L' }, arm: 'open' }
        )
      ]
    },

    'cero': {
      label: 'Cero (360° Clockwise in Closed Hold)',
      bars: [
        makeBeatFrames(
          { l: { x: 136, y: 104, a: 30, foot: 'L', spin: 'cw' }, f: { x: 184, y: 116, a: 210, foot: 'R', spin: 'cw' } },
          { l: { x: 152, y: 92, a: 90, foot: 'R', spin: 'cw' }, f: { x: 168, y: 128, a: 270, foot: 'L', spin: 'cw' } },
          { l: { x: 174, y: 96, a: 155, foot: 'L', spin: 'cw' }, f: { x: 146, y: 124, a: 335, foot: 'R', spin: 'cw' } },
          { l: { x: 184, y: 118, a: 220, foot: 'R', spin: 'cw' }, f: { x: 136, y: 102, a: 400, foot: 'L', spin: 'cw' } },
          { l: { x: 164, y: 132, a: 295, foot: 'L', spin: 'cw' }, f: { x: 156, y: 88, a: 475, foot: 'R', spin: 'cw' } },
          { l: { x: 136, y: 112, a: 360, foot: 'R' }, f: { x: 184, y: 112, a: 540, foot: 'L' } },
          'closed'
        )
      ]
    },

    'cero-al-reves': {
      label: 'Cero al Revés (360° Counter-Clockwise)',
      bars: [
        makeBeatFrames(
          { l: { x: 136, y: 118, a: -35, foot: 'L', spin: 'ccw' }, f: { x: 184, y: 102, a: 145, foot: 'R', spin: 'ccw' } },
          { l: { x: 154, y: 130, a: -95, foot: 'R', spin: 'ccw' }, f: { x: 166, y: 90, a: 85, foot: 'L', spin: 'ccw' } },
          { l: { x: 176, y: 124, a: -155, foot: 'L', spin: 'ccw' }, f: { x: 144, y: 96, a: 25, foot: 'R', spin: 'ccw' } },
          { l: { x: 182, y: 102, a: -220, foot: 'R', spin: 'ccw' }, f: { x: 138, y: 118, a: -40, foot: 'L', spin: 'ccw' } },
          { l: { x: 162, y: 88, a: -295, foot: 'L', spin: 'ccw' }, f: { x: 158, y: 132, a: -115, foot: 'R', spin: 'ccw' } },
          { l: { x: 136, y: 110, a: -360, foot: 'R' }, f: { x: 184, y: 110, a: -180, foot: 'L' } },
          'closed'
        )
      ]
    },

    'arriba': {
      label: 'Arriba (Travel Along Circle)',
      bars: [
        makeBeatFrames(
          { l: { x: 94, y: 112, a: 0, foot: 'L' }, f: { x: 146, y: 112, a: 180, foot: 'R' } },
          { l: { x: 114, y: 110, a: 0, foot: 'R' }, f: { x: 166, y: 110, a: 180, foot: 'L' } },
          { l: { x: 134, y: 112, a: 0, foot: 'L' }, f: { x: 186, y: 112, a: 180, foot: 'R' } },
          { l: { x: 154, y: 110, a: 0, foot: 'R' }, f: { x: 206, y: 110, a: 180, foot: 'L' } },
          { l: { x: 174, y: 112, a: 0, foot: 'L' }, f: { x: 226, y: 112, a: 180, foot: 'R' } },
          { l: { x: 194, y: 110, a: 0, foot: 'R' }, f: { x: 246, y: 110, a: 180, foot: 'L' } },
          'closed'
        )
      ]
    },

    'al-medio': {
      label: 'Al Medio (Step to Center & Reach Up)',
      bars: [
        makeBeatFrames(
          { l: { x: 100, y: 140, a: -25, foot: 'L' }, f: { x: 220, y: 140, a: 205, foot: 'R' }, arm: 'open' },
          { l: { x: 114, y: 128, a: -35, foot: 'R' }, f: { x: 206, y: 128, a: 215, foot: 'L' }, arm: 'open' },
          { l: { x: 128, y: 112, a: -45, foot: 'L' }, f: { x: 192, y: 112, a: 225, foot: 'R' }, arm: 'center-up' },
          { l: { x: 144, y: 80, a: -70, foot: 'R' }, f: { x: 176, y: 80, a: 250, foot: 'L' }, arm: 'center-up' },
          { l: { x: 140, y: 88, a: -60, foot: 'L' }, f: { x: 180, y: 88, a: 240, foot: 'R' }, arm: 'center-up' },
          { l: { x: 120, y: 124, a: -25, foot: 'R' }, f: { x: 200, y: 124, a: 205, foot: 'L' }, arm: 'open' }
        )
      ]
    }
  };

  function resolvePattern(fig) {
    if (PATTERNS[fig.id]) {
      return { ...PATTERNS[fig.id], isExact: true };
    }
    const builds = fig.buildsOn || [];
    for (const pid of builds) {
      if (PATTERNS[pid]) {
        return {
          ...PATTERNS[pid],
          isExact: false,
          note: `Base motion: ${PATTERNS[pid].label} — check video for specific variations.`
        };
      }
    }
    const catMap = {
      'basic': 'paso-basico',
      'partner-change': 'dame',
      'enchufla': 'enchufla',
      'turns': 'vacilala',
      'arm-lock': 'sombrero',
      'group-call': 'al-medio'
    };
    const fallbackKey = catMap[fig.category] || 'guapea';
    return {
      ...PATTERNS[fallbackKey],
      isExact: false,
      note: `Base motion: ${PATTERNS[fallbackKey].label} — check video for specific arm work.`
    };
  }

  // ==================== 3D CAMERA & INTERACTIVE CANVAS ENGINE ====================
  const cam = {
    viewMode: '3d',
    ruedaMode: false, // false = 1 couple, true = 4 couples in Rueda circle
    yaw: 0.35,
    pitch: 0.44,
    defaultYaw: 0.35,
    defaultPitch3d: 0.44,
    defaultPitchTop: 1.50
  };

  const anim = {
    canvas: null,
    fig: null,
    rolePref: 'both',
    targetFrame: null,
    currentPose: null,
    rafId: null,
    dragging: false,
    lastPtrX: 0,
    lastPtrY: 0,
    lastBeat: 1,
    activeBeat: 1
  };

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function clonePose(frame) {
    return {
      l: { ...frame.l },
      f: { ...frame.f },
      arm: frame.arm
    };
  }

  function dancerPoint3D(pose, dx, dy, dz) {
    const rad = (pose.a * Math.PI) / 180;
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    return {
      x: (pose.x - 160) + dx * c - dy * s,
      y: (pose.y - 110) + dx * s + dy * c,
      z: dz
    };
  }

  function mid3D(p1, p2, bias = 0.5, zOverride) {
    return {
      x: p1.x + (p2.x - p1.x) * bias,
      y: p1.y + (p2.y - p1.y) * bias,
      z: zOverride !== undefined ? zOverride : p1.z + (p2.z - p1.z) * bias
    };
  }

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

    const camDist = cam.ruedaMode ? 575 : 375;
    const focal = Math.min(w, h) * (cam.ruedaMode ? 1.24 : 1.32);
    const scale = focal / Math.max(95, camDist - depth);

    return {
      sx: w * 0.5 + rx * scale,
      sy: h * (cam.ruedaMode ? 0.53 : 0.55) + camY * scale,
      depth,
      scale
    };
  }

  // Transform a local single-couple dancer pose (centered at 160,110) into Rueda slot angle `slotDeg` at radius `R`
  function transformToRuedaSlot(localPose, slotDeg, radius, scalePos = 0.68) {
    const rad = (slotDeg * Math.PI) / 180;
    const cx = Math.cos(rad) * radius;
    const cy = Math.sin(rad) * radius;
    // Tangent orientation: couple faces each other along the circle tangent, with -Y pointing inward to center
    const tangRad = rad + Math.PI / 2;
    const lx = (localPose.x - 160) * scalePos;
    const ly = (localPose.y - 110) * scalePos;
    const c = Math.cos(tangRad);
    const s = Math.sin(tangRad);
    return {
      x: 160 + cx + lx * c - ly * s,
      y: 110 + cy + lx * s + ly * c,
      a: localPose.a + slotDeg + 90,
      foot: localPose.foot,
      spin: localPose.spin || ''
    };
  }

  function getRuedaSwitchMode(fig) {
    if (!fig) return { shift: 0, crossCenter: false, fake: false };
    const id = fig.id;
    if (id === 'tarro') return { shift: 0, crossCenter: false, fake: true };
    if (id === 'la-cruz') return { shift: 2, crossCenter: true, fake: false };
    if (id === 'dame-dos') return { shift: 2, crossCenter: false, fake: false };
    if (
      id === 'dame' ||
      id === 'dame-una-con-una' ||
      id === 'enchufla-y-dame' ||
      id === 'prima' ||
      id === 'pelota' ||
      id === 'festival-de-pelotas' ||
      id === 'puente' ||
      id === 'trenza' ||
      id === 'chao' ||
      fig.category === 'partner-change'
    ) {
      return { shift: 1, crossCenter: false, fake: false };
    }
    return { shift: 0, crossCenter: false, fake: false };
  }

  // Build 4 couple poses arranged around the Rueda circle (with partner-change travel!)
  function buildRuedaCouples(basePose, fig, beat) {
    const R = 114;
    const sw = getRuedaSwitchMode(fig);
    const couples = [];

    // Progress of partner switch across beats 1..8 (0 at beat 1, 1 by beat 3..8)
    let switchProg = 0;
    if (sw.shift > 0) {
      if (beat === 1) switchProg = 0.15;
      else if (beat === 2) switchProg = 0.62;
      else switchProg = 1.0;
    } else if (sw.fake) {
      if (beat === 1) switchProg = 0.25;
      else if (beat === 2) switchProg = 0.55;
      else switchProg = 0.0;
    }

    for (let i = 0; i < 4; i++) {
      // Counter-clockwise slots: 0°, -90°, -180°, -270°
      const slotDeg = -i * 90;
      const targetSlot = (i + (sw.fake ? 1 : sw.shift)) % 4;
      const targetDeg = -targetSlot * 90;

      // Follower stays at her slot dancing her part
      const fPose = transformToRuedaSlot(basePose.f, slotDeg, R);

      // Leader either dances in slot i, OR travels CCW (or across center) to targetSlot!
      let lPose;
      let armMode = basePose.arm;
      if (sw.shift > 0 || sw.fake) {
        const startSlotPos = transformToRuedaSlot(basePose.l, slotDeg, R);
        const destSlotPos = transformToRuedaSlot(basePose.l, targetDeg, R);
        if (sw.crossCenter && switchProg < 1) {
          // Cut straight across the center of the circle
          lPose = {
            x: lerp(startSlotPos.x, destSlotPos.x, switchProg),
            y: lerp(startSlotPos.y, destSlotPos.y, switchProg),
            a: lerp(startSlotPos.a, destSlotPos.a, switchProg),
            foot: basePose.l.foot,
            spin: basePose.l.spin || ''
          };
          armMode = 'free-spin';
        } else {
          // Travel smoothly along an inner arc of the Rueda circle!
          const travelDeg = slotDeg - (sw.fake ? 90 : sw.shift * 90) * switchProg;
          const travelR = switchProg > 0 && switchProg < 1 ? R - 22 : R;
          lPose = transformToRuedaSlot(basePose.l, travelDeg, travelR);
          if (switchProg > 0 && switchProg < 0.95) {
            armMode = 'free-spin';
          }
        }
      } else {
        lPose = transformToRuedaSlot(basePose.l, slotDeg, R);
      }

      couples.push({
        index: i,
        isPrimary: i === 0,
        l: lPose,
        f: fPose,
        arm: armMode,
        slotDeg,
        targetDeg,
        showTravelArrow: sw.shift > 0 || sw.fake,
        crossCenter: sw.crossCenter,
        isFake: sw.fake
      });
    }

    // For partner-change figures where Leader i arrives at Follower (i+shift), pair hands with their NEW follower!
    if (sw.shift > 0 && switchProg >= 0.95) {
      return couples.map((c, i) => {
        const newPartner = couples[(i + sw.shift) % 4];
        return {
          ...c,
          fForHands: newPartner.f
        };
      });
    }
    return couples.map((c) => ({ ...c, fForHands: c.f }));
  }

  function buildSkeleton(pose, armMode, isLeader) {
    const duckZ = armMode === 'duck-under' && isLeader ? -18 : 0;
    const lStep = pose.foot === 'L';
    const rStep = pose.foot === 'R';

    return {
      footL: dancerPoint3D(pose, lStep ? 13 : -2, -7, lStep ? 4 : 0),
      footR: dancerPoint3D(pose, rStep ? 13 : -2, 7, rStep ? 4 : 0),
      kneeL: dancerPoint3D(pose, lStep ? 8 : 0, -7, 22 + duckZ * 0.3),
      kneeR: dancerPoint3D(pose, rStep ? 8 : 0, 7, 22 + duckZ * 0.3),
      hipL: dancerPoint3D(pose, 0, -6, 40 + duckZ * 0.5),
      hipR: dancerPoint3D(pose, 0, 6, 40 + duckZ * 0.5),
      pelvis: dancerPoint3D(pose, 0, 0, 41 + duckZ * 0.5),
      chest: dancerPoint3D(pose, 1, 0, 66 + duckZ),
      chestFront: dancerPoint3D(pose, 7, 0, 56 + duckZ),
      shL: dancerPoint3D(pose, 0, -14, 66 + duckZ),
      shR: dancerPoint3D(pose, 0, 14, 66 + duckZ),
      head: dancerPoint3D(pose, 2, 0, 81 + duckZ),
      nose: dancerPoint3D(pose, 12, 0, 81 + duckZ),
      hairBack: dancerPoint3D(pose, -7, 0, 82 + duckZ),
      floorFront: dancerPoint3D(pose, 22, 0, 1),
      floorCenter: dancerPoint3D(pose, 0, 0, 1),
      lStep,
      rStep,
      spin: pose.spin || ''
    };
  }

  function compute3DHands(skL, skF, poseL, poseF, armMode) {
    let lHandL = dancerPoint3D(poseL, 14, -18, 48);
    let lHandR = dancerPoint3D(poseL, 12, 18, 48);
    let fHandL = dancerPoint3D(poseF, 12, -18, 48);
    let fHandR = dancerPoint3D(poseF, 14, 18, 48);
    let elbowLiftL = -6;
    let elbowLiftR = -6;
    let fElbowLiftL = -6;
    let fElbowLiftR = -6;

    const joinedHands = [];
    let halo = null;
    let dropLine = null;

    if (armMode === 'open') {
      const j = mid3D(skL.shL, skF.shR, 0.5, 50);
      lHandL = j;
      fHandR = j;
      joinedHands.push({ ...j, high: false });
    } else if (armMode === 'two-hands') {
      const j1 = mid3D(skL.shL, skF.shR, 0.5, 52);
      const j2 = mid3D(skL.shR, skF.shL, 0.5, 52);
      lHandL = j1;
      fHandR = j1;
      lHandR = j2;
      fHandL = j2;
      joinedHands.push({ ...j1, high: false }, { ...j2, high: false });
    } else if (armMode === 'closed') {
      const j1 = mid3D(skL.shL, skF.shR, 0.5, 58);
      lHandL = j1;
      fHandR = j1;
      lHandR = dancerPoint3D(poseF, -6, -8, 60);
      fHandL = dancerPoint3D(poseL, -2, 12, 66);
      joinedHands.push({ ...j1, high: false });
    } else if (armMode === 'raise-left') {
      // Dramatic high overhead arch well above Follower's head (z = 118 vs head z = 81!)
      const hi = { x: skF.head.x, y: skF.head.y, z: 118 };
      lHandL = hi;
      fHandR = hi;
      elbowLiftL = 14;
      fElbowLiftR = 16;
      joinedHands.push({ ...hi, high: true });
      halo = { x: hi.x, y: hi.y, z: hi.z, r: 17 };
      dropLine = { top: hi, bottom: { x: skF.head.x, y: skF.head.y, z: 89 } };
    } else if (armMode === 'hat-drape') {
      // Both arms lift HIGH overhead (z = 112) and curve over Follower's shoulders
      const j1 = dancerPoint3D(poseF, -4, 14, 108);
      const j2 = dancerPoint3D(poseF, -4, -14, 108);
      lHandL = j1;
      fHandR = j1;
      lHandR = j2;
      fHandL = j2;
      elbowLiftL = 16;
      elbowLiftR = 16;
      fElbowLiftL = 14;
      fElbowLiftR = 14;
      joinedHands.push({ ...j1, high: true }, { ...j2, high: true });
      halo = { x: skF.head.x, y: skF.head.y, z: 110, r: 22 };
      dropLine = { top: { x: skF.head.x, y: skF.head.y, z: 110 }, bottom: { x: skF.head.x, y: skF.head.y, z: 89 } };
    } else if (armMode === 'hammerlock') {
      const back = dancerPoint3D(poseF, -13, 4, 44);
      lHandR = back;
      fHandR = back;
      const hi = mid3D(skL.shL, skF.shL, 0.5, 106);
      lHandL = hi;
      fHandL = hi;
      elbowLiftL = 12;
      fElbowLiftL = 12;
      joinedHands.push({ ...back, high: false }, { ...hi, high: true });
      halo = { x: hi.x, y: hi.y, z: hi.z, r: 14 };
    } else if (armMode === 'duck-under') {
      const overL = { x: skL.head.x, y: skL.head.y, z: 112 };
      lHandL = overL;
      fHandL = overL;
      elbowLiftL = 14;
      fElbowLiftL = 14;
      const back = dancerPoint3D(poseF, -10, 6, 46);
      lHandR = back;
      fHandR = back;
      joinedHands.push({ ...overL, high: true });
      halo = { x: overL.x, y: overL.y, z: 112, r: 19 };
      dropLine = { top: overL, bottom: { x: skL.head.x, y: skL.head.y, z: 72 } };
    } else if (armMode === 'free-spin') {
      lHandL = dancerPoint3D(poseL, 12, -24, 56);
      lHandR = dancerPoint3D(poseL, 12, 24, 56);
      fHandL = dancerPoint3D(poseF, 14, -26, 66);
      fHandR = dancerPoint3D(poseF, 14, 26, 66);
    } else if (armMode === 'center-up') {
      const cPt = { x: 0, y: -42, z: 114 };
      lHandL = mid3D(skL.shL, cPt, 0.65, 108);
      lHandR = mid3D(skL.shR, cPt, 0.65, 108);
      fHandL = mid3D(skF.shL, cPt, 0.65, 108);
      fHandR = mid3D(skF.shR, cPt, 0.65, 108);
      elbowLiftL = 12;
      elbowLiftR = 12;
      fElbowLiftL = 12;
      fElbowLiftR = 12;
      halo = { x: 0, y: -36, z: 112, r: 16 };
    }

    return {
      lHandL, lHandR, fHandL, fHandR,
      elbowLiftL, elbowLiftR, fElbowLiftL, fElbowLiftR,
      joinedHands, halo, dropLine
    };
  }

  function drawScene(canvas, pose, rolePref) {
    if (!canvas || !pose) return;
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
    ctx.scale(dpr, dpr);

    // Background gradient
    const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.55, 12, w * 0.5, h * 0.55, w * 0.68);
    bgGrad.addColorStop(0, '#27202b');
    bgGrad.addColorStop(1, '#141116');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // 1. Dance floor circle & axes on Z=0
    const floorR = cam.ruedaMode ? 172 : 92;
    ctx.strokeStyle = 'rgba(255, 245, 235, 0.1)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    const ringSteps = 48;
    for (let i = 0; i <= ringSteps; i++) {
      const ang = (i / ringSteps) * Math.PI * 2;
      const pt = project3D({ x: Math.cos(ang) * floorR, y: Math.sin(ang) * floorR, z: 0 }, w, h);
      if (i === 0) ctx.moveTo(pt.sx, pt.sy);
      else ctx.lineTo(pt.sx, pt.sy);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.025)';
    ctx.fill();
    ctx.stroke();

    // Inner Rueda ring guide
    if (cam.ruedaMode) {
      ctx.save();
      ctx.strokeStyle = 'rgba(244, 185, 66, 0.16)';
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      for (let i = 0; i <= ringSteps; i++) {
        const ang = (i / ringSteps) * Math.PI * 2;
        const pt = project3D({ x: Math.cos(ang) * 102, y: Math.sin(ang) * 102, z: 0 }, w, h);
        if (i === 0) ctx.moveTo(pt.sx, pt.sy);
        else ctx.lineTo(pt.sx, pt.sy);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }

    const ax1 = project3D({ x: -floorR, y: 0, z: 0 }, w, h);
    const ax2 = project3D({ x: floorR, y: 0, z: 0 }, w, h);
    const ay1 = project3D({ x: 0, y: -floorR, z: 0 }, w, h);
    const ay2 = project3D({ x: 0, y: floorR, z: 0 }, w, h);
    ctx.strokeStyle = 'rgba(255, 245, 235, 0.06)';
    ctx.beginPath();
    ctx.moveTo(ax1.sx, ax1.sy);
    ctx.lineTo(ax2.sx, ax2.sy);
    ctx.moveTo(ay1.sx, ay1.sy);
    ctx.lineTo(ay2.sx, ay2.sy);
    ctx.stroke();

    // Build list of couples to render (1 couple or 4-couple Rueda circle!)
    const couples = cam.ruedaMode
      ? buildRuedaCouples(pose, anim.fig, anim.activeBeat)
      : [{ index: 0, isPrimary: true, l: pose.l, f: pose.f, fForHands: pose.f, arm: pose.arm, showTravelArrow: false }];

    // Draw Rueda travel arrows on the floor for partner changes
    if (cam.ruedaMode && couples[0] && couples[0].showTravelArrow) {
      ctx.save();
      ctx.strokeStyle = couples[0].isFake ? 'rgba(244, 185, 66, 0.4)' : 'rgba(240, 90, 59, 0.6)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      couples.forEach((c) => {
        ctx.beginPath();
        if (c.crossCenter) {
          const sRad = (c.slotDeg * Math.PI) / 180;
          const eRad = (c.targetDeg * Math.PI) / 180;
          const p1 = project3D({ x: Math.cos(sRad) * 95, y: Math.sin(sRad) * 95, z: 1 }, w, h);
          const p2 = project3D({ x: Math.cos(eRad) * 95, y: Math.sin(eRad) * 95, z: 1 }, w, h);
          ctx.moveTo(p1.sx, p1.sy);
          ctx.lineTo(p2.sx, p2.sy);
        } else {
          const steps = 12;
          const startA = (c.slotDeg * Math.PI) / 180;
          const endA = (c.targetDeg * Math.PI) / 180;
          const diff = endA - startA;
          const ccwDiff = diff > 0 ? diff - Math.PI * 2 : diff;
          for (let s = 0; s <= steps; s++) {
            const ang = startA + (ccwDiff * s) / steps;
            const pt = project3D({ x: Math.cos(ang) * 92, y: Math.sin(ang) * 92, z: 1 }, w, h);
            if (s === 0) ctx.moveTo(pt.sx, pt.sy);
            else ctx.lineTo(pt.sx, pt.sy);
          }
        }
        ctx.stroke();
      });
      ctx.restore();
    }

    // Ground shadows + facing floor arrow + spin-trail ring!
    const drawFloorIndicators = (p, sk, color, alpha, highlightRing = false) => {
      const sp = project3D({ x: p.x - 160, y: p.y - 110, z: 0 }, w, h);
      ctx.save();
      ctx.globalAlpha = 0.28 * alpha;
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.ellipse(sp.sx, sp.sy, 18 * sp.scale, Math.max(5, 16 * sp.scale * Math.sin(cam.pitch)), 0, 0, Math.PI * 2);
      ctx.fill();

      if (highlightRing) {
        ctx.globalAlpha = 0.7;
        ctx.strokeStyle = '#f4b942';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(sp.sx, sp.sy, 22 * sp.scale, Math.max(7, 20 * sp.scale * Math.sin(cam.pitch)), 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      const fc = project3D(sk.floorCenter, w, h);
      const ff = project3D(sk.floorFront, w, h);
      ctx.globalAlpha = 0.65 * alpha;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(fc.sx, fc.sy);
      ctx.lineTo(ff.sx, ff.sy);
      ctx.stroke();

      if (sk.spin) {
        ctx.globalAlpha = 0.9 * alpha;
        ctx.strokeStyle = '#f4b942';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        const baseRad = (p.a * Math.PI) / 180;
        const arcSpan = Math.PI * 1.15;
        const startA = sk.spin === 'cw' ? baseRad - arcSpan : baseRad;
        const endA = sk.spin === 'cw' ? baseRad : baseRad + arcSpan;
        const steps = 18;
        let tipPt = null;
        for (let i = 0; i <= steps; i++) {
          const ang = startA + ((endA - startA) * i) / steps;
          const pt = project3D({
            x: (p.x - 160) + Math.cos(ang) * 24,
            y: (p.y - 110) + Math.sin(ang) * 24,
            z: 2
          }, w, h);
          if (i === 0) ctx.moveTo(pt.sx, pt.sy);
          else ctx.lineTo(pt.sx, pt.sy);
          if ((sk.spin === 'cw' && i === steps) || (sk.spin === 'ccw' && i === 0)) {
            tipPt = pt;
          }
        }
        ctx.stroke();
        if (tipPt) {
          ctx.fillStyle = '#f4b942';
          ctx.beginPath();
          ctx.arc(tipPt.sx, tipPt.sy, 3.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    };

    // Depth-sorted 3D draw commands
    const items = [];

    const addSeg = (p1, p2, color, width, alpha, glow = false) => {
      const a = project3D(p1, w, h);
      const b = project3D(p2, w, h);
      items.push({
        depth: (a.depth + b.depth) * 0.5,
        draw: () => {
          ctx.save();
          ctx.globalAlpha = alpha;
          if (glow) {
            ctx.shadowColor = '#f4b942';
            ctx.shadowBlur = 10;
          }
          ctx.strokeStyle = color;
          ctx.lineWidth = Math.max(1.6, width * ((a.scale + b.scale) * 0.5));
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy);
          ctx.stroke();
          ctx.restore();
        }
      });
    };

    const addShoe = (p, active, letter, strokeCol, alpha, showLetter = true) => {
      const sp = project3D(p, w, h);
      items.push({
        depth: sp.depth - 2,
        draw: () => {
          ctx.save();
          ctx.globalAlpha = alpha;
          const r = (active ? 7.0 : 5.4) * sp.scale;
          ctx.fillStyle = active ? '#f4b942' : '#251e26';
          ctx.strokeStyle = active ? '#fff' : strokeCol;
          ctx.lineWidth = active ? 2 : 1.5;
          ctx.beginPath();
          ctx.arc(sp.sx, sp.sy, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          if (showLetter) {
            ctx.fillStyle = active ? '#151215' : '#f7f3ee';
            ctx.font = `700 ${Math.max(8, Math.round(8.5 * sp.scale))}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(letter, sp.sx, sp.sy + 0.5);
          }
          ctx.restore();
        }
      });
    };

    const addDancer = (sk, handL, handR, elLiftL, elLiftR, colors, alpha, roleLabel, isFollower, isHiL, isHiR, showLabels) => {
      addShoe(sk.footL, sk.lStep, 'L', colors.primary, alpha, showLabels);
      addShoe(sk.footR, sk.rStep, 'R', colors.primary, alpha, showLabels);

      addSeg(sk.footL, sk.kneeL, colors.leg, 4.4, alpha);
      addSeg(sk.kneeL, sk.hipL, colors.leg, 5.2, alpha);
      addSeg(sk.footR, sk.kneeR, colors.leg, 4.4, alpha);
      addSeg(sk.kneeR, sk.hipR, colors.leg, 5.2, alpha);

      addSeg(sk.hipL, sk.hipR, colors.torso, 7.5, alpha);
      addSeg(sk.pelvis, sk.chest, colors.torso, 12.5, alpha);
      addSeg(sk.chest, sk.chestFront, '#fff', 3.4, alpha * 0.75);
      addSeg(sk.shL, sk.shR, colors.primary, 7.8, alpha);

      const elbowL = mid3D(sk.shL, handL, 0.5, (sk.shL.z + handL.z) * 0.5 + elLiftL);
      const elbowR = mid3D(sk.shR, handR, 0.5, (sk.shR.z + handR.z) * 0.5 + elLiftR);
      const colL = isHiL ? '#f4b942' : colors.arm;
      const colR = isHiR ? '#f4b942' : colors.arm;
      addSeg(sk.shL, elbowL, colL, isHiL ? 4.8 : 4.2, alpha, isHiL);
      addSeg(elbowL, handL, colL, isHiL ? 4.4 : 3.8, alpha, isHiL);
      addSeg(sk.shR, elbowR, colR, isHiR ? 4.8 : 4.2, alpha, isHiR);
      addSeg(elbowR, handR, colR, isHiR ? 4.4 : 3.8, alpha, isHiR);

      const spHead = project3D(sk.head, w, h);
      const spNose = project3D(sk.nose, w, h);
      const spBun = project3D(sk.hairBack, w, h);
      items.push({
        depth: spHead.depth + 2,
        draw: () => {
          ctx.save();
          ctx.globalAlpha = alpha;
          if (isFollower) {
            ctx.fillStyle = '#2d8a8a';
            ctx.beginPath();
            ctx.arc(spBun.sx, spBun.sy, 4.2 * spHead.scale, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = Math.max(2.2, 3 * spHead.scale);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(spHead.sx, spHead.sy);
          ctx.lineTo(spNose.sx, spNose.sy);
          ctx.stroke();

          const hr = 8.5 * spHead.scale;
          ctx.fillStyle = colors.headFill;
          ctx.strokeStyle = colors.primary;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(spHead.sx, spHead.sy, hr, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          if (showLabels) {
            const tag = sk.spin === 'cw' ? `${roleLabel} ↻` : sk.spin === 'ccw' ? `${roleLabel} ↺` : roleLabel;
            ctx.fillStyle = sk.spin ? '#f4b942' : colors.label;
            ctx.font = '700 10.5px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(tag, spHead.sx, spHead.sy - hr - 6);
          }
          ctx.restore();
        }
      });
    };

    // Render all couples (1 in solo mode, 4 in Rueda mode)
    couples.forEach((c) => {
      const skL = buildSkeleton(c.l, c.arm, true);
      const skF = buildSkeleton(c.f, c.arm, false);
      const skFHands = c.fForHands === c.f ? skF : buildSkeleton(c.fForHands, c.arm, false);
      const hands = compute3DHands(skL, skFHands, c.l, c.fForHands, c.arm);

      const baseScaleAlpha = c.isPrimary ? 1.0 : 0.68;
      const alphaL = (rolePref === 'follower' ? 0.30 : 1.0) * baseScaleAlpha;
      const alphaF = (rolePref === 'leader' ? 0.30 : 1.0) * baseScaleAlpha;
      const showLabels = !cam.ruedaMode || c.isPrimary;

      drawFloorIndicators(c.l, skL, '#f05a3b', alphaL, cam.ruedaMode && c.isPrimary);
      drawFloorIndicators(c.f, skF, '#45c4c4', alphaF, cam.ruedaMode && c.isPrimary);

      const isOverhead = c.arm === 'raise-left' || c.arm === 'hat-drape' || c.arm === 'duck-under' || c.arm === 'center-up';

      addDancer(
        skL,
        hands.lHandL,
        hands.lHandR,
        hands.elbowLiftL,
        hands.elbowLiftR,
        { primary: '#f05a3b', torso: '#9b3826', leg: '#7b2c1e', arm: '#ff8c73', headFill: '#2b1715', label: '#ffa591' },
        alphaL,
        cam.ruedaMode ? 'You (L)' : 'Leader',
        false,
        isOverhead || c.arm === 'hammerlock',
        c.arm === 'hat-drape' || c.arm === 'center-up',
        showLabels
      );

      // For Follower hands, use her own slot's connected hands
      const fHandsOwn = c.fForHands === c.f ? hands : compute3DHands(skL, skF, c.l, c.f, 'open');
      addDancer(
        skF,
        fHandsOwn.fHandL,
        fHandsOwn.fHandR,
        fHandsOwn.fElbowLiftL,
        fHandsOwn.fElbowLiftR,
        { primary: '#45c4c4', torso: '#216e72', leg: '#195458', arm: '#6ae0e0', headFill: '#142b2d', label: '#6ae0e0' },
        alphaF,
        cam.ruedaMode ? 'Partner (F)' : 'Follower',
        true,
        c.arm === 'hat-drape' || c.arm === 'duck-under' || c.arm === 'center-up' || c.arm === 'hammerlock',
        c.arm === 'raise-left' || c.arm === 'hat-drape' || c.arm === 'center-up',
        showLabels
      );

      if (hands.dropLine && showLabels) {
        const tPt = project3D(hands.dropLine.top, w, h);
        const bPt = project3D(hands.dropLine.bottom, w, h);
        items.push({
          depth: tPt.depth + 3,
          draw: () => {
            ctx.save();
            ctx.strokeStyle = 'rgba(244, 185, 66, 0.55)';
            ctx.lineWidth = 1.5;
            ctx.setLineDash([3, 3]);
            ctx.beginPath();
            ctx.moveTo(tPt.sx, tPt.sy);
            ctx.lineTo(bPt.sx, bPt.sy);
            ctx.stroke();
            ctx.restore();
          }
        });
      }

      if (hands.halo && showLabels) {
        const sh = project3D(hands.halo, w, h);
        items.push({
          depth: sh.depth + 4,
          draw: () => {
            ctx.save();
            ctx.fillStyle = 'rgba(244, 185, 66, 0.16)';
            ctx.strokeStyle = '#f4b942';
            ctx.lineWidth = 1.8;
            ctx.setLineDash([4, 3]);
            ctx.beginPath();
            ctx.arc(sh.sx, sh.sy, hands.halo.r * sh.scale, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = '#f4b942';
            ctx.font = '800 9px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('↑ OVERHEAD', sh.sx, sh.sy - hands.halo.r * sh.scale - 5);
            ctx.restore();
          }
        });
      }

      hands.joinedHands.forEach((hp) => {
        const sp = project3D(hp, w, h);
        items.push({
          depth: sp.depth + 5,
          draw: () => {
            ctx.save();
            ctx.globalAlpha = baseScaleAlpha;
            ctx.fillStyle = hp.high ? '#f4b942' : '#fff';
            ctx.strokeStyle = hp.high ? '#fff' : '#f4b942';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(sp.sx, sp.sy, (hp.high ? 5.2 : 3.8) * sp.scale, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }
        });
      });
    });

    items.sort((a, b) => a.depth - b.depth);
    items.forEach((it) => it.draw());

    ctx.restore();
  }

  function stepAnimation() {
    if (!anim.canvas || !document.body.contains(anim.canvas)) {
      anim.rafId = null;
      return;
    }

    if (anim.targetFrame) {
      if (!anim.currentPose) {
        anim.currentPose = clonePose(anim.targetFrame);
      } else {
        // Smooth, fluid easing across the beat so full 360° spins are visibly animated!
        const t = 0.14;
        anim.currentPose.l.x = lerp(anim.currentPose.l.x, anim.targetFrame.l.x, t);
        anim.currentPose.l.y = lerp(anim.currentPose.l.y, anim.targetFrame.l.y, t);
        anim.currentPose.l.a = lerp(anim.currentPose.l.a, anim.targetFrame.l.a, t);
        anim.currentPose.l.foot = anim.targetFrame.l.foot;
        anim.currentPose.l.spin = anim.targetFrame.l.spin || '';

        anim.currentPose.f.x = lerp(anim.currentPose.f.x, anim.targetFrame.f.x, t);
        anim.currentPose.f.y = lerp(anim.currentPose.f.y, anim.targetFrame.f.y, t);
        anim.currentPose.f.a = lerp(anim.currentPose.f.a, anim.targetFrame.f.a, t);
        anim.currentPose.f.foot = anim.targetFrame.f.foot;
        anim.currentPose.f.spin = anim.targetFrame.f.spin || '';

        anim.currentPose.arm = anim.targetFrame.arm;
      }

      drawScene(anim.canvas, anim.currentPose, anim.rolePref);
    }

    anim.rafId = requestAnimationFrame(stepAnimation);
  }

  function ensureLoop() {
    if (!anim.rafId) {
      anim.rafId = requestAnimationFrame(stepAnimation);
    }
  }

  function wireCanvasInteractions(container) {
    const canvas = container.querySelector('.fw-canvas');
    if (!canvas || canvas.dataset.wired) return;
    canvas.dataset.wired = '1';
    anim.canvas = canvas;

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
        cam.pitch = Math.max(0.16, Math.min(1.50, cam.pitch + dy * 0.008));
      }
    });

    const stopDrag = () => {
      anim.dragging = false;
    };
    canvas.addEventListener('pointerup', stopDrag);
    canvas.addEventListener('pointercancel', stopDrag);

    container.querySelectorAll('[data-fw-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-fw-view');
        cam.viewMode = mode;
        cam.pitch = mode === 'top' ? cam.defaultPitchTop : cam.defaultPitch3d;
        container.querySelectorAll('[data-fw-view]').forEach((b) => {
          b.classList.toggle('active', b === btn);
        });
      });
    });

    container.querySelectorAll('[data-fw-rueda]').forEach((btn) => {
      btn.addEventListener('click', () => {
        cam.ruedaMode = btn.getAttribute('data-fw-rueda') === '1';
        container.querySelectorAll('[data-fw-rueda]').forEach((b) => {
          b.classList.toggle('active', b === btn);
        });
      });
    });

    const rotL = container.querySelector('[data-fw-rot="-1"]');
    const rotR = container.querySelector('[data-fw-rot="1"]');
    const flipBtn = container.querySelector('[data-fw-flip]');
    const resetBtn = container.querySelector('[data-fw-reset]');

    if (rotL) rotL.addEventListener('click', () => { cam.yaw -= Math.PI / 4; });
    if (rotR) rotR.addEventListener('click', () => { cam.yaw += Math.PI / 4; });
    if (flipBtn) flipBtn.addEventListener('click', () => { cam.yaw += Math.PI; });
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        cam.yaw = cam.defaultYaw;
        cam.pitch = cam.viewMode === 'top' ? cam.defaultPitchTop : cam.defaultPitch3d;
      });
    }

    ensureLoop();
  }

  function renderHtml(fig, beat, phraseIndex, rolePref) {
    const pattern = resolvePattern(fig);
    const numBars = pattern.bars.length;
    const barIdx = beat > 0 ? phraseIndex % numBars : 0;
    const activeBeat = beat >= 1 && beat <= 8 ? beat : 1;
    const frame = pattern.bars[barIdx][activeBeat];

    anim.fig = fig;
    anim.rolePref = rolePref;
    anim.targetFrame = frame;
    anim.currentPose = clonePose(frame);
    anim.lastBeat = activeBeat;
    anim.activeBeat = activeBeat;

    const beatBadgeText =
      beat === 0
        ? 'Tap Play or a beat below'
        : beat === 4 || beat === 8
        ? `Beat ${beat} · Pause`
        : `Beat ${beat}` + (numBars > 1 ? ` · Bar ${barIdx + 1}/${numBars}` : '');

    return `
      <div class="fw-stage-wrap">
        <div class="fw-header-row">
          <span class="fw-pattern-name">💃 ${pattern.label}</span>
          <span class="fw-beat-pill" data-fw-pill>${beatBadgeText}</span>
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
          <div class="fw-rot-controls" role="group" aria-label="Rotate dancers">
            <button type="button" class="fw-tool-btn" data-fw-rot="-1" title="Rotate left 45°">↺</button>
            <button type="button" class="fw-tool-btn" data-fw-rot="1" title="Rotate right 45°">↻</button>
            <button type="button" class="fw-tool-btn" data-fw-flip title="Flip 180°">180°</button>
            <button type="button" class="fw-tool-btn" data-fw-reset title="Reset camera">Reset</button>
          </div>
        </div>

        <div class="fw-canvas-box">
          <canvas class="fw-canvas" aria-label="Interactive 3D dancer animation — drag to rotate"></canvas>
          <span class="fw-drag-hint">Drag to rotate &amp; tilt</span>
        </div>

        <div class="fw-arm-caption" data-fw-arm-caption>🙌 ${ARM_LABELS[frame.arm] || ''}</div>

        <div class="fw-scrubber" role="group" aria-label="Step through beats manually">
          ${[1, 2, 3, 4, 5, 6, 7, 8]
            .map((b) => {
              const isRest = b === 4 || b === 8;
              const isActive = activeBeat === b;
              return `<button type="button" class="fw-scrub-btn ${isRest ? 'rest' : ''} ${isActive ? 'active' : ''}" data-fw-beat="${b}">${isRest ? '·' : b}</button>`;
            })
            .join('')}
        </div>
        ${pattern.note ? `<p class="fw-note">${pattern.note}</p>` : ''}
      </div>
    `;
  }

  function updateDom(container, fig, beat, phraseIndex, rolePref) {
    if (!container || !fig) return;
    const canvas = container.querySelector('.fw-canvas');
    if (!canvas) {
      container.innerHTML = renderHtml(fig, beat, phraseIndex, rolePref);
      wireCanvasInteractions(container);
      return;
    }

    wireCanvasInteractions(container);

    const pattern = resolvePattern(fig);
    const numBars = pattern.bars.length;
    const barIdx = beat > 0 ? phraseIndex % numBars : 0;
    const activeBeat = beat >= 1 && beat <= 8 ? beat : 1;
    const frame = pattern.bars[barIdx][activeBeat];

    // On loop wrap back to beat 1, normalize currentPose angles cleanly so there's no wild unwind
    if (activeBeat === 1 && anim.lastBeat >= 7 && anim.currentPose) {
      anim.currentPose.l.a = frame.l.a;
      anim.currentPose.f.a = frame.f.a;
    }
    anim.lastBeat = activeBeat;
    anim.activeBeat = activeBeat;

    anim.fig = fig;
    anim.rolePref = rolePref;
    anim.targetFrame = frame;

    const cap = container.querySelector('[data-fw-arm-caption]');
    if (cap) cap.textContent = `🙌 ${ARM_LABELS[frame.arm] || ''}`;

    const pill = container.querySelector('[data-fw-pill]');
    if (pill) {
      pill.textContent =
        beat === 0
          ? 'Tap Play or a beat below'
          : beat === 4 || beat === 8
          ? `Beat ${beat} · Pause`
          : `Beat ${beat}` + (numBars > 1 ? ` · Bar ${barIdx + 1}/${numBars}` : '');
    }

    container.querySelectorAll('[data-fw-beat]').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.getAttribute('data-fw-beat')) === activeBeat);
    });
  }

  window.SalsaApp.footwork = {
    renderHtml,
    updateDom,
    mount: wireCanvasInteractions,
    resolvePattern
  };
})();
