import { TreatyArticle } from '../types';

export const TREATY_ARTICLES: TreatyArticle[] = [
  {
    id: 'article-1',
    numeral: 'I',
    title: 'Article I · The Maritime Census Accord',
    subtitle: 'Establishing merchant tonnage parity and envoy appointment',
    comparison: {
      sentenceBefore: 'The merchant fleet of Veridia is larger than ',
      sentenceAfter: '.',
      leftPanText: 'The merchant fleet of Veridia',
      leftCategory: 'Fleet',
      options: [
        {
          id: 'a1-c1',
          text: 'Aurelia',
          category: 'Nation',
          valid: false,
          weightBias: -1,
          feedback: 'Category Mismatch: You compared a fleet to an entire nation. Use "that of Aurelia" for parallel parity.'
        },
        {
          id: 'a1-c2',
          text: 'that of Aurelia',
          category: 'Fleet',
          valid: true,
          weightBias: 0,
          feedback: 'Parity Verified! "that of Aurelia" cleanly parallels "the merchant fleet of Veridia." Stamp the wax seal!'
        },
        {
          id: 'a1-c3',
          text: "Aurelia's harbors",
          category: 'Harbors',
          valid: false,
          weightBias: 1,
          feedback: 'Category Mismatch: Comparing a merchant fleet to harbors mixes two different nouns.'
        }
      ]
    },
    clause: {
      grammarLabel: 'Mandative Subjunctive',
      sentenceBefore: 'The admiralty demanded that the envoy ',
      sentenceAfter: ' before the harbor bells sound.',
      options: [
        {
          id: 'a1-s1',
          text: 'is appointed',
          valid: false,
          feedback: 'Indicative "is appointed" fails the mandative subjunctive after "demanded that." Use the base form "be."'
        },
        {
          id: 'a1-s2',
          text: 'be appointed',
          valid: true,
          feedback: 'Mandative Subjunctive Locked! "demanded that the envoy be appointed" uses the formal base subjunctive.'
        },
        {
          id: 'a1-s3',
          text: 'was appointed',
          valid: false,
          feedback: 'Past indicative "was appointed" states a past fact rather than a formal diplomatic mandate.'
        }
      ]
    }
  },
  {
    id: 'article-2',
    numeral: 'II',
    title: 'Article II · The Northern Trade Charter',
    subtitle: 'Reconciling plural tariff schedules and counterfactual terms',
    comparison: {
      sentenceBefore: 'The tariff schedules of the Northern Accord are stricter than ',
      sentenceAfter: '.',
      leftPanText: 'The tariff schedules of the Northern Accord',
      leftCategory: 'Schedules (Plural)',
      options: [
        {
          id: 'a2-c1',
          text: 'the Southern Pact',
          category: 'Treaty',
          valid: false,
          weightBias: -1,
          feedback: 'Category Mismatch: Comparing tariff schedules to a treaty itself creates a faulty comparison.'
        },
        {
          id: 'a2-c2',
          text: 'that of the Southern Pact',
          category: 'Singular Pronoun',
          valid: false,
          weightBias: 1,
          feedback: 'Number Mismatch: "tariff schedules" is plural, so singular "that of" cannot balance it—use "those of."'
        },
        {
          id: 'a2-c3',
          text: 'those of the Southern Pact',
          category: 'Schedules (Plural)',
          valid: true,
          weightBias: 0,
          feedback: 'Parity Verified! Plural "those of" matches plural "tariff schedules." Ready for crimson wax!'
        }
      ]
    },
    clause: {
      grammarLabel: 'Counterfactual Conditional',
      sentenceBefore: 'If the charter ',
      sentenceAfter: ' today, border tolls would cease at once.',
      options: [
        {
          id: 'a2-s1',
          text: 'were ratified',
          valid: true,
          feedback: 'Counterfactual Conditional Locked! Formal contrary-to-fact "if" clauses require subjunctive "were."'
        },
        {
          id: 'a2-s2',
          text: 'was ratified',
          valid: false,
          feedback: 'Informal "was ratified" breaks formal treaty counterfactual mood. Use "were ratified."'
        },
        {
          id: 'a2-s3',
          text: 'would be ratified',
          valid: false,
          feedback: 'Avoid "would" inside the "if"-clause of a counterfactual conditional; reserve "would" for the result clause.'
        }
      ]
    }
  },
  {
    id: 'article-3',
    numeral: 'III',
    title: 'Article III · The Archival Sovereignty Pact',
    subtitle: 'Preserving historical records and executive attestation',
    comparison: {
      sentenceBefore: 'The diplomatic archives of Solis are far older than ',
      sentenceAfter: '.',
      leftPanText: 'The diplomatic archives of Solis',
      leftCategory: 'Archives (Plural)',
      options: [
        {
          id: 'a3-c1',
          text: 'those of Castellan',
          category: 'Archives (Plural)',
          valid: true,
          weightBias: 0,
          feedback: 'Parity Verified! "those of Castellan" accurately compares archives to archives.'
        },
        {
          id: 'a3-c2',
          text: 'Castellan',
          category: 'Realm',
          valid: false,
          weightBias: -1,
          feedback: 'Category Mismatch: You compared diplomatic archives to the realm of Castellan itself.'
        },
        {
          id: 'a3-c3',
          text: "Castellan's citizens",
          category: 'Citizens',
          valid: false,
          weightBias: 1,
          feedback: 'Category Mismatch: Comparing historical archives to citizens breaks grammatical parallelism.'
        }
      ]
    },
    clause: {
      grammarLabel: 'Mandative Subjunctive',
      sentenceBefore: 'It is imperative that the chancellor ',
      sentenceAfter: ' every ledger personally.',
      options: [
        {
          id: 'a3-s1',
          text: 'signs',
          valid: false,
          feedback: 'Indicative "signs" adds -s; after "It is imperative that," use the bare base verb "sign."'
        },
        {
          id: 'a3-s2',
          text: 'signed',
          valid: false,
          feedback: 'Past tense "signed" cannot express a standing formal requirement in a mandative clause.'
        },
        {
          id: 'a3-s3',
          text: 'sign',
          valid: true,
          feedback: 'Mandative Subjunctive Locked! "that the chancellor sign" uses the crisp third-person base verb.'
        }
      ]
    }
  },
  {
    id: 'article-4',
    numeral: 'IV',
    title: 'Article IV · The Alpine Rail Convention',
    subtitle: 'Balancing gerund clauses and inverted past counterfactuals',
    comparison: {
      sentenceBefore: 'Drafting a multilateral treaty requires more patience than ',
      sentenceAfter: '.',
      leftPanText: 'Drafting a multilateral treaty',
      leftCategory: 'Gerund Action',
      options: [
        {
          id: 'a4-c1',
          text: 'a local decree',
          category: 'Document Noun',
          valid: false,
          weightBias: -1,
          feedback: 'Category Mismatch: "Drafting..." is a gerund action; it must be balanced against another gerund action.'
        },
        {
          id: 'a4-c2',
          text: 'amending a local decree',
          category: 'Gerund Action',
          valid: true,
          weightBias: 0,
          feedback: 'Parity Verified! Gerund "Drafting..." balances cleanly against gerund "amending..."'
        },
        {
          id: 'a4-c3',
          text: 'to amend a local decree',
          category: 'Infinitive',
          valid: false,
          weightBias: 1,
          feedback: 'Form Mismatch: Pairing a gerund ("Drafting") with an infinitive ("to amend") tips structural parallelism.'
        }
      ]
    },
    clause: {
      grammarLabel: 'Counterfactual Conditional',
      sentenceBefore: 'Had the delegates ',
      sentenceAfter: ' of the secret annex, they would have abstained.',
      options: [
        {
          id: 'a4-s1',
          text: 'would have known',
          valid: false,
          feedback: 'Never place "would have" inside the inverted past-perfect condition ("Had the delegates...").'
        },
        {
          id: 'a4-s2',
          text: 'known',
          valid: true,
          feedback: 'Counterfactual Conditional Locked! Inverted "Had the delegates known" cleanly replaces "If they had known."'
        },
        {
          id: 'a4-s3',
          text: 'knew',
          valid: false,
          feedback: 'Simple past "knew" cannot pair with auxiliary "Had"; use past participle "known."'
        }
      ]
    }
  },
  {
    id: 'article-5',
    numeral: 'V',
    title: 'Article V · The Grand Concordance Statute',
    subtitle: 'Final population parity and negative mandative mandate',
    comparison: {
      sentenceBefore: 'The population of Kestrel City now exceeds ',
      sentenceAfter: '.',
      leftPanText: 'The population of Kestrel City',
      leftCategory: 'Population (Singular)',
      options: [
        {
          id: 'a5-c1',
          text: 'the entire Eastern Province',
          category: 'Region',
          valid: false,
          weightBias: -1,
          feedback: 'Category Mismatch: Comparing a city\'s population directly to a geographic province compares apples to oranges.'
        },
        {
          id: 'a5-c2',
          text: 'those of the Eastern Province',
          category: 'Plural Pronoun',
          valid: false,
          weightBias: 1,
          feedback: 'Number Mismatch: "population" is singular, so plural "those of" tips the scale—use "that of."'
        },
        {
          id: 'a5-c3',
          text: 'that of the Eastern Province',
          category: 'Population (Singular)',
          valid: true,
          weightBias: 0,
          feedback: 'Parity Verified! Singular "that of the Eastern Province" perfectly mirrors "the population of Kestrel City."'
        }
      ]
    },
    clause: {
      grammarLabel: 'Mandative Subjunctive',
      sentenceBefore: 'The tribunal recommended that the disputed clause ',
      sentenceAfter: ' from the final text.',
      options: [
        {
          id: 'a5-s1',
          text: 'is not omitted',
          valid: false,
          feedback: 'Indicative "is not omitted" breaks the negative mandative subjunctive after "recommended that."'
        },
        {
          id: 'a5-s2',
          text: 'not be omitted',
          valid: true,
          feedback: 'Mandative Subjunctive Locked! Negative subjunctive places "not" directly before base verb "be."'
        },
        {
          id: 'a5-s3',
          text: 'would not be omitted',
          valid: false,
          feedback: 'Modal "would" softens the formal mandative subjunctive; use concise "not be omitted."'
        }
      ]
    }
  }
];
