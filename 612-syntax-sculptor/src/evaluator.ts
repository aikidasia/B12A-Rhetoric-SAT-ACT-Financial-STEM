import type {
  ClauseBlock,
  Dispatch,
  EvaluationResult,
  HeatmapPoint,
  TargetStyle,
} from './types';

function targetCurveForStyle(style: TargetStyle, count: number): number[] {
  if (count <= 1) return [0.9];
  const curve: number[] = [];
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    if (style === 'periodic') {
      // Smoothly rising suspense curve peaking sharply at the final slot
      curve.push(0.32 + 0.68 * Math.pow(t, 1.55));
    } else if (style === 'cumulative') {
      // Immediate authoritative peak at slot 0, then warm rolling sustain
      if (i === 0) {
        curve.push(0.95);
      } else {
        const wave = Math.sin(t * Math.PI * 1.5) * 0.05;
        curve.push(Math.max(0.62, 0.82 - t * 0.14 + wave));
      }
    } else {
      // Antithetical: build to Thesis peak, dip on Pivot, peak high on Antithesis
      if (count === 4) {
        const template = [0.52, 0.90, 0.42, 0.96];
        curve.push(template[i]);
      } else {
        const halfPeak = Math.abs(Math.sin(t * Math.PI * 2)) * 0.5 + 0.42;
        curve.push(halfPeak);
      }
    }
  }
  return curve;
}

export function assembleSentence(blocks: (ClauseBlock | null)[]): string {
  const present = blocks.filter((b): b is ClauseBlock => b !== null);
  if (present.length === 0) return '';

  const parts: string[] = [];
  for (let i = 0; i < present.length; i++) {
    const block = present[i];
    let text = block.text.trim();
    if (i === 0 && text.length > 0) {
      text = text.charAt(0).toUpperCase() + text.slice(1);
    }
    if (i > 0) {
      const prev = present[i - 1];
      const useSemicolon =
        block.role === 'PIVOT' &&
        (prev.role === 'THESIS' || prev.role === 'MAIN CLAUSE') &&
        block.text.startsWith('yet ');
      parts.push(useSemicolon ? `; ${text}` : `, ${text}`);
    } else {
      parts.push(text);
    }
  }
  return `${parts.join('')}.`;
}

export function evaluateArrangement(
  dispatch: Dispatch,
  placedIds: (string | null)[]
): EvaluationResult {
  const count = dispatch.clauses.length;
  const byId = new Map<string, ClauseBlock>(
    dispatch.clauses.map((c) => [c.id, c])
  );
  const blocks: (ClauseBlock | null)[] = [];
  for (let i = 0; i < count; i++) {
    const id = placedIds[i] ?? null;
    blocks.push(id ? byId.get(id) ?? null : null);
  }

  const targetCurve = targetCurveForStyle(dispatch.targetStyle, count);
  const placedCount = blocks.filter((b) => b !== null).length;
  const isComplete = placedCount === count;

  const flawSlots = new Set<number>();
  const attentions: number[] = new Array(count).fill(0.14);

  // Compute live reader attention per slot based on actual rhetorical placement
  for (let i = 0; i < count; i++) {
    const b = blocks[i];
    if (!b) {
      attentions[i] = 0.12;
      continue;
    }
    const t = count > 1 ? i / (count - 1) : 1;

    if (b.role === 'MAIN CLAUSE') {
      if (dispatch.targetStyle === 'periodic') {
        // Periodic: strong only at the end; early placement drops later suspense
        attentions[i] = i === count - 1 ? 0.98 : 0.78 - t * 0.12;
      } else {
        // Cumulative: commanding at slot 0, muddy in the middle
        attentions[i] = i === 0 ? 0.96 : 0.72;
      }
    } else if (b.role === 'THESIS') {
      attentions[i] = i === 1 ? 0.90 : 0.74;
    } else if (b.role === 'ANTITHESIS') {
      attentions[i] = i === count - 1 ? 0.97 : 0.76;
    } else if (b.role === 'PIVOT') {
      attentions[i] = 0.42;
    } else {
      // MODIFIER
      if (dispatch.targetStyle === 'periodic') {
        // Check if main clause already appeared before this modifier
        const mainIdx = blocks.findIndex((x) => x?.role === 'MAIN CLAUSE');
        if (mainIdx !== -1 && mainIdx < i) {
          // Trailing after premature main clause -> attention sags!
          attentions[i] = Math.max(0.28, 0.56 - (i - mainIdx) * 0.11);
        } else {
          // Rising suspense before main clause
          attentions[i] = 0.34 + 0.48 * t;
        }
      } else if (dispatch.targetStyle === 'cumulative') {
        const mainIdx = blocks.findIndex((x) => x?.role === 'MAIN CLAUSE');
        if (mainIdx === 0) {
          // Rolling momentum trailing the opening main clause
          attentions[i] = Math.max(0.64, 0.82 - t * 0.14);
        } else if (mainIdx === -1 || i < mainIdx) {
          // Modifiers stacked before main clause -> feels stalled for cumulative
          attentions[i] = 0.38 + i * 0.06;
        } else {
          attentions[i] = 0.58;
        }
      } else {
        // Antithetical modifier
        attentions[i] = i === 0 ? 0.52 : 0.44;
      }
    }
  }

  // Structural diagnostics & scoring
  let structureScore = 0;
  let rhythmScore = 0;
  let headline = 'Draft in Progress';
  let feedback = `Place all ${count} clause blocks onto the workbench track.`;
  let isSuccess = false;

  if (placedCount === 0) {
    headline = 'Blank Proof Sheet';
    feedback = dispatch.brief;
  } else if (dispatch.targetStyle === 'periodic') {
    const mainIdx = blocks.findIndex((b) => b?.role === 'MAIN CLAUSE');
    if (mainIdx === -1) {
      structureScore = Math.round((placedCount / count) * 45);
      rhythmScore = 50;
      headline = 'Missing Climax Clause';
      feedback =
        'Place the MAIN CLAUSE in the final slot to complete the periodic suspense arc.';
    } else if (mainIdx !== count - 1) {
      flawSlots.add(mainIdx);
      for (let j = mainIdx + 1; j < count; j++) {
        if (blocks[j]) flawSlots.add(j);
      }
      structureScore = 38;
      rhythmScore = 44;
      headline = 'Suspense Broken Early';
      feedback =
        'Main clause arrived too early! Move the MAIN CLAUSE to the final slot so modifiers build tension first.';
    } else {
      // Main clause is in the final slot!
      structureScore = isComplete ? 100 : Math.round(55 + (placedCount / count) * 35);
      // Check smooth escalation of modifiers
      let orderMatches = 0;
      for (let i = 0; i < count - 1; i++) {
        const b = blocks[i];
        if (b && b.idealIndex === i) orderMatches++;
      }
      const orderBonus = Math.round((orderMatches / (count - 1)) * 12);
      rhythmScore = isComplete ? 88 + orderBonus : 72;
      if (isComplete) {
        isSuccess = true;
        headline = 'Masterful Periodic Crescendo';
        feedback =
          orderMatches === count - 1
            ? 'Flawless rising cadence! Every modifier tightens the tension until the final climax word.'
            : 'Strong periodic suspense! Withholding the main clause until the end delivers a crisp climax.';
      } else {
        headline = 'Climax Anchored — Add Modifiers';
        feedback =
          'Your MAIN CLAUSE is locked at the end. Fill the preceding slots to build suspense.';
      }
    }
  } else if (dispatch.targetStyle === 'cumulative') {
    const mainIdx = blocks.findIndex((b) => b?.role === 'MAIN CLAUSE');
    if (mainIdx === -1) {
      structureScore = Math.round((placedCount / count) * 45);
      rhythmScore = 48;
      headline = 'Missing Opening Anchor';
      feedback =
        'Place the MAIN CLAUSE in Slot 1 to launch the sentence with immediate momentum.';
    } else if (mainIdx !== 0) {
      flawSlots.add(mainIdx);
      if (blocks[0]) flawSlots.add(0);
      structureScore = 40;
      rhythmScore = 46;
      headline = 'Opening Stalled';
      feedback =
        'The main clause is delayed! Move the MAIN CLAUSE to Slot 1 so trailing modifiers can flow behind it.';
    } else {
      structureScore = isComplete ? 100 : Math.round(55 + (placedCount / count) * 35);
      let orderMatches = 0;
      for (let i = 1; i < count; i++) {
        const b = blocks[i];
        if (b && b.idealIndex === i) orderMatches++;
      }
      const orderBonus = Math.round((orderMatches / (count - 1)) * 12);
      rhythmScore = isComplete ? 88 + orderBonus : 74;
      if (isComplete) {
        isSuccess = true;
        headline = 'Effortless Cumulative Flow';
        feedback =
          orderMatches === count - 1
            ? 'Silky momentum! The opening anchor lands immediately and each trailing modifier deepens the scene.'
            : 'Great cumulative rhythm! Leading with the main clause gives the trailing details strong forward pull.';
      } else {
        headline = 'Anchor Set — Layer Modifiers';
        feedback =
          'Great start! Add the remaining trailing modifiers to sustain the rolling rhythm.';
      }
    }
  } else {
    // Antithetical / Balanced (4 slots: [MOD A, THESIS, PIVOT, ANTITHESIS])
    const pivotIdx = blocks.findIndex((b) => b?.role === 'PIVOT');
    const thesisIdx = blocks.findIndex((b) => b?.role === 'THESIS');
    const antiIdx = blocks.findIndex((b) => b?.role === 'ANTITHESIS');
    const modIdx = blocks.findIndex((b) => b?.role === 'MODIFIER');

    let correctSlots = 0;
    if (modIdx === 0) correctSlots++;
    else if (modIdx !== -1) flawSlots.add(modIdx);

    if (thesisIdx === 1) correctSlots++;
    else if (thesisIdx !== -1) flawSlots.add(thesisIdx);

    if (pivotIdx === 2) correctSlots++;
    else if (pivotIdx !== -1) flawSlots.add(pivotIdx);

    if (antiIdx === 3) correctSlots++;
    else if (antiIdx !== -1) flawSlots.add(antiIdx);

    if (!isComplete) {
      structureScore = Math.round((correctSlots / count) * 75);
      rhythmScore = Math.round(40 + (correctSlots / count) * 40);
      headline = 'Balancing the Halves';
      feedback =
        'Build Half A (Setting + Thesis), place the Contrast Pivot in Slot 3, then finish with the Antithesis.';
    } else if (correctSlots === count) {
      isSuccess = true;
      structureScore = 100;
      rhythmScore = 98;
      headline = 'Razor-Sharp Antithesis';
      feedback =
        'Symmetrical perfection! Twin attention peaks mirror across the contrast pivot with crisp balance.';
    } else {
      structureScore = Math.round((correctSlots / count) * 70);
      rhythmScore = Math.round(35 + (correctSlots / count) * 45);
      if (pivotIdx !== 2) {
        headline = 'Off-Center Contrast Pivot';
        feedback =
          'Place the CONTRAST PIVOT in Slot 3 so it cleanly divides the opening thesis from the closing antithesis.';
      } else if (thesisIdx !== 1 || antiIdx !== 3) {
        headline = 'Unbalanced Parallel Clauses';
        feedback =
          'Mirror the two claims: pair Half A setting + Thesis before the pivot, and place the Antithesis in the final slot.';
      } else {
        headline = 'Clunky Parallel Rhythm';
        feedback =
          'Check the pairing of each setting with its matching claim so the two halves mirror cleanly.';
      }
    }
  }

  const score = Math.min(
    100,
    Math.round(structureScore * 0.6 + rhythmScore * 0.4)
  );

  // Find peak slot among placed clauses
  let peakSlotIndex = 0;
  let peakVal = -1;
  for (let i = 0; i < count; i++) {
    if (blocks[i] && attentions[i] > peakVal) {
      peakVal = attentions[i];
      peakSlotIndex = i;
    }
  }

  const points: HeatmapPoint[] = [];
  for (let i = 0; i < count; i++) {
    const b = blocks[i];
    points.push({
      slotIndex: i,
      clauseId: b ? b.id : null,
      label: b ? b.subtag : `SLOT ${i + 1}`,
      role: b ? b.role : null,
      attention: attentions[i],
      targetAttention: targetCurve[i],
      isPeak: b !== null && i === peakSlotIndex,
      isFlaw: flawSlots.has(i),
    });
  }

  const peakBlock = blocks[peakSlotIndex];
  const peakLabel = peakBlock
    ? peakBlock.climaxWord
      ? `Peak: "${peakBlock.climaxWord}"`
      : `Peak: Slot ${peakSlotIndex + 1} (${peakBlock.subtag})`
    : 'Awaiting Clauses';

  return {
    isComplete,
    isSuccess,
    score,
    structureScore,
    rhythmScore,
    peakSlotIndex,
    peakLabel,
    headline,
    feedback,
    flawSlots: Array.from(flawSlots),
    points,
    assembledSentence: assembleSentence(blocks),
    climaxWord: dispatch.climaxWord,
  };
}
