import type { RoundData } from '../types';

export const ROUNDS: RoundData[] = [
  {
    number: 1,
    title: 'The Academic Desk',
    subtitle: 'Distinguish formal-appropriate metaphors from literal translations and casual slang.',
    timeLimitSeconds: 75,
    cards: [
      {
        id: 'shed_light',
        idiom: 'Shed light on',
        register: 'formal',
        registerLabel: 'Formal / Academic',
        illustration: 'illus_lantern',
        internationalOrigin: 'French',
        internationalEquiv: '« Faire la lumière sur » — clarify hidden facts',
        meaningHint: 'Clarify or reveal new understanding',
        trapFeedback: '"Shed light on" means to clarify a complex issue — check what the scenario is actually describing.'
      },
      {
        id: 'spill_tea',
        idiom: 'Spill the tea',
        register: 'slang',
        registerLabel: 'Casual Slang',
        illustration: 'illus_teacup',
        internationalOrigin: 'Colloquial Trap',
        internationalEquiv: 'Informal gossip slang — weakens academic prose',
        meaningHint: 'Share juicy gossip casually',
        trapFeedback: 'Register mismatch! "Spill the tea" is casual gossip slang and undermines a formal essay or analysis.'
      },
      {
        id: 'double_edged',
        idiom: 'A double-edged sword',
        register: 'formal',
        registerLabel: 'Formal / Academic',
        illustration: 'illus_scales',
        internationalOrigin: 'Mandarin',
        internationalEquiv: '« 双刃剑 » (Shuāng rèn jiàn) — both benefit and risk',
        meaningHint: 'Has both favorable and harmful consequences',
        trapFeedback: '"A double-edged sword" describes something with both benefits and drawbacks — try another match.'
      },
      {
        id: 'bridge_gap',
        idiom: 'Bridge the gap',
        register: 'formal',
        registerLabel: 'Formal / Academic',
        illustration: 'illus_bridge',
        internationalOrigin: 'Spanish',
        internationalEquiv: '« Tender un puente » — connect divided groups',
        meaningHint: 'Reduce the divide between two sides',
        trapFeedback: '"Bridge the gap" means connecting two separated groups or ideas — re-read the scenario carefully.'
      }
    ],
    slips: [
      {
        id: 'r1_s1',
        contextTag: 'Academic Essay',
        targetRegister: 'formal',
        targetRegisterLabel: 'Needs Formal',
        promptText: 'In a history paper, you want to say the newly archived letters "clarify and reveal" why the treaty stalled.',
        literalTrapNote: 'Avoid slang like "gossiping" — keep scholarly tone.',
        correctCardId: 'shed_light',
        specificWrongFeedback: {
          spill_tea: 'Register trap! "Spill the tea" is casual slang for gossip — an academic history paper needs "Shed light on".'
        },
        successFeedback: 'Spot on! "Shed light on" carries formal precision and mirrors French « faire la lumière sur ».'
      },
      {
        id: 'r1_s2',
        contextTag: 'Literal-Translation Trap (ZH)',
        targetRegister: 'formal',
        targetRegisterLabel: 'Needs Formal',
        promptText: 'A draft argues that rapid automation is "a blade with two sharp sides," boosting output while displacing workers.',
        literalTrapNote: 'Literal from Mandarin « 双刃剑 » — pick the natural English idiom.',
        correctCardId: 'double_edged',
        successFeedback: 'Natural bridge! "A double-edged sword" is the exact formal English equivalent of « 双刃剑 ».'
      },
      {
        id: 'r1_s3',
        contextTag: 'Policy Brief',
        targetRegister: 'formal',
        targetRegisterLabel: 'Needs Formal',
        promptText: 'Your editorial recommends bilingual workshops to "close the wide distance" between local clinics and immigrant families.',
        correctCardId: 'bridge_gap',
        successFeedback: 'Well edited! "Bridge the gap" conveys constructive connection in formal policy writing.'
      }
    ]
  },
  {
    number: 2,
    title: 'Cross-Cultural Bridges',
    subtitle: 'Translate international proverbs into natural English without falling for slang.',
    timeLimitSeconds: 70,
    cards: [
      {
        id: 'tip_iceberg',
        idiom: 'Tip of the iceberg',
        register: 'formal',
        registerLabel: 'Formal / Academic',
        illustration: 'illus_mountain',
        internationalOrigin: 'Japanese',
        internationalEquiv: '« 氷山の一角 » (Hyōzan no ikkaku) — tiny visible part',
        meaningHint: 'Small visible sign of a much larger issue',
        trapFeedback: '"Tip of the iceberg" points to a small visible symptom of a much bigger hidden problem.'
      },
      {
        id: 'rome_day',
        idiom: "Rome wasn't built in a day",
        register: 'conversational',
        registerLabel: 'Conversational',
        illustration: 'illus_hourglass',
        internationalOrigin: 'Mandarin',
        internationalEquiv: '« 冰冻三尺，非一日之寒 » — deep results take time',
        meaningHint: 'Great achievements require patient effort',
        trapFeedback: '"Rome wasn\'t built in a day" counsels patience for long-term work — check the scenario context.'
      },
      {
        id: 'read_lines',
        idiom: 'Read between the lines',
        register: 'formal',
        registerLabel: 'Formal / Academic',
        illustration: 'illus_quill',
        internationalOrigin: 'Japanese',
        internationalEquiv: '« 行間を読む » (Gyōkan o yomu) — infer unstated meaning',
        meaningHint: 'Detect implied meaning beyond literal words',
        trapFeedback: '"Read between the lines" means inferring unspoken intent — match it to an implied-meaning scenario.'
      },
      {
        id: 'totally_bombed',
        idiom: 'Totally bombed',
        register: 'slang',
        registerLabel: 'Casual Slang',
        illustration: 'illus_teacup',
        internationalOrigin: 'Colloquial Trap',
        internationalEquiv: 'Overly casual slang — inappropriate in interviews',
        meaningHint: 'Failed dramatically (slang)',
        trapFeedback: 'Too casual! "Totally bombed" is informal slang and sounds unprofessional in essays or interviews.'
      }
    ],
    slips: [
      {
        id: 'r2_s1',
        contextTag: 'Environmental Essay',
        targetRegister: 'formal',
        targetRegisterLabel: 'Needs Formal',
        promptText: 'Reported coastal flooding is only "one corner of the ice mountain"; deeper aquifer loss remains unmeasured.',
        literalTrapNote: 'Literal from Japanese « 氷山の一角 » — smooth into English.',
        correctCardId: 'tip_iceberg',
        successFeedback: 'Crisp translation! "Tip of the iceberg" seamlessly bridges Japanese « 氷山の一角 ».'
      },
      {
        id: 'r2_s2',
        contextTag: 'Literary Analysis',
        targetRegister: 'formal',
        targetRegisterLabel: 'Needs Formal',
        promptText: 'To understand the narrator\'s quiet irony, readers must "read the empty spaces between printed rows."',
        literalTrapNote: 'Literal from « 行間を読む » — use the standard English idiom.',
        correctCardId: 'read_lines',
        successFeedback: 'Sharp nuance! "Read between the lines" captures implied subtext cleanly.'
      },
      {
        id: 'r2_s3',
        contextTag: 'Scholarship Interview',
        targetRegister: 'conversational',
        targetRegisterLabel: 'Needs Conversational',
        promptText: 'Asked how you grew fluent after an early setback, you remind the panel that lasting mastery takes patient time.',
        correctCardId: 'rome_day',
        specificWrongFeedback: {
          totally_bombed: 'Register trap! Saying you "totally bombed" is too slangy for an interview — frame growth with "Rome wasn\'t built in a day".'
        },
        successFeedback: 'Composed and warm! "Rome wasn\'t built in a day" strikes the right conversational interview tone.'
      }
    ]
  },
  {
    number: 3,
    title: 'Register & Tone Audit',
    subtitle: 'Guard academic essays against casual shortcuts while matching nuanced metaphors.',
    timeLimitSeconds: 65,
    cards: [
      {
        id: 'uncharted_waters',
        idiom: 'Uncharted waters',
        register: 'formal',
        registerLabel: 'Formal / Academic',
        illustration: 'illus_compass',
        internationalOrigin: 'German',
        internationalEquiv: '« Neuland betreten » — stepping into unfamiliar territory',
        meaningHint: 'An unfamiliar situation without precedent',
        trapFeedback: '"Uncharted waters" refers to unfamiliar, unprecedented territory.'
      },
      {
        id: 'no_brainer',
        idiom: 'A no-brainer',
        register: 'slang',
        registerLabel: 'Casual Slang',
        illustration: 'illus_teacup',
        internationalOrigin: 'Colloquial Trap',
        internationalEquiv: 'Casual shorthand — oversimplifies academic arguments',
        meaningHint: 'An effortless, obvious choice (slang)',
        trapFeedback: 'Register mismatch! "A no-brainer" is casual slang that weakens evidence-based academic essays.'
      },
      {
        id: 'weigh_pros',
        idiom: 'Weigh the pros and cons',
        register: 'formal',
        registerLabel: 'Formal / Academic',
        illustration: 'illus_scales',
        internationalOrigin: 'French',
        internationalEquiv: '« Peser le pour et le contre » — evaluate both sides',
        meaningHint: 'Carefully compare advantages and drawbacks',
        trapFeedback: '"Weigh the pros and cons" describes balanced evaluation of trade-offs.'
      },
      {
        id: 'eleventh_hour',
        idiom: 'At the eleventh hour',
        register: 'conversational',
        registerLabel: 'Conversational',
        illustration: 'illus_hourglass',
        internationalOrigin: 'Spanish',
        internationalEquiv: '« A última hora » — at the last possible moment',
        meaningHint: 'Just before a deadline expires',
        trapFeedback: '"At the eleventh hour" specifically describes something happening right before a deadline.'
      }
    ],
    slips: [
      {
        id: 'r3_s1',
        contextTag: 'AI Ethics Thesis',
        targetRegister: 'formal',
        targetRegisterLabel: 'Needs Formal',
        promptText: 'Lawmakers regulating generative biology are "stepping onto unmapped new land" with no historical precedent.',
        literalTrapNote: 'Literal from German « Neuland betreten ».',
        correctCardId: 'uncharted_waters',
        successFeedback: 'Authoritative tone! "Uncharted waters" conveys unprecedented territory cleanly.'
      },
      {
        id: 'r3_s2',
        contextTag: 'Economics Essay',
        targetRegister: 'formal',
        targetRegisterLabel: 'Needs Formal',
        promptText: 'Before adopting congestion pricing, city planners must carefully evaluate both benefits and drawbacks.',
        literalTrapNote: 'Avoid slang that dismisses complexity.',
        correctCardId: 'weigh_pros',
        specificWrongFeedback: {
          no_brainer: 'Register trap! Calling a policy "a no-brainer" is casual slang — academic essays "weigh the pros and cons".'
        },
        successFeedback: 'Balanced prose! "Weigh the pros and cons" mirrors French « peser le pour et le contre ».'
      },
      {
        id: 'r3_s3',
        contextTag: 'Newsroom Feature',
        targetRegister: 'conversational',
        targetRegisterLabel: 'Needs Conversational',
        promptText: 'Delegates salvaged the climate accord minutes before midnight, signing the final clause right before the deadline.',
        correctCardId: 'eleventh_hour',
        successFeedback: 'Great journalistic pacing! "At the eleventh hour" captures last-minute urgency.'
      }
    ]
  },
  {
    number: 4,
    title: 'Diplomatic & Interview Nuance',
    subtitle: 'Choose tactful, culturally resonant metaphors for global communications.',
    timeLimitSeconds: 65,
    cards: [
      {
        id: 'meet_halfway',
        idiom: 'Meet halfway',
        register: 'conversational',
        registerLabel: 'Conversational',
        illustration: 'illus_bridge',
        internationalOrigin: 'French',
        internationalEquiv: '« Mettre de l\'eau dans son vin » — moderate demands',
        meaningHint: 'Reach a fair mutual compromise',
        trapFeedback: '"Meet halfway" means both parties make concessions to agree.'
      },
      {
        id: 'weather_storm',
        idiom: 'Weather the storm',
        register: 'formal',
        registerLabel: 'Formal / Academic',
        illustration: 'illus_mountain',
        internationalOrigin: 'Arabic',
        internationalEquiv: '« الصبر مفتاح الفرج » — endure hardship with steadiness',
        meaningHint: 'Survive a severe crisis with resilience',
        trapFeedback: '"Weather the storm" highlights enduring a prolonged crisis until conditions improve.'
      },
      {
        id: 'hit_nail',
        idiom: 'Hit the nail on the head',
        register: 'conversational',
        registerLabel: 'Conversational',
        illustration: 'illus_compass',
        internationalOrigin: 'German',
        internationalEquiv: '« Den Nagel auf den Kopf treffen » — pinpoint exact truth',
        meaningHint: 'Identify the exact core of an issue',
        trapFeedback: '"Hit the nail on the head" means pinpointing an exact diagnosis or truth.'
      },
      {
        id: 'bite_chew',
        idiom: 'Bite off more than one can chew',
        register: 'conversational',
        registerLabel: 'Conversational',
        illustration: 'illus_scales',
        internationalOrigin: 'Spanish',
        internationalEquiv: '« Quien mucho abarca, poco aprieta » — overcommitting',
        meaningHint: 'Take on a task too large to handle well',
        trapFeedback: '"Bite off more than one can chew" warns against overcommitting beyond capacity.'
      }
    ],
    slips: [
      {
        id: 'r4_s1',
        contextTag: 'Cross-Cultural Mediation',
        targetRegister: 'conversational',
        targetRegisterLabel: 'Needs Conversational',
        promptText: 'To end the stalemate, both unions agreed to "put a little water in their wine" and compromise on scheduling.',
        literalTrapNote: 'Literal from French « mettre de l\'eau dans son vin ».',
        correctCardId: 'meet_halfway',
        successFeedback: 'Diplomatic and clear! "Meet halfway" captures mutual compromise naturally.'
      },
      {
        id: 'r4_s2',
        contextTag: 'Leadership Case Study',
        targetRegister: 'formal',
        targetRegisterLabel: 'Needs Formal',
        promptText: 'Diversified supply chains helped the regional hospital endure the severe economic downturn intact.',
        correctCardId: 'weather_storm',
        successFeedback: 'Strong formal metaphor! "Weather the storm" conveys institutional resilience.'
      },
      {
        id: 'r4_s3',
        contextTag: 'Project Post-Mortem',
        targetRegister: 'conversational',
        targetRegisterLabel: 'Needs Conversational',
        promptText: 'In your interview reflection, you admit your team "embraced too much and squeezed too little" by launching four apps at once.',
        literalTrapNote: 'Literal from Spanish « quien mucho abarca, poco aprieta ».',
        correctCardId: 'bite_chew',
        successFeedback: 'Self-aware and natural! "Bite off more than one can chew" translates that proverb cleanly.'
      }
    ]
  },
  {
    number: 5,
    title: "Chief Editor's Final Proof",
    subtitle: 'Master-level rhetorical precision under a tight print deadline.',
    timeLimitSeconds: 60,
    cards: [
      {
        id: 'watershed_moment',
        idiom: 'A watershed moment',
        register: 'formal',
        registerLabel: 'Formal / Academic',
        illustration: 'illus_bridge',
        internationalOrigin: 'Mandarin',
        internationalEquiv: '« 分水岭 » (Fēnshuǐlǐng) — decisive turning point',
        meaningHint: 'An event marking a historic shift',
        trapFeedback: '"A watershed moment" marks a decisive historical turning point.'
      },
      {
        id: 'silver_lining',
        idiom: 'A silver lining',
        register: 'conversational',
        registerLabel: 'Conversational',
        illustration: 'illus_mountain',
        internationalOrigin: 'Japanese',
        internationalEquiv: '« 禍を転じて福と為す » — hidden hope inside misfortune',
        meaningHint: 'A hopeful advantage inside a difficult situation',
        trapFeedback: '"A silver lining" points to an unexpected benefit inside a setback.'
      },
      {
        id: 'storm_teacup',
        idiom: 'Storm in a teacup',
        register: 'conversational',
        registerLabel: 'Conversational',
        illustration: 'illus_teacup',
        internationalOrigin: 'French',
        internationalEquiv: '« Une tempête dans un verre d\'eau » — overblown fuss',
        meaningHint: 'Great outrage over a trivial matter',
        trapFeedback: '"Storm in a teacup" dismisses a dramatic fuss over something minor.'
      },
      {
        id: 'cut_corners',
        idiom: 'Cut corners',
        register: 'formal',
        registerLabel: 'Formal / Academic',
        illustration: 'illus_quill',
        internationalOrigin: 'German',
        internationalEquiv: '« Am falschen Ende sparen » — sacrifice quality to save effort',
        meaningHint: 'Skip essential steps to save time or cost',
        trapFeedback: '"Cut corners" means sacrificing quality or safety for a shortcut.'
      }
    ],
    slips: [
      {
        id: 'r5_s1',
        contextTag: 'Capstone History Essay',
        targetRegister: 'formal',
        targetRegisterLabel: 'Needs Formal',
        promptText: 'The 1948 Universal Declaration served as "a water-dividing mountain ridge" for modern international law.',
        literalTrapNote: 'Literal from Mandarin « 分水岭 » — use the formal English term.',
        correctCardId: 'watershed_moment',
        successFeedback: 'Masterful! "A watershed moment" shares the exact geographical metaphor of « 分水岭 ».'
      },
      {
        id: 'r5_s2',
        contextTag: 'Editorial Op-Ed',
        targetRegister: 'conversational',
        targetRegisterLabel: 'Needs Conversational',
        promptText: 'The week-long uproar over the library\'s new font proved to be "a hurricane inside a water glass."',
        literalTrapNote: 'Literal from French « une tempête dans un verre d\'eau ».',
        correctCardId: 'storm_teacup',
        successFeedback: 'Witty and exact! "Storm in a teacup" captures that French idiom seamlessly.'
      },
      {
        id: 'r5_s3',
        contextTag: 'Engineering Ethics Review',
        targetRegister: 'formal',
        targetRegisterLabel: 'Needs Formal',
        promptText: 'The audit concluded that subcontractors "saved money at the wrong end" by skipping structural weld inspections.',
        literalTrapNote: 'Literal from German « am falschen Ende sparen ».',
        correctCardId: 'cut_corners',
        successFeedback: 'Publication-ready! "Cut corners" precisely names compromising quality for speed.'
      }
    ]
  }
];
