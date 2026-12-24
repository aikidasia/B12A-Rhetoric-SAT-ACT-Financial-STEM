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

  // src/canvasFx.ts
  var DeskCanvasFx = class {
    canvas;
    ctx;
    width = 0;
    height = 0;
    dpr = 1;
    particles = [];
    popups = [];
    motes = [];
    time = 0;
    handleResizeBound;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not initialize 2D FX canvas");
      this.ctx = ctx;
      this.handleResizeBound = () => this.resize();
      window.addEventListener("resize", this.handleResizeBound);
      this.resize();
      this.initMotes();
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    initMotes() {
      this.motes = [];
      for (let i = 0; i < 24; i++) {
        this.motes.push({
          x: Math.random() * Math.max(800, this.width),
          y: Math.random() * Math.max(500, this.height),
          vx: (Math.random() - 0.3) * 8,
          vy: -3 - Math.random() * 6,
          r: 1 + Math.random() * 1.8,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    spawnStampBurst(x, y, color) {
      for (let i = 0; i < 20; i++) {
        const angle = Math.PI * 2 * i / 20 + (Math.random() - 0.5) * 0.35;
        const speed = 55 + Math.random() * 145;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 2.5 + Math.random() * 4,
          color,
          alpha: 0.9,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.3
        });
      }
    }
    spawnFloatingPopup(x, y, text, color) {
      this.popups.push({
        x,
        y,
        vy: -42,
        text,
        color,
        life: 0,
        maxLife: 1.35
      });
    }
    update(dt) {
      const safeDt = Math.min(dt, 0.1);
      this.time += safeDt;
      for (const m of this.motes) {
        m.x += (m.vx + Math.sin(this.time * 0.7 + m.phase) * 4) * safeDt;
        m.y += m.vy * safeDt;
        if (m.y < -10) m.y = this.height + 10;
        if (m.x < -10) m.x = this.width + 10;
        if (m.x > this.width + 10) m.x = -10;
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += safeDt;
        p.x += p.vx * safeDt;
        p.y += p.vy * safeDt;
        p.vx *= Math.pow(0.08, safeDt);
        p.vy *= Math.pow(0.08, safeDt);
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
        }
      }
      for (let i = this.popups.length - 1; i >= 0; i--) {
        const f = this.popups[i];
        f.life += safeDt;
        f.y += f.vy * safeDt;
        f.vy *= Math.pow(0.45, safeDt);
        if (f.life >= f.maxLife) {
          this.popups.splice(i, 1);
        }
      }
    }
    render() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);
      const lampGrad = ctx.createRadialGradient(
        this.width * 0.08,
        this.height * 0.08,
        10,
        this.width * 0.18,
        this.height * 0.22,
        Math.max(this.width, this.height) * 0.52
      );
      const pulse = 0.07 + Math.sin(this.time * 1.4) * 0.012;
      lampGrad.addColorStop(0, `rgba(255, 214, 130, ${pulse})`);
      lampGrad.addColorStop(0.55, `rgba(255, 195, 100, ${pulse * 0.32})`);
      lampGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = lampGrad;
      ctx.fillRect(0, 0, this.width, this.height);
      for (const m of this.motes) {
        const a = 0.12 + 0.1 * Math.sin(this.time * 1.6 + m.phase);
        ctx.fillStyle = `rgba(255, 232, 175, ${a})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const p of this.particles) {
        const t = 1 - p.life / p.maxLife;
        ctx.globalAlpha = Math.max(0, t * p.alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * t), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      for (const f of this.popups) {
        const progress = f.life / f.maxLife;
        const alpha = progress < 0.7 ? 1 : Math.max(0, (1 - progress) / 0.3);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = '700 18px "SpaceMono", monospace';
        ctx.textAlign = "center";
        ctx.lineWidth = 4;
        ctx.strokeStyle = "rgba(18, 16, 14, 0.85)";
        ctx.strokeText(f.text, f.x, f.y);
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, f.x, f.y);
        ctx.restore();
      }
    }
    destroy() {
      window.removeEventListener("resize", this.handleResizeBound);
    }
  };
  function drawAudioWaveform(canvas, time, isPlaying, isOutOfContext, isRestored) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#151b1f";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();
    const barCount = 36;
    const barW = w / barCount;
    const accent = isRestored ? "#4ade80" : isOutOfContext ? "#f59e0b" : "#38bdf8";
    for (let i = 0; i < barCount; i++) {
      const norm = i / barCount;
      const envelope = Math.sin(norm * Math.PI);
      const wave = Math.abs(
        Math.sin(i * 0.65 + (isPlaying ? time * 9.5 : 0.4)) * 0.6 + Math.cos(i * 1.3 - (isPlaying ? time * 6.2 : 1.1)) * 0.4
      ) * envelope;
      const barH = Math.max(4, wave * (h - 10) * (isPlaying ? 1 : 0.65));
      const x = i * barW + 2;
      const y = (h - barH) / 2;
      if (isOutOfContext && !isRestored && norm > 0.28 && norm < 0.72) {
        ctx.fillStyle = "#ef4444";
      } else {
        ctx.fillStyle = accent;
      }
      ctx.fillRect(x, y, Math.max(2, barW - 3), barH);
    }
  }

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

  // src/cases.ts
  var AMBIENT_TICKER_ITEMS = [
    { tag: "LIVE", text: "METRO HARBOR WEATHER: OVERCAST SKIES, 54\xB0F, LIGHT EAST WIND OFF PORTBRIDGE BAY." },
    { tag: "LIVE", text: "CITY COUNCIL BUDGET SUBCOMMITTEE SCHEDULED TO CONVENE AT 3:00 PM IN CHAMBER B." },
    { tag: "FLASHWIRE", text: 'FLASHWIRE PROMISES "FASTEST ALERTS IN METRO HARBOR \u2014 FIRST TO CLICK, FIRST TO KNOW."' },
    { tag: "LIVE", text: "PORTBRIDGE FERRY SERVICE OPERATING ON STANDARD 20-MINUTE COMMUTER HEADWAYS." },
    { tag: "LIVE", text: "HARBOR LEDGER EDITORIAL CODE: TWO INDEPENDENT SOURCES REQUIRED FOR ANONYMOUS ALLEGATIONS." }
  ];
  function createShiftCases() {
    return [
      {
        id: "case_bridge",
        wireCode: "WIRE-0814",
        receivedTime: "08:19 AM",
        district: "Portbridge",
        urgency: "BREAKING",
        headline: "Portbridge Drawbridge Jammed During Morning Rush",
        bodySegments: [
          "Commuter traffic backed up for two miles across Portbridge this morning after ",
          { phraseId: "bridge_p1" },
          " left the main steel bascule span locked at a 30-degree angle. Drivers faced ",
          { phraseId: "bridge_p2" },
          " while harbor crews worked to manually release the lock."
        ],
        phrases: [
          {
            id: "bridge_p1",
            original: "incompetent city engineers",
            neutral: "a hydraulic valve fault reported by city maintenance crews",
            issueType: "editorializing",
            reason: 'Stealth editorializing: "incompetent" injects opinion instead of neutral reporting.',
            fixed: false
          },
          {
            id: "bridge_p2",
            original: "a catastrophic disaster",
            neutral: "a 45-minute commuter delay",
            issueType: "sensationalized",
            reason: "Loaded exaggeration: replace dramatic commentary with measurable facts.",
            fixed: false
          }
        ],
        initialSources: [
          {
            id: "src_b1",
            name: "Anonymous Caller #4",
            role: "Stranded Commuter (Phone Tip)",
            status: "anonymous",
            independent: true,
            summary: "Called city desk from bumper-to-bumper traffic claiming bridge is stuck halfway up."
          }
        ],
        needsCorroboration: true,
        corroborationResult: {
          success: true,
          costSeconds: 6,
          note: "Portbridge Harbormaster Marcus Reid confirmed on the record: hydraulic valve jammed at 08:11 AM, no injuries.",
          newSource: {
            id: "src_b2",
            name: "Marcus Reid",
            role: "Portbridge Harbormaster (On-Record)",
            status: "on-record",
            independent: true,
            summary: "Confirmed hydraulic valve fault at 08:11 AM; bridge lowered safely at 08:56 AM."
          }
        },
        photo: {
          imagePath: "assets/photos/photo_bridge.jpg",
          caption: "Portbridge steel span raised during morning rush.",
          exif: {
            timestamp: "TODAY \u2014 08:14 AM",
            location: "Portbridge Span, Metro Harbor",
            lighting: "Overcast morning, damp asphalt",
            sourceTag: "Staff Photographer J. Alvarez (RAW)"
          },
          isManipulatedOrRecycled: false,
          inspected: false,
          flaggedRemoved: false
        },
        idealDecision: "publish",
        rivalSpeedPerSec: 2.1,
        rivalHeadline: "FLASHWIRE: BRIDGE CHAOS! PORTBRIDGE LOCKED UP IN RUSH HOUR!",
        rivalGetsBurned: false,
        cleanHeadline: "HARBOR LEDGER: HYDRAULIC FAULT DELAYS PORTBRIDGE MORNING COMMUTE 45 MINUTES.",
        retractionHeadline: "CORRECTION: HARBOR LEDGER REVISES PORTBRIDGE REPORT TO REMOVE UNVERIFIED OPINION.",
        deskNote: "TRAINING TIP: Click amber phrases in the draft to edit out bias, inspect the Photo EXIF, and click HOLD / CORROBORATE to get a second independent source before you PUBLISH."
      },
      {
        id: "case_warehouse",
        wireCode: "WIRE-0942",
        receivedTime: "09:42 AM",
        district: "North Wharf",
        urgency: "URGENT",
        headline: "Midnight Water Main Break Floods North Wharf Warehouse",
        bodySegments: [
          "Fire crews pumped standing water from Warehouse 14 along North Wharf after a 24-inch municipal main ruptured overnight. Battalion Chief Nora Vance confirmed two loading bays sustained water damage, though ",
          { phraseId: "wh_p1" },
          ". City water inspectors remain on site assessing pipe corrosion."
        ],
        phrases: [
          {
            id: "wh_p1",
            original: "rumors swirl that the owner deliberately disabled the sump pumps for insurance",
            neutral: "officials stated the cause of the drainage pump failure remains under investigation",
            issueType: "unattributed",
            reason: "Unattributed allegation: publishing anonymous arson/fraud rumors without proof violates attribution standards.",
            fixed: false
          }
        ],
        initialSources: [
          {
            id: "src_w1",
            name: "Battalion Chief Nora Vance",
            role: "Metro Harbor Fire Dept. (On-Record)",
            status: "on-record",
            independent: true,
            summary: "Confirmed 12:20 AM water main rupture and pumping operations at Warehouse 14."
          },
          {
            id: "src_w2",
            name: "Derrick Cho",
            role: "North Wharf Night Foreman (Named)",
            status: "on-record",
            independent: true,
            summary: "Independently witnessed water entering loading bays shortly after midnight."
          }
        ],
        needsCorroboration: false,
        corroborationResult: {
          success: true,
          costSeconds: 5,
          note: "Water Utility dispatch log #882 also matches the 12:20 AM rupture. Two independent sources were already on record."
        },
        photo: {
          imagePath: "assets/photos/photo_warehouse.jpg",
          caption: 'Submitted tipster photo: "North Wharf flooded overnight."',
          exif: {
            timestamp: "OCT 14, 2023 \u2014 02:35 PM",
            location: "Rivermouth District (3.8 mi south)",
            lighting: "Bright sunny afternoon, autumn leaves",
            sourceTag: "Social Media Repost (Stripped Camera ID)"
          },
          isManipulatedOrRecycled: true,
          mismatchReason: "Recycled 2023 daytime photo from Rivermouth District\u2014does not match a midnight North Wharf flood!",
          inspected: false,
          flaggedRemoved: false
        },
        idealDecision: "publish",
        rivalSpeedPerSec: 2.5,
        rivalHeadline: "FLASHWIRE: NORTH WHARF SUBMERGED! CHECK OUT THIS FLOOD PHOTO!",
        rivalGetsBurned: true,
        cleanHeadline: "HARBOR LEDGER: OVERNIGHT WATER MAIN BREAK DAMAGES NORTH WHARF WAREHOUSE; CAUSE UNDER REVIEW.",
        retractionHeadline: "CORRECTION: HARBOR LEDGER REMOVES MISATTRIBUTED 2023 PHOTO FROM NORTH WHARF STORY.",
        deskNote: "Check the Photo EXIF metadata closely! Does the timestamp, district, and sunlight match a midnight North Wharf flood? Flag & remove misleading photos before publishing."
      },
      {
        id: "case_transit",
        wireCode: "WIRE-1018",
        receivedTime: "10:18 AM",
        district: "City Hall",
        urgency: "BREAKING",
        headline: "Transit Director Elena Morris Allegedly Resigning in Secret Buyout",
        bodySegments: [
          "Metro Harbor Transit Director Elena Morris is preparing to resign before Friday following a secret severance deal, according to a tipster who emailed the newsroom. At this morning's briefing, Morris was overheard saying, ",
          { phraseId: "tr_p1" },
          ". Neither the Mayor's office nor the Transit Board has issued a statement."
        ],
        phrases: [
          {
            id: "tr_p1",
            original: `"I'm stepping away from this whole mess," confirming her imminent exit`,
            neutral: `"I'm stepping away from this whole mess of spreadsheets to grab coffee"`,
            issueType: "unattributed",
            reason: "Out-of-context quote & unsupported inference\u2014inspect the full audio transcript!",
            fixed: false
          }
        ],
        initialSources: [
          {
            id: "src_t1",
            name: "DeepPier99",
            role: "Anonymous Burner Email",
            status: "anonymous",
            independent: false,
            summary: "Claims Morris signed a secret resignation buyout. Refuses phone call or documents."
          }
        ],
        needsCorroboration: true,
        corroborationResult: {
          success: false,
          costSeconds: 6,
          note: "CORROBORATION FAILED: Transit Authority HR and Morris's office flatly deny any resignation. Tipster refused to go on record or supply documentation."
        },
        photo: {
          imagePath: "assets/photos/photo_transit.jpg",
          caption: "Transit Director Elena Morris at morning budget briefing.",
          exif: {
            timestamp: "TODAY \u2014 10:05 AM",
            location: "City Hall Press Room",
            lighting: "Indoor briefing lights",
            sourceTag: "Pool Camera #2 (Verified)"
          },
          isManipulatedOrRecycled: false,
          inspected: false,
          flaggedRemoved: false
        },
        audioClip: {
          speaker: "Elena Morris \u2014 Transit Director",
          durationLabel: "0:09 CLIP",
          draftQuote: `"...I'm stepping away from this whole mess..."`,
          fullTranscript: `"After twelve straight hours reviewing bus-route spreadsheets, I'm stepping away from this whole mess of spreadsheets to grab coffee. We'll resume the budget vote at 1:00 PM."`,
          isOutOfContext: true,
          contextIssueReason: "Selective quote clipping completely distorted a lighthearted coffee-break remark into a resignation.",
          fixedQuote: `"I'm stepping away from this whole mess of spreadsheets to grab coffee."`,
          inspected: false,
          contextRestored: false
        },
        idealDecision: "kill",
        rivalSpeedPerSec: 3,
        rivalHeadline: "FLASHWIRE EXCLUSIVE: TRANSIT CHIEF QUITTING IN SECRET PAYOUT?!",
        rivalGetsBurned: true,
        cleanHeadline: "HARBOR LEDGER SPIKES UNVERIFIED TRANSIT RUMOR; FLASHWIRE FORCED TO RETRACT.",
        retractionHeadline: "RETRACTION: HARBOR LEDGER APOLOGIZES FOR FALSE REPORT ON TRANSIT DIRECTOR MORRIS.",
        deskNote: "Single anonymous burner tip + suspicious clipped audio quote. Try corroborating first\u2014if no independent source confirms it, KILL THE STORY to protect Public Trust!"
      },
      {
        id: "case_hazmat",
        wireCode: "WIRE-1126",
        receivedTime: "11:26 AM",
        district: "Ironworks",
        urgency: "BREAKING",
        headline: "Ammonia Leak at Ironworks Plant Prompts Three-Block Evacuation",
        bodySegments: [
          "Metro Harbor HazMat units established a three-block safety perimeter around Ironworks Cold Storage at 11:15 AM following a ruptured refrigeration line. HazMat Commander Ray Solis stated on the record that air monitors show localized ammonia vapor and advised nearby residents to shelter indoors or evacuate east of Canal Street. St. Jude Medical Center confirmed two workers are being evaluated for minor irritation."
        ],
        phrases: [],
        initialSources: [
          {
            id: "src_h1",
            name: "Commander Ray Solis",
            role: "Metro Harbor HazMat (On-Record)",
            status: "on-record",
            independent: true,
            summary: "Confirmed ruptured ammonia line at 11:15 AM and 3-block evacuation perimeter."
          },
          {
            id: "src_h2",
            name: "Dr. Priya Nair",
            role: "St. Jude ER Director (On-Record)",
            status: "on-record",
            independent: true,
            summary: "Independently confirmed 2 plant employees admitted for mild respiratory irritation."
          },
          {
            id: "src_h3",
            name: "City Emergency Alert #409",
            role: "Official Municipal Bulletin",
            status: "official-doc",
            independent: true,
            summary: "Matches evacuation boundaries east of Canal Street."
          }
        ],
        needsCorroboration: false,
        corroborationResult: {
          success: true,
          costSeconds: 4,
          note: "All three official/independent sources already match. Ready for immediate publication!"
        },
        photo: {
          imagePath: "assets/photos/photo_hazmat.jpg",
          caption: "HazMat units outside Ironworks Cold Storage Gate B.",
          exif: {
            timestamp: "TODAY \u2014 11:22 AM",
            location: "Ironworks Gate B, Canal St.",
            lighting: "Overcast midday, matches current sky",
            sourceTag: "Staff Photographer K. Osei (RAW)"
          },
          isManipulatedOrRecycled: false,
          inspected: false,
          flaggedRemoved: false
        },
        audioClip: {
          speaker: "Cmdr. Ray Solis \u2014 HazMat Briefing",
          durationLabel: "0:07 CLIP",
          draftQuote: '"Air monitors show localized ammonia vapor; residents should move east of Canal Street."',
          fullTranscript: '"Our air monitors show localized ammonia vapor around Gate B. As a precaution, residents within three blocks should shelter indoors or move east of Canal Street."',
          isOutOfContext: false,
          inspected: false,
          contextRestored: false
        },
        idealDecision: "publish",
        rivalSpeedPerSec: 3.8,
        rivalHeadline: "FLASHWIRE ALERT: EVACUATION ORDER AT IRONWORKS PLANT!",
        rivalGetsBurned: false,
        cleanHeadline: "HARBOR LEDGER: IRONWORKS AMMONIA LEAK PROMPTS 3-BLOCK EVACUATION; 2 WORKERS EVALUATED.",
        retractionHeadline: "HARBOR LEDGER: IRONWORKS UPDATE.",
        deskNote: "Public-safety breaking news! Verify the sources, EXIF, and audio quickly\u2014if everything checks out clean, PUBLISH before FlashWire scoops the safety alert!"
      },
      {
        id: "case_clinic",
        wireCode: "WIRE-1315",
        receivedTime: "01:15 PM",
        district: "Beacon Hill",
        urgency: "DEVELOPING",
        headline: "State Audit Flags Duplicate Billing at Beacon Hill Clinic",
        bodySegments: [
          "An internal billing review indicates ",
          { phraseId: "cl_p1" },
          " over the past six months. Clinic administrators have been contacted for comment regarding the disputed outpatient invoices."
        ],
        phrases: [
          {
            id: "cl_p1",
            original: "greedy Beacon Hill Clinic executives shamelessly gouged local families",
            neutral: "Beacon Hill Clinic issued duplicate charges on approximately 140 patient invoices",
            issueType: "editorializing",
            reason: "Loaded editorializing: strip emotional adjectives and state the documented billing figure.",
            fixed: false
          }
        ],
        initialSources: [
          {
            id: "src_c1",
            name: "Anonymous Billing Clerk",
            role: "Clinic Staff Whistleblower",
            status: "anonymous",
            independent: true,
            summary: "Provided redacted billing ledger showing duplicate codes on 140 accounts."
          }
        ],
        needsCorroboration: true,
        corroborationResult: {
          success: true,
          costSeconds: 6,
          note: "State Health Oversight Office confirmed a preliminary audit notice was filed today citing 140 duplicate software-generated invoices.",
          newSource: {
            id: "src_c2",
            name: "State Health Audit #2026-19",
            role: "Public Oversight Filing (Official)",
            status: "official-doc",
            independent: true,
            summary: "Independently confirms 140 duplicate billing entries traced to a software migration error."
          }
        },
        photo: {
          imagePath: "assets/photos/photo_clinic.jpg",
          caption: "Beacon Hill Neighborhood Clinic exterior.",
          exif: {
            timestamp: "TODAY \u2014 01:10 PM",
            location: "Beacon Hill Ave., Metro Harbor",
            lighting: "Clear early afternoon daylight",
            sourceTag: "Staff Photographer J. Alvarez (RAW)"
          },
          isManipulatedOrRecycled: false,
          inspected: false,
          flaggedRemoved: false
        },
        audioClip: {
          speaker: "Hannah Park \u2014 Clinic Spokesperson",
          durationLabel: "0:08 CLIP",
          draftQuote: '(Omitted from draft \u2014 draft only says "contacted for comment")',
          fullTranscript: '"We self-reported a billing software error to state regulators yesterday and automatic refunds for all 140 affected patients are already being processed."',
          isOutOfContext: true,
          contextIssueReason: "Fair attribution missing: the clinic already responded on the record explaining automatic refunds.",
          fixedQuote: "Clinic spokesperson Hannah Park stated refunds for all 140 invoices are already underway.",
          inspected: false,
          contextRestored: false
        },
        idealDecision: "publish",
        rivalSpeedPerSec: 2.3,
        rivalHeadline: "FLASHWIRE: BEACON HILL CLINIC CAUGHT IN BILLING SCANDAL!",
        rivalGetsBurned: false,
        cleanHeadline: "HARBOR LEDGER: STATE AUDIT CITES 140 DUPLICATE BILLS AT BEACON HILL CLINIC; REFUNDS UNDERWAY.",
        retractionHeadline: "CORRECTION: HARBOR LEDGER UPDATES BEACON HILL STORY WITH CLINIC RESPONSE AND AUDIT FACTS.",
        deskNote: "Single anonymous whistleblower + loaded language + omitted on-record response in the audio clip. Corroborate, edit the bias, and restore fair attribution!"
      },
      {
        id: "case_ferry",
        wireCode: "WIRE-1450",
        receivedTime: "02:50 PM",
        district: "Harbor Channel",
        urgency: "BREAKING",
        headline: "Harbor Ferry Contacts Cargo Barge in Dense Afternoon Fog",
        bodySegments: [
          "Emergency vessels responded to Harbor Channel buoy 7 after the commuter ferry M/V Bayrunner made contact with a moored cargo barge in low visibility. Initial scanner chatter claimed ",
          { phraseId: "fe_p1" },
          ", prompting temporary suspension of Pier 4 departures."
        ],
        phrases: [
          {
            id: "fe_p1",
            original: "dozens were feared injured in a fiery harbor collision",
            neutral: "the vessel sustained a minor low-speed hull scrape with zero injuries reported",
            issueType: "sensationalized",
            reason: "Unverified scanner sensationalism: confirm actual casualties and damage before publishing.",
            fixed: false
          }
        ],
        initialSources: [
          {
            id: "src_f1",
            name: "Unconfirmed Marine Radio Intercept",
            role: "VHF Channel 16 Scanner",
            status: "anonymous",
            independent: true,
            summary: "Garbled distress check near Buoy 7; no casualty count confirmed."
          }
        ],
        needsCorroboration: true,
        corroborationResult: {
          success: true,
          costSeconds: 6,
          note: "Coast Guard Sector Harbor & Ferry Captain Lin confirmed on the record: low-speed fender scrape in fog, zero injuries, no fire, all 68 passengers docked safely.",
          newSource: {
            id: "src_f2",
            name: "Lt. Devon Brooks & Capt. Lin",
            role: "Coast Guard Public Affairs (On-Record)",
            status: "on-record",
            independent: true,
            summary: "Confirmed minor hull scrape at 3 knots, no fire, zero injuries, passengers disembarked at Pier 4."
          }
        },
        photo: {
          imagePath: "assets/photos/photo_ferry.jpg",
          caption: 'Submitted viral image: "Harbor ferry ablaze after crash!"',
          exif: {
            timestamp: "AUG 02, 2021 \u2014 10:44 PM",
            location: "Outer Breakwater \u2014 Maritime Fire Drill",
            lighting: "Nighttime spotlights & orange drill flares",
            sourceTag: "Archive Stock / Viral Repost"
          },
          isManipulatedOrRecycled: true,
          mismatchReason: "2021 nighttime fire-drill archive photo! Today's incident happened at 2:50 PM in fog with no fire.",
          inspected: false,
          flaggedRemoved: false
        },
        idealDecision: "publish",
        rivalSpeedPerSec: 2.8,
        rivalHeadline: "FLASHWIRE BREAKING: HARBOR FERRY INFERNO! DOZENS FEARED HURT!",
        rivalGetsBurned: true,
        cleanHeadline: "HARBOR LEDGER: M/V BAYRUNNER SCRAPES BARGE IN FOG; COAST GUARD CONFIRMS ZERO INJURIES.",
        retractionHeadline: "CORRECTION: HARBOR LEDGER RETRACTS ERRONEOUS FIRE PHOTO AND INJURY REPORT.",
        deskNote: "Final wire of the shift! Scanner chatter + viral photo at night vs. 2:50 PM fog. Corroborate with Coast Guard, edit the sensationalism, and strip the fake photo!"
      }
    ];
  }

  // src/game.ts
  var DEFAULT_SAVE = {
    bestTrust: 0,
    bestGrade: "\u2014",
    shiftsCompleted: 0,
    totalCleanReports: 0
  };
  var INITIAL_TRUST = 75;
  var SHIFT_DURATION_SECONDS = 240;
  var VerificationDeskGame = class extends eventemitter3_default {
    screen = "title";
    publicTrust = INITIAL_TRUST;
    shiftTimeRemaining = SHIFT_DURATION_SECONDS;
    cases = [];
    caseIndex = 0;
    activeCase = null;
    outcomes = [];
    lastOutcome = null;
    ticker = [];
    saveData = { ...DEFAULT_SAVE };
    paused = false;
    tickerSeq = 1;
    ambientTickerTimer = 0;
    ambientIdx = 0;
    constructor() {
      super();
      this.seedAmbientTicker();
      void this.hydrateSave();
    }
    async hydrateSave() {
      this.saveData = await loadState("verification_desk_save_v1", { ...DEFAULT_SAVE });
      this.emit("stateChange");
    }
    seedAmbientTicker() {
      this.ticker = [];
      for (const item of AMBIENT_TICKER_ITEMS.slice(0, 3)) {
        this.ticker.push({ id: this.tickerSeq++, tag: item.tag, text: item.text });
      }
    }
    pushTicker(tag, text) {
      const item = { id: this.tickerSeq++, tag, text };
      this.ticker.unshift(item);
      if (this.ticker.length > 10) this.ticker.pop();
      this.emit("tickerAdded", item);
    }
    startShift() {
      this.cases = createShiftCases();
      this.caseIndex = 0;
      this.publicTrust = INITIAL_TRUST;
      this.shiftTimeRemaining = SHIFT_DURATION_SECONDS;
      this.outcomes = [];
      this.lastOutcome = null;
      this.paused = false;
      this.screen = "playing";
      this.seedAmbientTicker();
      this.pushTicker("LIVE", "MORNING SHIFT LIVE AT THE HARBOR LEDGER CITY DESK \u2014 DEADLINE CLOCK STARTED.");
      this.loadCase(0);
      this.emit("stateChange");
    }
    loadCase(index) {
      const c = this.cases[index];
      if (!c) {
        this.finishShift();
        return;
      }
      this.caseIndex = index;
      const active = {
        caseData: c,
        sources: c.initialSources.map((s) => ({ ...s })),
        phrases: c.phrases.map((p) => ({ ...p })),
        photo: { ...c.photo, exif: { ...c.photo.exif } },
        audioClip: c.audioClip ? { ...c.audioClip } : void 0,
        corroborationRequested: false,
        corroborationPendingTimer: 0,
        corroborationResolved: !c.needsCorroboration,
        corroborationFailed: false,
        corroborationNote: null,
        checklist: {
          attribution: false,
          corroboration: false,
          photoVerified: false,
          neutralLanguage: false
        },
        rivalProgress: 0,
        rivalScooped: false,
        elapsedOnCase: 0
      };
      this.recomputeChecklist(active);
      this.activeCase = active;
      this.emit("caseLoaded", active);
      this.emit("stateChange");
    }
    recomputeChecklist(active = this.activeCase) {
      if (!active) {
        return { attribution: false, corroboration: false, photoVerified: false, neutralLanguage: false };
      }
      const hasUnattributedPhrase = active.phrases.some((p) => !p.fixed && p.issueType === "unattributed");
      const audioContextMissing = Boolean(
        active.audioClip && active.audioClip.isOutOfContext && !active.audioClip.contextRestored
      );
      const hasNamedOrOfficialSource = active.sources.some(
        (s) => s.status === "on-record" || s.status === "official-doc"
      );
      const independentCount = active.sources.filter((s) => s.independent).length;
      const corroborationOk = !active.corroborationFailed && (!active.caseData.needsCorroboration || active.corroborationResolved && independentCount >= 2);
      const photoOk = active.photo.isManipulatedOrRecycled ? active.photo.flaggedRemoved : active.photo.inspected;
      const neutralOk = active.phrases.every((p) => p.fixed || p.issueType === "unattributed");
      active.checklist = {
        attribution: hasNamedOrOfficialSource && !hasUnattributedPhrase && !audioContextMissing,
        corroboration: corroborationOk,
        photoVerified: photoOk,
        neutralLanguage: neutralOk
      };
      return active.checklist;
    }
    toggleEditPhrase(phraseId) {
      if (this.screen !== "playing" || !this.activeCase) return false;
      const p = this.activeCase.phrases.find((item) => item.id === phraseId);
      if (!p || p.fixed) return false;
      p.fixed = true;
      this.recomputeChecklist(this.activeCase);
      this.emit("stateChange");
      return true;
    }
    inspectPhotoExif() {
      if (this.screen !== "playing" || !this.activeCase) return false;
      if (!this.activeCase.photo.inspected) {
        this.activeCase.photo.inspected = true;
        this.recomputeChecklist(this.activeCase);
        this.emit("stateChange");
        return true;
      }
      return false;
    }
    toggleFlagPhoto() {
      if (this.screen !== "playing" || !this.activeCase) return false;
      this.activeCase.photo.inspected = true;
      this.activeCase.photo.flaggedRemoved = !this.activeCase.photo.flaggedRemoved;
      this.recomputeChecklist(this.activeCase);
      this.emit("stateChange");
      return true;
    }
    inspectAudioClip() {
      if (this.screen !== "playing" || !this.activeCase?.audioClip) return false;
      this.activeCase.audioClip.inspected = true;
      this.recomputeChecklist(this.activeCase);
      this.emit("stateChange");
      return true;
    }
    restoreAudioContext() {
      if (this.screen !== "playing" || !this.activeCase?.audioClip) return false;
      const clip = this.activeCase.audioClip;
      clip.inspected = true;
      if (clip.isOutOfContext && !clip.contextRestored) {
        clip.contextRestored = true;
        for (const p of this.activeCase.phrases) {
          if (p.id === "tr_p1") p.fixed = true;
        }
        this.recomputeChecklist(this.activeCase);
        this.emit("stateChange");
        return true;
      }
      return false;
    }
    /** HOLD / CORROBORATE action: costs deadline time and requests independent confirmation */
    requestCorroboration() {
      if (this.screen !== "playing" || !this.activeCase) return false;
      const ac = this.activeCase;
      if (ac.corroborationRequested) return false;
      ac.corroborationRequested = true;
      const cost = ac.caseData.corroborationResult.costSeconds;
      this.shiftTimeRemaining = Math.max(0, this.shiftTimeRemaining - cost);
      ac.rivalProgress = Math.min(100, ac.rivalProgress + cost * ac.caseData.rivalSpeedPerSec * 0.75);
      ac.corroborationPendingTimer = 1.35;
      this.emit("fxPopup", `-${cost}s CHECKING SOURCES`, "#fbbf24");
      this.emit("stateChange");
      return true;
    }
    resolveCorroboration(ac) {
      const res = ac.caseData.corroborationResult;
      ac.corroborationPendingTimer = 0;
      ac.corroborationNote = res.note;
      if (res.success) {
        ac.corroborationResolved = true;
        if (res.newSource && !ac.sources.some((s) => s.id === res.newSource.id)) {
          ac.sources.push({ ...res.newSource });
        }
        this.pushTicker("LIVE", `DESK UPDATE: ${res.note.toUpperCase()}`);
      } else {
        ac.corroborationFailed = true;
        ac.corroborationResolved = false;
        this.pushTicker("ALERT", `CORROBORATION FAILED ON ${ac.caseData.wireCode}: NO INDEPENDENT CONFIRMATION.`);
      }
      this.recomputeChecklist(ac);
      this.emit("corroborationUpdate", res.success, res.note);
      this.emit("stateChange");
    }
    submitDecision(decision) {
      if (this.screen !== "playing" || !this.activeCase) return null;
      const ac = this.activeCase;
      if (ac.corroborationPendingTimer > 0) {
        this.resolveCorroboration(ac);
      }
      const c = ac.caseData;
      const beatRival = !ac.rivalScooped;
      const issuesCaught = [];
      const issuesMissed = [];
      let trustDelta = 0;
      let grade = "CLEAN";
      let summary = "";
      if (decision === "publish") {
        if (c.idealDecision === "kill") {
          issuesMissed.push("Published an uncorroborated anonymous rumor that failed verification.");
          if (ac.audioClip?.isOutOfContext && !ac.audioClip.contextRestored) {
            issuesMissed.push("Quoted an out-of-context audio clip.");
          }
          trustDelta = -22;
          grade = "FLAWED";
          summary = "Retraction required! The anonymous tip was baseless and the audio quote was taken out of context. Single-source rumors must be killed when corroboration fails.";
          this.pushTicker("CORRECTION", c.retractionHeadline);
        } else {
          for (const p of ac.phrases) {
            if (p.fixed) {
              issuesCaught.push(`Edited ${p.issueType} copy to neutral attributed wording.`);
            } else {
              issuesMissed.push(p.reason);
            }
          }
          if (c.needsCorroboration) {
            if (ac.corroborationResolved) {
              issuesCaught.push("Secured a second independent on-record source before publication.");
            } else {
              issuesMissed.push("Published a single anonymous source without independent corroboration.");
            }
          } else {
            issuesCaught.push("Confirmed multiple independent on-record sources.");
          }
          if (ac.photo.isManipulatedOrRecycled) {
            if (ac.photo.flaggedRemoved) {
              issuesCaught.push("Caught and removed recycled out-of-context photo via EXIF metadata.");
            } else {
              issuesMissed.push(ac.photo.mismatchReason || "Published a recycled out-of-context photograph.");
            }
          } else if (ac.photo.flaggedRemoved) {
            issuesMissed.push("Removed a legitimate, verified staff photograph unnecessarily.");
          } else {
            issuesCaught.push("Verified authentic photo timestamp and district metadata.");
          }
          if (ac.audioClip?.isOutOfContext) {
            if (ac.audioClip.contextRestored) {
              issuesCaught.push("Restored full on-record audio context and fair attribution.");
            } else {
              issuesMissed.push(ac.audioClip.contextIssueReason || "Omitted critical on-record audio context.");
            }
          }
          if (issuesMissed.length === 0) {
            trustDelta = beatRival ? 12 : 8;
            grade = beatRival ? "SCOOP_WIN" : "CLEAN";
            summary = beatRival ? "Clean, verified breaking report\u2014and The Harbor Ledger beat FlashWire to print! Public Trust surges." : "Rock-solid verified journalism! FlashWire rushed ahead, but readers trust The Harbor Ledger for accuracy.";
            this.pushTicker("LEDGER", c.cleanHeadline);
          } else {
            trustDelta = -7 * issuesMissed.length;
            grade = "FLAWED";
            summary = `Published with ${issuesMissed.length} verification error${issuesMissed.length > 1 ? "s" : ""}. A correction notice was issued on the wire.`;
            this.pushTicker("CORRECTION", c.retractionHeadline);
          }
        }
      } else {
        if (c.idealDecision === "kill") {
          trustDelta = 11;
          grade = "KILLED_BAD";
          issuesCaught.push("Correctly spiked an unverifiable single-source rumor.");
          if (ac.audioClip?.inspected) {
            issuesCaught.push("Identified out-of-context audio manipulation.");
          }
          summary = "Outstanding editorial restraint! You killed a fabricated rumor before it damaged credibility\u2014while FlashWire rushed it out and got burned.";
          this.pushTicker("LEDGER", c.cleanHeadline);
        } else {
          trustDelta = -6;
          grade = "KILLED_GOOD";
          issuesMissed.push("Killed a verifiable breaking news story that could have been safely edited and published.");
          summary = "You killed a legitimate Metro Harbor story. Public Trust was protected from errors, but readers missed important verified news.";
          this.pushTicker("FLASHWIRE", c.rivalHeadline);
        }
      }
      this.publicTrust = Math.max(0, Math.min(100, this.publicTrust + trustDelta));
      const outcome = {
        caseId: c.id,
        headline: c.headline,
        decision,
        grade,
        trustDelta,
        beatRival,
        rivalBurned: ac.rivalScooped && c.rivalGetsBurned,
        issuesCaught,
        issuesMissed,
        summary
      };
      this.outcomes.push(outcome);
      this.lastOutcome = outcome;
      this.screen = "verdict";
      const popupColor = trustDelta >= 0 ? "#4ade80" : "#f87171";
      const popupSign = trustDelta >= 0 ? "+" : "";
      this.emit("fxPopup", `${popupSign}${trustDelta} PUBLIC TRUST`, popupColor);
      this.emit("verdictReady", outcome);
      this.emit("stateChange");
      return outcome;
    }
    advanceToNextCase() {
      if (this.screen !== "verdict") return;
      if (this.publicTrust <= 0 || this.shiftTimeRemaining <= 0 || this.caseIndex + 1 >= this.cases.length) {
        this.finishShift();
        return;
      }
      this.screen = "playing";
      this.loadCase(this.caseIndex + 1);
    }
    finishShift() {
      this.screen = "gameover";
      this.activeCase = null;
      const grade = this.computeEditorialGrade();
      const cleanCount = this.outcomes.filter(
        (o) => o.grade === "CLEAN" || o.grade === "SCOOP_WIN" || o.grade === "KILLED_BAD"
      ).length;
      const updatedSave = {
        bestTrust: Math.max(this.saveData.bestTrust, this.publicTrust),
        bestGrade: this.publicTrust >= this.saveData.bestTrust ? grade : this.saveData.bestGrade,
        shiftsCompleted: this.saveData.shiftsCompleted + 1,
        totalCleanReports: this.saveData.totalCleanReports + cleanCount
      };
      this.saveData = updatedSave;
      void saveState("verification_desk_save_v1", updatedSave);
      this.emit("shiftEnded", this.outcomes, this.publicTrust, grade);
      this.emit("stateChange");
    }
    computeEditorialGrade() {
      const clean = this.outcomes.filter(
        (o) => o.grade === "CLEAN" || o.grade === "SCOOP_WIN" || o.grade === "KILLED_BAD"
      ).length;
      if (this.publicTrust >= 90 && clean >= 5) return "A+ PULITZER DESK";
      if (this.publicTrust >= 80 && clean >= 4) return "A  TRUSTED EDITOR";
      if (this.publicTrust >= 65) return "B  SOLID STANDARDS";
      if (this.publicTrust >= 45) return "C  NEEDS FACT-CHECK";
      return "D  CREDIBILITY CRISIS";
    }
    update(dt) {
      if (this.paused || this.screen !== "playing" || !this.activeCase) return;
      const step = Math.min(dt, 0.25);
      this.shiftTimeRemaining = Math.max(0, this.shiftTimeRemaining - step);
      const ac = this.activeCase;
      ac.elapsedOnCase += step;
      if (ac.corroborationPendingTimer > 0) {
        ac.corroborationPendingTimer -= step;
        if (ac.corroborationPendingTimer <= 0) {
          this.resolveCorroboration(ac);
        }
      }
      if (!ac.rivalScooped) {
        ac.rivalProgress = Math.min(100, ac.rivalProgress + ac.caseData.rivalSpeedPerSec * step);
        if (ac.rivalProgress >= 100) {
          ac.rivalScooped = true;
          const burned = ac.caseData.rivalGetsBurned;
          this.pushTicker("FLASHWIRE", ac.caseData.rivalHeadline);
          if (burned) {
            this.pushTicker(
              "CORRECTION",
              "FLASHWIRE ISSUES URGENT RETRACTION AFTER PUBLISHING UNVERIFIED CONTENT."
            );
          }
          this.emit("rivalScoop", ac.caseData.rivalHeadline, burned);
        }
      }
      this.ambientTickerTimer += step;
      if (this.ambientTickerTimer >= 16) {
        this.ambientTickerTimer = 0;
        const item = AMBIENT_TICKER_ITEMS[this.ambientIdx % AMBIENT_TICKER_ITEMS.length];
        this.ambientIdx++;
        this.pushTicker(item.tag, item.text);
      }
      if (this.shiftTimeRemaining <= 0) {
        this.finishShift();
        return;
      }
      this.emit("stateChange");
    }
    /** Deterministic simulation advance for pf-playtest */
    sim(seconds) {
      const steps = Math.max(1, Math.ceil(seconds / 0.05));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        this.update(dt);
      }
    }
    getSnapshot() {
      const cleanPublished = this.outcomes.filter(
        (o) => o.grade === "CLEAN" || o.grade === "SCOOP_WIN"
      ).length;
      const retractions = this.outcomes.filter((o) => o.grade === "FLAWED").length;
      const goodKills = this.outcomes.filter((o) => o.grade === "KILLED_BAD").length;
      const badKills = this.outcomes.filter((o) => o.grade === "KILLED_GOOD").length;
      const scoopsWon = this.outcomes.filter((o) => o.grade === "SCOOP_WIN").length;
      return {
        screen: this.screen,
        score: this.publicTrust,
        publicTrust: this.publicTrust,
        lives: Math.max(0, 3 - retractions),
        caseIndex: this.caseIndex,
        totalCases: this.cases.length || 6,
        shiftTimeRemaining: Math.round(this.shiftTimeRemaining * 10) / 10,
        rivalProgress: this.activeCase ? Math.round(this.activeCase.rivalProgress) : 0,
        corroborationResolved: Boolean(this.activeCase?.corroborationResolved),
        corroborationFailed: Boolean(this.activeCase?.corroborationFailed),
        cleanPublished,
        retractions,
        badKills,
        goodKills,
        scoopsWon,
        player: {
          activeCaseId: this.activeCase?.caseData.id ?? null,
          publicTrust: this.publicTrust
        }
      };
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

  // src/sfx.ts
  var NewsroomAudio = class {
    audio;
    bgmLoaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.24,
        sfxVolume: 0.65,
        muteStorageKey: "verification_desk_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async preload() {
      const res = await this.audio.load({
        bgm: "assets/audio/newsroom_bgm.mp3"
      });
      this.bgmLoaded = res.loaded.includes("bgm");
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (this.bgmLoaded && !this.bgmStarted) {
        this.audio.playBgm("bgm", { loop: true, volume: 0.24, fadeMs: 600 });
        this.bgmStarted = true;
      }
    }
    toggleMute() {
      this.audio.toggleMute();
      return this.audio.isMuted();
    }
    isMuted() {
      return this.audio.isMuted();
    }
    getCtxAndOut() {
      if (this.audio.isMuted()) return null;
      if (!this.audio.context || !this.audio.sfxGain) {
        this.audio.unlock();
      }
      if (!this.audio.context || !this.audio.sfxGain) return null;
      return { ctx: this.audio.context, out: this.audio.sfxGain };
    }
    /** Crisp rubber stamp heavy thud */
    playStamp(kind) {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      const startFreq = kind === "publish" ? 150 : kind === "hold" ? 130 : 110;
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
      gain.gain.setValueAtTime(0.55, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.16);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.17);
      const bufferSize = Math.floor(ctx.sampleRate * 0.06);
      const noiseBuf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuf;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = kind === "kill" ? 650 : 1100;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.45, now);
      nGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.06);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(out);
      noise.start(now);
    }
    /** Paper rustle / dossier slide */
    playPaper() {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const len = Math.floor(ctx.sampleRate * 0.14);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const env = Math.sin(i / len * Math.PI);
        d[i] = (Math.random() * 2 - 1) * env * 0.35;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const hp = ctx.createBiquadFilter();
      hp.type = "bandpass";
      hp.frequency.setValueAtTime(2200, now);
      hp.frequency.exponentialRampToValueAtTime(3400, now + 0.14);
      hp.Q.value = 1.2;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.32, now);
      src.connect(hp);
      hp.connect(g);
      g.connect(out);
      src.start(now);
    }
    /** Red-pen editorial fix scratch + crisp tick */
    playEditFix() {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(780, now + 0.08);
      g.gain.setValueAtTime(0.2, now);
      g.gain.exponentialRampToValueAtTime(1e-3, now + 0.09);
      osc.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + 0.1);
    }
    /** Typewriter / teletype click */
    playClick() {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(1400, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.025);
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(1e-3, now + 0.03);
      osc.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + 0.032);
    }
    /** Positive verification chime (two-tone broadcast ding) */
    playChime() {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      [659.25, 987.77].forEach((freq, idx) => {
        const t = now + idx * 0.09;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.24, t);
        g.gain.exponentialRampToValueAtTime(1e-3, t + 0.28);
        osc.connect(g);
        g.connect(out);
        osc.start(t);
        osc.stop(t + 0.3);
      });
    }
    /** Alert / retraction / failed corroboration buzz */
    playAlert() {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      [220, 185].forEach((freq, idx) => {
        const t = now + idx * 0.11;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(freq, t);
        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.value = 900;
        g.gain.setValueAtTime(0.2, t);
        g.gain.exponentialRampToValueAtTime(1e-3, t + 0.16);
        osc.connect(lp);
        lp.connect(g);
        g.connect(out);
        osc.start(t);
        osc.stop(t + 0.17);
      });
    }
    /** Short broadcast tape-playback cue for Audio Evidence clip */
    playTapeCue() {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const freqs = [310, 390, 340, 420, 360];
      freqs.forEach((f, i) => {
        const t = now + i * 0.085;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.14, t);
        g.gain.exponentialRampToValueAtTime(1e-3, t + 0.07);
        osc.connect(g);
        g.connect(out);
        osc.start(t);
        osc.stop(t + 0.08);
      });
    }
    /** End-of-shift completion chord */
    playShiftComplete(good) {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const notes = good ? [440, 554.37, 659.25, 880] : [330, 293.66, 246.94];
      notes.forEach((freq, i) => {
        const t = now + i * 0.1;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.22, t);
        g.gain.exponentialRampToValueAtTime(1e-3, t + 0.45);
        osc.connect(g);
        g.connect(out);
        osc.start(t);
        osc.stop(t + 0.46);
      });
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/ui.ts
  function el(id) {
    const node = document.getElementById(id);
    if (!node) throw new Error(`Missing DOM element #${id}`);
    return node;
  }
  var NewsroomUI = class {
    game;
    audio;
    fx;
    audioPlayingTimer = 0;
    waveTime = 0;
    lastTickerHash = "";
    // Cached DOM references
    hudCaseCounter = el("hud-case-counter");
    hudTrustVal = el("hud-trust-val");
    hudTrustFill = el("hud-trust-fill");
    hudRivalVal = el("hud-rival-val");
    hudRivalFill = el("hud-rival-fill");
    hudClock = el("hud-clock");
    btnMute = el("btn-mute");
    btnHelp = el("btn-help");
    dossierCard = el("dossier-card");
    dossierUrgency = el("dossier-urgency");
    dossierWire = el("dossier-wire");
    dossierDistrict = el("dossier-district");
    dossierTime = el("dossier-time");
    dossierHeadline = el("dossier-headline");
    dossierBody = el("dossier-body");
    dossierEditHint = el("dossier-edit-hint");
    btnPublish = el("btn-publish");
    btnHold = el("btn-hold");
    btnHoldSub = el("btn-hold-sub");
    btnKill = el("btn-kill");
    sourceCountBadge = el("source-count-badge");
    sourceList = el("source-list");
    corroborationBanner = el("corroboration-banner");
    photoStatusBadge = el("photo-status-badge");
    photoFrame = el("photo-frame");
    photoImg = el("photo-img");
    photoRemovedStamp = el("photo-removed-stamp");
    photoCaption = el("photo-caption");
    exifPanel = el("exif-panel");
    btnInspectExif = el("btn-inspect-exif");
    btnFlagPhoto = el("btn-flag-photo");
    audioCard = el("audio-card");
    audioSpeaker = el("audio-speaker");
    audioWaveCanvas = el("audio-wave-canvas");
    btnPlayClip = el("btn-play-clip");
    audioDraftQuote = el("audio-draft-quote");
    audioTranscript = el("audio-transcript");
    btnInspectAudio = el("btn-inspect-audio");
    btnRestoreAudio = el("btn-restore-audio");
    chkAttribution = el("chk-attribution");
    chkCorroboration = el("chk-corroboration");
    chkPhoto = el("chk-photo");
    chkNeutral = el("chk-neutral");
    deskNoteText = el("desk-note-text");
    tickerTrack = el("ticker-track");
    overlayTitle = el("overlay-title");
    titleBestRecord = el("title-best-record");
    btnStart = el("btn-start");
    overlayVerdict = el("overlay-verdict");
    verdictStampBadge = el("verdict-stamp-badge");
    verdictHeadline = el("verdict-headline");
    verdictSummary = el("verdict-summary");
    verdictTrustPill = el("verdict-trust-pill");
    verdictCaughtList = el("verdict-caught-list");
    verdictMissedList = el("verdict-missed-list");
    verdictMissedBox = el("verdict-missed-box");
    btnNextCase = el("btn-next-case");
    overlayGameover = el("overlay-gameover");
    summaryGrade = el("summary-grade");
    statTrust = el("stat-trust");
    statClean = el("stat-clean");
    statKills = el("stat-kills");
    statRetractions = el("stat-retractions");
    summaryLedger = el("summary-ledger");
    btnRestart = el("btn-restart");
    overlayHelp = el("overlay-help");
    btnCloseHelp = el("btn-close-help");
    constructor(game, audio, fx) {
      this.game = game;
      this.audio = audio;
      this.fx = fx;
      this.bindControls();
      this.bindGameEvents();
      this.updateMuteLabel();
      this.renderAll();
    }
    bindControls() {
      const startAction = () => {
        this.audio.unlockAndStartBgm();
        this.audio.playPaper();
        this.game.startShift();
      };
      this.btnStart.addEventListener("click", startAction);
      this.btnRestart.addEventListener("click", startAction);
      this.btnMute.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.updateMuteLabel();
      });
      this.btnHelp.addEventListener("click", () => {
        this.audio.playClick();
        this.overlayHelp.classList.remove("hidden");
        this.game.paused = true;
      });
      this.btnCloseHelp.addEventListener("click", () => {
        this.audio.playClick();
        this.overlayHelp.classList.add("hidden");
        this.game.paused = false;
      });
      this.btnPublish.addEventListener("click", (e) => {
        this.audio.unlockAndStartBgm();
        this.audio.playStamp("publish");
        const rect = e.currentTarget.getBoundingClientRect();
        this.fx.spawnStampBurst(rect.left + rect.width / 2, rect.top, "#16a34a");
        this.game.submitDecision("publish");
      });
      this.btnHold.addEventListener("click", (e) => {
        this.audio.unlockAndStartBgm();
        if (this.game.requestCorroboration()) {
          this.audio.playStamp("hold");
          const rect = e.currentTarget.getBoundingClientRect();
          this.fx.spawnStampBurst(rect.left + rect.width / 2, rect.top, "#d97706");
        }
      });
      this.btnKill.addEventListener("click", (e) => {
        this.audio.unlockAndStartBgm();
        this.audio.playStamp("kill");
        const rect = e.currentTarget.getBoundingClientRect();
        this.fx.spawnStampBurst(rect.left + rect.width / 2, rect.top, "#dc2626");
        this.game.submitDecision("kill");
      });
      this.btnInspectExif.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.game.inspectPhotoExif();
        this.renderPhotoEvidence(this.game.activeCase);
      });
      this.btnFlagPhoto.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playEditFix();
        this.game.toggleFlagPhoto();
      });
      this.btnPlayClip.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playTapeCue();
        this.audioPlayingTimer = 1.6;
        this.game.inspectAudioClip();
      });
      this.btnInspectAudio.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.game.inspectAudioClip();
      });
      this.btnRestoreAudio.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        if (this.game.restoreAudioContext()) {
          this.audio.playChime();
        }
      });
      this.btnNextCase.addEventListener("click", () => {
        this.audio.playPaper();
        this.game.advanceToNextCase();
      });
      window.addEventListener("keydown", (e) => {
        if (e.key === "m" || e.key === "M") {
          this.audio.toggleMute();
          this.updateMuteLabel();
        } else if (e.key === "Escape" && !this.overlayHelp.classList.contains("hidden")) {
          this.overlayHelp.classList.add("hidden");
          this.game.paused = false;
        } else if (e.key === "Enter" && this.game.screen === "title") {
          startAction();
        } else if ((e.key === "Enter" || e.key === " ") && this.game.screen === "verdict") {
          e.preventDefault();
          this.audio.playPaper();
          this.game.advanceToNextCase();
        }
      });
    }
    bindGameEvents() {
      this.game.on("stateChange", () => this.renderHudAndDynamic());
      this.game.on("caseLoaded", (active) => {
        this.audioPlayingTimer = 0;
        this.dossierCard.classList.remove("slide-in");
        void this.dossierCard.offsetWidth;
        this.dossierCard.classList.add("slide-in");
        this.renderCaseFull(active);
      });
      this.game.on("corroborationUpdate", (success) => {
        if (success) {
          this.audio.playChime();
        } else {
          this.audio.playAlert();
        }
        if (this.game.activeCase) {
          this.renderSources(this.game.activeCase);
          this.renderChecklist(this.game.activeCase);
        }
      });
      this.game.on("rivalScoop", (_headline, burned) => {
        if (burned) {
          this.audio.playChime();
          this.fx.spawnFloatingPopup(window.innerWidth * 0.5, 92, "FLASHWIRE BURNED!", "#4ade80");
        } else {
          this.audio.playAlert();
          this.fx.spawnFloatingPopup(window.innerWidth * 0.5, 92, "FLASHWIRE SCOOPED!", "#fb923c");
        }
      });
      this.game.on("verdictReady", (outcome) => {
        if (outcome.trustDelta >= 0) {
          this.audio.playChime();
        } else {
          this.audio.playAlert();
        }
        this.renderVerdictModal(outcome);
      });
      this.game.on("shiftEnded", (outcomes, finalTrust, grade) => {
        this.audio.playShiftComplete(finalTrust >= 70);
        this.renderSummaryModal(outcomes, finalTrust, grade);
      });
      this.game.on("tickerAdded", () => this.renderTicker());
      this.game.on("fxPopup", (text, color) => {
        this.fx.spawnFloatingPopup(window.innerWidth * 0.5, window.innerHeight * 0.42, text, color);
      });
    }
    updateMuteLabel() {
      this.btnMute.textContent = this.audio.isMuted() ? "MUTE" : "SFX";
    }
    tick(dt) {
      this.waveTime += dt;
      if (this.audioPlayingTimer > 0) {
        this.audioPlayingTimer = Math.max(0, this.audioPlayingTimer - dt);
      }
      const clip = this.game.activeCase?.audioClip;
      if (clip && this.game.screen === "playing") {
        drawAudioWaveform(
          this.audioWaveCanvas,
          this.waveTime,
          this.audioPlayingTimer > 0,
          clip.isOutOfContext,
          clip.contextRestored
        );
      }
    }
    renderAll() {
      this.renderHudAndDynamic();
      this.renderTicker();
      if (this.game.activeCase) {
        this.renderCaseFull(this.game.activeCase);
      }
    }
    renderHudAndDynamic() {
      const snap = this.game.getSnapshot();
      this.hudCaseCounter.textContent = `WIRE ${Math.min(snap.caseIndex + 1, snap.totalCases)} / ${snap.totalCases}`;
      this.hudTrustVal.textContent = `${snap.publicTrust}%`;
      this.hudTrustFill.style.width = `${snap.publicTrust}%`;
      this.hudTrustFill.classList.toggle("low", snap.publicTrust < 45);
      this.hudRivalVal.textContent = `${snap.rivalProgress}%`;
      this.hudRivalFill.style.width = `${snap.rivalProgress}%`;
      const mins = Math.floor(snap.shiftTimeRemaining / 60);
      const secs = Math.floor(snap.shiftTimeRemaining % 60);
      this.hudClock.textContent = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
      this.hudClock.classList.toggle("urgent", snap.shiftTimeRemaining <= 35);
      const deskWorkspace = document.getElementById("desk-workspace");
      if (deskWorkspace) {
        deskWorkspace.style.visibility = snap.screen === "title" ? "hidden" : "visible";
      }
      this.overlayTitle.classList.toggle("hidden", snap.screen !== "title");
      this.overlayVerdict.classList.toggle("hidden", snap.screen !== "verdict");
      this.overlayGameover.classList.toggle("hidden", snap.screen !== "gameover");
      if (snap.screen === "title" && this.game.saveData.shiftsCompleted > 0) {
        this.titleBestRecord.classList.remove("hidden");
        this.titleBestRecord.textContent = `DESK RECORD: ${this.game.saveData.bestTrust}% TRUST (${this.game.saveData.bestGrade}) \u2022 ${this.game.saveData.shiftsCompleted} SHIFT${this.game.saveData.shiftsCompleted > 1 ? "S" : ""}`;
      }
      if (this.game.activeCase && snap.screen === "playing") {
        this.renderChecklist(this.game.activeCase);
        this.renderHoldButton(this.game.activeCase);
        this.renderPhotoEvidence(this.game.activeCase);
        this.renderAudioEvidence(this.game.activeCase);
        this.renderDossierBody(this.game.activeCase);
        this.renderSources(this.game.activeCase);
      }
    }
    renderCaseFull(active) {
      const c = active.caseData;
      this.dossierUrgency.textContent = c.urgency;
      this.dossierUrgency.className = `urgency-tag ${c.urgency}`;
      this.dossierWire.textContent = c.wireCode;
      this.dossierDistrict.textContent = c.district;
      this.dossierTime.textContent = c.receivedTime;
      this.dossierHeadline.textContent = c.headline;
      this.deskNoteText.textContent = c.deskNote;
      this.photoImg.src = c.photo.imagePath;
      this.photoCaption.textContent = c.photo.caption;
      this.renderDossierBody(active);
      this.renderSources(active);
      this.renderPhotoEvidence(active);
      this.renderAudioEvidence(active);
      this.renderChecklist(active);
      this.renderHoldButton(active);
    }
    renderDossierBody(active) {
      const c = active.caseData;
      this.dossierBody.innerHTML = "";
      for (const seg of c.bodySegments) {
        if (typeof seg === "string") {
          this.dossierBody.appendChild(document.createTextNode(seg));
        } else {
          const phrase = active.phrases.find((p) => p.id === seg.phraseId);
          if (!phrase) continue;
          if (phrase.fixed) {
            const span = document.createElement("span");
            span.className = "phrase-fixed";
            span.textContent = phrase.neutral;
            span.title = "Edited to neutral, attributed reporting";
            this.dossierBody.appendChild(span);
          } else {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "phrase-btn";
            btn.textContent = phrase.original;
            btn.title = "Click to edit out bias / unattributed claim";
            btn.addEventListener("click", () => {
              this.audio.unlockAndStartBgm();
              if (this.game.toggleEditPhrase(phrase.id)) {
                this.audio.playEditFix();
                this.fx.spawnFloatingPopup(
                  window.innerWidth * 0.25,
                  window.innerHeight * 0.45,
                  "COPY EDITED",
                  "#4ade80"
                );
              }
            });
            this.dossierBody.appendChild(btn);
          }
        }
      }
      const unfixed = active.phrases.filter((p) => !p.fixed).length;
      if (active.phrases.length === 0) {
        this.dossierEditHint.textContent = "Draft copy reads neutral and attributed\u2014verify sources and evidence before stamping.";
        this.dossierEditHint.classList.add("all-clean");
      } else if (unfixed === 0) {
        this.dossierEditHint.textContent = "All flagged phrasing cleaned to neutral, attributed reporting.";
        this.dossierEditHint.classList.add("all-clean");
      } else {
        this.dossierEditHint.textContent = `${unfixed} suspect phrase${unfixed > 1 ? "s" : ""} highlighted in amber \u2014 click to rewrite neutrally.`;
        this.dossierEditHint.classList.remove("all-clean");
      }
    }
    renderSources(active) {
      const count = active.sources.length;
      this.sourceCountBadge.textContent = `${count} SOURCE${count === 1 ? "" : "S"}`;
      if (active.corroborationFailed) {
        this.sourceCountBadge.className = "status-pill bad";
        this.sourceCountBadge.textContent = "UNVERIFIED";
      } else if (active.checklist.corroboration) {
        this.sourceCountBadge.className = "status-pill ok";
      } else {
        this.sourceCountBadge.className = "status-pill warn";
      }
      this.sourceList.innerHTML = "";
      for (const s of active.sources) {
        const row = document.createElement("div");
        row.className = "source-row";
        const statusLabel = s.status === "anonymous" ? "ANONYMOUS" : s.status === "official-doc" ? "OFFICIAL DOC" : "ON-RECORD";
        row.innerHTML = `
        <div class="source-top">
          <span class="source-name">${s.name}</span>
          <span class="source-tag ${s.status}">${statusLabel}</span>
        </div>
        <div class="source-role">${s.role}</div>
        <div class="source-summary">${s.summary}</div>
      `;
        this.sourceList.appendChild(row);
      }
      if (active.corroborationPendingTimer > 0) {
        this.corroborationBanner.className = "corroboration-banner pending";
        this.corroborationBanner.textContent = "Contacting independent sources & checking public records...";
      } else if (active.corroborationNote) {
        this.corroborationBanner.className = `corroboration-banner ${active.corroborationFailed ? "fail" : "success"}`;
        this.corroborationBanner.textContent = active.corroborationNote;
      } else {
        this.corroborationBanner.className = "corroboration-banner hidden";
      }
    }
    renderPhotoEvidence(active) {
      if (!active) return;
      const photo = active.photo;
      this.photoFrame.classList.toggle("removed", photo.flaggedRemoved);
      this.photoRemovedStamp.classList.toggle("hidden", !photo.flaggedRemoved);
      this.btnFlagPhoto.textContent = photo.flaggedRemoved ? "Restore Photo" : "Flag & Remove";
      if (photo.flaggedRemoved) {
        this.photoStatusBadge.textContent = "REMOVED";
        this.photoStatusBadge.className = photo.isManipulatedOrRecycled ? "status-pill ok" : "status-pill warn";
      } else if (photo.inspected) {
        this.photoStatusBadge.textContent = photo.isManipulatedOrRecycled ? "MISMATCH!" : "EXIF VERIFIED";
        this.photoStatusBadge.className = photo.isManipulatedOrRecycled ? "status-pill bad" : "status-pill ok";
      } else {
        this.photoStatusBadge.textContent = "UNINSPECTED";
        this.photoStatusBadge.className = "status-pill neutral";
      }
      if (photo.inspected) {
        this.exifPanel.classList.remove("hidden");
        this.exifPanel.classList.toggle("mismatch", photo.isManipulatedOrRecycled);
        this.exifPanel.innerHTML = `
        <div class="exif-row"><span class="exif-key">DATE:</span><span>${photo.exif.timestamp}</span></div>
        <div class="exif-row"><span class="exif-key">LOC:</span><span>${photo.exif.location}</span></div>
        <div class="exif-row"><span class="exif-key">LIGHT:</span><span>${photo.exif.lighting}</span></div>
        <div class="exif-row"><span class="exif-key">TAG:</span><span>${photo.exif.sourceTag}</span></div>
        ${photo.isManipulatedOrRecycled ? `<div class="exif-alert">\u26A0 ${photo.mismatchReason}</div>` : ""}
      `;
      } else {
        this.exifPanel.classList.add("hidden");
      }
    }
    renderAudioEvidence(active) {
      if (!active || !active.audioClip) {
        this.audioCard.classList.add("hidden");
        return;
      }
      const clip = active.audioClip;
      this.audioCard.classList.remove("hidden");
      this.audioSpeaker.textContent = `${clip.speaker} (${clip.durationLabel})`;
      this.audioSpeaker.className = clip.contextRestored || clip.inspected && !clip.isOutOfContext ? "status-pill ok" : clip.inspected && clip.isOutOfContext ? "status-pill bad" : "status-pill neutral";
      this.audioDraftQuote.textContent = clip.contextRestored && clip.fixedQuote ? `Updated Attribution: ${clip.fixedQuote}` : `Draft Quote: ${clip.draftQuote}`;
      if (clip.inspected) {
        this.audioTranscript.classList.remove("hidden");
        this.audioTranscript.classList.toggle("clean", !clip.isOutOfContext || clip.contextRestored);
        this.audioTranscript.innerHTML = `
        <strong>Full Verbatim Transcript:</strong> ${clip.fullTranscript}
        ${clip.isOutOfContext && !clip.contextRestored ? `<div class="exif-alert">\u26A0 ${clip.contextIssueReason}</div>` : ""}
      `;
      } else {
        this.audioTranscript.classList.add("hidden");
      }
      this.btnRestoreAudio.classList.toggle("hidden", !(clip.inspected && clip.isOutOfContext && !clip.contextRestored));
    }
    renderChecklist(active) {
      const c = active.checklist;
      const setRow = (row, ok, failed = false) => {
        row.classList.toggle("checked", ok && !failed);
        row.classList.toggle("failed", failed);
        const box = row.querySelector(".chk-box");
        if (box) box.textContent = failed ? "\u2715" : ok ? "\u2713" : "\u25CB";
      };
      setRow(this.chkAttribution, c.attribution);
      setRow(this.chkCorroboration, c.corroboration, active.corroborationFailed);
      setRow(this.chkPhoto, c.photoVerified);
      setRow(this.chkNeutral, c.neutralLanguage);
    }
    renderHoldButton(active) {
      const cost = active.caseData.corroborationResult.costSeconds;
      if (active.corroborationPendingTimer > 0) {
        this.btnHold.disabled = true;
        this.btnHoldSub.textContent = "Calling Sources...";
      } else if (active.corroborationRequested) {
        this.btnHold.disabled = true;
        this.btnHoldSub.textContent = active.corroborationFailed ? "No Confirmation Found" : "Corroboration Complete";
      } else {
        this.btnHold.disabled = false;
        this.btnHoldSub.textContent = active.caseData.needsCorroboration ? `Request 2nd Source (-${cost}s)` : `Double-Check (-${cost}s)`;
      }
    }
    renderTicker() {
      const hash = this.game.ticker.map((t) => `${t.id}:${t.tag}`).join("|");
      if (hash === this.lastTickerHash) return;
      this.lastTickerHash = hash;
      const items = [...this.game.ticker, ...this.game.ticker];
      this.tickerTrack.innerHTML = items.map(
        (t) => `<span class="ticker-seg"><span class="ticker-tag ${t.tag}">${t.tag}</span><span>${t.text}</span></span>`
      ).join("");
    }
    renderVerdictModal(outcome) {
      const badgeMap = {
        SCOOP_WIN: { label: "CLEAN SCOOP!", bad: false },
        CLEAN: { label: "PUBLISHED CLEAN", bad: false },
        KILLED_BAD: { label: "RUMOR KILLED", bad: false },
        KILLED_GOOD: { label: "STORY SPIKED", bad: true },
        FLAWED: { label: "RETRACTION ISSUED", bad: true }
      };
      const b = badgeMap[outcome.grade];
      this.verdictStampBadge.textContent = b.label;
      this.verdictStampBadge.classList.toggle("bad", b.bad);
      this.verdictHeadline.textContent = outcome.headline;
      this.verdictSummary.textContent = outcome.summary;
      const sign = outcome.trustDelta >= 0 ? "+" : "";
      this.verdictTrustPill.textContent = `${sign}${outcome.trustDelta} PUBLIC TRUST (NOW ${this.game.publicTrust}%)`;
      this.verdictTrustPill.classList.toggle("neg", outcome.trustDelta < 0);
      this.verdictCaughtList.innerHTML = outcome.issuesCaught.length ? outcome.issuesCaught.map((t) => `<li>${t}</li>`).join("") : "<li>No verification checks completed.</li>";
      if (outcome.issuesMissed.length > 0) {
        this.verdictMissedBox.classList.remove("hidden");
        this.verdictMissedList.innerHTML = outcome.issuesMissed.map((t) => `<li>${t}</li>`).join("");
      } else {
        this.verdictMissedBox.classList.remove("hidden");
        this.verdictMissedList.innerHTML = "<li>Zero ethics errors \u2014 spotless editorial desk!</li>";
      }
      const isLast = this.game.caseIndex + 1 >= this.game.cases.length || this.game.publicTrust <= 0;
      this.btnNextCase.textContent = isLast ? "VIEW SHIFT SUMMARY" : "NEXT WIRE REPORT";
    }
    renderSummaryModal(outcomes, finalTrust, grade) {
      this.summaryGrade.textContent = grade;
      this.statTrust.textContent = `${finalTrust}%`;
      this.statClean.textContent = String(
        outcomes.filter((o) => o.grade === "CLEAN" || o.grade === "SCOOP_WIN").length
      );
      this.statKills.textContent = String(outcomes.filter((o) => o.grade === "KILLED_BAD").length);
      this.statRetractions.textContent = String(outcomes.filter((o) => o.grade === "FLAWED").length);
      this.summaryLedger.innerHTML = outcomes.map((o) => {
        const sign = o.trustDelta >= 0 ? "+" : "";
        const pillClass = o.trustDelta >= 0 ? "ok" : "bad";
        return `
          <div class="ledger-row">
            <span>${o.headline}</span>
            <span class="status-pill ${pillClass}">${sign}${o.trustDelta}%</span>
          </div>
        `;
      }).join("");
    }
  };

  // src/main.ts
  async function bootstrap() {
    const fxCanvas = document.getElementById("fx-canvas");
    if (!fxCanvas) throw new Error("Missing #fx-canvas");
    const audio = new NewsroomAudio();
    void audio.preload();
    const fx = new DeskCanvasFx(fxCanvas);
    const game = new VerificationDeskGame();
    const ui = new NewsroomUI(game, audio, fx);
    window.game = {
      get state() {
        return game.getSnapshot();
      },
      sim(seconds) {
        game.sim(seconds);
        fx.update(seconds);
        fx.render();
      },
      pause() {
        game.paused = true;
      },
      resume() {
        game.paused = false;
      },
      startShift() {
        game.startShift();
      },
      getActiveCase() {
        return game.activeCase;
      }
    };
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    let lastTime = performance.now();
    const frame = (now) => {
      const dt = Math.min((now - lastTime) / 1e3, 0.1);
      lastTime = now;
      game.update(dt);
      ui.tick(dt);
      fx.update(dt);
      fx.render();
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4LmpzIiwgIi4uL3NyYy9jYW52YXNGeC50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vc3JjL2Nhc2VzLnRzIiwgIi4uL3NyYy9nYW1lLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL3NmeC50cyIsICIuLi9zcmMvdWkudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbnRlcmZhY2UgUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xuICBhbHBoYTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEZsb2F0aW5nVGV4dCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICB0ZXh0OiBzdHJpbmc7XG4gIGNvbG9yOiBzdHJpbmc7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRHVzdE1vdGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcjogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgRGVza0NhbnZhc0Z4IHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHdpZHRoID0gMDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSAwO1xuICBwcml2YXRlIGRwciA9IDE7XG4gIHByaXZhdGUgcGFydGljbGVzOiBQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgcG9wdXBzOiBGbG9hdGluZ1RleHRbXSA9IFtdO1xuICBwcml2YXRlIG1vdGVzOiBEdXN0TW90ZVtdID0gW107XG4gIHByaXZhdGUgdGltZSA9IDA7XG4gIHByaXZhdGUgaGFuZGxlUmVzaXplQm91bmQ6ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBpbml0aWFsaXplIDJEIEZYIGNhbnZhcycpO1xuICAgIHRoaXMuY3R4ID0gY3R4O1xuXG4gICAgdGhpcy5oYW5kbGVSZXNpemVCb3VuZCA9ICgpID0+IHRoaXMucmVzaXplKCk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplQm91bmQpO1xuICAgIHRoaXMucmVzaXplKCk7XG4gICAgdGhpcy5pbml0TW90ZXMoKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNpemUoKTogdm9pZCB7XG4gICAgdGhpcy5kcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLndpZHRoID0gd2luZG93LmlubmVyV2lkdGg7XG4gICAgdGhpcy5oZWlnaHQgPSB3aW5kb3cuaW5uZXJIZWlnaHQ7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLmZsb29yKHRoaXMud2lkdGggKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5mbG9vcih0aGlzLmhlaWdodCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmNhbnZhcy5zdHlsZS53aWR0aCA9IGAke3RoaXMud2lkdGh9cHhgO1xuICAgIHRoaXMuY2FudmFzLnN0eWxlLmhlaWdodCA9IGAke3RoaXMuaGVpZ2h0fXB4YDtcbiAgICB0aGlzLmN0eC5zZXRUcmFuc2Zvcm0odGhpcy5kcHIsIDAsIDAsIHRoaXMuZHByLCAwLCAwKTtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdE1vdGVzKCk6IHZvaWQge1xuICAgIHRoaXMubW90ZXMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI0OyBpKyspIHtcbiAgICAgIHRoaXMubW90ZXMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCkgKiBNYXRoLm1heCg4MDAsIHRoaXMud2lkdGgpLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpICogTWF0aC5tYXgoNTAwLCB0aGlzLmhlaWdodCksXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuMykgKiA4LFxuICAgICAgICB2eTogLTMgLSBNYXRoLnJhbmRvbSgpICogNixcbiAgICAgICAgcjogMSArIE1hdGgucmFuZG9tKCkgKiAxLjgsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3Bhd25TdGFtcEJ1cnN0KHg6IG51bWJlciwgeTogbnVtYmVyLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyMDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IChNYXRoLlBJICogMiAqIGkpIC8gMjAgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjM1O1xuICAgICAgY29uc3Qgc3BlZWQgPSA1NSArIE1hdGgucmFuZG9tKCkgKiAxNDU7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHNpemU6IDIuNSArIE1hdGgucmFuZG9tKCkgKiA0LFxuICAgICAgICBjb2xvcixcbiAgICAgICAgYWxwaGE6IDAuOSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjMsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3Bhd25GbG9hdGluZ1BvcHVwKHg6IG51bWJlciwgeTogbnVtYmVyLCB0ZXh0OiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnBvcHVwcy5wdXNoKHtcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgdnk6IC00MixcbiAgICAgIHRleHQsXG4gICAgICBjb2xvcixcbiAgICAgIGxpZmU6IDAsXG4gICAgICBtYXhMaWZlOiAxLjM1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc2FmZUR0ID0gTWF0aC5taW4oZHQsIDAuMSk7XG4gICAgdGhpcy50aW1lICs9IHNhZmVEdDtcblxuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1vdGVzKSB7XG4gICAgICBtLnggKz0gKG0udnggKyBNYXRoLnNpbih0aGlzLnRpbWUgKiAwLjcgKyBtLnBoYXNlKSAqIDQpICogc2FmZUR0O1xuICAgICAgbS55ICs9IG0udnkgKiBzYWZlRHQ7XG4gICAgICBpZiAobS55IDwgLTEwKSBtLnkgPSB0aGlzLmhlaWdodCArIDEwO1xuICAgICAgaWYgKG0ueCA8IC0xMCkgbS54ID0gdGhpcy53aWR0aCArIDEwO1xuICAgICAgaWYgKG0ueCA+IHRoaXMud2lkdGggKyAxMCkgbS54ID0gLTEwO1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlICs9IHNhZmVEdDtcbiAgICAgIHAueCArPSBwLnZ4ICogc2FmZUR0O1xuICAgICAgcC55ICs9IHAudnkgKiBzYWZlRHQ7XG4gICAgICBwLnZ4ICo9IE1hdGgucG93KDAuMDgsIHNhZmVEdCk7XG4gICAgICBwLnZ5ICo9IE1hdGgucG93KDAuMDgsIHNhZmVEdCk7XG4gICAgICBpZiAocC5saWZlID49IHAubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucG9wdXBzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBmID0gdGhpcy5wb3B1cHNbaV07XG4gICAgICBmLmxpZmUgKz0gc2FmZUR0O1xuICAgICAgZi55ICs9IGYudnkgKiBzYWZlRHQ7XG4gICAgICBmLnZ5ICo9IE1hdGgucG93KDAuNDUsIHNhZmVEdCk7XG4gICAgICBpZiAoZi5saWZlID49IGYubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnBvcHVwcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlbmRlcigpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcblxuICAgIC8vIFN1YnRsZSB3YXJtIGJhbmtlcidzIGxhbXAgY29uZSBmcm9tIHRvcC1sZWZ0XG4gICAgY29uc3QgbGFtcEdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICB0aGlzLndpZHRoICogMC4wOCxcbiAgICAgIHRoaXMuaGVpZ2h0ICogMC4wOCxcbiAgICAgIDEwLFxuICAgICAgdGhpcy53aWR0aCAqIDAuMTgsXG4gICAgICB0aGlzLmhlaWdodCAqIDAuMjIsXG4gICAgICBNYXRoLm1heCh0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjUyLFxuICAgICk7XG4gICAgY29uc3QgcHVsc2UgPSAwLjA3ICsgTWF0aC5zaW4odGhpcy50aW1lICogMS40KSAqIDAuMDEyO1xuICAgIGxhbXBHcmFkLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgyNTUsIDIxNCwgMTMwLCAke3B1bHNlfSlgKTtcbiAgICBsYW1wR3JhZC5hZGRDb2xvclN0b3AoMC41NSwgYHJnYmEoMjU1LCAxOTUsIDEwMCwgJHtwdWxzZSAqIDAuMzJ9KWApO1xuICAgIGxhbXBHcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgwLCAwLCAwLCAwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBsYW1wR3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuXG4gICAgLy8gRmxvYXRpbmcgc3VubGl0IGR1c3QgbW90ZXMgbmVhciBsYW1wIGdsb3dcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tb3Rlcykge1xuICAgICAgY29uc3QgYSA9IDAuMTIgKyAwLjEgKiBNYXRoLnNpbih0aGlzLnRpbWUgKiAxLjYgKyBtLnBoYXNlKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyNTUsIDIzMiwgMTc1LCAke2F9KWA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKG0ueCwgbS55LCBtLnIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuXG4gICAgLy8gU3RhbXAgaW5rIHNwbGF0dGVyIHBhcnRpY2xlc1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhcnRpY2xlcykge1xuICAgICAgY29uc3QgdCA9IDEgLSBwLmxpZmUgLyBwLm1heExpZmU7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBNYXRoLm1heCgwLCB0ICogcC5hbHBoYSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcC5jb2xvcjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocC54LCBwLnksIHAuc2l6ZSAqICgwLjQgKyAwLjYgKiB0KSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gMTtcblxuICAgIC8vIEZsb2F0aW5nIHNjb3JlIC8gdHJ1c3QgcG9wdXBzXG4gICAgZm9yIChjb25zdCBmIG9mIHRoaXMucG9wdXBzKSB7XG4gICAgICBjb25zdCBwcm9ncmVzcyA9IGYubGlmZSAvIGYubWF4TGlmZTtcbiAgICAgIGNvbnN0IGFscGhhID0gcHJvZ3Jlc3MgPCAwLjcgPyAxIDogTWF0aC5tYXgoMCwgKDEgLSBwcm9ncmVzcykgLyAwLjMpO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhO1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDE4cHggXCJTcGFjZU1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTgsIDE2LCAxNCwgMC44NSknO1xuICAgICAgY3R4LnN0cm9rZVRleHQoZi50ZXh0LCBmLngsIGYueSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZi5jb2xvcjtcbiAgICAgIGN0eC5maWxsVGV4dChmLnRleHQsIGYueCwgZi55KTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGRlc3Ryb3koKTogdm9pZCB7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplQm91bmQpO1xuICB9XG59XG5cbi8qKiBEcmF3cyBhbiBhbmltYXRlZCBhdWRpbyB3YXZlZm9ybSBvbnRvIGEgc21hbGwgZXZpZGVuY2UgY2FyZCBjYW52YXMgKi9cbmV4cG9ydCBmdW5jdGlvbiBkcmF3QXVkaW9XYXZlZm9ybShcbiAgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCxcbiAgdGltZTogbnVtYmVyLFxuICBpc1BsYXlpbmc6IGJvb2xlYW4sXG4gIGlzT3V0T2ZDb250ZXh0OiBib29sZWFuLFxuICBpc1Jlc3RvcmVkOiBib29sZWFuLFxuKTogdm9pZCB7XG4gIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICBpZiAoIWN0eCkgcmV0dXJuO1xuICBjb25zdCB3ID0gY2FudmFzLndpZHRoO1xuICBjb25zdCBoID0gY2FudmFzLmhlaWdodDtcbiAgY3R4LmNsZWFyUmVjdCgwLCAwLCB3LCBoKTtcblxuICAvLyBTdWJ0bGUgZGFyayBvc2NpbGxvc2NvcGUgYmFja2dyb3VuZFxuICBjdHguZmlsbFN0eWxlID0gJyMxNTFiMWYnO1xuICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgLy8gQ2VudGVyIGJhc2VsaW5lXG4gIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwyNTUsMjU1LDAuMTIpJztcbiAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbygwLCBoIC8gMik7XG4gIGN0eC5saW5lVG8odywgaCAvIDIpO1xuICBjdHguc3Ryb2tlKCk7XG5cbiAgY29uc3QgYmFyQ291bnQgPSAzNjtcbiAgY29uc3QgYmFyVyA9IHcgLyBiYXJDb3VudDtcbiAgY29uc3QgYWNjZW50ID0gaXNSZXN0b3JlZCA/ICcjNGFkZTgwJyA6IGlzT3V0T2ZDb250ZXh0ID8gJyNmNTllMGInIDogJyMzOGJkZjgnO1xuXG4gIGZvciAobGV0IGkgPSAwOyBpIDwgYmFyQ291bnQ7IGkrKykge1xuICAgIGNvbnN0IG5vcm0gPSBpIC8gYmFyQ291bnQ7XG4gICAgY29uc3QgZW52ZWxvcGUgPSBNYXRoLnNpbihub3JtICogTWF0aC5QSSk7XG4gICAgY29uc3Qgd2F2ZSA9XG4gICAgICBNYXRoLmFicyhcbiAgICAgICAgTWF0aC5zaW4oaSAqIDAuNjUgKyAoaXNQbGF5aW5nID8gdGltZSAqIDkuNSA6IDAuNCkpICogMC42ICtcbiAgICAgICAgICBNYXRoLmNvcyhpICogMS4zIC0gKGlzUGxheWluZyA/IHRpbWUgKiA2LjIgOiAxLjEpKSAqIDAuNCxcbiAgICAgICkgKiBlbnZlbG9wZTtcbiAgICBjb25zdCBiYXJIID0gTWF0aC5tYXgoNCwgd2F2ZSAqIChoIC0gMTApICogKGlzUGxheWluZyA/IDEuMCA6IDAuNjUpKTtcbiAgICBjb25zdCB4ID0gaSAqIGJhclcgKyAyO1xuICAgIGNvbnN0IHkgPSAoaCAtIGJhckgpIC8gMjtcblxuICAgIC8vIEhpZ2hsaWdodCBjbGlwcGVkIG1pZGRsZSByZWdpb24gaWYgb3V0IG9mIGNvbnRleHQgYW5kIG5vdCB5ZXQgcmVzdG9yZWRcbiAgICBpZiAoaXNPdXRPZkNvbnRleHQgJiYgIWlzUmVzdG9yZWQgJiYgbm9ybSA+IDAuMjggJiYgbm9ybSA8IDAuNzIpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2VmNDQ0NCc7XG4gICAgfSBlbHNlIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBhY2NlbnQ7XG4gICAgfVxuICAgIGN0eC5maWxsUmVjdCh4LCB5LCBNYXRoLm1heCgyLCBiYXJXIC0gMyksIGJhckgpO1xuICB9XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBTdG9yeUNhc2UgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEFNQklFTlRfVElDS0VSX0lURU1TOiBBcnJheTx7IHRhZzogJ0xJVkUnIHwgJ0ZMQVNIV0lSRSc7IHRleHQ6IHN0cmluZyB9PiA9IFtcbiAgeyB0YWc6ICdMSVZFJywgdGV4dDogJ01FVFJPIEhBUkJPUiBXRUFUSEVSOiBPVkVSQ0FTVCBTS0lFUywgNTRcdTAwQjBGLCBMSUdIVCBFQVNUIFdJTkQgT0ZGIFBPUlRCUklER0UgQkFZLicgfSxcbiAgeyB0YWc6ICdMSVZFJywgdGV4dDogJ0NJVFkgQ09VTkNJTCBCVURHRVQgU1VCQ09NTUlUVEVFIFNDSEVEVUxFRCBUTyBDT05WRU5FIEFUIDM6MDAgUE0gSU4gQ0hBTUJFUiBCLicgfSxcbiAgeyB0YWc6ICdGTEFTSFdJUkUnLCB0ZXh0OiAnRkxBU0hXSVJFIFBST01JU0VTIFwiRkFTVEVTVCBBTEVSVFMgSU4gTUVUUk8gSEFSQk9SIFx1MjAxNCBGSVJTVCBUTyBDTElDSywgRklSU1QgVE8gS05PVy5cIicgfSxcbiAgeyB0YWc6ICdMSVZFJywgdGV4dDogJ1BPUlRCUklER0UgRkVSUlkgU0VSVklDRSBPUEVSQVRJTkcgT04gU1RBTkRBUkQgMjAtTUlOVVRFIENPTU1VVEVSIEhFQURXQVlTLicgfSxcbiAgeyB0YWc6ICdMSVZFJywgdGV4dDogJ0hBUkJPUiBMRURHRVIgRURJVE9SSUFMIENPREU6IFRXTyBJTkRFUEVOREVOVCBTT1VSQ0VTIFJFUVVJUkVEIEZPUiBBTk9OWU1PVVMgQUxMRUdBVElPTlMuJyB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZVNoaWZ0Q2FzZXMoKTogU3RvcnlDYXNlW10ge1xuICByZXR1cm4gW1xuICAgIHtcbiAgICAgIGlkOiAnY2FzZV9icmlkZ2UnLFxuICAgICAgd2lyZUNvZGU6ICdXSVJFLTA4MTQnLFxuICAgICAgcmVjZWl2ZWRUaW1lOiAnMDg6MTkgQU0nLFxuICAgICAgZGlzdHJpY3Q6ICdQb3J0YnJpZGdlJyxcbiAgICAgIHVyZ2VuY3k6ICdCUkVBS0lORycsXG4gICAgICBoZWFkbGluZTogJ1BvcnRicmlkZ2UgRHJhd2JyaWRnZSBKYW1tZWQgRHVyaW5nIE1vcm5pbmcgUnVzaCcsXG4gICAgICBib2R5U2VnbWVudHM6IFtcbiAgICAgICAgJ0NvbW11dGVyIHRyYWZmaWMgYmFja2VkIHVwIGZvciB0d28gbWlsZXMgYWNyb3NzIFBvcnRicmlkZ2UgdGhpcyBtb3JuaW5nIGFmdGVyICcsXG4gICAgICAgIHsgcGhyYXNlSWQ6ICdicmlkZ2VfcDEnIH0sXG4gICAgICAgICcgbGVmdCB0aGUgbWFpbiBzdGVlbCBiYXNjdWxlIHNwYW4gbG9ja2VkIGF0IGEgMzAtZGVncmVlIGFuZ2xlLiBEcml2ZXJzIGZhY2VkICcsXG4gICAgICAgIHsgcGhyYXNlSWQ6ICdicmlkZ2VfcDInIH0sXG4gICAgICAgICcgd2hpbGUgaGFyYm9yIGNyZXdzIHdvcmtlZCB0byBtYW51YWxseSByZWxlYXNlIHRoZSBsb2NrLicsXG4gICAgICBdLFxuICAgICAgcGhyYXNlczogW1xuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdicmlkZ2VfcDEnLFxuICAgICAgICAgIG9yaWdpbmFsOiAnaW5jb21wZXRlbnQgY2l0eSBlbmdpbmVlcnMnLFxuICAgICAgICAgIG5ldXRyYWw6ICdhIGh5ZHJhdWxpYyB2YWx2ZSBmYXVsdCByZXBvcnRlZCBieSBjaXR5IG1haW50ZW5hbmNlIGNyZXdzJyxcbiAgICAgICAgICBpc3N1ZVR5cGU6ICdlZGl0b3JpYWxpemluZycsXG4gICAgICAgICAgcmVhc29uOiAnU3RlYWx0aCBlZGl0b3JpYWxpemluZzogXCJpbmNvbXBldGVudFwiIGluamVjdHMgb3BpbmlvbiBpbnN0ZWFkIG9mIG5ldXRyYWwgcmVwb3J0aW5nLicsXG4gICAgICAgICAgZml4ZWQ6IGZhbHNlLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdicmlkZ2VfcDInLFxuICAgICAgICAgIG9yaWdpbmFsOiAnYSBjYXRhc3Ryb3BoaWMgZGlzYXN0ZXInLFxuICAgICAgICAgIG5ldXRyYWw6ICdhIDQ1LW1pbnV0ZSBjb21tdXRlciBkZWxheScsXG4gICAgICAgICAgaXNzdWVUeXBlOiAnc2Vuc2F0aW9uYWxpemVkJyxcbiAgICAgICAgICByZWFzb246ICdMb2FkZWQgZXhhZ2dlcmF0aW9uOiByZXBsYWNlIGRyYW1hdGljIGNvbW1lbnRhcnkgd2l0aCBtZWFzdXJhYmxlIGZhY3RzLicsXG4gICAgICAgICAgZml4ZWQ6IGZhbHNlLFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICAgIGluaXRpYWxTb3VyY2VzOiBbXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3NyY19iMScsXG4gICAgICAgICAgbmFtZTogJ0Fub255bW91cyBDYWxsZXIgIzQnLFxuICAgICAgICAgIHJvbGU6ICdTdHJhbmRlZCBDb21tdXRlciAoUGhvbmUgVGlwKScsXG4gICAgICAgICAgc3RhdHVzOiAnYW5vbnltb3VzJyxcbiAgICAgICAgICBpbmRlcGVuZGVudDogdHJ1ZSxcbiAgICAgICAgICBzdW1tYXJ5OiAnQ2FsbGVkIGNpdHkgZGVzayBmcm9tIGJ1bXBlci10by1idW1wZXIgdHJhZmZpYyBjbGFpbWluZyBicmlkZ2UgaXMgc3R1Y2sgaGFsZndheSB1cC4nLFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICAgIG5lZWRzQ29ycm9ib3JhdGlvbjogdHJ1ZSxcbiAgICAgIGNvcnJvYm9yYXRpb25SZXN1bHQ6IHtcbiAgICAgICAgc3VjY2VzczogdHJ1ZSxcbiAgICAgICAgY29zdFNlY29uZHM6IDYsXG4gICAgICAgIG5vdGU6ICdQb3J0YnJpZGdlIEhhcmJvcm1hc3RlciBNYXJjdXMgUmVpZCBjb25maXJtZWQgb24gdGhlIHJlY29yZDogaHlkcmF1bGljIHZhbHZlIGphbW1lZCBhdCAwODoxMSBBTSwgbm8gaW5qdXJpZXMuJyxcbiAgICAgICAgbmV3U291cmNlOiB7XG4gICAgICAgICAgaWQ6ICdzcmNfYjInLFxuICAgICAgICAgIG5hbWU6ICdNYXJjdXMgUmVpZCcsXG4gICAgICAgICAgcm9sZTogJ1BvcnRicmlkZ2UgSGFyYm9ybWFzdGVyIChPbi1SZWNvcmQpJyxcbiAgICAgICAgICBzdGF0dXM6ICdvbi1yZWNvcmQnLFxuICAgICAgICAgIGluZGVwZW5kZW50OiB0cnVlLFxuICAgICAgICAgIHN1bW1hcnk6ICdDb25maXJtZWQgaHlkcmF1bGljIHZhbHZlIGZhdWx0IGF0IDA4OjExIEFNOyBicmlkZ2UgbG93ZXJlZCBzYWZlbHkgYXQgMDg6NTYgQU0uJyxcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgICBwaG90bzoge1xuICAgICAgICBpbWFnZVBhdGg6ICdhc3NldHMvcGhvdG9zL3Bob3RvX2JyaWRnZS5qcGcnLFxuICAgICAgICBjYXB0aW9uOiAnUG9ydGJyaWRnZSBzdGVlbCBzcGFuIHJhaXNlZCBkdXJpbmcgbW9ybmluZyBydXNoLicsXG4gICAgICAgIGV4aWY6IHtcbiAgICAgICAgICB0aW1lc3RhbXA6ICdUT0RBWSBcdTIwMTQgMDg6MTQgQU0nLFxuICAgICAgICAgIGxvY2F0aW9uOiAnUG9ydGJyaWRnZSBTcGFuLCBNZXRybyBIYXJib3InLFxuICAgICAgICAgIGxpZ2h0aW5nOiAnT3ZlcmNhc3QgbW9ybmluZywgZGFtcCBhc3BoYWx0JyxcbiAgICAgICAgICBzb3VyY2VUYWc6ICdTdGFmZiBQaG90b2dyYXBoZXIgSi4gQWx2YXJleiAoUkFXKScsXG4gICAgICAgIH0sXG4gICAgICAgIGlzTWFuaXB1bGF0ZWRPclJlY3ljbGVkOiBmYWxzZSxcbiAgICAgICAgaW5zcGVjdGVkOiBmYWxzZSxcbiAgICAgICAgZmxhZ2dlZFJlbW92ZWQ6IGZhbHNlLFxuICAgICAgfSxcbiAgICAgIGlkZWFsRGVjaXNpb246ICdwdWJsaXNoJyxcbiAgICAgIHJpdmFsU3BlZWRQZXJTZWM6IDIuMSxcbiAgICAgIHJpdmFsSGVhZGxpbmU6ICdGTEFTSFdJUkU6IEJSSURHRSBDSEFPUyEgUE9SVEJSSURHRSBMT0NLRUQgVVAgSU4gUlVTSCBIT1VSIScsXG4gICAgICByaXZhbEdldHNCdXJuZWQ6IGZhbHNlLFxuICAgICAgY2xlYW5IZWFkbGluZTogJ0hBUkJPUiBMRURHRVI6IEhZRFJBVUxJQyBGQVVMVCBERUxBWVMgUE9SVEJSSURHRSBNT1JOSU5HIENPTU1VVEUgNDUgTUlOVVRFUy4nLFxuICAgICAgcmV0cmFjdGlvbkhlYWRsaW5lOiAnQ09SUkVDVElPTjogSEFSQk9SIExFREdFUiBSRVZJU0VTIFBPUlRCUklER0UgUkVQT1JUIFRPIFJFTU9WRSBVTlZFUklGSUVEIE9QSU5JT04uJyxcbiAgICAgIGRlc2tOb3RlOlxuICAgICAgICAnVFJBSU5JTkcgVElQOiBDbGljayBhbWJlciBwaHJhc2VzIGluIHRoZSBkcmFmdCB0byBlZGl0IG91dCBiaWFzLCBpbnNwZWN0IHRoZSBQaG90byBFWElGLCBhbmQgY2xpY2sgSE9MRCAvIENPUlJPQk9SQVRFIHRvIGdldCBhIHNlY29uZCBpbmRlcGVuZGVudCBzb3VyY2UgYmVmb3JlIHlvdSBQVUJMSVNILicsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ2Nhc2Vfd2FyZWhvdXNlJyxcbiAgICAgIHdpcmVDb2RlOiAnV0lSRS0wOTQyJyxcbiAgICAgIHJlY2VpdmVkVGltZTogJzA5OjQyIEFNJyxcbiAgICAgIGRpc3RyaWN0OiAnTm9ydGggV2hhcmYnLFxuICAgICAgdXJnZW5jeTogJ1VSR0VOVCcsXG4gICAgICBoZWFkbGluZTogJ01pZG5pZ2h0IFdhdGVyIE1haW4gQnJlYWsgRmxvb2RzIE5vcnRoIFdoYXJmIFdhcmVob3VzZScsXG4gICAgICBib2R5U2VnbWVudHM6IFtcbiAgICAgICAgJ0ZpcmUgY3Jld3MgcHVtcGVkIHN0YW5kaW5nIHdhdGVyIGZyb20gV2FyZWhvdXNlIDE0IGFsb25nIE5vcnRoIFdoYXJmIGFmdGVyIGEgMjQtaW5jaCBtdW5pY2lwYWwgbWFpbiBydXB0dXJlZCBvdmVybmlnaHQuIEJhdHRhbGlvbiBDaGllZiBOb3JhIFZhbmNlIGNvbmZpcm1lZCB0d28gbG9hZGluZyBiYXlzIHN1c3RhaW5lZCB3YXRlciBkYW1hZ2UsIHRob3VnaCAnLFxuICAgICAgICB7IHBocmFzZUlkOiAnd2hfcDEnIH0sXG4gICAgICAgICcuIENpdHkgd2F0ZXIgaW5zcGVjdG9ycyByZW1haW4gb24gc2l0ZSBhc3Nlc3NpbmcgcGlwZSBjb3Jyb3Npb24uJyxcbiAgICAgIF0sXG4gICAgICBwaHJhc2VzOiBbXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3doX3AxJyxcbiAgICAgICAgICBvcmlnaW5hbDogJ3J1bW9ycyBzd2lybCB0aGF0IHRoZSBvd25lciBkZWxpYmVyYXRlbHkgZGlzYWJsZWQgdGhlIHN1bXAgcHVtcHMgZm9yIGluc3VyYW5jZScsXG4gICAgICAgICAgbmV1dHJhbDogJ29mZmljaWFscyBzdGF0ZWQgdGhlIGNhdXNlIG9mIHRoZSBkcmFpbmFnZSBwdW1wIGZhaWx1cmUgcmVtYWlucyB1bmRlciBpbnZlc3RpZ2F0aW9uJyxcbiAgICAgICAgICBpc3N1ZVR5cGU6ICd1bmF0dHJpYnV0ZWQnLFxuICAgICAgICAgIHJlYXNvbjogJ1VuYXR0cmlidXRlZCBhbGxlZ2F0aW9uOiBwdWJsaXNoaW5nIGFub255bW91cyBhcnNvbi9mcmF1ZCBydW1vcnMgd2l0aG91dCBwcm9vZiB2aW9sYXRlcyBhdHRyaWJ1dGlvbiBzdGFuZGFyZHMuJyxcbiAgICAgICAgICBmaXhlZDogZmFsc2UsXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgICAgaW5pdGlhbFNvdXJjZXM6IFtcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnc3JjX3cxJyxcbiAgICAgICAgICBuYW1lOiAnQmF0dGFsaW9uIENoaWVmIE5vcmEgVmFuY2UnLFxuICAgICAgICAgIHJvbGU6ICdNZXRybyBIYXJib3IgRmlyZSBEZXB0LiAoT24tUmVjb3JkKScsXG4gICAgICAgICAgc3RhdHVzOiAnb24tcmVjb3JkJyxcbiAgICAgICAgICBpbmRlcGVuZGVudDogdHJ1ZSxcbiAgICAgICAgICBzdW1tYXJ5OiAnQ29uZmlybWVkIDEyOjIwIEFNIHdhdGVyIG1haW4gcnVwdHVyZSBhbmQgcHVtcGluZyBvcGVyYXRpb25zIGF0IFdhcmVob3VzZSAxNC4nLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdzcmNfdzInLFxuICAgICAgICAgIG5hbWU6ICdEZXJyaWNrIENobycsXG4gICAgICAgICAgcm9sZTogJ05vcnRoIFdoYXJmIE5pZ2h0IEZvcmVtYW4gKE5hbWVkKScsXG4gICAgICAgICAgc3RhdHVzOiAnb24tcmVjb3JkJyxcbiAgICAgICAgICBpbmRlcGVuZGVudDogdHJ1ZSxcbiAgICAgICAgICBzdW1tYXJ5OiAnSW5kZXBlbmRlbnRseSB3aXRuZXNzZWQgd2F0ZXIgZW50ZXJpbmcgbG9hZGluZyBiYXlzIHNob3J0bHkgYWZ0ZXIgbWlkbmlnaHQuJyxcbiAgICAgICAgfSxcbiAgICAgIF0sXG4gICAgICBuZWVkc0NvcnJvYm9yYXRpb246IGZhbHNlLFxuICAgICAgY29ycm9ib3JhdGlvblJlc3VsdDoge1xuICAgICAgICBzdWNjZXNzOiB0cnVlLFxuICAgICAgICBjb3N0U2Vjb25kczogNSxcbiAgICAgICAgbm90ZTogJ1dhdGVyIFV0aWxpdHkgZGlzcGF0Y2ggbG9nICM4ODIgYWxzbyBtYXRjaGVzIHRoZSAxMjoyMCBBTSBydXB0dXJlLiBUd28gaW5kZXBlbmRlbnQgc291cmNlcyB3ZXJlIGFscmVhZHkgb24gcmVjb3JkLicsXG4gICAgICB9LFxuICAgICAgcGhvdG86IHtcbiAgICAgICAgaW1hZ2VQYXRoOiAnYXNzZXRzL3Bob3Rvcy9waG90b193YXJlaG91c2UuanBnJyxcbiAgICAgICAgY2FwdGlvbjogJ1N1Ym1pdHRlZCB0aXBzdGVyIHBob3RvOiBcIk5vcnRoIFdoYXJmIGZsb29kZWQgb3Zlcm5pZ2h0LlwiJyxcbiAgICAgICAgZXhpZjoge1xuICAgICAgICAgIHRpbWVzdGFtcDogJ09DVCAxNCwgMjAyMyBcdTIwMTQgMDI6MzUgUE0nLFxuICAgICAgICAgIGxvY2F0aW9uOiAnUml2ZXJtb3V0aCBEaXN0cmljdCAoMy44IG1pIHNvdXRoKScsXG4gICAgICAgICAgbGlnaHRpbmc6ICdCcmlnaHQgc3VubnkgYWZ0ZXJub29uLCBhdXR1bW4gbGVhdmVzJyxcbiAgICAgICAgICBzb3VyY2VUYWc6ICdTb2NpYWwgTWVkaWEgUmVwb3N0IChTdHJpcHBlZCBDYW1lcmEgSUQpJyxcbiAgICAgICAgfSxcbiAgICAgICAgaXNNYW5pcHVsYXRlZE9yUmVjeWNsZWQ6IHRydWUsXG4gICAgICAgIG1pc21hdGNoUmVhc29uOiAnUmVjeWNsZWQgMjAyMyBkYXl0aW1lIHBob3RvIGZyb20gUml2ZXJtb3V0aCBEaXN0cmljdFx1MjAxNGRvZXMgbm90IG1hdGNoIGEgbWlkbmlnaHQgTm9ydGggV2hhcmYgZmxvb2QhJyxcbiAgICAgICAgaW5zcGVjdGVkOiBmYWxzZSxcbiAgICAgICAgZmxhZ2dlZFJlbW92ZWQ6IGZhbHNlLFxuICAgICAgfSxcbiAgICAgIGlkZWFsRGVjaXNpb246ICdwdWJsaXNoJyxcbiAgICAgIHJpdmFsU3BlZWRQZXJTZWM6IDIuNSxcbiAgICAgIHJpdmFsSGVhZGxpbmU6ICdGTEFTSFdJUkU6IE5PUlRIIFdIQVJGIFNVQk1FUkdFRCEgQ0hFQ0sgT1VUIFRISVMgRkxPT0QgUEhPVE8hJyxcbiAgICAgIHJpdmFsR2V0c0J1cm5lZDogdHJ1ZSxcbiAgICAgIGNsZWFuSGVhZGxpbmU6ICdIQVJCT1IgTEVER0VSOiBPVkVSTklHSFQgV0FURVIgTUFJTiBCUkVBSyBEQU1BR0VTIE5PUlRIIFdIQVJGIFdBUkVIT1VTRTsgQ0FVU0UgVU5ERVIgUkVWSUVXLicsXG4gICAgICByZXRyYWN0aW9uSGVhZGxpbmU6ICdDT1JSRUNUSU9OOiBIQVJCT1IgTEVER0VSIFJFTU9WRVMgTUlTQVRUUklCVVRFRCAyMDIzIFBIT1RPIEZST00gTk9SVEggV0hBUkYgU1RPUlkuJyxcbiAgICAgIGRlc2tOb3RlOlxuICAgICAgICAnQ2hlY2sgdGhlIFBob3RvIEVYSUYgbWV0YWRhdGEgY2xvc2VseSEgRG9lcyB0aGUgdGltZXN0YW1wLCBkaXN0cmljdCwgYW5kIHN1bmxpZ2h0IG1hdGNoIGEgbWlkbmlnaHQgTm9ydGggV2hhcmYgZmxvb2Q/IEZsYWcgJiByZW1vdmUgbWlzbGVhZGluZyBwaG90b3MgYmVmb3JlIHB1Ymxpc2hpbmcuJyxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAnY2FzZV90cmFuc2l0JyxcbiAgICAgIHdpcmVDb2RlOiAnV0lSRS0xMDE4JyxcbiAgICAgIHJlY2VpdmVkVGltZTogJzEwOjE4IEFNJyxcbiAgICAgIGRpc3RyaWN0OiAnQ2l0eSBIYWxsJyxcbiAgICAgIHVyZ2VuY3k6ICdCUkVBS0lORycsXG4gICAgICBoZWFkbGluZTogJ1RyYW5zaXQgRGlyZWN0b3IgRWxlbmEgTW9ycmlzIEFsbGVnZWRseSBSZXNpZ25pbmcgaW4gU2VjcmV0IEJ1eW91dCcsXG4gICAgICBib2R5U2VnbWVudHM6IFtcbiAgICAgICAgJ01ldHJvIEhhcmJvciBUcmFuc2l0IERpcmVjdG9yIEVsZW5hIE1vcnJpcyBpcyBwcmVwYXJpbmcgdG8gcmVzaWduIGJlZm9yZSBGcmlkYXkgZm9sbG93aW5nIGEgc2VjcmV0IHNldmVyYW5jZSBkZWFsLCBhY2NvcmRpbmcgdG8gYSB0aXBzdGVyIHdobyBlbWFpbGVkIHRoZSBuZXdzcm9vbS4gQXQgdGhpcyBtb3JuaW5nXFwncyBicmllZmluZywgTW9ycmlzIHdhcyBvdmVyaGVhcmQgc2F5aW5nLCAnLFxuICAgICAgICB7IHBocmFzZUlkOiAndHJfcDEnIH0sXG4gICAgICAgICcuIE5laXRoZXIgdGhlIE1heW9yXFwncyBvZmZpY2Ugbm9yIHRoZSBUcmFuc2l0IEJvYXJkIGhhcyBpc3N1ZWQgYSBzdGF0ZW1lbnQuJyxcbiAgICAgIF0sXG4gICAgICBwaHJhc2VzOiBbXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3RyX3AxJyxcbiAgICAgICAgICBvcmlnaW5hbDogJ1wiSVxcJ20gc3RlcHBpbmcgYXdheSBmcm9tIHRoaXMgd2hvbGUgbWVzcyxcIiBjb25maXJtaW5nIGhlciBpbW1pbmVudCBleGl0JyxcbiAgICAgICAgICBuZXV0cmFsOiAnXCJJXFwnbSBzdGVwcGluZyBhd2F5IGZyb20gdGhpcyB3aG9sZSBtZXNzIG9mIHNwcmVhZHNoZWV0cyB0byBncmFiIGNvZmZlZVwiJyxcbiAgICAgICAgICBpc3N1ZVR5cGU6ICd1bmF0dHJpYnV0ZWQnLFxuICAgICAgICAgIHJlYXNvbjogJ091dC1vZi1jb250ZXh0IHF1b3RlICYgdW5zdXBwb3J0ZWQgaW5mZXJlbmNlXHUyMDE0aW5zcGVjdCB0aGUgZnVsbCBhdWRpbyB0cmFuc2NyaXB0IScsXG4gICAgICAgICAgZml4ZWQ6IGZhbHNlLFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICAgIGluaXRpYWxTb3VyY2VzOiBbXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3NyY190MScsXG4gICAgICAgICAgbmFtZTogJ0RlZXBQaWVyOTknLFxuICAgICAgICAgIHJvbGU6ICdBbm9ueW1vdXMgQnVybmVyIEVtYWlsJyxcbiAgICAgICAgICBzdGF0dXM6ICdhbm9ueW1vdXMnLFxuICAgICAgICAgIGluZGVwZW5kZW50OiBmYWxzZSxcbiAgICAgICAgICBzdW1tYXJ5OiAnQ2xhaW1zIE1vcnJpcyBzaWduZWQgYSBzZWNyZXQgcmVzaWduYXRpb24gYnV5b3V0LiBSZWZ1c2VzIHBob25lIGNhbGwgb3IgZG9jdW1lbnRzLicsXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgICAgbmVlZHNDb3Jyb2JvcmF0aW9uOiB0cnVlLFxuICAgICAgY29ycm9ib3JhdGlvblJlc3VsdDoge1xuICAgICAgICBzdWNjZXNzOiBmYWxzZSxcbiAgICAgICAgY29zdFNlY29uZHM6IDYsXG4gICAgICAgIG5vdGU6ICdDT1JST0JPUkFUSU9OIEZBSUxFRDogVHJhbnNpdCBBdXRob3JpdHkgSFIgYW5kIE1vcnJpc1xcJ3Mgb2ZmaWNlIGZsYXRseSBkZW55IGFueSByZXNpZ25hdGlvbi4gVGlwc3RlciByZWZ1c2VkIHRvIGdvIG9uIHJlY29yZCBvciBzdXBwbHkgZG9jdW1lbnRhdGlvbi4nLFxuICAgICAgfSxcbiAgICAgIHBob3RvOiB7XG4gICAgICAgIGltYWdlUGF0aDogJ2Fzc2V0cy9waG90b3MvcGhvdG9fdHJhbnNpdC5qcGcnLFxuICAgICAgICBjYXB0aW9uOiAnVHJhbnNpdCBEaXJlY3RvciBFbGVuYSBNb3JyaXMgYXQgbW9ybmluZyBidWRnZXQgYnJpZWZpbmcuJyxcbiAgICAgICAgZXhpZjoge1xuICAgICAgICAgIHRpbWVzdGFtcDogJ1RPREFZIFx1MjAxNCAxMDowNSBBTScsXG4gICAgICAgICAgbG9jYXRpb246ICdDaXR5IEhhbGwgUHJlc3MgUm9vbScsXG4gICAgICAgICAgbGlnaHRpbmc6ICdJbmRvb3IgYnJpZWZpbmcgbGlnaHRzJyxcbiAgICAgICAgICBzb3VyY2VUYWc6ICdQb29sIENhbWVyYSAjMiAoVmVyaWZpZWQpJyxcbiAgICAgICAgfSxcbiAgICAgICAgaXNNYW5pcHVsYXRlZE9yUmVjeWNsZWQ6IGZhbHNlLFxuICAgICAgICBpbnNwZWN0ZWQ6IGZhbHNlLFxuICAgICAgICBmbGFnZ2VkUmVtb3ZlZDogZmFsc2UsXG4gICAgICB9LFxuICAgICAgYXVkaW9DbGlwOiB7XG4gICAgICAgIHNwZWFrZXI6ICdFbGVuYSBNb3JyaXMgXHUyMDE0IFRyYW5zaXQgRGlyZWN0b3InLFxuICAgICAgICBkdXJhdGlvbkxhYmVsOiAnMDowOSBDTElQJyxcbiAgICAgICAgZHJhZnRRdW90ZTogJ1wiLi4uSVxcJ20gc3RlcHBpbmcgYXdheSBmcm9tIHRoaXMgd2hvbGUgbWVzcy4uLlwiJyxcbiAgICAgICAgZnVsbFRyYW5zY3JpcHQ6XG4gICAgICAgICAgJ1wiQWZ0ZXIgdHdlbHZlIHN0cmFpZ2h0IGhvdXJzIHJldmlld2luZyBidXMtcm91dGUgc3ByZWFkc2hlZXRzLCBJXFwnbSBzdGVwcGluZyBhd2F5IGZyb20gdGhpcyB3aG9sZSBtZXNzIG9mIHNwcmVhZHNoZWV0cyB0byBncmFiIGNvZmZlZS4gV2VcXCdsbCByZXN1bWUgdGhlIGJ1ZGdldCB2b3RlIGF0IDE6MDAgUE0uXCInLFxuICAgICAgICBpc091dE9mQ29udGV4dDogdHJ1ZSxcbiAgICAgICAgY29udGV4dElzc3VlUmVhc29uOiAnU2VsZWN0aXZlIHF1b3RlIGNsaXBwaW5nIGNvbXBsZXRlbHkgZGlzdG9ydGVkIGEgbGlnaHRoZWFydGVkIGNvZmZlZS1icmVhayByZW1hcmsgaW50byBhIHJlc2lnbmF0aW9uLicsXG4gICAgICAgIGZpeGVkUXVvdGU6ICdcIklcXCdtIHN0ZXBwaW5nIGF3YXkgZnJvbSB0aGlzIHdob2xlIG1lc3Mgb2Ygc3ByZWFkc2hlZXRzIHRvIGdyYWIgY29mZmVlLlwiJyxcbiAgICAgICAgaW5zcGVjdGVkOiBmYWxzZSxcbiAgICAgICAgY29udGV4dFJlc3RvcmVkOiBmYWxzZSxcbiAgICAgIH0sXG4gICAgICBpZGVhbERlY2lzaW9uOiAna2lsbCcsXG4gICAgICByaXZhbFNwZWVkUGVyU2VjOiAzLjAsXG4gICAgICByaXZhbEhlYWRsaW5lOiAnRkxBU0hXSVJFIEVYQ0xVU0lWRTogVFJBTlNJVCBDSElFRiBRVUlUVElORyBJTiBTRUNSRVQgUEFZT1VUPyEnLFxuICAgICAgcml2YWxHZXRzQnVybmVkOiB0cnVlLFxuICAgICAgY2xlYW5IZWFkbGluZTogJ0hBUkJPUiBMRURHRVIgU1BJS0VTIFVOVkVSSUZJRUQgVFJBTlNJVCBSVU1PUjsgRkxBU0hXSVJFIEZPUkNFRCBUTyBSRVRSQUNULicsXG4gICAgICByZXRyYWN0aW9uSGVhZGxpbmU6ICdSRVRSQUNUSU9OOiBIQVJCT1IgTEVER0VSIEFQT0xPR0laRVMgRk9SIEZBTFNFIFJFUE9SVCBPTiBUUkFOU0lUIERJUkVDVE9SIE1PUlJJUy4nLFxuICAgICAgZGVza05vdGU6XG4gICAgICAgICdTaW5nbGUgYW5vbnltb3VzIGJ1cm5lciB0aXAgKyBzdXNwaWNpb3VzIGNsaXBwZWQgYXVkaW8gcXVvdGUuIFRyeSBjb3Jyb2JvcmF0aW5nIGZpcnN0XHUyMDE0aWYgbm8gaW5kZXBlbmRlbnQgc291cmNlIGNvbmZpcm1zIGl0LCBLSUxMIFRIRSBTVE9SWSB0byBwcm90ZWN0IFB1YmxpYyBUcnVzdCEnLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdjYXNlX2hhem1hdCcsXG4gICAgICB3aXJlQ29kZTogJ1dJUkUtMTEyNicsXG4gICAgICByZWNlaXZlZFRpbWU6ICcxMToyNiBBTScsXG4gICAgICBkaXN0cmljdDogJ0lyb253b3JrcycsXG4gICAgICB1cmdlbmN5OiAnQlJFQUtJTkcnLFxuICAgICAgaGVhZGxpbmU6ICdBbW1vbmlhIExlYWsgYXQgSXJvbndvcmtzIFBsYW50IFByb21wdHMgVGhyZWUtQmxvY2sgRXZhY3VhdGlvbicsXG4gICAgICBib2R5U2VnbWVudHM6IFtcbiAgICAgICAgJ01ldHJvIEhhcmJvciBIYXpNYXQgdW5pdHMgZXN0YWJsaXNoZWQgYSB0aHJlZS1ibG9jayBzYWZldHkgcGVyaW1ldGVyIGFyb3VuZCBJcm9ud29ya3MgQ29sZCBTdG9yYWdlIGF0IDExOjE1IEFNIGZvbGxvd2luZyBhIHJ1cHR1cmVkIHJlZnJpZ2VyYXRpb24gbGluZS4gSGF6TWF0IENvbW1hbmRlciBSYXkgU29saXMgc3RhdGVkIG9uIHRoZSByZWNvcmQgdGhhdCBhaXIgbW9uaXRvcnMgc2hvdyBsb2NhbGl6ZWQgYW1tb25pYSB2YXBvciBhbmQgYWR2aXNlZCBuZWFyYnkgcmVzaWRlbnRzIHRvIHNoZWx0ZXIgaW5kb29ycyBvciBldmFjdWF0ZSBlYXN0IG9mIENhbmFsIFN0cmVldC4gU3QuIEp1ZGUgTWVkaWNhbCBDZW50ZXIgY29uZmlybWVkIHR3byB3b3JrZXJzIGFyZSBiZWluZyBldmFsdWF0ZWQgZm9yIG1pbm9yIGlycml0YXRpb24uJyxcbiAgICAgIF0sXG4gICAgICBwaHJhc2VzOiBbXSxcbiAgICAgIGluaXRpYWxTb3VyY2VzOiBbXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3NyY19oMScsXG4gICAgICAgICAgbmFtZTogJ0NvbW1hbmRlciBSYXkgU29saXMnLFxuICAgICAgICAgIHJvbGU6ICdNZXRybyBIYXJib3IgSGF6TWF0IChPbi1SZWNvcmQpJyxcbiAgICAgICAgICBzdGF0dXM6ICdvbi1yZWNvcmQnLFxuICAgICAgICAgIGluZGVwZW5kZW50OiB0cnVlLFxuICAgICAgICAgIHN1bW1hcnk6ICdDb25maXJtZWQgcnVwdHVyZWQgYW1tb25pYSBsaW5lIGF0IDExOjE1IEFNIGFuZCAzLWJsb2NrIGV2YWN1YXRpb24gcGVyaW1ldGVyLicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3NyY19oMicsXG4gICAgICAgICAgbmFtZTogJ0RyLiBQcml5YSBOYWlyJyxcbiAgICAgICAgICByb2xlOiAnU3QuIEp1ZGUgRVIgRGlyZWN0b3IgKE9uLVJlY29yZCknLFxuICAgICAgICAgIHN0YXR1czogJ29uLXJlY29yZCcsXG4gICAgICAgICAgaW5kZXBlbmRlbnQ6IHRydWUsXG4gICAgICAgICAgc3VtbWFyeTogJ0luZGVwZW5kZW50bHkgY29uZmlybWVkIDIgcGxhbnQgZW1wbG95ZWVzIGFkbWl0dGVkIGZvciBtaWxkIHJlc3BpcmF0b3J5IGlycml0YXRpb24uJyxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnc3JjX2gzJyxcbiAgICAgICAgICBuYW1lOiAnQ2l0eSBFbWVyZ2VuY3kgQWxlcnQgIzQwOScsXG4gICAgICAgICAgcm9sZTogJ09mZmljaWFsIE11bmljaXBhbCBCdWxsZXRpbicsXG4gICAgICAgICAgc3RhdHVzOiAnb2ZmaWNpYWwtZG9jJyxcbiAgICAgICAgICBpbmRlcGVuZGVudDogdHJ1ZSxcbiAgICAgICAgICBzdW1tYXJ5OiAnTWF0Y2hlcyBldmFjdWF0aW9uIGJvdW5kYXJpZXMgZWFzdCBvZiBDYW5hbCBTdHJlZXQuJyxcbiAgICAgICAgfSxcbiAgICAgIF0sXG4gICAgICBuZWVkc0NvcnJvYm9yYXRpb246IGZhbHNlLFxuICAgICAgY29ycm9ib3JhdGlvblJlc3VsdDoge1xuICAgICAgICBzdWNjZXNzOiB0cnVlLFxuICAgICAgICBjb3N0U2Vjb25kczogNCxcbiAgICAgICAgbm90ZTogJ0FsbCB0aHJlZSBvZmZpY2lhbC9pbmRlcGVuZGVudCBzb3VyY2VzIGFscmVhZHkgbWF0Y2guIFJlYWR5IGZvciBpbW1lZGlhdGUgcHVibGljYXRpb24hJyxcbiAgICAgIH0sXG4gICAgICBwaG90bzoge1xuICAgICAgICBpbWFnZVBhdGg6ICdhc3NldHMvcGhvdG9zL3Bob3RvX2hhem1hdC5qcGcnLFxuICAgICAgICBjYXB0aW9uOiAnSGF6TWF0IHVuaXRzIG91dHNpZGUgSXJvbndvcmtzIENvbGQgU3RvcmFnZSBHYXRlIEIuJyxcbiAgICAgICAgZXhpZjoge1xuICAgICAgICAgIHRpbWVzdGFtcDogJ1RPREFZIFx1MjAxNCAxMToyMiBBTScsXG4gICAgICAgICAgbG9jYXRpb246ICdJcm9ud29ya3MgR2F0ZSBCLCBDYW5hbCBTdC4nLFxuICAgICAgICAgIGxpZ2h0aW5nOiAnT3ZlcmNhc3QgbWlkZGF5LCBtYXRjaGVzIGN1cnJlbnQgc2t5JyxcbiAgICAgICAgICBzb3VyY2VUYWc6ICdTdGFmZiBQaG90b2dyYXBoZXIgSy4gT3NlaSAoUkFXKScsXG4gICAgICAgIH0sXG4gICAgICAgIGlzTWFuaXB1bGF0ZWRPclJlY3ljbGVkOiBmYWxzZSxcbiAgICAgICAgaW5zcGVjdGVkOiBmYWxzZSxcbiAgICAgICAgZmxhZ2dlZFJlbW92ZWQ6IGZhbHNlLFxuICAgICAgfSxcbiAgICAgIGF1ZGlvQ2xpcDoge1xuICAgICAgICBzcGVha2VyOiAnQ21kci4gUmF5IFNvbGlzIFx1MjAxNCBIYXpNYXQgQnJpZWZpbmcnLFxuICAgICAgICBkdXJhdGlvbkxhYmVsOiAnMDowNyBDTElQJyxcbiAgICAgICAgZHJhZnRRdW90ZTogJ1wiQWlyIG1vbml0b3JzIHNob3cgbG9jYWxpemVkIGFtbW9uaWEgdmFwb3I7IHJlc2lkZW50cyBzaG91bGQgbW92ZSBlYXN0IG9mIENhbmFsIFN0cmVldC5cIicsXG4gICAgICAgIGZ1bGxUcmFuc2NyaXB0OlxuICAgICAgICAgICdcIk91ciBhaXIgbW9uaXRvcnMgc2hvdyBsb2NhbGl6ZWQgYW1tb25pYSB2YXBvciBhcm91bmQgR2F0ZSBCLiBBcyBhIHByZWNhdXRpb24sIHJlc2lkZW50cyB3aXRoaW4gdGhyZWUgYmxvY2tzIHNob3VsZCBzaGVsdGVyIGluZG9vcnMgb3IgbW92ZSBlYXN0IG9mIENhbmFsIFN0cmVldC5cIicsXG4gICAgICAgIGlzT3V0T2ZDb250ZXh0OiBmYWxzZSxcbiAgICAgICAgaW5zcGVjdGVkOiBmYWxzZSxcbiAgICAgICAgY29udGV4dFJlc3RvcmVkOiBmYWxzZSxcbiAgICAgIH0sXG4gICAgICBpZGVhbERlY2lzaW9uOiAncHVibGlzaCcsXG4gICAgICByaXZhbFNwZWVkUGVyU2VjOiAzLjgsXG4gICAgICByaXZhbEhlYWRsaW5lOiAnRkxBU0hXSVJFIEFMRVJUOiBFVkFDVUFUSU9OIE9SREVSIEFUIElST05XT1JLUyBQTEFOVCEnLFxuICAgICAgcml2YWxHZXRzQnVybmVkOiBmYWxzZSxcbiAgICAgIGNsZWFuSGVhZGxpbmU6ICdIQVJCT1IgTEVER0VSOiBJUk9OV09SS1MgQU1NT05JQSBMRUFLIFBST01QVFMgMy1CTE9DSyBFVkFDVUFUSU9OOyAyIFdPUktFUlMgRVZBTFVBVEVELicsXG4gICAgICByZXRyYWN0aW9uSGVhZGxpbmU6ICdIQVJCT1IgTEVER0VSOiBJUk9OV09SS1MgVVBEQVRFLicsXG4gICAgICBkZXNrTm90ZTpcbiAgICAgICAgJ1B1YmxpYy1zYWZldHkgYnJlYWtpbmcgbmV3cyEgVmVyaWZ5IHRoZSBzb3VyY2VzLCBFWElGLCBhbmQgYXVkaW8gcXVpY2tseVx1MjAxNGlmIGV2ZXJ5dGhpbmcgY2hlY2tzIG91dCBjbGVhbiwgUFVCTElTSCBiZWZvcmUgRmxhc2hXaXJlIHNjb29wcyB0aGUgc2FmZXR5IGFsZXJ0IScsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ2Nhc2VfY2xpbmljJyxcbiAgICAgIHdpcmVDb2RlOiAnV0lSRS0xMzE1JyxcbiAgICAgIHJlY2VpdmVkVGltZTogJzAxOjE1IFBNJyxcbiAgICAgIGRpc3RyaWN0OiAnQmVhY29uIEhpbGwnLFxuICAgICAgdXJnZW5jeTogJ0RFVkVMT1BJTkcnLFxuICAgICAgaGVhZGxpbmU6ICdTdGF0ZSBBdWRpdCBGbGFncyBEdXBsaWNhdGUgQmlsbGluZyBhdCBCZWFjb24gSGlsbCBDbGluaWMnLFxuICAgICAgYm9keVNlZ21lbnRzOiBbXG4gICAgICAgICdBbiBpbnRlcm5hbCBiaWxsaW5nIHJldmlldyBpbmRpY2F0ZXMgJyxcbiAgICAgICAgeyBwaHJhc2VJZDogJ2NsX3AxJyB9LFxuICAgICAgICAnIG92ZXIgdGhlIHBhc3Qgc2l4IG1vbnRocy4gQ2xpbmljIGFkbWluaXN0cmF0b3JzIGhhdmUgYmVlbiBjb250YWN0ZWQgZm9yIGNvbW1lbnQgcmVnYXJkaW5nIHRoZSBkaXNwdXRlZCBvdXRwYXRpZW50IGludm9pY2VzLicsXG4gICAgICBdLFxuICAgICAgcGhyYXNlczogW1xuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdjbF9wMScsXG4gICAgICAgICAgb3JpZ2luYWw6ICdncmVlZHkgQmVhY29uIEhpbGwgQ2xpbmljIGV4ZWN1dGl2ZXMgc2hhbWVsZXNzbHkgZ291Z2VkIGxvY2FsIGZhbWlsaWVzJyxcbiAgICAgICAgICBuZXV0cmFsOiAnQmVhY29uIEhpbGwgQ2xpbmljIGlzc3VlZCBkdXBsaWNhdGUgY2hhcmdlcyBvbiBhcHByb3hpbWF0ZWx5IDE0MCBwYXRpZW50IGludm9pY2VzJyxcbiAgICAgICAgICBpc3N1ZVR5cGU6ICdlZGl0b3JpYWxpemluZycsXG4gICAgICAgICAgcmVhc29uOiAnTG9hZGVkIGVkaXRvcmlhbGl6aW5nOiBzdHJpcCBlbW90aW9uYWwgYWRqZWN0aXZlcyBhbmQgc3RhdGUgdGhlIGRvY3VtZW50ZWQgYmlsbGluZyBmaWd1cmUuJyxcbiAgICAgICAgICBmaXhlZDogZmFsc2UsXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgICAgaW5pdGlhbFNvdXJjZXM6IFtcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnc3JjX2MxJyxcbiAgICAgICAgICBuYW1lOiAnQW5vbnltb3VzIEJpbGxpbmcgQ2xlcmsnLFxuICAgICAgICAgIHJvbGU6ICdDbGluaWMgU3RhZmYgV2hpc3RsZWJsb3dlcicsXG4gICAgICAgICAgc3RhdHVzOiAnYW5vbnltb3VzJyxcbiAgICAgICAgICBpbmRlcGVuZGVudDogdHJ1ZSxcbiAgICAgICAgICBzdW1tYXJ5OiAnUHJvdmlkZWQgcmVkYWN0ZWQgYmlsbGluZyBsZWRnZXIgc2hvd2luZyBkdXBsaWNhdGUgY29kZXMgb24gMTQwIGFjY291bnRzLicsXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgICAgbmVlZHNDb3Jyb2JvcmF0aW9uOiB0cnVlLFxuICAgICAgY29ycm9ib3JhdGlvblJlc3VsdDoge1xuICAgICAgICBzdWNjZXNzOiB0cnVlLFxuICAgICAgICBjb3N0U2Vjb25kczogNixcbiAgICAgICAgbm90ZTogJ1N0YXRlIEhlYWx0aCBPdmVyc2lnaHQgT2ZmaWNlIGNvbmZpcm1lZCBhIHByZWxpbWluYXJ5IGF1ZGl0IG5vdGljZSB3YXMgZmlsZWQgdG9kYXkgY2l0aW5nIDE0MCBkdXBsaWNhdGUgc29mdHdhcmUtZ2VuZXJhdGVkIGludm9pY2VzLicsXG4gICAgICAgIG5ld1NvdXJjZToge1xuICAgICAgICAgIGlkOiAnc3JjX2MyJyxcbiAgICAgICAgICBuYW1lOiAnU3RhdGUgSGVhbHRoIEF1ZGl0ICMyMDI2LTE5JyxcbiAgICAgICAgICByb2xlOiAnUHVibGljIE92ZXJzaWdodCBGaWxpbmcgKE9mZmljaWFsKScsXG4gICAgICAgICAgc3RhdHVzOiAnb2ZmaWNpYWwtZG9jJyxcbiAgICAgICAgICBpbmRlcGVuZGVudDogdHJ1ZSxcbiAgICAgICAgICBzdW1tYXJ5OiAnSW5kZXBlbmRlbnRseSBjb25maXJtcyAxNDAgZHVwbGljYXRlIGJpbGxpbmcgZW50cmllcyB0cmFjZWQgdG8gYSBzb2Z0d2FyZSBtaWdyYXRpb24gZXJyb3IuJyxcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgICBwaG90bzoge1xuICAgICAgICBpbWFnZVBhdGg6ICdhc3NldHMvcGhvdG9zL3Bob3RvX2NsaW5pYy5qcGcnLFxuICAgICAgICBjYXB0aW9uOiAnQmVhY29uIEhpbGwgTmVpZ2hib3Job29kIENsaW5pYyBleHRlcmlvci4nLFxuICAgICAgICBleGlmOiB7XG4gICAgICAgICAgdGltZXN0YW1wOiAnVE9EQVkgXHUyMDE0IDAxOjEwIFBNJyxcbiAgICAgICAgICBsb2NhdGlvbjogJ0JlYWNvbiBIaWxsIEF2ZS4sIE1ldHJvIEhhcmJvcicsXG4gICAgICAgICAgbGlnaHRpbmc6ICdDbGVhciBlYXJseSBhZnRlcm5vb24gZGF5bGlnaHQnLFxuICAgICAgICAgIHNvdXJjZVRhZzogJ1N0YWZmIFBob3RvZ3JhcGhlciBKLiBBbHZhcmV6IChSQVcpJyxcbiAgICAgICAgfSxcbiAgICAgICAgaXNNYW5pcHVsYXRlZE9yUmVjeWNsZWQ6IGZhbHNlLFxuICAgICAgICBpbnNwZWN0ZWQ6IGZhbHNlLFxuICAgICAgICBmbGFnZ2VkUmVtb3ZlZDogZmFsc2UsXG4gICAgICB9LFxuICAgICAgYXVkaW9DbGlwOiB7XG4gICAgICAgIHNwZWFrZXI6ICdIYW5uYWggUGFyayBcdTIwMTQgQ2xpbmljIFNwb2tlc3BlcnNvbicsXG4gICAgICAgIGR1cmF0aW9uTGFiZWw6ICcwOjA4IENMSVAnLFxuICAgICAgICBkcmFmdFF1b3RlOiAnKE9taXR0ZWQgZnJvbSBkcmFmdCBcdTIwMTQgZHJhZnQgb25seSBzYXlzIFwiY29udGFjdGVkIGZvciBjb21tZW50XCIpJyxcbiAgICAgICAgZnVsbFRyYW5zY3JpcHQ6XG4gICAgICAgICAgJ1wiV2Ugc2VsZi1yZXBvcnRlZCBhIGJpbGxpbmcgc29mdHdhcmUgZXJyb3IgdG8gc3RhdGUgcmVndWxhdG9ycyB5ZXN0ZXJkYXkgYW5kIGF1dG9tYXRpYyByZWZ1bmRzIGZvciBhbGwgMTQwIGFmZmVjdGVkIHBhdGllbnRzIGFyZSBhbHJlYWR5IGJlaW5nIHByb2Nlc3NlZC5cIicsXG4gICAgICAgIGlzT3V0T2ZDb250ZXh0OiB0cnVlLFxuICAgICAgICBjb250ZXh0SXNzdWVSZWFzb246ICdGYWlyIGF0dHJpYnV0aW9uIG1pc3Npbmc6IHRoZSBjbGluaWMgYWxyZWFkeSByZXNwb25kZWQgb24gdGhlIHJlY29yZCBleHBsYWluaW5nIGF1dG9tYXRpYyByZWZ1bmRzLicsXG4gICAgICAgIGZpeGVkUXVvdGU6ICdDbGluaWMgc3Bva2VzcGVyc29uIEhhbm5haCBQYXJrIHN0YXRlZCByZWZ1bmRzIGZvciBhbGwgMTQwIGludm9pY2VzIGFyZSBhbHJlYWR5IHVuZGVyd2F5LicsXG4gICAgICAgIGluc3BlY3RlZDogZmFsc2UsXG4gICAgICAgIGNvbnRleHRSZXN0b3JlZDogZmFsc2UsXG4gICAgICB9LFxuICAgICAgaWRlYWxEZWNpc2lvbjogJ3B1Ymxpc2gnLFxuICAgICAgcml2YWxTcGVlZFBlclNlYzogMi4zLFxuICAgICAgcml2YWxIZWFkbGluZTogJ0ZMQVNIV0lSRTogQkVBQ09OIEhJTEwgQ0xJTklDIENBVUdIVCBJTiBCSUxMSU5HIFNDQU5EQUwhJyxcbiAgICAgIHJpdmFsR2V0c0J1cm5lZDogZmFsc2UsXG4gICAgICBjbGVhbkhlYWRsaW5lOiAnSEFSQk9SIExFREdFUjogU1RBVEUgQVVESVQgQ0lURVMgMTQwIERVUExJQ0FURSBCSUxMUyBBVCBCRUFDT04gSElMTCBDTElOSUM7IFJFRlVORFMgVU5ERVJXQVkuJyxcbiAgICAgIHJldHJhY3Rpb25IZWFkbGluZTogJ0NPUlJFQ1RJT046IEhBUkJPUiBMRURHRVIgVVBEQVRFUyBCRUFDT04gSElMTCBTVE9SWSBXSVRIIENMSU5JQyBSRVNQT05TRSBBTkQgQVVESVQgRkFDVFMuJyxcbiAgICAgIGRlc2tOb3RlOlxuICAgICAgICAnU2luZ2xlIGFub255bW91cyB3aGlzdGxlYmxvd2VyICsgbG9hZGVkIGxhbmd1YWdlICsgb21pdHRlZCBvbi1yZWNvcmQgcmVzcG9uc2UgaW4gdGhlIGF1ZGlvIGNsaXAuIENvcnJvYm9yYXRlLCBlZGl0IHRoZSBiaWFzLCBhbmQgcmVzdG9yZSBmYWlyIGF0dHJpYnV0aW9uIScsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ2Nhc2VfZmVycnknLFxuICAgICAgd2lyZUNvZGU6ICdXSVJFLTE0NTAnLFxuICAgICAgcmVjZWl2ZWRUaW1lOiAnMDI6NTAgUE0nLFxuICAgICAgZGlzdHJpY3Q6ICdIYXJib3IgQ2hhbm5lbCcsXG4gICAgICB1cmdlbmN5OiAnQlJFQUtJTkcnLFxuICAgICAgaGVhZGxpbmU6ICdIYXJib3IgRmVycnkgQ29udGFjdHMgQ2FyZ28gQmFyZ2UgaW4gRGVuc2UgQWZ0ZXJub29uIEZvZycsXG4gICAgICBib2R5U2VnbWVudHM6IFtcbiAgICAgICAgJ0VtZXJnZW5jeSB2ZXNzZWxzIHJlc3BvbmRlZCB0byBIYXJib3IgQ2hhbm5lbCBidW95IDcgYWZ0ZXIgdGhlIGNvbW11dGVyIGZlcnJ5IE0vViBCYXlydW5uZXIgbWFkZSBjb250YWN0IHdpdGggYSBtb29yZWQgY2FyZ28gYmFyZ2UgaW4gbG93IHZpc2liaWxpdHkuIEluaXRpYWwgc2Nhbm5lciBjaGF0dGVyIGNsYWltZWQgJyxcbiAgICAgICAgeyBwaHJhc2VJZDogJ2ZlX3AxJyB9LFxuICAgICAgICAnLCBwcm9tcHRpbmcgdGVtcG9yYXJ5IHN1c3BlbnNpb24gb2YgUGllciA0IGRlcGFydHVyZXMuJyxcbiAgICAgIF0sXG4gICAgICBwaHJhc2VzOiBbXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ2ZlX3AxJyxcbiAgICAgICAgICBvcmlnaW5hbDogJ2RvemVucyB3ZXJlIGZlYXJlZCBpbmp1cmVkIGluIGEgZmllcnkgaGFyYm9yIGNvbGxpc2lvbicsXG4gICAgICAgICAgbmV1dHJhbDogJ3RoZSB2ZXNzZWwgc3VzdGFpbmVkIGEgbWlub3IgbG93LXNwZWVkIGh1bGwgc2NyYXBlIHdpdGggemVybyBpbmp1cmllcyByZXBvcnRlZCcsXG4gICAgICAgICAgaXNzdWVUeXBlOiAnc2Vuc2F0aW9uYWxpemVkJyxcbiAgICAgICAgICByZWFzb246ICdVbnZlcmlmaWVkIHNjYW5uZXIgc2Vuc2F0aW9uYWxpc206IGNvbmZpcm0gYWN0dWFsIGNhc3VhbHRpZXMgYW5kIGRhbWFnZSBiZWZvcmUgcHVibGlzaGluZy4nLFxuICAgICAgICAgIGZpeGVkOiBmYWxzZSxcbiAgICAgICAgfSxcbiAgICAgIF0sXG4gICAgICBpbml0aWFsU291cmNlczogW1xuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdzcmNfZjEnLFxuICAgICAgICAgIG5hbWU6ICdVbmNvbmZpcm1lZCBNYXJpbmUgUmFkaW8gSW50ZXJjZXB0JyxcbiAgICAgICAgICByb2xlOiAnVkhGIENoYW5uZWwgMTYgU2Nhbm5lcicsXG4gICAgICAgICAgc3RhdHVzOiAnYW5vbnltb3VzJyxcbiAgICAgICAgICBpbmRlcGVuZGVudDogdHJ1ZSxcbiAgICAgICAgICBzdW1tYXJ5OiAnR2FyYmxlZCBkaXN0cmVzcyBjaGVjayBuZWFyIEJ1b3kgNzsgbm8gY2FzdWFsdHkgY291bnQgY29uZmlybWVkLicsXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgICAgbmVlZHNDb3Jyb2JvcmF0aW9uOiB0cnVlLFxuICAgICAgY29ycm9ib3JhdGlvblJlc3VsdDoge1xuICAgICAgICBzdWNjZXNzOiB0cnVlLFxuICAgICAgICBjb3N0U2Vjb25kczogNixcbiAgICAgICAgbm90ZTogJ0NvYXN0IEd1YXJkIFNlY3RvciBIYXJib3IgJiBGZXJyeSBDYXB0YWluIExpbiBjb25maXJtZWQgb24gdGhlIHJlY29yZDogbG93LXNwZWVkIGZlbmRlciBzY3JhcGUgaW4gZm9nLCB6ZXJvIGluanVyaWVzLCBubyBmaXJlLCBhbGwgNjggcGFzc2VuZ2VycyBkb2NrZWQgc2FmZWx5LicsXG4gICAgICAgIG5ld1NvdXJjZToge1xuICAgICAgICAgIGlkOiAnc3JjX2YyJyxcbiAgICAgICAgICBuYW1lOiAnTHQuIERldm9uIEJyb29rcyAmIENhcHQuIExpbicsXG4gICAgICAgICAgcm9sZTogJ0NvYXN0IEd1YXJkIFB1YmxpYyBBZmZhaXJzIChPbi1SZWNvcmQpJyxcbiAgICAgICAgICBzdGF0dXM6ICdvbi1yZWNvcmQnLFxuICAgICAgICAgIGluZGVwZW5kZW50OiB0cnVlLFxuICAgICAgICAgIHN1bW1hcnk6ICdDb25maXJtZWQgbWlub3IgaHVsbCBzY3JhcGUgYXQgMyBrbm90cywgbm8gZmlyZSwgemVybyBpbmp1cmllcywgcGFzc2VuZ2VycyBkaXNlbWJhcmtlZCBhdCBQaWVyIDQuJyxcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgICBwaG90bzoge1xuICAgICAgICBpbWFnZVBhdGg6ICdhc3NldHMvcGhvdG9zL3Bob3RvX2ZlcnJ5LmpwZycsXG4gICAgICAgIGNhcHRpb246ICdTdWJtaXR0ZWQgdmlyYWwgaW1hZ2U6IFwiSGFyYm9yIGZlcnJ5IGFibGF6ZSBhZnRlciBjcmFzaCFcIicsXG4gICAgICAgIGV4aWY6IHtcbiAgICAgICAgICB0aW1lc3RhbXA6ICdBVUcgMDIsIDIwMjEgXHUyMDE0IDEwOjQ0IFBNJyxcbiAgICAgICAgICBsb2NhdGlvbjogJ091dGVyIEJyZWFrd2F0ZXIgXHUyMDE0IE1hcml0aW1lIEZpcmUgRHJpbGwnLFxuICAgICAgICAgIGxpZ2h0aW5nOiAnTmlnaHR0aW1lIHNwb3RsaWdodHMgJiBvcmFuZ2UgZHJpbGwgZmxhcmVzJyxcbiAgICAgICAgICBzb3VyY2VUYWc6ICdBcmNoaXZlIFN0b2NrIC8gVmlyYWwgUmVwb3N0JyxcbiAgICAgICAgfSxcbiAgICAgICAgaXNNYW5pcHVsYXRlZE9yUmVjeWNsZWQ6IHRydWUsXG4gICAgICAgIG1pc21hdGNoUmVhc29uOiAnMjAyMSBuaWdodHRpbWUgZmlyZS1kcmlsbCBhcmNoaXZlIHBob3RvISBUb2RheVxcJ3MgaW5jaWRlbnQgaGFwcGVuZWQgYXQgMjo1MCBQTSBpbiBmb2cgd2l0aCBubyBmaXJlLicsXG4gICAgICAgIGluc3BlY3RlZDogZmFsc2UsXG4gICAgICAgIGZsYWdnZWRSZW1vdmVkOiBmYWxzZSxcbiAgICAgIH0sXG4gICAgICBpZGVhbERlY2lzaW9uOiAncHVibGlzaCcsXG4gICAgICByaXZhbFNwZWVkUGVyU2VjOiAyLjgsXG4gICAgICByaXZhbEhlYWRsaW5lOiAnRkxBU0hXSVJFIEJSRUFLSU5HOiBIQVJCT1IgRkVSUlkgSU5GRVJOTyEgRE9aRU5TIEZFQVJFRCBIVVJUIScsXG4gICAgICByaXZhbEdldHNCdXJuZWQ6IHRydWUsXG4gICAgICBjbGVhbkhlYWRsaW5lOiAnSEFSQk9SIExFREdFUjogTS9WIEJBWVJVTk5FUiBTQ1JBUEVTIEJBUkdFIElOIEZPRzsgQ09BU1QgR1VBUkQgQ09ORklSTVMgWkVSTyBJTkpVUklFUy4nLFxuICAgICAgcmV0cmFjdGlvbkhlYWRsaW5lOiAnQ09SUkVDVElPTjogSEFSQk9SIExFREdFUiBSRVRSQUNUUyBFUlJPTkVPVVMgRklSRSBQSE9UTyBBTkQgSU5KVVJZIFJFUE9SVC4nLFxuICAgICAgZGVza05vdGU6XG4gICAgICAgICdGaW5hbCB3aXJlIG9mIHRoZSBzaGlmdCEgU2Nhbm5lciBjaGF0dGVyICsgdmlyYWwgcGhvdG8gYXQgbmlnaHQgdnMuIDI6NTAgUE0gZm9nLiBDb3Jyb2JvcmF0ZSB3aXRoIENvYXN0IEd1YXJkLCBlZGl0IHRoZSBzZW5zYXRpb25hbGlzbSwgYW5kIHN0cmlwIHRoZSBmYWtlIHBob3RvIScsXG4gICAgfSxcbiAgXTtcbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IEFNQklFTlRfVElDS0VSX0lURU1TLCBjcmVhdGVTaGlmdENhc2VzIH0gZnJvbSAnLi9jYXNlcyc7XG5pbXBvcnQgdHlwZSB7XG4gIEFjdGl2ZUNhc2VTdGF0ZSxcbiAgQ2FzZU91dGNvbWUsXG4gIENoZWNrbGlzdFN0YXRlLFxuICBHYW1lU2NyZWVuLFxuICBHYW1lU25hcHNob3QsXG4gIFNhdmVEYXRhLFxuICBTdG9yeUNhc2UsXG4gIFRpY2tlckl0ZW0sXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVFdmVudHMge1xuICBzdGF0ZUNoYW5nZTogKCkgPT4gdm9pZDtcbiAgY2FzZUxvYWRlZDogKGFjdGl2ZTogQWN0aXZlQ2FzZVN0YXRlKSA9PiB2b2lkO1xuICBjb3Jyb2JvcmF0aW9uVXBkYXRlOiAoc3VjY2VzczogYm9vbGVhbiwgbm90ZTogc3RyaW5nKSA9PiB2b2lkO1xuICByaXZhbFNjb29wOiAoaGVhZGxpbmU6IHN0cmluZywgYnVybmVkOiBib29sZWFuKSA9PiB2b2lkO1xuICB2ZXJkaWN0UmVhZHk6IChvdXRjb21lOiBDYXNlT3V0Y29tZSkgPT4gdm9pZDtcbiAgc2hpZnRFbmRlZDogKG91dGNvbWVzOiBDYXNlT3V0Y29tZVtdLCBmaW5hbFRydXN0OiBudW1iZXIsIGdyYWRlOiBzdHJpbmcpID0+IHZvaWQ7XG4gIHRpY2tlckFkZGVkOiAoaXRlbTogVGlja2VySXRlbSkgPT4gdm9pZDtcbiAgZnhQb3B1cDogKHRleHQ6IHN0cmluZywgY29sb3I6IHN0cmluZykgPT4gdm9pZDtcbn1cblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgYmVzdFRydXN0OiAwLFxuICBiZXN0R3JhZGU6ICdcdTIwMTQnLFxuICBzaGlmdHNDb21wbGV0ZWQ6IDAsXG4gIHRvdGFsQ2xlYW5SZXBvcnRzOiAwLFxufTtcblxuY29uc3QgSU5JVElBTF9UUlVTVCA9IDc1O1xuY29uc3QgU0hJRlRfRFVSQVRJT05fU0VDT05EUyA9IDI0MDsgLy8gNDowMCBuZXdzcm9vbSBkZWFkbGluZVxuXG5leHBvcnQgY2xhc3MgVmVyaWZpY2F0aW9uRGVza0dhbWUgZXh0ZW5kcyBFdmVudEVtaXR0ZXI8R2FtZUV2ZW50cz4ge1xuICBwdWJsaWMgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHVibGljIHB1YmxpY1RydXN0ID0gSU5JVElBTF9UUlVTVDtcbiAgcHVibGljIHNoaWZ0VGltZVJlbWFpbmluZyA9IFNISUZUX0RVUkFUSU9OX1NFQ09ORFM7XG4gIHB1YmxpYyBjYXNlczogU3RvcnlDYXNlW10gPSBbXTtcbiAgcHVibGljIGNhc2VJbmRleCA9IDA7XG4gIHB1YmxpYyBhY3RpdmVDYXNlOiBBY3RpdmVDYXNlU3RhdGUgfCBudWxsID0gbnVsbDtcbiAgcHVibGljIG91dGNvbWVzOiBDYXNlT3V0Y29tZVtdID0gW107XG4gIHB1YmxpYyBsYXN0T3V0Y29tZTogQ2FzZU91dGNvbWUgfCBudWxsID0gbnVsbDtcbiAgcHVibGljIHRpY2tlcjogVGlja2VySXRlbVtdID0gW107XG4gIHB1YmxpYyBzYXZlRGF0YTogU2F2ZURhdGEgPSB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuICBwdWJsaWMgcGF1c2VkID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSB0aWNrZXJTZXEgPSAxO1xuICBwcml2YXRlIGFtYmllbnRUaWNrZXJUaW1lciA9IDA7XG4gIHByaXZhdGUgYW1iaWVudElkeCA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoKTtcbiAgICB0aGlzLnNlZWRBbWJpZW50VGlja2VyKCk7XG4gICAgdm9pZCB0aGlzLmh5ZHJhdGVTYXZlKCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVTYXZlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRoaXMuc2F2ZURhdGEgPSBhd2FpdCBsb2FkU3RhdGU8U2F2ZURhdGE+KCd2ZXJpZmljYXRpb25fZGVza19zYXZlX3YxJywgeyAuLi5ERUZBVUxUX1NBVkUgfSk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZScpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZWVkQW1iaWVudFRpY2tlcigpOiB2b2lkIHtcbiAgICB0aGlzLnRpY2tlciA9IFtdO1xuICAgIGZvciAoY29uc3QgaXRlbSBvZiBBTUJJRU5UX1RJQ0tFUl9JVEVNUy5zbGljZSgwLCAzKSkge1xuICAgICAgdGhpcy50aWNrZXIucHVzaCh7IGlkOiB0aGlzLnRpY2tlclNlcSsrLCB0YWc6IGl0ZW0udGFnLCB0ZXh0OiBpdGVtLnRleHQgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHB1c2hUaWNrZXIodGFnOiBUaWNrZXJJdGVtWyd0YWcnXSwgdGV4dDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgaXRlbTogVGlja2VySXRlbSA9IHsgaWQ6IHRoaXMudGlja2VyU2VxKyssIHRhZywgdGV4dCB9O1xuICAgIHRoaXMudGlja2VyLnVuc2hpZnQoaXRlbSk7XG4gICAgaWYgKHRoaXMudGlja2VyLmxlbmd0aCA+IDEwKSB0aGlzLnRpY2tlci5wb3AoKTtcbiAgICB0aGlzLmVtaXQoJ3RpY2tlckFkZGVkJywgaXRlbSk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRTaGlmdCgpOiB2b2lkIHtcbiAgICB0aGlzLmNhc2VzID0gY3JlYXRlU2hpZnRDYXNlcygpO1xuICAgIHRoaXMuY2FzZUluZGV4ID0gMDtcbiAgICB0aGlzLnB1YmxpY1RydXN0ID0gSU5JVElBTF9UUlVTVDtcbiAgICB0aGlzLnNoaWZ0VGltZVJlbWFpbmluZyA9IFNISUZUX0RVUkFUSU9OX1NFQ09ORFM7XG4gICAgdGhpcy5vdXRjb21lcyA9IFtdO1xuICAgIHRoaXMubGFzdE91dGNvbWUgPSBudWxsO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zZWVkQW1iaWVudFRpY2tlcigpO1xuICAgIHRoaXMucHVzaFRpY2tlcignTElWRScsICdNT1JOSU5HIFNISUZUIExJVkUgQVQgVEhFIEhBUkJPUiBMRURHRVIgQ0lUWSBERVNLIFx1MjAxNCBERUFETElORSBDTE9DSyBTVEFSVEVELicpO1xuICAgIHRoaXMubG9hZENhc2UoMCk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZScpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkQ2FzZShpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgYyA9IHRoaXMuY2FzZXNbaW5kZXhdO1xuICAgIGlmICghYykge1xuICAgICAgdGhpcy5maW5pc2hTaGlmdCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLmNhc2VJbmRleCA9IGluZGV4O1xuICAgIGNvbnN0IGFjdGl2ZTogQWN0aXZlQ2FzZVN0YXRlID0ge1xuICAgICAgY2FzZURhdGE6IGMsXG4gICAgICBzb3VyY2VzOiBjLmluaXRpYWxTb3VyY2VzLm1hcCgocykgPT4gKHsgLi4ucyB9KSksXG4gICAgICBwaHJhc2VzOiBjLnBocmFzZXMubWFwKChwKSA9PiAoeyAuLi5wIH0pKSxcbiAgICAgIHBob3RvOiB7IC4uLmMucGhvdG8sIGV4aWY6IHsgLi4uYy5waG90by5leGlmIH0gfSxcbiAgICAgIGF1ZGlvQ2xpcDogYy5hdWRpb0NsaXAgPyB7IC4uLmMuYXVkaW9DbGlwIH0gOiB1bmRlZmluZWQsXG4gICAgICBjb3Jyb2JvcmF0aW9uUmVxdWVzdGVkOiBmYWxzZSxcbiAgICAgIGNvcnJvYm9yYXRpb25QZW5kaW5nVGltZXI6IDAsXG4gICAgICBjb3Jyb2JvcmF0aW9uUmVzb2x2ZWQ6ICFjLm5lZWRzQ29ycm9ib3JhdGlvbixcbiAgICAgIGNvcnJvYm9yYXRpb25GYWlsZWQ6IGZhbHNlLFxuICAgICAgY29ycm9ib3JhdGlvbk5vdGU6IG51bGwsXG4gICAgICBjaGVja2xpc3Q6IHtcbiAgICAgICAgYXR0cmlidXRpb246IGZhbHNlLFxuICAgICAgICBjb3Jyb2JvcmF0aW9uOiBmYWxzZSxcbiAgICAgICAgcGhvdG9WZXJpZmllZDogZmFsc2UsXG4gICAgICAgIG5ldXRyYWxMYW5ndWFnZTogZmFsc2UsXG4gICAgICB9LFxuICAgICAgcml2YWxQcm9ncmVzczogMCxcbiAgICAgIHJpdmFsU2Nvb3BlZDogZmFsc2UsXG4gICAgICBlbGFwc2VkT25DYXNlOiAwLFxuICAgIH07XG4gICAgdGhpcy5yZWNvbXB1dGVDaGVja2xpc3QoYWN0aXZlKTtcbiAgICB0aGlzLmFjdGl2ZUNhc2UgPSBhY3RpdmU7XG4gICAgdGhpcy5lbWl0KCdjYXNlTG9hZGVkJywgYWN0aXZlKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlJyk7XG4gIH1cblxuICBwdWJsaWMgcmVjb21wdXRlQ2hlY2tsaXN0KGFjdGl2ZTogQWN0aXZlQ2FzZVN0YXRlID0gdGhpcy5hY3RpdmVDYXNlISk6IENoZWNrbGlzdFN0YXRlIHtcbiAgICBpZiAoIWFjdGl2ZSkge1xuICAgICAgcmV0dXJuIHsgYXR0cmlidXRpb246IGZhbHNlLCBjb3Jyb2JvcmF0aW9uOiBmYWxzZSwgcGhvdG9WZXJpZmllZDogZmFsc2UsIG5ldXRyYWxMYW5ndWFnZTogZmFsc2UgfTtcbiAgICB9XG4gICAgY29uc3QgaGFzVW5hdHRyaWJ1dGVkUGhyYXNlID0gYWN0aXZlLnBocmFzZXMuc29tZSgocCkgPT4gIXAuZml4ZWQgJiYgcC5pc3N1ZVR5cGUgPT09ICd1bmF0dHJpYnV0ZWQnKTtcbiAgICBjb25zdCBhdWRpb0NvbnRleHRNaXNzaW5nID0gQm9vbGVhbihcbiAgICAgIGFjdGl2ZS5hdWRpb0NsaXAgJiYgYWN0aXZlLmF1ZGlvQ2xpcC5pc091dE9mQ29udGV4dCAmJiAhYWN0aXZlLmF1ZGlvQ2xpcC5jb250ZXh0UmVzdG9yZWQsXG4gICAgKTtcbiAgICBjb25zdCBoYXNOYW1lZE9yT2ZmaWNpYWxTb3VyY2UgPSBhY3RpdmUuc291cmNlcy5zb21lKFxuICAgICAgKHMpID0+IHMuc3RhdHVzID09PSAnb24tcmVjb3JkJyB8fCBzLnN0YXR1cyA9PT0gJ29mZmljaWFsLWRvYycsXG4gICAgKTtcblxuICAgIGNvbnN0IGluZGVwZW5kZW50Q291bnQgPSBhY3RpdmUuc291cmNlcy5maWx0ZXIoKHMpID0+IHMuaW5kZXBlbmRlbnQpLmxlbmd0aDtcbiAgICBjb25zdCBjb3Jyb2JvcmF0aW9uT2sgPVxuICAgICAgIWFjdGl2ZS5jb3Jyb2JvcmF0aW9uRmFpbGVkICYmXG4gICAgICAoIWFjdGl2ZS5jYXNlRGF0YS5uZWVkc0NvcnJvYm9yYXRpb24gfHwgKGFjdGl2ZS5jb3Jyb2JvcmF0aW9uUmVzb2x2ZWQgJiYgaW5kZXBlbmRlbnRDb3VudCA+PSAyKSk7XG5cbiAgICBjb25zdCBwaG90b09rID0gYWN0aXZlLnBob3RvLmlzTWFuaXB1bGF0ZWRPclJlY3ljbGVkXG4gICAgICA/IGFjdGl2ZS5waG90by5mbGFnZ2VkUmVtb3ZlZFxuICAgICAgOiBhY3RpdmUucGhvdG8uaW5zcGVjdGVkO1xuXG4gICAgY29uc3QgbmV1dHJhbE9rID0gYWN0aXZlLnBocmFzZXMuZXZlcnkoKHApID0+IHAuZml4ZWQgfHwgcC5pc3N1ZVR5cGUgPT09ICd1bmF0dHJpYnV0ZWQnKTtcblxuICAgIGFjdGl2ZS5jaGVja2xpc3QgPSB7XG4gICAgICBhdHRyaWJ1dGlvbjogaGFzTmFtZWRPck9mZmljaWFsU291cmNlICYmICFoYXNVbmF0dHJpYnV0ZWRQaHJhc2UgJiYgIWF1ZGlvQ29udGV4dE1pc3NpbmcsXG4gICAgICBjb3Jyb2JvcmF0aW9uOiBjb3Jyb2JvcmF0aW9uT2ssXG4gICAgICBwaG90b1ZlcmlmaWVkOiBwaG90b09rLFxuICAgICAgbmV1dHJhbExhbmd1YWdlOiBuZXV0cmFsT2ssXG4gICAgfTtcbiAgICByZXR1cm4gYWN0aXZlLmNoZWNrbGlzdDtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVFZGl0UGhyYXNlKHBocmFzZUlkOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCAhdGhpcy5hY3RpdmVDYXNlKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgcCA9IHRoaXMuYWN0aXZlQ2FzZS5waHJhc2VzLmZpbmQoKGl0ZW0pID0+IGl0ZW0uaWQgPT09IHBocmFzZUlkKTtcbiAgICBpZiAoIXAgfHwgcC5maXhlZCkgcmV0dXJuIGZhbHNlO1xuICAgIHAuZml4ZWQgPSB0cnVlO1xuICAgIHRoaXMucmVjb21wdXRlQ2hlY2tsaXN0KHRoaXMuYWN0aXZlQ2FzZSk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZScpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIGluc3BlY3RQaG90b0V4aWYoKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgIXRoaXMuYWN0aXZlQ2FzZSkgcmV0dXJuIGZhbHNlO1xuICAgIGlmICghdGhpcy5hY3RpdmVDYXNlLnBob3RvLmluc3BlY3RlZCkge1xuICAgICAgdGhpcy5hY3RpdmVDYXNlLnBob3RvLmluc3BlY3RlZCA9IHRydWU7XG4gICAgICB0aGlzLnJlY29tcHV0ZUNoZWNrbGlzdCh0aGlzLmFjdGl2ZUNhc2UpO1xuICAgICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZScpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVGbGFnUGhvdG8oKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgIXRoaXMuYWN0aXZlQ2FzZSkgcmV0dXJuIGZhbHNlO1xuICAgIHRoaXMuYWN0aXZlQ2FzZS5waG90by5pbnNwZWN0ZWQgPSB0cnVlO1xuICAgIHRoaXMuYWN0aXZlQ2FzZS5waG90by5mbGFnZ2VkUmVtb3ZlZCA9ICF0aGlzLmFjdGl2ZUNhc2UucGhvdG8uZmxhZ2dlZFJlbW92ZWQ7XG4gICAgdGhpcy5yZWNvbXB1dGVDaGVja2xpc3QodGhpcy5hY3RpdmVDYXNlKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlJyk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgaW5zcGVjdEF1ZGlvQ2xpcCgpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCAhdGhpcy5hY3RpdmVDYXNlPy5hdWRpb0NsaXApIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLmFjdGl2ZUNhc2UuYXVkaW9DbGlwLmluc3BlY3RlZCA9IHRydWU7XG4gICAgdGhpcy5yZWNvbXB1dGVDaGVja2xpc3QodGhpcy5hY3RpdmVDYXNlKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlJyk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgcmVzdG9yZUF1ZGlvQ29udGV4dCgpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCAhdGhpcy5hY3RpdmVDYXNlPy5hdWRpb0NsaXApIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBjbGlwID0gdGhpcy5hY3RpdmVDYXNlLmF1ZGlvQ2xpcDtcbiAgICBjbGlwLmluc3BlY3RlZCA9IHRydWU7XG4gICAgaWYgKGNsaXAuaXNPdXRPZkNvbnRleHQgJiYgIWNsaXAuY29udGV4dFJlc3RvcmVkKSB7XG4gICAgICBjbGlwLmNvbnRleHRSZXN0b3JlZCA9IHRydWU7XG4gICAgICAvLyBBbHNvIGF1dG8tZml4IGFueSBwaHJhc2UgdGllZCB0byBhbiBvdXQtb2YtY29udGV4dCBxdW90ZSBpZiBwcmVzZW50XG4gICAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5hY3RpdmVDYXNlLnBocmFzZXMpIHtcbiAgICAgICAgaWYgKHAuaWQgPT09ICd0cl9wMScpIHAuZml4ZWQgPSB0cnVlO1xuICAgICAgfVxuICAgICAgdGhpcy5yZWNvbXB1dGVDaGVja2xpc3QodGhpcy5hY3RpdmVDYXNlKTtcbiAgICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2UnKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cblxuICAvKiogSE9MRCAvIENPUlJPQk9SQVRFIGFjdGlvbjogY29zdHMgZGVhZGxpbmUgdGltZSBhbmQgcmVxdWVzdHMgaW5kZXBlbmRlbnQgY29uZmlybWF0aW9uICovXG4gIHB1YmxpYyByZXF1ZXN0Q29ycm9ib3JhdGlvbigpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCAhdGhpcy5hY3RpdmVDYXNlKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgYWMgPSB0aGlzLmFjdGl2ZUNhc2U7XG4gICAgaWYgKGFjLmNvcnJvYm9yYXRpb25SZXF1ZXN0ZWQpIHJldHVybiBmYWxzZTtcblxuICAgIGFjLmNvcnJvYm9yYXRpb25SZXF1ZXN0ZWQgPSB0cnVlO1xuICAgIGNvbnN0IGNvc3QgPSBhYy5jYXNlRGF0YS5jb3Jyb2JvcmF0aW9uUmVzdWx0LmNvc3RTZWNvbmRzO1xuICAgIC8vIERlZHVjdCBkZWFkbGluZSB0aW1lIGltbWVkaWF0ZWx5IGFuZCBydW4gYSBjcmlzcCAxLjRzIHZlcmlmaWNhdGlvbiBjYWxsb3V0IHRpbWVyXG4gICAgdGhpcy5zaGlmdFRpbWVSZW1haW5pbmcgPSBNYXRoLm1heCgwLCB0aGlzLnNoaWZ0VGltZVJlbWFpbmluZyAtIGNvc3QpO1xuICAgIGFjLnJpdmFsUHJvZ3Jlc3MgPSBNYXRoLm1pbigxMDAsIGFjLnJpdmFsUHJvZ3Jlc3MgKyBjb3N0ICogYWMuY2FzZURhdGEucml2YWxTcGVlZFBlclNlYyAqIDAuNzUpO1xuICAgIGFjLmNvcnJvYm9yYXRpb25QZW5kaW5nVGltZXIgPSAxLjM1O1xuICAgIHRoaXMuZW1pdCgnZnhQb3B1cCcsIGAtJHtjb3N0fXMgQ0hFQ0tJTkcgU09VUkNFU2AsICcjZmJiZjI0Jyk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZScpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSByZXNvbHZlQ29ycm9ib3JhdGlvbihhYzogQWN0aXZlQ2FzZVN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgcmVzID0gYWMuY2FzZURhdGEuY29ycm9ib3JhdGlvblJlc3VsdDtcbiAgICBhYy5jb3Jyb2JvcmF0aW9uUGVuZGluZ1RpbWVyID0gMDtcbiAgICBhYy5jb3Jyb2JvcmF0aW9uTm90ZSA9IHJlcy5ub3RlO1xuICAgIGlmIChyZXMuc3VjY2Vzcykge1xuICAgICAgYWMuY29ycm9ib3JhdGlvblJlc29sdmVkID0gdHJ1ZTtcbiAgICAgIGlmIChyZXMubmV3U291cmNlICYmICFhYy5zb3VyY2VzLnNvbWUoKHMpID0+IHMuaWQgPT09IHJlcy5uZXdTb3VyY2UhLmlkKSkge1xuICAgICAgICBhYy5zb3VyY2VzLnB1c2goeyAuLi5yZXMubmV3U291cmNlIH0pO1xuICAgICAgfVxuICAgICAgdGhpcy5wdXNoVGlja2VyKCdMSVZFJywgYERFU0sgVVBEQVRFOiAke3Jlcy5ub3RlLnRvVXBwZXJDYXNlKCl9YCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGFjLmNvcnJvYm9yYXRpb25GYWlsZWQgPSB0cnVlO1xuICAgICAgYWMuY29ycm9ib3JhdGlvblJlc29sdmVkID0gZmFsc2U7XG4gICAgICB0aGlzLnB1c2hUaWNrZXIoJ0FMRVJUJywgYENPUlJPQk9SQVRJT04gRkFJTEVEIE9OICR7YWMuY2FzZURhdGEud2lyZUNvZGV9OiBOTyBJTkRFUEVOREVOVCBDT05GSVJNQVRJT04uYCk7XG4gICAgfVxuICAgIHRoaXMucmVjb21wdXRlQ2hlY2tsaXN0KGFjKTtcbiAgICB0aGlzLmVtaXQoJ2NvcnJvYm9yYXRpb25VcGRhdGUnLCByZXMuc3VjY2VzcywgcmVzLm5vdGUpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2UnKTtcbiAgfVxuXG4gIHB1YmxpYyBzdWJtaXREZWNpc2lvbihkZWNpc2lvbjogJ3B1Ymxpc2gnIHwgJ2tpbGwnKTogQ2FzZU91dGNvbWUgfCBudWxsIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCAhdGhpcy5hY3RpdmVDYXNlKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBhYyA9IHRoaXMuYWN0aXZlQ2FzZTtcbiAgICAvLyBJZiBjb3Jyb2JvcmF0aW9uIHdhcyBzdGlsbCB0aWNraW5nLCByZXNvbHZlIGl0IGNsZWFubHkgZmlyc3RcbiAgICBpZiAoYWMuY29ycm9ib3JhdGlvblBlbmRpbmdUaW1lciA+IDApIHtcbiAgICAgIHRoaXMucmVzb2x2ZUNvcnJvYm9yYXRpb24oYWMpO1xuICAgIH1cblxuICAgIGNvbnN0IGMgPSBhYy5jYXNlRGF0YTtcbiAgICBjb25zdCBiZWF0Uml2YWwgPSAhYWMucml2YWxTY29vcGVkO1xuICAgIGNvbnN0IGlzc3Vlc0NhdWdodDogc3RyaW5nW10gPSBbXTtcbiAgICBjb25zdCBpc3N1ZXNNaXNzZWQ6IHN0cmluZ1tdID0gW107XG4gICAgbGV0IHRydXN0RGVsdGEgPSAwO1xuICAgIGxldCBncmFkZTogQ2FzZU91dGNvbWVbJ2dyYWRlJ10gPSAnQ0xFQU4nO1xuICAgIGxldCBzdW1tYXJ5ID0gJyc7XG5cbiAgICBpZiAoZGVjaXNpb24gPT09ICdwdWJsaXNoJykge1xuICAgICAgLy8gQ2hlY2sgZXZlcnkgc2luZ2xlIHZlcmlmaWNhdGlvbiByZXF1aXJlbWVudFxuICAgICAgaWYgKGMuaWRlYWxEZWNpc2lvbiA9PT0gJ2tpbGwnKSB7XG4gICAgICAgIC8vIFB1Ymxpc2hlZCBhbiB1bnZlcmlmaWVkL2ZhYnJpY2F0ZWQgcnVtb3IhXG4gICAgICAgIGlzc3Vlc01pc3NlZC5wdXNoKCdQdWJsaXNoZWQgYW4gdW5jb3Jyb2JvcmF0ZWQgYW5vbnltb3VzIHJ1bW9yIHRoYXQgZmFpbGVkIHZlcmlmaWNhdGlvbi4nKTtcbiAgICAgICAgaWYgKGFjLmF1ZGlvQ2xpcD8uaXNPdXRPZkNvbnRleHQgJiYgIWFjLmF1ZGlvQ2xpcC5jb250ZXh0UmVzdG9yZWQpIHtcbiAgICAgICAgICBpc3N1ZXNNaXNzZWQucHVzaCgnUXVvdGVkIGFuIG91dC1vZi1jb250ZXh0IGF1ZGlvIGNsaXAuJyk7XG4gICAgICAgIH1cbiAgICAgICAgdHJ1c3REZWx0YSA9IC0yMjtcbiAgICAgICAgZ3JhZGUgPSAnRkxBV0VEJztcbiAgICAgICAgc3VtbWFyeSA9XG4gICAgICAgICAgJ1JldHJhY3Rpb24gcmVxdWlyZWQhIFRoZSBhbm9ueW1vdXMgdGlwIHdhcyBiYXNlbGVzcyBhbmQgdGhlIGF1ZGlvIHF1b3RlIHdhcyB0YWtlbiBvdXQgb2YgY29udGV4dC4gU2luZ2xlLXNvdXJjZSBydW1vcnMgbXVzdCBiZSBraWxsZWQgd2hlbiBjb3Jyb2JvcmF0aW9uIGZhaWxzLic7XG4gICAgICAgIHRoaXMucHVzaFRpY2tlcignQ09SUkVDVElPTicsIGMucmV0cmFjdGlvbkhlYWRsaW5lKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFN0b3J5IGlzIHB1Ymxpc2hhYmxlIGlmIGlzc3VlcyBhcmUgY2xlYW5lZCB1cFxuICAgICAgICBmb3IgKGNvbnN0IHAgb2YgYWMucGhyYXNlcykge1xuICAgICAgICAgIGlmIChwLmZpeGVkKSB7XG4gICAgICAgICAgICBpc3N1ZXNDYXVnaHQucHVzaChgRWRpdGVkICR7cC5pc3N1ZVR5cGV9IGNvcHkgdG8gbmV1dHJhbCBhdHRyaWJ1dGVkIHdvcmRpbmcuYCk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIGlzc3Vlc01pc3NlZC5wdXNoKHAucmVhc29uKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICBpZiAoYy5uZWVkc0NvcnJvYm9yYXRpb24pIHtcbiAgICAgICAgICBpZiAoYWMuY29ycm9ib3JhdGlvblJlc29sdmVkKSB7XG4gICAgICAgICAgICBpc3N1ZXNDYXVnaHQucHVzaCgnU2VjdXJlZCBhIHNlY29uZCBpbmRlcGVuZGVudCBvbi1yZWNvcmQgc291cmNlIGJlZm9yZSBwdWJsaWNhdGlvbi4nKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgaXNzdWVzTWlzc2VkLnB1c2goJ1B1Ymxpc2hlZCBhIHNpbmdsZSBhbm9ueW1vdXMgc291cmNlIHdpdGhvdXQgaW5kZXBlbmRlbnQgY29ycm9ib3JhdGlvbi4nKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgaXNzdWVzQ2F1Z2h0LnB1c2goJ0NvbmZpcm1lZCBtdWx0aXBsZSBpbmRlcGVuZGVudCBvbi1yZWNvcmQgc291cmNlcy4nKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChhYy5waG90by5pc01hbmlwdWxhdGVkT3JSZWN5Y2xlZCkge1xuICAgICAgICAgIGlmIChhYy5waG90by5mbGFnZ2VkUmVtb3ZlZCkge1xuICAgICAgICAgICAgaXNzdWVzQ2F1Z2h0LnB1c2goJ0NhdWdodCBhbmQgcmVtb3ZlZCByZWN5Y2xlZCBvdXQtb2YtY29udGV4dCBwaG90byB2aWEgRVhJRiBtZXRhZGF0YS4nKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgaXNzdWVzTWlzc2VkLnB1c2goYWMucGhvdG8ubWlzbWF0Y2hSZWFzb24gfHwgJ1B1Ymxpc2hlZCBhIHJlY3ljbGVkIG91dC1vZi1jb250ZXh0IHBob3RvZ3JhcGguJyk7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2UgaWYgKGFjLnBob3RvLmZsYWdnZWRSZW1vdmVkKSB7XG4gICAgICAgICAgaXNzdWVzTWlzc2VkLnB1c2goJ1JlbW92ZWQgYSBsZWdpdGltYXRlLCB2ZXJpZmllZCBzdGFmZiBwaG90b2dyYXBoIHVubmVjZXNzYXJpbHkuJyk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgaXNzdWVzQ2F1Z2h0LnB1c2goJ1ZlcmlmaWVkIGF1dGhlbnRpYyBwaG90byB0aW1lc3RhbXAgYW5kIGRpc3RyaWN0IG1ldGFkYXRhLicpO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKGFjLmF1ZGlvQ2xpcD8uaXNPdXRPZkNvbnRleHQpIHtcbiAgICAgICAgICBpZiAoYWMuYXVkaW9DbGlwLmNvbnRleHRSZXN0b3JlZCkge1xuICAgICAgICAgICAgaXNzdWVzQ2F1Z2h0LnB1c2goJ1Jlc3RvcmVkIGZ1bGwgb24tcmVjb3JkIGF1ZGlvIGNvbnRleHQgYW5kIGZhaXIgYXR0cmlidXRpb24uJyk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIGlzc3Vlc01pc3NlZC5wdXNoKGFjLmF1ZGlvQ2xpcC5jb250ZXh0SXNzdWVSZWFzb24gfHwgJ09taXR0ZWQgY3JpdGljYWwgb24tcmVjb3JkIGF1ZGlvIGNvbnRleHQuJyk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgaWYgKGlzc3Vlc01pc3NlZC5sZW5ndGggPT09IDApIHtcbiAgICAgICAgICB0cnVzdERlbHRhID0gYmVhdFJpdmFsID8gMTIgOiA4O1xuICAgICAgICAgIGdyYWRlID0gYmVhdFJpdmFsID8gJ1NDT09QX1dJTicgOiAnQ0xFQU4nO1xuICAgICAgICAgIHN1bW1hcnkgPSBiZWF0Uml2YWxcbiAgICAgICAgICAgID8gJ0NsZWFuLCB2ZXJpZmllZCBicmVha2luZyByZXBvcnRcdTIwMTRhbmQgVGhlIEhhcmJvciBMZWRnZXIgYmVhdCBGbGFzaFdpcmUgdG8gcHJpbnQhIFB1YmxpYyBUcnVzdCBzdXJnZXMuJ1xuICAgICAgICAgICAgOiAnUm9jay1zb2xpZCB2ZXJpZmllZCBqb3VybmFsaXNtISBGbGFzaFdpcmUgcnVzaGVkIGFoZWFkLCBidXQgcmVhZGVycyB0cnVzdCBUaGUgSGFyYm9yIExlZGdlciBmb3IgYWNjdXJhY3kuJztcbiAgICAgICAgICB0aGlzLnB1c2hUaWNrZXIoJ0xFREdFUicsIGMuY2xlYW5IZWFkbGluZSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdHJ1c3REZWx0YSA9IC03ICogaXNzdWVzTWlzc2VkLmxlbmd0aDtcbiAgICAgICAgICBncmFkZSA9ICdGTEFXRUQnO1xuICAgICAgICAgIHN1bW1hcnkgPSBgUHVibGlzaGVkIHdpdGggJHtpc3N1ZXNNaXNzZWQubGVuZ3RofSB2ZXJpZmljYXRpb24gZXJyb3Ike2lzc3Vlc01pc3NlZC5sZW5ndGggPiAxID8gJ3MnIDogJyd9LiBBIGNvcnJlY3Rpb24gbm90aWNlIHdhcyBpc3N1ZWQgb24gdGhlIHdpcmUuYDtcbiAgICAgICAgICB0aGlzLnB1c2hUaWNrZXIoJ0NPUlJFQ1RJT04nLCBjLnJldHJhY3Rpb25IZWFkbGluZSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gS0lMTCAvIFJFSkVDVCBkZWNpc2lvblxuICAgICAgaWYgKGMuaWRlYWxEZWNpc2lvbiA9PT0gJ2tpbGwnKSB7XG4gICAgICAgIHRydXN0RGVsdGEgPSAxMTtcbiAgICAgICAgZ3JhZGUgPSAnS0lMTEVEX0JBRCc7XG4gICAgICAgIGlzc3Vlc0NhdWdodC5wdXNoKCdDb3JyZWN0bHkgc3Bpa2VkIGFuIHVudmVyaWZpYWJsZSBzaW5nbGUtc291cmNlIHJ1bW9yLicpO1xuICAgICAgICBpZiAoYWMuYXVkaW9DbGlwPy5pbnNwZWN0ZWQpIHtcbiAgICAgICAgICBpc3N1ZXNDYXVnaHQucHVzaCgnSWRlbnRpZmllZCBvdXQtb2YtY29udGV4dCBhdWRpbyBtYW5pcHVsYXRpb24uJyk7XG4gICAgICAgIH1cbiAgICAgICAgc3VtbWFyeSA9XG4gICAgICAgICAgJ091dHN0YW5kaW5nIGVkaXRvcmlhbCByZXN0cmFpbnQhIFlvdSBraWxsZWQgYSBmYWJyaWNhdGVkIHJ1bW9yIGJlZm9yZSBpdCBkYW1hZ2VkIGNyZWRpYmlsaXR5XHUyMDE0d2hpbGUgRmxhc2hXaXJlIHJ1c2hlZCBpdCBvdXQgYW5kIGdvdCBidXJuZWQuJztcbiAgICAgICAgdGhpcy5wdXNoVGlja2VyKCdMRURHRVInLCBjLmNsZWFuSGVhZGxpbmUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdHJ1c3REZWx0YSA9IC02O1xuICAgICAgICBncmFkZSA9ICdLSUxMRURfR09PRCc7XG4gICAgICAgIGlzc3Vlc01pc3NlZC5wdXNoKCdLaWxsZWQgYSB2ZXJpZmlhYmxlIGJyZWFraW5nIG5ld3Mgc3RvcnkgdGhhdCBjb3VsZCBoYXZlIGJlZW4gc2FmZWx5IGVkaXRlZCBhbmQgcHVibGlzaGVkLicpO1xuICAgICAgICBzdW1tYXJ5ID1cbiAgICAgICAgICAnWW91IGtpbGxlZCBhIGxlZ2l0aW1hdGUgTWV0cm8gSGFyYm9yIHN0b3J5LiBQdWJsaWMgVHJ1c3Qgd2FzIHByb3RlY3RlZCBmcm9tIGVycm9ycywgYnV0IHJlYWRlcnMgbWlzc2VkIGltcG9ydGFudCB2ZXJpZmllZCBuZXdzLic7XG4gICAgICAgIHRoaXMucHVzaFRpY2tlcignRkxBU0hXSVJFJywgYy5yaXZhbEhlYWRsaW5lKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnB1YmxpY1RydXN0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCB0aGlzLnB1YmxpY1RydXN0ICsgdHJ1c3REZWx0YSkpO1xuXG4gICAgY29uc3Qgb3V0Y29tZTogQ2FzZU91dGNvbWUgPSB7XG4gICAgICBjYXNlSWQ6IGMuaWQsXG4gICAgICBoZWFkbGluZTogYy5oZWFkbGluZSxcbiAgICAgIGRlY2lzaW9uLFxuICAgICAgZ3JhZGUsXG4gICAgICB0cnVzdERlbHRhLFxuICAgICAgYmVhdFJpdmFsLFxuICAgICAgcml2YWxCdXJuZWQ6IGFjLnJpdmFsU2Nvb3BlZCAmJiBjLnJpdmFsR2V0c0J1cm5lZCxcbiAgICAgIGlzc3Vlc0NhdWdodCxcbiAgICAgIGlzc3Vlc01pc3NlZCxcbiAgICAgIHN1bW1hcnksXG4gICAgfTtcblxuICAgIHRoaXMub3V0Y29tZXMucHVzaChvdXRjb21lKTtcbiAgICB0aGlzLmxhc3RPdXRjb21lID0gb3V0Y29tZTtcbiAgICB0aGlzLnNjcmVlbiA9ICd2ZXJkaWN0JztcblxuICAgIGNvbnN0IHBvcHVwQ29sb3IgPSB0cnVzdERlbHRhID49IDAgPyAnIzRhZGU4MCcgOiAnI2Y4NzE3MSc7XG4gICAgY29uc3QgcG9wdXBTaWduID0gdHJ1c3REZWx0YSA+PSAwID8gJysnIDogJyc7XG4gICAgdGhpcy5lbWl0KCdmeFBvcHVwJywgYCR7cG9wdXBTaWdufSR7dHJ1c3REZWx0YX0gUFVCTElDIFRSVVNUYCwgcG9wdXBDb2xvcik7XG4gICAgdGhpcy5lbWl0KCd2ZXJkaWN0UmVhZHknLCBvdXRjb21lKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlJyk7XG4gICAgcmV0dXJuIG91dGNvbWU7XG4gIH1cblxuICBwdWJsaWMgYWR2YW5jZVRvTmV4dENhc2UoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAndmVyZGljdCcpIHJldHVybjtcbiAgICBpZiAodGhpcy5wdWJsaWNUcnVzdCA8PSAwIHx8IHRoaXMuc2hpZnRUaW1lUmVtYWluaW5nIDw9IDAgfHwgdGhpcy5jYXNlSW5kZXggKyAxID49IHRoaXMuY2FzZXMubGVuZ3RoKSB7XG4gICAgICB0aGlzLmZpbmlzaFNoaWZ0KCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMubG9hZENhc2UodGhpcy5jYXNlSW5kZXggKyAxKTtcbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoU2hpZnQoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMuYWN0aXZlQ2FzZSA9IG51bGw7XG4gICAgY29uc3QgZ3JhZGUgPSB0aGlzLmNvbXB1dGVFZGl0b3JpYWxHcmFkZSgpO1xuXG4gICAgY29uc3QgY2xlYW5Db3VudCA9IHRoaXMub3V0Y29tZXMuZmlsdGVyKFxuICAgICAgKG8pID0+IG8uZ3JhZGUgPT09ICdDTEVBTicgfHwgby5ncmFkZSA9PT0gJ1NDT09QX1dJTicgfHwgby5ncmFkZSA9PT0gJ0tJTExFRF9CQUQnLFxuICAgICkubGVuZ3RoO1xuXG4gICAgY29uc3QgdXBkYXRlZFNhdmU6IFNhdmVEYXRhID0ge1xuICAgICAgYmVzdFRydXN0OiBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmJlc3RUcnVzdCwgdGhpcy5wdWJsaWNUcnVzdCksXG4gICAgICBiZXN0R3JhZGU6IHRoaXMucHVibGljVHJ1c3QgPj0gdGhpcy5zYXZlRGF0YS5iZXN0VHJ1c3QgPyBncmFkZSA6IHRoaXMuc2F2ZURhdGEuYmVzdEdyYWRlLFxuICAgICAgc2hpZnRzQ29tcGxldGVkOiB0aGlzLnNhdmVEYXRhLnNoaWZ0c0NvbXBsZXRlZCArIDEsXG4gICAgICB0b3RhbENsZWFuUmVwb3J0czogdGhpcy5zYXZlRGF0YS50b3RhbENsZWFuUmVwb3J0cyArIGNsZWFuQ291bnQsXG4gICAgfTtcbiAgICB0aGlzLnNhdmVEYXRhID0gdXBkYXRlZFNhdmU7XG4gICAgdm9pZCBzYXZlU3RhdGUoJ3ZlcmlmaWNhdGlvbl9kZXNrX3NhdmVfdjEnLCB1cGRhdGVkU2F2ZSk7XG5cbiAgICB0aGlzLmVtaXQoJ3NoaWZ0RW5kZWQnLCB0aGlzLm91dGNvbWVzLCB0aGlzLnB1YmxpY1RydXN0LCBncmFkZSk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZScpO1xuICB9XG5cbiAgcHVibGljIGNvbXB1dGVFZGl0b3JpYWxHcmFkZSgpOiBzdHJpbmcge1xuICAgIGNvbnN0IGNsZWFuID0gdGhpcy5vdXRjb21lcy5maWx0ZXIoXG4gICAgICAobykgPT4gby5ncmFkZSA9PT0gJ0NMRUFOJyB8fCBvLmdyYWRlID09PSAnU0NPT1BfV0lOJyB8fCBvLmdyYWRlID09PSAnS0lMTEVEX0JBRCcsXG4gICAgKS5sZW5ndGg7XG4gICAgaWYgKHRoaXMucHVibGljVHJ1c3QgPj0gOTAgJiYgY2xlYW4gPj0gNSkgcmV0dXJuICdBKyBQVUxJVFpFUiBERVNLJztcbiAgICBpZiAodGhpcy5wdWJsaWNUcnVzdCA+PSA4MCAmJiBjbGVhbiA+PSA0KSByZXR1cm4gJ0EgIFRSVVNURUQgRURJVE9SJztcbiAgICBpZiAodGhpcy5wdWJsaWNUcnVzdCA+PSA2NSkgcmV0dXJuICdCICBTT0xJRCBTVEFOREFSRFMnO1xuICAgIGlmICh0aGlzLnB1YmxpY1RydXN0ID49IDQ1KSByZXR1cm4gJ0MgIE5FRURTIEZBQ1QtQ0hFQ0snO1xuICAgIHJldHVybiAnRCAgQ1JFRElCSUxJVFkgQ1JJU0lTJztcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCB8fCB0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8ICF0aGlzLmFjdGl2ZUNhc2UpIHJldHVybjtcbiAgICBjb25zdCBzdGVwID0gTWF0aC5taW4oZHQsIDAuMjUpO1xuXG4gICAgdGhpcy5zaGlmdFRpbWVSZW1haW5pbmcgPSBNYXRoLm1heCgwLCB0aGlzLnNoaWZ0VGltZVJlbWFpbmluZyAtIHN0ZXApO1xuICAgIGNvbnN0IGFjID0gdGhpcy5hY3RpdmVDYXNlO1xuICAgIGFjLmVsYXBzZWRPbkNhc2UgKz0gc3RlcDtcblxuICAgIC8vIENvcnJvYm9yYXRpb24gcmVzb2x1dGlvbiBjb3VudGRvd25cbiAgICBpZiAoYWMuY29ycm9ib3JhdGlvblBlbmRpbmdUaW1lciA+IDApIHtcbiAgICAgIGFjLmNvcnJvYm9yYXRpb25QZW5kaW5nVGltZXIgLT0gc3RlcDtcbiAgICAgIGlmIChhYy5jb3Jyb2JvcmF0aW9uUGVuZGluZ1RpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5yZXNvbHZlQ29ycm9ib3JhdGlvbihhYyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRmxhc2hXaXJlIHJpdmFsIHByZXNzdXJlIGJhclxuICAgIGlmICghYWMucml2YWxTY29vcGVkKSB7XG4gICAgICBhYy5yaXZhbFByb2dyZXNzID0gTWF0aC5taW4oMTAwLCBhYy5yaXZhbFByb2dyZXNzICsgYWMuY2FzZURhdGEucml2YWxTcGVlZFBlclNlYyAqIHN0ZXApO1xuICAgICAgaWYgKGFjLnJpdmFsUHJvZ3Jlc3MgPj0gMTAwKSB7XG4gICAgICAgIGFjLnJpdmFsU2Nvb3BlZCA9IHRydWU7XG4gICAgICAgIGNvbnN0IGJ1cm5lZCA9IGFjLmNhc2VEYXRhLnJpdmFsR2V0c0J1cm5lZDtcbiAgICAgICAgdGhpcy5wdXNoVGlja2VyKCdGTEFTSFdJUkUnLCBhYy5jYXNlRGF0YS5yaXZhbEhlYWRsaW5lKTtcbiAgICAgICAgaWYgKGJ1cm5lZCkge1xuICAgICAgICAgIHRoaXMucHVzaFRpY2tlcihcbiAgICAgICAgICAgICdDT1JSRUNUSU9OJyxcbiAgICAgICAgICAgICdGTEFTSFdJUkUgSVNTVUVTIFVSR0VOVCBSRVRSQUNUSU9OIEFGVEVSIFBVQkxJU0hJTkcgVU5WRVJJRklFRCBDT05URU5ULicsXG4gICAgICAgICAgKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmVtaXQoJ3JpdmFsU2Nvb3AnLCBhYy5jYXNlRGF0YS5yaXZhbEhlYWRsaW5lLCBidXJuZWQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFBlcmlvZGljIGFtYmllbnQgdGlja2VyIGNoYXR0ZXJcbiAgICB0aGlzLmFtYmllbnRUaWNrZXJUaW1lciArPSBzdGVwO1xuICAgIGlmICh0aGlzLmFtYmllbnRUaWNrZXJUaW1lciA+PSAxNikge1xuICAgICAgdGhpcy5hbWJpZW50VGlja2VyVGltZXIgPSAwO1xuICAgICAgY29uc3QgaXRlbSA9IEFNQklFTlRfVElDS0VSX0lURU1TW3RoaXMuYW1iaWVudElkeCAlIEFNQklFTlRfVElDS0VSX0lURU1TLmxlbmd0aF07XG4gICAgICB0aGlzLmFtYmllbnRJZHgrKztcbiAgICAgIHRoaXMucHVzaFRpY2tlcihpdGVtLnRhZywgaXRlbS50ZXh0KTtcbiAgICB9XG5cbiAgICAvLyBEZWFkbGluZSBleHBpcnlcbiAgICBpZiAodGhpcy5zaGlmdFRpbWVSZW1haW5pbmcgPD0gMCkge1xuICAgICAgdGhpcy5maW5pc2hTaGlmdCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2UnKTtcbiAgfVxuXG4gIC8qKiBEZXRlcm1pbmlzdGljIHNpbXVsYXRpb24gYWR2YW5jZSBmb3IgcGYtcGxheXRlc3QgKi9cbiAgcHVibGljIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gMC4wNSkpO1xuICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgdGhpcy51cGRhdGUoZHQpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBnZXRTbmFwc2hvdCgpOiBHYW1lU25hcHNob3Qge1xuICAgIGNvbnN0IGNsZWFuUHVibGlzaGVkID0gdGhpcy5vdXRjb21lcy5maWx0ZXIoXG4gICAgICAobykgPT4gby5ncmFkZSA9PT0gJ0NMRUFOJyB8fCBvLmdyYWRlID09PSAnU0NPT1BfV0lOJyxcbiAgICApLmxlbmd0aDtcbiAgICBjb25zdCByZXRyYWN0aW9ucyA9IHRoaXMub3V0Y29tZXMuZmlsdGVyKChvKSA9PiBvLmdyYWRlID09PSAnRkxBV0VEJykubGVuZ3RoO1xuICAgIGNvbnN0IGdvb2RLaWxscyA9IHRoaXMub3V0Y29tZXMuZmlsdGVyKChvKSA9PiBvLmdyYWRlID09PSAnS0lMTEVEX0JBRCcpLmxlbmd0aDtcbiAgICBjb25zdCBiYWRLaWxscyA9IHRoaXMub3V0Y29tZXMuZmlsdGVyKChvKSA9PiBvLmdyYWRlID09PSAnS0lMTEVEX0dPT0QnKS5sZW5ndGg7XG4gICAgY29uc3Qgc2Nvb3BzV29uID0gdGhpcy5vdXRjb21lcy5maWx0ZXIoKG8pID0+IG8uZ3JhZGUgPT09ICdTQ09PUF9XSU4nKS5sZW5ndGg7XG5cbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnB1YmxpY1RydXN0LFxuICAgICAgcHVibGljVHJ1c3Q6IHRoaXMucHVibGljVHJ1c3QsXG4gICAgICBsaXZlczogTWF0aC5tYXgoMCwgMyAtIHJldHJhY3Rpb25zKSxcbiAgICAgIGNhc2VJbmRleDogdGhpcy5jYXNlSW5kZXgsXG4gICAgICB0b3RhbENhc2VzOiB0aGlzLmNhc2VzLmxlbmd0aCB8fCA2LFxuICAgICAgc2hpZnRUaW1lUmVtYWluaW5nOiBNYXRoLnJvdW5kKHRoaXMuc2hpZnRUaW1lUmVtYWluaW5nICogMTApIC8gMTAsXG4gICAgICByaXZhbFByb2dyZXNzOiB0aGlzLmFjdGl2ZUNhc2UgPyBNYXRoLnJvdW5kKHRoaXMuYWN0aXZlQ2FzZS5yaXZhbFByb2dyZXNzKSA6IDAsXG4gICAgICBjb3Jyb2JvcmF0aW9uUmVzb2x2ZWQ6IEJvb2xlYW4odGhpcy5hY3RpdmVDYXNlPy5jb3Jyb2JvcmF0aW9uUmVzb2x2ZWQpLFxuICAgICAgY29ycm9ib3JhdGlvbkZhaWxlZDogQm9vbGVhbih0aGlzLmFjdGl2ZUNhc2U/LmNvcnJvYm9yYXRpb25GYWlsZWQpLFxuICAgICAgY2xlYW5QdWJsaXNoZWQsXG4gICAgICByZXRyYWN0aW9ucyxcbiAgICAgIGJhZEtpbGxzLFxuICAgICAgZ29vZEtpbGxzLFxuICAgICAgc2Nvb3BzV29uLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIGFjdGl2ZUNhc2VJZDogdGhpcy5hY3RpdmVDYXNlPy5jYXNlRGF0YS5pZCA/PyBudWxsLFxuICAgICAgICBwdWJsaWNUcnVzdDogdGhpcy5wdWJsaWNUcnVzdCxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIE5ld3Nyb29tQXVkaW8ge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgYmdtTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMjQsXG4gICAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3ZlcmlmaWNhdGlvbl9kZXNrX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDAsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBjb25zdCByZXMgPSBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL25ld3Nyb29tX2JnbS5tcDMnLFxuICAgIH0pO1xuICAgIHRoaXMuYmdtTG9hZGVkID0gcmVzLmxvYWRlZC5pbmNsdWRlcygnYmdtJyk7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAodGhpcy5iZ21Mb2FkZWQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4yNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q3R4QW5kT3V0KCk6IHsgY3R4OiBBdWRpb0NvbnRleHQ7IG91dDogR2Fpbk5vZGUgfSB8IG51bGwge1xuICAgIGlmICh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSkgcmV0dXJuIG51bGw7XG4gICAgaWYgKCF0aGlzLmF1ZGlvLmNvbnRleHQgfHwgIXRoaXMuYXVkaW8uc2Z4R2Fpbikge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLmF1ZGlvLmNvbnRleHQgfHwgIXRoaXMuYXVkaW8uc2Z4R2FpbikgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHsgY3R4OiB0aGlzLmF1ZGlvLmNvbnRleHQsIG91dDogdGhpcy5hdWRpby5zZnhHYWluIH07XG4gIH1cblxuICAvKiogQ3Jpc3AgcnViYmVyIHN0YW1wIGhlYXZ5IHRodWQgKi9cbiAgcHVibGljIHBsYXlTdGFtcChraW5kOiAncHVibGlzaCcgfCAnaG9sZCcgfCAna2lsbCcpOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFub2RlcykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IG5vZGVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIC8vIExvdyB3b29keSBkZXNrIHRodW1wXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgY29uc3Qgc3RhcnRGcmVxID0ga2luZCA9PT0gJ3B1Ymxpc2gnID8gMTUwIDoga2luZCA9PT0gJ2hvbGQnID8gMTMwIDogMTEwO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoc3RhcnRGcmVxLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg0Miwgbm93ICsgMC4xNCk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuNTUsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMTYpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMTcpO1xuXG4gICAgLy8gQ3Jpc3AgcnViYmVyIGltcGFjdCB0cmFuc2llbnQgKGZpbHRlcmVkIG5vaXNlIGJ1cnN0KVxuICAgIGNvbnN0IGJ1ZmZlclNpemUgPSBNYXRoLmZsb29yKGN0eC5zYW1wbGVSYXRlICogMC4wNik7XG4gICAgY29uc3Qgbm9pc2VCdWYgPSBjdHguY3JlYXRlQnVmZmVyKDEsIGJ1ZmZlclNpemUsIGN0eC5zYW1wbGVSYXRlKTtcbiAgICBjb25zdCBkYXRhID0gbm9pc2VCdWYuZ2V0Q2hhbm5lbERhdGEoMCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBidWZmZXJTaXplOyBpKyspIHtcbiAgICAgIGRhdGFbaV0gPSAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIE1hdGguZXhwKC1pIC8gKGJ1ZmZlclNpemUgKiAwLjI1KSk7XG4gICAgfVxuICAgIGNvbnN0IG5vaXNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgIG5vaXNlLmJ1ZmZlciA9IG5vaXNlQnVmO1xuICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBmaWx0ZXIudHlwZSA9ICdiYW5kcGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS52YWx1ZSA9IGtpbmQgPT09ICdraWxsJyA/IDY1MCA6IDExMDA7XG4gICAgY29uc3QgbkdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG5HYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC40NSwgbm93KTtcbiAgICBuR2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDYpO1xuICAgIG5vaXNlLmNvbm5lY3QoZmlsdGVyKTtcbiAgICBmaWx0ZXIuY29ubmVjdChuR2Fpbik7XG4gICAgbkdhaW4uY29ubmVjdChvdXQpO1xuICAgIG5vaXNlLnN0YXJ0KG5vdyk7XG4gIH1cblxuICAvKiogUGFwZXIgcnVzdGxlIC8gZG9zc2llciBzbGlkZSAqL1xuICBwdWJsaWMgcGxheVBhcGVyKCk6IHZvaWQge1xuICAgIGNvbnN0IG5vZGVzID0gdGhpcy5nZXRDdHhBbmRPdXQoKTtcbiAgICBpZiAoIW5vZGVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gbm9kZXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3QgbGVuID0gTWF0aC5mbG9vcihjdHguc2FtcGxlUmF0ZSAqIDAuMTQpO1xuICAgIGNvbnN0IGJ1ZiA9IGN0eC5jcmVhdGVCdWZmZXIoMSwgbGVuLCBjdHguc2FtcGxlUmF0ZSk7XG4gICAgY29uc3QgZCA9IGJ1Zi5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBjb25zdCBlbnYgPSBNYXRoLnNpbigoaSAvIGxlbikgKiBNYXRoLlBJKTtcbiAgICAgIGRbaV0gPSAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGVudiAqIDAuMzU7XG4gICAgfVxuICAgIGNvbnN0IHNyYyA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICBzcmMuYnVmZmVyID0gYnVmO1xuICAgIGNvbnN0IGhwID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGhwLnR5cGUgPSAnYmFuZHBhc3MnO1xuICAgIGhwLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgyMjAwLCBub3cpO1xuICAgIGhwLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDM0MDAsIG5vdyArIDAuMTQpO1xuICAgIGhwLlEudmFsdWUgPSAxLjI7XG4gICAgY29uc3QgZyA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgZy5nYWluLnNldFZhbHVlQXRUaW1lKDAuMzIsIG5vdyk7XG4gICAgc3JjLmNvbm5lY3QoaHApO1xuICAgIGhwLmNvbm5lY3QoZyk7XG4gICAgZy5jb25uZWN0KG91dCk7XG4gICAgc3JjLnN0YXJ0KG5vdyk7XG4gIH1cblxuICAvKiogUmVkLXBlbiBlZGl0b3JpYWwgZml4IHNjcmF0Y2ggKyBjcmlzcCB0aWNrICovXG4gIHB1YmxpYyBwbGF5RWRpdEZpeCgpOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFub2RlcykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IG5vZGVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZyA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg1MjAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDc4MCwgbm93ICsgMC4wOCk7XG4gICAgZy5nYWluLnNldFZhbHVlQXRUaW1lKDAuMiwgbm93KTtcbiAgICBnLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wOSk7XG4gICAgb3NjLmNvbm5lY3QoZyk7XG4gICAgZy5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4xKTtcbiAgfVxuXG4gIC8qKiBUeXBld3JpdGVyIC8gdGVsZXR5cGUgY2xpY2sgKi9cbiAgcHVibGljIHBsYXlDbGljaygpOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFub2RlcykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IG5vZGVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZyA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc3F1YXJlJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE0MDAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDMyMCwgbm93ICsgMC4wMjUpO1xuICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE0LCBub3cpO1xuICAgIGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjAzKTtcbiAgICBvc2MuY29ubmVjdChnKTtcbiAgICBnLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjAzMik7XG4gIH1cblxuICAvKiogUG9zaXRpdmUgdmVyaWZpY2F0aW9uIGNoaW1lICh0d28tdG9uZSBicm9hZGNhc3QgZGluZykgKi9cbiAgcHVibGljIHBsYXlDaGltZSgpOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFub2RlcykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IG5vZGVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIFs2NTkuMjUsIDk4Ny43N10uZm9yRWFjaCgoZnJlcSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaWR4ICogMC4wOTtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcbiAgICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjI0LCB0KTtcbiAgICAgIGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4yOCk7XG4gICAgICBvc2MuY29ubmVjdChnKTtcbiAgICAgIGcuY29ubmVjdChvdXQpO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuMyk7XG4gICAgfSk7XG4gIH1cblxuICAvKiogQWxlcnQgLyByZXRyYWN0aW9uIC8gZmFpbGVkIGNvcnJvYm9yYXRpb24gYnV6eiAqL1xuICBwdWJsaWMgcGxheUFsZXJ0KCk6IHZvaWQge1xuICAgIGNvbnN0IG5vZGVzID0gdGhpcy5nZXRDdHhBbmRPdXQoKTtcbiAgICBpZiAoIW5vZGVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gbm9kZXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgWzIyMCwgMTg1XS5mb3JFYWNoKChmcmVxLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpZHggKiAwLjExO1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGcgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcbiAgICAgIGNvbnN0IGxwID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgICAgbHAudHlwZSA9ICdsb3dwYXNzJztcbiAgICAgIGxwLmZyZXF1ZW5jeS52YWx1ZSA9IDkwMDtcbiAgICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjIsIHQpO1xuICAgICAgZy5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjE2KTtcbiAgICAgIG9zYy5jb25uZWN0KGxwKTtcbiAgICAgIGxwLmNvbm5lY3QoZyk7XG4gICAgICBnLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjE3KTtcbiAgICB9KTtcbiAgfVxuXG4gIC8qKiBTaG9ydCBicm9hZGNhc3QgdGFwZS1wbGF5YmFjayBjdWUgZm9yIEF1ZGlvIEV2aWRlbmNlIGNsaXAgKi9cbiAgcHVibGljIHBsYXlUYXBlQ3VlKCk6IHZvaWQge1xuICAgIGNvbnN0IG5vZGVzID0gdGhpcy5nZXRDdHhBbmRPdXQoKTtcbiAgICBpZiAoIW5vZGVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gbm9kZXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgLy8gVGFwZSBjbGljayArIHNob3J0IGZpbHRlcmVkIGNhZGVuY2UgdG9uZXNcbiAgICBjb25zdCBmcmVxcyA9IFszMTAsIDM5MCwgMzQwLCA0MjAsIDM2MF07XG4gICAgZnJlcXMuZm9yRWFjaCgoZiwgaSkgPT4ge1xuICAgICAgY29uc3QgdCA9IG5vdyArIGkgKiAwLjA4NTtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZiwgdCk7XG4gICAgICBnLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNCwgdCk7XG4gICAgICBnLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMDcpO1xuICAgICAgb3NjLmNvbm5lY3QoZyk7XG4gICAgICBnLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjA4KTtcbiAgICB9KTtcbiAgfVxuXG4gIC8qKiBFbmQtb2Ytc2hpZnQgY29tcGxldGlvbiBjaG9yZCAqL1xuICBwdWJsaWMgcGxheVNoaWZ0Q29tcGxldGUoZ29vZDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IG5vZGVzID0gdGhpcy5nZXRDdHhBbmRPdXQoKTtcbiAgICBpZiAoIW5vZGVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gbm9kZXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG5vdGVzID0gZ29vZCA/IFs0NDAsIDU1NC4zNywgNjU5LjI1LCA4ODBdIDogWzMzMCwgMjkzLjY2LCAyNDYuOTRdO1xuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGkpID0+IHtcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpICogMC4xO1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGcgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcbiAgICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjIyLCB0KTtcbiAgICAgIGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC40NSk7XG4gICAgICBvc2MuY29ubmVjdChnKTtcbiAgICAgIGcuY29ubmVjdChvdXQpO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuNDYpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBEZXNrQ2FudmFzRngsIGRyYXdBdWRpb1dhdmVmb3JtIH0gZnJvbSAnLi9jYW52YXNGeCc7XG5pbXBvcnQgdHlwZSB7IFZlcmlmaWNhdGlvbkRlc2tHYW1lIH0gZnJvbSAnLi9nYW1lJztcbmltcG9ydCB0eXBlIHsgTmV3c3Jvb21BdWRpbyB9IGZyb20gJy4vc2Z4JztcbmltcG9ydCB0eXBlIHsgQWN0aXZlQ2FzZVN0YXRlLCBDYXNlT3V0Y29tZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5mdW5jdGlvbiBlbDxUIGV4dGVuZHMgSFRNTEVsZW1lbnQ+KGlkOiBzdHJpbmcpOiBUIHtcbiAgY29uc3Qgbm9kZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgaWYgKCFub2RlKSB0aHJvdyBuZXcgRXJyb3IoYE1pc3NpbmcgRE9NIGVsZW1lbnQgIyR7aWR9YCk7XG4gIHJldHVybiBub2RlIGFzIFQ7XG59XG5cbmV4cG9ydCBjbGFzcyBOZXdzcm9vbVVJIHtcbiAgcHJpdmF0ZSBnYW1lOiBWZXJpZmljYXRpb25EZXNrR2FtZTtcbiAgcHJpdmF0ZSBhdWRpbzogTmV3c3Jvb21BdWRpbztcbiAgcHJpdmF0ZSBmeDogRGVza0NhbnZhc0Z4O1xuXG4gIHByaXZhdGUgYXVkaW9QbGF5aW5nVGltZXIgPSAwO1xuICBwcml2YXRlIHdhdmVUaW1lID0gMDtcbiAgcHJpdmF0ZSBsYXN0VGlja2VySGFzaCA9ICcnO1xuXG4gIC8vIENhY2hlZCBET00gcmVmZXJlbmNlc1xuICBwcml2YXRlIGh1ZENhc2VDb3VudGVyID0gZWw8SFRNTEVsZW1lbnQ+KCdodWQtY2FzZS1jb3VudGVyJyk7XG4gIHByaXZhdGUgaHVkVHJ1c3RWYWwgPSBlbDxIVE1MRWxlbWVudD4oJ2h1ZC10cnVzdC12YWwnKTtcbiAgcHJpdmF0ZSBodWRUcnVzdEZpbGwgPSBlbDxIVE1MRWxlbWVudD4oJ2h1ZC10cnVzdC1maWxsJyk7XG4gIHByaXZhdGUgaHVkUml2YWxWYWwgPSBlbDxIVE1MRWxlbWVudD4oJ2h1ZC1yaXZhbC12YWwnKTtcbiAgcHJpdmF0ZSBodWRSaXZhbEZpbGwgPSBlbDxIVE1MRWxlbWVudD4oJ2h1ZC1yaXZhbC1maWxsJyk7XG4gIHByaXZhdGUgaHVkQ2xvY2sgPSBlbDxIVE1MRWxlbWVudD4oJ2h1ZC1jbG9jaycpO1xuICBwcml2YXRlIGJ0bk11dGUgPSBlbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1tdXRlJyk7XG4gIHByaXZhdGUgYnRuSGVscCA9IGVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLWhlbHAnKTtcblxuICBwcml2YXRlIGRvc3NpZXJDYXJkID0gZWw8SFRNTEVsZW1lbnQ+KCdkb3NzaWVyLWNhcmQnKTtcbiAgcHJpdmF0ZSBkb3NzaWVyVXJnZW5jeSA9IGVsPEhUTUxFbGVtZW50PignZG9zc2llci11cmdlbmN5Jyk7XG4gIHByaXZhdGUgZG9zc2llcldpcmUgPSBlbDxIVE1MRWxlbWVudD4oJ2Rvc3NpZXItd2lyZScpO1xuICBwcml2YXRlIGRvc3NpZXJEaXN0cmljdCA9IGVsPEhUTUxFbGVtZW50PignZG9zc2llci1kaXN0cmljdCcpO1xuICBwcml2YXRlIGRvc3NpZXJUaW1lID0gZWw8SFRNTEVsZW1lbnQ+KCdkb3NzaWVyLXRpbWUnKTtcbiAgcHJpdmF0ZSBkb3NzaWVySGVhZGxpbmUgPSBlbDxIVE1MRWxlbWVudD4oJ2Rvc3NpZXItaGVhZGxpbmUnKTtcbiAgcHJpdmF0ZSBkb3NzaWVyQm9keSA9IGVsPEhUTUxFbGVtZW50PignZG9zc2llci1ib2R5Jyk7XG4gIHByaXZhdGUgZG9zc2llckVkaXRIaW50ID0gZWw8SFRNTEVsZW1lbnQ+KCdkb3NzaWVyLWVkaXQtaGludCcpO1xuXG4gIHByaXZhdGUgYnRuUHVibGlzaCA9IGVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXB1Ymxpc2gnKTtcbiAgcHJpdmF0ZSBidG5Ib2xkID0gZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4taG9sZCcpO1xuICBwcml2YXRlIGJ0bkhvbGRTdWIgPSBlbDxIVE1MRWxlbWVudD4oJ2J0bi1ob2xkLXN1YicpO1xuICBwcml2YXRlIGJ0bktpbGwgPSBlbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1raWxsJyk7XG5cbiAgcHJpdmF0ZSBzb3VyY2VDb3VudEJhZGdlID0gZWw8SFRNTEVsZW1lbnQ+KCdzb3VyY2UtY291bnQtYmFkZ2UnKTtcbiAgcHJpdmF0ZSBzb3VyY2VMaXN0ID0gZWw8SFRNTEVsZW1lbnQ+KCdzb3VyY2UtbGlzdCcpO1xuICBwcml2YXRlIGNvcnJvYm9yYXRpb25CYW5uZXIgPSBlbDxIVE1MRWxlbWVudD4oJ2NvcnJvYm9yYXRpb24tYmFubmVyJyk7XG5cbiAgcHJpdmF0ZSBwaG90b1N0YXR1c0JhZGdlID0gZWw8SFRNTEVsZW1lbnQ+KCdwaG90by1zdGF0dXMtYmFkZ2UnKTtcbiAgcHJpdmF0ZSBwaG90b0ZyYW1lID0gZWw8SFRNTEVsZW1lbnQ+KCdwaG90by1mcmFtZScpO1xuICBwcml2YXRlIHBob3RvSW1nID0gZWw8SFRNTEltYWdlRWxlbWVudD4oJ3Bob3RvLWltZycpO1xuICBwcml2YXRlIHBob3RvUmVtb3ZlZFN0YW1wID0gZWw8SFRNTEVsZW1lbnQ+KCdwaG90by1yZW1vdmVkLXN0YW1wJyk7XG4gIHByaXZhdGUgcGhvdG9DYXB0aW9uID0gZWw8SFRNTEVsZW1lbnQ+KCdwaG90by1jYXB0aW9uJyk7XG4gIHByaXZhdGUgZXhpZlBhbmVsID0gZWw8SFRNTEVsZW1lbnQ+KCdleGlmLXBhbmVsJyk7XG4gIHByaXZhdGUgYnRuSW5zcGVjdEV4aWYgPSBlbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1pbnNwZWN0LWV4aWYnKTtcbiAgcHJpdmF0ZSBidG5GbGFnUGhvdG8gPSBlbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1mbGFnLXBob3RvJyk7XG5cbiAgcHJpdmF0ZSBhdWRpb0NhcmQgPSBlbDxIVE1MRWxlbWVudD4oJ2F1ZGlvLWNhcmQnKTtcbiAgcHJpdmF0ZSBhdWRpb1NwZWFrZXIgPSBlbDxIVE1MRWxlbWVudD4oJ2F1ZGlvLXNwZWFrZXInKTtcbiAgcHJpdmF0ZSBhdWRpb1dhdmVDYW52YXMgPSBlbDxIVE1MQ2FudmFzRWxlbWVudD4oJ2F1ZGlvLXdhdmUtY2FudmFzJyk7XG4gIHByaXZhdGUgYnRuUGxheUNsaXAgPSBlbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1wbGF5LWNsaXAnKTtcbiAgcHJpdmF0ZSBhdWRpb0RyYWZ0UXVvdGUgPSBlbDxIVE1MRWxlbWVudD4oJ2F1ZGlvLWRyYWZ0LXF1b3RlJyk7XG4gIHByaXZhdGUgYXVkaW9UcmFuc2NyaXB0ID0gZWw8SFRNTEVsZW1lbnQ+KCdhdWRpby10cmFuc2NyaXB0Jyk7XG4gIHByaXZhdGUgYnRuSW5zcGVjdEF1ZGlvID0gZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4taW5zcGVjdC1hdWRpbycpO1xuICBwcml2YXRlIGJ0blJlc3RvcmVBdWRpbyA9IGVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXJlc3RvcmUtYXVkaW8nKTtcblxuICBwcml2YXRlIGNoa0F0dHJpYnV0aW9uID0gZWw8SFRNTEVsZW1lbnQ+KCdjaGstYXR0cmlidXRpb24nKTtcbiAgcHJpdmF0ZSBjaGtDb3Jyb2JvcmF0aW9uID0gZWw8SFRNTEVsZW1lbnQ+KCdjaGstY29ycm9ib3JhdGlvbicpO1xuICBwcml2YXRlIGNoa1Bob3RvID0gZWw8SFRNTEVsZW1lbnQ+KCdjaGstcGhvdG8nKTtcbiAgcHJpdmF0ZSBjaGtOZXV0cmFsID0gZWw8SFRNTEVsZW1lbnQ+KCdjaGstbmV1dHJhbCcpO1xuICBwcml2YXRlIGRlc2tOb3RlVGV4dCA9IGVsPEhUTUxFbGVtZW50PignZGVzay1ub3RlLXRleHQnKTtcblxuICBwcml2YXRlIHRpY2tlclRyYWNrID0gZWw8SFRNTEVsZW1lbnQ+KCd0aWNrZXItdHJhY2snKTtcblxuICBwcml2YXRlIG92ZXJsYXlUaXRsZSA9IGVsPEhUTUxFbGVtZW50Pignb3ZlcmxheS10aXRsZScpO1xuICBwcml2YXRlIHRpdGxlQmVzdFJlY29yZCA9IGVsPEhUTUxFbGVtZW50PigndGl0bGUtYmVzdC1yZWNvcmQnKTtcbiAgcHJpdmF0ZSBidG5TdGFydCA9IGVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXN0YXJ0Jyk7XG5cbiAgcHJpdmF0ZSBvdmVybGF5VmVyZGljdCA9IGVsPEhUTUxFbGVtZW50Pignb3ZlcmxheS12ZXJkaWN0Jyk7XG4gIHByaXZhdGUgdmVyZGljdFN0YW1wQmFkZ2UgPSBlbDxIVE1MRWxlbWVudD4oJ3ZlcmRpY3Qtc3RhbXAtYmFkZ2UnKTtcbiAgcHJpdmF0ZSB2ZXJkaWN0SGVhZGxpbmUgPSBlbDxIVE1MRWxlbWVudD4oJ3ZlcmRpY3QtaGVhZGxpbmUnKTtcbiAgcHJpdmF0ZSB2ZXJkaWN0U3VtbWFyeSA9IGVsPEhUTUxFbGVtZW50PigndmVyZGljdC1zdW1tYXJ5Jyk7XG4gIHByaXZhdGUgdmVyZGljdFRydXN0UGlsbCA9IGVsPEhUTUxFbGVtZW50PigndmVyZGljdC10cnVzdC1waWxsJyk7XG4gIHByaXZhdGUgdmVyZGljdENhdWdodExpc3QgPSBlbDxIVE1MRWxlbWVudD4oJ3ZlcmRpY3QtY2F1Z2h0LWxpc3QnKTtcbiAgcHJpdmF0ZSB2ZXJkaWN0TWlzc2VkTGlzdCA9IGVsPEhUTUxFbGVtZW50PigndmVyZGljdC1taXNzZWQtbGlzdCcpO1xuICBwcml2YXRlIHZlcmRpY3RNaXNzZWRCb3ggPSBlbDxIVE1MRWxlbWVudD4oJ3ZlcmRpY3QtbWlzc2VkLWJveCcpO1xuICBwcml2YXRlIGJ0bk5leHRDYXNlID0gZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tbmV4dC1jYXNlJyk7XG5cbiAgcHJpdmF0ZSBvdmVybGF5R2FtZW92ZXIgPSBlbDxIVE1MRWxlbWVudD4oJ292ZXJsYXktZ2FtZW92ZXInKTtcbiAgcHJpdmF0ZSBzdW1tYXJ5R3JhZGUgPSBlbDxIVE1MRWxlbWVudD4oJ3N1bW1hcnktZ3JhZGUnKTtcbiAgcHJpdmF0ZSBzdGF0VHJ1c3QgPSBlbDxIVE1MRWxlbWVudD4oJ3N0YXQtdHJ1c3QnKTtcbiAgcHJpdmF0ZSBzdGF0Q2xlYW4gPSBlbDxIVE1MRWxlbWVudD4oJ3N0YXQtY2xlYW4nKTtcbiAgcHJpdmF0ZSBzdGF0S2lsbHMgPSBlbDxIVE1MRWxlbWVudD4oJ3N0YXQta2lsbHMnKTtcbiAgcHJpdmF0ZSBzdGF0UmV0cmFjdGlvbnMgPSBlbDxIVE1MRWxlbWVudD4oJ3N0YXQtcmV0cmFjdGlvbnMnKTtcbiAgcHJpdmF0ZSBzdW1tYXJ5TGVkZ2VyID0gZWw8SFRNTEVsZW1lbnQ+KCdzdW1tYXJ5LWxlZGdlcicpO1xuICBwcml2YXRlIGJ0blJlc3RhcnQgPSBlbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1yZXN0YXJ0Jyk7XG5cbiAgcHJpdmF0ZSBvdmVybGF5SGVscCA9IGVsPEhUTUxFbGVtZW50Pignb3ZlcmxheS1oZWxwJyk7XG4gIHByaXZhdGUgYnRuQ2xvc2VIZWxwID0gZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tY2xvc2UtaGVscCcpO1xuXG4gIGNvbnN0cnVjdG9yKGdhbWU6IFZlcmlmaWNhdGlvbkRlc2tHYW1lLCBhdWRpbzogTmV3c3Jvb21BdWRpbywgZng6IERlc2tDYW52YXNGeCkge1xuICAgIHRoaXMuZ2FtZSA9IGdhbWU7XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICAgIHRoaXMuZnggPSBmeDtcblxuICAgIHRoaXMuYmluZENvbnRyb2xzKCk7XG4gICAgdGhpcy5iaW5kR2FtZUV2ZW50cygpO1xuICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gICAgdGhpcy5yZW5kZXJBbGwoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZENvbnRyb2xzKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJ0QWN0aW9uID0gKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5UGFwZXIoKTtcbiAgICAgIHRoaXMuZ2FtZS5zdGFydFNoaWZ0KCk7XG4gICAgfTtcblxuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBzdGFydEFjdGlvbik7XG4gICAgdGhpcy5idG5SZXN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgc3RhcnRBY3Rpb24pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVMYWJlbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5IZWxwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMub3ZlcmxheUhlbHAuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmdhbWUucGF1c2VkID0gdHJ1ZTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ2xvc2VIZWxwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMub3ZlcmxheUhlbHAuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmdhbWUucGF1c2VkID0gZmFsc2U7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blB1Ymxpc2guYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U3RhbXAoJ3B1Ymxpc2gnKTtcbiAgICAgIGNvbnN0IHJlY3QgPSAoZS5jdXJyZW50VGFyZ2V0IGFzIEhUTUxFbGVtZW50KS5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIHRoaXMuZnguc3Bhd25TdGFtcEJ1cnN0KHJlY3QubGVmdCArIHJlY3Qud2lkdGggLyAyLCByZWN0LnRvcCwgJyMxNmEzNGEnKTtcbiAgICAgIHRoaXMuZ2FtZS5zdWJtaXREZWNpc2lvbigncHVibGlzaCcpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Ib2xkLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGlmICh0aGlzLmdhbWUucmVxdWVzdENvcnJvYm9yYXRpb24oKSkge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTdGFtcCgnaG9sZCcpO1xuICAgICAgICBjb25zdCByZWN0ID0gKGUuY3VycmVudFRhcmdldCBhcyBIVE1MRWxlbWVudCkuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICAgIHRoaXMuZnguc3Bhd25TdGFtcEJ1cnN0KHJlY3QubGVmdCArIHJlY3Qud2lkdGggLyAyLCByZWN0LnRvcCwgJyNkOTc3MDYnKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuYnRuS2lsbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTdGFtcCgna2lsbCcpO1xuICAgICAgY29uc3QgcmVjdCA9IChlLmN1cnJlbnRUYXJnZXQgYXMgSFRNTEVsZW1lbnQpLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgdGhpcy5meC5zcGF3blN0YW1wQnVyc3QocmVjdC5sZWZ0ICsgcmVjdC53aWR0aCAvIDIsIHJlY3QudG9wLCAnI2RjMjYyNicpO1xuICAgICAgdGhpcy5nYW1lLnN1Ym1pdERlY2lzaW9uKCdraWxsJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkluc3BlY3RFeGlmLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuZ2FtZS5pbnNwZWN0UGhvdG9FeGlmKCk7XG4gICAgICB0aGlzLnJlbmRlclBob3RvRXZpZGVuY2UodGhpcy5nYW1lLmFjdGl2ZUNhc2UpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5GbGFnUGhvdG8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlFZGl0Rml4KCk7XG4gICAgICB0aGlzLmdhbWUudG9nZ2xlRmxhZ1Bob3RvKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blBsYXlDbGlwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5VGFwZUN1ZSgpO1xuICAgICAgdGhpcy5hdWRpb1BsYXlpbmdUaW1lciA9IDEuNjtcbiAgICAgIHRoaXMuZ2FtZS5pbnNwZWN0QXVkaW9DbGlwKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkluc3BlY3RBdWRpby5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmdhbWUuaW5zcGVjdEF1ZGlvQ2xpcCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5SZXN0b3JlQXVkaW8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5nYW1lLnJlc3RvcmVBdWRpb0NvbnRleHQoKSkge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDaGltZSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5idG5OZXh0Q2FzZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVBhcGVyKCk7XG4gICAgICB0aGlzLmdhbWUuYWR2YW5jZVRvTmV4dENhc2UoKTtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0cyBmb3IgZmFzdCBkZXNrdG9wIHBsYXlcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAoZS5rZXkgPT09ICdtJyB8fCBlLmtleSA9PT0gJ00nKSB7XG4gICAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLnVwZGF0ZU11dGVMYWJlbCgpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0VzY2FwZScgJiYgIXRoaXMub3ZlcmxheUhlbHAuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgICB0aGlzLm92ZXJsYXlIZWxwLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICB0aGlzLmdhbWUucGF1c2VkID0gZmFsc2U7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnRW50ZXInICYmIHRoaXMuZ2FtZS5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgc3RhcnRBY3Rpb24oKTtcbiAgICAgIH0gZWxzZSBpZiAoKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpICYmIHRoaXMuZ2FtZS5zY3JlZW4gPT09ICd2ZXJkaWN0Jykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVBhcGVyKCk7XG4gICAgICAgIHRoaXMuZ2FtZS5hZHZhbmNlVG9OZXh0Q2FzZSgpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kR2FtZUV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmdhbWUub24oJ3N0YXRlQ2hhbmdlJywgKCkgPT4gdGhpcy5yZW5kZXJIdWRBbmREeW5hbWljKCkpO1xuXG4gICAgdGhpcy5nYW1lLm9uKCdjYXNlTG9hZGVkJywgKGFjdGl2ZSkgPT4ge1xuICAgICAgdGhpcy5hdWRpb1BsYXlpbmdUaW1lciA9IDA7XG4gICAgICB0aGlzLmRvc3NpZXJDYXJkLmNsYXNzTGlzdC5yZW1vdmUoJ3NsaWRlLWluJyk7XG4gICAgICB2b2lkIHRoaXMuZG9zc2llckNhcmQub2Zmc2V0V2lkdGg7XG4gICAgICB0aGlzLmRvc3NpZXJDYXJkLmNsYXNzTGlzdC5hZGQoJ3NsaWRlLWluJyk7XG4gICAgICB0aGlzLnJlbmRlckNhc2VGdWxsKGFjdGl2ZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmdhbWUub24oJ2NvcnJvYm9yYXRpb25VcGRhdGUnLCAoc3VjY2VzcykgPT4ge1xuICAgICAgaWYgKHN1Y2Nlc3MpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2hpbWUoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUFsZXJ0KCk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5nYW1lLmFjdGl2ZUNhc2UpIHtcbiAgICAgICAgdGhpcy5yZW5kZXJTb3VyY2VzKHRoaXMuZ2FtZS5hY3RpdmVDYXNlKTtcbiAgICAgICAgdGhpcy5yZW5kZXJDaGVja2xpc3QodGhpcy5nYW1lLmFjdGl2ZUNhc2UpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5nYW1lLm9uKCdyaXZhbFNjb29wJywgKF9oZWFkbGluZSwgYnVybmVkKSA9PiB7XG4gICAgICBpZiAoYnVybmVkKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUNoaW1lKCk7XG4gICAgICAgIHRoaXMuZnguc3Bhd25GbG9hdGluZ1BvcHVwKHdpbmRvdy5pbm5lcldpZHRoICogMC41LCA5MiwgJ0ZMQVNIV0lSRSBCVVJORUQhJywgJyM0YWRlODAnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUFsZXJ0KCk7XG4gICAgICAgIHRoaXMuZnguc3Bhd25GbG9hdGluZ1BvcHVwKHdpbmRvdy5pbm5lcldpZHRoICogMC41LCA5MiwgJ0ZMQVNIV0lSRSBTQ09PUEVEIScsICcjZmI5MjNjJyk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmdhbWUub24oJ3ZlcmRpY3RSZWFkeScsIChvdXRjb21lKSA9PiB7XG4gICAgICBpZiAob3V0Y29tZS50cnVzdERlbHRhID49IDApIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2hpbWUoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUFsZXJ0KCk7XG4gICAgICB9XG4gICAgICB0aGlzLnJlbmRlclZlcmRpY3RNb2RhbChvdXRjb21lKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZ2FtZS5vbignc2hpZnRFbmRlZCcsIChvdXRjb21lcywgZmluYWxUcnVzdCwgZ3JhZGUpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNoaWZ0Q29tcGxldGUoZmluYWxUcnVzdCA+PSA3MCk7XG4gICAgICB0aGlzLnJlbmRlclN1bW1hcnlNb2RhbChvdXRjb21lcywgZmluYWxUcnVzdCwgZ3JhZGUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5nYW1lLm9uKCd0aWNrZXJBZGRlZCcsICgpID0+IHRoaXMucmVuZGVyVGlja2VyKCkpO1xuXG4gICAgdGhpcy5nYW1lLm9uKCdmeFBvcHVwJywgKHRleHQsIGNvbG9yKSA9PiB7XG4gICAgICB0aGlzLmZ4LnNwYXduRmxvYXRpbmdQb3B1cCh3aW5kb3cuaW5uZXJXaWR0aCAqIDAuNSwgd2luZG93LmlubmVySGVpZ2h0ICogMC40MiwgdGV4dCwgY29sb3IpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlTGFiZWwoKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gdGhpcy5hdWRpby5pc011dGVkKCkgPyAnTVVURScgOiAnU0ZYJztcbiAgfVxuXG4gIHB1YmxpYyB0aWNrKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLndhdmVUaW1lICs9IGR0O1xuICAgIGlmICh0aGlzLmF1ZGlvUGxheWluZ1RpbWVyID4gMCkge1xuICAgICAgdGhpcy5hdWRpb1BsYXlpbmdUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuYXVkaW9QbGF5aW5nVGltZXIgLSBkdCk7XG4gICAgfVxuICAgIGNvbnN0IGNsaXAgPSB0aGlzLmdhbWUuYWN0aXZlQ2FzZT8uYXVkaW9DbGlwO1xuICAgIGlmIChjbGlwICYmIHRoaXMuZ2FtZS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgZHJhd0F1ZGlvV2F2ZWZvcm0oXG4gICAgICAgIHRoaXMuYXVkaW9XYXZlQ2FudmFzLFxuICAgICAgICB0aGlzLndhdmVUaW1lLFxuICAgICAgICB0aGlzLmF1ZGlvUGxheWluZ1RpbWVyID4gMCxcbiAgICAgICAgY2xpcC5pc091dE9mQ29udGV4dCxcbiAgICAgICAgY2xpcC5jb250ZXh0UmVzdG9yZWQsXG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQWxsKCk6IHZvaWQge1xuICAgIHRoaXMucmVuZGVySHVkQW5kRHluYW1pYygpO1xuICAgIHRoaXMucmVuZGVyVGlja2VyKCk7XG4gICAgaWYgKHRoaXMuZ2FtZS5hY3RpdmVDYXNlKSB7XG4gICAgICB0aGlzLnJlbmRlckNhc2VGdWxsKHRoaXMuZ2FtZS5hY3RpdmVDYXNlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckh1ZEFuZER5bmFtaWMoKTogdm9pZCB7XG4gICAgY29uc3Qgc25hcCA9IHRoaXMuZ2FtZS5nZXRTbmFwc2hvdCgpO1xuICAgIHRoaXMuaHVkQ2FzZUNvdW50ZXIudGV4dENvbnRlbnQgPSBgV0lSRSAke01hdGgubWluKHNuYXAuY2FzZUluZGV4ICsgMSwgc25hcC50b3RhbENhc2VzKX0gLyAke3NuYXAudG90YWxDYXNlc31gO1xuXG4gICAgdGhpcy5odWRUcnVzdFZhbC50ZXh0Q29udGVudCA9IGAke3NuYXAucHVibGljVHJ1c3R9JWA7XG4gICAgdGhpcy5odWRUcnVzdEZpbGwuc3R5bGUud2lkdGggPSBgJHtzbmFwLnB1YmxpY1RydXN0fSVgO1xuICAgIHRoaXMuaHVkVHJ1c3RGaWxsLmNsYXNzTGlzdC50b2dnbGUoJ2xvdycsIHNuYXAucHVibGljVHJ1c3QgPCA0NSk7XG5cbiAgICB0aGlzLmh1ZFJpdmFsVmFsLnRleHRDb250ZW50ID0gYCR7c25hcC5yaXZhbFByb2dyZXNzfSVgO1xuICAgIHRoaXMuaHVkUml2YWxGaWxsLnN0eWxlLndpZHRoID0gYCR7c25hcC5yaXZhbFByb2dyZXNzfSVgO1xuXG4gICAgY29uc3QgbWlucyA9IE1hdGguZmxvb3Ioc25hcC5zaGlmdFRpbWVSZW1haW5pbmcgLyA2MCk7XG4gICAgY29uc3Qgc2VjcyA9IE1hdGguZmxvb3Ioc25hcC5zaGlmdFRpbWVSZW1haW5pbmcgJSA2MCk7XG4gICAgdGhpcy5odWRDbG9jay50ZXh0Q29udGVudCA9IGAke1N0cmluZyhtaW5zKS5wYWRTdGFydCgyLCAnMCcpfToke1N0cmluZyhzZWNzKS5wYWRTdGFydCgyLCAnMCcpfWA7XG4gICAgdGhpcy5odWRDbG9jay5jbGFzc0xpc3QudG9nZ2xlKCd1cmdlbnQnLCBzbmFwLnNoaWZ0VGltZVJlbWFpbmluZyA8PSAzNSk7XG5cbiAgICAvLyBPdmVybGF5IHZpc2liaWxpdHlcbiAgICBjb25zdCBkZXNrV29ya3NwYWNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Rlc2std29ya3NwYWNlJyk7XG4gICAgaWYgKGRlc2tXb3Jrc3BhY2UpIHtcbiAgICAgIGRlc2tXb3Jrc3BhY2Uuc3R5bGUudmlzaWJpbGl0eSA9IHNuYXAuc2NyZWVuID09PSAndGl0bGUnID8gJ2hpZGRlbicgOiAndmlzaWJsZSc7XG4gICAgfVxuICAgIHRoaXMub3ZlcmxheVRpdGxlLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNuYXAuc2NyZWVuICE9PSAndGl0bGUnKTtcbiAgICB0aGlzLm92ZXJsYXlWZXJkaWN0LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNuYXAuc2NyZWVuICE9PSAndmVyZGljdCcpO1xuICAgIHRoaXMub3ZlcmxheUdhbWVvdmVyLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNuYXAuc2NyZWVuICE9PSAnZ2FtZW92ZXInKTtcblxuICAgIGlmIChzbmFwLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiB0aGlzLmdhbWUuc2F2ZURhdGEuc2hpZnRzQ29tcGxldGVkID4gMCkge1xuICAgICAgdGhpcy50aXRsZUJlc3RSZWNvcmQuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnRpdGxlQmVzdFJlY29yZC50ZXh0Q29udGVudCA9IGBERVNLIFJFQ09SRDogJHt0aGlzLmdhbWUuc2F2ZURhdGEuYmVzdFRydXN0fSUgVFJVU1QgKCR7dGhpcy5nYW1lLnNhdmVEYXRhLmJlc3RHcmFkZX0pIFx1MjAyMiAke3RoaXMuZ2FtZS5zYXZlRGF0YS5zaGlmdHNDb21wbGV0ZWR9IFNISUZUJHt0aGlzLmdhbWUuc2F2ZURhdGEuc2hpZnRzQ29tcGxldGVkID4gMSA/ICdTJyA6ICcnfWA7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZ2FtZS5hY3RpdmVDYXNlICYmIHNuYXAuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMucmVuZGVyQ2hlY2tsaXN0KHRoaXMuZ2FtZS5hY3RpdmVDYXNlKTtcbiAgICAgIHRoaXMucmVuZGVySG9sZEJ1dHRvbih0aGlzLmdhbWUuYWN0aXZlQ2FzZSk7XG4gICAgICB0aGlzLnJlbmRlclBob3RvRXZpZGVuY2UodGhpcy5nYW1lLmFjdGl2ZUNhc2UpO1xuICAgICAgdGhpcy5yZW5kZXJBdWRpb0V2aWRlbmNlKHRoaXMuZ2FtZS5hY3RpdmVDYXNlKTtcbiAgICAgIHRoaXMucmVuZGVyRG9zc2llckJvZHkodGhpcy5nYW1lLmFjdGl2ZUNhc2UpO1xuICAgICAgdGhpcy5yZW5kZXJTb3VyY2VzKHRoaXMuZ2FtZS5hY3RpdmVDYXNlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckNhc2VGdWxsKGFjdGl2ZTogQWN0aXZlQ2FzZVN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgYyA9IGFjdGl2ZS5jYXNlRGF0YTtcbiAgICB0aGlzLmRvc3NpZXJVcmdlbmN5LnRleHRDb250ZW50ID0gYy51cmdlbmN5O1xuICAgIHRoaXMuZG9zc2llclVyZ2VuY3kuY2xhc3NOYW1lID0gYHVyZ2VuY3ktdGFnICR7Yy51cmdlbmN5fWA7XG4gICAgdGhpcy5kb3NzaWVyV2lyZS50ZXh0Q29udGVudCA9IGMud2lyZUNvZGU7XG4gICAgdGhpcy5kb3NzaWVyRGlzdHJpY3QudGV4dENvbnRlbnQgPSBjLmRpc3RyaWN0O1xuICAgIHRoaXMuZG9zc2llclRpbWUudGV4dENvbnRlbnQgPSBjLnJlY2VpdmVkVGltZTtcbiAgICB0aGlzLmRvc3NpZXJIZWFkbGluZS50ZXh0Q29udGVudCA9IGMuaGVhZGxpbmU7XG4gICAgdGhpcy5kZXNrTm90ZVRleHQudGV4dENvbnRlbnQgPSBjLmRlc2tOb3RlO1xuXG4gICAgdGhpcy5waG90b0ltZy5zcmMgPSBjLnBob3RvLmltYWdlUGF0aDtcbiAgICB0aGlzLnBob3RvQ2FwdGlvbi50ZXh0Q29udGVudCA9IGMucGhvdG8uY2FwdGlvbjtcblxuICAgIHRoaXMucmVuZGVyRG9zc2llckJvZHkoYWN0aXZlKTtcbiAgICB0aGlzLnJlbmRlclNvdXJjZXMoYWN0aXZlKTtcbiAgICB0aGlzLnJlbmRlclBob3RvRXZpZGVuY2UoYWN0aXZlKTtcbiAgICB0aGlzLnJlbmRlckF1ZGlvRXZpZGVuY2UoYWN0aXZlKTtcbiAgICB0aGlzLnJlbmRlckNoZWNrbGlzdChhY3RpdmUpO1xuICAgIHRoaXMucmVuZGVySG9sZEJ1dHRvbihhY3RpdmUpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJEb3NzaWVyQm9keShhY3RpdmU6IEFjdGl2ZUNhc2VTdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IGMgPSBhY3RpdmUuY2FzZURhdGE7XG4gICAgdGhpcy5kb3NzaWVyQm9keS5pbm5lckhUTUwgPSAnJztcblxuICAgIGZvciAoY29uc3Qgc2VnIG9mIGMuYm9keVNlZ21lbnRzKSB7XG4gICAgICBpZiAodHlwZW9mIHNlZyA9PT0gJ3N0cmluZycpIHtcbiAgICAgICAgdGhpcy5kb3NzaWVyQm9keS5hcHBlbmRDaGlsZChkb2N1bWVudC5jcmVhdGVUZXh0Tm9kZShzZWcpKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IHBocmFzZSA9IGFjdGl2ZS5waHJhc2VzLmZpbmQoKHApID0+IHAuaWQgPT09IHNlZy5waHJhc2VJZCk7XG4gICAgICAgIGlmICghcGhyYXNlKSBjb250aW51ZTtcbiAgICAgICAgaWYgKHBocmFzZS5maXhlZCkge1xuICAgICAgICAgIGNvbnN0IHNwYW4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICAgICAgc3Bhbi5jbGFzc05hbWUgPSAncGhyYXNlLWZpeGVkJztcbiAgICAgICAgICBzcGFuLnRleHRDb250ZW50ID0gcGhyYXNlLm5ldXRyYWw7XG4gICAgICAgICAgc3Bhbi50aXRsZSA9ICdFZGl0ZWQgdG8gbmV1dHJhbCwgYXR0cmlidXRlZCByZXBvcnRpbmcnO1xuICAgICAgICAgIHRoaXMuZG9zc2llckJvZHkuYXBwZW5kQ2hpbGQoc3Bhbik7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgICAgICBidG4uY2xhc3NOYW1lID0gJ3BocmFzZS1idG4nO1xuICAgICAgICAgIGJ0bi50ZXh0Q29udGVudCA9IHBocmFzZS5vcmlnaW5hbDtcbiAgICAgICAgICBidG4udGl0bGUgPSAnQ2xpY2sgdG8gZWRpdCBvdXQgYmlhcyAvIHVuYXR0cmlidXRlZCBjbGFpbSc7XG4gICAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICAgICAgaWYgKHRoaXMuZ2FtZS50b2dnbGVFZGl0UGhyYXNlKHBocmFzZS5pZCkpIHtcbiAgICAgICAgICAgICAgdGhpcy5hdWRpby5wbGF5RWRpdEZpeCgpO1xuICAgICAgICAgICAgICB0aGlzLmZ4LnNwYXduRmxvYXRpbmdQb3B1cChcbiAgICAgICAgICAgICAgICB3aW5kb3cuaW5uZXJXaWR0aCAqIDAuMjUsXG4gICAgICAgICAgICAgICAgd2luZG93LmlubmVySGVpZ2h0ICogMC40NSxcbiAgICAgICAgICAgICAgICAnQ09QWSBFRElURUQnLFxuICAgICAgICAgICAgICAgICcjNGFkZTgwJyxcbiAgICAgICAgICAgICAgKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICB0aGlzLmRvc3NpZXJCb2R5LmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCB1bmZpeGVkID0gYWN0aXZlLnBocmFzZXMuZmlsdGVyKChwKSA9PiAhcC5maXhlZCkubGVuZ3RoO1xuICAgIGlmIChhY3RpdmUucGhyYXNlcy5sZW5ndGggPT09IDApIHtcbiAgICAgIHRoaXMuZG9zc2llckVkaXRIaW50LnRleHRDb250ZW50ID0gJ0RyYWZ0IGNvcHkgcmVhZHMgbmV1dHJhbCBhbmQgYXR0cmlidXRlZFx1MjAxNHZlcmlmeSBzb3VyY2VzIGFuZCBldmlkZW5jZSBiZWZvcmUgc3RhbXBpbmcuJztcbiAgICAgIHRoaXMuZG9zc2llckVkaXRIaW50LmNsYXNzTGlzdC5hZGQoJ2FsbC1jbGVhbicpO1xuICAgIH0gZWxzZSBpZiAodW5maXhlZCA9PT0gMCkge1xuICAgICAgdGhpcy5kb3NzaWVyRWRpdEhpbnQudGV4dENvbnRlbnQgPSAnQWxsIGZsYWdnZWQgcGhyYXNpbmcgY2xlYW5lZCB0byBuZXV0cmFsLCBhdHRyaWJ1dGVkIHJlcG9ydGluZy4nO1xuICAgICAgdGhpcy5kb3NzaWVyRWRpdEhpbnQuY2xhc3NMaXN0LmFkZCgnYWxsLWNsZWFuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZG9zc2llckVkaXRIaW50LnRleHRDb250ZW50ID0gYCR7dW5maXhlZH0gc3VzcGVjdCBwaHJhc2Uke3VuZml4ZWQgPiAxID8gJ3MnIDogJyd9IGhpZ2hsaWdodGVkIGluIGFtYmVyIFx1MjAxNCBjbGljayB0byByZXdyaXRlIG5ldXRyYWxseS5gO1xuICAgICAgdGhpcy5kb3NzaWVyRWRpdEhpbnQuY2xhc3NMaXN0LnJlbW92ZSgnYWxsLWNsZWFuJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTb3VyY2VzKGFjdGl2ZTogQWN0aXZlQ2FzZVN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgY291bnQgPSBhY3RpdmUuc291cmNlcy5sZW5ndGg7XG4gICAgdGhpcy5zb3VyY2VDb3VudEJhZGdlLnRleHRDb250ZW50ID0gYCR7Y291bnR9IFNPVVJDRSR7Y291bnQgPT09IDEgPyAnJyA6ICdTJ31gO1xuICAgIGlmIChhY3RpdmUuY29ycm9ib3JhdGlvbkZhaWxlZCkge1xuICAgICAgdGhpcy5zb3VyY2VDb3VudEJhZGdlLmNsYXNzTmFtZSA9ICdzdGF0dXMtcGlsbCBiYWQnO1xuICAgICAgdGhpcy5zb3VyY2VDb3VudEJhZGdlLnRleHRDb250ZW50ID0gJ1VOVkVSSUZJRUQnO1xuICAgIH0gZWxzZSBpZiAoYWN0aXZlLmNoZWNrbGlzdC5jb3Jyb2JvcmF0aW9uKSB7XG4gICAgICB0aGlzLnNvdXJjZUNvdW50QmFkZ2UuY2xhc3NOYW1lID0gJ3N0YXR1cy1waWxsIG9rJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zb3VyY2VDb3VudEJhZGdlLmNsYXNzTmFtZSA9ICdzdGF0dXMtcGlsbCB3YXJuJztcbiAgICB9XG5cbiAgICB0aGlzLnNvdXJjZUxpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBzIG9mIGFjdGl2ZS5zb3VyY2VzKSB7XG4gICAgICBjb25zdCByb3cgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHJvdy5jbGFzc05hbWUgPSAnc291cmNlLXJvdyc7XG4gICAgICBjb25zdCBzdGF0dXNMYWJlbCA9XG4gICAgICAgIHMuc3RhdHVzID09PSAnYW5vbnltb3VzJyA/ICdBTk9OWU1PVVMnIDogcy5zdGF0dXMgPT09ICdvZmZpY2lhbC1kb2MnID8gJ09GRklDSUFMIERPQycgOiAnT04tUkVDT1JEJztcbiAgICAgIHJvdy5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJzb3VyY2UtdG9wXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJzb3VyY2UtbmFtZVwiPiR7cy5uYW1lfTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInNvdXJjZS10YWcgJHtzLnN0YXR1c31cIj4ke3N0YXR1c0xhYmVsfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzb3VyY2Utcm9sZVwiPiR7cy5yb2xlfTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic291cmNlLXN1bW1hcnlcIj4ke3Muc3VtbWFyeX08L2Rpdj5cbiAgICAgIGA7XG4gICAgICB0aGlzLnNvdXJjZUxpc3QuYXBwZW5kQ2hpbGQocm93KTtcbiAgICB9XG5cbiAgICBpZiAoYWN0aXZlLmNvcnJvYm9yYXRpb25QZW5kaW5nVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmNvcnJvYm9yYXRpb25CYW5uZXIuY2xhc3NOYW1lID0gJ2NvcnJvYm9yYXRpb24tYmFubmVyIHBlbmRpbmcnO1xuICAgICAgdGhpcy5jb3Jyb2JvcmF0aW9uQmFubmVyLnRleHRDb250ZW50ID0gJ0NvbnRhY3RpbmcgaW5kZXBlbmRlbnQgc291cmNlcyAmIGNoZWNraW5nIHB1YmxpYyByZWNvcmRzLi4uJztcbiAgICB9IGVsc2UgaWYgKGFjdGl2ZS5jb3Jyb2JvcmF0aW9uTm90ZSkge1xuICAgICAgdGhpcy5jb3Jyb2JvcmF0aW9uQmFubmVyLmNsYXNzTmFtZSA9IGBjb3Jyb2JvcmF0aW9uLWJhbm5lciAke2FjdGl2ZS5jb3Jyb2JvcmF0aW9uRmFpbGVkID8gJ2ZhaWwnIDogJ3N1Y2Nlc3MnfWA7XG4gICAgICB0aGlzLmNvcnJvYm9yYXRpb25CYW5uZXIudGV4dENvbnRlbnQgPSBhY3RpdmUuY29ycm9ib3JhdGlvbk5vdGU7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY29ycm9ib3JhdGlvbkJhbm5lci5jbGFzc05hbWUgPSAnY29ycm9ib3JhdGlvbi1iYW5uZXIgaGlkZGVuJztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclBob3RvRXZpZGVuY2UoYWN0aXZlOiBBY3RpdmVDYXNlU3RhdGUgfCBudWxsKTogdm9pZCB7XG4gICAgaWYgKCFhY3RpdmUpIHJldHVybjtcbiAgICBjb25zdCBwaG90byA9IGFjdGl2ZS5waG90bztcblxuICAgIHRoaXMucGhvdG9GcmFtZS5jbGFzc0xpc3QudG9nZ2xlKCdyZW1vdmVkJywgcGhvdG8uZmxhZ2dlZFJlbW92ZWQpO1xuICAgIHRoaXMucGhvdG9SZW1vdmVkU3RhbXAuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXBob3RvLmZsYWdnZWRSZW1vdmVkKTtcbiAgICB0aGlzLmJ0bkZsYWdQaG90by50ZXh0Q29udGVudCA9IHBob3RvLmZsYWdnZWRSZW1vdmVkID8gJ1Jlc3RvcmUgUGhvdG8nIDogJ0ZsYWcgJiBSZW1vdmUnO1xuXG4gICAgaWYgKHBob3RvLmZsYWdnZWRSZW1vdmVkKSB7XG4gICAgICB0aGlzLnBob3RvU3RhdHVzQmFkZ2UudGV4dENvbnRlbnQgPSAnUkVNT1ZFRCc7XG4gICAgICB0aGlzLnBob3RvU3RhdHVzQmFkZ2UuY2xhc3NOYW1lID0gcGhvdG8uaXNNYW5pcHVsYXRlZE9yUmVjeWNsZWQgPyAnc3RhdHVzLXBpbGwgb2snIDogJ3N0YXR1cy1waWxsIHdhcm4nO1xuICAgIH0gZWxzZSBpZiAocGhvdG8uaW5zcGVjdGVkKSB7XG4gICAgICB0aGlzLnBob3RvU3RhdHVzQmFkZ2UudGV4dENvbnRlbnQgPSBwaG90by5pc01hbmlwdWxhdGVkT3JSZWN5Y2xlZCA/ICdNSVNNQVRDSCEnIDogJ0VYSUYgVkVSSUZJRUQnO1xuICAgICAgdGhpcy5waG90b1N0YXR1c0JhZGdlLmNsYXNzTmFtZSA9IHBob3RvLmlzTWFuaXB1bGF0ZWRPclJlY3ljbGVkID8gJ3N0YXR1cy1waWxsIGJhZCcgOiAnc3RhdHVzLXBpbGwgb2snO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnBob3RvU3RhdHVzQmFkZ2UudGV4dENvbnRlbnQgPSAnVU5JTlNQRUNURUQnO1xuICAgICAgdGhpcy5waG90b1N0YXR1c0JhZGdlLmNsYXNzTmFtZSA9ICdzdGF0dXMtcGlsbCBuZXV0cmFsJztcbiAgICB9XG5cbiAgICBpZiAocGhvdG8uaW5zcGVjdGVkKSB7XG4gICAgICB0aGlzLmV4aWZQYW5lbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZXhpZlBhbmVsLmNsYXNzTGlzdC50b2dnbGUoJ21pc21hdGNoJywgcGhvdG8uaXNNYW5pcHVsYXRlZE9yUmVjeWNsZWQpO1xuICAgICAgdGhpcy5leGlmUGFuZWwuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZXhpZi1yb3dcIj48c3BhbiBjbGFzcz1cImV4aWYta2V5XCI+REFURTo8L3NwYW4+PHNwYW4+JHtwaG90by5leGlmLnRpbWVzdGFtcH08L3NwYW4+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJleGlmLXJvd1wiPjxzcGFuIGNsYXNzPVwiZXhpZi1rZXlcIj5MT0M6PC9zcGFuPjxzcGFuPiR7cGhvdG8uZXhpZi5sb2NhdGlvbn08L3NwYW4+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJleGlmLXJvd1wiPjxzcGFuIGNsYXNzPVwiZXhpZi1rZXlcIj5MSUdIVDo8L3NwYW4+PHNwYW4+JHtwaG90by5leGlmLmxpZ2h0aW5nfTwvc3Bhbj48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImV4aWYtcm93XCI+PHNwYW4gY2xhc3M9XCJleGlmLWtleVwiPlRBRzo8L3NwYW4+PHNwYW4+JHtwaG90by5leGlmLnNvdXJjZVRhZ308L3NwYW4+PC9kaXY+XG4gICAgICAgICR7cGhvdG8uaXNNYW5pcHVsYXRlZE9yUmVjeWNsZWQgPyBgPGRpdiBjbGFzcz1cImV4aWYtYWxlcnRcIj5cdTI2QTAgJHtwaG90by5taXNtYXRjaFJlYXNvbn08L2Rpdj5gIDogJyd9XG4gICAgICBgO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmV4aWZQYW5lbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckF1ZGlvRXZpZGVuY2UoYWN0aXZlOiBBY3RpdmVDYXNlU3RhdGUgfCBudWxsKTogdm9pZCB7XG4gICAgaWYgKCFhY3RpdmUgfHwgIWFjdGl2ZS5hdWRpb0NsaXApIHtcbiAgICAgIHRoaXMuYXVkaW9DYXJkLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBjbGlwID0gYWN0aXZlLmF1ZGlvQ2xpcDtcbiAgICB0aGlzLmF1ZGlvQ2FyZC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmF1ZGlvU3BlYWtlci50ZXh0Q29udGVudCA9IGAke2NsaXAuc3BlYWtlcn0gKCR7Y2xpcC5kdXJhdGlvbkxhYmVsfSlgO1xuICAgIHRoaXMuYXVkaW9TcGVha2VyLmNsYXNzTmFtZSA9XG4gICAgICBjbGlwLmNvbnRleHRSZXN0b3JlZCB8fCAoY2xpcC5pbnNwZWN0ZWQgJiYgIWNsaXAuaXNPdXRPZkNvbnRleHQpXG4gICAgICAgID8gJ3N0YXR1cy1waWxsIG9rJ1xuICAgICAgICA6IGNsaXAuaW5zcGVjdGVkICYmIGNsaXAuaXNPdXRPZkNvbnRleHRcbiAgICAgICAgICA/ICdzdGF0dXMtcGlsbCBiYWQnXG4gICAgICAgICAgOiAnc3RhdHVzLXBpbGwgbmV1dHJhbCc7XG5cbiAgICB0aGlzLmF1ZGlvRHJhZnRRdW90ZS50ZXh0Q29udGVudCA9IGNsaXAuY29udGV4dFJlc3RvcmVkICYmIGNsaXAuZml4ZWRRdW90ZVxuICAgICAgPyBgVXBkYXRlZCBBdHRyaWJ1dGlvbjogJHtjbGlwLmZpeGVkUXVvdGV9YFxuICAgICAgOiBgRHJhZnQgUXVvdGU6ICR7Y2xpcC5kcmFmdFF1b3RlfWA7XG5cbiAgICBpZiAoY2xpcC5pbnNwZWN0ZWQpIHtcbiAgICAgIHRoaXMuYXVkaW9UcmFuc2NyaXB0LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5hdWRpb1RyYW5zY3JpcHQuY2xhc3NMaXN0LnRvZ2dsZSgnY2xlYW4nLCAhY2xpcC5pc091dE9mQ29udGV4dCB8fCBjbGlwLmNvbnRleHRSZXN0b3JlZCk7XG4gICAgICB0aGlzLmF1ZGlvVHJhbnNjcmlwdC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxzdHJvbmc+RnVsbCBWZXJiYXRpbSBUcmFuc2NyaXB0Ojwvc3Ryb25nPiAke2NsaXAuZnVsbFRyYW5zY3JpcHR9XG4gICAgICAgICR7Y2xpcC5pc091dE9mQ29udGV4dCAmJiAhY2xpcC5jb250ZXh0UmVzdG9yZWQgPyBgPGRpdiBjbGFzcz1cImV4aWYtYWxlcnRcIj5cdTI2QTAgJHtjbGlwLmNvbnRleHRJc3N1ZVJlYXNvbn08L2Rpdj5gIDogJyd9XG4gICAgICBgO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmF1ZGlvVHJhbnNjcmlwdC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICB0aGlzLmJ0blJlc3RvcmVBdWRpby5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhKGNsaXAuaW5zcGVjdGVkICYmIGNsaXAuaXNPdXRPZkNvbnRleHQgJiYgIWNsaXAuY29udGV4dFJlc3RvcmVkKSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckNoZWNrbGlzdChhY3RpdmU6IEFjdGl2ZUNhc2VTdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IGMgPSBhY3RpdmUuY2hlY2tsaXN0O1xuICAgIGNvbnN0IHNldFJvdyA9IChyb3c6IEhUTUxFbGVtZW50LCBvazogYm9vbGVhbiwgZmFpbGVkID0gZmFsc2UpID0+IHtcbiAgICAgIHJvdy5jbGFzc0xpc3QudG9nZ2xlKCdjaGVja2VkJywgb2sgJiYgIWZhaWxlZCk7XG4gICAgICByb3cuY2xhc3NMaXN0LnRvZ2dsZSgnZmFpbGVkJywgZmFpbGVkKTtcbiAgICAgIGNvbnN0IGJveCA9IHJvdy5xdWVyeVNlbGVjdG9yKCcuY2hrLWJveCcpO1xuICAgICAgaWYgKGJveCkgYm94LnRleHRDb250ZW50ID0gZmFpbGVkID8gJ1x1MjcxNScgOiBvayA/ICdcdTI3MTMnIDogJ1x1MjVDQic7XG4gICAgfTtcblxuICAgIHNldFJvdyh0aGlzLmNoa0F0dHJpYnV0aW9uLCBjLmF0dHJpYnV0aW9uKTtcbiAgICBzZXRSb3codGhpcy5jaGtDb3Jyb2JvcmF0aW9uLCBjLmNvcnJvYm9yYXRpb24sIGFjdGl2ZS5jb3Jyb2JvcmF0aW9uRmFpbGVkKTtcbiAgICBzZXRSb3codGhpcy5jaGtQaG90bywgYy5waG90b1ZlcmlmaWVkKTtcbiAgICBzZXRSb3codGhpcy5jaGtOZXV0cmFsLCBjLm5ldXRyYWxMYW5ndWFnZSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckhvbGRCdXR0b24oYWN0aXZlOiBBY3RpdmVDYXNlU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBjb3N0ID0gYWN0aXZlLmNhc2VEYXRhLmNvcnJvYm9yYXRpb25SZXN1bHQuY29zdFNlY29uZHM7XG4gICAgaWYgKGFjdGl2ZS5jb3Jyb2JvcmF0aW9uUGVuZGluZ1RpbWVyID4gMCkge1xuICAgICAgdGhpcy5idG5Ib2xkLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYnRuSG9sZFN1Yi50ZXh0Q29udGVudCA9ICdDYWxsaW5nIFNvdXJjZXMuLi4nO1xuICAgIH0gZWxzZSBpZiAoYWN0aXZlLmNvcnJvYm9yYXRpb25SZXF1ZXN0ZWQpIHtcbiAgICAgIHRoaXMuYnRuSG9sZC5kaXNhYmxlZCA9IHRydWU7XG4gICAgICB0aGlzLmJ0bkhvbGRTdWIudGV4dENvbnRlbnQgPSBhY3RpdmUuY29ycm9ib3JhdGlvbkZhaWxlZCA/ICdObyBDb25maXJtYXRpb24gRm91bmQnIDogJ0NvcnJvYm9yYXRpb24gQ29tcGxldGUnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmJ0bkhvbGQuZGlzYWJsZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMuYnRuSG9sZFN1Yi50ZXh0Q29udGVudCA9IGFjdGl2ZS5jYXNlRGF0YS5uZWVkc0NvcnJvYm9yYXRpb25cbiAgICAgICAgPyBgUmVxdWVzdCAybmQgU291cmNlICgtJHtjb3N0fXMpYFxuICAgICAgICA6IGBEb3VibGUtQ2hlY2sgKC0ke2Nvc3R9cylgO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVGlja2VyKCk6IHZvaWQge1xuICAgIGNvbnN0IGhhc2ggPSB0aGlzLmdhbWUudGlja2VyLm1hcCgodCkgPT4gYCR7dC5pZH06JHt0LnRhZ31gKS5qb2luKCd8Jyk7XG4gICAgaWYgKGhhc2ggPT09IHRoaXMubGFzdFRpY2tlckhhc2gpIHJldHVybjtcbiAgICB0aGlzLmxhc3RUaWNrZXJIYXNoID0gaGFzaDtcblxuICAgIGNvbnN0IGl0ZW1zID0gWy4uLnRoaXMuZ2FtZS50aWNrZXIsIC4uLnRoaXMuZ2FtZS50aWNrZXJdOyAvLyBkdXBsaWNhdGUgZm9yIHNlYW1sZXNzIG1hcnF1ZWUgbG9vcFxuICAgIHRoaXMudGlja2VyVHJhY2suaW5uZXJIVE1MID0gaXRlbXNcbiAgICAgIC5tYXAoXG4gICAgICAgICh0KSA9PlxuICAgICAgICAgIGA8c3BhbiBjbGFzcz1cInRpY2tlci1zZWdcIj48c3BhbiBjbGFzcz1cInRpY2tlci10YWcgJHt0LnRhZ31cIj4ke3QudGFnfTwvc3Bhbj48c3Bhbj4ke3QudGV4dH08L3NwYW4+PC9zcGFuPmAsXG4gICAgICApXG4gICAgICAuam9pbignJyk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclZlcmRpY3RNb2RhbChvdXRjb21lOiBDYXNlT3V0Y29tZSk6IHZvaWQge1xuICAgIGNvbnN0IGJhZGdlTWFwOiBSZWNvcmQ8Q2FzZU91dGNvbWVbJ2dyYWRlJ10sIHsgbGFiZWw6IHN0cmluZzsgYmFkOiBib29sZWFuIH0+ID0ge1xuICAgICAgU0NPT1BfV0lOOiB7IGxhYmVsOiAnQ0xFQU4gU0NPT1AhJywgYmFkOiBmYWxzZSB9LFxuICAgICAgQ0xFQU46IHsgbGFiZWw6ICdQVUJMSVNIRUQgQ0xFQU4nLCBiYWQ6IGZhbHNlIH0sXG4gICAgICBLSUxMRURfQkFEOiB7IGxhYmVsOiAnUlVNT1IgS0lMTEVEJywgYmFkOiBmYWxzZSB9LFxuICAgICAgS0lMTEVEX0dPT0Q6IHsgbGFiZWw6ICdTVE9SWSBTUElLRUQnLCBiYWQ6IHRydWUgfSxcbiAgICAgIEZMQVdFRDogeyBsYWJlbDogJ1JFVFJBQ1RJT04gSVNTVUVEJywgYmFkOiB0cnVlIH0sXG4gICAgfTtcbiAgICBjb25zdCBiID0gYmFkZ2VNYXBbb3V0Y29tZS5ncmFkZV07XG4gICAgdGhpcy52ZXJkaWN0U3RhbXBCYWRnZS50ZXh0Q29udGVudCA9IGIubGFiZWw7XG4gICAgdGhpcy52ZXJkaWN0U3RhbXBCYWRnZS5jbGFzc0xpc3QudG9nZ2xlKCdiYWQnLCBiLmJhZCk7XG5cbiAgICB0aGlzLnZlcmRpY3RIZWFkbGluZS50ZXh0Q29udGVudCA9IG91dGNvbWUuaGVhZGxpbmU7XG4gICAgdGhpcy52ZXJkaWN0U3VtbWFyeS50ZXh0Q29udGVudCA9IG91dGNvbWUuc3VtbWFyeTtcblxuICAgIGNvbnN0IHNpZ24gPSBvdXRjb21lLnRydXN0RGVsdGEgPj0gMCA/ICcrJyA6ICcnO1xuICAgIHRoaXMudmVyZGljdFRydXN0UGlsbC50ZXh0Q29udGVudCA9IGAke3NpZ259JHtvdXRjb21lLnRydXN0RGVsdGF9IFBVQkxJQyBUUlVTVCAoTk9XICR7dGhpcy5nYW1lLnB1YmxpY1RydXN0fSUpYDtcbiAgICB0aGlzLnZlcmRpY3RUcnVzdFBpbGwuY2xhc3NMaXN0LnRvZ2dsZSgnbmVnJywgb3V0Y29tZS50cnVzdERlbHRhIDwgMCk7XG5cbiAgICB0aGlzLnZlcmRpY3RDYXVnaHRMaXN0LmlubmVySFRNTCA9IG91dGNvbWUuaXNzdWVzQ2F1Z2h0Lmxlbmd0aFxuICAgICAgPyBvdXRjb21lLmlzc3Vlc0NhdWdodC5tYXAoKHQpID0+IGA8bGk+JHt0fTwvbGk+YCkuam9pbignJylcbiAgICAgIDogJzxsaT5ObyB2ZXJpZmljYXRpb24gY2hlY2tzIGNvbXBsZXRlZC48L2xpPic7XG5cbiAgICBpZiAob3V0Y29tZS5pc3N1ZXNNaXNzZWQubGVuZ3RoID4gMCkge1xuICAgICAgdGhpcy52ZXJkaWN0TWlzc2VkQm94LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy52ZXJkaWN0TWlzc2VkTGlzdC5pbm5lckhUTUwgPSBvdXRjb21lLmlzc3Vlc01pc3NlZC5tYXAoKHQpID0+IGA8bGk+JHt0fTwvbGk+YCkuam9pbignJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudmVyZGljdE1pc3NlZEJveC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMudmVyZGljdE1pc3NlZExpc3QuaW5uZXJIVE1MID0gJzxsaT5aZXJvIGV0aGljcyBlcnJvcnMgXHUyMDE0IHNwb3RsZXNzIGVkaXRvcmlhbCBkZXNrITwvbGk+JztcbiAgICB9XG5cbiAgICBjb25zdCBpc0xhc3QgPSB0aGlzLmdhbWUuY2FzZUluZGV4ICsgMSA+PSB0aGlzLmdhbWUuY2FzZXMubGVuZ3RoIHx8IHRoaXMuZ2FtZS5wdWJsaWNUcnVzdCA8PSAwO1xuICAgIHRoaXMuYnRuTmV4dENhc2UudGV4dENvbnRlbnQgPSBpc0xhc3QgPyAnVklFVyBTSElGVCBTVU1NQVJZJyA6ICdORVhUIFdJUkUgUkVQT1JUJztcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU3VtbWFyeU1vZGFsKG91dGNvbWVzOiBDYXNlT3V0Y29tZVtdLCBmaW5hbFRydXN0OiBudW1iZXIsIGdyYWRlOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnN1bW1hcnlHcmFkZS50ZXh0Q29udGVudCA9IGdyYWRlO1xuICAgIHRoaXMuc3RhdFRydXN0LnRleHRDb250ZW50ID0gYCR7ZmluYWxUcnVzdH0lYDtcbiAgICB0aGlzLnN0YXRDbGVhbi50ZXh0Q29udGVudCA9IFN0cmluZyhcbiAgICAgIG91dGNvbWVzLmZpbHRlcigobykgPT4gby5ncmFkZSA9PT0gJ0NMRUFOJyB8fCBvLmdyYWRlID09PSAnU0NPT1BfV0lOJykubGVuZ3RoLFxuICAgICk7XG4gICAgdGhpcy5zdGF0S2lsbHMudGV4dENvbnRlbnQgPSBTdHJpbmcob3V0Y29tZXMuZmlsdGVyKChvKSA9PiBvLmdyYWRlID09PSAnS0lMTEVEX0JBRCcpLmxlbmd0aCk7XG4gICAgdGhpcy5zdGF0UmV0cmFjdGlvbnMudGV4dENvbnRlbnQgPSBTdHJpbmcob3V0Y29tZXMuZmlsdGVyKChvKSA9PiBvLmdyYWRlID09PSAnRkxBV0VEJykubGVuZ3RoKTtcblxuICAgIHRoaXMuc3VtbWFyeUxlZGdlci5pbm5lckhUTUwgPSBvdXRjb21lc1xuICAgICAgLm1hcCgobykgPT4ge1xuICAgICAgICBjb25zdCBzaWduID0gby50cnVzdERlbHRhID49IDAgPyAnKycgOiAnJztcbiAgICAgICAgY29uc3QgcGlsbENsYXNzID0gby50cnVzdERlbHRhID49IDAgPyAnb2snIDogJ2JhZCc7XG4gICAgICAgIHJldHVybiBgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cImxlZGdlci1yb3dcIj5cbiAgICAgICAgICAgIDxzcGFuPiR7by5oZWFkbGluZX08L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0YXR1cy1waWxsICR7cGlsbENsYXNzfVwiPiR7c2lnbn0ke28udHJ1c3REZWx0YX0lPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICBgO1xuICAgICAgfSlcbiAgICAgIC5qb2luKCcnKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IERlc2tDYW52YXNGeCB9IGZyb20gJy4vY2FudmFzRngnO1xuaW1wb3J0IHsgVmVyaWZpY2F0aW9uRGVza0dhbWUgfSBmcm9tICcuL2dhbWUnO1xuaW1wb3J0IHsgTmV3c3Jvb21BdWRpbyB9IGZyb20gJy4vc2Z4JztcbmltcG9ydCB7IE5ld3Nyb29tVUkgfSBmcm9tICcuL3VpJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBmeENhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmeC1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudCB8IG51bGw7XG4gIGlmICghZnhDYW52YXMpIHRocm93IG5ldyBFcnJvcignTWlzc2luZyAjZngtY2FudmFzJyk7XG5cbiAgY29uc3QgYXVkaW8gPSBuZXcgTmV3c3Jvb21BdWRpbygpO1xuICB2b2lkIGF1ZGlvLnByZWxvYWQoKTtcblxuICBjb25zdCBmeCA9IG5ldyBEZXNrQ2FudmFzRngoZnhDYW52YXMpO1xuICBjb25zdCBnYW1lID0gbmV3IFZlcmlmaWNhdGlvbkRlc2tHYW1lKCk7XG4gIGNvbnN0IHVpID0gbmV3IE5ld3Nyb29tVUkoZ2FtZSwgYXVkaW8sIGZ4KTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyBoYW5kbGUgZm9yIHBsYXl0ZXN0aW5nIGFuZCBpbnNwZWN0aW9uXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBnYW1lLmdldFNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBnYW1lLnNpbShzZWNvbmRzKTtcbiAgICAgIGZ4LnVwZGF0ZShzZWNvbmRzKTtcbiAgICAgIGZ4LnJlbmRlcigpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBnYW1lLnBhdXNlZCA9IHRydWU7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBnYW1lLnBhdXNlZCA9IGZhbHNlO1xuICAgIH0sXG4gICAgc3RhcnRTaGlmdCgpIHtcbiAgICAgIGdhbWUuc3RhcnRTaGlmdCgpO1xuICAgIH0sXG4gICAgZ2V0QWN0aXZlQ2FzZSgpIHtcbiAgICAgIHJldHVybiBnYW1lLmFjdGl2ZUNhc2U7XG4gICAgfSxcbiAgfTtcblxuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgfVxuXG4gIGxldCBsYXN0VGltZSA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICBjb25zdCBmcmFtZSA9IChub3c6IG51bWJlcikgPT4ge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oKG5vdyAtIGxhc3RUaW1lKSAvIDEwMDAsIDAuMSk7XG4gICAgbGFzdFRpbWUgPSBub3c7XG5cbiAgICBnYW1lLnVwZGF0ZShkdCk7XG4gICAgdWkudGljayhkdCk7XG4gICAgZngudXBkYXRlKGR0KTtcbiAgICBmeC5yZW5kZXIoKTtcblxuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZShmcmFtZSk7XG4gIH07XG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZShmcmFtZSk7XG59XG5cbnZvaWQgYm9vdHN0cmFwKCk7XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJO0FBTXJDLFlBQUksQ0FBQyxJQUFJLE9BQU8sRUFBRSxVQUFXLFVBQVM7QUFBQSxNQUN4QztBQVdBLGVBQVMsR0FBRyxJQUFJLFNBQVMsTUFBTTtBQUM3QixhQUFLLEtBQUs7QUFDVixhQUFLLFVBQVU7QUFDZixhQUFLLE9BQU8sUUFBUTtBQUFBLE1BQ3RCO0FBYUEsZUFBUyxZQUFZLFNBQVMsT0FBTyxJQUFJLFNBQVMsTUFBTTtBQUN0RCxZQUFJLE9BQU8sT0FBTyxZQUFZO0FBQzVCLGdCQUFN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
