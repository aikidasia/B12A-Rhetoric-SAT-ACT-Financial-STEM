import type { ContractLevelDef } from '../types';

export const CONTRACTS: ContractLevelDef[] = [
  // CONTRACT 1: Tutorial — Antecedent Tracing + Broad-Reference "This" Repair
  {
    id: 'c01_nda_preamble',
    number: 1,
    title: 'Filing Deadline Rider',
    skillFocus: 'Tutorial: Broad-Reference "This" & Antecedent Trace',
    briefing:
      'Step 1: Attach the right Summary Noun chip to ground bare "This". Step 2: Wire each pronoun back to its concrete noun.',
    nodes: [
      { id: 't1', kind: 'text', row: 0, text: 'The vendor missed' },
      { id: 'a_deadline', kind: 'antecedent', row: 0, text: 'the filing deadline.', tag: 'ANTECEDENT' },
      {
        id: 'v_this',
        kind: 'vague',
        row: 1,
        text: 'This',
        baseDemonstrative: 'This',
        requiredChipId: 'chip_oversight',
        tag: 'VAGUE REF',
      },
      { id: 't2', kind: 'text', row: 1, text: 'triggered late fees, and counsel logged' },
      { id: 'p_it', kind: 'pronoun', row: 1, text: 'it.', tag: 'PRONOUN' },
    ],
    chips: [
      { id: 'chip_oversight', label: 'oversight' },
      { id: 'chip_vendor', label: 'vendor' },
      { id: 'chip_merger', label: 'merger' },
    ],
    connections: [
      {
        id: 'conn_1',
        fromNodeId: 'a_deadline',
        toNodeId: 'v_this',
        lockNote: '"This oversight" grounded and traced to the missed filing deadline.',
        ruleHint: 'Ground bare "This" with "oversight", then wire it to "the filing deadline."',
      },
      {
        id: 'conn_2',
        fromNodeId: 'a_deadline',
        toNodeId: 'p_it',
        lockNote: 'Pronoun "it" cleanly traced to "the filing deadline."',
        ruleHint: 'Wire "it" back to its concrete singular antecedent: "the filing deadline."',
      },
    ],
  },

  // CONTRACT 2: Singular Indefinite Pronoun ("Each")
  {
    id: 'c02_blueprint_clause',
    number: 2,
    title: 'Patent Blueprint Clause',
    skillFocus: 'Singular Indefinite: "Each" + Antecedent Trace',
    briefing:
      'Pair the singular indefinite subject "Each of the engineers" with its exact singular pronoun, then trace "it" to its noun.',
    nodes: [
      { id: 'a_each', kind: 'antecedent', row: 0, text: 'Each of the engineers', tag: 'SINGULAR INDEF' },
      { id: 't1', kind: 'text', row: 0, text: 'submitted' },
      {
        id: 'ch_pron',
        kind: 'choice',
        row: 0,
        text: 'pronoun',
        tag: 'AGREEMENT',
        options: [
          { id: 'his_or_her', label: 'his or her' },
          { id: 'their', label: 'their' },
        ],
      },
      { id: 'a_blueprint', kind: 'antecedent', row: 1, text: 'sealed blueprint', tag: 'ANTECEDENT' },
      { id: 't2', kind: 'text', row: 1, text: 'before the patent officer certified' },
      { id: 'p_it', kind: 'pronoun', row: 1, text: 'it.', tag: 'PRONOUN' },
    ],
    chips: [],
    connections: [
      {
        id: 'conn_1',
        fromNodeId: 'a_each',
        toNodeId: 'ch_pron',
        requiredOptionId: 'his_or_her',
        lockNote: 'Locked! "Each" is singular and pairs with "his or her".',
        ruleHint: '"Each" is always a singular indefinite pronoun — ignore "of the engineers" and pair it with "his or her".',
      },
      {
        id: 'conn_2',
        fromNodeId: 'a_blueprint',
        toNodeId: 'p_it',
        lockNote: 'Pronoun "it" locked to "sealed blueprint".',
        ruleHint: 'Trace "it" back to the singular noun "sealed blueprint".',
      },
    ],
  },

  // CONTRACT 3: Singular Indefinite ("Neither") + Broad-Reference "That"
  {
    id: 'c03_validity_schedule',
    number: 3,
    title: 'Dual-Clause Validity',
    skillFocus: 'Singular Indefinite: "Neither" + Broad-Reference "That"',
    briefing:
      'Match "Neither of the clauses" with its singular verb, then ground vague "That" with a summary noun before wiring.',
    nodes: [
      { id: 'a_neither', kind: 'antecedent', row: 0, text: 'Neither of the clauses', tag: 'SINGULAR INDEF' },
      {
        id: 'ch_verb',
        kind: 'choice',
        row: 0,
        text: 'verb',
        tag: 'VERB MATCH',
        options: [
          { id: 'is', label: 'is' },
          { id: 'are', label: 'are' },
        ],
      },
      { id: 't1', kind: 'text', row: 0, text: 'enforceable under statute.' },
      {
        id: 'v_that',
        kind: 'vague',
        row: 1,
        text: 'That',
        baseDemonstrative: 'That',
        requiredChipId: 'chip_defect',
        tag: 'VAGUE REF',
      },
      { id: 't2', kind: 'text', row: 1, text: 'halted the closing immediately.' },
    ],
    chips: [
      { id: 'chip_defect', label: 'defect' },
      { id: 'chip_statute', label: 'statute' },
      { id: 'chip_bonus', label: 'bonus' },
    ],
    connections: [
      {
        id: 'conn_1',
        fromNodeId: 'a_neither',
        toNodeId: 'ch_verb',
        requiredOptionId: 'is',
        lockNote: 'Locked! "Neither" takes the singular verb "is".',
        ruleHint: '"Neither" is singular (not one nor the other) — pair it with singular verb "is", not "are".',
      },
      {
        id: 'conn_2',
        fromNodeId: 'a_neither',
        toNodeId: 'v_that',
        lockNote: '"That defect" grounded and traced to the unenforceable clauses.',
        ruleHint: 'Attach summary noun "defect" to "That", then wire it to "Neither of the clauses".',
      },
    ],
  },

  // CONTRACT 4: Collective Noun Unified ("The committee") + Broad-Reference "This"
  {
    id: 'c04_arbitration_verdict',
    number: 4,
    title: 'Arbitration Verdict',
    skillFocus: 'Collective Noun Unified ("The committee") + "This" Repair',
    briefing:
      'The committee acts as one unified body here — wire both its singular verb and singular pronoun, then ground "This".',
    nodes: [
      { id: 'a_comm', kind: 'antecedent', row: 0, text: 'The committee', tag: 'COLLECTIVE' },
      {
        id: 'ch_has',
        kind: 'choice',
        row: 0,
        text: 'verb',
        tag: 'VERB MATCH',
        options: [
          { id: 'has', label: 'has' },
          { id: 'have', label: 'have' },
        ],
      },
      { id: 't1', kind: 'text', row: 0, text: 'issued' },
      {
        id: 'ch_its',
        kind: 'choice',
        row: 1,
        text: 'pronoun',
        tag: 'PRONOUN MATCH',
        options: [
          { id: 'its', label: 'its' },
          { id: 'their', label: 'their' },
        ],
      },
      { id: 'a_verdict', kind: 'antecedent', row: 1, text: 'unanimous ruling.', tag: 'ANTECEDENT' },
      {
        id: 'v_this',
        kind: 'vague',
        row: 2,
        text: 'This',
        baseDemonstrative: 'This',
        requiredChipId: 'chip_decision',
        tag: 'VAGUE REF',
      },
      { id: 't2', kind: 'text', row: 2, text: 'binds both parties permanently.' },
    ],
    chips: [
      { id: 'chip_decision', label: 'decision' },
      { id: 'chip_argument', label: 'argument' },
      { id: 'chip_office', label: 'office' },
    ],
    connections: [
      {
        id: 'conn_1',
        fromNodeId: 'a_comm',
        toNodeId: 'ch_has',
        requiredOptionId: 'has',
        lockNote: 'Unified collective "The committee" locked to singular "has".',
        ruleHint: 'When a collective noun acts as one unified body, pair it with singular verb "has".',
      },
      {
        id: 'conn_2',
        fromNodeId: 'a_comm',
        toNodeId: 'ch_its',
        requiredOptionId: 'its',
        lockNote: 'Unified collective "The committee" locked to singular "its".',
        ruleHint: 'Acting unanimously as one unit, "The committee" takes singular pronoun "its".',
      },
      {
        id: 'conn_3',
        fromNodeId: 'a_verdict',
        toNodeId: 'v_this',
        lockNote: '"This decision" grounded and traced to "unanimous ruling."',
        ruleHint: 'Ground bare "This" with "decision", then wire it back to "unanimous ruling."',
      },
    ],
  },

  // CONTRACT 5: Double Singular Indefinites ("Everyone" & "Anybody")
  {
    id: 'c05_compliance_mandate',
    number: 5,
    title: 'Compliance Sign-Off',
    skillFocus: 'Singular Indefinites: "Everyone" & "Anybody"',
    briefing:
      'Both "Everyone" and "anybody" are strictly singular indefinites. Wire all three agreement terminals cleanly.',
    nodes: [
      { id: 'a_everyone', kind: 'antecedent', row: 0, text: 'Everyone on the staff', tag: 'SINGULAR INDEF' },
      {
        id: 'ch_signs',
        kind: 'choice',
        row: 0,
        text: 'verb',
        tag: 'VERB MATCH',
        options: [
          { id: 'signs', label: 'signs' },
          { id: 'sign', label: 'sign' },
        ],
      },
      {
        id: 'ch_hisher',
        kind: 'choice',
        row: 1,
        text: 'pronoun',
        tag: 'PRONOUN MATCH',
        options: [
          { id: 'his_or_her', label: 'his or her' },
          { id: 'their', label: 'their' },
        ],
      },
      { id: 't1', kind: 'text', row: 1, text: 'affidavit; ' },
      { id: 'a_anybody', kind: 'antecedent', row: 2, text: 'anybody in breach', tag: 'SINGULAR INDEF' },
      {
        id: 'ch_forfeits',
        kind: 'choice',
        row: 2,
        text: 'verb',
        tag: 'VERB MATCH',
        options: [
          { id: 'forfeits', label: 'forfeits' },
          { id: 'forfeit', label: 'forfeit' },
        ],
      },
      { id: 't2', kind: 'text', row: 2, text: 'the retainer.' },
    ],
    chips: [],
    connections: [
      {
        id: 'conn_1',
        fromNodeId: 'a_everyone',
        toNodeId: 'ch_signs',
        requiredOptionId: 'signs',
        lockNote: '"Everyone" locked to singular verb "signs".',
        ruleHint: '"Everyone" is singular — pair it with singular verb "signs".',
      },
      {
        id: 'conn_2',
        fromNodeId: 'a_everyone',
        toNodeId: 'ch_hisher',
        requiredOptionId: 'his_or_her',
        lockNote: '"Everyone" locked to singular pronoun "his or her".',
        ruleHint: 'Formal legal clarity pairs singular "Everyone" with "his or her".',
      },
      {
        id: 'conn_3',
        fromNodeId: 'a_anybody',
        toNodeId: 'ch_forfeits',
        requiredOptionId: 'forfeits',
        lockNote: '"anybody" locked to singular verb "forfeits".',
        ruleHint: '"Anybody" is always singular — wire it to singular verb "forfeits".',
      },
    ],
  },

  // CONTRACT 6: Collective Noun ("The board") + Broad-Reference "This" + Antecedent Trace
  {
    id: 'c06_reserve_covenant',
    number: 6,
    title: 'Reserve Fund Covenant',
    skillFocus: 'Collective "The board" + Broad-Reference "this" + Trace',
    briefing:
      'Wire "The board" to its singular verb and pronoun, ground vague "this", and trace "it" back to the exact fund.',
    nodes: [
      { id: 'a_board', kind: 'antecedent', row: 0, text: 'The board', tag: 'COLLECTIVE' },
      {
        id: 'ch_approves',
        kind: 'choice',
        row: 0,
        text: 'verb',
        tag: 'VERB MATCH',
        options: [
          { id: 'approves', label: 'approves' },
          { id: 'approve', label: 'approve' },
        ],
      },
      {
        id: 'ch_its',
        kind: 'choice',
        row: 0,
        text: 'pronoun',
        tag: 'PRONOUN MATCH',
        options: [
          { id: 'its', label: 'its' },
          { id: 'their', label: 'their' },
        ],
      },
      { id: 't1', kind: 'text', row: 1, text: 'budget. A sudden cut drained' },
      { id: 'a_fund', kind: 'antecedent', row: 1, text: 'the reserve fund;', tag: 'ANTECEDENT' },
      {
        id: 'v_this',
        kind: 'vague',
        row: 2,
        text: 'this',
        baseDemonstrative: 'this',
        requiredChipId: 'chip_shortfall',
        tag: 'VAGUE REF',
      },
      { id: 't2', kind: 'text', row: 2, text: 'alarmed auditors, who froze' },
      { id: 'p_it', kind: 'pronoun', row: 2, text: 'it.', tag: 'PRONOUN' },
    ],
    chips: [
      { id: 'chip_shortfall', label: 'shortfall' },
      { id: 'chip_charter', label: 'charter' },
      { id: 'chip_quorum', label: 'quorum' },
    ],
    connections: [
      {
        id: 'conn_1',
        fromNodeId: 'a_board',
        toNodeId: 'ch_approves',
        requiredOptionId: 'approves',
        lockNote: '"The board" locked to singular verb "approves".',
        ruleHint: '"The board" acts as one governing entity — pair it with singular "approves".',
      },
      {
        id: 'conn_2',
        fromNodeId: 'a_board',
        toNodeId: 'ch_its',
        requiredOptionId: 'its',
        lockNote: '"The board" locked to singular pronoun "its".',
        ruleHint: 'Acting as one unit, "The board" pairs with singular pronoun "its".',
      },
      {
        id: 'conn_3',
        fromNodeId: 'a_fund',
        toNodeId: 'v_this',
        lockNote: '"this shortfall" grounded and wired to "the reserve fund;".',
        ruleHint: 'Attach "shortfall" to bare "this", then wire it to "the reserve fund;".',
      },
      {
        id: 'conn_4',
        fromNodeId: 'a_fund',
        toNodeId: 'p_it',
        lockNote: 'Pronoun "it" cleanly traced to "the reserve fund;".',
        ruleHint: 'Wire "it" directly back to "the reserve fund;".',
      },
    ],
  },

  // CONTRACT 7: Master Merger Audit (All Skills Combined)
  {
    id: 'c07_master_merger',
    number: 7,
    title: 'Master Merger Indemnity',
    skillFocus: 'Final Audit: Indefinites, Collectives & Broad-Reference',
    briefing:
      'Final certification! Ground bare "this", match unified "The team", and lock singular "neither of the filings".',
    nodes: [
      { id: 't0', kind: 'text', row: 0, text: 'Someone altered' },
      { id: 'a_cap', kind: 'antecedent', row: 0, text: 'the indemnity cap;', tag: 'ANTECEDENT' },
      {
        id: 'v_this',
        kind: 'vague',
        row: 0,
        text: 'this',
        baseDemonstrative: 'this',
        requiredChipId: 'chip_alteration',
        tag: 'VAGUE REF',
      },
      { id: 't1', kind: 'text', row: 0, text: 'voided the rider.' },
      { id: 'a_team', kind: 'antecedent', row: 1, text: 'The team', tag: 'COLLECTIVE' },
      {
        id: 'ch_has',
        kind: 'choice',
        row: 1,
        text: 'verb',
        tag: 'VERB MATCH',
        options: [
          { id: 'has', label: 'has' },
          { id: 'have', label: 'have' },
        ],
      },
      { id: 't2', kind: 'text', row: 1, text: 'restored' },
      {
        id: 'ch_its',
        kind: 'choice',
        row: 1,
        text: 'pronoun',
        tag: 'PRONOUN MATCH',
        options: [
          { id: 'its', label: 'its' },
          { id: 'their', label: 'their' },
        ],
      },
      { id: 't3', kind: 'text', row: 1, text: 'draft, and' },
      { id: 'a_neither', kind: 'antecedent', row: 2, text: 'neither of the filings', tag: 'SINGULAR INDEF' },
      {
        id: 'ch_remains',
        kind: 'choice',
        row: 2,
        text: 'verb',
        tag: 'VERB MATCH',
        options: [
          { id: 'remains', label: 'remains' },
          { id: 'remain', label: 'remain' },
        ],
      },
      { id: 't4', kind: 'text', row: 2, text: 'exposed to liability.' },
    ],
    chips: [
      { id: 'chip_alteration', label: 'alteration' },
      { id: 'chip_signature', label: 'signature' },
      { id: 'chip_witness', label: 'witness' },
    ],
    connections: [
      {
        id: 'conn_1',
        fromNodeId: 'a_cap',
        toNodeId: 'v_this',
        lockNote: '"this alteration" grounded and traced to "the indemnity cap;".',
        ruleHint: 'Ground bare "this" with "alteration", then wire it to "the indemnity cap;".',
      },
      {
        id: 'conn_2',
        fromNodeId: 'a_team',
        toNodeId: 'ch_has',
        requiredOptionId: 'has',
        lockNote: 'Unified collective "The team" locked to singular "has".',
        ruleHint: 'Acting together as a single unit, "The team" pairs with singular "has".',
      },
      {
        id: 'conn_3',
        fromNodeId: 'a_team',
        toNodeId: 'ch_its',
        requiredOptionId: 'its',
        lockNote: 'Unified collective "The team" locked to singular "its".',
        ruleHint: 'As a unified collective noun, "The team" takes singular pronoun "its".',
      },
      {
        id: 'conn_4',
        fromNodeId: 'a_neither',
        toNodeId: 'ch_remains',
        requiredOptionId: 'remains',
        lockNote: 'Singular indefinite "neither of the filings" locked to "remains".',
        ruleHint: '"Neither" is singular — ignore "of the filings" and choose singular verb "remains".',
      },
    ],
  },
];
