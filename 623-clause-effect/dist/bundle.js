(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../tmp/pf-build-phaser-shim-XwKan0/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-XwKan0/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // ../home/sandbox/node_modules/eventemitter3/index.js
  var require_eventemitter3 = __commonJS({
    "../home/sandbox/node_modules/eventemitter3/index.js"(exports, module) {
      "use strict";
      var has = Object.prototype.hasOwnProperty;
      var prefix = "~";
      function Events() {
      }
      if (Object.create) {
        Events.prototype = /* @__PURE__ */ Object.create(null);
        if (!new Events().__proto__) prefix = false;
      }
      function EE(fn, context, once) {
        this.fn = fn;
        this.context = context;
        this.once = once || false;
      }
      function addListener(emitter, event, fn, context, once) {
        if (typeof fn !== "function") {
          throw new TypeError("The listener must be a function");
        }
        var listener = new EE(fn, context || emitter, once), evt = prefix ? prefix + event : event;
        if (!emitter._events[evt]) emitter._events[evt] = listener, emitter._eventsCount++;
        else if (!emitter._events[evt].fn) emitter._events[evt].push(listener);
        else emitter._events[evt] = [emitter._events[evt], listener];
        return emitter;
      }
      function clearEvent(emitter, evt) {
        if (--emitter._eventsCount === 0) emitter._events = new Events();
        else delete emitter._events[evt];
      }
      function EventEmitter2() {
        this._events = new Events();
        this._eventsCount = 0;
      }
      EventEmitter2.prototype.eventNames = function eventNames() {
        var names = [], events, name;
        if (this._eventsCount === 0) return names;
        for (name in events = this._events) {
          if (has.call(events, name)) names.push(prefix ? name.slice(1) : name);
        }
        if (Object.getOwnPropertySymbols) {
          return names.concat(Object.getOwnPropertySymbols(events));
        }
        return names;
      };
      EventEmitter2.prototype.listeners = function listeners(event) {
        var evt = prefix ? prefix + event : event, handlers = this._events[evt];
        if (!handlers) return [];
        if (handlers.fn) return [handlers.fn];
        for (var i = 0, l = handlers.length, ee = new Array(l); i < l; i++) {
          ee[i] = handlers[i].fn;
        }
        return ee;
      };
      EventEmitter2.prototype.listenerCount = function listenerCount(event) {
        var evt = prefix ? prefix + event : event, listeners = this._events[evt];
        if (!listeners) return 0;
        if (listeners.fn) return 1;
        return listeners.length;
      };
      EventEmitter2.prototype.emit = function emit(event, a1, a2, a3, a4, a5) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return false;
        var listeners = this._events[evt], len = arguments.length, args, i;
        if (listeners.fn) {
          if (listeners.once) this.removeListener(event, listeners.fn, void 0, true);
          switch (len) {
            case 1:
              return listeners.fn.call(listeners.context), true;
            case 2:
              return listeners.fn.call(listeners.context, a1), true;
            case 3:
              return listeners.fn.call(listeners.context, a1, a2), true;
            case 4:
              return listeners.fn.call(listeners.context, a1, a2, a3), true;
            case 5:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4), true;
            case 6:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4, a5), true;
          }
          for (i = 1, args = new Array(len - 1); i < len; i++) {
            args[i - 1] = arguments[i];
          }
          listeners.fn.apply(listeners.context, args);
        } else {
          var length = listeners.length, j;
          for (i = 0; i < length; i++) {
            if (listeners[i].once) this.removeListener(event, listeners[i].fn, void 0, true);
            switch (len) {
              case 1:
                listeners[i].fn.call(listeners[i].context);
                break;
              case 2:
                listeners[i].fn.call(listeners[i].context, a1);
                break;
              case 3:
                listeners[i].fn.call(listeners[i].context, a1, a2);
                break;
              case 4:
                listeners[i].fn.call(listeners[i].context, a1, a2, a3);
                break;
              default:
                if (!args) for (j = 1, args = new Array(len - 1); j < len; j++) {
                  args[j - 1] = arguments[j];
                }
                listeners[i].fn.apply(listeners[i].context, args);
            }
          }
        }
        return true;
      };
      EventEmitter2.prototype.on = function on(event, fn, context) {
        return addListener(this, event, fn, context, false);
      };
      EventEmitter2.prototype.once = function once(event, fn, context) {
        return addListener(this, event, fn, context, true);
      };
      EventEmitter2.prototype.removeListener = function removeListener(event, fn, context, once) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return this;
        if (!fn) {
          clearEvent(this, evt);
          return this;
        }
        var listeners = this._events[evt];
        if (listeners.fn) {
          if (listeners.fn === fn && (!once || listeners.once) && (!context || listeners.context === context)) {
            clearEvent(this, evt);
          }
        } else {
          for (var i = 0, events = [], length = listeners.length; i < length; i++) {
            if (listeners[i].fn !== fn || once && !listeners[i].once || context && listeners[i].context !== context) {
              events.push(listeners[i]);
            }
          }
          if (events.length) this._events[evt] = events.length === 1 ? events[0] : events;
          else clearEvent(this, evt);
        }
        return this;
      };
      EventEmitter2.prototype.removeAllListeners = function removeAllListeners(event) {
        var evt;
        if (event) {
          evt = prefix ? prefix + event : event;
          if (this._events[evt]) clearEvent(this, evt);
        } else {
          this._events = new Events();
          this._eventsCount = 0;
        }
        return this;
      };
      EventEmitter2.prototype.off = EventEmitter2.prototype.removeListener;
      EventEmitter2.prototype.addListener = EventEmitter2.prototype.on;
      EventEmitter2.prefixed = prefix;
      EventEmitter2.EventEmitter = EventEmitter2;
      if ("undefined" !== typeof module) {
        module.exports = EventEmitter2;
      }
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/data/contracts.ts
  var CONTRACTS = [
    // CONTRACT 1: Tutorial — Antecedent Tracing + Broad-Reference "This" Repair
    {
      id: "c01_nda_preamble",
      number: 1,
      title: "Filing Deadline Rider",
      skillFocus: 'Tutorial: Broad-Reference "This" & Antecedent Trace',
      briefing: 'Step 1: Attach the right Summary Noun chip to ground bare "This". Step 2: Wire each pronoun back to its concrete noun.',
      nodes: [
        { id: "t1", kind: "text", row: 0, text: "The vendor missed" },
        { id: "a_deadline", kind: "antecedent", row: 0, text: "the filing deadline.", tag: "ANTECEDENT" },
        {
          id: "v_this",
          kind: "vague",
          row: 1,
          text: "This",
          baseDemonstrative: "This",
          requiredChipId: "chip_oversight",
          tag: "VAGUE REF"
        },
        { id: "t2", kind: "text", row: 1, text: "triggered late fees, and counsel logged" },
        { id: "p_it", kind: "pronoun", row: 1, text: "it.", tag: "PRONOUN" }
      ],
      chips: [
        { id: "chip_oversight", label: "oversight" },
        { id: "chip_vendor", label: "vendor" },
        { id: "chip_merger", label: "merger" }
      ],
      connections: [
        {
          id: "conn_1",
          fromNodeId: "a_deadline",
          toNodeId: "v_this",
          lockNote: '"This oversight" grounded and traced to the missed filing deadline.',
          ruleHint: 'Ground bare "This" with "oversight", then wire it to "the filing deadline."'
        },
        {
          id: "conn_2",
          fromNodeId: "a_deadline",
          toNodeId: "p_it",
          lockNote: 'Pronoun "it" cleanly traced to "the filing deadline."',
          ruleHint: 'Wire "it" back to its concrete singular antecedent: "the filing deadline."'
        }
      ]
    },
    // CONTRACT 2: Singular Indefinite Pronoun ("Each")
    {
      id: "c02_blueprint_clause",
      number: 2,
      title: "Patent Blueprint Clause",
      skillFocus: 'Singular Indefinite: "Each" + Antecedent Trace',
      briefing: 'Pair the singular indefinite subject "Each of the engineers" with its exact singular pronoun, then trace "it" to its noun.',
      nodes: [
        { id: "a_each", kind: "antecedent", row: 0, text: "Each of the engineers", tag: "SINGULAR INDEF" },
        { id: "t1", kind: "text", row: 0, text: "submitted" },
        {
          id: "ch_pron",
          kind: "choice",
          row: 0,
          text: "pronoun",
          tag: "AGREEMENT",
          options: [
            { id: "his_or_her", label: "his or her" },
            { id: "their", label: "their" }
          ]
        },
        { id: "a_blueprint", kind: "antecedent", row: 1, text: "sealed blueprint", tag: "ANTECEDENT" },
        { id: "t2", kind: "text", row: 1, text: "before the patent officer certified" },
        { id: "p_it", kind: "pronoun", row: 1, text: "it.", tag: "PRONOUN" }
      ],
      chips: [],
      connections: [
        {
          id: "conn_1",
          fromNodeId: "a_each",
          toNodeId: "ch_pron",
          requiredOptionId: "his_or_her",
          lockNote: 'Locked! "Each" is singular and pairs with "his or her".',
          ruleHint: '"Each" is always a singular indefinite pronoun \u2014 ignore "of the engineers" and pair it with "his or her".'
        },
        {
          id: "conn_2",
          fromNodeId: "a_blueprint",
          toNodeId: "p_it",
          lockNote: 'Pronoun "it" locked to "sealed blueprint".',
          ruleHint: 'Trace "it" back to the singular noun "sealed blueprint".'
        }
      ]
    },
    // CONTRACT 3: Singular Indefinite ("Neither") + Broad-Reference "That"
    {
      id: "c03_validity_schedule",
      number: 3,
      title: "Dual-Clause Validity",
      skillFocus: 'Singular Indefinite: "Neither" + Broad-Reference "That"',
      briefing: 'Match "Neither of the clauses" with its singular verb, then ground vague "That" with a summary noun before wiring.',
      nodes: [
        { id: "a_neither", kind: "antecedent", row: 0, text: "Neither of the clauses", tag: "SINGULAR INDEF" },
        {
          id: "ch_verb",
          kind: "choice",
          row: 0,
          text: "verb",
          tag: "VERB MATCH",
          options: [
            { id: "is", label: "is" },
            { id: "are", label: "are" }
          ]
        },
        { id: "t1", kind: "text", row: 0, text: "enforceable under statute." },
        {
          id: "v_that",
          kind: "vague",
          row: 1,
          text: "That",
          baseDemonstrative: "That",
          requiredChipId: "chip_defect",
          tag: "VAGUE REF"
        },
        { id: "t2", kind: "text", row: 1, text: "halted the closing immediately." }
      ],
      chips: [
        { id: "chip_defect", label: "defect" },
        { id: "chip_statute", label: "statute" },
        { id: "chip_bonus", label: "bonus" }
      ],
      connections: [
        {
          id: "conn_1",
          fromNodeId: "a_neither",
          toNodeId: "ch_verb",
          requiredOptionId: "is",
          lockNote: 'Locked! "Neither" takes the singular verb "is".',
          ruleHint: '"Neither" is singular (not one nor the other) \u2014 pair it with singular verb "is", not "are".'
        },
        {
          id: "conn_2",
          fromNodeId: "a_neither",
          toNodeId: "v_that",
          lockNote: '"That defect" grounded and traced to the unenforceable clauses.',
          ruleHint: 'Attach summary noun "defect" to "That", then wire it to "Neither of the clauses".'
        }
      ]
    },
    // CONTRACT 4: Collective Noun Unified ("The committee") + Broad-Reference "This"
    {
      id: "c04_arbitration_verdict",
      number: 4,
      title: "Arbitration Verdict",
      skillFocus: 'Collective Noun Unified ("The committee") + "This" Repair',
      briefing: 'The committee acts as one unified body here \u2014 wire both its singular verb and singular pronoun, then ground "This".',
      nodes: [
        { id: "a_comm", kind: "antecedent", row: 0, text: "The committee", tag: "COLLECTIVE" },
        {
          id: "ch_has",
          kind: "choice",
          row: 0,
          text: "verb",
          tag: "VERB MATCH",
          options: [
            { id: "has", label: "has" },
            { id: "have", label: "have" }
          ]
        },
        { id: "t1", kind: "text", row: 0, text: "issued" },
        {
          id: "ch_its",
          kind: "choice",
          row: 1,
          text: "pronoun",
          tag: "PRONOUN MATCH",
          options: [
            { id: "its", label: "its" },
            { id: "their", label: "their" }
          ]
        },
        { id: "a_verdict", kind: "antecedent", row: 1, text: "unanimous ruling.", tag: "ANTECEDENT" },
        {
          id: "v_this",
          kind: "vague",
          row: 2,
          text: "This",
          baseDemonstrative: "This",
          requiredChipId: "chip_decision",
          tag: "VAGUE REF"
        },
        { id: "t2", kind: "text", row: 2, text: "binds both parties permanently." }
      ],
      chips: [
        { id: "chip_decision", label: "decision" },
        { id: "chip_argument", label: "argument" },
        { id: "chip_office", label: "office" }
      ],
      connections: [
        {
          id: "conn_1",
          fromNodeId: "a_comm",
          toNodeId: "ch_has",
          requiredOptionId: "has",
          lockNote: 'Unified collective "The committee" locked to singular "has".',
          ruleHint: 'When a collective noun acts as one unified body, pair it with singular verb "has".'
        },
        {
          id: "conn_2",
          fromNodeId: "a_comm",
          toNodeId: "ch_its",
          requiredOptionId: "its",
          lockNote: 'Unified collective "The committee" locked to singular "its".',
          ruleHint: 'Acting unanimously as one unit, "The committee" takes singular pronoun "its".'
        },
        {
          id: "conn_3",
          fromNodeId: "a_verdict",
          toNodeId: "v_this",
          lockNote: '"This decision" grounded and traced to "unanimous ruling."',
          ruleHint: 'Ground bare "This" with "decision", then wire it back to "unanimous ruling."'
        }
      ]
    },
    // CONTRACT 5: Double Singular Indefinites ("Everyone" & "Anybody")
    {
      id: "c05_compliance_mandate",
      number: 5,
      title: "Compliance Sign-Off",
      skillFocus: 'Singular Indefinites: "Everyone" & "Anybody"',
      briefing: 'Both "Everyone" and "anybody" are strictly singular indefinites. Wire all three agreement terminals cleanly.',
      nodes: [
        { id: "a_everyone", kind: "antecedent", row: 0, text: "Everyone on the staff", tag: "SINGULAR INDEF" },
        {
          id: "ch_signs",
          kind: "choice",
          row: 0,
          text: "verb",
          tag: "VERB MATCH",
          options: [
            { id: "signs", label: "signs" },
            { id: "sign", label: "sign" }
          ]
        },
        {
          id: "ch_hisher",
          kind: "choice",
          row: 1,
          text: "pronoun",
          tag: "PRONOUN MATCH",
          options: [
            { id: "his_or_her", label: "his or her" },
            { id: "their", label: "their" }
          ]
        },
        { id: "t1", kind: "text", row: 1, text: "affidavit; " },
        { id: "a_anybody", kind: "antecedent", row: 2, text: "anybody in breach", tag: "SINGULAR INDEF" },
        {
          id: "ch_forfeits",
          kind: "choice",
          row: 2,
          text: "verb",
          tag: "VERB MATCH",
          options: [
            { id: "forfeits", label: "forfeits" },
            { id: "forfeit", label: "forfeit" }
          ]
        },
        { id: "t2", kind: "text", row: 2, text: "the retainer." }
      ],
      chips: [],
      connections: [
        {
          id: "conn_1",
          fromNodeId: "a_everyone",
          toNodeId: "ch_signs",
          requiredOptionId: "signs",
          lockNote: '"Everyone" locked to singular verb "signs".',
          ruleHint: '"Everyone" is singular \u2014 pair it with singular verb "signs".'
        },
        {
          id: "conn_2",
          fromNodeId: "a_everyone",
          toNodeId: "ch_hisher",
          requiredOptionId: "his_or_her",
          lockNote: '"Everyone" locked to singular pronoun "his or her".',
          ruleHint: 'Formal legal clarity pairs singular "Everyone" with "his or her".'
        },
        {
          id: "conn_3",
          fromNodeId: "a_anybody",
          toNodeId: "ch_forfeits",
          requiredOptionId: "forfeits",
          lockNote: '"anybody" locked to singular verb "forfeits".',
          ruleHint: '"Anybody" is always singular \u2014 wire it to singular verb "forfeits".'
        }
      ]
    },
    // CONTRACT 6: Collective Noun ("The board") + Broad-Reference "This" + Antecedent Trace
    {
      id: "c06_reserve_covenant",
      number: 6,
      title: "Reserve Fund Covenant",
      skillFocus: 'Collective "The board" + Broad-Reference "this" + Trace',
      briefing: 'Wire "The board" to its singular verb and pronoun, ground vague "this", and trace "it" back to the exact fund.',
      nodes: [
        { id: "a_board", kind: "antecedent", row: 0, text: "The board", tag: "COLLECTIVE" },
        {
          id: "ch_approves",
          kind: "choice",
          row: 0,
          text: "verb",
          tag: "VERB MATCH",
          options: [
            { id: "approves", label: "approves" },
            { id: "approve", label: "approve" }
          ]
        },
        {
          id: "ch_its",
          kind: "choice",
          row: 0,
          text: "pronoun",
          tag: "PRONOUN MATCH",
          options: [
            { id: "its", label: "its" },
            { id: "their", label: "their" }
          ]
        },
        { id: "t1", kind: "text", row: 1, text: "budget. A sudden cut drained" },
        { id: "a_fund", kind: "antecedent", row: 1, text: "the reserve fund;", tag: "ANTECEDENT" },
        {
          id: "v_this",
          kind: "vague",
          row: 2,
          text: "this",
          baseDemonstrative: "this",
          requiredChipId: "chip_shortfall",
          tag: "VAGUE REF"
        },
        { id: "t2", kind: "text", row: 2, text: "alarmed auditors, who froze" },
        { id: "p_it", kind: "pronoun", row: 2, text: "it.", tag: "PRONOUN" }
      ],
      chips: [
        { id: "chip_shortfall", label: "shortfall" },
        { id: "chip_charter", label: "charter" },
        { id: "chip_quorum", label: "quorum" }
      ],
      connections: [
        {
          id: "conn_1",
          fromNodeId: "a_board",
          toNodeId: "ch_approves",
          requiredOptionId: "approves",
          lockNote: '"The board" locked to singular verb "approves".',
          ruleHint: '"The board" acts as one governing entity \u2014 pair it with singular "approves".'
        },
        {
          id: "conn_2",
          fromNodeId: "a_board",
          toNodeId: "ch_its",
          requiredOptionId: "its",
          lockNote: '"The board" locked to singular pronoun "its".',
          ruleHint: 'Acting as one unit, "The board" pairs with singular pronoun "its".'
        },
        {
          id: "conn_3",
          fromNodeId: "a_fund",
          toNodeId: "v_this",
          lockNote: '"this shortfall" grounded and wired to "the reserve fund;".',
          ruleHint: 'Attach "shortfall" to bare "this", then wire it to "the reserve fund;".'
        },
        {
          id: "conn_4",
          fromNodeId: "a_fund",
          toNodeId: "p_it",
          lockNote: 'Pronoun "it" cleanly traced to "the reserve fund;".',
          ruleHint: 'Wire "it" directly back to "the reserve fund;".'
        }
      ]
    },
    // CONTRACT 7: Master Merger Audit (All Skills Combined)
    {
      id: "c07_master_merger",
      number: 7,
      title: "Master Merger Indemnity",
      skillFocus: "Final Audit: Indefinites, Collectives & Broad-Reference",
      briefing: 'Final certification! Ground bare "this", match unified "The team", and lock singular "neither of the filings".',
      nodes: [
        { id: "t0", kind: "text", row: 0, text: "Someone altered" },
        { id: "a_cap", kind: "antecedent", row: 0, text: "the indemnity cap;", tag: "ANTECEDENT" },
        {
          id: "v_this",
          kind: "vague",
          row: 0,
          text: "this",
          baseDemonstrative: "this",
          requiredChipId: "chip_alteration",
          tag: "VAGUE REF"
        },
        { id: "t1", kind: "text", row: 0, text: "voided the rider." },
        { id: "a_team", kind: "antecedent", row: 1, text: "The team", tag: "COLLECTIVE" },
        {
          id: "ch_has",
          kind: "choice",
          row: 1,
          text: "verb",
          tag: "VERB MATCH",
          options: [
            { id: "has", label: "has" },
            { id: "have", label: "have" }
          ]
        },
        { id: "t2", kind: "text", row: 1, text: "restored" },
        {
          id: "ch_its",
          kind: "choice",
          row: 1,
          text: "pronoun",
          tag: "PRONOUN MATCH",
          options: [
            { id: "its", label: "its" },
            { id: "their", label: "their" }
          ]
        },
        { id: "t3", kind: "text", row: 1, text: "draft, and" },
        { id: "a_neither", kind: "antecedent", row: 2, text: "neither of the filings", tag: "SINGULAR INDEF" },
        {
          id: "ch_remains",
          kind: "choice",
          row: 2,
          text: "verb",
          tag: "VERB MATCH",
          options: [
            { id: "remains", label: "remains" },
            { id: "remain", label: "remain" }
          ]
        },
        { id: "t4", kind: "text", row: 2, text: "exposed to liability." }
      ],
      chips: [
        { id: "chip_alteration", label: "alteration" },
        { id: "chip_signature", label: "signature" },
        { id: "chip_witness", label: "witness" }
      ],
      connections: [
        {
          id: "conn_1",
          fromNodeId: "a_cap",
          toNodeId: "v_this",
          lockNote: '"this alteration" grounded and traced to "the indemnity cap;".',
          ruleHint: 'Ground bare "this" with "alteration", then wire it to "the indemnity cap;".'
        },
        {
          id: "conn_2",
          fromNodeId: "a_team",
          toNodeId: "ch_has",
          requiredOptionId: "has",
          lockNote: 'Unified collective "The team" locked to singular "has".',
          ruleHint: 'Acting together as a single unit, "The team" pairs with singular "has".'
        },
        {
          id: "conn_3",
          fromNodeId: "a_team",
          toNodeId: "ch_its",
          requiredOptionId: "its",
          lockNote: 'Unified collective "The team" locked to singular "its".',
          ruleHint: 'As a unified collective noun, "The team" takes singular pronoun "its".'
        },
        {
          id: "conn_4",
          fromNodeId: "a_neither",
          toNodeId: "ch_remains",
          requiredOptionId: "remains",
          lockNote: 'Singular indefinite "neither of the filings" locked to "remains".',
          ruleHint: '"Neither" is singular \u2014 ignore "of the filings" and choose singular verb "remains".'
        }
      ]
    }
  ];

  // src/data/themes.ts
  var THEMES = {
    midnight: {
      id: "midnight",
      name: "Midnight Brief",
      unlockRequirement: 0,
      isLight: false,
      bgBase: 725536,
      bgTint: 9484504,
      gridColor: 3718648,
      gridAlpha: 0.08,
      textPlateFill: 1121328,
      textPlateStroke: 2505305,
      antecedentFill: 992573,
      antecedentStroke: 3718648,
      pronounFill: 2497806,
      pronounStroke: 16096779,
      vagueFill: 3084827,
      vagueStroke: 16007006,
      choiceFill: 1711670,
      choiceStroke: 16096779,
      lockedFill: 732197,
      lockedStroke: 1096065,
      traceLocked: 1096065,
      traceActive: 3718648,
      traceError: 16007006,
      nodeTextColor: "#f1f5f9",
      nodeMutedColor: "#94a3b8",
      badgeTextColor: "#38bdf8",
      css: {
        "--bg-panel": "rgba(11, 18, 32, 0.90)",
        "--bg-panel-solid": "#0f172a",
        "--bg-chip": "#162238",
        "--bg-chip-hover": "#1e3150",
        "--border-subtle": "rgba(56, 189, 248, 0.28)",
        "--border-strong": "rgba(56, 189, 248, 0.72)",
        "--accent-primary": "#38bdf8",
        "--accent-locked": "#10b981",
        "--accent-warn": "#f59e0b",
        "--accent-error": "#f43f5e",
        "--text-main": "#f1f5f9",
        "--text-muted": "#94a3b8",
        "--text-on-accent": "#07101e",
        "--shadow-glow": "0 0 22px rgba(56, 189, 248, 0.22)"
      }
    },
    parchment: {
      id: "parchment",
      name: "Parchment Gold",
      unlockRequirement: 2,
      isLight: false,
      bgBase: 1709328,
      bgTint: 13940364,
      gridColor: 15381256,
      gridAlpha: 0.08,
      textPlateFill: 2366741,
      textPlateStroke: 5390636,
      antecedentFill: 3023892,
      antecedentStroke: 15381256,
      pronounFill: 3350544,
      pronounStroke: 16347926,
      vagueFill: 3675413,
      vagueStroke: 15680580,
      choiceFill: 2695448,
      choiceStroke: 16096779,
      lockedFill: 1321761,
      lockedStroke: 3462041,
      traceLocked: 3462041,
      traceActive: 15381256,
      traceError: 15680580,
      nodeTextColor: "#fef3c7",
      nodeMutedColor: "#c4b59b",
      badgeTextColor: "#eab308",
      css: {
        "--bg-panel": "rgba(26, 21, 16, 0.92)",
        "--bg-panel-solid": "#211a13",
        "--bg-chip": "#30251a",
        "--bg-chip-hover": "#423324",
        "--border-subtle": "rgba(234, 179, 8, 0.30)",
        "--border-strong": "rgba(234, 179, 8, 0.75)",
        "--accent-primary": "#eab308",
        "--accent-locked": "#34d399",
        "--accent-warn": "#fb923c",
        "--accent-error": "#ef4444",
        "--text-main": "#fef3c7",
        "--text-muted": "#c4b59b",
        "--text-on-accent": "#1a140c",
        "--shadow-glow": "0 0 22px rgba(234, 179, 8, 0.22)"
      }
    },
    neon: {
      id: "neon",
      name: "Neon Counsel",
      unlockRequirement: 4,
      isLight: false,
      bgBase: 591636,
      bgTint: 10980346,
      gridColor: 12616956,
      gridAlpha: 0.1,
      textPlateFill: 1248804,
      textPlateStroke: 3876455,
      antecedentFill: 1904952,
      antecedentStroke: 12616956,
      pronounFill: 2757678,
      pronounStroke: 16020150,
      vagueFill: 3542308,
      vagueStroke: 16478597,
      choiceFill: 1774134,
      choiceStroke: 16020150,
      lockedFill: 665899,
      lockedStroke: 3003583,
      traceLocked: 3003583,
      traceActive: 12616956,
      traceError: 16478597,
      nodeTextColor: "#f5f3ff",
      nodeMutedColor: "#a78bfa",
      badgeTextColor: "#c084fc",
      css: {
        "--bg-panel": "rgba(13, 9, 28, 0.92)",
        "--bg-panel-solid": "#130e24",
        "--bg-chip": "#20163d",
        "--bg-chip-hover": "#2e2057",
        "--border-subtle": "rgba(192, 132, 252, 0.32)",
        "--border-strong": "rgba(192, 132, 252, 0.78)",
        "--accent-primary": "#c084fc",
        "--accent-locked": "#2dd4bf",
        "--accent-warn": "#f472b6",
        "--accent-error": "#fb7185",
        "--text-main": "#f5f3ff",
        "--text-muted": "#b7a6e8",
        "--text-on-accent": "#0d071c",
        "--shadow-glow": "0 0 24px rgba(192, 132, 252, 0.28)"
      }
    },
    ivory: {
      id: "ivory",
      name: "Ivory Chambers",
      unlockRequirement: 6,
      isLight: true,
      bgBase: 15331061,
      bgTint: 14411506,
      gridColor: 165063,
      gridAlpha: 0.11,
      textPlateFill: 16777215,
      textPlateStroke: 13358561,
      antecedentFill: 14742270,
      antecedentStroke: 165063,
      pronounFill: 16708551,
      pronounStroke: 14251782,
      vagueFill: 16770278,
      vagueStroke: 14753096,
      choiceFill: 16710083,
      choiceStroke: 14251782,
      lockedFill: 13761253,
      lockedStroke: 366185,
      traceLocked: 366185,
      traceActive: 165063,
      traceError: 14753096,
      nodeTextColor: "#0f172a",
      nodeMutedColor: "#475569",
      badgeTextColor: "#0369a1",
      css: {
        "--bg-panel": "rgba(255, 255, 255, 0.92)",
        "--bg-panel-solid": "#ffffff",
        "--bg-chip": "#f1f5f9",
        "--bg-chip-hover": "#e2e8f0",
        "--border-subtle": "rgba(2, 132, 199, 0.28)",
        "--border-strong": "rgba(2, 132, 199, 0.72)",
        "--accent-primary": "#0284c7",
        "--accent-locked": "#059669",
        "--accent-warn": "#d97706",
        "--accent-error": "#e11d48",
        "--text-main": "#0f172a",
        "--text-muted": "#475569",
        "--text-on-accent": "#ffffff",
        "--shadow-glow": "0 4px 20px rgba(2, 132, 199, 0.15)"
      }
    }
  };
  var THEME_ORDER = ["midnight", "parchment", "neon", "ivory"];
  function applyThemeCss(themeId) {
    const palette = THEMES[themeId];
    const root = document.documentElement;
    for (const [key, val] of Object.entries(palette.css)) {
      root.style.setProperty(key, val);
    }
    document.body.style.background = `#${palette.bgBase.toString(16).padStart(6, "0")}`;
  }

  // src/scenes/CircuitScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../opt/pillowfort/web-kit/platform.ts
  var HOST_STORAGE_TIMEOUT_MS = 2e3;
  var timedOutStorages = /* @__PURE__ */ new WeakSet();
  function getPillowfort() {
    return globalThis.pillowfort;
  }
  function callHostStorage(storage, fn) {
    if (timedOutStorages.has(storage)) {
      return Promise.reject(new Error("Host storage timed out"));
    }
    return new Promise((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        timedOutStorages.add(storage);
        console.warn(
          "[web-kit] host storage timed out; falling back to localStorage for this session."
        );
        reject(new Error("Host storage timed out"));
      }, HOST_STORAGE_TIMEOUT_MS);
      Promise.resolve().then(fn).then(
        (value) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            resolve(value);
          }
        },
        (err) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            reject(err);
          }
        }
      );
    });
  }
  function readLocalStorage(key, defaultValue) {
    try {
      const raw = globalThis.localStorage?.getItem(key);
      if (raw === null || raw === void 0) return defaultValue;
      return JSON.parse(raw);
    } catch {
      return defaultValue;
    }
  }
  function writeLocalStorage(key, value) {
    try {
      if (value === void 0) {
        globalThis.localStorage?.removeItem(key);
        return;
      }
      const serialized = JSON.stringify(value);
      if (serialized !== void 0) {
        globalThis.localStorage?.setItem(key, serialized);
      }
    } catch {
    }
  }
  async function loadState(key, defaultValue) {
    const storage = getPillowfort()?.storage;
    if (storage?.get) {
      try {
        const value = await callHostStorage(
          storage,
          () => storage.get(key, defaultValue)
        );
        return value === null || value === void 0 ? defaultValue : value;
      } catch {
      }
    }
    return readLocalStorage(key, defaultValue);
  }
  async function saveState(key, value) {
    const storage = getPillowfort()?.storage;
    if (storage?.set) {
      try {
        return await callHostStorage(storage, () => storage.set(key, value));
      } catch {
      }
    }
    writeLocalStorage(key, value);
    return value;
  }
  function mirrorAutoSaveToLocalStorage(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      writeLocalStorage(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      for (const [k, v] of Object.entries(data)) {
        if (v !== void 0) writeLocalStorage(k, v);
      }
    }
  }
  async function persistAutoSaveResult(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      await saveState(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      await Promise.all(
        Object.entries(data).filter(([, v]) => v !== void 0).map(([k, v]) => saveState(k, v))
      );
    }
  }
  function registerAutoSave(callback, options = {}) {
    const storage = getPillowfort()?.storage;
    if (storage?.onAutoSave && !timedOutStorages.has(storage)) {
      return storage.onAutoSave(async (reason) => {
        const data = await callback(reason);
        if (timedOutStorages.has(storage)) {
          await persistAutoSaveResult(data, options);
          return void 0;
        }
        mirrorAutoSaveToLocalStorage(data, options);
        return data;
      }, options);
    }
    let disposed = false;
    const run = async (reason) => {
      if (disposed) return;
      try {
        const data = await callback(reason);
        await persistAutoSaveResult(data, options);
      } catch (error) {
        console.error("[web-kit] auto-save:", error);
      }
    };
    const abort = new AbortController();
    const listenerOpts = { signal: abort.signal };
    const doc = globalThis.document;
    const win = globalThis.window;
    doc?.addEventListener(
      "visibilitychange",
      () => {
        if (doc?.visibilityState === "hidden") void run("visibilitychange");
      },
      listenerOpts
    );
    win?.addEventListener("pagehide", () => void run("pagehide"), listenerOpts);
    const rawInterval = options.intervalMs ?? 1e4;
    let timer = null;
    if (Number.isFinite(rawInterval) && rawInterval > 0) {
      const clampedMs = Math.max(1e3, rawInterval);
      timer = setInterval(() => void run("interval"), clampedMs);
    }
    return () => {
      disposed = true;
      abort.abort();
      if (timer !== null) clearInterval(timer);
    };
  }

  // ../opt/pillowfort/web-kit/audio.ts
  function clamp01(v) {
    return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0;
  }
  async function readSavedMute(key) {
    const val = await loadState(key, null);
    return typeof val === "boolean" ? val : null;
  }
  function writeSavedMute(key, muted) {
    void saveState(key, muted);
  }
  function createAudio(options = {}) {
    let bgmVolume = clamp01(options.bgmVolume ?? 0.5);
    let sfxVolume = clamp01(options.sfxVolume ?? 0.8);
    let muted = Boolean(options.muted ?? false);
    const muteStorageKey = options.muteStorageKey;
    const defaultSfxMinGapMs = Math.max(0, options.defaultSfxMinGapMs ?? 40);
    const now = options.now ?? (() => performance.now());
    let ctx = null;
    let masterGain = null;
    let bgmGain = null;
    let sfxGain = null;
    let disposed = false;
    let muteExplicitlySet = false;
    const rawBytes = /* @__PURE__ */ new Map();
    const decoded = /* @__PURE__ */ new Map();
    const pendingLoads = /* @__PURE__ */ new Map();
    const registeredKeys = /* @__PURE__ */ new Set();
    const pendingDecodes = /* @__PURE__ */ new Map();
    const lastSfxAt = /* @__PURE__ */ new Map();
    let currentBgm = null;
    let pendingBgm = null;
    let loadingBgmKey = null;
    let bgmGeneration = 0;
    if (muteStorageKey) {
      void readSavedMute(muteStorageKey).then((saved) => {
        if (!disposed && !muteExplicitlySet && saved !== null) {
          muted = saved;
          syncGains();
        }
      });
    }
    function syncGains() {
      if (masterGain) masterGain.gain.value = muted ? 0 : 1;
      if (bgmGain) bgmGain.gain.value = bgmVolume;
      if (sfxGain) sfxGain.gain.value = sfxVolume;
    }
    function ensureContext() {
      if (disposed) return null;
      if (ctx) return ctx;
      const ctor = options.createContext ?? (() => {
        const AudioCtx = globalThis.AudioContext ?? globalThis.webkitAudioContext;
        if (!AudioCtx) throw new Error("AudioContext unavailable");
        return new AudioCtx();
      });
      try {
        ctx = ctor();
        masterGain = ctx.createGain();
        bgmGain = ctx.createGain();
        sfxGain = ctx.createGain();
        bgmGain.connect(masterGain);
        sfxGain.connect(masterGain);
        masterGain.connect(ctx.destination);
        syncGains();
        return ctx;
      } catch {
        ctx = null;
        return null;
      }
    }
    async function fetchBytes(url) {
      try {
        const res = await fetch(String(url));
        if (!res.ok) return null;
        return await res.arrayBuffer();
      } catch {
        return null;
      }
    }
    async function resolveBuffer(keyOrUrl) {
      if (disposed) return null;
      const cached = decoded.get(keyOrUrl);
      if (cached) return cached;
      const inflight = pendingDecodes.get(keyOrUrl);
      if (inflight) return inflight;
      const task = (async () => {
        try {
          const pendingLoad = pendingLoads.get(keyOrUrl);
          if (pendingLoad) {
            await pendingLoad;
            if (disposed) return null;
            const afterLoad = decoded.get(keyOrUrl);
            if (afterLoad) return afterLoad;
          }
          const audioCtx = ensureContext();
          if (!audioCtx) return null;
          let bytes = rawBytes.get(keyOrUrl);
          if (!bytes) {
            if (registeredKeys.has(keyOrUrl)) return null;
            const fetched = await fetchBytes(keyOrUrl);
            if (!fetched || disposed) return null;
            bytes = fetched;
          }
          const buf = await audioCtx.decodeAudioData(bytes.slice(0));
          if (disposed) return null;
          rawBytes.delete(keyOrUrl);
          decoded.set(keyOrUrl, buf);
          return buf;
        } catch {
          rawBytes.delete(keyOrUrl);
          return null;
        } finally {
          pendingDecodes.delete(keyOrUrl);
        }
      })();
      pendingDecodes.set(keyOrUrl, task);
      return task;
    }
    function stopBgm(fadeMs = 0) {
      bgmGeneration++;
      pendingBgm = null;
      loadingBgmKey = null;
      if (!currentBgm) return;
      const active = currentBgm;
      currentBgm = null;
      try {
        if (fadeMs > 0 && ctx && active.gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          active.gain.gain.cancelScheduledValues?.(t);
          active.gain.gain.setValueAtTime?.(active.gain.gain.value, t);
          active.gain.gain.linearRampToValueAtTime(0, t + fadeMs / 1e3);
          active.source.stop(t + fadeMs / 1e3);
        } else {
          active.source.stop();
        }
      } catch {
      }
    }
    function startBgmNow(key, opts, gen) {
      loadingBgmKey = key;
      void resolveBuffer(key).then((buffer) => {
        if (gen === bgmGeneration && loadingBgmKey === key) {
          loadingBgmKey = null;
        }
        if (disposed || gen !== bgmGeneration || !buffer || !ctx || !bgmGain) {
          return;
        }
        if (ctx.state === "suspended") {
          pendingBgm = { key, opts };
          return;
        }
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        const targetVol = clamp01(opts.volume ?? 1);
        source.buffer = buffer;
        source.loop = opts.loop ?? true;
        source.connect(gain);
        gain.connect(bgmGain);
        const fadeMs = Math.max(0, opts.fadeMs ?? 0);
        if (fadeMs > 0 && gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          gain.gain.setValueAtTime?.(0, t);
          gain.gain.linearRampToValueAtTime(targetVol, t + fadeMs / 1e3);
        } else {
          gain.gain.value = targetVol;
        }
        source.onended = () => {
          if (currentBgm?.source === source) {
            currentBgm = null;
          }
        };
        source.start();
        currentBgm = { key, source, gain };
      });
    }
    function playBgm(keyOrUrl, opts = {}) {
      if (disposed) return;
      if (currentBgm?.key === keyOrUrl || loadingBgmKey === keyOrUrl) return;
      stopBgm(opts.fadeMs ?? 0);
      const gen = ++bgmGeneration;
      const audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state === "suspended") {
        pendingBgm = { key: keyOrUrl, opts };
        return;
      }
      startBgmNow(keyOrUrl, opts, gen);
    }
    async function unlock() {
      if (disposed) return;
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      if (audioCtx.state === "suspended") {
        try {
          await audioCtx.resume();
        } catch {
          return;
        }
      }
      if (audioCtx.state === "running") {
        abort.abort();
        if (pendingBgm && !disposed) {
          const { key, opts } = pendingBgm;
          pendingBgm = null;
          startBgmNow(key, opts, bgmGeneration);
        }
      }
    }
    const abort = new AbortController();
    const win = globalThis.window;
    if (win?.addEventListener) {
      const onGesture = () => {
        void unlock();
      };
      win.addEventListener("pointerdown", onGesture, { signal: abort.signal });
      win.addEventListener("keydown", onGesture, { signal: abort.signal });
    }
    return {
      get context() {
        return ctx;
      },
      get bgmGain() {
        return bgmGain;
      },
      get sfxGain() {
        return sfxGain;
      },
      unlock,
      async load(tracks) {
        if (disposed) return { loaded: [], failed: Object.keys(tracks) };
        const loaded = [];
        const failed = [];
        await Promise.all(
          Object.entries(tracks).map(([key, url]) => {
            registeredKeys.add(key);
            const task = (async () => {
              const bytes = await fetchBytes(url);
              if (!bytes || disposed) {
                failed.push(key);
                return;
              }
              if (ctx) {
                try {
                  const buf = await ctx.decodeAudioData(bytes.slice(0));
                  if (disposed) {
                    failed.push(key);
                    return;
                  }
                  decoded.set(key, buf);
                  loaded.push(key);
                  return;
                } catch {
                  failed.push(key);
                  return;
                }
              }
              rawBytes.set(key, bytes);
              loaded.push(key);
            })();
            const tracked = task.finally(() => {
              if (pendingLoads.get(key) === tracked) {
                pendingLoads.delete(key);
              }
            });
            pendingLoads.set(key, tracked);
            return tracked;
          })
        );
        return { loaded, failed };
      },
      playBgm,
      stopBgm,
      playSfx(keyOrUrl, opts = {}) {
        if (disposed || muted) return;
        const audioCtx = ensureContext();
        if (!audioCtx || audioCtx.state === "suspended" || !sfxGain) return;
        const minGap = opts.minGapMs ?? defaultSfxMinGapMs;
        const t = now();
        const prev = lastSfxAt.get(keyOrUrl);
        if (minGap > 0 && prev !== void 0 && t - prev < minGap) return;
        lastSfxAt.set(keyOrUrl, t);
        void resolveBuffer(keyOrUrl).then((buffer) => {
          if (disposed || muted || !buffer || !ctx || !sfxGain) return;
          const source = ctx.createBufferSource();
          const gain = ctx.createGain();
          source.buffer = buffer;
          const baseRate = opts.rate ?? 1;
          const jitter = opts.jitter ?? 0;
          if (source.playbackRate) {
            source.playbackRate.value = jitter > 0 ? Math.max(0.25, baseRate + (Math.random() * 2 - 1) * jitter) : baseRate;
          }
          gain.gain.value = clamp01(opts.volume ?? 1);
          source.connect(gain);
          gain.connect(sfxGain);
          source.start();
        });
      },
      setMuted(next) {
        muteExplicitlySet = true;
        muted = Boolean(next);
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
      },
      toggleMute() {
        muteExplicitlySet = true;
        muted = !muted;
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
        return muted;
      },
      isMuted: () => muted,
      setBgmVolume(volume) {
        bgmVolume = clamp01(volume);
        syncGains();
      },
      setSfxVolume(volume) {
        sfxVolume = clamp01(volume);
        syncGains();
      },
      dispose() {
        disposed = true;
        stopBgm();
        abort.abort();
        const toClose = ctx;
        ctx = null;
        masterGain = null;
        bgmGain = null;
        sfxGain = null;
        void toClose?.close?.().catch(() => {
        });
      }
    };
  }

  // src/systems/audio.ts
  var LabAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.32,
        sfxVolume: 0.72,
        muteStorageKey: "clause_and_effect_muted",
        defaultSfxMinGapMs: 35
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load({
        bgm: "assets/audio/bgm_legal_lab.mp3",
        click: "assets/audio/click.wav",
        wire_start: "assets/audio/wire_start.wav",
        lock: "assets/audio/lock.wav",
        chip_snap: "assets/audio/chip_snap.wav",
        error: "assets/audio/error.wav",
        stamp: "assets/audio/stamp.wav",
        theme_switch: "assets/audio/theme_switch.wav"
      });
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.32, fadeMs: 600 });
      }
    }
    playSfx(key, opts) {
      this.mgr.unlock();
      this.mgr.playSfx(key, opts);
    }
    toggleMute() {
      const next = !this.mgr.isMuted();
      this.mgr.setMuted(next);
      return next;
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };
  var labAudio = new LabAudio();

  // src/scenes/CircuitScene.ts
  var CircuitScene = class extends import_phaser.default.Scene {
    bgTile;
    gridGfx;
    ambientGfx;
    baseWireGfx;
    lockedTraceGfx;
    packetGfx;
    dragWireGfx;
    boardContainer;
    sealSprite;
    theme = THEMES.midnight;
    contract = CONTRACTS[0];
    callbacks;
    renderedNodes = /* @__PURE__ */ new Map();
    lockedConnections = /* @__PURE__ */ new Set();
    groundedVagueNodes = /* @__PURE__ */ new Map();
    // nodeId -> chip label
    selectedChipId = null;
    selectedTerminal = null;
    isDraggingWire = false;
    pointerWorld = { x: 0, y: 0 };
    dragStartPos = { x: 0, y: 0 };
    ambientPulses = [];
    simTime = 0;
    mistakesInContract = 0;
    approved = false;
    isInteractive = false;
    resizeHandler;
    constructor() {
      super({ key: "CircuitScene" });
    }
    setCallbacks(cb) {
      this.callbacks = cb;
    }
    preload() {
      this.load.image("blueprint_board", "assets/backgrounds/blueprint_board.png");
      this.load.image("seal_approved", "assets/sprites/seal_approved.png");
      this.load.image("auditor_emblem", "assets/sprites/auditor_emblem.png");
    }
    create() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.bgTile = this.add.tileSprite(0, 0, w, h, "blueprint_board").setOrigin(0, 0);
      this.bgTile.setDepth(0);
      this.gridGfx = this.add.graphics().setDepth(1);
      this.ambientGfx = this.add.graphics().setDepth(2);
      this.baseWireGfx = this.add.graphics().setDepth(3);
      this.boardContainer = this.add.container(0, 0).setDepth(5);
      this.lockedTraceGfx = this.add.graphics().setDepth(8);
      this.packetGfx = this.add.graphics().setDepth(9);
      this.dragWireGfx = this.add.graphics().setDepth(12);
      this.initAmbientPulses(w, h);
      this.applyThemeVisuals();
      this.input.on("pointermove", (pointer) => {
        this.pointerWorld.x = pointer.x;
        this.pointerWorld.y = pointer.y;
      });
      this.input.on("pointerup", (pointer) => {
        if (!this.isInteractive || !this.isDraggingWire || !this.selectedTerminal) {
          this.isDraggingWire = false;
          return;
        }
        const dist = import_phaser.default.Math.Distance.Between(
          this.dragStartPos.x,
          this.dragStartPos.y,
          pointer.x,
          pointer.y
        );
        this.isDraggingWire = false;
        if (dist > 18) {
          const dropTarget = this.findTerminalAt(pointer.x, pointer.y);
          if (dropTarget && (dropTarget.nodeId !== this.selectedTerminal.nodeId || dropTarget.optionId !== this.selectedTerminal.optionId)) {
            this.attemptWire(this.selectedTerminal, dropTarget);
            this.selectedTerminal = null;
            this.redrawAllNodes();
          } else {
            this.selectedTerminal = null;
            this.redrawAllNodes();
          }
        }
      });
      this.input.on("pointerdown", (pointer, currentlyOver) => {
        this.pointerWorld.x = pointer.x;
        this.pointerWorld.y = pointer.y;
        if (currentlyOver.length === 0 && this.selectedTerminal) {
          this.selectedTerminal = null;
          this.isDraggingWire = false;
          this.redrawAllNodes();
        }
      });
      this.resizeHandler = (gameSize) => {
        const nw = Math.max(320, gameSize.width);
        const nh = Math.max(240, gameSize.height);
        this.bgTile.setSize(nw, nh);
        this.initAmbientPulses(nw, nh);
        this.drawBlueprintGrid(nw, nh);
        this.rebuildBoard();
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
      });
      this.drawBlueprintGrid(w, h);
      this.rebuildBoard();
    }
    setInteractiveMode(enabled) {
      this.isInteractive = enabled;
    }
    setTheme(themeId) {
      this.theme = THEMES[themeId];
      this.applyThemeVisuals();
      this.drawBlueprintGrid(this.scale.width, this.scale.height);
      this.rebuildBoard();
    }
    setSelectedChip(chipId) {
      this.selectedChipId = chipId;
      if (chipId && this.selectedTerminal) {
        const node = this.renderedNodes.get(this.selectedTerminal.nodeId);
        if (node && node.def.kind === "vague" && !this.groundedVagueNodes.has(node.def.id)) {
          this.attemptGroundVagueNode(node.def, chipId);
          this.selectedTerminal = null;
        }
      }
      this.redrawAllNodes();
    }
    loadContract(contract) {
      this.contract = contract;
      this.lockedConnections.clear();
      this.groundedVagueNodes.clear();
      this.selectedChipId = null;
      this.selectedTerminal = null;
      this.isDraggingWire = false;
      this.mistakesInContract = 0;
      this.approved = false;
      if (this.sealSprite) {
        this.sealSprite.destroy();
        this.sealSprite = void 0;
      }
      this.rebuildBoard();
      this.emitClarity();
    }
    solveCurrentContract() {
      for (const node of this.contract.nodes) {
        if (node.kind === "vague" && node.requiredChipId) {
          const chip = this.contract.chips.find((c) => c.id === node.requiredChipId);
          if (chip) {
            this.groundedVagueNodes.set(node.id, chip.label);
            this.callbacks?.onChipConsumed(chip.id);
          }
        }
      }
      for (const conn of this.contract.connections) {
        this.lockedConnections.add(conn.id);
      }
      this.redrawAllNodes();
      this.emitClarity();
      this.checkApproval();
    }
    getProgressSnapshot() {
      const total = this.contract.connections.length;
      const locked = this.lockedConnections.size;
      return {
        clarityPct: total > 0 ? Math.round(locked / total * 100) : 100,
        lockedCount: locked,
        totalConnections: total,
        mistakes: this.mistakesInContract,
        approved: this.approved
      };
    }
    stepSimulation(dtSec) {
      this.simTime += dtSec;
      if (!this.bgTile || !this.ambientGfx) return;
      this.bgTile.tilePositionX += dtSec * 5;
      this.bgTile.tilePositionY += dtSec * 2.5;
      this.ambientGfx.clear();
      for (const p of this.ambientPulses) {
        p.t += dtSec * p.speed;
        if (p.t > 1.35) p.t = -0.35;
        const clamped = import_phaser.default.Math.Clamp(p.t, 0, 1);
        const px = import_phaser.default.Math.Linear(p.x0, p.x1, clamped);
        const py = import_phaser.default.Math.Linear(p.y0, p.y1, clamped);
        const alpha = p.t >= 0 && p.t <= 1 ? Math.sin(clamped * Math.PI) * 0.45 : 0;
        if (alpha > 0.01) {
          this.ambientGfx.lineStyle(1.5, this.theme.gridColor, alpha * 0.35);
          this.ambientGfx.lineBetween(p.x0, p.y0, p.x1, p.y1);
          this.ambientGfx.fillStyle(this.theme.traceActive, alpha);
          this.ambientGfx.fillCircle(px, py, 2.5);
        }
      }
      this.drawLockedTraces();
      this.drawActiveWire();
    }
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      this.stepSimulation(dt);
    }
    applyThemeVisuals() {
      if (!this.bgTile) return;
      this.cameras.main.setBackgroundColor(this.theme.bgBase);
      this.bgTile.setTint(this.theme.bgTint);
      this.bgTile.setAlpha(this.theme.isLight ? 0.14 : 0.42);
    }
    initAmbientPulses(w, h) {
      this.ambientPulses = [];
      const lines = 10;
      for (let i = 0; i < lines; i++) {
        const horiz = i % 2 === 0;
        if (horiz) {
          const y = (i + 1) / (lines + 1) * h;
          this.ambientPulses.push({
            x0: 0,
            y0: y,
            x1: w,
            y1: y,
            t: i * 0.23 % 1,
            speed: 0.14 + i % 3 * 0.04
          });
        } else {
          const x = (i + 1) / (lines + 1) * w;
          this.ambientPulses.push({
            x0: x,
            y0: 0,
            x1: x,
            y1: h,
            t: i * 0.31 % 1,
            speed: 0.12 + i % 3 * 0.04
          });
        }
      }
    }
    drawBlueprintGrid(w, h) {
      if (!this.gridGfx) return;
      this.gridGfx.clear();
      const step = 44;
      this.gridGfx.lineStyle(1, this.theme.gridColor, this.theme.gridAlpha);
      for (let x = 0; x <= w; x += step) {
        this.gridGfx.lineBetween(x, 0, x, h);
      }
      for (let y = 0; y <= h; y += step) {
        this.gridGfx.lineBetween(0, y, w, y);
      }
      this.gridGfx.lineStyle(1.5, this.theme.gridColor, this.theme.gridAlpha * 2.5);
      for (let x = step * 2; x < w; x += step * 4) {
        for (let y = step * 2; y < h; y += step * 4) {
          this.gridGfx.lineBetween(x - 4, y, x + 4, y);
          this.gridGfx.lineBetween(x, y - 4, x, y + 4);
        }
      }
    }
    rebuildBoard() {
      if (!this.boardContainer) return;
      this.boardContainer.removeAll(true);
      this.renderedNodes.clear();
      this.baseWireGfx.clear();
      const vw = this.scale.width;
      const vh = this.scale.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const isCompact = vw < 860 || vh < 480;
      const topSafe = isCompact ? 68 : 88;
      const bottomSafe = this.contract.chips.length > 0 ? isCompact ? 112 : 136 : isCompact ? 74 : 92;
      const sideSafe = isCompact ? 20 : 48;
      const availW = Math.max(300, vw - sideSafe * 2);
      const availH = Math.max(180, vh - topSafe - bottomSafe);
      const rowsMap = /* @__PURE__ */ new Map();
      for (const node of this.contract.nodes) {
        const list = rowsMap.get(node.row) ?? [];
        list.push(node);
        rowsMap.set(node.row, list);
      }
      const rowIndices = Array.from(rowsMap.keys()).sort((a, b) => a - b);
      const numRows = rowIndices.length;
      const fontSize = isCompact ? 15 : 18;
      const tagFontSize = isCompact ? 10 : 11;
      const nodeH = isCompact ? 46 : 54;
      const gapX = isCompact ? 14 : 20;
      const measuredWidths = /* @__PURE__ */ new Map();
      const optionWidths = /* @__PURE__ */ new Map();
      for (const node of this.contract.nodes) {
        if (node.kind === "choice" && node.options) {
          const optWs = [];
          let totalW = 14;
          for (const opt of node.options) {
            const tmp = this.add.text(0, 0, opt.label, {
              fontFamily: '"Chakra Petch", sans-serif',
              fontSize: `${fontSize}px`,
              fontStyle: "bold"
            });
            const ow = Math.max(isCompact ? 54 : 66, Math.ceil(tmp.width) + 24);
            tmp.destroy();
            optWs.push(ow);
            totalW += ow + 8;
          }
          totalW += 6;
          optionWidths.set(node.id, optWs);
          measuredWidths.set(node.id, totalW);
        } else {
          const displayStr = this.getNodeDisplayLabel(node);
          const tmp = this.add.text(0, 0, displayStr, {
            fontFamily: '"Chakra Petch", sans-serif',
            fontSize: `${fontSize}px`,
            fontStyle: node.kind === "text" ? "normal" : "bold"
          });
          const extraPad = node.kind === "vague" ? 54 : node.kind === "text" ? 20 : 34;
          const nw = Math.max(isCompact ? 56 : 68, Math.ceil(tmp.width) + extraPad);
          tmp.destroy();
          measuredWidths.set(node.id, nw);
        }
      }
      let maxRowW = 0;
      for (const r of rowIndices) {
        const list = rowsMap.get(r);
        const rw = list.reduce((acc, n) => acc + (measuredWidths.get(n.id) ?? 80), 0) + Math.max(0, list.length - 1) * gapX;
        if (rw > maxRowW) maxRowW = rw;
      }
      const rowSpacing = Math.min(isCompact ? 96 : 128, Math.max(nodeH + 38, availH / Math.max(1, numRows)));
      const totalContentH = (numRows - 1) * rowSpacing + nodeH;
      const scaleX = maxRowW > availW ? availW / maxRowW : 1;
      const scaleY = totalContentH > availH ? availH / totalContentH : 1;
      const boardScale = Math.min(1, scaleX, scaleY);
      const startY = topSafe + availH / 2 - (numRows - 1) * rowSpacing * boardScale / 2;
      rowIndices.forEach((rowIdx, rPos) => {
        const list = rowsMap.get(rowIdx);
        const rawRowW = list.reduce((acc, n) => acc + (measuredWidths.get(n.id) ?? 80), 0) + Math.max(0, list.length - 1) * gapX;
        const scaledRowW = rawRowW * boardScale;
        let cursorX = vw / 2 - scaledRowW / 2;
        const centerY = startY + rPos * rowSpacing * boardScale;
        this.baseWireGfx.lineStyle(2, this.theme.textPlateStroke, 0.55);
        this.baseWireGfx.lineBetween(cursorX + 12, centerY, cursorX + scaledRowW - 12, centerY);
        for (const def of list) {
          const w = (measuredWidths.get(def.id) ?? 80) * boardScale;
          const h = nodeH * boardScale;
          const cx = cursorX + w / 2;
          const cy = centerY;
          cursorX += w + gapX * boardScale;
          const container = this.add.container(cx, cy);
          this.boardContainer.add(container);
          const bg = this.add.graphics();
          container.add(bg);
          const pinSide = rPos === 0 ? "bottom" : "top";
          const pinX = cx;
          const pinY = pinSide === "bottom" ? cy + h / 2 : cy - h / 2;
          const rNode = {
            def,
            x: cx,
            y: cy,
            w,
            h,
            container,
            bg,
            pinX,
            pinY,
            pinSide
          };
          if (def.tag && def.kind !== "text") {
            const tagOffsetY = pinSide === "bottom" ? -h / 2 - 11 * boardScale : h / 2 + 12 * boardScale;
            const tag = this.add.text(0, tagOffsetY, def.tag, {
              fontFamily: '"Space Mono", monospace',
              fontSize: `${Math.max(9, Math.round(tagFontSize * boardScale))}px`,
              color: this.theme.badgeTextColor
            }).setOrigin(0.5, 0.5).setResolution(dpr);
            container.add(tag);
            rNode.tagText = tag;
          }
          if (def.kind === "choice" && def.options) {
            const optWs = optionWidths.get(def.id);
            const renderedOpts = [];
            let ox = -w / 2 + 10 * boardScale;
            const oh = h - 14 * boardScale;
            def.options.forEach((opt, idx) => {
              const ow = optWs[idx] * boardScale;
              const ocx = ox + ow / 2;
              const ocy = 0;
              ox += ow + 8 * boardScale;
              const obg = this.add.graphics();
              container.add(obg);
              const otext = this.add.text(ocx, ocy, opt.label, {
                fontFamily: '"Chakra Petch", sans-serif',
                fontSize: `${Math.max(12, Math.round(fontSize * boardScale))}px`,
                fontStyle: "bold",
                color: this.theme.nodeTextColor
              }).setOrigin(0.5, 0.5).setResolution(dpr);
              container.add(otext);
              const hitZone = this.add.zone(ocx, ocy, ow, oh).setInteractive({ useHandCursor: true });
              container.add(hitZone);
              const worldOptX = cx + ocx;
              const worldOptY = cy + ocy;
              const optPinY = pinSide === "bottom" ? cy + h / 2 : cy - h / 2;
              hitZone.on("pointerdown", (ptr) => {
                this.onTerminalPointerDown(
                  {
                    nodeId: def.id,
                    optionId: opt.id,
                    x: worldOptX,
                    y: worldOptY,
                    pinX: worldOptX,
                    pinY: optPinY,
                    pinSide
                  },
                  ptr
                );
              });
              renderedOpts.push({
                id: opt.id,
                label: opt.label,
                x: ocx,
                y: ocy,
                w: ow,
                h: oh,
                bg: obg,
                text: otext,
                pinX: worldOptX,
                pinY: optPinY,
                hitZone
              });
            });
            rNode.options = renderedOpts;
          } else {
            const label = this.getNodeDisplayLabel(def);
            const text = this.add.text(0, 0, label, {
              fontFamily: '"Chakra Petch", sans-serif',
              fontSize: `${Math.max(12, Math.round(fontSize * boardScale))}px`,
              fontStyle: def.kind === "text" ? "normal" : "bold",
              color: def.kind === "text" ? this.theme.nodeMutedColor : this.theme.nodeTextColor
            }).setOrigin(0.5, 0.5).setResolution(dpr);
            container.add(text);
            rNode.mainText = text;
            if (def.kind !== "text") {
              const hitZone = this.add.zone(0, 0, w, h).setInteractive({ useHandCursor: true });
              container.add(hitZone);
              rNode.hitZone = hitZone;
              hitZone.on("pointerdown", (ptr) => {
                this.onTerminalPointerDown(
                  {
                    nodeId: def.id,
                    x: cx,
                    y: cy,
                    pinX,
                    pinY,
                    pinSide
                  },
                  ptr
                );
              });
            }
          }
          this.renderedNodes.set(def.id, rNode);
        }
      });
      this.redrawAllNodes();
      if (this.approved) {
        this.placeSealSprite(false);
      }
    }
    getNodeDisplayLabel(def) {
      if (def.kind === "vague") {
        const grounded = this.groundedVagueNodes.get(def.id);
        if (grounded) {
          return `${def.baseDemonstrative ?? def.text} ${grounded}`;
        }
        return `${def.text} [ + NOUN ]`;
      }
      return def.text;
    }
    isNodeFullyLocked(nodeId) {
      const related = this.contract.connections.filter(
        (c) => c.fromNodeId === nodeId || c.toNodeId === nodeId
      );
      if (related.length === 0) return false;
      return related.every((c) => this.lockedConnections.has(c.id));
    }
    isChoiceOptionLocked(nodeId, optionId) {
      return this.contract.connections.some(
        (c) => c.toNodeId === nodeId && c.requiredOptionId === optionId && this.lockedConnections.has(c.id)
      );
    }
    redrawAllNodes() {
      const t = this.theme;
      for (const rNode of this.renderedNodes.values()) {
        const { def, bg, w, h } = rNode;
        bg.clear();
        const locked = this.isNodeFullyLocked(def.id);
        const isSelected = this.selectedTerminal?.nodeId === def.id && !this.selectedTerminal.optionId;
        if (def.kind === "text") {
          bg.fillStyle(t.textPlateFill, 0.84);
          bg.lineStyle(1, t.textPlateStroke, 0.7);
          bg.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
          bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
          continue;
        }
        if (def.kind === "choice" && rNode.options) {
          const stroke2 = locked ? t.lockedStroke : t.choiceStroke;
          bg.fillStyle(locked ? t.lockedFill : t.choiceFill, 0.94);
          bg.lineStyle(locked ? 2.5 : 2, stroke2, 1);
          bg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
          bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
          for (const opt of rNode.options) {
            opt.bg.clear();
            const optLocked = this.isChoiceOptionLocked(def.id, opt.id);
            const optSel = this.selectedTerminal?.nodeId === def.id && this.selectedTerminal?.optionId === opt.id;
            const fill2 = optLocked ? t.lockedStroke : optSel ? t.traceActive : t.textPlateFill;
            const border = optLocked ? t.lockedStroke : optSel ? t.traceActive : t.choiceStroke;
            opt.bg.fillStyle(fill2, optLocked || optSel ? 0.28 : 0.9);
            opt.bg.lineStyle(optSel || optLocked ? 2 : 1.5, border, 1);
            opt.bg.fillRoundedRect(opt.x - opt.w / 2, opt.y - opt.h / 2, opt.w, opt.h, 7);
            opt.bg.strokeRoundedRect(opt.x - opt.w / 2, opt.y - opt.h / 2, opt.w, opt.h, 7);
            opt.text.setAlpha(locked && !optLocked ? 0.35 : 1);
            const localPinY2 = rNode.pinSide === "bottom" ? h / 2 : -h / 2;
            bg.fillStyle(optLocked ? t.lockedStroke : optSel ? t.traceActive : t.choiceStroke, 1);
            bg.fillCircle(opt.x, localPinY2, 4.5);
          }
          continue;
        }
        let fill = t.antecedentFill;
        let stroke = t.antecedentStroke;
        if (locked) {
          fill = t.lockedFill;
          stroke = t.lockedStroke;
        } else if (def.kind === "pronoun") {
          fill = t.pronounFill;
          stroke = t.pronounStroke;
        } else if (def.kind === "vague") {
          const grounded = this.groundedVagueNodes.has(def.id);
          fill = grounded ? t.pronounFill : t.vagueFill;
          stroke = grounded ? t.pronounStroke : t.vagueStroke;
        }
        if (isSelected) {
          stroke = t.traceActive;
        }
        if (isSelected || this.selectedChipId && def.kind === "vague" && !this.groundedVagueNodes.has(def.id)) {
          bg.lineStyle(6, t.traceActive, 0.28);
          bg.strokeRoundedRect(-w / 2 - 2, -h / 2 - 2, w + 4, h + 4, 11);
        }
        bg.fillStyle(fill, 0.95);
        bg.lineStyle(isSelected || locked ? 2.5 : 2, stroke, 1);
        bg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
        bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
        const localPinY = rNode.pinSide === "bottom" ? h / 2 : -h / 2;
        bg.fillStyle(stroke, 1);
        bg.fillCircle(0, localPinY, 5);
        bg.fillStyle(t.bgBase, 1);
        bg.fillCircle(0, localPinY, 2);
        if (rNode.mainText) {
          rNode.mainText.setText(this.getNodeDisplayLabel(def));
        }
        if (rNode.tagText && def.kind === "vague") {
          rNode.tagText.setText(
            this.groundedVagueNodes.has(def.id) ? "GROUNDED REF" : "VAGUE REF"
          );
        }
      }
    }
    onTerminalPointerDown(term, ptr) {
      if (!this.isInteractive || this.approved) return;
      labAudio.unlockAndStartBgm();
      const rNode = this.renderedNodes.get(term.nodeId);
      if (!rNode) return;
      if (this.selectedChipId && rNode.def.kind === "vague" && !this.groundedVagueNodes.has(rNode.def.id)) {
        this.attemptGroundVagueNode(rNode.def, this.selectedChipId);
        return;
      }
      if (rNode.def.kind === "vague" && !this.groundedVagueNodes.has(rNode.def.id)) {
        if (this.selectedTerminal) {
          this.triggerError(
            rNode,
            "Ungrounded demonstrative! Attach a Summary Noun chip from the bottom tray first."
          );
          this.selectedTerminal = null;
          this.redrawAllNodes();
          return;
        }
        labAudio.playSfx("click");
        this.selectedTerminal = term;
        this.callbacks?.onFeedback(
          `Select a Summary Noun chip below to ground bare "${rNode.def.text}" before wiring.`,
          "warn"
        );
        this.redrawAllNodes();
        return;
      }
      if (this.selectedTerminal && (this.selectedTerminal.nodeId !== term.nodeId || this.selectedTerminal.optionId !== term.optionId)) {
        const first = this.selectedTerminal;
        this.selectedTerminal = null;
        this.isDraggingWire = false;
        this.attemptWire(first, term);
        this.redrawAllNodes();
        return;
      }
      labAudio.playSfx("wire_start", { rate: 1, jitter: 0.04 });
      this.selectedTerminal = term;
      this.isDraggingWire = true;
      this.dragStartPos = { x: ptr.x, y: ptr.y };
      this.pointerWorld = { x: ptr.x, y: ptr.y };
      this.redrawAllNodes();
    }
    attemptGroundVagueNode(def, chipId) {
      const rNode = this.renderedNodes.get(def.id);
      const chip = this.contract.chips.find((c) => c.id === chipId);
      if (!rNode || !chip) return;
      if (def.requiredChipId === chipId) {
        this.groundedVagueNodes.set(def.id, chip.label);
        this.selectedChipId = null;
        this.callbacks?.onChipConsumed(chipId);
        this.callbacks?.onScoreDelta(75);
        labAudio.playSfx("chip_snap");
        this.spawnSparks(rNode.x, rNode.y, this.theme.traceActive, 14);
        this.rebuildBoard();
        this.callbacks?.onFeedback(
          `Grounded as "${def.baseDemonstrative ?? def.text} ${chip.label}"! Now wire it back to its concrete antecedent.`,
          "success"
        );
      } else {
        this.callbacks?.onClearChipSelection();
        this.selectedChipId = null;
        this.triggerError(
          rNode,
          `"${def.baseDemonstrative ?? def.text} ${chip.label}" doesn't accurately summarize the clause. Pick the precise summary noun.`
        );
      }
    }
    findTerminalAt(wx, wy) {
      for (const rNode of this.renderedNodes.values()) {
        if (rNode.def.kind === "text") continue;
        if (rNode.def.kind === "choice" && rNode.options) {
          for (const opt of rNode.options) {
            const ox = rNode.x + opt.x;
            const oy = rNode.y + opt.y;
            if (Math.abs(wx - ox) <= opt.w / 2 + 8 && Math.abs(wy - oy) <= opt.h / 2 + 10) {
              return {
                nodeId: rNode.def.id,
                optionId: opt.id,
                x: ox,
                y: oy,
                pinX: opt.pinX,
                pinY: opt.pinY,
                pinSide: rNode.pinSide
              };
            }
          }
        } else {
          if (Math.abs(wx - rNode.x) <= rNode.w / 2 + 8 && Math.abs(wy - rNode.y) <= rNode.h / 2 + 10) {
            return {
              nodeId: rNode.def.id,
              x: rNode.x,
              y: rNode.y,
              pinX: rNode.pinX,
              pinY: rNode.pinY,
              pinSide: rNode.pinSide
            };
          }
        }
      }
      return null;
    }
    attemptWire(a, b) {
      const nodeA = this.renderedNodes.get(a.nodeId);
      const nodeB = this.renderedNodes.get(b.nodeId);
      if (!nodeA || !nodeB) return;
      for (const rn of [nodeA, nodeB]) {
        if (rn.def.kind === "vague" && !this.groundedVagueNodes.has(rn.def.id)) {
          this.triggerError(
            rn,
            "Ungrounded demonstrative! Attach a Summary Noun chip from the tray before wiring."
          );
          return;
        }
      }
      const matchingConn = this.contract.connections.find(
        (c) => c.fromNodeId === a.nodeId && c.toNodeId === b.nodeId || c.fromNodeId === b.nodeId && c.toNodeId === a.nodeId
      );
      if (!matchingConn) {
        const related = this.contract.connections.find(
          (c) => !this.lockedConnections.has(c.id) && (c.toNodeId === a.nodeId || c.toNodeId === b.nodeId)
        );
        this.triggerError(
          nodeB,
          related ? related.ruleHint : "Mismatched circuit! Wire each pronoun or agreement switch to its exact subject/antecedent."
        );
        return;
      }
      if (this.lockedConnections.has(matchingConn.id)) {
        this.callbacks?.onFeedback("That circuit trace is already locked!", "info");
        return;
      }
      if (matchingConn.requiredOptionId) {
        const chosenOptionId = a.nodeId === matchingConn.toNodeId ? a.optionId : b.optionId;
        if (chosenOptionId !== matchingConn.requiredOptionId) {
          this.triggerError(nodeB, matchingConn.ruleHint);
          return;
        }
      }
      this.lockedConnections.add(matchingConn.id);
      labAudio.playSfx("lock", { rate: 0.98 + this.lockedConnections.size * 0.04 });
      const flashRgb = import_phaser.default.Display.Color.IntegerToRGB(this.theme.traceLocked);
      this.cameras.main.flash(160, flashRgb.r, flashRgb.g, flashRgb.b, false, void 0, void 0);
      this.spawnSparks(a.pinX, a.pinY, this.theme.traceLocked, 12);
      this.spawnSparks(b.pinX, b.pinY, this.theme.traceLocked, 12);
      const targetNode = this.renderedNodes.get(matchingConn.toNodeId);
      if (targetNode) {
        this.tweens.add({
          targets: targetNode.container,
          scaleX: 1.07,
          scaleY: 1.07,
          duration: 95,
          yoyo: true,
          ease: "Quad.easeOut"
        });
      }
      this.callbacks?.onScoreDelta(150);
      this.callbacks?.onFeedback(matchingConn.lockNote, "success");
      this.redrawAllNodes();
      this.emitClarity();
      this.checkApproval();
    }
    triggerError(rNode, message) {
      this.mistakesInContract += 1;
      labAudio.playSfx("error");
      this.callbacks?.onMistake();
      this.callbacks?.onFeedback(message, "error");
      this.spawnSparks(rNode.x, rNode.y, this.theme.traceError, 10);
      const origX = rNode.x;
      this.tweens.add({
        targets: rNode.container,
        x: origX - 7,
        duration: 45,
        yoyo: true,
        repeat: 3,
        onComplete: () => {
          rNode.container.x = origX;
        }
      });
    }
    emitClarity() {
      const total = this.contract.connections.length;
      const locked = this.lockedConnections.size;
      const pct = total > 0 ? Math.round(locked / total * 100) : 100;
      this.callbacks?.onClarityChange(pct, locked, total);
    }
    checkApproval() {
      if (this.approved) return;
      if (this.lockedConnections.size >= this.contract.connections.length) {
        this.approved = true;
        labAudio.playSfx("stamp");
        this.cameras.main.shake(150, 4e-3);
        this.placeSealSprite(true);
        this.callbacks?.onContractApproved(this.contract, this.mistakesInContract);
      }
    }
    placeSealSprite(animate) {
      if (this.sealSprite) {
        this.sealSprite.destroy();
      }
      const vw = this.scale.width;
      const vh = this.scale.height;
      const isCompact = vw < 860 || vh < 480;
      const targetScale = isCompact ? 0.18 : 0.25;
      const sx = vw - (isCompact ? 68 : 110);
      const sy = isCompact ? vh * 0.42 : vh * 0.32;
      this.sealSprite = this.add.image(sx, sy, "seal_approved").setDepth(14).setAngle(-12);
      if (animate) {
        this.sealSprite.setScale(targetScale * 2.1).setAlpha(0);
        this.tweens.add({
          targets: this.sealSprite,
          scale: targetScale,
          alpha: 0.96,
          duration: 240,
          ease: "Back.easeOut"
        });
        this.spawnSparks(sx, sy, this.theme.traceLocked, 24);
      } else {
        this.sealSprite.setScale(targetScale).setAlpha(0.96);
      }
    }
    spawnSparks(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + import_phaser.default.Math.FloatBetween(-0.2, 0.2);
        const speed = import_phaser.default.Math.FloatBetween(36, 115);
        const dot = this.add.circle(x, y, import_phaser.default.Math.FloatBetween(2, 4), color, 1).setDepth(15);
        this.tweens.add({
          targets: dot,
          x: x + Math.cos(angle) * speed,
          y: y + Math.sin(angle) * speed,
          alpha: 0,
          scale: 0.2,
          duration: import_phaser.default.Math.Between(240, 420),
          ease: "Cubic.easeOut",
          onComplete: () => dot.destroy()
        });
      }
    }
    getConnectionEndpoints(conn) {
      const fromNode = this.renderedNodes.get(conn.fromNodeId);
      const toNode = this.renderedNodes.get(conn.toNodeId);
      if (!fromNode || !toNode) return null;
      let x1 = toNode.pinX;
      let y1 = toNode.pinY;
      if (toNode.def.kind === "choice" && toNode.options && conn.requiredOptionId) {
        const opt = toNode.options.find((o) => o.id === conn.requiredOptionId);
        if (opt) {
          x1 = opt.pinX;
          y1 = opt.pinY;
        }
      }
      return {
        x0: fromNode.pinX,
        y0: fromNode.pinY,
        x1,
        y1
      };
    }
    buildOrthogonalPath(x0, y0, x1, y1, laneOffset) {
      const midY = Math.abs(y1 - y0) < 24 ? y0 + (y0 < this.scale.height * 0.5 ? 26 + laneOffset : -26 - laneOffset) : (y0 + y1) / 2 + laneOffset;
      return [
        new import_phaser.default.Math.Vector2(x0, y0),
        new import_phaser.default.Math.Vector2(x0, midY),
        new import_phaser.default.Math.Vector2(x1, midY),
        new import_phaser.default.Math.Vector2(x1, y1)
      ];
    }
    drawLockedTraces() {
      this.lockedTraceGfx.clear();
      this.packetGfx.clear();
      let laneIdx = 0;
      for (const conn of this.contract.connections) {
        if (!this.lockedConnections.has(conn.id)) continue;
        const pts = this.getConnectionEndpoints(conn);
        if (!pts) continue;
        const offset = (laneIdx % 3 - 1) * 9;
        laneIdx++;
        const path = this.buildOrthogonalPath(pts.x0, pts.y0, pts.x1, pts.y1, offset);
        this.lockedTraceGfx.lineStyle(8, this.theme.traceLocked, 0.22);
        this.strokePolyline(this.lockedTraceGfx, path);
        this.lockedTraceGfx.lineStyle(3, this.theme.traceLocked, 0.96);
        this.strokePolyline(this.lockedTraceGfx, path);
        this.lockedTraceGfx.fillStyle(this.theme.traceLocked, 1);
        for (const p of path) {
          this.lockedTraceGfx.fillCircle(p.x, p.y, 3.5);
        }
        const t = (this.simTime * 0.65 + laneIdx * 0.27) % 1;
        const pos = this.samplePolyline(path, t);
        this.packetGfx.fillStyle(16777215, 0.95);
        this.packetGfx.fillCircle(pos.x, pos.y, 4);
        this.packetGfx.fillStyle(this.theme.traceLocked, 0.45);
        this.packetGfx.fillCircle(pos.x, pos.y, 8);
      }
    }
    drawActiveWire() {
      this.dragWireGfx.clear();
      if (!this.selectedTerminal) return;
      const sx = this.selectedTerminal.pinX;
      const sy = this.selectedTerminal.pinY;
      const tx = this.pointerWorld.x || sx;
      const ty = this.pointerWorld.y || sy;
      const path = this.buildOrthogonalPath(sx, sy, tx, ty, 0);
      this.dragWireGfx.lineStyle(7, this.theme.traceActive, 0.24);
      this.strokePolyline(this.dragWireGfx, path);
      this.dragWireGfx.lineStyle(2.5, this.theme.traceActive, 0.95);
      this.strokePolyline(this.dragWireGfx, path);
      const pulse = 5 + Math.sin(this.simTime * 10) * 1.5;
      this.dragWireGfx.fillStyle(this.theme.traceActive, 0.95);
      this.dragWireGfx.fillCircle(tx, ty, pulse);
    }
    strokePolyline(gfx, pts) {
      if (pts.length < 2) return;
      gfx.beginPath();
      gfx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        gfx.lineTo(pts[i].x, pts[i].y);
      }
      gfx.strokePath();
    }
    samplePolyline(pts, t) {
      const segLens = [];
      let total = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const d = import_phaser.default.Math.Distance.Between(pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y);
        segLens.push(d);
        total += d;
      }
      if (total <= 1e-3) return { x: pts[0].x, y: pts[0].y };
      let target = t * total;
      for (let i = 0; i < segLens.length; i++) {
        if (target <= segLens[i] || i === segLens.length - 1) {
          const localT = segLens[i] > 0 ? target / segLens[i] : 0;
          return {
            x: import_phaser.default.Math.Linear(pts[i].x, pts[i + 1].x, localT),
            y: import_phaser.default.Math.Linear(pts[i].y, pts[i + 1].y, localT)
          };
        }
        target -= segLens[i];
      }
      return { x: pts[pts.length - 1].x, y: pts[pts.length - 1].y };
    }
  };

  // src/systems/storage.ts
  var SAVE_KEY = "clause_effect_progress_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    clearedIds: [],
    selectedTheme: "midnight",
    unlockedThemes: ["midnight"]
  };
  async function loadProgress() {
    const raw = await loadState(SAVE_KEY, null);
    if (!raw || typeof raw !== "object") {
      return {
        ...DEFAULT_SAVE,
        clearedIds: [],
        unlockedThemes: ["midnight"]
      };
    }
    const clearedIds = Array.isArray(raw.clearedIds) ? raw.clearedIds.filter((x) => typeof x === "string") : [];
    const unlockedThemes = computeUnlockedThemes(clearedIds, raw.unlockedThemes);
    const selectedTheme = typeof raw.selectedTheme === "string" && unlockedThemes.includes(raw.selectedTheme) ? raw.selectedTheme : "midnight";
    return {
      schemaVersion: 1,
      highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
      clearedIds,
      selectedTheme,
      unlockedThemes
    };
  }
  function computeUnlockedThemes(clearedIds, existing) {
    const set = /* @__PURE__ */ new Set(["midnight"]);
    if (Array.isArray(existing)) {
      for (const item of existing) {
        if (typeof item === "string" && item in THEMES) {
          set.add(item);
        }
      }
    }
    const count = clearedIds.length;
    for (const id of THEME_ORDER) {
      if (count >= THEMES[id].unlockRequirement) {
        set.add(id);
      }
    }
    return THEME_ORDER.filter((id) => set.has(id));
  }
  async function saveProgress(data) {
    await saveState(SAVE_KEY, data);
  }
  function bindAutoSave(getSnapshot) {
    return registerAutoSave(() => getSnapshot(), {
      intervalMs: 12e3,
      key: SAVE_KEY
    });
  }

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/ui/HudController.ts
  var HudController = class extends eventemitter3_default {
    titleOverlay = document.getElementById("title-overlay");
    topBar = document.getElementById("top-bar");
    bottomDock = document.getElementById("bottom-dock");
    approvalOverlay = document.getElementById("approval-overlay");
    victoryOverlay = document.getElementById("victory-overlay");
    themeToast = document.getElementById("theme-toast");
    contractBadge = document.getElementById("contract-badge");
    contractTitle = document.getElementById("contract-title");
    contractPills = document.getElementById("contract-pills");
    clarityFill = document.getElementById("clarity-fill");
    clarityPct = document.getElementById("clarity-pct");
    scoreVal = document.getElementById("score-val");
    themeName = document.getElementById("theme-name");
    btnTheme = document.getElementById("btn-theme");
    btnReset = document.getElementById("btn-reset");
    btnMute = document.getElementById("btn-mute");
    btnStart = document.getElementById("btn-start");
    btnNext = document.getElementById("btn-next-contract");
    btnReplay = document.getElementById("btn-replay");
    feedbackBanner = document.getElementById("feedback-banner");
    chipTrayWrap = document.getElementById("chip-tray-wrap");
    chipList = document.getElementById("chip-list");
    approvalDetail = document.getElementById("approval-detail");
    finalScore = document.getElementById("final-score");
    finalAccuracy = document.getElementById("final-accuracy");
    finalThemes = document.getElementById("final-themes");
    selectedChipId = null;
    usedChipIds = /* @__PURE__ */ new Set();
    toastTimer = null;
    currentContract = CONTRACTS[0];
    constructor() {
      super();
      this.btnStart.addEventListener("click", () => {
        this.emit("startGame");
      });
      this.btnReset.addEventListener("click", () => {
        this.emit("resetContract");
      });
      this.btnTheme.addEventListener("click", () => {
        this.emit("cycleTheme");
      });
      this.btnMute.addEventListener("click", () => {
        this.emit("toggleMute");
      });
      this.btnNext.addEventListener("click", () => {
        this.emit("nextContract");
      });
      this.btnReplay.addEventListener("click", () => {
        this.emit("replayAll");
      });
      window.addEventListener("keydown", (ev) => {
        if (ev.repeat) return;
        if (ev.key === "r" || ev.key === "R") {
          if (this.topBar.classList.contains("visible")) {
            this.emit("resetContract");
          }
        } else if (ev.key === "m" || ev.key === "M") {
          this.emit("toggleMute");
        } else if (ev.key === "t" || ev.key === "T") {
          this.emit("cycleTheme");
        } else if (ev.key === "Enter" || ev.key === " ") {
          if (!this.titleOverlay.classList.contains("hidden")) {
            ev.preventDefault();
            this.emit("startGame");
          } else if (this.approvalOverlay.classList.contains("visible")) {
            ev.preventDefault();
            this.emit("nextContract");
          }
        }
      });
    }
    showTitle() {
      this.titleOverlay.classList.remove("hidden");
      this.topBar.classList.remove("visible");
      this.bottomDock.classList.remove("visible");
      this.approvalOverlay.classList.remove("visible");
      this.victoryOverlay.classList.remove("visible");
    }
    showPlaying() {
      this.titleOverlay.classList.add("hidden");
      this.topBar.classList.add("visible");
      this.bottomDock.classList.add("visible");
      this.victoryOverlay.classList.remove("visible");
    }
    updateContract(contract, activeIndex, clearedIds) {
      this.currentContract = contract;
      this.selectedChipId = null;
      this.usedChipIds.clear();
      this.approvalOverlay.classList.remove("visible");
      if (this.topBar.classList.contains("visible")) {
        this.bottomDock.classList.add("visible");
      }
      const numStr = String(contract.number).padStart(2, "0");
      const totStr = String(CONTRACTS.length).padStart(2, "0");
      this.contractBadge.textContent = `CONTRACT ${numStr}/${totStr}`;
      this.contractTitle.textContent = contract.title;
      this.contractPills.innerHTML = "";
      CONTRACTS.forEach((c, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "c-pill";
        if (idx === activeIndex) btn.classList.add("active");
        if (clearedIds.includes(c.id)) btn.classList.add("cleared");
        btn.textContent = String(c.number);
        btn.title = `Contract ${c.number}: ${c.title}`;
        btn.addEventListener("click", () => {
          this.emit("selectContract", idx);
        });
        this.contractPills.appendChild(btn);
      });
      this.renderChips();
      this.setFeedback(contract.briefing, "info");
    }
    renderChips() {
      const chips = this.currentContract.chips;
      if (!chips || chips.length === 0) {
        this.chipTrayWrap.classList.add("hidden");
        this.chipList.innerHTML = "";
        return;
      }
      this.chipTrayWrap.classList.remove("hidden");
      this.chipList.innerHTML = "";
      for (const chip of chips) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "noun-chip";
        if (this.usedChipIds.has(chip.id)) {
          btn.classList.add("used");
        } else if (this.selectedChipId === chip.id) {
          btn.classList.add("selected");
        }
        btn.textContent = `+ ${chip.label}`;
        btn.addEventListener("click", () => {
          if (this.usedChipIds.has(chip.id)) return;
          this.selectedChipId = this.selectedChipId === chip.id ? null : chip.id;
          this.renderChips();
          this.emit("selectChip", this.selectedChipId);
        });
        this.chipList.appendChild(btn);
      }
    }
    markChipUsed(chipId) {
      this.usedChipIds.add(chipId);
      if (this.selectedChipId === chipId) {
        this.selectedChipId = null;
      }
      this.renderChips();
    }
    clearSelectedChip() {
      if (this.selectedChipId !== null) {
        this.selectedChipId = null;
        this.renderChips();
      }
    }
    setClarity(pct) {
      const clamped = Math.max(0, Math.min(100, Math.round(pct)));
      this.clarityFill.style.width = `${clamped}%`;
      this.clarityPct.textContent = `${clamped}%`;
    }
    setScore(score) {
      this.scoreVal.textContent = String(score);
    }
    setThemeDisplay(themeId, unlockedCount, totalThemes) {
      this.themeName.textContent = `${THEMES[themeId].name} (${unlockedCount}/${totalThemes})`;
    }
    setMuted(muted) {
      this.btnMute.textContent = muted ? "Audio: OFF" : "Audio: ON";
    }
    setFeedback(message, tone = "info") {
      this.feedbackBanner.textContent = message;
      this.feedbackBanner.className = `hud-interactive ${tone}`;
    }
    showApproval(isLastContract, detail) {
      this.bottomDock.classList.remove("visible");
      this.approvalDetail.textContent = detail;
      this.btnNext.innerHTML = isLastContract ? "Complete Audit &rarr;" : "Next Contract &rarr;";
      this.approvalOverlay.classList.add("visible");
    }
    hideApproval() {
      this.approvalOverlay.classList.remove("visible");
      if (this.topBar.classList.contains("visible")) {
        this.bottomDock.classList.add("visible");
      }
    }
    showVictory(score, accuracyPct, unlockedThemes, totalThemes) {
      this.approvalOverlay.classList.remove("visible");
      this.finalScore.textContent = String(score);
      this.finalAccuracy.textContent = `${Math.round(accuracyPct)}%`;
      this.finalThemes.textContent = `${unlockedThemes}/${totalThemes}`;
      this.victoryOverlay.classList.add("visible");
    }
    showThemeToast(message) {
      this.themeToast.textContent = message;
      this.themeToast.classList.add("visible");
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.themeToast.classList.remove("visible");
        this.toastTimer = null;
      }, 2800);
    }
  };

  // src/main.ts
  function enableTileSpriteHardwareRepeat(game) {
    const nodes = game.renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched || !texturer.run) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f?.u0 === 0 && f?.v0 === 1 && f?.u1 === 1 && f?.v1 === 0;
      if (submitter._renderOptions) {
        submitter._renderOptions.wrapFrame = !hwRepeat;
      }
      if (hwRepeat && this.uvMatrix) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  async function bootstrap() {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
    const saveData = await loadProgress();
    applyThemeCss(saveData.selectedTheme);
    const hud = new HudController();
    const scene = new CircuitScene();
    let screen = "title";
    let currentContractIdx = 0;
    let score = 0;
    let totalMistakes = 0;
    let totalLocks = 0;
    let paused = false;
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: THEMES[saveData.selectedTheme].bgBase,
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: (g) => {
          enableTileSpriteHardwareRepeat(g);
        }
      },
      scene: [scene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    void labAudio.init();
    hud.setMuted(labAudio.isMuted());
    hud.setThemeDisplay(
      saveData.selectedTheme,
      saveData.unlockedThemes.length,
      THEME_ORDER.length
    );
    const syncWindowState = () => {
      const snap = scene.getProgressSnapshot();
      const state = {
        screen,
        score,
        lives: Math.max(0, 3 - snap.mistakes),
        contractIndex: currentContractIdx,
        contractTotal: CONTRACTS.length,
        contractTitle: CONTRACTS[currentContractIdx].title,
        clarityPct: snap.clarityPct,
        lockedCount: snap.lockedCount,
        totalConnections: snap.totalConnections,
        mistakes: snap.mistakes,
        theme: saveData.selectedTheme,
        approved: snap.approved,
        player: { x: Math.round(game.scale.width / 2), y: Math.round(game.scale.height / 2) }
      };
      if (window.game) {
        window.game.state = state;
      }
    };
    const loadContractAt = (idx) => {
      currentContractIdx = import_phaser2.default.Math.Clamp(idx, 0, CONTRACTS.length - 1);
      const contract = CONTRACTS[currentContractIdx];
      scene.loadContract(contract);
      hud.updateContract(contract, currentContractIdx, saveData.clearedIds);
      hud.setScore(score);
      syncWindowState();
    };
    scene.setCallbacks({
      onFeedback: (msg, tone) => {
        hud.setFeedback(msg, tone);
      },
      onClarityChange: (pct) => {
        hud.setClarity(pct);
        syncWindowState();
      },
      onScoreDelta: (delta) => {
        score += delta;
        totalLocks += 1;
        hud.setScore(score);
        if (score > saveData.highScore) {
          saveData.highScore = score;
        }
        syncWindowState();
      },
      onMistake: () => {
        totalMistakes += 1;
        syncWindowState();
      },
      onChipConsumed: (chipId) => {
        hud.markChipUsed(chipId);
      },
      onClearChipSelection: () => {
        hud.clearSelectedChip();
      },
      onContractApproved: (contract, mistakesInContract) => {
        const bonus = mistakesInContract === 0 ? 250 : Math.max(50, 200 - mistakesInContract * 50);
        score += bonus;
        hud.setScore(score);
        if (score > saveData.highScore) {
          saveData.highScore = score;
        }
        const prevUnlocked = new Set(saveData.unlockedThemes);
        if (!saveData.clearedIds.includes(contract.id)) {
          saveData.clearedIds.push(contract.id);
        }
        saveData.unlockedThemes = computeUnlockedThemes(
          saveData.clearedIds,
          saveData.unlockedThemes
        );
        for (const themeId of saveData.unlockedThemes) {
          if (!prevUnlocked.has(themeId)) {
            hud.showThemeToast(`Theme Unlocked: ${THEMES[themeId].name}!`);
          }
        }
        hud.setThemeDisplay(
          saveData.selectedTheme,
          saveData.unlockedThemes.length,
          THEME_ORDER.length
        );
        void saveProgress(saveData);
        const isLast = currentContractIdx >= CONTRACTS.length - 1;
        const detail = mistakesInContract === 0 ? `Flawless audit! +${bonus} Integrity Bonus.` : `All pronoun chains verified! +${bonus} Completion Bonus.`;
        hud.showApproval(isLast, detail);
        syncWindowState();
      }
    });
    hud.on("startGame", () => {
      labAudio.unlockAndStartBgm();
      labAudio.playSfx("click");
      screen = "playing";
      hud.showPlaying();
      scene.setInteractiveMode(true);
      scene.setTheme(saveData.selectedTheme);
      loadContractAt(currentContractIdx);
    });
    hud.on("selectChip", (chipId) => {
      labAudio.playSfx("click");
      scene.setSelectedChip(chipId);
    });
    hud.on("selectContract", (idx) => {
      labAudio.playSfx("click");
      loadContractAt(idx);
    });
    hud.on("resetContract", () => {
      labAudio.playSfx("click");
      loadContractAt(currentContractIdx);
    });
    hud.on("nextContract", () => {
      labAudio.playSfx("click");
      if (currentContractIdx < CONTRACTS.length - 1) {
        loadContractAt(currentContractIdx + 1);
      } else {
        screen = "gameover";
        const totalAttempts = Math.max(1, totalLocks + totalMistakes);
        const accuracy = totalLocks / totalAttempts * 100;
        hud.showVictory(
          score,
          accuracy,
          saveData.unlockedThemes.length,
          THEME_ORDER.length
        );
        syncWindowState();
      }
    });
    hud.on("replayAll", () => {
      labAudio.playSfx("click");
      score = 0;
      totalMistakes = 0;
      totalLocks = 0;
      screen = "playing";
      hud.showPlaying();
      scene.setInteractiveMode(true);
      loadContractAt(0);
    });
    hud.on("cycleTheme", () => {
      const unlocked = saveData.unlockedThemes;
      if (unlocked.length <= 1) {
        labAudio.playSfx("click");
        const nextTheme = THEMES[THEME_ORDER[1]];
        hud.showThemeToast(
          `Clear ${nextTheme.unlockRequirement} contracts to unlock ${nextTheme.name}`
        );
        return;
      }
      const idx = unlocked.indexOf(saveData.selectedTheme);
      const nextId = unlocked[(idx + 1) % unlocked.length];
      saveData.selectedTheme = nextId;
      applyThemeCss(nextId);
      scene.setTheme(nextId);
      hud.setThemeDisplay(nextId, unlocked.length, THEME_ORDER.length);
      labAudio.playSfx("theme_switch");
      void saveProgress(saveData);
      syncWindowState();
    });
    hud.on("toggleMute", () => {
      const muted = labAudio.toggleMute();
      hud.setMuted(muted);
    });
    bindAutoSave(() => ({ ...saveData }));
    const handle = {
      state: {
        screen: "title",
        score: 0,
        lives: 3,
        contractIndex: 0,
        contractTotal: CONTRACTS.length,
        contractTitle: CONTRACTS[0].title,
        clarityPct: 0,
        lockedCount: 0,
        totalConnections: CONTRACTS[0].connections.length,
        mistakes: 0,
        theme: saveData.selectedTheme,
        approved: false,
        player: { x: 0, y: 0 }
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(dt);
        }
        syncWindowState();
      },
      pause() {
        paused = true;
        game.scene.pause("CircuitScene");
      },
      resume() {
        if (paused) {
          paused = false;
          game.scene.resume("CircuitScene");
        }
      },
      loadContract(index) {
        if (screen === "title") {
          screen = "playing";
          hud.showPlaying();
          scene.setInteractiveMode(true);
        }
        loadContractAt(index);
      },
      solveCurrentContract() {
        scene.solveCurrentContract();
      }
    };
    window.game = handle;
    game.events.once("ready", () => {
      scene.setTheme(saveData.selectedTheme);
      syncWindowState();
    });
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVh3S2FuMC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvZGF0YS9jb250cmFjdHMudHMiLCAiLi4vc3JjL2RhdGEvdGhlbWVzLnRzIiwgIi4uL3NyYy9zY2VuZXMvQ2lyY3VpdFNjZW5lLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvc3lzdGVtcy9hdWRpby50cyIsICIuLi9zcmMvc3lzdGVtcy9zdG9yYWdlLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL3VpL0h1ZENvbnRyb2xsZXIudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IENPTlRSQUNUUyB9IGZyb20gJy4vZGF0YS9jb250cmFjdHMnO1xuaW1wb3J0IHsgYXBwbHlUaGVtZUNzcywgVEhFTUVfT1JERVIsIFRIRU1FUyB9IGZyb20gJy4vZGF0YS90aGVtZXMnO1xuaW1wb3J0IHsgQ2lyY3VpdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQ2lyY3VpdFNjZW5lJztcbmltcG9ydCB7IGxhYkF1ZGlvIH0gZnJvbSAnLi9zeXN0ZW1zL2F1ZGlvJztcbmltcG9ydCB7XG4gIGJpbmRBdXRvU2F2ZSxcbiAgY29tcHV0ZVVubG9ja2VkVGhlbWVzLFxuICBsb2FkUHJvZ3Jlc3MsXG4gIHNhdmVQcm9ncmVzcyxcbn0gZnJvbSAnLi9zeXN0ZW1zL3N0b3JhZ2UnO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4vdWkvSHVkQ29udHJvbGxlcic7XG5pbXBvcnQgdHlwZSB7IEdhbWVIYW5kbGUsIEdhbWVTdGF0ZVNuYXBzaG90LCBTYXZlRGF0YSwgVGhlbWVJZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3Qgbm9kZXMgPSAoZ2FtZS5yZW5kZXJlciBhcyB1bmtub3duIGFzIHsgcmVuZGVyTm9kZXM/OiB7IGdldE5vZGU/OiAobjogc3RyaW5nKSA9PiB1bmtub3duIH0gfSk/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJykgYXMgeyBfcmVuZGVyT3B0aW9ucz86IHsgd3JhcEZyYW1lPzogYm9vbGVhbiB9IH0gfCB1bmRlZmluZWQ7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJykgYXMge1xuICAgIF9od1JlcGVhdFBhdGNoZWQ/OiBib29sZWFuO1xuICAgIHJ1bj86IChjdHg6IHVua25vd24sIGdvOiB7IGlzQ3JvcHBlZD86IGJvb2xlYW4gfSwgZWw6IHVua25vd24pID0+IHZvaWQ7XG4gICAgZnJhbWU/OiB7IHNvdXJjZT86IHsgZ2xUZXh0dXJlPzogeyB3cmFwUz86IG51bWJlcjsgd3JhcFQ/OiBudW1iZXIgfSB9OyB1MDogbnVtYmVyOyB2MDogbnVtYmVyOyB1MTogbnVtYmVyOyB2MTogbnVtYmVyIH07XG4gICAgdXZNYXRyaXg/OiB7IHF1YWQ6IG51bWJlcltdIH07XG4gIH0gfCB1bmRlZmluZWQ7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkIHx8ICF0ZXh0dXJlci5ydW4pIHJldHVybjtcbiAgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCA9IHRydWU7XG4gIGNvbnN0IG9yaWdSdW4gPSB0ZXh0dXJlci5ydW47XG4gIHRleHR1cmVyLnJ1biA9IGZ1bmN0aW9uIChjdHg6IHVua25vd24sIGdvOiB7IGlzQ3JvcHBlZD86IGJvb2xlYW4gfSwgZWw6IHVua25vd24pIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGY/LnUwID09PSAwICYmXG4gICAgICBmPy52MCA9PT0gMSAmJlxuICAgICAgZj8udTEgPT09IDEgJiZcbiAgICAgIGY/LnYxID09PSAwO1xuICAgIGlmIChzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMpIHtcbiAgICAgIHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucy53cmFwRnJhbWUgPSAhaHdSZXBlYXQ7XG4gICAgfVxuICAgIGlmIChod1JlcGVhdCAmJiB0aGlzLnV2TWF0cml4KSB7XG4gICAgICBjb25zdCBxID0gdGhpcy51dk1hdHJpeC5xdWFkO1xuICAgICAgcVsxXSA9IDEgLSBxWzFdO1xuICAgICAgcVszXSA9IDEgLSBxWzNdO1xuICAgICAgcVs1XSA9IDEgLSBxWzVdO1xuICAgICAgcVs3XSA9IDEgLSBxWzddO1xuICAgIH1cbiAgfTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGZvciBidW5kbGVkIE9GTCBmb250cyBiZWZvcmUgcmVuZGVyaW5nIFBoYXNlciBjYW52YXMgdGV4dFxuICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH1cblxuICBjb25zdCBzYXZlRGF0YTogU2F2ZURhdGEgPSBhd2FpdCBsb2FkUHJvZ3Jlc3MoKTtcbiAgYXBwbHlUaGVtZUNzcyhzYXZlRGF0YS5zZWxlY3RlZFRoZW1lKTtcblxuICBjb25zdCBodWQgPSBuZXcgSHVkQ29udHJvbGxlcigpO1xuICBjb25zdCBzY2VuZSA9IG5ldyBDaXJjdWl0U2NlbmUoKTtcblxuICBsZXQgc2NyZWVuOiAndGl0bGUnIHwgJ3BsYXlpbmcnIHwgJ2dhbWVvdmVyJyA9ICd0aXRsZSc7XG4gIGxldCBjdXJyZW50Q29udHJhY3RJZHggPSAwO1xuICBsZXQgc2NvcmUgPSAwO1xuICBsZXQgdG90YWxNaXN0YWtlcyA9IDA7XG4gIGxldCB0b3RhbExvY2tzID0gMDtcbiAgbGV0IHBhdXNlZCA9IGZhbHNlO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiBUSEVNRVNbc2F2ZURhdGEuc2VsZWN0ZWRUaGVtZV0uYmdCYXNlLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgY2FsbGJhY2tzOiB7XG4gICAgICBwb3N0Qm9vdDogKGcpID0+IHtcbiAgICAgICAgZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGcpO1xuICAgICAgfSxcbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVdLFxuICB9KTtcblxuICAvLyBXZWJHTCBjb250ZXh0IGxvc3MgZ3VhcmRcbiAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgLy8gU3RhcnQgbG9hZGluZyBhdWRpbyBhc3luY2hyb25vdXNseVxuICB2b2lkIGxhYkF1ZGlvLmluaXQoKTtcbiAgaHVkLnNldE11dGVkKGxhYkF1ZGlvLmlzTXV0ZWQoKSk7XG4gIGh1ZC5zZXRUaGVtZURpc3BsYXkoXG4gICAgc2F2ZURhdGEuc2VsZWN0ZWRUaGVtZSxcbiAgICBzYXZlRGF0YS51bmxvY2tlZFRoZW1lcy5sZW5ndGgsXG4gICAgVEhFTUVfT1JERVIubGVuZ3RoXG4gICk7XG5cbiAgY29uc3Qgc3luY1dpbmRvd1N0YXRlID0gKCk6IHZvaWQgPT4ge1xuICAgIGNvbnN0IHNuYXAgPSBzY2VuZS5nZXRQcm9ncmVzc1NuYXBzaG90KCk7XG4gICAgY29uc3Qgc3RhdGU6IEdhbWVTdGF0ZVNuYXBzaG90ID0ge1xuICAgICAgc2NyZWVuLFxuICAgICAgc2NvcmUsXG4gICAgICBsaXZlczogTWF0aC5tYXgoMCwgMyAtIHNuYXAubWlzdGFrZXMpLFxuICAgICAgY29udHJhY3RJbmRleDogY3VycmVudENvbnRyYWN0SWR4LFxuICAgICAgY29udHJhY3RUb3RhbDogQ09OVFJBQ1RTLmxlbmd0aCxcbiAgICAgIGNvbnRyYWN0VGl0bGU6IENPTlRSQUNUU1tjdXJyZW50Q29udHJhY3RJZHhdLnRpdGxlLFxuICAgICAgY2xhcml0eVBjdDogc25hcC5jbGFyaXR5UGN0LFxuICAgICAgbG9ja2VkQ291bnQ6IHNuYXAubG9ja2VkQ291bnQsXG4gICAgICB0b3RhbENvbm5lY3Rpb25zOiBzbmFwLnRvdGFsQ29ubmVjdGlvbnMsXG4gICAgICBtaXN0YWtlczogc25hcC5taXN0YWtlcyxcbiAgICAgIHRoZW1lOiBzYXZlRGF0YS5zZWxlY3RlZFRoZW1lLFxuICAgICAgYXBwcm92ZWQ6IHNuYXAuYXBwcm92ZWQsXG4gICAgICBwbGF5ZXI6IHsgeDogTWF0aC5yb3VuZChnYW1lLnNjYWxlLndpZHRoIC8gMiksIHk6IE1hdGgucm91bmQoZ2FtZS5zY2FsZS5oZWlnaHQgLyAyKSB9LFxuICAgIH07XG4gICAgaWYgKHdpbmRvdy5nYW1lKSB7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHN0YXRlO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBsb2FkQ29udHJhY3RBdCA9IChpZHg6IG51bWJlcik6IHZvaWQgPT4ge1xuICAgIGN1cnJlbnRDb250cmFjdElkeCA9IFBoYXNlci5NYXRoLkNsYW1wKGlkeCwgMCwgQ09OVFJBQ1RTLmxlbmd0aCAtIDEpO1xuICAgIGNvbnN0IGNvbnRyYWN0ID0gQ09OVFJBQ1RTW2N1cnJlbnRDb250cmFjdElkeF07XG4gICAgc2NlbmUubG9hZENvbnRyYWN0KGNvbnRyYWN0KTtcbiAgICBodWQudXBkYXRlQ29udHJhY3QoY29udHJhY3QsIGN1cnJlbnRDb250cmFjdElkeCwgc2F2ZURhdGEuY2xlYXJlZElkcyk7XG4gICAgaHVkLnNldFNjb3JlKHNjb3JlKTtcbiAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgfTtcblxuICBzY2VuZS5zZXRDYWxsYmFja3Moe1xuICAgIG9uRmVlZGJhY2s6IChtc2csIHRvbmUpID0+IHtcbiAgICAgIGh1ZC5zZXRGZWVkYmFjayhtc2csIHRvbmUpO1xuICAgIH0sXG4gICAgb25DbGFyaXR5Q2hhbmdlOiAocGN0KSA9PiB7XG4gICAgICBodWQuc2V0Q2xhcml0eShwY3QpO1xuICAgICAgc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgfSxcbiAgICBvblNjb3JlRGVsdGE6IChkZWx0YSkgPT4ge1xuICAgICAgc2NvcmUgKz0gZGVsdGE7XG4gICAgICB0b3RhbExvY2tzICs9IDE7XG4gICAgICBodWQuc2V0U2NvcmUoc2NvcmUpO1xuICAgICAgaWYgKHNjb3JlID4gc2F2ZURhdGEuaGlnaFNjb3JlKSB7XG4gICAgICAgIHNhdmVEYXRhLmhpZ2hTY29yZSA9IHNjb3JlO1xuICAgICAgfVxuICAgICAgc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgfSxcbiAgICBvbk1pc3Rha2U6ICgpID0+IHtcbiAgICAgIHRvdGFsTWlzdGFrZXMgKz0gMTtcbiAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIH0sXG4gICAgb25DaGlwQ29uc3VtZWQ6IChjaGlwSWQpID0+IHtcbiAgICAgIGh1ZC5tYXJrQ2hpcFVzZWQoY2hpcElkKTtcbiAgICB9LFxuICAgIG9uQ2xlYXJDaGlwU2VsZWN0aW9uOiAoKSA9PiB7XG4gICAgICBodWQuY2xlYXJTZWxlY3RlZENoaXAoKTtcbiAgICB9LFxuICAgIG9uQ29udHJhY3RBcHByb3ZlZDogKGNvbnRyYWN0LCBtaXN0YWtlc0luQ29udHJhY3QpID0+IHtcbiAgICAgIGNvbnN0IGJvbnVzID0gbWlzdGFrZXNJbkNvbnRyYWN0ID09PSAwID8gMjUwIDogTWF0aC5tYXgoNTAsIDIwMCAtIG1pc3Rha2VzSW5Db250cmFjdCAqIDUwKTtcbiAgICAgIHNjb3JlICs9IGJvbnVzO1xuICAgICAgaHVkLnNldFNjb3JlKHNjb3JlKTtcbiAgICAgIGlmIChzY29yZSA+IHNhdmVEYXRhLmhpZ2hTY29yZSkge1xuICAgICAgICBzYXZlRGF0YS5oaWdoU2NvcmUgPSBzY29yZTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgcHJldlVubG9ja2VkID0gbmV3IFNldDxUaGVtZUlkPihzYXZlRGF0YS51bmxvY2tlZFRoZW1lcyk7XG4gICAgICBpZiAoIXNhdmVEYXRhLmNsZWFyZWRJZHMuaW5jbHVkZXMoY29udHJhY3QuaWQpKSB7XG4gICAgICAgIHNhdmVEYXRhLmNsZWFyZWRJZHMucHVzaChjb250cmFjdC5pZCk7XG4gICAgICB9XG4gICAgICBzYXZlRGF0YS51bmxvY2tlZFRoZW1lcyA9IGNvbXB1dGVVbmxvY2tlZFRoZW1lcyhcbiAgICAgICAgc2F2ZURhdGEuY2xlYXJlZElkcyxcbiAgICAgICAgc2F2ZURhdGEudW5sb2NrZWRUaGVtZXNcbiAgICAgICk7XG5cbiAgICAgIC8vIEFubm91bmNlIG5ld2x5IHVubG9ja2VkIGZvcm1hdHRpbmcgdGhlbWVcbiAgICAgIGZvciAoY29uc3QgdGhlbWVJZCBvZiBzYXZlRGF0YS51bmxvY2tlZFRoZW1lcykge1xuICAgICAgICBpZiAoIXByZXZVbmxvY2tlZC5oYXModGhlbWVJZCkpIHtcbiAgICAgICAgICBodWQuc2hvd1RoZW1lVG9hc3QoYFRoZW1lIFVubG9ja2VkOiAke1RIRU1FU1t0aGVtZUlkXS5uYW1lfSFgKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgaHVkLnNldFRoZW1lRGlzcGxheShcbiAgICAgICAgc2F2ZURhdGEuc2VsZWN0ZWRUaGVtZSxcbiAgICAgICAgc2F2ZURhdGEudW5sb2NrZWRUaGVtZXMubGVuZ3RoLFxuICAgICAgICBUSEVNRV9PUkRFUi5sZW5ndGhcbiAgICAgICk7XG4gICAgICB2b2lkIHNhdmVQcm9ncmVzcyhzYXZlRGF0YSk7XG5cbiAgICAgIGNvbnN0IGlzTGFzdCA9IGN1cnJlbnRDb250cmFjdElkeCA+PSBDT05UUkFDVFMubGVuZ3RoIC0gMTtcbiAgICAgIGNvbnN0IGRldGFpbCA9XG4gICAgICAgIG1pc3Rha2VzSW5Db250cmFjdCA9PT0gMFxuICAgICAgICAgID8gYEZsYXdsZXNzIGF1ZGl0ISArJHtib251c30gSW50ZWdyaXR5IEJvbnVzLmBcbiAgICAgICAgICA6IGBBbGwgcHJvbm91biBjaGFpbnMgdmVyaWZpZWQhICske2JvbnVzfSBDb21wbGV0aW9uIEJvbnVzLmA7XG4gICAgICBodWQuc2hvd0FwcHJvdmFsKGlzTGFzdCwgZGV0YWlsKTtcbiAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIH0sXG4gIH0pO1xuXG4gIC8vIEhVRCBldmVudCB3aXJpbmdcbiAgaHVkLm9uKCdzdGFydEdhbWUnLCAoKSA9PiB7XG4gICAgbGFiQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBsYWJBdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgIHNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICBodWQuc2hvd1BsYXlpbmcoKTtcbiAgICBzY2VuZS5zZXRJbnRlcmFjdGl2ZU1vZGUodHJ1ZSk7XG4gICAgc2NlbmUuc2V0VGhlbWUoc2F2ZURhdGEuc2VsZWN0ZWRUaGVtZSk7XG4gICAgbG9hZENvbnRyYWN0QXQoY3VycmVudENvbnRyYWN0SWR4KTtcbiAgfSk7XG5cbiAgaHVkLm9uKCdzZWxlY3RDaGlwJywgKGNoaXBJZCkgPT4ge1xuICAgIGxhYkF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgc2NlbmUuc2V0U2VsZWN0ZWRDaGlwKGNoaXBJZCk7XG4gIH0pO1xuXG4gIGh1ZC5vbignc2VsZWN0Q29udHJhY3QnLCAoaWR4KSA9PiB7XG4gICAgbGFiQXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICBsb2FkQ29udHJhY3RBdChpZHgpO1xuICB9KTtcblxuICBodWQub24oJ3Jlc2V0Q29udHJhY3QnLCAoKSA9PiB7XG4gICAgbGFiQXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICBsb2FkQ29udHJhY3RBdChjdXJyZW50Q29udHJhY3RJZHgpO1xuICB9KTtcblxuICBodWQub24oJ25leHRDb250cmFjdCcsICgpID0+IHtcbiAgICBsYWJBdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgIGlmIChjdXJyZW50Q29udHJhY3RJZHggPCBDT05UUkFDVFMubGVuZ3RoIC0gMSkge1xuICAgICAgbG9hZENvbnRyYWN0QXQoY3VycmVudENvbnRyYWN0SWR4ICsgMSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICBjb25zdCB0b3RhbEF0dGVtcHRzID0gTWF0aC5tYXgoMSwgdG90YWxMb2NrcyArIHRvdGFsTWlzdGFrZXMpO1xuICAgICAgY29uc3QgYWNjdXJhY3kgPSAodG90YWxMb2NrcyAvIHRvdGFsQXR0ZW1wdHMpICogMTAwO1xuICAgICAgaHVkLnNob3dWaWN0b3J5KFxuICAgICAgICBzY29yZSxcbiAgICAgICAgYWNjdXJhY3ksXG4gICAgICAgIHNhdmVEYXRhLnVubG9ja2VkVGhlbWVzLmxlbmd0aCxcbiAgICAgICAgVEhFTUVfT1JERVIubGVuZ3RoXG4gICAgICApO1xuICAgICAgc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgfVxuICB9KTtcblxuICBodWQub24oJ3JlcGxheUFsbCcsICgpID0+IHtcbiAgICBsYWJBdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgIHNjb3JlID0gMDtcbiAgICB0b3RhbE1pc3Rha2VzID0gMDtcbiAgICB0b3RhbExvY2tzID0gMDtcbiAgICBzY3JlZW4gPSAncGxheWluZyc7XG4gICAgaHVkLnNob3dQbGF5aW5nKCk7XG4gICAgc2NlbmUuc2V0SW50ZXJhY3RpdmVNb2RlKHRydWUpO1xuICAgIGxvYWRDb250cmFjdEF0KDApO1xuICB9KTtcblxuICBodWQub24oJ2N5Y2xlVGhlbWUnLCAoKSA9PiB7XG4gICAgY29uc3QgdW5sb2NrZWQgPSBzYXZlRGF0YS51bmxvY2tlZFRoZW1lcztcbiAgICBpZiAodW5sb2NrZWQubGVuZ3RoIDw9IDEpIHtcbiAgICAgIGxhYkF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICBjb25zdCBuZXh0VGhlbWUgPSBUSEVNRVNbVEhFTUVfT1JERVJbMV1dO1xuICAgICAgaHVkLnNob3dUaGVtZVRvYXN0KFxuICAgICAgICBgQ2xlYXIgJHtuZXh0VGhlbWUudW5sb2NrUmVxdWlyZW1lbnR9IGNvbnRyYWN0cyB0byB1bmxvY2sgJHtuZXh0VGhlbWUubmFtZX1gXG4gICAgICApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBpZHggPSB1bmxvY2tlZC5pbmRleE9mKHNhdmVEYXRhLnNlbGVjdGVkVGhlbWUpO1xuICAgIGNvbnN0IG5leHRJZCA9IHVubG9ja2VkWyhpZHggKyAxKSAlIHVubG9ja2VkLmxlbmd0aF07XG4gICAgc2F2ZURhdGEuc2VsZWN0ZWRUaGVtZSA9IG5leHRJZDtcbiAgICBhcHBseVRoZW1lQ3NzKG5leHRJZCk7XG4gICAgc2NlbmUuc2V0VGhlbWUobmV4dElkKTtcbiAgICBodWQuc2V0VGhlbWVEaXNwbGF5KG5leHRJZCwgdW5sb2NrZWQubGVuZ3RoLCBUSEVNRV9PUkRFUi5sZW5ndGgpO1xuICAgIGxhYkF1ZGlvLnBsYXlTZngoJ3RoZW1lX3N3aXRjaCcpO1xuICAgIHZvaWQgc2F2ZVByb2dyZXNzKHNhdmVEYXRhKTtcbiAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgfSk7XG5cbiAgaHVkLm9uKCd0b2dnbGVNdXRlJywgKCkgPT4ge1xuICAgIGNvbnN0IG11dGVkID0gbGFiQXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIGh1ZC5zZXRNdXRlZChtdXRlZCk7XG4gIH0pO1xuXG4gIC8vIFBlcmlvZGljICYgdGFiLWNsb3NlIGF1dG9zYXZlXG4gIGJpbmRBdXRvU2F2ZSgoKSA9PiAoeyAuLi5zYXZlRGF0YSB9KSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlXG4gIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICBzdGF0ZToge1xuICAgICAgc2NyZWVuOiAndGl0bGUnLFxuICAgICAgc2NvcmU6IDAsXG4gICAgICBsaXZlczogMyxcbiAgICAgIGNvbnRyYWN0SW5kZXg6IDAsXG4gICAgICBjb250cmFjdFRvdGFsOiBDT05UUkFDVFMubGVuZ3RoLFxuICAgICAgY29udHJhY3RUaXRsZTogQ09OVFJBQ1RTWzBdLnRpdGxlLFxuICAgICAgY2xhcml0eVBjdDogMCxcbiAgICAgIGxvY2tlZENvdW50OiAwLFxuICAgICAgdG90YWxDb25uZWN0aW9uczogQ09OVFJBQ1RTWzBdLmNvbm5lY3Rpb25zLmxlbmd0aCxcbiAgICAgIG1pc3Rha2VzOiAwLFxuICAgICAgdGhlbWU6IHNhdmVEYXRhLnNlbGVjdGVkVGhlbWUsXG4gICAgICBhcHByb3ZlZDogZmFsc2UsXG4gICAgICBwbGF5ZXI6IHsgeDogMCwgeTogMCB9LFxuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgfVxuICAgICAgc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHBhdXNlZCA9IHRydWU7XG4gICAgICBnYW1lLnNjZW5lLnBhdXNlKCdDaXJjdWl0U2NlbmUnKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGlmIChwYXVzZWQpIHtcbiAgICAgICAgcGF1c2VkID0gZmFsc2U7XG4gICAgICAgIGdhbWUuc2NlbmUucmVzdW1lKCdDaXJjdWl0U2NlbmUnKTtcbiAgICAgIH1cbiAgICB9LFxuICAgIGxvYWRDb250cmFjdChpbmRleDogbnVtYmVyKSB7XG4gICAgICBpZiAoc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIHNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgICAgaHVkLnNob3dQbGF5aW5nKCk7XG4gICAgICAgIHNjZW5lLnNldEludGVyYWN0aXZlTW9kZSh0cnVlKTtcbiAgICAgIH1cbiAgICAgIGxvYWRDb250cmFjdEF0KGluZGV4KTtcbiAgICB9LFxuICAgIHNvbHZlQ3VycmVudENvbnRyYWN0KCkge1xuICAgICAgc2NlbmUuc29sdmVDdXJyZW50Q29udHJhY3QoKTtcbiAgICB9LFxuICB9O1xuICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcblxuICAvLyBTeW5jIHRoZW1lIG9uY2Ugc2NlbmUgZmluaXNoZXMgY3JlYXRpbmdcbiAgZ2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gICAgc2NlbmUuc2V0VGhlbWUoc2F2ZURhdGEuc2VsZWN0ZWRUaGVtZSk7XG4gICAgc3luY1dpbmRvd1N0YXRlKCk7XG4gIH0pO1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIiwgImltcG9ydCB0eXBlIHsgQ29udHJhY3RMZXZlbERlZiB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IENPTlRSQUNUUzogQ29udHJhY3RMZXZlbERlZltdID0gW1xuICAvLyBDT05UUkFDVCAxOiBUdXRvcmlhbCBcdTIwMTQgQW50ZWNlZGVudCBUcmFjaW5nICsgQnJvYWQtUmVmZXJlbmNlIFwiVGhpc1wiIFJlcGFpclxuICB7XG4gICAgaWQ6ICdjMDFfbmRhX3ByZWFtYmxlJyxcbiAgICBudW1iZXI6IDEsXG4gICAgdGl0bGU6ICdGaWxpbmcgRGVhZGxpbmUgUmlkZXInLFxuICAgIHNraWxsRm9jdXM6ICdUdXRvcmlhbDogQnJvYWQtUmVmZXJlbmNlIFwiVGhpc1wiICYgQW50ZWNlZGVudCBUcmFjZScsXG4gICAgYnJpZWZpbmc6XG4gICAgICAnU3RlcCAxOiBBdHRhY2ggdGhlIHJpZ2h0IFN1bW1hcnkgTm91biBjaGlwIHRvIGdyb3VuZCBiYXJlIFwiVGhpc1wiLiBTdGVwIDI6IFdpcmUgZWFjaCBwcm9ub3VuIGJhY2sgdG8gaXRzIGNvbmNyZXRlIG5vdW4uJyxcbiAgICBub2RlczogW1xuICAgICAgeyBpZDogJ3QxJywga2luZDogJ3RleHQnLCByb3c6IDAsIHRleHQ6ICdUaGUgdmVuZG9yIG1pc3NlZCcgfSxcbiAgICAgIHsgaWQ6ICdhX2RlYWRsaW5lJywga2luZDogJ2FudGVjZWRlbnQnLCByb3c6IDAsIHRleHQ6ICd0aGUgZmlsaW5nIGRlYWRsaW5lLicsIHRhZzogJ0FOVEVDRURFTlQnIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndl90aGlzJyxcbiAgICAgICAga2luZDogJ3ZhZ3VlJyxcbiAgICAgICAgcm93OiAxLFxuICAgICAgICB0ZXh0OiAnVGhpcycsXG4gICAgICAgIGJhc2VEZW1vbnN0cmF0aXZlOiAnVGhpcycsXG4gICAgICAgIHJlcXVpcmVkQ2hpcElkOiAnY2hpcF9vdmVyc2lnaHQnLFxuICAgICAgICB0YWc6ICdWQUdVRSBSRUYnLFxuICAgICAgfSxcbiAgICAgIHsgaWQ6ICd0MicsIGtpbmQ6ICd0ZXh0Jywgcm93OiAxLCB0ZXh0OiAndHJpZ2dlcmVkIGxhdGUgZmVlcywgYW5kIGNvdW5zZWwgbG9nZ2VkJyB9LFxuICAgICAgeyBpZDogJ3BfaXQnLCBraW5kOiAncHJvbm91bicsIHJvdzogMSwgdGV4dDogJ2l0LicsIHRhZzogJ1BST05PVU4nIH0sXG4gICAgXSxcbiAgICBjaGlwczogW1xuICAgICAgeyBpZDogJ2NoaXBfb3ZlcnNpZ2h0JywgbGFiZWw6ICdvdmVyc2lnaHQnIH0sXG4gICAgICB7IGlkOiAnY2hpcF92ZW5kb3InLCBsYWJlbDogJ3ZlbmRvcicgfSxcbiAgICAgIHsgaWQ6ICdjaGlwX21lcmdlcicsIGxhYmVsOiAnbWVyZ2VyJyB9LFxuICAgIF0sXG4gICAgY29ubmVjdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjb25uXzEnLFxuICAgICAgICBmcm9tTm9kZUlkOiAnYV9kZWFkbGluZScsXG4gICAgICAgIHRvTm9kZUlkOiAndl90aGlzJyxcbiAgICAgICAgbG9ja05vdGU6ICdcIlRoaXMgb3ZlcnNpZ2h0XCIgZ3JvdW5kZWQgYW5kIHRyYWNlZCB0byB0aGUgbWlzc2VkIGZpbGluZyBkZWFkbGluZS4nLFxuICAgICAgICBydWxlSGludDogJ0dyb3VuZCBiYXJlIFwiVGhpc1wiIHdpdGggXCJvdmVyc2lnaHRcIiwgdGhlbiB3aXJlIGl0IHRvIFwidGhlIGZpbGluZyBkZWFkbGluZS5cIicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2Nvbm5fMicsXG4gICAgICAgIGZyb21Ob2RlSWQ6ICdhX2RlYWRsaW5lJyxcbiAgICAgICAgdG9Ob2RlSWQ6ICdwX2l0JyxcbiAgICAgICAgbG9ja05vdGU6ICdQcm9ub3VuIFwiaXRcIiBjbGVhbmx5IHRyYWNlZCB0byBcInRoZSBmaWxpbmcgZGVhZGxpbmUuXCInLFxuICAgICAgICBydWxlSGludDogJ1dpcmUgXCJpdFwiIGJhY2sgdG8gaXRzIGNvbmNyZXRlIHNpbmd1bGFyIGFudGVjZWRlbnQ6IFwidGhlIGZpbGluZyBkZWFkbGluZS5cIicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5cbiAgLy8gQ09OVFJBQ1QgMjogU2luZ3VsYXIgSW5kZWZpbml0ZSBQcm9ub3VuIChcIkVhY2hcIilcbiAge1xuICAgIGlkOiAnYzAyX2JsdWVwcmludF9jbGF1c2UnLFxuICAgIG51bWJlcjogMixcbiAgICB0aXRsZTogJ1BhdGVudCBCbHVlcHJpbnQgQ2xhdXNlJyxcbiAgICBza2lsbEZvY3VzOiAnU2luZ3VsYXIgSW5kZWZpbml0ZTogXCJFYWNoXCIgKyBBbnRlY2VkZW50IFRyYWNlJyxcbiAgICBicmllZmluZzpcbiAgICAgICdQYWlyIHRoZSBzaW5ndWxhciBpbmRlZmluaXRlIHN1YmplY3QgXCJFYWNoIG9mIHRoZSBlbmdpbmVlcnNcIiB3aXRoIGl0cyBleGFjdCBzaW5ndWxhciBwcm9ub3VuLCB0aGVuIHRyYWNlIFwiaXRcIiB0byBpdHMgbm91bi4nLFxuICAgIG5vZGVzOiBbXG4gICAgICB7IGlkOiAnYV9lYWNoJywga2luZDogJ2FudGVjZWRlbnQnLCByb3c6IDAsIHRleHQ6ICdFYWNoIG9mIHRoZSBlbmdpbmVlcnMnLCB0YWc6ICdTSU5HVUxBUiBJTkRFRicgfSxcbiAgICAgIHsgaWQ6ICd0MScsIGtpbmQ6ICd0ZXh0Jywgcm93OiAwLCB0ZXh0OiAnc3VibWl0dGVkJyB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NoX3Byb24nLFxuICAgICAgICBraW5kOiAnY2hvaWNlJyxcbiAgICAgICAgcm93OiAwLFxuICAgICAgICB0ZXh0OiAncHJvbm91bicsXG4gICAgICAgIHRhZzogJ0FHUkVFTUVOVCcsXG4gICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICB7IGlkOiAnaGlzX29yX2hlcicsIGxhYmVsOiAnaGlzIG9yIGhlcicgfSxcbiAgICAgICAgICB7IGlkOiAndGhlaXInLCBsYWJlbDogJ3RoZWlyJyB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHsgaWQ6ICdhX2JsdWVwcmludCcsIGtpbmQ6ICdhbnRlY2VkZW50Jywgcm93OiAxLCB0ZXh0OiAnc2VhbGVkIGJsdWVwcmludCcsIHRhZzogJ0FOVEVDRURFTlQnIH0sXG4gICAgICB7IGlkOiAndDInLCBraW5kOiAndGV4dCcsIHJvdzogMSwgdGV4dDogJ2JlZm9yZSB0aGUgcGF0ZW50IG9mZmljZXIgY2VydGlmaWVkJyB9LFxuICAgICAgeyBpZDogJ3BfaXQnLCBraW5kOiAncHJvbm91bicsIHJvdzogMSwgdGV4dDogJ2l0LicsIHRhZzogJ1BST05PVU4nIH0sXG4gICAgXSxcbiAgICBjaGlwczogW10sXG4gICAgY29ubmVjdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjb25uXzEnLFxuICAgICAgICBmcm9tTm9kZUlkOiAnYV9lYWNoJyxcbiAgICAgICAgdG9Ob2RlSWQ6ICdjaF9wcm9uJyxcbiAgICAgICAgcmVxdWlyZWRPcHRpb25JZDogJ2hpc19vcl9oZXInLFxuICAgICAgICBsb2NrTm90ZTogJ0xvY2tlZCEgXCJFYWNoXCIgaXMgc2luZ3VsYXIgYW5kIHBhaXJzIHdpdGggXCJoaXMgb3IgaGVyXCIuJyxcbiAgICAgICAgcnVsZUhpbnQ6ICdcIkVhY2hcIiBpcyBhbHdheXMgYSBzaW5ndWxhciBpbmRlZmluaXRlIHByb25vdW4gXHUyMDE0IGlnbm9yZSBcIm9mIHRoZSBlbmdpbmVlcnNcIiBhbmQgcGFpciBpdCB3aXRoIFwiaGlzIG9yIGhlclwiLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2Nvbm5fMicsXG4gICAgICAgIGZyb21Ob2RlSWQ6ICdhX2JsdWVwcmludCcsXG4gICAgICAgIHRvTm9kZUlkOiAncF9pdCcsXG4gICAgICAgIGxvY2tOb3RlOiAnUHJvbm91biBcIml0XCIgbG9ja2VkIHRvIFwic2VhbGVkIGJsdWVwcmludFwiLicsXG4gICAgICAgIHJ1bGVIaW50OiAnVHJhY2UgXCJpdFwiIGJhY2sgdG8gdGhlIHNpbmd1bGFyIG5vdW4gXCJzZWFsZWQgYmx1ZXByaW50XCIuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcblxuICAvLyBDT05UUkFDVCAzOiBTaW5ndWxhciBJbmRlZmluaXRlIChcIk5laXRoZXJcIikgKyBCcm9hZC1SZWZlcmVuY2UgXCJUaGF0XCJcbiAge1xuICAgIGlkOiAnYzAzX3ZhbGlkaXR5X3NjaGVkdWxlJyxcbiAgICBudW1iZXI6IDMsXG4gICAgdGl0bGU6ICdEdWFsLUNsYXVzZSBWYWxpZGl0eScsXG4gICAgc2tpbGxGb2N1czogJ1Npbmd1bGFyIEluZGVmaW5pdGU6IFwiTmVpdGhlclwiICsgQnJvYWQtUmVmZXJlbmNlIFwiVGhhdFwiJyxcbiAgICBicmllZmluZzpcbiAgICAgICdNYXRjaCBcIk5laXRoZXIgb2YgdGhlIGNsYXVzZXNcIiB3aXRoIGl0cyBzaW5ndWxhciB2ZXJiLCB0aGVuIGdyb3VuZCB2YWd1ZSBcIlRoYXRcIiB3aXRoIGEgc3VtbWFyeSBub3VuIGJlZm9yZSB3aXJpbmcuJyxcbiAgICBub2RlczogW1xuICAgICAgeyBpZDogJ2FfbmVpdGhlcicsIGtpbmQ6ICdhbnRlY2VkZW50Jywgcm93OiAwLCB0ZXh0OiAnTmVpdGhlciBvZiB0aGUgY2xhdXNlcycsIHRhZzogJ1NJTkdVTEFSIElOREVGJyB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NoX3ZlcmInLFxuICAgICAgICBraW5kOiAnY2hvaWNlJyxcbiAgICAgICAgcm93OiAwLFxuICAgICAgICB0ZXh0OiAndmVyYicsXG4gICAgICAgIHRhZzogJ1ZFUkIgTUFUQ0gnLFxuICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAgeyBpZDogJ2lzJywgbGFiZWw6ICdpcycgfSxcbiAgICAgICAgICB7IGlkOiAnYXJlJywgbGFiZWw6ICdhcmUnIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAgeyBpZDogJ3QxJywga2luZDogJ3RleHQnLCByb3c6IDAsIHRleHQ6ICdlbmZvcmNlYWJsZSB1bmRlciBzdGF0dXRlLicgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd2X3RoYXQnLFxuICAgICAgICBraW5kOiAndmFndWUnLFxuICAgICAgICByb3c6IDEsXG4gICAgICAgIHRleHQ6ICdUaGF0JyxcbiAgICAgICAgYmFzZURlbW9uc3RyYXRpdmU6ICdUaGF0JyxcbiAgICAgICAgcmVxdWlyZWRDaGlwSWQ6ICdjaGlwX2RlZmVjdCcsXG4gICAgICAgIHRhZzogJ1ZBR1VFIFJFRicsXG4gICAgICB9LFxuICAgICAgeyBpZDogJ3QyJywga2luZDogJ3RleHQnLCByb3c6IDEsIHRleHQ6ICdoYWx0ZWQgdGhlIGNsb3NpbmcgaW1tZWRpYXRlbHkuJyB9LFxuICAgIF0sXG4gICAgY2hpcHM6IFtcbiAgICAgIHsgaWQ6ICdjaGlwX2RlZmVjdCcsIGxhYmVsOiAnZGVmZWN0JyB9LFxuICAgICAgeyBpZDogJ2NoaXBfc3RhdHV0ZScsIGxhYmVsOiAnc3RhdHV0ZScgfSxcbiAgICAgIHsgaWQ6ICdjaGlwX2JvbnVzJywgbGFiZWw6ICdib251cycgfSxcbiAgICBdLFxuICAgIGNvbm5lY3Rpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnY29ubl8xJyxcbiAgICAgICAgZnJvbU5vZGVJZDogJ2FfbmVpdGhlcicsXG4gICAgICAgIHRvTm9kZUlkOiAnY2hfdmVyYicsXG4gICAgICAgIHJlcXVpcmVkT3B0aW9uSWQ6ICdpcycsXG4gICAgICAgIGxvY2tOb3RlOiAnTG9ja2VkISBcIk5laXRoZXJcIiB0YWtlcyB0aGUgc2luZ3VsYXIgdmVyYiBcImlzXCIuJyxcbiAgICAgICAgcnVsZUhpbnQ6ICdcIk5laXRoZXJcIiBpcyBzaW5ndWxhciAobm90IG9uZSBub3IgdGhlIG90aGVyKSBcdTIwMTQgcGFpciBpdCB3aXRoIHNpbmd1bGFyIHZlcmIgXCJpc1wiLCBub3QgXCJhcmVcIi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjb25uXzInLFxuICAgICAgICBmcm9tTm9kZUlkOiAnYV9uZWl0aGVyJyxcbiAgICAgICAgdG9Ob2RlSWQ6ICd2X3RoYXQnLFxuICAgICAgICBsb2NrTm90ZTogJ1wiVGhhdCBkZWZlY3RcIiBncm91bmRlZCBhbmQgdHJhY2VkIHRvIHRoZSB1bmVuZm9yY2VhYmxlIGNsYXVzZXMuJyxcbiAgICAgICAgcnVsZUhpbnQ6ICdBdHRhY2ggc3VtbWFyeSBub3VuIFwiZGVmZWN0XCIgdG8gXCJUaGF0XCIsIHRoZW4gd2lyZSBpdCB0byBcIk5laXRoZXIgb2YgdGhlIGNsYXVzZXNcIi4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXG4gIC8vIENPTlRSQUNUIDQ6IENvbGxlY3RpdmUgTm91biBVbmlmaWVkIChcIlRoZSBjb21taXR0ZWVcIikgKyBCcm9hZC1SZWZlcmVuY2UgXCJUaGlzXCJcbiAge1xuICAgIGlkOiAnYzA0X2FyYml0cmF0aW9uX3ZlcmRpY3QnLFxuICAgIG51bWJlcjogNCxcbiAgICB0aXRsZTogJ0FyYml0cmF0aW9uIFZlcmRpY3QnLFxuICAgIHNraWxsRm9jdXM6ICdDb2xsZWN0aXZlIE5vdW4gVW5pZmllZCAoXCJUaGUgY29tbWl0dGVlXCIpICsgXCJUaGlzXCIgUmVwYWlyJyxcbiAgICBicmllZmluZzpcbiAgICAgICdUaGUgY29tbWl0dGVlIGFjdHMgYXMgb25lIHVuaWZpZWQgYm9keSBoZXJlIFx1MjAxNCB3aXJlIGJvdGggaXRzIHNpbmd1bGFyIHZlcmIgYW5kIHNpbmd1bGFyIHByb25vdW4sIHRoZW4gZ3JvdW5kIFwiVGhpc1wiLicsXG4gICAgbm9kZXM6IFtcbiAgICAgIHsgaWQ6ICdhX2NvbW0nLCBraW5kOiAnYW50ZWNlZGVudCcsIHJvdzogMCwgdGV4dDogJ1RoZSBjb21taXR0ZWUnLCB0YWc6ICdDT0xMRUNUSVZFJyB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NoX2hhcycsXG4gICAgICAgIGtpbmQ6ICdjaG9pY2UnLFxuICAgICAgICByb3c6IDAsXG4gICAgICAgIHRleHQ6ICd2ZXJiJyxcbiAgICAgICAgdGFnOiAnVkVSQiBNQVRDSCcsXG4gICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICB7IGlkOiAnaGFzJywgbGFiZWw6ICdoYXMnIH0sXG4gICAgICAgICAgeyBpZDogJ2hhdmUnLCBsYWJlbDogJ2hhdmUnIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAgeyBpZDogJ3QxJywga2luZDogJ3RleHQnLCByb3c6IDAsIHRleHQ6ICdpc3N1ZWQnIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2hfaXRzJyxcbiAgICAgICAga2luZDogJ2Nob2ljZScsXG4gICAgICAgIHJvdzogMSxcbiAgICAgICAgdGV4dDogJ3Byb25vdW4nLFxuICAgICAgICB0YWc6ICdQUk9OT1VOIE1BVENIJyxcbiAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgIHsgaWQ6ICdpdHMnLCBsYWJlbDogJ2l0cycgfSxcbiAgICAgICAgICB7IGlkOiAndGhlaXInLCBsYWJlbDogJ3RoZWlyJyB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHsgaWQ6ICdhX3ZlcmRpY3QnLCBraW5kOiAnYW50ZWNlZGVudCcsIHJvdzogMSwgdGV4dDogJ3VuYW5pbW91cyBydWxpbmcuJywgdGFnOiAnQU5URUNFREVOVCcgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd2X3RoaXMnLFxuICAgICAgICBraW5kOiAndmFndWUnLFxuICAgICAgICByb3c6IDIsXG4gICAgICAgIHRleHQ6ICdUaGlzJyxcbiAgICAgICAgYmFzZURlbW9uc3RyYXRpdmU6ICdUaGlzJyxcbiAgICAgICAgcmVxdWlyZWRDaGlwSWQ6ICdjaGlwX2RlY2lzaW9uJyxcbiAgICAgICAgdGFnOiAnVkFHVUUgUkVGJyxcbiAgICAgIH0sXG4gICAgICB7IGlkOiAndDInLCBraW5kOiAndGV4dCcsIHJvdzogMiwgdGV4dDogJ2JpbmRzIGJvdGggcGFydGllcyBwZXJtYW5lbnRseS4nIH0sXG4gICAgXSxcbiAgICBjaGlwczogW1xuICAgICAgeyBpZDogJ2NoaXBfZGVjaXNpb24nLCBsYWJlbDogJ2RlY2lzaW9uJyB9LFxuICAgICAgeyBpZDogJ2NoaXBfYXJndW1lbnQnLCBsYWJlbDogJ2FyZ3VtZW50JyB9LFxuICAgICAgeyBpZDogJ2NoaXBfb2ZmaWNlJywgbGFiZWw6ICdvZmZpY2UnIH0sXG4gICAgXSxcbiAgICBjb25uZWN0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2Nvbm5fMScsXG4gICAgICAgIGZyb21Ob2RlSWQ6ICdhX2NvbW0nLFxuICAgICAgICB0b05vZGVJZDogJ2NoX2hhcycsXG4gICAgICAgIHJlcXVpcmVkT3B0aW9uSWQ6ICdoYXMnLFxuICAgICAgICBsb2NrTm90ZTogJ1VuaWZpZWQgY29sbGVjdGl2ZSBcIlRoZSBjb21taXR0ZWVcIiBsb2NrZWQgdG8gc2luZ3VsYXIgXCJoYXNcIi4nLFxuICAgICAgICBydWxlSGludDogJ1doZW4gYSBjb2xsZWN0aXZlIG5vdW4gYWN0cyBhcyBvbmUgdW5pZmllZCBib2R5LCBwYWlyIGl0IHdpdGggc2luZ3VsYXIgdmVyYiBcImhhc1wiLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2Nvbm5fMicsXG4gICAgICAgIGZyb21Ob2RlSWQ6ICdhX2NvbW0nLFxuICAgICAgICB0b05vZGVJZDogJ2NoX2l0cycsXG4gICAgICAgIHJlcXVpcmVkT3B0aW9uSWQ6ICdpdHMnLFxuICAgICAgICBsb2NrTm90ZTogJ1VuaWZpZWQgY29sbGVjdGl2ZSBcIlRoZSBjb21taXR0ZWVcIiBsb2NrZWQgdG8gc2luZ3VsYXIgXCJpdHNcIi4nLFxuICAgICAgICBydWxlSGludDogJ0FjdGluZyB1bmFuaW1vdXNseSBhcyBvbmUgdW5pdCwgXCJUaGUgY29tbWl0dGVlXCIgdGFrZXMgc2luZ3VsYXIgcHJvbm91biBcIml0c1wiLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2Nvbm5fMycsXG4gICAgICAgIGZyb21Ob2RlSWQ6ICdhX3ZlcmRpY3QnLFxuICAgICAgICB0b05vZGVJZDogJ3ZfdGhpcycsXG4gICAgICAgIGxvY2tOb3RlOiAnXCJUaGlzIGRlY2lzaW9uXCIgZ3JvdW5kZWQgYW5kIHRyYWNlZCB0byBcInVuYW5pbW91cyBydWxpbmcuXCInLFxuICAgICAgICBydWxlSGludDogJ0dyb3VuZCBiYXJlIFwiVGhpc1wiIHdpdGggXCJkZWNpc2lvblwiLCB0aGVuIHdpcmUgaXQgYmFjayB0byBcInVuYW5pbW91cyBydWxpbmcuXCInLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXG4gIC8vIENPTlRSQUNUIDU6IERvdWJsZSBTaW5ndWxhciBJbmRlZmluaXRlcyAoXCJFdmVyeW9uZVwiICYgXCJBbnlib2R5XCIpXG4gIHtcbiAgICBpZDogJ2MwNV9jb21wbGlhbmNlX21hbmRhdGUnLFxuICAgIG51bWJlcjogNSxcbiAgICB0aXRsZTogJ0NvbXBsaWFuY2UgU2lnbi1PZmYnLFxuICAgIHNraWxsRm9jdXM6ICdTaW5ndWxhciBJbmRlZmluaXRlczogXCJFdmVyeW9uZVwiICYgXCJBbnlib2R5XCInLFxuICAgIGJyaWVmaW5nOlxuICAgICAgJ0JvdGggXCJFdmVyeW9uZVwiIGFuZCBcImFueWJvZHlcIiBhcmUgc3RyaWN0bHkgc2luZ3VsYXIgaW5kZWZpbml0ZXMuIFdpcmUgYWxsIHRocmVlIGFncmVlbWVudCB0ZXJtaW5hbHMgY2xlYW5seS4nLFxuICAgIG5vZGVzOiBbXG4gICAgICB7IGlkOiAnYV9ldmVyeW9uZScsIGtpbmQ6ICdhbnRlY2VkZW50Jywgcm93OiAwLCB0ZXh0OiAnRXZlcnlvbmUgb24gdGhlIHN0YWZmJywgdGFnOiAnU0lOR1VMQVIgSU5ERUYnIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2hfc2lnbnMnLFxuICAgICAgICBraW5kOiAnY2hvaWNlJyxcbiAgICAgICAgcm93OiAwLFxuICAgICAgICB0ZXh0OiAndmVyYicsXG4gICAgICAgIHRhZzogJ1ZFUkIgTUFUQ0gnLFxuICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAgeyBpZDogJ3NpZ25zJywgbGFiZWw6ICdzaWducycgfSxcbiAgICAgICAgICB7IGlkOiAnc2lnbicsIGxhYmVsOiAnc2lnbicgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2hfaGlzaGVyJyxcbiAgICAgICAga2luZDogJ2Nob2ljZScsXG4gICAgICAgIHJvdzogMSxcbiAgICAgICAgdGV4dDogJ3Byb25vdW4nLFxuICAgICAgICB0YWc6ICdQUk9OT1VOIE1BVENIJyxcbiAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgIHsgaWQ6ICdoaXNfb3JfaGVyJywgbGFiZWw6ICdoaXMgb3IgaGVyJyB9LFxuICAgICAgICAgIHsgaWQ6ICd0aGVpcicsIGxhYmVsOiAndGhlaXInIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAgeyBpZDogJ3QxJywga2luZDogJ3RleHQnLCByb3c6IDEsIHRleHQ6ICdhZmZpZGF2aXQ7ICcgfSxcbiAgICAgIHsgaWQ6ICdhX2FueWJvZHknLCBraW5kOiAnYW50ZWNlZGVudCcsIHJvdzogMiwgdGV4dDogJ2FueWJvZHkgaW4gYnJlYWNoJywgdGFnOiAnU0lOR1VMQVIgSU5ERUYnIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2hfZm9yZmVpdHMnLFxuICAgICAgICBraW5kOiAnY2hvaWNlJyxcbiAgICAgICAgcm93OiAyLFxuICAgICAgICB0ZXh0OiAndmVyYicsXG4gICAgICAgIHRhZzogJ1ZFUkIgTUFUQ0gnLFxuICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAgeyBpZDogJ2ZvcmZlaXRzJywgbGFiZWw6ICdmb3JmZWl0cycgfSxcbiAgICAgICAgICB7IGlkOiAnZm9yZmVpdCcsIGxhYmVsOiAnZm9yZmVpdCcgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7IGlkOiAndDInLCBraW5kOiAndGV4dCcsIHJvdzogMiwgdGV4dDogJ3RoZSByZXRhaW5lci4nIH0sXG4gICAgXSxcbiAgICBjaGlwczogW10sXG4gICAgY29ubmVjdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjb25uXzEnLFxuICAgICAgICBmcm9tTm9kZUlkOiAnYV9ldmVyeW9uZScsXG4gICAgICAgIHRvTm9kZUlkOiAnY2hfc2lnbnMnLFxuICAgICAgICByZXF1aXJlZE9wdGlvbklkOiAnc2lnbnMnLFxuICAgICAgICBsb2NrTm90ZTogJ1wiRXZlcnlvbmVcIiBsb2NrZWQgdG8gc2luZ3VsYXIgdmVyYiBcInNpZ25zXCIuJyxcbiAgICAgICAgcnVsZUhpbnQ6ICdcIkV2ZXJ5b25lXCIgaXMgc2luZ3VsYXIgXHUyMDE0IHBhaXIgaXQgd2l0aCBzaW5ndWxhciB2ZXJiIFwic2lnbnNcIi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjb25uXzInLFxuICAgICAgICBmcm9tTm9kZUlkOiAnYV9ldmVyeW9uZScsXG4gICAgICAgIHRvTm9kZUlkOiAnY2hfaGlzaGVyJyxcbiAgICAgICAgcmVxdWlyZWRPcHRpb25JZDogJ2hpc19vcl9oZXInLFxuICAgICAgICBsb2NrTm90ZTogJ1wiRXZlcnlvbmVcIiBsb2NrZWQgdG8gc2luZ3VsYXIgcHJvbm91biBcImhpcyBvciBoZXJcIi4nLFxuICAgICAgICBydWxlSGludDogJ0Zvcm1hbCBsZWdhbCBjbGFyaXR5IHBhaXJzIHNpbmd1bGFyIFwiRXZlcnlvbmVcIiB3aXRoIFwiaGlzIG9yIGhlclwiLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2Nvbm5fMycsXG4gICAgICAgIGZyb21Ob2RlSWQ6ICdhX2FueWJvZHknLFxuICAgICAgICB0b05vZGVJZDogJ2NoX2ZvcmZlaXRzJyxcbiAgICAgICAgcmVxdWlyZWRPcHRpb25JZDogJ2ZvcmZlaXRzJyxcbiAgICAgICAgbG9ja05vdGU6ICdcImFueWJvZHlcIiBsb2NrZWQgdG8gc2luZ3VsYXIgdmVyYiBcImZvcmZlaXRzXCIuJyxcbiAgICAgICAgcnVsZUhpbnQ6ICdcIkFueWJvZHlcIiBpcyBhbHdheXMgc2luZ3VsYXIgXHUyMDE0IHdpcmUgaXQgdG8gc2luZ3VsYXIgdmVyYiBcImZvcmZlaXRzXCIuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcblxuICAvLyBDT05UUkFDVCA2OiBDb2xsZWN0aXZlIE5vdW4gKFwiVGhlIGJvYXJkXCIpICsgQnJvYWQtUmVmZXJlbmNlIFwiVGhpc1wiICsgQW50ZWNlZGVudCBUcmFjZVxuICB7XG4gICAgaWQ6ICdjMDZfcmVzZXJ2ZV9jb3ZlbmFudCcsXG4gICAgbnVtYmVyOiA2LFxuICAgIHRpdGxlOiAnUmVzZXJ2ZSBGdW5kIENvdmVuYW50JyxcbiAgICBza2lsbEZvY3VzOiAnQ29sbGVjdGl2ZSBcIlRoZSBib2FyZFwiICsgQnJvYWQtUmVmZXJlbmNlIFwidGhpc1wiICsgVHJhY2UnLFxuICAgIGJyaWVmaW5nOlxuICAgICAgJ1dpcmUgXCJUaGUgYm9hcmRcIiB0byBpdHMgc2luZ3VsYXIgdmVyYiBhbmQgcHJvbm91biwgZ3JvdW5kIHZhZ3VlIFwidGhpc1wiLCBhbmQgdHJhY2UgXCJpdFwiIGJhY2sgdG8gdGhlIGV4YWN0IGZ1bmQuJyxcbiAgICBub2RlczogW1xuICAgICAgeyBpZDogJ2FfYm9hcmQnLCBraW5kOiAnYW50ZWNlZGVudCcsIHJvdzogMCwgdGV4dDogJ1RoZSBib2FyZCcsIHRhZzogJ0NPTExFQ1RJVkUnIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2hfYXBwcm92ZXMnLFxuICAgICAgICBraW5kOiAnY2hvaWNlJyxcbiAgICAgICAgcm93OiAwLFxuICAgICAgICB0ZXh0OiAndmVyYicsXG4gICAgICAgIHRhZzogJ1ZFUkIgTUFUQ0gnLFxuICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAgeyBpZDogJ2FwcHJvdmVzJywgbGFiZWw6ICdhcHByb3ZlcycgfSxcbiAgICAgICAgICB7IGlkOiAnYXBwcm92ZScsIGxhYmVsOiAnYXBwcm92ZScgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2hfaXRzJyxcbiAgICAgICAga2luZDogJ2Nob2ljZScsXG4gICAgICAgIHJvdzogMCxcbiAgICAgICAgdGV4dDogJ3Byb25vdW4nLFxuICAgICAgICB0YWc6ICdQUk9OT1VOIE1BVENIJyxcbiAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgIHsgaWQ6ICdpdHMnLCBsYWJlbDogJ2l0cycgfSxcbiAgICAgICAgICB7IGlkOiAndGhlaXInLCBsYWJlbDogJ3RoZWlyJyB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHsgaWQ6ICd0MScsIGtpbmQ6ICd0ZXh0Jywgcm93OiAxLCB0ZXh0OiAnYnVkZ2V0LiBBIHN1ZGRlbiBjdXQgZHJhaW5lZCcgfSxcbiAgICAgIHsgaWQ6ICdhX2Z1bmQnLCBraW5kOiAnYW50ZWNlZGVudCcsIHJvdzogMSwgdGV4dDogJ3RoZSByZXNlcnZlIGZ1bmQ7JywgdGFnOiAnQU5URUNFREVOVCcgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd2X3RoaXMnLFxuICAgICAgICBraW5kOiAndmFndWUnLFxuICAgICAgICByb3c6IDIsXG4gICAgICAgIHRleHQ6ICd0aGlzJyxcbiAgICAgICAgYmFzZURlbW9uc3RyYXRpdmU6ICd0aGlzJyxcbiAgICAgICAgcmVxdWlyZWRDaGlwSWQ6ICdjaGlwX3Nob3J0ZmFsbCcsXG4gICAgICAgIHRhZzogJ1ZBR1VFIFJFRicsXG4gICAgICB9LFxuICAgICAgeyBpZDogJ3QyJywga2luZDogJ3RleHQnLCByb3c6IDIsIHRleHQ6ICdhbGFybWVkIGF1ZGl0b3JzLCB3aG8gZnJvemUnIH0sXG4gICAgICB7IGlkOiAncF9pdCcsIGtpbmQ6ICdwcm9ub3VuJywgcm93OiAyLCB0ZXh0OiAnaXQuJywgdGFnOiAnUFJPTk9VTicgfSxcbiAgICBdLFxuICAgIGNoaXBzOiBbXG4gICAgICB7IGlkOiAnY2hpcF9zaG9ydGZhbGwnLCBsYWJlbDogJ3Nob3J0ZmFsbCcgfSxcbiAgICAgIHsgaWQ6ICdjaGlwX2NoYXJ0ZXInLCBsYWJlbDogJ2NoYXJ0ZXInIH0sXG4gICAgICB7IGlkOiAnY2hpcF9xdW9ydW0nLCBsYWJlbDogJ3F1b3J1bScgfSxcbiAgICBdLFxuICAgIGNvbm5lY3Rpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnY29ubl8xJyxcbiAgICAgICAgZnJvbU5vZGVJZDogJ2FfYm9hcmQnLFxuICAgICAgICB0b05vZGVJZDogJ2NoX2FwcHJvdmVzJyxcbiAgICAgICAgcmVxdWlyZWRPcHRpb25JZDogJ2FwcHJvdmVzJyxcbiAgICAgICAgbG9ja05vdGU6ICdcIlRoZSBib2FyZFwiIGxvY2tlZCB0byBzaW5ndWxhciB2ZXJiIFwiYXBwcm92ZXNcIi4nLFxuICAgICAgICBydWxlSGludDogJ1wiVGhlIGJvYXJkXCIgYWN0cyBhcyBvbmUgZ292ZXJuaW5nIGVudGl0eSBcdTIwMTQgcGFpciBpdCB3aXRoIHNpbmd1bGFyIFwiYXBwcm92ZXNcIi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjb25uXzInLFxuICAgICAgICBmcm9tTm9kZUlkOiAnYV9ib2FyZCcsXG4gICAgICAgIHRvTm9kZUlkOiAnY2hfaXRzJyxcbiAgICAgICAgcmVxdWlyZWRPcHRpb25JZDogJ2l0cycsXG4gICAgICAgIGxvY2tOb3RlOiAnXCJUaGUgYm9hcmRcIiBsb2NrZWQgdG8gc2luZ3VsYXIgcHJvbm91biBcIml0c1wiLicsXG4gICAgICAgIHJ1bGVIaW50OiAnQWN0aW5nIGFzIG9uZSB1bml0LCBcIlRoZSBib2FyZFwiIHBhaXJzIHdpdGggc2luZ3VsYXIgcHJvbm91biBcIml0c1wiLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2Nvbm5fMycsXG4gICAgICAgIGZyb21Ob2RlSWQ6ICdhX2Z1bmQnLFxuICAgICAgICB0b05vZGVJZDogJ3ZfdGhpcycsXG4gICAgICAgIGxvY2tOb3RlOiAnXCJ0aGlzIHNob3J0ZmFsbFwiIGdyb3VuZGVkIGFuZCB3aXJlZCB0byBcInRoZSByZXNlcnZlIGZ1bmQ7XCIuJyxcbiAgICAgICAgcnVsZUhpbnQ6ICdBdHRhY2ggXCJzaG9ydGZhbGxcIiB0byBiYXJlIFwidGhpc1wiLCB0aGVuIHdpcmUgaXQgdG8gXCJ0aGUgcmVzZXJ2ZSBmdW5kO1wiLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2Nvbm5fNCcsXG4gICAgICAgIGZyb21Ob2RlSWQ6ICdhX2Z1bmQnLFxuICAgICAgICB0b05vZGVJZDogJ3BfaXQnLFxuICAgICAgICBsb2NrTm90ZTogJ1Byb25vdW4gXCJpdFwiIGNsZWFubHkgdHJhY2VkIHRvIFwidGhlIHJlc2VydmUgZnVuZDtcIi4nLFxuICAgICAgICBydWxlSGludDogJ1dpcmUgXCJpdFwiIGRpcmVjdGx5IGJhY2sgdG8gXCJ0aGUgcmVzZXJ2ZSBmdW5kO1wiLicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5cbiAgLy8gQ09OVFJBQ1QgNzogTWFzdGVyIE1lcmdlciBBdWRpdCAoQWxsIFNraWxscyBDb21iaW5lZClcbiAge1xuICAgIGlkOiAnYzA3X21hc3Rlcl9tZXJnZXInLFxuICAgIG51bWJlcjogNyxcbiAgICB0aXRsZTogJ01hc3RlciBNZXJnZXIgSW5kZW1uaXR5JyxcbiAgICBza2lsbEZvY3VzOiAnRmluYWwgQXVkaXQ6IEluZGVmaW5pdGVzLCBDb2xsZWN0aXZlcyAmIEJyb2FkLVJlZmVyZW5jZScsXG4gICAgYnJpZWZpbmc6XG4gICAgICAnRmluYWwgY2VydGlmaWNhdGlvbiEgR3JvdW5kIGJhcmUgXCJ0aGlzXCIsIG1hdGNoIHVuaWZpZWQgXCJUaGUgdGVhbVwiLCBhbmQgbG9jayBzaW5ndWxhciBcIm5laXRoZXIgb2YgdGhlIGZpbGluZ3NcIi4nLFxuICAgIG5vZGVzOiBbXG4gICAgICB7IGlkOiAndDAnLCBraW5kOiAndGV4dCcsIHJvdzogMCwgdGV4dDogJ1NvbWVvbmUgYWx0ZXJlZCcgfSxcbiAgICAgIHsgaWQ6ICdhX2NhcCcsIGtpbmQ6ICdhbnRlY2VkZW50Jywgcm93OiAwLCB0ZXh0OiAndGhlIGluZGVtbml0eSBjYXA7JywgdGFnOiAnQU5URUNFREVOVCcgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd2X3RoaXMnLFxuICAgICAgICBraW5kOiAndmFndWUnLFxuICAgICAgICByb3c6IDAsXG4gICAgICAgIHRleHQ6ICd0aGlzJyxcbiAgICAgICAgYmFzZURlbW9uc3RyYXRpdmU6ICd0aGlzJyxcbiAgICAgICAgcmVxdWlyZWRDaGlwSWQ6ICdjaGlwX2FsdGVyYXRpb24nLFxuICAgICAgICB0YWc6ICdWQUdVRSBSRUYnLFxuICAgICAgfSxcbiAgICAgIHsgaWQ6ICd0MScsIGtpbmQ6ICd0ZXh0Jywgcm93OiAwLCB0ZXh0OiAndm9pZGVkIHRoZSByaWRlci4nIH0sXG4gICAgICB7IGlkOiAnYV90ZWFtJywga2luZDogJ2FudGVjZWRlbnQnLCByb3c6IDEsIHRleHQ6ICdUaGUgdGVhbScsIHRhZzogJ0NPTExFQ1RJVkUnIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2hfaGFzJyxcbiAgICAgICAga2luZDogJ2Nob2ljZScsXG4gICAgICAgIHJvdzogMSxcbiAgICAgICAgdGV4dDogJ3ZlcmInLFxuICAgICAgICB0YWc6ICdWRVJCIE1BVENIJyxcbiAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgIHsgaWQ6ICdoYXMnLCBsYWJlbDogJ2hhcycgfSxcbiAgICAgICAgICB7IGlkOiAnaGF2ZScsIGxhYmVsOiAnaGF2ZScgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7IGlkOiAndDInLCBraW5kOiAndGV4dCcsIHJvdzogMSwgdGV4dDogJ3Jlc3RvcmVkJyB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NoX2l0cycsXG4gICAgICAgIGtpbmQ6ICdjaG9pY2UnLFxuICAgICAgICByb3c6IDEsXG4gICAgICAgIHRleHQ6ICdwcm9ub3VuJyxcbiAgICAgICAgdGFnOiAnUFJPTk9VTiBNQVRDSCcsXG4gICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICB7IGlkOiAnaXRzJywgbGFiZWw6ICdpdHMnIH0sXG4gICAgICAgICAgeyBpZDogJ3RoZWlyJywgbGFiZWw6ICd0aGVpcicgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7IGlkOiAndDMnLCBraW5kOiAndGV4dCcsIHJvdzogMSwgdGV4dDogJ2RyYWZ0LCBhbmQnIH0sXG4gICAgICB7IGlkOiAnYV9uZWl0aGVyJywga2luZDogJ2FudGVjZWRlbnQnLCByb3c6IDIsIHRleHQ6ICduZWl0aGVyIG9mIHRoZSBmaWxpbmdzJywgdGFnOiAnU0lOR1VMQVIgSU5ERUYnIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2hfcmVtYWlucycsXG4gICAgICAgIGtpbmQ6ICdjaG9pY2UnLFxuICAgICAgICByb3c6IDIsXG4gICAgICAgIHRleHQ6ICd2ZXJiJyxcbiAgICAgICAgdGFnOiAnVkVSQiBNQVRDSCcsXG4gICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICB7IGlkOiAncmVtYWlucycsIGxhYmVsOiAncmVtYWlucycgfSxcbiAgICAgICAgICB7IGlkOiAncmVtYWluJywgbGFiZWw6ICdyZW1haW4nIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAgeyBpZDogJ3Q0Jywga2luZDogJ3RleHQnLCByb3c6IDIsIHRleHQ6ICdleHBvc2VkIHRvIGxpYWJpbGl0eS4nIH0sXG4gICAgXSxcbiAgICBjaGlwczogW1xuICAgICAgeyBpZDogJ2NoaXBfYWx0ZXJhdGlvbicsIGxhYmVsOiAnYWx0ZXJhdGlvbicgfSxcbiAgICAgIHsgaWQ6ICdjaGlwX3NpZ25hdHVyZScsIGxhYmVsOiAnc2lnbmF0dXJlJyB9LFxuICAgICAgeyBpZDogJ2NoaXBfd2l0bmVzcycsIGxhYmVsOiAnd2l0bmVzcycgfSxcbiAgICBdLFxuICAgIGNvbm5lY3Rpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnY29ubl8xJyxcbiAgICAgICAgZnJvbU5vZGVJZDogJ2FfY2FwJyxcbiAgICAgICAgdG9Ob2RlSWQ6ICd2X3RoaXMnLFxuICAgICAgICBsb2NrTm90ZTogJ1widGhpcyBhbHRlcmF0aW9uXCIgZ3JvdW5kZWQgYW5kIHRyYWNlZCB0byBcInRoZSBpbmRlbW5pdHkgY2FwO1wiLicsXG4gICAgICAgIHJ1bGVIaW50OiAnR3JvdW5kIGJhcmUgXCJ0aGlzXCIgd2l0aCBcImFsdGVyYXRpb25cIiwgdGhlbiB3aXJlIGl0IHRvIFwidGhlIGluZGVtbml0eSBjYXA7XCIuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY29ubl8yJyxcbiAgICAgICAgZnJvbU5vZGVJZDogJ2FfdGVhbScsXG4gICAgICAgIHRvTm9kZUlkOiAnY2hfaGFzJyxcbiAgICAgICAgcmVxdWlyZWRPcHRpb25JZDogJ2hhcycsXG4gICAgICAgIGxvY2tOb3RlOiAnVW5pZmllZCBjb2xsZWN0aXZlIFwiVGhlIHRlYW1cIiBsb2NrZWQgdG8gc2luZ3VsYXIgXCJoYXNcIi4nLFxuICAgICAgICBydWxlSGludDogJ0FjdGluZyB0b2dldGhlciBhcyBhIHNpbmdsZSB1bml0LCBcIlRoZSB0ZWFtXCIgcGFpcnMgd2l0aCBzaW5ndWxhciBcImhhc1wiLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2Nvbm5fMycsXG4gICAgICAgIGZyb21Ob2RlSWQ6ICdhX3RlYW0nLFxuICAgICAgICB0b05vZGVJZDogJ2NoX2l0cycsXG4gICAgICAgIHJlcXVpcmVkT3B0aW9uSWQ6ICdpdHMnLFxuICAgICAgICBsb2NrTm90ZTogJ1VuaWZpZWQgY29sbGVjdGl2ZSBcIlRoZSB0ZWFtXCIgbG9ja2VkIHRvIHNpbmd1bGFyIFwiaXRzXCIuJyxcbiAgICAgICAgcnVsZUhpbnQ6ICdBcyBhIHVuaWZpZWQgY29sbGVjdGl2ZSBub3VuLCBcIlRoZSB0ZWFtXCIgdGFrZXMgc2luZ3VsYXIgcHJvbm91biBcIml0c1wiLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2Nvbm5fNCcsXG4gICAgICAgIGZyb21Ob2RlSWQ6ICdhX25laXRoZXInLFxuICAgICAgICB0b05vZGVJZDogJ2NoX3JlbWFpbnMnLFxuICAgICAgICByZXF1aXJlZE9wdGlvbklkOiAncmVtYWlucycsXG4gICAgICAgIGxvY2tOb3RlOiAnU2luZ3VsYXIgaW5kZWZpbml0ZSBcIm5laXRoZXIgb2YgdGhlIGZpbGluZ3NcIiBsb2NrZWQgdG8gXCJyZW1haW5zXCIuJyxcbiAgICAgICAgcnVsZUhpbnQ6ICdcIk5laXRoZXJcIiBpcyBzaW5ndWxhciBcdTIwMTQgaWdub3JlIFwib2YgdGhlIGZpbGluZ3NcIiBhbmQgY2hvb3NlIHNpbmd1bGFyIHZlcmIgXCJyZW1haW5zXCIuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHR5cGUgeyBUaGVtZUlkLCBUaGVtZVBhbGV0dGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBUSEVNRVM6IFJlY29yZDxUaGVtZUlkLCBUaGVtZVBhbGV0dGU+ID0ge1xuICBtaWRuaWdodDoge1xuICAgIGlkOiAnbWlkbmlnaHQnLFxuICAgIG5hbWU6ICdNaWRuaWdodCBCcmllZicsXG4gICAgdW5sb2NrUmVxdWlyZW1lbnQ6IDAsXG4gICAgaXNMaWdodDogZmFsc2UsXG4gICAgYmdCYXNlOiAweDBiMTIyMCxcbiAgICBiZ1RpbnQ6IDB4OTBiOGQ4LFxuICAgIGdyaWRDb2xvcjogMHgzOGJkZjgsXG4gICAgZ3JpZEFscGhhOiAwLjA4LFxuICAgIHRleHRQbGF0ZUZpbGw6IDB4MTExYzMwLFxuICAgIHRleHRQbGF0ZVN0cm9rZTogMHgyNjNhNTksXG4gICAgYW50ZWNlZGVudEZpbGw6IDB4MGYyNTNkLFxuICAgIGFudGVjZWRlbnRTdHJva2U6IDB4MzhiZGY4LFxuICAgIHByb25vdW5GaWxsOiAweDI2MWQwZSxcbiAgICBwcm9ub3VuU3Ryb2tlOiAweGY1OWUwYixcbiAgICB2YWd1ZUZpbGw6IDB4MmYxMjFiLFxuICAgIHZhZ3VlU3Ryb2tlOiAweGY0M2Y1ZSxcbiAgICBjaG9pY2VGaWxsOiAweDFhMWUzNixcbiAgICBjaG9pY2VTdHJva2U6IDB4ZjU5ZTBiLFxuICAgIGxvY2tlZEZpbGw6IDB4MGIyYzI1LFxuICAgIGxvY2tlZFN0cm9rZTogMHgxMGI5ODEsXG4gICAgdHJhY2VMb2NrZWQ6IDB4MTBiOTgxLFxuICAgIHRyYWNlQWN0aXZlOiAweDM4YmRmOCxcbiAgICB0cmFjZUVycm9yOiAweGY0M2Y1ZSxcbiAgICBub2RlVGV4dENvbG9yOiAnI2YxZjVmOScsXG4gICAgbm9kZU11dGVkQ29sb3I6ICcjOTRhM2I4JyxcbiAgICBiYWRnZVRleHRDb2xvcjogJyMzOGJkZjgnLFxuICAgIGNzczoge1xuICAgICAgJy0tYmctcGFuZWwnOiAncmdiYSgxMSwgMTgsIDMyLCAwLjkwKScsXG4gICAgICAnLS1iZy1wYW5lbC1zb2xpZCc6ICcjMGYxNzJhJyxcbiAgICAgICctLWJnLWNoaXAnOiAnIzE2MjIzOCcsXG4gICAgICAnLS1iZy1jaGlwLWhvdmVyJzogJyMxZTMxNTAnLFxuICAgICAgJy0tYm9yZGVyLXN1YnRsZSc6ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4yOCknLFxuICAgICAgJy0tYm9yZGVyLXN0cm9uZyc6ICdyZ2JhKDU2LCAxODksIDI0OCwgMC43MiknLFxuICAgICAgJy0tYWNjZW50LXByaW1hcnknOiAnIzM4YmRmOCcsXG4gICAgICAnLS1hY2NlbnQtbG9ja2VkJzogJyMxMGI5ODEnLFxuICAgICAgJy0tYWNjZW50LXdhcm4nOiAnI2Y1OWUwYicsXG4gICAgICAnLS1hY2NlbnQtZXJyb3InOiAnI2Y0M2Y1ZScsXG4gICAgICAnLS10ZXh0LW1haW4nOiAnI2YxZjVmOScsXG4gICAgICAnLS10ZXh0LW11dGVkJzogJyM5NGEzYjgnLFxuICAgICAgJy0tdGV4dC1vbi1hY2NlbnQnOiAnIzA3MTAxZScsXG4gICAgICAnLS1zaGFkb3ctZ2xvdyc6ICcwIDAgMjJweCByZ2JhKDU2LCAxODksIDI0OCwgMC4yMiknLFxuICAgIH0sXG4gIH0sXG4gIHBhcmNobWVudDoge1xuICAgIGlkOiAncGFyY2htZW50JyxcbiAgICBuYW1lOiAnUGFyY2htZW50IEdvbGQnLFxuICAgIHVubG9ja1JlcXVpcmVtZW50OiAyLFxuICAgIGlzTGlnaHQ6IGZhbHNlLFxuICAgIGJnQmFzZTogMHgxYTE1MTAsXG4gICAgYmdUaW50OiAweGQ0YjY4YyxcbiAgICBncmlkQ29sb3I6IDB4ZWFiMzA4LFxuICAgIGdyaWRBbHBoYTogMC4wOCxcbiAgICB0ZXh0UGxhdGVGaWxsOiAweDI0MWQxNSxcbiAgICB0ZXh0UGxhdGVTdHJva2U6IDB4NTI0MTJjLFxuICAgIGFudGVjZWRlbnRGaWxsOiAweDJlMjQxNCxcbiAgICBhbnRlY2VkZW50U3Ryb2tlOiAweGVhYjMwOCxcbiAgICBwcm9ub3VuRmlsbDogMHgzMzIwMTAsXG4gICAgcHJvbm91blN0cm9rZTogMHhmOTczMTYsXG4gICAgdmFndWVGaWxsOiAweDM4MTUxNSxcbiAgICB2YWd1ZVN0cm9rZTogMHhlZjQ0NDQsXG4gICAgY2hvaWNlRmlsbDogMHgyOTIxMTgsXG4gICAgY2hvaWNlU3Ryb2tlOiAweGY1OWUwYixcbiAgICBsb2NrZWRGaWxsOiAweDE0MmIyMSxcbiAgICBsb2NrZWRTdHJva2U6IDB4MzRkMzk5LFxuICAgIHRyYWNlTG9ja2VkOiAweDM0ZDM5OSxcbiAgICB0cmFjZUFjdGl2ZTogMHhlYWIzMDgsXG4gICAgdHJhY2VFcnJvcjogMHhlZjQ0NDQsXG4gICAgbm9kZVRleHRDb2xvcjogJyNmZWYzYzcnLFxuICAgIG5vZGVNdXRlZENvbG9yOiAnI2M0YjU5YicsXG4gICAgYmFkZ2VUZXh0Q29sb3I6ICcjZWFiMzA4JyxcbiAgICBjc3M6IHtcbiAgICAgICctLWJnLXBhbmVsJzogJ3JnYmEoMjYsIDIxLCAxNiwgMC45MiknLFxuICAgICAgJy0tYmctcGFuZWwtc29saWQnOiAnIzIxMWExMycsXG4gICAgICAnLS1iZy1jaGlwJzogJyMzMDI1MWEnLFxuICAgICAgJy0tYmctY2hpcC1ob3Zlcic6ICcjNDIzMzI0JyxcbiAgICAgICctLWJvcmRlci1zdWJ0bGUnOiAncmdiYSgyMzQsIDE3OSwgOCwgMC4zMCknLFxuICAgICAgJy0tYm9yZGVyLXN0cm9uZyc6ICdyZ2JhKDIzNCwgMTc5LCA4LCAwLjc1KScsXG4gICAgICAnLS1hY2NlbnQtcHJpbWFyeSc6ICcjZWFiMzA4JyxcbiAgICAgICctLWFjY2VudC1sb2NrZWQnOiAnIzM0ZDM5OScsXG4gICAgICAnLS1hY2NlbnQtd2Fybic6ICcjZmI5MjNjJyxcbiAgICAgICctLWFjY2VudC1lcnJvcic6ICcjZWY0NDQ0JyxcbiAgICAgICctLXRleHQtbWFpbic6ICcjZmVmM2M3JyxcbiAgICAgICctLXRleHQtbXV0ZWQnOiAnI2M0YjU5YicsXG4gICAgICAnLS10ZXh0LW9uLWFjY2VudCc6ICcjMWExNDBjJyxcbiAgICAgICctLXNoYWRvdy1nbG93JzogJzAgMCAyMnB4IHJnYmEoMjM0LCAxNzksIDgsIDAuMjIpJyxcbiAgICB9LFxuICB9LFxuICBuZW9uOiB7XG4gICAgaWQ6ICduZW9uJyxcbiAgICBuYW1lOiAnTmVvbiBDb3Vuc2VsJyxcbiAgICB1bmxvY2tSZXF1aXJlbWVudDogNCxcbiAgICBpc0xpZ2h0OiBmYWxzZSxcbiAgICBiZ0Jhc2U6IDB4MDkwNzE0LFxuICAgIGJnVGludDogMHhhNzhiZmEsXG4gICAgZ3JpZENvbG9yOiAweGMwODRmYyxcbiAgICBncmlkQWxwaGE6IDAuMTAsXG4gICAgdGV4dFBsYXRlRmlsbDogMHgxMzBlMjQsXG4gICAgdGV4dFBsYXRlU3Ryb2tlOiAweDNiMjY2NyxcbiAgICBhbnRlY2VkZW50RmlsbDogMHgxZDExMzgsXG4gICAgYW50ZWNlZGVudFN0cm9rZTogMHhjMDg0ZmMsXG4gICAgcHJvbm91bkZpbGw6IDB4MmExNDJlLFxuICAgIHByb25vdW5TdHJva2U6IDB4ZjQ3MmI2LFxuICAgIHZhZ3VlRmlsbDogMHgzNjBkMjQsXG4gICAgdmFndWVTdHJva2U6IDB4ZmI3MTg1LFxuICAgIGNob2ljZUZpbGw6IDB4MWIxMjM2LFxuICAgIGNob2ljZVN0cm9rZTogMHhmNDcyYjYsXG4gICAgbG9ja2VkRmlsbDogMHgwYTI5MmIsXG4gICAgbG9ja2VkU3Ryb2tlOiAweDJkZDRiZixcbiAgICB0cmFjZUxvY2tlZDogMHgyZGQ0YmYsXG4gICAgdHJhY2VBY3RpdmU6IDB4YzA4NGZjLFxuICAgIHRyYWNlRXJyb3I6IDB4ZmI3MTg1LFxuICAgIG5vZGVUZXh0Q29sb3I6ICcjZjVmM2ZmJyxcbiAgICBub2RlTXV0ZWRDb2xvcjogJyNhNzhiZmEnLFxuICAgIGJhZGdlVGV4dENvbG9yOiAnI2MwODRmYycsXG4gICAgY3NzOiB7XG4gICAgICAnLS1iZy1wYW5lbCc6ICdyZ2JhKDEzLCA5LCAyOCwgMC45MiknLFxuICAgICAgJy0tYmctcGFuZWwtc29saWQnOiAnIzEzMGUyNCcsXG4gICAgICAnLS1iZy1jaGlwJzogJyMyMDE2M2QnLFxuICAgICAgJy0tYmctY2hpcC1ob3Zlcic6ICcjMmUyMDU3JyxcbiAgICAgICctLWJvcmRlci1zdWJ0bGUnOiAncmdiYSgxOTIsIDEzMiwgMjUyLCAwLjMyKScsXG4gICAgICAnLS1ib3JkZXItc3Ryb25nJzogJ3JnYmEoMTkyLCAxMzIsIDI1MiwgMC43OCknLFxuICAgICAgJy0tYWNjZW50LXByaW1hcnknOiAnI2MwODRmYycsXG4gICAgICAnLS1hY2NlbnQtbG9ja2VkJzogJyMyZGQ0YmYnLFxuICAgICAgJy0tYWNjZW50LXdhcm4nOiAnI2Y0NzJiNicsXG4gICAgICAnLS1hY2NlbnQtZXJyb3InOiAnI2ZiNzE4NScsXG4gICAgICAnLS10ZXh0LW1haW4nOiAnI2Y1ZjNmZicsXG4gICAgICAnLS10ZXh0LW11dGVkJzogJyNiN2E2ZTgnLFxuICAgICAgJy0tdGV4dC1vbi1hY2NlbnQnOiAnIzBkMDcxYycsXG4gICAgICAnLS1zaGFkb3ctZ2xvdyc6ICcwIDAgMjRweCByZ2JhKDE5MiwgMTMyLCAyNTIsIDAuMjgpJyxcbiAgICB9LFxuICB9LFxuICBpdm9yeToge1xuICAgIGlkOiAnaXZvcnknLFxuICAgIG5hbWU6ICdJdm9yeSBDaGFtYmVycycsXG4gICAgdW5sb2NrUmVxdWlyZW1lbnQ6IDYsXG4gICAgaXNMaWdodDogdHJ1ZSxcbiAgICBiZ0Jhc2U6IDB4ZTllZWY1LFxuICAgIGJnVGludDogMHhkYmU2ZjIsXG4gICAgZ3JpZENvbG9yOiAweDAyODRjNyxcbiAgICBncmlkQWxwaGE6IDAuMTEsXG4gICAgdGV4dFBsYXRlRmlsbDogMHhmZmZmZmYsXG4gICAgdGV4dFBsYXRlU3Ryb2tlOiAweGNiZDVlMSxcbiAgICBhbnRlY2VkZW50RmlsbDogMHhlMGYyZmUsXG4gICAgYW50ZWNlZGVudFN0cm9rZTogMHgwMjg0YzcsXG4gICAgcHJvbm91bkZpbGw6IDB4ZmVmM2M3LFxuICAgIHByb25vdW5TdHJva2U6IDB4ZDk3NzA2LFxuICAgIHZhZ3VlRmlsbDogMHhmZmU0ZTYsXG4gICAgdmFndWVTdHJva2U6IDB4ZTExZDQ4LFxuICAgIGNob2ljZUZpbGw6IDB4ZmVmOWMzLFxuICAgIGNob2ljZVN0cm9rZTogMHhkOTc3MDYsXG4gICAgbG9ja2VkRmlsbDogMHhkMWZhZTUsXG4gICAgbG9ja2VkU3Ryb2tlOiAweDA1OTY2OSxcbiAgICB0cmFjZUxvY2tlZDogMHgwNTk2NjksXG4gICAgdHJhY2VBY3RpdmU6IDB4MDI4NGM3LFxuICAgIHRyYWNlRXJyb3I6IDB4ZTExZDQ4LFxuICAgIG5vZGVUZXh0Q29sb3I6ICcjMGYxNzJhJyxcbiAgICBub2RlTXV0ZWRDb2xvcjogJyM0NzU1NjknLFxuICAgIGJhZGdlVGV4dENvbG9yOiAnIzAzNjlhMScsXG4gICAgY3NzOiB7XG4gICAgICAnLS1iZy1wYW5lbCc6ICdyZ2JhKDI1NSwgMjU1LCAyNTUsIDAuOTIpJyxcbiAgICAgICctLWJnLXBhbmVsLXNvbGlkJzogJyNmZmZmZmYnLFxuICAgICAgJy0tYmctY2hpcCc6ICcjZjFmNWY5JyxcbiAgICAgICctLWJnLWNoaXAtaG92ZXInOiAnI2UyZThmMCcsXG4gICAgICAnLS1ib3JkZXItc3VidGxlJzogJ3JnYmEoMiwgMTMyLCAxOTksIDAuMjgpJyxcbiAgICAgICctLWJvcmRlci1zdHJvbmcnOiAncmdiYSgyLCAxMzIsIDE5OSwgMC43MiknLFxuICAgICAgJy0tYWNjZW50LXByaW1hcnknOiAnIzAyODRjNycsXG4gICAgICAnLS1hY2NlbnQtbG9ja2VkJzogJyMwNTk2NjknLFxuICAgICAgJy0tYWNjZW50LXdhcm4nOiAnI2Q5NzcwNicsXG4gICAgICAnLS1hY2NlbnQtZXJyb3InOiAnI2UxMWQ0OCcsXG4gICAgICAnLS10ZXh0LW1haW4nOiAnIzBmMTcyYScsXG4gICAgICAnLS10ZXh0LW11dGVkJzogJyM0NzU1NjknLFxuICAgICAgJy0tdGV4dC1vbi1hY2NlbnQnOiAnI2ZmZmZmZicsXG4gICAgICAnLS1zaGFkb3ctZ2xvdyc6ICcwIDRweCAyMHB4IHJnYmEoMiwgMTMyLCAxOTksIDAuMTUpJyxcbiAgICB9LFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IFRIRU1FX09SREVSOiBUaGVtZUlkW10gPSBbJ21pZG5pZ2h0JywgJ3BhcmNobWVudCcsICduZW9uJywgJ2l2b3J5J107XG5cbmV4cG9ydCBmdW5jdGlvbiBhcHBseVRoZW1lQ3NzKHRoZW1lSWQ6IFRoZW1lSWQpOiB2b2lkIHtcbiAgY29uc3QgcGFsZXR0ZSA9IFRIRU1FU1t0aGVtZUlkXTtcbiAgY29uc3Qgcm9vdCA9IGRvY3VtZW50LmRvY3VtZW50RWxlbWVudDtcbiAgZm9yIChjb25zdCBba2V5LCB2YWxdIG9mIE9iamVjdC5lbnRyaWVzKHBhbGV0dGUuY3NzKSkge1xuICAgIHJvb3Quc3R5bGUuc2V0UHJvcGVydHkoa2V5LCB2YWwpO1xuICB9XG4gIGRvY3VtZW50LmJvZHkuc3R5bGUuYmFja2dyb3VuZCA9IGAjJHtwYWxldHRlLmJnQmFzZS50b1N0cmluZygxNikucGFkU3RhcnQoNiwgJzAnKX1gO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IENPTlRSQUNUUyB9IGZyb20gJy4uL2RhdGEvY29udHJhY3RzJztcbmltcG9ydCB7IFRIRU1FUyB9IGZyb20gJy4uL2RhdGEvdGhlbWVzJztcbmltcG9ydCB7IGxhYkF1ZGlvIH0gZnJvbSAnLi4vc3lzdGVtcy9hdWRpbyc7XG5pbXBvcnQgdHlwZSB7XG4gIENsYXVzZU5vZGVEZWYsXG4gIENvbnRyYWN0Q29ubmVjdGlvbkRlZixcbiAgQ29udHJhY3RMZXZlbERlZixcbiAgRmVlZGJhY2tUb25lLFxuICBUaGVtZUlkLFxuICBUaGVtZVBhbGV0dGUsXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBUZXJtaW5hbFJlZiB7XG4gIG5vZGVJZDogc3RyaW5nO1xuICBvcHRpb25JZD86IHN0cmluZztcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHBpblg6IG51bWJlcjtcbiAgcGluWTogbnVtYmVyO1xuICBwaW5TaWRlOiAndG9wJyB8ICdib3R0b20nO1xufVxuXG5pbnRlcmZhY2UgUmVuZGVyZWRPcHRpb24ge1xuICBpZDogc3RyaW5nO1xuICBsYWJlbDogc3RyaW5nO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG4gIGJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwaW5YOiBudW1iZXI7XG4gIHBpblk6IG51bWJlcjtcbiAgaGl0Wm9uZTogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG59XG5cbmludGVyZmFjZSBSZW5kZXJlZE5vZGUge1xuICBkZWY6IENsYXVzZU5vZGVEZWY7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB3OiBudW1iZXI7XG4gIGg6IG51bWJlcjtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBiZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBtYWluVGV4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB0YWdUZXh0PzogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHNsb3RUZXh0PzogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGhpdFpvbmU/OiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbiAgcGluWDogbnVtYmVyO1xuICBwaW5ZOiBudW1iZXI7XG4gIHBpblNpZGU6ICd0b3AnIHwgJ2JvdHRvbSc7XG4gIG9wdGlvbnM/OiBSZW5kZXJlZE9wdGlvbltdO1xufVxuXG5pbnRlcmZhY2UgQW1iaWVudFB1bHNlIHtcbiAgeDA6IG51bWJlcjtcbiAgeTA6IG51bWJlcjtcbiAgeDE6IG51bWJlcjtcbiAgeTE6IG51bWJlcjtcbiAgdDogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIENpcmN1aXRDYWxsYmFja3Mge1xuICBvbkZlZWRiYWNrOiAobXNnOiBzdHJpbmcsIHRvbmU6IEZlZWRiYWNrVG9uZSkgPT4gdm9pZDtcbiAgb25DbGFyaXR5Q2hhbmdlOiAocGN0OiBudW1iZXIsIGxvY2tlZENvdW50OiBudW1iZXIsIHRvdGFsOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uU2NvcmVEZWx0YTogKGRlbHRhOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uTWlzdGFrZTogKCkgPT4gdm9pZDtcbiAgb25DaGlwQ29uc3VtZWQ6IChjaGlwSWQ6IHN0cmluZykgPT4gdm9pZDtcbiAgb25DbGVhckNoaXBTZWxlY3Rpb246ICgpID0+IHZvaWQ7XG4gIG9uQ29udHJhY3RBcHByb3ZlZDogKGNvbnRyYWN0OiBDb250cmFjdExldmVsRGVmLCBtaXN0YWtlc0luQ29udHJhY3Q6IG51bWJlcikgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIENpcmN1aXRTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYmdUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgZ3JpZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBhbWJpZW50R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGJhc2VXaXJlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGxvY2tlZFRyYWNlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHBhY2tldEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBkcmFnV2lyZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBib2FyZENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgc2VhbFNwcml0ZT86IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcblxuICBwcml2YXRlIHRoZW1lOiBUaGVtZVBhbGV0dGUgPSBUSEVNRVMubWlkbmlnaHQ7XG4gIHByaXZhdGUgY29udHJhY3Q6IENvbnRyYWN0TGV2ZWxEZWYgPSBDT05UUkFDVFNbMF07XG4gIHByaXZhdGUgY2FsbGJhY2tzITogQ2lyY3VpdENhbGxiYWNrcztcblxuICBwcml2YXRlIHJlbmRlcmVkTm9kZXMgPSBuZXcgTWFwPHN0cmluZywgUmVuZGVyZWROb2RlPigpO1xuICBwcml2YXRlIGxvY2tlZENvbm5lY3Rpb25zID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgZ3JvdW5kZWRWYWd1ZU5vZGVzID0gbmV3IE1hcDxzdHJpbmcsIHN0cmluZz4oKTsgLy8gbm9kZUlkIC0+IGNoaXAgbGFiZWxcbiAgcHJpdmF0ZSBzZWxlY3RlZENoaXBJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2VsZWN0ZWRUZXJtaW5hbDogVGVybWluYWxSZWYgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBpc0RyYWdnaW5nV2lyZSA9IGZhbHNlO1xuICBwcml2YXRlIHBvaW50ZXJXb3JsZCA9IHsgeDogMCwgeTogMCB9O1xuICBwcml2YXRlIGRyYWdTdGFydFBvcyA9IHsgeDogMCwgeTogMCB9O1xuXG4gIHByaXZhdGUgYW1iaWVudFB1bHNlczogQW1iaWVudFB1bHNlW10gPSBbXTtcbiAgcHJpdmF0ZSBzaW1UaW1lID0gMDtcbiAgcHJpdmF0ZSBtaXN0YWtlc0luQ29udHJhY3QgPSAwO1xuICBwcml2YXRlIGFwcHJvdmVkID0gZmFsc2U7XG4gIHByaXZhdGUgaXNJbnRlcmFjdGl2ZSA9IGZhbHNlO1xuXG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0NpcmN1aXRTY2VuZScgfSk7XG4gIH1cblxuICBzZXRDYWxsYmFja3MoY2I6IENpcmN1aXRDYWxsYmFja3MpOiB2b2lkIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNiO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JsdWVwcmludF9ib2FyZCcsICdhc3NldHMvYmFja2dyb3VuZHMvYmx1ZXByaW50X2JvYXJkLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc2VhbF9hcHByb3ZlZCcsICdhc3NldHMvc3ByaXRlcy9zZWFsX2FwcHJvdmVkLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYXVkaXRvcl9lbWJsZW0nLCAnYXNzZXRzL3Nwcml0ZXMvYXVkaXRvcl9lbWJsZW0ucG5nJyk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgdGhpcy5iZ1RpbGUgPSB0aGlzLmFkZC50aWxlU3ByaXRlKDAsIDAsIHcsIGgsICdibHVlcHJpbnRfYm9hcmQnKS5zZXRPcmlnaW4oMCwgMCk7XG4gICAgdGhpcy5iZ1RpbGUuc2V0RGVwdGgoMCk7XG5cbiAgICB0aGlzLmdyaWRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEpO1xuICAgIHRoaXMuYW1iaWVudEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG4gICAgdGhpcy5iYXNlV2lyZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMyk7XG4gICAgdGhpcy5ib2FyZENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg1KTtcbiAgICB0aGlzLmxvY2tlZFRyYWNlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg4KTtcbiAgICB0aGlzLnBhY2tldEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoOSk7XG4gICAgdGhpcy5kcmFnV2lyZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTIpO1xuXG4gICAgdGhpcy5pbml0QW1iaWVudFB1bHNlcyh3LCBoKTtcbiAgICB0aGlzLmFwcGx5VGhlbWVWaXN1YWxzKCk7XG5cbiAgICAvLyBQb2ludGVyIGV2ZW50cyBmb3IgZHJhZy10by13aXJlICYgY2xpY2stdG8td2lyZVxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICB0aGlzLnBvaW50ZXJXb3JsZC54ID0gcG9pbnRlci54O1xuICAgICAgdGhpcy5wb2ludGVyV29ybGQueSA9IHBvaW50ZXIueTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLmlzSW50ZXJhY3RpdmUgfHwgIXRoaXMuaXNEcmFnZ2luZ1dpcmUgfHwgIXRoaXMuc2VsZWN0ZWRUZXJtaW5hbCkge1xuICAgICAgICB0aGlzLmlzRHJhZ2dpbmdXaXJlID0gZmFsc2U7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGRpc3QgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKFxuICAgICAgICB0aGlzLmRyYWdTdGFydFBvcy54LFxuICAgICAgICB0aGlzLmRyYWdTdGFydFBvcy55LFxuICAgICAgICBwb2ludGVyLngsXG4gICAgICAgIHBvaW50ZXIueVxuICAgICAgKTtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZ1dpcmUgPSBmYWxzZTtcblxuICAgICAgLy8gSWYgdXNlciBkcmFnZ2VkIG9udG8gYW5vdGhlciB0ZXJtaW5hbCwgY29ubmVjdCBpbW1lZGlhdGVseSFcbiAgICAgIGlmIChkaXN0ID4gMTgpIHtcbiAgICAgICAgY29uc3QgZHJvcFRhcmdldCA9IHRoaXMuZmluZFRlcm1pbmFsQXQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgICBpZiAoXG4gICAgICAgICAgZHJvcFRhcmdldCAmJlxuICAgICAgICAgIChkcm9wVGFyZ2V0Lm5vZGVJZCAhPT0gdGhpcy5zZWxlY3RlZFRlcm1pbmFsLm5vZGVJZCB8fFxuICAgICAgICAgICAgZHJvcFRhcmdldC5vcHRpb25JZCAhPT0gdGhpcy5zZWxlY3RlZFRlcm1pbmFsLm9wdGlvbklkKVxuICAgICAgICApIHtcbiAgICAgICAgICB0aGlzLmF0dGVtcHRXaXJlKHRoaXMuc2VsZWN0ZWRUZXJtaW5hbCwgZHJvcFRhcmdldCk7XG4gICAgICAgICAgdGhpcy5zZWxlY3RlZFRlcm1pbmFsID0gbnVsbDtcbiAgICAgICAgICB0aGlzLnJlZHJhd0FsbE5vZGVzKCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gUmVsZWFzZWQgaW4gZW1wdHkgc3BhY2UgYWZ0ZXIgZHJhZ2dpbmcgLT4gY2FuY2VsIGRyYWdcbiAgICAgICAgICB0aGlzLnNlbGVjdGVkVGVybWluYWwgPSBudWxsO1xuICAgICAgICAgIHRoaXMucmVkcmF3QWxsTm9kZXMoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gQ2xpY2sgb24gZW1wdHkgYmFja2dyb3VuZCBjYW5jZWxzIHNlbGVjdGlvblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyLCBjdXJyZW50bHlPdmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuR2FtZU9iamVjdFtdKSA9PiB7XG4gICAgICB0aGlzLnBvaW50ZXJXb3JsZC54ID0gcG9pbnRlci54O1xuICAgICAgdGhpcy5wb2ludGVyV29ybGQueSA9IHBvaW50ZXIueTtcbiAgICAgIGlmIChjdXJyZW50bHlPdmVyLmxlbmd0aCA9PT0gMCAmJiB0aGlzLnNlbGVjdGVkVGVybWluYWwpIHtcbiAgICAgICAgdGhpcy5zZWxlY3RlZFRlcm1pbmFsID0gbnVsbDtcbiAgICAgICAgdGhpcy5pc0RyYWdnaW5nV2lyZSA9IGZhbHNlO1xuICAgICAgICB0aGlzLnJlZHJhd0FsbE5vZGVzKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIGNvbnN0IG53ID0gTWF0aC5tYXgoMzIwLCBnYW1lU2l6ZS53aWR0aCk7XG4gICAgICBjb25zdCBuaCA9IE1hdGgubWF4KDI0MCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICAgIHRoaXMuYmdUaWxlLnNldFNpemUobncsIG5oKTtcbiAgICAgIHRoaXMuaW5pdEFtYmllbnRQdWxzZXMobncsIG5oKTtcbiAgICAgIHRoaXMuZHJhd0JsdWVwcmludEdyaWQobncsIG5oKTtcbiAgICAgIHRoaXMucmVidWlsZEJvYXJkKCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmRyYXdCbHVlcHJpbnRHcmlkKHcsIGgpO1xuICAgIHRoaXMucmVidWlsZEJvYXJkKCk7XG4gIH1cblxuICBzZXRJbnRlcmFjdGl2ZU1vZGUoZW5hYmxlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuaXNJbnRlcmFjdGl2ZSA9IGVuYWJsZWQ7XG4gIH1cblxuICBzZXRUaGVtZSh0aGVtZUlkOiBUaGVtZUlkKTogdm9pZCB7XG4gICAgdGhpcy50aGVtZSA9IFRIRU1FU1t0aGVtZUlkXTtcbiAgICB0aGlzLmFwcGx5VGhlbWVWaXN1YWxzKCk7XG4gICAgdGhpcy5kcmF3Qmx1ZXByaW50R3JpZCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5yZWJ1aWxkQm9hcmQoKTtcbiAgfVxuXG4gIHNldFNlbGVjdGVkQ2hpcChjaGlwSWQ6IHN0cmluZyB8IG51bGwpOiB2b2lkIHtcbiAgICB0aGlzLnNlbGVjdGVkQ2hpcElkID0gY2hpcElkO1xuICAgIGlmIChjaGlwSWQgJiYgdGhpcy5zZWxlY3RlZFRlcm1pbmFsKSB7XG4gICAgICBjb25zdCBub2RlID0gdGhpcy5yZW5kZXJlZE5vZGVzLmdldCh0aGlzLnNlbGVjdGVkVGVybWluYWwubm9kZUlkKTtcbiAgICAgIGlmIChub2RlICYmIG5vZGUuZGVmLmtpbmQgPT09ICd2YWd1ZScgJiYgIXRoaXMuZ3JvdW5kZWRWYWd1ZU5vZGVzLmhhcyhub2RlLmRlZi5pZCkpIHtcbiAgICAgICAgdGhpcy5hdHRlbXB0R3JvdW5kVmFndWVOb2RlKG5vZGUuZGVmLCBjaGlwSWQpO1xuICAgICAgICB0aGlzLnNlbGVjdGVkVGVybWluYWwgPSBudWxsO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLnJlZHJhd0FsbE5vZGVzKCk7XG4gIH1cblxuICBsb2FkQ29udHJhY3QoY29udHJhY3Q6IENvbnRyYWN0TGV2ZWxEZWYpOiB2b2lkIHtcbiAgICB0aGlzLmNvbnRyYWN0ID0gY29udHJhY3Q7XG4gICAgdGhpcy5sb2NrZWRDb25uZWN0aW9ucy5jbGVhcigpO1xuICAgIHRoaXMuZ3JvdW5kZWRWYWd1ZU5vZGVzLmNsZWFyKCk7XG4gICAgdGhpcy5zZWxlY3RlZENoaXBJZCA9IG51bGw7XG4gICAgdGhpcy5zZWxlY3RlZFRlcm1pbmFsID0gbnVsbDtcbiAgICB0aGlzLmlzRHJhZ2dpbmdXaXJlID0gZmFsc2U7XG4gICAgdGhpcy5taXN0YWtlc0luQ29udHJhY3QgPSAwO1xuICAgIHRoaXMuYXBwcm92ZWQgPSBmYWxzZTtcblxuICAgIGlmICh0aGlzLnNlYWxTcHJpdGUpIHtcbiAgICAgIHRoaXMuc2VhbFNwcml0ZS5kZXN0cm95KCk7XG4gICAgICB0aGlzLnNlYWxTcHJpdGUgPSB1bmRlZmluZWQ7XG4gICAgfVxuXG4gICAgdGhpcy5yZWJ1aWxkQm9hcmQoKTtcbiAgICB0aGlzLmVtaXRDbGFyaXR5KCk7XG4gIH1cblxuICBzb2x2ZUN1cnJlbnRDb250cmFjdCgpOiB2b2lkIHtcbiAgICAvLyBIZWxwZXIgZm9yIGRldGVybWluaXN0aWMgdGVzdGluZyAvIGRlYnVnXG4gICAgZm9yIChjb25zdCBub2RlIG9mIHRoaXMuY29udHJhY3Qubm9kZXMpIHtcbiAgICAgIGlmIChub2RlLmtpbmQgPT09ICd2YWd1ZScgJiYgbm9kZS5yZXF1aXJlZENoaXBJZCkge1xuICAgICAgICBjb25zdCBjaGlwID0gdGhpcy5jb250cmFjdC5jaGlwcy5maW5kKChjKSA9PiBjLmlkID09PSBub2RlLnJlcXVpcmVkQ2hpcElkKTtcbiAgICAgICAgaWYgKGNoaXApIHtcbiAgICAgICAgICB0aGlzLmdyb3VuZGVkVmFndWVOb2Rlcy5zZXQobm9kZS5pZCwgY2hpcC5sYWJlbCk7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uQ2hpcENvbnN1bWVkKGNoaXAuaWQpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIGZvciAoY29uc3QgY29ubiBvZiB0aGlzLmNvbnRyYWN0LmNvbm5lY3Rpb25zKSB7XG4gICAgICB0aGlzLmxvY2tlZENvbm5lY3Rpb25zLmFkZChjb25uLmlkKTtcbiAgICB9XG4gICAgdGhpcy5yZWRyYXdBbGxOb2RlcygpO1xuICAgIHRoaXMuZW1pdENsYXJpdHkoKTtcbiAgICB0aGlzLmNoZWNrQXBwcm92YWwoKTtcbiAgfVxuXG4gIGdldFByb2dyZXNzU25hcHNob3QoKToge1xuICAgIGNsYXJpdHlQY3Q6IG51bWJlcjtcbiAgICBsb2NrZWRDb3VudDogbnVtYmVyO1xuICAgIHRvdGFsQ29ubmVjdGlvbnM6IG51bWJlcjtcbiAgICBtaXN0YWtlczogbnVtYmVyO1xuICAgIGFwcHJvdmVkOiBib29sZWFuO1xuICB9IHtcbiAgICBjb25zdCB0b3RhbCA9IHRoaXMuY29udHJhY3QuY29ubmVjdGlvbnMubGVuZ3RoO1xuICAgIGNvbnN0IGxvY2tlZCA9IHRoaXMubG9ja2VkQ29ubmVjdGlvbnMuc2l6ZTtcbiAgICByZXR1cm4ge1xuICAgICAgY2xhcml0eVBjdDogdG90YWwgPiAwID8gTWF0aC5yb3VuZCgobG9ja2VkIC8gdG90YWwpICogMTAwKSA6IDEwMCxcbiAgICAgIGxvY2tlZENvdW50OiBsb2NrZWQsXG4gICAgICB0b3RhbENvbm5lY3Rpb25zOiB0b3RhbCxcbiAgICAgIG1pc3Rha2VzOiB0aGlzLm1pc3Rha2VzSW5Db250cmFjdCxcbiAgICAgIGFwcHJvdmVkOiB0aGlzLmFwcHJvdmVkLFxuICAgIH07XG4gIH1cblxuICBzdGVwU2ltdWxhdGlvbihkdFNlYzogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zaW1UaW1lICs9IGR0U2VjO1xuICAgIGlmICghdGhpcy5iZ1RpbGUgfHwgIXRoaXMuYW1iaWVudEdmeCkgcmV0dXJuO1xuXG4gICAgLy8gR2VudGxlIHBhcmFsbGF4IGRyaWZ0IG9uIGJsdWVwcmludFxuICAgIHRoaXMuYmdUaWxlLnRpbGVQb3NpdGlvblggKz0gZHRTZWMgKiA1O1xuICAgIHRoaXMuYmdUaWxlLnRpbGVQb3NpdGlvblkgKz0gZHRTZWMgKiAyLjU7XG5cbiAgICAvLyBVcGRhdGUgYW1iaWVudCBiYWNrZ3JvdW5kIHB1bHNlc1xuICAgIHRoaXMuYW1iaWVudEdmeC5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLmFtYmllbnRQdWxzZXMpIHtcbiAgICAgIHAudCArPSBkdFNlYyAqIHAuc3BlZWQ7XG4gICAgICBpZiAocC50ID4gMS4zNSkgcC50ID0gLTAuMzU7XG4gICAgICBjb25zdCBjbGFtcGVkID0gUGhhc2VyLk1hdGguQ2xhbXAocC50LCAwLCAxKTtcbiAgICAgIGNvbnN0IHB4ID0gUGhhc2VyLk1hdGguTGluZWFyKHAueDAsIHAueDEsIGNsYW1wZWQpO1xuICAgICAgY29uc3QgcHkgPSBQaGFzZXIuTWF0aC5MaW5lYXIocC55MCwgcC55MSwgY2xhbXBlZCk7XG4gICAgICBjb25zdCBhbHBoYSA9IHAudCA+PSAwICYmIHAudCA8PSAxID8gTWF0aC5zaW4oY2xhbXBlZCAqIE1hdGguUEkpICogMC40NSA6IDA7XG4gICAgICBpZiAoYWxwaGEgPiAwLjAxKSB7XG4gICAgICAgIHRoaXMuYW1iaWVudEdmeC5saW5lU3R5bGUoMS41LCB0aGlzLnRoZW1lLmdyaWRDb2xvciwgYWxwaGEgKiAwLjM1KTtcbiAgICAgICAgdGhpcy5hbWJpZW50R2Z4LmxpbmVCZXR3ZWVuKHAueDAsIHAueTAsIHAueDEsIHAueTEpO1xuICAgICAgICB0aGlzLmFtYmllbnRHZnguZmlsbFN0eWxlKHRoaXMudGhlbWUudHJhY2VBY3RpdmUsIGFscGhhKTtcbiAgICAgICAgdGhpcy5hbWJpZW50R2Z4LmZpbGxDaXJjbGUocHgsIHB5LCAyLjUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERyYXcgbG9ja2VkIGdsb3dpbmcgUENCIHRyYWNlIGxpbmVzICsgbW92aW5nIGVuZXJneSBwYWNrZXRzXG4gICAgdGhpcy5kcmF3TG9ja2VkVHJhY2VzKCk7XG5cbiAgICAvLyBEcmF3IGFjdGl2ZSBkcmFnL3NlbGVjdGlvbiBwcmV2aWV3IHdpcmVcbiAgICB0aGlzLmRyYXdBY3RpdmVXaXJlKCk7XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEsIDUwKSAvIDEwMDA7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5VGhlbWVWaXN1YWxzKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZ1RpbGUpIHJldHVybjtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRCYWNrZ3JvdW5kQ29sb3IodGhpcy50aGVtZS5iZ0Jhc2UpO1xuICAgIHRoaXMuYmdUaWxlLnNldFRpbnQodGhpcy50aGVtZS5iZ1RpbnQpO1xuICAgIHRoaXMuYmdUaWxlLnNldEFscGhhKHRoaXMudGhlbWUuaXNMaWdodCA/IDAuMTQgOiAwLjQyKTtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdEFtYmllbnRQdWxzZXModzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmFtYmllbnRQdWxzZXMgPSBbXTtcbiAgICBjb25zdCBsaW5lcyA9IDEwO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbGluZXM7IGkrKykge1xuICAgICAgY29uc3QgaG9yaXogPSBpICUgMiA9PT0gMDtcbiAgICAgIGlmIChob3Jpeikge1xuICAgICAgICBjb25zdCB5ID0gKChpICsgMSkgLyAobGluZXMgKyAxKSkgKiBoO1xuICAgICAgICB0aGlzLmFtYmllbnRQdWxzZXMucHVzaCh7XG4gICAgICAgICAgeDA6IDAsXG4gICAgICAgICAgeTA6IHksXG4gICAgICAgICAgeDE6IHcsXG4gICAgICAgICAgeTE6IHksXG4gICAgICAgICAgdDogKGkgKiAwLjIzKSAlIDEsXG4gICAgICAgICAgc3BlZWQ6IDAuMTQgKyAoaSAlIDMpICogMC4wNCxcbiAgICAgICAgfSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCB4ID0gKChpICsgMSkgLyAobGluZXMgKyAxKSkgKiB3O1xuICAgICAgICB0aGlzLmFtYmllbnRQdWxzZXMucHVzaCh7XG4gICAgICAgICAgeDA6IHgsXG4gICAgICAgICAgeTA6IDAsXG4gICAgICAgICAgeDE6IHgsXG4gICAgICAgICAgeTE6IGgsXG4gICAgICAgICAgdDogKGkgKiAwLjMxKSAlIDEsXG4gICAgICAgICAgc3BlZWQ6IDAuMTIgKyAoaSAlIDMpICogMC4wNCxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Qmx1ZXByaW50R3JpZCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5ncmlkR2Z4KSByZXR1cm47XG4gICAgdGhpcy5ncmlkR2Z4LmNsZWFyKCk7XG4gICAgY29uc3Qgc3RlcCA9IDQ0O1xuICAgIHRoaXMuZ3JpZEdmeC5saW5lU3R5bGUoMSwgdGhpcy50aGVtZS5ncmlkQ29sb3IsIHRoaXMudGhlbWUuZ3JpZEFscGhhKTtcbiAgICBmb3IgKGxldCB4ID0gMDsgeCA8PSB3OyB4ICs9IHN0ZXApIHtcbiAgICAgIHRoaXMuZ3JpZEdmeC5saW5lQmV0d2Vlbih4LCAwLCB4LCBoKTtcbiAgICB9XG4gICAgZm9yIChsZXQgeSA9IDA7IHkgPD0gaDsgeSArPSBzdGVwKSB7XG4gICAgICB0aGlzLmdyaWRHZngubGluZUJldHdlZW4oMCwgeSwgdywgeSk7XG4gICAgfVxuICAgIC8vIENvcm5lciByZWdpc3RyYXRpb24gY3Jvc3NoYWlyc1xuICAgIHRoaXMuZ3JpZEdmeC5saW5lU3R5bGUoMS41LCB0aGlzLnRoZW1lLmdyaWRDb2xvciwgdGhpcy50aGVtZS5ncmlkQWxwaGEgKiAyLjUpO1xuICAgIGZvciAobGV0IHggPSBzdGVwICogMjsgeCA8IHc7IHggKz0gc3RlcCAqIDQpIHtcbiAgICAgIGZvciAobGV0IHkgPSBzdGVwICogMjsgeSA8IGg7IHkgKz0gc3RlcCAqIDQpIHtcbiAgICAgICAgdGhpcy5ncmlkR2Z4LmxpbmVCZXR3ZWVuKHggLSA0LCB5LCB4ICsgNCwgeSk7XG4gICAgICAgIHRoaXMuZ3JpZEdmeC5saW5lQmV0d2Vlbih4LCB5IC0gNCwgeCwgeSArIDQpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVidWlsZEJvYXJkKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5ib2FyZENvbnRhaW5lcikgcmV0dXJuO1xuICAgIHRoaXMuYm9hcmRDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIHRoaXMucmVuZGVyZWROb2Rlcy5jbGVhcigpO1xuICAgIHRoaXMuYmFzZVdpcmVHZnguY2xlYXIoKTtcblxuICAgIGNvbnN0IHZ3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCB2aCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuXG4gICAgLy8gU2FmZSB2ZXJ0aWNhbCBzcGFjZSBiZXR3ZWVuIHRvcCBIVUQgYmFyIGFuZCBib3R0b20gZG9jay9jaGlwIHRyYXlcbiAgICBjb25zdCBpc0NvbXBhY3QgPSB2dyA8IDg2MCB8fCB2aCA8IDQ4MDtcbiAgICBjb25zdCB0b3BTYWZlID0gaXNDb21wYWN0ID8gNjggOiA4ODtcbiAgICBjb25zdCBib3R0b21TYWZlID1cbiAgICAgIHRoaXMuY29udHJhY3QuY2hpcHMubGVuZ3RoID4gMFxuICAgICAgICA/IGlzQ29tcGFjdFxuICAgICAgICAgID8gMTEyXG4gICAgICAgICAgOiAxMzZcbiAgICAgICAgOiBpc0NvbXBhY3RcbiAgICAgICAgICA/IDc0XG4gICAgICAgICAgOiA5MjtcbiAgICBjb25zdCBzaWRlU2FmZSA9IGlzQ29tcGFjdCA/IDIwIDogNDg7XG5cbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgzMDAsIHZ3IC0gc2lkZVNhZmUgKiAyKTtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgxODAsIHZoIC0gdG9wU2FmZSAtIGJvdHRvbVNhZmUpO1xuXG4gICAgLy8gR3JvdXAgbm9kZXMgYnkgcm93XG4gICAgY29uc3Qgcm93c01hcCA9IG5ldyBNYXA8bnVtYmVyLCBDbGF1c2VOb2RlRGVmW10+KCk7XG4gICAgZm9yIChjb25zdCBub2RlIG9mIHRoaXMuY29udHJhY3Qubm9kZXMpIHtcbiAgICAgIGNvbnN0IGxpc3QgPSByb3dzTWFwLmdldChub2RlLnJvdykgPz8gW107XG4gICAgICBsaXN0LnB1c2gobm9kZSk7XG4gICAgICByb3dzTWFwLnNldChub2RlLnJvdywgbGlzdCk7XG4gICAgfVxuICAgIGNvbnN0IHJvd0luZGljZXMgPSBBcnJheS5mcm9tKHJvd3NNYXAua2V5cygpKS5zb3J0KChhLCBiKSA9PiBhIC0gYik7XG4gICAgY29uc3QgbnVtUm93cyA9IHJvd0luZGljZXMubGVuZ3RoO1xuXG4gICAgY29uc3QgZm9udFNpemUgPSBpc0NvbXBhY3QgPyAxNSA6IDE4O1xuICAgIGNvbnN0IHRhZ0ZvbnRTaXplID0gaXNDb21wYWN0ID8gMTAgOiAxMTtcbiAgICBjb25zdCBub2RlSCA9IGlzQ29tcGFjdCA/IDQ2IDogNTQ7XG4gICAgY29uc3QgZ2FwWCA9IGlzQ29tcGFjdCA/IDE0IDogMjA7XG5cbiAgICAvLyBNZWFzdXJlIGV2ZXJ5IG5vZGUncyBuYXR1cmFsIHdpZHRoIHVzaW5nIHRlbXBvcmFyeSB0ZXh0IG1lYXN1cmVtZW50XG4gICAgY29uc3QgbWVhc3VyZWRXaWR0aHMgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuICAgIGNvbnN0IG9wdGlvbldpZHRocyA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXJbXT4oKTtcblxuICAgIGZvciAoY29uc3Qgbm9kZSBvZiB0aGlzLmNvbnRyYWN0Lm5vZGVzKSB7XG4gICAgICBpZiAobm9kZS5raW5kID09PSAnY2hvaWNlJyAmJiBub2RlLm9wdGlvbnMpIHtcbiAgICAgICAgY29uc3Qgb3B0V3M6IG51bWJlcltdID0gW107XG4gICAgICAgIGxldCB0b3RhbFcgPSAxNDtcbiAgICAgICAgZm9yIChjb25zdCBvcHQgb2Ygbm9kZS5vcHRpb25zKSB7XG4gICAgICAgICAgY29uc3QgdG1wID0gdGhpcy5hZGQudGV4dCgwLCAwLCBvcHQubGFiZWwsIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICAgIGZvbnRTaXplOiBgJHtmb250U2l6ZX1weGAsXG4gICAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICB9KTtcbiAgICAgICAgICBjb25zdCBvdyA9IE1hdGgubWF4KGlzQ29tcGFjdCA/IDU0IDogNjYsIE1hdGguY2VpbCh0bXAud2lkdGgpICsgMjQpO1xuICAgICAgICAgIHRtcC5kZXN0cm95KCk7XG4gICAgICAgICAgb3B0V3MucHVzaChvdyk7XG4gICAgICAgICAgdG90YWxXICs9IG93ICsgODtcbiAgICAgICAgfVxuICAgICAgICB0b3RhbFcgKz0gNjtcbiAgICAgICAgb3B0aW9uV2lkdGhzLnNldChub2RlLmlkLCBvcHRXcyk7XG4gICAgICAgIG1lYXN1cmVkV2lkdGhzLnNldChub2RlLmlkLCB0b3RhbFcpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgZGlzcGxheVN0ciA9IHRoaXMuZ2V0Tm9kZURpc3BsYXlMYWJlbChub2RlKTtcbiAgICAgICAgY29uc3QgdG1wID0gdGhpcy5hZGQudGV4dCgwLCAwLCBkaXNwbGF5U3RyLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBgJHtmb250U2l6ZX1weGAsXG4gICAgICAgICAgZm9udFN0eWxlOiBub2RlLmtpbmQgPT09ICd0ZXh0JyA/ICdub3JtYWwnIDogJ2JvbGQnLFxuICAgICAgICB9KTtcbiAgICAgICAgY29uc3QgZXh0cmFQYWQgPSBub2RlLmtpbmQgPT09ICd2YWd1ZScgPyA1NCA6IG5vZGUua2luZCA9PT0gJ3RleHQnID8gMjAgOiAzNDtcbiAgICAgICAgY29uc3QgbncgPSBNYXRoLm1heChpc0NvbXBhY3QgPyA1NiA6IDY4LCBNYXRoLmNlaWwodG1wLndpZHRoKSArIGV4dHJhUGFkKTtcbiAgICAgICAgdG1wLmRlc3Ryb3koKTtcbiAgICAgICAgbWVhc3VyZWRXaWR0aHMuc2V0KG5vZGUuaWQsIG53KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDb21wdXRlIG1heCByb3cgd2lkdGggdG8gZGV0ZXJtaW5lIGhvcml6b250YWwgc2NhbGUgaWYgbmVlZGVkXG4gICAgbGV0IG1heFJvd1cgPSAwO1xuICAgIGZvciAoY29uc3QgciBvZiByb3dJbmRpY2VzKSB7XG4gICAgICBjb25zdCBsaXN0ID0gcm93c01hcC5nZXQocikhO1xuICAgICAgY29uc3QgcncgPVxuICAgICAgICBsaXN0LnJlZHVjZSgoYWNjLCBuKSA9PiBhY2MgKyAobWVhc3VyZWRXaWR0aHMuZ2V0KG4uaWQpID8/IDgwKSwgMCkgK1xuICAgICAgICBNYXRoLm1heCgwLCBsaXN0Lmxlbmd0aCAtIDEpICogZ2FwWDtcbiAgICAgIGlmIChydyA+IG1heFJvd1cpIG1heFJvd1cgPSBydztcbiAgICB9XG5cbiAgICBjb25zdCByb3dTcGFjaW5nID0gTWF0aC5taW4oaXNDb21wYWN0ID8gOTYgOiAxMjgsIE1hdGgubWF4KG5vZGVIICsgMzgsIGF2YWlsSCAvIE1hdGgubWF4KDEsIG51bVJvd3MpKSk7XG4gICAgY29uc3QgdG90YWxDb250ZW50SCA9IChudW1Sb3dzIC0gMSkgKiByb3dTcGFjaW5nICsgbm9kZUg7XG4gICAgY29uc3Qgc2NhbGVYID0gbWF4Um93VyA+IGF2YWlsVyA/IGF2YWlsVyAvIG1heFJvd1cgOiAxO1xuICAgIGNvbnN0IHNjYWxlWSA9IHRvdGFsQ29udGVudEggPiBhdmFpbEggPyBhdmFpbEggLyB0b3RhbENvbnRlbnRIIDogMTtcbiAgICBjb25zdCBib2FyZFNjYWxlID0gTWF0aC5taW4oMSwgc2NhbGVYLCBzY2FsZVkpO1xuXG4gICAgY29uc3Qgc3RhcnRZID0gdG9wU2FmZSArIGF2YWlsSCAvIDIgLSAoKG51bVJvd3MgLSAxKSAqIHJvd1NwYWNpbmcgKiBib2FyZFNjYWxlKSAvIDI7XG5cbiAgICAvLyBQb3NpdGlvbiBhbmQgYnVpbGQgZWFjaCByb3dcbiAgICByb3dJbmRpY2VzLmZvckVhY2goKHJvd0lkeCwgclBvcykgPT4ge1xuICAgICAgY29uc3QgbGlzdCA9IHJvd3NNYXAuZ2V0KHJvd0lkeCkhO1xuICAgICAgY29uc3QgcmF3Um93VyA9XG4gICAgICAgIGxpc3QucmVkdWNlKChhY2MsIG4pID0+IGFjYyArIChtZWFzdXJlZFdpZHRocy5nZXQobi5pZCkgPz8gODApLCAwKSArXG4gICAgICAgIE1hdGgubWF4KDAsIGxpc3QubGVuZ3RoIC0gMSkgKiBnYXBYO1xuICAgICAgY29uc3Qgc2NhbGVkUm93VyA9IHJhd1Jvd1cgKiBib2FyZFNjYWxlO1xuICAgICAgbGV0IGN1cnNvclggPSB2dyAvIDIgLSBzY2FsZWRSb3dXIC8gMjtcbiAgICAgIGNvbnN0IGNlbnRlclkgPSBzdGFydFkgKyByUG9zICogcm93U3BhY2luZyAqIGJvYXJkU2NhbGU7XG5cbiAgICAgIC8vIFN1YnRsZSBiYXNlbGluZSBQQ0IgYnVzIGNvbm5lY3Rpbmcgbm9kZXMgaW4gdGhlIHNhbWUgY2xhdXNlIHJvd1xuICAgICAgdGhpcy5iYXNlV2lyZUdmeC5saW5lU3R5bGUoMiwgdGhpcy50aGVtZS50ZXh0UGxhdGVTdHJva2UsIDAuNTUpO1xuICAgICAgdGhpcy5iYXNlV2lyZUdmeC5saW5lQmV0d2VlbihjdXJzb3JYICsgMTIsIGNlbnRlclksIGN1cnNvclggKyBzY2FsZWRSb3dXIC0gMTIsIGNlbnRlclkpO1xuXG4gICAgICBmb3IgKGNvbnN0IGRlZiBvZiBsaXN0KSB7XG4gICAgICAgIGNvbnN0IHcgPSAobWVhc3VyZWRXaWR0aHMuZ2V0KGRlZi5pZCkgPz8gODApICogYm9hcmRTY2FsZTtcbiAgICAgICAgY29uc3QgaCA9IG5vZGVIICogYm9hcmRTY2FsZTtcbiAgICAgICAgY29uc3QgY3ggPSBjdXJzb3JYICsgdyAvIDI7XG4gICAgICAgIGNvbnN0IGN5ID0gY2VudGVyWTtcbiAgICAgICAgY3Vyc29yWCArPSB3ICsgZ2FwWCAqIGJvYXJkU2NhbGU7XG5cbiAgICAgICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKGN4LCBjeSk7XG4gICAgICAgIHRoaXMuYm9hcmRDb250YWluZXIuYWRkKGNvbnRhaW5lcik7XG5cbiAgICAgICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgICBjb250YWluZXIuYWRkKGJnKTtcblxuICAgICAgICBjb25zdCBwaW5TaWRlOiAndG9wJyB8ICdib3R0b20nID0gclBvcyA9PT0gMCA/ICdib3R0b20nIDogJ3RvcCc7XG4gICAgICAgIGNvbnN0IHBpblggPSBjeDtcbiAgICAgICAgY29uc3QgcGluWSA9IHBpblNpZGUgPT09ICdib3R0b20nID8gY3kgKyBoIC8gMiA6IGN5IC0gaCAvIDI7XG5cbiAgICAgICAgY29uc3Qgck5vZGU6IFJlbmRlcmVkTm9kZSA9IHtcbiAgICAgICAgICBkZWYsXG4gICAgICAgICAgeDogY3gsXG4gICAgICAgICAgeTogY3ksXG4gICAgICAgICAgdyxcbiAgICAgICAgICBoLFxuICAgICAgICAgIGNvbnRhaW5lcixcbiAgICAgICAgICBiZyxcbiAgICAgICAgICBwaW5YLFxuICAgICAgICAgIHBpblksXG4gICAgICAgICAgcGluU2lkZSxcbiAgICAgICAgfTtcblxuICAgICAgICBpZiAoZGVmLnRhZyAmJiBkZWYua2luZCAhPT0gJ3RleHQnKSB7XG4gICAgICAgICAgY29uc3QgdGFnT2Zmc2V0WSA9XG4gICAgICAgICAgICBwaW5TaWRlID09PSAnYm90dG9tJyA/IC1oIC8gMiAtIDExICogYm9hcmRTY2FsZSA6IGggLyAyICsgMTIgKiBib2FyZFNjYWxlO1xuICAgICAgICAgIGNvbnN0IHRhZyA9IHRoaXMuYWRkXG4gICAgICAgICAgICAudGV4dCgwLCB0YWdPZmZzZXRZLCBkZWYudGFnLCB7XG4gICAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgICAgICAgZm9udFNpemU6IGAke01hdGgubWF4KDksIE1hdGgucm91bmQodGFnRm9udFNpemUgKiBib2FyZFNjYWxlKSl9cHhgLFxuICAgICAgICAgICAgICBjb2xvcjogdGhpcy50aGVtZS5iYWRnZVRleHRDb2xvcixcbiAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAgICAgLnNldFJlc29sdXRpb24oZHByKTtcbiAgICAgICAgICBjb250YWluZXIuYWRkKHRhZyk7XG4gICAgICAgICAgck5vZGUudGFnVGV4dCA9IHRhZztcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChkZWYua2luZCA9PT0gJ2Nob2ljZScgJiYgZGVmLm9wdGlvbnMpIHtcbiAgICAgICAgICBjb25zdCBvcHRXcyA9IG9wdGlvbldpZHRocy5nZXQoZGVmLmlkKSE7XG4gICAgICAgICAgY29uc3QgcmVuZGVyZWRPcHRzOiBSZW5kZXJlZE9wdGlvbltdID0gW107XG4gICAgICAgICAgbGV0IG94ID0gLXcgLyAyICsgMTAgKiBib2FyZFNjYWxlO1xuICAgICAgICAgIGNvbnN0IG9oID0gaCAtIDE0ICogYm9hcmRTY2FsZTtcblxuICAgICAgICAgIGRlZi5vcHRpb25zLmZvckVhY2goKG9wdCwgaWR4KSA9PiB7XG4gICAgICAgICAgICBjb25zdCBvdyA9IG9wdFdzW2lkeF0gKiBib2FyZFNjYWxlO1xuICAgICAgICAgICAgY29uc3Qgb2N4ID0gb3ggKyBvdyAvIDI7XG4gICAgICAgICAgICBjb25zdCBvY3kgPSAwO1xuICAgICAgICAgICAgb3ggKz0gb3cgKyA4ICogYm9hcmRTY2FsZTtcblxuICAgICAgICAgICAgY29uc3Qgb2JnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgICAgICAgIGNvbnRhaW5lci5hZGQob2JnKTtcblxuICAgICAgICAgICAgY29uc3Qgb3RleHQgPSB0aGlzLmFkZFxuICAgICAgICAgICAgICAudGV4dChvY3gsIG9jeSwgb3B0LmxhYmVsLCB7XG4gICAgICAgICAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgICAgICAgIGZvbnRTaXplOiBgJHtNYXRoLm1heCgxMiwgTWF0aC5yb3VuZChmb250U2l6ZSAqIGJvYXJkU2NhbGUpKX1weGAsXG4gICAgICAgICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgICAgICAgY29sb3I6IHRoaXMudGhlbWUubm9kZVRleHRDb2xvcixcbiAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgICAgICAgICAgLnNldFJlc29sdXRpb24oZHByKTtcbiAgICAgICAgICAgIGNvbnRhaW5lci5hZGQob3RleHQpO1xuXG4gICAgICAgICAgICBjb25zdCBoaXRab25lID0gdGhpcy5hZGRcbiAgICAgICAgICAgICAgLnpvbmUob2N4LCBvY3ksIG93LCBvaClcbiAgICAgICAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgICAgICAgIGNvbnRhaW5lci5hZGQoaGl0Wm9uZSk7XG5cbiAgICAgICAgICAgIGNvbnN0IHdvcmxkT3B0WCA9IGN4ICsgb2N4O1xuICAgICAgICAgICAgY29uc3Qgd29ybGRPcHRZID0gY3kgKyBvY3k7XG4gICAgICAgICAgICBjb25zdCBvcHRQaW5ZID0gcGluU2lkZSA9PT0gJ2JvdHRvbScgPyBjeSArIGggLyAyIDogY3kgLSBoIC8gMjtcblxuICAgICAgICAgICAgaGl0Wm9uZS5vbigncG9pbnRlcmRvd24nLCAocHRyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgICAgICAgICB0aGlzLm9uVGVybWluYWxQb2ludGVyRG93bihcbiAgICAgICAgICAgICAgICB7XG4gICAgICAgICAgICAgICAgICBub2RlSWQ6IGRlZi5pZCxcbiAgICAgICAgICAgICAgICAgIG9wdGlvbklkOiBvcHQuaWQsXG4gICAgICAgICAgICAgICAgICB4OiB3b3JsZE9wdFgsXG4gICAgICAgICAgICAgICAgICB5OiB3b3JsZE9wdFksXG4gICAgICAgICAgICAgICAgICBwaW5YOiB3b3JsZE9wdFgsXG4gICAgICAgICAgICAgICAgICBwaW5ZOiBvcHRQaW5ZLFxuICAgICAgICAgICAgICAgICAgcGluU2lkZSxcbiAgICAgICAgICAgICAgICB9LFxuICAgICAgICAgICAgICAgIHB0clxuICAgICAgICAgICAgICApO1xuICAgICAgICAgICAgfSk7XG5cbiAgICAgICAgICAgIHJlbmRlcmVkT3B0cy5wdXNoKHtcbiAgICAgICAgICAgICAgaWQ6IG9wdC5pZCxcbiAgICAgICAgICAgICAgbGFiZWw6IG9wdC5sYWJlbCxcbiAgICAgICAgICAgICAgeDogb2N4LFxuICAgICAgICAgICAgICB5OiBvY3ksXG4gICAgICAgICAgICAgIHc6IG93LFxuICAgICAgICAgICAgICBoOiBvaCxcbiAgICAgICAgICAgICAgYmc6IG9iZyxcbiAgICAgICAgICAgICAgdGV4dDogb3RleHQsXG4gICAgICAgICAgICAgIHBpblg6IHdvcmxkT3B0WCxcbiAgICAgICAgICAgICAgcGluWTogb3B0UGluWSxcbiAgICAgICAgICAgICAgaGl0Wm9uZSxcbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgIH0pO1xuXG4gICAgICAgICAgck5vZGUub3B0aW9ucyA9IHJlbmRlcmVkT3B0cztcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjb25zdCBsYWJlbCA9IHRoaXMuZ2V0Tm9kZURpc3BsYXlMYWJlbChkZWYpO1xuICAgICAgICAgIGNvbnN0IHRleHQgPSB0aGlzLmFkZFxuICAgICAgICAgICAgLnRleHQoMCwgMCwgbGFiZWwsIHtcbiAgICAgICAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgICAgICBmb250U2l6ZTogYCR7TWF0aC5tYXgoMTIsIE1hdGgucm91bmQoZm9udFNpemUgKiBib2FyZFNjYWxlKSl9cHhgLFxuICAgICAgICAgICAgICBmb250U3R5bGU6IGRlZi5raW5kID09PSAndGV4dCcgPyAnbm9ybWFsJyA6ICdib2xkJyxcbiAgICAgICAgICAgICAgY29sb3I6IGRlZi5raW5kID09PSAndGV4dCcgPyB0aGlzLnRoZW1lLm5vZGVNdXRlZENvbG9yIDogdGhpcy50aGVtZS5ub2RlVGV4dENvbG9yLFxuICAgICAgICAgICAgfSlcbiAgICAgICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgICAgICAuc2V0UmVzb2x1dGlvbihkcHIpO1xuICAgICAgICAgIGNvbnRhaW5lci5hZGQodGV4dCk7XG4gICAgICAgICAgck5vZGUubWFpblRleHQgPSB0ZXh0O1xuXG4gICAgICAgICAgaWYgKGRlZi5raW5kICE9PSAndGV4dCcpIHtcbiAgICAgICAgICAgIGNvbnN0IGhpdFpvbmUgPSB0aGlzLmFkZFxuICAgICAgICAgICAgICAuem9uZSgwLCAwLCB3LCBoKVxuICAgICAgICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgICAgICAgY29udGFpbmVyLmFkZChoaXRab25lKTtcbiAgICAgICAgICAgIHJOb2RlLmhpdFpvbmUgPSBoaXRab25lO1xuXG4gICAgICAgICAgICBoaXRab25lLm9uKCdwb2ludGVyZG93bicsIChwdHI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICAgICAgICAgIHRoaXMub25UZXJtaW5hbFBvaW50ZXJEb3duKFxuICAgICAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgICAgIG5vZGVJZDogZGVmLmlkLFxuICAgICAgICAgICAgICAgICAgeDogY3gsXG4gICAgICAgICAgICAgICAgICB5OiBjeSxcbiAgICAgICAgICAgICAgICAgIHBpblgsXG4gICAgICAgICAgICAgICAgICBwaW5ZLFxuICAgICAgICAgICAgICAgICAgcGluU2lkZSxcbiAgICAgICAgICAgICAgICB9LFxuICAgICAgICAgICAgICAgIHB0clxuICAgICAgICAgICAgICApO1xuICAgICAgICAgICAgfSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgdGhpcy5yZW5kZXJlZE5vZGVzLnNldChkZWYuaWQsIHJOb2RlKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMucmVkcmF3QWxsTm9kZXMoKTtcblxuICAgIC8vIFJlcG9zaXRpb24gYXBwcm92YWwgc2VhbCBpZiBhbHJlYWR5IGFwcHJvdmVkXG4gICAgaWYgKHRoaXMuYXBwcm92ZWQpIHtcbiAgICAgIHRoaXMucGxhY2VTZWFsU3ByaXRlKGZhbHNlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldE5vZGVEaXNwbGF5TGFiZWwoZGVmOiBDbGF1c2VOb2RlRGVmKTogc3RyaW5nIHtcbiAgICBpZiAoZGVmLmtpbmQgPT09ICd2YWd1ZScpIHtcbiAgICAgIGNvbnN0IGdyb3VuZGVkID0gdGhpcy5ncm91bmRlZFZhZ3VlTm9kZXMuZ2V0KGRlZi5pZCk7XG4gICAgICBpZiAoZ3JvdW5kZWQpIHtcbiAgICAgICAgcmV0dXJuIGAke2RlZi5iYXNlRGVtb25zdHJhdGl2ZSA/PyBkZWYudGV4dH0gJHtncm91bmRlZH1gO1xuICAgICAgfVxuICAgICAgcmV0dXJuIGAke2RlZi50ZXh0fSBbICsgTk9VTiBdYDtcbiAgICB9XG4gICAgcmV0dXJuIGRlZi50ZXh0O1xuICB9XG5cbiAgcHJpdmF0ZSBpc05vZGVGdWxseUxvY2tlZChub2RlSWQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IHJlbGF0ZWQgPSB0aGlzLmNvbnRyYWN0LmNvbm5lY3Rpb25zLmZpbHRlcihcbiAgICAgIChjKSA9PiBjLmZyb21Ob2RlSWQgPT09IG5vZGVJZCB8fCBjLnRvTm9kZUlkID09PSBub2RlSWRcbiAgICApO1xuICAgIGlmIChyZWxhdGVkLmxlbmd0aCA9PT0gMCkgcmV0dXJuIGZhbHNlO1xuICAgIHJldHVybiByZWxhdGVkLmV2ZXJ5KChjKSA9PiB0aGlzLmxvY2tlZENvbm5lY3Rpb25zLmhhcyhjLmlkKSk7XG4gIH1cblxuICBwcml2YXRlIGlzQ2hvaWNlT3B0aW9uTG9ja2VkKG5vZGVJZDogc3RyaW5nLCBvcHRpb25JZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuY29udHJhY3QuY29ubmVjdGlvbnMuc29tZShcbiAgICAgIChjKSA9PlxuICAgICAgICBjLnRvTm9kZUlkID09PSBub2RlSWQgJiZcbiAgICAgICAgYy5yZXF1aXJlZE9wdGlvbklkID09PSBvcHRpb25JZCAmJlxuICAgICAgICB0aGlzLmxvY2tlZENvbm5lY3Rpb25zLmhhcyhjLmlkKVxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd0FsbE5vZGVzKCk6IHZvaWQge1xuICAgIGNvbnN0IHQgPSB0aGlzLnRoZW1lO1xuICAgIGZvciAoY29uc3Qgck5vZGUgb2YgdGhpcy5yZW5kZXJlZE5vZGVzLnZhbHVlcygpKSB7XG4gICAgICBjb25zdCB7IGRlZiwgYmcsIHcsIGggfSA9IHJOb2RlO1xuICAgICAgYmcuY2xlYXIoKTtcblxuICAgICAgY29uc3QgbG9ja2VkID0gdGhpcy5pc05vZGVGdWxseUxvY2tlZChkZWYuaWQpO1xuICAgICAgY29uc3QgaXNTZWxlY3RlZCA9XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRUZXJtaW5hbD8ubm9kZUlkID09PSBkZWYuaWQgJiYgIXRoaXMuc2VsZWN0ZWRUZXJtaW5hbC5vcHRpb25JZDtcblxuICAgICAgaWYgKGRlZi5raW5kID09PSAndGV4dCcpIHtcbiAgICAgICAgYmcuZmlsbFN0eWxlKHQudGV4dFBsYXRlRmlsbCwgMC44NCk7XG4gICAgICAgIGJnLmxpbmVTdHlsZSgxLCB0LnRleHRQbGF0ZVN0cm9rZSwgMC43KTtcbiAgICAgICAgYmcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCA4KTtcbiAgICAgICAgYmcuc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDgpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgaWYgKGRlZi5raW5kID09PSAnY2hvaWNlJyAmJiByTm9kZS5vcHRpb25zKSB7XG4gICAgICAgIGNvbnN0IHN0cm9rZSA9IGxvY2tlZCA/IHQubG9ja2VkU3Ryb2tlIDogdC5jaG9pY2VTdHJva2U7XG4gICAgICAgIGJnLmZpbGxTdHlsZShsb2NrZWQgPyB0LmxvY2tlZEZpbGwgOiB0LmNob2ljZUZpbGwsIDAuOTQpO1xuICAgICAgICBiZy5saW5lU3R5bGUobG9ja2VkID8gMi41IDogMiwgc3Ryb2tlLCAxKTtcbiAgICAgICAgYmcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCAxMCk7XG4gICAgICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCAxMCk7XG5cbiAgICAgICAgZm9yIChjb25zdCBvcHQgb2Ygck5vZGUub3B0aW9ucykge1xuICAgICAgICAgIG9wdC5iZy5jbGVhcigpO1xuICAgICAgICAgIGNvbnN0IG9wdExvY2tlZCA9IHRoaXMuaXNDaG9pY2VPcHRpb25Mb2NrZWQoZGVmLmlkLCBvcHQuaWQpO1xuICAgICAgICAgIGNvbnN0IG9wdFNlbCA9XG4gICAgICAgICAgICB0aGlzLnNlbGVjdGVkVGVybWluYWw/Lm5vZGVJZCA9PT0gZGVmLmlkICYmXG4gICAgICAgICAgICB0aGlzLnNlbGVjdGVkVGVybWluYWw/Lm9wdGlvbklkID09PSBvcHQuaWQ7XG5cbiAgICAgICAgICBjb25zdCBmaWxsID0gb3B0TG9ja2VkXG4gICAgICAgICAgICA/IHQubG9ja2VkU3Ryb2tlXG4gICAgICAgICAgICA6IG9wdFNlbFxuICAgICAgICAgICAgICA/IHQudHJhY2VBY3RpdmVcbiAgICAgICAgICAgICAgOiB0LnRleHRQbGF0ZUZpbGw7XG4gICAgICAgICAgY29uc3QgYm9yZGVyID0gb3B0TG9ja2VkXG4gICAgICAgICAgICA/IHQubG9ja2VkU3Ryb2tlXG4gICAgICAgICAgICA6IG9wdFNlbFxuICAgICAgICAgICAgICA/IHQudHJhY2VBY3RpdmVcbiAgICAgICAgICAgICAgOiB0LmNob2ljZVN0cm9rZTtcblxuICAgICAgICAgIG9wdC5iZy5maWxsU3R5bGUoZmlsbCwgb3B0TG9ja2VkIHx8IG9wdFNlbCA/IDAuMjggOiAwLjkpO1xuICAgICAgICAgIG9wdC5iZy5saW5lU3R5bGUob3B0U2VsIHx8IG9wdExvY2tlZCA/IDIgOiAxLjUsIGJvcmRlciwgMSk7XG4gICAgICAgICAgb3B0LmJnLmZpbGxSb3VuZGVkUmVjdChvcHQueCAtIG9wdC53IC8gMiwgb3B0LnkgLSBvcHQuaCAvIDIsIG9wdC53LCBvcHQuaCwgNyk7XG4gICAgICAgICAgb3B0LmJnLnN0cm9rZVJvdW5kZWRSZWN0KG9wdC54IC0gb3B0LncgLyAyLCBvcHQueSAtIG9wdC5oIC8gMiwgb3B0LncsIG9wdC5oLCA3KTtcblxuICAgICAgICAgIC8vIERpbSBub24tc2VsZWN0ZWQgb3B0aW9uIG9uY2UgdGhlIHN3aXRjaCBpcyBsb2NrZWRcbiAgICAgICAgICBvcHQudGV4dC5zZXRBbHBoYShsb2NrZWQgJiYgIW9wdExvY2tlZCA/IDAuMzUgOiAxKTtcblxuICAgICAgICAgIC8vIERyYXcgdGVybWluYWwgcGluIHNvY2tldFxuICAgICAgICAgIGNvbnN0IGxvY2FsUGluWSA9IHJOb2RlLnBpblNpZGUgPT09ICdib3R0b20nID8gaCAvIDIgOiAtaCAvIDI7XG4gICAgICAgICAgYmcuZmlsbFN0eWxlKG9wdExvY2tlZCA/IHQubG9ja2VkU3Ryb2tlIDogb3B0U2VsID8gdC50cmFjZUFjdGl2ZSA6IHQuY2hvaWNlU3Ryb2tlLCAxKTtcbiAgICAgICAgICBiZy5maWxsQ2lyY2xlKG9wdC54LCBsb2NhbFBpblksIDQuNSk7XG4gICAgICAgIH1cbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIC8vIEFudGVjZWRlbnQsIFByb25vdW4sIG9yIFZhZ3VlIG5vZGVcbiAgICAgIGxldCBmaWxsID0gdC5hbnRlY2VkZW50RmlsbDtcbiAgICAgIGxldCBzdHJva2UgPSB0LmFudGVjZWRlbnRTdHJva2U7XG5cbiAgICAgIGlmIChsb2NrZWQpIHtcbiAgICAgICAgZmlsbCA9IHQubG9ja2VkRmlsbDtcbiAgICAgICAgc3Ryb2tlID0gdC5sb2NrZWRTdHJva2U7XG4gICAgICB9IGVsc2UgaWYgKGRlZi5raW5kID09PSAncHJvbm91bicpIHtcbiAgICAgICAgZmlsbCA9IHQucHJvbm91bkZpbGw7XG4gICAgICAgIHN0cm9rZSA9IHQucHJvbm91blN0cm9rZTtcbiAgICAgIH0gZWxzZSBpZiAoZGVmLmtpbmQgPT09ICd2YWd1ZScpIHtcbiAgICAgICAgY29uc3QgZ3JvdW5kZWQgPSB0aGlzLmdyb3VuZGVkVmFndWVOb2Rlcy5oYXMoZGVmLmlkKTtcbiAgICAgICAgZmlsbCA9IGdyb3VuZGVkID8gdC5wcm9ub3VuRmlsbCA6IHQudmFndWVGaWxsO1xuICAgICAgICBzdHJva2UgPSBncm91bmRlZCA/IHQucHJvbm91blN0cm9rZSA6IHQudmFndWVTdHJva2U7XG4gICAgICB9XG5cbiAgICAgIGlmIChpc1NlbGVjdGVkKSB7XG4gICAgICAgIHN0cm9rZSA9IHQudHJhY2VBY3RpdmU7XG4gICAgICB9XG5cbiAgICAgIC8vIE91dGVyIGdsb3cgaGFsbyBmb3Igc2VsZWN0ZWQgb3IgcmVhZHktdG8tZ3JvdW5kIHZhZ3VlIG5vZGVcbiAgICAgIGlmIChcbiAgICAgICAgaXNTZWxlY3RlZCB8fFxuICAgICAgICAodGhpcy5zZWxlY3RlZENoaXBJZCAmJiBkZWYua2luZCA9PT0gJ3ZhZ3VlJyAmJiAhdGhpcy5ncm91bmRlZFZhZ3VlTm9kZXMuaGFzKGRlZi5pZCkpXG4gICAgICApIHtcbiAgICAgICAgYmcubGluZVN0eWxlKDYsIHQudHJhY2VBY3RpdmUsIDAuMjgpO1xuICAgICAgICBiZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIgLSAyLCAtaCAvIDIgLSAyLCB3ICsgNCwgaCArIDQsIDExKTtcbiAgICAgIH1cblxuICAgICAgYmcuZmlsbFN0eWxlKGZpbGwsIDAuOTUpO1xuICAgICAgYmcubGluZVN0eWxlKGlzU2VsZWN0ZWQgfHwgbG9ja2VkID8gMi41IDogMiwgc3Ryb2tlLCAxKTtcbiAgICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTApO1xuICAgICAgYmcuc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDEwKTtcblxuICAgICAgLy8gVGVybWluYWwgcGluIHNvY2tldFxuICAgICAgY29uc3QgbG9jYWxQaW5ZID0gck5vZGUucGluU2lkZSA9PT0gJ2JvdHRvbScgPyBoIC8gMiA6IC1oIC8gMjtcbiAgICAgIGJnLmZpbGxTdHlsZShzdHJva2UsIDEpO1xuICAgICAgYmcuZmlsbENpcmNsZSgwLCBsb2NhbFBpblksIDUpO1xuICAgICAgYmcuZmlsbFN0eWxlKHQuYmdCYXNlLCAxKTtcbiAgICAgIGJnLmZpbGxDaXJjbGUoMCwgbG9jYWxQaW5ZLCAyKTtcblxuICAgICAgLy8gVXBkYXRlIGxhYmVsIHRleHQgZm9yIHZhZ3VlIG5vZGVzIGlmIGdyb3VuZGVkXG4gICAgICBpZiAock5vZGUubWFpblRleHQpIHtcbiAgICAgICAgck5vZGUubWFpblRleHQuc2V0VGV4dCh0aGlzLmdldE5vZGVEaXNwbGF5TGFiZWwoZGVmKSk7XG4gICAgICB9XG4gICAgICBpZiAock5vZGUudGFnVGV4dCAmJiBkZWYua2luZCA9PT0gJ3ZhZ3VlJykge1xuICAgICAgICByTm9kZS50YWdUZXh0LnNldFRleHQoXG4gICAgICAgICAgdGhpcy5ncm91bmRlZFZhZ3VlTm9kZXMuaGFzKGRlZi5pZCkgPyAnR1JPVU5ERUQgUkVGJyA6ICdWQUdVRSBSRUYnXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBvblRlcm1pbmFsUG9pbnRlckRvd24odGVybTogVGVybWluYWxSZWYsIHB0cjogUGhhc2VyLklucHV0LlBvaW50ZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuaXNJbnRlcmFjdGl2ZSB8fCB0aGlzLmFwcHJvdmVkKSByZXR1cm47XG4gICAgbGFiQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcblxuICAgIGNvbnN0IHJOb2RlID0gdGhpcy5yZW5kZXJlZE5vZGVzLmdldCh0ZXJtLm5vZGVJZCk7XG4gICAgaWYgKCFyTm9kZSkgcmV0dXJuO1xuXG4gICAgLy8gQ2FzZSAxOiBBIHN1bW1hcnkgbm91biBjaGlwIGlzIHNlbGVjdGVkIGFuZCBwbGF5ZXIgY2xpY2tlZCBhIHZhZ3VlIG5vZGUgLT4gZ3JvdW5kIGl0IVxuICAgIGlmIChcbiAgICAgIHRoaXMuc2VsZWN0ZWRDaGlwSWQgJiZcbiAgICAgIHJOb2RlLmRlZi5raW5kID09PSAndmFndWUnICYmXG4gICAgICAhdGhpcy5ncm91bmRlZFZhZ3VlTm9kZXMuaGFzKHJOb2RlLmRlZi5pZClcbiAgICApIHtcbiAgICAgIHRoaXMuYXR0ZW1wdEdyb3VuZFZhZ3VlTm9kZShyTm9kZS5kZWYsIHRoaXMuc2VsZWN0ZWRDaGlwSWQpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENhc2UgMjogUGxheWVyIGNsaWNrZWQgYW4gdW5ncm91bmRlZCB2YWd1ZSBub2RlIHdpdGggbm8gY2hpcCBzZWxlY3RlZCAtPiBwcm9tcHQgY2xlYXJseVxuICAgIGlmIChcbiAgICAgIHJOb2RlLmRlZi5raW5kID09PSAndmFndWUnICYmXG4gICAgICAhdGhpcy5ncm91bmRlZFZhZ3VlTm9kZXMuaGFzKHJOb2RlLmRlZi5pZClcbiAgICApIHtcbiAgICAgIGlmICh0aGlzLnNlbGVjdGVkVGVybWluYWwpIHtcbiAgICAgICAgLy8gUGxheWVyIHRyaWVkIHRvIHdpcmUgYW4gYW50ZWNlZGVudCB0byBhbiB1bmdyb3VuZGVkIHZhZ3VlIG5vZGUhXG4gICAgICAgIHRoaXMudHJpZ2dlckVycm9yKFxuICAgICAgICAgIHJOb2RlLFxuICAgICAgICAgICdVbmdyb3VuZGVkIGRlbW9uc3RyYXRpdmUhIEF0dGFjaCBhIFN1bW1hcnkgTm91biBjaGlwIGZyb20gdGhlIGJvdHRvbSB0cmF5IGZpcnN0LidcbiAgICAgICAgKTtcbiAgICAgICAgdGhpcy5zZWxlY3RlZFRlcm1pbmFsID0gbnVsbDtcbiAgICAgICAgdGhpcy5yZWRyYXdBbGxOb2RlcygpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBsYWJBdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5zZWxlY3RlZFRlcm1pbmFsID0gdGVybTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzPy5vbkZlZWRiYWNrKFxuICAgICAgICBgU2VsZWN0IGEgU3VtbWFyeSBOb3VuIGNoaXAgYmVsb3cgdG8gZ3JvdW5kIGJhcmUgXCIke3JOb2RlLmRlZi50ZXh0fVwiIGJlZm9yZSB3aXJpbmcuYCxcbiAgICAgICAgJ3dhcm4nXG4gICAgICApO1xuICAgICAgdGhpcy5yZWRyYXdBbGxOb2RlcygpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENhc2UgMzogQ2xpY2stdG8td2lyZSB3aGVuIGEgZGlmZmVyZW50IHRlcm1pbmFsIGlzIGFscmVhZHkgc2VsZWN0ZWRcbiAgICBpZiAoXG4gICAgICB0aGlzLnNlbGVjdGVkVGVybWluYWwgJiZcbiAgICAgICh0aGlzLnNlbGVjdGVkVGVybWluYWwubm9kZUlkICE9PSB0ZXJtLm5vZGVJZCB8fFxuICAgICAgICB0aGlzLnNlbGVjdGVkVGVybWluYWwub3B0aW9uSWQgIT09IHRlcm0ub3B0aW9uSWQpXG4gICAgKSB7XG4gICAgICBjb25zdCBmaXJzdCA9IHRoaXMuc2VsZWN0ZWRUZXJtaW5hbDtcbiAgICAgIHRoaXMuc2VsZWN0ZWRUZXJtaW5hbCA9IG51bGw7XG4gICAgICB0aGlzLmlzRHJhZ2dpbmdXaXJlID0gZmFsc2U7XG4gICAgICB0aGlzLmF0dGVtcHRXaXJlKGZpcnN0LCB0ZXJtKTtcbiAgICAgIHRoaXMucmVkcmF3QWxsTm9kZXMoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDYXNlIDQ6IFNlbGVjdCB0aGlzIHRlcm1pbmFsIGFuZCBiZWdpbiBkcmFnIHByZXZpZXdcbiAgICBsYWJBdWRpby5wbGF5U2Z4KCd3aXJlX3N0YXJ0JywgeyByYXRlOiAxLjAsIGppdHRlcjogMC4wNCB9KTtcbiAgICB0aGlzLnNlbGVjdGVkVGVybWluYWwgPSB0ZXJtO1xuICAgIHRoaXMuaXNEcmFnZ2luZ1dpcmUgPSB0cnVlO1xuICAgIHRoaXMuZHJhZ1N0YXJ0UG9zID0geyB4OiBwdHIueCwgeTogcHRyLnkgfTtcbiAgICB0aGlzLnBvaW50ZXJXb3JsZCA9IHsgeDogcHRyLngsIHk6IHB0ci55IH07XG4gICAgdGhpcy5yZWRyYXdBbGxOb2RlcygpO1xuICB9XG5cbiAgcHJpdmF0ZSBhdHRlbXB0R3JvdW5kVmFndWVOb2RlKGRlZjogQ2xhdXNlTm9kZURlZiwgY2hpcElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCByTm9kZSA9IHRoaXMucmVuZGVyZWROb2Rlcy5nZXQoZGVmLmlkKTtcbiAgICBjb25zdCBjaGlwID0gdGhpcy5jb250cmFjdC5jaGlwcy5maW5kKChjKSA9PiBjLmlkID09PSBjaGlwSWQpO1xuICAgIGlmICghck5vZGUgfHwgIWNoaXApIHJldHVybjtcblxuICAgIGlmIChkZWYucmVxdWlyZWRDaGlwSWQgPT09IGNoaXBJZCkge1xuICAgICAgdGhpcy5ncm91bmRlZFZhZ3VlTm9kZXMuc2V0KGRlZi5pZCwgY2hpcC5sYWJlbCk7XG4gICAgICB0aGlzLnNlbGVjdGVkQ2hpcElkID0gbnVsbDtcbiAgICAgIHRoaXMuY2FsbGJhY2tzPy5vbkNoaXBDb25zdW1lZChjaGlwSWQpO1xuICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uU2NvcmVEZWx0YSg3NSk7XG4gICAgICBsYWJBdWRpby5wbGF5U2Z4KCdjaGlwX3NuYXAnKTtcbiAgICAgIHRoaXMuc3Bhd25TcGFya3Mock5vZGUueCwgck5vZGUueSwgdGhpcy50aGVtZS50cmFjZUFjdGl2ZSwgMTQpO1xuICAgICAgdGhpcy5yZWJ1aWxkQm9hcmQoKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzPy5vbkZlZWRiYWNrKFxuICAgICAgICBgR3JvdW5kZWQgYXMgXCIke2RlZi5iYXNlRGVtb25zdHJhdGl2ZSA/PyBkZWYudGV4dH0gJHtjaGlwLmxhYmVsfVwiISBOb3cgd2lyZSBpdCBiYWNrIHRvIGl0cyBjb25jcmV0ZSBhbnRlY2VkZW50LmAsXG4gICAgICAgICdzdWNjZXNzJ1xuICAgICAgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uQ2xlYXJDaGlwU2VsZWN0aW9uKCk7XG4gICAgICB0aGlzLnNlbGVjdGVkQ2hpcElkID0gbnVsbDtcbiAgICAgIHRoaXMudHJpZ2dlckVycm9yKFxuICAgICAgICByTm9kZSxcbiAgICAgICAgYFwiJHtkZWYuYmFzZURlbW9uc3RyYXRpdmUgPz8gZGVmLnRleHR9ICR7Y2hpcC5sYWJlbH1cIiBkb2Vzbid0IGFjY3VyYXRlbHkgc3VtbWFyaXplIHRoZSBjbGF1c2UuIFBpY2sgdGhlIHByZWNpc2Ugc3VtbWFyeSBub3VuLmBcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5kVGVybWluYWxBdCh3eDogbnVtYmVyLCB3eTogbnVtYmVyKTogVGVybWluYWxSZWYgfCBudWxsIHtcbiAgICBmb3IgKGNvbnN0IHJOb2RlIG9mIHRoaXMucmVuZGVyZWROb2Rlcy52YWx1ZXMoKSkge1xuICAgICAgaWYgKHJOb2RlLmRlZi5raW5kID09PSAndGV4dCcpIGNvbnRpbnVlO1xuICAgICAgaWYgKHJOb2RlLmRlZi5raW5kID09PSAnY2hvaWNlJyAmJiByTm9kZS5vcHRpb25zKSB7XG4gICAgICAgIGZvciAoY29uc3Qgb3B0IG9mIHJOb2RlLm9wdGlvbnMpIHtcbiAgICAgICAgICBjb25zdCBveCA9IHJOb2RlLnggKyBvcHQueDtcbiAgICAgICAgICBjb25zdCBveSA9IHJOb2RlLnkgKyBvcHQueTtcbiAgICAgICAgICBpZiAoXG4gICAgICAgICAgICBNYXRoLmFicyh3eCAtIG94KSA8PSBvcHQudyAvIDIgKyA4ICYmXG4gICAgICAgICAgICBNYXRoLmFicyh3eSAtIG95KSA8PSBvcHQuaCAvIDIgKyAxMFxuICAgICAgICAgICkge1xuICAgICAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICAgICAgbm9kZUlkOiByTm9kZS5kZWYuaWQsXG4gICAgICAgICAgICAgIG9wdGlvbklkOiBvcHQuaWQsXG4gICAgICAgICAgICAgIHg6IG94LFxuICAgICAgICAgICAgICB5OiBveSxcbiAgICAgICAgICAgICAgcGluWDogb3B0LnBpblgsXG4gICAgICAgICAgICAgIHBpblk6IG9wdC5waW5ZLFxuICAgICAgICAgICAgICBwaW5TaWRlOiByTm9kZS5waW5TaWRlLFxuICAgICAgICAgICAgfTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGlmIChcbiAgICAgICAgICBNYXRoLmFicyh3eCAtIHJOb2RlLngpIDw9IHJOb2RlLncgLyAyICsgOCAmJlxuICAgICAgICAgIE1hdGguYWJzKHd5IC0gck5vZGUueSkgPD0gck5vZGUuaCAvIDIgKyAxMFxuICAgICAgICApIHtcbiAgICAgICAgICByZXR1cm4ge1xuICAgICAgICAgICAgbm9kZUlkOiByTm9kZS5kZWYuaWQsXG4gICAgICAgICAgICB4OiByTm9kZS54LFxuICAgICAgICAgICAgeTogck5vZGUueSxcbiAgICAgICAgICAgIHBpblg6IHJOb2RlLnBpblgsXG4gICAgICAgICAgICBwaW5ZOiByTm9kZS5waW5ZLFxuICAgICAgICAgICAgcGluU2lkZTogck5vZGUucGluU2lkZSxcbiAgICAgICAgICB9O1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBudWxsO1xuICB9XG5cbiAgcHJpdmF0ZSBhdHRlbXB0V2lyZShhOiBUZXJtaW5hbFJlZiwgYjogVGVybWluYWxSZWYpOiB2b2lkIHtcbiAgICBjb25zdCBub2RlQSA9IHRoaXMucmVuZGVyZWROb2Rlcy5nZXQoYS5ub2RlSWQpO1xuICAgIGNvbnN0IG5vZGVCID0gdGhpcy5yZW5kZXJlZE5vZGVzLmdldChiLm5vZGVJZCk7XG4gICAgaWYgKCFub2RlQSB8fCAhbm9kZUIpIHJldHVybjtcblxuICAgIC8vIENoZWNrIGlmIGVpdGhlciBlbmRwb2ludCBpcyBhbiB1bmdyb3VuZGVkIHZhZ3VlIG5vZGVcbiAgICBmb3IgKGNvbnN0IHJuIG9mIFtub2RlQSwgbm9kZUJdKSB7XG4gICAgICBpZiAocm4uZGVmLmtpbmQgPT09ICd2YWd1ZScgJiYgIXRoaXMuZ3JvdW5kZWRWYWd1ZU5vZGVzLmhhcyhybi5kZWYuaWQpKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckVycm9yKFxuICAgICAgICAgIHJuLFxuICAgICAgICAgICdVbmdyb3VuZGVkIGRlbW9uc3RyYXRpdmUhIEF0dGFjaCBhIFN1bW1hcnkgTm91biBjaGlwIGZyb20gdGhlIHRyYXkgYmVmb3JlIHdpcmluZy4nXG4gICAgICAgICk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBNYXRjaCBhZ2FpbnN0IGNvbnRyYWN0IGNvbm5lY3Rpb25zIChiaWRpcmVjdGlvbmFsISlcbiAgICBjb25zdCBtYXRjaGluZ0Nvbm4gPSB0aGlzLmNvbnRyYWN0LmNvbm5lY3Rpb25zLmZpbmQoXG4gICAgICAoYykgPT5cbiAgICAgICAgKGMuZnJvbU5vZGVJZCA9PT0gYS5ub2RlSWQgJiYgYy50b05vZGVJZCA9PT0gYi5ub2RlSWQpIHx8XG4gICAgICAgIChjLmZyb21Ob2RlSWQgPT09IGIubm9kZUlkICYmIGMudG9Ob2RlSWQgPT09IGEubm9kZUlkKVxuICAgICk7XG5cbiAgICBpZiAoIW1hdGNoaW5nQ29ubikge1xuICAgICAgLy8gQ2hlY2sgaWYgb25lIHNpZGUgaGFzIGEgaGVscGZ1bCBoaW50XG4gICAgICBjb25zdCByZWxhdGVkID0gdGhpcy5jb250cmFjdC5jb25uZWN0aW9ucy5maW5kKFxuICAgICAgICAoYykgPT5cbiAgICAgICAgICAhdGhpcy5sb2NrZWRDb25uZWN0aW9ucy5oYXMoYy5pZCkgJiZcbiAgICAgICAgICAoYy50b05vZGVJZCA9PT0gYS5ub2RlSWQgfHwgYy50b05vZGVJZCA9PT0gYi5ub2RlSWQpXG4gICAgICApO1xuICAgICAgdGhpcy50cmlnZ2VyRXJyb3IoXG4gICAgICAgIG5vZGVCLFxuICAgICAgICByZWxhdGVkXG4gICAgICAgICAgPyByZWxhdGVkLnJ1bGVIaW50XG4gICAgICAgICAgOiAnTWlzbWF0Y2hlZCBjaXJjdWl0ISBXaXJlIGVhY2ggcHJvbm91biBvciBhZ3JlZW1lbnQgc3dpdGNoIHRvIGl0cyBleGFjdCBzdWJqZWN0L2FudGVjZWRlbnQuJ1xuICAgICAgKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5sb2NrZWRDb25uZWN0aW9ucy5oYXMobWF0Y2hpbmdDb25uLmlkKSkge1xuICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uRmVlZGJhY2soJ1RoYXQgY2lyY3VpdCB0cmFjZSBpcyBhbHJlYWR5IGxvY2tlZCEnLCAnaW5mbycpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENoZWNrIHJlcXVpcmVkIG9wdGlvbiBpZiBjb25uZWN0aW5nIHRvIGEgY2hvaWNlIG5vZGVcbiAgICBpZiAobWF0Y2hpbmdDb25uLnJlcXVpcmVkT3B0aW9uSWQpIHtcbiAgICAgIGNvbnN0IGNob3Nlbk9wdGlvbklkID1cbiAgICAgICAgYS5ub2RlSWQgPT09IG1hdGNoaW5nQ29ubi50b05vZGVJZCA/IGEub3B0aW9uSWQgOiBiLm9wdGlvbklkO1xuICAgICAgaWYgKGNob3Nlbk9wdGlvbklkICE9PSBtYXRjaGluZ0Nvbm4ucmVxdWlyZWRPcHRpb25JZCkge1xuICAgICAgICB0aGlzLnRyaWdnZXJFcnJvcihub2RlQiwgbWF0Y2hpbmdDb25uLnJ1bGVIaW50KTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFNVQ0NFU1MgXHUyMDE0IExvY2sgdGhlIGNpcmN1aXQgdHJhY2UhXG4gICAgdGhpcy5sb2NrZWRDb25uZWN0aW9ucy5hZGQobWF0Y2hpbmdDb25uLmlkKTtcbiAgICBsYWJBdWRpby5wbGF5U2Z4KCdsb2NrJywgeyByYXRlOiAwLjk4ICsgdGhpcy5sb2NrZWRDb25uZWN0aW9ucy5zaXplICogMC4wNCB9KTtcblxuICAgIC8vIFN1YnRsZSBjcmlzcCBzY3JlZW4gZmxhc2hcbiAgICBjb25zdCBmbGFzaFJnYiA9IFBoYXNlci5EaXNwbGF5LkNvbG9yLkludGVnZXJUb1JHQih0aGlzLnRoZW1lLnRyYWNlTG9ja2VkKTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5mbGFzaCgxNjAsIGZsYXNoUmdiLnIsIGZsYXNoUmdiLmcsIGZsYXNoUmdiLmIsIGZhbHNlLCB1bmRlZmluZWQsIHVuZGVmaW5lZCk7XG5cbiAgICAvLyBQYXJ0aWNsZSBidXJzdCBhdCBib3RoIHRlcm1pbmFsc1xuICAgIHRoaXMuc3Bhd25TcGFya3MoYS5waW5YLCBhLnBpblksIHRoaXMudGhlbWUudHJhY2VMb2NrZWQsIDEyKTtcbiAgICB0aGlzLnNwYXduU3BhcmtzKGIucGluWCwgYi5waW5ZLCB0aGlzLnRoZW1lLnRyYWNlTG9ja2VkLCAxMik7XG5cbiAgICAvLyBQb3AgYW5pbWF0aW9uIG9uIGxvY2tlZCB0YXJnZXQgbm9kZVxuICAgIGNvbnN0IHRhcmdldE5vZGUgPSB0aGlzLnJlbmRlcmVkTm9kZXMuZ2V0KG1hdGNoaW5nQ29ubi50b05vZGVJZCk7XG4gICAgaWYgKHRhcmdldE5vZGUpIHtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHRhcmdldE5vZGUuY29udGFpbmVyLFxuICAgICAgICBzY2FsZVg6IDEuMDcsXG4gICAgICAgIHNjYWxlWTogMS4wNyxcbiAgICAgICAgZHVyYXRpb246IDk1LFxuICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuY2FsbGJhY2tzPy5vblNjb3JlRGVsdGEoMTUwKTtcbiAgICB0aGlzLmNhbGxiYWNrcz8ub25GZWVkYmFjayhtYXRjaGluZ0Nvbm4ubG9ja05vdGUsICdzdWNjZXNzJyk7XG4gICAgdGhpcy5yZWRyYXdBbGxOb2RlcygpO1xuICAgIHRoaXMuZW1pdENsYXJpdHkoKTtcbiAgICB0aGlzLmNoZWNrQXBwcm92YWwoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckVycm9yKHJOb2RlOiBSZW5kZXJlZE5vZGUsIG1lc3NhZ2U6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMubWlzdGFrZXNJbkNvbnRyYWN0ICs9IDE7XG4gICAgbGFiQXVkaW8ucGxheVNmeCgnZXJyb3InKTtcbiAgICB0aGlzLmNhbGxiYWNrcz8ub25NaXN0YWtlKCk7XG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uRmVlZGJhY2sobWVzc2FnZSwgJ2Vycm9yJyk7XG4gICAgdGhpcy5zcGF3blNwYXJrcyhyTm9kZS54LCByTm9kZS55LCB0aGlzLnRoZW1lLnRyYWNlRXJyb3IsIDEwKTtcblxuICAgIC8vIFF1aWNrIGhvcml6b250YWwgc2hha2Ugb24gbm9kZVxuICAgIGNvbnN0IG9yaWdYID0gck5vZGUueDtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogck5vZGUuY29udGFpbmVyLFxuICAgICAgeDogb3JpZ1ggLSA3LFxuICAgICAgZHVyYXRpb246IDQ1LFxuICAgICAgeW95bzogdHJ1ZSxcbiAgICAgIHJlcGVhdDogMyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgck5vZGUuY29udGFpbmVyLnggPSBvcmlnWDtcbiAgICAgIH0sXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGVtaXRDbGFyaXR5KCk6IHZvaWQge1xuICAgIGNvbnN0IHRvdGFsID0gdGhpcy5jb250cmFjdC5jb25uZWN0aW9ucy5sZW5ndGg7XG4gICAgY29uc3QgbG9ja2VkID0gdGhpcy5sb2NrZWRDb25uZWN0aW9ucy5zaXplO1xuICAgIGNvbnN0IHBjdCA9IHRvdGFsID4gMCA/IE1hdGgucm91bmQoKGxvY2tlZCAvIHRvdGFsKSAqIDEwMCkgOiAxMDA7XG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uQ2xhcml0eUNoYW5nZShwY3QsIGxvY2tlZCwgdG90YWwpO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja0FwcHJvdmFsKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmFwcHJvdmVkKSByZXR1cm47XG4gICAgaWYgKHRoaXMubG9ja2VkQ29ubmVjdGlvbnMuc2l6ZSA+PSB0aGlzLmNvbnRyYWN0LmNvbm5lY3Rpb25zLmxlbmd0aCkge1xuICAgICAgdGhpcy5hcHByb3ZlZCA9IHRydWU7XG4gICAgICBsYWJBdWRpby5wbGF5U2Z4KCdzdGFtcCcpO1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTUwLCAwLjAwNCk7XG4gICAgICB0aGlzLnBsYWNlU2VhbFNwcml0ZSh0cnVlKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzPy5vbkNvbnRyYWN0QXBwcm92ZWQodGhpcy5jb250cmFjdCwgdGhpcy5taXN0YWtlc0luQ29udHJhY3QpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGxhY2VTZWFsU3ByaXRlKGFuaW1hdGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zZWFsU3ByaXRlKSB7XG4gICAgICB0aGlzLnNlYWxTcHJpdGUuZGVzdHJveSgpO1xuICAgIH1cbiAgICBjb25zdCB2dyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgdmggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBpc0NvbXBhY3QgPSB2dyA8IDg2MCB8fCB2aCA8IDQ4MDtcbiAgICBjb25zdCB0YXJnZXRTY2FsZSA9IGlzQ29tcGFjdCA/IDAuMTggOiAwLjI1O1xuICAgIGNvbnN0IHN4ID0gdncgLSAoaXNDb21wYWN0ID8gNjggOiAxMTApO1xuICAgIGNvbnN0IHN5ID0gaXNDb21wYWN0ID8gdmggKiAwLjQyIDogdmggKiAwLjMyO1xuXG4gICAgdGhpcy5zZWFsU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShzeCwgc3ksICdzZWFsX2FwcHJvdmVkJylcbiAgICAgIC5zZXREZXB0aCgxNClcbiAgICAgIC5zZXRBbmdsZSgtMTIpO1xuXG4gICAgaWYgKGFuaW1hdGUpIHtcbiAgICAgIHRoaXMuc2VhbFNwcml0ZS5zZXRTY2FsZSh0YXJnZXRTY2FsZSAqIDIuMSkuc2V0QWxwaGEoMCk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiB0aGlzLnNlYWxTcHJpdGUsXG4gICAgICAgIHNjYWxlOiB0YXJnZXRTY2FsZSxcbiAgICAgICAgYWxwaGE6IDAuOTYsXG4gICAgICAgIGR1cmF0aW9uOiAyNDAsXG4gICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgfSk7XG4gICAgICB0aGlzLnNwYXduU3BhcmtzKHN4LCBzeSwgdGhpcy50aGVtZS50cmFjZUxvY2tlZCwgMjQpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNlYWxTcHJpdGUuc2V0U2NhbGUodGFyZ2V0U2NhbGUpLnNldEFscGhhKDAuOTYpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TcGFya3MoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBudW1iZXIsIGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMC4yLCAwLjIpO1xuICAgICAgY29uc3Qgc3BlZWQgPSBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMzYsIDExNSk7XG4gICAgICBjb25zdCBkb3QgPSB0aGlzLmFkZC5jaXJjbGUoeCwgeSwgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDIsIDQpLCBjb2xvciwgMSkuc2V0RGVwdGgoMTUpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogZG90LFxuICAgICAgICB4OiB4ICsgTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHk6IHkgKyBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIHNjYWxlOiAwLjIsXG4gICAgICAgIGR1cmF0aW9uOiBQaGFzZXIuTWF0aC5CZXR3ZWVuKDI0MCwgNDIwKSxcbiAgICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBkb3QuZGVzdHJveSgpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRDb25uZWN0aW9uRW5kcG9pbnRzKGNvbm46IENvbnRyYWN0Q29ubmVjdGlvbkRlZik6IHtcbiAgICB4MDogbnVtYmVyO1xuICAgIHkwOiBudW1iZXI7XG4gICAgeDE6IG51bWJlcjtcbiAgICB5MTogbnVtYmVyO1xuICB9IHwgbnVsbCB7XG4gICAgY29uc3QgZnJvbU5vZGUgPSB0aGlzLnJlbmRlcmVkTm9kZXMuZ2V0KGNvbm4uZnJvbU5vZGVJZCk7XG4gICAgY29uc3QgdG9Ob2RlID0gdGhpcy5yZW5kZXJlZE5vZGVzLmdldChjb25uLnRvTm9kZUlkKTtcbiAgICBpZiAoIWZyb21Ob2RlIHx8ICF0b05vZGUpIHJldHVybiBudWxsO1xuXG4gICAgbGV0IHgxID0gdG9Ob2RlLnBpblg7XG4gICAgbGV0IHkxID0gdG9Ob2RlLnBpblk7XG4gICAgaWYgKHRvTm9kZS5kZWYua2luZCA9PT0gJ2Nob2ljZScgJiYgdG9Ob2RlLm9wdGlvbnMgJiYgY29ubi5yZXF1aXJlZE9wdGlvbklkKSB7XG4gICAgICBjb25zdCBvcHQgPSB0b05vZGUub3B0aW9ucy5maW5kKChvKSA9PiBvLmlkID09PSBjb25uLnJlcXVpcmVkT3B0aW9uSWQpO1xuICAgICAgaWYgKG9wdCkge1xuICAgICAgICB4MSA9IG9wdC5waW5YO1xuICAgICAgICB5MSA9IG9wdC5waW5ZO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4ge1xuICAgICAgeDA6IGZyb21Ob2RlLnBpblgsXG4gICAgICB5MDogZnJvbU5vZGUucGluWSxcbiAgICAgIHgxLFxuICAgICAgeTEsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRPcnRob2dvbmFsUGF0aChcbiAgICB4MDogbnVtYmVyLFxuICAgIHkwOiBudW1iZXIsXG4gICAgeDE6IG51bWJlcixcbiAgICB5MTogbnVtYmVyLFxuICAgIGxhbmVPZmZzZXQ6IG51bWJlclxuICApOiBQaGFzZXIuTWF0aC5WZWN0b3IyW10ge1xuICAgIGNvbnN0IG1pZFkgPVxuICAgICAgTWF0aC5hYnMoeTEgLSB5MCkgPCAyNFxuICAgICAgICA/IHkwICsgKHkwIDwgdGhpcy5zY2FsZS5oZWlnaHQgKiAwLjUgPyAyNiArIGxhbmVPZmZzZXQgOiAtMjYgLSBsYW5lT2Zmc2V0KVxuICAgICAgICA6ICh5MCArIHkxKSAvIDIgKyBsYW5lT2Zmc2V0O1xuXG4gICAgcmV0dXJuIFtcbiAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKHgwLCB5MCksXG4gICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMih4MCwgbWlkWSksXG4gICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMih4MSwgbWlkWSksXG4gICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMih4MSwgeTEpLFxuICAgIF07XG4gIH1cblxuICBwcml2YXRlIGRyYXdMb2NrZWRUcmFjZXMoKTogdm9pZCB7XG4gICAgdGhpcy5sb2NrZWRUcmFjZUdmeC5jbGVhcigpO1xuICAgIHRoaXMucGFja2V0R2Z4LmNsZWFyKCk7XG5cbiAgICBsZXQgbGFuZUlkeCA9IDA7XG4gICAgZm9yIChjb25zdCBjb25uIG9mIHRoaXMuY29udHJhY3QuY29ubmVjdGlvbnMpIHtcbiAgICAgIGlmICghdGhpcy5sb2NrZWRDb25uZWN0aW9ucy5oYXMoY29ubi5pZCkpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgcHRzID0gdGhpcy5nZXRDb25uZWN0aW9uRW5kcG9pbnRzKGNvbm4pO1xuICAgICAgaWYgKCFwdHMpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBvZmZzZXQgPSAoKGxhbmVJZHggJSAzKSAtIDEpICogOTtcbiAgICAgIGxhbmVJZHgrKztcbiAgICAgIGNvbnN0IHBhdGggPSB0aGlzLmJ1aWxkT3J0aG9nb25hbFBhdGgocHRzLngwLCBwdHMueTAsIHB0cy54MSwgcHRzLnkxLCBvZmZzZXQpO1xuXG4gICAgICAvLyBPdXRlciBnbG93IHBhc3NcbiAgICAgIHRoaXMubG9ja2VkVHJhY2VHZngubGluZVN0eWxlKDgsIHRoaXMudGhlbWUudHJhY2VMb2NrZWQsIDAuMjIpO1xuICAgICAgdGhpcy5zdHJva2VQb2x5bGluZSh0aGlzLmxvY2tlZFRyYWNlR2Z4LCBwYXRoKTtcblxuICAgICAgLy8gSW5uZXIgYnJpZ2h0IGNvcmVcbiAgICAgIHRoaXMubG9ja2VkVHJhY2VHZngubGluZVN0eWxlKDMsIHRoaXMudGhlbWUudHJhY2VMb2NrZWQsIDAuOTYpO1xuICAgICAgdGhpcy5zdHJva2VQb2x5bGluZSh0aGlzLmxvY2tlZFRyYWNlR2Z4LCBwYXRoKTtcblxuICAgICAgLy8gU29sZGVyIHZpYXMgYXQgZWxib3dzXG4gICAgICB0aGlzLmxvY2tlZFRyYWNlR2Z4LmZpbGxTdHlsZSh0aGlzLnRoZW1lLnRyYWNlTG9ja2VkLCAxKTtcbiAgICAgIGZvciAoY29uc3QgcCBvZiBwYXRoKSB7XG4gICAgICAgIHRoaXMubG9ja2VkVHJhY2VHZnguZmlsbENpcmNsZShwLngsIHAueSwgMy41KTtcbiAgICAgIH1cblxuICAgICAgLy8gQW5pbWF0ZWQgZW5lcmd5IHBhY2tldCBmbG93aW5nIGFsb25nIHRoZSBjaXJjdWl0IHRyYWNlXG4gICAgICBjb25zdCB0ID0gKHRoaXMuc2ltVGltZSAqIDAuNjUgKyBsYW5lSWR4ICogMC4yNykgJSAxO1xuICAgICAgY29uc3QgcG9zID0gdGhpcy5zYW1wbGVQb2x5bGluZShwYXRoLCB0KTtcbiAgICAgIHRoaXMucGFja2V0R2Z4LmZpbGxTdHlsZSgweGZmZmZmZiwgMC45NSk7XG4gICAgICB0aGlzLnBhY2tldEdmeC5maWxsQ2lyY2xlKHBvcy54LCBwb3MueSwgNCk7XG4gICAgICB0aGlzLnBhY2tldEdmeC5maWxsU3R5bGUodGhpcy50aGVtZS50cmFjZUxvY2tlZCwgMC40NSk7XG4gICAgICB0aGlzLnBhY2tldEdmeC5maWxsQ2lyY2xlKHBvcy54LCBwb3MueSwgOCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QWN0aXZlV2lyZSgpOiB2b2lkIHtcbiAgICB0aGlzLmRyYWdXaXJlR2Z4LmNsZWFyKCk7XG4gICAgaWYgKCF0aGlzLnNlbGVjdGVkVGVybWluYWwpIHJldHVybjtcblxuICAgIGNvbnN0IHN4ID0gdGhpcy5zZWxlY3RlZFRlcm1pbmFsLnBpblg7XG4gICAgY29uc3Qgc3kgPSB0aGlzLnNlbGVjdGVkVGVybWluYWwucGluWTtcbiAgICBjb25zdCB0eCA9IHRoaXMucG9pbnRlcldvcmxkLnggfHwgc3g7XG4gICAgY29uc3QgdHkgPSB0aGlzLnBvaW50ZXJXb3JsZC55IHx8IHN5O1xuXG4gICAgY29uc3QgcGF0aCA9IHRoaXMuYnVpbGRPcnRob2dvbmFsUGF0aChzeCwgc3ksIHR4LCB0eSwgMCk7XG5cbiAgICAvLyBPdXRlciBnbG93XG4gICAgdGhpcy5kcmFnV2lyZUdmeC5saW5lU3R5bGUoNywgdGhpcy50aGVtZS50cmFjZUFjdGl2ZSwgMC4yNCk7XG4gICAgdGhpcy5zdHJva2VQb2x5bGluZSh0aGlzLmRyYWdXaXJlR2Z4LCBwYXRoKTtcblxuICAgIC8vIENvcmUgbGluZVxuICAgIHRoaXMuZHJhZ1dpcmVHZngubGluZVN0eWxlKDIuNSwgdGhpcy50aGVtZS50cmFjZUFjdGl2ZSwgMC45NSk7XG4gICAgdGhpcy5zdHJva2VQb2x5bGluZSh0aGlzLmRyYWdXaXJlR2Z4LCBwYXRoKTtcblxuICAgIC8vIFB1bHNpbmcgY3Vyc29yIHRlcm1pbmFsXG4gICAgY29uc3QgcHVsc2UgPSA1ICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMTApICogMS41O1xuICAgIHRoaXMuZHJhZ1dpcmVHZnguZmlsbFN0eWxlKHRoaXMudGhlbWUudHJhY2VBY3RpdmUsIDAuOTUpO1xuICAgIHRoaXMuZHJhZ1dpcmVHZnguZmlsbENpcmNsZSh0eCwgdHksIHB1bHNlKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Ryb2tlUG9seWxpbmUoZ2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsIHB0czogUGhhc2VyLk1hdGguVmVjdG9yMltdKTogdm9pZCB7XG4gICAgaWYgKHB0cy5sZW5ndGggPCAyKSByZXR1cm47XG4gICAgZ2Z4LmJlZ2luUGF0aCgpO1xuICAgIGdmeC5tb3ZlVG8ocHRzWzBdLngsIHB0c1swXS55KTtcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8IHB0cy5sZW5ndGg7IGkrKykge1xuICAgICAgZ2Z4LmxpbmVUbyhwdHNbaV0ueCwgcHRzW2ldLnkpO1xuICAgIH1cbiAgICBnZnguc3Ryb2tlUGF0aCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzYW1wbGVQb2x5bGluZShwdHM6IFBoYXNlci5NYXRoLlZlY3RvcjJbXSwgdDogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBjb25zdCBzZWdMZW5zOiBudW1iZXJbXSA9IFtdO1xuICAgIGxldCB0b3RhbCA9IDA7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwdHMubGVuZ3RoIC0gMTsgaSsrKSB7XG4gICAgICBjb25zdCBkID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihwdHNbaV0ueCwgcHRzW2ldLnksIHB0c1tpICsgMV0ueCwgcHRzW2kgKyAxXS55KTtcbiAgICAgIHNlZ0xlbnMucHVzaChkKTtcbiAgICAgIHRvdGFsICs9IGQ7XG4gICAgfVxuICAgIGlmICh0b3RhbCA8PSAwLjAwMSkgcmV0dXJuIHsgeDogcHRzWzBdLngsIHk6IHB0c1swXS55IH07XG5cbiAgICBsZXQgdGFyZ2V0ID0gdCAqIHRvdGFsO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc2VnTGVucy5sZW5ndGg7IGkrKykge1xuICAgICAgaWYgKHRhcmdldCA8PSBzZWdMZW5zW2ldIHx8IGkgPT09IHNlZ0xlbnMubGVuZ3RoIC0gMSkge1xuICAgICAgICBjb25zdCBsb2NhbFQgPSBzZWdMZW5zW2ldID4gMCA/IHRhcmdldCAvIHNlZ0xlbnNbaV0gOiAwO1xuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIHg6IFBoYXNlci5NYXRoLkxpbmVhcihwdHNbaV0ueCwgcHRzW2kgKyAxXS54LCBsb2NhbFQpLFxuICAgICAgICAgIHk6IFBoYXNlci5NYXRoLkxpbmVhcihwdHNbaV0ueSwgcHRzW2kgKyAxXS55LCBsb2NhbFQpLFxuICAgICAgICB9O1xuICAgICAgfVxuICAgICAgdGFyZ2V0IC09IHNlZ0xlbnNbaV07XG4gICAgfVxuICAgIHJldHVybiB7IHg6IHB0c1twdHMubGVuZ3RoIC0gMV0ueCwgeTogcHRzW3B0cy5sZW5ndGggLSAxXS55IH07XG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ2NsaWNrJ1xuICB8ICd3aXJlX3N0YXJ0J1xuICB8ICdsb2NrJ1xuICB8ICdjaGlwX3NuYXAnXG4gIHwgJ2Vycm9yJ1xuICB8ICdzdGFtcCdcbiAgfCAndGhlbWVfc3dpdGNoJztcblxuY2xhc3MgTGFiQXVkaW8ge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zMixcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnY2xhdXNlX2FuZF9lZmZlY3RfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiAzNSxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMubWdyLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9sZWdhbF9sYWIubXAzJyxcbiAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL2NsaWNrLndhdicsXG4gICAgICB3aXJlX3N0YXJ0OiAnYXNzZXRzL2F1ZGlvL3dpcmVfc3RhcnQud2F2JyxcbiAgICAgIGxvY2s6ICdhc3NldHMvYXVkaW8vbG9jay53YXYnLFxuICAgICAgY2hpcF9zbmFwOiAnYXNzZXRzL2F1ZGlvL2NoaXBfc25hcC53YXYnLFxuICAgICAgZXJyb3I6ICdhc3NldHMvYXVkaW8vZXJyb3Iud2F2JyxcbiAgICAgIHN0YW1wOiAnYXNzZXRzL2F1ZGlvL3N0YW1wLndhdicsXG4gICAgICB0aGVtZV9zd2l0Y2g6ICdhc3NldHMvYXVkaW8vdGhlbWVfc3dpdGNoLndhdicsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjMyLCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5U2Z4KGtleTogU2Z4S2V5LCBvcHRzPzogeyByYXRlPzogbnVtYmVyOyBqaXR0ZXI/OiBudW1iZXI7IHZvbHVtZT86IG51bWJlciB9KTogdm9pZCB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgdGhpcy5tZ3IucGxheVNmeChrZXksIG9wdHMpO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBuZXh0ID0gIXRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgICB0aGlzLm1nci5zZXRNdXRlZChuZXh0KTtcbiAgICByZXR1cm4gbmV4dDtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxufVxuXG5leHBvcnQgY29uc3QgbGFiQXVkaW8gPSBuZXcgTGFiQXVkaW8oKTtcbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgVEhFTUVfT1JERVIsIFRIRU1FUyB9IGZyb20gJy4uL2RhdGEvdGhlbWVzJztcbmltcG9ydCB0eXBlIHsgU2F2ZURhdGEsIFRoZW1lSWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ2NsYXVzZV9lZmZlY3RfcHJvZ3Jlc3NfdjEnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBoaWdoU2NvcmU6IDAsXG4gIGNsZWFyZWRJZHM6IFtdLFxuICBzZWxlY3RlZFRoZW1lOiAnbWlkbmlnaHQnLFxuICB1bmxvY2tlZFRoZW1lczogWydtaWRuaWdodCddLFxufTtcblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRQcm9ncmVzcygpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPiB8IG51bGw+KFNBVkVfS0VZLCBudWxsKTtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICByZXR1cm4ge1xuICAgICAgLi4uREVGQVVMVF9TQVZFLFxuICAgICAgY2xlYXJlZElkczogW10sXG4gICAgICB1bmxvY2tlZFRoZW1lczogWydtaWRuaWdodCddLFxuICAgIH07XG4gIH1cbiAgY29uc3QgY2xlYXJlZElkcyA9IEFycmF5LmlzQXJyYXkocmF3LmNsZWFyZWRJZHMpXG4gICAgPyByYXcuY2xlYXJlZElkcy5maWx0ZXIoKHgpOiB4IGlzIHN0cmluZyA9PiB0eXBlb2YgeCA9PT0gJ3N0cmluZycpXG4gICAgOiBbXTtcbiAgY29uc3QgdW5sb2NrZWRUaGVtZXMgPSBjb21wdXRlVW5sb2NrZWRUaGVtZXMoY2xlYXJlZElkcywgcmF3LnVubG9ja2VkVGhlbWVzKTtcbiAgY29uc3Qgc2VsZWN0ZWRUaGVtZTogVGhlbWVJZCA9XG4gICAgdHlwZW9mIHJhdy5zZWxlY3RlZFRoZW1lID09PSAnc3RyaW5nJyAmJlxuICAgIHVubG9ja2VkVGhlbWVzLmluY2x1ZGVzKHJhdy5zZWxlY3RlZFRoZW1lIGFzIFRoZW1lSWQpXG4gICAgICA/IChyYXcuc2VsZWN0ZWRUaGVtZSBhcyBUaGVtZUlkKVxuICAgICAgOiAnbWlkbmlnaHQnO1xuXG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBoaWdoU2NvcmU6IE51bWJlci5pc0Zpbml0ZShyYXcuaGlnaFNjb3JlKSA/IE1hdGgubWF4KDAsIE51bWJlcihyYXcuaGlnaFNjb3JlKSkgOiAwLFxuICAgIGNsZWFyZWRJZHMsXG4gICAgc2VsZWN0ZWRUaGVtZSxcbiAgICB1bmxvY2tlZFRoZW1lcyxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVVbmxvY2tlZFRoZW1lcyhcbiAgY2xlYXJlZElkczogc3RyaW5nW10sXG4gIGV4aXN0aW5nPzogdW5rbm93blxuKTogVGhlbWVJZFtdIHtcbiAgY29uc3Qgc2V0ID0gbmV3IFNldDxUaGVtZUlkPihbJ21pZG5pZ2h0J10pO1xuICBpZiAoQXJyYXkuaXNBcnJheShleGlzdGluZykpIHtcbiAgICBmb3IgKGNvbnN0IGl0ZW0gb2YgZXhpc3RpbmcpIHtcbiAgICAgIGlmICh0eXBlb2YgaXRlbSA9PT0gJ3N0cmluZycgJiYgaXRlbSBpbiBUSEVNRVMpIHtcbiAgICAgICAgc2V0LmFkZChpdGVtIGFzIFRoZW1lSWQpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuICBjb25zdCBjb3VudCA9IGNsZWFyZWRJZHMubGVuZ3RoO1xuICBmb3IgKGNvbnN0IGlkIG9mIFRIRU1FX09SREVSKSB7XG4gICAgaWYgKGNvdW50ID49IFRIRU1FU1tpZF0udW5sb2NrUmVxdWlyZW1lbnQpIHtcbiAgICAgIHNldC5hZGQoaWQpO1xuICAgIH1cbiAgfVxuICByZXR1cm4gVEhFTUVfT1JERVIuZmlsdGVyKChpZCkgPT4gc2V0LmhhcyhpZCkpO1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVByb2dyZXNzKGRhdGE6IFNhdmVEYXRhKTogUHJvbWlzZTx2b2lkPiB7XG4gIGF3YWl0IHNhdmVTdGF0ZShTQVZFX0tFWSwgZGF0YSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBiaW5kQXV0b1NhdmUoZ2V0U25hcHNob3Q6ICgpID0+IFNhdmVEYXRhKTogKCkgPT4gdm9pZCB7XG4gIHJldHVybiByZWdpc3RlckF1dG9TYXZlKCgpID0+IGdldFNuYXBzaG90KCksIHtcbiAgICBpbnRlcnZhbE1zOiAxMjAwMCxcbiAgICBrZXk6IFNBVkVfS0VZLFxuICB9KTtcbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHsgQ09OVFJBQ1RTIH0gZnJvbSAnLi4vZGF0YS9jb250cmFjdHMnO1xuaW1wb3J0IHsgVEhFTUVTIH0gZnJvbSAnLi4vZGF0YS90aGVtZXMnO1xuaW1wb3J0IHR5cGUgeyBDb250cmFjdExldmVsRGVmLCBGZWVkYmFja1RvbmUsIFRoZW1lSWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgSHVkRXZlbnRzIHtcbiAgc3RhcnRHYW1lOiAoKSA9PiB2b2lkO1xuICBzZWxlY3RDaGlwOiAoY2hpcElkOiBzdHJpbmcgfCBudWxsKSA9PiB2b2lkO1xuICBzZWxlY3RDb250cmFjdDogKGluZGV4OiBudW1iZXIpID0+IHZvaWQ7XG4gIG5leHRDb250cmFjdDogKCkgPT4gdm9pZDtcbiAgcmVzZXRDb250cmFjdDogKCkgPT4gdm9pZDtcbiAgY3ljbGVUaGVtZTogKCkgPT4gdm9pZDtcbiAgdG9nZ2xlTXV0ZTogKCkgPT4gdm9pZDtcbiAgcmVwbGF5QWxsOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgSHVkQ29udHJvbGxlciBleHRlbmRzIEV2ZW50RW1pdHRlcjxIdWRFdmVudHM+IHtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIHRvcEJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b3AtYmFyJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgYm90dG9tRG9jayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdib3R0b20tZG9jaycpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIGFwcHJvdmFsT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhcHByb3ZhbC1vdmVybGF5JykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgdmljdG9yeU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1vdmVybGF5JykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgdGhlbWVUb2FzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aGVtZS10b2FzdCcpIGFzIEhUTUxEaXZFbGVtZW50O1xuXG4gIHByaXZhdGUgY29udHJhY3RCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb250cmFjdC1iYWRnZScpIGFzIEhUTUxTcGFuRWxlbWVudDtcbiAgcHJpdmF0ZSBjb250cmFjdFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbnRyYWN0LXRpdGxlJykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBwcml2YXRlIGNvbnRyYWN0UGlsbHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29udHJhY3QtcGlsbHMnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBjbGFyaXR5RmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbGFyaXR5LWZpbGwnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBjbGFyaXR5UGN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NsYXJpdHktcGN0JykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBwcml2YXRlIHNjb3JlVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Njb3JlLXZhbCcpIGFzIEhUTUxTcGFuRWxlbWVudDtcbiAgcHJpdmF0ZSB0aGVtZU5hbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGhlbWUtbmFtZScpIGFzIEhUTUxTcGFuRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5UaGVtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdGhlbWUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZXNldCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzZXQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTmV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC1jb250cmFjdCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJlcGxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVwbGF5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBmZWVkYmFja0Jhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmZWVkYmFjay1iYW5uZXInKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBjaGlwVHJheVdyYXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2hpcC10cmF5LXdyYXAnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBjaGlwTGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaGlwLWxpc3QnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBhcHByb3ZhbERldGFpbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhcHByb3ZhbC1kZXRhaWwnKSBhcyBIVE1MRGl2RWxlbWVudDtcblxuICBwcml2YXRlIGZpbmFsU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmluYWwtc2NvcmUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmaW5hbEFjY3VyYWN5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZpbmFsLWFjY3VyYWN5JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZmluYWxUaGVtZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmluYWwtdGhlbWVzJykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzZWxlY3RlZENoaXBJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdXNlZENoaXBJZHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSB0b2FzdFRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBjdXJyZW50Q29udHJhY3Q6IENvbnRyYWN0TGV2ZWxEZWYgPSBDT05UUkFDVFNbMF07XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoKTtcblxuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmVtaXQoJ3N0YXJ0R2FtZScpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5SZXNldC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZW1pdCgncmVzZXRDb250cmFjdCcpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5UaGVtZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZW1pdCgnY3ljbGVUaGVtZScpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5lbWl0KCd0b2dnbGVNdXRlJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk5leHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmVtaXQoJ25leHRDb250cmFjdCcpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5SZXBsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmVtaXQoJ3JlcGxheUFsbCcpO1xuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZXYpID0+IHtcbiAgICAgIGlmIChldi5yZXBlYXQpIHJldHVybjtcbiAgICAgIGlmIChldi5rZXkgPT09ICdyJyB8fCBldi5rZXkgPT09ICdSJykge1xuICAgICAgICBpZiAodGhpcy50b3BCYXIuY2xhc3NMaXN0LmNvbnRhaW5zKCd2aXNpYmxlJykpIHtcbiAgICAgICAgICB0aGlzLmVtaXQoJ3Jlc2V0Q29udHJhY3QnKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChldi5rZXkgPT09ICdtJyB8fCBldi5rZXkgPT09ICdNJykge1xuICAgICAgICB0aGlzLmVtaXQoJ3RvZ2dsZU11dGUnKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYua2V5ID09PSAndCcgfHwgZXYua2V5ID09PSAnVCcpIHtcbiAgICAgICAgdGhpcy5lbWl0KCdjeWNsZVRoZW1lJyk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmtleSA9PT0gJ0VudGVyJyB8fCBldi5rZXkgPT09ICcgJykge1xuICAgICAgICBpZiAoIXRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuZW1pdCgnc3RhcnRHYW1lJyk7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5hcHByb3ZhbE92ZXJsYXkuY2xhc3NMaXN0LmNvbnRhaW5zKCd2aXNpYmxlJykpIHtcbiAgICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuZW1pdCgnbmV4dENvbnRyYWN0Jyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHNob3dUaXRsZSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnRvcEJhci5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgdGhpcy5ib3R0b21Eb2NrLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB0aGlzLmFwcHJvdmFsT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgdGhpcy52aWN0b3J5T3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gIH1cblxuICBzaG93UGxheWluZygpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnRvcEJhci5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgdGhpcy5ib3R0b21Eb2NrLmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgICB0aGlzLnZpY3RvcnlPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgfVxuXG4gIHVwZGF0ZUNvbnRyYWN0KFxuICAgIGNvbnRyYWN0OiBDb250cmFjdExldmVsRGVmLFxuICAgIGFjdGl2ZUluZGV4OiBudW1iZXIsXG4gICAgY2xlYXJlZElkczogc3RyaW5nW11cbiAgKTogdm9pZCB7XG4gICAgdGhpcy5jdXJyZW50Q29udHJhY3QgPSBjb250cmFjdDtcbiAgICB0aGlzLnNlbGVjdGVkQ2hpcElkID0gbnVsbDtcbiAgICB0aGlzLnVzZWRDaGlwSWRzLmNsZWFyKCk7XG4gICAgdGhpcy5hcHByb3ZhbE92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIGlmICh0aGlzLnRvcEJhci5jbGFzc0xpc3QuY29udGFpbnMoJ3Zpc2libGUnKSkge1xuICAgICAgdGhpcy5ib3R0b21Eb2NrLmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgICB9XG5cbiAgICBjb25zdCBudW1TdHIgPSBTdHJpbmcoY29udHJhY3QubnVtYmVyKS5wYWRTdGFydCgyLCAnMCcpO1xuICAgIGNvbnN0IHRvdFN0ciA9IFN0cmluZyhDT05UUkFDVFMubGVuZ3RoKS5wYWRTdGFydCgyLCAnMCcpO1xuICAgIHRoaXMuY29udHJhY3RCYWRnZS50ZXh0Q29udGVudCA9IGBDT05UUkFDVCAke251bVN0cn0vJHt0b3RTdHJ9YDtcbiAgICB0aGlzLmNvbnRyYWN0VGl0bGUudGV4dENvbnRlbnQgPSBjb250cmFjdC50aXRsZTtcblxuICAgIC8vIFJlbmRlciBjb250cmFjdCBzZWxlY3RvciBwaWxsc1xuICAgIHRoaXMuY29udHJhY3RQaWxscy5pbm5lckhUTUwgPSAnJztcbiAgICBDT05UUkFDVFMuZm9yRWFjaCgoYywgaWR4KSA9PiB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ2MtcGlsbCc7XG4gICAgICBpZiAoaWR4ID09PSBhY3RpdmVJbmRleCkgYnRuLmNsYXNzTGlzdC5hZGQoJ2FjdGl2ZScpO1xuICAgICAgaWYgKGNsZWFyZWRJZHMuaW5jbHVkZXMoYy5pZCkpIGJ0bi5jbGFzc0xpc3QuYWRkKCdjbGVhcmVkJyk7XG4gICAgICBidG4udGV4dENvbnRlbnQgPSBTdHJpbmcoYy5udW1iZXIpO1xuICAgICAgYnRuLnRpdGxlID0gYENvbnRyYWN0ICR7Yy5udW1iZXJ9OiAke2MudGl0bGV9YDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5lbWl0KCdzZWxlY3RDb250cmFjdCcsIGlkeCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuY29udHJhY3RQaWxscy5hcHBlbmRDaGlsZChidG4pO1xuICAgIH0pO1xuXG4gICAgLy8gUmVuZGVyIHN1bW1hcnkgbm91biBjaGlwIHRyYXlcbiAgICB0aGlzLnJlbmRlckNoaXBzKCk7XG4gICAgdGhpcy5zZXRGZWVkYmFjayhjb250cmFjdC5icmllZmluZywgJ2luZm8nKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQ2hpcHMoKTogdm9pZCB7XG4gICAgY29uc3QgY2hpcHMgPSB0aGlzLmN1cnJlbnRDb250cmFjdC5jaGlwcztcbiAgICBpZiAoIWNoaXBzIHx8IGNoaXBzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy5jaGlwVHJheVdyYXAuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmNoaXBMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLmNoaXBUcmF5V3JhcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmNoaXBMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgY2hpcCBvZiBjaGlwcykge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdub3VuLWNoaXAnO1xuICAgICAgaWYgKHRoaXMudXNlZENoaXBJZHMuaGFzKGNoaXAuaWQpKSB7XG4gICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCd1c2VkJyk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2VsZWN0ZWRDaGlwSWQgPT09IGNoaXAuaWQpIHtcbiAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ3NlbGVjdGVkJyk7XG4gICAgICB9XG4gICAgICBidG4udGV4dENvbnRlbnQgPSBgKyAke2NoaXAubGFiZWx9YDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMudXNlZENoaXBJZHMuaGFzKGNoaXAuaWQpKSByZXR1cm47XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRDaGlwSWQgPSB0aGlzLnNlbGVjdGVkQ2hpcElkID09PSBjaGlwLmlkID8gbnVsbCA6IGNoaXAuaWQ7XG4gICAgICAgIHRoaXMucmVuZGVyQ2hpcHMoKTtcbiAgICAgICAgdGhpcy5lbWl0KCdzZWxlY3RDaGlwJywgdGhpcy5zZWxlY3RlZENoaXBJZCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuY2hpcExpc3QuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG4gIH1cblxuICBtYXJrQ2hpcFVzZWQoY2hpcElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnVzZWRDaGlwSWRzLmFkZChjaGlwSWQpO1xuICAgIGlmICh0aGlzLnNlbGVjdGVkQ2hpcElkID09PSBjaGlwSWQpIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRDaGlwSWQgPSBudWxsO1xuICAgIH1cbiAgICB0aGlzLnJlbmRlckNoaXBzKCk7XG4gIH1cblxuICBjbGVhclNlbGVjdGVkQ2hpcCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zZWxlY3RlZENoaXBJZCAhPT0gbnVsbCkge1xuICAgICAgdGhpcy5zZWxlY3RlZENoaXBJZCA9IG51bGw7XG4gICAgICB0aGlzLnJlbmRlckNoaXBzKCk7XG4gICAgfVxuICB9XG5cbiAgc2V0Q2xhcml0eShwY3Q6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQocGN0KSkpO1xuICAgIHRoaXMuY2xhcml0eUZpbGwuc3R5bGUud2lkdGggPSBgJHtjbGFtcGVkfSVgO1xuICAgIHRoaXMuY2xhcml0eVBjdC50ZXh0Q29udGVudCA9IGAke2NsYW1wZWR9JWA7XG4gIH1cblxuICBzZXRTY29yZShzY29yZTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zY29yZVZhbC50ZXh0Q29udGVudCA9IFN0cmluZyhzY29yZSk7XG4gIH1cblxuICBzZXRUaGVtZURpc3BsYXkodGhlbWVJZDogVGhlbWVJZCwgdW5sb2NrZWRDb3VudDogbnVtYmVyLCB0b3RhbFRoZW1lczogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50aGVtZU5hbWUudGV4dENvbnRlbnQgPSBgJHtUSEVNRVNbdGhlbWVJZF0ubmFtZX0gKCR7dW5sb2NrZWRDb3VudH0vJHt0b3RhbFRoZW1lc30pYDtcbiAgfVxuXG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnQXVkaW86IE9GRicgOiAnQXVkaW86IE9OJztcbiAgfVxuXG4gIHNldEZlZWRiYWNrKG1lc3NhZ2U6IHN0cmluZywgdG9uZTogRmVlZGJhY2tUb25lID0gJ2luZm8nKTogdm9pZCB7XG4gICAgdGhpcy5mZWVkYmFja0Jhbm5lci50ZXh0Q29udGVudCA9IG1lc3NhZ2U7XG4gICAgdGhpcy5mZWVkYmFja0Jhbm5lci5jbGFzc05hbWUgPSBgaHVkLWludGVyYWN0aXZlICR7dG9uZX1gO1xuICB9XG5cbiAgc2hvd0FwcHJvdmFsKGlzTGFzdENvbnRyYWN0OiBib29sZWFuLCBkZXRhaWw6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuYm90dG9tRG9jay5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgdGhpcy5hcHByb3ZhbERldGFpbC50ZXh0Q29udGVudCA9IGRldGFpbDtcbiAgICB0aGlzLmJ0bk5leHQuaW5uZXJIVE1MID0gaXNMYXN0Q29udHJhY3RcbiAgICAgID8gJ0NvbXBsZXRlIEF1ZGl0ICZyYXJyOydcbiAgICAgIDogJ05leHQgQ29udHJhY3QgJnJhcnI7JztcbiAgICB0aGlzLmFwcHJvdmFsT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gIH1cblxuICBoaWRlQXBwcm92YWwoKTogdm9pZCB7XG4gICAgdGhpcy5hcHByb3ZhbE92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIGlmICh0aGlzLnRvcEJhci5jbGFzc0xpc3QuY29udGFpbnMoJ3Zpc2libGUnKSkge1xuICAgICAgdGhpcy5ib3R0b21Eb2NrLmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgICB9XG4gIH1cblxuICBzaG93VmljdG9yeShzY29yZTogbnVtYmVyLCBhY2N1cmFjeVBjdDogbnVtYmVyLCB1bmxvY2tlZFRoZW1lczogbnVtYmVyLCB0b3RhbFRoZW1lczogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5hcHByb3ZhbE92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIHRoaXMuZmluYWxTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhzY29yZSk7XG4gICAgdGhpcy5maW5hbEFjY3VyYWN5LnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChhY2N1cmFjeVBjdCl9JWA7XG4gICAgdGhpcy5maW5hbFRoZW1lcy50ZXh0Q29udGVudCA9IGAke3VubG9ja2VkVGhlbWVzfS8ke3RvdGFsVGhlbWVzfWA7XG4gICAgdGhpcy52aWN0b3J5T3ZlcmxheS5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gIH1cblxuICBzaG93VGhlbWVUb2FzdChtZXNzYWdlOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnRoZW1lVG9hc3QudGV4dENvbnRlbnQgPSBtZXNzYWdlO1xuICAgIHRoaXMudGhlbWVUb2FzdC5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZXIpO1xuICAgIH1cbiAgICB0aGlzLnRvYXN0VGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLnRoZW1lVG9hc3QuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgICAgdGhpcy50b2FzdFRpbWVyID0gbnVsbDtcbiAgICB9LCAyODAwKTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixVQUNJLFNBQVM7QUFTYixlQUFTLFNBQVM7QUFBQSxNQUFDO0FBU25CLFVBQUksT0FBTyxRQUFRO0FBQ2pCLGVBQU8sWUFBWSx1QkFBTyxPQUFPLElBQUk7QUFNckMsWUFBSSxDQUFDLElBQUksT0FBTyxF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QUFDckIsVUFBSSxnQkFBZ0IsUUFBUSxTQUFTLFFBQVEsWUFBWSxNQUFNO0FBQy9ELGVBQVMsUUFBUSxjQUFjO0FBQy9CLFdBQUssYUFBYSxRQUFRO0FBQzFCLHNCQUFnQjtBQUFBLElBQ2xCLENBQUM7QUFFRCxRQUFJLEdBQUcsY0FBYyxNQUFNO0FBQ3pCLFlBQU0sUUFBUSxTQUFTLFdBQVc7QUFDbEMsVUFBSSxTQUFTLEtBQUs7QUFBQSxJQUNwQixDQUFDO0FBR0QsaUJBQWEsT0FBTyxFQUFFLEdBQUcsU0FBUyxFQUFFO0FBR3BDLFVBQU0sU0FBcUI7QUFBQSxNQUN6QixPQUFPO0FBQUEsUUFDTCxRQUFRO0FBQUEsUUFDUixPQUFPO0FBQUEsUUFDUCxPQUFPO0FBQUEsUUFDUCxlQUFlO0FBQUEsUUFDZixlQUFlLFVBQVU7QUFBQSxRQUN6QixlQUFlLFVBQVUsQ0FBQyxFQUFFO0FBQUEsUUFDNUIsWUFBWTtBQUFBLFFBQ1osYUFBYTtBQUFBLFFBQ2Isa0JBQWtCLFVBQVUsQ0FBQyxFQUFFLFlBQVk7QUFBQSxRQUMzQyxVQUFVO0FBQUEsUUFDVixPQUFPLFNBQVM7QUFBQSxRQUNoQixVQUFVO0FBQUEsUUFDVixRQUFRLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLE1BQ3ZCO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sVUFBVSxFQUFFLENBQUM7QUFDbEQsY0FBTSxLQUFLLFVBQVU7QUFDckIsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGdCQUFNLGVBQWUsRUFBRTtBQUFBLFFBQ3pCO0FBQ0Esd0JBQWdCO0FBQUEsTUFDbEI7QUFBQSxNQUNBLFFBQVE7QUFDTixpQkFBUztBQUNULGFBQUssTUFBTSxNQUFNLGNBQWM7QUFBQSxNQUNqQztBQUFBLE1BQ0EsU0FBUztBQUNQLFlBQUksUUFBUTtBQUNWLG1CQUFTO0FBQ1QsZUFBSyxNQUFNLE9BQU8sY0FBYztBQUFBLFFBQ2xDO0FBQUEsTUFDRjtBQUFBLE1BQ0EsYUFBYSxPQUFlO0FBQzFCLFlBQUksV0FBVyxTQUFTO0FBQ3RCLG1CQUFTO0FBQ1QsY0FBSSxZQUFZO0FBQ2hCLGdCQUFNLG1CQUFtQixJQUFJO0FBQUEsUUFDL0I7QUFDQSx1QkFBZSxLQUFLO0FBQUEsTUFDdEI7QUFBQSxNQUNBLHVCQUF1QjtBQUNyQixjQUFNLHFCQUFxQjtBQUFBLE1BQzdCO0FBQUEsSUFDRjtBQUNBLFdBQU8sT0FBTztBQUdkLFNBQUssT0FBTyxLQUFLLFNBQVMsTUFBTTtBQUM5QixZQUFNLFNBQVMsU0FBUyxhQUFhO0FBQ3JDLHNCQUFnQjtBQUFBLElBQ2xCLENBQUM7QUFBQSxFQUNIO0FBRUEsT0FBSyxVQUFVOyIsCiAgIm5hbWVzIjogWyJFdmVudEVtaXR0ZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAic3Ryb2tlIiwgImZpbGwiLCAibG9jYWxQaW5ZIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiXQp9Cg==
