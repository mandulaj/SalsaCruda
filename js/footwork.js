// Stage 2: Top-Down Animated Body, Arms & Footwork Visualizer (SVG)
// Renders Leader (coral) and Follower (teal) footprints, shoulders, head, and dynamic arm connections
// synced to beats 1-2-3, 5-6-7.
window.SalsaApp = window.SalsaApp || {};

(function () {
  const ARM_LABELS = {
    'closed': 'Closed embrace (L right hand on F back, L-left ↔ F-right)',
    'open': 'Open Guapea frame (L-left ↔ F-right, free arms relaxed)',
    'two-hands': 'Two-hand connection (both hands held)',
    'raise-left': 'Overhead turn! (L-left & F-right raised above head)',
    'hat-drape': 'Sombrero drape! (Both arms lift & drape over shoulders)',
    'free-spin': 'Free release! (No hand hold — styling / solo spin)',
    'hammerlock': 'Hammerlock wrap (F right arm tucked low behind back)',
    'duck-under': 'Leader ducks under raised left arm!',
    'center-up': 'Arms reach up toward center of the Rueda'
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

  // Convert dancer-local (dx forward, dy right) to SVG world coordinates
  function toWorld(pose, dx, dy) {
    const rad = (pose.a * Math.PI) / 180;
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    return {
      x: Number((pose.x + dx * c - dy * s).toFixed(1)),
      y: Number((pose.y + dx * s + dy * c).toFixed(1))
    };
  }

  function mid(p1, p2, bias = 0.5) {
    return {
      x: Number((p1.x + (p2.x - p1.x) * bias).toFixed(1)),
      y: Number((p1.y + (p2.y - p1.y) * bias).toFixed(1))
    };
  }

  function quadPath(start, end, bendX, bendY) {
    const m = mid(start, end, 0.5);
    return `M ${start.x} ${start.y} Q ${(m.x + bendX).toFixed(1)} ${(m.y + bendY).toFixed(1)} ${end.x} ${end.y}`;
  }

  // Computes curved SVG paths for Leader L/R arms, Follower L/R arms, hand dots, and overhead halos
  function computeArmsGeometry(frame) {
    const L = frame.l;
    const F = frame.f;
    const mode = frame.arm || 'open';

    const lShL = toWorld(L, 0, -14);
    const lShR = toWorld(L, 0, 14);
    const fShL = toWorld(F, 0, -14);
    const fShR = toWorld(F, 0, 14);

    // Default relaxed free-arm hand positions
    let lHandL = toWorld(L, 14, -18);
    let lHandR = toWorld(L, 10, 20);
    let fHandL = toWorld(F, 10, -20);
    let fHandR = toWorld(F, 14, 18);

    const hands = [];
    let halo = null;

    if (mode === 'open') {
      const join = mid(lShL, fShR, 0.5);
      lHandL = join;
      fHandR = join;
      hands.push({ ...join, high: false });
    } else if (mode === 'two-hands') {
      const j1 = mid(lShL, fShR, 0.5);
      const j2 = mid(lShR, fShL, 0.5);
      lHandL = j1;
      fHandR = j1;
      lHandR = j2;
      fHandL = j2;
      hands.push({ ...j1, high: false }, { ...j2, high: false });
    } else if (mode === 'closed') {
      const j1 = mid(lShL, fShR, 0.5);
      lHandL = j1;
      fHandR = j1;
      // Leader right arm wraps to follower's back/left shoulder; Follower left hand on leader's right shoulder
      lHandR = toWorld(F, -6, -10);
      fHandL = toWorld(L, -2, 13);
      hands.push({ ...j1, high: false });
    } else if (mode === 'raise-left') {
      const overhead = mid(lShL, { x: F.x, y: F.y }, 0.65);
      lHandL = overhead;
      fHandR = overhead;
      hands.push({ ...overhead, high: true });
      halo = { x: overhead.x, y: overhead.y, r: 16 };
    } else if (mode === 'hat-drape') {
      const overF = { x: F.x, y: F.y };
      const j1 = toWorld(F, -6, 12);
      const j2 = toWorld(F, -6, -12);
      lHandL = j1;
      fHandR = j1;
      lHandR = j2;
      fHandL = j2;
      hands.push({ ...j1, high: true }, { ...j2, high: true });
      halo = { x: overF.x, y: overF.y, r: 21 };
    } else if (mode === 'hammerlock') {
      // Follower right arm behind back, Leader right hand connects there; Leader left hand lifts high
      const backHand = toWorld(F, -12, 4);
      lHandR = backHand;
      fHandR = backHand;
      const hi = mid(lShL, fShL, 0.5);
      lHandL = hi;
      fHandL = hi;
      hands.push({ ...backHand, high: false }, { ...hi, high: true });
      halo = { x: hi.x, y: hi.y, r: 13 };
    } else if (mode === 'duck-under') {
      const overL = { x: L.x, y: L.y };
      lHandL = overL;
      fHandL = overL;
      const backHand = toWorld(F, -10, 6);
      lHandR = backHand;
      fHandR = backHand;
      hands.push({ ...overL, high: true });
      halo = { x: overL.x, y: overL.y, r: 18 };
    } else if (mode === 'free-spin') {
      lHandL = toWorld(L, 12, -22);
      lHandR = toWorld(L, 12, 22);
      fHandL = toWorld(F, 14, -22);
      fHandR = toWorld(F, 14, 22);
    } else if (mode === 'center-up') {
      const centerPt = { x: 160, y: 60 };
      lHandL = mid(lShL, centerPt, 0.55);
      lHandR = mid(lShR, centerPt, 0.55);
      fHandL = mid(fShL, centerPt, 0.55);
      fHandR = mid(fShR, centerPt, 0.55);
      halo = { x: 160, y: 68, r: 14 };
    }

    return {
      lArmL: quadPath(lShL, lHandL, 0, -4),
      lArmR: quadPath(lShR, lHandR, 0, 4),
      fArmL: quadPath(fShL, fHandL, 0, -4),
      fArmR: quadPath(fShR, fHandR, 0, 4),
      hands,
      halo,
      isOverhead: mode === 'raise-left' || mode === 'hat-drape' || mode === 'duck-under' || mode === 'center-up',
      caption: ARM_LABELS[mode] || ''
    };
  }

  function dancerSvg(pose, roleClass, label, dimmed, idPrefix) {
    const leftActive = pose.foot === 'L';
    const rightActive = pose.foot === 'R';
    const lx = leftActive ? 11 : 1;
    const rx = rightActive ? 11 : 1;

    return `
      <g class="fw-dancer ${roleClass} ${dimmed ? 'fw-dimmed' : ''}" data-fw-dancer="${idPrefix}"
         style="transform: translate(${pose.x}px, ${pose.y}px) rotate(${pose.a}deg);">
        <!-- Footprints (below torso) -->
        <g data-fw-foot="${idPrefix}-L" transform="translate(${lx}, -8)">
          <rect class="fw-shoe ${leftActive ? 'fw-step-active' : ''}" x="-8" y="-4.5" width="16" height="9" rx="4.5" />
          <text class="fw-foot-letter" x="0" y="2.8" text-anchor="middle">L</text>
        </g>
        <g data-fw-foot="${idPrefix}-R" transform="translate(${rx}, 8)">
          <rect class="fw-shoe ${rightActive ? 'fw-step-active' : ''}" x="-8" y="-4.5" width="16" height="9" rx="4.5" />
          <text class="fw-foot-letter" x="0" y="2.8" text-anchor="middle">R</text>
        </g>
        <!-- Upper body: shoulders capsule + head + facing nose -->
        <rect class="fw-shoulders" x="-6" y="-16" width="12" height="32" rx="6" />
        <circle class="fw-head" cx="2" cy="0" r="7.5" />
        <polygon class="fw-nose" points="9,-3 14,0 9,3" />
      </g>
      <text class="fw-role-label ${roleClass} ${dimmed ? 'fw-dimmed' : ''}" data-fw-label="${idPrefix}"
            x="${pose.x}" y="${pose.y + 32}" text-anchor="middle">${label}</text>
    `;
  }

  function armsSvg(geom, rolePref) {
    const lDim = rolePref === 'follower' ? 'fw-dimmed' : '';
    const fDim = rolePref === 'leader' ? 'fw-dimmed' : '';
    const hiClass = geom.isOverhead ? 'fw-arm-overhead' : '';

    const haloHtml = geom.halo
      ? `<circle class="fw-halo" cx="${geom.halo.x}" cy="${geom.halo.y}" r="${geom.halo.r}" />`
      : '';

    const handsHtml = geom.hands
      .map((h) => `<circle class="fw-hand-dot ${h.high ? 'fw-hand-high' : ''}" cx="${h.x}" cy="${h.y}" r="${h.high ? 4.5 : 3.5}" />`)
      .join('');

    return `
      <g data-fw-arms-layer>
        ${haloHtml}
        <path class="fw-arm fw-arm-leader ${hiClass} ${lDim}" d="${geom.lArmL}" />
        <path class="fw-arm fw-arm-leader ${lDim}" d="${geom.lArmR}" />
        <path class="fw-arm fw-arm-follower ${fDim}" d="${geom.fArmL}" />
        <path class="fw-arm fw-arm-follower ${hiClass} ${fDim}" d="${geom.fArmR}" />
        ${handsHtml}
      </g>
    `;
  }

  function renderHtml(fig, beat, phraseIndex, rolePref) {
    const pattern = resolvePattern(fig);
    const numBars = pattern.bars.length;
    const barIdx = beat > 0 ? phraseIndex % numBars : 0;
    const activeBeat = beat >= 1 && beat <= 8 ? beat : 1;
    const frame = pattern.bars[barIdx][activeBeat];
    const geom = computeArmsGeometry(frame);

    const leaderDim = rolePref === 'follower';
    const followerDim = rolePref === 'leader';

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
        <svg class="fw-svg" viewBox="0 0 320 220" role="img" aria-label="Top-down body, arms, and footwork diagram">
          <circle class="fw-floor-ring" cx="160" cy="110" r="88" />
          <line class="fw-floor-axis" x1="36" y1="110" x2="284" y2="110" />
          <line class="fw-floor-axis" x1="160" y1="22" x2="160" y2="198" />
          ${dancerSvg(frame.l, 'fw-leader', 'Leader', leaderDim, 'l')}
          ${dancerSvg(frame.f, 'fw-follower', 'Follower', followerDim, 'f')}
          ${armsSvg(geom, rolePref)}
        </svg>
        <div class="fw-arm-caption" data-fw-arm-caption>🙌 ${geom.caption}</div>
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
    const svg = container.querySelector('.fw-svg');
    if (!svg) {
      container.innerHTML = renderHtml(fig, beat, phraseIndex, rolePref);
      return;
    }

    const pattern = resolvePattern(fig);
    const numBars = pattern.bars.length;
    const barIdx = beat > 0 ? phraseIndex % numBars : 0;
    const activeBeat = beat >= 1 && beat <= 8 ? beat : 1;
    const frame = pattern.bars[barIdx][activeBeat];
    const geom = computeArmsGeometry(frame);

    const updateDancer = (prefix, pose, dimmed) => {
      const g = svg.querySelector(`[data-fw-dancer="${prefix}"]`);
      if (g) {
        g.style.transform = `translate(${pose.x}px, ${pose.y}px) rotate(${pose.a}deg)`;
        g.classList.toggle('fw-dimmed', dimmed);
      }
      const lbl = svg.querySelector(`[data-fw-label="${prefix}"]`);
      if (lbl) {
        lbl.setAttribute('x', pose.x);
        lbl.setAttribute('y', pose.y + 32);
        lbl.classList.toggle('fw-dimmed', dimmed);
      }
      const lFoot = svg.querySelector(`[data-fw-foot="${prefix}-L"]`);
      if (lFoot) {
        const active = pose.foot === 'L';
        lFoot.setAttribute('transform', `translate(${active ? 11 : 1}, -8)`);
        const rect = lFoot.querySelector('.fw-shoe');
        if (rect) rect.classList.toggle('fw-step-active', active);
      }
      const rFoot = svg.querySelector(`[data-fw-foot="${prefix}-R"]`);
      if (rFoot) {
        const active = pose.foot === 'R';
        rFoot.setAttribute('transform', `translate(${active ? 11 : 1}, 8)`);
        const rect = rFoot.querySelector('.fw-shoe');
        if (rect) rect.classList.toggle('fw-step-active', active);
      }
    };

    updateDancer('l', frame.l, rolePref === 'follower');
    updateDancer('f', frame.f, rolePref === 'leader');

    // Update arms layer cleanly
    const oldArms = svg.querySelector('[data-fw-arms-layer]');
    if (oldArms) {
      const temp = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      temp.innerHTML = armsSvg(geom, rolePref);
      const newLayer = temp.querySelector('[data-fw-arms-layer]');
      if (newLayer) oldArms.replaceWith(newLayer);
    }

    const cap = container.querySelector('[data-fw-arm-caption]');
    if (cap) cap.textContent = `🙌 ${geom.caption}`;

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
    resolvePattern
  };
})();
