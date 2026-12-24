import {
  ArgumentPillar,
  CredibilityTier,
  Methodology,
  RelationType,
  SourceData,
} from '../types';

export const RESEARCH_QUESTION =
  'Do urban tree canopies and green roofs significantly reduce urban heat island temperatures and improve community health outcomes?';

export const METHODOLOGIES: Methodology[] = [
  'Longitudinal Cohort',
  'Meta-Analysis',
  'Randomized Controlled Trial',
  'Qualitative Ethnography',
  'Cross-Sectional Survey',
  'Case Study',
];

export const CREDIBILITY_TIERS: CredibilityTier[] = [
  'High — Peer-Reviewed Rigor',
  'Moderate — Limited Scope',
  'Preliminary — Small Sample',
];

export const RELATION_META: Record<
  RelationType,
  {
    label: string;
    shortLabel: string;
    color: string;
    bg: string;
    desc: string;
  }
> = {
  corroborates: {
    label: 'Corroborates',
    shortLabel: 'Corroborates',
    color: '#1b7f67',
    bg: '#e5f5f0',
    desc: 'Supports or reinforces findings',
  },
  complicates: {
    label: 'Complicates',
    shortLabel: 'Complicates',
    color: '#b86f14',
    bg: '#fdf2df',
    desc: 'Adds equity, scope, or trade-off nuance',
  },
  contradicts: {
    label: 'Contradicts',
    shortLabel: 'Contradicts',
    color: '#be3b3b',
    bg: '#fce8e8',
    desc: 'Directly challenges or opposes claims',
  },
};

export const SOURCES: SourceData[] = [
  {
    id: 's1',
    code: 'S1',
    authors: 'Dr. Elena Marquez & Prof. T. Okafor',
    year: 2023,
    shortAuthor: 'Marquez & Okafor (2023)',
    title:
      'Canopy Cover and Surface Temperature Across 14 North American Cities: A 12-Year Tracking Study',
    shortTitle: '12-Year Canopy & Heat Tracking (14 Cities)',
    venue: 'Journal of Urban Climatology',
    peerReviewed: true,
    sampleSummary: '412 census tracts • 12 years',
    abstract:
      'Tracked satellite thermal imagery and neighborhood hospital heat-admissions across 14 cities (n = 412 census tracts) over 12 years as municipal tree-planting expanded. Newly shaded tracts showed a consistent 2.1°C–3.4°C drop in peak afternoon surface heat and an 18% decline in heat-related ER visits.',
    limitation:
      'Could not fully isolate street-tree shading from concurrent cool-roof retrofits in 3 of the 14 cities.',
    expectedMethodology: 'Longitudinal Cohort',
    expectedCredibility: 'High — Peer-Reviewed Rigor',
    methodologyHint:
      'Look at the time horizon: the authors tracked the same 412 census tracts repeatedly over 12 years.',
    credibilityHint:
      'Peer-reviewed journal, multi-city sample (14 cities, 412 tracts), and 12 years of repeated thermal and hospital data.',
    themeGroup: 'cooling',
  },
  {
    id: 's2',
    code: 'S2',
    authors: 'Dr. Priya Subramanian et al.',
    year: 2024,
    shortAuthor: 'Subramanian et al. (2024)',
    title:
      'Cooling Efficacy of Urban Green Infrastructure: A Systematic Synthesis of 48 Field Studies',
    shortTitle: 'Meta-Analysis of 48 Field Studies',
    venue: 'Environmental Research Synthesis',
    peerReviewed: true,
    sampleSummary: '48 studies • 19 countries',
    abstract:
      'Statistically pooled temperature datasets from 48 independent field studies across 19 countries (1,850 monitored blocks). Mature tree canopies lowered daytime ambient air temperatures by a mean of 2.6°C and outperformed reflective pavements during multi-day heatwaves.',
    limitation:
      'Underrepresents arid desert cities where water-irrigation costs constrain dense tree canopies.',
    expectedMethodology: 'Meta-Analysis',
    expectedCredibility: 'High — Peer-Reviewed Rigor',
    methodologyHint:
      'Notice how this study statistically pools data from 48 prior independent studies rather than collecting one new sample.',
    credibilityHint:
      'Peer-reviewed synthesis combining 48 independent studies across 19 countries—strong converging empirical rigor.',
    themeGroup: 'cooling',
  },
  {
    id: 's3',
    code: 'S3',
    authors: 'Prof. Henrik Lindqvist & M. Sato',
    year: 2022,
    shortAuthor: 'Lindqvist & Sato (2022)',
    title:
      'Block-Level Microclimate Experiment Comparing Modular Green Roofs to Bare Asphalt Controls',
    shortTitle: 'Modular Green Roofs vs. Asphalt',
    venue: 'Applied Urban Ecology',
    peerReviewed: true,
    sampleSummary: '36 school roofs • random assignment',
    abstract:
      'Randomly assigned 36 municipal school roofs to either native sedum green-roof modules or standard dark-membrane control roofs across two summers. Green roofs cut rooftop surface heat by 14.8°C and lowered top-floor classroom cooling demand by 23%.',
    limitation:
      'Conducted in a single temperate metropolitan region; winter insulation benefits were modest.',
    expectedMethodology: 'Randomized Controlled Trial',
    expectedCredibility: 'High — Peer-Reviewed Rigor',
    methodologyHint:
      'Check how roofs were assigned: random assignment to treatment (green roof) vs. control (bare membrane).',
    credibilityHint:
      'Peer-reviewed randomized experiment with clear control groups—high internal validity for testing causation.',
    themeGroup: 'cooling',
  },
  {
    id: 's4',
    code: 'S4',
    authors: 'Dr. Nadia Al-Mansoor',
    year: 2023,
    shortAuthor: 'Al-Mansoor (2023)',
    title:
      'Green Gentrification in Revitalized Corridors: Resident Perspectives on Shade and Displacement',
    shortTitle: 'Green Gentrification & Displacement',
    venue: 'Urban Equity & Planning Quarterly',
    peerReviewed: true,
    sampleSummary: '64 interviews • 18 months fieldwork',
    abstract:
      'Conducted 64 in-depth resident interviews and 18 months of participant observation in two low-income neighborhoods receiving major park and tree-corridor investments. Residents welcomed cooler streets, yet rents rose 29% within four years, displacing long-term renters where rent stabilization was absent.',
    limitation:
      'Two-neighborhood qualitative focus limits broad statistical generalization, though displacement mechanisms are richly documented.',
    expectedMethodology: 'Qualitative Ethnography',
    expectedCredibility: 'Moderate — Limited Scope',
    methodologyHint:
      'Look for the data collection method: 64 in-depth interviews and 18 months of immersive participant observation.',
    credibilityHint:
      'Peer-reviewed and deeply documented, yet explicitly limited to two neighborhoods—meaningful but moderate scope.',
    themeGroup: 'equity',
  },
  {
    id: 's5',
    code: 'S5',
    authors: 'Jordan K. Alvarez, Policy Intern',
    year: 2024,
    shortAuthor: 'Alvarez (2024)',
    title:
      'Do Green Roofs Cool Street-Level Pedestrians? A Single-District Thermal Snapshot',
    shortTitle: 'Downtown Green Roof Street Snapshot',
    venue: 'Civic Infrastructure Working Paper (Preprint)',
    peerReviewed: false,
    sampleSummary: '4 blocks • 7 days • non-peer-reviewed',
    abstract:
      'Measured sidewalk-height air sensors on 4 downtown commercial blocks with green roofs during one July week. Found no meaningful drop (0.1°C) in street-level air temperature, concluding that rooftop greenery "fails to cool cities and wastes public funds."',
    limitation:
      'Tiny 4-block sample over 7 days; buildings were 12+ stories tall, placing roofs far above sidewalk sensors; not peer-reviewed.',
    expectedMethodology: 'Case Study',
    expectedCredibility: 'Preliminary — Small Sample',
    methodologyHint:
      'Notice this examines one single downtown district (4 blocks) in depth over a single week without random controls.',
    credibilityHint:
      'Non-peer-reviewed working paper with only 4 blocks over 7 days and a major height-measurement flaw—preliminary at best.',
    themeGroup: 'counter',
  },
  {
    id: 's6',
    code: 'S6',
    authors: 'Dr. Samuel Osei & R. Chen',
    year: 2023,
    shortAuthor: 'Osei & Chen (2023)',
    title:
      'Public Perceptions of Tree Maintenance and Irrigation Costs Across Five Drought-Prone Counties',
    shortTitle: 'Drought-Region Tree Survey',
    venue: 'Southwest Municipal Policy Review',
    peerReviewed: true,
    sampleSummary: '1,120 homeowners • single snapshot',
    abstract:
      'Surveyed 1,120 homeowners across 5 drought-prone counties at a single point in time regarding street-tree programs. While 78% valued shade, 61% opposed non-native high-water species due to irrigation bills and sidewalk root damage, favoring drought-tolerant native canopies.',
    limitation:
      'Single-snapshot self-reported questionnaire cannot prove causal temperature reductions or actual municipal costs.',
    expectedMethodology: 'Cross-Sectional Survey',
    expectedCredibility: 'Moderate — Limited Scope',
    methodologyHint:
      'Check the design: a one-time questionnaire of 1,120 homeowners capturing attitudes at a single point in time.',
    credibilityHint:
      'Peer-reviewed with a solid respondent count, but self-reported snapshot data has limited causal scope.',
    themeGroup: 'equity',
  },
];

export const INITIAL_CARD_POSITIONS: Record<string, { nx: number; ny: number }> = {
  s1: { nx: 0.06, ny: 0.22 },
  s2: { nx: 0.50, ny: 0.18 },
  s3: { nx: 0.94, ny: 0.22 },
  s4: { nx: 0.06, ny: 0.72 },
  s5: { nx: 0.50, ny: 0.76 },
  s6: { nx: 0.94, ny: 0.72 },
};

export interface RelationshipEval {
  valid: boolean;
  expected: RelationType;
  feedback: string;
}

/**
 * Evaluates a proposed relationship between any two source IDs.
 * Order-independent. Returns constructive, evidence-backed feedback.
 */
export function evaluateRelationship(
  idA: string,
  idB: string,
  proposed: RelationType
): RelationshipEval {
  const pair = [idA, idB].sort().join('-');

  // Cluster 1: S1, S2, S3 all corroborate each other on cooling efficacy
  if (pair === 's1-s2') {
    const valid = proposed === 'corroborates';
    return {
      valid,
      expected: 'corroborates',
      feedback: valid
        ? 'Strong synthesis: Marquez’s 12-year city tracking directly corroborates Subramanian’s 48-study meta-analysis on canopy cooling.'
        : 'Compare their core findings: both S1 (2.1–3.4°C drop) and S2 (2.6°C mean drop) reinforce the same canopy cooling effect.',
    };
  }
  if (pair === 's2-s3') {
    const valid = proposed === 'corroborates';
    return {
      valid,
      expected: 'corroborates',
      feedback: valid
        ? 'Solid link: Lindqvist’s randomized green-roof trial corroborates Subramanian’s broader meta-analysis of green infrastructure cooling.'
        : 'Look at how they align: both S2 and S3 show measurable urban cooling from green infrastructure.',
    };
  }
  if (pair === 's1-s3') {
    const valid = proposed === 'corroborates';
    return {
      valid,
      expected: 'corroborates',
      feedback: valid
        ? 'Great connection: S1’s citywide thermal/health gains corroborate S3’s experimental evidence on green-roof cooling.'
        : 'Both S1 and S3 report strong cooling benefits—consider whether they reinforce each other rather than clash.',
    };
  }

  // S4 (Green Gentrification) complicates cooling consensus S1/S2/S3
  if (pair === 's1-s4' || pair === 's2-s4' || pair === 's3-s4') {
    const valid = proposed === 'complicates';
    return {
      valid,
      expected: 'complicates',
      feedback: valid
        ? 'Nuanced synthesis! Al-Mansoor accepts that green corridors cool streets, but complicates the policy picture with rent-driven displacement.'
        : 'Does S4 deny cooling? No—residents welcomed cooler streets, but rents jumped 29%. That adds nuance rather than flatly contradicting or simply corroborating.',
    };
  }

  // S6 (Drought & Water Survey) complicates cooling consensus S1/S2/S3
  if (pair === 's1-s6' || pair === 's2-s6' || pair === 's3-s6') {
    const valid = proposed === 'complicates';
    return {
      valid,
      expected: 'complicates',
      feedback: valid
        ? 'Sharp synthesis! Osei & Chen complicate broad canopy plans by showing arid-region water and maintenance trade-offs.'
        : 'Notice S6: 78% of residents still value shade, yet 61% oppose water-heavy species. That qualifies/complicates canopy expansion rather than disproving cooling.',
    };
  }

  // S4 <-> S6 corroborate each other as implementation/equity trade-offs
  if (pair === 's4-s6') {
    const valid = proposed === 'corroborates';
    return {
      valid,
      expected: 'corroborates',
      feedback: valid
        ? 'Insightful grouping: S4 (displacement) and S6 (water/maintenance burden) corroborate the need for community-centered green planning.'
        : 'Both S4 and S6 highlight real-world community trade-offs of green infrastructure—they reinforce a shared equity/implementation theme.',
    };
  }

  // S5 (Alvarez working paper claiming green roofs fail) contradicts S3, S2, S1
  if (pair === 's3-s5' || pair === 's2-s5' || pair === 's1-s5') {
    const valid = proposed === 'contradicts';
    return {
      valid,
      expected: 'contradicts',
      feedback: valid
        ? 'Excellent critical eye! Alvarez’s preprint directly contradicts the cooling consensus—yet its small 4-block, 12-story sensor flaw explains the mismatch.'
        : 'Read Alvarez’s conclusion: it claims green roofs "fail to cool cities and waste public funds," directly challenging the cooling evidence.',
    };
  }

  // S4 <-> S5 or S5 <-> S6: complicates (S5's sweeping dismissal clashes with nuanced community value of shade)
  if (pair === 's4-s5' || pair === 's5-s6') {
    const valid = proposed === 'contradicts' || proposed === 'complicates';
    return {
      valid,
      expected: 'complicates',
      feedback: valid
        ? 'Thoughtful link: Alvarez dismisses green infrastructure as ineffective, while this study notes residents value shade despite policy trade-offs.'
        : 'Compare their stances: S5 claims green infrastructure fails outright, whereas this study acknowledges shade benefits while weighing trade-offs.',
    };
  }

  return {
    valid: false,
    expected: 'complicates',
    feedback: 'Re-read both abstracts to compare their claims and limitations.',
  };
}

export function createInitialPillars(): ArgumentPillar[] {
  return [
    {
      id: 'pillar-cooling',
      number: 1,
      title: 'Empirical Cooling Foundation',
      subtitle: 'Converging high-rigor evidence',
      requirementText:
        'Tag S1, S2, and S3 accurately and link all three with Corroborates threads to solidify the Thermal Cooling Cluster.',
      thesisContribution:
        'Longitudinal 12-year city data (S1), a 48-study meta-analysis (S2), and randomized school-roof trials (S3) converge to prove that tree canopies and green roofs measurably reduce urban heat and heat-related ER visits.',
      supportingCodes: ['S1', 'S2', 'S3'],
      unlocked: false,
    },
    {
      id: 'pillar-nuance',
      number: 2,
      title: 'Equity & Climate Guardrails',
      subtitle: 'Avoiding confirmation bias',
      requirementText:
        'Tag S4 and S6 accurately and connect at least one with a Complicates thread to the cooling evidence (S1–S3).',
      thesisContribution:
        'Thermal benefits alone do not guarantee equitable policy: canopy programs must pair drought-tolerant native species (S6) with anti-displacement rent protections (S4) so cooling serves vulnerable residents.',
      supportingCodes: ['S4', 'S6'],
      unlocked: false,
    },
    {
      id: 'pillar-counter',
      number: 3,
      title: 'Counter-Evidence & Methodological Critique',
      subtitle: 'Evaluating source credibility',
      requirementText:
        'Tag S5 accurately (Case Study, Preliminary) and connect it with a Contradicts thread to S1, S2, or S3.',
      thesisContribution:
        'While a downtown preprint (S5) claims green roofs fail to cool pedestrians, its 4-block, non-peer-reviewed snapshot measured sidewalks 12 stories below the roofs—highlighting scale limits rather than refuting rooftop cooling.',
      supportingCodes: ['S5', 'S3'],
      unlocked: false,
    },
  ];
}

export const SYNTHESIZED_THESIS =
  'Converging longitudinal, experimental, and meta-analytic research demonstrates that urban tree canopies and green roofs substantially lower urban heat and emergency health risks (S1–S3); however, dismissing narrow counter-claims rooted in tall-building measurement limits (S5), cities must pair drought-adapted native planting (S6) with anti-displacement housing policy (S4) to deliver equitable climate resilience.';
