import type { EssayPrompt, SlotSpec } from './types';

export const TOTAL_EXAM_MINUTES = 40;
export const SPRINT_DURATION_SECONDS = 300; // 5-minute sprint
export const STARTING_REVISION_TOKENS = 3;
export const STARTING_BACKUP_TOKENS = 2;

export const SLOT_SPECS: SlotSpec[] = [
  {
    id: 'thesis',
    label: 'Thesis',
    shortLabel: 'THESIS',
    color: '#38bdf8',
    colorSoft: 'rgba(56, 189, 248, 0.16)',
    defaultMinutes: 5,
    minMinutes: 2,
    maxMinutes: 10,
    idealMin: 4,
    idealMax: 6,
  },
  {
    id: 'body1',
    label: 'Body Evidence 1',
    shortLabel: 'BODY 1',
    color: '#34d399',
    colorSoft: 'rgba(52, 211, 153, 0.16)',
    defaultMinutes: 11,
    minMinutes: 5,
    maxMinutes: 18,
    idealMin: 10,
    idealMax: 12,
  },
  {
    id: 'body2',
    label: 'Body Evidence 2',
    shortLabel: 'BODY 2',
    color: '#818cf8',
    colorSoft: 'rgba(129, 140, 248, 0.16)',
    defaultMinutes: 11,
    minMinutes: 5,
    maxMinutes: 18,
    idealMin: 10,
    idealMax: 12,
  },
  {
    id: 'counterclaim',
    label: 'Counterclaim',
    shortLabel: 'COUNTER',
    color: '#fbbf24',
    colorSoft: 'rgba(251, 191, 36, 0.16)',
    defaultMinutes: 9,
    minMinutes: 4,
    maxMinutes: 14,
    idealMin: 7,
    idealMax: 10,
  },
  {
    id: 'proofread',
    label: '3-Min Proofread',
    shortLabel: 'PROOFREAD',
    color: '#fb7185',
    colorSoft: 'rgba(251, 113, 133, 0.16)',
    defaultMinutes: 4,
    minMinutes: 1,
    maxMinutes: 8,
    idealMin: 3,
    idealMax: 5,
  },
];

export const ESSAY_PROMPTS: EssayPrompt[] = [
  {
    id: 'urban-transit',
    examTag: 'AP LANG · ARGUMENT',
    title: 'Car-Free Urban Corridors',
    promptText:
      'Many metropolitan planners propose converting downtown private-vehicle lanes into dedicated bus-rapid-transit and protected bike corridors. Argue a defensible position on whether cities should prioritize transit corridors over private car capacity.',
    cards: [
      {
        id: 'ut-t1',
        slotType: 'thesis',
        title: 'Nuanced Throughput Thesis',
        snippet:
          'Prioritizing dedicated transit corridors over private lanes accelerates commuter throughput and curbs emissions, provided cities pair reallocated streets with off-peak freight access.',
        improvedSnippet:
          'Reallocating downtown lanes to rapid transit and micro-mobility multiplies commuter throughput and cuts particulate emissions, provided cities safeguard off-peak freight and ADA curb access.',
        quality: 'strong',
        qualityNote: 'Defensible line of reasoning with a clear qualifier.',
        weakness: {
          id: 'w-ut-t1',
          label: 'Passive Claim',
          detail: 'Sharpen verb agency and name ADA accessibility in qualifier.',
          impact: 'MED',
          points: 45,
          fixedSummary: 'Active verb + precise ADA/freight scope locked in.',
        },
      },
      {
        id: 'ut-t2',
        slotType: 'thesis',
        title: 'Broad Opinion Thesis',
        snippet:
          'Public transit is good for cities and cars cause traffic, so downtown streets should probably have more buses and bikes.',
        improvedSnippet:
          'Public transit reduces congestion compared to private cars, so downtown streets should expand bus and bike lanes.',
        quality: 'weak',
        qualityNote: 'Vague claim lacks a structured line of reasoning.',
      },
      {
        id: 'ut-b1',
        slotType: 'body1',
        title: 'Lane-Capacity Metrics',
        snippet:
          'Source A demonstrates a single dedicated bus lane moves 4,200 commuters per hour versus 900 in single-occupancy sedans during peak rush.',
        improvedSnippet:
          'Source A proves a dedicated bus lane carries 4,200 riders/hr versus 900 in solo cars—establishing that lane conversion expands, rather than restricts, economic access.',
        quality: 'strong',
        qualityNote: 'Concrete quantitative evidence tied to throughput.',
        weakness: {
          id: 'w-ut-b1',
          label: 'Missing Warrant',
          detail: 'Connect the 4,200 riders/hr figure directly back to economic access.',
          impact: 'HIGH',
          points: 75,
          fixedSummary: 'Explicit warrant links throughput directly to downtown commerce.',
        },
      },
      {
        id: 'ut-b2',
        slotType: 'body2',
        title: 'Retail Foot-Traffic Study',
        snippet:
          'After 14th Street restricted private through-traffic, local storefront receipts rose 14% while bus speeds climbed 24% across six quarters.',
        improvedSnippet:
          'Furthermore, when 14th Street prioritized transit, storefront receipts rose 14% alongside 24% faster buses—rebutting fears of retail decline.',
        quality: 'strong',
        qualityNote: 'Empirical case study reinforcing real-world viability.',
        weakness: {
          id: 'w-ut-b2',
          label: 'Weak Transition',
          detail: 'Add a causal bridge from Body 1 capacity to retail vitality.',
          impact: 'MED',
          points: 50,
          fixedSummary: 'Causal transition bridges commuter capacity to merchant revenue.',
        },
      },
      {
        id: 'ut-b2-weak',
        slotType: 'body2',
        title: 'Personal Commute Anecdote',
        snippet:
          'Last summer I rode a bus downtown and it felt faster than parking, which shows most drivers would prefer bikes.',
        improvedSnippet:
          'Commuters who try rapid buses often prefer avoiding downtown parking fees.',
        quality: 'weak',
        qualityNote: 'Unsupported anecdote overgeneralizes to all drivers.',
      },
      {
        id: 'ut-c1',
        slotType: 'counterclaim',
        title: 'Suburban & Freight Concession',
        snippet:
          'Critics warn outer-ring commuters and delivery vans face longer detours; yet timed loading windows and park-and-ride hubs absorb 82% of displaced trips.',
        improvedSnippet:
          'Although suburban commuters and delivery fleets fear detours, timed off-peak loading windows and rail park-and-ride hubs absorb 82% of displaced trips without gridlock.',
        quality: 'strong',
        qualityNote: 'Acknowledges real constraint and refutes with concrete policy.',
        weakness: {
          id: 'w-ut-c1',
          label: 'Unsourced Stat',
          detail: 'Attribute the 82% mode-shift figure to Source C municipal audit.',
          impact: 'HIGH',
          points: 70,
          fixedSummary: 'Source C audit citation added to anchor rebuttal.',
        },
      },
      {
        id: 'ut-c2-weak',
        slotType: 'counterclaim',
        title: 'Dismissive Rebuttal',
        snippet:
          'Some people still like driving their cars, but they are simply wrong because climate change is more important.',
        improvedSnippet:
          'Drivers value convenience, yet environmental goals outweigh private lane demand.',
        quality: 'weak',
        qualityNote: 'Strawman dismissal weakens rhetorical credibility.',
      },
      {
        id: 'ut-p1',
        slotType: 'proofread',
        title: '3-Min Syntax & Rubric Sweep',
        snippet:
          'Verify thesis-to-topic alignment, tighten passive verbs, check Source A/C citations, and confirm concluding implication avoids mere summary.',
        improvedSnippet:
          'Final pass: verify thesis-topic echo, prune passive verbs, audit Source A/C citations, and sharpen closing policy implication.',
        quality: 'strong',
        qualityNote: 'Targeted high-yield proofreading checklist.',
        weakness: {
          id: 'w-ut-p1',
          label: 'Run-On Syntax',
          detail: 'Tighten closing checklist clause for crisp parallel structure.',
          impact: 'LOW',
          points: 30,
          fixedSummary: 'Parallel imperative checklist finalized.',
        },
      },
    ],
    backupQuotes: [
      {
        id: 'bq-ut-1',
        sourceTag: 'SRC D · METRO AUDIT',
        quote: 'Dedicated BRT corridors cut corridor crash rates by 31% and stabilized on-time reliability at 94%.',
        targetSlots: ['body1', 'body2', 'counterclaim'],
      },
      {
        id: 'bq-ut-2',
        sourceTag: 'SRC E · CHAMBER DATA',
        quote: 'Pedestrian-priority blocks generated $1.4M more annual sales tax per mile than adjacent arterial roads.',
        targetSlots: ['body1', 'body2', 'counterclaim'],
      },
      {
        id: 'bq-ut-3',
        sourceTag: 'SRC F · FREIGHT LOG',
        quote: 'Nighttime curb-reservation zones reduced commercial delivery idling by 41% across pilot districts.',
        targetSlots: ['body1', 'body2', 'counterclaim'],
      },
    ],
  },
  {
    id: 'algo-news',
    examTag: 'SAT · ANALYTICAL',
    title: 'Algorithmic News & Civic Literacy',
    promptText:
      'Engagement-ranked feeds now serve as the primary news gateway for a majority of young voters. Analyze whether algorithmic curation degrades civic literacy or can be redesigned to broaden informed public debate.',
    cards: [
      {
        id: 'an-t1',
        slotType: 'thesis',
        title: 'Incentive-Design Thesis',
        snippet:
          'Engagement-driven feeds erode civic literacy by rewarding outrage over context, yet transparent bridging-rank algorithms can restore cross-partisan exposure.',
        improvedSnippet:
          'Because engagement feeds monetize outrage over nuance, they erode civic literacy—requiring transparent bridging-rank defaults to restore cross-partisan debate.',
        quality: 'strong',
        qualityNote: 'Causal thesis linking platform incentives to a testable remedy.',
        weakness: {
          id: 'w-an-t1',
          label: 'Passive Claim',
          detail: 'Clarify the causal link between monetization and outrage.',
          impact: 'MED',
          points: 45,
          fixedSummary: 'Causal monetization link sharpened in thesis.',
        },
      },
      {
        id: 'an-t2',
        slotType: 'thesis',
        title: 'Generic Tech Thesis',
        snippet:
          'Social media has both pros and cons for news readers, so everyone should try to read more carefully online.',
        improvedSnippet:
          'Social media shapes news habits in mixed ways, making careful reading essential.',
        quality: 'weak',
        qualityNote: 'Fence-sitting claim avoids taking an analytical stance.',
      },
      {
        id: 'an-b1',
        slotType: 'body1',
        title: 'Retention vs. Verification Data',
        snippet:
          'Field experiments show emotionally charged headlines earn 2.6x higher reshare velocity than corrected policy explainers.',
        improvedSnippet:
          'Field experiments show outrage-framed headlines travel 2.6x faster than policy explainers, proving ranking weights structurally starve nuanced civic reporting.',
        quality: 'strong',
        qualityNote: 'Empirical contrast exposing structural amplification bias.',
        weakness: {
          id: 'w-an-b1',
          label: 'Missing Warrant',
          detail: 'Explain how reshare velocity alters newsroom editorial incentives.',
          impact: 'HIGH',
          points: 75,
          fixedSummary: 'Warrant ties velocity metrics to newsroom coverage shifts.',
        },
      },
      {
        id: 'an-b2',
        slotType: 'body2',
        title: 'Bridging-Rank Pilot Results',
        snippet:
          'Platforms testing consensus-weighted replies saw a 38% drop in partisan hostility without lowering weekly active readership.',
        improvedSnippet:
          'By contrast, pilots weighting cross-group consensus cut hostile replies 38% while preserving retention—demonstrating literacy and viability can coexist.',
        quality: 'strong',
        qualityNote: 'Shows actionable redesign evidence rather than fatalism.',
        weakness: {
          id: 'w-an-b2',
          label: 'Weak Transition',
          detail: 'Add contrastive pivot from outrage problem to redesign proof.',
          impact: 'MED',
          points: 50,
          fixedSummary: 'Contrastive pivot smoothly links diagnosis to solution.',
        },
      },
      {
        id: 'an-b2-weak',
        slotType: 'body2',
        title: 'Nostalgic Print Comparison',
        snippet:
          'In the past, newspapers were always completely objective and nobody argued about politics at dinner.',
        improvedSnippet:
          'Traditional print newspapers offered a shared civic baseline for readers.',
        quality: 'weak',
        qualityNote: 'Historically inaccurate romanticization weakens ethos.',
      },
      {
        id: 'an-c1',
        slotType: 'counterclaim',
        title: 'Self-Selection Counterargument',
        snippet:
          'Skeptics argue users self-select into partisan silos regardless of code; however, chronological-feed audits still reveal 29% wider source diversity.',
        improvedSnippet:
          'While skeptics note readers self-select into ideological silos, Stanford chronological-feed audits confirm removing engagement boosts widens source diversity by 29%.',
        quality: 'strong',
        qualityNote: 'Engages strongest counter-evidence with controlled audit data.',
        weakness: {
          id: 'w-an-c1',
          label: 'Unsourced Stat',
          detail: 'Cite the Stanford chronological-feed audit for the 29% figure.',
          impact: 'HIGH',
          points: 70,
          fixedSummary: 'Audit provenance anchored to substantiate rebuttal.',
        },
      },
      {
        id: 'an-c2-weak',
        slotType: 'counterclaim',
        title: 'Ban-All-Phones Rebuttal',
        snippet:
          'Some claim algorithms help discovery, so the only solution is banning smartphones for anyone under 25.',
        improvedSnippet:
          'Algorithms aid discovery, yet strict age limits remain debated.',
        quality: 'weak',
        qualityNote: 'Extreme policy leap disconnected from thesis.',
      },
      {
        id: 'an-p1',
        slotType: 'proofread',
        title: '3-Min Precision & Tone Check',
        snippet:
          'Eliminate loaded adjectives, verify data attribution in Body 1 and Counterclaim, and tighten concluding civic-design takeaway.',
        improvedSnippet:
          'Final pass: neutralize loaded phrasing, verify study citations, and ensure closing takeaway echoes bridging-rank thesis.',
        quality: 'strong',
        qualityNote: 'Preserves analytical objectivity and rubric alignment.',
        weakness: {
          id: 'w-an-p1',
          label: 'Run-On Syntax',
          detail: 'Streamline checklist verbs into crisp parallel items.',
          impact: 'LOW',
          points: 30,
          fixedSummary: 'Concise parallel proofreading checklist locked.',
        },
      },
    ],
    backupQuotes: [
      {
        id: 'bq-an-1',
        sourceTag: 'SRC D · PEW BRIEF',
        quote: 'Readers exposed to context-label prompts were 44% less likely to share unverified election claims.',
        targetSlots: ['body1', 'body2', 'counterclaim'],
      },
      {
        id: 'bq-an-2',
        sourceTag: 'SRC E · LAB STUDY',
        quote: 'Downranking high-anger keywords reduced affective polarization scores by 0.4 standard deviations in four weeks.',
        targetSlots: ['body1', 'body2', 'counterclaim'],
      },
      {
        id: 'bq-an-3',
        sourceTag: 'SRC F · NEWS AUDIT',
        quote: 'Local civic-budget explainers gained 61% higher completion rates when surfaced via topic-balance tabs.',
        targetSlots: ['body1', 'body2', 'counterclaim'],
      },
    ],
  },
  {
    id: 'right-to-repair',
    examTag: 'GED · EXTENDED RESPONSE',
    title: 'Right-to-Repair Electronics Mandate',
    promptText:
      'Lawmakers are debating whether electronics manufacturers must supply independent repair shops and consumers with official parts, manuals, and diagnostic tools. Evaluate the economic and environmental stakes and defend a clear stance.',
    cards: [
      {
        id: 'rr-t1',
        slotType: 'thesis',
        title: 'Lifecycle-Value Thesis',
        snippet:
          'Mandating right-to-repair access extends device lifespans and lowers household costs while curbing e-waste, as long as safety-critical batteries keep certification standards.',
        improvedSnippet:
          'Enacting right-to-repair laws cuts household replacement costs and toxic e-waste by extending device lifespans, provided high-voltage batteries retain safety certification.',
        quality: 'strong',
        qualityNote: 'Balances economic, environmental, and safety dimensions.',
        weakness: {
          id: 'w-rr-t1',
          label: 'Passive Claim',
          detail: 'Lead with stronger policy action verb and explicit cost-waste pairing.',
          impact: 'MED',
          points: 45,
          fixedSummary: 'Active thesis framing pairs household savings with e-waste cut.',
        },
      },
      {
        id: 'rr-t2',
        slotType: 'thesis',
        title: 'One-Sided Slogan Thesis',
        snippet:
          'Tech companies are greedy and phones break too fast, so every device should be free to fix forever.',
        improvedSnippet:
          'Repair restrictions raise consumer costs and shorten phone lifespans.',
        quality: 'weak',
        qualityNote: 'Inflammatory tone lacks realistic policy framing.',
      },
      {
        id: 'rr-b1',
        slotType: 'body1',
        title: 'E-Waste Lifecycle Impact',
        snippet:
          'Extending smartphone service life by just 18 months prevents 4.2 million metric tons of annual CO2-equivalent emissions.',
        improvedSnippet:
          'Extending smartphone lifespans by 18 months prevents 4.2M metric tons of CO2e yearly—making parts availability the fastest lever to curb consumer e-waste.',
        quality: 'strong',
        qualityNote: 'Quantifies environmental upside with clear causal mechanism.',
        weakness: {
          id: 'w-rr-b1',
          label: 'Missing Warrant',
          detail: 'Link the 18-month lifespan stat directly to independent parts access.',
          impact: 'HIGH',
          points: 75,
          fixedSummary: 'Warrant connects independent parts availability to emissions drop.',
        },
      },
      {
        id: 'rr-b2',
        slotType: 'body2',
        title: 'Household & Small-Shop Savings',
        snippet:
          'Independent repair competition lowered screen and battery replacement bills by 34% in states with parts-access laws.',
        improvedSnippet:
          'Beyond environmental gains, open parts competition slashed screen and battery repair bills by 34%, revitalizing neighborhood repair shops.',
        quality: 'strong',
        qualityNote: 'Direct economic evidence supporting consumers and local shops.',
        weakness: {
          id: 'w-rr-b2',
          label: 'Weak Transition',
          detail: 'Bridge from environmental impact in Body 1 to household economics.',
          impact: 'MED',
          points: 50,
          fixedSummary: 'Additive transition bridges ecology to consumer savings.',
        },
      },
      {
        id: 'rr-b2-weak',
        slotType: 'body2',
        title: 'Unverified Rumor Card',
        snippet:
          'Everyone online says companies secretly slow down old devices on purpose every September.',
        improvedSnippet:
          'Many consumers suspect software updates shorten older hardware lifespans.',
        quality: 'weak',
        qualityNote: 'Hearsay weakens formal evidentiary standards.',
      },
      {
        id: 'rr-c1',
        slotType: 'counterclaim',
        title: 'IP & Security Rebuttal',
        snippet:
          'Manufacturers warn open diagnostics risk trade secrets and malware; yet auto-industry OBD-II standards prove modular diagnostics protect IP safely.',
        improvedSnippet:
          'Though manufacturers warn open diagnostics risk IP leaks, three decades of automotive OBD-II standards prove standardized repair access protects security.',
        quality: 'strong',
        qualityNote: 'Powerful real-world analogy refuting industry objection.',
        weakness: {
          id: 'w-rr-c1',
          label: 'Unsourced Stat',
          detail: 'Anchor the OBD-II precedent with its 30-year regulatory track record.',
          impact: 'HIGH',
          points: 70,
          fixedSummary: '30-year automotive OBD-II regulatory precedent cited.',
        },
      },
      {
        id: 'rr-c2-weak',
        slotType: 'counterclaim',
        title: 'Off-Topic Counterclaim',
        snippet:
          'Some people prefer laptops over tablets, which shows electronics markets are complicated.',
        improvedSnippet:
          'Consumer hardware preferences vary widely across product categories.',
        quality: 'weak',
        qualityNote: 'Does not address the opposition’s actual argument.',
      },
      {
        id: 'rr-p1',
        slotType: 'proofread',
        title: '3-Min Clarity & Citation Pass',
        snippet:
          'Confirm thesis qualifier matches Counterclaim, check metric units (CO2e), and tighten sentence variety in conclusion.',
        improvedSnippet:
          'Final pass: align thesis qualifier with rebuttal, verify CO2e units, and polish concluding synthesis.',
        quality: 'strong',
        qualityNote: 'High-value final review for exam rubric mastery.',
        weakness: {
          id: 'w-rr-p1',
          label: 'Run-On Syntax',
          detail: 'Tighten final checklist wording for fast exam execution.',
          impact: 'LOW',
          points: 30,
          fixedSummary: 'Crisp three-point proofread sequence confirmed.',
        },
      },
    ],
    backupQuotes: [
      {
        id: 'bq-rr-1',
        sourceTag: 'SRC D · FTC REPORT',
        quote: 'The FTC found scant evidence that independent hardware repairs compromise consumer cybersecurity.',
        targetSlots: ['body1', 'body2', 'counterclaim'],
      },
      {
        id: 'bq-rr-2',
        sourceTag: 'SRC E · EPA BRIEF',
        quote: 'Over 78% of discarded consumer electronics remain repairable with sub-$40 modular components.',
        targetSlots: ['body1', 'body2', 'counterclaim'],
      },
      {
        id: 'bq-rr-3',
        sourceTag: 'SRC F · STATE AUDIT',
        quote: 'Mandatory parts-availability rules added 1,800 certified technician jobs across pilot counties in two years.',
        targetSlots: ['body1', 'body2', 'counterclaim'],
      },
    ],
  },
];
