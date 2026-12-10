// Cuban Salsa / Rueda de Casino Figure Catalog
// Zero-build global namespace so the app works via file:// and HTTP/GitHub Pages.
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

window.SalsaApp.FIGURES = [
  // ===================== LEVEL 1: BASICS =====================
  {
    id: 'paso-basico',
    name: 'Paso Básico',
    aliases: ['Basic Step', 'Cuban Basic', 'Atrás'],
    translation: 'Basic step',
    level: 1,
    category: 'basic',
    handHold: 'closed',
    counts: 8,
    buildsOn: [],
    summary: 'Fundamental Cuban back-rock basic on 1-2-3, 5-6-7 with a pause on 4 and 8.',
    steps: [
      {
        c123: {
          cue: 'Back-rock left (L) / right (F)',
          leader: '1: Left back · 2: Recover right in place · 3: Left closes',
          follower: '1: Right back · 2: Recover left in place · 3: Right closes'
        },
        c567: {
          cue: 'Back-rock right (L) / left (F)',
          leader: '5: Right back · 6: Recover left in place · 7: Right closes',
          follower: '5: Left back · 6: Recover right in place · 7: Left closes'
        }
      }
    ],
    tip: 'Keep steps small and grounded underneath your hips; let the ribcage and weight transfer create the Cuban motion.'
  },
  {
    id: 'guapea',
    name: 'Guapea',
    aliases: ['Open Basic', 'Rueda Basic', 'Guapea Basic'],
    translation: 'Show off / strut',
    level: 1,
    category: 'basic',
    handHold: 'open',
    counts: 8,
    buildsOn: ['paso-basico'],
    summary: 'The home-base open-position basic of Rueda de Casino: rock back on 1, step forward and connect on 5.',
    steps: [
      {
        c123: {
          cue: 'Rock back & open out',
          leader: '1: Left back (open frame) · 2: Recover right · 3: Left forward slightly',
          follower: '1: Right back (open frame) · 2: Recover left · 3: Right forward slightly'
        },
        c567: {
          cue: 'Step in & connect hands',
          leader: '5: Right forward (offer left hand) · 6: Recover left · 7: Right back/close',
          follower: '5: Left forward (meet hand) · 6: Recover right · 7: Left back/close'
        }
      }
    ],
    tip: 'Almost every Rueda call starts on beat 1 right after Guapea. Keep relaxed tension when hands meet on 5.'
  },
  {
    id: 'dile-que-no',
    name: 'Dile Que No',
    aliases: ['Tell Her No', 'Cross-Body Lead', 'DQN'],
    translation: 'Tell her no',
    level: 1,
    category: 'basic',
    handHold: 'closed',
    counts: 8,
    buildsOn: ['paso-basico'],
    summary: 'Core transition from closed position back to open Guapea, guiding the follower across in a curved arc.',
    steps: [
      {
        c123: {
          cue: 'Prep & open the door',
          leader: '1: Left back-left · 2: Right in place · 3: Left steps off the line, opening frame',
          follower: '1: Right back · 2: Left in place · 3: Right forward toward leader'
        },
        c567: {
          cue: 'Walk across & turn into Guapea',
          leader: '5: Right forward-right · 6: Left pivots counter-clockwise · 7: Right closes facing partner',
          follower: '5: Left forward across · 6: Right forward turning left · 7: Left steps back into open position'
        }
      }
    ],
    tip: 'Leader opens the lane on 3 and leads with the frame, not by pulling the follower’s arm.'
  },
  {
    id: 'dile-que-si',
    name: 'Dile Que Sí',
    aliases: ['Tell Her Yes', 'Closed Entry'],
    translation: 'Tell her yes',
    level: 1,
    category: 'basic',
    handHold: 'open',
    counts: 8,
    buildsOn: ['guapea'],
    summary: 'Inviting the follower from open Guapea into closed position while rotating clockwise.',
    steps: [
      {
        c123: {
          cue: 'Rock back & invite close',
          leader: '1: Left back · 2: Recover right · 3: Left forward, stepping into partner’s space',
          follower: '1: Right back · 2: Recover left · 3: Right forward into closed embrace'
        },
        c567: {
          cue: 'Rotate in closed hold',
          leader: '5: Right forward-left · 6: Left turns clockwise · 7: Right closes in closed hold',
          follower: '5: Left back · 6: Right turns clockwise · 7: Left closes in closed hold'
        }
      }
    ],
    tip: 'Use this whenever the caller switches from open figures into Abajo or closed patterns.'
  },
  {
    id: 'pa-ti-pa-mi',
    name: "Pa' Ti Pa' Mí",
    aliases: ['Para Ti Para Mi', 'Cumbia Basic', 'En el Sitio'],
    translation: 'For you, for me',
    level: 1,
    category: 'basic',
    handHold: 'closed',
    counts: 8,
    buildsOn: ['paso-basico'],
    summary: 'Gentle side-to-side or forward-back rocking step in place, often used to reset timing.',
    steps: [
      {
        c123: {
          cue: 'Rock to one side',
          leader: '1: Left side/back · 2: Recover right · 3: Left closes',
          follower: '1: Right side/back · 2: Recover left · 3: Right closes'
        },
        c567: {
          cue: 'Rock to other side',
          leader: '5: Right side/back · 6: Recover left · 7: Right closes',
          follower: '5: Left side/back · 6: Recover right · 7: Left closes'
        }
      }
    ],
    tip: 'Great for catching the beat if you ever lose count during a fast Rueda.'
  },
  {
    id: 'abajo',
    name: 'Abajo',
    aliases: ['Down', 'Closed Basic', 'Pa Abajo'],
    translation: 'Down (stay / closed)',
    level: 1,
    category: 'basic',
    handHold: 'closed',
    counts: 8,
    buildsOn: ['paso-basico'],
    summary: 'Dance in closed position moving slightly counter-clockwise (or in place, depending on school).',
    steps: [
      {
        c123: {
          cue: 'Closed step left/right',
          leader: '1: Left forward/side · 2: Right in place · 3: Left closes',
          follower: '1: Right back/side · 2: Left in place · 3: Right closes'
        },
        c567: {
          cue: 'Closed step right/left',
          leader: '5: Right back · 6: Left in place · 7: Right closes',
          follower: '5: Left forward · 6: Right in place · 7: Left closes'
        }
      }
    ],
    tip: 'In many Rueda schools, Abajo = closed basic moving slightly back/counter-clockwise, while Arriba moves forward.'
  },
  {
    id: 'arriba',
    name: 'Arriba',
    aliases: ['Up', 'Caminando', 'Pa Arriba'],
    translation: 'Up (move forward)',
    level: 1,
    category: 'basic',
    handHold: 'closed',
    counts: 8,
    buildsOn: ['abajo'],
    summary: 'Travel counter-clockwise around the Rueda circle in closed position.',
    steps: [
      {
        c123: {
          cue: 'Walk forward around circle',
          leader: '1: Left forward along circle · 2: Right forward · 3: Left forward',
          follower: '1: Right back along circle · 2: Left back · 3: Right back'
        },
        c567: {
          cue: 'Continue traveling',
          leader: '5: Right forward · 6: Left forward · 7: Right forward',
          follower: '5: Left back · 6: Right back · 7: Left back'
        }
      }
    ],
    tip: 'Keep the whole circle evenly spaced so couples do not bunch up.'
  },
  {
    id: 'al-medio',
    name: 'Al Medio',
    aliases: ['Al Centro', 'Centro', 'To the Center'],
    translation: 'To the middle',
    level: 1,
    category: 'group-call',
    handHold: 'open',
    counts: 8,
    buildsOn: ['guapea'],
    summary: 'Everyone steps toward the center of the circle with hands raised on 5-6-7, then steps back out.',
    steps: [
      {
        c123: {
          cue: 'Step back from center',
          leader: '1: Left back · 2: Right in place · 3: Left forward toward center',
          follower: '1: Right back · 2: Left in place · 3: Right forward toward center'
        },
        c567: {
          cue: 'Step in & clap / tap center',
          leader: '5: Right into center · 6: Left in · 7: Right steps back out',
          follower: '5: Left into center · 6: Right in · 7: Left steps back out'
        }
      }
    ],
    tip: 'Often paired with a shout or clap in the middle before returning to Guapea.'
  },
  {
    id: 'bulla',
    name: 'Bulla',
    aliases: ['Make Noise', 'Clap', 'La Bulla'],
    translation: 'Noise / commotion',
    level: 1,
    category: 'group-call',
    handHold: 'open',
    counts: 8,
    buildsOn: ['guapea'],
    summary: 'Fun energy call: everyone claps, stomps, or shouts on the beat while keeping Guapea timing.',
    steps: [
      {
        c123: {
          cue: 'Guapea back-rock',
          leader: '1: Left back · 2: Recover right · 3: Left forward',
          follower: '1: Right back · 2: Recover left · 3: Right forward'
        },
        c567: {
          cue: 'Clap & shout "¡Bulla!"',
          leader: '5: Right forward (clap/shout) · 6: Recover left · 7: Right back',
          follower: '5: Left forward (clap/shout) · 6: Recover right · 7: Left back'
        }
      }
    ],
    tip: 'Keep your feet moving in Guapea rhythm even while clapping and shouting!'
  },
  {
    id: 'tarro',
    name: 'Tarro',
    aliases: ['Fake Dame', 'Taro', 'Engaño'],
    translation: 'Horn (fake-out)',
    level: 1,
    category: 'partner-change',
    handHold: 'open',
    counts: 8,
    buildsOn: ['guapea', 'dame'],
    summary: 'Fake partner change: leaders start moving to the next follower, then laugh/tease and return to their own partner.',
    steps: [
      {
        c123: {
          cue: 'Fake step toward next partner',
          leader: '1: Left toward next follower · 2: Wave/tease · 3: Left steps back to own partner',
          follower: '1: Right back · 2: Stay ready · 3: Right forward to welcome leader back'
        },
        c567: {
          cue: 'Return to Guapea',
          leader: '5: Right forward to own partner · 6: Recover left · 7: Right back',
          follower: '5: Left forward · 6: Recover right · 7: Left back'
        }
      }
    ],
    tip: 'Great for waking up the Rueda when everyone expects a Dame.'
  },
  {
    id: 'dame',
    name: 'Dame',
    aliases: ['Dame Una', 'Next Partner', 'Give Me One'],
    translation: 'Give me (one)',
    level: 1,
    category: 'partner-change',
    handHold: 'open',
    counts: 8,
    buildsOn: ['guapea', 'dile-que-no'],
    summary: 'The classic Rueda partner switch: leaders move one partner counter-clockwise and finish with Dile Que No.',
    steps: [
      {
        c123: {
          cue: 'Release & move to next partner',
          leader: '1: Left back · 2: Right steps right/forward · 3: Left arrives at next follower',
          follower: '1: Right back · 2: Left in place · 3: Right forward to meet new leader'
        },
        c567: {
          cue: 'Dile Que No with new partner',
          leader: '5: Right forward-right · 6: Left turns CCW · 7: Right closes facing new partner',
          follower: '5: Left forward across · 6: Right turns left · 7: Left steps back into Guapea'
        }
      }
    ],
    tip: 'Followers stay on their spot in the circle and keep stepping 1-2-3 so the incoming leader finds you cleanly.'
  },
  {
    id: 'dame-dos',
    name: 'Dame Dos',
    aliases: ['Give Me Two', 'Skip One'],
    translation: 'Give me two',
    level: 1,
    category: 'partner-change',
    handHold: 'open',
    counts: 8,
    buildsOn: ['dame'],
    summary: 'Leaders skip the immediate next follower and travel to the second follower counter-clockwise.',
    steps: [
      {
        c123: {
          cue: 'Skip one & reach 2nd partner',
          leader: '1: Left toward circle · 2: Right passes 1st follower · 3: Left reaches 2nd follower',
          follower: '1: Right back · 2: Left in place · 3: Right forward ready for incoming leader'
        },
        c567: {
          cue: 'Dile Que No with new partner',
          leader: '5: Right forward-right · 6: Left pivots CCW · 7: Right closes',
          follower: '5: Left across · 6: Right turns left · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'Leaders: take brisk, smooth steps along the inside of the circle on 1-2-3 so you arrive on time for beat 5.'
  },
  {
    id: 'dame-una-con-una',
    name: 'Dame Una con Una',
    aliases: ['Dame con Una', 'Dame con Palma'],
    translation: 'Give me one with one (clap)',
    level: 1,
    category: 'partner-change',
    handHold: 'open',
    counts: 8,
    buildsOn: ['dame'],
    summary: 'A standard Dame with a crisp single clap on beat 7 (or beat 1, depending on school).',
    steps: [
      {
        c123: {
          cue: 'Switch to next partner',
          leader: '1: Left back · 2: Right travels · 3: Left meets next follower',
          follower: '1: Right back · 2: Left in place · 3: Right forward'
        },
        c567: {
          cue: 'Dile Que No + clap on 7',
          leader: '5: Right forward · 6: Left pivots · 7: Clap! & land in Guapea',
          follower: '5: Left across · 6: Right turns · 7: Clap! & land in Guapea'
        }
      }
    ],
    tip: 'Some schools clap on 7, others clap on 8 or 1 — edit the note to match your class!'
  },
  {
    id: 'enchufla',
    name: 'Enchufla',
    aliases: ['Enchufe', 'Plug In', 'Enchufla Sencillo'],
    translation: 'Plug in / connect',
    level: 1,
    category: 'enchufla',
    handHold: 'open',
    counts: 8,
    buildsOn: ['guapea', 'dile-que-no'],
    summary: 'One of the most important Cuban Salsa figures: follower turns left under the leader’s raised left arm as partners trade places.',
    steps: [
      {
        c123: {
          cue: 'Lead left turn & swap places',
          leader: '1: Left forward-right (raise left hand) · 2: Right steps past · 3: Left turns to face follower',
          follower: '1: Right forward · 2: Left pivots 180° left under arm · 3: Right finishes facing leader'
        },
        c567: {
          cue: 'Dile Que No (or step back)',
          leader: '5: Right forward-right · 6: Left pivots CCW · 7: Right closes into Guapea',
          follower: '5: Left across · 6: Right turns left · 7: Left steps back into Guapea'
        }
      }
    ],
    tip: 'Leader: keep the raised arm relaxed like a halo, not stiff. In Rueda, Enchufla alone usually ends with Dile Que No (or switches partner in some schools).'
  },

  // ===================== LEVEL 2: CORE RUEDA =====================
  {
    id: 'enchufla-doble',
    name: 'Enchufla Doble',
    aliases: ['Double Enchufla', 'Enchufe Doble'],
    translation: 'Double plug-in',
    level: 2,
    category: 'enchufla',
    handHold: 'open',
    counts: 16,
    buildsOn: ['enchufla'],
    summary: 'Two Enchuflas in a row: first turn-and-stop with a hand check on 5, then a second Enchufla into Dile Que No.',
    steps: [
      {
        c123: {
          cue: '1st Enchufla turn',
          leader: '1: Left forward, raise left hand · 2: Right passes · 3: Left turns to face',
          follower: '1: Right forward · 2: Left turns left under arm · 3: Right lands facing leader'
        },
        c567: {
          cue: 'Stop & bounce back (5)',
          leader: '5: Right forward (check right shoulder/hand) · 6: Recover left · 7: Right back',
          follower: '5: Left forward (meet check) · 6: Recover right · 7: Left back'
        }
      },
      {
        c123: {
          cue: '2nd Enchufla turn',
          leader: '1: Left forward, raise left hand again · 2: Right passes · 3: Left turns',
          follower: '1: Right forward · 2: Left turns left under arm · 3: Right lands'
        },
        c567: {
          cue: 'Finish with Dile Que No',
          leader: '5: Right forward-right · 6: Left pivots CCW · 7: Right closes',
          follower: '5: Left across · 6: Right turns left · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'On beat 5 of bar 1, the leader places the right hand lightly on the follower’s back/shoulder to signal the bounce back.'
  },
  {
    id: 'enchufla-y-dame',
    name: 'Enchufla y Dame',
    aliases: ['Enchufla Dame', 'Enchufla Cambio'],
    translation: 'Plug in and give me',
    level: 2,
    category: 'enchufla',
    handHold: 'open',
    counts: 8,
    buildsOn: ['enchufla', 'dame'],
    summary: 'Do an Enchufla on 1-2-3, then instead of Dile Que No with your partner, leaders step directly to the next follower on 5-6-7.',
    steps: [
      {
        c123: {
          cue: 'Enchufla turn',
          leader: '1: Left forward, raise left arm · 2: Right passes · 3: Left turns & releases',
          follower: '1: Right forward · 2: Left turns left under arm · 3: Right lands facing circle'
        },
        c567: {
          cue: 'Switch to next partner',
          leader: '5: Right travels to next follower · 6: Left pivots into DQN · 7: Right closes',
          follower: '5: Left across with new leader · 6: Right turns left · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'In many Rueda groups, simply calling "Enchufla" already implies switching partners on 5-6-7.'
  },
  {
    id: 'enchufla-con-mambo',
    name: 'Enchufla con Mambo',
    aliases: ['Enchufla Mambo'],
    translation: 'Plug in with Mambo',
    level: 2,
    category: 'enchufla',
    handHold: 'open',
    counts: 16,
    buildsOn: ['enchufla'],
    summary: 'After the Enchufla on 1-2-3, both partners dance a playful side-to-side Mambo/Susie-Q shine before Dile Que No.',
    steps: [
      {
        c123: {
          cue: 'Enchufla turn',
          leader: '1: Left forward, lead left turn · 2: Right passes · 3: Left turns & releases',
          follower: '1: Right forward · 2: Left turns left · 3: Right lands facing leader'
        },
        c567: {
          cue: 'Mambo shine (right)',
          leader: '5: Right crosses/taps forward · 6: Recover left · 7: Right closes',
          follower: '5: Left crosses/taps forward · 6: Recover right · 7: Left closes'
        }
      },
      {
        c123: {
          cue: 'Mambo shine (left)',
          leader: '1: Left crosses/taps forward · 2: Recover right · 3: Left reconnects hand',
          follower: '1: Right crosses/taps forward · 2: Recover left · 3: Right reconnects hand'
        },
        c567: {
          cue: 'Dile Que No',
          leader: '5: Right forward-right · 6: Left pivots CCW · 7: Right closes',
          follower: '5: Left across · 6: Right turns left · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'Add shoulder shimmy or Cuban styling during the Mambo counts!'
  },
  {
    id: 'enchufla-al-centro',
    name: 'Enchufla al Centro',
    aliases: ['Enchufla al Medio', 'Enchufla Centro'],
    translation: 'Plug in to the center',
    level: 2,
    category: 'enchufla',
    handHold: 'open',
    counts: 16,
    buildsOn: ['enchufla', 'al-medio'],
    summary: 'Enchufla followed by everyone stepping into the center of the circle, clapping/high-fiving, and returning.',
    steps: [
      {
        c123: {
          cue: 'Enchufla turn',
          leader: '1: Left forward, lead turn · 2: Right passes · 3: Left faces center',
          follower: '1: Right forward · 2: Left turns left · 3: Right faces outside/leader'
        },
        c567: {
          cue: 'Leaders step to center',
          leader: '5: Right into center · 6: Tap/clap in center · 7: Right steps back',
          follower: '5: Left in place/prep · 6: Right in place · 7: Left ready'
        }
      },
      {
        c123: {
          cue: 'Reconnect with partner',
          leader: '1: Left back to partner · 2: Right meets · 3: Left offers frame',
          follower: '1: Right forward · 2: Left in place · 3: Right connects'
        },
        c567: {
          cue: 'Dile Que No',
          leader: '5: Right forward-right · 6: Left pivots CCW · 7: Right closes',
          follower: '5: Left across · 6: Right turns left · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'Keep the center tap light and rhythmic so you do not rush beat 1.'
  },
  {
    id: 'vacilala',
    name: 'Vacílala',
    aliases: ['Vacila', 'Show Her Off', 'Vacílala Sencillo'],
    translation: 'Show her off / tease her',
    level: 2,
    category: 'turns',
    handHold: 'open',
    counts: 8,
    buildsOn: ['guapea', 'dile-que-no'],
    summary: 'Follower does a free clockwise (right) turn across in front of the leader without holding hands overhead.',
    steps: [
      {
        c123: {
          cue: 'Prep & lead right turn',
          leader: '1: Left forward-left · 2: Right rotates follower gently right · 3: Left releases hand',
          follower: '1: Right back/prep · 2: Left steps forward · 3: Right starts turning clockwise'
        },
        c567: {
          cue: 'Finish spin & Dile Que No',
          leader: '5: Right catches waist/back · 6: Left pivots CCW · 7: Right closes into Guapea',
          follower: '5: Left completes clockwise turn · 6: Right steps across · 7: Left steps back into Guapea'
        }
      }
    ],
    tip: 'Leader: give a gentle rotational cue at waist/hand height on 2-3, then let go so she turns freely.'
  },
  {
    id: 'vacila-con-ella',
    name: 'Vacila con Ella',
    aliases: ['Vacílala con Ella', 'Turn Together'],
    translation: 'Show off with her',
    level: 2,
    category: 'turns',
    handHold: 'open',
    counts: 8,
    buildsOn: ['vacilala'],
    summary: 'Just like Vacílala, except the leader also does a clockwise turn alongside the follower.',
    steps: [
      {
        c123: {
          cue: 'Prep & both turn right',
          leader: '1: Left forward · 2: Right leads follower’s spin · 3: Left starts own clockwise turn',
          follower: '1: Right back · 2: Left forward · 3: Right starts clockwise turn'
        },
        c567: {
          cue: 'Complete turns & reconnect',
          leader: '5: Right finishes turn & catches · 6: Left pivots CCW · 7: Right closes',
          follower: '5: Left finishes turn · 6: Right across · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'Spot your partner as you finish the turn on beat 5 to smoothly catch into Dile Que No.'
  },
  {
    id: 'exhibela',
    name: 'Exhíbela',
    aliases: ['Exhibe', 'Show Her', 'Right Turn'],
    translation: 'Exhibit / display her',
    level: 2,
    category: 'turns',
    handHold: 'open',
    counts: 8,
    buildsOn: ['guapea', 'dile-que-no'],
    summary: 'Follower does a clockwise (right) underarm turn held by the leader’s left hand, ending in Dile Que No.',
    steps: [
      {
        c123: {
          cue: 'Raise left hand & prep turn',
          leader: '1: Left back/side · 2: Right forward, raise left hand · 3: Left guides turn overhead',
          follower: '1: Right back · 2: Left forward · 3: Right steps under raised arm turning right'
        },
        c567: {
          cue: 'Complete turn & Dile Que No',
          leader: '5: Right catches right hand/back · 6: Left pivots CCW · 7: Right closes',
          follower: '5: Left completes clockwise turn · 6: Right across · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'Think of Exhíbela as Vacílala *with* the overhead hand connection.'
  },
  {
    id: 'prima',
    name: 'Prima',
    aliases: ['Adiós', 'La Prima', 'Cousin'],
    translation: 'Cousin (or Goodbye)',
    level: 2,
    category: 'partner-change',
    handHold: 'closed',
    counts: 8,
    buildsOn: ['dile-que-no'],
    summary: 'From closed hold, leader steps behind/under the follower’s arm (or sends her past) to switch to the next partner.',
    steps: [
      {
        c123: {
          cue: 'Open & step across',
          leader: '1: Left forward-left (raise left hand) · 2: Right steps past follower · 3: Left turns under arm',
          follower: '1: Right back · 2: Left forward · 3: Right steps past leader along circle'
        },
        c567: {
          cue: 'Meet next partner & DQN',
          leader: '5: Right connects to next follower · 6: Left pivots CCW · 7: Right closes',
          follower: '5: Left across with new leader · 6: Right turns left · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'Many schools call this "Adiós" and call the extended version "Adiós con la Hermana" or "Prima con la Hermana".'
  },
  {
    id: 'prima-con-la-hermana',
    name: 'Prima con la Hermana',
    aliases: ['Adiós con la Hermana', 'Cousin with the Sister'],
    translation: 'Cousin with the sister',
    level: 2,
    category: 'turns',
    handHold: 'closed',
    counts: 16,
    buildsOn: ['prima', 'enchufla'],
    summary: 'Prima followed immediately by an Enchufla-style hook/turn with the follower before finishing in Dile Que No.',
    steps: [
      {
        c123: {
          cue: 'Prima entry',
          leader: '1: Left forward, raise left hand · 2: Right passes · 3: Left turns under arm',
          follower: '1: Right back · 2: Left forward · 3: Right steps around'
        },
        c567: {
          cue: 'Catch right-to-left & pivot',
          leader: '5: Right steps in · 6: Left hooks/turns · 7: Right opens frame',
          follower: '5: Left steps across · 6: Right pivots · 7: Left prepares left turn'
        }
      },
      {
        c123: {
          cue: 'Enchufla / Sister turn',
          leader: '1: Left leads follower left turn · 2: Right passes · 3: Left faces partner',
          follower: '1: Right forward · 2: Left turns left under arm · 3: Right lands'
        },
        c567: {
          cue: 'Dile Que No',
          leader: '5: Right forward-right · 6: Left pivots CCW · 7: Right closes',
          follower: '5: Left across · 6: Right turns left · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'Keep the connection light during the middle transition so neither arm gets tangled.'
  },
  {
    id: 'adios-con-la-hermana',
    name: 'Prima con la Tía',
    aliases: ['Adiós con la Tía', 'Cousin with the Aunt'],
    translation: 'Cousin with the aunt',
    level: 2,
    category: 'turns',
    handHold: 'closed',
    counts: 16,
    buildsOn: ['prima-con-la-hermana'],
    summary: 'Adds an extra behind-the-back hand switch or shoulder wrap to Prima con la Hermana.',
    steps: [
      {
        c123: {
          cue: 'Prima entry',
          leader: '1: Left forward, raise left arm · 2: Right passes · 3: Left turns under',
          follower: '1: Right back · 2: Left forward · 3: Right walks around'
        },
        c567: {
          cue: 'Wrap / pass behind back',
          leader: '5: Right passes hand behind back · 6: Left catches · 7: Right opens',
          follower: '5: Left steps forward · 6: Right turns · 7: Left settles'
        }
      },
      {
        c123: {
          cue: 'Unwind with Enchufla',
          leader: '1: Left leads unwind turn · 2: Right passes · 3: Left faces partner',
          follower: '1: Right forward · 2: Left turns left · 3: Right finishes turn'
        },
        c567: {
          cue: 'Dile Que No',
          leader: '5: Right forward-right · 6: Left pivots CCW · 7: Right closes',
          follower: '5: Left across · 6: Right turns left · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'School variations differ on "Tía" vs "Familia" — add a note for your teacher’s exact wrap!'
  },
  {
    id: 'sombrero',
    name: 'Sombrero',
    aliases: ['The Hat', 'El Sombrero'],
    translation: 'The hat',
    level: 2,
    category: 'arm-lock',
    handHold: 'two-hands',
    counts: 8,
    buildsOn: ['guapea', 'dile-que-no'],
    summary: 'Signature Cuban arm-weave: holding both hands, the leader drapes the follower’s arms over her own shoulders and then his like a hat.',
    steps: [
      {
        c123: {
          cue: 'Two-hand lead & right turn',
          leader: '1: Left forward (two hands, right on top) · 2: Right lifts hands over follower’s head · 3: Left steps aside',
          follower: '1: Right forward · 2: Left starts clockwise turn · 3: Right completes turn into shoulder drape'
        },
        c567: {
          cue: 'Drape "hat" & Dile Que No',
          leader: '5: Right steps forward-right (hands over leader’s head) · 6: Left pivots CCW · 7: Right releases into Guapea',
          follower: '5: Left walks across · 6: Right turns left · 7: Left steps back into Guapea'
        }
      }
    ],
    tip: 'Keep the right hand on top of the left when starting the turn, and drape gently without pulling her elbows.'
  },
  {
    id: 'sombrero-doble',
    name: 'Sombrero Doble',
    aliases: ['Double Hat', 'Dos Sombreros'],
    translation: 'Double hat',
    level: 2,
    category: 'arm-lock',
    handHold: 'two-hands',
    counts: 16,
    buildsOn: ['sombrero'],
    summary: 'Perform Sombrero, hold the two-hand connection at the end, and immediately weave a second Sombrero.',
    steps: [
      {
        c123: {
          cue: '1st Sombrero turn',
          leader: '1: Left forward (right over left) · 2: Lift hands over follower · 3: Left opens',
          follower: '1: Right forward · 2: Turn clockwise · 3: Arms drape on shoulders'
        },
        c567: {
          cue: '1st hat drape (keep hands!)',
          leader: '5: Right forward (drape over own head) · 6: Left pivots · 7: Keep two-hand hold',
          follower: '5: Left across · 6: Right turns · 7: Keep both hands connected'
        }
      },
      {
        c123: {
          cue: '2nd Sombrero turn',
          leader: '1: Left forward, lead 2nd turn · 2: Lift arms · 3: Left opens',
          follower: '1: Right forward · 2: Turn clockwise again · 3: Arms drape'
        },
        c567: {
          cue: '2nd hat & Dile Que No',
          leader: '5: Right forward-right · 6: Left pivots CCW · 7: Right releases into Guapea',
          follower: '5: Left across · 6: Right turns left · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'The secret is NOT letting go on beat 7 of the first bar.'
  },
  {
    id: 'setenta',
    name: 'Setenta',
    aliases: ['70', 'Seventy', 'El Setenta'],
    translation: 'Seventy (70)',
    level: 2,
    category: 'arm-lock',
    handHold: 'two-hands',
    counts: 16,
    buildsOn: ['enchufla', 'sombrero'],
    summary: 'The most famous Cuban Salsa figure: two-hand right turn into a hammerlock, unwind back out, Enchufla (leader’s right hand passes over his own head), then Dile Que No.',
    steps: [
      {
        c123: {
          cue: 'Hammerlock turn (follower right)',
          leader: '1: Left forward (two hands) · 2: Raise left hand, lower right behind follower’s back · 3: Left steps right',
          follower: '1: Right forward · 2: Turn clockwise into hammerlock · 3: Right lands facing leader'
        },
        c567: {
          cue: 'Unwind the hammerlock',
          leader: '5: Right back, raise left hand again · 6: Left in place, turn follower back to her left · 7: Right closes, both hands still held',
          follower: '5: Left forward · 6: Right turns left (counter-clockwise) out of the hammerlock · 7: Left steps back facing leader'
        }
      },
      {
        c123: {
          cue: 'Unwind follower (Enchufla)',
          leader: '1: Left leads follower left turn · 2: Right passes · 3: Left brings right hand over head',
          follower: '1: Right forward · 2: Left turns counter-clockwise · 3: Right lands'
        },
        c567: {
          cue: 'Dile Que No finish',
          leader: '5: Right forward-right · 6: Left pivots CCW · 7: Right closes into Guapea',
          follower: '5: Left across · 6: Right turns left · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'Never force the hammerlock arm behind the follower’s back — keep her right hand low at waist level and relaxed.'
  },
  {
    id: 'sacala',
    name: 'Sácala',
    aliases: ['Take Her Out', 'Saca', 'Exhibela con Engaño'],
    translation: 'Take her out',
    level: 2,
    category: 'turns',
    handHold: 'open',
    counts: 8,
    buildsOn: ['exhibela', 'guapea'],
    summary: 'Leader sends the follower out to the outside of the circle on 1-2-3, then brings her back across with a turn.',
    steps: [
      {
        c123: {
          cue: 'Send follower outward',
          leader: '1: Left back · 2: Right leads follower outward · 3: Left prepares return',
          follower: '1: Right forward-out · 2: Left pivots facing leader · 3: Right steps back'
        },
        c567: {
          cue: 'Pull back into Dile Que No',
          leader: '5: Right forward-right · 6: Left pivots CCW · 7: Right closes',
          follower: '5: Left forward across · 6: Right turns left · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'Give a crisp elastic frame on beat 3 so she knows to return on 5.'
  },
  {
    id: 'coca-cola',
    name: 'Coca-Cola',
    aliases: ['Coca Cola', 'DQN con Vuelta', 'Dile Que No con Giro'],
    translation: 'Coca-Cola',
    level: 2,
    category: 'turns',
    handHold: 'closed',
    counts: 8,
    buildsOn: ['dile-que-no'],
    summary: 'A Dile Que No with an added inside (left / counter-clockwise) turn for the follower under the leader’s left arm on 5-6-7.',
    steps: [
      {
        c123: {
          cue: 'Dile Que No prep',
          leader: '1: Left back-left · 2: Right in place · 3: Left opens lane, right hand on back',
          follower: '1: Right back · 2: Left in place · 3: Right forward'
        },
        c567: {
          cue: 'Inside left turn across',
          leader: '5: Right steps forward, cues turn with right hand · 6: Left pivots CCW · 7: Right catches in Guapea',
          follower: '5: Left forward across · 6: Right spins left (counter-clockwise) under the arm · 7: Left steps back facing leader'
        }
      }
    ],
    tip: 'The turn cue comes from the leader’s right hand gently sweeping along her back on beat 5.'
  },
  {
    id: 'kentucky',
    name: 'Kentucky',
    aliases: ['El Kentucky', 'Kentucky Fried'],
    translation: 'Kentucky',
    level: 2,
    category: 'arm-lock',
    handHold: 'open',
    counts: 16,
    buildsOn: ['enchufla', 'dile-que-no'],
    summary: 'Enchufla with a behind-the-back hand pass and a leader turn, ending in a crisp Dile Que No.',
    steps: [
      {
        c123: {
          cue: 'Enchufla with hand switch',
          leader: '1: Left forward, lead Enchufla · 2: Switch to right hand behind back · 3: Left turns',
          follower: '1: Right forward · 2: Left turns left · 3: Right lands'
        },
        c567: {
          cue: 'Leader passes behind & turns',
          leader: '5: Right steps behind follower · 6: Left turns · 7: Right reconnects',
          follower: '5: Left steps in place · 6: Right turns slightly · 7: Left faces leader'
        }
      },
      {
        c123: {
          cue: 'Lead follower turn',
          leader: '1: Left guides turn · 2: Right passes · 3: Left opens frame',
          follower: '1: Right forward · 2: Left turns · 3: Right lands'
        },
        c567: {
          cue: 'Dile Que No',
          leader: '5: Right forward-right · 6: Left pivots CCW · 7: Right closes',
          follower: '5: Left across · 6: Right turns left · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'Keep the behind-the-back pass low at waist height so the follower’s wrist stays comfortable.'
  },
  {
    id: 'evelyn',
    name: 'Evelyn',
    aliases: ['La Evelyn', 'Evelin'],
    translation: 'Evelyn (name)',
    level: 2,
    category: 'turns',
    handHold: 'open',
    counts: 16,
    buildsOn: ['enchufla', 'coca-cola'],
    summary: 'Playful figure combining a turn entry with a shoulder/hip check and a flowing exit into Dile Que No.',
    steps: [
      {
        c123: {
          cue: 'Lead follower forward & check',
          leader: '1: Left forward · 2: Right guides follower left · 3: Left checks softly',
          follower: '1: Right forward · 2: Left pivots · 3: Right settles'
        },
        c567: {
          cue: 'Reverse sweep',
          leader: '5: Right leads back across · 6: Left pivots · 7: Right opens',
          follower: '5: Left sweeps across · 6: Right turns · 7: Left lands'
        }
      },
      {
        c123: {
          cue: 'Turn out',
          leader: '1: Left raises hand · 2: Right guides turn · 3: Left catches',
          follower: '1: Right steps under · 2: Left turns · 3: Right finishes'
        },
        c567: {
          cue: 'Dile Que No',
          leader: '5: Right forward-right · 6: Left pivots CCW · 7: Right closes',
          follower: '5: Left across · 6: Right turns left · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'Note: Evelyn has regional variations between Havana and European Rueda schools.'
  },
  {
    id: 'dedo',
    name: 'El Dedo',
    aliases: ['Dedo', 'The Finger'],
    translation: 'The finger',
    level: 2,
    category: 'arm-lock',
    handHold: 'open',
    counts: 16,
    buildsOn: ['enchufla', 'exhibela'],
    summary: 'Leader turns the follower with a light finger-point overhead, walks around her, and finishes with Dile Que No.',
    steps: [
      {
        c123: {
          cue: 'High overhead right turn',
          leader: '1: Left forward, raise left hand · 2: Right guides smooth clockwise turn · 3: Left catches right hand',
          follower: '1: Right forward · 2: Left turns clockwise · 3: Right lands'
        },
        c567: {
          cue: 'Walk around follower',
          leader: '5: Right walks around behind follower · 6: Left continues · 7: Right faces front',
          follower: '5: Left small step in place · 6: Right pivots · 7: Left faces leader'
        }
      },
      {
        c123: {
          cue: 'Enchufla unwind',
          leader: '1: Left leads left turn · 2: Right passes · 3: Left opens',
          follower: '1: Right forward · 2: Left turns left · 3: Right lands'
        },
        c567: {
          cue: 'Dile Que No',
          leader: '5: Right forward-right · 6: Left pivots CCW · 7: Right closes',
          follower: '5: Left across · 6: Right turns left · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'Keep the overhead connection feather-light — literally just fingertip contact.'
  },
  {
    id: 'montana',
    name: 'Montaña',
    aliases: ['La Montaña', 'The Mountain'],
    translation: 'The mountain',
    level: 2,
    category: 'arm-lock',
    handHold: 'two-hands',
    counts: 16,
    buildsOn: ['sombrero', 'enchufla'],
    summary: 'Two-handed figure where arms rise high like a mountain peak over both dancers before unwinding.',
    steps: [
      {
        c123: {
          cue: 'Raise both hands & turn',
          leader: '1: Left forward (two hands) · 2: Lift both arms high · 3: Left steps through',
          follower: '1: Right forward · 2: Left turns under · 3: Right lands'
        },
        c567: {
          cue: 'Duck under the "mountain"',
          leader: '5: Right ducks under arms · 6: Left pivots · 7: Right opens',
          follower: '5: Left steps across · 6: Right pivots · 7: Left settles'
        }
      },
      {
        c123: {
          cue: 'Unwind turn',
          leader: '1: Left leads unwind · 2: Right passes · 3: Left faces partner',
          follower: '1: Right forward · 2: Left turns left · 3: Right lands'
        },
        c567: {
          cue: 'Dile Que No',
          leader: '5: Right forward-right · 6: Left pivots CCW · 7: Right closes',
          follower: '5: Left across · 6: Right turns left · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'Make sure the arms go cleanly above head height before ducking.'
  },
  {
    id: 'caminala',
    name: 'Camínala',
    aliases: ['Walk Her', 'Caminar'],
    translation: 'Walk her',
    level: 2,
    category: 'turns',
    handHold: 'open',
    counts: 8,
    buildsOn: ['guapea', 'dile-que-no'],
    summary: 'Leader walks the follower smoothly in a circular path around him before resolving into Dile Que No.',
    steps: [
      {
        c123: {
          cue: 'Lead circular walk',
          leader: '1: Left steps slightly back · 2: Right guides follower clockwise around · 3: Left pivots with her',
          follower: '1: Right walks forward in arc · 2: Left continues arc · 3: Right continues arc'
        },
        c567: {
          cue: 'Resolve into Dile Que No',
          leader: '5: Right forward-right · 6: Left pivots CCW · 7: Right closes',
          follower: '5: Left across · 6: Right turns left · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'Leader stays near the center of the turn like a pivot post while the follower walks smoothly around.'
  },
  {
    id: 'paseala',
    name: 'Paséala',
    aliases: ['Paseo', 'Stroll Her', 'Paseala'],
    translation: 'Take her for a stroll',
    level: 2,
    category: 'turns',
    handHold: 'open',
    counts: 16,
    buildsOn: ['caminala'],
    summary: 'An extended, relaxed circular walk where the leader strolls the follower all the way around him in closed or open-side hold.',
    steps: [
      {
        c123: {
          cue: 'Invite to side-by-side stroll',
          leader: '1: Left steps aside · 2: Right catches waist/back · 3: Left starts walking arc',
          follower: '1: Right forward · 2: Left turns to walk beside leader · 3: Right walks forward'
        },
        c567: {
          cue: 'Continue strolling around',
          leader: '5: Right walks arc · 6: Left walks · 7: Right walks',
          follower: '5: Left walks arc · 6: Right walks · 7: Left walks'
        }
      },
      {
        c123: {
          cue: 'Complete the circle',
          leader: '1: Left steps into center · 2: Right opens frame · 3: Left preps DQN',
          follower: '1: Right finishes arc · 2: Left faces leader · 3: Right steps forward'
        },
        c567: {
          cue: 'Dile Que No',
          leader: '5: Right forward-right · 6: Left pivots CCW · 7: Right closes',
          follower: '5: Left across · 6: Right turns left · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'Keep a playful, relaxed posture — Paséala is meant to feel like a Sunday stroll.'
  },
  {
    id: 'flor',
    name: 'La Flor',
    aliases: ['Flor', 'The Flower'],
    translation: 'The flower',
    level: 2,
    category: 'group-call',
    handHold: 'open',
    counts: 16,
    buildsOn: ['enchufla', 'al-medio'],
    summary: 'All followers turn toward the center forming a flower while leaders circle or clap outside, then bloom back out.',
    steps: [
      {
        c123: {
          cue: 'Send followers to center',
          leader: '1: Left leads follower inward · 2: Right guides · 3: Left steps back',
          follower: '1: Right steps toward center · 2: Left joins hands in center · 3: Right settles'
        },
        c567: {
          cue: 'Bloom / rotate flower',
          leader: '5: Right circles outside · 6: Left circles · 7: Right claps',
          follower: '5: Left steps in mini-circle · 6: Right steps · 7: Left steps'
        }
      },
      {
        c123: {
          cue: 'Return to partners',
          leader: '1: Left welcomes partner back · 2: Right connects · 3: Left opens frame',
          follower: '1: Right opens out from center · 2: Left meets leader · 3: Right connects'
        },
        c567: {
          cue: 'Dile Que No',
          leader: '5: Right forward-right · 6: Left pivots CCW · 7: Right closes',
          follower: '5: Left across · 6: Right turns left · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'Looks amazing in a medium-sized Rueda of 4–8 couples.'
  },
  {
    id: 'cero',
    name: 'Cero',
    aliases: ['Zero', 'El Cero'],
    translation: 'Zero',
    level: 2,
    category: 'turns',
    handHold: 'closed',
    counts: 8,
    buildsOn: ['abajo'],
    summary: 'In closed position, couples rotate 360° clockwise in place (tracing a "0").',
    steps: [
      {
        c123: {
          cue: 'Half-turn clockwise',
          leader: '1: Left forward-right · 2: Right pivots clockwise · 3: Left completes 180°',
          follower: '1: Right back-left · 2: Left pivots clockwise · 3: Right completes 180°'
        },
        c567: {
          cue: 'Finish 360° clockwise',
          leader: '5: Right continues clockwise · 6: Left pivots · 7: Right faces original direction',
          follower: '5: Left continues clockwise · 6: Right pivots · 7: Left finishes 360°'
        }
      }
    ],
    tip: 'Stay compact in closed embrace so the rotation feels effortless.'
  },
  {
    id: 'pelota',
    name: 'Pelota',
    aliases: ['Pelota Una', 'The Ball', 'Clap & Switch'],
    translation: 'Ball (baseball / clap)',
    level: 2,
    category: 'partner-change',
    handHold: 'open',
    counts: 16,
    buildsOn: ['dame', 'enchufla'],
    summary: 'Energetic partner switch with synchronized claps: clap on 5-6-7, Enchufla/switch on the next bar.',
    steps: [
      {
        c123: {
          cue: 'Guapea / prep',
          leader: '1: Left back · 2: Right in place · 3: Left forward',
          follower: '1: Right back · 2: Left in place · 3: Right forward'
        },
        c567: {
          cue: 'Clap! (1, 2, or 3 claps)',
          leader: '5: Right forward + clap · 6: Recover left · 7: Right back',
          follower: '5: Left forward + clap · 6: Recover right · 7: Left back'
        }
      },
      {
        c123: {
          cue: 'Switch to next partner',
          leader: '1: Left travels to next partner · 2: Right arrives · 3: Left connects',
          follower: '1: Right back · 2: Left in place · 3: Right meets new leader'
        },
        c567: {
          cue: 'Dile Que No',
          leader: '5: Right forward-right · 6: Left pivots CCW · 7: Right closes',
          follower: '5: Left across · 6: Right turns left · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'Pelota Dos / Pelota Tres add more claps or extra partner skips depending on the caller!'
  },

  // ===================== LEVEL 3: INTERMEDIATE & ARM-LOCKS =====================
  {
    id: 'setenta-complicado',
    name: 'Setenta Complicado',
    aliases: ['Complicated 70', '70 Complicado'],
    translation: 'Complicated seventy',
    level: 3,
    category: 'arm-lock',
    handHold: 'two-hands',
    counts: 16,
    buildsOn: ['setenta'],
    summary: 'Extends Setenta with an extra overhead hand-switch and double turn before unwinding into Dile Que No.',
    steps: [
      {
        c123: {
          cue: 'Setenta hammerlock entry',
          leader: '1: Left forward (two hands) · 2: Lead hammerlock · 3: Left steps right',
          follower: '1: Right forward · 2: Turn clockwise into hammerlock · 3: Right lands'
        },
        c567: {
          cue: 'Leader ducks + extra wrap',
          leader: '5: Right ducks under left arm · 6: Left hooks right arm over · 7: Right faces partner',
          follower: '5: Left steps in place · 6: Right stays soft · 7: Left prepares unwind'
        }
      },
      {
        c123: {
          cue: 'Double-arm unwind',
          leader: '1: Left leads follower left turn · 2: Right passes overhead · 3: Left opens',
          follower: '1: Right forward · 2: Left spins left · 3: Right completes turn'
        },
        c567: {
          cue: 'Dile Que No',
          leader: '5: Right forward-right · 6: Left pivots CCW · 7: Right closes',
          follower: '5: Left across · 6: Right turns left · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'Master regular Setenta until it is automatic before adding the Complicado hand-wrap.'
  },
  {
    id: 'setenta-y-uno',
    name: 'Setenta y Uno',
    aliases: ['71', 'Seventy-One'],
    translation: 'Seventy-one (71)',
    level: 3,
    category: 'arm-lock',
    handHold: 'two-hands',
    counts: 16,
    buildsOn: ['setenta'],
    summary: 'Starts like Setenta, then finishes by draping the arms into a Sombrero-style wrap.',
    steps: [
      {
        c123: {
          cue: 'Setenta hammerlock entry',
          leader: '1: Left forward · 2: Lead clockwise hammerlock · 3: Left steps aside',
          follower: '1: Right forward · 2: Turn clockwise · 3: Right lands'
        },
        c567: {
          cue: 'Leader ducks under arm',
          leader: '5: Right ducks under · 6: Left pivots · 7: Keep both hands',
          follower: '5: Left in place · 6: Right connects · 7: Left preps'
        }
      },
      {
        c123: {
          cue: 'Unwind into Sombrero drape',
          leader: '1: Left unwinds follower · 2: Right lifts arms over head · 3: Left opens',
          follower: '1: Right turns · 2: Left completes turn · 3: Arms drape on shoulders'
        },
        c567: {
          cue: 'Drape over leader & DQN',
          leader: '5: Right forward-right (hat drape) · 6: Left pivots CCW · 7: Right releases',
          follower: '5: Left across · 6: Right turns left · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'Think of 71 as Setenta + Sombrero fused together.'
  },
  {
    id: 'ochenta-y-cuatro',
    name: 'Ochenta y Cuatro',
    aliases: ['84', 'Eighty-Four'],
    translation: 'Eighty-four (84)',
    level: 3,
    category: 'arm-lock',
    handHold: 'two-hands',
    counts: 16,
    buildsOn: ['setenta', 'sombrero'],
    summary: 'Classic Cuban combo starting with a crossed-hand turn into a shoulder wrap and smooth behind-the-head release.',
    steps: [
      {
        c123: {
          cue: 'Cross-hand turn entry',
          leader: '1: Left forward (right over left) · 2: Lift arms · 3: Left steps past',
          follower: '1: Right forward · 2: Left turns clockwise · 3: Right lands'
        },
        c567: {
          cue: 'Wrap & leader turn',
          leader: '5: Right steps behind · 6: Left turns under · 7: Right opens',
          follower: '5: Left steps across · 6: Right pivots · 7: Left faces leader'
        }
      },
      {
        c123: {
          cue: 'Unwind turn',
          leader: '1: Left leads follower turn · 2: Right releases overhead · 3: Left frames',
          follower: '1: Right forward · 2: Left spins left · 3: Right lands'
        },
        c567: {
          cue: 'Dile Que No',
          leader: '5: Right forward-right · 6: Left pivots CCW · 7: Right closes',
          follower: '5: Left across · 6: Right turns left · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'Keep elbows relaxed and below shoulder level whenever hands cross.'
  },
  {
    id: 'el-uno',
    name: 'El Uno',
    aliases: ['Uno', 'The One', 'Número Uno'],
    translation: 'The one',
    level: 3,
    category: 'arm-lock',
    handHold: 'crossed',
    counts: 16,
    buildsOn: ['enchufla', 'setenta'],
    summary: 'Starts right-to-right hand: follower turns into a behind-the-back hand pass, leader turns, then unwinds into Dile Que No.',
    steps: [
      {
        c123: {
          cue: 'Right-to-right turn',
          leader: '1: Left forward (right-to-right) · 2: Raise right hand, turn follower left · 3: Left catches behind back',
          follower: '1: Right forward · 2: Left turns left under arm · 3: Right lands'
        },
        c567: {
          cue: 'Leader passes behind back',
          leader: '5: Right steps around · 6: Left switches hands · 7: Right faces partner',
          follower: '5: Left steps in place · 6: Right pivots · 7: Left connects'
        }
      },
      {
        c123: {
          cue: 'Lead exit turn',
          leader: '1: Left leads turn · 2: Right guides · 3: Left opens frame',
          follower: '1: Right forward · 2: Left turns · 3: Right lands'
        },
        c567: {
          cue: 'Dile Que No',
          leader: '5: Right forward-right · 6: Left pivots CCW · 7: Right closes',
          follower: '5: Left across · 6: Right turns left · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'Start by offering your right hand on beat 5 of the preceding Guapea.'
  },
  {
    id: 'el-dos',
    name: 'El Dos',
    aliases: ['Dos', 'The Two', 'Número Dos'],
    translation: 'The two',
    level: 3,
    category: 'arm-lock',
    handHold: 'two-hands',
    counts: 16,
    buildsOn: ['el-uno', 'sombrero'],
    summary: 'Two-hand arm-weave cousin of El Uno with a quick duck-under and double hand-release.',
    steps: [
      {
        c123: {
          cue: 'Two-hand entry turn',
          leader: '1: Left forward (two hands) · 2: Raise both arms · 3: Left turns follower',
          follower: '1: Right forward · 2: Left turns under · 3: Right lands'
        },
        c567: {
          cue: 'Duck & switch sides',
          leader: '5: Right ducks under · 6: Left pivots · 7: Right faces partner',
          follower: '5: Left walks around · 6: Right pivots · 7: Left settles'
        }
      },
      {
        c123: {
          cue: 'Unwind into open',
          leader: '1: Left leads unwind · 2: Right passes · 3: Left frames',
          follower: '1: Right forward · 2: Left turns · 3: Right lands'
        },
        c567: {
          cue: 'Dile Que No',
          leader: '5: Right forward-right · 6: Left pivots CCW · 7: Right closes',
          follower: '5: Left across · 6: Right turns left · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'Smooth circular hand paths keep El Dos from feeling tangled.'
  },
  {
    id: 'nudo',
    name: 'El Nudo',
    aliases: ['Nudo', 'The Knot', 'Nudo Cubano'],
    translation: 'The knot',
    level: 3,
    category: 'arm-lock',
    handHold: 'two-hands',
    counts: 16,
    buildsOn: ['sombrero', 'setenta'],
    summary: 'Playful pretzel-like arm-knot where both dancers weave through without letting go, then magically untangle.',
    steps: [
      {
        c123: {
          cue: 'Tie the knot',
          leader: '1: Left forward (two hands crossed) · 2: Turn follower under · 3: Left steps into knot',
          follower: '1: Right forward · 2: Left turns clockwise · 3: Right settles with crossed arms'
        },
        c567: {
          cue: 'Leader weaves through',
          leader: '5: Right ducks under top arm · 6: Left pivots 180° · 7: Right holds loose tension',
          follower: '5: Left small step · 6: Right keeps arms soft · 7: Left waits for unwind'
        }
      },
      {
        c123: {
          cue: 'Untie the knot',
          leader: '1: Left lifts top arm · 2: Right unwinds follower · 3: Left opens frame',
          follower: '1: Right forward · 2: Left turns counter-clockwise · 3: Right untangles'
        },
        c567: {
          cue: 'Dile Que No',
          leader: '5: Right forward-right · 6: Left pivots CCW · 7: Right closes',
          follower: '5: Left across · 6: Right turns left · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'If anything ever feels tight in a Nudo, simply let go of one hand — never torque a wrist!'
  },
  {
    id: 'bayamo',
    name: 'Bayamo',
    aliases: ['El Bayamo'],
    translation: 'Bayamo (Cuban city)',
    level: 3,
    category: 'arm-lock',
    handHold: 'two-hands',
    counts: 16,
    buildsOn: ['setenta', 'enchufla'],
    summary: 'Dynamic Cuban figure combining a fast Enchufla entry with a wrap and leader spin.',
    steps: [
      {
        c123: {
          cue: 'Two-hand Enchufla entry',
          leader: '1: Left forward · 2: Raise left, bring right across · 3: Left turns',
          follower: '1: Right forward · 2: Left turns left · 3: Right lands'
        },
        c567: {
          cue: 'Wrap & pivot',
          leader: '5: Right wraps arm gently · 6: Left turns · 7: Right opens',
          follower: '5: Left steps in · 6: Right turns · 7: Left faces leader'
        }
      },
      {
        c123: {
          cue: 'Unwind turn',
          leader: '1: Left leads exit turn · 2: Right guides · 3: Left frames',
          follower: '1: Right forward · 2: Left turns · 3: Right lands'
        },
        c567: {
          cue: 'Dile Que No',
          leader: '5: Right forward-right · 6: Left pivots CCW · 7: Right closes',
          follower: '5: Left across · 6: Right turns left · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'Keep the timing crisp on bar 1 so the wrap lands right on beat 5.'
  },
  {
    id: 'siete',
    name: 'Siete',
    aliases: ['7', 'El Siete', 'Seven'],
    translation: 'Seven (7)',
    level: 3,
    category: 'turns',
    handHold: 'open',
    counts: 8,
    buildsOn: ['dile-que-no', 'vacilala'],
    summary: 'Sharp directional change where the leader guides the follower forward and checks her at a 90° angle (like the shape of a 7), then turns her out.',
    steps: [
      {
        c123: {
          cue: 'Step across & sharp check',
          leader: '1: Left steps forward-right · 2: Right blocks/checks follower’s momentum · 3: Left turns her',
          follower: '1: Right steps forward · 2: Left catches gentle check · 3: Right pivots'
        },
        c567: {
          cue: 'Sweep into Dile Que No',
          leader: '5: Right guides across · 6: Left pivots CCW · 7: Right closes',
          follower: '5: Left walks across · 6: Right turns left · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'The check on beat 2-3 should feel elastic, like a spring — never a hard stop.'
  },
  {
    id: 'siete-loco',
    name: 'Siete Loco',
    aliases: ['Crazy Seven', '7 Loco'],
    translation: 'Crazy seven',
    level: 3,
    category: 'turns',
    handHold: 'open',
    counts: 16,
    buildsOn: ['siete', 'enchufla'],
    summary: 'A Siete followed immediately by an extra spin and Enchufla-style switchback.',
    steps: [
      {
        c123: {
          cue: 'Siete entry & check',
          leader: '1: Left forward-right · 2: Right checks · 3: Left redirects',
          follower: '1: Right forward · 2: Left checks · 3: Right pivots'
        },
        c567: {
          cue: 'Spin & wrap',
          leader: '5: Right leads quick spin · 6: Left steps around · 7: Right catches',
          follower: '5: Left spins clockwise · 6: Right lands · 7: Left settles'
        }
      },
      {
        c123: {
          cue: 'Enchufla switchback',
          leader: '1: Left leads left turn · 2: Right passes · 3: Left faces partner',
          follower: '1: Right forward · 2: Left turns left · 3: Right lands'
        },
        c567: {
          cue: 'Dile Que No',
          leader: '5: Right forward-right · 6: Left pivots CCW · 7: Right closes',
          follower: '5: Left across · 6: Right turns left · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'Keep steps compact during the crazy spin so you stay in your Rueda slot.'
  },
  {
    id: 'siete-con-coca-cola',
    name: 'Siete con Coca-Cola',
    aliases: ['7 con Coca-Cola'],
    translation: 'Seven with Coca-Cola',
    level: 3,
    category: 'turns',
    handHold: 'open',
    counts: 16,
    buildsOn: ['siete', 'coca-cola'],
    summary: 'Combines the sharp Siete check directly into a flowing Coca-Cola inside turn.',
    steps: [
      {
        c123: {
          cue: 'Siete check',
          leader: '1: Left forward-right · 2: Right checks · 3: Left opens frame',
          follower: '1: Right forward · 2: Left checks · 3: Right pivots'
        },
        c567: {
          cue: 'Transition to closed hold',
          leader: '5: Right steps in · 6: Left aligns · 7: Right hand on back',
          follower: '5: Left steps across · 6: Right aligns · 7: Left prepares'
        }
      },
      {
        c123: {
          cue: 'Coca-Cola prep',
          leader: '1: Left back-left · 2: Right in place · 3: Left opens lane',
          follower: '1: Right back · 2: Left in place · 3: Right forward'
        },
        c567: {
          cue: 'Coca-Cola inside turn',
          leader: '5: Right cues left turn (raise left hand) · 6: Left pivots CCW · 7: Right catches in Guapea',
          follower: '5: Left across · 6: Right spins left (counter-clockwise) · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'Great example of how Cuban figures snap together like building blocks.'
  },
  {
    id: 'ponle-sabor',
    name: 'Ponle Sabor',
    aliases: ['Sabor', 'Add Flavor', 'Salsa'],
    translation: 'Add flavor',
    level: 3,
    category: 'turns',
    handHold: 'open',
    counts: 16,
    buildsOn: ['enchufla', 'vacilala'],
    summary: 'Stylish combo featuring a hesitation step, hip/shoulder accent, and a smooth turn back into Guapea.',
    steps: [
      {
        c123: {
          cue: 'Lead & hesitation',
          leader: '1: Left forward · 2: Right taps with style · 3: Left steps',
          follower: '1: Right forward · 2: Left accents hip/shoulder · 3: Right steps'
        },
        c567: {
          cue: 'Turn with flavor',
          leader: '5: Right leads turn · 6: Left pivots · 7: Right catches',
          follower: '5: Left turns smoothly · 6: Right lands · 7: Left settles'
        }
      },
      {
        c123: {
          cue: 'Enchufla',
          leader: '1: Left leads Enchufla · 2: Right passes · 3: Left faces',
          follower: '1: Right forward · 2: Left turns left · 3: Right lands'
        },
        c567: {
          cue: 'Dile Que No',
          leader: '5: Right forward-right · 6: Left pivots CCW · 7: Right closes',
          follower: '5: Left across · 6: Right turns left · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'Use musicality here — hit the cowbell or brass accents with your shoulders.'
  },
  {
    id: 'juanchito',
    name: 'Juanchito',
    aliases: ['Medio Sombrero', 'Half Hat'],
    translation: 'Little Juan / Half Sombrero',
    level: 3,
    category: 'arm-lock',
    handHold: 'two-hands',
    counts: 8,
    buildsOn: ['sombrero'],
    summary: 'Half-Sombrero: drapes the arms over the follower’s shoulders, then releases directly without draping over the leader.',
    steps: [
      {
        c123: {
          cue: 'Sombrero entry turn',
          leader: '1: Left forward (two hands) · 2: Lift hands over follower · 3: Left opens',
          follower: '1: Right forward · 2: Left turns clockwise · 3: Right settles with hands on shoulders'
        },
        c567: {
          cue: 'Slide off & Dile Que No',
          leader: '5: Right slides hands off smoothly · 6: Left pivots CCW · 7: Right closes',
          follower: '5: Left across · 6: Right turns left · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'Handy shortcut when the music is too fast for a full Sombrero.'
  },
  {
    id: 'sombrero-de-manos',
    name: 'Sombrero Complicado',
    aliases: ['Sombrero de Manos', 'Complicated Hat'],
    translation: 'Complicated hat',
    level: 3,
    category: 'arm-lock',
    handHold: 'two-hands',
    counts: 16,
    buildsOn: ['sombrero', 'enchufla'],
    summary: 'Sombrero with an added hand-tuck and leader turn under the arms before releasing into Dile Que No.',
    steps: [
      {
        c123: {
          cue: 'Sombrero turn',
          leader: '1: Left forward (right on top) · 2: Lift arms over follower · 3: Left steps aside',
          follower: '1: Right forward · 2: Left turns clockwise · 3: Arms drape'
        },
        c567: {
          cue: 'Leader ducks & turns',
          leader: '5: Right steps under own arms · 6: Left pivots 360° · 7: Right holds connection',
          follower: '5: Left steps in place · 6: Right keeps soft elbows · 7: Left readies'
        }
      },
      {
        c123: {
          cue: 'Unwind follower',
          leader: '1: Left leads follower out · 2: Right guides · 3: Left frames',
          follower: '1: Right forward · 2: Left turns · 3: Right lands'
        },
        c567: {
          cue: 'Dile Que No',
          leader: '5: Right forward-right · 6: Left pivots CCW · 7: Right closes',
          follower: '5: Left across · 6: Right turns left · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'Keep hands close to your own shoulders when ducking so you do not tug your partner.'
  },
  {
    id: 'balsero',
    name: 'Balsero',
    aliases: ['El Balsero', 'Rafter'],
    translation: 'The rafter',
    level: 3,
    category: 'arm-lock',
    handHold: 'two-hands',
    counts: 16,
    buildsOn: ['setenta', 'sombrero'],
    summary: 'Flowing two-handed figure with a side-by-side rowing/swaying motion before unwinding.',
    steps: [
      {
        c123: {
          cue: 'Two-hand side wrap',
          leader: '1: Left forward · 2: Turn follower to side · 3: Left steps beside her',
          follower: '1: Right forward · 2: Left turns to side · 3: Right settles'
        },
        c567: {
          cue: 'Sway / row together',
          leader: '5: Right rocks forward · 6: Recover left · 7: Right rocks back',
          follower: '5: Left rocks forward · 6: Recover right · 7: Left rocks back'
        }
      },
      {
        c123: {
          cue: 'Unwind turn',
          leader: '1: Left leads turn out · 2: Right passes · 3: Left frames',
          follower: '1: Right steps out · 2: Left turns · 3: Right lands'
        },
        c567: {
          cue: 'Dile Que No',
          leader: '5: Right forward-right · 6: Left pivots CCW · 7: Right closes',
          follower: '5: Left across · 6: Right turns left · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'Emphasize the smooth side-by-side sway on counts 5-6-7.'
  },
  {
    id: 'candado',
    name: 'Candado',
    aliases: ['El Candado', 'Padlock'],
    translation: 'The padlock',
    level: 3,
    category: 'arm-lock',
    handHold: 'two-hands',
    counts: 16,
    buildsOn: ['setenta', 'nudo'],
    summary: 'A clean arm-lock around the shoulders ("padlock") that unlocks with a single smooth overhead pass.',
    steps: [
      {
        c123: {
          cue: 'Lock arms around shoulders',
          leader: '1: Left forward (two hands) · 2: Turn follower into shoulder lock · 3: Left steps close',
          follower: '1: Right forward · 2: Left turns clockwise · 3: Right settles'
        },
        c567: {
          cue: 'Rotate in padlock',
          leader: '5: Right pivots clockwise · 6: Left steps · 7: Right aligns',
          follower: '5: Left pivots clockwise · 6: Right steps · 7: Left aligns'
        }
      },
      {
        c123: {
          cue: 'Unlock overhead',
          leader: '1: Left raises top hand · 2: Right unwinds follower · 3: Left opens',
          follower: '1: Right steps forward · 2: Left turns left · 3: Right lands'
        },
        c567: {
          cue: 'Dile Que No',
          leader: '5: Right forward-right · 6: Left pivots CCW · 7: Right closes',
          follower: '5: Left across · 6: Right turns left · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'Unlock gently by lifting the top arm straight up first.'
  },
  {
    id: 'panque',
    name: 'Panqué',
    aliases: ['Pancake', 'El Panqué', 'Flip'],
    translation: 'Pancake',
    level: 3,
    category: 'turns',
    handHold: 'two-hands',
    counts: 8,
    buildsOn: ['enchufla'],
    summary: 'Quick side-to-side "flip" where the leader switches the follower from his right side to his left side and back.',
    steps: [
      {
        c123: {
          cue: 'Flip to other side',
          leader: '1: Left guides follower across front · 2: Right steps aside · 3: Left catches on left',
          follower: '1: Right steps across · 2: Left pivots 180° · 3: Right settles'
        },
        c567: {
          cue: 'Flip back & Dile Que No',
          leader: '5: Right sweeps her back · 6: Left pivots CCW · 7: Right closes',
          follower: '5: Left sweeps across · 6: Right turns · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'Keep the two-hand frame steady at waist height so the flip feels crisp.'
  },
  {
    id: 'beso',
    name: 'El Beso',
    aliases: ['Beso', 'The Kiss', 'Un Beso'],
    translation: 'The kiss',
    level: 3,
    category: 'turns',
    handHold: 'open',
    counts: 8,
    buildsOn: ['enchufla'],
    summary: 'Playful Enchufla where partners pause cheek-to-cheek (air kiss!) on beat 5 before finishing.',
    steps: [
      {
        c123: {
          cue: 'Enchufla turn in close',
          leader: '1: Left forward, lead Enchufla · 2: Right steps close · 3: Left catches gently',
          follower: '1: Right forward · 2: Left turns left · 3: Right lands close'
        },
        c567: {
          cue: 'Air kiss on 5 & step out',
          leader: '5: Right leans in (cheek/air kiss) · 6: Left steps back · 7: Right into Guapea',
          follower: '5: Left leans in (cheek/air kiss) · 6: Right steps back · 7: Left into Guapea'
        }
      }
    ],
    tip: 'Always keep it playful and respectful — an air kiss or funny wave works great in class!'
  },
  {
    id: 'tranca',
    name: 'Tranca',
    aliases: ['La Tranca', 'Lock / Pause'],
    translation: 'Bar / lock / pause',
    level: 3,
    category: 'turns',
    handHold: 'open',
    counts: 8,
    buildsOn: ['guapea', 'siete'],
    summary: 'Sudden dramatic freeze/check on beat 5 (or 3) before releasing right back into the groove.',
    steps: [
      {
        c123: {
          cue: 'Lead into check',
          leader: '1: Left forward · 2: Right guides partner · 3: Left frames',
          follower: '1: Right forward · 2: Left steps · 3: Right readies'
        },
        c567: {
          cue: 'Freeze on 5, release on 7',
          leader: '5: Right hits crisp freeze · 6: Hold tension · 7: Release back to Guapea',
          follower: '5: Left hits freeze · 6: Hold frame · 7: Release back to Guapea'
        }
      }
    ],
    tip: 'Match the freeze to a break in the music when social dancing!'
  },

  // ===================== LEVEL 4: GROUP CALLS & SPECIALS =====================
  {
    id: 'abanico',
    name: 'Abanico',
    aliases: ['El Abanico', 'The Fan'],
    translation: 'The fan',
    level: 4,
    category: 'group-call',
    handHold: 'open',
    counts: 16,
    buildsOn: ['guapea', 'dame'],
    summary: 'Showstopping Rueda group figure: everyone connects in a ring and fans in and out like a Spanish hand fan.',
    steps: [
      {
        c123: {
          cue: 'Connect circle hands',
          leader: '1: Left opens to neighbor · 2: Right connects · 3: Left aligns circle',
          follower: '1: Right opens to neighbor · 2: Left connects · 3: Right aligns circle'
        },
        c567: {
          cue: 'Fan inward (raise arms)',
          leader: '5: Right steps toward center · 6: Left in · 7: Right pauses',
          follower: '5: Left steps toward center · 6: Right in · 7: Left pauses'
        }
      },
      {
        c123: {
          cue: 'Fan outward (lower arms)',
          leader: '1: Left steps back out · 2: Right back · 3: Left settles',
          follower: '1: Right steps back out · 2: Left back · 3: Right settles'
        },
        c567: {
          cue: 'Release to Guapea',
          leader: '5: Right forward to partner · 6: Left recovers · 7: Right back',
          follower: '5: Left forward to partner · 6: Right recovers · 7: Left back'
        }
      }
    ],
    tip: 'Listen closely to the caller — Abanico can repeat for several bars before returning to Guapea.'
  },
  {
    id: 'corona',
    name: 'Corona',
    aliases: ['La Corona', 'The Crown'],
    translation: 'The crown',
    level: 4,
    category: 'group-call',
    handHold: 'any',
    counts: 16,
    buildsOn: ['al-medio'],
    summary: 'Everyone joins hands in one big circle and weaves arms over heads like a crown while rotating.',
    steps: [
      {
        c123: {
          cue: 'Join big circle',
          leader: '1: Left reaches neighbor · 2: Right reaches partner · 3: Circle forms',
          follower: '1: Right reaches neighbor · 2: Left reaches partner · 3: Circle forms'
        },
        c567: {
          cue: 'Raise arms & rotate',
          leader: '5: Right steps sideways · 6: Left follows · 7: Arms lift high',
          follower: '5: Left steps sideways · 6: Right follows · 7: Arms lift high'
        }
      },
      {
        c123: {
          cue: 'Weave under crown',
          leader: '1: Left ducks under · 2: Right steps · 3: Left opens',
          follower: '1: Right steps through · 2: Left pivots · 3: Right opens'
        },
        c567: {
          cue: 'Return to Guapea',
          leader: '5: Right forward to partner · 6: Recover left · 7: Right back',
          follower: '5: Left forward to partner · 6: Recover right · 7: Left back'
        }
      }
    ],
    tip: 'Keep the circle round and avoid pulling your neighbors’ hands.'
  },
  {
    id: 'festival-de-pelotas',
    name: 'Festival de Pelotas',
    aliases: ['Pelota Loca', 'Ball Festival'],
    translation: 'Festival of balls (claps)',
    level: 4,
    category: 'group-call',
    handHold: 'open',
    counts: 16,
    buildsOn: ['pelota'],
    summary: 'Rapid-fire chain of Pelota claps and partner switches: 1 clap, 2 claps, 3 claps in a row!',
    steps: [
      {
        c123: {
          cue: '1st switch + 1 clap',
          leader: '1: Left travels · 2: Right arrives · 3: Clap once!',
          follower: '1: Right back · 2: Left in place · 3: Clap once!'
        },
        c567: {
          cue: 'Quick DQN',
          leader: '5: Right forward · 6: Left pivots · 7: Right closes',
          follower: '5: Left across · 6: Right turns · 7: Left back'
        }
      },
      {
        c123: {
          cue: '2nd switch + 2 claps',
          leader: '1: Left travels · 2: Clap! · 3: Clap!',
          follower: '1: Right back · 2: Clap! · 3: Clap!'
        },
        c567: {
          cue: 'DQN into Guapea',
          leader: '5: Right forward · 6: Left pivots · 7: Right closes',
          follower: '5: Left across · 6: Right turns · 7: Left back'
        }
      }
    ],
    tip: 'Big crowd-pleaser — stay on the beat even when everyone starts laughing!'
  },
  {
    id: 'puente',
    name: 'El Puente',
    aliases: ['Puente', 'The Bridge', 'Túnel'],
    translation: 'The bridge / tunnel',
    level: 4,
    category: 'group-call',
    handHold: 'two-hands',
    counts: 16,
    buildsOn: ['enchufla', 'dame'],
    summary: 'Couples raise hands to form a bridge/arch while leaders (or couples) duck through to switch partners.',
    steps: [
      {
        c123: {
          cue: 'Raise bridge overhead',
          leader: '1: Left forward, raise both arms · 2: Right holds arch · 3: Left preps',
          follower: '1: Right forward, raise arms · 2: Left holds arch · 3: Right preps'
        },
        c567: {
          cue: 'Duck through bridge',
          leader: '5: Right ducks under next arch · 6: Left travels · 7: Right emerges',
          follower: '5: Left holds arch steady · 6: Right steps in place · 7: Left welcomes new leader'
        }
      },
      {
        c123: {
          cue: 'Connect with new partner',
          leader: '1: Left meets partner · 2: Right connects · 3: Left opens',
          follower: '1: Right lowers arms · 2: Left connects · 3: Right steps forward'
        },
        c567: {
          cue: 'Dile Que No',
          leader: '5: Right forward-right · 6: Left pivots CCW · 7: Right closes',
          follower: '5: Left across · 6: Right turns left · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'Tall dancers: bend your knees when ducking through the bridge!'
  },
  {
    id: 'la-cruz',
    name: 'La Cruz',
    aliases: ['Cruz', 'The Cross'],
    translation: 'The cross',
    level: 4,
    category: 'group-call',
    handHold: 'open',
    counts: 16,
    buildsOn: ['dame', 'al-medio'],
    summary: 'Leaders (or opposite couples) cross straight through the center of the circle to trade places across the Rueda.',
    steps: [
      {
        c123: {
          cue: 'Step toward center',
          leader: '1: Left forward to center · 2: Right crosses middle · 3: Left dodges traffic!',
          follower: '1: Right back · 2: Left stays in slot · 3: Right faces center'
        },
        c567: {
          cue: 'Arrive at opposite partner',
          leader: '5: Right reaches opposite follower · 6: Left pivots · 7: Right closes',
          follower: '5: Left welcomes opposite leader · 6: Right turns · 7: Left into Guapea'
        }
      },
      {
        c123: {
          cue: 'Settle in Guapea',
          leader: '1: Left back · 2: Recover right · 3: Left forward',
          follower: '1: Right back · 2: Recover left · 3: Right forward'
        },
        c567: {
          cue: 'Connect & breathe',
          leader: '5: Right forward · 6: Recover left · 7: Right back',
          follower: '5: Left forward · 6: Recover right · 7: Left back'
        }
      }
    ],
    tip: 'Keep eyes up in the middle of the circle to avoid mid-air collisions!'
  },
  {
    id: 'cero-al-reves',
    name: 'Cero al Revés',
    aliases: ['Reverse Zero', 'Cero Contrario'],
    translation: 'Reverse zero',
    level: 4,
    category: 'turns',
    handHold: 'closed',
    counts: 8,
    buildsOn: ['cero'],
    summary: 'Closed-position 360° rotation turning counter-clockwise (the opposite way from Cero).',
    steps: [
      {
        c123: {
          cue: 'Half-turn counter-clockwise',
          leader: '1: Left back-left · 2: Right pivots CCW · 3: Left completes 180°',
          follower: '1: Right forward-right · 2: Left pivots CCW · 3: Right completes 180°'
        },
        c567: {
          cue: 'Finish 360° CCW',
          leader: '5: Right continues CCW · 6: Left pivots · 7: Right finishes',
          follower: '5: Left continues CCW · 6: Right pivots · 7: Left finishes'
        }
      }
    ],
    tip: 'Great test of closed-frame connection since it reverses the usual rotation.'
  },
  {
    id: 'espejo',
    name: 'Espejo',
    aliases: ['El Espejo', 'Mirror'],
    translation: 'The mirror',
    level: 4,
    category: 'group-call',
    handHold: 'open',
    counts: 8,
    buildsOn: ['guapea'],
    summary: 'Partners let go and mirror each other’s footwork, claps, or funny moves for one or more bars.',
    steps: [
      {
        c123: {
          cue: 'Release & mirror leader',
          leader: '1: Left freestyle step · 2: Right accent · 3: Left pose',
          follower: '1: Mirror leader’s move · 2: Mirror accent · 3: Mirror pose'
        },
        c567: {
          cue: 'Continue mirroring & reconnect',
          leader: '5: Right freestyle · 6: Left recovers · 7: Offer hand for Guapea',
          follower: '5: Mirror move · 6: Recover · 7: Reconnect for Guapea'
        }
      }
    ],
    tip: 'Make the moves big and readable so your partner can mirror them instantly.'
  },
  {
    id: 'patin',
    name: 'Patín',
    aliases: ['Patineta', 'Skate', 'Slide'],
    translation: 'Skate / skateboard',
    level: 4,
    category: 'group-call',
    handHold: 'closed',
    counts: 8,
    buildsOn: ['arriba'],
    summary: 'Playful gliding/skating steps moving smoothly around the circle in closed hold.',
    steps: [
      {
        c123: {
          cue: 'Glide left',
          leader: '1: Left glides forward-left · 2: Right slides in · 3: Left settles',
          follower: '1: Right glides back-right · 2: Left slides in · 3: Right settles'
        },
        c567: {
          cue: 'Glide right',
          leader: '5: Right glides forward-right · 6: Left slides in · 7: Right settles',
          follower: '5: Left glides back-left · 6: Right slides in · 7: Left settles'
        }
      }
    ],
    tip: 'Bend knees slightly for a smooth skating feel.'
  },
  {
    id: 'trenza',
    name: 'La Trenza',
    aliases: ['Trenza', 'The Braid'],
    translation: 'The braid',
    level: 4,
    category: 'group-call',
    handHold: 'open',
    counts: 16,
    buildsOn: ['dame', 'enchufla'],
    summary: 'Weaving figure where leaders zigzag in and out around the followers like braiding hair.',
    steps: [
      {
        c123: {
          cue: 'Weave outside next follower',
          leader: '1: Left steps outside · 2: Right passes behind follower · 3: Left curves in',
          follower: '1: Right basic in place · 2: Left in place · 3: Right stays steady'
        },
        c567: {
          cue: 'Weave inside next follower',
          leader: '5: Right steps inside · 6: Left passes in front · 7: Right curves out',
          follower: '5: Left basic in place · 6: Right in place · 7: Left stays steady'
        }
      },
      {
        c123: {
          cue: 'Catch new partner',
          leader: '1: Left arrives at partner · 2: Right connects · 3: Left opens frame',
          follower: '1: Right meets leader · 2: Left connects · 3: Right steps forward'
        },
        c567: {
          cue: 'Dile Que No',
          leader: '5: Right forward-right · 6: Left pivots CCW · 7: Right closes',
          follower: '5: Left across · 6: Right turns left · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'Followers keep a steady, predictable spot in the circle so leaders can weave cleanly.'
  },
  {
    id: 'chao',
    name: 'Chao',
    aliases: ['Ciao', 'Adiós Rápido', 'Wave Goodbye'],
    translation: 'Bye!',
    level: 4,
    category: 'partner-change',
    handHold: 'open',
    counts: 8,
    buildsOn: ['dame'],
    summary: 'Cheeky partner switch where you wave goodbye to your current partner on 1-2-3 before grabbing the next.',
    steps: [
      {
        c123: {
          cue: 'Wave goodbye & move on',
          leader: '1: Left back + wave "Chao!" · 2: Right travels to next · 3: Left arrives',
          follower: '1: Right back + wave "Chao!" · 2: Left in place · 3: Right meets new leader'
        },
        c567: {
          cue: 'Dile Que No with new partner',
          leader: '5: Right forward-right · 6: Left pivots CCW · 7: Right closes',
          follower: '5: Left across · 6: Right turns left · 7: Left back into Guapea'
        }
      }
    ],
    tip: 'Same footwork as Dame, just with maximum personality on the wave.'
  }
];
