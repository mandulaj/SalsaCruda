// Stage 2: Interactive 3D & Top-Down Animated Dancer Visualizer (Canvas + 3D Projection)
// Renders Leader (coral) and Follower (teal) with full 3D articulated feet, legs, hips, torso,
// head, and arms (including overhead turns, Sombrero drapes, Setenta hammerlock & duck-under).
// Supports drag-to-rotate (360° orbit), tilt, quick rotate buttons, and 3D / Top-Down toggle.
window.SalsaApp = window.SalsaApp || {};

(function () {
  const ARM_LABELS = {
    'closed': 'Closed embrace (L right hand on F back, L-left ↔ F-right)',
    'open': 'Open Guapea frame (L-left ↔ F-right, free arms relaxed)',
    'two-hands': 'Two-hand connection (both hands held)',
    'raise-left': 'Overhead turn! (L-left & F-right raised high overhead)',
    'hat-drape': 'Sombrero drape! (Both arms lift overhead & drape on shoulders)',
    'free-spin': 'Free release! (No hand hold — solo spin / styling)',
    'hammerlock': 'Hammerlock wrap (F right arm tucked low behind back)',
    'duck-under': 'Leader ducks under raised left arm!',
    'center-up': 'Arms reach high toward center of the Rueda'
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
      4: { l: { ...f3.l, foot: '' }, f: { ...f3.f, foot: '' }, arm: f3.arm },
      5: f5,
      6: f6,
      7: f7,
      8: { l: { ...f7.l, foot: '' }, f: { ...f7.f, foot: '' }, arm: f7.arm }
    };
  }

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
          { l: { x: 168, y: 144, a: -115, foot: 'R' }, f: { x: 152, y: 84, a: 145, foot: 'L' }, arm: 'closed' },
          { l: { x: 192, y: 128, a: -155, foot: 'L' }, f: { x: 124, y: 92, a: 70, foot: 'R' }, arm: 'open' },
          { l: { x: 204, y: 112, a: 180, foot: 'R' }, f: { x: 114, y: 112, a: 0, foot: 'L' }, arm: 'open' },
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
          { l: { x: 148, y: 96, a: 35, foot: 'R' }, f: { x: 176, y: 120, a: 215, foot: 'L' }, arm: 'closed' },
          { l: { x: 162, y: 94, a: 75, foot: 'L' }, f: { x: 162, y: 130, a: 255, foot: 'R' }, arm: 'closed' },
          { l: { x: 174, y: 102, a: 110, foot: 'R' }, f: { x: 148, y: 122, a: 290, foot: 'L' }, arm: 'closed' },
          'closed'
        )
      ]
    },

    'enchufla': {
      label: 'Enchufla (Overhead Left Turn & Swap)',
      bars: [
        makeBeatFrames(
          { l: { x: 132, y: 124, a: 10, foot: 'L' }, f: { x: 190, y: 102, a: 175, foot: 'R' }, arm: 'raise-left' },
          { l: { x: 166, y: 132, a: -35, foot: 'R' }, f: { x: 158, y: 84, a: 90, foot: 'L' }, arm: 'raise-left' },
          { l: { x: 202, y: 116, a: -165, foot: 'L' }, f: { x: 118, y: 108, a: 0, foot: 'R' }, arm: 'open' },
          { l: { x: 182, y: 134, a: -135, foot: 'R' }, f: { x: 144, y: 92, a: 25, foot: 'L' }, arm: 'closed' },
          { l: { x: 144, y: 134, a: -65, foot: 'L' }, f: { x: 176, y: 96, a: 110, foot: 'R' }, arm: 'open' },
          { l: { x: 118, y: 112, a: 0, foot: 'R' }, f: { x: 202, y: 112, a: 180, foot: 'L' }, arm: 'open' },
          'open'
        )
      ]
    },

    'enchufla-doble': {
      label: 'Enchufla Doble (Two Overhead Turns)',
      bars: [
        makeBeatFrames(
          { l: { x: 132, y: 124, a: 10, foot: 'L' }, f: { x: 190, y: 102, a: 175, foot: 'R' }, arm: 'raise-left' },
          { l: { x: 166, y: 132, a: -35, foot: 'R' }, f: { x: 158, y: 84, a: 90, foot: 'L' }, arm: 'raise-left' },
          { l: { x: 202, y: 114, a: 180, foot: 'L' }, f: { x: 118, y: 110, a: 0, foot: 'R' }, arm: 'open' },
          { l: { x: 186, y: 112, a: 180, foot: 'R' }, f: { x: 134, y: 112, a: 0, foot: 'L' }, arm: 'two-hands' },
          { l: { x: 200, y: 114, a: 180, foot: 'L' }, f: { x: 120, y: 110, a: 0, foot: 'R' }, arm: 'open' },
          { l: { x: 208, y: 118, a: 175, foot: 'R' }, f: { x: 112, y: 108, a: 5, foot: 'L' }, arm: 'open' }
        ),
        makeBeatFrames(
          { l: { x: 188, y: 126, a: 190, foot: 'L' }, f: { x: 132, y: 100, a: -5, foot: 'R' }, arm: 'raise-left' },
          { l: { x: 154, y: 132, a: 145, foot: 'R' }, f: { x: 164, y: 84, a: 90, foot: 'L' }, arm: 'raise-left' },
          { l: { x: 118, y: 114, a: 0, foot: 'L' }, f: { x: 202, y: 110, a: 180, foot: 'R' }, arm: 'open' },
          { l: { x: 142, y: 132, a: -35, foot: 'R' }, f: { x: 178, y: 92, a: 160, foot: 'L' }, arm: 'closed' },
          { l: { x: 176, y: 130, a: -120, foot: 'L' }, f: { x: 144, y: 96, a: 70, foot: 'R' }, arm: 'open' },
          { l: { x: 202, y: 112, a: 180, foot: 'R' }, f: { x: 118, y: 112, a: 0, foot: 'L' }, arm: 'open' }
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
          { l: { x: 208, y: 110, a: 180, foot: 'R' }, f: { x: 118, y: 110, a: 0, foot: 'L' }, arm: 'open' }
        )
      ]
    },

    'vacilala': {
      label: 'Vacílala (Free Clockwise Spin)',
      bars: [
        makeBeatFrames(
          { l: { x: 118, y: 116, a: 0, foot: 'L' }, f: { x: 206, y: 116, a: 180, foot: 'R' }, arm: 'open' },
          { l: { x: 132, y: 126, a: -20, foot: 'R' }, f: { x: 186, y: 104, a: 230, foot: 'L' }, arm: 'free-spin' },
          { l: { x: 148, y: 136, a: -50, foot: 'L' }, f: { x: 160, y: 88, a: 315, foot: 'R' }, arm: 'free-spin' },
          { l: { x: 170, y: 134, a: -110, foot: 'R' }, f: { x: 136, y: 90, a: 35, foot: 'L' }, arm: 'closed' },
          { l: { x: 192, y: 122, a: -155, foot: 'L' }, f: { x: 120, y: 102, a: 15, foot: 'R' }, arm: 'open' },
          { l: { x: 204, y: 112, a: 180, foot: 'R' }, f: { x: 116, y: 112, a: 0, foot: 'L' }, arm: 'open' }
        )
      ]
    },

    'vacila-con-ella': {
      label: 'Vacila con Ella (Both Free Spin CW)',
      bars: [
        makeBeatFrames(
          { l: { x: 118, y: 116, a: 0, foot: 'L' }, f: { x: 206, y: 116, a: 180, foot: 'R' }, arm: 'open' },
          { l: { x: 134, y: 128, a: 80, foot: 'R' }, f: { x: 186, y: 104, a: 240, foot: 'L' }, arm: 'free-spin' },
          { l: { x: 154, y: 136, a: 180, foot: 'L' }, f: { x: 160, y: 88, a: 325, foot: 'R' }, arm: 'free-spin' },
          { l: { x: 176, y: 132, a: 250, foot: 'R' }, f: { x: 136, y: 90, a: 35, foot: 'L' }, arm: 'closed' },
          { l: { x: 194, y: 120, a: 200, foot: 'L' }, f: { x: 120, y: 102, a: 15, foot: 'R' }, arm: 'open' },
          { l: { x: 204, y: 112, a: 180, foot: 'R' }, f: { x: 116, y: 112, a: 0, foot: 'L' }, arm: 'open' }
        )
      ]
    },

    'exhibela': {
      label: 'Exhíbela (Overhead Right Turn)',
      bars: [
        makeBeatFrames(
          { l: { x: 114, y: 120, a: -10, foot: 'L' }, f: { x: 206, y: 114, a: 180, foot: 'R' }, arm: 'open' },
          { l: { x: 132, y: 128, a: -25, foot: 'R' }, f: { x: 186, y: 102, a: 240, foot: 'L' }, arm: 'raise-left' },
          { l: { x: 148, y: 136, a: -55, foot: 'L' }, f: { x: 160, y: 88, a: 330, foot: 'R' }, arm: 'raise-left' },
          { l: { x: 170, y: 134, a: -110, foot: 'R' }, f: { x: 136, y: 92, a: 35, foot: 'L' }, arm: 'closed' },
          { l: { x: 192, y: 122, a: -155, foot: 'L' }, f: { x: 120, y: 104, a: 15, foot: 'R' }, arm: 'open' },
          { l: { x: 204, y: 112, a: 180, foot: 'R' }, f: { x: 116, y: 112, a: 0, foot: 'L' }, arm: 'open' }
        )
      ]
    },

    'sombrero': {
      label: 'Sombrero (Two-Hand Turn & Hat Drape)',
      bars: [
        makeBeatFrames(
          { l: { x: 124, y: 118, a: 0, foot: 'L' }, f: { x: 198, y: 110, a: 180, foot: 'R' }, arm: 'two-hands' },
          { l: { x: 138, y: 126, a: -25, foot: 'R' }, f: { x: 178, y: 100, a: 255, foot: 'L' }, arm: 'hat-drape' },
          { l: { x: 152, y: 134, a: -60, foot: 'L' }, f: { x: 158, y: 92, a: 350, foot: 'R' }, arm: 'hat-drape' },
          { l: { x: 174, y: 132, a: -115, foot: 'R' }, f: { x: 136, y: 94, a: 30, foot: 'L' }, arm: 'hat-drape' },
          { l: { x: 194, y: 120, a: -155, foot: 'L' }, f: { x: 120, y: 104, a: 10, foot: 'R' }, arm: 'open' },
          { l: { x: 204, y: 112, a: 180, foot: 'R' }, f: { x: 116, y: 112, a: 0, foot: 'L' }, arm: 'open' }
        )
      ]
    },

    'setenta': {
      label: 'Setenta (16-Count Hammerlock & Duck-Under)',
      bars: [
        makeBeatFrames(
          { l: { x: 122, y: 116, a: 0, foot: 'L' }, f: { x: 198, y: 110, a: 180, foot: 'R' }, arm: 'two-hands' },
          { l: { x: 136, y: 124, a: -15, foot: 'R' }, f: { x: 178, y: 102, a: 265, foot: 'L' }, arm: 'hammerlock' },
          { l: { x: 146, y: 126, a: -25, foot: 'L' }, f: { x: 172, y: 98, a: 180, foot: 'R' }, arm: 'hammerlock' },
          { l: { x: 162, y: 134, a: -85, foot: 'R' }, f: { x: 164, y: 92, a: 150, foot: 'L' }, arm: 'duck-under' },
          { l: { x: 184, y: 126, a: -145, foot: 'L' }, f: { x: 146, y: 94, a: 80, foot: 'R' }, arm: 'duck-under' },
          { l: { x: 198, y: 114, a: 180, foot: 'R' }, f: { x: 128, y: 106, a: 0, foot: 'L' }, arm: 'two-hands' }
        ),
        makeBeatFrames(
          { l: { x: 184, y: 126, a: 185, foot: 'L' }, f: { x: 140, y: 100, a: 0, foot: 'R' }, arm: 'raise-left' },
          { l: { x: 156, y: 132, a: 135, foot: 'R' }, f: { x: 162, y: 84, a: -90, foot: 'L' }, arm: 'raise-left' },
          { l: { x: 124, y: 116, a: 0, foot: 'L' }, f: { x: 196, y: 108, a: 180, foot: 'R' }, arm: 'open' },
          { l: { x: 148, y: 134, a: -45, foot: 'R' }, f: { x: 174, y: 92, a: 155, foot: 'L' }, arm: 'closed' },
          { l: { x: 180, y: 130, a: -125, foot: 'L' }, f: { x: 142, y: 96, a: 65, foot: 'R' }, arm: 'open' },
          { l: { x: 204, y: 112, a: 180, foot: 'R' }, f: { x: 118, y: 112, a: 0, foot: 'L' }, arm: 'open' }
        )
      ]
    },

    'coca-cola': {
      label: 'Coca-Cola (DQN + Inside Turn)',
      bars: [
        makeBeatFrames(
          { l: { x: 108, y: 122, a: -15, foot: 'L' }, f: { x: 204, y: 114, a: 180, foot: 'R' }, arm: 'closed' },
          { l: { x: 122, y: 132, a: -35, foot: 'R' }, f: { x: 194, y: 110, a: 180, foot: 'L' }, arm: 'closed' },
          { l: { x: 140, y: 144, a: -70, foot: 'L' }, f: { x: 180, y: 104, a: 175, foot: 'R' }, arm: 'closed' },
          { l: { x: 168, y: 142, a: -115, foot: 'R' }, f: { x: 154, y: 86, a: 255, foot: 'L' }, arm: 'raise-left' },
          { l: { x: 192, y: 126, a: -155, foot: 'L' }, f: { x: 128, y: 94, a: 345, foot: 'R' }, arm: 'raise-left' },
          { l: { x: 204, y: 112, a: 180, foot: 'R' }, f: { x: 116, y: 112, a: 0, foot: 'L' }, arm: 'open' }
        )
      ]
    },

    'cero': {
      label: 'Cero (360° Clockwise in Closed Hold)',
      bars: [
        makeBeatFrames(
          { l: { x: 136, y: 104, a: 30, foot: 'L' }, f: { x: 184, y: 116, a: 210, foot: 'R' } },
          { l: { x: 152, y: 92, a: 85, foot: 'R' }, f: { x: 168, y: 128, a: 265, foot: 'L' } },
          { l: { x: 174, y: 96, a: 150, foot: 'L' }, f: { x: 146, y: 124, a: 330, foot: 'R' } },
          { l: { x: 184, y: 118, a: 215, foot: 'R' }, f: { x: 136, y: 102, a: 35, foot: 'L' } },
          { l: { x: 164, y: 132, a: 290, foot: 'L' }, f: { x: 156, y: 88, a: 110, foot: 'R' } },
          { l: { x: 136, y: 112, a: 360, foot: 'R' }, f: { x: 184, y: 112, a: 180, foot: 'L' } },
          'closed'
        )
      ]
    },

    'cero-al-reves': {
      label: 'Cero al Revés (360° Counter-Clockwise)',
      bars: [
        makeBeatFrames(
          { l: { x: 136, y: 118, a: -35, foot: 'L' }, f: { x: 184, y: 102, a: 145, foot: 'R' } },
          { l: { x: 154, y: 130, a: -95, foot: 'R' }, f: { x: 166, y: 90, a: 85, foot: 'L' } },
          { l: { x: 176, y: 124, a: -155, foot: 'L' }, f: { x: 144, y: 96, a: 25, foot: 'R' } },
          { l: { x: 182, y: 102, a: -220, foot: 'R' }, f: { x: 138, y: 118, a: -40, foot: 'L' } },
          { l: { x: 162, y: 88, a: -295, foot: 'L' }, f: { x: 158, y: 132, a: -115, foot: 'R' } },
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
    viewMode: '3d',  // '3d' | 'top'
    yaw: 0.35,       // horizontal orbit angle (radians)
    pitch: 0.52,     // vertical tilt (0.22 = low eye-level, 0.52 = 3/4 3D, 1.48 = top-down)
    defaultYaw: 0.35,
    defaultPitch3d: 0.52,
    defaultPitchTop: 1.50
  };

  // Live animation state for smooth interpolation between beats
  const anim = {
    canvas: null,
    fig: null,
    rolePref: 'both',
    targetFrame: null,
    currentPose: null,
    rafId: null,
    dragging: false,
    lastPtrX: 0,
    lastPtrY: 0
  };

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function lerpAngleDeg(a, b, t) {
    let diff = ((b - a + 540) % 360) - 180;
    return a + diff * t;
  }

  function clonePose(frame) {
    return {
      l: { ...frame.l },
      f: { ...frame.f },
      arm: frame.arm
    };
  }

  // Convert local dancer coordinates (dx forward, dy right, dz height) to centered 3D world coords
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

  // Perspective projection from 3D world (X, Y, Z) -> 2D canvas (sx, sy, depth, scale)
  function project3D(p, w, h) {
    const cy = Math.cos(cam.yaw);
    const sy = Math.sin(cam.yaw);
    const rx = p.x * cy - p.y * sy;
    const ry = p.x * sy + p.y * cy;
    const rz = p.z - 34; // center camera vertically around hip/chest height

    const cp = Math.cos(cam.pitch);
    const sp = Math.sin(cam.pitch);
    // Rotate around screen X axis by pitch:
    // At pitch=0 (horizontal eye-level): depth = ry, screenY = -rz
    // At pitch=PI/2 (top-down): depth = -rz, screenY = ry
    const camY = ry * sp - rz * cp;
    const depth = ry * cp + rz * sp;

    const camDist = 360;
    const focal = Math.min(w, h) * 1.38;
    const scale = focal / Math.max(90, camDist - depth);

    return {
      sx: w * 0.5 + rx * scale,
      sy: h * 0.54 + camY * scale,
      depth,
      scale
    };
  }

  function buildSkeleton(pose, armMode, isLeader) {
    const duckZ = armMode === 'duck-under' && isLeader ? -12 : 0;
    const lStep = pose.foot === 'L';
    const rStep = pose.foot === 'R';

    return {
      footL: dancerPoint3D(pose, lStep ? 13 : -2, -7, lStep ? 3 : 0),
      footR: dancerPoint3D(pose, rStep ? 13 : -2, 7, rStep ? 3 : 0),
      kneeL: dancerPoint3D(pose, lStep ? 8 : 0, -7, 22 + duckZ * 0.3),
      kneeR: dancerPoint3D(pose, rStep ? 8 : 0, 7, 22 + duckZ * 0.3),
      hipL: dancerPoint3D(pose, 0, -6, 40 + duckZ * 0.5),
      hipR: dancerPoint3D(pose, 0, 6, 40 + duckZ * 0.5),
      pelvis: dancerPoint3D(pose, 0, 0, 41 + duckZ * 0.5),
      chest: dancerPoint3D(pose, 1, 0, 66 + duckZ),
      shL: dancerPoint3D(pose, 0, -13, 66 + duckZ),
      shR: dancerPoint3D(pose, 0, 13, 66 + duckZ),
      head: dancerPoint3D(pose, 2, 0, 81 + duckZ),
      nose: dancerPoint3D(pose, 10, 0, 81 + duckZ),
      lStep,
      rStep
    };
  }

  function compute3DHands(skL, skF, poseL, poseF, armMode) {
    let lHandL = dancerPoint3D(poseL, 14, -18, 48);
    let lHandR = dancerPoint3D(poseL, 12, 18, 48);
    let fHandL = dancerPoint3D(poseF, 12, -18, 48);
    let fHandR = dancerPoint3D(poseF, 14, 18, 48);

    const joinedHands = [];
    let halo = null;

    if (armMode === 'open') {
      const j = mid3D(skL.shL, skF.shR, 0.5, 50);
      lHandL = j;
      fHandR = j;
      joinedHands.push({ ...j, high: false });
    } else if (armMode === 'two-hands') {
      const j1 = mid3D(skL.shL, skF.shR, 0.5, 51);
      const j2 = mid3D(skL.shR, skF.shL, 0.5, 51);
      lHandL = j1;
      fHandR = j1;
      lHandR = j2;
      fHandL = j2;
      joinedHands.push({ ...j1, high: false }, { ...j2, high: false });
    } else if (armMode === 'closed') {
      const j1 = mid3D(skL.shL, skF.shR, 0.5, 56);
      lHandL = j1;
      fHandR = j1;
      lHandR = dancerPoint3D(poseF, -6, -8, 60);
      fHandL = dancerPoint3D(poseL, -2, 12, 66);
      joinedHands.push({ ...j1, high: false });
    } else if (armMode === 'raise-left') {
      const hi = mid3D(skL.shL, skF.head, 0.72, 98);
      lHandL = hi;
      fHandR = hi;
      joinedHands.push({ ...hi, high: true });
      halo = { x: hi.x, y: hi.y, z: hi.z, r: 16 };
    } else if (armMode === 'hat-drape') {
      const j1 = dancerPoint3D(poseF, -5, 13, 74);
      const j2 = dancerPoint3D(poseF, -5, -13, 74);
      lHandL = j1;
      fHandR = j1;
      lHandR = j2;
      fHandL = j2;
      joinedHands.push({ ...j1, high: true }, { ...j2, high: true });
      halo = { x: skF.head.x, y: skF.head.y, z: 90, r: 19 };
    } else if (armMode === 'hammerlock') {
      const back = dancerPoint3D(poseF, -11, 4, 44);
      lHandR = back;
      fHandR = back;
      const hi = mid3D(skL.shL, skF.shL, 0.5, 86);
      lHandL = hi;
      fHandL = hi;
      joinedHands.push({ ...back, high: false }, { ...hi, high: true });
      halo = { x: hi.x, y: hi.y, z: hi.z, r: 12 };
    } else if (armMode === 'duck-under') {
      const overL = { x: skL.head.x, y: skL.head.y, z: 95 };
      lHandL = overL;
      fHandL = overL;
      const back = dancerPoint3D(poseF, -10, 6, 46);
      lHandR = back;
      fHandR = back;
      joinedHands.push({ ...overL, high: true });
      halo = { x: overL.x, y: overL.y, z: 95, r: 17 };
    } else if (armMode === 'free-spin') {
      lHandL = dancerPoint3D(poseL, 12, -22, 54);
      lHandR = dancerPoint3D(poseL, 12, 22, 54);
      fHandL = dancerPoint3D(poseF, 14, -22, 58);
      fHandR = dancerPoint3D(poseF, 14, 22, 58);
    } else if (armMode === 'center-up') {
      const cPt = { x: 0, y: -48, z: 92 };
      lHandL = mid3D(skL.shL, cPt, 0.6, 86);
      lHandR = mid3D(skL.shR, cPt, 0.6, 86);
      fHandL = mid3D(skF.shL, cPt, 0.6, 86);
      fHandR = mid3D(skF.shR, cPt, 0.6, 86);
      halo = { x: 0, y: -38, z: 90, r: 15 };
    }

    return { lHandL, lHandR, fHandL, fHandR, joinedHands, halo };
  }

  function drawScene(canvas, pose, rolePref) {
    if (!canvas || !pose) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(260, Math.round(rect.width || 320));
    const h = Math.max(200, Math.round(rect.height || 235));

    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }

    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(dpr, dpr);

    // Background gradient
    const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.55, 12, w * 0.5, h * 0.55, w * 0.65);
    bgGrad.addColorStop(0, '#26202a');
    bgGrad.addColorStop(1, '#141116');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // 1. Dance floor circle & axes on Z=0
    ctx.strokeStyle = 'rgba(255, 245, 235, 0.09)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    const ringSteps = 48;
    for (let i = 0; i <= ringSteps; i++) {
      const ang = (i / ringSteps) * Math.PI * 2;
      const pt = project3D({ x: Math.cos(ang) * 92, y: Math.sin(ang) * 92, z: 0 }, w, h);
      if (i === 0) ctx.moveTo(pt.sx, pt.sy);
      else ctx.lineTo(pt.sx, pt.sy);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.025)';
    ctx.fill();
    ctx.stroke();

    // Floor cross-axes
    const ax1 = project3D({ x: -92, y: 0, z: 0 }, w, h);
    const ax2 = project3D({ x: 92, y: 0, z: 0 }, w, h);
    const ay1 = project3D({ x: 0, y: -92, z: 0 }, w, h);
    const ay2 = project3D({ x: 0, y: 92, z: 0 }, w, h);
    ctx.strokeStyle = 'rgba(255, 245, 235, 0.06)';
    ctx.beginPath();
    ctx.moveTo(ax1.sx, ax1.sy);
    ctx.lineTo(ax2.sx, ax2.sy);
    ctx.moveTo(ay1.sx, ay1.sy);
    ctx.lineTo(ay2.sx, ay2.sy);
    ctx.stroke();

    // Build 3D skeletons & hands
    const skL = buildSkeleton(pose.l, pose.arm, true);
    const skF = buildSkeleton(pose.f, pose.arm, false);
    const hands = compute3DHands(skL, skF, pose.l, pose.f, pose.arm);

    const alphaL = rolePref === 'follower' ? 0.30 : 1.0;
    const alphaF = rolePref === 'leader' ? 0.30 : 1.0;

    // Ground shadows
    const drawShadow = (p, alpha) => {
      const sp = project3D({ x: p.x - 160, y: p.y - 110, z: 0 }, w, h);
      ctx.save();
      ctx.globalAlpha = 0.28 * alpha;
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.ellipse(sp.sx, sp.sy, 17 * sp.scale, Math.max(5, 15 * sp.scale * Math.sin(cam.pitch)), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    drawShadow(pose.l, alphaL);
    drawShadow(pose.f, alphaF);

    // Collect depth-sorted 3D draw commands
    const items = [];

    const addSeg = (p1, p2, color, width, alpha) => {
      const a = project3D(p1, w, h);
      const b = project3D(p2, w, h);
      items.push({
        depth: (a.depth + b.depth) * 0.5,
        draw: () => {
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.strokeStyle = color;
          ctx.lineWidth = Math.max(1.5, width * ((a.scale + b.scale) * 0.5));
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy);
          ctx.stroke();
          ctx.restore();
        }
      });
    };

    const addShoe = (p, active, letter, strokeCol, alpha) => {
      const sp = project3D(p, w, h);
      items.push({
        depth: sp.depth - 2,
        draw: () => {
          ctx.save();
          ctx.globalAlpha = alpha;
          const r = (active ? 7.2 : 5.8) * sp.scale;
          ctx.fillStyle = active ? '#f4b942' : '#251e26';
          ctx.strokeStyle = active ? '#fff' : strokeCol;
          ctx.lineWidth = active ? 2 : 1.5;
          ctx.beginPath();
          ctx.arc(sp.sx, sp.sy, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = active ? '#151215' : '#f7f3ee';
          ctx.font = `700 ${Math.max(8, Math.round(8.5 * sp.scale))}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(letter, sp.sx, sp.sy + 0.5);
          ctx.restore();
        }
      });
    };

    const addDancer = (sk, handL, handR, colors, alpha, roleLabel, isOverheadArmL, isOverheadArmR) => {
      // Shoes
      addShoe(sk.footL, sk.lStep, 'L', colors.primary, alpha);
      addShoe(sk.footR, sk.rStep, 'R', colors.primary, alpha);

      // Legs
      addSeg(sk.footL, sk.kneeL, colors.leg, 4.4, alpha);
      addSeg(sk.kneeL, sk.hipL, colors.leg, 5.2, alpha);
      addSeg(sk.footR, sk.kneeR, colors.leg, 4.4, alpha);
      addSeg(sk.kneeR, sk.hipR, colors.leg, 5.2, alpha);

      // Hips & Torso
      addSeg(sk.hipL, sk.hipR, colors.torso, 7.5, alpha);
      addSeg(sk.pelvis, sk.chest, colors.torso, 12.5, alpha);
      addSeg(sk.shL, sk.shR, colors.primary, 7.5, alpha);

      // Arms (with gentle elbow bend)
      const elbowL = mid3D(sk.shL, handL, 0.5, (sk.shL.z + handL.z) * 0.5 - 5);
      const elbowR = mid3D(sk.shR, handR, 0.5, (sk.shR.z + handR.z) * 0.5 - 5);
      const colL = isOverheadArmL ? '#f4b942' : colors.arm;
      const colR = isOverheadArmR ? '#f4b942' : colors.arm;
      addSeg(sk.shL, elbowL, colL, 4.2, alpha);
      addSeg(elbowL, handL, colL, 3.8, alpha);
      addSeg(sk.shR, elbowR, colR, 4.2, alpha);
      addSeg(elbowR, handR, colR, 3.8, alpha);

      // Head + Facing Nose
      const spHead = project3D(sk.head, w, h);
      const spNose = project3D(sk.nose, w, h);
      items.push({
        depth: spHead.depth + 2,
        draw: () => {
          ctx.save();
          ctx.globalAlpha = alpha;
          // Nose/direction nub
          ctx.strokeStyle = '#f7f3ee';
          ctx.lineWidth = Math.max(2, 2.6 * spHead.scale);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(spHead.sx, spHead.sy);
          ctx.lineTo(spNose.sx, spNose.sy);
          ctx.stroke();
          // Head sphere
          const hr = 8.5 * spHead.scale;
          ctx.fillStyle = colors.headFill;
          ctx.strokeStyle = colors.primary;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(spHead.sx, spHead.sy, hr, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          // Role tag above head
          ctx.fillStyle = colors.label;
          ctx.font = '700 10px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(roleLabel, spHead.sx, spHead.sy - hr - 6);
          ctx.restore();
        }
      });
    };

    const isOverhead = pose.arm === 'raise-left' || pose.arm === 'hat-drape' || pose.arm === 'duck-under' || pose.arm === 'center-up';

    addDancer(
      skL,
      hands.lHandL,
      hands.lHandR,
      { primary: '#f05a3b', torso: '#9b3826', leg: '#7b2c1e', arm: '#ff8c73', headFill: '#2b1715', label: '#ffa591' },
      alphaL,
      'Leader',
      isOverhead,
      pose.arm === 'hat-drape' || pose.arm === 'center-up'
    );

    addDancer(
      skF,
      hands.fHandL,
      hands.fHandR,
      { primary: '#45c4c4', torso: '#216e72', leg: '#195458', arm: '#6ae0e0', headFill: '#142b2d', label: '#6ae0e0' },
      alphaF,
      'Follower',
      pose.arm === 'hat-drape' || pose.arm === 'duck-under' || pose.arm === 'center-up',
      pose.arm === 'raise-left' || pose.arm === 'hat-drape' || pose.arm === 'center-up'
    );

    // Overhead golden halo
    if (hands.halo) {
      const sh = project3D(hands.halo, w, h);
      items.push({
        depth: sh.depth + 4,
        draw: () => {
          ctx.save();
          ctx.fillStyle = 'rgba(244, 185, 66, 0.14)';
          ctx.strokeStyle = '#f4b942';
          ctx.lineWidth = 1.6;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.arc(sh.sx, sh.sy, hands.halo.r * sh.scale, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      });
    }

    // Connected hand dots
    hands.joinedHands.forEach((hp) => {
      const sp = project3D(hp, w, h);
      items.push({
        depth: sp.depth + 5,
        draw: () => {
          ctx.save();
          ctx.fillStyle = hp.high ? '#f4b942' : '#fff';
          ctx.strokeStyle = hp.high ? '#fff' : '#f4b942';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(sp.sx, sp.sy, (hp.high ? 5 : 3.8) * sp.scale, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      });
    });

    // Painter's algorithm: farthest depth first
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
        const t = 0.24;
        anim.currentPose.l.x = lerp(anim.currentPose.l.x, anim.targetFrame.l.x, t);
        anim.currentPose.l.y = lerp(anim.currentPose.l.y, anim.targetFrame.l.y, t);
        anim.currentPose.l.a = lerpAngleDeg(anim.currentPose.l.a, anim.targetFrame.l.a, t);
        anim.currentPose.l.foot = anim.targetFrame.l.foot;

        anim.currentPose.f.x = lerp(anim.currentPose.f.x, anim.targetFrame.f.x, t);
        anim.currentPose.f.y = lerp(anim.currentPose.f.y, anim.targetFrame.f.y, t);
        anim.currentPose.f.a = lerpAngleDeg(anim.currentPose.f.a, anim.targetFrame.f.a, t);
        anim.currentPose.f.foot = anim.targetFrame.f.foot;

        anim.currentPose.arm = anim.targetFrame.arm;
      }

      // Smoothly ease pitch toward viewMode target when not actively dragging vertically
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
        cam.pitch = Math.max(0.18, Math.min(1.50, cam.pitch + dy * 0.008));
      }
    });

    const stopDrag = () => {
      anim.dragging = false;
    };
    canvas.addEventListener('pointerup', stopDrag);
    canvas.addEventListener('pointercancel', stopDrag);

    // Toolbar buttons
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
          <div class="fw-view-toggle" role="group" aria-label="Camera perspective">
            <button type="button" class="fw-tool-btn ${cam.viewMode === '3d' ? 'active' : ''}" data-fw-view="3d">3D View</button>
            <button type="button" class="fw-tool-btn ${cam.viewMode === 'top' ? 'active' : ''}" data-fw-view="top">Top-Down</button>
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
          <span class="fw-drag-hint">Drag to rotate 360°</span>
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
