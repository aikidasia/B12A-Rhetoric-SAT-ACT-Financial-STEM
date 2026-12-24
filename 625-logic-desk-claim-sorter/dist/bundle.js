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

  // ../tmp/pf-build-phaser-shim-Um9omE/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-Um9omE/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/DeskScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/data/claims.ts
  var FALLACY_DEFS = [
    {
      id: "post_hoc",
      key: "1",
      name: "Post Hoc",
      shortName: "POST HOC",
      hint: "Sequence \u2260 Cause",
      color: "#38bdf8",
      glow: "rgba(56, 189, 248, 0.45)"
    },
    {
      id: "tu_quoque",
      key: "2",
      name: "Tu Quoque",
      shortName: "TU QUOQUE",
      hint: '"You Do It Too"',
      color: "#f59e0b",
      glow: "rgba(245, 158, 11, 0.45)"
    },
    {
      id: "appeal_ignorance",
      key: "3",
      name: "Appeal to Ignorance",
      shortName: "IGNORANCE",
      hint: "Unproven \u2260 True/False",
      color: "#a855f7",
      glow: "rgba(168, 85, 247, 0.45)"
    },
    {
      id: "equivocation",
      key: "4",
      name: "Equivocation",
      shortName: "EQUIVOCATION",
      hint: "Shifting Word Meaning",
      color: "#f43f5e",
      glow: "rgba(244, 63, 94, 0.45)"
    },
    {
      id: "moving_goalposts",
      key: "5",
      name: "Moving Goalposts",
      shortName: "GOALPOSTS",
      hint: "Raising Proof Standard",
      color: "#fb923c",
      glow: "rgba(251, 146, 60, 0.45)"
    },
    {
      id: "survivorship_bias",
      key: "6",
      name: "Survivorship Bias",
      shortName: "SURVIVORSHIP",
      hint: "Missing Failure Data",
      color: "#10b981",
      glow: "rgba(16, 185, 129, 0.45)"
    }
  ];
  var FALLACY_MAP = Object.fromEntries(
    FALLACY_DEFS.map((d) => [d.id, d])
  );
  var CLAIM_BANK = [
    // ================= POST HOC (4) =================
    {
      id: "ph_1",
      mediaType: "podcast",
      source: "Civic Pulse Pod",
      headline: "Bike Lanes & Rainy Commutes",
      claim: '"Two weeks after the city painted new bike lanes on Elm Street, downtown caf\xE9 sales dropped 12%. Clearly, bike lanes are driving customers away."',
      fallacy: "post_hoc",
      explanation: "Events happening in sequence do not prove the first caused the second.",
      corrections: [
        {
          id: "ph_1_a",
          text: "A drop occurring after installation does not prove causation without ruling out weather, pricing, or seasonal shifts.",
          kind: "correct",
          feedback: "Clean repair: isolates confounding variables without personal attacks."
        },
        {
          id: "ph_1_b",
          text: "This host clearly hates cyclists and never leaves their car, so nothing they say about transit is credible.",
          kind: "ad_hominem",
          feedback: "Ad hominem! Attack the causal gap, not the host."
        },
        {
          id: "ph_1_c",
          text: "Caf\xE9 revenue always fluctuates, so 12% is too small a number to bother measuring at all.",
          kind: "weak",
          feedback: "Weak rebuttal: dismisses the data instead of addressing correlation vs. causation."
        }
      ]
    },
    {
      id: "ph_2",
      mediaType: "chart",
      source: "Beacon Data Lab",
      headline: "Smart Meters & Insomnia",
      claim: '"Chart Note: Neighbourhood sleep-aid purchases rose 18% the month after smart electric meters were installed, proving meter signals disrupt sleep."',
      fallacy: "post_hoc",
      explanation: "Temporal overlap on a chart cannot establish a biological cause.",
      corrections: [
        {
          id: "ph_2_a",
          text: "Coinciding timelines only show correlation; a controlled study is needed to test whether meters affect sleep.",
          kind: "correct",
          feedback: "Spot-on correction: separates timeline overlap from causal proof."
        },
        {
          id: "ph_2_b",
          text: "Only paranoid technophobes would publish a silly chart blaming utility meters for bad sleep.",
          kind: "ad_hominem",
          feedback: "Ad hominem! Keep the correction focused on causal evidence."
        },
        {
          id: "ph_2_c",
          text: "Smart meters save residents money on their bills, so any sleep issues are worth the tradeoff.",
          kind: "weak",
          feedback: "Misses the fallacy: accepts the unproven causal link instead of refuting it."
        }
      ]
    },
    {
      id: "ph_3",
      mediaType: "oped",
      source: "Harbor Chronicle",
      headline: "School Start Times & Storms",
      claim: '"Ever since the district shifted high school start times 30 minutes later, bus delays doubled\u2014proving the new schedule is an operational disaster."',
      fallacy: "post_hoc",
      explanation: "Assumes the schedule change caused delays while ignoring simultaneous factors.",
      corrections: [
        {
          id: "ph_3_a",
          text: "Later start times coinciding with more delays does not establish cause until road construction and traffic volume are checked.",
          kind: "correct",
          feedback: "Precise repair: points out unexamined confounders calmly."
        },
        {
          id: "ph_3_b",
          text: "The columnist is an out-of-touch boomer who just wants teenagers waking up at dawn.",
          kind: "ad_hominem",
          feedback: "Ad hominem! Repair the logic without mocking the author."
        },
        {
          id: "ph_3_c",
          text: "High school students need more sleep, so bus delays are a minor inconvenience.",
          kind: "weak",
          feedback: "Weak repair: changes the subject instead of correcting the causal leap."
        }
      ]
    },
    {
      id: "ph_4",
      mediaType: "podcast",
      source: "Vitality Signal Cast",
      headline: "Cold Plunge & Marathon PR",
      claim: '"I started taking ice baths every morning in April, and by June I cut four minutes off my 10K time\u2014ice baths directly build running speed."',
      fallacy: "post_hoc",
      explanation: "Ignores two months of regular training and other factors that followed.",
      corrections: [
        {
          id: "ph_4_a",
          text: "Improving after starting ice baths does not isolate them from months of training, nutrition, or cooler race weather.",
          kind: "correct",
          feedback: "Sharp correction: identifies competing explanations for the faster time."
        },
        {
          id: "ph_4_b",
          text: "Fitness podcasters will hype any gimmick just to sell overpriced tubs to gullible fans.",
          kind: "ad_hominem",
          feedback: "Ad hominem! Critique the causal claim, not the speaker\u2019s motives."
        },
        {
          id: "ph_4_c",
          text: "Four minutes is not a big enough improvement to prove anything about running.",
          kind: "weak",
          feedback: "Weak rebuttal: the flaw is causal attribution, not effect size."
        }
      ]
    },
    // ================= TU QUOQUE (4) =================
    {
      id: "tq_1",
      mediaType: "podcast",
      source: "Vanguard Policy Cast",
      headline: "Transit Emissions Deflection",
      claim: '"The regional air board says our freight fleet emits too much soot\u2014yet their own director flew to three conferences this year, so their report is invalid."',
      fallacy: "tu_quoque",
      explanation: "A critic\u2019s personal hypocrisy does not make their emissions data false.",
      corrections: [
        {
          id: "tq_1_a",
          text: "The director\u2019s travel habits do not alter the accuracy of the freight emissions measurements in the report.",
          kind: "correct",
          feedback: "Crisp repair: separates the messenger\u2019s behavior from the evidence."
        },
        {
          id: "tq_1_b",
          text: "Freight executives are greedy polluters who always point fingers whenever they get caught.",
          kind: "ad_hominem",
          feedback: "Ad hominem! Don\u2019t answer a personal deflection with another personal attack."
        },
        {
          id: "tq_1_c",
          text: "Flying to three conferences actually produces less soot than a single freight truck.",
          kind: "weak",
          feedback: "Weak repair: debates the distraction instead of naming the irrelevance."
        }
      ]
    },
    {
      id: "tq_2",
      mediaType: "oped",
      source: "Meridian Daily",
      headline: "Screen-Time Editorial",
      claim: '"Dr. Lin warns that midnight phone scrolling harms teen focus, yet she posts research threads at 11 p.m.\u2014so we can safely ignore her sleep advice."',
      fallacy: "tu_quoque",
      explanation: "Failing to follow one\u2019s own advice does not disprove the clinical evidence.",
      corrections: [
        {
          id: "tq_2_a",
          text: "Whether a researcher follows her own advice has no bearing on the clinical findings linking late-night screens to poor sleep.",
          kind: "correct",
          feedback: "Exact repair: keeps focus on the evidence rather than personal consistency."
        },
        {
          id: "tq_2_b",
          text: "Only a bitter opinion writer with no science degree would stalk a doctor\u2019s posting timestamps.",
          kind: "ad_hominem",
          feedback: "Ad hominem! Address the logical error, not the columnist."
        },
        {
          id: "tq_2_c",
          text: "Maybe Dr. Lin uses a scheduling tool to post at 11 p.m. while she is already asleep.",
          kind: "weak",
          feedback: "Misses the core fallacy: even if she scrolled late, the study could still be true."
        }
      ]
    },
    {
      id: "tq_3",
      mediaType: "podcast",
      source: "Civic Desk Live",
      headline: "Budget Audit Rebuttal",
      claim: '"Councilmember Okafor criticizes our stadium cost overruns, but her parks project went 8% over budget in 2021\u2014so her audit objections are baseless."',
      fallacy: "tu_quoque",
      explanation: "Past overruns on another project do not refute current stadium accounting issues.",
      corrections: [
        {
          id: "tq_3_a",
          text: "A past overrun on a separate parks project does not refute the specific accounting errors raised in the stadium audit.",
          kind: "correct",
          feedback: "Clean correction: evaluates the stadium audit on its own merits."
        },
        {
          id: "tq_3_b",
          text: "Stadium boosters are corrupt insiders who will say anything to hide wasted taxpayer money.",
          kind: "ad_hominem",
          feedback: "Ad hominem! Stay focused on the argument\u2019s structure."
        },
        {
          id: "tq_3_c",
          text: "Parks benefit more residents than stadiums, so an 8% parks overrun is totally acceptable.",
          kind: "weak",
          feedback: "Weak repair: justifies the past project instead of rejecting the hypocrisy deflection."
        }
      ]
    },
    {
      id: "tq_4",
      mediaType: "oped",
      source: "Urban Ledger",
      headline: "Packaging Waste Op-Ed",
      claim: '"Why listen to GreenCo\u2019s warning about single-use plastics when GreenCo itself used foam packaging back in 2016? Their recycling study is worthless."',
      fallacy: "tu_quoque",
      explanation: "A company\u2019s past practices do not invalidate its current peer-reviewed data.",
      corrections: [
        {
          id: "tq_4_a",
          text: "An organization\u2019s past packaging choices do not determine whether its current recycling data are accurate.",
          kind: "correct",
          feedback: "Solid repair: distinguishes past conduct from present evidence."
        },
        {
          id: "tq_4_b",
          text: "The op-ed author is clearly on the plastics lobby payroll and lacks basic integrity.",
          kind: "ad_hominem",
          feedback: "Ad hominem! Refute the logic without attacking the writer."
        },
        {
          id: "tq_4_c",
          text: "2016 was a long time ago, so everyone used foam packaging back then.",
          kind: "weak",
          feedback: "Weak repair: excuses the past instead of calling out the tu quoque."
        }
      ]
    },
    // ================= APPEAL TO IGNORANCE (4) =================
    {
      id: "ai_1",
      mediaType: "podcast",
      source: "Signal & Noise Cast",
      headline: "Unproven Aquifer Additive",
      claim: '"No long-term study has ever proved that our new mineral solvent harms freshwater fish\u2014therefore, the solvent is completely safe for river release."',
      fallacy: "appeal_ignorance",
      explanation: "Absence of evidence of harm is not proof of safety.",
      corrections: [
        {
          id: "ai_1_a",
          text: "The absence of a study proving harm does not establish safety; direct toxicity testing is required first.",
          kind: "correct",
          feedback: "Textbook repair: restores the burden of proof cleanly."
        },
        {
          id: "ai_1_b",
          text: "Chemical spokespeople are reckless liars who would poison a whole river for a bonus.",
          kind: "ad_hominem",
          feedback: "Ad hominem! Fix the burden-of-proof error without personal attacks."
        },
        {
          id: "ai_1_c",
          text: "All synthetic solvents are inherently toxic to rivers regardless of what any test shows.",
          kind: "weak",
          feedback: "Overreaches: asserts an unproven blanket claim instead of demanding evidence."
        }
      ]
    },
    {
      id: "ai_2",
      mediaType: "oped",
      source: "Northstar Review",
      headline: "Deep-Sea Signal Theory",
      claim: '"Marine acousticians still cannot explain the 2023 trench echo\u2014which proves it must be a hidden sub-seafloor geothermal vent network."',
      fallacy: "appeal_ignorance",
      explanation: "An unexplained phenomenon does not prove one specific hypothesis.",
      corrections: [
        {
          id: "ai_2_a",
          text: "Not knowing the source of an acoustic echo leaves the cause open rather than proving a specific geothermal vent network.",
          kind: "correct",
          feedback: "Crisp repair: clarifies that mystery is not proof for a chosen theory."
        },
        {
          id: "ai_2_b",
          text: "Armchair bloggers who read one Wikipedia page should stop embarrassing themselves on oceanography.",
          kind: "ad_hominem",
          feedback: "Ad hominem! Address the leap from ignorance to certainty."
        },
        {
          id: "ai_2_c",
          text: "Geothermal vents are too quiet to make echoes, so it must be a whale pod instead.",
          kind: "weak",
          feedback: "Weak repair: replaces one unsupported guess with another."
        }
      ]
    },
    {
      id: "ai_3",
      mediaType: "chart",
      source: "Summit Health Brief",
      headline: "Herbal Nootropic Label",
      claim: '"Summary Graphic: Zero clinical trials have disproved Cobalt-Root\u2019s memory benefits\u2014confirming it sharpens recall during exam week."',
      fallacy: "appeal_ignorance",
      explanation: "Not being disproved is not affirmative clinical evidence that it works.",
      corrections: [
        {
          id: "ai_3_a",
          text: "A lack of trials disproving a supplement does not prove it improves memory; positive controlled trials are needed.",
          kind: "correct",
          feedback: "Clean correction: explains why affirmative evidence is necessary."
        },
        {
          id: "ai_3_b",
          text: "Supplement marketers are snake-oil scammers preying on stressed high schoolers.",
          kind: "ad_hominem",
          feedback: "Ad hominem! Keep the correction grounded in evidentiary standards."
        },
        {
          id: "ai_3_c",
          text: "Students should just drink coffee instead of buying expensive herbal capsules.",
          kind: "weak",
          feedback: "Misses the fallacy: gives lifestyle advice instead of fixing the logic."
        }
      ]
    },
    {
      id: "ai_4",
      mediaType: "podcast",
      source: "Gridwatch Radio",
      headline: "Microgrid Cyber Audit",
      claim: '"Our rapid scan found no evidence of unauthorized firmware on the municipal grid\u2014so the system is guaranteed 100% breach-free."',
      fallacy: "appeal_ignorance",
      explanation: "A limited scan finding nothing cannot guarantee complete absence of intrusion.",
      corrections: [
        {
          id: "ai_4_a",
          text: "Finding no intrusion in a rapid scan only reflects what was checked, not guaranteed proof that no breach exists.",
          kind: "correct",
          feedback: "Accurate repair: notes the gap between a limited check and certainty."
        },
        {
          id: "ai_4_b",
          text: "Lazy contractors who run shallow scans shouldn\u2019t be trusted near public utilities.",
          kind: "ad_hominem",
          feedback: "Ad hominem! Focus on the evidentiary claim, not the contractor."
        },
        {
          id: "ai_4_c",
          text: "Every municipal grid gets hacked eventually, so scanning is a waste of time.",
          kind: "weak",
          feedback: "Weak rebuttal: cynical generalization instead of correcting the fallacy."
        }
      ]
    },
    // ================= EQUIVOCATION (4) =================
    {
      id: "eq_1",
      mediaType: "oped",
      source: "Metro Meridian",
      headline: 'The "Natural" Label Trap',
      claim: '"Botanical extracts are natural, and natural food is always healthy\u2014therefore, any unrefined botanical extract is safe to add to energy drinks."',
      fallacy: "equivocation",
      explanation: 'Shifts "natural" from "found in nature" to "wholesome/harmless".',
      corrections: [
        {
          id: "eq_1_a",
          text: 'The argument shifts "natural" from "occurring in nature" to "safe and healthy," ignoring that many natural compounds are toxic.',
          kind: "correct",
          feedback: 'Bullseye: pins down the exact meaning shift in "natural".'
        },
        {
          id: "eq_1_b",
          text: "Beverage lobbyists are shameless word-twisters who don\u2019t care if teenagers get sick.",
          kind: "ad_hominem",
          feedback: "Ad hominem! Name the ambiguous term without attacking the writer."
        },
        {
          id: "eq_1_c",
          text: "Energy drinks already contain too much sugar, so botanical extracts aren\u2019t the main problem.",
          kind: "weak",
          feedback: 'Misses the fallacy: ignores the shifting definition of "natural".'
        }
      ]
    },
    {
      id: "eq_2",
      mediaType: "podcast",
      source: "Civic Pulse Pod",
      headline: 'Scientific "Theory" Slip',
      claim: '"Even geologists call plate tectonics a theory, and a theory is just a hunch\u2014so we shouldn\u2019t spend billions retrofitting bridges for quakes."',
      fallacy: "equivocation",
      explanation: 'Conflates scientific "theory" (tested framework) with casual "hunch".',
      corrections: [
        {
          id: "eq_2_a",
          text: 'This equivocates on "theory": in science it means a rigorously tested explanatory model, not a casual guess.',
          kind: "correct",
          feedback: 'Spot-on correction: separates scientific and everyday meanings of "theory".'
        },
        {
          id: "eq_2_b",
          text: "Anyone who failed ninth-grade earth science has no business hosting a civic podcast.",
          kind: "ad_hominem",
          feedback: "Ad hominem! Clarify the definition without insulting the host."
        },
        {
          id: "eq_2_c",
          text: "Bridge retrofits create good construction jobs regardless of how earthquakes work.",
          kind: "weak",
          feedback: "Weak repair: pivots to jobs instead of fixing the equivocation."
        }
      ]
    },
    {
      id: "eq_3",
      mediaType: "chart",
      source: "Public Policy Index",
      headline: '"Free" Data Access Claim',
      claim: '"Report Caption: Citizens deserve a free press, and our paywalled archive is part of the press\u2014so charging any subscription fee violates press freedom."',
      fallacy: "equivocation",
      explanation: 'Confuses "free" (politically independent) with "free" (zero monetary cost).',
      corrections: [
        {
          id: "eq_3_a",
          text: 'The claim blurs "free" meaning independent from censorship with "free" meaning zero cost to subscribers.',
          kind: "correct",
          feedback: 'Crisp repair: exposes the two distinct senses of "free".'
        },
        {
          id: "eq_3_b",
          text: "Cheapskates who refuse to pay for journalism just invent fake constitutional arguments.",
          kind: "ad_hominem",
          feedback: "Ad hominem! Keep the critique strictly on the word shift."
        },
        {
          id: "eq_3_c",
          text: "Newspapers need ad revenue too, so subscriptions should only be half price.",
          kind: "weak",
          feedback: "Weak repair: bargains over pricing instead of identifying the equivocation."
        }
      ]
    },
    {
      id: "eq_4",
      mediaType: "oped",
      source: "Harbor Chronicle",
      headline: '"Right" to Speed Claim',
      claim: '"The law gives drivers the right to use public highways, and it is always right to exercise your rights\u2014so speeding on an empty highway is morally right."',
      fallacy: "equivocation",
      explanation: 'Slides between "right" (legal permission) and "right" (morally justified).',
      corrections: [
        {
          id: "eq_4_a",
          text: 'This shifts "right" from a conditional legal privilege to unconditional moral approval, ignoring safety limits.',
          kind: "correct",
          feedback: "Exact repair: separates legal privilege from moral justification."
        },
        {
          id: "eq_4_b",
          text: "Reckless speed demons always write self-serving op-eds to excuse dangerous driving.",
          kind: "ad_hominem",
          feedback: "Ad hominem! Expose the double meaning without name-calling."
        },
        {
          id: "eq_4_c",
          text: "Highways are never truly empty, so someone could still get hurt.",
          kind: "weak",
          feedback: "Weak repair: misses the word-meaning shift driving the argument."
        }
      ]
    },
    // ================= MOVING THE GOALPOSTS (4) =================
    {
      id: "mg_1",
      mediaType: "podcast",
      source: "Transit Watch Cast",
      headline: "Heat-Pump Pilot Shift",
      claim: '"Sure, I said I\u2019d back heat pumps if they worked at -10\xB0C\u2014and the city pilot did\u2014but until they run silently at -40\xB0C during a blizzard, they\u2019re a failure."',
      fallacy: "moving_goalposts",
      explanation: "Once the stated benchmark (-10\xB0C) is met, an extreme new standard is demanded.",
      corrections: [
        {
          id: "mg_1_a",
          text: "The pilot met the original -10\xB0C benchmark; raising the bar to -40\xB0C after the fact moves the goalposts.",
          kind: "correct",
          feedback: "Clean repair: holds the debate to the agreed-upon evidence standard."
        },
        {
          id: "mg_1_b",
          text: "Stubborn oil-furnace fanatics will never admit when they are proven wrong.",
          kind: "ad_hominem",
          feedback: "Ad hominem! Point out the shifting criterion without attacking the speaker."
        },
        {
          id: "mg_1_c",
          text: "Our city rarely reaches -40\xB0C, though blizzards can still knock out power lines.",
          kind: "weak",
          feedback: "Weak repair: chats about weather without flagging the moved standard."
        }
      ]
    },
    {
      id: "mg_2",
      mediaType: "oped",
      source: "Beacon Opinion",
      headline: "Solar Grid Reliability",
      claim: '"Yes, battery storage passed the 24-hour outage test I demanded last year, yet it still doesn\u2019t count unless it powers the whole state for three straight months."',
      fallacy: "moving_goalposts",
      explanation: "Dismisses a satisfied test by substituting a far harder post-hoc requirement.",
      corrections: [
        {
          id: "mg_2_a",
          text: "Demanding a three-month standard only after the 24-hour benchmark was met unfairly shifts the criteria of proof.",
          kind: "correct",
          feedback: "Sharp correction: highlights the post-hoc change in test standards."
        },
        {
          id: "mg_2_b",
          text: "This dishonest pundit clearly works for coal executives and argues in bad faith.",
          kind: "ad_hominem",
          feedback: "Ad hominem! Address the shifting benchmark, not the author\u2019s motives."
        },
        {
          id: "mg_2_c",
          text: "Three months of battery storage might be possible in twenty years with newer chemistry.",
          kind: "weak",
          feedback: "Misses the fallacy: accepts the moved goalpost instead of challenging it."
        }
      ]
    },
    {
      id: "mg_3",
      mediaType: "chart",
      source: "Civic Metrics Lab",
      headline: "Reading Program Bar Raise",
      claim: '"Audit Note: Critics asked for a 10% literacy gain; the program achieved 13%, so critics now say it failed because it didn\u2019t raise math scores too."',
      fallacy: "moving_goalposts",
      explanation: "Adds an unrelated new metric after the original literacy target was exceeded.",
      corrections: [
        {
          id: "mg_3_a",
          text: "Judging a reading program by math scores after it surpassed its 10% literacy goal changes the evaluation standard mid-stream.",
          kind: "correct",
          feedback: "Accurate repair: enforces consistency in evaluation criteria."
        },
        {
          id: "mg_3_b",
          text: "Bitter critics just want public schools to fail so they can complain on TV.",
          kind: "ad_hominem",
          feedback: "Ad hominem! Keep the critique on the changed standard."
        },
        {
          id: "mg_3_c",
          text: "Math is harder to teach than reading, so a 13% literacy gain is pretty decent.",
          kind: "weak",
          feedback: "Weak repair: fails to identify the moved evaluation standard."
        }
      ]
    },
    {
      id: "mg_4",
      mediaType: "podcast",
      source: "Consumer Lens Pod",
      headline: "Water Filter Test Shift",
      claim: '"Okay, the lab verified the filter removes 99% of lead as I asked, but unless it also removes microplastics and tastes like spring water, I call it useless."',
      fallacy: "moving_goalposts",
      explanation: "Rejects a product that met the stated requirement by tacking on new ones.",
      corrections: [
        {
          id: "mg_4_a",
          text: "Adding microplastics and taste tests after the 99% lead standard was met moves the goalposts rather than evaluating the original claim.",
          kind: "correct",
          feedback: "Crisp repair: separates the original verified standard from new demands."
        },
        {
          id: "mg_4_b",
          text: "Nitpicky influencers only trash good products to farm angry engagement.",
          kind: "ad_hominem",
          feedback: "Ad hominem! Critique the shifting criteria, not the host."
        },
        {
          id: "mg_4_c",
          text: "Tap water already tastes fine in most cities if you chill it in the fridge.",
          kind: "weak",
          feedback: "Weak repair: ignores the logical shift in proof standards."
        }
      ]
    },
    // ================= SURVIVORSHIP BIAS (4) =================
    {
      id: "sb_1",
      mediaType: "chart",
      source: "Startup Pulse Chart",
      headline: "Dropout Founder Myth",
      claim: '"Infographic: 6 of the top 10 unicorn tech founders left college early\u2014proving dropping out is the smartest path to building a billion-dollar firm."',
      fallacy: "survivorship_bias",
      explanation: "Counts only rare winners while omitting thousands of dropouts whose ventures failed.",
      corrections: [
        {
          id: "sb_1_a",
          text: "Looking only at top unicorn founders ignores the vast majority of dropouts whose startups failed, skewing the odds.",
          kind: "correct",
          feedback: "Exact repair: brings the missing failure cohort back into view."
        },
        {
          id: "sb_1_b",
          text: "Tech-bro chart makers are clueless hype-merchants who shouldn\u2019t advise students.",
          kind: "ad_hominem",
          feedback: "Ad hominem! Repair the missing-data error respectfully."
        },
        {
          id: "sb_1_c",
          text: "College tuition is very expensive, so some students have good financial reasons to leave.",
          kind: "weak",
          feedback: "Weak repair: misses the omitted failure data completely."
        }
      ]
    },
    {
      id: "sb_2",
      mediaType: "oped",
      source: "Heritage Home Daily",
      headline: "1920s Architecture Claim",
      claim: '"Walk through Old Town and every 1920s brick house is still rock-solid\u2014proof that builders a century ago constructed far stronger homes than today."',
      fallacy: "survivorship_bias",
      explanation: "Only the sturdier 1920s homes survived; poorly built ones were already demolished.",
      corrections: [
        {
          id: "sb_2_a",
          text: "Only the best-built 1920s homes remain standing today, while the poorly built ones were demolished and are missing from view.",
          kind: "correct",
          feedback: "Textbook repair: accounts for the vanished historical failures."
        },
        {
          id: "sb_2_b",
          text: "Nostalgic columnists always whine about modern life because they hate change.",
          kind: "ad_hominem",
          feedback: "Ad hominem! Explain the selection bias without mocking the writer."
        },
        {
          id: "sb_2_c",
          text: "Modern homes have much better insulation and electrical wiring than brick houses.",
          kind: "weak",
          feedback: "Weak repair: changes the comparison metric instead of fixing the sample bias."
        }
      ]
    },
    {
      id: "sb_3",
      mediaType: "podcast",
      source: "Investor Echo Pod",
      headline: "Mutual Fund Track Record",
      claim: '"Every active fund currently listed on our platform beat the index over the last decade\u2014showing active stock picking reliably outperforms."',
      fallacy: "survivorship_bias",
      explanation: "Underperforming funds were closed or merged and excluded from the current roster.",
      corrections: [
        {
          id: "sb_3_a",
          text: "Measuring only currently active funds omits closed and merged underperformers, inflating the apparent success rate.",
          kind: "correct",
          feedback: "Crisp repair: identifies the delisted/closed funds missing from the dataset."
        },
        {
          id: "sb_3_b",
          text: "Fund managers are slick salespeople who always rig charts to collect fat fees.",
          kind: "ad_hominem",
          feedback: "Ad hominem! Point out the omitted closed funds without personal insults."
        },
        {
          id: "sb_3_c",
          text: "Ten years is a short period in finance, so index funds might catch up later.",
          kind: "weak",
          feedback: "Weak repair: overlooks why the current fund list is biased."
        }
      ]
    },
    {
      id: "sb_4",
      mediaType: "chart",
      source: "Civic Transit Lab",
      headline: "App-Only Rider Survey",
      claim: '"Survey Chart: 94% of riders who completed our in-app checkout poll love the new tap-only fare app\u2014proving the cashless switch has near-universal support."',
      fallacy: "survivorship_bias",
      explanation: "Samples only riders who successfully used the app, excluding those locked out by it.",
      corrections: [
        {
          id: "sb_4_a",
          text: "Polling only riders who finished an in-app checkout excludes people without smartphones or those who abandoned the app.",
          kind: "correct",
          feedback: "Spot-on correction: restores the excluded non-app riders to the picture."
        },
        {
          id: "sb_4_b",
          text: "Transit bureaucrats are lazy and don\u2019t care about seniors or low-income riders.",
          kind: "ad_hominem",
          feedback: "Ad hominem! Diagnose the sampling omission objectively."
        },
        {
          id: "sb_4_c",
          text: "A 94% approval rating is suspiciously high, so the agency probably faked the numbers.",
          kind: "weak",
          feedback: "Weak repair: alleges fraud instead of identifying the survivorship sampling bias."
        }
      ]
    }
  ];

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

  // src/scenes/DeskScene.ts
  var DeskScene = class extends import_phaser.default.Scene {
    eventsBus = new eventemitter3_default();
    audio;
    // Background & world objects
    deskBg;
    conveyorBelt;
    scannerGate;
    gateLaser;
    peerBeam;
    alertOverlay;
    // Layout metrics
    beltY = 220;
    beltHeight = 160;
    beltLeft = 40;
    gateX = 1120;
    // Game state
    screen = "title";
    shift = 1;
    score = 0;
    highScore = 0;
    credibility = 100;
    maxCredibility = 100;
    streak = 0;
    bestStreak = 0;
    clearedInShift = 0;
    shiftTarget = 6;
    totalAudited = 0;
    totalCorrect = 0;
    peerCharges = 2;
    maxPeerCharges = 3;
    peerCooldown = 0;
    peerCooldownMax = 14;
    lastShiftBonus = 0;
    // Spawning & events
    nextUid = 1;
    deck = [];
    cards = [];
    focusedUid = null;
    clogs = [];
    ambientCards = [];
    spawnTimer = 0;
    breakingTimer = 0;
    breakingCooldown = 16;
    missedLog = [];
    hudEmitAccum = 0;
    constructor() {
      super({ key: "DeskScene" });
    }
    attachAudio(audio) {
      this.audio = audio;
    }
    init() {
      this.cards = [];
      this.clogs = [];
      this.ambientCards = [];
      this.focusedUid = null;
      this.screen = "title";
    }
    preload() {
      this.load.image("desk_bg", "assets/backgrounds/desk_bg.png");
      this.load.image("conveyor_strip", "assets/backgrounds/conveyor_strip.png");
      this.load.image("card_podcast", "assets/sprites/card_podcast.png");
      this.load.image("card_oped", "assets/sprites/card_oped.png");
      this.load.image("card_chart", "assets/sprites/card_chart.png");
      this.load.image("rebuttal_clog", "assets/sprites/rebuttal_clog.png");
      this.load.image("scanner_gate", "assets/sprites/scanner_gate.png");
    }
    create() {
      loadState("logic_desk_highscore", 0).then((val) => {
        if (typeof val === "number" && val > this.highScore) {
          this.highScore = val;
          this.emitHud();
        }
      });
      this.deskBg = this.add.image(0, 0, "desk_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.conveyorBelt = this.add.tileSprite(0, 0, 1280, 160, "conveyor_strip").setOrigin(0.5, 0.5).setDepth(2);
      this.alertOverlay = this.add.rectangle(0, 0, 1280, 160, 16096779, 0).setOrigin(0.5, 0.5).setDepth(3);
      this.gateLaser = this.add.rectangle(0, 0, 8, 160, 3718648, 0.45).setOrigin(0.5, 0.5).setDepth(18);
      this.scannerGate = this.add.image(0, 0, "scanner_gate").setOrigin(0.5, 0.5).setAngle(90).setDepth(20);
      this.peerBeam = this.add.rectangle(0, 0, 28, 220, 1096065, 0).setOrigin(0.5, 0.5).setDepth(25);
      this.spawnAmbientCards();
      this.layoutDesk(this.scale.width, this.scale.height);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
      });
      this.emitHud();
    }
    handleResize(gameSize) {
      this.layoutDesk(gameSize.width, gameSize.height);
    }
    layoutDesk(width, height) {
      const w = Math.max(320, width);
      const h = Math.max(320, height);
      const isShort = h < 480;
      const bgTex = this.textures.get("desk_bg").getSourceImage();
      const bgScale = Math.max(w / (bgTex.width || 2048), h / (bgTex.height || 1024));
      this.deskBg.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
      const topHudReserve = isShort ? 44 : 58;
      const bottomConsoleReserve = isShort ? Math.min(204, h * 0.52) : Math.min(305, h * 0.43);
      const availH = Math.max(104, h - topHudReserve - bottomConsoleReserve);
      this.beltY = topHudReserve + availH * 0.52;
      this.beltHeight = import_phaser.default.Math.Clamp(availH * 0.72, 92, 178);
      this.beltLeft = Math.max(36, w * 0.04);
      this.gateX = w - Math.max(56, w * 0.075);
      const tileScaleY = this.beltHeight / 256;
      this.conveyorBelt.setPosition(w * 0.5, this.beltY).setSize(w, 256).setScale(1, tileScaleY);
      this.alertOverlay.setPosition(w * 0.5, this.beltY).setSize(w, this.beltHeight);
      const gateScale = this.beltHeight * 1.48 / 270;
      this.scannerGate.setPosition(this.gateX + 10, this.beltY).setScale(gateScale);
      this.gateLaser.setPosition(this.gateX - 18, this.beltY).setSize(6, this.beltHeight * 0.86);
      this.peerBeam.setPosition(w * 0.5, this.beltY).setSize(34, this.beltHeight * 1.2);
      const cardScale = this.getCardScale();
      for (const c of this.cards) {
        c.container.setScale(cardScale);
        this.positionCard(c);
      }
      for (const clog of this.clogs) {
        const clogScale = this.beltHeight * 0.52 / 256;
        clog.container.setScale(clogScale);
        clog.container.setPosition(
          import_phaser.default.Math.Linear(this.beltLeft + 80, this.gateX - 90, clog.xNorm),
          this.beltY + clog.yOffset * (this.beltHeight * 0.24)
        );
      }
      this.updateAmbientPositions();
    }
    getCardScale() {
      return import_phaser.default.Math.Clamp(this.beltHeight / 172, 0.58, 1.05);
    }
    spawnAmbientCards() {
      const keys = ["card_podcast", "card_oped", "card_chart"];
      for (let i = 0; i < 4; i++) {
        const sp = this.add.image(0, 0, keys[i % keys.length]).setDepth(6).setAlpha(0.82);
        this.ambientCards.push({
          sprite: sp,
          progress: i * 0.27,
          speed: 0.045,
          rot: (i % 2 === 0 ? 1 : -1) * 0.04
        });
      }
      this.updateAmbientPositions();
    }
    updateAmbientPositions() {
      const sc = this.beltHeight * 0.68 / 256;
      for (const ac of this.ambientCards) {
        ac.sprite.setVisible(this.screen === "title");
        ac.sprite.setScale(sc);
        ac.sprite.setRotation(ac.rot);
        ac.sprite.setPosition(
          import_phaser.default.Math.Linear(this.beltLeft - 40, this.gateX - 10, ac.progress),
          this.beltY
        );
      }
    }
    // ==================== PUBLIC GAME CONTROLS ====================
    startNewGame() {
      this.audio?.unlockAndStartBgm();
      this.clearAllEntities();
      this.shift = 1;
      this.score = 0;
      this.credibility = this.maxCredibility;
      this.streak = 0;
      this.bestStreak = 0;
      this.totalAudited = 0;
      this.totalCorrect = 0;
      this.peerCharges = 2;
      this.peerCooldown = 0;
      this.missedLog = [];
      this.lastShiftBonus = 0;
      this.refillDeck();
      this.beginShift(1);
      this.audio?.play("slide", { volume: 0.65 });
    }
    startNextShift() {
      this.audio?.unlockAndStartBgm();
      this.clearAllEntities();
      this.credibility = Math.min(this.maxCredibility, this.credibility + 15);
      this.peerCharges = Math.min(this.maxPeerCharges, this.peerCharges + 1);
      this.peerCooldown = 0;
      this.beginShift(this.shift + 1);
      this.audio?.play("peer", { volume: 0.65 });
    }
    beginShift(shiftNum) {
      this.shift = shiftNum;
      this.clearedInShift = 0;
      this.shiftTarget = 5 + shiftNum * 2;
      this.breakingTimer = 0;
      this.breakingCooldown = Math.max(10, 17 - shiftNum * 2);
      this.screen = "playing";
      this.updateAmbientPositions();
      this.spawnClaimCard(false);
      this.spawnTimer = this.getSpawnInterval() * 0.72;
      this.emitHud();
    }
    pauseGame() {
      if (this.screen === "playing") {
        this.screen = "paused";
        this.emitHud();
      }
    }
    resumeGame() {
      if (this.screen === "paused") {
        this.screen = "playing";
        this.emitHud();
      }
    }
    toggleMute() {
      const muted = this.audio ? this.audio.toggleMute() : false;
      this.emitHud();
      return muted;
    }
    focusNextCard() {
      const active = this.cards.filter((c) => c.stage === "inspect" || c.stage === "correct");
      if (active.length <= 1) return;
      active.sort((a, b) => b.progress - a.progress);
      const idx = active.findIndex((c) => c.uid === this.focusedUid);
      const next = active[(idx + 1) % active.length];
      this.setFocusedCard(next.uid);
      this.audio?.play("slide", { volume: 0.55 });
    }
    setFocusedCard(uid) {
      if (this.focusedUid === uid) return;
      this.focusedUid = uid;
      for (const c of this.cards) {
        this.redrawCardFocus(c);
      }
      this.emitHud();
    }
    tagFallacy(fallacyId) {
      if (this.screen !== "playing") return;
      const card = this.getFocusedCard();
      if (!card || card.stage !== "inspect") return;
      this.audio?.unlockAndStartBgm();
      if (card.template.fallacy === fallacyId) {
        card.stage = "correct";
        card.timeLeft = Math.min(card.maxTime, card.timeLeft + 3);
        card.stageBadge.setText("STEP 2: CORRECT").setColor("#38bdf8");
        this.redrawCardFocus(card);
        this.audio?.play("badge", { volume: 0.8 });
        this.tweens.add({
          targets: card.container,
          scaleX: this.getCardScale() * 1.09,
          scaleY: this.getCardScale() * 1.09,
          duration: 95,
          yoyo: true,
          ease: "Quad.easeOut"
        });
        this.emitFeedback({
          tone: "success",
          title: `TAGGED: ${FALLACY_MAP[fallacyId].name.toUpperCase()}`,
          detail: "Now pick the 1-sentence correction without ad hominem attacks."
        });
        this.emitHud();
      } else {
        card.wrongTagAttempts += 1;
        this.audio?.play("error", { volume: 0.8 });
        this.applyCredibilityHit(12, card.template, `Tagged as ${FALLACY_MAP[fallacyId].name}`);
        this.shakeCard(card);
        this.emitFeedback({
          tone: "error",
          title: "WRONG FALLACY TAG (-12 CREDIBILITY)",
          detail: `Not ${FALLACY_MAP[fallacyId].name}. Re-read the claim's reasoning jump.`
        });
        this.emitHud();
      }
    }
    pickCorrection(index) {
      if (this.screen !== "playing") return;
      const card = this.getFocusedCard();
      if (!card || card.stage !== "correct") return;
      const opt = card.shuffledCorrections[index];
      if (!opt) return;
      this.audio?.unlockAndStartBgm();
      this.totalAudited += 1;
      if (opt.kind === "correct") {
        this.totalCorrect += 1;
        this.streak += 1;
        if (this.streak > this.bestStreak) this.bestStreak = this.streak;
        const speedBonus = Math.round(card.timeLeft / card.maxTime * 60);
        const breakingBonus = card.isBreaking ? 100 : 0;
        const gained = 150 + Math.min(this.streak * 25, 200) + speedBonus + breakingBonus;
        this.addScore(gained);
        this.credibility = Math.min(this.maxCredibility, this.credibility + 4);
        if (this.streak > 0 && this.streak % 4 === 0 && this.peerCharges < this.maxPeerCharges) {
          this.peerCharges += 1;
        }
        this.audio?.play("stamp", { volume: 0.85 });
        this.audio?.play("success", { volume: 0.78 });
        this.stampAndRouteCard(card, "DEBUNKED!", "#10b981", true);
        this.emitFeedback({
          tone: "success",
          title: `DEBUNKED! +${gained} PTS`,
          detail: opt.feedback
        });
        this.onClaimCleared();
      } else if (opt.kind === "ad_hominem") {
        this.audio?.play("error", { volume: 0.85 });
        this.applyCredibilityHit(14, card.template, "Issued an ad hominem attack");
        this.shakeCard(card);
        this.emitFeedback({
          tone: "error",
          title: "AD HOMINEM PENALTY (-14 CREDIBILITY)",
          detail: opt.feedback
        });
      } else {
        this.audio?.play("error", { volume: 0.8 });
        this.applyCredibilityHit(10, card.template, "Selected a weak/off-target rebuttal");
        this.shakeCard(card);
        this.emitFeedback({
          tone: "warn",
          title: "WEAK REBUTTAL (-10 CREDIBILITY)",
          detail: opt.feedback
        });
      }
      this.emitHud();
    }
    usePeerReview() {
      if (this.screen !== "playing") return;
      if (this.peerCharges <= 0 || this.peerCooldown > 0) return;
      const card = this.getFocusedCard();
      if (!card || card.stage !== "inspect" && card.stage !== "correct") return;
      this.audio?.unlockAndStartBgm();
      this.peerCharges -= 1;
      this.peerCooldown = this.peerCooldownMax;
      this.totalAudited += 1;
      this.totalCorrect += 1;
      this.streak += 1;
      if (this.streak > this.bestStreak) this.bestStreak = this.streak;
      const gained = 120 + (card.isBreaking ? 80 : 0);
      this.addScore(gained);
      this.audio?.play("peer", { volume: 0.85 });
      this.audio?.play("stamp", { volume: 0.7 });
      this.peerBeam.setPosition(card.container.x, this.beltY).setAlpha(0.75);
      this.tweens.add({
        targets: this.peerBeam,
        alpha: 0,
        scaleX: 2.2,
        duration: 420,
        ease: "Cubic.easeOut",
        onComplete: () => this.peerBeam.setScale(1, 1)
      });
      const fName = FALLACY_MAP[card.template.fallacy].name;
      this.stampAndRouteCard(card, "PEER CLEARED", "#34d399", true);
      this.emitFeedback({
        tone: "peer",
        title: `PEER REVIEW: ${fName.toUpperCase()} (+${gained})`,
        detail: card.template.explanation
      });
      this.onClaimCleared();
      this.emitHud();
    }
    clearFrontClog() {
      if (this.screen !== "playing" || this.clogs.length === 0) return;
      this.hitClog(this.clogs[0]);
    }
    hitClog(clog) {
      this.audio?.unlockAndStartBgm();
      clog.hitsLeft -= 1;
      this.audio?.play("clear", { volume: 0.75 });
      this.tweens.add({
        targets: clog.container,
        angle: import_phaser.default.Math.Between(-12, 12),
        scaleX: clog.container.scaleX * 0.88,
        scaleY: clog.container.scaleY * 0.88,
        duration: 85,
        yoyo: true
      });
      if (clog.hitsLeft <= 0) {
        this.spawnPaperParticles(clog.container.x, clog.container.y, 16007006, 10);
        clog.container.destroy();
        this.clogs = this.clogs.filter((c) => c.uid !== clog.uid);
        this.addScore(35);
        this.emitFeedback({
          tone: "success",
          title: "REBUTTAL CLOG SHREDDED (+35)",
          detail: "Conveyor desk lane cleared."
        });
      } else {
        clog.label.setText(`SHRED (${clog.hitsLeft})`);
      }
      this.emitHud();
    }
    // ==================== SIMULATION LOOP ====================
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      if (dt <= 0) return;
      if (this.screen === "title") {
        this.conveyorBelt.tilePositionX -= 44 * dt;
        for (const ac of this.ambientCards) {
          ac.progress += ac.speed * dt;
          if (ac.progress > 1.08) ac.progress = -0.12;
        }
        this.updateAmbientPositions();
        return;
      }
      if (this.screen !== "playing") return;
      const clogSlow = this.clogs.length > 0 ? 0.86 : 1;
      const surgeMult = this.breakingTimer > 0 ? 1.42 : 1;
      const baseBeltSpeed = (48 + this.shift * 7) * surgeMult * clogSlow;
      this.conveyorBelt.tilePositionX -= baseBeltSpeed * dt;
      this.gateLaser.setAlpha(0.35 + 0.25 * Math.sin(this.time.now * 8e-3));
      if (this.peerCooldown > 0) {
        this.peerCooldown = Math.max(0, this.peerCooldown - dt);
      }
      if (this.breakingTimer > 0) {
        this.breakingTimer = Math.max(0, this.breakingTimer - dt);
        this.alertOverlay.setAlpha(0.08 + 0.06 * Math.sin(this.time.now * 0.015));
      } else {
        this.alertOverlay.setAlpha(0);
        this.breakingCooldown -= dt;
        if (this.breakingCooldown <= 0 && this.clearedInShift < this.shiftTarget - 1) {
          this.triggerBreakingStory();
        }
      }
      this.spawnTimer -= dt;
      const activeCount = this.cards.filter(
        (c) => c.stage === "inspect" || c.stage === "correct"
      ).length;
      const maxConcurrent = Math.min(4, 2 + Math.floor(this.shift / 2));
      if (this.spawnTimer <= 0 && activeCount < maxConcurrent || activeCount === 0) {
        this.spawnClaimCard(false);
        this.spawnTimer = this.getSpawnInterval();
      }
      const clogDrainMult = 1 + this.clogs.length * 0.14;
      const speedRate = surgeMult * clogDrainMult;
      for (const card of [...this.cards]) {
        if (card.stage !== "inspect" && card.stage !== "correct") continue;
        card.timeLeft -= dt * speedRate;
        card.progress = import_phaser.default.Math.Clamp(1 - card.timeLeft / card.maxTime, 0, 1);
        this.positionCard(card);
        this.redrawCardTimer(card);
        if (card.timeLeft <= 0) {
          this.expireCard(card);
        }
      }
      this.ensureFocus();
      this.hudEmitAccum += dt;
      if (this.hudEmitAccum >= 0.066) {
        this.hudEmitAccum = 0;
        this.emitHud();
      }
    }
    triggerBreakingStory() {
      this.breakingTimer = 10.5;
      this.breakingCooldown = Math.max(16, 25 - this.shift * 2);
      this.audio?.play("alert", { volume: 0.78 });
      this.spawnClaimCard(true);
      this.emitFeedback({
        tone: "warn",
        title: "BREAKING STORY SURGE!",
        detail: "Priority viral claim incoming \u2014 conveyor accelerated for +100 bonus!"
      });
      this.emitHud();
    }
    getSpawnInterval() {
      return Math.max(4.8, 9.5 - this.shift * 0.9);
    }
    getCardDuration(isBreaking) {
      const base = Math.max(15.5, 25.5 - (this.shift - 1) * 1.8);
      return isBreaking ? base * 0.85 : base;
    }
    refillDeck() {
      this.deck = import_phaser.default.Utils.Array.Shuffle([...CLAIM_BANK]);
    }
    drawTemplate() {
      if (this.deck.length === 0) this.refillDeck();
      return this.deck.pop();
    }
    spawnClaimCard(isBreaking) {
      const template = this.drawTemplate();
      const uid = this.nextUid++;
      const maxTime = this.getCardDuration(isBreaking);
      const shuffledCorrections = import_phaser.default.Utils.Array.Shuffle([...template.corrections]);
      const textureKey = template.mediaType === "podcast" ? "card_podcast" : template.mediaType === "oped" ? "card_oped" : "card_chart";
      const container = this.add.container(this.beltLeft, this.beltY).setDepth(10);
      const cardScale = this.getCardScale();
      const shadow = this.add.rectangle(6, 7, 134, 152, 593174, 0.42).setOrigin(0.5, 0.5);
      const cardSprite = this.add.image(0, 0, textureKey).setScale(0.62);
      const focusFrame = this.add.graphics();
      const timerFill = this.add.graphics();
      const pillBg = this.add.rectangle(0, -58, 128, 18, isBreaking ? 11817737 : 988970, 0.92).setOrigin(0.5, 0.5);
      const sourceText = this.add.text(0, -58, template.source.toUpperCase(), {
        fontFamily: "SpaceMono, monospace",
        fontSize: "8.5px",
        color: isBreaking ? "#fef08a" : "#94a3b8"
      }).setOrigin(0.5, 0.5);
      if (sourceText.width > 120) {
        sourceText.setScale(120 / sourceText.width);
      }
      const headBg = this.add.rectangle(0, 32, 126, 34, 988970, 0.88).setOrigin(0.5, 0.5);
      const headlineText = this.add.text(0, 32, template.headline, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#f8fafc",
        align: "center",
        wordWrap: { width: 118 }
      }).setOrigin(0.5, 0.5);
      const stageBadge = this.add.text(0, 58, "TAG FALLACY", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "9px",
        color: "#fbbf24",
        backgroundColor: "#0f172a",
        padding: { x: 5, y: 2 }
      }).setOrigin(0.5, 0.5);
      container.add([shadow, cardSprite, pillBg, sourceText, headBg, headlineText, stageBadge, timerFill, focusFrame]);
      let breakingTag;
      if (isBreaking) {
        breakingTag = this.add.text(0, -76, "BREAKING +100", {
          fontFamily: "SpaceMono, monospace",
          fontSize: "9px",
          color: "#0f172a",
          backgroundColor: "#facc15",
          padding: { x: 5, y: 2 }
        }).setOrigin(0.5, 0.5);
        container.add(breakingTag);
      }
      container.setScale(cardScale);
      container.setSize(142, 166);
      container.setInteractive({ useHandCursor: true });
      container.on("pointerdown", () => {
        this.audio?.unlockAndStartBgm();
        this.setFocusedCard(uid);
        this.audio?.play("slide", { volume: 0.55 });
      });
      const laneOffset = isBreaking ? -0.14 : uid % 2 === 0 ? 0.06 : -0.06;
      const entity = {
        uid,
        template,
        stage: "inspect",
        progress: 0,
        timeLeft: maxTime,
        maxTime,
        isBreaking,
        laneOffset,
        shuffledCorrections,
        wrongTagAttempts: 0,
        container,
        cardSprite,
        focusFrame,
        timerFill,
        stageBadge,
        headlineText,
        sourceText,
        breakingTag
      };
      this.cards.push(entity);
      this.positionCard(entity);
      this.redrawCardTimer(entity);
      if (this.focusedUid === null) {
        this.focusedUid = uid;
      }
      this.redrawCardFocus(entity);
      container.setAlpha(0);
      this.tweens.add({
        targets: container,
        alpha: 1,
        duration: 220,
        ease: "Quad.easeOut"
      });
    }
    positionCard(card) {
      const x = import_phaser.default.Math.Linear(this.beltLeft + 24, this.gateX - 54, card.progress);
      const y = this.beltY + card.laneOffset * (this.beltHeight * 0.45);
      card.container.setPosition(x, y);
      card.container.setDepth(card.uid === this.focusedUid ? 15 : 10 + Math.round(card.progress * 3));
    }
    redrawCardFocus(card) {
      card.focusFrame.clear();
      const isFocused = card.uid === this.focusedUid && (card.stage === "inspect" || card.stage === "correct");
      if (!isFocused) return;
      const color = card.stage === "correct" ? 3718648 : 16436245;
      card.focusFrame.lineStyle(3.5, color, 0.95);
      card.focusFrame.strokeRoundedRect(-72, -82, 144, 164, 8);
    }
    redrawCardTimer(card) {
      card.timerFill.clear();
      const ratio = import_phaser.default.Math.Clamp(card.timeLeft / card.maxTime, 0, 1);
      const barW = 120;
      const barX = -barW / 2;
      const barY = 72;
      card.timerFill.fillStyle(988970, 0.9);
      card.timerFill.fillRoundedRect(barX - 1, barY - 1, barW + 2, 8, 3);
      const col = ratio > 0.45 ? 1096065 : ratio > 0.22 ? 16096779 : 16007006;
      card.timerFill.fillStyle(col, 1);
      card.timerFill.fillRoundedRect(barX, barY, Math.max(2, barW * ratio), 6, 2);
    }
    expireCard(card) {
      card.stage = "failed";
      this.totalAudited += 1;
      this.audio?.play("error", { volume: 0.88 });
      this.applyCredibilityHit(18, card.template, "Claim reached broadcast gate unverified");
      this.stampAndRouteCard(card, "EXPIRED!", "#f43f5e", false);
      this.emitFeedback({
        tone: "error",
        title: "CLAIM SLIPPED PAST GATE (-18 CREDIBILITY)",
        detail: `Missed ${FALLACY_MAP[card.template.fallacy].name}: ${card.template.headline}`
      });
      this.emitHud();
    }
    stampAndRouteCard(card, stampLabel, colorHex, success) {
      card.stage = success ? "clearing" : "failed";
      card.focusFrame.clear();
      const colorNum = import_phaser.default.Display.Color.HexStringToColor(colorHex).color;
      const stamp = this.add.text(0, -6, stampLabel, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "18px",
        fontStyle: "bold",
        color: colorHex,
        backgroundColor: "#0b1120",
        padding: { x: 8, y: 4 }
      }).setOrigin(0.5, 0.5).setAngle(import_phaser.default.Math.Between(-14, -6)).setScale(2.1);
      const border = this.add.graphics();
      border.lineStyle(3, colorNum, 1);
      const bw = stamp.width + 8;
      const bh = stamp.height + 6;
      border.strokeRoundedRect(-bw / 2, -6 - bh / 2, bw, bh, 4);
      border.setAngle(stamp.angle).setScale(2.1);
      card.container.add([border, stamp]);
      card.container.setDepth(17);
      this.tweens.add({
        targets: [stamp, border],
        scaleX: 1,
        scaleY: 1,
        duration: 140,
        ease: "Back.easeOut",
        onComplete: () => {
          this.spawnPaperParticles(card.container.x, card.container.y, colorNum, success ? 12 : 8);
          if (success) {
            this.gateLaser.setFillStyle(1096065, 0.9);
            this.time.delayedCall(260, () => this.gateLaser.setFillStyle(3718648, 0.45));
          }
          this.tweens.add({
            targets: card.container,
            x: this.gateX + 75,
            alpha: 0,
            duration: 360,
            ease: "Cubic.easeIn",
            onComplete: () => {
              card.container.destroy();
              this.cards = this.cards.filter((c) => c.uid !== card.uid);
              this.ensureFocus();
              this.emitHud();
            }
          });
        }
      });
      if (this.focusedUid === card.uid) {
        this.focusedUid = null;
        this.ensureFocus();
      }
    }
    applyCredibilityHit(amount, template, reason) {
      this.streak = 0;
      this.credibility = Math.max(0, this.credibility - amount);
      this.missedLog.unshift({
        headline: template.headline,
        fallacy: template.fallacy,
        reason
      });
      if (this.missedLog.length > 6) this.missedLog.pop();
      this.cameras.main.shake(150, 5e-3);
      if (this.clogs.length < 3 && this.credibility > 0) {
        this.spawnRebuttalClog();
      }
      if (this.credibility <= 0) {
        this.triggerGameOver();
      }
    }
    spawnRebuttalClog() {
      const uid = this.nextUid++;
      const xNorm = import_phaser.default.Math.FloatBetween(0.26, 0.72);
      const yOffset = this.clogs.length % 2 === 0 ? -0.82 : 0.82;
      const x = import_phaser.default.Math.Linear(this.beltLeft + 80, this.gateX - 90, xNorm);
      const y = this.beltY + yOffset * (this.beltHeight * 0.24);
      const container = this.add.container(x, y).setDepth(16);
      const sprite = this.add.image(0, 0, "rebuttal_clog").setOrigin(0.5, 0.5);
      const label = this.add.text(0, 74, "SHRED (2)", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "26px",
        fontStyle: "bold",
        color: "#fef2f2",
        backgroundColor: "#dc2626",
        padding: { x: 10, y: 4 }
      }).setOrigin(0.5, 0.5);
      container.add([sprite, label]);
      const clogScale = this.beltHeight * 0.52 / 256;
      container.setScale(clogScale * 1.35);
      container.setSize(220, 220);
      container.setInteractive({ useHandCursor: true });
      const clog = {
        uid,
        hitsLeft: 2,
        maxHits: 2,
        xNorm,
        yOffset,
        container,
        sprite,
        label
      };
      container.on("pointerdown", () => this.hitClog(clog));
      this.tweens.add({
        targets: container,
        scaleX: clogScale,
        scaleY: clogScale,
        duration: 180,
        ease: "Back.easeOut"
      });
      this.clogs.push(clog);
    }
    onClaimCleared() {
      this.clearedInShift += 1;
      if (this.clearedInShift >= this.shiftTarget && this.screen === "playing") {
        const bonus = Math.round(this.credibility * 4 + this.shift * 100);
        this.lastShiftBonus = bonus;
        this.addScore(bonus);
        this.screen = "shift_clear";
        this.audio?.play("peer", { volume: 0.9 });
        this.emitHud();
      }
    }
    triggerGameOver() {
      this.screen = "gameover";
      this.persistHighScore();
      this.emitHud();
    }
    addScore(points) {
      this.score += points;
      if (this.score > this.highScore) {
        this.highScore = this.score;
        this.persistHighScore();
      }
    }
    persistHighScore() {
      saveState("logic_desk_highscore", this.highScore).catch(() => {
      });
    }
    shakeCard(card) {
      const baseX = card.container.x;
      this.tweens.add({
        targets: card.container,
        x: baseX + 8,
        duration: 50,
        yoyo: true,
        repeat: 2
      });
    }
    spawnPaperParticles(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const p = this.add.rectangle(x, y, import_phaser.default.Math.Between(5, 10), import_phaser.default.Math.Between(4, 8), color, 0.95).setDepth(26);
        const angle = import_phaser.default.Math.FloatBetween(0, Math.PI * 2);
        const dist = import_phaser.default.Math.FloatBetween(28, 76);
        this.tweens.add({
          targets: p,
          x: x + Math.cos(angle) * dist,
          y: y + Math.sin(angle) * dist,
          angle: import_phaser.default.Math.Between(-180, 180),
          alpha: 0,
          duration: import_phaser.default.Math.Between(280, 460),
          ease: "Quad.easeOut",
          onComplete: () => p.destroy()
        });
      }
    }
    ensureFocus() {
      const current = this.getFocusedCard();
      if (current && (current.stage === "inspect" || current.stage === "correct")) {
        return;
      }
      const candidates = this.cards.filter((c) => c.stage === "inspect" || c.stage === "correct");
      if (candidates.length === 0) {
        this.focusedUid = null;
        return;
      }
      candidates.sort((a, b) => b.progress - a.progress);
      this.focusedUid = candidates[0].uid;
      for (const c of this.cards) {
        this.redrawCardFocus(c);
      }
    }
    getFocusedCard() {
      if (this.focusedUid === null) return null;
      return this.cards.find((c) => c.uid === this.focusedUid) ?? null;
    }
    clearAllEntities() {
      for (const c of this.cards) c.container.destroy();
      this.cards = [];
      for (const clog of this.clogs) clog.container.destroy();
      this.clogs = [];
      this.focusedUid = null;
    }
    emitFeedback(banner) {
      this.eventsBus.emit("feedback", banner);
    }
    getHudSnapshot() {
      const fc = this.getFocusedCard();
      const focusedCard = fc ? {
        uid: fc.uid,
        template: fc.template,
        stage: fc.stage,
        progress: fc.progress,
        timeLeft: fc.timeLeft,
        maxTime: fc.maxTime,
        isBreaking: fc.isBreaking,
        shuffledCorrections: fc.shuffledCorrections,
        wrongTagAttempts: fc.wrongTagAttempts
      } : null;
      const accuracy = this.totalAudited > 0 ? Math.round(this.totalCorrect / this.totalAudited * 100) : 100;
      return {
        screen: this.screen,
        shift: this.shift,
        score: this.score,
        highScore: this.highScore,
        credibility: Math.round(this.credibility),
        maxCredibility: this.maxCredibility,
        streak: this.streak,
        bestStreak: this.bestStreak,
        clearedInShift: this.clearedInShift,
        shiftTarget: this.shiftTarget,
        totalAudited: this.totalAudited,
        totalCorrect: this.totalCorrect,
        accuracy,
        peerCharges: this.peerCharges,
        maxPeerCharges: this.maxPeerCharges,
        peerCooldown: this.peerCooldown,
        peerCooldownMax: this.peerCooldownMax,
        breakingActive: this.breakingTimer > 0,
        breakingTimer: this.breakingTimer,
        clogsCount: this.clogs.length,
        focusedCard,
        activeCardsCount: this.cards.filter(
          (c) => c.stage === "inspect" || c.stage === "correct"
        ).length,
        muted: this.audio ? this.audio.isMuted() : false,
        missedLog: [...this.missedLog],
        lastShiftBonus: this.lastShiftBonus
      };
    }
    emitHud() {
      this.eventsBus.emit("hud", this.getHudSnapshot());
    }
  };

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

  // src/audio.ts
  var TRACKS = {
    bgm: "assets/audio/bgm_newsroom.mp3",
    badge: "assets/audio/sfx_badge.wav",
    stamp: "assets/audio/sfx_stamp.wav",
    success: "assets/audio/sfx_success.wav",
    error: "assets/audio/sfx_error.wav",
    peer: "assets/audio/sfx_peer.wav",
    alert: "assets/audio/sfx_alert.wav",
    clear: "assets/audio/sfx_clear.wav",
    slide: "assets/audio/sfx_slide.wav"
  };
  var DeskAudio = class {
    manager;
    loaded = false;
    loadingPromise = null;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.32,
        sfxVolume: 0.65,
        muteStorageKey: "logic_desk_muted",
        defaultSfxMinGapMs: 35
      });
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.loadingPromise) {
        this.loadingPromise = this.manager.load(TRACKS).then(() => {
          this.loaded = true;
          if (!this.bgmStarted) {
            this.bgmStarted = true;
            this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
          }
        }).catch(() => {
        });
      } else if (this.loaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 400 });
      }
    }
    play(key, opts) {
      if (!this.loaded) return;
      this.manager.playSfx(key, {
        volume: opts?.volume ?? 0.75,
        jitter: opts?.jitter ?? 0.04
      });
    }
    toggleMute() {
      this.manager.toggleMute();
      return this.manager.isMuted();
    }
    isMuted() {
      return this.manager.isMuted();
    }
    dispose() {
      this.manager.dispose();
    }
  };

  // src/ui/DeskUI.ts
  var DeskUI = class {
    scene;
    isCoarse;
    feedbackTimeout = null;
    lastFocusedUid = null;
    lastFocusedStage = null;
    // DOM elements
    titleOverlay;
    hudTop;
    consoleBottom;
    modalOverlay;
    feedbackPill;
    // HUD counters
    elShift;
    elScore;
    elStreak;
    elAccuracy;
    elCredVal;
    elCredFill;
    elPeerBtn;
    elClogBtn;
    elMuteBtn;
    elPauseBtn;
    elBreakingBanner;
    // Dossier elements
    elMediaPill;
    elSourceName;
    elCardProgress;
    elClaimText;
    elTimerBar;
    elActionHeader;
    elBadgeGrid;
    elCorrectionList;
    elSwitchBtn;
    boundKeyDown;
    constructor(scene) {
      this.scene = scene;
      this.isCoarse = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      this.titleOverlay = document.getElementById("title-overlay");
      this.hudTop = document.getElementById("hud-top");
      this.consoleBottom = document.getElementById("desk-console");
      this.modalOverlay = document.getElementById("modal-overlay");
      this.feedbackPill = document.getElementById("feedback-pill");
      this.elShift = document.getElementById("hud-shift");
      this.elScore = document.getElementById("hud-score");
      this.elStreak = document.getElementById("hud-streak");
      this.elAccuracy = document.getElementById("hud-accuracy");
      this.elCredVal = document.getElementById("hud-cred-val");
      this.elCredFill = document.getElementById("hud-cred-fill");
      this.elPeerBtn = document.getElementById("btn-peer");
      this.elClogBtn = document.getElementById("btn-clog");
      this.elMuteBtn = document.getElementById("btn-mute");
      this.elPauseBtn = document.getElementById("btn-pause");
      this.elBreakingBanner = document.getElementById("breaking-banner");
      this.elMediaPill = document.getElementById("dossier-media");
      this.elSourceName = document.getElementById("dossier-source");
      this.elCardProgress = document.getElementById("dossier-step");
      this.elClaimText = document.getElementById("dossier-claim");
      this.elTimerBar = document.getElementById("dossier-timer-fill");
      this.elActionHeader = document.getElementById("action-header");
      this.elBadgeGrid = document.getElementById("badge-grid");
      this.elCorrectionList = document.getElementById("correction-list");
      this.elSwitchBtn = document.getElementById("btn-switch-card");
      this.buildTitleLegend();
      this.buildBadgeButtons();
      this.bindControls();
      this.boundKeyDown = (e) => this.handleKeyDown(e);
      window.addEventListener("keydown", this.boundKeyDown);
      this.scene.eventsBus.on("hud", (snap) => this.render(snap));
      this.scene.eventsBus.on("feedback", (fb) => this.showFeedback(fb));
      this.render(this.scene.getHudSnapshot());
    }
    buildTitleLegend() {
      const legend = document.getElementById("title-legend");
      if (!legend) return;
      legend.innerHTML = FALLACY_DEFS.map(
        (f) => `
      <div class="legend-chip" style="--badge-color:${f.color};--badge-glow:${f.glow}">
        <span class="legend-key">${f.key}</span>
        <div>
          <div class="legend-name">${f.name}</div>
          <div class="legend-hint">${f.hint}</div>
        </div>
      </div>`
      ).join("");
      const hintEl = document.getElementById("title-control-hint");
      if (hintEl) {
        hintEl.textContent = this.isCoarse ? "Tap cards on the conveyor, tap a Bias Badge, then pick the crisp 1-sentence correction." : "Click cards (or Tab) \u2022 Keys 1\u20136 tag fallacies \u2022 Keys 1\u20133 pick corrections \u2022 R = Peer Review";
      }
    }
    buildBadgeButtons() {
      this.elBadgeGrid.innerHTML = "";
      for (const def of FALLACY_DEFS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "bias-badge-btn";
        btn.dataset.fallacy = def.id;
        btn.style.setProperty("--badge-color", def.color);
        btn.style.setProperty("--badge-glow", def.glow);
        btn.innerHTML = `
        <span class="badge-hotkey">${def.key}</span>
        <span class="badge-copy">
          <span class="badge-name">${def.name}</span>
          <span class="badge-hint">${def.hint}</span>
        </span>
      `;
        btn.addEventListener("click", () => {
          this.scene.tagFallacy(def.id);
        });
        this.elBadgeGrid.appendChild(btn);
      }
    }
    bindControls() {
      const startBtn = document.getElementById("btn-start");
      startBtn?.addEventListener("click", () => this.scene.startNewGame());
      this.elPeerBtn.addEventListener("click", () => this.scene.usePeerReview());
      this.elClogBtn.addEventListener("click", () => this.scene.clearFrontClog());
      this.elMuteBtn.addEventListener("click", () => this.scene.toggleMute());
      this.elPauseBtn.addEventListener("click", () => {
        const snap = this.scene.getHudSnapshot();
        if (snap.screen === "playing") this.scene.pauseGame();
        else if (snap.screen === "paused") this.scene.resumeGame();
      });
      this.elSwitchBtn.addEventListener("click", () => this.scene.focusNextCard());
    }
    handleKeyDown(e) {
      const snap = this.scene.getHudSnapshot();
      if (e.key === "m" || e.key === "M") {
        this.scene.toggleMute();
        return;
      }
      if (snap.screen === "title" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        this.scene.startNewGame();
        return;
      }
      if (e.key === "Escape" || e.key === "p" || e.key === "P") {
        if (snap.screen === "playing") this.scene.pauseGame();
        else if (snap.screen === "paused") this.scene.resumeGame();
        return;
      }
      if (snap.screen !== "playing") return;
      if (e.key === "Tab") {
        e.preventDefault();
        this.scene.focusNextCard();
        return;
      }
      if (e.key === "r" || e.key === "R") {
        this.scene.usePeerReview();
        return;
      }
      if (e.key === " ") {
        if (snap.clogsCount > 0) {
          e.preventDefault();
          this.scene.clearFrontClog();
        }
        return;
      }
      const fc = snap.focusedCard;
      if (!fc) return;
      if (fc.stage === "inspect") {
        const idx = parseInt(e.key, 10) - 1;
        if (idx >= 0 && idx < FALLACY_DEFS.length) {
          this.scene.tagFallacy(FALLACY_DEFS[idx].id);
        }
      } else if (fc.stage === "correct") {
        const lower = e.key.toLowerCase();
        if (lower === "1" || lower === "a") this.scene.pickCorrection(0);
        else if (lower === "2" || lower === "b") this.scene.pickCorrection(1);
        else if (lower === "3" || lower === "c") this.scene.pickCorrection(2);
      }
    }
    showFeedback(fb) {
      if (this.feedbackTimeout !== null) {
        window.clearTimeout(this.feedbackTimeout);
      }
      this.feedbackPill.className = `feedback-pill visible tone-${fb.tone}`;
      this.feedbackPill.innerHTML = `<strong>${fb.title}</strong><span>${fb.detail}</span>`;
      this.feedbackTimeout = window.setTimeout(() => {
        this.feedbackPill.classList.remove("visible");
      }, 2800);
    }
    render(snap) {
      const isTitle = snap.screen === "title";
      const isPlaying = snap.screen === "playing";
      const isModal = snap.screen === "paused" || snap.screen === "shift_clear" || snap.screen === "gameover";
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.hudTop.classList.toggle("hidden", isTitle);
      this.consoleBottom.classList.toggle("hidden", isTitle);
      this.modalOverlay.classList.toggle("hidden", !isModal);
      this.elShift.textContent = `SHIFT ${snap.shift} (${snap.clearedInShift}/${snap.shiftTarget})`;
      this.elScore.textContent = `${snap.score.toLocaleString()}`;
      this.elStreak.textContent = `\xD7${snap.streak}`;
      this.elAccuracy.textContent = `${snap.accuracy}%`;
      this.elCredVal.textContent = `${snap.credibility}%`;
      this.elCredFill.style.width = `${snap.credibility}%`;
      this.elCredFill.dataset.level = snap.credibility > 55 ? "high" : snap.credibility > 28 ? "mid" : "low";
      const peerReady = snap.peerCharges > 0 && snap.peerCooldown <= 0 && !!snap.focusedCard;
      this.elPeerBtn.disabled = !peerReady || !isPlaying;
      const cdText = snap.peerCooldown > 0 ? ` ${Math.ceil(snap.peerCooldown)}s` : "";
      const keyHint = this.isCoarse ? "" : " [R]";
      this.elPeerBtn.textContent = `PEER REVIEW (${snap.peerCharges})${cdText}${keyHint}`;
      this.elClogBtn.classList.toggle("hidden", snap.clogsCount === 0);
      if (snap.clogsCount > 0) {
        this.elClogBtn.textContent = this.isCoarse ? `SHRED CLOG (${snap.clogsCount})` : `SHRED CLOG (${snap.clogsCount}) [SPACE]`;
      }
      this.elMuteBtn.textContent = snap.muted ? "MUTED" : "AUDIO";
      this.elPauseBtn.textContent = snap.screen === "paused" ? "RESUME" : "PAUSE";
      this.elBreakingBanner.classList.toggle("hidden", !snap.breakingActive);
      const fc = snap.focusedCard;
      this.elSwitchBtn.classList.toggle("hidden", snap.activeCardsCount <= 1);
      if (!fc) {
        this.elMediaPill.textContent = "STANDBY";
        this.elMediaPill.dataset.media = "none";
        this.elSourceName.textContent = "INCOMING QUEUE";
        this.elCardProgress.textContent = "AWAITING CLAIM";
        this.elClaimText.textContent = "Next public claim arriving on the conveyor belt...";
        this.elTimerBar.style.width = "100%";
        this.elBadgeGrid.classList.remove("hidden");
        this.elCorrectionList.classList.add("hidden");
        this.lastFocusedUid = null;
        this.lastFocusedStage = null;
      } else {
        const mediaLabel = fc.template.mediaType === "podcast" ? "PODCAST" : fc.template.mediaType === "oped" ? "OP-ED" : "DATA CHART";
        this.elMediaPill.textContent = fc.isBreaking ? `BREAKING ${mediaLabel}` : mediaLabel;
        this.elMediaPill.dataset.media = fc.template.mediaType;
        this.elSourceName.textContent = `${fc.template.source} \u2014 ${fc.template.headline}`;
        const ratio = Math.max(0, Math.min(100, fc.timeLeft / fc.maxTime * 100));
        this.elTimerBar.style.width = `${ratio}%`;
        this.elTimerBar.dataset.level = ratio > 45 ? "high" : ratio > 22 ? "mid" : "low";
        this.elClaimText.textContent = fc.template.claim;
        if (fc.stage === "inspect") {
          this.elCardProgress.textContent = "STEP 1 / 2 \u2022 TAG FALLACY";
          this.elCardProgress.dataset.step = "1";
          this.elActionHeader.textContent = this.isCoarse ? "TAP THE EXACT FALLACY OR COGNITIVE BIAS:" : "TAG THE EXACT FALLACY OR BIAS (KEYS 1\u20136):";
          this.elBadgeGrid.classList.remove("hidden");
          this.elCorrectionList.classList.add("hidden");
        } else if (fc.stage === "correct") {
          const fDef = FALLACY_MAP[fc.template.fallacy];
          this.elCardProgress.textContent = `STEP 2 / 2 \u2022 ${fDef.shortName}`;
          this.elCardProgress.dataset.step = "2";
          this.elActionHeader.textContent = this.isCoarse ? "PICK THE 1-SENTENCE CORRECTION (NO AD HOMINEM):" : "ISSUE 1-SENTENCE CORRECTION \u2014 NO AD HOMINEM (KEYS 1\u20133):";
          this.elBadgeGrid.classList.add("hidden");
          this.elCorrectionList.classList.remove("hidden");
          if (this.lastFocusedUid !== fc.uid || this.lastFocusedStage !== fc.stage) {
            this.buildCorrectionButtons(fc.shuffledCorrections);
          }
        }
        this.lastFocusedUid = fc.uid;
        this.lastFocusedStage = fc.stage;
      }
      if (isModal) {
        this.renderModal(snap);
      } else {
        this.modalOverlay.dataset.mode = "";
      }
    }
    buildCorrectionButtons(options) {
      this.elCorrectionList.innerHTML = "";
      const labels = ["1", "2", "3"];
      options.forEach((opt, i) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "correction-btn";
        btn.innerHTML = `
        <span class="corr-key">${labels[i]}</span>
        <span class="corr-text">${opt.text}</span>
      `;
        btn.addEventListener("click", () => this.scene.pickCorrection(i));
        this.elCorrectionList.appendChild(btn);
      });
    }
    renderModal(snap) {
      const modeKey = `${snap.screen}_${snap.shift}_${snap.score}`;
      if (this.modalOverlay.dataset.mode === modeKey) return;
      this.modalOverlay.dataset.mode = modeKey;
      if (snap.screen === "paused") {
        this.modalOverlay.innerHTML = `
        <div class="modal-card">
          <div class="modal-kicker">DESK PAUSED</div>
          <h2 class="modal-title">Shift ${snap.shift} on Hold</h2>
          <p class="modal-sub">Conveyor stopped. Credibility at ${snap.credibility}% \u2022 Accuracy ${snap.accuracy}%.</p>
          <div class="modal-actions">
            <button type="button" id="modal-resume" class="cta-btn primary">RESUME SHIFT</button>
            <button type="button" id="modal-restart" class="cta-btn secondary">RESTART</button>
          </div>
        </div>
      `;
        document.getElementById("modal-resume")?.addEventListener("click", () => this.scene.resumeGame());
        document.getElementById("modal-restart")?.addEventListener("click", () => this.scene.startNewGame());
        return;
      }
      if (snap.screen === "shift_clear") {
        this.modalOverlay.innerHTML = `
        <div class="modal-card">
          <div class="modal-kicker success">SHIFT ${snap.shift} COMPLETE</div>
          <h2 class="modal-title">Public Record Defended</h2>
          <div class="stat-grid">
            <div class="stat-box"><span>SCORE</span><strong>${snap.score.toLocaleString()}</strong></div>
            <div class="stat-box"><span>SHIFT BONUS</span><strong>+${snap.lastShiftBonus}</strong></div>
            <div class="stat-box"><span>ACCURACY</span><strong>${snap.accuracy}%</strong></div>
            <div class="stat-box"><span>BEST STREAK</span><strong>\xD7${snap.bestStreak}</strong></div>
          </div>
          <p class="modal-sub">+15% Credibility restored & +1 Peer Review charge ready for Shift ${snap.shift + 1}.</p>
          <div class="modal-actions">
            <button type="button" id="modal-next" class="cta-btn primary">START SHIFT ${snap.shift + 1}</button>
          </div>
        </div>
      `;
        document.getElementById("modal-next")?.addEventListener("click", () => this.scene.startNextShift());
        return;
      }
      const missedHtml = snap.missedLog.length > 0 ? `<div class="missed-list">
            <div class="missed-title">RECENT FALLACIES TO REVIEW</div>
            ${snap.missedLog.slice(0, 3).map(
        (m) => `
                <div class="missed-row">
                  <span class="missed-tag" style="color:${FALLACY_MAP[m.fallacy].color}">${FALLACY_MAP[m.fallacy].shortName}</span>
                  <span class="missed-desc">${m.headline} \u2014 ${m.reason}</span>
                </div>`
      ).join("")}
          </div>` : "";
      this.modalOverlay.innerHTML = `
      <div class="modal-card">
        <div class="modal-kicker danger">CREDIBILITY DEPLETED</div>
        <h2 class="modal-title">Desk Watchdog Report</h2>
        <div class="stat-grid">
          <div class="stat-box"><span>FINAL SCORE</span><strong>${snap.score.toLocaleString()}</strong></div>
          <div class="stat-box"><span>HIGH SCORE</span><strong>${snap.highScore.toLocaleString()}</strong></div>
          <div class="stat-box"><span>ACCURACY</span><strong>${snap.accuracy}%</strong></div>
          <div class="stat-box"><span>SHIFTS</span><strong>${snap.shift}</strong></div>
        </div>
        ${missedHtml}
        <div class="modal-actions">
          <button type="button" id="modal-replay" class="cta-btn primary">PLAY AGAIN</button>
        </div>
      </div>
    `;
      document.getElementById("modal-replay")?.addEventListener("click", () => this.scene.startNewGame());
    }
    dispose() {
      window.removeEventListener("keydown", this.boundKeyDown);
    }
  };

  // src/main.ts
  function enableTileSpriteHardwareRepeat(game) {
    const nodes = game.renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
      submitter._renderOptions.wrapFrame = !hwRepeat;
      if (hwRepeat) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const audio = new DeskAudio();
    const deskScene = new DeskScene();
    deskScene.attachAudio(audio);
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#121821",
      render: {
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        antialias: true
      },
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      callbacks: {
        postBoot: (bootedGame) => {
          enableTileSpriteHardwareRepeat(bootedGame);
          const canvas = bootedGame.canvas;
          if (canvas) {
            canvas.style.touchAction = "none";
            canvas.addEventListener("webglcontextlost", (ev) => {
              ev.preventDefault();
            });
          }
        }
      },
      scene: [deskScene]
    });
    const unlockOnce = () => {
      audio.unlockAndStartBgm();
      window.removeEventListener("pointerdown", unlockOnce);
      window.removeEventListener("keydown", unlockOnce);
    };
    window.addEventListener("pointerdown", unlockOnce, { passive: true });
    window.addEventListener("keydown", unlockOnce, { passive: true });
    const ui = new DeskUI(deskScene);
    const handle = {
      get state() {
        const snap = deskScene.getHudSnapshot();
        const mappedScreen = snap.screen === "title" ? "title" : snap.screen === "gameover" ? "gameover" : "playing";
        return {
          screen: mappedScreen,
          phase: snap.screen,
          score: snap.score,
          lives: snap.credibility,
          credibility: snap.credibility,
          shift: snap.shift,
          streak: snap.streak,
          accuracy: snap.accuracy,
          clogsCount: snap.clogsCount,
          activeCardsCount: snap.activeCardsCount,
          peerCharges: snap.peerCharges,
          player: {
            focusedCardId: snap.focusedCard?.uid ?? null,
            focusedStage: snap.focusedCard?.stage ?? null,
            focusedFallacy: snap.focusedCard?.template.fallacy ?? null
          }
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          deskScene.stepSimulation(dt);
        }
      },
      pause() {
        deskScene.pauseGame();
      },
      resume() {
        deskScene.resumeGame();
      },
      startGame() {
        deskScene.startNewGame();
      },
      tagFallacy(id) {
        deskScene.tagFallacy(id);
      },
      pickCorrection(index) {
        deskScene.pickCorrection(index);
      },
      usePeerReview() {
        deskScene.usePeerReview();
      },
      clearClog() {
        deskScene.clearFrontClog();
      }
    };
    window.game = handle;
    window.addEventListener("beforeunload", () => {
      ui.dispose();
      audio.dispose();
      game.destroy(true);
    });
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVVtOW9tRS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvc2NlbmVzL0Rlc2tTY2VuZS50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9kYXRhL2NsYWltcy50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy91aS9EZXNrVUkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IERlc2tTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0Rlc2tTY2VuZSc7XG5pbXBvcnQgeyBEZXNrQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IERlc2tVSSB9IGZyb20gJy4vdWkvRGVza1VJJztcbmltcG9ydCB0eXBlIHsgRmFsbGFjeUlkLCBHYW1lSGFuZGxlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIGFueSk/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJyk7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJyk7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAodGhpczogYW55LCBjdHg6IGFueSwgZ286IGFueSwgZWw6IGFueSkge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZi51MCA9PT0gMCAmJlxuICAgICAgZi52MCA9PT0gMSAmJlxuICAgICAgZi51MSA9PT0gMSAmJlxuICAgICAgZi52MSA9PT0gMDtcbiAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIGlmIChod1JlcGVhdCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFByb2NlZWQgZXZlbiBpZiBmb250IHJlYWRpbmVzcyByZWplY3RzXG4gICAgfVxuICB9XG5cbiAgY29uc3QgYXVkaW8gPSBuZXcgRGVza0F1ZGlvKCk7XG4gIGNvbnN0IGRlc2tTY2VuZSA9IG5ldyBEZXNrU2NlbmUoKTtcbiAgZGVza1NjZW5lLmF0dGFjaEF1ZGlvKGF1ZGlvKTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLXJvb3QnLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMTIxODIxJyxcbiAgICByZW5kZXI6IHtcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICB9LFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIGNhbGxiYWNrczoge1xuICAgICAgcG9zdEJvb3Q6IChib290ZWRHYW1lKSA9PiB7XG4gICAgICAgIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChib290ZWRHYW1lKTtcbiAgICAgICAgY29uc3QgY2FudmFzID0gYm9vdGVkR2FtZS5jYW52YXM7XG4gICAgICAgIGlmIChjYW52YXMpIHtcbiAgICAgICAgICBjYW52YXMuc3R5bGUudG91Y2hBY3Rpb24gPSAnbm9uZSc7XG4gICAgICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZXYpID0+IHtcbiAgICAgICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgfSxcbiAgICBzY2VuZTogW2Rlc2tTY2VuZV0sXG4gIH0pO1xuXG4gIC8vIFVubG9jayBhdWRpbyBvbiBmaXJzdCBwb2ludGVyIG9yIGtleSBpbnRlcmFjdGlvblxuICBjb25zdCB1bmxvY2tPbmNlID0gKCkgPT4ge1xuICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgdW5sb2NrT25jZSk7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB1bmxvY2tPbmNlKTtcbiAgfTtcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgdW5sb2NrT25jZSwgeyBwYXNzaXZlOiB0cnVlIH0pO1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9ja09uY2UsIHsgcGFzc2l2ZTogdHJ1ZSB9KTtcblxuICAvLyBCaW5kIFVJIG9uY2Ugc2NlbmUgaXMgcmVhZHlcbiAgY29uc3QgdWkgPSBuZXcgRGVza1VJKGRlc2tTY2VuZSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlXG4gIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICBjb25zdCBzbmFwID0gZGVza1NjZW5lLmdldEh1ZFNuYXBzaG90KCk7XG4gICAgICBjb25zdCBtYXBwZWRTY3JlZW46ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInID1cbiAgICAgICAgc25hcC5zY3JlZW4gPT09ICd0aXRsZSdcbiAgICAgICAgICA/ICd0aXRsZSdcbiAgICAgICAgICA6IHNuYXAuc2NyZWVuID09PSAnZ2FtZW92ZXInXG4gICAgICAgICAgICA/ICdnYW1lb3ZlcidcbiAgICAgICAgICAgIDogJ3BsYXlpbmcnO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc2NyZWVuOiBtYXBwZWRTY3JlZW4sXG4gICAgICAgIHBoYXNlOiBzbmFwLnNjcmVlbixcbiAgICAgICAgc2NvcmU6IHNuYXAuc2NvcmUsXG4gICAgICAgIGxpdmVzOiBzbmFwLmNyZWRpYmlsaXR5LFxuICAgICAgICBjcmVkaWJpbGl0eTogc25hcC5jcmVkaWJpbGl0eSxcbiAgICAgICAgc2hpZnQ6IHNuYXAuc2hpZnQsXG4gICAgICAgIHN0cmVhazogc25hcC5zdHJlYWssXG4gICAgICAgIGFjY3VyYWN5OiBzbmFwLmFjY3VyYWN5LFxuICAgICAgICBjbG9nc0NvdW50OiBzbmFwLmNsb2dzQ291bnQsXG4gICAgICAgIGFjdGl2ZUNhcmRzQ291bnQ6IHNuYXAuYWN0aXZlQ2FyZHNDb3VudCxcbiAgICAgICAgcGVlckNoYXJnZXM6IHNuYXAucGVlckNoYXJnZXMsXG4gICAgICAgIHBsYXllcjoge1xuICAgICAgICAgIGZvY3VzZWRDYXJkSWQ6IHNuYXAuZm9jdXNlZENhcmQ/LnVpZCA/PyBudWxsLFxuICAgICAgICAgIGZvY3VzZWRTdGFnZTogc25hcC5mb2N1c2VkQ2FyZD8uc3RhZ2UgPz8gbnVsbCxcbiAgICAgICAgICBmb2N1c2VkRmFsbGFjeTogc25hcC5mb2N1c2VkQ2FyZD8udGVtcGxhdGUuZmFsbGFjeSA/PyBudWxsLFxuICAgICAgICB9LFxuICAgICAgfTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIGRlc2tTY2VuZS5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIGRlc2tTY2VuZS5wYXVzZUdhbWUoKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGRlc2tTY2VuZS5yZXN1bWVHYW1lKCk7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKSB7XG4gICAgICBkZXNrU2NlbmUuc3RhcnROZXdHYW1lKCk7XG4gICAgfSxcbiAgICB0YWdGYWxsYWN5KGlkOiBGYWxsYWN5SWQpIHtcbiAgICAgIGRlc2tTY2VuZS50YWdGYWxsYWN5KGlkKTtcbiAgICB9LFxuICAgIHBpY2tDb3JyZWN0aW9uKGluZGV4OiBudW1iZXIpIHtcbiAgICAgIGRlc2tTY2VuZS5waWNrQ29ycmVjdGlvbihpbmRleCk7XG4gICAgfSxcbiAgICB1c2VQZWVyUmV2aWV3KCkge1xuICAgICAgZGVza1NjZW5lLnVzZVBlZXJSZXZpZXcoKTtcbiAgICB9LFxuICAgIGNsZWFyQ2xvZygpIHtcbiAgICAgIGRlc2tTY2VuZS5jbGVhckZyb250Q2xvZygpO1xuICAgIH0sXG4gIH07XG5cbiAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG5cbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2JlZm9yZXVubG9hZCcsICgpID0+IHtcbiAgICB1aS5kaXNwb3NlKCk7XG4gICAgYXVkaW8uZGlzcG9zZSgpO1xuICAgIGdhbWUuZGVzdHJveSh0cnVlKTtcbiAgfSk7XG59XG5cbmJvb3QoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHsgQ0xBSU1fQkFOSywgRkFMTEFDWV9NQVAgfSBmcm9tICcuLi9kYXRhL2NsYWltcyc7XG5pbXBvcnQgeyBEZXNrQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHR5cGUge1xuICBBY3RpdmVDYXJkU25hcHNob3QsXG4gIENhcmRTdGFnZSxcbiAgQ2xhaW1UZW1wbGF0ZSxcbiAgQ29ycmVjdGlvbk9wdGlvbixcbiAgRmFsbGFjeUlkLFxuICBGZWVkYmFja0Jhbm5lcixcbiAgR2FtZVNjcmVlbixcbiAgSHVkU25hcHNob3QsXG4gIE1pc3NlZEVudHJ5LFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBDb252ZXlvckNhcmRFbnRpdHkge1xuICB1aWQ6IG51bWJlcjtcbiAgdGVtcGxhdGU6IENsYWltVGVtcGxhdGU7XG4gIHN0YWdlOiBDYXJkU3RhZ2U7XG4gIHByb2dyZXNzOiBudW1iZXI7XG4gIHRpbWVMZWZ0OiBudW1iZXI7XG4gIG1heFRpbWU6IG51bWJlcjtcbiAgaXNCcmVha2luZzogYm9vbGVhbjtcbiAgbGFuZU9mZnNldDogbnVtYmVyO1xuICBzaHVmZmxlZENvcnJlY3Rpb25zOiBDb3JyZWN0aW9uT3B0aW9uW107XG4gIHdyb25nVGFnQXR0ZW1wdHM6IG51bWJlcjtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBjYXJkU3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGZvY3VzRnJhbWU6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgdGltZXJGaWxsOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHN0YWdlQmFkZ2U6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBoZWFkbGluZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBzb3VyY2VUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgYnJlYWtpbmdUYWc/OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbn1cblxuaW50ZXJmYWNlIENsb2dFbnRpdHkge1xuICB1aWQ6IG51bWJlcjtcbiAgaGl0c0xlZnQ6IG51bWJlcjtcbiAgbWF4SGl0czogbnVtYmVyO1xuICB4Tm9ybTogbnVtYmVyO1xuICB5T2Zmc2V0OiBudW1iZXI7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbn1cblxuaW50ZXJmYWNlIEFtYmllbnRDYXJkIHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByb2dyZXNzOiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIHJvdDogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgRGVza1NjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHVibGljIHJlYWRvbmx5IGV2ZW50c0J1cyA9IG5ldyBFdmVudEVtaXR0ZXIoKTtcbiAgcHJpdmF0ZSBhdWRpbyE6IERlc2tBdWRpbztcblxuICAvLyBCYWNrZ3JvdW5kICYgd29ybGQgb2JqZWN0c1xuICBwcml2YXRlIGRlc2tCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBjb252ZXlvckJlbHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBzY2FubmVyR2F0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBnYXRlTGFzZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIHBlZXJCZWFtITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBhbGVydE92ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuXG4gIC8vIExheW91dCBtZXRyaWNzXG4gIHByaXZhdGUgYmVsdFkgPSAyMjA7XG4gIHByaXZhdGUgYmVsdEhlaWdodCA9IDE2MDtcbiAgcHJpdmF0ZSBiZWx0TGVmdCA9IDQwO1xuICBwcml2YXRlIGdhdGVYID0gMTEyMDtcblxuICAvLyBHYW1lIHN0YXRlXG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBzaGlmdCA9IDE7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGhpZ2hTY29yZSA9IDA7XG4gIHByaXZhdGUgY3JlZGliaWxpdHkgPSAxMDA7XG4gIHByaXZhdGUgcmVhZG9ubHkgbWF4Q3JlZGliaWxpdHkgPSAxMDA7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBiZXN0U3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBjbGVhcmVkSW5TaGlmdCA9IDA7XG4gIHByaXZhdGUgc2hpZnRUYXJnZXQgPSA2O1xuICBwcml2YXRlIHRvdGFsQXVkaXRlZCA9IDA7XG4gIHByaXZhdGUgdG90YWxDb3JyZWN0ID0gMDtcbiAgcHJpdmF0ZSBwZWVyQ2hhcmdlcyA9IDI7XG4gIHByaXZhdGUgcmVhZG9ubHkgbWF4UGVlckNoYXJnZXMgPSAzO1xuICBwcml2YXRlIHBlZXJDb29sZG93biA9IDA7XG4gIHByaXZhdGUgcmVhZG9ubHkgcGVlckNvb2xkb3duTWF4ID0gMTQ7XG4gIHByaXZhdGUgbGFzdFNoaWZ0Qm9udXMgPSAwO1xuXG4gIC8vIFNwYXduaW5nICYgZXZlbnRzXG4gIHByaXZhdGUgbmV4dFVpZCA9IDE7XG4gIHByaXZhdGUgZGVjazogQ2xhaW1UZW1wbGF0ZVtdID0gW107XG4gIHByaXZhdGUgY2FyZHM6IENvbnZleW9yQ2FyZEVudGl0eVtdID0gW107XG4gIHByaXZhdGUgZm9jdXNlZFVpZDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgY2xvZ3M6IENsb2dFbnRpdHlbXSA9IFtdO1xuICBwcml2YXRlIGFtYmllbnRDYXJkczogQW1iaWVudENhcmRbXSA9IFtdO1xuICBwcml2YXRlIHNwYXduVGltZXIgPSAwO1xuICBwcml2YXRlIGJyZWFraW5nVGltZXIgPSAwO1xuICBwcml2YXRlIGJyZWFraW5nQ29vbGRvd24gPSAxNjtcbiAgcHJpdmF0ZSBtaXNzZWRMb2c6IE1pc3NlZEVudHJ5W10gPSBbXTtcbiAgcHJpdmF0ZSBodWRFbWl0QWNjdW0gPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnRGVza1NjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhdHRhY2hBdWRpbyhhdWRpbzogRGVza0F1ZGlvKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICB9XG5cbiAgcHVibGljIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy5jYXJkcyA9IFtdO1xuICAgIHRoaXMuY2xvZ3MgPSBbXTtcbiAgICB0aGlzLmFtYmllbnRDYXJkcyA9IFtdO1xuICAgIHRoaXMuZm9jdXNlZFVpZCA9IG51bGw7XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdkZXNrX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9kZXNrX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY29udmV5b3Jfc3RyaXAnLCAnYXNzZXRzL2JhY2tncm91bmRzL2NvbnZleW9yX3N0cmlwLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY2FyZF9wb2RjYXN0JywgJ2Fzc2V0cy9zcHJpdGVzL2NhcmRfcG9kY2FzdC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NhcmRfb3BlZCcsICdhc3NldHMvc3ByaXRlcy9jYXJkX29wZWQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjYXJkX2NoYXJ0JywgJ2Fzc2V0cy9zcHJpdGVzL2NhcmRfY2hhcnQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdyZWJ1dHRhbF9jbG9nJywgJ2Fzc2V0cy9zcHJpdGVzL3JlYnV0dGFsX2Nsb2cucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzY2FubmVyX2dhdGUnLCAnYXNzZXRzL3Nwcml0ZXMvc2Nhbm5lcl9nYXRlLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBMb2FkIHBlcnNpc3RlZCBoaWdoIHNjb3JlIHNhZmVseVxuICAgIGxvYWRTdGF0ZTxudW1iZXI+KCdsb2dpY19kZXNrX2hpZ2hzY29yZScsIDApLnRoZW4oKHZhbCkgPT4ge1xuICAgICAgaWYgKHR5cGVvZiB2YWwgPT09ICdudW1iZXInICYmIHZhbCA+IHRoaXMuaGlnaFNjb3JlKSB7XG4gICAgICAgIHRoaXMuaGlnaFNjb3JlID0gdmFsO1xuICAgICAgICB0aGlzLmVtaXRIdWQoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIEJhY2tncm91bmQgZGVza1xuICAgIHRoaXMuZGVza0JnID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2Rlc2tfYmcnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuXG4gICAgLy8gQ29udmV5b3IgYmVsdCBUaWxlU3ByaXRlICgxMDI0eDI1NiBwb3dlci1vZi10d28gc2VhbWxlc3MgaG9yaXpvbnRhbCBzdHJpcClcbiAgICB0aGlzLmNvbnZleW9yQmVsdCA9IHRoaXMuYWRkXG4gICAgICAudGlsZVNwcml0ZSgwLCAwLCAxMjgwLCAxNjAsICdjb252ZXlvcl9zdHJpcCcpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDIpO1xuXG4gICAgLy8gU3VidGxlIGJyZWFraW5nLXN0b3J5IHJlZC9hbWJlciB2aWduZXR0ZSBzdHJpcCBvdmVyIGJlbHRcbiAgICB0aGlzLmFsZXJ0T3ZlcmxheSA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDEyODAsIDE2MCwgMHhmNTllMGIsIDApXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDMpO1xuXG4gICAgLy8gR2F0ZSBvcHRpY2FsIGxhc2VyIGJlYW1cbiAgICB0aGlzLmdhdGVMYXNlciA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDgsIDE2MCwgMHgzOGJkZjgsIDAuNDUpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDE4KTtcblxuICAgIC8vIFNjYW5uZXIgZ2F0ZSBhcmNoIHJvdGF0ZWQgOTAgZGVnIHNvIHRoZSBicmFzcyBhcmNoIHN0cmFkZGxlcyB0aGUgaG9yaXpvbnRhbCBiZWx0IHZlcnRpY2FsbHlcbiAgICB0aGlzLnNjYW5uZXJHYXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnc2Nhbm5lcl9nYXRlJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0QW5nbGUoOTApXG4gICAgICAuc2V0RGVwdGgoMjApO1xuXG4gICAgLy8gUGVlciByZXZpZXcgZW1lcmFsZCBzd2VlcCBiZWFtXG4gICAgdGhpcy5wZWVyQmVhbSA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDI4LCAyMjAsIDB4MTBiOTgxLCAwKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgyNSk7XG5cbiAgICAvLyBBbWJpZW50IGRlY29yYXRpdmUgY2FyZHMgZ2xpZGluZyBzbW9vdGhseSBvbiB0aGUgdGl0bGUgc2NyZWVuXG4gICAgdGhpcy5zcGF3bkFtYmllbnRDYXJkcygpO1xuXG4gICAgdGhpcy5sYXlvdXREZXNrKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSwgdGhpcyk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSwgdGhpcyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVtaXRIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVzaXplKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKTogdm9pZCB7XG4gICAgdGhpcy5sYXlvdXREZXNrKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXREZXNrKHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IE1hdGgubWF4KDMyMCwgd2lkdGgpO1xuICAgIGNvbnN0IGggPSBNYXRoLm1heCgzMjAsIGhlaWdodCk7XG4gICAgY29uc3QgaXNTaG9ydCA9IGggPCA0ODA7XG5cbiAgICAvLyBDb3ZlciBiYWNrZ3JvdW5kIHByb3BvcnRpb25hbGx5XG4gICAgY29uc3QgYmdUZXggPSB0aGlzLnRleHR1cmVzLmdldCgnZGVza19iZycpLmdldFNvdXJjZUltYWdlKCk7XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyAoYmdUZXgud2lkdGggfHwgMjA0OCksIGggLyAoYmdUZXguaGVpZ2h0IHx8IDEwMjQpKTtcbiAgICB0aGlzLmRlc2tCZy5zZXRQb3NpdGlvbih3ICogMC41LCBoICogMC41KS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIEJlbHQgc2l0cyBpbiB0aGUgdXBwZXItbWlkZGxlIGJhbmQgc28gdGhlIGJvdHRvbSBJbnNwZWN0aW9uIENvbnNvbGUgbmV2ZXIgb2NjbHVkZXMgaXRcbiAgICBjb25zdCB0b3BIdWRSZXNlcnZlID0gaXNTaG9ydCA/IDQ0IDogNTg7XG4gICAgY29uc3QgYm90dG9tQ29uc29sZVJlc2VydmUgPSBpc1Nob3J0ID8gTWF0aC5taW4oMjA0LCBoICogMC41MikgOiBNYXRoLm1pbigzMDUsIGggKiAwLjQzKTtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgxMDQsIGggLSB0b3BIdWRSZXNlcnZlIC0gYm90dG9tQ29uc29sZVJlc2VydmUpO1xuXG4gICAgdGhpcy5iZWx0WSA9IHRvcEh1ZFJlc2VydmUgKyBhdmFpbEggKiAwLjUyO1xuICAgIHRoaXMuYmVsdEhlaWdodCA9IFBoYXNlci5NYXRoLkNsYW1wKGF2YWlsSCAqIDAuNzIsIDkyLCAxNzgpO1xuICAgIHRoaXMuYmVsdExlZnQgPSBNYXRoLm1heCgzNiwgdyAqIDAuMDQpO1xuICAgIHRoaXMuZ2F0ZVggPSB3IC0gTWF0aC5tYXgoNTYsIHcgKiAwLjA3NSk7XG5cbiAgICBjb25zdCB0aWxlU2NhbGVZID0gdGhpcy5iZWx0SGVpZ2h0IC8gMjU2O1xuICAgIHRoaXMuY29udmV5b3JCZWx0XG4gICAgICAuc2V0UG9zaXRpb24odyAqIDAuNSwgdGhpcy5iZWx0WSlcbiAgICAgIC5zZXRTaXplKHcsIDI1NilcbiAgICAgIC5zZXRTY2FsZSgxLCB0aWxlU2NhbGVZKTtcblxuICAgIHRoaXMuYWxlcnRPdmVybGF5LnNldFBvc2l0aW9uKHcgKiAwLjUsIHRoaXMuYmVsdFkpLnNldFNpemUodywgdGhpcy5iZWx0SGVpZ2h0KTtcblxuICAgIC8vIFNjYW5uZXIgZ2F0ZSBzY2FsZWQgY2xlYW5seSB0byBzdHJhZGRsZSB0aGUgYmVsdFxuICAgIGNvbnN0IGdhdGVTY2FsZSA9ICh0aGlzLmJlbHRIZWlnaHQgKiAxLjQ4KSAvIDI3MDtcbiAgICB0aGlzLnNjYW5uZXJHYXRlLnNldFBvc2l0aW9uKHRoaXMuZ2F0ZVggKyAxMCwgdGhpcy5iZWx0WSkuc2V0U2NhbGUoZ2F0ZVNjYWxlKTtcblxuICAgIHRoaXMuZ2F0ZUxhc2VyLnNldFBvc2l0aW9uKHRoaXMuZ2F0ZVggLSAxOCwgdGhpcy5iZWx0WSkuc2V0U2l6ZSg2LCB0aGlzLmJlbHRIZWlnaHQgKiAwLjg2KTtcbiAgICB0aGlzLnBlZXJCZWFtLnNldFBvc2l0aW9uKHcgKiAwLjUsIHRoaXMuYmVsdFkpLnNldFNpemUoMzQsIHRoaXMuYmVsdEhlaWdodCAqIDEuMik7XG5cbiAgICAvLyBSZXBvc2l0aW9uIGFjdGl2ZSBjYXJkcyAmIGNsb2dzXG4gICAgY29uc3QgY2FyZFNjYWxlID0gdGhpcy5nZXRDYXJkU2NhbGUoKTtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jYXJkcykge1xuICAgICAgYy5jb250YWluZXIuc2V0U2NhbGUoY2FyZFNjYWxlKTtcbiAgICAgIHRoaXMucG9zaXRpb25DYXJkKGMpO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IGNsb2cgb2YgdGhpcy5jbG9ncykge1xuICAgICAgY29uc3QgY2xvZ1NjYWxlID0gKHRoaXMuYmVsdEhlaWdodCAqIDAuNTIpIC8gMjU2O1xuICAgICAgY2xvZy5jb250YWluZXIuc2V0U2NhbGUoY2xvZ1NjYWxlKTtcbiAgICAgIGNsb2cuY29udGFpbmVyLnNldFBvc2l0aW9uKFxuICAgICAgICBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5iZWx0TGVmdCArIDgwLCB0aGlzLmdhdGVYIC0gOTAsIGNsb2cueE5vcm0pLFxuICAgICAgICB0aGlzLmJlbHRZICsgY2xvZy55T2Zmc2V0ICogKHRoaXMuYmVsdEhlaWdodCAqIDAuMjQpXG4gICAgICApO1xuICAgIH1cbiAgICB0aGlzLnVwZGF0ZUFtYmllbnRQb3NpdGlvbnMoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q2FyZFNjYWxlKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuYmVsdEhlaWdodCAvIDE3MiwgMC41OCwgMS4wNSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduQW1iaWVudENhcmRzKCk6IHZvaWQge1xuICAgIGNvbnN0IGtleXMgPSBbJ2NhcmRfcG9kY2FzdCcsICdjYXJkX29wZWQnLCAnY2FyZF9jaGFydCddO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgICBjb25zdCBzcCA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSgwLCAwLCBrZXlzW2kgJSBrZXlzLmxlbmd0aF0pXG4gICAgICAgIC5zZXREZXB0aCg2KVxuICAgICAgICAuc2V0QWxwaGEoMC44Mik7XG4gICAgICB0aGlzLmFtYmllbnRDYXJkcy5wdXNoKHtcbiAgICAgICAgc3ByaXRlOiBzcCxcbiAgICAgICAgcHJvZ3Jlc3M6IGkgKiAwLjI3LFxuICAgICAgICBzcGVlZDogMC4wNDUsXG4gICAgICAgIHJvdDogKGkgJSAyID09PSAwID8gMSA6IC0xKSAqIDAuMDQsXG4gICAgICB9KTtcbiAgICB9XG4gICAgdGhpcy51cGRhdGVBbWJpZW50UG9zaXRpb25zKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUFtYmllbnRQb3NpdGlvbnMoKTogdm9pZCB7XG4gICAgY29uc3Qgc2MgPSAodGhpcy5iZWx0SGVpZ2h0ICogMC42OCkgLyAyNTY7XG4gICAgZm9yIChjb25zdCBhYyBvZiB0aGlzLmFtYmllbnRDYXJkcykge1xuICAgICAgYWMuc3ByaXRlLnNldFZpc2libGUodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpO1xuICAgICAgYWMuc3ByaXRlLnNldFNjYWxlKHNjKTtcbiAgICAgIGFjLnNwcml0ZS5zZXRSb3RhdGlvbihhYy5yb3QpO1xuICAgICAgYWMuc3ByaXRlLnNldFBvc2l0aW9uKFxuICAgICAgICBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5iZWx0TGVmdCAtIDQwLCB0aGlzLmdhdGVYIC0gMTAsIGFjLnByb2dyZXNzKSxcbiAgICAgICAgdGhpcy5iZWx0WVxuICAgICAgKTtcbiAgICB9XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PT09PSBQVUJMSUMgR0FNRSBDT05UUk9MUyA9PT09PT09PT09PT09PT09PT09PVxuXG4gIHB1YmxpYyBzdGFydE5ld0dhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbz8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmNsZWFyQWxsRW50aXRpZXMoKTtcbiAgICB0aGlzLnNoaWZ0ID0gMTtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmNyZWRpYmlsaXR5ID0gdGhpcy5tYXhDcmVkaWJpbGl0eTtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5iZXN0U3RyZWFrID0gMDtcbiAgICB0aGlzLnRvdGFsQXVkaXRlZCA9IDA7XG4gICAgdGhpcy50b3RhbENvcnJlY3QgPSAwO1xuICAgIHRoaXMucGVlckNoYXJnZXMgPSAyO1xuICAgIHRoaXMucGVlckNvb2xkb3duID0gMDtcbiAgICB0aGlzLm1pc3NlZExvZyA9IFtdO1xuICAgIHRoaXMubGFzdFNoaWZ0Qm9udXMgPSAwO1xuICAgIHRoaXMucmVmaWxsRGVjaygpO1xuICAgIHRoaXMuYmVnaW5TaGlmdCgxKTtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5KCdzbGlkZScsIHsgdm9sdW1lOiAwLjY1IH0pO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0TmV4dFNoaWZ0KCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8/LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5jbGVhckFsbEVudGl0aWVzKCk7XG4gICAgdGhpcy5jcmVkaWJpbGl0eSA9IE1hdGgubWluKHRoaXMubWF4Q3JlZGliaWxpdHksIHRoaXMuY3JlZGliaWxpdHkgKyAxNSk7XG4gICAgdGhpcy5wZWVyQ2hhcmdlcyA9IE1hdGgubWluKHRoaXMubWF4UGVlckNoYXJnZXMsIHRoaXMucGVlckNoYXJnZXMgKyAxKTtcbiAgICB0aGlzLnBlZXJDb29sZG93biA9IDA7XG4gICAgdGhpcy5iZWdpblNoaWZ0KHRoaXMuc2hpZnQgKyAxKTtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5KCdwZWVyJywgeyB2b2x1bWU6IDAuNjUgfSk7XG4gIH1cblxuICBwcml2YXRlIGJlZ2luU2hpZnQoc2hpZnROdW06IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2hpZnQgPSBzaGlmdE51bTtcbiAgICB0aGlzLmNsZWFyZWRJblNoaWZ0ID0gMDtcbiAgICB0aGlzLnNoaWZ0VGFyZ2V0ID0gNSArIHNoaWZ0TnVtICogMjsgLy8gU2hpZnQgMTogNywgU2hpZnQgMjogOSwgU2hpZnQgMzogMTEuLi5cbiAgICB0aGlzLmJyZWFraW5nVGltZXIgPSAwO1xuICAgIHRoaXMuYnJlYWtpbmdDb29sZG93biA9IE1hdGgubWF4KDEwLCAxNyAtIHNoaWZ0TnVtICogMik7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy51cGRhdGVBbWJpZW50UG9zaXRpb25zKCk7XG5cbiAgICAvLyBJbW1lZGlhdGVseSBzcGF3biBmaXJzdCBjYXJkIHNvIGdhbWVwbGF5IHN0YXJ0cyB3aXRoIHplcm8gZGVhZCBhaXJcbiAgICB0aGlzLnNwYXduQ2xhaW1DYXJkKGZhbHNlKTtcbiAgICB0aGlzLnNwYXduVGltZXIgPSB0aGlzLmdldFNwYXduSW50ZXJ2YWwoKSAqIDAuNzI7XG4gICAgdGhpcy5lbWl0SHVkKCk7XG4gIH1cblxuICBwdWJsaWMgcGF1c2VHYW1lKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdwYXVzZWQnO1xuICAgICAgdGhpcy5lbWl0SHVkKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlc3VtZUdhbWUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGF1c2VkJykge1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB0aGlzLmVtaXRIdWQoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8gPyB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKSA6IGZhbHNlO1xuICAgIHRoaXMuZW1pdEh1ZCgpO1xuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBmb2N1c05leHRDYXJkKCk6IHZvaWQge1xuICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuY2FyZHMuZmlsdGVyKChjKSA9PiBjLnN0YWdlID09PSAnaW5zcGVjdCcgfHwgYy5zdGFnZSA9PT0gJ2NvcnJlY3QnKTtcbiAgICBpZiAoYWN0aXZlLmxlbmd0aCA8PSAxKSByZXR1cm47XG4gICAgYWN0aXZlLnNvcnQoKGEsIGIpID0+IGIucHJvZ3Jlc3MgLSBhLnByb2dyZXNzKTtcbiAgICBjb25zdCBpZHggPSBhY3RpdmUuZmluZEluZGV4KChjKSA9PiBjLnVpZCA9PT0gdGhpcy5mb2N1c2VkVWlkKTtcbiAgICBjb25zdCBuZXh0ID0gYWN0aXZlWyhpZHggKyAxKSAlIGFjdGl2ZS5sZW5ndGhdO1xuICAgIHRoaXMuc2V0Rm9jdXNlZENhcmQobmV4dC51aWQpO1xuICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3NsaWRlJywgeyB2b2x1bWU6IDAuNTUgfSk7XG4gIH1cblxuICBwdWJsaWMgc2V0Rm9jdXNlZENhcmQodWlkOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5mb2N1c2VkVWlkID09PSB1aWQpIHJldHVybjtcbiAgICB0aGlzLmZvY3VzZWRVaWQgPSB1aWQ7XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2FyZHMpIHtcbiAgICAgIHRoaXMucmVkcmF3Q2FyZEZvY3VzKGMpO1xuICAgIH1cbiAgICB0aGlzLmVtaXRIdWQoKTtcbiAgfVxuXG4gIHB1YmxpYyB0YWdGYWxsYWN5KGZhbGxhY3lJZDogRmFsbGFjeUlkKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBjb25zdCBjYXJkID0gdGhpcy5nZXRGb2N1c2VkQ2FyZCgpO1xuICAgIGlmICghY2FyZCB8fCBjYXJkLnN0YWdlICE9PSAnaW5zcGVjdCcpIHJldHVybjtcblxuICAgIHRoaXMuYXVkaW8/LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG5cbiAgICBpZiAoY2FyZC50ZW1wbGF0ZS5mYWxsYWN5ID09PSBmYWxsYWN5SWQpIHtcbiAgICAgIC8vIENvcnJlY3QgZmFsbGFjeSB0YWchIE1vdmUgdG8gU3RlcCAyOiAxLXNlbnRlbmNlIGNvcnJlY3Rpb25cbiAgICAgIGNhcmQuc3RhZ2UgPSAnY29ycmVjdCc7XG4gICAgICBjYXJkLnRpbWVMZWZ0ID0gTWF0aC5taW4oY2FyZC5tYXhUaW1lLCBjYXJkLnRpbWVMZWZ0ICsgMy4wKTtcbiAgICAgIGNhcmQuc3RhZ2VCYWRnZS5zZXRUZXh0KCdTVEVQIDI6IENPUlJFQ1QnKS5zZXRDb2xvcignIzM4YmRmOCcpO1xuICAgICAgdGhpcy5yZWRyYXdDYXJkRm9jdXMoY2FyZCk7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5KCdiYWRnZScsIHsgdm9sdW1lOiAwLjggfSk7XG5cbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGNhcmQuY29udGFpbmVyLFxuICAgICAgICBzY2FsZVg6IHRoaXMuZ2V0Q2FyZFNjYWxlKCkgKiAxLjA5LFxuICAgICAgICBzY2FsZVk6IHRoaXMuZ2V0Q2FyZFNjYWxlKCkgKiAxLjA5LFxuICAgICAgICBkdXJhdGlvbjogOTUsXG4gICAgICAgIHlveW86IHRydWUsXG4gICAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuZW1pdEZlZWRiYWNrKHtcbiAgICAgICAgdG9uZTogJ3N1Y2Nlc3MnLFxuICAgICAgICB0aXRsZTogYFRBR0dFRDogJHtGQUxMQUNZX01BUFtmYWxsYWN5SWRdLm5hbWUudG9VcHBlckNhc2UoKX1gLFxuICAgICAgICBkZXRhaWw6ICdOb3cgcGljayB0aGUgMS1zZW50ZW5jZSBjb3JyZWN0aW9uIHdpdGhvdXQgYWQgaG9taW5lbSBhdHRhY2tzLicsXG4gICAgICB9KTtcbiAgICAgIHRoaXMuZW1pdEh1ZCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBXcm9uZyBmYWxsYWN5IHRhZ1xuICAgICAgY2FyZC53cm9uZ1RhZ0F0dGVtcHRzICs9IDE7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5KCdlcnJvcicsIHsgdm9sdW1lOiAwLjggfSk7XG4gICAgICB0aGlzLmFwcGx5Q3JlZGliaWxpdHlIaXQoMTIsIGNhcmQudGVtcGxhdGUsIGBUYWdnZWQgYXMgJHtGQUxMQUNZX01BUFtmYWxsYWN5SWRdLm5hbWV9YCk7XG4gICAgICB0aGlzLnNoYWtlQ2FyZChjYXJkKTtcbiAgICAgIHRoaXMuZW1pdEZlZWRiYWNrKHtcbiAgICAgICAgdG9uZTogJ2Vycm9yJyxcbiAgICAgICAgdGl0bGU6ICdXUk9ORyBGQUxMQUNZIFRBRyAoLTEyIENSRURJQklMSVRZKScsXG4gICAgICAgIGRldGFpbDogYE5vdCAke0ZBTExBQ1lfTUFQW2ZhbGxhY3lJZF0ubmFtZX0uIFJlLXJlYWQgdGhlIGNsYWltJ3MgcmVhc29uaW5nIGp1bXAuYCxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5lbWl0SHVkKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBpY2tDb3JyZWN0aW9uKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmdldEZvY3VzZWRDYXJkKCk7XG4gICAgaWYgKCFjYXJkIHx8IGNhcmQuc3RhZ2UgIT09ICdjb3JyZWN0JykgcmV0dXJuO1xuICAgIGNvbnN0IG9wdCA9IGNhcmQuc2h1ZmZsZWRDb3JyZWN0aW9uc1tpbmRleF07XG4gICAgaWYgKCFvcHQpIHJldHVybjtcblxuICAgIHRoaXMuYXVkaW8/LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy50b3RhbEF1ZGl0ZWQgKz0gMTtcblxuICAgIGlmIChvcHQua2luZCA9PT0gJ2NvcnJlY3QnKSB7XG4gICAgICB0aGlzLnRvdGFsQ29ycmVjdCArPSAxO1xuICAgICAgdGhpcy5zdHJlYWsgKz0gMTtcbiAgICAgIGlmICh0aGlzLnN0cmVhayA+IHRoaXMuYmVzdFN0cmVhaykgdGhpcy5iZXN0U3RyZWFrID0gdGhpcy5zdHJlYWs7XG5cbiAgICAgIGNvbnN0IHNwZWVkQm9udXMgPSBNYXRoLnJvdW5kKChjYXJkLnRpbWVMZWZ0IC8gY2FyZC5tYXhUaW1lKSAqIDYwKTtcbiAgICAgIGNvbnN0IGJyZWFraW5nQm9udXMgPSBjYXJkLmlzQnJlYWtpbmcgPyAxMDAgOiAwO1xuICAgICAgY29uc3QgZ2FpbmVkID0gMTUwICsgTWF0aC5taW4odGhpcy5zdHJlYWsgKiAyNSwgMjAwKSArIHNwZWVkQm9udXMgKyBicmVha2luZ0JvbnVzO1xuICAgICAgdGhpcy5hZGRTY29yZShnYWluZWQpO1xuXG4gICAgICB0aGlzLmNyZWRpYmlsaXR5ID0gTWF0aC5taW4odGhpcy5tYXhDcmVkaWJpbGl0eSwgdGhpcy5jcmVkaWJpbGl0eSArIDQpO1xuICAgICAgaWYgKHRoaXMuc3RyZWFrID4gMCAmJiB0aGlzLnN0cmVhayAlIDQgPT09IDAgJiYgdGhpcy5wZWVyQ2hhcmdlcyA8IHRoaXMubWF4UGVlckNoYXJnZXMpIHtcbiAgICAgICAgdGhpcy5wZWVyQ2hhcmdlcyArPSAxO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5KCdzdGFtcCcsIHsgdm9sdW1lOiAwLjg1IH0pO1xuICAgICAgdGhpcy5hdWRpbz8ucGxheSgnc3VjY2VzcycsIHsgdm9sdW1lOiAwLjc4IH0pO1xuXG4gICAgICB0aGlzLnN0YW1wQW5kUm91dGVDYXJkKGNhcmQsICdERUJVTktFRCEnLCAnIzEwYjk4MScsIHRydWUpO1xuICAgICAgdGhpcy5lbWl0RmVlZGJhY2soe1xuICAgICAgICB0b25lOiAnc3VjY2VzcycsXG4gICAgICAgIHRpdGxlOiBgREVCVU5LRUQhICske2dhaW5lZH0gUFRTYCxcbiAgICAgICAgZGV0YWlsOiBvcHQuZmVlZGJhY2ssXG4gICAgICB9KTtcbiAgICAgIHRoaXMub25DbGFpbUNsZWFyZWQoKTtcbiAgICB9IGVsc2UgaWYgKG9wdC5raW5kID09PSAnYWRfaG9taW5lbScpIHtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2Vycm9yJywgeyB2b2x1bWU6IDAuODUgfSk7XG4gICAgICB0aGlzLmFwcGx5Q3JlZGliaWxpdHlIaXQoMTQsIGNhcmQudGVtcGxhdGUsICdJc3N1ZWQgYW4gYWQgaG9taW5lbSBhdHRhY2snKTtcbiAgICAgIHRoaXMuc2hha2VDYXJkKGNhcmQpO1xuICAgICAgdGhpcy5lbWl0RmVlZGJhY2soe1xuICAgICAgICB0b25lOiAnZXJyb3InLFxuICAgICAgICB0aXRsZTogJ0FEIEhPTUlORU0gUEVOQUxUWSAoLTE0IENSRURJQklMSVRZKScsXG4gICAgICAgIGRldGFpbDogb3B0LmZlZWRiYWNrLFxuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2Vycm9yJywgeyB2b2x1bWU6IDAuOCB9KTtcbiAgICAgIHRoaXMuYXBwbHlDcmVkaWJpbGl0eUhpdCgxMCwgY2FyZC50ZW1wbGF0ZSwgJ1NlbGVjdGVkIGEgd2Vhay9vZmYtdGFyZ2V0IHJlYnV0dGFsJyk7XG4gICAgICB0aGlzLnNoYWtlQ2FyZChjYXJkKTtcbiAgICAgIHRoaXMuZW1pdEZlZWRiYWNrKHtcbiAgICAgICAgdG9uZTogJ3dhcm4nLFxuICAgICAgICB0aXRsZTogJ1dFQUsgUkVCVVRUQUwgKC0xMCBDUkVESUJJTElUWSknLFxuICAgICAgICBkZXRhaWw6IG9wdC5mZWVkYmFjayxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdEh1ZCgpO1xuICB9XG5cbiAgcHVibGljIHVzZVBlZXJSZXZpZXcoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAodGhpcy5wZWVyQ2hhcmdlcyA8PSAwIHx8IHRoaXMucGVlckNvb2xkb3duID4gMCkgcmV0dXJuO1xuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmdldEZvY3VzZWRDYXJkKCk7XG4gICAgaWYgKCFjYXJkIHx8IChjYXJkLnN0YWdlICE9PSAnaW5zcGVjdCcgJiYgY2FyZC5zdGFnZSAhPT0gJ2NvcnJlY3QnKSkgcmV0dXJuO1xuXG4gICAgdGhpcy5hdWRpbz8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLnBlZXJDaGFyZ2VzIC09IDE7XG4gICAgdGhpcy5wZWVyQ29vbGRvd24gPSB0aGlzLnBlZXJDb29sZG93bk1heDtcbiAgICB0aGlzLnRvdGFsQXVkaXRlZCArPSAxO1xuICAgIHRoaXMudG90YWxDb3JyZWN0ICs9IDE7XG4gICAgdGhpcy5zdHJlYWsgKz0gMTtcbiAgICBpZiAodGhpcy5zdHJlYWsgPiB0aGlzLmJlc3RTdHJlYWspIHRoaXMuYmVzdFN0cmVhayA9IHRoaXMuc3RyZWFrO1xuXG4gICAgY29uc3QgZ2FpbmVkID0gMTIwICsgKGNhcmQuaXNCcmVha2luZyA/IDgwIDogMCk7XG4gICAgdGhpcy5hZGRTY29yZShnYWluZWQpO1xuXG4gICAgdGhpcy5hdWRpbz8ucGxheSgncGVlcicsIHsgdm9sdW1lOiAwLjg1IH0pO1xuICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3N0YW1wJywgeyB2b2x1bWU6IDAuNyB9KTtcblxuICAgIC8vIEVtZXJhbGQgbGFzZXIgc3dlZXAgYWNyb3NzIHRoZSBjYXJkXG4gICAgdGhpcy5wZWVyQmVhbS5zZXRQb3NpdGlvbihjYXJkLmNvbnRhaW5lci54LCB0aGlzLmJlbHRZKS5zZXRBbHBoYSgwLjc1KTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5wZWVyQmVhbSxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgc2NhbGVYOiAyLjIsXG4gICAgICBkdXJhdGlvbjogNDIwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gdGhpcy5wZWVyQmVhbS5zZXRTY2FsZSgxLCAxKSxcbiAgICB9KTtcblxuICAgIGNvbnN0IGZOYW1lID0gRkFMTEFDWV9NQVBbY2FyZC50ZW1wbGF0ZS5mYWxsYWN5XS5uYW1lO1xuICAgIHRoaXMuc3RhbXBBbmRSb3V0ZUNhcmQoY2FyZCwgJ1BFRVIgQ0xFQVJFRCcsICcjMzRkMzk5JywgdHJ1ZSk7XG4gICAgdGhpcy5lbWl0RmVlZGJhY2soe1xuICAgICAgdG9uZTogJ3BlZXInLFxuICAgICAgdGl0bGU6IGBQRUVSIFJFVklFVzogJHtmTmFtZS50b1VwcGVyQ2FzZSgpfSAoKyR7Z2FpbmVkfSlgLFxuICAgICAgZGV0YWlsOiBjYXJkLnRlbXBsYXRlLmV4cGxhbmF0aW9uLFxuICAgIH0pO1xuICAgIHRoaXMub25DbGFpbUNsZWFyZWQoKTtcbiAgICB0aGlzLmVtaXRIdWQoKTtcbiAgfVxuXG4gIHB1YmxpYyBjbGVhckZyb250Q2xvZygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmNsb2dzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuICAgIHRoaXMuaGl0Q2xvZyh0aGlzLmNsb2dzWzBdKTtcbiAgfVxuXG4gIHByaXZhdGUgaGl0Q2xvZyhjbG9nOiBDbG9nRW50aXR5KTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbz8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBjbG9nLmhpdHNMZWZ0IC09IDE7XG4gICAgdGhpcy5hdWRpbz8ucGxheSgnY2xlYXInLCB7IHZvbHVtZTogMC43NSB9KTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBjbG9nLmNvbnRhaW5lcixcbiAgICAgIGFuZ2xlOiBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0xMiwgMTIpLFxuICAgICAgc2NhbGVYOiBjbG9nLmNvbnRhaW5lci5zY2FsZVggKiAwLjg4LFxuICAgICAgc2NhbGVZOiBjbG9nLmNvbnRhaW5lci5zY2FsZVkgKiAwLjg4LFxuICAgICAgZHVyYXRpb246IDg1LFxuICAgICAgeW95bzogdHJ1ZSxcbiAgICB9KTtcblxuICAgIGlmIChjbG9nLmhpdHNMZWZ0IDw9IDApIHtcbiAgICAgIHRoaXMuc3Bhd25QYXBlclBhcnRpY2xlcyhjbG9nLmNvbnRhaW5lci54LCBjbG9nLmNvbnRhaW5lci55LCAweGY0M2Y1ZSwgMTApO1xuICAgICAgY2xvZy5jb250YWluZXIuZGVzdHJveSgpO1xuICAgICAgdGhpcy5jbG9ncyA9IHRoaXMuY2xvZ3MuZmlsdGVyKChjKSA9PiBjLnVpZCAhPT0gY2xvZy51aWQpO1xuICAgICAgdGhpcy5hZGRTY29yZSgzNSk7XG4gICAgICB0aGlzLmVtaXRGZWVkYmFjayh7XG4gICAgICAgIHRvbmU6ICdzdWNjZXNzJyxcbiAgICAgICAgdGl0bGU6ICdSRUJVVFRBTCBDTE9HIFNIUkVEREVEICgrMzUpJyxcbiAgICAgICAgZGV0YWlsOiAnQ29udmV5b3IgZGVzayBsYW5lIGNsZWFyZWQuJyxcbiAgICAgIH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICBjbG9nLmxhYmVsLnNldFRleHQoYFNIUkVEICgke2Nsb2cuaGl0c0xlZnR9KWApO1xuICAgIH1cbiAgICB0aGlzLmVtaXRIdWQoKTtcbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09IFNJTVVMQVRJT04gTE9PUCA9PT09PT09PT09PT09PT09PT09PVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEsIDUwKSAvIDEwMDA7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmIChkdCA8PSAwKSByZXR1cm47XG5cbiAgICAvLyBUaXRsZSBzY3JlZW4gYW1iaWVudCBjb252ZXlvciBhbmltYXRpb25cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuY29udmV5b3JCZWx0LnRpbGVQb3NpdGlvblggLT0gNDQgKiBkdDtcbiAgICAgIGZvciAoY29uc3QgYWMgb2YgdGhpcy5hbWJpZW50Q2FyZHMpIHtcbiAgICAgICAgYWMucHJvZ3Jlc3MgKz0gYWMuc3BlZWQgKiBkdDtcbiAgICAgICAgaWYgKGFjLnByb2dyZXNzID4gMS4wOCkgYWMucHJvZ3Jlc3MgPSAtMC4xMjtcbiAgICAgIH1cbiAgICAgIHRoaXMudXBkYXRlQW1iaWVudFBvc2l0aW9ucygpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICAvLyBCZWx0IHNjcm9sbGluZyBzcGVlZCBpbmNyZWFzZXMgZHVyaW5nIEJyZWFraW5nIFN0b3J5IHN1cmdlcyBhbmQgc2xvd3Mgc2xpZ2h0bHkgaWYgY2xvZ2dlZFxuICAgIGNvbnN0IGNsb2dTbG93ID0gdGhpcy5jbG9ncy5sZW5ndGggPiAwID8gMC44NiA6IDEuMDtcbiAgICBjb25zdCBzdXJnZU11bHQgPSB0aGlzLmJyZWFraW5nVGltZXIgPiAwID8gMS40MiA6IDEuMDtcbiAgICBjb25zdCBiYXNlQmVsdFNwZWVkID0gKDQ4ICsgdGhpcy5zaGlmdCAqIDcpICogc3VyZ2VNdWx0ICogY2xvZ1Nsb3c7XG4gICAgdGhpcy5jb252ZXlvckJlbHQudGlsZVBvc2l0aW9uWCAtPSBiYXNlQmVsdFNwZWVkICogZHQ7XG5cbiAgICAvLyBQdWxzZSBnYXRlIGxhc2VyXG4gICAgdGhpcy5nYXRlTGFzZXIuc2V0QWxwaGEoMC4zNSArIDAuMjUgKiBNYXRoLnNpbih0aGlzLnRpbWUubm93ICogMC4wMDgpKTtcblxuICAgIC8vIENvb2xkb3duc1xuICAgIGlmICh0aGlzLnBlZXJDb29sZG93biA+IDApIHtcbiAgICAgIHRoaXMucGVlckNvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5wZWVyQ29vbGRvd24gLSBkdCk7XG4gICAgfVxuXG4gICAgLy8gQnJlYWtpbmcgc3RvcnkgaW50ZXJydXB0aW9uIHRpbWVyXG4gICAgaWYgKHRoaXMuYnJlYWtpbmdUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuYnJlYWtpbmdUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuYnJlYWtpbmdUaW1lciAtIGR0KTtcbiAgICAgIHRoaXMuYWxlcnRPdmVybGF5LnNldEFscGhhKDAuMDggKyAwLjA2ICogTWF0aC5zaW4odGhpcy50aW1lLm5vdyAqIDAuMDE1KSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYWxlcnRPdmVybGF5LnNldEFscGhhKDApO1xuICAgICAgdGhpcy5icmVha2luZ0Nvb2xkb3duIC09IGR0O1xuICAgICAgaWYgKHRoaXMuYnJlYWtpbmdDb29sZG93biA8PSAwICYmIHRoaXMuY2xlYXJlZEluU2hpZnQgPCB0aGlzLnNoaWZ0VGFyZ2V0IC0gMSkge1xuICAgICAgICB0aGlzLnRyaWdnZXJCcmVha2luZ1N0b3J5KCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2FyZCBzcGF3bmluZ1xuICAgIHRoaXMuc3Bhd25UaW1lciAtPSBkdDtcbiAgICBjb25zdCBhY3RpdmVDb3VudCA9IHRoaXMuY2FyZHMuZmlsdGVyKFxuICAgICAgKGMpID0+IGMuc3RhZ2UgPT09ICdpbnNwZWN0JyB8fCBjLnN0YWdlID09PSAnY29ycmVjdCdcbiAgICApLmxlbmd0aDtcbiAgICBjb25zdCBtYXhDb25jdXJyZW50ID0gTWF0aC5taW4oNCwgMiArIE1hdGguZmxvb3IodGhpcy5zaGlmdCAvIDIpKTtcblxuICAgIGlmICgodGhpcy5zcGF3blRpbWVyIDw9IDAgJiYgYWN0aXZlQ291bnQgPCBtYXhDb25jdXJyZW50KSB8fCBhY3RpdmVDb3VudCA9PT0gMCkge1xuICAgICAgdGhpcy5zcGF3bkNsYWltQ2FyZChmYWxzZSk7XG4gICAgICB0aGlzLnNwYXduVGltZXIgPSB0aGlzLmdldFNwYXduSW50ZXJ2YWwoKTtcbiAgICB9XG5cbiAgICAvLyBBZHZhbmNlIGNhcmRzIGFsb25nIGNvbnZleW9yXG4gICAgY29uc3QgY2xvZ0RyYWluTXVsdCA9IDEgKyB0aGlzLmNsb2dzLmxlbmd0aCAqIDAuMTQ7XG4gICAgY29uc3Qgc3BlZWRSYXRlID0gc3VyZ2VNdWx0ICogY2xvZ0RyYWluTXVsdDtcblxuICAgIGZvciAoY29uc3QgY2FyZCBvZiBbLi4udGhpcy5jYXJkc10pIHtcbiAgICAgIGlmIChjYXJkLnN0YWdlICE9PSAnaW5zcGVjdCcgJiYgY2FyZC5zdGFnZSAhPT0gJ2NvcnJlY3QnKSBjb250aW51ZTtcblxuICAgICAgY2FyZC50aW1lTGVmdCAtPSBkdCAqIHNwZWVkUmF0ZTtcbiAgICAgIGNhcmQucHJvZ3Jlc3MgPSBQaGFzZXIuTWF0aC5DbGFtcCgxIC0gY2FyZC50aW1lTGVmdCAvIGNhcmQubWF4VGltZSwgMCwgMSk7XG4gICAgICB0aGlzLnBvc2l0aW9uQ2FyZChjYXJkKTtcbiAgICAgIHRoaXMucmVkcmF3Q2FyZFRpbWVyKGNhcmQpO1xuXG4gICAgICBpZiAoY2FyZC50aW1lTGVmdCA8PSAwKSB7XG4gICAgICAgIHRoaXMuZXhwaXJlQ2FyZChjYXJkKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBFbnN1cmUgdmFsaWQgZm9jdXNcbiAgICB0aGlzLmVuc3VyZUZvY3VzKCk7XG5cbiAgICAvLyBUaHJvdHRsZWQgSFVEIHVwZGF0ZXMgKH4xNSBIeikgc28gdGltZXIgYmFycyBpbiBET00gc3RheSBjcmlzcCB3aXRob3V0IHNwYW1cbiAgICB0aGlzLmh1ZEVtaXRBY2N1bSArPSBkdDtcbiAgICBpZiAodGhpcy5odWRFbWl0QWNjdW0gPj0gMC4wNjYpIHtcbiAgICAgIHRoaXMuaHVkRW1pdEFjY3VtID0gMDtcbiAgICAgIHRoaXMuZW1pdEh1ZCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckJyZWFraW5nU3RvcnkoKTogdm9pZCB7XG4gICAgdGhpcy5icmVha2luZ1RpbWVyID0gMTAuNTtcbiAgICB0aGlzLmJyZWFraW5nQ29vbGRvd24gPSBNYXRoLm1heCgxNiwgMjUgLSB0aGlzLnNoaWZ0ICogMik7XG4gICAgdGhpcy5hdWRpbz8ucGxheSgnYWxlcnQnLCB7IHZvbHVtZTogMC43OCB9KTtcbiAgICB0aGlzLnNwYXduQ2xhaW1DYXJkKHRydWUpO1xuICAgIHRoaXMuZW1pdEZlZWRiYWNrKHtcbiAgICAgIHRvbmU6ICd3YXJuJyxcbiAgICAgIHRpdGxlOiAnQlJFQUtJTkcgU1RPUlkgU1VSR0UhJyxcbiAgICAgIGRldGFpbDogJ1ByaW9yaXR5IHZpcmFsIGNsYWltIGluY29taW5nIFx1MjAxNCBjb252ZXlvciBhY2NlbGVyYXRlZCBmb3IgKzEwMCBib251cyEnLFxuICAgIH0pO1xuICAgIHRoaXMuZW1pdEh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRTcGF3bkludGVydmFsKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIE1hdGgubWF4KDQuOCwgOS41IC0gdGhpcy5zaGlmdCAqIDAuOSk7XG4gIH1cblxuICBwcml2YXRlIGdldENhcmREdXJhdGlvbihpc0JyZWFraW5nOiBib29sZWFuKTogbnVtYmVyIHtcbiAgICBjb25zdCBiYXNlID0gTWF0aC5tYXgoMTUuNSwgMjUuNSAtICh0aGlzLnNoaWZ0IC0gMSkgKiAxLjgpO1xuICAgIHJldHVybiBpc0JyZWFraW5nID8gYmFzZSAqIDAuODUgOiBiYXNlO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZpbGxEZWNrKCk6IHZvaWQge1xuICAgIHRoaXMuZGVjayA9IFBoYXNlci5VdGlscy5BcnJheS5TaHVmZmxlKFsuLi5DTEFJTV9CQU5LXSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdUZW1wbGF0ZSgpOiBDbGFpbVRlbXBsYXRlIHtcbiAgICBpZiAodGhpcy5kZWNrLmxlbmd0aCA9PT0gMCkgdGhpcy5yZWZpbGxEZWNrKCk7XG4gICAgcmV0dXJuIHRoaXMuZGVjay5wb3AoKSE7XG4gIH1cblxuICBwcml2YXRlIHNwYXduQ2xhaW1DYXJkKGlzQnJlYWtpbmc6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCB0ZW1wbGF0ZSA9IHRoaXMuZHJhd1RlbXBsYXRlKCk7XG4gICAgY29uc3QgdWlkID0gdGhpcy5uZXh0VWlkKys7XG4gICAgY29uc3QgbWF4VGltZSA9IHRoaXMuZ2V0Q2FyZER1cmF0aW9uKGlzQnJlYWtpbmcpO1xuICAgIGNvbnN0IHNodWZmbGVkQ29ycmVjdGlvbnMgPSBQaGFzZXIuVXRpbHMuQXJyYXkuU2h1ZmZsZShbLi4udGVtcGxhdGUuY29ycmVjdGlvbnNdKTtcblxuICAgIGNvbnN0IHRleHR1cmVLZXkgPVxuICAgICAgdGVtcGxhdGUubWVkaWFUeXBlID09PSAncG9kY2FzdCdcbiAgICAgICAgPyAnY2FyZF9wb2RjYXN0J1xuICAgICAgICA6IHRlbXBsYXRlLm1lZGlhVHlwZSA9PT0gJ29wZWQnXG4gICAgICAgICAgPyAnY2FyZF9vcGVkJ1xuICAgICAgICAgIDogJ2NhcmRfY2hhcnQnO1xuXG4gICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKHRoaXMuYmVsdExlZnQsIHRoaXMuYmVsdFkpLnNldERlcHRoKDEwKTtcbiAgICBjb25zdCBjYXJkU2NhbGUgPSB0aGlzLmdldENhcmRTY2FsZSgpO1xuXG4gICAgLy8gU3VidGxlIGRyb3Agc2hhZG93XG4gICAgY29uc3Qgc2hhZG93ID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoNiwgNywgMTM0LCAxNTIsIDB4MDkwZDE2LCAwLjQyKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICBjb25zdCBjYXJkU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgdGV4dHVyZUtleSkuc2V0U2NhbGUoMC42Mik7XG5cbiAgICBjb25zdCBmb2N1c0ZyYW1lID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCB0aW1lckZpbGwgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgLy8gQ3Jpc3Agc291cmNlIHBpbGwgJiBoZWFkbGluZSBvbiB0aGUgcGh5c2ljYWwgY29udmV5b3IgY2FyZFxuICAgIGNvbnN0IHBpbGxCZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIC01OCwgMTI4LCAxOCwgaXNCcmVha2luZyA/IDB4YjQ1MzA5IDogMHgwZjE3MmEsIDAuOTIpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICBjb25zdCBzb3VyY2VUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC01OCwgdGVtcGxhdGUuc291cmNlLnRvVXBwZXJDYXNlKCksIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICc4LjVweCcsXG4gICAgICAgIGNvbG9yOiBpc0JyZWFraW5nID8gJyNmZWYwOGEnIDogJyM5NGEzYjgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIGlmIChzb3VyY2VUZXh0LndpZHRoID4gMTIwKSB7XG4gICAgICBzb3VyY2VUZXh0LnNldFNjYWxlKDEyMCAvIHNvdXJjZVRleHQud2lkdGgpO1xuICAgIH1cblxuICAgIGNvbnN0IGhlYWRCZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDMyLCAxMjYsIDM0LCAweDBmMTcyYSwgMC44OClcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIGNvbnN0IGhlYWRsaW5lVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAzMiwgdGVtcGxhdGUuaGVhZGxpbmUsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2Y4ZmFmYycsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IDExOCB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgY29uc3Qgc3RhZ2VCYWRnZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCA1OCwgJ1RBRyBGQUxMQUNZJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzlweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZiYmYyNCcsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMwZjE3MmEnLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDUsIHk6IDIgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIGNvbnRhaW5lci5hZGQoW3NoYWRvdywgY2FyZFNwcml0ZSwgcGlsbEJnLCBzb3VyY2VUZXh0LCBoZWFkQmcsIGhlYWRsaW5lVGV4dCwgc3RhZ2VCYWRnZSwgdGltZXJGaWxsLCBmb2N1c0ZyYW1lXSk7XG5cbiAgICBsZXQgYnJlYWtpbmdUYWc6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0IHwgdW5kZWZpbmVkO1xuICAgIGlmIChpc0JyZWFraW5nKSB7XG4gICAgICBicmVha2luZ1RhZyA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIC03NiwgJ0JSRUFLSU5HICsxMDAnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzlweCcsXG4gICAgICAgICAgY29sb3I6ICcjMGYxNzJhJyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjZmFjYzE1JyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDUsIHk6IDIgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgICBjb250YWluZXIuYWRkKGJyZWFraW5nVGFnKTtcbiAgICB9XG5cbiAgICBjb250YWluZXIuc2V0U2NhbGUoY2FyZFNjYWxlKTtcbiAgICBjb250YWluZXIuc2V0U2l6ZSgxNDIsIDE2Nik7XG4gICAgY29udGFpbmVyLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBjb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpbz8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc2V0Rm9jdXNlZENhcmQodWlkKTtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3NsaWRlJywgeyB2b2x1bWU6IDAuNTUgfSk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBsYW5lT2Zmc2V0ID0gaXNCcmVha2luZyA/IC0wLjE0IDogKHVpZCAlIDIgPT09IDAgPyAwLjA2IDogLTAuMDYpO1xuXG4gICAgY29uc3QgZW50aXR5OiBDb252ZXlvckNhcmRFbnRpdHkgPSB7XG4gICAgICB1aWQsXG4gICAgICB0ZW1wbGF0ZSxcbiAgICAgIHN0YWdlOiAnaW5zcGVjdCcsXG4gICAgICBwcm9ncmVzczogMCxcbiAgICAgIHRpbWVMZWZ0OiBtYXhUaW1lLFxuICAgICAgbWF4VGltZSxcbiAgICAgIGlzQnJlYWtpbmcsXG4gICAgICBsYW5lT2Zmc2V0LFxuICAgICAgc2h1ZmZsZWRDb3JyZWN0aW9ucyxcbiAgICAgIHdyb25nVGFnQXR0ZW1wdHM6IDAsXG4gICAgICBjb250YWluZXIsXG4gICAgICBjYXJkU3ByaXRlLFxuICAgICAgZm9jdXNGcmFtZSxcbiAgICAgIHRpbWVyRmlsbCxcbiAgICAgIHN0YWdlQmFkZ2UsXG4gICAgICBoZWFkbGluZVRleHQsXG4gICAgICBzb3VyY2VUZXh0LFxuICAgICAgYnJlYWtpbmdUYWcsXG4gICAgfTtcblxuICAgIHRoaXMuY2FyZHMucHVzaChlbnRpdHkpO1xuICAgIHRoaXMucG9zaXRpb25DYXJkKGVudGl0eSk7XG4gICAgdGhpcy5yZWRyYXdDYXJkVGltZXIoZW50aXR5KTtcblxuICAgIGlmICh0aGlzLmZvY3VzZWRVaWQgPT09IG51bGwpIHtcbiAgICAgIHRoaXMuZm9jdXNlZFVpZCA9IHVpZDtcbiAgICB9XG4gICAgdGhpcy5yZWRyYXdDYXJkRm9jdXMoZW50aXR5KTtcblxuICAgIC8vIFN1YnRsZSBwb3AtaW5cbiAgICBjb250YWluZXIuc2V0QWxwaGEoMCk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGNvbnRhaW5lcixcbiAgICAgIGFscGhhOiAxLFxuICAgICAgZHVyYXRpb246IDIyMCxcbiAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBwb3NpdGlvbkNhcmQoY2FyZDogQ29udmV5b3JDYXJkRW50aXR5KTogdm9pZCB7XG4gICAgY29uc3QgeCA9IFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLmJlbHRMZWZ0ICsgMjQsIHRoaXMuZ2F0ZVggLSA1NCwgY2FyZC5wcm9ncmVzcyk7XG4gICAgY29uc3QgeSA9IHRoaXMuYmVsdFkgKyBjYXJkLmxhbmVPZmZzZXQgKiAodGhpcy5iZWx0SGVpZ2h0ICogMC40NSk7XG4gICAgY2FyZC5jb250YWluZXIuc2V0UG9zaXRpb24oeCwgeSk7XG4gICAgY2FyZC5jb250YWluZXIuc2V0RGVwdGgoY2FyZC51aWQgPT09IHRoaXMuZm9jdXNlZFVpZCA/IDE1IDogMTAgKyBNYXRoLnJvdW5kKGNhcmQucHJvZ3Jlc3MgKiAzKSk7XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd0NhcmRGb2N1cyhjYXJkOiBDb252ZXlvckNhcmRFbnRpdHkpOiB2b2lkIHtcbiAgICBjYXJkLmZvY3VzRnJhbWUuY2xlYXIoKTtcbiAgICBjb25zdCBpc0ZvY3VzZWQgPSBjYXJkLnVpZCA9PT0gdGhpcy5mb2N1c2VkVWlkICYmIChjYXJkLnN0YWdlID09PSAnaW5zcGVjdCcgfHwgY2FyZC5zdGFnZSA9PT0gJ2NvcnJlY3QnKTtcbiAgICBpZiAoIWlzRm9jdXNlZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgY29sb3IgPSBjYXJkLnN0YWdlID09PSAnY29ycmVjdCcgPyAweDM4YmRmOCA6IDB4ZmFjYzE1O1xuICAgIGNhcmQuZm9jdXNGcmFtZS5saW5lU3R5bGUoMy41LCBjb2xvciwgMC45NSk7XG4gICAgY2FyZC5mb2N1c0ZyYW1lLnN0cm9rZVJvdW5kZWRSZWN0KC03MiwgLTgyLCAxNDQsIDE2NCwgOCk7XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd0NhcmRUaW1lcihjYXJkOiBDb252ZXlvckNhcmRFbnRpdHkpOiB2b2lkIHtcbiAgICBjYXJkLnRpbWVyRmlsbC5jbGVhcigpO1xuICAgIGNvbnN0IHJhdGlvID0gUGhhc2VyLk1hdGguQ2xhbXAoY2FyZC50aW1lTGVmdCAvIGNhcmQubWF4VGltZSwgMCwgMSk7XG4gICAgY29uc3QgYmFyVyA9IDEyMDtcbiAgICBjb25zdCBiYXJYID0gLWJhclcgLyAyO1xuICAgIGNvbnN0IGJhclkgPSA3MjtcblxuICAgIGNhcmQudGltZXJGaWxsLmZpbGxTdHlsZSgweDBmMTcyYSwgMC45KTtcbiAgICBjYXJkLnRpbWVyRmlsbC5maWxsUm91bmRlZFJlY3QoYmFyWCAtIDEsIGJhclkgLSAxLCBiYXJXICsgMiwgOCwgMyk7XG5cbiAgICBjb25zdCBjb2wgPSByYXRpbyA+IDAuNDUgPyAweDEwYjk4MSA6IHJhdGlvID4gMC4yMiA/IDB4ZjU5ZTBiIDogMHhmNDNmNWU7XG4gICAgY2FyZC50aW1lckZpbGwuZmlsbFN0eWxlKGNvbCwgMSk7XG4gICAgY2FyZC50aW1lckZpbGwuZmlsbFJvdW5kZWRSZWN0KGJhclgsIGJhclksIE1hdGgubWF4KDIsIGJhclcgKiByYXRpbyksIDYsIDIpO1xuICB9XG5cbiAgcHJpdmF0ZSBleHBpcmVDYXJkKGNhcmQ6IENvbnZleW9yQ2FyZEVudGl0eSk6IHZvaWQge1xuICAgIGNhcmQuc3RhZ2UgPSAnZmFpbGVkJztcbiAgICB0aGlzLnRvdGFsQXVkaXRlZCArPSAxO1xuICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2Vycm9yJywgeyB2b2x1bWU6IDAuODggfSk7XG4gICAgdGhpcy5hcHBseUNyZWRpYmlsaXR5SGl0KDE4LCBjYXJkLnRlbXBsYXRlLCAnQ2xhaW0gcmVhY2hlZCBicm9hZGNhc3QgZ2F0ZSB1bnZlcmlmaWVkJyk7XG4gICAgdGhpcy5zdGFtcEFuZFJvdXRlQ2FyZChjYXJkLCAnRVhQSVJFRCEnLCAnI2Y0M2Y1ZScsIGZhbHNlKTtcbiAgICB0aGlzLmVtaXRGZWVkYmFjayh7XG4gICAgICB0b25lOiAnZXJyb3InLFxuICAgICAgdGl0bGU6ICdDTEFJTSBTTElQUEVEIFBBU1QgR0FURSAoLTE4IENSRURJQklMSVRZKScsXG4gICAgICBkZXRhaWw6IGBNaXNzZWQgJHtGQUxMQUNZX01BUFtjYXJkLnRlbXBsYXRlLmZhbGxhY3ldLm5hbWV9OiAke2NhcmQudGVtcGxhdGUuaGVhZGxpbmV9YCxcbiAgICB9KTtcbiAgICB0aGlzLmVtaXRIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhbXBBbmRSb3V0ZUNhcmQoXG4gICAgY2FyZDogQ29udmV5b3JDYXJkRW50aXR5LFxuICAgIHN0YW1wTGFiZWw6IHN0cmluZyxcbiAgICBjb2xvckhleDogc3RyaW5nLFxuICAgIHN1Y2Nlc3M6IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgY2FyZC5zdGFnZSA9IHN1Y2Nlc3MgPyAnY2xlYXJpbmcnIDogJ2ZhaWxlZCc7XG4gICAgY2FyZC5mb2N1c0ZyYW1lLmNsZWFyKCk7XG5cbiAgICBjb25zdCBjb2xvck51bSA9IFBoYXNlci5EaXNwbGF5LkNvbG9yLkhleFN0cmluZ1RvQ29sb3IoY29sb3JIZXgpLmNvbG9yO1xuICAgIGNvbnN0IHN0YW1wID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC02LCBzdGFtcExhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogY29sb3JIZXgsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMwYjExMjAnLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDgsIHk6IDQgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldEFuZ2xlKFBoYXNlci5NYXRoLkJldHdlZW4oLTE0LCAtNikpXG4gICAgICAuc2V0U2NhbGUoMi4xKTtcblxuICAgIC8vIFNoYXJwIGJvcmRlciBhcm91bmQgc3RhbXBcbiAgICBjb25zdCBib3JkZXIgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGJvcmRlci5saW5lU3R5bGUoMywgY29sb3JOdW0sIDEpO1xuICAgIGNvbnN0IGJ3ID0gc3RhbXAud2lkdGggKyA4O1xuICAgIGNvbnN0IGJoID0gc3RhbXAuaGVpZ2h0ICsgNjtcbiAgICBib3JkZXIuc3Ryb2tlUm91bmRlZFJlY3QoLWJ3IC8gMiwgLTYgLSBiaCAvIDIsIGJ3LCBiaCwgNCk7XG4gICAgYm9yZGVyLnNldEFuZ2xlKHN0YW1wLmFuZ2xlKS5zZXRTY2FsZSgyLjEpO1xuXG4gICAgY2FyZC5jb250YWluZXIuYWRkKFtib3JkZXIsIHN0YW1wXSk7XG4gICAgY2FyZC5jb250YWluZXIuc2V0RGVwdGgoMTcpO1xuXG4gICAgLy8gU3RhbXAgc2xhbSB0d2VlblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBbc3RhbXAsIGJvcmRlcl0sXG4gICAgICBzY2FsZVg6IDEsXG4gICAgICBzY2FsZVk6IDEsXG4gICAgICBkdXJhdGlvbjogMTQwLFxuICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuc3Bhd25QYXBlclBhcnRpY2xlcyhjYXJkLmNvbnRhaW5lci54LCBjYXJkLmNvbnRhaW5lci55LCBjb2xvck51bSwgc3VjY2VzcyA/IDEyIDogOCk7XG4gICAgICAgIGlmIChzdWNjZXNzKSB7XG4gICAgICAgICAgdGhpcy5nYXRlTGFzZXIuc2V0RmlsbFN0eWxlKDB4MTBiOTgxLCAwLjkpO1xuICAgICAgICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCgyNjAsICgpID0+IHRoaXMuZ2F0ZUxhc2VyLnNldEZpbGxTdHlsZSgweDM4YmRmOCwgMC40NSkpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUm9ja2V0IGNhcmQgdGhyb3VnaCBzY2FubmVyIGdhdGUgYW5kIGRlc3Ryb3lcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiBjYXJkLmNvbnRhaW5lcixcbiAgICAgICAgICB4OiB0aGlzLmdhdGVYICsgNzUsXG4gICAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgICAgZHVyYXRpb246IDM2MCxcbiAgICAgICAgICBlYXNlOiAnQ3ViaWMuZWFzZUluJyxcbiAgICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgICAgICBjYXJkLmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgICAgICAgICB0aGlzLmNhcmRzID0gdGhpcy5jYXJkcy5maWx0ZXIoKGMpID0+IGMudWlkICE9PSBjYXJkLnVpZCk7XG4gICAgICAgICAgICB0aGlzLmVuc3VyZUZvY3VzKCk7XG4gICAgICAgICAgICB0aGlzLmVtaXRIdWQoKTtcbiAgICAgICAgICB9LFxuICAgICAgICB9KTtcbiAgICAgIH0sXG4gICAgfSk7XG5cbiAgICBpZiAodGhpcy5mb2N1c2VkVWlkID09PSBjYXJkLnVpZCkge1xuICAgICAgdGhpcy5mb2N1c2VkVWlkID0gbnVsbDtcbiAgICAgIHRoaXMuZW5zdXJlRm9jdXMoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFwcGx5Q3JlZGliaWxpdHlIaXQoYW1vdW50OiBudW1iZXIsIHRlbXBsYXRlOiBDbGFpbVRlbXBsYXRlLCByZWFzb246IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLmNyZWRpYmlsaXR5ID0gTWF0aC5tYXgoMCwgdGhpcy5jcmVkaWJpbGl0eSAtIGFtb3VudCk7XG4gICAgdGhpcy5taXNzZWRMb2cudW5zaGlmdCh7XG4gICAgICBoZWFkbGluZTogdGVtcGxhdGUuaGVhZGxpbmUsXG4gICAgICBmYWxsYWN5OiB0ZW1wbGF0ZS5mYWxsYWN5LFxuICAgICAgcmVhc29uLFxuICAgIH0pO1xuICAgIGlmICh0aGlzLm1pc3NlZExvZy5sZW5ndGggPiA2KSB0aGlzLm1pc3NlZExvZy5wb3AoKTtcblxuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDE1MCwgMC4wMDUpO1xuXG4gICAgLy8gSG9zdGlsZSBzb3VyY2UgcmVidXR0YWwgY2xvZ3MgdGhlIGRlc2shXG4gICAgaWYgKHRoaXMuY2xvZ3MubGVuZ3RoIDwgMyAmJiB0aGlzLmNyZWRpYmlsaXR5ID4gMCkge1xuICAgICAgdGhpcy5zcGF3blJlYnV0dGFsQ2xvZygpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmNyZWRpYmlsaXR5IDw9IDApIHtcbiAgICAgIHRoaXMudHJpZ2dlckdhbWVPdmVyKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blJlYnV0dGFsQ2xvZygpOiB2b2lkIHtcbiAgICBjb25zdCB1aWQgPSB0aGlzLm5leHRVaWQrKztcbiAgICBjb25zdCB4Tm9ybSA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLjI2LCAwLjcyKTtcbiAgICBjb25zdCB5T2Zmc2V0ID0gdGhpcy5jbG9ncy5sZW5ndGggJSAyID09PSAwID8gLTAuODIgOiAwLjgyO1xuICAgIGNvbnN0IHggPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5iZWx0TGVmdCArIDgwLCB0aGlzLmdhdGVYIC0gOTAsIHhOb3JtKTtcbiAgICBjb25zdCB5ID0gdGhpcy5iZWx0WSArIHlPZmZzZXQgKiAodGhpcy5iZWx0SGVpZ2h0ICogMC4yNCk7XG5cbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoeCwgeSkuc2V0RGVwdGgoMTYpO1xuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdyZWJ1dHRhbF9jbG9nJykuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCA3NCwgJ1NIUkVEICgyKScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcyNnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZlZjJmMicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyNkYzI2MjYnLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDEwLCB5OiA0IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICBjb250YWluZXIuYWRkKFtzcHJpdGUsIGxhYmVsXSk7XG4gICAgY29uc3QgY2xvZ1NjYWxlID0gKHRoaXMuYmVsdEhlaWdodCAqIDAuNTIpIC8gMjU2O1xuICAgIGNvbnRhaW5lci5zZXRTY2FsZShjbG9nU2NhbGUgKiAxLjM1KTtcbiAgICBjb250YWluZXIuc2V0U2l6ZSgyMjAsIDIyMCk7XG4gICAgY29udGFpbmVyLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgIGNvbnN0IGNsb2c6IENsb2dFbnRpdHkgPSB7XG4gICAgICB1aWQsXG4gICAgICBoaXRzTGVmdDogMixcbiAgICAgIG1heEhpdHM6IDIsXG4gICAgICB4Tm9ybSxcbiAgICAgIHlPZmZzZXQsXG4gICAgICBjb250YWluZXIsXG4gICAgICBzcHJpdGUsXG4gICAgICBsYWJlbCxcbiAgICB9O1xuXG4gICAgY29udGFpbmVyLm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMuaGl0Q2xvZyhjbG9nKSk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogY29udGFpbmVyLFxuICAgICAgc2NhbGVYOiBjbG9nU2NhbGUsXG4gICAgICBzY2FsZVk6IGNsb2dTY2FsZSxcbiAgICAgIGR1cmF0aW9uOiAxODAsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICB9KTtcblxuICAgIHRoaXMuY2xvZ3MucHVzaChjbG9nKTtcbiAgfVxuXG4gIHByaXZhdGUgb25DbGFpbUNsZWFyZWQoKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhcmVkSW5TaGlmdCArPSAxO1xuICAgIGlmICh0aGlzLmNsZWFyZWRJblNoaWZ0ID49IHRoaXMuc2hpZnRUYXJnZXQgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgY29uc3QgYm9udXMgPSBNYXRoLnJvdW5kKHRoaXMuY3JlZGliaWxpdHkgKiA0ICsgdGhpcy5zaGlmdCAqIDEwMCk7XG4gICAgICB0aGlzLmxhc3RTaGlmdEJvbnVzID0gYm9udXM7XG4gICAgICB0aGlzLmFkZFNjb3JlKGJvbnVzKTtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3NoaWZ0X2NsZWFyJztcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3BlZXInLCB7IHZvbHVtZTogMC45IH0pO1xuICAgICAgdGhpcy5lbWl0SHVkKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyR2FtZU92ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMucGVyc2lzdEhpZ2hTY29yZSgpO1xuICAgIHRoaXMuZW1pdEh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZGRTY29yZShwb2ludHM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2NvcmUgKz0gcG9pbnRzO1xuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5oaWdoU2NvcmUpIHtcbiAgICAgIHRoaXMuaGlnaFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICAgIHRoaXMucGVyc2lzdEhpZ2hTY29yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGVyc2lzdEhpZ2hTY29yZSgpOiB2b2lkIHtcbiAgICBzYXZlU3RhdGUoJ2xvZ2ljX2Rlc2tfaGlnaHNjb3JlJywgdGhpcy5oaWdoU2NvcmUpLmNhdGNoKCgpID0+IHt9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2hha2VDYXJkKGNhcmQ6IENvbnZleW9yQ2FyZEVudGl0eSk6IHZvaWQge1xuICAgIGNvbnN0IGJhc2VYID0gY2FyZC5jb250YWluZXIueDtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogY2FyZC5jb250YWluZXIsXG4gICAgICB4OiBiYXNlWCArIDgsXG4gICAgICBkdXJhdGlvbjogNTAsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgICAgcmVwZWF0OiAyLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blBhcGVyUGFydGljbGVzKHg6IG51bWJlciwgeTogbnVtYmVyLCBjb2xvcjogbnVtYmVyLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5hZGRcbiAgICAgICAgLnJlY3RhbmdsZSh4LCB5LCBQaGFzZXIuTWF0aC5CZXR3ZWVuKDUsIDEwKSwgUGhhc2VyLk1hdGguQmV0d2Vlbig0LCA4KSwgY29sb3IsIDAuOTUpXG4gICAgICAgIC5zZXREZXB0aCgyNik7XG4gICAgICBjb25zdCBhbmdsZSA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLCBNYXRoLlBJICogMik7XG4gICAgICBjb25zdCBkaXN0ID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDI4LCA3Nik7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBwLFxuICAgICAgICB4OiB4ICsgTWF0aC5jb3MoYW5nbGUpICogZGlzdCxcbiAgICAgICAgeTogeSArIE1hdGguc2luKGFuZ2xlKSAqIGRpc3QsXG4gICAgICAgIGFuZ2xlOiBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0xODAsIDE4MCksXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBkdXJhdGlvbjogUGhhc2VyLk1hdGguQmV0d2VlbigyODAsIDQ2MCksXG4gICAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBwLmRlc3Ryb3koKSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZW5zdXJlRm9jdXMoKTogdm9pZCB7XG4gICAgY29uc3QgY3VycmVudCA9IHRoaXMuZ2V0Rm9jdXNlZENhcmQoKTtcbiAgICBpZiAoY3VycmVudCAmJiAoY3VycmVudC5zdGFnZSA9PT0gJ2luc3BlY3QnIHx8IGN1cnJlbnQuc3RhZ2UgPT09ICdjb3JyZWN0JykpIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgY2FuZGlkYXRlcyA9IHRoaXMuY2FyZHMuZmlsdGVyKChjKSA9PiBjLnN0YWdlID09PSAnaW5zcGVjdCcgfHwgYy5zdGFnZSA9PT0gJ2NvcnJlY3QnKTtcbiAgICBpZiAoY2FuZGlkYXRlcy5sZW5ndGggPT09IDApIHtcbiAgICAgIHRoaXMuZm9jdXNlZFVpZCA9IG51bGw7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNhbmRpZGF0ZXMuc29ydCgoYSwgYikgPT4gYi5wcm9ncmVzcyAtIGEucHJvZ3Jlc3MpO1xuICAgIHRoaXMuZm9jdXNlZFVpZCA9IGNhbmRpZGF0ZXNbMF0udWlkO1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNhcmRzKSB7XG4gICAgICB0aGlzLnJlZHJhd0NhcmRGb2N1cyhjKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldEZvY3VzZWRDYXJkKCk6IENvbnZleW9yQ2FyZEVudGl0eSB8IG51bGwge1xuICAgIGlmICh0aGlzLmZvY3VzZWRVaWQgPT09IG51bGwpIHJldHVybiBudWxsO1xuICAgIHJldHVybiB0aGlzLmNhcmRzLmZpbmQoKGMpID0+IGMudWlkID09PSB0aGlzLmZvY3VzZWRVaWQpID8/IG51bGw7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyQWxsRW50aXRpZXMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2FyZHMpIGMuY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICB0aGlzLmNhcmRzID0gW107XG4gICAgZm9yIChjb25zdCBjbG9nIG9mIHRoaXMuY2xvZ3MpIGNsb2cuY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICB0aGlzLmNsb2dzID0gW107XG4gICAgdGhpcy5mb2N1c2VkVWlkID0gbnVsbDtcbiAgfVxuXG4gIHByaXZhdGUgZW1pdEZlZWRiYWNrKGJhbm5lcjogRmVlZGJhY2tCYW5uZXIpOiB2b2lkIHtcbiAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCdmZWVkYmFjaycsIGJhbm5lcik7XG4gIH1cblxuICBwdWJsaWMgZ2V0SHVkU25hcHNob3QoKTogSHVkU25hcHNob3Qge1xuICAgIGNvbnN0IGZjID0gdGhpcy5nZXRGb2N1c2VkQ2FyZCgpO1xuICAgIGNvbnN0IGZvY3VzZWRDYXJkOiBBY3RpdmVDYXJkU25hcHNob3QgfCBudWxsID0gZmNcbiAgICAgID8ge1xuICAgICAgICAgIHVpZDogZmMudWlkLFxuICAgICAgICAgIHRlbXBsYXRlOiBmYy50ZW1wbGF0ZSxcbiAgICAgICAgICBzdGFnZTogZmMuc3RhZ2UsXG4gICAgICAgICAgcHJvZ3Jlc3M6IGZjLnByb2dyZXNzLFxuICAgICAgICAgIHRpbWVMZWZ0OiBmYy50aW1lTGVmdCxcbiAgICAgICAgICBtYXhUaW1lOiBmYy5tYXhUaW1lLFxuICAgICAgICAgIGlzQnJlYWtpbmc6IGZjLmlzQnJlYWtpbmcsXG4gICAgICAgICAgc2h1ZmZsZWRDb3JyZWN0aW9uczogZmMuc2h1ZmZsZWRDb3JyZWN0aW9ucyxcbiAgICAgICAgICB3cm9uZ1RhZ0F0dGVtcHRzOiBmYy53cm9uZ1RhZ0F0dGVtcHRzLFxuICAgICAgICB9XG4gICAgICA6IG51bGw7XG5cbiAgICBjb25zdCBhY2N1cmFjeSA9XG4gICAgICB0aGlzLnRvdGFsQXVkaXRlZCA+IDAgPyBNYXRoLnJvdW5kKCh0aGlzLnRvdGFsQ29ycmVjdCAvIHRoaXMudG90YWxBdWRpdGVkKSAqIDEwMCkgOiAxMDA7XG5cbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNoaWZ0OiB0aGlzLnNoaWZ0LFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBoaWdoU2NvcmU6IHRoaXMuaGlnaFNjb3JlLFxuICAgICAgY3JlZGliaWxpdHk6IE1hdGgucm91bmQodGhpcy5jcmVkaWJpbGl0eSksXG4gICAgICBtYXhDcmVkaWJpbGl0eTogdGhpcy5tYXhDcmVkaWJpbGl0eSxcbiAgICAgIHN0cmVhazogdGhpcy5zdHJlYWssXG4gICAgICBiZXN0U3RyZWFrOiB0aGlzLmJlc3RTdHJlYWssXG4gICAgICBjbGVhcmVkSW5TaGlmdDogdGhpcy5jbGVhcmVkSW5TaGlmdCxcbiAgICAgIHNoaWZ0VGFyZ2V0OiB0aGlzLnNoaWZ0VGFyZ2V0LFxuICAgICAgdG90YWxBdWRpdGVkOiB0aGlzLnRvdGFsQXVkaXRlZCxcbiAgICAgIHRvdGFsQ29ycmVjdDogdGhpcy50b3RhbENvcnJlY3QsXG4gICAgICBhY2N1cmFjeSxcbiAgICAgIHBlZXJDaGFyZ2VzOiB0aGlzLnBlZXJDaGFyZ2VzLFxuICAgICAgbWF4UGVlckNoYXJnZXM6IHRoaXMubWF4UGVlckNoYXJnZXMsXG4gICAgICBwZWVyQ29vbGRvd246IHRoaXMucGVlckNvb2xkb3duLFxuICAgICAgcGVlckNvb2xkb3duTWF4OiB0aGlzLnBlZXJDb29sZG93bk1heCxcbiAgICAgIGJyZWFraW5nQWN0aXZlOiB0aGlzLmJyZWFraW5nVGltZXIgPiAwLFxuICAgICAgYnJlYWtpbmdUaW1lcjogdGhpcy5icmVha2luZ1RpbWVyLFxuICAgICAgY2xvZ3NDb3VudDogdGhpcy5jbG9ncy5sZW5ndGgsXG4gICAgICBmb2N1c2VkQ2FyZCxcbiAgICAgIGFjdGl2ZUNhcmRzQ291bnQ6IHRoaXMuY2FyZHMuZmlsdGVyKFxuICAgICAgICAoYykgPT4gYy5zdGFnZSA9PT0gJ2luc3BlY3QnIHx8IGMuc3RhZ2UgPT09ICdjb3JyZWN0J1xuICAgICAgKS5sZW5ndGgsXG4gICAgICBtdXRlZDogdGhpcy5hdWRpbyA/IHRoaXMuYXVkaW8uaXNNdXRlZCgpIDogZmFsc2UsXG4gICAgICBtaXNzZWRMb2c6IFsuLi50aGlzLm1pc3NlZExvZ10sXG4gICAgICBsYXN0U2hpZnRCb251czogdGhpcy5sYXN0U2hpZnRCb251cyxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBlbWl0SHVkKCk6IHZvaWQge1xuICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ2h1ZCcsIHRoaXMuZ2V0SHVkU25hcHNob3QoKSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgdHlwZSB7IENsYWltVGVtcGxhdGUsIEZhbGxhY3lEZWYsIEZhbGxhY3lJZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEZBTExBQ1lfREVGUzogRmFsbGFjeURlZltdID0gW1xuICB7XG4gICAgaWQ6ICdwb3N0X2hvYycsXG4gICAga2V5OiAnMScsXG4gICAgbmFtZTogJ1Bvc3QgSG9jJyxcbiAgICBzaG9ydE5hbWU6ICdQT1NUIEhPQycsXG4gICAgaGludDogJ1NlcXVlbmNlIFx1MjI2MCBDYXVzZScsXG4gICAgY29sb3I6ICcjMzhiZGY4JyxcbiAgICBnbG93OiAncmdiYSg1NiwgMTg5LCAyNDgsIDAuNDUpJyxcbiAgfSxcbiAge1xuICAgIGlkOiAndHVfcXVvcXVlJyxcbiAgICBrZXk6ICcyJyxcbiAgICBuYW1lOiAnVHUgUXVvcXVlJyxcbiAgICBzaG9ydE5hbWU6ICdUVSBRVU9RVUUnLFxuICAgIGhpbnQ6ICdcIllvdSBEbyBJdCBUb29cIicsXG4gICAgY29sb3I6ICcjZjU5ZTBiJyxcbiAgICBnbG93OiAncmdiYSgyNDUsIDE1OCwgMTEsIDAuNDUpJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYXBwZWFsX2lnbm9yYW5jZScsXG4gICAga2V5OiAnMycsXG4gICAgbmFtZTogJ0FwcGVhbCB0byBJZ25vcmFuY2UnLFxuICAgIHNob3J0TmFtZTogJ0lHTk9SQU5DRScsXG4gICAgaGludDogJ1VucHJvdmVuIFx1MjI2MCBUcnVlL0ZhbHNlJyxcbiAgICBjb2xvcjogJyNhODU1ZjcnLFxuICAgIGdsb3c6ICdyZ2JhKDE2OCwgODUsIDI0NywgMC40NSknLFxuICB9LFxuICB7XG4gICAgaWQ6ICdlcXVpdm9jYXRpb24nLFxuICAgIGtleTogJzQnLFxuICAgIG5hbWU6ICdFcXVpdm9jYXRpb24nLFxuICAgIHNob3J0TmFtZTogJ0VRVUlWT0NBVElPTicsXG4gICAgaGludDogJ1NoaWZ0aW5nIFdvcmQgTWVhbmluZycsXG4gICAgY29sb3I6ICcjZjQzZjVlJyxcbiAgICBnbG93OiAncmdiYSgyNDQsIDYzLCA5NCwgMC40NSknLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtb3ZpbmdfZ29hbHBvc3RzJyxcbiAgICBrZXk6ICc1JyxcbiAgICBuYW1lOiAnTW92aW5nIEdvYWxwb3N0cycsXG4gICAgc2hvcnROYW1lOiAnR09BTFBPU1RTJyxcbiAgICBoaW50OiAnUmFpc2luZyBQcm9vZiBTdGFuZGFyZCcsXG4gICAgY29sb3I6ICcjZmI5MjNjJyxcbiAgICBnbG93OiAncmdiYSgyNTEsIDE0NiwgNjAsIDAuNDUpJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc3Vydml2b3JzaGlwX2JpYXMnLFxuICAgIGtleTogJzYnLFxuICAgIG5hbWU6ICdTdXJ2aXZvcnNoaXAgQmlhcycsXG4gICAgc2hvcnROYW1lOiAnU1VSVklWT1JTSElQJyxcbiAgICBoaW50OiAnTWlzc2luZyBGYWlsdXJlIERhdGEnLFxuICAgIGNvbG9yOiAnIzEwYjk4MScsXG4gICAgZ2xvdzogJ3JnYmEoMTYsIDE4NSwgMTI5LCAwLjQ1KScsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgRkFMTEFDWV9NQVA6IFJlY29yZDxGYWxsYWN5SWQsIEZhbGxhY3lEZWY+ID0gT2JqZWN0LmZyb21FbnRyaWVzKFxuICBGQUxMQUNZX0RFRlMubWFwKChkKSA9PiBbZC5pZCwgZF0pXG4pIGFzIFJlY29yZDxGYWxsYWN5SWQsIEZhbGxhY3lEZWY+O1xuXG5leHBvcnQgY29uc3QgQ0xBSU1fQkFOSzogQ2xhaW1UZW1wbGF0ZVtdID0gW1xuICAvLyA9PT09PT09PT09PT09PT09PSBQT1NUIEhPQyAoNCkgPT09PT09PT09PT09PT09PT1cbiAge1xuICAgIGlkOiAncGhfMScsXG4gICAgbWVkaWFUeXBlOiAncG9kY2FzdCcsXG4gICAgc291cmNlOiAnQ2l2aWMgUHVsc2UgUG9kJyxcbiAgICBoZWFkbGluZTogJ0Jpa2UgTGFuZXMgJiBSYWlueSBDb21tdXRlcycsXG4gICAgY2xhaW06XG4gICAgICAnXCJUd28gd2Vla3MgYWZ0ZXIgdGhlIGNpdHkgcGFpbnRlZCBuZXcgYmlrZSBsYW5lcyBvbiBFbG0gU3RyZWV0LCBkb3dudG93biBjYWZcdTAwRTkgc2FsZXMgZHJvcHBlZCAxMiUuIENsZWFybHksIGJpa2UgbGFuZXMgYXJlIGRyaXZpbmcgY3VzdG9tZXJzIGF3YXkuXCInLFxuICAgIGZhbGxhY3k6ICdwb3N0X2hvYycsXG4gICAgZXhwbGFuYXRpb246ICdFdmVudHMgaGFwcGVuaW5nIGluIHNlcXVlbmNlIGRvIG5vdCBwcm92ZSB0aGUgZmlyc3QgY2F1c2VkIHRoZSBzZWNvbmQuJyxcbiAgICBjb3JyZWN0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3BoXzFfYScsXG4gICAgICAgIHRleHQ6ICdBIGRyb3Agb2NjdXJyaW5nIGFmdGVyIGluc3RhbGxhdGlvbiBkb2VzIG5vdCBwcm92ZSBjYXVzYXRpb24gd2l0aG91dCBydWxpbmcgb3V0IHdlYXRoZXIsIHByaWNpbmcsIG9yIHNlYXNvbmFsIHNoaWZ0cy4nLFxuICAgICAgICBraW5kOiAnY29ycmVjdCcsXG4gICAgICAgIGZlZWRiYWNrOiAnQ2xlYW4gcmVwYWlyOiBpc29sYXRlcyBjb25mb3VuZGluZyB2YXJpYWJsZXMgd2l0aG91dCBwZXJzb25hbCBhdHRhY2tzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3BoXzFfYicsXG4gICAgICAgIHRleHQ6ICdUaGlzIGhvc3QgY2xlYXJseSBoYXRlcyBjeWNsaXN0cyBhbmQgbmV2ZXIgbGVhdmVzIHRoZWlyIGNhciwgc28gbm90aGluZyB0aGV5IHNheSBhYm91dCB0cmFuc2l0IGlzIGNyZWRpYmxlLicsXG4gICAgICAgIGtpbmQ6ICdhZF9ob21pbmVtJyxcbiAgICAgICAgZmVlZGJhY2s6ICdBZCBob21pbmVtISBBdHRhY2sgdGhlIGNhdXNhbCBnYXAsIG5vdCB0aGUgaG9zdC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwaF8xX2MnLFxuICAgICAgICB0ZXh0OiAnQ2FmXHUwMEU5IHJldmVudWUgYWx3YXlzIGZsdWN0dWF0ZXMsIHNvIDEyJSBpcyB0b28gc21hbGwgYSBudW1iZXIgdG8gYm90aGVyIG1lYXN1cmluZyBhdCBhbGwuJyxcbiAgICAgICAga2luZDogJ3dlYWsnLFxuICAgICAgICBmZWVkYmFjazogJ1dlYWsgcmVidXR0YWw6IGRpc21pc3NlcyB0aGUgZGF0YSBpbnN0ZWFkIG9mIGFkZHJlc3NpbmcgY29ycmVsYXRpb24gdnMuIGNhdXNhdGlvbi4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwaF8yJyxcbiAgICBtZWRpYVR5cGU6ICdjaGFydCcsXG4gICAgc291cmNlOiAnQmVhY29uIERhdGEgTGFiJyxcbiAgICBoZWFkbGluZTogJ1NtYXJ0IE1ldGVycyAmIEluc29tbmlhJyxcbiAgICBjbGFpbTpcbiAgICAgICdcIkNoYXJ0IE5vdGU6IE5laWdoYm91cmhvb2Qgc2xlZXAtYWlkIHB1cmNoYXNlcyByb3NlIDE4JSB0aGUgbW9udGggYWZ0ZXIgc21hcnQgZWxlY3RyaWMgbWV0ZXJzIHdlcmUgaW5zdGFsbGVkLCBwcm92aW5nIG1ldGVyIHNpZ25hbHMgZGlzcnVwdCBzbGVlcC5cIicsXG4gICAgZmFsbGFjeTogJ3Bvc3RfaG9jJyxcbiAgICBleHBsYW5hdGlvbjogJ1RlbXBvcmFsIG92ZXJsYXAgb24gYSBjaGFydCBjYW5ub3QgZXN0YWJsaXNoIGEgYmlvbG9naWNhbCBjYXVzZS4nLFxuICAgIGNvcnJlY3Rpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAncGhfMl9hJyxcbiAgICAgICAgdGV4dDogJ0NvaW5jaWRpbmcgdGltZWxpbmVzIG9ubHkgc2hvdyBjb3JyZWxhdGlvbjsgYSBjb250cm9sbGVkIHN0dWR5IGlzIG5lZWRlZCB0byB0ZXN0IHdoZXRoZXIgbWV0ZXJzIGFmZmVjdCBzbGVlcC4nLFxuICAgICAgICBraW5kOiAnY29ycmVjdCcsXG4gICAgICAgIGZlZWRiYWNrOiAnU3BvdC1vbiBjb3JyZWN0aW9uOiBzZXBhcmF0ZXMgdGltZWxpbmUgb3ZlcmxhcCBmcm9tIGNhdXNhbCBwcm9vZi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwaF8yX2InLFxuICAgICAgICB0ZXh0OiAnT25seSBwYXJhbm9pZCB0ZWNobm9waG9iZXMgd291bGQgcHVibGlzaCBhIHNpbGx5IGNoYXJ0IGJsYW1pbmcgdXRpbGl0eSBtZXRlcnMgZm9yIGJhZCBzbGVlcC4nLFxuICAgICAgICBraW5kOiAnYWRfaG9taW5lbScsXG4gICAgICAgIGZlZWRiYWNrOiAnQWQgaG9taW5lbSEgS2VlcCB0aGUgY29ycmVjdGlvbiBmb2N1c2VkIG9uIGNhdXNhbCBldmlkZW5jZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwaF8yX2MnLFxuICAgICAgICB0ZXh0OiAnU21hcnQgbWV0ZXJzIHNhdmUgcmVzaWRlbnRzIG1vbmV5IG9uIHRoZWlyIGJpbGxzLCBzbyBhbnkgc2xlZXAgaXNzdWVzIGFyZSB3b3J0aCB0aGUgdHJhZGVvZmYuJyxcbiAgICAgICAga2luZDogJ3dlYWsnLFxuICAgICAgICBmZWVkYmFjazogJ01pc3NlcyB0aGUgZmFsbGFjeTogYWNjZXB0cyB0aGUgdW5wcm92ZW4gY2F1c2FsIGxpbmsgaW5zdGVhZCBvZiByZWZ1dGluZyBpdC4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwaF8zJyxcbiAgICBtZWRpYVR5cGU6ICdvcGVkJyxcbiAgICBzb3VyY2U6ICdIYXJib3IgQ2hyb25pY2xlJyxcbiAgICBoZWFkbGluZTogJ1NjaG9vbCBTdGFydCBUaW1lcyAmIFN0b3JtcycsXG4gICAgY2xhaW06XG4gICAgICAnXCJFdmVyIHNpbmNlIHRoZSBkaXN0cmljdCBzaGlmdGVkIGhpZ2ggc2Nob29sIHN0YXJ0IHRpbWVzIDMwIG1pbnV0ZXMgbGF0ZXIsIGJ1cyBkZWxheXMgZG91YmxlZFx1MjAxNHByb3ZpbmcgdGhlIG5ldyBzY2hlZHVsZSBpcyBhbiBvcGVyYXRpb25hbCBkaXNhc3Rlci5cIicsXG4gICAgZmFsbGFjeTogJ3Bvc3RfaG9jJyxcbiAgICBleHBsYW5hdGlvbjogJ0Fzc3VtZXMgdGhlIHNjaGVkdWxlIGNoYW5nZSBjYXVzZWQgZGVsYXlzIHdoaWxlIGlnbm9yaW5nIHNpbXVsdGFuZW91cyBmYWN0b3JzLicsXG4gICAgY29ycmVjdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwaF8zX2EnLFxuICAgICAgICB0ZXh0OiAnTGF0ZXIgc3RhcnQgdGltZXMgY29pbmNpZGluZyB3aXRoIG1vcmUgZGVsYXlzIGRvZXMgbm90IGVzdGFibGlzaCBjYXVzZSB1bnRpbCByb2FkIGNvbnN0cnVjdGlvbiBhbmQgdHJhZmZpYyB2b2x1bWUgYXJlIGNoZWNrZWQuJyxcbiAgICAgICAga2luZDogJ2NvcnJlY3QnLFxuICAgICAgICBmZWVkYmFjazogJ1ByZWNpc2UgcmVwYWlyOiBwb2ludHMgb3V0IHVuZXhhbWluZWQgY29uZm91bmRlcnMgY2FsbWx5LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3BoXzNfYicsXG4gICAgICAgIHRleHQ6ICdUaGUgY29sdW1uaXN0IGlzIGFuIG91dC1vZi10b3VjaCBib29tZXIgd2hvIGp1c3Qgd2FudHMgdGVlbmFnZXJzIHdha2luZyB1cCBhdCBkYXduLicsXG4gICAgICAgIGtpbmQ6ICdhZF9ob21pbmVtJyxcbiAgICAgICAgZmVlZGJhY2s6ICdBZCBob21pbmVtISBSZXBhaXIgdGhlIGxvZ2ljIHdpdGhvdXQgbW9ja2luZyB0aGUgYXV0aG9yLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3BoXzNfYycsXG4gICAgICAgIHRleHQ6ICdIaWdoIHNjaG9vbCBzdHVkZW50cyBuZWVkIG1vcmUgc2xlZXAsIHNvIGJ1cyBkZWxheXMgYXJlIGEgbWlub3IgaW5jb252ZW5pZW5jZS4nLFxuICAgICAgICBraW5kOiAnd2VhaycsXG4gICAgICAgIGZlZWRiYWNrOiAnV2VhayByZXBhaXI6IGNoYW5nZXMgdGhlIHN1YmplY3QgaW5zdGVhZCBvZiBjb3JyZWN0aW5nIHRoZSBjYXVzYWwgbGVhcC4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwaF80JyxcbiAgICBtZWRpYVR5cGU6ICdwb2RjYXN0JyxcbiAgICBzb3VyY2U6ICdWaXRhbGl0eSBTaWduYWwgQ2FzdCcsXG4gICAgaGVhZGxpbmU6ICdDb2xkIFBsdW5nZSAmIE1hcmF0aG9uIFBSJyxcbiAgICBjbGFpbTpcbiAgICAgICdcIkkgc3RhcnRlZCB0YWtpbmcgaWNlIGJhdGhzIGV2ZXJ5IG1vcm5pbmcgaW4gQXByaWwsIGFuZCBieSBKdW5lIEkgY3V0IGZvdXIgbWludXRlcyBvZmYgbXkgMTBLIHRpbWVcdTIwMTRpY2UgYmF0aHMgZGlyZWN0bHkgYnVpbGQgcnVubmluZyBzcGVlZC5cIicsXG4gICAgZmFsbGFjeTogJ3Bvc3RfaG9jJyxcbiAgICBleHBsYW5hdGlvbjogJ0lnbm9yZXMgdHdvIG1vbnRocyBvZiByZWd1bGFyIHRyYWluaW5nIGFuZCBvdGhlciBmYWN0b3JzIHRoYXQgZm9sbG93ZWQuJyxcbiAgICBjb3JyZWN0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3BoXzRfYScsXG4gICAgICAgIHRleHQ6ICdJbXByb3ZpbmcgYWZ0ZXIgc3RhcnRpbmcgaWNlIGJhdGhzIGRvZXMgbm90IGlzb2xhdGUgdGhlbSBmcm9tIG1vbnRocyBvZiB0cmFpbmluZywgbnV0cml0aW9uLCBvciBjb29sZXIgcmFjZSB3ZWF0aGVyLicsXG4gICAgICAgIGtpbmQ6ICdjb3JyZWN0JyxcbiAgICAgICAgZmVlZGJhY2s6ICdTaGFycCBjb3JyZWN0aW9uOiBpZGVudGlmaWVzIGNvbXBldGluZyBleHBsYW5hdGlvbnMgZm9yIHRoZSBmYXN0ZXIgdGltZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwaF80X2InLFxuICAgICAgICB0ZXh0OiAnRml0bmVzcyBwb2RjYXN0ZXJzIHdpbGwgaHlwZSBhbnkgZ2ltbWljayBqdXN0IHRvIHNlbGwgb3ZlcnByaWNlZCB0dWJzIHRvIGd1bGxpYmxlIGZhbnMuJyxcbiAgICAgICAga2luZDogJ2FkX2hvbWluZW0nLFxuICAgICAgICBmZWVkYmFjazogJ0FkIGhvbWluZW0hIENyaXRpcXVlIHRoZSBjYXVzYWwgY2xhaW0sIG5vdCB0aGUgc3BlYWtlclx1MjAxOXMgbW90aXZlcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwaF80X2MnLFxuICAgICAgICB0ZXh0OiAnRm91ciBtaW51dGVzIGlzIG5vdCBhIGJpZyBlbm91Z2ggaW1wcm92ZW1lbnQgdG8gcHJvdmUgYW55dGhpbmcgYWJvdXQgcnVubmluZy4nLFxuICAgICAgICBraW5kOiAnd2VhaycsXG4gICAgICAgIGZlZWRiYWNrOiAnV2VhayByZWJ1dHRhbDogdGhlIGZsYXcgaXMgY2F1c2FsIGF0dHJpYnV0aW9uLCBub3QgZWZmZWN0IHNpemUuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcblxuICAvLyA9PT09PT09PT09PT09PT09PSBUVSBRVU9RVUUgKDQpID09PT09PT09PT09PT09PT09XG4gIHtcbiAgICBpZDogJ3RxXzEnLFxuICAgIG1lZGlhVHlwZTogJ3BvZGNhc3QnLFxuICAgIHNvdXJjZTogJ1Zhbmd1YXJkIFBvbGljeSBDYXN0JyxcbiAgICBoZWFkbGluZTogJ1RyYW5zaXQgRW1pc3Npb25zIERlZmxlY3Rpb24nLFxuICAgIGNsYWltOlxuICAgICAgJ1wiVGhlIHJlZ2lvbmFsIGFpciBib2FyZCBzYXlzIG91ciBmcmVpZ2h0IGZsZWV0IGVtaXRzIHRvbyBtdWNoIHNvb3RcdTIwMTR5ZXQgdGhlaXIgb3duIGRpcmVjdG9yIGZsZXcgdG8gdGhyZWUgY29uZmVyZW5jZXMgdGhpcyB5ZWFyLCBzbyB0aGVpciByZXBvcnQgaXMgaW52YWxpZC5cIicsXG4gICAgZmFsbGFjeTogJ3R1X3F1b3F1ZScsXG4gICAgZXhwbGFuYXRpb246ICdBIGNyaXRpY1x1MjAxOXMgcGVyc29uYWwgaHlwb2NyaXN5IGRvZXMgbm90IG1ha2UgdGhlaXIgZW1pc3Npb25zIGRhdGEgZmFsc2UuJyxcbiAgICBjb3JyZWN0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3RxXzFfYScsXG4gICAgICAgIHRleHQ6ICdUaGUgZGlyZWN0b3JcdTIwMTlzIHRyYXZlbCBoYWJpdHMgZG8gbm90IGFsdGVyIHRoZSBhY2N1cmFjeSBvZiB0aGUgZnJlaWdodCBlbWlzc2lvbnMgbWVhc3VyZW1lbnRzIGluIHRoZSByZXBvcnQuJyxcbiAgICAgICAga2luZDogJ2NvcnJlY3QnLFxuICAgICAgICBmZWVkYmFjazogJ0NyaXNwIHJlcGFpcjogc2VwYXJhdGVzIHRoZSBtZXNzZW5nZXJcdTIwMTlzIGJlaGF2aW9yIGZyb20gdGhlIGV2aWRlbmNlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3RxXzFfYicsXG4gICAgICAgIHRleHQ6ICdGcmVpZ2h0IGV4ZWN1dGl2ZXMgYXJlIGdyZWVkeSBwb2xsdXRlcnMgd2hvIGFsd2F5cyBwb2ludCBmaW5nZXJzIHdoZW5ldmVyIHRoZXkgZ2V0IGNhdWdodC4nLFxuICAgICAgICBraW5kOiAnYWRfaG9taW5lbScsXG4gICAgICAgIGZlZWRiYWNrOiAnQWQgaG9taW5lbSEgRG9uXHUyMDE5dCBhbnN3ZXIgYSBwZXJzb25hbCBkZWZsZWN0aW9uIHdpdGggYW5vdGhlciBwZXJzb25hbCBhdHRhY2suJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndHFfMV9jJyxcbiAgICAgICAgdGV4dDogJ0ZseWluZyB0byB0aHJlZSBjb25mZXJlbmNlcyBhY3R1YWxseSBwcm9kdWNlcyBsZXNzIHNvb3QgdGhhbiBhIHNpbmdsZSBmcmVpZ2h0IHRydWNrLicsXG4gICAgICAgIGtpbmQ6ICd3ZWFrJyxcbiAgICAgICAgZmVlZGJhY2s6ICdXZWFrIHJlcGFpcjogZGViYXRlcyB0aGUgZGlzdHJhY3Rpb24gaW5zdGVhZCBvZiBuYW1pbmcgdGhlIGlycmVsZXZhbmNlLicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3RxXzInLFxuICAgIG1lZGlhVHlwZTogJ29wZWQnLFxuICAgIHNvdXJjZTogJ01lcmlkaWFuIERhaWx5JyxcbiAgICBoZWFkbGluZTogJ1NjcmVlbi1UaW1lIEVkaXRvcmlhbCcsXG4gICAgY2xhaW06XG4gICAgICAnXCJEci4gTGluIHdhcm5zIHRoYXQgbWlkbmlnaHQgcGhvbmUgc2Nyb2xsaW5nIGhhcm1zIHRlZW4gZm9jdXMsIHlldCBzaGUgcG9zdHMgcmVzZWFyY2ggdGhyZWFkcyBhdCAxMSBwLm0uXHUyMDE0c28gd2UgY2FuIHNhZmVseSBpZ25vcmUgaGVyIHNsZWVwIGFkdmljZS5cIicsXG4gICAgZmFsbGFjeTogJ3R1X3F1b3F1ZScsXG4gICAgZXhwbGFuYXRpb246ICdGYWlsaW5nIHRvIGZvbGxvdyBvbmVcdTIwMTlzIG93biBhZHZpY2UgZG9lcyBub3QgZGlzcHJvdmUgdGhlIGNsaW5pY2FsIGV2aWRlbmNlLicsXG4gICAgY29ycmVjdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0cV8yX2EnLFxuICAgICAgICB0ZXh0OiAnV2hldGhlciBhIHJlc2VhcmNoZXIgZm9sbG93cyBoZXIgb3duIGFkdmljZSBoYXMgbm8gYmVhcmluZyBvbiB0aGUgY2xpbmljYWwgZmluZGluZ3MgbGlua2luZyBsYXRlLW5pZ2h0IHNjcmVlbnMgdG8gcG9vciBzbGVlcC4nLFxuICAgICAgICBraW5kOiAnY29ycmVjdCcsXG4gICAgICAgIGZlZWRiYWNrOiAnRXhhY3QgcmVwYWlyOiBrZWVwcyBmb2N1cyBvbiB0aGUgZXZpZGVuY2UgcmF0aGVyIHRoYW4gcGVyc29uYWwgY29uc2lzdGVuY3kuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndHFfMl9iJyxcbiAgICAgICAgdGV4dDogJ09ubHkgYSBiaXR0ZXIgb3BpbmlvbiB3cml0ZXIgd2l0aCBubyBzY2llbmNlIGRlZ3JlZSB3b3VsZCBzdGFsayBhIGRvY3Rvclx1MjAxOXMgcG9zdGluZyB0aW1lc3RhbXBzLicsXG4gICAgICAgIGtpbmQ6ICdhZF9ob21pbmVtJyxcbiAgICAgICAgZmVlZGJhY2s6ICdBZCBob21pbmVtISBBZGRyZXNzIHRoZSBsb2dpY2FsIGVycm9yLCBub3QgdGhlIGNvbHVtbmlzdC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0cV8yX2MnLFxuICAgICAgICB0ZXh0OiAnTWF5YmUgRHIuIExpbiB1c2VzIGEgc2NoZWR1bGluZyB0b29sIHRvIHBvc3QgYXQgMTEgcC5tLiB3aGlsZSBzaGUgaXMgYWxyZWFkeSBhc2xlZXAuJyxcbiAgICAgICAga2luZDogJ3dlYWsnLFxuICAgICAgICBmZWVkYmFjazogJ01pc3NlcyB0aGUgY29yZSBmYWxsYWN5OiBldmVuIGlmIHNoZSBzY3JvbGxlZCBsYXRlLCB0aGUgc3R1ZHkgY291bGQgc3RpbGwgYmUgdHJ1ZS4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICd0cV8zJyxcbiAgICBtZWRpYVR5cGU6ICdwb2RjYXN0JyxcbiAgICBzb3VyY2U6ICdDaXZpYyBEZXNrIExpdmUnLFxuICAgIGhlYWRsaW5lOiAnQnVkZ2V0IEF1ZGl0IFJlYnV0dGFsJyxcbiAgICBjbGFpbTpcbiAgICAgICdcIkNvdW5jaWxtZW1iZXIgT2thZm9yIGNyaXRpY2l6ZXMgb3VyIHN0YWRpdW0gY29zdCBvdmVycnVucywgYnV0IGhlciBwYXJrcyBwcm9qZWN0IHdlbnQgOCUgb3ZlciBidWRnZXQgaW4gMjAyMVx1MjAxNHNvIGhlciBhdWRpdCBvYmplY3Rpb25zIGFyZSBiYXNlbGVzcy5cIicsXG4gICAgZmFsbGFjeTogJ3R1X3F1b3F1ZScsXG4gICAgZXhwbGFuYXRpb246ICdQYXN0IG92ZXJydW5zIG9uIGFub3RoZXIgcHJvamVjdCBkbyBub3QgcmVmdXRlIGN1cnJlbnQgc3RhZGl1bSBhY2NvdW50aW5nIGlzc3Vlcy4nLFxuICAgIGNvcnJlY3Rpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAndHFfM19hJyxcbiAgICAgICAgdGV4dDogJ0EgcGFzdCBvdmVycnVuIG9uIGEgc2VwYXJhdGUgcGFya3MgcHJvamVjdCBkb2VzIG5vdCByZWZ1dGUgdGhlIHNwZWNpZmljIGFjY291bnRpbmcgZXJyb3JzIHJhaXNlZCBpbiB0aGUgc3RhZGl1bSBhdWRpdC4nLFxuICAgICAgICBraW5kOiAnY29ycmVjdCcsXG4gICAgICAgIGZlZWRiYWNrOiAnQ2xlYW4gY29ycmVjdGlvbjogZXZhbHVhdGVzIHRoZSBzdGFkaXVtIGF1ZGl0IG9uIGl0cyBvd24gbWVyaXRzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3RxXzNfYicsXG4gICAgICAgIHRleHQ6ICdTdGFkaXVtIGJvb3N0ZXJzIGFyZSBjb3JydXB0IGluc2lkZXJzIHdobyB3aWxsIHNheSBhbnl0aGluZyB0byBoaWRlIHdhc3RlZCB0YXhwYXllciBtb25leS4nLFxuICAgICAgICBraW5kOiAnYWRfaG9taW5lbScsXG4gICAgICAgIGZlZWRiYWNrOiAnQWQgaG9taW5lbSEgU3RheSBmb2N1c2VkIG9uIHRoZSBhcmd1bWVudFx1MjAxOXMgc3RydWN0dXJlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3RxXzNfYycsXG4gICAgICAgIHRleHQ6ICdQYXJrcyBiZW5lZml0IG1vcmUgcmVzaWRlbnRzIHRoYW4gc3RhZGl1bXMsIHNvIGFuIDglIHBhcmtzIG92ZXJydW4gaXMgdG90YWxseSBhY2NlcHRhYmxlLicsXG4gICAgICAgIGtpbmQ6ICd3ZWFrJyxcbiAgICAgICAgZmVlZGJhY2s6ICdXZWFrIHJlcGFpcjoganVzdGlmaWVzIHRoZSBwYXN0IHByb2plY3QgaW5zdGVhZCBvZiByZWplY3RpbmcgdGhlIGh5cG9jcmlzeSBkZWZsZWN0aW9uLicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3RxXzQnLFxuICAgIG1lZGlhVHlwZTogJ29wZWQnLFxuICAgIHNvdXJjZTogJ1VyYmFuIExlZGdlcicsXG4gICAgaGVhZGxpbmU6ICdQYWNrYWdpbmcgV2FzdGUgT3AtRWQnLFxuICAgIGNsYWltOlxuICAgICAgJ1wiV2h5IGxpc3RlbiB0byBHcmVlbkNvXHUyMDE5cyB3YXJuaW5nIGFib3V0IHNpbmdsZS11c2UgcGxhc3RpY3Mgd2hlbiBHcmVlbkNvIGl0c2VsZiB1c2VkIGZvYW0gcGFja2FnaW5nIGJhY2sgaW4gMjAxNj8gVGhlaXIgcmVjeWNsaW5nIHN0dWR5IGlzIHdvcnRobGVzcy5cIicsXG4gICAgZmFsbGFjeTogJ3R1X3F1b3F1ZScsXG4gICAgZXhwbGFuYXRpb246ICdBIGNvbXBhbnlcdTIwMTlzIHBhc3QgcHJhY3RpY2VzIGRvIG5vdCBpbnZhbGlkYXRlIGl0cyBjdXJyZW50IHBlZXItcmV2aWV3ZWQgZGF0YS4nLFxuICAgIGNvcnJlY3Rpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAndHFfNF9hJyxcbiAgICAgICAgdGV4dDogJ0FuIG9yZ2FuaXphdGlvblx1MjAxOXMgcGFzdCBwYWNrYWdpbmcgY2hvaWNlcyBkbyBub3QgZGV0ZXJtaW5lIHdoZXRoZXIgaXRzIGN1cnJlbnQgcmVjeWNsaW5nIGRhdGEgYXJlIGFjY3VyYXRlLicsXG4gICAgICAgIGtpbmQ6ICdjb3JyZWN0JyxcbiAgICAgICAgZmVlZGJhY2s6ICdTb2xpZCByZXBhaXI6IGRpc3Rpbmd1aXNoZXMgcGFzdCBjb25kdWN0IGZyb20gcHJlc2VudCBldmlkZW5jZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0cV80X2InLFxuICAgICAgICB0ZXh0OiAnVGhlIG9wLWVkIGF1dGhvciBpcyBjbGVhcmx5IG9uIHRoZSBwbGFzdGljcyBsb2JieSBwYXlyb2xsIGFuZCBsYWNrcyBiYXNpYyBpbnRlZ3JpdHkuJyxcbiAgICAgICAga2luZDogJ2FkX2hvbWluZW0nLFxuICAgICAgICBmZWVkYmFjazogJ0FkIGhvbWluZW0hIFJlZnV0ZSB0aGUgbG9naWMgd2l0aG91dCBhdHRhY2tpbmcgdGhlIHdyaXRlci4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0cV80X2MnLFxuICAgICAgICB0ZXh0OiAnMjAxNiB3YXMgYSBsb25nIHRpbWUgYWdvLCBzbyBldmVyeW9uZSB1c2VkIGZvYW0gcGFja2FnaW5nIGJhY2sgdGhlbi4nLFxuICAgICAgICBraW5kOiAnd2VhaycsXG4gICAgICAgIGZlZWRiYWNrOiAnV2VhayByZXBhaXI6IGV4Y3VzZXMgdGhlIHBhc3QgaW5zdGVhZCBvZiBjYWxsaW5nIG91dCB0aGUgdHUgcXVvcXVlLicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5cbiAgLy8gPT09PT09PT09PT09PT09PT0gQVBQRUFMIFRPIElHTk9SQU5DRSAoNCkgPT09PT09PT09PT09PT09PT1cbiAge1xuICAgIGlkOiAnYWlfMScsXG4gICAgbWVkaWFUeXBlOiAncG9kY2FzdCcsXG4gICAgc291cmNlOiAnU2lnbmFsICYgTm9pc2UgQ2FzdCcsXG4gICAgaGVhZGxpbmU6ICdVbnByb3ZlbiBBcXVpZmVyIEFkZGl0aXZlJyxcbiAgICBjbGFpbTpcbiAgICAgICdcIk5vIGxvbmctdGVybSBzdHVkeSBoYXMgZXZlciBwcm92ZWQgdGhhdCBvdXIgbmV3IG1pbmVyYWwgc29sdmVudCBoYXJtcyBmcmVzaHdhdGVyIGZpc2hcdTIwMTR0aGVyZWZvcmUsIHRoZSBzb2x2ZW50IGlzIGNvbXBsZXRlbHkgc2FmZSBmb3Igcml2ZXIgcmVsZWFzZS5cIicsXG4gICAgZmFsbGFjeTogJ2FwcGVhbF9pZ25vcmFuY2UnLFxuICAgIGV4cGxhbmF0aW9uOiAnQWJzZW5jZSBvZiBldmlkZW5jZSBvZiBoYXJtIGlzIG5vdCBwcm9vZiBvZiBzYWZldHkuJyxcbiAgICBjb3JyZWN0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2FpXzFfYScsXG4gICAgICAgIHRleHQ6ICdUaGUgYWJzZW5jZSBvZiBhIHN0dWR5IHByb3ZpbmcgaGFybSBkb2VzIG5vdCBlc3RhYmxpc2ggc2FmZXR5OyBkaXJlY3QgdG94aWNpdHkgdGVzdGluZyBpcyByZXF1aXJlZCBmaXJzdC4nLFxuICAgICAgICBraW5kOiAnY29ycmVjdCcsXG4gICAgICAgIGZlZWRiYWNrOiAnVGV4dGJvb2sgcmVwYWlyOiByZXN0b3JlcyB0aGUgYnVyZGVuIG9mIHByb29mIGNsZWFubHkuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYWlfMV9iJyxcbiAgICAgICAgdGV4dDogJ0NoZW1pY2FsIHNwb2tlc3Blb3BsZSBhcmUgcmVja2xlc3MgbGlhcnMgd2hvIHdvdWxkIHBvaXNvbiBhIHdob2xlIHJpdmVyIGZvciBhIGJvbnVzLicsXG4gICAgICAgIGtpbmQ6ICdhZF9ob21pbmVtJyxcbiAgICAgICAgZmVlZGJhY2s6ICdBZCBob21pbmVtISBGaXggdGhlIGJ1cmRlbi1vZi1wcm9vZiBlcnJvciB3aXRob3V0IHBlcnNvbmFsIGF0dGFja3MuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYWlfMV9jJyxcbiAgICAgICAgdGV4dDogJ0FsbCBzeW50aGV0aWMgc29sdmVudHMgYXJlIGluaGVyZW50bHkgdG94aWMgdG8gcml2ZXJzIHJlZ2FyZGxlc3Mgb2Ygd2hhdCBhbnkgdGVzdCBzaG93cy4nLFxuICAgICAgICBraW5kOiAnd2VhaycsXG4gICAgICAgIGZlZWRiYWNrOiAnT3ZlcnJlYWNoZXM6IGFzc2VydHMgYW4gdW5wcm92ZW4gYmxhbmtldCBjbGFpbSBpbnN0ZWFkIG9mIGRlbWFuZGluZyBldmlkZW5jZS4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhaV8yJyxcbiAgICBtZWRpYVR5cGU6ICdvcGVkJyxcbiAgICBzb3VyY2U6ICdOb3J0aHN0YXIgUmV2aWV3JyxcbiAgICBoZWFkbGluZTogJ0RlZXAtU2VhIFNpZ25hbCBUaGVvcnknLFxuICAgIGNsYWltOlxuICAgICAgJ1wiTWFyaW5lIGFjb3VzdGljaWFucyBzdGlsbCBjYW5ub3QgZXhwbGFpbiB0aGUgMjAyMyB0cmVuY2ggZWNob1x1MjAxNHdoaWNoIHByb3ZlcyBpdCBtdXN0IGJlIGEgaGlkZGVuIHN1Yi1zZWFmbG9vciBnZW90aGVybWFsIHZlbnQgbmV0d29yay5cIicsXG4gICAgZmFsbGFjeTogJ2FwcGVhbF9pZ25vcmFuY2UnLFxuICAgIGV4cGxhbmF0aW9uOiAnQW4gdW5leHBsYWluZWQgcGhlbm9tZW5vbiBkb2VzIG5vdCBwcm92ZSBvbmUgc3BlY2lmaWMgaHlwb3RoZXNpcy4nLFxuICAgIGNvcnJlY3Rpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYWlfMl9hJyxcbiAgICAgICAgdGV4dDogJ05vdCBrbm93aW5nIHRoZSBzb3VyY2Ugb2YgYW4gYWNvdXN0aWMgZWNobyBsZWF2ZXMgdGhlIGNhdXNlIG9wZW4gcmF0aGVyIHRoYW4gcHJvdmluZyBhIHNwZWNpZmljIGdlb3RoZXJtYWwgdmVudCBuZXR3b3JrLicsXG4gICAgICAgIGtpbmQ6ICdjb3JyZWN0JyxcbiAgICAgICAgZmVlZGJhY2s6ICdDcmlzcCByZXBhaXI6IGNsYXJpZmllcyB0aGF0IG15c3RlcnkgaXMgbm90IHByb29mIGZvciBhIGNob3NlbiB0aGVvcnkuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYWlfMl9iJyxcbiAgICAgICAgdGV4dDogJ0FybWNoYWlyIGJsb2dnZXJzIHdobyByZWFkIG9uZSBXaWtpcGVkaWEgcGFnZSBzaG91bGQgc3RvcCBlbWJhcnJhc3NpbmcgdGhlbXNlbHZlcyBvbiBvY2Vhbm9ncmFwaHkuJyxcbiAgICAgICAga2luZDogJ2FkX2hvbWluZW0nLFxuICAgICAgICBmZWVkYmFjazogJ0FkIGhvbWluZW0hIEFkZHJlc3MgdGhlIGxlYXAgZnJvbSBpZ25vcmFuY2UgdG8gY2VydGFpbnR5LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2FpXzJfYycsXG4gICAgICAgIHRleHQ6ICdHZW90aGVybWFsIHZlbnRzIGFyZSB0b28gcXVpZXQgdG8gbWFrZSBlY2hvZXMsIHNvIGl0IG11c3QgYmUgYSB3aGFsZSBwb2QgaW5zdGVhZC4nLFxuICAgICAgICBraW5kOiAnd2VhaycsXG4gICAgICAgIGZlZWRiYWNrOiAnV2VhayByZXBhaXI6IHJlcGxhY2VzIG9uZSB1bnN1cHBvcnRlZCBndWVzcyB3aXRoIGFub3RoZXIuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnYWlfMycsXG4gICAgbWVkaWFUeXBlOiAnY2hhcnQnLFxuICAgIHNvdXJjZTogJ1N1bW1pdCBIZWFsdGggQnJpZWYnLFxuICAgIGhlYWRsaW5lOiAnSGVyYmFsIE5vb3Ryb3BpYyBMYWJlbCcsXG4gICAgY2xhaW06XG4gICAgICAnXCJTdW1tYXJ5IEdyYXBoaWM6IFplcm8gY2xpbmljYWwgdHJpYWxzIGhhdmUgZGlzcHJvdmVkIENvYmFsdC1Sb290XHUyMDE5cyBtZW1vcnkgYmVuZWZpdHNcdTIwMTRjb25maXJtaW5nIGl0IHNoYXJwZW5zIHJlY2FsbCBkdXJpbmcgZXhhbSB3ZWVrLlwiJyxcbiAgICBmYWxsYWN5OiAnYXBwZWFsX2lnbm9yYW5jZScsXG4gICAgZXhwbGFuYXRpb246ICdOb3QgYmVpbmcgZGlzcHJvdmVkIGlzIG5vdCBhZmZpcm1hdGl2ZSBjbGluaWNhbCBldmlkZW5jZSB0aGF0IGl0IHdvcmtzLicsXG4gICAgY29ycmVjdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhaV8zX2EnLFxuICAgICAgICB0ZXh0OiAnQSBsYWNrIG9mIHRyaWFscyBkaXNwcm92aW5nIGEgc3VwcGxlbWVudCBkb2VzIG5vdCBwcm92ZSBpdCBpbXByb3ZlcyBtZW1vcnk7IHBvc2l0aXZlIGNvbnRyb2xsZWQgdHJpYWxzIGFyZSBuZWVkZWQuJyxcbiAgICAgICAga2luZDogJ2NvcnJlY3QnLFxuICAgICAgICBmZWVkYmFjazogJ0NsZWFuIGNvcnJlY3Rpb246IGV4cGxhaW5zIHdoeSBhZmZpcm1hdGl2ZSBldmlkZW5jZSBpcyBuZWNlc3NhcnkuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYWlfM19iJyxcbiAgICAgICAgdGV4dDogJ1N1cHBsZW1lbnQgbWFya2V0ZXJzIGFyZSBzbmFrZS1vaWwgc2NhbW1lcnMgcHJleWluZyBvbiBzdHJlc3NlZCBoaWdoIHNjaG9vbGVycy4nLFxuICAgICAgICBraW5kOiAnYWRfaG9taW5lbScsXG4gICAgICAgIGZlZWRiYWNrOiAnQWQgaG9taW5lbSEgS2VlcCB0aGUgY29ycmVjdGlvbiBncm91bmRlZCBpbiBldmlkZW50aWFyeSBzdGFuZGFyZHMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYWlfM19jJyxcbiAgICAgICAgdGV4dDogJ1N0dWRlbnRzIHNob3VsZCBqdXN0IGRyaW5rIGNvZmZlZSBpbnN0ZWFkIG9mIGJ1eWluZyBleHBlbnNpdmUgaGVyYmFsIGNhcHN1bGVzLicsXG4gICAgICAgIGtpbmQ6ICd3ZWFrJyxcbiAgICAgICAgZmVlZGJhY2s6ICdNaXNzZXMgdGhlIGZhbGxhY3k6IGdpdmVzIGxpZmVzdHlsZSBhZHZpY2UgaW5zdGVhZCBvZiBmaXhpbmcgdGhlIGxvZ2ljLicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2FpXzQnLFxuICAgIG1lZGlhVHlwZTogJ3BvZGNhc3QnLFxuICAgIHNvdXJjZTogJ0dyaWR3YXRjaCBSYWRpbycsXG4gICAgaGVhZGxpbmU6ICdNaWNyb2dyaWQgQ3liZXIgQXVkaXQnLFxuICAgIGNsYWltOlxuICAgICAgJ1wiT3VyIHJhcGlkIHNjYW4gZm91bmQgbm8gZXZpZGVuY2Ugb2YgdW5hdXRob3JpemVkIGZpcm13YXJlIG9uIHRoZSBtdW5pY2lwYWwgZ3JpZFx1MjAxNHNvIHRoZSBzeXN0ZW0gaXMgZ3VhcmFudGVlZCAxMDAlIGJyZWFjaC1mcmVlLlwiJyxcbiAgICBmYWxsYWN5OiAnYXBwZWFsX2lnbm9yYW5jZScsXG4gICAgZXhwbGFuYXRpb246ICdBIGxpbWl0ZWQgc2NhbiBmaW5kaW5nIG5vdGhpbmcgY2Fubm90IGd1YXJhbnRlZSBjb21wbGV0ZSBhYnNlbmNlIG9mIGludHJ1c2lvbi4nLFxuICAgIGNvcnJlY3Rpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYWlfNF9hJyxcbiAgICAgICAgdGV4dDogJ0ZpbmRpbmcgbm8gaW50cnVzaW9uIGluIGEgcmFwaWQgc2NhbiBvbmx5IHJlZmxlY3RzIHdoYXQgd2FzIGNoZWNrZWQsIG5vdCBndWFyYW50ZWVkIHByb29mIHRoYXQgbm8gYnJlYWNoIGV4aXN0cy4nLFxuICAgICAgICBraW5kOiAnY29ycmVjdCcsXG4gICAgICAgIGZlZWRiYWNrOiAnQWNjdXJhdGUgcmVwYWlyOiBub3RlcyB0aGUgZ2FwIGJldHdlZW4gYSBsaW1pdGVkIGNoZWNrIGFuZCBjZXJ0YWludHkuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYWlfNF9iJyxcbiAgICAgICAgdGV4dDogJ0xhenkgY29udHJhY3RvcnMgd2hvIHJ1biBzaGFsbG93IHNjYW5zIHNob3VsZG5cdTIwMTl0IGJlIHRydXN0ZWQgbmVhciBwdWJsaWMgdXRpbGl0aWVzLicsXG4gICAgICAgIGtpbmQ6ICdhZF9ob21pbmVtJyxcbiAgICAgICAgZmVlZGJhY2s6ICdBZCBob21pbmVtISBGb2N1cyBvbiB0aGUgZXZpZGVudGlhcnkgY2xhaW0sIG5vdCB0aGUgY29udHJhY3Rvci4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhaV80X2MnLFxuICAgICAgICB0ZXh0OiAnRXZlcnkgbXVuaWNpcGFsIGdyaWQgZ2V0cyBoYWNrZWQgZXZlbnR1YWxseSwgc28gc2Nhbm5pbmcgaXMgYSB3YXN0ZSBvZiB0aW1lLicsXG4gICAgICAgIGtpbmQ6ICd3ZWFrJyxcbiAgICAgICAgZmVlZGJhY2s6ICdXZWFrIHJlYnV0dGFsOiBjeW5pY2FsIGdlbmVyYWxpemF0aW9uIGluc3RlYWQgb2YgY29ycmVjdGluZyB0aGUgZmFsbGFjeS4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXG4gIC8vID09PT09PT09PT09PT09PT09IEVRVUlWT0NBVElPTiAoNCkgPT09PT09PT09PT09PT09PT1cbiAge1xuICAgIGlkOiAnZXFfMScsXG4gICAgbWVkaWFUeXBlOiAnb3BlZCcsXG4gICAgc291cmNlOiAnTWV0cm8gTWVyaWRpYW4nLFxuICAgIGhlYWRsaW5lOiAnVGhlIFwiTmF0dXJhbFwiIExhYmVsIFRyYXAnLFxuICAgIGNsYWltOlxuICAgICAgJ1wiQm90YW5pY2FsIGV4dHJhY3RzIGFyZSBuYXR1cmFsLCBhbmQgbmF0dXJhbCBmb29kIGlzIGFsd2F5cyBoZWFsdGh5XHUyMDE0dGhlcmVmb3JlLCBhbnkgdW5yZWZpbmVkIGJvdGFuaWNhbCBleHRyYWN0IGlzIHNhZmUgdG8gYWRkIHRvIGVuZXJneSBkcmlua3MuXCInLFxuICAgIGZhbGxhY3k6ICdlcXVpdm9jYXRpb24nLFxuICAgIGV4cGxhbmF0aW9uOiAnU2hpZnRzIFwibmF0dXJhbFwiIGZyb20gXCJmb3VuZCBpbiBuYXR1cmVcIiB0byBcIndob2xlc29tZS9oYXJtbGVzc1wiLicsXG4gICAgY29ycmVjdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdlcV8xX2EnLFxuICAgICAgICB0ZXh0OiAnVGhlIGFyZ3VtZW50IHNoaWZ0cyBcIm5hdHVyYWxcIiBmcm9tIFwib2NjdXJyaW5nIGluIG5hdHVyZVwiIHRvIFwic2FmZSBhbmQgaGVhbHRoeSxcIiBpZ25vcmluZyB0aGF0IG1hbnkgbmF0dXJhbCBjb21wb3VuZHMgYXJlIHRveGljLicsXG4gICAgICAgIGtpbmQ6ICdjb3JyZWN0JyxcbiAgICAgICAgZmVlZGJhY2s6ICdCdWxsc2V5ZTogcGlucyBkb3duIHRoZSBleGFjdCBtZWFuaW5nIHNoaWZ0IGluIFwibmF0dXJhbFwiLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2VxXzFfYicsXG4gICAgICAgIHRleHQ6ICdCZXZlcmFnZSBsb2JieWlzdHMgYXJlIHNoYW1lbGVzcyB3b3JkLXR3aXN0ZXJzIHdobyBkb25cdTIwMTl0IGNhcmUgaWYgdGVlbmFnZXJzIGdldCBzaWNrLicsXG4gICAgICAgIGtpbmQ6ICdhZF9ob21pbmVtJyxcbiAgICAgICAgZmVlZGJhY2s6ICdBZCBob21pbmVtISBOYW1lIHRoZSBhbWJpZ3VvdXMgdGVybSB3aXRob3V0IGF0dGFja2luZyB0aGUgd3JpdGVyLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2VxXzFfYycsXG4gICAgICAgIHRleHQ6ICdFbmVyZ3kgZHJpbmtzIGFscmVhZHkgY29udGFpbiB0b28gbXVjaCBzdWdhciwgc28gYm90YW5pY2FsIGV4dHJhY3RzIGFyZW5cdTIwMTl0IHRoZSBtYWluIHByb2JsZW0uJyxcbiAgICAgICAga2luZDogJ3dlYWsnLFxuICAgICAgICBmZWVkYmFjazogJ01pc3NlcyB0aGUgZmFsbGFjeTogaWdub3JlcyB0aGUgc2hpZnRpbmcgZGVmaW5pdGlvbiBvZiBcIm5hdHVyYWxcIi4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdlcV8yJyxcbiAgICBtZWRpYVR5cGU6ICdwb2RjYXN0JyxcbiAgICBzb3VyY2U6ICdDaXZpYyBQdWxzZSBQb2QnLFxuICAgIGhlYWRsaW5lOiAnU2NpZW50aWZpYyBcIlRoZW9yeVwiIFNsaXAnLFxuICAgIGNsYWltOlxuICAgICAgJ1wiRXZlbiBnZW9sb2dpc3RzIGNhbGwgcGxhdGUgdGVjdG9uaWNzIGEgdGhlb3J5LCBhbmQgYSB0aGVvcnkgaXMganVzdCBhIGh1bmNoXHUyMDE0c28gd2Ugc2hvdWxkblx1MjAxOXQgc3BlbmQgYmlsbGlvbnMgcmV0cm9maXR0aW5nIGJyaWRnZXMgZm9yIHF1YWtlcy5cIicsXG4gICAgZmFsbGFjeTogJ2VxdWl2b2NhdGlvbicsXG4gICAgZXhwbGFuYXRpb246ICdDb25mbGF0ZXMgc2NpZW50aWZpYyBcInRoZW9yeVwiICh0ZXN0ZWQgZnJhbWV3b3JrKSB3aXRoIGNhc3VhbCBcImh1bmNoXCIuJyxcbiAgICBjb3JyZWN0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2VxXzJfYScsXG4gICAgICAgIHRleHQ6ICdUaGlzIGVxdWl2b2NhdGVzIG9uIFwidGhlb3J5XCI6IGluIHNjaWVuY2UgaXQgbWVhbnMgYSByaWdvcm91c2x5IHRlc3RlZCBleHBsYW5hdG9yeSBtb2RlbCwgbm90IGEgY2FzdWFsIGd1ZXNzLicsXG4gICAgICAgIGtpbmQ6ICdjb3JyZWN0JyxcbiAgICAgICAgZmVlZGJhY2s6ICdTcG90LW9uIGNvcnJlY3Rpb246IHNlcGFyYXRlcyBzY2llbnRpZmljIGFuZCBldmVyeWRheSBtZWFuaW5ncyBvZiBcInRoZW9yeVwiLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2VxXzJfYicsXG4gICAgICAgIHRleHQ6ICdBbnlvbmUgd2hvIGZhaWxlZCBuaW50aC1ncmFkZSBlYXJ0aCBzY2llbmNlIGhhcyBubyBidXNpbmVzcyBob3N0aW5nIGEgY2l2aWMgcG9kY2FzdC4nLFxuICAgICAgICBraW5kOiAnYWRfaG9taW5lbScsXG4gICAgICAgIGZlZWRiYWNrOiAnQWQgaG9taW5lbSEgQ2xhcmlmeSB0aGUgZGVmaW5pdGlvbiB3aXRob3V0IGluc3VsdGluZyB0aGUgaG9zdC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdlcV8yX2MnLFxuICAgICAgICB0ZXh0OiAnQnJpZGdlIHJldHJvZml0cyBjcmVhdGUgZ29vZCBjb25zdHJ1Y3Rpb24gam9icyByZWdhcmRsZXNzIG9mIGhvdyBlYXJ0aHF1YWtlcyB3b3JrLicsXG4gICAgICAgIGtpbmQ6ICd3ZWFrJyxcbiAgICAgICAgZmVlZGJhY2s6ICdXZWFrIHJlcGFpcjogcGl2b3RzIHRvIGpvYnMgaW5zdGVhZCBvZiBmaXhpbmcgdGhlIGVxdWl2b2NhdGlvbi4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdlcV8zJyxcbiAgICBtZWRpYVR5cGU6ICdjaGFydCcsXG4gICAgc291cmNlOiAnUHVibGljIFBvbGljeSBJbmRleCcsXG4gICAgaGVhZGxpbmU6ICdcIkZyZWVcIiBEYXRhIEFjY2VzcyBDbGFpbScsXG4gICAgY2xhaW06XG4gICAgICAnXCJSZXBvcnQgQ2FwdGlvbjogQ2l0aXplbnMgZGVzZXJ2ZSBhIGZyZWUgcHJlc3MsIGFuZCBvdXIgcGF5d2FsbGVkIGFyY2hpdmUgaXMgcGFydCBvZiB0aGUgcHJlc3NcdTIwMTRzbyBjaGFyZ2luZyBhbnkgc3Vic2NyaXB0aW9uIGZlZSB2aW9sYXRlcyBwcmVzcyBmcmVlZG9tLlwiJyxcbiAgICBmYWxsYWN5OiAnZXF1aXZvY2F0aW9uJyxcbiAgICBleHBsYW5hdGlvbjogJ0NvbmZ1c2VzIFwiZnJlZVwiIChwb2xpdGljYWxseSBpbmRlcGVuZGVudCkgd2l0aCBcImZyZWVcIiAoemVybyBtb25ldGFyeSBjb3N0KS4nLFxuICAgIGNvcnJlY3Rpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZXFfM19hJyxcbiAgICAgICAgdGV4dDogJ1RoZSBjbGFpbSBibHVycyBcImZyZWVcIiBtZWFuaW5nIGluZGVwZW5kZW50IGZyb20gY2Vuc29yc2hpcCB3aXRoIFwiZnJlZVwiIG1lYW5pbmcgemVybyBjb3N0IHRvIHN1YnNjcmliZXJzLicsXG4gICAgICAgIGtpbmQ6ICdjb3JyZWN0JyxcbiAgICAgICAgZmVlZGJhY2s6ICdDcmlzcCByZXBhaXI6IGV4cG9zZXMgdGhlIHR3byBkaXN0aW5jdCBzZW5zZXMgb2YgXCJmcmVlXCIuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZXFfM19iJyxcbiAgICAgICAgdGV4dDogJ0NoZWFwc2thdGVzIHdobyByZWZ1c2UgdG8gcGF5IGZvciBqb3VybmFsaXNtIGp1c3QgaW52ZW50IGZha2UgY29uc3RpdHV0aW9uYWwgYXJndW1lbnRzLicsXG4gICAgICAgIGtpbmQ6ICdhZF9ob21pbmVtJyxcbiAgICAgICAgZmVlZGJhY2s6ICdBZCBob21pbmVtISBLZWVwIHRoZSBjcml0aXF1ZSBzdHJpY3RseSBvbiB0aGUgd29yZCBzaGlmdC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdlcV8zX2MnLFxuICAgICAgICB0ZXh0OiAnTmV3c3BhcGVycyBuZWVkIGFkIHJldmVudWUgdG9vLCBzbyBzdWJzY3JpcHRpb25zIHNob3VsZCBvbmx5IGJlIGhhbGYgcHJpY2UuJyxcbiAgICAgICAga2luZDogJ3dlYWsnLFxuICAgICAgICBmZWVkYmFjazogJ1dlYWsgcmVwYWlyOiBiYXJnYWlucyBvdmVyIHByaWNpbmcgaW5zdGVhZCBvZiBpZGVudGlmeWluZyB0aGUgZXF1aXZvY2F0aW9uLicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2VxXzQnLFxuICAgIG1lZGlhVHlwZTogJ29wZWQnLFxuICAgIHNvdXJjZTogJ0hhcmJvciBDaHJvbmljbGUnLFxuICAgIGhlYWRsaW5lOiAnXCJSaWdodFwiIHRvIFNwZWVkIENsYWltJyxcbiAgICBjbGFpbTpcbiAgICAgICdcIlRoZSBsYXcgZ2l2ZXMgZHJpdmVycyB0aGUgcmlnaHQgdG8gdXNlIHB1YmxpYyBoaWdod2F5cywgYW5kIGl0IGlzIGFsd2F5cyByaWdodCB0byBleGVyY2lzZSB5b3VyIHJpZ2h0c1x1MjAxNHNvIHNwZWVkaW5nIG9uIGFuIGVtcHR5IGhpZ2h3YXkgaXMgbW9yYWxseSByaWdodC5cIicsXG4gICAgZmFsbGFjeTogJ2VxdWl2b2NhdGlvbicsXG4gICAgZXhwbGFuYXRpb246ICdTbGlkZXMgYmV0d2VlbiBcInJpZ2h0XCIgKGxlZ2FsIHBlcm1pc3Npb24pIGFuZCBcInJpZ2h0XCIgKG1vcmFsbHkganVzdGlmaWVkKS4nLFxuICAgIGNvcnJlY3Rpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZXFfNF9hJyxcbiAgICAgICAgdGV4dDogJ1RoaXMgc2hpZnRzIFwicmlnaHRcIiBmcm9tIGEgY29uZGl0aW9uYWwgbGVnYWwgcHJpdmlsZWdlIHRvIHVuY29uZGl0aW9uYWwgbW9yYWwgYXBwcm92YWwsIGlnbm9yaW5nIHNhZmV0eSBsaW1pdHMuJyxcbiAgICAgICAga2luZDogJ2NvcnJlY3QnLFxuICAgICAgICBmZWVkYmFjazogJ0V4YWN0IHJlcGFpcjogc2VwYXJhdGVzIGxlZ2FsIHByaXZpbGVnZSBmcm9tIG1vcmFsIGp1c3RpZmljYXRpb24uJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZXFfNF9iJyxcbiAgICAgICAgdGV4dDogJ1JlY2tsZXNzIHNwZWVkIGRlbW9ucyBhbHdheXMgd3JpdGUgc2VsZi1zZXJ2aW5nIG9wLWVkcyB0byBleGN1c2UgZGFuZ2Vyb3VzIGRyaXZpbmcuJyxcbiAgICAgICAga2luZDogJ2FkX2hvbWluZW0nLFxuICAgICAgICBmZWVkYmFjazogJ0FkIGhvbWluZW0hIEV4cG9zZSB0aGUgZG91YmxlIG1lYW5pbmcgd2l0aG91dCBuYW1lLWNhbGxpbmcuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZXFfNF9jJyxcbiAgICAgICAgdGV4dDogJ0hpZ2h3YXlzIGFyZSBuZXZlciB0cnVseSBlbXB0eSwgc28gc29tZW9uZSBjb3VsZCBzdGlsbCBnZXQgaHVydC4nLFxuICAgICAgICBraW5kOiAnd2VhaycsXG4gICAgICAgIGZlZWRiYWNrOiAnV2VhayByZXBhaXI6IG1pc3NlcyB0aGUgd29yZC1tZWFuaW5nIHNoaWZ0IGRyaXZpbmcgdGhlIGFyZ3VtZW50LicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5cbiAgLy8gPT09PT09PT09PT09PT09PT0gTU9WSU5HIFRIRSBHT0FMUE9TVFMgKDQpID09PT09PT09PT09PT09PT09XG4gIHtcbiAgICBpZDogJ21nXzEnLFxuICAgIG1lZGlhVHlwZTogJ3BvZGNhc3QnLFxuICAgIHNvdXJjZTogJ1RyYW5zaXQgV2F0Y2ggQ2FzdCcsXG4gICAgaGVhZGxpbmU6ICdIZWF0LVB1bXAgUGlsb3QgU2hpZnQnLFxuICAgIGNsYWltOlxuICAgICAgJ1wiU3VyZSwgSSBzYWlkIElcdTIwMTlkIGJhY2sgaGVhdCBwdW1wcyBpZiB0aGV5IHdvcmtlZCBhdCAtMTBcdTAwQjBDXHUyMDE0YW5kIHRoZSBjaXR5IHBpbG90IGRpZFx1MjAxNGJ1dCB1bnRpbCB0aGV5IHJ1biBzaWxlbnRseSBhdCAtNDBcdTAwQjBDIGR1cmluZyBhIGJsaXp6YXJkLCB0aGV5XHUyMDE5cmUgYSBmYWlsdXJlLlwiJyxcbiAgICBmYWxsYWN5OiAnbW92aW5nX2dvYWxwb3N0cycsXG4gICAgZXhwbGFuYXRpb246ICdPbmNlIHRoZSBzdGF0ZWQgYmVuY2htYXJrICgtMTBcdTAwQjBDKSBpcyBtZXQsIGFuIGV4dHJlbWUgbmV3IHN0YW5kYXJkIGlzIGRlbWFuZGVkLicsXG4gICAgY29ycmVjdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtZ18xX2EnLFxuICAgICAgICB0ZXh0OiAnVGhlIHBpbG90IG1ldCB0aGUgb3JpZ2luYWwgLTEwXHUwMEIwQyBiZW5jaG1hcms7IHJhaXNpbmcgdGhlIGJhciB0byAtNDBcdTAwQjBDIGFmdGVyIHRoZSBmYWN0IG1vdmVzIHRoZSBnb2FscG9zdHMuJyxcbiAgICAgICAga2luZDogJ2NvcnJlY3QnLFxuICAgICAgICBmZWVkYmFjazogJ0NsZWFuIHJlcGFpcjogaG9sZHMgdGhlIGRlYmF0ZSB0byB0aGUgYWdyZWVkLXVwb24gZXZpZGVuY2Ugc3RhbmRhcmQuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbWdfMV9iJyxcbiAgICAgICAgdGV4dDogJ1N0dWJib3JuIG9pbC1mdXJuYWNlIGZhbmF0aWNzIHdpbGwgbmV2ZXIgYWRtaXQgd2hlbiB0aGV5IGFyZSBwcm92ZW4gd3JvbmcuJyxcbiAgICAgICAga2luZDogJ2FkX2hvbWluZW0nLFxuICAgICAgICBmZWVkYmFjazogJ0FkIGhvbWluZW0hIFBvaW50IG91dCB0aGUgc2hpZnRpbmcgY3JpdGVyaW9uIHdpdGhvdXQgYXR0YWNraW5nIHRoZSBzcGVha2VyLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ21nXzFfYycsXG4gICAgICAgIHRleHQ6ICdPdXIgY2l0eSByYXJlbHkgcmVhY2hlcyAtNDBcdTAwQjBDLCB0aG91Z2ggYmxpenphcmRzIGNhbiBzdGlsbCBrbm9jayBvdXQgcG93ZXIgbGluZXMuJyxcbiAgICAgICAga2luZDogJ3dlYWsnLFxuICAgICAgICBmZWVkYmFjazogJ1dlYWsgcmVwYWlyOiBjaGF0cyBhYm91dCB3ZWF0aGVyIHdpdGhvdXQgZmxhZ2dpbmcgdGhlIG1vdmVkIHN0YW5kYXJkLicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ21nXzInLFxuICAgIG1lZGlhVHlwZTogJ29wZWQnLFxuICAgIHNvdXJjZTogJ0JlYWNvbiBPcGluaW9uJyxcbiAgICBoZWFkbGluZTogJ1NvbGFyIEdyaWQgUmVsaWFiaWxpdHknLFxuICAgIGNsYWltOlxuICAgICAgJ1wiWWVzLCBiYXR0ZXJ5IHN0b3JhZ2UgcGFzc2VkIHRoZSAyNC1ob3VyIG91dGFnZSB0ZXN0IEkgZGVtYW5kZWQgbGFzdCB5ZWFyLCB5ZXQgaXQgc3RpbGwgZG9lc25cdTIwMTl0IGNvdW50IHVubGVzcyBpdCBwb3dlcnMgdGhlIHdob2xlIHN0YXRlIGZvciB0aHJlZSBzdHJhaWdodCBtb250aHMuXCInLFxuICAgIGZhbGxhY3k6ICdtb3ZpbmdfZ29hbHBvc3RzJyxcbiAgICBleHBsYW5hdGlvbjogJ0Rpc21pc3NlcyBhIHNhdGlzZmllZCB0ZXN0IGJ5IHN1YnN0aXR1dGluZyBhIGZhciBoYXJkZXIgcG9zdC1ob2MgcmVxdWlyZW1lbnQuJyxcbiAgICBjb3JyZWN0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ21nXzJfYScsXG4gICAgICAgIHRleHQ6ICdEZW1hbmRpbmcgYSB0aHJlZS1tb250aCBzdGFuZGFyZCBvbmx5IGFmdGVyIHRoZSAyNC1ob3VyIGJlbmNobWFyayB3YXMgbWV0IHVuZmFpcmx5IHNoaWZ0cyB0aGUgY3JpdGVyaWEgb2YgcHJvb2YuJyxcbiAgICAgICAga2luZDogJ2NvcnJlY3QnLFxuICAgICAgICBmZWVkYmFjazogJ1NoYXJwIGNvcnJlY3Rpb246IGhpZ2hsaWdodHMgdGhlIHBvc3QtaG9jIGNoYW5nZSBpbiB0ZXN0IHN0YW5kYXJkcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtZ18yX2InLFxuICAgICAgICB0ZXh0OiAnVGhpcyBkaXNob25lc3QgcHVuZGl0IGNsZWFybHkgd29ya3MgZm9yIGNvYWwgZXhlY3V0aXZlcyBhbmQgYXJndWVzIGluIGJhZCBmYWl0aC4nLFxuICAgICAgICBraW5kOiAnYWRfaG9taW5lbScsXG4gICAgICAgIGZlZWRiYWNrOiAnQWQgaG9taW5lbSEgQWRkcmVzcyB0aGUgc2hpZnRpbmcgYmVuY2htYXJrLCBub3QgdGhlIGF1dGhvclx1MjAxOXMgbW90aXZlcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtZ18yX2MnLFxuICAgICAgICB0ZXh0OiAnVGhyZWUgbW9udGhzIG9mIGJhdHRlcnkgc3RvcmFnZSBtaWdodCBiZSBwb3NzaWJsZSBpbiB0d2VudHkgeWVhcnMgd2l0aCBuZXdlciBjaGVtaXN0cnkuJyxcbiAgICAgICAga2luZDogJ3dlYWsnLFxuICAgICAgICBmZWVkYmFjazogJ01pc3NlcyB0aGUgZmFsbGFjeTogYWNjZXB0cyB0aGUgbW92ZWQgZ29hbHBvc3QgaW5zdGVhZCBvZiBjaGFsbGVuZ2luZyBpdC4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtZ18zJyxcbiAgICBtZWRpYVR5cGU6ICdjaGFydCcsXG4gICAgc291cmNlOiAnQ2l2aWMgTWV0cmljcyBMYWInLFxuICAgIGhlYWRsaW5lOiAnUmVhZGluZyBQcm9ncmFtIEJhciBSYWlzZScsXG4gICAgY2xhaW06XG4gICAgICAnXCJBdWRpdCBOb3RlOiBDcml0aWNzIGFza2VkIGZvciBhIDEwJSBsaXRlcmFjeSBnYWluOyB0aGUgcHJvZ3JhbSBhY2hpZXZlZCAxMyUsIHNvIGNyaXRpY3Mgbm93IHNheSBpdCBmYWlsZWQgYmVjYXVzZSBpdCBkaWRuXHUyMDE5dCByYWlzZSBtYXRoIHNjb3JlcyB0b28uXCInLFxuICAgIGZhbGxhY3k6ICdtb3ZpbmdfZ29hbHBvc3RzJyxcbiAgICBleHBsYW5hdGlvbjogJ0FkZHMgYW4gdW5yZWxhdGVkIG5ldyBtZXRyaWMgYWZ0ZXIgdGhlIG9yaWdpbmFsIGxpdGVyYWN5IHRhcmdldCB3YXMgZXhjZWVkZWQuJyxcbiAgICBjb3JyZWN0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ21nXzNfYScsXG4gICAgICAgIHRleHQ6ICdKdWRnaW5nIGEgcmVhZGluZyBwcm9ncmFtIGJ5IG1hdGggc2NvcmVzIGFmdGVyIGl0IHN1cnBhc3NlZCBpdHMgMTAlIGxpdGVyYWN5IGdvYWwgY2hhbmdlcyB0aGUgZXZhbHVhdGlvbiBzdGFuZGFyZCBtaWQtc3RyZWFtLicsXG4gICAgICAgIGtpbmQ6ICdjb3JyZWN0JyxcbiAgICAgICAgZmVlZGJhY2s6ICdBY2N1cmF0ZSByZXBhaXI6IGVuZm9yY2VzIGNvbnNpc3RlbmN5IGluIGV2YWx1YXRpb24gY3JpdGVyaWEuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbWdfM19iJyxcbiAgICAgICAgdGV4dDogJ0JpdHRlciBjcml0aWNzIGp1c3Qgd2FudCBwdWJsaWMgc2Nob29scyB0byBmYWlsIHNvIHRoZXkgY2FuIGNvbXBsYWluIG9uIFRWLicsXG4gICAgICAgIGtpbmQ6ICdhZF9ob21pbmVtJyxcbiAgICAgICAgZmVlZGJhY2s6ICdBZCBob21pbmVtISBLZWVwIHRoZSBjcml0aXF1ZSBvbiB0aGUgY2hhbmdlZCBzdGFuZGFyZC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtZ18zX2MnLFxuICAgICAgICB0ZXh0OiAnTWF0aCBpcyBoYXJkZXIgdG8gdGVhY2ggdGhhbiByZWFkaW5nLCBzbyBhIDEzJSBsaXRlcmFjeSBnYWluIGlzIHByZXR0eSBkZWNlbnQuJyxcbiAgICAgICAga2luZDogJ3dlYWsnLFxuICAgICAgICBmZWVkYmFjazogJ1dlYWsgcmVwYWlyOiBmYWlscyB0byBpZGVudGlmeSB0aGUgbW92ZWQgZXZhbHVhdGlvbiBzdGFuZGFyZC4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtZ180JyxcbiAgICBtZWRpYVR5cGU6ICdwb2RjYXN0JyxcbiAgICBzb3VyY2U6ICdDb25zdW1lciBMZW5zIFBvZCcsXG4gICAgaGVhZGxpbmU6ICdXYXRlciBGaWx0ZXIgVGVzdCBTaGlmdCcsXG4gICAgY2xhaW06XG4gICAgICAnXCJPa2F5LCB0aGUgbGFiIHZlcmlmaWVkIHRoZSBmaWx0ZXIgcmVtb3ZlcyA5OSUgb2YgbGVhZCBhcyBJIGFza2VkLCBidXQgdW5sZXNzIGl0IGFsc28gcmVtb3ZlcyBtaWNyb3BsYXN0aWNzIGFuZCB0YXN0ZXMgbGlrZSBzcHJpbmcgd2F0ZXIsIEkgY2FsbCBpdCB1c2VsZXNzLlwiJyxcbiAgICBmYWxsYWN5OiAnbW92aW5nX2dvYWxwb3N0cycsXG4gICAgZXhwbGFuYXRpb246ICdSZWplY3RzIGEgcHJvZHVjdCB0aGF0IG1ldCB0aGUgc3RhdGVkIHJlcXVpcmVtZW50IGJ5IHRhY2tpbmcgb24gbmV3IG9uZXMuJyxcbiAgICBjb3JyZWN0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ21nXzRfYScsXG4gICAgICAgIHRleHQ6ICdBZGRpbmcgbWljcm9wbGFzdGljcyBhbmQgdGFzdGUgdGVzdHMgYWZ0ZXIgdGhlIDk5JSBsZWFkIHN0YW5kYXJkIHdhcyBtZXQgbW92ZXMgdGhlIGdvYWxwb3N0cyByYXRoZXIgdGhhbiBldmFsdWF0aW5nIHRoZSBvcmlnaW5hbCBjbGFpbS4nLFxuICAgICAgICBraW5kOiAnY29ycmVjdCcsXG4gICAgICAgIGZlZWRiYWNrOiAnQ3Jpc3AgcmVwYWlyOiBzZXBhcmF0ZXMgdGhlIG9yaWdpbmFsIHZlcmlmaWVkIHN0YW5kYXJkIGZyb20gbmV3IGRlbWFuZHMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbWdfNF9iJyxcbiAgICAgICAgdGV4dDogJ05pdHBpY2t5IGluZmx1ZW5jZXJzIG9ubHkgdHJhc2ggZ29vZCBwcm9kdWN0cyB0byBmYXJtIGFuZ3J5IGVuZ2FnZW1lbnQuJyxcbiAgICAgICAga2luZDogJ2FkX2hvbWluZW0nLFxuICAgICAgICBmZWVkYmFjazogJ0FkIGhvbWluZW0hIENyaXRpcXVlIHRoZSBzaGlmdGluZyBjcml0ZXJpYSwgbm90IHRoZSBob3N0LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ21nXzRfYycsXG4gICAgICAgIHRleHQ6ICdUYXAgd2F0ZXIgYWxyZWFkeSB0YXN0ZXMgZmluZSBpbiBtb3N0IGNpdGllcyBpZiB5b3UgY2hpbGwgaXQgaW4gdGhlIGZyaWRnZS4nLFxuICAgICAgICBraW5kOiAnd2VhaycsXG4gICAgICAgIGZlZWRiYWNrOiAnV2VhayByZXBhaXI6IGlnbm9yZXMgdGhlIGxvZ2ljYWwgc2hpZnQgaW4gcHJvb2Ygc3RhbmRhcmRzLicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5cbiAgLy8gPT09PT09PT09PT09PT09PT0gU1VSVklWT1JTSElQIEJJQVMgKDQpID09PT09PT09PT09PT09PT09XG4gIHtcbiAgICBpZDogJ3NiXzEnLFxuICAgIG1lZGlhVHlwZTogJ2NoYXJ0JyxcbiAgICBzb3VyY2U6ICdTdGFydHVwIFB1bHNlIENoYXJ0JyxcbiAgICBoZWFkbGluZTogJ0Ryb3BvdXQgRm91bmRlciBNeXRoJyxcbiAgICBjbGFpbTpcbiAgICAgICdcIkluZm9ncmFwaGljOiA2IG9mIHRoZSB0b3AgMTAgdW5pY29ybiB0ZWNoIGZvdW5kZXJzIGxlZnQgY29sbGVnZSBlYXJseVx1MjAxNHByb3ZpbmcgZHJvcHBpbmcgb3V0IGlzIHRoZSBzbWFydGVzdCBwYXRoIHRvIGJ1aWxkaW5nIGEgYmlsbGlvbi1kb2xsYXIgZmlybS5cIicsXG4gICAgZmFsbGFjeTogJ3N1cnZpdm9yc2hpcF9iaWFzJyxcbiAgICBleHBsYW5hdGlvbjogJ0NvdW50cyBvbmx5IHJhcmUgd2lubmVycyB3aGlsZSBvbWl0dGluZyB0aG91c2FuZHMgb2YgZHJvcG91dHMgd2hvc2UgdmVudHVyZXMgZmFpbGVkLicsXG4gICAgY29ycmVjdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzYl8xX2EnLFxuICAgICAgICB0ZXh0OiAnTG9va2luZyBvbmx5IGF0IHRvcCB1bmljb3JuIGZvdW5kZXJzIGlnbm9yZXMgdGhlIHZhc3QgbWFqb3JpdHkgb2YgZHJvcG91dHMgd2hvc2Ugc3RhcnR1cHMgZmFpbGVkLCBza2V3aW5nIHRoZSBvZGRzLicsXG4gICAgICAgIGtpbmQ6ICdjb3JyZWN0JyxcbiAgICAgICAgZmVlZGJhY2s6ICdFeGFjdCByZXBhaXI6IGJyaW5ncyB0aGUgbWlzc2luZyBmYWlsdXJlIGNvaG9ydCBiYWNrIGludG8gdmlldy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzYl8xX2InLFxuICAgICAgICB0ZXh0OiAnVGVjaC1icm8gY2hhcnQgbWFrZXJzIGFyZSBjbHVlbGVzcyBoeXBlLW1lcmNoYW50cyB3aG8gc2hvdWxkblx1MjAxOXQgYWR2aXNlIHN0dWRlbnRzLicsXG4gICAgICAgIGtpbmQ6ICdhZF9ob21pbmVtJyxcbiAgICAgICAgZmVlZGJhY2s6ICdBZCBob21pbmVtISBSZXBhaXIgdGhlIG1pc3NpbmctZGF0YSBlcnJvciByZXNwZWN0ZnVsbHkuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnc2JfMV9jJyxcbiAgICAgICAgdGV4dDogJ0NvbGxlZ2UgdHVpdGlvbiBpcyB2ZXJ5IGV4cGVuc2l2ZSwgc28gc29tZSBzdHVkZW50cyBoYXZlIGdvb2QgZmluYW5jaWFsIHJlYXNvbnMgdG8gbGVhdmUuJyxcbiAgICAgICAga2luZDogJ3dlYWsnLFxuICAgICAgICBmZWVkYmFjazogJ1dlYWsgcmVwYWlyOiBtaXNzZXMgdGhlIG9taXR0ZWQgZmFpbHVyZSBkYXRhIGNvbXBsZXRlbHkuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2JfMicsXG4gICAgbWVkaWFUeXBlOiAnb3BlZCcsXG4gICAgc291cmNlOiAnSGVyaXRhZ2UgSG9tZSBEYWlseScsXG4gICAgaGVhZGxpbmU6ICcxOTIwcyBBcmNoaXRlY3R1cmUgQ2xhaW0nLFxuICAgIGNsYWltOlxuICAgICAgJ1wiV2FsayB0aHJvdWdoIE9sZCBUb3duIGFuZCBldmVyeSAxOTIwcyBicmljayBob3VzZSBpcyBzdGlsbCByb2NrLXNvbGlkXHUyMDE0cHJvb2YgdGhhdCBidWlsZGVycyBhIGNlbnR1cnkgYWdvIGNvbnN0cnVjdGVkIGZhciBzdHJvbmdlciBob21lcyB0aGFuIHRvZGF5LlwiJyxcbiAgICBmYWxsYWN5OiAnc3Vydml2b3JzaGlwX2JpYXMnLFxuICAgIGV4cGxhbmF0aW9uOiAnT25seSB0aGUgc3R1cmRpZXIgMTkyMHMgaG9tZXMgc3Vydml2ZWQ7IHBvb3JseSBidWlsdCBvbmVzIHdlcmUgYWxyZWFkeSBkZW1vbGlzaGVkLicsXG4gICAgY29ycmVjdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzYl8yX2EnLFxuICAgICAgICB0ZXh0OiAnT25seSB0aGUgYmVzdC1idWlsdCAxOTIwcyBob21lcyByZW1haW4gc3RhbmRpbmcgdG9kYXksIHdoaWxlIHRoZSBwb29ybHkgYnVpbHQgb25lcyB3ZXJlIGRlbW9saXNoZWQgYW5kIGFyZSBtaXNzaW5nIGZyb20gdmlldy4nLFxuICAgICAgICBraW5kOiAnY29ycmVjdCcsXG4gICAgICAgIGZlZWRiYWNrOiAnVGV4dGJvb2sgcmVwYWlyOiBhY2NvdW50cyBmb3IgdGhlIHZhbmlzaGVkIGhpc3RvcmljYWwgZmFpbHVyZXMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnc2JfMl9iJyxcbiAgICAgICAgdGV4dDogJ05vc3RhbGdpYyBjb2x1bW5pc3RzIGFsd2F5cyB3aGluZSBhYm91dCBtb2Rlcm4gbGlmZSBiZWNhdXNlIHRoZXkgaGF0ZSBjaGFuZ2UuJyxcbiAgICAgICAga2luZDogJ2FkX2hvbWluZW0nLFxuICAgICAgICBmZWVkYmFjazogJ0FkIGhvbWluZW0hIEV4cGxhaW4gdGhlIHNlbGVjdGlvbiBiaWFzIHdpdGhvdXQgbW9ja2luZyB0aGUgd3JpdGVyLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3NiXzJfYycsXG4gICAgICAgIHRleHQ6ICdNb2Rlcm4gaG9tZXMgaGF2ZSBtdWNoIGJldHRlciBpbnN1bGF0aW9uIGFuZCBlbGVjdHJpY2FsIHdpcmluZyB0aGFuIGJyaWNrIGhvdXNlcy4nLFxuICAgICAgICBraW5kOiAnd2VhaycsXG4gICAgICAgIGZlZWRiYWNrOiAnV2VhayByZXBhaXI6IGNoYW5nZXMgdGhlIGNvbXBhcmlzb24gbWV0cmljIGluc3RlYWQgb2YgZml4aW5nIHRoZSBzYW1wbGUgYmlhcy4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzYl8zJyxcbiAgICBtZWRpYVR5cGU6ICdwb2RjYXN0JyxcbiAgICBzb3VyY2U6ICdJbnZlc3RvciBFY2hvIFBvZCcsXG4gICAgaGVhZGxpbmU6ICdNdXR1YWwgRnVuZCBUcmFjayBSZWNvcmQnLFxuICAgIGNsYWltOlxuICAgICAgJ1wiRXZlcnkgYWN0aXZlIGZ1bmQgY3VycmVudGx5IGxpc3RlZCBvbiBvdXIgcGxhdGZvcm0gYmVhdCB0aGUgaW5kZXggb3ZlciB0aGUgbGFzdCBkZWNhZGVcdTIwMTRzaG93aW5nIGFjdGl2ZSBzdG9jayBwaWNraW5nIHJlbGlhYmx5IG91dHBlcmZvcm1zLlwiJyxcbiAgICBmYWxsYWN5OiAnc3Vydml2b3JzaGlwX2JpYXMnLFxuICAgIGV4cGxhbmF0aW9uOiAnVW5kZXJwZXJmb3JtaW5nIGZ1bmRzIHdlcmUgY2xvc2VkIG9yIG1lcmdlZCBhbmQgZXhjbHVkZWQgZnJvbSB0aGUgY3VycmVudCByb3N0ZXIuJyxcbiAgICBjb3JyZWN0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3NiXzNfYScsXG4gICAgICAgIHRleHQ6ICdNZWFzdXJpbmcgb25seSBjdXJyZW50bHkgYWN0aXZlIGZ1bmRzIG9taXRzIGNsb3NlZCBhbmQgbWVyZ2VkIHVuZGVycGVyZm9ybWVycywgaW5mbGF0aW5nIHRoZSBhcHBhcmVudCBzdWNjZXNzIHJhdGUuJyxcbiAgICAgICAga2luZDogJ2NvcnJlY3QnLFxuICAgICAgICBmZWVkYmFjazogJ0NyaXNwIHJlcGFpcjogaWRlbnRpZmllcyB0aGUgZGVsaXN0ZWQvY2xvc2VkIGZ1bmRzIG1pc3NpbmcgZnJvbSB0aGUgZGF0YXNldC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzYl8zX2InLFxuICAgICAgICB0ZXh0OiAnRnVuZCBtYW5hZ2VycyBhcmUgc2xpY2sgc2FsZXNwZW9wbGUgd2hvIGFsd2F5cyByaWcgY2hhcnRzIHRvIGNvbGxlY3QgZmF0IGZlZXMuJyxcbiAgICAgICAga2luZDogJ2FkX2hvbWluZW0nLFxuICAgICAgICBmZWVkYmFjazogJ0FkIGhvbWluZW0hIFBvaW50IG91dCB0aGUgb21pdHRlZCBjbG9zZWQgZnVuZHMgd2l0aG91dCBwZXJzb25hbCBpbnN1bHRzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3NiXzNfYycsXG4gICAgICAgIHRleHQ6ICdUZW4geWVhcnMgaXMgYSBzaG9ydCBwZXJpb2QgaW4gZmluYW5jZSwgc28gaW5kZXggZnVuZHMgbWlnaHQgY2F0Y2ggdXAgbGF0ZXIuJyxcbiAgICAgICAga2luZDogJ3dlYWsnLFxuICAgICAgICBmZWVkYmFjazogJ1dlYWsgcmVwYWlyOiBvdmVybG9va3Mgd2h5IHRoZSBjdXJyZW50IGZ1bmQgbGlzdCBpcyBiaWFzZWQuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2JfNCcsXG4gICAgbWVkaWFUeXBlOiAnY2hhcnQnLFxuICAgIHNvdXJjZTogJ0NpdmljIFRyYW5zaXQgTGFiJyxcbiAgICBoZWFkbGluZTogJ0FwcC1Pbmx5IFJpZGVyIFN1cnZleScsXG4gICAgY2xhaW06XG4gICAgICAnXCJTdXJ2ZXkgQ2hhcnQ6IDk0JSBvZiByaWRlcnMgd2hvIGNvbXBsZXRlZCBvdXIgaW4tYXBwIGNoZWNrb3V0IHBvbGwgbG92ZSB0aGUgbmV3IHRhcC1vbmx5IGZhcmUgYXBwXHUyMDE0cHJvdmluZyB0aGUgY2FzaGxlc3Mgc3dpdGNoIGhhcyBuZWFyLXVuaXZlcnNhbCBzdXBwb3J0LlwiJyxcbiAgICBmYWxsYWN5OiAnc3Vydml2b3JzaGlwX2JpYXMnLFxuICAgIGV4cGxhbmF0aW9uOiAnU2FtcGxlcyBvbmx5IHJpZGVycyB3aG8gc3VjY2Vzc2Z1bGx5IHVzZWQgdGhlIGFwcCwgZXhjbHVkaW5nIHRob3NlIGxvY2tlZCBvdXQgYnkgaXQuJyxcbiAgICBjb3JyZWN0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3NiXzRfYScsXG4gICAgICAgIHRleHQ6ICdQb2xsaW5nIG9ubHkgcmlkZXJzIHdobyBmaW5pc2hlZCBhbiBpbi1hcHAgY2hlY2tvdXQgZXhjbHVkZXMgcGVvcGxlIHdpdGhvdXQgc21hcnRwaG9uZXMgb3IgdGhvc2Ugd2hvIGFiYW5kb25lZCB0aGUgYXBwLicsXG4gICAgICAgIGtpbmQ6ICdjb3JyZWN0JyxcbiAgICAgICAgZmVlZGJhY2s6ICdTcG90LW9uIGNvcnJlY3Rpb246IHJlc3RvcmVzIHRoZSBleGNsdWRlZCBub24tYXBwIHJpZGVycyB0byB0aGUgcGljdHVyZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzYl80X2InLFxuICAgICAgICB0ZXh0OiAnVHJhbnNpdCBidXJlYXVjcmF0cyBhcmUgbGF6eSBhbmQgZG9uXHUyMDE5dCBjYXJlIGFib3V0IHNlbmlvcnMgb3IgbG93LWluY29tZSByaWRlcnMuJyxcbiAgICAgICAga2luZDogJ2FkX2hvbWluZW0nLFxuICAgICAgICBmZWVkYmFjazogJ0FkIGhvbWluZW0hIERpYWdub3NlIHRoZSBzYW1wbGluZyBvbWlzc2lvbiBvYmplY3RpdmVseS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzYl80X2MnLFxuICAgICAgICB0ZXh0OiAnQSA5NCUgYXBwcm92YWwgcmF0aW5nIGlzIHN1c3BpY2lvdXNseSBoaWdoLCBzbyB0aGUgYWdlbmN5IHByb2JhYmx5IGZha2VkIHRoZSBudW1iZXJzLicsXG4gICAgICAgIGtpbmQ6ICd3ZWFrJyxcbiAgICAgICAgZmVlZGJhY2s6ICdXZWFrIHJlcGFpcjogYWxsZWdlcyBmcmF1ZCBpbnN0ZWFkIG9mIGlkZW50aWZ5aW5nIHRoZSBzdXJ2aXZvcnNoaXAgc2FtcGxpbmcgYmlhcy4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ2JhZGdlJ1xuICB8ICdzdGFtcCdcbiAgfCAnc3VjY2VzcydcbiAgfCAnZXJyb3InXG4gIHwgJ3BlZXInXG4gIHwgJ2FsZXJ0J1xuICB8ICdjbGVhcidcbiAgfCAnc2xpZGUnO1xuXG5jb25zdCBUUkFDS1M6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fbmV3c3Jvb20ubXAzJyxcbiAgYmFkZ2U6ICdhc3NldHMvYXVkaW8vc2Z4X2JhZGdlLndhdicsXG4gIHN0YW1wOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdGFtcC53YXYnLFxuICBzdWNjZXNzOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdWNjZXNzLndhdicsXG4gIGVycm9yOiAnYXNzZXRzL2F1ZGlvL3NmeF9lcnJvci53YXYnLFxuICBwZWVyOiAnYXNzZXRzL2F1ZGlvL3NmeF9wZWVyLndhdicsXG4gIGFsZXJ0OiAnYXNzZXRzL2F1ZGlvL3NmeF9hbGVydC53YXYnLFxuICBjbGVhcjogJ2Fzc2V0cy9hdWRpby9zZnhfY2xlYXIud2F2JyxcbiAgc2xpZGU6ICdhc3NldHMvYXVkaW8vc2Z4X3NsaWRlLndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgRGVza0F1ZGlvIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbG9hZGluZ1Byb21pc2U6IFByb21pc2U8dm9pZD4gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjMyLFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdsb2dpY19kZXNrX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogMzUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5sb2FkaW5nUHJvbWlzZSkge1xuICAgICAgdGhpcy5sb2FkaW5nUHJvbWlzZSA9IHRoaXMubWFuYWdlclxuICAgICAgICAubG9hZChUUkFDS1MpXG4gICAgICAgIC50aGVuKCgpID0+IHtcbiAgICAgICAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgICAgICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgICAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICAgICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfSlcbiAgICAgICAgLmNhdGNoKCgpID0+IHtcbiAgICAgICAgICAvLyBHcmFjZWZ1bCBmYWxsYmFjayBpZiBhdWRpbyBkZWNvZGUgZmFpbHMgaW4gaGVhZGxlc3MgYnJvd3NlclxuICAgICAgICB9KTtcbiAgICB9IGVsc2UgaWYgKHRoaXMubG9hZGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNDAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5KGtleTogU2Z4S2V5LCBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlciB9KTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KGtleSwge1xuICAgICAgdm9sdW1lOiBvcHRzPy52b2x1bWUgPz8gMC43NSxcbiAgICAgIGppdHRlcjogb3B0cz8uaml0dGVyID8/IDAuMDQsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm1hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIuZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgRkFMTEFDWV9ERUZTLCBGQUxMQUNZX01BUCB9IGZyb20gJy4uL2RhdGEvY2xhaW1zJztcbmltcG9ydCB0eXBlIHsgRGVza1NjZW5lIH0gZnJvbSAnLi4vc2NlbmVzL0Rlc2tTY2VuZSc7XG5pbXBvcnQgdHlwZSB7IEZhbGxhY3lJZCwgRmVlZGJhY2tCYW5uZXIsIEh1ZFNuYXBzaG90IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgRGVza1VJIHtcbiAgcHJpdmF0ZSBzY2VuZTogRGVza1NjZW5lO1xuICBwcml2YXRlIGlzQ29hcnNlOiBib29sZWFuO1xuICBwcml2YXRlIGZlZWRiYWNrVGltZW91dDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbGFzdEZvY3VzZWRVaWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxhc3RGb2N1c2VkU3RhZ2U6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuXG4gIC8vIERPTSBlbGVtZW50c1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkVG9wOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25zb2xlQm90dG9tOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbE92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZlZWRiYWNrUGlsbDogSFRNTEVsZW1lbnQ7XG5cbiAgLy8gSFVEIGNvdW50ZXJzXG4gIHByaXZhdGUgZWxTaGlmdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxTY29yZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxTdHJlYWs6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQWNjdXJhY3k6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQ3JlZFZhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxDcmVkRmlsbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxQZWVyQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlbENsb2dCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsTXV0ZUJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxQYXVzZUJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCcmVha2luZ0Jhbm5lcjogSFRNTEVsZW1lbnQ7XG5cbiAgLy8gRG9zc2llciBlbGVtZW50c1xuICBwcml2YXRlIGVsTWVkaWFQaWxsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFNvdXJjZU5hbWU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQ2FyZFByb2dyZXNzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbENsYWltVGV4dDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxUaW1lckJhcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxBY3Rpb25IZWFkZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQmFkZ2VHcmlkOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbENvcnJlY3Rpb25MaXN0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFN3aXRjaEJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBib3VuZEtleURvd246IChlOiBLZXlib2FyZEV2ZW50KSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKHNjZW5lOiBEZXNrU2NlbmUpIHtcbiAgICB0aGlzLnNjZW5lID0gc2NlbmU7XG4gICAgdGhpcy5pc0NvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcyA/PyBmYWxzZTtcblxuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gICAgdGhpcy5odWRUb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRvcCcpITtcbiAgICB0aGlzLmNvbnNvbGVCb3R0b20gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGVzay1jb25zb2xlJykhO1xuICAgIHRoaXMubW9kYWxPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLW92ZXJsYXknKSE7XG4gICAgdGhpcy5mZWVkYmFja1BpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmVlZGJhY2stcGlsbCcpITtcblxuICAgIHRoaXMuZWxTaGlmdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2hpZnQnKSE7XG4gICAgdGhpcy5lbFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpITtcbiAgICB0aGlzLmVsU3RyZWFrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zdHJlYWsnKSE7XG4gICAgdGhpcy5lbEFjY3VyYWN5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1hY2N1cmFjeScpITtcbiAgICB0aGlzLmVsQ3JlZFZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtY3JlZC12YWwnKSE7XG4gICAgdGhpcy5lbENyZWRGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1jcmVkLWZpbGwnKSE7XG4gICAgdGhpcy5lbFBlZXJCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBlZXInKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmVsQ2xvZ0J0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvZycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuZWxNdXRlQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5lbFBhdXNlQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wYXVzZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuZWxCcmVha2luZ0Jhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdicmVha2luZy1iYW5uZXInKSE7XG5cbiAgICB0aGlzLmVsTWVkaWFQaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Rvc3NpZXItbWVkaWEnKSE7XG4gICAgdGhpcy5lbFNvdXJjZU5hbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZG9zc2llci1zb3VyY2UnKSE7XG4gICAgdGhpcy5lbENhcmRQcm9ncmVzcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkb3NzaWVyLXN0ZXAnKSE7XG4gICAgdGhpcy5lbENsYWltVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkb3NzaWVyLWNsYWltJykhO1xuICAgIHRoaXMuZWxUaW1lckJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkb3NzaWVyLXRpbWVyLWZpbGwnKSE7XG4gICAgdGhpcy5lbEFjdGlvbkhlYWRlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhY3Rpb24taGVhZGVyJykhO1xuICAgIHRoaXMuZWxCYWRnZUdyaWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFkZ2UtZ3JpZCcpITtcbiAgICB0aGlzLmVsQ29ycmVjdGlvbkxpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29ycmVjdGlvbi1saXN0JykhO1xuICAgIHRoaXMuZWxTd2l0Y2hCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN3aXRjaC1jYXJkJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLmJ1aWxkVGl0bGVMZWdlbmQoKTtcbiAgICB0aGlzLmJ1aWxkQmFkZ2VCdXR0b25zKCk7XG4gICAgdGhpcy5iaW5kQ29udHJvbHMoKTtcblxuICAgIHRoaXMuYm91bmRLZXlEb3duID0gKGU6IEtleWJvYXJkRXZlbnQpID0+IHRoaXMuaGFuZGxlS2V5RG93bihlKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHRoaXMuYm91bmRLZXlEb3duKTtcblxuICAgIHRoaXMuc2NlbmUuZXZlbnRzQnVzLm9uKCdodWQnLCAoc25hcDogSHVkU25hcHNob3QpID0+IHRoaXMucmVuZGVyKHNuYXApKTtcbiAgICB0aGlzLnNjZW5lLmV2ZW50c0J1cy5vbignZmVlZGJhY2snLCAoZmI6IEZlZWRiYWNrQmFubmVyKSA9PiB0aGlzLnNob3dGZWVkYmFjayhmYikpO1xuXG4gICAgLy8gUmVuZGVyIGluaXRpYWwgc25hcHNob3RcbiAgICB0aGlzLnJlbmRlcih0aGlzLnNjZW5lLmdldEh1ZFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFRpdGxlTGVnZW5kKCk6IHZvaWQge1xuICAgIGNvbnN0IGxlZ2VuZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1sZWdlbmQnKTtcbiAgICBpZiAoIWxlZ2VuZCkgcmV0dXJuO1xuICAgIGxlZ2VuZC5pbm5lckhUTUwgPSBGQUxMQUNZX0RFRlMubWFwKFxuICAgICAgKGYpID0+IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJsZWdlbmQtY2hpcFwiIHN0eWxlPVwiLS1iYWRnZS1jb2xvcjoke2YuY29sb3J9Oy0tYmFkZ2UtZ2xvdzoke2YuZ2xvd31cIj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJsZWdlbmQta2V5XCI+JHtmLmtleX08L3NwYW4+XG4gICAgICAgIDxkaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImxlZ2VuZC1uYW1lXCI+JHtmLm5hbWV9PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImxlZ2VuZC1oaW50XCI+JHtmLmhpbnR9PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+YFxuICAgICkuam9pbignJyk7XG5cbiAgICBjb25zdCBoaW50RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtY29udHJvbC1oaW50Jyk7XG4gICAgaWYgKGhpbnRFbCkge1xuICAgICAgaGludEVsLnRleHRDb250ZW50ID0gdGhpcy5pc0NvYXJzZVxuICAgICAgICA/ICdUYXAgY2FyZHMgb24gdGhlIGNvbnZleW9yLCB0YXAgYSBCaWFzIEJhZGdlLCB0aGVuIHBpY2sgdGhlIGNyaXNwIDEtc2VudGVuY2UgY29ycmVjdGlvbi4nXG4gICAgICAgIDogJ0NsaWNrIGNhcmRzIChvciBUYWIpIFx1MjAyMiBLZXlzIDFcdTIwMTM2IHRhZyBmYWxsYWNpZXMgXHUyMDIyIEtleXMgMVx1MjAxMzMgcGljayBjb3JyZWN0aW9ucyBcdTIwMjIgUiA9IFBlZXIgUmV2aWV3JztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQmFkZ2VCdXR0b25zKCk6IHZvaWQge1xuICAgIHRoaXMuZWxCYWRnZUdyaWQuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBkZWYgb2YgRkFMTEFDWV9ERUZTKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ2JpYXMtYmFkZ2UtYnRuJztcbiAgICAgIGJ0bi5kYXRhc2V0LmZhbGxhY3kgPSBkZWYuaWQ7XG4gICAgICBidG4uc3R5bGUuc2V0UHJvcGVydHkoJy0tYmFkZ2UtY29sb3InLCBkZWYuY29sb3IpO1xuICAgICAgYnRuLnN0eWxlLnNldFByb3BlcnR5KCctLWJhZGdlLWdsb3cnLCBkZWYuZ2xvdyk7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICA8c3BhbiBjbGFzcz1cImJhZGdlLWhvdGtleVwiPiR7ZGVmLmtleX08L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiYmFkZ2UtY29weVwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiYmFkZ2UtbmFtZVwiPiR7ZGVmLm5hbWV9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiYmFkZ2UtaGludFwiPiR7ZGVmLmhpbnR9PC9zcGFuPlxuICAgICAgICA8L3NwYW4+XG4gICAgICBgO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNjZW5lLnRhZ0ZhbGxhY3koZGVmLmlkIGFzIEZhbGxhY3lJZCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuZWxCYWRnZUdyaWQuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRDb250cm9scygpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFydEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKTtcbiAgICBzdGFydEJ0bj8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNjZW5lLnN0YXJ0TmV3R2FtZSgpKTtcblxuICAgIHRoaXMuZWxQZWVyQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zY2VuZS51c2VQZWVyUmV2aWV3KCkpO1xuICAgIHRoaXMuZWxDbG9nQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zY2VuZS5jbGVhckZyb250Q2xvZygpKTtcbiAgICB0aGlzLmVsTXV0ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2NlbmUudG9nZ2xlTXV0ZSgpKTtcbiAgICB0aGlzLmVsUGF1c2VCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBzbmFwID0gdGhpcy5zY2VuZS5nZXRIdWRTbmFwc2hvdCgpO1xuICAgICAgaWYgKHNuYXAuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMuc2NlbmUucGF1c2VHYW1lKCk7XG4gICAgICBlbHNlIGlmIChzbmFwLnNjcmVlbiA9PT0gJ3BhdXNlZCcpIHRoaXMuc2NlbmUucmVzdW1lR2FtZSgpO1xuICAgIH0pO1xuICAgIHRoaXMuZWxTd2l0Y2hCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNjZW5lLmZvY3VzTmV4dENhcmQoKSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUtleURvd24oZTogS2V5Ym9hcmRFdmVudCk6IHZvaWQge1xuICAgIGNvbnN0IHNuYXAgPSB0aGlzLnNjZW5lLmdldEh1ZFNuYXBzaG90KCk7XG4gICAgaWYgKGUua2V5ID09PSAnbScgfHwgZS5rZXkgPT09ICdNJykge1xuICAgICAgdGhpcy5zY2VuZS50b2dnbGVNdXRlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHNuYXAuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgdGhpcy5zY2VuZS5zdGFydE5ld0dhbWUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoZS5rZXkgPT09ICdFc2NhcGUnIHx8IGUua2V5ID09PSAncCcgfHwgZS5rZXkgPT09ICdQJykge1xuICAgICAgaWYgKHNuYXAuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMuc2NlbmUucGF1c2VHYW1lKCk7XG4gICAgICBlbHNlIGlmIChzbmFwLnNjcmVlbiA9PT0gJ3BhdXNlZCcpIHRoaXMuc2NlbmUucmVzdW1lR2FtZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChzbmFwLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICBpZiAoZS5rZXkgPT09ICdUYWInKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLnNjZW5lLmZvY3VzTmV4dENhcmQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoZS5rZXkgPT09ICdyJyB8fCBlLmtleSA9PT0gJ1InKSB7XG4gICAgICB0aGlzLnNjZW5lLnVzZVBlZXJSZXZpZXcoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoZS5rZXkgPT09ICcgJykge1xuICAgICAgaWYgKHNuYXAuY2xvZ3NDb3VudCA+IDApIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnNjZW5lLmNsZWFyRnJvbnRDbG9nKCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgZmMgPSBzbmFwLmZvY3VzZWRDYXJkO1xuICAgIGlmICghZmMpIHJldHVybjtcblxuICAgIGlmIChmYy5zdGFnZSA9PT0gJ2luc3BlY3QnKSB7XG4gICAgICBjb25zdCBpZHggPSBwYXJzZUludChlLmtleSwgMTApIC0gMTtcbiAgICAgIGlmIChpZHggPj0gMCAmJiBpZHggPCBGQUxMQUNZX0RFRlMubGVuZ3RoKSB7XG4gICAgICAgIHRoaXMuc2NlbmUudGFnRmFsbGFjeShGQUxMQUNZX0RFRlNbaWR4XS5pZCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChmYy5zdGFnZSA9PT0gJ2NvcnJlY3QnKSB7XG4gICAgICBjb25zdCBsb3dlciA9IGUua2V5LnRvTG93ZXJDYXNlKCk7XG4gICAgICBpZiAobG93ZXIgPT09ICcxJyB8fCBsb3dlciA9PT0gJ2EnKSB0aGlzLnNjZW5lLnBpY2tDb3JyZWN0aW9uKDApO1xuICAgICAgZWxzZSBpZiAobG93ZXIgPT09ICcyJyB8fCBsb3dlciA9PT0gJ2InKSB0aGlzLnNjZW5lLnBpY2tDb3JyZWN0aW9uKDEpO1xuICAgICAgZWxzZSBpZiAobG93ZXIgPT09ICczJyB8fCBsb3dlciA9PT0gJ2MnKSB0aGlzLnNjZW5lLnBpY2tDb3JyZWN0aW9uKDIpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2hvd0ZlZWRiYWNrKGZiOiBGZWVkYmFja0Jhbm5lcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmZlZWRiYWNrVGltZW91dCAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLmZlZWRiYWNrVGltZW91dCk7XG4gICAgfVxuICAgIHRoaXMuZmVlZGJhY2tQaWxsLmNsYXNzTmFtZSA9IGBmZWVkYmFjay1waWxsIHZpc2libGUgdG9uZS0ke2ZiLnRvbmV9YDtcbiAgICB0aGlzLmZlZWRiYWNrUGlsbC5pbm5lckhUTUwgPSBgPHN0cm9uZz4ke2ZiLnRpdGxlfTwvc3Ryb25nPjxzcGFuPiR7ZmIuZGV0YWlsfTwvc3Bhbj5gO1xuICAgIHRoaXMuZmVlZGJhY2tUaW1lb3V0ID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy5mZWVkYmFja1BpbGwuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIH0sIDI4MDApO1xuICB9XG5cbiAgcHVibGljIHJlbmRlcihzbmFwOiBIdWRTbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IGlzVGl0bGUgPSBzbmFwLnNjcmVlbiA9PT0gJ3RpdGxlJztcbiAgICBjb25zdCBpc1BsYXlpbmcgPSBzbmFwLnNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuICAgIGNvbnN0IGlzTW9kYWwgPVxuICAgICAgc25hcC5zY3JlZW4gPT09ICdwYXVzZWQnIHx8IHNuYXAuc2NyZWVuID09PSAnc2hpZnRfY2xlYXInIHx8IHNuYXAuc2NyZWVuID09PSAnZ2FtZW92ZXInO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzVGl0bGUpO1xuICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzVGl0bGUpO1xuICAgIHRoaXMuY29uc29sZUJvdHRvbS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBpc1RpdGxlKTtcbiAgICB0aGlzLm1vZGFsT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNNb2RhbCk7XG5cbiAgICAvLyBUb3AgSFVEIHN0YXRzXG4gICAgdGhpcy5lbFNoaWZ0LnRleHRDb250ZW50ID0gYFNISUZUICR7c25hcC5zaGlmdH0gKCR7c25hcC5jbGVhcmVkSW5TaGlmdH0vJHtzbmFwLnNoaWZ0VGFyZ2V0fSlgO1xuICAgIHRoaXMuZWxTY29yZS50ZXh0Q29udGVudCA9IGAke3NuYXAuc2NvcmUudG9Mb2NhbGVTdHJpbmcoKX1gO1xuICAgIHRoaXMuZWxTdHJlYWsudGV4dENvbnRlbnQgPSBgXHUwMEQ3JHtzbmFwLnN0cmVha31gO1xuICAgIHRoaXMuZWxBY2N1cmFjeS50ZXh0Q29udGVudCA9IGAke3NuYXAuYWNjdXJhY3l9JWA7XG5cbiAgICB0aGlzLmVsQ3JlZFZhbC50ZXh0Q29udGVudCA9IGAke3NuYXAuY3JlZGliaWxpdHl9JWA7XG4gICAgdGhpcy5lbENyZWRGaWxsLnN0eWxlLndpZHRoID0gYCR7c25hcC5jcmVkaWJpbGl0eX0lYDtcbiAgICB0aGlzLmVsQ3JlZEZpbGwuZGF0YXNldC5sZXZlbCA9XG4gICAgICBzbmFwLmNyZWRpYmlsaXR5ID4gNTUgPyAnaGlnaCcgOiBzbmFwLmNyZWRpYmlsaXR5ID4gMjggPyAnbWlkJyA6ICdsb3cnO1xuXG4gICAgLy8gUGVlciByZXZpZXcgYnV0dG9uXG4gICAgY29uc3QgcGVlclJlYWR5ID0gc25hcC5wZWVyQ2hhcmdlcyA+IDAgJiYgc25hcC5wZWVyQ29vbGRvd24gPD0gMCAmJiAhIXNuYXAuZm9jdXNlZENhcmQ7XG4gICAgdGhpcy5lbFBlZXJCdG4uZGlzYWJsZWQgPSAhcGVlclJlYWR5IHx8ICFpc1BsYXlpbmc7XG4gICAgY29uc3QgY2RUZXh0ID0gc25hcC5wZWVyQ29vbGRvd24gPiAwID8gYCAke01hdGguY2VpbChzbmFwLnBlZXJDb29sZG93bil9c2AgOiAnJztcbiAgICBjb25zdCBrZXlIaW50ID0gdGhpcy5pc0NvYXJzZSA/ICcnIDogJyBbUl0nO1xuICAgIHRoaXMuZWxQZWVyQnRuLnRleHRDb250ZW50ID0gYFBFRVIgUkVWSUVXICgke3NuYXAucGVlckNoYXJnZXN9KSR7Y2RUZXh0fSR7a2V5SGludH1gO1xuXG4gICAgLy8gUmVidXR0YWwgY2xvZyBjbGVhciBidXR0b25cbiAgICB0aGlzLmVsQ2xvZ0J0bi5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzbmFwLmNsb2dzQ291bnQgPT09IDApO1xuICAgIGlmIChzbmFwLmNsb2dzQ291bnQgPiAwKSB7XG4gICAgICB0aGlzLmVsQ2xvZ0J0bi50ZXh0Q29udGVudCA9IHRoaXMuaXNDb2Fyc2VcbiAgICAgICAgPyBgU0hSRUQgQ0xPRyAoJHtzbmFwLmNsb2dzQ291bnR9KWBcbiAgICAgICAgOiBgU0hSRUQgQ0xPRyAoJHtzbmFwLmNsb2dzQ291bnR9KSBbU1BBQ0VdYDtcbiAgICB9XG5cbiAgICB0aGlzLmVsTXV0ZUJ0bi50ZXh0Q29udGVudCA9IHNuYXAubXV0ZWQgPyAnTVVURUQnIDogJ0FVRElPJztcbiAgICB0aGlzLmVsUGF1c2VCdG4udGV4dENvbnRlbnQgPSBzbmFwLnNjcmVlbiA9PT0gJ3BhdXNlZCcgPyAnUkVTVU1FJyA6ICdQQVVTRSc7XG5cbiAgICB0aGlzLmVsQnJlYWtpbmdCYW5uZXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXNuYXAuYnJlYWtpbmdBY3RpdmUpO1xuXG4gICAgLy8gRG9zc2llciBwYW5lbFxuICAgIGNvbnN0IGZjID0gc25hcC5mb2N1c2VkQ2FyZDtcbiAgICB0aGlzLmVsU3dpdGNoQnRuLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNuYXAuYWN0aXZlQ2FyZHNDb3VudCA8PSAxKTtcblxuICAgIGlmICghZmMpIHtcbiAgICAgIHRoaXMuZWxNZWRpYVBpbGwudGV4dENvbnRlbnQgPSAnU1RBTkRCWSc7XG4gICAgICB0aGlzLmVsTWVkaWFQaWxsLmRhdGFzZXQubWVkaWEgPSAnbm9uZSc7XG4gICAgICB0aGlzLmVsU291cmNlTmFtZS50ZXh0Q29udGVudCA9ICdJTkNPTUlORyBRVUVVRSc7XG4gICAgICB0aGlzLmVsQ2FyZFByb2dyZXNzLnRleHRDb250ZW50ID0gJ0FXQUlUSU5HIENMQUlNJztcbiAgICAgIHRoaXMuZWxDbGFpbVRleHQudGV4dENvbnRlbnQgPSAnTmV4dCBwdWJsaWMgY2xhaW0gYXJyaXZpbmcgb24gdGhlIGNvbnZleW9yIGJlbHQuLi4nO1xuICAgICAgdGhpcy5lbFRpbWVyQmFyLnN0eWxlLndpZHRoID0gJzEwMCUnO1xuICAgICAgdGhpcy5lbEJhZGdlR3JpZC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZWxDb3JyZWN0aW9uTGlzdC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMubGFzdEZvY3VzZWRVaWQgPSBudWxsO1xuICAgICAgdGhpcy5sYXN0Rm9jdXNlZFN0YWdlID0gbnVsbDtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgbWVkaWFMYWJlbCA9XG4gICAgICAgIGZjLnRlbXBsYXRlLm1lZGlhVHlwZSA9PT0gJ3BvZGNhc3QnXG4gICAgICAgICAgPyAnUE9EQ0FTVCdcbiAgICAgICAgICA6IGZjLnRlbXBsYXRlLm1lZGlhVHlwZSA9PT0gJ29wZWQnXG4gICAgICAgICAgICA/ICdPUC1FRCdcbiAgICAgICAgICAgIDogJ0RBVEEgQ0hBUlQnO1xuXG4gICAgICB0aGlzLmVsTWVkaWFQaWxsLnRleHRDb250ZW50ID0gZmMuaXNCcmVha2luZyA/IGBCUkVBS0lORyAke21lZGlhTGFiZWx9YCA6IG1lZGlhTGFiZWw7XG4gICAgICB0aGlzLmVsTWVkaWFQaWxsLmRhdGFzZXQubWVkaWEgPSBmYy50ZW1wbGF0ZS5tZWRpYVR5cGU7XG4gICAgICB0aGlzLmVsU291cmNlTmFtZS50ZXh0Q29udGVudCA9IGAke2ZjLnRlbXBsYXRlLnNvdXJjZX0gXHUyMDE0ICR7ZmMudGVtcGxhdGUuaGVhZGxpbmV9YDtcblxuICAgICAgY29uc3QgcmF0aW8gPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIChmYy50aW1lTGVmdCAvIGZjLm1heFRpbWUpICogMTAwKSk7XG4gICAgICB0aGlzLmVsVGltZXJCYXIuc3R5bGUud2lkdGggPSBgJHtyYXRpb30lYDtcbiAgICAgIHRoaXMuZWxUaW1lckJhci5kYXRhc2V0LmxldmVsID0gcmF0aW8gPiA0NSA/ICdoaWdoJyA6IHJhdGlvID4gMjIgPyAnbWlkJyA6ICdsb3cnO1xuXG4gICAgICB0aGlzLmVsQ2xhaW1UZXh0LnRleHRDb250ZW50ID0gZmMudGVtcGxhdGUuY2xhaW07XG5cbiAgICAgIGlmIChmYy5zdGFnZSA9PT0gJ2luc3BlY3QnKSB7XG4gICAgICAgIHRoaXMuZWxDYXJkUHJvZ3Jlc3MudGV4dENvbnRlbnQgPSAnU1RFUCAxIC8gMiBcdTIwMjIgVEFHIEZBTExBQ1knO1xuICAgICAgICB0aGlzLmVsQ2FyZFByb2dyZXNzLmRhdGFzZXQuc3RlcCA9ICcxJztcbiAgICAgICAgdGhpcy5lbEFjdGlvbkhlYWRlci50ZXh0Q29udGVudCA9IHRoaXMuaXNDb2Fyc2VcbiAgICAgICAgICA/ICdUQVAgVEhFIEVYQUNUIEZBTExBQ1kgT1IgQ09HTklUSVZFIEJJQVM6J1xuICAgICAgICAgIDogJ1RBRyBUSEUgRVhBQ1QgRkFMTEFDWSBPUiBCSUFTIChLRVlTIDFcdTIwMTM2KTonO1xuICAgICAgICB0aGlzLmVsQmFkZ2VHcmlkLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgICB0aGlzLmVsQ29ycmVjdGlvbkxpc3QuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB9IGVsc2UgaWYgKGZjLnN0YWdlID09PSAnY29ycmVjdCcpIHtcbiAgICAgICAgY29uc3QgZkRlZiA9IEZBTExBQ1lfTUFQW2ZjLnRlbXBsYXRlLmZhbGxhY3ldO1xuICAgICAgICB0aGlzLmVsQ2FyZFByb2dyZXNzLnRleHRDb250ZW50ID0gYFNURVAgMiAvIDIgXHUyMDIyICR7ZkRlZi5zaG9ydE5hbWV9YDtcbiAgICAgICAgdGhpcy5lbENhcmRQcm9ncmVzcy5kYXRhc2V0LnN0ZXAgPSAnMic7XG4gICAgICAgIHRoaXMuZWxBY3Rpb25IZWFkZXIudGV4dENvbnRlbnQgPSB0aGlzLmlzQ29hcnNlXG4gICAgICAgICAgPyAnUElDSyBUSEUgMS1TRU5URU5DRSBDT1JSRUNUSU9OIChOTyBBRCBIT01JTkVNKTonXG4gICAgICAgICAgOiAnSVNTVUUgMS1TRU5URU5DRSBDT1JSRUNUSU9OIFx1MjAxNCBOTyBBRCBIT01JTkVNIChLRVlTIDFcdTIwMTMzKTonO1xuICAgICAgICB0aGlzLmVsQmFkZ2VHcmlkLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICB0aGlzLmVsQ29ycmVjdGlvbkxpc3QuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICAgICAgLy8gT25seSByZWJ1aWxkIGNvcnJlY3Rpb24gYnV0dG9ucyB3aGVuIGNhcmQgb3Igc3RhZ2UgY2hhbmdlZCBzbyBob3Zlci9jbGljayBzdGF5cyByb2NrIHNvbGlkXG4gICAgICAgIGlmICh0aGlzLmxhc3RGb2N1c2VkVWlkICE9PSBmYy51aWQgfHwgdGhpcy5sYXN0Rm9jdXNlZFN0YWdlICE9PSBmYy5zdGFnZSkge1xuICAgICAgICAgIHRoaXMuYnVpbGRDb3JyZWN0aW9uQnV0dG9ucyhmYy5zaHVmZmxlZENvcnJlY3Rpb25zKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICB0aGlzLmxhc3RGb2N1c2VkVWlkID0gZmMudWlkO1xuICAgICAgdGhpcy5sYXN0Rm9jdXNlZFN0YWdlID0gZmMuc3RhZ2U7XG4gICAgfVxuXG4gICAgLy8gTW9kYWwgY29udGVudCAob25seSByZWJ1aWxkIHdoZW4gc2NyZWVuIGNoYW5nZXMpXG4gICAgaWYgKGlzTW9kYWwpIHtcbiAgICAgIHRoaXMucmVuZGVyTW9kYWwoc25hcCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubW9kYWxPdmVybGF5LmRhdGFzZXQubW9kZSA9ICcnO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRDb3JyZWN0aW9uQnV0dG9ucyhvcHRpb25zOiB7IGlkOiBzdHJpbmc7IHRleHQ6IHN0cmluZyB9W10pOiB2b2lkIHtcbiAgICB0aGlzLmVsQ29ycmVjdGlvbkxpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgY29uc3QgbGFiZWxzID0gWycxJywgJzInLCAnMyddO1xuICAgIG9wdGlvbnMuZm9yRWFjaCgob3B0LCBpKSA9PiB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ2NvcnJlY3Rpb24tYnRuJztcbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxzcGFuIGNsYXNzPVwiY29yci1rZXlcIj4ke2xhYmVsc1tpXX08L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiY29yci10ZXh0XCI+JHtvcHQudGV4dH08L3NwYW4+XG4gICAgICBgO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zY2VuZS5waWNrQ29ycmVjdGlvbihpKSk7XG4gICAgICB0aGlzLmVsQ29ycmVjdGlvbkxpc3QuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyTW9kYWwoc25hcDogSHVkU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBtb2RlS2V5ID0gYCR7c25hcC5zY3JlZW59XyR7c25hcC5zaGlmdH1fJHtzbmFwLnNjb3JlfWA7XG4gICAgaWYgKHRoaXMubW9kYWxPdmVybGF5LmRhdGFzZXQubW9kZSA9PT0gbW9kZUtleSkgcmV0dXJuO1xuICAgIHRoaXMubW9kYWxPdmVybGF5LmRhdGFzZXQubW9kZSA9IG1vZGVLZXk7XG5cbiAgICBpZiAoc25hcC5zY3JlZW4gPT09ICdwYXVzZWQnKSB7XG4gICAgICB0aGlzLm1vZGFsT3ZlcmxheS5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYXJkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiPkRFU0sgUEFVU0VEPC9kaXY+XG4gICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj5TaGlmdCAke3NuYXAuc2hpZnR9IG9uIEhvbGQ8L2gyPlxuICAgICAgICAgIDxwIGNsYXNzPVwibW9kYWwtc3ViXCI+Q29udmV5b3Igc3RvcHBlZC4gQ3JlZGliaWxpdHkgYXQgJHtzbmFwLmNyZWRpYmlsaXR5fSUgXHUyMDIyIEFjY3VyYWN5ICR7c25hcC5hY2N1cmFjeX0lLjwvcD5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYWN0aW9uc1wiPlxuICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgaWQ9XCJtb2RhbC1yZXN1bWVcIiBjbGFzcz1cImN0YS1idG4gcHJpbWFyeVwiPlJFU1VNRSBTSElGVDwvYnV0dG9uPlxuICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgaWQ9XCJtb2RhbC1yZXN0YXJ0XCIgY2xhc3M9XCJjdGEtYnRuIHNlY29uZGFyeVwiPlJFU1RBUlQ8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXJlc3VtZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2NlbmUucmVzdW1lR2FtZSgpKTtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1yZXN0YXJ0Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zY2VuZS5zdGFydE5ld0dhbWUoKSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHNuYXAuc2NyZWVuID09PSAnc2hpZnRfY2xlYXInKSB7XG4gICAgICB0aGlzLm1vZGFsT3ZlcmxheS5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYXJkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlciBzdWNjZXNzXCI+U0hJRlQgJHtzbmFwLnNoaWZ0fSBDT01QTEVURTwvZGl2PlxuICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+UHVibGljIFJlY29yZCBEZWZlbmRlZDwvaDI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtZ3JpZFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtYm94XCI+PHNwYW4+U0NPUkU8L3NwYW4+PHN0cm9uZz4ke3NuYXAuc2NvcmUudG9Mb2NhbGVTdHJpbmcoKX08L3N0cm9uZz48L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWJveFwiPjxzcGFuPlNISUZUIEJPTlVTPC9zcGFuPjxzdHJvbmc+KyR7c25hcC5sYXN0U2hpZnRCb251c308L3N0cm9uZz48L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWJveFwiPjxzcGFuPkFDQ1VSQUNZPC9zcGFuPjxzdHJvbmc+JHtzbmFwLmFjY3VyYWN5fSU8L3N0cm9uZz48L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWJveFwiPjxzcGFuPkJFU1QgU1RSRUFLPC9zcGFuPjxzdHJvbmc+XHUwMEQ3JHtzbmFwLmJlc3RTdHJlYWt9PC9zdHJvbmc+PC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPHAgY2xhc3M9XCJtb2RhbC1zdWJcIj4rMTUlIENyZWRpYmlsaXR5IHJlc3RvcmVkICYgKzEgUGVlciBSZXZpZXcgY2hhcmdlIHJlYWR5IGZvciBTaGlmdCAke3NuYXAuc2hpZnQgKyAxfS48L3A+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWFjdGlvbnNcIj5cbiAgICAgICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGlkPVwibW9kYWwtbmV4dFwiIGNsYXNzPVwiY3RhLWJ0biBwcmltYXJ5XCI+U1RBUlQgU0hJRlQgJHtzbmFwLnNoaWZ0ICsgMX08L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLW5leHQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNjZW5lLnN0YXJ0TmV4dFNoaWZ0KCkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIEdhbWUgT3ZlclxuICAgIGNvbnN0IG1pc3NlZEh0bWwgPVxuICAgICAgc25hcC5taXNzZWRMb2cubGVuZ3RoID4gMFxuICAgICAgICA/IGA8ZGl2IGNsYXNzPVwibWlzc2VkLWxpc3RcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtaXNzZWQtdGl0bGVcIj5SRUNFTlQgRkFMTEFDSUVTIFRPIFJFVklFVzwvZGl2PlxuICAgICAgICAgICAgJHtzbmFwLm1pc3NlZExvZ1xuICAgICAgICAgICAgICAuc2xpY2UoMCwgMylcbiAgICAgICAgICAgICAgLm1hcChcbiAgICAgICAgICAgICAgICAobSkgPT4gYFxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtaXNzZWQtcm93XCI+XG4gICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1pc3NlZC10YWdcIiBzdHlsZT1cImNvbG9yOiR7RkFMTEFDWV9NQVBbbS5mYWxsYWN5XS5jb2xvcn1cIj4ke0ZBTExBQ1lfTUFQW20uZmFsbGFjeV0uc2hvcnROYW1lfTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWlzc2VkLWRlc2NcIj4ke20uaGVhZGxpbmV9IFx1MjAxNCAke20ucmVhc29ufTwvc3Bhbj5cbiAgICAgICAgICAgICAgICA8L2Rpdj5gXG4gICAgICAgICAgICAgIClcbiAgICAgICAgICAgICAgLmpvaW4oJycpfVxuICAgICAgICAgIDwvZGl2PmBcbiAgICAgICAgOiAnJztcblxuICAgIHRoaXMubW9kYWxPdmVybGF5LmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYXJkXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1raWNrZXIgZGFuZ2VyXCI+Q1JFRElCSUxJVFkgREVQTEVURUQ8L2Rpdj5cbiAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj5EZXNrIFdhdGNoZG9nIFJlcG9ydDwvaDI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWdyaWRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1ib3hcIj48c3Bhbj5GSU5BTCBTQ09SRTwvc3Bhbj48c3Ryb25nPiR7c25hcC5zY29yZS50b0xvY2FsZVN0cmluZygpfTwvc3Ryb25nPjwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWJveFwiPjxzcGFuPkhJR0ggU0NPUkU8L3NwYW4+PHN0cm9uZz4ke3NuYXAuaGlnaFNjb3JlLnRvTG9jYWxlU3RyaW5nKCl9PC9zdHJvbmc+PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtYm94XCI+PHNwYW4+QUNDVVJBQ1k8L3NwYW4+PHN0cm9uZz4ke3NuYXAuYWNjdXJhY3l9JTwvc3Ryb25nPjwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWJveFwiPjxzcGFuPlNISUZUUzwvc3Bhbj48c3Ryb25nPiR7c25hcC5zaGlmdH08L3N0cm9uZz48L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgICR7bWlzc2VkSHRtbH1cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWFjdGlvbnNcIj5cbiAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBpZD1cIm1vZGFsLXJlcGxheVwiIGNsYXNzPVwiY3RhLWJ0biBwcmltYXJ5XCI+UExBWSBBR0FJTjwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXJlcGxheScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2NlbmUuc3RhcnROZXdHYW1lKCkpO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB0aGlzLmJvdW5kS2V5RG93bik7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJO0FBTXJDLFlBQUksQ0FBQyxJQUFJLE9BQU8sRUFBRSxVQUFXLFVBQVM7QUFBQSxNQUN4QztBQVdBLGVBQVMsR0FBRyxJQUFJLFNBQVMsTUFBTTtBQUM3QixhQUFLLEtBQUs7QUFDVixhQUFLLFVBQVU7QUFDZixhQUFLLE9BQU8sUUFBUTtBQUFBLE1BQ3RCO0FBYUEsZUFBUyxZQUFZLFNBQVMsT0FBTyxJQUFJLFNBQVMsTUFBTTtBQUN0RCxZQUFJLE9BQU8sT0FBTyxZQUFZO0FBQzVCLGdCQUFNLElBQUksVUFBVSxpQ0FBaUM7QUFBQSxRQUN2RDtBQUVBLFlBQUksV0FBVyxJQUFJLEdBQUcsSUFBSSxXQUFXLFNBQVMsSUFBSSxHQUM5QyxNQUFNLFNBQVMsU0FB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VTtBQUFBLFFBQ1o7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixVQUFVO0FBQUEsUUFDWjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osV0FBVztBQUFBLE1BQ1gsUUFBUTtBQUFBLE1BQ1IsVUFBVTtBQUFBLE1BQ1YsT0FDRTtBQUFBLE1BQ0YsU0FBUztBQUFBLE1BQ1QsYUFBYTtBQUFBLE1BQ2IsYUFBYTtBQUFBLFFBQ1g7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxRQUNaO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sVUFBVTtBQUFBLFFBQ1o7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixVQUFVO0FBQUEsUUFDWjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osV0FBVztBQUFBLE1BQ1gsUUFBUTtBQUFBLE1BQ1IsVUFBVTtBQUFBLE1BQ1YsT0FDRTtBQUFBLE1BQ0YsU0FBUztBQUFBLE1BQ1QsYUFBYTtBQUFBLE1BQ2IsYUFBYTtBQUFBLFFBQ1g7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxRQUNaO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sVUFBVTtBQUFBLFFBQ1o7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixVQUFVO0FBQUEsUUFDWjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osV0FBVztBQUFBLE1BQ1gsUUFBUTtBQUFBLE1BQ1IsVUFBVTtBQUFBLE1BQ1YsT0FDRTtBQUFBLE1BQ0YsU0FBUztBQUFBLE1BQ1QsYUFBYTtBQUFBLE1BQ2IsYUFBYTtBQUFBLFFBQ1g7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxRQUNaO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sVUFBVTtBQUFBLFFBQ1o7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixVQUFVO0FBQUEsUUFDWjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUE7QUFBQSxJQUdBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixXQUFXO0FBQUEsTUFDWCxRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixPQUNFO0FBQUEsTUFDRixTQUFTO0FBQUEsTUFDVCxhQUFhO0FBQUEsTUFDYixhQUFhO0FBQUEsUUFDWDtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sVUFBVTtBQUFBLFFBQ1o7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixVQUFVO0FBQUEsUUFDWjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxRQUNaO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixXQUFXO0FBQUEsTUFDWCxRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixPQUNFO0FBQUEsTUFDRixTQUFTO0FBQUEsTUFDVCxhQUFhO0FBQUEsTUFDYixhQUFhO0FBQUEsUUFDWDtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sVUFBVTtBQUFBLFFBQ1o7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixVQUFVO0FBQUEsUUFDWjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxRQUNaO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixXQUFXO0FBQUEsTUFDWCxRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixPQUNFO0FBQUEsTUFDRixTQUFTO0FBQUEsTUFDVCxhQUFhO0FBQUEsTUFDYixhQUFhO0FBQUEsUUFDWDtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sVUFBVTtBQUFBLFFBQ1o7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixVQUFVO0FBQUEsUUFDWjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxRQUNaO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixXQUFXO0FBQUEsTUFDWCxRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixPQUNFO0FBQUEsTUFDRixTQUFTO0FBQUEsTUFDVCxhQUFhO0FBQUEsTUFDYixhQUFhO0FBQUEsUUFDWDtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sVUFBVTtBQUFBLFFBQ1o7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixVQUFVO0FBQUEsUUFDWjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxRQUNaO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQTtBQUFBLElBR0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLFdBQVc7QUFBQSxNQUNYLFFBQVE7QUFBQSxNQUNSLFVBQVU7QUFBQSxNQUNWLE9BQ0U7QUFBQSxNQUNGLFNBQVM7QUFBQSxNQUNULGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxRQUNYO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixVQUFVO0FBQUEsUUFDWjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxRQUNaO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sVUFBVTtBQUFBLFFBQ1o7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLFdBQVc7QUFBQSxNQUNYLFFBQVE7QUFBQSxNQUNSLFVBQVU7QUFBQSxNQUNWLE9BQ0U7QUFBQSxNQUNGLFNBQVM7QUFBQSxNQUNULGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxRQUNYO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixVQUFVO0FBQUEsUUFDWjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxRQUNaO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sVUFBVTtBQUFBLFFBQ1o7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLFdBQVc7QUFBQSxNQUNYLFFBQVE7QUFBQSxNQUNSLFVBQVU7QUFBQSxNQUNWLE9BQ0U7QUFBQSxNQUNGLFNBQVM7QUFBQSxNQUNULGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxRQUNYO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixVQUFVO0FBQUEsUUFDWjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxRQUNaO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sVUFBVTtBQUFBLFFBQ1o7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLFdBQVc7QUFBQSxNQUNYLFFBQVE7QUFBQSxNQUNSLFVBQVU7QUFBQSxNQUNWLE9BQ0U7QUFBQSxNQUNGLFNBQVM7QUFBQSxNQUNULGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxRQUNYO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixVQUFVO0FBQUEsUUFDWjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxRQUNaO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sVUFBVTtBQUFBLFFBQ1o7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBO0FBQUEsSUFHQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osV0FBVztBQUFBLE1BQ1gsUUFBUTtBQUFBLE1BQ1IsVUFBVTtBQUFBLE1BQ1YsT0FDRTtBQUFBLE1BQ0YsU0FBUztBQUFBLE1BQ1QsYUFBYTtBQUFBLE1BQ2IsYUFBYTtBQUFBLFFBQ1g7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxRQUNaO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sVUFBVTtBQUFBLFFBQ1o7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixVQUFVO0FBQUEsUUFDWjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osV0FBVztBQUFBLE1BQ1gsUUFBUTtBQUFBLE1BQ1IsVUFBVTtBQUFBLE1BQ1YsT0FDRTtBQUFBLE1BQ0YsU0FBUztBQUFBLE1BQ1QsYUFBYTtBQUFBLE1BQ2IsYUFBYTtBQUFBLFFBQ1g7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxRQUNaO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sVUFBVTtBQUFBLFFBQ1o7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixVQUFVO0FBQUEsUUFDWjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osV0FBVztBQUFBLE1BQ1gsUUFBUTtBQUFBLE1BQ1IsVUFBVTtBQUFBLE1BQ1YsT0FDRTtBQUFBLE1BQ0YsU0FBUztBQUFBLE1BQ1QsYUFBYTtBQUFBLE1BQ2IsYUFBYTtBQUFBLFFBQ1g7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxRQUNaO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sVUFBVTtBQUFBLFFBQ1o7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixVQUFVO0FBQUEsUUFDWjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osV0FBVztBQUFBLE1BQ1gsUUFBUTtBQUFBLE1BQ1IsVUFBVTtBQUFBLE1BQ1YsT0FDRTtBQUFBLE1BQ0YsU0FBUztBQUFBLE1BQ1QsYUFBYTtBQUFBLE1BQ2IsYUFBYTtBQUFBLFFBQ1g7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxRQUNaO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sVUFBVTtBQUFBLFFBQ1o7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixVQUFVO0FBQUEsUUFDWjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUE7QUFBQSxJQUdBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixXQUFXO0FBQUEsTUFDWCxRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixPQUNFO0FBQUEsTUFDRixTQUFTO0FBQUEsTUFDVCxhQUFhO0FBQUEsTUFDYixhQUFhO0FBQUEsUUFDWDtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sVUFBVTtBQUFBLFFBQ1o7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixVQUFVO0FBQUEsUUFDWjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxRQUNaO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixXQUFXO0FBQUEsTUFDWCxRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixPQUNFO0FBQUEsTUFDRixTQUFTO0FBQUEsTUFDVCxhQUFhO0FBQUEsTUFDYixhQUFhO0FBQUEsUUFDWDtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sVUFBVTtBQUFBLFFBQ1o7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixVQUFVO0FBQUEsUUFDWjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxRQUNaO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixXQUFXO0FBQUEsTUFDWCxRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixPQUNFO0FBQUEsTUFDRixTQUFTO0FBQUEsTUFDVCxhQUFhO0FBQUEsTUFDYixhQUFhO0FBQUEsUUFDWDtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sVUFBVTtBQUFBLFFBQ1o7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixVQUFVO0FBQUEsUUFDWjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxRQUNaO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixXQUFXO0FBQUEsTUFDWCxRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixPQUNFO0FBQUEsTUFDRixTQUFTO0FBQUEsTUFDVCxhQUFhO0FBQUEsTUFDYixhQUFhO0FBQUEsUUFDWDtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sVUFBVTtBQUFBLFFBQ1o7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixVQUFVO0FBQUEsUUFDWjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxRQUNaO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQTtBQUFBLElBR0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLFdBQVc7QUFBQSxNQUNYLFFBQVE7QUFBQSxNQUNSLFVBQVU7QUFBQSxNQUNWLE9BQ0U7QUFBQSxNQUNGLFNBQVM7QUFBQSxNQUNULGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxRQUNYO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixVQUFVO0FBQUEsUUFDWjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxRQUNaO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sVUFBVTtBQUFBLFFBQ1o7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLFdBQVc7QUFBQSxNQUNYLFFBQVE7QUFBQSxNQUNSLFVBQVU7QUFBQSxNQUNWLE9BQ0U7QUFBQSxNQUNGLFNBQVM7QUFBQSxNQUNULGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxRQUNYO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixVQUFVO0FBQUEsUUFDWjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxRQUNaO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sVUFBVTtBQUFBLFFBQ1o7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLFdBQVc7QUFBQSxNQUNYLFFBQVE7QUFBQSxNQUNSLFVBQVU7QUFBQSxNQUNWLE9BQ0U7QUFBQSxNQUNGLFNBQVM7QUFBQSxNQUNULGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxRQUNYO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixVQUFVO0FBQUEsUUFDWjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxRQUNaO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sVUFBVTtBQUFBLFFBQ1o7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLFdBQVc7QUFBQSxNQUNYLFFBQVE7QUFBQSxNQUNSLFVBQVU7QUFBQSxNQUNWLE9BQ0U7QUFBQSxNQUNGLFNBQVM7QUFBQSxNQUNULGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxRQUNYO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixVQUFVO0FBQUEsUUFDWjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFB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
