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

  // src/canvasRenderer.ts
  var ROLE_COLORS = {
    setup: {
      main: "#f5a623",
      glow: "rgba(245, 166, 35, 0.55)",
      dim: "rgba(245, 166, 35, 0.22)",
      rgb: "245, 166, 35"
    },
    contrast: {
      main: "#38bdf8",
      glow: "rgba(56, 189, 248, 0.6)",
      dim: "rgba(56, 189, 248, 0.22)",
      rgb: "56, 189, 248"
    },
    resolution: {
      main: "#10b981",
      glow: "rgba(16, 185, 129, 0.6)",
      dim: "rgba(16, 185, 129, 0.22)",
      rgb: "16, 185, 129"
    }
  };
  var BlueprintCanvasRenderer = class {
    canvas;
    ctx;
    bgImage;
    bgLoaded = false;
    width = 1280;
    height = 720;
    dpr = 1;
    elapsed = 0;
    nodes = [];
    particles = [];
    bolts = [];
    rings = [];
    lockInTimer = 0;
    lockInDuration = 1.15;
    dragPreview = null;
    ambientPackets = [];
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D canvas context");
      }
      this.ctx = ctx;
      this.bgImage = new Image();
      this.bgImage.onload = () => {
        this.bgLoaded = true;
      };
      this.bgImage.src = "assets/backgrounds/blueprint_bg.png";
      this.seedAmbientPackets();
      this.resize();
    }
    seedAmbientPackets() {
      const colors = [ROLE_COLORS.setup.main, ROLE_COLORS.contrast.main, ROLE_COLORS.resolution.main];
      this.ambientPackets = [];
      for (let i = 0; i < 14; i++) {
        this.ambientPackets.push({
          x: Math.random() * 1400,
          y: Math.random() * 800,
          dir: i % 2 === 0 ? "h" : "v",
          speed: 28 + i % 5 * 14,
          color: colors[i % colors.length],
          len: 32 + i % 4 * 18
        });
      }
    }
    resize() {
      const rect = this.canvas.parentElement?.getBoundingClientRect();
      this.width = Math.max(320, Math.floor(rect?.width ?? window.innerWidth));
      this.height = Math.max(240, Math.floor(rect?.height ?? window.innerHeight));
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
    }
    setNodeAnchors(anchors) {
      this.nodes = anchors;
    }
    setDragPreview(preview) {
      this.dragPreview = preview;
    }
    triggerWarningSpark(x, y) {
      const sparkColors = ["#ff5757", "#ff9f43", "#ffeaa7", "#ffffff"];
      for (let i = 0; i < 26; i++) {
        const angle = Math.PI * 2 * i / 26 + (Math.random() - 0.5) * 0.4;
        const speed = 90 + Math.random() * 210;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 35,
          life: 0.45 + Math.random() * 0.25,
          maxLife: 0.7,
          color: sparkColors[i % sparkColors.length],
          size: 2 + Math.random() * 2.5
        });
      }
      for (let i = 0; i < 6; i++) {
        this.bolts.push({
          x,
          y,
          angle: Math.random() * Math.PI * 2,
          length: 28 + Math.random() * 34,
          life: 0.22 + Math.random() * 0.1,
          maxLife: 0.32
        });
      }
      this.rings.push({
        x,
        y,
        radius: 10,
        maxRadius: 92,
        life: 0.36,
        maxLife: 0.36,
        color: "#ff5757"
      });
    }
    triggerSnapPulse(x, y, role) {
      const c = ROLE_COLORS[role].main;
      for (let i = 0; i < 20; i++) {
        const angle = Math.PI * 2 * i / 20;
        const speed = 65 + Math.random() * 140;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0.55 + Math.random() * 0.25,
          maxLife: 0.8,
          color: i % 3 === 0 ? "#ffffff" : c,
          size: 2 + Math.random() * 2.5
        });
      }
      this.rings.push({
        x,
        y,
        radius: 14,
        maxRadius: 118,
        life: 0.48,
        maxLife: 0.48,
        color: c
      });
    }
    triggerCircuitLockIn() {
      this.lockInTimer = this.lockInDuration;
      for (const node of this.nodes) {
        const c = ROLE_COLORS[node.role].main;
        this.rings.push({
          x: node.x,
          y: node.y,
          radius: 18,
          maxRadius: 140,
          life: 0.75,
          maxLife: 0.75,
          color: c
        });
        for (let i = 0; i < 12; i++) {
          const angle = Math.PI * 2 * i / 12;
          const speed = 70 + Math.random() * 120;
          this.particles.push({
            x: node.x,
            y: node.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 0.7 + Math.random() * 0.3,
            maxLife: 1,
            color: i % 2 === 0 ? c : "#ffffff",
            size: 2.5
          });
        }
      }
    }
    step(dt) {
      const clamped = Math.min(Math.max(dt, 0), 0.05);
      this.elapsed += clamped;
      if (this.lockInTimer > 0) {
        this.lockInTimer = Math.max(0, this.lockInTimer - clamped);
      }
      for (const p of this.ambientPackets) {
        if (p.dir === "h") {
          p.x += p.speed * clamped;
          if (p.x - p.len > this.width) {
            p.x = -p.len;
            p.y = (Math.floor(Math.random() * 14) + 1) * 56;
          }
        } else {
          p.y += p.speed * clamped;
          if (p.y - p.len > this.height) {
            p.y = -p.len;
            p.x = (Math.floor(Math.random() * 20) + 1) * 64;
          }
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * clamped;
        p.y += p.vy * clamped;
        p.vx *= 0.94;
        p.vy *= 0.94;
        p.life -= clamped;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
        }
      }
      for (let i = this.bolts.length - 1; i >= 0; i--) {
        this.bolts[i].life -= clamped;
        if (this.bolts[i].life <= 0) {
          this.bolts.splice(i, 1);
        }
      }
      for (let i = this.rings.length - 1; i >= 0; i--) {
        const r = this.rings[i];
        r.life -= clamped;
        const progress = 1 - Math.max(0, r.life / r.maxLife);
        r.radius = 12 + (r.maxRadius - 12) * (1 - Math.pow(1 - progress, 3));
        if (r.life <= 0) {
          this.rings.splice(i, 1);
        }
      }
    }
    render() {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      ctx.fillStyle = "#091224";
      ctx.fillRect(0, 0, this.width, this.height);
      if (this.bgLoaded) {
        const imgAspect = this.bgImage.width / this.bgImage.height;
        const viewAspect = this.width / this.height;
        let drawW = this.width;
        let drawH = this.height;
        let offsetX = 0;
        let offsetY = 0;
        if (viewAspect > imgAspect) {
          drawH = this.width / imgAspect;
          offsetY = (this.height - drawH) * 0.5;
        } else {
          drawW = this.height * imgAspect;
          offsetX = (this.width - drawW) * 0.5;
        }
        ctx.globalAlpha = 0.78;
        ctx.drawImage(this.bgImage, offsetX, offsetY, drawW, drawH);
        ctx.globalAlpha = 1;
      }
      this.drawBlueprintGrid(ctx);
      this.drawAmbientSignals(ctx);
      if (this.nodes.length >= 2) {
        this.drawCircuitConnections(ctx);
      }
      if (this.dragPreview) {
        this.drawDragWire(ctx, this.dragPreview);
      }
      if (this.lockInTimer > 0) {
        const intensity = Math.sin(this.lockInTimer / this.lockInDuration * Math.PI);
        const grad = ctx.createRadialGradient(
          this.width * 0.5,
          this.height * 0.45,
          30,
          this.width * 0.5,
          this.height * 0.45,
          Math.max(this.width, this.height) * 0.65
        );
        grad.addColorStop(0, `rgba(52, 211, 153, ${0.22 * intensity})`);
        grad.addColorStop(0.55, `rgba(56, 189, 248, ${0.12 * intensity})`);
        grad.addColorStop(1, "rgba(9, 18, 36, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, this.width, this.height);
      }
      this.drawEffects(ctx);
      ctx.restore();
    }
    drawBlueprintGrid(ctx) {
      const step = 48;
      ctx.strokeStyle = "rgba(71, 130, 196, 0.08)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= this.width; x += step) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, this.height);
      }
      for (let y = 0; y <= this.height; y += step) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(this.width, y + 0.5);
      }
      ctx.stroke();
      const scanY = this.elapsed * 34 % (this.height + 160) - 80;
      const scanGrad = ctx.createLinearGradient(0, scanY - 50, 0, scanY + 50);
      scanGrad.addColorStop(0, "rgba(56, 189, 248, 0)");
      scanGrad.addColorStop(0.5, "rgba(56, 189, 248, 0.045)");
      scanGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = scanGrad;
      ctx.fillRect(0, scanY - 50, this.width, 100);
    }
    drawAmbientSignals(ctx) {
      ctx.lineCap = "round";
      for (const p of this.ambientPackets) {
        const grad = p.dir === "h" ? ctx.createLinearGradient(p.x - p.len, p.y, p.x, p.y) : ctx.createLinearGradient(p.x, p.y - p.len, p.x, p.y);
        grad.addColorStop(0, "rgba(0,0,0,0)");
        grad.addColorStop(1, p.color);
        ctx.strokeStyle = grad;
        ctx.globalAlpha = 0.22;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        if (p.dir === "h") {
          ctx.moveTo(p.x - p.len, p.y);
          ctx.lineTo(p.x, p.y);
        } else {
          ctx.moveTo(p.x, p.y - p.len);
          ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    drawCircuitConnections(ctx) {
      const lockBoost = this.lockInTimer > 0 ? 1 + this.lockInTimer / this.lockInDuration * 0.8 : 1;
      for (let i = 0; i < this.nodes.length - 1; i++) {
        const a = this.nodes[i];
        const b = this.nodes[i + 1];
        const destRevealed = !b.isTarget || b.isSolved;
        const srcRevealed = !a.isTarget || a.isSolved;
        const colorKey = destRevealed ? b.role : a.role;
        const palette = ROLE_COLORS[colorKey];
        const isOpenGap = a.isTarget && !a.isSolved || b.isTarget && !b.isSolved;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const isNextRow = dy > Math.min(a.height, b.height) * 0.55;
        const horizontal = !isNextRow && Math.abs(dx) > 20;
        let sx;
        let sy;
        let ex;
        let ey;
        const points = [];
        if (horizontal) {
          const dir = dx >= 0 ? 1 : -1;
          sx = a.x + dir * (a.width * 0.5);
          sy = a.y;
          ex = b.x - dir * (b.width * 0.5);
          ey = b.y;
          const midX = (sx + ex) * 0.5;
          points.push({ x: sx, y: sy }, { x: midX, y: sy }, { x: midX, y: ey }, { x: ex, y: ey });
        } else {
          sx = a.x;
          sy = a.y + a.height * 0.5;
          ex = b.x;
          ey = b.y - b.height * 0.5;
          const midY = (sy + ey) * 0.5;
          if (Math.abs(sx - ex) < 6) {
            points.push({ x: sx, y: sy }, { x: ex, y: ey });
          } else {
            points.push({ x: sx, y: sy }, { x: sx, y: midY }, { x: ex, y: midY }, { x: ex, y: ey });
          }
        }
        ctx.save();
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        if (isOpenGap) {
          ctx.setLineDash([7, 6]);
          ctx.lineDashOffset = -this.elapsed * 26;
        }
        ctx.strokeStyle = isOpenGap ? "rgba(148, 197, 255, 0.32)" : `rgba(${palette.rgb}, ${Math.min(0.75, 0.35 * lockBoost)})`;
        ctx.lineWidth = isOpenGap ? 6 : 8 * Math.min(lockBoost, 1.35);
        this.strokePolyline(ctx, points);
        ctx.strokeStyle = isOpenGap ? "#93c5fd" : palette.main;
        ctx.lineWidth = isOpenGap ? 2 : 2.8;
        this.strokePolyline(ctx, points);
        ctx.setLineDash([]);
        this.drawTerminalPad(ctx, sx, sy, isOpenGap ? "#93c5fd" : palette.main);
        this.drawTerminalPad(ctx, ex, ey, isOpenGap ? "#93c5fd" : palette.main);
        const mid = this.samplePolyline(points, 0.54);
        this.drawFlowArrow(
          ctx,
          mid.x,
          mid.y,
          mid.angle,
          isOpenGap ? "#bae6fd" : palette.main,
          isOpenGap ? 6.5 : 8
        );
        if (!isOpenGap || srcRevealed && b.isActiveTarget) {
          const pulseCount = this.lockInTimer > 0 ? 3 : 2;
          for (let p = 0; p < pulseCount; p++) {
            const speed = this.lockInTimer > 0 ? 1.35 : 0.48;
            const t = (this.elapsed * speed + i * 0.27 + p / pulseCount) % 1;
            const pt = this.samplePolyline(points, t);
            ctx.beginPath();
            ctx.fillStyle = "#ffffff";
            ctx.shadowColor = palette.main;
            ctx.shadowBlur = 12;
            ctx.arc(pt.x, pt.y, isOpenGap ? 2.4 : 3.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
          }
        }
        ctx.restore();
      }
    }
    drawDragWire(ctx, drag) {
      const palette = ROLE_COLORS[drag.role];
      ctx.save();
      ctx.strokeStyle = drag.hoveringSocket ? "#ffffff" : palette.main;
      ctx.lineWidth = drag.hoveringSocket ? 3.5 : 2.5;
      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = -this.elapsed * 44;
      ctx.shadowColor = palette.main;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(drag.fromX, drag.fromY);
      const midY = (drag.fromY + drag.toY) * 0.5;
      ctx.bezierCurveTo(drag.fromX, midY, drag.toX, midY, drag.toX, drag.toY);
      ctx.stroke();
      ctx.restore();
    }
    drawEffects(ctx) {
      for (const r of this.rings) {
        const alpha = Math.max(0, r.life / r.maxLife);
        ctx.save();
        ctx.strokeStyle = r.color;
        ctx.globalAlpha = alpha * 0.85;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      for (const b of this.bolts) {
        const alpha = Math.max(0, b.life / b.maxLife);
        ctx.save();
        ctx.strokeStyle = "#ffdf8e";
        ctx.shadowColor = "#ff4d4d";
        ctx.shadowBlur = 10;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        const segs = 4;
        for (let s = 1; s <= segs; s++) {
          const frac = s / segs;
          const jitter = s < segs ? (Math.random() - 0.5) * 14 : 0;
          const perp = b.angle + Math.PI * 0.5;
          const px = b.x + Math.cos(b.angle) * b.length * frac + Math.cos(perp) * jitter;
          const py = b.y + Math.sin(b.angle) * b.length * frac + Math.sin(perp) * jitter;
          ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();
      }
      for (const p of this.particles) {
        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.save();
        ctx.fillStyle = p.color;
        ctx.globalAlpha = alpha;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    strokePolyline(ctx, pts) {
      if (pts.length < 2) return;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.stroke();
    }
    drawTerminalPad(ctx, x, y, color) {
      ctx.beginPath();
      ctx.fillStyle = "#091224";
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.arc(x, y, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    drawFlowArrow(ctx, x, y, angle, color, size) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(size, 0);
      ctx.lineTo(-size * 0.75, -size * 0.68);
      ctx.lineTo(-size * 0.35, 0);
      ctx.lineTo(-size * 0.75, size * 0.68);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    samplePolyline(pts, t) {
      let total = 0;
      const lengths = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const len = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
        lengths.push(len);
        total += len;
      }
      if (total <= 1e-3) {
        return { x: pts[0].x, y: pts[0].y, angle: 0 };
      }
      let target = t * total;
      for (let i = 0; i < lengths.length; i++) {
        if (target <= lengths[i] || i === lengths.length - 1) {
          const frac = lengths[i] > 0 ? target / lengths[i] : 0;
          const a = pts[i];
          const b = pts[i + 1];
          return {
            x: a.x + (b.x - a.x) * frac,
            y: a.y + (b.y - a.y) * frac,
            angle: Math.atan2(b.y - a.y, b.x - a.x)
          };
        }
        target -= lengths[i];
      }
      return { x: pts[pts.length - 1].x, y: pts[pts.length - 1].y, angle: 0 };
    }
  };

  // src/passages.ts
  var FUNCTION_CHIPS = {
    introduce_puzzle: {
      id: "introduce_puzzle",
      label: "Introduce a Puzzle",
      shortCode: "PUZ-01",
      role: "setup",
      description: "Raises an unexplained phenomenon or paradox that drives the passage."
    },
    frame_context: {
      id: "frame_context",
      label: "Establish Context",
      shortCode: "CTX-02",
      role: "setup",
      description: "Provides necessary background or conventional wisdom to set up the discussion."
    },
    cite_counterexample: {
      id: "cite_counterexample",
      label: "Cite a Counterexample",
      shortCode: "CTR-03",
      role: "contrast",
      description: "Presents a specific case that contradicts or challenges the preceding claim."
    },
    qualify_claim: {
      id: "qualify_claim",
      label: "Qualify a Claim",
      shortCode: "QLF-04",
      role: "contrast",
      description: "Narrows, limits, or adds an important condition to a broad statement."
    },
    pivot_perspective: {
      id: "pivot_perspective",
      label: "Pivot to New View",
      shortCode: "PVT-05",
      role: "contrast",
      description: "Shifts the argument from an older interpretation to an alternative framework."
    },
    provide_evidence: {
      id: "provide_evidence",
      label: "Supporting Evidence",
      shortCode: "EVD-06",
      role: "resolution",
      description: "Supplies empirical data, measurements, or concrete proof backing the prior claim."
    },
    resolve_objection: {
      id: "resolve_objection",
      label: "Resolve an Objection",
      shortCode: "RSL-07",
      role: "resolution",
      description: "Answers a criticism or reconciles an apparent contradiction raised earlier."
    },
    explain_mechanism: {
      id: "explain_mechanism",
      label: "Explain Mechanism",
      shortCode: "MCH-08",
      role: "resolution",
      description: "Clarifies the underlying cause or process behind a previously stated observation."
    }
  };
  var PASSAGE_CIRCUITS = [
    {
      id: "circuit_01_bioluminescence",
      code: "CIRCUIT-01",
      title: "The Bioluminescent Paradox",
      domain: "MARINE BIOLOGY",
      difficulty: "STANDARD",
      trayChipIds: [
        "introduce_puzzle",
        "cite_counterexample",
        "resolve_objection",
        "qualify_claim"
      ],
      overallBlueprint: "Opens with ecological baseline, introduces a paradoxical puzzle, then resolves it with a defensive mechanism and evolutionary conclusion.",
      sentences: [
        {
          id: "c1_s1",
          index: 0,
          role: "setup",
          fixedLabel: "BASELINE PREMISE",
          text: "In the pitch-black mesopelagic zone of the ocean, remaining invisible to patrolling predators is typically a small organism\u2019s primary means of survival.",
          analysisNote: "Establishes the ecological rule that hiding in darkness is crucial for survival."
        },
        {
          id: "c1_s2",
          index: 1,
          role: "setup",
          fixedLabel: "INTRODUCE A PUZZLE",
          isTarget: true,
          correctChipId: "introduce_puzzle",
          text: "Yet many species of hatchetfish and lanternfish deliberately illuminate their undersides with bright rows of bioluminescent photophores.",
          hints: {
            cite_counterexample: 'Close! It contrasts with Sentence 1, but notice how Sentence 3 answers a "why" mystery rather than refuting a theory.',
            resolve_objection: "Check Sentence 3: the explanation comes AFTER this line, not inside it. What does this line set up?",
            qualify_claim: "This sentence does not merely limit Sentence 1\u2014it spotlights a surprising paradox that Sentence 3 must explain."
          },
          defaultHint: "Compare Sentence 1 (hiding is essential) with Sentence 3 (the explanation). This highlighted line creates the mystery that links them.",
          analysisNote: "Introduces a striking paradox\u2014glowing in a dark habitat\u2014that the next sentence explains."
        },
        {
          id: "c1_s3",
          index: 2,
          role: "resolution",
          fixedLabel: "EXPLAIN MECHANISM",
          text: "By matching the faint intensity of downwelling sunlight from above, this downward glow erases the fish\u2019s dark silhouette when viewed from below.",
          analysisNote: "Explains counterillumination, resolving the apparent paradox."
        },
        {
          id: "c1_s4",
          index: 3,
          role: "resolution",
          fixedLabel: "SYNTHESIS",
          text: "What initially looks like a reckless beacon therefore functions as precision camouflage tailored to open-water physics.",
          analysisNote: "Synthesizes the finding back to the opening survival premise."
        }
      ]
    },
    {
      id: "circuit_02_ultramarine",
      code: "CIRCUIT-02",
      title: "The Economics of Ultramarine",
      domain: "ART HISTORY",
      difficulty: "STANDARD",
      trayChipIds: [
        "cite_counterexample",
        "provide_evidence",
        "introduce_puzzle",
        "resolve_objection"
      ],
      overallBlueprint: "States a common historical assumption, undercuts it with a concrete counterexample, and explains the institutional reason behind the exception.",
      sentences: [
        {
          id: "c2_s1",
          index: 0,
          role: "setup",
          fixedLabel: "CONVENTIONAL VIEW",
          text: "Art historians have long observed that Renaissance workshops reserved ultramarine blue\u2014ground from costly Afghan lapis lazuli\u2014exclusively for wealthy royal commissions.",
          analysisNote: "Presents the standard assumption about who could afford ultramarine pigment."
        },
        {
          id: "c2_s2",
          index: 1,
          role: "contrast",
          fixedLabel: "CITE A COUNTEREXAMPLE",
          isTarget: true,
          correctChipId: "cite_counterexample",
          text: "However, recent chemical spectroscopy of a modest 1480s parish altarpiece in rural Umbria revealed generous layers of pure ultramarine across its background sky.",
          hints: {
            provide_evidence: 'Watch the pivot word "However"\u2014does a rural parish altarpiece support Sentence 1\u2019s claim about "exclusively royal commissions", or contradict it?',
            introduce_puzzle: 'Look at Sentence 1: it makes a sweeping exclusivity claim ("exclusively for wealthy royal commissions"). This line directly tests that claim with one specific case.',
            resolve_objection: "No objection was raised in Sentence 1; instead, this sentence challenges Sentence 1\u2019s broad rule."
          },
          defaultHint: 'Notice "exclusively" in Sentence 1 and "However, a modest parish altarpiece" here\u2014this specific finding directly contradicts the broad rule.',
          analysisNote: "Cites a specific rural altarpiece that contradicts the claim of royal exclusivity."
        },
        {
          id: "c2_s3",
          index: 2,
          role: "resolution",
          fixedLabel: "CAUSAL CLARIFICATION",
          text: "Ledger records show that local wool guilds pooled seasonal stipends to purchase the pigment directly from Venetian merchants, bypassing court patronage.",
          analysisNote: "Explains how a non-royal community financed the rare pigment."
        },
        {
          id: "c2_s4",
          index: 3,
          role: "resolution",
          fixedLabel: "REVISED CONCLUSION",
          text: "Such guild-funded purchases suggest that luxury pigments circulated far more broadly through civic networks than court inventories alone imply.",
          analysisNote: "Broadens the historical conclusion based on the counterexample."
        }
      ]
    },
    {
      id: "circuit_03_heat_island",
      code: "CIRCUIT-03",
      title: "Urban Canopy & Cooling Limits",
      domain: "URBAN ECOLOGY",
      difficulty: "ADVANCED",
      trayChipIds: [
        "qualify_claim",
        "provide_evidence",
        "cite_counterexample",
        "pivot_perspective"
      ],
      overallBlueprint: "Introduces a widely endorsed policy claim, qualifies its scope with a key condition, backs that qualification with sensor data, and concludes with practical design guidance.",
      sentences: [
        {
          id: "c3_s1",
          index: 0,
          role: "setup",
          fixedLabel: "INITIAL CLAIM",
          text: "Municipal climate planners frequently champion dense street-tree planting as a reliable strategy for lowering summer surface temperatures across asphalt corridors.",
          analysisNote: "Introduces the general claim that street trees cool urban streets."
        },
        {
          id: "c3_s2",
          index: 1,
          role: "contrast",
          fixedLabel: "QUALIFY A CLAIM",
          isTarget: true,
          correctChipId: "qualify_claim",
          text: "Yet this cooling benefit depends heavily on street geometry: in narrow canyons flanked by glass towers, continuous canopies can trap warm air at night rather than disperse it.",
          hints: {
            cite_counterexample: 'This sentence does not reject tree cooling outright\u2014it specifies the exact condition ("depends heavily on street geometry") under which the benefit changes.',
            provide_evidence: "Look ahead to Sentence 3: the actual measurements appear there. Sentence 2 narrows the scope of Sentence 1 first.",
            pivot_perspective: "The author still accepts that trees cool streets, just with an important spatial caveat."
          },
          defaultHint: 'Compare Sentence 1 (broad strategy) with "depends heavily on street geometry" here. It narrows and conditions the claim rather than refuting it completely.',
          analysisNote: "Qualifies the cooling claim by identifying street geometry as a limiting condition."
        },
        {
          id: "c3_s3",
          index: 2,
          role: "resolution",
          fixedLabel: "SUPPORTING EVIDENCE",
          isTarget: true,
          correctChipId: "provide_evidence",
          text: "A three-year thermal sensor study across forty-two downtown blocks confirmed that tightly enclosed shaded avenues remained 1.8\xB0C warmer after midnight than wider ventilated boulevards.",
          hints: {
            qualify_claim: 'The condition was already stated in Sentence 2. What do the "three-year thermal sensor study" and "1.8\xB0C" measurement do for Sentence 2?',
            cite_counterexample: 'Does this sensor study contradict Sentence 2, or does it verify ("confirmed") Sentence 2\u2019s claim?',
            pivot_perspective: 'Notice the verb "confirmed"\u2014this line backs up the immediately preceding sentence with empirical data.'
          },
          defaultHint: 'Read Sentence 2 (trapping warm air at night) right before this line ("confirmed... 1.8\xB0C warmer"). It supplies empirical proof.',
          analysisNote: "Provides multi-year thermal sensor data confirming the qualification in Sentence 2."
        },
        {
          id: "c3_s4",
          index: 3,
          role: "resolution",
          fixedLabel: "DESIGN IMPLICATION",
          text: "Effective urban forestry therefore pairs shade coverage with deliberate airflow gaps to maximize both daytime relief and nighttime heat release.",
          analysisNote: "Synthesizes the evidence into a refined urban planning principle."
        }
      ]
    },
    {
      id: "circuit_04_modernist_narrator",
      code: "CIRCUIT-04",
      title: "Rethinking the Unreliable Narrator",
      domain: "LITERARY CRITICISM",
      difficulty: "ADVANCED",
      trayChipIds: [
        "pivot_perspective",
        "resolve_objection",
        "introduce_puzzle",
        "qualify_claim"
      ],
      overallBlueprint: "Summarizes traditional literary criticism, pivots to a contemporary cognitive view, anticipates a scholarly objection, and resolves that objection.",
      sentences: [
        {
          id: "c4_s1",
          index: 0,
          role: "setup",
          fixedLabel: "TRADITIONAL VIEW",
          text: "Mid-century literary critics typically treated an unreliable narrator\u2019s contradictions as a puzzle to be decoded so the reader could reconstruct a single authoritative truth.",
          analysisNote: "Outlines the classic mid-century approach to unreliable narration."
        },
        {
          id: "c4_s2",
          index: 1,
          role: "contrast",
          fixedLabel: "PIVOT TO NEW VIEW",
          isTarget: true,
          correctChipId: "pivot_perspective",
          text: "Contemporary cognitive narratologists, by contrast, argue that these gaps are designed not to be solved, but to immerse readers in the fluid uncertainty of human memory.",
          hints: {
            qualify_claim: 'Notice "by contrast" and "Contemporary cognitive narratologists"\u2014this is not a minor caveat, it shifts to an entirely new interpretive framework.',
            resolve_objection: "No objection has been raised yet in Sentence 1; instead, this sentence introduces a competing modern school of thought.",
            introduce_puzzle: "Rather than posing an unanswered mystery, this line actively advances a new theoretical interpretation."
          },
          defaultHint: 'Look at Sentence 1 ("Mid-century critics") versus Sentence 2 ("Contemporary narratologists, by contrast"). It shifts the lens to a new viewpoint.',
          analysisNote: "Pivots from mid-century puzzle-solving criticism to a modern cognitive framework."
        },
        {
          id: "c4_s3",
          index: 2,
          role: "contrast",
          fixedLabel: "ANTICIPATE OBJECTION",
          text: "Skeptics warn that abandoning a definitive plot reconstruction risks reducing careful textual analysis to arbitrary guesswork.",
          analysisNote: "Voices a scholarly objection to the contemporary perspective."
        },
        {
          id: "c4_s4",
          index: 3,
          role: "resolution",
          fixedLabel: "RESOLVE AN OBJECTION",
          isTarget: true,
          correctChipId: "resolve_objection",
          text: "Yet tracing exactly where a narrator\u2019s omissions cluster still demands rigorous close reading\u2014it simply shifts analytical rigor from verifying facts to mapping psychological motives.",
          hints: {
            pivot_perspective: 'Sentence 3 raised a specific critique ("Skeptics warn..."). Look at how Sentence 4 directly answers that worry about rigor.',
            qualify_claim: "This sentence defends the contemporary view against Sentence 3\u2019s skepticism rather than weakening its own claim.",
            introduce_puzzle: "Notice how Sentence 4 closes the debate by showing that rigor is preserved\u2014it answers the challenge from Sentence 3."
          },
          defaultHint: 'Read Sentence 3 ("Skeptics warn... arbitrary guesswork") immediately before this line ("still demands rigorous close reading"). It directly answers the critique.',
          analysisNote: "Resolves the skeptics\u2019 objection by demonstrating how close reading remains rigorous."
        }
      ]
    },
    {
      id: "circuit_05_transit_choice",
      code: "CIRCUIT-05",
      title: "Fare Options & Commuter Friction",
      domain: "SOCIAL SCIENCE",
      difficulty: "EXPERT",
      trayChipIds: [
        "cite_counterexample",
        "qualify_claim",
        "provide_evidence",
        "explain_mechanism"
      ],
      overallBlueprint: "States a standard economic prediction, challenges it with a real-world counterexample, explains the behavioral mechanism, and qualifies when the effect applies.",
      sentences: [
        {
          id: "c5_s1",
          index: 0,
          role: "setup",
          fixedLabel: "ECONOMIC PREMISE",
          text: "Classical utility models assume that expanding a transit agency\u2019s fare menu\u2014adding regional zones, off-peak bundles, and tiered passes\u2014will consistently boost ridership by matching each commuter\u2019s budget.",
          analysisNote: "Presents the classical economic assumption that more fare choices raise ridership."
        },
        {
          id: "c5_s2",
          index: 1,
          role: "contrast",
          fixedLabel: "CITE A COUNTEREXAMPLE",
          isTarget: true,
          correctChipId: "cite_counterexample",
          text: "When a northern European rail network expanded from four pass tiers to nineteen in 2019, however, first-time commuter pass sign-ups fell by fourteen percent over the next two quarters.",
          hints: {
            provide_evidence: 'Check the direction of the data: Sentence 1 predicted "boost ridership", while sign-ups "fell by fourteen percent". That opposes Sentence 1!',
            qualify_claim: "This is a concrete historical case that contradicts Sentence 1\u2019s prediction, not an abstract boundary condition.",
            explain_mechanism: "Notice that Sentence 3 explains WHY sign-ups fell. Sentence 2 simply presents the opposing case."
          },
          defaultHint: 'Sentence 1 predicts expanded options "consistently boost ridership", while this 2019 rail case shows a 14% drop\u2014a direct counterexample.',
          analysisNote: "Presents the 2019 rail expansion drop as a concrete counterexample to the classical model."
        },
        {
          id: "c5_s3",
          index: 2,
          role: "resolution",
          fixedLabel: "BEHAVIORAL CAUSE",
          text: "Exit surveys indicated that unfamiliar riders feared overpaying for the wrong tier and deferred switching from single-ride tickets altogether.",
          analysisNote: "Explains the decision-paralysis mechanism behind the drop."
        },
        {
          id: "c5_s4",
          index: 3,
          role: "contrast",
          fixedLabel: "QUALIFY A CLAIM",
          isTarget: true,
          correctChipId: "qualify_claim",
          text: "Still, this friction primarily affected infrequent travelers; daily commuters who already understood zone boundaries continued to benefit from tailored discounts.",
          hints: {
            cite_counterexample: 'Rather than refuting Sentence 3\u2019s finding entirely, look at how "primarily affected infrequent travelers" draws a boundary around who experienced the friction.',
            provide_evidence: "No new statistical study or measurement is cited here; instead, it limits the scope of the prior conclusion.",
            explain_mechanism: "Sentence 3 already explained the cause (fear of overpaying). Sentence 4 narrows which commuter group that cause applies to."
          },
          defaultHint: 'Look at the word "primarily" and the contrast between infrequent travelers and daily commuters\u2014this line narrows the scope of the prior claim.',
          analysisNote: "Qualifies the decision-friction finding by distinguishing occasional riders from daily commuters."
        }
      ]
    },
    {
      id: "circuit_06_dendrochronology",
      code: "CIRCUIT-06",
      title: "Tree Rings & Volcanic Winters",
      domain: "PALEOCLIMATOLOGY",
      difficulty: "EXPERT",
      trayChipIds: [
        "provide_evidence",
        "resolve_objection",
        "introduce_puzzle",
        "pivot_perspective"
      ],
      overallBlueprint: "Frames a paleoclimate hypothesis, backs it with physical evidence, notes a methodological objection, and resolves that objection through multi-proxy cross-checking.",
      sentences: [
        {
          id: "c6_s1",
          index: 0,
          role: "setup",
          fixedLabel: "HYPOTHESIS",
          text: "Paleoclimatologists have proposed that a cluster of tropical volcanic eruptions in the 1450s triggered an abrupt decade-long cooling pulse across the Northern Hemisphere.",
          analysisNote: "States the hypothesis linking 1450s volcanic eruptions to rapid cooling."
        },
        {
          id: "c6_s2",
          index: 1,
          role: "resolution",
          fixedLabel: "SUPPORTING EVIDENCE",
          isTarget: true,
          correctChipId: "provide_evidence",
          text: "Subfossil bristlecone pines from Nevada and oak timbers from northern Europe both display abnormally narrow growth rings and frost-damaged cells dated precisely to 1453.",
          hints: {
            introduce_puzzle: "Does 1453 frost damage create a mystery against Sentence 1, or does it confirm Sentence 1\u2019s cooling hypothesis?",
            resolve_objection: "No criticism has been introduced yet\u2014Sentence 3 is where the methodological doubt appears.",
            pivot_perspective: "This sentence stays firmly within Sentence 1\u2019s hypothesis, supplying physical proof from two continents."
          },
          defaultHint: "Compare Sentence 1 (1450s cooling pulse) with this line (narrow rings and frost-damaged cells in 1453). It delivers direct physical evidence.",
          analysisNote: "Supplies cross-continental tree-ring evidence corroborating the 1450s cooling pulse."
        },
        {
          id: "c6_s3",
          index: 2,
          role: "contrast",
          fixedLabel: "METHODOLOGICAL CRITIQUE",
          text: "Critics initially cautioned that narrow rings could reflect regional droughts rather than hemisphere-wide volcanic dimming.",
          analysisNote: "Raises a methodological objection about alternative causes of narrow rings."
        },
        {
          id: "c6_s4",
          index: 3,
          role: "resolution",
          fixedLabel: "RESOLVE AN OBJECTION",
          isTarget: true,
          correctChipId: "resolve_objection",
          text: "Synchronized sulfate spikes in Greenland and Antarctic ice cores from the exact same year ruled out local drought, sealing the volcanic link.",
          hints: {
            provide_evidence: 'Close! Ice cores are data, but look closely at Sentence 3 ("Critics cautioned... regional droughts") and "ruled out local drought" here\u2014its exact rhetorical job is to answer that objection.',
            introduce_puzzle: 'This line closes the debate ("sealing the volcanic link") rather than opening a new mystery.',
            pivot_perspective: "Instead of switching theories, this sentence defends the original volcanic hypothesis against Sentence 3\u2019s critique."
          },
          defaultHint: 'Look at Sentence 3 ("Critics cautioned... regional droughts") and this line ("ruled out local drought"). It directly disposes of the critics\u2019 concern.',
          analysisNote: "Resolves the drought objection using bipolar ice-core sulfate records."
        }
      ]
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

  // src/sound.ts
  var SoundController = class {
    audio;
    loaded = false;
    loadingPromise = null;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.28,
        sfxVolume: 0.65,
        muteStorageKey: "discourse_flow_router_muted",
        defaultSfxMinGapMs: 45
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.loadingPromise) {
        this.loadingPromise = this.audio.load({
          bgm: "assets/audio/bgm_blueprint.mp3",
          click: "assets/audio/sfx_click.wav",
          pickup: "assets/audio/sfx_pickup.wav",
          snap: "assets/audio/sfx_snap.wav",
          spark: "assets/audio/sfx_spark.wav",
          lockin: "assets/audio/sfx_lockin.wav"
        }).then(() => {
          this.loaded = true;
          if (!this.bgmStarted) {
            this.bgmStarted = true;
            this.audio.playBgm("bgm", { loop: true, volume: 0.28, fadeMs: 900 });
          }
        }).catch(() => {
        });
      } else if (this.loaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.28, fadeMs: 600 });
      }
    }
    playClick() {
      if (!this.loaded) return;
      this.audio.playSfx("click", { volume: 0.55, jitter: 0.04 });
    }
    playPickup() {
      if (!this.loaded) return;
      this.audio.playSfx("pickup", { volume: 0.6, jitter: 0.05 });
    }
    playSnap() {
      if (!this.loaded) return;
      this.audio.playSfx("snap", { volume: 0.72, jitter: 0.03 });
    }
    playSpark() {
      if (!this.loaded) return;
      this.audio.playSfx("spark", { volume: 0.7, jitter: 0.06 });
    }
    playLockIn() {
      if (!this.loaded) return;
      this.audio.playSfx("lockin", { volume: 0.8 });
    }
    toggleMute() {
      this.audio.unlock();
      this.audio.toggleMute();
      return this.audio.isMuted();
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    bestScore: 0,
    bestAccuracy: 0,
    bestStreak: 0,
    completedIds: []
  };
  var DiscourseFlowRouterGame = class {
    renderer;
    sound;
    // DOM references
    gameShell;
    titleOverlay;
    summaryOverlay;
    finalOverlay;
    circuitGrid;
    chipList;
    dragGhost;
    hudLevelCode;
    hudDomain;
    hudSocketProgress;
    hudTitle;
    hudScore;
    hudAccuracy;
    hudStreak;
    btnMute;
    trayModeHint;
    diagnosticBox;
    diagnosticTitle;
    diagnosticStatus;
    diagnosticText;
    titleBestRecord;
    summaryCode;
    summaryTitle;
    summaryThesis;
    summaryFlowSteps;
    btnNextCircuit;
    finalRank;
    finalScore;
    finalAccuracy;
    finalStreak;
    // Game state
    subScreen = "title";
    paused = false;
    levelIndex = 0;
    score = 0;
    lives = 3;
    streak = 0;
    maxStreak = 0;
    attempts = 0;
    correctPlacements = 0;
    solvedSentenceIds = /* @__PURE__ */ new Set();
    lockInPendingTimeout = null;
    savedProgress = structuredClone(DEFAULT_SAVE);
    // Dragging state
    draggingChipId = null;
    dragStartX = 0;
    dragStartY = 0;
    dragMoved = false;
    pointerX = 640;
    pointerY = 360;
    // Loop timing
    lastFrameTime = 0;
    rafId = 0;
    gamepadPrevButtons = [];
    constructor() {
      const canvas = document.getElementById("blueprint-canvas");
      this.renderer = new BlueprintCanvasRenderer(canvas);
      this.sound = new SoundController();
      this.gameShell = this.mustGet("game-shell");
      this.titleOverlay = this.mustGet("title-overlay");
      this.summaryOverlay = this.mustGet("summary-overlay");
      this.finalOverlay = this.mustGet("final-overlay");
      this.circuitGrid = this.mustGet("circuit-grid");
      this.chipList = this.mustGet("chip-list");
      this.dragGhost = this.mustGet("drag-ghost");
      this.hudLevelCode = this.mustGet("hud-level-code");
      this.hudDomain = this.mustGet("hud-domain");
      this.hudSocketProgress = this.mustGet("hud-socket-progress");
      this.hudTitle = this.mustGet("hud-title");
      this.hudScore = this.mustGet("hud-score");
      this.hudAccuracy = this.mustGet("hud-accuracy");
      this.hudStreak = this.mustGet("hud-streak");
      this.btnMute = this.mustGet("btn-mute");
      this.trayModeHint = this.mustGet("tray-mode-hint");
      this.diagnosticBox = this.mustGet("diagnostic-box");
      this.diagnosticTitle = this.mustGet("diagnostic-title");
      this.diagnosticStatus = this.mustGet("diagnostic-status");
      this.diagnosticText = this.mustGet("diagnostic-text");
      this.titleBestRecord = this.mustGet("title-best-record");
      this.summaryCode = this.mustGet("summary-code");
      this.summaryTitle = this.mustGet("summary-title");
      this.summaryThesis = this.mustGet("summary-thesis");
      this.summaryFlowSteps = this.mustGet("summary-flow-steps");
      this.btnNextCircuit = this.mustGet("btn-next-circuit");
      this.finalRank = this.mustGet("final-rank");
      this.finalScore = this.mustGet("final-score");
      this.finalAccuracy = this.mustGet("final-accuracy");
      this.finalStreak = this.mustGet("final-streak");
      this.updateDeviceCopy();
      this.bindEvents();
      this.hydrateStorage();
      this.registerWindowHandle();
      this.syncMuteButton();
      this.lastFrameTime = performance.now();
      this.rafId = requestAnimationFrame(this.loop);
    }
    mustGet(id) {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing required DOM element #${id}`);
      return el;
    }
    updateDeviceCopy() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      this.trayModeHint.textContent = isCoarse ? "TAP OR DRAG" : "CLICK / DRAG / 1-4";
    }
    async hydrateStorage() {
      try {
        const loaded = await loadState("discourse_flow_save", DEFAULT_SAVE);
        if (loaded && typeof loaded === "object") {
          this.savedProgress = {
            ...structuredClone(DEFAULT_SAVE),
            ...loaded,
            bestScore: Number.isFinite(loaded.bestScore) ? loaded.bestScore : 0,
            bestAccuracy: Number.isFinite(loaded.bestAccuracy) ? loaded.bestAccuracy : 0,
            bestStreak: Number.isFinite(loaded.bestStreak) ? loaded.bestStreak : 0,
            completedIds: Array.isArray(loaded.completedIds) ? loaded.completedIds : []
          };
        }
        this.refreshTitleBestRecord();
      } catch {
      }
      registerAutoSave(
        () => ({
          discourse_flow_save: this.savedProgress
        }),
        { intervalMs: 12e3 }
      );
    }
    persistProgress() {
      const acc = this.getAccuracy();
      this.savedProgress.bestScore = Math.max(this.savedProgress.bestScore, this.score);
      this.savedProgress.bestAccuracy = Math.max(this.savedProgress.bestAccuracy, acc);
      this.savedProgress.bestStreak = Math.max(this.savedProgress.bestStreak, this.maxStreak);
      void saveState("discourse_flow_save", this.savedProgress);
    }
    refreshTitleBestRecord() {
      if (this.savedProgress.bestScore > 0) {
        this.titleBestRecord.textContent = `Best Score: ${this.savedProgress.bestScore} \xB7 Best Accuracy: ${this.savedProgress.bestAccuracy}% \xB7 Best Streak: ${this.savedProgress.bestStreak}`;
      } else {
        this.titleBestRecord.textContent = "6 SAT/ACT Passage Circuits \xB7 Drag or Tap Chips to Route";
      }
    }
    bindEvents() {
      const btnStart = this.mustGet("btn-start");
      btnStart.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.playClick();
        this.startGame();
      });
      this.btnNextCircuit.addEventListener("click", () => {
        this.sound.playClick();
        this.nextLevel();
      });
      const btnReplay = this.mustGet("btn-replay");
      btnReplay.addEventListener("click", () => {
        this.sound.playClick();
        this.restart();
      });
      this.btnMute.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.toggleMute();
        this.syncMuteButton();
      });
      window.addEventListener("resize", () => {
        this.renderer.resize();
        this.measureNodeAnchors();
      });
      const boardWrap = document.querySelector(".circuit-board-wrap");
      boardWrap?.addEventListener("scroll", () => this.measureNodeAnchors(), { passive: true });
      window.addEventListener("pointermove", this.onPointerMove);
      window.addEventListener("pointerup", this.onPointerUp);
      window.addEventListener("pointercancel", this.onPointerUp);
      window.addEventListener("keydown", (e) => {
        if (e.key === "m" || e.key === "M") {
          this.sound.unlockAndStartBgm();
          this.sound.toggleMute();
          this.syncMuteButton();
          return;
        }
        if (this.subScreen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.sound.unlockAndStartBgm();
          this.sound.playClick();
          this.startGame();
          return;
        }
        if (this.subScreen === "summary" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.sound.playClick();
          this.nextLevel();
          return;
        }
        if (this.subScreen === "gameover" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.sound.playClick();
          this.restart();
          return;
        }
        if (this.subScreen === "playing" && !this.lockInPendingTimeout) {
          const idx = Number(e.key) - 1;
          const passage = this.getCurrentPassage();
          if (idx >= 0 && idx < passage.trayChipIds.length) {
            this.sound.unlockAndStartBgm();
            this.submitChip(passage.trayChipIds[idx]);
          }
        }
      });
    }
    syncMuteButton() {
      const muted = this.sound.isMuted();
      this.btnMute.textContent = muted ? "MUTED" : "SFX ON";
      this.btnMute.setAttribute("aria-pressed", String(muted));
    }
    getCurrentPassage() {
      return PASSAGE_CIRCUITS[Math.min(this.levelIndex, PASSAGE_CIRCUITS.length - 1)];
    }
    getTargetSentences(passage) {
      return passage.sentences.filter((s) => s.isTarget);
    }
    getActiveTargetSentence() {
      const targets = this.getTargetSentences(this.getCurrentPassage());
      return targets.find((s) => !this.solvedSentenceIds.has(s.id)) ?? null;
    }
    getAccuracy() {
      if (this.attempts === 0) return 100;
      return Math.round(this.correctPlacements / this.attempts * 100);
    }
    startGame() {
      if (this.lockInPendingTimeout !== null) {
        window.clearTimeout(this.lockInPendingTimeout);
        this.lockInPendingTimeout = null;
      }
      this.levelIndex = 0;
      this.score = 0;
      this.lives = 3;
      this.streak = 0;
      this.maxStreak = 0;
      this.attempts = 0;
      this.correctPlacements = 0;
      this.solvedSentenceIds.clear();
      this.subScreen = "playing";
      this.titleOverlay.classList.add("hidden");
      this.summaryOverlay.classList.add("hidden");
      this.finalOverlay.classList.add("hidden");
      this.gameShell.classList.remove("hidden");
      this.renderCurrentPassage();
    }
    restart() {
      this.startGame();
    }
    nextLevel() {
      this.summaryOverlay.classList.add("hidden");
      if (this.levelIndex + 1 >= PASSAGE_CIRCUITS.length) {
        this.showFinalReport();
        return;
      }
      this.levelIndex += 1;
      this.solvedSentenceIds.clear();
      this.subScreen = "playing";
      this.renderCurrentPassage();
    }
    renderCurrentPassage() {
      const passage = this.getCurrentPassage();
      const targets = this.getTargetSentences(passage);
      const activeTarget = this.getActiveTargetSentence();
      const solvedCount = targets.filter((t) => this.solvedSentenceIds.has(t.id)).length;
      this.hudLevelCode.textContent = `CIRCUIT 0${this.levelIndex + 1} / 0${PASSAGE_CIRCUITS.length}`;
      this.hudDomain.textContent = passage.domain;
      this.hudTitle.textContent = passage.title;
      this.hudSocketProgress.textContent = `SOCKET ${Math.min(solvedCount + 1, targets.length)}/${targets.length}`;
      this.updateStatsHud();
      this.circuitGrid.innerHTML = "";
      for (const s of passage.sentences) {
        const isSolved = this.solvedSentenceIds.has(s.id);
        const isActive = activeTarget?.id === s.id;
        const isLockedFutureTarget = Boolean(s.isTarget && !isSolved && !isActive);
        const isBeforeActive = activeTarget !== null && s.index === activeTarget.index - 1;
        const isAfterActive = activeTarget !== null && s.index === activeTarget.index + 1;
        const card = document.createElement("article");
        card.className = `sentence-node role-${s.role}`;
        card.dataset.sentenceId = s.id;
        if (s.isTarget && !isSolved) card.classList.add("unsolved");
        if (isActive) card.classList.add("active-target");
        if (isLockedFutureTarget) card.classList.add("locked-target");
        if (isBeforeActive || isAfterActive) card.classList.add("context-neighbor");
        const header = document.createElement("div");
        header.className = "node-header";
        const idxGroup = document.createElement("div");
        idxGroup.className = "node-index-group";
        const numBadge = document.createElement("span");
        numBadge.className = "node-num";
        numBadge.textContent = `S${s.index + 1}`;
        idxGroup.appendChild(numBadge);
        if (isBeforeActive) {
          const ctx = document.createElement("span");
          ctx.className = "context-tag";
          ctx.textContent = "BEFORE";
          idxGroup.appendChild(ctx);
        } else if (isAfterActive) {
          const ctx = document.createElement("span");
          ctx.className = "context-tag";
          ctx.textContent = "AFTER";
          idxGroup.appendChild(ctx);
        } else if (isActive) {
          const ctx = document.createElement("span");
          ctx.className = "context-tag";
          ctx.textContent = "TARGET LINE";
          idxGroup.appendChild(ctx);
        }
        header.appendChild(idxGroup);
        if (!s.isTarget || isSolved) {
          const badge = document.createElement("span");
          badge.className = `role-badge ${s.role}`;
          badge.textContent = s.fixedLabel;
          header.appendChild(badge);
        }
        card.appendChild(header);
        const p = document.createElement("p");
        p.className = "node-text";
        p.textContent = s.text;
        card.appendChild(p);
        if (s.isTarget) {
          const slot = document.createElement("div");
          slot.className = "socket-slot";
          if (isSolved && s.correctChipId) {
            const chip = FUNCTION_CHIPS[s.correctChipId];
            slot.classList.add(`solved-${chip.role}`);
            slot.innerHTML = `<span>LOCKED: ${chip.label.toUpperCase()}</span><span>${chip.shortCode}</span>`;
          } else if (isActive) {
            slot.classList.add("pulse");
            slot.innerHTML = `<span>OPEN SOCKET \xB7 DROP OR TAP CHIP</span><span>[ ? ]</span>`;
          } else {
            slot.innerHTML = `<span>QUEUED SOCKET \xB7 SOLVE PRIOR NODE</span><span>LOCKED</span>`;
          }
          card.appendChild(slot);
        }
        this.circuitGrid.appendChild(card);
      }
      this.renderChipTray(passage);
      if (activeTarget) {
        const beforeNum = activeTarget.index > 0 ? `S${activeTarget.index}` : null;
        const afterNum = activeTarget.index + 1 < passage.sentences.length ? `S${activeTarget.index + 2}` : null;
        const neighborStr = [beforeNum, afterNum].filter(Boolean).join(" and ");
        this.setDiagnostic(
          "neutral",
          "SCANNER READY",
          `Inspect ${neighborStr} to trace what underlined sentence S${activeTarget.index + 1} does structurally.`
        );
      }
      requestAnimationFrame(() => this.measureNodeAnchors());
    }
    renderChipTray(passage) {
      const usedChipIds = /* @__PURE__ */ new Set();
      for (const s of passage.sentences) {
        if (s.isTarget && this.solvedSentenceIds.has(s.id) && s.correctChipId) {
          usedChipIds.add(s.correctChipId);
        }
      }
      this.chipList.innerHTML = "";
      passage.trayChipIds.forEach((chipId, i) => {
        const chip = FUNCTION_CHIPS[chipId];
        if (!chip) return;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `function-chip role-${chip.role}`;
        btn.dataset.chipId = chip.id;
        if (usedChipIds.has(chip.id)) {
          btn.classList.add("used");
        }
        btn.innerHTML = `
        <div class="chip-top">
          <span class="chip-label">${chip.label}</span>
          <span class="chip-code">[${i + 1}] ${chip.shortCode}</span>
        </div>
        <div class="chip-desc">${chip.description}</div>
      `;
        btn.addEventListener("pointerdown", (e) => this.onChipPointerDown(e, chip.id, btn));
        this.chipList.appendChild(btn);
      });
    }
    onChipPointerDown(e, chipId, chipEl) {
      if (this.subScreen !== "playing" || this.lockInPendingTimeout !== null) return;
      if (chipEl.classList.contains("used")) return;
      this.sound.unlockAndStartBgm();
      this.sound.playPickup();
      this.draggingChipId = chipId;
      this.dragStartX = e.clientX;
      this.dragStartY = e.clientY;
      this.pointerX = e.clientX;
      this.pointerY = e.clientY;
      this.dragMoved = false;
      const chip = FUNCTION_CHIPS[chipId];
      this.dragGhost.className = `function-chip role-${chip.role}`;
      this.dragGhost.innerHTML = `
      <div class="chip-top">
        <span class="chip-label">${chip.label}</span>
        <span class="chip-code">${chip.shortCode}</span>
      </div>
    `;
    }
    onPointerMove = (e) => {
      this.pointerX = e.clientX;
      this.pointerY = e.clientY;
      if (!this.draggingChipId) return;
      const dist = Math.hypot(e.clientX - this.dragStartX, e.clientY - this.dragStartY);
      if (dist > 7) {
        this.dragMoved = true;
        this.dragGhost.style.display = "flex";
        this.dragGhost.style.left = `${e.clientX}px`;
        this.dragGhost.style.top = `${e.clientY}px`;
        const activeCard = this.getActiveTargetCardElement();
        let hovering = false;
        if (activeCard) {
          const rect = activeCard.getBoundingClientRect();
          hovering = e.clientX >= rect.left - 24 && e.clientX <= rect.right + 24 && e.clientY >= rect.top - 24 && e.clientY <= rect.bottom + 24;
          activeCard.classList.toggle("drop-hover", hovering);
        }
        const chip = FUNCTION_CHIPS[this.draggingChipId];
        this.renderer.setDragPreview({
          fromX: this.dragStartX,
          fromY: this.dragStartY,
          toX: e.clientX,
          toY: e.clientY,
          role: chip.role,
          hoveringSocket: hovering
        });
      }
    };
    onPointerUp = (e) => {
      if (!this.draggingChipId) return;
      const chipId = this.draggingChipId;
      this.draggingChipId = null;
      this.dragGhost.style.display = "none";
      this.renderer.setDragPreview(null);
      const activeCard = this.getActiveTargetCardElement();
      activeCard?.classList.remove("drop-hover");
      if (!this.dragMoved) {
        this.submitChip(chipId);
        return;
      }
      if (activeCard) {
        const rect = activeCard.getBoundingClientRect();
        const hit = e.clientX >= rect.left - 34 && e.clientX <= rect.right + 34 && e.clientY >= rect.top - 34 && e.clientY <= rect.bottom + 34;
        if (hit) {
          this.submitChip(chipId);
        }
      }
    };
    getActiveTargetCardElement() {
      const active = this.getActiveTargetSentence();
      if (!active) return null;
      return this.circuitGrid.querySelector(`[data-sentence-id="${active.id}"]`);
    }
    submitChip(chipId) {
      if (this.subScreen !== "playing" || this.lockInPendingTimeout !== null) return false;
      const active = this.getActiveTargetSentence();
      if (!active) return false;
      this.attempts += 1;
      const cardEl = this.getActiveTargetCardElement();
      const rect = cardEl?.getBoundingClientRect();
      const cx = rect ? rect.left + rect.width * 0.5 : window.innerWidth * 0.4;
      const cy = rect ? rect.top + rect.height * 0.5 : window.innerHeight * 0.5;
      if (active.correctChipId === chipId) {
        this.correctPlacements += 1;
        this.streak += 1;
        this.maxStreak = Math.max(this.maxStreak, this.streak);
        this.score += 100 + Math.min(this.streak - 1, 5) * 25;
        this.solvedSentenceIds.add(active.id);
        const chip = FUNCTION_CHIPS[chipId];
        this.renderer.triggerSnapPulse(cx, cy, chip.role);
        if (navigator.vibrate) navigator.vibrate(15);
        const passage = this.getCurrentPassage();
        const remaining = this.getActiveTargetSentence();
        if (!remaining) {
          this.sound.playLockIn();
          this.renderCurrentPassage();
          this.setDiagnostic(
            "success",
            "CIRCUIT LOCKED",
            `All logic traces verified for "${passage.title}"! Generating analytical summary report...`
          );
          this.renderer.triggerCircuitLockIn();
          if (!this.savedProgress.completedIds.includes(passage.id)) {
            this.savedProgress.completedIds.push(passage.id);
          }
          this.persistProgress();
          this.lockInPendingTimeout = window.setTimeout(() => {
            this.lockInPendingTimeout = null;
            this.showSummaryReport(passage);
          }, 820);
        } else {
          this.sound.playSnap();
          this.renderCurrentPassage();
          this.setDiagnostic(
            "success",
            "NODE LOCKED",
            `${chip.label} verified! Current routed forward\u2014now inspect S${remaining.index + 1}.`
          );
        }
        this.updateStatsHud();
        return true;
      } else {
        this.streak = 0;
        this.lives = Math.max(1, this.lives);
        this.sound.playSpark();
        this.renderer.triggerWarningSpark(cx, cy);
        if (navigator.vibrate) navigator.vibrate([20, 30, 20]);
        if (cardEl) {
          cardEl.classList.remove("shake");
          void cardEl.offsetWidth;
          cardEl.classList.add("shake");
        }
        const chipBtn = this.chipList.querySelector(`[data-chip-id="${chipId}"]`);
        if (chipBtn) {
          chipBtn.classList.remove("bounce-back");
          void chipBtn.offsetWidth;
          chipBtn.classList.add("bounce-back");
        }
        const hint = active.hints?.[chipId] ?? active.defaultHint ?? "Re-check the sentences immediately before and after the target line.";
        this.setDiagnostic("warn", "WARNING SPARK \xB7 HINT", hint);
        this.updateStatsHud();
        return false;
      }
    }
    setDiagnostic(mode, status, text) {
      this.diagnosticBox.classList.remove("warn", "success");
      if (mode === "warn") this.diagnosticBox.classList.add("warn");
      if (mode === "success") this.diagnosticBox.classList.add("success");
      this.diagnosticStatus.textContent = status;
      this.diagnosticText.textContent = text;
      this.diagnosticTitle.textContent = mode === "warn" ? "LOGICAL HINT" : "SCANNER DIAGNOSTIC";
    }
    updateStatsHud() {
      this.hudScore.textContent = String(this.score);
      this.hudAccuracy.textContent = `${this.getAccuracy()}%`;
      this.hudStreak.textContent = String(this.streak);
      this.hudStreak.classList.toggle("streak-hot", this.streak >= 2);
    }
    showSummaryReport(passage) {
      this.subScreen = "summary";
      this.summaryCode.textContent = `${passage.code} \xB7 ${passage.domain}`;
      this.summaryTitle.textContent = passage.title;
      this.summaryThesis.textContent = passage.overallBlueprint;
      this.summaryFlowSteps.innerHTML = "";
      for (const s of passage.sentences) {
        const row = document.createElement("div");
        row.className = "flow-step";
        row.innerHTML = `
        <span class="flow-step-num">S${s.index + 1}</span>
        <span class="role-badge ${s.role}">${s.fixedLabel}</span>
        <span class="flow-step-note">${s.analysisNote}</span>
      `;
        this.summaryFlowSteps.appendChild(row);
      }
      const isLast = this.levelIndex + 1 >= PASSAGE_CIRCUITS.length;
      this.btnNextCircuit.textContent = isLast ? "VIEW FINAL DIAGNOSTIC" : "NEXT CIRCUIT";
      this.summaryOverlay.classList.remove("hidden");
    }
    showFinalReport() {
      this.subScreen = "gameover";
      const acc = this.getAccuracy();
      let rank = "DISCOURSE ANALYST";
      if (acc >= 92) rank = "LEAD DISCOURSE ARCHITECT";
      else if (acc >= 78) rank = "SENIOR CIRCUIT ANALYST";
      this.finalRank.textContent = rank;
      this.finalScore.textContent = String(this.score);
      this.finalAccuracy.textContent = `${acc}%`;
      this.finalStreak.textContent = String(this.maxStreak);
      this.persistProgress();
      this.finalOverlay.classList.remove("hidden");
    }
    measureNodeAnchors() {
      if (this.subScreen === "title") {
        this.renderer.setNodeAnchors([]);
        return;
      }
      const passage = this.getCurrentPassage();
      const active = this.getActiveTargetSentence();
      const anchors = [];
      for (const s of passage.sentences) {
        const el = this.circuitGrid.querySelector(`[data-sentence-id="${s.id}"]`);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        anchors.push({
          id: s.id,
          index: s.index,
          x: rect.left + rect.width * 0.5,
          y: rect.top + rect.height * 0.5,
          width: rect.width,
          height: rect.height,
          role: s.role,
          isTarget: Boolean(s.isTarget),
          isSolved: this.solvedSentenceIds.has(s.id),
          isActiveTarget: active?.id === s.id
        });
      }
      this.renderer.setNodeAnchors(anchors);
    }
    pollGamepad() {
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads[0];
      if (!pad) return;
      const pressed = (idx) => Boolean(pad.buttons[idx]?.pressed);
      const justPressed = (idx) => pressed(idx) && !this.gamepadPrevButtons[idx];
      if (this.subScreen === "title" && (justPressed(0) || justPressed(9))) {
        this.sound.unlockAndStartBgm();
        this.startGame();
      } else if (this.subScreen === "summary" && (justPressed(0) || justPressed(9))) {
        this.nextLevel();
      } else if (this.subScreen === "gameover" && (justPressed(0) || justPressed(9))) {
        this.restart();
      } else if (this.subScreen === "playing") {
        const passage = this.getCurrentPassage();
        for (let i = 0; i < Math.min(4, passage.trayChipIds.length); i++) {
          if (justPressed(i)) {
            this.submitChip(passage.trayChipIds[i]);
          }
        }
      }
      this.gamepadPrevButtons = pad.buttons.map((b) => b.pressed);
    }
    loop = (now) => {
      const dt = Math.min((now - this.lastFrameTime) / 1e3, 0.05);
      this.lastFrameTime = now;
      if (!this.paused) {
        this.pollGamepad();
        this.renderer.step(dt);
        this.renderer.render();
      }
      this.rafId = requestAnimationFrame(this.loop);
    };
    getStateSnapshot() {
      const passage = this.getCurrentPassage();
      const targets = this.getTargetSentences(passage);
      const active = this.getActiveTargetSentence();
      const solvedCount = targets.filter((t) => this.solvedSentenceIds.has(t.id)).length;
      const contractScreen = this.subScreen === "title" ? "title" : this.subScreen === "gameover" ? "gameover" : "playing";
      return {
        screen: contractScreen,
        subScreen: this.subScreen,
        score: this.score,
        lives: this.lives,
        streak: this.streak,
        maxStreak: this.maxStreak,
        attempts: this.attempts,
        correctPlacements: this.correctPlacements,
        accuracy: this.getAccuracy(),
        levelIndex: this.levelIndex,
        totalLevels: PASSAGE_CIRCUITS.length,
        activeSocketIndex: active ? active.index : -1,
        solvedSocketsInLevel: solvedCount,
        totalSocketsInLevel: targets.length,
        muted: this.sound.isMuted(),
        player: { x: Math.round(this.pointerX), y: Math.round(this.pointerY) }
      };
    }
    registerWindowHandle() {
      const handle = {
        get state() {
          return game.getStateSnapshot();
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.ceil(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.renderer.step(dt);
          }
          this.renderer.render();
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
          this.lastFrameTime = performance.now();
        },
        startGame: () => this.startGame(),
        submitChip: (chipId) => this.submitChip(chipId),
        nextLevel: () => this.nextLevel(),
        restart: () => this.restart()
      };
      const game = this;
      window.game = handle;
    }
  };
  document.fonts.ready.then(() => {
    new DiscourseFlowRouterGame();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi9zcmMvY2FudmFzUmVuZGVyZXIudHMiLCAiLi4vc3JjL3Bhc3NhZ2VzLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL3NvdW5kLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICJpbXBvcnQgeyBOb2RlQW5jaG9yLCBSaGV0b3JpY2FsUm9sZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgUk9MRV9DT0xPUlM6IFJlY29yZDxcbiAgUmhldG9yaWNhbFJvbGUsXG4gIHsgbWFpbjogc3RyaW5nOyBnbG93OiBzdHJpbmc7IGRpbTogc3RyaW5nOyByZ2I6IHN0cmluZyB9XG4+ID0ge1xuICBzZXR1cDoge1xuICAgIG1haW46ICcjZjVhNjIzJyxcbiAgICBnbG93OiAncmdiYSgyNDUsIDE2NiwgMzUsIDAuNTUpJyxcbiAgICBkaW06ICdyZ2JhKDI0NSwgMTY2LCAzNSwgMC4yMiknLFxuICAgIHJnYjogJzI0NSwgMTY2LCAzNSdcbiAgfSxcbiAgY29udHJhc3Q6IHtcbiAgICBtYWluOiAnIzM4YmRmOCcsXG4gICAgZ2xvdzogJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjYpJyxcbiAgICBkaW06ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4yMiknLFxuICAgIHJnYjogJzU2LCAxODksIDI0OCdcbiAgfSxcbiAgcmVzb2x1dGlvbjoge1xuICAgIG1haW46ICcjMTBiOTgxJyxcbiAgICBnbG93OiAncmdiYSgxNiwgMTg1LCAxMjksIDAuNiknLFxuICAgIGRpbTogJ3JnYmEoMTYsIDE4NSwgMTI5LCAwLjIyKScsXG4gICAgcmdiOiAnMTYsIDE4NSwgMTI5J1xuICB9XG59O1xuXG5pbnRlcmZhY2UgU3BhcmtQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IHN0cmluZztcbiAgc2l6ZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQm9sdEFyYyB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBhbmdsZTogbnVtYmVyO1xuICBsZW5ndGg6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTaG9ja3dhdmVSaW5nIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBtYXhSYWRpdXM6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGNvbG9yOiBzdHJpbmc7XG59XG5cbmludGVyZmFjZSBEcmFnUHJldmlldyB7XG4gIGZyb21YOiBudW1iZXI7XG4gIGZyb21ZOiBudW1iZXI7XG4gIHRvWDogbnVtYmVyO1xuICB0b1k6IG51bWJlcjtcbiAgcm9sZTogUmhldG9yaWNhbFJvbGU7XG4gIGhvdmVyaW5nU29ja2V0OiBib29sZWFuO1xufVxuXG5leHBvcnQgY2xhc3MgQmx1ZXByaW50Q2FudmFzUmVuZGVyZXIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgYmdJbWFnZTogSFRNTEltYWdlRWxlbWVudDtcbiAgcHJpdmF0ZSBiZ0xvYWRlZCA9IGZhbHNlO1xuXG4gIHByaXZhdGUgd2lkdGggPSAxMjgwO1xuICBwcml2YXRlIGhlaWdodCA9IDcyMDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuXG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgbm9kZXM6IE5vZGVBbmNob3JbXSA9IFtdO1xuICBwcml2YXRlIHBhcnRpY2xlczogU3BhcmtQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgYm9sdHM6IEJvbHRBcmNbXSA9IFtdO1xuICBwcml2YXRlIHJpbmdzOiBTaG9ja3dhdmVSaW5nW10gPSBbXTtcblxuICBwcml2YXRlIGxvY2tJblRpbWVyID0gMDtcbiAgcHJpdmF0ZSBsb2NrSW5EdXJhdGlvbiA9IDEuMTU7XG4gIHByaXZhdGUgZHJhZ1ByZXZpZXc6IERyYWdQcmV2aWV3IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYW1iaWVudFBhY2tldHM6IEFycmF5PHtcbiAgICB4OiBudW1iZXI7XG4gICAgeTogbnVtYmVyO1xuICAgIGRpcjogJ2gnIHwgJ3YnO1xuICAgIHNwZWVkOiBudW1iZXI7XG4gICAgY29sb3I6IHN0cmluZztcbiAgICBsZW46IG51bWJlcjtcbiAgfT4gPSBbXTtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGluaXRpYWxpemUgMkQgY2FudmFzIGNvbnRleHQnKTtcbiAgICB9XG4gICAgdGhpcy5jdHggPSBjdHg7XG5cbiAgICB0aGlzLmJnSW1hZ2UgPSBuZXcgSW1hZ2UoKTtcbiAgICB0aGlzLmJnSW1hZ2Uub25sb2FkID0gKCkgPT4ge1xuICAgICAgdGhpcy5iZ0xvYWRlZCA9IHRydWU7XG4gICAgfTtcbiAgICB0aGlzLmJnSW1hZ2Uuc3JjID0gJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9ibHVlcHJpbnRfYmcucG5nJztcblxuICAgIHRoaXMuc2VlZEFtYmllbnRQYWNrZXRzKCk7XG4gICAgdGhpcy5yZXNpemUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2VlZEFtYmllbnRQYWNrZXRzKCk6IHZvaWQge1xuICAgIGNvbnN0IGNvbG9ycyA9IFtST0xFX0NPTE9SUy5zZXR1cC5tYWluLCBST0xFX0NPTE9SUy5jb250cmFzdC5tYWluLCBST0xFX0NPTE9SUy5yZXNvbHV0aW9uLm1haW5dO1xuICAgIHRoaXMuYW1iaWVudFBhY2tldHMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE0OyBpKyspIHtcbiAgICAgIHRoaXMuYW1iaWVudFBhY2tldHMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCkgKiAxNDAwLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpICogODAwLFxuICAgICAgICBkaXI6IGkgJSAyID09PSAwID8gJ2gnIDogJ3YnLFxuICAgICAgICBzcGVlZDogMjggKyAoaSAlIDUpICogMTQsXG4gICAgICAgIGNvbG9yOiBjb2xvcnNbaSAlIGNvbG9ycy5sZW5ndGhdLFxuICAgICAgICBsZW46IDMyICsgKGkgJSA0KSAqIDE4XG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5wYXJlbnRFbGVtZW50Py5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICB0aGlzLndpZHRoID0gTWF0aC5tYXgoMzIwLCBNYXRoLmZsb29yKHJlY3Q/LndpZHRoID8/IHdpbmRvdy5pbm5lcldpZHRoKSk7XG4gICAgdGhpcy5oZWlnaHQgPSBNYXRoLm1heCgyNDAsIE1hdGguZmxvb3IocmVjdD8uaGVpZ2h0ID8/IHdpbmRvdy5pbm5lckhlaWdodCkpO1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG5cbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGguZmxvb3IodGhpcy53aWR0aCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLmZsb29yKHRoaXMuaGVpZ2h0ICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLnN0eWxlLndpZHRoID0gYCR7dGhpcy53aWR0aH1weGA7XG4gICAgdGhpcy5jYW52YXMuc3R5bGUuaGVpZ2h0ID0gYCR7dGhpcy5oZWlnaHR9cHhgO1xuICB9XG5cbiAgcHVibGljIHNldE5vZGVBbmNob3JzKGFuY2hvcnM6IE5vZGVBbmNob3JbXSk6IHZvaWQge1xuICAgIHRoaXMubm9kZXMgPSBhbmNob3JzO1xuICB9XG5cbiAgcHVibGljIHNldERyYWdQcmV2aWV3KHByZXZpZXc6IERyYWdQcmV2aWV3IHwgbnVsbCk6IHZvaWQge1xuICAgIHRoaXMuZHJhZ1ByZXZpZXcgPSBwcmV2aWV3O1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJXYXJuaW5nU3BhcmsoeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzcGFya0NvbG9ycyA9IFsnI2ZmNTc1NycsICcjZmY5ZjQzJywgJyNmZmVhYTcnLCAnI2ZmZmZmZiddO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjY7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIDI2ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC40O1xuICAgICAgY29uc3Qgc3BlZWQgPSA5MCArIE1hdGgucmFuZG9tKCkgKiAyMTA7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQgLSAzNSxcbiAgICAgICAgbGlmZTogMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjI1LFxuICAgICAgICBtYXhMaWZlOiAwLjcsXG4gICAgICAgIGNvbG9yOiBzcGFya0NvbG9yc1tpICUgc3BhcmtDb2xvcnMubGVuZ3RoXSxcbiAgICAgICAgc2l6ZTogMiArIE1hdGgucmFuZG9tKCkgKiAyLjVcbiAgICAgIH0pO1xuICAgIH1cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgICAgdGhpcy5ib2x0cy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgYW5nbGU6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgbGVuZ3RoOiAyOCArIE1hdGgucmFuZG9tKCkgKiAzNCxcbiAgICAgICAgbGlmZTogMC4yMiArIE1hdGgucmFuZG9tKCkgKiAwLjEsXG4gICAgICAgIG1heExpZmU6IDAuMzJcbiAgICAgIH0pO1xuICAgIH1cbiAgICB0aGlzLnJpbmdzLnB1c2goe1xuICAgICAgeCxcbiAgICAgIHksXG4gICAgICByYWRpdXM6IDEwLFxuICAgICAgbWF4UmFkaXVzOiA5MixcbiAgICAgIGxpZmU6IDAuMzYsXG4gICAgICBtYXhMaWZlOiAwLjM2LFxuICAgICAgY29sb3I6ICcjZmY1NzU3J1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJTbmFwUHVsc2UoeDogbnVtYmVyLCB5OiBudW1iZXIsIHJvbGU6IFJoZXRvcmljYWxSb2xlKTogdm9pZCB7XG4gICAgY29uc3QgYyA9IFJPTEVfQ09MT1JTW3JvbGVdLm1haW47XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyMDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IChNYXRoLlBJICogMiAqIGkpIC8gMjA7XG4gICAgICBjb25zdCBzcGVlZCA9IDY1ICsgTWF0aC5yYW5kb20oKSAqIDE0MDtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgbGlmZTogMC41NSArIE1hdGgucmFuZG9tKCkgKiAwLjI1LFxuICAgICAgICBtYXhMaWZlOiAwLjgsXG4gICAgICAgIGNvbG9yOiBpICUgMyA9PT0gMCA/ICcjZmZmZmZmJyA6IGMsXG4gICAgICAgIHNpemU6IDIgKyBNYXRoLnJhbmRvbSgpICogMi41XG4gICAgICB9KTtcbiAgICB9XG4gICAgdGhpcy5yaW5ncy5wdXNoKHtcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgcmFkaXVzOiAxNCxcbiAgICAgIG1heFJhZGl1czogMTE4LFxuICAgICAgbGlmZTogMC40OCxcbiAgICAgIG1heExpZmU6IDAuNDgsXG4gICAgICBjb2xvcjogY1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJDaXJjdWl0TG9ja0luKCk6IHZvaWQge1xuICAgIHRoaXMubG9ja0luVGltZXIgPSB0aGlzLmxvY2tJbkR1cmF0aW9uO1xuICAgIGZvciAoY29uc3Qgbm9kZSBvZiB0aGlzLm5vZGVzKSB7XG4gICAgICBjb25zdCBjID0gUk9MRV9DT0xPUlNbbm9kZS5yb2xlXS5tYWluO1xuICAgICAgdGhpcy5yaW5ncy5wdXNoKHtcbiAgICAgICAgeDogbm9kZS54LFxuICAgICAgICB5OiBub2RlLnksXG4gICAgICAgIHJhZGl1czogMTgsXG4gICAgICAgIG1heFJhZGl1czogMTQwLFxuICAgICAgICBsaWZlOiAwLjc1LFxuICAgICAgICBtYXhMaWZlOiAwLjc1LFxuICAgICAgICBjb2xvcjogY1xuICAgICAgfSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEyOyBpKyspIHtcbiAgICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIDEyO1xuICAgICAgICBjb25zdCBzcGVlZCA9IDcwICsgTWF0aC5yYW5kb20oKSAqIDEyMDtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgICAgeDogbm9kZS54LFxuICAgICAgICAgIHk6IG5vZGUueSxcbiAgICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgICAgdnk6IE1hdGguc2luKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICAgIGxpZmU6IDAuNyArIE1hdGgucmFuZG9tKCkgKiAwLjMsXG4gICAgICAgICAgbWF4TGlmZTogMS4wLFxuICAgICAgICAgIGNvbG9yOiBpICUgMiA9PT0gMCA/IGMgOiAnI2ZmZmZmZicsXG4gICAgICAgICAgc2l6ZTogMi41XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5taW4oTWF0aC5tYXgoZHQsIDApLCAwLjA1KTtcbiAgICB0aGlzLmVsYXBzZWQgKz0gY2xhbXBlZDtcblxuICAgIGlmICh0aGlzLmxvY2tJblRpbWVyID4gMCkge1xuICAgICAgdGhpcy5sb2NrSW5UaW1lciA9IE1hdGgubWF4KDAsIHRoaXMubG9ja0luVGltZXIgLSBjbGFtcGVkKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgYW1iaWVudCBiYWNrZ3JvdW5kIHB1bHNlc1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLmFtYmllbnRQYWNrZXRzKSB7XG4gICAgICBpZiAocC5kaXIgPT09ICdoJykge1xuICAgICAgICBwLnggKz0gcC5zcGVlZCAqIGNsYW1wZWQ7XG4gICAgICAgIGlmIChwLnggLSBwLmxlbiA+IHRoaXMud2lkdGgpIHtcbiAgICAgICAgICBwLnggPSAtcC5sZW47XG4gICAgICAgICAgcC55ID0gKE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIDE0KSArIDEpICogNTY7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHAueSArPSBwLnNwZWVkICogY2xhbXBlZDtcbiAgICAgICAgaWYgKHAueSAtIHAubGVuID4gdGhpcy5oZWlnaHQpIHtcbiAgICAgICAgICBwLnkgPSAtcC5sZW47XG4gICAgICAgICAgcC54ID0gKE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIDIwKSArIDEpICogNjQ7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgcGFydGljbGVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLnggKz0gcC52eCAqIGNsYW1wZWQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGNsYW1wZWQ7XG4gICAgICBwLnZ4ICo9IDAuOTQ7XG4gICAgICBwLnZ5ICo9IDAuOTQ7XG4gICAgICBwLmxpZmUgLT0gY2xhbXBlZDtcbiAgICAgIGlmIChwLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGxpZ2h0bmluZyBhcmNzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuYm9sdHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIHRoaXMuYm9sdHNbaV0ubGlmZSAtPSBjbGFtcGVkO1xuICAgICAgaWYgKHRoaXMuYm9sdHNbaV0ubGlmZSA8PSAwKSB7XG4gICAgICAgIHRoaXMuYm9sdHMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBzaG9ja3dhdmUgcmluZ3NcbiAgICBmb3IgKGxldCBpID0gdGhpcy5yaW5ncy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgciA9IHRoaXMucmluZ3NbaV07XG4gICAgICByLmxpZmUgLT0gY2xhbXBlZDtcbiAgICAgIGNvbnN0IHByb2dyZXNzID0gMSAtIE1hdGgubWF4KDAsIHIubGlmZSAvIHIubWF4TGlmZSk7XG4gICAgICByLnJhZGl1cyA9IDEyICsgKHIubWF4UmFkaXVzIC0gMTIpICogKDEgLSBNYXRoLnBvdygxIC0gcHJvZ3Jlc3MsIDMpKTtcbiAgICAgIGlmIChyLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLnJpbmdzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNjYWxlKHRoaXMuZHByLCB0aGlzLmRwcik7XG5cbiAgICAvLyAxLiBEZWVwIG5hdnkgYmx1ZXByaW50IGJhY2tncm91bmRcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwOTEyMjQnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG5cbiAgICBpZiAodGhpcy5iZ0xvYWRlZCkge1xuICAgICAgY29uc3QgaW1nQXNwZWN0ID0gdGhpcy5iZ0ltYWdlLndpZHRoIC8gdGhpcy5iZ0ltYWdlLmhlaWdodDtcbiAgICAgIGNvbnN0IHZpZXdBc3BlY3QgPSB0aGlzLndpZHRoIC8gdGhpcy5oZWlnaHQ7XG4gICAgICBsZXQgZHJhd1cgPSB0aGlzLndpZHRoO1xuICAgICAgbGV0IGRyYXdIID0gdGhpcy5oZWlnaHQ7XG4gICAgICBsZXQgb2Zmc2V0WCA9IDA7XG4gICAgICBsZXQgb2Zmc2V0WSA9IDA7XG4gICAgICBpZiAodmlld0FzcGVjdCA+IGltZ0FzcGVjdCkge1xuICAgICAgICBkcmF3SCA9IHRoaXMud2lkdGggLyBpbWdBc3BlY3Q7XG4gICAgICAgIG9mZnNldFkgPSAodGhpcy5oZWlnaHQgLSBkcmF3SCkgKiAwLjU7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBkcmF3VyA9IHRoaXMuaGVpZ2h0ICogaW1nQXNwZWN0O1xuICAgICAgICBvZmZzZXRYID0gKHRoaXMud2lkdGggLSBkcmF3VykgKiAwLjU7XG4gICAgICB9XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjc4O1xuICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLmJnSW1hZ2UsIG9mZnNldFgsIG9mZnNldFksIGRyYXdXLCBkcmF3SCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSBjcmlzcCBkcmFmdGluZyBncmlkIG92ZXJsYXlcbiAgICB0aGlzLmRyYXdCbHVlcHJpbnRHcmlkKGN0eCk7XG5cbiAgICAvLyBBbWJpZW50IG1vdmluZyBzaWduYWwgc3RyZWFrcyBhbG9uZyBncmlkIGxpbmVzXG4gICAgdGhpcy5kcmF3QW1iaWVudFNpZ25hbHMoY3R4KTtcblxuICAgIC8vIDIuIFBhc3NhZ2UgY2lyY3VpdCB0cmFjZXMgKyBkaXJlY3Rpb25hbCBmbG93IGFycm93c1xuICAgIGlmICh0aGlzLm5vZGVzLmxlbmd0aCA+PSAyKSB7XG4gICAgICB0aGlzLmRyYXdDaXJjdWl0Q29ubmVjdGlvbnMoY3R4KTtcbiAgICB9XG5cbiAgICAvLyAzLiBEcmFnLWFuZC1kcm9wIHByZXZpZXcgd2lyZVxuICAgIGlmICh0aGlzLmRyYWdQcmV2aWV3KSB7XG4gICAgICB0aGlzLmRyYXdEcmFnV2lyZShjdHgsIHRoaXMuZHJhZ1ByZXZpZXcpO1xuICAgIH1cblxuICAgIC8vIDQuIExvY2staW4gZnVsbC1jaXJjdWl0IGZsYXNoIG92ZXJsYXlcbiAgICBpZiAodGhpcy5sb2NrSW5UaW1lciA+IDApIHtcbiAgICAgIGNvbnN0IGludGVuc2l0eSA9IE1hdGguc2luKCh0aGlzLmxvY2tJblRpbWVyIC8gdGhpcy5sb2NrSW5EdXJhdGlvbikgKiBNYXRoLlBJKTtcbiAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICAgIHRoaXMud2lkdGggKiAwLjUsXG4gICAgICAgIHRoaXMuaGVpZ2h0ICogMC40NSxcbiAgICAgICAgMzAsXG4gICAgICAgIHRoaXMud2lkdGggKiAwLjUsXG4gICAgICAgIHRoaXMuaGVpZ2h0ICogMC40NSxcbiAgICAgICAgTWF0aC5tYXgodGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpICogMC42NVxuICAgICAgKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsIGByZ2JhKDUyLCAyMTEsIDE1MywgJHswLjIyICogaW50ZW5zaXR5fSlgKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNTUsIGByZ2JhKDU2LCAxODksIDI0OCwgJHswLjEyICogaW50ZW5zaXR5fSlgKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDksIDE4LCAzNiwgMCknKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcbiAgICB9XG5cbiAgICAvLyA1LiBTaG9ja3dhdmUgcmluZ3MsIGxpZ2h0bmluZyBib2x0cywgYW5kIHNwYXJrIHBhcnRpY2xlc1xuICAgIHRoaXMuZHJhd0VmZmVjdHMoY3R4KTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdCbHVlcHJpbnRHcmlkKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgY29uc3Qgc3RlcCA9IDQ4O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDcxLCAxMzAsIDE5NiwgMC4wOCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCB4ID0gMDsgeCA8PSB0aGlzLndpZHRoOyB4ICs9IHN0ZXApIHtcbiAgICAgIGN0eC5tb3ZlVG8oeCArIDAuNSwgMCk7XG4gICAgICBjdHgubGluZVRvKHggKyAwLjUsIHRoaXMuaGVpZ2h0KTtcbiAgICB9XG4gICAgZm9yIChsZXQgeSA9IDA7IHkgPD0gdGhpcy5oZWlnaHQ7IHkgKz0gc3RlcCkge1xuICAgICAgY3R4Lm1vdmVUbygwLCB5ICsgMC41KTtcbiAgICAgIGN0eC5saW5lVG8odGhpcy53aWR0aCwgeSArIDAuNSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFNvZnQgaG9yaXpvbnRhbCBibHVlcHJpbnQgc2Nhbm5lciBzd2VlcFxuICAgIGNvbnN0IHNjYW5ZID0gKCh0aGlzLmVsYXBzZWQgKiAzNCkgJSAodGhpcy5oZWlnaHQgKyAxNjApKSAtIDgwO1xuICAgIGNvbnN0IHNjYW5HcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIHNjYW5ZIC0gNTAsIDAsIHNjYW5ZICsgNTApO1xuICAgIHNjYW5HcmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSg1NiwgMTg5LCAyNDgsIDApJyk7XG4gICAgc2NhbkdyYWQuYWRkQ29sb3JTdG9wKDAuNSwgJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjA0NSknKTtcbiAgICBzY2FuR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBzY2FuR3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgc2NhblkgLSA1MCwgdGhpcy53aWR0aCwgMTAwKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0FtYmllbnRTaWduYWxzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLmFtYmllbnRQYWNrZXRzKSB7XG4gICAgICBjb25zdCBncmFkID1cbiAgICAgICAgcC5kaXIgPT09ICdoJ1xuICAgICAgICAgID8gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KHAueCAtIHAubGVuLCBwLnksIHAueCwgcC55KVxuICAgICAgICAgIDogY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KHAueCwgcC55IC0gcC5sZW4sIHAueCwgcC55KTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDAsMCwwLDApJyk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCBwLmNvbG9yKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGdyYWQ7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjIyO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGlmIChwLmRpciA9PT0gJ2gnKSB7XG4gICAgICAgIGN0eC5tb3ZlVG8ocC54IC0gcC5sZW4sIHAueSk7XG4gICAgICAgIGN0eC5saW5lVG8ocC54LCBwLnkpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY3R4Lm1vdmVUbyhwLngsIHAueSAtIHAubGVuKTtcbiAgICAgICAgY3R4LmxpbmVUbyhwLngsIHAueSk7XG4gICAgICB9XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5nbG9iYWxBbHBoYSA9IDE7XG4gIH1cblxuICBwcml2YXRlIGRyYXdDaXJjdWl0Q29ubmVjdGlvbnMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQpOiB2b2lkIHtcbiAgICBjb25zdCBsb2NrQm9vc3QgPSB0aGlzLmxvY2tJblRpbWVyID4gMCA/IDEgKyAodGhpcy5sb2NrSW5UaW1lciAvIHRoaXMubG9ja0luRHVyYXRpb24pICogMC44IDogMTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5ub2Rlcy5sZW5ndGggLSAxOyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSB0aGlzLm5vZGVzW2ldO1xuICAgICAgY29uc3QgYiA9IHRoaXMubm9kZXNbaSArIDFdO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgY29ubmVjdG9yIGNvbG9yIGJhc2VkIG9uIHRoZSBkZXN0aW5hdGlvbiBub2RlJ3Mgcm9sZSBpZiByZXZlYWxlZC9zb2x2ZWQsXG4gICAgICAvLyBvciBzb3VyY2Ugbm9kZSdzIHJvbGUgd2hlbiBkZXN0aW5hdGlvbiBpcyBhbiB1bnNvbHZlZCB0YXJnZXRcbiAgICAgIGNvbnN0IGRlc3RSZXZlYWxlZCA9ICFiLmlzVGFyZ2V0IHx8IGIuaXNTb2x2ZWQ7XG4gICAgICBjb25zdCBzcmNSZXZlYWxlZCA9ICFhLmlzVGFyZ2V0IHx8IGEuaXNTb2x2ZWQ7XG4gICAgICBjb25zdCBjb2xvcktleTogUmhldG9yaWNhbFJvbGUgPSBkZXN0UmV2ZWFsZWQgPyBiLnJvbGUgOiBhLnJvbGU7XG4gICAgICBjb25zdCBwYWxldHRlID0gUk9MRV9DT0xPUlNbY29sb3JLZXldO1xuXG4gICAgICBjb25zdCBpc09wZW5HYXAgPSAoYS5pc1RhcmdldCAmJiAhYS5pc1NvbHZlZCkgfHwgKGIuaXNUYXJnZXQgJiYgIWIuaXNTb2x2ZWQpO1xuXG4gICAgICAvLyBDb21wdXRlIGFuY2hvciBwb2ludHM6IGlmIGRlc3RpbmF0aW9uIGlzIGNsZWFybHkgb24gYSBsb3dlciByb3csIHJvdXRlIGJvdHRvbS0+dG9wIG9ydGhvZ29uYWxseTtcbiAgICAgIC8vIG90aGVyd2lzZSByb3V0ZSBsZWZ0LT5yaWdodCBob3Jpem9udGFsbHkgYmV0d2VlbiBzYW1lLXJvdyBub2Rlcy5cbiAgICAgIGNvbnN0IGR4ID0gYi54IC0gYS54O1xuICAgICAgY29uc3QgZHkgPSBiLnkgLSBhLnk7XG4gICAgICBjb25zdCBpc05leHRSb3cgPSBkeSA+IE1hdGgubWluKGEuaGVpZ2h0LCBiLmhlaWdodCkgKiAwLjU1O1xuICAgICAgY29uc3QgaG9yaXpvbnRhbCA9ICFpc05leHRSb3cgJiYgTWF0aC5hYnMoZHgpID4gMjA7XG5cbiAgICAgIGxldCBzeDogbnVtYmVyO1xuICAgICAgbGV0IHN5OiBudW1iZXI7XG4gICAgICBsZXQgZXg6IG51bWJlcjtcbiAgICAgIGxldCBleTogbnVtYmVyO1xuICAgICAgY29uc3QgcG9pbnRzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0+ID0gW107XG5cbiAgICAgIGlmIChob3Jpem9udGFsKSB7XG4gICAgICAgIGNvbnN0IGRpciA9IGR4ID49IDAgPyAxIDogLTE7XG4gICAgICAgIHN4ID0gYS54ICsgZGlyICogKGEud2lkdGggKiAwLjUpO1xuICAgICAgICBzeSA9IGEueTtcbiAgICAgICAgZXggPSBiLnggLSBkaXIgKiAoYi53aWR0aCAqIDAuNSk7XG4gICAgICAgIGV5ID0gYi55O1xuICAgICAgICBjb25zdCBtaWRYID0gKHN4ICsgZXgpICogMC41O1xuICAgICAgICBwb2ludHMucHVzaCh7IHg6IHN4LCB5OiBzeSB9LCB7IHg6IG1pZFgsIHk6IHN5IH0sIHsgeDogbWlkWCwgeTogZXkgfSwgeyB4OiBleCwgeTogZXkgfSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzeCA9IGEueDtcbiAgICAgICAgc3kgPSBhLnkgKyBhLmhlaWdodCAqIDAuNTtcbiAgICAgICAgZXggPSBiLng7XG4gICAgICAgIGV5ID0gYi55IC0gYi5oZWlnaHQgKiAwLjU7XG4gICAgICAgIGNvbnN0IG1pZFkgPSAoc3kgKyBleSkgKiAwLjU7XG4gICAgICAgIGlmIChNYXRoLmFicyhzeCAtIGV4KSA8IDYpIHtcbiAgICAgICAgICBwb2ludHMucHVzaCh7IHg6IHN4LCB5OiBzeSB9LCB7IHg6IGV4LCB5OiBleSB9KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBwb2ludHMucHVzaCh7IHg6IHN4LCB5OiBzeSB9LCB7IHg6IHN4LCB5OiBtaWRZIH0sIHsgeDogZXgsIHk6IG1pZFkgfSwgeyB4OiBleCwgeTogZXkgfSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gRHJhdyBvdXRlciBnbG93IHRyYWNlXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LmxpbmVKb2luID0gJ3JvdW5kJztcbiAgICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcblxuICAgICAgaWYgKGlzT3BlbkdhcCkge1xuICAgICAgICBjdHguc2V0TGluZURhc2goWzcsIDZdKTtcbiAgICAgICAgY3R4LmxpbmVEYXNoT2Zmc2V0ID0gLXRoaXMuZWxhcHNlZCAqIDI2O1xuICAgICAgfVxuXG4gICAgICAvLyBPdXRlciBsdW1pbm91cyBhdXJhXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc09wZW5HYXBcbiAgICAgICAgPyAncmdiYSgxNDgsIDE5NywgMjU1LCAwLjMyKSdcbiAgICAgICAgOiBgcmdiYSgke3BhbGV0dGUucmdifSwgJHtNYXRoLm1pbigwLjc1LCAwLjM1ICogbG9ja0Jvb3N0KX0pYDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSBpc09wZW5HYXAgPyA2IDogOCAqIE1hdGgubWluKGxvY2tCb29zdCwgMS4zNSk7XG4gICAgICB0aGlzLnN0cm9rZVBvbHlsaW5lKGN0eCwgcG9pbnRzKTtcblxuICAgICAgLy8gQ3Jpc3AgY29yZSB0cmFjZVxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaXNPcGVuR2FwID8gJyM5M2M1ZmQnIDogcGFsZXR0ZS5tYWluO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IGlzT3BlbkdhcCA/IDIgOiAyLjg7XG4gICAgICB0aGlzLnN0cm9rZVBvbHlsaW5lKGN0eCwgcG9pbnRzKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAgIC8vIERyYXcgdGVybWluYWwgc29sZGVyIHBhZHMgYXQgc3RhcnQgJiBlbmRcbiAgICAgIHRoaXMuZHJhd1Rlcm1pbmFsUGFkKGN0eCwgc3gsIHN5LCBpc09wZW5HYXAgPyAnIzkzYzVmZCcgOiBwYWxldHRlLm1haW4pO1xuICAgICAgdGhpcy5kcmF3VGVybWluYWxQYWQoY3R4LCBleCwgZXksIGlzT3BlbkdhcCA/ICcjOTNjNWZkJyA6IHBhbGV0dGUubWFpbik7XG5cbiAgICAgIC8vIERyYXcgZGlyZWN0aW9uYWwgZmxvdyBhcnJvdyBhdCBtaWRwb2ludCBvZiBwb2x5bGluZVxuICAgICAgY29uc3QgbWlkID0gdGhpcy5zYW1wbGVQb2x5bGluZShwb2ludHMsIDAuNTQpO1xuICAgICAgdGhpcy5kcmF3Rmxvd0Fycm93KFxuICAgICAgICBjdHgsXG4gICAgICAgIG1pZC54LFxuICAgICAgICBtaWQueSxcbiAgICAgICAgbWlkLmFuZ2xlLFxuICAgICAgICBpc09wZW5HYXAgPyAnI2JhZTZmZCcgOiBwYWxldHRlLm1haW4sXG4gICAgICAgIGlzT3BlbkdhcCA/IDYuNSA6IDhcbiAgICAgICk7XG5cbiAgICAgIC8vIERyYXcgYW5pbWF0ZWQgY3VycmVudCBlbmVyZ3kgcHVsc2UocykgdHJhdmVsaW5nIGFsb25nIGNvbm5lY3RlZCB0cmFjZXNcbiAgICAgIGlmICghaXNPcGVuR2FwIHx8IChzcmNSZXZlYWxlZCAmJiBiLmlzQWN0aXZlVGFyZ2V0KSkge1xuICAgICAgICBjb25zdCBwdWxzZUNvdW50ID0gdGhpcy5sb2NrSW5UaW1lciA+IDAgPyAzIDogMjtcbiAgICAgICAgZm9yIChsZXQgcCA9IDA7IHAgPCBwdWxzZUNvdW50OyBwKyspIHtcbiAgICAgICAgICBjb25zdCBzcGVlZCA9IHRoaXMubG9ja0luVGltZXIgPiAwID8gMS4zNSA6IDAuNDg7XG4gICAgICAgICAgY29uc3QgdCA9ICh0aGlzLmVsYXBzZWQgKiBzcGVlZCArIGkgKiAwLjI3ICsgcCAvIHB1bHNlQ291bnQpICUgMTtcbiAgICAgICAgICBjb25zdCBwdCA9IHRoaXMuc2FtcGxlUG9seWxpbmUocG9pbnRzLCB0KTtcbiAgICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmZmZmJztcbiAgICAgICAgICBjdHguc2hhZG93Q29sb3IgPSBwYWxldHRlLm1haW47XG4gICAgICAgICAgY3R4LnNoYWRvd0JsdXIgPSAxMjtcbiAgICAgICAgICBjdHguYXJjKHB0LngsIHB0LnksIGlzT3BlbkdhcCA/IDIuNCA6IDMuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgICAgY3R4LnNoYWRvd0JsdXIgPSAwO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RHJhZ1dpcmUoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIGRyYWc6IERyYWdQcmV2aWV3KTogdm9pZCB7XG4gICAgY29uc3QgcGFsZXR0ZSA9IFJPTEVfQ09MT1JTW2RyYWcucm9sZV07XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBkcmFnLmhvdmVyaW5nU29ja2V0ID8gJyNmZmZmZmYnIDogcGFsZXR0ZS5tYWluO1xuICAgIGN0eC5saW5lV2lkdGggPSBkcmFnLmhvdmVyaW5nU29ja2V0ID8gMy41IDogMi41O1xuICAgIGN0eC5zZXRMaW5lRGFzaChbOCwgNl0pO1xuICAgIGN0eC5saW5lRGFzaE9mZnNldCA9IC10aGlzLmVsYXBzZWQgKiA0NDtcbiAgICBjdHguc2hhZG93Q29sb3IgPSBwYWxldHRlLm1haW47XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAxMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhkcmFnLmZyb21YLCBkcmFnLmZyb21ZKTtcbiAgICBjb25zdCBtaWRZID0gKGRyYWcuZnJvbVkgKyBkcmFnLnRvWSkgKiAwLjU7XG4gICAgY3R4LmJlemllckN1cnZlVG8oZHJhZy5mcm9tWCwgbWlkWSwgZHJhZy50b1gsIG1pZFksIGRyYWcudG9YLCBkcmFnLnRvWSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdFZmZlY3RzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgLy8gU2hvY2t3YXZlIHJpbmdzXG4gICAgZm9yIChjb25zdCByIG9mIHRoaXMucmluZ3MpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgci5saWZlIC8gci5tYXhMaWZlKTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSByLmNvbG9yO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gYWxwaGEgKiAwLjg1O1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoci54LCByLnksIHIucmFkaXVzLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIEphZ2dlZCBlbGVjdHJpYyB3YXJuaW5nIGJvbHRzXG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYm9sdHMpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgYi5saWZlIC8gYi5tYXhMaWZlKTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZmZGY4ZSc7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSAnI2ZmNGQ0ZCc7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDEwO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gYWxwaGE7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oYi54LCBiLnkpO1xuICAgICAgY29uc3Qgc2VncyA9IDQ7XG4gICAgICBmb3IgKGxldCBzID0gMTsgcyA8PSBzZWdzOyBzKyspIHtcbiAgICAgICAgY29uc3QgZnJhYyA9IHMgLyBzZWdzO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBzIDwgc2VncyA/IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE0IDogMDtcbiAgICAgICAgY29uc3QgcGVycCA9IGIuYW5nbGUgKyBNYXRoLlBJICogMC41O1xuICAgICAgICBjb25zdCBweCA9IGIueCArIE1hdGguY29zKGIuYW5nbGUpICogYi5sZW5ndGggKiBmcmFjICsgTWF0aC5jb3MocGVycCkgKiBqaXR0ZXI7XG4gICAgICAgIGNvbnN0IHB5ID0gYi55ICsgTWF0aC5zaW4oYi5hbmdsZSkgKiBiLmxlbmd0aCAqIGZyYWMgKyBNYXRoLnNpbihwZXJwKSAqIGppdHRlcjtcbiAgICAgICAgY3R4LmxpbmVUbyhweCwgcHkpO1xuICAgICAgfVxuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBTcGFyayBwYXJ0aWNsZXNcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXJ0aWNsZXMpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgcC5saWZlIC8gcC5tYXhMaWZlKTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcC5jb2xvcjtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhO1xuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gcC5jb2xvcjtcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gODtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocC54LCBwLnksIHAuc2l6ZSAqICgwLjQgKyAwLjYgKiBhbHBoYSksIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Ryb2tlUG9seWxpbmUoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHB0czogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlciB9Pik6IHZvaWQge1xuICAgIGlmIChwdHMubGVuZ3RoIDwgMikgcmV0dXJuO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHB0c1swXS54LCBwdHNbMF0ueSk7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPCBwdHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGN0eC5saW5lVG8ocHRzW2ldLngsIHB0c1tpXS55KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VGVybWluYWxQYWQoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHg6IG51bWJlciwgeTogbnVtYmVyLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzA5MTIyNCc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gY29sb3I7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LmFyYyh4LCB5LCA0LjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0Zsb3dBcnJvdyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIGFuZ2xlOiBudW1iZXIsXG4gICAgY29sb3I6IHN0cmluZyxcbiAgICBzaXplOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKHgsIHkpO1xuICAgIGN0eC5yb3RhdGUoYW5nbGUpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBjb2xvcjtcbiAgICBjdHguc2hhZG93Q29sb3IgPSBjb2xvcjtcbiAgICBjdHguc2hhZG93Qmx1ciA9IDg7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oc2l6ZSwgMCk7XG4gICAgY3R4LmxpbmVUbygtc2l6ZSAqIDAuNzUsIC1zaXplICogMC42OCk7XG4gICAgY3R4LmxpbmVUbygtc2l6ZSAqIDAuMzUsIDApO1xuICAgIGN0eC5saW5lVG8oLXNpemUgKiAwLjc1LCBzaXplICogMC42OCk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2FtcGxlUG9seWxpbmUoXG4gICAgcHRzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0+LFxuICAgIHQ6IG51bWJlclxuICApOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyBhbmdsZTogbnVtYmVyIH0ge1xuICAgIGxldCB0b3RhbCA9IDA7XG4gICAgY29uc3QgbGVuZ3RoczogbnVtYmVyW10gPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHB0cy5sZW5ndGggLSAxOyBpKyspIHtcbiAgICAgIGNvbnN0IGxlbiA9IE1hdGguaHlwb3QocHRzW2kgKyAxXS54IC0gcHRzW2ldLngsIHB0c1tpICsgMV0ueSAtIHB0c1tpXS55KTtcbiAgICAgIGxlbmd0aHMucHVzaChsZW4pO1xuICAgICAgdG90YWwgKz0gbGVuO1xuICAgIH1cbiAgICBpZiAodG90YWwgPD0gMC4wMDEpIHtcbiAgICAgIHJldHVybiB7IHg6IHB0c1swXS54LCB5OiBwdHNbMF0ueSwgYW5nbGU6IDAgfTtcbiAgICB9XG4gICAgbGV0IHRhcmdldCA9IHQgKiB0b3RhbDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGxlbmd0aHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmICh0YXJnZXQgPD0gbGVuZ3Roc1tpXSB8fCBpID09PSBsZW5ndGhzLmxlbmd0aCAtIDEpIHtcbiAgICAgICAgY29uc3QgZnJhYyA9IGxlbmd0aHNbaV0gPiAwID8gdGFyZ2V0IC8gbGVuZ3Roc1tpXSA6IDA7XG4gICAgICAgIGNvbnN0IGEgPSBwdHNbaV07XG4gICAgICAgIGNvbnN0IGIgPSBwdHNbaSArIDFdO1xuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIHg6IGEueCArIChiLnggLSBhLngpICogZnJhYyxcbiAgICAgICAgICB5OiBhLnkgKyAoYi55IC0gYS55KSAqIGZyYWMsXG4gICAgICAgICAgYW5nbGU6IE1hdGguYXRhbjIoYi55IC0gYS55LCBiLnggLSBhLngpXG4gICAgICAgIH07XG4gICAgICB9XG4gICAgICB0YXJnZXQgLT0gbGVuZ3Roc1tpXTtcbiAgICB9XG4gICAgcmV0dXJuIHsgeDogcHRzW3B0cy5sZW5ndGggLSAxXS54LCB5OiBwdHNbcHRzLmxlbmd0aCAtIDFdLnksIGFuZ2xlOiAwIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBGdW5jdGlvbkNoaXAsIFBhc3NhZ2VDaXJjdWl0IH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBGVU5DVElPTl9DSElQUzogUmVjb3JkPHN0cmluZywgRnVuY3Rpb25DaGlwPiA9IHtcbiAgaW50cm9kdWNlX3B1enpsZToge1xuICAgIGlkOiAnaW50cm9kdWNlX3B1enpsZScsXG4gICAgbGFiZWw6ICdJbnRyb2R1Y2UgYSBQdXp6bGUnLFxuICAgIHNob3J0Q29kZTogJ1BVWi0wMScsXG4gICAgcm9sZTogJ3NldHVwJyxcbiAgICBkZXNjcmlwdGlvbjogJ1JhaXNlcyBhbiB1bmV4cGxhaW5lZCBwaGVub21lbm9uIG9yIHBhcmFkb3ggdGhhdCBkcml2ZXMgdGhlIHBhc3NhZ2UuJ1xuICB9LFxuICBmcmFtZV9jb250ZXh0OiB7XG4gICAgaWQ6ICdmcmFtZV9jb250ZXh0JyxcbiAgICBsYWJlbDogJ0VzdGFibGlzaCBDb250ZXh0JyxcbiAgICBzaG9ydENvZGU6ICdDVFgtMDInLFxuICAgIHJvbGU6ICdzZXR1cCcsXG4gICAgZGVzY3JpcHRpb246ICdQcm92aWRlcyBuZWNlc3NhcnkgYmFja2dyb3VuZCBvciBjb252ZW50aW9uYWwgd2lzZG9tIHRvIHNldCB1cCB0aGUgZGlzY3Vzc2lvbi4nXG4gIH0sXG4gIGNpdGVfY291bnRlcmV4YW1wbGU6IHtcbiAgICBpZDogJ2NpdGVfY291bnRlcmV4YW1wbGUnLFxuICAgIGxhYmVsOiAnQ2l0ZSBhIENvdW50ZXJleGFtcGxlJyxcbiAgICBzaG9ydENvZGU6ICdDVFItMDMnLFxuICAgIHJvbGU6ICdjb250cmFzdCcsXG4gICAgZGVzY3JpcHRpb246ICdQcmVzZW50cyBhIHNwZWNpZmljIGNhc2UgdGhhdCBjb250cmFkaWN0cyBvciBjaGFsbGVuZ2VzIHRoZSBwcmVjZWRpbmcgY2xhaW0uJ1xuICB9LFxuICBxdWFsaWZ5X2NsYWltOiB7XG4gICAgaWQ6ICdxdWFsaWZ5X2NsYWltJyxcbiAgICBsYWJlbDogJ1F1YWxpZnkgYSBDbGFpbScsXG4gICAgc2hvcnRDb2RlOiAnUUxGLTA0JyxcbiAgICByb2xlOiAnY29udHJhc3QnLFxuICAgIGRlc2NyaXB0aW9uOiAnTmFycm93cywgbGltaXRzLCBvciBhZGRzIGFuIGltcG9ydGFudCBjb25kaXRpb24gdG8gYSBicm9hZCBzdGF0ZW1lbnQuJ1xuICB9LFxuICBwaXZvdF9wZXJzcGVjdGl2ZToge1xuICAgIGlkOiAncGl2b3RfcGVyc3BlY3RpdmUnLFxuICAgIGxhYmVsOiAnUGl2b3QgdG8gTmV3IFZpZXcnLFxuICAgIHNob3J0Q29kZTogJ1BWVC0wNScsXG4gICAgcm9sZTogJ2NvbnRyYXN0JyxcbiAgICBkZXNjcmlwdGlvbjogJ1NoaWZ0cyB0aGUgYXJndW1lbnQgZnJvbSBhbiBvbGRlciBpbnRlcnByZXRhdGlvbiB0byBhbiBhbHRlcm5hdGl2ZSBmcmFtZXdvcmsuJ1xuICB9LFxuICBwcm92aWRlX2V2aWRlbmNlOiB7XG4gICAgaWQ6ICdwcm92aWRlX2V2aWRlbmNlJyxcbiAgICBsYWJlbDogJ1N1cHBvcnRpbmcgRXZpZGVuY2UnLFxuICAgIHNob3J0Q29kZTogJ0VWRC0wNicsXG4gICAgcm9sZTogJ3Jlc29sdXRpb24nLFxuICAgIGRlc2NyaXB0aW9uOiAnU3VwcGxpZXMgZW1waXJpY2FsIGRhdGEsIG1lYXN1cmVtZW50cywgb3IgY29uY3JldGUgcHJvb2YgYmFja2luZyB0aGUgcHJpb3IgY2xhaW0uJ1xuICB9LFxuICByZXNvbHZlX29iamVjdGlvbjoge1xuICAgIGlkOiAncmVzb2x2ZV9vYmplY3Rpb24nLFxuICAgIGxhYmVsOiAnUmVzb2x2ZSBhbiBPYmplY3Rpb24nLFxuICAgIHNob3J0Q29kZTogJ1JTTC0wNycsXG4gICAgcm9sZTogJ3Jlc29sdXRpb24nLFxuICAgIGRlc2NyaXB0aW9uOiAnQW5zd2VycyBhIGNyaXRpY2lzbSBvciByZWNvbmNpbGVzIGFuIGFwcGFyZW50IGNvbnRyYWRpY3Rpb24gcmFpc2VkIGVhcmxpZXIuJ1xuICB9LFxuICBleHBsYWluX21lY2hhbmlzbToge1xuICAgIGlkOiAnZXhwbGFpbl9tZWNoYW5pc20nLFxuICAgIGxhYmVsOiAnRXhwbGFpbiBNZWNoYW5pc20nLFxuICAgIHNob3J0Q29kZTogJ01DSC0wOCcsXG4gICAgcm9sZTogJ3Jlc29sdXRpb24nLFxuICAgIGRlc2NyaXB0aW9uOiAnQ2xhcmlmaWVzIHRoZSB1bmRlcmx5aW5nIGNhdXNlIG9yIHByb2Nlc3MgYmVoaW5kIGEgcHJldmlvdXNseSBzdGF0ZWQgb2JzZXJ2YXRpb24uJ1xuICB9XG59O1xuXG5leHBvcnQgY29uc3QgUEFTU0FHRV9DSVJDVUlUUzogUGFzc2FnZUNpcmN1aXRbXSA9IFtcbiAge1xuICAgIGlkOiAnY2lyY3VpdF8wMV9iaW9sdW1pbmVzY2VuY2UnLFxuICAgIGNvZGU6ICdDSVJDVUlULTAxJyxcbiAgICB0aXRsZTogJ1RoZSBCaW9sdW1pbmVzY2VudCBQYXJhZG94JyxcbiAgICBkb21haW46ICdNQVJJTkUgQklPTE9HWScsXG4gICAgZGlmZmljdWx0eTogJ1NUQU5EQVJEJyxcbiAgICB0cmF5Q2hpcElkczogW1xuICAgICAgJ2ludHJvZHVjZV9wdXp6bGUnLFxuICAgICAgJ2NpdGVfY291bnRlcmV4YW1wbGUnLFxuICAgICAgJ3Jlc29sdmVfb2JqZWN0aW9uJyxcbiAgICAgICdxdWFsaWZ5X2NsYWltJ1xuICAgIF0sXG4gICAgb3ZlcmFsbEJsdWVwcmludDpcbiAgICAgICdPcGVucyB3aXRoIGVjb2xvZ2ljYWwgYmFzZWxpbmUsIGludHJvZHVjZXMgYSBwYXJhZG94aWNhbCBwdXp6bGUsIHRoZW4gcmVzb2x2ZXMgaXQgd2l0aCBhIGRlZmVuc2l2ZSBtZWNoYW5pc20gYW5kIGV2b2x1dGlvbmFyeSBjb25jbHVzaW9uLicsXG4gICAgc2VudGVuY2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzFfczEnLFxuICAgICAgICBpbmRleDogMCxcbiAgICAgICAgcm9sZTogJ3NldHVwJyxcbiAgICAgICAgZml4ZWRMYWJlbDogJ0JBU0VMSU5FIFBSRU1JU0UnLFxuICAgICAgICB0ZXh0OiAnSW4gdGhlIHBpdGNoLWJsYWNrIG1lc29wZWxhZ2ljIHpvbmUgb2YgdGhlIG9jZWFuLCByZW1haW5pbmcgaW52aXNpYmxlIHRvIHBhdHJvbGxpbmcgcHJlZGF0b3JzIGlzIHR5cGljYWxseSBhIHNtYWxsIG9yZ2FuaXNtXHUyMDE5cyBwcmltYXJ5IG1lYW5zIG9mIHN1cnZpdmFsLicsXG4gICAgICAgIGFuYWx5c2lzTm90ZTogJ0VzdGFibGlzaGVzIHRoZSBlY29sb2dpY2FsIHJ1bGUgdGhhdCBoaWRpbmcgaW4gZGFya25lc3MgaXMgY3J1Y2lhbCBmb3Igc3Vydml2YWwuJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMV9zMicsXG4gICAgICAgIGluZGV4OiAxLFxuICAgICAgICByb2xlOiAnc2V0dXAnLFxuICAgICAgICBmaXhlZExhYmVsOiAnSU5UUk9EVUNFIEEgUFVaWkxFJyxcbiAgICAgICAgaXNUYXJnZXQ6IHRydWUsXG4gICAgICAgIGNvcnJlY3RDaGlwSWQ6ICdpbnRyb2R1Y2VfcHV6emxlJyxcbiAgICAgICAgdGV4dDogJ1lldCBtYW55IHNwZWNpZXMgb2YgaGF0Y2hldGZpc2ggYW5kIGxhbnRlcm5maXNoIGRlbGliZXJhdGVseSBpbGx1bWluYXRlIHRoZWlyIHVuZGVyc2lkZXMgd2l0aCBicmlnaHQgcm93cyBvZiBiaW9sdW1pbmVzY2VudCBwaG90b3Bob3Jlcy4nLFxuICAgICAgICBoaW50czoge1xuICAgICAgICAgIGNpdGVfY291bnRlcmV4YW1wbGU6XG4gICAgICAgICAgICAnQ2xvc2UhIEl0IGNvbnRyYXN0cyB3aXRoIFNlbnRlbmNlIDEsIGJ1dCBub3RpY2UgaG93IFNlbnRlbmNlIDMgYW5zd2VycyBhIFwid2h5XCIgbXlzdGVyeSByYXRoZXIgdGhhbiByZWZ1dGluZyBhIHRoZW9yeS4nLFxuICAgICAgICAgIHJlc29sdmVfb2JqZWN0aW9uOlxuICAgICAgICAgICAgJ0NoZWNrIFNlbnRlbmNlIDM6IHRoZSBleHBsYW5hdGlvbiBjb21lcyBBRlRFUiB0aGlzIGxpbmUsIG5vdCBpbnNpZGUgaXQuIFdoYXQgZG9lcyB0aGlzIGxpbmUgc2V0IHVwPycsXG4gICAgICAgICAgcXVhbGlmeV9jbGFpbTpcbiAgICAgICAgICAgICdUaGlzIHNlbnRlbmNlIGRvZXMgbm90IG1lcmVseSBsaW1pdCBTZW50ZW5jZSAxXHUyMDE0aXQgc3BvdGxpZ2h0cyBhIHN1cnByaXNpbmcgcGFyYWRveCB0aGF0IFNlbnRlbmNlIDMgbXVzdCBleHBsYWluLidcbiAgICAgICAgfSxcbiAgICAgICAgZGVmYXVsdEhpbnQ6XG4gICAgICAgICAgJ0NvbXBhcmUgU2VudGVuY2UgMSAoaGlkaW5nIGlzIGVzc2VudGlhbCkgd2l0aCBTZW50ZW5jZSAzICh0aGUgZXhwbGFuYXRpb24pLiBUaGlzIGhpZ2hsaWdodGVkIGxpbmUgY3JlYXRlcyB0aGUgbXlzdGVyeSB0aGF0IGxpbmtzIHRoZW0uJyxcbiAgICAgICAgYW5hbHlzaXNOb3RlOiAnSW50cm9kdWNlcyBhIHN0cmlraW5nIHBhcmFkb3hcdTIwMTRnbG93aW5nIGluIGEgZGFyayBoYWJpdGF0XHUyMDE0dGhhdCB0aGUgbmV4dCBzZW50ZW5jZSBleHBsYWlucy4nXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MxX3MzJyxcbiAgICAgICAgaW5kZXg6IDIsXG4gICAgICAgIHJvbGU6ICdyZXNvbHV0aW9uJyxcbiAgICAgICAgZml4ZWRMYWJlbDogJ0VYUExBSU4gTUVDSEFOSVNNJyxcbiAgICAgICAgdGV4dDogJ0J5IG1hdGNoaW5nIHRoZSBmYWludCBpbnRlbnNpdHkgb2YgZG93bndlbGxpbmcgc3VubGlnaHQgZnJvbSBhYm92ZSwgdGhpcyBkb3dud2FyZCBnbG93IGVyYXNlcyB0aGUgZmlzaFx1MjAxOXMgZGFyayBzaWxob3VldHRlIHdoZW4gdmlld2VkIGZyb20gYmVsb3cuJyxcbiAgICAgICAgYW5hbHlzaXNOb3RlOiAnRXhwbGFpbnMgY291bnRlcmlsbHVtaW5hdGlvbiwgcmVzb2x2aW5nIHRoZSBhcHBhcmVudCBwYXJhZG94LidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzFfczQnLFxuICAgICAgICBpbmRleDogMyxcbiAgICAgICAgcm9sZTogJ3Jlc29sdXRpb24nLFxuICAgICAgICBmaXhlZExhYmVsOiAnU1lOVEhFU0lTJyxcbiAgICAgICAgdGV4dDogJ1doYXQgaW5pdGlhbGx5IGxvb2tzIGxpa2UgYSByZWNrbGVzcyBiZWFjb24gdGhlcmVmb3JlIGZ1bmN0aW9ucyBhcyBwcmVjaXNpb24gY2Ftb3VmbGFnZSB0YWlsb3JlZCB0byBvcGVuLXdhdGVyIHBoeXNpY3MuJyxcbiAgICAgICAgYW5hbHlzaXNOb3RlOiAnU3ludGhlc2l6ZXMgdGhlIGZpbmRpbmcgYmFjayB0byB0aGUgb3BlbmluZyBzdXJ2aXZhbCBwcmVtaXNlLidcbiAgICAgIH1cbiAgICBdXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NpcmN1aXRfMDJfdWx0cmFtYXJpbmUnLFxuICAgIGNvZGU6ICdDSVJDVUlULTAyJyxcbiAgICB0aXRsZTogJ1RoZSBFY29ub21pY3Mgb2YgVWx0cmFtYXJpbmUnLFxuICAgIGRvbWFpbjogJ0FSVCBISVNUT1JZJyxcbiAgICBkaWZmaWN1bHR5OiAnU1RBTkRBUkQnLFxuICAgIHRyYXlDaGlwSWRzOiBbXG4gICAgICAnY2l0ZV9jb3VudGVyZXhhbXBsZScsXG4gICAgICAncHJvdmlkZV9ldmlkZW5jZScsXG4gICAgICAnaW50cm9kdWNlX3B1enpsZScsXG4gICAgICAncmVzb2x2ZV9vYmplY3Rpb24nXG4gICAgXSxcbiAgICBvdmVyYWxsQmx1ZXByaW50OlxuICAgICAgJ1N0YXRlcyBhIGNvbW1vbiBoaXN0b3JpY2FsIGFzc3VtcHRpb24sIHVuZGVyY3V0cyBpdCB3aXRoIGEgY29uY3JldGUgY291bnRlcmV4YW1wbGUsIGFuZCBleHBsYWlucyB0aGUgaW5zdGl0dXRpb25hbCByZWFzb24gYmVoaW5kIHRoZSBleGNlcHRpb24uJyxcbiAgICBzZW50ZW5jZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMl9zMScsXG4gICAgICAgIGluZGV4OiAwLFxuICAgICAgICByb2xlOiAnc2V0dXAnLFxuICAgICAgICBmaXhlZExhYmVsOiAnQ09OVkVOVElPTkFMIFZJRVcnLFxuICAgICAgICB0ZXh0OiAnQXJ0IGhpc3RvcmlhbnMgaGF2ZSBsb25nIG9ic2VydmVkIHRoYXQgUmVuYWlzc2FuY2Ugd29ya3Nob3BzIHJlc2VydmVkIHVsdHJhbWFyaW5lIGJsdWVcdTIwMTRncm91bmQgZnJvbSBjb3N0bHkgQWZnaGFuIGxhcGlzIGxhenVsaVx1MjAxNGV4Y2x1c2l2ZWx5IGZvciB3ZWFsdGh5IHJveWFsIGNvbW1pc3Npb25zLicsXG4gICAgICAgIGFuYWx5c2lzTm90ZTogJ1ByZXNlbnRzIHRoZSBzdGFuZGFyZCBhc3N1bXB0aW9uIGFib3V0IHdobyBjb3VsZCBhZmZvcmQgdWx0cmFtYXJpbmUgcGlnbWVudC4nXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MyX3MyJyxcbiAgICAgICAgaW5kZXg6IDEsXG4gICAgICAgIHJvbGU6ICdjb250cmFzdCcsXG4gICAgICAgIGZpeGVkTGFiZWw6ICdDSVRFIEEgQ09VTlRFUkVYQU1QTEUnLFxuICAgICAgICBpc1RhcmdldDogdHJ1ZSxcbiAgICAgICAgY29ycmVjdENoaXBJZDogJ2NpdGVfY291bnRlcmV4YW1wbGUnLFxuICAgICAgICB0ZXh0OiAnSG93ZXZlciwgcmVjZW50IGNoZW1pY2FsIHNwZWN0cm9zY29weSBvZiBhIG1vZGVzdCAxNDgwcyBwYXJpc2ggYWx0YXJwaWVjZSBpbiBydXJhbCBVbWJyaWEgcmV2ZWFsZWQgZ2VuZXJvdXMgbGF5ZXJzIG9mIHB1cmUgdWx0cmFtYXJpbmUgYWNyb3NzIGl0cyBiYWNrZ3JvdW5kIHNreS4nLFxuICAgICAgICBoaW50czoge1xuICAgICAgICAgIHByb3ZpZGVfZXZpZGVuY2U6XG4gICAgICAgICAgICAnV2F0Y2ggdGhlIHBpdm90IHdvcmQgXCJIb3dldmVyXCJcdTIwMTRkb2VzIGEgcnVyYWwgcGFyaXNoIGFsdGFycGllY2Ugc3VwcG9ydCBTZW50ZW5jZSAxXHUyMDE5cyBjbGFpbSBhYm91dCBcImV4Y2x1c2l2ZWx5IHJveWFsIGNvbW1pc3Npb25zXCIsIG9yIGNvbnRyYWRpY3QgaXQ/JyxcbiAgICAgICAgICBpbnRyb2R1Y2VfcHV6emxlOlxuICAgICAgICAgICAgJ0xvb2sgYXQgU2VudGVuY2UgMTogaXQgbWFrZXMgYSBzd2VlcGluZyBleGNsdXNpdml0eSBjbGFpbSAoXCJleGNsdXNpdmVseSBmb3Igd2VhbHRoeSByb3lhbCBjb21taXNzaW9uc1wiKS4gVGhpcyBsaW5lIGRpcmVjdGx5IHRlc3RzIHRoYXQgY2xhaW0gd2l0aCBvbmUgc3BlY2lmaWMgY2FzZS4nLFxuICAgICAgICAgIHJlc29sdmVfb2JqZWN0aW9uOlxuICAgICAgICAgICAgJ05vIG9iamVjdGlvbiB3YXMgcmFpc2VkIGluIFNlbnRlbmNlIDE7IGluc3RlYWQsIHRoaXMgc2VudGVuY2UgY2hhbGxlbmdlcyBTZW50ZW5jZSAxXHUyMDE5cyBicm9hZCBydWxlLidcbiAgICAgICAgfSxcbiAgICAgICAgZGVmYXVsdEhpbnQ6XG4gICAgICAgICAgJ05vdGljZSBcImV4Y2x1c2l2ZWx5XCIgaW4gU2VudGVuY2UgMSBhbmQgXCJIb3dldmVyLCBhIG1vZGVzdCBwYXJpc2ggYWx0YXJwaWVjZVwiIGhlcmVcdTIwMTR0aGlzIHNwZWNpZmljIGZpbmRpbmcgZGlyZWN0bHkgY29udHJhZGljdHMgdGhlIGJyb2FkIHJ1bGUuJyxcbiAgICAgICAgYW5hbHlzaXNOb3RlOiAnQ2l0ZXMgYSBzcGVjaWZpYyBydXJhbCBhbHRhcnBpZWNlIHRoYXQgY29udHJhZGljdHMgdGhlIGNsYWltIG9mIHJveWFsIGV4Y2x1c2l2aXR5LidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzJfczMnLFxuICAgICAgICBpbmRleDogMixcbiAgICAgICAgcm9sZTogJ3Jlc29sdXRpb24nLFxuICAgICAgICBmaXhlZExhYmVsOiAnQ0FVU0FMIENMQVJJRklDQVRJT04nLFxuICAgICAgICB0ZXh0OiAnTGVkZ2VyIHJlY29yZHMgc2hvdyB0aGF0IGxvY2FsIHdvb2wgZ3VpbGRzIHBvb2xlZCBzZWFzb25hbCBzdGlwZW5kcyB0byBwdXJjaGFzZSB0aGUgcGlnbWVudCBkaXJlY3RseSBmcm9tIFZlbmV0aWFuIG1lcmNoYW50cywgYnlwYXNzaW5nIGNvdXJ0IHBhdHJvbmFnZS4nLFxuICAgICAgICBhbmFseXNpc05vdGU6ICdFeHBsYWlucyBob3cgYSBub24tcm95YWwgY29tbXVuaXR5IGZpbmFuY2VkIHRoZSByYXJlIHBpZ21lbnQuJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMl9zNCcsXG4gICAgICAgIGluZGV4OiAzLFxuICAgICAgICByb2xlOiAncmVzb2x1dGlvbicsXG4gICAgICAgIGZpeGVkTGFiZWw6ICdSRVZJU0VEIENPTkNMVVNJT04nLFxuICAgICAgICB0ZXh0OiAnU3VjaCBndWlsZC1mdW5kZWQgcHVyY2hhc2VzIHN1Z2dlc3QgdGhhdCBsdXh1cnkgcGlnbWVudHMgY2lyY3VsYXRlZCBmYXIgbW9yZSBicm9hZGx5IHRocm91Z2ggY2l2aWMgbmV0d29ya3MgdGhhbiBjb3VydCBpbnZlbnRvcmllcyBhbG9uZSBpbXBseS4nLFxuICAgICAgICBhbmFseXNpc05vdGU6ICdCcm9hZGVucyB0aGUgaGlzdG9yaWNhbCBjb25jbHVzaW9uIGJhc2VkIG9uIHRoZSBjb3VudGVyZXhhbXBsZS4nXG4gICAgICB9XG4gICAgXVxuICB9LFxuICB7XG4gICAgaWQ6ICdjaXJjdWl0XzAzX2hlYXRfaXNsYW5kJyxcbiAgICBjb2RlOiAnQ0lSQ1VJVC0wMycsXG4gICAgdGl0bGU6ICdVcmJhbiBDYW5vcHkgJiBDb29saW5nIExpbWl0cycsXG4gICAgZG9tYWluOiAnVVJCQU4gRUNPTE9HWScsXG4gICAgZGlmZmljdWx0eTogJ0FEVkFOQ0VEJyxcbiAgICB0cmF5Q2hpcElkczogW1xuICAgICAgJ3F1YWxpZnlfY2xhaW0nLFxuICAgICAgJ3Byb3ZpZGVfZXZpZGVuY2UnLFxuICAgICAgJ2NpdGVfY291bnRlcmV4YW1wbGUnLFxuICAgICAgJ3Bpdm90X3BlcnNwZWN0aXZlJ1xuICAgIF0sXG4gICAgb3ZlcmFsbEJsdWVwcmludDpcbiAgICAgICdJbnRyb2R1Y2VzIGEgd2lkZWx5IGVuZG9yc2VkIHBvbGljeSBjbGFpbSwgcXVhbGlmaWVzIGl0cyBzY29wZSB3aXRoIGEga2V5IGNvbmRpdGlvbiwgYmFja3MgdGhhdCBxdWFsaWZpY2F0aW9uIHdpdGggc2Vuc29yIGRhdGEsIGFuZCBjb25jbHVkZXMgd2l0aCBwcmFjdGljYWwgZGVzaWduIGd1aWRhbmNlLicsXG4gICAgc2VudGVuY2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzNfczEnLFxuICAgICAgICBpbmRleDogMCxcbiAgICAgICAgcm9sZTogJ3NldHVwJyxcbiAgICAgICAgZml4ZWRMYWJlbDogJ0lOSVRJQUwgQ0xBSU0nLFxuICAgICAgICB0ZXh0OiAnTXVuaWNpcGFsIGNsaW1hdGUgcGxhbm5lcnMgZnJlcXVlbnRseSBjaGFtcGlvbiBkZW5zZSBzdHJlZXQtdHJlZSBwbGFudGluZyBhcyBhIHJlbGlhYmxlIHN0cmF0ZWd5IGZvciBsb3dlcmluZyBzdW1tZXIgc3VyZmFjZSB0ZW1wZXJhdHVyZXMgYWNyb3NzIGFzcGhhbHQgY29ycmlkb3JzLicsXG4gICAgICAgIGFuYWx5c2lzTm90ZTogJ0ludHJvZHVjZXMgdGhlIGdlbmVyYWwgY2xhaW0gdGhhdCBzdHJlZXQgdHJlZXMgY29vbCB1cmJhbiBzdHJlZXRzLidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzNfczInLFxuICAgICAgICBpbmRleDogMSxcbiAgICAgICAgcm9sZTogJ2NvbnRyYXN0JyxcbiAgICAgICAgZml4ZWRMYWJlbDogJ1FVQUxJRlkgQSBDTEFJTScsXG4gICAgICAgIGlzVGFyZ2V0OiB0cnVlLFxuICAgICAgICBjb3JyZWN0Q2hpcElkOiAncXVhbGlmeV9jbGFpbScsXG4gICAgICAgIHRleHQ6ICdZZXQgdGhpcyBjb29saW5nIGJlbmVmaXQgZGVwZW5kcyBoZWF2aWx5IG9uIHN0cmVldCBnZW9tZXRyeTogaW4gbmFycm93IGNhbnlvbnMgZmxhbmtlZCBieSBnbGFzcyB0b3dlcnMsIGNvbnRpbnVvdXMgY2Fub3BpZXMgY2FuIHRyYXAgd2FybSBhaXIgYXQgbmlnaHQgcmF0aGVyIHRoYW4gZGlzcGVyc2UgaXQuJyxcbiAgICAgICAgaGludHM6IHtcbiAgICAgICAgICBjaXRlX2NvdW50ZXJleGFtcGxlOlxuICAgICAgICAgICAgJ1RoaXMgc2VudGVuY2UgZG9lcyBub3QgcmVqZWN0IHRyZWUgY29vbGluZyBvdXRyaWdodFx1MjAxNGl0IHNwZWNpZmllcyB0aGUgZXhhY3QgY29uZGl0aW9uIChcImRlcGVuZHMgaGVhdmlseSBvbiBzdHJlZXQgZ2VvbWV0cnlcIikgdW5kZXIgd2hpY2ggdGhlIGJlbmVmaXQgY2hhbmdlcy4nLFxuICAgICAgICAgIHByb3ZpZGVfZXZpZGVuY2U6XG4gICAgICAgICAgICAnTG9vayBhaGVhZCB0byBTZW50ZW5jZSAzOiB0aGUgYWN0dWFsIG1lYXN1cmVtZW50cyBhcHBlYXIgdGhlcmUuIFNlbnRlbmNlIDIgbmFycm93cyB0aGUgc2NvcGUgb2YgU2VudGVuY2UgMSBmaXJzdC4nLFxuICAgICAgICAgIHBpdm90X3BlcnNwZWN0aXZlOlxuICAgICAgICAgICAgJ1RoZSBhdXRob3Igc3RpbGwgYWNjZXB0cyB0aGF0IHRyZWVzIGNvb2wgc3RyZWV0cywganVzdCB3aXRoIGFuIGltcG9ydGFudCBzcGF0aWFsIGNhdmVhdC4nXG4gICAgICAgIH0sXG4gICAgICAgIGRlZmF1bHRIaW50OlxuICAgICAgICAgICdDb21wYXJlIFNlbnRlbmNlIDEgKGJyb2FkIHN0cmF0ZWd5KSB3aXRoIFwiZGVwZW5kcyBoZWF2aWx5IG9uIHN0cmVldCBnZW9tZXRyeVwiIGhlcmUuIEl0IG5hcnJvd3MgYW5kIGNvbmRpdGlvbnMgdGhlIGNsYWltIHJhdGhlciB0aGFuIHJlZnV0aW5nIGl0IGNvbXBsZXRlbHkuJyxcbiAgICAgICAgYW5hbHlzaXNOb3RlOiAnUXVhbGlmaWVzIHRoZSBjb29saW5nIGNsYWltIGJ5IGlkZW50aWZ5aW5nIHN0cmVldCBnZW9tZXRyeSBhcyBhIGxpbWl0aW5nIGNvbmRpdGlvbi4nXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MzX3MzJyxcbiAgICAgICAgaW5kZXg6IDIsXG4gICAgICAgIHJvbGU6ICdyZXNvbHV0aW9uJyxcbiAgICAgICAgZml4ZWRMYWJlbDogJ1NVUFBPUlRJTkcgRVZJREVOQ0UnLFxuICAgICAgICBpc1RhcmdldDogdHJ1ZSxcbiAgICAgICAgY29ycmVjdENoaXBJZDogJ3Byb3ZpZGVfZXZpZGVuY2UnLFxuICAgICAgICB0ZXh0OiAnQSB0aHJlZS15ZWFyIHRoZXJtYWwgc2Vuc29yIHN0dWR5IGFjcm9zcyBmb3J0eS10d28gZG93bnRvd24gYmxvY2tzIGNvbmZpcm1lZCB0aGF0IHRpZ2h0bHkgZW5jbG9zZWQgc2hhZGVkIGF2ZW51ZXMgcmVtYWluZWQgMS44XHUwMEIwQyB3YXJtZXIgYWZ0ZXIgbWlkbmlnaHQgdGhhbiB3aWRlciB2ZW50aWxhdGVkIGJvdWxldmFyZHMuJyxcbiAgICAgICAgaGludHM6IHtcbiAgICAgICAgICBxdWFsaWZ5X2NsYWltOlxuICAgICAgICAgICAgJ1RoZSBjb25kaXRpb24gd2FzIGFscmVhZHkgc3RhdGVkIGluIFNlbnRlbmNlIDIuIFdoYXQgZG8gdGhlIFwidGhyZWUteWVhciB0aGVybWFsIHNlbnNvciBzdHVkeVwiIGFuZCBcIjEuOFx1MDBCMENcIiBtZWFzdXJlbWVudCBkbyBmb3IgU2VudGVuY2UgMj8nLFxuICAgICAgICAgIGNpdGVfY291bnRlcmV4YW1wbGU6XG4gICAgICAgICAgICAnRG9lcyB0aGlzIHNlbnNvciBzdHVkeSBjb250cmFkaWN0IFNlbnRlbmNlIDIsIG9yIGRvZXMgaXQgdmVyaWZ5IChcImNvbmZpcm1lZFwiKSBTZW50ZW5jZSAyXHUyMDE5cyBjbGFpbT8nLFxuICAgICAgICAgIHBpdm90X3BlcnNwZWN0aXZlOlxuICAgICAgICAgICAgJ05vdGljZSB0aGUgdmVyYiBcImNvbmZpcm1lZFwiXHUyMDE0dGhpcyBsaW5lIGJhY2tzIHVwIHRoZSBpbW1lZGlhdGVseSBwcmVjZWRpbmcgc2VudGVuY2Ugd2l0aCBlbXBpcmljYWwgZGF0YS4nXG4gICAgICAgIH0sXG4gICAgICAgIGRlZmF1bHRIaW50OlxuICAgICAgICAgICdSZWFkIFNlbnRlbmNlIDIgKHRyYXBwaW5nIHdhcm0gYWlyIGF0IG5pZ2h0KSByaWdodCBiZWZvcmUgdGhpcyBsaW5lIChcImNvbmZpcm1lZC4uLiAxLjhcdTAwQjBDIHdhcm1lclwiKS4gSXQgc3VwcGxpZXMgZW1waXJpY2FsIHByb29mLicsXG4gICAgICAgIGFuYWx5c2lzTm90ZTogJ1Byb3ZpZGVzIG11bHRpLXllYXIgdGhlcm1hbCBzZW5zb3IgZGF0YSBjb25maXJtaW5nIHRoZSBxdWFsaWZpY2F0aW9uIGluIFNlbnRlbmNlIDIuJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjM19zNCcsXG4gICAgICAgIGluZGV4OiAzLFxuICAgICAgICByb2xlOiAncmVzb2x1dGlvbicsXG4gICAgICAgIGZpeGVkTGFiZWw6ICdERVNJR04gSU1QTElDQVRJT04nLFxuICAgICAgICB0ZXh0OiAnRWZmZWN0aXZlIHVyYmFuIGZvcmVzdHJ5IHRoZXJlZm9yZSBwYWlycyBzaGFkZSBjb3ZlcmFnZSB3aXRoIGRlbGliZXJhdGUgYWlyZmxvdyBnYXBzIHRvIG1heGltaXplIGJvdGggZGF5dGltZSByZWxpZWYgYW5kIG5pZ2h0dGltZSBoZWF0IHJlbGVhc2UuJyxcbiAgICAgICAgYW5hbHlzaXNOb3RlOiAnU3ludGhlc2l6ZXMgdGhlIGV2aWRlbmNlIGludG8gYSByZWZpbmVkIHVyYmFuIHBsYW5uaW5nIHByaW5jaXBsZS4nXG4gICAgICB9XG4gICAgXVxuICB9LFxuICB7XG4gICAgaWQ6ICdjaXJjdWl0XzA0X21vZGVybmlzdF9uYXJyYXRvcicsXG4gICAgY29kZTogJ0NJUkNVSVQtMDQnLFxuICAgIHRpdGxlOiAnUmV0aGlua2luZyB0aGUgVW5yZWxpYWJsZSBOYXJyYXRvcicsXG4gICAgZG9tYWluOiAnTElURVJBUlkgQ1JJVElDSVNNJyxcbiAgICBkaWZmaWN1bHR5OiAnQURWQU5DRUQnLFxuICAgIHRyYXlDaGlwSWRzOiBbXG4gICAgICAncGl2b3RfcGVyc3BlY3RpdmUnLFxuICAgICAgJ3Jlc29sdmVfb2JqZWN0aW9uJyxcbiAgICAgICdpbnRyb2R1Y2VfcHV6emxlJyxcbiAgICAgICdxdWFsaWZ5X2NsYWltJ1xuICAgIF0sXG4gICAgb3ZlcmFsbEJsdWVwcmludDpcbiAgICAgICdTdW1tYXJpemVzIHRyYWRpdGlvbmFsIGxpdGVyYXJ5IGNyaXRpY2lzbSwgcGl2b3RzIHRvIGEgY29udGVtcG9yYXJ5IGNvZ25pdGl2ZSB2aWV3LCBhbnRpY2lwYXRlcyBhIHNjaG9sYXJseSBvYmplY3Rpb24sIGFuZCByZXNvbHZlcyB0aGF0IG9iamVjdGlvbi4nLFxuICAgIHNlbnRlbmNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2M0X3MxJyxcbiAgICAgICAgaW5kZXg6IDAsXG4gICAgICAgIHJvbGU6ICdzZXR1cCcsXG4gICAgICAgIGZpeGVkTGFiZWw6ICdUUkFESVRJT05BTCBWSUVXJyxcbiAgICAgICAgdGV4dDogJ01pZC1jZW50dXJ5IGxpdGVyYXJ5IGNyaXRpY3MgdHlwaWNhbGx5IHRyZWF0ZWQgYW4gdW5yZWxpYWJsZSBuYXJyYXRvclx1MjAxOXMgY29udHJhZGljdGlvbnMgYXMgYSBwdXp6bGUgdG8gYmUgZGVjb2RlZCBzbyB0aGUgcmVhZGVyIGNvdWxkIHJlY29uc3RydWN0IGEgc2luZ2xlIGF1dGhvcml0YXRpdmUgdHJ1dGguJyxcbiAgICAgICAgYW5hbHlzaXNOb3RlOiAnT3V0bGluZXMgdGhlIGNsYXNzaWMgbWlkLWNlbnR1cnkgYXBwcm9hY2ggdG8gdW5yZWxpYWJsZSBuYXJyYXRpb24uJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjNF9zMicsXG4gICAgICAgIGluZGV4OiAxLFxuICAgICAgICByb2xlOiAnY29udHJhc3QnLFxuICAgICAgICBmaXhlZExhYmVsOiAnUElWT1QgVE8gTkVXIFZJRVcnLFxuICAgICAgICBpc1RhcmdldDogdHJ1ZSxcbiAgICAgICAgY29ycmVjdENoaXBJZDogJ3Bpdm90X3BlcnNwZWN0aXZlJyxcbiAgICAgICAgdGV4dDogJ0NvbnRlbXBvcmFyeSBjb2duaXRpdmUgbmFycmF0b2xvZ2lzdHMsIGJ5IGNvbnRyYXN0LCBhcmd1ZSB0aGF0IHRoZXNlIGdhcHMgYXJlIGRlc2lnbmVkIG5vdCB0byBiZSBzb2x2ZWQsIGJ1dCB0byBpbW1lcnNlIHJlYWRlcnMgaW4gdGhlIGZsdWlkIHVuY2VydGFpbnR5IG9mIGh1bWFuIG1lbW9yeS4nLFxuICAgICAgICBoaW50czoge1xuICAgICAgICAgIHF1YWxpZnlfY2xhaW06XG4gICAgICAgICAgICAnTm90aWNlIFwiYnkgY29udHJhc3RcIiBhbmQgXCJDb250ZW1wb3JhcnkgY29nbml0aXZlIG5hcnJhdG9sb2dpc3RzXCJcdTIwMTR0aGlzIGlzIG5vdCBhIG1pbm9yIGNhdmVhdCwgaXQgc2hpZnRzIHRvIGFuIGVudGlyZWx5IG5ldyBpbnRlcnByZXRpdmUgZnJhbWV3b3JrLicsXG4gICAgICAgICAgcmVzb2x2ZV9vYmplY3Rpb246XG4gICAgICAgICAgICAnTm8gb2JqZWN0aW9uIGhhcyBiZWVuIHJhaXNlZCB5ZXQgaW4gU2VudGVuY2UgMTsgaW5zdGVhZCwgdGhpcyBzZW50ZW5jZSBpbnRyb2R1Y2VzIGEgY29tcGV0aW5nIG1vZGVybiBzY2hvb2wgb2YgdGhvdWdodC4nLFxuICAgICAgICAgIGludHJvZHVjZV9wdXp6bGU6XG4gICAgICAgICAgICAnUmF0aGVyIHRoYW4gcG9zaW5nIGFuIHVuYW5zd2VyZWQgbXlzdGVyeSwgdGhpcyBsaW5lIGFjdGl2ZWx5IGFkdmFuY2VzIGEgbmV3IHRoZW9yZXRpY2FsIGludGVycHJldGF0aW9uLidcbiAgICAgICAgfSxcbiAgICAgICAgZGVmYXVsdEhpbnQ6XG4gICAgICAgICAgJ0xvb2sgYXQgU2VudGVuY2UgMSAoXCJNaWQtY2VudHVyeSBjcml0aWNzXCIpIHZlcnN1cyBTZW50ZW5jZSAyIChcIkNvbnRlbXBvcmFyeSBuYXJyYXRvbG9naXN0cywgYnkgY29udHJhc3RcIikuIEl0IHNoaWZ0cyB0aGUgbGVucyB0byBhIG5ldyB2aWV3cG9pbnQuJyxcbiAgICAgICAgYW5hbHlzaXNOb3RlOiAnUGl2b3RzIGZyb20gbWlkLWNlbnR1cnkgcHV6emxlLXNvbHZpbmcgY3JpdGljaXNtIHRvIGEgbW9kZXJuIGNvZ25pdGl2ZSBmcmFtZXdvcmsuJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjNF9zMycsXG4gICAgICAgIGluZGV4OiAyLFxuICAgICAgICByb2xlOiAnY29udHJhc3QnLFxuICAgICAgICBmaXhlZExhYmVsOiAnQU5USUNJUEFURSBPQkpFQ1RJT04nLFxuICAgICAgICB0ZXh0OiAnU2tlcHRpY3Mgd2FybiB0aGF0IGFiYW5kb25pbmcgYSBkZWZpbml0aXZlIHBsb3QgcmVjb25zdHJ1Y3Rpb24gcmlza3MgcmVkdWNpbmcgY2FyZWZ1bCB0ZXh0dWFsIGFuYWx5c2lzIHRvIGFyYml0cmFyeSBndWVzc3dvcmsuJyxcbiAgICAgICAgYW5hbHlzaXNOb3RlOiAnVm9pY2VzIGEgc2Nob2xhcmx5IG9iamVjdGlvbiB0byB0aGUgY29udGVtcG9yYXJ5IHBlcnNwZWN0aXZlLidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzRfczQnLFxuICAgICAgICBpbmRleDogMyxcbiAgICAgICAgcm9sZTogJ3Jlc29sdXRpb24nLFxuICAgICAgICBmaXhlZExhYmVsOiAnUkVTT0xWRSBBTiBPQkpFQ1RJT04nLFxuICAgICAgICBpc1RhcmdldDogdHJ1ZSxcbiAgICAgICAgY29ycmVjdENoaXBJZDogJ3Jlc29sdmVfb2JqZWN0aW9uJyxcbiAgICAgICAgdGV4dDogJ1lldCB0cmFjaW5nIGV4YWN0bHkgd2hlcmUgYSBuYXJyYXRvclx1MjAxOXMgb21pc3Npb25zIGNsdXN0ZXIgc3RpbGwgZGVtYW5kcyByaWdvcm91cyBjbG9zZSByZWFkaW5nXHUyMDE0aXQgc2ltcGx5IHNoaWZ0cyBhbmFseXRpY2FsIHJpZ29yIGZyb20gdmVyaWZ5aW5nIGZhY3RzIHRvIG1hcHBpbmcgcHN5Y2hvbG9naWNhbCBtb3RpdmVzLicsXG4gICAgICAgIGhpbnRzOiB7XG4gICAgICAgICAgcGl2b3RfcGVyc3BlY3RpdmU6XG4gICAgICAgICAgICAnU2VudGVuY2UgMyByYWlzZWQgYSBzcGVjaWZpYyBjcml0aXF1ZSAoXCJTa2VwdGljcyB3YXJuLi4uXCIpLiBMb29rIGF0IGhvdyBTZW50ZW5jZSA0IGRpcmVjdGx5IGFuc3dlcnMgdGhhdCB3b3JyeSBhYm91dCByaWdvci4nLFxuICAgICAgICAgIHF1YWxpZnlfY2xhaW06XG4gICAgICAgICAgICAnVGhpcyBzZW50ZW5jZSBkZWZlbmRzIHRoZSBjb250ZW1wb3JhcnkgdmlldyBhZ2FpbnN0IFNlbnRlbmNlIDNcdTIwMTlzIHNrZXB0aWNpc20gcmF0aGVyIHRoYW4gd2Vha2VuaW5nIGl0cyBvd24gY2xhaW0uJyxcbiAgICAgICAgICBpbnRyb2R1Y2VfcHV6emxlOlxuICAgICAgICAgICAgJ05vdGljZSBob3cgU2VudGVuY2UgNCBjbG9zZXMgdGhlIGRlYmF0ZSBieSBzaG93aW5nIHRoYXQgcmlnb3IgaXMgcHJlc2VydmVkXHUyMDE0aXQgYW5zd2VycyB0aGUgY2hhbGxlbmdlIGZyb20gU2VudGVuY2UgMy4nXG4gICAgICAgIH0sXG4gICAgICAgIGRlZmF1bHRIaW50OlxuICAgICAgICAgICdSZWFkIFNlbnRlbmNlIDMgKFwiU2tlcHRpY3Mgd2Fybi4uLiBhcmJpdHJhcnkgZ3Vlc3N3b3JrXCIpIGltbWVkaWF0ZWx5IGJlZm9yZSB0aGlzIGxpbmUgKFwic3RpbGwgZGVtYW5kcyByaWdvcm91cyBjbG9zZSByZWFkaW5nXCIpLiBJdCBkaXJlY3RseSBhbnN3ZXJzIHRoZSBjcml0aXF1ZS4nLFxuICAgICAgICBhbmFseXNpc05vdGU6ICdSZXNvbHZlcyB0aGUgc2tlcHRpY3NcdTIwMTkgb2JqZWN0aW9uIGJ5IGRlbW9uc3RyYXRpbmcgaG93IGNsb3NlIHJlYWRpbmcgcmVtYWlucyByaWdvcm91cy4nXG4gICAgICB9XG4gICAgXVxuICB9LFxuICB7XG4gICAgaWQ6ICdjaXJjdWl0XzA1X3RyYW5zaXRfY2hvaWNlJyxcbiAgICBjb2RlOiAnQ0lSQ1VJVC0wNScsXG4gICAgdGl0bGU6ICdGYXJlIE9wdGlvbnMgJiBDb21tdXRlciBGcmljdGlvbicsXG4gICAgZG9tYWluOiAnU09DSUFMIFNDSUVOQ0UnLFxuICAgIGRpZmZpY3VsdHk6ICdFWFBFUlQnLFxuICAgIHRyYXlDaGlwSWRzOiBbXG4gICAgICAnY2l0ZV9jb3VudGVyZXhhbXBsZScsXG4gICAgICAncXVhbGlmeV9jbGFpbScsXG4gICAgICAncHJvdmlkZV9ldmlkZW5jZScsXG4gICAgICAnZXhwbGFpbl9tZWNoYW5pc20nXG4gICAgXSxcbiAgICBvdmVyYWxsQmx1ZXByaW50OlxuICAgICAgJ1N0YXRlcyBhIHN0YW5kYXJkIGVjb25vbWljIHByZWRpY3Rpb24sIGNoYWxsZW5nZXMgaXQgd2l0aCBhIHJlYWwtd29ybGQgY291bnRlcmV4YW1wbGUsIGV4cGxhaW5zIHRoZSBiZWhhdmlvcmFsIG1lY2hhbmlzbSwgYW5kIHF1YWxpZmllcyB3aGVuIHRoZSBlZmZlY3QgYXBwbGllcy4nLFxuICAgIHNlbnRlbmNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2M1X3MxJyxcbiAgICAgICAgaW5kZXg6IDAsXG4gICAgICAgIHJvbGU6ICdzZXR1cCcsXG4gICAgICAgIGZpeGVkTGFiZWw6ICdFQ09OT01JQyBQUkVNSVNFJyxcbiAgICAgICAgdGV4dDogJ0NsYXNzaWNhbCB1dGlsaXR5IG1vZGVscyBhc3N1bWUgdGhhdCBleHBhbmRpbmcgYSB0cmFuc2l0IGFnZW5jeVx1MjAxOXMgZmFyZSBtZW51XHUyMDE0YWRkaW5nIHJlZ2lvbmFsIHpvbmVzLCBvZmYtcGVhayBidW5kbGVzLCBhbmQgdGllcmVkIHBhc3Nlc1x1MjAxNHdpbGwgY29uc2lzdGVudGx5IGJvb3N0IHJpZGVyc2hpcCBieSBtYXRjaGluZyBlYWNoIGNvbW11dGVyXHUyMDE5cyBidWRnZXQuJyxcbiAgICAgICAgYW5hbHlzaXNOb3RlOiAnUHJlc2VudHMgdGhlIGNsYXNzaWNhbCBlY29ub21pYyBhc3N1bXB0aW9uIHRoYXQgbW9yZSBmYXJlIGNob2ljZXMgcmFpc2UgcmlkZXJzaGlwLidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzVfczInLFxuICAgICAgICBpbmRleDogMSxcbiAgICAgICAgcm9sZTogJ2NvbnRyYXN0JyxcbiAgICAgICAgZml4ZWRMYWJlbDogJ0NJVEUgQSBDT1VOVEVSRVhBTVBMRScsXG4gICAgICAgIGlzVGFyZ2V0OiB0cnVlLFxuICAgICAgICBjb3JyZWN0Q2hpcElkOiAnY2l0ZV9jb3VudGVyZXhhbXBsZScsXG4gICAgICAgIHRleHQ6ICdXaGVuIGEgbm9ydGhlcm4gRXVyb3BlYW4gcmFpbCBuZXR3b3JrIGV4cGFuZGVkIGZyb20gZm91ciBwYXNzIHRpZXJzIHRvIG5pbmV0ZWVuIGluIDIwMTksIGhvd2V2ZXIsIGZpcnN0LXRpbWUgY29tbXV0ZXIgcGFzcyBzaWduLXVwcyBmZWxsIGJ5IGZvdXJ0ZWVuIHBlcmNlbnQgb3ZlciB0aGUgbmV4dCB0d28gcXVhcnRlcnMuJyxcbiAgICAgICAgaGludHM6IHtcbiAgICAgICAgICBwcm92aWRlX2V2aWRlbmNlOlxuICAgICAgICAgICAgJ0NoZWNrIHRoZSBkaXJlY3Rpb24gb2YgdGhlIGRhdGE6IFNlbnRlbmNlIDEgcHJlZGljdGVkIFwiYm9vc3QgcmlkZXJzaGlwXCIsIHdoaWxlIHNpZ24tdXBzIFwiZmVsbCBieSBmb3VydGVlbiBwZXJjZW50XCIuIFRoYXQgb3Bwb3NlcyBTZW50ZW5jZSAxIScsXG4gICAgICAgICAgcXVhbGlmeV9jbGFpbTpcbiAgICAgICAgICAgICdUaGlzIGlzIGEgY29uY3JldGUgaGlzdG9yaWNhbCBjYXNlIHRoYXQgY29udHJhZGljdHMgU2VudGVuY2UgMVx1MjAxOXMgcHJlZGljdGlvbiwgbm90IGFuIGFic3RyYWN0IGJvdW5kYXJ5IGNvbmRpdGlvbi4nLFxuICAgICAgICAgIGV4cGxhaW5fbWVjaGFuaXNtOlxuICAgICAgICAgICAgJ05vdGljZSB0aGF0IFNlbnRlbmNlIDMgZXhwbGFpbnMgV0hZIHNpZ24tdXBzIGZlbGwuIFNlbnRlbmNlIDIgc2ltcGx5IHByZXNlbnRzIHRoZSBvcHBvc2luZyBjYXNlLidcbiAgICAgICAgfSxcbiAgICAgICAgZGVmYXVsdEhpbnQ6XG4gICAgICAgICAgJ1NlbnRlbmNlIDEgcHJlZGljdHMgZXhwYW5kZWQgb3B0aW9ucyBcImNvbnNpc3RlbnRseSBib29zdCByaWRlcnNoaXBcIiwgd2hpbGUgdGhpcyAyMDE5IHJhaWwgY2FzZSBzaG93cyBhIDE0JSBkcm9wXHUyMDE0YSBkaXJlY3QgY291bnRlcmV4YW1wbGUuJyxcbiAgICAgICAgYW5hbHlzaXNOb3RlOiAnUHJlc2VudHMgdGhlIDIwMTkgcmFpbCBleHBhbnNpb24gZHJvcCBhcyBhIGNvbmNyZXRlIGNvdW50ZXJleGFtcGxlIHRvIHRoZSBjbGFzc2ljYWwgbW9kZWwuJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjNV9zMycsXG4gICAgICAgIGluZGV4OiAyLFxuICAgICAgICByb2xlOiAncmVzb2x1dGlvbicsXG4gICAgICAgIGZpeGVkTGFiZWw6ICdCRUhBVklPUkFMIENBVVNFJyxcbiAgICAgICAgdGV4dDogJ0V4aXQgc3VydmV5cyBpbmRpY2F0ZWQgdGhhdCB1bmZhbWlsaWFyIHJpZGVycyBmZWFyZWQgb3ZlcnBheWluZyBmb3IgdGhlIHdyb25nIHRpZXIgYW5kIGRlZmVycmVkIHN3aXRjaGluZyBmcm9tIHNpbmdsZS1yaWRlIHRpY2tldHMgYWx0b2dldGhlci4nLFxuICAgICAgICBhbmFseXNpc05vdGU6ICdFeHBsYWlucyB0aGUgZGVjaXNpb24tcGFyYWx5c2lzIG1lY2hhbmlzbSBiZWhpbmQgdGhlIGRyb3AuJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjNV9zNCcsXG4gICAgICAgIGluZGV4OiAzLFxuICAgICAgICByb2xlOiAnY29udHJhc3QnLFxuICAgICAgICBmaXhlZExhYmVsOiAnUVVBTElGWSBBIENMQUlNJyxcbiAgICAgICAgaXNUYXJnZXQ6IHRydWUsXG4gICAgICAgIGNvcnJlY3RDaGlwSWQ6ICdxdWFsaWZ5X2NsYWltJyxcbiAgICAgICAgdGV4dDogJ1N0aWxsLCB0aGlzIGZyaWN0aW9uIHByaW1hcmlseSBhZmZlY3RlZCBpbmZyZXF1ZW50IHRyYXZlbGVyczsgZGFpbHkgY29tbXV0ZXJzIHdobyBhbHJlYWR5IHVuZGVyc3Rvb2Qgem9uZSBib3VuZGFyaWVzIGNvbnRpbnVlZCB0byBiZW5lZml0IGZyb20gdGFpbG9yZWQgZGlzY291bnRzLicsXG4gICAgICAgIGhpbnRzOiB7XG4gICAgICAgICAgY2l0ZV9jb3VudGVyZXhhbXBsZTpcbiAgICAgICAgICAgICdSYXRoZXIgdGhhbiByZWZ1dGluZyBTZW50ZW5jZSAzXHUyMDE5cyBmaW5kaW5nIGVudGlyZWx5LCBsb29rIGF0IGhvdyBcInByaW1hcmlseSBhZmZlY3RlZCBpbmZyZXF1ZW50IHRyYXZlbGVyc1wiIGRyYXdzIGEgYm91bmRhcnkgYXJvdW5kIHdobyBleHBlcmllbmNlZCB0aGUgZnJpY3Rpb24uJyxcbiAgICAgICAgICBwcm92aWRlX2V2aWRlbmNlOlxuICAgICAgICAgICAgJ05vIG5ldyBzdGF0aXN0aWNhbCBzdHVkeSBvciBtZWFzdXJlbWVudCBpcyBjaXRlZCBoZXJlOyBpbnN0ZWFkLCBpdCBsaW1pdHMgdGhlIHNjb3BlIG9mIHRoZSBwcmlvciBjb25jbHVzaW9uLicsXG4gICAgICAgICAgZXhwbGFpbl9tZWNoYW5pc206XG4gICAgICAgICAgICAnU2VudGVuY2UgMyBhbHJlYWR5IGV4cGxhaW5lZCB0aGUgY2F1c2UgKGZlYXIgb2Ygb3ZlcnBheWluZykuIFNlbnRlbmNlIDQgbmFycm93cyB3aGljaCBjb21tdXRlciBncm91cCB0aGF0IGNhdXNlIGFwcGxpZXMgdG8uJ1xuICAgICAgICB9LFxuICAgICAgICBkZWZhdWx0SGludDpcbiAgICAgICAgICAnTG9vayBhdCB0aGUgd29yZCBcInByaW1hcmlseVwiIGFuZCB0aGUgY29udHJhc3QgYmV0d2VlbiBpbmZyZXF1ZW50IHRyYXZlbGVycyBhbmQgZGFpbHkgY29tbXV0ZXJzXHUyMDE0dGhpcyBsaW5lIG5hcnJvd3MgdGhlIHNjb3BlIG9mIHRoZSBwcmlvciBjbGFpbS4nLFxuICAgICAgICBhbmFseXNpc05vdGU6ICdRdWFsaWZpZXMgdGhlIGRlY2lzaW9uLWZyaWN0aW9uIGZpbmRpbmcgYnkgZGlzdGluZ3Vpc2hpbmcgb2NjYXNpb25hbCByaWRlcnMgZnJvbSBkYWlseSBjb21tdXRlcnMuJ1xuICAgICAgfVxuICAgIF1cbiAgfSxcbiAge1xuICAgIGlkOiAnY2lyY3VpdF8wNl9kZW5kcm9jaHJvbm9sb2d5JyxcbiAgICBjb2RlOiAnQ0lSQ1VJVC0wNicsXG4gICAgdGl0bGU6ICdUcmVlIFJpbmdzICYgVm9sY2FuaWMgV2ludGVycycsXG4gICAgZG9tYWluOiAnUEFMRU9DTElNQVRPTE9HWScsXG4gICAgZGlmZmljdWx0eTogJ0VYUEVSVCcsXG4gICAgdHJheUNoaXBJZHM6IFtcbiAgICAgICdwcm92aWRlX2V2aWRlbmNlJyxcbiAgICAgICdyZXNvbHZlX29iamVjdGlvbicsXG4gICAgICAnaW50cm9kdWNlX3B1enpsZScsXG4gICAgICAncGl2b3RfcGVyc3BlY3RpdmUnXG4gICAgXSxcbiAgICBvdmVyYWxsQmx1ZXByaW50OlxuICAgICAgJ0ZyYW1lcyBhIHBhbGVvY2xpbWF0ZSBoeXBvdGhlc2lzLCBiYWNrcyBpdCB3aXRoIHBoeXNpY2FsIGV2aWRlbmNlLCBub3RlcyBhIG1ldGhvZG9sb2dpY2FsIG9iamVjdGlvbiwgYW5kIHJlc29sdmVzIHRoYXQgb2JqZWN0aW9uIHRocm91Z2ggbXVsdGktcHJveHkgY3Jvc3MtY2hlY2tpbmcuJyxcbiAgICBzZW50ZW5jZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjNl9zMScsXG4gICAgICAgIGluZGV4OiAwLFxuICAgICAgICByb2xlOiAnc2V0dXAnLFxuICAgICAgICBmaXhlZExhYmVsOiAnSFlQT1RIRVNJUycsXG4gICAgICAgIHRleHQ6ICdQYWxlb2NsaW1hdG9sb2dpc3RzIGhhdmUgcHJvcG9zZWQgdGhhdCBhIGNsdXN0ZXIgb2YgdHJvcGljYWwgdm9sY2FuaWMgZXJ1cHRpb25zIGluIHRoZSAxNDUwcyB0cmlnZ2VyZWQgYW4gYWJydXB0IGRlY2FkZS1sb25nIGNvb2xpbmcgcHVsc2UgYWNyb3NzIHRoZSBOb3J0aGVybiBIZW1pc3BoZXJlLicsXG4gICAgICAgIGFuYWx5c2lzTm90ZTogJ1N0YXRlcyB0aGUgaHlwb3RoZXNpcyBsaW5raW5nIDE0NTBzIHZvbGNhbmljIGVydXB0aW9ucyB0byByYXBpZCBjb29saW5nLidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzZfczInLFxuICAgICAgICBpbmRleDogMSxcbiAgICAgICAgcm9sZTogJ3Jlc29sdXRpb24nLFxuICAgICAgICBmaXhlZExhYmVsOiAnU1VQUE9SVElORyBFVklERU5DRScsXG4gICAgICAgIGlzVGFyZ2V0OiB0cnVlLFxuICAgICAgICBjb3JyZWN0Q2hpcElkOiAncHJvdmlkZV9ldmlkZW5jZScsXG4gICAgICAgIHRleHQ6ICdTdWJmb3NzaWwgYnJpc3RsZWNvbmUgcGluZXMgZnJvbSBOZXZhZGEgYW5kIG9hayB0aW1iZXJzIGZyb20gbm9ydGhlcm4gRXVyb3BlIGJvdGggZGlzcGxheSBhYm5vcm1hbGx5IG5hcnJvdyBncm93dGggcmluZ3MgYW5kIGZyb3N0LWRhbWFnZWQgY2VsbHMgZGF0ZWQgcHJlY2lzZWx5IHRvIDE0NTMuJyxcbiAgICAgICAgaGludHM6IHtcbiAgICAgICAgICBpbnRyb2R1Y2VfcHV6emxlOlxuICAgICAgICAgICAgJ0RvZXMgMTQ1MyBmcm9zdCBkYW1hZ2UgY3JlYXRlIGEgbXlzdGVyeSBhZ2FpbnN0IFNlbnRlbmNlIDEsIG9yIGRvZXMgaXQgY29uZmlybSBTZW50ZW5jZSAxXHUyMDE5cyBjb29saW5nIGh5cG90aGVzaXM/JyxcbiAgICAgICAgICByZXNvbHZlX29iamVjdGlvbjpcbiAgICAgICAgICAgICdObyBjcml0aWNpc20gaGFzIGJlZW4gaW50cm9kdWNlZCB5ZXRcdTIwMTRTZW50ZW5jZSAzIGlzIHdoZXJlIHRoZSBtZXRob2RvbG9naWNhbCBkb3VidCBhcHBlYXJzLicsXG4gICAgICAgICAgcGl2b3RfcGVyc3BlY3RpdmU6XG4gICAgICAgICAgICAnVGhpcyBzZW50ZW5jZSBzdGF5cyBmaXJtbHkgd2l0aGluIFNlbnRlbmNlIDFcdTIwMTlzIGh5cG90aGVzaXMsIHN1cHBseWluZyBwaHlzaWNhbCBwcm9vZiBmcm9tIHR3byBjb250aW5lbnRzLidcbiAgICAgICAgfSxcbiAgICAgICAgZGVmYXVsdEhpbnQ6XG4gICAgICAgICAgJ0NvbXBhcmUgU2VudGVuY2UgMSAoMTQ1MHMgY29vbGluZyBwdWxzZSkgd2l0aCB0aGlzIGxpbmUgKG5hcnJvdyByaW5ncyBhbmQgZnJvc3QtZGFtYWdlZCBjZWxscyBpbiAxNDUzKS4gSXQgZGVsaXZlcnMgZGlyZWN0IHBoeXNpY2FsIGV2aWRlbmNlLicsXG4gICAgICAgIGFuYWx5c2lzTm90ZTogJ1N1cHBsaWVzIGNyb3NzLWNvbnRpbmVudGFsIHRyZWUtcmluZyBldmlkZW5jZSBjb3Jyb2JvcmF0aW5nIHRoZSAxNDUwcyBjb29saW5nIHB1bHNlLidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzZfczMnLFxuICAgICAgICBpbmRleDogMixcbiAgICAgICAgcm9sZTogJ2NvbnRyYXN0JyxcbiAgICAgICAgZml4ZWRMYWJlbDogJ01FVEhPRE9MT0dJQ0FMIENSSVRJUVVFJyxcbiAgICAgICAgdGV4dDogJ0NyaXRpY3MgaW5pdGlhbGx5IGNhdXRpb25lZCB0aGF0IG5hcnJvdyByaW5ncyBjb3VsZCByZWZsZWN0IHJlZ2lvbmFsIGRyb3VnaHRzIHJhdGhlciB0aGFuIGhlbWlzcGhlcmUtd2lkZSB2b2xjYW5pYyBkaW1taW5nLicsXG4gICAgICAgIGFuYWx5c2lzTm90ZTogJ1JhaXNlcyBhIG1ldGhvZG9sb2dpY2FsIG9iamVjdGlvbiBhYm91dCBhbHRlcm5hdGl2ZSBjYXVzZXMgb2YgbmFycm93IHJpbmdzLidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzZfczQnLFxuICAgICAgICBpbmRleDogMyxcbiAgICAgICAgcm9sZTogJ3Jlc29sdXRpb24nLFxuICAgICAgICBmaXhlZExhYmVsOiAnUkVTT0xWRSBBTiBPQkpFQ1RJT04nLFxuICAgICAgICBpc1RhcmdldDogdHJ1ZSxcbiAgICAgICAgY29ycmVjdENoaXBJZDogJ3Jlc29sdmVfb2JqZWN0aW9uJyxcbiAgICAgICAgdGV4dDogJ1N5bmNocm9uaXplZCBzdWxmYXRlIHNwaWtlcyBpbiBHcmVlbmxhbmQgYW5kIEFudGFyY3RpYyBpY2UgY29yZXMgZnJvbSB0aGUgZXhhY3Qgc2FtZSB5ZWFyIHJ1bGVkIG91dCBsb2NhbCBkcm91Z2h0LCBzZWFsaW5nIHRoZSB2b2xjYW5pYyBsaW5rLicsXG4gICAgICAgIGhpbnRzOiB7XG4gICAgICAgICAgcHJvdmlkZV9ldmlkZW5jZTpcbiAgICAgICAgICAgICdDbG9zZSEgSWNlIGNvcmVzIGFyZSBkYXRhLCBidXQgbG9vayBjbG9zZWx5IGF0IFNlbnRlbmNlIDMgKFwiQ3JpdGljcyBjYXV0aW9uZWQuLi4gcmVnaW9uYWwgZHJvdWdodHNcIikgYW5kIFwicnVsZWQgb3V0IGxvY2FsIGRyb3VnaHRcIiBoZXJlXHUyMDE0aXRzIGV4YWN0IHJoZXRvcmljYWwgam9iIGlzIHRvIGFuc3dlciB0aGF0IG9iamVjdGlvbi4nLFxuICAgICAgICAgIGludHJvZHVjZV9wdXp6bGU6XG4gICAgICAgICAgICAnVGhpcyBsaW5lIGNsb3NlcyB0aGUgZGViYXRlIChcInNlYWxpbmcgdGhlIHZvbGNhbmljIGxpbmtcIikgcmF0aGVyIHRoYW4gb3BlbmluZyBhIG5ldyBteXN0ZXJ5LicsXG4gICAgICAgICAgcGl2b3RfcGVyc3BlY3RpdmU6XG4gICAgICAgICAgICAnSW5zdGVhZCBvZiBzd2l0Y2hpbmcgdGhlb3JpZXMsIHRoaXMgc2VudGVuY2UgZGVmZW5kcyB0aGUgb3JpZ2luYWwgdm9sY2FuaWMgaHlwb3RoZXNpcyBhZ2FpbnN0IFNlbnRlbmNlIDNcdTIwMTlzIGNyaXRpcXVlLidcbiAgICAgICAgfSxcbiAgICAgICAgZGVmYXVsdEhpbnQ6XG4gICAgICAgICAgJ0xvb2sgYXQgU2VudGVuY2UgMyAoXCJDcml0aWNzIGNhdXRpb25lZC4uLiByZWdpb25hbCBkcm91Z2h0c1wiKSBhbmQgdGhpcyBsaW5lIChcInJ1bGVkIG91dCBsb2NhbCBkcm91Z2h0XCIpLiBJdCBkaXJlY3RseSBkaXNwb3NlcyBvZiB0aGUgY3JpdGljc1x1MjAxOSBjb25jZXJuLicsXG4gICAgICAgIGFuYWx5c2lzTm90ZTogJ1Jlc29sdmVzIHRoZSBkcm91Z2h0IG9iamVjdGlvbiB1c2luZyBiaXBvbGFyIGljZS1jb3JlIHN1bGZhdGUgcmVjb3Jkcy4nXG4gICAgICB9XG4gICAgXVxuICB9XG5dO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIFNvdW5kQ29udHJvbGxlciB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsb2FkaW5nUHJvbWlzZTogUHJvbWlzZTx2b2lkPiB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjI4LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdkaXNjb3Vyc2VfZmxvd19yb3V0ZXJfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NVxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmxvYWRpbmdQcm9taXNlKSB7XG4gICAgICB0aGlzLmxvYWRpbmdQcm9taXNlID0gdGhpcy5hdWRpb1xuICAgICAgICAubG9hZCh7XG4gICAgICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9ibHVlcHJpbnQubXAzJyxcbiAgICAgICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICAgICAgICBwaWNrdXA6ICdhc3NldHMvYXVkaW8vc2Z4X3BpY2t1cC53YXYnLFxuICAgICAgICAgIHNuYXA6ICdhc3NldHMvYXVkaW8vc2Z4X3NuYXAud2F2JyxcbiAgICAgICAgICBzcGFyazogJ2Fzc2V0cy9hdWRpby9zZnhfc3Bhcmsud2F2JyxcbiAgICAgICAgICBsb2NraW46ICdhc3NldHMvYXVkaW8vc2Z4X2xvY2tpbi53YXYnXG4gICAgICAgIH0pXG4gICAgICAgIC50aGVuKCgpID0+IHtcbiAgICAgICAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgICAgICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgICAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjI4LCBmYWRlTXM6IDkwMCB9KTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pXG4gICAgICAgIC5jYXRjaCgoKSA9PiB7XG4gICAgICAgICAgLy8gQXVkaW8gbG9hZCBmYWlsdXJlcyBzaG91bGQgbmV2ZXIgYmxvY2sgZ2FtZXBsYXlcbiAgICAgICAgfSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmxvYWRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4yOCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlDbGljaygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycsIHsgdm9sdW1lOiAwLjU1LCBqaXR0ZXI6IDAuMDQgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVBpY2t1cCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdwaWNrdXAnLCB7IHZvbHVtZTogMC42LCBqaXR0ZXI6IDAuMDUgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVNuYXAoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc25hcCcsIHsgdm9sdW1lOiAwLjcyLCBqaXR0ZXI6IDAuMDMgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVNwYXJrKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NwYXJrJywgeyB2b2x1bWU6IDAuNywgaml0dGVyOiAwLjA2IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlMb2NrSW4oKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnbG9ja2luJywgeyB2b2x1bWU6IDAuOCB9KTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IEJsdWVwcmludENhbnZhc1JlbmRlcmVyIH0gZnJvbSAnLi9jYW52YXNSZW5kZXJlcic7XG5pbXBvcnQgeyBGVU5DVElPTl9DSElQUywgUEFTU0FHRV9DSVJDVUlUUyB9IGZyb20gJy4vcGFzc2FnZXMnO1xuaW1wb3J0IHsgU291bmRDb250cm9sbGVyIH0gZnJvbSAnLi9zb3VuZCc7XG5pbXBvcnQge1xuICBHYW1lSGFuZGxlLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgTm9kZUFuY2hvcixcbiAgUGFzc2FnZUNpcmN1aXQsXG4gIFNhdmVkUHJvZ3Jlc3MsXG4gIFNjcmVlbk1vZGUsXG4gIFNlbnRlbmNlTm9kZURhdGFcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZWRQcm9ncmVzcyA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgYmVzdFNjb3JlOiAwLFxuICBiZXN0QWNjdXJhY3k6IDAsXG4gIGJlc3RTdHJlYWs6IDAsXG4gIGNvbXBsZXRlZElkczogW11cbn07XG5cbmNsYXNzIERpc2NvdXJzZUZsb3dSb3V0ZXJHYW1lIHtcbiAgcHJpdmF0ZSByZW5kZXJlcjogQmx1ZXByaW50Q2FudmFzUmVuZGVyZXI7XG4gIHByaXZhdGUgc291bmQ6IFNvdW5kQ29udHJvbGxlcjtcblxuICAvLyBET00gcmVmZXJlbmNlc1xuICBwcml2YXRlIGdhbWVTaGVsbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1tYXJ5T3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZmluYWxPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjaXJjdWl0R3JpZDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2hpcExpc3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGRyYWdHaG9zdDogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBodWRMZXZlbENvZGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZERvbWFpbjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkU29ja2V0UHJvZ3Jlc3M6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFRpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTY29yZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkQWNjdXJhY3k6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFN0cmVhazogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgdHJheU1vZGVIaW50OiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGRpYWdub3N0aWNCb3g6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGRpYWdub3N0aWNUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZGlhZ25vc3RpY1N0YXR1czogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZGlhZ25vc3RpY1RleHQ6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgdGl0bGVCZXN0UmVjb3JkOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1tYXJ5Q29kZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3VtbWFyeVRpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1tYXJ5VGhlc2lzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1tYXJ5Rmxvd1N0ZXBzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5OZXh0Q2lyY3VpdDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBmaW5hbFJhbms6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZpbmFsU2NvcmU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZpbmFsQWNjdXJhY3k6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZpbmFsU3RyZWFrOiBIVE1MRWxlbWVudDtcblxuICAvLyBHYW1lIHN0YXRlXG4gIHByaXZhdGUgc3ViU2NyZWVuOiBTY3JlZW5Nb2RlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsZXZlbEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgbGl2ZXMgPSAzO1xuICBwcml2YXRlIHN0cmVhayA9IDA7XG4gIHByaXZhdGUgbWF4U3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBhdHRlbXB0cyA9IDA7XG4gIHByaXZhdGUgY29ycmVjdFBsYWNlbWVudHMgPSAwO1xuICBwcml2YXRlIHNvbHZlZFNlbnRlbmNlSWRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgbG9ja0luUGVuZGluZ1RpbWVvdXQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNhdmVkUHJvZ3Jlc3M6IFNhdmVkUHJvZ3Jlc3MgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcblxuICAvLyBEcmFnZ2luZyBzdGF0ZVxuICBwcml2YXRlIGRyYWdnaW5nQ2hpcElkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRYID0gMDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRZID0gMDtcbiAgcHJpdmF0ZSBkcmFnTW92ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwb2ludGVyWCA9IDY0MDtcbiAgcHJpdmF0ZSBwb2ludGVyWSA9IDM2MDtcblxuICAvLyBMb29wIHRpbWluZ1xuICBwcml2YXRlIGxhc3RGcmFtZVRpbWUgPSAwO1xuICBwcml2YXRlIHJhZklkID0gMDtcbiAgcHJpdmF0ZSBnYW1lcGFkUHJldkJ1dHRvbnM6IGJvb2xlYW5bXSA9IFtdO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIGNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdibHVlcHJpbnQtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgdGhpcy5yZW5kZXJlciA9IG5ldyBCbHVlcHJpbnRDYW52YXNSZW5kZXJlcihjYW52YXMpO1xuICAgIHRoaXMuc291bmQgPSBuZXcgU291bmRDb250cm9sbGVyKCk7XG5cbiAgICB0aGlzLmdhbWVTaGVsbCA9IHRoaXMubXVzdEdldCgnZ2FtZS1zaGVsbCcpO1xuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gdGhpcy5tdXN0R2V0KCd0aXRsZS1vdmVybGF5Jyk7XG4gICAgdGhpcy5zdW1tYXJ5T3ZlcmxheSA9IHRoaXMubXVzdEdldCgnc3VtbWFyeS1vdmVybGF5Jyk7XG4gICAgdGhpcy5maW5hbE92ZXJsYXkgPSB0aGlzLm11c3RHZXQoJ2ZpbmFsLW92ZXJsYXknKTtcbiAgICB0aGlzLmNpcmN1aXRHcmlkID0gdGhpcy5tdXN0R2V0KCdjaXJjdWl0LWdyaWQnKTtcbiAgICB0aGlzLmNoaXBMaXN0ID0gdGhpcy5tdXN0R2V0KCdjaGlwLWxpc3QnKTtcbiAgICB0aGlzLmRyYWdHaG9zdCA9IHRoaXMubXVzdEdldCgnZHJhZy1naG9zdCcpO1xuXG4gICAgdGhpcy5odWRMZXZlbENvZGUgPSB0aGlzLm11c3RHZXQoJ2h1ZC1sZXZlbC1jb2RlJyk7XG4gICAgdGhpcy5odWREb21haW4gPSB0aGlzLm11c3RHZXQoJ2h1ZC1kb21haW4nKTtcbiAgICB0aGlzLmh1ZFNvY2tldFByb2dyZXNzID0gdGhpcy5tdXN0R2V0KCdodWQtc29ja2V0LXByb2dyZXNzJyk7XG4gICAgdGhpcy5odWRUaXRsZSA9IHRoaXMubXVzdEdldCgnaHVkLXRpdGxlJyk7XG4gICAgdGhpcy5odWRTY29yZSA9IHRoaXMubXVzdEdldCgnaHVkLXNjb3JlJyk7XG4gICAgdGhpcy5odWRBY2N1cmFjeSA9IHRoaXMubXVzdEdldCgnaHVkLWFjY3VyYWN5Jyk7XG4gICAgdGhpcy5odWRTdHJlYWsgPSB0aGlzLm11c3RHZXQoJ2h1ZC1zdHJlYWsnKTtcbiAgICB0aGlzLmJ0bk11dGUgPSB0aGlzLm11c3RHZXQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy50cmF5TW9kZUhpbnQgPSB0aGlzLm11c3RHZXQoJ3RyYXktbW9kZS1oaW50Jyk7XG5cbiAgICB0aGlzLmRpYWdub3N0aWNCb3ggPSB0aGlzLm11c3RHZXQoJ2RpYWdub3N0aWMtYm94Jyk7XG4gICAgdGhpcy5kaWFnbm9zdGljVGl0bGUgPSB0aGlzLm11c3RHZXQoJ2RpYWdub3N0aWMtdGl0bGUnKTtcbiAgICB0aGlzLmRpYWdub3N0aWNTdGF0dXMgPSB0aGlzLm11c3RHZXQoJ2RpYWdub3N0aWMtc3RhdHVzJyk7XG4gICAgdGhpcy5kaWFnbm9zdGljVGV4dCA9IHRoaXMubXVzdEdldCgnZGlhZ25vc3RpYy10ZXh0Jyk7XG5cbiAgICB0aGlzLnRpdGxlQmVzdFJlY29yZCA9IHRoaXMubXVzdEdldCgndGl0bGUtYmVzdC1yZWNvcmQnKTtcbiAgICB0aGlzLnN1bW1hcnlDb2RlID0gdGhpcy5tdXN0R2V0KCdzdW1tYXJ5LWNvZGUnKTtcbiAgICB0aGlzLnN1bW1hcnlUaXRsZSA9IHRoaXMubXVzdEdldCgnc3VtbWFyeS10aXRsZScpO1xuICAgIHRoaXMuc3VtbWFyeVRoZXNpcyA9IHRoaXMubXVzdEdldCgnc3VtbWFyeS10aGVzaXMnKTtcbiAgICB0aGlzLnN1bW1hcnlGbG93U3RlcHMgPSB0aGlzLm11c3RHZXQoJ3N1bW1hcnktZmxvdy1zdGVwcycpO1xuICAgIHRoaXMuYnRuTmV4dENpcmN1aXQgPSB0aGlzLm11c3RHZXQoJ2J0bi1uZXh0LWNpcmN1aXQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuZmluYWxSYW5rID0gdGhpcy5tdXN0R2V0KCdmaW5hbC1yYW5rJyk7XG4gICAgdGhpcy5maW5hbFNjb3JlID0gdGhpcy5tdXN0R2V0KCdmaW5hbC1zY29yZScpO1xuICAgIHRoaXMuZmluYWxBY2N1cmFjeSA9IHRoaXMubXVzdEdldCgnZmluYWwtYWNjdXJhY3knKTtcbiAgICB0aGlzLmZpbmFsU3RyZWFrID0gdGhpcy5tdXN0R2V0KCdmaW5hbC1zdHJlYWsnKTtcblxuICAgIHRoaXMudXBkYXRlRGV2aWNlQ29weSgpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMuaHlkcmF0ZVN0b3JhZ2UoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG4gICAgdGhpcy5zeW5jTXV0ZUJ1dHRvbigpO1xuXG4gICAgdGhpcy5sYXN0RnJhbWVUaW1lID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aGlzLmxvb3ApO1xuICB9XG5cbiAgcHJpdmF0ZSBtdXN0R2V0KGlkOiBzdHJpbmcpOiBIVE1MRWxlbWVudCB7XG4gICAgY29uc3QgZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChpZCk7XG4gICAgaWYgKCFlbCkgdGhyb3cgbmV3IEVycm9yKGBNaXNzaW5nIHJlcXVpcmVkIERPTSBlbGVtZW50ICMke2lkfWApO1xuICAgIHJldHVybiBlbDtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRGV2aWNlQ29weSgpOiB2b2lkIHtcbiAgICBjb25zdCBpc0NvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcyA/PyBmYWxzZTtcbiAgICB0aGlzLnRyYXlNb2RlSGludC50ZXh0Q29udGVudCA9IGlzQ29hcnNlID8gJ1RBUCBPUiBEUkFHJyA6ICdDTElDSyAvIERSQUcgLyAxLTQnO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBoeWRyYXRlU3RvcmFnZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgbG9hZGVkID0gYXdhaXQgbG9hZFN0YXRlPFNhdmVkUHJvZ3Jlc3M+KCdkaXNjb3Vyc2VfZmxvd19zYXZlJywgREVGQVVMVF9TQVZFKTtcbiAgICAgIGlmIChsb2FkZWQgJiYgdHlwZW9mIGxvYWRlZCA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgdGhpcy5zYXZlZFByb2dyZXNzID0ge1xuICAgICAgICAgIC4uLnN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpLFxuICAgICAgICAgIC4uLmxvYWRlZCxcbiAgICAgICAgICBiZXN0U2NvcmU6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQuYmVzdFNjb3JlKSA/IGxvYWRlZC5iZXN0U2NvcmUgOiAwLFxuICAgICAgICAgIGJlc3RBY2N1cmFjeTogTnVtYmVyLmlzRmluaXRlKGxvYWRlZC5iZXN0QWNjdXJhY3kpID8gbG9hZGVkLmJlc3RBY2N1cmFjeSA6IDAsXG4gICAgICAgICAgYmVzdFN0cmVhazogTnVtYmVyLmlzRmluaXRlKGxvYWRlZC5iZXN0U3RyZWFrKSA/IGxvYWRlZC5iZXN0U3RyZWFrIDogMCxcbiAgICAgICAgICBjb21wbGV0ZWRJZHM6IEFycmF5LmlzQXJyYXkobG9hZGVkLmNvbXBsZXRlZElkcykgPyBsb2FkZWQuY29tcGxldGVkSWRzIDogW11cbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICAgIHRoaXMucmVmcmVzaFRpdGxlQmVzdFJlY29yZCgpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbGJhY2sgc2FmZWx5IHRvIGRlZmF1bHRzXG4gICAgfVxuXG4gICAgcmVnaXN0ZXJBdXRvU2F2ZShcbiAgICAgICgpID0+ICh7XG4gICAgICAgIGRpc2NvdXJzZV9mbG93X3NhdmU6IHRoaXMuc2F2ZWRQcm9ncmVzc1xuICAgICAgfSksXG4gICAgICB7IGludGVydmFsTXM6IDEyMDAwIH1cbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBwZXJzaXN0UHJvZ3Jlc3MoKTogdm9pZCB7XG4gICAgY29uc3QgYWNjID0gdGhpcy5nZXRBY2N1cmFjeSgpO1xuICAgIHRoaXMuc2F2ZWRQcm9ncmVzcy5iZXN0U2NvcmUgPSBNYXRoLm1heCh0aGlzLnNhdmVkUHJvZ3Jlc3MuYmVzdFNjb3JlLCB0aGlzLnNjb3JlKTtcbiAgICB0aGlzLnNhdmVkUHJvZ3Jlc3MuYmVzdEFjY3VyYWN5ID0gTWF0aC5tYXgodGhpcy5zYXZlZFByb2dyZXNzLmJlc3RBY2N1cmFjeSwgYWNjKTtcbiAgICB0aGlzLnNhdmVkUHJvZ3Jlc3MuYmVzdFN0cmVhayA9IE1hdGgubWF4KHRoaXMuc2F2ZWRQcm9ncmVzcy5iZXN0U3RyZWFrLCB0aGlzLm1heFN0cmVhayk7XG4gICAgdm9pZCBzYXZlU3RhdGUoJ2Rpc2NvdXJzZV9mbG93X3NhdmUnLCB0aGlzLnNhdmVkUHJvZ3Jlc3MpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoVGl0bGVCZXN0UmVjb3JkKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNhdmVkUHJvZ3Jlc3MuYmVzdFNjb3JlID4gMCkge1xuICAgICAgdGhpcy50aXRsZUJlc3RSZWNvcmQudGV4dENvbnRlbnQgPSBgQmVzdCBTY29yZTogJHt0aGlzLnNhdmVkUHJvZ3Jlc3MuYmVzdFNjb3JlfSBcdTAwQjcgQmVzdCBBY2N1cmFjeTogJHt0aGlzLnNhdmVkUHJvZ3Jlc3MuYmVzdEFjY3VyYWN5fSUgXHUwMEI3IEJlc3QgU3RyZWFrOiAke3RoaXMuc2F2ZWRQcm9ncmVzcy5iZXN0U3RyZWFrfWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudGl0bGVCZXN0UmVjb3JkLnRleHRDb250ZW50ID0gJzYgU0FUL0FDVCBQYXNzYWdlIENpcmN1aXRzIFx1MDBCNyBEcmFnIG9yIFRhcCBDaGlwcyB0byBSb3V0ZSc7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIGNvbnN0IGJ0blN0YXJ0ID0gdGhpcy5tdXN0R2V0KCdidG4tc3RhcnQnKTtcbiAgICBidG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5OZXh0Q2lyY3VpdC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLm5leHRMZXZlbCgpO1xuICAgIH0pO1xuXG4gICAgY29uc3QgYnRuUmVwbGF5ID0gdGhpcy5tdXN0R2V0KCdidG4tcmVwbGF5Jyk7XG4gICAgYnRuUmVwbGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMucmVzdGFydCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zb3VuZC50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnN5bmNNdXRlQnV0dG9uKCk7XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgKCkgPT4ge1xuICAgICAgdGhpcy5yZW5kZXJlci5yZXNpemUoKTtcbiAgICAgIHRoaXMubWVhc3VyZU5vZGVBbmNob3JzKCk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBib2FyZFdyYXAgPSBkb2N1bWVudC5xdWVyeVNlbGVjdG9yKCcuY2lyY3VpdC1ib2FyZC13cmFwJyk7XG4gICAgYm9hcmRXcmFwPy5hZGRFdmVudExpc3RlbmVyKCdzY3JvbGwnLCAoKSA9PiB0aGlzLm1lYXN1cmVOb2RlQW5jaG9ycygpLCB7IHBhc3NpdmU6IHRydWUgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCB0aGlzLm9uUG9pbnRlck1vdmUpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCB0aGlzLm9uUG9pbnRlclVwKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsIHRoaXMub25Qb2ludGVyVXApO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZTogS2V5Ym9hcmRFdmVudCkgPT4ge1xuICAgICAgaWYgKGUua2V5ID09PSAnbScgfHwgZS5rZXkgPT09ICdNJykge1xuICAgICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuc291bmQudG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLnN5bmNNdXRlQnV0dG9uKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuc3ViU2NyZWVuID09PSAndGl0bGUnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5zdWJTY3JlZW4gPT09ICdzdW1tYXJ5JyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLm5leHRMZXZlbCgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnN1YlNjcmVlbiA9PT0gJ2dhbWVvdmVyJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLnJlc3RhcnQoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5zdWJTY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5sb2NrSW5QZW5kaW5nVGltZW91dCkge1xuICAgICAgICBjb25zdCBpZHggPSBOdW1iZXIoZS5rZXkpIC0gMTtcbiAgICAgICAgY29uc3QgcGFzc2FnZSA9IHRoaXMuZ2V0Q3VycmVudFBhc3NhZ2UoKTtcbiAgICAgICAgaWYgKGlkeCA+PSAwICYmIGlkeCA8IHBhc3NhZ2UudHJheUNoaXBJZHMubGVuZ3RoKSB7XG4gICAgICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICAgIHRoaXMuc3VibWl0Q2hpcChwYXNzYWdlLnRyYXlDaGlwSWRzW2lkeF0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNNdXRlQnV0dG9uKCk6IHZvaWQge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5zb3VuZC5pc011dGVkKCk7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnTVVURUQnIDogJ1NGWCBPTic7XG4gICAgdGhpcy5idG5NdXRlLnNldEF0dHJpYnV0ZSgnYXJpYS1wcmVzc2VkJywgU3RyaW5nKG11dGVkKSk7XG4gIH1cblxuICBwcml2YXRlIGdldEN1cnJlbnRQYXNzYWdlKCk6IFBhc3NhZ2VDaXJjdWl0IHtcbiAgICByZXR1cm4gUEFTU0FHRV9DSVJDVUlUU1tNYXRoLm1pbih0aGlzLmxldmVsSW5kZXgsIFBBU1NBR0VfQ0lSQ1VJVFMubGVuZ3RoIC0gMSldO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRUYXJnZXRTZW50ZW5jZXMocGFzc2FnZTogUGFzc2FnZUNpcmN1aXQpOiBTZW50ZW5jZU5vZGVEYXRhW10ge1xuICAgIHJldHVybiBwYXNzYWdlLnNlbnRlbmNlcy5maWx0ZXIoKHMpID0+IHMuaXNUYXJnZXQpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRBY3RpdmVUYXJnZXRTZW50ZW5jZSgpOiBTZW50ZW5jZU5vZGVEYXRhIHwgbnVsbCB7XG4gICAgY29uc3QgdGFyZ2V0cyA9IHRoaXMuZ2V0VGFyZ2V0U2VudGVuY2VzKHRoaXMuZ2V0Q3VycmVudFBhc3NhZ2UoKSk7XG4gICAgcmV0dXJuIHRhcmdldHMuZmluZCgocykgPT4gIXRoaXMuc29sdmVkU2VudGVuY2VJZHMuaGFzKHMuaWQpKSA/PyBudWxsO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRBY2N1cmFjeSgpOiBudW1iZXIge1xuICAgIGlmICh0aGlzLmF0dGVtcHRzID09PSAwKSByZXR1cm4gMTAwO1xuICAgIHJldHVybiBNYXRoLnJvdW5kKCh0aGlzLmNvcnJlY3RQbGFjZW1lbnRzIC8gdGhpcy5hdHRlbXB0cykgKiAxMDApO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5sb2NrSW5QZW5kaW5nVGltZW91dCAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLmxvY2tJblBlbmRpbmdUaW1lb3V0KTtcbiAgICAgIHRoaXMubG9ja0luUGVuZGluZ1RpbWVvdXQgPSBudWxsO1xuICAgIH1cbiAgICB0aGlzLmxldmVsSW5kZXggPSAwO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSAzO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLm1heFN0cmVhayA9IDA7XG4gICAgdGhpcy5hdHRlbXB0cyA9IDA7XG4gICAgdGhpcy5jb3JyZWN0UGxhY2VtZW50cyA9IDA7XG4gICAgdGhpcy5zb2x2ZWRTZW50ZW5jZUlkcy5jbGVhcigpO1xuXG4gICAgdGhpcy5zdWJTY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zdW1tYXJ5T3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmZpbmFsT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmdhbWVTaGVsbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcblxuICAgIHRoaXMucmVuZGVyQ3VycmVudFBhc3NhZ2UoKTtcbiAgfVxuXG4gIHB1YmxpYyByZXN0YXJ0KCk6IHZvaWQge1xuICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gIH1cblxuICBwdWJsaWMgbmV4dExldmVsKCk6IHZvaWQge1xuICAgIHRoaXMuc3VtbWFyeU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgaWYgKHRoaXMubGV2ZWxJbmRleCArIDEgPj0gUEFTU0FHRV9DSVJDVUlUUy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuc2hvd0ZpbmFsUmVwb3J0KCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMubGV2ZWxJbmRleCArPSAxO1xuICAgIHRoaXMuc29sdmVkU2VudGVuY2VJZHMuY2xlYXIoKTtcbiAgICB0aGlzLnN1YlNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnJlbmRlckN1cnJlbnRQYXNzYWdlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckN1cnJlbnRQYXNzYWdlKCk6IHZvaWQge1xuICAgIGNvbnN0IHBhc3NhZ2UgPSB0aGlzLmdldEN1cnJlbnRQYXNzYWdlKCk7XG4gICAgY29uc3QgdGFyZ2V0cyA9IHRoaXMuZ2V0VGFyZ2V0U2VudGVuY2VzKHBhc3NhZ2UpO1xuICAgIGNvbnN0IGFjdGl2ZVRhcmdldCA9IHRoaXMuZ2V0QWN0aXZlVGFyZ2V0U2VudGVuY2UoKTtcbiAgICBjb25zdCBzb2x2ZWRDb3VudCA9IHRhcmdldHMuZmlsdGVyKCh0KSA9PiB0aGlzLnNvbHZlZFNlbnRlbmNlSWRzLmhhcyh0LmlkKSkubGVuZ3RoO1xuXG4gICAgdGhpcy5odWRMZXZlbENvZGUudGV4dENvbnRlbnQgPSBgQ0lSQ1VJVCAwJHt0aGlzLmxldmVsSW5kZXggKyAxfSAvIDAke1BBU1NBR0VfQ0lSQ1VJVFMubGVuZ3RofWA7XG4gICAgdGhpcy5odWREb21haW4udGV4dENvbnRlbnQgPSBwYXNzYWdlLmRvbWFpbjtcbiAgICB0aGlzLmh1ZFRpdGxlLnRleHRDb250ZW50ID0gcGFzc2FnZS50aXRsZTtcbiAgICB0aGlzLmh1ZFNvY2tldFByb2dyZXNzLnRleHRDb250ZW50ID0gYFNPQ0tFVCAke01hdGgubWluKHNvbHZlZENvdW50ICsgMSwgdGFyZ2V0cy5sZW5ndGgpfS8ke3RhcmdldHMubGVuZ3RofWA7XG4gICAgdGhpcy51cGRhdGVTdGF0c0h1ZCgpO1xuXG4gICAgLy8gUmVuZGVyIHNlbnRlbmNlIG5vZGVzXG4gICAgdGhpcy5jaXJjdWl0R3JpZC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IHMgb2YgcGFzc2FnZS5zZW50ZW5jZXMpIHtcbiAgICAgIGNvbnN0IGlzU29sdmVkID0gdGhpcy5zb2x2ZWRTZW50ZW5jZUlkcy5oYXMocy5pZCk7XG4gICAgICBjb25zdCBpc0FjdGl2ZSA9IGFjdGl2ZVRhcmdldD8uaWQgPT09IHMuaWQ7XG4gICAgICBjb25zdCBpc0xvY2tlZEZ1dHVyZVRhcmdldCA9IEJvb2xlYW4ocy5pc1RhcmdldCAmJiAhaXNTb2x2ZWQgJiYgIWlzQWN0aXZlKTtcbiAgICAgIGNvbnN0IGlzQmVmb3JlQWN0aXZlID0gYWN0aXZlVGFyZ2V0ICE9PSBudWxsICYmIHMuaW5kZXggPT09IGFjdGl2ZVRhcmdldC5pbmRleCAtIDE7XG4gICAgICBjb25zdCBpc0FmdGVyQWN0aXZlID0gYWN0aXZlVGFyZ2V0ICE9PSBudWxsICYmIHMuaW5kZXggPT09IGFjdGl2ZVRhcmdldC5pbmRleCArIDE7XG5cbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdhcnRpY2xlJyk7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9IGBzZW50ZW5jZS1ub2RlIHJvbGUtJHtzLnJvbGV9YDtcbiAgICAgIGNhcmQuZGF0YXNldC5zZW50ZW5jZUlkID0gcy5pZDtcbiAgICAgIGlmIChzLmlzVGFyZ2V0ICYmICFpc1NvbHZlZCkgY2FyZC5jbGFzc0xpc3QuYWRkKCd1bnNvbHZlZCcpO1xuICAgICAgaWYgKGlzQWN0aXZlKSBjYXJkLmNsYXNzTGlzdC5hZGQoJ2FjdGl2ZS10YXJnZXQnKTtcbiAgICAgIGlmIChpc0xvY2tlZEZ1dHVyZVRhcmdldCkgY2FyZC5jbGFzc0xpc3QuYWRkKCdsb2NrZWQtdGFyZ2V0Jyk7XG4gICAgICBpZiAoaXNCZWZvcmVBY3RpdmUgfHwgaXNBZnRlckFjdGl2ZSkgY2FyZC5jbGFzc0xpc3QuYWRkKCdjb250ZXh0LW5laWdoYm9yJyk7XG5cbiAgICAgIC8vIEhlYWRlciByb3dcbiAgICAgIGNvbnN0IGhlYWRlciA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgaGVhZGVyLmNsYXNzTmFtZSA9ICdub2RlLWhlYWRlcic7XG5cbiAgICAgIGNvbnN0IGlkeEdyb3VwID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBpZHhHcm91cC5jbGFzc05hbWUgPSAnbm9kZS1pbmRleC1ncm91cCc7XG5cbiAgICAgIGNvbnN0IG51bUJhZGdlID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgbnVtQmFkZ2UuY2xhc3NOYW1lID0gJ25vZGUtbnVtJztcbiAgICAgIG51bUJhZGdlLnRleHRDb250ZW50ID0gYFMke3MuaW5kZXggKyAxfWA7XG4gICAgICBpZHhHcm91cC5hcHBlbmRDaGlsZChudW1CYWRnZSk7XG5cbiAgICAgIGlmIChpc0JlZm9yZUFjdGl2ZSkge1xuICAgICAgICBjb25zdCBjdHggPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICAgIGN0eC5jbGFzc05hbWUgPSAnY29udGV4dC10YWcnO1xuICAgICAgICBjdHgudGV4dENvbnRlbnQgPSAnQkVGT1JFJztcbiAgICAgICAgaWR4R3JvdXAuYXBwZW5kQ2hpbGQoY3R4KTtcbiAgICAgIH0gZWxzZSBpZiAoaXNBZnRlckFjdGl2ZSkge1xuICAgICAgICBjb25zdCBjdHggPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICAgIGN0eC5jbGFzc05hbWUgPSAnY29udGV4dC10YWcnO1xuICAgICAgICBjdHgudGV4dENvbnRlbnQgPSAnQUZURVInO1xuICAgICAgICBpZHhHcm91cC5hcHBlbmRDaGlsZChjdHgpO1xuICAgICAgfSBlbHNlIGlmIChpc0FjdGl2ZSkge1xuICAgICAgICBjb25zdCBjdHggPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICAgIGN0eC5jbGFzc05hbWUgPSAnY29udGV4dC10YWcnO1xuICAgICAgICBjdHgudGV4dENvbnRlbnQgPSAnVEFSR0VUIExJTkUnO1xuICAgICAgICBpZHhHcm91cC5hcHBlbmRDaGlsZChjdHgpO1xuICAgICAgfVxuICAgICAgaGVhZGVyLmFwcGVuZENoaWxkKGlkeEdyb3VwKTtcblxuICAgICAgLy8gUm9sZSBiYWRnZSAoaGlkZGVuIHdoaWxlIHVuc29sdmVkIHRhcmdldClcbiAgICAgIGlmICghcy5pc1RhcmdldCB8fCBpc1NvbHZlZCkge1xuICAgICAgICBjb25zdCBiYWRnZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgICAgYmFkZ2UuY2xhc3NOYW1lID0gYHJvbGUtYmFkZ2UgJHtzLnJvbGV9YDtcbiAgICAgICAgYmFkZ2UudGV4dENvbnRlbnQgPSBzLmZpeGVkTGFiZWw7XG4gICAgICAgIGhlYWRlci5hcHBlbmRDaGlsZChiYWRnZSk7XG4gICAgICB9XG5cbiAgICAgIGNhcmQuYXBwZW5kQ2hpbGQoaGVhZGVyKTtcblxuICAgICAgLy8gU2VudGVuY2UgdGV4dFxuICAgICAgY29uc3QgcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3AnKTtcbiAgICAgIHAuY2xhc3NOYW1lID0gJ25vZGUtdGV4dCc7XG4gICAgICBwLnRleHRDb250ZW50ID0gcy50ZXh0O1xuICAgICAgY2FyZC5hcHBlbmRDaGlsZChwKTtcblxuICAgICAgLy8gU29ja2V0IHNsb3QgZm9yIHRhcmdldCBzZW50ZW5jZXNcbiAgICAgIGlmIChzLmlzVGFyZ2V0KSB7XG4gICAgICAgIGNvbnN0IHNsb3QgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgICAgc2xvdC5jbGFzc05hbWUgPSAnc29ja2V0LXNsb3QnO1xuICAgICAgICBpZiAoaXNTb2x2ZWQgJiYgcy5jb3JyZWN0Q2hpcElkKSB7XG4gICAgICAgICAgY29uc3QgY2hpcCA9IEZVTkNUSU9OX0NISVBTW3MuY29ycmVjdENoaXBJZF07XG4gICAgICAgICAgc2xvdC5jbGFzc0xpc3QuYWRkKGBzb2x2ZWQtJHtjaGlwLnJvbGV9YCk7XG4gICAgICAgICAgc2xvdC5pbm5lckhUTUwgPSBgPHNwYW4+TE9DS0VEOiAke2NoaXAubGFiZWwudG9VcHBlckNhc2UoKX08L3NwYW4+PHNwYW4+JHtjaGlwLnNob3J0Q29kZX08L3NwYW4+YDtcbiAgICAgICAgfSBlbHNlIGlmIChpc0FjdGl2ZSkge1xuICAgICAgICAgIHNsb3QuY2xhc3NMaXN0LmFkZCgncHVsc2UnKTtcbiAgICAgICAgICBzbG90LmlubmVySFRNTCA9IGA8c3Bhbj5PUEVOIFNPQ0tFVCBcdTAwQjcgRFJPUCBPUiBUQVAgQ0hJUDwvc3Bhbj48c3Bhbj5bID8gXTwvc3Bhbj5gO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNsb3QuaW5uZXJIVE1MID0gYDxzcGFuPlFVRVVFRCBTT0NLRVQgXHUwMEI3IFNPTFZFIFBSSU9SIE5PREU8L3NwYW4+PHNwYW4+TE9DS0VEPC9zcGFuPmA7XG4gICAgICAgIH1cbiAgICAgICAgY2FyZC5hcHBlbmRDaGlsZChzbG90KTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5jaXJjdWl0R3JpZC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9XG5cbiAgICAvLyBSZW5kZXIgZnVuY3Rpb24gY2hpcHMgdHJheVxuICAgIHRoaXMucmVuZGVyQ2hpcFRyYXkocGFzc2FnZSk7XG5cbiAgICAvLyBVcGRhdGUgZGlhZ25vc3RpYyBjb25zb2xlIHByb21wdFxuICAgIGlmIChhY3RpdmVUYXJnZXQpIHtcbiAgICAgIGNvbnN0IGJlZm9yZU51bSA9IGFjdGl2ZVRhcmdldC5pbmRleCA+IDAgPyBgUyR7YWN0aXZlVGFyZ2V0LmluZGV4fWAgOiBudWxsO1xuICAgICAgY29uc3QgYWZ0ZXJOdW0gPVxuICAgICAgICBhY3RpdmVUYXJnZXQuaW5kZXggKyAxIDwgcGFzc2FnZS5zZW50ZW5jZXMubGVuZ3RoID8gYFMke2FjdGl2ZVRhcmdldC5pbmRleCArIDJ9YCA6IG51bGw7XG4gICAgICBjb25zdCBuZWlnaGJvclN0ciA9IFtiZWZvcmVOdW0sIGFmdGVyTnVtXS5maWx0ZXIoQm9vbGVhbikuam9pbignIGFuZCAnKTtcbiAgICAgIHRoaXMuc2V0RGlhZ25vc3RpYyhcbiAgICAgICAgJ25ldXRyYWwnLFxuICAgICAgICAnU0NBTk5FUiBSRUFEWScsXG4gICAgICAgIGBJbnNwZWN0ICR7bmVpZ2hib3JTdHJ9IHRvIHRyYWNlIHdoYXQgdW5kZXJsaW5lZCBzZW50ZW5jZSBTJHthY3RpdmVUYXJnZXQuaW5kZXggKyAxfSBkb2VzIHN0cnVjdHVyYWxseS5gXG4gICAgICApO1xuICAgIH1cblxuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgoKSA9PiB0aGlzLm1lYXN1cmVOb2RlQW5jaG9ycygpKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQ2hpcFRyYXkocGFzc2FnZTogUGFzc2FnZUNpcmN1aXQpOiB2b2lkIHtcbiAgICBjb25zdCB1c2VkQ2hpcElkcyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICAgIGZvciAoY29uc3QgcyBvZiBwYXNzYWdlLnNlbnRlbmNlcykge1xuICAgICAgaWYgKHMuaXNUYXJnZXQgJiYgdGhpcy5zb2x2ZWRTZW50ZW5jZUlkcy5oYXMocy5pZCkgJiYgcy5jb3JyZWN0Q2hpcElkKSB7XG4gICAgICAgIHVzZWRDaGlwSWRzLmFkZChzLmNvcnJlY3RDaGlwSWQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuY2hpcExpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgcGFzc2FnZS50cmF5Q2hpcElkcy5mb3JFYWNoKChjaGlwSWQsIGkpID0+IHtcbiAgICAgIGNvbnN0IGNoaXAgPSBGVU5DVElPTl9DSElQU1tjaGlwSWRdO1xuICAgICAgaWYgKCFjaGlwKSByZXR1cm47XG5cbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSBgZnVuY3Rpb24tY2hpcCByb2xlLSR7Y2hpcC5yb2xlfWA7XG4gICAgICBidG4uZGF0YXNldC5jaGlwSWQgPSBjaGlwLmlkO1xuICAgICAgaWYgKHVzZWRDaGlwSWRzLmhhcyhjaGlwLmlkKSkge1xuICAgICAgICBidG4uY2xhc3NMaXN0LmFkZCgndXNlZCcpO1xuICAgICAgfVxuXG4gICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiY2hpcC10b3BcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImNoaXAtbGFiZWxcIj4ke2NoaXAubGFiZWx9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY2hpcC1jb2RlXCI+WyR7aSArIDF9XSAke2NoaXAuc2hvcnRDb2RlfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJjaGlwLWRlc2NcIj4ke2NoaXAuZGVzY3JpcHRpb259PC9kaXY+XG4gICAgICBgO1xuXG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4gdGhpcy5vbkNoaXBQb2ludGVyRG93bihlLCBjaGlwLmlkLCBidG4pKTtcbiAgICAgIHRoaXMuY2hpcExpc3QuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgb25DaGlwUG9pbnRlckRvd24oZTogUG9pbnRlckV2ZW50LCBjaGlwSWQ6IHN0cmluZywgY2hpcEVsOiBIVE1MRWxlbWVudCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN1YlNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMubG9ja0luUGVuZGluZ1RpbWVvdXQgIT09IG51bGwpIHJldHVybjtcbiAgICBpZiAoY2hpcEVsLmNsYXNzTGlzdC5jb250YWlucygndXNlZCcpKSByZXR1cm47XG5cbiAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5zb3VuZC5wbGF5UGlja3VwKCk7XG5cbiAgICB0aGlzLmRyYWdnaW5nQ2hpcElkID0gY2hpcElkO1xuICAgIHRoaXMuZHJhZ1N0YXJ0WCA9IGUuY2xpZW50WDtcbiAgICB0aGlzLmRyYWdTdGFydFkgPSBlLmNsaWVudFk7XG4gICAgdGhpcy5wb2ludGVyWCA9IGUuY2xpZW50WDtcbiAgICB0aGlzLnBvaW50ZXJZID0gZS5jbGllbnRZO1xuICAgIHRoaXMuZHJhZ01vdmVkID0gZmFsc2U7XG5cbiAgICBjb25zdCBjaGlwID0gRlVOQ1RJT05fQ0hJUFNbY2hpcElkXTtcbiAgICB0aGlzLmRyYWdHaG9zdC5jbGFzc05hbWUgPSBgZnVuY3Rpb24tY2hpcCByb2xlLSR7Y2hpcC5yb2xlfWA7XG4gICAgdGhpcy5kcmFnR2hvc3QuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cImNoaXAtdG9wXCI+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiY2hpcC1sYWJlbFwiPiR7Y2hpcC5sYWJlbH08L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiY2hpcC1jb2RlXCI+JHtjaGlwLnNob3J0Q29kZX08L3NwYW4+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSBvblBvaW50ZXJNb3ZlID0gKGU6IFBvaW50ZXJFdmVudCk6IHZvaWQgPT4ge1xuICAgIHRoaXMucG9pbnRlclggPSBlLmNsaWVudFg7XG4gICAgdGhpcy5wb2ludGVyWSA9IGUuY2xpZW50WTtcbiAgICBpZiAoIXRoaXMuZHJhZ2dpbmdDaGlwSWQpIHJldHVybjtcblxuICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGUuY2xpZW50WCAtIHRoaXMuZHJhZ1N0YXJ0WCwgZS5jbGllbnRZIC0gdGhpcy5kcmFnU3RhcnRZKTtcbiAgICBpZiAoZGlzdCA+IDcpIHtcbiAgICAgIHRoaXMuZHJhZ01vdmVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuZHJhZ0dob3N0LnN0eWxlLmRpc3BsYXkgPSAnZmxleCc7XG4gICAgICB0aGlzLmRyYWdHaG9zdC5zdHlsZS5sZWZ0ID0gYCR7ZS5jbGllbnRYfXB4YDtcbiAgICAgIHRoaXMuZHJhZ0dob3N0LnN0eWxlLnRvcCA9IGAke2UuY2xpZW50WX1weGA7XG5cbiAgICAgIGNvbnN0IGFjdGl2ZUNhcmQgPSB0aGlzLmdldEFjdGl2ZVRhcmdldENhcmRFbGVtZW50KCk7XG4gICAgICBsZXQgaG92ZXJpbmcgPSBmYWxzZTtcbiAgICAgIGlmIChhY3RpdmVDYXJkKSB7XG4gICAgICAgIGNvbnN0IHJlY3QgPSBhY3RpdmVDYXJkLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgICBob3ZlcmluZyA9XG4gICAgICAgICAgZS5jbGllbnRYID49IHJlY3QubGVmdCAtIDI0ICYmXG4gICAgICAgICAgZS5jbGllbnRYIDw9IHJlY3QucmlnaHQgKyAyNCAmJlxuICAgICAgICAgIGUuY2xpZW50WSA+PSByZWN0LnRvcCAtIDI0ICYmXG4gICAgICAgICAgZS5jbGllbnRZIDw9IHJlY3QuYm90dG9tICsgMjQ7XG4gICAgICAgIGFjdGl2ZUNhcmQuY2xhc3NMaXN0LnRvZ2dsZSgnZHJvcC1ob3ZlcicsIGhvdmVyaW5nKTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgY2hpcCA9IEZVTkNUSU9OX0NISVBTW3RoaXMuZHJhZ2dpbmdDaGlwSWRdO1xuICAgICAgdGhpcy5yZW5kZXJlci5zZXREcmFnUHJldmlldyh7XG4gICAgICAgIGZyb21YOiB0aGlzLmRyYWdTdGFydFgsXG4gICAgICAgIGZyb21ZOiB0aGlzLmRyYWdTdGFydFksXG4gICAgICAgIHRvWDogZS5jbGllbnRYLFxuICAgICAgICB0b1k6IGUuY2xpZW50WSxcbiAgICAgICAgcm9sZTogY2hpcC5yb2xlLFxuICAgICAgICBob3ZlcmluZ1NvY2tldDogaG92ZXJpbmdcbiAgICAgIH0pO1xuICAgIH1cbiAgfTtcblxuICBwcml2YXRlIG9uUG9pbnRlclVwID0gKGU6IFBvaW50ZXJFdmVudCk6IHZvaWQgPT4ge1xuICAgIGlmICghdGhpcy5kcmFnZ2luZ0NoaXBJZCkgcmV0dXJuO1xuICAgIGNvbnN0IGNoaXBJZCA9IHRoaXMuZHJhZ2dpbmdDaGlwSWQ7XG4gICAgdGhpcy5kcmFnZ2luZ0NoaXBJZCA9IG51bGw7XG5cbiAgICB0aGlzLmRyYWdHaG9zdC5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xuICAgIHRoaXMucmVuZGVyZXIuc2V0RHJhZ1ByZXZpZXcobnVsbCk7XG5cbiAgICBjb25zdCBhY3RpdmVDYXJkID0gdGhpcy5nZXRBY3RpdmVUYXJnZXRDYXJkRWxlbWVudCgpO1xuICAgIGFjdGl2ZUNhcmQ/LmNsYXNzTGlzdC5yZW1vdmUoJ2Ryb3AtaG92ZXInKTtcblxuICAgIGlmICghdGhpcy5kcmFnTW92ZWQpIHtcbiAgICAgIC8vIFF1aWNrIGNsaWNrIC8gdGFwIC0+IHNuYXAgZGlyZWN0bHkgaW50byB0aGUgYWN0aXZlIHNvY2tldFxuICAgICAgdGhpcy5zdWJtaXRDaGlwKGNoaXBJZCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gRHJhZyByZWxlYXNlOiBjaGVjayBpZiBkcm9wcGVkIG9uIG9yIG5lYXIgdGhlIGFjdGl2ZSB0YXJnZXQgY2FyZFxuICAgIGlmIChhY3RpdmVDYXJkKSB7XG4gICAgICBjb25zdCByZWN0ID0gYWN0aXZlQ2FyZC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIGNvbnN0IGhpdCA9XG4gICAgICAgIGUuY2xpZW50WCA+PSByZWN0LmxlZnQgLSAzNCAmJlxuICAgICAgICBlLmNsaWVudFggPD0gcmVjdC5yaWdodCArIDM0ICYmXG4gICAgICAgIGUuY2xpZW50WSA+PSByZWN0LnRvcCAtIDM0ICYmXG4gICAgICAgIGUuY2xpZW50WSA8PSByZWN0LmJvdHRvbSArIDM0O1xuICAgICAgaWYgKGhpdCkge1xuICAgICAgICB0aGlzLnN1Ym1pdENoaXAoY2hpcElkKTtcbiAgICAgIH1cbiAgICB9XG4gIH07XG5cbiAgcHJpdmF0ZSBnZXRBY3RpdmVUYXJnZXRDYXJkRWxlbWVudCgpOiBIVE1MRWxlbWVudCB8IG51bGwge1xuICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuZ2V0QWN0aXZlVGFyZ2V0U2VudGVuY2UoKTtcbiAgICBpZiAoIWFjdGl2ZSkgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHRoaXMuY2lyY3VpdEdyaWQucXVlcnlTZWxlY3RvcihgW2RhdGEtc2VudGVuY2UtaWQ9XCIke2FjdGl2ZS5pZH1cIl1gKSBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG4gIH1cblxuICBwdWJsaWMgc3VibWl0Q2hpcChjaGlwSWQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnN1YlNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMubG9ja0luUGVuZGluZ1RpbWVvdXQgIT09IG51bGwpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBhY3RpdmUgPSB0aGlzLmdldEFjdGl2ZVRhcmdldFNlbnRlbmNlKCk7XG4gICAgaWYgKCFhY3RpdmUpIHJldHVybiBmYWxzZTtcblxuICAgIHRoaXMuYXR0ZW1wdHMgKz0gMTtcbiAgICBjb25zdCBjYXJkRWwgPSB0aGlzLmdldEFjdGl2ZVRhcmdldENhcmRFbGVtZW50KCk7XG4gICAgY29uc3QgcmVjdCA9IGNhcmRFbD8uZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgY3ggPSByZWN0ID8gcmVjdC5sZWZ0ICsgcmVjdC53aWR0aCAqIDAuNSA6IHdpbmRvdy5pbm5lcldpZHRoICogMC40O1xuICAgIGNvbnN0IGN5ID0gcmVjdCA/IHJlY3QudG9wICsgcmVjdC5oZWlnaHQgKiAwLjUgOiB3aW5kb3cuaW5uZXJIZWlnaHQgKiAwLjU7XG5cbiAgICBpZiAoYWN0aXZlLmNvcnJlY3RDaGlwSWQgPT09IGNoaXBJZCkge1xuICAgICAgLy8gQ29ycmVjdCBwbGFjZW1lbnQhXG4gICAgICB0aGlzLmNvcnJlY3RQbGFjZW1lbnRzICs9IDE7XG4gICAgICB0aGlzLnN0cmVhayArPSAxO1xuICAgICAgdGhpcy5tYXhTdHJlYWsgPSBNYXRoLm1heCh0aGlzLm1heFN0cmVhaywgdGhpcy5zdHJlYWspO1xuICAgICAgdGhpcy5zY29yZSArPSAxMDAgKyBNYXRoLm1pbih0aGlzLnN0cmVhayAtIDEsIDUpICogMjU7XG4gICAgICB0aGlzLnNvbHZlZFNlbnRlbmNlSWRzLmFkZChhY3RpdmUuaWQpO1xuXG4gICAgICBjb25zdCBjaGlwID0gRlVOQ1RJT05fQ0hJUFNbY2hpcElkXTtcbiAgICAgIHRoaXMucmVuZGVyZXIudHJpZ2dlclNuYXBQdWxzZShjeCwgY3ksIGNoaXAucm9sZSk7XG4gICAgICBpZiAobmF2aWdhdG9yLnZpYnJhdGUpIG5hdmlnYXRvci52aWJyYXRlKDE1KTtcblxuICAgICAgY29uc3QgcGFzc2FnZSA9IHRoaXMuZ2V0Q3VycmVudFBhc3NhZ2UoKTtcbiAgICAgIGNvbnN0IHJlbWFpbmluZyA9IHRoaXMuZ2V0QWN0aXZlVGFyZ2V0U2VudGVuY2UoKTtcblxuICAgICAgaWYgKCFyZW1haW5pbmcpIHtcbiAgICAgICAgLy8gUGFzc2FnZSBjaXJjdWl0IGNvbXBsZXRlISBUcmlnZ2VyIGZ1bGwtY2lyY3VpdCBsb2NrLWluIVxuICAgICAgICB0aGlzLnNvdW5kLnBsYXlMb2NrSW4oKTtcbiAgICAgICAgdGhpcy5yZW5kZXJDdXJyZW50UGFzc2FnZSgpO1xuICAgICAgICB0aGlzLnNldERpYWdub3N0aWMoXG4gICAgICAgICAgJ3N1Y2Nlc3MnLFxuICAgICAgICAgICdDSVJDVUlUIExPQ0tFRCcsXG4gICAgICAgICAgYEFsbCBsb2dpYyB0cmFjZXMgdmVyaWZpZWQgZm9yIFwiJHtwYXNzYWdlLnRpdGxlfVwiISBHZW5lcmF0aW5nIGFuYWx5dGljYWwgc3VtbWFyeSByZXBvcnQuLi5gXG4gICAgICAgICk7XG4gICAgICAgIHRoaXMucmVuZGVyZXIudHJpZ2dlckNpcmN1aXRMb2NrSW4oKTtcblxuICAgICAgICBpZiAoIXRoaXMuc2F2ZWRQcm9ncmVzcy5jb21wbGV0ZWRJZHMuaW5jbHVkZXMocGFzc2FnZS5pZCkpIHtcbiAgICAgICAgICB0aGlzLnNhdmVkUHJvZ3Jlc3MuY29tcGxldGVkSWRzLnB1c2gocGFzc2FnZS5pZCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5wZXJzaXN0UHJvZ3Jlc3MoKTtcblxuICAgICAgICB0aGlzLmxvY2tJblBlbmRpbmdUaW1lb3V0ID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgICAgIHRoaXMubG9ja0luUGVuZGluZ1RpbWVvdXQgPSBudWxsO1xuICAgICAgICAgIHRoaXMuc2hvd1N1bW1hcnlSZXBvcnQocGFzc2FnZSk7XG4gICAgICAgIH0sIDgyMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlTbmFwKCk7XG4gICAgICAgIHRoaXMucmVuZGVyQ3VycmVudFBhc3NhZ2UoKTtcbiAgICAgICAgdGhpcy5zZXREaWFnbm9zdGljKFxuICAgICAgICAgICdzdWNjZXNzJyxcbiAgICAgICAgICAnTk9ERSBMT0NLRUQnLFxuICAgICAgICAgIGAke2NoaXAubGFiZWx9IHZlcmlmaWVkISBDdXJyZW50IHJvdXRlZCBmb3J3YXJkXHUyMDE0bm93IGluc3BlY3QgUyR7cmVtYWluaW5nLmluZGV4ICsgMX0uYFxuICAgICAgICApO1xuICAgICAgfVxuXG4gICAgICB0aGlzLnVwZGF0ZVN0YXRzSHVkKCk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gV3JvbmcgY2hpcCAtPiBXYXJuaW5nIFNwYXJrICsgQm91bmNlIEJhY2sgKyBMb2dpY2FsIEhpbnRcbiAgICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1heCgxLCB0aGlzLmxpdmVzKTsgLy8gRWR1Y2F0aW9uYWwgbW9kZSBuZXZlciBsb2NrcyB0aGUgcGxheWVyIG91dFxuICAgICAgdGhpcy5zb3VuZC5wbGF5U3BhcmsoKTtcbiAgICAgIHRoaXMucmVuZGVyZXIudHJpZ2dlcldhcm5pbmdTcGFyayhjeCwgY3kpO1xuICAgICAgaWYgKG5hdmlnYXRvci52aWJyYXRlKSBuYXZpZ2F0b3IudmlicmF0ZShbMjAsIDMwLCAyMF0pO1xuXG4gICAgICBpZiAoY2FyZEVsKSB7XG4gICAgICAgIGNhcmRFbC5jbGFzc0xpc3QucmVtb3ZlKCdzaGFrZScpO1xuICAgICAgICB2b2lkIGNhcmRFbC5vZmZzZXRXaWR0aDtcbiAgICAgICAgY2FyZEVsLmNsYXNzTGlzdC5hZGQoJ3NoYWtlJyk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGNoaXBCdG4gPSB0aGlzLmNoaXBMaXN0LnF1ZXJ5U2VsZWN0b3IoYFtkYXRhLWNoaXAtaWQ9XCIke2NoaXBJZH1cIl1gKSBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG4gICAgICBpZiAoY2hpcEJ0bikge1xuICAgICAgICBjaGlwQnRuLmNsYXNzTGlzdC5yZW1vdmUoJ2JvdW5jZS1iYWNrJyk7XG4gICAgICAgIHZvaWQgY2hpcEJ0bi5vZmZzZXRXaWR0aDtcbiAgICAgICAgY2hpcEJ0bi5jbGFzc0xpc3QuYWRkKCdib3VuY2UtYmFjaycpO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBoaW50ID0gYWN0aXZlLmhpbnRzPy5bY2hpcElkXSA/PyBhY3RpdmUuZGVmYXVsdEhpbnQgPz8gJ1JlLWNoZWNrIHRoZSBzZW50ZW5jZXMgaW1tZWRpYXRlbHkgYmVmb3JlIGFuZCBhZnRlciB0aGUgdGFyZ2V0IGxpbmUuJztcbiAgICAgIHRoaXMuc2V0RGlhZ25vc3RpYygnd2FybicsICdXQVJOSU5HIFNQQVJLIFx1MDBCNyBISU5UJywgaGludCk7XG4gICAgICB0aGlzLnVwZGF0ZVN0YXRzSHVkKCk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzZXREaWFnbm9zdGljKG1vZGU6ICduZXV0cmFsJyB8ICd3YXJuJyB8ICdzdWNjZXNzJywgc3RhdHVzOiBzdHJpbmcsIHRleHQ6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuZGlhZ25vc3RpY0JveC5jbGFzc0xpc3QucmVtb3ZlKCd3YXJuJywgJ3N1Y2Nlc3MnKTtcbiAgICBpZiAobW9kZSA9PT0gJ3dhcm4nKSB0aGlzLmRpYWdub3N0aWNCb3guY2xhc3NMaXN0LmFkZCgnd2FybicpO1xuICAgIGlmIChtb2RlID09PSAnc3VjY2VzcycpIHRoaXMuZGlhZ25vc3RpY0JveC5jbGFzc0xpc3QuYWRkKCdzdWNjZXNzJyk7XG4gICAgdGhpcy5kaWFnbm9zdGljU3RhdHVzLnRleHRDb250ZW50ID0gc3RhdHVzO1xuICAgIHRoaXMuZGlhZ25vc3RpY1RleHQudGV4dENvbnRlbnQgPSB0ZXh0O1xuICAgIHRoaXMuZGlhZ25vc3RpY1RpdGxlLnRleHRDb250ZW50ID0gbW9kZSA9PT0gJ3dhcm4nID8gJ0xPR0lDQUwgSElOVCcgOiAnU0NBTk5FUiBESUFHTk9TVElDJztcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlU3RhdHNIdWQoKTogdm9pZCB7XG4gICAgdGhpcy5odWRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNjb3JlKTtcbiAgICB0aGlzLmh1ZEFjY3VyYWN5LnRleHRDb250ZW50ID0gYCR7dGhpcy5nZXRBY2N1cmFjeSgpfSVgO1xuICAgIHRoaXMuaHVkU3RyZWFrLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc3RyZWFrKTtcbiAgICB0aGlzLmh1ZFN0cmVhay5jbGFzc0xpc3QudG9nZ2xlKCdzdHJlYWstaG90JywgdGhpcy5zdHJlYWsgPj0gMik7XG4gIH1cblxuICBwcml2YXRlIHNob3dTdW1tYXJ5UmVwb3J0KHBhc3NhZ2U6IFBhc3NhZ2VDaXJjdWl0KTogdm9pZCB7XG4gICAgdGhpcy5zdWJTY3JlZW4gPSAnc3VtbWFyeSc7XG4gICAgdGhpcy5zdW1tYXJ5Q29kZS50ZXh0Q29udGVudCA9IGAke3Bhc3NhZ2UuY29kZX0gXHUwMEI3ICR7cGFzc2FnZS5kb21haW59YDtcbiAgICB0aGlzLnN1bW1hcnlUaXRsZS50ZXh0Q29udGVudCA9IHBhc3NhZ2UudGl0bGU7XG4gICAgdGhpcy5zdW1tYXJ5VGhlc2lzLnRleHRDb250ZW50ID0gcGFzc2FnZS5vdmVyYWxsQmx1ZXByaW50O1xuXG4gICAgdGhpcy5zdW1tYXJ5Rmxvd1N0ZXBzLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgcyBvZiBwYXNzYWdlLnNlbnRlbmNlcykge1xuICAgICAgY29uc3Qgcm93ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICByb3cuY2xhc3NOYW1lID0gJ2Zsb3ctc3RlcCc7XG4gICAgICByb3cuaW5uZXJIVE1MID0gYFxuICAgICAgICA8c3BhbiBjbGFzcz1cImZsb3ctc3RlcC1udW1cIj5TJHtzLmluZGV4ICsgMX08L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwicm9sZS1iYWRnZSAke3Mucm9sZX1cIj4ke3MuZml4ZWRMYWJlbH08L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiZmxvdy1zdGVwLW5vdGVcIj4ke3MuYW5hbHlzaXNOb3RlfTwvc3Bhbj5cbiAgICAgIGA7XG4gICAgICB0aGlzLnN1bW1hcnlGbG93U3RlcHMuYXBwZW5kQ2hpbGQocm93KTtcbiAgICB9XG5cbiAgICBjb25zdCBpc0xhc3QgPSB0aGlzLmxldmVsSW5kZXggKyAxID49IFBBU1NBR0VfQ0lSQ1VJVFMubGVuZ3RoO1xuICAgIHRoaXMuYnRuTmV4dENpcmN1aXQudGV4dENvbnRlbnQgPSBpc0xhc3QgPyAnVklFVyBGSU5BTCBESUFHTk9TVElDJyA6ICdORVhUIENJUkNVSVQnO1xuICAgIHRoaXMuc3VtbWFyeU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIHNob3dGaW5hbFJlcG9ydCgpOiB2b2lkIHtcbiAgICB0aGlzLnN1YlNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgY29uc3QgYWNjID0gdGhpcy5nZXRBY2N1cmFjeSgpO1xuICAgIGxldCByYW5rID0gJ0RJU0NPVVJTRSBBTkFMWVNUJztcbiAgICBpZiAoYWNjID49IDkyKSByYW5rID0gJ0xFQUQgRElTQ09VUlNFIEFSQ0hJVEVDVCc7XG4gICAgZWxzZSBpZiAoYWNjID49IDc4KSByYW5rID0gJ1NFTklPUiBDSVJDVUlUIEFOQUxZU1QnO1xuXG4gICAgdGhpcy5maW5hbFJhbmsudGV4dENvbnRlbnQgPSByYW5rO1xuICAgIHRoaXMuZmluYWxTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNjb3JlKTtcbiAgICB0aGlzLmZpbmFsQWNjdXJhY3kudGV4dENvbnRlbnQgPSBgJHthY2N9JWA7XG4gICAgdGhpcy5maW5hbFN0cmVhay50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLm1heFN0cmVhayk7XG5cbiAgICB0aGlzLnBlcnNpc3RQcm9ncmVzcygpO1xuICAgIHRoaXMuZmluYWxPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBtZWFzdXJlTm9kZUFuY2hvcnMoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3ViU2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnJlbmRlcmVyLnNldE5vZGVBbmNob3JzKFtdKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgcGFzc2FnZSA9IHRoaXMuZ2V0Q3VycmVudFBhc3NhZ2UoKTtcbiAgICBjb25zdCBhY3RpdmUgPSB0aGlzLmdldEFjdGl2ZVRhcmdldFNlbnRlbmNlKCk7XG4gICAgY29uc3QgYW5jaG9yczogTm9kZUFuY2hvcltdID0gW107XG5cbiAgICBmb3IgKGNvbnN0IHMgb2YgcGFzc2FnZS5zZW50ZW5jZXMpIHtcbiAgICAgIGNvbnN0IGVsID0gdGhpcy5jaXJjdWl0R3JpZC5xdWVyeVNlbGVjdG9yKGBbZGF0YS1zZW50ZW5jZS1pZD1cIiR7cy5pZH1cIl1gKSBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG4gICAgICBpZiAoIWVsKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHJlY3QgPSBlbC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIGFuY2hvcnMucHVzaCh7XG4gICAgICAgIGlkOiBzLmlkLFxuICAgICAgICBpbmRleDogcy5pbmRleCxcbiAgICAgICAgeDogcmVjdC5sZWZ0ICsgcmVjdC53aWR0aCAqIDAuNSxcbiAgICAgICAgeTogcmVjdC50b3AgKyByZWN0LmhlaWdodCAqIDAuNSxcbiAgICAgICAgd2lkdGg6IHJlY3Qud2lkdGgsXG4gICAgICAgIGhlaWdodDogcmVjdC5oZWlnaHQsXG4gICAgICAgIHJvbGU6IHMucm9sZSxcbiAgICAgICAgaXNUYXJnZXQ6IEJvb2xlYW4ocy5pc1RhcmdldCksXG4gICAgICAgIGlzU29sdmVkOiB0aGlzLnNvbHZlZFNlbnRlbmNlSWRzLmhhcyhzLmlkKSxcbiAgICAgICAgaXNBY3RpdmVUYXJnZXQ6IGFjdGl2ZT8uaWQgPT09IHMuaWRcbiAgICAgIH0pO1xuICAgIH1cbiAgICB0aGlzLnJlbmRlcmVyLnNldE5vZGVBbmNob3JzKGFuY2hvcnMpO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZCgpOiB2b2lkIHtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgICBpZiAoIXBhZHMpIHJldHVybjtcbiAgICBjb25zdCBwYWQgPSBwYWRzWzBdO1xuICAgIGlmICghcGFkKSByZXR1cm47XG5cbiAgICBjb25zdCBwcmVzc2VkID0gKGlkeDogbnVtYmVyKTogYm9vbGVhbiA9PiBCb29sZWFuKHBhZC5idXR0b25zW2lkeF0/LnByZXNzZWQpO1xuICAgIGNvbnN0IGp1c3RQcmVzc2VkID0gKGlkeDogbnVtYmVyKTogYm9vbGVhbiA9PiBwcmVzc2VkKGlkeCkgJiYgIXRoaXMuZ2FtZXBhZFByZXZCdXR0b25zW2lkeF07XG5cbiAgICBpZiAodGhpcy5zdWJTY3JlZW4gPT09ICd0aXRsZScgJiYgKGp1c3RQcmVzc2VkKDApIHx8IGp1c3RQcmVzc2VkKDkpKSkge1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc3ViU2NyZWVuID09PSAnc3VtbWFyeScgJiYgKGp1c3RQcmVzc2VkKDApIHx8IGp1c3RQcmVzc2VkKDkpKSkge1xuICAgICAgdGhpcy5uZXh0TGV2ZWwoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc3ViU2NyZWVuID09PSAnZ2FtZW92ZXInICYmIChqdXN0UHJlc3NlZCgwKSB8fCBqdXN0UHJlc3NlZCg5KSkpIHtcbiAgICAgIHRoaXMucmVzdGFydCgpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zdWJTY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgY29uc3QgcGFzc2FnZSA9IHRoaXMuZ2V0Q3VycmVudFBhc3NhZ2UoKTtcbiAgICAgIC8vIE1hcCBmYWNlIGJ1dHRvbnMgQSgwKSwgQigxKSwgWCgyKSwgWSgzKSB0byB0aGUgNCBjaGlwc1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBNYXRoLm1pbig0LCBwYXNzYWdlLnRyYXlDaGlwSWRzLmxlbmd0aCk7IGkrKykge1xuICAgICAgICBpZiAoanVzdFByZXNzZWQoaSkpIHtcbiAgICAgICAgICB0aGlzLnN1Ym1pdENoaXAocGFzc2FnZS50cmF5Q2hpcElkc1tpXSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmdhbWVwYWRQcmV2QnV0dG9ucyA9IHBhZC5idXR0b25zLm1hcCgoYikgPT4gYi5wcmVzc2VkKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9vcCA9IChub3c6IG51bWJlcik6IHZvaWQgPT4ge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oKG5vdyAtIHRoaXMubGFzdEZyYW1lVGltZSkgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLmxhc3RGcmFtZVRpbWUgPSBub3c7XG5cbiAgICBpZiAoIXRoaXMucGF1c2VkKSB7XG4gICAgICB0aGlzLnBvbGxHYW1lcGFkKCk7XG4gICAgICB0aGlzLnJlbmRlcmVyLnN0ZXAoZHQpO1xuICAgICAgdGhpcy5yZW5kZXJlci5yZW5kZXIoKTtcbiAgICB9XG5cbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRoaXMubG9vcCk7XG4gIH07XG5cbiAgcHJpdmF0ZSBnZXRTdGF0ZVNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCBwYXNzYWdlID0gdGhpcy5nZXRDdXJyZW50UGFzc2FnZSgpO1xuICAgIGNvbnN0IHRhcmdldHMgPSB0aGlzLmdldFRhcmdldFNlbnRlbmNlcyhwYXNzYWdlKTtcbiAgICBjb25zdCBhY3RpdmUgPSB0aGlzLmdldEFjdGl2ZVRhcmdldFNlbnRlbmNlKCk7XG4gICAgY29uc3Qgc29sdmVkQ291bnQgPSB0YXJnZXRzLmZpbHRlcigodCkgPT4gdGhpcy5zb2x2ZWRTZW50ZW5jZUlkcy5oYXModC5pZCkpLmxlbmd0aDtcbiAgICBjb25zdCBjb250cmFjdFNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3ZlcicgPVxuICAgICAgdGhpcy5zdWJTY3JlZW4gPT09ICd0aXRsZSdcbiAgICAgICAgPyAndGl0bGUnXG4gICAgICAgIDogdGhpcy5zdWJTY3JlZW4gPT09ICdnYW1lb3ZlcidcbiAgICAgICAgICA/ICdnYW1lb3ZlcidcbiAgICAgICAgICA6ICdwbGF5aW5nJztcblxuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IGNvbnRyYWN0U2NyZWVuLFxuICAgICAgc3ViU2NyZWVuOiB0aGlzLnN1YlNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbGl2ZXM6IHRoaXMubGl2ZXMsXG4gICAgICBzdHJlYWs6IHRoaXMuc3RyZWFrLFxuICAgICAgbWF4U3RyZWFrOiB0aGlzLm1heFN0cmVhayxcbiAgICAgIGF0dGVtcHRzOiB0aGlzLmF0dGVtcHRzLFxuICAgICAgY29ycmVjdFBsYWNlbWVudHM6IHRoaXMuY29ycmVjdFBsYWNlbWVudHMsXG4gICAgICBhY2N1cmFjeTogdGhpcy5nZXRBY2N1cmFjeSgpLFxuICAgICAgbGV2ZWxJbmRleDogdGhpcy5sZXZlbEluZGV4LFxuICAgICAgdG90YWxMZXZlbHM6IFBBU1NBR0VfQ0lSQ1VJVFMubGVuZ3RoLFxuICAgICAgYWN0aXZlU29ja2V0SW5kZXg6IGFjdGl2ZSA/IGFjdGl2ZS5pbmRleCA6IC0xLFxuICAgICAgc29sdmVkU29ja2V0c0luTGV2ZWw6IHNvbHZlZENvdW50LFxuICAgICAgdG90YWxTb2NrZXRzSW5MZXZlbDogdGFyZ2V0cy5sZW5ndGgsXG4gICAgICBtdXRlZDogdGhpcy5zb3VuZC5pc011dGVkKCksXG4gICAgICBwbGF5ZXI6IHsgeDogTWF0aC5yb3VuZCh0aGlzLnBvaW50ZXJYKSwgeTogTWF0aC5yb3VuZCh0aGlzLnBvaW50ZXJZKSB9XG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgICAgZ2V0IHN0YXRlKCkge1xuICAgICAgICByZXR1cm4gZ2FtZS5nZXRTdGF0ZVNuYXBzaG90KCk7XG4gICAgICB9LFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgdGhpcy5yZW5kZXJlci5zdGVwKGR0KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnJlbmRlcmVyLnJlbmRlcigpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5sYXN0RnJhbWVUaW1lID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgICB9LFxuICAgICAgc3RhcnRHYW1lOiAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpLFxuICAgICAgc3VibWl0Q2hpcDogKGNoaXBJZDogc3RyaW5nKSA9PiB0aGlzLnN1Ym1pdENoaXAoY2hpcElkKSxcbiAgICAgIG5leHRMZXZlbDogKCkgPT4gdGhpcy5uZXh0TGV2ZWwoKSxcbiAgICAgIHJlc3RhcnQ6ICgpID0+IHRoaXMucmVzdGFydCgpXG4gICAgfTtcblxuICAgIGNvbnN0IGdhbWUgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0gaGFuZGxlO1xuICB9XG59XG5cbmRvY3VtZW50LmZvbnRzLnJlYWR5LnRoZW4oKCkgPT4ge1xuICBuZXcgRGlzY291cnNlRmxvd1JvdXRlckdhbWUoKTtcbn0pO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztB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QUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxNQUFNO0FBQUEsVUFDTixZQUFZO0FBQUEsVUFDWixNQUFNO0FBQUEsVUFDTixjQUFjO0FBQUEsUUFDaEI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLE9BQU87QUFBQSxNQUNQLFFBQVE7QUFBQSxNQUNSLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxRQUNYO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsTUFDRjtBQUFBLE1BQ0Esa0JBQ0U7QUFBQSxNQUNGLFdBQVc7QUFBQSxRQUNUO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxNQUFNO0FBQUEsVUFDTixZQUFZO0FBQUEsVUFDWixNQUFNO0FBQUEsVUFDTixjQUFjO0FBQUEsUUFDaEI7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxNQUFNO0FBQUEsVUFDTixZQUFZO0FBQUEsVUFDWixVQUFVO0FBQUEsVUFDVixlQUFlO0FBQUEsVUFDZixNQUFNO0FBQUEsVUFDTixPQUFPO0FBQUEsWUFDTCxlQUNFO0FBQUEsWUFDRixtQkFDRTtBQUFBLFlBQ0Ysa0JBQ0U7QUFBQSxVQUNKO0FBQUEsVUFDQSxhQUNFO0FBQUEsVUFDRixjQUFjO0FBQUEsUUFDaEI7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxNQUFNO0FBQUEsVUFDTixZQUFZO0FBQUEsVUFDWixNQUFNO0FBQUEsVUFDTixjQUFjO0FBQUEsUUFDaEI7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxNQUFNO0FBQUEsVUFDTixZQUFZO0FBQUEsVUFDWixVQUFVO0FBQUEsVUFDVixlQUFlO0FBQUEsVUFDZixNQUFNO0FBQUEsVUFDTixPQUFPO0FBQUEsWUFDTCxtQkFDRTtBQUFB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
