import {
  CaseData,
  CaseEvaluation,
  CaseWorkState,
  CriterionScores,
  OutlineSlotKey,
  QuoteCategory,
} from './types';

export const OUTLINE_SLOT_META: Record<
  OutlineSlotKey,
  { label: string; shortLabel: string; hint: string }
> = {
  strongest_evidence: {
    label: 'Strongest Verifiable Evidence',
    shortLabel: 'Strongest Evidence',
    hint: 'Cite a quote backed by verifiable data, audits, or studies.',
  },
  weakest_reasoning: {
    label: 'Weakest Reasoning / Fallacy',
    shortLabel: 'Fallacy / Weak Claim',
    hint: 'Cite a quote exposing a logical fallacy or unsupported anecdote.',
  },
  comparative_point: {
    label: 'Key Comparative Point',
    shortLabel: 'Comparative Point',
    hint: 'Cite a second quote that contrasts evidence quality or policy rigor.',
  },
};

export function totalPassageScore(scores: CriterionScores): number {
  return scores.evidence + scores.logic + scores.fallacy;
}

export function getRankTitle(score: number): string {
  if (score >= 90) return 'Supreme Evidence Jurist';
  if (score >= 75) return 'Senior RLA Evaluator';
  if (score >= 55) return 'Associate Bench Clerk';
  return 'Junior Reviewer';
}

export function formatCategoryLabel(cat: QuoteCategory): string {
  switch (cat) {
    case 'strong_evidence':
      return 'Strong Evidence';
    case 'weak_anecdote':
      return 'Weak / Anecdotal';
    case 'fallacy':
      return 'Logical Fallacy';
  }
}

export function evaluateCase(caseData: CaseData, work: CaseWorkState): CaseEvaluation {
  const playerWinner = work.selectedVerdict ?? 'A';
  const verdictCorrect = playerWinner === caseData.winner;
  const verdictPoints = verdictCorrect ? 40 : 0;

  // Rubric alignment (0..30): compare all 6 sliders (max diff = 4 each -> 24 total)
  // Also reward correct relative direction (winner scored higher than loser)
  const diffs = [
    Math.abs(work.scores.A.evidence - caseData.expertScores.A.evidence),
    Math.abs(work.scores.A.logic - caseData.expertScores.A.logic),
    Math.abs(work.scores.A.fallacy - caseData.expertScores.A.fallacy),
    Math.abs(work.scores.B.evidence - caseData.expertScores.B.evidence),
    Math.abs(work.scores.B.logic - caseData.expertScores.B.logic),
    Math.abs(work.scores.B.fallacy - caseData.expertScores.B.fallacy),
  ];
  const totalDiff = diffs.reduce((acc, d) => acc + d, 0);
  // Generous curve: diff <= 3 gets full 30 pts, degrades smoothly
  const rubricPoints = Math.max(0, Math.min(30, Math.round(30 - Math.max(0, totalDiff - 3) * 2.0)));

  // Quote locker accuracy (0..15)
  const quoteAudits = caseData.quotes.map((q) => {
    const lockedEntry = work.lockedQuotes[q.id];
    const locked = Boolean(lockedEntry);
    const playerCategory = lockedEntry ? lockedEntry.playerCategory : null;
    // Allow minor nuance: weak_anecdote with a fallacyName (like Hasty Generalization) accepts either weak_anecdote or fallacy
    const categoryCorrect =
      locked &&
      (playerCategory === q.category ||
        (q.fallacyName != null &&
          (playerCategory === 'fallacy' || playerCategory === 'weak_anecdote')));
    return {
      quote: q,
      locked,
      playerCategory,
      categoryCorrect,
    };
  });

  const correctTagged = quoteAudits.filter((a) => a.categoryCorrect).length;
  const lockedCount = quoteAudits.filter((a) => a.locked).length;
  // 2.5 pts per accurately tagged quote (up to 15), plus small credit if locked with close tag
  const lockerPoints = Math.min(
    15,
    Math.round(correctTagged * 2.5 + Math.max(0, lockedCount - correctTagged) * 0.75)
  );

  // Comparative outline quality (0..15, 5 pts per slot)
  const slotOrder: OutlineSlotKey[] = [
    'strongest_evidence',
    'weakest_reasoning',
    'comparative_point',
  ];
  let outlinePoints = 0;
  const usedIds = new Set<string>();
  const outlineAudits = slotOrder.map((slot) => {
    const qId = work.outline[slot];
    const meta = OUTLINE_SLOT_META[slot];
    if (!qId) {
      return {
        slot,
        label: meta.label,
        quoteId: null,
        strongMatch: false,
        feedback: 'No quote cited for this outline section.',
      };
    }
    const quote = caseData.quotes.find((q) => q.id === qId);
    if (!quote) {
      return {
        slot,
        label: meta.label,
        quoteId: qId,
        strongMatch: false,
        feedback: 'Invalid quote citation.',
      };
    }
    const duplicate = usedIds.has(qId);
    usedIds.add(qId);

    const ideal = quote.idealSlots.includes(slot) && !duplicate;
    if (ideal) {
      outlinePoints += 5;
      return {
        slot,
        label: meta.label,
        quoteId: qId,
        strongMatch: true,
        feedback: `Strong citation from Brief ${quote.passage}: ${quote.explanation}`,
      };
    }
    outlinePoints += duplicate ? 1 : 2;
    return {
      slot,
      label: meta.label,
      quoteId: qId,
      strongMatch: false,
      feedback: duplicate
        ? 'Repeated the same quote—citing distinct passages strengthens a GED response.'
        : `This quote from Brief ${quote.passage} fits better as ${formatCategoryLabel(quote.category)}.`,
    };
  });

  const totalScore = Math.max(
    0,
    Math.min(100, verdictPoints + rubricPoints + lockerPoints + outlinePoints)
  );

  return {
    caseId: caseData.id,
    totalScore,
    verdictPoints,
    rubricPoints,
    lockerPoints,
    outlinePoints,
    verdictCorrect,
    rankTitle: getRankTitle(totalScore),
    playerWinner,
    expertWinner: caseData.winner,
    quoteAudits,
    outlineAudits,
  };
}
