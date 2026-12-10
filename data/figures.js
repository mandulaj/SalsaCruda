// Cuban Salsa / Rueda de Casino Figure Catalog
// Zero-build global namespace so the app works via file:// and HTTP/GitHub Pages.
//
// Each figure is described by `anim`: a chain of half-bar blocks (see data/blocks.js), one per
// 1-2-3 / 5-6-7. The step-by-step text and the 3D animation are both generated from that chain, so
// they can never disagree. `steps` may still be given by hand to override the generated text.
//
// `sources` are the published descriptions each entry was checked against (Dec 2026).
// `verified: false` marks calls for which no published description was found.
// Note: sources describe the movement per half-bar (who turns which way, which hands, who trades
// places). The foot-by-foot wording is ordinary casino walking filled in around that.
window.SalsaApp = window.SalsaApp || {};

window.SalsaApp.LEVELS = {
  1: { label: 'Level 1 · Basics', short: 'L1 Basics' },
  2: { label: 'Level 2 · Core Rueda', short: 'L2 Core' },
  3: { label: 'Level 3 · Intermediate', short: 'L3 Inter.' },
  4: { label: 'Group Calls & Specials', short: 'Group Calls' }
};

window.SalsaApp.CATEGORIES = {
  'basic': 'Basics & Position',
  'partner-change': 'Partner Change',
  'enchufla': 'Enchufla Family',
  'turns': 'Turns & Spins',
  'arm-lock': 'Arm-Locks & Nudos',
  'group-call': 'Rueda Group Calls'
};

window.SalsaApp.HAND_HOLDS = {
  'open': 'Open (Guapea)',
  'closed': 'Closed (Abajo)',
  'two-hands': 'Two Hands',
  'crossed': 'Crossed (Right-to-Right)',
  'any': 'Any / Circle'
};

(function () {
  // ---- Source shorthands ----
  const RW = (page) => ({ title: 'ruedawiki.org', url: 'https://ruedawiki.org/index.php/' + page });
  const DIT = { title: 'Dance In Time — Rueda move tips', url: 'https://danceintime.com/info/tips-for-rueda-moves' };
  const WB = (page) => ({ title: 'Wikibooks — Rueda de Casino', url: 'https://en.wikibooks.org/wiki/Rueda_de_Casino' + (page ? '/' + page : '') });
  const DEWB = (n) => ({ title: 'Wikibooks (DE) — Rueda de Casino', url: 'https://de.wikibooks.org/wiki/Tanzen:_Salsa:_Rueda_de_Casino' + (n ? '_(' + n + ')' : '') });
  const RC = (path, title) => ({ title: title || 'rueda.casino', url: 'https://rueda.casino/' + path });
  const SS = (path) => ({ title: 'salsaselfie.com', url: 'https://salsaselfie.com/' + path });
  const SEA = { title: 'Seattle Rueda call list (PDF)', url: 'https://seattlerueda.com/wp-content/uploads/2008/06/Seattle-Rueda-Call-List.pdf' };
  const TQ = (n, label) => ({ title: 'Tanzquotient — ' + label, url: 'https://tanzquotient.org/en/courses/' + n + '/detail/' });
  const BAU = { title: 'bauwens.dev — Casino: sencilla & vacílala', url: 'https://bauwens.dev/posts/tutorials/dancing/2024-12-28-Casino-sencilla-vacilala' };

  const DQN = ['dqn-123', 'dqn-567'];
  const DAME = ['dame-123', 'dqn-567'];
  const HAMMER = ['hammer-123', 'hammerwalk-567'];
  const SOMBRERO = ['sombrero-123', 'hat-567'];

  window.SalsaApp.FIGURES = [
    // ===================== LEVEL 1: BASICS =====================
    {
      id: 'paso-basico', name: 'Paso Básico', aliases: ['Basic Step', 'Cuban Basic', 'Atrás'], translation: 'Basic step',
      level: 1, category: 'basic', handHold: 'closed', buildsOn: [],
      summary: 'Fundamental Cuban back-rock basic on 1-2-3, 5-6-7 with a pause on 4 and 8.',
      anim: ['basic-123', 'basic-567'],
      tip: 'Keep steps small and grounded underneath your hips; let the ribcage and weight transfer create the Cuban motion.',
      sources: [], verified: false
    },
    {
      id: 'guapea', name: 'Guapea', aliases: ['Open Basic', 'Rueda Basic'], translation: 'Show off / strut',
      level: 1, category: 'basic', handHold: 'open', buildsOn: ['paso-basico'],
      summary: 'Open-position home base of Rueda: small back rock on 1-2-3, small forward rock on 5-6-7 with a free-hand palm tap on 5. The leader’s left hand keeps her right hand throughout.',
      anim: ['guapea-123', 'guapea-567'],
      tip: 'Leader’s right shoulder and follower’s left shoulder point to the centre. Almost every call starts on the 1 right after Guapea.',
      sources: [RW('Guapea'), WB('Guapea'), DIT]
    },
    {
      id: 'dile-que-no', name: 'Dile Que No', aliases: ['Tell Her No', 'Cross-Body Lead', 'DQN'], translation: 'Tell her no',
      level: 1, category: 'basic', handHold: 'closed', buildsOn: ['paso-basico'],
      summary: 'Cross-body exit from closed to open: the leader steps in front on 1-2-3, then brings the follower across to his left side on 5-6-7 into Guapea.',
      anim: DQN,
      tip: 'Lead with the frame and the hand on her back, not by pulling her arm. Some schools have the leader step back on 1 instead of forward.',
      sources: [RW('Dile_que_no'), DIT, DEWB(2)]
    },
    {
      id: 'dile-que-si', name: 'Dile Que Sí', aliases: ['Tell Her Yes', 'Closed Entry'], translation: 'Tell her yes',
      level: 1, category: 'basic', handHold: 'open', buildsOn: ['guapea'],
      summary: 'From open Guapea into closed position: the leader guides the follower through a right (outside) turn and closes the embrace while the couple rotates clockwise.',
      anim: ['si-123', 'si-567'],
      tip: 'Several different figures carry this name; this is the Norwegian-standard one. Usually followed by Arriba.',
      sources: [RC('es/figure/rueda-de-casino/dile-que-si/', 'rueda.casino — dile que sí')]
    },
    {
      id: 'abajo', name: 'Abajo', aliases: ['Down', 'Pa Abajo'], translation: 'Down / backward',
      level: 1, category: 'basic', handHold: 'closed', buildsOn: ['paso-basico'],
      summary: 'In closed position the leaders walk backward and followers forward, so the whole Rueda rotates clockwise — the reverse of Arriba.',
      anim: ['abajo-123', 'abajo-567'],
      tip: 'Abajo = leaders back up (circle turns clockwise); Arriba = leaders walk forward (counter-clockwise).',
      sources: [WB(), RC('rueda/beginner/free/', 'rueda.casino — beginner figures'), RW('Abajo')]
    },
    {
      id: 'arriba', name: 'Arriba', aliases: ['Up', 'Pa Arriba', 'Vamos Arriba'], translation: 'Up / forward',
      level: 1, category: 'basic', handHold: 'closed', buildsOn: ['abajo'],
      summary: 'Travel counter-clockwise around the Rueda circle in closed position: leaders walk forward, followers backward.',
      anim: ['arriba-123', 'arriba-567'],
      tip: 'Keep the whole circle evenly spaced so couples do not bunch up.',
      sources: [RW('Arriba'), SEA]
    },
    {
      id: 'al-medio', name: 'Al Medio', aliases: ['Al Centro', 'Pa’l Medio', '¡La Rueda!'], translation: 'To the middle',
      level: 1, category: 'basic', handHold: 'closed', buildsOn: ['paso-basico'],
      summary: 'Closed-position starting step of a Rueda: the couple rocks away from the circle on 1-2-3 (joined hands up) and in toward the centre on 5-6-7 (hands down).',
      anim: ['medio-123', 'medio-567'],
      tip: 'This is the call that starts a Rueda; Arriba or Dile Que No usually follows.',
      sources: [RW('Al_medio'), RC('abaco/beginner/', 'rueda.casino — beginner figures')]
    },
    {
      id: 'bulla', name: 'Bulla', aliases: ['Una Bulla', 'La Bulla'], translation: 'Noise / commotion',
      level: 1, category: 'group-call', handHold: 'open', buildsOn: ['guapea'],
      summary: 'Rhythm call over Guapea: everyone shouts on beat 5. (Suena = stomp on 5; Bulla Doble = shout on 5 and 6.)',
      anim: ['guapea-123', 'guapea-567'],
      steps: [{
        c123: { cue: 'Guapea back rock', leader: '1: Left back · 2: Recover right · 3: Left closes', follower: '1: Right back · 2: Recover left · 3: Right closes' },
        c567: { cue: 'Shout on 5', leader: '5: Right forward + shout "¡Eh!" · 6: Recover left · 7: Right closes', follower: '5: Left forward + shout · 6: Recover right · 7: Left closes' }
      }],
      tip: 'Feet keep the Guapea rhythm; it is a shout, not a clap.',
      sources: [SEA, DIT, RW('Bulla')]
    },
    {
      id: 'fly', name: 'Fly · Línea · Rolín', aliases: ['Coge Fly', 'Coge Línea', 'Coge Rolling', 'Un Fly', 'Una Línea', 'Rolling', 'Los Tres', 'Festival de Fly'], translation: 'Fly ball / line drive / ground ball (baseball)',
      level: 1, category: 'group-call', handHold: 'open', buildsOn: ['guapea'],
      summary: 'Baseball clap calls over Guapea: on beat 1 everyone releases and claps once — Fly high above the head, Línea at hip height, Rolín just above the floor. Guapea resumes on 5.',
      anim: ['fly-123', 'guapea-567'],
      tip: 'One clap, exactly on 1. Some schools clap toward the centre, others turn to the neighbour behind them.',
      sources: [RC('abaco/beginner/', 'rueda.casino — fly, línea, rolín'), WB('Fly'), DEWB(2), SEA, DIT],
      variants: [
        { key: 'fly', name: 'Fly (high)' },
        { key: 'linea', name: 'Línea (middle)', anim: ['linea-123', 'guapea-567'], summary: 'Same as Fly, but the single clap on beat 1 is at hip height — a line drive.' },
        { key: 'rolin', name: 'Rolín / Rolling (low)', anim: ['rolin-123', 'guapea-567'], summary: 'Same as Fly, but the single clap on beat 1 is low, just above the floor — scooping up a ground ball. Bend the knees, not the back.' },
        { key: 'tres', name: 'Los Tres', anim: ['tres-123', 'guapea-567'], summary: 'All three baseball claps in a row: high on 1, middle on 2, low on 3, then Guapea again on 5. Also called Festival de Fly.' }
      ]
    },
    {
      id: 'fly-parriba', name: 'Fly pa’rriba · pa’bajo', aliases: ['Fly pa Arriba', 'Fly pa Abajo', 'Fly parriba', 'Fly pabajo'], translation: 'Fly going forward / going back',
      level: 1, category: 'group-call', handHold: 'closed', buildsOn: ['fly', 'arriba'],
      summary: 'Fly while the Rueda walks: Arriba (leaders forward, followers back) with the Fly clap above the head on 1, then straight back into the hold and keep walking.',
      anim: ['flyarriba-123', 'arriba-567'],
      animExact: false,
      tip: 'Entered from memory of class, no published description found — check the details with your teacher.',
      sources: [TQ(102150, 'Salsa 2 entry requirements')], verified: false,
      variants: [
        { key: 'arriba', name: 'Pa’rriba (walking forward)' },
        { key: 'abajo', name: 'Pa’bajo (walking back)', anim: ['flyabajo-123', 'abajo-567'], summary: 'Fly pa’bajo: the same clap on 1 while the Rueda walks Abajo (leaders backward, followers forward).' }
      ]
    },
    {
      id: 'rojo-verde', name: 'Rojo · Verde', aliases: ['Rojo', 'Verde', 'Semáforo', 'Foto', 'Freeze'], translation: 'Red · green (traffic light)',
      level: 1, category: 'group-call', handHold: 'any', buildsOn: ['guapea'],
      summary: 'Traffic light: on "Rojo" everyone freezes on the spot and holds the pose; on "Verde" the Rueda carries on exactly where it stopped. There are no steps.',
      anim: ['guapea-123', 'guapea-567', 'freeze', 'freeze'],
      tip: 'Shown as one bar of Guapea and one bar frozen; in class the caller decides how long the red light lasts. The nearest published call is "Foto" (freeze until the caller claps).',
      sources: [TQ(102150, 'Salsa 2 entry requirements'), DEWB(2)], verified: false
    },
    {
      id: 'tarro', name: 'Tarro', aliases: ['Un Tarro', 'Tarrito'], translation: 'Horn (as in cuckold’s horns)',
      level: 1, category: 'partner-change', handHold: 'closed', buildsOn: ['arriba'],
      summary: 'Partner change from closed position (during Arriba): the leader raises the follower’s right hand, passes under it on the inside of the circle and walks forward to the next follower.',
      anim: ['tarro-123', 'basic-567'],
      tip: '"Mentira" right after it = half a Tarro on 1-2-3, then turn back to your own partner on 5-6-7 (the fake-out).',
      sources: [RW('Un_tarro'), SEA, DEWB(4), RC('abaco/beginner/', 'rueda.casino — beginner figures')]
    },
    {
      id: 'dame', name: 'Dame', aliases: ['Dame Una', 'Dame Otra', 'Next Partner'], translation: 'Give me (one)',
      level: 1, category: 'partner-change', handHold: 'open', buildsOn: ['guapea', 'dile-que-no'],
      summary: 'The classic Rueda partner switch: leaders go to the next follower on their right (counter-clockwise) on 1-2-3 and bring her across with Dile Que No on 5-6-7.',
      anim: DAME,
      tip: 'Followers keep their slot. On the 5-6-7 before it, leaders already turn right toward the next follower and followers turn toward the centre.',
      sources: [RW('Dame'), WB('Dame'), DIT, SEA]
    },
    {
      id: 'dame-dos', name: 'Dame Dos', aliases: ['Give Me Two', 'Skip One'], translation: 'Give me two',
      level: 1, category: 'partner-change', handHold: 'open', buildsOn: ['dame'],
      summary: 'Leaders skip the next follower and go to the second one counter-clockwise, then Dile Que No. (Dame Tres / Cuatro: the 3rd / 4th.)',
      anim: ['dame2-123', 'dqn-567'],
      tip: 'Start moving as soon as the previous follower has passed you; be at the new follower’s side by beat 4.',
      sources: [RW('Dame_dos'), SEA, DIT, RC('rueda/beginner/free/', 'rueda.casino — beginner figures')]
    },
    {
      id: 'dame-una-con-una', name: 'Dame Una con Una', aliases: ['Dame con Palmada'], translation: 'Give me one with one (clap)',
      level: 1, category: 'partner-change', handHold: 'open', buildsOn: ['dame'],
      summary: 'A Dame with one clap on beat 7 of the bar before the Dile Que No. (Miami-style circles clap on the following 1.)',
      anim: ['guapea-123', 'clap7-567', 'dame-123', 'dqn-567'],
      tip: 'Hands are free from the 5, so both can clap in front of the chest on 7.',
      sources: [RC('abaco/beginner/', 'rueda.casino — beginner figures'), SEA, WB()]
    },
    {
      id: 'enchufla', name: 'Enchufla', aliases: ['Enchufa', 'Plug In', 'Enchufla y Dame', 'Enchufla con Dile Que No'], translation: 'Plug in / connect',
      level: 1, category: 'enchufla', handHold: 'open', buildsOn: ['guapea', 'dile-que-no'],
      summary: 'Follower turns left under the leader’s raised left arm as partners trade places (1-2-3); in a Rueda the leaders then walk on to the next follower (5-6-7) and finish with Dile Que No.',
      anim: ['enchufla-123', 'release-567', ...DQN],
      tip: 'Moving on to the next follower is the default in a Rueda. Staying with your partner is its own call: "Enchufla y quédate".',
      sources: [DIT, WB('Enchufa'), SEA, RW('Enchufla')],
      variants: [
        { key: 'dame', name: 'Rueda (next partner)' },
        { key: 'quedate', name: 'Con Dile Que No · quédate (same partner)', anim: ['enchufla-123', 'settle-567', ...DQN], summary: 'Enchufla y quédate: trade places on 1-2-3, stay with your own partner, then Dile Que No brings her back to your left.' }
      ]
    },

    // ===================== LEVEL 2: CORE RUEDA =====================
    {
      id: 'pa-ti-pa-mi', name: "Pa' Ti Pa' Mí", aliases: ['Para Ti Para Mí'], translation: 'For you, for me',
      level: 2, category: 'enchufla', handHold: 'open', buildsOn: ['enchufla', 'dile-que-no'],
      summary: 'Three quick swaps with the same partner — Enchufla over her head, the leader under the arm, Enchufla again — then Dile Que No. (Cuban variant: a clap game — clap to the centre, touch the neighbour’s hands behind, clap centre, touch partner’s hands.)',
      anim: ['enchufla-123', 'alarde-567', 'enchufla-123', 'settle-567', ...DQN],
      tip: 'No Guapea between the swaps: keep the joined hand up and keep walking.',
      sources: [DIT, WB()]
    },
    {
      id: 'enchufla-doble', name: 'Enchufla Doble', aliases: ['Double Enchufla'], translation: 'Double plug-in',
      level: 2, category: 'enchufla', handHold: 'open', buildsOn: ['enchufla'],
      summary: 'Half an Enchufla, stopped on 4 with the leader’s right hand on her back and sent back to place, then a full Enchufla and on to the next follower (or Dile Que No with your own if "y quédate").',
      anim: ['enchufla-123', 'check-567', 'enchufla-123', 'release-567', ...DQN],
      tip: 'The stop is a soft hand on her back, not a block.',
      sources: [RW('Enchufla_Doble'), DIT]
    },
    {
      id: 'enchufla-con-mambo', name: 'Enchufla con Mambo', aliases: ['Enchufla y Mambo'], translation: 'Enchufla with mambo',
      level: 2, category: 'enchufla', handHold: 'open', buildsOn: ['enchufla'],
      summary: 'Full Enchufla, then partners stand side by side and do 8 counts of mambo taps (leader starts with the right foot, follower with the left), then Dame.',
      anim: ['enchufla-123', 'settle-567', 'mambo-123', 'mambo-567', ...DAME],
      tip: 'Tap pattern differs by school: tap-step four times, or "tap, tap, tap-tap-tap".',
      sources: [RW('Enchufla_con_Mambo'), DIT]
    },
    {
      id: 'enchufla-al-centro', name: 'Enchufla al Medio', aliases: ["Enchufla p'al Medio", 'Enchufla al Centro'], translation: 'Enchufla to the middle',
      level: 2, category: 'enchufla', handHold: 'open', buildsOn: ['enchufla', 'al-medio'],
      summary: 'Full Enchufla, then leaders step into the centre and back out at the follower’s right while followers do the opposite, then Dame.',
      anim: ['enchufla-123', 'settle-567', 'inout-123', 'outin-567', ...DAME],
      tip: 'The in-and-out can be repeated until the next call.',
      sources: [RW('Enchufla_al_Medio'), DIT]
    },
    {
      id: 'vacilala', name: 'Vacílala', aliases: ['Vacila', 'Vacílala Sencilla'], translation: 'Check her out',
      level: 1, category: 'turns', handHold: 'open', buildsOn: ['guapea', 'dile-que-no'],
      summary: 'The leader pulls and releases on 1-2; the follower walks two free clockwise turns across his front to his right side, is caught on 7, then Dile Que No.',
      anim: ['vacila-123', 'vacila-567', ...DQN],
      tip: 'The leader preps with the left hand into the circle on 7, then pulls it left and lets go. Some schools teach a single turn.',
      sources: [RW('Vacilala'), DIT, BAU]
    },
    {
      id: 'vuelta-derecha', name: 'Vuelta a la Derecha', aliases: ['Vuelta', 'Right Turn', 'Giro a la Derecha'], translation: 'Turn to the right',
      level: 1, category: 'turns', handHold: 'open', buildsOn: ['guapea'],
      summary: 'Right turn for the follower: after the Guapea rock on 1-2-3 the leader raises his left hand and she turns right on the spot under it on 5-6-7.',
      anim: ['guapea-123', 'vuelta-567'],
      animExact: false,
      tip: 'The course page only says "right turn for followers"; turning on 5-6-7 under the left arm is the usual form (salsaselfie: the classic Vuelta on 5-6-7).',
      sources: [TQ(102150, 'Salsa 2 entry requirements'), SS('2021/07/11/cuban-salsa-giro-habanero/')]
    },
    {
      id: 'enchufla-para-siempre', name: 'Enchufla para Siempre', aliases: ['Enchufla Continuado', 'Sencilla Continuado'], translation: 'Enchufla forever',
      level: 1, category: 'enchufla', handHold: 'open', buildsOn: ['enchufla'],
      summary: 'Enchuflas in a row: her left turn on 1-2-3, his turn under the arm on 5-6-7, again and again until the leader ends it with a normal Enchufla and Dile Que No. The course page describes it only as "multiple left turns"; this sequence follows the "sencilla continuado" described by bauwens.dev.',
      anim: ['enchufla-123', 'alarde-567', 'enchufla-123', 'alarde-567', 'enchufla-123', 'settle-567', ...DQN],
      animExact: false,
      tip: 'Shown with two repeats; dance as many as you like.',
      sources: [TQ(102150, 'Salsa 2 entry requirements'), BAU], verified: false
    },
    {
      id: 'directo', name: 'Directo', aliases: ['Dame Directo', 'Al Directo'], translation: 'Direct',
      level: 3, category: 'partner-change', handHold: 'open', buildsOn: ['guapea', 'dame'],
      summary: 'Partner change without Dile Que No: on 1-2-3 the leader passes his partner on the outside and goes straight to the next follower, on 5-6-7 they are already in Guapea.',
      anim: ['directo-123', 'guapea-567'],
      tip: 'Leaders push off her left hand with the right as they pass (German Wikibooks).',
      sources: [SEA, DEWB(2), RW('Al_Directo'), TQ(102169, 'Salsa 4 entry requirements')]
    },
    {
      id: 'pelota-loca', name: 'Pelota Loca', aliases: ['Crazy Ball'], translation: 'Crazy ball',
      level: 3, category: 'partner-change', handHold: 'open', buildsOn: ['pelota', 'enchufla'],
      summary: 'Enchufla for 8, then stomp-clap-stomp-clap, stomp-clap-clap-clap on beats 1 to 8, then Dame to the next follower.',
      anim: ['enchufla-123', 'settle-567', 'loca-123', 'loca-567', ...DAME],
      tip: 'The claps on 4 and 8 fall on the pause, which is what makes it "crazy".',
      sources: [DIT, WB('Pelota_Loca'), TQ(102169, 'Salsa 4 entry requirements')]
    },
    {
      id: 'vacila-con-ella', name: 'Vacílense los Dos', aliases: ['Vacila con Ella', 'Vacílense'], translation: 'Both show off',
      level: 2, category: 'turns', handHold: 'open', buildsOn: ['vacilala'],
      summary: 'Vacílala where the leader also turns once on the spot (right with her, or left against her — schools differ), then catches her for Dile Que No.',
      anim: ['vacilaL-123', 'vacilaL-567', ...DQN],
      tip: 'Spot your partner so you can catch her on 7.',
      sources: [DIT]
    },
    {
      id: 'exhibela', name: 'Exhíbela', aliases: ['Exhíbala', 'Exhibe'], translation: 'Show her off',
      level: 2, category: 'turns', handHold: 'closed', buildsOn: ['dile-que-no'],
      summary: 'From closed position the leader opens as for half a Dile Que No and turns the follower once to her right under his left arm toward the centre and back, then Dile Que No.',
      anim: ['exhibe-123', 'exhibe-567', ...DQN],
      tip: 'A spot turn from closed position — not a travelling turn. Many Cubans treat it as the same as Sácala.',
      sources: [RC('figure/rueda-de-casino/exhibela/', 'rueda.casino — exhíbela'), WB('Exh%C3%ADbala'), DIT]
    },
    {
      id: 'sacala', name: 'Sácala', aliases: ['Take Her Out'], translation: 'Take her out',
      level: 3, category: 'turns', handHold: 'closed', buildsOn: ['exhibela', 'dile-que-no'],
      summary: 'From side-by-side position the leader takes the follower out into the circle and straight back to his right side, staying facing the centre himself; a longer, showier Exhíbela. Resolves with Dile Que No.',
      anim: ['sacala-123', 'sacala-567', ...DQN],
      tip: 'Usually led with the right hand; the leader does not turn.',
      sources: [RW('Sacala'), RC('figure/rueda-de-casino/sacala/', 'rueda.casino — sácala'), SS('2024/12/06/cuban-salsa-exhibela-is-the-same-as-sacala/')]
    },
    {
      id: 'prima', name: 'Prima', aliases: ['Adiós', 'La Prima'], translation: 'Cousin (Miami: Goodbye)',
      level: 3, category: 'partner-change', handHold: 'open', buildsOn: ['guapea', 'dame'],
      summary: 'From Guapea the leader pulls the follower into an embrace on 3 with the joined hands raised, the couple turn half to the right together, then the leader ducks out under the raised arm and Dames to the next follower.',
      anim: ['prima-123', 'prima-567', ...DAME],
      tip: 'Cuban schools say Prima, Miami says Adiós — same figure.',
      sources: [RW('Prima'), DIT, BAU]
    },
    {
      id: 'prima-con-la-hermana', name: 'Prima con la Hermana', aliases: ['Adiós con la Hermana', 'Prima y Hermana'], translation: 'Cousin with the sister',
      level: 3, category: 'enchufla', handHold: 'open', buildsOn: ['prima', 'enchufla'],
      summary: 'Prima, but instead of leaving, the leader turns right under the raised arm to face his partner, then a normal Enchufla and on to the next follower (some schools: Dile Que No with the same partner).',
      anim: ['prima-123', 'prima-567', 'under-123', 'settle-567', 'enchufla-123', 'release-567', ...DQN],
      tip: '"La hermana" is the Enchufla.',
      sources: [RW('Prima_con_Hermana'), RC('vocabulary/prima-con-la-hermana/', 'rueda.casino — prima con la hermana'), DIT]
    },
    {
      id: 'adios-con-la-hermana', name: 'Prima con la Familia', aliases: ['La Familia', 'Familia', 'Prima con la Tía', 'Prima y la Hermana y la Tía'], translation: 'Cousin with the family',
      level: 3, category: 'enchufla', handHold: 'open', buildsOn: ['prima-con-la-hermana'],
      summary: 'Prima con la Hermana, then after the Enchufla the leader hooks elbows with his partner and they walk a full circle around each other for 8 counts before the Dame.',
      anim: ['prima-123', 'prima-567', 'under-123', 'settle-567', 'enchufla-123', 'settle-567', 'walk-123', 'walk-567', ...DAME],
      animExact: false,
      tip: 'Seattle list: lock arms and walk around left to right, waving the free (outer) hand. That list counts 32 for the whole figure, this version 40 — follow your teacher on the timing.',
      sources: [RW('Prima_con_Familia'), SEA, DEWB(3)]
    },
    {
      id: 'sombrero', name: 'Sombrero', aliases: ['Hat', 'El Sombrero'], translation: 'Hat',
      level: 2, category: 'arm-lock', handHold: 'crossed', buildsOn: ['vacilala', 'dile-que-no'],
      summary: 'Crossed hands, right over left: the follower walks two clockwise turns to the leader’s right side, then the arms are lifted over both heads — his right behind her neck, his left behind his own — release, Dile Que No.',
      anim: [...SOMBRERO, ...DQN],
      tip: 'Take right-to-right on top on the 7 before. Hands come down in the cross on 5, up on 6, land on 7.',
      sources: [RW('Sombrero'), WB('Sombrero'), DIT, BAU]
    },
    {
      id: 'sombrero-doble', name: 'Sombrero Doble', aliases: ['Double Hat'], translation: 'Double hat',
      level: 3, category: 'arm-lock', handHold: 'crossed', buildsOn: ['sombrero'],
      summary: 'Sombrero to the leader’s right, then the follower is sent back across with a left turn into a mirrored sombrero on his left, then turned right back to his right side into the final hat, and Dile Que No. Not simply two Sombreros in a row.',
      anim: [...SOMBRERO, 'dqn-123', 'crossleft-567', 'sombrero-123', 'hat1-567', ...DQN],
      animExact: false,
      tip: 'The final hat is usually with the right hand only.',
      sources: [RW('Sombrero_Doble'), DIT, DEWB()]
    },
    {
      id: 'setenta', name: 'Setenta', aliases: ['70', 'Seventy', 'Setenta Cubana'], translation: 'Seventy',
      level: 2, category: 'arm-lock', handHold: 'two-hands', buildsOn: ['vacilala', 'enchufla'],
      summary: 'The signature Cuban figure: two-hand right turn walking the follower into a hammerlock (8), two-hand Enchufla out of it with the leader passing under his own right arm (8), a second Enchufla (8), then Dile Que No.',
      anim: [...HAMMER, 'enchufla2h-123', 'alarde-567', 'enchufla-123', 'settle-567', ...DQN],
      tip: 'The hammerlock takes the whole first 8: turn on 1-2-3, walk around on 5-6-7. Keep the right hand low at her hip.',
      sources: [RW('Setenta'), SS('2018/12/28/cuban-salsa-setenta-70/'), DIT, BAU, DEWB(4)],
      variants: [
        { key: 'classic', name: 'Full version (3 eights + Dile Que No)' },
        { key: 'simple', name: 'Simple (one Enchufla)', anim: [...HAMMER, 'enchufla2h-123', 'settle-567', ...DQN], summary: 'Setenta simple, the three-bar form: two-hand right turn into the hammerlock (8), one two-hand Enchufla out of it (8), then Dile Que No.' },
        { key: 'alarde', name: 'Con Alarde (short)', anim: [...HAMMER, 'enchufla2h-123', 'alardeshort-567', ...DQN], summary: 'Setenta con Alarde, the equally common short form: hammerlock (8), two-hand Enchufla, then the leader drapes his right hand over his own head and goes straight to Dile Que No — no second Enchufla.' }
      ]
    },
    {
      id: 'coca-cola', name: 'Coca-Cola', aliases: ['Dile Que No con Coca-Cola', 'Left Turn'], translation: 'Coca-Cola',
      level: 3, category: 'turns', handHold: 'closed', buildsOn: ['dile-que-no'],
      summary: 'Dile Que No with a travelling left (counter-clockwise) turn for the follower on 5-6-7, under the leader’s left arm or led from the shoulder; she ends back at his right side and a second, plain Dile Que No finishes it.',
      anim: ['dqn-123', 'coca-567', ...DQN],
      tip: 'In Cuban salsa "Coca-Cola" is the general word for a follower’s left turn.',
      sources: [SS('2023/04/15/cuban-salsa-why-are-left-turns-called-coca-cola/'), SS('2022/02/09/cuban-salsa-the-coca-cola-left-turn/'), DEWB()]
    },
    {
      id: 'kentucky', name: 'Kentucky', aliases: [], translation: 'Kentucky',
      level: 2, category: 'enchufla', handHold: 'two-hands', buildsOn: ['enchufla-doble', 'dile-que-no'],
      summary: 'Two-hand figure on Enchufla Doble footwork: left arm over her head on the first 1-2-3, right arm over her head on the second, then the leader does a tight right hook turn on 5-6-7 with only his left arm overhead, and Dile Que No.',
      anim: ['enchufla2h-123', 'check-567', 'enchufla2h-123', 'hook-567', ...DQN],
      animExact: false,
      tip: 'During the hook turn the right hand stays planted on your own left shoulder.',
      sources: [DIT, SS('2019/11/02/cuban-salsa-kentucky/')]
    },
    {
      id: 'evelyn', name: 'Evelyn', aliases: ['Evelyn de Cuba'], translation: 'Evelyn',
      level: 2, category: 'enchufla', handHold: 'open', buildsOn: ['enchufla', 'dile-que-no'],
      summary: 'Enchufla, then the leader does a quick clockwise hook turn keeping the hand low and switching hands behind his back, and finishes with a right-hand-led Dile Que No. (Miami variant: Enchufla Doble entry and the follower is passed behind the back to the next leader.)',
      anim: ['enchufla-123', 'hook-567', ...DQN],
      tip: 'Keep the hand that did the Enchufla low — it makes the hook turn possible.',
      sources: [RW('Evelyn_de_Cuba'), SS('2020/11/29/cuban-salsa-el-dedo-por-abajo/')]
    },
    {
      id: 'dedo', name: 'El Dedo', aliases: ['Dedo', 'Dedo por Arriba', 'Dedo pa’rriba', 'Pinky'], translation: 'The (little) finger',
      level: 3, category: 'enchufla', handHold: 'crossed', buildsOn: ['vacilala', 'enchufla'],
      summary: 'Right-to-right figure: the follower’s travelling right turn around the leader, right-to-right Enchufla, the leader’s hook turn switching hands behind his back, a second Enchufla, then Dile Que No.',
      anim: ['dedo-123', 'dedowalk-567', 'enchuflaR-123', 'hook-567', 'enchufla-123', 'settle-567', ...DQN],
      tip: 'The caller’s hand signal is a raised little finger. Some schools have the leader walk under the arm instead of the hook turn.',
      sources: [WB('El_Dedo'), RW('El_Dedo'), RC('figure/casino/el-dedo/', 'rueda.casino — el dedo'), BAU],
      variants: [
        { key: 'abajo', name: 'Hook turn (hands low)' },
        { key: 'arriba', name: 'Por arriba (under the arm)', animExact: false, anim: ['dedo-123', 'dedowalk-567', 'enchuflaR-123', 'under-567', 'enchufla-123', 'settle-567', ...DQN], summary: 'Dedo por arriba: as El Dedo, but instead of the hook turn with the hands low behind his back the leader turns under the raised arm. This is the version named in the Tanzquotient syllabus; the exact hand path is not published, so the animation is an approximation.' }
      ]
    },
    {
      id: 'montana', name: 'Montaña', aliases: ['Mountain', 'La Montaña', 'Dedo (Montaña)'], translation: 'Mountain',
      level: 3, category: 'arm-lock', handHold: 'crossed', buildsOn: ['sombrero', 'dedo', 'enchufla'],
      summary: 'El Dedo with two hands in a crossed hold: Sombrero-style right turn without the hat, two-hand Enchufla, the leader’s hook turn under the joined arms, a second two-hand Enchufla finishing in the Sombrero, then Dile Que No.',
      anim: ['dedoX-123', 'dedowalkX-567', 'enchuflaX-123', 'hookup-567', 'enchuflaX-123', 'hatpose-567', ...DQN],
      tip: 'The arms rise and fall four times — that is the "mountain".',
      sources: [RW('Montana'), RC('figure/casino/montana/', 'rueda.casino — montaña'), DIT, SS('2019/08/29/cuban-salsa-montana/')]
    },
    {
      id: 'caminala', name: 'Camínala', aliases: ['Walk Her'], translation: 'Walk her',
      level: 2, category: 'turns', handHold: 'closed', buildsOn: ['dile-que-no'],
      summary: 'Walking call. Seattle call list: the circle rotates counter-clockwise, the leaders touching their own follower’s hand on 5 and the hand of the follower on their right on 3. The animation below does not show that yet — it is a placeholder walk.',
      anim: ['paseo-123', 'paseo-567', ...DQN],
      animExact: false,
      tip: 'Check with your teacher what this call means in your school.',
      sources: [SEA]
    },
    {
      id: 'paseala', name: 'Paséala', aliases: ['Stroll Her', 'Cruzado Lateral'], translation: 'Stroll her',
      level: 2, category: 'turns', handHold: 'closed', buildsOn: ['dile-que-no', 'exhibela'],
      summary: 'From side-by-side position the leader walks the follower across in front of him to his left and back to his right, a figure-8 stroll repeated until Dile Que No. (Miami variant: she is led counter-clockwise behind his back with a hand change.)',
      anim: ['paseo-123', 'paseo-567', ...DQN],
      tip: 'She pivots in the corners on 3-4 and 7-8; you side-step the opposite way.',
      sources: [SS('2022/04/25/cuban-salsa-paseala-continuado/'), RC('vocabulary/paseala/', 'rueda.casino — paséala'), RW('Paseala')]
    },
    {
      id: 'flor', name: 'Flor', aliases: ['La Flor'], translation: 'Flower',
      level: 2, category: 'group-call', handHold: 'open', buildsOn: ['al-medio', 'enchufla-al-centro'],
      summary: 'Called in the al-medio structure: leaders step into the centre with joined hands, bowing in and sweeping the arms up as they step back out, then followers do the same, alternating like opening petals.',
      anim: ['flor-123', 'flor-567'],
      tip: 'Repeats until the next call.',
      sources: [DEWB(2), RC('figure/rueda-de-casino/flor/', 'rueda.casino — flor')]
    },
    {
      id: 'cero', name: 'Cero', aliases: ['Zero'], translation: 'Zero',
      level: 2, category: 'enchufla', handHold: 'open', buildsOn: ['enchufla', 'dile-que-no'],
      summary: 'After an Enchufla the leader steps back and into the circle with a clap on 7, then spins out counter-clockwise while the follower repeats the step-in and clap; back to the same partner for Dile Que No. Schools differ: elsewhere one role walks a six-step circle (a "zero") around their neighbour.',
      anim: ['enchufla-123', 'centerclap-567', 'spinout-123', 'regroup-567', ...DQN],
      animExact: false,
      tip: 'rueda.casino itself notes there are "a few different ways of dancing" this one.',
      sources: [RW('Cero'), DEWB(), RC('figure/rueda-de-casino/cero/', 'rueda.casino — cero')]
    },
    {
      id: 'pelota', name: 'Pelota', aliases: ['Pelota Una', 'Pelota Uno', 'Pelota Dos', 'Pelota Tres'], translation: 'Ball (baseball)',
      level: 2, category: 'partner-change', handHold: 'open', buildsOn: ['enchufla', 'dame'],
      summary: 'Enchufla with a clap: turn the follower on 1-2-3, release, and clap once on 7 while walking to the next follower, then Dile Que No with the new partner.',
      anim: ['enchufla-123', 'releaseclap-567', ...DQN],
      tip: 'US variant: stamp on 1 and 3, clap on 5 and 7 after the Enchufla.',
      sources: [RC('vocabulary/pelota/', 'rueda.casino — pelota'), RW('Pelota_Uno'), DEWB(3), WB('Pelota')],
      variants: [
        { key: 'uno', name: 'Una (1 clap)' },
        { key: 'dos', name: 'Dos (2 claps)', summary: 'Pelota Dos: Enchufla, then two claps on 7-8 while walking to the next follower, Dile Que No.' },
        { key: 'tres', name: 'Tres (3 claps)', summary: 'Pelota Tres: Enchufla, then three claps on 7-8-1 while walking to the next follower, Dile Que No.' }
      ]
    },

    // ===================== LEVEL 3: INTERMEDIATE =====================
    {
      id: 'setenta-complicado', name: 'Setenta Complicado', aliases: ['70 Complicado'], translation: 'Complicated seventy',
      level: 3, category: 'arm-lock', handHold: 'two-hands', buildsOn: ['setenta', 'enchufla'],
      summary: 'Setenta hammerlock, then instead of unwinding in front the leader passes the follower behind his back (back-to-back) and turns right under his own left arm to face her; two-hand Enchufla, Dile Que No.',
      anim: [...HAMMER, 'alardeshort-567', 'hookup-567', 'enchufla2h-123', 'settle-567', ...DQN],
      animExact: false,
      steps: [
        { c123: { cue: 'Hammerlock turn', leader: '1: Left forward (two hands) · 2: Right, raise left hand, right hand low · 3: Left, walk around her', follower: '1: Right forward · 2: Left, turn right under his left arm · 3: Right, left arm folds behind back' },
          c567: { cue: 'Walk the half-circle', leader: '5: Right · 6: Left · 7: Right, facing her in hammerlock', follower: '5: Left · 6: Right · 7: Left, facing leader' } },
        { c123: { cue: 'Pull her behind the back', leader: '1: Left crosses in front, turn back to her · 2: Right · 3: Left, draw her from your right to your left behind you', follower: '1: Right forward · 2: Left · 3: Right, pass behind his back' },
          c567: { cue: 'Leader hook turn', leader: '5: Right hooks behind · 6: Left, turn right under own left arm · 7: Right, face her, both hands held', follower: '5: Left · 6: Right · 7: Left, face leader' } },
        { c123: { cue: 'Two-hand Enchufla', leader: '1: Left forward · 2: Right, left hand over her head · 3: Left, trade places', follower: '1: Right forward · 2: Left, turn left half · 3: Right' },
          c567: { cue: 'Set her on the right', leader: '5: Right · 6: Left · 7: Right, release her left hand, right hand to her back', follower: '5: Left · 6: Right · 7: Left at his right side' } },
        { c123: { cue: 'Dile Que No: step in front & open the door', leader: '1: Left forward, in front of partner · 2: Recover right · 3: Left in place, body opened left', follower: '1: Right back · 2: Recover left · 3: Right in place, wait for the lead' },
          c567: { cue: 'Bring her across to your left', leader: '5: Right small step right · 6: Left in place turning left · 7: Right closes facing partner', follower: '5: Left forward across · 6: Right forward turning left · 7: Left back into Guapea' } }
      ],
      tip: 'Each of the three eights is a 180° place change.',
      sources: [RW('Setenta_Complicado'), SS('2019/01/08/cuban-salsa-setenta-complicado/'), DEWB(4)]
    },
    {
      id: 'setenta-y-uno', name: 'Setenta y Uno', aliases: ['71'], translation: 'Seventy-one',
      level: 3, category: 'arm-lock', handHold: 'two-hands', buildsOn: ['setenta'],
      summary: 'Shortened Setenta: hammerlock, unwind with an Enchufla and hook the right elbow over the follower’s left arm (gancho), then Dile Que No. (72 adds a second hook.)',
      anim: [...HAMMER, 'enchufla2h-123', 'alardeshort-567', ...DQN],
      animExact: false,
      steps: [
        { c123: { cue: 'Hammerlock turn', leader: '1: Left forward (two hands) · 2: Right, raise left hand, right hand low · 3: Left, walk around her', follower: '1: Right forward · 2: Left, turn right under his left arm · 3: Right, left arm folds behind back' },
          c567: { cue: 'Walk the half-circle', leader: '5: Right · 6: Left · 7: Right, facing her in hammerlock', follower: '5: Left · 6: Right · 7: Left, facing leader' } },
        { c123: { cue: 'Unwind with Enchufla', leader: '1: Left back · 2: Right, raise left hand · 3: Left, trade places, keep both hands', follower: '1: Right forward · 2: Left, turn left out of hammerlock · 3: Right' },
          c567: { cue: 'Gancho (elbow hook)', leader: '5: Right · 6: Left, lift right elbow over her left forearm · 7: Right, she is hooked at your right side', follower: '5: Left · 6: Right · 7: Left at his right side' } },
        { c123: { cue: 'Dile Que No: step in front & open the door', leader: '1: Left forward, in front of partner · 2: Recover right · 3: Left in place, body opened left', follower: '1: Right back · 2: Recover left · 3: Right in place' },
          c567: { cue: 'Bring her across; the hook slides off', leader: '5: Right small step right · 6: Left in place turning left · 7: Right closes facing partner', follower: '5: Left forward across · 6: Right forward turning left · 7: Left back into Guapea' } }
      ],
      tip: 'The gancho is an elbow hook, not a grip.',
      sources: [SS('2018/12/30/cuban-salsa-setenta-y-uno-71/'), RC('figure/casino/setenta-y-uno/', 'rueda.casino — setenta y uno'), DEWB(4)]
    },
    {
      id: 'ochenta-y-cuatro', name: 'Ochenta y Cuatro', aliases: ['84', 'Ochenta y Quatro'], translation: 'Eighty-four',
      level: 3, category: 'arm-lock', handHold: 'crossed', buildsOn: ['setenta', 'enchufla'],
      summary: 'Mirror image of Setenta from a crossed hold (right-to-right on top): the follower’s right turn into a hammerlock with the leader’s right hand up and left hand low, then right-handed Enchufla, the leader’s turn, second Enchufla, Dile Que No.',
      anim: ['hammerR-123', 'hammerwalk-567', 'enchuflaR-123', 'alarde-567', 'enchuflaR-123', 'settle-567', ...DQN],
      animExact: false,
      tip: 'A "Vacílala version" with both arms over her head also exists.',
      sources: [RC('figure/casino/ochenta-y-cuatro/', 'rueda.casino — ochenta y cuatro'), SS('2021/05/04/cuban-salsa-ochenta-y-quatro-84/'), BAU]
    },
    {
      id: 'el-uno', name: 'El Uno', aliases: ['Cubanita', 'Uno'], translation: 'The one',
      level: 2, category: 'enchufla', handHold: 'crossed', buildsOn: ['enchufla'],
      summary: 'Shadow position with the follower in front: the leader takes right-to-right and left-to-left behind her, both face the centre and swap sides for several half-bars; exit with her turn out under the right hands, the leader’s turn, Dile Que No.',
      anim: ['shadowin-123', 'shadow-567', 'shadow-123', 'shadow-567', 'shadowout-123', 'under-567', ...DQN],
      tip: 'Start by offering your right hand on the 5 before. The swaps repeat until the caller ends it.',
      sources: [RW('Uno'), DIT, SS('2019/12/13/cuban-salsa-el-uno-cubanita/')]
    },
    {
      id: 'el-dos', name: 'El Dos', aliases: ['Cubanito', 'Dos'], translation: 'The two',
      level: 2, category: 'enchufla', handHold: 'open', buildsOn: ['enchufla', 'sombrero'],
      summary: 'Enchufla, then the leader steps in front of the follower facing the centre (right-to-right, then left-to-left over his shoulders); they rock side to side in shadow, and he brings her round in front with Sombrero turns to his right side; Dile Que No.',
      anim: ['enchufla-123', 'frontin-567', 'frontrock-123', 'frontrock-567', 'around-123', 'hat-567', ...DQN],
      tip: 'Like El Uno, but the leader is the one in front.',
      sources: [RW('El_Dos'), RW('Cubanito'), WB('Cubano'), DIT]
    },
    {
      id: 'nudo', name: 'Nudo', aliases: ['El Nudo', 'Knot'], translation: 'Knot',
      level: 3, category: 'arm-lock', handHold: 'two-hands', buildsOn: ['setenta', 'enchufla'],
      summary: 'From the Setenta hammerlock the leader turns right into the circle so his own arms cross with the follower behind him, blind-leads her clockwise into a second hammerlock, then unwinds with Enchuflas into Dile Que No. Sources disagree on this figure — check a video.',
      anim: [...HAMMER, 'enchufla2h-123', 'alarde-567', ...HAMMER, 'enchufla2h-123', 'settle-567', ...DQN],
      animExact: false,
      tip: 'If the knot gets tight, release one hand — safety first.',
      sources: [RW('El_Nudo'), SS('2019/05/28/cuban-salsa-el-nudo/'), DEWB(3)]
    },
    {
      id: 'bayamo', name: 'A Bayamo', aliases: ['Bayamo', 'Bayamo Clásico'], translation: 'To Bayamo (Cuban city)',
      level: 3, category: 'arm-lock', handHold: 'crossed', buildsOn: ['dedo', 'sombrero', 'dile-que-no'],
      summary: 'Right-to-right Vacílala to the leader’s right side (half Sombrero), take left-to-left; the follower is walked counter-clockwise behind the leader’s back with his left hand kept low until his arm stops her, then returns clockwise with a hand-held Vacílala and the leader’s turn; Sombrero finish and Dile Que No.',
      anim: ['sombreroR-123', 'hat1-567', 'orbitccw-123', 'orbitccw-567', 'sombrero-123', 'under-567', ...SOMBRERO, ...DQN],
      animExact: false,
      tip: 'A whole family exists: por Abajo, por Arriba, por Matanzas, en Coche.',
      sources: [SS('2018/09/20/cuban-salsa-a-bayamo/'), SS('2021/02/16/cuban-salsa-a-bayamo-simple/'), RC('figure/casino/bayamo/', 'rueda.casino — bayamo')]
    },
    {
      id: 'siete', name: 'Siete', aliases: ['Panqué', 'Pancake', 'Panque'], translation: 'Seven (Cuba/Europe: pancake)',
      level: 3, category: 'turns', handHold: 'open', buildsOn: ['guapea'],
      summary: 'One-eight roll-in / roll-out on the spot: the leader’s left hand draws the follower into a half right turn so she wraps in with her back to his chest, then she unrolls left to face him again. "Siete" is the Miami name, "Panqué" the Cuban/European one.',
      anim: ['rollin-123', 'rollout-567'],
      tip: 'A modest 180° roll-in; she keeps her free left hand at chest or shoulder height.',
      sources: [RW('Siete'), DIT, SS('2021/08/22/cuban-salsa-panque-siete-basic-figure/'), RC('figure/rueda-de-casino/panque/', 'rueda.casino — panqué')]
    },
    {
      id: 'siete-con-coca-cola', name: 'Siete con Coca-Cola', aliases: ['7 con Coca-Cola'], translation: 'Seven with Coca-Cola',
      level: 3, category: 'turns', handHold: 'open', buildsOn: ['siete', 'coca-cola', 'dile-que-no'],
      summary: 'Siete roll-in on 1-2-3, then instead of unrolling she is turned left (Coca-Cola) on 5-6-7 around the leader’s left side as he steps around; Dile Que No.',
      anim: ['rollin-123', 'cocaout-567', ...DQN],
      tip: 'The rotation is generally shorter than a full Coca-Cola.',
      sources: [RW('Siete_con_Coca_Cola'), DIT, SS('2018/08/17/cuban-salsa-siete-con-coca-cola/')]
    },
    {
      id: 'siete-loco', name: 'Siete Loco', aliases: ['Crazy Seven'], translation: 'Crazy seven',
      level: 3, category: 'turns', handHold: 'open', buildsOn: ['siete', 'coca-cola', 'sacala', 'dile-que-no'],
      summary: 'Siete roll-in, the leader catches her left hand at her right shoulder and turns her out to the left around him; Dile Que No; back-to-back turn with both hands overhead into a cuddle on his right; two Sácalas, his right hand combed over his own head; Dile Que No.',
      anim: ['rollin-123', 'cocaout-567', ...DQN, 'sombrero-123', 'hat-567', 'sacala-123', 'sacala-567', 'sacala-123', 'alardeshort-567', ...DQN],
      animExact: false,
      tip: 'Long figure — learn it in three parts.',
      sources: [RW('Siete_Loco'), SS('2018/08/18/cuban-salsa-siete-loco/'), DEWB(4)]
    },
    {
      id: 'ponle-sabor', name: 'Ponle Sabor', aliases: ['El Sabor'], translation: 'Put flavor on it',
      level: 3, category: 'enchufla', handHold: 'crossed', buildsOn: ['enchufla'],
      summary: 'The call exists (listed as an advanced, right-to-right Enchufla-family figure) but no written description of its sequence was found. Only hint: the leader turns the follower right and then breaks her movement.',
      anim: ['enchuflaR-123', 'settle-567', ...DQN],
      animExact: false,
      steps: [
        { c123: { cue: 'Not documented — placeholder', leader: 'Right-to-right entry; sequence not published', follower: 'Follow the lead; sequence not published' },
          c567: { cue: 'Not documented — placeholder', leader: 'Turn her right, then stop her movement', follower: 'Turn slowly, do not travel too far' } },
        { c123: { cue: 'Dile Que No: step in front & open the door', leader: '1: Left forward · 2: Recover right · 3: Left in place', follower: '1: Right back · 2: Recover left · 3: Right in place' },
          c567: { cue: 'Bring her across to your left', leader: '5: Right · 6: Left turning left · 7: Right closes', follower: '5: Left across · 6: Right turning left · 7: Left back into Guapea' } }
      ],
      tip: 'Learn this one from video or your teacher; the animation is only a placeholder.',
      sources: [DIT, WB()], verified: false
    },
    {
      id: 'juanchito', name: 'Medio Sombrero', aliases: ['Half Hat', 'Juanchito'], translation: 'Half hat',
      level: 3, category: 'arm-lock', handHold: 'crossed', buildsOn: ['sombrero'],
      summary: 'Sombrero led with one hand only (right-to-right): the follower’s travelling right turn to the leader’s right side, right hands rest behind her neck, Dile Que No. (No figure called "Juanchito" was found in any source.)',
      anim: ['sombreroR-123', 'hat1-567', ...DQN],
      tip: 'Your left hand stays free.',
      sources: [DIT]
    },
    {
      id: 'sombrero-de-manos', name: 'Sombrero Complicado', aliases: ['Sombrero de Manny (short)', 'Complicated Hat'], translation: 'Complicated hat',
      level: 3, category: 'arm-lock', handHold: 'crossed', buildsOn: ['sombrero'],
      summary: 'Full Sombrero, then the leader reaches his right hand under to take her right hand and leads her with a right turn all the way around behind his back and to the front again.',
      anim: [...SOMBRERO, 'stay', 'orbitcw-567', 'guapea-123', 'guapea-567'],
      animExact: false,
      steps: [
        { c123: { cue: 'Crossed hold, 1st right turn', leader: '1: Left side, pull her forward (right hand on top) · 2: Right crosses, hands lift over her head · 3: Left side', follower: '1: Right forward · 2: Left forward turning right · 3: Right completes turn' },
          c567: { cue: '2nd turn & hat on 7', leader: '5: Right · 6: Left, raise both arms · 7: Right, arms land on shoulders', follower: '5: Left turning right · 6: Right · 7: Left, at leader’s right side' } },
        { c123: { cue: 'Ask for her right hand', leader: '1: Left · 2: Right, release hat, reach right hand forward under her arm · 3: Left, take her right hand', follower: '1: Right · 2: Left · 3: Right, give right hand' },
          c567: { cue: 'Lead her behind you', leader: '5: Right · 6: Left, right hand passes over own head · 7: Right', follower: '5: Left forward, turn right · 6: Right · 7: Left, behind leader' } },
        { c123: { cue: 'Around to the front', leader: '1: Left · 2: Right · 3: Left, she arrives in front', follower: '1: Right round his left side · 2: Left · 3: Right, facing leader' },
          c567: { cue: 'Open position', leader: '5: Right forward · 6: Recover left · 7: Right closes', follower: '5: Left forward · 6: Recover right · 7: Left closes' } }
      ],
      tip: 'Versions differ; some add a Dile Que No at the end.',
      sources: [SS('2019/07/30/cuban-salsa-sombrero-complicado/'), DIT]
    },
    {
      id: 'balsero', name: 'Balsero', aliases: ['El Balsero'], translation: 'The rafter',
      level: 3, category: 'arm-lock', handHold: 'crossed', buildsOn: ['sombrero'],
      summary: 'Sombrero start (crossed hold), but instead of the hat the follower is led all the way around behind the leader’s back to his left side; on the next eight she is brought in front with the full Sombrero turn to his right side, hat on, then Dile Que No.',
      anim: ['sombrero-123', 'orbitcw-567', ...SOMBRERO, ...DQN],
      tip: 'Leader steps to his right on 5 so she can get round behind him.',
      sources: [RW('Balsero'), DIT, DEWB(), SS('2019/08/02/cuban-salsa-balsero/')]
    },
    {
      id: 'beso', name: 'Beso', aliases: ['Besito', 'Kiss'], translation: 'Kiss',
      level: 3, category: 'arm-lock', handHold: 'crossed', buildsOn: ['sombrero', 'balsero'],
      summary: 'Sombrero start; the follower is walked behind the leader to his left side with his right hand kept low; his left arm goes over her head onto her shoulder and he gives an air kiss on 3; the leader turns right under the arms, Enchufla back into the Sombrero hat, Dile Que No.',
      anim: ['sombrero-123', 'orbitcw-567', 'kiss-123', 'hookup-567', 'enchuflaX-123', 'hatpose-567', ...DQN],
      animExact: false,
      tip: 'In some groups "Besito" is just a blown-kiss gesture call.',
      sources: [RW('Besito'), DIT]
    },
    {
      id: 'candado', name: 'Candado', aliases: ['El Candado', 'Padlock'], translation: 'Padlock',
      level: 3, category: 'enchufla', handHold: 'two-hands', buildsOn: ['enchufla-doble', 'kentucky'],
      summary: 'Two-hand Enchufla Doble (right hand low), two-hand Enchufla, then the leader’s hook turn so the follower ends behind him with their joined hands on his shoulders; in a Rueda the couples walk the circle like this until Arriba / Dile Que No.',
      anim: ['enchufla2h-123', 'check-567', 'enchufla2h-123', 'hookup-567', ...DQN],
      animExact: false,
      tip: 'At least two completely different moves share this name.',
      sources: [DIT, SS('2019/11/04/cuban-salsa-candado/')]
    },

    // ===================== LEVEL 4: GROUP CALLS & SPECIALS =====================
    {
      id: 'abanico', name: 'Abanico', aliases: ['The Fan', 'El Abanico'], translation: 'Fan',
      level: 4, category: 'turns', handHold: 'crossed', buildsOn: ['sombrero'],
      summary: 'Sombrero, then the follower is led clockwise around while the leader walks past in front and hook-turns under his own arm, landing directly in Guapea with no Dile Que No.',
      anim: [...SOMBRERO, 'dqn-123', 'hookdqn-567'],
      animExact: false,
      steps: [
        { c123: { cue: 'Crossed hold, 1st right turn', leader: '1: Left side, pull her forward (right hand on top) · 2: Right crosses, hands lift over her head · 3: Left side', follower: '1: Right forward · 2: Left forward turning right · 3: Right completes turn' },
          c567: { cue: '2nd turn & hat on 7', leader: '5: Right · 6: Left, raise both arms · 7: Right, arms land on shoulders', follower: '5: Left turning right · 6: Right · 7: Left, at leader’s right side' } },
        { c123: { cue: 'Lead her clockwise by right hand/shoulder, walk past', leader: '1: Left forward · 2: Right forward · 3: Left forward across in front of her', follower: '1: Right back, turning clockwise · 2: Left · 3: Right' },
          c567: { cue: 'Leader hook turn under right arm, switch hands on 7', leader: '5: Right hooks behind · 6: Left pivots clockwise · 7: Right, take her right in your left', follower: '5: Left · 6: Right · 7: Left back into Guapea' } }
      ],
      tip: 'Because it has no Dile Que No, groups often append one: "Abanico y Enchufla", "Abanico y Dame".',
      sources: [RW('Abanico'), WB('Abanico'), DIT]
    },
    {
      id: 'patin', name: 'Patín', aliases: ['Skate'], translation: 'Skate',
      level: 4, category: 'partner-change', handHold: 'open', buildsOn: ['enchufla', 'dame'],
      summary: 'After an Enchufla the leaders meet in the centre, link arms over each other’s shoulders and skate right then left, then spin out left to the next follower for Dile Que No.',
      anim: ['enchufla-123', 'tocenter-567', 'skate-123', 'skate-567', ...DAME],
      tip: 'Left arm low, right arm high on your neighbours. "Patineta" is the followers’ version.',
      sources: [RW('Patin'), WB('Pat%C3%ADn'), RC('figure/abaco/patin-2/', 'rueda.casino — patín')]
    },
    {
      id: 'festival-de-pelotas', name: 'Festival de Pelotas', aliases: ['Pelota hasta Tres', 'Fiesta de Pelotas'], translation: 'Festival of balls (baseball)',
      level: 4, category: 'partner-change', handHold: 'open', buildsOn: ['enchufla', 'pelota'],
      summary: 'Pelota uno, dos and tres back to back: three Enchuflas, each followed by a move to the next follower, with 1, then 2, then 3 claps on the way.',
      anim: ['enchufla-123', 'releaseclap-567', ...DQN, 'enchufla-123', 'releaseclap-567', ...DQN, 'enchufla-123', 'releaseclap-567', ...DQN],
      tip: 'Claps: 7 — then 7-8 — then 7-8-1.',
      sources: [RW('Festival_de_Pelotas'), RC('vocabulary/pelota/', 'rueda.casino — pelota'), DEWB(3)]
    },
    {
      id: 'puente', name: 'Puente', aliases: ['El Puente', 'Bridge'], translation: 'Bridge',
      level: 4, category: 'group-call', handHold: 'open', buildsOn: ['dile-que-no', 'sacala'],
      summary: 'Small-group figure (2–3 couples): leaders join hands in the centre as a bridge while each follower is led across under it and back again, then a Dile Que No out.',
      anim: ['paseo-123', 'stay', 'stay', 'paseo-567', ...DQN],
      animExact: false,
      steps: [
        { c123: { cue: 'Follower on his right, start across', leader: '1: Left forward · 2: Right in place · 3: Left in place', follower: '1: Right forward · 2: Left · 3: Right' },
          c567: { cue: 'She crosses to his left; leaders join hands in centre', leader: '5: Right · 6: Left · 7: Right, bridge up', follower: '5: Left across in front · 6: Right · 7: Left, on his left' } },
        { c123: { cue: 'Change her right hand to his left, lead her back', leader: '1: Left in place · 2: Right · 3: Left', follower: '1: Right forward · 2: Left · 3: Right under the bridge' },
          c567: { cue: 'She arrives back on his right', leader: '5: Right · 6: Left · 7: Right', follower: '5: Left · 6: Right · 7: Left' } },
        { c123: { cue: 'Release bridge', leader: '1: Left · 2: Right · 3: Left', follower: '1: Right · 2: Left · 3: Right' },
          c567: { cue: 'Dile Que No into Guapea', leader: '5: Right · 6: Left pivots left · 7: Right closes', follower: '5: Left across turning left · 6: Right · 7: Left back' } }
      ],
      tip: 'It is the followers who pass under; the leaders are the bridge.',
      sources: [DIT, DEWB(3)]
    },
    {
      id: 'espejo', name: 'Espejo', aliases: ['Mirror', 'Rueda Espejo'], translation: 'Mirror',
      level: 4, category: 'group-call', handHold: 'open', buildsOn: ['guapea'],
      summary: 'Transition call: everyone takes an extra step on 8 and turns to the partner on their other side, landing in a mirror-image Guapea (Rueda espejo) where left/right and arriba/abajo are swapped. Called again to return to normal.',
      anim: ['guapea-123', 'guapea-567'],
      animExact: false,
      steps: [{
        c123: { cue: 'Guapea', leader: '1: Left back · 2: Recover right · 3: Left closes', follower: '1: Right back · 2: Recover left · 3: Right closes' },
        c567: { cue: 'Extra step on 8, turn to the other side', leader: '5: Right forward · 6: Left · 7: Right · 8: Left steps, turn to the partner on your other side', follower: '5: Left forward · 6: Right · 7: Left · 8: Right steps, turn to the partner on your other side' }
      }],
      tip: 'After it, every figure is danced as its mirror image until "Espejo" is called again.',
      sources: [RC('rueda-structures/rueda-espejo/', 'rueda.casino — rueda espejo')]
    },
    {
      id: 'tranca', name: 'Tranca', aliases: ['La Tranca'], translation: 'Bar / crossbar',
      level: 4, category: 'group-call', handHold: 'any', buildsOn: ['dile-que-no'],
      summary: 'Group call made during Dame con las Manos (continuous cross-body leads): on the call the followers turn left into the centre of the circle and turn back out to the circumference; "Hombres" then has the leaders do the same, alternating.',
      anim: ['inout-123', 'outin-567'],
      animExact: false,
      steps: [{
        c123: { cue: 'Followers turn left into the centre', leader: 'Keep the cross-body rhythm on the rim', follower: 'Turn left into the centre of the circle' },
        c567: { cue: 'Followers back out to the rim', leader: 'Receive her back', follower: 'Turn back out to the circumference' }
      }],
      tip: 'No half-bar timing is published for this one.',
      sources: [DIT]
    },
    {
      id: 'salvese-quien-pueda', name: 'Sálvese Quien Pueda', aliases: ['Scatter', 'Every man for himself'], translation: 'Every man for himself',
      level: 4, category: 'partner-change', handHold: 'open', buildsOn: ['dame'],
      summary: 'Scatter call: everyone lets go, breaks out of their slot and grabs any free partner — not the next one — then Dile Que No with whoever you found. School-specific call: no published description was found.',
      anim: ['scatter-123', 'dqn-567'],
      tip: 'Leaders cross the circle keeping right; followers hold their slot so they can be found. Switch to Rueda (4) view to see it.',
      sources: [], verified: false
    },
    {
      id: 'corona', name: 'Corona', aliases: ['La Corona', 'Crown'], translation: 'Crown',
      level: 4, category: 'group-call', handHold: 'any', buildsOn: ['al-medio'],
      summary: 'In published material "corona" (crown) is the arm position that ends a Sombrero — both arms resting over the heads — as in "Corona con Coca-Cola", not a group call. No description of a Rueda call of this name was found.',
      anim: ['guapea-123', 'guapea-567'],
      animExact: false,
      steps: [{
        c123: { cue: 'Not documented', leader: 'Sequence not published — ask your teacher', follower: 'Sequence not published — ask your teacher' },
        c567: { cue: 'Not documented', leader: '—', follower: '—' }
      }],
      tip: 'Use "My Notes" to record what your school does.',
      sources: [BAU, SS('2026/08/18/cuban-salsa-corona-con-coca-cola/')], verified: false
    },
    {
      id: 'la-cruz', name: 'La Cruz', aliases: ['The Cross'], translation: 'The cross',
      level: 4, category: 'partner-change', handHold: 'open', buildsOn: ['dame'],
      summary: 'Leaders cross straight through the centre of the circle to the opposite follower, then Dile Que No. No published description of a call with this name was found ("cruce" and "rueda cruzada" are different things).',
      anim: ['cruz-123', 'dqn-567'],
      tip: 'Keep right when crossing so the leaders do not collide.',
      sources: [], verified: false
    },
    {
      id: 'trenza', name: 'Trenza', aliases: ['La Trenza', 'Braid'], translation: 'Braid',
      level: 4, category: 'partner-change', handHold: 'open', buildsOn: ['dame'],
      summary: 'Described here as leaders weaving in and out around the followers to a new partner — but no source supports that. The only published "Trenza" is a couple arm figure with no partner change.',
      anim: ['guapea-123', 'guapea-567', ...DAME],
      animExact: false,
      steps: [
        { c123: { cue: 'Not documented', leader: 'Sequence not published — ask your teacher', follower: 'Sequence not published — ask your teacher' },
          c567: { cue: 'Not documented', leader: '—', follower: '—' } },
        { c123: { cue: 'Travel to next follower', leader: '1: Left · 2: Right · 3: Left arrives', follower: '1: Right back · 2: Left · 3: Right in place' },
          c567: { cue: 'Dile Que No', leader: '5: Right · 6: Left turning left · 7: Right closes', follower: '5: Left across · 6: Right turning left · 7: Left back into Guapea' } }
      ],
      tip: 'Use "My Notes" to record what your school does.',
      sources: [], verified: false
    },
    {
      id: 'chao', name: 'Chao', aliases: ['Ciao'], translation: 'Bye',
      level: 4, category: 'partner-change', handHold: 'open', buildsOn: ['dame'],
      summary: 'A Dame with a wave goodbye to your current partner on 1. No published source lists this call; the real nearby call is "Adiós", which is the Miami name for Prima.',
      anim: DAME,
      tip: 'Keep the wave on 1 so you still arrive on 3.',
      sources: [], verified: false
    }
  ];

  // ---- Expand: counts and step text are derived from the block chain unless given by hand ----
  const info = window.SalsaApp.BLOCK_INFO || {};
  const halfText = (id) => {
    const b = info[id] || info.stay || { cue: '', leader: '', follower: '' };
    return { cue: b.cue, leader: b.leader, follower: b.follower };
  };
  const stepsFromAnim = (anim) => {
    const out = [];
    for (let i = 0; i < anim.length; i += 2) {
      out.push({ c123: halfText(anim[i]), c567: halfText(anim[i + 1] || 'stay') });
    }
    return out;
  };
  window.SalsaApp.stepsFromAnim = stepsFromAnim;

  // Where the Tanzquotient (Zürich) Cuban salsa courses teach each figure, from their entry-requirement lists.
  const TQ_COURSE = {
    'fly-parriba': 1, 'rojo-verde': 1,
    'paso-basico': 1, guapea: 1, 'dile-que-no': 1, 'dile-que-si': 1, enchufla: 1, vacilala: 1, 'vuelta-derecha': 1, 'enchufla-para-siempre': 1, dame: 1, fly: 1,
    setenta: 2, sombrero: 2, 'enchufla-doble': 2, pelota: 2, 'el-uno': 2, 'el-dos': 2,
    dedo: 3, 'coca-cola': 3, directo: 3, 'pelota-loca': 3, prima: 3, 'prima-con-la-hermana': 3, 'adios-con-la-hermana': 3,
    sacala: 4, montana: 4, 'setenta-complicado': 4, candado: 4,
    'sombrero-doble': 5, beso: 5
  };

  window.SalsaApp.FIGURES.forEach((fig) => {
    if (TQ_COURSE[fig.id]) {
      fig.courseNo = TQ_COURSE[fig.id];
      fig.course = 'Tanzquotient Salsa ' + fig.courseNo;
    }
    if (!fig.steps) fig.steps = stepsFromAnim(fig.anim);
    fig.counts = fig.steps.length * 8;
    if (fig.verified === undefined) fig.verified = true;
    (fig.variants || []).forEach((v, i) => {
      if (i === 0) return;
      if (v.anim && !v.steps) v.steps = stepsFromAnim(v.anim);
      if (v.steps) v.counts = v.steps.length * 8;
    });
  });
})();
