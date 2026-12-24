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

  // ../tmp/pf-build-phaser-shim-98Qvfb/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-98Qvfb/phaser-global-shim.cjs"(exports, module) {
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

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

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
  async function deleteState(key) {
    const storage = getPillowfort()?.storage;
    if (storage?.delete) {
      try {
        await callHostStorage(storage, () => storage.delete(key));
        return;
      } catch {
      }
    }
    try {
      globalThis.localStorage?.removeItem(key);
    } catch {
    }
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

  // src/data/dossierData.ts
  var STATION_META = {
    evidence: {
      id: "evidence",
      roman: "I",
      title: "Evidence Swap",
      subtitle: "Rhetorical Spin & Study Audit",
      findingBadge: "Study Audit: Peak delay -22%, bus ridership +18%"
    },
    stats: {
      id: "stats",
      roman: "II",
      title: "Misleading Statistics",
      subtitle: "Data & Polling Audit",
      findingBadge: "Verified Data: -19% NO\u2082 emissions, flat retail sales"
    },
    syntax: {
      id: "syntax",
      roman: "III",
      title: "Punctuation Puzzle",
      subtitle: "SAT/ACT-Grade Syntax",
      findingBadge: "Copy Verified: Flagship lead syntax cleared"
    },
    forum: {
      id: "forum",
      roman: "IV",
      title: "Public Forum",
      subtitle: "Thesis Defense & Synthesis",
      findingBadge: "Synthesis Defended: Nuanced equity & transit thesis"
    }
  };
  var EVIDENCE_SPEECH_INTRO = "In Tuesday\u2019s civic hearing, Councilmember Elena Vance urged residents to reject the Metro Congestion Charge Pilot. Audit her three highlighted claims below by replacing each flawed quote with a verified dataset excerpt from the paired research studies.";
  var EVIDENCE_SLOTS = [
    {
      id: "slot_1",
      flawedQuote: '"Every single commuter I spoke with at Oakridge Coffee said downtown streets are completely gridlocked worse than ever before."',
      fallacyLabel: "Anecdotal Cherry-Picking",
      correctExcerptId: "ex_telemetry",
      verifiedReplacement: '"Regional Telemetry Study (n=1.4M trips) recorded a 22% drop in peak-hour corridor travel times and an 18% rise in express bus ridership."',
      explanation: "Vance relies on a tiny, unrepresentative coffee-shop anecdote (hasty generalization). The paired telemetry dataset measures 1.4 million actual trips across the corridor."
    },
    {
      id: "slot_2",
      flawedQuote: '"Either we scrap congestion pricing immediately, or every independent neighborhood shop will be forced to board up its windows by winter."',
      fallacyLabel: "False Dilemma & Appeal to Fear",
      correctExcerptId: "ex_retail",
      verifiedReplacement: '"Alderbrook Economic Audit (410 storefront ledgers) found downtown retail revenue remained within +0.8% of the regional baseline after tolling began."',
      explanation: "Presenting total collapse as the only alternative to scrapping the policy is a false dilemma. Audited storefront ledgers show stable retail revenue."
    },
    {
      id: "slot_3",
      flawedQuote: '"Air-quality advocates admit the tolls do nothing for pollution\u2014otherwise our skies would have cleared up on day one."',
      fallacyLabel: "Strawman Distortion",
      correctExcerptId: "ex_air",
      verifiedReplacement: '"Clean-Air Sensor Network logged a 19% reduction in roadside nitrogen dioxide (NO\u2082) over the 18-month pilot, with gains accruing gradually as fleets shifted."',
      explanation: 'Vance attacks an exaggerated "day-one miracle" claim no researcher made (strawman). Multi-month sensor readings document a sustained 19% NO\u2082 drop.'
    }
  ];
  var RESEARCH_EXCERPTS = [
    {
      id: "ex_telemetry",
      source: "Study A \u2014 Regional Transit Telemetry (n = 1.4M trips)",
      quote: "Peak-hour corridor travel delays fell 22% during the 18-month pilot while express bus ridership climbed 18%."
    },
    {
      id: "ex_retail",
      source: "Study B \u2014 Alderbrook Economic Audit (410 storefronts)",
      quote: "Audited downtown retail sales tracked +0.8% relative to untolled peer districts, contradicting claims of mass closures."
    },
    {
      id: "ex_air",
      source: "Study A \u2014 Clean-Air Roadside Sensor Network",
      quote: "Roadside nitrogen dioxide (NO\u2082) fell 19% over 18 months as commercial delivery vans shifted to off-peak hours."
    },
    {
      id: "ex_distractor_blog",
      source: "Unverified Op-Ed Blog (No Dataset Cited)",
      quote: "Several anonymous commenters insist that congestion fees feel unfair and rarely work in neighboring states.",
      isDistractor: true,
      distractorReason: "This anonymous blog post cites no empirical dataset or verifiable methodology\u2014it is opinion, not verified evidence."
    }
  ];
  var STAT_CHARTS = [
    {
      id: "chart_truncated",
      title: "Downtown Retail Foot Traffic",
      chartType: "truncated-bar",
      methodology: "Source: Civic Merchants Flyer \u2022 Y-axis scaled 96% to 100% (1-month snapshot).",
      isValid: false,
      flawName: "Truncated Y-Axis",
      explanation: "Correctly filtered! Starting the Y-axis at 96% visually exaggerates a tiny 1.2% seasonal fluctuation into an alarming cliff."
    },
    {
      id: "chart_longitudinal",
      title: "5-Year Corridor NO\u2082 & Peak Delay",
      chartType: "longitudinal-dual",
      methodology: "Source: Alderbrook Policy Institute \u2022 Zero-based axis, 5-year control corridor, n=42,000.",
      isValid: true,
      flawName: "Representative Longitudinal Data",
      explanation: "Verified & kept! A zero-based Y-axis, multi-year baseline, and large control-group sample provide trustworthy policy evidence."
    },
    {
      id: "chart_biased_poll",
      title: "92% of Residents Oppose Tolls!",
      chartType: "biased-poll",
      methodology: "Source: Online Click-Poll \u2022 114 respondents recruited exclusively from suburban garage passholders.",
      isValid: false,
      flawName: "Biased Convenience Sample",
      explanation: "Correctly filtered! Polling only 114 self-selected suburban garage subscribers excludes transit riders and downtown residents."
    },
    {
      id: "chart_spurious",
      title: "Ice Cream Sales Drive Bike Collisions",
      chartType: "spurious-correlation",
      methodology: "Source: Summer Blog Graphic \u2022 Plots June\u2013August ice cream revenue alongside bike-lane incidents.",
      isValid: false,
      flawName: "Correlation-as-Causation",
      explanation: "Correctly filtered! Both rise in warm weather\u2014a classic confounding variable, not proof that one causes the other."
    }
  ];
  var SYNTAX_SLOTS = {
    s1: {
      id: "s1",
      correctMark: ";",
      ruleTitle: "Semicolon Joining Independent Clauses",
      explanation: 'A semicolon cleanly joins two closely related independent clauses ("...dropped sharply" and "however, low-income shift workers..."), preventing a comma splice.',
      wrongHints: {
        ",": 'A comma before "however" between two complete sentences creates a classic SAT comma splice!',
        ":": 'A colon introduces an explanation or list rather than linking a contrasting "however" clause.',
        "\u2014": 'An em-dash works for dramatic interruption, but a semicolon is standard before a conjunctive adverb like "however."'
      }
    },
    s2: {
      id: "s2",
      correctMark: ",",
      ruleTitle: "Opening Comma for Non-Restrictive Appositive",
      explanation: 'Use a pair of commas to set off the non-restrictive appositive "a nonpartisan urban-mobility coalition" without breaking the core subject-verb structure.',
      wrongHints: {
        ";": 'A semicolon cannot separate a subject ("The Alderbrook Institute") from its appositive description.',
        ":": "A colon requires a complete independent clause before it.",
        "\u2014": 'Notice the closing comma after "coalition"\u2014paired punctuation must match, so a comma is required here.'
      }
    },
    s3: {
      id: "s3",
      correctMark: ",",
      ruleTitle: "Closing Comma for Non-Restrictive Appositive",
      explanation: 'This closing comma completes the pair around the non-restrictive appositive so the subject connects cleanly to the verb "recommends."',
      wrongHints: {
        ";": 'A semicolon here splits the subject from its verb ("recommends"), creating a sentence fragment.',
        ":": "A colon cannot sit directly between a subject and its verb.",
        "\u2014": "Keep punctuation pairs consistent\u2014match the opening comma with a closing comma."
      }
    },
    s4: {
      id: "s4",
      correctMark: ":",
      ruleTitle: "Colon Introducing an Authoritative List",
      explanation: 'Because the clause before the mark is a complete independent sentence ("...two targeted safeguards"), a colon properly introduces the specific list.',
      wrongHints: {
        ",": "A comma is too weak to introduce a formal explanatory list after a complete independent clause.",
        ";": "A semicolon joins two independent clauses, whereas the items following are noun phrases, not a full sentence.",
        "\u2014": "While dashes can set off asides, a colon is the cleanest formal editorial mark to introduce an explicit two-part list."
      }
    },
    s5: {
      id: "s5",
      correctMark: "\u2014",
      ruleTitle: "Em-Dash for Emphatic Contrasting Aside",
      explanation: 'An em-dash delivers crisp editorial emphasis for the final clarifying contrast ("\u2014not as a punitive tax, but as a dedicated transit fund").',
      wrongHints: {
        ";": 'What follows ("not as a punitive tax...") is not an independent clause, so a semicolon is ungrammatical.',
        ":": "A colon was already used earlier in the sentence; avoid double colons in one sentence.",
        ",": "A comma works weakly here, but an em-dash best delivers the sharp parenthetical contrast expected in flagship prose."
      }
    }
  };
  var SYNTAX_PARAGRAPH = [
    { text: "During the 18-month pilot, corridor gridlock and roadside emissions dropped sharply" },
    { slotId: "s1" },
    { text: " however, low-income shift workers without rail access still faced higher commuting costs. The Alderbrook Institute" },
    { slotId: "s2" },
    { text: " a nonpartisan urban-mobility coalition" },
    { slotId: "s3" },
    { text: " recommends pairing congestion pricing with two targeted safeguards" },
    { slotId: "s4" },
    { text: " off-peak toll rebates for night-shift workers and rapid bus expansion across underserved outer wards" },
    { slotId: "s5" },
    { text: " not as a punitive tax, but as a dedicated transit fund." }
  ];
  var FORUM_COMMENTS = [
    {
      id: "fc_1",
      author: "Maya Lin-Hollis",
      role: "Downtown Bakery Owner",
      comment: '"I saw a flyer showing downtown foot traffic falling off a cliff! Why should small businesses absorb the cost of a transit experiment?"',
      requiredFindingLabel: "Verified Data: -19% NO\u2082 & Flat Retail Sales",
      options: [
        {
          id: "fc1_a",
          text: "Small businesses always complain about new transit policies, so the city should ignore merchant concerns and raise tolls even higher.",
          isCorrect: false,
          feedback: "Dismissive and unsubstantiated. Strong editorial synthesis addresses stakeholder concerns with evidence rather than ad hominem dismissal."
        },
        {
          id: "fc1_b",
          text: "That flyer used a truncated Y-axis (96%\u2013100%) to magnify a 1.2% dip; audited ledgers across 410 storefronts show flat (+0.8%) sales, though targeted off-peak delivery exemptions can further protect small shops.",
          isCorrect: true,
          feedback: "Masterful synthesis! You exposed the statistical distortion, cited the audited 410-storefront ledger, and proposed a pragmatic policy concession."
        },
        {
          id: "fc1_c",
          text: "Foot traffic actually doubled overnight because everyone loves riding buses in the winter.",
          isCorrect: false,
          feedback: "Unsupported exaggeration. Never counter flawed data with fabricated claims."
        }
      ]
    },
    {
      id: "fc_2",
      author: "Darius Brooks",
      role: "Hospital Night-Shift Technician",
      comment: '"Express buses sound great for nine-to-five office workers, but my hospital shift ends at 2 a.m. when buses barely run. Doesn\u2019t this fee just punish essential workers?"',
      requiredFindingLabel: "Copy Verified: Targeted Equity Safeguards",
      options: [
        {
          id: "fc2_a",
          text: "Because emissions fell 19%, individual shift workers will simply have to adjust their schedules for the greater good.",
          isCorrect: false,
          feedback: "Too rigid\u2014ignoring legitimate equity counterarguments weakens a nuanced G12 synthesis thesis."
        },
        {
          id: "fc2_b",
          text: "You raise a vital equity gap: while peak congestion dropped 22%, our dossier\u2019s thesis qualifies support for pricing only when paired with off-peak rebates for night-shift workers and expanded outer-ward bus service.",
          isCorrect: true,
          feedback: "Excellent qualification and concession! You validated the counterargument and integrated the verified transit data with concrete equity safeguards."
        },
        {
          id: "fc2_c",
          text: "The 92% garage poll already proves nobody wants congestion pricing, so the entire program should be canceled immediately.",
          isCorrect: false,
          feedback: "Careful! That 92% garage poll was filtered out in Station II as a biased convenience sample."
        }
      ]
    },
    {
      id: "fc_3",
      author: "Editorial Board Chair",
      role: "Final Masthead Review",
      comment: '"We go to print in ten minutes. Give us the single-sentence flagship synthesis thesis that anchors our front page\u2014balanced, evidence-grounded, and free of spin."',
      requiredFindingLabel: "All 4 Analytical Stations Synthesized",
      options: [
        {
          id: "fc3_a",
          text: "Urban congestion pricing is an unqualified triumph that solved traffic and pollution with zero drawbacks for any commuter.",
          isCorrect: false,
          feedback: "Overstates the case. A flagship synthesis thesis qualifies its claim and acknowledges trade-offs."
        },
        {
          id: "fc3_b",
          text: "Congestion pricing is a failed policy because online polls and coffee-shop interviews show widespread frustration.",
          isCorrect: false,
          feedback: "Relies on the exact anecdotal spin and biased polling we debunked in Stations I and II."
        },
        {
          id: "fc3_c",
          text: "Although congestion charges demand targeted rebates for off-peak shift workers, longitudinal telemetry confirms they cut peak delays by 22% and NO\u2082 by 19% without harming downtown retail\u2014making equity-paired pricing a proven urban mobility tool.",
          isCorrect: true,
          feedback: 'Front-page perfection! Opens with a nuanced concession ("Although..."), grounds the claim in verified multi-source data, and delivers a clear policy thesis.'
        }
      ]
    }
  ];
  var PUBLISHED_BRIEF_DATA = {
    headline: "The Commuter Paradox: How Equity-Paired Pricing Cuts Gridlock Without Hurting Main Street",
    deck: "A four-station Flagship Dossier investigation auditing 1.4 million transit trips, 410 retail ledgers, and 18 months of roadside air-quality telemetry.",
    thesis: "Although congestion charges demand targeted rebates for off-peak shift workers, longitudinal telemetry confirms they cut peak delays by 22% and NO\u2082 by 19% without harming downtown retail\u2014making equity-paired pricing a proven urban mobility tool.",
    cleanLead: "During the 18-month pilot, corridor gridlock and roadside emissions dropped sharply; however, low-income shift workers without rail access still faced higher commuting costs. The Alderbrook Institute, a nonpartisan urban-mobility coalition, recommends pairing congestion pricing with two targeted safeguards: off-peak toll rebates for night-shift workers and rapid bus expansion across underserved outer wards\u2014not as a punitive tax, but as a dedicated transit fund.",
    verifiedBullets: [
      "Peak Corridor Travel Delays: -22% (Regional Telemetry, n=1.4M trips)",
      "Express Bus Ridership: +18% across tolled corridors",
      "Roadside Nitrogen Dioxide (NO\u2082): -19% over 18-month longitudinal study",
      "Downtown Retail Sales: +0.8% vs. peer districts (410 audited ledgers)",
      "Filtered Spin: Debunked truncated Y-axis flyer, biased 114-person garage poll, and spurious correlation graphic"
    ]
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

  // src/audio/soundEngine.ts
  var SoundEngine = class {
    audio = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.55,
      muteStorageKey: "flagship_dossier_muted",
      defaultSfxMinGapMs: 45
    });
    bgmLoaded = false;
    unlocked = false;
    async initAndStartBgm() {
      if (!this.unlocked) {
        await this.audio.unlock();
        this.unlocked = true;
      }
      if (!this.bgmLoaded) {
        try {
          const res = await this.audio.load({
            newsroom_bgm: "assets/audio/newsroom_bgm.mp3"
          });
          this.bgmLoaded = res.loaded.includes("newsroom_bgm");
        } catch {
          this.bgmLoaded = false;
        }
      }
      if (this.bgmLoaded) {
        this.audio.playBgm("newsroom_bgm", { loop: true, volume: 0.32, fadeMs: 700 });
      }
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
    getCtxAndOut() {
      if (this.audio.isMuted()) return null;
      const ctx = this.audio.context;
      const out = this.audio.sfxGain;
      if (!ctx || !out || ctx.state !== "running") return null;
      return { ctx, out };
    }
    playPaperRustle() {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const dur = 0.14;
      const bufferSize = Math.floor(ctx.sampleRate * dur);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        const env = Math.sin(i / bufferSize * Math.PI);
        data[i] = (Math.random() * 2 - 1) * env * 0.45;
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1600, now);
      filter.frequency.exponentialRampToValueAtTime(2900, now + dur);
      filter.Q.value = 1.4;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.28, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      src.start(now);
      src.stop(now + dur);
    }
    playClick() {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(260, now + 0.045);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.05);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.055);
    }
    playVerifyChime() {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const thump = ctx.createOscillator();
      thump.type = "sine";
      thump.frequency.setValueAtTime(145, now);
      thump.frequency.exponentialRampToValueAtTime(58, now + 0.09);
      const thumpGain = ctx.createGain();
      thumpGain.gain.setValueAtTime(0.28, now);
      thumpGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.1);
      thump.connect(thumpGain);
      thumpGain.connect(out);
      thump.start(now);
      thump.stop(now + 0.11);
      const freqs = [523.25, 659.25, 783.99];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = "sine";
        const t0 = now + idx * 0.055;
        osc.frequency.setValueAtTime(f, t0);
        const g = ctx.createGain();
        g.gain.setValueAtTime(1e-3, t0);
        g.gain.linearRampToValueAtTime(0.16, t0 + 0.015);
        g.gain.exponentialRampToValueAtTime(1e-3, t0 + 0.34);
        osc.connect(g);
        g.connect(out);
        osc.start(t0);
        osc.stop(t0 + 0.36);
      });
    }
    playErrorBuzz() {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      [0, 0.09].forEach((offset) => {
        const osc = ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(155, now + offset);
        osc.frequency.linearRampToValueAtTime(125, now + offset + 0.075);
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 520;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.14, now + offset);
        g.gain.exponentialRampToValueAtTime(1e-3, now + offset + 0.08);
        osc.connect(filter);
        filter.connect(g);
        g.connect(out);
        osc.start(now + offset);
        osc.stop(now + offset + 0.085);
      });
    }
    playPublishFanfare() {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const chord = [392, 493.88, 587.33, 783.99, 987.77];
      chord.forEach((freq, i) => {
        const t = now + i * 0.07;
        const osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        const g = ctx.createGain();
        g.gain.setValueAtTime(1e-3, t);
        g.gain.linearRampToValueAtTime(0.18, t + 0.025);
        g.gain.exponentialRampToValueAtTime(1e-3, t + 0.65);
        osc.connect(g);
        g.connect(out);
        osc.start(t);
        osc.stop(t + 0.68);
      });
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/scenes/NewsroomScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var NewsroomScene = class extends import_phaser.default.Scene {
    bus;
    getState;
    deskBg;
    lampGlow;
    stations = {};
    centerContainer;
    centerGlow;
    centerRing;
    centerBinder;
    centerLabel;
    centerSubLabel;
    dustMotes = [];
    simTime = 0;
    onResizeBound;
    constructor() {
      super({ key: "NewsroomScene" });
    }
    init(data) {
      this.bus = data.bus;
      this.getState = data.getState;
      this.stations = {};
      this.dustMotes = [];
      this.simTime = 0;
    }
    preload() {
      this.load.image("newsroom_desk", "assets/backgrounds/newsroom_desk.png");
      this.load.image("station_evidence", "assets/sprites/station_evidence.png");
      this.load.image("station_stats", "assets/sprites/station_stats.png");
      this.load.image("station_syntax", "assets/sprites/station_syntax.png");
      this.load.image("station_forum", "assets/sprites/station_forum.png");
      this.load.image("dossier_binder", "assets/sprites/dossier_binder.png");
    }
    create() {
      if (!this.textures.exists("soft_glow")) {
        const tex = this.textures.createCanvas("soft_glow", 256, 256);
        if (tex) {
          const ctx = tex.getContext();
          const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 128);
          grad.addColorStop(0, "rgba(255, 255, 255, 1)");
          grad.addColorStop(0.45, "rgba(255, 255, 255, 0.42)");
          grad.addColorStop(1, "rgba(255, 255, 255, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 256, 256);
          tex.refresh();
        }
      }
      this.deskBg = this.add.image(0, 0, "newsroom_desk").setOrigin(0.5, 0.5).setDepth(0);
      this.lampGlow = this.add.image(0, 0, "soft_glow").setTint(15910251).setAlpha(0.26).setBlendMode(import_phaser.default.BlendModes.ADD).setDepth(1);
      const defs = [
        { id: "evidence", tex: "station_evidence" },
        { id: "stats", tex: "station_stats" },
        { id: "syntax", tex: "station_syntax" },
        { id: "forum", tex: "station_forum" }
      ];
      defs.forEach((def) => {
        const meta = STATION_META[def.id];
        const container = this.add.container(0, 0).setDepth(5);
        const glow = this.add.image(0, -6, "soft_glow").setScale(0.88).setTint(15054940).setAlpha(0.32).setBlendMode(import_phaser.default.BlendModes.ADD);
        const sprite = this.add.image(0, -8, def.tex).setOrigin(0.5, 0.5);
        const plaqueBg = this.add.graphics();
        this.drawPlaque(plaqueBg, false, false);
        const titleText = this.add.text(0, 56, `${meta.roman}. ${meta.title}`, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "15px",
          fontStyle: "bold",
          color: "#f6efe0",
          align: "center"
        }).setOrigin(0.5, 0.5);
        const statusText = this.add.text(0, 74, "OPEN STATION", {
          fontFamily: "-apple-system, BlinkMacSystemFont, Segoe UI, sans-serif",
          fontSize: "10px",
          fontStyle: "bold",
          color: "#e5b85c",
          letterSpacing: 1
        }).setOrigin(0.5, 0.5);
        const sealBg = this.add.circle(46, -42, 16, 2517578, 1).setStrokeStyle(2, 15054940);
        const sealText = this.add.text(46, -42, "\u2713", {
          fontFamily: "sans-serif",
          fontSize: "17px",
          fontStyle: "bold",
          color: "#f6efe0"
        }).setOrigin(0.5, 0.5);
        sealBg.setVisible(false);
        sealText.setVisible(false);
        container.add([glow, sprite, plaqueBg, titleText, statusText, sealBg, sealText]);
        const hitArea = new import_phaser.default.Geom.Rectangle(-88, -76, 176, 166);
        container.setInteractive(hitArea, import_phaser.default.Geom.Rectangle.Contains);
        if (container.input) {
          container.input.cursor = "pointer";
        }
        const node = {
          id: def.id,
          container,
          glow,
          sprite,
          plaqueBg,
          titleText,
          statusText,
          sealBg,
          sealText,
          baseScale: 1,
          hovered: false
        };
        this.stations[def.id] = node;
        container.on("pointerover", () => {
          if (this.getState().screen !== "playing" || this.getState().activeStation) return;
          node.hovered = true;
          this.drawPlaque(plaqueBg, this.getState().stations[def.id].completed, true);
          glow.setAlpha(0.58);
        });
        container.on("pointerout", () => {
          node.hovered = false;
          this.drawPlaque(plaqueBg, this.getState().stations[def.id].completed, false);
          glow.setAlpha(this.getState().stations[def.id].completed ? 0.44 : 0.3);
        });
        container.on("pointerdown", () => {
          if (this.getState().screen !== "playing" || this.getState().activeStation) return;
          this.bus.emit("station:open", def.id);
        });
      });
      this.centerContainer = this.add.container(0, 0).setDepth(6);
      this.centerGlow = this.add.image(0, -6, "soft_glow").setScale(0.95).setTint(15054940).setAlpha(0.24).setBlendMode(import_phaser.default.BlendModes.ADD);
      this.centerRing = this.add.graphics();
      this.centerBinder = this.add.image(0, -8, "dossier_binder").setOrigin(0.5, 0.5);
      const centerPlate = this.add.graphics();
      centerPlate.fillStyle(1578516, 0.92);
      centerPlate.fillRoundedRect(-88, 52, 176, 40, 7);
      centerPlate.lineStyle(1.5, 13145662, 0.85);
      centerPlate.strokeRoundedRect(-88, 52, 176, 40, 7);
      this.centerLabel = this.add.text(0, 64, "FLAGSHIP DOSSIER", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#e5b85c"
      }).setOrigin(0.5, 0.5);
      this.centerSubLabel = this.add.text(0, 81, "0 / 4 VERIFIED", {
        fontFamily: "-apple-system, BlinkMacSystemFont, Segoe UI, sans-serif",
        fontSize: "10px",
        fontStyle: "bold",
        color: "#f6efe0"
      }).setOrigin(0.5, 0.5);
      this.centerContainer.add([
        this.centerGlow,
        this.centerRing,
        this.centerBinder,
        centerPlate,
        this.centerLabel,
        this.centerSubLabel
      ]);
      const centerHit = new import_phaser.default.Geom.Rectangle(-88, -76, 176, 172);
      this.centerContainer.setInteractive(centerHit, import_phaser.default.Geom.Rectangle.Contains);
      if (this.centerContainer.input) {
        this.centerContainer.input.cursor = "pointer";
      }
      this.centerContainer.on("pointerdown", () => {
        const st = this.getState();
        if (st.screen !== "playing" || st.activeStation) return;
        if (st.player.readyToPublish) {
          this.bus.emit("brief:publish");
        } else {
          this.bus.emit("desk:nudge-publish");
        }
      });
      for (let i = 0; i < 20; i++) {
        const dot = this.add.circle(
          import_phaser.default.Math.Between(0, this.scale.width),
          import_phaser.default.Math.Between(0, this.scale.height),
          import_phaser.default.Math.FloatBetween(1.2, 2.6),
          16243873,
          import_phaser.default.Math.FloatBetween(0.12, 0.35)
        ).setDepth(8);
        this.dustMotes.push({
          dot,
          vx: import_phaser.default.Math.FloatBetween(-6, 6),
          vy: import_phaser.default.Math.FloatBetween(-8, -2),
          phase: import_phaser.default.Math.FloatBetween(0, Math.PI * 2)
        });
      }
      this.layoutScene();
      this.refreshStateVisuals();
      this.onResizeBound = () => this.layoutScene();
      this.scale.on("resize", this.onResizeBound);
      const onStateChanged = () => this.refreshStateVisuals();
      this.bus.on("state:changed", onStateChanged);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
        this.bus.off("state:changed", onStateChanged);
      });
      this.bus.emit("scene:ready");
    }
    drawPlaque(g, completed, hovered) {
      g.clear();
      g.fillStyle(completed ? 1452832 : 1578516, 0.92);
      g.fillRoundedRect(-86, 44, 172, 42, 7);
      const borderCol = completed ? 5620872 : hovered ? 15911540 : 13145662;
      g.lineStyle(hovered ? 2 : 1.5, borderCol, hovered ? 1 : 0.78);
      g.strokeRoundedRect(-86, 44, 172, 42, 7);
    }
    layoutScene() {
      const w = this.scale.width;
      const h = this.scale.height;
      const cx = w * 0.5;
      const cy = h * 0.5;
      if (this.deskBg) {
        const tex = this.deskBg.texture.getSourceImage();
        const tw = tex ? tex.width : 2048;
        const th = tex ? tex.height : 1024;
        const bgScale = Math.max(w / tw, h / th);
        this.deskBg.setPosition(cx, cy).setScale(bgScale);
      }
      if (this.lampGlow) {
        this.lampGlow.setPosition(cx, h * 0.14).setScale(Math.max(0.8, w / 900));
      }
      const topMargin = 72;
      const bottomMargin = 80;
      const usableH = Math.max(240, h - topMargin - bottomMargin);
      const midY = topMargin + usableH * 0.5;
      const isCompact = w < 720 || usableH < 360;
      const unitScale = import_phaser.default.Math.Clamp(Math.min(w / 1080, usableH / 520), 0.58, 1.08);
      const dx = Math.min(w * 0.31, isCompact ? w * 0.33 : 330);
      const dy = Math.min(usableH * 0.27, isCompact ? usableH * 0.26 : 138);
      const positions = {
        evidence: { x: cx - dx, y: midY - dy },
        stats: { x: cx + dx, y: midY - dy },
        syntax: { x: cx - dx, y: midY + dy },
        forum: { x: cx + dx, y: midY + dy }
      };
      Object.keys(positions).forEach((id) => {
        const node = this.stations[id];
        if (!node) return;
        const pos = positions[id];
        node.baseScale = unitScale;
        node.container.setPosition(pos.x, pos.y).setScale(unitScale);
        const sw = node.sprite.width || 512;
        const sh = node.sprite.height || 512;
        const spScale = 128 / Math.max(sw, sh);
        node.sprite.setScale(spScale);
      });
      if (this.centerContainer) {
        const centerScale = unitScale * 0.96;
        this.centerContainer.setPosition(cx, midY).setScale(centerScale);
        const bw = this.centerBinder.width || 256;
        const bh = this.centerBinder.height || 512;
        this.centerBinder.setScale(132 / Math.max(bw, bh));
      }
    }
    refreshStateVisuals() {
      const st = this.getState();
      let doneCount = 0;
      Object.keys(this.stations).forEach((id) => {
        const node = this.stations[id];
        if (!node) return;
        const prog = st.stations[id];
        if (prog.completed) doneCount++;
        this.drawPlaque(node.plaqueBg, prog.completed, node.hovered);
        node.statusText.setText(
          prog.completed ? "VERIFIED \u2713" : `${prog.solvedCount}/${prog.totalCount} AUDITED`
        );
        node.statusText.setColor(prog.completed ? "#82e3ac" : "#e5b85c");
        node.sealBg.setVisible(prog.completed);
        node.sealText.setVisible(prog.completed);
        node.glow.setTint(prog.completed ? 5223292 : 15054940).setAlpha(prog.completed ? 0.44 : 0.3);
      });
      if (this.centerRing && this.centerSubLabel) {
        this.centerRing.clear();
        this.centerRing.lineStyle(5, 3879204, 0.75);
        this.centerRing.strokeCircle(0, -8, 66);
        if (doneCount > 0) {
          const startAngle = -Math.PI / 2;
          const endAngle = startAngle + Math.PI * 2 * doneCount / 4;
          this.centerRing.lineStyle(5, doneCount === 4 ? 16766840 : 13145662, 1);
          this.centerRing.beginPath();
          this.centerRing.arc(0, -8, 66, startAngle, endAngle, false);
          this.centerRing.strokePath();
        }
        if (doneCount === 4) {
          this.centerLabel.setText("READY TO PUBLISH");
          this.centerSubLabel.setText("CLICK TO PRINT BRIEF");
          this.centerSubLabel.setColor("#ffe29e");
          this.centerGlow.setAlpha(0.42);
        } else {
          this.centerLabel.setText("FLAGSHIP DOSSIER");
          this.centerSubLabel.setText(`${doneCount} / 4 VERIFIED`);
          this.centerSubLabel.setColor("#f6efe0");
          this.centerGlow.setAlpha(0.14);
        }
      }
    }
    stepSim(dt) {
      this.simTime += dt;
      const w = this.scale.width;
      const h = this.scale.height;
      Object.keys(this.stations).forEach((id, idx) => {
        const node = this.stations[id];
        if (!node) return;
        const targetScale = node.baseScale * (node.hovered ? 1.07 : 1);
        const cur = node.container.scaleX;
        node.container.setScale(import_phaser.default.Math.Linear(cur, targetScale, Math.min(1, dt * 10)));
        node.sprite.y = -8 + Math.sin(this.simTime * 1.8 + idx * 1.3) * 2.2;
      });
      if (this.centerGlow) {
        const ready = this.getState().player.readyToPublish;
        if (ready) {
          const pulse = 0.34 + Math.sin(this.simTime * 3.2) * 0.14;
          this.centerGlow.setAlpha(pulse);
        }
      }
      for (const m of this.dustMotes) {
        m.dot.x += m.vx * dt + Math.sin(this.simTime + m.phase) * 4 * dt;
        m.dot.y += m.vy * dt;
        if (m.dot.y < -10) {
          m.dot.y = h + 10;
          m.dot.x = import_phaser.default.Math.Between(0, w);
        }
        if (m.dot.x < -10) m.dot.x = w + 10;
        if (m.dot.x > w + 10) m.dot.x = -10;
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSim(dt);
    }
  };

  // src/ui/EditorialUI.ts
  var EditorialUI = class {
    bus;
    sound;
    getState;
    getProgress;
    onScoreDelta;
    onProgressUpdated;
    // DOM elements
    titleOverlay = document.getElementById("title-overlay");
    btnStart = document.getElementById("btn-start-game");
    hudBar = document.getElementById("hud-bar");
    deskDock = document.getElementById("desk-dock");
    hudScore = document.getElementById("hud-score");
    readinessCount = document.getElementById("readiness-count");
    readinessPips = document.getElementById("readiness-pips");
    btnHelp = document.getElementById("btn-help");
    btnMute = document.getElementById("btn-mute");
    btnPublish = document.getElementById("btn-publish-brief");
    wsBackdrop = document.getElementById("workspace-backdrop");
    wsKicker = document.getElementById("ws-kicker");
    wsTitle = document.getElementById("ws-title");
    wsProgressTag = document.getElementById("ws-progress-tag");
    wsCloseBtn = document.getElementById("ws-close-btn");
    wsBody = document.getElementById("ws-body");
    // Transient selection states
    selectedSpinSlotId = null;
    selectedExcerptId = null;
    selectedSyntaxSlotId = null;
    selectedPunctMark = null;
    activeForumIdx = 0;
    constructor(opts) {
      this.bus = opts.bus;
      this.sound = opts.sound;
      this.getState = opts.getState;
      this.getProgress = opts.getProgress;
      this.onScoreDelta = opts.onScoreDelta;
      this.onProgressUpdated = opts.onProgressUpdated;
      this.bindGlobalControls();
    }
    bindGlobalControls() {
      this.btnStart.addEventListener("click", () => {
        this.bus.emit("game:start");
      });
      this.btnHelp.addEventListener("click", () => {
        this.sound.playClick();
        this.bus.emit("station:open", "help");
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.sound.toggleMute();
        this.btnMute.textContent = muted ? "Audio: Off" : "Audio: On";
      });
      this.wsCloseBtn.addEventListener("click", () => {
        this.sound.playPaperRustle();
        this.bus.emit("station:open", null);
      });
      this.wsBackdrop.addEventListener("click", (ev) => {
        if (ev.target === this.wsBackdrop) {
          this.sound.playPaperRustle();
          this.bus.emit("station:open", null);
        }
      });
      this.deskDock.querySelectorAll("[data-open-station]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.openStation;
          this.bus.emit("station:open", id);
        });
      });
      this.btnPublish.addEventListener("click", () => {
        if (this.getState().player.readyToPublish) {
          this.bus.emit("brief:publish");
        } else {
          this.sound.playErrorBuzz();
          this.bus.emit("desk:nudge-publish");
        }
      });
    }
    syncHud() {
      const st = this.getState();
      if (st.screen === "title") {
        this.titleOverlay.classList.remove("hidden");
        this.hudBar.classList.add("hidden");
        this.deskDock.classList.add("hidden");
        this.wsBackdrop.classList.add("hidden");
        return;
      }
      this.titleOverlay.classList.add("hidden");
      this.hudBar.classList.remove("hidden");
      if (st.activeStation === null) {
        this.deskDock.classList.remove("hidden");
        this.wsBackdrop.classList.add("hidden");
      } else {
        this.deskDock.classList.add("hidden");
        this.wsBackdrop.classList.remove("hidden");
      }
      this.hudScore.textContent = `${st.score} pts`;
      this.btnMute.textContent = this.sound.isMuted() ? "Audio: Off" : "Audio: On";
      let verifiedCount = 0;
      ["evidence", "stats", "syntax", "forum"].forEach((id) => {
        const prog = st.stations[id];
        if (prog.completed) verifiedCount++;
        const pip = this.readinessPips.querySelector(`[data-station="${id}"]`);
        if (pip) pip.classList.toggle("done", prog.completed);
        const badge = document.getElementById(`badge-${id}`);
        if (badge) {
          badge.textContent = prog.completed ? "\u2713" : `${prog.solvedCount}/${prog.totalCount}`;
        }
        const pill = this.deskDock.querySelector(`[data-open-station="${id}"]`);
        if (pill) pill.classList.toggle("verified", prog.completed);
      });
      this.readinessCount.textContent = `${verifiedCount}/4`;
      if (st.player.readyToPublish) {
        this.btnPublish.classList.add("ready");
        this.btnPublish.textContent = st.published ? "View Published Brief" : "Publish Brief \u2605";
      } else {
        this.btnPublish.classList.remove("ready");
        this.btnPublish.textContent = `Publish Brief (${verifiedCount}/4)`;
      }
    }
    openWorkspace(target) {
      this.selectedSpinSlotId = null;
      this.selectedExcerptId = null;
      this.selectedSyntaxSlotId = null;
      this.selectedPunctMark = null;
      this.syncHud();
      if (!target) return;
      if (target === "evidence") this.renderEvidenceStation();
      else if (target === "stats") this.renderStatsStation();
      else if (target === "syntax") this.renderSyntaxStation();
      else if (target === "forum") this.renderForumStation();
      else if (target === "brief") this.renderPublishedBrief();
      else if (target === "help") this.renderGuideModal();
    }
    showDeskNudge() {
      const existing = document.getElementById("desk-toast");
      if (existing) existing.remove();
      const toast = document.createElement("div");
      toast.id = "desk-toast";
      toast.style.cssText = "position:fixed;bottom:78px;left:50%;transform:translateX(-50%);z-index:50;background:#181614;color:#f6efe0;border:1.5px solid #c8963e;padding:10px 18px;border-radius:8px;font-size:13.5px;font-weight:600;box-shadow:0 8px 24px rgba(0,0,0,0.55);pointer-events:none;text-align:center;";
      const remaining = ["evidence", "stats", "syntax", "forum"].filter(
        (id) => !this.getState().stations[id].completed
      ).length;
      toast.textContent = `Verify all 4 editorial stations (${remaining} remaining) to unlock Publication.`;
      document.body.appendChild(toast);
      window.setTimeout(() => toast.remove(), 2600);
    }
    setFeedback(el, type, msg) {
      if (!el) return;
      el.className = `feedback-banner show ${type}`;
      el.innerHTML = msg;
    }
    // =========================================================================
    // STATION I: EVIDENCE SWAP
    // =========================================================================
    renderEvidenceStation(feedback) {
      const prog = this.getProgress();
      const solvedCount = Object.keys(prog.evidenceSolved).length;
      const total = EVIDENCE_SLOTS.length;
      this.wsKicker.textContent = "Station I \u2022 Rhetorical Spin & Study Audit";
      this.wsTitle.textContent = "Evidence Swap";
      this.wsProgressTag.textContent = solvedCount === total ? "VERIFIED \u2713" : `${solvedCount} / ${total} Swapped`;
      this.wsProgressTag.classList.toggle("done", solvedCount === total);
      const usedExcerptIds = new Set(Object.values(prog.evidenceSolved));
      const speechHtml = EVIDENCE_SLOTS.map((slot, idx) => {
        const isSolved = Boolean(prog.evidenceSolved[slot.id]);
        const isSelected = this.selectedSpinSlotId === slot.id;
        const label = isSolved ? slot.verifiedReplacement : slot.flawedQuote;
        const cls = isSolved ? "spin-slot verified" : `spin-slot${isSelected ? " selected" : ""}`;
        return `<p style="margin:0 0 12px 0;"><strong>Claim ${idx + 1}:</strong> <span class="${cls}" data-spin-slot="${slot.id}">${label}</span></p>`;
      }).join("");
      const excerptsHtml = RESEARCH_EXCERPTS.map((ex) => {
        const isUsed = usedExcerptIds.has(ex.id);
        const isSelected = this.selectedExcerptId === ex.id;
        return `
        <button type="button" class="evidence-card${isUsed ? " used" : ""}${isSelected ? " selected" : ""}" data-excerpt-id="${ex.id}" draggable="${!isUsed}">
          <div class="evidence-source">${ex.source} ${isUsed ? "\u2022 VERIFIED" : ""}</div>
          <div class="evidence-quote">\u201C${ex.quote}\u201D</div>
        </button>
      `;
      }).join("");
      this.wsBody.innerHTML = `
      <div class="ws-instruction">
        <strong>Editorial Task:</strong> ${EVIDENCE_SPEECH_INTRO}
        <em>Click a highlighted red claim (or drag a verified study card onto it) to swap spin for empirical data.</em>
      </div>
      <div id="ev-feedback" class="feedback-banner"></div>
      <div class="split-grid">
        <div class="editorial-box">
          <div class="box-label"><span>Public Speech Transcript</span><span>Councilmember Elena Vance</span></div>
          <div class="speech-prose">${speechHtml}</div>
        </div>
        <div class="editorial-box">
          <div class="box-label"><span>Paired Research Archive</span><span>Select or Drag to Swap</span></div>
          <div class="evidence-list">${excerptsHtml}</div>
        </div>
      </div>
      ${solvedCount === total ? `<div class="footer-btn-row"><button type="button" class="primary-cta" id="btn-ev-done" style="font-size:15px;padding:10px 22px;">Station Verified \u2014 Return to Desk</button></div>` : ""}
    `;
      const fb = document.getElementById("ev-feedback");
      if (feedback) this.setFeedback(fb, feedback.type, feedback.msg);
      this.wsBody.querySelectorAll("[data-spin-slot]").forEach((slotEl) => {
        const slotId = slotEl.dataset.spinSlot;
        if (prog.evidenceSolved[slotId]) return;
        slotEl.addEventListener("click", () => {
          this.sound.playClick();
          if (this.selectedExcerptId) {
            this.attemptEvidenceSwap(slotId, this.selectedExcerptId);
          } else {
            this.selectedSpinSlotId = this.selectedSpinSlotId === slotId ? null : slotId;
            this.renderEvidenceStation({
              type: "info",
              msg: "<strong>Claim selected.</strong> Now click the matching verified research study excerpt on the right to replace this rhetorical spin."
            });
          }
        });
        slotEl.addEventListener("dragover", (e) => {
          e.preventDefault();
          slotEl.classList.add("selected");
        });
        slotEl.addEventListener("dragleave", () => {
          slotEl.classList.remove("selected");
        });
        slotEl.addEventListener("drop", (e) => {
          e.preventDefault();
          const exId = e.dataTransfer?.getData("text/plain");
          if (exId) this.attemptEvidenceSwap(slotId, exId);
        });
      });
      this.wsBody.querySelectorAll("[data-excerpt-id]").forEach((cardEl) => {
        const exId = cardEl.dataset.excerptId;
        if (usedExcerptIds.has(exId)) return;
        cardEl.addEventListener("click", () => {
          this.sound.playClick();
          if (this.selectedSpinSlotId) {
            this.attemptEvidenceSwap(this.selectedSpinSlotId, exId);
          } else {
            this.selectedExcerptId = this.selectedExcerptId === exId ? null : exId;
            this.renderEvidenceStation({
              type: "info",
              msg: "<strong>Research excerpt selected.</strong> Now click the highlighted red speech claim it refutes."
            });
          }
        });
        cardEl.addEventListener("dragstart", (e) => {
          e.dataTransfer?.setData("text/plain", exId);
        });
      });
      document.getElementById("btn-ev-done")?.addEventListener("click", () => {
        this.sound.playPaperRustle();
        this.bus.emit("station:open", null);
      });
    }
    attemptEvidenceSwap(slotId, excerptId) {
      const slot = EVIDENCE_SLOTS.find((s) => s.id === slotId);
      const excerpt = RESEARCH_EXCERPTS.find((e) => e.id === excerptId);
      if (!slot || !excerpt) return;
      this.selectedSpinSlotId = null;
      this.selectedExcerptId = null;
      if (slot.correctExcerptId === excerptId) {
        this.getProgress().evidenceSolved[slotId] = excerptId;
        this.onScoreDelta(100, `ev_${slotId}`, true);
        this.sound.playVerifyChime();
        this.onProgressUpdated();
        this.renderEvidenceStation({
          type: "success",
          msg: `<strong>Verified Swap (${slot.fallacyLabel} exposed)!</strong> ${slot.explanation}`
        });
      } else {
        this.onScoreDelta(0, `ev_${slotId}`, false);
        this.sound.playErrorBuzz();
        const reason = excerpt.isDistractor ? excerpt.distractorReason : "That dataset is verified, but it addresses a different claim in the speech. Match the topic (gridlock, retail revenue, or air quality).";
        this.renderEvidenceStation({
          type: "error",
          msg: `<strong>Mismatch:</strong> ${reason}`
        });
      }
    }
    // =========================================================================
    // STATION II: MISLEADING STATISTICS
    // =========================================================================
    renderStatsStation(feedback) {
      const prog = this.getProgress();
      const solvedCount = Object.keys(prog.statsSolved).length;
      const total = STAT_CHARTS.length;
      this.wsKicker.textContent = "Station II \u2022 Data & Polling Audit";
      this.wsTitle.textContent = "Misleading Statistics";
      this.wsProgressTag.textContent = solvedCount === total ? "VERIFIED \u2713" : `${solvedCount} / ${total} Audited`;
      this.wsProgressTag.classList.toggle("done", solvedCount === total);
      const cardsHtml = STAT_CHARTS.map((card) => {
        const verdict = prog.statsSolved[card.id];
        const cls = verdict ? verdict === "keep" ? "chart-card resolved-valid" : "chart-card resolved-filtered" : "chart-card";
        return `
        <div class="${cls}">
          <h3 class="chart-title">${card.title}</h3>
          <div class="chart-svg-wrap">${this.buildChartSvg(card.chartType)}</div>
          <div class="chart-meta">${card.methodology}</div>
          ${verdict ? `<div class="verdict-pill ${verdict === "keep" ? "valid" : "filtered"}">${verdict === "keep" ? "\u2713 KEPT: " : "\u2715 FILTERED OUT: "}${card.flawName}</div>` : `<div class="chart-actions">
                  <button type="button" class="btn-keep" data-chart-id="${card.id}" data-action="keep">Keep (Valid)</button>
                  <button type="button" class="btn-filter" data-chart-id="${card.id}" data-action="filter">Filter Out (Biased)</button>
                </div>`}
        </div>
      `;
      }).join("");
      this.wsBody.innerHTML = `
      <div class="ws-instruction">
        <strong>Editorial Task:</strong> Inspect all four policy charts and polls. <strong>Filter Out</strong> manipulated graphics (truncated axes, biased samples, or spurious correlations) and <strong>Keep</strong> the representative longitudinal dataset.
      </div>
      <div id="st-feedback" class="feedback-banner"></div>
      <div class="charts-grid">${cardsHtml}</div>
      ${solvedCount === total ? `<div class="footer-btn-row"><button type="button" class="primary-cta" id="btn-st-done" style="font-size:15px;padding:10px 22px;">Data Verified \u2014 Return to Desk</button></div>` : ""}
    `;
      const fb = document.getElementById("st-feedback");
      if (feedback) this.setFeedback(fb, feedback.type, feedback.msg);
      this.wsBody.querySelectorAll("[data-chart-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.chartId;
          const action = btn.dataset.action;
          const card = STAT_CHARTS.find((c) => c.id === id);
          if (!card) return;
          const isCorrect = action === "keep" && card.isValid || action === "filter" && !card.isValid;
          if (isCorrect) {
            this.getProgress().statsSolved[id] = action;
            this.onScoreDelta(100, `st_${id}`, true);
            this.sound.playVerifyChime();
            this.onProgressUpdated();
            this.renderStatsStation({
              type: "success",
              msg: `<strong>${card.flawName}:</strong> ${card.explanation}`
            });
          } else {
            this.onScoreDelta(0, `st_${id}`, false);
            this.sound.playErrorBuzz();
            const hint = card.isValid ? "Look closely at the Y-axis baseline (starts at 0), 5-year timeframe, and control corridor\u2014this dataset is actually rigorous and valid!" : `Look closer at the chart\u2019s scale, sample, or causal claim: watch out for a <strong>${card.flawName}</strong>.`;
            this.renderStatsStation({
              type: "error",
              msg: `<strong>Audit Warning:</strong> ${hint}`
            });
          }
        });
      });
      document.getElementById("btn-st-done")?.addEventListener("click", () => {
        this.sound.playPaperRustle();
        this.bus.emit("station:open", null);
      });
    }
    buildChartSvg(type) {
      if (type === "truncated-bar") {
        return `
        <svg viewBox="0 0 280 118" width="100%" height="84" aria-label="Truncated Y-axis bar chart">
          <line x1="42" y1="12" x2="42" y2="92" stroke="#333" stroke-width="1.5"/>
          <line x1="42" y1="92" x2="265" y2="92" stroke="#333" stroke-width="1.5"/>
          <text x="36" y="18" font-size="10" text-anchor="end" fill="#a8322d" font-weight="bold">100%</text>
          <text x="36" y="55" font-size="10" text-anchor="end" fill="#a8322d" font-weight="bold">98%</text>
          <text x="36" y="92" font-size="10" text-anchor="end" fill="#a8322d" font-weight="bold">96%</text>
          <rect x="74" y="18" width="48" height="74" fill="#c8963e"/>
          <rect x="166" y="64" width="48" height="28" fill="#a8322d"/>
          <text x="98" y="106" font-size="10" text-anchor="middle" fill="#222">Before (99.6%)</text>
          <text x="190" y="106" font-size="10" text-anchor="middle" fill="#222">After (98.4%)</text>
          <text x="155" y="12" font-size="9.5" text-anchor="middle" fill="#a8322d" font-weight="bold">Y-Axis starts at 96%!</text>
        </svg>
      `;
      }
      if (type === "longitudinal-dual") {
        return `
        <svg viewBox="0 0 280 118" width="100%" height="84" aria-label="Zero-based 5-year longitudinal chart">
          <line x1="40" y1="14" x2="40" y2="92" stroke="#333" stroke-width="1.5"/>
          <line x1="40" y1="92" x2="265" y2="92" stroke="#333" stroke-width="1.5"/>
          <text x="34" y="18" font-size="10" text-anchor="end" fill="#266a4a">100</text>
          <text x="34" y="55" font-size="10" text-anchor="end" fill="#266a4a">50</text>
          <text x="34" y="92" font-size="10" text-anchor="end" fill="#266a4a">0</text>
          <polyline fill="none" stroke="#266a4a" stroke-width="2.5" points="58,28 110,30 162,40 214,48 250,52"/>
          <polyline fill="none" stroke="#c8963e" stroke-width="2.5" stroke-dasharray="4 3" points="58,34 110,36 162,48 214,55 250,59"/>
          <text x="58" y="106" font-size="9.5" text-anchor="middle" fill="#333">Yr 1</text>
          <text x="162" y="106" font-size="9.5" text-anchor="middle" fill="#333">Yr 3 (Pilot)</text>
          <text x="250" y="106" font-size="9.5" text-anchor="middle" fill="#333">Yr 5</text>
          <text x="156" y="14" font-size="9.5" text-anchor="middle" fill="#266a4a" font-weight="bold">NO\u2082 (-19%) &amp; Delay (-22%) \u2022 Base = 0</text>
        </svg>
      `;
      }
      if (type === "biased-poll") {
        return `
        <svg viewBox="0 0 280 118" width="100%" height="84" aria-label="Biased online poll chart">
          <rect x="24" y="34" width="212" height="26" rx="4" fill="#a8322d"/>
          <rect x="236" y="34" width="20" height="26" rx="4" fill="#266a4a"/>
          <text x="130" y="51" font-size="11" text-anchor="middle" fill="#fff" font-weight="bold">92% OPPOSE</text>
          <text x="140" y="20" font-size="10" text-anchor="middle" fill="#222" font-weight="bold">\u201CShould greedy tolls punish drivers?\u201D</text>
          <text x="140" y="84" font-size="10" text-anchor="middle" fill="#6e1c18">Sample: 114 Garage Passholders Only</text>
          <text x="140" y="100" font-size="9.5" text-anchor="middle" fill="#555">(0 transit riders or residents surveyed)</text>
        </svg>
      `;
      }
      return `
      <svg viewBox="0 0 280 118" width="100%" height="84" aria-label="Spurious correlation chart">
        <line x1="36" y1="16" x2="36" y2="92" stroke="#333" stroke-width="1.5"/>
        <line x1="36" y1="92" x2="262" y2="92" stroke="#333" stroke-width="1.5"/>
        <polyline fill="none" stroke="#c8963e" stroke-width="2.5" points="54,80 118,58 184,32 246,24"/>
        <polyline fill="none" stroke="#a8322d" stroke-width="2.5" stroke-dasharray="5 3" points="54,84 118,62 184,37 246,28"/>
        <text x="54" y="106" font-size="9.5" text-anchor="middle" fill="#333">May</text>
        <text x="118" y="106" font-size="9.5" text-anchor="middle" fill="#333">Jun</text>
        <text x="184" y="106" font-size="9.5" text-anchor="middle" fill="#333">Jul</text>
        <text x="246" y="106" font-size="9.5" text-anchor="middle" fill="#333">Aug</text>
        <text x="150" y="14" font-size="9.5" text-anchor="middle" fill="#a8322d" font-weight="bold">Ice Cream ($) vs. Bike Incidents</text>
      </svg>
    `;
    }
    // =========================================================================
    // STATION III: PUNCTUATION PUZZLE
    // =========================================================================
    renderSyntaxStation(feedback) {
      const prog = this.getProgress();
      const total = Object.keys(SYNTAX_SLOTS).length;
      const solvedCount = Object.keys(prog.syntaxSolved).length;
      this.wsKicker.textContent = "Station III \u2022 SAT/ACT-Grade Syntax";
      this.wsTitle.textContent = "Punctuation Puzzle";
      this.wsProgressTag.textContent = solvedCount === total ? "VERIFIED \u2713" : `${solvedCount} / ${total} Fixed`;
      this.wsProgressTag.classList.toggle("done", solvedCount === total);
      const paragraphHtml = SYNTAX_PARAGRAPH.map((seg) => {
        if (seg.text) return seg.text;
        const slotId = seg.slotId;
        const solvedMark = prog.syntaxSolved[slotId];
        const isSelected = this.selectedSyntaxSlotId === slotId;
        if (solvedMark) {
          return `<span class="syntax-slot solved" title="Verified">${solvedMark}</span>`;
        }
        return `<button type="button" class="syntax-slot${isSelected ? " selected" : ""}" data-syntax-slot="${slotId}" aria-label="Punctuation slot ${slotId}">?</button>`;
      }).join("");
      const marks = [
        { mark: ",", name: "Comma" },
        { mark: ";", name: "Semicolon" },
        { mark: ":", name: "Colon" },
        { mark: "\u2014", name: "Em-Dash" }
      ];
      const trayHtml = marks.map(
        (m) => `
        <button type="button" class="punct-tile${this.selectedPunctMark === m.mark ? " selected" : ""}" data-punct-mark="${m.mark}" draggable="true">
          <span class="punct-symbol">${m.mark}</span>
          <span class="punct-name">${m.name}</span>
        </button>
      `
      ).join("");
      this.wsBody.innerHTML = `
      <div class="ws-instruction">
        <strong>Editorial Task:</strong> Drag a brass punctuation block into each highlighted slot (or click a slot and then click a punctuation mark) to repair comma splices, non-restrictive appositives, and formal lists.
      </div>
      <div id="sy-feedback" class="feedback-banner"></div>
      <div class="galley-proof">${paragraphHtml}</div>
      <div class="typesetter-tray">
        <span class="tray-label">Brass Typesetter Tray:</span>
        ${trayHtml}
      </div>
      ${solvedCount === total ? `<div class="footer-btn-row"><button type="button" class="primary-cta" id="btn-sy-done" style="font-size:15px;padding:10px 22px;">Copy Cleared \u2014 Return to Desk</button></div>` : ""}
    `;
      const fb = document.getElementById("sy-feedback");
      if (feedback) this.setFeedback(fb, feedback.type, feedback.msg);
      this.wsBody.querySelectorAll("[data-syntax-slot]").forEach((slotEl) => {
        const slotId = slotEl.dataset.syntaxSlot;
        slotEl.addEventListener("click", () => {
          this.sound.playClick();
          if (this.selectedPunctMark) {
            this.attemptPunctuationPlace(slotId, this.selectedPunctMark);
          } else {
            this.selectedSyntaxSlotId = this.selectedSyntaxSlotId === slotId ? null : slotId;
            this.renderSyntaxStation({
              type: "info",
              msg: "<strong>Slot selected.</strong> Choose a punctuation mark from the Brass Typesetter Tray below."
            });
          }
        });
        slotEl.addEventListener("dragover", (e) => {
          e.preventDefault();
          slotEl.classList.add("drag-over");
        });
        slotEl.addEventListener("dragleave", () => {
          slotEl.classList.remove("drag-over");
        });
        slotEl.addEventListener("drop", (e) => {
          e.preventDefault();
          slotEl.classList.remove("drag-over");
          const mark = e.dataTransfer?.getData("text/plain");
          if (mark) this.attemptPunctuationPlace(slotId, mark);
        });
      });
      this.wsBody.querySelectorAll("[data-punct-mark]").forEach((tileEl) => {
        const mark = tileEl.dataset.punctMark;
        tileEl.addEventListener("click", () => {
          this.sound.playClick();
          if (this.selectedSyntaxSlotId) {
            this.attemptPunctuationPlace(this.selectedSyntaxSlotId, mark);
          } else {
            this.selectedPunctMark = this.selectedPunctMark === mark ? null : mark;
            this.renderSyntaxStation({
              type: "info",
              msg: `<strong>Selected \u201C${mark}\u201D.</strong> Now click the syntax slot where it belongs.`
            });
          }
        });
        tileEl.addEventListener("dragstart", (e) => {
          e.dataTransfer?.setData("text/plain", mark);
        });
      });
      document.getElementById("btn-sy-done")?.addEventListener("click", () => {
        this.sound.playPaperRustle();
        this.bus.emit("station:open", null);
      });
    }
    attemptPunctuationPlace(slotId, mark) {
      const slot = SYNTAX_SLOTS[slotId];
      if (!slot) return;
      this.selectedSyntaxSlotId = null;
      this.selectedPunctMark = null;
      if (slot.correctMark === mark) {
        this.getProgress().syntaxSolved[slotId] = mark;
        this.onScoreDelta(80, `sy_${slotId}`, true);
        this.sound.playVerifyChime();
        this.onProgressUpdated();
        this.renderSyntaxStation({
          type: "success",
          msg: `<strong>${slot.ruleTitle}:</strong> ${slot.explanation}`
        });
      } else {
        this.onScoreDelta(0, `sy_${slotId}`, false);
        this.sound.playErrorBuzz();
        const hint = slot.wrongHints[mark] || "Re-read the clauses before and after this slot to check independence and modifiers.";
        this.renderSyntaxStation({
          type: "error",
          msg: `<strong>Syntax Check:</strong> ${hint}`
        });
      }
    }
    // =========================================================================
    // STATION IV: PUBLIC FORUM
    // =========================================================================
    renderForumStation(feedback) {
      const st = this.getState();
      const prog = this.getProgress();
      const solvedCount = Object.keys(prog.forumSolved).length;
      const total = FORUM_COMMENTS.length;
      this.wsKicker.textContent = "Station IV \u2022 Thesis Defense & Synthesis";
      this.wsTitle.textContent = "Public Forum";
      this.wsProgressTag.textContent = solvedCount === total ? "VERIFIED \u2713" : `${solvedCount} / ${total} Defended`;
      this.wsProgressTag.classList.toggle("done", solvedCount === total);
      const lockerTags = ["evidence", "stats", "syntax"].map((id) => {
        const done = st.stations[id].completed;
        const meta = STATION_META[id];
        return `<span class="finding-tag${done ? " unlocked" : ""}">${done ? "\u2713 " : "\u25CB "}${meta.findingBadge}</span>`;
      }).join("");
      const current = FORUM_COMMENTS[this.activeForumIdx] || FORUM_COMMENTS[0];
      const chosenId = prog.forumSolved[current.id];
      const stepDotsHtml = FORUM_COMMENTS.map((c, idx) => {
        const done = Boolean(prog.forumSolved[c.id]);
        const active = idx === this.activeForumIdx;
        return `<button type="button" class="step-dot${active ? " active" : ""}${done ? " done" : ""}" data-forum-idx="${idx}">Reader ${idx + 1} ${done ? "\u2713" : ""}</button>`;
      }).join("");
      const optionsHtml = current.options.map((opt) => {
        const isChosen = chosenId === opt.id;
        const cls = isChosen ? "response-btn correct" : "response-btn";
        return `<button type="button" class="${cls}" data-forum-opt="${opt.id}" ${chosenId ? "disabled" : ""}>${opt.text}</button>`;
      }).join("");
      this.wsBody.innerHTML = `
      <div class="ws-instruction">
        <strong>Editorial Task:</strong> Respond to live reader comments and editorial pushback by selecting the nuanced, evidence-backed synthesis thesis response.
      </div>
      <div class="evidence-locker">
        <span class="locker-label">Verified Evidence Locker:</span>
        ${lockerTags}
      </div>
      <div class="forum-nav">
        <div class="forum-step-dots">${stepDotsHtml}</div>
        <span style="font-size:12px;color:var(--ink-muted);font-weight:600;">Focus: ${current.requiredFindingLabel}</span>
      </div>
      <div id="fm-feedback" class="feedback-banner"></div>
      <div class="forum-comment-card">
        <div class="comment-author">${current.author} &bull; ${current.role}</div>
        <p class="comment-text">${current.comment}</p>
        <div class="response-options">${optionsHtml}</div>
      </div>
      ${solvedCount === total ? `<div class="footer-btn-row"><button type="button" class="primary-cta" id="btn-fm-done" style="font-size:15px;padding:10px 22px;">Forum Verified \u2014 Return to Desk</button></div>` : ""}
    `;
      const fb = document.getElementById("fm-feedback");
      if (feedback) this.setFeedback(fb, feedback.type, feedback.msg);
      this.wsBody.querySelectorAll("[data-forum-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.sound.playClick();
          this.activeForumIdx = Number(btn.dataset.forumIdx);
          this.renderForumStation();
        });
      });
      this.wsBody.querySelectorAll("[data-forum-opt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const optId = btn.dataset.forumOpt;
          const opt = current.options.find((o) => o.id === optId);
          if (!opt) return;
          if (opt.isCorrect) {
            this.getProgress().forumSolved[current.id] = opt.id;
            this.onScoreDelta(120, `fm_${current.id}`, true);
            this.sound.playVerifyChime();
            this.onProgressUpdated();
            const nextIdx = FORUM_COMMENTS.findIndex((c) => !this.getProgress().forumSolved[c.id]);
            if (nextIdx !== -1) {
              this.activeForumIdx = nextIdx;
            }
            this.renderForumStation({
              type: "success",
              msg: `<strong>Editorial Defense Accepted!</strong> ${opt.feedback}`
            });
          } else {
            this.onScoreDelta(0, `fm_${current.id}`, false);
            this.sound.playErrorBuzz();
            btn.classList.add("wrong");
            this.setFeedback(
              document.getElementById("fm-feedback"),
              "error",
              `<strong>Weak Response:</strong> ${opt.feedback}`
            );
          }
        });
      });
      document.getElementById("btn-fm-done")?.addEventListener("click", () => {
        this.sound.playPaperRustle();
        this.bus.emit("station:open", null);
      });
    }
    // =========================================================================
    // FINAL PUBLISHED INTERACTIVE BRIEF
    // =========================================================================
    renderPublishedBrief() {
      const st = this.getState();
      const totalTasks = EVIDENCE_SLOTS.length + STAT_CHARTS.length + Object.keys(SYNTAX_SLOTS).length + FORUM_COMMENTS.length;
      const accuracy = Math.round(st.firstTryCorrect / Math.max(1, totalTasks) * 100);
      this.wsKicker.textContent = "Flagship Special Report \u2022 Edition Published";
      this.wsTitle.textContent = "Published Interactive Brief";
      this.wsProgressTag.textContent = "PUBLISHED \u2605";
      this.wsProgressTag.classList.add("done");
      const bulletsHtml = PUBLISHED_BRIEF_DATA.verifiedBullets.map((b) => `<li>${b}</li>`).join("");
      this.wsBody.innerHTML = `
      <div class="broadsheet">
        <div class="broadsheet-masthead">
          <div class="broadsheet-kicker">THE FLAGSHIP DOSSIER &bull; VERIFIED POLICY INVESTIGATION</div>
          <h3 class="broadsheet-headline">${PUBLISHED_BRIEF_DATA.headline}</h3>
          <p class="broadsheet-deck">${PUBLISHED_BRIEF_DATA.deck}</p>
        </div>

        <div class="broadsheet-cols">
          <div class="broadsheet-article">
            <p style="margin-top:0;"><strong>Flagship Synthesis Thesis:</strong> ${PUBLISHED_BRIEF_DATA.thesis}</p>
            <p style="margin-bottom:0;"><strong>Copy-Edited Investigative Lead:</strong> ${PUBLISHED_BRIEF_DATA.cleanLead}</p>
          </div>
          <div class="broadsheet-sidebar">
            <h4>Verified Findings &amp; Audit Trail</h4>
            <ul>${bulletsHtml}</ul>
          </div>
        </div>

        <div class="score-summary-bar">
          <div>
            <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.12em;color:rgba(246,239,224,0.7);">Editorial Standing</div>
            <div class="rank-title">${st.player.rank}</div>
          </div>
          <div class="summary-stats">
            <span>Score: <strong>${st.score} pts</strong></span>
            <span>First-Try Accuracy: <strong>${accuracy}%</strong></span>
            <span>Stations: <strong>4 / 4 Verified</strong></span>
          </div>
        </div>
      </div>

      <div class="footer-btn-row">
        <button type="button" class="secondary-btn" id="btn-brief-desk">Return to Newsroom Desk</button>
        <button type="button" class="primary-cta" id="btn-brief-replay" style="font-size:15px;padding:10px 22px;">Start New Edition</button>
      </div>
    `;
      document.getElementById("btn-brief-desk")?.addEventListener("click", () => {
        this.sound.playPaperRustle();
        this.bus.emit("station:open", null);
      });
      document.getElementById("btn-brief-replay")?.addEventListener("click", () => {
        this.sound.playClick();
        this.bus.emit("game:reset");
      });
    }
    // =========================================================================
    // QUICK GUIDE / HOW TO PLAY
    // =========================================================================
    renderGuideModal() {
      this.wsKicker.textContent = "Newsroom Handbook";
      this.wsTitle.textContent = "How to Play Flagship Dossier";
      this.wsProgressTag.textContent = "G12 ELA Capstone";
      this.wsProgressTag.classList.remove("done");
      this.wsBody.innerHTML = `
      <div class="ws-instruction">
        Complete all <strong>four interlocking editorial stations</strong> on the newsroom desk to verify the evidence, filter bad statistics, polish the lead syntax, and defend your synthesis thesis. Once all four are stamped <strong>VERIFIED</strong>, click <strong>Publish Brief</strong>!
      </div>
      <div class="charts-grid">
        <div class="editorial-box">
          <div class="box-label"><span>Station I</span><span>Rhetoric &amp; Research</span></div>
          <strong>Evidence Swap:</strong> Click a highlighted red claim in the speech transcript, then click (or drag) the verified research study excerpt that replaces the rhetorical spin.
        </div>
        <div class="editorial-box">
          <div class="box-label"><span>Station II</span><span>Data Literacy</span></div>
          <strong>Misleading Statistics:</strong> Inspect each chart\u2019s Y-axis, sample, and causal logic. Filter out manipulated graphics and keep the valid longitudinal dataset.
        </div>
        <div class="editorial-box">
          <div class="box-label"><span>Station III</span><span>SAT/ACT Syntax</span></div>
          <strong>Punctuation Puzzle:</strong> Drag or click brass commas, semicolons, colons, and em-dashes into the highlighted galley-proof slots to fix run-ons and appositives.
        </div>
        <div class="editorial-box">
          <div class="box-label"><span>Station IV</span><span>Synthesis Defense</span></div>
          <strong>Public Forum:</strong> Use your verified evidence locker to pick nuanced synthesis responses that acknowledge counterarguments and cite real data.
        </div>
      </div>
      <div style="font-size:13px;color:var(--ink-muted);text-align:center;">
        Shortcuts: Press <strong>1\u20134</strong> to open stations, <strong>Esc</strong> to return to the desk, <strong>M</strong> to toggle audio.
      </div>
      <div class="footer-btn-row">
        <button type="button" class="primary-cta" id="btn-guide-close" style="font-size:15px;padding:10px 24px;">Back to Desk</button>
      </div>
    `;
      document.getElementById("btn-guide-close")?.addEventListener("click", () => {
        this.sound.playClick();
        this.bus.emit("station:open", null);
      });
    }
  };

  // src/main.ts
  function createEmptyProgress() {
    return {
      evidenceSolved: {},
      statsSolved: {},
      syntaxSolved: {},
      forumSolved: {},
      wrongAttemptsByItem: {}
    };
  }
  function createInitialState() {
    return {
      screen: "title",
      activeStation: null,
      score: 0,
      lives: 3,
      attempts: 0,
      firstTryCorrect: 0,
      published: false,
      stations: {
        evidence: { completed: false, solvedCount: 0, totalCount: EVIDENCE_SLOTS.length },
        stats: { completed: false, solvedCount: 0, totalCount: STAT_CHARTS.length },
        syntax: { completed: false, solvedCount: 0, totalCount: Object.keys(SYNTAX_SLOTS).length },
        forum: { completed: false, solvedCount: 0, totalCount: FORUM_COMMENTS.length }
      },
      unlockedFindings: [],
      player: {
        rank: "Desk Editor",
        readyToPublish: false
      }
    };
  }
  async function bootstrap() {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => window.setTimeout(resolve, 400))
      ]);
    } catch {
    }
    const bus = new eventemitter3_default();
    const sound = new SoundEngine();
    let state = createInitialState();
    let progress = createEmptyProgress();
    let highScore = 0;
    const computeRank = (score, firstTry) => {
      const totalTasks = EVIDENCE_SLOTS.length + STAT_CHARTS.length + Object.keys(SYNTAX_SLOTS).length + FORUM_COMMENTS.length;
      const acc = firstTry / Math.max(1, totalTasks);
      if (acc >= 0.9 && score >= 1400) return "Managing Editor-in-Chief";
      if (acc >= 0.72) return "Senior Investigative Fellow";
      return "Staff Policy Editor";
    };
    const recomputeDerivedState = () => {
      const evCount = Object.keys(progress.evidenceSolved).length;
      const stCount = Object.keys(progress.statsSolved).length;
      const syCount = Object.keys(progress.syntaxSolved).length;
      const fmCount = Object.keys(progress.forumSolved).length;
      state.stations.evidence.solvedCount = evCount;
      state.stations.evidence.completed = evCount >= state.stations.evidence.totalCount;
      state.stations.stats.solvedCount = stCount;
      state.stations.stats.completed = stCount >= state.stations.stats.totalCount;
      state.stations.syntax.solvedCount = syCount;
      state.stations.syntax.completed = syCount >= state.stations.syntax.totalCount;
      state.stations.forum.solvedCount = fmCount;
      state.stations.forum.completed = fmCount >= state.stations.forum.totalCount;
      const unlocked = [];
      ["evidence", "stats", "syntax", "forum"].forEach((id) => {
        if (state.stations[id].completed) {
          unlocked.push(STATION_META[id].findingBadge);
        }
      });
      state.unlockedFindings = unlocked;
      state.player.readyToPublish = unlocked.length === 4;
      state.player.rank = computeRank(state.score, state.firstTryCorrect);
    };
    try {
      const savedHigh = await loadState("high_score", 0);
      if (Number.isFinite(savedHigh) && savedHigh > 0) {
        highScore = savedHigh;
      }
      const saved = await loadState("save_slot_1", null);
      if (saved && typeof saved === "object" && saved.progress) {
        state.score = Number.isFinite(saved.score) ? saved.score : 0;
        state.attempts = Number.isFinite(saved.attempts) ? saved.attempts : 0;
        state.firstTryCorrect = Number.isFinite(saved.firstTryCorrect) ? saved.firstTryCorrect : 0;
        state.published = Boolean(saved.published);
        progress = {
          ...createEmptyProgress(),
          ...saved.progress,
          evidenceSolved: saved.progress.evidenceSolved || {},
          statsSolved: saved.progress.statsSolved || {},
          syntaxSolved: saved.progress.syntaxSolved || {},
          forumSolved: saved.progress.forumSolved || {},
          wrongAttemptsByItem: saved.progress.wrongAttemptsByItem || {}
        };
        recomputeDerivedState();
      }
    } catch {
    }
    const persistCheckpoint = () => {
      highScore = Math.max(highScore, state.score);
      void saveState("high_score", highScore);
      void saveState("save_slot_1", {
        schemaVersion: 1,
        score: state.score,
        attempts: state.attempts,
        firstTryCorrect: state.firstTryCorrect,
        published: state.published,
        progress
      });
    };
    const ui = new EditorialUI({
      bus,
      sound,
      getState: () => state,
      getProgress: () => progress,
      onScoreDelta: (points, itemKey, correct) => {
        state.attempts += 1;
        if (correct) {
          const hadWrong = (progress.wrongAttemptsByItem[itemKey] || 0) > 0;
          if (!hadWrong) {
            state.firstTryCorrect += 1;
            state.score += points;
          } else {
            state.score += Math.round(points * 0.6);
          }
        } else {
          progress.wrongAttemptsByItem[itemKey] = (progress.wrongAttemptsByItem[itemKey] || 0) + 1;
        }
      },
      onProgressUpdated: () => {
        recomputeDerivedState();
        persistCheckpoint();
        ui.syncHud();
        bus.emit("state:changed");
      }
    });
    const phaserGame = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#14110e",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: []
    });
    phaserGame.scene.add("NewsroomScene", NewsroomScene, true, {
      bus,
      getState: () => state
    });
    phaserGame.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    bus.on("game:start", () => {
      state.screen = "playing";
      state.activeStation = null;
      void sound.initAndStartBgm().then(() => {
        sound.playPaperRustle();
      });
      ui.syncHud();
      bus.emit("state:changed");
    });
    bus.on("station:open", (target) => {
      if (state.screen === "title") {
        state.screen = "playing";
        void sound.initAndStartBgm();
      }
      state.activeStation = target;
      if (target) {
        sound.playPaperRustle();
      }
      ui.openWorkspace(target);
      bus.emit("state:changed");
    });
    bus.on("brief:publish", () => {
      if (!state.player.readyToPublish) {
        ui.showDeskNudge();
        return;
      }
      state.published = true;
      state.screen = "gameover";
      state.activeStation = "brief";
      sound.playPublishFanfare();
      persistCheckpoint();
      ui.openWorkspace("brief");
      bus.emit("state:changed");
    });
    bus.on("desk:nudge-publish", () => {
      ui.showDeskNudge();
    });
    bus.on("game:reset", () => {
      progress = createEmptyProgress();
      state = createInitialState();
      state.screen = "playing";
      state.activeStation = null;
      void deleteState("save_slot_1");
      ui.syncHud();
      bus.emit("state:changed");
    });
    window.addEventListener("keydown", (ev) => {
      if (state.screen === "title") {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          bus.emit("game:start");
        }
        return;
      }
      if (ev.key === "Escape" && state.activeStation !== null) {
        sound.playPaperRustle();
        bus.emit("station:open", null);
      } else if (ev.key === "1") {
        bus.emit("station:open", "evidence");
      } else if (ev.key === "2") {
        bus.emit("station:open", "stats");
      } else if (ev.key === "3") {
        bus.emit("station:open", "syntax");
      } else if (ev.key === "4") {
        bus.emit("station:open", "forum");
      } else if (ev.key.toLowerCase() === "h") {
        bus.emit("station:open", state.activeStation === "help" ? null : "help");
      } else if (ev.key.toLowerCase() === "m") {
        sound.toggleMute();
        ui.syncHud();
      }
    });
    registerAutoSave(
      () => ({
        high_score: Math.max(highScore, state.score),
        save_slot_1: {
          schemaVersion: 1,
          score: state.score,
          attempts: state.attempts,
          firstTryCorrect: state.firstTryCorrect,
          published: state.published,
          progress
        }
      }),
      { intervalMs: 12e3 }
    );
    ui.syncHud();
    window.game = {
      get state() {
        return state;
      },
      sim(seconds) {
        const scene = phaserGame.scene.getScene("NewsroomScene");
        if (!scene) return;
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSim(dt);
        }
      },
      pause() {
        phaserGame.scene.pause("NewsroomScene");
      },
      resume() {
        phaserGame.scene.resume("NewsroomScene");
      },
      openStation(target) {
        bus.emit("station:open", target);
      },
      resetRun() {
        bus.emit("game:reset");
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTk4UXZmYi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vc3JjL2RhdGEvZG9zc2llckRhdGEudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8vc291bmRFbmdpbmUudHMiLCAiLi4vc3JjL3NjZW5lcy9OZXdzcm9vbVNjZW5lLnRzIiwgIi4uL3NyYy91aS9FZGl0b3JpYWxVSS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBkZWxldGVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgRG9zc2llckdhbWVTdGF0ZSwgU3RhdGlvbklkIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQge1xuICBFVklERU5DRV9TTE9UUyxcbiAgRk9SVU1fQ09NTUVOVFMsXG4gIFNUQVRfQ0hBUlRTLFxuICBTVEFUSU9OX01FVEEsXG4gIFNZTlRBWF9TTE9UUyxcbn0gZnJvbSAnLi9kYXRhL2Rvc3NpZXJEYXRhJztcbmltcG9ydCB7IFNvdW5kRW5naW5lIH0gZnJvbSAnLi9hdWRpby9zb3VuZEVuZ2luZSc7XG5pbXBvcnQgeyBOZXdzcm9vbVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvTmV3c3Jvb21TY2VuZSc7XG5pbXBvcnQgeyBFZGl0b3JpYWxVSSwgV29ya3NwYWNlUHJvZ3Jlc3MgfSBmcm9tICcuL3VpL0VkaXRvcmlhbFVJJztcblxuaW50ZXJmYWNlIFNhdmVkUnVuIHtcbiAgc2NoZW1hVmVyc2lvbjogbnVtYmVyO1xuICBzY29yZTogbnVtYmVyO1xuICBhdHRlbXB0czogbnVtYmVyO1xuICBmaXJzdFRyeUNvcnJlY3Q6IG51bWJlcjtcbiAgcHVibGlzaGVkOiBib29sZWFuO1xuICBwcm9ncmVzczogV29ya3NwYWNlUHJvZ3Jlc3M7XG59XG5cbmZ1bmN0aW9uIGNyZWF0ZUVtcHR5UHJvZ3Jlc3MoKTogV29ya3NwYWNlUHJvZ3Jlc3Mge1xuICByZXR1cm4ge1xuICAgIGV2aWRlbmNlU29sdmVkOiB7fSxcbiAgICBzdGF0c1NvbHZlZDoge30sXG4gICAgc3ludGF4U29sdmVkOiB7fSxcbiAgICBmb3J1bVNvbHZlZDoge30sXG4gICAgd3JvbmdBdHRlbXB0c0J5SXRlbToge30sXG4gIH07XG59XG5cbmZ1bmN0aW9uIGNyZWF0ZUluaXRpYWxTdGF0ZSgpOiBEb3NzaWVyR2FtZVN0YXRlIHtcbiAgcmV0dXJuIHtcbiAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgYWN0aXZlU3RhdGlvbjogbnVsbCxcbiAgICBzY29yZTogMCxcbiAgICBsaXZlczogMyxcbiAgICBhdHRlbXB0czogMCxcbiAgICBmaXJzdFRyeUNvcnJlY3Q6IDAsXG4gICAgcHVibGlzaGVkOiBmYWxzZSxcbiAgICBzdGF0aW9uczoge1xuICAgICAgZXZpZGVuY2U6IHsgY29tcGxldGVkOiBmYWxzZSwgc29sdmVkQ291bnQ6IDAsIHRvdGFsQ291bnQ6IEVWSURFTkNFX1NMT1RTLmxlbmd0aCB9LFxuICAgICAgc3RhdHM6IHsgY29tcGxldGVkOiBmYWxzZSwgc29sdmVkQ291bnQ6IDAsIHRvdGFsQ291bnQ6IFNUQVRfQ0hBUlRTLmxlbmd0aCB9LFxuICAgICAgc3ludGF4OiB7IGNvbXBsZXRlZDogZmFsc2UsIHNvbHZlZENvdW50OiAwLCB0b3RhbENvdW50OiBPYmplY3Qua2V5cyhTWU5UQVhfU0xPVFMpLmxlbmd0aCB9LFxuICAgICAgZm9ydW06IHsgY29tcGxldGVkOiBmYWxzZSwgc29sdmVkQ291bnQ6IDAsIHRvdGFsQ291bnQ6IEZPUlVNX0NPTU1FTlRTLmxlbmd0aCB9LFxuICAgIH0sXG4gICAgdW5sb2NrZWRGaW5kaW5nczogW10sXG4gICAgcGxheWVyOiB7XG4gICAgICByYW5rOiAnRGVzayBFZGl0b3InLFxuICAgICAgcmVhZHlUb1B1Ymxpc2g6IGZhbHNlLFxuICAgIH0sXG4gIH07XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBicmllZmx5IGZvciBvZmZsaW5lIFNwZWN0cmFsIGZvbnQgdG8gc2V0dGxlIGJlZm9yZSBjYW52YXMgdGV4dCByZW5kZXJzXG4gIHRyeSB7XG4gICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHdpbmRvdy5zZXRUaW1lb3V0KHJlc29sdmUsIDQwMCkpLFxuICAgIF0pO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgZm9udCByZWFkaW5lc3MgZXJyb3JzXG4gIH1cblxuICBjb25zdCBidXMgPSBuZXcgRXZlbnRFbWl0dGVyKCk7XG4gIGNvbnN0IHNvdW5kID0gbmV3IFNvdW5kRW5naW5lKCk7XG4gIGxldCBzdGF0ZSA9IGNyZWF0ZUluaXRpYWxTdGF0ZSgpO1xuICBsZXQgcHJvZ3Jlc3MgPSBjcmVhdGVFbXB0eVByb2dyZXNzKCk7XG4gIGxldCBoaWdoU2NvcmUgPSAwO1xuXG4gIGNvbnN0IGNvbXB1dGVSYW5rID0gKHNjb3JlOiBudW1iZXIsIGZpcnN0VHJ5OiBudW1iZXIpOiBzdHJpbmcgPT4ge1xuICAgIGNvbnN0IHRvdGFsVGFza3MgPVxuICAgICAgRVZJREVOQ0VfU0xPVFMubGVuZ3RoICtcbiAgICAgIFNUQVRfQ0hBUlRTLmxlbmd0aCArXG4gICAgICBPYmplY3Qua2V5cyhTWU5UQVhfU0xPVFMpLmxlbmd0aCArXG4gICAgICBGT1JVTV9DT01NRU5UUy5sZW5ndGg7XG4gICAgY29uc3QgYWNjID0gZmlyc3RUcnkgLyBNYXRoLm1heCgxLCB0b3RhbFRhc2tzKTtcbiAgICBpZiAoYWNjID49IDAuOSAmJiBzY29yZSA+PSAxNDAwKSByZXR1cm4gJ01hbmFnaW5nIEVkaXRvci1pbi1DaGllZic7XG4gICAgaWYgKGFjYyA+PSAwLjcyKSByZXR1cm4gJ1NlbmlvciBJbnZlc3RpZ2F0aXZlIEZlbGxvdyc7XG4gICAgcmV0dXJuICdTdGFmZiBQb2xpY3kgRWRpdG9yJztcbiAgfTtcblxuICBjb25zdCByZWNvbXB1dGVEZXJpdmVkU3RhdGUgPSAoKTogdm9pZCA9PiB7XG4gICAgY29uc3QgZXZDb3VudCA9IE9iamVjdC5rZXlzKHByb2dyZXNzLmV2aWRlbmNlU29sdmVkKS5sZW5ndGg7XG4gICAgY29uc3Qgc3RDb3VudCA9IE9iamVjdC5rZXlzKHByb2dyZXNzLnN0YXRzU29sdmVkKS5sZW5ndGg7XG4gICAgY29uc3Qgc3lDb3VudCA9IE9iamVjdC5rZXlzKHByb2dyZXNzLnN5bnRheFNvbHZlZCkubGVuZ3RoO1xuICAgIGNvbnN0IGZtQ291bnQgPSBPYmplY3Qua2V5cyhwcm9ncmVzcy5mb3J1bVNvbHZlZCkubGVuZ3RoO1xuXG4gICAgc3RhdGUuc3RhdGlvbnMuZXZpZGVuY2Uuc29sdmVkQ291bnQgPSBldkNvdW50O1xuICAgIHN0YXRlLnN0YXRpb25zLmV2aWRlbmNlLmNvbXBsZXRlZCA9IGV2Q291bnQgPj0gc3RhdGUuc3RhdGlvbnMuZXZpZGVuY2UudG90YWxDb3VudDtcblxuICAgIHN0YXRlLnN0YXRpb25zLnN0YXRzLnNvbHZlZENvdW50ID0gc3RDb3VudDtcbiAgICBzdGF0ZS5zdGF0aW9ucy5zdGF0cy5jb21wbGV0ZWQgPSBzdENvdW50ID49IHN0YXRlLnN0YXRpb25zLnN0YXRzLnRvdGFsQ291bnQ7XG5cbiAgICBzdGF0ZS5zdGF0aW9ucy5zeW50YXguc29sdmVkQ291bnQgPSBzeUNvdW50O1xuICAgIHN0YXRlLnN0YXRpb25zLnN5bnRheC5jb21wbGV0ZWQgPSBzeUNvdW50ID49IHN0YXRlLnN0YXRpb25zLnN5bnRheC50b3RhbENvdW50O1xuXG4gICAgc3RhdGUuc3RhdGlvbnMuZm9ydW0uc29sdmVkQ291bnQgPSBmbUNvdW50O1xuICAgIHN0YXRlLnN0YXRpb25zLmZvcnVtLmNvbXBsZXRlZCA9IGZtQ291bnQgPj0gc3RhdGUuc3RhdGlvbnMuZm9ydW0udG90YWxDb3VudDtcblxuICAgIGNvbnN0IHVubG9ja2VkOiBzdHJpbmdbXSA9IFtdO1xuICAgIChbJ2V2aWRlbmNlJywgJ3N0YXRzJywgJ3N5bnRheCcsICdmb3J1bSddIGFzIFN0YXRpb25JZFtdKS5mb3JFYWNoKChpZCkgPT4ge1xuICAgICAgaWYgKHN0YXRlLnN0YXRpb25zW2lkXS5jb21wbGV0ZWQpIHtcbiAgICAgICAgdW5sb2NrZWQucHVzaChTVEFUSU9OX01FVEFbaWRdLmZpbmRpbmdCYWRnZSk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgc3RhdGUudW5sb2NrZWRGaW5kaW5ncyA9IHVubG9ja2VkO1xuXG4gICAgc3RhdGUucGxheWVyLnJlYWR5VG9QdWJsaXNoID0gdW5sb2NrZWQubGVuZ3RoID09PSA0O1xuICAgIHN0YXRlLnBsYXllci5yYW5rID0gY29tcHV0ZVJhbmsoc3RhdGUuc2NvcmUsIHN0YXRlLmZpcnN0VHJ5Q29ycmVjdCk7XG4gIH07XG5cbiAgLy8gSHlkcmF0ZSBzYXZlZCBydW4gJiBoaWdoIHNjb3JlIGRlZmVuc2l2ZWx5XG4gIHRyeSB7XG4gICAgY29uc3Qgc2F2ZWRIaWdoID0gYXdhaXQgbG9hZFN0YXRlPG51bWJlcj4oJ2hpZ2hfc2NvcmUnLCAwKTtcbiAgICBpZiAoTnVtYmVyLmlzRmluaXRlKHNhdmVkSGlnaCkgJiYgc2F2ZWRIaWdoID4gMCkge1xuICAgICAgaGlnaFNjb3JlID0gc2F2ZWRIaWdoO1xuICAgIH1cbiAgICBjb25zdCBzYXZlZCA9IGF3YWl0IGxvYWRTdGF0ZTxTYXZlZFJ1biB8IG51bGw+KCdzYXZlX3Nsb3RfMScsIG51bGwpO1xuICAgIGlmIChzYXZlZCAmJiB0eXBlb2Ygc2F2ZWQgPT09ICdvYmplY3QnICYmIHNhdmVkLnByb2dyZXNzKSB7XG4gICAgICBzdGF0ZS5zY29yZSA9IE51bWJlci5pc0Zpbml0ZShzYXZlZC5zY29yZSkgPyBzYXZlZC5zY29yZSA6IDA7XG4gICAgICBzdGF0ZS5hdHRlbXB0cyA9IE51bWJlci5pc0Zpbml0ZShzYXZlZC5hdHRlbXB0cykgPyBzYXZlZC5hdHRlbXB0cyA6IDA7XG4gICAgICBzdGF0ZS5maXJzdFRyeUNvcnJlY3QgPSBOdW1iZXIuaXNGaW5pdGUoc2F2ZWQuZmlyc3RUcnlDb3JyZWN0KSA/IHNhdmVkLmZpcnN0VHJ5Q29ycmVjdCA6IDA7XG4gICAgICBzdGF0ZS5wdWJsaXNoZWQgPSBCb29sZWFuKHNhdmVkLnB1Ymxpc2hlZCk7XG4gICAgICBwcm9ncmVzcyA9IHtcbiAgICAgICAgLi4uY3JlYXRlRW1wdHlQcm9ncmVzcygpLFxuICAgICAgICAuLi5zYXZlZC5wcm9ncmVzcyxcbiAgICAgICAgZXZpZGVuY2VTb2x2ZWQ6IHNhdmVkLnByb2dyZXNzLmV2aWRlbmNlU29sdmVkIHx8IHt9LFxuICAgICAgICBzdGF0c1NvbHZlZDogc2F2ZWQucHJvZ3Jlc3Muc3RhdHNTb2x2ZWQgfHwge30sXG4gICAgICAgIHN5bnRheFNvbHZlZDogc2F2ZWQucHJvZ3Jlc3Muc3ludGF4U29sdmVkIHx8IHt9LFxuICAgICAgICBmb3J1bVNvbHZlZDogc2F2ZWQucHJvZ3Jlc3MuZm9ydW1Tb2x2ZWQgfHwge30sXG4gICAgICAgIHdyb25nQXR0ZW1wdHNCeUl0ZW06IHNhdmVkLnByb2dyZXNzLndyb25nQXR0ZW1wdHNCeUl0ZW0gfHwge30sXG4gICAgICB9O1xuICAgICAgcmVjb21wdXRlRGVyaXZlZFN0YXRlKCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBGYWxsYmFjayBjbGVhbmx5IHRvIGZyZXNoIHN0YXRlXG4gIH1cblxuICBjb25zdCBwZXJzaXN0Q2hlY2twb2ludCA9ICgpOiB2b2lkID0+IHtcbiAgICBoaWdoU2NvcmUgPSBNYXRoLm1heChoaWdoU2NvcmUsIHN0YXRlLnNjb3JlKTtcbiAgICB2b2lkIHNhdmVTdGF0ZSgnaGlnaF9zY29yZScsIGhpZ2hTY29yZSk7XG4gICAgdm9pZCBzYXZlU3RhdGU8U2F2ZWRSdW4+KCdzYXZlX3Nsb3RfMScsIHtcbiAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICBzY29yZTogc3RhdGUuc2NvcmUsXG4gICAgICBhdHRlbXB0czogc3RhdGUuYXR0ZW1wdHMsXG4gICAgICBmaXJzdFRyeUNvcnJlY3Q6IHN0YXRlLmZpcnN0VHJ5Q29ycmVjdCxcbiAgICAgIHB1Ymxpc2hlZDogc3RhdGUucHVibGlzaGVkLFxuICAgICAgcHJvZ3Jlc3MsXG4gICAgfSk7XG4gIH07XG5cbiAgY29uc3QgdWkgPSBuZXcgRWRpdG9yaWFsVUkoe1xuICAgIGJ1cyxcbiAgICBzb3VuZCxcbiAgICBnZXRTdGF0ZTogKCkgPT4gc3RhdGUsXG4gICAgZ2V0UHJvZ3Jlc3M6ICgpID0+IHByb2dyZXNzLFxuICAgIG9uU2NvcmVEZWx0YTogKHBvaW50cywgaXRlbUtleSwgY29ycmVjdCkgPT4ge1xuICAgICAgc3RhdGUuYXR0ZW1wdHMgKz0gMTtcbiAgICAgIGlmIChjb3JyZWN0KSB7XG4gICAgICAgIGNvbnN0IGhhZFdyb25nID0gKHByb2dyZXNzLndyb25nQXR0ZW1wdHNCeUl0ZW1baXRlbUtleV0gfHwgMCkgPiAwO1xuICAgICAgICBpZiAoIWhhZFdyb25nKSB7XG4gICAgICAgICAgc3RhdGUuZmlyc3RUcnlDb3JyZWN0ICs9IDE7XG4gICAgICAgICAgc3RhdGUuc2NvcmUgKz0gcG9pbnRzO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHN0YXRlLnNjb3JlICs9IE1hdGgucm91bmQocG9pbnRzICogMC42KTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcHJvZ3Jlc3Mud3JvbmdBdHRlbXB0c0J5SXRlbVtpdGVtS2V5XSA9IChwcm9ncmVzcy53cm9uZ0F0dGVtcHRzQnlJdGVtW2l0ZW1LZXldIHx8IDApICsgMTtcbiAgICAgIH1cbiAgICB9LFxuICAgIG9uUHJvZ3Jlc3NVcGRhdGVkOiAoKSA9PiB7XG4gICAgICByZWNvbXB1dGVEZXJpdmVkU3RhdGUoKTtcbiAgICAgIHBlcnNpc3RDaGVja3BvaW50KCk7XG4gICAgICB1aS5zeW5jSHVkKCk7XG4gICAgICBidXMuZW1pdCgnc3RhdGU6Y2hhbmdlZCcpO1xuICAgIH0sXG4gIH0pO1xuXG4gIC8vIEJvb3QgUGhhc2VyIDQgTmV3c3Jvb20gRGVzayBTY2VuZVxuICBjb25zdCBwaGFzZXJHYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzE0MTEwZScsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtdLFxuICB9KTtcblxuICBwaGFzZXJHYW1lLnNjZW5lLmFkZCgnTmV3c3Jvb21TY2VuZScsIE5ld3Nyb29tU2NlbmUsIHRydWUsIHtcbiAgICBidXMsXG4gICAgZ2V0U3RhdGU6ICgpID0+IHN0YXRlLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgcGhhc2VyR2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgLy8gV2lyZSBnYW1lcGxheSBldmVudHNcbiAgYnVzLm9uKCdnYW1lOnN0YXJ0JywgKCkgPT4ge1xuICAgIHN0YXRlLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICBzdGF0ZS5hY3RpdmVTdGF0aW9uID0gbnVsbDtcbiAgICB2b2lkIHNvdW5kLmluaXRBbmRTdGFydEJnbSgpLnRoZW4oKCkgPT4ge1xuICAgICAgc291bmQucGxheVBhcGVyUnVzdGxlKCk7XG4gICAgfSk7XG4gICAgdWkuc3luY0h1ZCgpO1xuICAgIGJ1cy5lbWl0KCdzdGF0ZTpjaGFuZ2VkJyk7XG4gIH0pO1xuXG4gIGJ1cy5vbignc3RhdGlvbjpvcGVuJywgKHRhcmdldDogU3RhdGlvbklkIHwgJ2JyaWVmJyB8ICdoZWxwJyB8IG51bGwpID0+IHtcbiAgICBpZiAoc3RhdGUuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICBzdGF0ZS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB2b2lkIHNvdW5kLmluaXRBbmRTdGFydEJnbSgpO1xuICAgIH1cbiAgICBzdGF0ZS5hY3RpdmVTdGF0aW9uID0gdGFyZ2V0O1xuICAgIGlmICh0YXJnZXQpIHtcbiAgICAgIHNvdW5kLnBsYXlQYXBlclJ1c3RsZSgpO1xuICAgIH1cbiAgICB1aS5vcGVuV29ya3NwYWNlKHRhcmdldCk7XG4gICAgYnVzLmVtaXQoJ3N0YXRlOmNoYW5nZWQnKTtcbiAgfSk7XG5cbiAgYnVzLm9uKCdicmllZjpwdWJsaXNoJywgKCkgPT4ge1xuICAgIGlmICghc3RhdGUucGxheWVyLnJlYWR5VG9QdWJsaXNoKSB7XG4gICAgICB1aS5zaG93RGVza051ZGdlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXRlLnB1Ymxpc2hlZCA9IHRydWU7XG4gICAgc3RhdGUuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICBzdGF0ZS5hY3RpdmVTdGF0aW9uID0gJ2JyaWVmJztcbiAgICBzb3VuZC5wbGF5UHVibGlzaEZhbmZhcmUoKTtcbiAgICBwZXJzaXN0Q2hlY2twb2ludCgpO1xuICAgIHVpLm9wZW5Xb3Jrc3BhY2UoJ2JyaWVmJyk7XG4gICAgYnVzLmVtaXQoJ3N0YXRlOmNoYW5nZWQnKTtcbiAgfSk7XG5cbiAgYnVzLm9uKCdkZXNrOm51ZGdlLXB1Ymxpc2gnLCAoKSA9PiB7XG4gICAgdWkuc2hvd0Rlc2tOdWRnZSgpO1xuICB9KTtcblxuICBidXMub24oJ2dhbWU6cmVzZXQnLCAoKSA9PiB7XG4gICAgcHJvZ3Jlc3MgPSBjcmVhdGVFbXB0eVByb2dyZXNzKCk7XG4gICAgc3RhdGUgPSBjcmVhdGVJbml0aWFsU3RhdGUoKTtcbiAgICBzdGF0ZS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgc3RhdGUuYWN0aXZlU3RhdGlvbiA9IG51bGw7XG4gICAgdm9pZCBkZWxldGVTdGF0ZSgnc2F2ZV9zbG90XzEnKTtcbiAgICB1aS5zeW5jSHVkKCk7XG4gICAgYnVzLmVtaXQoJ3N0YXRlOmNoYW5nZWQnKTtcbiAgfSk7XG5cbiAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGV2KSA9PiB7XG4gICAgaWYgKHN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgaWYgKGV2LmtleSA9PT0gJ0VudGVyJyB8fCBldi5rZXkgPT09ICcgJykge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBidXMuZW1pdCgnZ2FtZTpzdGFydCcpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoZXYua2V5ID09PSAnRXNjYXBlJyAmJiBzdGF0ZS5hY3RpdmVTdGF0aW9uICE9PSBudWxsKSB7XG4gICAgICBzb3VuZC5wbGF5UGFwZXJSdXN0bGUoKTtcbiAgICAgIGJ1cy5lbWl0KCdzdGF0aW9uOm9wZW4nLCBudWxsKTtcbiAgICB9IGVsc2UgaWYgKGV2LmtleSA9PT0gJzEnKSB7XG4gICAgICBidXMuZW1pdCgnc3RhdGlvbjpvcGVuJywgJ2V2aWRlbmNlJyk7XG4gICAgfSBlbHNlIGlmIChldi5rZXkgPT09ICcyJykge1xuICAgICAgYnVzLmVtaXQoJ3N0YXRpb246b3BlbicsICdzdGF0cycpO1xuICAgIH0gZWxzZSBpZiAoZXYua2V5ID09PSAnMycpIHtcbiAgICAgIGJ1cy5lbWl0KCdzdGF0aW9uOm9wZW4nLCAnc3ludGF4Jyk7XG4gICAgfSBlbHNlIGlmIChldi5rZXkgPT09ICc0Jykge1xuICAgICAgYnVzLmVtaXQoJ3N0YXRpb246b3BlbicsICdmb3J1bScpO1xuICAgIH0gZWxzZSBpZiAoZXYua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdoJykge1xuICAgICAgYnVzLmVtaXQoJ3N0YXRpb246b3BlbicsIHN0YXRlLmFjdGl2ZVN0YXRpb24gPT09ICdoZWxwJyA/IG51bGwgOiAnaGVscCcpO1xuICAgIH0gZWxzZSBpZiAoZXYua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdtJykge1xuICAgICAgc291bmQudG9nZ2xlTXV0ZSgpO1xuICAgICAgdWkuc3luY0h1ZCgpO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gUmVnaXN0ZXIgcGxhdGZvcm0gYXV0by1zYXZlXG4gIHJlZ2lzdGVyQXV0b1NhdmUoXG4gICAgKCkgPT4gKHtcbiAgICAgIGhpZ2hfc2NvcmU6IE1hdGgubWF4KGhpZ2hTY29yZSwgc3RhdGUuc2NvcmUpLFxuICAgICAgc2F2ZV9zbG90XzE6IHtcbiAgICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgICAgc2NvcmU6IHN0YXRlLnNjb3JlLFxuICAgICAgICBhdHRlbXB0czogc3RhdGUuYXR0ZW1wdHMsXG4gICAgICAgIGZpcnN0VHJ5Q29ycmVjdDogc3RhdGUuZmlyc3RUcnlDb3JyZWN0LFxuICAgICAgICBwdWJsaXNoZWQ6IHN0YXRlLnB1Ymxpc2hlZCxcbiAgICAgICAgcHJvZ3Jlc3MsXG4gICAgICB9LFxuICAgIH0pLFxuICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfSxcbiAgKTtcblxuICAvLyBTeW5jIGluaXRpYWwgSFVEICh0aXRsZSBvdmVybGF5KVxuICB1aS5zeW5jSHVkKCk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBzdGF0ZTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHNjZW5lID0gcGhhc2VyR2FtZS5zY2VuZS5nZXRTY2VuZSgnTmV3c3Jvb21TY2VuZScpIGFzIE5ld3Nyb29tU2NlbmUgfCB1bmRlZmluZWQ7XG4gICAgICBpZiAoIXNjZW5lKSByZXR1cm47XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBzY2VuZS5zdGVwU2ltKGR0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgcGhhc2VyR2FtZS5zY2VuZS5wYXVzZSgnTmV3c3Jvb21TY2VuZScpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgcGhhc2VyR2FtZS5zY2VuZS5yZXN1bWUoJ05ld3Nyb29tU2NlbmUnKTtcbiAgICB9LFxuICAgIG9wZW5TdGF0aW9uKHRhcmdldCkge1xuICAgICAgYnVzLmVtaXQoJ3N0YXRpb246b3BlbicsIHRhcmdldCk7XG4gICAgfSxcbiAgICByZXNldFJ1bigpIHtcbiAgICAgIGJ1cy5lbWl0KCdnYW1lOnJlc2V0Jyk7XG4gICAgfSxcbiAgfTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICJleHBvcnQgaW50ZXJmYWNlIEV2aWRlbmNlU3BpblNsb3Qge1xuICBpZDogc3RyaW5nO1xuICBmbGF3ZWRRdW90ZTogc3RyaW5nO1xuICBmYWxsYWN5TGFiZWw6IHN0cmluZztcbiAgY29ycmVjdEV4Y2VycHRJZDogc3RyaW5nO1xuICB2ZXJpZmllZFJlcGxhY2VtZW50OiBzdHJpbmc7XG4gIGV4cGxhbmF0aW9uOiBzdHJpbmc7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgUmVzZWFyY2hFeGNlcnB0IHtcbiAgaWQ6IHN0cmluZztcbiAgc291cmNlOiBzdHJpbmc7XG4gIHF1b3RlOiBzdHJpbmc7XG4gIGlzRGlzdHJhY3Rvcj86IGJvb2xlYW47XG4gIGRpc3RyYWN0b3JSZWFzb24/OiBzdHJpbmc7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgU3RhdENoYXJ0Q2FyZCB7XG4gIGlkOiBzdHJpbmc7XG4gIHRpdGxlOiBzdHJpbmc7XG4gIGNoYXJ0VHlwZTogJ3RydW5jYXRlZC1iYXInIHwgJ2xvbmdpdHVkaW5hbC1kdWFsJyB8ICdiaWFzZWQtcG9sbCcgfCAnc3B1cmlvdXMtY29ycmVsYXRpb24nO1xuICBtZXRob2RvbG9neTogc3RyaW5nO1xuICBpc1ZhbGlkOiBib29sZWFuO1xuICBmbGF3TmFtZTogc3RyaW5nO1xuICBleHBsYW5hdGlvbjogc3RyaW5nO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFN5bnRheFNsb3Qge1xuICBpZDogc3RyaW5nO1xuICBjb3JyZWN0TWFyazogJywnIHwgJzsnIHwgJzonIHwgJ1x1MjAxNCc7XG4gIHJ1bGVUaXRsZTogc3RyaW5nO1xuICBleHBsYW5hdGlvbjogc3RyaW5nO1xuICB3cm9uZ0hpbnRzOiBQYXJ0aWFsPFJlY29yZDwnLCcgfCAnOycgfCAnOicgfCAnXHUyMDE0Jywgc3RyaW5nPj47XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgU3ludGF4U2VnbWVudCB7XG4gIHRleHQ/OiBzdHJpbmc7XG4gIHNsb3RJZD86IHN0cmluZztcbn1cblxuZXhwb3J0IGludGVyZmFjZSBGb3J1bU9wdGlvbiB7XG4gIGlkOiBzdHJpbmc7XG4gIHRleHQ6IHN0cmluZztcbiAgaXNDb3JyZWN0OiBib29sZWFuO1xuICBmZWVkYmFjazogc3RyaW5nO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEZvcnVtQ29tbWVudCB7XG4gIGlkOiBzdHJpbmc7XG4gIGF1dGhvcjogc3RyaW5nO1xuICByb2xlOiBzdHJpbmc7XG4gIGNvbW1lbnQ6IHN0cmluZztcbiAgcmVxdWlyZWRGaW5kaW5nTGFiZWw6IHN0cmluZztcbiAgb3B0aW9uczogRm9ydW1PcHRpb25bXTtcbn1cblxuZXhwb3J0IGNvbnN0IFNUQVRJT05fTUVUQSA9IHtcbiAgZXZpZGVuY2U6IHtcbiAgICBpZDogJ2V2aWRlbmNlJyBhcyBjb25zdCxcbiAgICByb21hbjogJ0knLFxuICAgIHRpdGxlOiAnRXZpZGVuY2UgU3dhcCcsXG4gICAgc3VidGl0bGU6ICdSaGV0b3JpY2FsIFNwaW4gJiBTdHVkeSBBdWRpdCcsXG4gICAgZmluZGluZ0JhZGdlOiAnU3R1ZHkgQXVkaXQ6IFBlYWsgZGVsYXkgLTIyJSwgYnVzIHJpZGVyc2hpcCArMTglJyxcbiAgfSxcbiAgc3RhdHM6IHtcbiAgICBpZDogJ3N0YXRzJyBhcyBjb25zdCxcbiAgICByb21hbjogJ0lJJyxcbiAgICB0aXRsZTogJ01pc2xlYWRpbmcgU3RhdGlzdGljcycsXG4gICAgc3VidGl0bGU6ICdEYXRhICYgUG9sbGluZyBBdWRpdCcsXG4gICAgZmluZGluZ0JhZGdlOiAnVmVyaWZpZWQgRGF0YTogLTE5JSBOT1x1MjA4MiBlbWlzc2lvbnMsIGZsYXQgcmV0YWlsIHNhbGVzJyxcbiAgfSxcbiAgc3ludGF4OiB7XG4gICAgaWQ6ICdzeW50YXgnIGFzIGNvbnN0LFxuICAgIHJvbWFuOiAnSUlJJyxcbiAgICB0aXRsZTogJ1B1bmN0dWF0aW9uIFB1enpsZScsXG4gICAgc3VidGl0bGU6ICdTQVQvQUNULUdyYWRlIFN5bnRheCcsXG4gICAgZmluZGluZ0JhZGdlOiAnQ29weSBWZXJpZmllZDogRmxhZ3NoaXAgbGVhZCBzeW50YXggY2xlYXJlZCcsXG4gIH0sXG4gIGZvcnVtOiB7XG4gICAgaWQ6ICdmb3J1bScgYXMgY29uc3QsXG4gICAgcm9tYW46ICdJVicsXG4gICAgdGl0bGU6ICdQdWJsaWMgRm9ydW0nLFxuICAgIHN1YnRpdGxlOiAnVGhlc2lzIERlZmVuc2UgJiBTeW50aGVzaXMnLFxuICAgIGZpbmRpbmdCYWRnZTogJ1N5bnRoZXNpcyBEZWZlbmRlZDogTnVhbmNlZCBlcXVpdHkgJiB0cmFuc2l0IHRoZXNpcycsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgRVZJREVOQ0VfU1BFRUNIX0lOVFJPID1cbiAgJ0luIFR1ZXNkYXlcdTIwMTlzIGNpdmljIGhlYXJpbmcsIENvdW5jaWxtZW1iZXIgRWxlbmEgVmFuY2UgdXJnZWQgcmVzaWRlbnRzIHRvIHJlamVjdCB0aGUgTWV0cm8gQ29uZ2VzdGlvbiBDaGFyZ2UgUGlsb3QuIEF1ZGl0IGhlciB0aHJlZSBoaWdobGlnaHRlZCBjbGFpbXMgYmVsb3cgYnkgcmVwbGFjaW5nIGVhY2ggZmxhd2VkIHF1b3RlIHdpdGggYSB2ZXJpZmllZCBkYXRhc2V0IGV4Y2VycHQgZnJvbSB0aGUgcGFpcmVkIHJlc2VhcmNoIHN0dWRpZXMuJztcblxuZXhwb3J0IGNvbnN0IEVWSURFTkNFX1NMT1RTOiBFdmlkZW5jZVNwaW5TbG90W10gPSBbXG4gIHtcbiAgICBpZDogJ3Nsb3RfMScsXG4gICAgZmxhd2VkUXVvdGU6XG4gICAgICAnXCJFdmVyeSBzaW5nbGUgY29tbXV0ZXIgSSBzcG9rZSB3aXRoIGF0IE9ha3JpZGdlIENvZmZlZSBzYWlkIGRvd250b3duIHN0cmVldHMgYXJlIGNvbXBsZXRlbHkgZ3JpZGxvY2tlZCB3b3JzZSB0aGFuIGV2ZXIgYmVmb3JlLlwiJyxcbiAgICBmYWxsYWN5TGFiZWw6ICdBbmVjZG90YWwgQ2hlcnJ5LVBpY2tpbmcnLFxuICAgIGNvcnJlY3RFeGNlcnB0SWQ6ICdleF90ZWxlbWV0cnknLFxuICAgIHZlcmlmaWVkUmVwbGFjZW1lbnQ6XG4gICAgICAnXCJSZWdpb25hbCBUZWxlbWV0cnkgU3R1ZHkgKG49MS40TSB0cmlwcykgcmVjb3JkZWQgYSAyMiUgZHJvcCBpbiBwZWFrLWhvdXIgY29ycmlkb3IgdHJhdmVsIHRpbWVzIGFuZCBhbiAxOCUgcmlzZSBpbiBleHByZXNzIGJ1cyByaWRlcnNoaXAuXCInLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ1ZhbmNlIHJlbGllcyBvbiBhIHRpbnksIHVucmVwcmVzZW50YXRpdmUgY29mZmVlLXNob3AgYW5lY2RvdGUgKGhhc3R5IGdlbmVyYWxpemF0aW9uKS4gVGhlIHBhaXJlZCB0ZWxlbWV0cnkgZGF0YXNldCBtZWFzdXJlcyAxLjQgbWlsbGlvbiBhY3R1YWwgdHJpcHMgYWNyb3NzIHRoZSBjb3JyaWRvci4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzbG90XzInLFxuICAgIGZsYXdlZFF1b3RlOlxuICAgICAgJ1wiRWl0aGVyIHdlIHNjcmFwIGNvbmdlc3Rpb24gcHJpY2luZyBpbW1lZGlhdGVseSwgb3IgZXZlcnkgaW5kZXBlbmRlbnQgbmVpZ2hib3Job29kIHNob3Agd2lsbCBiZSBmb3JjZWQgdG8gYm9hcmQgdXAgaXRzIHdpbmRvd3MgYnkgd2ludGVyLlwiJyxcbiAgICBmYWxsYWN5TGFiZWw6ICdGYWxzZSBEaWxlbW1hICYgQXBwZWFsIHRvIEZlYXInLFxuICAgIGNvcnJlY3RFeGNlcnB0SWQ6ICdleF9yZXRhaWwnLFxuICAgIHZlcmlmaWVkUmVwbGFjZW1lbnQ6XG4gICAgICAnXCJBbGRlcmJyb29rIEVjb25vbWljIEF1ZGl0ICg0MTAgc3RvcmVmcm9udCBsZWRnZXJzKSBmb3VuZCBkb3dudG93biByZXRhaWwgcmV2ZW51ZSByZW1haW5lZCB3aXRoaW4gKzAuOCUgb2YgdGhlIHJlZ2lvbmFsIGJhc2VsaW5lIGFmdGVyIHRvbGxpbmcgYmVnYW4uXCInLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ1ByZXNlbnRpbmcgdG90YWwgY29sbGFwc2UgYXMgdGhlIG9ubHkgYWx0ZXJuYXRpdmUgdG8gc2NyYXBwaW5nIHRoZSBwb2xpY3kgaXMgYSBmYWxzZSBkaWxlbW1hLiBBdWRpdGVkIHN0b3JlZnJvbnQgbGVkZ2VycyBzaG93IHN0YWJsZSByZXRhaWwgcmV2ZW51ZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzbG90XzMnLFxuICAgIGZsYXdlZFF1b3RlOlxuICAgICAgJ1wiQWlyLXF1YWxpdHkgYWR2b2NhdGVzIGFkbWl0IHRoZSB0b2xscyBkbyBub3RoaW5nIGZvciBwb2xsdXRpb25cdTIwMTRvdGhlcndpc2Ugb3VyIHNraWVzIHdvdWxkIGhhdmUgY2xlYXJlZCB1cCBvbiBkYXkgb25lLlwiJyxcbiAgICBmYWxsYWN5TGFiZWw6ICdTdHJhd21hbiBEaXN0b3J0aW9uJyxcbiAgICBjb3JyZWN0RXhjZXJwdElkOiAnZXhfYWlyJyxcbiAgICB2ZXJpZmllZFJlcGxhY2VtZW50OlxuICAgICAgJ1wiQ2xlYW4tQWlyIFNlbnNvciBOZXR3b3JrIGxvZ2dlZCBhIDE5JSByZWR1Y3Rpb24gaW4gcm9hZHNpZGUgbml0cm9nZW4gZGlveGlkZSAoTk9cdTIwODIpIG92ZXIgdGhlIDE4LW1vbnRoIHBpbG90LCB3aXRoIGdhaW5zIGFjY3J1aW5nIGdyYWR1YWxseSBhcyBmbGVldHMgc2hpZnRlZC5cIicsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnVmFuY2UgYXR0YWNrcyBhbiBleGFnZ2VyYXRlZCBcImRheS1vbmUgbWlyYWNsZVwiIGNsYWltIG5vIHJlc2VhcmNoZXIgbWFkZSAoc3RyYXdtYW4pLiBNdWx0aS1tb250aCBzZW5zb3IgcmVhZGluZ3MgZG9jdW1lbnQgYSBzdXN0YWluZWQgMTklIE5PXHUyMDgyIGRyb3AuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBSRVNFQVJDSF9FWENFUlBUUzogUmVzZWFyY2hFeGNlcnB0W10gPSBbXG4gIHtcbiAgICBpZDogJ2V4X3RlbGVtZXRyeScsXG4gICAgc291cmNlOiAnU3R1ZHkgQSBcdTIwMTQgUmVnaW9uYWwgVHJhbnNpdCBUZWxlbWV0cnkgKG4gPSAxLjRNIHRyaXBzKScsXG4gICAgcXVvdGU6XG4gICAgICAnUGVhay1ob3VyIGNvcnJpZG9yIHRyYXZlbCBkZWxheXMgZmVsbCAyMiUgZHVyaW5nIHRoZSAxOC1tb250aCBwaWxvdCB3aGlsZSBleHByZXNzIGJ1cyByaWRlcnNoaXAgY2xpbWJlZCAxOCUuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZXhfcmV0YWlsJyxcbiAgICBzb3VyY2U6ICdTdHVkeSBCIFx1MjAxNCBBbGRlcmJyb29rIEVjb25vbWljIEF1ZGl0ICg0MTAgc3RvcmVmcm9udHMpJyxcbiAgICBxdW90ZTpcbiAgICAgICdBdWRpdGVkIGRvd250b3duIHJldGFpbCBzYWxlcyB0cmFja2VkICswLjglIHJlbGF0aXZlIHRvIHVudG9sbGVkIHBlZXIgZGlzdHJpY3RzLCBjb250cmFkaWN0aW5nIGNsYWltcyBvZiBtYXNzIGNsb3N1cmVzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2V4X2FpcicsXG4gICAgc291cmNlOiAnU3R1ZHkgQSBcdTIwMTQgQ2xlYW4tQWlyIFJvYWRzaWRlIFNlbnNvciBOZXR3b3JrJyxcbiAgICBxdW90ZTpcbiAgICAgICdSb2Fkc2lkZSBuaXRyb2dlbiBkaW94aWRlIChOT1x1MjA4MikgZmVsbCAxOSUgb3ZlciAxOCBtb250aHMgYXMgY29tbWVyY2lhbCBkZWxpdmVyeSB2YW5zIHNoaWZ0ZWQgdG8gb2ZmLXBlYWsgaG91cnMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZXhfZGlzdHJhY3Rvcl9ibG9nJyxcbiAgICBzb3VyY2U6ICdVbnZlcmlmaWVkIE9wLUVkIEJsb2cgKE5vIERhdGFzZXQgQ2l0ZWQpJyxcbiAgICBxdW90ZTpcbiAgICAgICdTZXZlcmFsIGFub255bW91cyBjb21tZW50ZXJzIGluc2lzdCB0aGF0IGNvbmdlc3Rpb24gZmVlcyBmZWVsIHVuZmFpciBhbmQgcmFyZWx5IHdvcmsgaW4gbmVpZ2hib3Jpbmcgc3RhdGVzLicsXG4gICAgaXNEaXN0cmFjdG9yOiB0cnVlLFxuICAgIGRpc3RyYWN0b3JSZWFzb246XG4gICAgICAnVGhpcyBhbm9ueW1vdXMgYmxvZyBwb3N0IGNpdGVzIG5vIGVtcGlyaWNhbCBkYXRhc2V0IG9yIHZlcmlmaWFibGUgbWV0aG9kb2xvZ3lcdTIwMTRpdCBpcyBvcGluaW9uLCBub3QgdmVyaWZpZWQgZXZpZGVuY2UuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBTVEFUX0NIQVJUUzogU3RhdENoYXJ0Q2FyZFtdID0gW1xuICB7XG4gICAgaWQ6ICdjaGFydF90cnVuY2F0ZWQnLFxuICAgIHRpdGxlOiAnRG93bnRvd24gUmV0YWlsIEZvb3QgVHJhZmZpYycsXG4gICAgY2hhcnRUeXBlOiAndHJ1bmNhdGVkLWJhcicsXG4gICAgbWV0aG9kb2xvZ3k6ICdTb3VyY2U6IENpdmljIE1lcmNoYW50cyBGbHllciBcdTIwMjIgWS1heGlzIHNjYWxlZCA5NiUgdG8gMTAwJSAoMS1tb250aCBzbmFwc2hvdCkuJyxcbiAgICBpc1ZhbGlkOiBmYWxzZSxcbiAgICBmbGF3TmFtZTogJ1RydW5jYXRlZCBZLUF4aXMnLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ0NvcnJlY3RseSBmaWx0ZXJlZCEgU3RhcnRpbmcgdGhlIFktYXhpcyBhdCA5NiUgdmlzdWFsbHkgZXhhZ2dlcmF0ZXMgYSB0aW55IDEuMiUgc2Vhc29uYWwgZmx1Y3R1YXRpb24gaW50byBhbiBhbGFybWluZyBjbGlmZi4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjaGFydF9sb25naXR1ZGluYWwnLFxuICAgIHRpdGxlOiAnNS1ZZWFyIENvcnJpZG9yIE5PXHUyMDgyICYgUGVhayBEZWxheScsXG4gICAgY2hhcnRUeXBlOiAnbG9uZ2l0dWRpbmFsLWR1YWwnLFxuICAgIG1ldGhvZG9sb2d5OiAnU291cmNlOiBBbGRlcmJyb29rIFBvbGljeSBJbnN0aXR1dGUgXHUyMDIyIFplcm8tYmFzZWQgYXhpcywgNS15ZWFyIGNvbnRyb2wgY29ycmlkb3IsIG49NDIsMDAwLicsXG4gICAgaXNWYWxpZDogdHJ1ZSxcbiAgICBmbGF3TmFtZTogJ1JlcHJlc2VudGF0aXZlIExvbmdpdHVkaW5hbCBEYXRhJyxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdWZXJpZmllZCAmIGtlcHQhIEEgemVyby1iYXNlZCBZLWF4aXMsIG11bHRpLXllYXIgYmFzZWxpbmUsIGFuZCBsYXJnZSBjb250cm9sLWdyb3VwIHNhbXBsZSBwcm92aWRlIHRydXN0d29ydGh5IHBvbGljeSBldmlkZW5jZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjaGFydF9iaWFzZWRfcG9sbCcsXG4gICAgdGl0bGU6ICc5MiUgb2YgUmVzaWRlbnRzIE9wcG9zZSBUb2xscyEnLFxuICAgIGNoYXJ0VHlwZTogJ2JpYXNlZC1wb2xsJyxcbiAgICBtZXRob2RvbG9neTogJ1NvdXJjZTogT25saW5lIENsaWNrLVBvbGwgXHUyMDIyIDExNCByZXNwb25kZW50cyByZWNydWl0ZWQgZXhjbHVzaXZlbHkgZnJvbSBzdWJ1cmJhbiBnYXJhZ2UgcGFzc2hvbGRlcnMuJyxcbiAgICBpc1ZhbGlkOiBmYWxzZSxcbiAgICBmbGF3TmFtZTogJ0JpYXNlZCBDb252ZW5pZW5jZSBTYW1wbGUnLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ0NvcnJlY3RseSBmaWx0ZXJlZCEgUG9sbGluZyBvbmx5IDExNCBzZWxmLXNlbGVjdGVkIHN1YnVyYmFuIGdhcmFnZSBzdWJzY3JpYmVycyBleGNsdWRlcyB0cmFuc2l0IHJpZGVycyBhbmQgZG93bnRvd24gcmVzaWRlbnRzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NoYXJ0X3NwdXJpb3VzJyxcbiAgICB0aXRsZTogJ0ljZSBDcmVhbSBTYWxlcyBEcml2ZSBCaWtlIENvbGxpc2lvbnMnLFxuICAgIGNoYXJ0VHlwZTogJ3NwdXJpb3VzLWNvcnJlbGF0aW9uJyxcbiAgICBtZXRob2RvbG9neTogJ1NvdXJjZTogU3VtbWVyIEJsb2cgR3JhcGhpYyBcdTIwMjIgUGxvdHMgSnVuZVx1MjAxM0F1Z3VzdCBpY2UgY3JlYW0gcmV2ZW51ZSBhbG9uZ3NpZGUgYmlrZS1sYW5lIGluY2lkZW50cy4nLFxuICAgIGlzVmFsaWQ6IGZhbHNlLFxuICAgIGZsYXdOYW1lOiAnQ29ycmVsYXRpb24tYXMtQ2F1c2F0aW9uJyxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdDb3JyZWN0bHkgZmlsdGVyZWQhIEJvdGggcmlzZSBpbiB3YXJtIHdlYXRoZXJcdTIwMTRhIGNsYXNzaWMgY29uZm91bmRpbmcgdmFyaWFibGUsIG5vdCBwcm9vZiB0aGF0IG9uZSBjYXVzZXMgdGhlIG90aGVyLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgU1lOVEFYX1NMT1RTOiBSZWNvcmQ8c3RyaW5nLCBTeW50YXhTbG90PiA9IHtcbiAgczE6IHtcbiAgICBpZDogJ3MxJyxcbiAgICBjb3JyZWN0TWFyazogJzsnLFxuICAgIHJ1bGVUaXRsZTogJ1NlbWljb2xvbiBKb2luaW5nIEluZGVwZW5kZW50IENsYXVzZXMnLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ0Egc2VtaWNvbG9uIGNsZWFubHkgam9pbnMgdHdvIGNsb3NlbHkgcmVsYXRlZCBpbmRlcGVuZGVudCBjbGF1c2VzIChcIi4uLmRyb3BwZWQgc2hhcnBseVwiIGFuZCBcImhvd2V2ZXIsIGxvdy1pbmNvbWUgc2hpZnQgd29ya2Vycy4uLlwiKSwgcHJldmVudGluZyBhIGNvbW1hIHNwbGljZS4nLFxuICAgIHdyb25nSGludHM6IHtcbiAgICAgICcsJzogJ0EgY29tbWEgYmVmb3JlIFwiaG93ZXZlclwiIGJldHdlZW4gdHdvIGNvbXBsZXRlIHNlbnRlbmNlcyBjcmVhdGVzIGEgY2xhc3NpYyBTQVQgY29tbWEgc3BsaWNlIScsXG4gICAgICAnOic6ICdBIGNvbG9uIGludHJvZHVjZXMgYW4gZXhwbGFuYXRpb24gb3IgbGlzdCByYXRoZXIgdGhhbiBsaW5raW5nIGEgY29udHJhc3RpbmcgXCJob3dldmVyXCIgY2xhdXNlLicsXG4gICAgICAnXHUyMDE0JzogJ0FuIGVtLWRhc2ggd29ya3MgZm9yIGRyYW1hdGljIGludGVycnVwdGlvbiwgYnV0IGEgc2VtaWNvbG9uIGlzIHN0YW5kYXJkIGJlZm9yZSBhIGNvbmp1bmN0aXZlIGFkdmVyYiBsaWtlIFwiaG93ZXZlci5cIicsXG4gICAgfSxcbiAgfSxcbiAgczI6IHtcbiAgICBpZDogJ3MyJyxcbiAgICBjb3JyZWN0TWFyazogJywnLFxuICAgIHJ1bGVUaXRsZTogJ09wZW5pbmcgQ29tbWEgZm9yIE5vbi1SZXN0cmljdGl2ZSBBcHBvc2l0aXZlJyxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdVc2UgYSBwYWlyIG9mIGNvbW1hcyB0byBzZXQgb2ZmIHRoZSBub24tcmVzdHJpY3RpdmUgYXBwb3NpdGl2ZSBcImEgbm9ucGFydGlzYW4gdXJiYW4tbW9iaWxpdHkgY29hbGl0aW9uXCIgd2l0aG91dCBicmVha2luZyB0aGUgY29yZSBzdWJqZWN0LXZlcmIgc3RydWN0dXJlLicsXG4gICAgd3JvbmdIaW50czoge1xuICAgICAgJzsnOiAnQSBzZW1pY29sb24gY2Fubm90IHNlcGFyYXRlIGEgc3ViamVjdCAoXCJUaGUgQWxkZXJicm9vayBJbnN0aXR1dGVcIikgZnJvbSBpdHMgYXBwb3NpdGl2ZSBkZXNjcmlwdGlvbi4nLFxuICAgICAgJzonOiAnQSBjb2xvbiByZXF1aXJlcyBhIGNvbXBsZXRlIGluZGVwZW5kZW50IGNsYXVzZSBiZWZvcmUgaXQuJyxcbiAgICAgICdcdTIwMTQnOiAnTm90aWNlIHRoZSBjbG9zaW5nIGNvbW1hIGFmdGVyIFwiY29hbGl0aW9uXCJcdTIwMTRwYWlyZWQgcHVuY3R1YXRpb24gbXVzdCBtYXRjaCwgc28gYSBjb21tYSBpcyByZXF1aXJlZCBoZXJlLicsXG4gICAgfSxcbiAgfSxcbiAgczM6IHtcbiAgICBpZDogJ3MzJyxcbiAgICBjb3JyZWN0TWFyazogJywnLFxuICAgIHJ1bGVUaXRsZTogJ0Nsb3NpbmcgQ29tbWEgZm9yIE5vbi1SZXN0cmljdGl2ZSBBcHBvc2l0aXZlJyxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdUaGlzIGNsb3NpbmcgY29tbWEgY29tcGxldGVzIHRoZSBwYWlyIGFyb3VuZCB0aGUgbm9uLXJlc3RyaWN0aXZlIGFwcG9zaXRpdmUgc28gdGhlIHN1YmplY3QgY29ubmVjdHMgY2xlYW5seSB0byB0aGUgdmVyYiBcInJlY29tbWVuZHMuXCInLFxuICAgIHdyb25nSGludHM6IHtcbiAgICAgICc7JzogJ0Egc2VtaWNvbG9uIGhlcmUgc3BsaXRzIHRoZSBzdWJqZWN0IGZyb20gaXRzIHZlcmIgKFwicmVjb21tZW5kc1wiKSwgY3JlYXRpbmcgYSBzZW50ZW5jZSBmcmFnbWVudC4nLFxuICAgICAgJzonOiAnQSBjb2xvbiBjYW5ub3Qgc2l0IGRpcmVjdGx5IGJldHdlZW4gYSBzdWJqZWN0IGFuZCBpdHMgdmVyYi4nLFxuICAgICAgJ1x1MjAxNCc6ICdLZWVwIHB1bmN0dWF0aW9uIHBhaXJzIGNvbnNpc3RlbnRcdTIwMTRtYXRjaCB0aGUgb3BlbmluZyBjb21tYSB3aXRoIGEgY2xvc2luZyBjb21tYS4nLFxuICAgIH0sXG4gIH0sXG4gIHM0OiB7XG4gICAgaWQ6ICdzNCcsXG4gICAgY29ycmVjdE1hcms6ICc6JyxcbiAgICBydWxlVGl0bGU6ICdDb2xvbiBJbnRyb2R1Y2luZyBhbiBBdXRob3JpdGF0aXZlIExpc3QnLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ0JlY2F1c2UgdGhlIGNsYXVzZSBiZWZvcmUgdGhlIG1hcmsgaXMgYSBjb21wbGV0ZSBpbmRlcGVuZGVudCBzZW50ZW5jZSAoXCIuLi50d28gdGFyZ2V0ZWQgc2FmZWd1YXJkc1wiKSwgYSBjb2xvbiBwcm9wZXJseSBpbnRyb2R1Y2VzIHRoZSBzcGVjaWZpYyBsaXN0LicsXG4gICAgd3JvbmdIaW50czoge1xuICAgICAgJywnOiAnQSBjb21tYSBpcyB0b28gd2VhayB0byBpbnRyb2R1Y2UgYSBmb3JtYWwgZXhwbGFuYXRvcnkgbGlzdCBhZnRlciBhIGNvbXBsZXRlIGluZGVwZW5kZW50IGNsYXVzZS4nLFxuICAgICAgJzsnOiAnQSBzZW1pY29sb24gam9pbnMgdHdvIGluZGVwZW5kZW50IGNsYXVzZXMsIHdoZXJlYXMgdGhlIGl0ZW1zIGZvbGxvd2luZyBhcmUgbm91biBwaHJhc2VzLCBub3QgYSBmdWxsIHNlbnRlbmNlLicsXG4gICAgICAnXHUyMDE0JzogJ1doaWxlIGRhc2hlcyBjYW4gc2V0IG9mZiBhc2lkZXMsIGEgY29sb24gaXMgdGhlIGNsZWFuZXN0IGZvcm1hbCBlZGl0b3JpYWwgbWFyayB0byBpbnRyb2R1Y2UgYW4gZXhwbGljaXQgdHdvLXBhcnQgbGlzdC4nLFxuICAgIH0sXG4gIH0sXG4gIHM1OiB7XG4gICAgaWQ6ICdzNScsXG4gICAgY29ycmVjdE1hcms6ICdcdTIwMTQnLFxuICAgIHJ1bGVUaXRsZTogJ0VtLURhc2ggZm9yIEVtcGhhdGljIENvbnRyYXN0aW5nIEFzaWRlJyxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdBbiBlbS1kYXNoIGRlbGl2ZXJzIGNyaXNwIGVkaXRvcmlhbCBlbXBoYXNpcyBmb3IgdGhlIGZpbmFsIGNsYXJpZnlpbmcgY29udHJhc3QgKFwiXHUyMDE0bm90IGFzIGEgcHVuaXRpdmUgdGF4LCBidXQgYXMgYSBkZWRpY2F0ZWQgdHJhbnNpdCBmdW5kXCIpLicsXG4gICAgd3JvbmdIaW50czoge1xuICAgICAgJzsnOiAnV2hhdCBmb2xsb3dzIChcIm5vdCBhcyBhIHB1bml0aXZlIHRheC4uLlwiKSBpcyBub3QgYW4gaW5kZXBlbmRlbnQgY2xhdXNlLCBzbyBhIHNlbWljb2xvbiBpcyB1bmdyYW1tYXRpY2FsLicsXG4gICAgICAnOic6ICdBIGNvbG9uIHdhcyBhbHJlYWR5IHVzZWQgZWFybGllciBpbiB0aGUgc2VudGVuY2U7IGF2b2lkIGRvdWJsZSBjb2xvbnMgaW4gb25lIHNlbnRlbmNlLicsXG4gICAgICAnLCc6ICdBIGNvbW1hIHdvcmtzIHdlYWtseSBoZXJlLCBidXQgYW4gZW0tZGFzaCBiZXN0IGRlbGl2ZXJzIHRoZSBzaGFycCBwYXJlbnRoZXRpY2FsIGNvbnRyYXN0IGV4cGVjdGVkIGluIGZsYWdzaGlwIHByb3NlLicsXG4gICAgfSxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBTWU5UQVhfUEFSQUdSQVBIOiBTeW50YXhTZWdtZW50W10gPSBbXG4gIHsgdGV4dDogJ0R1cmluZyB0aGUgMTgtbW9udGggcGlsb3QsIGNvcnJpZG9yIGdyaWRsb2NrIGFuZCByb2Fkc2lkZSBlbWlzc2lvbnMgZHJvcHBlZCBzaGFycGx5JyB9LFxuICB7IHNsb3RJZDogJ3MxJyB9LFxuICB7IHRleHQ6ICcgaG93ZXZlciwgbG93LWluY29tZSBzaGlmdCB3b3JrZXJzIHdpdGhvdXQgcmFpbCBhY2Nlc3Mgc3RpbGwgZmFjZWQgaGlnaGVyIGNvbW11dGluZyBjb3N0cy4gVGhlIEFsZGVyYnJvb2sgSW5zdGl0dXRlJyB9LFxuICB7IHNsb3RJZDogJ3MyJyB9LFxuICB7IHRleHQ6ICcgYSBub25wYXJ0aXNhbiB1cmJhbi1tb2JpbGl0eSBjb2FsaXRpb24nIH0sXG4gIHsgc2xvdElkOiAnczMnIH0sXG4gIHsgdGV4dDogJyByZWNvbW1lbmRzIHBhaXJpbmcgY29uZ2VzdGlvbiBwcmljaW5nIHdpdGggdHdvIHRhcmdldGVkIHNhZmVndWFyZHMnIH0sXG4gIHsgc2xvdElkOiAnczQnIH0sXG4gIHsgdGV4dDogJyBvZmYtcGVhayB0b2xsIHJlYmF0ZXMgZm9yIG5pZ2h0LXNoaWZ0IHdvcmtlcnMgYW5kIHJhcGlkIGJ1cyBleHBhbnNpb24gYWNyb3NzIHVuZGVyc2VydmVkIG91dGVyIHdhcmRzJyB9LFxuICB7IHNsb3RJZDogJ3M1JyB9LFxuICB7IHRleHQ6ICcgbm90IGFzIGEgcHVuaXRpdmUgdGF4LCBidXQgYXMgYSBkZWRpY2F0ZWQgdHJhbnNpdCBmdW5kLicgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBGT1JVTV9DT01NRU5UUzogRm9ydW1Db21tZW50W10gPSBbXG4gIHtcbiAgICBpZDogJ2ZjXzEnLFxuICAgIGF1dGhvcjogJ01heWEgTGluLUhvbGxpcycsXG4gICAgcm9sZTogJ0Rvd250b3duIEJha2VyeSBPd25lcicsXG4gICAgY29tbWVudDpcbiAgICAgICdcIkkgc2F3IGEgZmx5ZXIgc2hvd2luZyBkb3dudG93biBmb290IHRyYWZmaWMgZmFsbGluZyBvZmYgYSBjbGlmZiEgV2h5IHNob3VsZCBzbWFsbCBidXNpbmVzc2VzIGFic29yYiB0aGUgY29zdCBvZiBhIHRyYW5zaXQgZXhwZXJpbWVudD9cIicsXG4gICAgcmVxdWlyZWRGaW5kaW5nTGFiZWw6ICdWZXJpZmllZCBEYXRhOiAtMTklIE5PXHUyMDgyICYgRmxhdCBSZXRhaWwgU2FsZXMnLFxuICAgIG9wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdmYzFfYScsXG4gICAgICAgIHRleHQ6ICdTbWFsbCBidXNpbmVzc2VzIGFsd2F5cyBjb21wbGFpbiBhYm91dCBuZXcgdHJhbnNpdCBwb2xpY2llcywgc28gdGhlIGNpdHkgc2hvdWxkIGlnbm9yZSBtZXJjaGFudCBjb25jZXJucyBhbmQgcmFpc2UgdG9sbHMgZXZlbiBoaWdoZXIuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZmVlZGJhY2s6XG4gICAgICAgICAgJ0Rpc21pc3NpdmUgYW5kIHVuc3Vic3RhbnRpYXRlZC4gU3Ryb25nIGVkaXRvcmlhbCBzeW50aGVzaXMgYWRkcmVzc2VzIHN0YWtlaG9sZGVyIGNvbmNlcm5zIHdpdGggZXZpZGVuY2UgcmF0aGVyIHRoYW4gYWQgaG9taW5lbSBkaXNtaXNzYWwuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZmMxX2InLFxuICAgICAgICB0ZXh0OiAnVGhhdCBmbHllciB1c2VkIGEgdHJ1bmNhdGVkIFktYXhpcyAoOTYlXHUyMDEzMTAwJSkgdG8gbWFnbmlmeSBhIDEuMiUgZGlwOyBhdWRpdGVkIGxlZGdlcnMgYWNyb3NzIDQxMCBzdG9yZWZyb250cyBzaG93IGZsYXQgKCswLjglKSBzYWxlcywgdGhvdWdoIHRhcmdldGVkIG9mZi1wZWFrIGRlbGl2ZXJ5IGV4ZW1wdGlvbnMgY2FuIGZ1cnRoZXIgcHJvdGVjdCBzbWFsbCBzaG9wcy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgIGZlZWRiYWNrOlxuICAgICAgICAgICdNYXN0ZXJmdWwgc3ludGhlc2lzISBZb3UgZXhwb3NlZCB0aGUgc3RhdGlzdGljYWwgZGlzdG9ydGlvbiwgY2l0ZWQgdGhlIGF1ZGl0ZWQgNDEwLXN0b3JlZnJvbnQgbGVkZ2VyLCBhbmQgcHJvcG9zZWQgYSBwcmFnbWF0aWMgcG9saWN5IGNvbmNlc3Npb24uJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZmMxX2MnLFxuICAgICAgICB0ZXh0OiAnRm9vdCB0cmFmZmljIGFjdHVhbGx5IGRvdWJsZWQgb3Zlcm5pZ2h0IGJlY2F1c2UgZXZlcnlvbmUgbG92ZXMgcmlkaW5nIGJ1c2VzIGluIHRoZSB3aW50ZXIuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZmVlZGJhY2s6XG4gICAgICAgICAgJ1Vuc3VwcG9ydGVkIGV4YWdnZXJhdGlvbi4gTmV2ZXIgY291bnRlciBmbGF3ZWQgZGF0YSB3aXRoIGZhYnJpY2F0ZWQgY2xhaW1zLicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ZjXzInLFxuICAgIGF1dGhvcjogJ0Rhcml1cyBCcm9va3MnLFxuICAgIHJvbGU6ICdIb3NwaXRhbCBOaWdodC1TaGlmdCBUZWNobmljaWFuJyxcbiAgICBjb21tZW50OlxuICAgICAgJ1wiRXhwcmVzcyBidXNlcyBzb3VuZCBncmVhdCBmb3IgbmluZS10by1maXZlIG9mZmljZSB3b3JrZXJzLCBidXQgbXkgaG9zcGl0YWwgc2hpZnQgZW5kcyBhdCAyIGEubS4gd2hlbiBidXNlcyBiYXJlbHkgcnVuLiBEb2Vzblx1MjAxOXQgdGhpcyBmZWUganVzdCBwdW5pc2ggZXNzZW50aWFsIHdvcmtlcnM/XCInLFxuICAgIHJlcXVpcmVkRmluZGluZ0xhYmVsOiAnQ29weSBWZXJpZmllZDogVGFyZ2V0ZWQgRXF1aXR5IFNhZmVndWFyZHMnLFxuICAgIG9wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdmYzJfYScsXG4gICAgICAgIHRleHQ6ICdCZWNhdXNlIGVtaXNzaW9ucyBmZWxsIDE5JSwgaW5kaXZpZHVhbCBzaGlmdCB3b3JrZXJzIHdpbGwgc2ltcGx5IGhhdmUgdG8gYWRqdXN0IHRoZWlyIHNjaGVkdWxlcyBmb3IgdGhlIGdyZWF0ZXIgZ29vZC4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBmZWVkYmFjazpcbiAgICAgICAgICAnVG9vIHJpZ2lkXHUyMDE0aWdub3JpbmcgbGVnaXRpbWF0ZSBlcXVpdHkgY291bnRlcmFyZ3VtZW50cyB3ZWFrZW5zIGEgbnVhbmNlZCBHMTIgc3ludGhlc2lzIHRoZXNpcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdmYzJfYicsXG4gICAgICAgIHRleHQ6ICdZb3UgcmFpc2UgYSB2aXRhbCBlcXVpdHkgZ2FwOiB3aGlsZSBwZWFrIGNvbmdlc3Rpb24gZHJvcHBlZCAyMiUsIG91ciBkb3NzaWVyXHUyMDE5cyB0aGVzaXMgcXVhbGlmaWVzIHN1cHBvcnQgZm9yIHByaWNpbmcgb25seSB3aGVuIHBhaXJlZCB3aXRoIG9mZi1wZWFrIHJlYmF0ZXMgZm9yIG5pZ2h0LXNoaWZ0IHdvcmtlcnMgYW5kIGV4cGFuZGVkIG91dGVyLXdhcmQgYnVzIHNlcnZpY2UuJyxcbiAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgICBmZWVkYmFjazpcbiAgICAgICAgICAnRXhjZWxsZW50IHF1YWxpZmljYXRpb24gYW5kIGNvbmNlc3Npb24hIFlvdSB2YWxpZGF0ZWQgdGhlIGNvdW50ZXJhcmd1bWVudCBhbmQgaW50ZWdyYXRlZCB0aGUgdmVyaWZpZWQgdHJhbnNpdCBkYXRhIHdpdGggY29uY3JldGUgZXF1aXR5IHNhZmVndWFyZHMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZmMyX2MnLFxuICAgICAgICB0ZXh0OiAnVGhlIDkyJSBnYXJhZ2UgcG9sbCBhbHJlYWR5IHByb3ZlcyBub2JvZHkgd2FudHMgY29uZ2VzdGlvbiBwcmljaW5nLCBzbyB0aGUgZW50aXJlIHByb2dyYW0gc2hvdWxkIGJlIGNhbmNlbGVkIGltbWVkaWF0ZWx5LicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrOlxuICAgICAgICAgICdDYXJlZnVsISBUaGF0IDkyJSBnYXJhZ2UgcG9sbCB3YXMgZmlsdGVyZWQgb3V0IGluIFN0YXRpb24gSUkgYXMgYSBiaWFzZWQgY29udmVuaWVuY2Ugc2FtcGxlLicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ZjXzMnLFxuICAgIGF1dGhvcjogJ0VkaXRvcmlhbCBCb2FyZCBDaGFpcicsXG4gICAgcm9sZTogJ0ZpbmFsIE1hc3RoZWFkIFJldmlldycsXG4gICAgY29tbWVudDpcbiAgICAgICdcIldlIGdvIHRvIHByaW50IGluIHRlbiBtaW51dGVzLiBHaXZlIHVzIHRoZSBzaW5nbGUtc2VudGVuY2UgZmxhZ3NoaXAgc3ludGhlc2lzIHRoZXNpcyB0aGF0IGFuY2hvcnMgb3VyIGZyb250IHBhZ2VcdTIwMTRiYWxhbmNlZCwgZXZpZGVuY2UtZ3JvdW5kZWQsIGFuZCBmcmVlIG9mIHNwaW4uXCInLFxuICAgIHJlcXVpcmVkRmluZGluZ0xhYmVsOiAnQWxsIDQgQW5hbHl0aWNhbCBTdGF0aW9ucyBTeW50aGVzaXplZCcsXG4gICAgb3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2ZjM19hJyxcbiAgICAgICAgdGV4dDogJ1VyYmFuIGNvbmdlc3Rpb24gcHJpY2luZyBpcyBhbiB1bnF1YWxpZmllZCB0cml1bXBoIHRoYXQgc29sdmVkIHRyYWZmaWMgYW5kIHBvbGx1dGlvbiB3aXRoIHplcm8gZHJhd2JhY2tzIGZvciBhbnkgY29tbXV0ZXIuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZmVlZGJhY2s6XG4gICAgICAgICAgJ092ZXJzdGF0ZXMgdGhlIGNhc2UuIEEgZmxhZ3NoaXAgc3ludGhlc2lzIHRoZXNpcyBxdWFsaWZpZXMgaXRzIGNsYWltIGFuZCBhY2tub3dsZWRnZXMgdHJhZGUtb2Zmcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdmYzNfYicsXG4gICAgICAgIHRleHQ6ICdDb25nZXN0aW9uIHByaWNpbmcgaXMgYSBmYWlsZWQgcG9saWN5IGJlY2F1c2Ugb25saW5lIHBvbGxzIGFuZCBjb2ZmZWUtc2hvcCBpbnRlcnZpZXdzIHNob3cgd2lkZXNwcmVhZCBmcnVzdHJhdGlvbi4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBmZWVkYmFjazpcbiAgICAgICAgICAnUmVsaWVzIG9uIHRoZSBleGFjdCBhbmVjZG90YWwgc3BpbiBhbmQgYmlhc2VkIHBvbGxpbmcgd2UgZGVidW5rZWQgaW4gU3RhdGlvbnMgSSBhbmQgSUkuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZmMzX2MnLFxuICAgICAgICB0ZXh0OiAnQWx0aG91Z2ggY29uZ2VzdGlvbiBjaGFyZ2VzIGRlbWFuZCB0YXJnZXRlZCByZWJhdGVzIGZvciBvZmYtcGVhayBzaGlmdCB3b3JrZXJzLCBsb25naXR1ZGluYWwgdGVsZW1ldHJ5IGNvbmZpcm1zIHRoZXkgY3V0IHBlYWsgZGVsYXlzIGJ5IDIyJSBhbmQgTk9cdTIwODIgYnkgMTklIHdpdGhvdXQgaGFybWluZyBkb3dudG93biByZXRhaWxcdTIwMTRtYWtpbmcgZXF1aXR5LXBhaXJlZCBwcmljaW5nIGEgcHJvdmVuIHVyYmFuIG1vYmlsaXR5IHRvb2wuJyxcbiAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgICBmZWVkYmFjazpcbiAgICAgICAgICAnRnJvbnQtcGFnZSBwZXJmZWN0aW9uISBPcGVucyB3aXRoIGEgbnVhbmNlZCBjb25jZXNzaW9uIChcIkFsdGhvdWdoLi4uXCIpLCBncm91bmRzIHRoZSBjbGFpbSBpbiB2ZXJpZmllZCBtdWx0aS1zb3VyY2UgZGF0YSwgYW5kIGRlbGl2ZXJzIGEgY2xlYXIgcG9saWN5IHRoZXNpcy4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFBVQkxJU0hFRF9CUklFRl9EQVRBID0ge1xuICBoZWFkbGluZTogJ1RoZSBDb21tdXRlciBQYXJhZG94OiBIb3cgRXF1aXR5LVBhaXJlZCBQcmljaW5nIEN1dHMgR3JpZGxvY2sgV2l0aG91dCBIdXJ0aW5nIE1haW4gU3RyZWV0JyxcbiAgZGVjazogJ0EgZm91ci1zdGF0aW9uIEZsYWdzaGlwIERvc3NpZXIgaW52ZXN0aWdhdGlvbiBhdWRpdGluZyAxLjQgbWlsbGlvbiB0cmFuc2l0IHRyaXBzLCA0MTAgcmV0YWlsIGxlZGdlcnMsIGFuZCAxOCBtb250aHMgb2Ygcm9hZHNpZGUgYWlyLXF1YWxpdHkgdGVsZW1ldHJ5LicsXG4gIHRoZXNpczpcbiAgICAnQWx0aG91Z2ggY29uZ2VzdGlvbiBjaGFyZ2VzIGRlbWFuZCB0YXJnZXRlZCByZWJhdGVzIGZvciBvZmYtcGVhayBzaGlmdCB3b3JrZXJzLCBsb25naXR1ZGluYWwgdGVsZW1ldHJ5IGNvbmZpcm1zIHRoZXkgY3V0IHBlYWsgZGVsYXlzIGJ5IDIyJSBhbmQgTk9cdTIwODIgYnkgMTklIHdpdGhvdXQgaGFybWluZyBkb3dudG93biByZXRhaWxcdTIwMTRtYWtpbmcgZXF1aXR5LXBhaXJlZCBwcmljaW5nIGEgcHJvdmVuIHVyYmFuIG1vYmlsaXR5IHRvb2wuJyxcbiAgY2xlYW5MZWFkOlxuICAgICdEdXJpbmcgdGhlIDE4LW1vbnRoIHBpbG90LCBjb3JyaWRvciBncmlkbG9jayBhbmQgcm9hZHNpZGUgZW1pc3Npb25zIGRyb3BwZWQgc2hhcnBseTsgaG93ZXZlciwgbG93LWluY29tZSBzaGlmdCB3b3JrZXJzIHdpdGhvdXQgcmFpbCBhY2Nlc3Mgc3RpbGwgZmFjZWQgaGlnaGVyIGNvbW11dGluZyBjb3N0cy4gVGhlIEFsZGVyYnJvb2sgSW5zdGl0dXRlLCBhIG5vbnBhcnRpc2FuIHVyYmFuLW1vYmlsaXR5IGNvYWxpdGlvbiwgcmVjb21tZW5kcyBwYWlyaW5nIGNvbmdlc3Rpb24gcHJpY2luZyB3aXRoIHR3byB0YXJnZXRlZCBzYWZlZ3VhcmRzOiBvZmYtcGVhayB0b2xsIHJlYmF0ZXMgZm9yIG5pZ2h0LXNoaWZ0IHdvcmtlcnMgYW5kIHJhcGlkIGJ1cyBleHBhbnNpb24gYWNyb3NzIHVuZGVyc2VydmVkIG91dGVyIHdhcmRzXHUyMDE0bm90IGFzIGEgcHVuaXRpdmUgdGF4LCBidXQgYXMgYSBkZWRpY2F0ZWQgdHJhbnNpdCBmdW5kLicsXG4gIHZlcmlmaWVkQnVsbGV0czogW1xuICAgICdQZWFrIENvcnJpZG9yIFRyYXZlbCBEZWxheXM6IC0yMiUgKFJlZ2lvbmFsIFRlbGVtZXRyeSwgbj0xLjRNIHRyaXBzKScsXG4gICAgJ0V4cHJlc3MgQnVzIFJpZGVyc2hpcDogKzE4JSBhY3Jvc3MgdG9sbGVkIGNvcnJpZG9ycycsXG4gICAgJ1JvYWRzaWRlIE5pdHJvZ2VuIERpb3hpZGUgKE5PXHUyMDgyKTogLTE5JSBvdmVyIDE4LW1vbnRoIGxvbmdpdHVkaW5hbCBzdHVkeScsXG4gICAgJ0Rvd250b3duIFJldGFpbCBTYWxlczogKzAuOCUgdnMuIHBlZXIgZGlzdHJpY3RzICg0MTAgYXVkaXRlZCBsZWRnZXJzKScsXG4gICAgJ0ZpbHRlcmVkIFNwaW46IERlYnVua2VkIHRydW5jYXRlZCBZLWF4aXMgZmx5ZXIsIGJpYXNlZCAxMTQtcGVyc29uIGdhcmFnZSBwb2xsLCBhbmQgc3B1cmlvdXMgY29ycmVsYXRpb24gZ3JhcGhpYycsXG4gIF0sXG59O1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbyB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgU291bmRFbmdpbmUge1xuICBwcml2YXRlIGF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgIGJnbVZvbHVtZTogMC4yOCxcbiAgICBzZnhWb2x1bWU6IDAuNTUsXG4gICAgbXV0ZVN0b3JhZ2VLZXk6ICdmbGFnc2hpcF9kb3NzaWVyX211dGVkJyxcbiAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICB9KTtcblxuICBwcml2YXRlIGJnbUxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG5cbiAgYXN5bmMgaW5pdEFuZFN0YXJ0QmdtKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICghdGhpcy51bmxvY2tlZCkge1xuICAgICAgYXdhaXQgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYmdtTG9hZGVkKSB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCByZXMgPSBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgICAgIG5ld3Nyb29tX2JnbTogJ2Fzc2V0cy9hdWRpby9uZXdzcm9vbV9iZ20ubXAzJyxcbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMuYmdtTG9hZGVkID0gcmVzLmxvYWRlZC5pbmNsdWRlcygnbmV3c3Jvb21fYmdtJyk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgdGhpcy5iZ21Mb2FkZWQgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHRoaXMuYmdtTG9hZGVkKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ25ld3Nyb29tX2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjMyLCBmYWRlTXM6IDcwMCB9KTtcbiAgICB9XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIG11dGVkO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cblxuICBwcml2YXRlIGdldEN0eEFuZE91dCgpOiB7IGN0eDogQXVkaW9Db250ZXh0OyBvdXQ6IEdhaW5Ob2RlIH0gfCBudWxsIHtcbiAgICBpZiAodGhpcy5hdWRpby5pc011dGVkKCkpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICBjb25zdCBvdXQgPSB0aGlzLmF1ZGlvLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIW91dCB8fCBjdHguc3RhdGUgIT09ICdydW5uaW5nJykgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHsgY3R4LCBvdXQgfTtcbiAgfVxuXG4gIHBsYXlQYXBlclJ1c3RsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFub2RlcykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IG5vZGVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBkdXIgPSAwLjE0O1xuICAgIGNvbnN0IGJ1ZmZlclNpemUgPSBNYXRoLmZsb29yKGN0eC5zYW1wbGVSYXRlICogZHVyKTtcbiAgICBjb25zdCBidWZmZXIgPSBjdHguY3JlYXRlQnVmZmVyKDEsIGJ1ZmZlclNpemUsIGN0eC5zYW1wbGVSYXRlKTtcbiAgICBjb25zdCBkYXRhID0gYnVmZmVyLmdldENoYW5uZWxEYXRhKDApO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYnVmZmVyU2l6ZTsgaSsrKSB7XG4gICAgICBjb25zdCBlbnYgPSBNYXRoLnNpbigoaSAvIGJ1ZmZlclNpemUpICogTWF0aC5QSSk7XG4gICAgICBkYXRhW2ldID0gKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBlbnYgKiAwLjQ1O1xuICAgIH1cbiAgICBjb25zdCBzcmMgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgc3JjLmJ1ZmZlciA9IGJ1ZmZlcjtcblxuICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBmaWx0ZXIudHlwZSA9ICdiYW5kcGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxNjAwLCBub3cpO1xuICAgIGZpbHRlci5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgyOTAwLCBub3cgKyBkdXIpO1xuICAgIGZpbHRlci5RLnZhbHVlID0gMS40O1xuXG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjI4LCBub3cgKyAwLjAzKTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgZHVyKTtcblxuICAgIHNyYy5jb25uZWN0KGZpbHRlcik7XG4gICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgc3JjLnN0YXJ0KG5vdyk7XG4gICAgc3JjLnN0b3Aobm93ICsgZHVyKTtcbiAgfVxuXG4gIHBsYXlDbGljaygpOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFub2RlcykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IG5vZGVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNjQwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgyNjAsIG5vdyArIDAuMDQ1KTtcblxuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE4LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA1KTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDU1KTtcbiAgfVxuXG4gIHBsYXlWZXJpZnlDaGltZSgpOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFub2RlcykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IG5vZGVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIC8vIFN1YnRsZSBicmFzcyBpbmstc3RhbXAgdGh1bXBcbiAgICBjb25zdCB0aHVtcCA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgdGh1bXAudHlwZSA9ICdzaW5lJztcbiAgICB0aHVtcC5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTQ1LCBub3cpO1xuICAgIHRodW1wLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDU4LCBub3cgKyAwLjA5KTtcbiAgICBjb25zdCB0aHVtcEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIHRodW1wR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMjgsIG5vdyk7XG4gICAgdGh1bXBHYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4xKTtcbiAgICB0aHVtcC5jb25uZWN0KHRodW1wR2Fpbik7XG4gICAgdGh1bXBHYWluLmNvbm5lY3Qob3V0KTtcbiAgICB0aHVtcC5zdGFydChub3cpO1xuICAgIHRodW1wLnN0b3Aobm93ICsgMC4xMSk7XG5cbiAgICAvLyBXYXJtIHR3by1ub3RlIHZlcmlmaWNhdGlvbiBjaGltZVxuICAgIGNvbnN0IGZyZXFzID0gWzUyMy4yNSwgNjU5LjI1LCA3ODMuOTldO1xuICAgIGZyZXFzLmZvckVhY2goKGYsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgY29uc3QgdDAgPSBub3cgKyBpZHggKiAwLjA1NTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZiwgdDApO1xuICAgICAgY29uc3QgZyA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBnLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQwKTtcbiAgICAgIGcuZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE2LCB0MCArIDAuMDE1KTtcbiAgICAgIGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0MCArIDAuMzQpO1xuICAgICAgb3NjLmNvbm5lY3QoZyk7XG4gICAgICBnLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydCh0MCk7XG4gICAgICBvc2Muc3RvcCh0MCArIDAuMzYpO1xuICAgIH0pO1xuICB9XG5cbiAgcGxheUVycm9yQnV6eigpOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFub2RlcykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IG5vZGVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIFswLCAwLjA5XS5mb3JFYWNoKChvZmZzZXQpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE1NSwgbm93ICsgb2Zmc2V0KTtcbiAgICAgIG9zYy5mcmVxdWVuY3kubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMTI1LCBub3cgKyBvZmZzZXQgKyAwLjA3NSk7XG5cbiAgICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICAgIGZpbHRlci50eXBlID0gJ2xvd3Bhc3MnO1xuICAgICAgZmlsdGVyLmZyZXF1ZW5jeS52YWx1ZSA9IDUyMDtcblxuICAgICAgY29uc3QgZyA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBnLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNCwgbm93ICsgb2Zmc2V0KTtcbiAgICAgIGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyBvZmZzZXQgKyAwLjA4KTtcblxuICAgICAgb3NjLmNvbm5lY3QoZmlsdGVyKTtcbiAgICAgIGZpbHRlci5jb25uZWN0KGcpO1xuICAgICAgZy5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQobm93ICsgb2Zmc2V0KTtcbiAgICAgIG9zYy5zdG9wKG5vdyArIG9mZnNldCArIDAuMDg1KTtcbiAgICB9KTtcbiAgfVxuXG4gIHBsYXlQdWJsaXNoRmFuZmFyZSgpOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFub2RlcykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IG5vZGVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IGNob3JkID0gWzM5Mi4wLCA0OTMuODgsIDU4Ny4zMywgNzgzLjk5LCA5ODcuNzddO1xuICAgIGNob3JkLmZvckVhY2goKGZyZXEsIGkpID0+IHtcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpICogMC4wNztcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQpO1xuXG4gICAgICBjb25zdCBnID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdCk7XG4gICAgICBnLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xOCwgdCArIDAuMDI1KTtcbiAgICAgIGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC42NSk7XG5cbiAgICAgIG9zYy5jb25uZWN0KGcpO1xuICAgICAgZy5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC42OCk7XG4gICAgfSk7XG4gIH1cblxuICBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8uZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IFN0YXRpb25JZCwgRG9zc2llckdhbWVTdGF0ZSB9IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IFNUQVRJT05fTUVUQSB9IGZyb20gJy4uL2RhdGEvZG9zc2llckRhdGEnO1xuXG5pbnRlcmZhY2UgU3RhdGlvbk5vZGUge1xuICBpZDogU3RhdGlvbklkO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGdsb3c6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHBsYXF1ZUJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHRpdGxlVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHN0YXR1c1RleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBzZWFsQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIHNlYWxUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgYmFzZVNjYWxlOiBudW1iZXI7XG4gIGhvdmVyZWQ6IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBEdXN0TW90ZSB7XG4gIGRvdDogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIE5ld3Nyb29tU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGJ1cyE6IEV2ZW50RW1pdHRlcjtcbiAgcHJpdmF0ZSBnZXRTdGF0ZSE6ICgpID0+IERvc3NpZXJHYW1lU3RhdGU7XG5cbiAgcHJpdmF0ZSBkZXNrQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgbGFtcEdsb3chOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc3RhdGlvbnM6IFBhcnRpYWw8UmVjb3JkPFN0YXRpb25JZCwgU3RhdGlvbk5vZGU+PiA9IHt9O1xuXG4gIHByaXZhdGUgY2VudGVyQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBjZW50ZXJHbG93ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGNlbnRlclJpbmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY2VudGVyQmluZGVyITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGNlbnRlckxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY2VudGVyU3ViTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIGR1c3RNb3RlczogRHVzdE1vdGVbXSA9IFtdO1xuICBwcml2YXRlIHNpbVRpbWUgPSAwO1xuICBwcml2YXRlIG9uUmVzaXplQm91bmQ/OiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnTmV3c3Jvb21TY2VuZScgfSk7XG4gIH1cblxuICBpbml0KGRhdGE6IHsgYnVzOiBFdmVudEVtaXR0ZXI7IGdldFN0YXRlOiAoKSA9PiBEb3NzaWVyR2FtZVN0YXRlIH0pOiB2b2lkIHtcbiAgICB0aGlzLmJ1cyA9IGRhdGEuYnVzO1xuICAgIHRoaXMuZ2V0U3RhdGUgPSBkYXRhLmdldFN0YXRlO1xuICAgIHRoaXMuc3RhdGlvbnMgPSB7fTtcbiAgICB0aGlzLmR1c3RNb3RlcyA9IFtdO1xuICAgIHRoaXMuc2ltVGltZSA9IDA7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbmV3c3Jvb21fZGVzaycsICdhc3NldHMvYmFja2dyb3VuZHMvbmV3c3Jvb21fZGVzay5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3N0YXRpb25fZXZpZGVuY2UnLCAnYXNzZXRzL3Nwcml0ZXMvc3RhdGlvbl9ldmlkZW5jZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3N0YXRpb25fc3RhdHMnLCAnYXNzZXRzL3Nwcml0ZXMvc3RhdGlvbl9zdGF0cy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3N0YXRpb25fc3ludGF4JywgJ2Fzc2V0cy9zcHJpdGVzL3N0YXRpb25fc3ludGF4LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3RhdGlvbl9mb3J1bScsICdhc3NldHMvc3ByaXRlcy9zdGF0aW9uX2ZvcnVtLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZG9zc2llcl9iaW5kZXInLCAnYXNzZXRzL3Nwcml0ZXMvZG9zc2llcl9iaW5kZXIucG5nJyk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gMC4gQ3JlYXRlIHJldXNhYmxlIHNvZnQgcmFkaWFsIGdyYWRpZW50IHRleHR1cmUgZm9yIHdhcm0gbGFtcCAmIHN0YXRpb24gaWxsdW1pbmF0aW9uXG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnc29mdF9nbG93JykpIHtcbiAgICAgIGNvbnN0IHRleCA9IHRoaXMudGV4dHVyZXMuY3JlYXRlQ2FudmFzKCdzb2Z0X2dsb3cnLCAyNTYsIDI1Nik7XG4gICAgICBpZiAodGV4KSB7XG4gICAgICAgIGNvbnN0IGN0eCA9IHRleC5nZXRDb250ZXh0KCk7XG4gICAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoMTI4LCAxMjgsIDgsIDEyOCwgMTI4LCAxMjgpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsIDI1NSwgMjU1LCAxKScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjQ1LCAncmdiYSgyNTUsIDI1NSwgMjU1LCAwLjQyKScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTUsIDI1NSwgMjU1LCAwKScpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIDI1NiwgMjU2KTtcbiAgICAgICAgdGV4LnJlZnJlc2goKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAxLiBCYWNrZ3JvdW5kIGRlc2sgKGNvdmVyIHZpZXdwb3J0IHNtb290aGx5KVxuICAgIHRoaXMuZGVza0JnID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ25ld3Nyb29tX2Rlc2snKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuXG4gICAgLy8gMi4gV2FybSBiYW5rZXIncyBsYW1wIGFtYmllbnQgcG9vbCBhdCB0b3AtY2VudGVyXG4gICAgdGhpcy5sYW1wR2xvdyA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ3NvZnRfZ2xvdycpXG4gICAgICAuc2V0VGludCgweGYyYzU2YilcbiAgICAgIC5zZXRBbHBoYSgwLjI2KVxuICAgICAgLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpXG4gICAgICAuc2V0RGVwdGgoMSk7XG5cbiAgICAvLyAzLiBDcmVhdGUgNCBpbnRlcmFjdGl2ZSBkZXNrIHN0YXRpb25zXG4gICAgY29uc3QgZGVmczogQXJyYXk8eyBpZDogU3RhdGlvbklkOyB0ZXg6IHN0cmluZyB9PiA9IFtcbiAgICAgIHsgaWQ6ICdldmlkZW5jZScsIHRleDogJ3N0YXRpb25fZXZpZGVuY2UnIH0sXG4gICAgICB7IGlkOiAnc3RhdHMnLCB0ZXg6ICdzdGF0aW9uX3N0YXRzJyB9LFxuICAgICAgeyBpZDogJ3N5bnRheCcsIHRleDogJ3N0YXRpb25fc3ludGF4JyB9LFxuICAgICAgeyBpZDogJ2ZvcnVtJywgdGV4OiAnc3RhdGlvbl9mb3J1bScgfSxcbiAgICBdO1xuXG4gICAgZGVmcy5mb3JFYWNoKChkZWYpID0+IHtcbiAgICAgIGNvbnN0IG1ldGEgPSBTVEFUSU9OX01FVEFbZGVmLmlkXTtcbiAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg1KTtcblxuICAgICAgY29uc3QgZ2xvdyA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSgwLCAtNiwgJ3NvZnRfZ2xvdycpXG4gICAgICAgIC5zZXRTY2FsZSgwLjg4KVxuICAgICAgICAuc2V0VGludCgweGU1Yjg1YylcbiAgICAgICAgLnNldEFscGhhKDAuMzIpXG4gICAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKTtcblxuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgLTgsIGRlZi50ZXgpLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAgIGNvbnN0IHBsYXF1ZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIHRoaXMuZHJhd1BsYXF1ZShwbGFxdWVCZywgZmFsc2UsIGZhbHNlKTtcblxuICAgICAgY29uc3QgdGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgNTYsIGAke21ldGEucm9tYW59LiAke21ldGEudGl0bGV9YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZjZlZmUwJyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgICBjb25zdCBzdGF0dXNUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgNzQsICdPUEVOIFNUQVRJT04nLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJy1hcHBsZS1zeXN0ZW0sIEJsaW5rTWFjU3lzdGVtRm9udCwgU2Vnb2UgVUksIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTBweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZTViODVjJyxcbiAgICAgICAgICBsZXR0ZXJTcGFjaW5nOiAxLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgICAgY29uc3Qgc2VhbEJnID0gdGhpcy5hZGQuY2lyY2xlKDQ2LCAtNDIsIDE2LCAweDI2NmE0YSwgMSkuc2V0U3Ryb2tlU3R5bGUoMiwgMHhlNWI4NWMpO1xuICAgICAgY29uc3Qgc2VhbFRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCg0NiwgLTQyLCAnXHUyNzEzJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE3cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2Y2ZWZlMCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgICAgc2VhbEJnLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgc2VhbFRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAgIGNvbnRhaW5lci5hZGQoW2dsb3csIHNwcml0ZSwgcGxhcXVlQmcsIHRpdGxlVGV4dCwgc3RhdHVzVGV4dCwgc2VhbEJnLCBzZWFsVGV4dF0pO1xuXG4gICAgICBjb25zdCBoaXRBcmVhID0gbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSgtODgsIC03NiwgMTc2LCAxNjYpO1xuICAgICAgY29udGFpbmVyLnNldEludGVyYWN0aXZlKGhpdEFyZWEsIFBoYXNlci5HZW9tLlJlY3RhbmdsZS5Db250YWlucyk7XG4gICAgICBpZiAoY29udGFpbmVyLmlucHV0KSB7XG4gICAgICAgIGNvbnRhaW5lci5pbnB1dC5jdXJzb3IgPSAncG9pbnRlcic7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IG5vZGU6IFN0YXRpb25Ob2RlID0ge1xuICAgICAgICBpZDogZGVmLmlkLFxuICAgICAgICBjb250YWluZXIsXG4gICAgICAgIGdsb3csXG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgcGxhcXVlQmcsXG4gICAgICAgIHRpdGxlVGV4dCxcbiAgICAgICAgc3RhdHVzVGV4dCxcbiAgICAgICAgc2VhbEJnLFxuICAgICAgICBzZWFsVGV4dCxcbiAgICAgICAgYmFzZVNjYWxlOiAxLFxuICAgICAgICBob3ZlcmVkOiBmYWxzZSxcbiAgICAgIH07XG4gICAgICB0aGlzLnN0YXRpb25zW2RlZi5pZF0gPSBub2RlO1xuXG4gICAgICBjb250YWluZXIub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5nZXRTdGF0ZSgpLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuZ2V0U3RhdGUoKS5hY3RpdmVTdGF0aW9uKSByZXR1cm47XG4gICAgICAgIG5vZGUuaG92ZXJlZCA9IHRydWU7XG4gICAgICAgIHRoaXMuZHJhd1BsYXF1ZShwbGFxdWVCZywgdGhpcy5nZXRTdGF0ZSgpLnN0YXRpb25zW2RlZi5pZF0uY29tcGxldGVkLCB0cnVlKTtcbiAgICAgICAgZ2xvdy5zZXRBbHBoYSgwLjU4KTtcbiAgICAgIH0pO1xuXG4gICAgICBjb250YWluZXIub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB7XG4gICAgICAgIG5vZGUuaG92ZXJlZCA9IGZhbHNlO1xuICAgICAgICB0aGlzLmRyYXdQbGFxdWUocGxhcXVlQmcsIHRoaXMuZ2V0U3RhdGUoKS5zdGF0aW9uc1tkZWYuaWRdLmNvbXBsZXRlZCwgZmFsc2UpO1xuICAgICAgICBnbG93LnNldEFscGhhKHRoaXMuZ2V0U3RhdGUoKS5zdGF0aW9uc1tkZWYuaWRdLmNvbXBsZXRlZCA/IDAuNDQgOiAwLjMpO1xuICAgICAgfSk7XG5cbiAgICAgIGNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLmdldFN0YXRlKCkuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5nZXRTdGF0ZSgpLmFjdGl2ZVN0YXRpb24pIHJldHVybjtcbiAgICAgICAgdGhpcy5idXMuZW1pdCgnc3RhdGlvbjpvcGVuJywgZGVmLmlkKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gNC4gQ2VudGVyIERvc3NpZXIgQmluZGVyICsgUmVhZGluZXNzIFJpbmdcbiAgICB0aGlzLmNlbnRlckNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg2KTtcbiAgICB0aGlzLmNlbnRlckdsb3cgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIC02LCAnc29mdF9nbG93JylcbiAgICAgIC5zZXRTY2FsZSgwLjk1KVxuICAgICAgLnNldFRpbnQoMHhlNWI4NWMpXG4gICAgICAuc2V0QWxwaGEoMC4yNClcbiAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKTtcbiAgICB0aGlzLmNlbnRlclJpbmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuY2VudGVyQmluZGVyID0gdGhpcy5hZGQuaW1hZ2UoMCwgLTgsICdkb3NzaWVyX2JpbmRlcicpLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICBjb25zdCBjZW50ZXJQbGF0ZSA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY2VudGVyUGxhdGUuZmlsbFN0eWxlKDB4MTgxNjE0LCAwLjkyKTtcbiAgICBjZW50ZXJQbGF0ZS5maWxsUm91bmRlZFJlY3QoLTg4LCA1MiwgMTc2LCA0MCwgNyk7XG4gICAgY2VudGVyUGxhdGUubGluZVN0eWxlKDEuNSwgMHhjODk2M2UsIDAuODUpO1xuICAgIGNlbnRlclBsYXRlLnN0cm9rZVJvdW5kZWRSZWN0KC04OCwgNTIsIDE3NiwgNDAsIDcpO1xuXG4gICAgdGhpcy5jZW50ZXJMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCA2NCwgJ0ZMQUdTSElQIERPU1NJRVInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZTViODVjJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMuY2VudGVyU3ViTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgODEsICcwIC8gNCBWRVJJRklFRCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJy1hcHBsZS1zeXN0ZW0sIEJsaW5rTWFjU3lzdGVtRm9udCwgU2Vnb2UgVUksIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEwcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZjZlZmUwJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMuY2VudGVyQ29udGFpbmVyLmFkZChbXG4gICAgICB0aGlzLmNlbnRlckdsb3csXG4gICAgICB0aGlzLmNlbnRlclJpbmcsXG4gICAgICB0aGlzLmNlbnRlckJpbmRlcixcbiAgICAgIGNlbnRlclBsYXRlLFxuICAgICAgdGhpcy5jZW50ZXJMYWJlbCxcbiAgICAgIHRoaXMuY2VudGVyU3ViTGFiZWwsXG4gICAgXSk7XG5cbiAgICBjb25zdCBjZW50ZXJIaXQgPSBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC04OCwgLTc2LCAxNzYsIDE3Mik7XG4gICAgdGhpcy5jZW50ZXJDb250YWluZXIuc2V0SW50ZXJhY3RpdmUoY2VudGVySGl0LCBQaGFzZXIuR2VvbS5SZWN0YW5nbGUuQ29udGFpbnMpO1xuICAgIGlmICh0aGlzLmNlbnRlckNvbnRhaW5lci5pbnB1dCkge1xuICAgICAgdGhpcy5jZW50ZXJDb250YWluZXIuaW5wdXQuY3Vyc29yID0gJ3BvaW50ZXInO1xuICAgIH1cbiAgICB0aGlzLmNlbnRlckNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBjb25zdCBzdCA9IHRoaXMuZ2V0U3RhdGUoKTtcbiAgICAgIGlmIChzdC5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCBzdC5hY3RpdmVTdGF0aW9uKSByZXR1cm47XG4gICAgICBpZiAoc3QucGxheWVyLnJlYWR5VG9QdWJsaXNoKSB7XG4gICAgICAgIHRoaXMuYnVzLmVtaXQoJ2JyaWVmOnB1Ymxpc2gnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuYnVzLmVtaXQoJ2Rlc2s6bnVkZ2UtcHVibGlzaCcpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gNS4gU3VidGxlIGRyaWZ0aW5nIHdhcm0gZHVzdCBtb3Rlc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjA7IGkrKykge1xuICAgICAgY29uc3QgZG90ID0gdGhpcy5hZGRcbiAgICAgICAgLmNpcmNsZShcbiAgICAgICAgICBQaGFzZXIuTWF0aC5CZXR3ZWVuKDAsIHRoaXMuc2NhbGUud2lkdGgpLFxuICAgICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oMCwgdGhpcy5zY2FsZS5oZWlnaHQpLFxuICAgICAgICAgIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigxLjIsIDIuNiksXG4gICAgICAgICAgMHhmN2RjYTEsXG4gICAgICAgICAgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAuMTIsIDAuMzUpLFxuICAgICAgICApXG4gICAgICAgIC5zZXREZXB0aCg4KTtcbiAgICAgIHRoaXMuZHVzdE1vdGVzLnB1c2goe1xuICAgICAgICBkb3QsXG4gICAgICAgIHZ4OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTYsIDYpLFxuICAgICAgICB2eTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC04LCAtMiksXG4gICAgICAgIHBoYXNlOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMCwgTWF0aC5QSSAqIDIpLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gNi4gUmVzcG9uc2l2ZSBsYXlvdXQgKyBldmVudCBsaXN0ZW5lcnNcbiAgICB0aGlzLmxheW91dFNjZW5lKCk7XG4gICAgdGhpcy5yZWZyZXNoU3RhdGVWaXN1YWxzKCk7XG5cbiAgICB0aGlzLm9uUmVzaXplQm91bmQgPSAoKSA9PiB0aGlzLmxheW91dFNjZW5lKCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcblxuICAgIGNvbnN0IG9uU3RhdGVDaGFuZ2VkID0gKCkgPT4gdGhpcy5yZWZyZXNoU3RhdGVWaXN1YWxzKCk7XG4gICAgdGhpcy5idXMub24oJ3N0YXRlOmNoYW5nZWQnLCBvblN0YXRlQ2hhbmdlZCk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLm9uUmVzaXplQm91bmQpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG4gICAgICB9XG4gICAgICB0aGlzLmJ1cy5vZmYoJ3N0YXRlOmNoYW5nZWQnLCBvblN0YXRlQ2hhbmdlZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ1cy5lbWl0KCdzY2VuZTpyZWFkeScpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UGxhcXVlKGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcywgY29tcGxldGVkOiBib29sZWFuLCBob3ZlcmVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgZy5jbGVhcigpO1xuICAgIGcuZmlsbFN0eWxlKGNvbXBsZXRlZCA/IDB4MTYyYjIwIDogMHgxODE2MTQsIDAuOTIpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC04NiwgNDQsIDE3MiwgNDIsIDcpO1xuICAgIGNvbnN0IGJvcmRlckNvbCA9IGNvbXBsZXRlZCA/IDB4NTVjNDg4IDogaG92ZXJlZCA/IDB4ZjJjYTc0IDogMHhjODk2M2U7XG4gICAgZy5saW5lU3R5bGUoaG92ZXJlZCA/IDIgOiAxLjUsIGJvcmRlckNvbCwgaG92ZXJlZCA/IDEgOiAwLjc4KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC04NiwgNDQsIDE3MiwgNDIsIDcpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRTY2VuZSgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgY29uc3QgY3ggPSB3ICogMC41O1xuICAgIGNvbnN0IGN5ID0gaCAqIDAuNTtcblxuICAgIC8vIENvdmVyIGJhY2tncm91bmQgc2VhbWxlc3NseVxuICAgIGlmICh0aGlzLmRlc2tCZykge1xuICAgICAgY29uc3QgdGV4ID0gdGhpcy5kZXNrQmcudGV4dHVyZS5nZXRTb3VyY2VJbWFnZSgpO1xuICAgICAgY29uc3QgdHcgPSB0ZXggPyB0ZXgud2lkdGggOiAyMDQ4O1xuICAgICAgY29uc3QgdGggPSB0ZXggPyB0ZXguaGVpZ2h0IDogMTAyNDtcbiAgICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3IC8gdHcsIGggLyB0aCk7XG4gICAgICB0aGlzLmRlc2tCZy5zZXRQb3NpdGlvbihjeCwgY3kpLnNldFNjYWxlKGJnU2NhbGUpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmxhbXBHbG93KSB7XG4gICAgICB0aGlzLmxhbXBHbG93LnNldFBvc2l0aW9uKGN4LCBoICogMC4xNCkuc2V0U2NhbGUoTWF0aC5tYXgoMC44LCB3IC8gOTAwKSk7XG4gICAgfVxuXG4gICAgLy8gU2FmZSBjZW50cmFsIHdvcmtzcGFjZSBhcmVhIGJldHdlZW4gdG9wIEhVRCAoNjRweCkgYW5kIGJvdHRvbSBkb2NrICg3NnB4KVxuICAgIGNvbnN0IHRvcE1hcmdpbiA9IDcyO1xuICAgIGNvbnN0IGJvdHRvbU1hcmdpbiA9IDgwO1xuICAgIGNvbnN0IHVzYWJsZUggPSBNYXRoLm1heCgyNDAsIGggLSB0b3BNYXJnaW4gLSBib3R0b21NYXJnaW4pO1xuICAgIGNvbnN0IG1pZFkgPSB0b3BNYXJnaW4gKyB1c2FibGVIICogMC41O1xuXG4gICAgY29uc3QgaXNDb21wYWN0ID0gdyA8IDcyMCB8fCB1c2FibGVIIDwgMzYwO1xuICAgIGNvbnN0IHVuaXRTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgubWluKHcgLyAxMDgwLCB1c2FibGVIIC8gNTIwKSwgMC41OCwgMS4wOCk7XG5cbiAgICBjb25zdCBkeCA9IE1hdGgubWluKHcgKiAwLjMxLCBpc0NvbXBhY3QgPyB3ICogMC4zMyA6IDMzMCk7XG4gICAgY29uc3QgZHkgPSBNYXRoLm1pbih1c2FibGVIICogMC4yNywgaXNDb21wYWN0ID8gdXNhYmxlSCAqIDAuMjYgOiAxMzgpO1xuXG4gICAgY29uc3QgcG9zaXRpb25zOiBSZWNvcmQ8U3RhdGlvbklkLCB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0+ID0ge1xuICAgICAgZXZpZGVuY2U6IHsgeDogY3ggLSBkeCwgeTogbWlkWSAtIGR5IH0sXG4gICAgICBzdGF0czogeyB4OiBjeCArIGR4LCB5OiBtaWRZIC0gZHkgfSxcbiAgICAgIHN5bnRheDogeyB4OiBjeCAtIGR4LCB5OiBtaWRZICsgZHkgfSxcbiAgICAgIGZvcnVtOiB7IHg6IGN4ICsgZHgsIHk6IG1pZFkgKyBkeSB9LFxuICAgIH07XG5cbiAgICAoT2JqZWN0LmtleXMocG9zaXRpb25zKSBhcyBTdGF0aW9uSWRbXSkuZm9yRWFjaCgoaWQpID0+IHtcbiAgICAgIGNvbnN0IG5vZGUgPSB0aGlzLnN0YXRpb25zW2lkXTtcbiAgICAgIGlmICghbm9kZSkgcmV0dXJuO1xuICAgICAgY29uc3QgcG9zID0gcG9zaXRpb25zW2lkXTtcbiAgICAgIG5vZGUuYmFzZVNjYWxlID0gdW5pdFNjYWxlO1xuICAgICAgbm9kZS5jb250YWluZXIuc2V0UG9zaXRpb24ocG9zLngsIHBvcy55KS5zZXRTY2FsZSh1bml0U2NhbGUpO1xuXG4gICAgICAvLyBGaXQgc3ByaXRlIG5pY2VseSBpbnNpZGUgfjExOHB4IGJveCByZWdhcmRsZXNzIG9mIDUxMng1MTIgdnMgMjU2eDUxMlxuICAgICAgY29uc3Qgc3cgPSBub2RlLnNwcml0ZS53aWR0aCB8fCA1MTI7XG4gICAgICBjb25zdCBzaCA9IG5vZGUuc3ByaXRlLmhlaWdodCB8fCA1MTI7XG4gICAgICBjb25zdCBzcFNjYWxlID0gMTI4IC8gTWF0aC5tYXgoc3csIHNoKTtcbiAgICAgIG5vZGUuc3ByaXRlLnNldFNjYWxlKHNwU2NhbGUpO1xuICAgIH0pO1xuXG4gICAgaWYgKHRoaXMuY2VudGVyQ29udGFpbmVyKSB7XG4gICAgICBjb25zdCBjZW50ZXJTY2FsZSA9IHVuaXRTY2FsZSAqIDAuOTY7XG4gICAgICB0aGlzLmNlbnRlckNvbnRhaW5lci5zZXRQb3NpdGlvbihjeCwgbWlkWSkuc2V0U2NhbGUoY2VudGVyU2NhbGUpO1xuICAgICAgY29uc3QgYncgPSB0aGlzLmNlbnRlckJpbmRlci53aWR0aCB8fCAyNTY7XG4gICAgICBjb25zdCBiaCA9IHRoaXMuY2VudGVyQmluZGVyLmhlaWdodCB8fCA1MTI7XG4gICAgICB0aGlzLmNlbnRlckJpbmRlci5zZXRTY2FsZSgxMzIgLyBNYXRoLm1heChidywgYmgpKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVmcmVzaFN0YXRlVmlzdWFscygpOiB2b2lkIHtcbiAgICBjb25zdCBzdCA9IHRoaXMuZ2V0U3RhdGUoKTtcbiAgICBsZXQgZG9uZUNvdW50ID0gMDtcblxuICAgIChPYmplY3Qua2V5cyh0aGlzLnN0YXRpb25zKSBhcyBTdGF0aW9uSWRbXSkuZm9yRWFjaCgoaWQpID0+IHtcbiAgICAgIGNvbnN0IG5vZGUgPSB0aGlzLnN0YXRpb25zW2lkXTtcbiAgICAgIGlmICghbm9kZSkgcmV0dXJuO1xuICAgICAgY29uc3QgcHJvZyA9IHN0LnN0YXRpb25zW2lkXTtcbiAgICAgIGlmIChwcm9nLmNvbXBsZXRlZCkgZG9uZUNvdW50Kys7XG5cbiAgICAgIHRoaXMuZHJhd1BsYXF1ZShub2RlLnBsYXF1ZUJnLCBwcm9nLmNvbXBsZXRlZCwgbm9kZS5ob3ZlcmVkKTtcbiAgICAgIG5vZGUuc3RhdHVzVGV4dC5zZXRUZXh0KFxuICAgICAgICBwcm9nLmNvbXBsZXRlZFxuICAgICAgICAgID8gJ1ZFUklGSUVEIFx1MjcxMydcbiAgICAgICAgICA6IGAke3Byb2cuc29sdmVkQ291bnR9LyR7cHJvZy50b3RhbENvdW50fSBBVURJVEVEYCxcbiAgICAgICk7XG4gICAgICBub2RlLnN0YXR1c1RleHQuc2V0Q29sb3IocHJvZy5jb21wbGV0ZWQgPyAnIzgyZTNhYycgOiAnI2U1Yjg1YycpO1xuICAgICAgbm9kZS5zZWFsQmcuc2V0VmlzaWJsZShwcm9nLmNvbXBsZXRlZCk7XG4gICAgICBub2RlLnNlYWxUZXh0LnNldFZpc2libGUocHJvZy5jb21wbGV0ZWQpO1xuICAgICAgbm9kZS5nbG93LnNldFRpbnQocHJvZy5jb21wbGV0ZWQgPyAweDRmYjM3YyA6IDB4ZTViODVjKS5zZXRBbHBoYShwcm9nLmNvbXBsZXRlZCA/IDAuNDQgOiAwLjMpO1xuICAgIH0pO1xuXG4gICAgaWYgKHRoaXMuY2VudGVyUmluZyAmJiB0aGlzLmNlbnRlclN1YkxhYmVsKSB7XG4gICAgICB0aGlzLmNlbnRlclJpbmcuY2xlYXIoKTtcbiAgICAgIC8vIEJhY2tncm91bmQgdHJhY2tcbiAgICAgIHRoaXMuY2VudGVyUmluZy5saW5lU3R5bGUoNSwgMHgzYjMxMjQsIDAuNzUpO1xuICAgICAgdGhpcy5jZW50ZXJSaW5nLnN0cm9rZUNpcmNsZSgwLCAtOCwgNjYpO1xuXG4gICAgICAvLyBQcm9ncmVzcyBhcmNcbiAgICAgIGlmIChkb25lQ291bnQgPiAwKSB7XG4gICAgICAgIGNvbnN0IHN0YXJ0QW5nbGUgPSAtTWF0aC5QSSAvIDI7XG4gICAgICAgIGNvbnN0IGVuZEFuZ2xlID0gc3RhcnRBbmdsZSArIChNYXRoLlBJICogMiAqIGRvbmVDb3VudCkgLyA0O1xuICAgICAgICB0aGlzLmNlbnRlclJpbmcubGluZVN0eWxlKDUsIGRvbmVDb3VudCA9PT0gNCA/IDB4ZmZkNzc4IDogMHhjODk2M2UsIDEpO1xuICAgICAgICB0aGlzLmNlbnRlclJpbmcuYmVnaW5QYXRoKCk7XG4gICAgICAgIHRoaXMuY2VudGVyUmluZy5hcmMoMCwgLTgsIDY2LCBzdGFydEFuZ2xlLCBlbmRBbmdsZSwgZmFsc2UpO1xuICAgICAgICB0aGlzLmNlbnRlclJpbmcuc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuXG4gICAgICBpZiAoZG9uZUNvdW50ID09PSA0KSB7XG4gICAgICAgIHRoaXMuY2VudGVyTGFiZWwuc2V0VGV4dCgnUkVBRFkgVE8gUFVCTElTSCcpO1xuICAgICAgICB0aGlzLmNlbnRlclN1YkxhYmVsLnNldFRleHQoJ0NMSUNLIFRPIFBSSU5UIEJSSUVGJyk7XG4gICAgICAgIHRoaXMuY2VudGVyU3ViTGFiZWwuc2V0Q29sb3IoJyNmZmUyOWUnKTtcbiAgICAgICAgdGhpcy5jZW50ZXJHbG93LnNldEFscGhhKDAuNDIpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5jZW50ZXJMYWJlbC5zZXRUZXh0KCdGTEFHU0hJUCBET1NTSUVSJyk7XG4gICAgICAgIHRoaXMuY2VudGVyU3ViTGFiZWwuc2V0VGV4dChgJHtkb25lQ291bnR9IC8gNCBWRVJJRklFRGApO1xuICAgICAgICB0aGlzLmNlbnRlclN1YkxhYmVsLnNldENvbG9yKCcjZjZlZmUwJyk7XG4gICAgICAgIHRoaXMuY2VudGVyR2xvdy5zZXRBbHBoYSgwLjE0KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zaW1UaW1lICs9IGR0O1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIC8vIEdlbnRsZSBob3Zlci9icmVhdGhpbmcgYW5pbWF0aW9uIG9uIHN0YXRpb25zXG4gICAgKE9iamVjdC5rZXlzKHRoaXMuc3RhdGlvbnMpIGFzIFN0YXRpb25JZFtdKS5mb3JFYWNoKChpZCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBub2RlID0gdGhpcy5zdGF0aW9uc1tpZF07XG4gICAgICBpZiAoIW5vZGUpIHJldHVybjtcbiAgICAgIGNvbnN0IHRhcmdldFNjYWxlID0gbm9kZS5iYXNlU2NhbGUgKiAobm9kZS5ob3ZlcmVkID8gMS4wNyA6IDEuMCk7XG4gICAgICBjb25zdCBjdXIgPSBub2RlLmNvbnRhaW5lci5zY2FsZVg7XG4gICAgICBub2RlLmNvbnRhaW5lci5zZXRTY2FsZShQaGFzZXIuTWF0aC5MaW5lYXIoY3VyLCB0YXJnZXRTY2FsZSwgTWF0aC5taW4oMSwgZHQgKiAxMCkpKTtcbiAgICAgIG5vZGUuc3ByaXRlLnkgPSAtOCArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDEuOCArIGlkeCAqIDEuMykgKiAyLjI7XG4gICAgfSk7XG5cbiAgICAvLyBQdWxzZSBjZW50cmFsIGJpbmRlciBnbG93IHdoZW4gcmVhZHlcbiAgICBpZiAodGhpcy5jZW50ZXJHbG93KSB7XG4gICAgICBjb25zdCByZWFkeSA9IHRoaXMuZ2V0U3RhdGUoKS5wbGF5ZXIucmVhZHlUb1B1Ymxpc2g7XG4gICAgICBpZiAocmVhZHkpIHtcbiAgICAgICAgY29uc3QgcHVsc2UgPSAwLjM0ICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMy4yKSAqIDAuMTQ7XG4gICAgICAgIHRoaXMuY2VudGVyR2xvdy5zZXRBbHBoYShwdWxzZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRHJpZnQgZHVzdCBtb3Rlc1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLmR1c3RNb3Rlcykge1xuICAgICAgbS5kb3QueCArPSBtLnZ4ICogZHQgKyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKyBtLnBoYXNlKSAqIDQgKiBkdDtcbiAgICAgIG0uZG90LnkgKz0gbS52eSAqIGR0O1xuICAgICAgaWYgKG0uZG90LnkgPCAtMTApIHtcbiAgICAgICAgbS5kb3QueSA9IGggKyAxMDtcbiAgICAgICAgbS5kb3QueCA9IFBoYXNlci5NYXRoLkJldHdlZW4oMCwgdyk7XG4gICAgICB9XG4gICAgICBpZiAobS5kb3QueCA8IC0xMCkgbS5kb3QueCA9IHcgKyAxMDtcbiAgICAgIGlmIChtLmRvdC54ID4gdyArIDEwKSBtLmRvdC54ID0gLTEwO1xuICAgIH1cbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuc3RlcFNpbShkdCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHsgRG9zc2llckdhbWVTdGF0ZSwgU3RhdGlvbklkIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHtcbiAgRVZJREVOQ0VfU0xPVFMsXG4gIEVWSURFTkNFX1NQRUVDSF9JTlRSTyxcbiAgRk9SVU1fQ09NTUVOVFMsXG4gIFBVQkxJU0hFRF9CUklFRl9EQVRBLFxuICBSRVNFQVJDSF9FWENFUlBUUyxcbiAgU1RBVF9DSEFSVFMsXG4gIFNUQVRJT05fTUVUQSxcbiAgU1lOVEFYX1BBUkFHUkFQSCxcbiAgU1lOVEFYX1NMT1RTLFxuICBTdGF0Q2hhcnRDYXJkLFxufSBmcm9tICcuLi9kYXRhL2Rvc3NpZXJEYXRhJztcbmltcG9ydCB7IFNvdW5kRW5naW5lIH0gZnJvbSAnLi4vYXVkaW8vc291bmRFbmdpbmUnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFdvcmtzcGFjZVByb2dyZXNzIHtcbiAgZXZpZGVuY2VTb2x2ZWQ6IFJlY29yZDxzdHJpbmcsIHN0cmluZz47IC8vIHNsb3RJZCAtPiBleGNlcnB0SWRcbiAgc3RhdHNTb2x2ZWQ6IFJlY29yZDxzdHJpbmcsICdrZWVwJyB8ICdmaWx0ZXInPjtcbiAgc3ludGF4U29sdmVkOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+OyAvLyBzbG90SWQgLT4gbWFya1xuICBmb3J1bVNvbHZlZDogUmVjb3JkPHN0cmluZywgc3RyaW5nPjsgLy8gY29tbWVudElkIC0+IG9wdGlvbklkXG4gIHdyb25nQXR0ZW1wdHNCeUl0ZW06IFJlY29yZDxzdHJpbmcsIG51bWJlcj47XG59XG5cbmV4cG9ydCBjbGFzcyBFZGl0b3JpYWxVSSB7XG4gIHByaXZhdGUgYnVzOiBFdmVudEVtaXR0ZXI7XG4gIHByaXZhdGUgc291bmQ6IFNvdW5kRW5naW5lO1xuICBwcml2YXRlIGdldFN0YXRlOiAoKSA9PiBEb3NzaWVyR2FtZVN0YXRlO1xuICBwcml2YXRlIGdldFByb2dyZXNzOiAoKSA9PiBXb3Jrc3BhY2VQcm9ncmVzcztcbiAgcHJpdmF0ZSBvblNjb3JlRGVsdGE6IChwb2ludHM6IG51bWJlciwgaXRlbUtleTogc3RyaW5nLCBjb3JyZWN0OiBib29sZWFuKSA9PiB2b2lkO1xuICBwcml2YXRlIG9uUHJvZ3Jlc3NVcGRhdGVkOiAoKSA9PiB2b2lkO1xuXG4gIC8vIERPTSBlbGVtZW50c1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LWdhbWUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJhcicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGRlc2tEb2NrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Rlc2stZG9jaycpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRpbmVzc0NvdW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlYWRpbmVzcy1jb3VudCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRpbmVzc1BpcHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVhZGluZXNzLXBpcHMnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5IZWxwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1oZWxwJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blB1Ymxpc2ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXB1Ymxpc2gtYnJpZWYnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHdzQmFja2Ryb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd29ya3NwYWNlLWJhY2tkcm9wJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgd3NLaWNrZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd3Mta2lja2VyJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgd3NUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3cy10aXRsZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHdzUHJvZ3Jlc3NUYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd3MtcHJvZ3Jlc3MtdGFnJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgd3NDbG9zZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3cy1jbG9zZS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB3c0JvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd3MtYm9keScpIGFzIEhUTUxFbGVtZW50O1xuXG4gIC8vIFRyYW5zaWVudCBzZWxlY3Rpb24gc3RhdGVzXG4gIHByaXZhdGUgc2VsZWN0ZWRTcGluU2xvdElkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzZWxlY3RlZEV4Y2VycHRJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2VsZWN0ZWRTeW50YXhTbG90SWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNlbGVjdGVkUHVuY3RNYXJrOiAnLCcgfCAnOycgfCAnOicgfCAnXHUyMDE0JyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGFjdGl2ZUZvcnVtSWR4ID0gMDtcblxuICBjb25zdHJ1Y3RvcihvcHRzOiB7XG4gICAgYnVzOiBFdmVudEVtaXR0ZXI7XG4gICAgc291bmQ6IFNvdW5kRW5naW5lO1xuICAgIGdldFN0YXRlOiAoKSA9PiBEb3NzaWVyR2FtZVN0YXRlO1xuICAgIGdldFByb2dyZXNzOiAoKSA9PiBXb3Jrc3BhY2VQcm9ncmVzcztcbiAgICBvblNjb3JlRGVsdGE6IChwb2ludHM6IG51bWJlciwgaXRlbUtleTogc3RyaW5nLCBjb3JyZWN0OiBib29sZWFuKSA9PiB2b2lkO1xuICAgIG9uUHJvZ3Jlc3NVcGRhdGVkOiAoKSA9PiB2b2lkO1xuICB9KSB7XG4gICAgdGhpcy5idXMgPSBvcHRzLmJ1cztcbiAgICB0aGlzLnNvdW5kID0gb3B0cy5zb3VuZDtcbiAgICB0aGlzLmdldFN0YXRlID0gb3B0cy5nZXRTdGF0ZTtcbiAgICB0aGlzLmdldFByb2dyZXNzID0gb3B0cy5nZXRQcm9ncmVzcztcbiAgICB0aGlzLm9uU2NvcmVEZWx0YSA9IG9wdHMub25TY29yZURlbHRhO1xuICAgIHRoaXMub25Qcm9ncmVzc1VwZGF0ZWQgPSBvcHRzLm9uUHJvZ3Jlc3NVcGRhdGVkO1xuXG4gICAgdGhpcy5iaW5kR2xvYmFsQ29udHJvbHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEdsb2JhbENvbnRyb2xzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmJ1cy5lbWl0KCdnYW1lOnN0YXJ0Jyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkhlbHAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5idXMuZW1pdCgnc3RhdGlvbjpvcGVuJywgJ2hlbHAnKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5zb3VuZC50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdBdWRpbzogT2ZmJyA6ICdBdWRpbzogT24nO1xuICAgIH0pO1xuXG4gICAgdGhpcy53c0Nsb3NlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5UGFwZXJSdXN0bGUoKTtcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ3N0YXRpb246b3BlbicsIG51bGwpO1xuICAgIH0pO1xuXG4gICAgdGhpcy53c0JhY2tkcm9wLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGV2KSA9PiB7XG4gICAgICBpZiAoZXYudGFyZ2V0ID09PSB0aGlzLndzQmFja2Ryb3ApIHtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5UGFwZXJSdXN0bGUoKTtcbiAgICAgICAgdGhpcy5idXMuZW1pdCgnc3RhdGlvbjpvcGVuJywgbnVsbCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmRlc2tEb2NrLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1vcGVuLXN0YXRpb25dJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGlkID0gYnRuLmRhdGFzZXQub3BlblN0YXRpb24gYXMgU3RhdGlvbklkO1xuICAgICAgICB0aGlzLmJ1cy5lbWl0KCdzdGF0aW9uOm9wZW4nLCBpZCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUHVibGlzaC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmdldFN0YXRlKCkucGxheWVyLnJlYWR5VG9QdWJsaXNoKSB7XG4gICAgICAgIHRoaXMuYnVzLmVtaXQoJ2JyaWVmOnB1Ymxpc2gnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc291bmQucGxheUVycm9yQnV6eigpO1xuICAgICAgICB0aGlzLmJ1cy5lbWl0KCdkZXNrOm51ZGdlLXB1Ymxpc2gnKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzeW5jSHVkKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0ID0gdGhpcy5nZXRTdGF0ZSgpO1xuXG4gICAgaWYgKHN0LnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmh1ZEJhci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZGVza0RvY2suY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLndzQmFja2Ryb3AuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRCYXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICBpZiAoc3QuYWN0aXZlU3RhdGlvbiA9PT0gbnVsbCkge1xuICAgICAgdGhpcy5kZXNrRG9jay5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMud3NCYWNrZHJvcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5kZXNrRG9jay5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMud3NCYWNrZHJvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gYCR7c3Quc2NvcmV9IHB0c2A7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gdGhpcy5zb3VuZC5pc011dGVkKCkgPyAnQXVkaW86IE9mZicgOiAnQXVkaW86IE9uJztcblxuICAgIGxldCB2ZXJpZmllZENvdW50ID0gMDtcbiAgICAoWydldmlkZW5jZScsICdzdGF0cycsICdzeW50YXgnLCAnZm9ydW0nXSBhcyBTdGF0aW9uSWRbXSkuZm9yRWFjaCgoaWQpID0+IHtcbiAgICAgIGNvbnN0IHByb2cgPSBzdC5zdGF0aW9uc1tpZF07XG4gICAgICBpZiAocHJvZy5jb21wbGV0ZWQpIHZlcmlmaWVkQ291bnQrKztcblxuICAgICAgY29uc3QgcGlwID0gdGhpcy5yZWFkaW5lc3NQaXBzLnF1ZXJ5U2VsZWN0b3IoYFtkYXRhLXN0YXRpb249XCIke2lkfVwiXWApO1xuICAgICAgaWYgKHBpcCkgcGlwLmNsYXNzTGlzdC50b2dnbGUoJ2RvbmUnLCBwcm9nLmNvbXBsZXRlZCk7XG5cbiAgICAgIGNvbnN0IGJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoYGJhZGdlLSR7aWR9YCk7XG4gICAgICBpZiAoYmFkZ2UpIHtcbiAgICAgICAgYmFkZ2UudGV4dENvbnRlbnQgPSBwcm9nLmNvbXBsZXRlZCA/ICdcdTI3MTMnIDogYCR7cHJvZy5zb2x2ZWRDb3VudH0vJHtwcm9nLnRvdGFsQ291bnR9YDtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHBpbGwgPSB0aGlzLmRlc2tEb2NrLnF1ZXJ5U2VsZWN0b3IoYFtkYXRhLW9wZW4tc3RhdGlvbj1cIiR7aWR9XCJdYCk7XG4gICAgICBpZiAocGlsbCkgcGlsbC5jbGFzc0xpc3QudG9nZ2xlKCd2ZXJpZmllZCcsIHByb2cuY29tcGxldGVkKTtcbiAgICB9KTtcblxuICAgIHRoaXMucmVhZGluZXNzQ291bnQudGV4dENvbnRlbnQgPSBgJHt2ZXJpZmllZENvdW50fS80YDtcblxuICAgIGlmIChzdC5wbGF5ZXIucmVhZHlUb1B1Ymxpc2gpIHtcbiAgICAgIHRoaXMuYnRuUHVibGlzaC5jbGFzc0xpc3QuYWRkKCdyZWFkeScpO1xuICAgICAgdGhpcy5idG5QdWJsaXNoLnRleHRDb250ZW50ID0gc3QucHVibGlzaGVkID8gJ1ZpZXcgUHVibGlzaGVkIEJyaWVmJyA6ICdQdWJsaXNoIEJyaWVmIFx1MjYwNSc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYnRuUHVibGlzaC5jbGFzc0xpc3QucmVtb3ZlKCdyZWFkeScpO1xuICAgICAgdGhpcy5idG5QdWJsaXNoLnRleHRDb250ZW50ID0gYFB1Ymxpc2ggQnJpZWYgKCR7dmVyaWZpZWRDb3VudH0vNClgO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBvcGVuV29ya3NwYWNlKHRhcmdldDogU3RhdGlvbklkIHwgJ2JyaWVmJyB8ICdoZWxwJyB8IG51bGwpOiB2b2lkIHtcbiAgICB0aGlzLnNlbGVjdGVkU3BpblNsb3RJZCA9IG51bGw7XG4gICAgdGhpcy5zZWxlY3RlZEV4Y2VycHRJZCA9IG51bGw7XG4gICAgdGhpcy5zZWxlY3RlZFN5bnRheFNsb3RJZCA9IG51bGw7XG4gICAgdGhpcy5zZWxlY3RlZFB1bmN0TWFyayA9IG51bGw7XG5cbiAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICBpZiAoIXRhcmdldCkgcmV0dXJuO1xuXG4gICAgaWYgKHRhcmdldCA9PT0gJ2V2aWRlbmNlJykgdGhpcy5yZW5kZXJFdmlkZW5jZVN0YXRpb24oKTtcbiAgICBlbHNlIGlmICh0YXJnZXQgPT09ICdzdGF0cycpIHRoaXMucmVuZGVyU3RhdHNTdGF0aW9uKCk7XG4gICAgZWxzZSBpZiAodGFyZ2V0ID09PSAnc3ludGF4JykgdGhpcy5yZW5kZXJTeW50YXhTdGF0aW9uKCk7XG4gICAgZWxzZSBpZiAodGFyZ2V0ID09PSAnZm9ydW0nKSB0aGlzLnJlbmRlckZvcnVtU3RhdGlvbigpO1xuICAgIGVsc2UgaWYgKHRhcmdldCA9PT0gJ2JyaWVmJykgdGhpcy5yZW5kZXJQdWJsaXNoZWRCcmllZigpO1xuICAgIGVsc2UgaWYgKHRhcmdldCA9PT0gJ2hlbHAnKSB0aGlzLnJlbmRlckd1aWRlTW9kYWwoKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93RGVza051ZGdlKCk6IHZvaWQge1xuICAgIC8vIE9wZW4gYnJpZWYtbG9ja2VkIGluZm8gYmFubmVyIGluc2lkZSBIZWxwIG9yIHRvYXN0PyBMZXQncyBzaG93IGEgY2xlYW4gaW5saW5lIHRvYXN0IG9uIHRoZSBkZXNrLlxuICAgIGNvbnN0IGV4aXN0aW5nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Rlc2stdG9hc3QnKTtcbiAgICBpZiAoZXhpc3RpbmcpIGV4aXN0aW5nLnJlbW92ZSgpO1xuICAgIGNvbnN0IHRvYXN0ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgdG9hc3QuaWQgPSAnZGVzay10b2FzdCc7XG4gICAgdG9hc3Quc3R5bGUuY3NzVGV4dCA9XG4gICAgICAncG9zaXRpb246Zml4ZWQ7Ym90dG9tOjc4cHg7bGVmdDo1MCU7dHJhbnNmb3JtOnRyYW5zbGF0ZVgoLTUwJSk7ei1pbmRleDo1MDtiYWNrZ3JvdW5kOiMxODE2MTQ7Y29sb3I6I2Y2ZWZlMDtib3JkZXI6MS41cHggc29saWQgI2M4OTYzZTtwYWRkaW5nOjEwcHggMThweDtib3JkZXItcmFkaXVzOjhweDtmb250LXNpemU6MTMuNXB4O2ZvbnQtd2VpZ2h0OjYwMDtib3gtc2hhZG93OjAgOHB4IDI0cHggcmdiYSgwLDAsMCwwLjU1KTtwb2ludGVyLWV2ZW50czpub25lO3RleHQtYWxpZ246Y2VudGVyOyc7XG4gICAgY29uc3QgcmVtYWluaW5nID0gKFsnZXZpZGVuY2UnLCAnc3RhdHMnLCAnc3ludGF4JywgJ2ZvcnVtJ10gYXMgU3RhdGlvbklkW10pLmZpbHRlcihcbiAgICAgIChpZCkgPT4gIXRoaXMuZ2V0U3RhdGUoKS5zdGF0aW9uc1tpZF0uY29tcGxldGVkLFxuICAgICkubGVuZ3RoO1xuICAgIHRvYXN0LnRleHRDb250ZW50ID0gYFZlcmlmeSBhbGwgNCBlZGl0b3JpYWwgc3RhdGlvbnMgKCR7cmVtYWluaW5nfSByZW1haW5pbmcpIHRvIHVubG9jayBQdWJsaWNhdGlvbi5gO1xuICAgIGRvY3VtZW50LmJvZHkuYXBwZW5kQ2hpbGQodG9hc3QpO1xuICAgIHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHRvYXN0LnJlbW92ZSgpLCAyNjAwKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0RmVlZGJhY2soZWw6IEhUTUxFbGVtZW50IHwgbnVsbCwgdHlwZTogJ3N1Y2Nlc3MnIHwgJ2Vycm9yJyB8ICdpbmZvJywgbXNnOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAoIWVsKSByZXR1cm47XG4gICAgZWwuY2xhc3NOYW1lID0gYGZlZWRiYWNrLWJhbm5lciBzaG93ICR7dHlwZX1gO1xuICAgIGVsLmlubmVySFRNTCA9IG1zZztcbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gU1RBVElPTiBJOiBFVklERU5DRSBTV0FQXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgcHJpdmF0ZSByZW5kZXJFdmlkZW5jZVN0YXRpb24oZmVlZGJhY2s/OiB7IHR5cGU6ICdzdWNjZXNzJyB8ICdlcnJvcicgfCAnaW5mbyc7IG1zZzogc3RyaW5nIH0pOiB2b2lkIHtcbiAgICBjb25zdCBwcm9nID0gdGhpcy5nZXRQcm9ncmVzcygpO1xuICAgIGNvbnN0IHNvbHZlZENvdW50ID0gT2JqZWN0LmtleXMocHJvZy5ldmlkZW5jZVNvbHZlZCkubGVuZ3RoO1xuICAgIGNvbnN0IHRvdGFsID0gRVZJREVOQ0VfU0xPVFMubGVuZ3RoO1xuXG4gICAgdGhpcy53c0tpY2tlci50ZXh0Q29udGVudCA9ICdTdGF0aW9uIEkgXHUyMDIyIFJoZXRvcmljYWwgU3BpbiAmIFN0dWR5IEF1ZGl0JztcbiAgICB0aGlzLndzVGl0bGUudGV4dENvbnRlbnQgPSAnRXZpZGVuY2UgU3dhcCc7XG4gICAgdGhpcy53c1Byb2dyZXNzVGFnLnRleHRDb250ZW50ID0gc29sdmVkQ291bnQgPT09IHRvdGFsID8gJ1ZFUklGSUVEIFx1MjcxMycgOiBgJHtzb2x2ZWRDb3VudH0gLyAke3RvdGFsfSBTd2FwcGVkYDtcbiAgICB0aGlzLndzUHJvZ3Jlc3NUYWcuY2xhc3NMaXN0LnRvZ2dsZSgnZG9uZScsIHNvbHZlZENvdW50ID09PSB0b3RhbCk7XG5cbiAgICBjb25zdCB1c2VkRXhjZXJwdElkcyA9IG5ldyBTZXQoT2JqZWN0LnZhbHVlcyhwcm9nLmV2aWRlbmNlU29sdmVkKSk7XG5cbiAgICBjb25zdCBzcGVlY2hIdG1sID0gRVZJREVOQ0VfU0xPVFMubWFwKChzbG90LCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGlzU29sdmVkID0gQm9vbGVhbihwcm9nLmV2aWRlbmNlU29sdmVkW3Nsb3QuaWRdKTtcbiAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSB0aGlzLnNlbGVjdGVkU3BpblNsb3RJZCA9PT0gc2xvdC5pZDtcbiAgICAgIGNvbnN0IGxhYmVsID0gaXNTb2x2ZWQgPyBzbG90LnZlcmlmaWVkUmVwbGFjZW1lbnQgOiBzbG90LmZsYXdlZFF1b3RlO1xuICAgICAgY29uc3QgY2xzID0gaXNTb2x2ZWQgPyAnc3Bpbi1zbG90IHZlcmlmaWVkJyA6IGBzcGluLXNsb3Qke2lzU2VsZWN0ZWQgPyAnIHNlbGVjdGVkJyA6ICcnfWA7XG4gICAgICByZXR1cm4gYDxwIHN0eWxlPVwibWFyZ2luOjAgMCAxMnB4IDA7XCI+PHN0cm9uZz5DbGFpbSAke2lkeCArIDF9Ojwvc3Ryb25nPiA8c3BhbiBjbGFzcz1cIiR7Y2xzfVwiIGRhdGEtc3Bpbi1zbG90PVwiJHtzbG90LmlkfVwiPiR7bGFiZWx9PC9zcGFuPjwvcD5gO1xuICAgIH0pLmpvaW4oJycpO1xuXG4gICAgY29uc3QgZXhjZXJwdHNIdG1sID0gUkVTRUFSQ0hfRVhDRVJQVFMubWFwKChleCkgPT4ge1xuICAgICAgY29uc3QgaXNVc2VkID0gdXNlZEV4Y2VycHRJZHMuaGFzKGV4LmlkKTtcbiAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSB0aGlzLnNlbGVjdGVkRXhjZXJwdElkID09PSBleC5pZDtcbiAgICAgIHJldHVybiBgXG4gICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwiZXZpZGVuY2UtY2FyZCR7aXNVc2VkID8gJyB1c2VkJyA6ICcnfSR7aXNTZWxlY3RlZCA/ICcgc2VsZWN0ZWQnIDogJyd9XCIgZGF0YS1leGNlcnB0LWlkPVwiJHtleC5pZH1cIiBkcmFnZ2FibGU9XCIkeyFpc1VzZWR9XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImV2aWRlbmNlLXNvdXJjZVwiPiR7ZXguc291cmNlfSAke2lzVXNlZCA/ICdcdTIwMjIgVkVSSUZJRUQnIDogJyd9PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImV2aWRlbmNlLXF1b3RlXCI+XHUyMDFDJHtleC5xdW90ZX1cdTIwMUQ8L2Rpdj5cbiAgICAgICAgPC9idXR0b24+XG4gICAgICBgO1xuICAgIH0pLmpvaW4oJycpO1xuXG4gICAgdGhpcy53c0JvZHkuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIndzLWluc3RydWN0aW9uXCI+XG4gICAgICAgIDxzdHJvbmc+RWRpdG9yaWFsIFRhc2s6PC9zdHJvbmc+ICR7RVZJREVOQ0VfU1BFRUNIX0lOVFJPfVxuICAgICAgICA8ZW0+Q2xpY2sgYSBoaWdobGlnaHRlZCByZWQgY2xhaW0gKG9yIGRyYWcgYSB2ZXJpZmllZCBzdHVkeSBjYXJkIG9udG8gaXQpIHRvIHN3YXAgc3BpbiBmb3IgZW1waXJpY2FsIGRhdGEuPC9lbT5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBpZD1cImV2LWZlZWRiYWNrXCIgY2xhc3M9XCJmZWVkYmFjay1iYW5uZXJcIj48L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJzcGxpdC1ncmlkXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJlZGl0b3JpYWwtYm94XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImJveC1sYWJlbFwiPjxzcGFuPlB1YmxpYyBTcGVlY2ggVHJhbnNjcmlwdDwvc3Bhbj48c3Bhbj5Db3VuY2lsbWVtYmVyIEVsZW5hIFZhbmNlPC9zcGFuPjwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzcGVlY2gtcHJvc2VcIj4ke3NwZWVjaEh0bWx9PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZWRpdG9yaWFsLWJveFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJib3gtbGFiZWxcIj48c3Bhbj5QYWlyZWQgUmVzZWFyY2ggQXJjaGl2ZTwvc3Bhbj48c3Bhbj5TZWxlY3Qgb3IgRHJhZyB0byBTd2FwPC9zcGFuPjwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJldmlkZW5jZS1saXN0XCI+JHtleGNlcnB0c0h0bWx9PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICAke1xuICAgICAgICBzb2x2ZWRDb3VudCA9PT0gdG90YWxcbiAgICAgICAgICA/IGA8ZGl2IGNsYXNzPVwiZm9vdGVyLWJ0bi1yb3dcIj48YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cInByaW1hcnktY3RhXCIgaWQ9XCJidG4tZXYtZG9uZVwiIHN0eWxlPVwiZm9udC1zaXplOjE1cHg7cGFkZGluZzoxMHB4IDIycHg7XCI+U3RhdGlvbiBWZXJpZmllZCBcdTIwMTQgUmV0dXJuIHRvIERlc2s8L2J1dHRvbj48L2Rpdj5gXG4gICAgICAgICAgOiAnJ1xuICAgICAgfVxuICAgIGA7XG5cbiAgICBjb25zdCBmYiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdldi1mZWVkYmFjaycpO1xuICAgIGlmIChmZWVkYmFjaykgdGhpcy5zZXRGZWVkYmFjayhmYiwgZmVlZGJhY2sudHlwZSwgZmVlZGJhY2subXNnKTtcblxuICAgIC8vIENsaWNrICYgRHJhZy1Ecm9wIGJpbmRpbmdzXG4gICAgdGhpcy53c0JvZHkucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJ1tkYXRhLXNwaW4tc2xvdF0nKS5mb3JFYWNoKChzbG90RWwpID0+IHtcbiAgICAgIGNvbnN0IHNsb3RJZCA9IHNsb3RFbC5kYXRhc2V0LnNwaW5TbG90ITtcbiAgICAgIGlmIChwcm9nLmV2aWRlbmNlU29sdmVkW3Nsb3RJZF0pIHJldHVybjtcblxuICAgICAgc2xvdEVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgICBpZiAodGhpcy5zZWxlY3RlZEV4Y2VycHRJZCkge1xuICAgICAgICAgIHRoaXMuYXR0ZW1wdEV2aWRlbmNlU3dhcChzbG90SWQsIHRoaXMuc2VsZWN0ZWRFeGNlcnB0SWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuc2VsZWN0ZWRTcGluU2xvdElkID0gdGhpcy5zZWxlY3RlZFNwaW5TbG90SWQgPT09IHNsb3RJZCA/IG51bGwgOiBzbG90SWQ7XG4gICAgICAgICAgdGhpcy5yZW5kZXJFdmlkZW5jZVN0YXRpb24oe1xuICAgICAgICAgICAgdHlwZTogJ2luZm8nLFxuICAgICAgICAgICAgbXNnOiAnPHN0cm9uZz5DbGFpbSBzZWxlY3RlZC48L3N0cm9uZz4gTm93IGNsaWNrIHRoZSBtYXRjaGluZyB2ZXJpZmllZCByZXNlYXJjaCBzdHVkeSBleGNlcnB0IG9uIHRoZSByaWdodCB0byByZXBsYWNlIHRoaXMgcmhldG9yaWNhbCBzcGluLicsXG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICBzbG90RWwuYWRkRXZlbnRMaXN0ZW5lcignZHJhZ292ZXInLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHNsb3RFbC5jbGFzc0xpc3QuYWRkKCdzZWxlY3RlZCcpO1xuICAgICAgfSk7XG4gICAgICBzbG90RWwuYWRkRXZlbnRMaXN0ZW5lcignZHJhZ2xlYXZlJywgKCkgPT4ge1xuICAgICAgICBzbG90RWwuY2xhc3NMaXN0LnJlbW92ZSgnc2VsZWN0ZWQnKTtcbiAgICAgIH0pO1xuICAgICAgc2xvdEVsLmFkZEV2ZW50TGlzdGVuZXIoJ2Ryb3AnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGNvbnN0IGV4SWQgPSBlLmRhdGFUcmFuc2Zlcj8uZ2V0RGF0YSgndGV4dC9wbGFpbicpO1xuICAgICAgICBpZiAoZXhJZCkgdGhpcy5hdHRlbXB0RXZpZGVuY2VTd2FwKHNsb3RJZCwgZXhJZCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMud3NCb2R5LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1leGNlcnB0LWlkXScpLmZvckVhY2goKGNhcmRFbCkgPT4ge1xuICAgICAgY29uc3QgZXhJZCA9IGNhcmRFbC5kYXRhc2V0LmV4Y2VycHRJZCE7XG4gICAgICBpZiAodXNlZEV4Y2VycHRJZHMuaGFzKGV4SWQpKSByZXR1cm47XG5cbiAgICAgIGNhcmRFbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgICAgaWYgKHRoaXMuc2VsZWN0ZWRTcGluU2xvdElkKSB7XG4gICAgICAgICAgdGhpcy5hdHRlbXB0RXZpZGVuY2VTd2FwKHRoaXMuc2VsZWN0ZWRTcGluU2xvdElkLCBleElkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnNlbGVjdGVkRXhjZXJwdElkID0gdGhpcy5zZWxlY3RlZEV4Y2VycHRJZCA9PT0gZXhJZCA/IG51bGwgOiBleElkO1xuICAgICAgICAgIHRoaXMucmVuZGVyRXZpZGVuY2VTdGF0aW9uKHtcbiAgICAgICAgICAgIHR5cGU6ICdpbmZvJyxcbiAgICAgICAgICAgIG1zZzogJzxzdHJvbmc+UmVzZWFyY2ggZXhjZXJwdCBzZWxlY3RlZC48L3N0cm9uZz4gTm93IGNsaWNrIHRoZSBoaWdobGlnaHRlZCByZWQgc3BlZWNoIGNsYWltIGl0IHJlZnV0ZXMuJyxcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIGNhcmRFbC5hZGRFdmVudExpc3RlbmVyKCdkcmFnc3RhcnQnLCAoZSkgPT4ge1xuICAgICAgICBlLmRhdGFUcmFuc2Zlcj8uc2V0RGF0YSgndGV4dC9wbGFpbicsIGV4SWQpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWV2LWRvbmUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlQYXBlclJ1c3RsZSgpO1xuICAgICAgdGhpcy5idXMuZW1pdCgnc3RhdGlvbjpvcGVuJywgbnVsbCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGF0dGVtcHRFdmlkZW5jZVN3YXAoc2xvdElkOiBzdHJpbmcsIGV4Y2VycHRJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3Qgc2xvdCA9IEVWSURFTkNFX1NMT1RTLmZpbmQoKHMpID0+IHMuaWQgPT09IHNsb3RJZCk7XG4gICAgY29uc3QgZXhjZXJwdCA9IFJFU0VBUkNIX0VYQ0VSUFRTLmZpbmQoKGUpID0+IGUuaWQgPT09IGV4Y2VycHRJZCk7XG4gICAgaWYgKCFzbG90IHx8ICFleGNlcnB0KSByZXR1cm47XG5cbiAgICB0aGlzLnNlbGVjdGVkU3BpblNsb3RJZCA9IG51bGw7XG4gICAgdGhpcy5zZWxlY3RlZEV4Y2VycHRJZCA9IG51bGw7XG5cbiAgICBpZiAoc2xvdC5jb3JyZWN0RXhjZXJwdElkID09PSBleGNlcnB0SWQpIHtcbiAgICAgIHRoaXMuZ2V0UHJvZ3Jlc3MoKS5ldmlkZW5jZVNvbHZlZFtzbG90SWRdID0gZXhjZXJwdElkO1xuICAgICAgdGhpcy5vblNjb3JlRGVsdGEoMTAwLCBgZXZfJHtzbG90SWR9YCwgdHJ1ZSk7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlWZXJpZnlDaGltZSgpO1xuICAgICAgdGhpcy5vblByb2dyZXNzVXBkYXRlZCgpO1xuICAgICAgdGhpcy5yZW5kZXJFdmlkZW5jZVN0YXRpb24oe1xuICAgICAgICB0eXBlOiAnc3VjY2VzcycsXG4gICAgICAgIG1zZzogYDxzdHJvbmc+VmVyaWZpZWQgU3dhcCAoJHtzbG90LmZhbGxhY3lMYWJlbH0gZXhwb3NlZCkhPC9zdHJvbmc+ICR7c2xvdC5leHBsYW5hdGlvbn1gLFxuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMub25TY29yZURlbHRhKDAsIGBldl8ke3Nsb3RJZH1gLCBmYWxzZSk7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlFcnJvckJ1enooKTtcbiAgICAgIGNvbnN0IHJlYXNvbiA9IGV4Y2VycHQuaXNEaXN0cmFjdG9yXG4gICAgICAgID8gZXhjZXJwdC5kaXN0cmFjdG9yUmVhc29uIVxuICAgICAgICA6ICdUaGF0IGRhdGFzZXQgaXMgdmVyaWZpZWQsIGJ1dCBpdCBhZGRyZXNzZXMgYSBkaWZmZXJlbnQgY2xhaW0gaW4gdGhlIHNwZWVjaC4gTWF0Y2ggdGhlIHRvcGljIChncmlkbG9jaywgcmV0YWlsIHJldmVudWUsIG9yIGFpciBxdWFsaXR5KS4nO1xuICAgICAgdGhpcy5yZW5kZXJFdmlkZW5jZVN0YXRpb24oe1xuICAgICAgICB0eXBlOiAnZXJyb3InLFxuICAgICAgICBtc2c6IGA8c3Ryb25nPk1pc21hdGNoOjwvc3Ryb25nPiAke3JlYXNvbn1gLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAvLyBTVEFUSU9OIElJOiBNSVNMRUFESU5HIFNUQVRJU1RJQ1NcbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICBwcml2YXRlIHJlbmRlclN0YXRzU3RhdGlvbihmZWVkYmFjaz86IHsgdHlwZTogJ3N1Y2Nlc3MnIHwgJ2Vycm9yJyB8ICdpbmZvJzsgbXNnOiBzdHJpbmcgfSk6IHZvaWQge1xuICAgIGNvbnN0IHByb2cgPSB0aGlzLmdldFByb2dyZXNzKCk7XG4gICAgY29uc3Qgc29sdmVkQ291bnQgPSBPYmplY3Qua2V5cyhwcm9nLnN0YXRzU29sdmVkKS5sZW5ndGg7XG4gICAgY29uc3QgdG90YWwgPSBTVEFUX0NIQVJUUy5sZW5ndGg7XG5cbiAgICB0aGlzLndzS2lja2VyLnRleHRDb250ZW50ID0gJ1N0YXRpb24gSUkgXHUyMDIyIERhdGEgJiBQb2xsaW5nIEF1ZGl0JztcbiAgICB0aGlzLndzVGl0bGUudGV4dENvbnRlbnQgPSAnTWlzbGVhZGluZyBTdGF0aXN0aWNzJztcbiAgICB0aGlzLndzUHJvZ3Jlc3NUYWcudGV4dENvbnRlbnQgPSBzb2x2ZWRDb3VudCA9PT0gdG90YWwgPyAnVkVSSUZJRUQgXHUyNzEzJyA6IGAke3NvbHZlZENvdW50fSAvICR7dG90YWx9IEF1ZGl0ZWRgO1xuICAgIHRoaXMud3NQcm9ncmVzc1RhZy5jbGFzc0xpc3QudG9nZ2xlKCdkb25lJywgc29sdmVkQ291bnQgPT09IHRvdGFsKTtcblxuICAgIGNvbnN0IGNhcmRzSHRtbCA9IFNUQVRfQ0hBUlRTLm1hcCgoY2FyZCkgPT4ge1xuICAgICAgY29uc3QgdmVyZGljdCA9IHByb2cuc3RhdHNTb2x2ZWRbY2FyZC5pZF07XG4gICAgICBjb25zdCBjbHMgPSB2ZXJkaWN0XG4gICAgICAgID8gdmVyZGljdCA9PT0gJ2tlZXAnXG4gICAgICAgICAgPyAnY2hhcnQtY2FyZCByZXNvbHZlZC12YWxpZCdcbiAgICAgICAgICA6ICdjaGFydC1jYXJkIHJlc29sdmVkLWZpbHRlcmVkJ1xuICAgICAgICA6ICdjaGFydC1jYXJkJztcblxuICAgICAgcmV0dXJuIGBcbiAgICAgICAgPGRpdiBjbGFzcz1cIiR7Y2xzfVwiPlxuICAgICAgICAgIDxoMyBjbGFzcz1cImNoYXJ0LXRpdGxlXCI+JHtjYXJkLnRpdGxlfTwvaDM+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNoYXJ0LXN2Zy13cmFwXCI+JHt0aGlzLmJ1aWxkQ2hhcnRTdmcoY2FyZC5jaGFydFR5cGUpfTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjaGFydC1tZXRhXCI+JHtjYXJkLm1ldGhvZG9sb2d5fTwvZGl2PlxuICAgICAgICAgICR7XG4gICAgICAgICAgICB2ZXJkaWN0XG4gICAgICAgICAgICAgID8gYDxkaXYgY2xhc3M9XCJ2ZXJkaWN0LXBpbGwgJHt2ZXJkaWN0ID09PSAna2VlcCcgPyAndmFsaWQnIDogJ2ZpbHRlcmVkJ31cIj4ke1xuICAgICAgICAgICAgICAgICAgdmVyZGljdCA9PT0gJ2tlZXAnID8gJ1x1MjcxMyBLRVBUOiAnIDogJ1x1MjcxNSBGSUxURVJFRCBPVVQ6ICdcbiAgICAgICAgICAgICAgICB9JHtjYXJkLmZsYXdOYW1lfTwvZGl2PmBcbiAgICAgICAgICAgICAgOiBgPGRpdiBjbGFzcz1cImNoYXJ0LWFjdGlvbnNcIj5cbiAgICAgICAgICAgICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwiYnRuLWtlZXBcIiBkYXRhLWNoYXJ0LWlkPVwiJHtjYXJkLmlkfVwiIGRhdGEtYWN0aW9uPVwia2VlcFwiPktlZXAgKFZhbGlkKTwvYnV0dG9uPlxuICAgICAgICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJidG4tZmlsdGVyXCIgZGF0YS1jaGFydC1pZD1cIiR7Y2FyZC5pZH1cIiBkYXRhLWFjdGlvbj1cImZpbHRlclwiPkZpbHRlciBPdXQgKEJpYXNlZCk8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICA8L2Rpdj5gXG4gICAgICAgICAgfVxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgfSkuam9pbignJyk7XG5cbiAgICB0aGlzLndzQm9keS5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwid3MtaW5zdHJ1Y3Rpb25cIj5cbiAgICAgICAgPHN0cm9uZz5FZGl0b3JpYWwgVGFzazo8L3N0cm9uZz4gSW5zcGVjdCBhbGwgZm91ciBwb2xpY3kgY2hhcnRzIGFuZCBwb2xscy4gPHN0cm9uZz5GaWx0ZXIgT3V0PC9zdHJvbmc+IG1hbmlwdWxhdGVkIGdyYXBoaWNzICh0cnVuY2F0ZWQgYXhlcywgYmlhc2VkIHNhbXBsZXMsIG9yIHNwdXJpb3VzIGNvcnJlbGF0aW9ucykgYW5kIDxzdHJvbmc+S2VlcDwvc3Ryb25nPiB0aGUgcmVwcmVzZW50YXRpdmUgbG9uZ2l0dWRpbmFsIGRhdGFzZXQuXG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgaWQ9XCJzdC1mZWVkYmFja1wiIGNsYXNzPVwiZmVlZGJhY2stYmFubmVyXCI+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiY2hhcnRzLWdyaWRcIj4ke2NhcmRzSHRtbH08L2Rpdj5cbiAgICAgICR7XG4gICAgICAgIHNvbHZlZENvdW50ID09PSB0b3RhbFxuICAgICAgICAgID8gYDxkaXYgY2xhc3M9XCJmb290ZXItYnRuLXJvd1wiPjxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwicHJpbWFyeS1jdGFcIiBpZD1cImJ0bi1zdC1kb25lXCIgc3R5bGU9XCJmb250LXNpemU6MTVweDtwYWRkaW5nOjEwcHggMjJweDtcIj5EYXRhIFZlcmlmaWVkIFx1MjAxNCBSZXR1cm4gdG8gRGVzazwvYnV0dG9uPjwvZGl2PmBcbiAgICAgICAgICA6ICcnXG4gICAgICB9XG4gICAgYDtcblxuICAgIGNvbnN0IGZiID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0LWZlZWRiYWNrJyk7XG4gICAgaWYgKGZlZWRiYWNrKSB0aGlzLnNldEZlZWRiYWNrKGZiLCBmZWVkYmFjay50eXBlLCBmZWVkYmFjay5tc2cpO1xuXG4gICAgdGhpcy53c0JvZHkucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLWNoYXJ0LWlkXScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBpZCA9IGJ0bi5kYXRhc2V0LmNoYXJ0SWQhO1xuICAgICAgICBjb25zdCBhY3Rpb24gPSBidG4uZGF0YXNldC5hY3Rpb24gYXMgJ2tlZXAnIHwgJ2ZpbHRlcic7XG4gICAgICAgIGNvbnN0IGNhcmQgPSBTVEFUX0NIQVJUUy5maW5kKChjKSA9PiBjLmlkID09PSBpZCk7XG4gICAgICAgIGlmICghY2FyZCkgcmV0dXJuO1xuXG4gICAgICAgIGNvbnN0IGlzQ29ycmVjdCA9IChhY3Rpb24gPT09ICdrZWVwJyAmJiBjYXJkLmlzVmFsaWQpIHx8IChhY3Rpb24gPT09ICdmaWx0ZXInICYmICFjYXJkLmlzVmFsaWQpO1xuICAgICAgICBpZiAoaXNDb3JyZWN0KSB7XG4gICAgICAgICAgdGhpcy5nZXRQcm9ncmVzcygpLnN0YXRzU29sdmVkW2lkXSA9IGFjdGlvbjtcbiAgICAgICAgICB0aGlzLm9uU2NvcmVEZWx0YSgxMDAsIGBzdF8ke2lkfWAsIHRydWUpO1xuICAgICAgICAgIHRoaXMuc291bmQucGxheVZlcmlmeUNoaW1lKCk7XG4gICAgICAgICAgdGhpcy5vblByb2dyZXNzVXBkYXRlZCgpO1xuICAgICAgICAgIHRoaXMucmVuZGVyU3RhdHNTdGF0aW9uKHtcbiAgICAgICAgICAgIHR5cGU6ICdzdWNjZXNzJyxcbiAgICAgICAgICAgIG1zZzogYDxzdHJvbmc+JHtjYXJkLmZsYXdOYW1lfTo8L3N0cm9uZz4gJHtjYXJkLmV4cGxhbmF0aW9ufWAsXG4gICAgICAgICAgfSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5vblNjb3JlRGVsdGEoMCwgYHN0XyR7aWR9YCwgZmFsc2UpO1xuICAgICAgICAgIHRoaXMuc291bmQucGxheUVycm9yQnV6eigpO1xuICAgICAgICAgIGNvbnN0IGhpbnQgPSBjYXJkLmlzVmFsaWRcbiAgICAgICAgICAgID8gJ0xvb2sgY2xvc2VseSBhdCB0aGUgWS1heGlzIGJhc2VsaW5lIChzdGFydHMgYXQgMCksIDUteWVhciB0aW1lZnJhbWUsIGFuZCBjb250cm9sIGNvcnJpZG9yXHUyMDE0dGhpcyBkYXRhc2V0IGlzIGFjdHVhbGx5IHJpZ29yb3VzIGFuZCB2YWxpZCEnXG4gICAgICAgICAgICA6IGBMb29rIGNsb3NlciBhdCB0aGUgY2hhcnRcdTIwMTlzIHNjYWxlLCBzYW1wbGUsIG9yIGNhdXNhbCBjbGFpbTogd2F0Y2ggb3V0IGZvciBhIDxzdHJvbmc+JHtjYXJkLmZsYXdOYW1lfTwvc3Ryb25nPi5gO1xuICAgICAgICAgIHRoaXMucmVuZGVyU3RhdHNTdGF0aW9uKHtcbiAgICAgICAgICAgIHR5cGU6ICdlcnJvcicsXG4gICAgICAgICAgICBtc2c6IGA8c3Ryb25nPkF1ZGl0IFdhcm5pbmc6PC9zdHJvbmc+ICR7aGludH1gLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3QtZG9uZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheVBhcGVyUnVzdGxlKCk7XG4gICAgICB0aGlzLmJ1cy5lbWl0KCdzdGF0aW9uOm9wZW4nLCBudWxsKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRDaGFydFN2Zyh0eXBlOiBTdGF0Q2hhcnRDYXJkWydjaGFydFR5cGUnXSk6IHN0cmluZyB7XG4gICAgaWYgKHR5cGUgPT09ICd0cnVuY2F0ZWQtYmFyJykge1xuICAgICAgcmV0dXJuIGBcbiAgICAgICAgPHN2ZyB2aWV3Qm94PVwiMCAwIDI4MCAxMThcIiB3aWR0aD1cIjEwMCVcIiBoZWlnaHQ9XCI4NFwiIGFyaWEtbGFiZWw9XCJUcnVuY2F0ZWQgWS1heGlzIGJhciBjaGFydFwiPlxuICAgICAgICAgIDxsaW5lIHgxPVwiNDJcIiB5MT1cIjEyXCIgeDI9XCI0MlwiIHkyPVwiOTJcIiBzdHJva2U9XCIjMzMzXCIgc3Ryb2tlLXdpZHRoPVwiMS41XCIvPlxuICAgICAgICAgIDxsaW5lIHgxPVwiNDJcIiB5MT1cIjkyXCIgeDI9XCIyNjVcIiB5Mj1cIjkyXCIgc3Ryb2tlPVwiIzMzM1wiIHN0cm9rZS13aWR0aD1cIjEuNVwiLz5cbiAgICAgICAgICA8dGV4dCB4PVwiMzZcIiB5PVwiMThcIiBmb250LXNpemU9XCIxMFwiIHRleHQtYW5jaG9yPVwiZW5kXCIgZmlsbD1cIiNhODMyMmRcIiBmb250LXdlaWdodD1cImJvbGRcIj4xMDAlPC90ZXh0PlxuICAgICAgICAgIDx0ZXh0IHg9XCIzNlwiIHk9XCI1NVwiIGZvbnQtc2l6ZT1cIjEwXCIgdGV4dC1hbmNob3I9XCJlbmRcIiBmaWxsPVwiI2E4MzIyZFwiIGZvbnQtd2VpZ2h0PVwiYm9sZFwiPjk4JTwvdGV4dD5cbiAgICAgICAgICA8dGV4dCB4PVwiMzZcIiB5PVwiOTJcIiBmb250LXNpemU9XCIxMFwiIHRleHQtYW5jaG9yPVwiZW5kXCIgZmlsbD1cIiNhODMyMmRcIiBmb250LXdlaWdodD1cImJvbGRcIj45NiU8L3RleHQ+XG4gICAgICAgICAgPHJlY3QgeD1cIjc0XCIgeT1cIjE4XCIgd2lkdGg9XCI0OFwiIGhlaWdodD1cIjc0XCIgZmlsbD1cIiNjODk2M2VcIi8+XG4gICAgICAgICAgPHJlY3QgeD1cIjE2NlwiIHk9XCI2NFwiIHdpZHRoPVwiNDhcIiBoZWlnaHQ9XCIyOFwiIGZpbGw9XCIjYTgzMjJkXCIvPlxuICAgICAgICAgIDx0ZXh0IHg9XCI5OFwiIHk9XCIxMDZcIiBmb250LXNpemU9XCIxMFwiIHRleHQtYW5jaG9yPVwibWlkZGxlXCIgZmlsbD1cIiMyMjJcIj5CZWZvcmUgKDk5LjYlKTwvdGV4dD5cbiAgICAgICAgICA8dGV4dCB4PVwiMTkwXCIgeT1cIjEwNlwiIGZvbnQtc2l6ZT1cIjEwXCIgdGV4dC1hbmNob3I9XCJtaWRkbGVcIiBmaWxsPVwiIzIyMlwiPkFmdGVyICg5OC40JSk8L3RleHQ+XG4gICAgICAgICAgPHRleHQgeD1cIjE1NVwiIHk9XCIxMlwiIGZvbnQtc2l6ZT1cIjkuNVwiIHRleHQtYW5jaG9yPVwibWlkZGxlXCIgZmlsbD1cIiNhODMyMmRcIiBmb250LXdlaWdodD1cImJvbGRcIj5ZLUF4aXMgc3RhcnRzIGF0IDk2JSE8L3RleHQ+XG4gICAgICAgIDwvc3ZnPlxuICAgICAgYDtcbiAgICB9XG4gICAgaWYgKHR5cGUgPT09ICdsb25naXR1ZGluYWwtZHVhbCcpIHtcbiAgICAgIHJldHVybiBgXG4gICAgICAgIDxzdmcgdmlld0JveD1cIjAgMCAyODAgMTE4XCIgd2lkdGg9XCIxMDAlXCIgaGVpZ2h0PVwiODRcIiBhcmlhLWxhYmVsPVwiWmVyby1iYXNlZCA1LXllYXIgbG9uZ2l0dWRpbmFsIGNoYXJ0XCI+XG4gICAgICAgICAgPGxpbmUgeDE9XCI0MFwiIHkxPVwiMTRcIiB4Mj1cIjQwXCIgeTI9XCI5MlwiIHN0cm9rZT1cIiMzMzNcIiBzdHJva2Utd2lkdGg9XCIxLjVcIi8+XG4gICAgICAgICAgPGxpbmUgeDE9XCI0MFwiIHkxPVwiOTJcIiB4Mj1cIjI2NVwiIHkyPVwiOTJcIiBzdHJva2U9XCIjMzMzXCIgc3Ryb2tlLXdpZHRoPVwiMS41XCIvPlxuICAgICAgICAgIDx0ZXh0IHg9XCIzNFwiIHk9XCIxOFwiIGZvbnQtc2l6ZT1cIjEwXCIgdGV4dC1hbmNob3I9XCJlbmRcIiBmaWxsPVwiIzI2NmE0YVwiPjEwMDwvdGV4dD5cbiAgICAgICAgICA8dGV4dCB4PVwiMzRcIiB5PVwiNTVcIiBmb250LXNpemU9XCIxMFwiIHRleHQtYW5jaG9yPVwiZW5kXCIgZmlsbD1cIiMyNjZhNGFcIj41MDwvdGV4dD5cbiAgICAgICAgICA8dGV4dCB4PVwiMzRcIiB5PVwiOTJcIiBmb250LXNpemU9XCIxMFwiIHRleHQtYW5jaG9yPVwiZW5kXCIgZmlsbD1cIiMyNjZhNGFcIj4wPC90ZXh0PlxuICAgICAgICAgIDxwb2x5bGluZSBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiMyNjZhNGFcIiBzdHJva2Utd2lkdGg9XCIyLjVcIiBwb2ludHM9XCI1OCwyOCAxMTAsMzAgMTYyLDQwIDIxNCw0OCAyNTAsNTJcIi8+XG4gICAgICAgICAgPHBvbHlsaW5lIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiI2M4OTYzZVwiIHN0cm9rZS13aWR0aD1cIjIuNVwiIHN0cm9rZS1kYXNoYXJyYXk9XCI0IDNcIiBwb2ludHM9XCI1OCwzNCAxMTAsMzYgMTYyLDQ4IDIxNCw1NSAyNTAsNTlcIi8+XG4gICAgICAgICAgPHRleHQgeD1cIjU4XCIgeT1cIjEwNlwiIGZvbnQtc2l6ZT1cIjkuNVwiIHRleHQtYW5jaG9yPVwibWlkZGxlXCIgZmlsbD1cIiMzMzNcIj5ZciAxPC90ZXh0PlxuICAgICAgICAgIDx0ZXh0IHg9XCIxNjJcIiB5PVwiMTA2XCIgZm9udC1zaXplPVwiOS41XCIgdGV4dC1hbmNob3I9XCJtaWRkbGVcIiBmaWxsPVwiIzMzM1wiPllyIDMgKFBpbG90KTwvdGV4dD5cbiAgICAgICAgICA8dGV4dCB4PVwiMjUwXCIgeT1cIjEwNlwiIGZvbnQtc2l6ZT1cIjkuNVwiIHRleHQtYW5jaG9yPVwibWlkZGxlXCIgZmlsbD1cIiMzMzNcIj5ZciA1PC90ZXh0PlxuICAgICAgICAgIDx0ZXh0IHg9XCIxNTZcIiB5PVwiMTRcIiBmb250LXNpemU9XCI5LjVcIiB0ZXh0LWFuY2hvcj1cIm1pZGRsZVwiIGZpbGw9XCIjMjY2YTRhXCIgZm9udC13ZWlnaHQ9XCJib2xkXCI+Tk9cdTIwODIgKC0xOSUpICZhbXA7IERlbGF5ICgtMjIlKSBcdTIwMjIgQmFzZSA9IDA8L3RleHQ+XG4gICAgICAgIDwvc3ZnPlxuICAgICAgYDtcbiAgICB9XG4gICAgaWYgKHR5cGUgPT09ICdiaWFzZWQtcG9sbCcpIHtcbiAgICAgIHJldHVybiBgXG4gICAgICAgIDxzdmcgdmlld0JveD1cIjAgMCAyODAgMTE4XCIgd2lkdGg9XCIxMDAlXCIgaGVpZ2h0PVwiODRcIiBhcmlhLWxhYmVsPVwiQmlhc2VkIG9ubGluZSBwb2xsIGNoYXJ0XCI+XG4gICAgICAgICAgPHJlY3QgeD1cIjI0XCIgeT1cIjM0XCIgd2lkdGg9XCIyMTJcIiBoZWlnaHQ9XCIyNlwiIHJ4PVwiNFwiIGZpbGw9XCIjYTgzMjJkXCIvPlxuICAgICAgICAgIDxyZWN0IHg9XCIyMzZcIiB5PVwiMzRcIiB3aWR0aD1cIjIwXCIgaGVpZ2h0PVwiMjZcIiByeD1cIjRcIiBmaWxsPVwiIzI2NmE0YVwiLz5cbiAgICAgICAgICA8dGV4dCB4PVwiMTMwXCIgeT1cIjUxXCIgZm9udC1zaXplPVwiMTFcIiB0ZXh0LWFuY2hvcj1cIm1pZGRsZVwiIGZpbGw9XCIjZmZmXCIgZm9udC13ZWlnaHQ9XCJib2xkXCI+OTIlIE9QUE9TRTwvdGV4dD5cbiAgICAgICAgICA8dGV4dCB4PVwiMTQwXCIgeT1cIjIwXCIgZm9udC1zaXplPVwiMTBcIiB0ZXh0LWFuY2hvcj1cIm1pZGRsZVwiIGZpbGw9XCIjMjIyXCIgZm9udC13ZWlnaHQ9XCJib2xkXCI+XHUyMDFDU2hvdWxkIGdyZWVkeSB0b2xscyBwdW5pc2ggZHJpdmVycz9cdTIwMUQ8L3RleHQ+XG4gICAgICAgICAgPHRleHQgeD1cIjE0MFwiIHk9XCI4NFwiIGZvbnQtc2l6ZT1cIjEwXCIgdGV4dC1hbmNob3I9XCJtaWRkbGVcIiBmaWxsPVwiIzZlMWMxOFwiPlNhbXBsZTogMTE0IEdhcmFnZSBQYXNzaG9sZGVycyBPbmx5PC90ZXh0PlxuICAgICAgICAgIDx0ZXh0IHg9XCIxNDBcIiB5PVwiMTAwXCIgZm9udC1zaXplPVwiOS41XCIgdGV4dC1hbmNob3I9XCJtaWRkbGVcIiBmaWxsPVwiIzU1NVwiPigwIHRyYW5zaXQgcmlkZXJzIG9yIHJlc2lkZW50cyBzdXJ2ZXllZCk8L3RleHQ+XG4gICAgICAgIDwvc3ZnPlxuICAgICAgYDtcbiAgICB9XG4gICAgcmV0dXJuIGBcbiAgICAgIDxzdmcgdmlld0JveD1cIjAgMCAyODAgMTE4XCIgd2lkdGg9XCIxMDAlXCIgaGVpZ2h0PVwiODRcIiBhcmlhLWxhYmVsPVwiU3B1cmlvdXMgY29ycmVsYXRpb24gY2hhcnRcIj5cbiAgICAgICAgPGxpbmUgeDE9XCIzNlwiIHkxPVwiMTZcIiB4Mj1cIjM2XCIgeTI9XCI5MlwiIHN0cm9rZT1cIiMzMzNcIiBzdHJva2Utd2lkdGg9XCIxLjVcIi8+XG4gICAgICAgIDxsaW5lIHgxPVwiMzZcIiB5MT1cIjkyXCIgeDI9XCIyNjJcIiB5Mj1cIjkyXCIgc3Ryb2tlPVwiIzMzM1wiIHN0cm9rZS13aWR0aD1cIjEuNVwiLz5cbiAgICAgICAgPHBvbHlsaW5lIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiI2M4OTYzZVwiIHN0cm9rZS13aWR0aD1cIjIuNVwiIHBvaW50cz1cIjU0LDgwIDExOCw1OCAxODQsMzIgMjQ2LDI0XCIvPlxuICAgICAgICA8cG9seWxpbmUgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjYTgzMjJkXCIgc3Ryb2tlLXdpZHRoPVwiMi41XCIgc3Ryb2tlLWRhc2hhcnJheT1cIjUgM1wiIHBvaW50cz1cIjU0LDg0IDExOCw2MiAxODQsMzcgMjQ2LDI4XCIvPlxuICAgICAgICA8dGV4dCB4PVwiNTRcIiB5PVwiMTA2XCIgZm9udC1zaXplPVwiOS41XCIgdGV4dC1hbmNob3I9XCJtaWRkbGVcIiBmaWxsPVwiIzMzM1wiPk1heTwvdGV4dD5cbiAgICAgICAgPHRleHQgeD1cIjExOFwiIHk9XCIxMDZcIiBmb250LXNpemU9XCI5LjVcIiB0ZXh0LWFuY2hvcj1cIm1pZGRsZVwiIGZpbGw9XCIjMzMzXCI+SnVuPC90ZXh0PlxuICAgICAgICA8dGV4dCB4PVwiMTg0XCIgeT1cIjEwNlwiIGZvbnQtc2l6ZT1cIjkuNVwiIHRleHQtYW5jaG9yPVwibWlkZGxlXCIgZmlsbD1cIiMzMzNcIj5KdWw8L3RleHQ+XG4gICAgICAgIDx0ZXh0IHg9XCIyNDZcIiB5PVwiMTA2XCIgZm9udC1zaXplPVwiOS41XCIgdGV4dC1hbmNob3I9XCJtaWRkbGVcIiBmaWxsPVwiIzMzM1wiPkF1ZzwvdGV4dD5cbiAgICAgICAgPHRleHQgeD1cIjE1MFwiIHk9XCIxNFwiIGZvbnQtc2l6ZT1cIjkuNVwiIHRleHQtYW5jaG9yPVwibWlkZGxlXCIgZmlsbD1cIiNhODMyMmRcIiBmb250LXdlaWdodD1cImJvbGRcIj5JY2UgQ3JlYW0gKCQpIHZzLiBCaWtlIEluY2lkZW50czwvdGV4dD5cbiAgICAgIDwvc3ZnPlxuICAgIGA7XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIC8vIFNUQVRJT04gSUlJOiBQVU5DVFVBVElPTiBQVVpaTEVcbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICBwcml2YXRlIHJlbmRlclN5bnRheFN0YXRpb24oZmVlZGJhY2s/OiB7IHR5cGU6ICdzdWNjZXNzJyB8ICdlcnJvcicgfCAnaW5mbyc7IG1zZzogc3RyaW5nIH0pOiB2b2lkIHtcbiAgICBjb25zdCBwcm9nID0gdGhpcy5nZXRQcm9ncmVzcygpO1xuICAgIGNvbnN0IHRvdGFsID0gT2JqZWN0LmtleXMoU1lOVEFYX1NMT1RTKS5sZW5ndGg7XG4gICAgY29uc3Qgc29sdmVkQ291bnQgPSBPYmplY3Qua2V5cyhwcm9nLnN5bnRheFNvbHZlZCkubGVuZ3RoO1xuXG4gICAgdGhpcy53c0tpY2tlci50ZXh0Q29udGVudCA9ICdTdGF0aW9uIElJSSBcdTIwMjIgU0FUL0FDVC1HcmFkZSBTeW50YXgnO1xuICAgIHRoaXMud3NUaXRsZS50ZXh0Q29udGVudCA9ICdQdW5jdHVhdGlvbiBQdXp6bGUnO1xuICAgIHRoaXMud3NQcm9ncmVzc1RhZy50ZXh0Q29udGVudCA9IHNvbHZlZENvdW50ID09PSB0b3RhbCA/ICdWRVJJRklFRCBcdTI3MTMnIDogYCR7c29sdmVkQ291bnR9IC8gJHt0b3RhbH0gRml4ZWRgO1xuICAgIHRoaXMud3NQcm9ncmVzc1RhZy5jbGFzc0xpc3QudG9nZ2xlKCdkb25lJywgc29sdmVkQ291bnQgPT09IHRvdGFsKTtcblxuICAgIGNvbnN0IHBhcmFncmFwaEh0bWwgPSBTWU5UQVhfUEFSQUdSQVBILm1hcCgoc2VnKSA9PiB7XG4gICAgICBpZiAoc2VnLnRleHQpIHJldHVybiBzZWcudGV4dDtcbiAgICAgIGNvbnN0IHNsb3RJZCA9IHNlZy5zbG90SWQhO1xuICAgICAgY29uc3Qgc29sdmVkTWFyayA9IHByb2cuc3ludGF4U29sdmVkW3Nsb3RJZF07XG4gICAgICBjb25zdCBpc1NlbGVjdGVkID0gdGhpcy5zZWxlY3RlZFN5bnRheFNsb3RJZCA9PT0gc2xvdElkO1xuICAgICAgaWYgKHNvbHZlZE1hcmspIHtcbiAgICAgICAgcmV0dXJuIGA8c3BhbiBjbGFzcz1cInN5bnRheC1zbG90IHNvbHZlZFwiIHRpdGxlPVwiVmVyaWZpZWRcIj4ke3NvbHZlZE1hcmt9PC9zcGFuPmA7XG4gICAgICB9XG4gICAgICByZXR1cm4gYDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwic3ludGF4LXNsb3Qke2lzU2VsZWN0ZWQgPyAnIHNlbGVjdGVkJyA6ICcnfVwiIGRhdGEtc3ludGF4LXNsb3Q9XCIke3Nsb3RJZH1cIiBhcmlhLWxhYmVsPVwiUHVuY3R1YXRpb24gc2xvdCAke3Nsb3RJZH1cIj4/PC9idXR0b24+YDtcbiAgICB9KS5qb2luKCcnKTtcblxuICAgIGNvbnN0IG1hcmtzOiBBcnJheTx7IG1hcms6ICcsJyB8ICc7JyB8ICc6JyB8ICdcdTIwMTQnOyBuYW1lOiBzdHJpbmcgfT4gPSBbXG4gICAgICB7IG1hcms6ICcsJywgbmFtZTogJ0NvbW1hJyB9LFxuICAgICAgeyBtYXJrOiAnOycsIG5hbWU6ICdTZW1pY29sb24nIH0sXG4gICAgICB7IG1hcms6ICc6JywgbmFtZTogJ0NvbG9uJyB9LFxuICAgICAgeyBtYXJrOiAnXHUyMDE0JywgbmFtZTogJ0VtLURhc2gnIH0sXG4gICAgXTtcblxuICAgIGNvbnN0IHRyYXlIdG1sID0gbWFya3NcbiAgICAgIC5tYXAoXG4gICAgICAgIChtKSA9PiBgXG4gICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwicHVuY3QtdGlsZSR7dGhpcy5zZWxlY3RlZFB1bmN0TWFyayA9PT0gbS5tYXJrID8gJyBzZWxlY3RlZCcgOiAnJ31cIiBkYXRhLXB1bmN0LW1hcms9XCIke20ubWFya31cIiBkcmFnZ2FibGU9XCJ0cnVlXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJwdW5jdC1zeW1ib2xcIj4ke20ubWFya308L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJwdW5jdC1uYW1lXCI+JHttLm5hbWV9PC9zcGFuPlxuICAgICAgICA8L2J1dHRvbj5cbiAgICAgIGAsXG4gICAgICApXG4gICAgICAuam9pbignJyk7XG5cbiAgICB0aGlzLndzQm9keS5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwid3MtaW5zdHJ1Y3Rpb25cIj5cbiAgICAgICAgPHN0cm9uZz5FZGl0b3JpYWwgVGFzazo8L3N0cm9uZz4gRHJhZyBhIGJyYXNzIHB1bmN0dWF0aW9uIGJsb2NrIGludG8gZWFjaCBoaWdobGlnaHRlZCBzbG90IChvciBjbGljayBhIHNsb3QgYW5kIHRoZW4gY2xpY2sgYSBwdW5jdHVhdGlvbiBtYXJrKSB0byByZXBhaXIgY29tbWEgc3BsaWNlcywgbm9uLXJlc3RyaWN0aXZlIGFwcG9zaXRpdmVzLCBhbmQgZm9ybWFsIGxpc3RzLlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGlkPVwic3ktZmVlZGJhY2tcIiBjbGFzcz1cImZlZWRiYWNrLWJhbm5lclwiPjwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cImdhbGxleS1wcm9vZlwiPiR7cGFyYWdyYXBoSHRtbH08L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJ0eXBlc2V0dGVyLXRyYXlcIj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJ0cmF5LWxhYmVsXCI+QnJhc3MgVHlwZXNldHRlciBUcmF5Ojwvc3Bhbj5cbiAgICAgICAgJHt0cmF5SHRtbH1cbiAgICAgIDwvZGl2PlxuICAgICAgJHtcbiAgICAgICAgc29sdmVkQ291bnQgPT09IHRvdGFsXG4gICAgICAgICAgPyBgPGRpdiBjbGFzcz1cImZvb3Rlci1idG4tcm93XCI+PGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJwcmltYXJ5LWN0YVwiIGlkPVwiYnRuLXN5LWRvbmVcIiBzdHlsZT1cImZvbnQtc2l6ZToxNXB4O3BhZGRpbmc6MTBweCAyMnB4O1wiPkNvcHkgQ2xlYXJlZCBcdTIwMTQgUmV0dXJuIHRvIERlc2s8L2J1dHRvbj48L2Rpdj5gXG4gICAgICAgICAgOiAnJ1xuICAgICAgfVxuICAgIGA7XG5cbiAgICBjb25zdCBmYiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzeS1mZWVkYmFjaycpO1xuICAgIGlmIChmZWVkYmFjaykgdGhpcy5zZXRGZWVkYmFjayhmYiwgZmVlZGJhY2sudHlwZSwgZmVlZGJhY2subXNnKTtcblxuICAgIC8vIFNsb3QgaW50ZXJhY3Rpb25zIChjbGljayArIGRyb3ApXG4gICAgdGhpcy53c0JvZHkucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLXN5bnRheC1zbG90XScpLmZvckVhY2goKHNsb3RFbCkgPT4ge1xuICAgICAgY29uc3Qgc2xvdElkID0gc2xvdEVsLmRhdGFzZXQuc3ludGF4U2xvdCE7XG4gICAgICBzbG90RWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICAgIGlmICh0aGlzLnNlbGVjdGVkUHVuY3RNYXJrKSB7XG4gICAgICAgICAgdGhpcy5hdHRlbXB0UHVuY3R1YXRpb25QbGFjZShzbG90SWQsIHRoaXMuc2VsZWN0ZWRQdW5jdE1hcmspO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuc2VsZWN0ZWRTeW50YXhTbG90SWQgPSB0aGlzLnNlbGVjdGVkU3ludGF4U2xvdElkID09PSBzbG90SWQgPyBudWxsIDogc2xvdElkO1xuICAgICAgICAgIHRoaXMucmVuZGVyU3ludGF4U3RhdGlvbih7XG4gICAgICAgICAgICB0eXBlOiAnaW5mbycsXG4gICAgICAgICAgICBtc2c6ICc8c3Ryb25nPlNsb3Qgc2VsZWN0ZWQuPC9zdHJvbmc+IENob29zZSBhIHB1bmN0dWF0aW9uIG1hcmsgZnJvbSB0aGUgQnJhc3MgVHlwZXNldHRlciBUcmF5IGJlbG93LicsXG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICBzbG90RWwuYWRkRXZlbnRMaXN0ZW5lcignZHJhZ292ZXInLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHNsb3RFbC5jbGFzc0xpc3QuYWRkKCdkcmFnLW92ZXInKTtcbiAgICAgIH0pO1xuICAgICAgc2xvdEVsLmFkZEV2ZW50TGlzdGVuZXIoJ2RyYWdsZWF2ZScsICgpID0+IHtcbiAgICAgICAgc2xvdEVsLmNsYXNzTGlzdC5yZW1vdmUoJ2RyYWctb3ZlcicpO1xuICAgICAgfSk7XG4gICAgICBzbG90RWwuYWRkRXZlbnRMaXN0ZW5lcignZHJvcCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgc2xvdEVsLmNsYXNzTGlzdC5yZW1vdmUoJ2RyYWctb3ZlcicpO1xuICAgICAgICBjb25zdCBtYXJrID0gZS5kYXRhVHJhbnNmZXI/LmdldERhdGEoJ3RleHQvcGxhaW4nKSBhcyAnLCcgfCAnOycgfCAnOicgfCAnXHUyMDE0JztcbiAgICAgICAgaWYgKG1hcmspIHRoaXMuYXR0ZW1wdFB1bmN0dWF0aW9uUGxhY2Uoc2xvdElkLCBtYXJrKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gVGlsZSBpbnRlcmFjdGlvbnMgKGNsaWNrICsgZHJhZylcbiAgICB0aGlzLndzQm9keS5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtcHVuY3QtbWFya10nKS5mb3JFYWNoKCh0aWxlRWwpID0+IHtcbiAgICAgIGNvbnN0IG1hcmsgPSB0aWxlRWwuZGF0YXNldC5wdW5jdE1hcmsgYXMgJywnIHwgJzsnIHwgJzonIHwgJ1x1MjAxNCc7XG4gICAgICB0aWxlRWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICAgIGlmICh0aGlzLnNlbGVjdGVkU3ludGF4U2xvdElkKSB7XG4gICAgICAgICAgdGhpcy5hdHRlbXB0UHVuY3R1YXRpb25QbGFjZSh0aGlzLnNlbGVjdGVkU3ludGF4U2xvdElkLCBtYXJrKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnNlbGVjdGVkUHVuY3RNYXJrID0gdGhpcy5zZWxlY3RlZFB1bmN0TWFyayA9PT0gbWFyayA/IG51bGwgOiBtYXJrO1xuICAgICAgICAgIHRoaXMucmVuZGVyU3ludGF4U3RhdGlvbih7XG4gICAgICAgICAgICB0eXBlOiAnaW5mbycsXG4gICAgICAgICAgICBtc2c6IGA8c3Ryb25nPlNlbGVjdGVkIFx1MjAxQyR7bWFya31cdTIwMUQuPC9zdHJvbmc+IE5vdyBjbGljayB0aGUgc3ludGF4IHNsb3Qgd2hlcmUgaXQgYmVsb25ncy5gLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgdGlsZUVsLmFkZEV2ZW50TGlzdGVuZXIoJ2RyYWdzdGFydCcsIChlKSA9PiB7XG4gICAgICAgIGUuZGF0YVRyYW5zZmVyPy5zZXREYXRhKCd0ZXh0L3BsYWluJywgbWFyayk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3ktZG9uZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheVBhcGVyUnVzdGxlKCk7XG4gICAgICB0aGlzLmJ1cy5lbWl0KCdzdGF0aW9uOm9wZW4nLCBudWxsKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYXR0ZW1wdFB1bmN0dWF0aW9uUGxhY2Uoc2xvdElkOiBzdHJpbmcsIG1hcms6ICcsJyB8ICc7JyB8ICc6JyB8ICdcdTIwMTQnKTogdm9pZCB7XG4gICAgY29uc3Qgc2xvdCA9IFNZTlRBWF9TTE9UU1tzbG90SWRdO1xuICAgIGlmICghc2xvdCkgcmV0dXJuO1xuICAgIHRoaXMuc2VsZWN0ZWRTeW50YXhTbG90SWQgPSBudWxsO1xuICAgIHRoaXMuc2VsZWN0ZWRQdW5jdE1hcmsgPSBudWxsO1xuXG4gICAgaWYgKHNsb3QuY29ycmVjdE1hcmsgPT09IG1hcmspIHtcbiAgICAgIHRoaXMuZ2V0UHJvZ3Jlc3MoKS5zeW50YXhTb2x2ZWRbc2xvdElkXSA9IG1hcms7XG4gICAgICB0aGlzLm9uU2NvcmVEZWx0YSg4MCwgYHN5XyR7c2xvdElkfWAsIHRydWUpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5VmVyaWZ5Q2hpbWUoKTtcbiAgICAgIHRoaXMub25Qcm9ncmVzc1VwZGF0ZWQoKTtcbiAgICAgIHRoaXMucmVuZGVyU3ludGF4U3RhdGlvbih7XG4gICAgICAgIHR5cGU6ICdzdWNjZXNzJyxcbiAgICAgICAgbXNnOiBgPHN0cm9uZz4ke3Nsb3QucnVsZVRpdGxlfTo8L3N0cm9uZz4gJHtzbG90LmV4cGxhbmF0aW9ufWAsXG4gICAgICB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5vblNjb3JlRGVsdGEoMCwgYHN5XyR7c2xvdElkfWAsIGZhbHNlKTtcbiAgICAgIHRoaXMuc291bmQucGxheUVycm9yQnV6eigpO1xuICAgICAgY29uc3QgaGludCA9IHNsb3Qud3JvbmdIaW50c1ttYXJrXSB8fCAnUmUtcmVhZCB0aGUgY2xhdXNlcyBiZWZvcmUgYW5kIGFmdGVyIHRoaXMgc2xvdCB0byBjaGVjayBpbmRlcGVuZGVuY2UgYW5kIG1vZGlmaWVycy4nO1xuICAgICAgdGhpcy5yZW5kZXJTeW50YXhTdGF0aW9uKHtcbiAgICAgICAgdHlwZTogJ2Vycm9yJyxcbiAgICAgICAgbXNnOiBgPHN0cm9uZz5TeW50YXggQ2hlY2s6PC9zdHJvbmc+ICR7aGludH1gLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAvLyBTVEFUSU9OIElWOiBQVUJMSUMgRk9SVU1cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICBwcml2YXRlIHJlbmRlckZvcnVtU3RhdGlvbihmZWVkYmFjaz86IHsgdHlwZTogJ3N1Y2Nlc3MnIHwgJ2Vycm9yJyB8ICdpbmZvJzsgbXNnOiBzdHJpbmcgfSk6IHZvaWQge1xuICAgIGNvbnN0IHN0ID0gdGhpcy5nZXRTdGF0ZSgpO1xuICAgIGNvbnN0IHByb2cgPSB0aGlzLmdldFByb2dyZXNzKCk7XG4gICAgY29uc3Qgc29sdmVkQ291bnQgPSBPYmplY3Qua2V5cyhwcm9nLmZvcnVtU29sdmVkKS5sZW5ndGg7XG4gICAgY29uc3QgdG90YWwgPSBGT1JVTV9DT01NRU5UUy5sZW5ndGg7XG5cbiAgICB0aGlzLndzS2lja2VyLnRleHRDb250ZW50ID0gJ1N0YXRpb24gSVYgXHUyMDIyIFRoZXNpcyBEZWZlbnNlICYgU3ludGhlc2lzJztcbiAgICB0aGlzLndzVGl0bGUudGV4dENvbnRlbnQgPSAnUHVibGljIEZvcnVtJztcbiAgICB0aGlzLndzUHJvZ3Jlc3NUYWcudGV4dENvbnRlbnQgPSBzb2x2ZWRDb3VudCA9PT0gdG90YWwgPyAnVkVSSUZJRUQgXHUyNzEzJyA6IGAke3NvbHZlZENvdW50fSAvICR7dG90YWx9IERlZmVuZGVkYDtcbiAgICB0aGlzLndzUHJvZ3Jlc3NUYWcuY2xhc3NMaXN0LnRvZ2dsZSgnZG9uZScsIHNvbHZlZENvdW50ID09PSB0b3RhbCk7XG5cbiAgICBjb25zdCBsb2NrZXJUYWdzID0gKFsnZXZpZGVuY2UnLCAnc3RhdHMnLCAnc3ludGF4J10gYXMgU3RhdGlvbklkW10pXG4gICAgICAubWFwKChpZCkgPT4ge1xuICAgICAgICBjb25zdCBkb25lID0gc3Quc3RhdGlvbnNbaWRdLmNvbXBsZXRlZDtcbiAgICAgICAgY29uc3QgbWV0YSA9IFNUQVRJT05fTUVUQVtpZF07XG4gICAgICAgIHJldHVybiBgPHNwYW4gY2xhc3M9XCJmaW5kaW5nLXRhZyR7ZG9uZSA/ICcgdW5sb2NrZWQnIDogJyd9XCI+JHtkb25lID8gJ1x1MjcxMyAnIDogJ1x1MjVDQiAnfSR7bWV0YS5maW5kaW5nQmFkZ2V9PC9zcGFuPmA7XG4gICAgICB9KVxuICAgICAgLmpvaW4oJycpO1xuXG4gICAgY29uc3QgY3VycmVudCA9IEZPUlVNX0NPTU1FTlRTW3RoaXMuYWN0aXZlRm9ydW1JZHhdIHx8IEZPUlVNX0NPTU1FTlRTWzBdO1xuICAgIGNvbnN0IGNob3NlbklkID0gcHJvZy5mb3J1bVNvbHZlZFtjdXJyZW50LmlkXTtcblxuICAgIGNvbnN0IHN0ZXBEb3RzSHRtbCA9IEZPUlVNX0NPTU1FTlRTLm1hcCgoYywgaWR4KSA9PiB7XG4gICAgICBjb25zdCBkb25lID0gQm9vbGVhbihwcm9nLmZvcnVtU29sdmVkW2MuaWRdKTtcbiAgICAgIGNvbnN0IGFjdGl2ZSA9IGlkeCA9PT0gdGhpcy5hY3RpdmVGb3J1bUlkeDtcbiAgICAgIHJldHVybiBgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJzdGVwLWRvdCR7YWN0aXZlID8gJyBhY3RpdmUnIDogJyd9JHtkb25lID8gJyBkb25lJyA6ICcnfVwiIGRhdGEtZm9ydW0taWR4PVwiJHtpZHh9XCI+UmVhZGVyICR7aWR4ICsgMX0gJHtkb25lID8gJ1x1MjcxMycgOiAnJ308L2J1dHRvbj5gO1xuICAgIH0pLmpvaW4oJycpO1xuXG4gICAgY29uc3Qgb3B0aW9uc0h0bWwgPSBjdXJyZW50Lm9wdGlvbnNcbiAgICAgIC5tYXAoKG9wdCkgPT4ge1xuICAgICAgICBjb25zdCBpc0Nob3NlbiA9IGNob3NlbklkID09PSBvcHQuaWQ7XG4gICAgICAgIGNvbnN0IGNscyA9IGlzQ2hvc2VuID8gJ3Jlc3BvbnNlLWJ0biBjb3JyZWN0JyA6ICdyZXNwb25zZS1idG4nO1xuICAgICAgICByZXR1cm4gYDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwiJHtjbHN9XCIgZGF0YS1mb3J1bS1vcHQ9XCIke29wdC5pZH1cIiAke2Nob3NlbklkID8gJ2Rpc2FibGVkJyA6ICcnfT4ke29wdC50ZXh0fTwvYnV0dG9uPmA7XG4gICAgICB9KVxuICAgICAgLmpvaW4oJycpO1xuXG4gICAgdGhpcy53c0JvZHkuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIndzLWluc3RydWN0aW9uXCI+XG4gICAgICAgIDxzdHJvbmc+RWRpdG9yaWFsIFRhc2s6PC9zdHJvbmc+IFJlc3BvbmQgdG8gbGl2ZSByZWFkZXIgY29tbWVudHMgYW5kIGVkaXRvcmlhbCBwdXNoYmFjayBieSBzZWxlY3RpbmcgdGhlIG51YW5jZWQsIGV2aWRlbmNlLWJhY2tlZCBzeW50aGVzaXMgdGhlc2lzIHJlc3BvbnNlLlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiZXZpZGVuY2UtbG9ja2VyXCI+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwibG9ja2VyLWxhYmVsXCI+VmVyaWZpZWQgRXZpZGVuY2UgTG9ja2VyOjwvc3Bhbj5cbiAgICAgICAgJHtsb2NrZXJUYWdzfVxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiZm9ydW0tbmF2XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJmb3J1bS1zdGVwLWRvdHNcIj4ke3N0ZXBEb3RzSHRtbH08L2Rpdj5cbiAgICAgICAgPHNwYW4gc3R5bGU9XCJmb250LXNpemU6MTJweDtjb2xvcjp2YXIoLS1pbmstbXV0ZWQpO2ZvbnQtd2VpZ2h0OjYwMDtcIj5Gb2N1czogJHtjdXJyZW50LnJlcXVpcmVkRmluZGluZ0xhYmVsfTwvc3Bhbj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBpZD1cImZtLWZlZWRiYWNrXCIgY2xhc3M9XCJmZWVkYmFjay1iYW5uZXJcIj48L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJmb3J1bS1jb21tZW50LWNhcmRcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImNvbW1lbnQtYXV0aG9yXCI+JHtjdXJyZW50LmF1dGhvcn0gJmJ1bGw7ICR7Y3VycmVudC5yb2xlfTwvZGl2PlxuICAgICAgICA8cCBjbGFzcz1cImNvbW1lbnQtdGV4dFwiPiR7Y3VycmVudC5jb21tZW50fTwvcD5cbiAgICAgICAgPGRpdiBjbGFzcz1cInJlc3BvbnNlLW9wdGlvbnNcIj4ke29wdGlvbnNIdG1sfTwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICAke1xuICAgICAgICBzb2x2ZWRDb3VudCA9PT0gdG90YWxcbiAgICAgICAgICA/IGA8ZGl2IGNsYXNzPVwiZm9vdGVyLWJ0bi1yb3dcIj48YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cInByaW1hcnktY3RhXCIgaWQ9XCJidG4tZm0tZG9uZVwiIHN0eWxlPVwiZm9udC1zaXplOjE1cHg7cGFkZGluZzoxMHB4IDIycHg7XCI+Rm9ydW0gVmVyaWZpZWQgXHUyMDE0IFJldHVybiB0byBEZXNrPC9idXR0b24+PC9kaXY+YFxuICAgICAgICAgIDogJydcbiAgICAgIH1cbiAgICBgO1xuXG4gICAgY29uc3QgZmIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZm0tZmVlZGJhY2snKTtcbiAgICBpZiAoZmVlZGJhY2spIHRoaXMuc2V0RmVlZGJhY2soZmIsIGZlZWRiYWNrLnR5cGUsIGZlZWRiYWNrLm1zZyk7XG5cbiAgICB0aGlzLndzQm9keS5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtZm9ydW0taWR4XScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLmFjdGl2ZUZvcnVtSWR4ID0gTnVtYmVyKGJ0bi5kYXRhc2V0LmZvcnVtSWR4KTtcbiAgICAgICAgdGhpcy5yZW5kZXJGb3J1bVN0YXRpb24oKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy53c0JvZHkucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLWZvcnVtLW9wdF0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3Qgb3B0SWQgPSBidG4uZGF0YXNldC5mb3J1bU9wdCE7XG4gICAgICAgIGNvbnN0IG9wdCA9IGN1cnJlbnQub3B0aW9ucy5maW5kKChvKSA9PiBvLmlkID09PSBvcHRJZCk7XG4gICAgICAgIGlmICghb3B0KSByZXR1cm47XG5cbiAgICAgICAgaWYgKG9wdC5pc0NvcnJlY3QpIHtcbiAgICAgICAgICB0aGlzLmdldFByb2dyZXNzKCkuZm9ydW1Tb2x2ZWRbY3VycmVudC5pZF0gPSBvcHQuaWQ7XG4gICAgICAgICAgdGhpcy5vblNjb3JlRGVsdGEoMTIwLCBgZm1fJHtjdXJyZW50LmlkfWAsIHRydWUpO1xuICAgICAgICAgIHRoaXMuc291bmQucGxheVZlcmlmeUNoaW1lKCk7XG4gICAgICAgICAgdGhpcy5vblByb2dyZXNzVXBkYXRlZCgpO1xuXG4gICAgICAgICAgLy8gQXV0by1hZHZhbmNlIHRvIG5leHQgdW5zb2x2ZWQgY29tbWVudCBpZiBhbnlcbiAgICAgICAgICBjb25zdCBuZXh0SWR4ID0gRk9SVU1fQ09NTUVOVFMuZmluZEluZGV4KChjKSA9PiAhdGhpcy5nZXRQcm9ncmVzcygpLmZvcnVtU29sdmVkW2MuaWRdKTtcbiAgICAgICAgICBpZiAobmV4dElkeCAhPT0gLTEpIHtcbiAgICAgICAgICAgIHRoaXMuYWN0aXZlRm9ydW1JZHggPSBuZXh0SWR4O1xuICAgICAgICAgIH1cbiAgICAgICAgICB0aGlzLnJlbmRlckZvcnVtU3RhdGlvbih7XG4gICAgICAgICAgICB0eXBlOiAnc3VjY2VzcycsXG4gICAgICAgICAgICBtc2c6IGA8c3Ryb25nPkVkaXRvcmlhbCBEZWZlbnNlIEFjY2VwdGVkITwvc3Ryb25nPiAke29wdC5mZWVkYmFja31gLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMub25TY29yZURlbHRhKDAsIGBmbV8ke2N1cnJlbnQuaWR9YCwgZmFsc2UpO1xuICAgICAgICAgIHRoaXMuc291bmQucGxheUVycm9yQnV6eigpO1xuICAgICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCd3cm9uZycpO1xuICAgICAgICAgIHRoaXMuc2V0RmVlZGJhY2soXG4gICAgICAgICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZm0tZmVlZGJhY2snKSxcbiAgICAgICAgICAgICdlcnJvcicsXG4gICAgICAgICAgICBgPHN0cm9uZz5XZWFrIFJlc3BvbnNlOjwvc3Ryb25nPiAke29wdC5mZWVkYmFja31gLFxuICAgICAgICAgICk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1mbS1kb25lJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5UGFwZXJSdXN0bGUoKTtcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ3N0YXRpb246b3BlbicsIG51bGwpO1xuICAgIH0pO1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAvLyBGSU5BTCBQVUJMSVNIRUQgSU5URVJBQ1RJVkUgQlJJRUZcbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICBwcml2YXRlIHJlbmRlclB1Ymxpc2hlZEJyaWVmKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0ID0gdGhpcy5nZXRTdGF0ZSgpO1xuICAgIGNvbnN0IHRvdGFsVGFza3MgPVxuICAgICAgRVZJREVOQ0VfU0xPVFMubGVuZ3RoICtcbiAgICAgIFNUQVRfQ0hBUlRTLmxlbmd0aCArXG4gICAgICBPYmplY3Qua2V5cyhTWU5UQVhfU0xPVFMpLmxlbmd0aCArXG4gICAgICBGT1JVTV9DT01NRU5UUy5sZW5ndGg7XG4gICAgY29uc3QgYWNjdXJhY3kgPSBNYXRoLnJvdW5kKChzdC5maXJzdFRyeUNvcnJlY3QgLyBNYXRoLm1heCgxLCB0b3RhbFRhc2tzKSkgKiAxMDApO1xuXG4gICAgdGhpcy53c0tpY2tlci50ZXh0Q29udGVudCA9ICdGbGFnc2hpcCBTcGVjaWFsIFJlcG9ydCBcdTIwMjIgRWRpdGlvbiBQdWJsaXNoZWQnO1xuICAgIHRoaXMud3NUaXRsZS50ZXh0Q29udGVudCA9ICdQdWJsaXNoZWQgSW50ZXJhY3RpdmUgQnJpZWYnO1xuICAgIHRoaXMud3NQcm9ncmVzc1RhZy50ZXh0Q29udGVudCA9ICdQVUJMSVNIRUQgXHUyNjA1JztcbiAgICB0aGlzLndzUHJvZ3Jlc3NUYWcuY2xhc3NMaXN0LmFkZCgnZG9uZScpO1xuXG4gICAgY29uc3QgYnVsbGV0c0h0bWwgPSBQVUJMSVNIRURfQlJJRUZfREFUQS52ZXJpZmllZEJ1bGxldHMubWFwKChiKSA9PiBgPGxpPiR7Yn08L2xpPmApLmpvaW4oJycpO1xuXG4gICAgdGhpcy53c0JvZHkuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cImJyb2Fkc2hlZXRcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImJyb2Fkc2hlZXQtbWFzdGhlYWRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiYnJvYWRzaGVldC1raWNrZXJcIj5USEUgRkxBR1NISVAgRE9TU0lFUiAmYnVsbDsgVkVSSUZJRUQgUE9MSUNZIElOVkVTVElHQVRJT048L2Rpdj5cbiAgICAgICAgICA8aDMgY2xhc3M9XCJicm9hZHNoZWV0LWhlYWRsaW5lXCI+JHtQVUJMSVNIRURfQlJJRUZfREFUQS5oZWFkbGluZX08L2gzPlxuICAgICAgICAgIDxwIGNsYXNzPVwiYnJvYWRzaGVldC1kZWNrXCI+JHtQVUJMSVNIRURfQlJJRUZfREFUQS5kZWNrfTwvcD5cbiAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgPGRpdiBjbGFzcz1cImJyb2Fkc2hlZXQtY29sc1wiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJicm9hZHNoZWV0LWFydGljbGVcIj5cbiAgICAgICAgICAgIDxwIHN0eWxlPVwibWFyZ2luLXRvcDowO1wiPjxzdHJvbmc+RmxhZ3NoaXAgU3ludGhlc2lzIFRoZXNpczo8L3N0cm9uZz4gJHtQVUJMSVNIRURfQlJJRUZfREFUQS50aGVzaXN9PC9wPlxuICAgICAgICAgICAgPHAgc3R5bGU9XCJtYXJnaW4tYm90dG9tOjA7XCI+PHN0cm9uZz5Db3B5LUVkaXRlZCBJbnZlc3RpZ2F0aXZlIExlYWQ6PC9zdHJvbmc+ICR7UFVCTElTSEVEX0JSSUVGX0RBVEEuY2xlYW5MZWFkfTwvcD5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiYnJvYWRzaGVldC1zaWRlYmFyXCI+XG4gICAgICAgICAgICA8aDQ+VmVyaWZpZWQgRmluZGluZ3MgJmFtcDsgQXVkaXQgVHJhaWw8L2g0PlxuICAgICAgICAgICAgPHVsPiR7YnVsbGV0c0h0bWx9PC91bD5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgPGRpdiBjbGFzcz1cInNjb3JlLXN1bW1hcnktYmFyXCI+XG4gICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgIDxkaXYgc3R5bGU9XCJmb250LXNpemU6MTFweDt0ZXh0LXRyYW5zZm9ybTp1cHBlcmNhc2U7bGV0dGVyLXNwYWNpbmc6MC4xMmVtO2NvbG9yOnJnYmEoMjQ2LDIzOSwyMjQsMC43KTtcIj5FZGl0b3JpYWwgU3RhbmRpbmc8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJyYW5rLXRpdGxlXCI+JHtzdC5wbGF5ZXIucmFua308L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1zdGF0c1wiPlxuICAgICAgICAgICAgPHNwYW4+U2NvcmU6IDxzdHJvbmc+JHtzdC5zY29yZX0gcHRzPC9zdHJvbmc+PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4+Rmlyc3QtVHJ5IEFjY3VyYWN5OiA8c3Ryb25nPiR7YWNjdXJhY3l9JTwvc3Ryb25nPjwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuPlN0YXRpb25zOiA8c3Ryb25nPjQgLyA0IFZlcmlmaWVkPC9zdHJvbmc+PC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuXG4gICAgICA8ZGl2IGNsYXNzPVwiZm9vdGVyLWJ0bi1yb3dcIj5cbiAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJzZWNvbmRhcnktYnRuXCIgaWQ9XCJidG4tYnJpZWYtZGVza1wiPlJldHVybiB0byBOZXdzcm9vbSBEZXNrPC9idXR0b24+XG4gICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwicHJpbWFyeS1jdGFcIiBpZD1cImJ0bi1icmllZi1yZXBsYXlcIiBzdHlsZT1cImZvbnQtc2l6ZToxNXB4O3BhZGRpbmc6MTBweCAyMnB4O1wiPlN0YXJ0IE5ldyBFZGl0aW9uPC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1icmllZi1kZXNrJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5UGFwZXJSdXN0bGUoKTtcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ3N0YXRpb246b3BlbicsIG51bGwpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tYnJpZWYtcmVwbGF5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ2dhbWU6cmVzZXQnKTtcbiAgICB9KTtcbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gUVVJQ0sgR1VJREUgLyBIT1cgVE8gUExBWVxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIHByaXZhdGUgcmVuZGVyR3VpZGVNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLndzS2lja2VyLnRleHRDb250ZW50ID0gJ05ld3Nyb29tIEhhbmRib29rJztcbiAgICB0aGlzLndzVGl0bGUudGV4dENvbnRlbnQgPSAnSG93IHRvIFBsYXkgRmxhZ3NoaXAgRG9zc2llcic7XG4gICAgdGhpcy53c1Byb2dyZXNzVGFnLnRleHRDb250ZW50ID0gJ0cxMiBFTEEgQ2Fwc3RvbmUnO1xuICAgIHRoaXMud3NQcm9ncmVzc1RhZy5jbGFzc0xpc3QucmVtb3ZlKCdkb25lJyk7XG5cbiAgICB0aGlzLndzQm9keS5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwid3MtaW5zdHJ1Y3Rpb25cIj5cbiAgICAgICAgQ29tcGxldGUgYWxsIDxzdHJvbmc+Zm91ciBpbnRlcmxvY2tpbmcgZWRpdG9yaWFsIHN0YXRpb25zPC9zdHJvbmc+IG9uIHRoZSBuZXdzcm9vbSBkZXNrIHRvIHZlcmlmeSB0aGUgZXZpZGVuY2UsIGZpbHRlciBiYWQgc3RhdGlzdGljcywgcG9saXNoIHRoZSBsZWFkIHN5bnRheCwgYW5kIGRlZmVuZCB5b3VyIHN5bnRoZXNpcyB0aGVzaXMuIE9uY2UgYWxsIGZvdXIgYXJlIHN0YW1wZWQgPHN0cm9uZz5WRVJJRklFRDwvc3Ryb25nPiwgY2xpY2sgPHN0cm9uZz5QdWJsaXNoIEJyaWVmPC9zdHJvbmc+IVxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiY2hhcnRzLWdyaWRcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImVkaXRvcmlhbC1ib3hcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiYm94LWxhYmVsXCI+PHNwYW4+U3RhdGlvbiBJPC9zcGFuPjxzcGFuPlJoZXRvcmljICZhbXA7IFJlc2VhcmNoPC9zcGFuPjwvZGl2PlxuICAgICAgICAgIDxzdHJvbmc+RXZpZGVuY2UgU3dhcDo8L3N0cm9uZz4gQ2xpY2sgYSBoaWdobGlnaHRlZCByZWQgY2xhaW0gaW4gdGhlIHNwZWVjaCB0cmFuc2NyaXB0LCB0aGVuIGNsaWNrIChvciBkcmFnKSB0aGUgdmVyaWZpZWQgcmVzZWFyY2ggc3R1ZHkgZXhjZXJwdCB0aGF0IHJlcGxhY2VzIHRoZSByaGV0b3JpY2FsIHNwaW4uXG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZWRpdG9yaWFsLWJveFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJib3gtbGFiZWxcIj48c3Bhbj5TdGF0aW9uIElJPC9zcGFuPjxzcGFuPkRhdGEgTGl0ZXJhY3k8L3NwYW4+PC9kaXY+XG4gICAgICAgICAgPHN0cm9uZz5NaXNsZWFkaW5nIFN0YXRpc3RpY3M6PC9zdHJvbmc+IEluc3BlY3QgZWFjaCBjaGFydFx1MjAxOXMgWS1heGlzLCBzYW1wbGUsIGFuZCBjYXVzYWwgbG9naWMuIEZpbHRlciBvdXQgbWFuaXB1bGF0ZWQgZ3JhcGhpY3MgYW5kIGtlZXAgdGhlIHZhbGlkIGxvbmdpdHVkaW5hbCBkYXRhc2V0LlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImVkaXRvcmlhbC1ib3hcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiYm94LWxhYmVsXCI+PHNwYW4+U3RhdGlvbiBJSUk8L3NwYW4+PHNwYW4+U0FUL0FDVCBTeW50YXg8L3NwYW4+PC9kaXY+XG4gICAgICAgICAgPHN0cm9uZz5QdW5jdHVhdGlvbiBQdXp6bGU6PC9zdHJvbmc+IERyYWcgb3IgY2xpY2sgYnJhc3MgY29tbWFzLCBzZW1pY29sb25zLCBjb2xvbnMsIGFuZCBlbS1kYXNoZXMgaW50byB0aGUgaGlnaGxpZ2h0ZWQgZ2FsbGV5LXByb29mIHNsb3RzIHRvIGZpeCBydW4tb25zIGFuZCBhcHBvc2l0aXZlcy5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJlZGl0b3JpYWwtYm94XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImJveC1sYWJlbFwiPjxzcGFuPlN0YXRpb24gSVY8L3NwYW4+PHNwYW4+U3ludGhlc2lzIERlZmVuc2U8L3NwYW4+PC9kaXY+XG4gICAgICAgICAgPHN0cm9uZz5QdWJsaWMgRm9ydW06PC9zdHJvbmc+IFVzZSB5b3VyIHZlcmlmaWVkIGV2aWRlbmNlIGxvY2tlciB0byBwaWNrIG51YW5jZWQgc3ludGhlc2lzIHJlc3BvbnNlcyB0aGF0IGFja25vd2xlZGdlIGNvdW50ZXJhcmd1bWVudHMgYW5kIGNpdGUgcmVhbCBkYXRhLlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBzdHlsZT1cImZvbnQtc2l6ZToxM3B4O2NvbG9yOnZhcigtLWluay1tdXRlZCk7dGV4dC1hbGlnbjpjZW50ZXI7XCI+XG4gICAgICAgIFNob3J0Y3V0czogUHJlc3MgPHN0cm9uZz4xXHUyMDEzNDwvc3Ryb25nPiB0byBvcGVuIHN0YXRpb25zLCA8c3Ryb25nPkVzYzwvc3Ryb25nPiB0byByZXR1cm4gdG8gdGhlIGRlc2ssIDxzdHJvbmc+TTwvc3Ryb25nPiB0byB0b2dnbGUgYXVkaW8uXG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJmb290ZXItYnRuLXJvd1wiPlxuICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cInByaW1hcnktY3RhXCIgaWQ9XCJidG4tZ3VpZGUtY2xvc2VcIiBzdHlsZT1cImZvbnQtc2l6ZToxNXB4O3BhZGRpbmc6MTBweCAyNHB4O1wiPkJhY2sgdG8gRGVzazwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ3VpZGUtY2xvc2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5idXMuZW1pdCgnc3RhdGlvbjpvcGVuJywgbnVsbCk7XG4gICAgfSk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVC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
