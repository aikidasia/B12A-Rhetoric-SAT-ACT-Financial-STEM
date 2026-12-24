import type { TimelineSegment } from '../types';

export const TOTAL_DURATION_SEC = 60;

export const SEGMENTS: TimelineSegment[] = [
  {
    id: 'seg1',
    index: 0,
    startSec: 0,
    endSec: 12,
    title: '1. The Launch Pitch',
    isManipulative: false,
    manipulationType: 'Neutral Baseline',
    flagExplanation: '',
    cleanExplanation:
      'Balanced Intro: Straightforward product description, clear office visuals, and calm documentary music. No manipulative juxtaposition here—keep auditing!',
    script: {
      original: {
        label: 'Factual Product Intro',
        shortLabel: 'Neutral Intro',
        transcript:
          'Meet Lumina AI, a new desktop assistant built by Vanguard Labs for drafting documents and managing calendars.',
        toneTag: 'OBJECTIVE',
        biased: false,
        biasWeight: 0,
      },
      balanced: {
        label: 'Factual Product Intro',
        shortLabel: 'Neutral Intro',
        transcript:
          'Meet Lumina AI, a new desktop assistant built by Vanguard Labs for drafting documents and managing calendars.',
        toneTag: 'OBJECTIVE',
        biased: false,
        biasWeight: 0,
      },
    },
    visual: {
      original: {
        label: 'Clean Interface Overview',
        shortLabel: 'Office Overview',
        imagePath: 'assets/scenes/seg1_intro.png',
        overlayType: 'intro_hud',
        captionTag: 'PRODUCT OVERVIEW',
        biased: false,
        biasWeight: 0,
      },
      balanced: {
        label: 'Clean Interface Overview',
        shortLabel: 'Office Overview',
        imagePath: 'assets/scenes/seg1_intro.png',
        overlayType: 'intro_hud',
        captionTag: 'PRODUCT OVERVIEW',
        biased: false,
        biasWeight: 0,
      },
    },
    music: {
      original: {
        label: 'Neutral Documentary Pulse',
        shortLabel: 'Neutral 92 BPM',
        mood: 'neutral',
        bpm: 92,
        waveColor: '#34d399',
        biased: false,
        biasWeight: 0,
      },
      balanced: {
        label: 'Neutral Documentary Pulse',
        shortLabel: 'Neutral 92 BPM',
        mood: 'neutral',
        bpm: 92,
        waveColor: '#34d399',
        biased: false,
        biasWeight: 0,
      },
    },
  },
  {
    id: 'seg2',
    index: 1,
    startSec: 12,
    endSec: 24,
    title: '2. "Instant" Performance',
    isManipulative: true,
    manipulationType: 'Speed Masking',
    flagExplanation:
      'MANIPULATION DETECTED — Pacing & Audio Masking: Hyper-upbeat 132 BPM synth and 4× speed-ramped jump cuts conceal 18-second loading delays and software crashes.',
    cleanExplanation: '',
    script: {
      original: {
        label: 'Hyperbolic Speed Claim',
        shortLabel: '"Zero Waiting!"',
        transcript:
          'Lumina AI responds in the blink of an eye—zero waiting, zero friction, every single time!',
        toneTag: 'HYPE SPIN',
        biased: true,
        biasWeight: 7,
      },
      balanced: {
        label: 'Verified Lab Benchmark',
        shortLabel: '18s Avg + Crashes',
        transcript:
          'In independent lab tests, Lumina AI averaged 18 seconds per prompt and crashed twice during heavy drafting.',
        toneTag: 'VERIFIED',
        biased: false,
        biasWeight: 0,
      },
    },
    visual: {
      original: {
        label: '4× Speed-Ramp Cropped Cut',
        shortLabel: '4× Fast-Forward',
        imagePath: 'assets/scenes/seg2_biased.png',
        overlayType: 'fast_forward_mask',
        captionTag: 'SPEED-RAMPED 400%',
        biased: true,
        biasWeight: 8,
      },
      balanced: {
        label: 'Uncropped Lab Capture',
        shortLabel: 'Real Load & Crash',
        imagePath: 'assets/scenes/seg2_honest.png',
        overlayType: 'honest_crash_lab',
        captionTag: 'UNEDITED TEST FOOTAGE',
        biased: false,
        biasWeight: 0,
      },
    },
    music: {
      original: {
        label: 'Upbeat Commercial Synth',
        shortLabel: 'Upbeat 132 BPM',
        mood: 'upbeat',
        bpm: 132,
        waveColor: '#fb7185',
        biased: true,
        biasWeight: 7,
      },
      balanced: {
        label: 'Neutral Documentary Score',
        shortLabel: 'Neutral 92 BPM',
        mood: 'neutral',
        bpm: 92,
        waveColor: '#34d399',
        biased: false,
        biasWeight: 0,
      },
    },
  },
  {
    id: 'seg3',
    index: 2,
    startSec: 24,
    endSec: 36,
    title: '3. The Email Scare',
    isManipulative: true,
    manipulationType: 'Fear Framing',
    flagExplanation:
      'MANIPULATION DETECTED — Ominous Score Over Neutral Data: A horror-style drone, ticking clock, and crimson lighting turn an ordinary workplace statistic into artificial dread.',
    cleanExplanation: '',
    script: {
      original: {
        label: 'Alarmist Urgency Framing',
        shortLabel: 'Panic Framing',
        transcript:
          'Every single day, unprotected teams bleed 42 precious minutes trapped inside endless routine emails!',
        toneTag: 'FEAR APPEAL',
        biased: true,
        biasWeight: 6,
      },
      balanced: {
        label: 'Contextualized Statistic',
        shortLabel: 'Neutral Context',
        transcript:
          'Office workers average 42 minutes daily on email—a routine task most teams already manage with built-in filters.',
        toneTag: 'VERIFIED',
        biased: false,
        biasWeight: 0,
      },
    },
    visual: {
      original: {
        label: 'Crimson-Tinted Alarm Chart',
        shortLabel: 'Red Alert Visual',
        imagePath: 'assets/scenes/seg3_biased.png',
        overlayType: 'ominous_chart',
        captionTag: 'DRAMATIC GRADING',
        biased: true,
        biasWeight: 7,
      },
      balanced: {
        label: 'Daylight Neutral Graphic',
        shortLabel: 'Clean Data Chart',
        imagePath: 'assets/scenes/seg3_honest.png',
        overlayType: 'clean_chart',
        captionTag: 'NEUTRAL INFOGRAPHIC',
        biased: false,
        biasWeight: 0,
      },
    },
    music: {
      original: {
        label: 'Ominous Thriller Drone',
        shortLabel: 'Ominous Drone',
        mood: 'ominous',
        bpm: 64,
        waveColor: '#f97316',
        biased: true,
        biasWeight: 8,
      },
      balanced: {
        label: 'Neutral Documentary Score',
        shortLabel: 'Neutral 92 BPM',
        mood: 'neutral',
        bpm: 92,
        waveColor: '#34d399',
        biased: false,
        biasWeight: 0,
      },
    },
  },
  {
    id: 'seg4',
    index: 3,
    startSec: 36,
    endSec: 48,
    title: '4. "98% Love It"',
    isManipulative: true,
    manipulationType: 'Buried Disclaimer',
    flagExplanation:
      'MANIPULATION DETECTED — Cherry-Picked Praise & Micro Fine Print: Glowing studio lighting and upbeat music distract from unreadable 4px fine print admitting only 12 paid internal testers were polled.',
    cleanExplanation: '',
    script: {
      original: {
        label: 'Unqualified 98% Stat',
        shortLabel: '"98% Transformed!"',
        transcript:
          'Ninety-eight percent of users say Lumina AI completely transformed their workday from day one!',
        toneTag: 'CHERRY-PICKED',
        biased: true,
        biasWeight: 7,
      },
      balanced: {
        label: 'Full Sample Disclosure',
        shortLabel: 'n=12 Paid Testers',
        transcript:
          'The 98% quote came from 12 paid internal testers; across 340 public beta users, satisfaction was mixed at 61%.',
        toneTag: 'VERIFIED',
        biased: false,
        biasWeight: 0,
      },
    },
    visual: {
      original: {
        label: 'Staged Set + Micro Fine Print',
        shortLabel: 'Hidden Fine Print',
        imagePath: 'assets/scenes/seg4_biased.png',
        overlayType: 'staged_testimonial',
        captionTag: 'STAGED TESTIMONIAL',
        biased: true,
        biasWeight: 8,
      },
      balanced: {
        label: 'Readable Survey Breakdown',
        shortLabel: 'Clear Survey Data',
        imagePath: 'assets/scenes/seg4_honest.png',
        overlayType: 'survey_breakdown',
        captionTag: 'SOURCE TRANSPARENCY',
        biased: false,
        biasWeight: 0,
      },
    },
    music: {
      original: {
        label: 'Upbeat Corporate Swell',
        shortLabel: 'Upbeat Swell',
        mood: 'upbeat',
        bpm: 132,
        waveColor: '#fb7185',
        biased: true,
        biasWeight: 6,
      },
      balanced: {
        label: 'Neutral Documentary Score',
        shortLabel: 'Neutral 92 BPM',
        mood: 'neutral',
        bpm: 92,
        waveColor: '#34d399',
        biased: false,
        biasWeight: 0,
      },
    },
  },
  {
    id: 'seg5',
    index: 4,
    startSec: 48,
    endSec: 60,
    title: '5. The Urgency Close',
    isManipulative: true,
    manipulationType: 'FOMO Omission',
    flagExplanation:
      'MANIPULATION DETECTED — Artificial Urgency & Omitted Trade-offs: Rising hype music and FOMO narration rush viewers past the $29/month subscription and cloud data-sharing policy.',
    cleanExplanation: '',
    script: {
      original: {
        label: 'FOMO Countdown Pitch',
        shortLabel: '"Act Now Free!"',
        transcript:
          'Join the future today—download Lumina AI free before your team falls behind forever!',
        toneTag: 'FOMO HYPE',
        biased: true,
        biasWeight: 7,
      },
      balanced: {
        label: 'Pricing & Privacy Disclosure',
        shortLabel: '$29/mo + Cloud',
        transcript:
          'Lumina AI includes a 7-day trial before a $29 monthly fee, and uploads draft documents to Vanguard cloud servers.',
        toneTag: 'VERIFIED',
        biased: false,
        biasWeight: 0,
      },
    },
    visual: {
      original: {
        label: 'Keynote Hype + Fake Timer',
        shortLabel: 'Hype Countdown',
        imagePath: 'assets/scenes/seg5_biased.png',
        overlayType: 'fomo_countdown',
        captionTag: 'URGENCY BANNER',
        biased: true,
        biasWeight: 7,
      },
      balanced: {
        label: 'Clear Terms & Pricing Card',
        shortLabel: 'Full Terms Card',
        imagePath: 'assets/scenes/seg5_honest.png',
        overlayType: 'terms_pricing',
        captionTag: 'PRICING & PRIVACY',
        biased: false,
        biasWeight: 0,
      },
    },
    music: {
      original: {
        label: 'Upbeat Hype Crescendo',
        shortLabel: 'Hype Finale',
        mood: 'upbeat',
        bpm: 132,
        waveColor: '#fb7185',
        biased: true,
        biasWeight: 6,
      },
      balanced: {
        label: 'Neutral Documentary Outro',
        shortLabel: 'Neutral 92 BPM',
        mood: 'neutral',
        bpm: 92,
        waveColor: '#34d399',
        biased: false,
        biasWeight: 0,
      },
    },
  },
];

export const TOTAL_MANIPULATIONS = SEGMENTS.filter((s) => s.isManipulative).length;
export const TOTAL_BIAS_WEIGHT = SEGMENTS.reduce(
  (acc, s) =>
    acc +
    s.script.original.biasWeight +
    s.visual.original.biasWeight +
    s.music.original.biasWeight,
  0
);
