// Stage 2: Top-Down Animated Footwork Visualizer (SVG)
// Renders Leader (coral) and Follower (teal) footprints stepping on 1-2-3, 5-6-7 synced to the beat.
window.SalsaApp = window.SalsaApp || {};

(function () {
  // Coordinate space: viewBox "0 0 320 220"
  // Center is (160, 110).
  // Leader starts on the left facing right (angle 0° = facing right/east, 90° = down, -90° = up, 180° = left).
  // Follower starts on the right facing left (angle 180°).
  // Each keyframe defines poses for beats 1, 2, 3, 4 (pause), 5, 6, 7, 8 (pause).
  // Pose: { l: { x, y, a, foot: 'L'|'R'|'' }, f: { x, y, a, foot: 'L'|'R'|'' }, hands: boolean }
  // x,y = dancer center; a = facing angle in degrees (0 = right, 180 = left); foot = stepping foot.

  function makeBeatFrames(b1, b2, b3, b5, b6, b7, hands = true) {
    // Beat 4 holds beat 3 pose with no active foot; Beat 8 holds beat 7 pose with no active foot
    return {
      1: { ...b1, hands: b1.hands !== undefined ? b1.hands : hands },
      2: { ...b2, hands: b2.hands !== undefined ? b2.hands : hands },
      3: { ...b3, hands: b3.hands !== undefined ? b3.hands : hands },
      4: {
        l: { ...b3.l, foot: '' },
        f: { ...b3.f, foot: '' },
        hands: b3.hands !== undefined ? b3.hands : hands
      },
      5: { ...b5, hands: b5.hands !== undefined ? b5.hands : hands },
      6: { ...b6, hands: b6.hands !== undefined ? b6.hands : hands },
      7: { ...b7, hands: b7.hands !== undefined ? b7.hands : hands },
      8: {
        l: { ...b7.l, foot: '' },
        f: { ...b7.f, foot: '' },
        hands: b7.hands !== undefined ? b7.hands : hands
      }
    };
  }

  const PATTERNS = {
    'paso-basico': {
      label: 'Cuban Basic (Back-Rock)',
      bars: [
        makeBeatFrames(
          { l: { x: 108, y: 110, a: 0, foot: 'L' }, f: { x: 212, y: 110, a: 180, foot: 'R' } },
          { l: { x: 122, y: 110, a: 0, foot: 'R' }, f: { x: 198, y: 110, a: 180, foot: 'L' } },
          { l: { x: 126, y: 110, a: 0, foot: 'L' }, f: { x: 194, y: 110, a: 180, foot: 'R' } },
          { l: { x: 108, y: 116, a: 0, foot: 'R' }, f: { x: 212, y: 104, a: 180, foot: 'L' } },
          { l: { x: 122, y: 112, a: 0, foot: 'L' }, f: { x: 198, y: 108, a: 180, foot: 'R' } },
          { l: { x: 126, y: 110, a: 0, foot: 'R' }, f: { x: 194, y: 110, a: 180, foot: 'L' } }
        )
      ]
    },

    'guapea': {
      label: 'Guapea (Open Rueda Basic)',
      bars: [
        makeBeatFrames(
          { l: { x: 96, y: 126, a: -18, foot: 'L' }, f: { x: 224, y: 126, a: 198, foot: 'R' } },
          { l: { x: 116, y: 116, a: -8, foot: 'R' }, f: { x: 204, y: 116, a: 188, foot: 'L' } },
          { l: { x: 128, y: 110, a: 0, foot: 'L' }, f: { x: 192, y: 110, a: 180, foot: 'R' } },
          { l: { x: 140, y: 106, a: 0, foot: 'R' }, f: { x: 180, y: 106, a: 180, foot: 'L' } },
          { l: { x: 128, y: 110, a: 0, foot: 'L' }, f: { x: 192, y: 110, a: 180, foot: 'R' } },
          { l: { x: 116, y: 114, a: -6, foot: 'R' }, f: { x: 204, y: 114, a: 186, foot: 'L' } }
        )
      ]
    },

    'dile-que-no': {
      label: 'Dile Que No (Cross-Body Arc)',
      bars: [
        makeBeatFrames(
          { l: { x: 108, y: 122, a: -15, foot: 'L' }, f: { x: 204, y: 116, a: 180, foot: 'R' } },
          { l: { x: 122, y: 132, a: -35, foot: 'R' }, f: { x: 196, y: 112, a: 180, foot: 'L' } },
          { l: { x: 140, y: 146, a: -70, foot: 'L' }, f: { x: 184, y: 104, a: 170, foot: 'R' } },
          { l: { x: 168, y: 144, a: -115, foot: 'R' }, f: { x: 152, y: 84, a: 145, foot: 'L' } },
          { l: { x: 192, y: 128, a: -155, foot: 'L' }, f: { x: 124, y: 92, a: 70, foot: 'R' } },
          { l: { x: 204, y: 112, a: 180, foot: 'R' }, f: { x: 114, y: 112, a: 0, foot: 'L' } }
        )
      ]
    },

    'dile-que-si': {
      label: 'Dile Que Sí (Close & Rotate CW)',
      bars: [
        makeBeatFrames(
          { l: { x: 102, y: 122, a: -15, foot: 'L' }, f: { x: 218, y: 122, a: 195, foot: 'R' } },
          { l: { x: 120, y: 114, a: -5, foot: 'R' }, f: { x: 200, y: 114, a: 185, foot: 'L' } },
          { l: { x: 136, y: 108, a: 0, foot: 'L' }, f: { x: 182, y: 108, a: 180, foot: 'R' } },
          { l: { x: 148, y: 96, a: 35, foot: 'R' }, f: { x: 176, y: 120, a: 215, foot: 'L' } },
          { l: { x: 162, y: 94, a: 75, foot: 'L' }, f: { x: 162, y: 130, a: 255, foot: 'R' } },
          { l: { x: 174, y: 102, a: 110, foot: 'R' }, f: { x: 148, y: 122, a: 290, foot: 'L' } }
        )
      ]
    },

    'enchufla': {
      label: 'Enchufla (Left Turn & Swap)',
      bars: [
        makeBeatFrames(
          { l: { x: 132, y: 124, a: 10, foot: 'L' }, f: { x: 190, y: 102, a: 175, foot: 'R' } },
          { l: { x: 166, y: 132, a: -35, foot: 'R' }, f: { x: 158, y: 84, a: 90, foot: 'L' } },
          { l: { x: 202, y: 116, a: -165, foot: 'L' }, f: { x: 118, y: 108, a: 0, foot: 'R' } },
          { l: { x: 182, y: 134, a: -135, foot: 'R' }, f: { x: 144, y: 92, a: 25, foot: 'L' } },
          { l: { x: 144, y: 134, a: -65, foot: 'L' }, f: { x: 176, y: 96, a: 110, foot: 'R' } },
          { l: { x: 118, y: 112, a: 0, foot: 'R' }, f: { x: 202, y: 112, a: 180, foot: 'L' } }
        )
      ]
    },

    'enchufla-doble': {
      label: 'Enchufla Doble (Two Turns)',
      bars: [
        makeBeatFrames(
          { l: { x: 132, y: 124, a: 10, foot: 'L' }, f: { x: 190, y: 102, a: 175, foot: 'R' } },
          { l: { x: 166, y: 132, a: -35, foot: 'R' }, f: { x: 158, y: 84, a: 90, foot: 'L' } },
          { l: { x: 202, y: 114, a: 180, foot: 'L' }, f: { x: 118, y: 110, a: 0, foot: 'R' } },
          { l: { x: 186, y: 112, a: 180, foot: 'R' }, f: { x: 134, y: 112, a: 0, foot: 'L' } },
          { l: { x: 200, y: 114, a: 180, foot: 'L' }, f: { x: 120, y: 110, a: 0, foot: 'R' } },
          { l: { x: 208, y: 118, a: 175, foot: 'R' }, f: { x: 112, y: 108, a: 5, foot: 'L' } }
        ),
        makeBeatFrames(
          { l: { x: 188, y: 126, a: 190, foot: 'L' }, f: { x: 132, y: 100, a: -5, foot: 'R' } },
          { l: { x: 154, y: 132, a: 145, foot: 'R' }, f: { x: 164, y: 84, a: 90, foot: 'L' } },
          { l: { x: 118, y: 114, a: 0, foot: 'L' }, f: { x: 202, y: 110, a: 180, foot: 'R' } },
          { l: { x: 142, y: 132, a: -35, foot: 'R' }, f: { x: 178, y: 92, a: 160, foot: 'L' } },
          { l: { x: 176, y: 130, a: -120, foot: 'L' }, f: { x: 144, y: 96, a: 70, foot: 'R' } },
          { l: { x: 202, y: 112, a: 180, foot: 'R' }, f: { x: 118, y: 112, a: 0, foot: 'L' } }
        )
      ]
    },

    'dame': {
      label: 'Dame (Partner Switch CCW)',
      bars: [
        makeBeatFrames(
          { l: { x: 104, y: 122, a: -15, foot: 'L' }, f: { x: 214, y: 122, a: 195, foot: 'R' }, hands: false },
          { l: { x: 130, y: 148, a: 20, foot: 'R' }, f: { x: 206, y: 114, a: 185, foot: 'L' }, hands: false },
          { l: { x: 168, y: 156, a: -55, foot: 'L' }, f: { x: 194, y: 108, a: 175, foot: 'R' }, hands: true },
          { l: { x: 188, y: 140, a: -115, foot: 'R' }, f: { x: 164, y: 90, a: 140, foot: 'L' }, hands: true },
          { l: { x: 202, y: 122, a: -160, foot: 'L' }, f: { x: 134, y: 96, a: 60, foot: 'R' }, hands: true },
          { l: { x: 208, y: 110, a: 180, foot: 'R' }, f: { x: 118, y: 110, a: 0, foot: 'L' }, hands: true }
        )
      ]
    },

    'vacilala': {
      label: 'Vacílala (Free Clockwise Turn)',
      bars: [
        makeBeatFrames(
          { l: { x: 118, y: 116, a: 0, foot: 'L' }, f: { x: 206, y: 116, a: 180, foot: 'R' }, hands: true },
          { l: { x: 132, y: 126, a: -20, foot: 'R' }, f: { x: 186, y: 104, a: 230, foot: 'L' }, hands: false },
          { l: { x: 148, y: 136, a: -50, foot: 'L' }, f: { x: 160, y: 88, a: 315, foot: 'R' }, hands: false },
          { l: { x: 170, y: 134, a: -110, foot: 'R' }, f: { x: 136, y: 90, a: 35, foot: 'L' }, hands: true },
          { l: { x: 192, y: 122, a: -155, foot: 'L' }, f: { x: 120, y: 102, a: 15, foot: 'R' }, hands: true },
          { l: { x: 204, y: 112, a: 180, foot: 'R' }, f: { x: 116, y: 112, a: 0, foot: 'L' }, hands: true }
        )
      ]
    },

    'vacila-con-ella': {
      label: 'Vacila con Ella (Both Turn CW)',
      bars: [
        makeBeatFrames(
          { l: { x: 118, y: 116, a: 0, foot: 'L' }, f: { x: 206, y: 116, a: 180, foot: 'R' }, hands: true },
          { l: { x: 134, y: 128, a: 80, foot: 'R' }, f: { x: 186, y: 104, a: 240, foot: 'L' }, hands: false },
          { l: { x: 154, y: 136, a: 180, foot: 'L' }, f: { x: 160, y: 88, a: 325, foot: 'R' }, hands: false },
          { l: { x: 176, y: 132, a: 250, foot: 'R' }, f: { x: 136, y: 90, a: 35, foot: 'L' }, hands: true },
          { l: { x: 194, y: 120, a: 200, foot: 'L' }, f: { x: 120, y: 102, a: 15, foot: 'R' }, hands: true },
          { l: { x: 204, y: 112, a: 180, foot: 'R' }, f: { x: 116, y: 112, a: 0, foot: 'L' }, hands: true }
        )
      ]
    },

    'exhibela': {
      label: 'Exhíbela (Held Right Turn)',
      bars: [
        makeBeatFrames(
          { l: { x: 114, y: 120, a: -10, foot: 'L' }, f: { x: 206, y: 114, a: 180, foot: 'R' } },
          { l: { x: 132, y: 128, a: -25, foot: 'R' }, f: { x: 186, y: 102, a: 240, foot: 'L' } },
          { l: { x: 148, y: 136, a: -55, foot: 'L' }, f: { x: 160, y: 88, a: 330, foot: 'R' } },
          { l: { x: 170, y: 134, a: -110, foot: 'R' }, f: { x: 136, y: 92, a: 35, foot: 'L' } },
          { l: { x: 192, y: 122, a: -155, foot: 'L' }, f: { x: 120, y: 104, a: 15, foot: 'R' } },
          { l: { x: 204, y: 112, a: 180, foot: 'R' }, f: { x: 116, y: 112, a: 0, foot: 'L' } }
        )
      ]
    },

    'sombrero': {
      label: 'Sombrero (Turn & Hat Drape)',
      note: 'Shows footwork & turn path — use the video for the overhead arm weave.',
      bars: [
        makeBeatFrames(
          { l: { x: 124, y: 118, a: 0, foot: 'L' }, f: { x: 198, y: 110, a: 180, foot: 'R' } },
          { l: { x: 138, y: 126, a: -25, foot: 'R' }, f: { x: 178, y: 100, a: 255, foot: 'L' } },
          { l: { x: 152, y: 134, a: -60, foot: 'L' }, f: { x: 158, y: 92, a: 350, foot: 'R' } },
          { l: { x: 174, y: 132, a: -115, foot: 'R' }, f: { x: 136, y: 94, a: 30, foot: 'L' } },
          { l: { x: 194, y: 120, a: -155, foot: 'L' }, f: { x: 120, y: 104, a: 10, foot: 'R' } },
          { l: { x: 204, y: 112, a: 180, foot: 'R' }, f: { x: 116, y: 112, a: 0, foot: 'L' } }
        )
      ]
    },

    'setenta': {
      label: 'Setenta (16-Count Hammerlock & Unwind)',
      note: 'Shows 2-bar footwork path — use the video for hammerlock arm mechanics.',
      bars: [
        makeBeatFrames(
          { l: { x: 122, y: 116, a: 0, foot: 'L' }, f: { x: 198, y: 110, a: 180, foot: 'R' } },
          { l: { x: 136, y: 124, a: -15, foot: 'R' }, f: { x: 178, y: 102, a: 265, foot: 'L' } },
          { l: { x: 146, y: 126, a: -25, foot: 'L' }, f: { x: 172, y: 98, a: 180, foot: 'R' } },
          { l: { x: 162, y: 134, a: -85, foot: 'R' }, f: { x: 164, y: 92, a: 150, foot: 'L' } },
          { l: { x: 184, y: 126, a: -145, foot: 'L' }, f: { x: 146, y: 94, a: 80, foot: 'R' } },
          { l: { x: 198, y: 114, a: 180, foot: 'R' }, f: { x: 128, y: 106, a: 0, foot: 'L' } }
        ),
        makeBeatFrames(
          { l: { x: 184, y: 126, a: 185, foot: 'L' }, f: { x: 140, y: 100, a: 0, foot: 'R' } },
          { l: { x: 156, y: 132, a: 135, foot: 'R' }, f: { x: 162, y: 84, a: -90, foot: 'L' } },
          { l: { x: 124, y: 116, a: 0, foot: 'L' }, f: { x: 196, y: 108, a: 180, foot: 'R' } },
          { l: { x: 148, y: 134, a: -45, foot: 'R' }, f: { x: 174, y: 92, a: 155, foot: 'L' } },
          { l: { x: 180, y: 130, a: -125, foot: 'L' }, f: { x: 142, y: 96, a: 65, foot: 'R' } },
          { l: { x: 204, y: 112, a: 180, foot: 'R' }, f: { x: 118, y: 112, a: 0, foot: 'L' } }
        )
      ]
    },

    'coca-cola': {
      label: 'Coca-Cola (DQN + Inside Turn)',
      bars: [
        makeBeatFrames(
          { l: { x: 108, y: 122, a: -15, foot: 'L' }, f: { x: 204, y: 114, a: 180, foot: 'R' } },
          { l: { x: 122, y: 132, a: -35, foot: 'R' }, f: { x: 194, y: 110, a: 180, foot: 'L' } },
          { l: { x: 140, y: 144, a: -70, foot: 'L' }, f: { x: 180, y: 104, a: 175, foot: 'R' } },
          { l: { x: 168, y: 142, a: -115, foot: 'R' }, f: { x: 154, y: 86, a: 255, foot: 'L' } },
          { l: { x: 192, y: 126, a: -155, foot: 'L' }, f: { x: 128, y: 94, a: 345, foot: 'R' } },
          { l: { x: 204, y: 112, a: 180, foot: 'R' }, f: { x: 116, y: 112, a: 0, foot: 'L' } }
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
          { l: { x: 136, y: 112, a: 360, foot: 'R' }, f: { x: 184, y: 112, a: 180, foot: 'L' } }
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
          { l: { x: 136, y: 110, a: -360, foot: 'R' }, f: { x: 184, y: 110, a: -180, foot: 'L' } }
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
          { l: { x: 194, y: 110, a: 0, foot: 'R' }, f: { x: 246, y: 110, a: 180, foot: 'L' } }
        )
      ]
    },

    'al-medio': {
      label: 'Al Medio (Step to Center & Back)',
      bars: [
        makeBeatFrames(
          { l: { x: 100, y: 140, a: -25, foot: 'L' }, f: { x: 220, y: 140, a: 205, foot: 'R' } },
          { l: { x: 114, y: 128, a: -35, foot: 'R' }, f: { x: 206, y: 128, a: 215, foot: 'L' } },
          { l: { x: 128, y: 112, a: -45, foot: 'L' }, f: { x: 192, y: 112, a: 225, foot: 'R' } },
          { l: { x: 144, y: 80, a: -70, foot: 'R' }, f: { x: 176, y: 80, a: 250, foot: 'L' } },
          { l: { x: 140, y: 88, a: -60, foot: 'L' }, f: { x: 180, y: 88, a: 240, foot: 'R' } },
          { l: { x: 120, y: 124, a: -25, foot: 'R' }, f: { x: 200, y: 124, a: 205, foot: 'L' } }
        )
      ]
    }
  };

  function resolvePattern(fig) {
    if (PATTERNS[fig.id]) {
      return { ...PATTERNS[fig.id], isExact: true };
    }
    // Check prerequisites first for a close base pattern
    const builds = fig.buildsOn || [];
    for (const pid of builds) {
      if (PATTERNS[pid]) {
        return {
          ...PATTERNS[pid],
          isExact: false,
          note: `Base footwork: ${PATTERNS[pid].label} — use the video for arm/style variations.`
        };
      }
    }
    // Category fallback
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
      note: `Base footwork: ${PATTERNS[fallbackKey].label} — use the video for specific arm work.`
    };
  }

  function dancerSvg(pose, roleClass, label, dimmed, idPrefix) {
    // Draw a crisp top-down pair of shoes + subtle facing chevron around dancer's (x, y) rotated by angle `a`
    const leftActive = pose.foot === 'L';
    const rightActive = pose.foot === 'R';
    const lx = leftActive ? 7 : -2;
    const rx = rightActive ? 7 : -2;

    return `
      <g class="fw-dancer ${roleClass} ${dimmed ? 'fw-dimmed' : ''}" data-fw-dancer="${idPrefix}"
         style="transform: translate(${pose.x}px, ${pose.y}px) rotate(${pose.a}deg);">
        <path class="fw-facing" d="M 13 -9 Q 20 0 13 9" fill="none" />
        <g data-fw-foot="${idPrefix}-L" transform="translate(${lx}, -8)">
          <rect class="fw-shoe ${leftActive ? 'fw-step-active' : ''}" x="-8" y="-4.5" width="16" height="9" rx="4.5" />
          <text class="fw-foot-letter" x="0" y="2.8" text-anchor="middle">L</text>
        </g>
        <g data-fw-foot="${idPrefix}-R" transform="translate(${rx}, 8)">
          <rect class="fw-shoe ${rightActive ? 'fw-step-active' : ''}" x="-8" y="-4.5" width="16" height="9" rx="4.5" />
          <text class="fw-foot-letter" x="0" y="2.8" text-anchor="middle">R</text>
        </g>
      </g>
      <text class="fw-role-label ${roleClass} ${dimmed ? 'fw-dimmed' : ''}" data-fw-label="${idPrefix}"
            x="${pose.x}" y="${pose.y + 28}" text-anchor="middle">${label}</text>
    `;
  }

  function renderHtml(fig, beat, phraseIndex, rolePref) {
    const pattern = resolvePattern(fig);
    const numBars = pattern.bars.length;
    const barIdx = beat > 0 ? phraseIndex % numBars : 0;
    const activeBeat = beat >= 1 && beat <= 8 ? beat : 1;
    const frame = pattern.bars[barIdx][activeBeat];

    const leaderDim = rolePref === 'follower';
    const followerDim = rolePref === 'leader';

    const handClass = frame.hands ? 'fw-hand-line' : 'fw-hand-line fw-hand-open';
    const handLine = `<line data-fw-hands class="${handClass}" x1="${frame.l.x}" y1="${frame.l.y}" x2="${frame.f.x}" y2="${frame.f.y}" />`;

    const beatBadgeText =
      beat === 0
        ? 'Tap Play or a beat below'
        : beat === 4 || beat === 8
        ? `Beat ${beat} · Pause`
        : `Beat ${beat}` + (numBars > 1 ? ` · Bar ${barIdx + 1}/${numBars}` : '');

    return `
      <div class="fw-stage-wrap">
        <div class="fw-header-row">
          <span class="fw-pattern-name">👣 ${pattern.label}</span>
          <span class="fw-beat-pill" data-fw-pill>${beatBadgeText}</span>
        </div>
        <svg class="fw-svg" viewBox="0 0 320 220" role="img" aria-label="Top-down footwork diagram">
          <circle class="fw-floor-ring" cx="160" cy="110" r="88" />
          <line class="fw-floor-axis" x1="36" y1="110" x2="284" y2="110" />
          <line class="fw-floor-axis" x1="160" y1="22" x2="160" y2="198" />
          ${handLine}
          ${dancerSvg(frame.l, 'fw-leader', 'Leader', leaderDim, 'l')}
          ${dancerSvg(frame.f, 'fw-follower', 'Follower', followerDim, 'f')}
        </svg>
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

    const updateDancer = (prefix, pose, dimmed) => {
      const g = svg.querySelector(`[data-fw-dancer="${prefix}"]`);
      if (g) {
        g.style.transform = `translate(${pose.x}px, ${pose.y}px) rotate(${pose.a}deg)`;
        g.classList.toggle('fw-dimmed', dimmed);
      }
      const lbl = svg.querySelector(`[data-fw-label="${prefix}"]`);
      if (lbl) {
        lbl.setAttribute('x', pose.x);
        lbl.setAttribute('y', pose.y + 28);
        lbl.classList.toggle('fw-dimmed', dimmed);
      }
      const lFoot = svg.querySelector(`[data-fw-foot="${prefix}-L"]`);
      if (lFoot) {
        const active = pose.foot === 'L';
        lFoot.setAttribute('transform', `translate(${active ? 7 : -2}, -8)`);
        const rect = lFoot.querySelector('.fw-shoe');
        if (rect) rect.classList.toggle('fw-step-active', active);
      }
      const rFoot = svg.querySelector(`[data-fw-foot="${prefix}-R"]`);
      if (rFoot) {
        const active = pose.foot === 'R';
        rFoot.setAttribute('transform', `translate(${active ? 7 : -2}, 8)`);
        const rect = rFoot.querySelector('.fw-shoe');
        if (rect) rect.classList.toggle('fw-step-active', active);
      }
    };

    updateDancer('l', frame.l, rolePref === 'follower');
    updateDancer('f', frame.f, rolePref === 'leader');

    const hands = svg.querySelector('[data-fw-hands]');
    if (hands) {
      hands.setAttribute('x1', frame.l.x);
      hands.setAttribute('y1', frame.l.y);
      hands.setAttribute('x2', frame.f.x);
      hands.setAttribute('y2', frame.f.y);
      hands.classList.toggle('fw-hand-open', !frame.hands);
    }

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
