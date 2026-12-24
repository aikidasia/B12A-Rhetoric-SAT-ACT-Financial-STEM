import { BeatData } from './types';

export const COURT_BEATS: BeatData[] = [
  {
    id: 'beat-1',
    romanNumeral: 'I',
    title: 'Exhibit A: The Stilled Watch',
    timestamp: '10:15 AM · Assize Hall IV',
    docketSubtitle: 'Crown v. Clara Mercer — Introduction of Physical Evidence',
    factPins: [
      {
        id: 'fact-1142',
        label: 'Watch stopped at 11:42 PM',
        officialPhrase: 'hands arrested at 11:42 PM',
        marginPhrase: 'stilled at 11:42 PM',
      },
      {
        id: 'fact-inward',
        label: 'Glass shattered inward',
        officialPhrase: 'crystal shattered inward',
        marginPhrase: 'glass fractured inward',
      },
    ],
    officialParagraphs: [
      'The Crown submits Exhibit A: the Defendant’s brass pocket watch, recovered beside the guild vault threshold. Its {{fact-1142}}, coinciding precisely with the forced latch.',
      'Inspection confirms the {{fact-inward}} under blunt impact—proof of a violent struggle as Mercer pried open her master’s iron door.',
    ],
    marginLeadIn:
      'From the back clerk’s bench I watch the bailiff lay the watch on green baize. Its {{fact-1142}}, and the {{fact-inward}} in a tight spiderweb.',
    slots: [
      {
        id: 'b1-perceptual',
        category: 'perceptual',
        promptLabel: 'Perceptual Detail',
        prefixText: 'Yet leaning forward past the juror rail, I notice ',
        suffixText: '.',
        options: [
          {
            id: 'b1-p-symp',
            text: 'a fresh bruise ringing Clara’s left wrist, shaped like the heavy brass latch that slams shut on its own',
            shortTag: 'Observant Empathy',
            sympathyDelta: 18,
            craftNote: 'Noticing the wrist bruise reframes the inward-shattered crystal as an injury, not an attack.',
          },
          {
            id: 'b1-p-neut',
            text: 'the bailiff’s gloved thumb leaving a faint chalk smudge beside the Roman numerals',
            shortTag: 'Detached Record',
            sympathyDelta: 2,
            craftNote: 'A cool procedural detail keeps the reader suspended between doubt and judgment.',
          },
          {
            id: 'b1-p-cond',
            text: 'a smear of dark vault-door grease still lodged beneath the watch’s winding crown',
            shortTag: 'Prosecutorial Eye',
            sympathyDelta: -16,
            craftNote: 'Highlighting the vault grease reinforces the Crown’s timeline of forced entry.',
          },
          {
            id: 'b1-p-contra',
            text: 'the watch hands clearly resting at 10:15 PM, long before the guild hall even locked its doors',
            shortTag: 'Alters Time',
            sympathyDelta: 0,
            contradictsFactId: 'fact-1142',
            contradictionReason:
              'Contradicts Pinned Fact "Watch stopped at 11:42 PM." An alternate perspective changes interpretation, never the objective record.',
            craftNote: 'Fact violation.',
          },
        ],
      },
      {
        id: 'b1-diction',
        category: 'diction',
        promptLabel: 'Diction Choice',
        prefixText: 'Under the sputtering gaslight, the broken timepiece rests on the table like ',
        suffixText: '.',
        options: [
          {
            id: 'b1-d-symp',
            text: 'a wounded heirloom—an apprentice’s sole keepsake caught in a trap',
            shortTag: 'Tender Framing',
            sympathyDelta: 15,
            craftNote: 'Words like "wounded heirloom" and "keepsake" invite emotional warmth.',
          },
          {
            id: 'b1-d-neut',
            text: 'a silent brass instrument waiting for someone to read its gearwork plainly',
            shortTag: 'Measured Tone',
            sympathyDelta: 0,
            craftNote: 'Technical diction signals impartiality without nudging the gallery.',
          },
          {
            id: 'b1-d-cond',
            text: 'a damning iron witness—a silent accomplice caught red-handed at the scene',
            shortTag: 'Harsh Diction',
            sympathyDelta: -15,
            craftNote: 'Charged legal metaphors ("damning", "accomplice") harden the gallery against her.',
          },
        ],
      },
      {
        id: 'b1-reaction',
        category: 'reaction',
        promptLabel: 'Internal Reaction',
        prefixText: 'My nib hovers above the ledger; ',
        suffixText: '',
        options: [
          {
            id: 'b1-r-symp',
            text: 'I wonder how many in the gallery have ever felt an oak door bolt shut on their own hand in the dark.',
            shortTag: 'Quiet Doubt',
            sympathyDelta: 12,
            craftNote: 'Inviting the reader to imagine Clara’s physical experience deepens sympathy.',
          },
          {
            id: 'b1-r-cond',
            text: 'even from the back row, the clockwork precision of the Prosecutor’s timeline is difficult to dismiss.',
            shortTag: 'Grudging Assent',
            sympathyDelta: -12,
            craftNote: 'Acknowledging the Prosecutor’s logic lends institutional weight to guilt.',
          },
        ],
      },
    ],
    marginOutro: 'Juror Three leans closer to examine the cracked face.',
  },
  {
    id: 'beat-2',
    romanNumeral: 'II',
    title: 'The Corridor at 11:44 PM',
    timestamp: '10:40 AM · Night Watchman’s Testimony',
    docketSubtitle: 'Testimony of Watchman Silas Greaves',
    factPins: [
      {
        id: 'fact-1144',
        label: 'Exited corridor at 11:44 PM',
        officialPhrase: 'departed the vault corridor at 11:44 PM',
        marginPhrase: 'stepped out of the corridor at 11:44 PM',
      },
      {
        id: 'fact-no-ledger',
        label: 'No ledger found on her person',
        officialPhrase: 'no ledger was recovered upon her person',
        marginPhrase: 'no ledger was found in her coat or satchel',
      },
    ],
    officialParagraphs: [
      'Watchman Greaves swears under oath that the Defendant {{fact-1144}}, breathless and unannounced, two minutes after the watch ceased ticking.',
      'Although {{fact-no-ledger}} when detained at the courtyard gate, the Crown submits she passed the stolen accounts through the alley grate.',
    ],
    marginLeadIn:
      'Greaves grips the witness rail. He repeats that Clara {{fact-1144}}, and admits {{fact-no-ledger}} when he stopped her.',
    slots: [
      {
        id: 'b2-perceptual',
        category: 'perceptual',
        promptLabel: 'Perceptual Detail',
        prefixText: 'As Greaves speaks, I catch ',
        suffixText: '.',
        options: [
          {
            id: 'b2-p-symp',
            text: 'his eyes flicking twice toward the guild master’s empty chair, as if reciting a rehearsed script',
            shortTag: 'Keen Suspicion',
            sympathyDelta: 18,
            craftNote: 'Spotting the witness’s nervous glances undercuts his certainty without changing his words.',
          },
          {
            id: 'b2-p-neut',
            text: 'the rain tapping steadily against the high transom window above the witness box',
            shortTag: 'Atmospheric Pause',
            sympathyDelta: 0,
            craftNote: 'Environmental detail grounds the scene without taking sides.',
          },
          {
            id: 'b2-p-cond',
            text: 'the iron keyring trembling on his belt—the genuine fatigue of a man startled by an intruder',
            shortTag: 'Crediting Witness',
            sympathyDelta: -16,
            craftNote: 'Humanizing the watchman strengthens the prosecution’s account.',
          },
          {
            id: 'b2-p-contra',
            text: 'the corridor logbook proving Clara never left the workshop until well past 1:00 AM',
            shortTag: 'Alters Exit',
            sympathyDelta: 0,
            contradictsFactId: 'fact-1144',
            contradictionReason:
              'Contradicts Pinned Fact "Exited corridor at 11:44 PM." Keep the established timeline intact and reframe its meaning instead.',
            craftNote: 'Fact violation.',
          },
        ],
      },
      {
        id: 'b2-diction',
        category: 'diction',
        promptLabel: 'Diction Choice',
        prefixText: 'Two minutes between 11:42 and 11:44—the Prosecutor calls it flight; in my margin it reads as ',
        suffixText: '.',
        options: [
          {
            id: 'b2-d-symp',
            text: 'a frantic scramble to summon help after discovering the vault already ransacked',
            shortTag: 'Protective Lens',
            sympathyDelta: 15,
            craftNote: 'Reframing "flight" as "summoning help" flips the same 120 seconds completely.',
          },
          {
            id: 'b2-d-neut',
            text: 'an unaccounted interval of two minutes in an unlit hallway',
            shortTag: 'Strict Neutrality',
            sympathyDelta: 0,
            craftNote: 'Clinical phrasing leaves the motive open.',
          },
          {
            id: 'b2-d-cond',
            text: 'a calculated dash to stash the contraband before the gate bell sounded',
            shortTag: 'Incriminating Lens',
            sympathyDelta: -15,
            craftNote: 'Action verbs like "stash" and "calculated dash" imply premeditation.',
          },
        ],
      },
      {
        id: 'b2-reaction',
        category: 'reaction',
        promptLabel: 'Internal Reaction',
        prefixText: 'I underline the empty-handed search twice: ',
        suffixText: '',
        options: [
          {
            id: 'b2-r-symp',
            text: 'a thief who drops her own watch yet vanishes a leather ledger into thin air strains belief.',
            shortTag: 'Skeptical Margin',
            sympathyDelta: 12,
            craftNote: 'Questioning the missing evidence shifts reader focus onto the Crown’s gap.',
          },
          {
            id: 'b2-r-cond',
            text: 'an apprentice who knows every air-shaft in the guildhall would never carry stolen pages past the gate.',
            shortTag: 'Suspicious Margin',
            sympathyDelta: -12,
            craftNote: 'Turning her familiarity with the building into suspicion deepens condemnation.',
          },
        ],
      },
    ],
    marginOutro: 'A low murmur ripples across the public gallery behind me.',
  },
  {
    id: 'beat-3',
    romanNumeral: 'III',
    title: 'Clara Mercer at the Bar',
    timestamp: '11:20 AM · Cross-Examination',
    docketSubtitle: 'Demeanor of the Accused Under Questioning',
    factPins: [
      {
        id: 'fact-trembled',
        label: 'Defendant’s hands trembled',
        officialPhrase: 'the Defendant’s hands visibly trembled',
        marginPhrase: 'Clara’s fingers trembled against the wood',
      },
      {
        id: 'fact-voice',
        label: 'Voice broke on second question',
        officialPhrase: 'her voice fractured upon the second inquiry',
        marginPhrase: 'her voice broke on the second question',
      },
    ],
    officialParagraphs: [
      'When pressed on how her watch reached the vault floor, {{fact-trembled}} against the dock rail, and {{fact-voice}}.',
      'Such faltering composure before plain evidence speaks to the conscience of the guilty.',
    ],
    marginLeadIn:
      'Prosecutor Halstead steps close to the dock. {{fact-trembled}}, and {{fact-voice}}.',
    slots: [
      {
        id: 'b3-perceptual',
        category: 'perceptual',
        promptLabel: 'Perceptual Detail',
        prefixText: 'Only from my low desk angle can one see ',
        suffixText: '.',
        options: [
          {
            id: 'b3-p-symp',
            text: 'how thinly clad she is in the drafty hall, her knuckles white from cold and exhaustion after three nights in remand',
            shortTag: 'Humanizing Detail',
            sympathyDelta: 18,
            craftNote: 'Linking the tremor to cold and sleeplessness transforms guilt into vulnerability.',
          },
          {
            id: 'b3-p-neut',
            text: 'the brass rail polished smooth by decades of earlier defendants gripping the exact same spot',
            shortTag: 'Historical Gaze',
            sympathyDelta: 2,
            craftNote: 'Widening the frame turns the moment into a quiet reflection on courtroom ritual.',
          },
          {
            id: 'b3-p-cond',
            text: 'her eyes darting away from the broken watch the instant Halstead lifts it toward the lamp',
            shortTag: 'Guilty Cue',
            sympathyDelta: -16,
            craftNote: 'Focusing on averted eyes cues the reader to suspect concealment.',
          },
          {
            id: 'b3-p-contra',
            text: 'her hands resting completely steady and composed as she answers without a single falter',
            shortTag: 'Denies Tremor',
            sympathyDelta: 0,
            contradictsFactId: 'fact-trembled',
            contradictionReason:
              'Contradicts Pinned Fact "Defendant’s hands trembled." You must keep her physical tremor intact and re-examine why she trembled.',
            craftNote: 'Fact violation.',
          },
        ],
      },
      {
        id: 'b3-diction',
        category: 'diction',
        promptLabel: 'Diction Choice',
        prefixText: 'When her answer catches in her throat, it sounds less like evasion than ',
        suffixText: '.',
        options: [
          {
            id: 'b3-d-symp',
            text: 'the quiet terror of an innocent worker realizing no one in authority intends to listen',
            shortTag: 'Compassionate Voice',
            sympathyDelta: 15,
            craftNote: 'Naming powerlessness evokes moral sympathy from the reader.',
          },
          {
            id: 'b3-d-neut',
            text: 'the strained cadence of anyone speaking for the first time in a vaulted hall',
            shortTag: 'Plain Observation',
            sympathyDelta: 0,
            craftNote: 'Everyday language de-escalates the Prosecutor’s drama.',
          },
          {
            id: 'b3-d-cond',
            text: 'a rehearsed alibi cracking under the first sharp tap of cross-examination',
            shortTag: 'Prosecutorial Tone',
            sympathyDelta: -15,
            craftNote: 'Metaphors of cracking and rehearsal cast doubt on her honesty.',
          },
        ],
      },
      {
        id: 'b3-reaction',
        category: 'reaction',
        promptLabel: 'Internal Reaction',
        prefixText: 'In the margin beside the official shorthand, I write: ',
        suffixText: '',
        options: [
          {
            id: 'b3-r-symp',
            text: '"Fear and guilt wear the exact same pulse—only a lazy clerk mistakes one for the other."',
            shortTag: 'Moral Clarity',
            sympathyDelta: 12,
            craftNote: 'Directly challenging the Prosecutor’s inference crystallizes reader doubt.',
          },
          {
            id: 'b3-r-cond',
            text: '"Yet if she truly went to warn the watchman, why did she never cry out in the corridor?"',
            shortTag: 'Lingering Doubt',
            sympathyDelta: -12,
            craftNote: 'Voicing an unanswered question pulls the reader back toward condemnation.',
          },
        ],
      },
    ],
    marginOutro: 'Halstead folds his spectacles and returns to counsel’s table.',
  },
  {
    id: 'beat-4',
    romanNumeral: 'IV',
    title: 'Before the Gavel Falls',
    timestamp: '12:05 PM · Jurors Retiring',
    docketSubtitle: 'Closing Entry — The Same Record, Two Truths',
    factPins: [
      {
        id: 'fact-evidence',
        label: 'Watch remains sealed in evidence',
        officialPhrase: 'Exhibit A remains sealed in the Crown box',
        marginPhrase: 'the watch stays locked inside the evidence tray',
      },
      {
        id: 'fact-jurors',
        label: 'Jurors rise for deliberation',
        officialPhrase: 'the twelve jurors rise to deliberate',
        marginPhrase: 'the jurors rise in a hushed file to deliberate',
      },
    ],
    officialParagraphs: [
      'Closing arguments concluded. {{fact-evidence}}, its stopped dial a permanent monument to the hour of the crime.',
      'At twelve o’clock noon, {{fact-jurors}}. The official record stands complete and unassailable.',
    ],
    marginLeadIn:
      'As the noon bell tolls, {{fact-evidence}} and {{fact-jurors}}.',
    slots: [
      {
        id: 'b4-perceptual',
        category: 'perceptual',
        promptLabel: 'Final Observation',
        prefixText: 'Before closing my folio, I notice ',
        suffixText: '.',
        options: [
          {
            id: 'b4-p-symp',
            text: 'the forewoman pausing at the exit to glance back—not at the Prosecutor, but at Clara’s bruised wrist',
            shortTag: 'Turning Tide',
            sympathyDelta: 16,
            craftNote: 'Ending on the forewoman’s gaze leaves the reader sensing genuine doubt in the jury.',
          },
          {
            id: 'b4-p-neut',
            text: 'dust motes drifting slowly through the pale shaft of noon light between bench and bar',
            shortTag: 'Quiet Ambiguity',
            sympathyDelta: 0,
            craftNote: 'A still visual image lets the reader weigh both columns for themselves.',
          },
          {
            id: 'b4-p-cond',
            text: 'two jurors already exchanging solemn, settled nods before the deliberation door even shuts',
            shortTag: 'Foregone Verdict',
            sympathyDelta: -16,
            craftNote: 'Signaling early juror agreement closes the scene with grim inevitability.',
          },
        ],
      },
      {
        id: 'b4-diction',
        category: 'diction',
        promptLabel: 'Closing Diction',
        prefixText: 'Two columns on one desk share every single pinned fact, yet my margin leaves behind ',
        suffixText: '.',
        options: [
          {
            id: 'b4-d-symp',
            text: 'a quiet testimony to human frailty—proof that truth lives in what the record leaves unasked',
            shortTag: 'Compassionate Legacy',
            sympathyDelta: 14,
            craftNote: 'Elevating the unasked questions frames perspective as an act of empathy.',
          },
          {
            id: 'b4-d-cond',
            text: 'an echo of the Crown’s cold arithmetic—every shard of glass pointing back to the dock',
            shortTag: 'Stern Legacy',
            sympathyDelta: -14,
            craftNote: 'Calling the evidence "cold arithmetic" seals the prosecutorial lens.',
          },
        ],
      },
    ],
    marginOutro: 'I blot the ink, fold the ribbon, and wait for the gavel.',
  },
];

export const ALL_FACT_PINS = COURT_BEATS.flatMap((b) =>
  b.factPins.map((p) => ({ ...p, beatNumeral: b.romanNumeral, beatTitle: b.title }))
);
