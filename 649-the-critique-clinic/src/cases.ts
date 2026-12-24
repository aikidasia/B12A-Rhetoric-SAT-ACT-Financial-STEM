import type { DraftCase, RubricCriterion } from './types';

export const CRITERION_LABELS: Record<RubricCriterion, string> = {
  thesis: 'Thesis',
  evidence: 'Evidence',
  organization: 'Organization',
  style: 'Style',
};

export const BAND_LABELS: Record<number, string> = {
  1: 'Developing',
  2: 'Approaching',
  3: 'Proficient',
  4: 'Exemplary',
};

export const DRAFT_CASES: DraftCase[] = [
  {
    id: 'case-thesis',
    studentName: 'Maya Lin',
    grade: 'Grade 10',
    genre: 'Persuasive Essay',
    title: 'Illuminating Our Municipal Parks',
    paragraphs: [
      {
        id: 'p1',
        label: '¶1',
        text: 'Evening joggers and families frequently avoid Brookside Park once dusk settles at six o’clock. Darkened walkways create blind spots near the community playground and transit stop. In this essay, I will talk about city parks and why lighting is an important topic for everyone.',
        flawSegment: 'In this essay, I will talk about city parks and why lighting is an important topic for everyone.',
      },
      {
        id: 'p2',
        label: '¶2',
        text: 'Municipal safety audits from three neighboring towns show that low-glare solar pathway lights cut evening vandalism by 38 percent within one year. Because the fixtures charge during daylight hours, they deliver measurable safety gains without raising annual utility budgets.',
      },
      {
        id: 'p3',
        label: '¶3',
        text: 'Critics worry that bright floodlights might disturb nocturnal birds, yet shielded downward-facing LEDs direct illumination strictly onto paved trails. Adopting eco-shielded fixtures protects both neighborhood families and local wildlife.',
      },
    ],
    initialRubric: {
      thesis: 2,
      evidence: 3,
      organization: 3,
      style: 3,
    },
    flawParagraphId: 'p1',
    flawCriterion: 'thesis',
    correctOptionId: 'opt-thesis-fix',
    pinLabel: 'Sharpen Thesis Claim',
    revisedPreview: '“The city council should install shielded solar pathway lighting in Brookside Park to deter vandalism and extend safe evening access without increasing utility costs.”',
    stampedSummary: 'Thesis jumped from Approaching (2) to Proficient (3) by replacing a topic announcement with a defensible policy claim.',
    options: [
      {
        id: 'opt-thesis-vague',
        text: '“Nice introduction! Just add a bit more detail so the reader gets more interested in your topic.”',
        kind: 'vague',
        mentorNudge: 'That comment is too vague — "add more detail" does not tell Maya how to turn her topic announcement into an arguable thesis.',
      },
      {
        id: 'opt-thesis-fix',
        text: '“Replace the announcement (‘I will talk about…’) with a specific, arguable thesis claiming that shielded solar lights improve park safety without raising utility costs.”',
        kind: 'actionable',
      },
      {
        id: 'opt-thesis-surface',
        text: '“Change ‘six o’clock’ to ‘6:00 PM’ and shorten the second sentence for tighter punctuation.”',
        kind: 'surface',
        mentorNudge: 'Formatting time is a minor copyedit. Look for the suggestion that fixes the missing arguable claim at the end of ¶1.',
      },
    ],
    hints: {
      wrongParagraph: {
        p1: '',
        p2: '¶2 already backs up its point with concrete data and clear reasoning. Re-read the final sentence of ¶1 — does it make an arguable claim?',
        p3: '¶3 handles a counterargument smoothly. Check ¶1 instead: how does the writer introduce their central claim?',
      },
      wrongCriterion: 'You spotted the right paragraph! Look closely at the final sentence of ¶1 — announcing a topic instead of making a claim is a Thesis issue.',
    },
  },
  {
    id: 'case-evidence',
    studentName: 'Devon Brooks',
    grade: 'Grade 11',
    genre: 'Argumentative Essay',
    title: 'Rethinking Homework Load in High School',
    paragraphs: [
      {
        id: 'p1',
        label: '¶1',
        text: 'High schools should cap nightly homework at ninety minutes because excessive after-school assignments erode student sleep and diminish long-term academic retention rather than reinforcing mastery.',
      },
      {
        id: 'p2',
        label: '¶2',
        text: 'Overloaded assignment schedules harm adolescent health across competitive schools. A Stanford study found that 56 percent of high school students identified homework as their primary source of stress. Meanwhile, many districts have also started experimenting with later morning bell schedules.',
        flawSegment: 'A Stanford study found that 56 percent of high school students identified homework as their primary source of stress.',
      },
      {
        id: 'p3',
        label: '¶3',
        text: 'When schools instead prioritize targeted, twenty-minute practice sets, teachers still receive reliable formative feedback while students retain the rest needed to consolidate new concepts overnight.',
      },
    ],
    initialRubric: {
      thesis: 3,
      evidence: 2,
      organization: 3,
      style: 3,
    },
    flawParagraphId: 'p2',
    flawCriterion: 'evidence',
    correctOptionId: 'opt-evidence-fix',
    pinLabel: 'Add Missing Warrant',
    revisedPreview: '“Explain how chronic homework stress impairs sleep and working memory, directly linking the 56% stress statistic to your claim about lower retention.”',
    stampedSummary: 'Evidence jumped from Approaching (2) to Proficient (3) by adding a clear warrant bridging the Stanford statistic to the thesis.',
    options: [
      {
        id: 'opt-evidence-fix',
        text: '“Add a 1–2 sentence warrant right after the Stanford statistic explaining how chronic homework stress disrupts sleep and undermines retention, rather than jumping to bell schedules.”',
        kind: 'actionable',
      },
      {
        id: 'opt-evidence-vague',
        text: '“Great quote! Try to explain your evidence a little better and maybe add one more fact.”',
        kind: 'vague',
        mentorNudge: 'Saying "explain it a little better" is vague. Point Devon to the exact logical link (warrant) missing between the statistic and his thesis.',
      },
      {
        id: 'opt-evidence-surface',
        text: '“Spell out ‘fifty-six percent’ as words to match standard MLA style guidelines.”',
        kind: 'surface',
        mentorNudge: 'Number styling is cosmetic. The real gap in ¶2 is that the statistic is dropped in without a warrant explaining how it proves the claim.',
      },
    ],
    hints: {
      wrongParagraph: {
        p1: '¶1 actually states a sharp, arguable thesis with clear reasoning. Check ¶2 — does the writer explain how their evidence proves that claim?',
        p2: '',
        p3: '¶3 presents a clear alternative solution. Look back at ¶2: notice how a statistic is dropped in without connecting it to the argument.',
      },
      wrongCriterion: 'Right paragraph! Notice that ¶2 cites a strong Stanford study but never explains how it proves the claim — that missing warrant is an Evidence flaw.',
    },
  },
  {
    id: 'case-organization',
    studentName: 'Priya Patel',
    grade: 'Grade 9',
    genre: 'Literary Analysis',
    title: 'Isolation in Mary Shelley’s Frankenstein',
    paragraphs: [
      {
        id: 'p1',
        label: '¶1',
        text: 'In Frankenstein, Mary Shelley reveals that social rejection—not innate malice—transforms the creature from a curious observer into a vengeful outcast.',
      },
      {
        id: 'p2',
        label: '¶2',
        text: 'Initially, the creature seeks warmth and language by quietly observing the De Lacey family from an adjoining hovel. His secret gifts of firewood demonstrate an instinct for empathy long before he experiences cruelty.',
      },
      {
        id: 'p3',
        label: '¶3',
        text: 'Switzerland has dramatic alpine glaciers that Victor’s family admired during summer boat trips on Lake Geneva. After Felix violently drives the creature from the cottage, the creature declares, “I am malicious because I am miserable,” proving that rejection directly triggers his turn toward vengeance.',
        flawSegment: 'Switzerland has dramatic alpine glaciers that Victor’s family admired during summer boat trips on Lake Geneva.',
      },
    ],
    initialRubric: {
      thesis: 3,
      evidence: 3,
      organization: 2,
      style: 3,
    },
    flawParagraphId: 'p3',
    flawCriterion: 'organization',
    correctOptionId: 'opt-org-fix',
    pinLabel: 'Refocus Topic Sentence',
    revisedPreview: '“Yet when the De Laceys recoil in terror, the creature’s empathy fractures into bitterness—marking the turning point of his isolation.”',
    stampedSummary: 'Organization jumped from Approaching (2) to Proficient (3) by replacing a drifting scenery tangent with a thesis-linked topic sentence.',
    options: [
      {
        id: 'opt-org-surface',
        text: '“Put the book title in italics and double-check the comma before the quotation mark.”',
        kind: 'surface',
        mentorNudge: 'Italics and punctuation are surface edits. Look at how ¶3 opens — that first sentence drifts completely off the paragraph’s focus.',
      },
      {
        id: 'opt-org-vague',
        text: '“Good analysis! The flow feels a little bumpy here, so try to make it transition better.”',
        kind: 'vague',
        mentorNudge: 'Saying "the flow feels bumpy" leaves Priya guessing. Give her a concrete instruction to replace the drifting opening sentence.',
      },
      {
        id: 'opt-org-fix',
        text: '“Replace the opening sentence about Swiss glaciers with a topic sentence connecting the De Laceys’ rejection directly to the creature’s shift toward vengeance.”',
        kind: 'actionable',
      },
    ],
    hints: {
      wrongParagraph: {
        p1: '¶1 sets up a clear literary thesis. Look at ¶3 — does its opening sentence actually introduce what that paragraph argues?',
        p2: '¶2 stays tightly focused on the creature’s early empathy. Check ¶3: notice an abrupt detour right at the start.',
        p3: '',
      },
      wrongCriterion: 'Spot-on paragraph! The opening sentence of ¶3 drifts into a random setting tangent instead of anchoring the paragraph — that is an Organization issue.',
    },
  },
  {
    id: 'case-style',
    studentName: 'Mateo Cruz',
    grade: 'Grade 12',
    genre: 'Synthesis Essay',
    title: 'Algorithmic Feeds and Civic Discourse',
    paragraphs: [
      {
        id: 'p1',
        label: '¶1',
        text: 'Engagement-ranked social feeds fracture civic dialogue by rewarding moral outrage over deliberative exchange, turning public forums into self-reinforcing echo chambers.',
      },
      {
        id: 'p2',
        label: '¶2',
        text: 'Empirical audits of recommendation engines confirm that posts containing high-arousal anger travel nearly twice as far as nuanced policy summaries. Consequently, moderate voices lose algorithmic visibility before countervailing context can surface.',
      },
      {
        id: 'p3',
        label: '¶3',
        text: 'So basically, tech companies are totally messing with our brains and stuff just to keep eyeballs glued to screens, which is super bad for democracy. Mandating chronological feed defaults would restore user agency without censoring lawful speech.',
        flawSegment: 'So basically, tech companies are totally messing with our brains and stuff just to keep eyeballs glued to screens, which is super bad for democracy.',
      },
    ],
    initialRubric: {
      thesis: 4,
      evidence: 3,
      organization: 3,
      style: 2,
    },
    flawParagraphId: 'p3',
    flawCriterion: 'style',
    correctOptionId: 'opt-style-fix',
    pinLabel: 'Elevate Academic Voice',
    revisedPreview: '“By monetizing prolonged attention, platform incentives systematically amplify polarization and erode democratic deliberation.”',
    stampedSummary: 'Style jumped from Approaching (2) to Proficient (3) by replacing casual filler with precise, formal analytical diction.',
    options: [
      {
        id: 'opt-style-vague',
        text: '“Really strong essay! Just make the last paragraph sound a bit more professional and polished.”',
        kind: 'vague',
        mentorNudge: '“Sound more professional” is too general. Pinpoint the exact informal phrases in ¶3 and show Mateo what precise academic diction looks like.',
      },
      {
        id: 'opt-style-fix',
        text: '“Revise the informal filler (‘basically… messing with our brains and stuff… super bad’) into precise academic language explaining how attention-driven incentives erode democratic deliberation.”',
        kind: 'actionable',
      },
      {
        id: 'opt-style-surface',
        text: '“Split ¶3 into two shorter paragraphs so the conclusion looks visually balanced on the page.”',
        kind: 'surface',
        mentorNudge: 'Paragraph length isn’t the core flaw here. Read the first sentence of ¶3 aloud — its slangy register clashes sharply with the rest of the essay.',
      },
    ],
    hints: {
      wrongParagraph: {
        p1: '¶1 already establishes an exemplary, authoritative thesis. Check ¶3 — notice a sudden shift in tone and word choice.',
        p2: '¶2 uses crisp academic diction and clear cause-and-effect reasoning. Read ¶3 carefully for a jarring drop in formal voice.',
        p3: '',
      },
      wrongCriterion: 'Right paragraph! The sudden drop into casual slang ("basically… messing with our brains and stuff") breaks formal academic register — that is a Style flaw.',
    },
  },
];
