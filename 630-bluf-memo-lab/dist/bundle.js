(() => {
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

  // src/data/memos.ts
  var SPRINT_DURATION_SECONDS = 180;
  var MEMO_SCENARIOS = [
    {
      id: "cloud-cost-spike",
      shortLabel: "1. Cloud",
      from: "DevOps Lead (Samira)",
      to: "CFO & Exec Team",
      messySubject: "Re: Fwd: AWS bill?? Quick thoughts from last week",
      blufTitle: "Q4 Cloud Spend Reduction Plan",
      draftWordCount: 412,
      blufWordCount: 74,
      baselineMeters: {
        clarity: 22,
        conciseness: 18,
        tone: 28
      },
      tiles: [
        {
          id: "m1-bluf",
          category: "bluf",
          draftText: "we really need approval on an $18k/mo Reserved Instance commitment by Friday to cut cloud spend 34%",
          blufText: "Approve $18k/mo Reserved Instance commitment by Friday to cut cloud spend 34%.",
          wrongSlotHint: "This is the buried core decision \u2014 place it in the BLUF Opening slot!"
        },
        {
          id: "m1-met-1",
          category: "metric",
          draftText: "our monthly compute bill drops from $54k to $35.6k starting next cycle",
          blufText: "Reduce monthly compute bill from $54k to $35.6k starting next billing cycle.",
          wrongSlotHint: "Supporting numbers belong in the Key Metrics parallel bullet slots."
        },
        {
          id: "m1-met-2",
          category: "metric",
          draftText: "capping staging autoscaling at 6 nodes stops $4.2k/mo of idle burn",
          blufText: "Cap staging autoscaling at 6 nodes to eliminate $4.2k/mo in idle burn.",
          wrongSlotHint: "This quantifiable impact belongs in a Key Metrics bullet slot."
        },
        {
          id: "m1-met-3",
          category: "metric",
          draftText: "keeps 99.95% API uptime with zero customer-facing migration downtime",
          blufText: "Maintain 99.95% API uptime with zero customer-facing migration downtime.",
          wrongSlotHint: "Place uptime metrics in the Key Metrics parallel bullet slots."
        },
        {
          id: "m1-action",
          category: "action",
          draftText: "approve Option B (1-year Reserved Instances + staging cap) by Friday 2 PM",
          blufText: "Approve Option B (1-yr Reserved Instances + staging cap) by Friday 2 PM.",
          wrongSlotHint: "This is the concrete next step \u2014 place it in Recommended Action!"
        }
      ],
      toneTraps: [
        {
          id: "m1-tone-1",
          passiveText: "As I already mentioned three times in Slack, Marketing blew up our budget",
          cleanText: "Recent campaign traffic exceeded our Q3 compute forecast",
          coachNote: "Trimmed blame into neutral root-cause framing (+18% Tone)"
        },
        {
          id: "m1-tone-2",
          passiveText: "Obviously, if Finance actually reads this before Friday, we stop burning cash",
          cleanText: "Decision needed by Friday 2 PM to lock in next-cycle savings",
          coachNote: "Replaced sarcasm with clear deadline (+18% Tone)"
        }
      ],
      paragraphs: [
        [
          { type: "text", content: "Hi all \u2014 sorry for the long note, it has been a chaotic week after the promo push. " },
          { type: "tone", trapId: "m1-tone-1" },
          { type: "text", content: ", and our staging clusters were left wide open over the weekend. On the plus side, " },
          { type: "tile", tileId: "m1-met-2" },
          { type: "text", content: "." }
        ],
        [
          { type: "text", content: "Anyway, buried beneath all the logs, " },
          { type: "tile", tileId: "m1-bluf" },
          { type: "text", content: ". If we move quickly, " },
          { type: "tile", tileId: "m1-met-1" },
          { type: "text", content: " while the migration " },
          { type: "tile", tileId: "m1-met-3" },
          { type: "text", content: "." }
        ],
        [
          { type: "tone", trapId: "m1-tone-2" },
          { type: "text", content: ". To wrap up, please " },
          { type: "tile", tileId: "m1-action" },
          { type: "text", content: " so we can lock in the rate. Thanks!" }
        ]
      ],
      execUpdate: {
        execRole: "CFO",
        execName: "Maya Chen",
        avatarPath: "assets/sprites/exec_cfo.png",
        alertMessage: "Board wants a budget-neutral Q4 angle \u2014 slot our 42-day payback metric!",
        triggerAfterPlacements: 2,
        triggerSeconds: 14,
        tile: {
          id: "m1-exec",
          category: "exec",
          draftText: "Budget-Neutral Payback: $18k commitment pays back in 42 days via $18.4k/mo savings.",
          blufText: "Budget-Neutral Payback: $18k commitment pays back in 42 days via $18.4k/mo savings.",
          wrongSlotHint: "Place urgent leadership updates in the highlighted Exec Addendum slot!"
        }
      }
    },
    {
      id: "launch-timeline-slip",
      shortLabel: "2. Launch",
      from: "Product Ops (Jordan)",
      to: "VP of Eng & CEO",
      messySubject: "v2.4 status... some friction with QA and mobile",
      blufTitle: "v2.4 Launch Date Adjustment",
      draftWordCount: 386,
      blufWordCount: 71,
      baselineMeters: {
        clarity: 26,
        conciseness: 20,
        tone: 24
      },
      tiles: [
        {
          id: "m2-bluf",
          category: "bluf",
          draftText: "we should shift v2.4 public launch from Oct 14 to Oct 21 to fix two P0 checkout bugs",
          blufText: "Shift v2.4 public launch from Oct 14 to Oct 21 to resolve two P0 checkout bugs.",
          wrongSlotHint: "Lead with the core decision \u2014 drag this into the BLUF Opening slot!"
        },
        {
          id: "m2-met-1",
          category: "metric",
          draftText: "fixes 2 P0 payment-retry failures hitting 8.4% of mobile checkout sessions",
          blufText: "Resolve 2 P0 payment-retry failures affecting 8.4% of mobile checkouts.",
          wrongSlotHint: "Place impact metrics into the Key Metrics bullet slots."
        },
        {
          id: "m2-met-2",
          category: "metric",
          draftText: "runs a full 48-hour load test at 12,000 req/min before public rollout",
          blufText: "Complete 48-hour load validation at 12,000 req/min prior to GA rollout.",
          wrongSlotHint: "Validation milestones belong in the Key Metrics bullet slots."
        },
        {
          id: "m2-met-3",
          category: "metric",
          draftText: "keeps Oct 14 enterprise beta live for 15 pilot accounts on the web flow",
          blufText: "Keep Oct 14 enterprise beta live for 15 pilot accounts on web checkout.",
          wrongSlotHint: "Mitigation scope belongs in the Key Metrics bullet slots."
        },
        {
          id: "m2-action",
          category: "action",
          draftText: "approve Oct 21 GA date and notify pilot customers by 4 PM today",
          blufText: "Approve Oct 21 GA date and send pilot customer notice by 4 PM today.",
          wrongSlotHint: "Put the concrete owner action in the Recommended Action slot!"
        }
      ],
      toneTraps: [
        {
          id: "m2-tone-1",
          passiveText: "Per my last email, QA sat on these tickets all week instead of flagging them",
          cleanText: "Two P0 checkout defects surfaced during final mobile regression testing",
          coachNote: "Removed finger-pointing for objective status (+19% Tone)"
        },
        {
          id: "m2-tone-2",
          passiveText: "Hopefully leadership gets that we cannot magically ship broken code",
          cleanText: "A 5-day buffer protects checkout conversion and enterprise SLAs",
          coachNote: "Converted defensive wording into business impact (+19% Tone)"
        }
      ],
      paragraphs: [
        [
          { type: "text", content: "Team, quick brain dump before standup. " },
          { type: "tone", trapId: "m2-tone-1" },
          { type: "text", content: ". Right now the patch " },
          { type: "tile", tileId: "m2-met-1" },
          { type: "text", content: ", and we still need time so the team " },
          { type: "tile", tileId: "m2-met-2" },
          { type: "text", content: "." }
        ],
        [
          { type: "text", content: "Because of that, " },
          { type: "tile", tileId: "m2-bluf" },
          { type: "text", content: ". The good news is this plan still " },
          { type: "tile", tileId: "m2-met-3" },
          { type: "text", content: "." }
        ],
        [
          { type: "tone", trapId: "m2-tone-2" },
          { type: "text", content: ". Next step is to " },
          { type: "tile", tileId: "m2-action" },
          { type: "text", content: ". Let me know ASAP." }
        ]
      ],
      execUpdate: {
        execRole: "VP of Eng",
        execName: "Devon Park",
        avatarPath: "assets/sprites/exec_vpeng.png",
        alertMessage: "Need a hard 48h engineering checkpoint so we know Oct 21 is locked!",
        triggerAfterPlacements: 2,
        triggerSeconds: 14,
        tile: {
          id: "m2-exec",
          category: "exec",
          draftText: "48h Checkpoint: Engineering delivers P0 patch sign-off by Wednesday 5 PM.",
          blufText: "48h Checkpoint: Engineering delivers P0 patch sign-off by Wednesday 5 PM.",
          wrongSlotHint: "Snap the VP of Eng checkpoint into the golden Exec Addendum slot!"
        }
      }
    },
    {
      id: "vendor-audit-escalation",
      shortLabel: "3. Audit",
      from: "Security Ops (Elena)",
      to: "COO & Legal",
      messySubject: "URGENT?? DataPulse audit mess \u2014 please read!",
      blufTitle: "DataPulse SOC 2 Audit Escalation",
      draftWordCount: 428,
      blufWordCount: 76,
      baselineMeters: {
        clarity: 20,
        conciseness: 16,
        tone: 22
      },
      tiles: [
        {
          id: "m3-bluf",
          category: "bluf",
          draftText: "pause DataPulse PII sync today and approve a 30-day bridge to VaultMetric",
          blufText: "Pause DataPulse PII sync today and approve 30-day bridge to VaultMetric.",
          wrongSlotHint: "This is the headline decision \u2014 slot it into BLUF Opening!"
        },
        {
          id: "m3-met-1",
          category: "metric",
          draftText: "protects 142,000 customer records by halting non-compliant sync in 2 hours",
          blufText: "Protect 142,000 customer records by halting non-compliant sync within 2 hours.",
          wrongSlotHint: "Risk scope figures belong in the Key Metrics parallel bullets."
        },
        {
          id: "m3-met-2",
          category: "metric",
          draftText: "bridges to SOC 2 Type II vendor VaultMetric at $6.5k/mo ($1.2k/mo savings)",
          blufText: "Bridge to SOC 2 Type II vendor VaultMetric at $6.5k/mo ($1.2k under budget).",
          wrongSlotHint: "Cost comparison belongs in the Key Metrics parallel bullets."
        },
        {
          id: "m3-met-3",
          category: "metric",
          draftText: "completes automated schema transfer in 10 business days with zero reporting gaps",
          blufText: "Complete automated schema transfer in 10 business days with zero data gaps.",
          wrongSlotHint: "Timeline metrics belong in the Key Metrics parallel bullets."
        },
        {
          id: "m3-action",
          category: "action",
          draftText: "authorize immediate PII pause and sign VaultMetric bridge order today",
          blufText: "Authorize immediate PII sync pause and execute VaultMetric bridge order today.",
          wrongSlotHint: "Slot this concrete sign-off step into Recommended Action!"
        }
      ],
      toneTraps: [
        {
          id: "m3-tone-1",
          passiveText: "Frankly, Procurement ignored our red flags when they rushed this contract",
          cleanText: "DataPulse SOC 2 Type II renewal lapsed 14 days past contractual deadline",
          coachNote: "Shifted from internal blame to factual compliance gap (+20% Tone)"
        },
        {
          id: "m3-tone-2",
          passiveText: "Unless Legal wants to explain a breach to customers, sign this immediately",
          cleanText: "Pausing sync today keeps our Q4 enterprise audit fully compliant",
          coachNote: "Replaced alarmist threat with calm compliance rationale (+20% Tone)"
        }
      ],
      paragraphs: [
        [
          { type: "text", content: "Hi everyone, flagging a stressful compliance issue. " },
          { type: "tone", trapId: "m3-tone-1" },
          { type: "text", content: ". Switching over " },
          { type: "tile", tileId: "m3-met-2" },
          { type: "text", content: " and " },
          { type: "tile", tileId: "m3-met-3" },
          { type: "text", content: "." }
        ],
        [
          { type: "text", content: "Bottom line after reviewing logs: we need to " },
          { type: "tile", tileId: "m3-bluf" },
          { type: "text", content: ". Taking action now " },
          { type: "tile", tileId: "m3-met-1" },
          { type: "text", content: "." }
        ],
        [
          { type: "tone", trapId: "m3-tone-2" },
          { type: "text", content: ". Please " },
          { type: "tile", tileId: "m3-action" },
          { type: "text", content: " so Ops can cut over cleanly." }
        ]
      ],
      execUpdate: {
        execRole: "COO",
        execName: "Priya Nair",
        avatarPath: "assets/sprites/exec_coo.png",
        alertMessage: "Customer Success needs talking points \u2014 add our zero-downtime notice!",
        triggerAfterPlacements: 2,
        triggerSeconds: 14,
        tile: {
          id: "m3-exec",
          category: "exec",
          draftText: "Comms Addendum: Zero customer-facing downtime; CS FAQ ready for enterprise accounts.",
          blufText: "Comms Addendum: Zero customer-facing downtime; CS FAQ ready for enterprise accounts.",
          wrongSlotHint: "Place the COO update in the highlighted Exec Addendum slot!"
        }
      }
    }
  ];

  // src/canvasBg.ts
  var DeskBackdrop = class {
    canvas;
    ctx;
    bgImage;
    bgReady = false;
    particles = [];
    width = 1280;
    height = 720;
    elapsed = 0;
    alertFlash = 0;
    constructor(canvas) {
      this.canvas = canvas;
      const context = canvas.getContext("2d");
      if (!context) {
        throw new Error("Could not acquire 2D canvas context");
      }
      this.ctx = context;
      this.bgImage = new Image();
      this.bgImage.onload = () => {
        this.bgReady = true;
      };
      this.bgImage.src = "assets/backgrounds/desk_workspace.png";
      this.resize();
      window.addEventListener("resize", this.handleResize);
    }
    handleResize = () => {
      this.resize();
    };
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.max(1, Math.floor(this.width * dpr));
      this.canvas.height = Math.max(1, Math.floor(this.height * dpr));
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    spawnBurst(x, y, palette, count = 18) {
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.45;
        const speed = 75 + Math.random() * 190;
        const maxLife = 0.55 + Math.random() * 0.45;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 40,
          size: 4 + Math.random() * 5,
          color: palette[i % palette.length],
          alpha: 1,
          life: 0,
          maxLife,
          rotation: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 9
        });
      }
    }
    triggerAlertFlash() {
      this.alertFlash = 0.85;
    }
    step(dt) {
      this.elapsed += dt;
      if (this.alertFlash > 0) {
        this.alertFlash = Math.max(0, this.alertFlash - dt * 1.4);
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 290 * dt;
        p.rotation += p.vr * dt;
        p.alpha = 1 - p.life / p.maxLife;
      }
    }
    render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.clearRect(0, 0, w, h);
      if (this.bgReady && this.bgImage.naturalWidth > 0) {
        const imgW = this.bgImage.naturalWidth;
        const imgH = this.bgImage.naturalHeight;
        const scale = Math.max(w / imgW, h / imgH);
        const drawW = imgW * scale;
        const drawH = imgH * scale;
        const dx = (w - drawW) * 0.5;
        const dy = (h - drawH) * 0.5;
        ctx.drawImage(this.bgImage, dx, dy, drawW, drawH);
      } else {
        ctx.fillStyle = "#cbd8e4";
        ctx.fillRect(0, 0, w, h);
      }
      const shimmerAlpha = 0.045 + Math.sin(this.elapsed * 1.3) * 0.02;
      ctx.strokeStyle = `rgba(37, 99, 235, ${shimmerAlpha.toFixed(3)})`;
      ctx.lineWidth = 1;
      const gridStep = 48;
      const offset = this.elapsed * 6 % gridStep;
      ctx.beginPath();
      for (let x = offset; x < w; x += gridStep) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let y = offset; y < h; y += gridStep) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();
      if (this.alertFlash > 0) {
        const grad = ctx.createRadialGradient(
          w * 0.5,
          h * 0.5,
          Math.min(w, h) * 0.3,
          w * 0.5,
          h * 0.5,
          Math.max(w, h) * 0.65
        );
        grad.addColorStop(0, "rgba(245, 158, 11, 0)");
        grad.addColorStop(1, `rgba(245, 158, 11, ${(this.alertFlash * 0.32).toFixed(3)})`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }
      for (const p of this.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size * 0.5, -p.size * 0.35, p.size, p.size * 0.7);
        ctx.restore();
      }
    }
    dispose() {
      window.removeEventListener("resize", this.handleResize);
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

  // src/sound.ts
  var SoundController = class {
    audio = createAudio({
      bgmVolume: 0.24,
      sfxVolume: 0.65,
      muteStorageKey: "bluf_memo_lab_muted",
      defaultSfxMinGapMs: 40
    });
    loaded = false;
    unlocked = false;
    bgmPending = false;
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/bgm_workspace.mp3",
        pick: "assets/audio/tile_pick.wav",
        snap: "assets/audio/tile_snap.wav",
        wrong: "assets/audio/tile_wrong.wav",
        trim: "assets/audio/tone_trim.wav",
        alert: "assets/audio/exec_alert.wav",
        complete: "assets/audio/memo_complete.wav",
        win: "assets/audio/briefing_win.wav",
        click: "assets/audio/ui_click.wav"
      });
      if (this.unlocked && this.bgmPending) {
        this.audio.playBgm("bgm", { loop: true, fadeMs: 600 });
        this.bgmPending = false;
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      this.unlocked = true;
      if (this.loaded) {
        this.audio.playBgm("bgm", { loop: true, fadeMs: 600 });
      } else {
        this.bgmPending = true;
        void this.preload();
      }
    }
    play(key, rate = 1) {
      if (!this.unlocked) {
        this.audio.unlock();
        this.unlocked = true;
      }
      this.audio.playSfx(key, { rate, jitter: 0.04 });
    }
    toggleMute() {
      this.audio.toggleMute();
      return this.audio.isMuted();
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/main.ts
  var BASE_SLOTS = [
    {
      slotId: "slot-bluf",
      category: "bluf",
      tag: "BLUF",
      placeholder: "Drop or click the buried Core Ask here...",
      groupLabel: "1. Opening \u2014 Bottom Line Up Front"
    },
    {
      slotId: "slot-metric-0",
      category: "metric",
      tag: "METRIC 1",
      placeholder: "Parallel bullet: key cost, risk, or timeline figure...",
      groupLabel: "2. Supporting Metrics (Parallel Bullets)"
    },
    {
      slotId: "slot-metric-1",
      category: "metric",
      tag: "METRIC 2",
      placeholder: "Parallel bullet: supporting operational metric..."
    },
    {
      slotId: "slot-metric-2",
      category: "metric",
      tag: "METRIC 3",
      placeholder: "Parallel bullet: impact or mitigation metric..."
    },
    {
      slotId: "slot-action",
      category: "action",
      tag: "ACTION",
      placeholder: "Drop or click the calm Recommended Action...",
      groupLabel: "3. Recommended Action"
    }
  ];
  var EXEC_SLOT = {
    slotId: "slot-exec",
    category: "exec",
    tag: "EXEC ADD",
    placeholder: "Drop or click the Urgent Executive Update here!",
    groupLabel: "4. Executive Priority Addendum (Urgent)"
  };
  var BlufMemoGame = class {
    backdrop;
    sound;
    // Core state
    screen = "title";
    paused = false;
    score = 0;
    bestScore = 0;
    memoIndex = 0;
    timeRemaining = SPRINT_DURATION_SECONDS;
    memoElapsed = 0;
    memoCompletedFlag = false;
    // Per-memo state
    placedBySlot = /* @__PURE__ */ new Map();
    placedTileIds = /* @__PURE__ */ new Set();
    cleanedTrapIds = /* @__PURE__ */ new Set();
    execUpdateVisible = false;
    selectedTileId = null;
    runResults = [];
    // Drag state
    draggingTile = null;
    dragStartX = 0;
    dragStartY = 0;
    isDraggingActive = false;
    hoveredSlotId = null;
    // Toast timer
    coachTimer = null;
    rafId = 0;
    lastTimestamp = 0;
    // DOM refs
    hudBar = document.getElementById("hud-bar");
    workspaceEl = document.getElementById("workspace");
    titleOverlay = document.getElementById("title-overlay");
    resultsOverlay = document.getElementById("results-overlay");
    draftSubjectEl = document.getElementById("draft-subject");
    draftFromEl = document.getElementById("draft-from");
    draftWordsEl = document.getElementById("draft-words");
    toneCounterEl = document.getElementById("tone-counter");
    draftBodyEl = document.getElementById("draft-body");
    blufTitleEl = document.getElementById("bluf-title");
    blufGridEl = document.getElementById("bluf-grid");
    execAlertBox = document.getElementById("exec-alert-box");
    execAvatarEl = document.getElementById("exec-avatar");
    execNameEl = document.getElementById("exec-name");
    execMessageEl = document.getElementById("exec-message");
    execTileTrayEl = document.getElementById("exec-tile-tray");
    coachToastEl = document.getElementById("coach-toast");
    approvedBannerEl = document.getElementById("memo-approved-banner");
    approvedSubEl = document.getElementById("approved-sub");
    nextMemoBtn = document.getElementById("next-memo-btn");
    timerValueEl = document.getElementById("timer-value");
    timerPillEl = document.getElementById("timer-pill");
    scoreValueEl = document.getElementById("score-value");
    muteBtn = document.getElementById("mute-btn");
    muteIconEl = document.getElementById("mute-icon");
    dragGhostEl = document.getElementById("drag-ghost");
    bestScoreBadgeEl = document.getElementById("best-score-badge");
    stepperEl = document.getElementById("memo-stepper");
    constructor() {
      const canvas = document.getElementById("bg-canvas");
      this.backdrop = new DeskBackdrop(canvas);
      this.sound = new SoundController();
      void this.sound.preload();
      this.bindEvents();
      this.updateMuteIcon();
      void this.hydrateBestScore();
      this.exposeWindowHandle();
      this.lastTimestamp = performance.now();
      this.rafId = requestAnimationFrame(this.loop);
    }
    async hydrateBestScore() {
      const stored = await loadState("bluf_best_score", 0);
      if (Number.isFinite(stored) && stored > 0) {
        this.bestScore = stored;
        this.bestScoreBadgeEl.textContent = `Best Score: ${this.bestScore}`;
        this.bestScoreBadgeEl.classList.remove("hidden");
      }
    }
    bindEvents() {
      document.getElementById("start-btn")?.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.play("click");
        this.startRun();
      });
      document.getElementById("play-again-btn")?.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.play("click");
        this.startRun();
      });
      this.nextMemoBtn.addEventListener("click", () => {
        this.sound.play("click");
        this.advanceToNextMemo();
      });
      this.muteBtn.addEventListener("click", () => {
        this.sound.toggleMute();
        this.updateMuteIcon();
      });
      window.addEventListener("pointermove", this.handlePointerMove);
      window.addEventListener("pointerup", this.handlePointerUp);
      window.addEventListener("pointercancel", this.handlePointerCancel);
      window.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          this.clearSelection();
        }
      });
    }
    updateMuteIcon() {
      const muted = this.sound.isMuted();
      this.muteIconEl.innerHTML = muted ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>' : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>';
    }
    currentMemo() {
      return MEMO_SCENARIOS[Math.min(this.memoIndex, MEMO_SCENARIOS.length - 1)];
    }
    findTileById(tileId) {
      const memo = this.currentMemo();
      if (memo.execUpdate.tile.id === tileId) return memo.execUpdate.tile;
      return memo.tiles.find((t) => t.id === tileId);
    }
    startRun() {
      this.screen = "playing";
      this.paused = false;
      this.score = 0;
      this.memoIndex = 0;
      this.timeRemaining = SPRINT_DURATION_SECONDS;
      this.runResults = [];
      this.titleOverlay.classList.add("hidden");
      this.resultsOverlay.classList.add("hidden");
      this.hudBar.classList.remove("hidden");
      this.workspaceEl.classList.remove("hidden");
      this.loadMemo(0);
      this.updateHud();
      this.syncWindowHandle();
    }
    loadMemo(index) {
      this.memoIndex = index;
      this.memoElapsed = 0;
      this.memoCompletedFlag = false;
      this.placedBySlot.clear();
      this.placedTileIds.clear();
      this.cleanedTrapIds.clear();
      this.execUpdateVisible = false;
      this.selectedTileId = null;
      this.approvedBannerEl.classList.add("hidden");
      this.execAlertBox.classList.add("hidden");
      this.hideCoachToast();
      const memo = this.currentMemo();
      this.draftSubjectEl.textContent = memo.messySubject;
      this.draftFromEl.textContent = `From: ${memo.from} \u2192 ${memo.to}`;
      this.blufTitleEl.textContent = memo.blufTitle;
      this.renderStepper();
      this.renderDraft();
      this.renderBlufGrid();
      this.updateClarityMeters();
      this.updateDraftMeta();
      this.syncWindowHandle();
    }
    renderStepper() {
      const pills = this.stepperEl.querySelectorAll(".step-pill");
      pills.forEach((pill, i) => {
        pill.classList.remove("active", "done");
        if (i < this.memoIndex) {
          pill.classList.add("done");
        } else if (i === this.memoIndex) {
          pill.classList.add("active");
        }
      });
    }
    renderDraft() {
      const memo = this.currentMemo();
      this.draftBodyEl.innerHTML = "";
      for (const para of memo.paragraphs) {
        const pEl = document.createElement("p");
        pEl.className = "draft-paragraph";
        for (const seg of para) {
          if (seg.type === "text") {
            pEl.appendChild(document.createTextNode(seg.content));
          } else if (seg.type === "tile") {
            const tile = this.findTileById(seg.tileId);
            if (!tile) continue;
            const span = document.createElement("span");
            span.className = "draft-tile";
            if (this.placedTileIds.has(tile.id)) span.classList.add("placed");
            if (this.selectedTileId === tile.id) span.classList.add("selected");
            span.dataset.tileId = tile.id;
            span.textContent = tile.draftText;
            span.addEventListener("pointerdown", (ev) => this.onTilePointerDown(ev, tile));
            pEl.appendChild(span);
          } else if (seg.type === "tone") {
            const trap = memo.toneTraps.find((t) => t.id === seg.trapId);
            if (!trap) continue;
            const span = document.createElement("span");
            const cleaned = this.cleanedTrapIds.has(trap.id);
            span.className = cleaned ? "tone-trap cleaned" : "tone-trap";
            span.dataset.trapId = trap.id;
            span.textContent = cleaned ? trap.cleanText : trap.passiveText;
            if (!cleaned) {
              span.title = "Click to trim passive-aggressive wording into calm professional prose";
              span.addEventListener("click", (ev) => this.onToneTrapClick(ev, trap.id));
            }
            pEl.appendChild(span);
          }
        }
        this.draftBodyEl.appendChild(pEl);
      }
    }
    renderBlufGrid() {
      const slots = this.execUpdateVisible ? [...BASE_SLOTS, EXEC_SLOT] : [...BASE_SLOTS];
      this.blufGridEl.innerHTML = "";
      for (const cfg of slots) {
        if (cfg.groupLabel) {
          const label = document.createElement("div");
          label.className = "slot-group-label";
          label.textContent = cfg.groupLabel;
          this.blufGridEl.appendChild(label);
        }
        const slotEl = document.createElement("div");
        slotEl.className = `bluf-slot slot-${cfg.category}`;
        slotEl.dataset.slotId = cfg.slotId;
        slotEl.dataset.category = cfg.category;
        const placed = this.placedBySlot.get(cfg.slotId);
        if (placed) {
          slotEl.classList.add("filled");
        } else if (this.selectedTileId) {
          const sel = this.findTileById(this.selectedTileId);
          if (sel) {
            slotEl.classList.add("drop-ready");
          }
        }
        const tagEl = document.createElement("span");
        tagEl.className = "slot-tag";
        tagEl.textContent = placed ? "\u2713 " + cfg.tag : cfg.tag;
        const textEl = document.createElement("span");
        textEl.className = placed ? "slot-content" : "slot-placeholder";
        textEl.textContent = placed ? placed.blufText : cfg.placeholder;
        slotEl.appendChild(tagEl);
        slotEl.appendChild(textEl);
        if (!placed) {
          slotEl.addEventListener("click", () => this.onSlotClick(cfg));
        }
        this.blufGridEl.appendChild(slotEl);
      }
    }
    triggerExecUpdate() {
      if (this.execUpdateVisible || this.memoCompletedFlag) return;
      this.execUpdateVisible = true;
      const memo = this.currentMemo();
      const upd = memo.execUpdate;
      this.execAvatarEl.src = upd.avatarPath;
      this.execNameEl.textContent = `${upd.execRole} \u2014 ${upd.execName}`;
      this.execMessageEl.textContent = upd.alertMessage;
      this.renderExecTileTray();
      this.execAlertBox.classList.remove("hidden");
      this.renderBlufGrid();
      this.sound.play("alert");
      this.backdrop.triggerAlertFlash();
      this.showCoachToast(`Urgent ${upd.execRole} update arrived \u2014 slot the golden tile!`, "info");
      this.syncWindowHandle();
    }
    renderExecTileTray() {
      const tile = this.currentMemo().execUpdate.tile;
      this.execTileTrayEl.innerHTML = "";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "exec-priority-tile";
      const isPlaced = this.placedTileIds.has(tile.id);
      if (isPlaced) btn.classList.add("placed");
      if (this.selectedTileId === tile.id) btn.classList.add("selected");
      btn.textContent = isPlaced ? `\u2713 Slotted: ${tile.blufText}` : `\u26A1 ${tile.draftText}`;
      if (!isPlaced) {
        btn.addEventListener("pointerdown", (ev) => this.onTilePointerDown(ev, tile));
      }
      this.execTileTrayEl.appendChild(btn);
    }
    onTilePointerDown(ev, tile) {
      if (this.screen !== "playing" || this.memoCompletedFlag) return;
      if (this.placedTileIds.has(tile.id)) return;
      ev.preventDefault();
      this.draggingTile = tile;
      this.dragStartX = ev.clientX;
      this.dragStartY = ev.clientY;
      this.isDraggingActive = false;
    }
    handlePointerMove = (ev) => {
      if (!this.draggingTile) return;
      const dx = ev.clientX - this.dragStartX;
      const dy = ev.clientY - this.dragStartY;
      if (!this.isDraggingActive && Math.hypot(dx, dy) > 8) {
        this.isDraggingActive = true;
        this.sound.play("pick");
        this.dragGhostEl.textContent = this.draggingTile.blufText;
        this.dragGhostEl.classList.toggle("exec-ghost", this.draggingTile.category === "exec");
        this.dragGhostEl.classList.remove("hidden");
      }
      if (this.isDraggingActive) {
        this.dragGhostEl.style.left = `${ev.clientX}px`;
        this.dragGhostEl.style.top = `${ev.clientY}px`;
        const elUnder = document.elementFromPoint(ev.clientX, ev.clientY);
        const slotEl = elUnder?.closest(".bluf-slot:not(.filled)");
        const newSlotId = slotEl?.dataset.slotId ?? null;
        if (newSlotId !== this.hoveredSlotId) {
          this.hoveredSlotId = newSlotId;
          this.blufGridEl.querySelectorAll(".bluf-slot").forEach((el) => {
            el.classList.toggle(
              "drop-ready",
              el.dataset.slotId === this.hoveredSlotId
            );
          });
        }
      }
    };
    handlePointerUp = (ev) => {
      if (!this.draggingTile) return;
      const tile = this.draggingTile;
      this.draggingTile = null;
      if (this.isDraggingActive) {
        this.isDraggingActive = false;
        this.dragGhostEl.classList.add("hidden");
        const targetSlotId = this.hoveredSlotId;
        this.hoveredSlotId = null;
        if (targetSlotId) {
          const cfg = [...BASE_SLOTS, EXEC_SLOT].find((s) => s.slotId === targetSlotId);
          if (cfg) {
            this.attemptPlaceTile(tile, cfg, ev.clientX, ev.clientY);
            return;
          }
        }
        this.renderBlufGrid();
      } else {
        if (this.selectedTileId === tile.id) {
          this.clearSelection();
        } else {
          this.selectedTileId = tile.id;
          this.sound.play("pick");
          this.renderDraft();
          if (this.execUpdateVisible) this.renderExecTileTray();
          this.renderBlufGrid();
        }
      }
    };
    handlePointerCancel = () => {
      this.draggingTile = null;
      this.isDraggingActive = false;
      this.hoveredSlotId = null;
      this.dragGhostEl.classList.add("hidden");
    };
    onSlotClick(cfg) {
      if (this.screen !== "playing" || this.memoCompletedFlag) return;
      if (!this.selectedTileId) {
        this.showCoachToast("Select a blue text tile on the left first, then click a slot!", "info");
        return;
      }
      const tile = this.findTileById(this.selectedTileId);
      if (!tile) return;
      const slotEl = this.blufGridEl.querySelector(`[data-slot-id="${cfg.slotId}"]`);
      const rect = slotEl?.getBoundingClientRect();
      const cx = rect ? rect.left + rect.width * 0.5 : window.innerWidth * 0.7;
      const cy = rect ? rect.top + rect.height * 0.5 : window.innerHeight * 0.5;
      this.attemptPlaceTile(tile, cfg, cx, cy);
    }
    attemptPlaceTile(tile, cfg, fxX, fxY) {
      if (this.placedBySlot.has(cfg.slotId)) return;
      if (tile.category !== cfg.category) {
        this.sound.play("wrong");
        const slotEl = this.blufGridEl.querySelector(`[data-slot-id="${cfg.slotId}"]`);
        if (slotEl) {
          slotEl.classList.remove("shake");
          void slotEl.offsetWidth;
          slotEl.classList.add("shake");
        }
        this.showCoachToast(tile.wrongSlotHint, "warn");
        return;
      }
      this.placedBySlot.set(cfg.slotId, tile);
      this.placedTileIds.add(tile.id);
      this.selectedTileId = null;
      const points = tile.category === "exec" ? 250 : tile.category === "bluf" ? 200 : 120;
      this.score += points;
      this.sound.play("snap", tile.category === "exec" ? 1.15 : 1);
      this.backdrop.spawnBurst(
        fxX,
        fxY,
        tile.category === "exec" ? ["#f59e0b", "#fbbf24", "#10b981"] : ["#2563eb", "#10b981", "#60a5fa"],
        18
      );
      if (navigator.vibrate) navigator.vibrate(14);
      this.renderDraft();
      if (this.execUpdateVisible) this.renderExecTileTray();
      this.renderBlufGrid();
      this.updateClarityMeters();
      this.updateDraftMeta();
      this.updateHud();
      const memo = this.currentMemo();
      if (!this.execUpdateVisible && this.placedTileIds.size >= memo.execUpdate.triggerAfterPlacements) {
        this.triggerExecUpdate();
      }
      this.checkMemoComplete();
      this.syncWindowHandle();
    }
    onToneTrapClick(ev, trapId) {
      if (this.screen !== "playing" || this.memoCompletedFlag) return;
      if (this.cleanedTrapIds.has(trapId)) return;
      const memo = this.currentMemo();
      const trap = memo.toneTraps.find((t) => t.id === trapId);
      if (!trap) return;
      this.cleanedTrapIds.add(trapId);
      this.score += 150;
      this.sound.play("trim");
      this.backdrop.spawnBurst(ev.clientX, ev.clientY, ["#10b981", "#34d399", "#fbbf24"], 14);
      if (navigator.vibrate) navigator.vibrate(12);
      this.showCoachToast(trap.coachNote, "info");
      this.renderDraft();
      this.updateClarityMeters();
      this.updateDraftMeta();
      this.updateHud();
      this.checkMemoComplete();
      this.syncWindowHandle();
    }
    clearSelection() {
      if (!this.selectedTileId) return;
      this.selectedTileId = null;
      this.renderDraft();
      if (this.execUpdateVisible) this.renderExecTileTray();
      this.renderBlufGrid();
    }
    computeMeters() {
      const memo = this.currentMemo();
      const base = memo.baselineMeters;
      const totalTiles = memo.tiles.length + 1;
      const placedRatio = Math.min(1, this.placedTileIds.size / totalTiles);
      const hasBluf = this.placedBySlot.has("slot-bluf") ? 1 : 0;
      const toneRatio = memo.toneTraps.length > 0 ? this.cleanedTrapIds.size / memo.toneTraps.length : 1;
      const clarity = Math.round(base.clarity + (98 - base.clarity) * (hasBluf * 0.35 + placedRatio * 0.65));
      const conciseness = Math.round(base.conciseness + (96 - base.conciseness) * (placedRatio * 0.8 + toneRatio * 0.2));
      const tone = Math.round(base.tone + (100 - base.tone) * (toneRatio * 0.82 + placedRatio * 0.18));
      return {
        clarity: Math.min(100, clarity),
        conciseness: Math.min(100, conciseness),
        tone: Math.min(100, tone)
      };
    }
    updateClarityMeters() {
      const memo = this.currentMemo();
      const base = memo.baselineMeters;
      const now = this.computeMeters();
      this.setMeter("clarity", base.clarity, now.clarity);
      this.setMeter("concise", base.conciseness, now.conciseness);
      this.setMeter("tone", base.tone, now.tone);
    }
    setMeter(key, before, after) {
      const beforeEl = document.getElementById(`m-${key}-before`);
      const afterEl = document.getElementById(`m-${key}-after`);
      const baseBar = document.getElementById(`m-${key}-base`);
      const fillBar = document.getElementById(`m-${key}-fill`);
      beforeEl.textContent = `${before}%`;
      afterEl.textContent = `${after}%`;
      afterEl.classList.toggle("boosted", after > before + 10);
      baseBar.style.width = `${before}%`;
      fillBar.style.width = `${after}%`;
    }
    updateDraftMeta() {
      const memo = this.currentMemo();
      const totalItems = memo.tiles.length + 1 + memo.toneTraps.length;
      const doneItems = this.placedTileIds.size + this.cleanedTrapIds.size;
      const ratio = doneItems / totalItems;
      const currentWords = Math.round(
        memo.draftWordCount - (memo.draftWordCount - memo.blufWordCount) * ratio
      );
      this.draftWordsEl.textContent = `${memo.draftWordCount} \u2192 ${currentWords} words`;
      const remainingTraps = memo.toneTraps.length - this.cleanedTrapIds.size;
      if (remainingTraps > 0) {
        this.toneCounterEl.textContent = `${remainingTraps} tone trap${remainingTraps > 1 ? "s" : ""}`;
        this.toneCounterEl.classList.remove("clean");
      } else {
        this.toneCounterEl.textContent = "Tone Clean \u2713";
        this.toneCounterEl.classList.add("clean");
      }
    }
    checkMemoComplete() {
      if (this.memoCompletedFlag) return;
      const memo = this.currentMemo();
      const allBasePlaced = memo.tiles.every((t) => this.placedTileIds.has(t.id));
      const execPlaced = this.placedTileIds.has(memo.execUpdate.tile.id);
      const allToneClean = memo.toneTraps.every((t) => this.cleanedTrapIds.has(t.id));
      if (allBasePlaced && !this.execUpdateVisible) {
        this.triggerExecUpdate();
        return;
      }
      if (allBasePlaced && execPlaced && allToneClean) {
        this.memoCompletedFlag = true;
        const meters = this.computeMeters();
        const clarityGain = meters.clarity - memo.baselineMeters.clarity;
        this.score += 300;
        this.runResults.push({
          memoId: memo.id,
          title: memo.blufTitle,
          completed: true,
          beforeClarity: memo.baselineMeters.clarity,
          afterClarity: meters.clarity,
          beforeConcise: memo.baselineMeters.conciseness,
          afterConcise: meters.conciseness,
          beforeTone: memo.baselineMeters.tone,
          afterTone: meters.tone,
          execHandled: true
        });
        this.sound.play("complete");
        this.backdrop.spawnBurst(
          window.innerWidth * 0.72,
          window.innerHeight * 0.55,
          ["#10b981", "#2563eb", "#f59e0b", "#34d399"],
          36
        );
        this.approvedSubEl.textContent = `Clarity +${clarityGain}% \u2022 Conciseness ${meters.conciseness}% \u2022 Tone ${meters.tone}%`;
        this.nextMemoBtn.textContent = this.memoIndex < MEMO_SCENARIOS.length - 1 ? "Next Memo \u2192" : "View Briefing Results \u2192";
        this.approvedBannerEl.classList.remove("hidden");
        this.updateHud();
        this.syncWindowHandle();
      }
    }
    advanceToNextMemo() {
      if (this.memoIndex < MEMO_SCENARIOS.length - 1) {
        this.loadMemo(this.memoIndex + 1);
      } else {
        this.finishSprint(true);
      }
    }
    finishSprint(allCleared) {
      if (this.screen === "gameover") return;
      this.screen = "gameover";
      if (!allCleared && !this.memoCompletedFlag) {
        const memo = this.currentMemo();
        const meters = this.computeMeters();
        this.runResults.push({
          memoId: memo.id,
          title: memo.blufTitle,
          completed: false,
          beforeClarity: memo.baselineMeters.clarity,
          afterClarity: meters.clarity,
          beforeConcise: memo.baselineMeters.conciseness,
          afterConcise: meters.conciseness,
          beforeTone: memo.baselineMeters.tone,
          afterTone: meters.tone,
          execHandled: this.placedTileIds.has(memo.execUpdate.tile.id)
        });
      }
      const timeBonus = allCleared ? Math.round(this.timeRemaining * 5) : 0;
      this.score += timeBonus;
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        void saveState("bluf_best_score", this.bestScore);
      }
      const completedCount = this.runResults.filter((r) => r.completed).length;
      const avgClarityGain = this.runResults.length > 0 ? Math.round(
        this.runResults.reduce((sum, r) => sum + (r.afterClarity - r.beforeClarity), 0) / this.runResults.length
      ) : 0;
      let grade = "C";
      if (completedCount === 3 && this.timeRemaining >= 45) grade = "S";
      else if (completedCount === 3) grade = "A+";
      else if (completedCount === 2) grade = "B+";
      else if (completedCount === 1) grade = "B";
      document.getElementById("results-grade").textContent = grade;
      document.getElementById("results-eyebrow").textContent = allCleared ? "LEADERSHIP BRIEFING READY" : "BRIEFING STARTED \u2014 TIME UP";
      document.getElementById("results-title").textContent = allCleared ? "Executive Desk Cleared!" : `${completedCount} of ${MEMO_SCENARIOS.length} Memos Ready`;
      document.getElementById("results-summary").textContent = allCleared ? `All 3 memos transformed into crisp BLUF briefs with +${timeBonus} speed bonus!` : "The leadership briefing started \u2014 sharpen your BLUF extraction speed on the next sprint.";
      document.getElementById("res-score").textContent = String(this.score);
      document.getElementById("res-memos").textContent = `${completedCount} / ${MEMO_SCENARIOS.length}`;
      document.getElementById("res-clarity").textContent = `+${avgClarityGain}%`;
      document.getElementById("res-time").textContent = this.formatTime(this.timeRemaining);
      document.getElementById("results-best").textContent = `Best Score: ${this.bestScore}`;
      const listEl = document.getElementById("results-memo-list");
      listEl.innerHTML = "";
      for (let i = 0; i < MEMO_SCENARIOS.length; i++) {
        const scenario = MEMO_SCENARIOS[i];
        const res = this.runResults[i];
        const row = document.createElement("div");
        row.className = "res-memo-row";
        const name = document.createElement("span");
        name.className = "res-memo-name";
        name.textContent = `${i + 1}. ${scenario.blufTitle}`;
        const gain = document.createElement("span");
        if (res && res.completed) {
          gain.className = "res-memo-gain";
          gain.textContent = `Clarity ${res.beforeClarity}% \u2192 ${res.afterClarity}% \u2713`;
        } else if (res) {
          gain.className = "res-memo-gain incomplete";
          gain.textContent = `In Progress (${res.afterClarity}%)`;
        } else {
          gain.className = "res-memo-gain incomplete";
          gain.textContent = "Not Started";
        }
        row.appendChild(name);
        row.appendChild(gain);
        listEl.appendChild(row);
      }
      this.resultsOverlay.classList.remove("hidden");
      if (allCleared) {
        this.sound.play("win");
        this.backdrop.spawnBurst(
          window.innerWidth * 0.5,
          window.innerHeight * 0.35,
          ["#10b981", "#2563eb", "#f59e0b", "#ec4899"],
          48
        );
      } else {
        this.sound.play("alert");
      }
      this.updateHud();
      this.syncWindowHandle();
    }
    showCoachToast(msg, kind) {
      this.coachToastEl.textContent = msg;
      this.coachToastEl.className = `coach-toast ${kind}`;
      if (this.coachTimer !== null) {
        window.clearTimeout(this.coachTimer);
      }
      this.coachTimer = window.setTimeout(() => {
        this.hideCoachToast();
      }, 2800);
    }
    hideCoachToast() {
      this.coachToastEl.classList.add("hidden");
    }
    formatTime(sec) {
      const clamped = Math.max(0, Math.ceil(sec));
      const m = Math.floor(clamped / 60);
      const s = clamped % 60;
      return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    }
    updateHud() {
      this.timerValueEl.textContent = this.formatTime(this.timeRemaining);
      this.timerPillEl.classList.toggle("urgent", this.timeRemaining <= 30 && this.screen === "playing");
      this.scoreValueEl.textContent = String(this.score);
    }
    stepSimulation(dt) {
      this.backdrop.step(dt);
      if (this.screen === "playing" && !this.paused && !this.memoCompletedFlag) {
        this.timeRemaining = Math.max(0, this.timeRemaining - dt);
        this.memoElapsed += dt;
        const memo = this.currentMemo();
        if (!this.execUpdateVisible && this.memoElapsed >= memo.execUpdate.triggerSeconds) {
          this.triggerExecUpdate();
        }
        this.updateHud();
        if (this.timeRemaining <= 0) {
          this.finishSprint(false);
        }
      }
      this.syncWindowHandle();
    }
    loop = (timestamp) => {
      const dt = Math.min(0.05, Math.max(0, (timestamp - this.lastTimestamp) / 1e3));
      this.lastTimestamp = timestamp;
      this.stepSimulation(dt);
      this.backdrop.render();
      this.rafId = requestAnimationFrame(this.loop);
    };
    exposeWindowHandle() {
      window.game = {
        state: {
          screen: this.screen,
          score: this.score,
          lives: 3,
          memoIndex: this.memoIndex,
          memosCompleted: this.runResults.filter((r) => r.completed).length,
          timeRemaining: Math.round(this.timeRemaining * 10) / 10,
          clarity: 0,
          conciseness: 0,
          tone: 0,
          execUpdateActive: this.execUpdateVisible,
          player: { x: 0, y: 0 }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.ceil(seconds / 0.05));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.stepSimulation(dt);
          }
          this.backdrop.render();
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        start: () => {
          this.startRun();
        },
        restart: () => {
          this.startRun();
        }
      };
    }
    syncWindowHandle() {
      if (!window.game) return;
      const meters = this.computeMeters();
      window.game.state.screen = this.screen;
      window.game.state.score = this.score;
      window.game.state.memoIndex = this.memoIndex;
      window.game.state.memosCompleted = this.runResults.filter((r) => r.completed).length;
      window.game.state.timeRemaining = Math.round(this.timeRemaining * 10) / 10;
      window.game.state.clarity = meters.clarity;
      window.game.state.conciseness = meters.conciseness;
      window.game.state.tone = meters.tone;
      window.game.state.execUpdateActive = this.execUpdateVisible;
    }
    dispose() {
      cancelAnimationFrame(this.rafId);
      this.backdrop.dispose();
    }
  };
  document.addEventListener("DOMContentLoaded", () => {
    new BlufMemoGame();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi9zcmMvZGF0YS9tZW1vcy50cyIsICIuLi9zcmMvY2FudmFzQmcudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvc291bmQudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgTWVtb1NjZW5hcmlvIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgU1BSSU5UX0RVUkFUSU9OX1NFQ09ORFMgPSAxODA7XG5cbmV4cG9ydCBjb25zdCBNRU1PX1NDRU5BUklPUzogTWVtb1NjZW5hcmlvW10gPSBbXG4gIHtcbiAgICBpZDogJ2Nsb3VkLWNvc3Qtc3Bpa2UnLFxuICAgIHNob3J0TGFiZWw6ICcxLiBDbG91ZCcsXG4gICAgZnJvbTogJ0Rldk9wcyBMZWFkIChTYW1pcmEpJyxcbiAgICB0bzogJ0NGTyAmIEV4ZWMgVGVhbScsXG4gICAgbWVzc3lTdWJqZWN0OiAnUmU6IEZ3ZDogQVdTIGJpbGw/PyBRdWljayB0aG91Z2h0cyBmcm9tIGxhc3Qgd2VlaycsXG4gICAgYmx1ZlRpdGxlOiAnUTQgQ2xvdWQgU3BlbmQgUmVkdWN0aW9uIFBsYW4nLFxuICAgIGRyYWZ0V29yZENvdW50OiA0MTIsXG4gICAgYmx1ZldvcmRDb3VudDogNzQsXG4gICAgYmFzZWxpbmVNZXRlcnM6IHtcbiAgICAgIGNsYXJpdHk6IDIyLFxuICAgICAgY29uY2lzZW5lc3M6IDE4LFxuICAgICAgdG9uZTogMjgsXG4gICAgfSxcbiAgICB0aWxlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ20xLWJsdWYnLFxuICAgICAgICBjYXRlZ29yeTogJ2JsdWYnLFxuICAgICAgICBkcmFmdFRleHQ6ICd3ZSByZWFsbHkgbmVlZCBhcHByb3ZhbCBvbiBhbiAkMThrL21vIFJlc2VydmVkIEluc3RhbmNlIGNvbW1pdG1lbnQgYnkgRnJpZGF5IHRvIGN1dCBjbG91ZCBzcGVuZCAzNCUnLFxuICAgICAgICBibHVmVGV4dDogJ0FwcHJvdmUgJDE4ay9tbyBSZXNlcnZlZCBJbnN0YW5jZSBjb21taXRtZW50IGJ5IEZyaWRheSB0byBjdXQgY2xvdWQgc3BlbmQgMzQlLicsXG4gICAgICAgIHdyb25nU2xvdEhpbnQ6ICdUaGlzIGlzIHRoZSBidXJpZWQgY29yZSBkZWNpc2lvbiBcdTIwMTQgcGxhY2UgaXQgaW4gdGhlIEJMVUYgT3BlbmluZyBzbG90IScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ20xLW1ldC0xJyxcbiAgICAgICAgY2F0ZWdvcnk6ICdtZXRyaWMnLFxuICAgICAgICBkcmFmdFRleHQ6ICdvdXIgbW9udGhseSBjb21wdXRlIGJpbGwgZHJvcHMgZnJvbSAkNTRrIHRvICQzNS42ayBzdGFydGluZyBuZXh0IGN5Y2xlJyxcbiAgICAgICAgYmx1ZlRleHQ6ICdSZWR1Y2UgbW9udGhseSBjb21wdXRlIGJpbGwgZnJvbSAkNTRrIHRvICQzNS42ayBzdGFydGluZyBuZXh0IGJpbGxpbmcgY3ljbGUuJyxcbiAgICAgICAgd3JvbmdTbG90SGludDogJ1N1cHBvcnRpbmcgbnVtYmVycyBiZWxvbmcgaW4gdGhlIEtleSBNZXRyaWNzIHBhcmFsbGVsIGJ1bGxldCBzbG90cy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtMS1tZXQtMicsXG4gICAgICAgIGNhdGVnb3J5OiAnbWV0cmljJyxcbiAgICAgICAgZHJhZnRUZXh0OiAnY2FwcGluZyBzdGFnaW5nIGF1dG9zY2FsaW5nIGF0IDYgbm9kZXMgc3RvcHMgJDQuMmsvbW8gb2YgaWRsZSBidXJuJyxcbiAgICAgICAgYmx1ZlRleHQ6ICdDYXAgc3RhZ2luZyBhdXRvc2NhbGluZyBhdCA2IG5vZGVzIHRvIGVsaW1pbmF0ZSAkNC4yay9tbyBpbiBpZGxlIGJ1cm4uJyxcbiAgICAgICAgd3JvbmdTbG90SGludDogJ1RoaXMgcXVhbnRpZmlhYmxlIGltcGFjdCBiZWxvbmdzIGluIGEgS2V5IE1ldHJpY3MgYnVsbGV0IHNsb3QuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbTEtbWV0LTMnLFxuICAgICAgICBjYXRlZ29yeTogJ21ldHJpYycsXG4gICAgICAgIGRyYWZ0VGV4dDogJ2tlZXBzIDk5Ljk1JSBBUEkgdXB0aW1lIHdpdGggemVybyBjdXN0b21lci1mYWNpbmcgbWlncmF0aW9uIGRvd250aW1lJyxcbiAgICAgICAgYmx1ZlRleHQ6ICdNYWludGFpbiA5OS45NSUgQVBJIHVwdGltZSB3aXRoIHplcm8gY3VzdG9tZXItZmFjaW5nIG1pZ3JhdGlvbiBkb3dudGltZS4nLFxuICAgICAgICB3cm9uZ1Nsb3RIaW50OiAnUGxhY2UgdXB0aW1lIG1ldHJpY3MgaW4gdGhlIEtleSBNZXRyaWNzIHBhcmFsbGVsIGJ1bGxldCBzbG90cy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtMS1hY3Rpb24nLFxuICAgICAgICBjYXRlZ29yeTogJ2FjdGlvbicsXG4gICAgICAgIGRyYWZ0VGV4dDogJ2FwcHJvdmUgT3B0aW9uIEIgKDEteWVhciBSZXNlcnZlZCBJbnN0YW5jZXMgKyBzdGFnaW5nIGNhcCkgYnkgRnJpZGF5IDIgUE0nLFxuICAgICAgICBibHVmVGV4dDogJ0FwcHJvdmUgT3B0aW9uIEIgKDEteXIgUmVzZXJ2ZWQgSW5zdGFuY2VzICsgc3RhZ2luZyBjYXApIGJ5IEZyaWRheSAyIFBNLicsXG4gICAgICAgIHdyb25nU2xvdEhpbnQ6ICdUaGlzIGlzIHRoZSBjb25jcmV0ZSBuZXh0IHN0ZXAgXHUyMDE0IHBsYWNlIGl0IGluIFJlY29tbWVuZGVkIEFjdGlvbiEnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHRvbmVUcmFwczogW1xuICAgICAge1xuICAgICAgICBpZDogJ20xLXRvbmUtMScsXG4gICAgICAgIHBhc3NpdmVUZXh0OiAnQXMgSSBhbHJlYWR5IG1lbnRpb25lZCB0aHJlZSB0aW1lcyBpbiBTbGFjaywgTWFya2V0aW5nIGJsZXcgdXAgb3VyIGJ1ZGdldCcsXG4gICAgICAgIGNsZWFuVGV4dDogJ1JlY2VudCBjYW1wYWlnbiB0cmFmZmljIGV4Y2VlZGVkIG91ciBRMyBjb21wdXRlIGZvcmVjYXN0JyxcbiAgICAgICAgY29hY2hOb3RlOiAnVHJpbW1lZCBibGFtZSBpbnRvIG5ldXRyYWwgcm9vdC1jYXVzZSBmcmFtaW5nICgrMTglIFRvbmUpJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbTEtdG9uZS0yJyxcbiAgICAgICAgcGFzc2l2ZVRleHQ6ICdPYnZpb3VzbHksIGlmIEZpbmFuY2UgYWN0dWFsbHkgcmVhZHMgdGhpcyBiZWZvcmUgRnJpZGF5LCB3ZSBzdG9wIGJ1cm5pbmcgY2FzaCcsXG4gICAgICAgIGNsZWFuVGV4dDogJ0RlY2lzaW9uIG5lZWRlZCBieSBGcmlkYXkgMiBQTSB0byBsb2NrIGluIG5leHQtY3ljbGUgc2F2aW5ncycsXG4gICAgICAgIGNvYWNoTm90ZTogJ1JlcGxhY2VkIHNhcmNhc20gd2l0aCBjbGVhciBkZWFkbGluZSAoKzE4JSBUb25lKScsXG4gICAgICB9LFxuICAgIF0sXG4gICAgcGFyYWdyYXBoczogW1xuICAgICAgW1xuICAgICAgICB7IHR5cGU6ICd0ZXh0JywgY29udGVudDogJ0hpIGFsbCBcdTIwMTQgc29ycnkgZm9yIHRoZSBsb25nIG5vdGUsIGl0IGhhcyBiZWVuIGEgY2hhb3RpYyB3ZWVrIGFmdGVyIHRoZSBwcm9tbyBwdXNoLiAnIH0sXG4gICAgICAgIHsgdHlwZTogJ3RvbmUnLCB0cmFwSWQ6ICdtMS10b25lLTEnIH0sXG4gICAgICAgIHsgdHlwZTogJ3RleHQnLCBjb250ZW50OiAnLCBhbmQgb3VyIHN0YWdpbmcgY2x1c3RlcnMgd2VyZSBsZWZ0IHdpZGUgb3BlbiBvdmVyIHRoZSB3ZWVrZW5kLiBPbiB0aGUgcGx1cyBzaWRlLCAnIH0sXG4gICAgICAgIHsgdHlwZTogJ3RpbGUnLCB0aWxlSWQ6ICdtMS1tZXQtMicgfSxcbiAgICAgICAgeyB0eXBlOiAndGV4dCcsIGNvbnRlbnQ6ICcuJyB9LFxuICAgICAgXSxcbiAgICAgIFtcbiAgICAgICAgeyB0eXBlOiAndGV4dCcsIGNvbnRlbnQ6ICdBbnl3YXksIGJ1cmllZCBiZW5lYXRoIGFsbCB0aGUgbG9ncywgJyB9LFxuICAgICAgICB7IHR5cGU6ICd0aWxlJywgdGlsZUlkOiAnbTEtYmx1ZicgfSxcbiAgICAgICAgeyB0eXBlOiAndGV4dCcsIGNvbnRlbnQ6ICcuIElmIHdlIG1vdmUgcXVpY2tseSwgJyB9LFxuICAgICAgICB7IHR5cGU6ICd0aWxlJywgdGlsZUlkOiAnbTEtbWV0LTEnIH0sXG4gICAgICAgIHsgdHlwZTogJ3RleHQnLCBjb250ZW50OiAnIHdoaWxlIHRoZSBtaWdyYXRpb24gJyB9LFxuICAgICAgICB7IHR5cGU6ICd0aWxlJywgdGlsZUlkOiAnbTEtbWV0LTMnIH0sXG4gICAgICAgIHsgdHlwZTogJ3RleHQnLCBjb250ZW50OiAnLicgfSxcbiAgICAgIF0sXG4gICAgICBbXG4gICAgICAgIHsgdHlwZTogJ3RvbmUnLCB0cmFwSWQ6ICdtMS10b25lLTInIH0sXG4gICAgICAgIHsgdHlwZTogJ3RleHQnLCBjb250ZW50OiAnLiBUbyB3cmFwIHVwLCBwbGVhc2UgJyB9LFxuICAgICAgICB7IHR5cGU6ICd0aWxlJywgdGlsZUlkOiAnbTEtYWN0aW9uJyB9LFxuICAgICAgICB7IHR5cGU6ICd0ZXh0JywgY29udGVudDogJyBzbyB3ZSBjYW4gbG9jayBpbiB0aGUgcmF0ZS4gVGhhbmtzIScgfSxcbiAgICAgIF0sXG4gICAgXSxcbiAgICBleGVjVXBkYXRlOiB7XG4gICAgICBleGVjUm9sZTogJ0NGTycsXG4gICAgICBleGVjTmFtZTogJ01heWEgQ2hlbicsXG4gICAgICBhdmF0YXJQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvZXhlY19jZm8ucG5nJyxcbiAgICAgIGFsZXJ0TWVzc2FnZTogJ0JvYXJkIHdhbnRzIGEgYnVkZ2V0LW5ldXRyYWwgUTQgYW5nbGUgXHUyMDE0IHNsb3Qgb3VyIDQyLWRheSBwYXliYWNrIG1ldHJpYyEnLFxuICAgICAgdHJpZ2dlckFmdGVyUGxhY2VtZW50czogMixcbiAgICAgIHRyaWdnZXJTZWNvbmRzOiAxNCxcbiAgICAgIHRpbGU6IHtcbiAgICAgICAgaWQ6ICdtMS1leGVjJyxcbiAgICAgICAgY2F0ZWdvcnk6ICdleGVjJyxcbiAgICAgICAgZHJhZnRUZXh0OiAnQnVkZ2V0LU5ldXRyYWwgUGF5YmFjazogJDE4ayBjb21taXRtZW50IHBheXMgYmFjayBpbiA0MiBkYXlzIHZpYSAkMTguNGsvbW8gc2F2aW5ncy4nLFxuICAgICAgICBibHVmVGV4dDogJ0J1ZGdldC1OZXV0cmFsIFBheWJhY2s6ICQxOGsgY29tbWl0bWVudCBwYXlzIGJhY2sgaW4gNDIgZGF5cyB2aWEgJDE4LjRrL21vIHNhdmluZ3MuJyxcbiAgICAgICAgd3JvbmdTbG90SGludDogJ1BsYWNlIHVyZ2VudCBsZWFkZXJzaGlwIHVwZGF0ZXMgaW4gdGhlIGhpZ2hsaWdodGVkIEV4ZWMgQWRkZW5kdW0gc2xvdCEnLFxuICAgICAgfSxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdsYXVuY2gtdGltZWxpbmUtc2xpcCcsXG4gICAgc2hvcnRMYWJlbDogJzIuIExhdW5jaCcsXG4gICAgZnJvbTogJ1Byb2R1Y3QgT3BzIChKb3JkYW4pJyxcbiAgICB0bzogJ1ZQIG9mIEVuZyAmIENFTycsXG4gICAgbWVzc3lTdWJqZWN0OiAndjIuNCBzdGF0dXMuLi4gc29tZSBmcmljdGlvbiB3aXRoIFFBIGFuZCBtb2JpbGUnLFxuICAgIGJsdWZUaXRsZTogJ3YyLjQgTGF1bmNoIERhdGUgQWRqdXN0bWVudCcsXG4gICAgZHJhZnRXb3JkQ291bnQ6IDM4NixcbiAgICBibHVmV29yZENvdW50OiA3MSxcbiAgICBiYXNlbGluZU1ldGVyczoge1xuICAgICAgY2xhcml0eTogMjYsXG4gICAgICBjb25jaXNlbmVzczogMjAsXG4gICAgICB0b25lOiAyNCxcbiAgICB9LFxuICAgIHRpbGVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbTItYmx1ZicsXG4gICAgICAgIGNhdGVnb3J5OiAnYmx1ZicsXG4gICAgICAgIGRyYWZ0VGV4dDogJ3dlIHNob3VsZCBzaGlmdCB2Mi40IHB1YmxpYyBsYXVuY2ggZnJvbSBPY3QgMTQgdG8gT2N0IDIxIHRvIGZpeCB0d28gUDAgY2hlY2tvdXQgYnVncycsXG4gICAgICAgIGJsdWZUZXh0OiAnU2hpZnQgdjIuNCBwdWJsaWMgbGF1bmNoIGZyb20gT2N0IDE0IHRvIE9jdCAyMSB0byByZXNvbHZlIHR3byBQMCBjaGVja291dCBidWdzLicsXG4gICAgICAgIHdyb25nU2xvdEhpbnQ6ICdMZWFkIHdpdGggdGhlIGNvcmUgZGVjaXNpb24gXHUyMDE0IGRyYWcgdGhpcyBpbnRvIHRoZSBCTFVGIE9wZW5pbmcgc2xvdCEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtMi1tZXQtMScsXG4gICAgICAgIGNhdGVnb3J5OiAnbWV0cmljJyxcbiAgICAgICAgZHJhZnRUZXh0OiAnZml4ZXMgMiBQMCBwYXltZW50LXJldHJ5IGZhaWx1cmVzIGhpdHRpbmcgOC40JSBvZiBtb2JpbGUgY2hlY2tvdXQgc2Vzc2lvbnMnLFxuICAgICAgICBibHVmVGV4dDogJ1Jlc29sdmUgMiBQMCBwYXltZW50LXJldHJ5IGZhaWx1cmVzIGFmZmVjdGluZyA4LjQlIG9mIG1vYmlsZSBjaGVja291dHMuJyxcbiAgICAgICAgd3JvbmdTbG90SGludDogJ1BsYWNlIGltcGFjdCBtZXRyaWNzIGludG8gdGhlIEtleSBNZXRyaWNzIGJ1bGxldCBzbG90cy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtMi1tZXQtMicsXG4gICAgICAgIGNhdGVnb3J5OiAnbWV0cmljJyxcbiAgICAgICAgZHJhZnRUZXh0OiAncnVucyBhIGZ1bGwgNDgtaG91ciBsb2FkIHRlc3QgYXQgMTIsMDAwIHJlcS9taW4gYmVmb3JlIHB1YmxpYyByb2xsb3V0JyxcbiAgICAgICAgYmx1ZlRleHQ6ICdDb21wbGV0ZSA0OC1ob3VyIGxvYWQgdmFsaWRhdGlvbiBhdCAxMiwwMDAgcmVxL21pbiBwcmlvciB0byBHQSByb2xsb3V0LicsXG4gICAgICAgIHdyb25nU2xvdEhpbnQ6ICdWYWxpZGF0aW9uIG1pbGVzdG9uZXMgYmVsb25nIGluIHRoZSBLZXkgTWV0cmljcyBidWxsZXQgc2xvdHMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbTItbWV0LTMnLFxuICAgICAgICBjYXRlZ29yeTogJ21ldHJpYycsXG4gICAgICAgIGRyYWZ0VGV4dDogJ2tlZXBzIE9jdCAxNCBlbnRlcnByaXNlIGJldGEgbGl2ZSBmb3IgMTUgcGlsb3QgYWNjb3VudHMgb24gdGhlIHdlYiBmbG93JyxcbiAgICAgICAgYmx1ZlRleHQ6ICdLZWVwIE9jdCAxNCBlbnRlcnByaXNlIGJldGEgbGl2ZSBmb3IgMTUgcGlsb3QgYWNjb3VudHMgb24gd2ViIGNoZWNrb3V0LicsXG4gICAgICAgIHdyb25nU2xvdEhpbnQ6ICdNaXRpZ2F0aW9uIHNjb3BlIGJlbG9uZ3MgaW4gdGhlIEtleSBNZXRyaWNzIGJ1bGxldCBzbG90cy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtMi1hY3Rpb24nLFxuICAgICAgICBjYXRlZ29yeTogJ2FjdGlvbicsXG4gICAgICAgIGRyYWZ0VGV4dDogJ2FwcHJvdmUgT2N0IDIxIEdBIGRhdGUgYW5kIG5vdGlmeSBwaWxvdCBjdXN0b21lcnMgYnkgNCBQTSB0b2RheScsXG4gICAgICAgIGJsdWZUZXh0OiAnQXBwcm92ZSBPY3QgMjEgR0EgZGF0ZSBhbmQgc2VuZCBwaWxvdCBjdXN0b21lciBub3RpY2UgYnkgNCBQTSB0b2RheS4nLFxuICAgICAgICB3cm9uZ1Nsb3RIaW50OiAnUHV0IHRoZSBjb25jcmV0ZSBvd25lciBhY3Rpb24gaW4gdGhlIFJlY29tbWVuZGVkIEFjdGlvbiBzbG90IScsXG4gICAgICB9LFxuICAgIF0sXG4gICAgdG9uZVRyYXBzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbTItdG9uZS0xJyxcbiAgICAgICAgcGFzc2l2ZVRleHQ6ICdQZXIgbXkgbGFzdCBlbWFpbCwgUUEgc2F0IG9uIHRoZXNlIHRpY2tldHMgYWxsIHdlZWsgaW5zdGVhZCBvZiBmbGFnZ2luZyB0aGVtJyxcbiAgICAgICAgY2xlYW5UZXh0OiAnVHdvIFAwIGNoZWNrb3V0IGRlZmVjdHMgc3VyZmFjZWQgZHVyaW5nIGZpbmFsIG1vYmlsZSByZWdyZXNzaW9uIHRlc3RpbmcnLFxuICAgICAgICBjb2FjaE5vdGU6ICdSZW1vdmVkIGZpbmdlci1wb2ludGluZyBmb3Igb2JqZWN0aXZlIHN0YXR1cyAoKzE5JSBUb25lKScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ20yLXRvbmUtMicsXG4gICAgICAgIHBhc3NpdmVUZXh0OiAnSG9wZWZ1bGx5IGxlYWRlcnNoaXAgZ2V0cyB0aGF0IHdlIGNhbm5vdCBtYWdpY2FsbHkgc2hpcCBicm9rZW4gY29kZScsXG4gICAgICAgIGNsZWFuVGV4dDogJ0EgNS1kYXkgYnVmZmVyIHByb3RlY3RzIGNoZWNrb3V0IGNvbnZlcnNpb24gYW5kIGVudGVycHJpc2UgU0xBcycsXG4gICAgICAgIGNvYWNoTm90ZTogJ0NvbnZlcnRlZCBkZWZlbnNpdmUgd29yZGluZyBpbnRvIGJ1c2luZXNzIGltcGFjdCAoKzE5JSBUb25lKScsXG4gICAgICB9LFxuICAgIF0sXG4gICAgcGFyYWdyYXBoczogW1xuICAgICAgW1xuICAgICAgICB7IHR5cGU6ICd0ZXh0JywgY29udGVudDogJ1RlYW0sIHF1aWNrIGJyYWluIGR1bXAgYmVmb3JlIHN0YW5kdXAuICcgfSxcbiAgICAgICAgeyB0eXBlOiAndG9uZScsIHRyYXBJZDogJ20yLXRvbmUtMScgfSxcbiAgICAgICAgeyB0eXBlOiAndGV4dCcsIGNvbnRlbnQ6ICcuIFJpZ2h0IG5vdyB0aGUgcGF0Y2ggJyB9LFxuICAgICAgICB7IHR5cGU6ICd0aWxlJywgdGlsZUlkOiAnbTItbWV0LTEnIH0sXG4gICAgICAgIHsgdHlwZTogJ3RleHQnLCBjb250ZW50OiAnLCBhbmQgd2Ugc3RpbGwgbmVlZCB0aW1lIHNvIHRoZSB0ZWFtICcgfSxcbiAgICAgICAgeyB0eXBlOiAndGlsZScsIHRpbGVJZDogJ20yLW1ldC0yJyB9LFxuICAgICAgICB7IHR5cGU6ICd0ZXh0JywgY29udGVudDogJy4nIH0sXG4gICAgICBdLFxuICAgICAgW1xuICAgICAgICB7IHR5cGU6ICd0ZXh0JywgY29udGVudDogJ0JlY2F1c2Ugb2YgdGhhdCwgJyB9LFxuICAgICAgICB7IHR5cGU6ICd0aWxlJywgdGlsZUlkOiAnbTItYmx1ZicgfSxcbiAgICAgICAgeyB0eXBlOiAndGV4dCcsIGNvbnRlbnQ6ICcuIFRoZSBnb29kIG5ld3MgaXMgdGhpcyBwbGFuIHN0aWxsICcgfSxcbiAgICAgICAgeyB0eXBlOiAndGlsZScsIHRpbGVJZDogJ20yLW1ldC0zJyB9LFxuICAgICAgICB7IHR5cGU6ICd0ZXh0JywgY29udGVudDogJy4nIH0sXG4gICAgICBdLFxuICAgICAgW1xuICAgICAgICB7IHR5cGU6ICd0b25lJywgdHJhcElkOiAnbTItdG9uZS0yJyB9LFxuICAgICAgICB7IHR5cGU6ICd0ZXh0JywgY29udGVudDogJy4gTmV4dCBzdGVwIGlzIHRvICcgfSxcbiAgICAgICAgeyB0eXBlOiAndGlsZScsIHRpbGVJZDogJ20yLWFjdGlvbicgfSxcbiAgICAgICAgeyB0eXBlOiAndGV4dCcsIGNvbnRlbnQ6ICcuIExldCBtZSBrbm93IEFTQVAuJyB9LFxuICAgICAgXSxcbiAgICBdLFxuICAgIGV4ZWNVcGRhdGU6IHtcbiAgICAgIGV4ZWNSb2xlOiAnVlAgb2YgRW5nJyxcbiAgICAgIGV4ZWNOYW1lOiAnRGV2b24gUGFyaycsXG4gICAgICBhdmF0YXJQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvZXhlY192cGVuZy5wbmcnLFxuICAgICAgYWxlcnRNZXNzYWdlOiAnTmVlZCBhIGhhcmQgNDhoIGVuZ2luZWVyaW5nIGNoZWNrcG9pbnQgc28gd2Uga25vdyBPY3QgMjEgaXMgbG9ja2VkIScsXG4gICAgICB0cmlnZ2VyQWZ0ZXJQbGFjZW1lbnRzOiAyLFxuICAgICAgdHJpZ2dlclNlY29uZHM6IDE0LFxuICAgICAgdGlsZToge1xuICAgICAgICBpZDogJ20yLWV4ZWMnLFxuICAgICAgICBjYXRlZ29yeTogJ2V4ZWMnLFxuICAgICAgICBkcmFmdFRleHQ6ICc0OGggQ2hlY2twb2ludDogRW5naW5lZXJpbmcgZGVsaXZlcnMgUDAgcGF0Y2ggc2lnbi1vZmYgYnkgV2VkbmVzZGF5IDUgUE0uJyxcbiAgICAgICAgYmx1ZlRleHQ6ICc0OGggQ2hlY2twb2ludDogRW5naW5lZXJpbmcgZGVsaXZlcnMgUDAgcGF0Y2ggc2lnbi1vZmYgYnkgV2VkbmVzZGF5IDUgUE0uJyxcbiAgICAgICAgd3JvbmdTbG90SGludDogJ1NuYXAgdGhlIFZQIG9mIEVuZyBjaGVja3BvaW50IGludG8gdGhlIGdvbGRlbiBFeGVjIEFkZGVuZHVtIHNsb3QhJyxcbiAgICAgIH0sXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAndmVuZG9yLWF1ZGl0LWVzY2FsYXRpb24nLFxuICAgIHNob3J0TGFiZWw6ICczLiBBdWRpdCcsXG4gICAgZnJvbTogJ1NlY3VyaXR5IE9wcyAoRWxlbmEpJyxcbiAgICB0bzogJ0NPTyAmIExlZ2FsJyxcbiAgICBtZXNzeVN1YmplY3Q6ICdVUkdFTlQ/PyBEYXRhUHVsc2UgYXVkaXQgbWVzcyBcdTIwMTQgcGxlYXNlIHJlYWQhJyxcbiAgICBibHVmVGl0bGU6ICdEYXRhUHVsc2UgU09DIDIgQXVkaXQgRXNjYWxhdGlvbicsXG4gICAgZHJhZnRXb3JkQ291bnQ6IDQyOCxcbiAgICBibHVmV29yZENvdW50OiA3NixcbiAgICBiYXNlbGluZU1ldGVyczoge1xuICAgICAgY2xhcml0eTogMjAsXG4gICAgICBjb25jaXNlbmVzczogMTYsXG4gICAgICB0b25lOiAyMixcbiAgICB9LFxuICAgIHRpbGVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbTMtYmx1ZicsXG4gICAgICAgIGNhdGVnb3J5OiAnYmx1ZicsXG4gICAgICAgIGRyYWZ0VGV4dDogJ3BhdXNlIERhdGFQdWxzZSBQSUkgc3luYyB0b2RheSBhbmQgYXBwcm92ZSBhIDMwLWRheSBicmlkZ2UgdG8gVmF1bHRNZXRyaWMnLFxuICAgICAgICBibHVmVGV4dDogJ1BhdXNlIERhdGFQdWxzZSBQSUkgc3luYyB0b2RheSBhbmQgYXBwcm92ZSAzMC1kYXkgYnJpZGdlIHRvIFZhdWx0TWV0cmljLicsXG4gICAgICAgIHdyb25nU2xvdEhpbnQ6ICdUaGlzIGlzIHRoZSBoZWFkbGluZSBkZWNpc2lvbiBcdTIwMTQgc2xvdCBpdCBpbnRvIEJMVUYgT3BlbmluZyEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtMy1tZXQtMScsXG4gICAgICAgIGNhdGVnb3J5OiAnbWV0cmljJyxcbiAgICAgICAgZHJhZnRUZXh0OiAncHJvdGVjdHMgMTQyLDAwMCBjdXN0b21lciByZWNvcmRzIGJ5IGhhbHRpbmcgbm9uLWNvbXBsaWFudCBzeW5jIGluIDIgaG91cnMnLFxuICAgICAgICBibHVmVGV4dDogJ1Byb3RlY3QgMTQyLDAwMCBjdXN0b21lciByZWNvcmRzIGJ5IGhhbHRpbmcgbm9uLWNvbXBsaWFudCBzeW5jIHdpdGhpbiAyIGhvdXJzLicsXG4gICAgICAgIHdyb25nU2xvdEhpbnQ6ICdSaXNrIHNjb3BlIGZpZ3VyZXMgYmVsb25nIGluIHRoZSBLZXkgTWV0cmljcyBwYXJhbGxlbCBidWxsZXRzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ20zLW1ldC0yJyxcbiAgICAgICAgY2F0ZWdvcnk6ICdtZXRyaWMnLFxuICAgICAgICBkcmFmdFRleHQ6ICdicmlkZ2VzIHRvIFNPQyAyIFR5cGUgSUkgdmVuZG9yIFZhdWx0TWV0cmljIGF0ICQ2LjVrL21vICgkMS4yay9tbyBzYXZpbmdzKScsXG4gICAgICAgIGJsdWZUZXh0OiAnQnJpZGdlIHRvIFNPQyAyIFR5cGUgSUkgdmVuZG9yIFZhdWx0TWV0cmljIGF0ICQ2LjVrL21vICgkMS4yayB1bmRlciBidWRnZXQpLicsXG4gICAgICAgIHdyb25nU2xvdEhpbnQ6ICdDb3N0IGNvbXBhcmlzb24gYmVsb25ncyBpbiB0aGUgS2V5IE1ldHJpY3MgcGFyYWxsZWwgYnVsbGV0cy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtMy1tZXQtMycsXG4gICAgICAgIGNhdGVnb3J5OiAnbWV0cmljJyxcbiAgICAgICAgZHJhZnRUZXh0OiAnY29tcGxldGVzIGF1dG9tYXRlZCBzY2hlbWEgdHJhbnNmZXIgaW4gMTAgYnVzaW5lc3MgZGF5cyB3aXRoIHplcm8gcmVwb3J0aW5nIGdhcHMnLFxuICAgICAgICBibHVmVGV4dDogJ0NvbXBsZXRlIGF1dG9tYXRlZCBzY2hlbWEgdHJhbnNmZXIgaW4gMTAgYnVzaW5lc3MgZGF5cyB3aXRoIHplcm8gZGF0YSBnYXBzLicsXG4gICAgICAgIHdyb25nU2xvdEhpbnQ6ICdUaW1lbGluZSBtZXRyaWNzIGJlbG9uZyBpbiB0aGUgS2V5IE1ldHJpY3MgcGFyYWxsZWwgYnVsbGV0cy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtMy1hY3Rpb24nLFxuICAgICAgICBjYXRlZ29yeTogJ2FjdGlvbicsXG4gICAgICAgIGRyYWZ0VGV4dDogJ2F1dGhvcml6ZSBpbW1lZGlhdGUgUElJIHBhdXNlIGFuZCBzaWduIFZhdWx0TWV0cmljIGJyaWRnZSBvcmRlciB0b2RheScsXG4gICAgICAgIGJsdWZUZXh0OiAnQXV0aG9yaXplIGltbWVkaWF0ZSBQSUkgc3luYyBwYXVzZSBhbmQgZXhlY3V0ZSBWYXVsdE1ldHJpYyBicmlkZ2Ugb3JkZXIgdG9kYXkuJyxcbiAgICAgICAgd3JvbmdTbG90SGludDogJ1Nsb3QgdGhpcyBjb25jcmV0ZSBzaWduLW9mZiBzdGVwIGludG8gUmVjb21tZW5kZWQgQWN0aW9uIScsXG4gICAgICB9LFxuICAgIF0sXG4gICAgdG9uZVRyYXBzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbTMtdG9uZS0xJyxcbiAgICAgICAgcGFzc2l2ZVRleHQ6ICdGcmFua2x5LCBQcm9jdXJlbWVudCBpZ25vcmVkIG91ciByZWQgZmxhZ3Mgd2hlbiB0aGV5IHJ1c2hlZCB0aGlzIGNvbnRyYWN0JyxcbiAgICAgICAgY2xlYW5UZXh0OiAnRGF0YVB1bHNlIFNPQyAyIFR5cGUgSUkgcmVuZXdhbCBsYXBzZWQgMTQgZGF5cyBwYXN0IGNvbnRyYWN0dWFsIGRlYWRsaW5lJyxcbiAgICAgICAgY29hY2hOb3RlOiAnU2hpZnRlZCBmcm9tIGludGVybmFsIGJsYW1lIHRvIGZhY3R1YWwgY29tcGxpYW5jZSBnYXAgKCsyMCUgVG9uZSknLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtMy10b25lLTInLFxuICAgICAgICBwYXNzaXZlVGV4dDogJ1VubGVzcyBMZWdhbCB3YW50cyB0byBleHBsYWluIGEgYnJlYWNoIHRvIGN1c3RvbWVycywgc2lnbiB0aGlzIGltbWVkaWF0ZWx5JyxcbiAgICAgICAgY2xlYW5UZXh0OiAnUGF1c2luZyBzeW5jIHRvZGF5IGtlZXBzIG91ciBRNCBlbnRlcnByaXNlIGF1ZGl0IGZ1bGx5IGNvbXBsaWFudCcsXG4gICAgICAgIGNvYWNoTm90ZTogJ1JlcGxhY2VkIGFsYXJtaXN0IHRocmVhdCB3aXRoIGNhbG0gY29tcGxpYW5jZSByYXRpb25hbGUgKCsyMCUgVG9uZSknLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHBhcmFncmFwaHM6IFtcbiAgICAgIFtcbiAgICAgICAgeyB0eXBlOiAndGV4dCcsIGNvbnRlbnQ6ICdIaSBldmVyeW9uZSwgZmxhZ2dpbmcgYSBzdHJlc3NmdWwgY29tcGxpYW5jZSBpc3N1ZS4gJyB9LFxuICAgICAgICB7IHR5cGU6ICd0b25lJywgdHJhcElkOiAnbTMtdG9uZS0xJyB9LFxuICAgICAgICB7IHR5cGU6ICd0ZXh0JywgY29udGVudDogJy4gU3dpdGNoaW5nIG92ZXIgJyB9LFxuICAgICAgICB7IHR5cGU6ICd0aWxlJywgdGlsZUlkOiAnbTMtbWV0LTInIH0sXG4gICAgICAgIHsgdHlwZTogJ3RleHQnLCBjb250ZW50OiAnIGFuZCAnIH0sXG4gICAgICAgIHsgdHlwZTogJ3RpbGUnLCB0aWxlSWQ6ICdtMy1tZXQtMycgfSxcbiAgICAgICAgeyB0eXBlOiAndGV4dCcsIGNvbnRlbnQ6ICcuJyB9LFxuICAgICAgXSxcbiAgICAgIFtcbiAgICAgICAgeyB0eXBlOiAndGV4dCcsIGNvbnRlbnQ6ICdCb3R0b20gbGluZSBhZnRlciByZXZpZXdpbmcgbG9nczogd2UgbmVlZCB0byAnIH0sXG4gICAgICAgIHsgdHlwZTogJ3RpbGUnLCB0aWxlSWQ6ICdtMy1ibHVmJyB9LFxuICAgICAgICB7IHR5cGU6ICd0ZXh0JywgY29udGVudDogJy4gVGFraW5nIGFjdGlvbiBub3cgJyB9LFxuICAgICAgICB7IHR5cGU6ICd0aWxlJywgdGlsZUlkOiAnbTMtbWV0LTEnIH0sXG4gICAgICAgIHsgdHlwZTogJ3RleHQnLCBjb250ZW50OiAnLicgfSxcbiAgICAgIF0sXG4gICAgICBbXG4gICAgICAgIHsgdHlwZTogJ3RvbmUnLCB0cmFwSWQ6ICdtMy10b25lLTInIH0sXG4gICAgICAgIHsgdHlwZTogJ3RleHQnLCBjb250ZW50OiAnLiBQbGVhc2UgJyB9LFxuICAgICAgICB7IHR5cGU6ICd0aWxlJywgdGlsZUlkOiAnbTMtYWN0aW9uJyB9LFxuICAgICAgICB7IHR5cGU6ICd0ZXh0JywgY29udGVudDogJyBzbyBPcHMgY2FuIGN1dCBvdmVyIGNsZWFubHkuJyB9LFxuICAgICAgXSxcbiAgICBdLFxuICAgIGV4ZWNVcGRhdGU6IHtcbiAgICAgIGV4ZWNSb2xlOiAnQ09PJyxcbiAgICAgIGV4ZWNOYW1lOiAnUHJpeWEgTmFpcicsXG4gICAgICBhdmF0YXJQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvZXhlY19jb28ucG5nJyxcbiAgICAgIGFsZXJ0TWVzc2FnZTogJ0N1c3RvbWVyIFN1Y2Nlc3MgbmVlZHMgdGFsa2luZyBwb2ludHMgXHUyMDE0IGFkZCBvdXIgemVyby1kb3dudGltZSBub3RpY2UhJyxcbiAgICAgIHRyaWdnZXJBZnRlclBsYWNlbWVudHM6IDIsXG4gICAgICB0cmlnZ2VyU2Vjb25kczogMTQsXG4gICAgICB0aWxlOiB7XG4gICAgICAgIGlkOiAnbTMtZXhlYycsXG4gICAgICAgIGNhdGVnb3J5OiAnZXhlYycsXG4gICAgICAgIGRyYWZ0VGV4dDogJ0NvbW1zIEFkZGVuZHVtOiBaZXJvIGN1c3RvbWVyLWZhY2luZyBkb3dudGltZTsgQ1MgRkFRIHJlYWR5IGZvciBlbnRlcnByaXNlIGFjY291bnRzLicsXG4gICAgICAgIGJsdWZUZXh0OiAnQ29tbXMgQWRkZW5kdW06IFplcm8gY3VzdG9tZXItZmFjaW5nIGRvd250aW1lOyBDUyBGQVEgcmVhZHkgZm9yIGVudGVycHJpc2UgYWNjb3VudHMuJyxcbiAgICAgICAgd3JvbmdTbG90SGludDogJ1BsYWNlIHRoZSBDT08gdXBkYXRlIGluIHRoZSBoaWdobGlnaHRlZCBFeGVjIEFkZGVuZHVtIHNsb3QhJyxcbiAgICAgIH0sXG4gICAgfSxcbiAgfSxcbl07XG4iLCAiaW50ZXJmYWNlIFBhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgY29sb3I6IHN0cmluZztcbiAgYWxwaGE6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIHJvdGF0aW9uOiBudW1iZXI7XG4gIHZyOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBEZXNrQmFja2Ryb3Age1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgYmdJbWFnZTogSFRNTEltYWdlRWxlbWVudDtcbiAgcHJpdmF0ZSBiZ1JlYWR5ID0gZmFsc2U7XG4gIHByaXZhdGUgcGFydGljbGVzOiBQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgd2lkdGggPSAxMjgwO1xuICBwcml2YXRlIGhlaWdodCA9IDcyMDtcbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSBhbGVydEZsYXNoID0gMDtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY29udGV4dCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY29udGV4dCkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgYWNxdWlyZSAyRCBjYW52YXMgY29udGV4dCcpO1xuICAgIH1cbiAgICB0aGlzLmN0eCA9IGNvbnRleHQ7XG5cbiAgICB0aGlzLmJnSW1hZ2UgPSBuZXcgSW1hZ2UoKTtcbiAgICB0aGlzLmJnSW1hZ2Uub25sb2FkID0gKCkgPT4ge1xuICAgICAgdGhpcy5iZ1JlYWR5ID0gdHJ1ZTtcbiAgICB9O1xuICAgIHRoaXMuYmdJbWFnZS5zcmMgPSAnYXNzZXRzL2JhY2tncm91bmRzL2Rlc2tfd29ya3NwYWNlLnBuZyc7XG5cbiAgICB0aGlzLnJlc2l6ZSgpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZSA9ICgpOiB2b2lkID0+IHtcbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9O1xuXG4gIHB1YmxpYyByZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy53aWR0aCA9IHdpbmRvdy5pbm5lcldpZHRoO1xuICAgIHRoaXMuaGVpZ2h0ID0gd2luZG93LmlubmVySGVpZ2h0O1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcih0aGlzLndpZHRoICogZHByKSk7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcih0aGlzLmhlaWdodCAqIGRwcikpO1xuICAgIHRoaXMuY3R4LnNldFRyYW5zZm9ybShkcHIsIDAsIDAsIGRwciwgMCwgMCk7XG4gIH1cblxuICBwdWJsaWMgc3Bhd25CdXJzdCh4OiBudW1iZXIsIHk6IG51bWJlciwgcGFsZXR0ZTogc3RyaW5nW10sIGNvdW50ID0gMTgpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuNDU7XG4gICAgICBjb25zdCBzcGVlZCA9IDc1ICsgTWF0aC5yYW5kb20oKSAqIDE5MDtcbiAgICAgIGNvbnN0IG1heExpZmUgPSAwLjU1ICsgTWF0aC5yYW5kb20oKSAqIDAuNDU7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQgLSA0MCxcbiAgICAgICAgc2l6ZTogNCArIE1hdGgucmFuZG9tKCkgKiA1LFxuICAgICAgICBjb2xvcjogcGFsZXR0ZVtpICUgcGFsZXR0ZS5sZW5ndGhdLFxuICAgICAgICBhbHBoYTogMSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZSxcbiAgICAgICAgcm90YXRpb246IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgdnI6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckFsZXJ0Rmxhc2goKTogdm9pZCB7XG4gICAgdGhpcy5hbGVydEZsYXNoID0gMC44NTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG4gICAgaWYgKHRoaXMuYWxlcnRGbGFzaCA+IDApIHtcbiAgICAgIHRoaXMuYWxlcnRGbGFzaCA9IE1hdGgubWF4KDAsIHRoaXMuYWxlcnRGbGFzaCAtIGR0ICogMS40KTtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSArPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIHAudnkgKz0gMjkwICogZHQ7XG4gICAgICBwLnJvdGF0aW9uICs9IHAudnIgKiBkdDtcbiAgICAgIHAuYWxwaGEgPSAxIC0gcC5saWZlIC8gcC5tYXhMaWZlO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgdyA9IHRoaXMud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuaGVpZ2h0O1xuXG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIGlmICh0aGlzLmJnUmVhZHkgJiYgdGhpcy5iZ0ltYWdlLm5hdHVyYWxXaWR0aCA+IDApIHtcbiAgICAgIGNvbnN0IGltZ1cgPSB0aGlzLmJnSW1hZ2UubmF0dXJhbFdpZHRoO1xuICAgICAgY29uc3QgaW1nSCA9IHRoaXMuYmdJbWFnZS5uYXR1cmFsSGVpZ2h0O1xuICAgICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1heCh3IC8gaW1nVywgaCAvIGltZ0gpO1xuICAgICAgY29uc3QgZHJhd1cgPSBpbWdXICogc2NhbGU7XG4gICAgICBjb25zdCBkcmF3SCA9IGltZ0ggKiBzY2FsZTtcbiAgICAgIGNvbnN0IGR4ID0gKHcgLSBkcmF3VykgKiAwLjU7XG4gICAgICBjb25zdCBkeSA9IChoIC0gZHJhd0gpICogMC41O1xuICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLmJnSW1hZ2UsIGR4LCBkeSwgZHJhd1csIGRyYXdIKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjY2JkOGU0JztcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgYW5pbWF0ZWQgZHJhZnRpbmctZ3JpZCBzaGltbWVyIHB1bHNlXG4gICAgY29uc3Qgc2hpbW1lckFscGhhID0gMC4wNDUgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxLjMpICogMC4wMjtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgzNywgOTksIDIzNSwgJHtzaGltbWVyQWxwaGEudG9GaXhlZCgzKX0pYDtcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjb25zdCBncmlkU3RlcCA9IDQ4O1xuICAgIGNvbnN0IG9mZnNldCA9ICh0aGlzLmVsYXBzZWQgKiA2KSAlIGdyaWRTdGVwO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCB4ID0gb2Zmc2V0OyB4IDwgdzsgeCArPSBncmlkU3RlcCkge1xuICAgICAgY3R4Lm1vdmVUbyh4LCAwKTtcbiAgICAgIGN0eC5saW5lVG8oeCwgaCk7XG4gICAgfVxuICAgIGZvciAobGV0IHkgPSBvZmZzZXQ7IHkgPCBoOyB5ICs9IGdyaWRTdGVwKSB7XG4gICAgICBjdHgubW92ZVRvKDAsIHkpO1xuICAgICAgY3R4LmxpbmVUbyh3LCB5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gRXhlY3V0aXZlIGFsZXJ0IGVkZ2UgdmlnbmV0dGUgcHVsc2VcbiAgICBpZiAodGhpcy5hbGVydEZsYXNoID4gMCkge1xuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgICAgdyAqIDAuNSxcbiAgICAgICAgaCAqIDAuNSxcbiAgICAgICAgTWF0aC5taW4odywgaCkgKiAwLjMsXG4gICAgICAgIHcgKiAwLjUsXG4gICAgICAgIGggKiAwLjUsXG4gICAgICAgIE1hdGgubWF4KHcsIGgpICogMC42NVxuICAgICAgKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI0NSwgMTU4LCAxMSwgMCknKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsIGByZ2JhKDI0NSwgMTU4LCAxMSwgJHsodGhpcy5hbGVydEZsYXNoICogMC4zMikudG9GaXhlZCgzKX0pYCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcbiAgICB9XG5cbiAgICAvLyBSZW5kZXIgY2VsZWJyYXRpb24gJiBzbmFwIHBhcnRpY2xlc1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhcnRpY2xlcykge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IE1hdGgubWF4KDAsIHAuYWxwaGEpO1xuICAgICAgY3R4LnRyYW5zbGF0ZShwLngsIHAueSk7XG4gICAgICBjdHgucm90YXRlKHAucm90YXRpb24pO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHAuY29sb3I7XG4gICAgICBjdHguZmlsbFJlY3QoLXAuc2l6ZSAqIDAuNSwgLXAuc2l6ZSAqIDAuMzUsIHAuc2l6ZSwgcC5zaXplICogMC43KTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplKTtcbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbyB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdwaWNrJ1xuICB8ICdzbmFwJ1xuICB8ICd3cm9uZydcbiAgfCAndHJpbSdcbiAgfCAnYWxlcnQnXG4gIHwgJ2NvbXBsZXRlJ1xuICB8ICd3aW4nXG4gIHwgJ2NsaWNrJztcblxuZXhwb3J0IGNsYXNzIFNvdW5kQ29udHJvbGxlciB7XG4gIHByaXZhdGUgYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgYmdtVm9sdW1lOiAwLjI0LFxuICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICBtdXRlU3RvcmFnZUtleTogJ2JsdWZfbWVtb19sYWJfbXV0ZWQnLFxuICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDAsXG4gIH0pO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtUGVuZGluZyA9IGZhbHNlO1xuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV93b3Jrc3BhY2UubXAzJyxcbiAgICAgIHBpY2s6ICdhc3NldHMvYXVkaW8vdGlsZV9waWNrLndhdicsXG4gICAgICBzbmFwOiAnYXNzZXRzL2F1ZGlvL3RpbGVfc25hcC53YXYnLFxuICAgICAgd3Jvbmc6ICdhc3NldHMvYXVkaW8vdGlsZV93cm9uZy53YXYnLFxuICAgICAgdHJpbTogJ2Fzc2V0cy9hdWRpby90b25lX3RyaW0ud2F2JyxcbiAgICAgIGFsZXJ0OiAnYXNzZXRzL2F1ZGlvL2V4ZWNfYWxlcnQud2F2JyxcbiAgICAgIGNvbXBsZXRlOiAnYXNzZXRzL2F1ZGlvL21lbW9fY29tcGxldGUud2F2JyxcbiAgICAgIHdpbjogJ2Fzc2V0cy9hdWRpby9icmllZmluZ193aW4ud2F2JyxcbiAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3VpX2NsaWNrLndhdicsXG4gICAgfSk7XG4gICAgaWYgKHRoaXMudW5sb2NrZWQgJiYgdGhpcy5iZ21QZW5kaW5nKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgZmFkZU1zOiA2MDAgfSk7XG4gICAgICB0aGlzLmJnbVBlbmRpbmcgPSBmYWxzZTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5iZ21QZW5kaW5nID0gdHJ1ZTtcbiAgICAgIHZvaWQgdGhpcy5wcmVsb2FkKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXkoa2V5OiBTZnhLZXksIHJhdGUgPSAxKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnVubG9ja2VkKSB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgfVxuICAgIHRoaXMuYXVkaW8ucGxheVNmeChrZXksIHsgcmF0ZSwgaml0dGVyOiAwLjA0IH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IE1FTU9fU0NFTkFSSU9TLCBTUFJJTlRfRFVSQVRJT05fU0VDT05EUyB9IGZyb20gJy4vZGF0YS9tZW1vcyc7XG5pbXBvcnQgeyBEZXNrQmFja2Ryb3AgfSBmcm9tICcuL2NhbnZhc0JnJztcbmltcG9ydCB7IFNvdW5kQ29udHJvbGxlciB9IGZyb20gJy4vc291bmQnO1xuaW1wb3J0IHR5cGUge1xuICBEcmFmdFRpbGUsXG4gIE1lbW9SdW5SZXN1bHQsXG4gIE1lbW9TY2VuYXJpbyxcbiAgU2NyZWVuU3RhdGUsXG4gIFNsb3RDYXRlZ29yeSxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmludGVyZmFjZSBTbG90Q29uZmlnIHtcbiAgc2xvdElkOiBzdHJpbmc7XG4gIGNhdGVnb3J5OiBTbG90Q2F0ZWdvcnk7XG4gIHRhZzogc3RyaW5nO1xuICBwbGFjZWhvbGRlcjogc3RyaW5nO1xuICBncm91cExhYmVsPzogc3RyaW5nO1xufVxuXG5jb25zdCBCQVNFX1NMT1RTOiBTbG90Q29uZmlnW10gPSBbXG4gIHtcbiAgICBzbG90SWQ6ICdzbG90LWJsdWYnLFxuICAgIGNhdGVnb3J5OiAnYmx1ZicsXG4gICAgdGFnOiAnQkxVRicsXG4gICAgcGxhY2Vob2xkZXI6ICdEcm9wIG9yIGNsaWNrIHRoZSBidXJpZWQgQ29yZSBBc2sgaGVyZS4uLicsXG4gICAgZ3JvdXBMYWJlbDogJzEuIE9wZW5pbmcgXHUyMDE0IEJvdHRvbSBMaW5lIFVwIEZyb250JyxcbiAgfSxcbiAge1xuICAgIHNsb3RJZDogJ3Nsb3QtbWV0cmljLTAnLFxuICAgIGNhdGVnb3J5OiAnbWV0cmljJyxcbiAgICB0YWc6ICdNRVRSSUMgMScsXG4gICAgcGxhY2Vob2xkZXI6ICdQYXJhbGxlbCBidWxsZXQ6IGtleSBjb3N0LCByaXNrLCBvciB0aW1lbGluZSBmaWd1cmUuLi4nLFxuICAgIGdyb3VwTGFiZWw6ICcyLiBTdXBwb3J0aW5nIE1ldHJpY3MgKFBhcmFsbGVsIEJ1bGxldHMpJyxcbiAgfSxcbiAge1xuICAgIHNsb3RJZDogJ3Nsb3QtbWV0cmljLTEnLFxuICAgIGNhdGVnb3J5OiAnbWV0cmljJyxcbiAgICB0YWc6ICdNRVRSSUMgMicsXG4gICAgcGxhY2Vob2xkZXI6ICdQYXJhbGxlbCBidWxsZXQ6IHN1cHBvcnRpbmcgb3BlcmF0aW9uYWwgbWV0cmljLi4uJyxcbiAgfSxcbiAge1xuICAgIHNsb3RJZDogJ3Nsb3QtbWV0cmljLTInLFxuICAgIGNhdGVnb3J5OiAnbWV0cmljJyxcbiAgICB0YWc6ICdNRVRSSUMgMycsXG4gICAgcGxhY2Vob2xkZXI6ICdQYXJhbGxlbCBidWxsZXQ6IGltcGFjdCBvciBtaXRpZ2F0aW9uIG1ldHJpYy4uLicsXG4gIH0sXG4gIHtcbiAgICBzbG90SWQ6ICdzbG90LWFjdGlvbicsXG4gICAgY2F0ZWdvcnk6ICdhY3Rpb24nLFxuICAgIHRhZzogJ0FDVElPTicsXG4gICAgcGxhY2Vob2xkZXI6ICdEcm9wIG9yIGNsaWNrIHRoZSBjYWxtIFJlY29tbWVuZGVkIEFjdGlvbi4uLicsXG4gICAgZ3JvdXBMYWJlbDogJzMuIFJlY29tbWVuZGVkIEFjdGlvbicsXG4gIH0sXG5dO1xuXG5jb25zdCBFWEVDX1NMT1Q6IFNsb3RDb25maWcgPSB7XG4gIHNsb3RJZDogJ3Nsb3QtZXhlYycsXG4gIGNhdGVnb3J5OiAnZXhlYycsXG4gIHRhZzogJ0VYRUMgQUREJyxcbiAgcGxhY2Vob2xkZXI6ICdEcm9wIG9yIGNsaWNrIHRoZSBVcmdlbnQgRXhlY3V0aXZlIFVwZGF0ZSBoZXJlIScsXG4gIGdyb3VwTGFiZWw6ICc0LiBFeGVjdXRpdmUgUHJpb3JpdHkgQWRkZW5kdW0gKFVyZ2VudCknLFxufTtcblxuY2xhc3MgQmx1Zk1lbW9HYW1lIHtcbiAgcHJpdmF0ZSBiYWNrZHJvcDogRGVza0JhY2tkcm9wO1xuICBwcml2YXRlIHNvdW5kOiBTb3VuZENvbnRyb2xsZXI7XG5cbiAgLy8gQ29yZSBzdGF0ZVxuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBiZXN0U2NvcmUgPSAwO1xuICBwcml2YXRlIG1lbW9JbmRleCA9IDA7XG4gIHByaXZhdGUgdGltZVJlbWFpbmluZyA9IFNQUklOVF9EVVJBVElPTl9TRUNPTkRTO1xuICBwcml2YXRlIG1lbW9FbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSBtZW1vQ29tcGxldGVkRmxhZyA9IGZhbHNlO1xuXG4gIC8vIFBlci1tZW1vIHN0YXRlXG4gIHByaXZhdGUgcGxhY2VkQnlTbG90ID0gbmV3IE1hcDxzdHJpbmcsIERyYWZ0VGlsZT4oKTtcbiAgcHJpdmF0ZSBwbGFjZWRUaWxlSWRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgY2xlYW5lZFRyYXBJZHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSBleGVjVXBkYXRlVmlzaWJsZSA9IGZhbHNlO1xuICBwcml2YXRlIHNlbGVjdGVkVGlsZUlkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBydW5SZXN1bHRzOiBNZW1vUnVuUmVzdWx0W10gPSBbXTtcblxuICAvLyBEcmFnIHN0YXRlXG4gIHByaXZhdGUgZHJhZ2dpbmdUaWxlOiBEcmFmdFRpbGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRYID0gMDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRZID0gMDtcbiAgcHJpdmF0ZSBpc0RyYWdnaW5nQWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgaG92ZXJlZFNsb3RJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gVG9hc3QgdGltZXJcbiAgcHJpdmF0ZSBjb2FjaFRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG4gIHByaXZhdGUgbGFzdFRpbWVzdGFtcCA9IDA7XG5cbiAgLy8gRE9NIHJlZnNcbiAgcHJpdmF0ZSBodWRCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJhcicpITtcbiAgcHJpdmF0ZSB3b3Jrc3BhY2VFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3b3Jrc3BhY2UnKSE7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgcmVzdWx0c092ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0cy1vdmVybGF5JykhO1xuICBwcml2YXRlIGRyYWZ0U3ViamVjdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RyYWZ0LXN1YmplY3QnKSE7XG4gIHByaXZhdGUgZHJhZnRGcm9tRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZHJhZnQtZnJvbScpITtcbiAgcHJpdmF0ZSBkcmFmdFdvcmRzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZHJhZnQtd29yZHMnKSE7XG4gIHByaXZhdGUgdG9uZUNvdW50ZXJFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b25lLWNvdW50ZXInKSE7XG4gIHByaXZhdGUgZHJhZnRCb2R5RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZHJhZnQtYm9keScpITtcbiAgcHJpdmF0ZSBibHVmVGl0bGVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdibHVmLXRpdGxlJykhO1xuICBwcml2YXRlIGJsdWZHcmlkRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmx1Zi1ncmlkJykhO1xuICBwcml2YXRlIGV4ZWNBbGVydEJveCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdleGVjLWFsZXJ0LWJveCcpITtcbiAgcHJpdmF0ZSBleGVjQXZhdGFyRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXhlYy1hdmF0YXInKSBhcyBIVE1MSW1hZ2VFbGVtZW50O1xuICBwcml2YXRlIGV4ZWNOYW1lRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXhlYy1uYW1lJykhO1xuICBwcml2YXRlIGV4ZWNNZXNzYWdlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXhlYy1tZXNzYWdlJykhO1xuICBwcml2YXRlIGV4ZWNUaWxlVHJheUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2V4ZWMtdGlsZS10cmF5JykhO1xuICBwcml2YXRlIGNvYWNoVG9hc3RFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb2FjaC10b2FzdCcpITtcbiAgcHJpdmF0ZSBhcHByb3ZlZEJhbm5lckVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21lbW8tYXBwcm92ZWQtYmFubmVyJykhO1xuICBwcml2YXRlIGFwcHJvdmVkU3ViRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYXBwcm92ZWQtc3ViJykhO1xuICBwcml2YXRlIG5leHRNZW1vQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ25leHQtbWVtby1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB0aW1lclZhbHVlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGltZXItdmFsdWUnKSE7XG4gIHByaXZhdGUgdGltZXJQaWxsRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGltZXItcGlsbCcpITtcbiAgcHJpdmF0ZSBzY29yZVZhbHVlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2NvcmUtdmFsdWUnKSE7XG4gIHByaXZhdGUgbXV0ZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtdXRlLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIG11dGVJY29uRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbXV0ZS1pY29uJykhO1xuICBwcml2YXRlIGRyYWdHaG9zdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RyYWctZ2hvc3QnKSE7XG4gIHByaXZhdGUgYmVzdFNjb3JlQmFkZ2VFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiZXN0LXNjb3JlLWJhZGdlJykhO1xuICBwcml2YXRlIHN0ZXBwZXJFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtZW1vLXN0ZXBwZXInKSE7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgY29uc3QgY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JnLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMuYmFja2Ryb3AgPSBuZXcgRGVza0JhY2tkcm9wKGNhbnZhcyk7XG4gICAgdGhpcy5zb3VuZCA9IG5ldyBTb3VuZENvbnRyb2xsZXIoKTtcbiAgICB2b2lkIHRoaXMuc291bmQucHJlbG9hZCgpO1xuXG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy51cGRhdGVNdXRlSWNvbigpO1xuICAgIHZvaWQgdGhpcy5oeWRyYXRlQmVzdFNjb3JlKCk7XG4gICAgdGhpcy5leHBvc2VXaW5kb3dIYW5kbGUoKTtcblxuICAgIHRoaXMubGFzdFRpbWVzdGFtcCA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGhpcy5sb29wKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZUJlc3RTY29yZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBjb25zdCBzdG9yZWQgPSBhd2FpdCBsb2FkU3RhdGU8bnVtYmVyPignYmx1Zl9iZXN0X3Njb3JlJywgMCk7XG4gICAgaWYgKE51bWJlci5pc0Zpbml0ZShzdG9yZWQpICYmIHN0b3JlZCA+IDApIHtcbiAgICAgIHRoaXMuYmVzdFNjb3JlID0gc3RvcmVkO1xuICAgICAgdGhpcy5iZXN0U2NvcmVCYWRnZUVsLnRleHRDb250ZW50ID0gYEJlc3QgU2NvcmU6ICR7dGhpcy5iZXN0U2NvcmV9YDtcbiAgICAgIHRoaXMuYmVzdFNjb3JlQmFkZ2VFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXJ0LWJ0bicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc291bmQucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuc3RhcnRSdW4oKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwbGF5LWFnYWluLWJ0bicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc291bmQucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuc3RhcnRSdW4oKTtcbiAgICB9KTtcblxuICAgIHRoaXMubmV4dE1lbW9CdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmFkdmFuY2VUb05leHRNZW1vKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm11dGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUljb24oKTtcbiAgICB9KTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIHRoaXMuaGFuZGxlUG9pbnRlck1vdmUpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCB0aGlzLmhhbmRsZVBvaW50ZXJVcCk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCB0aGlzLmhhbmRsZVBvaW50ZXJDYW5jZWwpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmIChlLmtleSA9PT0gJ0VzY2FwZScpIHtcbiAgICAgICAgdGhpcy5jbGVhclNlbGVjdGlvbigpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlSWNvbigpOiB2b2lkIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuc291bmQuaXNNdXRlZCgpO1xuICAgIHRoaXMubXV0ZUljb25FbC5pbm5lckhUTUwgPSBtdXRlZFxuICAgICAgPyAnPHN2ZyB3aWR0aD1cIjE4XCIgaGVpZ2h0PVwiMThcIiB2aWV3Qm94PVwiMCAwIDI0IDI0XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCJjdXJyZW50Q29sb3JcIiBzdHJva2Utd2lkdGg9XCIyLjJcIiBzdHJva2UtbGluZWNhcD1cInJvdW5kXCIgc3Ryb2tlLWxpbmVqb2luPVwicm91bmRcIj48cG9seWdvbiBwb2ludHM9XCIxMSA1IDYgOSAyIDkgMiAxNSA2IDE1IDExIDE5IDExIDVcIj48L3BvbHlnb24+PGxpbmUgeDE9XCIyM1wiIHkxPVwiOVwiIHgyPVwiMTdcIiB5Mj1cIjE1XCI+PC9saW5lPjxsaW5lIHgxPVwiMTdcIiB5MT1cIjlcIiB4Mj1cIjIzXCIgeTI9XCIxNVwiPjwvbGluZT48L3N2Zz4nXG4gICAgICA6ICc8c3ZnIHdpZHRoPVwiMThcIiBoZWlnaHQ9XCIxOFwiIHZpZXdCb3g9XCIwIDAgMjQgMjRcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cImN1cnJlbnRDb2xvclwiIHN0cm9rZS13aWR0aD1cIjIuMlwiIHN0cm9rZS1saW5lY2FwPVwicm91bmRcIiBzdHJva2UtbGluZWpvaW49XCJyb3VuZFwiPjxwb2x5Z29uIHBvaW50cz1cIjExIDUgNiA5IDIgOSAyIDE1IDYgMTUgMTEgMTkgMTEgNVwiPjwvcG9seWdvbj48cGF0aCBkPVwiTTE1LjU0IDguNDZhNSA1IDAgMCAxIDAgNy4wN1wiPjwvcGF0aD48cGF0aCBkPVwiTTE5LjA3IDQuOTNhMTAgMTAgMCAwIDEgMCAxNC4xNFwiPjwvcGF0aD48L3N2Zz4nO1xuICB9XG5cbiAgcHJpdmF0ZSBjdXJyZW50TWVtbygpOiBNZW1vU2NlbmFyaW8ge1xuICAgIHJldHVybiBNRU1PX1NDRU5BUklPU1tNYXRoLm1pbih0aGlzLm1lbW9JbmRleCwgTUVNT19TQ0VOQVJJT1MubGVuZ3RoIC0gMSldO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5kVGlsZUJ5SWQodGlsZUlkOiBzdHJpbmcpOiBEcmFmdFRpbGUgfCB1bmRlZmluZWQge1xuICAgIGNvbnN0IG1lbW8gPSB0aGlzLmN1cnJlbnRNZW1vKCk7XG4gICAgaWYgKG1lbW8uZXhlY1VwZGF0ZS50aWxlLmlkID09PSB0aWxlSWQpIHJldHVybiBtZW1vLmV4ZWNVcGRhdGUudGlsZTtcbiAgICByZXR1cm4gbWVtby50aWxlcy5maW5kKCh0KSA9PiB0LmlkID09PSB0aWxlSWQpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0UnVuKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5tZW1vSW5kZXggPSAwO1xuICAgIHRoaXMudGltZVJlbWFpbmluZyA9IFNQUklOVF9EVVJBVElPTl9TRUNPTkRTO1xuICAgIHRoaXMucnVuUmVzdWx0cyA9IFtdO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5yZXN1bHRzT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZEJhci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLndvcmtzcGFjZUVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgdGhpcy5sb2FkTWVtbygwKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkTWVtbyhpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5tZW1vSW5kZXggPSBpbmRleDtcbiAgICB0aGlzLm1lbW9FbGFwc2VkID0gMDtcbiAgICB0aGlzLm1lbW9Db21wbGV0ZWRGbGFnID0gZmFsc2U7XG4gICAgdGhpcy5wbGFjZWRCeVNsb3QuY2xlYXIoKTtcbiAgICB0aGlzLnBsYWNlZFRpbGVJZHMuY2xlYXIoKTtcbiAgICB0aGlzLmNsZWFuZWRUcmFwSWRzLmNsZWFyKCk7XG4gICAgdGhpcy5leGVjVXBkYXRlVmlzaWJsZSA9IGZhbHNlO1xuICAgIHRoaXMuc2VsZWN0ZWRUaWxlSWQgPSBudWxsO1xuXG4gICAgdGhpcy5hcHByb3ZlZEJhbm5lckVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZXhlY0FsZXJ0Qm94LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaGlkZUNvYWNoVG9hc3QoKTtcblxuICAgIGNvbnN0IG1lbW8gPSB0aGlzLmN1cnJlbnRNZW1vKCk7XG4gICAgdGhpcy5kcmFmdFN1YmplY3RFbC50ZXh0Q29udGVudCA9IG1lbW8ubWVzc3lTdWJqZWN0O1xuICAgIHRoaXMuZHJhZnRGcm9tRWwudGV4dENvbnRlbnQgPSBgRnJvbTogJHttZW1vLmZyb219IFx1MjE5MiAke21lbW8udG99YDtcbiAgICB0aGlzLmJsdWZUaXRsZUVsLnRleHRDb250ZW50ID0gbWVtby5ibHVmVGl0bGU7XG5cbiAgICB0aGlzLnJlbmRlclN0ZXBwZXIoKTtcbiAgICB0aGlzLnJlbmRlckRyYWZ0KCk7XG4gICAgdGhpcy5yZW5kZXJCbHVmR3JpZCgpO1xuICAgIHRoaXMudXBkYXRlQ2xhcml0eU1ldGVycygpO1xuICAgIHRoaXMudXBkYXRlRHJhZnRNZXRhKCk7XG4gICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclN0ZXBwZXIoKTogdm9pZCB7XG4gICAgY29uc3QgcGlsbHMgPSB0aGlzLnN0ZXBwZXJFbC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignLnN0ZXAtcGlsbCcpO1xuICAgIHBpbGxzLmZvckVhY2goKHBpbGwsIGkpID0+IHtcbiAgICAgIHBpbGwuY2xhc3NMaXN0LnJlbW92ZSgnYWN0aXZlJywgJ2RvbmUnKTtcbiAgICAgIGlmIChpIDwgdGhpcy5tZW1vSW5kZXgpIHtcbiAgICAgICAgcGlsbC5jbGFzc0xpc3QuYWRkKCdkb25lJyk7XG4gICAgICB9IGVsc2UgaWYgKGkgPT09IHRoaXMubWVtb0luZGV4KSB7XG4gICAgICAgIHBpbGwuY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckRyYWZ0KCk6IHZvaWQge1xuICAgIGNvbnN0IG1lbW8gPSB0aGlzLmN1cnJlbnRNZW1vKCk7XG4gICAgdGhpcy5kcmFmdEJvZHlFbC5pbm5lckhUTUwgPSAnJztcblxuICAgIGZvciAoY29uc3QgcGFyYSBvZiBtZW1vLnBhcmFncmFwaHMpIHtcbiAgICAgIGNvbnN0IHBFbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3AnKTtcbiAgICAgIHBFbC5jbGFzc05hbWUgPSAnZHJhZnQtcGFyYWdyYXBoJztcblxuICAgICAgZm9yIChjb25zdCBzZWcgb2YgcGFyYSkge1xuICAgICAgICBpZiAoc2VnLnR5cGUgPT09ICd0ZXh0Jykge1xuICAgICAgICAgIHBFbC5hcHBlbmRDaGlsZChkb2N1bWVudC5jcmVhdGVUZXh0Tm9kZShzZWcuY29udGVudCkpO1xuICAgICAgICB9IGVsc2UgaWYgKHNlZy50eXBlID09PSAndGlsZScpIHtcbiAgICAgICAgICBjb25zdCB0aWxlID0gdGhpcy5maW5kVGlsZUJ5SWQoc2VnLnRpbGVJZCk7XG4gICAgICAgICAgaWYgKCF0aWxlKSBjb250aW51ZTtcbiAgICAgICAgICBjb25zdCBzcGFuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgICAgIHNwYW4uY2xhc3NOYW1lID0gJ2RyYWZ0LXRpbGUnO1xuICAgICAgICAgIGlmICh0aGlzLnBsYWNlZFRpbGVJZHMuaGFzKHRpbGUuaWQpKSBzcGFuLmNsYXNzTGlzdC5hZGQoJ3BsYWNlZCcpO1xuICAgICAgICAgIGlmICh0aGlzLnNlbGVjdGVkVGlsZUlkID09PSB0aWxlLmlkKSBzcGFuLmNsYXNzTGlzdC5hZGQoJ3NlbGVjdGVkJyk7XG4gICAgICAgICAgc3Bhbi5kYXRhc2V0LnRpbGVJZCA9IHRpbGUuaWQ7XG4gICAgICAgICAgc3Bhbi50ZXh0Q29udGVudCA9IHRpbGUuZHJhZnRUZXh0O1xuICAgICAgICAgIHNwYW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZXYpID0+IHRoaXMub25UaWxlUG9pbnRlckRvd24oZXYsIHRpbGUpKTtcbiAgICAgICAgICBwRWwuYXBwZW5kQ2hpbGQoc3Bhbik7XG4gICAgICAgIH0gZWxzZSBpZiAoc2VnLnR5cGUgPT09ICd0b25lJykge1xuICAgICAgICAgIGNvbnN0IHRyYXAgPSBtZW1vLnRvbmVUcmFwcy5maW5kKCh0KSA9PiB0LmlkID09PSBzZWcudHJhcElkKTtcbiAgICAgICAgICBpZiAoIXRyYXApIGNvbnRpbnVlO1xuICAgICAgICAgIGNvbnN0IHNwYW4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICAgICAgY29uc3QgY2xlYW5lZCA9IHRoaXMuY2xlYW5lZFRyYXBJZHMuaGFzKHRyYXAuaWQpO1xuICAgICAgICAgIHNwYW4uY2xhc3NOYW1lID0gY2xlYW5lZCA/ICd0b25lLXRyYXAgY2xlYW5lZCcgOiAndG9uZS10cmFwJztcbiAgICAgICAgICBzcGFuLmRhdGFzZXQudHJhcElkID0gdHJhcC5pZDtcbiAgICAgICAgICBzcGFuLnRleHRDb250ZW50ID0gY2xlYW5lZCA/IHRyYXAuY2xlYW5UZXh0IDogdHJhcC5wYXNzaXZlVGV4dDtcbiAgICAgICAgICBpZiAoIWNsZWFuZWQpIHtcbiAgICAgICAgICAgIHNwYW4udGl0bGUgPSAnQ2xpY2sgdG8gdHJpbSBwYXNzaXZlLWFnZ3Jlc3NpdmUgd29yZGluZyBpbnRvIGNhbG0gcHJvZmVzc2lvbmFsIHByb3NlJztcbiAgICAgICAgICAgIHNwYW4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZXYpID0+IHRoaXMub25Ub25lVHJhcENsaWNrKGV2LCB0cmFwLmlkKSk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHBFbC5hcHBlbmRDaGlsZChzcGFuKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgdGhpcy5kcmFmdEJvZHlFbC5hcHBlbmRDaGlsZChwRWwpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQmx1ZkdyaWQoKTogdm9pZCB7XG4gICAgY29uc3Qgc2xvdHMgPSB0aGlzLmV4ZWNVcGRhdGVWaXNpYmxlID8gWy4uLkJBU0VfU0xPVFMsIEVYRUNfU0xPVF0gOiBbLi4uQkFTRV9TTE9UU107XG4gICAgdGhpcy5ibHVmR3JpZEVsLmlubmVySFRNTCA9ICcnO1xuXG4gICAgZm9yIChjb25zdCBjZmcgb2Ygc2xvdHMpIHtcbiAgICAgIGlmIChjZmcuZ3JvdXBMYWJlbCkge1xuICAgICAgICBjb25zdCBsYWJlbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICBsYWJlbC5jbGFzc05hbWUgPSAnc2xvdC1ncm91cC1sYWJlbCc7XG4gICAgICAgIGxhYmVsLnRleHRDb250ZW50ID0gY2ZnLmdyb3VwTGFiZWw7XG4gICAgICAgIHRoaXMuYmx1ZkdyaWRFbC5hcHBlbmRDaGlsZChsYWJlbCk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHNsb3RFbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgc2xvdEVsLmNsYXNzTmFtZSA9IGBibHVmLXNsb3Qgc2xvdC0ke2NmZy5jYXRlZ29yeX1gO1xuICAgICAgc2xvdEVsLmRhdGFzZXQuc2xvdElkID0gY2ZnLnNsb3RJZDtcbiAgICAgIHNsb3RFbC5kYXRhc2V0LmNhdGVnb3J5ID0gY2ZnLmNhdGVnb3J5O1xuXG4gICAgICBjb25zdCBwbGFjZWQgPSB0aGlzLnBsYWNlZEJ5U2xvdC5nZXQoY2ZnLnNsb3RJZCk7XG4gICAgICBpZiAocGxhY2VkKSB7XG4gICAgICAgIHNsb3RFbC5jbGFzc0xpc3QuYWRkKCdmaWxsZWQnKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zZWxlY3RlZFRpbGVJZCkge1xuICAgICAgICBjb25zdCBzZWwgPSB0aGlzLmZpbmRUaWxlQnlJZCh0aGlzLnNlbGVjdGVkVGlsZUlkKTtcbiAgICAgICAgaWYgKHNlbCkge1xuICAgICAgICAgIHNsb3RFbC5jbGFzc0xpc3QuYWRkKCdkcm9wLXJlYWR5Jyk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgY29uc3QgdGFnRWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICB0YWdFbC5jbGFzc05hbWUgPSAnc2xvdC10YWcnO1xuICAgICAgdGFnRWwudGV4dENvbnRlbnQgPSBwbGFjZWQgPyAnXHUyNzEzICcgKyBjZmcudGFnIDogY2ZnLnRhZztcblxuICAgICAgY29uc3QgdGV4dEVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgdGV4dEVsLmNsYXNzTmFtZSA9IHBsYWNlZCA/ICdzbG90LWNvbnRlbnQnIDogJ3Nsb3QtcGxhY2Vob2xkZXInO1xuICAgICAgdGV4dEVsLnRleHRDb250ZW50ID0gcGxhY2VkID8gcGxhY2VkLmJsdWZUZXh0IDogY2ZnLnBsYWNlaG9sZGVyO1xuXG4gICAgICBzbG90RWwuYXBwZW5kQ2hpbGQodGFnRWwpO1xuICAgICAgc2xvdEVsLmFwcGVuZENoaWxkKHRleHRFbCk7XG5cbiAgICAgIGlmICghcGxhY2VkKSB7XG4gICAgICAgIHNsb3RFbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMub25TbG90Q2xpY2soY2ZnKSk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuYmx1ZkdyaWRFbC5hcHBlbmRDaGlsZChzbG90RWwpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckV4ZWNVcGRhdGUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZXhlY1VwZGF0ZVZpc2libGUgfHwgdGhpcy5tZW1vQ29tcGxldGVkRmxhZykgcmV0dXJuO1xuICAgIHRoaXMuZXhlY1VwZGF0ZVZpc2libGUgPSB0cnVlO1xuICAgIGNvbnN0IG1lbW8gPSB0aGlzLmN1cnJlbnRNZW1vKCk7XG4gICAgY29uc3QgdXBkID0gbWVtby5leGVjVXBkYXRlO1xuXG4gICAgdGhpcy5leGVjQXZhdGFyRWwuc3JjID0gdXBkLmF2YXRhclBhdGg7XG4gICAgdGhpcy5leGVjTmFtZUVsLnRleHRDb250ZW50ID0gYCR7dXBkLmV4ZWNSb2xlfSBcdTIwMTQgJHt1cGQuZXhlY05hbWV9YDtcbiAgICB0aGlzLmV4ZWNNZXNzYWdlRWwudGV4dENvbnRlbnQgPSB1cGQuYWxlcnRNZXNzYWdlO1xuXG4gICAgdGhpcy5yZW5kZXJFeGVjVGlsZVRyYXkoKTtcbiAgICB0aGlzLmV4ZWNBbGVydEJveC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnJlbmRlckJsdWZHcmlkKCk7XG5cbiAgICB0aGlzLnNvdW5kLnBsYXkoJ2FsZXJ0Jyk7XG4gICAgdGhpcy5iYWNrZHJvcC50cmlnZ2VyQWxlcnRGbGFzaCgpO1xuICAgIHRoaXMuc2hvd0NvYWNoVG9hc3QoYFVyZ2VudCAke3VwZC5leGVjUm9sZX0gdXBkYXRlIGFycml2ZWQgXHUyMDE0IHNsb3QgdGhlIGdvbGRlbiB0aWxlIWAsICdpbmZvJyk7XG4gICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckV4ZWNUaWxlVHJheSgpOiB2b2lkIHtcbiAgICBjb25zdCB0aWxlID0gdGhpcy5jdXJyZW50TWVtbygpLmV4ZWNVcGRhdGUudGlsZTtcbiAgICB0aGlzLmV4ZWNUaWxlVHJheUVsLmlubmVySFRNTCA9ICcnO1xuXG4gICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICBidG4uY2xhc3NOYW1lID0gJ2V4ZWMtcHJpb3JpdHktdGlsZSc7XG4gICAgY29uc3QgaXNQbGFjZWQgPSB0aGlzLnBsYWNlZFRpbGVJZHMuaGFzKHRpbGUuaWQpO1xuICAgIGlmIChpc1BsYWNlZCkgYnRuLmNsYXNzTGlzdC5hZGQoJ3BsYWNlZCcpO1xuICAgIGlmICh0aGlzLnNlbGVjdGVkVGlsZUlkID09PSB0aWxlLmlkKSBidG4uY2xhc3NMaXN0LmFkZCgnc2VsZWN0ZWQnKTtcbiAgICBidG4udGV4dENvbnRlbnQgPSBpc1BsYWNlZCA/IGBcdTI3MTMgU2xvdHRlZDogJHt0aWxlLmJsdWZUZXh0fWAgOiBgXHUyNkExICR7dGlsZS5kcmFmdFRleHR9YDtcbiAgICBpZiAoIWlzUGxhY2VkKSB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZXYpID0+IHRoaXMub25UaWxlUG9pbnRlckRvd24oZXYsIHRpbGUpKTtcbiAgICB9XG4gICAgdGhpcy5leGVjVGlsZVRyYXlFbC5hcHBlbmRDaGlsZChidG4pO1xuICB9XG5cbiAgcHJpdmF0ZSBvblRpbGVQb2ludGVyRG93bihldjogUG9pbnRlckV2ZW50LCB0aWxlOiBEcmFmdFRpbGUpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLm1lbW9Db21wbGV0ZWRGbGFnKSByZXR1cm47XG4gICAgaWYgKHRoaXMucGxhY2VkVGlsZUlkcy5oYXModGlsZS5pZCkpIHJldHVybjtcblxuICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgdGhpcy5kcmFnZ2luZ1RpbGUgPSB0aWxlO1xuICAgIHRoaXMuZHJhZ1N0YXJ0WCA9IGV2LmNsaWVudFg7XG4gICAgdGhpcy5kcmFnU3RhcnRZID0gZXYuY2xpZW50WTtcbiAgICB0aGlzLmlzRHJhZ2dpbmdBY3RpdmUgPSBmYWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUG9pbnRlck1vdmUgPSAoZXY6IFBvaW50ZXJFdmVudCk6IHZvaWQgPT4ge1xuICAgIGlmICghdGhpcy5kcmFnZ2luZ1RpbGUpIHJldHVybjtcblxuICAgIGNvbnN0IGR4ID0gZXYuY2xpZW50WCAtIHRoaXMuZHJhZ1N0YXJ0WDtcbiAgICBjb25zdCBkeSA9IGV2LmNsaWVudFkgLSB0aGlzLmRyYWdTdGFydFk7XG4gICAgaWYgKCF0aGlzLmlzRHJhZ2dpbmdBY3RpdmUgJiYgTWF0aC5oeXBvdChkeCwgZHkpID4gOCkge1xuICAgICAgdGhpcy5pc0RyYWdnaW5nQWN0aXZlID0gdHJ1ZTtcbiAgICAgIHRoaXMuc291bmQucGxheSgncGljaycpO1xuICAgICAgdGhpcy5kcmFnR2hvc3RFbC50ZXh0Q29udGVudCA9IHRoaXMuZHJhZ2dpbmdUaWxlLmJsdWZUZXh0O1xuICAgICAgdGhpcy5kcmFnR2hvc3RFbC5jbGFzc0xpc3QudG9nZ2xlKCdleGVjLWdob3N0JywgdGhpcy5kcmFnZ2luZ1RpbGUuY2F0ZWdvcnkgPT09ICdleGVjJyk7XG4gICAgICB0aGlzLmRyYWdHaG9zdEVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmlzRHJhZ2dpbmdBY3RpdmUpIHtcbiAgICAgIHRoaXMuZHJhZ0dob3N0RWwuc3R5bGUubGVmdCA9IGAke2V2LmNsaWVudFh9cHhgO1xuICAgICAgdGhpcy5kcmFnR2hvc3RFbC5zdHlsZS50b3AgPSBgJHtldi5jbGllbnRZfXB4YDtcblxuICAgICAgY29uc3QgZWxVbmRlciA9IGRvY3VtZW50LmVsZW1lbnRGcm9tUG9pbnQoZXYuY2xpZW50WCwgZXYuY2xpZW50WSk7XG4gICAgICBjb25zdCBzbG90RWwgPSBlbFVuZGVyPy5jbG9zZXN0PEhUTUxFbGVtZW50PignLmJsdWYtc2xvdDpub3QoLmZpbGxlZCknKTtcbiAgICAgIGNvbnN0IG5ld1Nsb3RJZCA9IHNsb3RFbD8uZGF0YXNldC5zbG90SWQgPz8gbnVsbDtcbiAgICAgIGlmIChuZXdTbG90SWQgIT09IHRoaXMuaG92ZXJlZFNsb3RJZCkge1xuICAgICAgICB0aGlzLmhvdmVyZWRTbG90SWQgPSBuZXdTbG90SWQ7XG4gICAgICAgIHRoaXMuYmx1ZkdyaWRFbC5xdWVyeVNlbGVjdG9yQWxsKCcuYmx1Zi1zbG90JykuZm9yRWFjaCgoZWwpID0+IHtcbiAgICAgICAgICBlbC5jbGFzc0xpc3QudG9nZ2xlKFxuICAgICAgICAgICAgJ2Ryb3AtcmVhZHknLFxuICAgICAgICAgICAgKGVsIGFzIEhUTUxFbGVtZW50KS5kYXRhc2V0LnNsb3RJZCA9PT0gdGhpcy5ob3ZlcmVkU2xvdElkXG4gICAgICAgICAgKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuICB9O1xuXG4gIHByaXZhdGUgaGFuZGxlUG9pbnRlclVwID0gKGV2OiBQb2ludGVyRXZlbnQpOiB2b2lkID0+IHtcbiAgICBpZiAoIXRoaXMuZHJhZ2dpbmdUaWxlKSByZXR1cm47XG4gICAgY29uc3QgdGlsZSA9IHRoaXMuZHJhZ2dpbmdUaWxlO1xuICAgIHRoaXMuZHJhZ2dpbmdUaWxlID0gbnVsbDtcblxuICAgIGlmICh0aGlzLmlzRHJhZ2dpbmdBY3RpdmUpIHtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZ0FjdGl2ZSA9IGZhbHNlO1xuICAgICAgdGhpcy5kcmFnR2hvc3RFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIGNvbnN0IHRhcmdldFNsb3RJZCA9IHRoaXMuaG92ZXJlZFNsb3RJZDtcbiAgICAgIHRoaXMuaG92ZXJlZFNsb3RJZCA9IG51bGw7XG5cbiAgICAgIGlmICh0YXJnZXRTbG90SWQpIHtcbiAgICAgICAgY29uc3QgY2ZnID0gWy4uLkJBU0VfU0xPVFMsIEVYRUNfU0xPVF0uZmluZCgocykgPT4gcy5zbG90SWQgPT09IHRhcmdldFNsb3RJZCk7XG4gICAgICAgIGlmIChjZmcpIHtcbiAgICAgICAgICB0aGlzLmF0dGVtcHRQbGFjZVRpbGUodGlsZSwgY2ZnLCBldi5jbGllbnRYLCBldi5jbGllbnRZKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMucmVuZGVyQmx1ZkdyaWQoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gVHJlYXQgYXMgY3Jpc3AgY2xpY2svdGFwIHRvIHNlbGVjdCAob3IgZGVzZWxlY3QpXG4gICAgICBpZiAodGhpcy5zZWxlY3RlZFRpbGVJZCA9PT0gdGlsZS5pZCkge1xuICAgICAgICB0aGlzLmNsZWFyU2VsZWN0aW9uKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNlbGVjdGVkVGlsZUlkID0gdGlsZS5pZDtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5KCdwaWNrJyk7XG4gICAgICAgIHRoaXMucmVuZGVyRHJhZnQoKTtcbiAgICAgICAgaWYgKHRoaXMuZXhlY1VwZGF0ZVZpc2libGUpIHRoaXMucmVuZGVyRXhlY1RpbGVUcmF5KCk7XG4gICAgICAgIHRoaXMucmVuZGVyQmx1ZkdyaWQoKTtcbiAgICAgIH1cbiAgICB9XG4gIH07XG5cbiAgcHJpdmF0ZSBoYW5kbGVQb2ludGVyQ2FuY2VsID0gKCk6IHZvaWQgPT4ge1xuICAgIHRoaXMuZHJhZ2dpbmdUaWxlID0gbnVsbDtcbiAgICB0aGlzLmlzRHJhZ2dpbmdBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmhvdmVyZWRTbG90SWQgPSBudWxsO1xuICAgIHRoaXMuZHJhZ0dob3N0RWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH07XG5cbiAgcHJpdmF0ZSBvblNsb3RDbGljayhjZmc6IFNsb3RDb25maWcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLm1lbW9Db21wbGV0ZWRGbGFnKSByZXR1cm47XG4gICAgaWYgKCF0aGlzLnNlbGVjdGVkVGlsZUlkKSB7XG4gICAgICB0aGlzLnNob3dDb2FjaFRvYXN0KCdTZWxlY3QgYSBibHVlIHRleHQgdGlsZSBvbiB0aGUgbGVmdCBmaXJzdCwgdGhlbiBjbGljayBhIHNsb3QhJywgJ2luZm8nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgdGlsZSA9IHRoaXMuZmluZFRpbGVCeUlkKHRoaXMuc2VsZWN0ZWRUaWxlSWQpO1xuICAgIGlmICghdGlsZSkgcmV0dXJuO1xuXG4gICAgY29uc3Qgc2xvdEVsID0gdGhpcy5ibHVmR3JpZEVsLnF1ZXJ5U2VsZWN0b3I8SFRNTEVsZW1lbnQ+KGBbZGF0YS1zbG90LWlkPVwiJHtjZmcuc2xvdElkfVwiXWApO1xuICAgIGNvbnN0IHJlY3QgPSBzbG90RWw/LmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IGN4ID0gcmVjdCA/IHJlY3QubGVmdCArIHJlY3Qud2lkdGggKiAwLjUgOiB3aW5kb3cuaW5uZXJXaWR0aCAqIDAuNztcbiAgICBjb25zdCBjeSA9IHJlY3QgPyByZWN0LnRvcCArIHJlY3QuaGVpZ2h0ICogMC41IDogd2luZG93LmlubmVySGVpZ2h0ICogMC41O1xuICAgIHRoaXMuYXR0ZW1wdFBsYWNlVGlsZSh0aWxlLCBjZmcsIGN4LCBjeSk7XG4gIH1cblxuICBwcml2YXRlIGF0dGVtcHRQbGFjZVRpbGUodGlsZTogRHJhZnRUaWxlLCBjZmc6IFNsb3RDb25maWcsIGZ4WDogbnVtYmVyLCBmeFk6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBsYWNlZEJ5U2xvdC5oYXMoY2ZnLnNsb3RJZCkpIHJldHVybjtcblxuICAgIGlmICh0aWxlLmNhdGVnb3J5ICE9PSBjZmcuY2F0ZWdvcnkpIHtcbiAgICAgIHRoaXMuc291bmQucGxheSgnd3JvbmcnKTtcbiAgICAgIGNvbnN0IHNsb3RFbCA9IHRoaXMuYmx1ZkdyaWRFbC5xdWVyeVNlbGVjdG9yPEhUTUxFbGVtZW50PihgW2RhdGEtc2xvdC1pZD1cIiR7Y2ZnLnNsb3RJZH1cIl1gKTtcbiAgICAgIGlmIChzbG90RWwpIHtcbiAgICAgICAgc2xvdEVsLmNsYXNzTGlzdC5yZW1vdmUoJ3NoYWtlJyk7XG4gICAgICAgIHZvaWQgc2xvdEVsLm9mZnNldFdpZHRoO1xuICAgICAgICBzbG90RWwuY2xhc3NMaXN0LmFkZCgnc2hha2UnKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc2hvd0NvYWNoVG9hc3QodGlsZS53cm9uZ1Nsb3RIaW50LCAnd2FybicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFZhbGlkIHNuYXAhXG4gICAgdGhpcy5wbGFjZWRCeVNsb3Quc2V0KGNmZy5zbG90SWQsIHRpbGUpO1xuICAgIHRoaXMucGxhY2VkVGlsZUlkcy5hZGQodGlsZS5pZCk7XG4gICAgdGhpcy5zZWxlY3RlZFRpbGVJZCA9IG51bGw7XG5cbiAgICBjb25zdCBwb2ludHMgPSB0aWxlLmNhdGVnb3J5ID09PSAnZXhlYycgPyAyNTAgOiB0aWxlLmNhdGVnb3J5ID09PSAnYmx1ZicgPyAyMDAgOiAxMjA7XG4gICAgdGhpcy5zY29yZSArPSBwb2ludHM7XG5cbiAgICB0aGlzLnNvdW5kLnBsYXkoJ3NuYXAnLCB0aWxlLmNhdGVnb3J5ID09PSAnZXhlYycgPyAxLjE1IDogMS4wKTtcbiAgICB0aGlzLmJhY2tkcm9wLnNwYXduQnVyc3QoXG4gICAgICBmeFgsXG4gICAgICBmeFksXG4gICAgICB0aWxlLmNhdGVnb3J5ID09PSAnZXhlYydcbiAgICAgICAgPyBbJyNmNTllMGInLCAnI2ZiYmYyNCcsICcjMTBiOTgxJ11cbiAgICAgICAgOiBbJyMyNTYzZWInLCAnIzEwYjk4MScsICcjNjBhNWZhJ10sXG4gICAgICAxOFxuICAgICk7XG5cbiAgICBpZiAobmF2aWdhdG9yLnZpYnJhdGUpIG5hdmlnYXRvci52aWJyYXRlKDE0KTtcblxuICAgIHRoaXMucmVuZGVyRHJhZnQoKTtcbiAgICBpZiAodGhpcy5leGVjVXBkYXRlVmlzaWJsZSkgdGhpcy5yZW5kZXJFeGVjVGlsZVRyYXkoKTtcbiAgICB0aGlzLnJlbmRlckJsdWZHcmlkKCk7XG4gICAgdGhpcy51cGRhdGVDbGFyaXR5TWV0ZXJzKCk7XG4gICAgdGhpcy51cGRhdGVEcmFmdE1ldGEoKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuXG4gICAgLy8gQ2hlY2sgaWYgRXhlY3V0aXZlIFVwZGF0ZSBzaG91bGQgdHJpZ2dlciBub3dcbiAgICBjb25zdCBtZW1vID0gdGhpcy5jdXJyZW50TWVtbygpO1xuICAgIGlmIChcbiAgICAgICF0aGlzLmV4ZWNVcGRhdGVWaXNpYmxlICYmXG4gICAgICB0aGlzLnBsYWNlZFRpbGVJZHMuc2l6ZSA+PSBtZW1vLmV4ZWNVcGRhdGUudHJpZ2dlckFmdGVyUGxhY2VtZW50c1xuICAgICkge1xuICAgICAgdGhpcy50cmlnZ2VyRXhlY1VwZGF0ZSgpO1xuICAgIH1cblxuICAgIHRoaXMuY2hlY2tNZW1vQ29tcGxldGUoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgb25Ub25lVHJhcENsaWNrKGV2OiBNb3VzZUV2ZW50LCB0cmFwSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMubWVtb0NvbXBsZXRlZEZsYWcpIHJldHVybjtcbiAgICBpZiAodGhpcy5jbGVhbmVkVHJhcElkcy5oYXModHJhcElkKSkgcmV0dXJuO1xuXG4gICAgY29uc3QgbWVtbyA9IHRoaXMuY3VycmVudE1lbW8oKTtcbiAgICBjb25zdCB0cmFwID0gbWVtby50b25lVHJhcHMuZmluZCgodCkgPT4gdC5pZCA9PT0gdHJhcElkKTtcbiAgICBpZiAoIXRyYXApIHJldHVybjtcblxuICAgIHRoaXMuY2xlYW5lZFRyYXBJZHMuYWRkKHRyYXBJZCk7XG4gICAgdGhpcy5zY29yZSArPSAxNTA7XG4gICAgdGhpcy5zb3VuZC5wbGF5KCd0cmltJyk7XG4gICAgdGhpcy5iYWNrZHJvcC5zcGF3bkJ1cnN0KGV2LmNsaWVudFgsIGV2LmNsaWVudFksIFsnIzEwYjk4MScsICcjMzRkMzk5JywgJyNmYmJmMjQnXSwgMTQpO1xuICAgIGlmIChuYXZpZ2F0b3IudmlicmF0ZSkgbmF2aWdhdG9yLnZpYnJhdGUoMTIpO1xuXG4gICAgdGhpcy5zaG93Q29hY2hUb2FzdCh0cmFwLmNvYWNoTm90ZSwgJ2luZm8nKTtcbiAgICB0aGlzLnJlbmRlckRyYWZ0KCk7XG4gICAgdGhpcy51cGRhdGVDbGFyaXR5TWV0ZXJzKCk7XG4gICAgdGhpcy51cGRhdGVEcmFmdE1ldGEoKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICAgIHRoaXMuY2hlY2tNZW1vQ29tcGxldGUoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJTZWxlY3Rpb24oKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNlbGVjdGVkVGlsZUlkKSByZXR1cm47XG4gICAgdGhpcy5zZWxlY3RlZFRpbGVJZCA9IG51bGw7XG4gICAgdGhpcy5yZW5kZXJEcmFmdCgpO1xuICAgIGlmICh0aGlzLmV4ZWNVcGRhdGVWaXNpYmxlKSB0aGlzLnJlbmRlckV4ZWNUaWxlVHJheSgpO1xuICAgIHRoaXMucmVuZGVyQmx1ZkdyaWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZU1ldGVycygpOiB7IGNsYXJpdHk6IG51bWJlcjsgY29uY2lzZW5lc3M6IG51bWJlcjsgdG9uZTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IG1lbW8gPSB0aGlzLmN1cnJlbnRNZW1vKCk7XG4gICAgY29uc3QgYmFzZSA9IG1lbW8uYmFzZWxpbmVNZXRlcnM7XG5cbiAgICBjb25zdCB0b3RhbFRpbGVzID0gbWVtby50aWxlcy5sZW5ndGggKyAxOyAvLyBpbmNsdWRpbmcgZXhlYyB1cGRhdGVcbiAgICBjb25zdCBwbGFjZWRSYXRpbyA9IE1hdGgubWluKDEsIHRoaXMucGxhY2VkVGlsZUlkcy5zaXplIC8gdG90YWxUaWxlcyk7XG4gICAgY29uc3QgaGFzQmx1ZiA9IHRoaXMucGxhY2VkQnlTbG90Lmhhcygnc2xvdC1ibHVmJykgPyAxIDogMDtcbiAgICBjb25zdCB0b25lUmF0aW8gPVxuICAgICAgbWVtby50b25lVHJhcHMubGVuZ3RoID4gMCA/IHRoaXMuY2xlYW5lZFRyYXBJZHMuc2l6ZSAvIG1lbW8udG9uZVRyYXBzLmxlbmd0aCA6IDE7XG5cbiAgICBjb25zdCBjbGFyaXR5ID0gTWF0aC5yb3VuZChiYXNlLmNsYXJpdHkgKyAoOTggLSBiYXNlLmNsYXJpdHkpICogKGhhc0JsdWYgKiAwLjM1ICsgcGxhY2VkUmF0aW8gKiAwLjY1KSk7XG4gICAgY29uc3QgY29uY2lzZW5lc3MgPSBNYXRoLnJvdW5kKGJhc2UuY29uY2lzZW5lc3MgKyAoOTYgLSBiYXNlLmNvbmNpc2VuZXNzKSAqIChwbGFjZWRSYXRpbyAqIDAuOCArIHRvbmVSYXRpbyAqIDAuMikpO1xuICAgIGNvbnN0IHRvbmUgPSBNYXRoLnJvdW5kKGJhc2UudG9uZSArICgxMDAgLSBiYXNlLnRvbmUpICogKHRvbmVSYXRpbyAqIDAuODIgKyBwbGFjZWRSYXRpbyAqIDAuMTgpKTtcblxuICAgIHJldHVybiB7XG4gICAgICBjbGFyaXR5OiBNYXRoLm1pbigxMDAsIGNsYXJpdHkpLFxuICAgICAgY29uY2lzZW5lc3M6IE1hdGgubWluKDEwMCwgY29uY2lzZW5lc3MpLFxuICAgICAgdG9uZTogTWF0aC5taW4oMTAwLCB0b25lKSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDbGFyaXR5TWV0ZXJzKCk6IHZvaWQge1xuICAgIGNvbnN0IG1lbW8gPSB0aGlzLmN1cnJlbnRNZW1vKCk7XG4gICAgY29uc3QgYmFzZSA9IG1lbW8uYmFzZWxpbmVNZXRlcnM7XG4gICAgY29uc3Qgbm93ID0gdGhpcy5jb21wdXRlTWV0ZXJzKCk7XG5cbiAgICB0aGlzLnNldE1ldGVyKCdjbGFyaXR5JywgYmFzZS5jbGFyaXR5LCBub3cuY2xhcml0eSk7XG4gICAgdGhpcy5zZXRNZXRlcignY29uY2lzZScsIGJhc2UuY29uY2lzZW5lc3MsIG5vdy5jb25jaXNlbmVzcyk7XG4gICAgdGhpcy5zZXRNZXRlcigndG9uZScsIGJhc2UudG9uZSwgbm93LnRvbmUpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRNZXRlcihrZXk6ICdjbGFyaXR5JyB8ICdjb25jaXNlJyB8ICd0b25lJywgYmVmb3JlOiBudW1iZXIsIGFmdGVyOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBiZWZvcmVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGBtLSR7a2V5fS1iZWZvcmVgKSE7XG4gICAgY29uc3QgYWZ0ZXJFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGBtLSR7a2V5fS1hZnRlcmApITtcbiAgICBjb25zdCBiYXNlQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoYG0tJHtrZXl9LWJhc2VgKSE7XG4gICAgY29uc3QgZmlsbEJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGBtLSR7a2V5fS1maWxsYCkhO1xuXG4gICAgYmVmb3JlRWwudGV4dENvbnRlbnQgPSBgJHtiZWZvcmV9JWA7XG4gICAgYWZ0ZXJFbC50ZXh0Q29udGVudCA9IGAke2FmdGVyfSVgO1xuICAgIGFmdGVyRWwuY2xhc3NMaXN0LnRvZ2dsZSgnYm9vc3RlZCcsIGFmdGVyID4gYmVmb3JlICsgMTApO1xuICAgIGJhc2VCYXIuc3R5bGUud2lkdGggPSBgJHtiZWZvcmV9JWA7XG4gICAgZmlsbEJhci5zdHlsZS53aWR0aCA9IGAke2FmdGVyfSVgO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVEcmFmdE1ldGEoKTogdm9pZCB7XG4gICAgY29uc3QgbWVtbyA9IHRoaXMuY3VycmVudE1lbW8oKTtcbiAgICBjb25zdCB0b3RhbEl0ZW1zID0gbWVtby50aWxlcy5sZW5ndGggKyAxICsgbWVtby50b25lVHJhcHMubGVuZ3RoO1xuICAgIGNvbnN0IGRvbmVJdGVtcyA9IHRoaXMucGxhY2VkVGlsZUlkcy5zaXplICsgdGhpcy5jbGVhbmVkVHJhcElkcy5zaXplO1xuICAgIGNvbnN0IHJhdGlvID0gZG9uZUl0ZW1zIC8gdG90YWxJdGVtcztcbiAgICBjb25zdCBjdXJyZW50V29yZHMgPSBNYXRoLnJvdW5kKFxuICAgICAgbWVtby5kcmFmdFdvcmRDb3VudCAtIChtZW1vLmRyYWZ0V29yZENvdW50IC0gbWVtby5ibHVmV29yZENvdW50KSAqIHJhdGlvXG4gICAgKTtcbiAgICB0aGlzLmRyYWZ0V29yZHNFbC50ZXh0Q29udGVudCA9IGAke21lbW8uZHJhZnRXb3JkQ291bnR9IFx1MjE5MiAke2N1cnJlbnRXb3Jkc30gd29yZHNgO1xuXG4gICAgY29uc3QgcmVtYWluaW5nVHJhcHMgPSBtZW1vLnRvbmVUcmFwcy5sZW5ndGggLSB0aGlzLmNsZWFuZWRUcmFwSWRzLnNpemU7XG4gICAgaWYgKHJlbWFpbmluZ1RyYXBzID4gMCkge1xuICAgICAgdGhpcy50b25lQ291bnRlckVsLnRleHRDb250ZW50ID0gYCR7cmVtYWluaW5nVHJhcHN9IHRvbmUgdHJhcCR7cmVtYWluaW5nVHJhcHMgPiAxID8gJ3MnIDogJyd9YDtcbiAgICAgIHRoaXMudG9uZUNvdW50ZXJFbC5jbGFzc0xpc3QucmVtb3ZlKCdjbGVhbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRvbmVDb3VudGVyRWwudGV4dENvbnRlbnQgPSAnVG9uZSBDbGVhbiBcdTI3MTMnO1xuICAgICAgdGhpcy50b25lQ291bnRlckVsLmNsYXNzTGlzdC5hZGQoJ2NsZWFuJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjaGVja01lbW9Db21wbGV0ZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tZW1vQ29tcGxldGVkRmxhZykgcmV0dXJuO1xuICAgIGNvbnN0IG1lbW8gPSB0aGlzLmN1cnJlbnRNZW1vKCk7XG4gICAgY29uc3QgYWxsQmFzZVBsYWNlZCA9IG1lbW8udGlsZXMuZXZlcnkoKHQpID0+IHRoaXMucGxhY2VkVGlsZUlkcy5oYXModC5pZCkpO1xuICAgIGNvbnN0IGV4ZWNQbGFjZWQgPSB0aGlzLnBsYWNlZFRpbGVJZHMuaGFzKG1lbW8uZXhlY1VwZGF0ZS50aWxlLmlkKTtcbiAgICBjb25zdCBhbGxUb25lQ2xlYW4gPSBtZW1vLnRvbmVUcmFwcy5ldmVyeSgodCkgPT4gdGhpcy5jbGVhbmVkVHJhcElkcy5oYXModC5pZCkpO1xuXG4gICAgLy8gSWYgYmFzZSB0aWxlcyBhcmUgYWxsIHBsYWNlZCBiZWZvcmUgZXhlYyB1cGRhdGUgdHJpZ2dlcmVkLCB0cmlnZ2VyIGV4ZWMgdXBkYXRlIGltbWVkaWF0ZWx5IVxuICAgIGlmIChhbGxCYXNlUGxhY2VkICYmICF0aGlzLmV4ZWNVcGRhdGVWaXNpYmxlKSB7XG4gICAgICB0aGlzLnRyaWdnZXJFeGVjVXBkYXRlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKGFsbEJhc2VQbGFjZWQgJiYgZXhlY1BsYWNlZCAmJiBhbGxUb25lQ2xlYW4pIHtcbiAgICAgIHRoaXMubWVtb0NvbXBsZXRlZEZsYWcgPSB0cnVlO1xuICAgICAgY29uc3QgbWV0ZXJzID0gdGhpcy5jb21wdXRlTWV0ZXJzKCk7XG4gICAgICBjb25zdCBjbGFyaXR5R2FpbiA9IG1ldGVycy5jbGFyaXR5IC0gbWVtby5iYXNlbGluZU1ldGVycy5jbGFyaXR5O1xuICAgICAgdGhpcy5zY29yZSArPSAzMDA7XG5cbiAgICAgIHRoaXMucnVuUmVzdWx0cy5wdXNoKHtcbiAgICAgICAgbWVtb0lkOiBtZW1vLmlkLFxuICAgICAgICB0aXRsZTogbWVtby5ibHVmVGl0bGUsXG4gICAgICAgIGNvbXBsZXRlZDogdHJ1ZSxcbiAgICAgICAgYmVmb3JlQ2xhcml0eTogbWVtby5iYXNlbGluZU1ldGVycy5jbGFyaXR5LFxuICAgICAgICBhZnRlckNsYXJpdHk6IG1ldGVycy5jbGFyaXR5LFxuICAgICAgICBiZWZvcmVDb25jaXNlOiBtZW1vLmJhc2VsaW5lTWV0ZXJzLmNvbmNpc2VuZXNzLFxuICAgICAgICBhZnRlckNvbmNpc2U6IG1ldGVycy5jb25jaXNlbmVzcyxcbiAgICAgICAgYmVmb3JlVG9uZTogbWVtby5iYXNlbGluZU1ldGVycy50b25lLFxuICAgICAgICBhZnRlclRvbmU6IG1ldGVycy50b25lLFxuICAgICAgICBleGVjSGFuZGxlZDogdHJ1ZSxcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLnNvdW5kLnBsYXkoJ2NvbXBsZXRlJyk7XG4gICAgICB0aGlzLmJhY2tkcm9wLnNwYXduQnVyc3QoXG4gICAgICAgIHdpbmRvdy5pbm5lcldpZHRoICogMC43MixcbiAgICAgICAgd2luZG93LmlubmVySGVpZ2h0ICogMC41NSxcbiAgICAgICAgWycjMTBiOTgxJywgJyMyNTYzZWInLCAnI2Y1OWUwYicsICcjMzRkMzk5J10sXG4gICAgICAgIDM2XG4gICAgICApO1xuXG4gICAgICB0aGlzLmFwcHJvdmVkU3ViRWwudGV4dENvbnRlbnQgPSBgQ2xhcml0eSArJHtjbGFyaXR5R2Fpbn0lIFx1MjAyMiBDb25jaXNlbmVzcyAke21ldGVycy5jb25jaXNlbmVzc30lIFx1MjAyMiBUb25lICR7bWV0ZXJzLnRvbmV9JWA7XG4gICAgICB0aGlzLm5leHRNZW1vQnRuLnRleHRDb250ZW50ID1cbiAgICAgICAgdGhpcy5tZW1vSW5kZXggPCBNRU1PX1NDRU5BUklPUy5sZW5ndGggLSAxID8gJ05leHQgTWVtbyBcdTIxOTInIDogJ1ZpZXcgQnJpZWZpbmcgUmVzdWx0cyBcdTIxOTInO1xuICAgICAgdGhpcy5hcHByb3ZlZEJhbm5lckVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy51cGRhdGVIdWQoKTtcbiAgICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZVRvTmV4dE1lbW8oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubWVtb0luZGV4IDwgTUVNT19TQ0VOQVJJT1MubGVuZ3RoIC0gMSkge1xuICAgICAgdGhpcy5sb2FkTWVtbyh0aGlzLm1lbW9JbmRleCArIDEpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmZpbmlzaFNwcmludCh0cnVlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaFNwcmludChhbGxDbGVhcmVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSByZXR1cm47XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuXG4gICAgLy8gUmVjb3JkIGN1cnJlbnQgbWVtbyBpZiBpbmNvbXBsZXRlIHdoZW4gdGltZXIgcmFuIG91dFxuICAgIGlmICghYWxsQ2xlYXJlZCAmJiAhdGhpcy5tZW1vQ29tcGxldGVkRmxhZykge1xuICAgICAgY29uc3QgbWVtbyA9IHRoaXMuY3VycmVudE1lbW8oKTtcbiAgICAgIGNvbnN0IG1ldGVycyA9IHRoaXMuY29tcHV0ZU1ldGVycygpO1xuICAgICAgdGhpcy5ydW5SZXN1bHRzLnB1c2goe1xuICAgICAgICBtZW1vSWQ6IG1lbW8uaWQsXG4gICAgICAgIHRpdGxlOiBtZW1vLmJsdWZUaXRsZSxcbiAgICAgICAgY29tcGxldGVkOiBmYWxzZSxcbiAgICAgICAgYmVmb3JlQ2xhcml0eTogbWVtby5iYXNlbGluZU1ldGVycy5jbGFyaXR5LFxuICAgICAgICBhZnRlckNsYXJpdHk6IG1ldGVycy5jbGFyaXR5LFxuICAgICAgICBiZWZvcmVDb25jaXNlOiBtZW1vLmJhc2VsaW5lTWV0ZXJzLmNvbmNpc2VuZXNzLFxuICAgICAgICBhZnRlckNvbmNpc2U6IG1ldGVycy5jb25jaXNlbmVzcyxcbiAgICAgICAgYmVmb3JlVG9uZTogbWVtby5iYXNlbGluZU1ldGVycy50b25lLFxuICAgICAgICBhZnRlclRvbmU6IG1ldGVycy50b25lLFxuICAgICAgICBleGVjSGFuZGxlZDogdGhpcy5wbGFjZWRUaWxlSWRzLmhhcyhtZW1vLmV4ZWNVcGRhdGUudGlsZS5pZCksXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBUaW1lIGJvbnVzIGlmIGFsbCAzIG1lbW9zIGNsZWFyZWRcbiAgICBjb25zdCB0aW1lQm9udXMgPSBhbGxDbGVhcmVkID8gTWF0aC5yb3VuZCh0aGlzLnRpbWVSZW1haW5pbmcgKiA1KSA6IDA7XG4gICAgdGhpcy5zY29yZSArPSB0aW1lQm9udXM7XG5cbiAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuYmVzdFNjb3JlKSB7XG4gICAgICB0aGlzLmJlc3RTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgICB2b2lkIHNhdmVTdGF0ZSgnYmx1Zl9iZXN0X3Njb3JlJywgdGhpcy5iZXN0U2NvcmUpO1xuICAgIH1cblxuICAgIGNvbnN0IGNvbXBsZXRlZENvdW50ID0gdGhpcy5ydW5SZXN1bHRzLmZpbHRlcigocikgPT4gci5jb21wbGV0ZWQpLmxlbmd0aDtcbiAgICBjb25zdCBhdmdDbGFyaXR5R2FpbiA9XG4gICAgICB0aGlzLnJ1blJlc3VsdHMubGVuZ3RoID4gMFxuICAgICAgICA/IE1hdGgucm91bmQoXG4gICAgICAgICAgICB0aGlzLnJ1blJlc3VsdHMucmVkdWNlKChzdW0sIHIpID0+IHN1bSArIChyLmFmdGVyQ2xhcml0eSAtIHIuYmVmb3JlQ2xhcml0eSksIDApIC9cbiAgICAgICAgICAgICAgdGhpcy5ydW5SZXN1bHRzLmxlbmd0aFxuICAgICAgICAgIClcbiAgICAgICAgOiAwO1xuXG4gICAgbGV0IGdyYWRlID0gJ0MnO1xuICAgIGlmIChjb21wbGV0ZWRDb3VudCA9PT0gMyAmJiB0aGlzLnRpbWVSZW1haW5pbmcgPj0gNDUpIGdyYWRlID0gJ1MnO1xuICAgIGVsc2UgaWYgKGNvbXBsZXRlZENvdW50ID09PSAzKSBncmFkZSA9ICdBKyc7XG4gICAgZWxzZSBpZiAoY29tcGxldGVkQ291bnQgPT09IDIpIGdyYWRlID0gJ0IrJztcbiAgICBlbHNlIGlmIChjb21wbGV0ZWRDb3VudCA9PT0gMSkgZ3JhZGUgPSAnQic7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0cy1ncmFkZScpIS50ZXh0Q29udGVudCA9IGdyYWRlO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHRzLWV5ZWJyb3cnKSEudGV4dENvbnRlbnQgPSBhbGxDbGVhcmVkXG4gICAgICA/ICdMRUFERVJTSElQIEJSSUVGSU5HIFJFQURZJ1xuICAgICAgOiAnQlJJRUZJTkcgU1RBUlRFRCBcdTIwMTQgVElNRSBVUCc7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdHMtdGl0bGUnKSEudGV4dENvbnRlbnQgPSBhbGxDbGVhcmVkXG4gICAgICA/ICdFeGVjdXRpdmUgRGVzayBDbGVhcmVkISdcbiAgICAgIDogYCR7Y29tcGxldGVkQ291bnR9IG9mICR7TUVNT19TQ0VOQVJJT1MubGVuZ3RofSBNZW1vcyBSZWFkeWA7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdHMtc3VtbWFyeScpIS50ZXh0Q29udGVudCA9IGFsbENsZWFyZWRcbiAgICAgID8gYEFsbCAzIG1lbW9zIHRyYW5zZm9ybWVkIGludG8gY3Jpc3AgQkxVRiBicmllZnMgd2l0aCArJHt0aW1lQm9udXN9IHNwZWVkIGJvbnVzIWBcbiAgICAgIDogJ1RoZSBsZWFkZXJzaGlwIGJyaWVmaW5nIHN0YXJ0ZWQgXHUyMDE0IHNoYXJwZW4geW91ciBCTFVGIGV4dHJhY3Rpb24gc3BlZWQgb24gdGhlIG5leHQgc3ByaW50Lic7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzLXNjb3JlJykhLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2NvcmUpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXMtbWVtb3MnKSEudGV4dENvbnRlbnQgPSBgJHtjb21wbGV0ZWRDb3VudH0gLyAke01FTU9fU0NFTkFSSU9TLmxlbmd0aH1gO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXMtY2xhcml0eScpIS50ZXh0Q29udGVudCA9IGArJHthdmdDbGFyaXR5R2Fpbn0lYDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzLXRpbWUnKSEudGV4dENvbnRlbnQgPSB0aGlzLmZvcm1hdFRpbWUodGhpcy50aW1lUmVtYWluaW5nKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0cy1iZXN0JykhLnRleHRDb250ZW50ID0gYEJlc3QgU2NvcmU6ICR7dGhpcy5iZXN0U2NvcmV9YDtcblxuICAgIGNvbnN0IGxpc3RFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHRzLW1lbW8tbGlzdCcpITtcbiAgICBsaXN0RWwuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBNRU1PX1NDRU5BUklPUy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3Qgc2NlbmFyaW8gPSBNRU1PX1NDRU5BUklPU1tpXTtcbiAgICAgIGNvbnN0IHJlcyA9IHRoaXMucnVuUmVzdWx0c1tpXTtcbiAgICAgIGNvbnN0IHJvdyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgcm93LmNsYXNzTmFtZSA9ICdyZXMtbWVtby1yb3cnO1xuXG4gICAgICBjb25zdCBuYW1lID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgbmFtZS5jbGFzc05hbWUgPSAncmVzLW1lbW8tbmFtZSc7XG4gICAgICBuYW1lLnRleHRDb250ZW50ID0gYCR7aSArIDF9LiAke3NjZW5hcmlvLmJsdWZUaXRsZX1gO1xuXG4gICAgICBjb25zdCBnYWluID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgaWYgKHJlcyAmJiByZXMuY29tcGxldGVkKSB7XG4gICAgICAgIGdhaW4uY2xhc3NOYW1lID0gJ3Jlcy1tZW1vLWdhaW4nO1xuICAgICAgICBnYWluLnRleHRDb250ZW50ID0gYENsYXJpdHkgJHtyZXMuYmVmb3JlQ2xhcml0eX0lIFx1MjE5MiAke3Jlcy5hZnRlckNsYXJpdHl9JSBcdTI3MTNgO1xuICAgICAgfSBlbHNlIGlmIChyZXMpIHtcbiAgICAgICAgZ2Fpbi5jbGFzc05hbWUgPSAncmVzLW1lbW8tZ2FpbiBpbmNvbXBsZXRlJztcbiAgICAgICAgZ2Fpbi50ZXh0Q29udGVudCA9IGBJbiBQcm9ncmVzcyAoJHtyZXMuYWZ0ZXJDbGFyaXR5fSUpYDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uY2xhc3NOYW1lID0gJ3Jlcy1tZW1vLWdhaW4gaW5jb21wbGV0ZSc7XG4gICAgICAgIGdhaW4udGV4dENvbnRlbnQgPSAnTm90IFN0YXJ0ZWQnO1xuICAgICAgfVxuXG4gICAgICByb3cuYXBwZW5kQ2hpbGQobmFtZSk7XG4gICAgICByb3cuYXBwZW5kQ2hpbGQoZ2Fpbik7XG4gICAgICBsaXN0RWwuYXBwZW5kQ2hpbGQocm93KTtcbiAgICB9XG5cbiAgICB0aGlzLnJlc3VsdHNPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIGlmIChhbGxDbGVhcmVkKSB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoJ3dpbicpO1xuICAgICAgdGhpcy5iYWNrZHJvcC5zcGF3bkJ1cnN0KFxuICAgICAgICB3aW5kb3cuaW5uZXJXaWR0aCAqIDAuNSxcbiAgICAgICAgd2luZG93LmlubmVySGVpZ2h0ICogMC4zNSxcbiAgICAgICAgWycjMTBiOTgxJywgJyMyNTYzZWInLCAnI2Y1OWUwYicsICcjZWM0ODk5J10sXG4gICAgICAgIDQ4XG4gICAgICApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoJ2FsZXJ0Jyk7XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVIdWQoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0NvYWNoVG9hc3QobXNnOiBzdHJpbmcsIGtpbmQ6ICdpbmZvJyB8ICd3YXJuJyk6IHZvaWQge1xuICAgIHRoaXMuY29hY2hUb2FzdEVsLnRleHRDb250ZW50ID0gbXNnO1xuICAgIHRoaXMuY29hY2hUb2FzdEVsLmNsYXNzTmFtZSA9IGBjb2FjaC10b2FzdCAke2tpbmR9YDtcbiAgICBpZiAodGhpcy5jb2FjaFRpbWVyICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMuY29hY2hUaW1lcik7XG4gICAgfVxuICAgIHRoaXMuY29hY2hUaW1lciA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMuaGlkZUNvYWNoVG9hc3QoKTtcbiAgICB9LCAyODAwKTtcbiAgfVxuXG4gIHByaXZhdGUgaGlkZUNvYWNoVG9hc3QoKTogdm9pZCB7XG4gICAgdGhpcy5jb2FjaFRvYXN0RWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIGZvcm1hdFRpbWUoc2VjOiBudW1iZXIpOiBzdHJpbmcge1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgwLCBNYXRoLmNlaWwoc2VjKSk7XG4gICAgY29uc3QgbSA9IE1hdGguZmxvb3IoY2xhbXBlZCAvIDYwKTtcbiAgICBjb25zdCBzID0gY2xhbXBlZCAlIDYwO1xuICAgIHJldHVybiBgJHtTdHJpbmcobSkucGFkU3RhcnQoMiwgJzAnKX06JHtTdHJpbmcocykucGFkU3RhcnQoMiwgJzAnKX1gO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVIdWQoKTogdm9pZCB7XG4gICAgdGhpcy50aW1lclZhbHVlRWwudGV4dENvbnRlbnQgPSB0aGlzLmZvcm1hdFRpbWUodGhpcy50aW1lUmVtYWluaW5nKTtcbiAgICB0aGlzLnRpbWVyUGlsbEVsLmNsYXNzTGlzdC50b2dnbGUoJ3VyZ2VudCcsIHRoaXMudGltZVJlbWFpbmluZyA8PSAzMCAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKTtcbiAgICB0aGlzLnNjb3JlVmFsdWVFbC50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNjb3JlKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5iYWNrZHJvcC5zdGVwKGR0KTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLnBhdXNlZCAmJiAhdGhpcy5tZW1vQ29tcGxldGVkRmxhZykge1xuICAgICAgdGhpcy50aW1lUmVtYWluaW5nID0gTWF0aC5tYXgoMCwgdGhpcy50aW1lUmVtYWluaW5nIC0gZHQpO1xuICAgICAgdGhpcy5tZW1vRWxhcHNlZCArPSBkdDtcblxuICAgICAgY29uc3QgbWVtbyA9IHRoaXMuY3VycmVudE1lbW8oKTtcbiAgICAgIGlmICghdGhpcy5leGVjVXBkYXRlVmlzaWJsZSAmJiB0aGlzLm1lbW9FbGFwc2VkID49IG1lbW8uZXhlY1VwZGF0ZS50cmlnZ2VyU2Vjb25kcykge1xuICAgICAgICB0aGlzLnRyaWdnZXJFeGVjVXBkYXRlKCk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMudXBkYXRlSHVkKCk7XG4gICAgICBpZiAodGhpcy50aW1lUmVtYWluaW5nIDw9IDApIHtcbiAgICAgICAgdGhpcy5maW5pc2hTcHJpbnQoZmFsc2UpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb29wID0gKHRpbWVzdGFtcDogbnVtYmVyKTogdm9pZCA9PiB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLCAodGltZXN0YW1wIC0gdGhpcy5sYXN0VGltZXN0YW1wKSAvIDEwMDApKTtcbiAgICB0aGlzLmxhc3RUaW1lc3RhbXAgPSB0aW1lc3RhbXA7XG5cbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICB0aGlzLmJhY2tkcm9wLnJlbmRlcigpO1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGhpcy5sb29wKTtcbiAgfTtcblxuICBwcml2YXRlIGV4cG9zZVdpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB7XG4gICAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgICBsaXZlczogMyxcbiAgICAgICAgbWVtb0luZGV4OiB0aGlzLm1lbW9JbmRleCxcbiAgICAgICAgbWVtb3NDb21wbGV0ZWQ6IHRoaXMucnVuUmVzdWx0cy5maWx0ZXIoKHIpID0+IHIuY29tcGxldGVkKS5sZW5ndGgsXG4gICAgICAgIHRpbWVSZW1haW5pbmc6IE1hdGgucm91bmQodGhpcy50aW1lUmVtYWluaW5nICogMTApIC8gMTAsXG4gICAgICAgIGNsYXJpdHk6IDAsXG4gICAgICAgIGNvbmNpc2VuZXNzOiAwLFxuICAgICAgICB0b25lOiAwLFxuICAgICAgICBleGVjVXBkYXRlQWN0aXZlOiB0aGlzLmV4ZWNVcGRhdGVWaXNpYmxlLFxuICAgICAgICBwbGF5ZXI6IHsgeDogMCwgeTogMCB9LFxuICAgICAgfSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gMC4wNSkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5iYWNrZHJvcC5yZW5kZXIoKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc3RhcnQ6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zdGFydFJ1bigpO1xuICAgICAgfSxcbiAgICAgIHJlc3RhcnQ6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zdGFydFJ1bigpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGlmICghd2luZG93LmdhbWUpIHJldHVybjtcbiAgICBjb25zdCBtZXRlcnMgPSB0aGlzLmNvbXB1dGVNZXRlcnMoKTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zY3JlZW4gPSB0aGlzLnNjcmVlbjtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgd2luZG93LmdhbWUuc3RhdGUubWVtb0luZGV4ID0gdGhpcy5tZW1vSW5kZXg7XG4gICAgd2luZG93LmdhbWUuc3RhdGUubWVtb3NDb21wbGV0ZWQgPSB0aGlzLnJ1blJlc3VsdHMuZmlsdGVyKChyKSA9PiByLmNvbXBsZXRlZCkubGVuZ3RoO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnRpbWVSZW1haW5pbmcgPSBNYXRoLnJvdW5kKHRoaXMudGltZVJlbWFpbmluZyAqIDEwKSAvIDEwO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLmNsYXJpdHkgPSBtZXRlcnMuY2xhcml0eTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5jb25jaXNlbmVzcyA9IG1ldGVycy5jb25jaXNlbmVzcztcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS50b25lID0gbWV0ZXJzLnRvbmU7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuZXhlY1VwZGF0ZUFjdGl2ZSA9IHRoaXMuZXhlY1VwZGF0ZVZpc2libGU7XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICBjYW5jZWxBbmltYXRpb25GcmFtZSh0aGlzLnJhZklkKTtcbiAgICB0aGlzLmJhY2tkcm9wLmRpc3Bvc2UoKTtcbiAgfVxufVxuXG5kb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdET01Db250ZW50TG9hZGVkJywgKCkgPT4ge1xuICBuZXcgQmx1Zk1lbW9HYW1lKCk7XG59KTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1Ysb0JBQVEsS0FBSztBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQUEsUUFDQSxDQUFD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
