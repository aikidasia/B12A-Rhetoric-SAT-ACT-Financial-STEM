import type { DeviceMeta, ExhibitData } from '../types';

export const LITERARY_DEVICES: DeviceMeta[] = [
  {
    id: 'paradox',
    label: 'Paradox',
    shortHint: 'Self-contradicting truth',
  },
  {
    id: 'oxymoron',
    label: 'Oxymoron',
    shortHint: 'Paired opposite words',
  },
  {
    id: 'synecdoche',
    label: 'Synecdoche',
    shortHint: 'Part stands for whole',
  },
  {
    id: 'metonymy',
    label: 'Metonymy',
    shortHint: 'Associated symbol',
  },
  {
    id: 'conceit',
    label: 'Conceit',
    shortHint: 'Extended witty metaphor',
  },
];

export const EXHIBITS: ExhibitData[] = [
  {
    id: 'child-father',
    roman: 'EXHIBIT I',
    title: 'Origin of the Self',
    line: '“The child is father of the man”',
    source: '— Lyrical Reflection on Memory & Growth',
    device: 'paradox',
    deviceExplanation:
      'A full clause that defies literal biology yet expresses how early wonder shapes mature identity.',
    moodColors: ['#2c4a6b', '#704966', '#c99b44'],
    literalOptions: [
      'Youth and age share identical physical strength.',
      'A young child literally sires and raises his own father.',
      'Fathers always obey their youngest children.',
    ],
    correctLiteralIndex: 1,
    figurativeOptions: [
      'Only biological lineage determines human wisdom.',
      'Time runs backward whenever someone recalls the past.',
      'Childhood curiosity and values quietly shape the adult we become.',
    ],
    correctFigurativeIndex: 2,
    mirrorFeedback:
      'Biological impossibility yields to psychological lineage: who we are early on authors who we become.',
    themes: [
      {
        id: 'continuity',
        title: 'Continuity of Identity',
        description: 'Early sensibilities quietly author our mature moral and emotional selves.',
        isCorrect: true,
        feedback: 'Exact resonance: the paradox binds childhood wonder directly to adult character.',
      },
      {
        id: 'decay',
        title: 'Inevitability of Decay',
        description: 'Passage of time erases every trace of youthful imagination.',
        isCorrect: false,
        feedback: 'Close, but the line celebrates endurance rather than erasure of youth.',
      },
      {
        id: 'rebellion',
        title: 'Severing Heritage',
        description: 'Each generation must break completely from its earlier self.',
        isCorrect: false,
        feedback: 'Reconsider: the verse emphasizes kinship across time, not rupture.',
      },
    ],
    curatorNote:
      'By reversing parent and child, this paradox proves that maturity is not the opposite of youth—it is youth’s enduring heir.',
  },
  {
    id: 'cruel-kindness',
    roman: 'EXHIBIT II',
    title: 'The Edge of Mercy',
    line: '“I must be cruel, only to be kind”',
    source: '— Tragic Monologue (“Cruel Kindness”)',
    device: 'oxymoron',
    deviceExplanation:
      'Two opposing concepts (“cruel” and “kind”) collide directly to capture a painful moral necessity.',
    moodColors: ['#693b5c', '#365266', '#d19c4d'],
    literalOptions: [
      'Deliberate harm and tender mercy cannot occupy the same act.',
      'Kindness means speaking softly even during a crisis.',
      'Cruelty is simply forgetting a polite greeting.',
    ],
    correctLiteralIndex: 0,
    figurativeOptions: [
      'Harshness is always justified whenever one loses patience.',
      'Painful honesty can shield someone from a far deeper ruin.',
      'Compassion should be hidden behind complete silence.',
    ],
    correctFigurativeIndex: 1,
    mirrorFeedback:
      'Surface opposition snaps into moral clarity: temporary sting prevents lasting harm.',
    themes: [
      {
        id: 'severity',
        title: 'Mercy Through Severity',
        description: 'Genuine care sometimes requires a hard intervention to avert greater tragedy.',
        isCorrect: true,
        feedback: 'Resonance locked: the fused opposites reveal compassionate urgency beneath harshness.',
      },
      {
        id: 'indifference',
        title: 'Cold Detachment',
        description: 'Emotional distance is the safest shelter from human error.',
        isCorrect: false,
        feedback: 'Look closer: the speaker acts out of fierce concern, not detachment.',
      },
      {
        id: 'vengeance',
        title: 'Cycle of Retaliation',
        description: 'Every injury must be answered with an equal wound.',
        isCorrect: false,
        feedback: 'The motive here is rescue (“to be kind”), not revenge.',
      },
    ],
    curatorNote:
      'Compressing “cruel” and “kind” into one breath exposes the sharp dilemma of loving someone enough to confront them.',
  },
  {
    id: 'all-hands',
    roman: 'EXHIBIT III',
    title: 'Squall on the Horizon',
    line: '“All hands on deck before the squall breaks!”',
    source: '— Maritime Ballad & Sea Idiom',
    device: 'synecdoche',
    deviceExplanation:
      'A physical part of the body (“hands”) stands directly for each whole sailor—classic part-for-whole synecdoche.',
    moodColors: ['#215861', '#2c3d59', '#c79a46'],
    literalOptions: [
      'Sailors must wave their gloves toward the horizon.',
      'The ship’s rudder steers itself without a crew.',
      'Disembodied human hands are summoned onto wooden planks.',
    ],
    correctLiteralIndex: 2,
    figurativeOptions: [
      'Every crew member’s whole person and urgent labor is needed.',
      'Only the ship’s carpenters must report during rough weather.',
      'Ocean waves resemble reaching palms against the hull.',
    ],
    correctFigurativeIndex: 0,
    mirrorFeedback:
      'Part stands for whole: reducing crewmates to “hands” foregrounds immediate physical action.',
    themes: [
      {
        id: 'solitude',
        title: 'Solitary Endurance',
        description: 'A captain must weather every tempest completely alone.',
        isCorrect: false,
        feedback: 'Notice the word “All”—the figure gathers the entire crew together.',
      },
      {
        id: 'collective',
        title: 'Collective Labor & Urgency',
        description: 'In shared peril, individual roles merge into unified, decisive action.',
        isCorrect: true,
        feedback: 'Exact match: synecdoche strips away rank to spotlight united human effort.',
      },
      {
        id: 'vanity',
        title: 'Illusion of Control',
        description: 'Human vessels can never resist the whims of the sea.',
        isCorrect: false,
        feedback: 'The call is galvanizing and resolute rather than fatalistic.',
      },
    ],
    curatorNote:
      'Synecdoche works by physical inclusion: a hand is literally part of a sailor, focusing the reader on the labor that saves the ship.',
  },
  {
    id: 'the-crown',
    roman: 'EXHIBIT IV',
    title: 'Decree at Noon',
    line: '“The crown decided before the bells struck noon.”',
    source: '— Courtly Chronicle & Civic Elegy',
    device: 'metonymy',
    deviceExplanation:
      'An associated royal emblem (“the crown”) substitutes for sovereign authority—association rather than a body part.',
    moodColors: ['#363b6e', '#6b425c', '#d4a33b'],
    literalOptions: [
      'An inanimate jeweled headpiece debated and issued a ruling.',
      'A court goldsmith finished engraving a circlet at midday.',
      'Every citizen wore a golden diadem into the chamber.',
    ],
    correctLiteralIndex: 0,
    figurativeOptions: [
      'The kingdom’s treasury ran out of gold before lunch.',
      'Sovereign royal authority—embodied by its emblem—enacted the decree.',
      'The monarch’s private doubts outweighed written law.',
    ],
    correctFigurativeIndex: 1,
    mirrorFeedback:
      'Object stands for institution: the crown is not a part of the monarch’s body, but a symbol bound to state power.',
    themes: [
      {
        id: 'intimacy',
        title: 'Personal Confession',
        description: 'Power softens when leaders speak in private vulnerability.',
        isCorrect: false,
        feedback: 'Quite the opposite—calling the ruler “the crown” removes personal intimacy.',
      },
      {
        id: 'institutional',
        title: 'Power & Institutional Distance',
        description: 'Replacing a person with an emblem reveals how authority overshadows the individual.',
        isCorrect: true,
        feedback: 'Pure resonance: metonymy turns a human ruler into an impersonal office.',
      },
      {
        id: 'commerce',
        title: 'Material Prosperity',
        description: 'Precious metals determine the cultural value of an empire.',
        isCorrect: false,
        feedback: 'Here gold is a sign of governance, not economic wealth.',
      },
    ],
    curatorNote:
      'Unlike synecdoche (part-for-whole), metonymy swaps a thing for a closely linked symbol—making authority feel monolithic and distant.',
  },
  {
    id: 'twin-compass',
    roman: 'EXHIBIT V',
    title: 'Geometry of Devotion',
    line: '“If they be two, they are two so / As stiff twin compasses are two”',
    source: '— Metaphysical Lyric on Parting',
    device: 'conceit',
    deviceExplanation:
      'A metaphysical conceit yokes romantic fidelity to a brass drafting compass through an extended, ingenious logic.',
    moodColors: ['#254e5c', '#4e3c6b', '#cfa144'],
    literalOptions: [
      'A navigator misplaced his brass tools on a sea voyage.',
      'Two parted lovers are literally a mechanical drafting compass.',
      'Geometry proofs are more musical than love sonnets.',
    ],
    correctLiteralIndex: 1,
    figurativeOptions: [
      'Separation permanently fractures any bond into rival halves.',
      'Lovers must never travel beyond sight of home.',
      'Even across distance, one steadfast center anchors the other’s orbit home.',
    ],
    correctFigurativeIndex: 2,
    mirrorFeedback:
      'Mechanical precision illuminates spiritual fidelity: the roaming leg leans toward its fixed center and completes the circle.',
    themes: [
      {
        id: 'unity',
        title: 'Enduring Unity Across Distance',
        description: 'True devotion flexes gracefully with absence and curves reliably back to its center.',
        isCorrect: true,
        feedback: 'Resonant alignment: the drafting compass turns parting into a perfect circle.',
      },
      {
        id: 'estrangement',
        title: 'Inevitable Estrangement',
        description: 'Physical distance gradually cools every emotional attachment.',
        isCorrect: false,
        feedback: 'The compass image argues the exact opposite: distance proves their linkage.',
      },
      {
        id: 'obsession',
        title: 'Mechanical Conformity',
        description: 'Modern instruments strip away human spontaneity.',
        isCorrect: false,
        feedback: 'In metaphysical verse, the instrument elevates love rather than flattening it.',
      },
    ],
    curatorNote:
      'Metaphysical conceits surprise the intellect first so the heart follows—transforming cold brass legs into a living map of faithfulness.',
  },
  {
    id: 'less-is-more',
    roman: 'EXHIBIT VI',
    title: 'Architecture of Silence',
    line: '“Less is more, when silence holds the room”',
    source: '— Minimalist Poetics & Aesthetic Maxim',
    device: 'paradox',
    deviceExplanation:
      'A crisp aphoristic paradox overturning arithmetic logic to reveal how deliberate omission deepens artistic resonance.',
    moodColors: ['#365952', '#5e415c', '#cca049'],
    literalOptions: [
      'Removing lines makes a printed folio physically heavier.',
      'A smaller quantity is arithmetically greater than a larger one.',
      'Empty rooms always echo louder than crowded halls.',
    ],
    correctLiteralIndex: 1,
    figurativeOptions: [
      'Restraint and negative space amplify meaning far more than excess.',
      'Brief poems require less craft than long epics.',
      'Writers should omit imagery to avoid ambiguity.',
    ],
    correctFigurativeIndex: 0,
    mirrorFeedback:
      'Numerical contradiction dissolves into craft: what is left unsaid invites the reader’s imagination into the frame.',
    themes: [
      {
        id: 'scarcity',
        title: 'Fear of Scarcity',
        description: 'Limited resources force artists to settle for incomplete work.',
        isCorrect: false,
        feedback: 'Here brevity is chosen mastery, not accidental lack.',
      },
      {
        id: 'noise',
        title: 'Spectacle & Abundance',
        description: 'Ornamentation and grandeur leave the strongest impression.',
        isCorrect: false,
        feedback: 'The maxim explicitly counters excess in favor of quiet precision.',
      },
      {
        id: 'restraint',
        title: 'Power of Restraint',
        description: 'Intentional silence and economy concentrate emotional weight and clarity.',
        isCorrect: true,
        feedback: 'Final resonance achieved: restraint turns quiet paper into living meaning.',
      },
    ],
    curatorNote:
      'Like negative space in a gallery print, poetic restraint lets a single well-placed line reverberate long after the ink dries.',
  },
];
