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

  // ../tmp/pf-build-phaser-shim-W8O9ct/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-W8O9ct/phaser-global-shim.cjs"(exports, module) {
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

  // src/data/scenarios.ts
  var SCENARIOS = [
    {
      id: "harbor-strike",
      tier: 1,
      title: "The Harbor Strike Address",
      subtitle: "Port Meridian Emergency Mediation",
      dateline: "PORT MERIDIAN \xB7 NOV 14 \xB7 06:40",
      briefingExcerpt: "After nine days of stalled crane shifts, Mayor Nadia Mercer steps onto the pier hall podium. A 72-hour winter embargo now threatens regional hospital heating fuel and insulin deliveries. Facing anxious dockworkers and televised press amid a tense municipal election year, she must broker a 14-day cooling-off truce with binding safety audits.",
      clues: {
        speaker: "Mayor Nadia Mercer \u2014 elected civic mediator",
        audience: "Anxious dockworkers watching for real safety guarantees",
        purpose: "Broker a 14-day truce with binding crane safety audits",
        exigence: "72-hour embargo threatening hospital fuel & medical cargo",
        context: "Nine-day standoff during a heated municipal election year"
      },
      dials: {
        speaker: [
          { id: "mayor", label: "Civic Mediator Mayor", tag: "ETHOS" },
          { id: "shipping_ceo", label: "Port Logistics CEO", tag: "CORP" },
          { id: "news_anchor", label: "Press Commentator", tag: "MEDIA" }
        ],
        audience: [
          { id: "dockworkers", label: "Anxious Dockworkers", tag: "LABOR" },
          { id: "lawmakers", label: "Skeptical Lawmakers", tag: "FISCAL" },
          { id: "townhall", label: "Undecided Town Hall", tag: "PUBLIC" }
        ],
        purpose: [
          { id: "truce_audit", label: "Broker Truce & Safety Audit", tag: "GOAL" },
          { id: "privatize", label: "Privatize Port Terminals", tag: "POLICY" },
          { id: "celebrate", label: "Celebrate Trade Surplus", tag: "CEREMONY" }
        ],
        exigence: [
          { id: "med_shortage", label: "72h Hospital Cargo Shortage", tag: "URGENT" },
          { id: "annual_review", label: "Routine Annual Port Review", tag: "ROUTINE" },
          { id: "parade_delay", label: "Harbor Festival Delay", tag: "MINOR" }
        ],
        context: [
          { id: "winter_election", label: "9-Day Strike \xB7 Election Year", tag: "CLIMATE" },
          { id: "summer_boom", label: "Summer Tourism Peak", tag: "BOOM" },
          { id: "quiet_recess", label: "Post-Session Quiet Recess", tag: "CALM" }
        ]
      },
      correctDials: {
        speaker: "mayor",
        audience: "dockworkers",
        purpose: "truce_audit",
        exigence: "med_shortage",
        context: "winter_election"
      },
      primaryAudience: "dockworkers",
      audiences: [
        {
          id: "dockworkers",
          name: "Anxious Dockworkers",
          shortName: "Dockworkers",
          mood: "Guarded \xB7 Demands Respect",
          coreValues: "Workplace safety, binding commitments & union dignity",
          toneCue: "Lead with shared sacrifice and enforceable safety inspections.",
          accentHex: "#4de1d9"
        },
        {
          id: "lawmakers",
          name: "Skeptical Lawmakers",
          shortName: "Lawmakers",
          mood: "Analytical \xB7 Budget-Hawk",
          coreValues: "Fiscal discipline, statutory precedent & measurable ROI",
          toneCue: "Lead with cost-containment figures and legal charter authority.",
          accentHex: "#e5b869"
        },
        {
          id: "townhall",
          name: "Undecided Town Hall",
          shortName: "Town Hall",
          mood: "Worried \xB7 Practical",
          coreValues: "Hospital continuity, neighborhood stability & plain transparency",
          toneCue: "Lead with immediate relief for families and clear daily updates.",
          accentHex: "#7fb3ff"
        }
      ],
      openings: [
        {
          id: "hs_open_labor",
          title: "Solidarity on the Pier",
          excerpt: '"No crane should lift a single crate until every safety latch is signed off by the crews who climb those towers."',
          appeal: "Ethos \xB7 Shared Dignity",
          bestFor: "dockworkers",
          secondaryFor: "townhall",
          feedbackHit: "Immediately honors the dockworkers\u2019 core demand for safety and agency.",
          feedbackMiss: "Sounds overly sympathetic to union demands without addressing budget or broader civic mechanics."
        },
        {
          id: "hs_open_fiscal",
          title: "Charter & Ledger Opening",
          excerpt: '"Every stalled day at Pier Four drains $4.2M in municipal bonds; Section 9 gives us a cost-neutral 14-day mediation frame."',
          appeal: "Logos \xB7 Statutory Precedent",
          bestFor: "lawmakers",
          feedbackHit: "Hits skeptical lawmakers\u2019 exact priorities: fiscal impact and legal precedent.",
          feedbackMiss: "Feels cold and ledger-first to listeners worried about personal safety or family care."
        },
        {
          id: "hs_open_civic",
          title: "The Mercy Ward Clock",
          excerpt: '"Across town, St. Jude\u2019s clinic has 68 hours of heating fuel left\u2014tonight we put every neighbor\u2019s warmth above deadlock."',
          appeal: "Pathos \xB7 Civic Urgency",
          bestFor: "townhall",
          secondaryFor: "dockworkers",
          feedbackHit: "Unifies an undecided public around concrete, urgent community relief.",
          feedbackMiss: "Lawmakers dismiss emotional framing without binding numbers; workers may feel blamed for the shortage."
        }
      ],
      evidences: [
        {
          id: "hs_ev_audit",
          title: "Joint Inspector Roster",
          excerpt: "Cite the signed pledge naming three union-chosen engineers to co-sign every gantry inspection within 48 hours.",
          appeal: "Proof \xB7 Binding Safeguard",
          bestFor: "dockworkers",
          feedbackHit: "Turns promises into verifiable worker-led oversight.",
          feedbackMiss: "Does not answer fiscal or municipal supply-chain questions directly."
        },
        {
          id: "hs_ev_cbo",
          title: "Independent Audit Brief",
          excerpt: "Present the Municipal Comptroller\u2019s table proving a 14-day truce saves $19M in demurrage fees at zero tax increase.",
          appeal: "Proof \xB7 Fiscal Audit",
          bestFor: "lawmakers",
          secondaryFor: "townhall",
          feedbackHit: "Provides hard, audited fiscal proof that skeptical lawmakers require.",
          feedbackMiss: "Dockworkers see balance-sheet numbers as ignoring their physical risk on the cranes."
        },
        {
          id: "hs_ev_corridor",
          title: "Medical Corridor Timetable",
          excerpt: "Display the live 12-hour dispatch schedule releasing hospital fuel and insulin pallets first under public tracking.",
          appeal: "Proof \xB7 Transparent Plan",
          bestFor: "townhall",
          secondaryFor: "dockworkers",
          feedbackHit: "Gives undecided residents concrete, transparent proof that essential goods will move.",
          feedbackMiss: "Leaves budget-hawk lawmakers asking who pays for the overtime dispatch."
        }
      ],
      disruption: {
        kind: "news_flash",
        headline: "BREAKING WIRE: COST OVERRUN LEAK",
        source: "METRO PRESS DESK",
        detail: "An audit leak claims emergency overtime could strain city reserves. Skeptical Lawmakers just took the front row\u2014recalibrate your speech for Lawmakers before delivering!",
        forcedAudience: "lawmakers",
        timeLimitSec: 22
      },
      hecklerQuotes: {
        dockworkers: '"Spare us the spreadsheets\u2014who\u2019s signing the crane safety orders?!"',
        lawmakers: '"Unfunded promises! Where is the Comptroller\u2019s math on this truce?!"',
        townhall: '"Stop trading slogans\u2014when does fuel reach the hospital wards?!"',
        students: '"Where is our voice in this hall?!"'
      },
      editorialCritiques: {
        dockworkers: 'HARBOR GAZETTE: "Mayor Talks Past Pier Crews, Misses Safety Core"',
        lawmakers: 'CAPITOL LEDGER: "Address Ignores Budget Reality Before Skeptical Council"',
        townhall: 'CITY CHRONICLE: "Residents Left Without Concrete Relief Timetable"',
        students: 'CAMPUS VOICE: "Speech Fails to Address Student Concerns"'
      },
      ovationQuote: 'THE CIVIC REVIEW: "Masterful recalibration\u2014aligned statutory rigor with urgent harbor relief. Standing ovation across the chamber."'
    },
    {
      id: "grid-crisis",
      tier: 1,
      title: "The Municipal Grid Crisis",
      subtitle: "New Veridia Winter Blackout Briefing",
      dateline: "NEW VERIDIA \xB7 JAN 22 \xB7 19:15",
      briefingExcerpt: "Sub-zero freezing rain snapped three northern transmission towers, leaving 40,000 residents in rolling blackouts. Utility Commissioner Mateo Alvarez addresses an undecided town hall at the civic center as winter temperatures plunge. His goal: earn public cooperation for a 48-hour staggered conservation schedule while crews rebuild.",
      clues: {
        speaker: "Commissioner Mateo Alvarez \u2014 public utility chief",
        audience: "Undecided town hall families enduring rolling blackouts",
        purpose: "Earn cooperation for a 48-hour conservation schedule",
        exigence: "Three downed transmission towers during a sub-zero freeze",
        context: "40,000 homes dark amid rising distrust of utility delays"
      },
      dials: {
        speaker: [
          { id: "commissioner", label: "Utility Commissioner", tag: "ETHOS" },
          { id: "tech_founder", label: "Solar Startup Founder", tag: "TECH" },
          { id: "historian", label: "Civic Historian", tag: "ACAD" }
        ],
        audience: [
          { id: "townhall", label: "Undecided Town Hall", tag: "PUBLIC" },
          { id: "lawmakers", label: "Skeptical Lawmakers", tag: "FISCAL" },
          { id: "students", label: "Supportive Students", tag: "YOUTH" }
        ],
        purpose: [
          { id: "conserve_48h", label: "Win 48h Conservation Buy-In", tag: "GOAL" },
          { id: "raise_rates", label: "Announce Permanent Rate Hike", tag: "POLICY" },
          { id: "award_medal", label: "Present Safety Awards", tag: "CEREMONY" }
        ],
        exigence: [
          { id: "ice_towers", label: "Sub-Zero Tower Collapse", tag: "URGENT" },
          { id: "spring_plan", label: "Five-Year Grid Masterplan", tag: "ROUTINE" },
          { id: "logo_rebrand", label: "Utility Brand Refresh", tag: "MINOR" }
        ],
        context: [
          { id: "blackout_distrust", label: "40k Dark \xB7 Utility Distrust", tag: "CLIMATE" },
          { id: "mild_autumn", label: "Mild Autumn Surplus", tag: "CALM" },
          { id: "election_victory", label: "Post-Election Celebration", tag: "BOOM" }
        ]
      },
      correctDials: {
        speaker: "commissioner",
        audience: "townhall",
        purpose: "conserve_48h",
        exigence: "ice_towers",
        context: "blackout_distrust"
      },
      primaryAudience: "townhall",
      audiences: [
        {
          id: "townhall",
          name: "Undecided Town Hall",
          shortName: "Town Hall",
          mood: "Exhausted \xB7 Skeptical of Spin",
          coreValues: "Honest restoration timelines, fairness & practical household steps",
          toneCue: "Lead with candid accountability and clear hour-by-hour relief.",
          accentHex: "#7fb3ff"
        },
        {
          id: "lawmakers",
          name: "Skeptical Lawmakers",
          shortName: "Lawmakers",
          mood: "Demanding Oversight",
          coreValues: "Infrastructure accountability, reserve funds & regulatory compliance",
          toneCue: "Lead with engineering audit metrics and emergency reserve caps.",
          accentHex: "#e5b869"
        },
        {
          id: "students",
          name: "Supportive Students",
          shortName: "Students",
          mood: "Energized \xB7 Community-Minded",
          coreValues: "Hands-on volunteer impact, climate resilience & shared purpose",
          toneCue: "Lead with mobilization, warming-center teamwork, and cleaner grids.",
          accentHex: "#6ee7a8"
        }
      ],
      openings: [
        {
          id: "gc_open_town",
          title: "Plain Truth & Warmth",
          excerpt: '"You\u2019ve sat in cold kitchens for twelve hours\u2014you deserve an honest restoration map, not corporate excuses."',
          appeal: "Ethos \xB7 Radical Candor",
          bestFor: "townhall",
          secondaryFor: "students",
          feedbackHit: "Disarms town hall frustration immediately with honesty and empathy.",
          feedbackMiss: "Doesn\u2019t speak directly to legislative oversight or youth mobilization."
        },
        {
          id: "gc_open_law",
          title: "Statutory Reserve Protocol",
          excerpt: '"Under Emergency Grid Statute 14, we have capped contractor outlays and triggered independent load-shedding audits."',
          appeal: "Logos \xB7 Regulatory Rigor",
          bestFor: "lawmakers",
          feedbackHit: "Reassures skeptical lawmakers with legal controls and spending discipline.",
          feedbackMiss: "Sounds bureaucratic to freezing families looking for practical relief."
        },
        {
          id: "gc_open_stu",
          title: "Campus Warming Brigade",
          excerpt: '"Tonight, every student engineering club and dorm hall can turn this freeze into the fastest neighborhood rescue we\u2019ve ever built."',
          appeal: "Pathos \xB7 Collective Action",
          bestFor: "students",
          feedbackHit: "Channels supportive students\u2019 energy straight into immediate civic action.",
          feedbackMiss: "Sounds overly idealistic to frustrated homeowners or oversight committees."
        }
      ],
      evidences: [
        {
          id: "gc_ev_map",
          title: "Block-by-Block Live Grid Map",
          excerpt: "Share the verified 6-hour repair sequence showing how dropping thermostats 3\xB0 prevents hospital circuit trips tonight.",
          appeal: "Proof \xB7 Practical Action",
          bestFor: "townhall",
          secondaryFor: "students",
          feedbackHit: "Connects each household\u2019s small action directly to a transparent restoration schedule.",
          feedbackMiss: "Doesn\u2019t supply the budgetary or procurement metrics lawmakers expect."
        },
        {
          id: "gc_ev_audit",
          title: "Reserve Fund & Penalty Ledger",
          excerpt: "Present the state inspector\u2019s load-factor report and automatic vendor penalty clauses protecting municipal taxpayers.",
          appeal: "Proof \xB7 Oversight Data",
          bestFor: "lawmakers",
          feedbackHit: "Delivers ironclad oversight proof for skeptical legislators.",
          feedbackMiss: "Too technical for residents who simply need to know when heat returns."
        },
        {
          id: "gc_ev_micro",
          title: "Student Micro-Grid & Shelter Roll",
          excerpt: "Highlight 14 campus warming hubs and volunteer battery-pack couriers serving senior apartments within two hours.",
          appeal: "Proof \xB7 Peer Mobilization",
          bestFor: "students",
          secondaryFor: "townhall",
          feedbackHit: "Gives students concrete, immediate roles with measurable neighborhood impact.",
          feedbackMiss: "Leaves oversight officials asking about core transmission repair costs."
        }
      ],
      disruption: {
        kind: "rival_challenger",
        headline: "RIVAL CHALLENGER: DORIAN HALE",
        source: "OP-ED COUNTER-STRIKE",
        detail: "Veteran strategist Dorian Hale just dropped a viral op-ed accusing the utility of ignoring youth warming hubs. Supportive Students are packing the overflow gallery\u2014pivot to mobilize Students!",
        forcedAudience: "students",
        timeLimitSec: 22
      },
      hecklerQuotes: {
        townhall: '"When do the lights come back on Elm Street?! Give us a real clock!"',
        lawmakers: '"Who approved those emergency contracts without council review?!"',
        students: '"We\u2019re ready to help\u2014why aren\u2019t you opening the campus warming hubs?!"',
        dockworkers: '"Our crew needs clear answers!"'
      },
      editorialCritiques: {
        townhall: 'VERIDIA POST: "Commissioner Misses the Room, Offers Jargon Over Timelines"',
        lawmakers: 'STATE LEDGER: "Utility Chief Dodges Oversight Questions During Grid Freeze"',
        students: 'ALDER DAILY: "Speech Ignores Volunteer Surge Waiting to Mobilize"',
        dockworkers: 'PORT DISPATCH: "Address Fails to Connect with Crew"'
      },
      ovationQuote: 'VERIDIA CHRONICLE: "Calm, candid, and razor-tuned to the moment\u2014the hall rose in applause as conservation pledges poured in."'
    },
    {
      id: "campus-assembly",
      tier: 2,
      title: "The Campus Free-Speech Assembly",
      subtitle: "Alderbrook University Open Forum",
      dateline: "ALDERBROOK \xB7 MAR 08 \xB7 14:00",
      briefingExcerpt: "Following a contested student newspaper investigation into university endowment holdings, Dean Hannah Okafor convenes an open assembly in Founders Hall. Facing supportive student journalists and watching trustees during a nationwide debate over campus inquiry, she must affirm editorial independence while establishing fair civil-forum norms.",
      clues: {
        speaker: "Dean Hannah Okafor \u2014 academic steward of student affairs",
        audience: "Supportive students defending campus press freedom",
        purpose: "Affirm press independence while setting fair forum norms",
        exigence: "Contested student paper investigation sparking protest",
        context: "National debate over campus inquiry & trustee scrutiny"
      },
      dials: {
        speaker: [
          { id: "dean", label: "Dean of Student Affairs", tag: "ETHOS" },
          { id: "donor", label: "Endowment Fund Manager", tag: "FINANCE" },
          { id: "coach", label: "Athletics Director", tag: "SPORTS" }
        ],
        audience: [
          { id: "students", label: "Supportive Students", tag: "CAMPUS" },
          { id: "lawmakers", label: "Skeptical Lawmakers", tag: "TRUSTEES" },
          { id: "townhall", label: "Undecided Town Hall", tag: "PARENTS" }
        ],
        purpose: [
          { id: "press_norms", label: "Defend Press & Forum Norms", tag: "GOAL" },
          { id: "suspend_paper", label: "Suspend Student Newspaper", tag: "BAN" },
          { id: "raise_tuition", label: "Propose Tuition Increase", tag: "BUDGET" }
        ],
        exigence: [
          { id: "paper_clash", label: "Endowment Investigation Clash", tag: "URGENT" },
          { id: "grad_date", label: "Commencement Date Vote", tag: "ROUTINE" },
          { id: "library_hours", label: "Summer Library Hours", tag: "MINOR" }
        ],
        context: [
          { id: "inquiry_debate", label: "National Campus Inquiry Debate", tag: "CLIMATE" },
          { id: "winter_break", label: "Quiet Winter Intersession", tag: "CALM" },
          { id: "alumni_gala", label: "Homecoming Alumni Gala", tag: "SOCIAL" }
        ]
      },
      correctDials: {
        speaker: "dean",
        audience: "students",
        purpose: "press_norms",
        exigence: "paper_clash",
        context: "inquiry_debate"
      },
      primaryAudience: "students",
      audiences: [
        {
          id: "students",
          name: "Supportive Students",
          shortName: "Students",
          mood: "Passionate \xB7 Watching for Censorship",
          coreValues: "Editorial independence, authentic student voice & fearless inquiry",
          toneCue: "Lead with unyielding protection for student journalists and open debate.",
          accentHex: "#6ee7a8"
        },
        {
          id: "lawmakers",
          name: "Skeptical Lawmakers",
          shortName: "Trustees / Law",
          mood: "Cautious \xB7 Risk-Averse",
          coreValues: "Charter governance, legal liability & institutional stability",
          toneCue: "Lead with university charter precedent and clear journalistic standards.",
          accentHex: "#e5b869"
        },
        {
          id: "townhall",
          name: "Undecided Town Hall",
          shortName: "Families & Town",
          mood: "Concerned \xB7 Seeking Balance",
          coreValues: "Safe learning environment, mutual respect & calm dialogue",
          toneCue: "Lead with how vigorous debate and campus safety reinforce one another.",
          accentHex: "#7fb3ff"
        }
      ],
      openings: [
        {
          id: "ca_open_stu",
          title: "The Press Stays Free",
          excerpt: '"A university that edits its student newspaper edits its own conscience\u2014the Alderbrook Ledger prints tonight without prior review."',
          appeal: "Ethos \xB7 Courageous Principle",
          bestFor: "students",
          feedbackHit: "Instantly wins student trust by placing editorial independence front and center.",
          feedbackMiss: "May sound too defiant to risk-averse trustees or worried local families."
        },
        {
          id: "ca_open_law",
          title: "The 1968 Charter Compact",
          excerpt: '"Our founding charter has governed vigorous campus reporting for 58 years\u2014clear right-of-reply rules protect both speech and stewardship."',
          appeal: "Logos \xB7 Institutional Precedent",
          bestFor: "lawmakers",
          secondaryFor: "townhall",
          feedbackHit: "Anchors free speech in binding charter precedent that trustees respect.",
          feedbackMiss: "Students worry charter talk is a polite prelude to bureaucratic restrictions."
        },
        {
          id: "ca_open_town",
          title: "Debate Without Disruption",
          excerpt: '"Every family here wants two things at once: students bold enough to ask hard questions, and a hall where every neighbor is heard safely."',
          appeal: "Pathos \xB7 Shared Balance",
          bestFor: "townhall",
          secondaryFor: "students",
          feedbackHit: "Bridges worried families and local residents with calm, inclusive framing.",
          feedbackMiss: "Trustees want governance specifics; student editors want an explicit no-censorship pledge."
        }
      ],
      evidences: [
        {
          id: "ca_ev_charter",
          title: "Signed No-Prior-Review Pledge",
          excerpt: "Read aloud the co-signed Faculty-Student Press Shield guaranteeing independent printing and an open Q&A on endowment transparency.",
          appeal: "Proof \xB7 Concrete Guarantee",
          bestFor: "students",
          feedbackHit: "Delivers an enforceable protection students can hold up immediately.",
          feedbackMiss: "Does not address legal or governance compliance for the board."
        },
        {
          id: "ca_ev_precedent",
          title: "Peer University Governance Review",
          excerpt: "Cite five accredited peer charters proving independent student press paired with standard fact-check bylaws reduces litigation risk.",
          appeal: "Proof \xB7 Comparative Precedent",
          bestFor: "lawmakers",
          feedbackHit: "Persuades skeptical trustees with peer-reviewed governance outcomes.",
          feedbackMiss: "Feels overly legalistic to passionate student journalists."
        },
        {
          id: "ca_ev_forum",
          title: "Moderated Town-Gown Forum Plan",
          excerpt: "Outline the bi-weekly moderated forum format pairing student editors, faculty, and residents with equal floor time.",
          appeal: "Proof \xB7 Civic Structure",
          bestFor: "townhall",
          secondaryFor: "lawmakers",
          feedbackHit: "Shows families a constructive, peaceful channel for hard conversations.",
          feedbackMiss: "Student editors still want an explicit guarantee against prior restraint."
        }
      ],
      disruption: {
        kind: "news_flash",
        headline: "BREAKING WIRE: TRUSTEE COMMITTEE LIVE",
        source: "HIGHER ED DESK",
        detail: "The State Oversight Committee just joined the livestream! Skeptical Lawmakers & Trustees now dominate the room\u2014recalibrate your Opening & Evidence for Lawmakers!",
        forcedAudience: "lawmakers",
        timeLimitSec: 20
      },
      hecklerQuotes: {
        students: '"No prior review! Let the student press print!"',
        lawmakers: '"Where are the charter safeguards and governance standards?!"',
        townhall: '"How do you keep campus forums respectful and safe for everyone?!"',
        dockworkers: '"Answer the hall!"'
      },
      editorialCritiques: {
        students: 'ALDERBROOK LEDGER: "Dean Hedges on Press Freedom Before Packed Student Hall"',
        lawmakers: 'TRUSTEE BRIEF: "Forum Address Lacks Charter Precedent and Governance Clarity"',
        townhall: 'VALLEY OBSERVER: "Parents Still Asking How Campus Debates Stay Civil"',
        dockworkers: 'NEWS WIRE: "Message Missed Target"'
      },
      ovationQuote: 'ACADEMIC CHRONICLE: "A textbook demonstration of kairos\u2014defended free inquiry while grounding every pledge in charter precedent."'
    },
    {
      id: "coastal-flood",
      tier: 2,
      title: "The Coastal Flood Recovery",
      subtitle: "Bayview Seawall & Relief Appropriation",
      dateline: "BAYVIEW CAPITOL \xB7 OCT 03 \xB7 10:00",
      briefingExcerpt: "Forty-eight hours after Storm Maris overtopped the 1974 Bayview levee, Regional Emergency Director Samuel Chen testifies before skeptical state lawmakers. With three coastal wards still under pump-out orders and a contentious infrastructure budget due Friday, he must pass the Resilient Seawall & Rapid Relief Bond.",
      clues: {
        speaker: "Director Samuel Chen \u2014 regional emergency engineer",
        audience: "Skeptical lawmakers guarding a tight infrastructure budget",
        purpose: "Pass the Resilient Seawall & Rapid Relief Bond",
        exigence: "Storm Maris breached the 1974 levee 48 hours ago",
        context: "Contentious state budget deadline approaching Friday"
      },
      dials: {
        speaker: [
          { id: "director", label: "Emergency Director", tag: "ETHOS" },
          { id: "realtor", label: "Resort Developer", tag: "PRIVATE" },
          { id: "meteorologist", label: "TV Weather Host", tag: "MEDIA" }
        ],
        audience: [
          { id: "lawmakers", label: "Skeptical Lawmakers", tag: "FISCAL" },
          { id: "townhall", label: "Undecided Town Hall", tag: "RESIDENTS" },
          { id: "students", label: "Supportive Students", tag: "CORPS" }
        ],
        purpose: [
          { id: "pass_bond", label: "Pass Seawall & Relief Bond", tag: "GOAL" },
          { id: "relocate_city", label: "Abandon Coastal District", tag: "EXTREME" },
          { id: "cut_parks", label: "Close Regional Parks", tag: "UNRELATED" }
        ],
        exigence: [
          { id: "levee_breach", label: "48h Post-Storm Levee Breach", tag: "URGENT" },
          { id: "census_update", label: "Decennial Census Filing", tag: "ROUTINE" },
          { id: "ferry_paint", label: "Ferry Pier Repainting", tag: "MINOR" }
        ],
        context: [
          { id: "friday_budget", label: "Tight Friday Budget Vote", tag: "CLIMATE" },
          { id: "surplus_year", label: "Record Revenue Surplus", tag: "BOOM" },
          { id: "dry_summer", label: "Calm Dry Season", tag: "CALM" }
        ]
      },
      correctDials: {
        speaker: "director",
        audience: "lawmakers",
        purpose: "pass_bond",
        exigence: "levee_breach",
        context: "friday_budget"
      },
      primaryAudience: "lawmakers",
      audiences: [
        {
          id: "lawmakers",
          name: "Skeptical Lawmakers",
          shortName: "Lawmakers",
          mood: "Fiscally Guarded \xB7 Fact-Driven",
          coreValues: "Cost-benefit ROI, phased oversight & preventing repeat disaster bills",
          toneCue: "Lead with preventative savings versus repeated emergency payouts.",
          accentHex: "#e5b869"
        },
        {
          id: "townhall",
          name: "Undecided Town Hall",
          shortName: "Residents",
          mood: "Shaken \xB7 Seeking Security",
          coreValues: "Home protection, rapid pump-out relief & neighborhood permanence",
          toneCue: "Lead with immediate neighborhood recovery and lasting home safety.",
          accentHex: "#7fb3ff"
        },
        {
          id: "students",
          name: "Supportive Students",
          shortName: "Youth Corps",
          mood: "Driven \xB7 Future-Focused",
          coreValues: "Ecological wetland buffers, modern engineering & civic service",
          toneCue: "Lead with living-shoreline science and next-generation resilience.",
          accentHex: "#6ee7a8"
        }
      ],
      openings: [
        {
          id: "cf_open_law",
          title: "Six Dollars Saved Per Dollar",
          excerpt: '"Every dollar invested in the modular seawall saves six in repeat federal flood payouts\u2014rebuilding the 1974 wall is the fiscally reckless choice."',
          appeal: "Logos \xB7 Preventative ROI",
          bestFor: "lawmakers",
          feedbackHit: "Reframes the bond as fiscal prudence\u2014exact match for skeptical lawmakers.",
          feedbackMiss: "Sounds detached to flooded families or ecological volunteers."
        },
        {
          id: "cf_open_town",
          title: "Keeping Bayview Home",
          excerpt: '"Three hundred families are sweeping silt from their porches today\u2014this bill guarantees pumps tonight and a dry shoreline for their children."',
          appeal: "Pathos \xB7 Home & Security",
          bestFor: "townhall",
          feedbackHit: "Speaks directly to displaced residents\u2019 deepest need for immediate relief and stability.",
          feedbackMiss: "Budget committee chairs demand hard ROI before funding."
        },
        {
          id: "cf_open_stu",
          title: "Living Shoreline Future",
          excerpt: '"We can pour brittle concrete again, or build a living-marsh seawall engineered by our coastal corps to outlast the next century."',
          appeal: "Ethos \xB7 Ecological Vision",
          bestFor: "students",
          secondaryFor: "townhall",
          feedbackHit: "Energizes youth resilience volunteers with bold modern engineering.",
          feedbackMiss: "Fiscal hawks question untested green-bond timelines without cost tables."
        }
      ],
      evidences: [
        {
          id: "cf_ev_roi",
          title: "10-Year Actuarial Loss Table",
          excerpt: "Submit the nonpartisan Treasury model showing $410M in avoided storm damage with milestone-gated contractor disbursements.",
          appeal: "Proof \xB7 Actuarial ROI",
          bestFor: "lawmakers",
          feedbackHit: "Closes the deal with nonpartisan numbers and milestone spending controls.",
          feedbackMiss: "Feels abstract to homeowners waiting on pump trucks and sandbags."
        },
        {
          id: "cf_ev_ward",
          title: "48-Hour Ward Relief Schedule",
          excerpt: "Map the 18 mobile pump stations and rapid home-elevation grants prioritized by flood-depth survey.",
          appeal: "Proof \xB7 Neighborhood Relief",
          bestFor: "townhall",
          feedbackHit: "Reassures residents with concrete, street-level recovery logistics.",
          feedbackMiss: "Lawmakers still ask how the long-term bond avoids cost overruns."
        },
        {
          id: "cf_ev_marsh",
          title: "Hydrology Lab Reef Study",
          excerpt: "Present the coastal lab simulation showing terraced oyster reefs cut wave energy by 44% alongside student restoration teams.",
          appeal: "Proof \xB7 Scientific Model",
          bestFor: "students",
          secondaryFor: "lawmakers",
          feedbackHit: "Backs ecological resilience with peer-reviewed wave-attenuation data.",
          feedbackMiss: "Homeowners still need immediate drainage and household timelines."
        }
      ],
      disruption: {
        kind: "rival_challenger",
        headline: "RIVAL CHALLENGER: INGRID SOLIS",
        source: "PRIMETIME CRITIQUE",
        detail: "Veteran commentator Ingrid Solis aired live footage from flooded Oak Ward, turning the gallery into an Undecided Town Hall of anxious residents. Recalibrate for Residents!",
        forcedAudience: "townhall",
        timeLimitSec: 20
      },
      hecklerQuotes: {
        lawmakers: '"Where is the Treasury\u2019s 10-year cost-benefit breakdown?!"',
        townhall: '"Our basements are still underwater\u2014where are the pump crews?!"',
        students: '"Don\u2019t just pour old concrete\u2014use living-shoreline science!"',
        dockworkers: '"Speak plainly!"'
      },
      editorialCritiques: {
        lawmakers: 'CAPITOL RECORD: "Emergency Chief Fails to Prove Bond ROI to Budget Hawks"',
        townhall: 'BAYVIEW HERALD: "Flooded Residents Hear Budget Jargon Instead of Rescue Plan"',
        students: 'COASTAL SCIENCE: "Recovery Pitch Misses Modern Ecological Resilience"',
        dockworkers: 'WIRE: "Off-Target Address"'
      },
      ovationQuote: 'CAPITOL DISPATCH: "A commanding pivot\u2014paired hard storm relief with airtight credibility. Unanimous committee applause."'
    },
    {
      id: "orbital-charter",
      tier: 3,
      blueprintUnlockOvations: 1,
      title: "The Orbital Transit Charter",
      subtitle: "High-Tier Blueprint \xB7 Civic Relay Summit",
      dateline: "GENEVA HALL \xB7 MAY 19 \xB7 11:30",
      briefingExcerpt: "UNLOCKED BLUEPRINT: After a regional fiber outage severed 120 rural clinics from telehealth networks, Chairwoman Priya Nair addresses the Civic Communications Summit. Facing skeptical lawmakers weighing a rival private no-oversight bid, she must ratify the Shared Emergency Relay Charter.",
      clues: {
        speaker: "Chairwoman Priya Nair \u2014 summit communications architect",
        audience: "Skeptical lawmakers comparing public vs. private bids",
        purpose: "Ratify the Shared Emergency Relay Charter",
        exigence: "Fiber outage severed 120 rural clinics from emergency care",
        context: "Rival private consortium pitching a no-oversight alternative"
      },
      dials: {
        speaker: [
          { id: "chairwoman", label: "Summit Chairwoman", tag: "ETHOS" },
          { id: "pilot", label: "Test Rocket Pilot", tag: "OPS" },
          { id: "critic", label: "Film Reviewer", tag: "ARTS" }
        ],
        audience: [
          { id: "lawmakers", label: "Skeptical Lawmakers", tag: "FISCAL" },
          { id: "townhall", label: "Undecided Town Hall", tag: "RURAL" },
          { id: "students", label: "Supportive Students", tag: "LABS" }
        ],
        purpose: [
          { id: "ratify_charter", label: "Ratify Shared Relay Charter", tag: "GOAL" },
          { id: "cancel_orbit", label: "Ban All Satellite Relays", tag: "BAN" },
          { id: "auction_spectrum", label: "Auction Emergency Bands", tag: "SALE" }
        ],
        exigence: [
          { id: "clinic_outage", label: "120 Rural Clinics Cut Off", tag: "URGENT" },
          { id: "anniversary", label: "Telecom Museum Opening", tag: "ROUTINE" },
          { id: "logo_vote", label: "Summit Crest Vote", tag: "MINOR" }
        ],
        context: [
          { id: "rival_bid", label: "Rival No-Oversight Private Bid", tag: "CLIMATE" },
          { id: "full_redundancy", label: "Surplus Fiber Redundancy", tag: "CALM" },
          { id: "holiday_recess", label: "Holiday Adjournment", tag: "BREAK" }
        ]
      },
      correctDials: {
        speaker: "chairwoman",
        audience: "lawmakers",
        purpose: "ratify_charter",
        exigence: "clinic_outage",
        context: "rival_bid"
      },
      primaryAudience: "lawmakers",
      audiences: [
        {
          id: "lawmakers",
          name: "Skeptical Lawmakers",
          shortName: "Lawmakers",
          mood: "Comparing Bids \xB7 Sovereign-Minded",
          coreValues: "Public accountability, open standards & long-term cost control",
          toneCue: "Contrast audited open-charter pricing against private lock-in.",
          accentHex: "#e5b869"
        },
        {
          id: "townhall",
          name: "Undecided Town Hall",
          shortName: "Rural Mayors",
          mood: "Urgent \xB7 Underserved",
          coreValues: "Guaranteed clinic uptime, zero rural surcharges & local access",
          toneCue: "Focus on dependable rural emergency coverage with local control.",
          accentHex: "#7fb3ff"
        },
        {
          id: "students",
          name: "Supportive Students",
          shortName: "Lab Fellows",
          mood: "Ambitious \xB7 Open-Science",
          coreValues: "Open-source telemetry, university ground stations & shared innovation",
          toneCue: "Highlight open orbital protocols and university engineering labs.",
          accentHex: "#6ee7a8"
        }
      ],
      openings: [
        {
          id: "oc_open_law",
          title: "No Monopoly on Lifelines",
          excerpt: '"Handing emergency medical bands to a single no-oversight bidder trades short-term speed for permanent public rate lock-in."',
          appeal: "Logos \xB7 Strategic Foresight",
          bestFor: "lawmakers",
          feedbackHit: "Hits lawmakers\u2019 exact concern over vendor lock-in and fiscal sovereignty.",
          feedbackMiss: "Rural mayors want immediate clinic uptime; fellows want open technical specs."
        },
        {
          id: "oc_open_town",
          title: "Every Clinic Stays Lit",
          excerpt: '"When a mountain fiber line snaps at midnight, a rural nurse shouldn\u2019t wait on a corporate billing desk to reach trauma doctors."',
          appeal: "Pathos \xB7 Rural Lifeline",
          bestFor: "townhall",
          feedbackHit: "Speaks with unmistakable urgency to rural mayors and towns.",
          feedbackMiss: "Lawmakers still need a direct comparison of charter vs. private bid terms."
        },
        {
          id: "oc_open_stu",
          title: "Open Sky Protocols",
          excerpt: '"By publishing the relay standard openly, forty university ground stations can verify every emergency packet in real time."',
          appeal: "Ethos \xB7 Open Innovation",
          bestFor: "students",
          feedbackHit: "Rallies university engineers around verifiable open-standard infrastructure.",
          feedbackMiss: "Sounds too academic for budget-focused delegates or rural clinic directors."
        }
      ],
      evidences: [
        {
          id: "oc_ev_bid",
          title: "15-Year Total Cost Comparison",
          excerpt: "Display the audited 15-year fee schedule proving shared charter relays cost 38% less than private exclusivity leases.",
          appeal: "Proof \xB7 Comparative Audit",
          bestFor: "lawmakers",
          feedbackHit: "Decisively undercuts the rival private bid with verified long-term math.",
          feedbackMiss: "Doesn\u2019t detail rural clinic failover speed or student lab access."
        },
        {
          id: "oc_ev_clinic",
          title: "90-Second Clinic Failover Demo",
          excerpt: "Cite the live Pinecrest Clinic trial switching from cut fiber to orbital relay in 84 seconds at zero town surcharge.",
          appeal: "Proof \xB7 Field Trial",
          bestFor: "townhall",
          feedbackHit: "Proves reliable, surcharge-free clinic continuity for rural communities.",
          feedbackMiss: "Lawmakers still ask about the 15-year charter budget ceiling."
        },
        {
          id: "oc_ev_open",
          title: "University Telemetry Benchmark",
          excerpt: "Present open-protocol latency logs co-authored by twelve public engineering labs showing 99.98% uptime.",
          appeal: "Proof \xB7 Peer Engineering",
          bestFor: "students",
          secondaryFor: "lawmakers",
          feedbackHit: "Inspires technical fellows with peer-verified open telemetry.",
          feedbackMiss: "Rural mayors want plain guarantees on local fees and emergency priority."
        }
      ],
      disruption: {
        kind: "news_flash",
        headline: "BREAKING WIRE: RURAL MAYORS WALK-IN",
        source: "SUMMIT FLOOR",
        detail: "A coalition of Rural Mayors just took the guest microphones demanding surcharge-free clinic guarantees\u2014pivot your delivery to Undecided Town Hall (Rural Mayors)!",
        forcedAudience: "townhall",
        timeLimitSec: 19
      },
      hecklerQuotes: {
        lawmakers: '"Show us why the shared charter beats the private bid over 15 years!"',
        townhall: '"Will our county clinics stay online without surprise fees?!"',
        students: '"Keep the relay protocol open for public research!"',
        dockworkers: '"Hold the line!"'
      },
      editorialCritiques: {
        lawmakers: 'SUMMIT LEDGER: "Chairwoman Misses Opportunity to Dismantle Private Bid Math"',
        townhall: 'RURAL TELEGRAPH: "Clinic Mayors Left Without Clear Failover Guarantee"',
        students: 'TECH REVIEW: "Charter Pitch Skips Open-Standard Engineering Strengths"',
        dockworkers: 'WIRE: "Missed Alignment"'
      },
      ovationQuote: 'GLOBAL CIVIC REVIEW: "High-tier blueprint mastered\u2014ratified by acclamation with both lawmakers and rural mayors on their feet."'
    },
    {
      id: "centennial-accord",
      tier: 3,
      blueprintUnlockOvations: 2,
      title: "The Centennial Civic Accord",
      subtitle: "High-Tier Blueprint \xB7 Watershed Treaty Keynote",
      dateline: "RIVERGATE HALL \xB7 AUG 29 \xB7 16:00",
      briefingExcerpt: "UNLOCKED BLUEPRINT: After three record drought summers pushed reservoir levels to 28%, Chief Rapporteur Owen Bellamy opens the Regional Water Compact Assembly. Facing an undecided town hall of upstream farmers and downstream cities amid threats of a walkout, he must secure ratification of the 50-year Shared Watershed Accord.",
      clues: {
        speaker: "Chief Rapporteur Owen Bellamy \u2014 impartial compact drafter",
        audience: "Undecided town hall of upstream & downstream communities",
        purpose: "Secure ratification of the 50-year Shared Watershed Accord",
        exigence: "Reservoirs dropped to 28% after three record drought years",
        context: "Upstream counties threatening to walk out of negotiations"
      },
      dials: {
        speaker: [
          { id: "rapporteur", label: "Chief Treaty Rapporteur", tag: "ETHOS" },
          { id: "lobbyist", label: "Bottling Exec", tag: "CORP" },
          { id: "tourist", label: "River Guide", tag: "LOCAL" }
        ],
        audience: [
          { id: "townhall", label: "Undecided Town Hall", tag: "BASIN" },
          { id: "lawmakers", label: "Skeptical Lawmakers", tag: "LEGAL" },
          { id: "students", label: "Supportive Students", tag: "FELLOWS" }
        ],
        purpose: [
          { id: "ratify_accord", label: "Ratify 50-Year Water Accord", tag: "GOAL" },
          { id: "build_casino", label: "Approve Riverfront Resort", tag: "TRADE" },
          { id: "delay_decade", label: "Postpone Talks 10 Years", tag: "DELAY" }
        ],
        exigence: [
          { id: "reservoir_28", label: "Reservoirs at 28% Drought Low", tag: "URGENT" },
          { id: "bridge_paint", label: "Bridge Lighting Ceremony", tag: "MINOR" },
          { id: "map_reprint", label: "Annual Atlas Reprint", tag: "ROUTINE" }
        ],
        context: [
          { id: "walkout_threat", label: "Upstream Walkout Threat", tag: "CLIMATE" },
          { id: "flood_surplus", label: "Record Snowpack Surplus", tag: "BOOM" },
          { id: "unanimous_poll", label: "Unanimous Pre-Vote Poll", tag: "CALM" }
        ]
      },
      correctDials: {
        speaker: "rapporteur",
        audience: "townhall",
        purpose: "ratify_accord",
        exigence: "reservoir_28",
        context: "walkout_threat"
      },
      primaryAudience: "townhall",
      audiences: [
        {
          id: "townhall",
          name: "Undecided Town Hall",
          shortName: "Basin Towns",
          mood: "Divided \xB7 Fearing Unfair Cuts",
          coreValues: "Proportional fairness, farm-and-city parity & plain shared sacrifice",
          toneCue: "Lead with equal basin-wide rules so no county feels singled out.",
          accentHex: "#7fb3ff"
        },
        {
          id: "lawmakers",
          name: "Skeptical Lawmakers",
          shortName: "Lawmakers",
          mood: "Constitutional \xB7 Strict",
          coreValues: "Enforceable arbitration, interstate precedent & verifiable metering",
          toneCue: "Lead with binding compact enforcement and historic water-law precedent.",
          accentHex: "#e5b869"
        },
        {
          id: "students",
          name: "Supportive Students",
          shortName: "Civic Fellows",
          mood: "Hopeful \xB7 Long-Horizon",
          coreValues: "Intergenerational stewardship, aquifer recharge & 50-year vision",
          toneCue: "Lead with the legacy we leave the next fifty years of the basin.",
          accentHex: "#6ee7a8"
        }
      ],
      openings: [
        {
          id: "cc_open_town",
          title: "One River, Equal Measure",
          excerpt: '"An upstream orchard and a downstream tap drink from the same snowpack\u2014every conservation tier in this accord applies equally mile for mile."',
          appeal: "Ethos \xB7 Proportional Fairness",
          bestFor: "townhall",
          feedbackHit: "De-escalates regional rivalry with unmistakable fairness across every county.",
          feedbackMiss: "Lawmakers want enforcement clauses; youth fellows want 50-year ecological stewardship."
        },
        {
          id: "cc_open_law",
          title: "Enforceable Basin Precedent",
          excerpt: '"A handshake dissolves in the next drought; Article IV binds every county to independent gauge metering and automatic arbitration."',
          appeal: "Logos \xB7 Binding Enforcement",
          bestFor: "lawmakers",
          feedbackHit: "Satisfies skeptical lawmakers that the compact has legal teeth.",
          feedbackMiss: "Sounds stern and punitive to worried family farms seeking fair partnership."
        },
        {
          id: "cc_open_stu",
          title: "The Fifty-Year Promise",
          excerpt: '"We are not negotiating for next quarter\u2019s balance sheet\u2014we are deciding whether this river still runs for the graduates of 2076."',
          appeal: "Pathos \xB7 Intergenerational Legacy",
          bestFor: "students",
          secondaryFor: "townhall",
          feedbackHit: "Inspires next-generation fellows with long-horizon civic stewardship.",
          feedbackMiss: "Delegates threatening a walkout demand immediate proportional protections."
        }
      ],
      evidences: [
        {
          id: "cc_ev_parity",
          title: "County-by-County Parity Chart",
          excerpt: "Show the proportional drought-tier index proving upstream farms and downstream metros share identical 12% efficiency credits.",
          appeal: "Proof \xB7 Equal Sacrifice",
          bestFor: "townhall",
          feedbackHit: "Neutralizes walkout fears by proving no region carries an unfair burden.",
          feedbackMiss: "Lawmakers still ask how compliance is enforced if a county misses targets."
        },
        {
          id: "cc_ev_gauge",
          title: "Independent Telemetry & Compact Law",
          excerpt: "Cite the 1942 interstate river precedent and automated solar flow-gauges audited jointly by three neutral hydrology courts.",
          appeal: "Proof \xB7 Legal & Technical Audit",
          bestFor: "lawmakers",
          feedbackHit: "Locks in legislative confidence with precedent and tamper-proof metering.",
          feedbackMiss: "Too legalistic for residents looking for everyday fairness."
        },
        {
          id: "cc_ev_aquifer",
          title: "50-Year Aquifer Recharge Forecast",
          excerpt: "Present the basin-wide recharge curve restoring groundwater tables 18 feet over two decades through joint wetland restoration.",
          appeal: "Proof \xB7 Ecological Horizon",
          bestFor: "students",
          feedbackHit: "Shows fellows a scientifically grounded path to long-term river recovery.",
          feedbackMiss: "Immediate county delegates still question short-term enforcement parity."
        }
      ],
      disruption: {
        kind: "rival_challenger",
        headline: "RIVAL CHALLENGER: VICTOR KRELL",
        source: "FLOOR AMENDMENT ALERT",
        detail: "Veteran negotiator Victor Krell just rallied Skeptical Lawmakers behind a motion to table the vote over enforcement doubts\u2014recalibrate for Lawmakers before delivering!",
        forcedAudience: "lawmakers",
        timeLimitSec: 18
      },
      hecklerQuotes: {
        townhall: '"Why should our county cut first while downstream cities waste water?!"',
        lawmakers: '"Without binding arbitration and gauge audits, this treaty is ink on sand!"',
        students: '"Think fifty years ahead\u2014what about aquifer recharge?!"',
        dockworkers: '"Make it fair!"'
      },
      editorialCritiques: {
        townhall: 'RIVERGATE TIMES: "Rapporteur Fails to Calm Upstream-Downstream Divide"',
        lawmakers: 'COMPACT JOURNAL: "Keynote Leaves Crucial Enforcement Questions Unanswered"',
        students: 'NEXT-GEN CIVICS: "Speech Misses Long-Horizon Watershed Stewardship"',
        dockworkers: 'WIRE: "Off Target"'
      },
      ovationQuote: 'THE CENTENNIAL RECORD: "Historic statesmanship\u2014every delegation stood as the Fifty-Year Accord passed into civic law."'
    }
  ];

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
  var WarRoomAudio = class {
    audio;
    loaded = false;
    loadingPromise = null;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.28,
        sfxVolume: 0.65,
        muteStorageKey: "rtc_muted_v1",
        defaultSfxMinGapMs: 45
      });
    }
    async unlockAndStart() {
      try {
        await this.audio.unlock();
        await this.ensureLoaded();
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.audio.playBgm("bgm_warroom", { loop: true, volume: 0.28, fadeMs: 600 });
        }
      } catch {
      }
    }
    async ensureLoaded() {
      if (this.loaded) return;
      if (!this.loadingPromise) {
        this.loadingPromise = this.audio.load({
          bgm_warroom: "assets/audio/bgm_warroom.mp3",
          dial_click: "assets/audio/dial_click.wav",
          dial_lock: "assets/audio/dial_lock.wav",
          card_flip: "assets/audio/card_flip.wav",
          audience_shift: "assets/audio/audience_shift.wav",
          ovation: "assets/audio/ovation.wav",
          heckle: "assets/audio/heckle.wav",
          news_flash: "assets/audio/news_flash.wav",
          blueprint_unlock: "assets/audio/blueprint_unlock.wav"
        }).then(() => {
          this.loaded = true;
        }).catch(() => {
          this.loaded = true;
        });
      }
      await this.loadingPromise;
    }
    playSfx(name, opts) {
      if (!this.loaded) {
        void this.unlockAndStart();
        return;
      }
      try {
        this.audio.playSfx(name, opts);
      } catch {
      }
    }
    toggleMute() {
      const next = this.audio.toggleMute();
      return next;
    }
    isMuted() {
      return this.audio.isMuted();
    }
    dispose() {
      this.audio.dispose();
    }
  };
  var warRoomAudio = new WarRoomAudio();

  // src/state.ts
  var DIAL_KEYS = ["speaker", "audience", "purpose", "exigence", "context"];
  var DEFAULT_PROGRESS = {
    schemaVersion: 1,
    bestScore: 0,
    totalOvations: 0,
    unlockedBlueprints: [],
    completedScenarios: []
  };
  var GameController = class extends eventemitter3_default {
    screen = "title";
    phase = "calibrate";
    score = 0;
    lives = 3;
    maxLives = 3;
    ovations = 0;
    streak = 0;
    scenarioIndex = 0;
    paused = false;
    selectedDials = {
      speaker: "",
      audience: "",
      purpose: "",
      exigence: "",
      context: ""
    };
    dialsLocked = false;
    dialAccuracy = 0;
    activeAudience = "dockworkers";
    selectedOpeningId = null;
    selectedEvidenceId = null;
    disruptionTriggered = false;
    disruptionRemainingSec = 0;
    lastResult = null;
    progress = { ...DEFAULT_PROGRESS };
    unsubscribeAutoSave = null;
    constructor() {
      super();
      this.loadScenarioState(0);
      void this.hydrateProgress();
    }
    async hydrateProgress() {
      try {
        const raw = await loadState("rtc_progress_v1", DEFAULT_PROGRESS);
        if (raw && typeof raw === "object") {
          this.progress = {
            schemaVersion: 1,
            bestScore: Number.isFinite(raw.bestScore) ? Number(raw.bestScore) : 0,
            totalOvations: Number.isFinite(raw.totalOvations) ? Number(raw.totalOvations) : 0,
            unlockedBlueprints: Array.isArray(raw.unlockedBlueprints) ? [...raw.unlockedBlueprints] : [],
            completedScenarios: Array.isArray(raw.completedScenarios) ? [...raw.completedScenarios] : []
          };
        }
        this.unsubscribeAutoSave = registerAutoSave(
          () => ({ rtc_progress_v1: this.progress }),
          { intervalMs: 12e3, key: "rtc_progress_v1" }
        );
        this.emitChange();
      } catch {
      }
    }
    persistProgress() {
      this.progress.bestScore = Math.max(this.progress.bestScore, this.score);
      void saveState("rtc_progress_v1", this.progress).catch(() => {
      });
    }
    getCampaignQueue() {
      return SCENARIOS.filter(
        (s) => s.tier < 3 || this.progress.unlockedBlueprints.includes(s.id) || s.blueprintUnlockOvations !== void 0 && this.ovations >= s.blueprintUnlockOvations
      );
    }
    getScenario() {
      const queue = this.getCampaignQueue();
      const idx = Math.max(0, Math.min(this.scenarioIndex, queue.length - 1));
      return queue[idx];
    }
    startCampaign(specificScenarioId) {
      void warRoomAudio.unlockAndStart();
      warRoomAudio.playSfx("card_flip");
      this.screen = "playing";
      this.score = 0;
      this.lives = this.maxLives;
      this.ovations = 0;
      this.streak = 0;
      this.paused = false;
      const queue = this.getCampaignQueue();
      let startIdx = 0;
      if (specificScenarioId) {
        const found = queue.findIndex((s) => s.id === specificScenarioId);
        if (found >= 0) startIdx = found;
      }
      this.loadScenarioState(startIdx);
      this.emitChange();
    }
    loadScenarioState(index) {
      const queue = this.getCampaignQueue();
      this.scenarioIndex = Math.max(0, Math.min(index, queue.length - 1));
      const s = queue[this.scenarioIndex];
      this.phase = "calibrate";
      this.dialsLocked = false;
      this.dialAccuracy = 0;
      this.activeAudience = s.primaryAudience;
      this.selectedOpeningId = null;
      this.selectedEvidenceId = null;
      this.disruptionTriggered = false;
      this.disruptionRemainingSec = 0;
      this.lastResult = null;
      for (const key of DIAL_KEYS) {
        const opts = s.dials[key];
        const nonCorrect = opts.find((o) => o.id !== s.correctDials[key]);
        this.selectedDials[key] = nonCorrect ? nonCorrect.id : opts[0].id;
      }
    }
    cycleDial(key, dir = 1) {
      if (this.screen !== "playing" || this.dialsLocked || this.phase !== "calibrate") return;
      const s = this.getScenario();
      const opts = s.dials[key];
      const currIdx = opts.findIndex((o) => o.id === this.selectedDials[key]);
      const nextIdx = (currIdx + dir + opts.length) % opts.length;
      this.selectedDials[key] = opts[nextIdx].id;
      const matched = this.selectedDials[key] === s.correctDials[key];
      warRoomAudio.playSfx("dial_click", { rate: matched ? 1.12 : 0.96 });
      this.emit("dialPulse", key, matched);
      this.emitChange();
    }
    setDialOption(key, optionId) {
      if (this.screen !== "playing" || this.dialsLocked || this.phase !== "calibrate") return;
      const s = this.getScenario();
      if (!s.dials[key].some((o) => o.id === optionId)) return;
      this.selectedDials[key] = optionId;
      const matched = optionId === s.correctDials[key];
      warRoomAudio.playSfx("dial_click", { rate: matched ? 1.12 : 0.96 });
      this.emit("dialPulse", key, matched);
      this.emitChange();
    }
    getMatchedDialCount() {
      const s = this.getScenario();
      let count = 0;
      for (const key of DIAL_KEYS) {
        if (this.selectedDials[key] === s.correctDials[key]) count++;
      }
      return count;
    }
    lockDials() {
      if (this.screen !== "playing" || this.phase !== "calibrate") return;
      const s = this.getScenario();
      this.dialsLocked = true;
      const matched = this.getMatchedDialCount();
      this.dialAccuracy = Math.round(matched / DIAL_KEYS.length * 100);
      const dialAud = this.selectedDials.audience;
      if (s.audiences.some((a) => a.id === dialAud)) {
        this.activeAudience = dialAud;
      } else {
        this.activeAudience = s.primaryAudience;
      }
      this.phase = "draft";
      warRoomAudio.playSfx("dial_lock");
      this.emitChange();
    }
    shiftAudience(audienceId) {
      if (this.screen !== "playing" || this.phase !== "draft" && this.phase !== "disruption") return;
      const s = this.getScenario();
      if (!s.audiences.some((a) => a.id === audienceId)) return;
      if (this.activeAudience === audienceId) return;
      this.activeAudience = audienceId;
      warRoomAudio.playSfx("audience_shift");
      this.emitChange();
    }
    selectOpening(id) {
      if (this.screen !== "playing" || this.phase !== "draft" && this.phase !== "disruption") return;
      this.selectedOpeningId = id;
      warRoomAudio.playSfx("card_flip", { rate: 1.04 });
      this.emitChange();
    }
    selectEvidence(id) {
      if (this.screen !== "playing" || this.phase !== "draft" && this.phase !== "disruption") return;
      this.selectedEvidenceId = id;
      warRoomAudio.playSfx("card_flip", { rate: 0.94 });
      this.emitChange();
    }
    triggerDisruption() {
      if (this.screen !== "playing" || this.disruptionTriggered) return;
      const s = this.getScenario();
      this.disruptionTriggered = true;
      this.phase = "disruption";
      this.disruptionRemainingSec = s.disruption.timeLimitSec;
      this.activeAudience = s.disruption.forcedAudience;
      warRoomAudio.playSfx("news_flash");
      this.emit("disruption", s.disruption.kind);
      this.emitChange();
    }
    deliverAddress() {
      if (this.screen !== "playing") return;
      if (this.phase === "calibrate") {
        this.lockDials();
        return;
      }
      if (!this.selectedOpeningId || !this.selectedEvidenceId) return;
      if (this.phase === "draft" && !this.disruptionTriggered) {
        this.triggerDisruption();
        return;
      }
      if (this.phase !== "disruption" && this.phase !== "draft") return;
      this.evaluateDelivery();
    }
    evaluateDelivery() {
      const s = this.getScenario();
      const targetAudience = this.disruptionTriggered ? s.disruption.forcedAudience : this.activeAudience;
      const opening = s.openings.find((o) => o.id === this.selectedOpeningId) ?? s.openings[0];
      const evidence = s.evidences.find((e) => e.id === this.selectedEvidenceId) ?? s.evidences[0];
      let openingPts = 0;
      if (opening.bestFor === targetAudience) openingPts = 50;
      else if (opening.secondaryFor === targetAudience) openingPts = 25;
      let evidencePts = 0;
      if (evidence.bestFor === targetAudience) evidencePts = 50;
      else if (evidence.secondaryFor === targetAudience) evidencePts = 25;
      const draftScorePct = openingPts + evidencePts;
      const audiencePenalty = this.disruptionTriggered && this.activeAudience !== targetAudience ? 15 : 0;
      const alignmentPct = Math.max(
        0,
        Math.min(100, Math.round(this.dialAccuracy * 0.35 + draftScorePct * 0.65) - audiencePenalty)
      );
      const audName = s.audiences.find((a) => a.id === targetAudience)?.name ?? targetAudience;
      let tier;
      let pointsEarned = 0;
      let headline = "";
      let quote = "";
      let explanation = "";
      let unlockedBlueprintTitle;
      if (alignmentPct >= 85) {
        tier = "ovation";
        this.ovations += 1;
        this.streak += 1;
        const speedBonus = this.disruptionTriggered ? Math.round(this.disruptionRemainingSec * 12) : 0;
        pointsEarned = 400 + alignmentPct * 4 + this.streak * 75 + speedBonus;
        this.score += pointsEarned;
        headline = "STANDING OVATION";
        quote = s.ovationQuote;
        explanation = `${opening.feedbackHit} ${evidence.feedbackHit}`;
        if (!this.progress.completedScenarios.includes(s.id)) {
          this.progress.completedScenarios.push(s.id);
        }
        this.progress.totalOvations += 1;
        for (const bp of SCENARIOS) {
          if (bp.tier === 3 && bp.blueprintUnlockOvations !== void 0 && this.ovations >= bp.blueprintUnlockOvations && !this.progress.unlockedBlueprints.includes(bp.id)) {
            this.progress.unlockedBlueprints.push(bp.id);
            unlockedBlueprintTitle = bp.title;
          }
        }
        warRoomAudio.playSfx("ovation");
        if (unlockedBlueprintTitle) {
          setTimeout(() => warRoomAudio.playSfx("blueprint_unlock"), 450);
        }
      } else if (alignmentPct >= 60) {
        tier = "measured";
        this.streak = 0;
        pointsEarned = 180 + alignmentPct * 2;
        this.score += pointsEarned;
        headline = "MEASURED RECEPTION";
        quote = s.editorialCritiques[targetAudience] || "POLITE APPLAUSE \xB7 MIXED REVIEWS";
        const openNote = opening.bestFor === targetAudience ? opening.feedbackHit : opening.feedbackMiss;
        const evNote = evidence.bestFor === targetAudience ? evidence.feedbackHit : evidence.feedbackMiss;
        explanation = `Audience (${audName}) wanted tighter alignment: ${openNote} ${evNote}`;
        if (!this.progress.completedScenarios.includes(s.id)) {
          this.progress.completedScenarios.push(s.id);
        }
        warRoomAudio.playSfx("dial_lock", { rate: 0.85 });
      } else {
        tier = "heckle";
        this.streak = 0;
        this.lives = Math.max(0, this.lives - 1);
        pointsEarned = 40;
        this.score += pointsEarned;
        headline = "HECKLER OUTBURST & EDITORIAL CRITIQUE";
        quote = `${s.hecklerQuotes[targetAudience]}  \u2014  ${s.editorialCritiques[targetAudience]}`;
        const openNote = opening.bestFor === targetAudience ? opening.feedbackHit : opening.feedbackMiss;
        const evNote = evidence.bestFor === targetAudience ? evidence.feedbackHit : evidence.feedbackMiss;
        explanation = `Missed core values of ${audName}: ${openNote} ${evNote}`;
        warRoomAudio.playSfx("heckle");
      }
      this.lastResult = {
        alignmentPct,
        dialScorePct: this.dialAccuracy,
        draftScorePct,
        tier,
        pointsEarned,
        headline,
        quote,
        explanation,
        unlockedBlueprintTitle
      };
      this.phase = "result";
      this.persistProgress();
      this.emit("reaction", tier, this.lastResult);
      this.emitChange();
    }
    advanceAfterResult() {
      if (this.screen !== "playing" || this.phase !== "result") return;
      if (this.lives <= 0) {
        this.screen = "gameover";
        this.persistProgress();
        this.emitChange();
        return;
      }
      const queue = this.getCampaignQueue();
      if (this.scenarioIndex + 1 < queue.length) {
        warRoomAudio.playSfx("card_flip");
        this.loadScenarioState(this.scenarioIndex + 1);
      } else {
        this.screen = "victory";
        this.persistProgress();
        warRoomAudio.playSfx("ovation");
      }
      this.emitChange();
    }
    retryCurrentBriefing() {
      if (this.screen !== "playing" || this.lives <= 0) return;
      warRoomAudio.playSfx("card_flip");
      this.loadScenarioState(this.scenarioIndex);
      this.emitChange();
    }
    step(dtSeconds) {
      if (this.paused || this.screen !== "playing") return;
      if (this.phase === "disruption" && this.disruptionRemainingSec > 0) {
        this.disruptionRemainingSec = Math.max(0, this.disruptionRemainingSec - dtSeconds);
        if (this.disruptionRemainingSec <= 0) {
          this.evaluateDelivery();
        } else {
          this.emitChange();
        }
      }
    }
    computeFulcrumTilt() {
      const s = this.getScenario();
      if (this.phase === "calibrate") {
        const matched = this.getMatchedDialCount();
        if (matched === DIAL_KEYS.length) return 0;
        const err = (DIAL_KEYS.length - matched) / DIAL_KEYS.length;
        const dir = this.selectedDials.speaker === s.correctDials.speaker ? 1 : -1;
        return Math.max(-0.85, Math.min(0.85, dir * err * 0.78));
      }
      if (this.phase === "result" && this.lastResult) {
        if (this.lastResult.tier === "ovation") return 0;
        if (this.lastResult.tier === "measured") return 0.24;
        return -0.78;
      }
      const opening = s.openings.find((o) => o.id === this.selectedOpeningId);
      const evidence = s.evidences.find((e) => e.id === this.selectedEvidenceId);
      let leftWeight = 0;
      if (!opening) leftWeight = -0.35;
      else if (opening.bestFor === this.activeAudience) leftWeight = 0;
      else if (opening.secondaryFor === this.activeAudience) leftWeight = -0.22;
      else leftWeight = -0.52;
      let rightWeight = 0;
      if (!evidence) rightWeight = 0.35;
      else if (evidence.bestFor === this.activeAudience) rightWeight = 0;
      else if (evidence.secondaryFor === this.activeAudience) rightWeight = 0.22;
      else rightWeight = 0.52;
      if (!opening && !evidence) return -0.38;
      if (leftWeight === 0 && rightWeight === 0) return 0;
      return Math.max(-0.85, Math.min(0.85, leftWeight + rightWeight + (leftWeight !== 0 && rightWeight !== 0 ? -0.18 : 0)));
    }
    computeResonance() {
      const s = this.getScenario();
      if (this.phase === "calibrate") {
        return this.getMatchedDialCount() / DIAL_KEYS.length;
      }
      if (this.phase === "result" && this.lastResult) {
        return this.lastResult.alignmentPct / 100;
      }
      const opening = s.openings.find((o) => o.id === this.selectedOpeningId);
      const evidence = s.evidences.find((e) => e.id === this.selectedEvidenceId);
      let draftScore = 0;
      if (opening) {
        draftScore += opening.bestFor === this.activeAudience ? 0.5 : opening.secondaryFor === this.activeAudience ? 0.25 : 0.05;
      }
      if (evidence) {
        draftScore += evidence.bestFor === this.activeAudience ? 0.5 : evidence.secondaryFor === this.activeAudience ? 0.25 : 0.05;
      }
      return Math.min(1, this.dialAccuracy / 100 * 0.35 + draftScore * 0.65);
    }
    getRank() {
      if (this.ovations >= 4) return "Chief Speechwriter";
      if (this.ovations >= 2) return "Senior Strategist";
      if (this.ovations >= 1) return "Lead Rhetorician";
      return "Editorial Fellow";
    }
    getSnapshot() {
      const s = this.getScenario();
      return {
        screen: this.screen,
        phase: this.phase,
        score: this.score,
        lives: this.lives,
        maxLives: this.maxLives,
        ovations: this.ovations,
        streak: this.streak,
        scenarioIndex: this.scenarioIndex,
        scenarioId: s.id,
        scenarioTitle: s.title,
        activeAudience: this.activeAudience,
        dialsLocked: this.dialsLocked,
        dialAccuracy: this.dialAccuracy,
        fulcrumTilt: this.computeFulcrumTilt(),
        resonance: this.computeResonance(),
        disruptionActive: this.phase === "disruption",
        disruptionRemainingSec: Math.round(this.disruptionRemainingSec * 10) / 10,
        player: {
          rank: this.getRank(),
          credibility: this.lives,
          unlockedBlueprints: this.progress.unlockedBlueprints.length
        }
      };
    }
    emitChange() {
      this.emit("change", this.getSnapshot());
    }
    dispose() {
      this.unsubscribeAutoSave?.();
    }
  };

  // src/scenes/WarRoomScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var WarRoomScene = class extends import_phaser.default.Scene {
    controller;
    bg;
    gfx;
    sealSprite;
    crestSprite;
    rivalSprite;
    labelSpeaker;
    labelAudience;
    labelPurpose;
    labelExigence;
    labelContext;
    currentTilt = 0;
    currentResonance = 0.2;
    elapsed = 0;
    sparks = [];
    rings = [];
    shakeTimer = 0;
    onReactionBound;
    onDisruptionBound;
    onDialPulseBound;
    onResizeBound;
    constructor() {
      super("WarRoomScene");
    }
    setController(controller) {
      this.controller = controller;
    }
    preload() {
      this.load.image("war_room_desk", "assets/backgrounds/war_room_desk.png");
      this.load.image("civic_seal", "assets/sprites/civic_seal.png");
      this.load.image("rival_badge", "assets/sprites/rival_badge.png");
      this.load.image("blueprint_crest", "assets/sprites/blueprint_crest.png");
    }
    create() {
      this.sparks = [];
      this.rings = [];
      this.elapsed = 0;
      this.currentTilt = 0;
      this.currentResonance = 0.25;
      this.shakeTimer = 0;
      this.bg = this.add.image(0, 0, "war_room_desk").setOrigin(0.5, 0.5).setDepth(0);
      this.gfx = this.add.graphics().setDepth(5);
      this.crestSprite = this.add.image(0, 0, "blueprint_crest").setOrigin(0.5).setAlpha(0.24).setDepth(4);
      this.sealSprite = this.add.image(0, 0, "civic_seal").setOrigin(0.5).setAlpha(0).setDepth(12);
      this.rivalSprite = this.add.image(0, 0, "rival_badge").setOrigin(0.5).setAlpha(0).setDepth(12);
      const monoStyle = {
        fontFamily: '"Space Mono", monospace',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#e8dfc8",
        backgroundColor: "#0d1522cc",
        padding: { x: 6, y: 3 },
        align: "center"
      };
      this.labelSpeaker = this.add.text(0, 0, "SPEAKER", monoStyle).setOrigin(0.5).setDepth(10);
      this.labelAudience = this.add.text(0, 0, "AUDIENCE", monoStyle).setOrigin(0.5).setDepth(10);
      this.labelPurpose = this.add.text(0, 0, "PURPOSE", monoStyle).setOrigin(0.5).setDepth(10);
      this.labelExigence = this.add.text(0, 0, "EXIGENCE", { ...monoStyle, fontSize: "11px", color: "#4de1d9" }).setOrigin(0.5).setDepth(10);
      this.labelContext = this.add.text(0, 0, "CONTEXT RING", { ...monoStyle, fontSize: "10px", color: "#d8b26e" }).setOrigin(0.5).setDepth(10);
      this.layoutScene();
      this.onResizeBound = () => this.layoutScene();
      this.scale.on("resize", this.onResizeBound);
      if (this.controller) {
        this.onReactionBound = (tier) => this.handleReaction(tier);
        this.onDisruptionBound = (kind) => this.handleDisruption(kind);
        this.onDialPulseBound = (_dial, matched) => this.spawnDialRing(matched);
        this.controller.on("reaction", this.onReactionBound);
        this.controller.on("disruption", this.onDisruptionBound);
        this.controller.on("dialPulse", this.onDialPulseBound);
      }
      this.events.once("shutdown", () => {
        if (this.onResizeBound) this.scale.off("resize", this.onResizeBound);
        if (this.controller) {
          if (this.onReactionBound) this.controller.off("reaction", this.onReactionBound);
          if (this.onDisruptionBound) this.controller.off("disruption", this.onDisruptionBound);
          if (this.onDialPulseBound) this.controller.off("dialPulse", this.onDialPulseBound);
        }
      });
    }
    getCenter() {
      const w = this.scale.width;
      const h = this.scale.height;
      const compactH = h < 460;
      const cx = w * 0.5;
      const cy = compactH ? h * 0.45 : h * 0.47;
      const radius = compactH ? Math.max(54, Math.min(w * 0.11, h * 0.185, 80)) : Math.max(76, Math.min(w * 0.16, h * 0.24, 155));
      return { cx, cy, radius };
    }
    layoutScene() {
      const w = this.scale.width;
      const h = this.scale.height;
      if (this.bg) {
        this.bg.setPosition(w * 0.5, h * 0.5);
        const scale = Math.max(w / this.bg.width, h / this.bg.height);
        this.bg.setScale(scale);
      }
      const { cx, cy, radius } = this.getCenter();
      if (this.crestSprite) {
        this.crestSprite.setPosition(cx, cy + 4);
        const crestScale = radius * 0.82 / 256;
        this.crestSprite.setScale(crestScale);
      }
      if (this.sealSprite) {
        this.sealSprite.setPosition(cx, cy);
        this.sealSprite.setScale(radius * 0.9 / 256);
      }
      if (this.rivalSprite) {
        this.rivalSprite.setPosition(cx, cy - radius * 0.15);
        this.rivalSprite.setScale(radius * 0.72 / 256);
      }
    }
    spawnDialRing(matched) {
      const { cx, cy, radius } = this.getCenter();
      this.rings.push({
        x: cx,
        y: cy,
        radius: radius * 0.35,
        maxRadius: radius * 1.45,
        color: matched ? 5104089 : 14201454,
        alpha: 0.75
      });
    }
    handleDisruption(kind) {
      const { cx, cy, radius } = this.getCenter();
      this.shakeTimer = 0.28;
      for (let i = 0; i < 3; i++) {
        this.rings.push({
          x: cx,
          y: cy,
          radius: 18 + i * 24,
          maxRadius: radius * 1.85,
          color: kind === "rival_challenger" ? 14240599 : 15903035,
          alpha: 0.9
        });
      }
      if (kind === "rival_challenger" && this.rivalSprite) {
        this.rivalSprite.setAlpha(0.95).setScale(radius * 0.95 / 256);
        this.tweens.add({
          targets: this.rivalSprite,
          alpha: 0,
          scale: radius * 0.65 / 256,
          duration: 1800,
          ease: "Cubic.easeOut"
        });
      }
    }
    handleReaction(tier) {
      const { cx, cy, radius } = this.getCenter();
      if (tier === "ovation") {
        for (let i = 0; i < 55; i++) {
          const angle = Math.PI * 2 * i / 55 + Math.random() * 0.25;
          const speed = 90 + Math.random() * 210;
          this.sparks.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 40,
            life: 0,
            maxLife: 0.9 + Math.random() * 0.7,
            color: i % 3 === 0 ? 5104089 : 16042868,
            size: 2.5 + Math.random() * 3
          });
        }
        this.rings.push({
          x: cx,
          y: cy,
          radius: 20,
          maxRadius: radius * 2.1,
          color: 16042868,
          alpha: 0.95
        });
        if (this.sealSprite) {
          this.sealSprite.setAlpha(0.95).setScale(radius * 1.15 / 256);
          this.tweens.add({
            targets: this.sealSprite,
            scale: radius * 0.85 / 256,
            alpha: 0,
            duration: 1700,
            ease: "Cubic.easeOut"
          });
        }
      } else if (tier === "heckle") {
        this.shakeTimer = 0.4;
        for (let i = 0; i < 28; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 60 + Math.random() * 140;
          this.sparks.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 0,
            maxLife: 0.65 + Math.random() * 0.35,
            color: 14240599,
            size: 2.5 + Math.random() * 2.5
          });
        }
        this.rings.push({
          x: cx,
          y: cy,
          radius: 24,
          maxRadius: radius * 1.75,
          color: 14240599,
          alpha: 0.9
        });
      } else {
        this.rings.push({
          x: cx,
          y: cy,
          radius: 20,
          maxRadius: radius * 1.5,
          color: 8369151,
          alpha: 0.8
        });
      }
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.elapsed += dt;
      if (this.controller) {
        this.controller.step(dt);
      }
      const snap = this.controller?.getSnapshot();
      const targetTilt = snap ? snap.fulcrumTilt : Math.sin(this.elapsed * 0.8) * 0.14;
      const targetRes = snap ? snap.resonance : 0.65;
      this.currentTilt += (targetTilt - this.currentTilt) * Math.min(1, dt * 6.5);
      this.currentResonance += (targetRes - this.currentResonance) * Math.min(1, dt * 5.5);
      if (this.shakeTimer > 0) {
        this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      }
      this.drawConsole(dt, snap?.disruptionActive ?? false, snap?.screen === "playing");
    }
    drawConsole(dt, disruptionActive, isPlaying) {
      const g = this.gfx;
      g.clear();
      const { cx: baseCx, cy: baseCy, radius } = this.getCenter();
      const shakeX = this.shakeTimer > 0 ? (Math.random() - 0.5) * 10 * (this.shakeTimer / 0.4) : 0;
      const shakeY = this.shakeTimer > 0 ? (Math.random() - 0.5) * 8 * (this.shakeTimer / 0.4) : 0;
      const cx = baseCx + shakeX;
      const cy = baseCy + shakeY;
      const primaryColor = disruptionActive ? 15903035 : this.currentResonance >= 0.85 ? 5104089 : 14201454;
      const ringRx = radius * 1.38;
      const ringRy = radius * 1.18;
      g.lineStyle(1.5, 14201454, 0.25);
      g.strokeEllipse(cx, cy, ringRx * 2, ringRy * 2);
      const tickCount = 36;
      for (let i = 0; i < tickCount; i++) {
        const a = i / tickCount * Math.PI * 2 + this.elapsed * (disruptionActive ? 0.45 : 0.12);
        const inner = i % 3 === 0 ? 0.94 : 0.97;
        const x1 = cx + Math.cos(a) * ringRx * inner;
        const y1 = cy + Math.sin(a) * ringRy * inner;
        const x2 = cx + Math.cos(a) * ringRx;
        const y2 = cy + Math.sin(a) * ringRy;
        g.lineStyle(i % 3 === 0 ? 2 : 1, primaryColor, i % 3 === 0 ? 0.55 : 0.22);
        g.lineBetween(x1, y1, x2, y2);
      }
      const topV = { x: cx, y: cy - radius * 0.95 };
      const leftV = { x: cx - radius * 0.92, y: cy + radius * 0.56 };
      const rightV = { x: cx + radius * 0.92, y: cy + radius * 0.56 };
      g.fillStyle(primaryColor, 0.06 + this.currentResonance * 0.09);
      g.beginPath();
      g.moveTo(topV.x, topV.y);
      g.lineTo(leftV.x, leftV.y);
      g.lineTo(rightV.x, rightV.y);
      g.closePath();
      g.fillPath();
      g.lineStyle(7, primaryColor, 0.14 + this.currentResonance * 0.16);
      g.strokeTriangle(topV.x, topV.y, leftV.x, leftV.y, rightV.x, rightV.y);
      g.lineStyle(2.2, primaryColor, 0.88);
      g.strokeTriangle(topV.x, topV.y, leftV.x, leftV.y, rightV.x, rightV.y);
      const edges = [
        [topV, leftV],
        [leftV, rightV],
        [rightV, topV]
      ];
      const pulseT = this.elapsed * (disruptionActive ? 0.95 : 0.42) % 1;
      for (const [p1, p2] of edges) {
        const px = p1.x + (p2.x - p1.x) * pulseT;
        const py = p1.y + (p2.y - p1.y) * pulseT;
        g.fillStyle(16777215, 0.85);
        g.fillCircle(px, py, 3.2);
        g.fillStyle(primaryColor, 0.35);
        g.fillCircle(px, py, 8);
      }
      const vertices = [
        { pt: topV, col: 5104089 },
        { pt: leftV, col: disruptionActive ? 15903035 : 8369151 },
        { pt: rightV, col: 15054953 }
      ];
      for (const v of vertices) {
        g.fillStyle(857378, 1);
        g.fillCircle(v.pt.x, v.pt.y, 9);
        g.lineStyle(2.5, v.col, 0.95);
        g.strokeCircle(v.pt.x, v.pt.y, 9);
        g.fillStyle(v.col, 0.95);
        g.fillCircle(v.pt.x, v.pt.y, 3.5);
      }
      const corePulse = 1 + Math.sin(this.elapsed * (disruptionActive ? 8 : 3)) * 0.14;
      const coreColor = disruptionActive ? 14240599 : 5104089;
      g.fillStyle(coreColor, 0.22);
      g.fillCircle(cx, cy + 4, 24 * corePulse);
      g.lineStyle(1.8, coreColor, 0.8);
      g.strokeCircle(cx, cy + 4, 14 * corePulse);
      if (this.crestSprite) {
        this.crestSprite.setPosition(cx, cy + 4);
        this.crestSprite.setAlpha(0.18 + this.currentResonance * 0.28);
      }
      const fulcrumY = cy + radius * 1.02;
      const beamHalf = radius * 0.82;
      const tiltAngle = this.currentTilt * 0.32;
      const isBalanced = Math.abs(this.currentTilt) < 0.08;
      const beamColor = isBalanced ? 5104089 : disruptionActive ? 15903035 : 14201454;
      g.fillStyle(14201454, 0.85);
      g.fillTriangle(cx, fulcrumY, cx - 12, fulcrumY + 18, cx + 12, fulcrumY + 18);
      g.lineStyle(1.5, 857378, 0.9);
      g.strokeTriangle(cx, fulcrumY, cx - 12, fulcrumY + 18, cx + 12, fulcrumY + 18);
      const lx = cx - Math.cos(tiltAngle) * beamHalf;
      const ly = fulcrumY - Math.sin(tiltAngle) * beamHalf;
      const rx = cx + Math.cos(tiltAngle) * beamHalf;
      const ry = fulcrumY + Math.sin(tiltAngle) * beamHalf;
      g.lineStyle(6, beamColor, 0.22);
      g.lineBetween(lx, ly, rx, ry);
      g.lineStyle(3, beamColor, 0.95);
      g.lineBetween(lx, ly, rx, ry);
      g.fillStyle(857378, 0.9);
      g.fillCircle(lx, ly, 7);
      g.fillCircle(rx, ry, 7);
      g.lineStyle(2, beamColor, 0.95);
      g.strokeCircle(lx, ly, 7);
      g.strokeCircle(rx, ry, 7);
      const showLabels = isPlaying;
      const compact = radius < 85;
      this.labelSpeaker.setVisible(showLabels).setPosition(topV.x, topV.y - (compact ? 17 : 22));
      this.labelAudience.setVisible(showLabels).setPosition(leftV.x - 4, leftV.y + (compact ? 16 : 22));
      this.labelPurpose.setVisible(showLabels).setPosition(rightV.x + 4, rightV.y + (compact ? 16 : 22));
      this.labelExigence.setVisible(showLabels).setPosition(cx, cy + (compact ? 22 : 32));
      this.labelContext.setVisible(showLabels && !compact).setPosition(cx, cy - radius * 1.24);
      for (let i = this.rings.length - 1; i >= 0; i--) {
        const r = this.rings[i];
        r.radius += dt * 210;
        r.alpha = Math.max(0, 1 - r.radius / r.maxRadius);
        if (r.alpha <= 0.02) {
          this.rings.splice(i, 1);
        } else {
          g.lineStyle(2.5, r.color, r.alpha * 0.85);
          g.strokeCircle(r.x, r.y, r.radius);
        }
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const sp = this.sparks[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          this.sparks.splice(i, 1);
          continue;
        }
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vy += 120 * dt;
        const a = 1 - sp.life / sp.maxLife;
        g.fillStyle(sp.color, a);
        g.fillCircle(sp.x, sp.y, sp.size * a);
      }
    }
  };

  // src/ui/ConsoleOverlay.ts
  var DIAL_LABELS = {
    speaker: "1 \xB7 Speaker",
    audience: "2 \xB7 Audience",
    purpose: "3 \xB7 Purpose",
    exigence: "4 \xB7 Exigence",
    context: "5 \xB7 Context"
  };
  var ConsoleOverlay = class {
    root;
    controller;
    showArchive = false;
    showHelp = false;
    compactLeftTab = "dials";
    compactRightTab = "audience";
    lastRenderKey = "";
    constructor(root, controller) {
      this.root = root;
      this.controller = controller;
      this.controller.on("change", () => this.render());
      window.addEventListener("resize", () => this.forceRender());
      this.bindKeyboard();
      this.render();
    }
    isCompactHeight() {
      return window.innerHeight <= 460;
    }
    bindKeyboard() {
      window.addEventListener("keydown", (e) => {
        const snap = this.controller.getSnapshot();
        if (e.key === "m" || e.key === "M") {
          warRoomAudio.toggleMute();
          this.forceRender();
          return;
        }
        if (snap.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.controller.startCampaign();
          return;
        }
        if (snap.screen === "playing" && snap.phase === "calibrate") {
          const idx = Number(e.key) - 1;
          if (idx >= 0 && idx < DIAL_KEYS.length) {
            this.controller.cycleDial(DIAL_KEYS[idx], 1);
          }
        }
        if (snap.screen === "playing" && snap.phase === "result" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.controller.advanceAfterResult();
        }
      });
    }
    forceRender() {
      this.lastRenderKey = "";
      this.render();
    }
    render() {
      const snap = this.controller.getSnapshot();
      const s = this.controller.getScenario();
      const stateKey = JSON.stringify({
        screen: snap.screen,
        phase: snap.phase,
        score: snap.score,
        lives: snap.lives,
        ovations: snap.ovations,
        scenarioId: snap.scenarioId,
        activeAudience: snap.activeAudience,
        dials: this.controller.selectedDials,
        dialsLocked: snap.dialsLocked,
        openId: this.controller.selectedOpeningId,
        evId: this.controller.selectedEvidenceId,
        showArchive: this.showArchive,
        showHelp: this.showHelp,
        compact: this.isCompactHeight(),
        compactLeftTab: this.compactLeftTab,
        compactRightTab: this.compactRightTab,
        muted: warRoomAudio.isMuted(),
        unlocked: this.controller.progress.unlockedBlueprints.length
      });
      if (stateKey === this.lastRenderKey) {
        const timerFill = this.root.querySelector(".timer-bar-fill");
        const timerTxt = this.root.querySelector(".disruption-clock");
        if (timerFill && timerTxt && snap.disruptionActive) {
          const pct = Math.max(0, Math.min(100, snap.disruptionRemainingSec / s.disruption.timeLimitSec * 100));
          timerFill.style.width = `${pct}%`;
          timerTxt.textContent = `${Math.ceil(snap.disruptionRemainingSec)}s`;
        }
        return;
      }
      this.lastRenderKey = stateKey;
      if (snap.screen === "title") {
        this.renderTitle();
        return;
      }
      if (snap.screen === "gameover" || snap.screen === "victory") {
        this.renderEndScreen(snap.screen === "victory");
        return;
      }
      this.renderGameplay();
    }
    renderTitle() {
      const unlockedCount = this.controller.progress.unlockedBlueprints.length;
      const bestScore = this.controller.progress.bestScore;
      this.root.innerHTML = `
      <div class="title-backdrop">
        <div class="title-card">
          <img class="title-crest" src="assets/sprites/blueprint_crest.png" alt="Rhetorical Triangle Crest" />
          <div class="title-kicker">CIVIC-EDITORIAL WAR ROOM \xB7 AP LANG &amp; RHETORIC</div>
          <h1 class="title-heading">Rhetorical Triangle Console</h1>
          <p class="title-desc">
            Inspect urgent civic briefings, lock in the five rhetorical-situation dials, and tune your opening &amp; evidence to win a Standing Ovation\u2014even when breaking news shifts the room.
          </p>
          <div class="title-steps">
            <div class="title-step">
              <span class="title-step-num">01 \xB7 CALIBRATE</span>
              <span class="title-step-text">Lock Speaker, Audience, Purpose, Exigence &amp; Context</span>
            </div>
            <div class="title-step">
              <span class="title-step-num">02 \xB7 SHIFT &amp; DRAFT</span>
              <span class="title-step-text">Test Audience shifts and pair Opening + Evidence</span>
            </div>
            <div class="title-step">
              <span class="title-step-num">03 \xB7 RECALIBRATE</span>
              <span class="title-step-text">Counter breaking flashes &amp; rival challengers live</span>
            </div>
          </div>
          <div class="title-actions">
            <button class="btn-primary" id="btn-start-game" type="button">Enter War Room</button>
            <button class="btn-secondary" id="btn-open-archive-title" type="button">Blueprints (${unlockedCount}/2)</button>
            <button class="btn-secondary" id="btn-mute-title" type="button">${warRoomAudio.isMuted() ? "Audio: Off" : "Audio: On"}</button>
          </div>
          <div class="title-meta">BEST SCORE: ${bestScore} &nbsp;\xB7&nbsp; OVATIONS EARNED: ${this.controller.progress.totalOvations}</div>
        </div>
      </div>
      ${this.showArchive ? this.renderArchiveModalHtml() : ""}
    `;
      this.root.querySelector("#btn-start-game")?.addEventListener("click", () => {
        this.controller.startCampaign();
      });
      this.root.querySelector("#btn-open-archive-title")?.addEventListener("click", () => {
        void warRoomAudio.unlockAndStart();
        warRoomAudio.playSfx("card_flip");
        this.showArchive = true;
        this.forceRender();
      });
      this.root.querySelector("#btn-mute-title")?.addEventListener("click", () => {
        warRoomAudio.toggleMute();
        this.forceRender();
      });
      this.bindModalCloseHandlers();
    }
    renderGameplay() {
      const snap = this.controller.getSnapshot();
      const s = this.controller.getScenario();
      const queue = this.controller.getCampaignQueue();
      const activeAud = s.audiences.find((a) => a.id === snap.activeAudience) ?? s.audiences[0];
      const isCalibrating = snap.phase === "calibrate";
      const isDrafting = snap.phase === "draft" || snap.phase === "disruption";
      const canDeliver = isDrafting && Boolean(this.controller.selectedOpeningId && this.controller.selectedEvidenceId);
      const sealsHtml = Array.from(
        { length: snap.maxLives },
        (_, i) => `<span class="seal-dot ${i >= snap.lives ? "lost" : ""}" title="Credibility Seal"></span>`
      ).join("");
      const dialsHtml = DIAL_KEYS.map((key) => {
        const opts = s.dials[key];
        const selectedId = this.controller.selectedDials[key];
        const selectedOpt = opts.find((o) => o.id === selectedId) ?? opts[0];
        const isCorrect = selectedId === s.correctDials[key];
        const rowCls = snap.dialsLocked ? isCorrect ? "dial-matched-locked" : "dial-missed-locked" : "";
        const statusBadge = snap.dialsLocked ? `<span class="dial-status-pill ${isCorrect ? "ok" : "miss"}">${isCorrect ? "ALIGNED" : "OFF"}</span>` : `<div class="dial-controls">
             <button class="dial-btn" data-dial="${key}" data-dir="-1" type="button" aria-label="Previous ${key}">\u2039</button>
             <button class="dial-btn" data-dial="${key}" data-dir="1" type="button" aria-label="Next ${key}">\u203A</button>
           </div>`;
        return `
        <div class="dial-row ${rowCls}">
          <div class="dial-meta">
            <span class="dial-name">${DIAL_LABELS[key]}</span>
            <span class="dial-value">${selectedOpt.label}</span>
          </div>
          ${statusBadge}
        </div>
      `;
      }).join("");
      const audTabsHtml = s.audiences.map((a) => {
        const isActive = a.id === snap.activeAudience;
        const isForced = snap.disruptionActive && s.disruption.forcedAudience === a.id;
        return `
          <button
            class="aud-tab ${isActive ? "active" : ""} ${isForced ? "forced-target" : ""}"
            data-aud="${a.id}"
            type="button"
            ${isCalibrating ? "disabled" : ""}
          >${a.shortName}</button>
        `;
      }).join("");
      const openingsHtml = s.openings.map((o) => {
        const sel = this.controller.selectedOpeningId === o.id;
        return `
          <button class="choice-card ${sel ? "selected" : ""}" data-open="${o.id}" type="button" ${isCalibrating ? "disabled" : ""}>
            <div class="choice-top">
              <span class="choice-title">${o.title}</span>
              <span class="choice-appeal">${o.appeal}</span>
            </div>
            <p class="choice-excerpt">${o.excerpt}</p>
          </button>
        `;
      }).join("");
      const evidencesHtml = s.evidences.map((ev) => {
        const sel = this.controller.selectedEvidenceId === ev.id;
        return `
          <button class="choice-card ${sel ? "selected" : ""}" data-ev="${ev.id}" type="button" ${isCalibrating ? "disabled" : ""}>
            <div class="choice-top">
              <span class="choice-title">${ev.title}</span>
              <span class="choice-appeal">${ev.appeal}</span>
            </div>
            <p class="choice-excerpt">${ev.excerpt}</p>
          </button>
        `;
      }).join("");
      const fulcrumBalanced = Math.abs(snap.fulcrumTilt) < 0.08;
      const resonancePct = Math.round(snap.resonance * 100);
      const phaseHint = isCalibrating ? "STEP 1: Read the briefing and calibrate all 5 dials, then Lock Dials." : snap.disruptionActive ? `ALERT: Audience shifted to ${activeAud.name}! Swap Opening & Evidence to match.` : "STEP 2: Test Audience shifts, pick matching Opening & Evidence, then Deliver.";
      const disruptionHtml = snap.disruptionActive ? `
        <div class="disruption-banner ${s.disruption.kind === "news_flash" ? "kind-news" : ""}">
          <div class="disruption-top">
            <img class="disruption-badge-img" src="${s.disruption.kind === "rival_challenger" ? "assets/sprites/rival_badge.png" : "assets/sprites/civic_seal.png"}" alt="Alert" />
            <div style="flex:1">
              <div class="disruption-headline">${s.disruption.headline} \xB7 <span class="disruption-clock">${Math.ceil(snap.disruptionRemainingSec)}s</span></div>
              <div style="font-family:'Space Mono',monospace;font-size:10px;color:#f2cf88;">${s.disruption.source}</div>
            </div>
          </div>
          <p class="disruption-detail">${s.disruption.detail}</p>
          <div class="timer-bar-wrap">
            <div class="timer-bar-fill" style="width:${Math.max(0, Math.min(100, snap.disruptionRemainingSec / s.disruption.timeLimitSec * 100))}%"></div>
          </div>
        </div>
      ` : "<div></div>";
      const compact = this.isCompactHeight();
      const leftTabsHtml = compact ? `<div class="compact-tab-bar">
           <button class="compact-tab ${this.compactLeftTab === "dials" ? "active" : ""}" data-left-tab="dials" type="button">5 Dials</button>
           <button class="compact-tab ${this.compactLeftTab === "briefing" ? "active" : ""}" data-left-tab="briefing" type="button">Briefing</button>
         </div>` : "";
      const rightTabsHtml = compact ? `<div class="compact-tab-bar">
           <button class="compact-tab ${this.compactRightTab === "audience" ? "active" : ""}" data-right-tab="audience" type="button">Audience</button>
           <button class="compact-tab ${this.compactRightTab === "opening" ? "active" : ""}" data-right-tab="opening" type="button">Opening</button>
           <button class="compact-tab ${this.compactRightTab === "evidence" ? "active" : ""}" data-right-tab="evidence" type="button">Evidence</button>
         </div>` : "";
      const showBriefing = !compact || this.compactLeftTab === "briefing";
      const showDials = !compact || this.compactLeftTab === "dials";
      const showAudience = !compact || this.compactRightTab === "audience";
      const showOpening = !compact || this.compactRightTab === "opening";
      const showEvidence = !compact || this.compactRightTab === "evidence";
      this.root.innerHTML = `
      <div class="hud-shell">
        <header class="topbar">
          <div class="topbar-left">
            <span class="tier-pill ${s.tier === 3 ? "tier-3" : ""}">${s.tier === 3 ? "BLUEPRINT T3" : `BRIEFING ${snap.scenarioIndex + 1}/${queue.length}`}</span>
            <span class="scenario-heading">${s.title}</span>
          </div>
          <div class="topbar-stats">
            <div class="stat-chip"><span class="stat-label">CREDIBILITY</span><span class="seal-dots">${sealsHtml}</span></div>
            <div class="stat-chip"><span class="stat-label">SCORE</span><span>${snap.score}</span></div>
            <div class="stat-chip"><span class="stat-label">OVATIONS</span><span>${snap.ovations}</span></div>
          </div>
          <div class="topbar-actions">
            <button class="btn-secondary" id="btn-archive" type="button" title="Blueprint Archive">Archive</button>
            <button class="btn-secondary" id="btn-help" type="button" title="Strategy Guide">?</button>
            <button class="btn-secondary" id="btn-mute" type="button" title="Toggle Audio">${warRoomAudio.isMuted() ? "Muted" : "Audio"}</button>
          </div>
        </header>

        <div class="workspace-grid">
          <section class="panel-col">
            ${leftTabsHtml}
            ${showBriefing ? `<div class="card-box">
                    <div class="card-header">
                      <span class="section-kicker">Briefing Excerpt</span>
                      <span class="dateline-badge">${s.dateline}</span>
                    </div>
                    <p class="briefing-excerpt">${s.briefingExcerpt}</p>
                  </div>` : ""}
            ${showDials ? `<div class="card-box">
                    <div class="card-header">
                      <span class="section-kicker">5 Rhetorical Dials</span>
                      <span class="dateline-badge">${snap.dialsLocked ? `LOCKED \xB7 ${snap.dialAccuracy}%` : "CALIBRATING"}</span>
                    </div>
                    <div class="dial-list">${dialsHtml}</div>
                    ${isCalibrating ? `<button class="btn-primary full-width-cta" id="btn-lock-dials" type="button">Lock 5 Dials</button>` : ""}
                  </div>` : ""}
          </section>

          <section class="center-stage">
            ${disruptionHtml}
            <div class="telemetry-strip">
              <div class="telemetry-row">
                <span>RESONANCE: <strong style="color:${resonancePct >= 85 ? "var(--cyan)" : "var(--brass-bright)"}">${resonancePct}%</strong></span>
                <span>FULCRUM: <strong style="color:${fulcrumBalanced ? "var(--cyan)" : "var(--amber)"}">${fulcrumBalanced ? "BALANCED" : "TILTED"}</strong></span>
                <span>HALL: <strong style="color:var(--cream)">${activeAud.shortName.toUpperCase()}</strong></span>
              </div>
              <div class="telemetry-hint">${phaseHint}</div>
            </div>
          </section>

          <section class="panel-col">
            ${rightTabsHtml}
            ${showAudience ? `<div class="card-box ${isCalibrating ? "locked-dim" : ""}">
                    <div class="card-header">
                      <span class="section-kicker">Audience Shift Lab</span>
                      <span class="dateline-badge">${activeAud.mood}</span>
                    </div>
                    <div class="audience-tabs">${audTabsHtml}</div>
                    <div class="aud-values-box">
                      <strong>CORE VALUES:</strong> ${activeAud.coreValues}<br />
                      <strong>TONE CUE:</strong> ${activeAud.toneCue}
                    </div>
                  </div>` : ""}
            ${showOpening ? `<div class="card-box ${isCalibrating ? "locked-dim" : ""}">
                    <div class="card-header">
                      <span class="section-kicker">1 \xB7 Opening Hook</span>
                      <span class="dateline-badge">${this.controller.selectedOpeningId ? "SELECTED" : "CHOOSE 1"}</span>
                    </div>
                    <div class="choice-group">${openingsHtml}</div>
                  </div>` : ""}
            ${showEvidence ? `<div class="card-box ${isCalibrating ? "locked-dim" : ""}">
                    <div class="card-header">
                      <span class="section-kicker">2 \xB7 Core Evidence</span>
                      <span class="dateline-badge">${this.controller.selectedEvidenceId ? "SELECTED" : "CHOOSE 1"}</span>
                    </div>
                    <div class="choice-group">${evidencesHtml}</div>
                    <button
                      class="btn-primary full-width-cta ${snap.disruptionActive ? "btn-alert" : ""}"
                      id="btn-deliver"
                      type="button"
                      ${canDeliver ? "" : "disabled"}
                    >${snap.disruptionActive ? "Deliver Recalibrated Address" : "Deliver Address"}</button>
                  </div>` : ""}
          </section>
        </div>
      </div>

      ${snap.phase === "result" ? this.renderResultModalHtml() : ""}
      ${this.showArchive ? this.renderArchiveModalHtml() : ""}
      ${this.showHelp ? this.renderHelpModalHtml() : ""}
    `;
      this.root.querySelectorAll("[data-left-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.compactLeftTab = btn.dataset.leftTab;
          warRoomAudio.playSfx("card_flip");
          this.forceRender();
        });
      });
      this.root.querySelectorAll("[data-right-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.compactRightTab = btn.dataset.rightTab;
          warRoomAudio.playSfx("card_flip");
          this.forceRender();
        });
      });
      this.root.querySelectorAll(".dial-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const dial = btn.dataset.dial;
          const dir = Number(btn.dataset.dir) === -1 ? -1 : 1;
          this.controller.cycleDial(dial, dir);
        });
      });
      this.root.querySelector("#btn-lock-dials")?.addEventListener("click", () => {
        this.controller.lockDials();
      });
      this.root.querySelectorAll(".aud-tab").forEach((btn) => {
        btn.addEventListener("click", () => {
          const aud = btn.dataset.aud;
          this.controller.shiftAudience(aud);
        });
      });
      this.root.querySelectorAll("[data-open]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.controller.selectOpening(btn.dataset.open);
        });
      });
      this.root.querySelectorAll("[data-ev]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.controller.selectEvidence(btn.dataset.ev);
        });
      });
      this.root.querySelector("#btn-deliver")?.addEventListener("click", () => {
        this.controller.deliverAddress();
      });
      this.root.querySelector("#btn-archive")?.addEventListener("click", () => {
        warRoomAudio.playSfx("card_flip");
        this.showArchive = true;
        this.forceRender();
      });
      this.root.querySelector("#btn-help")?.addEventListener("click", () => {
        warRoomAudio.playSfx("card_flip");
        this.showHelp = true;
        this.forceRender();
      });
      this.root.querySelector("#btn-mute")?.addEventListener("click", () => {
        warRoomAudio.toggleMute();
        this.forceRender();
      });
      this.root.querySelector("#btn-next-briefing")?.addEventListener("click", () => {
        this.controller.advanceAfterResult();
      });
      this.root.querySelector("#btn-retry-briefing")?.addEventListener("click", () => {
        this.controller.retryCurrentBriefing();
      });
      this.bindModalCloseHandlers();
    }
    renderResultModalHtml() {
      const res = this.controller.lastResult;
      if (!res) return "";
      const snap = this.controller.getSnapshot();
      const emblem = res.tier === "ovation" ? "assets/sprites/civic_seal.png" : res.tier === "heckle" ? "assets/sprites/rival_badge.png" : "assets/sprites/blueprint_crest.png";
      const unlockHtml = res.unlockedBlueprintTitle ? `<div class="unlock-banner">\u2605 HIGH-TIER BLUEPRINT UNLOCKED: ${res.unlockedBlueprintTitle}</div>` : "";
      const canRetry = res.tier === "heckle" && snap.lives > 0;
      const nextLabel = snap.lives <= 0 ? "View Recall Report" : "Next Briefing";
      return `
      <div class="modal-backdrop">
        <div class="modal-card tier-${res.tier}">
          <div class="modal-header-row">
            <img class="modal-emblem" src="${emblem}" alt="${res.headline}" />
            <div>
              <div class="section-kicker">${res.tier === "ovation" ? "AUDITORIUM REACTION" : res.tier === "heckle" ? "CRITICAL MISALIGNMENT" : "EDITORIAL REPORT"}</div>
              <h2 class="modal-title">${res.headline}</h2>
            </div>
          </div>

          <div class="modal-scores">
            <div class="score-tile">
              <span class="score-tile-val">${res.alignmentPct}%</span>
              <span class="score-tile-lbl">ALIGNMENT</span>
            </div>
            <div class="score-tile">
              <span class="score-tile-val">${res.dialScorePct}%</span>
              <span class="score-tile-lbl">5 DIALS</span>
            </div>
            <div class="score-tile">
              <span class="score-tile-val">+${res.pointsEarned}</span>
              <span class="score-tile-lbl">POINTS</span>
            </div>
          </div>

          <div class="modal-quote">${res.quote}</div>
          <p style="font-size:14px;line-height:1.42;color:var(--muted);margin:0;">${res.explanation}</p>
          ${unlockHtml}

          <div class="modal-actions">
            ${canRetry ? `<button class="btn-secondary" id="btn-retry-briefing" type="button">Retry Briefing</button>` : ""}
            <button class="btn-primary" id="btn-next-briefing" type="button">${nextLabel}</button>
          </div>
        </div>
      </div>
    `;
    }
    renderArchiveModalHtml() {
      const unlocked = this.controller.progress.unlockedBlueprints;
      const itemsHtml = SCENARIOS.map((sc) => {
        const isUnlocked = sc.tier < 3 || unlocked.includes(sc.id);
        const isDone = this.controller.progress.completedScenarios.includes(sc.id);
        const badge = sc.tier === 3 ? isUnlocked ? "TIER 3 \xB7 UNLOCKED" : `LOCKED (${sc.blueprintUnlockOvations} OVATION${sc.blueprintUnlockOvations === 1 ? "" : "S"})` : isDone ? "COMPLETED" : `TIER ${sc.tier}`;
        return `
        <div class="bp-item ${isUnlocked ? "" : "locked"}">
          <div>
            <div style="font-weight:700;font-size:14px;color:var(--cream);">${sc.title}</div>
            <div style="font-size:12px;color:var(--muted);">${sc.subtitle}</div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <span style="font-family:'Space Mono',monospace;font-size:10px;color:${isUnlocked ? "var(--cyan)" : "var(--muted)"};">${badge}</span>
            ${isUnlocked ? `<button class="btn-secondary btn-play-scenario" data-play-sc="${sc.id}" type="button">Load</button>` : ""}
          </div>
        </div>
      `;
      }).join("");
      return `
      <div class="modal-backdrop">
        <div class="modal-card">
          <div class="modal-header-row">
            <img class="modal-emblem" src="assets/sprites/blueprint_crest.png" alt="Blueprints" />
            <div>
              <div class="section-kicker">SPEECHWRITING ARCHIVE</div>
              <h2 class="modal-title">Historical Speech Blueprints</h2>
            </div>
          </div>
          <p style="font-size:13.5px;color:var(--muted);margin:0 0 8px;">
            Earn Standing Ovations (85%+ alignment) to unlock high-tier Tier 3 civic blueprints.
          </p>
          <div class="bp-list">${itemsHtml}</div>
          <div class="modal-actions">
            <button class="btn-primary" id="btn-close-modal" type="button">Close</button>
          </div>
        </div>
      </div>
    `;
    }
    renderHelpModalHtml() {
      return `
      <div class="modal-backdrop">
        <div class="modal-card">
          <div class="section-kicker">STRATEGIST MANUAL</div>
          <h2 class="modal-title" style="margin-bottom:10px;">How the Rhetorical Console Works</h2>
          <p style="font-size:14px;line-height:1.45;color:var(--cream);">
            <strong>1. Calibrate the 5 Dials:</strong> Read the Briefing Excerpt carefully to identify the exact <em>Speaker</em>, <em>Audience</em>, <em>Purpose</em>, <em>Exigence</em> (urgent trigger), and <em>Context</em>. Click <strong>Lock 5 Dials</strong> when balanced.
          </p>
          <p style="font-size:14px;line-height:1.45;color:var(--cream);">
            <strong>2. Audience Shift Lab:</strong> Switch between audiences (e.g., <em>Skeptical Lawmakers</em> vs. <em>Supportive Students</em> vs. <em>Undecided Town Hall</em>) to inspect their Core Values and watch the luminous Balance Fulcrum tilt or level as you select Opening Hooks &amp; Evidence.
          </p>
          <p style="font-size:14px;line-height:1.45;color:var(--cream);">
            <strong>3. Survive Breaking Disruptions:</strong> Mid-session News Flashes and Rival Veteran Challengers will shift the room right before delivery\u2014recalibrate your Opening &amp; Evidence to the new audience before time runs out!
          </p>
          <div class="modal-actions">
            <button class="btn-primary" id="btn-close-modal" type="button">Back to Desk</button>
          </div>
        </div>
      </div>
    `;
    }
    renderEndScreen(isVictory) {
      const snap = this.controller.getSnapshot();
      const emblem = isVictory ? "assets/sprites/civic_seal.png" : "assets/sprites/rival_badge.png";
      this.root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-card ${isVictory ? "tier-ovation" : "tier-heckle"}">
          <div class="modal-header-row">
            <img class="modal-emblem" src="${emblem}" alt="End Emblem" />
            <div>
              <div class="section-kicker">${isVictory ? "CAMPAIGN COMPLETE" : "EDITORIAL RECALL"}</div>
              <h2 class="modal-title">${isVictory ? "Standing Ovation Campaign!" : "Credibility Depleted"}</h2>
            </div>
          </div>
          <p style="font-size:14.5px;line-height:1.45;color:var(--muted);">
            ${isVictory ? `You commanded the war room with precision and earned the rank of ${snap.player.rank}.` : "Repeated audience misalignments triggered scathing critiques and depleted your Credibility Seals. Recalibrate and return to the podium!"}
          </p>
          <div class="modal-scores">
            <div class="score-tile">
              <span class="score-tile-val">${snap.score}</span>
              <span class="score-tile-lbl">FINAL SCORE</span>
            </div>
            <div class="score-tile">
              <span class="score-tile-val">${snap.ovations}</span>
              <span class="score-tile-lbl">OVATIONS</span>
            </div>
            <div class="score-tile">
              <span class="score-tile-val">${this.controller.progress.unlockedBlueprints.length}/2</span>
              <span class="score-tile-lbl">BLUEPRINTS</span>
            </div>
          </div>
          <div class="modal-actions">
            <button class="btn-secondary" id="btn-end-title" type="button">Title Desk</button>
            <button class="btn-primary" id="btn-end-retry" type="button">${isVictory ? "Play Again" : "Retry Campaign"}</button>
          </div>
        </div>
      </div>
    `;
      this.root.querySelector("#btn-end-retry")?.addEventListener("click", () => {
        this.controller.startCampaign();
      });
      this.root.querySelector("#btn-end-title")?.addEventListener("click", () => {
        this.controller.screen = "title";
        this.forceRender();
      });
    }
    bindModalCloseHandlers() {
      this.root.querySelector("#btn-close-modal")?.addEventListener("click", () => {
        this.showArchive = false;
        this.showHelp = false;
        this.forceRender();
      });
      this.root.querySelectorAll(".btn-play-scenario").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.playSc;
          this.showArchive = false;
          this.controller.startCampaign(id);
        });
      });
    }
  };

  // src/main.ts
  async function boot() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const controller = new GameController();
    const scene = new WarRoomScene();
    scene.setController(controller);
    const phaserParent = document.getElementById("phaser-container");
    const uiRoot = document.getElementById("ui-overlay");
    if (!phaserParent || !uiRoot) return;
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: phaserParent,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#0b121e",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [scene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    const unlockOnce = () => {
      void warRoomAudio.unlockAndStart();
      window.removeEventListener("pointerdown", unlockOnce);
      window.removeEventListener("keydown", unlockOnce);
    };
    window.addEventListener("pointerdown", unlockOnce, { passive: true });
    window.addEventListener("keydown", unlockOnce, { passive: true });
    const overlay = new ConsoleOverlay(uiRoot, controller);
    let prevConfirm = false;
    const pollGamepad = () => {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads?.[0];
      if (pad) {
        const confirm = Boolean(pad.buttons[0]?.pressed || pad.buttons[9]?.pressed);
        if (confirm && !prevConfirm) {
          const snap = controller.getSnapshot();
          if (snap.screen === "title") controller.startCampaign();
          else if (snap.screen === "playing" && snap.phase === "result") controller.advanceAfterResult();
          else if (snap.screen === "gameover" || snap.screen === "victory") controller.startCampaign();
        }
        prevConfirm = confirm;
      }
      requestAnimationFrame(pollGamepad);
    };
    requestAnimationFrame(pollGamepad);
    window.game = {
      get state() {
        return controller.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          controller.step(dt);
        }
        overlay.render();
      },
      pause() {
        controller.paused = true;
        game.scene.pause("WarRoomScene");
      },
      resume() {
        controller.paused = false;
        game.scene.resume("WarRoomScene");
      },
      startCampaign() {
        controller.startCampaign();
      },
      triggerDisruptionNow() {
        controller.triggerDisruption();
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVc4TzljdC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vc3JjL2RhdGEvc2NlbmFyaW9zLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zdGF0ZS50cyIsICIuLi9zcmMvc2NlbmVzL1dhclJvb21TY2VuZS50cyIsICIuLi9zcmMvdWkvQ29uc29sZU92ZXJsYXkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEdhbWVDb250cm9sbGVyIH0gZnJvbSAnLi9zdGF0ZSc7XG5pbXBvcnQgeyBXYXJSb29tU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9XYXJSb29tU2NlbmUnO1xuaW1wb3J0IHsgQ29uc29sZU92ZXJsYXkgfSBmcm9tICcuL3VpL0NvbnNvbGVPdmVybGF5JztcbmltcG9ydCB7IHdhclJvb21BdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICB0cnkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9IGNhdGNoIHtcbiAgICAvLyBQcm9jZWVkIHdpdGggZmFsbGJhY2sgZm9udHMgaWYgZm9udCBsb2FkaW5nIGlzIHVuYXZhaWxhYmxlXG4gIH1cblxuICBjb25zdCBjb250cm9sbGVyID0gbmV3IEdhbWVDb250cm9sbGVyKCk7XG4gIGNvbnN0IHNjZW5lID0gbmV3IFdhclJvb21TY2VuZSgpO1xuICBzY2VuZS5zZXRDb250cm9sbGVyKGNvbnRyb2xsZXIpO1xuXG4gIGNvbnN0IHBoYXNlclBhcmVudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwaGFzZXItY29udGFpbmVyJyk7XG4gIGNvbnN0IHVpUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1aS1vdmVybGF5Jyk7XG4gIGlmICghcGhhc2VyUGFyZW50IHx8ICF1aVJvb3QpIHJldHVybjtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6IHBoYXNlclBhcmVudCxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzBiMTIxZScsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW3NjZW5lXSxcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gIH0pO1xuXG4gIC8vIEZpcnN0IHBvaW50ZXIgZ2VzdHVyZSB1bmxvY2tzIFdlYkF1ZGlvXG4gIGNvbnN0IHVubG9ja09uY2UgPSAoKTogdm9pZCA9PiB7XG4gICAgdm9pZCB3YXJSb29tQXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCB1bmxvY2tPbmNlKTtcbiAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9ja09uY2UpO1xuICB9O1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCB1bmxvY2tPbmNlLCB7IHBhc3NpdmU6IHRydWUgfSk7XG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrT25jZSwgeyBwYXNzaXZlOiB0cnVlIH0pO1xuXG4gIGNvbnN0IG92ZXJsYXkgPSBuZXcgQ29uc29sZU92ZXJsYXkodWlSb290LCBjb250cm9sbGVyKTtcblxuICAvLyBMaWdodCBoYXJkd2FyZSBnYW1lcGFkIGNvbmZpcm0gc3VwcG9ydFxuICBsZXQgcHJldkNvbmZpcm0gPSBmYWxzZTtcbiAgY29uc3QgcG9sbEdhbWVwYWQgPSAoKTogdm9pZCA9PiB7XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcyA/IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpIDogW107XG4gICAgY29uc3QgcGFkID0gcGFkcz8uWzBdO1xuICAgIGlmIChwYWQpIHtcbiAgICAgIGNvbnN0IGNvbmZpcm0gPSBCb29sZWFuKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkIHx8IHBhZC5idXR0b25zWzldPy5wcmVzc2VkKTtcbiAgICAgIGlmIChjb25maXJtICYmICFwcmV2Q29uZmlybSkge1xuICAgICAgICBjb25zdCBzbmFwID0gY29udHJvbGxlci5nZXRTbmFwc2hvdCgpO1xuICAgICAgICBpZiAoc25hcC5zY3JlZW4gPT09ICd0aXRsZScpIGNvbnRyb2xsZXIuc3RhcnRDYW1wYWlnbigpO1xuICAgICAgICBlbHNlIGlmIChzbmFwLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHNuYXAucGhhc2UgPT09ICdyZXN1bHQnKSBjb250cm9sbGVyLmFkdmFuY2VBZnRlclJlc3VsdCgpO1xuICAgICAgICBlbHNlIGlmIChzbmFwLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyB8fCBzbmFwLnNjcmVlbiA9PT0gJ3ZpY3RvcnknKSBjb250cm9sbGVyLnN0YXJ0Q2FtcGFpZ24oKTtcbiAgICAgIH1cbiAgICAgIHByZXZDb25maXJtID0gY29uZmlybTtcbiAgICB9XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHBvbGxHYW1lcGFkKTtcbiAgfTtcbiAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHBvbGxHYW1lcGFkKTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIHBmLWluc3BlY3QgLyBwZi1wbGF5dGVzdFxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gY29udHJvbGxlci5nZXRTbmFwc2hvdCgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvIDAuMDUpKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIGNvbnRyb2xsZXIuc3RlcChkdCk7XG4gICAgICB9XG4gICAgICBvdmVybGF5LnJlbmRlcigpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBjb250cm9sbGVyLnBhdXNlZCA9IHRydWU7XG4gICAgICBnYW1lLnNjZW5lLnBhdXNlKCdXYXJSb29tU2NlbmUnKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGNvbnRyb2xsZXIucGF1c2VkID0gZmFsc2U7XG4gICAgICBnYW1lLnNjZW5lLnJlc3VtZSgnV2FyUm9vbVNjZW5lJyk7XG4gICAgfSxcbiAgICBzdGFydENhbXBhaWduKCkge1xuICAgICAgY29udHJvbGxlci5zdGFydENhbXBhaWduKCk7XG4gICAgfSxcbiAgICB0cmlnZ2VyRGlzcnVwdGlvbk5vdygpIHtcbiAgICAgIGNvbnRyb2xsZXIudHJpZ2dlckRpc3J1cHRpb24oKTtcbiAgICB9LFxuICB9O1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICJpbXBvcnQgeyBTY2VuYXJpb0RhdGEgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBTQ0VOQVJJT1M6IFNjZW5hcmlvRGF0YVtdID0gW1xuICB7XG4gICAgaWQ6ICdoYXJib3Itc3RyaWtlJyxcbiAgICB0aWVyOiAxLFxuICAgIHRpdGxlOiAnVGhlIEhhcmJvciBTdHJpa2UgQWRkcmVzcycsXG4gICAgc3VidGl0bGU6ICdQb3J0IE1lcmlkaWFuIEVtZXJnZW5jeSBNZWRpYXRpb24nLFxuICAgIGRhdGVsaW5lOiAnUE9SVCBNRVJJRElBTiBcdTAwQjcgTk9WIDE0IFx1MDBCNyAwNjo0MCcsXG4gICAgYnJpZWZpbmdFeGNlcnB0OlxuICAgICAgJ0FmdGVyIG5pbmUgZGF5cyBvZiBzdGFsbGVkIGNyYW5lIHNoaWZ0cywgTWF5b3IgTmFkaWEgTWVyY2VyIHN0ZXBzIG9udG8gdGhlIHBpZXIgaGFsbCBwb2RpdW0uIEEgNzItaG91ciB3aW50ZXIgZW1iYXJnbyBub3cgdGhyZWF0ZW5zIHJlZ2lvbmFsIGhvc3BpdGFsIGhlYXRpbmcgZnVlbCBhbmQgaW5zdWxpbiBkZWxpdmVyaWVzLiBGYWNpbmcgYW54aW91cyBkb2Nrd29ya2VycyBhbmQgdGVsZXZpc2VkIHByZXNzIGFtaWQgYSB0ZW5zZSBtdW5pY2lwYWwgZWxlY3Rpb24geWVhciwgc2hlIG11c3QgYnJva2VyIGEgMTQtZGF5IGNvb2xpbmctb2ZmIHRydWNlIHdpdGggYmluZGluZyBzYWZldHkgYXVkaXRzLicsXG4gICAgY2x1ZXM6IHtcbiAgICAgIHNwZWFrZXI6ICdNYXlvciBOYWRpYSBNZXJjZXIgXHUyMDE0IGVsZWN0ZWQgY2l2aWMgbWVkaWF0b3InLFxuICAgICAgYXVkaWVuY2U6ICdBbnhpb3VzIGRvY2t3b3JrZXJzIHdhdGNoaW5nIGZvciByZWFsIHNhZmV0eSBndWFyYW50ZWVzJyxcbiAgICAgIHB1cnBvc2U6ICdCcm9rZXIgYSAxNC1kYXkgdHJ1Y2Ugd2l0aCBiaW5kaW5nIGNyYW5lIHNhZmV0eSBhdWRpdHMnLFxuICAgICAgZXhpZ2VuY2U6ICc3Mi1ob3VyIGVtYmFyZ28gdGhyZWF0ZW5pbmcgaG9zcGl0YWwgZnVlbCAmIG1lZGljYWwgY2FyZ28nLFxuICAgICAgY29udGV4dDogJ05pbmUtZGF5IHN0YW5kb2ZmIGR1cmluZyBhIGhlYXRlZCBtdW5pY2lwYWwgZWxlY3Rpb24geWVhcicsXG4gICAgfSxcbiAgICBkaWFsczoge1xuICAgICAgc3BlYWtlcjogW1xuICAgICAgICB7IGlkOiAnbWF5b3InLCBsYWJlbDogJ0NpdmljIE1lZGlhdG9yIE1heW9yJywgdGFnOiAnRVRIT1MnIH0sXG4gICAgICAgIHsgaWQ6ICdzaGlwcGluZ19jZW8nLCBsYWJlbDogJ1BvcnQgTG9naXN0aWNzIENFTycsIHRhZzogJ0NPUlAnIH0sXG4gICAgICAgIHsgaWQ6ICduZXdzX2FuY2hvcicsIGxhYmVsOiAnUHJlc3MgQ29tbWVudGF0b3InLCB0YWc6ICdNRURJQScgfSxcbiAgICAgIF0sXG4gICAgICBhdWRpZW5jZTogW1xuICAgICAgICB7IGlkOiAnZG9ja3dvcmtlcnMnLCBsYWJlbDogJ0FueGlvdXMgRG9ja3dvcmtlcnMnLCB0YWc6ICdMQUJPUicgfSxcbiAgICAgICAgeyBpZDogJ2xhd21ha2VycycsIGxhYmVsOiAnU2tlcHRpY2FsIExhd21ha2VycycsIHRhZzogJ0ZJU0NBTCcgfSxcbiAgICAgICAgeyBpZDogJ3Rvd25oYWxsJywgbGFiZWw6ICdVbmRlY2lkZWQgVG93biBIYWxsJywgdGFnOiAnUFVCTElDJyB9LFxuICAgICAgXSxcbiAgICAgIHB1cnBvc2U6IFtcbiAgICAgICAgeyBpZDogJ3RydWNlX2F1ZGl0JywgbGFiZWw6ICdCcm9rZXIgVHJ1Y2UgJiBTYWZldHkgQXVkaXQnLCB0YWc6ICdHT0FMJyB9LFxuICAgICAgICB7IGlkOiAncHJpdmF0aXplJywgbGFiZWw6ICdQcml2YXRpemUgUG9ydCBUZXJtaW5hbHMnLCB0YWc6ICdQT0xJQ1knIH0sXG4gICAgICAgIHsgaWQ6ICdjZWxlYnJhdGUnLCBsYWJlbDogJ0NlbGVicmF0ZSBUcmFkZSBTdXJwbHVzJywgdGFnOiAnQ0VSRU1PTlknIH0sXG4gICAgICBdLFxuICAgICAgZXhpZ2VuY2U6IFtcbiAgICAgICAgeyBpZDogJ21lZF9zaG9ydGFnZScsIGxhYmVsOiAnNzJoIEhvc3BpdGFsIENhcmdvIFNob3J0YWdlJywgdGFnOiAnVVJHRU5UJyB9LFxuICAgICAgICB7IGlkOiAnYW5udWFsX3JldmlldycsIGxhYmVsOiAnUm91dGluZSBBbm51YWwgUG9ydCBSZXZpZXcnLCB0YWc6ICdST1VUSU5FJyB9LFxuICAgICAgICB7IGlkOiAncGFyYWRlX2RlbGF5JywgbGFiZWw6ICdIYXJib3IgRmVzdGl2YWwgRGVsYXknLCB0YWc6ICdNSU5PUicgfSxcbiAgICAgIF0sXG4gICAgICBjb250ZXh0OiBbXG4gICAgICAgIHsgaWQ6ICd3aW50ZXJfZWxlY3Rpb24nLCBsYWJlbDogJzktRGF5IFN0cmlrZSBcdTAwQjcgRWxlY3Rpb24gWWVhcicsIHRhZzogJ0NMSU1BVEUnIH0sXG4gICAgICAgIHsgaWQ6ICdzdW1tZXJfYm9vbScsIGxhYmVsOiAnU3VtbWVyIFRvdXJpc20gUGVhaycsIHRhZzogJ0JPT00nIH0sXG4gICAgICAgIHsgaWQ6ICdxdWlldF9yZWNlc3MnLCBsYWJlbDogJ1Bvc3QtU2Vzc2lvbiBRdWlldCBSZWNlc3MnLCB0YWc6ICdDQUxNJyB9LFxuICAgICAgXSxcbiAgICB9LFxuICAgIGNvcnJlY3REaWFsczoge1xuICAgICAgc3BlYWtlcjogJ21heW9yJyxcbiAgICAgIGF1ZGllbmNlOiAnZG9ja3dvcmtlcnMnLFxuICAgICAgcHVycG9zZTogJ3RydWNlX2F1ZGl0JyxcbiAgICAgIGV4aWdlbmNlOiAnbWVkX3Nob3J0YWdlJyxcbiAgICAgIGNvbnRleHQ6ICd3aW50ZXJfZWxlY3Rpb24nLFxuICAgIH0sXG4gICAgcHJpbWFyeUF1ZGllbmNlOiAnZG9ja3dvcmtlcnMnLFxuICAgIGF1ZGllbmNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2RvY2t3b3JrZXJzJyxcbiAgICAgICAgbmFtZTogJ0FueGlvdXMgRG9ja3dvcmtlcnMnLFxuICAgICAgICBzaG9ydE5hbWU6ICdEb2Nrd29ya2VycycsXG4gICAgICAgIG1vb2Q6ICdHdWFyZGVkIFx1MDBCNyBEZW1hbmRzIFJlc3BlY3QnLFxuICAgICAgICBjb3JlVmFsdWVzOiAnV29ya3BsYWNlIHNhZmV0eSwgYmluZGluZyBjb21taXRtZW50cyAmIHVuaW9uIGRpZ25pdHknLFxuICAgICAgICB0b25lQ3VlOiAnTGVhZCB3aXRoIHNoYXJlZCBzYWNyaWZpY2UgYW5kIGVuZm9yY2VhYmxlIHNhZmV0eSBpbnNwZWN0aW9ucy4nLFxuICAgICAgICBhY2NlbnRIZXg6ICcjNGRlMWQ5JyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbGF3bWFrZXJzJyxcbiAgICAgICAgbmFtZTogJ1NrZXB0aWNhbCBMYXdtYWtlcnMnLFxuICAgICAgICBzaG9ydE5hbWU6ICdMYXdtYWtlcnMnLFxuICAgICAgICBtb29kOiAnQW5hbHl0aWNhbCBcdTAwQjcgQnVkZ2V0LUhhd2snLFxuICAgICAgICBjb3JlVmFsdWVzOiAnRmlzY2FsIGRpc2NpcGxpbmUsIHN0YXR1dG9yeSBwcmVjZWRlbnQgJiBtZWFzdXJhYmxlIFJPSScsXG4gICAgICAgIHRvbmVDdWU6ICdMZWFkIHdpdGggY29zdC1jb250YWlubWVudCBmaWd1cmVzIGFuZCBsZWdhbCBjaGFydGVyIGF1dGhvcml0eS4nLFxuICAgICAgICBhY2NlbnRIZXg6ICcjZTViODY5JyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndG93bmhhbGwnLFxuICAgICAgICBuYW1lOiAnVW5kZWNpZGVkIFRvd24gSGFsbCcsXG4gICAgICAgIHNob3J0TmFtZTogJ1Rvd24gSGFsbCcsXG4gICAgICAgIG1vb2Q6ICdXb3JyaWVkIFx1MDBCNyBQcmFjdGljYWwnLFxuICAgICAgICBjb3JlVmFsdWVzOiAnSG9zcGl0YWwgY29udGludWl0eSwgbmVpZ2hib3Job29kIHN0YWJpbGl0eSAmIHBsYWluIHRyYW5zcGFyZW5jeScsXG4gICAgICAgIHRvbmVDdWU6ICdMZWFkIHdpdGggaW1tZWRpYXRlIHJlbGllZiBmb3IgZmFtaWxpZXMgYW5kIGNsZWFyIGRhaWx5IHVwZGF0ZXMuJyxcbiAgICAgICAgYWNjZW50SGV4OiAnIzdmYjNmZicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgb3BlbmluZ3M6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdoc19vcGVuX2xhYm9yJyxcbiAgICAgICAgdGl0bGU6ICdTb2xpZGFyaXR5IG9uIHRoZSBQaWVyJyxcbiAgICAgICAgZXhjZXJwdDpcbiAgICAgICAgICAnXCJObyBjcmFuZSBzaG91bGQgbGlmdCBhIHNpbmdsZSBjcmF0ZSB1bnRpbCBldmVyeSBzYWZldHkgbGF0Y2ggaXMgc2lnbmVkIG9mZiBieSB0aGUgY3Jld3Mgd2hvIGNsaW1iIHRob3NlIHRvd2Vycy5cIicsXG4gICAgICAgIGFwcGVhbDogJ0V0aG9zIFx1MDBCNyBTaGFyZWQgRGlnbml0eScsXG4gICAgICAgIGJlc3RGb3I6ICdkb2Nrd29ya2VycycsXG4gICAgICAgIHNlY29uZGFyeUZvcjogJ3Rvd25oYWxsJyxcbiAgICAgICAgZmVlZGJhY2tIaXQ6ICdJbW1lZGlhdGVseSBob25vcnMgdGhlIGRvY2t3b3JrZXJzXHUyMDE5IGNvcmUgZGVtYW5kIGZvciBzYWZldHkgYW5kIGFnZW5jeS4nLFxuICAgICAgICBmZWVkYmFja01pc3M6ICdTb3VuZHMgb3Zlcmx5IHN5bXBhdGhldGljIHRvIHVuaW9uIGRlbWFuZHMgd2l0aG91dCBhZGRyZXNzaW5nIGJ1ZGdldCBvciBicm9hZGVyIGNpdmljIG1lY2hhbmljcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdoc19vcGVuX2Zpc2NhbCcsXG4gICAgICAgIHRpdGxlOiAnQ2hhcnRlciAmIExlZGdlciBPcGVuaW5nJyxcbiAgICAgICAgZXhjZXJwdDpcbiAgICAgICAgICAnXCJFdmVyeSBzdGFsbGVkIGRheSBhdCBQaWVyIEZvdXIgZHJhaW5zICQ0LjJNIGluIG11bmljaXBhbCBib25kczsgU2VjdGlvbiA5IGdpdmVzIHVzIGEgY29zdC1uZXV0cmFsIDE0LWRheSBtZWRpYXRpb24gZnJhbWUuXCInLFxuICAgICAgICBhcHBlYWw6ICdMb2dvcyBcdTAwQjcgU3RhdHV0b3J5IFByZWNlZGVudCcsXG4gICAgICAgIGJlc3RGb3I6ICdsYXdtYWtlcnMnLFxuICAgICAgICBmZWVkYmFja0hpdDogJ0hpdHMgc2tlcHRpY2FsIGxhd21ha2Vyc1x1MjAxOSBleGFjdCBwcmlvcml0aWVzOiBmaXNjYWwgaW1wYWN0IGFuZCBsZWdhbCBwcmVjZWRlbnQuJyxcbiAgICAgICAgZmVlZGJhY2tNaXNzOiAnRmVlbHMgY29sZCBhbmQgbGVkZ2VyLWZpcnN0IHRvIGxpc3RlbmVycyB3b3JyaWVkIGFib3V0IHBlcnNvbmFsIHNhZmV0eSBvciBmYW1pbHkgY2FyZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdoc19vcGVuX2NpdmljJyxcbiAgICAgICAgdGl0bGU6ICdUaGUgTWVyY3kgV2FyZCBDbG9jaycsXG4gICAgICAgIGV4Y2VycHQ6XG4gICAgICAgICAgJ1wiQWNyb3NzIHRvd24sIFN0LiBKdWRlXHUyMDE5cyBjbGluaWMgaGFzIDY4IGhvdXJzIG9mIGhlYXRpbmcgZnVlbCBsZWZ0XHUyMDE0dG9uaWdodCB3ZSBwdXQgZXZlcnkgbmVpZ2hib3JcdTIwMTlzIHdhcm10aCBhYm92ZSBkZWFkbG9jay5cIicsXG4gICAgICAgIGFwcGVhbDogJ1BhdGhvcyBcdTAwQjcgQ2l2aWMgVXJnZW5jeScsXG4gICAgICAgIGJlc3RGb3I6ICd0b3duaGFsbCcsXG4gICAgICAgIHNlY29uZGFyeUZvcjogJ2RvY2t3b3JrZXJzJyxcbiAgICAgICAgZmVlZGJhY2tIaXQ6ICdVbmlmaWVzIGFuIHVuZGVjaWRlZCBwdWJsaWMgYXJvdW5kIGNvbmNyZXRlLCB1cmdlbnQgY29tbXVuaXR5IHJlbGllZi4nLFxuICAgICAgICBmZWVkYmFja01pc3M6ICdMYXdtYWtlcnMgZGlzbWlzcyBlbW90aW9uYWwgZnJhbWluZyB3aXRob3V0IGJpbmRpbmcgbnVtYmVyczsgd29ya2VycyBtYXkgZmVlbCBibGFtZWQgZm9yIHRoZSBzaG9ydGFnZS4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGV2aWRlbmNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2hzX2V2X2F1ZGl0JyxcbiAgICAgICAgdGl0bGU6ICdKb2ludCBJbnNwZWN0b3IgUm9zdGVyJyxcbiAgICAgICAgZXhjZXJwdDpcbiAgICAgICAgICAnQ2l0ZSB0aGUgc2lnbmVkIHBsZWRnZSBuYW1pbmcgdGhyZWUgdW5pb24tY2hvc2VuIGVuZ2luZWVycyB0byBjby1zaWduIGV2ZXJ5IGdhbnRyeSBpbnNwZWN0aW9uIHdpdGhpbiA0OCBob3Vycy4nLFxuICAgICAgICBhcHBlYWw6ICdQcm9vZiBcdTAwQjcgQmluZGluZyBTYWZlZ3VhcmQnLFxuICAgICAgICBiZXN0Rm9yOiAnZG9ja3dvcmtlcnMnLFxuICAgICAgICBmZWVkYmFja0hpdDogJ1R1cm5zIHByb21pc2VzIGludG8gdmVyaWZpYWJsZSB3b3JrZXItbGVkIG92ZXJzaWdodC4nLFxuICAgICAgICBmZWVkYmFja01pc3M6ICdEb2VzIG5vdCBhbnN3ZXIgZmlzY2FsIG9yIG11bmljaXBhbCBzdXBwbHktY2hhaW4gcXVlc3Rpb25zIGRpcmVjdGx5LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2hzX2V2X2NibycsXG4gICAgICAgIHRpdGxlOiAnSW5kZXBlbmRlbnQgQXVkaXQgQnJpZWYnLFxuICAgICAgICBleGNlcnB0OlxuICAgICAgICAgICdQcmVzZW50IHRoZSBNdW5pY2lwYWwgQ29tcHRyb2xsZXJcdTIwMTlzIHRhYmxlIHByb3ZpbmcgYSAxNC1kYXkgdHJ1Y2Ugc2F2ZXMgJDE5TSBpbiBkZW11cnJhZ2UgZmVlcyBhdCB6ZXJvIHRheCBpbmNyZWFzZS4nLFxuICAgICAgICBhcHBlYWw6ICdQcm9vZiBcdTAwQjcgRmlzY2FsIEF1ZGl0JyxcbiAgICAgICAgYmVzdEZvcjogJ2xhd21ha2VycycsXG4gICAgICAgIHNlY29uZGFyeUZvcjogJ3Rvd25oYWxsJyxcbiAgICAgICAgZmVlZGJhY2tIaXQ6ICdQcm92aWRlcyBoYXJkLCBhdWRpdGVkIGZpc2NhbCBwcm9vZiB0aGF0IHNrZXB0aWNhbCBsYXdtYWtlcnMgcmVxdWlyZS4nLFxuICAgICAgICBmZWVkYmFja01pc3M6ICdEb2Nrd29ya2VycyBzZWUgYmFsYW5jZS1zaGVldCBudW1iZXJzIGFzIGlnbm9yaW5nIHRoZWlyIHBoeXNpY2FsIHJpc2sgb24gdGhlIGNyYW5lcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdoc19ldl9jb3JyaWRvcicsXG4gICAgICAgIHRpdGxlOiAnTWVkaWNhbCBDb3JyaWRvciBUaW1ldGFibGUnLFxuICAgICAgICBleGNlcnB0OlxuICAgICAgICAgICdEaXNwbGF5IHRoZSBsaXZlIDEyLWhvdXIgZGlzcGF0Y2ggc2NoZWR1bGUgcmVsZWFzaW5nIGhvc3BpdGFsIGZ1ZWwgYW5kIGluc3VsaW4gcGFsbGV0cyBmaXJzdCB1bmRlciBwdWJsaWMgdHJhY2tpbmcuJyxcbiAgICAgICAgYXBwZWFsOiAnUHJvb2YgXHUwMEI3IFRyYW5zcGFyZW50IFBsYW4nLFxuICAgICAgICBiZXN0Rm9yOiAndG93bmhhbGwnLFxuICAgICAgICBzZWNvbmRhcnlGb3I6ICdkb2Nrd29ya2VycycsXG4gICAgICAgIGZlZWRiYWNrSGl0OiAnR2l2ZXMgdW5kZWNpZGVkIHJlc2lkZW50cyBjb25jcmV0ZSwgdHJhbnNwYXJlbnQgcHJvb2YgdGhhdCBlc3NlbnRpYWwgZ29vZHMgd2lsbCBtb3ZlLicsXG4gICAgICAgIGZlZWRiYWNrTWlzczogJ0xlYXZlcyBidWRnZXQtaGF3ayBsYXdtYWtlcnMgYXNraW5nIHdobyBwYXlzIGZvciB0aGUgb3ZlcnRpbWUgZGlzcGF0Y2guJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBkaXNydXB0aW9uOiB7XG4gICAgICBraW5kOiAnbmV3c19mbGFzaCcsXG4gICAgICBoZWFkbGluZTogJ0JSRUFLSU5HIFdJUkU6IENPU1QgT1ZFUlJVTiBMRUFLJyxcbiAgICAgIHNvdXJjZTogJ01FVFJPIFBSRVNTIERFU0snLFxuICAgICAgZGV0YWlsOlxuICAgICAgICAnQW4gYXVkaXQgbGVhayBjbGFpbXMgZW1lcmdlbmN5IG92ZXJ0aW1lIGNvdWxkIHN0cmFpbiBjaXR5IHJlc2VydmVzLiBTa2VwdGljYWwgTGF3bWFrZXJzIGp1c3QgdG9vayB0aGUgZnJvbnQgcm93XHUyMDE0cmVjYWxpYnJhdGUgeW91ciBzcGVlY2ggZm9yIExhd21ha2VycyBiZWZvcmUgZGVsaXZlcmluZyEnLFxuICAgICAgZm9yY2VkQXVkaWVuY2U6ICdsYXdtYWtlcnMnLFxuICAgICAgdGltZUxpbWl0U2VjOiAyMixcbiAgICB9LFxuICAgIGhlY2tsZXJRdW90ZXM6IHtcbiAgICAgIGRvY2t3b3JrZXJzOiAnXCJTcGFyZSB1cyB0aGUgc3ByZWFkc2hlZXRzXHUyMDE0d2hvXHUyMDE5cyBzaWduaW5nIHRoZSBjcmFuZSBzYWZldHkgb3JkZXJzPyFcIicsXG4gICAgICBsYXdtYWtlcnM6ICdcIlVuZnVuZGVkIHByb21pc2VzISBXaGVyZSBpcyB0aGUgQ29tcHRyb2xsZXJcdTIwMTlzIG1hdGggb24gdGhpcyB0cnVjZT8hXCInLFxuICAgICAgdG93bmhhbGw6ICdcIlN0b3AgdHJhZGluZyBzbG9nYW5zXHUyMDE0d2hlbiBkb2VzIGZ1ZWwgcmVhY2ggdGhlIGhvc3BpdGFsIHdhcmRzPyFcIicsXG4gICAgICBzdHVkZW50czogJ1wiV2hlcmUgaXMgb3VyIHZvaWNlIGluIHRoaXMgaGFsbD8hXCInLFxuICAgIH0sXG4gICAgZWRpdG9yaWFsQ3JpdGlxdWVzOiB7XG4gICAgICBkb2Nrd29ya2VyczogJ0hBUkJPUiBHQVpFVFRFOiBcIk1heW9yIFRhbGtzIFBhc3QgUGllciBDcmV3cywgTWlzc2VzIFNhZmV0eSBDb3JlXCInLFxuICAgICAgbGF3bWFrZXJzOiAnQ0FQSVRPTCBMRURHRVI6IFwiQWRkcmVzcyBJZ25vcmVzIEJ1ZGdldCBSZWFsaXR5IEJlZm9yZSBTa2VwdGljYWwgQ291bmNpbFwiJyxcbiAgICAgIHRvd25oYWxsOiAnQ0lUWSBDSFJPTklDTEU6IFwiUmVzaWRlbnRzIExlZnQgV2l0aG91dCBDb25jcmV0ZSBSZWxpZWYgVGltZXRhYmxlXCInLFxuICAgICAgc3R1ZGVudHM6ICdDQU1QVVMgVk9JQ0U6IFwiU3BlZWNoIEZhaWxzIHRvIEFkZHJlc3MgU3R1ZGVudCBDb25jZXJuc1wiJyxcbiAgICB9LFxuICAgIG92YXRpb25RdW90ZTpcbiAgICAgICdUSEUgQ0lWSUMgUkVWSUVXOiBcIk1hc3RlcmZ1bCByZWNhbGlicmF0aW9uXHUyMDE0YWxpZ25lZCBzdGF0dXRvcnkgcmlnb3Igd2l0aCB1cmdlbnQgaGFyYm9yIHJlbGllZi4gU3RhbmRpbmcgb3ZhdGlvbiBhY3Jvc3MgdGhlIGNoYW1iZXIuXCInLFxuICB9LFxuXG4gIHtcbiAgICBpZDogJ2dyaWQtY3Jpc2lzJyxcbiAgICB0aWVyOiAxLFxuICAgIHRpdGxlOiAnVGhlIE11bmljaXBhbCBHcmlkIENyaXNpcycsXG4gICAgc3VidGl0bGU6ICdOZXcgVmVyaWRpYSBXaW50ZXIgQmxhY2tvdXQgQnJpZWZpbmcnLFxuICAgIGRhdGVsaW5lOiAnTkVXIFZFUklESUEgXHUwMEI3IEpBTiAyMiBcdTAwQjcgMTk6MTUnLFxuICAgIGJyaWVmaW5nRXhjZXJwdDpcbiAgICAgICdTdWItemVybyBmcmVlemluZyByYWluIHNuYXBwZWQgdGhyZWUgbm9ydGhlcm4gdHJhbnNtaXNzaW9uIHRvd2VycywgbGVhdmluZyA0MCwwMDAgcmVzaWRlbnRzIGluIHJvbGxpbmcgYmxhY2tvdXRzLiBVdGlsaXR5IENvbW1pc3Npb25lciBNYXRlbyBBbHZhcmV6IGFkZHJlc3NlcyBhbiB1bmRlY2lkZWQgdG93biBoYWxsIGF0IHRoZSBjaXZpYyBjZW50ZXIgYXMgd2ludGVyIHRlbXBlcmF0dXJlcyBwbHVuZ2UuIEhpcyBnb2FsOiBlYXJuIHB1YmxpYyBjb29wZXJhdGlvbiBmb3IgYSA0OC1ob3VyIHN0YWdnZXJlZCBjb25zZXJ2YXRpb24gc2NoZWR1bGUgd2hpbGUgY3Jld3MgcmVidWlsZC4nLFxuICAgIGNsdWVzOiB7XG4gICAgICBzcGVha2VyOiAnQ29tbWlzc2lvbmVyIE1hdGVvIEFsdmFyZXogXHUyMDE0IHB1YmxpYyB1dGlsaXR5IGNoaWVmJyxcbiAgICAgIGF1ZGllbmNlOiAnVW5kZWNpZGVkIHRvd24gaGFsbCBmYW1pbGllcyBlbmR1cmluZyByb2xsaW5nIGJsYWNrb3V0cycsXG4gICAgICBwdXJwb3NlOiAnRWFybiBjb29wZXJhdGlvbiBmb3IgYSA0OC1ob3VyIGNvbnNlcnZhdGlvbiBzY2hlZHVsZScsXG4gICAgICBleGlnZW5jZTogJ1RocmVlIGRvd25lZCB0cmFuc21pc3Npb24gdG93ZXJzIGR1cmluZyBhIHN1Yi16ZXJvIGZyZWV6ZScsXG4gICAgICBjb250ZXh0OiAnNDAsMDAwIGhvbWVzIGRhcmsgYW1pZCByaXNpbmcgZGlzdHJ1c3Qgb2YgdXRpbGl0eSBkZWxheXMnLFxuICAgIH0sXG4gICAgZGlhbHM6IHtcbiAgICAgIHNwZWFrZXI6IFtcbiAgICAgICAgeyBpZDogJ2NvbW1pc3Npb25lcicsIGxhYmVsOiAnVXRpbGl0eSBDb21taXNzaW9uZXInLCB0YWc6ICdFVEhPUycgfSxcbiAgICAgICAgeyBpZDogJ3RlY2hfZm91bmRlcicsIGxhYmVsOiAnU29sYXIgU3RhcnR1cCBGb3VuZGVyJywgdGFnOiAnVEVDSCcgfSxcbiAgICAgICAgeyBpZDogJ2hpc3RvcmlhbicsIGxhYmVsOiAnQ2l2aWMgSGlzdG9yaWFuJywgdGFnOiAnQUNBRCcgfSxcbiAgICAgIF0sXG4gICAgICBhdWRpZW5jZTogW1xuICAgICAgICB7IGlkOiAndG93bmhhbGwnLCBsYWJlbDogJ1VuZGVjaWRlZCBUb3duIEhhbGwnLCB0YWc6ICdQVUJMSUMnIH0sXG4gICAgICAgIHsgaWQ6ICdsYXdtYWtlcnMnLCBsYWJlbDogJ1NrZXB0aWNhbCBMYXdtYWtlcnMnLCB0YWc6ICdGSVNDQUwnIH0sXG4gICAgICAgIHsgaWQ6ICdzdHVkZW50cycsIGxhYmVsOiAnU3VwcG9ydGl2ZSBTdHVkZW50cycsIHRhZzogJ1lPVVRIJyB9LFxuICAgICAgXSxcbiAgICAgIHB1cnBvc2U6IFtcbiAgICAgICAgeyBpZDogJ2NvbnNlcnZlXzQ4aCcsIGxhYmVsOiAnV2luIDQ4aCBDb25zZXJ2YXRpb24gQnV5LUluJywgdGFnOiAnR09BTCcgfSxcbiAgICAgICAgeyBpZDogJ3JhaXNlX3JhdGVzJywgbGFiZWw6ICdBbm5vdW5jZSBQZXJtYW5lbnQgUmF0ZSBIaWtlJywgdGFnOiAnUE9MSUNZJyB9LFxuICAgICAgICB7IGlkOiAnYXdhcmRfbWVkYWwnLCBsYWJlbDogJ1ByZXNlbnQgU2FmZXR5IEF3YXJkcycsIHRhZzogJ0NFUkVNT05ZJyB9LFxuICAgICAgXSxcbiAgICAgIGV4aWdlbmNlOiBbXG4gICAgICAgIHsgaWQ6ICdpY2VfdG93ZXJzJywgbGFiZWw6ICdTdWItWmVybyBUb3dlciBDb2xsYXBzZScsIHRhZzogJ1VSR0VOVCcgfSxcbiAgICAgICAgeyBpZDogJ3NwcmluZ19wbGFuJywgbGFiZWw6ICdGaXZlLVllYXIgR3JpZCBNYXN0ZXJwbGFuJywgdGFnOiAnUk9VVElORScgfSxcbiAgICAgICAgeyBpZDogJ2xvZ29fcmVicmFuZCcsIGxhYmVsOiAnVXRpbGl0eSBCcmFuZCBSZWZyZXNoJywgdGFnOiAnTUlOT1InIH0sXG4gICAgICBdLFxuICAgICAgY29udGV4dDogW1xuICAgICAgICB7IGlkOiAnYmxhY2tvdXRfZGlzdHJ1c3QnLCBsYWJlbDogJzQwayBEYXJrIFx1MDBCNyBVdGlsaXR5IERpc3RydXN0JywgdGFnOiAnQ0xJTUFURScgfSxcbiAgICAgICAgeyBpZDogJ21pbGRfYXV0dW1uJywgbGFiZWw6ICdNaWxkIEF1dHVtbiBTdXJwbHVzJywgdGFnOiAnQ0FMTScgfSxcbiAgICAgICAgeyBpZDogJ2VsZWN0aW9uX3ZpY3RvcnknLCBsYWJlbDogJ1Bvc3QtRWxlY3Rpb24gQ2VsZWJyYXRpb24nLCB0YWc6ICdCT09NJyB9LFxuICAgICAgXSxcbiAgICB9LFxuICAgIGNvcnJlY3REaWFsczoge1xuICAgICAgc3BlYWtlcjogJ2NvbW1pc3Npb25lcicsXG4gICAgICBhdWRpZW5jZTogJ3Rvd25oYWxsJyxcbiAgICAgIHB1cnBvc2U6ICdjb25zZXJ2ZV80OGgnLFxuICAgICAgZXhpZ2VuY2U6ICdpY2VfdG93ZXJzJyxcbiAgICAgIGNvbnRleHQ6ICdibGFja291dF9kaXN0cnVzdCcsXG4gICAgfSxcbiAgICBwcmltYXJ5QXVkaWVuY2U6ICd0b3duaGFsbCcsXG4gICAgYXVkaWVuY2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAndG93bmhhbGwnLFxuICAgICAgICBuYW1lOiAnVW5kZWNpZGVkIFRvd24gSGFsbCcsXG4gICAgICAgIHNob3J0TmFtZTogJ1Rvd24gSGFsbCcsXG4gICAgICAgIG1vb2Q6ICdFeGhhdXN0ZWQgXHUwMEI3IFNrZXB0aWNhbCBvZiBTcGluJyxcbiAgICAgICAgY29yZVZhbHVlczogJ0hvbmVzdCByZXN0b3JhdGlvbiB0aW1lbGluZXMsIGZhaXJuZXNzICYgcHJhY3RpY2FsIGhvdXNlaG9sZCBzdGVwcycsXG4gICAgICAgIHRvbmVDdWU6ICdMZWFkIHdpdGggY2FuZGlkIGFjY291bnRhYmlsaXR5IGFuZCBjbGVhciBob3VyLWJ5LWhvdXIgcmVsaWVmLicsXG4gICAgICAgIGFjY2VudEhleDogJyM3ZmIzZmYnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsYXdtYWtlcnMnLFxuICAgICAgICBuYW1lOiAnU2tlcHRpY2FsIExhd21ha2VycycsXG4gICAgICAgIHNob3J0TmFtZTogJ0xhd21ha2VycycsXG4gICAgICAgIG1vb2Q6ICdEZW1hbmRpbmcgT3ZlcnNpZ2h0JyxcbiAgICAgICAgY29yZVZhbHVlczogJ0luZnJhc3RydWN0dXJlIGFjY291bnRhYmlsaXR5LCByZXNlcnZlIGZ1bmRzICYgcmVndWxhdG9yeSBjb21wbGlhbmNlJyxcbiAgICAgICAgdG9uZUN1ZTogJ0xlYWQgd2l0aCBlbmdpbmVlcmluZyBhdWRpdCBtZXRyaWNzIGFuZCBlbWVyZ2VuY3kgcmVzZXJ2ZSBjYXBzLicsXG4gICAgICAgIGFjY2VudEhleDogJyNlNWI4NjknLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzdHVkZW50cycsXG4gICAgICAgIG5hbWU6ICdTdXBwb3J0aXZlIFN0dWRlbnRzJyxcbiAgICAgICAgc2hvcnROYW1lOiAnU3R1ZGVudHMnLFxuICAgICAgICBtb29kOiAnRW5lcmdpemVkIFx1MDBCNyBDb21tdW5pdHktTWluZGVkJyxcbiAgICAgICAgY29yZVZhbHVlczogJ0hhbmRzLW9uIHZvbHVudGVlciBpbXBhY3QsIGNsaW1hdGUgcmVzaWxpZW5jZSAmIHNoYXJlZCBwdXJwb3NlJyxcbiAgICAgICAgdG9uZUN1ZTogJ0xlYWQgd2l0aCBtb2JpbGl6YXRpb24sIHdhcm1pbmctY2VudGVyIHRlYW13b3JrLCBhbmQgY2xlYW5lciBncmlkcy4nLFxuICAgICAgICBhY2NlbnRIZXg6ICcjNmVlN2E4JyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBvcGVuaW5nczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2djX29wZW5fdG93bicsXG4gICAgICAgIHRpdGxlOiAnUGxhaW4gVHJ1dGggJiBXYXJtdGgnLFxuICAgICAgICBleGNlcnB0OlxuICAgICAgICAgICdcIllvdVx1MjAxOXZlIHNhdCBpbiBjb2xkIGtpdGNoZW5zIGZvciB0d2VsdmUgaG91cnNcdTIwMTR5b3UgZGVzZXJ2ZSBhbiBob25lc3QgcmVzdG9yYXRpb24gbWFwLCBub3QgY29ycG9yYXRlIGV4Y3VzZXMuXCInLFxuICAgICAgICBhcHBlYWw6ICdFdGhvcyBcdTAwQjcgUmFkaWNhbCBDYW5kb3InLFxuICAgICAgICBiZXN0Rm9yOiAndG93bmhhbGwnLFxuICAgICAgICBzZWNvbmRhcnlGb3I6ICdzdHVkZW50cycsXG4gICAgICAgIGZlZWRiYWNrSGl0OiAnRGlzYXJtcyB0b3duIGhhbGwgZnJ1c3RyYXRpb24gaW1tZWRpYXRlbHkgd2l0aCBob25lc3R5IGFuZCBlbXBhdGh5LicsXG4gICAgICAgIGZlZWRiYWNrTWlzczogJ0RvZXNuXHUyMDE5dCBzcGVhayBkaXJlY3RseSB0byBsZWdpc2xhdGl2ZSBvdmVyc2lnaHQgb3IgeW91dGggbW9iaWxpemF0aW9uLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2djX29wZW5fbGF3JyxcbiAgICAgICAgdGl0bGU6ICdTdGF0dXRvcnkgUmVzZXJ2ZSBQcm90b2NvbCcsXG4gICAgICAgIGV4Y2VycHQ6XG4gICAgICAgICAgJ1wiVW5kZXIgRW1lcmdlbmN5IEdyaWQgU3RhdHV0ZSAxNCwgd2UgaGF2ZSBjYXBwZWQgY29udHJhY3RvciBvdXRsYXlzIGFuZCB0cmlnZ2VyZWQgaW5kZXBlbmRlbnQgbG9hZC1zaGVkZGluZyBhdWRpdHMuXCInLFxuICAgICAgICBhcHBlYWw6ICdMb2dvcyBcdTAwQjcgUmVndWxhdG9yeSBSaWdvcicsXG4gICAgICAgIGJlc3RGb3I6ICdsYXdtYWtlcnMnLFxuICAgICAgICBmZWVkYmFja0hpdDogJ1JlYXNzdXJlcyBza2VwdGljYWwgbGF3bWFrZXJzIHdpdGggbGVnYWwgY29udHJvbHMgYW5kIHNwZW5kaW5nIGRpc2NpcGxpbmUuJyxcbiAgICAgICAgZmVlZGJhY2tNaXNzOiAnU291bmRzIGJ1cmVhdWNyYXRpYyB0byBmcmVlemluZyBmYW1pbGllcyBsb29raW5nIGZvciBwcmFjdGljYWwgcmVsaWVmLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2djX29wZW5fc3R1JyxcbiAgICAgICAgdGl0bGU6ICdDYW1wdXMgV2FybWluZyBCcmlnYWRlJyxcbiAgICAgICAgZXhjZXJwdDpcbiAgICAgICAgICAnXCJUb25pZ2h0LCBldmVyeSBzdHVkZW50IGVuZ2luZWVyaW5nIGNsdWIgYW5kIGRvcm0gaGFsbCBjYW4gdHVybiB0aGlzIGZyZWV6ZSBpbnRvIHRoZSBmYXN0ZXN0IG5laWdoYm9yaG9vZCByZXNjdWUgd2VcdTIwMTl2ZSBldmVyIGJ1aWx0LlwiJyxcbiAgICAgICAgYXBwZWFsOiAnUGF0aG9zIFx1MDBCNyBDb2xsZWN0aXZlIEFjdGlvbicsXG4gICAgICAgIGJlc3RGb3I6ICdzdHVkZW50cycsXG4gICAgICAgIGZlZWRiYWNrSGl0OiAnQ2hhbm5lbHMgc3VwcG9ydGl2ZSBzdHVkZW50c1x1MjAxOSBlbmVyZ3kgc3RyYWlnaHQgaW50byBpbW1lZGlhdGUgY2l2aWMgYWN0aW9uLicsXG4gICAgICAgIGZlZWRiYWNrTWlzczogJ1NvdW5kcyBvdmVybHkgaWRlYWxpc3RpYyB0byBmcnVzdHJhdGVkIGhvbWVvd25lcnMgb3Igb3ZlcnNpZ2h0IGNvbW1pdHRlZXMuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBldmlkZW5jZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdnY19ldl9tYXAnLFxuICAgICAgICB0aXRsZTogJ0Jsb2NrLWJ5LUJsb2NrIExpdmUgR3JpZCBNYXAnLFxuICAgICAgICBleGNlcnB0OlxuICAgICAgICAgICdTaGFyZSB0aGUgdmVyaWZpZWQgNi1ob3VyIHJlcGFpciBzZXF1ZW5jZSBzaG93aW5nIGhvdyBkcm9wcGluZyB0aGVybW9zdGF0cyAzXHUwMEIwIHByZXZlbnRzIGhvc3BpdGFsIGNpcmN1aXQgdHJpcHMgdG9uaWdodC4nLFxuICAgICAgICBhcHBlYWw6ICdQcm9vZiBcdTAwQjcgUHJhY3RpY2FsIEFjdGlvbicsXG4gICAgICAgIGJlc3RGb3I6ICd0b3duaGFsbCcsXG4gICAgICAgIHNlY29uZGFyeUZvcjogJ3N0dWRlbnRzJyxcbiAgICAgICAgZmVlZGJhY2tIaXQ6ICdDb25uZWN0cyBlYWNoIGhvdXNlaG9sZFx1MjAxOXMgc21hbGwgYWN0aW9uIGRpcmVjdGx5IHRvIGEgdHJhbnNwYXJlbnQgcmVzdG9yYXRpb24gc2NoZWR1bGUuJyxcbiAgICAgICAgZmVlZGJhY2tNaXNzOiAnRG9lc25cdTIwMTl0IHN1cHBseSB0aGUgYnVkZ2V0YXJ5IG9yIHByb2N1cmVtZW50IG1ldHJpY3MgbGF3bWFrZXJzIGV4cGVjdC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdnY19ldl9hdWRpdCcsXG4gICAgICAgIHRpdGxlOiAnUmVzZXJ2ZSBGdW5kICYgUGVuYWx0eSBMZWRnZXInLFxuICAgICAgICBleGNlcnB0OlxuICAgICAgICAgICdQcmVzZW50IHRoZSBzdGF0ZSBpbnNwZWN0b3JcdTIwMTlzIGxvYWQtZmFjdG9yIHJlcG9ydCBhbmQgYXV0b21hdGljIHZlbmRvciBwZW5hbHR5IGNsYXVzZXMgcHJvdGVjdGluZyBtdW5pY2lwYWwgdGF4cGF5ZXJzLicsXG4gICAgICAgIGFwcGVhbDogJ1Byb29mIFx1MDBCNyBPdmVyc2lnaHQgRGF0YScsXG4gICAgICAgIGJlc3RGb3I6ICdsYXdtYWtlcnMnLFxuICAgICAgICBmZWVkYmFja0hpdDogJ0RlbGl2ZXJzIGlyb25jbGFkIG92ZXJzaWdodCBwcm9vZiBmb3Igc2tlcHRpY2FsIGxlZ2lzbGF0b3JzLicsXG4gICAgICAgIGZlZWRiYWNrTWlzczogJ1RvbyB0ZWNobmljYWwgZm9yIHJlc2lkZW50cyB3aG8gc2ltcGx5IG5lZWQgdG8ga25vdyB3aGVuIGhlYXQgcmV0dXJucy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdnY19ldl9taWNybycsXG4gICAgICAgIHRpdGxlOiAnU3R1ZGVudCBNaWNyby1HcmlkICYgU2hlbHRlciBSb2xsJyxcbiAgICAgICAgZXhjZXJwdDpcbiAgICAgICAgICAnSGlnaGxpZ2h0IDE0IGNhbXB1cyB3YXJtaW5nIGh1YnMgYW5kIHZvbHVudGVlciBiYXR0ZXJ5LXBhY2sgY291cmllcnMgc2VydmluZyBzZW5pb3IgYXBhcnRtZW50cyB3aXRoaW4gdHdvIGhvdXJzLicsXG4gICAgICAgIGFwcGVhbDogJ1Byb29mIFx1MDBCNyBQZWVyIE1vYmlsaXphdGlvbicsXG4gICAgICAgIGJlc3RGb3I6ICdzdHVkZW50cycsXG4gICAgICAgIHNlY29uZGFyeUZvcjogJ3Rvd25oYWxsJyxcbiAgICAgICAgZmVlZGJhY2tIaXQ6ICdHaXZlcyBzdHVkZW50cyBjb25jcmV0ZSwgaW1tZWRpYXRlIHJvbGVzIHdpdGggbWVhc3VyYWJsZSBuZWlnaGJvcmhvb2QgaW1wYWN0LicsXG4gICAgICAgIGZlZWRiYWNrTWlzczogJ0xlYXZlcyBvdmVyc2lnaHQgb2ZmaWNpYWxzIGFza2luZyBhYm91dCBjb3JlIHRyYW5zbWlzc2lvbiByZXBhaXIgY29zdHMuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBkaXNydXB0aW9uOiB7XG4gICAgICBraW5kOiAncml2YWxfY2hhbGxlbmdlcicsXG4gICAgICBoZWFkbGluZTogJ1JJVkFMIENIQUxMRU5HRVI6IERPUklBTiBIQUxFJyxcbiAgICAgIHNvdXJjZTogJ09QLUVEIENPVU5URVItU1RSSUtFJyxcbiAgICAgIGRldGFpbDpcbiAgICAgICAgJ1ZldGVyYW4gc3RyYXRlZ2lzdCBEb3JpYW4gSGFsZSBqdXN0IGRyb3BwZWQgYSB2aXJhbCBvcC1lZCBhY2N1c2luZyB0aGUgdXRpbGl0eSBvZiBpZ25vcmluZyB5b3V0aCB3YXJtaW5nIGh1YnMuIFN1cHBvcnRpdmUgU3R1ZGVudHMgYXJlIHBhY2tpbmcgdGhlIG92ZXJmbG93IGdhbGxlcnlcdTIwMTRwaXZvdCB0byBtb2JpbGl6ZSBTdHVkZW50cyEnLFxuICAgICAgZm9yY2VkQXVkaWVuY2U6ICdzdHVkZW50cycsXG4gICAgICB0aW1lTGltaXRTZWM6IDIyLFxuICAgIH0sXG4gICAgaGVja2xlclF1b3Rlczoge1xuICAgICAgdG93bmhhbGw6ICdcIldoZW4gZG8gdGhlIGxpZ2h0cyBjb21lIGJhY2sgb24gRWxtIFN0cmVldD8hIEdpdmUgdXMgYSByZWFsIGNsb2NrIVwiJyxcbiAgICAgIGxhd21ha2VyczogJ1wiV2hvIGFwcHJvdmVkIHRob3NlIGVtZXJnZW5jeSBjb250cmFjdHMgd2l0aG91dCBjb3VuY2lsIHJldmlldz8hXCInLFxuICAgICAgc3R1ZGVudHM6ICdcIldlXHUyMDE5cmUgcmVhZHkgdG8gaGVscFx1MjAxNHdoeSBhcmVuXHUyMDE5dCB5b3Ugb3BlbmluZyB0aGUgY2FtcHVzIHdhcm1pbmcgaHVicz8hXCInLFxuICAgICAgZG9ja3dvcmtlcnM6ICdcIk91ciBjcmV3IG5lZWRzIGNsZWFyIGFuc3dlcnMhXCInLFxuICAgIH0sXG4gICAgZWRpdG9yaWFsQ3JpdGlxdWVzOiB7XG4gICAgICB0b3duaGFsbDogJ1ZFUklESUEgUE9TVDogXCJDb21taXNzaW9uZXIgTWlzc2VzIHRoZSBSb29tLCBPZmZlcnMgSmFyZ29uIE92ZXIgVGltZWxpbmVzXCInLFxuICAgICAgbGF3bWFrZXJzOiAnU1RBVEUgTEVER0VSOiBcIlV0aWxpdHkgQ2hpZWYgRG9kZ2VzIE92ZXJzaWdodCBRdWVzdGlvbnMgRHVyaW5nIEdyaWQgRnJlZXplXCInLFxuICAgICAgc3R1ZGVudHM6ICdBTERFUiBEQUlMWTogXCJTcGVlY2ggSWdub3JlcyBWb2x1bnRlZXIgU3VyZ2UgV2FpdGluZyB0byBNb2JpbGl6ZVwiJyxcbiAgICAgIGRvY2t3b3JrZXJzOiAnUE9SVCBESVNQQVRDSDogXCJBZGRyZXNzIEZhaWxzIHRvIENvbm5lY3Qgd2l0aCBDcmV3XCInLFxuICAgIH0sXG4gICAgb3ZhdGlvblF1b3RlOlxuICAgICAgJ1ZFUklESUEgQ0hST05JQ0xFOiBcIkNhbG0sIGNhbmRpZCwgYW5kIHJhem9yLXR1bmVkIHRvIHRoZSBtb21lbnRcdTIwMTR0aGUgaGFsbCByb3NlIGluIGFwcGxhdXNlIGFzIGNvbnNlcnZhdGlvbiBwbGVkZ2VzIHBvdXJlZCBpbi5cIicsXG4gIH0sXG5cbiAge1xuICAgIGlkOiAnY2FtcHVzLWFzc2VtYmx5JyxcbiAgICB0aWVyOiAyLFxuICAgIHRpdGxlOiAnVGhlIENhbXB1cyBGcmVlLVNwZWVjaCBBc3NlbWJseScsXG4gICAgc3VidGl0bGU6ICdBbGRlcmJyb29rIFVuaXZlcnNpdHkgT3BlbiBGb3J1bScsXG4gICAgZGF0ZWxpbmU6ICdBTERFUkJST09LIFx1MDBCNyBNQVIgMDggXHUwMEI3IDE0OjAwJyxcbiAgICBicmllZmluZ0V4Y2VycHQ6XG4gICAgICAnRm9sbG93aW5nIGEgY29udGVzdGVkIHN0dWRlbnQgbmV3c3BhcGVyIGludmVzdGlnYXRpb24gaW50byB1bml2ZXJzaXR5IGVuZG93bWVudCBob2xkaW5ncywgRGVhbiBIYW5uYWggT2thZm9yIGNvbnZlbmVzIGFuIG9wZW4gYXNzZW1ibHkgaW4gRm91bmRlcnMgSGFsbC4gRmFjaW5nIHN1cHBvcnRpdmUgc3R1ZGVudCBqb3VybmFsaXN0cyBhbmQgd2F0Y2hpbmcgdHJ1c3RlZXMgZHVyaW5nIGEgbmF0aW9ud2lkZSBkZWJhdGUgb3ZlciBjYW1wdXMgaW5xdWlyeSwgc2hlIG11c3QgYWZmaXJtIGVkaXRvcmlhbCBpbmRlcGVuZGVuY2Ugd2hpbGUgZXN0YWJsaXNoaW5nIGZhaXIgY2l2aWwtZm9ydW0gbm9ybXMuJyxcbiAgICBjbHVlczoge1xuICAgICAgc3BlYWtlcjogJ0RlYW4gSGFubmFoIE9rYWZvciBcdTIwMTQgYWNhZGVtaWMgc3Rld2FyZCBvZiBzdHVkZW50IGFmZmFpcnMnLFxuICAgICAgYXVkaWVuY2U6ICdTdXBwb3J0aXZlIHN0dWRlbnRzIGRlZmVuZGluZyBjYW1wdXMgcHJlc3MgZnJlZWRvbScsXG4gICAgICBwdXJwb3NlOiAnQWZmaXJtIHByZXNzIGluZGVwZW5kZW5jZSB3aGlsZSBzZXR0aW5nIGZhaXIgZm9ydW0gbm9ybXMnLFxuICAgICAgZXhpZ2VuY2U6ICdDb250ZXN0ZWQgc3R1ZGVudCBwYXBlciBpbnZlc3RpZ2F0aW9uIHNwYXJraW5nIHByb3Rlc3QnLFxuICAgICAgY29udGV4dDogJ05hdGlvbmFsIGRlYmF0ZSBvdmVyIGNhbXB1cyBpbnF1aXJ5ICYgdHJ1c3RlZSBzY3J1dGlueScsXG4gICAgfSxcbiAgICBkaWFsczoge1xuICAgICAgc3BlYWtlcjogW1xuICAgICAgICB7IGlkOiAnZGVhbicsIGxhYmVsOiAnRGVhbiBvZiBTdHVkZW50IEFmZmFpcnMnLCB0YWc6ICdFVEhPUycgfSxcbiAgICAgICAgeyBpZDogJ2Rvbm9yJywgbGFiZWw6ICdFbmRvd21lbnQgRnVuZCBNYW5hZ2VyJywgdGFnOiAnRklOQU5DRScgfSxcbiAgICAgICAgeyBpZDogJ2NvYWNoJywgbGFiZWw6ICdBdGhsZXRpY3MgRGlyZWN0b3InLCB0YWc6ICdTUE9SVFMnIH0sXG4gICAgICBdLFxuICAgICAgYXVkaWVuY2U6IFtcbiAgICAgICAgeyBpZDogJ3N0dWRlbnRzJywgbGFiZWw6ICdTdXBwb3J0aXZlIFN0dWRlbnRzJywgdGFnOiAnQ0FNUFVTJyB9LFxuICAgICAgICB7IGlkOiAnbGF3bWFrZXJzJywgbGFiZWw6ICdTa2VwdGljYWwgTGF3bWFrZXJzJywgdGFnOiAnVFJVU1RFRVMnIH0sXG4gICAgICAgIHsgaWQ6ICd0b3duaGFsbCcsIGxhYmVsOiAnVW5kZWNpZGVkIFRvd24gSGFsbCcsIHRhZzogJ1BBUkVOVFMnIH0sXG4gICAgICBdLFxuICAgICAgcHVycG9zZTogW1xuICAgICAgICB7IGlkOiAncHJlc3Nfbm9ybXMnLCBsYWJlbDogJ0RlZmVuZCBQcmVzcyAmIEZvcnVtIE5vcm1zJywgdGFnOiAnR09BTCcgfSxcbiAgICAgICAgeyBpZDogJ3N1c3BlbmRfcGFwZXInLCBsYWJlbDogJ1N1c3BlbmQgU3R1ZGVudCBOZXdzcGFwZXInLCB0YWc6ICdCQU4nIH0sXG4gICAgICAgIHsgaWQ6ICdyYWlzZV90dWl0aW9uJywgbGFiZWw6ICdQcm9wb3NlIFR1aXRpb24gSW5jcmVhc2UnLCB0YWc6ICdCVURHRVQnIH0sXG4gICAgICBdLFxuICAgICAgZXhpZ2VuY2U6IFtcbiAgICAgICAgeyBpZDogJ3BhcGVyX2NsYXNoJywgbGFiZWw6ICdFbmRvd21lbnQgSW52ZXN0aWdhdGlvbiBDbGFzaCcsIHRhZzogJ1VSR0VOVCcgfSxcbiAgICAgICAgeyBpZDogJ2dyYWRfZGF0ZScsIGxhYmVsOiAnQ29tbWVuY2VtZW50IERhdGUgVm90ZScsIHRhZzogJ1JPVVRJTkUnIH0sXG4gICAgICAgIHsgaWQ6ICdsaWJyYXJ5X2hvdXJzJywgbGFiZWw6ICdTdW1tZXIgTGlicmFyeSBIb3VycycsIHRhZzogJ01JTk9SJyB9LFxuICAgICAgXSxcbiAgICAgIGNvbnRleHQ6IFtcbiAgICAgICAgeyBpZDogJ2lucXVpcnlfZGViYXRlJywgbGFiZWw6ICdOYXRpb25hbCBDYW1wdXMgSW5xdWlyeSBEZWJhdGUnLCB0YWc6ICdDTElNQVRFJyB9LFxuICAgICAgICB7IGlkOiAnd2ludGVyX2JyZWFrJywgbGFiZWw6ICdRdWlldCBXaW50ZXIgSW50ZXJzZXNzaW9uJywgdGFnOiAnQ0FMTScgfSxcbiAgICAgICAgeyBpZDogJ2FsdW1uaV9nYWxhJywgbGFiZWw6ICdIb21lY29taW5nIEFsdW1uaSBHYWxhJywgdGFnOiAnU09DSUFMJyB9LFxuICAgICAgXSxcbiAgICB9LFxuICAgIGNvcnJlY3REaWFsczoge1xuICAgICAgc3BlYWtlcjogJ2RlYW4nLFxuICAgICAgYXVkaWVuY2U6ICdzdHVkZW50cycsXG4gICAgICBwdXJwb3NlOiAncHJlc3Nfbm9ybXMnLFxuICAgICAgZXhpZ2VuY2U6ICdwYXBlcl9jbGFzaCcsXG4gICAgICBjb250ZXh0OiAnaW5xdWlyeV9kZWJhdGUnLFxuICAgIH0sXG4gICAgcHJpbWFyeUF1ZGllbmNlOiAnc3R1ZGVudHMnLFxuICAgIGF1ZGllbmNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3N0dWRlbnRzJyxcbiAgICAgICAgbmFtZTogJ1N1cHBvcnRpdmUgU3R1ZGVudHMnLFxuICAgICAgICBzaG9ydE5hbWU6ICdTdHVkZW50cycsXG4gICAgICAgIG1vb2Q6ICdQYXNzaW9uYXRlIFx1MDBCNyBXYXRjaGluZyBmb3IgQ2Vuc29yc2hpcCcsXG4gICAgICAgIGNvcmVWYWx1ZXM6ICdFZGl0b3JpYWwgaW5kZXBlbmRlbmNlLCBhdXRoZW50aWMgc3R1ZGVudCB2b2ljZSAmIGZlYXJsZXNzIGlucXVpcnknLFxuICAgICAgICB0b25lQ3VlOiAnTGVhZCB3aXRoIHVueWllbGRpbmcgcHJvdGVjdGlvbiBmb3Igc3R1ZGVudCBqb3VybmFsaXN0cyBhbmQgb3BlbiBkZWJhdGUuJyxcbiAgICAgICAgYWNjZW50SGV4OiAnIzZlZTdhOCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2xhd21ha2VycycsXG4gICAgICAgIG5hbWU6ICdTa2VwdGljYWwgTGF3bWFrZXJzJyxcbiAgICAgICAgc2hvcnROYW1lOiAnVHJ1c3RlZXMgLyBMYXcnLFxuICAgICAgICBtb29kOiAnQ2F1dGlvdXMgXHUwMEI3IFJpc2stQXZlcnNlJyxcbiAgICAgICAgY29yZVZhbHVlczogJ0NoYXJ0ZXIgZ292ZXJuYW5jZSwgbGVnYWwgbGlhYmlsaXR5ICYgaW5zdGl0dXRpb25hbCBzdGFiaWxpdHknLFxuICAgICAgICB0b25lQ3VlOiAnTGVhZCB3aXRoIHVuaXZlcnNpdHkgY2hhcnRlciBwcmVjZWRlbnQgYW5kIGNsZWFyIGpvdXJuYWxpc3RpYyBzdGFuZGFyZHMuJyxcbiAgICAgICAgYWNjZW50SGV4OiAnI2U1Yjg2OScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3Rvd25oYWxsJyxcbiAgICAgICAgbmFtZTogJ1VuZGVjaWRlZCBUb3duIEhhbGwnLFxuICAgICAgICBzaG9ydE5hbWU6ICdGYW1pbGllcyAmIFRvd24nLFxuICAgICAgICBtb29kOiAnQ29uY2VybmVkIFx1MDBCNyBTZWVraW5nIEJhbGFuY2UnLFxuICAgICAgICBjb3JlVmFsdWVzOiAnU2FmZSBsZWFybmluZyBlbnZpcm9ubWVudCwgbXV0dWFsIHJlc3BlY3QgJiBjYWxtIGRpYWxvZ3VlJyxcbiAgICAgICAgdG9uZUN1ZTogJ0xlYWQgd2l0aCBob3cgdmlnb3JvdXMgZGViYXRlIGFuZCBjYW1wdXMgc2FmZXR5IHJlaW5mb3JjZSBvbmUgYW5vdGhlci4nLFxuICAgICAgICBhY2NlbnRIZXg6ICcjN2ZiM2ZmJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBvcGVuaW5nczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2NhX29wZW5fc3R1JyxcbiAgICAgICAgdGl0bGU6ICdUaGUgUHJlc3MgU3RheXMgRnJlZScsXG4gICAgICAgIGV4Y2VycHQ6XG4gICAgICAgICAgJ1wiQSB1bml2ZXJzaXR5IHRoYXQgZWRpdHMgaXRzIHN0dWRlbnQgbmV3c3BhcGVyIGVkaXRzIGl0cyBvd24gY29uc2NpZW5jZVx1MjAxNHRoZSBBbGRlcmJyb29rIExlZGdlciBwcmludHMgdG9uaWdodCB3aXRob3V0IHByaW9yIHJldmlldy5cIicsXG4gICAgICAgIGFwcGVhbDogJ0V0aG9zIFx1MDBCNyBDb3VyYWdlb3VzIFByaW5jaXBsZScsXG4gICAgICAgIGJlc3RGb3I6ICdzdHVkZW50cycsXG4gICAgICAgIGZlZWRiYWNrSGl0OiAnSW5zdGFudGx5IHdpbnMgc3R1ZGVudCB0cnVzdCBieSBwbGFjaW5nIGVkaXRvcmlhbCBpbmRlcGVuZGVuY2UgZnJvbnQgYW5kIGNlbnRlci4nLFxuICAgICAgICBmZWVkYmFja01pc3M6ICdNYXkgc291bmQgdG9vIGRlZmlhbnQgdG8gcmlzay1hdmVyc2UgdHJ1c3RlZXMgb3Igd29ycmllZCBsb2NhbCBmYW1pbGllcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjYV9vcGVuX2xhdycsXG4gICAgICAgIHRpdGxlOiAnVGhlIDE5NjggQ2hhcnRlciBDb21wYWN0JyxcbiAgICAgICAgZXhjZXJwdDpcbiAgICAgICAgICAnXCJPdXIgZm91bmRpbmcgY2hhcnRlciBoYXMgZ292ZXJuZWQgdmlnb3JvdXMgY2FtcHVzIHJlcG9ydGluZyBmb3IgNTggeWVhcnNcdTIwMTRjbGVhciByaWdodC1vZi1yZXBseSBydWxlcyBwcm90ZWN0IGJvdGggc3BlZWNoIGFuZCBzdGV3YXJkc2hpcC5cIicsXG4gICAgICAgIGFwcGVhbDogJ0xvZ29zIFx1MDBCNyBJbnN0aXR1dGlvbmFsIFByZWNlZGVudCcsXG4gICAgICAgIGJlc3RGb3I6ICdsYXdtYWtlcnMnLFxuICAgICAgICBzZWNvbmRhcnlGb3I6ICd0b3duaGFsbCcsXG4gICAgICAgIGZlZWRiYWNrSGl0OiAnQW5jaG9ycyBmcmVlIHNwZWVjaCBpbiBiaW5kaW5nIGNoYXJ0ZXIgcHJlY2VkZW50IHRoYXQgdHJ1c3RlZXMgcmVzcGVjdC4nLFxuICAgICAgICBmZWVkYmFja01pc3M6ICdTdHVkZW50cyB3b3JyeSBjaGFydGVyIHRhbGsgaXMgYSBwb2xpdGUgcHJlbHVkZSB0byBidXJlYXVjcmF0aWMgcmVzdHJpY3Rpb25zLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NhX29wZW5fdG93bicsXG4gICAgICAgIHRpdGxlOiAnRGViYXRlIFdpdGhvdXQgRGlzcnVwdGlvbicsXG4gICAgICAgIGV4Y2VycHQ6XG4gICAgICAgICAgJ1wiRXZlcnkgZmFtaWx5IGhlcmUgd2FudHMgdHdvIHRoaW5ncyBhdCBvbmNlOiBzdHVkZW50cyBib2xkIGVub3VnaCB0byBhc2sgaGFyZCBxdWVzdGlvbnMsIGFuZCBhIGhhbGwgd2hlcmUgZXZlcnkgbmVpZ2hib3IgaXMgaGVhcmQgc2FmZWx5LlwiJyxcbiAgICAgICAgYXBwZWFsOiAnUGF0aG9zIFx1MDBCNyBTaGFyZWQgQmFsYW5jZScsXG4gICAgICAgIGJlc3RGb3I6ICd0b3duaGFsbCcsXG4gICAgICAgIHNlY29uZGFyeUZvcjogJ3N0dWRlbnRzJyxcbiAgICAgICAgZmVlZGJhY2tIaXQ6ICdCcmlkZ2VzIHdvcnJpZWQgZmFtaWxpZXMgYW5kIGxvY2FsIHJlc2lkZW50cyB3aXRoIGNhbG0sIGluY2x1c2l2ZSBmcmFtaW5nLicsXG4gICAgICAgIGZlZWRiYWNrTWlzczogJ1RydXN0ZWVzIHdhbnQgZ292ZXJuYW5jZSBzcGVjaWZpY3M7IHN0dWRlbnQgZWRpdG9ycyB3YW50IGFuIGV4cGxpY2l0IG5vLWNlbnNvcnNoaXAgcGxlZGdlLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgZXZpZGVuY2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2FfZXZfY2hhcnRlcicsXG4gICAgICAgIHRpdGxlOiAnU2lnbmVkIE5vLVByaW9yLVJldmlldyBQbGVkZ2UnLFxuICAgICAgICBleGNlcnB0OlxuICAgICAgICAgICdSZWFkIGFsb3VkIHRoZSBjby1zaWduZWQgRmFjdWx0eS1TdHVkZW50IFByZXNzIFNoaWVsZCBndWFyYW50ZWVpbmcgaW5kZXBlbmRlbnQgcHJpbnRpbmcgYW5kIGFuIG9wZW4gUSZBIG9uIGVuZG93bWVudCB0cmFuc3BhcmVuY3kuJyxcbiAgICAgICAgYXBwZWFsOiAnUHJvb2YgXHUwMEI3IENvbmNyZXRlIEd1YXJhbnRlZScsXG4gICAgICAgIGJlc3RGb3I6ICdzdHVkZW50cycsXG4gICAgICAgIGZlZWRiYWNrSGl0OiAnRGVsaXZlcnMgYW4gZW5mb3JjZWFibGUgcHJvdGVjdGlvbiBzdHVkZW50cyBjYW4gaG9sZCB1cCBpbW1lZGlhdGVseS4nLFxuICAgICAgICBmZWVkYmFja01pc3M6ICdEb2VzIG5vdCBhZGRyZXNzIGxlZ2FsIG9yIGdvdmVybmFuY2UgY29tcGxpYW5jZSBmb3IgdGhlIGJvYXJkLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NhX2V2X3ByZWNlZGVudCcsXG4gICAgICAgIHRpdGxlOiAnUGVlciBVbml2ZXJzaXR5IEdvdmVybmFuY2UgUmV2aWV3JyxcbiAgICAgICAgZXhjZXJwdDpcbiAgICAgICAgICAnQ2l0ZSBmaXZlIGFjY3JlZGl0ZWQgcGVlciBjaGFydGVycyBwcm92aW5nIGluZGVwZW5kZW50IHN0dWRlbnQgcHJlc3MgcGFpcmVkIHdpdGggc3RhbmRhcmQgZmFjdC1jaGVjayBieWxhd3MgcmVkdWNlcyBsaXRpZ2F0aW9uIHJpc2suJyxcbiAgICAgICAgYXBwZWFsOiAnUHJvb2YgXHUwMEI3IENvbXBhcmF0aXZlIFByZWNlZGVudCcsXG4gICAgICAgIGJlc3RGb3I6ICdsYXdtYWtlcnMnLFxuICAgICAgICBmZWVkYmFja0hpdDogJ1BlcnN1YWRlcyBza2VwdGljYWwgdHJ1c3RlZXMgd2l0aCBwZWVyLXJldmlld2VkIGdvdmVybmFuY2Ugb3V0Y29tZXMuJyxcbiAgICAgICAgZmVlZGJhY2tNaXNzOiAnRmVlbHMgb3Zlcmx5IGxlZ2FsaXN0aWMgdG8gcGFzc2lvbmF0ZSBzdHVkZW50IGpvdXJuYWxpc3RzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NhX2V2X2ZvcnVtJyxcbiAgICAgICAgdGl0bGU6ICdNb2RlcmF0ZWQgVG93bi1Hb3duIEZvcnVtIFBsYW4nLFxuICAgICAgICBleGNlcnB0OlxuICAgICAgICAgICdPdXRsaW5lIHRoZSBiaS13ZWVrbHkgbW9kZXJhdGVkIGZvcnVtIGZvcm1hdCBwYWlyaW5nIHN0dWRlbnQgZWRpdG9ycywgZmFjdWx0eSwgYW5kIHJlc2lkZW50cyB3aXRoIGVxdWFsIGZsb29yIHRpbWUuJyxcbiAgICAgICAgYXBwZWFsOiAnUHJvb2YgXHUwMEI3IENpdmljIFN0cnVjdHVyZScsXG4gICAgICAgIGJlc3RGb3I6ICd0b3duaGFsbCcsXG4gICAgICAgIHNlY29uZGFyeUZvcjogJ2xhd21ha2VycycsXG4gICAgICAgIGZlZWRiYWNrSGl0OiAnU2hvd3MgZmFtaWxpZXMgYSBjb25zdHJ1Y3RpdmUsIHBlYWNlZnVsIGNoYW5uZWwgZm9yIGhhcmQgY29udmVyc2F0aW9ucy4nLFxuICAgICAgICBmZWVkYmFja01pc3M6ICdTdHVkZW50IGVkaXRvcnMgc3RpbGwgd2FudCBhbiBleHBsaWNpdCBndWFyYW50ZWUgYWdhaW5zdCBwcmlvciByZXN0cmFpbnQuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBkaXNydXB0aW9uOiB7XG4gICAgICBraW5kOiAnbmV3c19mbGFzaCcsXG4gICAgICBoZWFkbGluZTogJ0JSRUFLSU5HIFdJUkU6IFRSVVNURUUgQ09NTUlUVEVFIExJVkUnLFxuICAgICAgc291cmNlOiAnSElHSEVSIEVEIERFU0snLFxuICAgICAgZGV0YWlsOlxuICAgICAgICAnVGhlIFN0YXRlIE92ZXJzaWdodCBDb21taXR0ZWUganVzdCBqb2luZWQgdGhlIGxpdmVzdHJlYW0hIFNrZXB0aWNhbCBMYXdtYWtlcnMgJiBUcnVzdGVlcyBub3cgZG9taW5hdGUgdGhlIHJvb21cdTIwMTRyZWNhbGlicmF0ZSB5b3VyIE9wZW5pbmcgJiBFdmlkZW5jZSBmb3IgTGF3bWFrZXJzIScsXG4gICAgICBmb3JjZWRBdWRpZW5jZTogJ2xhd21ha2VycycsXG4gICAgICB0aW1lTGltaXRTZWM6IDIwLFxuICAgIH0sXG4gICAgaGVja2xlclF1b3Rlczoge1xuICAgICAgc3R1ZGVudHM6ICdcIk5vIHByaW9yIHJldmlldyEgTGV0IHRoZSBzdHVkZW50IHByZXNzIHByaW50IVwiJyxcbiAgICAgIGxhd21ha2VyczogJ1wiV2hlcmUgYXJlIHRoZSBjaGFydGVyIHNhZmVndWFyZHMgYW5kIGdvdmVybmFuY2Ugc3RhbmRhcmRzPyFcIicsXG4gICAgICB0b3duaGFsbDogJ1wiSG93IGRvIHlvdSBrZWVwIGNhbXB1cyBmb3J1bXMgcmVzcGVjdGZ1bCBhbmQgc2FmZSBmb3IgZXZlcnlvbmU/IVwiJyxcbiAgICAgIGRvY2t3b3JrZXJzOiAnXCJBbnN3ZXIgdGhlIGhhbGwhXCInLFxuICAgIH0sXG4gICAgZWRpdG9yaWFsQ3JpdGlxdWVzOiB7XG4gICAgICBzdHVkZW50czogJ0FMREVSQlJPT0sgTEVER0VSOiBcIkRlYW4gSGVkZ2VzIG9uIFByZXNzIEZyZWVkb20gQmVmb3JlIFBhY2tlZCBTdHVkZW50IEhhbGxcIicsXG4gICAgICBsYXdtYWtlcnM6ICdUUlVTVEVFIEJSSUVGOiBcIkZvcnVtIEFkZHJlc3MgTGFja3MgQ2hhcnRlciBQcmVjZWRlbnQgYW5kIEdvdmVybmFuY2UgQ2xhcml0eVwiJyxcbiAgICAgIHRvd25oYWxsOiAnVkFMTEVZIE9CU0VSVkVSOiBcIlBhcmVudHMgU3RpbGwgQXNraW5nIEhvdyBDYW1wdXMgRGViYXRlcyBTdGF5IENpdmlsXCInLFxuICAgICAgZG9ja3dvcmtlcnM6ICdORVdTIFdJUkU6IFwiTWVzc2FnZSBNaXNzZWQgVGFyZ2V0XCInLFxuICAgIH0sXG4gICAgb3ZhdGlvblF1b3RlOlxuICAgICAgJ0FDQURFTUlDIENIUk9OSUNMRTogXCJBIHRleHRib29rIGRlbW9uc3RyYXRpb24gb2Yga2Fpcm9zXHUyMDE0ZGVmZW5kZWQgZnJlZSBpbnF1aXJ5IHdoaWxlIGdyb3VuZGluZyBldmVyeSBwbGVkZ2UgaW4gY2hhcnRlciBwcmVjZWRlbnQuXCInLFxuICB9LFxuXG4gIHtcbiAgICBpZDogJ2NvYXN0YWwtZmxvb2QnLFxuICAgIHRpZXI6IDIsXG4gICAgdGl0bGU6ICdUaGUgQ29hc3RhbCBGbG9vZCBSZWNvdmVyeScsXG4gICAgc3VidGl0bGU6ICdCYXl2aWV3IFNlYXdhbGwgJiBSZWxpZWYgQXBwcm9wcmlhdGlvbicsXG4gICAgZGF0ZWxpbmU6ICdCQVlWSUVXIENBUElUT0wgXHUwMEI3IE9DVCAwMyBcdTAwQjcgMTA6MDAnLFxuICAgIGJyaWVmaW5nRXhjZXJwdDpcbiAgICAgICdGb3J0eS1laWdodCBob3VycyBhZnRlciBTdG9ybSBNYXJpcyBvdmVydG9wcGVkIHRoZSAxOTc0IEJheXZpZXcgbGV2ZWUsIFJlZ2lvbmFsIEVtZXJnZW5jeSBEaXJlY3RvciBTYW11ZWwgQ2hlbiB0ZXN0aWZpZXMgYmVmb3JlIHNrZXB0aWNhbCBzdGF0ZSBsYXdtYWtlcnMuIFdpdGggdGhyZWUgY29hc3RhbCB3YXJkcyBzdGlsbCB1bmRlciBwdW1wLW91dCBvcmRlcnMgYW5kIGEgY29udGVudGlvdXMgaW5mcmFzdHJ1Y3R1cmUgYnVkZ2V0IGR1ZSBGcmlkYXksIGhlIG11c3QgcGFzcyB0aGUgUmVzaWxpZW50IFNlYXdhbGwgJiBSYXBpZCBSZWxpZWYgQm9uZC4nLFxuICAgIGNsdWVzOiB7XG4gICAgICBzcGVha2VyOiAnRGlyZWN0b3IgU2FtdWVsIENoZW4gXHUyMDE0IHJlZ2lvbmFsIGVtZXJnZW5jeSBlbmdpbmVlcicsXG4gICAgICBhdWRpZW5jZTogJ1NrZXB0aWNhbCBsYXdtYWtlcnMgZ3VhcmRpbmcgYSB0aWdodCBpbmZyYXN0cnVjdHVyZSBidWRnZXQnLFxuICAgICAgcHVycG9zZTogJ1Bhc3MgdGhlIFJlc2lsaWVudCBTZWF3YWxsICYgUmFwaWQgUmVsaWVmIEJvbmQnLFxuICAgICAgZXhpZ2VuY2U6ICdTdG9ybSBNYXJpcyBicmVhY2hlZCB0aGUgMTk3NCBsZXZlZSA0OCBob3VycyBhZ28nLFxuICAgICAgY29udGV4dDogJ0NvbnRlbnRpb3VzIHN0YXRlIGJ1ZGdldCBkZWFkbGluZSBhcHByb2FjaGluZyBGcmlkYXknLFxuICAgIH0sXG4gICAgZGlhbHM6IHtcbiAgICAgIHNwZWFrZXI6IFtcbiAgICAgICAgeyBpZDogJ2RpcmVjdG9yJywgbGFiZWw6ICdFbWVyZ2VuY3kgRGlyZWN0b3InLCB0YWc6ICdFVEhPUycgfSxcbiAgICAgICAgeyBpZDogJ3JlYWx0b3InLCBsYWJlbDogJ1Jlc29ydCBEZXZlbG9wZXInLCB0YWc6ICdQUklWQVRFJyB9LFxuICAgICAgICB7IGlkOiAnbWV0ZW9yb2xvZ2lzdCcsIGxhYmVsOiAnVFYgV2VhdGhlciBIb3N0JywgdGFnOiAnTUVESUEnIH0sXG4gICAgICBdLFxuICAgICAgYXVkaWVuY2U6IFtcbiAgICAgICAgeyBpZDogJ2xhd21ha2VycycsIGxhYmVsOiAnU2tlcHRpY2FsIExhd21ha2VycycsIHRhZzogJ0ZJU0NBTCcgfSxcbiAgICAgICAgeyBpZDogJ3Rvd25oYWxsJywgbGFiZWw6ICdVbmRlY2lkZWQgVG93biBIYWxsJywgdGFnOiAnUkVTSURFTlRTJyB9LFxuICAgICAgICB7IGlkOiAnc3R1ZGVudHMnLCBsYWJlbDogJ1N1cHBvcnRpdmUgU3R1ZGVudHMnLCB0YWc6ICdDT1JQUycgfSxcbiAgICAgIF0sXG4gICAgICBwdXJwb3NlOiBbXG4gICAgICAgIHsgaWQ6ICdwYXNzX2JvbmQnLCBsYWJlbDogJ1Bhc3MgU2Vhd2FsbCAmIFJlbGllZiBCb25kJywgdGFnOiAnR09BTCcgfSxcbiAgICAgICAgeyBpZDogJ3JlbG9jYXRlX2NpdHknLCBsYWJlbDogJ0FiYW5kb24gQ29hc3RhbCBEaXN0cmljdCcsIHRhZzogJ0VYVFJFTUUnIH0sXG4gICAgICAgIHsgaWQ6ICdjdXRfcGFya3MnLCBsYWJlbDogJ0Nsb3NlIFJlZ2lvbmFsIFBhcmtzJywgdGFnOiAnVU5SRUxBVEVEJyB9LFxuICAgICAgXSxcbiAgICAgIGV4aWdlbmNlOiBbXG4gICAgICAgIHsgaWQ6ICdsZXZlZV9icmVhY2gnLCBsYWJlbDogJzQ4aCBQb3N0LVN0b3JtIExldmVlIEJyZWFjaCcsIHRhZzogJ1VSR0VOVCcgfSxcbiAgICAgICAgeyBpZDogJ2NlbnN1c191cGRhdGUnLCBsYWJlbDogJ0RlY2VubmlhbCBDZW5zdXMgRmlsaW5nJywgdGFnOiAnUk9VVElORScgfSxcbiAgICAgICAgeyBpZDogJ2ZlcnJ5X3BhaW50JywgbGFiZWw6ICdGZXJyeSBQaWVyIFJlcGFpbnRpbmcnLCB0YWc6ICdNSU5PUicgfSxcbiAgICAgIF0sXG4gICAgICBjb250ZXh0OiBbXG4gICAgICAgIHsgaWQ6ICdmcmlkYXlfYnVkZ2V0JywgbGFiZWw6ICdUaWdodCBGcmlkYXkgQnVkZ2V0IFZvdGUnLCB0YWc6ICdDTElNQVRFJyB9LFxuICAgICAgICB7IGlkOiAnc3VycGx1c195ZWFyJywgbGFiZWw6ICdSZWNvcmQgUmV2ZW51ZSBTdXJwbHVzJywgdGFnOiAnQk9PTScgfSxcbiAgICAgICAgeyBpZDogJ2RyeV9zdW1tZXInLCBsYWJlbDogJ0NhbG0gRHJ5IFNlYXNvbicsIHRhZzogJ0NBTE0nIH0sXG4gICAgICBdLFxuICAgIH0sXG4gICAgY29ycmVjdERpYWxzOiB7XG4gICAgICBzcGVha2VyOiAnZGlyZWN0b3InLFxuICAgICAgYXVkaWVuY2U6ICdsYXdtYWtlcnMnLFxuICAgICAgcHVycG9zZTogJ3Bhc3NfYm9uZCcsXG4gICAgICBleGlnZW5jZTogJ2xldmVlX2JyZWFjaCcsXG4gICAgICBjb250ZXh0OiAnZnJpZGF5X2J1ZGdldCcsXG4gICAgfSxcbiAgICBwcmltYXJ5QXVkaWVuY2U6ICdsYXdtYWtlcnMnLFxuICAgIGF1ZGllbmNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2xhd21ha2VycycsXG4gICAgICAgIG5hbWU6ICdTa2VwdGljYWwgTGF3bWFrZXJzJyxcbiAgICAgICAgc2hvcnROYW1lOiAnTGF3bWFrZXJzJyxcbiAgICAgICAgbW9vZDogJ0Zpc2NhbGx5IEd1YXJkZWQgXHUwMEI3IEZhY3QtRHJpdmVuJyxcbiAgICAgICAgY29yZVZhbHVlczogJ0Nvc3QtYmVuZWZpdCBST0ksIHBoYXNlZCBvdmVyc2lnaHQgJiBwcmV2ZW50aW5nIHJlcGVhdCBkaXNhc3RlciBiaWxscycsXG4gICAgICAgIHRvbmVDdWU6ICdMZWFkIHdpdGggcHJldmVudGF0aXZlIHNhdmluZ3MgdmVyc3VzIHJlcGVhdGVkIGVtZXJnZW5jeSBwYXlvdXRzLicsXG4gICAgICAgIGFjY2VudEhleDogJyNlNWI4NjknLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0b3duaGFsbCcsXG4gICAgICAgIG5hbWU6ICdVbmRlY2lkZWQgVG93biBIYWxsJyxcbiAgICAgICAgc2hvcnROYW1lOiAnUmVzaWRlbnRzJyxcbiAgICAgICAgbW9vZDogJ1NoYWtlbiBcdTAwQjcgU2Vla2luZyBTZWN1cml0eScsXG4gICAgICAgIGNvcmVWYWx1ZXM6ICdIb21lIHByb3RlY3Rpb24sIHJhcGlkIHB1bXAtb3V0IHJlbGllZiAmIG5laWdoYm9yaG9vZCBwZXJtYW5lbmNlJyxcbiAgICAgICAgdG9uZUN1ZTogJ0xlYWQgd2l0aCBpbW1lZGlhdGUgbmVpZ2hib3Job29kIHJlY292ZXJ5IGFuZCBsYXN0aW5nIGhvbWUgc2FmZXR5LicsXG4gICAgICAgIGFjY2VudEhleDogJyM3ZmIzZmYnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzdHVkZW50cycsXG4gICAgICAgIG5hbWU6ICdTdXBwb3J0aXZlIFN0dWRlbnRzJyxcbiAgICAgICAgc2hvcnROYW1lOiAnWW91dGggQ29ycHMnLFxuICAgICAgICBtb29kOiAnRHJpdmVuIFx1MDBCNyBGdXR1cmUtRm9jdXNlZCcsXG4gICAgICAgIGNvcmVWYWx1ZXM6ICdFY29sb2dpY2FsIHdldGxhbmQgYnVmZmVycywgbW9kZXJuIGVuZ2luZWVyaW5nICYgY2l2aWMgc2VydmljZScsXG4gICAgICAgIHRvbmVDdWU6ICdMZWFkIHdpdGggbGl2aW5nLXNob3JlbGluZSBzY2llbmNlIGFuZCBuZXh0LWdlbmVyYXRpb24gcmVzaWxpZW5jZS4nLFxuICAgICAgICBhY2NlbnRIZXg6ICcjNmVlN2E4JyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBvcGVuaW5nczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2NmX29wZW5fbGF3JyxcbiAgICAgICAgdGl0bGU6ICdTaXggRG9sbGFycyBTYXZlZCBQZXIgRG9sbGFyJyxcbiAgICAgICAgZXhjZXJwdDpcbiAgICAgICAgICAnXCJFdmVyeSBkb2xsYXIgaW52ZXN0ZWQgaW4gdGhlIG1vZHVsYXIgc2Vhd2FsbCBzYXZlcyBzaXggaW4gcmVwZWF0IGZlZGVyYWwgZmxvb2QgcGF5b3V0c1x1MjAxNHJlYnVpbGRpbmcgdGhlIDE5NzQgd2FsbCBpcyB0aGUgZmlzY2FsbHkgcmVja2xlc3MgY2hvaWNlLlwiJyxcbiAgICAgICAgYXBwZWFsOiAnTG9nb3MgXHUwMEI3IFByZXZlbnRhdGl2ZSBST0knLFxuICAgICAgICBiZXN0Rm9yOiAnbGF3bWFrZXJzJyxcbiAgICAgICAgZmVlZGJhY2tIaXQ6ICdSZWZyYW1lcyB0aGUgYm9uZCBhcyBmaXNjYWwgcHJ1ZGVuY2VcdTIwMTRleGFjdCBtYXRjaCBmb3Igc2tlcHRpY2FsIGxhd21ha2Vycy4nLFxuICAgICAgICBmZWVkYmFja01pc3M6ICdTb3VuZHMgZGV0YWNoZWQgdG8gZmxvb2RlZCBmYW1pbGllcyBvciBlY29sb2dpY2FsIHZvbHVudGVlcnMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2Zfb3Blbl90b3duJyxcbiAgICAgICAgdGl0bGU6ICdLZWVwaW5nIEJheXZpZXcgSG9tZScsXG4gICAgICAgIGV4Y2VycHQ6XG4gICAgICAgICAgJ1wiVGhyZWUgaHVuZHJlZCBmYW1pbGllcyBhcmUgc3dlZXBpbmcgc2lsdCBmcm9tIHRoZWlyIHBvcmNoZXMgdG9kYXlcdTIwMTR0aGlzIGJpbGwgZ3VhcmFudGVlcyBwdW1wcyB0b25pZ2h0IGFuZCBhIGRyeSBzaG9yZWxpbmUgZm9yIHRoZWlyIGNoaWxkcmVuLlwiJyxcbiAgICAgICAgYXBwZWFsOiAnUGF0aG9zIFx1MDBCNyBIb21lICYgU2VjdXJpdHknLFxuICAgICAgICBiZXN0Rm9yOiAndG93bmhhbGwnLFxuICAgICAgICBmZWVkYmFja0hpdDogJ1NwZWFrcyBkaXJlY3RseSB0byBkaXNwbGFjZWQgcmVzaWRlbnRzXHUyMDE5IGRlZXBlc3QgbmVlZCBmb3IgaW1tZWRpYXRlIHJlbGllZiBhbmQgc3RhYmlsaXR5LicsXG4gICAgICAgIGZlZWRiYWNrTWlzczogJ0J1ZGdldCBjb21taXR0ZWUgY2hhaXJzIGRlbWFuZCBoYXJkIFJPSSBiZWZvcmUgZnVuZGluZy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjZl9vcGVuX3N0dScsXG4gICAgICAgIHRpdGxlOiAnTGl2aW5nIFNob3JlbGluZSBGdXR1cmUnLFxuICAgICAgICBleGNlcnB0OlxuICAgICAgICAgICdcIldlIGNhbiBwb3VyIGJyaXR0bGUgY29uY3JldGUgYWdhaW4sIG9yIGJ1aWxkIGEgbGl2aW5nLW1hcnNoIHNlYXdhbGwgZW5naW5lZXJlZCBieSBvdXIgY29hc3RhbCBjb3JwcyB0byBvdXRsYXN0IHRoZSBuZXh0IGNlbnR1cnkuXCInLFxuICAgICAgICBhcHBlYWw6ICdFdGhvcyBcdTAwQjcgRWNvbG9naWNhbCBWaXNpb24nLFxuICAgICAgICBiZXN0Rm9yOiAnc3R1ZGVudHMnLFxuICAgICAgICBzZWNvbmRhcnlGb3I6ICd0b3duaGFsbCcsXG4gICAgICAgIGZlZWRiYWNrSGl0OiAnRW5lcmdpemVzIHlvdXRoIHJlc2lsaWVuY2Ugdm9sdW50ZWVycyB3aXRoIGJvbGQgbW9kZXJuIGVuZ2luZWVyaW5nLicsXG4gICAgICAgIGZlZWRiYWNrTWlzczogJ0Zpc2NhbCBoYXdrcyBxdWVzdGlvbiB1bnRlc3RlZCBncmVlbi1ib25kIHRpbWVsaW5lcyB3aXRob3V0IGNvc3QgdGFibGVzLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgZXZpZGVuY2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2ZfZXZfcm9pJyxcbiAgICAgICAgdGl0bGU6ICcxMC1ZZWFyIEFjdHVhcmlhbCBMb3NzIFRhYmxlJyxcbiAgICAgICAgZXhjZXJwdDpcbiAgICAgICAgICAnU3VibWl0IHRoZSBub25wYXJ0aXNhbiBUcmVhc3VyeSBtb2RlbCBzaG93aW5nICQ0MTBNIGluIGF2b2lkZWQgc3Rvcm0gZGFtYWdlIHdpdGggbWlsZXN0b25lLWdhdGVkIGNvbnRyYWN0b3IgZGlzYnVyc2VtZW50cy4nLFxuICAgICAgICBhcHBlYWw6ICdQcm9vZiBcdTAwQjcgQWN0dWFyaWFsIFJPSScsXG4gICAgICAgIGJlc3RGb3I6ICdsYXdtYWtlcnMnLFxuICAgICAgICBmZWVkYmFja0hpdDogJ0Nsb3NlcyB0aGUgZGVhbCB3aXRoIG5vbnBhcnRpc2FuIG51bWJlcnMgYW5kIG1pbGVzdG9uZSBzcGVuZGluZyBjb250cm9scy4nLFxuICAgICAgICBmZWVkYmFja01pc3M6ICdGZWVscyBhYnN0cmFjdCB0byBob21lb3duZXJzIHdhaXRpbmcgb24gcHVtcCB0cnVja3MgYW5kIHNhbmRiYWdzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NmX2V2X3dhcmQnLFxuICAgICAgICB0aXRsZTogJzQ4LUhvdXIgV2FyZCBSZWxpZWYgU2NoZWR1bGUnLFxuICAgICAgICBleGNlcnB0OlxuICAgICAgICAgICdNYXAgdGhlIDE4IG1vYmlsZSBwdW1wIHN0YXRpb25zIGFuZCByYXBpZCBob21lLWVsZXZhdGlvbiBncmFudHMgcHJpb3JpdGl6ZWQgYnkgZmxvb2QtZGVwdGggc3VydmV5LicsXG4gICAgICAgIGFwcGVhbDogJ1Byb29mIFx1MDBCNyBOZWlnaGJvcmhvb2QgUmVsaWVmJyxcbiAgICAgICAgYmVzdEZvcjogJ3Rvd25oYWxsJyxcbiAgICAgICAgZmVlZGJhY2tIaXQ6ICdSZWFzc3VyZXMgcmVzaWRlbnRzIHdpdGggY29uY3JldGUsIHN0cmVldC1sZXZlbCByZWNvdmVyeSBsb2dpc3RpY3MuJyxcbiAgICAgICAgZmVlZGJhY2tNaXNzOiAnTGF3bWFrZXJzIHN0aWxsIGFzayBob3cgdGhlIGxvbmctdGVybSBib25kIGF2b2lkcyBjb3N0IG92ZXJydW5zLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NmX2V2X21hcnNoJyxcbiAgICAgICAgdGl0bGU6ICdIeWRyb2xvZ3kgTGFiIFJlZWYgU3R1ZHknLFxuICAgICAgICBleGNlcnB0OlxuICAgICAgICAgICdQcmVzZW50IHRoZSBjb2FzdGFsIGxhYiBzaW11bGF0aW9uIHNob3dpbmcgdGVycmFjZWQgb3lzdGVyIHJlZWZzIGN1dCB3YXZlIGVuZXJneSBieSA0NCUgYWxvbmdzaWRlIHN0dWRlbnQgcmVzdG9yYXRpb24gdGVhbXMuJyxcbiAgICAgICAgYXBwZWFsOiAnUHJvb2YgXHUwMEI3IFNjaWVudGlmaWMgTW9kZWwnLFxuICAgICAgICBiZXN0Rm9yOiAnc3R1ZGVudHMnLFxuICAgICAgICBzZWNvbmRhcnlGb3I6ICdsYXdtYWtlcnMnLFxuICAgICAgICBmZWVkYmFja0hpdDogJ0JhY2tzIGVjb2xvZ2ljYWwgcmVzaWxpZW5jZSB3aXRoIHBlZXItcmV2aWV3ZWQgd2F2ZS1hdHRlbnVhdGlvbiBkYXRhLicsXG4gICAgICAgIGZlZWRiYWNrTWlzczogJ0hvbWVvd25lcnMgc3RpbGwgbmVlZCBpbW1lZGlhdGUgZHJhaW5hZ2UgYW5kIGhvdXNlaG9sZCB0aW1lbGluZXMuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBkaXNydXB0aW9uOiB7XG4gICAgICBraW5kOiAncml2YWxfY2hhbGxlbmdlcicsXG4gICAgICBoZWFkbGluZTogJ1JJVkFMIENIQUxMRU5HRVI6IElOR1JJRCBTT0xJUycsXG4gICAgICBzb3VyY2U6ICdQUklNRVRJTUUgQ1JJVElRVUUnLFxuICAgICAgZGV0YWlsOlxuICAgICAgICAnVmV0ZXJhbiBjb21tZW50YXRvciBJbmdyaWQgU29saXMgYWlyZWQgbGl2ZSBmb290YWdlIGZyb20gZmxvb2RlZCBPYWsgV2FyZCwgdHVybmluZyB0aGUgZ2FsbGVyeSBpbnRvIGFuIFVuZGVjaWRlZCBUb3duIEhhbGwgb2YgYW54aW91cyByZXNpZGVudHMuIFJlY2FsaWJyYXRlIGZvciBSZXNpZGVudHMhJyxcbiAgICAgIGZvcmNlZEF1ZGllbmNlOiAndG93bmhhbGwnLFxuICAgICAgdGltZUxpbWl0U2VjOiAyMCxcbiAgICB9LFxuICAgIGhlY2tsZXJRdW90ZXM6IHtcbiAgICAgIGxhd21ha2VyczogJ1wiV2hlcmUgaXMgdGhlIFRyZWFzdXJ5XHUyMDE5cyAxMC15ZWFyIGNvc3QtYmVuZWZpdCBicmVha2Rvd24/IVwiJyxcbiAgICAgIHRvd25oYWxsOiAnXCJPdXIgYmFzZW1lbnRzIGFyZSBzdGlsbCB1bmRlcndhdGVyXHUyMDE0d2hlcmUgYXJlIHRoZSBwdW1wIGNyZXdzPyFcIicsXG4gICAgICBzdHVkZW50czogJ1wiRG9uXHUyMDE5dCBqdXN0IHBvdXIgb2xkIGNvbmNyZXRlXHUyMDE0dXNlIGxpdmluZy1zaG9yZWxpbmUgc2NpZW5jZSFcIicsXG4gICAgICBkb2Nrd29ya2VyczogJ1wiU3BlYWsgcGxhaW5seSFcIicsXG4gICAgfSxcbiAgICBlZGl0b3JpYWxDcml0aXF1ZXM6IHtcbiAgICAgIGxhd21ha2VyczogJ0NBUElUT0wgUkVDT1JEOiBcIkVtZXJnZW5jeSBDaGllZiBGYWlscyB0byBQcm92ZSBCb25kIFJPSSB0byBCdWRnZXQgSGF3a3NcIicsXG4gICAgICB0b3duaGFsbDogJ0JBWVZJRVcgSEVSQUxEOiBcIkZsb29kZWQgUmVzaWRlbnRzIEhlYXIgQnVkZ2V0IEphcmdvbiBJbnN0ZWFkIG9mIFJlc2N1ZSBQbGFuXCInLFxuICAgICAgc3R1ZGVudHM6ICdDT0FTVEFMIFNDSUVOQ0U6IFwiUmVjb3ZlcnkgUGl0Y2ggTWlzc2VzIE1vZGVybiBFY29sb2dpY2FsIFJlc2lsaWVuY2VcIicsXG4gICAgICBkb2Nrd29ya2VyczogJ1dJUkU6IFwiT2ZmLVRhcmdldCBBZGRyZXNzXCInLFxuICAgIH0sXG4gICAgb3ZhdGlvblF1b3RlOlxuICAgICAgJ0NBUElUT0wgRElTUEFUQ0g6IFwiQSBjb21tYW5kaW5nIHBpdm90XHUyMDE0cGFpcmVkIGhhcmQgc3Rvcm0gcmVsaWVmIHdpdGggYWlydGlnaHQgY3JlZGliaWxpdHkuIFVuYW5pbW91cyBjb21taXR0ZWUgYXBwbGF1c2UuXCInLFxuICB9LFxuXG4gIHtcbiAgICBpZDogJ29yYml0YWwtY2hhcnRlcicsXG4gICAgdGllcjogMyxcbiAgICBibHVlcHJpbnRVbmxvY2tPdmF0aW9uczogMSxcbiAgICB0aXRsZTogJ1RoZSBPcmJpdGFsIFRyYW5zaXQgQ2hhcnRlcicsXG4gICAgc3VidGl0bGU6ICdIaWdoLVRpZXIgQmx1ZXByaW50IFx1MDBCNyBDaXZpYyBSZWxheSBTdW1taXQnLFxuICAgIGRhdGVsaW5lOiAnR0VORVZBIEhBTEwgXHUwMEI3IE1BWSAxOSBcdTAwQjcgMTE6MzAnLFxuICAgIGJyaWVmaW5nRXhjZXJwdDpcbiAgICAgICdVTkxPQ0tFRCBCTFVFUFJJTlQ6IEFmdGVyIGEgcmVnaW9uYWwgZmliZXIgb3V0YWdlIHNldmVyZWQgMTIwIHJ1cmFsIGNsaW5pY3MgZnJvbSB0ZWxlaGVhbHRoIG5ldHdvcmtzLCBDaGFpcndvbWFuIFByaXlhIE5haXIgYWRkcmVzc2VzIHRoZSBDaXZpYyBDb21tdW5pY2F0aW9ucyBTdW1taXQuIEZhY2luZyBza2VwdGljYWwgbGF3bWFrZXJzIHdlaWdoaW5nIGEgcml2YWwgcHJpdmF0ZSBuby1vdmVyc2lnaHQgYmlkLCBzaGUgbXVzdCByYXRpZnkgdGhlIFNoYXJlZCBFbWVyZ2VuY3kgUmVsYXkgQ2hhcnRlci4nLFxuICAgIGNsdWVzOiB7XG4gICAgICBzcGVha2VyOiAnQ2hhaXJ3b21hbiBQcml5YSBOYWlyIFx1MjAxNCBzdW1taXQgY29tbXVuaWNhdGlvbnMgYXJjaGl0ZWN0JyxcbiAgICAgIGF1ZGllbmNlOiAnU2tlcHRpY2FsIGxhd21ha2VycyBjb21wYXJpbmcgcHVibGljIHZzLiBwcml2YXRlIGJpZHMnLFxuICAgICAgcHVycG9zZTogJ1JhdGlmeSB0aGUgU2hhcmVkIEVtZXJnZW5jeSBSZWxheSBDaGFydGVyJyxcbiAgICAgIGV4aWdlbmNlOiAnRmliZXIgb3V0YWdlIHNldmVyZWQgMTIwIHJ1cmFsIGNsaW5pY3MgZnJvbSBlbWVyZ2VuY3kgY2FyZScsXG4gICAgICBjb250ZXh0OiAnUml2YWwgcHJpdmF0ZSBjb25zb3J0aXVtIHBpdGNoaW5nIGEgbm8tb3ZlcnNpZ2h0IGFsdGVybmF0aXZlJyxcbiAgICB9LFxuICAgIGRpYWxzOiB7XG4gICAgICBzcGVha2VyOiBbXG4gICAgICAgIHsgaWQ6ICdjaGFpcndvbWFuJywgbGFiZWw6ICdTdW1taXQgQ2hhaXJ3b21hbicsIHRhZzogJ0VUSE9TJyB9LFxuICAgICAgICB7IGlkOiAncGlsb3QnLCBsYWJlbDogJ1Rlc3QgUm9ja2V0IFBpbG90JywgdGFnOiAnT1BTJyB9LFxuICAgICAgICB7IGlkOiAnY3JpdGljJywgbGFiZWw6ICdGaWxtIFJldmlld2VyJywgdGFnOiAnQVJUUycgfSxcbiAgICAgIF0sXG4gICAgICBhdWRpZW5jZTogW1xuICAgICAgICB7IGlkOiAnbGF3bWFrZXJzJywgbGFiZWw6ICdTa2VwdGljYWwgTGF3bWFrZXJzJywgdGFnOiAnRklTQ0FMJyB9LFxuICAgICAgICB7IGlkOiAndG93bmhhbGwnLCBsYWJlbDogJ1VuZGVjaWRlZCBUb3duIEhhbGwnLCB0YWc6ICdSVVJBTCcgfSxcbiAgICAgICAgeyBpZDogJ3N0dWRlbnRzJywgbGFiZWw6ICdTdXBwb3J0aXZlIFN0dWRlbnRzJywgdGFnOiAnTEFCUycgfSxcbiAgICAgIF0sXG4gICAgICBwdXJwb3NlOiBbXG4gICAgICAgIHsgaWQ6ICdyYXRpZnlfY2hhcnRlcicsIGxhYmVsOiAnUmF0aWZ5IFNoYXJlZCBSZWxheSBDaGFydGVyJywgdGFnOiAnR09BTCcgfSxcbiAgICAgICAgeyBpZDogJ2NhbmNlbF9vcmJpdCcsIGxhYmVsOiAnQmFuIEFsbCBTYXRlbGxpdGUgUmVsYXlzJywgdGFnOiAnQkFOJyB9LFxuICAgICAgICB7IGlkOiAnYXVjdGlvbl9zcGVjdHJ1bScsIGxhYmVsOiAnQXVjdGlvbiBFbWVyZ2VuY3kgQmFuZHMnLCB0YWc6ICdTQUxFJyB9LFxuICAgICAgXSxcbiAgICAgIGV4aWdlbmNlOiBbXG4gICAgICAgIHsgaWQ6ICdjbGluaWNfb3V0YWdlJywgbGFiZWw6ICcxMjAgUnVyYWwgQ2xpbmljcyBDdXQgT2ZmJywgdGFnOiAnVVJHRU5UJyB9LFxuICAgICAgICB7IGlkOiAnYW5uaXZlcnNhcnknLCBsYWJlbDogJ1RlbGVjb20gTXVzZXVtIE9wZW5pbmcnLCB0YWc6ICdST1VUSU5FJyB9LFxuICAgICAgICB7IGlkOiAnbG9nb192b3RlJywgbGFiZWw6ICdTdW1taXQgQ3Jlc3QgVm90ZScsIHRhZzogJ01JTk9SJyB9LFxuICAgICAgXSxcbiAgICAgIGNvbnRleHQ6IFtcbiAgICAgICAgeyBpZDogJ3JpdmFsX2JpZCcsIGxhYmVsOiAnUml2YWwgTm8tT3ZlcnNpZ2h0IFByaXZhdGUgQmlkJywgdGFnOiAnQ0xJTUFURScgfSxcbiAgICAgICAgeyBpZDogJ2Z1bGxfcmVkdW5kYW5jeScsIGxhYmVsOiAnU3VycGx1cyBGaWJlciBSZWR1bmRhbmN5JywgdGFnOiAnQ0FMTScgfSxcbiAgICAgICAgeyBpZDogJ2hvbGlkYXlfcmVjZXNzJywgbGFiZWw6ICdIb2xpZGF5IEFkam91cm5tZW50JywgdGFnOiAnQlJFQUsnIH0sXG4gICAgICBdLFxuICAgIH0sXG4gICAgY29ycmVjdERpYWxzOiB7XG4gICAgICBzcGVha2VyOiAnY2hhaXJ3b21hbicsXG4gICAgICBhdWRpZW5jZTogJ2xhd21ha2VycycsXG4gICAgICBwdXJwb3NlOiAncmF0aWZ5X2NoYXJ0ZXInLFxuICAgICAgZXhpZ2VuY2U6ICdjbGluaWNfb3V0YWdlJyxcbiAgICAgIGNvbnRleHQ6ICdyaXZhbF9iaWQnLFxuICAgIH0sXG4gICAgcHJpbWFyeUF1ZGllbmNlOiAnbGF3bWFrZXJzJyxcbiAgICBhdWRpZW5jZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsYXdtYWtlcnMnLFxuICAgICAgICBuYW1lOiAnU2tlcHRpY2FsIExhd21ha2VycycsXG4gICAgICAgIHNob3J0TmFtZTogJ0xhd21ha2VycycsXG4gICAgICAgIG1vb2Q6ICdDb21wYXJpbmcgQmlkcyBcdTAwQjcgU292ZXJlaWduLU1pbmRlZCcsXG4gICAgICAgIGNvcmVWYWx1ZXM6ICdQdWJsaWMgYWNjb3VudGFiaWxpdHksIG9wZW4gc3RhbmRhcmRzICYgbG9uZy10ZXJtIGNvc3QgY29udHJvbCcsXG4gICAgICAgIHRvbmVDdWU6ICdDb250cmFzdCBhdWRpdGVkIG9wZW4tY2hhcnRlciBwcmljaW5nIGFnYWluc3QgcHJpdmF0ZSBsb2NrLWluLicsXG4gICAgICAgIGFjY2VudEhleDogJyNlNWI4NjknLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0b3duaGFsbCcsXG4gICAgICAgIG5hbWU6ICdVbmRlY2lkZWQgVG93biBIYWxsJyxcbiAgICAgICAgc2hvcnROYW1lOiAnUnVyYWwgTWF5b3JzJyxcbiAgICAgICAgbW9vZDogJ1VyZ2VudCBcdTAwQjcgVW5kZXJzZXJ2ZWQnLFxuICAgICAgICBjb3JlVmFsdWVzOiAnR3VhcmFudGVlZCBjbGluaWMgdXB0aW1lLCB6ZXJvIHJ1cmFsIHN1cmNoYXJnZXMgJiBsb2NhbCBhY2Nlc3MnLFxuICAgICAgICB0b25lQ3VlOiAnRm9jdXMgb24gZGVwZW5kYWJsZSBydXJhbCBlbWVyZ2VuY3kgY292ZXJhZ2Ugd2l0aCBsb2NhbCBjb250cm9sLicsXG4gICAgICAgIGFjY2VudEhleDogJyM3ZmIzZmYnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzdHVkZW50cycsXG4gICAgICAgIG5hbWU6ICdTdXBwb3J0aXZlIFN0dWRlbnRzJyxcbiAgICAgICAgc2hvcnROYW1lOiAnTGFiIEZlbGxvd3MnLFxuICAgICAgICBtb29kOiAnQW1iaXRpb3VzIFx1MDBCNyBPcGVuLVNjaWVuY2UnLFxuICAgICAgICBjb3JlVmFsdWVzOiAnT3Blbi1zb3VyY2UgdGVsZW1ldHJ5LCB1bml2ZXJzaXR5IGdyb3VuZCBzdGF0aW9ucyAmIHNoYXJlZCBpbm5vdmF0aW9uJyxcbiAgICAgICAgdG9uZUN1ZTogJ0hpZ2hsaWdodCBvcGVuIG9yYml0YWwgcHJvdG9jb2xzIGFuZCB1bml2ZXJzaXR5IGVuZ2luZWVyaW5nIGxhYnMuJyxcbiAgICAgICAgYWNjZW50SGV4OiAnIzZlZTdhOCcsXG4gICAgICB9LFxuICAgIF0sXG4gICAgb3BlbmluZ3M6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvY19vcGVuX2xhdycsXG4gICAgICAgIHRpdGxlOiAnTm8gTW9ub3BvbHkgb24gTGlmZWxpbmVzJyxcbiAgICAgICAgZXhjZXJwdDpcbiAgICAgICAgICAnXCJIYW5kaW5nIGVtZXJnZW5jeSBtZWRpY2FsIGJhbmRzIHRvIGEgc2luZ2xlIG5vLW92ZXJzaWdodCBiaWRkZXIgdHJhZGVzIHNob3J0LXRlcm0gc3BlZWQgZm9yIHBlcm1hbmVudCBwdWJsaWMgcmF0ZSBsb2NrLWluLlwiJyxcbiAgICAgICAgYXBwZWFsOiAnTG9nb3MgXHUwMEI3IFN0cmF0ZWdpYyBGb3Jlc2lnaHQnLFxuICAgICAgICBiZXN0Rm9yOiAnbGF3bWFrZXJzJyxcbiAgICAgICAgZmVlZGJhY2tIaXQ6ICdIaXRzIGxhd21ha2Vyc1x1MjAxOSBleGFjdCBjb25jZXJuIG92ZXIgdmVuZG9yIGxvY2staW4gYW5kIGZpc2NhbCBzb3ZlcmVpZ250eS4nLFxuICAgICAgICBmZWVkYmFja01pc3M6ICdSdXJhbCBtYXlvcnMgd2FudCBpbW1lZGlhdGUgY2xpbmljIHVwdGltZTsgZmVsbG93cyB3YW50IG9wZW4gdGVjaG5pY2FsIHNwZWNzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ29jX29wZW5fdG93bicsXG4gICAgICAgIHRpdGxlOiAnRXZlcnkgQ2xpbmljIFN0YXlzIExpdCcsXG4gICAgICAgIGV4Y2VycHQ6XG4gICAgICAgICAgJ1wiV2hlbiBhIG1vdW50YWluIGZpYmVyIGxpbmUgc25hcHMgYXQgbWlkbmlnaHQsIGEgcnVyYWwgbnVyc2Ugc2hvdWxkblx1MjAxOXQgd2FpdCBvbiBhIGNvcnBvcmF0ZSBiaWxsaW5nIGRlc2sgdG8gcmVhY2ggdHJhdW1hIGRvY3RvcnMuXCInLFxuICAgICAgICBhcHBlYWw6ICdQYXRob3MgXHUwMEI3IFJ1cmFsIExpZmVsaW5lJyxcbiAgICAgICAgYmVzdEZvcjogJ3Rvd25oYWxsJyxcbiAgICAgICAgZmVlZGJhY2tIaXQ6ICdTcGVha3Mgd2l0aCB1bm1pc3Rha2FibGUgdXJnZW5jeSB0byBydXJhbCBtYXlvcnMgYW5kIHRvd25zLicsXG4gICAgICAgIGZlZWRiYWNrTWlzczogJ0xhd21ha2VycyBzdGlsbCBuZWVkIGEgZGlyZWN0IGNvbXBhcmlzb24gb2YgY2hhcnRlciB2cy4gcHJpdmF0ZSBiaWQgdGVybXMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnb2Nfb3Blbl9zdHUnLFxuICAgICAgICB0aXRsZTogJ09wZW4gU2t5IFByb3RvY29scycsXG4gICAgICAgIGV4Y2VycHQ6XG4gICAgICAgICAgJ1wiQnkgcHVibGlzaGluZyB0aGUgcmVsYXkgc3RhbmRhcmQgb3Blbmx5LCBmb3J0eSB1bml2ZXJzaXR5IGdyb3VuZCBzdGF0aW9ucyBjYW4gdmVyaWZ5IGV2ZXJ5IGVtZXJnZW5jeSBwYWNrZXQgaW4gcmVhbCB0aW1lLlwiJyxcbiAgICAgICAgYXBwZWFsOiAnRXRob3MgXHUwMEI3IE9wZW4gSW5ub3ZhdGlvbicsXG4gICAgICAgIGJlc3RGb3I6ICdzdHVkZW50cycsXG4gICAgICAgIGZlZWRiYWNrSGl0OiAnUmFsbGllcyB1bml2ZXJzaXR5IGVuZ2luZWVycyBhcm91bmQgdmVyaWZpYWJsZSBvcGVuLXN0YW5kYXJkIGluZnJhc3RydWN0dXJlLicsXG4gICAgICAgIGZlZWRiYWNrTWlzczogJ1NvdW5kcyB0b28gYWNhZGVtaWMgZm9yIGJ1ZGdldC1mb2N1c2VkIGRlbGVnYXRlcyBvciBydXJhbCBjbGluaWMgZGlyZWN0b3JzLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgZXZpZGVuY2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnb2NfZXZfYmlkJyxcbiAgICAgICAgdGl0bGU6ICcxNS1ZZWFyIFRvdGFsIENvc3QgQ29tcGFyaXNvbicsXG4gICAgICAgIGV4Y2VycHQ6XG4gICAgICAgICAgJ0Rpc3BsYXkgdGhlIGF1ZGl0ZWQgMTUteWVhciBmZWUgc2NoZWR1bGUgcHJvdmluZyBzaGFyZWQgY2hhcnRlciByZWxheXMgY29zdCAzOCUgbGVzcyB0aGFuIHByaXZhdGUgZXhjbHVzaXZpdHkgbGVhc2VzLicsXG4gICAgICAgIGFwcGVhbDogJ1Byb29mIFx1MDBCNyBDb21wYXJhdGl2ZSBBdWRpdCcsXG4gICAgICAgIGJlc3RGb3I6ICdsYXdtYWtlcnMnLFxuICAgICAgICBmZWVkYmFja0hpdDogJ0RlY2lzaXZlbHkgdW5kZXJjdXRzIHRoZSByaXZhbCBwcml2YXRlIGJpZCB3aXRoIHZlcmlmaWVkIGxvbmctdGVybSBtYXRoLicsXG4gICAgICAgIGZlZWRiYWNrTWlzczogJ0RvZXNuXHUyMDE5dCBkZXRhaWwgcnVyYWwgY2xpbmljIGZhaWxvdmVyIHNwZWVkIG9yIHN0dWRlbnQgbGFiIGFjY2Vzcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvY19ldl9jbGluaWMnLFxuICAgICAgICB0aXRsZTogJzkwLVNlY29uZCBDbGluaWMgRmFpbG92ZXIgRGVtbycsXG4gICAgICAgIGV4Y2VycHQ6XG4gICAgICAgICAgJ0NpdGUgdGhlIGxpdmUgUGluZWNyZXN0IENsaW5pYyB0cmlhbCBzd2l0Y2hpbmcgZnJvbSBjdXQgZmliZXIgdG8gb3JiaXRhbCByZWxheSBpbiA4NCBzZWNvbmRzIGF0IHplcm8gdG93biBzdXJjaGFyZ2UuJyxcbiAgICAgICAgYXBwZWFsOiAnUHJvb2YgXHUwMEI3IEZpZWxkIFRyaWFsJyxcbiAgICAgICAgYmVzdEZvcjogJ3Rvd25oYWxsJyxcbiAgICAgICAgZmVlZGJhY2tIaXQ6ICdQcm92ZXMgcmVsaWFibGUsIHN1cmNoYXJnZS1mcmVlIGNsaW5pYyBjb250aW51aXR5IGZvciBydXJhbCBjb21tdW5pdGllcy4nLFxuICAgICAgICBmZWVkYmFja01pc3M6ICdMYXdtYWtlcnMgc3RpbGwgYXNrIGFib3V0IHRoZSAxNS15ZWFyIGNoYXJ0ZXIgYnVkZ2V0IGNlaWxpbmcuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnb2NfZXZfb3BlbicsXG4gICAgICAgIHRpdGxlOiAnVW5pdmVyc2l0eSBUZWxlbWV0cnkgQmVuY2htYXJrJyxcbiAgICAgICAgZXhjZXJwdDpcbiAgICAgICAgICAnUHJlc2VudCBvcGVuLXByb3RvY29sIGxhdGVuY3kgbG9ncyBjby1hdXRob3JlZCBieSB0d2VsdmUgcHVibGljIGVuZ2luZWVyaW5nIGxhYnMgc2hvd2luZyA5OS45OCUgdXB0aW1lLicsXG4gICAgICAgIGFwcGVhbDogJ1Byb29mIFx1MDBCNyBQZWVyIEVuZ2luZWVyaW5nJyxcbiAgICAgICAgYmVzdEZvcjogJ3N0dWRlbnRzJyxcbiAgICAgICAgc2Vjb25kYXJ5Rm9yOiAnbGF3bWFrZXJzJyxcbiAgICAgICAgZmVlZGJhY2tIaXQ6ICdJbnNwaXJlcyB0ZWNobmljYWwgZmVsbG93cyB3aXRoIHBlZXItdmVyaWZpZWQgb3BlbiB0ZWxlbWV0cnkuJyxcbiAgICAgICAgZmVlZGJhY2tNaXNzOiAnUnVyYWwgbWF5b3JzIHdhbnQgcGxhaW4gZ3VhcmFudGVlcyBvbiBsb2NhbCBmZWVzIGFuZCBlbWVyZ2VuY3kgcHJpb3JpdHkuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBkaXNydXB0aW9uOiB7XG4gICAgICBraW5kOiAnbmV3c19mbGFzaCcsXG4gICAgICBoZWFkbGluZTogJ0JSRUFLSU5HIFdJUkU6IFJVUkFMIE1BWU9SUyBXQUxLLUlOJyxcbiAgICAgIHNvdXJjZTogJ1NVTU1JVCBGTE9PUicsXG4gICAgICBkZXRhaWw6XG4gICAgICAgICdBIGNvYWxpdGlvbiBvZiBSdXJhbCBNYXlvcnMganVzdCB0b29rIHRoZSBndWVzdCBtaWNyb3Bob25lcyBkZW1hbmRpbmcgc3VyY2hhcmdlLWZyZWUgY2xpbmljIGd1YXJhbnRlZXNcdTIwMTRwaXZvdCB5b3VyIGRlbGl2ZXJ5IHRvIFVuZGVjaWRlZCBUb3duIEhhbGwgKFJ1cmFsIE1heW9ycykhJyxcbiAgICAgIGZvcmNlZEF1ZGllbmNlOiAndG93bmhhbGwnLFxuICAgICAgdGltZUxpbWl0U2VjOiAxOSxcbiAgICB9LFxuICAgIGhlY2tsZXJRdW90ZXM6IHtcbiAgICAgIGxhd21ha2VyczogJ1wiU2hvdyB1cyB3aHkgdGhlIHNoYXJlZCBjaGFydGVyIGJlYXRzIHRoZSBwcml2YXRlIGJpZCBvdmVyIDE1IHllYXJzIVwiJyxcbiAgICAgIHRvd25oYWxsOiAnXCJXaWxsIG91ciBjb3VudHkgY2xpbmljcyBzdGF5IG9ubGluZSB3aXRob3V0IHN1cnByaXNlIGZlZXM/IVwiJyxcbiAgICAgIHN0dWRlbnRzOiAnXCJLZWVwIHRoZSByZWxheSBwcm90b2NvbCBvcGVuIGZvciBwdWJsaWMgcmVzZWFyY2ghXCInLFxuICAgICAgZG9ja3dvcmtlcnM6ICdcIkhvbGQgdGhlIGxpbmUhXCInLFxuICAgIH0sXG4gICAgZWRpdG9yaWFsQ3JpdGlxdWVzOiB7XG4gICAgICBsYXdtYWtlcnM6ICdTVU1NSVQgTEVER0VSOiBcIkNoYWlyd29tYW4gTWlzc2VzIE9wcG9ydHVuaXR5IHRvIERpc21hbnRsZSBQcml2YXRlIEJpZCBNYXRoXCInLFxuICAgICAgdG93bmhhbGw6ICdSVVJBTCBURUxFR1JBUEg6IFwiQ2xpbmljIE1heW9ycyBMZWZ0IFdpdGhvdXQgQ2xlYXIgRmFpbG92ZXIgR3VhcmFudGVlXCInLFxuICAgICAgc3R1ZGVudHM6ICdURUNIIFJFVklFVzogXCJDaGFydGVyIFBpdGNoIFNraXBzIE9wZW4tU3RhbmRhcmQgRW5naW5lZXJpbmcgU3RyZW5ndGhzXCInLFxuICAgICAgZG9ja3dvcmtlcnM6ICdXSVJFOiBcIk1pc3NlZCBBbGlnbm1lbnRcIicsXG4gICAgfSxcbiAgICBvdmF0aW9uUXVvdGU6XG4gICAgICAnR0xPQkFMIENJVklDIFJFVklFVzogXCJIaWdoLXRpZXIgYmx1ZXByaW50IG1hc3RlcmVkXHUyMDE0cmF0aWZpZWQgYnkgYWNjbGFtYXRpb24gd2l0aCBib3RoIGxhd21ha2VycyBhbmQgcnVyYWwgbWF5b3JzIG9uIHRoZWlyIGZlZXQuXCInLFxuICB9LFxuXG4gIHtcbiAgICBpZDogJ2NlbnRlbm5pYWwtYWNjb3JkJyxcbiAgICB0aWVyOiAzLFxuICAgIGJsdWVwcmludFVubG9ja092YXRpb25zOiAyLFxuICAgIHRpdGxlOiAnVGhlIENlbnRlbm5pYWwgQ2l2aWMgQWNjb3JkJyxcbiAgICBzdWJ0aXRsZTogJ0hpZ2gtVGllciBCbHVlcHJpbnQgXHUwMEI3IFdhdGVyc2hlZCBUcmVhdHkgS2V5bm90ZScsXG4gICAgZGF0ZWxpbmU6ICdSSVZFUkdBVEUgSEFMTCBcdTAwQjcgQVVHIDI5IFx1MDBCNyAxNjowMCcsXG4gICAgYnJpZWZpbmdFeGNlcnB0OlxuICAgICAgJ1VOTE9DS0VEIEJMVUVQUklOVDogQWZ0ZXIgdGhyZWUgcmVjb3JkIGRyb3VnaHQgc3VtbWVycyBwdXNoZWQgcmVzZXJ2b2lyIGxldmVscyB0byAyOCUsIENoaWVmIFJhcHBvcnRldXIgT3dlbiBCZWxsYW15IG9wZW5zIHRoZSBSZWdpb25hbCBXYXRlciBDb21wYWN0IEFzc2VtYmx5LiBGYWNpbmcgYW4gdW5kZWNpZGVkIHRvd24gaGFsbCBvZiB1cHN0cmVhbSBmYXJtZXJzIGFuZCBkb3duc3RyZWFtIGNpdGllcyBhbWlkIHRocmVhdHMgb2YgYSB3YWxrb3V0LCBoZSBtdXN0IHNlY3VyZSByYXRpZmljYXRpb24gb2YgdGhlIDUwLXllYXIgU2hhcmVkIFdhdGVyc2hlZCBBY2NvcmQuJyxcbiAgICBjbHVlczoge1xuICAgICAgc3BlYWtlcjogJ0NoaWVmIFJhcHBvcnRldXIgT3dlbiBCZWxsYW15IFx1MjAxNCBpbXBhcnRpYWwgY29tcGFjdCBkcmFmdGVyJyxcbiAgICAgIGF1ZGllbmNlOiAnVW5kZWNpZGVkIHRvd24gaGFsbCBvZiB1cHN0cmVhbSAmIGRvd25zdHJlYW0gY29tbXVuaXRpZXMnLFxuICAgICAgcHVycG9zZTogJ1NlY3VyZSByYXRpZmljYXRpb24gb2YgdGhlIDUwLXllYXIgU2hhcmVkIFdhdGVyc2hlZCBBY2NvcmQnLFxuICAgICAgZXhpZ2VuY2U6ICdSZXNlcnZvaXJzIGRyb3BwZWQgdG8gMjglIGFmdGVyIHRocmVlIHJlY29yZCBkcm91Z2h0IHllYXJzJyxcbiAgICAgIGNvbnRleHQ6ICdVcHN0cmVhbSBjb3VudGllcyB0aHJlYXRlbmluZyB0byB3YWxrIG91dCBvZiBuZWdvdGlhdGlvbnMnLFxuICAgIH0sXG4gICAgZGlhbHM6IHtcbiAgICAgIHNwZWFrZXI6IFtcbiAgICAgICAgeyBpZDogJ3JhcHBvcnRldXInLCBsYWJlbDogJ0NoaWVmIFRyZWF0eSBSYXBwb3J0ZXVyJywgdGFnOiAnRVRIT1MnIH0sXG4gICAgICAgIHsgaWQ6ICdsb2JieWlzdCcsIGxhYmVsOiAnQm90dGxpbmcgRXhlYycsIHRhZzogJ0NPUlAnIH0sXG4gICAgICAgIHsgaWQ6ICd0b3VyaXN0JywgbGFiZWw6ICdSaXZlciBHdWlkZScsIHRhZzogJ0xPQ0FMJyB9LFxuICAgICAgXSxcbiAgICAgIGF1ZGllbmNlOiBbXG4gICAgICAgIHsgaWQ6ICd0b3duaGFsbCcsIGxhYmVsOiAnVW5kZWNpZGVkIFRvd24gSGFsbCcsIHRhZzogJ0JBU0lOJyB9LFxuICAgICAgICB7IGlkOiAnbGF3bWFrZXJzJywgbGFiZWw6ICdTa2VwdGljYWwgTGF3bWFrZXJzJywgdGFnOiAnTEVHQUwnIH0sXG4gICAgICAgIHsgaWQ6ICdzdHVkZW50cycsIGxhYmVsOiAnU3VwcG9ydGl2ZSBTdHVkZW50cycsIHRhZzogJ0ZFTExPV1MnIH0sXG4gICAgICBdLFxuICAgICAgcHVycG9zZTogW1xuICAgICAgICB7IGlkOiAncmF0aWZ5X2FjY29yZCcsIGxhYmVsOiAnUmF0aWZ5IDUwLVllYXIgV2F0ZXIgQWNjb3JkJywgdGFnOiAnR09BTCcgfSxcbiAgICAgICAgeyBpZDogJ2J1aWxkX2Nhc2lubycsIGxhYmVsOiAnQXBwcm92ZSBSaXZlcmZyb250IFJlc29ydCcsIHRhZzogJ1RSQURFJyB9LFxuICAgICAgICB7IGlkOiAnZGVsYXlfZGVjYWRlJywgbGFiZWw6ICdQb3N0cG9uZSBUYWxrcyAxMCBZZWFycycsIHRhZzogJ0RFTEFZJyB9LFxuICAgICAgXSxcbiAgICAgIGV4aWdlbmNlOiBbXG4gICAgICAgIHsgaWQ6ICdyZXNlcnZvaXJfMjgnLCBsYWJlbDogJ1Jlc2Vydm9pcnMgYXQgMjglIERyb3VnaHQgTG93JywgdGFnOiAnVVJHRU5UJyB9LFxuICAgICAgICB7IGlkOiAnYnJpZGdlX3BhaW50JywgbGFiZWw6ICdCcmlkZ2UgTGlnaHRpbmcgQ2VyZW1vbnknLCB0YWc6ICdNSU5PUicgfSxcbiAgICAgICAgeyBpZDogJ21hcF9yZXByaW50JywgbGFiZWw6ICdBbm51YWwgQXRsYXMgUmVwcmludCcsIHRhZzogJ1JPVVRJTkUnIH0sXG4gICAgICBdLFxuICAgICAgY29udGV4dDogW1xuICAgICAgICB7IGlkOiAnd2Fsa291dF90aHJlYXQnLCBsYWJlbDogJ1Vwc3RyZWFtIFdhbGtvdXQgVGhyZWF0JywgdGFnOiAnQ0xJTUFURScgfSxcbiAgICAgICAgeyBpZDogJ2Zsb29kX3N1cnBsdXMnLCBsYWJlbDogJ1JlY29yZCBTbm93cGFjayBTdXJwbHVzJywgdGFnOiAnQk9PTScgfSxcbiAgICAgICAgeyBpZDogJ3VuYW5pbW91c19wb2xsJywgbGFiZWw6ICdVbmFuaW1vdXMgUHJlLVZvdGUgUG9sbCcsIHRhZzogJ0NBTE0nIH0sXG4gICAgICBdLFxuICAgIH0sXG4gICAgY29ycmVjdERpYWxzOiB7XG4gICAgICBzcGVha2VyOiAncmFwcG9ydGV1cicsXG4gICAgICBhdWRpZW5jZTogJ3Rvd25oYWxsJyxcbiAgICAgIHB1cnBvc2U6ICdyYXRpZnlfYWNjb3JkJyxcbiAgICAgIGV4aWdlbmNlOiAncmVzZXJ2b2lyXzI4JyxcbiAgICAgIGNvbnRleHQ6ICd3YWxrb3V0X3RocmVhdCcsXG4gICAgfSxcbiAgICBwcmltYXJ5QXVkaWVuY2U6ICd0b3duaGFsbCcsXG4gICAgYXVkaWVuY2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAndG93bmhhbGwnLFxuICAgICAgICBuYW1lOiAnVW5kZWNpZGVkIFRvd24gSGFsbCcsXG4gICAgICAgIHNob3J0TmFtZTogJ0Jhc2luIFRvd25zJyxcbiAgICAgICAgbW9vZDogJ0RpdmlkZWQgXHUwMEI3IEZlYXJpbmcgVW5mYWlyIEN1dHMnLFxuICAgICAgICBjb3JlVmFsdWVzOiAnUHJvcG9ydGlvbmFsIGZhaXJuZXNzLCBmYXJtLWFuZC1jaXR5IHBhcml0eSAmIHBsYWluIHNoYXJlZCBzYWNyaWZpY2UnLFxuICAgICAgICB0b25lQ3VlOiAnTGVhZCB3aXRoIGVxdWFsIGJhc2luLXdpZGUgcnVsZXMgc28gbm8gY291bnR5IGZlZWxzIHNpbmdsZWQgb3V0LicsXG4gICAgICAgIGFjY2VudEhleDogJyM3ZmIzZmYnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsYXdtYWtlcnMnLFxuICAgICAgICBuYW1lOiAnU2tlcHRpY2FsIExhd21ha2VycycsXG4gICAgICAgIHNob3J0TmFtZTogJ0xhd21ha2VycycsXG4gICAgICAgIG1vb2Q6ICdDb25zdGl0dXRpb25hbCBcdTAwQjcgU3RyaWN0JyxcbiAgICAgICAgY29yZVZhbHVlczogJ0VuZm9yY2VhYmxlIGFyYml0cmF0aW9uLCBpbnRlcnN0YXRlIHByZWNlZGVudCAmIHZlcmlmaWFibGUgbWV0ZXJpbmcnLFxuICAgICAgICB0b25lQ3VlOiAnTGVhZCB3aXRoIGJpbmRpbmcgY29tcGFjdCBlbmZvcmNlbWVudCBhbmQgaGlzdG9yaWMgd2F0ZXItbGF3IHByZWNlZGVudC4nLFxuICAgICAgICBhY2NlbnRIZXg6ICcjZTViODY5JyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnc3R1ZGVudHMnLFxuICAgICAgICBuYW1lOiAnU3VwcG9ydGl2ZSBTdHVkZW50cycsXG4gICAgICAgIHNob3J0TmFtZTogJ0NpdmljIEZlbGxvd3MnLFxuICAgICAgICBtb29kOiAnSG9wZWZ1bCBcdTAwQjcgTG9uZy1Ib3Jpem9uJyxcbiAgICAgICAgY29yZVZhbHVlczogJ0ludGVyZ2VuZXJhdGlvbmFsIHN0ZXdhcmRzaGlwLCBhcXVpZmVyIHJlY2hhcmdlICYgNTAteWVhciB2aXNpb24nLFxuICAgICAgICB0b25lQ3VlOiAnTGVhZCB3aXRoIHRoZSBsZWdhY3kgd2UgbGVhdmUgdGhlIG5leHQgZmlmdHkgeWVhcnMgb2YgdGhlIGJhc2luLicsXG4gICAgICAgIGFjY2VudEhleDogJyM2ZWU3YTgnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIG9wZW5pbmdzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2Nfb3Blbl90b3duJyxcbiAgICAgICAgdGl0bGU6ICdPbmUgUml2ZXIsIEVxdWFsIE1lYXN1cmUnLFxuICAgICAgICBleGNlcnB0OlxuICAgICAgICAgICdcIkFuIHVwc3RyZWFtIG9yY2hhcmQgYW5kIGEgZG93bnN0cmVhbSB0YXAgZHJpbmsgZnJvbSB0aGUgc2FtZSBzbm93cGFja1x1MjAxNGV2ZXJ5IGNvbnNlcnZhdGlvbiB0aWVyIGluIHRoaXMgYWNjb3JkIGFwcGxpZXMgZXF1YWxseSBtaWxlIGZvciBtaWxlLlwiJyxcbiAgICAgICAgYXBwZWFsOiAnRXRob3MgXHUwMEI3IFByb3BvcnRpb25hbCBGYWlybmVzcycsXG4gICAgICAgIGJlc3RGb3I6ICd0b3duaGFsbCcsXG4gICAgICAgIGZlZWRiYWNrSGl0OiAnRGUtZXNjYWxhdGVzIHJlZ2lvbmFsIHJpdmFscnkgd2l0aCB1bm1pc3Rha2FibGUgZmFpcm5lc3MgYWNyb3NzIGV2ZXJ5IGNvdW50eS4nLFxuICAgICAgICBmZWVkYmFja01pc3M6ICdMYXdtYWtlcnMgd2FudCBlbmZvcmNlbWVudCBjbGF1c2VzOyB5b3V0aCBmZWxsb3dzIHdhbnQgNTAteWVhciBlY29sb2dpY2FsIHN0ZXdhcmRzaGlwLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NjX29wZW5fbGF3JyxcbiAgICAgICAgdGl0bGU6ICdFbmZvcmNlYWJsZSBCYXNpbiBQcmVjZWRlbnQnLFxuICAgICAgICBleGNlcnB0OlxuICAgICAgICAgICdcIkEgaGFuZHNoYWtlIGRpc3NvbHZlcyBpbiB0aGUgbmV4dCBkcm91Z2h0OyBBcnRpY2xlIElWIGJpbmRzIGV2ZXJ5IGNvdW50eSB0byBpbmRlcGVuZGVudCBnYXVnZSBtZXRlcmluZyBhbmQgYXV0b21hdGljIGFyYml0cmF0aW9uLlwiJyxcbiAgICAgICAgYXBwZWFsOiAnTG9nb3MgXHUwMEI3IEJpbmRpbmcgRW5mb3JjZW1lbnQnLFxuICAgICAgICBiZXN0Rm9yOiAnbGF3bWFrZXJzJyxcbiAgICAgICAgZmVlZGJhY2tIaXQ6ICdTYXRpc2ZpZXMgc2tlcHRpY2FsIGxhd21ha2VycyB0aGF0IHRoZSBjb21wYWN0IGhhcyBsZWdhbCB0ZWV0aC4nLFxuICAgICAgICBmZWVkYmFja01pc3M6ICdTb3VuZHMgc3Rlcm4gYW5kIHB1bml0aXZlIHRvIHdvcnJpZWQgZmFtaWx5IGZhcm1zIHNlZWtpbmcgZmFpciBwYXJ0bmVyc2hpcC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjY19vcGVuX3N0dScsXG4gICAgICAgIHRpdGxlOiAnVGhlIEZpZnR5LVllYXIgUHJvbWlzZScsXG4gICAgICAgIGV4Y2VycHQ6XG4gICAgICAgICAgJ1wiV2UgYXJlIG5vdCBuZWdvdGlhdGluZyBmb3IgbmV4dCBxdWFydGVyXHUyMDE5cyBiYWxhbmNlIHNoZWV0XHUyMDE0d2UgYXJlIGRlY2lkaW5nIHdoZXRoZXIgdGhpcyByaXZlciBzdGlsbCBydW5zIGZvciB0aGUgZ3JhZHVhdGVzIG9mIDIwNzYuXCInLFxuICAgICAgICBhcHBlYWw6ICdQYXRob3MgXHUwMEI3IEludGVyZ2VuZXJhdGlvbmFsIExlZ2FjeScsXG4gICAgICAgIGJlc3RGb3I6ICdzdHVkZW50cycsXG4gICAgICAgIHNlY29uZGFyeUZvcjogJ3Rvd25oYWxsJyxcbiAgICAgICAgZmVlZGJhY2tIaXQ6ICdJbnNwaXJlcyBuZXh0LWdlbmVyYXRpb24gZmVsbG93cyB3aXRoIGxvbmctaG9yaXpvbiBjaXZpYyBzdGV3YXJkc2hpcC4nLFxuICAgICAgICBmZWVkYmFja01pc3M6ICdEZWxlZ2F0ZXMgdGhyZWF0ZW5pbmcgYSB3YWxrb3V0IGRlbWFuZCBpbW1lZGlhdGUgcHJvcG9ydGlvbmFsIHByb3RlY3Rpb25zLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgZXZpZGVuY2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2NfZXZfcGFyaXR5JyxcbiAgICAgICAgdGl0bGU6ICdDb3VudHktYnktQ291bnR5IFBhcml0eSBDaGFydCcsXG4gICAgICAgIGV4Y2VycHQ6XG4gICAgICAgICAgJ1Nob3cgdGhlIHByb3BvcnRpb25hbCBkcm91Z2h0LXRpZXIgaW5kZXggcHJvdmluZyB1cHN0cmVhbSBmYXJtcyBhbmQgZG93bnN0cmVhbSBtZXRyb3Mgc2hhcmUgaWRlbnRpY2FsIDEyJSBlZmZpY2llbmN5IGNyZWRpdHMuJyxcbiAgICAgICAgYXBwZWFsOiAnUHJvb2YgXHUwMEI3IEVxdWFsIFNhY3JpZmljZScsXG4gICAgICAgIGJlc3RGb3I6ICd0b3duaGFsbCcsXG4gICAgICAgIGZlZWRiYWNrSGl0OiAnTmV1dHJhbGl6ZXMgd2Fsa291dCBmZWFycyBieSBwcm92aW5nIG5vIHJlZ2lvbiBjYXJyaWVzIGFuIHVuZmFpciBidXJkZW4uJyxcbiAgICAgICAgZmVlZGJhY2tNaXNzOiAnTGF3bWFrZXJzIHN0aWxsIGFzayBob3cgY29tcGxpYW5jZSBpcyBlbmZvcmNlZCBpZiBhIGNvdW50eSBtaXNzZXMgdGFyZ2V0cy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjY19ldl9nYXVnZScsXG4gICAgICAgIHRpdGxlOiAnSW5kZXBlbmRlbnQgVGVsZW1ldHJ5ICYgQ29tcGFjdCBMYXcnLFxuICAgICAgICBleGNlcnB0OlxuICAgICAgICAgICdDaXRlIHRoZSAxOTQyIGludGVyc3RhdGUgcml2ZXIgcHJlY2VkZW50IGFuZCBhdXRvbWF0ZWQgc29sYXIgZmxvdy1nYXVnZXMgYXVkaXRlZCBqb2ludGx5IGJ5IHRocmVlIG5ldXRyYWwgaHlkcm9sb2d5IGNvdXJ0cy4nLFxuICAgICAgICBhcHBlYWw6ICdQcm9vZiBcdTAwQjcgTGVnYWwgJiBUZWNobmljYWwgQXVkaXQnLFxuICAgICAgICBiZXN0Rm9yOiAnbGF3bWFrZXJzJyxcbiAgICAgICAgZmVlZGJhY2tIaXQ6ICdMb2NrcyBpbiBsZWdpc2xhdGl2ZSBjb25maWRlbmNlIHdpdGggcHJlY2VkZW50IGFuZCB0YW1wZXItcHJvb2YgbWV0ZXJpbmcuJyxcbiAgICAgICAgZmVlZGJhY2tNaXNzOiAnVG9vIGxlZ2FsaXN0aWMgZm9yIHJlc2lkZW50cyBsb29raW5nIGZvciBldmVyeWRheSBmYWlybmVzcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjY19ldl9hcXVpZmVyJyxcbiAgICAgICAgdGl0bGU6ICc1MC1ZZWFyIEFxdWlmZXIgUmVjaGFyZ2UgRm9yZWNhc3QnLFxuICAgICAgICBleGNlcnB0OlxuICAgICAgICAgICdQcmVzZW50IHRoZSBiYXNpbi13aWRlIHJlY2hhcmdlIGN1cnZlIHJlc3RvcmluZyBncm91bmR3YXRlciB0YWJsZXMgMTggZmVldCBvdmVyIHR3byBkZWNhZGVzIHRocm91Z2ggam9pbnQgd2V0bGFuZCByZXN0b3JhdGlvbi4nLFxuICAgICAgICBhcHBlYWw6ICdQcm9vZiBcdTAwQjcgRWNvbG9naWNhbCBIb3Jpem9uJyxcbiAgICAgICAgYmVzdEZvcjogJ3N0dWRlbnRzJyxcbiAgICAgICAgZmVlZGJhY2tIaXQ6ICdTaG93cyBmZWxsb3dzIGEgc2NpZW50aWZpY2FsbHkgZ3JvdW5kZWQgcGF0aCB0byBsb25nLXRlcm0gcml2ZXIgcmVjb3ZlcnkuJyxcbiAgICAgICAgZmVlZGJhY2tNaXNzOiAnSW1tZWRpYXRlIGNvdW50eSBkZWxlZ2F0ZXMgc3RpbGwgcXVlc3Rpb24gc2hvcnQtdGVybSBlbmZvcmNlbWVudCBwYXJpdHkuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBkaXNydXB0aW9uOiB7XG4gICAgICBraW5kOiAncml2YWxfY2hhbGxlbmdlcicsXG4gICAgICBoZWFkbGluZTogJ1JJVkFMIENIQUxMRU5HRVI6IFZJQ1RPUiBLUkVMTCcsXG4gICAgICBzb3VyY2U6ICdGTE9PUiBBTUVORE1FTlQgQUxFUlQnLFxuICAgICAgZGV0YWlsOlxuICAgICAgICAnVmV0ZXJhbiBuZWdvdGlhdG9yIFZpY3RvciBLcmVsbCBqdXN0IHJhbGxpZWQgU2tlcHRpY2FsIExhd21ha2VycyBiZWhpbmQgYSBtb3Rpb24gdG8gdGFibGUgdGhlIHZvdGUgb3ZlciBlbmZvcmNlbWVudCBkb3VidHNcdTIwMTRyZWNhbGlicmF0ZSBmb3IgTGF3bWFrZXJzIGJlZm9yZSBkZWxpdmVyaW5nIScsXG4gICAgICBmb3JjZWRBdWRpZW5jZTogJ2xhd21ha2VycycsXG4gICAgICB0aW1lTGltaXRTZWM6IDE4LFxuICAgIH0sXG4gICAgaGVja2xlclF1b3Rlczoge1xuICAgICAgdG93bmhhbGw6ICdcIldoeSBzaG91bGQgb3VyIGNvdW50eSBjdXQgZmlyc3Qgd2hpbGUgZG93bnN0cmVhbSBjaXRpZXMgd2FzdGUgd2F0ZXI/IVwiJyxcbiAgICAgIGxhd21ha2VyczogJ1wiV2l0aG91dCBiaW5kaW5nIGFyYml0cmF0aW9uIGFuZCBnYXVnZSBhdWRpdHMsIHRoaXMgdHJlYXR5IGlzIGluayBvbiBzYW5kIVwiJyxcbiAgICAgIHN0dWRlbnRzOiAnXCJUaGluayBmaWZ0eSB5ZWFycyBhaGVhZFx1MjAxNHdoYXQgYWJvdXQgYXF1aWZlciByZWNoYXJnZT8hXCInLFxuICAgICAgZG9ja3dvcmtlcnM6ICdcIk1ha2UgaXQgZmFpciFcIicsXG4gICAgfSxcbiAgICBlZGl0b3JpYWxDcml0aXF1ZXM6IHtcbiAgICAgIHRvd25oYWxsOiAnUklWRVJHQVRFIFRJTUVTOiBcIlJhcHBvcnRldXIgRmFpbHMgdG8gQ2FsbSBVcHN0cmVhbS1Eb3duc3RyZWFtIERpdmlkZVwiJyxcbiAgICAgIGxhd21ha2VyczogJ0NPTVBBQ1QgSk9VUk5BTDogXCJLZXlub3RlIExlYXZlcyBDcnVjaWFsIEVuZm9yY2VtZW50IFF1ZXN0aW9ucyBVbmFuc3dlcmVkXCInLFxuICAgICAgc3R1ZGVudHM6ICdORVhULUdFTiBDSVZJQ1M6IFwiU3BlZWNoIE1pc3NlcyBMb25nLUhvcml6b24gV2F0ZXJzaGVkIFN0ZXdhcmRzaGlwXCInLFxuICAgICAgZG9ja3dvcmtlcnM6ICdXSVJFOiBcIk9mZiBUYXJnZXRcIicsXG4gICAgfSxcbiAgICBvdmF0aW9uUXVvdGU6XG4gICAgICAnVEhFIENFTlRFTk5JQUwgUkVDT1JEOiBcIkhpc3RvcmljIHN0YXRlc21hbnNoaXBcdTIwMTRldmVyeSBkZWxlZ2F0aW9uIHN0b29kIGFzIHRoZSBGaWZ0eS1ZZWFyIEFjY29yZCBwYXNzZWQgaW50byBjaXZpYyBsYXcuXCInLFxuICB9LFxuXTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeE5hbWUgPVxuICB8ICdkaWFsX2NsaWNrJ1xuICB8ICdkaWFsX2xvY2snXG4gIHwgJ2NhcmRfZmxpcCdcbiAgfCAnYXVkaWVuY2Vfc2hpZnQnXG4gIHwgJ292YXRpb24nXG4gIHwgJ2hlY2tsZSdcbiAgfCAnbmV3c19mbGFzaCdcbiAgfCAnYmx1ZXByaW50X3VubG9jayc7XG5cbmNsYXNzIFdhclJvb21BdWRpbyB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsb2FkaW5nUHJvbWlzZTogUHJvbWlzZTx2b2lkPiB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjI4LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdydGNfbXV0ZWRfdjEnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyB1bmxvY2tBbmRTdGFydCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIGF3YWl0IHRoaXMuZW5zdXJlTG9hZGVkKCk7XG4gICAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbV93YXJyb29tJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMjgsIGZhZGVNczogNjAwIH0pO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIGF1ZGlvIGVycm9ycyBpbiByZXN0cmljdGVkIGhlYWRsZXNzIGNvbnRleHRzXG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBlbnN1cmVMb2FkZWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgaWYgKCF0aGlzLmxvYWRpbmdQcm9taXNlKSB7XG4gICAgICB0aGlzLmxvYWRpbmdQcm9taXNlID0gdGhpcy5hdWRpb1xuICAgICAgICAubG9hZCh7XG4gICAgICAgICAgYmdtX3dhcnJvb206ICdhc3NldHMvYXVkaW8vYmdtX3dhcnJvb20ubXAzJyxcbiAgICAgICAgICBkaWFsX2NsaWNrOiAnYXNzZXRzL2F1ZGlvL2RpYWxfY2xpY2sud2F2JyxcbiAgICAgICAgICBkaWFsX2xvY2s6ICdhc3NldHMvYXVkaW8vZGlhbF9sb2NrLndhdicsXG4gICAgICAgICAgY2FyZF9mbGlwOiAnYXNzZXRzL2F1ZGlvL2NhcmRfZmxpcC53YXYnLFxuICAgICAgICAgIGF1ZGllbmNlX3NoaWZ0OiAnYXNzZXRzL2F1ZGlvL2F1ZGllbmNlX3NoaWZ0LndhdicsXG4gICAgICAgICAgb3ZhdGlvbjogJ2Fzc2V0cy9hdWRpby9vdmF0aW9uLndhdicsXG4gICAgICAgICAgaGVja2xlOiAnYXNzZXRzL2F1ZGlvL2hlY2tsZS53YXYnLFxuICAgICAgICAgIG5ld3NfZmxhc2g6ICdhc3NldHMvYXVkaW8vbmV3c19mbGFzaC53YXYnLFxuICAgICAgICAgIGJsdWVwcmludF91bmxvY2s6ICdhc3NldHMvYXVkaW8vYmx1ZXByaW50X3VubG9jay53YXYnLFxuICAgICAgICB9KVxuICAgICAgICAudGhlbigoKSA9PiB7XG4gICAgICAgICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgICAgICB9KVxuICAgICAgICAuY2F0Y2goKCkgPT4ge1xuICAgICAgICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICAgICAgfSk7XG4gICAgfVxuICAgIGF3YWl0IHRoaXMubG9hZGluZ1Byb21pc2U7XG4gIH1cblxuICBwdWJsaWMgcGxheVNmeChuYW1lOiBTZnhOYW1lLCBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IHJhdGU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlciB9KTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkge1xuICAgICAgdm9pZCB0aGlzLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRyeSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngobmFtZSwgb3B0cyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTYWZlIGZhbGxiYWNrXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbmV4dCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiBuZXh0O1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5kaXNwb3NlKCk7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IHdhclJvb21BdWRpbyA9IG5ldyBXYXJSb29tQXVkaW8oKTtcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IFNDRU5BUklPUyB9IGZyb20gJy4vZGF0YS9zY2VuYXJpb3MnO1xuaW1wb3J0IHsgd2FyUm9vbUF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgdHlwZSB7XG4gIEF1ZGllbmNlSWQsXG4gIERlbGl2ZXJ5UmVzdWx0LFxuICBEaWFsS2V5LFxuICBHYW1lU2NyZWVuLFxuICBHYW1lU25hcHNob3QsXG4gIFJvdW5kUGhhc2UsXG4gIFNhdmVQcm9ncmVzcyxcbiAgU2NlbmFyaW9EYXRhLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IERJQUxfS0VZUzogRGlhbEtleVtdID0gWydzcGVha2VyJywgJ2F1ZGllbmNlJywgJ3B1cnBvc2UnLCAnZXhpZ2VuY2UnLCAnY29udGV4dCddO1xuXG5jb25zdCBERUZBVUxUX1BST0dSRVNTOiBTYXZlUHJvZ3Jlc3MgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGJlc3RTY29yZTogMCxcbiAgdG90YWxPdmF0aW9uczogMCxcbiAgdW5sb2NrZWRCbHVlcHJpbnRzOiBbXSxcbiAgY29tcGxldGVkU2NlbmFyaW9zOiBbXSxcbn07XG5cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZUV2ZW50cyB7XG4gIGNoYW5nZTogKHNuYXBzaG90OiBHYW1lU25hcHNob3QpID0+IHZvaWQ7XG4gIHJlYWN0aW9uOiAodGllcjogJ292YXRpb24nIHwgJ21lYXN1cmVkJyB8ICdoZWNrbGUnLCByZXN1bHQ6IERlbGl2ZXJ5UmVzdWx0KSA9PiB2b2lkO1xuICBkaXNydXB0aW9uOiAoa2luZDogJ25ld3NfZmxhc2gnIHwgJ3JpdmFsX2NoYWxsZW5nZXInKSA9PiB2b2lkO1xuICBkaWFsUHVsc2U6IChkaWFsOiBEaWFsS2V5LCBtYXRjaGVkOiBib29sZWFuKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgR2FtZUNvbnRyb2xsZXIgZXh0ZW5kcyBFdmVudEVtaXR0ZXI8R2FtZUV2ZW50cz4ge1xuICBwdWJsaWMgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHVibGljIHBoYXNlOiBSb3VuZFBoYXNlID0gJ2NhbGlicmF0ZSc7XG4gIHB1YmxpYyBzY29yZSA9IDA7XG4gIHB1YmxpYyBsaXZlcyA9IDM7XG4gIHB1YmxpYyByZWFkb25seSBtYXhMaXZlcyA9IDM7XG4gIHB1YmxpYyBvdmF0aW9ucyA9IDA7XG4gIHB1YmxpYyBzdHJlYWsgPSAwO1xuICBwdWJsaWMgc2NlbmFyaW9JbmRleCA9IDA7XG4gIHB1YmxpYyBwYXVzZWQgPSBmYWxzZTtcblxuICBwdWJsaWMgc2VsZWN0ZWREaWFsczogUmVjb3JkPERpYWxLZXksIHN0cmluZz4gPSB7XG4gICAgc3BlYWtlcjogJycsXG4gICAgYXVkaWVuY2U6ICcnLFxuICAgIHB1cnBvc2U6ICcnLFxuICAgIGV4aWdlbmNlOiAnJyxcbiAgICBjb250ZXh0OiAnJyxcbiAgfTtcbiAgcHVibGljIGRpYWxzTG9ja2VkID0gZmFsc2U7XG4gIHB1YmxpYyBkaWFsQWNjdXJhY3kgPSAwO1xuXG4gIHB1YmxpYyBhY3RpdmVBdWRpZW5jZTogQXVkaWVuY2VJZCA9ICdkb2Nrd29ya2Vycyc7XG4gIHB1YmxpYyBzZWxlY3RlZE9wZW5pbmdJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHB1YmxpYyBzZWxlY3RlZEV2aWRlbmNlSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuXG4gIHB1YmxpYyBkaXNydXB0aW9uVHJpZ2dlcmVkID0gZmFsc2U7XG4gIHB1YmxpYyBkaXNydXB0aW9uUmVtYWluaW5nU2VjID0gMDtcblxuICBwdWJsaWMgbGFzdFJlc3VsdDogRGVsaXZlcnlSZXN1bHQgfCBudWxsID0gbnVsbDtcbiAgcHVibGljIHByb2dyZXNzOiBTYXZlUHJvZ3Jlc3MgPSB7IC4uLkRFRkFVTFRfUFJPR1JFU1MgfTtcblxuICBwcml2YXRlIHVuc3Vic2NyaWJlQXV0b1NhdmU6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCk7XG4gICAgdGhpcy5sb2FkU2NlbmFyaW9TdGF0ZSgwKTtcbiAgICB2b2lkIHRoaXMuaHlkcmF0ZVByb2dyZXNzKCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVQcm9ncmVzcygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZVByb2dyZXNzPj4oJ3J0Y19wcm9ncmVzc192MScsIERFRkFVTFRfUFJPR1JFU1MpO1xuICAgICAgaWYgKHJhdyAmJiB0eXBlb2YgcmF3ID09PSAnb2JqZWN0Jykge1xuICAgICAgICB0aGlzLnByb2dyZXNzID0ge1xuICAgICAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICAgICAgYmVzdFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3LmJlc3RTY29yZSkgPyBOdW1iZXIocmF3LmJlc3RTY29yZSkgOiAwLFxuICAgICAgICAgIHRvdGFsT3ZhdGlvbnM6IE51bWJlci5pc0Zpbml0ZShyYXcudG90YWxPdmF0aW9ucykgPyBOdW1iZXIocmF3LnRvdGFsT3ZhdGlvbnMpIDogMCxcbiAgICAgICAgICB1bmxvY2tlZEJsdWVwcmludHM6IEFycmF5LmlzQXJyYXkocmF3LnVubG9ja2VkQmx1ZXByaW50cykgPyBbLi4ucmF3LnVubG9ja2VkQmx1ZXByaW50c10gOiBbXSxcbiAgICAgICAgICBjb21wbGV0ZWRTY2VuYXJpb3M6IEFycmF5LmlzQXJyYXkocmF3LmNvbXBsZXRlZFNjZW5hcmlvcykgPyBbLi4ucmF3LmNvbXBsZXRlZFNjZW5hcmlvc10gOiBbXSxcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoXG4gICAgICAgICgpID0+ICh7IHJ0Y19wcm9ncmVzc192MTogdGhpcy5wcm9ncmVzcyB9KSxcbiAgICAgICAgeyBpbnRlcnZhbE1zOiAxMjAwMCwga2V5OiAncnRjX3Byb2dyZXNzX3YxJyB9XG4gICAgICApO1xuICAgICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBLZWVwIGRlZmF1bHRzXG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwZXJzaXN0UHJvZ3Jlc3MoKTogdm9pZCB7XG4gICAgdGhpcy5wcm9ncmVzcy5iZXN0U2NvcmUgPSBNYXRoLm1heCh0aGlzLnByb2dyZXNzLmJlc3RTY29yZSwgdGhpcy5zY29yZSk7XG4gICAgdm9pZCBzYXZlU3RhdGUoJ3J0Y19wcm9ncmVzc192MScsIHRoaXMucHJvZ3Jlc3MpLmNhdGNoKCgpID0+IHt9KTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRDYW1wYWlnblF1ZXVlKCk6IFNjZW5hcmlvRGF0YVtdIHtcbiAgICByZXR1cm4gU0NFTkFSSU9TLmZpbHRlcihcbiAgICAgIChzKSA9PlxuICAgICAgICBzLnRpZXIgPCAzIHx8XG4gICAgICAgIHRoaXMucHJvZ3Jlc3MudW5sb2NrZWRCbHVlcHJpbnRzLmluY2x1ZGVzKHMuaWQpIHx8XG4gICAgICAgIChzLmJsdWVwcmludFVubG9ja092YXRpb25zICE9PSB1bmRlZmluZWQgJiYgdGhpcy5vdmF0aW9ucyA+PSBzLmJsdWVwcmludFVubG9ja092YXRpb25zKVxuICAgICk7XG4gIH1cblxuICBwdWJsaWMgZ2V0U2NlbmFyaW8oKTogU2NlbmFyaW9EYXRhIHtcbiAgICBjb25zdCBxdWV1ZSA9IHRoaXMuZ2V0Q2FtcGFpZ25RdWV1ZSgpO1xuICAgIGNvbnN0IGlkeCA9IE1hdGgubWF4KDAsIE1hdGgubWluKHRoaXMuc2NlbmFyaW9JbmRleCwgcXVldWUubGVuZ3RoIC0gMSkpO1xuICAgIHJldHVybiBxdWV1ZVtpZHhdO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0Q2FtcGFpZ24oc3BlY2lmaWNTY2VuYXJpb0lkPzogc3RyaW5nKTogdm9pZCB7XG4gICAgdm9pZCB3YXJSb29tQXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICB3YXJSb29tQXVkaW8ucGxheVNmeCgnY2FyZF9mbGlwJyk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5saXZlcyA9IHRoaXMubWF4TGl2ZXM7XG4gICAgdGhpcy5vdmF0aW9ucyA9IDA7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG5cbiAgICBjb25zdCBxdWV1ZSA9IHRoaXMuZ2V0Q2FtcGFpZ25RdWV1ZSgpO1xuICAgIGxldCBzdGFydElkeCA9IDA7XG4gICAgaWYgKHNwZWNpZmljU2NlbmFyaW9JZCkge1xuICAgICAgY29uc3QgZm91bmQgPSBxdWV1ZS5maW5kSW5kZXgoKHMpID0+IHMuaWQgPT09IHNwZWNpZmljU2NlbmFyaW9JZCk7XG4gICAgICBpZiAoZm91bmQgPj0gMCkgc3RhcnRJZHggPSBmb3VuZDtcbiAgICB9XG4gICAgdGhpcy5sb2FkU2NlbmFyaW9TdGF0ZShzdGFydElkeCk7XG4gICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gIH1cblxuICBwdWJsaWMgbG9hZFNjZW5hcmlvU3RhdGUoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHF1ZXVlID0gdGhpcy5nZXRDYW1wYWlnblF1ZXVlKCk7XG4gICAgdGhpcy5zY2VuYXJpb0luZGV4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oaW5kZXgsIHF1ZXVlLmxlbmd0aCAtIDEpKTtcbiAgICBjb25zdCBzID0gcXVldWVbdGhpcy5zY2VuYXJpb0luZGV4XTtcbiAgICB0aGlzLnBoYXNlID0gJ2NhbGlicmF0ZSc7XG4gICAgdGhpcy5kaWFsc0xvY2tlZCA9IGZhbHNlO1xuICAgIHRoaXMuZGlhbEFjY3VyYWN5ID0gMDtcbiAgICB0aGlzLmFjdGl2ZUF1ZGllbmNlID0gcy5wcmltYXJ5QXVkaWVuY2U7XG4gICAgdGhpcy5zZWxlY3RlZE9wZW5pbmdJZCA9IG51bGw7XG4gICAgdGhpcy5zZWxlY3RlZEV2aWRlbmNlSWQgPSBudWxsO1xuICAgIHRoaXMuZGlzcnVwdGlvblRyaWdnZXJlZCA9IGZhbHNlO1xuICAgIHRoaXMuZGlzcnVwdGlvblJlbWFpbmluZ1NlYyA9IDA7XG4gICAgdGhpcy5sYXN0UmVzdWx0ID0gbnVsbDtcblxuICAgIC8vIEluaXRpYWxpemUgZWFjaCBkaWFsIHRvIGEgbm9uLWNvcnJlY3Qgb3B0aW9uIHNvIHBsYXllciBjYWxpYnJhdGVzIGludGVudGlvbmFsbHlcbiAgICBmb3IgKGNvbnN0IGtleSBvZiBESUFMX0tFWVMpIHtcbiAgICAgIGNvbnN0IG9wdHMgPSBzLmRpYWxzW2tleV07XG4gICAgICBjb25zdCBub25Db3JyZWN0ID0gb3B0cy5maW5kKChvKSA9PiBvLmlkICE9PSBzLmNvcnJlY3REaWFsc1trZXldKTtcbiAgICAgIHRoaXMuc2VsZWN0ZWREaWFsc1trZXldID0gbm9uQ29ycmVjdCA/IG5vbkNvcnJlY3QuaWQgOiBvcHRzWzBdLmlkO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBjeWNsZURpYWwoa2V5OiBEaWFsS2V5LCBkaXI6IDEgfCAtMSA9IDEpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmRpYWxzTG9ja2VkIHx8IHRoaXMucGhhc2UgIT09ICdjYWxpYnJhdGUnKSByZXR1cm47XG4gICAgY29uc3QgcyA9IHRoaXMuZ2V0U2NlbmFyaW8oKTtcbiAgICBjb25zdCBvcHRzID0gcy5kaWFsc1trZXldO1xuICAgIGNvbnN0IGN1cnJJZHggPSBvcHRzLmZpbmRJbmRleCgobykgPT4gby5pZCA9PT0gdGhpcy5zZWxlY3RlZERpYWxzW2tleV0pO1xuICAgIGNvbnN0IG5leHRJZHggPSAoY3VycklkeCArIGRpciArIG9wdHMubGVuZ3RoKSAlIG9wdHMubGVuZ3RoO1xuICAgIHRoaXMuc2VsZWN0ZWREaWFsc1trZXldID0gb3B0c1tuZXh0SWR4XS5pZDtcbiAgICBjb25zdCBtYXRjaGVkID0gdGhpcy5zZWxlY3RlZERpYWxzW2tleV0gPT09IHMuY29ycmVjdERpYWxzW2tleV07XG4gICAgd2FyUm9vbUF1ZGlvLnBsYXlTZngoJ2RpYWxfY2xpY2snLCB7IHJhdGU6IG1hdGNoZWQgPyAxLjEyIDogMC45NiB9KTtcbiAgICB0aGlzLmVtaXQoJ2RpYWxQdWxzZScsIGtleSwgbWF0Y2hlZCk7XG4gICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0RGlhbE9wdGlvbihrZXk6IERpYWxLZXksIG9wdGlvbklkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmRpYWxzTG9ja2VkIHx8IHRoaXMucGhhc2UgIT09ICdjYWxpYnJhdGUnKSByZXR1cm47XG4gICAgY29uc3QgcyA9IHRoaXMuZ2V0U2NlbmFyaW8oKTtcbiAgICBpZiAoIXMuZGlhbHNba2V5XS5zb21lKChvKSA9PiBvLmlkID09PSBvcHRpb25JZCkpIHJldHVybjtcbiAgICB0aGlzLnNlbGVjdGVkRGlhbHNba2V5XSA9IG9wdGlvbklkO1xuICAgIGNvbnN0IG1hdGNoZWQgPSBvcHRpb25JZCA9PT0gcy5jb3JyZWN0RGlhbHNba2V5XTtcbiAgICB3YXJSb29tQXVkaW8ucGxheVNmeCgnZGlhbF9jbGljaycsIHsgcmF0ZTogbWF0Y2hlZCA/IDEuMTIgOiAwLjk2IH0pO1xuICAgIHRoaXMuZW1pdCgnZGlhbFB1bHNlJywga2V5LCBtYXRjaGVkKTtcbiAgICB0aGlzLmVtaXRDaGFuZ2UoKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRNYXRjaGVkRGlhbENvdW50KCk6IG51bWJlciB7XG4gICAgY29uc3QgcyA9IHRoaXMuZ2V0U2NlbmFyaW8oKTtcbiAgICBsZXQgY291bnQgPSAwO1xuICAgIGZvciAoY29uc3Qga2V5IG9mIERJQUxfS0VZUykge1xuICAgICAgaWYgKHRoaXMuc2VsZWN0ZWREaWFsc1trZXldID09PSBzLmNvcnJlY3REaWFsc1trZXldKSBjb3VudCsrO1xuICAgIH1cbiAgICByZXR1cm4gY291bnQ7XG4gIH1cblxuICBwdWJsaWMgbG9ja0RpYWxzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGhhc2UgIT09ICdjYWxpYnJhdGUnKSByZXR1cm47XG4gICAgY29uc3QgcyA9IHRoaXMuZ2V0U2NlbmFyaW8oKTtcbiAgICB0aGlzLmRpYWxzTG9ja2VkID0gdHJ1ZTtcbiAgICBjb25zdCBtYXRjaGVkID0gdGhpcy5nZXRNYXRjaGVkRGlhbENvdW50KCk7XG4gICAgdGhpcy5kaWFsQWNjdXJhY3kgPSBNYXRoLnJvdW5kKChtYXRjaGVkIC8gRElBTF9LRVlTLmxlbmd0aCkgKiAxMDApO1xuICAgIC8vIFN5bmMgYWN0aXZlIGF1ZGllbmNlIHRvIHRoZSBhdWRpZW5jZSBkaWFsIHRoZXkgbG9ja2VkIGlmIHZhbGlkIGluIHNjZW5hcmlvLCBlbHNlIHByaW1hcnlcbiAgICBjb25zdCBkaWFsQXVkID0gdGhpcy5zZWxlY3RlZERpYWxzLmF1ZGllbmNlIGFzIEF1ZGllbmNlSWQ7XG4gICAgaWYgKHMuYXVkaWVuY2VzLnNvbWUoKGEpID0+IGEuaWQgPT09IGRpYWxBdWQpKSB7XG4gICAgICB0aGlzLmFjdGl2ZUF1ZGllbmNlID0gZGlhbEF1ZDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hY3RpdmVBdWRpZW5jZSA9IHMucHJpbWFyeUF1ZGllbmNlO1xuICAgIH1cbiAgICB0aGlzLnBoYXNlID0gJ2RyYWZ0JztcbiAgICB3YXJSb29tQXVkaW8ucGxheVNmeCgnZGlhbF9sb2NrJyk7XG4gICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gIH1cblxuICBwdWJsaWMgc2hpZnRBdWRpZW5jZShhdWRpZW5jZUlkOiBBdWRpZW5jZUlkKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgKHRoaXMucGhhc2UgIT09ICdkcmFmdCcgJiYgdGhpcy5waGFzZSAhPT0gJ2Rpc3J1cHRpb24nKSkgcmV0dXJuO1xuICAgIGNvbnN0IHMgPSB0aGlzLmdldFNjZW5hcmlvKCk7XG4gICAgaWYgKCFzLmF1ZGllbmNlcy5zb21lKChhKSA9PiBhLmlkID09PSBhdWRpZW5jZUlkKSkgcmV0dXJuO1xuICAgIGlmICh0aGlzLmFjdGl2ZUF1ZGllbmNlID09PSBhdWRpZW5jZUlkKSByZXR1cm47XG4gICAgdGhpcy5hY3RpdmVBdWRpZW5jZSA9IGF1ZGllbmNlSWQ7XG4gICAgd2FyUm9vbUF1ZGlvLnBsYXlTZngoJ2F1ZGllbmNlX3NoaWZ0Jyk7XG4gICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gIH1cblxuICBwdWJsaWMgc2VsZWN0T3BlbmluZyhpZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgKHRoaXMucGhhc2UgIT09ICdkcmFmdCcgJiYgdGhpcy5waGFzZSAhPT0gJ2Rpc3J1cHRpb24nKSkgcmV0dXJuO1xuICAgIHRoaXMuc2VsZWN0ZWRPcGVuaW5nSWQgPSBpZDtcbiAgICB3YXJSb29tQXVkaW8ucGxheVNmeCgnY2FyZF9mbGlwJywgeyByYXRlOiAxLjA0IH0pO1xuICAgIHRoaXMuZW1pdENoYW5nZSgpO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdEV2aWRlbmNlKGlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCAodGhpcy5waGFzZSAhPT0gJ2RyYWZ0JyAmJiB0aGlzLnBoYXNlICE9PSAnZGlzcnVwdGlvbicpKSByZXR1cm47XG4gICAgdGhpcy5zZWxlY3RlZEV2aWRlbmNlSWQgPSBpZDtcbiAgICB3YXJSb29tQXVkaW8ucGxheVNmeCgnY2FyZF9mbGlwJywgeyByYXRlOiAwLjk0IH0pO1xuICAgIHRoaXMuZW1pdENoYW5nZSgpO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJEaXNydXB0aW9uKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuZGlzcnVwdGlvblRyaWdnZXJlZCkgcmV0dXJuO1xuICAgIGNvbnN0IHMgPSB0aGlzLmdldFNjZW5hcmlvKCk7XG4gICAgdGhpcy5kaXNydXB0aW9uVHJpZ2dlcmVkID0gdHJ1ZTtcbiAgICB0aGlzLnBoYXNlID0gJ2Rpc3J1cHRpb24nO1xuICAgIHRoaXMuZGlzcnVwdGlvblJlbWFpbmluZ1NlYyA9IHMuZGlzcnVwdGlvbi50aW1lTGltaXRTZWM7XG4gICAgLy8gU2hpZnQgdGhlIGFjdGl2ZSBoYWxsIGF1ZGllbmNlIHRvIHRoZSBkaXNydXB0ZWQgYXVkaWVuY2Ugc28gdGhlIHBsYXllciBpbW1lZGlhdGVseSBzZWVzIHRoZSBuZXcgcm9vbVxuICAgIHRoaXMuYWN0aXZlQXVkaWVuY2UgPSBzLmRpc3J1cHRpb24uZm9yY2VkQXVkaWVuY2U7XG4gICAgd2FyUm9vbUF1ZGlvLnBsYXlTZngoJ25ld3NfZmxhc2gnKTtcbiAgICB0aGlzLmVtaXQoJ2Rpc3J1cHRpb24nLCBzLmRpc3J1cHRpb24ua2luZCk7XG4gICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gIH1cblxuICBwdWJsaWMgZGVsaXZlckFkZHJlc3MoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2NhbGlicmF0ZScpIHtcbiAgICAgIHRoaXMubG9ja0RpYWxzKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICghdGhpcy5zZWxlY3RlZE9wZW5pbmdJZCB8fCAhdGhpcy5zZWxlY3RlZEV2aWRlbmNlSWQpIHJldHVybjtcblxuICAgIC8vIE9uIGZpcnN0IGRlbGl2ZXJ5IGF0dGVtcHQgaW4gZHJhZnQgcGhhc2UsIHRyaWdnZXIgdGhlIG1pZC1zZXNzaW9uIGRpc3J1cHRpb24hXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdkcmFmdCcgJiYgIXRoaXMuZGlzcnVwdGlvblRyaWdnZXJlZCkge1xuICAgICAgdGhpcy50cmlnZ2VyRGlzcnVwdGlvbigpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnZGlzcnVwdGlvbicgJiYgdGhpcy5waGFzZSAhPT0gJ2RyYWZ0JykgcmV0dXJuO1xuICAgIHRoaXMuZXZhbHVhdGVEZWxpdmVyeSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBldmFsdWF0ZURlbGl2ZXJ5KCk6IHZvaWQge1xuICAgIGNvbnN0IHMgPSB0aGlzLmdldFNjZW5hcmlvKCk7XG4gICAgY29uc3QgdGFyZ2V0QXVkaWVuY2U6IEF1ZGllbmNlSWQgPSB0aGlzLmRpc3J1cHRpb25UcmlnZ2VyZWRcbiAgICAgID8gcy5kaXNydXB0aW9uLmZvcmNlZEF1ZGllbmNlXG4gICAgICA6IHRoaXMuYWN0aXZlQXVkaWVuY2U7XG5cbiAgICBjb25zdCBvcGVuaW5nID0gcy5vcGVuaW5ncy5maW5kKChvKSA9PiBvLmlkID09PSB0aGlzLnNlbGVjdGVkT3BlbmluZ0lkKSA/PyBzLm9wZW5pbmdzWzBdO1xuICAgIGNvbnN0IGV2aWRlbmNlID0gcy5ldmlkZW5jZXMuZmluZCgoZSkgPT4gZS5pZCA9PT0gdGhpcy5zZWxlY3RlZEV2aWRlbmNlSWQpID8/IHMuZXZpZGVuY2VzWzBdO1xuXG4gICAgbGV0IG9wZW5pbmdQdHMgPSAwO1xuICAgIGlmIChvcGVuaW5nLmJlc3RGb3IgPT09IHRhcmdldEF1ZGllbmNlKSBvcGVuaW5nUHRzID0gNTA7XG4gICAgZWxzZSBpZiAob3BlbmluZy5zZWNvbmRhcnlGb3IgPT09IHRhcmdldEF1ZGllbmNlKSBvcGVuaW5nUHRzID0gMjU7XG5cbiAgICBsZXQgZXZpZGVuY2VQdHMgPSAwO1xuICAgIGlmIChldmlkZW5jZS5iZXN0Rm9yID09PSB0YXJnZXRBdWRpZW5jZSkgZXZpZGVuY2VQdHMgPSA1MDtcbiAgICBlbHNlIGlmIChldmlkZW5jZS5zZWNvbmRhcnlGb3IgPT09IHRhcmdldEF1ZGllbmNlKSBldmlkZW5jZVB0cyA9IDI1O1xuXG4gICAgY29uc3QgZHJhZnRTY29yZVBjdCA9IG9wZW5pbmdQdHMgKyBldmlkZW5jZVB0cztcbiAgICAvLyBQZW5hbGl6ZSBzbGlnaHRseSBpZiBwbGF5ZXIgbWFudWFsbHkgc2hpZnRlZCBhd2F5IGZyb20gdGhlIGRpc3J1cHRlZCBhdWRpZW5jZVxuICAgIGNvbnN0IGF1ZGllbmNlUGVuYWx0eSA9XG4gICAgICB0aGlzLmRpc3J1cHRpb25UcmlnZ2VyZWQgJiYgdGhpcy5hY3RpdmVBdWRpZW5jZSAhPT0gdGFyZ2V0QXVkaWVuY2UgPyAxNSA6IDA7XG5cbiAgICBjb25zdCBhbGlnbm1lbnRQY3QgPSBNYXRoLm1heChcbiAgICAgIDAsXG4gICAgICBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQodGhpcy5kaWFsQWNjdXJhY3kgKiAwLjM1ICsgZHJhZnRTY29yZVBjdCAqIDAuNjUpIC0gYXVkaWVuY2VQZW5hbHR5KVxuICAgICk7XG5cbiAgICBjb25zdCBhdWROYW1lID0gcy5hdWRpZW5jZXMuZmluZCgoYSkgPT4gYS5pZCA9PT0gdGFyZ2V0QXVkaWVuY2UpPy5uYW1lID8/IHRhcmdldEF1ZGllbmNlO1xuICAgIGxldCB0aWVyOiAnb3ZhdGlvbicgfCAnbWVhc3VyZWQnIHwgJ2hlY2tsZSc7XG4gICAgbGV0IHBvaW50c0Vhcm5lZCA9IDA7XG4gICAgbGV0IGhlYWRsaW5lID0gJyc7XG4gICAgbGV0IHF1b3RlID0gJyc7XG4gICAgbGV0IGV4cGxhbmF0aW9uID0gJyc7XG4gICAgbGV0IHVubG9ja2VkQmx1ZXByaW50VGl0bGU6IHN0cmluZyB8IHVuZGVmaW5lZDtcblxuICAgIGlmIChhbGlnbm1lbnRQY3QgPj0gODUpIHtcbiAgICAgIHRpZXIgPSAnb3ZhdGlvbic7XG4gICAgICB0aGlzLm92YXRpb25zICs9IDE7XG4gICAgICB0aGlzLnN0cmVhayArPSAxO1xuICAgICAgY29uc3Qgc3BlZWRCb251cyA9IHRoaXMuZGlzcnVwdGlvblRyaWdnZXJlZCA/IE1hdGgucm91bmQodGhpcy5kaXNydXB0aW9uUmVtYWluaW5nU2VjICogMTIpIDogMDtcbiAgICAgIHBvaW50c0Vhcm5lZCA9IDQwMCArIGFsaWdubWVudFBjdCAqIDQgKyB0aGlzLnN0cmVhayAqIDc1ICsgc3BlZWRCb251cztcbiAgICAgIHRoaXMuc2NvcmUgKz0gcG9pbnRzRWFybmVkO1xuICAgICAgaGVhZGxpbmUgPSAnU1RBTkRJTkcgT1ZBVElPTic7XG4gICAgICBxdW90ZSA9IHMub3ZhdGlvblF1b3RlO1xuICAgICAgZXhwbGFuYXRpb24gPSBgJHtvcGVuaW5nLmZlZWRiYWNrSGl0fSAke2V2aWRlbmNlLmZlZWRiYWNrSGl0fWA7XG5cbiAgICAgIGlmICghdGhpcy5wcm9ncmVzcy5jb21wbGV0ZWRTY2VuYXJpb3MuaW5jbHVkZXMocy5pZCkpIHtcbiAgICAgICAgdGhpcy5wcm9ncmVzcy5jb21wbGV0ZWRTY2VuYXJpb3MucHVzaChzLmlkKTtcbiAgICAgIH1cbiAgICAgIHRoaXMucHJvZ3Jlc3MudG90YWxPdmF0aW9ucyArPSAxO1xuXG4gICAgICAvLyBDaGVjayBoaWdoLXRpZXIgYmx1ZXByaW50IHVubG9ja3NcbiAgICAgIGZvciAoY29uc3QgYnAgb2YgU0NFTkFSSU9TKSB7XG4gICAgICAgIGlmIChcbiAgICAgICAgICBicC50aWVyID09PSAzICYmXG4gICAgICAgICAgYnAuYmx1ZXByaW50VW5sb2NrT3ZhdGlvbnMgIT09IHVuZGVmaW5lZCAmJlxuICAgICAgICAgIHRoaXMub3ZhdGlvbnMgPj0gYnAuYmx1ZXByaW50VW5sb2NrT3ZhdGlvbnMgJiZcbiAgICAgICAgICAhdGhpcy5wcm9ncmVzcy51bmxvY2tlZEJsdWVwcmludHMuaW5jbHVkZXMoYnAuaWQpXG4gICAgICAgICkge1xuICAgICAgICAgIHRoaXMucHJvZ3Jlc3MudW5sb2NrZWRCbHVlcHJpbnRzLnB1c2goYnAuaWQpO1xuICAgICAgICAgIHVubG9ja2VkQmx1ZXByaW50VGl0bGUgPSBicC50aXRsZTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICB3YXJSb29tQXVkaW8ucGxheVNmeCgnb3ZhdGlvbicpO1xuICAgICAgaWYgKHVubG9ja2VkQmx1ZXByaW50VGl0bGUpIHtcbiAgICAgICAgc2V0VGltZW91dCgoKSA9PiB3YXJSb29tQXVkaW8ucGxheVNmeCgnYmx1ZXByaW50X3VubG9jaycpLCA0NTApO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoYWxpZ25tZW50UGN0ID49IDYwKSB7XG4gICAgICB0aWVyID0gJ21lYXN1cmVkJztcbiAgICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICAgIHBvaW50c0Vhcm5lZCA9IDE4MCArIGFsaWdubWVudFBjdCAqIDI7XG4gICAgICB0aGlzLnNjb3JlICs9IHBvaW50c0Vhcm5lZDtcbiAgICAgIGhlYWRsaW5lID0gJ01FQVNVUkVEIFJFQ0VQVElPTic7XG4gICAgICBxdW90ZSA9IHMuZWRpdG9yaWFsQ3JpdGlxdWVzW3RhcmdldEF1ZGllbmNlXSB8fCAnUE9MSVRFIEFQUExBVVNFIFx1MDBCNyBNSVhFRCBSRVZJRVdTJztcbiAgICAgIGNvbnN0IG9wZW5Ob3RlID0gb3BlbmluZy5iZXN0Rm9yID09PSB0YXJnZXRBdWRpZW5jZSA/IG9wZW5pbmcuZmVlZGJhY2tIaXQgOiBvcGVuaW5nLmZlZWRiYWNrTWlzcztcbiAgICAgIGNvbnN0IGV2Tm90ZSA9IGV2aWRlbmNlLmJlc3RGb3IgPT09IHRhcmdldEF1ZGllbmNlID8gZXZpZGVuY2UuZmVlZGJhY2tIaXQgOiBldmlkZW5jZS5mZWVkYmFja01pc3M7XG4gICAgICBleHBsYW5hdGlvbiA9IGBBdWRpZW5jZSAoJHthdWROYW1lfSkgd2FudGVkIHRpZ2h0ZXIgYWxpZ25tZW50OiAke29wZW5Ob3RlfSAke2V2Tm90ZX1gO1xuICAgICAgaWYgKCF0aGlzLnByb2dyZXNzLmNvbXBsZXRlZFNjZW5hcmlvcy5pbmNsdWRlcyhzLmlkKSkge1xuICAgICAgICB0aGlzLnByb2dyZXNzLmNvbXBsZXRlZFNjZW5hcmlvcy5wdXNoKHMuaWQpO1xuICAgICAgfVxuICAgICAgd2FyUm9vbUF1ZGlvLnBsYXlTZngoJ2RpYWxfbG9jaycsIHsgcmF0ZTogMC44NSB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGllciA9ICdoZWNrbGUnO1xuICAgICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgICAgdGhpcy5saXZlcyA9IE1hdGgubWF4KDAsIHRoaXMubGl2ZXMgLSAxKTtcbiAgICAgIHBvaW50c0Vhcm5lZCA9IDQwO1xuICAgICAgdGhpcy5zY29yZSArPSBwb2ludHNFYXJuZWQ7XG4gICAgICBoZWFkbGluZSA9ICdIRUNLTEVSIE9VVEJVUlNUICYgRURJVE9SSUFMIENSSVRJUVVFJztcbiAgICAgIHF1b3RlID0gYCR7cy5oZWNrbGVyUXVvdGVzW3RhcmdldEF1ZGllbmNlXX0gIFx1MjAxNCAgJHtzLmVkaXRvcmlhbENyaXRpcXVlc1t0YXJnZXRBdWRpZW5jZV19YDtcbiAgICAgIGNvbnN0IG9wZW5Ob3RlID0gb3BlbmluZy5iZXN0Rm9yID09PSB0YXJnZXRBdWRpZW5jZSA/IG9wZW5pbmcuZmVlZGJhY2tIaXQgOiBvcGVuaW5nLmZlZWRiYWNrTWlzcztcbiAgICAgIGNvbnN0IGV2Tm90ZSA9IGV2aWRlbmNlLmJlc3RGb3IgPT09IHRhcmdldEF1ZGllbmNlID8gZXZpZGVuY2UuZmVlZGJhY2tIaXQgOiBldmlkZW5jZS5mZWVkYmFja01pc3M7XG4gICAgICBleHBsYW5hdGlvbiA9IGBNaXNzZWQgY29yZSB2YWx1ZXMgb2YgJHthdWROYW1lfTogJHtvcGVuTm90ZX0gJHtldk5vdGV9YDtcbiAgICAgIHdhclJvb21BdWRpby5wbGF5U2Z4KCdoZWNrbGUnKTtcbiAgICB9XG5cbiAgICB0aGlzLmxhc3RSZXN1bHQgPSB7XG4gICAgICBhbGlnbm1lbnRQY3QsXG4gICAgICBkaWFsU2NvcmVQY3Q6IHRoaXMuZGlhbEFjY3VyYWN5LFxuICAgICAgZHJhZnRTY29yZVBjdCxcbiAgICAgIHRpZXIsXG4gICAgICBwb2ludHNFYXJuZWQsXG4gICAgICBoZWFkbGluZSxcbiAgICAgIHF1b3RlLFxuICAgICAgZXhwbGFuYXRpb24sXG4gICAgICB1bmxvY2tlZEJsdWVwcmludFRpdGxlLFxuICAgIH07XG5cbiAgICB0aGlzLnBoYXNlID0gJ3Jlc3VsdCc7XG4gICAgdGhpcy5wZXJzaXN0UHJvZ3Jlc3MoKTtcbiAgICB0aGlzLmVtaXQoJ3JlYWN0aW9uJywgdGllciwgdGhpcy5sYXN0UmVzdWx0KTtcbiAgICB0aGlzLmVtaXRDaGFuZ2UoKTtcbiAgfVxuXG4gIHB1YmxpYyBhZHZhbmNlQWZ0ZXJSZXN1bHQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5waGFzZSAhPT0gJ3Jlc3VsdCcpIHJldHVybjtcbiAgICBpZiAodGhpcy5saXZlcyA8PSAwKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLnBlcnNpc3RQcm9ncmVzcygpO1xuICAgICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgcXVldWUgPSB0aGlzLmdldENhbXBhaWduUXVldWUoKTtcbiAgICBpZiAodGhpcy5zY2VuYXJpb0luZGV4ICsgMSA8IHF1ZXVlLmxlbmd0aCkge1xuICAgICAgd2FyUm9vbUF1ZGlvLnBsYXlTZngoJ2NhcmRfZmxpcCcpO1xuICAgICAgdGhpcy5sb2FkU2NlbmFyaW9TdGF0ZSh0aGlzLnNjZW5hcmlvSW5kZXggKyAxKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgICB0aGlzLnBlcnNpc3RQcm9ncmVzcygpO1xuICAgICAgd2FyUm9vbUF1ZGlvLnBsYXlTZngoJ292YXRpb24nKTtcbiAgICB9XG4gICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gIH1cblxuICBwdWJsaWMgcmV0cnlDdXJyZW50QnJpZWZpbmcoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5saXZlcyA8PSAwKSByZXR1cm47XG4gICAgd2FyUm9vbUF1ZGlvLnBsYXlTZngoJ2NhcmRfZmxpcCcpO1xuICAgIHRoaXMubG9hZFNjZW5hcmlvU3RhdGUodGhpcy5zY2VuYXJpb0luZGV4KTtcbiAgICB0aGlzLmVtaXRDaGFuZ2UoKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0U2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkIHx8IHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2Rpc3J1cHRpb24nICYmIHRoaXMuZGlzcnVwdGlvblJlbWFpbmluZ1NlYyA+IDApIHtcbiAgICAgIHRoaXMuZGlzcnVwdGlvblJlbWFpbmluZ1NlYyA9IE1hdGgubWF4KDAsIHRoaXMuZGlzcnVwdGlvblJlbWFpbmluZ1NlYyAtIGR0U2Vjb25kcyk7XG4gICAgICBpZiAodGhpcy5kaXNydXB0aW9uUmVtYWluaW5nU2VjIDw9IDApIHtcbiAgICAgICAgLy8gVGltZSBleHBpcmVkIGR1cmluZyBkaXNydXB0aW9uOiBhdXRvLWRlbGl2ZXIgY3VycmVudCBzcGVlY2hcbiAgICAgICAgdGhpcy5ldmFsdWF0ZURlbGl2ZXJ5KCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmVtaXRDaGFuZ2UoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgY29tcHV0ZUZ1bGNydW1UaWx0KCk6IG51bWJlciB7XG4gICAgY29uc3QgcyA9IHRoaXMuZ2V0U2NlbmFyaW8oKTtcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2NhbGlicmF0ZScpIHtcbiAgICAgIC8vIFRpbHQgc21vb3RobHkgYmFzZWQgb24gbWlzY2FsaWJyYXRlZCBkaWFsc1xuICAgICAgY29uc3QgbWF0Y2hlZCA9IHRoaXMuZ2V0TWF0Y2hlZERpYWxDb3VudCgpO1xuICAgICAgaWYgKG1hdGNoZWQgPT09IERJQUxfS0VZUy5sZW5ndGgpIHJldHVybiAwO1xuICAgICAgY29uc3QgZXJyID0gKERJQUxfS0VZUy5sZW5ndGggLSBtYXRjaGVkKSAvIERJQUxfS0VZUy5sZW5ndGg7XG4gICAgICBjb25zdCBkaXIgPSB0aGlzLnNlbGVjdGVkRGlhbHMuc3BlYWtlciA9PT0gcy5jb3JyZWN0RGlhbHMuc3BlYWtlciA/IDEgOiAtMTtcbiAgICAgIHJldHVybiBNYXRoLm1heCgtMC44NSwgTWF0aC5taW4oMC44NSwgZGlyICogZXJyICogMC43OCkpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAncmVzdWx0JyAmJiB0aGlzLmxhc3RSZXN1bHQpIHtcbiAgICAgIGlmICh0aGlzLmxhc3RSZXN1bHQudGllciA9PT0gJ292YXRpb24nKSByZXR1cm4gMDtcbiAgICAgIGlmICh0aGlzLmxhc3RSZXN1bHQudGllciA9PT0gJ21lYXN1cmVkJykgcmV0dXJuIDAuMjQ7XG4gICAgICByZXR1cm4gLTAuNzg7XG4gICAgfVxuXG4gICAgLy8gSW4gZHJhZnQgb3IgZGlzcnVwdGlvbjogZnVsY3J1bSByZWZsZWN0cyBsaXZlIGFsaWdubWVudCB3aXRoIGFjdGl2ZUF1ZGllbmNlIVxuICAgIGNvbnN0IG9wZW5pbmcgPSBzLm9wZW5pbmdzLmZpbmQoKG8pID0+IG8uaWQgPT09IHRoaXMuc2VsZWN0ZWRPcGVuaW5nSWQpO1xuICAgIGNvbnN0IGV2aWRlbmNlID0gcy5ldmlkZW5jZXMuZmluZCgoZSkgPT4gZS5pZCA9PT0gdGhpcy5zZWxlY3RlZEV2aWRlbmNlSWQpO1xuXG4gICAgbGV0IGxlZnRXZWlnaHQgPSAwO1xuICAgIGlmICghb3BlbmluZykgbGVmdFdlaWdodCA9IC0wLjM1O1xuICAgIGVsc2UgaWYgKG9wZW5pbmcuYmVzdEZvciA9PT0gdGhpcy5hY3RpdmVBdWRpZW5jZSkgbGVmdFdlaWdodCA9IDA7XG4gICAgZWxzZSBpZiAob3BlbmluZy5zZWNvbmRhcnlGb3IgPT09IHRoaXMuYWN0aXZlQXVkaWVuY2UpIGxlZnRXZWlnaHQgPSAtMC4yMjtcbiAgICBlbHNlIGxlZnRXZWlnaHQgPSAtMC41MjtcblxuICAgIGxldCByaWdodFdlaWdodCA9IDA7XG4gICAgaWYgKCFldmlkZW5jZSkgcmlnaHRXZWlnaHQgPSAwLjM1O1xuICAgIGVsc2UgaWYgKGV2aWRlbmNlLmJlc3RGb3IgPT09IHRoaXMuYWN0aXZlQXVkaWVuY2UpIHJpZ2h0V2VpZ2h0ID0gMDtcbiAgICBlbHNlIGlmIChldmlkZW5jZS5zZWNvbmRhcnlGb3IgPT09IHRoaXMuYWN0aXZlQXVkaWVuY2UpIHJpZ2h0V2VpZ2h0ID0gMC4yMjtcbiAgICBlbHNlIHJpZ2h0V2VpZ2h0ID0gMC41MjtcblxuICAgIGlmICghb3BlbmluZyAmJiAhZXZpZGVuY2UpIHJldHVybiAtMC4zODtcbiAgICBpZiAobGVmdFdlaWdodCA9PT0gMCAmJiByaWdodFdlaWdodCA9PT0gMCkgcmV0dXJuIDA7XG4gICAgcmV0dXJuIE1hdGgubWF4KC0wLjg1LCBNYXRoLm1pbigwLjg1LCBsZWZ0V2VpZ2h0ICsgcmlnaHRXZWlnaHQgKyAobGVmdFdlaWdodCAhPT0gMCAmJiByaWdodFdlaWdodCAhPT0gMCA/IC0wLjE4IDogMCkpKTtcbiAgfVxuXG4gIHB1YmxpYyBjb21wdXRlUmVzb25hbmNlKCk6IG51bWJlciB7XG4gICAgY29uc3QgcyA9IHRoaXMuZ2V0U2NlbmFyaW8oKTtcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2NhbGlicmF0ZScpIHtcbiAgICAgIHJldHVybiB0aGlzLmdldE1hdGNoZWREaWFsQ291bnQoKSAvIERJQUxfS0VZUy5sZW5ndGg7XG4gICAgfVxuICAgIGlmICh0aGlzLnBoYXNlID09PSAncmVzdWx0JyAmJiB0aGlzLmxhc3RSZXN1bHQpIHtcbiAgICAgIHJldHVybiB0aGlzLmxhc3RSZXN1bHQuYWxpZ25tZW50UGN0IC8gMTAwO1xuICAgIH1cbiAgICBjb25zdCBvcGVuaW5nID0gcy5vcGVuaW5ncy5maW5kKChvKSA9PiBvLmlkID09PSB0aGlzLnNlbGVjdGVkT3BlbmluZ0lkKTtcbiAgICBjb25zdCBldmlkZW5jZSA9IHMuZXZpZGVuY2VzLmZpbmQoKGUpID0+IGUuaWQgPT09IHRoaXMuc2VsZWN0ZWRFdmlkZW5jZUlkKTtcbiAgICBsZXQgZHJhZnRTY29yZSA9IDA7XG4gICAgaWYgKG9wZW5pbmcpIHtcbiAgICAgIGRyYWZ0U2NvcmUgKz0gb3BlbmluZy5iZXN0Rm9yID09PSB0aGlzLmFjdGl2ZUF1ZGllbmNlID8gMC41IDogb3BlbmluZy5zZWNvbmRhcnlGb3IgPT09IHRoaXMuYWN0aXZlQXVkaWVuY2UgPyAwLjI1IDogMC4wNTtcbiAgICB9XG4gICAgaWYgKGV2aWRlbmNlKSB7XG4gICAgICBkcmFmdFNjb3JlICs9IGV2aWRlbmNlLmJlc3RGb3IgPT09IHRoaXMuYWN0aXZlQXVkaWVuY2UgPyAwLjUgOiBldmlkZW5jZS5zZWNvbmRhcnlGb3IgPT09IHRoaXMuYWN0aXZlQXVkaWVuY2UgPyAwLjI1IDogMC4wNTtcbiAgICB9XG4gICAgcmV0dXJuIE1hdGgubWluKDEsICh0aGlzLmRpYWxBY2N1cmFjeSAvIDEwMCkgKiAwLjM1ICsgZHJhZnRTY29yZSAqIDAuNjUpO1xuICB9XG5cbiAgcHVibGljIGdldFJhbmsoKTogc3RyaW5nIHtcbiAgICBpZiAodGhpcy5vdmF0aW9ucyA+PSA0KSByZXR1cm4gJ0NoaWVmIFNwZWVjaHdyaXRlcic7XG4gICAgaWYgKHRoaXMub3ZhdGlvbnMgPj0gMikgcmV0dXJuICdTZW5pb3IgU3RyYXRlZ2lzdCc7XG4gICAgaWYgKHRoaXMub3ZhdGlvbnMgPj0gMSkgcmV0dXJuICdMZWFkIFJoZXRvcmljaWFuJztcbiAgICByZXR1cm4gJ0VkaXRvcmlhbCBGZWxsb3cnO1xuICB9XG5cbiAgcHVibGljIGdldFNuYXBzaG90KCk6IEdhbWVTbmFwc2hvdCB7XG4gICAgY29uc3QgcyA9IHRoaXMuZ2V0U2NlbmFyaW8oKTtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHBoYXNlOiB0aGlzLnBoYXNlLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIG1heExpdmVzOiB0aGlzLm1heExpdmVzLFxuICAgICAgb3ZhdGlvbnM6IHRoaXMub3ZhdGlvbnMsXG4gICAgICBzdHJlYWs6IHRoaXMuc3RyZWFrLFxuICAgICAgc2NlbmFyaW9JbmRleDogdGhpcy5zY2VuYXJpb0luZGV4LFxuICAgICAgc2NlbmFyaW9JZDogcy5pZCxcbiAgICAgIHNjZW5hcmlvVGl0bGU6IHMudGl0bGUsXG4gICAgICBhY3RpdmVBdWRpZW5jZTogdGhpcy5hY3RpdmVBdWRpZW5jZSxcbiAgICAgIGRpYWxzTG9ja2VkOiB0aGlzLmRpYWxzTG9ja2VkLFxuICAgICAgZGlhbEFjY3VyYWN5OiB0aGlzLmRpYWxBY2N1cmFjeSxcbiAgICAgIGZ1bGNydW1UaWx0OiB0aGlzLmNvbXB1dGVGdWxjcnVtVGlsdCgpLFxuICAgICAgcmVzb25hbmNlOiB0aGlzLmNvbXB1dGVSZXNvbmFuY2UoKSxcbiAgICAgIGRpc3J1cHRpb25BY3RpdmU6IHRoaXMucGhhc2UgPT09ICdkaXNydXB0aW9uJyxcbiAgICAgIGRpc3J1cHRpb25SZW1haW5pbmdTZWM6IE1hdGgucm91bmQodGhpcy5kaXNydXB0aW9uUmVtYWluaW5nU2VjICogMTApIC8gMTAsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgcmFuazogdGhpcy5nZXRSYW5rKCksXG4gICAgICAgIGNyZWRpYmlsaXR5OiB0aGlzLmxpdmVzLFxuICAgICAgICB1bmxvY2tlZEJsdWVwcmludHM6IHRoaXMucHJvZ3Jlc3MudW5sb2NrZWRCbHVlcHJpbnRzLmxlbmd0aCxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZW1pdENoYW5nZSgpOiB2b2lkIHtcbiAgICB0aGlzLmVtaXQoJ2NoYW5nZScsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmU/LigpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHR5cGUgeyBHYW1lQ29udHJvbGxlciB9IGZyb20gJy4uL3N0YXRlJztcbmltcG9ydCB0eXBlIHsgRGVsaXZlcnlSZXN1bHQsIERpYWxLZXkgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBTcGFyayB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgUHVsc2VSaW5nIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBtYXhSYWRpdXM6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFdhclJvb21TY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgY29udHJvbGxlciE6IEdhbWVDb250cm9sbGVyO1xuICBwcml2YXRlIGJnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzZWFsU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGNyZXN0U3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHJpdmFsU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuXG4gIHByaXZhdGUgbGFiZWxTcGVha2VyITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbGFiZWxBdWRpZW5jZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGxhYmVsUHVycG9zZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGxhYmVsRXhpZ2VuY2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBsYWJlbENvbnRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIGN1cnJlbnRUaWx0ID0gMDtcbiAgcHJpdmF0ZSBjdXJyZW50UmVzb25hbmNlID0gMC4yO1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuICBwcml2YXRlIHNwYXJrczogU3BhcmtbXSA9IFtdO1xuICBwcml2YXRlIHJpbmdzOiBQdWxzZVJpbmdbXSA9IFtdO1xuICBwcml2YXRlIHNoYWtlVGltZXIgPSAwO1xuXG4gIHByaXZhdGUgb25SZWFjdGlvbkJvdW5kPzogKHRpZXI6ICdvdmF0aW9uJyB8ICdtZWFzdXJlZCcgfCAnaGVja2xlJywgcmVzOiBEZWxpdmVyeVJlc3VsdCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvbkRpc3J1cHRpb25Cb3VuZD86IChraW5kOiAnbmV3c19mbGFzaCcgfCAncml2YWxfY2hhbGxlbmdlcicpID0+IHZvaWQ7XG4gIHByaXZhdGUgb25EaWFsUHVsc2VCb3VuZD86IChkaWFsOiBEaWFsS2V5LCBtYXRjaGVkOiBib29sZWFuKSA9PiB2b2lkO1xuICBwcml2YXRlIG9uUmVzaXplQm91bmQ/OiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCdXYXJSb29tU2NlbmUnKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRDb250cm9sbGVyKGNvbnRyb2xsZXI6IEdhbWVDb250cm9sbGVyKTogdm9pZCB7XG4gICAgdGhpcy5jb250cm9sbGVyID0gY29udHJvbGxlcjtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnd2FyX3Jvb21fZGVzaycsICdhc3NldHMvYmFja2dyb3VuZHMvd2FyX3Jvb21fZGVzay5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NpdmljX3NlYWwnLCAnYXNzZXRzL3Nwcml0ZXMvY2l2aWNfc2VhbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JpdmFsX2JhZGdlJywgJ2Fzc2V0cy9zcHJpdGVzL3JpdmFsX2JhZGdlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmx1ZXByaW50X2NyZXN0JywgJ2Fzc2V0cy9zcHJpdGVzL2JsdWVwcmludF9jcmVzdC5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5zcGFya3MgPSBbXTtcbiAgICB0aGlzLnJpbmdzID0gW107XG4gICAgdGhpcy5lbGFwc2VkID0gMDtcbiAgICB0aGlzLmN1cnJlbnRUaWx0ID0gMDtcbiAgICB0aGlzLmN1cnJlbnRSZXNvbmFuY2UgPSAwLjI1O1xuICAgIHRoaXMuc2hha2VUaW1lciA9IDA7XG5cbiAgICB0aGlzLmJnID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3dhcl9yb29tX2Rlc2snKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuICAgIHRoaXMuZ2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg1KTtcblxuICAgIC8vIFN1YnRsZSBjcmVzdCBlbWJlZGRlZCBhdCB0cmlhbmdsZSBjb3JlXG4gICAgdGhpcy5jcmVzdFNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ2JsdWVwcmludF9jcmVzdCcpXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXRBbHBoYSgwLjI0KVxuICAgICAgLnNldERlcHRoKDQpO1xuXG4gICAgLy8gU3RhbXBhYmxlIGNpdmljIHNlYWwgZm9yIFN0YW5kaW5nIE92YXRpb24gYnVyc3RzXG4gICAgdGhpcy5zZWFsU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnY2l2aWNfc2VhbCcpXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXRBbHBoYSgwKVxuICAgICAgLnNldERlcHRoKDEyKTtcblxuICAgIC8vIFJpdmFsIGJhZGdlIGVtYmxlbSBkdXJpbmcgUml2YWwgQ2hhbGxlbmdlciBkaXNydXB0aW9uXG4gICAgdGhpcy5yaXZhbFNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ3JpdmFsX2JhZGdlJylcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldEFscGhhKDApXG4gICAgICAuc2V0RGVwdGgoMTIpO1xuXG4gICAgY29uc3QgbW9ub1N0eWxlOiBQaGFzZXIuVHlwZXMuR2FtZU9iamVjdHMuVGV4dC5UZXh0U3R5bGUgPSB7XG4gICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyNlOGRmYzgnLFxuICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzBkMTUyMmNjJyxcbiAgICAgIHBhZGRpbmc6IHsgeDogNiwgeTogMyB9LFxuICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgIH07XG5cbiAgICB0aGlzLmxhYmVsU3BlYWtlciA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1NQRUFLRVInLCBtb25vU3R5bGUpLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDEwKTtcbiAgICB0aGlzLmxhYmVsQXVkaWVuY2UgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdBVURJRU5DRScsIG1vbm9TdHlsZSkuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoMTApO1xuICAgIHRoaXMubGFiZWxQdXJwb3NlID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnUFVSUE9TRScsIG1vbm9TdHlsZSkuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoMTApO1xuICAgIHRoaXMubGFiZWxFeGlnZW5jZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnRVhJR0VOQ0UnLCB7IC4uLm1vbm9TdHlsZSwgZm9udFNpemU6ICcxMXB4JywgY29sb3I6ICcjNGRlMWQ5JyB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMTApO1xuICAgIHRoaXMubGFiZWxDb250ZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdDT05URVhUIFJJTkcnLCB7IC4uLm1vbm9TdHlsZSwgZm9udFNpemU6ICcxMHB4JywgY29sb3I6ICcjZDhiMjZlJyB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMTApO1xuXG4gICAgdGhpcy5sYXlvdXRTY2VuZSgpO1xuXG4gICAgdGhpcy5vblJlc2l6ZUJvdW5kID0gKCkgPT4gdGhpcy5sYXlvdXRTY2VuZSgpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG5cbiAgICBpZiAodGhpcy5jb250cm9sbGVyKSB7XG4gICAgICB0aGlzLm9uUmVhY3Rpb25Cb3VuZCA9ICh0aWVyKSA9PiB0aGlzLmhhbmRsZVJlYWN0aW9uKHRpZXIpO1xuICAgICAgdGhpcy5vbkRpc3J1cHRpb25Cb3VuZCA9IChraW5kKSA9PiB0aGlzLmhhbmRsZURpc3J1cHRpb24oa2luZCk7XG4gICAgICB0aGlzLm9uRGlhbFB1bHNlQm91bmQgPSAoX2RpYWwsIG1hdGNoZWQpID0+IHRoaXMuc3Bhd25EaWFsUmluZyhtYXRjaGVkKTtcblxuICAgICAgdGhpcy5jb250cm9sbGVyLm9uKCdyZWFjdGlvbicsIHRoaXMub25SZWFjdGlvbkJvdW5kKTtcbiAgICAgIHRoaXMuY29udHJvbGxlci5vbignZGlzcnVwdGlvbicsIHRoaXMub25EaXNydXB0aW9uQm91bmQpO1xuICAgICAgdGhpcy5jb250cm9sbGVyLm9uKCdkaWFsUHVsc2UnLCB0aGlzLm9uRGlhbFB1bHNlQm91bmQpO1xuICAgIH1cblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMub25SZXNpemVCb3VuZCkgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG4gICAgICBpZiAodGhpcy5jb250cm9sbGVyKSB7XG4gICAgICAgIGlmICh0aGlzLm9uUmVhY3Rpb25Cb3VuZCkgdGhpcy5jb250cm9sbGVyLm9mZigncmVhY3Rpb24nLCB0aGlzLm9uUmVhY3Rpb25Cb3VuZCk7XG4gICAgICAgIGlmICh0aGlzLm9uRGlzcnVwdGlvbkJvdW5kKSB0aGlzLmNvbnRyb2xsZXIub2ZmKCdkaXNydXB0aW9uJywgdGhpcy5vbkRpc3J1cHRpb25Cb3VuZCk7XG4gICAgICAgIGlmICh0aGlzLm9uRGlhbFB1bHNlQm91bmQpIHRoaXMuY29udHJvbGxlci5vZmYoJ2RpYWxQdWxzZScsIHRoaXMub25EaWFsUHVsc2VCb3VuZCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGdldENlbnRlcigpOiB7IGN4OiBudW1iZXI7IGN5OiBudW1iZXI7IHJhZGl1czogbnVtYmVyIH0ge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBjb21wYWN0SCA9IGggPCA0NjA7XG4gICAgY29uc3QgY3ggPSB3ICogMC41O1xuICAgIGNvbnN0IGN5ID0gY29tcGFjdEggPyBoICogMC40NSA6IGggKiAwLjQ3O1xuICAgIGNvbnN0IHJhZGl1cyA9IGNvbXBhY3RIXG4gICAgICA/IE1hdGgubWF4KDU0LCBNYXRoLm1pbih3ICogMC4xMSwgaCAqIDAuMTg1LCA4MCkpXG4gICAgICA6IE1hdGgubWF4KDc2LCBNYXRoLm1pbih3ICogMC4xNiwgaCAqIDAuMjQsIDE1NSkpO1xuICAgIHJldHVybiB7IGN4LCBjeSwgcmFkaXVzIH07XG4gIH1cblxuICBwcml2YXRlIGxheW91dFNjZW5lKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBpZiAodGhpcy5iZykge1xuICAgICAgdGhpcy5iZy5zZXRQb3NpdGlvbih3ICogMC41LCBoICogMC41KTtcbiAgICAgIGNvbnN0IHNjYWxlID0gTWF0aC5tYXgodyAvIHRoaXMuYmcud2lkdGgsIGggLyB0aGlzLmJnLmhlaWdodCk7XG4gICAgICB0aGlzLmJnLnNldFNjYWxlKHNjYWxlKTtcbiAgICB9XG5cbiAgICBjb25zdCB7IGN4LCBjeSwgcmFkaXVzIH0gPSB0aGlzLmdldENlbnRlcigpO1xuICAgIGlmICh0aGlzLmNyZXN0U3ByaXRlKSB7XG4gICAgICB0aGlzLmNyZXN0U3ByaXRlLnNldFBvc2l0aW9uKGN4LCBjeSArIDQpO1xuICAgICAgY29uc3QgY3Jlc3RTY2FsZSA9IChyYWRpdXMgKiAwLjgyKSAvIDI1NjtcbiAgICAgIHRoaXMuY3Jlc3RTcHJpdGUuc2V0U2NhbGUoY3Jlc3RTY2FsZSk7XG4gICAgfVxuICAgIGlmICh0aGlzLnNlYWxTcHJpdGUpIHtcbiAgICAgIHRoaXMuc2VhbFNwcml0ZS5zZXRQb3NpdGlvbihjeCwgY3kpO1xuICAgICAgdGhpcy5zZWFsU3ByaXRlLnNldFNjYWxlKChyYWRpdXMgKiAwLjkpIC8gMjU2KTtcbiAgICB9XG4gICAgaWYgKHRoaXMucml2YWxTcHJpdGUpIHtcbiAgICAgIHRoaXMucml2YWxTcHJpdGUuc2V0UG9zaXRpb24oY3gsIGN5IC0gcmFkaXVzICogMC4xNSk7XG4gICAgICB0aGlzLnJpdmFsU3ByaXRlLnNldFNjYWxlKChyYWRpdXMgKiAwLjcyKSAvIDI1Nik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkRpYWxSaW5nKG1hdGNoZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCB7IGN4LCBjeSwgcmFkaXVzIH0gPSB0aGlzLmdldENlbnRlcigpO1xuICAgIHRoaXMucmluZ3MucHVzaCh7XG4gICAgICB4OiBjeCxcbiAgICAgIHk6IGN5LFxuICAgICAgcmFkaXVzOiByYWRpdXMgKiAwLjM1LFxuICAgICAgbWF4UmFkaXVzOiByYWRpdXMgKiAxLjQ1LFxuICAgICAgY29sb3I6IG1hdGNoZWQgPyAweDRkZTFkOSA6IDB4ZDhiMjZlLFxuICAgICAgYWxwaGE6IDAuNzUsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZURpc3J1cHRpb24oa2luZDogJ25ld3NfZmxhc2gnIHwgJ3JpdmFsX2NoYWxsZW5nZXInKTogdm9pZCB7XG4gICAgY29uc3QgeyBjeCwgY3ksIHJhZGl1cyB9ID0gdGhpcy5nZXRDZW50ZXIoKTtcbiAgICB0aGlzLnNoYWtlVGltZXIgPSAwLjI4O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICB0aGlzLnJpbmdzLnB1c2goe1xuICAgICAgICB4OiBjeCxcbiAgICAgICAgeTogY3ksXG4gICAgICAgIHJhZGl1czogMTggKyBpICogMjQsXG4gICAgICAgIG1heFJhZGl1czogcmFkaXVzICogMS44NSxcbiAgICAgICAgY29sb3I6IGtpbmQgPT09ICdyaXZhbF9jaGFsbGVuZ2VyJyA/IDB4ZDk0YjU3IDogMHhmMmE5M2IsXG4gICAgICAgIGFscGhhOiAwLjksXG4gICAgICB9KTtcbiAgICB9XG4gICAgaWYgKGtpbmQgPT09ICdyaXZhbF9jaGFsbGVuZ2VyJyAmJiB0aGlzLnJpdmFsU3ByaXRlKSB7XG4gICAgICB0aGlzLnJpdmFsU3ByaXRlLnNldEFscGhhKDAuOTUpLnNldFNjYWxlKChyYWRpdXMgKiAwLjk1KSAvIDI1Nik7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiB0aGlzLnJpdmFsU3ByaXRlLFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgc2NhbGU6IChyYWRpdXMgKiAwLjY1KSAvIDI1NixcbiAgICAgICAgZHVyYXRpb246IDE4MDAsXG4gICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVhY3Rpb24odGllcjogJ292YXRpb24nIHwgJ21lYXN1cmVkJyB8ICdoZWNrbGUnKTogdm9pZCB7XG4gICAgY29uc3QgeyBjeCwgY3ksIHJhZGl1cyB9ID0gdGhpcy5nZXRDZW50ZXIoKTtcbiAgICBpZiAodGllciA9PT0gJ292YXRpb24nKSB7XG4gICAgICAvLyBHb2xkZW4gY2VsZWJyYXRpb24gYnVyc3QgKyBjaXZpYyBzZWFsIHN0YW1wXG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDU1OyBpKyspIHtcbiAgICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIDU1ICsgTWF0aC5yYW5kb20oKSAqIDAuMjU7XG4gICAgICAgIGNvbnN0IHNwZWVkID0gOTAgKyBNYXRoLnJhbmRvbSgpICogMjEwO1xuICAgICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgICB4OiBjeCxcbiAgICAgICAgICB5OiBjeSxcbiAgICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgICAgdnk6IE1hdGguc2luKGFuZ2xlKSAqIHNwZWVkIC0gNDAsXG4gICAgICAgICAgbGlmZTogMCxcbiAgICAgICAgICBtYXhMaWZlOiAwLjkgKyBNYXRoLnJhbmRvbSgpICogMC43LFxuICAgICAgICAgIGNvbG9yOiBpICUgMyA9PT0gMCA/IDB4NGRlMWQ5IDogMHhmNGNiNzQsXG4gICAgICAgICAgc2l6ZTogMi41ICsgTWF0aC5yYW5kb20oKSAqIDMsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgdGhpcy5yaW5ncy5wdXNoKHtcbiAgICAgICAgeDogY3gsXG4gICAgICAgIHk6IGN5LFxuICAgICAgICByYWRpdXM6IDIwLFxuICAgICAgICBtYXhSYWRpdXM6IHJhZGl1cyAqIDIuMSxcbiAgICAgICAgY29sb3I6IDB4ZjRjYjc0LFxuICAgICAgICBhbHBoYTogMC45NSxcbiAgICAgIH0pO1xuICAgICAgaWYgKHRoaXMuc2VhbFNwcml0ZSkge1xuICAgICAgICB0aGlzLnNlYWxTcHJpdGUuc2V0QWxwaGEoMC45NSkuc2V0U2NhbGUoKHJhZGl1cyAqIDEuMTUpIC8gMjU2KTtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiB0aGlzLnNlYWxTcHJpdGUsXG4gICAgICAgICAgc2NhbGU6IChyYWRpdXMgKiAwLjg1KSAvIDI1NixcbiAgICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgICBkdXJhdGlvbjogMTcwMCxcbiAgICAgICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGllciA9PT0gJ2hlY2tsZScpIHtcbiAgICAgIHRoaXMuc2hha2VUaW1lciA9IDAuNDtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjg7IGkrKykge1xuICAgICAgICBjb25zdCBhbmdsZSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgICAgY29uc3Qgc3BlZWQgPSA2MCArIE1hdGgucmFuZG9tKCkgKiAxNDA7XG4gICAgICAgIHRoaXMuc3BhcmtzLnB1c2goe1xuICAgICAgICAgIHg6IGN4LFxuICAgICAgICAgIHk6IGN5LFxuICAgICAgICAgIHZ4OiBNYXRoLmNvcyhhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQsXG4gICAgICAgICAgbGlmZTogMCxcbiAgICAgICAgICBtYXhMaWZlOiAwLjY1ICsgTWF0aC5yYW5kb20oKSAqIDAuMzUsXG4gICAgICAgICAgY29sb3I6IDB4ZDk0YjU3LFxuICAgICAgICAgIHNpemU6IDIuNSArIE1hdGgucmFuZG9tKCkgKiAyLjUsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgdGhpcy5yaW5ncy5wdXNoKHtcbiAgICAgICAgeDogY3gsXG4gICAgICAgIHk6IGN5LFxuICAgICAgICByYWRpdXM6IDI0LFxuICAgICAgICBtYXhSYWRpdXM6IHJhZGl1cyAqIDEuNzUsXG4gICAgICAgIGNvbG9yOiAweGQ5NGI1NyxcbiAgICAgICAgYWxwaGE6IDAuOSxcbiAgICAgIH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnJpbmdzLnB1c2goe1xuICAgICAgICB4OiBjeCxcbiAgICAgICAgeTogY3ksXG4gICAgICAgIHJhZGl1czogMjAsXG4gICAgICAgIG1heFJhZGl1czogcmFkaXVzICogMS41LFxuICAgICAgICBjb2xvcjogMHg3ZmIzZmYsXG4gICAgICAgIGFscGhhOiAwLjgsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIGRlbHRhIC8gMTAwMCk7XG4gICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuICAgIGlmICh0aGlzLmNvbnRyb2xsZXIpIHtcbiAgICAgIHRoaXMuY29udHJvbGxlci5zdGVwKGR0KTtcbiAgICB9XG5cbiAgICBjb25zdCBzbmFwID0gdGhpcy5jb250cm9sbGVyPy5nZXRTbmFwc2hvdCgpO1xuICAgIGNvbnN0IHRhcmdldFRpbHQgPSBzbmFwID8gc25hcC5mdWxjcnVtVGlsdCA6IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDAuOCkgKiAwLjE0O1xuICAgIGNvbnN0IHRhcmdldFJlcyA9IHNuYXAgPyBzbmFwLnJlc29uYW5jZSA6IDAuNjU7XG4gICAgdGhpcy5jdXJyZW50VGlsdCArPSAodGFyZ2V0VGlsdCAtIHRoaXMuY3VycmVudFRpbHQpICogTWF0aC5taW4oMSwgZHQgKiA2LjUpO1xuICAgIHRoaXMuY3VycmVudFJlc29uYW5jZSArPSAodGFyZ2V0UmVzIC0gdGhpcy5jdXJyZW50UmVzb25hbmNlKSAqIE1hdGgubWluKDEsIGR0ICogNS41KTtcblxuICAgIGlmICh0aGlzLnNoYWtlVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLnNoYWtlVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLnNoYWtlVGltZXIgLSBkdCk7XG4gICAgfVxuXG4gICAgdGhpcy5kcmF3Q29uc29sZShkdCwgc25hcD8uZGlzcnVwdGlvbkFjdGl2ZSA/PyBmYWxzZSwgc25hcD8uc2NyZWVuID09PSAncGxheWluZycpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q29uc29sZShkdDogbnVtYmVyLCBkaXNydXB0aW9uQWN0aXZlOiBib29sZWFuLCBpc1BsYXlpbmc6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5nZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgeyBjeDogYmFzZUN4LCBjeTogYmFzZUN5LCByYWRpdXMgfSA9IHRoaXMuZ2V0Q2VudGVyKCk7XG4gICAgY29uc3Qgc2hha2VYID0gdGhpcy5zaGFrZVRpbWVyID4gMCA/IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDEwICogKHRoaXMuc2hha2VUaW1lciAvIDAuNCkgOiAwO1xuICAgIGNvbnN0IHNoYWtlWSA9IHRoaXMuc2hha2VUaW1lciA+IDAgPyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA4ICogKHRoaXMuc2hha2VUaW1lciAvIDAuNCkgOiAwO1xuICAgIGNvbnN0IGN4ID0gYmFzZUN4ICsgc2hha2VYO1xuICAgIGNvbnN0IGN5ID0gYmFzZUN5ICsgc2hha2VZO1xuXG4gICAgY29uc3QgcHJpbWFyeUNvbG9yID0gZGlzcnVwdGlvbkFjdGl2ZVxuICAgICAgPyAweGYyYTkzYlxuICAgICAgOiB0aGlzLmN1cnJlbnRSZXNvbmFuY2UgPj0gMC44NVxuICAgICAgICA/IDB4NGRlMWQ5XG4gICAgICAgIDogMHhkOGIyNmU7XG5cbiAgICAvLyAxLiBJc29tZXRyaWMgQ29udGV4dCBQZXJpbWV0ZXIgUmluZ1xuICAgIGNvbnN0IHJpbmdSeCA9IHJhZGl1cyAqIDEuMzg7XG4gICAgY29uc3QgcmluZ1J5ID0gcmFkaXVzICogMS4xODtcbiAgICBnLmxpbmVTdHlsZSgxLjUsIDB4ZDhiMjZlLCAwLjI1KTtcbiAgICBnLnN0cm9rZUVsbGlwc2UoY3gsIGN5LCByaW5nUnggKiAyLCByaW5nUnkgKiAyKTtcblxuICAgIC8vIE9yYml0aW5nIENvbnRleHQgdGlja3NcbiAgICBjb25zdCB0aWNrQ291bnQgPSAzNjtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRpY2tDb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gKGkgLyB0aWNrQ291bnQpICogTWF0aC5QSSAqIDIgKyB0aGlzLmVsYXBzZWQgKiAoZGlzcnVwdGlvbkFjdGl2ZSA/IDAuNDUgOiAwLjEyKTtcbiAgICAgIGNvbnN0IGlubmVyID0gaSAlIDMgPT09IDAgPyAwLjk0IDogMC45NztcbiAgICAgIGNvbnN0IHgxID0gY3ggKyBNYXRoLmNvcyhhKSAqIHJpbmdSeCAqIGlubmVyO1xuICAgICAgY29uc3QgeTEgPSBjeSArIE1hdGguc2luKGEpICogcmluZ1J5ICogaW5uZXI7XG4gICAgICBjb25zdCB4MiA9IGN4ICsgTWF0aC5jb3MoYSkgKiByaW5nUng7XG4gICAgICBjb25zdCB5MiA9IGN5ICsgTWF0aC5zaW4oYSkgKiByaW5nUnk7XG4gICAgICBnLmxpbmVTdHlsZShpICUgMyA9PT0gMCA/IDIgOiAxLCBwcmltYXJ5Q29sb3IsIGkgJSAzID09PSAwID8gMC41NSA6IDAuMjIpO1xuICAgICAgZy5saW5lQmV0d2Vlbih4MSwgeTEsIHgyLCB5Mik7XG4gICAgfVxuXG4gICAgLy8gMi4gTHVtaW5vdXMgUmhldG9yaWNhbCBUcmlhbmdsZSB2ZXJ0aWNlc1xuICAgIGNvbnN0IHRvcFYgPSB7IHg6IGN4LCB5OiBjeSAtIHJhZGl1cyAqIDAuOTUgfTtcbiAgICBjb25zdCBsZWZ0ViA9IHsgeDogY3ggLSByYWRpdXMgKiAwLjkyLCB5OiBjeSArIHJhZGl1cyAqIDAuNTYgfTtcbiAgICBjb25zdCByaWdodFYgPSB7IHg6IGN4ICsgcmFkaXVzICogMC45MiwgeTogY3kgKyByYWRpdXMgKiAwLjU2IH07XG5cbiAgICAvLyBTb2Z0IHRyYW5zbHVjZW50IHRyaWFuZ2xlIGZpbGxcbiAgICBnLmZpbGxTdHlsZShwcmltYXJ5Q29sb3IsIDAuMDYgKyB0aGlzLmN1cnJlbnRSZXNvbmFuY2UgKiAwLjA5KTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKHRvcFYueCwgdG9wVi55KTtcbiAgICBnLmxpbmVUbyhsZWZ0Vi54LCBsZWZ0Vi55KTtcbiAgICBnLmxpbmVUbyhyaWdodFYueCwgcmlnaHRWLnkpO1xuICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgZy5maWxsUGF0aCgpO1xuXG4gICAgLy8gT3V0ZXIgZ2xvdyBwYXNzICsgY3Jpc3AgbHVtaW5vdXMgdmVjdG9yIGVkZ2VzXG4gICAgZy5saW5lU3R5bGUoNywgcHJpbWFyeUNvbG9yLCAwLjE0ICsgdGhpcy5jdXJyZW50UmVzb25hbmNlICogMC4xNik7XG4gICAgZy5zdHJva2VUcmlhbmdsZSh0b3BWLngsIHRvcFYueSwgbGVmdFYueCwgbGVmdFYueSwgcmlnaHRWLngsIHJpZ2h0Vi55KTtcbiAgICBnLmxpbmVTdHlsZSgyLjIsIHByaW1hcnlDb2xvciwgMC44OCk7XG4gICAgZy5zdHJva2VUcmlhbmdsZSh0b3BWLngsIHRvcFYueSwgbGVmdFYueCwgbGVmdFYueSwgcmlnaHRWLngsIHJpZ2h0Vi55KTtcblxuICAgIC8vIEFuaW1hdGVkIHNpZ25hbCBwdWxzZXMgYWxvbmcgdHJpYW5nbGUgc2lkZXNcbiAgICBjb25zdCBlZGdlcyA9IFtcbiAgICAgIFt0b3BWLCBsZWZ0Vl0sXG4gICAgICBbbGVmdFYsIHJpZ2h0Vl0sXG4gICAgICBbcmlnaHRWLCB0b3BWXSxcbiAgICBdO1xuICAgIGNvbnN0IHB1bHNlVCA9ICh0aGlzLmVsYXBzZWQgKiAoZGlzcnVwdGlvbkFjdGl2ZSA/IDAuOTUgOiAwLjQyKSkgJSAxO1xuICAgIGZvciAoY29uc3QgW3AxLCBwMl0gb2YgZWRnZXMpIHtcbiAgICAgIGNvbnN0IHB4ID0gcDEueCArIChwMi54IC0gcDEueCkgKiBwdWxzZVQ7XG4gICAgICBjb25zdCBweSA9IHAxLnkgKyAocDIueSAtIHAxLnkpICogcHVsc2VUO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDAuODUpO1xuICAgICAgZy5maWxsQ2lyY2xlKHB4LCBweSwgMy4yKTtcbiAgICAgIGcuZmlsbFN0eWxlKHByaW1hcnlDb2xvciwgMC4zNSk7XG4gICAgICBnLmZpbGxDaXJjbGUocHgsIHB5LCA4KTtcbiAgICB9XG5cbiAgICAvLyBWZXJ0ZXggbm9kZXMgKFNwZWFrZXIsIEF1ZGllbmNlLCBQdXJwb3NlKVxuICAgIGNvbnN0IHZlcnRpY2VzID0gW1xuICAgICAgeyBwdDogdG9wViwgY29sOiAweDRkZTFkOSB9LFxuICAgICAgeyBwdDogbGVmdFYsIGNvbDogZGlzcnVwdGlvbkFjdGl2ZSA/IDB4ZjJhOTNiIDogMHg3ZmIzZmYgfSxcbiAgICAgIHsgcHQ6IHJpZ2h0ViwgY29sOiAweGU1Yjg2OSB9LFxuICAgIF07XG4gICAgZm9yIChjb25zdCB2IG9mIHZlcnRpY2VzKSB7XG4gICAgICBnLmZpbGxTdHlsZSgweDBkMTUyMiwgMSk7XG4gICAgICBnLmZpbGxDaXJjbGUodi5wdC54LCB2LnB0LnksIDkpO1xuICAgICAgZy5saW5lU3R5bGUoMi41LCB2LmNvbCwgMC45NSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZSh2LnB0LngsIHYucHQueSwgOSk7XG4gICAgICBnLmZpbGxTdHlsZSh2LmNvbCwgMC45NSk7XG4gICAgICBnLmZpbGxDaXJjbGUodi5wdC54LCB2LnB0LnksIDMuNSk7XG4gICAgfVxuXG4gICAgLy8gMy4gRXhpZ2VuY2UgQ29yZSBCZWFjb25cbiAgICBjb25zdCBjb3JlUHVsc2UgPSAxICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogKGRpc3J1cHRpb25BY3RpdmUgPyA4IDogMykpICogMC4xNDtcbiAgICBjb25zdCBjb3JlQ29sb3IgPSBkaXNydXB0aW9uQWN0aXZlID8gMHhkOTRiNTcgOiAweDRkZTFkOTtcbiAgICBnLmZpbGxTdHlsZShjb3JlQ29sb3IsIDAuMjIpO1xuICAgIGcuZmlsbENpcmNsZShjeCwgY3kgKyA0LCAyNCAqIGNvcmVQdWxzZSk7XG4gICAgZy5saW5lU3R5bGUoMS44LCBjb3JlQ29sb3IsIDAuOCk7XG4gICAgZy5zdHJva2VDaXJjbGUoY3gsIGN5ICsgNCwgMTQgKiBjb3JlUHVsc2UpO1xuXG4gICAgaWYgKHRoaXMuY3Jlc3RTcHJpdGUpIHtcbiAgICAgIHRoaXMuY3Jlc3RTcHJpdGUuc2V0UG9zaXRpb24oY3gsIGN5ICsgNCk7XG4gICAgICB0aGlzLmNyZXN0U3ByaXRlLnNldEFscGhhKDAuMTggKyB0aGlzLmN1cnJlbnRSZXNvbmFuY2UgKiAwLjI4KTtcbiAgICB9XG5cbiAgICAvLyA0LiBCYWxhbmNlIFNjYWxlIEZ1bGNydW0gYmVuZWF0aCB0aGUgdHJpYW5nbGVcbiAgICBjb25zdCBmdWxjcnVtWSA9IGN5ICsgcmFkaXVzICogMS4wMjtcbiAgICBjb25zdCBiZWFtSGFsZiA9IHJhZGl1cyAqIDAuODI7XG4gICAgY29uc3QgdGlsdEFuZ2xlID0gdGhpcy5jdXJyZW50VGlsdCAqIDAuMzI7XG4gICAgY29uc3QgaXNCYWxhbmNlZCA9IE1hdGguYWJzKHRoaXMuY3VycmVudFRpbHQpIDwgMC4wODtcbiAgICBjb25zdCBiZWFtQ29sb3IgPSBpc0JhbGFuY2VkID8gMHg0ZGUxZDkgOiBkaXNydXB0aW9uQWN0aXZlID8gMHhmMmE5M2IgOiAweGQ4YjI2ZTtcblxuICAgIC8vIEZ1bGNydW0gdHJpYW5ndWxhciBwZWRlc3RhbFxuICAgIGcuZmlsbFN0eWxlKDB4ZDhiMjZlLCAwLjg1KTtcbiAgICBnLmZpbGxUcmlhbmdsZShjeCwgZnVsY3J1bVksIGN4IC0gMTIsIGZ1bGNydW1ZICsgMTgsIGN4ICsgMTIsIGZ1bGNydW1ZICsgMTgpO1xuICAgIGcubGluZVN0eWxlKDEuNSwgMHgwZDE1MjIsIDAuOSk7XG4gICAgZy5zdHJva2VUcmlhbmdsZShjeCwgZnVsY3J1bVksIGN4IC0gMTIsIGZ1bGNydW1ZICsgMTgsIGN4ICsgMTIsIGZ1bGNydW1ZICsgMTgpO1xuXG4gICAgLy8gQmVhbSBlbmRwb2ludHNcbiAgICBjb25zdCBseCA9IGN4IC0gTWF0aC5jb3ModGlsdEFuZ2xlKSAqIGJlYW1IYWxmO1xuICAgIGNvbnN0IGx5ID0gZnVsY3J1bVkgLSBNYXRoLnNpbih0aWx0QW5nbGUpICogYmVhbUhhbGY7XG4gICAgY29uc3QgcnggPSBjeCArIE1hdGguY29zKHRpbHRBbmdsZSkgKiBiZWFtSGFsZjtcbiAgICBjb25zdCByeSA9IGZ1bGNydW1ZICsgTWF0aC5zaW4odGlsdEFuZ2xlKSAqIGJlYW1IYWxmO1xuXG4gICAgZy5saW5lU3R5bGUoNiwgYmVhbUNvbG9yLCAwLjIyKTtcbiAgICBnLmxpbmVCZXR3ZWVuKGx4LCBseSwgcngsIHJ5KTtcbiAgICBnLmxpbmVTdHlsZSgzLCBiZWFtQ29sb3IsIDAuOTUpO1xuICAgIGcubGluZUJldHdlZW4obHgsIGx5LCByeCwgcnkpO1xuXG4gICAgLy8gU2NhbGUgcGFucyAoT3BlbmluZyBIb29rIG9uIGxlZnQsIENvcmUgRXZpZGVuY2Ugb24gcmlnaHQpXG4gICAgZy5maWxsU3R5bGUoMHgwZDE1MjIsIDAuOSk7XG4gICAgZy5maWxsQ2lyY2xlKGx4LCBseSwgNyk7XG4gICAgZy5maWxsQ2lyY2xlKHJ4LCByeSwgNyk7XG4gICAgZy5saW5lU3R5bGUoMiwgYmVhbUNvbG9yLCAwLjk1KTtcbiAgICBnLnN0cm9rZUNpcmNsZShseCwgbHksIDcpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKHJ4LCByeSwgNyk7XG5cbiAgICAvLyBQb3NpdGlvbiBjcmlzcCB2ZXJ0ZXggbGFiZWxzXG4gICAgY29uc3Qgc2hvd0xhYmVscyA9IGlzUGxheWluZztcbiAgICBjb25zdCBjb21wYWN0ID0gcmFkaXVzIDwgODU7XG4gICAgdGhpcy5sYWJlbFNwZWFrZXIuc2V0VmlzaWJsZShzaG93TGFiZWxzKS5zZXRQb3NpdGlvbih0b3BWLngsIHRvcFYueSAtIChjb21wYWN0ID8gMTcgOiAyMikpO1xuICAgIHRoaXMubGFiZWxBdWRpZW5jZS5zZXRWaXNpYmxlKHNob3dMYWJlbHMpLnNldFBvc2l0aW9uKGxlZnRWLnggLSA0LCBsZWZ0Vi55ICsgKGNvbXBhY3QgPyAxNiA6IDIyKSk7XG4gICAgdGhpcy5sYWJlbFB1cnBvc2Uuc2V0VmlzaWJsZShzaG93TGFiZWxzKS5zZXRQb3NpdGlvbihyaWdodFYueCArIDQsIHJpZ2h0Vi55ICsgKGNvbXBhY3QgPyAxNiA6IDIyKSk7XG4gICAgdGhpcy5sYWJlbEV4aWdlbmNlLnNldFZpc2libGUoc2hvd0xhYmVscykuc2V0UG9zaXRpb24oY3gsIGN5ICsgKGNvbXBhY3QgPyAyMiA6IDMyKSk7XG4gICAgdGhpcy5sYWJlbENvbnRleHQuc2V0VmlzaWJsZShzaG93TGFiZWxzICYmICFjb21wYWN0KS5zZXRQb3NpdGlvbihjeCwgY3kgLSByYWRpdXMgKiAxLjI0KTtcblxuICAgIC8vIDUuIFVwZGF0ZSAmIGRyYXcgZXhwYW5kaW5nIHJpbmdzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucmluZ3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHIgPSB0aGlzLnJpbmdzW2ldO1xuICAgICAgci5yYWRpdXMgKz0gZHQgKiAyMTA7XG4gICAgICByLmFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHIucmFkaXVzIC8gci5tYXhSYWRpdXMpO1xuICAgICAgaWYgKHIuYWxwaGEgPD0gMC4wMikge1xuICAgICAgICB0aGlzLnJpbmdzLnNwbGljZShpLCAxKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGcubGluZVN0eWxlKDIuNSwgci5jb2xvciwgci5hbHBoYSAqIDAuODUpO1xuICAgICAgICBnLnN0cm9rZUNpcmNsZShyLngsIHIueSwgci5yYWRpdXMpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDYuIFVwZGF0ZSAmIGRyYXcgY2VsZWJyYXRpb24gLyBjcml0aXF1ZSBzcGFya3NcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5zcGFya3NbaV07XG4gICAgICBzcC5saWZlICs9IGR0O1xuICAgICAgaWYgKHNwLmxpZmUgPj0gc3AubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnNwYXJrcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgc3AueCArPSBzcC52eCAqIGR0O1xuICAgICAgc3AueSArPSBzcC52eSAqIGR0O1xuICAgICAgc3AudnkgKz0gMTIwICogZHQ7XG4gICAgICBjb25zdCBhID0gMSAtIHNwLmxpZmUgLyBzcC5tYXhMaWZlO1xuICAgICAgZy5maWxsU3R5bGUoc3AuY29sb3IsIGEpO1xuICAgICAgZy5maWxsQ2lyY2xlKHNwLngsIHNwLnksIHNwLnNpemUgKiBhKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBTQ0VOQVJJT1MgfSBmcm9tICcuLi9kYXRhL3NjZW5hcmlvcyc7XG5pbXBvcnQgeyB3YXJSb29tQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBESUFMX0tFWVMsIHR5cGUgR2FtZUNvbnRyb2xsZXIgfSBmcm9tICcuLi9zdGF0ZSc7XG5pbXBvcnQgdHlwZSB7IEF1ZGllbmNlSWQsIERpYWxLZXkgfSBmcm9tICcuLi90eXBlcyc7XG5cbmNvbnN0IERJQUxfTEFCRUxTOiBSZWNvcmQ8RGlhbEtleSwgc3RyaW5nPiA9IHtcbiAgc3BlYWtlcjogJzEgXHUwMEI3IFNwZWFrZXInLFxuICBhdWRpZW5jZTogJzIgXHUwMEI3IEF1ZGllbmNlJyxcbiAgcHVycG9zZTogJzMgXHUwMEI3IFB1cnBvc2UnLFxuICBleGlnZW5jZTogJzQgXHUwMEI3IEV4aWdlbmNlJyxcbiAgY29udGV4dDogJzUgXHUwMEI3IENvbnRleHQnLFxufTtcblxuZXhwb3J0IGNsYXNzIENvbnNvbGVPdmVybGF5IHtcbiAgcHJpdmF0ZSByb290OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb250cm9sbGVyOiBHYW1lQ29udHJvbGxlcjtcbiAgcHJpdmF0ZSBzaG93QXJjaGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIHNob3dIZWxwID0gZmFsc2U7XG4gIHByaXZhdGUgY29tcGFjdExlZnRUYWI6ICdkaWFscycgfCAnYnJpZWZpbmcnID0gJ2RpYWxzJztcbiAgcHJpdmF0ZSBjb21wYWN0UmlnaHRUYWI6ICdhdWRpZW5jZScgfCAnb3BlbmluZycgfCAnZXZpZGVuY2UnID0gJ2F1ZGllbmNlJztcbiAgcHJpdmF0ZSBsYXN0UmVuZGVyS2V5ID0gJyc7XG5cbiAgY29uc3RydWN0b3Iocm9vdDogSFRNTEVsZW1lbnQsIGNvbnRyb2xsZXI6IEdhbWVDb250cm9sbGVyKSB7XG4gICAgdGhpcy5yb290ID0gcm9vdDtcbiAgICB0aGlzLmNvbnRyb2xsZXIgPSBjb250cm9sbGVyO1xuICAgIHRoaXMuY29udHJvbGxlci5vbignY2hhbmdlJywgKCkgPT4gdGhpcy5yZW5kZXIoKSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHRoaXMuZm9yY2VSZW5kZXIoKSk7XG4gICAgdGhpcy5iaW5kS2V5Ym9hcmQoKTtcbiAgICB0aGlzLnJlbmRlcigpO1xuICB9XG5cbiAgcHJpdmF0ZSBpc0NvbXBhY3RIZWlnaHQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHdpbmRvdy5pbm5lckhlaWdodCA8PSA0NjA7XG4gIH1cblxuICBwcml2YXRlIGJpbmRLZXlib2FyZCgpOiB2b2lkIHtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBjb25zdCBzbmFwID0gdGhpcy5jb250cm9sbGVyLmdldFNuYXBzaG90KCk7XG4gICAgICBpZiAoZS5rZXkgPT09ICdtJyB8fCBlLmtleSA9PT0gJ00nKSB7XG4gICAgICAgIHdhclJvb21BdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMuZm9yY2VSZW5kZXIoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHNuYXAuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuY29udHJvbGxlci5zdGFydENhbXBhaWduKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChzbmFwLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHNuYXAucGhhc2UgPT09ICdjYWxpYnJhdGUnKSB7XG4gICAgICAgIGNvbnN0IGlkeCA9IE51bWJlcihlLmtleSkgLSAxO1xuICAgICAgICBpZiAoaWR4ID49IDAgJiYgaWR4IDwgRElBTF9LRVlTLmxlbmd0aCkge1xuICAgICAgICAgIHRoaXMuY29udHJvbGxlci5jeWNsZURpYWwoRElBTF9LRVlTW2lkeF0sIDEpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAoc25hcC5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiBzbmFwLnBoYXNlID09PSAncmVzdWx0JyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmNvbnRyb2xsZXIuYWR2YW5jZUFmdGVyUmVzdWx0KCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgZm9yY2VSZW5kZXIoKTogdm9pZCB7XG4gICAgdGhpcy5sYXN0UmVuZGVyS2V5ID0gJyc7XG4gICAgdGhpcy5yZW5kZXIoKTtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoKTogdm9pZCB7XG4gICAgY29uc3Qgc25hcCA9IHRoaXMuY29udHJvbGxlci5nZXRTbmFwc2hvdCgpO1xuICAgIGNvbnN0IHMgPSB0aGlzLmNvbnRyb2xsZXIuZ2V0U2NlbmFyaW8oKTtcblxuICAgIC8vIFVwZGF0ZSBvbmx5IHRpbWVyIGJhciBzbW9vdGhseSBpZiBvbmx5IGRpc3J1cHRpb24gdGltZXIgY2hhbmdlZFxuICAgIGNvbnN0IHN0YXRlS2V5ID0gSlNPTi5zdHJpbmdpZnkoe1xuICAgICAgc2NyZWVuOiBzbmFwLnNjcmVlbixcbiAgICAgIHBoYXNlOiBzbmFwLnBoYXNlLFxuICAgICAgc2NvcmU6IHNuYXAuc2NvcmUsXG4gICAgICBsaXZlczogc25hcC5saXZlcyxcbiAgICAgIG92YXRpb25zOiBzbmFwLm92YXRpb25zLFxuICAgICAgc2NlbmFyaW9JZDogc25hcC5zY2VuYXJpb0lkLFxuICAgICAgYWN0aXZlQXVkaWVuY2U6IHNuYXAuYWN0aXZlQXVkaWVuY2UsXG4gICAgICBkaWFsczogdGhpcy5jb250cm9sbGVyLnNlbGVjdGVkRGlhbHMsXG4gICAgICBkaWFsc0xvY2tlZDogc25hcC5kaWFsc0xvY2tlZCxcbiAgICAgIG9wZW5JZDogdGhpcy5jb250cm9sbGVyLnNlbGVjdGVkT3BlbmluZ0lkLFxuICAgICAgZXZJZDogdGhpcy5jb250cm9sbGVyLnNlbGVjdGVkRXZpZGVuY2VJZCxcbiAgICAgIHNob3dBcmNoaXZlOiB0aGlzLnNob3dBcmNoaXZlLFxuICAgICAgc2hvd0hlbHA6IHRoaXMuc2hvd0hlbHAsXG4gICAgICBjb21wYWN0OiB0aGlzLmlzQ29tcGFjdEhlaWdodCgpLFxuICAgICAgY29tcGFjdExlZnRUYWI6IHRoaXMuY29tcGFjdExlZnRUYWIsXG4gICAgICBjb21wYWN0UmlnaHRUYWI6IHRoaXMuY29tcGFjdFJpZ2h0VGFiLFxuICAgICAgbXV0ZWQ6IHdhclJvb21BdWRpby5pc011dGVkKCksXG4gICAgICB1bmxvY2tlZDogdGhpcy5jb250cm9sbGVyLnByb2dyZXNzLnVubG9ja2VkQmx1ZXByaW50cy5sZW5ndGgsXG4gICAgfSk7XG5cbiAgICBpZiAoc3RhdGVLZXkgPT09IHRoaXMubGFzdFJlbmRlcktleSkge1xuICAgICAgLy8gRmFzdC1wYXRoOiB1cGRhdGUgY291bnRkb3duIHRpbWVyIGJhciB3aXRob3V0IHRlYXJpbmcgZG93biBET00gZm9jdXMvc2Nyb2xsXG4gICAgICBjb25zdCB0aW1lckZpbGwgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcjxIVE1MRWxlbWVudD4oJy50aW1lci1iYXItZmlsbCcpO1xuICAgICAgY29uc3QgdGltZXJUeHQgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcjxIVE1MRWxlbWVudD4oJy5kaXNydXB0aW9uLWNsb2NrJyk7XG4gICAgICBpZiAodGltZXJGaWxsICYmIHRpbWVyVHh0ICYmIHNuYXAuZGlzcnVwdGlvbkFjdGl2ZSkge1xuICAgICAgICBjb25zdCBwY3QgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIChzbmFwLmRpc3J1cHRpb25SZW1haW5pbmdTZWMgLyBzLmRpc3J1cHRpb24udGltZUxpbWl0U2VjKSAqIDEwMCkpO1xuICAgICAgICB0aW1lckZpbGwuc3R5bGUud2lkdGggPSBgJHtwY3R9JWA7XG4gICAgICAgIHRpbWVyVHh0LnRleHRDb250ZW50ID0gYCR7TWF0aC5jZWlsKHNuYXAuZGlzcnVwdGlvblJlbWFpbmluZ1NlYyl9c2A7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMubGFzdFJlbmRlcktleSA9IHN0YXRlS2V5O1xuXG4gICAgaWYgKHNuYXAuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnJlbmRlclRpdGxlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHNuYXAuc2NyZWVuID09PSAnZ2FtZW92ZXInIHx8IHNuYXAuc2NyZWVuID09PSAndmljdG9yeScpIHtcbiAgICAgIHRoaXMucmVuZGVyRW5kU2NyZWVuKHNuYXAuc2NyZWVuID09PSAndmljdG9yeScpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMucmVuZGVyR2FtZXBsYXkoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVGl0bGUoKTogdm9pZCB7XG4gICAgY29uc3QgdW5sb2NrZWRDb3VudCA9IHRoaXMuY29udHJvbGxlci5wcm9ncmVzcy51bmxvY2tlZEJsdWVwcmludHMubGVuZ3RoO1xuICAgIGNvbnN0IGJlc3RTY29yZSA9IHRoaXMuY29udHJvbGxlci5wcm9ncmVzcy5iZXN0U2NvcmU7XG4gICAgdGhpcy5yb290LmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1iYWNrZHJvcFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtY2FyZFwiPlxuICAgICAgICAgIDxpbWcgY2xhc3M9XCJ0aXRsZS1jcmVzdFwiIHNyYz1cImFzc2V0cy9zcHJpdGVzL2JsdWVwcmludF9jcmVzdC5wbmdcIiBhbHQ9XCJSaGV0b3JpY2FsIFRyaWFuZ2xlIENyZXN0XCIgLz5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUta2lja2VyXCI+Q0lWSUMtRURJVE9SSUFMIFdBUiBST09NIFx1MDBCNyBBUCBMQU5HICZhbXA7IFJIRVRPUklDPC9kaXY+XG4gICAgICAgICAgPGgxIGNsYXNzPVwidGl0bGUtaGVhZGluZ1wiPlJoZXRvcmljYWwgVHJpYW5nbGUgQ29uc29sZTwvaDE+XG4gICAgICAgICAgPHAgY2xhc3M9XCJ0aXRsZS1kZXNjXCI+XG4gICAgICAgICAgICBJbnNwZWN0IHVyZ2VudCBjaXZpYyBicmllZmluZ3MsIGxvY2sgaW4gdGhlIGZpdmUgcmhldG9yaWNhbC1zaXR1YXRpb24gZGlhbHMsIGFuZCB0dW5lIHlvdXIgb3BlbmluZyAmYW1wOyBldmlkZW5jZSB0byB3aW4gYSBTdGFuZGluZyBPdmF0aW9uXHUyMDE0ZXZlbiB3aGVuIGJyZWFraW5nIG5ld3Mgc2hpZnRzIHRoZSByb29tLlxuICAgICAgICAgIDwvcD5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtc3RlcHNcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1zdGVwXCI+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidGl0bGUtc3RlcC1udW1cIj4wMSBcdTAwQjcgQ0FMSUJSQVRFPC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInRpdGxlLXN0ZXAtdGV4dFwiPkxvY2sgU3BlYWtlciwgQXVkaWVuY2UsIFB1cnBvc2UsIEV4aWdlbmNlICZhbXA7IENvbnRleHQ8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1zdGVwXCI+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidGl0bGUtc3RlcC1udW1cIj4wMiBcdTAwQjcgU0hJRlQgJmFtcDsgRFJBRlQ8L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidGl0bGUtc3RlcC10ZXh0XCI+VGVzdCBBdWRpZW5jZSBzaGlmdHMgYW5kIHBhaXIgT3BlbmluZyArIEV2aWRlbmNlPC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtc3RlcFwiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInRpdGxlLXN0ZXAtbnVtXCI+MDMgXHUwMEI3IFJFQ0FMSUJSQVRFPC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInRpdGxlLXN0ZXAtdGV4dFwiPkNvdW50ZXIgYnJlYWtpbmcgZmxhc2hlcyAmYW1wOyByaXZhbCBjaGFsbGVuZ2VycyBsaXZlPC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLWFjdGlvbnNcIj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tcHJpbWFyeVwiIGlkPVwiYnRuLXN0YXJ0LWdhbWVcIiB0eXBlPVwiYnV0dG9uXCI+RW50ZXIgV2FyIFJvb208L2J1dHRvbj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tc2Vjb25kYXJ5XCIgaWQ9XCJidG4tb3Blbi1hcmNoaXZlLXRpdGxlXCIgdHlwZT1cImJ1dHRvblwiPkJsdWVwcmludHMgKCR7dW5sb2NrZWRDb3VudH0vMik8L2J1dHRvbj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tc2Vjb25kYXJ5XCIgaWQ9XCJidG4tbXV0ZS10aXRsZVwiIHR5cGU9XCJidXR0b25cIj4ke3dhclJvb21BdWRpby5pc011dGVkKCkgPyAnQXVkaW86IE9mZicgOiAnQXVkaW86IE9uJ308L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtbWV0YVwiPkJFU1QgU0NPUkU6ICR7YmVzdFNjb3JlfSAmbmJzcDtcdTAwQjcmbmJzcDsgT1ZBVElPTlMgRUFSTkVEOiAke3RoaXMuY29udHJvbGxlci5wcm9ncmVzcy50b3RhbE92YXRpb25zfTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgJHt0aGlzLnNob3dBcmNoaXZlID8gdGhpcy5yZW5kZXJBcmNoaXZlTW9kYWxIdG1sKCkgOiAnJ31cbiAgICBgO1xuXG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tc3RhcnQtZ2FtZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY29udHJvbGxlci5zdGFydENhbXBhaWduKCk7XG4gICAgfSk7XG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tb3Blbi1hcmNoaXZlLXRpdGxlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdm9pZCB3YXJSb29tQXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIHdhclJvb21BdWRpby5wbGF5U2Z4KCdjYXJkX2ZsaXAnKTtcbiAgICAgIHRoaXMuc2hvd0FyY2hpdmUgPSB0cnVlO1xuICAgICAgdGhpcy5mb3JjZVJlbmRlcigpO1xuICAgIH0pO1xuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLW11dGUtdGl0bGUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB3YXJSb29tQXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5mb3JjZVJlbmRlcigpO1xuICAgIH0pO1xuICAgIHRoaXMuYmluZE1vZGFsQ2xvc2VIYW5kbGVycygpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJHYW1lcGxheSgpOiB2b2lkIHtcbiAgICBjb25zdCBzbmFwID0gdGhpcy5jb250cm9sbGVyLmdldFNuYXBzaG90KCk7XG4gICAgY29uc3QgcyA9IHRoaXMuY29udHJvbGxlci5nZXRTY2VuYXJpbygpO1xuICAgIGNvbnN0IHF1ZXVlID0gdGhpcy5jb250cm9sbGVyLmdldENhbXBhaWduUXVldWUoKTtcbiAgICBjb25zdCBhY3RpdmVBdWQgPSBzLmF1ZGllbmNlcy5maW5kKChhKSA9PiBhLmlkID09PSBzbmFwLmFjdGl2ZUF1ZGllbmNlKSA/PyBzLmF1ZGllbmNlc1swXTtcbiAgICBjb25zdCBpc0NhbGlicmF0aW5nID0gc25hcC5waGFzZSA9PT0gJ2NhbGlicmF0ZSc7XG4gICAgY29uc3QgaXNEcmFmdGluZyA9IHNuYXAucGhhc2UgPT09ICdkcmFmdCcgfHwgc25hcC5waGFzZSA9PT0gJ2Rpc3J1cHRpb24nO1xuICAgIGNvbnN0IGNhbkRlbGl2ZXIgPVxuICAgICAgaXNEcmFmdGluZyAmJiBCb29sZWFuKHRoaXMuY29udHJvbGxlci5zZWxlY3RlZE9wZW5pbmdJZCAmJiB0aGlzLmNvbnRyb2xsZXIuc2VsZWN0ZWRFdmlkZW5jZUlkKTtcblxuICAgIGNvbnN0IHNlYWxzSHRtbCA9IEFycmF5LmZyb20oeyBsZW5ndGg6IHNuYXAubWF4TGl2ZXMgfSwgKF8sIGkpID0+XG4gICAgICBgPHNwYW4gY2xhc3M9XCJzZWFsLWRvdCAke2kgPj0gc25hcC5saXZlcyA/ICdsb3N0JyA6ICcnfVwiIHRpdGxlPVwiQ3JlZGliaWxpdHkgU2VhbFwiPjwvc3Bhbj5gXG4gICAgKS5qb2luKCcnKTtcblxuICAgIGNvbnN0IGRpYWxzSHRtbCA9IERJQUxfS0VZUy5tYXAoKGtleSkgPT4ge1xuICAgICAgY29uc3Qgb3B0cyA9IHMuZGlhbHNba2V5XTtcbiAgICAgIGNvbnN0IHNlbGVjdGVkSWQgPSB0aGlzLmNvbnRyb2xsZXIuc2VsZWN0ZWREaWFsc1trZXldO1xuICAgICAgY29uc3Qgc2VsZWN0ZWRPcHQgPSBvcHRzLmZpbmQoKG8pID0+IG8uaWQgPT09IHNlbGVjdGVkSWQpID8/IG9wdHNbMF07XG4gICAgICBjb25zdCBpc0NvcnJlY3QgPSBzZWxlY3RlZElkID09PSBzLmNvcnJlY3REaWFsc1trZXldO1xuICAgICAgY29uc3Qgcm93Q2xzID0gc25hcC5kaWFsc0xvY2tlZFxuICAgICAgICA/IGlzQ29ycmVjdFxuICAgICAgICAgID8gJ2RpYWwtbWF0Y2hlZC1sb2NrZWQnXG4gICAgICAgICAgOiAnZGlhbC1taXNzZWQtbG9ja2VkJ1xuICAgICAgICA6ICcnO1xuXG4gICAgICBjb25zdCBzdGF0dXNCYWRnZSA9IHNuYXAuZGlhbHNMb2NrZWRcbiAgICAgICAgPyBgPHNwYW4gY2xhc3M9XCJkaWFsLXN0YXR1cy1waWxsICR7aXNDb3JyZWN0ID8gJ29rJyA6ICdtaXNzJ31cIj4ke2lzQ29ycmVjdCA/ICdBTElHTkVEJyA6ICdPRkYnfTwvc3Bhbj5gXG4gICAgICAgIDogYDxkaXYgY2xhc3M9XCJkaWFsLWNvbnRyb2xzXCI+XG4gICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImRpYWwtYnRuXCIgZGF0YS1kaWFsPVwiJHtrZXl9XCIgZGF0YS1kaXI9XCItMVwiIHR5cGU9XCJidXR0b25cIiBhcmlhLWxhYmVsPVwiUHJldmlvdXMgJHtrZXl9XCI+XHUyMDM5PC9idXR0b24+XG4gICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImRpYWwtYnRuXCIgZGF0YS1kaWFsPVwiJHtrZXl9XCIgZGF0YS1kaXI9XCIxXCIgdHlwZT1cImJ1dHRvblwiIGFyaWEtbGFiZWw9XCJOZXh0ICR7a2V5fVwiPlx1MjAzQTwvYnV0dG9uPlxuICAgICAgICAgICA8L2Rpdj5gO1xuXG4gICAgICByZXR1cm4gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZGlhbC1yb3cgJHtyb3dDbHN9XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImRpYWwtbWV0YVwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJkaWFsLW5hbWVcIj4ke0RJQUxfTEFCRUxTW2tleV19PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJkaWFsLXZhbHVlXCI+JHtzZWxlY3RlZE9wdC5sYWJlbH08L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgJHtzdGF0dXNCYWRnZX1cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgIH0pLmpvaW4oJycpO1xuXG4gICAgY29uc3QgYXVkVGFic0h0bWwgPSBzLmF1ZGllbmNlc1xuICAgICAgLm1hcCgoYSkgPT4ge1xuICAgICAgICBjb25zdCBpc0FjdGl2ZSA9IGEuaWQgPT09IHNuYXAuYWN0aXZlQXVkaWVuY2U7XG4gICAgICAgIGNvbnN0IGlzRm9yY2VkID0gc25hcC5kaXNydXB0aW9uQWN0aXZlICYmIHMuZGlzcnVwdGlvbi5mb3JjZWRBdWRpZW5jZSA9PT0gYS5pZDtcbiAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICA8YnV0dG9uXG4gICAgICAgICAgICBjbGFzcz1cImF1ZC10YWIgJHtpc0FjdGl2ZSA/ICdhY3RpdmUnIDogJyd9ICR7aXNGb3JjZWQgPyAnZm9yY2VkLXRhcmdldCcgOiAnJ31cIlxuICAgICAgICAgICAgZGF0YS1hdWQ9XCIke2EuaWR9XCJcbiAgICAgICAgICAgIHR5cGU9XCJidXR0b25cIlxuICAgICAgICAgICAgJHtpc0NhbGlicmF0aW5nID8gJ2Rpc2FibGVkJyA6ICcnfVxuICAgICAgICAgID4ke2Euc2hvcnROYW1lfTwvYnV0dG9uPlxuICAgICAgICBgO1xuICAgICAgfSlcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIGNvbnN0IG9wZW5pbmdzSHRtbCA9IHMub3BlbmluZ3NcbiAgICAgIC5tYXAoKG8pID0+IHtcbiAgICAgICAgY29uc3Qgc2VsID0gdGhpcy5jb250cm9sbGVyLnNlbGVjdGVkT3BlbmluZ0lkID09PSBvLmlkO1xuICAgICAgICByZXR1cm4gYFxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJjaG9pY2UtY2FyZCAke3NlbCA/ICdzZWxlY3RlZCcgOiAnJ31cIiBkYXRhLW9wZW49XCIke28uaWR9XCIgdHlwZT1cImJ1dHRvblwiICR7aXNDYWxpYnJhdGluZyA/ICdkaXNhYmxlZCcgOiAnJ30+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2hvaWNlLXRvcFwiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImNob2ljZS10aXRsZVwiPiR7by50aXRsZX08L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY2hvaWNlLWFwcGVhbFwiPiR7by5hcHBlYWx9PC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8cCBjbGFzcz1cImNob2ljZS1leGNlcnB0XCI+JHtvLmV4Y2VycHR9PC9wPlxuICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICBgO1xuICAgICAgfSlcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIGNvbnN0IGV2aWRlbmNlc0h0bWwgPSBzLmV2aWRlbmNlc1xuICAgICAgLm1hcCgoZXYpID0+IHtcbiAgICAgICAgY29uc3Qgc2VsID0gdGhpcy5jb250cm9sbGVyLnNlbGVjdGVkRXZpZGVuY2VJZCA9PT0gZXYuaWQ7XG4gICAgICAgIHJldHVybiBgXG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImNob2ljZS1jYXJkICR7c2VsID8gJ3NlbGVjdGVkJyA6ICcnfVwiIGRhdGEtZXY9XCIke2V2LmlkfVwiIHR5cGU9XCJidXR0b25cIiAke2lzQ2FsaWJyYXRpbmcgPyAnZGlzYWJsZWQnIDogJyd9PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNob2ljZS10b3BcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJjaG9pY2UtdGl0bGVcIj4ke2V2LnRpdGxlfTwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJjaG9pY2UtYXBwZWFsXCI+JHtldi5hcHBlYWx9PC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8cCBjbGFzcz1cImNob2ljZS1leGNlcnB0XCI+JHtldi5leGNlcnB0fTwvcD5cbiAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgYDtcbiAgICAgIH0pXG4gICAgICAuam9pbignJyk7XG5cbiAgICBjb25zdCBmdWxjcnVtQmFsYW5jZWQgPSBNYXRoLmFicyhzbmFwLmZ1bGNydW1UaWx0KSA8IDAuMDg7XG4gICAgY29uc3QgcmVzb25hbmNlUGN0ID0gTWF0aC5yb3VuZChzbmFwLnJlc29uYW5jZSAqIDEwMCk7XG4gICAgY29uc3QgcGhhc2VIaW50ID0gaXNDYWxpYnJhdGluZ1xuICAgICAgPyAnU1RFUCAxOiBSZWFkIHRoZSBicmllZmluZyBhbmQgY2FsaWJyYXRlIGFsbCA1IGRpYWxzLCB0aGVuIExvY2sgRGlhbHMuJ1xuICAgICAgOiBzbmFwLmRpc3J1cHRpb25BY3RpdmVcbiAgICAgICAgPyBgQUxFUlQ6IEF1ZGllbmNlIHNoaWZ0ZWQgdG8gJHthY3RpdmVBdWQubmFtZX0hIFN3YXAgT3BlbmluZyAmIEV2aWRlbmNlIHRvIG1hdGNoLmBcbiAgICAgICAgOiAnU1RFUCAyOiBUZXN0IEF1ZGllbmNlIHNoaWZ0cywgcGljayBtYXRjaGluZyBPcGVuaW5nICYgRXZpZGVuY2UsIHRoZW4gRGVsaXZlci4nO1xuXG4gICAgY29uc3QgZGlzcnVwdGlvbkh0bWwgPSBzbmFwLmRpc3J1cHRpb25BY3RpdmVcbiAgICAgID8gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZGlzcnVwdGlvbi1iYW5uZXIgJHtzLmRpc3J1cHRpb24ua2luZCA9PT0gJ25ld3NfZmxhc2gnID8gJ2tpbmQtbmV3cycgOiAnJ31cIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGlzcnVwdGlvbi10b3BcIj5cbiAgICAgICAgICAgIDxpbWcgY2xhc3M9XCJkaXNydXB0aW9uLWJhZGdlLWltZ1wiIHNyYz1cIiR7cy5kaXNydXB0aW9uLmtpbmQgPT09ICdyaXZhbF9jaGFsbGVuZ2VyJyA/ICdhc3NldHMvc3ByaXRlcy9yaXZhbF9iYWRnZS5wbmcnIDogJ2Fzc2V0cy9zcHJpdGVzL2NpdmljX3NlYWwucG5nJ31cIiBhbHQ9XCJBbGVydFwiIC8+XG4gICAgICAgICAgICA8ZGl2IHN0eWxlPVwiZmxleDoxXCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJkaXNydXB0aW9uLWhlYWRsaW5lXCI+JHtzLmRpc3J1cHRpb24uaGVhZGxpbmV9IFx1MDBCNyA8c3BhbiBjbGFzcz1cImRpc3J1cHRpb24tY2xvY2tcIj4ke01hdGguY2VpbChzbmFwLmRpc3J1cHRpb25SZW1haW5pbmdTZWMpfXM8L3NwYW4+PC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgc3R5bGU9XCJmb250LWZhbWlseTonU3BhY2UgTW9ubycsbW9ub3NwYWNlO2ZvbnQtc2l6ZToxMHB4O2NvbG9yOiNmMmNmODg7XCI+JHtzLmRpc3J1cHRpb24uc291cmNlfTwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPHAgY2xhc3M9XCJkaXNydXB0aW9uLWRldGFpbFwiPiR7cy5kaXNydXB0aW9uLmRldGFpbH08L3A+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRpbWVyLWJhci13cmFwXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwidGltZXItYmFyLWZpbGxcIiBzdHlsZT1cIndpZHRoOiR7TWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCAoc25hcC5kaXNydXB0aW9uUmVtYWluaW5nU2VjIC8gcy5kaXNydXB0aW9uLnRpbWVMaW1pdFNlYykgKiAxMDApKX0lXCI+PC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYFxuICAgICAgOiAnPGRpdj48L2Rpdj4nO1xuXG4gICAgY29uc3QgY29tcGFjdCA9IHRoaXMuaXNDb21wYWN0SGVpZ2h0KCk7XG4gICAgY29uc3QgbGVmdFRhYnNIdG1sID0gY29tcGFjdFxuICAgICAgPyBgPGRpdiBjbGFzcz1cImNvbXBhY3QtdGFiLWJhclwiPlxuICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiY29tcGFjdC10YWIgJHt0aGlzLmNvbXBhY3RMZWZ0VGFiID09PSAnZGlhbHMnID8gJ2FjdGl2ZScgOiAnJ31cIiBkYXRhLWxlZnQtdGFiPVwiZGlhbHNcIiB0eXBlPVwiYnV0dG9uXCI+NSBEaWFsczwvYnV0dG9uPlxuICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiY29tcGFjdC10YWIgJHt0aGlzLmNvbXBhY3RMZWZ0VGFiID09PSAnYnJpZWZpbmcnID8gJ2FjdGl2ZScgOiAnJ31cIiBkYXRhLWxlZnQtdGFiPVwiYnJpZWZpbmdcIiB0eXBlPVwiYnV0dG9uXCI+QnJpZWZpbmc8L2J1dHRvbj5cbiAgICAgICAgIDwvZGl2PmBcbiAgICAgIDogJyc7XG4gICAgY29uc3QgcmlnaHRUYWJzSHRtbCA9IGNvbXBhY3RcbiAgICAgID8gYDxkaXYgY2xhc3M9XCJjb21wYWN0LXRhYi1iYXJcIj5cbiAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImNvbXBhY3QtdGFiICR7dGhpcy5jb21wYWN0UmlnaHRUYWIgPT09ICdhdWRpZW5jZScgPyAnYWN0aXZlJyA6ICcnfVwiIGRhdGEtcmlnaHQtdGFiPVwiYXVkaWVuY2VcIiB0eXBlPVwiYnV0dG9uXCI+QXVkaWVuY2U8L2J1dHRvbj5cbiAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImNvbXBhY3QtdGFiICR7dGhpcy5jb21wYWN0UmlnaHRUYWIgPT09ICdvcGVuaW5nJyA/ICdhY3RpdmUnIDogJyd9XCIgZGF0YS1yaWdodC10YWI9XCJvcGVuaW5nXCIgdHlwZT1cImJ1dHRvblwiPk9wZW5pbmc8L2J1dHRvbj5cbiAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImNvbXBhY3QtdGFiICR7dGhpcy5jb21wYWN0UmlnaHRUYWIgPT09ICdldmlkZW5jZScgPyAnYWN0aXZlJyA6ICcnfVwiIGRhdGEtcmlnaHQtdGFiPVwiZXZpZGVuY2VcIiB0eXBlPVwiYnV0dG9uXCI+RXZpZGVuY2U8L2J1dHRvbj5cbiAgICAgICAgIDwvZGl2PmBcbiAgICAgIDogJyc7XG5cbiAgICBjb25zdCBzaG93QnJpZWZpbmcgPSAhY29tcGFjdCB8fCB0aGlzLmNvbXBhY3RMZWZ0VGFiID09PSAnYnJpZWZpbmcnO1xuICAgIGNvbnN0IHNob3dEaWFscyA9ICFjb21wYWN0IHx8IHRoaXMuY29tcGFjdExlZnRUYWIgPT09ICdkaWFscyc7XG4gICAgY29uc3Qgc2hvd0F1ZGllbmNlID0gIWNvbXBhY3QgfHwgdGhpcy5jb21wYWN0UmlnaHRUYWIgPT09ICdhdWRpZW5jZSc7XG4gICAgY29uc3Qgc2hvd09wZW5pbmcgPSAhY29tcGFjdCB8fCB0aGlzLmNvbXBhY3RSaWdodFRhYiA9PT0gJ29wZW5pbmcnO1xuICAgIGNvbnN0IHNob3dFdmlkZW5jZSA9ICFjb21wYWN0IHx8IHRoaXMuY29tcGFjdFJpZ2h0VGFiID09PSAnZXZpZGVuY2UnO1xuXG4gICAgdGhpcy5yb290LmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJodWQtc2hlbGxcIj5cbiAgICAgICAgPGhlYWRlciBjbGFzcz1cInRvcGJhclwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0b3BiYXItbGVmdFwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0aWVyLXBpbGwgJHtzLnRpZXIgPT09IDMgPyAndGllci0zJyA6ICcnfVwiPiR7cy50aWVyID09PSAzID8gJ0JMVUVQUklOVCBUMycgOiBgQlJJRUZJTkcgJHtzbmFwLnNjZW5hcmlvSW5kZXggKyAxfS8ke3F1ZXVlLmxlbmd0aH1gfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2NlbmFyaW8taGVhZGluZ1wiPiR7cy50aXRsZX08L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRvcGJhci1zdGF0c1wiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtY2hpcFwiPjxzcGFuIGNsYXNzPVwic3RhdC1sYWJlbFwiPkNSRURJQklMSVRZPC9zcGFuPjxzcGFuIGNsYXNzPVwic2VhbC1kb3RzXCI+JHtzZWFsc0h0bWx9PC9zcGFuPjwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtY2hpcFwiPjxzcGFuIGNsYXNzPVwic3RhdC1sYWJlbFwiPlNDT1JFPC9zcGFuPjxzcGFuPiR7c25hcC5zY29yZX08L3NwYW4+PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1jaGlwXCI+PHNwYW4gY2xhc3M9XCJzdGF0LWxhYmVsXCI+T1ZBVElPTlM8L3NwYW4+PHNwYW4+JHtzbmFwLm92YXRpb25zfTwvc3Bhbj48L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidG9wYmFyLWFjdGlvbnNcIj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tc2Vjb25kYXJ5XCIgaWQ9XCJidG4tYXJjaGl2ZVwiIHR5cGU9XCJidXR0b25cIiB0aXRsZT1cIkJsdWVwcmludCBBcmNoaXZlXCI+QXJjaGl2ZTwvYnV0dG9uPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0bi1zZWNvbmRhcnlcIiBpZD1cImJ0bi1oZWxwXCIgdHlwZT1cImJ1dHRvblwiIHRpdGxlPVwiU3RyYXRlZ3kgR3VpZGVcIj4/PC9idXR0b24+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuLXNlY29uZGFyeVwiIGlkPVwiYnRuLW11dGVcIiB0eXBlPVwiYnV0dG9uXCIgdGl0bGU9XCJUb2dnbGUgQXVkaW9cIj4ke3dhclJvb21BdWRpby5pc011dGVkKCkgPyAnTXV0ZWQnIDogJ0F1ZGlvJ308L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9oZWFkZXI+XG5cbiAgICAgICAgPGRpdiBjbGFzcz1cIndvcmtzcGFjZS1ncmlkXCI+XG4gICAgICAgICAgPHNlY3Rpb24gY2xhc3M9XCJwYW5lbC1jb2xcIj5cbiAgICAgICAgICAgICR7bGVmdFRhYnNIdG1sfVxuICAgICAgICAgICAgJHtcbiAgICAgICAgICAgICAgc2hvd0JyaWVmaW5nXG4gICAgICAgICAgICAgICAgPyBgPGRpdiBjbGFzcz1cImNhcmQtYm94XCI+XG4gICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYXJkLWhlYWRlclwiPlxuICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2VjdGlvbi1raWNrZXJcIj5CcmllZmluZyBFeGNlcnB0PC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZGF0ZWxpbmUtYmFkZ2VcIj4ke3MuZGF0ZWxpbmV9PC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgPHAgY2xhc3M9XCJicmllZmluZy1leGNlcnB0XCI+JHtzLmJyaWVmaW5nRXhjZXJwdH08L3A+XG4gICAgICAgICAgICAgICAgICA8L2Rpdj5gXG4gICAgICAgICAgICAgICAgOiAnJ1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgJHtcbiAgICAgICAgICAgICAgc2hvd0RpYWxzXG4gICAgICAgICAgICAgICAgPyBgPGRpdiBjbGFzcz1cImNhcmQtYm94XCI+XG4gICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYXJkLWhlYWRlclwiPlxuICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2VjdGlvbi1raWNrZXJcIj41IFJoZXRvcmljYWwgRGlhbHM8L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJkYXRlbGluZS1iYWRnZVwiPiR7c25hcC5kaWFsc0xvY2tlZCA/IGBMT0NLRUQgXHUwMEI3ICR7c25hcC5kaWFsQWNjdXJhY3l9JWAgOiAnQ0FMSUJSQVRJTkcnfTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJkaWFsLWxpc3RcIj4ke2RpYWxzSHRtbH08L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgJHtcbiAgICAgICAgICAgICAgICAgICAgICBpc0NhbGlicmF0aW5nXG4gICAgICAgICAgICAgICAgICAgICAgICA/IGA8YnV0dG9uIGNsYXNzPVwiYnRuLXByaW1hcnkgZnVsbC13aWR0aC1jdGFcIiBpZD1cImJ0bi1sb2NrLWRpYWxzXCIgdHlwZT1cImJ1dHRvblwiPkxvY2sgNSBEaWFsczwvYnV0dG9uPmBcbiAgICAgICAgICAgICAgICAgICAgICAgIDogJydcbiAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgPC9kaXY+YFxuICAgICAgICAgICAgICAgIDogJydcbiAgICAgICAgICAgIH1cbiAgICAgICAgICA8L3NlY3Rpb24+XG5cbiAgICAgICAgICA8c2VjdGlvbiBjbGFzcz1cImNlbnRlci1zdGFnZVwiPlxuICAgICAgICAgICAgJHtkaXNydXB0aW9uSHRtbH1cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0ZWxlbWV0cnktc3RyaXBcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInRlbGVtZXRyeS1yb3dcIj5cbiAgICAgICAgICAgICAgICA8c3Bhbj5SRVNPTkFOQ0U6IDxzdHJvbmcgc3R5bGU9XCJjb2xvcjoke3Jlc29uYW5jZVBjdCA+PSA4NSA/ICd2YXIoLS1jeWFuKScgOiAndmFyKC0tYnJhc3MtYnJpZ2h0KSd9XCI+JHtyZXNvbmFuY2VQY3R9JTwvc3Ryb25nPjwvc3Bhbj5cbiAgICAgICAgICAgICAgICA8c3Bhbj5GVUxDUlVNOiA8c3Ryb25nIHN0eWxlPVwiY29sb3I6JHtmdWxjcnVtQmFsYW5jZWQgPyAndmFyKC0tY3lhbiknIDogJ3ZhcigtLWFtYmVyKSd9XCI+JHtmdWxjcnVtQmFsYW5jZWQgPyAnQkFMQU5DRUQnIDogJ1RJTFRFRCd9PC9zdHJvbmc+PC9zcGFuPlxuICAgICAgICAgICAgICAgIDxzcGFuPkhBTEw6IDxzdHJvbmcgc3R5bGU9XCJjb2xvcjp2YXIoLS1jcmVhbSlcIj4ke2FjdGl2ZUF1ZC5zaG9ydE5hbWUudG9VcHBlckNhc2UoKX08L3N0cm9uZz48L3NwYW4+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwidGVsZW1ldHJ5LWhpbnRcIj4ke3BoYXNlSGludH08L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvc2VjdGlvbj5cblxuICAgICAgICAgIDxzZWN0aW9uIGNsYXNzPVwicGFuZWwtY29sXCI+XG4gICAgICAgICAgICAke3JpZ2h0VGFic0h0bWx9XG4gICAgICAgICAgICAke1xuICAgICAgICAgICAgICBzaG93QXVkaWVuY2VcbiAgICAgICAgICAgICAgICA/IGA8ZGl2IGNsYXNzPVwiY2FyZC1ib3ggJHtpc0NhbGlicmF0aW5nID8gJ2xvY2tlZC1kaW0nIDogJyd9XCI+XG4gICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYXJkLWhlYWRlclwiPlxuICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2VjdGlvbi1raWNrZXJcIj5BdWRpZW5jZSBTaGlmdCBMYWI8L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJkYXRlbGluZS1iYWRnZVwiPiR7YWN0aXZlQXVkLm1vb2R9PC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImF1ZGllbmNlLXRhYnNcIj4ke2F1ZFRhYnNIdG1sfTwvZGl2PlxuICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYXVkLXZhbHVlcy1ib3hcIj5cbiAgICAgICAgICAgICAgICAgICAgICA8c3Ryb25nPkNPUkUgVkFMVUVTOjwvc3Ryb25nPiAke2FjdGl2ZUF1ZC5jb3JlVmFsdWVzfTxiciAvPlxuICAgICAgICAgICAgICAgICAgICAgIDxzdHJvbmc+VE9ORSBDVUU6PC9zdHJvbmc+ICR7YWN0aXZlQXVkLnRvbmVDdWV9XG4gICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgPC9kaXY+YFxuICAgICAgICAgICAgICAgIDogJydcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgICR7XG4gICAgICAgICAgICAgIHNob3dPcGVuaW5nXG4gICAgICAgICAgICAgICAgPyBgPGRpdiBjbGFzcz1cImNhcmQtYm94ICR7aXNDYWxpYnJhdGluZyA/ICdsb2NrZWQtZGltJyA6ICcnfVwiPlxuICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZC1oZWFkZXJcIj5cbiAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInNlY3Rpb24ta2lja2VyXCI+MSBcdTAwQjcgT3BlbmluZyBIb29rPC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZGF0ZWxpbmUtYmFkZ2VcIj4ke3RoaXMuY29udHJvbGxlci5zZWxlY3RlZE9wZW5pbmdJZCA/ICdTRUxFQ1RFRCcgOiAnQ0hPT1NFIDEnfTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjaG9pY2UtZ3JvdXBcIj4ke29wZW5pbmdzSHRtbH08L2Rpdj5cbiAgICAgICAgICAgICAgICAgIDwvZGl2PmBcbiAgICAgICAgICAgICAgICA6ICcnXG4gICAgICAgICAgICB9XG4gICAgICAgICAgICAke1xuICAgICAgICAgICAgICBzaG93RXZpZGVuY2VcbiAgICAgICAgICAgICAgICA/IGA8ZGl2IGNsYXNzPVwiY2FyZC1ib3ggJHtpc0NhbGlicmF0aW5nID8gJ2xvY2tlZC1kaW0nIDogJyd9XCI+XG4gICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYXJkLWhlYWRlclwiPlxuICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2VjdGlvbi1raWNrZXJcIj4yIFx1MDBCNyBDb3JlIEV2aWRlbmNlPC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZGF0ZWxpbmUtYmFkZ2VcIj4ke3RoaXMuY29udHJvbGxlci5zZWxlY3RlZEV2aWRlbmNlSWQgPyAnU0VMRUNURUQnIDogJ0NIT09TRSAxJ308L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2hvaWNlLWdyb3VwXCI+JHtldmlkZW5jZXNIdG1sfTwvZGl2PlxuICAgICAgICAgICAgICAgICAgICA8YnV0dG9uXG4gICAgICAgICAgICAgICAgICAgICAgY2xhc3M9XCJidG4tcHJpbWFyeSBmdWxsLXdpZHRoLWN0YSAke3NuYXAuZGlzcnVwdGlvbkFjdGl2ZSA/ICdidG4tYWxlcnQnIDogJyd9XCJcbiAgICAgICAgICAgICAgICAgICAgICBpZD1cImJ0bi1kZWxpdmVyXCJcbiAgICAgICAgICAgICAgICAgICAgICB0eXBlPVwiYnV0dG9uXCJcbiAgICAgICAgICAgICAgICAgICAgICAke2NhbkRlbGl2ZXIgPyAnJyA6ICdkaXNhYmxlZCd9XG4gICAgICAgICAgICAgICAgICAgID4ke3NuYXAuZGlzcnVwdGlvbkFjdGl2ZSA/ICdEZWxpdmVyIFJlY2FsaWJyYXRlZCBBZGRyZXNzJyA6ICdEZWxpdmVyIEFkZHJlc3MnfTwvYnV0dG9uPlxuICAgICAgICAgICAgICAgICAgPC9kaXY+YFxuICAgICAgICAgICAgICAgIDogJydcbiAgICAgICAgICAgIH1cbiAgICAgICAgICA8L3NlY3Rpb24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG5cbiAgICAgICR7c25hcC5waGFzZSA9PT0gJ3Jlc3VsdCcgPyB0aGlzLnJlbmRlclJlc3VsdE1vZGFsSHRtbCgpIDogJyd9XG4gICAgICAke3RoaXMuc2hvd0FyY2hpdmUgPyB0aGlzLnJlbmRlckFyY2hpdmVNb2RhbEh0bWwoKSA6ICcnfVxuICAgICAgJHt0aGlzLnNob3dIZWxwID8gdGhpcy5yZW5kZXJIZWxwTW9kYWxIdG1sKCkgOiAnJ31cbiAgICBgO1xuXG4gICAgLy8gQ29tcGFjdCB0YWIgaGFuZGxlcnNcbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLWxlZnQtdGFiXScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmNvbXBhY3RMZWZ0VGFiID0gYnRuLmRhdGFzZXQubGVmdFRhYiBhcyAnZGlhbHMnIHwgJ2JyaWVmaW5nJztcbiAgICAgICAgd2FyUm9vbUF1ZGlvLnBsYXlTZngoJ2NhcmRfZmxpcCcpO1xuICAgICAgICB0aGlzLmZvcmNlUmVuZGVyKCk7XG4gICAgICB9KTtcbiAgICB9KTtcbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLXJpZ2h0LXRhYl0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5jb21wYWN0UmlnaHRUYWIgPSBidG4uZGF0YXNldC5yaWdodFRhYiBhcyAnYXVkaWVuY2UnIHwgJ29wZW5pbmcnIHwgJ2V2aWRlbmNlJztcbiAgICAgICAgd2FyUm9vbUF1ZGlvLnBsYXlTZngoJ2NhcmRfZmxpcCcpO1xuICAgICAgICB0aGlzLmZvcmNlUmVuZGVyKCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIEJpbmQgaW50ZXJhY3RpdmUgY29udHJvbHNcbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5kaWFsLWJ0bicpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBkaWFsID0gYnRuLmRhdGFzZXQuZGlhbCBhcyBEaWFsS2V5O1xuICAgICAgICBjb25zdCBkaXIgPSBOdW1iZXIoYnRuLmRhdGFzZXQuZGlyKSA9PT0gLTEgPyAtMSA6IDE7XG4gICAgICAgIHRoaXMuY29udHJvbGxlci5jeWNsZURpYWwoZGlhbCwgZGlyKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tbG9jay1kaWFscycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY29udHJvbGxlci5sb2NrRGlhbHMoKTtcbiAgICB9KTtcblxuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLmF1ZC10YWInKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgYXVkID0gYnRuLmRhdGFzZXQuYXVkIGFzIEF1ZGllbmNlSWQ7XG4gICAgICAgIHRoaXMuY29udHJvbGxlci5zaGlmdEF1ZGllbmNlKGF1ZCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtb3Blbl0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5jb250cm9sbGVyLnNlbGVjdE9wZW5pbmcoYnRuLmRhdGFzZXQub3BlbiEpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLWV2XScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmNvbnRyb2xsZXIuc2VsZWN0RXZpZGVuY2UoYnRuLmRhdGFzZXQuZXYhKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tZGVsaXZlcicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY29udHJvbGxlci5kZWxpdmVyQWRkcmVzcygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tYXJjaGl2ZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHdhclJvb21BdWRpby5wbGF5U2Z4KCdjYXJkX2ZsaXAnKTtcbiAgICAgIHRoaXMuc2hvd0FyY2hpdmUgPSB0cnVlO1xuICAgICAgdGhpcy5mb3JjZVJlbmRlcigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4taGVscCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHdhclJvb21BdWRpby5wbGF5U2Z4KCdjYXJkX2ZsaXAnKTtcbiAgICAgIHRoaXMuc2hvd0hlbHAgPSB0cnVlO1xuICAgICAgdGhpcy5mb3JjZVJlbmRlcigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tbXV0ZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHdhclJvb21BdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLmZvcmNlUmVuZGVyKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2J0bi1uZXh0LWJyaWVmaW5nJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jb250cm9sbGVyLmFkdmFuY2VBZnRlclJlc3VsdCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tcmV0cnktYnJpZWZpbmcnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNvbnRyb2xsZXIucmV0cnlDdXJyZW50QnJpZWZpbmcoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYmluZE1vZGFsQ2xvc2VIYW5kbGVycygpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJSZXN1bHRNb2RhbEh0bWwoKTogc3RyaW5nIHtcbiAgICBjb25zdCByZXMgPSB0aGlzLmNvbnRyb2xsZXIubGFzdFJlc3VsdDtcbiAgICBpZiAoIXJlcykgcmV0dXJuICcnO1xuICAgIGNvbnN0IHNuYXAgPSB0aGlzLmNvbnRyb2xsZXIuZ2V0U25hcHNob3QoKTtcbiAgICBjb25zdCBlbWJsZW0gPVxuICAgICAgcmVzLnRpZXIgPT09ICdvdmF0aW9uJ1xuICAgICAgICA/ICdhc3NldHMvc3ByaXRlcy9jaXZpY19zZWFsLnBuZydcbiAgICAgICAgOiByZXMudGllciA9PT0gJ2hlY2tsZSdcbiAgICAgICAgICA/ICdhc3NldHMvc3ByaXRlcy9yaXZhbF9iYWRnZS5wbmcnXG4gICAgICAgICAgOiAnYXNzZXRzL3Nwcml0ZXMvYmx1ZXByaW50X2NyZXN0LnBuZyc7XG5cbiAgICBjb25zdCB1bmxvY2tIdG1sID0gcmVzLnVubG9ja2VkQmx1ZXByaW50VGl0bGVcbiAgICAgID8gYDxkaXYgY2xhc3M9XCJ1bmxvY2stYmFubmVyXCI+XHUyNjA1IEhJR0gtVElFUiBCTFVFUFJJTlQgVU5MT0NLRUQ6ICR7cmVzLnVubG9ja2VkQmx1ZXByaW50VGl0bGV9PC9kaXY+YFxuICAgICAgOiAnJztcblxuICAgIGNvbnN0IGNhblJldHJ5ID0gcmVzLnRpZXIgPT09ICdoZWNrbGUnICYmIHNuYXAubGl2ZXMgPiAwO1xuICAgIGNvbnN0IG5leHRMYWJlbCA9IHNuYXAubGl2ZXMgPD0gMCA/ICdWaWV3IFJlY2FsbCBSZXBvcnQnIDogJ05leHQgQnJpZWZpbmcnO1xuXG4gICAgcmV0dXJuIGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWNrZHJvcFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtY2FyZCB0aWVyLSR7cmVzLnRpZXJ9XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWhlYWRlci1yb3dcIj5cbiAgICAgICAgICAgIDxpbWcgY2xhc3M9XCJtb2RhbC1lbWJsZW1cIiBzcmM9XCIke2VtYmxlbX1cIiBhbHQ9XCIke3Jlcy5oZWFkbGluZX1cIiAvPlxuICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNlY3Rpb24ta2lja2VyXCI+JHtyZXMudGllciA9PT0gJ292YXRpb24nID8gJ0FVRElUT1JJVU0gUkVBQ1RJT04nIDogcmVzLnRpZXIgPT09ICdoZWNrbGUnID8gJ0NSSVRJQ0FMIE1JU0FMSUdOTUVOVCcgOiAnRURJVE9SSUFMIFJFUE9SVCd9PC9kaXY+XG4gICAgICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHtyZXMuaGVhZGxpbmV9PC9oMj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLXNjb3Jlc1wiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNjb3JlLXRpbGVcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzY29yZS10aWxlLXZhbFwiPiR7cmVzLmFsaWdubWVudFBjdH0lPC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInNjb3JlLXRpbGUtbGJsXCI+QUxJR05NRU5UPC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2NvcmUtdGlsZVwiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInNjb3JlLXRpbGUtdmFsXCI+JHtyZXMuZGlhbFNjb3JlUGN0fSU8L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2NvcmUtdGlsZS1sYmxcIj41IERJQUxTPC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2NvcmUtdGlsZVwiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInNjb3JlLXRpbGUtdmFsXCI+KyR7cmVzLnBvaW50c0Vhcm5lZH08L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2NvcmUtdGlsZS1sYmxcIj5QT0lOVFM8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1xdW90ZVwiPiR7cmVzLnF1b3RlfTwvZGl2PlxuICAgICAgICAgIDxwIHN0eWxlPVwiZm9udC1zaXplOjE0cHg7bGluZS1oZWlnaHQ6MS40Mjtjb2xvcjp2YXIoLS1tdXRlZCk7bWFyZ2luOjA7XCI+JHtyZXMuZXhwbGFuYXRpb259PC9wPlxuICAgICAgICAgICR7dW5sb2NrSHRtbH1cblxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1hY3Rpb25zXCI+XG4gICAgICAgICAgICAke2NhblJldHJ5ID8gYDxidXR0b24gY2xhc3M9XCJidG4tc2Vjb25kYXJ5XCIgaWQ9XCJidG4tcmV0cnktYnJpZWZpbmdcIiB0eXBlPVwiYnV0dG9uXCI+UmV0cnkgQnJpZWZpbmc8L2J1dHRvbj5gIDogJyd9XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuLXByaW1hcnlcIiBpZD1cImJ0bi1uZXh0LWJyaWVmaW5nXCIgdHlwZT1cImJ1dHRvblwiPiR7bmV4dExhYmVsfTwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckFyY2hpdmVNb2RhbEh0bWwoKTogc3RyaW5nIHtcbiAgICBjb25zdCB1bmxvY2tlZCA9IHRoaXMuY29udHJvbGxlci5wcm9ncmVzcy51bmxvY2tlZEJsdWVwcmludHM7XG4gICAgY29uc3QgaXRlbXNIdG1sID0gU0NFTkFSSU9TLm1hcCgoc2MpID0+IHtcbiAgICAgIGNvbnN0IGlzVW5sb2NrZWQgPSBzYy50aWVyIDwgMyB8fCB1bmxvY2tlZC5pbmNsdWRlcyhzYy5pZCk7XG4gICAgICBjb25zdCBpc0RvbmUgPSB0aGlzLmNvbnRyb2xsZXIucHJvZ3Jlc3MuY29tcGxldGVkU2NlbmFyaW9zLmluY2x1ZGVzKHNjLmlkKTtcbiAgICAgIGNvbnN0IGJhZGdlID1cbiAgICAgICAgc2MudGllciA9PT0gM1xuICAgICAgICAgID8gaXNVbmxvY2tlZFxuICAgICAgICAgICAgPyAnVElFUiAzIFx1MDBCNyBVTkxPQ0tFRCdcbiAgICAgICAgICAgIDogYExPQ0tFRCAoJHtzYy5ibHVlcHJpbnRVbmxvY2tPdmF0aW9uc30gT1ZBVElPTiR7c2MuYmx1ZXByaW50VW5sb2NrT3ZhdGlvbnMgPT09IDEgPyAnJyA6ICdTJ30pYFxuICAgICAgICAgIDogaXNEb25lXG4gICAgICAgICAgICA/ICdDT01QTEVURUQnXG4gICAgICAgICAgICA6IGBUSUVSICR7c2MudGllcn1gO1xuICAgICAgcmV0dXJuIGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImJwLWl0ZW0gJHtpc1VubG9ja2VkID8gJycgOiAnbG9ja2VkJ31cIj5cbiAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgPGRpdiBzdHlsZT1cImZvbnQtd2VpZ2h0OjcwMDtmb250LXNpemU6MTRweDtjb2xvcjp2YXIoLS1jcmVhbSk7XCI+JHtzYy50aXRsZX08L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgc3R5bGU9XCJmb250LXNpemU6MTJweDtjb2xvcjp2YXIoLS1tdXRlZCk7XCI+JHtzYy5zdWJ0aXRsZX08L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IHN0eWxlPVwiZGlzcGxheTpmbGV4O2FsaWduLWl0ZW1zOmNlbnRlcjtnYXA6OHB4O1wiPlxuICAgICAgICAgICAgPHNwYW4gc3R5bGU9XCJmb250LWZhbWlseTonU3BhY2UgTW9ubycsbW9ub3NwYWNlO2ZvbnQtc2l6ZToxMHB4O2NvbG9yOiR7aXNVbmxvY2tlZCA/ICd2YXIoLS1jeWFuKScgOiAndmFyKC0tbXV0ZWQpJ307XCI+JHtiYWRnZX08L3NwYW4+XG4gICAgICAgICAgICAke1xuICAgICAgICAgICAgICBpc1VubG9ja2VkXG4gICAgICAgICAgICAgICAgPyBgPGJ1dHRvbiBjbGFzcz1cImJ0bi1zZWNvbmRhcnkgYnRuLXBsYXktc2NlbmFyaW9cIiBkYXRhLXBsYXktc2M9XCIke3NjLmlkfVwiIHR5cGU9XCJidXR0b25cIj5Mb2FkPC9idXR0b24+YFxuICAgICAgICAgICAgICAgIDogJydcbiAgICAgICAgICAgIH1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgIH0pLmpvaW4oJycpO1xuXG4gICAgcmV0dXJuIGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWNrZHJvcFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtY2FyZFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1oZWFkZXItcm93XCI+XG4gICAgICAgICAgICA8aW1nIGNsYXNzPVwibW9kYWwtZW1ibGVtXCIgc3JjPVwiYXNzZXRzL3Nwcml0ZXMvYmx1ZXByaW50X2NyZXN0LnBuZ1wiIGFsdD1cIkJsdWVwcmludHNcIiAvPlxuICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNlY3Rpb24ta2lja2VyXCI+U1BFRUNIV1JJVElORyBBUkNISVZFPC9kaXY+XG4gICAgICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+SGlzdG9yaWNhbCBTcGVlY2ggQmx1ZXByaW50czwvaDI+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8cCBzdHlsZT1cImZvbnQtc2l6ZToxMy41cHg7Y29sb3I6dmFyKC0tbXV0ZWQpO21hcmdpbjowIDAgOHB4O1wiPlxuICAgICAgICAgICAgRWFybiBTdGFuZGluZyBPdmF0aW9ucyAoODUlKyBhbGlnbm1lbnQpIHRvIHVubG9jayBoaWdoLXRpZXIgVGllciAzIGNpdmljIGJsdWVwcmludHMuXG4gICAgICAgICAgPC9wPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJicC1saXN0XCI+JHtpdGVtc0h0bWx9PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWFjdGlvbnNcIj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tcHJpbWFyeVwiIGlkPVwiYnRuLWNsb3NlLW1vZGFsXCIgdHlwZT1cImJ1dHRvblwiPkNsb3NlPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVySGVscE1vZGFsSHRtbCgpOiBzdHJpbmcge1xuICAgIHJldHVybiBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFja2Ryb3BcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWNhcmRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2VjdGlvbi1raWNrZXJcIj5TVFJBVEVHSVNUIE1BTlVBTDwvZGl2PlxuICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCIgc3R5bGU9XCJtYXJnaW4tYm90dG9tOjEwcHg7XCI+SG93IHRoZSBSaGV0b3JpY2FsIENvbnNvbGUgV29ya3M8L2gyPlxuICAgICAgICAgIDxwIHN0eWxlPVwiZm9udC1zaXplOjE0cHg7bGluZS1oZWlnaHQ6MS40NTtjb2xvcjp2YXIoLS1jcmVhbSk7XCI+XG4gICAgICAgICAgICA8c3Ryb25nPjEuIENhbGlicmF0ZSB0aGUgNSBEaWFsczo8L3N0cm9uZz4gUmVhZCB0aGUgQnJpZWZpbmcgRXhjZXJwdCBjYXJlZnVsbHkgdG8gaWRlbnRpZnkgdGhlIGV4YWN0IDxlbT5TcGVha2VyPC9lbT4sIDxlbT5BdWRpZW5jZTwvZW0+LCA8ZW0+UHVycG9zZTwvZW0+LCA8ZW0+RXhpZ2VuY2U8L2VtPiAodXJnZW50IHRyaWdnZXIpLCBhbmQgPGVtPkNvbnRleHQ8L2VtPi4gQ2xpY2sgPHN0cm9uZz5Mb2NrIDUgRGlhbHM8L3N0cm9uZz4gd2hlbiBiYWxhbmNlZC5cbiAgICAgICAgICA8L3A+XG4gICAgICAgICAgPHAgc3R5bGU9XCJmb250LXNpemU6MTRweDtsaW5lLWhlaWdodDoxLjQ1O2NvbG9yOnZhcigtLWNyZWFtKTtcIj5cbiAgICAgICAgICAgIDxzdHJvbmc+Mi4gQXVkaWVuY2UgU2hpZnQgTGFiOjwvc3Ryb25nPiBTd2l0Y2ggYmV0d2VlbiBhdWRpZW5jZXMgKGUuZy4sIDxlbT5Ta2VwdGljYWwgTGF3bWFrZXJzPC9lbT4gdnMuIDxlbT5TdXBwb3J0aXZlIFN0dWRlbnRzPC9lbT4gdnMuIDxlbT5VbmRlY2lkZWQgVG93biBIYWxsPC9lbT4pIHRvIGluc3BlY3QgdGhlaXIgQ29yZSBWYWx1ZXMgYW5kIHdhdGNoIHRoZSBsdW1pbm91cyBCYWxhbmNlIEZ1bGNydW0gdGlsdCBvciBsZXZlbCBhcyB5b3Ugc2VsZWN0IE9wZW5pbmcgSG9va3MgJmFtcDsgRXZpZGVuY2UuXG4gICAgICAgICAgPC9wPlxuICAgICAgICAgIDxwIHN0eWxlPVwiZm9udC1zaXplOjE0cHg7bGluZS1oZWlnaHQ6MS40NTtjb2xvcjp2YXIoLS1jcmVhbSk7XCI+XG4gICAgICAgICAgICA8c3Ryb25nPjMuIFN1cnZpdmUgQnJlYWtpbmcgRGlzcnVwdGlvbnM6PC9zdHJvbmc+IE1pZC1zZXNzaW9uIE5ld3MgRmxhc2hlcyBhbmQgUml2YWwgVmV0ZXJhbiBDaGFsbGVuZ2VycyB3aWxsIHNoaWZ0IHRoZSByb29tIHJpZ2h0IGJlZm9yZSBkZWxpdmVyeVx1MjAxNHJlY2FsaWJyYXRlIHlvdXIgT3BlbmluZyAmYW1wOyBFdmlkZW5jZSB0byB0aGUgbmV3IGF1ZGllbmNlIGJlZm9yZSB0aW1lIHJ1bnMgb3V0IVxuICAgICAgICAgIDwvcD5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYWN0aW9uc1wiPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgaWQ9XCJidG4tY2xvc2UtbW9kYWxcIiB0eXBlPVwiYnV0dG9uXCI+QmFjayB0byBEZXNrPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRW5kU2NyZWVuKGlzVmljdG9yeTogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHNuYXAgPSB0aGlzLmNvbnRyb2xsZXIuZ2V0U25hcHNob3QoKTtcbiAgICBjb25zdCBlbWJsZW0gPSBpc1ZpY3RvcnkgPyAnYXNzZXRzL3Nwcml0ZXMvY2l2aWNfc2VhbC5wbmcnIDogJ2Fzc2V0cy9zcHJpdGVzL3JpdmFsX2JhZGdlLnBuZyc7XG4gICAgdGhpcy5yb290LmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWNrZHJvcFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtY2FyZCAke2lzVmljdG9yeSA/ICd0aWVyLW92YXRpb24nIDogJ3RpZXItaGVja2xlJ31cIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyLXJvd1wiPlxuICAgICAgICAgICAgPGltZyBjbGFzcz1cIm1vZGFsLWVtYmxlbVwiIHNyYz1cIiR7ZW1ibGVtfVwiIGFsdD1cIkVuZCBFbWJsZW1cIiAvPlxuICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNlY3Rpb24ta2lja2VyXCI+JHtpc1ZpY3RvcnkgPyAnQ0FNUEFJR04gQ09NUExFVEUnIDogJ0VESVRPUklBTCBSRUNBTEwnfTwvZGl2PlxuICAgICAgICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPiR7aXNWaWN0b3J5ID8gJ1N0YW5kaW5nIE92YXRpb24gQ2FtcGFpZ24hJyA6ICdDcmVkaWJpbGl0eSBEZXBsZXRlZCd9PC9oMj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxwIHN0eWxlPVwiZm9udC1zaXplOjE0LjVweDtsaW5lLWhlaWdodDoxLjQ1O2NvbG9yOnZhcigtLW11dGVkKTtcIj5cbiAgICAgICAgICAgICR7XG4gICAgICAgICAgICAgIGlzVmljdG9yeVxuICAgICAgICAgICAgICAgID8gYFlvdSBjb21tYW5kZWQgdGhlIHdhciByb29tIHdpdGggcHJlY2lzaW9uIGFuZCBlYXJuZWQgdGhlIHJhbmsgb2YgJHtzbmFwLnBsYXllci5yYW5rfS5gXG4gICAgICAgICAgICAgICAgOiAnUmVwZWF0ZWQgYXVkaWVuY2UgbWlzYWxpZ25tZW50cyB0cmlnZ2VyZWQgc2NhdGhpbmcgY3JpdGlxdWVzIGFuZCBkZXBsZXRlZCB5b3VyIENyZWRpYmlsaXR5IFNlYWxzLiBSZWNhbGlicmF0ZSBhbmQgcmV0dXJuIHRvIHRoZSBwb2RpdW0hJ1xuICAgICAgICAgICAgfVxuICAgICAgICAgIDwvcD5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtc2NvcmVzXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2NvcmUtdGlsZVwiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInNjb3JlLXRpbGUtdmFsXCI+JHtzbmFwLnNjb3JlfTwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzY29yZS10aWxlLWxibFwiPkZJTkFMIFNDT1JFPC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2NvcmUtdGlsZVwiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInNjb3JlLXRpbGUtdmFsXCI+JHtzbmFwLm92YXRpb25zfTwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzY29yZS10aWxlLWxibFwiPk9WQVRJT05TPC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2NvcmUtdGlsZVwiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInNjb3JlLXRpbGUtdmFsXCI+JHt0aGlzLmNvbnRyb2xsZXIucHJvZ3Jlc3MudW5sb2NrZWRCbHVlcHJpbnRzLmxlbmd0aH0vMjwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzY29yZS10aWxlLWxibFwiPkJMVUVQUklOVFM8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYWN0aW9uc1wiPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0bi1zZWNvbmRhcnlcIiBpZD1cImJ0bi1lbmQtdGl0bGVcIiB0eXBlPVwiYnV0dG9uXCI+VGl0bGUgRGVzazwvYnV0dG9uPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgaWQ9XCJidG4tZW5kLXJldHJ5XCIgdHlwZT1cImJ1dHRvblwiPiR7aXNWaWN0b3J5ID8gJ1BsYXkgQWdhaW4nIDogJ1JldHJ5IENhbXBhaWduJ308L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tZW5kLXJldHJ5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jb250cm9sbGVyLnN0YXJ0Q2FtcGFpZ24oKTtcbiAgICB9KTtcbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2J0bi1lbmQtdGl0bGUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNvbnRyb2xsZXIuc2NyZWVuID0gJ3RpdGxlJztcbiAgICAgIHRoaXMuZm9yY2VSZW5kZXIoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZE1vZGFsQ2xvc2VIYW5kbGVycygpOiB2b2lkIHtcbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2J0bi1jbG9zZS1tb2RhbCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2hvd0FyY2hpdmUgPSBmYWxzZTtcbiAgICAgIHRoaXMuc2hvd0hlbHAgPSBmYWxzZTtcbiAgICAgIHRoaXMuZm9yY2VSZW5kZXIoKTtcbiAgICB9KTtcbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5idG4tcGxheS1zY2VuYXJpbycpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBpZCA9IGJ0bi5kYXRhc2V0LnBsYXlTYztcbiAgICAgICAgdGhpcy5zaG93QXJjaGl2ZSA9IGZhbHNlO1xuICAgICAgICB0aGlzLmNvbnRyb2xsZXIuc3RhcnRDYW1wYWlnbihpZCk7XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixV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QUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTztBQUFBLFVBQ1AsU0FDRTtBQUFBLFVBQ0YsUUFBUTtBQUFBLFVBQ1IsU0FBUztBQUFBLFVBQ1QsYUFBYTtBQUFBLFVBQ2IsY0FBYztBQUFBLFFBQ2hCO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTztBQUFBLFVBQ1AsU0FDRTtBQUFBLFVBQ0YsUUFBUTtBQUFBLFVBQ1IsU0FBUztBQUFBLFVBQ1QsYUFBYTtBQUFBLFVBQ2IsY0FBYztBQUFBLFFBQ2hCO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTztBQUFBLFVBQ1AsU0FDRTtBQUFBLFVBQ0YsUUFBUTtBQUFBLFVBQ1IsU0FBUztBQUFBLFVBQ1QsY0FBYztBQUFBLFVBQ2QsYUFBYTtBQUFBLFVBQ2IsY0FBYztBQUFBLFFBQ2hCO0FBQUEsTUFDRjtBQUFBLE1BQ0EsV0FBVztBQUFBLFFBQ1Q7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLFNBQ0U7QUFBQSxVQUNGLFFBQVE7QUFBQSxVQUNSLFNBQVM7QUFBQSxVQUNULGFBQWE7QUFBQSxVQUNiLGNBQWM7QUFBQSxRQUNoQjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLFNBQ0U7QUFBQSxVQUNGLFFBQVE7QUFBQSxVQUNSLFNBQVM7QUFBQSxVQUNULGFBQWE7QUFBQSxVQUNiLGNBQWM7QUFBQSxRQUNoQjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLFNBQ0U7QUFBQSxVQUNGLFFBQVE7QUFBQSxVQUNSLFNBQVM7QUFBQSxVQUNULGFBQWE7QUFBQSxVQUNiLGNBQWM7QUFBQSxRQUNoQjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFlBQVk7QUFBQSxRQUNWLE1BQU07QUFBQSxRQUNOLFVBQVU7QUFBQSxRQUNWLFFBQVE7QUFBQSxRQUNSLFFBQ0U7QUFBQSxRQUNGLGdCQUFnQjtBQUFBLFFBQ2hCLGNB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LElBQUksZUFBZSxRQUFRLFVBQVU7QUFHckQsUUFBSSxjQUFjO0FBQ2xCLFVBQU0sY0FBYyxNQUFZO0FBQzlCLFlBQU0sT0FBTyxVQUFVLGNBQWMsVUFBVSxZQUFZLElBQUksQ0FBQztBQUNoRSxZQUFNLE1BQU0sT0FBTyxDQUFDO0FBQ3BCLFVBQUksS0FBSztBQUNQLGNBQU0sVUFBVSxRQUFRLElBQUksUUFBUSxDQUFDLEdBQUcsV0FBVyxJQUFJLFFBQVEsQ0FBQyxHQUFHLE9BQU87QUFDMUUsWUFBSSxXQUFXLENBQUMsYUFBYTtBQUMzQixnQkFBTSxPQUFPLFdBQVcsWUFBWTtBQUNwQyxjQUFJLEtBQUssV0FBVyxRQUFTLFlBQVcsY0FBYztBQUFBLG1CQUM3QyxLQUFLLFdBQVcsYUFBYSxLQUFLLFVBQVUsU0FBVSxZQUFXLG1CQUFtQjtBQUFBLG1CQUNwRixLQUFLLFdBQVcsY0FBYyxLQUFLLFdBQVcsVUFBVyxZQUFXLGNBQWM7QUFBQSxRQUM3RjtBQUNBLHNCQUFjO0FBQUEsTUFDaEI7QUFDQSw0QkFBc0IsV0FBVztBQUFBLElBQ25DO0FBQ0EsMEJBQXNCLFdBQVc7QUFHakMsV0FBTyxPQUFPO0FBQUEsTUFDWixJQUFJLFFBQVE7QUFDVixlQUFPLFdBQVcsWUFBWTtBQUFBLE1BQ2hDO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLEtBQUssVUFBVSxJQUFJLENBQUM7QUFDbkQsY0FBTSxLQUFLLFVBQVU7QUFDckIsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLHFCQUFXLEtBQUssRUFBRTtBQUFBLFFBQ3BCO0FBQ0EsZ0JBQVEsT0FBTztBQUFBLE1BQ2pCO0FBQUEsTUFDQSxRQUFRO0FBQ04sbUJBQVcsU0FBUztBQUNwQixhQUFLLE1BQU0sTUFBTSxjQUFjO0FBQUEsTUFDakM7QUFBQSxNQUNBLFNBQVM7QUFDUCxtQkFBVyxTQUFTO0FBQ3BCLGFBQUssTUFBTSxPQUFPLGNBQWM7QUFBQSxNQUNsQztBQUFBLE1BQ0EsZ0JBQWdCO0FBQ2QsbUJBQVcsY0FBYztBQUFBLE1BQzNCO0FBQUEsTUFDQSx1QkFBdUI7QUFDckIsbUJBQVcsa0JBQWtCO0FBQUEsTUFDL0I7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
