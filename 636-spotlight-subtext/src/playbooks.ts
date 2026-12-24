import type { PlaybookDef, ZoneDef, ZoneId } from './types';

export const STAGE_FLOOR_Y = 0.50;
export const BALCONY_FLOOR_Y = 2.05;

export const ZONES: ZoneDef[] = [
  { id: 'downstage_center', label: 'Downstage Center', shortLabel: 'DSC', x: 0, y: STAGE_FLOOR_Y, z: 2.05 },
  { id: 'downstage_left', label: 'Downstage Left', shortLabel: 'DSL', x: -2.55, y: STAGE_FLOOR_Y, z: 1.85 },
  { id: 'downstage_right', label: 'Downstage Right', shortLabel: 'DSR', x: 2.55, y: STAGE_FLOOR_Y, z: 1.85 },
  { id: 'upstage_center', label: 'Upstage Center', shortLabel: 'USC', x: 0, y: STAGE_FLOOR_Y, z: -0.55 },
  { id: 'upstage_left', label: 'Upstage Left', shortLabel: 'USL', x: -2.65, y: STAGE_FLOOR_Y, z: -0.65 },
  { id: 'upstage_right', label: 'Upstage Right', shortLabel: 'USR', x: 2.65, y: STAGE_FLOOR_Y, z: -0.65 },
  { id: 'shadow_alcove', label: 'Shadow Alcove', shortLabel: 'ALCOVE', x: -3.10, y: STAGE_FLOOR_Y, z: -2.45 },
  { id: 'balcony', label: 'Upper Balcony', shortLabel: 'BALCONY', x: 0, y: BALCONY_FLOOR_Y, z: -2.70 },
];

export const ZONE_MAP: Record<ZoneId, ZoneDef> = Object.fromEntries(
  ZONES.map((z) => [z.id, z]),
) as Record<ZoneId, ZoneDef>;

export const PLAYBOOKS: PlaybookDef[] = [
  {
    id: 'heirs_ledger',
    actLabel: 'ACT I',
    title: "The Heir's Ledger",
    genre: 'Victorian Inheritance Drama',
    synopsis: 'A forged estate ledger sparks secret confessions, shadowed eavesdropping, and a dramatic reversal of power.',
    cost: 0,
    castNames: {
      lord: 'Lord Vance',
      lady: 'Lady Clara',
      confidant: 'Steward Finch',
    },
    beats: [
      {
        id: 'hl_beat_1',
        title: 'Beat 1: The Private Confession',
        concept: 'Aside & Spotlight Isolation',
        directorBrief:
          'Stage Lady Clara’s aside directly to the audience in warm light while Lord Vance remains absorbed at his writing desk in shadow.',
        lines: [
          {
            id: 'hl1_l1',
            speaker: 'LORD VANCE',
            direction: '[Turns upstage toward the Writing Desk at Upstage Right, unlit, poring over papers.]',
            text: '"Bring the seal, Clara. Before midnight, every acre of Ashwood is mine."',
          },
          {
            id: 'hl1_l2',
            speaker: 'LADY CLARA',
            direction: '[Aside, stepping to Downstage Center into a warm spotlight, facing the Audience.]',
            text: '"Let him count his ink and wax. The true ledger rests safely in my cloak—and tonight he signs his own ruin."',
          },
          {
            id: 'hl1_l3',
            speaker: 'LORD VANCE',
            text: '"Did you speak, sister? The draft from the corridor carries whispers."',
          },
        ],
        correctCitationId: 'hl1_l2',
        citationHint: 'Cite the bracketed [Aside] line that commands Clara to step Downstage Center in the spotlight facing the audience.',
        focalPair: ['lady', 'lord'],
        focalStyle: 'tension',
        actors: [
          {
            actorId: 'lady',
            zone: 'downstage_center',
            facing: 'audience',
            lit: true,
            hint: 'Lady Clara should stand at Downstage Center, facing the Audience, illuminated by a spotlight.',
          },
          {
            actorId: 'lord',
            zone: 'upstage_right',
            facing: 'upstage',
            lit: false,
            hint: 'Lord Vance should stay Upstage Right, turned Upstage toward the desk, outside the spotlight.',
          },
        ],
        props: [
          {
            propId: 'desk',
            zone: 'upstage_right',
            hint: 'Place the Writing Desk at Upstage Right where Lord Vance works.',
          },
        ],
        initialActors: [
          { actorId: 'lady', zone: 'upstage_left', facing: 'right' },
          { actorId: 'lord', zone: 'upstage_center', facing: 'audience' },
        ],
        initialProps: [
          { propId: 'desk', zone: 'downstage_right' },
        ],
        initialLights: [
          { lightId: 'key_light', zone: 'upstage_center' },
          { lightId: 'fill_light', zone: null },
        ],
        successNote:
          'Masterful aside! Isolating Lady Clara downstage center in a warm pool of light invites the audience into her secret while Vance’s upstage turn keeps him oblivious.',
      },
      {
        id: 'hl_beat_2',
        title: 'Beat 2: Behind the Lacquered Screen',
        concept: 'Dramatic Irony & Eavesdropping',
        directorBrief:
          'Create sharp dramatic irony: Vance boasts in full spotlight downstage while Steward Finch hides in shadow behind the folding screen.',
        lines: [
          {
            id: 'hl2_l1',
            speaker: 'LORD VANCE',
            direction: '[Strides to Downstage Center under the spotlight, addressing the Audience.]',
            text: '"No living soul in this manor knows of my debts—least of all that timid old steward!"',
          },
          {
            id: 'hl2_l2',
            speaker: 'STEWARD FINCH',
            direction: '[Hides in the Shadow Alcove behind the Folding Screen, kept completely in shadow, facing Right to listen.]',
            text: '"Every word, my lord—and the ink is still wet on your confession."',
          },
          {
            id: 'hl2_l3',
            speaker: 'LORD VANCE',
            text: '"Silence is the finest ally a nobleman can buy."',
          },
        ],
        correctCitationId: 'hl2_l2',
        citationHint: 'Cite Steward Finch’s eavesdropping direction in the Shadow Alcove behind the Folding Screen.',
        focalPair: ['lord', 'confidant'],
        focalStyle: 'irony',
        actors: [
          {
            actorId: 'lord',
            zone: 'downstage_center',
            facing: 'audience',
            lit: true,
            hint: 'Lord Vance must boast at Downstage Center, facing the Audience, inside a spotlight.',
          },
          {
            actorId: 'confidant',
            zone: 'shadow_alcove',
            facing: 'right',
            lit: false,
            hint: 'Steward Finch must be concealed in the Shadow Alcove, facing Right, and kept OUT of any spotlight.',
          },
        ],
        props: [
          {
            propId: 'screen',
            zone: 'shadow_alcove',
            hint: 'Place the Folding Screen at the Shadow Alcove to conceal Steward Finch.',
          },
        ],
        initialActors: [
          { actorId: 'lord', zone: 'downstage_right', facing: 'left' },
          { actorId: 'confidant', zone: 'upstage_center', facing: 'audience' },
        ],
        initialProps: [
          { propId: 'screen', zone: 'upstage_left' },
        ],
        initialLights: [
          { lightId: 'key_light', zone: 'shadow_alcove' },
          { lightId: 'fill_light', zone: null },
        ],
        successNote:
          'Brilliant dramatic irony! Because the audience sees Finch crouched behind the screen in darkness while Vance preens in full light, every boast lands with razor tension.',
      },
      {
        id: 'hl_beat_3',
        title: 'Beat 3: The Power Shift',
        concept: 'Spatial Hierarchy & Reversal',
        directorBrief:
          'Show the reversal of power through height: Lady Clara commands the spotlight from the Upper Balcony while Vance collapses into the armchair below.',
        lines: [
          {
            id: 'hl3_l1',
            speaker: 'LORD VANCE',
            text: '"You dare summon the magistrate into my own drawing room?"',
          },
          {
            id: 'hl3_l2',
            speaker: 'LADY CLARA',
            direction: '[Ascends to the Upper Balcony into a bright spotlight, facing the Audience as Vance sinks into the Velvet Armchair at Downstage Left, facing Upstage.]',
            text: '"Not your room, brother. The deeds are signed, the witness has spoken, and Ashwood answers to a new name."',
          },
          {
            id: 'hl3_l3',
            speaker: 'LORD VANCE',
            text: '"Impossible... the vault was locked!"',
          },
        ],
        correctCitationId: 'hl3_l2',
        citationHint: 'Cite Lady Clara’s balcony ascension and Vance’s collapse into the armchair.',
        focalPair: ['lady', 'lord'],
        focalStyle: 'power',
        actors: [
          {
            actorId: 'lady',
            zone: 'balcony',
            facing: 'audience',
            lit: true,
            hint: 'Place Lady Clara on the Upper Balcony, facing the Audience, illuminated by a spotlight.',
          },
          {
            actorId: 'lord',
            zone: 'downstage_left',
            facing: 'upstage',
            hint: 'Place Lord Vance at Downstage Left, turned Upstage toward Clara on the balcony.',
          },
        ],
        props: [
          {
            propId: 'armchair',
            zone: 'downstage_left',
            hint: 'Place the Velvet Armchair at Downstage Left for Lord Vance.',
          },
        ],
        initialActors: [
          { actorId: 'lady', zone: 'downstage_right', facing: 'left' },
          { actorId: 'lord', zone: 'upstage_center', facing: 'audience' },
        ],
        initialProps: [
          { propId: 'armchair', zone: 'upstage_right' },
        ],
        initialLights: [
          { lightId: 'key_light', zone: 'downstage_center' },
          { lightId: 'fill_light', zone: null },
        ],
        successNote:
          'Standing ovation! Elevating Clara onto the Upper Balcony under the key light instantly flips the visual power dynamic over the seated, upstage-turned Vance.',
      },
    ],
  },
  {
    id: 'masks_masquerade',
    actLabel: 'ACT II',
    title: 'Masks of the Masquerade',
    genre: 'Romantic Comedy of Errors',
    synopsis: 'A moonlit ballroom breeds mistaken identities, sly whispered asides, and a double-spotlight comic reveal.',
    cost: 120,
    castNames: {
      lord: 'Count Matteo',
      lady: 'Beatrice',
      confidant: 'Puckish Valet',
    },
    beats: [
      {
        id: 'mm_beat_1',
        title: 'Beat 1: The Marble Pillar Alibi',
        concept: 'Comic Eavesdropping',
        directorBrief:
          'Beatrice delivers a heartfelt speech downstage left in the light while the Valet lurks behind the Marble Pillar at Upstage Left in shadow.',
        lines: [
          {
            id: 'mm1_l1',
            speaker: 'BEATRICE',
            direction: '[Crosses to Downstage Left in a soft spotlight, facing Right toward the ballroom.]',
            text: '"If Count Matteo truly penned this sonnet, I shall unmask him before the waltz ends."',
          },
          {
            id: 'mm1_l2',
            speaker: 'VALET',
            direction: '[Ducks behind the Marble Pillar at Upstage Left, kept in shadow, facing Audience with a sly grin.]',
            text: '"And if he finds out I wrote it for him, I shall need a faster horse!"',
          },
          {
            id: 'mm1_l3',
            speaker: 'BEATRICE',
            text: '"Such tender phrasing—never did Matteo speak so sweetly at dinner."',
          },
        ],
        correctCitationId: 'mm1_l2',
        citationHint: 'Cite the Valet’s direction hiding behind the Marble Pillar at Upstage Left in shadow.',
        focalPair: ['lady', 'confidant'],
        focalStyle: 'irony',
        actors: [
          {
            actorId: 'lady',
            zone: 'downstage_left',
            facing: 'right',
            lit: true,
            hint: 'Beatrice belongs at Downstage Left, facing Right, under a spotlight.',
          },
          {
            actorId: 'confidant',
            zone: 'upstage_left',
            facing: 'audience',
            lit: false,
            hint: 'The Valet should hide at Upstage Left, facing the Audience, kept out of the spotlight.',
          },
        ],
        props: [
          {
            propId: 'pillar',
            zone: 'upstage_left',
            hint: 'Place the Marble Pillar at Upstage Left to shield the Valet.',
          },
        ],
        initialActors: [
          { actorId: 'lady', zone: 'upstage_center', facing: 'audience' },
          { actorId: 'confidant', zone: 'downstage_right', facing: 'left' },
        ],
        initialProps: [
          { propId: 'pillar', zone: 'upstage_right' },
        ],
        initialLights: [
          { lightId: 'key_light', zone: 'upstage_center' },
          { lightId: 'fill_light', zone: null },
        ],
        successNote:
          'Delightful comic staging! The pillar conceals the Valet from Beatrice while keeping his mischievous grin open to the audience.',
      },
      {
        id: 'mm_beat_2',
        title: 'Beat 2: Twin Spotlights Unveiled',
        concept: 'Parallel Blocking & Dual Focus',
        directorBrief:
          'Stage a balanced comedic standoff: Matteo at Downstage Left facing Right, Beatrice at Downstage Right facing Left—both illuminated by separate spotlights.',
        lines: [
          {
            id: 'mm2_l1',
            speaker: 'COUNT MATTEO',
            text: '"I swear by the moon, madam, I never touched a quill!"',
          },
          {
            id: 'mm2_l2',
            speaker: 'BEATRICE',
            direction: '[Both stand opposite—Matteo at Downstage Left facing Right, Beatrice at Downstage Right facing Left—each caught in their own bright spotlight.]',
            text: '"Then explain why this poem is signed with your crest and smells of your valet’s lavender!"',
          },
          {
            id: 'mm2_l3',
            speaker: 'COUNT MATTEO',
            text: '"Lavender? Wait—where is that rascal?"',
          },
        ],
        correctCitationId: 'mm2_l2',
        citationHint: 'Cite the line describing Matteo and Beatrice facing each other in twin downstage spotlights.',
        focalPair: ['lord', 'lady'],
        focalStyle: 'tension',
        actors: [
          {
            actorId: 'lord',
            zone: 'downstage_left',
            facing: 'right',
            lit: true,
            hint: 'Count Matteo should stand at Downstage Left, facing Right, under a spotlight.',
          },
          {
            actorId: 'lady',
            zone: 'downstage_right',
            facing: 'left',
            lit: true,
            hint: 'Beatrice should stand at Downstage Right, facing Left, under the second spotlight.',
          },
        ],
        props: [],
        initialActors: [
          { actorId: 'lord', zone: 'upstage_left', facing: 'audience' },
          { actorId: 'lady', zone: 'upstage_right', facing: 'audience' },
        ],
        initialProps: [],
        initialLights: [
          { lightId: 'key_light', zone: 'upstage_center' },
          { lightId: 'fill_light', zone: null },
        ],
        successNote:
          'Sharp comic symmetry! Twin spotlights frame Matteo and Beatrice as equal sparring partners across the apron.',
      },
      {
        id: 'mm_beat_3',
        title: 'Beat 3: The Balcony Curtain Call',
        concept: 'Comic Resolution & Elevation',
        directorBrief:
          'The Valet flees to the Upper Balcony in the spotlight to address the Audience while Matteo sits stunned in the Velvet Armchair at Upstage Center.',
        lines: [
          {
            id: 'mm3_l1',
            speaker: 'VALET',
            direction: '[Leaps onto the Upper Balcony under the spotlight, bowing to the Audience while Matteo slumps in the Velvet Armchair at Upstage Center, facing Audience.]',
            text: '"Love needs a poet, my lord—and a poet needs a high balcony when his wages are due!"',
          },
          {
            id: 'mm3_l2',
            speaker: 'COUNT MATTEO',
            text: '"Come down here at once, you scoundrel—and bring another sonnet!"',
          },
        ],
        correctCitationId: 'mm3_l1',
        citationHint: 'Cite the Valet’s balcony triumph while Matteo slumps into the Velvet Armchair.',
        focalPair: ['confidant', 'lord'],
        focalStyle: 'power',
        actors: [
          {
            actorId: 'confidant',
            zone: 'balcony',
            facing: 'audience',
            lit: true,
            hint: 'Place the Valet on the Upper Balcony, facing the Audience, in a spotlight.',
          },
          {
            actorId: 'lord',
            zone: 'upstage_center',
            facing: 'audience',
            hint: 'Place Count Matteo at Upstage Center facing the Audience.',
          },
        ],
        props: [
          {
            propId: 'armchair',
            zone: 'upstage_center',
            hint: 'Place the Velvet Armchair at Upstage Center for Count Matteo.',
          },
        ],
        initialActors: [
          { actorId: 'confidant', zone: 'downstage_left', facing: 'right' },
          { actorId: 'lord', zone: 'downstage_right', facing: 'left' },
        ],
        initialProps: [
          { propId: 'armchair', zone: 'downstage_left' },
        ],
        initialLights: [
          { lightId: 'key_light', zone: 'downstage_center' },
          { lightId: 'fill_light', zone: null },
        ],
        successNote:
          'Bravo! The servant claiming the highest level on stage completes the classic comedic inversion.',
      },
    ],
  },
  {
    id: 'midnight_watch',
    actLabel: 'ACT III',
    title: 'The Midnight Watch',
    genre: 'Gothic Mystery Adaptation',
    synopsis: 'A storm-swept clocktower study where chiaroscuro lighting exposes a concealed witness and a chilling confession.',
    cost: 180,
    castNames: {
      lord: 'Inspector Hale',
      lady: 'Duchess Vane',
      confidant: 'Clockmaker Reed',
    },
    beats: [
      {
        id: 'mw_beat_1',
        title: 'Beat 1: The Intercepted Cipher',
        concept: 'Subtext & Focused Lighting',
        directorBrief:
          'Duchess Vane inspects the Writing Desk at Upstage Center in a single spotlight while Inspector Hale watches unseen from the Shadow Alcove.',
        lines: [
          {
            id: 'mw1_l1',
            speaker: 'DUCHESS VANE',
            direction: '[Bends over the Writing Desk at Upstage Center in a narrow spotlight, facing Upstage.]',
            text: '"One strike of the bell, and this cipher turns to ash."',
          },
          {
            id: 'mw1_l2',
            speaker: 'INSPECTOR HALE',
            direction: '[Steps quietly into the Shadow Alcove in total darkness, facing Right toward the desk.]',
            text: '"Do not reach for the matchbox yet, Your Grace."',
          },
          {
            id: 'mw1_l3',
            speaker: 'DUCHESS VANE',
            text: '"Who is there? The corridor was barred!"',
          },
        ],
        correctCitationId: 'mw1_l2',
        citationHint: 'Cite Inspector Hale’s shadowed entrance in the Shadow Alcove facing Right.',
        focalPair: ['lord', 'lady'],
        focalStyle: 'irony',
        actors: [
          {
            actorId: 'lady',
            zone: 'upstage_center',
            facing: 'upstage',
            lit: true,
            hint: 'Duchess Vane belongs at Upstage Center, facing Upstage over the desk, in a spotlight.',
          },
          {
            actorId: 'lord',
            zone: 'shadow_alcove',
            facing: 'right',
            lit: false,
            hint: 'Inspector Hale must stand in the Shadow Alcove, facing Right, kept completely unlit.',
          },
        ],
        props: [
          {
            propId: 'desk',
            zone: 'upstage_center',
            hint: 'Place the Writing Desk at Upstage Center.',
          },
        ],
        initialActors: [
          { actorId: 'lady', zone: 'downstage_right', facing: 'left' },
          { actorId: 'lord', zone: 'downstage_left', facing: 'right' },
        ],
        initialProps: [
          { propId: 'desk', zone: 'upstage_right' },
        ],
        initialLights: [
          { lightId: 'key_light', zone: 'downstage_center' },
          { lightId: 'fill_light', zone: null },
        ],
        successNote:
          'Chilling chiaroscuro! Keeping the Inspector in pure shadow while the Duchess’s desk glows builds instant noir suspense.',
      },
      {
        id: 'mw_beat_2',
        title: 'Beat 2: The Witness Behind the Screen',
        concept: 'Dramatic Tension & Concealment',
        directorBrief:
          'Clockmaker Reed listens behind the Folding Screen at Upstage Right (unlit), while Inspector Hale steps to Downstage Center in the spotlight to spring his trap.',
        lines: [
          {
            id: 'mw2_l1',
            speaker: 'CLOCKMAKER REED',
            direction: '[Concealed behind the Folding Screen at Upstage Right, out of the light, facing Left.]',
            text: '"Wait for my chime, Inspector—she will name the accomplice."',
          },
          {
            id: 'mw2_l2',
            speaker: 'INSPECTOR HALE',
            direction: '[Advances to Downstage Center into the spotlight, facing Audience.]',
            text: '"A clock only stops at midnight when someone jams the brass gear from within."',
          },
        ],
        correctCitationId: 'mw2_l1',
        citationHint: 'Cite Clockmaker Reed’s concealed position behind the Folding Screen at Upstage Right.',
        focalPair: ['lord', 'confidant'],
        focalStyle: 'tension',
        actors: [
          {
            actorId: 'lord',
            zone: 'downstage_center',
            facing: 'audience',
            lit: true,
            hint: 'Inspector Hale should stand at Downstage Center, facing Audience, in the spotlight.',
          },
          {
            actorId: 'confidant',
            zone: 'upstage_right',
            facing: 'left',
            lit: false,
            hint: 'Clockmaker Reed must wait at Upstage Right, facing Left, unlit behind the screen.',
          },
        ],
        props: [
          {
            propId: 'screen',
            zone: 'upstage_right',
            hint: 'Place the Folding Screen at Upstage Right to hide Clockmaker Reed.',
          },
        ],
        initialActors: [
          { actorId: 'lord', zone: 'upstage_left', facing: 'right' },
          { actorId: 'confidant', zone: 'downstage_right', facing: 'left' },
        ],
        initialProps: [
          { propId: 'screen', zone: 'downstage_left' },
        ],
        initialLights: [
          { lightId: 'key_light', zone: 'upstage_right' },
          { lightId: 'fill_light', zone: null },
        ],
        successNote:
          'Razor-sharp suspense! The concealed witness upstage right primes the audience for the final revelation.',
      },
      {
        id: 'mw_beat_3',
        title: 'Beat 3: Judgment from the Belfry',
        concept: 'Climactic Tableau & Dual Light',
        directorBrief:
          'Inspector Hale claims the Upper Balcony in one spotlight facing Audience, while Duchess Vane stands trapped at Downstage Center in the second spotlight facing Upstage.',
        lines: [
          {
            id: 'mw3_l1',
            speaker: 'INSPECTOR HALE',
            direction: '[Commands the Upper Balcony in a sharp spotlight, facing Audience, while Duchess Vane turns Upstage at Downstage Center in a second spotlight.]',
            text: '"The midnight watch has ended, Your Grace. Every gear—and every alibi—is accounted for."',
          },
          {
            id: 'mw3_l2',
            speaker: 'DUCHESS VANE',
            text: '"Then ring the bell, Inspector. Let the curtain fall."',
          },
        ],
        correctCitationId: 'mw3_l1',
        citationHint: 'Cite the climactic direction placing Inspector Hale on the Upper Balcony and Duchess Vane trapped Downstage Center.',
        focalPair: ['lord', 'lady'],
        focalStyle: 'power',
        actors: [
          {
            actorId: 'lord',
            zone: 'balcony',
            facing: 'audience',
            lit: true,
            hint: 'Inspector Hale belongs on the Upper Balcony, facing Audience, in a spotlight.',
          },
          {
            actorId: 'lady',
            zone: 'downstage_center',
            facing: 'upstage',
            lit: true,
            hint: 'Duchess Vane belongs at Downstage Center, facing Upstage toward Hale, in the second spotlight.',
          },
        ],
        props: [],
        initialActors: [
          { actorId: 'lord', zone: 'downstage_left', facing: 'right' },
          { actorId: 'lady', zone: 'upstage_right', facing: 'audience' },
        ],
        initialProps: [],
        initialLights: [
          { lightId: 'key_light', zone: 'downstage_left' },
          { lightId: 'fill_light', zone: null },
        ],
        successNote:
          'An unforgettable finale! The vertical axis of two spotlights locks hunter and quarry into a classic theatrical tableau.',
      },
    ],
  },
];
