import type { PassageData, PassageToken, ToneDescriptor, ToneId } from '../types';

export const TONES: ToneDescriptor[] = [
  {
    id: 'wry',
    label: 'Wry',
    shortTag: 'DRY IRONY',
    definition: 'Dry, understated amusement at an irony, vanity, or social folly.',
    accent: '#e8b86d',
    glow: 'rgba(232, 184, 109, 0.45)',
  },
  {
    id: 'sardonic',
    label: 'Sardonic',
    shortTag: 'GRIM MOCKERY',
    definition: 'Grimly mocking, cynical, or bitingly skeptical beneath polite phrasing.',
    accent: '#f59e0b',
    glow: 'rgba(245, 158, 11, 0.45)',
  },
  {
    id: 'caustic',
    label: 'Caustic',
    shortTag: 'SHARP CRITIQUE',
    definition: 'Sharply biting, corrosive, or scathingly critical in its judgment.',
    accent: '#fb7185',
    glow: 'rgba(251, 113, 133, 0.45)',
  },
  {
    id: 'detached',
    label: 'Detached',
    shortTag: 'COOL DISTANCE',
    definition: 'Coolly objective, clinical, or emotionally unmoved by the scene.',
    accent: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.45)',
  },
  {
    id: 'pragmatic',
    label: 'Pragmatic',
    shortTag: 'UNSENTIMENTAL',
    definition: 'Grounded and matter-of-fact, prioritizing practical reality over idealism.',
    accent: '#2dd4bf',
    glow: 'rgba(45, 212, 191, 0.45)',
  },
  {
    id: 'ambivalent',
    label: 'Ambivalent',
    shortTag: 'DIVIDED MIND',
    definition: 'Caught between two competing feelings, admiring and doubting at once.',
    accent: '#a78bfa',
    glow: 'rgba(167, 139, 250, 0.45)',
  },
  {
    id: 'elegiac',
    label: 'Elegiac',
    shortTag: 'WISTFUL LOSS',
    definition: 'Mournful, dignified sorrow for a vanished era, person, or beauty.',
    accent: '#60a5fa',
    glow: 'rgba(96, 165, 250, 0.45)',
  },
  {
    id: 'melancholic',
    label: 'Melancholic',
    shortTag: 'QUIET SORROW',
    definition: 'Pensive, lingering sadness without bitterness or sharp protest.',
    accent: '#818cf8',
    glow: 'rgba(129, 140, 248, 0.45)',
  },
  {
    id: 'reverent',
    label: 'Reverent',
    shortTag: 'SOLEMN AWE',
    definition: 'Deeply respectful, hushed, and filled with earnest veneration.',
    accent: '#fbbf24',
    glow: 'rgba(251, 191, 36, 0.45)',
  },
  {
    id: 'earnest',
    label: 'Earnest',
    shortTag: 'SINCERE GRAVITY',
    definition: 'Heartfelt, unguarded, and deeply serious without irony.',
    accent: '#34d399',
    glow: 'rgba(52, 211, 153, 0.45)',
  },
];

export const TONE_MAP: Record<ToneId, ToneDescriptor> = Object.fromEntries(
  TONES.map((t) => [t.id, t]),
) as Record<ToneId, ToneDescriptor>;

export const PASSAGES: PassageData[] = [
  {
    id: 'parlor-chronicles',
    title: 'The Alderman’s Generosity',
    source: 'The Parlor Chronicles, Ch. IV (1884)',
    openingTone: 'Formal & Deferential',
    annotatedText:
      'Mr. Hargrave was universally praised across the parish for his boundless charity, his dignified bearing, and a devotion to public virtue that was [[mercifully brief]] whenever the collection plate reached his pew.',
    targetTone: 'wry',
    breakdown:
      '"Mercifully brief" quietly flips the reverential list into dry, understated amusement—exposing Hargrave’s performative virtue without raising the narrator’s voice.',
    pivotHint: 'Look near the end where the narrator qualifies Hargrave’s devotion to virtue.',
    toneHint: 'The narrator is amused rather than furious—choose the dry, understated register.',
  },
  {
    id: 'ashbourne-hall',
    title: 'Evening at Ashbourne',
    source: 'Letters from Ashbourne Hall (1879)',
    openingTone: 'Polite & Admirative',
    annotatedText:
      'Lady Verney spoke often of her late husband’s noble sacrifices, lowering her eyes [[with calculated piety]] before inquiring whether the solicitor had yet appraised the timber on the north estate.',
    targetTone: 'sardonic',
    breakdown:
      '"With calculated piety" pierces the facade of grief with grim, skeptical mockery—turning a solemn widow’s gesture into a coldly staged performance.',
    pivotHint: 'Find the phrase that reframes Lady Verney’s show of mourning as deliberate.',
    toneHint: 'This goes sharper than gentle humor—the narrator sees cynical calculation.',
  },
  {
    id: 'winter-estate',
    title: 'The Conservatory Keys',
    source: 'The Winter Estate, Book II (1896)',
    openingTone: 'Descriptive & Calm',
    annotatedText:
      'The glasshouse still held the faint scent of orange blossom, though the iron benches stood empty and the brass watering cans remained [[still untouched by use]], keeping a quiet vigil over summers that would not return.',
    targetTone: 'elegiac',
    breakdown:
      '"Still untouched by use" pivots neutral architectural description into mournful reverence for a vanished season—dignified, wistful, and unmistakably elegiac.',
    pivotHint: 'Notice the phrase describing the forgotten tools that signals vanished summers.',
    toneHint: 'Focus on the dignified, wistful mourning for a passing era.',
  },
  {
    id: 'belvedere-season',
    title: 'The Grand Promenade',
    source: 'A Season at Belvedere (1902)',
    openingTone: 'Appreciative & Cultured',
    annotatedText:
      'Clara admired the effortless grace of the drawing room, its silk screens and hushed silver service, yet she felt an [[uneasy admiration]] for a world so perfectly polished that no honest grief could leave a mark upon it.',
    targetTone: 'ambivalent',
    breakdown:
      '"Uneasy admiration" explicitly yokes attraction and recoil together—revealing a narrator simultaneously seduced by refinement and troubled by its emotional sterility.',
    pivotHint: 'Scan for the two-word pairing that holds both attraction and discomfort at once.',
    toneHint: 'The narrator is pulled in two directions at the same time.',
  },
  {
    id: 'country-solicitor',
    title: 'The Settlement of Greystone',
    source: 'Notes of a Country Solicitor (1887)',
    openingTone: 'Sympathetic & Measured',
    annotatedText:
      'The cousins wept earnestly over the ancestral portrait and swore the house must never be parted with, until the auctioneer noted the roof could be spared only by selling the south meadow [[at a modest profit]], upon which their sorrow grew remarkably composed.',
    targetTone: 'pragmatic',
    breakdown:
      '"At a modest profit" grounds the theatrical family sentiment in unsentimental ledger-book reality, pivoting the scene toward cool, practical calculation.',
    pivotHint: 'Look for the financial phrase that abruptly calms the family’s theatrical grief.',
    toneHint: 'The shift centers on practical, unsentimental real-world calculation.',
  },
  {
    id: 'clerestory-papers',
    title: 'The Committee’s Verdict',
    source: 'The Clerestory Papers (1868)',
    openingTone: 'Measured & Official',
    annotatedText:
      'The board deliberated for three full afternoons on the plight of the mill apprentices, producing a handsome leather-bound report whose eloquence was matched only by its [[magnificent uselessness]] to anyone under twelve years of age.',
    targetTone: 'caustic',
    breakdown:
      '"Magnificent uselessness" delivers a scathing, corrosive indictment—weaponizing the board’s own grandiosity to expose its moral failure.',
    pivotHint: 'Find the oxymoron that slashes through the committee’s self-importance.',
    toneHint: 'This judgment is far more biting and scathing than mild irony.',
  },
  {
    id: 'provincial-ledger',
    title: 'The Departure of the Mail Coach',
    source: 'The Provincial Ledger (1891)',
    openingTone: 'Dramatic & Urgent',
    annotatedText:
      'Half the street pressed against the railings as the runaway bay mare bolted past the apothecary, while Dr. Pendelton paused at his doorway, noted the angle of the wheel [[with clinical interest]], and resumed winding his pocket watch.',
    targetTone: 'detached',
    breakdown:
      '"With clinical interest" strips all emotional heat from a chaotic street crisis, locking the perspective into cool, unmoved observation.',
    pivotHint: 'Look for the phrase describing how Dr. Pendelton observes the commotion.',
    toneHint: 'Notice the narrator’s cool, unemotional distance from the chaos.',
  },
];

/**
 * Parses annotatedText containing [[pivot phrase]] into selectable tokens.
 * The pivot phrase shares one groupId so clicking any word in it highlights
 * the entire pivot phrase cleanly; every other word has its own groupId.
 */
export function parsePassageTokens(passage: PassageData): {
  tokens: PassageToken[];
  pivotGroupId: number;
  pivotText: string;
} {
  const tokens: PassageToken[] = [];
  let nextGroupId = 0;
  let pivotGroupId = -1;
  let pivotText = '';

  const parts = passage.annotatedText.split(/(\[\[.*?\]\])/g);

  for (const part of parts) {
    if (!part) continue;
    const isBracketed = part.startsWith('[[') && part.endsWith(']]');
    const clean = isBracketed ? part.slice(2, -2) : part;

    if (isBracketed) {
      const gid = nextGroupId++;
      pivotGroupId = gid;
      pivotText = clean.trim();
      const words = clean.trim().split(/\s+/);
      for (const w of words) {
        tokens.push({
          groupId: gid,
          text: w,
          selectable: true,
          isPivot: true,
        });
      }
    } else {
      const words = clean.trim().split(/\s+/).filter(Boolean);
      for (const w of words) {
        // Attach pure punctuation to previous token if needed (e.g., comma right after [[...]])
        if (/^[,.;:!?—]+$/.test(w) && tokens.length > 0) {
          tokens[tokens.length - 1].text += w;
          continue;
        }
        tokens.push({
          groupId: nextGroupId++,
          text: w,
          selectable: true,
          isPivot: false,
        });
      }
    }
  }

  return { tokens, pivotGroupId, pivotText };
}
