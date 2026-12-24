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

  // ../tmp/pf-build-phaser-shim-cRfGfc/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-cRfGfc/phaser-global-shim.cjs"(exports, module) {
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

  // src/systems/events.ts
  var deskEvents = new eventemitter3_default();

  // src/scenes/DeskScene.ts
  var DeskScene = class extends import_phaser.default.Scene {
    bgImage = null;
    lampGlow = null;
    inkwellProp = null;
    weightProp = null;
    sealProp = null;
    dustMotes = [];
    simTime = 0;
    onStampBound = (payload) => {
      this.playStampEffect(payload.xNorm ?? 0.5, payload.yNorm ?? 0.5);
    };
    onShimmerBound = (payload) => {
      this.playShimmerBurst(payload.xNorm ?? 0.5, payload.yNorm ?? 0.5, payload.color ?? 14201962);
    };
    onCaseSealedBound = () => {
      this.playCaseSealedFlourish();
    };
    constructor() {
      super({ key: "DeskScene" });
    }
    preload() {
      this.load.image("desk_slate", "assets/backgrounds/desk_slate.png");
      this.load.image("prop_inkwell_quill", "assets/sprites/prop_inkwell_quill.png");
      this.load.image("prop_wax_seal", "assets/sprites/prop_wax_seal.png");
      this.load.image("prop_brass_weight", "assets/sprites/prop_brass_weight.png");
      this.load.image("prop_dossier_folio", "assets/sprites/prop_dossier_folio.png");
    }
    create() {
      this.dustMotes = [];
      this.simTime = 0;
      this.bgImage = this.add.image(0, 0, "desk_slate").setOrigin(0.5, 0.5).setDepth(0);
      this.lampGlow = this.add.circle(0, 0, 320, 15911293, 0.08).setBlendMode(import_phaser.default.BlendModes.ADD).setDepth(1);
      this.weightProp = this.add.image(0, 0, "prop_brass_weight").setOrigin(0.5, 0.5).setDepth(3).setAlpha(0.92);
      this.inkwellProp = this.add.image(0, 0, "prop_inkwell_quill").setOrigin(0.5, 0.5).setDepth(3).setAlpha(0.94);
      this.sealProp = this.add.image(0, 0, "prop_wax_seal").setOrigin(0.5, 0.5).setDepth(3).setAlpha(0.88);
      const w = this.scale.width;
      const h = this.scale.height;
      for (let i = 0; i < 22; i++) {
        const r = import_phaser.default.Math.FloatBetween(1.2, 2.8);
        const baseAlpha = import_phaser.default.Math.FloatBetween(0.08, 0.24);
        const mote = this.add.circle(
          import_phaser.default.Math.FloatBetween(w * 0.08, w * 0.92),
          import_phaser.default.Math.FloatBetween(h * 0.08, h * 0.92),
          r,
          16243875,
          baseAlpha
        ).setDepth(4);
        this.dustMotes.push({
          graphic: mote,
          vx: import_phaser.default.Math.FloatBetween(-6, 6),
          vy: import_phaser.default.Math.FloatBetween(-4, -1.2),
          baseAlpha,
          phase: import_phaser.default.Math.FloatBetween(0, Math.PI * 2)
        });
      }
      this.layoutDesk(this.scale.width, this.scale.height);
      this.scale.on("resize", this.handleResize, this);
      deskEvents.on("desk:stamp", this.onStampBound);
      deskEvents.on("desk:shimmer", this.onShimmerBound);
      deskEvents.on("desk:case-sealed", this.onCaseSealedBound);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
        deskEvents.off("desk:stamp", this.onStampBound);
        deskEvents.off("desk:shimmer", this.onShimmerBound);
        deskEvents.off("desk:case-sealed", this.onCaseSealedBound);
        this.dustMotes = [];
      });
    }
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.simTime += dt;
      const w = this.scale.width;
      const h = this.scale.height;
      if (this.lampGlow) {
        this.lampGlow.setAlpha(0.065 + Math.sin(this.simTime * 0.85) * 0.02);
      }
      for (const mote of this.dustMotes) {
        mote.graphic.x += mote.vx * dt;
        mote.graphic.y += mote.vy * dt;
        mote.graphic.setAlpha(
          mote.baseAlpha * (0.65 + 0.35 * Math.sin(this.simTime * 1.4 + mote.phase))
        );
        if (mote.graphic.y < -10) {
          mote.graphic.y = h + 10;
          mote.graphic.x = import_phaser.default.Math.FloatBetween(w * 0.08, w * 0.92);
        }
        if (mote.graphic.x < -10) mote.graphic.x = w + 10;
        if (mote.graphic.x > w + 10) mote.graphic.x = -10;
      }
    }
    handleResize(gameSize) {
      this.layoutDesk(gameSize.width, gameSize.height);
    }
    layoutDesk(width, height) {
      if (!this.bgImage) return;
      const scaleX = width / this.bgImage.width;
      const scaleY = height / this.bgImage.height;
      const coverScale = Math.max(scaleX, scaleY);
      this.bgImage.setPosition(width * 0.5, height * 0.5).setScale(coverScale);
      if (this.lampGlow) {
        this.lampGlow.setPosition(width * 0.5, height * 0.16).setRadius(Math.max(width, height) * 0.38);
      }
      const compact = width < 920 || height < 500;
      const propScale = compact ? 0.24 : Math.min(0.42, Math.max(0.28, width / 3200));
      if (this.weightProp) {
        this.weightProp.setPosition(compact ? 36 : 54, height - (compact ? 34 : 52)).setScale(propScale * 0.95).setVisible(width >= 680);
      }
      if (this.inkwellProp) {
        this.inkwellProp.setPosition(width - (compact ? 42 : 66), height - (compact ? 38 : 58)).setScale(propScale * 1.1).setVisible(width >= 680);
      }
      if (this.sealProp) {
        this.sealProp.setPosition(width - (compact ? 40 : 62), compact ? 74 : 96).setScale(propScale * 0.78).setRotation(-0.14).setVisible(width >= 960);
      }
    }
    playStampEffect(xNorm, yNorm) {
      const x = this.scale.width * xNorm;
      const y = this.scale.height * yNorm;
      const stamp = this.add.image(x, y, "prop_wax_seal").setDepth(20).setScale(0.7).setAlpha(0.95).setRotation(import_phaser.default.Math.FloatBetween(-0.18, 0.18));
      this.tweens.add({
        targets: stamp,
        scale: 0.36,
        duration: 170,
        ease: "Back.easeOut",
        onComplete: () => {
          this.playShimmerBurst(xNorm, yNorm, 14201962);
          this.tweens.add({
            targets: stamp,
            alpha: 0,
            scale: 0.42,
            delay: 420,
            duration: 380,
            ease: "Sine.easeInOut",
            onComplete: () => stamp.destroy()
          });
        }
      });
    }
    playShimmerBurst(xNorm, yNorm, color) {
      const cx = this.scale.width * xNorm;
      const cy = this.scale.height * yNorm;
      for (let i = 0; i < 14; i++) {
        const angle = Math.PI * 2 * i / 14 + import_phaser.default.Math.FloatBetween(-0.18, 0.18);
        const dist = import_phaser.default.Math.FloatBetween(28, 76);
        const dot = this.add.circle(cx, cy, import_phaser.default.Math.FloatBetween(2, 4.2), color, 0.85).setDepth(19);
        this.tweens.add({
          targets: dot,
          x: cx + Math.cos(angle) * dist,
          y: cy + Math.sin(angle) * dist,
          alpha: 0,
          scale: 0.3,
          duration: import_phaser.default.Math.Between(420, 680),
          ease: "Cubic.easeOut",
          onComplete: () => dot.destroy()
        });
      }
    }
    playCaseSealedFlourish() {
      this.playStampEffect(0.5, 0.46);
      this.time.delayedCall(150, () => {
        this.playShimmerBurst(0.35, 0.48, 15255419);
        this.playShimmerBurst(0.65, 0.48, 13060682);
      });
    }
  };

  // src/data/documents.ts
  var CIVIC_DOCUMENTS = [
    {
      id: "colonial-charter",
      romanNumeral: "Case I",
      title: "The Colonial Charter of Rights",
      eraLabel: "Circa 1689 \xB7 Foundational Charter",
      subtitle: "Consent of the Governed, Assembly Taxation, and Habeas Safeguards",
      archiveCode: "ARC-1689-A",
      clauses: [
        {
          id: "cc-1",
          sectionLabel: "Article I \xB7 Opening Declaration",
          archaicText: "Whereas the welfare of this Commonwealth resteth upon the mutual covenant of free inhabitants, we do ordain this Charter to secure lawful order, impartial justice, and the enduring liberty of posterity.",
          keyPhrase: "we do ordain this Charter to secure lawful order, impartial justice",
          part: "preamble",
          plainSummary: "Establishes the charter\u2019s core purpose: lawful order, fair justice, and lasting liberty.",
          options: [
            {
              id: "cc-1-a",
              text: "States that the charter is created by mutual agreement to guarantee fair justice and lasting public liberty.",
              isCorrect: true,
              hint: ""
            },
            {
              id: "cc-1-b",
              text: "Grants the Governor emergency authority to suspend local courts during times of civil unrest.",
              isCorrect: false,
              hint: 'Look at the opening words "Whereas... we do ordain this Charter to secure." It states the charter\u2019s broad purpose rather than granting emergency power.'
            },
            {
              id: "cc-1-c",
              text: "Requires every coastal town to contribute an annual shipping levy to the royal treasury.",
              isCorrect: false,
              hint: "No tax or shipping levy is mentioned here\u2014this passage sets out the overarching ideals behind the charter."
            }
          ],
          explanation: 'Opening phrases like "Whereas... we do ordain" signal a Preamble: they frame the charter\u2019s legitimacy and purpose without yet granting a specific operational power.'
        },
        {
          id: "cc-2",
          sectionLabel: "Article II \xB7 Statement of Redress",
          archaicText: "Seeing that Crown magistrates have heretofore levied customs without common consent and dissolved elected councils at mere pleasure, we affirm that legitimate rule derives solely from the consent of the governed.",
          keyPhrase: "levied customs without common consent and dissolved elected councils",
          part: "grievances",
          plainSummary: "Documents past royal abuses and affirms that lawful authority requires public consent.",
          options: [
            {
              id: "cc-2-a",
              text: "Lists past abuses\u2014unapproved taxes and dissolved assemblies\u2014and declares that valid government requires public consent.",
              isCorrect: true,
              hint: ""
            },
            {
              id: "cc-2-b",
              text: "Authorizes Crown magistrates to collect customs duties whenever local councils fail to convene.",
              isCorrect: false,
              hint: 'Re-read "heretofore levied... without common consent." The clause criticizes that practice as an abuse rather than approving it.'
            },
            {
              id: "cc-2-c",
              text: "Establishes a permanent admiralty court to settle disputes between harbor merchants.",
              isCorrect: false,
              hint: "This passage does not create a court; it records grievances and states a foundational civic principle."
            }
          ],
          explanation: 'By naming concrete past abuses ("heretofore levied customs without common consent") and pairing them with a governing principle ("consent of the governed"), this clause serves as Grievances / Principles.'
        },
        {
          id: "cc-3",
          sectionLabel: "Article III \xB7 Assembly Authority",
          archaicText: "The General Assembly, duly chosen by the freemen of each shire, shall hold sole power to assess public rates, charter municipal roads, and appropriate funds for the common defense.",
          keyPhrase: "shall hold sole power to assess public rates... and appropriate funds",
          part: "powers",
          plainSummary: "Gives the elected Assembly exclusive authority to levy taxes and fund public works and defense.",
          options: [
            {
              id: "cc-3-a",
              text: "Grants the elected Assembly exclusive authority to levy taxes, fund infrastructure, and allocate defense budgets.",
              isCorrect: true,
              hint: ""
            },
            {
              id: "cc-3-b",
              text: "Forbids the General Assembly from spending public revenue on road construction or defense.",
              isCorrect: false,
              hint: 'Notice "shall hold sole power to assess... and appropriate." That is an affirmative grant of authority, not a prohibition.'
            },
            {
              id: "cc-3-c",
              text: "Allows the Governor to veto any local election held within the coastal shires.",
              isCorrect: false,
              hint: "The clause focuses on what the General Assembly is empowered to do\u2014taxing and appropriating funds."
            }
          ],
          explanation: '"Shall hold sole power to..." is classic Enumerated Powers language: it explicitly assigns taxing and spending authority to the representative legislature.'
        },
        {
          id: "cc-4",
          sectionLabel: "Article IV \xB7 Safeguard of Liberty",
          archaicText: "No person within this jurisdiction shall be seized, held in ward, or stripped of freehold estate save by written warrant specifying the charge and by lawful judgment of an impartial jury of peers.",
          keyPhrase: "No person... shall be seized... save by written warrant... and impartial jury",
          part: "limitations",
          plainSummary: "Bars officials from arresting people or seizing property without a specific warrant and jury trial.",
          options: [
            {
              id: "cc-4-a",
              text: "Prohibits officials from detaining residents or taking property unless they have a specific written warrant and a jury\u2019s verdict.",
              isCorrect: true,
              hint: ""
            },
            {
              id: "cc-4-b",
              text: "Empowers sheriffs to hold suspects indefinitely while awaiting testimony from harbor witnesses.",
              isCorrect: false,
              hint: 'Watch the negative qualifier "No person... shall be seized... save by." It places a strict limit on detention.'
            },
            {
              id: "cc-4-c",
              text: "Requires every property owner to serve on a jury twice each calendar year.",
              isCorrect: false,
              hint: "This clause protects residents from arbitrary arrest and seizure rather than imposing a yearly jury quota."
            }
          ],
          explanation: 'Negative phrasing ("No person... shall be... save by") signals a Limitation: it carves out a protected zone of personal liberty that officials cannot cross without due process.'
        }
      ],
      checks: [
        {
          id: "cc-chk-1",
          clauseId: "cc-3",
          clauseSummary: "Assembly holds sole power to assess taxes and appropriate public funds.",
          oversightId: "cc-ov-1",
          oversightTitle: "Regular Shire Elections",
          oversightDetail: "Voters can replace Assembly members who impose unfair or excessive public rates.",
          explanation: "Granting taxing power exclusively to an elected Assembly checks executive overreach, while regular shire elections keep the Assembly accountable to taxpayers."
        },
        {
          id: "cc-chk-2",
          clauseId: "cc-4",
          clauseSummary: "No detention or property seizure without written warrant and impartial jury.",
          oversightId: "cc-ov-2",
          oversightTitle: "Independent Magistrate & Jury Review",
          oversightDetail: "Courts must review written charges and empanel peers before liberty or estate is taken.",
          explanation: "Requiring both a written judicial warrant and an impartial jury prevents executive officers from acting as sole accuser and judge."
        }
      ],
      scenarios: [
        {
          id: "cc-sc-1",
          title: "Harbor Port Tariff Decree",
          contextTag: "Fiscal Authority Dispute",
          narrative: "During a winter recess, the Royal Governor issues a unilateral proclamation imposing a 5% duty on timber exports to pay for barracks repairs, without convening the General Assembly.",
          governingClauseId: "cc-3",
          rulingExplanation: "Article III vests the sole power to assess public rates and appropriate funds in the General Assembly. The Governor cannot impose export duties unilaterally.",
          wrongHint: 'Ask which clause explicitly decides who holds the sole power to assess taxes ("public rates") and appropriate funds.'
        },
        {
          id: "cc-sc-2",
          title: "Unwarranted Detainment at the Wharf",
          contextTag: "Due Process Challenge",
          narrative: "A customs officer arrests a printer suspected of publishing critical pamphlets and locks his pressroom for ten days without presenting a written charge or bringing him before a court.",
          governingClauseId: "cc-4",
          rulingExplanation: "Article IV strictly forbids detaining any person or seizing property without a written warrant specifying the charge and lawful judgment of an impartial jury.",
          wrongHint: "Look for the Limitation clause that prohibits holding a person or seizing property without a written warrant and jury process."
        }
      ]
    },
    {
      id: "federal-compact",
      romanNumeral: "Case II",
      title: "The Federal Compact & Powers",
      eraLabel: "Circa 1787 \xB7 Constitutional Framework",
      subtitle: "Separation of Powers, Enumerated Commerce, and Executive Restraints",
      archiveCode: "ARC-1787-B",
      clauses: [
        {
          id: "fc-1",
          sectionLabel: "Preamble \xB7 Union Covenant",
          archaicText: "We, the Citizens of the federated provinces, in order to bind our common defense, harmonize trade among sister states, and uphold constitutional liberty, do establish this Federal Compact.",
          keyPhrase: "in order to bind our common defense, harmonize trade... do establish",
          part: "preamble",
          plainSummary: "Declares that the citizens form a federal union for shared defense, smooth interstate trade, and liberty.",
          options: [
            {
              id: "fc-1-a",
              text: "States that the citizens unite under one compact to ensure shared defense, smoother trade, and constitutional liberty.",
              isCorrect: true,
              hint: ""
            },
            {
              id: "fc-1-b",
              text: "Transfers all provincial police powers permanently to the national executive.",
              isCorrect: false,
              hint: 'Notice "in order to... do establish." This opening clause states collective goals, not a transfer of local police powers.'
            },
            {
              id: "fc-1-c",
              text: "Abolishes provincial legislatures in favor of a single appointed council.",
              isCorrect: false,
              hint: 'The text refers to "federated provinces" uniting for shared goals\u2014it does not abolish provincial legislatures.'
            }
          ],
          explanation: 'The phrase "We, the Citizens... in order to... do establish" is a textbook Preamble establishing popular sovereignty and the overarching aims of the union.'
        },
        {
          id: "fc-2",
          sectionLabel: "Article I \xB7 Principle of Divided Authority",
          archaicText: "Whereas the concentration of lawmaking, execution, and judgment in a single hand is the very definition of arbitrary rule, the powers of this Republic shall remain distinct across three co-equal departments.",
          keyPhrase: "concentration of lawmaking, execution, and judgment in a single hand",
          part: "grievances",
          plainSummary: "Warns against concentrating power in one ruler and establishes separation into three co-equal branches.",
          options: [
            {
              id: "fc-2-a",
              text: "Declares that combining legislative, executive, and judicial power invites tyranny, so authority must stay divided among three equal branches.",
              isCorrect: true,
              hint: ""
            },
            {
              id: "fc-2-b",
              text: "Allows the Chief Executive to serve simultaneously as Chief Justice during wartime.",
              isCorrect: false,
              hint: 'The clause argues the exact opposite\u2014combining execution and judgment in one hand is called "arbitrary rule."'
            },
            {
              id: "fc-2-c",
              text: "Sets the exact number of representatives each province may send to the lower chamber.",
              isCorrect: false,
              hint: "No apportionment formula appears here; this clause articulates the foundational principle of separation of powers."
            }
          ],
          explanation: 'This passage articulates a core structural principle ("three co-equal departments") grounded in a constitutional warning against concentrated authority\u2014hallmarks of Grievances / Principles.'
        },
        {
          id: "fc-3",
          sectionLabel: "Article II \xB7 Enumerated Legislative Power",
          archaicText: "The Federal Congress shall have power to regulate commerce across provincial borders, coin uniform currency, establish post roads, and enact statutes necessary and proper to execute these enumerated duties.",
          keyPhrase: "shall have power to regulate commerce... coin uniform currency",
          part: "powers",
          plainSummary: "Empowers Congress to manage interstate commerce, issue national currency, build post roads, and pass supporting laws.",
          options: [
            {
              id: "fc-3-a",
              text: "Authorizes Congress to regulate cross-border trade, mint uniform money, maintain postal routes, and pass laws needed to carry out those duties.",
              isCorrect: true,
              hint: ""
            },
            {
              id: "fc-3-b",
              text: "Permits each province to print its own competing banknotes and tax neighboring provinces\u2019 goods.",
              isCorrect: false,
              hint: 'Look closely: Congress is given power to "coin uniform currency" and "regulate commerce across provincial borders" to prevent fragmented rules.'
            },
            {
              id: "fc-3-c",
              text: "Prohibits Congress from passing any law related to transportation or banking.",
              isCorrect: false,
              hint: '"Shall have power to..." is an affirmative grant of legislative authority, not a ban.'
            }
          ],
          explanation: 'Listing concrete domains ("regulate commerce", "coin uniform currency", "establish post roads") paired with "shall have power to" defines Enumerated Powers\u2014including the qualified "necessary and proper" clause.'
        },
        {
          id: "fc-4",
          sectionLabel: "Article III \xB7 Restraint on Retroactive Law",
          archaicText: "No bill of attainder or ex post facto statute shall be enacted by the Congress, nor shall any treasury money be drawn except in consequence of appropriations duly made by law.",
          keyPhrase: "No bill of attainder or ex post facto statute shall be enacted",
          part: "limitations",
          plainSummary: "Forbids Congress from punishing people retroactively or without trial, and bans unappropriated treasury spending.",
          options: [
            {
              id: "fc-4-a",
              text: "Bars lawmakers from passing retroactive criminal penalties or legislative punishments without trial, and requires lawful appropriations before spending public funds.",
              isCorrect: true,
              hint: ""
            },
            {
              id: "fc-4-b",
              text: "Gives the Treasury Secretary discretion to spend reserve funds whenever Congress is out of session.",
              isCorrect: false,
              hint: 'Check the restriction: "nor shall any treasury money be drawn except in consequence of appropriations duly made by law."'
            },
            {
              id: "fc-4-c",
              text: "Allows Congress to criminalize past actions if two-thirds of provinces approve.",
              isCorrect: false,
              hint: '"Ex post facto" means retroactive\u2014and the clause flatly forbids enacting any such statute.'
            }
          ],
          explanation: 'Both "No bill of attainder or ex post facto statute" and "nor shall any treasury money be drawn except..." place explicit constitutional Limitations on legislative and executive power.'
        }
      ],
      checks: [
        {
          id: "fc-chk-1",
          clauseId: "fc-3",
          clauseSummary: "Congress regulates interstate commerce and passes necessary and proper statutes.",
          oversightId: "fc-ov-1",
          oversightTitle: "Executive Veto & Judicial Review",
          oversightDetail: "The Executive may veto overreaching bills, and the High Court can strike down statutes exceeding enumerated bounds.",
          explanation: 'Even enumerated powers are bounded: presidential veto power and judicial review ensure "necessary and proper" stays tethered to constitutional text.'
        },
        {
          id: "fc-chk-2",
          clauseId: "fc-4",
          clauseSummary: "No treasury money may be drawn except through appropriations made by law.",
          oversightId: "fc-ov-2",
          oversightTitle: "Legislative Power of the Purse",
          oversightDetail: "Congress checks executive agencies by controlling every dollar authorized from the public treasury.",
          explanation: "The Appropriations Limitation ensures the Executive cannot unilaterally fund initiatives without open legislative authorization."
        },
        {
          id: "fc-chk-3",
          clauseId: "fc-2",
          clauseSummary: "Lawmaking, execution, and judgment must remain distinct across three branches.",
          oversightId: "fc-ov-3",
          oversightTitle: "Senate Confirmation & Impeachment",
          oversightDetail: "Appointment oversight and removal authority prevent any single branch from dominating the others.",
          explanation: "Shared institutional checks like confirmation and impeachment keep the three co-equal departments balanced in practice."
        }
      ],
      scenarios: [
        {
          id: "fc-sc-1",
          title: "Retroactive Timber Penalty Act",
          contextTag: "Constitutional Limit Test",
          narrative: "After a river barge dispute, Congress passes a law imposing criminal fines on shipping firms for hauling uninspected logs during the previous two years\u2014when no inspection rule yet existed.",
          governingClauseId: "fc-4",
          rulingExplanation: "Article III expressly prohibits ex post facto statutes. Congress cannot retroactively criminalize conduct that was lawful when it occurred.",
          wrongHint: 'Look for the Limitation clause that prohibits "ex post facto" (after-the-fact) statutes.'
        },
        {
          id: "fc-sc-2",
          title: "Provincial River Toll Conflict",
          contextTag: "Interstate Commerce Case",
          narrative: "Two neighboring provinces impose conflicting inspection fees and local script currencies on grain barges crossing their shared river border, halting regional trade. Congress passes a uniform navigation statute.",
          governingClauseId: "fc-3",
          rulingExplanation: "Article II explicitly empowers Congress to regulate commerce across provincial borders and coin uniform currency, resolving fragmented state barriers.",
          wrongHint: "Which Enumerated Powers clause grants Congress authority over cross-border commerce and uniform currency?"
        }
      ]
    },
    {
      id: "treaty-accord",
      romanNumeral: "Case III",
      title: "The Treaty of Mutual Accord",
      eraLabel: "Circa 1814 \xB7 Diplomatic & Maritime Compact",
      subtitle: "Sovereign Equality, Joint Arbitration, and Non-Intervention Limits",
      archiveCode: "ARC-1814-C",
      clauses: [
        {
          id: "ta-1",
          sectionLabel: "Preamble \xB7 Diplomatic Purpose",
          archaicText: "Desiring to replace maritime rivalry with enduring concord, the High Contracting Republics enter into this Treaty to safeguard peaceful navigation and settle future differences by lawful arbitration.",
          keyPhrase: "Desiring to replace maritime rivalry with enduring concord",
          part: "preamble",
          plainSummary: "Sets the treaty\u2019s diplomatic goal: peaceful sea travel and lawful arbitration instead of conflict.",
          options: [
            {
              id: "ta-1-a",
              text: "Declares that the signing nations adopt the treaty to protect peaceful sea navigation and resolve disputes through arbitration.",
              isCorrect: true,
              hint: ""
            },
            {
              id: "ta-1-b",
              text: "Transfers ownership of all merchant fleets to an international maritime command.",
              isCorrect: false,
              hint: 'Notice the opening "Desiring to replace..."\u2014this states the treaty\u2019s diplomatic aim rather than transferring fleet ownership.'
            },
            {
              id: "ta-1-c",
              text: "Imposes a ten-year trade embargo on any nation that refuses to sign.",
              isCorrect: false,
              hint: "There is no embargo here; the clause introduces the peaceful intent of the contracting republics."
            }
          ],
          explanation: 'Treaty Preambles typically open with participial phrases like "Desiring to..." to state shared diplomatic aims that guide how later articles are interpreted.'
        },
        {
          id: "ta-2",
          sectionLabel: "Article I \xB7 Principle of Sovereign Parity",
          archaicText: "Recognizing that lasting peace cannot endure where stronger fleets coerce weaker ports, the Parties affirm the equal sovereignty of every signatory state and the freedom of open-sea passage in time of peace.",
          keyPhrase: "affirm the equal sovereignty of every signatory state",
          part: "grievances",
          plainSummary: "Rejects naval coercion and establishes sovereign equality and free peacetime sea passage as core principles.",
          options: [
            {
              id: "ta-2-a",
              text: "Rejects coercion by larger navies and affirms that all treaty nations hold equal sovereignty and open-sea rights during peacetime.",
              isCorrect: true,
              hint: ""
            },
            {
              id: "ta-2-b",
              text: "Grants larger fleets priority docking rights in every signatory port.",
              isCorrect: false,
              hint: "Read carefully: the clause specifically warns against stronger fleets coercing weaker ports and affirms equal sovereignty."
            },
            {
              id: "ta-2-c",
              text: "Requires signatory states to merge their domestic tax codes within five years.",
              isCorrect: false,
              hint: "Sovereign parity protects each state\u2019s independence rather than merging domestic tax codes."
            }
          ],
          explanation: 'Naming the historical problem ("stronger fleets coerce weaker ports") and affirming a foundational norm ("equal sovereignty") marks this as Grievances / Principles.'
        },
        {
          id: "ta-3",
          sectionLabel: "Article II \xB7 Joint Arbitration Tribunal",
          archaicText: "A Joint Maritime Tribunal, composed of two jurists named by each Party and one neutral chair chosen by mutual lot, shall have jurisdiction to hear salvage claims, verify boundary charts, and issue binding monetary awards.",
          keyPhrase: "shall have jurisdiction to hear salvage claims... and issue binding monetary awards",
          part: "powers",
          plainSummary: "Creates a balanced Joint Maritime Tribunal empowered to resolve salvage disputes, boundaries, and compensation.",
          options: [
            {
              id: "ta-3-a",
              text: "Establishes a Joint Maritime Tribunal with authority to adjudicate salvage claims, confirm sea boundaries, and award binding compensation.",
              isCorrect: true,
              hint: ""
            },
            {
              id: "ta-3-b",
              text: "Allows either nation to unilaterally arrest foreign ambassadors whenever a salvage claim arises.",
              isCorrect: false,
              hint: "This article empowers a neutral Joint Tribunal to settle claims lawfully\u2014not unilateral arrests."
            },
            {
              id: "ta-3-c",
              text: "Forbids the tribunal from issuing any financial compensation to damaged merchant vessels.",
              isCorrect: false,
              hint: 'Notice it explicitly grants power to "issue binding monetary awards."'
            }
          ],
          explanation: '"Shall have jurisdiction to hear... verify... and issue" explicitly enumerates the Tribunal\u2019s delegated institutional Powers.'
        },
        {
          id: "ta-4",
          sectionLabel: "Article III \xB7 Qualification & Non-Intervention",
          archaicText: "Nothing in this Treaty shall be construed to authorize either Party to interfere in the domestic legislation of the other, nor shall any award take effect until ratified under each nation\u2019s constitutional procedures.",
          keyPhrase: "Nothing in this Treaty shall be construed to authorize... interfere in the domestic legislation",
          part: "limitations",
          plainSummary: "Protects domestic self-governance and requires constitutional ratification before binding treaty awards take effect.",
          options: [
            {
              id: "ta-4-a",
              text: "Prohibits interference in domestic laws and clarifies that treaty awards require each country\u2019s own constitutional ratification to take effect.",
              isCorrect: true,
              hint: ""
            },
            {
              id: "ta-4-b",
              text: "Automatically overrides every local municipal ordinance upon signature by foreign envoys.",
              isCorrect: false,
              hint: 'Watch the qualification "Nothing in this Treaty shall be construed to authorize..."\u2014it strictly protects domestic legislation.'
            },
            {
              id: "ta-4-c",
              text: "Allows the neutral chair to amend either nation\u2019s constitution without parliamentary approval.",
              isCorrect: false,
              hint: "The clause requires domestic constitutional ratification and bars interference in internal lawmaking."
            }
          ],
          explanation: 'Qualifying clauses beginning with "Nothing in this Treaty shall be construed to..." set clear Limitations that bound how far an agreement can reach.'
        }
      ],
      checks: [
        {
          id: "ta-chk-1",
          clauseId: "ta-3",
          clauseSummary: "Joint Maritime Tribunal hears salvage and boundary claims with binding awards.",
          oversightId: "ta-ov-1",
          oversightTitle: "Neutral Chair & Equal Representation",
          oversightDetail: "Two jurists from each Party plus a mutually chosen neutral chair prevent partisan bias.",
          explanation: "Balanced membership checks unilateral favoritism inside the Tribunal so both signatory nations trust its rulings."
        },
        {
          id: "ta-chk-2",
          clauseId: "ta-4",
          clauseSummary: "Treaty awards cannot interfere in domestic laws and require constitutional ratification.",
          oversightId: "ta-ov-2",
          oversightTitle: "Domestic Legislative Ratification",
          oversightDetail: "Each nation\u2019s legislature reviews treaty obligations to ensure domestic constitutional compliance.",
          explanation: "Requiring domestic ratification ensures international envoys cannot bypass a nation\u2019s elected lawmakers or constitution."
        }
      ],
      scenarios: [
        {
          id: "ta-sc-1",
          title: "Disputed Reef Salvage Claim",
          contextTag: "Maritime Jurisdiction",
          narrative: "Two merchant schooners from opposite signatory republics collide near a foggy shoal, and both captains dispute the boundary line and cargo salvage compensation.",
          governingClauseId: "ta-3",
          rulingExplanation: "Article II assigns the Joint Maritime Tribunal clear jurisdiction to verify boundary charts, hear salvage claims, and issue binding monetary awards.",
          wrongHint: "Which Enumerated Powers clause creates a body with authority to hear salvage claims and verify boundary charts?"
        },
        {
          id: "ta-sc-2",
          title: "Foreign Demand to Alter Harbor Zoning",
          contextTag: "Sovereignty Boundary",
          narrative: "A foreign trade commissioner invokes the Treaty to demand that a coastal city repeal its domestic labor safety ordinance for dockworkers, claiming it slows cargo unloading.",
          governingClauseId: "ta-4",
          rulingExplanation: "Article III expressly forbids construing the Treaty to authorize interference in the other Party\u2019s domestic legislation.",
          wrongHint: 'Check the Limitation clause that states "Nothing in this Treaty shall be construed to authorize... interfere in domestic legislation."'
        }
      ]
    },
    {
      id: "civic-protections",
      romanNumeral: "Case IV",
      title: "The Bill of Civic Protections",
      eraLabel: "Circa 1791 \xB7 Charter of Individual Liberties",
      subtitle: "Free Inquiry, Petition & Assembly, Search Protections, and Due Process",
      archiveCode: "ARC-1791-D",
      clauses: [
        {
          id: "cp-1",
          sectionLabel: "Preamble \xB7 Safeguard of Conscience",
          archaicText: "To prevent misconstruction or abuse of public authority, and to extend the ground of public confidence in the Republic, the following declaratory and restrictive articles are hereby appended to the Supreme Law.",
          keyPhrase: "To prevent misconstruction or abuse of public authority",
          part: "preamble",
          plainSummary: "Explains that these amendments are added to prevent government overreach and strengthen public trust.",
          options: [
            {
              id: "cp-1-a",
              text: "States that these articles are added to guard against abuse of authority and deepen citizens\u2019 trust in constitutional rule.",
              isCorrect: true,
              hint: ""
            },
            {
              id: "cp-1-b",
              text: "Repeals all earlier constitutional articles concerning federal courts and taxation.",
              isCorrect: false,
              hint: 'Notice "hereby appended to the Supreme Law"\u2014these articles supplement and clarify protections rather than repealing the constitution.'
            },
            {
              id: "cp-1-c",
              text: "Grants municipal councils authority to censor pamphlets during election months.",
              isCorrect: false,
              hint: "This opening clause states the protective purpose of the Bill of Civic Protections."
            }
          ],
          explanation: '"To prevent misconstruction or abuse..." explains *why* the Bill of Civic Protections was appended\u2014a classic Preamble framing restrictive amendments.'
        },
        {
          id: "cp-2",
          sectionLabel: "Article I \xB7 Principle of Free Inquiry",
          archaicText: "Because open inquiry and the peaceable exchange of grievances are indispensable to self-government, the right of citizens to publish opinions, assemble peaceably, and petition magistrates for redress shall remain inviolate.",
          keyPhrase: "open inquiry and the peaceable exchange of grievances are indispensable",
          part: "grievances",
          plainSummary: "Declares free speech, peaceful assembly, and petitioning officials essential principles of self-government.",
          options: [
            {
              id: "cp-2-a",
              text: "Affirms that free expression, peaceful assembly, and petitioning officials for redress are essential civic principles that must remain protected.",
              isCorrect: true,
              hint: ""
            },
            {
              id: "cp-2-b",
              text: "Limits the right of petition strictly to licensed attorneys arguing before the High Court.",
              isCorrect: false,
              hint: 'The clause protects "the right of citizens" broadly\u2014not just licensed attorneys.'
            },
            {
              id: "cp-2-c",
              text: "Empowers magistrates to fine citizens who submit written petitions critical of city budgets.",
              isCorrect: false,
              hint: 'It explicitly declares the right to petition magistrates for redress "inviolate" (unbreakable).'
            }
          ],
          explanation: 'Starting with "Because open inquiry... are indispensable to self-government," this article states the foundational civic Principle underpinning expressive freedoms.'
        },
        {
          id: "cp-3",
          sectionLabel: "Article II \xB7 Judicial Enforcement Power",
          archaicText: "The Courts of Record shall possess authority to issue writs of injunction halting unlawful official acts, compel the disclosure of detention records, and enforce remedies guaranteed under this Bill.",
          keyPhrase: "Courts of Record shall possess authority to issue writs of injunction",
          part: "powers",
          plainSummary: "Empowers courts to halt unlawful official actions, inspect detention records, and enforce citizens\u2019 rights.",
          options: [
            {
              id: "cp-3-a",
              text: "Grants courts the concrete power to issue injunctions stopping unlawful government acts and enforce citizens\u2019 legal remedies.",
              isCorrect: true,
              hint: ""
            },
            {
              id: "cp-3-b",
              text: "Removes judges from reviewing any dispute involving municipal officials.",
              isCorrect: false,
              hint: 'Notice "shall possess authority to issue writs of injunction halting unlawful official acts"\u2014it empowers judicial enforcement.'
            },
            {
              id: "cp-3-c",
              text: "Allows executive agencies to seal detention records permanently from judicial review.",
              isCorrect: false,
              hint: 'The clause specifically empowers courts to "compel the disclosure of detention records."'
            }
          ],
          explanation: 'Rights need enforcement mechanisms: "shall possess authority to issue writs..." is an Enumerated Power granting courts the tools to vindicate civic protections.'
        },
        {
          id: "cp-4",
          sectionLabel: "Article III \xB7 Protection Against General Searches",
          archaicText: "The security of citizens in their dwellings, ledgers, and correspondence against unreasonable searches shall not be infringed, and no warrant shall issue except upon sworn probable cause particularly describing the place and papers sought.",
          keyPhrase: "no warrant shall issue except upon sworn probable cause particularly describing",
          part: "limitations",
          plainSummary: "Forbids general searches and requires warrants backed by sworn probable cause naming the exact place and items.",
          options: [
            {
              id: "cp-4-a",
              text: "Bars broad, unjustified searches and requires sworn probable cause plus a specific description of the location and items before any warrant is issued.",
              isCorrect: true,
              hint: ""
            },
            {
              id: "cp-4-b",
              text: "Permits inspectors to search every house on a street using a single blank warrant.",
              isCorrect: false,
              hint: 'Notice the strict qualification: "particularly describing the place and papers sought." Blank or general warrants are barred.'
            },
            {
              id: "cp-4-c",
              text: "Exempts commercial ledgers and written correspondence from privacy safeguards.",
              isCorrect: false,
              hint: 'The text explicitly includes "dwellings, ledgers, and correspondence" within the protected zone.'
            }
          ],
          explanation: 'The paired restrictions "shall not be infringed" and "no warrant shall issue except upon..." establish a strict Limitation on investigative power.'
        }
      ],
      checks: [
        {
          id: "cp-chk-1",
          clauseId: "cp-2",
          clauseSummary: "Citizens hold inviolate rights to publish opinions, assemble peaceably, and petition.",
          oversightId: "cp-ov-1",
          oversightTitle: "Public Press & Civic Petition",
          oversightDetail: "Open reporting and organized citizen petitions expose official misconduct to public scrutiny.",
          explanation: "A free press and right of petition act as a direct civic check, enabling citizens to hold lawmakers and officials accountable between elections."
        },
        {
          id: "cp-chk-2",
          clauseId: "cp-3",
          clauseSummary: "Courts may issue writs of injunction halting unlawful official acts.",
          oversightId: "cp-ov-2",
          oversightTitle: "Judicial Injunction & Habeas Review",
          oversightDetail: "Independent judges can immediately freeze unconstitutional executive or municipal orders.",
          explanation: "Judicial writs turn parchment guarantees into enforceable checks against executive overreach."
        },
        {
          id: "cp-chk-3",
          clauseId: "cp-4",
          clauseSummary: "No search warrant shall issue except upon sworn probable cause describing specifics.",
          oversightId: "cp-ov-3",
          oversightTitle: "Magistrate Probable-Cause Gatekeeping",
          oversightDetail: "Neutral magistrates review sworn evidence before officers may search private spaces or records.",
          explanation: "Requiring a neutral magistrate to verify sworn probable cause prevents investigators from authorizing their own broad searches."
        }
      ],
      scenarios: [
        {
          id: "cp-sc-1",
          title: "Blanket Warehouse & Ledger Sweep",
          contextTag: "Search Warrant Qualification",
          narrative: "City revenue inspectors obtain a single open-ended order allowing them to enter any merchant office in the harbor ward and seize all private correspondence to look for unpaid fees.",
          governingClauseId: "cp-4",
          rulingExplanation: "Article III bars general searches: every warrant must rest on sworn probable cause and particularly describe the exact place and papers sought.",
          wrongHint: "Look for the Limitation clause governing warrants, probable cause, and protection of dwellings, ledgers, and correspondence."
        },
        {
          id: "cp-sc-2",
          title: "Town Square Petition Ban",
          contextTag: "Assembly & Petition Rights",
          narrative: "After residents circulate a peaceable petition protesting a water-rate hike, the municipal council bans public gatherings on the town green and fines the petition\u2019s organizers.",
          governingClauseId: "cp-2",
          rulingExplanation: "Article I guarantees that the right of citizens to publish opinions, assemble peaceably, and petition magistrates for redress remains inviolate.",
          wrongHint: "Which clause specifically protects peaceable assembly and petitioning magistrates for redress?"
        }
      ]
    }
  ];

  // src/types.ts
  var FUNCTIONAL_PART_META = {
    preamble: {
      label: "Preamble",
      shortLabel: "Preamble",
      color: "#8c6239",
      description: "States the overarching purpose, authority, and ideals of the document."
    },
    grievances: {
      label: "Grievances / Principles",
      shortLabel: "Principles",
      color: "#8a3b3b",
      description: "Names past abuses or declares foundational civic truths justifying reform."
    },
    powers: {
      label: "Enumerated Powers",
      shortLabel: "Powers",
      color: "#2c546e",
      description: "Explicitly grants specific authorities or duties to a governing body."
    },
    limitations: {
      label: "Limitations",
      shortLabel: "Limitations",
      color: "#4b5c3e",
      description: "Restricts government authority or protects individual and civic rights."
    }
  };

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
  var ArchiveAudio = class {
    manager;
    loaded = false;
    loadingPromise = null;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.24,
        sfxVolume: 0.65,
        muteStorageKey: "parchment_precedent_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async ensureUnlockedAndPlaying() {
      this.manager.unlock();
      if (!this.loaded && !this.loadingPromise) {
        this.loadingPromise = this.manager.load({
          bgm: "assets/audio/archive_ambience.mp3",
          paper_turn: "assets/audio/sfx_paper_turn.wav",
          quill_chime: "assets/audio/sfx_quill_chime.wav",
          stamp_thud: "assets/audio/sfx_stamp_thud.wav",
          select: "assets/audio/sfx_select.wav",
          retry: "assets/audio/sfx_retry.wav",
          case_sealed: "assets/audio/sfx_case_sealed.wav"
        }).then(() => {
          this.loaded = true;
        }).catch(() => {
          this.loaded = true;
        });
      }
      if (this.loadingPromise) {
        await this.loadingPromise;
      }
      if (!this.bgmStarted && !this.manager.isMuted()) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.24, fadeMs: 1200 });
      }
    }
    playSfx(key, opts) {
      this.manager.unlock();
      if (this.manager.isMuted()) return;
      if (!this.loaded) {
        void this.ensureUnlockedAndPlaying();
        return;
      }
      this.manager.playSfx(key, {
        volume: opts?.volume ?? 0.68,
        rate: opts?.rate ?? 1,
        jitter: opts?.jitter ?? 0.04
      });
    }
    toggleMute() {
      this.manager.unlock();
      const muted = this.manager.toggleMute();
      if (!muted && !this.bgmStarted && this.loaded) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.24, fadeMs: 600 });
      }
      return muted;
    }
    isMuted() {
      return this.manager.isMuted();
    }
    dispose() {
      this.manager.dispose();
    }
  };
  var archiveAudio = new ArchiveAudio();

  // src/systems/storage.ts
  var STORAGE_KEY = "parchment_precedent_v1";
  function createEmptyCaseProgress() {
    return {
      decodedClauseIds: [],
      matchedCheckIds: [],
      solvedScenarioIds: [],
      completed: false
    };
  }
  function createDefaultSave() {
    const cases = {};
    for (const doc of CIVIC_DOCUMENTS) {
      cases[doc.id] = createEmptyCaseProgress();
    }
    return {
      schemaVersion: 1,
      score: 0,
      activeCaseId: CIVIC_DOCUMENTS[0].id,
      cases
    };
  }
  async function hydrateArchiveSave() {
    const defaults = createDefaultSave();
    const raw = await loadState(STORAGE_KEY, null);
    if (!raw || typeof raw !== "object") {
      return defaults;
    }
    const mergedCases = {};
    for (const doc of CIVIC_DOCUMENTS) {
      const savedCase = raw.cases?.[doc.id];
      const validClauseIds = new Set(doc.clauses.map((c) => c.id));
      const validCheckIds = new Set(doc.checks.map((c) => c.id));
      const validScenarioIds = new Set(doc.scenarios.map((s) => s.id));
      mergedCases[doc.id] = {
        decodedClauseIds: Array.isArray(savedCase?.decodedClauseIds) ? savedCase.decodedClauseIds.filter((id) => validClauseIds.has(id)) : [],
        matchedCheckIds: Array.isArray(savedCase?.matchedCheckIds) ? savedCase.matchedCheckIds.filter((id) => validCheckIds.has(id)) : [],
        solvedScenarioIds: Array.isArray(savedCase?.solvedScenarioIds) ? savedCase.solvedScenarioIds.filter((id) => validScenarioIds.has(id)) : [],
        completed: Boolean(savedCase?.completed)
      };
    }
    const validDocIds = new Set(CIVIC_DOCUMENTS.map((d) => d.id));
    const activeCaseId = typeof raw.activeCaseId === "string" && validDocIds.has(raw.activeCaseId) ? raw.activeCaseId : defaults.activeCaseId;
    return {
      schemaVersion: 1,
      score: Number.isFinite(raw.score) ? Math.max(0, Number(raw.score)) : 0,
      activeCaseId,
      cases: mergedCases
    };
  }
  async function persistArchiveSave(data) {
    await saveState(STORAGE_KEY, data);
  }
  function bindArchiveAutoSave(getSnapshot) {
    return registerAutoSave(
      () => ({
        [STORAGE_KEY]: getSnapshot()
      }),
      { intervalMs: 12e3, key: STORAGE_KEY }
    );
  }

  // src/ui/ArchiveUI.ts
  var PART_ORDER = [
    "preamble",
    "grievances",
    "powers",
    "limitations"
  ];
  function deterministicShuffle(items, seedStr) {
    const arr = [...items];
    let seed = 0;
    for (let i = 0; i < seedStr.length; i++) {
      seed = seed * 31 + seedStr.charCodeAt(i) >>> 0;
    }
    for (let i = arr.length - 1; i > 0; i--) {
      seed = seed * 1664525 + 1013904223 >>> 0;
      const j = seed % (i + 1);
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }
  var ArchiveUI = class {
    root;
    saveData;
    screen = "title";
    activePhase = "unpack";
    activeClauseId;
    selectedPart = null;
    selectedOptionId = null;
    selectedCheckClauseId = null;
    activeScenarioIndex = 0;
    feedback = null;
    showArchiveModal = false;
    showGuideModal = false;
    onStateChanged;
    boundKeyDown = (e) => {
      if (e.key === "Escape") {
        if (this.showGuideModal) {
          this.showGuideModal = false;
          this.render();
        } else if (this.showArchiveModal) {
          this.showArchiveModal = false;
          this.render();
        }
      }
    };
    boundResize = () => {
      if (this.screen === "playing" && this.activePhase === "checks") {
        this.drawCheckThreads();
      }
    };
    constructor(root, initialSave, onStateChanged) {
      this.root = root;
      this.saveData = initialSave;
      this.onStateChanged = onStateChanged;
      const doc = this.getActiveDocument();
      this.activeClauseId = this.findFirstUndecodedClauseId(doc);
      this.syncPhaseFromProgress(doc);
      window.addEventListener("keydown", this.boundKeyDown);
      window.addEventListener("resize", this.boundResize);
      this.render();
    }
    getSnapshot() {
      return this.saveData;
    }
    getScreen() {
      return this.screen;
    }
    getActivePhase() {
      return this.activePhase;
    }
    getScore() {
      return this.saveData.score;
    }
    getCompletedCaseCount() {
      return CIVIC_DOCUMENTS.filter((d) => this.saveData.cases[d.id]?.completed).length;
    }
    getTotalDecodedClauses() {
      let total = 0;
      for (const doc of CIVIC_DOCUMENTS) {
        total += this.saveData.cases[doc.id]?.decodedClauseIds.length ?? 0;
      }
      return total;
    }
    getActiveCaseId() {
      return this.saveData.activeCaseId;
    }
    openCase(caseId) {
      const doc = CIVIC_DOCUMENTS.find((d) => d.id === caseId);
      if (!doc) return;
      this.saveData.activeCaseId = doc.id;
      this.screen = "playing";
      this.showArchiveModal = false;
      this.selectedPart = null;
      this.selectedOptionId = null;
      this.selectedCheckClauseId = null;
      this.feedback = null;
      this.activeClauseId = this.findFirstUndecodedClauseId(doc);
      this.syncPhaseFromProgress(doc);
      this.activeScenarioIndex = this.findFirstUnsolvedScenarioIndex(doc);
      archiveAudio.playSfx("paper_turn");
      deskEvents.emit("desk:case-opened", CIVIC_DOCUMENTS.indexOf(doc));
      this.saveAndNotify();
      this.render();
    }
    startFromTitle() {
      void archiveAudio.ensureUnlockedAndPlaying();
      archiveAudio.playSfx("paper_turn");
      this.screen = "playing";
      this.showGuideModal = false;
      this.showArchiveModal = false;
      this.onStateChanged();
      this.render();
    }
    dispose() {
      window.removeEventListener("keydown", this.boundKeyDown);
      window.removeEventListener("resize", this.boundResize);
    }
    getActiveDocument() {
      return CIVIC_DOCUMENTS.find((d) => d.id === this.saveData.activeCaseId) ?? CIVIC_DOCUMENTS[0];
    }
    getProgress(docId) {
      if (!this.saveData.cases[docId]) {
        this.saveData.cases[docId] = {
          decodedClauseIds: [],
          matchedCheckIds: [],
          solvedScenarioIds: [],
          completed: false
        };
      }
      return this.saveData.cases[docId];
    }
    findFirstUndecodedClauseId(doc) {
      const prog = this.getProgress(doc.id);
      const next = doc.clauses.find((c) => !prog.decodedClauseIds.includes(c.id));
      return next ? next.id : doc.clauses[0].id;
    }
    findFirstUnsolvedScenarioIndex(doc) {
      const prog = this.getProgress(doc.id);
      const idx = doc.scenarios.findIndex((s) => !prog.solvedScenarioIds.includes(s.id));
      return idx >= 0 ? idx : 0;
    }
    syncPhaseFromProgress(doc) {
      const prog = this.getProgress(doc.id);
      if (prog.completed) {
        this.activePhase = "complete";
      } else if (prog.decodedClauseIds.length < doc.clauses.length) {
        this.activePhase = "unpack";
      } else if (prog.matchedCheckIds.length < doc.checks.length) {
        this.activePhase = "checks";
      } else if (prog.solvedScenarioIds.length < doc.scenarios.length) {
        this.activePhase = "scenarios";
      } else {
        this.activePhase = "complete";
      }
    }
    saveAndNotify() {
      void persistArchiveSave(this.saveData);
      this.onStateChanged();
    }
    render() {
      const doc = this.getActiveDocument();
      const prog = this.getProgress(doc.id);
      const completedCases = this.getCompletedCaseCount();
      const hasProgress = this.getTotalDecodedClauses() > 0 || completedCases > 0;
      if (this.screen === "title") {
        this.root.innerHTML = `
        <div class="title-stage">
          <div class="title-folio" role="dialog" aria-label="Parchment and Precedent Title">
            <img class="title-seal" src="assets/sprites/prop_wax_seal.png" alt="Archive Wax Seal" />
            <div class="title-kicker">CIVIC ARCHIVE &amp; EVIDENCE DESK \xB7 G10\u2013G12</div>
            <h1 class="title-heading">Parchment &amp; Precedent</h1>
            <p class="title-sub">
              Unpack landmark charters, treaties, and constitutional clauses into plain-English obligations, trace checks and balances, and apply governing precedent\u2014at your own unhurried pace.
            </p>
            <div class="title-pillars">
              <span><strong>4</strong> Historical Folios</span>
              <span><strong>3</strong> Desk Investigations</span>
              <span><strong>Untimed</strong> Study Mode</span>
            </div>
            <div class="title-actions">
              <button class="btn-primary btn-lg" id="btn-start-archive" type="button">
                ${hasProgress ? "Continue Decoding" : "Enter Archive Desk"}
              </button>
              <button class="btn-secondary" id="btn-title-guide" type="button">
                How to Decode
              </button>
            </div>
          </div>
        </div>
        ${this.showGuideModal ? this.renderGuideModal() : ""}
      `;
        this.bindTitleEvents();
        return;
      }
      const clausesDone = prog.decodedClauseIds.length;
      const clausesTotal = doc.clauses.length;
      const checksDone = prog.matchedCheckIds.length;
      const checksTotal = doc.checks.length;
      const scenariosDone = prog.solvedScenarioIds.length;
      const scenariosTotal = doc.scenarios.length;
      const checksUnlocked = clausesDone === clausesTotal;
      const scenariosUnlocked = checksUnlocked && checksDone === checksTotal;
      this.root.innerHTML = `
      <div class="desk-shell">
        <header class="desk-topbar">
          <div class="topbar-left">
            <button class="case-switcher-btn" id="btn-open-archive" type="button" title="Select Archive Folio">
              <span class="case-num">${doc.romanNumeral}</span>
              <span class="case-title-text">${doc.title}</span>
              <span class="case-caret" aria-hidden="true">\u25BE</span>
            </button>
          </div>

          <nav class="phase-stepper" aria-label="Investigation Steps">
            <button class="step-pill ${this.activePhase === "unpack" ? "is-active" : ""} ${clausesDone === clausesTotal ? "is-done" : ""}" data-phase="unpack" type="button">
              <span class="step-idx">1</span>
              <span class="step-label">Clauses</span>
              <span class="step-count">${clausesDone}/${clausesTotal}</span>
            </button>
            <button class="step-pill ${this.activePhase === "checks" ? "is-active" : ""} ${checksDone === checksTotal ? "is-done" : ""}" data-phase="checks" ${!checksUnlocked ? "disabled" : ""} type="button">
              <span class="step-idx">2</span>
              <span class="step-label">Checks</span>
              <span class="step-count">${checksDone}/${checksTotal}</span>
            </button>
            <button class="step-pill ${this.activePhase === "scenarios" ? "is-active" : ""} ${scenariosDone === scenariosTotal ? "is-done" : ""}" data-phase="scenarios" ${!scenariosUnlocked ? "disabled" : ""} type="button">
              <span class="step-idx">3</span>
              <span class="step-label">Scenarios</span>
              <span class="step-count">${scenariosDone}/${scenariosTotal}</span>
            </button>
          </nav>

          <div class="topbar-right">
            <div class="score-badge" title="Archivist Precedent Points">
              <span class="score-val">${this.saveData.score}</span>
              <span class="score-lbl">PTS</span>
            </div>
            <button class="icon-btn" id="btn-guide" type="button" title="How to Decode">Guide</button>
            <button class="icon-btn" id="btn-mute" type="button" title="Toggle Sound">
              ${archiveAudio.isMuted() ? "Muted" : "Sound"}
            </button>
          </div>
        </header>

        <main class="desk-workspace">
          ${this.renderWorkspaceBody(doc, prog)}
        </main>
      </div>

      ${this.showArchiveModal ? this.renderArchiveModal() : ""}
      ${this.showGuideModal ? this.renderGuideModal() : ""}
    `;
      this.bindDeskEvents(doc, prog);
      if (this.activePhase === "checks") {
        requestAnimationFrame(() => this.drawCheckThreads());
      }
    }
    renderWorkspaceBody(doc, prog) {
      if (this.activePhase === "unpack") {
        return this.renderUnpackPhase(doc, prog);
      }
      if (this.activePhase === "checks") {
        return this.renderChecksPhase(doc, prog);
      }
      if (this.activePhase === "scenarios") {
        return this.renderScenariosPhase(doc, prog);
      }
      return this.renderCompletePhase(doc);
    }
    renderParchmentSheet(doc, prog, mode, activeScenarioClauseTarget) {
      const clausesHtml = doc.clauses.map((clause) => {
        const isDecoded = prog.decodedClauseIds.includes(clause.id);
        const isActive = mode === "unpack" && clause.id === this.activeClauseId;
        const isScenarioMatched = mode === "scenarios" && activeScenarioClauseTarget === clause.id;
        const partMeta = FUNCTIONAL_PART_META[clause.part];
        const highlightedText = this.highlightKeyPhrase(
          clause.archaicText,
          clause.keyPhrase,
          isActive || isDecoded || isScenarioMatched
        );
        return `
          <button
            type="button"
            class="parchment-clause ${isActive ? "is-active" : ""} ${isDecoded ? "is-decoded" : ""} ${mode === "scenarios" ? "is-scenario-target" : ""} ${isScenarioMatched ? "is-ruled" : ""}"
            data-clause-id="${clause.id}"
          >
            <div class="clause-header-row">
              <span class="clause-section">${clause.sectionLabel}</span>
              ${isDecoded ? `<span class="clause-part-tag" style="--tag-color:${partMeta.color}">${partMeta.shortLabel}</span>` : `<span class="clause-pending-tag">Undecoded</span>`}
            </div>
            <p class="clause-archaic">&ldquo;${highlightedText}&rdquo;</p>
            ${isDecoded ? `<div class="clause-decoded-note">
                     <span class="seal-dot" aria-hidden="true"></span>
                     <span>${clause.plainSummary}</span>
                   </div>` : ""}
          </button>
        `;
      }).join("");
      return `
      <section class="parchment-panel" aria-label="Historical Document">
        <div class="parchment-sheet">
          <div class="parchment-meta-row">
            <span class="parchment-era">${doc.eraLabel}</span>
            <span class="parchment-code">${doc.archiveCode}</span>
          </div>
          <h2 class="parchment-title">${doc.title}</h2>
          <p class="parchment-subtitle">${doc.subtitle}</p>
          <div class="parchment-divider" aria-hidden="true"></div>
          <div class="parchment-clauses">
            ${clausesHtml}
          </div>
        </div>
      </section>
    `;
    }
    highlightKeyPhrase(text, phrase, active) {
      if (!active || !phrase) return text;
      const idx = text.toLowerCase().indexOf(phrase.toLowerCase());
      if (idx < 0) return text;
      const before = text.slice(0, idx);
      const match = text.slice(idx, idx + phrase.length);
      const after = text.slice(idx + phrase.length);
      return `${before}<mark class="quill-mark">${match}</mark>${after}`;
    }
    renderUnpackPhase(doc, prog) {
      const activeClause = doc.clauses.find((c) => c.id === this.activeClauseId) ?? doc.clauses[0];
      const isAlreadyDecoded = prog.decodedClauseIds.includes(activeClause.id);
      const allDecoded = prog.decodedClauseIds.length === doc.clauses.length;
      const shuffledOptions = deterministicShuffle(
        activeClause.options,
        activeClause.id
      );
      const partButtons = PART_ORDER.map((partKey) => {
        const meta = FUNCTIONAL_PART_META[partKey];
        const selected = isAlreadyDecoded ? activeClause.part === partKey : this.selectedPart === partKey;
        return `
        <button
          type="button"
          class="part-choice-btn ${selected ? "is-selected" : ""}"
          style="--part-accent:${meta.color}"
          data-part="${partKey}"
          ${isAlreadyDecoded ? "disabled" : ""}
        >
          <span class="part-choice-title">${meta.label}</span>
        </button>
      `;
      }).join("");
      const optionCards = shuffledOptions.map((opt) => {
        const selected = isAlreadyDecoded ? opt.isCorrect : this.selectedOptionId === opt.id;
        return `
          <button
            type="button"
            class="plain-option-card ${selected ? "is-selected" : ""} ${isAlreadyDecoded && opt.isCorrect ? "is-verified" : ""}"
            data-option-id="${opt.id}"
            ${isAlreadyDecoded ? "disabled" : ""}
          >
            <span class="option-bullet" aria-hidden="true"></span>
            <span class="option-text">${opt.text}</span>
          </button>
        `;
      }).join("");
      const canSubmit = !isAlreadyDecoded && Boolean(this.selectedPart && this.selectedOptionId);
      return `
      <div class="two-col-layout">
        ${this.renderParchmentSheet(doc, prog, "unpack")}
        <aside class="sidebar-panel" aria-label="Plain-English Decoder">
          <div class="sidebar-card">
            <div class="sidebar-header">
              <span class="sidebar-kicker">STEP 1 \xB7 CLAUSE DECODER</span>
              <h3 class="sidebar-title">${activeClause.sectionLabel}</h3>
            </div>

            <div class="decoder-block">
              <div class="decoder-label">1. Identify Functional Part</div>
              <div class="part-grid">${partButtons}</div>
            </div>

            <div class="decoder-block">
              <div class="decoder-label">2. Select Plain-English Obligation or Right</div>
              <div class="option-stack">${optionCards}</div>
            </div>

            ${this.renderFeedbackBanner(
        isAlreadyDecoded ? {
          tone: "success",
          title: `Stamped \xB7 ${FUNCTIONAL_PART_META[activeClause.part].label}`,
          body: activeClause.explanation
        } : this.feedback
      )}

            <div class="sidebar-footer-actions">
              ${!isAlreadyDecoded ? `<button class="btn-primary" id="btn-verify-clause" type="button" ${canSubmit ? "" : "disabled"}>
                       Verify &amp; Stamp Clause
                     </button>` : allDecoded ? `<button class="btn-primary" id="btn-goto-checks" type="button">
                         Proceed to Checks &amp; Balances &rarr;
                       </button>` : `<button class="btn-primary" id="btn-next-clause" type="button">
                         Next Undecoded Clause &rarr;
                       </button>`}
            </div>
          </div>
        </aside>
      </div>
    `;
    }
    renderChecksPhase(doc, prog) {
      const allMatched = prog.matchedCheckIds.length === doc.checks.length;
      const shuffledOversights = deterministicShuffle(doc.checks, `${doc.id}-oversights`);
      const clauseNodesHtml = doc.checks.map((pair, idx) => {
        const matched = prog.matchedCheckIds.includes(pair.id);
        const selected = this.selectedCheckClauseId === pair.id;
        return `
          <button
            type="button"
            class="evidence-node clause-node ${selected ? "is-selected" : ""} ${matched ? "is-matched" : ""}"
            data-check-clause="${pair.id}"
            ${matched ? "disabled" : ""}
          >
            <div class="node-kicker">CLAUSE ${idx + 1}</div>
            <div class="node-body">${pair.clauseSummary}</div>
            <span class="node-pin right-pin" aria-hidden="true"></span>
          </button>
        `;
      }).join("");
      const oversightNodesHtml = shuffledOversights.map((pair) => {
        const matched = prog.matchedCheckIds.includes(pair.id);
        return `
          <button
            type="button"
            class="evidence-node oversight-node ${matched ? "is-matched" : ""} ${this.selectedCheckClauseId && !matched ? "is-ready" : ""}"
            data-check-oversight="${pair.oversightId}"
            ${matched ? "disabled" : ""}
          >
            <span class="node-pin left-pin" aria-hidden="true"></span>
            <div class="node-kicker">INSTITUTIONAL CHECK</div>
            <div class="node-title">${pair.oversightTitle}</div>
            <div class="node-body">${pair.oversightDetail}</div>
          </button>
        `;
      }).join("");
      return `
      <section class="checks-board-wrap" aria-label="Checks and Balances Evidence Board">
        <div class="checks-header-bar">
          <div>
            <span class="sidebar-kicker">STEP 2 \xB7 CHECKS &amp; BALANCES TRACING</span>
            <h2 class="checks-title">Connect each governing clause to the institutional check that balances it.</h2>
          </div>
          <div class="checks-instruction-pill">
            ${allMatched ? "All institutional checks verified" : this.selectedCheckClauseId ? "Now select the matching Institutional Check on the right" : "Select a Clause node on the left to begin a trace"}
          </div>
        </div>

        <div class="checks-stage" id="checks-stage">
          <svg class="checks-svg" id="checks-svg" aria-hidden="true"></svg>
          <div class="checks-col">
            <div class="checks-col-heading">Governing Clauses</div>
            ${clauseNodesHtml}
          </div>
          <div class="checks-col">
            <div class="checks-col-heading">Oversight &amp; Institutional Balances</div>
            ${oversightNodesHtml}
          </div>
        </div>

        <div class="checks-footer">
          <div class="checks-feedback-slot">
            ${this.renderFeedbackBanner(this.feedback)}
          </div>
          ${allMatched ? `<button class="btn-primary" id="btn-goto-scenarios" type="button">
                   Proceed to Civic Scenarios &rarr;
                 </button>` : ""}
        </div>
      </section>
    `;
    }
    renderScenariosPhase(doc, prog) {
      const scenario = doc.scenarios[this.activeScenarioIndex] ?? doc.scenarios[0];
      const isSolved = prog.solvedScenarioIds.includes(scenario.id);
      const allSolved = prog.solvedScenarioIds.length === doc.scenarios.length;
      return `
      <div class="two-col-layout">
        ${this.renderParchmentSheet(
        doc,
        prog,
        "scenarios",
        isSolved ? scenario.governingClauseId : void 0
      )}
        <aside class="sidebar-panel" aria-label="Civic Scenario Evidence Card">
          <div class="sidebar-card">
            <div class="sidebar-header">
              <span class="sidebar-kicker">STEP 3 \xB7 CIVIC SCENARIO (${this.activeScenarioIndex + 1} OF ${doc.scenarios.length})</span>
              <h3 class="sidebar-title">${scenario.title}</h3>
              <span class="scenario-tag">${scenario.contextTag}</span>
            </div>

            <div class="scenario-card-body">
              <p class="scenario-narrative">${scenario.narrative}</p>
            </div>

            <div class="scenario-prompt-box">
              <strong>Archivist Task:</strong> Select the exact governing clause on the parchment sheet to the left that resolves this civic scenario.
            </div>

            ${this.renderFeedbackBanner(
        isSolved ? {
          tone: "success",
          title: "Precedent Established",
          body: scenario.rulingExplanation
        } : this.feedback
      )}

            <div class="sidebar-footer-actions">
              ${isSolved && !allSolved ? `<button class="btn-primary" id="btn-next-scenario" type="button">
                       Next Civic Scenario &rarr;
                     </button>` : ""}
              ${allSolved ? `<button class="btn-primary" id="btn-seal-case" type="button">
                       Seal Archive Case &rarr;
                     </button>` : ""}
            </div>
          </div>
        </aside>
      </div>
    `;
    }
    renderCompletePhase(doc) {
      const currentIndex = CIVIC_DOCUMENTS.findIndex((d) => d.id === doc.id);
      const nextDoc = CIVIC_DOCUMENTS.find(
        (d, idx) => idx > currentIndex && !this.getProgress(d.id).completed
      ) ?? CIVIC_DOCUMENTS.find((d) => !this.getProgress(d.id).completed);
      const allComplete = this.getCompletedCaseCount() === CIVIC_DOCUMENTS.length;
      return `
      <section class="complete-stage" aria-label="Case Sealed Summary">
        <div class="complete-card">
          <img class="complete-seal-img" src="assets/sprites/prop_wax_seal.png" alt="Crimson Wax Seal" />
          <div class="sidebar-kicker">${allComplete ? "FULL ARCHIVE MASTERED" : "CASE FOLIO SEALED"}</div>
          <h2 class="complete-title">${doc.title}</h2>
          <p class="complete-sub">
            All ${doc.clauses.length} clauses unpacked, ${doc.checks.length} institutional checks traced, and ${doc.scenarios.length} civic precedents established.
          </p>

          <div class="complete-summary-grid">
            ${doc.clauses.map(
        (c) => `
                  <div class="summary-chip">
                    <span class="summary-part" style="color:${FUNCTIONAL_PART_META[c.part].color}">
                      ${FUNCTIONAL_PART_META[c.part].label}
                    </span>
                    <span class="summary-text">${c.plainSummary}</span>
                  </div>
                `
      ).join("")}
          </div>

          <div class="complete-actions">
            ${nextDoc ? `<button class="btn-primary" id="btn-next-case" data-next-case="${nextDoc.id}" type="button">
                     Open ${nextDoc.romanNumeral}: ${nextDoc.title} &rarr;
                   </button>` : ""}
            <button class="btn-secondary" id="btn-review-archive" type="button">
              Browse Archive Folios (${this.getCompletedCaseCount()}/${CIVIC_DOCUMENTS.length})
            </button>
          </div>
        </div>
      </section>
    `;
    }
    renderFeedbackBanner(fb) {
      if (!fb) return "";
      return `
      <div class="feedback-banner is-${fb.tone}" role="status" aria-live="polite">
        <div class="feedback-title">${fb.title}</div>
        <div class="feedback-body">${fb.body}</div>
      </div>
    `;
    }
    renderArchiveModal() {
      const cards = CIVIC_DOCUMENTS.map((doc) => {
        const prog = this.getProgress(doc.id);
        const isCurrent = doc.id === this.saveData.activeCaseId;
        const decoded = prog.decodedClauseIds.length;
        const total = doc.clauses.length;
        return `
        <button
          type="button"
          class="folio-card ${isCurrent ? "is-current" : ""} ${prog.completed ? "is-complete" : ""}"
          data-open-case="${doc.id}"
        >
          <div class="folio-thumb-wrap">
            <img class="folio-thumb" src="assets/sprites/prop_dossier_folio.png" alt="" />
            ${prog.completed ? `<img class="folio-seal-overlay" src="assets/sprites/prop_wax_seal.png" alt="Sealed" />` : ""}
          </div>
          <div class="folio-meta">
            <div class="folio-kicker">${doc.romanNumeral} \xB7 ${doc.archiveCode}</div>
            <div class="folio-title">${doc.title}</div>
            <div class="folio-sub">${doc.eraLabel}</div>
            <div class="folio-status">
              ${prog.completed ? '<span class="status-sealed">Sealed &amp; Verified</span>' : `<span>${decoded}/${total} Clauses Decoded</span>`}
            </div>
          </div>
        </button>
      `;
      }).join("");
      return `
      <div class="modal-backdrop" id="modal-backdrop">
        <div class="modal-sheet modal-wide" role="dialog" aria-label="Civic Archive Index">
          <div class="modal-header">
            <div>
              <div class="sidebar-kicker">CIVIC ARCHIVE INDEX</div>
              <h2 class="modal-title">Select a Historical Document Folio</h2>
            </div>
            <button class="icon-btn" id="btn-close-modal" type="button">Close</button>
          </div>
          <div class="folio-grid">${cards}</div>
        </div>
      </div>
    `;
    }
    renderGuideModal() {
      const partsHtml = PART_ORDER.map((key) => {
        const meta = FUNCTIONAL_PART_META[key];
        return `
        <div class="guide-part-row">
          <span class="clause-part-tag" style="--tag-color:${meta.color}">${meta.label}</span>
          <span>${meta.description}</span>
        </div>
      `;
      }).join("");
      return `
      <div class="modal-backdrop" id="modal-backdrop">
        <div class="modal-sheet" role="dialog" aria-label="How to Decode Civic Documents">
          <div class="modal-header">
            <div>
              <div class="sidebar-kicker">ARCHIVIST FIELD GUIDE</div>
              <h2 class="modal-title">How to Decode Civic Documents</h2>
            </div>
            <button class="icon-btn" id="btn-close-modal" type="button">Close</button>
          </div>
          <div class="guide-body">
            <p class="guide-intro">
              Work through each historical document at your own unhurried pace\u2014there are no timers or penalties.
            </p>
            <div class="guide-steps">
              <div><strong>1. Unpack Clauses:</strong> Read the highlighted archaic clause on the parchment, classify its functional part, and match its plain-English meaning.</div>
              <div><strong>2. Trace Checks &amp; Balances:</strong> Connect governing clauses to the institutional oversight mechanism that balances them.</div>
              <div><strong>3. Apply Precedent:</strong> Read a grounded real-world civic scenario and click the exact governing clause on the parchment.</div>
            </div>
            <div class="guide-section-heading">Four Functional Parts</div>
            <div class="guide-parts">${partsHtml}</div>
          </div>
        </div>
      </div>
    `;
    }
    bindTitleEvents() {
      this.root.querySelector("#btn-start-archive")?.addEventListener("click", () => this.startFromTitle());
      this.root.querySelector("#btn-title-guide")?.addEventListener("click", () => {
        void archiveAudio.ensureUnlockedAndPlaying();
        archiveAudio.playSfx("select");
        this.showGuideModal = true;
        this.render();
      });
      this.bindModalClose();
    }
    bindModalClose() {
      this.root.querySelector("#btn-close-modal")?.addEventListener("click", () => {
        archiveAudio.playSfx("select");
        this.showArchiveModal = false;
        this.showGuideModal = false;
        this.render();
      });
      this.root.querySelector("#modal-backdrop")?.addEventListener("click", (e) => {
        if (e.target === e.currentTarget) {
          archiveAudio.playSfx("select");
          this.showArchiveModal = false;
          this.showGuideModal = false;
          this.render();
        }
      });
      this.root.querySelectorAll("[data-open-case]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.openCase;
          if (id) this.openCase(id);
        });
      });
    }
    bindDeskEvents(doc, prog) {
      this.root.querySelector("#btn-open-archive")?.addEventListener("click", () => {
        void archiveAudio.ensureUnlockedAndPlaying();
        archiveAudio.playSfx("paper_turn");
        this.showArchiveModal = true;
        this.render();
      });
      this.root.querySelector("#btn-guide")?.addEventListener("click", () => {
        void archiveAudio.ensureUnlockedAndPlaying();
        archiveAudio.playSfx("select");
        this.showGuideModal = true;
        this.render();
      });
      this.root.querySelector("#btn-mute")?.addEventListener("click", () => {
        archiveAudio.toggleMute();
        this.render();
      });
      this.root.querySelectorAll("[data-phase]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const phase = btn.dataset.phase;
          if (!phase || btn.disabled) return;
          archiveAudio.playSfx("paper_turn");
          this.activePhase = phase;
          this.feedback = null;
          this.selectedCheckClauseId = null;
          if (phase === "scenarios") {
            this.activeScenarioIndex = this.findFirstUnsolvedScenarioIndex(doc);
          }
          this.onStateChanged();
          this.render();
        });
      });
      this.root.querySelectorAll("[data-clause-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const clauseId = btn.dataset.clauseId;
          if (!clauseId) return;
          if (this.activePhase === "unpack") {
            archiveAudio.playSfx("select");
            this.activeClauseId = clauseId;
            this.selectedPart = null;
            this.selectedOptionId = null;
            this.feedback = null;
            this.render();
          } else if (this.activePhase === "scenarios") {
            this.handleScenarioClausePick(doc, prog, clauseId);
          }
        });
      });
      this.root.querySelectorAll("[data-part]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (btn.disabled) return;
          archiveAudio.playSfx("select");
          this.selectedPart = btn.dataset.part;
          this.feedback = null;
          this.render();
        });
      });
      this.root.querySelectorAll("[data-option-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (btn.disabled) return;
          archiveAudio.playSfx("select");
          this.selectedOptionId = btn.dataset.optionId ?? null;
          this.feedback = null;
          this.render();
        });
      });
      this.root.querySelector("#btn-verify-clause")?.addEventListener("click", () => {
        this.handleVerifyClause(doc, prog);
      });
      this.root.querySelector("#btn-next-clause")?.addEventListener("click", () => {
        archiveAudio.playSfx("paper_turn");
        this.activeClauseId = this.findFirstUndecodedClauseId(doc);
        this.selectedPart = null;
        this.selectedOptionId = null;
        this.feedback = null;
        this.render();
      });
      this.root.querySelector("#btn-goto-checks")?.addEventListener("click", () => {
        archiveAudio.playSfx("paper_turn");
        this.activePhase = "checks";
        this.feedback = null;
        this.selectedCheckClauseId = null;
        this.onStateChanged();
        this.render();
      });
      this.root.querySelectorAll("[data-check-clause]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.checkClause;
          if (!id || btn.disabled) return;
          archiveAudio.playSfx("select");
          this.selectedCheckClauseId = id;
          this.feedback = null;
          this.render();
        });
      });
      this.root.querySelectorAll("[data-check-oversight]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const oversightId = btn.dataset.checkOversight;
          if (!oversightId || btn.disabled) return;
          this.handleOversightPick(doc, prog, oversightId);
        });
      });
      this.root.querySelector("#btn-goto-scenarios")?.addEventListener("click", () => {
        archiveAudio.playSfx("paper_turn");
        this.activePhase = "scenarios";
        this.activeScenarioIndex = this.findFirstUnsolvedScenarioIndex(doc);
        this.feedback = null;
        this.onStateChanged();
        this.render();
      });
      this.root.querySelector("#btn-next-scenario")?.addEventListener("click", () => {
        archiveAudio.playSfx("paper_turn");
        this.activeScenarioIndex = this.findFirstUnsolvedScenarioIndex(doc);
        this.feedback = null;
        this.render();
      });
      this.root.querySelector("#btn-seal-case")?.addEventListener("click", () => {
        prog.completed = true;
        this.activePhase = "complete";
        this.feedback = null;
        archiveAudio.playSfx("case_sealed", { volume: 0.72 });
        deskEvents.emit("desk:case-sealed");
        this.saveAndNotify();
        this.render();
      });
      this.root.querySelector("#btn-next-case")?.addEventListener("click", (e) => {
        const nextId = e.currentTarget.dataset.nextCase;
        if (nextId) this.openCase(nextId);
      });
      this.root.querySelector("#btn-review-archive")?.addEventListener("click", () => {
        archiveAudio.playSfx("paper_turn");
        this.showArchiveModal = true;
        this.render();
      });
      this.bindModalClose();
    }
    handleVerifyClause(doc, prog) {
      const clause = doc.clauses.find((c) => c.id === this.activeClauseId);
      if (!clause || !this.selectedPart || !this.selectedOptionId) return;
      const chosenOption = clause.options.find((o) => o.id === this.selectedOptionId);
      if (!chosenOption) return;
      const partRight = this.selectedPart === clause.part;
      const optionRight = chosenOption.isCorrect;
      if (partRight && optionRight) {
        if (!prog.decodedClauseIds.includes(clause.id)) {
          prog.decodedClauseIds.push(clause.id);
          this.saveData.score += 30;
        }
        this.feedback = {
          tone: "success",
          title: `Stamped \xB7 ${FUNCTIONAL_PART_META[clause.part].label}`,
          body: clause.explanation
        };
        archiveAudio.playSfx("quill_chime");
        archiveAudio.playSfx("stamp_thud", { volume: 0.45 });
        deskEvents.emit("desk:stamp", { xNorm: 0.34, yNorm: 0.5 });
        this.saveAndNotify();
        this.render();
        return;
      }
      archiveAudio.playSfx("retry");
      if (!partRight && !optionRight) {
        this.feedback = {
          tone: "hint",
          title: "Re-examine Both the Part & Meaning",
          body: `${chosenOption.hint} Also consider whether the clause states a broad purpose, names a grievance/principle, grants an authority, or restricts power.`
        };
      } else if (!partRight) {
        const selectedLabel = FUNCTIONAL_PART_META[this.selectedPart].label;
        this.feedback = {
          tone: "hint",
          title: `Plain-English Meaning Fits \u2014 Check the Functional Part`,
          body: `Your translation is accurate, but this clause is not "${selectedLabel}". Look closely at the underlined phrase "${clause.keyPhrase}" to see what structural role it plays.`
        };
      } else {
        this.feedback = {
          tone: "hint",
          title: `Functional Part Correct \u2014 Refine the Translation`,
          body: chosenOption.hint
        };
      }
      this.render();
    }
    handleOversightPick(doc, prog, oversightId) {
      if (!this.selectedCheckClauseId) {
        archiveAudio.playSfx("select");
        this.feedback = {
          tone: "hint",
          title: "Choose a Clause First",
          body: "Select one of the Governing Clause nodes on the left, then click the Institutional Check on the right that balances it."
        };
        this.render();
        return;
      }
      const pair = doc.checks.find((c) => c.id === this.selectedCheckClauseId);
      if (!pair) return;
      if (pair.oversightId === oversightId) {
        if (!prog.matchedCheckIds.includes(pair.id)) {
          prog.matchedCheckIds.push(pair.id);
          this.saveData.score += 35;
        }
        this.selectedCheckClauseId = null;
        this.feedback = {
          tone: "success",
          title: `Check Verified \xB7 ${pair.oversightTitle}`,
          body: pair.explanation
        };
        archiveAudio.playSfx("quill_chime");
        deskEvents.emit("desk:shimmer", { xNorm: 0.5, yNorm: 0.5, color: 14859376 });
        this.saveAndNotify();
        this.render();
      } else {
        archiveAudio.playSfx("retry");
        this.feedback = {
          tone: "hint",
          title: "Not That Institutional Balance",
          body: `Think about which body or safeguard directly restrains or enforces: "${pair.clauseSummary}"`
        };
        this.render();
      }
    }
    handleScenarioClausePick(doc, prog, clauseId) {
      const scenario = doc.scenarios[this.activeScenarioIndex];
      if (!scenario) return;
      if (prog.solvedScenarioIds.includes(scenario.id)) {
        return;
      }
      if (clauseId === scenario.governingClauseId) {
        prog.solvedScenarioIds.push(scenario.id);
        this.saveData.score += 40;
        this.feedback = {
          tone: "success",
          title: "Precedent Established",
          body: scenario.rulingExplanation
        };
        archiveAudio.playSfx("quill_chime");
        archiveAudio.playSfx("stamp_thud", { volume: 0.48 });
        deskEvents.emit("desk:stamp", { xNorm: 0.35, yNorm: 0.52 });
        this.saveAndNotify();
        this.render();
      } else {
        archiveAudio.playSfx("retry");
        this.feedback = {
          tone: "hint",
          title: "Different Clause Applies Here",
          body: scenario.wrongHint
        };
        this.render();
      }
    }
    drawCheckThreads() {
      const stage = this.root.querySelector("#checks-stage");
      const svg = this.root.querySelector("#checks-svg");
      if (!stage || !svg) return;
      const doc = this.getActiveDocument();
      const prog = this.getProgress(doc.id);
      const stageRect = stage.getBoundingClientRect();
      svg.setAttribute("width", `${stageRect.width}`);
      svg.setAttribute("height", `${stageRect.height}`);
      svg.setAttribute("viewBox", `0 0 ${stageRect.width} ${stageRect.height}`);
      const lines = [];
      for (const pair of doc.checks) {
        if (!prog.matchedCheckIds.includes(pair.id)) continue;
        const leftEl = stage.querySelector(
          `[data-check-clause="${pair.id}"]`
        );
        const rightEl = stage.querySelector(
          `[data-check-oversight="${pair.oversightId}"]`
        );
        if (!leftEl || !rightEl) continue;
        const lr = leftEl.getBoundingClientRect();
        const rr = rightEl.getBoundingClientRect();
        const x1 = lr.right - stageRect.left;
        const y1 = lr.top + lr.height * 0.5 - stageRect.top;
        const x2 = rr.left - stageRect.left;
        const y2 = rr.top + rr.height * 0.5 - stageRect.top;
        const cx = (x1 + x2) * 0.5;
        lines.push(
          `<path d="M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}" fill="none" stroke="rgba(216,180,106,0.9)" stroke-width="3.5" stroke-linecap="round" />`
        );
        lines.push(
          `<path d="M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}" fill="none" stroke="rgba(148,42,42,0.85)" stroke-width="1.5" stroke-dasharray="6 4" />`
        );
      }
      svg.innerHTML = lines.join("");
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const canvasHost = document.getElementById("phaser-root");
    const uiRoot = document.getElementById("ui-root");
    if (!canvasHost || !uiRoot) {
      throw new Error("Missing #phaser-root or #ui-root mount elements");
    }
    const savedData = await hydrateArchiveSave();
    const deskScene = new DeskScene();
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: canvasHost,
      backgroundColor: "#1e2226",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [deskScene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (event) => {
          event.preventDefault();
        });
      }
    });
    const unlockOnce = () => {
      void archiveAudio.ensureUnlockedAndPlaying();
      window.removeEventListener("pointerdown", unlockOnce);
      window.removeEventListener("keydown", unlockOnce);
    };
    window.addEventListener("pointerdown", unlockOnce, { passive: true });
    window.addEventListener("keydown", unlockOnce, { passive: true });
    const syncWindowHandle = () => {
      if (!ui) return;
      window.game = {
        state: {
          screen: ui.getScreen(),
          score: ui.getScore(),
          lives: 1,
          player: {
            activeCaseId: ui.getActiveCaseId(),
            phase: ui.getActivePhase(),
            casesCompleted: ui.getCompletedCaseCount(),
            totalCases: CIVIC_DOCUMENTS.length,
            clausesDecoded: ui.getTotalDecodedClauses()
          }
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            deskScene.stepSimulation(dt);
          }
        },
        pause() {
          game.scene.pause("DeskScene");
        },
        resume() {
          game.scene.resume("DeskScene");
        },
        openCase(caseId) {
          ui.openCase(caseId);
        }
      };
    };
    const ui = new ArchiveUI(uiRoot, savedData, syncWindowHandle);
    syncWindowHandle();
    const unsubscribeAutoSave = bindArchiveAutoSave(() => ui.getSnapshot());
    window.addEventListener("beforeunload", () => {
      unsubscribeAutoSave();
    });
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWNSZkdmYy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvc2NlbmVzL0Rlc2tTY2VuZS50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9zeXN0ZW1zL2V2ZW50cy50cyIsICIuLi9zcmMvZGF0YS9kb2N1bWVudHMudHMiLCAiLi4vc3JjL3R5cGVzLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvc3lzdGVtcy9hdWRpby50cyIsICIuLi9zcmMvc3lzdGVtcy9zdG9yYWdlLnRzIiwgIi4uL3NyYy91aS9BcmNoaXZlVUkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IERlc2tTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0Rlc2tTY2VuZSc7XG5pbXBvcnQgeyBBcmNoaXZlVUkgfSBmcm9tICcuL3VpL0FyY2hpdmVVSSc7XG5pbXBvcnQgeyBDSVZJQ19ET0NVTUVOVFMgfSBmcm9tICcuL2RhdGEvZG9jdW1lbnRzJztcbmltcG9ydCB7IGFyY2hpdmVBdWRpbyB9IGZyb20gJy4vc3lzdGVtcy9hdWRpbyc7XG5pbXBvcnQgeyBiaW5kQXJjaGl2ZUF1dG9TYXZlLCBoeWRyYXRlQXJjaGl2ZVNhdmUgfSBmcm9tICcuL3N5c3RlbXMvc3RvcmFnZSc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFByb2NlZWQgY2xlYW5seSBpZiBmb250IEFQSSByZWplY3RzXG4gICAgfVxuICB9XG5cbiAgY29uc3QgY2FudmFzSG9zdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwaGFzZXItcm9vdCcpO1xuICBjb25zdCB1aVJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktcm9vdCcpO1xuICBpZiAoIWNhbnZhc0hvc3QgfHwgIXVpUm9vdCkge1xuICAgIHRocm93IG5ldyBFcnJvcignTWlzc2luZyAjcGhhc2VyLXJvb3Qgb3IgI3VpLXJvb3QgbW91bnQgZWxlbWVudHMnKTtcbiAgfVxuXG4gIGNvbnN0IHNhdmVkRGF0YSA9IGF3YWl0IGh5ZHJhdGVBcmNoaXZlU2F2ZSgpO1xuXG4gIGNvbnN0IGRlc2tTY2VuZSA9IG5ldyBEZXNrU2NlbmUoKTtcbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiBjYW52YXNIb3N0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMxZTIyMjYnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbZGVza1NjZW5lXSxcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuZXZlbnRzLm9uY2UoJ3JlYWR5JywgKCkgPT4ge1xuICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgIGlmIChjYW52YXMpIHtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGV2ZW50KSA9PiB7XG4gICAgICAgIGV2ZW50LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIFVubG9jayBhdWRpbyBvbiBmaXJzdCBnZXN0dXJlIGFueXdoZXJlXG4gIGNvbnN0IHVubG9ja09uY2UgPSAoKSA9PiB7XG4gICAgdm9pZCBhcmNoaXZlQXVkaW8uZW5zdXJlVW5sb2NrZWRBbmRQbGF5aW5nKCk7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgdW5sb2NrT25jZSk7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB1bmxvY2tPbmNlKTtcbiAgfTtcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgdW5sb2NrT25jZSwgeyBwYXNzaXZlOiB0cnVlIH0pO1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9ja09uY2UsIHsgcGFzc2l2ZTogdHJ1ZSB9KTtcblxuICBjb25zdCBzeW5jV2luZG93SGFuZGxlID0gKCkgPT4ge1xuICAgIGlmICghdWkpIHJldHVybjtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB7XG4gICAgICAgIHNjcmVlbjogdWkuZ2V0U2NyZWVuKCksXG4gICAgICAgIHNjb3JlOiB1aS5nZXRTY29yZSgpLFxuICAgICAgICBsaXZlczogMSxcbiAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgYWN0aXZlQ2FzZUlkOiB1aS5nZXRBY3RpdmVDYXNlSWQoKSxcbiAgICAgICAgICBwaGFzZTogdWkuZ2V0QWN0aXZlUGhhc2UoKSxcbiAgICAgICAgICBjYXNlc0NvbXBsZXRlZDogdWkuZ2V0Q29tcGxldGVkQ2FzZUNvdW50KCksXG4gICAgICAgICAgdG90YWxDYXNlczogQ0lWSUNfRE9DVU1FTlRTLmxlbmd0aCxcbiAgICAgICAgICBjbGF1c2VzRGVjb2RlZDogdWkuZ2V0VG90YWxEZWNvZGVkQ2xhdXNlcygpLFxuICAgICAgICB9LFxuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgZGVza1NjZW5lLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlKCkge1xuICAgICAgICBnYW1lLnNjZW5lLnBhdXNlKCdEZXNrU2NlbmUnKTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKSB7XG4gICAgICAgIGdhbWUuc2NlbmUucmVzdW1lKCdEZXNrU2NlbmUnKTtcbiAgICAgIH0sXG4gICAgICBvcGVuQ2FzZShjYXNlSWQ6IHN0cmluZykge1xuICAgICAgICB1aS5vcGVuQ2FzZShjYXNlSWQpO1xuICAgICAgfSxcbiAgICB9O1xuICB9O1xuXG4gIGNvbnN0IHVpID0gbmV3IEFyY2hpdmVVSSh1aVJvb3QsIHNhdmVkRGF0YSwgc3luY1dpbmRvd0hhbmRsZSk7XG4gIHN5bmNXaW5kb3dIYW5kbGUoKTtcblxuICBjb25zdCB1bnN1YnNjcmliZUF1dG9TYXZlID0gYmluZEFyY2hpdmVBdXRvU2F2ZSgoKSA9PiB1aS5nZXRTbmFwc2hvdCgpKTtcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2JlZm9yZXVubG9hZCcsICgpID0+IHtcbiAgICB1bnN1YnNjcmliZUF1dG9TYXZlKCk7XG4gIH0pO1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGRlc2tFdmVudHMgfSBmcm9tICcuLi9zeXN0ZW1zL2V2ZW50cyc7XG5cbmludGVyZmFjZSBEdXN0TW90ZSB7XG4gIGdyYXBoaWM6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGJhc2VBbHBoYTogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgRGVza1NjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBiZ0ltYWdlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2UgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsYW1wR2xvdzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGlua3dlbGxQcm9wOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2UgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB3ZWlnaHRQcm9wOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2UgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzZWFsUHJvcDogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHVzdE1vdGVzOiBEdXN0TW90ZVtdID0gW107XG4gIHByaXZhdGUgc2ltVGltZSA9IDA7XG5cbiAgcHJpdmF0ZSBvblN0YW1wQm91bmQgPSAocGF5bG9hZDogeyB4Tm9ybT86IG51bWJlcjsgeU5vcm0/OiBudW1iZXIgfSkgPT4ge1xuICAgIHRoaXMucGxheVN0YW1wRWZmZWN0KHBheWxvYWQueE5vcm0gPz8gMC41LCBwYXlsb2FkLnlOb3JtID8/IDAuNSk7XG4gIH07XG5cbiAgcHJpdmF0ZSBvblNoaW1tZXJCb3VuZCA9IChwYXlsb2FkOiB7IHhOb3JtPzogbnVtYmVyOyB5Tm9ybT86IG51bWJlcjsgY29sb3I/OiBudW1iZXIgfSkgPT4ge1xuICAgIHRoaXMucGxheVNoaW1tZXJCdXJzdChwYXlsb2FkLnhOb3JtID8/IDAuNSwgcGF5bG9hZC55Tm9ybSA/PyAwLjUsIHBheWxvYWQuY29sb3IgPz8gMHhkOGI0NmEpO1xuICB9O1xuXG4gIHByaXZhdGUgb25DYXNlU2VhbGVkQm91bmQgPSAoKSA9PiB7XG4gICAgdGhpcy5wbGF5Q2FzZVNlYWxlZEZsb3VyaXNoKCk7XG4gIH07XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdEZXNrU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdkZXNrX3NsYXRlJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9kZXNrX3NsYXRlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncHJvcF9pbmt3ZWxsX3F1aWxsJywgJ2Fzc2V0cy9zcHJpdGVzL3Byb3BfaW5rd2VsbF9xdWlsbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Byb3Bfd2F4X3NlYWwnLCAnYXNzZXRzL3Nwcml0ZXMvcHJvcF93YXhfc2VhbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Byb3BfYnJhc3Nfd2VpZ2h0JywgJ2Fzc2V0cy9zcHJpdGVzL3Byb3BfYnJhc3Nfd2VpZ2h0LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncHJvcF9kb3NzaWVyX2ZvbGlvJywgJ2Fzc2V0cy9zcHJpdGVzL3Byb3BfZG9zc2llcl9mb2xpby5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5kdXN0TW90ZXMgPSBbXTtcbiAgICB0aGlzLnNpbVRpbWUgPSAwO1xuXG4gICAgLy8gV2FybSBjb3VydHJvb20gc2xhdGUgZGVzayBiYWNrZ3JvdW5kXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2Rlc2tfc2xhdGUnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuXG4gICAgLy8gU3VidGxlIGJyZWF0aGluZyBhbWJlciBiYW5rZXIncy1sYW1wIGxpZ2h0IHBvb2xcbiAgICB0aGlzLmxhbXBHbG93ID0gdGhpcy5hZGRcbiAgICAgIC5jaXJjbGUoMCwgMCwgMzIwLCAweGYyYzk3ZCwgMC4wOClcbiAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKVxuICAgICAgLnNldERlcHRoKDEpO1xuXG4gICAgLy8gVG9wLWRvd24gZGVzayBwcm9wcyBmcmFtaW5nIHRoZSBldmlkZW5jZSBkZXNrXG4gICAgdGhpcy53ZWlnaHRQcm9wID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAncHJvcF9icmFzc193ZWlnaHQnKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgzKVxuICAgICAgLnNldEFscGhhKDAuOTIpO1xuXG4gICAgdGhpcy5pbmt3ZWxsUHJvcCA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ3Byb3BfaW5rd2VsbF9xdWlsbCcpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDMpXG4gICAgICAuc2V0QWxwaGEoMC45NCk7XG5cbiAgICB0aGlzLnNlYWxQcm9wID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAncHJvcF93YXhfc2VhbCcpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDMpXG4gICAgICAuc2V0QWxwaGEoMC44OCk7XG5cbiAgICAvLyBBbWJpZW50IHdhcm0gZHVzdCBtb3RlcyBmbG9hdGluZyBpbiB0aGUgbGFtcCBsaWdodFxuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDIyOyBpKyspIHtcbiAgICAgIGNvbnN0IHIgPSBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMS4yLCAyLjgpO1xuICAgICAgY29uc3QgYmFzZUFscGhhID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAuMDgsIDAuMjQpO1xuICAgICAgY29uc3QgbW90ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5jaXJjbGUoXG4gICAgICAgICAgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKHcgKiAwLjA4LCB3ICogMC45MiksXG4gICAgICAgICAgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKGggKiAwLjA4LCBoICogMC45MiksXG4gICAgICAgICAgcixcbiAgICAgICAgICAweGY3ZGNhMyxcbiAgICAgICAgICBiYXNlQWxwaGEsXG4gICAgICAgIClcbiAgICAgICAgLnNldERlcHRoKDQpO1xuICAgICAgdGhpcy5kdXN0TW90ZXMucHVzaCh7XG4gICAgICAgIGdyYXBoaWM6IG1vdGUsXG4gICAgICAgIHZ4OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTYsIDYpLFxuICAgICAgICB2eTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC00LCAtMS4yKSxcbiAgICAgICAgYmFzZUFscGhhLFxuICAgICAgICBwaGFzZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAsIE1hdGguUEkgKiAyKSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMubGF5b3V0RGVzayh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG5cbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSwgdGhpcyk7XG4gICAgZGVza0V2ZW50cy5vbignZGVzazpzdGFtcCcsIHRoaXMub25TdGFtcEJvdW5kKTtcbiAgICBkZXNrRXZlbnRzLm9uKCdkZXNrOnNoaW1tZXInLCB0aGlzLm9uU2hpbW1lckJvdW5kKTtcbiAgICBkZXNrRXZlbnRzLm9uKCdkZXNrOmNhc2Utc2VhbGVkJywgdGhpcy5vbkNhc2VTZWFsZWRCb3VuZCk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSwgdGhpcyk7XG4gICAgICBkZXNrRXZlbnRzLm9mZignZGVzazpzdGFtcCcsIHRoaXMub25TdGFtcEJvdW5kKTtcbiAgICAgIGRlc2tFdmVudHMub2ZmKCdkZXNrOnNoaW1tZXInLCB0aGlzLm9uU2hpbW1lckJvdW5kKTtcbiAgICAgIGRlc2tFdmVudHMub2ZmKCdkZXNrOmNhc2Utc2VhbGVkJywgdGhpcy5vbkNhc2VTZWFsZWRCb3VuZCk7XG4gICAgICB0aGlzLmR1c3RNb3RlcyA9IFtdO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSwgNTApIC8gMTAwMDtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zaW1UaW1lICs9IGR0O1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIGlmICh0aGlzLmxhbXBHbG93KSB7XG4gICAgICB0aGlzLmxhbXBHbG93LnNldEFscGhhKDAuMDY1ICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMC44NSkgKiAwLjAyKTtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IG1vdGUgb2YgdGhpcy5kdXN0TW90ZXMpIHtcbiAgICAgIG1vdGUuZ3JhcGhpYy54ICs9IG1vdGUudnggKiBkdDtcbiAgICAgIG1vdGUuZ3JhcGhpYy55ICs9IG1vdGUudnkgKiBkdDtcbiAgICAgIG1vdGUuZ3JhcGhpYy5zZXRBbHBoYShcbiAgICAgICAgbW90ZS5iYXNlQWxwaGEgKiAoMC42NSArIDAuMzUgKiBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAxLjQgKyBtb3RlLnBoYXNlKSksXG4gICAgICApO1xuICAgICAgaWYgKG1vdGUuZ3JhcGhpYy55IDwgLTEwKSB7XG4gICAgICAgIG1vdGUuZ3JhcGhpYy55ID0gaCArIDEwO1xuICAgICAgICBtb3RlLmdyYXBoaWMueCA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2Vlbih3ICogMC4wOCwgdyAqIDAuOTIpO1xuICAgICAgfVxuICAgICAgaWYgKG1vdGUuZ3JhcGhpYy54IDwgLTEwKSBtb3RlLmdyYXBoaWMueCA9IHcgKyAxMDtcbiAgICAgIGlmIChtb3RlLmdyYXBoaWMueCA+IHcgKyAxMCkgbW90ZS5ncmFwaGljLnggPSAtMTA7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpOiB2b2lkIHtcbiAgICB0aGlzLmxheW91dERlc2soZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dERlc2sod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYmdJbWFnZSkgcmV0dXJuO1xuXG4gICAgLy8gQ292ZXIgdmlld3BvcnQgY2xlYW5seSB3aXRoIHNsYXRlIGNvdXJ0cm9vbSBkZXNrXG4gICAgY29uc3Qgc2NhbGVYID0gd2lkdGggLyB0aGlzLmJnSW1hZ2Uud2lkdGg7XG4gICAgY29uc3Qgc2NhbGVZID0gaGVpZ2h0IC8gdGhpcy5iZ0ltYWdlLmhlaWdodDtcbiAgICBjb25zdCBjb3ZlclNjYWxlID0gTWF0aC5tYXgoc2NhbGVYLCBzY2FsZVkpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3aWR0aCAqIDAuNSwgaGVpZ2h0ICogMC41KS5zZXRTY2FsZShjb3ZlclNjYWxlKTtcblxuICAgIGlmICh0aGlzLmxhbXBHbG93KSB7XG4gICAgICB0aGlzLmxhbXBHbG93XG4gICAgICAgIC5zZXRQb3NpdGlvbih3aWR0aCAqIDAuNSwgaGVpZ2h0ICogMC4xNilcbiAgICAgICAgLnNldFJhZGl1cyhNYXRoLm1heCh3aWR0aCwgaGVpZ2h0KSAqIDAuMzgpO1xuICAgIH1cblxuICAgIGNvbnN0IGNvbXBhY3QgPSB3aWR0aCA8IDkyMCB8fCBoZWlnaHQgPCA1MDA7XG4gICAgY29uc3QgcHJvcFNjYWxlID0gY29tcGFjdCA/IDAuMjQgOiBNYXRoLm1pbigwLjQyLCBNYXRoLm1heCgwLjI4LCB3aWR0aCAvIDMyMDApKTtcblxuICAgIGlmICh0aGlzLndlaWdodFByb3ApIHtcbiAgICAgIHRoaXMud2VpZ2h0UHJvcFxuICAgICAgICAuc2V0UG9zaXRpb24oY29tcGFjdCA/IDM2IDogNTQsIGhlaWdodCAtIChjb21wYWN0ID8gMzQgOiA1MikpXG4gICAgICAgIC5zZXRTY2FsZShwcm9wU2NhbGUgKiAwLjk1KVxuICAgICAgICAuc2V0VmlzaWJsZSh3aWR0aCA+PSA2ODApO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmlua3dlbGxQcm9wKSB7XG4gICAgICB0aGlzLmlua3dlbGxQcm9wXG4gICAgICAgIC5zZXRQb3NpdGlvbih3aWR0aCAtIChjb21wYWN0ID8gNDIgOiA2NiksIGhlaWdodCAtIChjb21wYWN0ID8gMzggOiA1OCkpXG4gICAgICAgIC5zZXRTY2FsZShwcm9wU2NhbGUgKiAxLjEpXG4gICAgICAgIC5zZXRWaXNpYmxlKHdpZHRoID49IDY4MCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2VhbFByb3ApIHtcbiAgICAgIHRoaXMuc2VhbFByb3BcbiAgICAgICAgLnNldFBvc2l0aW9uKHdpZHRoIC0gKGNvbXBhY3QgPyA0MCA6IDYyKSwgY29tcGFjdCA/IDc0IDogOTYpXG4gICAgICAgIC5zZXRTY2FsZShwcm9wU2NhbGUgKiAwLjc4KVxuICAgICAgICAuc2V0Um90YXRpb24oLTAuMTQpXG4gICAgICAgIC5zZXRWaXNpYmxlKHdpZHRoID49IDk2MCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwbGF5U3RhbXBFZmZlY3QoeE5vcm06IG51bWJlciwgeU5vcm06IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHggPSB0aGlzLnNjYWxlLndpZHRoICogeE5vcm07XG4gICAgY29uc3QgeSA9IHRoaXMuc2NhbGUuaGVpZ2h0ICogeU5vcm07XG5cbiAgICBjb25zdCBzdGFtcCA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoeCwgeSwgJ3Byb3Bfd2F4X3NlYWwnKVxuICAgICAgLnNldERlcHRoKDIwKVxuICAgICAgLnNldFNjYWxlKDAuNylcbiAgICAgIC5zZXRBbHBoYSgwLjk1KVxuICAgICAgLnNldFJvdGF0aW9uKFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMC4xOCwgMC4xOCkpO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHN0YW1wLFxuICAgICAgc2NhbGU6IDAuMzYsXG4gICAgICBkdXJhdGlvbjogMTcwLFxuICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGxheVNoaW1tZXJCdXJzdCh4Tm9ybSwgeU5vcm0sIDB4ZDhiNDZhKTtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiBzdGFtcCxcbiAgICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgICBzY2FsZTogMC40MixcbiAgICAgICAgICBkZWxheTogNDIwLFxuICAgICAgICAgIGR1cmF0aW9uOiAzODAsXG4gICAgICAgICAgZWFzZTogJ1NpbmUuZWFzZUluT3V0JyxcbiAgICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBzdGFtcC5kZXN0cm95KCksXG4gICAgICAgIH0pO1xuICAgICAgfSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcGxheVNoaW1tZXJCdXJzdCh4Tm9ybTogbnVtYmVyLCB5Tm9ybTogbnVtYmVyLCBjb2xvcjogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY3ggPSB0aGlzLnNjYWxlLndpZHRoICogeE5vcm07XG4gICAgY29uc3QgY3kgPSB0aGlzLnNjYWxlLmhlaWdodCAqIHlOb3JtO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IChNYXRoLlBJICogMiAqIGkpIC8gMTQgKyBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTAuMTgsIDAuMTgpO1xuICAgICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigyOCwgNzYpO1xuICAgICAgY29uc3QgZG90ID0gdGhpcy5hZGRcbiAgICAgICAgLmNpcmNsZShjeCwgY3ksIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigyLCA0LjIpLCBjb2xvciwgMC44NSlcbiAgICAgICAgLnNldERlcHRoKDE5KTtcblxuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogZG90LFxuICAgICAgICB4OiBjeCArIE1hdGguY29zKGFuZ2xlKSAqIGRpc3QsXG4gICAgICAgIHk6IGN5ICsgTWF0aC5zaW4oYW5nbGUpICogZGlzdCxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIHNjYWxlOiAwLjMsXG4gICAgICAgIGR1cmF0aW9uOiBQaGFzZXIuTWF0aC5CZXR3ZWVuKDQyMCwgNjgwKSxcbiAgICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBkb3QuZGVzdHJveSgpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwbGF5Q2FzZVNlYWxlZEZsb3VyaXNoKCk6IHZvaWQge1xuICAgIHRoaXMucGxheVN0YW1wRWZmZWN0KDAuNSwgMC40Nik7XG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDE1MCwgKCkgPT4ge1xuICAgICAgdGhpcy5wbGF5U2hpbW1lckJ1cnN0KDAuMzUsIDAuNDgsIDB4ZThjNzdiKTtcbiAgICAgIHRoaXMucGxheVNoaW1tZXJCdXJzdCgwLjY1LCAwLjQ4LCAweGM3NGE0YSk7XG4gICAgfSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIERlc2tFdmVudHMge1xuICAnZGVzazpzdGFtcCc6IChwYXlsb2FkOiB7IHhOb3JtPzogbnVtYmVyOyB5Tm9ybT86IG51bWJlcjsgbGFiZWw/OiBzdHJpbmcgfSkgPT4gdm9pZDtcbiAgJ2Rlc2s6c2hpbW1lcic6IChwYXlsb2FkOiB7IHhOb3JtPzogbnVtYmVyOyB5Tm9ybT86IG51bWJlcjsgY29sb3I/OiBudW1iZXIgfSkgPT4gdm9pZDtcbiAgJ2Rlc2s6Y2FzZS1zZWFsZWQnOiAoKSA9PiB2b2lkO1xuICAnZGVzazpjYXNlLW9wZW5lZCc6IChjYXNlSW5kZXg6IG51bWJlcikgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNvbnN0IGRlc2tFdmVudHMgPSBuZXcgRXZlbnRFbWl0dGVyPERlc2tFdmVudHM+KCk7XG4iLCAiaW1wb3J0IHR5cGUgeyBDaXZpY0RvY3VtZW50IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQ0lWSUNfRE9DVU1FTlRTOiBDaXZpY0RvY3VtZW50W10gPSBbXG4gIHtcbiAgICBpZDogJ2NvbG9uaWFsLWNoYXJ0ZXInLFxuICAgIHJvbWFuTnVtZXJhbDogJ0Nhc2UgSScsXG4gICAgdGl0bGU6ICdUaGUgQ29sb25pYWwgQ2hhcnRlciBvZiBSaWdodHMnLFxuICAgIGVyYUxhYmVsOiAnQ2lyY2EgMTY4OSBcdTAwQjcgRm91bmRhdGlvbmFsIENoYXJ0ZXInLFxuICAgIHN1YnRpdGxlOiAnQ29uc2VudCBvZiB0aGUgR292ZXJuZWQsIEFzc2VtYmx5IFRheGF0aW9uLCBhbmQgSGFiZWFzIFNhZmVndWFyZHMnLFxuICAgIGFyY2hpdmVDb2RlOiAnQVJDLTE2ODktQScsXG4gICAgY2xhdXNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2NjLTEnLFxuICAgICAgICBzZWN0aW9uTGFiZWw6ICdBcnRpY2xlIEkgXHUwMEI3IE9wZW5pbmcgRGVjbGFyYXRpb24nLFxuICAgICAgICBhcmNoYWljVGV4dDpcbiAgICAgICAgICAnV2hlcmVhcyB0aGUgd2VsZmFyZSBvZiB0aGlzIENvbW1vbndlYWx0aCByZXN0ZXRoIHVwb24gdGhlIG11dHVhbCBjb3ZlbmFudCBvZiBmcmVlIGluaGFiaXRhbnRzLCB3ZSBkbyBvcmRhaW4gdGhpcyBDaGFydGVyIHRvIHNlY3VyZSBsYXdmdWwgb3JkZXIsIGltcGFydGlhbCBqdXN0aWNlLCBhbmQgdGhlIGVuZHVyaW5nIGxpYmVydHkgb2YgcG9zdGVyaXR5LicsXG4gICAgICAgIGtleVBocmFzZTogJ3dlIGRvIG9yZGFpbiB0aGlzIENoYXJ0ZXIgdG8gc2VjdXJlIGxhd2Z1bCBvcmRlciwgaW1wYXJ0aWFsIGp1c3RpY2UnLFxuICAgICAgICBwYXJ0OiAncHJlYW1ibGUnLFxuICAgICAgICBwbGFpblN1bW1hcnk6ICdFc3RhYmxpc2hlcyB0aGUgY2hhcnRlclx1MjAxOXMgY29yZSBwdXJwb3NlOiBsYXdmdWwgb3JkZXIsIGZhaXIganVzdGljZSwgYW5kIGxhc3RpbmcgbGliZXJ0eS4nLFxuICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdjYy0xLWEnLFxuICAgICAgICAgICAgdGV4dDogJ1N0YXRlcyB0aGF0IHRoZSBjaGFydGVyIGlzIGNyZWF0ZWQgYnkgbXV0dWFsIGFncmVlbWVudCB0byBndWFyYW50ZWUgZmFpciBqdXN0aWNlIGFuZCBsYXN0aW5nIHB1YmxpYyBsaWJlcnR5LicsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgICAgICBoaW50OiAnJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnY2MtMS1iJyxcbiAgICAgICAgICAgIHRleHQ6ICdHcmFudHMgdGhlIEdvdmVybm9yIGVtZXJnZW5jeSBhdXRob3JpdHkgdG8gc3VzcGVuZCBsb2NhbCBjb3VydHMgZHVyaW5nIHRpbWVzIG9mIGNpdmlsIHVucmVzdC4nLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIGhpbnQ6ICdMb29rIGF0IHRoZSBvcGVuaW5nIHdvcmRzIFwiV2hlcmVhcy4uLiB3ZSBkbyBvcmRhaW4gdGhpcyBDaGFydGVyIHRvIHNlY3VyZS5cIiBJdCBzdGF0ZXMgdGhlIGNoYXJ0ZXJcdTIwMTlzIGJyb2FkIHB1cnBvc2UgcmF0aGVyIHRoYW4gZ3JhbnRpbmcgZW1lcmdlbmN5IHBvd2VyLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2NjLTEtYycsXG4gICAgICAgICAgICB0ZXh0OiAnUmVxdWlyZXMgZXZlcnkgY29hc3RhbCB0b3duIHRvIGNvbnRyaWJ1dGUgYW4gYW5udWFsIHNoaXBwaW5nIGxldnkgdG8gdGhlIHJveWFsIHRyZWFzdXJ5LicsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgaGludDogJ05vIHRheCBvciBzaGlwcGluZyBsZXZ5IGlzIG1lbnRpb25lZCBoZXJlXHUyMDE0dGhpcyBwYXNzYWdlIHNldHMgb3V0IHRoZSBvdmVyYXJjaGluZyBpZGVhbHMgYmVoaW5kIHRoZSBjaGFydGVyLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgZXhwbGFuYXRpb246XG4gICAgICAgICAgJ09wZW5pbmcgcGhyYXNlcyBsaWtlIFwiV2hlcmVhcy4uLiB3ZSBkbyBvcmRhaW5cIiBzaWduYWwgYSBQcmVhbWJsZTogdGhleSBmcmFtZSB0aGUgY2hhcnRlclx1MjAxOXMgbGVnaXRpbWFjeSBhbmQgcHVycG9zZSB3aXRob3V0IHlldCBncmFudGluZyBhIHNwZWNpZmljIG9wZXJhdGlvbmFsIHBvd2VyLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NjLTInLFxuICAgICAgICBzZWN0aW9uTGFiZWw6ICdBcnRpY2xlIElJIFx1MDBCNyBTdGF0ZW1lbnQgb2YgUmVkcmVzcycsXG4gICAgICAgIGFyY2hhaWNUZXh0OlxuICAgICAgICAgICdTZWVpbmcgdGhhdCBDcm93biBtYWdpc3RyYXRlcyBoYXZlIGhlcmV0b2ZvcmUgbGV2aWVkIGN1c3RvbXMgd2l0aG91dCBjb21tb24gY29uc2VudCBhbmQgZGlzc29sdmVkIGVsZWN0ZWQgY291bmNpbHMgYXQgbWVyZSBwbGVhc3VyZSwgd2UgYWZmaXJtIHRoYXQgbGVnaXRpbWF0ZSBydWxlIGRlcml2ZXMgc29sZWx5IGZyb20gdGhlIGNvbnNlbnQgb2YgdGhlIGdvdmVybmVkLicsXG4gICAgICAgIGtleVBocmFzZTogJ2xldmllZCBjdXN0b21zIHdpdGhvdXQgY29tbW9uIGNvbnNlbnQgYW5kIGRpc3NvbHZlZCBlbGVjdGVkIGNvdW5jaWxzJyxcbiAgICAgICAgcGFydDogJ2dyaWV2YW5jZXMnLFxuICAgICAgICBwbGFpblN1bW1hcnk6ICdEb2N1bWVudHMgcGFzdCByb3lhbCBhYnVzZXMgYW5kIGFmZmlybXMgdGhhdCBsYXdmdWwgYXV0aG9yaXR5IHJlcXVpcmVzIHB1YmxpYyBjb25zZW50LicsXG4gICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2NjLTItYScsXG4gICAgICAgICAgICB0ZXh0OiAnTGlzdHMgcGFzdCBhYnVzZXNcdTIwMTR1bmFwcHJvdmVkIHRheGVzIGFuZCBkaXNzb2x2ZWQgYXNzZW1ibGllc1x1MjAxNGFuZCBkZWNsYXJlcyB0aGF0IHZhbGlkIGdvdmVybm1lbnQgcmVxdWlyZXMgcHVibGljIGNvbnNlbnQuJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgICAgIGhpbnQ6ICcnLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdjYy0yLWInLFxuICAgICAgICAgICAgdGV4dDogJ0F1dGhvcml6ZXMgQ3Jvd24gbWFnaXN0cmF0ZXMgdG8gY29sbGVjdCBjdXN0b21zIGR1dGllcyB3aGVuZXZlciBsb2NhbCBjb3VuY2lscyBmYWlsIHRvIGNvbnZlbmUuJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICBoaW50OiAnUmUtcmVhZCBcImhlcmV0b2ZvcmUgbGV2aWVkLi4uIHdpdGhvdXQgY29tbW9uIGNvbnNlbnQuXCIgVGhlIGNsYXVzZSBjcml0aWNpemVzIHRoYXQgcHJhY3RpY2UgYXMgYW4gYWJ1c2UgcmF0aGVyIHRoYW4gYXBwcm92aW5nIGl0LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2NjLTItYycsXG4gICAgICAgICAgICB0ZXh0OiAnRXN0YWJsaXNoZXMgYSBwZXJtYW5lbnQgYWRtaXJhbHR5IGNvdXJ0IHRvIHNldHRsZSBkaXNwdXRlcyBiZXR3ZWVuIGhhcmJvciBtZXJjaGFudHMuJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICBoaW50OiAnVGhpcyBwYXNzYWdlIGRvZXMgbm90IGNyZWF0ZSBhIGNvdXJ0OyBpdCByZWNvcmRzIGdyaWV2YW5jZXMgYW5kIHN0YXRlcyBhIGZvdW5kYXRpb25hbCBjaXZpYyBwcmluY2lwbGUuJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnQnkgbmFtaW5nIGNvbmNyZXRlIHBhc3QgYWJ1c2VzIChcImhlcmV0b2ZvcmUgbGV2aWVkIGN1c3RvbXMgd2l0aG91dCBjb21tb24gY29uc2VudFwiKSBhbmQgcGFpcmluZyB0aGVtIHdpdGggYSBnb3Zlcm5pbmcgcHJpbmNpcGxlIChcImNvbnNlbnQgb2YgdGhlIGdvdmVybmVkXCIpLCB0aGlzIGNsYXVzZSBzZXJ2ZXMgYXMgR3JpZXZhbmNlcyAvIFByaW5jaXBsZXMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2MtMycsXG4gICAgICAgIHNlY3Rpb25MYWJlbDogJ0FydGljbGUgSUlJIFx1MDBCNyBBc3NlbWJseSBBdXRob3JpdHknLFxuICAgICAgICBhcmNoYWljVGV4dDpcbiAgICAgICAgICAnVGhlIEdlbmVyYWwgQXNzZW1ibHksIGR1bHkgY2hvc2VuIGJ5IHRoZSBmcmVlbWVuIG9mIGVhY2ggc2hpcmUsIHNoYWxsIGhvbGQgc29sZSBwb3dlciB0byBhc3Nlc3MgcHVibGljIHJhdGVzLCBjaGFydGVyIG11bmljaXBhbCByb2FkcywgYW5kIGFwcHJvcHJpYXRlIGZ1bmRzIGZvciB0aGUgY29tbW9uIGRlZmVuc2UuJyxcbiAgICAgICAga2V5UGhyYXNlOiAnc2hhbGwgaG9sZCBzb2xlIHBvd2VyIHRvIGFzc2VzcyBwdWJsaWMgcmF0ZXMuLi4gYW5kIGFwcHJvcHJpYXRlIGZ1bmRzJyxcbiAgICAgICAgcGFydDogJ3Bvd2VycycsXG4gICAgICAgIHBsYWluU3VtbWFyeTogJ0dpdmVzIHRoZSBlbGVjdGVkIEFzc2VtYmx5IGV4Y2x1c2l2ZSBhdXRob3JpdHkgdG8gbGV2eSB0YXhlcyBhbmQgZnVuZCBwdWJsaWMgd29ya3MgYW5kIGRlZmVuc2UuJyxcbiAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnY2MtMy1hJyxcbiAgICAgICAgICAgIHRleHQ6ICdHcmFudHMgdGhlIGVsZWN0ZWQgQXNzZW1ibHkgZXhjbHVzaXZlIGF1dGhvcml0eSB0byBsZXZ5IHRheGVzLCBmdW5kIGluZnJhc3RydWN0dXJlLCBhbmQgYWxsb2NhdGUgZGVmZW5zZSBidWRnZXRzLicsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgICAgICBoaW50OiAnJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnY2MtMy1iJyxcbiAgICAgICAgICAgIHRleHQ6ICdGb3JiaWRzIHRoZSBHZW5lcmFsIEFzc2VtYmx5IGZyb20gc3BlbmRpbmcgcHVibGljIHJldmVudWUgb24gcm9hZCBjb25zdHJ1Y3Rpb24gb3IgZGVmZW5zZS4nLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIGhpbnQ6ICdOb3RpY2UgXCJzaGFsbCBob2xkIHNvbGUgcG93ZXIgdG8gYXNzZXNzLi4uIGFuZCBhcHByb3ByaWF0ZS5cIiBUaGF0IGlzIGFuIGFmZmlybWF0aXZlIGdyYW50IG9mIGF1dGhvcml0eSwgbm90IGEgcHJvaGliaXRpb24uJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnY2MtMy1jJyxcbiAgICAgICAgICAgIHRleHQ6ICdBbGxvd3MgdGhlIEdvdmVybm9yIHRvIHZldG8gYW55IGxvY2FsIGVsZWN0aW9uIGhlbGQgd2l0aGluIHRoZSBjb2FzdGFsIHNoaXJlcy4nLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIGhpbnQ6ICdUaGUgY2xhdXNlIGZvY3VzZXMgb24gd2hhdCB0aGUgR2VuZXJhbCBBc3NlbWJseSBpcyBlbXBvd2VyZWQgdG8gZG9cdTIwMTR0YXhpbmcgYW5kIGFwcHJvcHJpYXRpbmcgZnVuZHMuJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnXCJTaGFsbCBob2xkIHNvbGUgcG93ZXIgdG8uLi5cIiBpcyBjbGFzc2ljIEVudW1lcmF0ZWQgUG93ZXJzIGxhbmd1YWdlOiBpdCBleHBsaWNpdGx5IGFzc2lnbnMgdGF4aW5nIGFuZCBzcGVuZGluZyBhdXRob3JpdHkgdG8gdGhlIHJlcHJlc2VudGF0aXZlIGxlZ2lzbGF0dXJlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NjLTQnLFxuICAgICAgICBzZWN0aW9uTGFiZWw6ICdBcnRpY2xlIElWIFx1MDBCNyBTYWZlZ3VhcmQgb2YgTGliZXJ0eScsXG4gICAgICAgIGFyY2hhaWNUZXh0OlxuICAgICAgICAgICdObyBwZXJzb24gd2l0aGluIHRoaXMganVyaXNkaWN0aW9uIHNoYWxsIGJlIHNlaXplZCwgaGVsZCBpbiB3YXJkLCBvciBzdHJpcHBlZCBvZiBmcmVlaG9sZCBlc3RhdGUgc2F2ZSBieSB3cml0dGVuIHdhcnJhbnQgc3BlY2lmeWluZyB0aGUgY2hhcmdlIGFuZCBieSBsYXdmdWwganVkZ21lbnQgb2YgYW4gaW1wYXJ0aWFsIGp1cnkgb2YgcGVlcnMuJyxcbiAgICAgICAga2V5UGhyYXNlOiAnTm8gcGVyc29uLi4uIHNoYWxsIGJlIHNlaXplZC4uLiBzYXZlIGJ5IHdyaXR0ZW4gd2FycmFudC4uLiBhbmQgaW1wYXJ0aWFsIGp1cnknLFxuICAgICAgICBwYXJ0OiAnbGltaXRhdGlvbnMnLFxuICAgICAgICBwbGFpblN1bW1hcnk6ICdCYXJzIG9mZmljaWFscyBmcm9tIGFycmVzdGluZyBwZW9wbGUgb3Igc2VpemluZyBwcm9wZXJ0eSB3aXRob3V0IGEgc3BlY2lmaWMgd2FycmFudCBhbmQganVyeSB0cmlhbC4nLFxuICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdjYy00LWEnLFxuICAgICAgICAgICAgdGV4dDogJ1Byb2hpYml0cyBvZmZpY2lhbHMgZnJvbSBkZXRhaW5pbmcgcmVzaWRlbnRzIG9yIHRha2luZyBwcm9wZXJ0eSB1bmxlc3MgdGhleSBoYXZlIGEgc3BlY2lmaWMgd3JpdHRlbiB3YXJyYW50IGFuZCBhIGp1cnlcdTIwMTlzIHZlcmRpY3QuJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgICAgIGhpbnQ6ICcnLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdjYy00LWInLFxuICAgICAgICAgICAgdGV4dDogJ0VtcG93ZXJzIHNoZXJpZmZzIHRvIGhvbGQgc3VzcGVjdHMgaW5kZWZpbml0ZWx5IHdoaWxlIGF3YWl0aW5nIHRlc3RpbW9ueSBmcm9tIGhhcmJvciB3aXRuZXNzZXMuJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICBoaW50OiAnV2F0Y2ggdGhlIG5lZ2F0aXZlIHF1YWxpZmllciBcIk5vIHBlcnNvbi4uLiBzaGFsbCBiZSBzZWl6ZWQuLi4gc2F2ZSBieS5cIiBJdCBwbGFjZXMgYSBzdHJpY3QgbGltaXQgb24gZGV0ZW50aW9uLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2NjLTQtYycsXG4gICAgICAgICAgICB0ZXh0OiAnUmVxdWlyZXMgZXZlcnkgcHJvcGVydHkgb3duZXIgdG8gc2VydmUgb24gYSBqdXJ5IHR3aWNlIGVhY2ggY2FsZW5kYXIgeWVhci4nLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIGhpbnQ6ICdUaGlzIGNsYXVzZSBwcm90ZWN0cyByZXNpZGVudHMgZnJvbSBhcmJpdHJhcnkgYXJyZXN0IGFuZCBzZWl6dXJlIHJhdGhlciB0aGFuIGltcG9zaW5nIGEgeWVhcmx5IGp1cnkgcXVvdGEuJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnTmVnYXRpdmUgcGhyYXNpbmcgKFwiTm8gcGVyc29uLi4uIHNoYWxsIGJlLi4uIHNhdmUgYnlcIikgc2lnbmFscyBhIExpbWl0YXRpb246IGl0IGNhcnZlcyBvdXQgYSBwcm90ZWN0ZWQgem9uZSBvZiBwZXJzb25hbCBsaWJlcnR5IHRoYXQgb2ZmaWNpYWxzIGNhbm5vdCBjcm9zcyB3aXRob3V0IGR1ZSBwcm9jZXNzLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgY2hlY2tzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2MtY2hrLTEnLFxuICAgICAgICBjbGF1c2VJZDogJ2NjLTMnLFxuICAgICAgICBjbGF1c2VTdW1tYXJ5OiAnQXNzZW1ibHkgaG9sZHMgc29sZSBwb3dlciB0byBhc3Nlc3MgdGF4ZXMgYW5kIGFwcHJvcHJpYXRlIHB1YmxpYyBmdW5kcy4nLFxuICAgICAgICBvdmVyc2lnaHRJZDogJ2NjLW92LTEnLFxuICAgICAgICBvdmVyc2lnaHRUaXRsZTogJ1JlZ3VsYXIgU2hpcmUgRWxlY3Rpb25zJyxcbiAgICAgICAgb3ZlcnNpZ2h0RGV0YWlsOiAnVm90ZXJzIGNhbiByZXBsYWNlIEFzc2VtYmx5IG1lbWJlcnMgd2hvIGltcG9zZSB1bmZhaXIgb3IgZXhjZXNzaXZlIHB1YmxpYyByYXRlcy4nLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnR3JhbnRpbmcgdGF4aW5nIHBvd2VyIGV4Y2x1c2l2ZWx5IHRvIGFuIGVsZWN0ZWQgQXNzZW1ibHkgY2hlY2tzIGV4ZWN1dGl2ZSBvdmVycmVhY2gsIHdoaWxlIHJlZ3VsYXIgc2hpcmUgZWxlY3Rpb25zIGtlZXAgdGhlIEFzc2VtYmx5IGFjY291bnRhYmxlIHRvIHRheHBheWVycy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjYy1jaGstMicsXG4gICAgICAgIGNsYXVzZUlkOiAnY2MtNCcsXG4gICAgICAgIGNsYXVzZVN1bW1hcnk6ICdObyBkZXRlbnRpb24gb3IgcHJvcGVydHkgc2VpenVyZSB3aXRob3V0IHdyaXR0ZW4gd2FycmFudCBhbmQgaW1wYXJ0aWFsIGp1cnkuJyxcbiAgICAgICAgb3ZlcnNpZ2h0SWQ6ICdjYy1vdi0yJyxcbiAgICAgICAgb3ZlcnNpZ2h0VGl0bGU6ICdJbmRlcGVuZGVudCBNYWdpc3RyYXRlICYgSnVyeSBSZXZpZXcnLFxuICAgICAgICBvdmVyc2lnaHREZXRhaWw6ICdDb3VydHMgbXVzdCByZXZpZXcgd3JpdHRlbiBjaGFyZ2VzIGFuZCBlbXBhbmVsIHBlZXJzIGJlZm9yZSBsaWJlcnR5IG9yIGVzdGF0ZSBpcyB0YWtlbi4nLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnUmVxdWlyaW5nIGJvdGggYSB3cml0dGVuIGp1ZGljaWFsIHdhcnJhbnQgYW5kIGFuIGltcGFydGlhbCBqdXJ5IHByZXZlbnRzIGV4ZWN1dGl2ZSBvZmZpY2VycyBmcm9tIGFjdGluZyBhcyBzb2xlIGFjY3VzZXIgYW5kIGp1ZGdlLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgc2NlbmFyaW9zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2Mtc2MtMScsXG4gICAgICAgIHRpdGxlOiAnSGFyYm9yIFBvcnQgVGFyaWZmIERlY3JlZScsXG4gICAgICAgIGNvbnRleHRUYWc6ICdGaXNjYWwgQXV0aG9yaXR5IERpc3B1dGUnLFxuICAgICAgICBuYXJyYXRpdmU6XG4gICAgICAgICAgJ0R1cmluZyBhIHdpbnRlciByZWNlc3MsIHRoZSBSb3lhbCBHb3Zlcm5vciBpc3N1ZXMgYSB1bmlsYXRlcmFsIHByb2NsYW1hdGlvbiBpbXBvc2luZyBhIDUlIGR1dHkgb24gdGltYmVyIGV4cG9ydHMgdG8gcGF5IGZvciBiYXJyYWNrcyByZXBhaXJzLCB3aXRob3V0IGNvbnZlbmluZyB0aGUgR2VuZXJhbCBBc3NlbWJseS4nLFxuICAgICAgICBnb3Zlcm5pbmdDbGF1c2VJZDogJ2NjLTMnLFxuICAgICAgICBydWxpbmdFeHBsYW5hdGlvbjpcbiAgICAgICAgICAnQXJ0aWNsZSBJSUkgdmVzdHMgdGhlIHNvbGUgcG93ZXIgdG8gYXNzZXNzIHB1YmxpYyByYXRlcyBhbmQgYXBwcm9wcmlhdGUgZnVuZHMgaW4gdGhlIEdlbmVyYWwgQXNzZW1ibHkuIFRoZSBHb3Zlcm5vciBjYW5ub3QgaW1wb3NlIGV4cG9ydCBkdXRpZXMgdW5pbGF0ZXJhbGx5LicsXG4gICAgICAgIHdyb25nSGludDpcbiAgICAgICAgICAnQXNrIHdoaWNoIGNsYXVzZSBleHBsaWNpdGx5IGRlY2lkZXMgd2hvIGhvbGRzIHRoZSBzb2xlIHBvd2VyIHRvIGFzc2VzcyB0YXhlcyAoXCJwdWJsaWMgcmF0ZXNcIikgYW5kIGFwcHJvcHJpYXRlIGZ1bmRzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NjLXNjLTInLFxuICAgICAgICB0aXRsZTogJ1Vud2FycmFudGVkIERldGFpbm1lbnQgYXQgdGhlIFdoYXJmJyxcbiAgICAgICAgY29udGV4dFRhZzogJ0R1ZSBQcm9jZXNzIENoYWxsZW5nZScsXG4gICAgICAgIG5hcnJhdGl2ZTpcbiAgICAgICAgICAnQSBjdXN0b21zIG9mZmljZXIgYXJyZXN0cyBhIHByaW50ZXIgc3VzcGVjdGVkIG9mIHB1Ymxpc2hpbmcgY3JpdGljYWwgcGFtcGhsZXRzIGFuZCBsb2NrcyBoaXMgcHJlc3Nyb29tIGZvciB0ZW4gZGF5cyB3aXRob3V0IHByZXNlbnRpbmcgYSB3cml0dGVuIGNoYXJnZSBvciBicmluZ2luZyBoaW0gYmVmb3JlIGEgY291cnQuJyxcbiAgICAgICAgZ292ZXJuaW5nQ2xhdXNlSWQ6ICdjYy00JyxcbiAgICAgICAgcnVsaW5nRXhwbGFuYXRpb246XG4gICAgICAgICAgJ0FydGljbGUgSVYgc3RyaWN0bHkgZm9yYmlkcyBkZXRhaW5pbmcgYW55IHBlcnNvbiBvciBzZWl6aW5nIHByb3BlcnR5IHdpdGhvdXQgYSB3cml0dGVuIHdhcnJhbnQgc3BlY2lmeWluZyB0aGUgY2hhcmdlIGFuZCBsYXdmdWwganVkZ21lbnQgb2YgYW4gaW1wYXJ0aWFsIGp1cnkuJyxcbiAgICAgICAgd3JvbmdIaW50OlxuICAgICAgICAgICdMb29rIGZvciB0aGUgTGltaXRhdGlvbiBjbGF1c2UgdGhhdCBwcm9oaWJpdHMgaG9sZGluZyBhIHBlcnNvbiBvciBzZWl6aW5nIHByb3BlcnR5IHdpdGhvdXQgYSB3cml0dGVuIHdhcnJhbnQgYW5kIGp1cnkgcHJvY2Vzcy4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdmZWRlcmFsLWNvbXBhY3QnLFxuICAgIHJvbWFuTnVtZXJhbDogJ0Nhc2UgSUknLFxuICAgIHRpdGxlOiAnVGhlIEZlZGVyYWwgQ29tcGFjdCAmIFBvd2VycycsXG4gICAgZXJhTGFiZWw6ICdDaXJjYSAxNzg3IFx1MDBCNyBDb25zdGl0dXRpb25hbCBGcmFtZXdvcmsnLFxuICAgIHN1YnRpdGxlOiAnU2VwYXJhdGlvbiBvZiBQb3dlcnMsIEVudW1lcmF0ZWQgQ29tbWVyY2UsIGFuZCBFeGVjdXRpdmUgUmVzdHJhaW50cycsXG4gICAgYXJjaGl2ZUNvZGU6ICdBUkMtMTc4Ny1CJyxcbiAgICBjbGF1c2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZmMtMScsXG4gICAgICAgIHNlY3Rpb25MYWJlbDogJ1ByZWFtYmxlIFx1MDBCNyBVbmlvbiBDb3ZlbmFudCcsXG4gICAgICAgIGFyY2hhaWNUZXh0OlxuICAgICAgICAgICdXZSwgdGhlIENpdGl6ZW5zIG9mIHRoZSBmZWRlcmF0ZWQgcHJvdmluY2VzLCBpbiBvcmRlciB0byBiaW5kIG91ciBjb21tb24gZGVmZW5zZSwgaGFybW9uaXplIHRyYWRlIGFtb25nIHNpc3RlciBzdGF0ZXMsIGFuZCB1cGhvbGQgY29uc3RpdHV0aW9uYWwgbGliZXJ0eSwgZG8gZXN0YWJsaXNoIHRoaXMgRmVkZXJhbCBDb21wYWN0LicsXG4gICAgICAgIGtleVBocmFzZTogJ2luIG9yZGVyIHRvIGJpbmQgb3VyIGNvbW1vbiBkZWZlbnNlLCBoYXJtb25pemUgdHJhZGUuLi4gZG8gZXN0YWJsaXNoJyxcbiAgICAgICAgcGFydDogJ3ByZWFtYmxlJyxcbiAgICAgICAgcGxhaW5TdW1tYXJ5OiAnRGVjbGFyZXMgdGhhdCB0aGUgY2l0aXplbnMgZm9ybSBhIGZlZGVyYWwgdW5pb24gZm9yIHNoYXJlZCBkZWZlbnNlLCBzbW9vdGggaW50ZXJzdGF0ZSB0cmFkZSwgYW5kIGxpYmVydHkuJyxcbiAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnZmMtMS1hJyxcbiAgICAgICAgICAgIHRleHQ6ICdTdGF0ZXMgdGhhdCB0aGUgY2l0aXplbnMgdW5pdGUgdW5kZXIgb25lIGNvbXBhY3QgdG8gZW5zdXJlIHNoYXJlZCBkZWZlbnNlLCBzbW9vdGhlciB0cmFkZSwgYW5kIGNvbnN0aXR1dGlvbmFsIGxpYmVydHkuJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgICAgIGhpbnQ6ICcnLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdmYy0xLWInLFxuICAgICAgICAgICAgdGV4dDogJ1RyYW5zZmVycyBhbGwgcHJvdmluY2lhbCBwb2xpY2UgcG93ZXJzIHBlcm1hbmVudGx5IHRvIHRoZSBuYXRpb25hbCBleGVjdXRpdmUuJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICBoaW50OiAnTm90aWNlIFwiaW4gb3JkZXIgdG8uLi4gZG8gZXN0YWJsaXNoLlwiIFRoaXMgb3BlbmluZyBjbGF1c2Ugc3RhdGVzIGNvbGxlY3RpdmUgZ29hbHMsIG5vdCBhIHRyYW5zZmVyIG9mIGxvY2FsIHBvbGljZSBwb3dlcnMuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnZmMtMS1jJyxcbiAgICAgICAgICAgIHRleHQ6ICdBYm9saXNoZXMgcHJvdmluY2lhbCBsZWdpc2xhdHVyZXMgaW4gZmF2b3Igb2YgYSBzaW5nbGUgYXBwb2ludGVkIGNvdW5jaWwuJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICBoaW50OiAnVGhlIHRleHQgcmVmZXJzIHRvIFwiZmVkZXJhdGVkIHByb3ZpbmNlc1wiIHVuaXRpbmcgZm9yIHNoYXJlZCBnb2Fsc1x1MjAxNGl0IGRvZXMgbm90IGFib2xpc2ggcHJvdmluY2lhbCBsZWdpc2xhdHVyZXMuJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnVGhlIHBocmFzZSBcIldlLCB0aGUgQ2l0aXplbnMuLi4gaW4gb3JkZXIgdG8uLi4gZG8gZXN0YWJsaXNoXCIgaXMgYSB0ZXh0Ym9vayBQcmVhbWJsZSBlc3RhYmxpc2hpbmcgcG9wdWxhciBzb3ZlcmVpZ250eSBhbmQgdGhlIG92ZXJhcmNoaW5nIGFpbXMgb2YgdGhlIHVuaW9uLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2ZjLTInLFxuICAgICAgICBzZWN0aW9uTGFiZWw6ICdBcnRpY2xlIEkgXHUwMEI3IFByaW5jaXBsZSBvZiBEaXZpZGVkIEF1dGhvcml0eScsXG4gICAgICAgIGFyY2hhaWNUZXh0OlxuICAgICAgICAgICdXaGVyZWFzIHRoZSBjb25jZW50cmF0aW9uIG9mIGxhd21ha2luZywgZXhlY3V0aW9uLCBhbmQganVkZ21lbnQgaW4gYSBzaW5nbGUgaGFuZCBpcyB0aGUgdmVyeSBkZWZpbml0aW9uIG9mIGFyYml0cmFyeSBydWxlLCB0aGUgcG93ZXJzIG9mIHRoaXMgUmVwdWJsaWMgc2hhbGwgcmVtYWluIGRpc3RpbmN0IGFjcm9zcyB0aHJlZSBjby1lcXVhbCBkZXBhcnRtZW50cy4nLFxuICAgICAgICBrZXlQaHJhc2U6ICdjb25jZW50cmF0aW9uIG9mIGxhd21ha2luZywgZXhlY3V0aW9uLCBhbmQganVkZ21lbnQgaW4gYSBzaW5nbGUgaGFuZCcsXG4gICAgICAgIHBhcnQ6ICdncmlldmFuY2VzJyxcbiAgICAgICAgcGxhaW5TdW1tYXJ5OiAnV2FybnMgYWdhaW5zdCBjb25jZW50cmF0aW5nIHBvd2VyIGluIG9uZSBydWxlciBhbmQgZXN0YWJsaXNoZXMgc2VwYXJhdGlvbiBpbnRvIHRocmVlIGNvLWVxdWFsIGJyYW5jaGVzLicsXG4gICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2ZjLTItYScsXG4gICAgICAgICAgICB0ZXh0OiAnRGVjbGFyZXMgdGhhdCBjb21iaW5pbmcgbGVnaXNsYXRpdmUsIGV4ZWN1dGl2ZSwgYW5kIGp1ZGljaWFsIHBvd2VyIGludml0ZXMgdHlyYW5ueSwgc28gYXV0aG9yaXR5IG11c3Qgc3RheSBkaXZpZGVkIGFtb25nIHRocmVlIGVxdWFsIGJyYW5jaGVzLicsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgICAgICBoaW50OiAnJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnZmMtMi1iJyxcbiAgICAgICAgICAgIHRleHQ6ICdBbGxvd3MgdGhlIENoaWVmIEV4ZWN1dGl2ZSB0byBzZXJ2ZSBzaW11bHRhbmVvdXNseSBhcyBDaGllZiBKdXN0aWNlIGR1cmluZyB3YXJ0aW1lLicsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgaGludDogJ1RoZSBjbGF1c2UgYXJndWVzIHRoZSBleGFjdCBvcHBvc2l0ZVx1MjAxNGNvbWJpbmluZyBleGVjdXRpb24gYW5kIGp1ZGdtZW50IGluIG9uZSBoYW5kIGlzIGNhbGxlZCBcImFyYml0cmFyeSBydWxlLlwiJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnZmMtMi1jJyxcbiAgICAgICAgICAgIHRleHQ6ICdTZXRzIHRoZSBleGFjdCBudW1iZXIgb2YgcmVwcmVzZW50YXRpdmVzIGVhY2ggcHJvdmluY2UgbWF5IHNlbmQgdG8gdGhlIGxvd2VyIGNoYW1iZXIuJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICBoaW50OiAnTm8gYXBwb3J0aW9ubWVudCBmb3JtdWxhIGFwcGVhcnMgaGVyZTsgdGhpcyBjbGF1c2UgYXJ0aWN1bGF0ZXMgdGhlIGZvdW5kYXRpb25hbCBwcmluY2lwbGUgb2Ygc2VwYXJhdGlvbiBvZiBwb3dlcnMuJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnVGhpcyBwYXNzYWdlIGFydGljdWxhdGVzIGEgY29yZSBzdHJ1Y3R1cmFsIHByaW5jaXBsZSAoXCJ0aHJlZSBjby1lcXVhbCBkZXBhcnRtZW50c1wiKSBncm91bmRlZCBpbiBhIGNvbnN0aXR1dGlvbmFsIHdhcm5pbmcgYWdhaW5zdCBjb25jZW50cmF0ZWQgYXV0aG9yaXR5XHUyMDE0aGFsbG1hcmtzIG9mIEdyaWV2YW5jZXMgLyBQcmluY2lwbGVzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2ZjLTMnLFxuICAgICAgICBzZWN0aW9uTGFiZWw6ICdBcnRpY2xlIElJIFx1MDBCNyBFbnVtZXJhdGVkIExlZ2lzbGF0aXZlIFBvd2VyJyxcbiAgICAgICAgYXJjaGFpY1RleHQ6XG4gICAgICAgICAgJ1RoZSBGZWRlcmFsIENvbmdyZXNzIHNoYWxsIGhhdmUgcG93ZXIgdG8gcmVndWxhdGUgY29tbWVyY2UgYWNyb3NzIHByb3ZpbmNpYWwgYm9yZGVycywgY29pbiB1bmlmb3JtIGN1cnJlbmN5LCBlc3RhYmxpc2ggcG9zdCByb2FkcywgYW5kIGVuYWN0IHN0YXR1dGVzIG5lY2Vzc2FyeSBhbmQgcHJvcGVyIHRvIGV4ZWN1dGUgdGhlc2UgZW51bWVyYXRlZCBkdXRpZXMuJyxcbiAgICAgICAga2V5UGhyYXNlOiAnc2hhbGwgaGF2ZSBwb3dlciB0byByZWd1bGF0ZSBjb21tZXJjZS4uLiBjb2luIHVuaWZvcm0gY3VycmVuY3knLFxuICAgICAgICBwYXJ0OiAncG93ZXJzJyxcbiAgICAgICAgcGxhaW5TdW1tYXJ5OiAnRW1wb3dlcnMgQ29uZ3Jlc3MgdG8gbWFuYWdlIGludGVyc3RhdGUgY29tbWVyY2UsIGlzc3VlIG5hdGlvbmFsIGN1cnJlbmN5LCBidWlsZCBwb3N0IHJvYWRzLCBhbmQgcGFzcyBzdXBwb3J0aW5nIGxhd3MuJyxcbiAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnZmMtMy1hJyxcbiAgICAgICAgICAgIHRleHQ6ICdBdXRob3JpemVzIENvbmdyZXNzIHRvIHJlZ3VsYXRlIGNyb3NzLWJvcmRlciB0cmFkZSwgbWludCB1bmlmb3JtIG1vbmV5LCBtYWludGFpbiBwb3N0YWwgcm91dGVzLCBhbmQgcGFzcyBsYXdzIG5lZWRlZCB0byBjYXJyeSBvdXQgdGhvc2UgZHV0aWVzLicsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgICAgICBoaW50OiAnJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnZmMtMy1iJyxcbiAgICAgICAgICAgIHRleHQ6ICdQZXJtaXRzIGVhY2ggcHJvdmluY2UgdG8gcHJpbnQgaXRzIG93biBjb21wZXRpbmcgYmFua25vdGVzIGFuZCB0YXggbmVpZ2hib3JpbmcgcHJvdmluY2VzXHUyMDE5IGdvb2RzLicsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgaGludDogJ0xvb2sgY2xvc2VseTogQ29uZ3Jlc3MgaXMgZ2l2ZW4gcG93ZXIgdG8gXCJjb2luIHVuaWZvcm0gY3VycmVuY3lcIiBhbmQgXCJyZWd1bGF0ZSBjb21tZXJjZSBhY3Jvc3MgcHJvdmluY2lhbCBib3JkZXJzXCIgdG8gcHJldmVudCBmcmFnbWVudGVkIHJ1bGVzLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2ZjLTMtYycsXG4gICAgICAgICAgICB0ZXh0OiAnUHJvaGliaXRzIENvbmdyZXNzIGZyb20gcGFzc2luZyBhbnkgbGF3IHJlbGF0ZWQgdG8gdHJhbnNwb3J0YXRpb24gb3IgYmFua2luZy4nLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIGhpbnQ6ICdcIlNoYWxsIGhhdmUgcG93ZXIgdG8uLi5cIiBpcyBhbiBhZmZpcm1hdGl2ZSBncmFudCBvZiBsZWdpc2xhdGl2ZSBhdXRob3JpdHksIG5vdCBhIGJhbi4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGV4cGxhbmF0aW9uOlxuICAgICAgICAgICdMaXN0aW5nIGNvbmNyZXRlIGRvbWFpbnMgKFwicmVndWxhdGUgY29tbWVyY2VcIiwgXCJjb2luIHVuaWZvcm0gY3VycmVuY3lcIiwgXCJlc3RhYmxpc2ggcG9zdCByb2Fkc1wiKSBwYWlyZWQgd2l0aCBcInNoYWxsIGhhdmUgcG93ZXIgdG9cIiBkZWZpbmVzIEVudW1lcmF0ZWQgUG93ZXJzXHUyMDE0aW5jbHVkaW5nIHRoZSBxdWFsaWZpZWQgXCJuZWNlc3NhcnkgYW5kIHByb3BlclwiIGNsYXVzZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdmYy00JyxcbiAgICAgICAgc2VjdGlvbkxhYmVsOiAnQXJ0aWNsZSBJSUkgXHUwMEI3IFJlc3RyYWludCBvbiBSZXRyb2FjdGl2ZSBMYXcnLFxuICAgICAgICBhcmNoYWljVGV4dDpcbiAgICAgICAgICAnTm8gYmlsbCBvZiBhdHRhaW5kZXIgb3IgZXggcG9zdCBmYWN0byBzdGF0dXRlIHNoYWxsIGJlIGVuYWN0ZWQgYnkgdGhlIENvbmdyZXNzLCBub3Igc2hhbGwgYW55IHRyZWFzdXJ5IG1vbmV5IGJlIGRyYXduIGV4Y2VwdCBpbiBjb25zZXF1ZW5jZSBvZiBhcHByb3ByaWF0aW9ucyBkdWx5IG1hZGUgYnkgbGF3LicsXG4gICAgICAgIGtleVBocmFzZTogJ05vIGJpbGwgb2YgYXR0YWluZGVyIG9yIGV4IHBvc3QgZmFjdG8gc3RhdHV0ZSBzaGFsbCBiZSBlbmFjdGVkJyxcbiAgICAgICAgcGFydDogJ2xpbWl0YXRpb25zJyxcbiAgICAgICAgcGxhaW5TdW1tYXJ5OiAnRm9yYmlkcyBDb25ncmVzcyBmcm9tIHB1bmlzaGluZyBwZW9wbGUgcmV0cm9hY3RpdmVseSBvciB3aXRob3V0IHRyaWFsLCBhbmQgYmFucyB1bmFwcHJvcHJpYXRlZCB0cmVhc3VyeSBzcGVuZGluZy4nLFxuICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdmYy00LWEnLFxuICAgICAgICAgICAgdGV4dDogJ0JhcnMgbGF3bWFrZXJzIGZyb20gcGFzc2luZyByZXRyb2FjdGl2ZSBjcmltaW5hbCBwZW5hbHRpZXMgb3IgbGVnaXNsYXRpdmUgcHVuaXNobWVudHMgd2l0aG91dCB0cmlhbCwgYW5kIHJlcXVpcmVzIGxhd2Z1bCBhcHByb3ByaWF0aW9ucyBiZWZvcmUgc3BlbmRpbmcgcHVibGljIGZ1bmRzLicsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgICAgICBoaW50OiAnJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnZmMtNC1iJyxcbiAgICAgICAgICAgIHRleHQ6ICdHaXZlcyB0aGUgVHJlYXN1cnkgU2VjcmV0YXJ5IGRpc2NyZXRpb24gdG8gc3BlbmQgcmVzZXJ2ZSBmdW5kcyB3aGVuZXZlciBDb25ncmVzcyBpcyBvdXQgb2Ygc2Vzc2lvbi4nLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIGhpbnQ6ICdDaGVjayB0aGUgcmVzdHJpY3Rpb246IFwibm9yIHNoYWxsIGFueSB0cmVhc3VyeSBtb25leSBiZSBkcmF3biBleGNlcHQgaW4gY29uc2VxdWVuY2Ugb2YgYXBwcm9wcmlhdGlvbnMgZHVseSBtYWRlIGJ5IGxhdy5cIicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2ZjLTQtYycsXG4gICAgICAgICAgICB0ZXh0OiAnQWxsb3dzIENvbmdyZXNzIHRvIGNyaW1pbmFsaXplIHBhc3QgYWN0aW9ucyBpZiB0d28tdGhpcmRzIG9mIHByb3ZpbmNlcyBhcHByb3ZlLicsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgaGludDogJ1wiRXggcG9zdCBmYWN0b1wiIG1lYW5zIHJldHJvYWN0aXZlXHUyMDE0YW5kIHRoZSBjbGF1c2UgZmxhdGx5IGZvcmJpZHMgZW5hY3RpbmcgYW55IHN1Y2ggc3RhdHV0ZS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGV4cGxhbmF0aW9uOlxuICAgICAgICAgICdCb3RoIFwiTm8gYmlsbCBvZiBhdHRhaW5kZXIgb3IgZXggcG9zdCBmYWN0byBzdGF0dXRlXCIgYW5kIFwibm9yIHNoYWxsIGFueSB0cmVhc3VyeSBtb25leSBiZSBkcmF3biBleGNlcHQuLi5cIiBwbGFjZSBleHBsaWNpdCBjb25zdGl0dXRpb25hbCBMaW1pdGF0aW9ucyBvbiBsZWdpc2xhdGl2ZSBhbmQgZXhlY3V0aXZlIHBvd2VyLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgY2hlY2tzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZmMtY2hrLTEnLFxuICAgICAgICBjbGF1c2VJZDogJ2ZjLTMnLFxuICAgICAgICBjbGF1c2VTdW1tYXJ5OiAnQ29uZ3Jlc3MgcmVndWxhdGVzIGludGVyc3RhdGUgY29tbWVyY2UgYW5kIHBhc3NlcyBuZWNlc3NhcnkgYW5kIHByb3BlciBzdGF0dXRlcy4nLFxuICAgICAgICBvdmVyc2lnaHRJZDogJ2ZjLW92LTEnLFxuICAgICAgICBvdmVyc2lnaHRUaXRsZTogJ0V4ZWN1dGl2ZSBWZXRvICYgSnVkaWNpYWwgUmV2aWV3JyxcbiAgICAgICAgb3ZlcnNpZ2h0RGV0YWlsOiAnVGhlIEV4ZWN1dGl2ZSBtYXkgdmV0byBvdmVycmVhY2hpbmcgYmlsbHMsIGFuZCB0aGUgSGlnaCBDb3VydCBjYW4gc3RyaWtlIGRvd24gc3RhdHV0ZXMgZXhjZWVkaW5nIGVudW1lcmF0ZWQgYm91bmRzLicsXG4gICAgICAgIGV4cGxhbmF0aW9uOlxuICAgICAgICAgICdFdmVuIGVudW1lcmF0ZWQgcG93ZXJzIGFyZSBib3VuZGVkOiBwcmVzaWRlbnRpYWwgdmV0byBwb3dlciBhbmQganVkaWNpYWwgcmV2aWV3IGVuc3VyZSBcIm5lY2Vzc2FyeSBhbmQgcHJvcGVyXCIgc3RheXMgdGV0aGVyZWQgdG8gY29uc3RpdHV0aW9uYWwgdGV4dC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdmYy1jaGstMicsXG4gICAgICAgIGNsYXVzZUlkOiAnZmMtNCcsXG4gICAgICAgIGNsYXVzZVN1bW1hcnk6ICdObyB0cmVhc3VyeSBtb25leSBtYXkgYmUgZHJhd24gZXhjZXB0IHRocm91Z2ggYXBwcm9wcmlhdGlvbnMgbWFkZSBieSBsYXcuJyxcbiAgICAgICAgb3ZlcnNpZ2h0SWQ6ICdmYy1vdi0yJyxcbiAgICAgICAgb3ZlcnNpZ2h0VGl0bGU6ICdMZWdpc2xhdGl2ZSBQb3dlciBvZiB0aGUgUHVyc2UnLFxuICAgICAgICBvdmVyc2lnaHREZXRhaWw6ICdDb25ncmVzcyBjaGVja3MgZXhlY3V0aXZlIGFnZW5jaWVzIGJ5IGNvbnRyb2xsaW5nIGV2ZXJ5IGRvbGxhciBhdXRob3JpemVkIGZyb20gdGhlIHB1YmxpYyB0cmVhc3VyeS4nLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnVGhlIEFwcHJvcHJpYXRpb25zIExpbWl0YXRpb24gZW5zdXJlcyB0aGUgRXhlY3V0aXZlIGNhbm5vdCB1bmlsYXRlcmFsbHkgZnVuZCBpbml0aWF0aXZlcyB3aXRob3V0IG9wZW4gbGVnaXNsYXRpdmUgYXV0aG9yaXphdGlvbi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdmYy1jaGstMycsXG4gICAgICAgIGNsYXVzZUlkOiAnZmMtMicsXG4gICAgICAgIGNsYXVzZVN1bW1hcnk6ICdMYXdtYWtpbmcsIGV4ZWN1dGlvbiwgYW5kIGp1ZGdtZW50IG11c3QgcmVtYWluIGRpc3RpbmN0IGFjcm9zcyB0aHJlZSBicmFuY2hlcy4nLFxuICAgICAgICBvdmVyc2lnaHRJZDogJ2ZjLW92LTMnLFxuICAgICAgICBvdmVyc2lnaHRUaXRsZTogJ1NlbmF0ZSBDb25maXJtYXRpb24gJiBJbXBlYWNobWVudCcsXG4gICAgICAgIG92ZXJzaWdodERldGFpbDogJ0FwcG9pbnRtZW50IG92ZXJzaWdodCBhbmQgcmVtb3ZhbCBhdXRob3JpdHkgcHJldmVudCBhbnkgc2luZ2xlIGJyYW5jaCBmcm9tIGRvbWluYXRpbmcgdGhlIG90aGVycy4nLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnU2hhcmVkIGluc3RpdHV0aW9uYWwgY2hlY2tzIGxpa2UgY29uZmlybWF0aW9uIGFuZCBpbXBlYWNobWVudCBrZWVwIHRoZSB0aHJlZSBjby1lcXVhbCBkZXBhcnRtZW50cyBiYWxhbmNlZCBpbiBwcmFjdGljZS4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHNjZW5hcmlvczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2ZjLXNjLTEnLFxuICAgICAgICB0aXRsZTogJ1JldHJvYWN0aXZlIFRpbWJlciBQZW5hbHR5IEFjdCcsXG4gICAgICAgIGNvbnRleHRUYWc6ICdDb25zdGl0dXRpb25hbCBMaW1pdCBUZXN0JyxcbiAgICAgICAgbmFycmF0aXZlOlxuICAgICAgICAgICdBZnRlciBhIHJpdmVyIGJhcmdlIGRpc3B1dGUsIENvbmdyZXNzIHBhc3NlcyBhIGxhdyBpbXBvc2luZyBjcmltaW5hbCBmaW5lcyBvbiBzaGlwcGluZyBmaXJtcyBmb3IgaGF1bGluZyB1bmluc3BlY3RlZCBsb2dzIGR1cmluZyB0aGUgcHJldmlvdXMgdHdvIHllYXJzXHUyMDE0d2hlbiBubyBpbnNwZWN0aW9uIHJ1bGUgeWV0IGV4aXN0ZWQuJyxcbiAgICAgICAgZ292ZXJuaW5nQ2xhdXNlSWQ6ICdmYy00JyxcbiAgICAgICAgcnVsaW5nRXhwbGFuYXRpb246XG4gICAgICAgICAgJ0FydGljbGUgSUlJIGV4cHJlc3NseSBwcm9oaWJpdHMgZXggcG9zdCBmYWN0byBzdGF0dXRlcy4gQ29uZ3Jlc3MgY2Fubm90IHJldHJvYWN0aXZlbHkgY3JpbWluYWxpemUgY29uZHVjdCB0aGF0IHdhcyBsYXdmdWwgd2hlbiBpdCBvY2N1cnJlZC4nLFxuICAgICAgICB3cm9uZ0hpbnQ6XG4gICAgICAgICAgJ0xvb2sgZm9yIHRoZSBMaW1pdGF0aW9uIGNsYXVzZSB0aGF0IHByb2hpYml0cyBcImV4IHBvc3QgZmFjdG9cIiAoYWZ0ZXItdGhlLWZhY3QpIHN0YXR1dGVzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2ZjLXNjLTInLFxuICAgICAgICB0aXRsZTogJ1Byb3ZpbmNpYWwgUml2ZXIgVG9sbCBDb25mbGljdCcsXG4gICAgICAgIGNvbnRleHRUYWc6ICdJbnRlcnN0YXRlIENvbW1lcmNlIENhc2UnLFxuICAgICAgICBuYXJyYXRpdmU6XG4gICAgICAgICAgJ1R3byBuZWlnaGJvcmluZyBwcm92aW5jZXMgaW1wb3NlIGNvbmZsaWN0aW5nIGluc3BlY3Rpb24gZmVlcyBhbmQgbG9jYWwgc2NyaXB0IGN1cnJlbmNpZXMgb24gZ3JhaW4gYmFyZ2VzIGNyb3NzaW5nIHRoZWlyIHNoYXJlZCByaXZlciBib3JkZXIsIGhhbHRpbmcgcmVnaW9uYWwgdHJhZGUuIENvbmdyZXNzIHBhc3NlcyBhIHVuaWZvcm0gbmF2aWdhdGlvbiBzdGF0dXRlLicsXG4gICAgICAgIGdvdmVybmluZ0NsYXVzZUlkOiAnZmMtMycsXG4gICAgICAgIHJ1bGluZ0V4cGxhbmF0aW9uOlxuICAgICAgICAgICdBcnRpY2xlIElJIGV4cGxpY2l0bHkgZW1wb3dlcnMgQ29uZ3Jlc3MgdG8gcmVndWxhdGUgY29tbWVyY2UgYWNyb3NzIHByb3ZpbmNpYWwgYm9yZGVycyBhbmQgY29pbiB1bmlmb3JtIGN1cnJlbmN5LCByZXNvbHZpbmcgZnJhZ21lbnRlZCBzdGF0ZSBiYXJyaWVycy4nLFxuICAgICAgICB3cm9uZ0hpbnQ6XG4gICAgICAgICAgJ1doaWNoIEVudW1lcmF0ZWQgUG93ZXJzIGNsYXVzZSBncmFudHMgQ29uZ3Jlc3MgYXV0aG9yaXR5IG92ZXIgY3Jvc3MtYm9yZGVyIGNvbW1lcmNlIGFuZCB1bmlmb3JtIGN1cnJlbmN5PycsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3RyZWF0eS1hY2NvcmQnLFxuICAgIHJvbWFuTnVtZXJhbDogJ0Nhc2UgSUlJJyxcbiAgICB0aXRsZTogJ1RoZSBUcmVhdHkgb2YgTXV0dWFsIEFjY29yZCcsXG4gICAgZXJhTGFiZWw6ICdDaXJjYSAxODE0IFx1MDBCNyBEaXBsb21hdGljICYgTWFyaXRpbWUgQ29tcGFjdCcsXG4gICAgc3VidGl0bGU6ICdTb3ZlcmVpZ24gRXF1YWxpdHksIEpvaW50IEFyYml0cmF0aW9uLCBhbmQgTm9uLUludGVydmVudGlvbiBMaW1pdHMnLFxuICAgIGFyY2hpdmVDb2RlOiAnQVJDLTE4MTQtQycsXG4gICAgY2xhdXNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3RhLTEnLFxuICAgICAgICBzZWN0aW9uTGFiZWw6ICdQcmVhbWJsZSBcdTAwQjcgRGlwbG9tYXRpYyBQdXJwb3NlJyxcbiAgICAgICAgYXJjaGFpY1RleHQ6XG4gICAgICAgICAgJ0Rlc2lyaW5nIHRvIHJlcGxhY2UgbWFyaXRpbWUgcml2YWxyeSB3aXRoIGVuZHVyaW5nIGNvbmNvcmQsIHRoZSBIaWdoIENvbnRyYWN0aW5nIFJlcHVibGljcyBlbnRlciBpbnRvIHRoaXMgVHJlYXR5IHRvIHNhZmVndWFyZCBwZWFjZWZ1bCBuYXZpZ2F0aW9uIGFuZCBzZXR0bGUgZnV0dXJlIGRpZmZlcmVuY2VzIGJ5IGxhd2Z1bCBhcmJpdHJhdGlvbi4nLFxuICAgICAgICBrZXlQaHJhc2U6ICdEZXNpcmluZyB0byByZXBsYWNlIG1hcml0aW1lIHJpdmFscnkgd2l0aCBlbmR1cmluZyBjb25jb3JkJyxcbiAgICAgICAgcGFydDogJ3ByZWFtYmxlJyxcbiAgICAgICAgcGxhaW5TdW1tYXJ5OiAnU2V0cyB0aGUgdHJlYXR5XHUyMDE5cyBkaXBsb21hdGljIGdvYWw6IHBlYWNlZnVsIHNlYSB0cmF2ZWwgYW5kIGxhd2Z1bCBhcmJpdHJhdGlvbiBpbnN0ZWFkIG9mIGNvbmZsaWN0LicsXG4gICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3RhLTEtYScsXG4gICAgICAgICAgICB0ZXh0OiAnRGVjbGFyZXMgdGhhdCB0aGUgc2lnbmluZyBuYXRpb25zIGFkb3B0IHRoZSB0cmVhdHkgdG8gcHJvdGVjdCBwZWFjZWZ1bCBzZWEgbmF2aWdhdGlvbiBhbmQgcmVzb2x2ZSBkaXNwdXRlcyB0aHJvdWdoIGFyYml0cmF0aW9uLicsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgICAgICBoaW50OiAnJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAndGEtMS1iJyxcbiAgICAgICAgICAgIHRleHQ6ICdUcmFuc2ZlcnMgb3duZXJzaGlwIG9mIGFsbCBtZXJjaGFudCBmbGVldHMgdG8gYW4gaW50ZXJuYXRpb25hbCBtYXJpdGltZSBjb21tYW5kLicsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgaGludDogJ05vdGljZSB0aGUgb3BlbmluZyBcIkRlc2lyaW5nIHRvIHJlcGxhY2UuLi5cIlx1MjAxNHRoaXMgc3RhdGVzIHRoZSB0cmVhdHlcdTIwMTlzIGRpcGxvbWF0aWMgYWltIHJhdGhlciB0aGFuIHRyYW5zZmVycmluZyBmbGVldCBvd25lcnNoaXAuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAndGEtMS1jJyxcbiAgICAgICAgICAgIHRleHQ6ICdJbXBvc2VzIGEgdGVuLXllYXIgdHJhZGUgZW1iYXJnbyBvbiBhbnkgbmF0aW9uIHRoYXQgcmVmdXNlcyB0byBzaWduLicsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgaGludDogJ1RoZXJlIGlzIG5vIGVtYmFyZ28gaGVyZTsgdGhlIGNsYXVzZSBpbnRyb2R1Y2VzIHRoZSBwZWFjZWZ1bCBpbnRlbnQgb2YgdGhlIGNvbnRyYWN0aW5nIHJlcHVibGljcy4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGV4cGxhbmF0aW9uOlxuICAgICAgICAgICdUcmVhdHkgUHJlYW1ibGVzIHR5cGljYWxseSBvcGVuIHdpdGggcGFydGljaXBpYWwgcGhyYXNlcyBsaWtlIFwiRGVzaXJpbmcgdG8uLi5cIiB0byBzdGF0ZSBzaGFyZWQgZGlwbG9tYXRpYyBhaW1zIHRoYXQgZ3VpZGUgaG93IGxhdGVyIGFydGljbGVzIGFyZSBpbnRlcnByZXRlZC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0YS0yJyxcbiAgICAgICAgc2VjdGlvbkxhYmVsOiAnQXJ0aWNsZSBJIFx1MDBCNyBQcmluY2lwbGUgb2YgU292ZXJlaWduIFBhcml0eScsXG4gICAgICAgIGFyY2hhaWNUZXh0OlxuICAgICAgICAgICdSZWNvZ25pemluZyB0aGF0IGxhc3RpbmcgcGVhY2UgY2Fubm90IGVuZHVyZSB3aGVyZSBzdHJvbmdlciBmbGVldHMgY29lcmNlIHdlYWtlciBwb3J0cywgdGhlIFBhcnRpZXMgYWZmaXJtIHRoZSBlcXVhbCBzb3ZlcmVpZ250eSBvZiBldmVyeSBzaWduYXRvcnkgc3RhdGUgYW5kIHRoZSBmcmVlZG9tIG9mIG9wZW4tc2VhIHBhc3NhZ2UgaW4gdGltZSBvZiBwZWFjZS4nLFxuICAgICAgICBrZXlQaHJhc2U6ICdhZmZpcm0gdGhlIGVxdWFsIHNvdmVyZWlnbnR5IG9mIGV2ZXJ5IHNpZ25hdG9yeSBzdGF0ZScsXG4gICAgICAgIHBhcnQ6ICdncmlldmFuY2VzJyxcbiAgICAgICAgcGxhaW5TdW1tYXJ5OiAnUmVqZWN0cyBuYXZhbCBjb2VyY2lvbiBhbmQgZXN0YWJsaXNoZXMgc292ZXJlaWduIGVxdWFsaXR5IGFuZCBmcmVlIHBlYWNldGltZSBzZWEgcGFzc2FnZSBhcyBjb3JlIHByaW5jaXBsZXMuJyxcbiAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAndGEtMi1hJyxcbiAgICAgICAgICAgIHRleHQ6ICdSZWplY3RzIGNvZXJjaW9uIGJ5IGxhcmdlciBuYXZpZXMgYW5kIGFmZmlybXMgdGhhdCBhbGwgdHJlYXR5IG5hdGlvbnMgaG9sZCBlcXVhbCBzb3ZlcmVpZ250eSBhbmQgb3Blbi1zZWEgcmlnaHRzIGR1cmluZyBwZWFjZXRpbWUuJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgICAgIGhpbnQ6ICcnLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICd0YS0yLWInLFxuICAgICAgICAgICAgdGV4dDogJ0dyYW50cyBsYXJnZXIgZmxlZXRzIHByaW9yaXR5IGRvY2tpbmcgcmlnaHRzIGluIGV2ZXJ5IHNpZ25hdG9yeSBwb3J0LicsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgaGludDogJ1JlYWQgY2FyZWZ1bGx5OiB0aGUgY2xhdXNlIHNwZWNpZmljYWxseSB3YXJucyBhZ2FpbnN0IHN0cm9uZ2VyIGZsZWV0cyBjb2VyY2luZyB3ZWFrZXIgcG9ydHMgYW5kIGFmZmlybXMgZXF1YWwgc292ZXJlaWdudHkuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAndGEtMi1jJyxcbiAgICAgICAgICAgIHRleHQ6ICdSZXF1aXJlcyBzaWduYXRvcnkgc3RhdGVzIHRvIG1lcmdlIHRoZWlyIGRvbWVzdGljIHRheCBjb2RlcyB3aXRoaW4gZml2ZSB5ZWFycy4nLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIGhpbnQ6ICdTb3ZlcmVpZ24gcGFyaXR5IHByb3RlY3RzIGVhY2ggc3RhdGVcdTIwMTlzIGluZGVwZW5kZW5jZSByYXRoZXIgdGhhbiBtZXJnaW5nIGRvbWVzdGljIHRheCBjb2Rlcy4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGV4cGxhbmF0aW9uOlxuICAgICAgICAgICdOYW1pbmcgdGhlIGhpc3RvcmljYWwgcHJvYmxlbSAoXCJzdHJvbmdlciBmbGVldHMgY29lcmNlIHdlYWtlciBwb3J0c1wiKSBhbmQgYWZmaXJtaW5nIGEgZm91bmRhdGlvbmFsIG5vcm0gKFwiZXF1YWwgc292ZXJlaWdudHlcIikgbWFya3MgdGhpcyBhcyBHcmlldmFuY2VzIC8gUHJpbmNpcGxlcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0YS0zJyxcbiAgICAgICAgc2VjdGlvbkxhYmVsOiAnQXJ0aWNsZSBJSSBcdTAwQjcgSm9pbnQgQXJiaXRyYXRpb24gVHJpYnVuYWwnLFxuICAgICAgICBhcmNoYWljVGV4dDpcbiAgICAgICAgICAnQSBKb2ludCBNYXJpdGltZSBUcmlidW5hbCwgY29tcG9zZWQgb2YgdHdvIGp1cmlzdHMgbmFtZWQgYnkgZWFjaCBQYXJ0eSBhbmQgb25lIG5ldXRyYWwgY2hhaXIgY2hvc2VuIGJ5IG11dHVhbCBsb3QsIHNoYWxsIGhhdmUganVyaXNkaWN0aW9uIHRvIGhlYXIgc2FsdmFnZSBjbGFpbXMsIHZlcmlmeSBib3VuZGFyeSBjaGFydHMsIGFuZCBpc3N1ZSBiaW5kaW5nIG1vbmV0YXJ5IGF3YXJkcy4nLFxuICAgICAgICBrZXlQaHJhc2U6ICdzaGFsbCBoYXZlIGp1cmlzZGljdGlvbiB0byBoZWFyIHNhbHZhZ2UgY2xhaW1zLi4uIGFuZCBpc3N1ZSBiaW5kaW5nIG1vbmV0YXJ5IGF3YXJkcycsXG4gICAgICAgIHBhcnQ6ICdwb3dlcnMnLFxuICAgICAgICBwbGFpblN1bW1hcnk6ICdDcmVhdGVzIGEgYmFsYW5jZWQgSm9pbnQgTWFyaXRpbWUgVHJpYnVuYWwgZW1wb3dlcmVkIHRvIHJlc29sdmUgc2FsdmFnZSBkaXNwdXRlcywgYm91bmRhcmllcywgYW5kIGNvbXBlbnNhdGlvbi4nLFxuICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICd0YS0zLWEnLFxuICAgICAgICAgICAgdGV4dDogJ0VzdGFibGlzaGVzIGEgSm9pbnQgTWFyaXRpbWUgVHJpYnVuYWwgd2l0aCBhdXRob3JpdHkgdG8gYWRqdWRpY2F0ZSBzYWx2YWdlIGNsYWltcywgY29uZmlybSBzZWEgYm91bmRhcmllcywgYW5kIGF3YXJkIGJpbmRpbmcgY29tcGVuc2F0aW9uLicsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgICAgICBoaW50OiAnJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAndGEtMy1iJyxcbiAgICAgICAgICAgIHRleHQ6ICdBbGxvd3MgZWl0aGVyIG5hdGlvbiB0byB1bmlsYXRlcmFsbHkgYXJyZXN0IGZvcmVpZ24gYW1iYXNzYWRvcnMgd2hlbmV2ZXIgYSBzYWx2YWdlIGNsYWltIGFyaXNlcy4nLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIGhpbnQ6ICdUaGlzIGFydGljbGUgZW1wb3dlcnMgYSBuZXV0cmFsIEpvaW50IFRyaWJ1bmFsIHRvIHNldHRsZSBjbGFpbXMgbGF3ZnVsbHlcdTIwMTRub3QgdW5pbGF0ZXJhbCBhcnJlc3RzLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3RhLTMtYycsXG4gICAgICAgICAgICB0ZXh0OiAnRm9yYmlkcyB0aGUgdHJpYnVuYWwgZnJvbSBpc3N1aW5nIGFueSBmaW5hbmNpYWwgY29tcGVuc2F0aW9uIHRvIGRhbWFnZWQgbWVyY2hhbnQgdmVzc2Vscy4nLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIGhpbnQ6ICdOb3RpY2UgaXQgZXhwbGljaXRseSBncmFudHMgcG93ZXIgdG8gXCJpc3N1ZSBiaW5kaW5nIG1vbmV0YXJ5IGF3YXJkcy5cIicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgZXhwbGFuYXRpb246XG4gICAgICAgICAgJ1wiU2hhbGwgaGF2ZSBqdXJpc2RpY3Rpb24gdG8gaGVhci4uLiB2ZXJpZnkuLi4gYW5kIGlzc3VlXCIgZXhwbGljaXRseSBlbnVtZXJhdGVzIHRoZSBUcmlidW5hbFx1MjAxOXMgZGVsZWdhdGVkIGluc3RpdHV0aW9uYWwgUG93ZXJzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3RhLTQnLFxuICAgICAgICBzZWN0aW9uTGFiZWw6ICdBcnRpY2xlIElJSSBcdTAwQjcgUXVhbGlmaWNhdGlvbiAmIE5vbi1JbnRlcnZlbnRpb24nLFxuICAgICAgICBhcmNoYWljVGV4dDpcbiAgICAgICAgICAnTm90aGluZyBpbiB0aGlzIFRyZWF0eSBzaGFsbCBiZSBjb25zdHJ1ZWQgdG8gYXV0aG9yaXplIGVpdGhlciBQYXJ0eSB0byBpbnRlcmZlcmUgaW4gdGhlIGRvbWVzdGljIGxlZ2lzbGF0aW9uIG9mIHRoZSBvdGhlciwgbm9yIHNoYWxsIGFueSBhd2FyZCB0YWtlIGVmZmVjdCB1bnRpbCByYXRpZmllZCB1bmRlciBlYWNoIG5hdGlvblx1MjAxOXMgY29uc3RpdHV0aW9uYWwgcHJvY2VkdXJlcy4nLFxuICAgICAgICBrZXlQaHJhc2U6ICdOb3RoaW5nIGluIHRoaXMgVHJlYXR5IHNoYWxsIGJlIGNvbnN0cnVlZCB0byBhdXRob3JpemUuLi4gaW50ZXJmZXJlIGluIHRoZSBkb21lc3RpYyBsZWdpc2xhdGlvbicsXG4gICAgICAgIHBhcnQ6ICdsaW1pdGF0aW9ucycsXG4gICAgICAgIHBsYWluU3VtbWFyeTogJ1Byb3RlY3RzIGRvbWVzdGljIHNlbGYtZ292ZXJuYW5jZSBhbmQgcmVxdWlyZXMgY29uc3RpdHV0aW9uYWwgcmF0aWZpY2F0aW9uIGJlZm9yZSBiaW5kaW5nIHRyZWF0eSBhd2FyZHMgdGFrZSBlZmZlY3QuJyxcbiAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAndGEtNC1hJyxcbiAgICAgICAgICAgIHRleHQ6ICdQcm9oaWJpdHMgaW50ZXJmZXJlbmNlIGluIGRvbWVzdGljIGxhd3MgYW5kIGNsYXJpZmllcyB0aGF0IHRyZWF0eSBhd2FyZHMgcmVxdWlyZSBlYWNoIGNvdW50cnlcdTIwMTlzIG93biBjb25zdGl0dXRpb25hbCByYXRpZmljYXRpb24gdG8gdGFrZSBlZmZlY3QuJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgICAgIGhpbnQ6ICcnLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICd0YS00LWInLFxuICAgICAgICAgICAgdGV4dDogJ0F1dG9tYXRpY2FsbHkgb3ZlcnJpZGVzIGV2ZXJ5IGxvY2FsIG11bmljaXBhbCBvcmRpbmFuY2UgdXBvbiBzaWduYXR1cmUgYnkgZm9yZWlnbiBlbnZveXMuJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICBoaW50OiAnV2F0Y2ggdGhlIHF1YWxpZmljYXRpb24gXCJOb3RoaW5nIGluIHRoaXMgVHJlYXR5IHNoYWxsIGJlIGNvbnN0cnVlZCB0byBhdXRob3JpemUuLi5cIlx1MjAxNGl0IHN0cmljdGx5IHByb3RlY3RzIGRvbWVzdGljIGxlZ2lzbGF0aW9uLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3RhLTQtYycsXG4gICAgICAgICAgICB0ZXh0OiAnQWxsb3dzIHRoZSBuZXV0cmFsIGNoYWlyIHRvIGFtZW5kIGVpdGhlciBuYXRpb25cdTIwMTlzIGNvbnN0aXR1dGlvbiB3aXRob3V0IHBhcmxpYW1lbnRhcnkgYXBwcm92YWwuJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICBoaW50OiAnVGhlIGNsYXVzZSByZXF1aXJlcyBkb21lc3RpYyBjb25zdGl0dXRpb25hbCByYXRpZmljYXRpb24gYW5kIGJhcnMgaW50ZXJmZXJlbmNlIGluIGludGVybmFsIGxhd21ha2luZy4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGV4cGxhbmF0aW9uOlxuICAgICAgICAgICdRdWFsaWZ5aW5nIGNsYXVzZXMgYmVnaW5uaW5nIHdpdGggXCJOb3RoaW5nIGluIHRoaXMgVHJlYXR5IHNoYWxsIGJlIGNvbnN0cnVlZCB0by4uLlwiIHNldCBjbGVhciBMaW1pdGF0aW9ucyB0aGF0IGJvdW5kIGhvdyBmYXIgYW4gYWdyZWVtZW50IGNhbiByZWFjaC4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGNoZWNrczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3RhLWNoay0xJyxcbiAgICAgICAgY2xhdXNlSWQ6ICd0YS0zJyxcbiAgICAgICAgY2xhdXNlU3VtbWFyeTogJ0pvaW50IE1hcml0aW1lIFRyaWJ1bmFsIGhlYXJzIHNhbHZhZ2UgYW5kIGJvdW5kYXJ5IGNsYWltcyB3aXRoIGJpbmRpbmcgYXdhcmRzLicsXG4gICAgICAgIG92ZXJzaWdodElkOiAndGEtb3YtMScsXG4gICAgICAgIG92ZXJzaWdodFRpdGxlOiAnTmV1dHJhbCBDaGFpciAmIEVxdWFsIFJlcHJlc2VudGF0aW9uJyxcbiAgICAgICAgb3ZlcnNpZ2h0RGV0YWlsOiAnVHdvIGp1cmlzdHMgZnJvbSBlYWNoIFBhcnR5IHBsdXMgYSBtdXR1YWxseSBjaG9zZW4gbmV1dHJhbCBjaGFpciBwcmV2ZW50IHBhcnRpc2FuIGJpYXMuJyxcbiAgICAgICAgZXhwbGFuYXRpb246XG4gICAgICAgICAgJ0JhbGFuY2VkIG1lbWJlcnNoaXAgY2hlY2tzIHVuaWxhdGVyYWwgZmF2b3JpdGlzbSBpbnNpZGUgdGhlIFRyaWJ1bmFsIHNvIGJvdGggc2lnbmF0b3J5IG5hdGlvbnMgdHJ1c3QgaXRzIHJ1bGluZ3MuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndGEtY2hrLTInLFxuICAgICAgICBjbGF1c2VJZDogJ3RhLTQnLFxuICAgICAgICBjbGF1c2VTdW1tYXJ5OiAnVHJlYXR5IGF3YXJkcyBjYW5ub3QgaW50ZXJmZXJlIGluIGRvbWVzdGljIGxhd3MgYW5kIHJlcXVpcmUgY29uc3RpdHV0aW9uYWwgcmF0aWZpY2F0aW9uLicsXG4gICAgICAgIG92ZXJzaWdodElkOiAndGEtb3YtMicsXG4gICAgICAgIG92ZXJzaWdodFRpdGxlOiAnRG9tZXN0aWMgTGVnaXNsYXRpdmUgUmF0aWZpY2F0aW9uJyxcbiAgICAgICAgb3ZlcnNpZ2h0RGV0YWlsOiAnRWFjaCBuYXRpb25cdTIwMTlzIGxlZ2lzbGF0dXJlIHJldmlld3MgdHJlYXR5IG9ibGlnYXRpb25zIHRvIGVuc3VyZSBkb21lc3RpYyBjb25zdGl0dXRpb25hbCBjb21wbGlhbmNlLicsXG4gICAgICAgIGV4cGxhbmF0aW9uOlxuICAgICAgICAgICdSZXF1aXJpbmcgZG9tZXN0aWMgcmF0aWZpY2F0aW9uIGVuc3VyZXMgaW50ZXJuYXRpb25hbCBlbnZveXMgY2Fubm90IGJ5cGFzcyBhIG5hdGlvblx1MjAxOXMgZWxlY3RlZCBsYXdtYWtlcnMgb3IgY29uc3RpdHV0aW9uLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgc2NlbmFyaW9zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAndGEtc2MtMScsXG4gICAgICAgIHRpdGxlOiAnRGlzcHV0ZWQgUmVlZiBTYWx2YWdlIENsYWltJyxcbiAgICAgICAgY29udGV4dFRhZzogJ01hcml0aW1lIEp1cmlzZGljdGlvbicsXG4gICAgICAgIG5hcnJhdGl2ZTpcbiAgICAgICAgICAnVHdvIG1lcmNoYW50IHNjaG9vbmVycyBmcm9tIG9wcG9zaXRlIHNpZ25hdG9yeSByZXB1YmxpY3MgY29sbGlkZSBuZWFyIGEgZm9nZ3kgc2hvYWwsIGFuZCBib3RoIGNhcHRhaW5zIGRpc3B1dGUgdGhlIGJvdW5kYXJ5IGxpbmUgYW5kIGNhcmdvIHNhbHZhZ2UgY29tcGVuc2F0aW9uLicsXG4gICAgICAgIGdvdmVybmluZ0NsYXVzZUlkOiAndGEtMycsXG4gICAgICAgIHJ1bGluZ0V4cGxhbmF0aW9uOlxuICAgICAgICAgICdBcnRpY2xlIElJIGFzc2lnbnMgdGhlIEpvaW50IE1hcml0aW1lIFRyaWJ1bmFsIGNsZWFyIGp1cmlzZGljdGlvbiB0byB2ZXJpZnkgYm91bmRhcnkgY2hhcnRzLCBoZWFyIHNhbHZhZ2UgY2xhaW1zLCBhbmQgaXNzdWUgYmluZGluZyBtb25ldGFyeSBhd2FyZHMuJyxcbiAgICAgICAgd3JvbmdIaW50OlxuICAgICAgICAgICdXaGljaCBFbnVtZXJhdGVkIFBvd2VycyBjbGF1c2UgY3JlYXRlcyBhIGJvZHkgd2l0aCBhdXRob3JpdHkgdG8gaGVhciBzYWx2YWdlIGNsYWltcyBhbmQgdmVyaWZ5IGJvdW5kYXJ5IGNoYXJ0cz8nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0YS1zYy0yJyxcbiAgICAgICAgdGl0bGU6ICdGb3JlaWduIERlbWFuZCB0byBBbHRlciBIYXJib3IgWm9uaW5nJyxcbiAgICAgICAgY29udGV4dFRhZzogJ1NvdmVyZWlnbnR5IEJvdW5kYXJ5JyxcbiAgICAgICAgbmFycmF0aXZlOlxuICAgICAgICAgICdBIGZvcmVpZ24gdHJhZGUgY29tbWlzc2lvbmVyIGludm9rZXMgdGhlIFRyZWF0eSB0byBkZW1hbmQgdGhhdCBhIGNvYXN0YWwgY2l0eSByZXBlYWwgaXRzIGRvbWVzdGljIGxhYm9yIHNhZmV0eSBvcmRpbmFuY2UgZm9yIGRvY2t3b3JrZXJzLCBjbGFpbWluZyBpdCBzbG93cyBjYXJnbyB1bmxvYWRpbmcuJyxcbiAgICAgICAgZ292ZXJuaW5nQ2xhdXNlSWQ6ICd0YS00JyxcbiAgICAgICAgcnVsaW5nRXhwbGFuYXRpb246XG4gICAgICAgICAgJ0FydGljbGUgSUlJIGV4cHJlc3NseSBmb3JiaWRzIGNvbnN0cnVpbmcgdGhlIFRyZWF0eSB0byBhdXRob3JpemUgaW50ZXJmZXJlbmNlIGluIHRoZSBvdGhlciBQYXJ0eVx1MjAxOXMgZG9tZXN0aWMgbGVnaXNsYXRpb24uJyxcbiAgICAgICAgd3JvbmdIaW50OlxuICAgICAgICAgICdDaGVjayB0aGUgTGltaXRhdGlvbiBjbGF1c2UgdGhhdCBzdGF0ZXMgXCJOb3RoaW5nIGluIHRoaXMgVHJlYXR5IHNoYWxsIGJlIGNvbnN0cnVlZCB0byBhdXRob3JpemUuLi4gaW50ZXJmZXJlIGluIGRvbWVzdGljIGxlZ2lzbGF0aW9uLlwiJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2l2aWMtcHJvdGVjdGlvbnMnLFxuICAgIHJvbWFuTnVtZXJhbDogJ0Nhc2UgSVYnLFxuICAgIHRpdGxlOiAnVGhlIEJpbGwgb2YgQ2l2aWMgUHJvdGVjdGlvbnMnLFxuICAgIGVyYUxhYmVsOiAnQ2lyY2EgMTc5MSBcdTAwQjcgQ2hhcnRlciBvZiBJbmRpdmlkdWFsIExpYmVydGllcycsXG4gICAgc3VidGl0bGU6ICdGcmVlIElucXVpcnksIFBldGl0aW9uICYgQXNzZW1ibHksIFNlYXJjaCBQcm90ZWN0aW9ucywgYW5kIER1ZSBQcm9jZXNzJyxcbiAgICBhcmNoaXZlQ29kZTogJ0FSQy0xNzkxLUQnLFxuICAgIGNsYXVzZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjcC0xJyxcbiAgICAgICAgc2VjdGlvbkxhYmVsOiAnUHJlYW1ibGUgXHUwMEI3IFNhZmVndWFyZCBvZiBDb25zY2llbmNlJyxcbiAgICAgICAgYXJjaGFpY1RleHQ6XG4gICAgICAgICAgJ1RvIHByZXZlbnQgbWlzY29uc3RydWN0aW9uIG9yIGFidXNlIG9mIHB1YmxpYyBhdXRob3JpdHksIGFuZCB0byBleHRlbmQgdGhlIGdyb3VuZCBvZiBwdWJsaWMgY29uZmlkZW5jZSBpbiB0aGUgUmVwdWJsaWMsIHRoZSBmb2xsb3dpbmcgZGVjbGFyYXRvcnkgYW5kIHJlc3RyaWN0aXZlIGFydGljbGVzIGFyZSBoZXJlYnkgYXBwZW5kZWQgdG8gdGhlIFN1cHJlbWUgTGF3LicsXG4gICAgICAgIGtleVBocmFzZTogJ1RvIHByZXZlbnQgbWlzY29uc3RydWN0aW9uIG9yIGFidXNlIG9mIHB1YmxpYyBhdXRob3JpdHknLFxuICAgICAgICBwYXJ0OiAncHJlYW1ibGUnLFxuICAgICAgICBwbGFpblN1bW1hcnk6ICdFeHBsYWlucyB0aGF0IHRoZXNlIGFtZW5kbWVudHMgYXJlIGFkZGVkIHRvIHByZXZlbnQgZ292ZXJubWVudCBvdmVycmVhY2ggYW5kIHN0cmVuZ3RoZW4gcHVibGljIHRydXN0LicsXG4gICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2NwLTEtYScsXG4gICAgICAgICAgICB0ZXh0OiAnU3RhdGVzIHRoYXQgdGhlc2UgYXJ0aWNsZXMgYXJlIGFkZGVkIHRvIGd1YXJkIGFnYWluc3QgYWJ1c2Ugb2YgYXV0aG9yaXR5IGFuZCBkZWVwZW4gY2l0aXplbnNcdTIwMTkgdHJ1c3QgaW4gY29uc3RpdHV0aW9uYWwgcnVsZS4nLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgICAgICAgaGludDogJycsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2NwLTEtYicsXG4gICAgICAgICAgICB0ZXh0OiAnUmVwZWFscyBhbGwgZWFybGllciBjb25zdGl0dXRpb25hbCBhcnRpY2xlcyBjb25jZXJuaW5nIGZlZGVyYWwgY291cnRzIGFuZCB0YXhhdGlvbi4nLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIGhpbnQ6ICdOb3RpY2UgXCJoZXJlYnkgYXBwZW5kZWQgdG8gdGhlIFN1cHJlbWUgTGF3XCJcdTIwMTR0aGVzZSBhcnRpY2xlcyBzdXBwbGVtZW50IGFuZCBjbGFyaWZ5IHByb3RlY3Rpb25zIHJhdGhlciB0aGFuIHJlcGVhbGluZyB0aGUgY29uc3RpdHV0aW9uLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2NwLTEtYycsXG4gICAgICAgICAgICB0ZXh0OiAnR3JhbnRzIG11bmljaXBhbCBjb3VuY2lscyBhdXRob3JpdHkgdG8gY2Vuc29yIHBhbXBobGV0cyBkdXJpbmcgZWxlY3Rpb24gbW9udGhzLicsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgaGludDogJ1RoaXMgb3BlbmluZyBjbGF1c2Ugc3RhdGVzIHRoZSBwcm90ZWN0aXZlIHB1cnBvc2Ugb2YgdGhlIEJpbGwgb2YgQ2l2aWMgUHJvdGVjdGlvbnMuJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnXCJUbyBwcmV2ZW50IG1pc2NvbnN0cnVjdGlvbiBvciBhYnVzZS4uLlwiIGV4cGxhaW5zICp3aHkqIHRoZSBCaWxsIG9mIENpdmljIFByb3RlY3Rpb25zIHdhcyBhcHBlbmRlZFx1MjAxNGEgY2xhc3NpYyBQcmVhbWJsZSBmcmFtaW5nIHJlc3RyaWN0aXZlIGFtZW5kbWVudHMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY3AtMicsXG4gICAgICAgIHNlY3Rpb25MYWJlbDogJ0FydGljbGUgSSBcdTAwQjcgUHJpbmNpcGxlIG9mIEZyZWUgSW5xdWlyeScsXG4gICAgICAgIGFyY2hhaWNUZXh0OlxuICAgICAgICAgICdCZWNhdXNlIG9wZW4gaW5xdWlyeSBhbmQgdGhlIHBlYWNlYWJsZSBleGNoYW5nZSBvZiBncmlldmFuY2VzIGFyZSBpbmRpc3BlbnNhYmxlIHRvIHNlbGYtZ292ZXJubWVudCwgdGhlIHJpZ2h0IG9mIGNpdGl6ZW5zIHRvIHB1Ymxpc2ggb3BpbmlvbnMsIGFzc2VtYmxlIHBlYWNlYWJseSwgYW5kIHBldGl0aW9uIG1hZ2lzdHJhdGVzIGZvciByZWRyZXNzIHNoYWxsIHJlbWFpbiBpbnZpb2xhdGUuJyxcbiAgICAgICAga2V5UGhyYXNlOiAnb3BlbiBpbnF1aXJ5IGFuZCB0aGUgcGVhY2VhYmxlIGV4Y2hhbmdlIG9mIGdyaWV2YW5jZXMgYXJlIGluZGlzcGVuc2FibGUnLFxuICAgICAgICBwYXJ0OiAnZ3JpZXZhbmNlcycsXG4gICAgICAgIHBsYWluU3VtbWFyeTogJ0RlY2xhcmVzIGZyZWUgc3BlZWNoLCBwZWFjZWZ1bCBhc3NlbWJseSwgYW5kIHBldGl0aW9uaW5nIG9mZmljaWFscyBlc3NlbnRpYWwgcHJpbmNpcGxlcyBvZiBzZWxmLWdvdmVybm1lbnQuJyxcbiAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnY3AtMi1hJyxcbiAgICAgICAgICAgIHRleHQ6ICdBZmZpcm1zIHRoYXQgZnJlZSBleHByZXNzaW9uLCBwZWFjZWZ1bCBhc3NlbWJseSwgYW5kIHBldGl0aW9uaW5nIG9mZmljaWFscyBmb3IgcmVkcmVzcyBhcmUgZXNzZW50aWFsIGNpdmljIHByaW5jaXBsZXMgdGhhdCBtdXN0IHJlbWFpbiBwcm90ZWN0ZWQuJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgICAgIGhpbnQ6ICcnLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdjcC0yLWInLFxuICAgICAgICAgICAgdGV4dDogJ0xpbWl0cyB0aGUgcmlnaHQgb2YgcGV0aXRpb24gc3RyaWN0bHkgdG8gbGljZW5zZWQgYXR0b3JuZXlzIGFyZ3VpbmcgYmVmb3JlIHRoZSBIaWdoIENvdXJ0LicsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgaGludDogJ1RoZSBjbGF1c2UgcHJvdGVjdHMgXCJ0aGUgcmlnaHQgb2YgY2l0aXplbnNcIiBicm9hZGx5XHUyMDE0bm90IGp1c3QgbGljZW5zZWQgYXR0b3JuZXlzLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2NwLTItYycsXG4gICAgICAgICAgICB0ZXh0OiAnRW1wb3dlcnMgbWFnaXN0cmF0ZXMgdG8gZmluZSBjaXRpemVucyB3aG8gc3VibWl0IHdyaXR0ZW4gcGV0aXRpb25zIGNyaXRpY2FsIG9mIGNpdHkgYnVkZ2V0cy4nLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIGhpbnQ6ICdJdCBleHBsaWNpdGx5IGRlY2xhcmVzIHRoZSByaWdodCB0byBwZXRpdGlvbiBtYWdpc3RyYXRlcyBmb3IgcmVkcmVzcyBcImludmlvbGF0ZVwiICh1bmJyZWFrYWJsZSkuJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnU3RhcnRpbmcgd2l0aCBcIkJlY2F1c2Ugb3BlbiBpbnF1aXJ5Li4uIGFyZSBpbmRpc3BlbnNhYmxlIHRvIHNlbGYtZ292ZXJubWVudCxcIiB0aGlzIGFydGljbGUgc3RhdGVzIHRoZSBmb3VuZGF0aW9uYWwgY2l2aWMgUHJpbmNpcGxlIHVuZGVycGlubmluZyBleHByZXNzaXZlIGZyZWVkb21zLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NwLTMnLFxuICAgICAgICBzZWN0aW9uTGFiZWw6ICdBcnRpY2xlIElJIFx1MDBCNyBKdWRpY2lhbCBFbmZvcmNlbWVudCBQb3dlcicsXG4gICAgICAgIGFyY2hhaWNUZXh0OlxuICAgICAgICAgICdUaGUgQ291cnRzIG9mIFJlY29yZCBzaGFsbCBwb3NzZXNzIGF1dGhvcml0eSB0byBpc3N1ZSB3cml0cyBvZiBpbmp1bmN0aW9uIGhhbHRpbmcgdW5sYXdmdWwgb2ZmaWNpYWwgYWN0cywgY29tcGVsIHRoZSBkaXNjbG9zdXJlIG9mIGRldGVudGlvbiByZWNvcmRzLCBhbmQgZW5mb3JjZSByZW1lZGllcyBndWFyYW50ZWVkIHVuZGVyIHRoaXMgQmlsbC4nLFxuICAgICAgICBrZXlQaHJhc2U6ICdDb3VydHMgb2YgUmVjb3JkIHNoYWxsIHBvc3Nlc3MgYXV0aG9yaXR5IHRvIGlzc3VlIHdyaXRzIG9mIGluanVuY3Rpb24nLFxuICAgICAgICBwYXJ0OiAncG93ZXJzJyxcbiAgICAgICAgcGxhaW5TdW1tYXJ5OiAnRW1wb3dlcnMgY291cnRzIHRvIGhhbHQgdW5sYXdmdWwgb2ZmaWNpYWwgYWN0aW9ucywgaW5zcGVjdCBkZXRlbnRpb24gcmVjb3JkcywgYW5kIGVuZm9yY2UgY2l0aXplbnNcdTIwMTkgcmlnaHRzLicsXG4gICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2NwLTMtYScsXG4gICAgICAgICAgICB0ZXh0OiAnR3JhbnRzIGNvdXJ0cyB0aGUgY29uY3JldGUgcG93ZXIgdG8gaXNzdWUgaW5qdW5jdGlvbnMgc3RvcHBpbmcgdW5sYXdmdWwgZ292ZXJubWVudCBhY3RzIGFuZCBlbmZvcmNlIGNpdGl6ZW5zXHUyMDE5IGxlZ2FsIHJlbWVkaWVzLicsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgICAgICBoaW50OiAnJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnY3AtMy1iJyxcbiAgICAgICAgICAgIHRleHQ6ICdSZW1vdmVzIGp1ZGdlcyBmcm9tIHJldmlld2luZyBhbnkgZGlzcHV0ZSBpbnZvbHZpbmcgbXVuaWNpcGFsIG9mZmljaWFscy4nLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIGhpbnQ6ICdOb3RpY2UgXCJzaGFsbCBwb3NzZXNzIGF1dGhvcml0eSB0byBpc3N1ZSB3cml0cyBvZiBpbmp1bmN0aW9uIGhhbHRpbmcgdW5sYXdmdWwgb2ZmaWNpYWwgYWN0c1wiXHUyMDE0aXQgZW1wb3dlcnMganVkaWNpYWwgZW5mb3JjZW1lbnQuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnY3AtMy1jJyxcbiAgICAgICAgICAgIHRleHQ6ICdBbGxvd3MgZXhlY3V0aXZlIGFnZW5jaWVzIHRvIHNlYWwgZGV0ZW50aW9uIHJlY29yZHMgcGVybWFuZW50bHkgZnJvbSBqdWRpY2lhbCByZXZpZXcuJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICBoaW50OiAnVGhlIGNsYXVzZSBzcGVjaWZpY2FsbHkgZW1wb3dlcnMgY291cnRzIHRvIFwiY29tcGVsIHRoZSBkaXNjbG9zdXJlIG9mIGRldGVudGlvbiByZWNvcmRzLlwiJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnUmlnaHRzIG5lZWQgZW5mb3JjZW1lbnQgbWVjaGFuaXNtczogXCJzaGFsbCBwb3NzZXNzIGF1dGhvcml0eSB0byBpc3N1ZSB3cml0cy4uLlwiIGlzIGFuIEVudW1lcmF0ZWQgUG93ZXIgZ3JhbnRpbmcgY291cnRzIHRoZSB0b29scyB0byB2aW5kaWNhdGUgY2l2aWMgcHJvdGVjdGlvbnMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY3AtNCcsXG4gICAgICAgIHNlY3Rpb25MYWJlbDogJ0FydGljbGUgSUlJIFx1MDBCNyBQcm90ZWN0aW9uIEFnYWluc3QgR2VuZXJhbCBTZWFyY2hlcycsXG4gICAgICAgIGFyY2hhaWNUZXh0OlxuICAgICAgICAgICdUaGUgc2VjdXJpdHkgb2YgY2l0aXplbnMgaW4gdGhlaXIgZHdlbGxpbmdzLCBsZWRnZXJzLCBhbmQgY29ycmVzcG9uZGVuY2UgYWdhaW5zdCB1bnJlYXNvbmFibGUgc2VhcmNoZXMgc2hhbGwgbm90IGJlIGluZnJpbmdlZCwgYW5kIG5vIHdhcnJhbnQgc2hhbGwgaXNzdWUgZXhjZXB0IHVwb24gc3dvcm4gcHJvYmFibGUgY2F1c2UgcGFydGljdWxhcmx5IGRlc2NyaWJpbmcgdGhlIHBsYWNlIGFuZCBwYXBlcnMgc291Z2h0LicsXG4gICAgICAgIGtleVBocmFzZTogJ25vIHdhcnJhbnQgc2hhbGwgaXNzdWUgZXhjZXB0IHVwb24gc3dvcm4gcHJvYmFibGUgY2F1c2UgcGFydGljdWxhcmx5IGRlc2NyaWJpbmcnLFxuICAgICAgICBwYXJ0OiAnbGltaXRhdGlvbnMnLFxuICAgICAgICBwbGFpblN1bW1hcnk6ICdGb3JiaWRzIGdlbmVyYWwgc2VhcmNoZXMgYW5kIHJlcXVpcmVzIHdhcnJhbnRzIGJhY2tlZCBieSBzd29ybiBwcm9iYWJsZSBjYXVzZSBuYW1pbmcgdGhlIGV4YWN0IHBsYWNlIGFuZCBpdGVtcy4nLFxuICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdjcC00LWEnLFxuICAgICAgICAgICAgdGV4dDogJ0JhcnMgYnJvYWQsIHVuanVzdGlmaWVkIHNlYXJjaGVzIGFuZCByZXF1aXJlcyBzd29ybiBwcm9iYWJsZSBjYXVzZSBwbHVzIGEgc3BlY2lmaWMgZGVzY3JpcHRpb24gb2YgdGhlIGxvY2F0aW9uIGFuZCBpdGVtcyBiZWZvcmUgYW55IHdhcnJhbnQgaXMgaXNzdWVkLicsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgICAgICBoaW50OiAnJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnY3AtNC1iJyxcbiAgICAgICAgICAgIHRleHQ6ICdQZXJtaXRzIGluc3BlY3RvcnMgdG8gc2VhcmNoIGV2ZXJ5IGhvdXNlIG9uIGEgc3RyZWV0IHVzaW5nIGEgc2luZ2xlIGJsYW5rIHdhcnJhbnQuJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICBoaW50OiAnTm90aWNlIHRoZSBzdHJpY3QgcXVhbGlmaWNhdGlvbjogXCJwYXJ0aWN1bGFybHkgZGVzY3JpYmluZyB0aGUgcGxhY2UgYW5kIHBhcGVycyBzb3VnaHQuXCIgQmxhbmsgb3IgZ2VuZXJhbCB3YXJyYW50cyBhcmUgYmFycmVkLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ2NwLTQtYycsXG4gICAgICAgICAgICB0ZXh0OiAnRXhlbXB0cyBjb21tZXJjaWFsIGxlZGdlcnMgYW5kIHdyaXR0ZW4gY29ycmVzcG9uZGVuY2UgZnJvbSBwcml2YWN5IHNhZmVndWFyZHMuJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICBoaW50OiAnVGhlIHRleHQgZXhwbGljaXRseSBpbmNsdWRlcyBcImR3ZWxsaW5ncywgbGVkZ2VycywgYW5kIGNvcnJlc3BvbmRlbmNlXCIgd2l0aGluIHRoZSBwcm90ZWN0ZWQgem9uZS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGV4cGxhbmF0aW9uOlxuICAgICAgICAgICdUaGUgcGFpcmVkIHJlc3RyaWN0aW9ucyBcInNoYWxsIG5vdCBiZSBpbmZyaW5nZWRcIiBhbmQgXCJubyB3YXJyYW50IHNoYWxsIGlzc3VlIGV4Y2VwdCB1cG9uLi4uXCIgZXN0YWJsaXNoIGEgc3RyaWN0IExpbWl0YXRpb24gb24gaW52ZXN0aWdhdGl2ZSBwb3dlci4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGNoZWNrczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2NwLWNoay0xJyxcbiAgICAgICAgY2xhdXNlSWQ6ICdjcC0yJyxcbiAgICAgICAgY2xhdXNlU3VtbWFyeTogJ0NpdGl6ZW5zIGhvbGQgaW52aW9sYXRlIHJpZ2h0cyB0byBwdWJsaXNoIG9waW5pb25zLCBhc3NlbWJsZSBwZWFjZWFibHksIGFuZCBwZXRpdGlvbi4nLFxuICAgICAgICBvdmVyc2lnaHRJZDogJ2NwLW92LTEnLFxuICAgICAgICBvdmVyc2lnaHRUaXRsZTogJ1B1YmxpYyBQcmVzcyAmIENpdmljIFBldGl0aW9uJyxcbiAgICAgICAgb3ZlcnNpZ2h0RGV0YWlsOiAnT3BlbiByZXBvcnRpbmcgYW5kIG9yZ2FuaXplZCBjaXRpemVuIHBldGl0aW9ucyBleHBvc2Ugb2ZmaWNpYWwgbWlzY29uZHVjdCB0byBwdWJsaWMgc2NydXRpbnkuJyxcbiAgICAgICAgZXhwbGFuYXRpb246XG4gICAgICAgICAgJ0EgZnJlZSBwcmVzcyBhbmQgcmlnaHQgb2YgcGV0aXRpb24gYWN0IGFzIGEgZGlyZWN0IGNpdmljIGNoZWNrLCBlbmFibGluZyBjaXRpemVucyB0byBob2xkIGxhd21ha2VycyBhbmQgb2ZmaWNpYWxzIGFjY291bnRhYmxlIGJldHdlZW4gZWxlY3Rpb25zLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NwLWNoay0yJyxcbiAgICAgICAgY2xhdXNlSWQ6ICdjcC0zJyxcbiAgICAgICAgY2xhdXNlU3VtbWFyeTogJ0NvdXJ0cyBtYXkgaXNzdWUgd3JpdHMgb2YgaW5qdW5jdGlvbiBoYWx0aW5nIHVubGF3ZnVsIG9mZmljaWFsIGFjdHMuJyxcbiAgICAgICAgb3ZlcnNpZ2h0SWQ6ICdjcC1vdi0yJyxcbiAgICAgICAgb3ZlcnNpZ2h0VGl0bGU6ICdKdWRpY2lhbCBJbmp1bmN0aW9uICYgSGFiZWFzIFJldmlldycsXG4gICAgICAgIG92ZXJzaWdodERldGFpbDogJ0luZGVwZW5kZW50IGp1ZGdlcyBjYW4gaW1tZWRpYXRlbHkgZnJlZXplIHVuY29uc3RpdHV0aW9uYWwgZXhlY3V0aXZlIG9yIG11bmljaXBhbCBvcmRlcnMuJyxcbiAgICAgICAgZXhwbGFuYXRpb246XG4gICAgICAgICAgJ0p1ZGljaWFsIHdyaXRzIHR1cm4gcGFyY2htZW50IGd1YXJhbnRlZXMgaW50byBlbmZvcmNlYWJsZSBjaGVja3MgYWdhaW5zdCBleGVjdXRpdmUgb3ZlcnJlYWNoLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NwLWNoay0zJyxcbiAgICAgICAgY2xhdXNlSWQ6ICdjcC00JyxcbiAgICAgICAgY2xhdXNlU3VtbWFyeTogJ05vIHNlYXJjaCB3YXJyYW50IHNoYWxsIGlzc3VlIGV4Y2VwdCB1cG9uIHN3b3JuIHByb2JhYmxlIGNhdXNlIGRlc2NyaWJpbmcgc3BlY2lmaWNzLicsXG4gICAgICAgIG92ZXJzaWdodElkOiAnY3Atb3YtMycsXG4gICAgICAgIG92ZXJzaWdodFRpdGxlOiAnTWFnaXN0cmF0ZSBQcm9iYWJsZS1DYXVzZSBHYXRla2VlcGluZycsXG4gICAgICAgIG92ZXJzaWdodERldGFpbDogJ05ldXRyYWwgbWFnaXN0cmF0ZXMgcmV2aWV3IHN3b3JuIGV2aWRlbmNlIGJlZm9yZSBvZmZpY2VycyBtYXkgc2VhcmNoIHByaXZhdGUgc3BhY2VzIG9yIHJlY29yZHMuJyxcbiAgICAgICAgZXhwbGFuYXRpb246XG4gICAgICAgICAgJ1JlcXVpcmluZyBhIG5ldXRyYWwgbWFnaXN0cmF0ZSB0byB2ZXJpZnkgc3dvcm4gcHJvYmFibGUgY2F1c2UgcHJldmVudHMgaW52ZXN0aWdhdG9ycyBmcm9tIGF1dGhvcml6aW5nIHRoZWlyIG93biBicm9hZCBzZWFyY2hlcy4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHNjZW5hcmlvczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2NwLXNjLTEnLFxuICAgICAgICB0aXRsZTogJ0JsYW5rZXQgV2FyZWhvdXNlICYgTGVkZ2VyIFN3ZWVwJyxcbiAgICAgICAgY29udGV4dFRhZzogJ1NlYXJjaCBXYXJyYW50IFF1YWxpZmljYXRpb24nLFxuICAgICAgICBuYXJyYXRpdmU6XG4gICAgICAgICAgJ0NpdHkgcmV2ZW51ZSBpbnNwZWN0b3JzIG9idGFpbiBhIHNpbmdsZSBvcGVuLWVuZGVkIG9yZGVyIGFsbG93aW5nIHRoZW0gdG8gZW50ZXIgYW55IG1lcmNoYW50IG9mZmljZSBpbiB0aGUgaGFyYm9yIHdhcmQgYW5kIHNlaXplIGFsbCBwcml2YXRlIGNvcnJlc3BvbmRlbmNlIHRvIGxvb2sgZm9yIHVucGFpZCBmZWVzLicsXG4gICAgICAgIGdvdmVybmluZ0NsYXVzZUlkOiAnY3AtNCcsXG4gICAgICAgIHJ1bGluZ0V4cGxhbmF0aW9uOlxuICAgICAgICAgICdBcnRpY2xlIElJSSBiYXJzIGdlbmVyYWwgc2VhcmNoZXM6IGV2ZXJ5IHdhcnJhbnQgbXVzdCByZXN0IG9uIHN3b3JuIHByb2JhYmxlIGNhdXNlIGFuZCBwYXJ0aWN1bGFybHkgZGVzY3JpYmUgdGhlIGV4YWN0IHBsYWNlIGFuZCBwYXBlcnMgc291Z2h0LicsXG4gICAgICAgIHdyb25nSGludDpcbiAgICAgICAgICAnTG9vayBmb3IgdGhlIExpbWl0YXRpb24gY2xhdXNlIGdvdmVybmluZyB3YXJyYW50cywgcHJvYmFibGUgY2F1c2UsIGFuZCBwcm90ZWN0aW9uIG9mIGR3ZWxsaW5ncywgbGVkZ2VycywgYW5kIGNvcnJlc3BvbmRlbmNlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NwLXNjLTInLFxuICAgICAgICB0aXRsZTogJ1Rvd24gU3F1YXJlIFBldGl0aW9uIEJhbicsXG4gICAgICAgIGNvbnRleHRUYWc6ICdBc3NlbWJseSAmIFBldGl0aW9uIFJpZ2h0cycsXG4gICAgICAgIG5hcnJhdGl2ZTpcbiAgICAgICAgICAnQWZ0ZXIgcmVzaWRlbnRzIGNpcmN1bGF0ZSBhIHBlYWNlYWJsZSBwZXRpdGlvbiBwcm90ZXN0aW5nIGEgd2F0ZXItcmF0ZSBoaWtlLCB0aGUgbXVuaWNpcGFsIGNvdW5jaWwgYmFucyBwdWJsaWMgZ2F0aGVyaW5ncyBvbiB0aGUgdG93biBncmVlbiBhbmQgZmluZXMgdGhlIHBldGl0aW9uXHUyMDE5cyBvcmdhbml6ZXJzLicsXG4gICAgICAgIGdvdmVybmluZ0NsYXVzZUlkOiAnY3AtMicsXG4gICAgICAgIHJ1bGluZ0V4cGxhbmF0aW9uOlxuICAgICAgICAgICdBcnRpY2xlIEkgZ3VhcmFudGVlcyB0aGF0IHRoZSByaWdodCBvZiBjaXRpemVucyB0byBwdWJsaXNoIG9waW5pb25zLCBhc3NlbWJsZSBwZWFjZWFibHksIGFuZCBwZXRpdGlvbiBtYWdpc3RyYXRlcyBmb3IgcmVkcmVzcyByZW1haW5zIGludmlvbGF0ZS4nLFxuICAgICAgICB3cm9uZ0hpbnQ6XG4gICAgICAgICAgJ1doaWNoIGNsYXVzZSBzcGVjaWZpY2FsbHkgcHJvdGVjdHMgcGVhY2VhYmxlIGFzc2VtYmx5IGFuZCBwZXRpdGlvbmluZyBtYWdpc3RyYXRlcyBmb3IgcmVkcmVzcz8nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXTtcbiIsICJleHBvcnQgdHlwZSBGdW5jdGlvbmFsUGFydCA9XG4gIHwgJ3ByZWFtYmxlJ1xuICB8ICdncmlldmFuY2VzJ1xuICB8ICdwb3dlcnMnXG4gIHwgJ2xpbWl0YXRpb25zJztcblxuZXhwb3J0IGNvbnN0IEZVTkNUSU9OQUxfUEFSVF9NRVRBOiBSZWNvcmQ8XG4gIEZ1bmN0aW9uYWxQYXJ0LFxuICB7IGxhYmVsOiBzdHJpbmc7IHNob3J0TGFiZWw6IHN0cmluZzsgY29sb3I6IHN0cmluZzsgZGVzY3JpcHRpb246IHN0cmluZyB9XG4+ID0ge1xuICBwcmVhbWJsZToge1xuICAgIGxhYmVsOiAnUHJlYW1ibGUnLFxuICAgIHNob3J0TGFiZWw6ICdQcmVhbWJsZScsXG4gICAgY29sb3I6ICcjOGM2MjM5JyxcbiAgICBkZXNjcmlwdGlvbjogJ1N0YXRlcyB0aGUgb3ZlcmFyY2hpbmcgcHVycG9zZSwgYXV0aG9yaXR5LCBhbmQgaWRlYWxzIG9mIHRoZSBkb2N1bWVudC4nLFxuICB9LFxuICBncmlldmFuY2VzOiB7XG4gICAgbGFiZWw6ICdHcmlldmFuY2VzIC8gUHJpbmNpcGxlcycsXG4gICAgc2hvcnRMYWJlbDogJ1ByaW5jaXBsZXMnLFxuICAgIGNvbG9yOiAnIzhhM2IzYicsXG4gICAgZGVzY3JpcHRpb246ICdOYW1lcyBwYXN0IGFidXNlcyBvciBkZWNsYXJlcyBmb3VuZGF0aW9uYWwgY2l2aWMgdHJ1dGhzIGp1c3RpZnlpbmcgcmVmb3JtLicsXG4gIH0sXG4gIHBvd2Vyczoge1xuICAgIGxhYmVsOiAnRW51bWVyYXRlZCBQb3dlcnMnLFxuICAgIHNob3J0TGFiZWw6ICdQb3dlcnMnLFxuICAgIGNvbG9yOiAnIzJjNTQ2ZScsXG4gICAgZGVzY3JpcHRpb246ICdFeHBsaWNpdGx5IGdyYW50cyBzcGVjaWZpYyBhdXRob3JpdGllcyBvciBkdXRpZXMgdG8gYSBnb3Zlcm5pbmcgYm9keS4nLFxuICB9LFxuICBsaW1pdGF0aW9uczoge1xuICAgIGxhYmVsOiAnTGltaXRhdGlvbnMnLFxuICAgIHNob3J0TGFiZWw6ICdMaW1pdGF0aW9ucycsXG4gICAgY29sb3I6ICcjNGI1YzNlJyxcbiAgICBkZXNjcmlwdGlvbjogJ1Jlc3RyaWN0cyBnb3Zlcm5tZW50IGF1dGhvcml0eSBvciBwcm90ZWN0cyBpbmRpdmlkdWFsIGFuZCBjaXZpYyByaWdodHMuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBpbnRlcmZhY2UgUGxhaW5PcHRpb24ge1xuICBpZDogc3RyaW5nO1xuICB0ZXh0OiBzdHJpbmc7XG4gIGlzQ29ycmVjdDogYm9vbGVhbjtcbiAgaGludDogc3RyaW5nO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIERvY3VtZW50Q2xhdXNlIHtcbiAgaWQ6IHN0cmluZztcbiAgc2VjdGlvbkxhYmVsOiBzdHJpbmc7XG4gIGFyY2hhaWNUZXh0OiBzdHJpbmc7XG4gIGtleVBocmFzZTogc3RyaW5nO1xuICBwYXJ0OiBGdW5jdGlvbmFsUGFydDtcbiAgcGxhaW5TdW1tYXJ5OiBzdHJpbmc7XG4gIG9wdGlvbnM6IFBsYWluT3B0aW9uW107XG4gIGV4cGxhbmF0aW9uOiBzdHJpbmc7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgQ2hlY2tCYWxhbmNlUGFpciB7XG4gIGlkOiBzdHJpbmc7XG4gIGNsYXVzZUlkOiBzdHJpbmc7XG4gIGNsYXVzZVN1bW1hcnk6IHN0cmluZztcbiAgb3ZlcnNpZ2h0SWQ6IHN0cmluZztcbiAgb3ZlcnNpZ2h0VGl0bGU6IHN0cmluZztcbiAgb3ZlcnNpZ2h0RGV0YWlsOiBzdHJpbmc7XG4gIGV4cGxhbmF0aW9uOiBzdHJpbmc7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgQ2l2aWNTY2VuYXJpbyB7XG4gIGlkOiBzdHJpbmc7XG4gIHRpdGxlOiBzdHJpbmc7XG4gIGNvbnRleHRUYWc6IHN0cmluZztcbiAgbmFycmF0aXZlOiBzdHJpbmc7XG4gIGdvdmVybmluZ0NsYXVzZUlkOiBzdHJpbmc7XG4gIHJ1bGluZ0V4cGxhbmF0aW9uOiBzdHJpbmc7XG4gIHdyb25nSGludDogc3RyaW5nO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIENpdmljRG9jdW1lbnQge1xuICBpZDogc3RyaW5nO1xuICByb21hbk51bWVyYWw6IHN0cmluZztcbiAgdGl0bGU6IHN0cmluZztcbiAgZXJhTGFiZWw6IHN0cmluZztcbiAgc3VidGl0bGU6IHN0cmluZztcbiAgYXJjaGl2ZUNvZGU6IHN0cmluZztcbiAgY2xhdXNlczogRG9jdW1lbnRDbGF1c2VbXTtcbiAgY2hlY2tzOiBDaGVja0JhbGFuY2VQYWlyW107XG4gIHNjZW5hcmlvczogQ2l2aWNTY2VuYXJpb1tdO1xufVxuXG5leHBvcnQgdHlwZSBHYW1lUGhhc2UgPSAndW5wYWNrJyB8ICdjaGVja3MnIHwgJ3NjZW5hcmlvcycgfCAnY29tcGxldGUnO1xuXG5leHBvcnQgdHlwZSBTY3JlZW5Nb2RlID0gJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3Zlcic7XG5cbmV4cG9ydCBpbnRlcmZhY2UgQ2FzZVByb2dyZXNzIHtcbiAgZGVjb2RlZENsYXVzZUlkczogc3RyaW5nW107XG4gIG1hdGNoZWRDaGVja0lkczogc3RyaW5nW107XG4gIHNvbHZlZFNjZW5hcmlvSWRzOiBzdHJpbmdbXTtcbiAgY29tcGxldGVkOiBib29sZWFuO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEFyY2hpdmVTYXZlRGF0YSB7XG4gIHNjaGVtYVZlcnNpb246IG51bWJlcjtcbiAgc2NvcmU6IG51bWJlcjtcbiAgYWN0aXZlQ2FzZUlkOiBzdHJpbmc7XG4gIGNhc2VzOiBSZWNvcmQ8c3RyaW5nLCBDYXNlUHJvZ3Jlc3M+O1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVIYW5kbGUge1xuICBzdGF0ZToge1xuICAgIHNjcmVlbjogU2NyZWVuTW9kZTtcbiAgICBzY29yZTogbnVtYmVyO1xuICAgIGxpdmVzOiBudW1iZXI7XG4gICAgcGxheWVyOiB7XG4gICAgICBhY3RpdmVDYXNlSWQ6IHN0cmluZztcbiAgICAgIHBoYXNlOiBHYW1lUGhhc2U7XG4gICAgICBjYXNlc0NvbXBsZXRlZDogbnVtYmVyO1xuICAgICAgdG90YWxDYXNlczogbnVtYmVyO1xuICAgICAgY2xhdXNlc0RlY29kZWQ6IG51bWJlcjtcbiAgICB9O1xuICB9O1xuICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZDtcbiAgcGF1c2UoKTogdm9pZDtcbiAgcmVzdW1lKCk6IHZvaWQ7XG4gIG9wZW5DYXNlPyhjYXNlSWQ6IHN0cmluZyk6IHZvaWQ7XG59XG5cbmRlY2xhcmUgZ2xvYmFsIHtcbiAgaW50ZXJmYWNlIFdpbmRvdyB7XG4gICAgZ2FtZT86IEdhbWVIYW5kbGU7XG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ3BhcGVyX3R1cm4nXG4gIHwgJ3F1aWxsX2NoaW1lJ1xuICB8ICdzdGFtcF90aHVkJ1xuICB8ICdzZWxlY3QnXG4gIHwgJ3JldHJ5J1xuICB8ICdjYXNlX3NlYWxlZCc7XG5cbmNsYXNzIEFyY2hpdmVBdWRpbyB7XG4gIHByaXZhdGUgbWFuYWdlcjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxvYWRpbmdQcm9taXNlOiBQcm9taXNlPHZvaWQ+IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4yNCxcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAncGFyY2htZW50X3ByZWNlZGVudF9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDU1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIGVuc3VyZVVubG9ja2VkQW5kUGxheWluZygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCAmJiAhdGhpcy5sb2FkaW5nUHJvbWlzZSkge1xuICAgICAgdGhpcy5sb2FkaW5nUHJvbWlzZSA9IHRoaXMubWFuYWdlclxuICAgICAgICAubG9hZCh7XG4gICAgICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2FyY2hpdmVfYW1iaWVuY2UubXAzJyxcbiAgICAgICAgICBwYXBlcl90dXJuOiAnYXNzZXRzL2F1ZGlvL3NmeF9wYXBlcl90dXJuLndhdicsXG4gICAgICAgICAgcXVpbGxfY2hpbWU6ICdhc3NldHMvYXVkaW8vc2Z4X3F1aWxsX2NoaW1lLndhdicsXG4gICAgICAgICAgc3RhbXBfdGh1ZDogJ2Fzc2V0cy9hdWRpby9zZnhfc3RhbXBfdGh1ZC53YXYnLFxuICAgICAgICAgIHNlbGVjdDogJ2Fzc2V0cy9hdWRpby9zZnhfc2VsZWN0LndhdicsXG4gICAgICAgICAgcmV0cnk6ICdhc3NldHMvYXVkaW8vc2Z4X3JldHJ5LndhdicsXG4gICAgICAgICAgY2FzZV9zZWFsZWQ6ICdhc3NldHMvYXVkaW8vc2Z4X2Nhc2Vfc2VhbGVkLndhdicsXG4gICAgICAgIH0pXG4gICAgICAgIC50aGVuKCgpID0+IHtcbiAgICAgICAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgICAgIH0pXG4gICAgICAgIC5jYXRjaCgoKSA9PiB7XG4gICAgICAgICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgICAgICB9KTtcbiAgICB9XG4gICAgaWYgKHRoaXMubG9hZGluZ1Byb21pc2UpIHtcbiAgICAgIGF3YWl0IHRoaXMubG9hZGluZ1Byb21pc2U7XG4gICAgfVxuICAgIGlmICghdGhpcy5iZ21TdGFydGVkICYmICF0aGlzLm1hbmFnZXIuaXNNdXRlZCgpKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjI0LCBmYWRlTXM6IDEyMDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlTZngoa2V5OiBTZnhLZXksIG9wdHM/OiB7IHZvbHVtZT86IG51bWJlcjsgcmF0ZT86IG51bWJlcjsgaml0dGVyPzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKHRoaXMubWFuYWdlci5pc011dGVkKCkpIHJldHVybjtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSB7XG4gICAgICB2b2lkIHRoaXMuZW5zdXJlVW5sb2NrZWRBbmRQbGF5aW5nKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KGtleSwge1xuICAgICAgdm9sdW1lOiBvcHRzPy52b2x1bWUgPz8gMC42OCxcbiAgICAgIHJhdGU6IG9wdHM/LnJhdGUgPz8gMSxcbiAgICAgIGppdHRlcjogb3B0cz8uaml0dGVyID8/IDAuMDQsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLm1hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICAgIGlmICghbXV0ZWQgJiYgIXRoaXMuYmdtU3RhcnRlZCAmJiB0aGlzLmxvYWRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4yNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLmRpc3Bvc2UoKTtcbiAgfVxufVxuXG5leHBvcnQgY29uc3QgYXJjaGl2ZUF1ZGlvID0gbmV3IEFyY2hpdmVBdWRpbygpO1xuIiwgImltcG9ydCB7XG4gIGxvYWRTdGF0ZSxcbiAgc2F2ZVN0YXRlLFxuICByZWdpc3RlckF1dG9TYXZlLFxufSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB0eXBlIHsgQXJjaGl2ZVNhdmVEYXRhLCBDYXNlUHJvZ3Jlc3MgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBDSVZJQ19ET0NVTUVOVFMgfSBmcm9tICcuLi9kYXRhL2RvY3VtZW50cyc7XG5cbmNvbnN0IFNUT1JBR0VfS0VZID0gJ3BhcmNobWVudF9wcmVjZWRlbnRfdjEnO1xuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlRW1wdHlDYXNlUHJvZ3Jlc3MoKTogQ2FzZVByb2dyZXNzIHtcbiAgcmV0dXJuIHtcbiAgICBkZWNvZGVkQ2xhdXNlSWRzOiBbXSxcbiAgICBtYXRjaGVkQ2hlY2tJZHM6IFtdLFxuICAgIHNvbHZlZFNjZW5hcmlvSWRzOiBbXSxcbiAgICBjb21wbGV0ZWQ6IGZhbHNlLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlRGVmYXVsdFNhdmUoKTogQXJjaGl2ZVNhdmVEYXRhIHtcbiAgY29uc3QgY2FzZXM6IFJlY29yZDxzdHJpbmcsIENhc2VQcm9ncmVzcz4gPSB7fTtcbiAgZm9yIChjb25zdCBkb2Mgb2YgQ0lWSUNfRE9DVU1FTlRTKSB7XG4gICAgY2FzZXNbZG9jLmlkXSA9IGNyZWF0ZUVtcHR5Q2FzZVByb2dyZXNzKCk7XG4gIH1cbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIHNjb3JlOiAwLFxuICAgIGFjdGl2ZUNhc2VJZDogQ0lWSUNfRE9DVU1FTlRTWzBdLmlkLFxuICAgIGNhc2VzLFxuICB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gaHlkcmF0ZUFyY2hpdmVTYXZlKCk6IFByb21pc2U8QXJjaGl2ZVNhdmVEYXRhPiB7XG4gIGNvbnN0IGRlZmF1bHRzID0gY3JlYXRlRGVmYXVsdFNhdmUoKTtcbiAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8QXJjaGl2ZVNhdmVEYXRhPiB8IG51bGw+KFNUT1JBR0VfS0VZLCBudWxsKTtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICByZXR1cm4gZGVmYXVsdHM7XG4gIH1cblxuICBjb25zdCBtZXJnZWRDYXNlczogUmVjb3JkPHN0cmluZywgQ2FzZVByb2dyZXNzPiA9IHt9O1xuICBmb3IgKGNvbnN0IGRvYyBvZiBDSVZJQ19ET0NVTUVOVFMpIHtcbiAgICBjb25zdCBzYXZlZENhc2UgPSByYXcuY2FzZXM/Lltkb2MuaWRdO1xuICAgIGNvbnN0IHZhbGlkQ2xhdXNlSWRzID0gbmV3IFNldChkb2MuY2xhdXNlcy5tYXAoKGMpID0+IGMuaWQpKTtcbiAgICBjb25zdCB2YWxpZENoZWNrSWRzID0gbmV3IFNldChkb2MuY2hlY2tzLm1hcCgoYykgPT4gYy5pZCkpO1xuICAgIGNvbnN0IHZhbGlkU2NlbmFyaW9JZHMgPSBuZXcgU2V0KGRvYy5zY2VuYXJpb3MubWFwKChzKSA9PiBzLmlkKSk7XG5cbiAgICBtZXJnZWRDYXNlc1tkb2MuaWRdID0ge1xuICAgICAgZGVjb2RlZENsYXVzZUlkczogQXJyYXkuaXNBcnJheShzYXZlZENhc2U/LmRlY29kZWRDbGF1c2VJZHMpXG4gICAgICAgID8gc2F2ZWRDYXNlLmRlY29kZWRDbGF1c2VJZHMuZmlsdGVyKChpZCkgPT4gdmFsaWRDbGF1c2VJZHMuaGFzKGlkKSlcbiAgICAgICAgOiBbXSxcbiAgICAgIG1hdGNoZWRDaGVja0lkczogQXJyYXkuaXNBcnJheShzYXZlZENhc2U/Lm1hdGNoZWRDaGVja0lkcylcbiAgICAgICAgPyBzYXZlZENhc2UubWF0Y2hlZENoZWNrSWRzLmZpbHRlcigoaWQpID0+IHZhbGlkQ2hlY2tJZHMuaGFzKGlkKSlcbiAgICAgICAgOiBbXSxcbiAgICAgIHNvbHZlZFNjZW5hcmlvSWRzOiBBcnJheS5pc0FycmF5KHNhdmVkQ2FzZT8uc29sdmVkU2NlbmFyaW9JZHMpXG4gICAgICAgID8gc2F2ZWRDYXNlLnNvbHZlZFNjZW5hcmlvSWRzLmZpbHRlcigoaWQpID0+IHZhbGlkU2NlbmFyaW9JZHMuaGFzKGlkKSlcbiAgICAgICAgOiBbXSxcbiAgICAgIGNvbXBsZXRlZDogQm9vbGVhbihzYXZlZENhc2U/LmNvbXBsZXRlZCksXG4gICAgfTtcbiAgfVxuXG4gIGNvbnN0IHZhbGlkRG9jSWRzID0gbmV3IFNldChDSVZJQ19ET0NVTUVOVFMubWFwKChkKSA9PiBkLmlkKSk7XG4gIGNvbnN0IGFjdGl2ZUNhc2VJZCA9XG4gICAgdHlwZW9mIHJhdy5hY3RpdmVDYXNlSWQgPT09ICdzdHJpbmcnICYmIHZhbGlkRG9jSWRzLmhhcyhyYXcuYWN0aXZlQ2FzZUlkKVxuICAgICAgPyByYXcuYWN0aXZlQ2FzZUlkXG4gICAgICA6IGRlZmF1bHRzLmFjdGl2ZUNhc2VJZDtcblxuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgc2NvcmU6IE51bWJlci5pc0Zpbml0ZShyYXcuc2NvcmUpID8gTWF0aC5tYXgoMCwgTnVtYmVyKHJhdy5zY29yZSkpIDogMCxcbiAgICBhY3RpdmVDYXNlSWQsXG4gICAgY2FzZXM6IG1lcmdlZENhc2VzLFxuICB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEFyY2hpdmVTYXZlKGRhdGE6IEFyY2hpdmVTYXZlRGF0YSk6IFByb21pc2U8dm9pZD4ge1xuICBhd2FpdCBzYXZlU3RhdGUoU1RPUkFHRV9LRVksIGRhdGEpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYmluZEFyY2hpdmVBdXRvU2F2ZShnZXRTbmFwc2hvdDogKCkgPT4gQXJjaGl2ZVNhdmVEYXRhKTogKCkgPT4gdm9pZCB7XG4gIHJldHVybiByZWdpc3RlckF1dG9TYXZlKFxuICAgICgpID0+ICh7XG4gICAgICBbU1RPUkFHRV9LRVldOiBnZXRTbmFwc2hvdCgpLFxuICAgIH0pLFxuICAgIHsgaW50ZXJ2YWxNczogMTIwMDAsIGtleTogU1RPUkFHRV9LRVkgfSxcbiAgKTtcbn1cbiIsICJpbXBvcnQgeyBDSVZJQ19ET0NVTUVOVFMgfSBmcm9tICcuLi9kYXRhL2RvY3VtZW50cyc7XG5pbXBvcnQge1xuICBGVU5DVElPTkFMX1BBUlRfTUVUQSxcbiAgdHlwZSBBcmNoaXZlU2F2ZURhdGEsXG4gIHR5cGUgQ2FzZVByb2dyZXNzLFxuICB0eXBlIENpdmljRG9jdW1lbnQsXG4gIHR5cGUgRG9jdW1lbnRDbGF1c2UsXG4gIHR5cGUgRnVuY3Rpb25hbFBhcnQsXG4gIHR5cGUgR2FtZVBoYXNlLFxuICB0eXBlIFBsYWluT3B0aW9uLFxuICB0eXBlIFNjcmVlbk1vZGUsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IGFyY2hpdmVBdWRpbyB9IGZyb20gJy4uL3N5c3RlbXMvYXVkaW8nO1xuaW1wb3J0IHsgZGVza0V2ZW50cyB9IGZyb20gJy4uL3N5c3RlbXMvZXZlbnRzJztcbmltcG9ydCB7IHBlcnNpc3RBcmNoaXZlU2F2ZSB9IGZyb20gJy4uL3N5c3RlbXMvc3RvcmFnZSc7XG5cbmludGVyZmFjZSBGZWVkYmFja1N0YXRlIHtcbiAgdG9uZTogJ3N1Y2Nlc3MnIHwgJ2hpbnQnO1xuICB0aXRsZTogc3RyaW5nO1xuICBib2R5OiBzdHJpbmc7XG59XG5cbmNvbnN0IFBBUlRfT1JERVI6IEZ1bmN0aW9uYWxQYXJ0W10gPSBbXG4gICdwcmVhbWJsZScsXG4gICdncmlldmFuY2VzJyxcbiAgJ3Bvd2VycycsXG4gICdsaW1pdGF0aW9ucycsXG5dO1xuXG5mdW5jdGlvbiBkZXRlcm1pbmlzdGljU2h1ZmZsZTxUPihpdGVtczogVFtdLCBzZWVkU3RyOiBzdHJpbmcpOiBUW10ge1xuICBjb25zdCBhcnIgPSBbLi4uaXRlbXNdO1xuICBsZXQgc2VlZCA9IDA7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgc2VlZFN0ci5sZW5ndGg7IGkrKykge1xuICAgIHNlZWQgPSAoc2VlZCAqIDMxICsgc2VlZFN0ci5jaGFyQ29kZUF0KGkpKSA+Pj4gMDtcbiAgfVxuICBmb3IgKGxldCBpID0gYXJyLmxlbmd0aCAtIDE7IGkgPiAwOyBpLS0pIHtcbiAgICBzZWVkID0gKHNlZWQgKiAxNjY0NTI1ICsgMTAxMzkwNDIyMykgPj4+IDA7XG4gICAgY29uc3QgaiA9IHNlZWQgJSAoaSArIDEpO1xuICAgIGNvbnN0IHRtcCA9IGFycltpXTtcbiAgICBhcnJbaV0gPSBhcnJbal07XG4gICAgYXJyW2pdID0gdG1wO1xuICB9XG4gIHJldHVybiBhcnI7XG59XG5cbmV4cG9ydCBjbGFzcyBBcmNoaXZlVUkge1xuICBwcml2YXRlIHJvb3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNhdmVEYXRhOiBBcmNoaXZlU2F2ZURhdGE7XG4gIHByaXZhdGUgc2NyZWVuOiBTY3JlZW5Nb2RlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBhY3RpdmVQaGFzZTogR2FtZVBoYXNlID0gJ3VucGFjayc7XG4gIHByaXZhdGUgYWN0aXZlQ2xhdXNlSWQ6IHN0cmluZztcbiAgcHJpdmF0ZSBzZWxlY3RlZFBhcnQ6IEZ1bmN0aW9uYWxQYXJ0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2VsZWN0ZWRPcHRpb25JZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2VsZWN0ZWRDaGVja0NsYXVzZUlkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBhY3RpdmVTY2VuYXJpb0luZGV4ID0gMDtcbiAgcHJpdmF0ZSBmZWVkYmFjazogRmVlZGJhY2tTdGF0ZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNob3dBcmNoaXZlTW9kYWwgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzaG93R3VpZGVNb2RhbCA9IGZhbHNlO1xuICBwcml2YXRlIG9uU3RhdGVDaGFuZ2VkOiAoKSA9PiB2b2lkO1xuXG4gIHByaXZhdGUgYm91bmRLZXlEb3duID0gKGU6IEtleWJvYXJkRXZlbnQpID0+IHtcbiAgICBpZiAoZS5rZXkgPT09ICdFc2NhcGUnKSB7XG4gICAgICBpZiAodGhpcy5zaG93R3VpZGVNb2RhbCkge1xuICAgICAgICB0aGlzLnNob3dHdWlkZU1vZGFsID0gZmFsc2U7XG4gICAgICAgIHRoaXMucmVuZGVyKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2hvd0FyY2hpdmVNb2RhbCkge1xuICAgICAgICB0aGlzLnNob3dBcmNoaXZlTW9kYWwgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICAgIH1cbiAgICB9XG4gIH07XG5cbiAgcHJpdmF0ZSBib3VuZFJlc2l6ZSA9ICgpID0+IHtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLmFjdGl2ZVBoYXNlID09PSAnY2hlY2tzJykge1xuICAgICAgdGhpcy5kcmF3Q2hlY2tUaHJlYWRzKCk7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0cnVjdG9yKFxuICAgIHJvb3Q6IEhUTUxFbGVtZW50LFxuICAgIGluaXRpYWxTYXZlOiBBcmNoaXZlU2F2ZURhdGEsXG4gICAgb25TdGF0ZUNoYW5nZWQ6ICgpID0+IHZvaWQsXG4gICkge1xuICAgIHRoaXMucm9vdCA9IHJvb3Q7XG4gICAgdGhpcy5zYXZlRGF0YSA9IGluaXRpYWxTYXZlO1xuICAgIHRoaXMub25TdGF0ZUNoYW5nZWQgPSBvblN0YXRlQ2hhbmdlZDtcblxuICAgIGNvbnN0IGRvYyA9IHRoaXMuZ2V0QWN0aXZlRG9jdW1lbnQoKTtcbiAgICB0aGlzLmFjdGl2ZUNsYXVzZUlkID0gdGhpcy5maW5kRmlyc3RVbmRlY29kZWRDbGF1c2VJZChkb2MpO1xuICAgIHRoaXMuc3luY1BoYXNlRnJvbVByb2dyZXNzKGRvYyk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHRoaXMuYm91bmRLZXlEb3duKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgdGhpcy5ib3VuZFJlc2l6ZSk7XG5cbiAgICB0aGlzLnJlbmRlcigpO1xuICB9XG5cbiAgcHVibGljIGdldFNuYXBzaG90KCk6IEFyY2hpdmVTYXZlRGF0YSB7XG4gICAgcmV0dXJuIHRoaXMuc2F2ZURhdGE7XG4gIH1cblxuICBwdWJsaWMgZ2V0U2NyZWVuKCk6IFNjcmVlbk1vZGUge1xuICAgIHJldHVybiB0aGlzLnNjcmVlbjtcbiAgfVxuXG4gIHB1YmxpYyBnZXRBY3RpdmVQaGFzZSgpOiBHYW1lUGhhc2Uge1xuICAgIHJldHVybiB0aGlzLmFjdGl2ZVBoYXNlO1xuICB9XG5cbiAgcHVibGljIGdldFNjb3JlKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMuc2F2ZURhdGEuc2NvcmU7XG4gIH1cblxuICBwdWJsaWMgZ2V0Q29tcGxldGVkQ2FzZUNvdW50KCk6IG51bWJlciB7XG4gICAgcmV0dXJuIENJVklDX0RPQ1VNRU5UUy5maWx0ZXIoKGQpID0+IHRoaXMuc2F2ZURhdGEuY2FzZXNbZC5pZF0/LmNvbXBsZXRlZCkubGVuZ3RoO1xuICB9XG5cbiAgcHVibGljIGdldFRvdGFsRGVjb2RlZENsYXVzZXMoKTogbnVtYmVyIHtcbiAgICBsZXQgdG90YWwgPSAwO1xuICAgIGZvciAoY29uc3QgZG9jIG9mIENJVklDX0RPQ1VNRU5UUykge1xuICAgICAgdG90YWwgKz0gdGhpcy5zYXZlRGF0YS5jYXNlc1tkb2MuaWRdPy5kZWNvZGVkQ2xhdXNlSWRzLmxlbmd0aCA/PyAwO1xuICAgIH1cbiAgICByZXR1cm4gdG90YWw7XG4gIH1cblxuICBwdWJsaWMgZ2V0QWN0aXZlQ2FzZUlkKCk6IHN0cmluZyB7XG4gICAgcmV0dXJuIHRoaXMuc2F2ZURhdGEuYWN0aXZlQ2FzZUlkO1xuICB9XG5cbiAgcHVibGljIG9wZW5DYXNlKGNhc2VJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgZG9jID0gQ0lWSUNfRE9DVU1FTlRTLmZpbmQoKGQpID0+IGQuaWQgPT09IGNhc2VJZCk7XG4gICAgaWYgKCFkb2MpIHJldHVybjtcbiAgICB0aGlzLnNhdmVEYXRhLmFjdGl2ZUNhc2VJZCA9IGRvYy5pZDtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnNob3dBcmNoaXZlTW9kYWwgPSBmYWxzZTtcbiAgICB0aGlzLnNlbGVjdGVkUGFydCA9IG51bGw7XG4gICAgdGhpcy5zZWxlY3RlZE9wdGlvbklkID0gbnVsbDtcbiAgICB0aGlzLnNlbGVjdGVkQ2hlY2tDbGF1c2VJZCA9IG51bGw7XG4gICAgdGhpcy5mZWVkYmFjayA9IG51bGw7XG4gICAgdGhpcy5hY3RpdmVDbGF1c2VJZCA9IHRoaXMuZmluZEZpcnN0VW5kZWNvZGVkQ2xhdXNlSWQoZG9jKTtcbiAgICB0aGlzLnN5bmNQaGFzZUZyb21Qcm9ncmVzcyhkb2MpO1xuICAgIHRoaXMuYWN0aXZlU2NlbmFyaW9JbmRleCA9IHRoaXMuZmluZEZpcnN0VW5zb2x2ZWRTY2VuYXJpb0luZGV4KGRvYyk7XG4gICAgYXJjaGl2ZUF1ZGlvLnBsYXlTZngoJ3BhcGVyX3R1cm4nKTtcbiAgICBkZXNrRXZlbnRzLmVtaXQoJ2Rlc2s6Y2FzZS1vcGVuZWQnLCBDSVZJQ19ET0NVTUVOVFMuaW5kZXhPZihkb2MpKTtcbiAgICB0aGlzLnNhdmVBbmROb3RpZnkoKTtcbiAgICB0aGlzLnJlbmRlcigpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0RnJvbVRpdGxlKCk6IHZvaWQge1xuICAgIHZvaWQgYXJjaGl2ZUF1ZGlvLmVuc3VyZVVubG9ja2VkQW5kUGxheWluZygpO1xuICAgIGFyY2hpdmVBdWRpby5wbGF5U2Z4KCdwYXBlcl90dXJuJyk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zaG93R3VpZGVNb2RhbCA9IGZhbHNlO1xuICAgIHRoaXMuc2hvd0FyY2hpdmVNb2RhbCA9IGZhbHNlO1xuICAgIHRoaXMub25TdGF0ZUNoYW5nZWQoKTtcbiAgICB0aGlzLnJlbmRlcigpO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB0aGlzLmJvdW5kS2V5RG93bik7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIHRoaXMuYm91bmRSZXNpemUpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRBY3RpdmVEb2N1bWVudCgpOiBDaXZpY0RvY3VtZW50IHtcbiAgICByZXR1cm4gKFxuICAgICAgQ0lWSUNfRE9DVU1FTlRTLmZpbmQoKGQpID0+IGQuaWQgPT09IHRoaXMuc2F2ZURhdGEuYWN0aXZlQ2FzZUlkKSA/P1xuICAgICAgQ0lWSUNfRE9DVU1FTlRTWzBdXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0UHJvZ3Jlc3MoZG9jSWQ6IHN0cmluZyk6IENhc2VQcm9ncmVzcyB7XG4gICAgaWYgKCF0aGlzLnNhdmVEYXRhLmNhc2VzW2RvY0lkXSkge1xuICAgICAgdGhpcy5zYXZlRGF0YS5jYXNlc1tkb2NJZF0gPSB7XG4gICAgICAgIGRlY29kZWRDbGF1c2VJZHM6IFtdLFxuICAgICAgICBtYXRjaGVkQ2hlY2tJZHM6IFtdLFxuICAgICAgICBzb2x2ZWRTY2VuYXJpb0lkczogW10sXG4gICAgICAgIGNvbXBsZXRlZDogZmFsc2UsXG4gICAgICB9O1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5zYXZlRGF0YS5jYXNlc1tkb2NJZF07XG4gIH1cblxuICBwcml2YXRlIGZpbmRGaXJzdFVuZGVjb2RlZENsYXVzZUlkKGRvYzogQ2l2aWNEb2N1bWVudCk6IHN0cmluZyB7XG4gICAgY29uc3QgcHJvZyA9IHRoaXMuZ2V0UHJvZ3Jlc3MoZG9jLmlkKTtcbiAgICBjb25zdCBuZXh0ID0gZG9jLmNsYXVzZXMuZmluZCgoYykgPT4gIXByb2cuZGVjb2RlZENsYXVzZUlkcy5pbmNsdWRlcyhjLmlkKSk7XG4gICAgcmV0dXJuIG5leHQgPyBuZXh0LmlkIDogZG9jLmNsYXVzZXNbMF0uaWQ7XG4gIH1cblxuICBwcml2YXRlIGZpbmRGaXJzdFVuc29sdmVkU2NlbmFyaW9JbmRleChkb2M6IENpdmljRG9jdW1lbnQpOiBudW1iZXIge1xuICAgIGNvbnN0IHByb2cgPSB0aGlzLmdldFByb2dyZXNzKGRvYy5pZCk7XG4gICAgY29uc3QgaWR4ID0gZG9jLnNjZW5hcmlvcy5maW5kSW5kZXgoKHMpID0+ICFwcm9nLnNvbHZlZFNjZW5hcmlvSWRzLmluY2x1ZGVzKHMuaWQpKTtcbiAgICByZXR1cm4gaWR4ID49IDAgPyBpZHggOiAwO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jUGhhc2VGcm9tUHJvZ3Jlc3MoZG9jOiBDaXZpY0RvY3VtZW50KTogdm9pZCB7XG4gICAgY29uc3QgcHJvZyA9IHRoaXMuZ2V0UHJvZ3Jlc3MoZG9jLmlkKTtcbiAgICBpZiAocHJvZy5jb21wbGV0ZWQpIHtcbiAgICAgIHRoaXMuYWN0aXZlUGhhc2UgPSAnY29tcGxldGUnO1xuICAgIH0gZWxzZSBpZiAocHJvZy5kZWNvZGVkQ2xhdXNlSWRzLmxlbmd0aCA8IGRvYy5jbGF1c2VzLmxlbmd0aCkge1xuICAgICAgdGhpcy5hY3RpdmVQaGFzZSA9ICd1bnBhY2snO1xuICAgIH0gZWxzZSBpZiAocHJvZy5tYXRjaGVkQ2hlY2tJZHMubGVuZ3RoIDwgZG9jLmNoZWNrcy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuYWN0aXZlUGhhc2UgPSAnY2hlY2tzJztcbiAgICB9IGVsc2UgaWYgKHByb2cuc29sdmVkU2NlbmFyaW9JZHMubGVuZ3RoIDwgZG9jLnNjZW5hcmlvcy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuYWN0aXZlUGhhc2UgPSAnc2NlbmFyaW9zJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hY3RpdmVQaGFzZSA9ICdjb21wbGV0ZSc7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzYXZlQW5kTm90aWZ5KCk6IHZvaWQge1xuICAgIHZvaWQgcGVyc2lzdEFyY2hpdmVTYXZlKHRoaXMuc2F2ZURhdGEpO1xuICAgIHRoaXMub25TdGF0ZUNoYW5nZWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyKCk6IHZvaWQge1xuICAgIGNvbnN0IGRvYyA9IHRoaXMuZ2V0QWN0aXZlRG9jdW1lbnQoKTtcbiAgICBjb25zdCBwcm9nID0gdGhpcy5nZXRQcm9ncmVzcyhkb2MuaWQpO1xuICAgIGNvbnN0IGNvbXBsZXRlZENhc2VzID0gdGhpcy5nZXRDb21wbGV0ZWRDYXNlQ291bnQoKTtcbiAgICBjb25zdCBoYXNQcm9ncmVzcyA9IHRoaXMuZ2V0VG90YWxEZWNvZGVkQ2xhdXNlcygpID4gMCB8fCBjb21wbGV0ZWRDYXNlcyA+IDA7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMucm9vdC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1zdGFnZVwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1mb2xpb1wiIHJvbGU9XCJkaWFsb2dcIiBhcmlhLWxhYmVsPVwiUGFyY2htZW50IGFuZCBQcmVjZWRlbnQgVGl0bGVcIj5cbiAgICAgICAgICAgIDxpbWcgY2xhc3M9XCJ0aXRsZS1zZWFsXCIgc3JjPVwiYXNzZXRzL3Nwcml0ZXMvcHJvcF93YXhfc2VhbC5wbmdcIiBhbHQ9XCJBcmNoaXZlIFdheCBTZWFsXCIgLz5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1raWNrZXJcIj5DSVZJQyBBUkNISVZFICZhbXA7IEVWSURFTkNFIERFU0sgXHUwMEI3IEcxMFx1MjAxM0cxMjwvZGl2PlxuICAgICAgICAgICAgPGgxIGNsYXNzPVwidGl0bGUtaGVhZGluZ1wiPlBhcmNobWVudCAmYW1wOyBQcmVjZWRlbnQ8L2gxPlxuICAgICAgICAgICAgPHAgY2xhc3M9XCJ0aXRsZS1zdWJcIj5cbiAgICAgICAgICAgICAgVW5wYWNrIGxhbmRtYXJrIGNoYXJ0ZXJzLCB0cmVhdGllcywgYW5kIGNvbnN0aXR1dGlvbmFsIGNsYXVzZXMgaW50byBwbGFpbi1FbmdsaXNoIG9ibGlnYXRpb25zLCB0cmFjZSBjaGVja3MgYW5kIGJhbGFuY2VzLCBhbmQgYXBwbHkgZ292ZXJuaW5nIHByZWNlZGVudFx1MjAxNGF0IHlvdXIgb3duIHVuaHVycmllZCBwYWNlLlxuICAgICAgICAgICAgPC9wPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLXBpbGxhcnNcIj5cbiAgICAgICAgICAgICAgPHNwYW4+PHN0cm9uZz40PC9zdHJvbmc+IEhpc3RvcmljYWwgRm9saW9zPC9zcGFuPlxuICAgICAgICAgICAgICA8c3Bhbj48c3Ryb25nPjM8L3N0cm9uZz4gRGVzayBJbnZlc3RpZ2F0aW9uczwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4+PHN0cm9uZz5VbnRpbWVkPC9zdHJvbmc+IFN0dWR5IE1vZGU8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1hY3Rpb25zXCI+XG4gICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tcHJpbWFyeSBidG4tbGdcIiBpZD1cImJ0bi1zdGFydC1hcmNoaXZlXCIgdHlwZT1cImJ1dHRvblwiPlxuICAgICAgICAgICAgICAgICR7aGFzUHJvZ3Jlc3MgPyAnQ29udGludWUgRGVjb2RpbmcnIDogJ0VudGVyIEFyY2hpdmUgRGVzayd9XG4gICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuLXNlY29uZGFyeVwiIGlkPVwiYnRuLXRpdGxlLWd1aWRlXCIgdHlwZT1cImJ1dHRvblwiPlxuICAgICAgICAgICAgICAgIEhvdyB0byBEZWNvZGVcbiAgICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgICR7dGhpcy5zaG93R3VpZGVNb2RhbCA/IHRoaXMucmVuZGVyR3VpZGVNb2RhbCgpIDogJyd9XG4gICAgICBgO1xuICAgICAgdGhpcy5iaW5kVGl0bGVFdmVudHMoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBjbGF1c2VzRG9uZSA9IHByb2cuZGVjb2RlZENsYXVzZUlkcy5sZW5ndGg7XG4gICAgY29uc3QgY2xhdXNlc1RvdGFsID0gZG9jLmNsYXVzZXMubGVuZ3RoO1xuICAgIGNvbnN0IGNoZWNrc0RvbmUgPSBwcm9nLm1hdGNoZWRDaGVja0lkcy5sZW5ndGg7XG4gICAgY29uc3QgY2hlY2tzVG90YWwgPSBkb2MuY2hlY2tzLmxlbmd0aDtcbiAgICBjb25zdCBzY2VuYXJpb3NEb25lID0gcHJvZy5zb2x2ZWRTY2VuYXJpb0lkcy5sZW5ndGg7XG4gICAgY29uc3Qgc2NlbmFyaW9zVG90YWwgPSBkb2Muc2NlbmFyaW9zLmxlbmd0aDtcblxuICAgIGNvbnN0IGNoZWNrc1VubG9ja2VkID0gY2xhdXNlc0RvbmUgPT09IGNsYXVzZXNUb3RhbDtcbiAgICBjb25zdCBzY2VuYXJpb3NVbmxvY2tlZCA9IGNoZWNrc1VubG9ja2VkICYmIGNoZWNrc0RvbmUgPT09IGNoZWNrc1RvdGFsO1xuXG4gICAgdGhpcy5yb290LmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJkZXNrLXNoZWxsXCI+XG4gICAgICAgIDxoZWFkZXIgY2xhc3M9XCJkZXNrLXRvcGJhclwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0b3BiYXItbGVmdFwiPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImNhc2Utc3dpdGNoZXItYnRuXCIgaWQ9XCJidG4tb3Blbi1hcmNoaXZlXCIgdHlwZT1cImJ1dHRvblwiIHRpdGxlPVwiU2VsZWN0IEFyY2hpdmUgRm9saW9cIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJjYXNlLW51bVwiPiR7ZG9jLnJvbWFuTnVtZXJhbH08L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY2FzZS10aXRsZS10ZXh0XCI+JHtkb2MudGl0bGV9PC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImNhc2UtY2FyZXRcIiBhcmlhLWhpZGRlbj1cInRydWVcIj5cdTI1QkU8L3NwYW4+XG4gICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgIDxuYXYgY2xhc3M9XCJwaGFzZS1zdGVwcGVyXCIgYXJpYS1sYWJlbD1cIkludmVzdGlnYXRpb24gU3RlcHNcIj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJzdGVwLXBpbGwgJHt0aGlzLmFjdGl2ZVBoYXNlID09PSAndW5wYWNrJyA/ICdpcy1hY3RpdmUnIDogJyd9ICR7Y2xhdXNlc0RvbmUgPT09IGNsYXVzZXNUb3RhbCA/ICdpcy1kb25lJyA6ICcnfVwiIGRhdGEtcGhhc2U9XCJ1bnBhY2tcIiB0eXBlPVwiYnV0dG9uXCI+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3RlcC1pZHhcIj4xPC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0ZXAtbGFiZWxcIj5DbGF1c2VzPC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0ZXAtY291bnRcIj4ke2NsYXVzZXNEb25lfS8ke2NsYXVzZXNUb3RhbH08L3NwYW4+XG4gICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJzdGVwLXBpbGwgJHt0aGlzLmFjdGl2ZVBoYXNlID09PSAnY2hlY2tzJyA/ICdpcy1hY3RpdmUnIDogJyd9ICR7Y2hlY2tzRG9uZSA9PT0gY2hlY2tzVG90YWwgPyAnaXMtZG9uZScgOiAnJ31cIiBkYXRhLXBoYXNlPVwiY2hlY2tzXCIgJHshY2hlY2tzVW5sb2NrZWQgPyAnZGlzYWJsZWQnIDogJyd9IHR5cGU9XCJidXR0b25cIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGVwLWlkeFwiPjI8L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3RlcC1sYWJlbFwiPkNoZWNrczwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGVwLWNvdW50XCI+JHtjaGVja3NEb25lfS8ke2NoZWNrc1RvdGFsfTwvc3Bhbj5cbiAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInN0ZXAtcGlsbCAke3RoaXMuYWN0aXZlUGhhc2UgPT09ICdzY2VuYXJpb3MnID8gJ2lzLWFjdGl2ZScgOiAnJ30gJHtzY2VuYXJpb3NEb25lID09PSBzY2VuYXJpb3NUb3RhbCA/ICdpcy1kb25lJyA6ICcnfVwiIGRhdGEtcGhhc2U9XCJzY2VuYXJpb3NcIiAkeyFzY2VuYXJpb3NVbmxvY2tlZCA/ICdkaXNhYmxlZCcgOiAnJ30gdHlwZT1cImJ1dHRvblwiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0ZXAtaWR4XCI+Mzwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGVwLWxhYmVsXCI+U2NlbmFyaW9zPC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0ZXAtY291bnRcIj4ke3NjZW5hcmlvc0RvbmV9LyR7c2NlbmFyaW9zVG90YWx9PC9zcGFuPlxuICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgPC9uYXY+XG5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidG9wYmFyLXJpZ2h0XCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2NvcmUtYmFkZ2VcIiB0aXRsZT1cIkFyY2hpdmlzdCBQcmVjZWRlbnQgUG9pbnRzXCI+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2NvcmUtdmFsXCI+JHt0aGlzLnNhdmVEYXRhLnNjb3JlfTwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzY29yZS1sYmxcIj5QVFM8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJpY29uLWJ0blwiIGlkPVwiYnRuLWd1aWRlXCIgdHlwZT1cImJ1dHRvblwiIHRpdGxlPVwiSG93IHRvIERlY29kZVwiPkd1aWRlPC9idXR0b24+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiaWNvbi1idG5cIiBpZD1cImJ0bi1tdXRlXCIgdHlwZT1cImJ1dHRvblwiIHRpdGxlPVwiVG9nZ2xlIFNvdW5kXCI+XG4gICAgICAgICAgICAgICR7YXJjaGl2ZUF1ZGlvLmlzTXV0ZWQoKSA/ICdNdXRlZCcgOiAnU291bmQnfVxuICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvaGVhZGVyPlxuXG4gICAgICAgIDxtYWluIGNsYXNzPVwiZGVzay13b3Jrc3BhY2VcIj5cbiAgICAgICAgICAke3RoaXMucmVuZGVyV29ya3NwYWNlQm9keShkb2MsIHByb2cpfVxuICAgICAgICA8L21haW4+XG4gICAgICA8L2Rpdj5cblxuICAgICAgJHt0aGlzLnNob3dBcmNoaXZlTW9kYWwgPyB0aGlzLnJlbmRlckFyY2hpdmVNb2RhbCgpIDogJyd9XG4gICAgICAke3RoaXMuc2hvd0d1aWRlTW9kYWwgPyB0aGlzLnJlbmRlckd1aWRlTW9kYWwoKSA6ICcnfVxuICAgIGA7XG5cbiAgICB0aGlzLmJpbmREZXNrRXZlbnRzKGRvYywgcHJvZyk7XG5cbiAgICBpZiAodGhpcy5hY3RpdmVQaGFzZSA9PT0gJ2NoZWNrcycpIHtcbiAgICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgoKSA9PiB0aGlzLmRyYXdDaGVja1RocmVhZHMoKSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJXb3Jrc3BhY2VCb2R5KGRvYzogQ2l2aWNEb2N1bWVudCwgcHJvZzogQ2FzZVByb2dyZXNzKTogc3RyaW5nIHtcbiAgICBpZiAodGhpcy5hY3RpdmVQaGFzZSA9PT0gJ3VucGFjaycpIHtcbiAgICAgIHJldHVybiB0aGlzLnJlbmRlclVucGFja1BoYXNlKGRvYywgcHJvZyk7XG4gICAgfVxuICAgIGlmICh0aGlzLmFjdGl2ZVBoYXNlID09PSAnY2hlY2tzJykge1xuICAgICAgcmV0dXJuIHRoaXMucmVuZGVyQ2hlY2tzUGhhc2UoZG9jLCBwcm9nKTtcbiAgICB9XG4gICAgaWYgKHRoaXMuYWN0aXZlUGhhc2UgPT09ICdzY2VuYXJpb3MnKSB7XG4gICAgICByZXR1cm4gdGhpcy5yZW5kZXJTY2VuYXJpb3NQaGFzZShkb2MsIHByb2cpO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5yZW5kZXJDb21wbGV0ZVBoYXNlKGRvYyk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclBhcmNobWVudFNoZWV0KFxuICAgIGRvYzogQ2l2aWNEb2N1bWVudCxcbiAgICBwcm9nOiBDYXNlUHJvZ3Jlc3MsXG4gICAgbW9kZTogJ3VucGFjaycgfCAnc2NlbmFyaW9zJyxcbiAgICBhY3RpdmVTY2VuYXJpb0NsYXVzZVRhcmdldD86IHN0cmluZyxcbiAgKTogc3RyaW5nIHtcbiAgICBjb25zdCBjbGF1c2VzSHRtbCA9IGRvYy5jbGF1c2VzXG4gICAgICAubWFwKChjbGF1c2UpID0+IHtcbiAgICAgICAgY29uc3QgaXNEZWNvZGVkID0gcHJvZy5kZWNvZGVkQ2xhdXNlSWRzLmluY2x1ZGVzKGNsYXVzZS5pZCk7XG4gICAgICAgIGNvbnN0IGlzQWN0aXZlID0gbW9kZSA9PT0gJ3VucGFjaycgJiYgY2xhdXNlLmlkID09PSB0aGlzLmFjdGl2ZUNsYXVzZUlkO1xuICAgICAgICBjb25zdCBpc1NjZW5hcmlvTWF0Y2hlZCA9XG4gICAgICAgICAgbW9kZSA9PT0gJ3NjZW5hcmlvcycgJiYgYWN0aXZlU2NlbmFyaW9DbGF1c2VUYXJnZXQgPT09IGNsYXVzZS5pZDtcbiAgICAgICAgY29uc3QgcGFydE1ldGEgPSBGVU5DVElPTkFMX1BBUlRfTUVUQVtjbGF1c2UucGFydF07XG5cbiAgICAgICAgY29uc3QgaGlnaGxpZ2h0ZWRUZXh0ID0gdGhpcy5oaWdobGlnaHRLZXlQaHJhc2UoXG4gICAgICAgICAgY2xhdXNlLmFyY2hhaWNUZXh0LFxuICAgICAgICAgIGNsYXVzZS5rZXlQaHJhc2UsXG4gICAgICAgICAgaXNBY3RpdmUgfHwgaXNEZWNvZGVkIHx8IGlzU2NlbmFyaW9NYXRjaGVkLFxuICAgICAgICApO1xuXG4gICAgICAgIHJldHVybiBgXG4gICAgICAgICAgPGJ1dHRvblxuICAgICAgICAgICAgdHlwZT1cImJ1dHRvblwiXG4gICAgICAgICAgICBjbGFzcz1cInBhcmNobWVudC1jbGF1c2UgJHtpc0FjdGl2ZSA/ICdpcy1hY3RpdmUnIDogJyd9ICR7aXNEZWNvZGVkID8gJ2lzLWRlY29kZWQnIDogJyd9ICR7bW9kZSA9PT0gJ3NjZW5hcmlvcycgPyAnaXMtc2NlbmFyaW8tdGFyZ2V0JyA6ICcnfSAke2lzU2NlbmFyaW9NYXRjaGVkID8gJ2lzLXJ1bGVkJyA6ICcnfVwiXG4gICAgICAgICAgICBkYXRhLWNsYXVzZS1pZD1cIiR7Y2xhdXNlLmlkfVwiXG4gICAgICAgICAgPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNsYXVzZS1oZWFkZXItcm93XCI+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY2xhdXNlLXNlY3Rpb25cIj4ke2NsYXVzZS5zZWN0aW9uTGFiZWx9PC9zcGFuPlxuICAgICAgICAgICAgICAke1xuICAgICAgICAgICAgICAgIGlzRGVjb2RlZFxuICAgICAgICAgICAgICAgICAgPyBgPHNwYW4gY2xhc3M9XCJjbGF1c2UtcGFydC10YWdcIiBzdHlsZT1cIi0tdGFnLWNvbG9yOiR7cGFydE1ldGEuY29sb3J9XCI+JHtwYXJ0TWV0YS5zaG9ydExhYmVsfTwvc3Bhbj5gXG4gICAgICAgICAgICAgICAgICA6IGA8c3BhbiBjbGFzcz1cImNsYXVzZS1wZW5kaW5nLXRhZ1wiPlVuZGVjb2RlZDwvc3Bhbj5gXG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPHAgY2xhc3M9XCJjbGF1c2UtYXJjaGFpY1wiPiZsZHF1bzske2hpZ2hsaWdodGVkVGV4dH0mcmRxdW87PC9wPlxuICAgICAgICAgICAgJHtcbiAgICAgICAgICAgICAgaXNEZWNvZGVkXG4gICAgICAgICAgICAgICAgPyBgPGRpdiBjbGFzcz1cImNsYXVzZS1kZWNvZGVkLW5vdGVcIj5cbiAgICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2VhbC1kb3RcIiBhcmlhLWhpZGRlbj1cInRydWVcIj48L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgICA8c3Bhbj4ke2NsYXVzZS5wbGFpblN1bW1hcnl9PC9zcGFuPlxuICAgICAgICAgICAgICAgICAgIDwvZGl2PmBcbiAgICAgICAgICAgICAgICA6ICcnXG4gICAgICAgICAgICB9XG4gICAgICAgICAgPC9idXR0b24+XG4gICAgICAgIGA7XG4gICAgICB9KVxuICAgICAgLmpvaW4oJycpO1xuXG4gICAgcmV0dXJuIGBcbiAgICAgIDxzZWN0aW9uIGNsYXNzPVwicGFyY2htZW50LXBhbmVsXCIgYXJpYS1sYWJlbD1cIkhpc3RvcmljYWwgRG9jdW1lbnRcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInBhcmNobWVudC1zaGVldFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJwYXJjaG1lbnQtbWV0YS1yb3dcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicGFyY2htZW50LWVyYVwiPiR7ZG9jLmVyYUxhYmVsfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicGFyY2htZW50LWNvZGVcIj4ke2RvYy5hcmNoaXZlQ29kZX08L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGgyIGNsYXNzPVwicGFyY2htZW50LXRpdGxlXCI+JHtkb2MudGl0bGV9PC9oMj5cbiAgICAgICAgICA8cCBjbGFzcz1cInBhcmNobWVudC1zdWJ0aXRsZVwiPiR7ZG9jLnN1YnRpdGxlfTwvcD5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicGFyY2htZW50LWRpdmlkZXJcIiBhcmlhLWhpZGRlbj1cInRydWVcIj48L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicGFyY2htZW50LWNsYXVzZXNcIj5cbiAgICAgICAgICAgICR7Y2xhdXNlc0h0bWx9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9zZWN0aW9uPlxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIGhpZ2hsaWdodEtleVBocmFzZSh0ZXh0OiBzdHJpbmcsIHBocmFzZTogc3RyaW5nLCBhY3RpdmU6IGJvb2xlYW4pOiBzdHJpbmcge1xuICAgIGlmICghYWN0aXZlIHx8ICFwaHJhc2UpIHJldHVybiB0ZXh0O1xuICAgIGNvbnN0IGlkeCA9IHRleHQudG9Mb3dlckNhc2UoKS5pbmRleE9mKHBocmFzZS50b0xvd2VyQ2FzZSgpKTtcbiAgICBpZiAoaWR4IDwgMCkgcmV0dXJuIHRleHQ7XG4gICAgY29uc3QgYmVmb3JlID0gdGV4dC5zbGljZSgwLCBpZHgpO1xuICAgIGNvbnN0IG1hdGNoID0gdGV4dC5zbGljZShpZHgsIGlkeCArIHBocmFzZS5sZW5ndGgpO1xuICAgIGNvbnN0IGFmdGVyID0gdGV4dC5zbGljZShpZHggKyBwaHJhc2UubGVuZ3RoKTtcbiAgICByZXR1cm4gYCR7YmVmb3JlfTxtYXJrIGNsYXNzPVwicXVpbGwtbWFya1wiPiR7bWF0Y2h9PC9tYXJrPiR7YWZ0ZXJ9YDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVW5wYWNrUGhhc2UoZG9jOiBDaXZpY0RvY3VtZW50LCBwcm9nOiBDYXNlUHJvZ3Jlc3MpOiBzdHJpbmcge1xuICAgIGNvbnN0IGFjdGl2ZUNsYXVzZTogRG9jdW1lbnRDbGF1c2UgPVxuICAgICAgZG9jLmNsYXVzZXMuZmluZCgoYykgPT4gYy5pZCA9PT0gdGhpcy5hY3RpdmVDbGF1c2VJZCkgPz8gZG9jLmNsYXVzZXNbMF07XG4gICAgY29uc3QgaXNBbHJlYWR5RGVjb2RlZCA9IHByb2cuZGVjb2RlZENsYXVzZUlkcy5pbmNsdWRlcyhhY3RpdmVDbGF1c2UuaWQpO1xuICAgIGNvbnN0IGFsbERlY29kZWQgPSBwcm9nLmRlY29kZWRDbGF1c2VJZHMubGVuZ3RoID09PSBkb2MuY2xhdXNlcy5sZW5ndGg7XG4gICAgY29uc3Qgc2h1ZmZsZWRPcHRpb25zOiBQbGFpbk9wdGlvbltdID0gZGV0ZXJtaW5pc3RpY1NodWZmbGUoXG4gICAgICBhY3RpdmVDbGF1c2Uub3B0aW9ucyxcbiAgICAgIGFjdGl2ZUNsYXVzZS5pZCxcbiAgICApO1xuXG4gICAgY29uc3QgcGFydEJ1dHRvbnMgPSBQQVJUX09SREVSLm1hcCgocGFydEtleSkgPT4ge1xuICAgICAgY29uc3QgbWV0YSA9IEZVTkNUSU9OQUxfUEFSVF9NRVRBW3BhcnRLZXldO1xuICAgICAgY29uc3Qgc2VsZWN0ZWQgPVxuICAgICAgICBpc0FscmVhZHlEZWNvZGVkXG4gICAgICAgICAgPyBhY3RpdmVDbGF1c2UucGFydCA9PT0gcGFydEtleVxuICAgICAgICAgIDogdGhpcy5zZWxlY3RlZFBhcnQgPT09IHBhcnRLZXk7XG4gICAgICByZXR1cm4gYFxuICAgICAgICA8YnV0dG9uXG4gICAgICAgICAgdHlwZT1cImJ1dHRvblwiXG4gICAgICAgICAgY2xhc3M9XCJwYXJ0LWNob2ljZS1idG4gJHtzZWxlY3RlZCA/ICdpcy1zZWxlY3RlZCcgOiAnJ31cIlxuICAgICAgICAgIHN0eWxlPVwiLS1wYXJ0LWFjY2VudDoke21ldGEuY29sb3J9XCJcbiAgICAgICAgICBkYXRhLXBhcnQ9XCIke3BhcnRLZXl9XCJcbiAgICAgICAgICAke2lzQWxyZWFkeURlY29kZWQgPyAnZGlzYWJsZWQnIDogJyd9XG4gICAgICAgID5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInBhcnQtY2hvaWNlLXRpdGxlXCI+JHttZXRhLmxhYmVsfTwvc3Bhbj5cbiAgICAgICAgPC9idXR0b24+XG4gICAgICBgO1xuICAgIH0pLmpvaW4oJycpO1xuXG4gICAgY29uc3Qgb3B0aW9uQ2FyZHMgPSBzaHVmZmxlZE9wdGlvbnNcbiAgICAgIC5tYXAoKG9wdCkgPT4ge1xuICAgICAgICBjb25zdCBzZWxlY3RlZCA9IGlzQWxyZWFkeURlY29kZWRcbiAgICAgICAgICA/IG9wdC5pc0NvcnJlY3RcbiAgICAgICAgICA6IHRoaXMuc2VsZWN0ZWRPcHRpb25JZCA9PT0gb3B0LmlkO1xuICAgICAgICByZXR1cm4gYFxuICAgICAgICAgIDxidXR0b25cbiAgICAgICAgICAgIHR5cGU9XCJidXR0b25cIlxuICAgICAgICAgICAgY2xhc3M9XCJwbGFpbi1vcHRpb24tY2FyZCAke3NlbGVjdGVkID8gJ2lzLXNlbGVjdGVkJyA6ICcnfSAke2lzQWxyZWFkeURlY29kZWQgJiYgb3B0LmlzQ29ycmVjdCA/ICdpcy12ZXJpZmllZCcgOiAnJ31cIlxuICAgICAgICAgICAgZGF0YS1vcHRpb24taWQ9XCIke29wdC5pZH1cIlxuICAgICAgICAgICAgJHtpc0FscmVhZHlEZWNvZGVkID8gJ2Rpc2FibGVkJyA6ICcnfVxuICAgICAgICAgID5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwib3B0aW9uLWJ1bGxldFwiIGFyaWEtaGlkZGVuPVwidHJ1ZVwiPjwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwib3B0aW9uLXRleHRcIj4ke29wdC50ZXh0fTwvc3Bhbj5cbiAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgYDtcbiAgICAgIH0pXG4gICAgICAuam9pbignJyk7XG5cbiAgICBjb25zdCBjYW5TdWJtaXQgPSAhaXNBbHJlYWR5RGVjb2RlZCAmJiBCb29sZWFuKHRoaXMuc2VsZWN0ZWRQYXJ0ICYmIHRoaXMuc2VsZWN0ZWRPcHRpb25JZCk7XG5cbiAgICByZXR1cm4gYFxuICAgICAgPGRpdiBjbGFzcz1cInR3by1jb2wtbGF5b3V0XCI+XG4gICAgICAgICR7dGhpcy5yZW5kZXJQYXJjaG1lbnRTaGVldChkb2MsIHByb2csICd1bnBhY2snKX1cbiAgICAgICAgPGFzaWRlIGNsYXNzPVwic2lkZWJhci1wYW5lbFwiIGFyaWEtbGFiZWw9XCJQbGFpbi1FbmdsaXNoIERlY29kZXJcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2lkZWJhci1jYXJkXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2lkZWJhci1oZWFkZXJcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzaWRlYmFyLWtpY2tlclwiPlNURVAgMSBcdTAwQjcgQ0xBVVNFIERFQ09ERVI8L3NwYW4+XG4gICAgICAgICAgICAgIDxoMyBjbGFzcz1cInNpZGViYXItdGl0bGVcIj4ke2FjdGl2ZUNsYXVzZS5zZWN0aW9uTGFiZWx9PC9oMz5cbiAgICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGVjb2Rlci1ibG9ja1wiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGVjb2Rlci1sYWJlbFwiPjEuIElkZW50aWZ5IEZ1bmN0aW9uYWwgUGFydDwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwicGFydC1ncmlkXCI+JHtwYXJ0QnV0dG9uc308L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGVjb2Rlci1ibG9ja1wiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGVjb2Rlci1sYWJlbFwiPjIuIFNlbGVjdCBQbGFpbi1FbmdsaXNoIE9ibGlnYXRpb24gb3IgUmlnaHQ8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm9wdGlvbi1zdGFja1wiPiR7b3B0aW9uQ2FyZHN9PC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgJHt0aGlzLnJlbmRlckZlZWRiYWNrQmFubmVyKFxuICAgICAgICAgICAgICBpc0FscmVhZHlEZWNvZGVkXG4gICAgICAgICAgICAgICAgPyB7XG4gICAgICAgICAgICAgICAgICAgIHRvbmU6ICdzdWNjZXNzJyxcbiAgICAgICAgICAgICAgICAgICAgdGl0bGU6IGBTdGFtcGVkIFx1MDBCNyAke0ZVTkNUSU9OQUxfUEFSVF9NRVRBW2FjdGl2ZUNsYXVzZS5wYXJ0XS5sYWJlbH1gLFxuICAgICAgICAgICAgICAgICAgICBib2R5OiBhY3RpdmVDbGF1c2UuZXhwbGFuYXRpb24sXG4gICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgOiB0aGlzLmZlZWRiYWNrLFxuICAgICAgICAgICAgKX1cblxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNpZGViYXItZm9vdGVyLWFjdGlvbnNcIj5cbiAgICAgICAgICAgICAgJHtcbiAgICAgICAgICAgICAgICAhaXNBbHJlYWR5RGVjb2RlZFxuICAgICAgICAgICAgICAgICAgPyBgPGJ1dHRvbiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgaWQ9XCJidG4tdmVyaWZ5LWNsYXVzZVwiIHR5cGU9XCJidXR0b25cIiAke2NhblN1Ym1pdCA/ICcnIDogJ2Rpc2FibGVkJ30+XG4gICAgICAgICAgICAgICAgICAgICAgIFZlcmlmeSAmYW1wOyBTdGFtcCBDbGF1c2VcbiAgICAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPmBcbiAgICAgICAgICAgICAgICAgIDogYWxsRGVjb2RlZFxuICAgICAgICAgICAgICAgICAgICA/IGA8YnV0dG9uIGNsYXNzPVwiYnRuLXByaW1hcnlcIiBpZD1cImJ0bi1nb3RvLWNoZWNrc1wiIHR5cGU9XCJidXR0b25cIj5cbiAgICAgICAgICAgICAgICAgICAgICAgICBQcm9jZWVkIHRvIENoZWNrcyAmYW1wOyBCYWxhbmNlcyAmcmFycjtcbiAgICAgICAgICAgICAgICAgICAgICAgPC9idXR0b24+YFxuICAgICAgICAgICAgICAgICAgICA6IGA8YnV0dG9uIGNsYXNzPVwiYnRuLXByaW1hcnlcIiBpZD1cImJ0bi1uZXh0LWNsYXVzZVwiIHR5cGU9XCJidXR0b25cIj5cbiAgICAgICAgICAgICAgICAgICAgICAgICBOZXh0IFVuZGVjb2RlZCBDbGF1c2UgJnJhcnI7XG4gICAgICAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPmBcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvYXNpZGU+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJDaGVja3NQaGFzZShkb2M6IENpdmljRG9jdW1lbnQsIHByb2c6IENhc2VQcm9ncmVzcyk6IHN0cmluZyB7XG4gICAgY29uc3QgYWxsTWF0Y2hlZCA9IHByb2cubWF0Y2hlZENoZWNrSWRzLmxlbmd0aCA9PT0gZG9jLmNoZWNrcy5sZW5ndGg7XG4gICAgY29uc3Qgc2h1ZmZsZWRPdmVyc2lnaHRzID0gZGV0ZXJtaW5pc3RpY1NodWZmbGUoZG9jLmNoZWNrcywgYCR7ZG9jLmlkfS1vdmVyc2lnaHRzYCk7XG5cbiAgICBjb25zdCBjbGF1c2VOb2Rlc0h0bWwgPSBkb2MuY2hlY2tzXG4gICAgICAubWFwKChwYWlyLCBpZHgpID0+IHtcbiAgICAgICAgY29uc3QgbWF0Y2hlZCA9IHByb2cubWF0Y2hlZENoZWNrSWRzLmluY2x1ZGVzKHBhaXIuaWQpO1xuICAgICAgICBjb25zdCBzZWxlY3RlZCA9IHRoaXMuc2VsZWN0ZWRDaGVja0NsYXVzZUlkID09PSBwYWlyLmlkO1xuICAgICAgICByZXR1cm4gYFxuICAgICAgICAgIDxidXR0b25cbiAgICAgICAgICAgIHR5cGU9XCJidXR0b25cIlxuICAgICAgICAgICAgY2xhc3M9XCJldmlkZW5jZS1ub2RlIGNsYXVzZS1ub2RlICR7c2VsZWN0ZWQgPyAnaXMtc2VsZWN0ZWQnIDogJyd9ICR7bWF0Y2hlZCA/ICdpcy1tYXRjaGVkJyA6ICcnfVwiXG4gICAgICAgICAgICBkYXRhLWNoZWNrLWNsYXVzZT1cIiR7cGFpci5pZH1cIlxuICAgICAgICAgICAgJHttYXRjaGVkID8gJ2Rpc2FibGVkJyA6ICcnfVxuICAgICAgICAgID5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJub2RlLWtpY2tlclwiPkNMQVVTRSAke2lkeCArIDF9PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibm9kZS1ib2R5XCI+JHtwYWlyLmNsYXVzZVN1bW1hcnl9PC9kaXY+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm5vZGUtcGluIHJpZ2h0LXBpblwiIGFyaWEtaGlkZGVuPVwidHJ1ZVwiPjwvc3Bhbj5cbiAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgYDtcbiAgICAgIH0pXG4gICAgICAuam9pbignJyk7XG5cbiAgICBjb25zdCBvdmVyc2lnaHROb2Rlc0h0bWwgPSBzaHVmZmxlZE92ZXJzaWdodHNcbiAgICAgIC5tYXAoKHBhaXIpID0+IHtcbiAgICAgICAgY29uc3QgbWF0Y2hlZCA9IHByb2cubWF0Y2hlZENoZWNrSWRzLmluY2x1ZGVzKHBhaXIuaWQpO1xuICAgICAgICByZXR1cm4gYFxuICAgICAgICAgIDxidXR0b25cbiAgICAgICAgICAgIHR5cGU9XCJidXR0b25cIlxuICAgICAgICAgICAgY2xhc3M9XCJldmlkZW5jZS1ub2RlIG92ZXJzaWdodC1ub2RlICR7bWF0Y2hlZCA/ICdpcy1tYXRjaGVkJyA6ICcnfSAke3RoaXMuc2VsZWN0ZWRDaGVja0NsYXVzZUlkICYmICFtYXRjaGVkID8gJ2lzLXJlYWR5JyA6ICcnfVwiXG4gICAgICAgICAgICBkYXRhLWNoZWNrLW92ZXJzaWdodD1cIiR7cGFpci5vdmVyc2lnaHRJZH1cIlxuICAgICAgICAgICAgJHttYXRjaGVkID8gJ2Rpc2FibGVkJyA6ICcnfVxuICAgICAgICAgID5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibm9kZS1waW4gbGVmdC1waW5cIiBhcmlhLWhpZGRlbj1cInRydWVcIj48L3NwYW4+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibm9kZS1raWNrZXJcIj5JTlNUSVRVVElPTkFMIENIRUNLPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibm9kZS10aXRsZVwiPiR7cGFpci5vdmVyc2lnaHRUaXRsZX08L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJub2RlLWJvZHlcIj4ke3BhaXIub3ZlcnNpZ2h0RGV0YWlsfTwvZGl2PlxuICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICBgO1xuICAgICAgfSlcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIHJldHVybiBgXG4gICAgICA8c2VjdGlvbiBjbGFzcz1cImNoZWNrcy1ib2FyZC13cmFwXCIgYXJpYS1sYWJlbD1cIkNoZWNrcyBhbmQgQmFsYW5jZXMgRXZpZGVuY2UgQm9hcmRcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImNoZWNrcy1oZWFkZXItYmFyXCI+XG4gICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2lkZWJhci1raWNrZXJcIj5TVEVQIDIgXHUwMEI3IENIRUNLUyAmYW1wOyBCQUxBTkNFUyBUUkFDSU5HPC9zcGFuPlxuICAgICAgICAgICAgPGgyIGNsYXNzPVwiY2hlY2tzLXRpdGxlXCI+Q29ubmVjdCBlYWNoIGdvdmVybmluZyBjbGF1c2UgdG8gdGhlIGluc3RpdHV0aW9uYWwgY2hlY2sgdGhhdCBiYWxhbmNlcyBpdC48L2gyPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjaGVja3MtaW5zdHJ1Y3Rpb24tcGlsbFwiPlxuICAgICAgICAgICAgJHtcbiAgICAgICAgICAgICAgYWxsTWF0Y2hlZFxuICAgICAgICAgICAgICAgID8gJ0FsbCBpbnN0aXR1dGlvbmFsIGNoZWNrcyB2ZXJpZmllZCdcbiAgICAgICAgICAgICAgICA6IHRoaXMuc2VsZWN0ZWRDaGVja0NsYXVzZUlkXG4gICAgICAgICAgICAgICAgICA/ICdOb3cgc2VsZWN0IHRoZSBtYXRjaGluZyBJbnN0aXR1dGlvbmFsIENoZWNrIG9uIHRoZSByaWdodCdcbiAgICAgICAgICAgICAgICAgIDogJ1NlbGVjdCBhIENsYXVzZSBub2RlIG9uIHRoZSBsZWZ0IHRvIGJlZ2luIGEgdHJhY2UnXG4gICAgICAgICAgICB9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDxkaXYgY2xhc3M9XCJjaGVja3Mtc3RhZ2VcIiBpZD1cImNoZWNrcy1zdGFnZVwiPlxuICAgICAgICAgIDxzdmcgY2xhc3M9XCJjaGVja3Mtc3ZnXCIgaWQ9XCJjaGVja3Mtc3ZnXCIgYXJpYS1oaWRkZW49XCJ0cnVlXCI+PC9zdmc+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNoZWNrcy1jb2xcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjaGVja3MtY29sLWhlYWRpbmdcIj5Hb3Zlcm5pbmcgQ2xhdXNlczwvZGl2PlxuICAgICAgICAgICAgJHtjbGF1c2VOb2Rlc0h0bWx9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNoZWNrcy1jb2xcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjaGVja3MtY29sLWhlYWRpbmdcIj5PdmVyc2lnaHQgJmFtcDsgSW5zdGl0dXRpb25hbCBCYWxhbmNlczwvZGl2PlxuICAgICAgICAgICAgJHtvdmVyc2lnaHROb2Rlc0h0bWx9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDxkaXYgY2xhc3M9XCJjaGVja3MtZm9vdGVyXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNoZWNrcy1mZWVkYmFjay1zbG90XCI+XG4gICAgICAgICAgICAke3RoaXMucmVuZGVyRmVlZGJhY2tCYW5uZXIodGhpcy5mZWVkYmFjayl9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgJHtcbiAgICAgICAgICAgIGFsbE1hdGNoZWRcbiAgICAgICAgICAgICAgPyBgPGJ1dHRvbiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgaWQ9XCJidG4tZ290by1zY2VuYXJpb3NcIiB0eXBlPVwiYnV0dG9uXCI+XG4gICAgICAgICAgICAgICAgICAgUHJvY2VlZCB0byBDaXZpYyBTY2VuYXJpb3MgJnJhcnI7XG4gICAgICAgICAgICAgICAgIDwvYnV0dG9uPmBcbiAgICAgICAgICAgICAgOiAnJ1xuICAgICAgICAgIH1cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L3NlY3Rpb24+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU2NlbmFyaW9zUGhhc2UoZG9jOiBDaXZpY0RvY3VtZW50LCBwcm9nOiBDYXNlUHJvZ3Jlc3MpOiBzdHJpbmcge1xuICAgIGNvbnN0IHNjZW5hcmlvID1cbiAgICAgIGRvYy5zY2VuYXJpb3NbdGhpcy5hY3RpdmVTY2VuYXJpb0luZGV4XSA/PyBkb2Muc2NlbmFyaW9zWzBdO1xuICAgIGNvbnN0IGlzU29sdmVkID0gcHJvZy5zb2x2ZWRTY2VuYXJpb0lkcy5pbmNsdWRlcyhzY2VuYXJpby5pZCk7XG4gICAgY29uc3QgYWxsU29sdmVkID0gcHJvZy5zb2x2ZWRTY2VuYXJpb0lkcy5sZW5ndGggPT09IGRvYy5zY2VuYXJpb3MubGVuZ3RoO1xuXG4gICAgcmV0dXJuIGBcbiAgICAgIDxkaXYgY2xhc3M9XCJ0d28tY29sLWxheW91dFwiPlxuICAgICAgICAke3RoaXMucmVuZGVyUGFyY2htZW50U2hlZXQoXG4gICAgICAgICAgZG9jLFxuICAgICAgICAgIHByb2csXG4gICAgICAgICAgJ3NjZW5hcmlvcycsXG4gICAgICAgICAgaXNTb2x2ZWQgPyBzY2VuYXJpby5nb3Zlcm5pbmdDbGF1c2VJZCA6IHVuZGVmaW5lZCxcbiAgICAgICAgKX1cbiAgICAgICAgPGFzaWRlIGNsYXNzPVwic2lkZWJhci1wYW5lbFwiIGFyaWEtbGFiZWw9XCJDaXZpYyBTY2VuYXJpbyBFdmlkZW5jZSBDYXJkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNpZGViYXItY2FyZFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNpZGViYXItaGVhZGVyXCI+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2lkZWJhci1raWNrZXJcIj5TVEVQIDMgXHUwMEI3IENJVklDIFNDRU5BUklPICgke3RoaXMuYWN0aXZlU2NlbmFyaW9JbmRleCArIDF9IE9GICR7ZG9jLnNjZW5hcmlvcy5sZW5ndGh9KTwvc3Bhbj5cbiAgICAgICAgICAgICAgPGgzIGNsYXNzPVwic2lkZWJhci10aXRsZVwiPiR7c2NlbmFyaW8udGl0bGV9PC9oMz5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzY2VuYXJpby10YWdcIj4ke3NjZW5hcmlvLmNvbnRleHRUYWd9PC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzY2VuYXJpby1jYXJkLWJvZHlcIj5cbiAgICAgICAgICAgICAgPHAgY2xhc3M9XCJzY2VuYXJpby1uYXJyYXRpdmVcIj4ke3NjZW5hcmlvLm5hcnJhdGl2ZX08L3A+XG4gICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNjZW5hcmlvLXByb21wdC1ib3hcIj5cbiAgICAgICAgICAgICAgPHN0cm9uZz5BcmNoaXZpc3QgVGFzazo8L3N0cm9uZz4gU2VsZWN0IHRoZSBleGFjdCBnb3Zlcm5pbmcgY2xhdXNlIG9uIHRoZSBwYXJjaG1lbnQgc2hlZXQgdG8gdGhlIGxlZnQgdGhhdCByZXNvbHZlcyB0aGlzIGNpdmljIHNjZW5hcmlvLlxuICAgICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICAgICR7dGhpcy5yZW5kZXJGZWVkYmFja0Jhbm5lcihcbiAgICAgICAgICAgICAgaXNTb2x2ZWRcbiAgICAgICAgICAgICAgICA/IHtcbiAgICAgICAgICAgICAgICAgICAgdG9uZTogJ3N1Y2Nlc3MnLFxuICAgICAgICAgICAgICAgICAgICB0aXRsZTogJ1ByZWNlZGVudCBFc3RhYmxpc2hlZCcsXG4gICAgICAgICAgICAgICAgICAgIGJvZHk6IHNjZW5hcmlvLnJ1bGluZ0V4cGxhbmF0aW9uLFxuICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIDogdGhpcy5mZWVkYmFjayxcbiAgICAgICAgICAgICl9XG5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzaWRlYmFyLWZvb3Rlci1hY3Rpb25zXCI+XG4gICAgICAgICAgICAgICR7XG4gICAgICAgICAgICAgICAgaXNTb2x2ZWQgJiYgIWFsbFNvbHZlZFxuICAgICAgICAgICAgICAgICAgPyBgPGJ1dHRvbiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgaWQ9XCJidG4tbmV4dC1zY2VuYXJpb1wiIHR5cGU9XCJidXR0b25cIj5cbiAgICAgICAgICAgICAgICAgICAgICAgTmV4dCBDaXZpYyBTY2VuYXJpbyAmcmFycjtcbiAgICAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPmBcbiAgICAgICAgICAgICAgICAgIDogJydcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAke1xuICAgICAgICAgICAgICAgIGFsbFNvbHZlZFxuICAgICAgICAgICAgICAgICAgPyBgPGJ1dHRvbiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgaWQ9XCJidG4tc2VhbC1jYXNlXCIgdHlwZT1cImJ1dHRvblwiPlxuICAgICAgICAgICAgICAgICAgICAgICBTZWFsIEFyY2hpdmUgQ2FzZSAmcmFycjtcbiAgICAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPmBcbiAgICAgICAgICAgICAgICAgIDogJydcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvYXNpZGU+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJDb21wbGV0ZVBoYXNlKGRvYzogQ2l2aWNEb2N1bWVudCk6IHN0cmluZyB7XG4gICAgY29uc3QgY3VycmVudEluZGV4ID0gQ0lWSUNfRE9DVU1FTlRTLmZpbmRJbmRleCgoZCkgPT4gZC5pZCA9PT0gZG9jLmlkKTtcbiAgICBjb25zdCBuZXh0RG9jID1cbiAgICAgIENJVklDX0RPQ1VNRU5UUy5maW5kKFxuICAgICAgICAoZCwgaWR4KSA9PiBpZHggPiBjdXJyZW50SW5kZXggJiYgIXRoaXMuZ2V0UHJvZ3Jlc3MoZC5pZCkuY29tcGxldGVkLFxuICAgICAgKSA/PyBDSVZJQ19ET0NVTUVOVFMuZmluZCgoZCkgPT4gIXRoaXMuZ2V0UHJvZ3Jlc3MoZC5pZCkuY29tcGxldGVkKTtcbiAgICBjb25zdCBhbGxDb21wbGV0ZSA9IHRoaXMuZ2V0Q29tcGxldGVkQ2FzZUNvdW50KCkgPT09IENJVklDX0RPQ1VNRU5UUy5sZW5ndGg7XG5cbiAgICByZXR1cm4gYFxuICAgICAgPHNlY3Rpb24gY2xhc3M9XCJjb21wbGV0ZS1zdGFnZVwiIGFyaWEtbGFiZWw9XCJDYXNlIFNlYWxlZCBTdW1tYXJ5XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJjb21wbGV0ZS1jYXJkXCI+XG4gICAgICAgICAgPGltZyBjbGFzcz1cImNvbXBsZXRlLXNlYWwtaW1nXCIgc3JjPVwiYXNzZXRzL3Nwcml0ZXMvcHJvcF93YXhfc2VhbC5wbmdcIiBhbHQ9XCJDcmltc29uIFdheCBTZWFsXCIgLz5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2lkZWJhci1raWNrZXJcIj4ke2FsbENvbXBsZXRlID8gJ0ZVTEwgQVJDSElWRSBNQVNURVJFRCcgOiAnQ0FTRSBGT0xJTyBTRUFMRUQnfTwvZGl2PlxuICAgICAgICAgIDxoMiBjbGFzcz1cImNvbXBsZXRlLXRpdGxlXCI+JHtkb2MudGl0bGV9PC9oMj5cbiAgICAgICAgICA8cCBjbGFzcz1cImNvbXBsZXRlLXN1YlwiPlxuICAgICAgICAgICAgQWxsICR7ZG9jLmNsYXVzZXMubGVuZ3RofSBjbGF1c2VzIHVucGFja2VkLCAke2RvYy5jaGVja3MubGVuZ3RofSBpbnN0aXR1dGlvbmFsIGNoZWNrcyB0cmFjZWQsIGFuZCAke2RvYy5zY2VuYXJpb3MubGVuZ3RofSBjaXZpYyBwcmVjZWRlbnRzIGVzdGFibGlzaGVkLlxuICAgICAgICAgIDwvcD5cblxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjb21wbGV0ZS1zdW1tYXJ5LWdyaWRcIj5cbiAgICAgICAgICAgICR7ZG9jLmNsYXVzZXNcbiAgICAgICAgICAgICAgLm1hcChcbiAgICAgICAgICAgICAgICAoYykgPT4gYFxuICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktY2hpcFwiPlxuICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInN1bW1hcnktcGFydFwiIHN0eWxlPVwiY29sb3I6JHtGVU5DVElPTkFMX1BBUlRfTUVUQVtjLnBhcnRdLmNvbG9yfVwiPlxuICAgICAgICAgICAgICAgICAgICAgICR7RlVOQ1RJT05BTF9QQVJUX01FVEFbYy5wYXJ0XS5sYWJlbH1cbiAgICAgICAgICAgICAgICAgICAgPC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInN1bW1hcnktdGV4dFwiPiR7Yy5wbGFpblN1bW1hcnl9PC9zcGFuPlxuICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgYCxcbiAgICAgICAgICAgICAgKVxuICAgICAgICAgICAgICAuam9pbignJyl9XG4gICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY29tcGxldGUtYWN0aW9uc1wiPlxuICAgICAgICAgICAgJHtcbiAgICAgICAgICAgICAgbmV4dERvY1xuICAgICAgICAgICAgICAgID8gYDxidXR0b24gY2xhc3M9XCJidG4tcHJpbWFyeVwiIGlkPVwiYnRuLW5leHQtY2FzZVwiIGRhdGEtbmV4dC1jYXNlPVwiJHtuZXh0RG9jLmlkfVwiIHR5cGU9XCJidXR0b25cIj5cbiAgICAgICAgICAgICAgICAgICAgIE9wZW4gJHtuZXh0RG9jLnJvbWFuTnVtZXJhbH06ICR7bmV4dERvYy50aXRsZX0gJnJhcnI7XG4gICAgICAgICAgICAgICAgICAgPC9idXR0b24+YFxuICAgICAgICAgICAgICAgIDogJydcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tc2Vjb25kYXJ5XCIgaWQ9XCJidG4tcmV2aWV3LWFyY2hpdmVcIiB0eXBlPVwiYnV0dG9uXCI+XG4gICAgICAgICAgICAgIEJyb3dzZSBBcmNoaXZlIEZvbGlvcyAoJHt0aGlzLmdldENvbXBsZXRlZENhc2VDb3VudCgpfS8ke0NJVklDX0RPQ1VNRU5UUy5sZW5ndGh9KVxuICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9zZWN0aW9uPlxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckZlZWRiYWNrQmFubmVyKGZiOiBGZWVkYmFja1N0YXRlIHwgbnVsbCk6IHN0cmluZyB7XG4gICAgaWYgKCFmYikgcmV0dXJuICcnO1xuICAgIHJldHVybiBgXG4gICAgICA8ZGl2IGNsYXNzPVwiZmVlZGJhY2stYmFubmVyIGlzLSR7ZmIudG9uZX1cIiByb2xlPVwic3RhdHVzXCIgYXJpYS1saXZlPVwicG9saXRlXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJmZWVkYmFjay10aXRsZVwiPiR7ZmIudGl0bGV9PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJmZWVkYmFjay1ib2R5XCI+JHtmYi5ib2R5fTwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQXJjaGl2ZU1vZGFsKCk6IHN0cmluZyB7XG4gICAgY29uc3QgY2FyZHMgPSBDSVZJQ19ET0NVTUVOVFMubWFwKChkb2MpID0+IHtcbiAgICAgIGNvbnN0IHByb2cgPSB0aGlzLmdldFByb2dyZXNzKGRvYy5pZCk7XG4gICAgICBjb25zdCBpc0N1cnJlbnQgPSBkb2MuaWQgPT09IHRoaXMuc2F2ZURhdGEuYWN0aXZlQ2FzZUlkO1xuICAgICAgY29uc3QgZGVjb2RlZCA9IHByb2cuZGVjb2RlZENsYXVzZUlkcy5sZW5ndGg7XG4gICAgICBjb25zdCB0b3RhbCA9IGRvYy5jbGF1c2VzLmxlbmd0aDtcblxuICAgICAgcmV0dXJuIGBcbiAgICAgICAgPGJ1dHRvblxuICAgICAgICAgIHR5cGU9XCJidXR0b25cIlxuICAgICAgICAgIGNsYXNzPVwiZm9saW8tY2FyZCAke2lzQ3VycmVudCA/ICdpcy1jdXJyZW50JyA6ICcnfSAke3Byb2cuY29tcGxldGVkID8gJ2lzLWNvbXBsZXRlJyA6ICcnfVwiXG4gICAgICAgICAgZGF0YS1vcGVuLWNhc2U9XCIke2RvYy5pZH1cIlxuICAgICAgICA+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImZvbGlvLXRodW1iLXdyYXBcIj5cbiAgICAgICAgICAgIDxpbWcgY2xhc3M9XCJmb2xpby10aHVtYlwiIHNyYz1cImFzc2V0cy9zcHJpdGVzL3Byb3BfZG9zc2llcl9mb2xpby5wbmdcIiBhbHQ9XCJcIiAvPlxuICAgICAgICAgICAgJHtcbiAgICAgICAgICAgICAgcHJvZy5jb21wbGV0ZWRcbiAgICAgICAgICAgICAgICA/IGA8aW1nIGNsYXNzPVwiZm9saW8tc2VhbC1vdmVybGF5XCIgc3JjPVwiYXNzZXRzL3Nwcml0ZXMvcHJvcF93YXhfc2VhbC5wbmdcIiBhbHQ9XCJTZWFsZWRcIiAvPmBcbiAgICAgICAgICAgICAgICA6ICcnXG4gICAgICAgICAgICB9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImZvbGlvLW1ldGFcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJmb2xpby1raWNrZXJcIj4ke2RvYy5yb21hbk51bWVyYWx9IFx1MDBCNyAke2RvYy5hcmNoaXZlQ29kZX08L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJmb2xpby10aXRsZVwiPiR7ZG9jLnRpdGxlfTwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImZvbGlvLXN1YlwiPiR7ZG9jLmVyYUxhYmVsfTwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImZvbGlvLXN0YXR1c1wiPlxuICAgICAgICAgICAgICAke1xuICAgICAgICAgICAgICAgIHByb2cuY29tcGxldGVkXG4gICAgICAgICAgICAgICAgICA/ICc8c3BhbiBjbGFzcz1cInN0YXR1cy1zZWFsZWRcIj5TZWFsZWQgJmFtcDsgVmVyaWZpZWQ8L3NwYW4+J1xuICAgICAgICAgICAgICAgICAgOiBgPHNwYW4+JHtkZWNvZGVkfS8ke3RvdGFsfSBDbGF1c2VzIERlY29kZWQ8L3NwYW4+YFxuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9idXR0b24+XG4gICAgICBgO1xuICAgIH0pLmpvaW4oJycpO1xuXG4gICAgcmV0dXJuIGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWNrZHJvcFwiIGlkPVwibW9kYWwtYmFja2Ryb3BcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLXNoZWV0IG1vZGFsLXdpZGVcIiByb2xlPVwiZGlhbG9nXCIgYXJpYS1sYWJlbD1cIkNpdmljIEFyY2hpdmUgSW5kZXhcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyXCI+XG4gICAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2lkZWJhci1raWNrZXJcIj5DSVZJQyBBUkNISVZFIElOREVYPC9kaXY+XG4gICAgICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+U2VsZWN0IGEgSGlzdG9yaWNhbCBEb2N1bWVudCBGb2xpbzwvaDI+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJpY29uLWJ0blwiIGlkPVwiYnRuLWNsb3NlLW1vZGFsXCIgdHlwZT1cImJ1dHRvblwiPkNsb3NlPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImZvbGlvLWdyaWRcIj4ke2NhcmRzfTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckd1aWRlTW9kYWwoKTogc3RyaW5nIHtcbiAgICBjb25zdCBwYXJ0c0h0bWwgPSBQQVJUX09SREVSLm1hcCgoa2V5KSA9PiB7XG4gICAgICBjb25zdCBtZXRhID0gRlVOQ1RJT05BTF9QQVJUX01FVEFba2V5XTtcbiAgICAgIHJldHVybiBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJndWlkZS1wYXJ0LXJvd1wiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY2xhdXNlLXBhcnQtdGFnXCIgc3R5bGU9XCItLXRhZy1jb2xvcjoke21ldGEuY29sb3J9XCI+JHttZXRhLmxhYmVsfTwvc3Bhbj5cbiAgICAgICAgICA8c3Bhbj4ke21ldGEuZGVzY3JpcHRpb259PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgfSkuam9pbignJyk7XG5cbiAgICByZXR1cm4gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJhY2tkcm9wXCIgaWQ9XCJtb2RhbC1iYWNrZHJvcFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtc2hlZXRcIiByb2xlPVwiZGlhbG9nXCIgYXJpYS1sYWJlbD1cIkhvdyB0byBEZWNvZGUgQ2l2aWMgRG9jdW1lbnRzXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWhlYWRlclwiPlxuICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNpZGViYXIta2lja2VyXCI+QVJDSElWSVNUIEZJRUxEIEdVSURFPC9kaXY+XG4gICAgICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+SG93IHRvIERlY29kZSBDaXZpYyBEb2N1bWVudHM8L2gyPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiaWNvbi1idG5cIiBpZD1cImJ0bi1jbG9zZS1tb2RhbFwiIHR5cGU9XCJidXR0b25cIj5DbG9zZTwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJndWlkZS1ib2R5XCI+XG4gICAgICAgICAgICA8cCBjbGFzcz1cImd1aWRlLWludHJvXCI+XG4gICAgICAgICAgICAgIFdvcmsgdGhyb3VnaCBlYWNoIGhpc3RvcmljYWwgZG9jdW1lbnQgYXQgeW91ciBvd24gdW5odXJyaWVkIHBhY2VcdTIwMTR0aGVyZSBhcmUgbm8gdGltZXJzIG9yIHBlbmFsdGllcy5cbiAgICAgICAgICAgIDwvcD5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJndWlkZS1zdGVwc1wiPlxuICAgICAgICAgICAgICA8ZGl2PjxzdHJvbmc+MS4gVW5wYWNrIENsYXVzZXM6PC9zdHJvbmc+IFJlYWQgdGhlIGhpZ2hsaWdodGVkIGFyY2hhaWMgY2xhdXNlIG9uIHRoZSBwYXJjaG1lbnQsIGNsYXNzaWZ5IGl0cyBmdW5jdGlvbmFsIHBhcnQsIGFuZCBtYXRjaCBpdHMgcGxhaW4tRW5nbGlzaCBtZWFuaW5nLjwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2PjxzdHJvbmc+Mi4gVHJhY2UgQ2hlY2tzICZhbXA7IEJhbGFuY2VzOjwvc3Ryb25nPiBDb25uZWN0IGdvdmVybmluZyBjbGF1c2VzIHRvIHRoZSBpbnN0aXR1dGlvbmFsIG92ZXJzaWdodCBtZWNoYW5pc20gdGhhdCBiYWxhbmNlcyB0aGVtLjwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2PjxzdHJvbmc+My4gQXBwbHkgUHJlY2VkZW50Ojwvc3Ryb25nPiBSZWFkIGEgZ3JvdW5kZWQgcmVhbC13b3JsZCBjaXZpYyBzY2VuYXJpbyBhbmQgY2xpY2sgdGhlIGV4YWN0IGdvdmVybmluZyBjbGF1c2Ugb24gdGhlIHBhcmNobWVudC48L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImd1aWRlLXNlY3Rpb24taGVhZGluZ1wiPkZvdXIgRnVuY3Rpb25hbCBQYXJ0czwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImd1aWRlLXBhcnRzXCI+JHtwYXJ0c0h0bWx9PC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgYmluZFRpdGxlRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMucm9vdFxuICAgICAgLnF1ZXJ5U2VsZWN0b3IoJyNidG4tc3RhcnQtYXJjaGl2ZScpXG4gICAgICA/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zdGFydEZyb21UaXRsZSgpKTtcblxuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLXRpdGxlLWd1aWRlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdm9pZCBhcmNoaXZlQXVkaW8uZW5zdXJlVW5sb2NrZWRBbmRQbGF5aW5nKCk7XG4gICAgICBhcmNoaXZlQXVkaW8ucGxheVNmeCgnc2VsZWN0Jyk7XG4gICAgICB0aGlzLnNob3dHdWlkZU1vZGFsID0gdHJ1ZTtcbiAgICAgIHRoaXMucmVuZGVyKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJpbmRNb2RhbENsb3NlKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRNb2RhbENsb3NlKCk6IHZvaWQge1xuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLWNsb3NlLW1vZGFsJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgYXJjaGl2ZUF1ZGlvLnBsYXlTZngoJ3NlbGVjdCcpO1xuICAgICAgdGhpcy5zaG93QXJjaGl2ZU1vZGFsID0gZmFsc2U7XG4gICAgICB0aGlzLnNob3dHdWlkZU1vZGFsID0gZmFsc2U7XG4gICAgICB0aGlzLnJlbmRlcigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNtb2RhbC1iYWNrZHJvcCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBpZiAoZS50YXJnZXQgPT09IGUuY3VycmVudFRhcmdldCkge1xuICAgICAgICBhcmNoaXZlQXVkaW8ucGxheVNmeCgnc2VsZWN0Jyk7XG4gICAgICAgIHRoaXMuc2hvd0FyY2hpdmVNb2RhbCA9IGZhbHNlO1xuICAgICAgICB0aGlzLnNob3dHdWlkZU1vZGFsID0gZmFsc2U7XG4gICAgICAgIHRoaXMucmVuZGVyKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLW9wZW4tY2FzZV0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgaWQgPSBidG4uZGF0YXNldC5vcGVuQ2FzZTtcbiAgICAgICAgaWYgKGlkKSB0aGlzLm9wZW5DYXNlKGlkKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRGVza0V2ZW50cyhkb2M6IENpdmljRG9jdW1lbnQsIHByb2c6IENhc2VQcm9ncmVzcyk6IHZvaWQge1xuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLW9wZW4tYXJjaGl2ZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHZvaWQgYXJjaGl2ZUF1ZGlvLmVuc3VyZVVubG9ja2VkQW5kUGxheWluZygpO1xuICAgICAgYXJjaGl2ZUF1ZGlvLnBsYXlTZngoJ3BhcGVyX3R1cm4nKTtcbiAgICAgIHRoaXMuc2hvd0FyY2hpdmVNb2RhbCA9IHRydWU7XG4gICAgICB0aGlzLnJlbmRlcigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tZ3VpZGUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB2b2lkIGFyY2hpdmVBdWRpby5lbnN1cmVVbmxvY2tlZEFuZFBsYXlpbmcoKTtcbiAgICAgIGFyY2hpdmVBdWRpby5wbGF5U2Z4KCdzZWxlY3QnKTtcbiAgICAgIHRoaXMuc2hvd0d1aWRlTW9kYWwgPSB0cnVlO1xuICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICB9KTtcblxuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLW11dGUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBhcmNoaXZlQXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICB9KTtcblxuICAgIC8vIFBoYXNlIG5hdmlnYXRpb24gcGlsbHNcbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLXBoYXNlXScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBwaGFzZSA9IGJ0bi5kYXRhc2V0LnBoYXNlIGFzIEdhbWVQaGFzZTtcbiAgICAgICAgaWYgKCFwaGFzZSB8fCBidG4uZGlzYWJsZWQpIHJldHVybjtcbiAgICAgICAgYXJjaGl2ZUF1ZGlvLnBsYXlTZngoJ3BhcGVyX3R1cm4nKTtcbiAgICAgICAgdGhpcy5hY3RpdmVQaGFzZSA9IHBoYXNlO1xuICAgICAgICB0aGlzLmZlZWRiYWNrID0gbnVsbDtcbiAgICAgICAgdGhpcy5zZWxlY3RlZENoZWNrQ2xhdXNlSWQgPSBudWxsO1xuICAgICAgICBpZiAocGhhc2UgPT09ICdzY2VuYXJpb3MnKSB7XG4gICAgICAgICAgdGhpcy5hY3RpdmVTY2VuYXJpb0luZGV4ID0gdGhpcy5maW5kRmlyc3RVbnNvbHZlZFNjZW5hcmlvSW5kZXgoZG9jKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLm9uU3RhdGVDaGFuZ2VkKCk7XG4gICAgICAgIHRoaXMucmVuZGVyKCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIENsYXVzZSBjbGlja3Mgb24gcGFyY2htZW50XG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1jbGF1c2UtaWRdJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGNsYXVzZUlkID0gYnRuLmRhdGFzZXQuY2xhdXNlSWQ7XG4gICAgICAgIGlmICghY2xhdXNlSWQpIHJldHVybjtcbiAgICAgICAgaWYgKHRoaXMuYWN0aXZlUGhhc2UgPT09ICd1bnBhY2snKSB7XG4gICAgICAgICAgYXJjaGl2ZUF1ZGlvLnBsYXlTZngoJ3NlbGVjdCcpO1xuICAgICAgICAgIHRoaXMuYWN0aXZlQ2xhdXNlSWQgPSBjbGF1c2VJZDtcbiAgICAgICAgICB0aGlzLnNlbGVjdGVkUGFydCA9IG51bGw7XG4gICAgICAgICAgdGhpcy5zZWxlY3RlZE9wdGlvbklkID0gbnVsbDtcbiAgICAgICAgICB0aGlzLmZlZWRiYWNrID0gbnVsbDtcbiAgICAgICAgICB0aGlzLnJlbmRlcigpO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMuYWN0aXZlUGhhc2UgPT09ICdzY2VuYXJpb3MnKSB7XG4gICAgICAgICAgdGhpcy5oYW5kbGVTY2VuYXJpb0NsYXVzZVBpY2soZG9jLCBwcm9nLCBjbGF1c2VJZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gVW5wYWNrIHBoYXNlIGNvbnRyb2xzXG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1wYXJ0XScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBpZiAoYnRuLmRpc2FibGVkKSByZXR1cm47XG4gICAgICAgIGFyY2hpdmVBdWRpby5wbGF5U2Z4KCdzZWxlY3QnKTtcbiAgICAgICAgdGhpcy5zZWxlY3RlZFBhcnQgPSBidG4uZGF0YXNldC5wYXJ0IGFzIEZ1bmN0aW9uYWxQYXJ0O1xuICAgICAgICB0aGlzLmZlZWRiYWNrID0gbnVsbDtcbiAgICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1vcHRpb24taWRdJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGlmIChidG4uZGlzYWJsZWQpIHJldHVybjtcbiAgICAgICAgYXJjaGl2ZUF1ZGlvLnBsYXlTZngoJ3NlbGVjdCcpO1xuICAgICAgICB0aGlzLnNlbGVjdGVkT3B0aW9uSWQgPSBidG4uZGF0YXNldC5vcHRpb25JZCA/PyBudWxsO1xuICAgICAgICB0aGlzLmZlZWRiYWNrID0gbnVsbDtcbiAgICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tdmVyaWZ5LWNsYXVzZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuaGFuZGxlVmVyaWZ5Q2xhdXNlKGRvYywgcHJvZyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2J0bi1uZXh0LWNsYXVzZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGFyY2hpdmVBdWRpby5wbGF5U2Z4KCdwYXBlcl90dXJuJyk7XG4gICAgICB0aGlzLmFjdGl2ZUNsYXVzZUlkID0gdGhpcy5maW5kRmlyc3RVbmRlY29kZWRDbGF1c2VJZChkb2MpO1xuICAgICAgdGhpcy5zZWxlY3RlZFBhcnQgPSBudWxsO1xuICAgICAgdGhpcy5zZWxlY3RlZE9wdGlvbklkID0gbnVsbDtcbiAgICAgIHRoaXMuZmVlZGJhY2sgPSBudWxsO1xuICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICB9KTtcblxuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLWdvdG8tY2hlY2tzJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgYXJjaGl2ZUF1ZGlvLnBsYXlTZngoJ3BhcGVyX3R1cm4nKTtcbiAgICAgIHRoaXMuYWN0aXZlUGhhc2UgPSAnY2hlY2tzJztcbiAgICAgIHRoaXMuZmVlZGJhY2sgPSBudWxsO1xuICAgICAgdGhpcy5zZWxlY3RlZENoZWNrQ2xhdXNlSWQgPSBudWxsO1xuICAgICAgdGhpcy5vblN0YXRlQ2hhbmdlZCgpO1xuICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICB9KTtcblxuICAgIC8vIENoZWNrcyAmIEJhbGFuY2VzIGNvbnRyb2xzXG4gICAgdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1jaGVjay1jbGF1c2VdJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGlkID0gYnRuLmRhdGFzZXQuY2hlY2tDbGF1c2U7XG4gICAgICAgIGlmICghaWQgfHwgYnRuLmRpc2FibGVkKSByZXR1cm47XG4gICAgICAgIGFyY2hpdmVBdWRpby5wbGF5U2Z4KCdzZWxlY3QnKTtcbiAgICAgICAgdGhpcy5zZWxlY3RlZENoZWNrQ2xhdXNlSWQgPSBpZDtcbiAgICAgICAgdGhpcy5mZWVkYmFjayA9IG51bGw7XG4gICAgICAgIHRoaXMucmVuZGVyKCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtY2hlY2stb3ZlcnNpZ2h0XScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBvdmVyc2lnaHRJZCA9IGJ0bi5kYXRhc2V0LmNoZWNrT3ZlcnNpZ2h0O1xuICAgICAgICBpZiAoIW92ZXJzaWdodElkIHx8IGJ0bi5kaXNhYmxlZCkgcmV0dXJuO1xuICAgICAgICB0aGlzLmhhbmRsZU92ZXJzaWdodFBpY2soZG9jLCBwcm9nLCBvdmVyc2lnaHRJZCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLWdvdG8tc2NlbmFyaW9zJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgYXJjaGl2ZUF1ZGlvLnBsYXlTZngoJ3BhcGVyX3R1cm4nKTtcbiAgICAgIHRoaXMuYWN0aXZlUGhhc2UgPSAnc2NlbmFyaW9zJztcbiAgICAgIHRoaXMuYWN0aXZlU2NlbmFyaW9JbmRleCA9IHRoaXMuZmluZEZpcnN0VW5zb2x2ZWRTY2VuYXJpb0luZGV4KGRvYyk7XG4gICAgICB0aGlzLmZlZWRiYWNrID0gbnVsbDtcbiAgICAgIHRoaXMub25TdGF0ZUNoYW5nZWQoKTtcbiAgICAgIHRoaXMucmVuZGVyKCk7XG4gICAgfSk7XG5cbiAgICAvLyBTY2VuYXJpb3MgY29udHJvbHNcbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2J0bi1uZXh0LXNjZW5hcmlvJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgYXJjaGl2ZUF1ZGlvLnBsYXlTZngoJ3BhcGVyX3R1cm4nKTtcbiAgICAgIHRoaXMuYWN0aXZlU2NlbmFyaW9JbmRleCA9IHRoaXMuZmluZEZpcnN0VW5zb2x2ZWRTY2VuYXJpb0luZGV4KGRvYyk7XG4gICAgICB0aGlzLmZlZWRiYWNrID0gbnVsbDtcbiAgICAgIHRoaXMucmVuZGVyKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2J0bi1zZWFsLWNhc2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBwcm9nLmNvbXBsZXRlZCA9IHRydWU7XG4gICAgICB0aGlzLmFjdGl2ZVBoYXNlID0gJ2NvbXBsZXRlJztcbiAgICAgIHRoaXMuZmVlZGJhY2sgPSBudWxsO1xuICAgICAgYXJjaGl2ZUF1ZGlvLnBsYXlTZngoJ2Nhc2Vfc2VhbGVkJywgeyB2b2x1bWU6IDAuNzIgfSk7XG4gICAgICBkZXNrRXZlbnRzLmVtaXQoJ2Rlc2s6Y2FzZS1zZWFsZWQnKTtcbiAgICAgIHRoaXMuc2F2ZUFuZE5vdGlmeSgpO1xuICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICB9KTtcblxuICAgIC8vIENvbXBsZXRlIHNjcmVlbiBjb250cm9sc1xuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yPEhUTUxCdXR0b25FbGVtZW50PignI2J0bi1uZXh0LWNhc2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgY29uc3QgbmV4dElkID0gKGUuY3VycmVudFRhcmdldCBhcyBIVE1MQnV0dG9uRWxlbWVudCkuZGF0YXNldC5uZXh0Q2FzZTtcbiAgICAgIGlmIChuZXh0SWQpIHRoaXMub3BlbkNhc2UobmV4dElkKTtcbiAgICB9KTtcblxuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLXJldmlldy1hcmNoaXZlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgYXJjaGl2ZUF1ZGlvLnBsYXlTZngoJ3BhcGVyX3R1cm4nKTtcbiAgICAgIHRoaXMuc2hvd0FyY2hpdmVNb2RhbCA9IHRydWU7XG4gICAgICB0aGlzLnJlbmRlcigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5iaW5kTW9kYWxDbG9zZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVWZXJpZnlDbGF1c2UoZG9jOiBDaXZpY0RvY3VtZW50LCBwcm9nOiBDYXNlUHJvZ3Jlc3MpOiB2b2lkIHtcbiAgICBjb25zdCBjbGF1c2UgPSBkb2MuY2xhdXNlcy5maW5kKChjKSA9PiBjLmlkID09PSB0aGlzLmFjdGl2ZUNsYXVzZUlkKTtcbiAgICBpZiAoIWNsYXVzZSB8fCAhdGhpcy5zZWxlY3RlZFBhcnQgfHwgIXRoaXMuc2VsZWN0ZWRPcHRpb25JZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgY2hvc2VuT3B0aW9uID0gY2xhdXNlLm9wdGlvbnMuZmluZCgobykgPT4gby5pZCA9PT0gdGhpcy5zZWxlY3RlZE9wdGlvbklkKTtcbiAgICBpZiAoIWNob3Nlbk9wdGlvbikgcmV0dXJuO1xuXG4gICAgY29uc3QgcGFydFJpZ2h0ID0gdGhpcy5zZWxlY3RlZFBhcnQgPT09IGNsYXVzZS5wYXJ0O1xuICAgIGNvbnN0IG9wdGlvblJpZ2h0ID0gY2hvc2VuT3B0aW9uLmlzQ29ycmVjdDtcblxuICAgIGlmIChwYXJ0UmlnaHQgJiYgb3B0aW9uUmlnaHQpIHtcbiAgICAgIGlmICghcHJvZy5kZWNvZGVkQ2xhdXNlSWRzLmluY2x1ZGVzKGNsYXVzZS5pZCkpIHtcbiAgICAgICAgcHJvZy5kZWNvZGVkQ2xhdXNlSWRzLnB1c2goY2xhdXNlLmlkKTtcbiAgICAgICAgdGhpcy5zYXZlRGF0YS5zY29yZSArPSAzMDtcbiAgICAgIH1cbiAgICAgIHRoaXMuZmVlZGJhY2sgPSB7XG4gICAgICAgIHRvbmU6ICdzdWNjZXNzJyxcbiAgICAgICAgdGl0bGU6IGBTdGFtcGVkIFx1MDBCNyAke0ZVTkNUSU9OQUxfUEFSVF9NRVRBW2NsYXVzZS5wYXJ0XS5sYWJlbH1gLFxuICAgICAgICBib2R5OiBjbGF1c2UuZXhwbGFuYXRpb24sXG4gICAgICB9O1xuICAgICAgYXJjaGl2ZUF1ZGlvLnBsYXlTZngoJ3F1aWxsX2NoaW1lJyk7XG4gICAgICBhcmNoaXZlQXVkaW8ucGxheVNmeCgnc3RhbXBfdGh1ZCcsIHsgdm9sdW1lOiAwLjQ1IH0pO1xuICAgICAgZGVza0V2ZW50cy5lbWl0KCdkZXNrOnN0YW1wJywgeyB4Tm9ybTogMC4zNCwgeU5vcm06IDAuNSB9KTtcbiAgICAgIHRoaXMuc2F2ZUFuZE5vdGlmeSgpO1xuICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBhcmNoaXZlQXVkaW8ucGxheVNmeCgncmV0cnknKTtcbiAgICBpZiAoIXBhcnRSaWdodCAmJiAhb3B0aW9uUmlnaHQpIHtcbiAgICAgIHRoaXMuZmVlZGJhY2sgPSB7XG4gICAgICAgIHRvbmU6ICdoaW50JyxcbiAgICAgICAgdGl0bGU6ICdSZS1leGFtaW5lIEJvdGggdGhlIFBhcnQgJiBNZWFuaW5nJyxcbiAgICAgICAgYm9keTogYCR7Y2hvc2VuT3B0aW9uLmhpbnR9IEFsc28gY29uc2lkZXIgd2hldGhlciB0aGUgY2xhdXNlIHN0YXRlcyBhIGJyb2FkIHB1cnBvc2UsIG5hbWVzIGEgZ3JpZXZhbmNlL3ByaW5jaXBsZSwgZ3JhbnRzIGFuIGF1dGhvcml0eSwgb3IgcmVzdHJpY3RzIHBvd2VyLmAsXG4gICAgICB9O1xuICAgIH0gZWxzZSBpZiAoIXBhcnRSaWdodCkge1xuICAgICAgY29uc3Qgc2VsZWN0ZWRMYWJlbCA9IEZVTkNUSU9OQUxfUEFSVF9NRVRBW3RoaXMuc2VsZWN0ZWRQYXJ0XS5sYWJlbDtcbiAgICAgIHRoaXMuZmVlZGJhY2sgPSB7XG4gICAgICAgIHRvbmU6ICdoaW50JyxcbiAgICAgICAgdGl0bGU6IGBQbGFpbi1FbmdsaXNoIE1lYW5pbmcgRml0cyBcdTIwMTQgQ2hlY2sgdGhlIEZ1bmN0aW9uYWwgUGFydGAsXG4gICAgICAgIGJvZHk6IGBZb3VyIHRyYW5zbGF0aW9uIGlzIGFjY3VyYXRlLCBidXQgdGhpcyBjbGF1c2UgaXMgbm90IFwiJHtzZWxlY3RlZExhYmVsfVwiLiBMb29rIGNsb3NlbHkgYXQgdGhlIHVuZGVybGluZWQgcGhyYXNlIFwiJHtjbGF1c2Uua2V5UGhyYXNlfVwiIHRvIHNlZSB3aGF0IHN0cnVjdHVyYWwgcm9sZSBpdCBwbGF5cy5gLFxuICAgICAgfTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5mZWVkYmFjayA9IHtcbiAgICAgICAgdG9uZTogJ2hpbnQnLFxuICAgICAgICB0aXRsZTogYEZ1bmN0aW9uYWwgUGFydCBDb3JyZWN0IFx1MjAxNCBSZWZpbmUgdGhlIFRyYW5zbGF0aW9uYCxcbiAgICAgICAgYm9keTogY2hvc2VuT3B0aW9uLmhpbnQsXG4gICAgICB9O1xuICAgIH1cbiAgICB0aGlzLnJlbmRlcigpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVPdmVyc2lnaHRQaWNrKFxuICAgIGRvYzogQ2l2aWNEb2N1bWVudCxcbiAgICBwcm9nOiBDYXNlUHJvZ3Jlc3MsXG4gICAgb3ZlcnNpZ2h0SWQ6IHN0cmluZyxcbiAgKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNlbGVjdGVkQ2hlY2tDbGF1c2VJZCkge1xuICAgICAgYXJjaGl2ZUF1ZGlvLnBsYXlTZngoJ3NlbGVjdCcpO1xuICAgICAgdGhpcy5mZWVkYmFjayA9IHtcbiAgICAgICAgdG9uZTogJ2hpbnQnLFxuICAgICAgICB0aXRsZTogJ0Nob29zZSBhIENsYXVzZSBGaXJzdCcsXG4gICAgICAgIGJvZHk6ICdTZWxlY3Qgb25lIG9mIHRoZSBHb3Zlcm5pbmcgQ2xhdXNlIG5vZGVzIG9uIHRoZSBsZWZ0LCB0aGVuIGNsaWNrIHRoZSBJbnN0aXR1dGlvbmFsIENoZWNrIG9uIHRoZSByaWdodCB0aGF0IGJhbGFuY2VzIGl0LicsXG4gICAgICB9O1xuICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBwYWlyID0gZG9jLmNoZWNrcy5maW5kKChjKSA9PiBjLmlkID09PSB0aGlzLnNlbGVjdGVkQ2hlY2tDbGF1c2VJZCk7XG4gICAgaWYgKCFwYWlyKSByZXR1cm47XG5cbiAgICBpZiAocGFpci5vdmVyc2lnaHRJZCA9PT0gb3ZlcnNpZ2h0SWQpIHtcbiAgICAgIGlmICghcHJvZy5tYXRjaGVkQ2hlY2tJZHMuaW5jbHVkZXMocGFpci5pZCkpIHtcbiAgICAgICAgcHJvZy5tYXRjaGVkQ2hlY2tJZHMucHVzaChwYWlyLmlkKTtcbiAgICAgICAgdGhpcy5zYXZlRGF0YS5zY29yZSArPSAzNTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc2VsZWN0ZWRDaGVja0NsYXVzZUlkID0gbnVsbDtcbiAgICAgIHRoaXMuZmVlZGJhY2sgPSB7XG4gICAgICAgIHRvbmU6ICdzdWNjZXNzJyxcbiAgICAgICAgdGl0bGU6IGBDaGVjayBWZXJpZmllZCBcdTAwQjcgJHtwYWlyLm92ZXJzaWdodFRpdGxlfWAsXG4gICAgICAgIGJvZHk6IHBhaXIuZXhwbGFuYXRpb24sXG4gICAgICB9O1xuICAgICAgYXJjaGl2ZUF1ZGlvLnBsYXlTZngoJ3F1aWxsX2NoaW1lJyk7XG4gICAgICBkZXNrRXZlbnRzLmVtaXQoJ2Rlc2s6c2hpbW1lcicsIHsgeE5vcm06IDAuNSwgeU5vcm06IDAuNSwgY29sb3I6IDB4ZTJiYzcwIH0pO1xuICAgICAgdGhpcy5zYXZlQW5kTm90aWZ5KCk7XG4gICAgICB0aGlzLnJlbmRlcigpO1xuICAgIH0gZWxzZSB7XG4gICAgICBhcmNoaXZlQXVkaW8ucGxheVNmeCgncmV0cnknKTtcbiAgICAgIHRoaXMuZmVlZGJhY2sgPSB7XG4gICAgICAgIHRvbmU6ICdoaW50JyxcbiAgICAgICAgdGl0bGU6ICdOb3QgVGhhdCBJbnN0aXR1dGlvbmFsIEJhbGFuY2UnLFxuICAgICAgICBib2R5OiBgVGhpbmsgYWJvdXQgd2hpY2ggYm9keSBvciBzYWZlZ3VhcmQgZGlyZWN0bHkgcmVzdHJhaW5zIG9yIGVuZm9yY2VzOiBcIiR7cGFpci5jbGF1c2VTdW1tYXJ5fVwiYCxcbiAgICAgIH07XG4gICAgICB0aGlzLnJlbmRlcigpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlU2NlbmFyaW9DbGF1c2VQaWNrKFxuICAgIGRvYzogQ2l2aWNEb2N1bWVudCxcbiAgICBwcm9nOiBDYXNlUHJvZ3Jlc3MsXG4gICAgY2xhdXNlSWQ6IHN0cmluZyxcbiAgKTogdm9pZCB7XG4gICAgY29uc3Qgc2NlbmFyaW8gPSBkb2Muc2NlbmFyaW9zW3RoaXMuYWN0aXZlU2NlbmFyaW9JbmRleF07XG4gICAgaWYgKCFzY2VuYXJpbykgcmV0dXJuO1xuXG4gICAgaWYgKHByb2cuc29sdmVkU2NlbmFyaW9JZHMuaW5jbHVkZXMoc2NlbmFyaW8uaWQpKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKGNsYXVzZUlkID09PSBzY2VuYXJpby5nb3Zlcm5pbmdDbGF1c2VJZCkge1xuICAgICAgcHJvZy5zb2x2ZWRTY2VuYXJpb0lkcy5wdXNoKHNjZW5hcmlvLmlkKTtcbiAgICAgIHRoaXMuc2F2ZURhdGEuc2NvcmUgKz0gNDA7XG4gICAgICB0aGlzLmZlZWRiYWNrID0ge1xuICAgICAgICB0b25lOiAnc3VjY2VzcycsXG4gICAgICAgIHRpdGxlOiAnUHJlY2VkZW50IEVzdGFibGlzaGVkJyxcbiAgICAgICAgYm9keTogc2NlbmFyaW8ucnVsaW5nRXhwbGFuYXRpb24sXG4gICAgICB9O1xuICAgICAgYXJjaGl2ZUF1ZGlvLnBsYXlTZngoJ3F1aWxsX2NoaW1lJyk7XG4gICAgICBhcmNoaXZlQXVkaW8ucGxheVNmeCgnc3RhbXBfdGh1ZCcsIHsgdm9sdW1lOiAwLjQ4IH0pO1xuICAgICAgZGVza0V2ZW50cy5lbWl0KCdkZXNrOnN0YW1wJywgeyB4Tm9ybTogMC4zNSwgeU5vcm06IDAuNTIgfSk7XG4gICAgICB0aGlzLnNhdmVBbmROb3RpZnkoKTtcbiAgICAgIHRoaXMucmVuZGVyKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGFyY2hpdmVBdWRpby5wbGF5U2Z4KCdyZXRyeScpO1xuICAgICAgdGhpcy5mZWVkYmFjayA9IHtcbiAgICAgICAgdG9uZTogJ2hpbnQnLFxuICAgICAgICB0aXRsZTogJ0RpZmZlcmVudCBDbGF1c2UgQXBwbGllcyBIZXJlJyxcbiAgICAgICAgYm9keTogc2NlbmFyaW8ud3JvbmdIaW50LFxuICAgICAgfTtcbiAgICAgIHRoaXMucmVuZGVyKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q2hlY2tUaHJlYWRzKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YWdlID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3I8SFRNTEVsZW1lbnQ+KCcjY2hlY2tzLXN0YWdlJyk7XG4gICAgY29uc3Qgc3ZnID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3I8U1ZHU1ZHRWxlbWVudD4oJyNjaGVja3Mtc3ZnJyk7XG4gICAgaWYgKCFzdGFnZSB8fCAhc3ZnKSByZXR1cm47XG5cbiAgICBjb25zdCBkb2MgPSB0aGlzLmdldEFjdGl2ZURvY3VtZW50KCk7XG4gICAgY29uc3QgcHJvZyA9IHRoaXMuZ2V0UHJvZ3Jlc3MoZG9jLmlkKTtcbiAgICBjb25zdCBzdGFnZVJlY3QgPSBzdGFnZS5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcblxuICAgIHN2Zy5zZXRBdHRyaWJ1dGUoJ3dpZHRoJywgYCR7c3RhZ2VSZWN0LndpZHRofWApO1xuICAgIHN2Zy5zZXRBdHRyaWJ1dGUoJ2hlaWdodCcsIGAke3N0YWdlUmVjdC5oZWlnaHR9YCk7XG4gICAgc3ZnLnNldEF0dHJpYnV0ZSgndmlld0JveCcsIGAwIDAgJHtzdGFnZVJlY3Qud2lkdGh9ICR7c3RhZ2VSZWN0LmhlaWdodH1gKTtcblxuICAgIGNvbnN0IGxpbmVzOiBzdHJpbmdbXSA9IFtdO1xuICAgIGZvciAoY29uc3QgcGFpciBvZiBkb2MuY2hlY2tzKSB7XG4gICAgICBpZiAoIXByb2cubWF0Y2hlZENoZWNrSWRzLmluY2x1ZGVzKHBhaXIuaWQpKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGxlZnRFbCA9IHN0YWdlLnF1ZXJ5U2VsZWN0b3I8SFRNTEVsZW1lbnQ+KFxuICAgICAgICBgW2RhdGEtY2hlY2stY2xhdXNlPVwiJHtwYWlyLmlkfVwiXWAsXG4gICAgICApO1xuICAgICAgY29uc3QgcmlnaHRFbCA9IHN0YWdlLnF1ZXJ5U2VsZWN0b3I8SFRNTEVsZW1lbnQ+KFxuICAgICAgICBgW2RhdGEtY2hlY2stb3ZlcnNpZ2h0PVwiJHtwYWlyLm92ZXJzaWdodElkfVwiXWAsXG4gICAgICApO1xuICAgICAgaWYgKCFsZWZ0RWwgfHwgIXJpZ2h0RWwpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBsciA9IGxlZnRFbC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIGNvbnN0IHJyID0gcmlnaHRFbC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIGNvbnN0IHgxID0gbHIucmlnaHQgLSBzdGFnZVJlY3QubGVmdDtcbiAgICAgIGNvbnN0IHkxID0gbHIudG9wICsgbHIuaGVpZ2h0ICogMC41IC0gc3RhZ2VSZWN0LnRvcDtcbiAgICAgIGNvbnN0IHgyID0gcnIubGVmdCAtIHN0YWdlUmVjdC5sZWZ0O1xuICAgICAgY29uc3QgeTIgPSByci50b3AgKyByci5oZWlnaHQgKiAwLjUgLSBzdGFnZVJlY3QudG9wO1xuICAgICAgY29uc3QgY3ggPSAoeDEgKyB4MikgKiAwLjU7XG5cbiAgICAgIGxpbmVzLnB1c2goXG4gICAgICAgIGA8cGF0aCBkPVwiTSAke3gxfSAke3kxfSBDICR7Y3h9ICR7eTF9LCAke2N4fSAke3kyfSwgJHt4Mn0gJHt5Mn1cIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cInJnYmEoMjE2LDE4MCwxMDYsMC45KVwiIHN0cm9rZS13aWR0aD1cIjMuNVwiIHN0cm9rZS1saW5lY2FwPVwicm91bmRcIiAvPmAsXG4gICAgICApO1xuICAgICAgbGluZXMucHVzaChcbiAgICAgICAgYDxwYXRoIGQ9XCJNICR7eDF9ICR7eTF9IEMgJHtjeH0gJHt5MX0sICR7Y3h9ICR7eTJ9LCAke3gyfSAke3kyfVwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwicmdiYSgxNDgsNDIsNDIsMC44NSlcIiBzdHJva2Utd2lkdGg9XCIxLjVcIiBzdHJva2UtZGFzaGFycmF5PVwiNiA0XCIgLz5gLFxuICAgICAgKTtcbiAgICB9XG5cbiAgICBzdmcuaW5uZXJIVE1MID0gbGluZXMuam9pbignJyk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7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TUFBTTtBQUFBLFlBQ1I7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixXQUFXO0FBQUEsY0FDWCxNQUFNO0FBQUEsWUFDUjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLFdBQVc7QUFBQSxjQUNYLE1BQU07QUFBQSxZQUNSO0FBQUEsVUFDRjtBQUFBLFVBQ0EsYUFDRTtBQUFBLFFBQ0o7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixjQUFjO0FBQUEsVUFDZCxhQUNFO0FBQUEsVUFDRixXQUFXO0FBQUEsVUFDWCxNQUFNO0FBQUEsVUFDTixjQUFjO0FBQUEsVUFDZCxTQUFTO0FBQUEsWUFDUDtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sV0FBVztBQUFBLGNBQ1gsTUFBTTtBQUFBLFlBQ1I7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixXQUFXO0FBQUEsY0FDWCxNQUFNO0FBQUEsWUFDUjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLFdBQVc7QUFBQSxjQUNYLE1BQU07QUFBQSxZQUNSO0FBQUEsVUFDRjtBQUFBLFVBQ0EsYUFDRTtBQUFBLFFBQ0o7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixjQUFjO0FBQUEsVUFDZCxhQUNFO0FBQUEsVUFDRixXQUFXO0FBQUEsVUFDWCxNQUFNO0FBQUEsVUFDTixjQUFjO0FBQUEsVUFDZCxTQUFTO0FBQUEsWUFDUDtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sV0FBVztBQUFBLGNBQ1gsTUFBTTtBQUFBLFlBQ1I7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixXQUFXO0FBQUEsY0FDWCxNQUFNO0FBQUEsWUFDUjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLFdBQVc7QUFBQSxjQUNYLE1BQU07QUFBQSxZQUNSO0FBQUEsVUFDRjtBQUFBLFVBQ0EsYUFDRTtBQUFBLFFBQ0o7QUFBQSxNQUNGO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTjtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osVUFBVTtBQUFBLFVBQ1YsZUFBZTtBQUFBLFVBQ2YsYUFBYTtBQUFBLFVBQ2IsZ0JBQWdCO0FBQUEsVUFDaEIsaUJBQWlCO0FBQUEsVUFDakIsYUFDRTtBQUFBLFFBQ0o7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixVQUFVO0FBQUEsVUFDVixlQUFlO0FBQUEsVUFDZixhQUFhO0FBQUEsVUFDYixnQkFBZ0I7QUFBQSxVQUNoQixpQkFBaUI7QUFBQSxVQUNqQixhQUNFO0FBQUEsUUFDSjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFdBQVc7QUFBQSxRQUNUO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxZQUFZO0FBQUEsVUFDWixXQUNFO0FBQUEsVUFDRixtQkFBbUI7QUFBQSxVQUNuQixtQkFDRTtBQUFBLFVBQ0YsV0FDRTtBQUFBLFFBQ0o7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxZQUFZO0FBQUEsVUFDWixXQUNFO0FBQUEsVUFDRixtQkFBbUI7QUFBQSxVQUNuQixtQkFDRTtBQUFBLFVBQ0YsV0FDRTtBQUFBLFFBQ0o7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLGNBQWM7QUFBQSxNQUNkLE9BQU87QUFBQSxNQUNQLFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxNQUNWLGFBQWE7QUFBQSxNQUNiLFNBQVM7QUFBQSxRQUNQO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixjQUFjO0FBQUEsVUFDZCxhQUNFO0FBQUEsVUFDRixXQUFXO0FBQUEsVUFDWCxNQUFNO0FBQUEsVUFDTixjQUFjO0FBQUEsVUFDZCxTQUFTO0FBQUEsWUFDUDtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sV0FBVztBQUFBLGNBQ1gsTUFBTTtBQUFBLFlBQ1I7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixXQUFXO0FBQUEsY0FDWCxNQUFNO0FBQUEsWUFDUjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLFdBQVc7QUFBQSxjQUNYLE1BQU07QUFBQSxZQUNSO0FBQUEsVUFDRjtBQUFBLFVBQ0EsYUFDRTtBQUFBLFFBQ0o7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixjQUFjO0FBQUEsVUFDZCxhQUNFO0FBQUEsVUFDRixXQUFXO0FBQUEsVUFDWCxNQUFNO0FBQUEsVUFDTixjQUFjO0FBQUEsVUFDZCxTQUFTO0FBQUEsWUFDUDtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sV0FBVztBQUFBLGNBQ1gsTUFBTTtBQUFBLFlBQ1I7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixXQUFXO0FBQUEsY0FDWCxNQUFNO0FBQUEsWUFDUjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLFdBQVc7QUFBQSxjQUNYLE1BQU07QUFBQSxZQUNSO0FBQUEsVUFDRjtBQUFBLFVBQ0EsYUFDRTtBQUFBLFFBQ0o7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixjQUFjO0FBQUEsVUFDZCxhQUNFO0FBQUEsVUFDRixXQUFXO0FBQUEsVUFDWCxNQUFNO0FBQUEsVUFDTixjQUFjO0FBQUEsVUFDZCxTQUFTO0FBQUEsWUFDUDtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sV0FBVztBQUFBLGNBQ1gsTUFBTTtBQUFBLFlBQ1I7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixXQUFXO0FBQUEsY0FDWCxNQUFNO0FBQUEsWUFDUjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLFdBQVc7QUFBQSxjQUNYLE1BQU07QUFBQSxZQUNSO0FBQUEsVUFDRjtBQUFBLFVBQ0EsYUFDRTtBQUFBLFFBQ0o7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixjQUFjO0FBQUEsVUFDZCxhQUNFO0FBQUEsVUFDRixXQUFXO0FBQUEsVUFDWCxNQUFNO0FBQUEsVUFDTixjQUFjO0FBQUEsVUFDZCxTQUFTO0FBQUEsWUFDUDtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sV0FBVztBQUFBLGNBQ1gsTUFBTTtBQUFBLFlBQ1I7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixXQUFXO0FBQUEsY0FDWCxNQUFNO0FBQUEsWUFDUjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLFdBQVc7QUFBQSxjQUNYLE1BQU07QUFBQSxZQUNSO0FBQUEsVUFDRjtBQUFBLFVBQ0EsYUFDRTtBQUFBLFFBQ0o7QUFBQSxNQUNGO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTjtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osVUFBVTtBQUFBLFVBQ1YsZUFBZTtBQUFBLFVBQ2YsYUFBYTtBQUFBLFVBQ2IsZ0JBQWdCO0FBQUEsVUFDaEIsaUJBQWlCO0FBQUEsVUFDakIsYUFDRTtBQUFBLFFBQ0o7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixVQUFVO0FBQUEsVUFDVixlQUFlO0FBQUEsVUFDZixhQUFhO0FBQUEsVUFDYixnQkFBZ0I7QUFBQSxVQUNoQixpQkFBaUI7QUFBQSxVQUNqQixhQUNFO0FBQUEsUUFDSjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLFVBQVU7QUFBQSxVQUNWLGVBQWU7QUFBQSxVQUNmLGFBQWE7QUFBQSxVQUNiLGdCQUFnQjtBQUFBLFVBQ2hCLGlCQUFpQjtBQUFBLFVBQ2pCLGFBQ0U7QUFBQSxRQUNKO0FBQUEsTUFDRjtBQUFBLE1BQ0EsV0FBVztBQUFBLFFBQ1Q7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLFlBQVk7QUFBQSxVQUNaLFdBQ0U7QUFBQSxVQUNGLG1CQUFtQjtBQUFBLFVBQ25CLG1CQUNFO0FBQUEsVUFDRixXQUNFO0FBQUEsUUFDSjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLFlBQVk7QUFBQSxVQUNaLFdBQ0U7QUFBQSxVQUNGLG1CQUFtQjtBQUFBLFVBQ25CLG1CQUNFO0FBQUEsVUFDRixXQUNFO0FBQUEsUUFDSjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FDenVCTyxNQUFNLHVCQUdUO0FBQUEsSUFDRixVQUFVO0FBQUEsTUFDUixPQUFPO0FBQUEsTUFDUCxZQUFZO0FBQUEsTUFDWixPQUFPO0FBQUEsTUFDUCxhQUFhO0FBQUEsSUFDZjtBQUFBLElBQ0EsWUFBWTtBQUFBLE1BQ1YsT0FBTztBQUFBLE1BQ1AsWUFBWTtBQUFBLE1BQ1osT0FBTztBQUFBLE1BQ1AsYUFBYTtBQUFBLElBQ2Y7QUFBQSxJQUNBLFFBQVE7QUFBQSxNQUNOLE9BQU87QUFBQSxNQUNQLFlBQVk7QUFBQSxNQUNaLE9BQU87QUFBQSxNQUNQLGFBQWE7QUFBQSxJQUNmO0FBQUEsSUFDQSxhQUFhO0FBQUEsTUFDWCxPQUFPO0FBQUEsTUFDUCxZQUFZO0FBQUEsTUFDWixPQUFPO0FBQUEsTUFDUCxhQUFhO0FBQUEsSUFDZjtBQUFBLEVBQ0Y7OztBQzBCQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FBQ1AsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1YsbUJBQU8sR0FBRztBQUFBLFVBQ1o7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLElBQ0osQ0FBQztBQUFBLEVBQ0g7QUFFQSxXQUFTLGlCQUFvQixLQUFhLGNBQW9CO0FBQzVELFFBQUk7QUFDRixZQUFNLE1BQU0sV0FBVyxjQUFjLFFBQVEsR0FBRztBQUNoRCxVQUFJLFFBQVEsUUFBUSxRQUFRLE9BQVcsUUFBTztBQUM5QyxhQUFPLEtBQUssTUFBTSxHQUFHO0FBQUEsSUFDdkIsUUFBUTtBQUNOLGFBQU87QUFBQSxJQUNUO0FBQUEsRUFDRjtBQUVBLFdBQVMsa0JBQWtCLEtBQWEsT0FBc0I7QUFDNUQsUUFBSTtBQUNGLFVBQUksVUFBVSxRQUFXO0FBQ3ZCLG1CQUFXLGNBQWMsV0FBVyxHQUFHO0FBQ3ZDO0FBQUEsTUFDRjtBQUNBLFlBQU0sYUFBYSxLQUFLLFVBQVUsS0FBSztBQUN2QyxVQUFJLGVBQWUsUUFBVztBQUM1QixtQkFBVyxjQUFjLFFBQVEsS0FBSyxVQUFVO0FBQUEsTUFDbEQ7QUFBQSxJQUNGLFFBQVE7QUFBQSxJQUVSO0FBQUEsRUFDRjtBQU1BLGlCQUFzQixVQUFhLEtBQWEsY0FBNkI7QUFDM0UsVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsS0FBSztBQUNoQixVQUFJO0FBQ0YsY0FBTSxRQUFRLE1BQU07QUFBQSxVQUFnQjtBQUFBLFVBQVMsTUFDM0MsUUFBUSxJQUFPLEtBQUssWUFBWTtBQUFBLFFBQ2xDO0FBQ0EsZUFBTyxVQUFVLFFBQVEsVUFBVSxTQUFZLGVBQWU7QUFBQSxNQUNoRSxRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFDQSxXQUFPLGlCQUFpQixLQUFLLFlBQVk7QUFBQSxFQUMzQztBQU1BLGlCQUFzQixVQUFhLEtBQWEsT0FBc0I7QUFDcEUsVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsS0FBSztBQUNoQixVQUFJO0FBQ0YsZUFBTyxNQUFNLGdCQUFnQixTQUFTLE1BQU0sUUFBUSxJQUFJLEtBQUssS0FBSyxDQUFDO0FBQUEsTUFDckUsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQ0Esc0JBQWtCLEtBQUssS0FBSztBQUM1QixXQUFPO0FBQUEsRUFDVDtBQW9CQSxXQUFTLDZCQUNQLE1BQ0EsU0FDTTtBQUNOLFFBQUksU0FBUyxVQUFhLFNBQVMsS0FBTTtBQUN6QyxRQUFJLFFBQVEsS0FBSztBQUNmLHdCQUFrQixRQUFRLEtBQUssSUFBSTtBQUFBLElBQ3JDLFdBQVcsT0FBTyxTQUFTLFlBQVksQ0FBQyxNQUFNLFFBQVEsSUFBSSxHQUFHO0FBQzNELGlCQUFXLENBQUMsR0FBRyxDQUFDLEtBQUssT0FBTyxRQUFRLElBQStCLEdBQUc7QUFDcEUsWUFBSSxNQUFNLE9BQVcsbUJBQWtCLEdBQUcsQ0FBQztBQUFBLE1BQzdDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxpQkFBZSxzQkFDYixNQUNBLFNBQ2U7QUFDZixRQUFJLFNBQVMsVUFBYSxTQUFTLEtBQU07QUFDekMsUUFBSSxRQUFRLEtBQUs7QUFDZixZQUFNLFVBQVUsUUFBUSxLQUFLLElBQUk7QUFBQSxJQUNuQyxXQUFXLE9BQU8sU0FBUyxZQUFZLENBQUMsTUFBTSxRQUFRLElBQUksR0FBRztBQUMzRCxZQUFNLFFBQVE7QUFBQSxRQUNaLE9BQU8sUUFBUSxJQUErQixFQUMzQyxPQUFPLENBQUMsQ0FBQyxFQUFFLENBQUMsTUFBTSxNQUFNLE1BQVMsRUFDakMsSUFBSSxDQUFDLENBQUMsR0FBRyxDQUFDLE1BQU0sVUFBVSxHQUFHLENBQUMsQ0FBQztBQUFBLE1BQ3BDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFPTyxXQUFTLGlCQUNkLFVBQ0EsVUFBMkIsQ0FBQyxHQUNoQjtBQUNaLFVBQU0sVUFBVSxjQUFjLEdBQUc7QUFDakMsUUFBSSxTQUFTLGNBQWMsQ0FBQyxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDekQsYUFBTyxRQUFRLFdBQVcsT0FBTyxXQUFXO0FBQzFDLGNBQU0sT0FBTyxNQUFNLFNBQVMsTUFBTTtBQUNsQyxZQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxnQkFBTSxzQkFBc0IsTUFBTSxPQUFPO0FBQ3pDLGlCQUFPO0FBQUEsUUFDVDtBQUlBLHFDQUE2QixNQUFNLE9BQU87QUFDMUMsZUFBTztBQUFBLE1BQ1QsR0FBRyxPQUFPO0FBQUEsSUFDWjtBQUVBLFFBQUksV0FBVztBQUNmLFVBQU0sTUFBTSxPQUFPLFdBQW1CO0FBQ3BDLFVBQUksU0FBVTtBQUNkLFVBQUk7QUFDRixjQUFNLE9BQU8sTUFBTSxTQUFTLE1BQU07QUFDbEMsY0FBTSxzQkFBc0IsTUFBTSxPQUFPO0FBQUEsTUFDM0MsU0FBUyxPQUFPO0FBQ2QsZ0JBQVEsTUFBTSx3QkFBd0IsS0FBSztBQUFBLE1BQzdDO0FBQUEsSUFDRjtBQUVBLFVBQU0sUUFBUSxJQUFJLGdCQUFnQjtBQUNsQyxVQUFNLGVBQWUsRUFBQyxRQUFRLE1BQU0sT0FBTTtBQUMxQyxVQUFNLE1BQU8sV0FBcUM7QUFDbEQsVUFBTSxNQUFPLFdBQWlDO0FBQzlDLFNBQUs7QUFBQSxNQUNIO0FBQUEsTUFDQSxNQUFNO0FBQ0osWUFBSSxLQUFLLG9CQUFvQixTQUFVLE1BQUssSUFBSSxrQkFBa0I7QUFBQSxNQUNwRTtBQUFBLE1BQ0E7QUFBQSxJQUNGO0FBQ0EsU0FBSyxpQkFBaUIsWUFBWSxNQUFNLEtBQUssSUFBSSxVQUFVLEdBQUcsWUFBWTtBQUUxRSxVQUFNLGNBQWMsUUFBUSxjQUFjO0FBQzFDLFFBQUksUUFBK0M7QUFDbkQsUUFBSSxPQUFPLFNBQVMsV0FBVyxLQUFLLGNBQWMsR0FBRztBQUNuRCxZQUFNLFlBQVksS0FBSyxJQUFJLEtBQU0sV0FBVztBQUM1QyxjQUFRLFlBQVksTUFBTSxLQUFLLElBQUksVUFBVSxHQUFHLFNBQVM7QUFBQSxJQUMzRDtBQUVBLFdBQU8sTUFBTTtBQUNYLGlCQUFXO0FBQ1gsWUFBTSxNQUFNO0FBQ1osVUFBSSxVQUFVLEtBQU0sZUFBYyxLQUFLO0FBQUEsSUFDekM7QUFBQSxFQUNGOzs7QUN2TUEsV0FBUyxRQUFRLEdBQW1CO0FBQ2xDLFdBQU8sT0FBTyxTQUFTLENBQUMsSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksR0FBRyxDQUFDLENBQUMsSUFBSTtBQUFBLEVBQzVEO0FBRUEsaUJBQWUsY0FBYyxLQUFzQztBQUNqRSxVQUFNLE1BQU0sTUFBTSxVQUEwQixLQUFLLElBQUk7QUFDckQsV0FBTyxPQUFPLFFBQVEsWUFBWSxNQUFNO0FBQUEsRUFDMUM7QUFFQSxXQUFTLGVBQWUsS0FBYSxPQUFzQjtBQUN6RCxTQUFLLFVBQVUsS0FBSyxLQUFLO0FBQUEsRUFDM0I7QUFHTyxXQUFTLFlBQVksVUFBd0IsQ0FBQyxHQUFpQjtBQUNwRSxRQUFJLFlBQVksUUFBUSxRQUFRLGFBQWEsR0FBRztBQUNoRCxRQUFJLFlBQVksUUFBUSxRQUFRLGFBQWEsR0FBRztBQUNoRCxRQUFJLFFBQVEsUUFBUSxRQUFRLFNBQVMsS0FBSztBQUMxQyxVQUFNLGlCQUFpQixRQUFRO0FBQy9CLFVBQU0scUJBQXFCLEtBQUssSUFBSSxHQUFHLFFBQVEsc0JBQXNCLEVBQUU7QUFDdkUsVUFBTSxNQUFNLFFBQVEsUUFBUSxNQUFNLFlBQVksSUFBSTtBQUVsRCxRQUFJLE1BQTJCO0FBQy9CLFFBQUksYUFBOEI7QUFDbEMsUUFBSSxVQUEyQjtBQUMvQixRQUFJLFVBQTJCO0FBQy9CLFFBQUksV0FBVztBQUNmLFFBQUksb0JBQW9CO0FBRXhCLFVBQU0sV0FBVyxvQkFBSSxJQUF5QjtBQUM5QyxVQUFNLFVBQVUsb0JBQUksSUFBeUI7QUFDN0MsVUFBTSxlQUFlLG9CQUFJLElBQTJCO0FBQ3BELFVBQU0saUJBQWlCLG9CQUFJLElBQVk7QUFDdkMsVUFBTSxpQkFBaUIsb0JBQUksSUFBeUM7QUFDcEUsVUFBTSxZQUFZLG9CQUFJLElBQW9CO0FBRTFDLFFBQUksYUFJTztBQUNYLFFBQUksYUFBeUQ7QUFDN0QsUUFBSSxnQkFBK0I7QUFDbkMsUUFBSSxnQkFBZ0I7QUFFcEIsUUFBSSxnQkFBZ0I7QUFDbEIsV0FBSyxjQUFjLGNBQWMsRUFBRSxLQUFLLENBQUMsVUFBVTtBQUNqRCxZQUFJLENBQUMsWUFBWSxDQUFDLHFCQUFxQixVQUFVLE1BQU07QUFDckQsa0JBQVE7QUFDUixvQkFBVTtBQUFBLFFBQ1o7QUFBQSxNQUNGLENBQUM7QUFBQSxJQUNIO0FBRUEsYUFBUyxZQUFrQjtBQUN6QixVQUFJLFdBQVksWUFBVyxLQUFLLFFBQVEsUUFBUSxJQUFJO0FBQ3BELFVBQUksUUFBUyxTQUFRLEtBQUssUUFBUTtBQUNsQyxVQUFJLFFBQVMsU0FBUSxLQUFLLFFBQVE7QUFBQSxJQUNwQztBQUVBLGFBQVMsZ0JBQXFDO0FBQzVDLFVBQUksU0FBVSxRQUFPO0FBQ3JCLFVBQUksSUFBSyxRQUFPO0FBQ2hCLFlBQU0sT0FDSixRQUFRLGtCQUNQLE1BQU07QUFDTCxjQUFNLFdBQ0osV0FBVyxnQkFDVixXQUNFO0FBQ0wsWUFBSSxDQUFDLFNBQVUsT0FBTSxJQUFJLE1BQU0sMEJBQTBCO0FBQ3pELGVBQU8sSUFBSSxTQUFTO0FBQUEsTUFDdEI7QUFDRixVQUFJO0FBQ0YsY0FBTSxLQUFLO0FBQ1gscUJBQWEsSUFBSSxXQUFXO0FBQzVCLGtCQUFVLElBQUksV0FBVztBQUN6QixrQkFBVSxJQUFJLFdBQVc7QUFDekIsZ0JBQVEsUUFBUSxVQUFVO0FBQzFCLGdCQUFRLFFBQVEsVUFBVTtBQUMxQixtQkFBVyxRQUFRLElBQUksV0FBVztBQUNsQyxrQkFBVTtBQUNWLGVBQU87QUFBQSxNQUNULFFBQVE7QUFDTixjQUFNO0FBQ04sZUFBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBRUEsbUJBQWUsV0FBVyxLQUFnRDtBQUN4RSxVQUFJO0FBRUYsY0FBTSxNQUFNLE1BQU0sTUFBTSxPQUFPLEdBQUcsQ0FBQztBQUNuQyxZQUFJLENBQUMsSUFBSSxHQUFJLFFBQU87QUFDcEIsZUFBTyxNQUFNLElBQUksWUFBWTtBQUFBLE1BQy9CLFFBQVE7QUFDTixlQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFFQSxtQkFBZSxjQUFjLFVBQStDO0FBQzFFLFVBQUksU0FBVSxRQUFPO0FBQ3JCLFlBQU0sU0FBUyxRQUFRLElBQUksUUFBUTtBQUNuQyxVQUFJLE9BQVEsUUFBTztBQUNuQixZQUFNLFdBQVcsZUFBZSxJQUFJLFFBQVE7QUFDNUMsVUFBSSxTQUFVLFFBQU87QUFFckIsWUFBTSxRQUFRLFlBQVk7QUFDeEIsWUFBSTtBQUNGLGdCQUFNLGNBQWMsYUFBYSxJQUFJLFFBQVE7QUFDN0MsY0FBSSxhQUFhO0FBQ2Ysa0JBQU07QUFDTixnQkFBSSxTQUFVLFFBQU87QUFDckIsa0JBQU0sWUFBWSxRQUFRLElBQUksUUFBUTtBQUN0QyxnQkFBSSxVQUFXLFFBQU87QUFBQSxVQUN4QjtBQUNBLGdCQUFNLFdBQVcsY0FBYztBQUMvQixjQUFJLENBQUMsU0FBVSxRQUFPO0FBQ3RCLGNBQUksUUFBUSxTQUFTLElBQUksUUFBUTtBQUNqQyxjQUFJLENBQUMsT0FBTztBQUNWLGdCQUFJLGVBQWUsSUFBSSxRQUFRLEVBQUcsUUFBTztBQUN6QyxrQkFBTSxVQUFVLE1BQU0sV0FBVyxRQUFRO0FBQ3pDLGdCQUFJLENBQUMsV0FBVyxTQUFVLFFBQU87QUFDakMsb0JBQVE7QUFBQSxVQUNWO0FBRUEsZ0JBQU0sTUFBTSxNQUFNLFNBQVMsZ0JBQWdCLE1BQU0sTUFBTSxDQUFDLENBQUM7QUFDekQsY0FBSSxTQUFVLFFBQU87QUFDckIsbUJBQVMsT0FBTyxRQUFRO0FBQ3hCLGtCQUFRLElBQUksVUFBVSxHQUFHO0FBQ3pCLGlCQUFPO0FBQUEsUUFDVCxRQUFRO0FBQ04sbUJBQVMsT0FBTyxRQUFRO0FBQ3hCLGlCQUFPO0FBQUEsUUFDVCxVQUFFO0FBQ0EseUJBQWUsT0FBTyxRQUFRO0FBQUEsUUFDaEM7QUFBQSxNQUNGLEdBQUc7QUFDSCxxQkFBZSxJQUFJLFVBQVUsSUFBSTtBQUNqQyxhQUFPO0FBQUEsSUFDVDtBQUVBLGFBQVMsUUFBUSxTQUFTLEdBQVM7QUFDakM7QUFDQSxtQkFBYTtBQUNiLHNCQUFnQjtBQUNoQixVQUFJLENBQUMsV0FBWTtBQUNqQixZQUFNLFNBQVM7QUFDZixtQkFBYTtBQUNiLFVBQUk7QUFDRixZQUFJLFNBQVMsS0FBSyxPQUFPLE9BQU8sS0FBSyxLQUFLLHlCQUF5QjtBQUNqRSxnQkFBTSxJQUFJLElBQUk7QUFDZCxpQkFBTyxLQUFLLEtBQUssd0JBQXdCLENBQUM7QUFDMUMsaUJBQU8sS0FBSyxLQUFLLGlCQUFpQixPQUFPLEtBQUssS0FBSyxPQUFPLENBQUM7QUFDM0QsaUJBQU8sS0FBSyxLQUFLLHdCQUF3QixHQUFHLElBQUksU0FBUyxHQUFJO0FBQzdELGlCQUFPLE9BQU8sS0FBSyxJQUFJLFNBQVMsR0FBSTtBQUFBLFFBQ3RDLE9BQU87QUFDTCxpQkFBTyxPQUFPLEtBQUs7QUFBQSxRQUNyQjtBQUFBLE1BQ0YsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBRUEsYUFBUyxZQUFZLEtBQWEsTUFBc0IsS0FBbUI7QUFDekUsc0JBQWdCO0FBQ2hCLFdBQUssY0FBYyxHQUFHLEVBQUUsS0FBSyxDQUFDLFdBQVc7QUFDdkMsWUFBSSxRQUFRLGlCQUFpQixrQkFBa0IsS0FBSztBQUNsRCwwQkFBZ0I7QUFBQSxRQUNsQjtBQUNBLFlBQUksWUFBWSxRQUFRLGlCQUFpQixDQUFDLFVBQVUsQ0FBQyxPQUFPLENBQUMsU0FBUztBQUNwRTtBQUFBLFFBQ0Y7QUFDQSxZQUFJLElBQUksVUFBVSxhQUFhO0FBQzdCLHVCQUFhLEVBQUMsS0FBSyxLQUFJO0FBQ3ZCO0FBQUEsUUFDRjtBQUNBLGNBQU0sU0FBUyxJQUFJLG1CQUFtQjtBQUN0QyxjQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLGNBQU0sWUFBWSxRQUFRLEtBQUssVUFBVSxDQUFDO0FBQzFDLGVBQU8sU0FBUztBQUNoQixlQUFPLE9BQU8sS0FBSyxRQUFRO0FBQzNCLGVBQU8sUUFBUSxJQUFJO0FBQ25CLGFBQUssUUFBUSxPQUFPO0FBQ3BCLGNBQU0sU0FBUyxLQUFLLElBQUksR0FBRyxLQUFLLFVBQVUsQ0FBQztBQUMzQyxZQUFJLFNBQVMsS0FBSyxLQUFLLEtBQUsseUJBQXlCO0FBQ25ELGdCQUFNLElBQUksSUFBSTtBQUNkLGVBQUssS0FBSyxpQkFBaUIsR0FBRyxDQUFDO0FBQy9CLGVBQUssS0FBSyx3QkFBd0IsV0FBVyxJQUFJLFNBQVMsR0FBSTtBQUFBLFFBQ2hFLE9BQU87QUFDTCxlQUFLLEtBQUssUUFBUTtBQUFBLFFBQ3BCO0FBQ0EsZUFBTyxVQUFVLE1BQU07QUFDckIsY0FBSSxZQUFZLFdBQVcsUUFBUTtBQUNqQyx5QkFBYTtBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQ0EsZUFBTyxNQUFNO0FBQ2IscUJBQWEsRUFBQyxLQUFLLFFBQVEsS0FBSTtBQUFBLE1BQ2pDLENBQUM7QUFBQSxJQUNIO0FBRUEsYUFBUyxRQUFRLFVBQWtCLE9BQXVCLENBQUMsR0FBUztBQUNsRSxVQUFJLFNBQVU7QUFDZCxVQUFJLFlBQVksUUFBUSxZQUFZLGtCQUFrQixTQUFVO0FBQ2hFLGNBQVEsS0FBSyxVQUFVLENBQUM7QUFDeEIsWUFBTSxNQUFNLEVBQUU7QUFDZCxZQUFNLFdBQVcsY0FBYztBQUMvQixVQUFJLENBQUMsWUFBWSxTQUFTLFVBQVUsYUFBYTtBQUMvQyxxQkFBYSxFQUFDLEtBQUssVUFBVSxLQUFJO0FBQ2pDO0FBQUEsTUFDRjtBQUNBLGtCQUFZLFVBQVUsTUFBTSxHQUFHO0FBQUEsSUFDakM7QUFFQSxtQkFBZSxTQUF3QjtBQUNyQyxVQUFJLFNBQVU7QUFDZCxZQUFNLFdBQVcsY0FBYztBQUMvQixVQUFJLENBQUMsU0FBVTtBQUNmLFVBQUksU0FBUyxVQUFVLGFBQWE7QUFDbEMsWUFBSTtBQUNGLGdCQUFNLFNBQVMsT0FBTztBQUFBLFFBQ3hCLFFBQVE7QUFDTjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQ0EsVUFBSSxTQUFTLFVBQVUsV0FBVztBQUNoQyxjQUFNLE1BQU07QUFDWixZQUFJLGNBQWMsQ0FBQyxVQUFVO0FBQzNCLGdCQUFNLEVBQUMsS0FBSyxLQUFJLElBQUk7QUFDcEIsdUJBQWE7QUFDYixzQkFBWSxLQUFLLE1BQU0sYUFBYTtBQUFBLFFBQ3RDO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFFQSxVQUFNLFFBQVEsSUFBSSxnQkFBZ0I7QUFDbEMsVUFBTSxNQUFPLFdBQWlDO0FBQzlDLFFBQUksS0FBSyxrQkFBa0I7QUFDekIsWUFBTSxZQUFZLE1BQU07QUFDdEIsYUFBSyxPQUFPO0FBQUEsTUFDZDtBQUNBLFVBQUksaUJBQWlCLGVBQWUsV0FBVyxFQUFDLFFBQVEsTUFBTSxPQUFNLENBQUM7QUFDckUsVUFBSSxpQkFBaUIsV0FBVyxXQUFXLEVBQUMsUUFBUSxNQUFNLE9BQU0sQ0FBQztBQUFBLElBQ25FO0FBRUEsV0FBTztBQUFBLE1BQ0wsSUFBSSxVQUFVO0FBQ1osZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLElBQUksVUFBVTtBQUNaLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxJQUFJLFVBQVU7QUFDWixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0E7QUFBQSxNQUNBLE1BQU0sS0FBSyxRQUFRO0FBQ2pCLFlBQUksU0FBVSxRQUFPLEVBQUMsUUFBUSxDQUFDLEdBQUcsUUFBUSxPQUFPLEtBQUssTUFBTSxFQUFDO0FBQzdELGNBQU0sU0FBbUIsQ0FBQztBQUMxQixjQUFNLFNBQW1CLENBQUM7QUFDMUIsY0FBTSxRQUFRO0FBQUEsVUFDWixPQUFPLFFBQVEsTUFBTSxFQUFFLElBQUksQ0FBQyxDQUFDLEtBQUssR0FBRyxNQUFNO0FBQ3pDLDJCQUFlLElBQUksR0FBRztBQUN0QixrQkFBTSxRQUFRLFlBQVk7QUFDeEIsb0JBQU0sUUFBUSxNQUFNLFdBQVcsR0FBRztBQUNsQyxrQkFBSSxDQUFDLFNBQVMsVUFBVTtBQUN0Qix1QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGNBQ0Y7QUFDQSxrQkFBSSxLQUFLO0FBQ1Asb0JBQUk7QUFDRix3QkFBTSxNQUFNLE1BQU0sSUFBSSxnQkFBZ0IsTUFBTSxNQUFNLENBQUMsQ0FBQztBQUNwRCxzQkFBSSxVQUFVO0FBQ1osMkJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxrQkFDRjtBQUNBLDBCQUFRLElBQUksS0FBSyxHQUFHO0FBQ3BCLHlCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsZ0JBQ0YsUUFBUTtBQUNOLHlCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsZ0JBQ0Y7QUFBQSxjQUNGO0FBQ0EsdUJBQVMsSUFBSSxLQUFLLEtBQUs7QUFDdkIscUJBQU8sS0FBSyxHQUFHO0FBQUEsWUFDakIsR0FBRztBQUNILGtCQUFNLFVBQVUsS0FBSyxRQUFRLE1BQU07QUFDakMsa0JBQUksYUFBYSxJQUFJLEdBQUcsTUFBTSxTQUFTO0FBQ3JDLDZCQUFhLE9BQU8sR0FBRztBQUFBLGNBQ3pCO0FBQUEsWUFDRixDQUFDO0FBQ0QseUJBQWEsSUFBSSxLQUFLLE9BQU87QUFDN0IsbUJBQU87QUFBQSxVQUNULENBQUM7QUFBQSxRQUNIO0FBQ0EsZUFBTyxFQUFDLFFBQVEsT0FBTTtBQUFBLE1BQ3hCO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBLFFBQVEsVUFBVSxPQUFPLENBQUMsR0FBRztBQUMzQixZQUFJLFlBQVksTUFBTztBQUN2QixjQUFNLFdBQVcsY0FBYztBQUMvQixZQUFJLENBQUMsWUFBWSxTQUFTLFVBQVUsZUFBZSxDQUFDLFFBQVM7QUFDN0QsY0FBTSxTQUFTLEtBQUssWUFBWTtBQUNoQyxjQUFNLElBQUksSUFBSTtBQUNkLGNBQU0sT0FBTyxVQUFVLElBQUksUUFBUTtBQUNuQyxZQUFJLFNBQVMsS0FBSyxTQUFTLFVBQWEsSUFBSSxPQUFPLE9BQVE7QUFDM0Qsa0JBQVUsSUFBSSxVQUFVLENBQUM7QUFFekIsYUFBSyxjQUFjLFFBQVEsRUFBRSxLQUFLLENBQUMsV0FBVztBQUM1QyxjQUFJLFlBQVksU0FBUyxDQUFDLFVBQVUsQ0FBQyxPQUFPLENBQUMsUUFBUztBQUN0RCxnQkFBTSxTQUFTLElBQUksbUJBQW1CO0FBQ3RDLGdCQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLGlCQUFPLFNBQVM7QUFDaEIsZ0JBQU0sV0FBVyxLQUFLLFFBQVE7QUFDOUIsZ0JBQU0sU0FBUyxLQUFLLFVBQVU7QUFDOUIsY0FBSSxPQUFPLGNBQWM7QUFDdkIsbUJBQU8sYUFBYSxRQUNsQixTQUFTLElBQ0wsS0FBSyxJQUFJLE1BQU0sWUFBWSxLQUFLLE9BQU8sSUFBSSxJQUFJLEtBQUssTUFBTSxJQUMxRDtBQUFBLFVBQ1I7QUFDQSxlQUFLLEtBQUssUUFBUSxRQUFRLEtBQUssVUFBVSxDQUFDO0FBQzFDLGlCQUFPLFFBQVEsSUFBSTtBQUNuQixlQUFLLFFBQVEsT0FBTztBQUNwQixpQkFBTyxNQUFNO0FBQUEsUUFDZixDQUFDO0FBQUEsTUFDSDtBQUFBLE1BQ0EsU0FBUyxNQUFNO0FBQ2IsNEJBQW9CO0FBQ3BCLGdCQUFRLFFBQVEsSUFBSTtBQUNwQixrQkFBVTtBQUNWLFlBQUksZUFBZ0IsZ0JBQWUsZ0JBQWdCLEtBQUs7QUFBQSxNQUMxRDtBQUFBLE1BQ0EsYUFBYTtBQUNYLDRCQUFvQjtBQUNwQixnQkFBUSxDQUFDO0FBQ1Qsa0JBQVU7QUFDVixZQUFJLGVBQWdCLGdCQUFlLGdCQUFnQixLQUFLO0FBQ3hELGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxTQUFTLE1BQU07QUFBQSxNQUNmLGFBQWEsUUFBUTtBQUNuQixvQkFBWSxRQUFRLE1BQU07QUFDMUIsa0JBQVU7QUFBQSxNQUNaO0FBQUEsTUFDQSxhQUFhLFFBQVE7QUFDbkIsb0JBQVksUUFBUSxNQUFNO0FBQzFCLGtCQUFVO0FBQUEsTUFDWjtBQUFBLE1BQ0EsVUFBVTtBQUNSLG1CQUFXO0FBQ1gsZ0JBQVE7QUFDUixjQUFNLE1BQU07QUFDWixjQUFNLFVBQVU7QUFDaEIsY0FBTTtBQUNOLHFCQUFhO0FBQ2Isa0JBQVU7QUFDVixrQkFBVTtBQUNWLGFBQUssU0FBUyxRQUFRLEVBQUUsTUFBTSxNQUFNO0FBQUEsUUFBQyxDQUFDO0FBQUEsTUFDeEM7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FDbGJBLE1BQU0sZUFBTixNQUFtQjtBQUFBLElBQ1Q7QUFBQSxJQUNBLFNBQVM7QUFBQSxJQUNULGlCQUF1QztBQUFBLElBQ3ZDLGFBQWE7QUFBQSxJQUVyQixjQUFjO0FBQ1osV0FBSyxVQUFVLFlBQVk7QUFBQSxRQUN6QixXQUFXO0FBQUEsUUFDWCxXQUFXO0FBQUEsUUFDWCxnQkFBZ0I7QUFBQSxRQUNoQixvQkFBb0I7QUFBQSxNQUN0QixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRUEsTUFBYSwyQkFBMEM7QUFDckQsV0FBSyxRQUFRLE9BQU87QUFDcEIsVUFBSSxDQUFDLEtBQUssVUFBVSxDQUFDLEtBQUssZ0JBQWdCO0FBQ3hDLGFBQUssaUJBQWlCLEtBQUssUUFDeEIsS0FBSztBQUFBLFVBQ0osS0FBSztBQUFBLFVBQ0wsWUFBWTtBQUFBLFVBQ1osYUFBYTtBQUFBLFVBQ2IsWUFBWTtBQUFBLFVBQ1osUUFBUTtBQUFBLFVBQ1IsT0FBTztBQUFBLFVBQ1AsYUFBYTtBQUFBLFFBQ2YsQ0FBQyxFQUNBLEtBQUssTUFBTTtBQUNWLGVBQUssU0FBUztBQUFBLFFBQ2hCLENBQUMsRUFDQSxNQUFNLE1BQU07QUFDWCxlQUFLLFNBQVM7QUFBQSxRQUNoQixDQUFDO0FBQUEsTUFDTDtBQUNBLFVBQUksS0FBSyxnQkFBZ0I7QUFDdkIsY0FBTSxLQUFLO0FBQUEsTUFDYjtBQUNBLFVBQUksQ0FBQyxLQUFLLGNBQWMsQ0FBQyxLQUFLLFFBQVEsUUFBUSxHQUFHO0FBQy9DLGFBQUssYUFBYTtBQUNsQixhQUFLLFFBQVEsUUFBUSxPQUFPLEVBQUUsTUFBTSxNQUFNLFFBQVEsTUFBTSxRQUFRLEtBQUssQ0FBQztBQUFBLE1BQ3hFO0FBQUEsSUFDRjtBQUFBLElBRU8sUUFBUSxLQUFhLE1BQWtFO0FBQzVGLFdBQUssUUFBUSxPQUFPO0FBQ3BCLFVBQUksS0FBSyxRQUFRLFFBQVEsRUFBRztBQUM1QixVQUFJLENBQUMsS0FBSyxRQUFRO0FBQ2hCLGFBQUssS0FBSyx5QkFBeUI7QUFDbkM7QUFBQSxNQUNGO0FBQ0EsV0FBSyxRQUFRLFFBQVEsS0FBSztBQUFBLFFBQ3hCLFFBQVEsTUFBTSxVQUFVO0FBQUEsUUFDeEIsTUFBTSxNQUFNLFFBQVE7QUFBQSxRQUNwQixRQUFRLE1BQU0sVUFBVTtBQUFBLE1BQzFCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFTyxhQUFzQjtBQUMzQixXQUFLLFFBQVEsT0FBTztBQUNwQixZQUFNLFFBQVEsS0FBSyxRQUFRLFdBQVc7QUFDdEMsVUFBSSxDQUFDLFNBQVMsQ0FBQyxLQUFLLGNBQWMsS0FBSyxRQUFRO0FBQzdDLGFBQUssYUFBYTtBQUNsQixhQUFLLFFBQVEsUUFBUSxPQUFPLEVBQUUsTUFBTSxNQUFNLFFBQVEsTUFBTSxRQUFRLElBQUksQ0FBQztBQUFBLE1BQ3ZFO0FBQ0EsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVPLFVBQW1CO0FBQ3hCLGFBQU8sS0FBSyxRQUFRLFFBQVE7QUFBQSxJQUM5QjtBQUFBLElBRU8sVUFBZ0I7QUFDckIsV0FBSyxRQUFRLFFBQVE7QUFBQSxJQUN2QjtBQUFBLEVBQ0Y7QUFFTyxNQUFNLGVBQWUsSUFBSSxhQUFhOzs7QUMvRTdDLE1BQU0sY0FBYztBQUViLFdBQVMsMEJBQXdDO0FBQ3RELFdBQU87QUFBQSxNQUNMLGtCQUFrQixDQUFDO0FBQUEsTUFDbkIsaUJBQWlCLENBQUM7QUFBQSxNQUNsQixtQkFBbUIsQ0FBQztBQUFBLE1BQ3BCLFdBQVc7QUFBQSxJQUNiO0FBQUEsRUFDRjtBQUVPLFdBQVMsb0JBQXFDO0FBQ25ELFVBQU0sUUFBc0MsQ0FBQztBQUM3QyxlQUFXLE9BQU8saUJBQWlCO0FBQ2pDLFlBQU0sSUFBSSxFQUFFLElBQUksd0JBQXdCO0FBQUEsSUFDMUM7QUFDQSxXQUFPO0FBQUEsTUFDTCxlQUFlO0FBQUEsTUFDZixPQUFPO0FBQUEsTUFDUCxjQUFjLGdCQUFnQixDQUFDLEVBQUU7QUFBQSxNQUNqQztBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsaUJBQXNCLHFCQUErQztBQUNuRSxVQUFNLFdBQVcsa0JBQWtCO0FBQ25DLFVBQU0sTUFBTSxNQUFNLFVBQTJDLGFBQWEsSUFBSTtBQUM5RSxRQUFJLENBQUMsT0FBTyxPQUFPLFFBQVEsVUFBVTtBQUNuQyxhQUFPO0FBQUEsSUFDVDtBQUVBLFVBQU0sY0FBNEMsQ0FBQztBQUNuRCxlQUFXLE9BQU8saUJBQWlCO0FBQ2pDLFlBQU0sWUFBWSxJQUFJLFFBQVEsSUFBSSxFQUFFO0FBQ3BDLFlBQU0saUJBQWlCLElBQUksSUFBSSxJQUFJLFFBQVEsSUFBSSxDQUFDLE1BQU0sRUFBRSxFQUFFLENBQUM7QUFDM0QsWUFBTSxnQkFBZ0IsSUFBSSxJQUFJLElBQUksT0FBTyxJQUFJLENBQUMsTUFBTSxFQUFFLEVBQUUsQ0FBQztBQUN6RCxZQUFNLG1CQUFtQixJQUFJLElBQUksSUFBSSxVQUFVLElBQUksQ0FBQyxNQUFNLEVBQUUsRUFBRSxDQUFDO0FBRS9ELGtCQUFZLElBQUksRUFBRSxJQUFJO0FBQUEsUUFDcEIsa0JBQWtCLE1BQU0sUUFBUSxXQUFXLGdCQUFnQixJQUN2RCxVQUFVLGlCQUFpQixPQUFPLENBQUMsT0FBTyxlQUFlLElBQUksRUFBRSxDQUFDLElBQ2hFLENBQUM7QUFBQSxRQUNMLGlCQUFpQixNQUFNLFFBQVEsV0FBVyxlQUFlLElBQ3JELFVBQVUsZ0JBQWdCLE9BQU8sQ0FBQyxPQUFPLGNBQWMsSUFBSSxFQUFFLENBQUMsSUFDOUQsQ0FBQztBQUFBLFFBQ0wsbUJBQW1CLE1BQU0sUUFBUSxXQUFXLGlCQUFpQixJQUN6RCxVQUFVLGtCQUFrQixPQUFPLENBQUMsT0FBTyxpQkFBaUIsSUFBSSxFQUFFLENBQUMsSUFDbkUsQ0FBQztBQUFBLFFBQ0wsV0FBVyxRQUFRLFdBQVcsU0FBUztBQUFBLE1BQ3pDO0FBQUEsSUFDRjtBQUVBLFVBQU0sY0FBYyxJQUFJLElBQUksZ0JBQWdCLElBQUksQ0FBQyxNQUFNLEVBQUUsRUFBRSxDQUFDO0FBQzVELFVBQU0sZUFDSixPQUFPLElBQUksaUJBQWlCLFlBQVksWUFBWSxJQUFJLElBQUksWUFBWSxJQUNwRSxJQUFJLGVBQ0osU0FBUztBQUVmLFdBQU87QUFBQSxNQUNMLGVBQWU7QUFBQSxNQUNmLE9BQU8sT0FBTyxTQUFTLElBQUksS0FBSyxJQUFJLEtBQUssSUFBSSxHQUFHLE9BQU8sSUFBSSxLQUFLLENBQUMsSUFBSTtBQUFBLE1BQ3JFO0FBQUEsTUFDQSxPQUFPO0FBQUEsSUFDVDtBQUFBLEVBQ0Y7QUFFQSxpQkFBc0IsbUJBQW1CLE1BQXNDO0FBQzdFLFVBQU0sVUFBVSxhQUFhLElBQUk7QUFBQSxFQUNuQztBQUVPLFdBQVMsb0JBQW9CLGFBQWdEO0FBQ2xGLFdBQU87QUFBQSxNQUNMLE9BQU87QUFBQSxRQUNMLENBQUMsV0FBVyxHQUFHLFlBQVk7QUFBQSxNQUM3QjtBQUFBLE1BQ0EsRUFBRSxZQUFZLE1BQU8sS0FBSyxZQUFZO0FBQUEsSUFDeEM7QUFBQSxFQUNGOzs7QUMvREEsTUFBTSxhQUErQjtBQUFBLElBQ25DO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsRUFDRjtBQUVBLFdBQVMscUJBQXdCLE9BQVksU0FBc0I7QUFDakUsVUFBTSxNQUFNLENBQUMsR0FBRyxLQUFLO0FBQ3JCLFFBQUksT0FBTztBQUNYLGFBQVMsSUFBSSxHQUFHLElBQUksUUFBUSxRQUFRLEtBQUs7QUFDdkMsYUFBUSxPQUFPLEtBQUssUUFBUSxXQUFXLENBQUMsTUFBTztBQUFBLElBQ2pEO0FBQ0EsYUFBUyxJQUFJLElBQUksU0FBUyxHQUFHLElBQUksR0FBRyxLQUFLO0FBQ3ZDLGFBQVEsT0FBTyxVQUFVLGVBQWdCO0FBQ3pDLFlBQU0sSUFBSSxRQUFRLElBQUk7QUFDdEIsWUFBTSxNQUFNLElBQUksQ0FBQztBQUNqQixVQUFJLENBQUMsSUFBSSxJQUFJLENBQUM7QUFDZCxVQUFJLENBQUMsSUFBSTtBQUFBLElBQ1g7QUFDQSxXQUFPO0FBQUEsRUFDVDtBQUVPLE1BQU0sWUFBTixNQUFnQjtBQUFBLElBQ2I7QUFBQSxJQUNBO0FBQUEsSUFDQSxTQUFxQjtBQUFBLElBQ3JCLGNBQXlCO0FBQUEsSUFDekI7QUFBQSxJQUNBLGVBQXNDO0FBQUEsSUFDdEMsbUJBQWtDO0FBQUEsSUFDbEMsd0JBQXVDO0FBQUEsSUFDdkMsc0JBQXNCO0FBQUEsSUFDdEIsV0FBaUM7QUFBQSxJQUNqQyxtQkFBbUI7QUFBQSxJQUNuQixpQkFBaUI7QUFBQSxJQUNqQjtBQUFBLElBRUEsZUFBZSxDQUFDLE1BQXFCO0FBQzNDLFVBQUksRUFBRSxRQUFRLFVBQVU7QUFDdEIsWUFBSSxLQUFLLGdCQUFnQjtBQUN2QixlQUFLLGlCQUFpQjtBQUN0QixlQUFLLE9BQU87QUFBQSxRQUNkLFdBQVcsS0FBSyxrQkFBa0I7QUFDaEMsZUFBSyxtQkFBbUI7QUFDeEIsZUFBSyxPQUFPO0FBQUEsUUFDZDtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSxjQUFjLE1BQU07QUFDMUIsVUFBSSxLQUFLLFdBQVcsYUFBYSxLQUFLLGdCQUFnQixVQUFVO0FBQzlELGFBQUssaUJBQWlCO0FBQUEsTUFDeEI7QUFBQSxJQUNGO0FBQUEsSUFFQSxZQUNFLE1BQ0EsYUFDQSxnQkFDQTtBQUNBLFdBQUssT0FBTztBQUNaLFdBQUssV0FBVztBQUNoQixXQUFLLGlCQUFpQjtBQUV0QixZQUFNLE1BQU0sS0FBSyxrQkFBa0I7QUFDbkMsV0FBSyxpQkFBaUIsS0FBSywyQkFBMkIsR0FBRztBQUN6RCxXQUFLLHNCQUFzQixHQUFHO0FBRTlCLGFBQU8saUJBQWlCLFdBQVcsS0FBSyxZQUFZO0FBQ3BELGFBQU8saUJBQWlCLFVBQVUsS0FBSyxXQUFXO0FBRWxELFdBQUssT0FBTztBQUFBLElBQ2Q7QUFBQSxJQUVPLGNBQStCO0FBQ3BDLGFBQU8sS0FBSztBQUFBLElBQ2Q7QUFBQSxJQUVPLFlBQXdCO0FBQzdCLGFBQU8sS0FBSztBQUFBLElBQ2Q7QUFBQSxJQUVPLGlCQUE0QjtBQUNqQyxhQUFPLEtBQUs7QUFBQSxJQUNkO0FBQUEsSUFFTyxXQUFtQjtBQUN4QixhQUFPLEtBQUssU0FBUztBQUFBLElBQ3ZCO0FBQUEsSUFFTyx3QkFBZ0M7QUFDckMsYUFBTyxnQkFBZ0IsT0FBTyxDQUFDLE1BQU0sS0FBSyxTQUFTLE1BQU0sRUFBRSxFQUFFLEdBQUcsU0FBUyxFQUFFO0FBQUEsSUFDN0U7QUFBQSxJQUVPLHlCQUFpQztBQUN0QyxVQUFJLFFBQVE7QUFDWixpQkFBVyxPQUFPLGlCQUFpQjtBQUNqQyxpQkFBUyxLQUFLLFNBQVMsTUFBTSxJQUFJLEVBQUUsR0FBRyxpQkFBaUIsVUFBVTtBQUFBLE1BQ25FO0FBQ0EsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVPLGtCQUEwQjtBQUMvQixhQUFPLEtBQUssU0FBUztBQUFBLElBQ3ZCO0FBQUEsSUFFTyxTQUFTLFFBQXNCO0FBQ3BDLFlBQU0sTUFBTSxnQkFBZ0IsS0FBSyxDQUFDLE1BQU0sRUFBRSxPQUFPLE1BQU07QUFDdkQsVUFBSSxDQUFDLElBQUs7QUFDVixXQUFLLFNBQVMsZUFBZSxJQUFJO0FBQ2pDLFdBQUssU0FBUztBQUNkLFdBQUssbUJBQW1CO0FBQ3hCLFdBQUssZUFBZTtBQUNwQixXQUFLLG1CQUFtQjtBQUN4QixXQUFLLHdCQUF3QjtBQUM3QixXQUFLLFdBQVc7QUFDaEIsV0FBSyxpQkFBaUIsS0FBSywyQkFBMkIsR0FBRztBQUN6RCxXQUFLLHNCQUFzQixHQUFHO0FBQzlCLFdBQUssc0JBQXNCLEtBQUssK0JBQStCLEdBQUc7QUFDbEUsbUJBQWEsUUFBUSxZQUFZO0FBQ2pDLGlCQUFXLEtBQUssb0JBQW9CLGdCQUFnQixRQUFRLEdBQUcsQ0FBQztBQUNoRSxXQUFLLGNBQWM7QUFDbkIsV0FBSyxPQUFPO0FBQUEsSUFDZDtBQUFBLElBRU8saUJBQXVCO0FBQzVCLFdBQUssYUFBYSx5QkFBeUI7QUFDM0MsbUJBQWEsUUFBUSxZQUFZO0FBQ2pDLFdBQUssU0FBUztBQUNkLFdBQUssaUJBQWlCO0FBQ3RCLFdBQUssbUJBQW1CO0FBQ3hCLFdBQUssZUFBZTtBQUNwQixXQUFLLE9BQU87QUFBQSxJQUNkO0FBQUEsSUFFTyxVQUFnQjtBQUNyQixhQUFPLG9CQUFvQixXQUFXLEtBQUssWUFBWTtBQUN2RCxhQUFPLG9CQUFvQixVQUFVLEtBQUssV0FBVztBQUFBLElBQ3ZEO0FBQUEsSUFFUSxvQkFBbUM7QUFDekMsYUFDRSxnQkFBZ0IsS0FBSyxDQUFDLE1BQU0sRUFBRSxPQUFPLEtBQUssU0FBUyxZQUFZLEtBQy9ELGdCQUFnQixDQUFDO0FBQUEsSUFFckI7QUFBQSxJQUVRLFlBQVksT0FBNkI7QUFDL0MsVUFBSSxDQUFDLEtBQUssU0FBUyxNQUFNLEtBQUssR0FBRztBQUMvQixhQUFLLFNBQVMsTUFBTSxLQUFLLElBQUk7QUFBQSxVQUMzQixrQkFBa0IsQ0FBQztBQUFBLFVBQ25CLGlCQUFpQixDQUFDO0FBQUEsVUFDbEIsbUJBQW1CLENBQUM7QUFBQSxVQUNwQixXQUFXO0FBQUEsUUFDYjtBQUFBLE1BQ0Y7QUFDQSxhQUFPLEtBQUssU0FBUyxNQUFNLEtBQUs7QUFBQSxJQUNsQztBQUFBLElBRVEsMkJBQTJCLEtBQTRCO0FBQzdELFlBQU0sT0FBTyxLQUFLLFlBQVksSUFBSSxFQUFFO0FBQ3BDLFlBQU0sT0FBTyxJQUFJLFFBQVEsS0FBSyxDQUFDLE1BQU0sQ0FBQyxLQUFLLGlCQUFpQixTQUFTLEVBQUUsRUFBRSxDQUFDO0FBQzFFLGFBQU8sT0FBTyxLQUFLLEtBQUssSUFBSSxRQUFRLENBQUMsRUFBRTtBQUFBLElBQ3pDO0FBQUEsSUFFUSwrQkFBK0IsS0FBNEI7QUFDakUsWUFBTSxPQUFPLEtBQUssWUFBWSxJQUFJLEVBQUU7QUFDcEMsWUFBTSxNQUFNLElBQUksVUFBVSxVQUFVLENBQUMsTUFBTSxDQUFDLEtBQUssa0JBQWtCLFNBQVMsRUFBRSxFQUFFLENBQUM7QUFDakYsYUFBTyxPQUFPLElBQUksTUFBTTtBQUFBLElBQzFCO0FBQUEsSUFFUSxzQkFBc0IsS0FBMEI7QUFDdEQsWUFBTSxPQUFPLEtBQUssWUFBWSxJQUFJLEVBQUU7QUFDcEMsVUFBSSxLQUFLLFdBQVc7QUFDbEIsYUFBSyxjQUFjO0FBQUEsTUFDckIsV0FBVyxLQUFLLGlCQUFpQixTQUFTLElBQUksUUFBUSxRQUFRO0FBQzVELGFBQUssY0FBYztBQUFBLE1BQ3JCLFdBQVcsS0FBSyxnQkFBZ0IsU0FBUyxJQUFJLE9BQU8sUUFBUTtBQUMxRCxhQUFLLGNBQWM7QUFBQSxNQUNyQixXQUFXLEtBQUssa0JBQWtCLFNBQVMsSUFBSSxVQUFVLFFBQVE7QUFDL0QsYUFBSyxjQUFjO0FBQUEsTUFDckIsT0FBTztBQUNMLGFBQUssY0FBYztBQUFBLE1BQ3JCO0FBQUEsSUFDRjtBQUFBLElBRVEsZ0JBQXNCO0FBQzVCLFdBQUssbUJBQW1CLEtBQUssUUFBUTtBQUNyQyxXQUFLLGVBQWU7QUFBQSxJQUN0QjtBQUFBLElBRVEsU0FBZTtBQUNyQixZQUFNLE1BQU0sS0FBSyxrQkFBa0I7QUFDbkMsWUFBTSxPQUFPLEtBQUssWUFBWSxJQUFJLEVBQUU7QUFDcEMsWUFBTSxpQkFBaUIsS0FBSyxzQkFBc0I7QUFDbEQsWUFBTSxjQUFjLEtBQUssdUJBQXVCLElBQUksS0FBSyxpQkFBaUI7QUFFMUUsVUFBSSxLQUFLLFdBQVcsU0FBUztBQUMzQixhQUFLLEtBQUssWUFBWTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLGtCQWdCVixjQUFjLHNCQUFzQixvQkFBb0I7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBUWhFLEtBQUssaUJBQWlCLEtBQUssaUJBQWlCLElBQUksRUFBRTtBQUFBO0FBRXRELGFBQUssZ0JBQWdCO0FBQ3JCO0FBQUEsTUFDRjtBQUVBLFlBQU0sY0FBYyxLQUFLLGlCQUFpQjtBQUMxQyxZQUFNLGVBQWUsSUFBSSxRQUFRO0FBQ2pDLFlBQU0sYUFBYSxLQUFLLGdCQUFnQjtBQUN4QyxZQUFNLGNBQWMsSUFBSSxPQUFPO0FBQy9CLFlBQU0sZ0JBQWdCLEtBQUssa0JBQWtCO0FBQzdDLFlBQU0saUJBQWlCLElBQUksVUFBVTtBQUVyQyxZQUFNLGlCQUFpQixnQkFBZ0I7QUFDdkMsWUFBTSxvQkFBb0Isa0JBQWtCLGVBQWU7QUFFM0QsV0FBSyxLQUFLLFlBQVk7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLHVDQUthLElBQUksWUFBWTtBQUFBLDhDQUNULElBQUksS0FBSztBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSx1Q0FNaEIsS0FBSyxnQkFBZ0IsV0FBVyxjQUFjLEVBQUUsSUFBSSxnQkFBZ0IsZUFBZSxZQUFZLEVBQUU7QUFBQTtBQUFBO0FBQUEseUNBRy9GLFdBQVcsSUFBSSxZQUFZO0FBQUE7QUFBQSx1Q0FFN0IsS0FBSyxnQkFBZ0IsV0FBVyxjQUFjLEVBQUUsSUFBSSxlQUFlLGNBQWMsWUFBWSxFQUFFLHlCQUF5QixDQUFDLGlCQUFpQixhQUFhLEVBQUU7QUFBQTtBQUFBO0FBQUEseUNBR3ZKLFVBQVUsSUFBSSxXQUFXO0FBQUE7QUFBQSx1Q0FFM0IsS0FBSyxnQkFBZ0IsY0FBYyxjQUFjLEVBQUUsSUFBSSxrQkFBa0IsaUJBQWlCLFlBQVksRUFBRSw0QkFBNEIsQ0FBQyxvQkFBb0IsYUFBYSxFQUFFO0FBQUE7QUFBQTtBQUFBLHlDQUd0SyxhQUFhLElBQUksY0FBYztBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSx3Q0FNaEMsS0FBSyxTQUFTLEtBQUs7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLGdCQUszQyxhQUFhLFFBQVEsSUFBSSxVQUFVLE9BQU87QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsWUFNOUMsS0FBSyxvQkFBb0IsS0FBSyxJQUFJLENBQUM7QUFBQTtBQUFBO0FBQUE7QUFBQSxRQUl2QyxLQUFLLG1CQUFtQixLQUFLLG1CQUFtQixJQUFJLEVBQUU7QUFBQSxRQUN0RCxLQUFLLGlCQUFpQixLQUFLLGlCQUFpQixJQUFJLEVBQUU7QUFBQTtBQUd0RCxXQUFLLGVBQWUsS0FBSyxJQUFJO0FBRTdCLFVBQUksS0FBSyxnQkFBZ0IsVUFBVTtBQUNqQyw4QkFBc0IsTUFBTSxLQUFLLGlCQUFpQixDQUFDO0FBQUEsTUFDckQ7QUFBQSxJQUNGO0FBQUEsSUFFUSxvQkFBb0IsS0FBb0IsTUFBNEI7QUFDMUUsVUFBSSxLQUFLLGdCQUFnQixVQUFVO0FBQ2pDLGVBQU8sS0FBSyxrQkFBa0IsS0FBSyxJQUFJO0FBQUEsTUFDekM7QUFDQSxVQUFJLEtBQUssZ0JBQWdCLFVBQVU7QUFDakMsZUFBTyxLQUFLLGtCQUFrQixLQUFLLElBQUk7QUFBQSxNQUN6QztBQUNBLFVBQUksS0FBSyxnQkFBZ0IsYUFBYTtBQUNwQyxlQUFPLEtBQUsscUJBQXFCLEtBQUssSUFBSTtBQUFBLE1BQzVDO0FBQ0EsYUFBTyxLQUFLLG9CQUFvQixHQUFHO0FBQUEsSUFDckM7QUFBQSxJQUVRLHFCQUNOLEtBQ0EsTUFDQSxNQUNBLDRCQUNRO0FBQ1IsWUFBTSxjQUFjLElBQUksUUFDckIsSUFBSSxDQUFDLFdBQVc7QUFDZixjQUFNLFlBQVksS0FBSyxpQkFBaUIsU0FBUyxPQUFPLEVBQUU7QUFDMUQsY0FBTSxXQUFXLFNBQVMsWUFBWSxPQUFPLE9BQU8sS0FBSztBQUN6RCxjQUFNLG9CQUNKLFNBQVMsZUFBZSwrQkFBK0IsT0FBTztBQUNoRSxjQUFNLFdBQVcscUJBQXFCLE9BQU8sSUFBSTtBQUVqRCxjQUFNLGtCQUFrQixLQUFLO0FBQUEsVUFDM0IsT0FBTztBQUFBLFVBQ1AsT0FBTztBQUFBLFVBQ1AsWUFBWSxhQUFhO0FBQUEsUUFDM0I7QUFFQSxlQUFPO0FBQUE7QUFBQTtBQUFBLHNDQUd1QixXQUFXLGNBQWMsRUFBRSxJQUFJLFlBQVksZUFBZSxFQUFFLElBQUksU0FBUyxjQUFjLHVCQUF1QixFQUFFLElBQUksb0JBQW9CLGFBQWEsRUFBRTtBQUFBLDhCQUMvSixPQUFPLEVBQUU7QUFBQTtBQUFBO0FBQUEsNkNBR00sT0FBTyxZQUFZO0FBQUEsZ0JBRWhELFlBQ0ksb0RBQW9ELFNBQVMsS0FBSyxLQUFLLFNBQVMsVUFBVSxZQUMxRixtREFDTjtBQUFBO0FBQUEsK0NBRWlDLGVBQWU7QUFBQSxjQUVoRCxZQUNJO0FBQUE7QUFBQSw2QkFFVyxPQUFPLFlBQVk7QUFBQSw2QkFFOUIsRUFDTjtBQUFBO0FBQUE7QUFBQSxNQUdOLENBQUMsRUFDQSxLQUFLLEVBQUU7QUFFVixhQUFPO0FBQUE7QUFBQTtBQUFBO0FBQUEsMENBSStCLElBQUksUUFBUTtBQUFBLDJDQUNYLElBQUksV0FBVztBQUFBO0FBQUEsd0NBRWxCLElBQUksS0FBSztBQUFBLDBDQUNQLElBQUksUUFBUTtBQUFBO0FBQUE7QUFBQSxjQUd4QyxXQUFXO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxJQUt2QjtBQUFBLElBRVEsbUJBQW1CLE1BQWMsUUFBZ0IsUUFBeUI7QUFDaEYsVUFBSSxDQUFDLFVBQVUsQ0FBQyxPQUFRLFFBQU87QUFDL0IsWUFBTSxNQUFNLEtBQUssWUFBWSxFQUFFLFFBQVEsT0FBTyxZQUFZLENBQUM7QUFDM0QsVUFBSSxNQUFNLEVBQUcsUUFBTztBQUNwQixZQUFNLFNBQVMsS0FBSyxNQUFNLEdBQUcsR0FBRztBQUNoQyxZQUFNLFFBQVEsS0FBSyxNQUFNLEtBQUssTUFBTSxPQUFPLE1BQU07QUFDakQsWUFBTSxRQUFRLEtBQUssTUFBTSxNQUFNLE9BQU8sTUFBTTtBQUM1QyxhQUFPLEdBQUcsTUFBTSw0QkFBNEIsS0FBSyxVQUFVLEtBQUs7QUFBQSxJQUNsRTtBQUFBLElBRVEsa0JBQWtCLEtBQW9CLE1BQTRCO0FBQ3hFLFlBQU0sZUFDSixJQUFJLFFBQVEsS0FBSyxDQUFDLE1BQU0sRUFBRSxPQUFPLEtBQUssY0FBYyxLQUFLLElBQUksUUFBUSxDQUFDO0FBQ3hFLFlBQU0sbUJBQW1CLEtBQUssaUJBQWlCLFNBQVMsYUFBYSxFQUFFO0FBQ3ZFLFlBQU0sYUFBYSxLQUFLLGlCQUFpQixXQUFXLElBQUksUUFBUTtBQUNoRSxZQUFNLGtCQUFpQztBQUFBLFFBQ3JDLGFBQWE7QUFBQSxRQUNiLGFBQWE7QUFBQSxNQUNmO0FBRUEsWUFBTSxjQUFjLFdBQVcsSUFBSSxDQUFDLFlBQVk7QUFDOUMsY0FBTSxPQUFPLHFCQUFxQixPQUFPO0FBQ3pDLGNBQU0sV0FDSixtQkFDSSxhQUFhLFNBQVMsVUFDdEIsS0FBSyxpQkFBaUI7QUFDNUIsZUFBTztBQUFBO0FBQUE7QUFBQSxtQ0FHc0IsV0FBVyxnQkFBZ0IsRUFBRTtBQUFBLGlDQUMvQixLQUFLLEtBQUs7QUFBQSx1QkFDcEIsT0FBTztBQUFBLFlBQ2xCLG1CQUFtQixhQUFhLEVBQUU7QUFBQTtBQUFBLDRDQUVGLEtBQUssS0FBSztBQUFBO0FBQUE7QUFBQSxNQUdsRCxDQUFDLEVBQUUsS0FBSyxFQUFFO0FBRVYsWUFBTSxjQUFjLGdCQUNqQixJQUFJLENBQUMsUUFBUTtBQUNaLGNBQU0sV0FBVyxtQkFDYixJQUFJLFlBQ0osS0FBSyxxQkFBcUIsSUFBSTtBQUNsQyxlQUFPO0FBQUE7QUFBQTtBQUFBLHVDQUd3QixXQUFXLGdCQUFnQixFQUFFLElBQUksb0JBQW9CLElBQUksWUFBWSxnQkFBZ0IsRUFBRTtBQUFBLDhCQUNoRyxJQUFJLEVBQUU7QUFBQSxjQUN0QixtQkFBbUIsYUFBYSxFQUFFO0FBQUE7QUFBQTtBQUFBLHdDQUdSLElBQUksSUFBSTtBQUFBO0FBQUE7QUFBQSxNQUcxQyxDQUFDLEVBQ0EsS0FBSyxFQUFFO0FBRVYsWUFBTSxZQUFZLENBQUMsb0JBQW9CLFFBQVEsS0FBSyxnQkFBZ0IsS0FBSyxnQkFBZ0I7QUFFekYsYUFBTztBQUFBO0FBQUEsVUFFRCxLQUFLLHFCQUFxQixLQUFLLE1BQU0sUUFBUSxDQUFDO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSwwQ0FLZCxhQUFhLFlBQVk7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLHVDQUs1QixXQUFXO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSwwQ0FLUixXQUFXO0FBQUE7QUFBQTtBQUFBLGNBR3ZDLEtBQUs7QUFBQSxRQUNMLG1CQUNJO0FBQUEsVUFDRSxNQUFNO0FBQUEsVUFDTixPQUFPLGdCQUFhLHFCQUFxQixhQUFhLElBQUksRUFBRSxLQUFLO0FBQUEsVUFDakUsTUFBTSxhQUFhO0FBQUEsUUFDckIsSUFDQSxLQUFLO0FBQUEsTUFDWCxDQUFDO0FBQUE7QUFBQTtBQUFBLGdCQUlHLENBQUMsbUJBQ0csb0VBQW9FLFlBQVksS0FBSyxVQUFVO0FBQUE7QUFBQSxrQ0FHL0YsYUFDRTtBQUFBO0FBQUEsb0NBR0E7QUFBQTtBQUFBLGlDQUdSO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLElBTVo7QUFBQSxJQUVRLGtCQUFrQixLQUFvQixNQUE0QjtBQUN4RSxZQUFNLGFBQWEsS0FBSyxnQkFBZ0IsV0FBVyxJQUFJLE9BQU87QUFDOUQsWUFBTSxxQkFBcUIscUJBQXFCLElBQUksUUFBUSxHQUFHLElBQUksRUFBRSxhQUFhO0FBRWxGLFlBQU0sa0JBQWtCLElBQUksT0FDekIsSUFBSSxDQUFDLE1BQU0sUUFBUTtBQUNsQixjQUFNLFVBQVUsS0FBSyxnQkFBZ0IsU0FBUyxLQUFLLEVBQUU7QUFDckQsY0FBTSxXQUFXLEtBQUssMEJBQTBCLEtBQUs7QUFDckQsZUFBTztBQUFBO0FBQUE7QUFBQSwrQ0FHZ0MsV0FBVyxnQkFBZ0IsRUFBRSxJQUFJLFVBQVUsZUFBZSxFQUFFO0FBQUEsaUNBQzFFLEtBQUssRUFBRTtBQUFBLGNBQzFCLFVBQVUsYUFBYSxFQUFFO0FBQUE7QUFBQSw4Q0FFTyxNQUFNLENBQUM7QUFBQSxxQ0FDaEIsS0FBSyxhQUFhO0FBQUE7QUFBQTtBQUFBO0FBQUEsTUFJakQsQ0FBQyxFQUNBLEtBQUssRUFBRTtBQUVWLFlBQU0scUJBQXFCLG1CQUN4QixJQUFJLENBQUMsU0FBUztBQUNiLGNBQU0sVUFBVSxLQUFLLGdCQUFnQixTQUFTLEtBQUssRUFBRTtBQUNyRCxlQUFPO0FBQUE7QUFBQTtBQUFBLGtEQUdtQyxVQUFVLGVBQWUsRUFBRSxJQUFJLEtBQUsseUJBQXlCLENBQUMsVUFBVSxhQUFhLEVBQUU7QUFBQSxvQ0FDckcsS0FBSyxXQUFXO0FBQUEsY0FDdEMsVUFBVSxhQUFhLEVBQUU7QUFBQTtBQUFBO0FBQUE7QUFBQSxzQ0FJRCxLQUFLLGNBQWM7QUFBQSxxQ0FDcEIsS0FBSyxlQUFlO0FBQUE7QUFBQTtBQUFBLE1BR25ELENBQUMsRUFDQSxLQUFLLEVBQUU7QUFFVixhQUFPO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxjQVNHLGFBQ0ksc0NBQ0EsS0FBSyx3QkFDSCw2REFDQSxtREFDUjtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsY0FRRSxlQUFlO0FBQUE7QUFBQTtBQUFBO0FBQUEsY0FJZixrQkFBa0I7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsY0FNbEIsS0FBSyxxQkFBcUIsS0FBSyxRQUFRLENBQUM7QUFBQTtBQUFBLFlBRzFDLGFBQ0k7QUFBQTtBQUFBLDhCQUdBLEVBQ047QUFBQTtBQUFBO0FBQUE7QUFBQSxJQUlSO0FBQUEsSUFFUSxxQkFBcUIsS0FBb0IsTUFBNEI7QUFDM0UsWUFBTSxXQUNKLElBQUksVUFBVSxLQUFLLG1CQUFtQixLQUFLLElBQUksVUFBVSxDQUFDO0FBQzVELFlBQU0sV0FBVyxLQUFLLGtCQUFrQixTQUFTLFNBQVMsRUFBRTtBQUM1RCxZQUFNLFlBQVksS0FBSyxrQkFBa0IsV0FBVyxJQUFJLFVBQVU7QUFFbEUsYUFBTztBQUFBO0FBQUEsVUFFRCxLQUFLO0FBQUEsUUFDTDtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQSxXQUFXLFNBQVMsb0JBQW9CO0FBQUEsTUFDMUMsQ0FBQztBQUFBO0FBQUE7QUFBQTtBQUFBLHlFQUk2RCxLQUFLLHNCQUFzQixDQUFDLE9BQU8sSUFBSSxVQUFVLE1BQU07QUFBQSwwQ0FDbkYsU0FBUyxLQUFLO0FBQUEsMkNBQ2IsU0FBUyxVQUFVO0FBQUE7QUFBQTtBQUFBO0FBQUEsOENBSWhCLFNBQVMsU0FBUztBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLGNBT2xELEtBQUs7QUFBQSxRQUNMLFdBQ0k7QUFBQSxVQUNFLE1BQU07QUFBQSxVQUNOLE9BQU87QUFBQSxVQUNQLE1BQU0sU0FBUztBQUFBLFFBQ2pCLElBQ0EsS0FBSztBQUFBLE1BQ1gsQ0FBQztBQUFBO0FBQUE7QUFBQSxnQkFJRyxZQUFZLENBQUMsWUFDVDtBQUFBO0FBQUEsa0NBR0EsRUFDTjtBQUFBLGdCQUVFLFlBQ0k7QUFBQTtBQUFBLGtDQUdBLEVBQ047QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsSUFNWjtBQUFBLElBRVEsb0JBQW9CLEtBQTRCO0FBQ3RELFlBQU0sZUFBZSxnQkFBZ0IsVUFBVSxDQUFDLE1BQU0sRUFBRSxPQUFPLElBQUksRUFBRTtBQUNyRSxZQUFNLFVBQ0osZ0JBQWdCO0FBQUEsUUFDZCxDQUFDLEdBQUcsUUFBUSxNQUFNLGdCQUFnQixDQUFDLEtBQUssWUFBWSxFQUFFLEVBQUUsRUFBRTtBQUFBLE1BQzVELEtBQUssZ0JBQWdCLEtBQUssQ0FBQyxNQUFNLENBQUMsS0FBSyxZQUFZLEVBQUUsRUFBRSxFQUFFLFNBQVM7QUFDcEUsWUFBTSxjQUFjLEtBQUssc0JBQXNCLE1BQU0sZ0JBQWdCO0FBRXJFLGFBQU87QUFBQTtBQUFBO0FBQUE7QUFBQSx3Q0FJNkIsY0FBYywwQkFBMEIsbUJBQW1CO0FBQUEsdUNBQzVELElBQUksS0FBSztBQUFBO0FBQUEsa0JBRTlCLElBQUksUUFBUSxNQUFNLHNCQUFzQixJQUFJLE9BQU8sTUFBTSxxQ0FBcUMsSUFBSSxVQUFVLE1BQU07QUFBQTtBQUFBO0FBQUE7QUFBQSxjQUl0SCxJQUFJLFFBQ0g7QUFBQSxRQUNDLENBQUMsTUFBTTtBQUFBO0FBQUEsOERBRXVDLHFCQUFxQixFQUFFLElBQUksRUFBRSxLQUFLO0FBQUEsd0JBQ3hFLHFCQUFxQixFQUFFLElBQUksRUFBRSxLQUFLO0FBQUE7QUFBQSxpREFFVCxFQUFFLFlBQVk7QUFBQTtBQUFBO0FBQUEsTUFHakQsRUFDQyxLQUFLLEVBQUUsQ0FBQztBQUFBO0FBQUE7QUFBQTtBQUFBLGNBS1QsVUFDSSxrRUFBa0UsUUFBUSxFQUFFO0FBQUEsNEJBQ2xFLFFBQVEsWUFBWSxLQUFLLFFBQVEsS0FBSztBQUFBLGdDQUVoRCxFQUNOO0FBQUE7QUFBQSx1Q0FFMkIsS0FBSyxzQkFBc0IsQ0FBQyxJQUFJLGdCQUFnQixNQUFNO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLElBTTNGO0FBQUEsSUFFUSxxQkFBcUIsSUFBa0M7QUFDN0QsVUFBSSxDQUFDLEdBQUksUUFBTztBQUNoQixhQUFPO0FBQUEsdUNBQzRCLEdBQUcsSUFBSTtBQUFBLHNDQUNSLEdBQUcsS0FBSztBQUFBLHFDQUNULEdBQUcsSUFBSTtBQUFBO0FBQUE7QUFBQSxJQUcxQztBQUFBLElBRVEscUJBQTZCO0FBQ25DLFlBQU0sUUFBUSxnQkFBZ0IsSUFBSSxDQUFDLFFBQVE7QUFDekMsY0FBTSxPQUFPLEtBQUssWUFBWSxJQUFJLEVBQUU7QUFDcEMsY0FBTSxZQUFZLElBQUksT0FBTyxLQUFLLFNBQVM7QUFDM0MsY0FBTSxVQUFVLEtBQUssaUJBQWlCO0FBQ3RDLGNBQU0sUUFBUSxJQUFJLFFBQVE7QUFFMUIsZUFBTztBQUFBO0FBQUE7QUFBQSw4QkFHaUIsWUFBWSxlQUFlLEVBQUUsSUFBSSxLQUFLLFlBQVksZ0JBQWdCLEVBQUU7QUFBQSw0QkFDdEUsSUFBSSxFQUFFO0FBQUE7QUFBQTtBQUFBO0FBQUEsY0FLcEIsS0FBSyxZQUNELDJGQUNBLEVBQ047QUFBQTtBQUFBO0FBQUEsd0NBRzRCLElBQUksWUFBWSxTQUFNLElBQUksV0FBVztBQUFBLHVDQUN0QyxJQUFJLEtBQUs7QUFBQSxxQ0FDWCxJQUFJLFFBQVE7QUFBQTtBQUFBLGdCQUdqQyxLQUFLLFlBQ0QsNkRBQ0EsU0FBUyxPQUFPLElBQUksS0FBSyx5QkFDL0I7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLE1BS1YsQ0FBQyxFQUFFLEtBQUssRUFBRTtBQUVWLGFBQU87QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxvQ0FVeUIsS0FBSztBQUFBO0FBQUE7QUFBQTtBQUFBLElBSXZDO0FBQUEsSUFFUSxtQkFBMkI7QUFDakMsWUFBTSxZQUFZLFdBQVcsSUFBSSxDQUFDLFFBQVE7QUFDeEMsY0FBTSxPQUFPLHFCQUFxQixHQUFHO0FBQ3JDLGVBQU87QUFBQTtBQUFBLDZEQUVnRCxLQUFLLEtBQUssS0FBSyxLQUFLLEtBQUs7QUFBQSxrQkFDcEUsS0FBSyxXQUFXO0FBQUE7QUFBQTtBQUFBLE1BRzlCLENBQUMsRUFBRSxLQUFLLEVBQUU7QUFFVixhQUFPO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSx1Q0FvQjRCLFNBQVM7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLElBSzlDO0FBQUEsSUFFUSxrQkFBd0I7QUFDOUIsV0FBSyxLQUNGLGNBQWMsb0JBQW9CLEdBQ2pDLGlCQUFpQixTQUFTLE1BQU0sS0FBSyxlQUFlLENBQUM7QUFFekQsV0FBSyxLQUFLLGNBQWMsa0JBQWtCLEdBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUMzRSxhQUFLLGFBQWEseUJBQXlCO0FBQzNDLHFCQUFhLFFBQVEsUUFBUTtBQUM3QixhQUFLLGlCQUFpQjtBQUN0QixhQUFLLE9BQU87QUFBQSxNQUNkLENBQUM7QUFFRCxXQUFLLGVBQWU7QUFBQSxJQUN0QjtBQUFBLElBRVEsaUJBQXVCO0FBQzdCLFdBQUssS0FBSyxjQUFjLGtCQUFrQixHQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDM0UscUJBQWEsUUFBUSxRQUFRO0FBQzdCLGFBQUssbUJBQW1CO0FBQ3hCLGFBQUssaUJBQWlCO0FBQ3RCLGFBQUssT0FBTztBQUFBLE1BQ2QsQ0FBQztBQUVELFdBQUssS0FBSyxjQUFjLGlCQUFpQixHQUFHLGlCQUFpQixTQUFTLENBQUMsTUFBTTtBQUMzRSxZQUFJLEVBQUUsV0FBVyxFQUFFLGVBQWU7QUFDaEMsdUJBQWEsUUFBUSxRQUFRO0FBQzdCLGVBQUssbUJBQW1CO0FBQ3hCLGVBQUssaUJBQWlCO0FBQ3RCLGVBQUssT0FBTztBQUFBLFFBQ2Q7QUFBQSxNQUNGLENBQUM7QUFFRCxXQUFLLEtBQUssaUJBQW9DLGtCQUFrQixFQUFFLFFBQVEsQ0FBQyxRQUFRO0FBQ2pGLFlBQUksaUJBQWlCLFNBQVMsTUFBTTtBQUNsQyxnQkFBTSxLQUFLLElBQUksUUFBUTtBQUN2QixjQUFJLEdBQUksTUFBSyxTQUFTLEVBQUU7QUFBQSxRQUMxQixDQUFDO0FBQUEsTUFDSCxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsZUFBZSxLQUFvQixNQUEwQjtBQUNuRSxXQUFLLEtBQUssY0FBYyxtQkFBbUIsR0FBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQzVFLGFBQUssYUFBYSx5QkFBeUI7QUFDM0MscUJBQWEsUUFBUSxZQUFZO0FBQ2pDLGFBQUssbUJBQW1CO0FBQ3hCLGFBQUssT0FBTztBQUFBLE1BQ2QsQ0FBQztBQUVELFdBQUssS0FBSyxjQUFjLFlBQVksR0FBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQ3JFLGFBQUssYUFBYSx5QkFBeUI7QUFDM0MscUJBQWEsUUFBUSxRQUFRO0FBQzdCLGFBQUssaUJBQWlCO0FBQ3RCLGFBQUssT0FBTztBQUFBLE1BQ2QsQ0FBQztBQUVELFdBQUssS0FBSyxjQUFjLFdBQVcsR0FBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQ3BFLHFCQUFhLFdBQVc7QUFDeEIsYUFBSyxPQUFPO0FBQUEsTUFDZCxDQUFDO0FBR0QsV0FBSyxLQUFLLGlCQUFvQyxjQUFjLEVBQUUsUUFBUSxDQUFDLFFBQVE7QUFDN0UsWUFBSSxpQkFBaUIsU0FBUyxNQUFNO0FBQ2xDLGdCQUFNLFFBQVEsSUFBSSxRQUFRO0FBQzFCLGNBQUksQ0FBQyxTQUFTLElBQUksU0FBVTtBQUM1Qix1QkFBYSxRQUFRLFlBQVk7QUFDakMsZUFBSyxjQUFjO0FBQ25CLGVBQUssV0FBVztBQUNoQixlQUFLLHdCQUF3QjtBQUM3QixjQUFJLFVBQVUsYUFBYTtBQUN6QixpQkFBSyxzQkFBc0IsS0FBSywrQkFBK0IsR0FBRztBQUFBLFVBQ3BFO0FBQ0EsZUFBSyxlQUFlO0FBQ3BCLGVBQUssT0FBTztBQUFBLFFBQ2QsQ0FBQztBQUFBLE1BQ0gsQ0FBQztBQUdELFdBQUssS0FBSyxpQkFBb0Msa0JBQWtCLEVBQUUsUUFBUSxDQUFDLFFBQVE7QUFDakYsWUFBSSxpQkFBaUIsU0FBUyxNQUFNO0FBQ2xDLGdCQUFNLFdBQVcsSUFBSSxRQUFRO0FBQzdCLGNBQUksQ0FBQyxTQUFVO0FBQ2YsY0FBSSxLQUFLLGdCQUFnQixVQUFVO0FBQ2pDLHlCQUFhLFFBQVEsUUFBUTtBQUM3QixpQkFBSyxpQkFBaUI7QUFDdEIsaUJBQUssZUFBZTtBQUNwQixpQkFBSyxtQkFBbUI7QUFDeEIsaUJBQUssV0FBVztBQUNoQixpQkFBSyxPQUFPO0FBQUEsVUFDZCxXQUFXLEtBQUssZ0JBQWdCLGFBQWE7QUFDM0MsaUJBQUsseUJBQXlCLEtBQUssTUFBTSxRQUFRO0FBQUEsVUFDbkQ7QUFBQSxRQUNGLENBQUM7QUFBQSxNQUNILENBQUM7QUFHRCxXQUFLLEtBQUssaUJBQW9DLGFBQWEsRUFBRSxRQUFRLENBQUMsUUFBUTtBQUM1RSxZQUFJLGlCQUFpQixTQUFTLE1BQU07QUFDbEMsY0FBSSxJQUFJLFNBQVU7QUFDbEIsdUJBQWEsUUFBUSxRQUFRO0FBQzdCLGVBQUssZUFBZSxJQUFJLFFBQVE7QUFDaEMsZUFBSyxXQUFXO0FBQ2hCLGVBQUssT0FBTztBQUFBLFFBQ2QsQ0FBQztBQUFBLE1BQ0gsQ0FBQztBQUVELFdBQUssS0FBSyxpQkFBb0Msa0JBQWtCLEVBQUUsUUFBUSxDQUFDLFFBQVE7QUFDakYsWUFBSSxpQkFBaUIsU0FBUyxNQUFNO0FBQ2xDLGNBQUksSUFBSSxTQUFVO0FBQ2xCLHVCQUFhLFFBQVEsUUFBUTtBQUM3QixlQUFLLG1CQUFtQixJQUFJLFFBQVEsWUFBWTtBQUNoRCxlQUFLLFdBQVc7QUFDaEIsZUFBSyxPQUFPO0FBQUEsUUFDZCxDQUFDO0FBQUEsTUFDSCxDQUFDO0FBRUQsV0FBSyxLQUFLLGNBQWMsb0JBQW9CLEdBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUM3RSxhQUFLLG1CQUFtQixLQUFLLElBQUk7QUFBQSxNQUNuQyxDQUFDO0FBRUQsV0FBSyxLQUFLLGNBQWMsa0JBQWtCLEdBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUMzRSxxQkFBYSxRQUFRLFlBQVk7QUFDakMsYUFBSyxpQkFBaUIsS0FBSywyQkFBMkIsR0FBRztBQUN6RCxhQUFLLGVBQWU7QUFDcEIsYUFBSyxtQkFBbUI7QUFDeEIsYUFBSyxXQUFXO0FBQ2hCLGFBQUssT0FBTztBQUFBLE1BQ2QsQ0FBQztBQUVELFdBQUssS0FBSyxjQUFjLGtCQUFrQixHQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDM0UscUJBQWEsUUFBUSxZQUFZO0FBQ2pDLGFBQUssY0FBYztBQUNuQixhQUFLLFdBQVc7QUFDaEIsYUFBSyx3QkFBd0I7QUFDN0IsYUFBSyxlQUFlO0FBQ3BCLGFBQUssT0FBTztBQUFBLE1BQ2QsQ0FBQztBQUdELFdBQUssS0FBSyxpQkFBb0MscUJBQXFCLEVBQUUsUUFBUSxDQUFDLFFBQVE7QUFDcEYsWUFBSSxpQkFBaUIsU0FBUyxNQUFNO0FBQ2xDLGdCQUFNLEtBQUssSUFBSSxRQUFRO0FBQ3ZCLGNBQUksQ0FBQyxNQUFNLElBQUksU0FBVTtBQUN6Qix1QkFBYSxRQUFRLFFBQVE7QUFDN0IsZUFBSyx3QkFBd0I7QUFDN0IsZUFBSyxXQUFXO0FBQ2hCLGVBQUssT0FBTztBQUFBLFFBQ2QsQ0FBQztBQUFBLE1BQ0gsQ0FBQztBQUVELFdBQUssS0FBSyxpQkFBb0Msd0JBQXdCLEVBQUUsUUFBUSxDQUFDLFFBQVE7QUFDdkYsWUFBSSxpQkFBaUIsU0FBUyxNQUFNO0FBQ2xDLGdCQUFNLGNBQWMsSUFBSSxRQUFRO0FBQ2hDLGNBQUksQ0FBQyxlQUFlLElBQUksU0FBVTtBQUNsQyxlQUFLLG9CQUFvQixLQUFLLE1BQU0sV0FBVztBQUFBLFFBQ2pELENBQUM7QUFBQSxNQUNILENBQUM7QUFFRCxXQUFLLEtBQUssY0FBYyxxQkFBcUIsR0FBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQzlFLHFCQUFhLFFBQVEsWUFBWTtBQUNqQyxhQUFLLGNBQWM7QUFDbkIsYUFBSyxzQkFBc0IsS0FBSywrQkFBK0IsR0FBRztBQUNsRSxhQUFLLFdBQVc7QUFDaEIsYUFBSyxlQUFlO0FBQ3BCLGFBQUssT0FBTztBQUFBLE1BQ2QsQ0FBQztBQUdELFdBQUssS0FBSyxjQUFjLG9CQUFvQixHQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDN0UscUJBQWEsUUFBUSxZQUFZO0FBQ2pDLGFBQUssc0JBQXNCLEtBQUssK0JBQStCLEdBQUc7QUFDbEUsYUFBSyxXQUFXO0FBQ2hCLGFBQUssT0FBTztBQUFBLE1BQ2QsQ0FBQztBQUVELFdBQUssS0FBSyxjQUFjLGdCQUFnQixHQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDekUsYUFBSyxZQUFZO0FBQ2pCLGFBQUssY0FBYztBQUNuQixhQUFLLFdBQVc7QUFDaEIscUJBQWEsUUFBUSxlQUFlLEVBQUUsUUFBUSxLQUFLLENBQUM7QUFDcEQsbUJBQVcsS0FBSyxrQkFBa0I7QUFDbEMsYUFBSyxjQUFjO0FBQ25CLGFBQUssT0FBTztBQUFBLE1BQ2QsQ0FBQztBQUdELFdBQUssS0FBSyxjQUFpQyxnQkFBZ0IsR0FBRyxpQkFBaUIsU0FBUyxDQUFDLE1BQU07QUFDN0YsY0FBTSxTQUFVLEVBQUUsY0FBb0MsUUFBUTtBQUM5RCxZQUFJLE9BQVEsTUFBSyxTQUFTLE1BQU07QUFBQSxNQUNsQyxDQUFDO0FBRUQsV0FBSyxLQUFLLGNBQWMscUJBQXFCLEdBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUM5RSxxQkFBYSxRQUFRLFlBQVk7QUFDakMsYUFBSyxtQkFBbUI7QUFDeEIsYUFBSyxPQUFPO0FBQUEsTUFDZCxDQUFDO0FBRUQsV0FBSyxlQUFlO0FBQUEsSUFDdEI7QUFBQSxJQUVRLG1CQUFtQixLQUFvQixNQUEwQjtBQUN2RSxZQUFNLFNBQVMsSUFBSSxRQUFRLEtBQUssQ0FBQyxNQUFNLEVBQUUsT0FBTyxLQUFLLGNBQWM7QUFDbkUsVUFBSSxDQUFDLFVBQVUsQ0FBQyxLQUFLLGdCQUFnQixDQUFDLEtBQUssaUJBQWtCO0FBRTdELFlBQU0sZUFBZSxPQUFPLFFBQVEsS0FBSyxDQUFDLE1BQU0sRUFBRSxPQUFPLEtBQUssZ0JBQWdCO0FBQzlFLFVBQUksQ0FBQyxhQUFjO0FBRW5CLFlBQU0sWUFBWSxLQUFLLGlCQUFpQixPQUFPO0FBQy9DLFlBQU0sY0FBYyxhQUFhO0FBRWpDLFVBQUksYUFBYSxhQUFhO0FBQzVCLFlBQUksQ0FBQyxLQUFLLGlCQUFpQixTQUFTLE9BQU8sRUFBRSxHQUFHO0FBQzlDLGVBQUssaUJBQWlCLEtBQUssT0FBTyxFQUFFO0FBQ3BDLGVBQUssU0FBUyxTQUFTO0FBQUEsUUFDekI7QUFDQSxhQUFLLFdBQVc7QUFBQSxVQUNkLE1BQU07QUFBQSxVQUNOLE9BQU8sZ0JBQWEscUJBQXFCLE9BQU8sSUFBSSxFQUFFLEtBQUs7QUFBQSxVQUMzRCxNQUFNLE9BQU87QUFBQSxRQUNmO0FBQ0EscUJBQWEsUUFBUSxhQUFhO0FBQ2xDLHFCQUFhLFFBQVEsY0FBYyxFQUFFLFFBQVEsS0FBSyxDQUFDO0FBQ25ELG1CQUFXLEtBQUssY0FBYyxFQUFFLE9BQU8sTUFBTSxPQUFPLElBQUksQ0FBQztBQUN6RCxhQUFLLGNBQWM7QUFDbkIsYUFBSyxPQUFPO0FBQ1o7QUFBQSxNQUNGO0FBRUEsbUJBQWEsUUFBUSxPQUFPO0FBQzVCLFVBQUksQ0FBQyxhQUFhLENBQUMsYUFBYTtBQUM5QixhQUFLLFdBQVc7QUFBQSxVQUNkLE1BQU07QUFBQSxVQUNOLE9BQU87QUFBQSxVQUNQLE1BQU0sR0FBRyxhQUFhLElBQUk7QUFBQSxRQUM1QjtBQUFBLE1BQ0YsV0FBVyxDQUFDLFdBQVc7QUFDckIsY0FBTSxnQkFBZ0IscUJBQXFCLEtBQUssWUFBWSxFQUFFO0FBQzlELGFBQUssV0FBVztBQUFBLFVBQ2QsTUFBTTtBQUFBLFVBQ04sT0FBTztBQUFBLFVBQ1AsTUFBTSx5REFBeUQsYUFBYSw2Q0FBNkMsT0FBTyxTQUFTO0FBQUEsUUFDM0k7QUFBQSxNQUNGLE9BQU87QUFDTCxhQUFLLFdBQVc7QUFBQSxVQUNkLE1BQU07QUFBQSxVQUNOLE9BQU87QUFBQSxVQUNQLE1BQU0sYUFBYTtBQUFBLFFBQ3JCO0FBQUEsTUFDRjtBQUNBLFdBQUssT0FBTztBQUFBLElBQ2Q7QUFBQSxJQUVRLG9CQUNOLEtBQ0EsTUFDQSxhQUNNO0FBQ04sVUFBSSxDQUFDLEtBQUssdUJBQXVCO0FBQy9CLHFCQUFhLFFBQVEsUUFBUTtBQUM3QixhQUFLLFdBQVc7QUFBQSxVQUNkLE1BQU07QUFBQSxVQUNOLE9BQU87QUFBQSxVQUNQLE1BQU07QUFBQSxRQUNSO0FBQ0EsYUFBSyxPQUFPO0FBQ1o7QUFBQSxNQUNGO0FBRUEsWUFBTSxPQUFPLElBQUksT0FBTyxLQUFLLENBQUMsTUFBTSxFQUFFLE9BQU8sS0FBSyxxQkFBcUI7QUFDdkUsVUFBSSxDQUFDLEtBQU07QUFFWCxVQUFJLEtBQUssZ0JBQWdCLGFBQWE7QUFDcEMsWUFBSSxDQUFDLEtBQUssZ0JBQWdCLFNBQVMsS0FBSyxFQUFFLEdBQUc7QUFDM0MsZUFBSyxnQkFBZ0IsS0FBSyxLQUFLLEVBQUU7QUFDakMsZUFBSyxTQUFTLFNBQVM7QUFBQSxRQUN6QjtBQUNBLGFBQUssd0JBQXdCO0FBQzdCLGFBQUssV0FBVztBQUFBLFVBQ2QsTUFBTTtBQUFBLFVBQ04sT0FBTyx1QkFBb0IsS0FBSyxjQUFjO0FBQUEsVUFDOUMsTUFBTSxLQUFLO0FBQUEsUUFDYjtBQUNBLHFCQUFhLFFBQVEsYUFBYTtBQUNsQyxtQkFBVyxLQUFLLGdCQUFnQixFQUFFLE9BQU8sS0FBSyxPQUFPLEtBQUssT0FBTyxTQUFTLENBQUM7QUFDM0UsYUFBSyxjQUFjO0FBQ25CLGFBQUssT0FBTztBQUFBLE1BQ2QsT0FBTztBQUNMLHFCQUFhLFFBQVEsT0FBTztBQUM1QixhQUFLLFdBQVc7QUFBQSxVQUNkLE1BQU07QUFBQSxVQUNOLE9BQU87QUFBQSxVQUNQLE1BQU0sd0VBQXdFLEtBQUssYUFBYTtBQUFBLFFBQ2xHO0FBQ0EsYUFBSyxPQUFPO0FBQUEsTUFDZDtBQUFBLElBQ0Y7QUFBQSxJQUVRLHlCQUNOLEtBQ0EsTUFDQSxVQUNNO0FBQ04sWUFBTSxXQUFXLElBQUksVUFBVSxLQUFLLG1CQUFtQjtBQUN2RCxVQUFJLENBQUMsU0FBVTtBQUVmLFVBQUksS0FBSyxrQkFBa0IsU0FBUyxTQUFTLEVBQUUsR0FBRztBQUNoRDtBQUFBLE1BQ0Y7QUFFQSxVQUFJLGFBQWEsU0FBUyxtQkFBbUI7QUFDM0MsYUFBSyxrQkFBa0IsS0FBSyxTQUFTLEVBQUU7QUFDdkMsYUFBSyxTQUFTLFNBQVM7QUFDdkIsYUFBSyxXQUFXO0FBQUEsVUFDZCxNQUFNO0FBQUEsVUFDTixPQUFPO0FBQUEsVUFDUCxNQUFNLFNBQVM7QUFBQSxRQUNqQjtBQUNBLHFCQUFhLFFBQVEsYUFBYTtBQUNsQyxxQkFBYSxRQUFRLGNBQWMsRUFBRSxRQUFRLEtBQUssQ0FBQztBQUNuRCxtQkFBVyxLQUFLLGNBQWMsRUFBRSxPQUFPLE1BQU0sT0FBTyxLQUFLLENBQUM7QUFDMUQsYUFBSyxjQUFjO0FBQ25CLGFBQUssT0FBTztBQUFBLE1BQ2QsT0FBTztBQUNMLHFCQUFhLFFBQVEsT0FBTztBQUM1QixhQUFLLFdBQVc7QUFBQSxVQUNkLE1BQU07QUFBQSxVQUNOLE9BQU87QUFBQSxVQUNQLE1BQU0sU0FBUztBQUFBLFFBQ2pCO0FBQ0EsYUFBSyxPQUFPO0FBQUEsTUFDZDtBQUFBLElBQ0Y7QUFBQSxJQUVRLG1CQUF5QjtBQUMvQixZQUFNLFFBQVEsS0FBSyxLQUFLLGNBQTJCLGVBQWU7QUFDbEUsWUFBTSxNQUFNLEtBQUssS0FBSyxjQUE2QixhQUFhO0FBQ2hFLFVBQUksQ0FBQyxTQUFTLENBQUMsSUFBSztBQUVwQixZQUFNLE1BQU0sS0FBSyxrQkFBa0I7QUFDbkMsWUFBTSxPQUFPLEtBQUssWUFBWSxJQUFJLEVBQUU7QUFDcEMsWUFBTSxZQUFZLE1BQU0sc0JBQXNCO0FBRTlDLFVBQUksYUFBYSxTQUFTLEdBQUcsVUFBVSxLQUFLLEVBQUU7QUFDOUMsVUFBSSxhQUFhLFVBQVUsR0FBRyxVQUFVLE1BQU0sRUFBRTtBQUNoRCxVQUFJLGFBQWEsV0FBVyxPQUFPLFVBQVUsS0FBSyxJQUFJLFVBQVUsTUFBTSxFQUFFO0FBRXhFLFlBQU0sUUFBa0IsQ0FBQztBQUN6QixpQkFBVyxRQUFRLElBQUksUUFBUTtBQUM3QixZQUFJLENBQUMsS0FBSyxnQkFBZ0IsU0FBUyxLQUFLLEVBQUUsRUFBRztBQUM3QyxjQUFNLFNBQVMsTUFBTTtBQUFBLFVBQ25CLHVCQUF1QixLQUFLLEVBQUU7QUFBQSxRQUNoQztBQUNBLGNBQU0sVUFBVSxNQUFNO0FBQUEsVUFDcEIsMEJBQTBCLEtBQUssV0FBVztBQUFBLFFBQzVDO0FBQ0EsWUFBSSxDQUFDLFVBQVUsQ0FBQyxRQUFTO0FBRXpCLGNBQU0sS0FBSyxPQUFPLHNCQUFzQjtBQUN4QyxjQUFNLEtBQUssUUFBUSxzQkFBc0I7QUFDekMsY0FBTSxLQUFLLEdBQUcsUUFBUSxVQUFVO0FBQ2hDLGNBQU0sS0FBSyxHQUFHLE1BQU0sR0FBRyxTQUFTLE1BQU0sVUFBVTtBQUNoRCxjQUFNLEtBQUssR0FBRyxPQUFPLFVBQVU7QUFDL0IsY0FBTSxLQUFLLEdBQUcsTUFBTSxHQUFHLFNBQVMsTUFBTSxVQUFVO0FBQ2hELGNBQU0sTUFBTSxLQUFLLE1BQU07QUFFdkIsY0FBTTtBQUFBLFVBQ0osY0FBYyxFQUFFLElBQUksRUFBRSxNQUFNLEVBQUUsSUFBSSxFQUFFLEtBQUssRUFBRSxJQUFJLEVBQUUsS0FBSyxFQUFFLElBQUksRUFBRTtBQUFBLFFBQ2hFO0FBQ0EsY0FBTTtBQUFBLFVBQ0osY0FBYyxFQUFFLElBQUksRUFBRSxNQUFNLEVBQUUsSUFBSSxFQUFFLEtBQUssRUFBRSxJQUFJLEVBQUUsS0FBSyxFQUFFLElBQUksRUFBRTtBQUFBLFFBQ2hFO0FBQUEsTUFDRjtBQUVBLFVBQUksWUFBWSxNQUFNLEtBQUssRUFBRTtBQUFBLElBQy9CO0FBQUEsRUFDRjs7O0FWenBDQSxpQkFBZSxZQUEyQjtBQUN4QyxRQUFJLFNBQVMsT0FBTyxPQUFPO0FBQ3pCLFVBQUk7QUFDRixjQUFNLFNBQVMsTUFBTTtBQUFBLE1BQ3ZCLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUVBLFVBQU0sYUFBYSxTQUFTLGVBQWUsYUFBYTtBQUN4RCxVQUFNLFNBQVMsU0FBUyxlQUFlLFNBQVM7QUFDaEQsUUFBSSxDQUFDLGNBQWMsQ0FBQyxRQUFRO0FBQzFCLFlBQU0sSUFBSSxNQUFNLGlEQUFpRDtBQUFBLElBQ25FO0FBRUEsVUFBTSxZQUFZLE1BQU0sbUJBQW1CO0FBRTNDLFVBQU0sWUFBWSxJQUFJLFVBQVU7QUFDaEMsVUFBTSxPQUFPLElBQUksZUFBQUMsUUFBTyxLQUFLO0FBQUEsTUFDM0IsTUFBTSxlQUFBQSxRQUFPO0FBQUEsTUFDYixRQUFRO0FBQUEsTUFDUixpQkFBaUI7QUFBQSxNQUNqQixPQUFPO0FBQUEsUUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLFFBQ25CLE9BQU8sT0FBTztBQUFBLFFBQ2QsUUFBUSxPQUFPO0FBQUEsTUFDakI7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOLFdBQVc7QUFBQSxRQUNYLGNBQWM7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsT0FBTyxDQUFDLFNBQVM7QUFBQSxJQUNuQixDQUFDO0FBR0QsU0FBSyxPQUFPLEtBQUssU0FBUyxNQUFNO0FBQzlCLFlBQU0sU0FBUyxLQUFLO0FBQ3BCLFVBQUksUUFBUTtBQUNWLGVBQU8saUJBQWlCLG9CQUFvQixDQUFDLFVBQVU7QUFDckQsZ0JBQU0sZUFBZTtBQUFBLFFBQ3ZCLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRixDQUFDO0FBR0QsVUFBTSxhQUFhLE1BQU07QUFDdkIsV0FBSyxhQUFhLHlCQUF5QjtBQUMzQyxhQUFPLG9CQUFvQixlQUFlLFVBQVU7QUFDcEQsYUFBTyxvQkFBb0IsV0FBVyxVQUFVO0FBQUEsSUFDbEQ7QUFDQSxXQUFPLGlCQUFpQixlQUFlLFlBQVksRUFBRSxTQUFTLEtBQUssQ0FBQztBQUNwRSxXQUFPLGlCQUFpQixXQUFXLFlBQVksRUFBRSxTQUFTLEtBQUssQ0FBQztBQUVoRSxVQUFNLG1CQUFtQixNQUFNO0FBQzdCLFVBQUksQ0FBQyxHQUFJO0FBQ1QsYUFBTyxPQUFPO0FBQUEsUUFDWixPQUFPO0FBQUEsVUFDTCxRQUFRLEdBQUcsVUFBVTtBQUFBLFVBQ3JCLE9BQU8sR0FBRyxTQUFTO0FBQUEsVUFDbkIsT0FBTztBQUFBLFVBQ1AsUUFBUTtBQUFBLFlBQ04sY0FBYyxHQUFHLGdCQUFnQjtBQUFBLFlBQ2pDLE9BQU8sR0FBRyxlQUFlO0FBQUEsWUFDekIsZ0JBQWdCLEdBQUcsc0JBQXNCO0FBQUEsWUFDekMsWUFBWSxnQkFBZ0I7QUFBQSxZQUM1QixnQkFBZ0IsR0FBRyx1QkFBdUI7QUFBQSxVQUM1QztBQUFBLFFBQ0Y7QUFBQSxRQUNBLElBQUksU0FBaUI7QUFDbkIsZ0JBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sVUFBVSxFQUFFLENBQUM7QUFDbEQsZ0JBQU0sS0FBSyxVQUFVO0FBQ3JCLG1CQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixzQkFBVSxlQUFlLEVBQUU7QUFBQSxVQUM3QjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLFFBQVE7QUFDTixlQUFLLE1BQU0sTUFBTSxXQUFXO0FBQUEsUUFDOUI7QUFBQSxRQUNBLFNBQVM7QUFDUCxlQUFLLE1BQU0sT0FBTyxXQUFXO0FBQUEsUUFDL0I7QUFBQSxRQUNBLFNBQVMsUUFBZ0I7QUFDdkIsYUFBRyxTQUFTLE1BQU07QUFBQSxRQUNwQjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBRUEsVUFBTSxLQUFLLElBQUksVUFBVSxRQUFRLFdBQVcsZ0JBQWdCO0FBQzVELHFCQUFpQjtBQUVqQixVQUFNLHNCQUFzQixvQkFBb0IsTUFBTSxHQUFHLFlBQVksQ0FBQztBQUN0RSxXQUFPLGlCQUFpQixnQkFBZ0IsTUFBTTtBQUM1QywwQkFBb0I7QUFBQSxJQUN0QixDQUFDO0FBQUEsRUFDSDtBQUVBLE9BQUssVUFBVTsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
