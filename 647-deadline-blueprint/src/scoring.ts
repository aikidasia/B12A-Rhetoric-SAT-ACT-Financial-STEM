import { SLOT_SPECS, TOTAL_EXAM_MINUTES } from './prompts';
import type { EssayPrompt, PlacedSlotState, ScoreBreakdown } from './types';

export function computeScoreBreakdown(
  prompt: EssayPrompt,
  slots: Record<string, PlacedSlotState>,
  timeRemainingSeconds: number,
  inGracePeriod: boolean,
  graceSeconds: number
): ScoreBreakdown {
  // 1. Outline Completeness & Quality (max 400)
  let outlineScore = 0;
  const outlineMax = 400;
  const outlineDetails: string[] = [];
  let filledCount = 0;
  let strongCount = 0;

  for (const spec of SLOT_SPECS) {
    const slot = slots[spec.id];
    if (!slot || !slot.cardId) {
      outlineDetails.push(`Missing ${spec.label} (-80)`);
      continue;
    }
    filledCount++;
    const card = prompt.cards.find((c) => c.id === slot.cardId);
    if (card?.quality === 'strong') {
      strongCount++;
      outlineScore += 80;
    } else {
      outlineScore += 44;
      outlineDetails.push(`${spec.shortLabel}: Weak/generic card (+44/80)`);
    }
  }
  if (filledCount === SLOT_SPECS.length && strongCount === SLOT_SPECS.length) {
    outlineDetails.unshift('All 5 skeleton sections locked with high-impact arguments');
  } else if (filledCount === SLOT_SPECS.length) {
    outlineDetails.unshift(`All 5 sections placed (${strongCount}/5 strong picks)`);
  }

  // 2. Time Budget Balance (max 250)
  let pacingScore = 0;
  const pacingMax = 250;
  const pacingDetails: string[] = [];

  const totalMins = SLOT_SPECS.reduce((acc, s) => acc + (slots[s.id]?.minutes ?? 0), 0);
  const diffFrom40 = Math.abs(totalMins - TOTAL_EXAM_MINUTES);

  // Total 40m accuracy (up to 100 pts)
  if (diffFrom40 === 0) {
    pacingScore += 100;
    pacingDetails.push('Exact 40-minute exam budget balanced (+100)');
  } else if (diffFrom40 <= 2) {
    pacingScore += 75;
    pacingDetails.push(`Total budget ${totalMins}m (off by ${diffFrom40}m, +75/100)`);
  } else if (diffFrom40 <= 5) {
    pacingScore += 45;
    pacingDetails.push(`Total budget ${totalMins}m (off by ${diffFrom40}m, +45/100)`);
  } else {
    pacingScore += 15;
    pacingDetails.push(`Total budget ${totalMins}m severely off 40m target (+15/100)`);
  }

  // Per-section ideal band (up to 30 pts x 5 = 150 pts)
  let idealHits = 0;
  for (const spec of SLOT_SPECS) {
    const mins = slots[spec.id]?.minutes ?? 0;
    const hasCard = Boolean(slots[spec.id]?.cardId);
    if (!hasCard) continue;
    if (mins >= spec.idealMin && mins <= spec.idealMax) {
      pacingScore += 30;
      idealHits++;
    } else if (Math.abs(mins - spec.idealMin) <= 2 || Math.abs(mins - spec.idealMax) <= 2) {
      pacingScore += 18;
      pacingDetails.push(`${spec.shortLabel} (${mins}m) slightly outside ${spec.idealMin}-${spec.idealMax}m band`);
    } else {
      pacingScore += 6;
      pacingDetails.push(`${spec.shortLabel} (${mins}m) imbalanced vs ${spec.idealMin}-${spec.idealMax}m ideal`);
    }
  }
  if (idealHits === SLOT_SPECS.length) {
    pacingDetails.push('All 5 sections inside optimal exam pacing bands (+150)');
  }

  const proofMins = slots['proofread']?.minutes ?? 0;
  if (proofMins < 3) {
    pacingScore = Math.max(0, pacingScore - 25);
    pacingDetails.push('Proofread under 3-minute minimum (-25)');
  }

  // 3. Weaknesses Fixed & Evidence Jam Resolution (max 350)
  let revisionScore = 100; // baseline structural integrity
  const revisionMax = 350;
  const revisionDetails: string[] = [];
  let fixedCount = 0;
  let totalWeaknesses = 0;
  let unresolvedJams = 0;
  let resolvedJams = 0;

  for (const spec of SLOT_SPECS) {
    const slot = slots[spec.id];
    if (!slot || !slot.cardId) continue;
    if (slot.weakness) {
      totalWeaknesses++;
      if (slot.weakness.fixed) {
        fixedCount++;
        revisionScore += slot.weakness.points;
      } else {
        revisionDetails.push(`Unfixed ${slot.weakness.label} on ${spec.shortLabel}`);
      }
    }
    if (slot.jammed) {
      unresolvedJams++;
      revisionScore -= 90;
      revisionDetails.push(`Unresolved Evidence Jam on ${spec.shortLabel} (-90)`);
    } else if (slot.jamResolvedWith) {
      resolvedJams++;
      revisionScore += 55;
      revisionDetails.push(`Evidence Jam swapped cleanly on ${spec.shortLabel} (+55)`);
    }
  }

  if (fixedCount > 0) {
    revisionDetails.unshift(`Patched ${fixedCount}/${totalWeaknesses} structural weaknesses with Revision Tokens`);
  } else if (totalWeaknesses > 0) {
    revisionDetails.unshift('No Revision Tokens spent on structural weaknesses');
  }
  if (resolvedJams === 0 && unresolvedJams === 0) {
    revisionScore += 25;
  }

  revisionScore = Math.max(0, Math.min(revisionMax, revisionScore));

  // 4. Multiplier or Grace Penalty
  const baseTotal = outlineScore + pacingScore + revisionScore;
  let multiplier = 1.0;
  let multiplierLabel = '1.00× On-Time Finish';

  if (inGracePeriod) {
    const penalty = Math.min(0.5, 0.2 + graceSeconds * 0.005);
    multiplier = Number((1 - penalty).toFixed(2));
    multiplierLabel = `${multiplier.toFixed(2)}× Grace Penalty (+${Math.ceil(graceSeconds)}s overtime)`;
  } else if (timeRemainingSeconds >= 180) {
    multiplier = 1.25;
    multiplierLabel = '1.25× Lightning Architect Bonus';
  } else if (timeRemainingSeconds >= 120) {
    multiplier = 1.18;
    multiplierLabel = '1.18× Ahead-of-Pace Bonus';
  } else if (timeRemainingSeconds >= 60) {
    multiplier = 1.1;
    multiplierLabel = '1.10× Buffer Time Bonus';
  } else if (timeRemainingSeconds > 0) {
    multiplier = 1.04;
    multiplierLabel = '1.04× Clutch Finish Bonus';
  }

  const finalScore = Math.round(baseTotal * multiplier);

  let grade = 'D';
  let gradeColor = '#f87171';
  if (finalScore >= 1020) {
    grade = 'S';
    gradeColor = '#38bdf8';
  } else if (finalScore >= 900) {
    grade = 'A+';
    gradeColor = '#34d399';
  } else if (finalScore >= 800) {
    grade = 'A';
    gradeColor = '#4ade80';
  } else if (finalScore >= 700) {
    grade = 'B+';
    gradeColor = '#a78bfa';
  } else if (finalScore >= 600) {
    grade = 'B';
    gradeColor = '#fbbf24';
  } else if (finalScore >= 460) {
    grade = 'C';
    gradeColor = '#fb923c';
  }

  return {
    outlineScore,
    outlineMax,
    outlineDetails,
    pacingScore,
    pacingMax,
    pacingDetails,
    revisionScore,
    revisionMax,
    revisionDetails,
    baseTotal,
    multiplier,
    multiplierLabel,
    inGracePeriod,
    graceSeconds,
    timeRemainingSeconds,
    finalScore,
    grade,
    gradeColor,
  };
}
