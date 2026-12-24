import type { DialCategoryDef, RoomDef, UpgradeDef } from '../types';

export const GREEN_ZONE_MIN = 65;
export const DROWSY_COMP_THRESHOLD = 44;
export const TOTAL_SEATS = 24;

export const DIAL_CATEGORIES: DialCategoryDef[] = [
  {
    key: 'jargon',
    title: 'Jargon Density',
    options: [
      { id: 'low', label: 'Low (Everyday)', shortLabel: 'Low' },
      { id: 'balanced', label: 'Balanced (Executive)', shortLabel: 'Balanced' },
      { id: 'high', label: 'High (Technical)', shortLabel: 'High' },
    ],
  },
  {
    key: 'signposts',
    title: 'Visual Signposts',
    options: [
      { id: 'minimal', label: 'Minimal Slides', shortLabel: 'Minimal' },
      { id: 'roadmap', label: 'Clear Roadmap', shortLabel: 'Roadmap' },
      { id: 'interactive', label: 'Interactive Callouts', shortLabel: 'Interactive' },
    ],
  },
  {
    key: 'hook',
    title: 'Opening Hook',
    options: [
      { id: 'data_shock', label: 'Data Shock', shortLabel: 'Data Shock' },
      { id: 'story_analogy', label: 'Story Analogy', shortLabel: 'Analogy' },
      { id: 'live_demo', label: 'Live Demo', shortLabel: 'Live Demo' },
    ],
  },
  {
    key: 'evidence',
    title: 'Evidence Type',
    options: [
      { id: 'benchmarks', label: 'Benchmarks & Specs', shortLabel: 'Benchmarks' },
      { id: 'budget_roi', label: 'Budget & ROI', shortLabel: 'Budget/ROI' },
      { id: 'real_world', label: 'Real-World Impact', shortLabel: 'Impact' },
    ],
  },
];

export const UPGRADES: UpgradeDef[] = [
  {
    id: 'stage_charisma',
    name: 'Stage Charisma',
    description: '+25% Opening Hook boost & start every room with +8 Engagement.',
    cost: 100,
  },
  {
    id: 'laser_pointer',
    name: 'Laser Pointer',
    description: '+30% Visual Signpost clarity & 25% slower Comprehension decay.',
    cost: 120,
  },
  {
    id: 'quick_wit',
    name: 'Quick Wit',
    description: '+3.5s Heckler timer & +50% meter and point bonus on witty pivots.',
    cost: 110,
  },
];

export const ROOMS: RoomDef[] = [
  {
    id: 'engineering_panel',
    index: 0,
    name: 'Technical Engineering Panel',
    shortName: 'Engineering Panel',
    briefing:
      'IEEE-level grid engineers. They expect High Jargon, rigorous Benchmarks & Specs, a sharp Data Shock hook, and structured Signposts. Oversimplified analogies bore them.',
    durationSec: 38,
    accentColor: 0x38bdf8,
    matrix: {
      jargon: {
        low: { eng: -0.75, comp: 0.35 },
        balanced: { eng: 0.15, comp: 0.45 },
        high: { eng: 0.95, comp: 0.85 },
      },
      signposts: {
        minimal: { eng: -0.35, comp: -0.65 },
        roadmap: { eng: 0.65, comp: 0.9 },
        interactive: { eng: 0.55, comp: 0.6 },
      },
      hook: {
        data_shock: { eng: 0.95, comp: 0.7 },
        story_analogy: { eng: -0.65, comp: 0.1 },
        live_demo: { eng: 0.55, comp: 0.5 },
      },
      evidence: {
        benchmarks: { eng: 1.0, comp: 0.95 },
        budget_roi: { eng: -0.15, comp: 0.2 },
        real_world: { eng: -0.45, comp: 0.15 },
      },
    },
    segments: [
      {
        name: 'Opening Hook',
        callout: 'OPENING: Hook the engineers with hard performance numbers!',
        durationRatio: 0.25,
        dialWeights: { jargon: 0.8, signposts: 0.7, hook: 1.6, evidence: 0.9 },
      },
      {
        name: 'System Architecture',
        callout: 'ARCHITECTURE: Ramp technical precision & clear roadmap signposts.',
        durationRatio: 0.28,
        dialWeights: { jargon: 1.4, signposts: 1.3, hook: 0.6, evidence: 1.0 },
      },
      {
        name: 'Benchmark Deep-Dive',
        callout: 'BENCHMARKS: Prove thermal efficiency with rigorous specs!',
        durationRatio: 0.27,
        dialWeights: { jargon: 1.2, signposts: 1.0, hook: 0.5, evidence: 1.6 },
      },
      {
        name: 'Closing Synthesis',
        callout: 'CLOSING: Lock in interactive callouts & live hardware proof!',
        durationRatio: 0.2,
        dialWeights: { jargon: 1.0, signposts: 1.2, hook: 1.0, evidence: 1.1 },
        bonusPreference: { hook: 'live_demo', signposts: 'interactive' },
      },
    ],
    hecklers: [
      {
        id: 'eng_h1',
        speaker: 'Dr. Patel (Front Row)',
        question: '"Your cycle-life curve ignores inverter switching losses at peak load!"',
        choices: [
          {
            text: '"Great catch—Slide 14 isolates 98.4% SiC inverter efficiency under 2C surge."',
            quality: 'best',
            feedback: 'Panel nods approvingly! Rigor respected.',
          },
          {
            text: '"Think of the battery like a marathon runner pacing its breath!"',
            quality: 'miss',
            feedback: 'Engineers groan at the vague metaphor.',
          },
          {
            text: '"We will email the full loss appendix right after this session."',
            quality: 'ok',
            feedback: 'Polite dodge—keeps the room steady.',
          },
        ],
      },
      {
        id: 'eng_h2',
        speaker: 'Lead Grid Architect',
        question: '"How does your thermal runaway containment hold up against UL 9540A?"',
        choices: [
          {
            text: '"Zero cell-to-cell propagation across 12 burn tests—metrics are on the callout."',
            quality: 'best',
            feedback: 'Crisp benchmark data wins over the room!',
          },
          {
            text: '"Our safety team feels very confident about the neighborhood rollout."',
            quality: 'miss',
            feedback: 'Too hand-wavy for a technical review!',
          },
          {
            text: '"It meets current municipal fire codes with room to spare."',
            quality: 'ok',
            feedback: 'Acceptable, though they wanted test numbers.',
          },
        ],
      },
    ],
  },
  {
    id: 'city_council',
    index: 1,
    name: 'City-Council Budget Committee',
    shortName: 'City Budget Council',
    briefing:
      'Municipal lawmakers deciding public funding. Use Balanced Jargon, a Clear Roadmap, and Budget & ROI evidence. Deep technical minutiae will confuse them fast!',
    durationSec: 40,
    accentColor: 0x818cf8,
    matrix: {
      jargon: {
        low: { eng: 0.25, comp: 0.65 },
        balanced: { eng: 0.9, comp: 0.95 },
        high: { eng: -0.5, comp: -0.95 },
      },
      signposts: {
        minimal: { eng: -0.45, comp: -0.7 },
        roadmap: { eng: 0.9, comp: 0.95 },
        interactive: { eng: 0.45, comp: 0.5 },
      },
      hook: {
        data_shock: { eng: 0.7, comp: 0.55 },
        story_analogy: { eng: 0.85, comp: 0.85 },
        live_demo: { eng: 0.3, comp: 0.25 },
      },
      evidence: {
        benchmarks: { eng: -0.4, comp: -0.7 },
        budget_roi: { eng: 1.0, comp: 0.95 },
        real_world: { eng: 0.55, comp: 0.6 },
      },
    },
    segments: [
      {
        name: 'Executive Framing',
        callout: 'FRAMING: Open with a relatable civic story or outage cost shock!',
        durationRatio: 0.25,
        dialWeights: { jargon: 1.0, signposts: 0.9, hook: 1.5, evidence: 0.8 },
      },
      {
        name: 'Fiscal Cost-Benefit',
        callout: 'BUDGET REVIEW: Highlight Budget & ROI with a Clear Roadmap.',
        durationRatio: 0.3,
        dialWeights: { jargon: 1.1, signposts: 1.3, hook: 0.6, evidence: 1.7 },
      },
      {
        name: 'District Rollout Plan',
        callout: 'ROLLOUT: Keep jargon Balanced—avoid dense engineering acronyms!',
        durationRatio: 0.25,
        dialWeights: { jargon: 1.5, signposts: 1.2, hook: 0.7, evidence: 1.1 },
        bonusPreference: { evidence: 'real_world' },
      },
      {
        name: 'Vote Recommendation',
        callout: 'FINAL PITCH: Tie ROI back to clear taxpayer milestones!',
        durationRatio: 0.2,
        dialWeights: { jargon: 1.0, signposts: 1.1, hook: 0.9, evidence: 1.4 },
      },
    ],
    hecklers: [
      {
        id: 'council_h1',
        speaker: 'Councilmember Reyes',
        question: '"Why should taxpayers fund battery packs when potholes need paving now?"',
        choices: [
          {
            text: '"Peak-shaving saves $2.4M/year in utility fees—enough to pave 18 extra miles."',
            quality: 'best',
            feedback: 'Brilliant ROI pivot! Council nods along.',
          },
          {
            text: '"Because lithium-iron-phosphate cathode stoichiometry lowers impedance!"',
            quality: 'miss',
            feedback: 'Eyes glaze over—way too much jargon!',
          },
          {
            text: '"This grant comes from a separate federal clean-energy line item."',
            quality: 'ok',
            feedback: 'Solid fiscal clarification.',
          },
        ],
      },
      {
        id: 'council_h2',
        speaker: 'Budget Chair Vance',
        question: '"What happens if the vendor folds three years into a ten-year bond?"',
        choices: [
          {
            text: '"Our modular open-standard spec lets any certified contractor swap units under warranty."',
            quality: 'best',
            feedback: 'Risk neutralized with plain executive clarity!',
          },
          {
            text: '"Let me pull up our 40-page thermodynamic failure tree!"',
            quality: 'miss',
            feedback: 'Committee loses the thread completely.',
          },
          {
            text: '"We included a 15% contingency reserve in Phase 2."',
            quality: 'ok',
            feedback: 'Prudent, keeps the committee calm.',
          },
        ],
      },
    ],
  },
  {
    id: 'high_school_assembly',
    index: 2,
    name: 'High-School Assembly',
    shortName: 'High-School Assembly',
    briefing:
      '400 energetic students! They thrive on Low Jargon, Live Demos or Story Analogies, Interactive Callouts, and Real-World Impact. Dry spreadsheets put them right to sleep!',
    durationSec: 40,
    accentColor: 0x34d399,
    matrix: {
      jargon: {
        low: { eng: 0.95, comp: 0.95 },
        balanced: { eng: 0.15, comp: 0.35 },
        high: { eng: -0.85, comp: -1.0 },
      },
      signposts: {
        minimal: { eng: -0.6, comp: -0.6 },
        roadmap: { eng: 0.35, comp: 0.55 },
        interactive: { eng: 1.0, comp: 0.95 },
      },
      hook: {
        data_shock: { eng: -0.15, comp: 0.15 },
        story_analogy: { eng: 0.8, comp: 0.9 },
        live_demo: { eng: 1.0, comp: 0.85 },
      },
      evidence: {
        benchmarks: { eng: -0.7, comp: -0.8 },
        budget_roi: { eng: -0.8, comp: -0.55 },
        real_world: { eng: 1.0, comp: 0.95 },
      },
    },
    segments: [
      {
        name: 'Attention Grabber',
        callout: 'STAGE SPARK: Grab their attention with a Live Demo & Low Jargon!',
        durationRatio: 0.25,
        dialWeights: { jargon: 1.1, signposts: 0.9, hook: 1.7, evidence: 0.8 },
      },
      {
        name: 'How It Works',
        callout: 'STORY TIME: Use a Story Analogy & Interactive Callouts!',
        durationRatio: 0.25,
        dialWeights: { jargon: 1.5, signposts: 1.4, hook: 1.1, evidence: 0.9 },
        bonusPreference: { hook: 'story_analogy' },
      },
      {
        name: 'Live Demo Moment',
        callout: 'LIVE DEMO: Show Real-World Impact—keep those spreadsheets away!',
        durationRatio: 0.3,
        dialWeights: { jargon: 1.1, signposts: 1.2, hook: 1.3, evidence: 1.5 },
        bonusPreference: { hook: 'live_demo' },
      },
      {
        name: 'Future Careers',
        callout: 'FINALE: Inspire the bleachers with Real-World Impact!',
        durationRatio: 0.2,
        dialWeights: { jargon: 1.0, signposts: 1.1, hook: 1.0, evidence: 1.5 },
      },
    ],
    hecklers: [
      {
        id: 'hs_h1',
        speaker: 'Bleacher Heckler',
        question: '"Wait—is this gonna be on the AP Physics test, or do we actually see sparks?"',
        choices: [
          {
            text: '"No quiz—watch this pocket micro-grid power the gym soundboard right now!"',
            quality: 'best',
            feedback: 'The bleachers erupt in cheers!',
          },
          {
            text: '"Please silence your phones and copy the kilowatt amortization table."',
            quality: 'miss',
            feedback: 'Instant yawns ripple across the gym.',
          },
          {
            text: '"Only if your teacher offers extra credit for clean energy!"',
            quality: 'ok',
            feedback: 'Gets a few laughs and keeps them listening.',
          },
        ],
      },
      {
        id: 'hs_h2',
        speaker: 'Robotics Club Captain',
        question: '"Can a neighborhood micro-grid keep Wi-Fi and gaming servers up during a storm?"',
        choices: [
          {
            text: '"Zero lag—it switches in 4 milliseconds, faster than a single game frame!"',
            quality: 'best',
            feedback: 'Crowd loves the gaming-frame comparison!',
          },
          {
            text: '"It stabilizes 60Hz reactive power via synchronous phase-locked loops."',
            quality: 'miss',
            feedback: 'Way too technical—half the row tunes out.',
          },
          {
            text: '"Yep, routers and lights stay right on during blackouts."',
            quality: 'ok',
            feedback: 'Clear and relatable answer.',
          },
        ],
      },
    ],
  },
];
