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

  // ../tmp/pf-build-phaser-shim-qqPz9q/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-qqPz9q/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/BenchScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var BenchScene = class extends import_phaser.default.Scene {
    bgImage;
    traceGfx;
    dynamicGfx;
    labels = [];
    widthPx = 1280;
    heightPx = 720;
    // Circuit waypoint paths
    inputPath = [];
    dedPath = [];
    indPath = [];
    bypassPath = [];
    // Key node positions
    routerPos = { x: 260, y: 360 };
    validityGatePos = { x: 640, y: 170 };
    soundnessGatePos = { x: 960, y: 170 };
    gaugePos = { x: 680, y: 550 };
    cogencyGatePos = { x: 960, y: 550 };
    sandboxPos = { x: 260, y: 600 };
    outputPos = { x: 1180, y: 360 };
    // Dynamic visual state
    activeBranch = "none";
    validityState = "idle";
    soundnessState = "idle";
    cogencyState = "idle";
    // Data packet travel
    packetVisible = false;
    packetPath = [];
    packetProgress = 0;
    packetColor = 2282478;
    packetTargetProgress = 1;
    packetSpeed = 2.4;
    packetPos = { x: 0, y: 0 };
    // Probability needle gauge (0..100)
    needleValue = 50;
    needleTarget = 50;
    needleVelocity = 0;
    // Ambient & particles
    elapsed = 0;
    sparks = [];
    pulses = [];
    shakeTimer = 0;
    shakeIntensity = 0;
    onReadyCb;
    constructor(onReady) {
      super({ key: "BenchScene" });
      this.onReadyCb = onReady;
    }
    preload() {
      if (!this.textures.exists("bg_pcb")) {
        this.load.image("bg_pcb", "assets/bg_pcb.png");
      }
    }
    create() {
      this.sparks = [];
      this.elapsed = 0;
      this.shakeTimer = 0;
      this.activeBranch = "none";
      this.validityState = "idle";
      this.soundnessState = "idle";
      this.cogencyState = "idle";
      this.needleValue = 50;
      this.needleTarget = 50;
      this.needleVelocity = 0;
      this.packetVisible = false;
      this.pulses = [
        { branch: "in", t: 0.1, speed: 0.45 },
        { branch: "ded", t: 0.35, speed: 0.28 },
        { branch: "ded", t: 0.8, speed: 0.28 },
        { branch: "ind", t: 0.2, speed: 0.26 },
        { branch: "ind", t: 0.68, speed: 0.26 }
      ];
      if (this.textures.exists("bg_pcb")) {
        this.bgImage = this.add.image(0, 0, "bg_pcb").setOrigin(0.5).setDepth(0);
        this.bgImage.setAlpha(0.45);
      }
      this.traceGfx = this.add.graphics().setDepth(1);
      this.dynamicGfx = this.add.graphics().setDepth(2);
      this.layout(this.scale.width, this.scale.height);
      const handleResize = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", handleResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", handleResize);
        this.clearLabels();
      });
      if (this.onReadyCb) {
        this.onReadyCb();
      }
    }
    clearLabels() {
      for (const lbl of this.labels) {
        lbl.destroy();
      }
      this.labels = [];
    }
    layout(w, h) {
      this.widthPx = Math.max(320, w);
      this.heightPx = Math.max(240, h);
      if (this.bgImage) {
        this.bgImage.setPosition(this.widthPx * 0.5, this.heightPx * 0.5);
        const scaleX = this.widthPx / this.bgImage.width;
        const scaleY = this.heightPx / this.bgImage.height;
        const scale = Math.max(scaleX, scaleY);
        this.bgImage.setScale(scale);
      }
      const leftX = this.widthPx * 0.05;
      const routerX = this.widthPx * 0.16;
      const midY = this.heightPx * 0.5;
      const topY = this.heightPx * 0.165;
      const botY = this.heightPx * 0.85;
      const gate1X = this.widthPx * 0.44;
      const gate2X = this.widthPx * 0.72;
      const outX = this.widthPx * 0.93;
      this.routerPos = { x: routerX, y: midY };
      this.validityGatePos = { x: gate1X, y: topY };
      this.soundnessGatePos = { x: gate2X, y: topY };
      this.gaugePos = { x: gate1X, y: botY };
      this.cogencyGatePos = { x: gate2X, y: botY };
      this.sandboxPos = { x: routerX, y: Math.min(this.heightPx - 46, botY + 6) };
      this.outputPos = { x: outX, y: midY };
      this.inputPath = [
        { x: leftX, y: midY },
        { x: routerX, y: midY }
      ];
      this.dedPath = [
        { x: routerX, y: midY },
        { x: routerX + this.widthPx * 0.07, y: topY },
        { x: gate1X, y: topY },
        { x: gate2X, y: topY },
        { x: outX - this.widthPx * 0.06, y: topY },
        { x: outX, y: midY }
      ];
      this.indPath = [
        { x: routerX, y: midY },
        { x: routerX + this.widthPx * 0.07, y: botY },
        { x: gate1X, y: botY },
        { x: gate2X, y: botY },
        { x: outX - this.widthPx * 0.06, y: botY },
        { x: outX, y: midY }
      ];
      this.bypassPath = [
        { x: routerX, y: midY },
        { x: routerX, y: this.sandboxPos.y }
      ];
      this.rebuildStaticLabels();
      this.drawStaticBoard();
    }
    rebuildStaticLabels() {
      this.clearLabels();
      const compact = this.widthPx < 900 || this.heightPx < 480;
      const fontSize = compact ? "10px" : "12px";
      const style = {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize,
        fontStyle: "bold",
        color: "#94a3b8",
        letterSpacing: 1.4
      };
      const addTag = (x, y, text, color = "#94a3b8") => {
        const t = this.add.text(x, y, text, { ...style, color }).setOrigin(0.5).setDepth(3);
        this.labels.push(t);
      };
      const yOff = compact ? 24 : 32;
      addTag(this.routerPos.x, this.routerPos.y - yOff, "INPUT BUS", "#38bdf8");
      addTag(this.validityGatePos.x, this.validityGatePos.y - yOff, "VALIDITY GATE", "#34d399");
      addTag(this.soundnessGatePos.x, this.soundnessGatePos.y - yOff, "SOUNDNESS GATE", "#34d399");
      addTag(this.gaugePos.x, this.gaugePos.y + (compact ? 38 : 48), "PROBABILITY GAUGE", "#38bdf8");
      addTag(this.cogencyGatePos.x, this.cogencyGatePos.y + yOff + 6, "COGENCY GATE", "#38bdf8");
      addTag(this.sandboxPos.x, this.sandboxPos.y + (compact ? 22 : 28), "SANDBOX", "#c084fc");
      addTag(this.outputPos.x - 6, this.outputPos.y - yOff, "OUTPUT", "#22d3ee");
    }
    drawStaticBoard() {
      const g = this.traceGfx;
      if (!g) return;
      g.clear();
      g.fillStyle(462105, 0.55);
      g.fillRect(0, 0, this.widthPx, this.heightPx);
      const step = 48;
      g.lineStyle(1, 1976635, 0.35);
      for (let x = 0; x < this.widthPx; x += step) {
        g.beginPath();
        g.moveTo(x, 0);
        g.lineTo(x, this.heightPx);
        g.strokePath();
      }
      for (let y = 0; y < this.heightPx; y += step) {
        g.beginPath();
        g.moveTo(0, y);
        g.lineTo(this.widthPx, y);
        g.strokePath();
      }
      const drawTrace = (pts, color, width, alpha) => {
        if (pts.length < 2) return;
        g.lineStyle(width, color, alpha);
        g.beginPath();
        g.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) {
          g.lineTo(pts[i].x, pts[i].y);
        }
        g.strokePath();
      };
      drawTrace(this.inputPath, 947344, 8, 0.35);
      drawTrace(this.inputPath, 2282478, 2.5, 0.7);
      drawTrace(this.dedPath, 1981023, 8, 0.45);
      drawTrace(this.dedPath, 3718648, 2, 0.38);
      drawTrace(this.indPath, 1981023, 8, 0.45);
      drawTrace(this.indPath, 3718648, 2, 0.38);
      drawTrace(this.bypassPath, 3868516, 6, 0.45);
      drawTrace(this.bypassPath, 11032055, 2, 0.4);
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSim(dt);
    }
    stepSim(dt) {
      this.elapsed += dt;
      for (const p of this.pulses) {
        p.t = (p.t + p.speed * dt) % 1;
      }
      if (this.packetVisible && this.packetPath.length >= 2) {
        if (this.packetProgress < this.packetTargetProgress) {
          this.packetProgress = Math.min(
            this.packetTargetProgress,
            this.packetProgress + this.packetSpeed * dt
          );
        }
        this.packetPos = this.samplePolyline(this.packetPath, this.packetProgress);
      }
      const stiffness = 62;
      const damping = 10.5;
      const force = (this.needleTarget - this.needleValue) * stiffness;
      this.needleVelocity += (force - this.needleVelocity * damping) * dt;
      this.needleValue += this.needleVelocity * dt;
      this.needleValue = import_phaser.default.Math.Clamp(this.needleValue, 0, 100);
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life -= dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= 0.94;
        s.vy *= 0.94;
        if (s.life <= 0) {
          this.sparks.splice(i, 1);
        }
      }
      if (this.shakeTimer > 0) {
        this.shakeTimer = Math.max(0, this.shakeTimer - dt);
        const mag = this.shakeTimer / 0.25 * this.shakeIntensity;
        this.cameras.main.setScroll(
          (Math.random() - 0.5) * 2 * mag,
          (Math.random() - 0.5) * 2 * mag
        );
      } else if (this.cameras.main.scrollX !== 0 || this.cameras.main.scrollY !== 0) {
        this.cameras.main.setScroll(0, 0);
      }
      this.renderDynamicLayer();
    }
    renderDynamicLayer() {
      const g = this.dynamicGfx;
      if (!g) return;
      g.clear();
      const pulseAlpha = 0.55 + 0.3 * Math.sin(this.elapsed * 3.5);
      if (this.activeBranch === "deductive") {
        this.strokePath(g, this.dedPath, 2282478, 10, 0.22);
        this.strokePath(g, this.dedPath, 2282478, 3, 0.9);
      } else if (this.activeBranch === "inductive") {
        this.strokePath(g, this.indPath, 2282478, 10, 0.22);
        this.strokePath(g, this.indPath, 2282478, 3, 0.9);
      } else if (this.activeBranch === "sandbox") {
        this.strokePath(g, this.bypassPath, 11032055, 10, 0.28);
        this.strokePath(g, this.bypassPath, 12616956, 3, 0.95);
      }
      for (const p of this.pulses) {
        const path = p.branch === "in" ? this.inputPath : p.branch === "ded" ? this.dedPath : this.indPath;
        const pt = this.samplePolyline(path, p.t);
        g.fillStyle(3718648, 0.45);
        g.fillCircle(pt.x, pt.y, 3.5);
      }
      this.drawNode(g, this.routerPos, 18, 988970, 2282478, pulseAlpha);
      this.drawGateNode(g, this.validityGatePos, this.validityState);
      this.drawGateNode(g, this.soundnessGatePos, this.soundnessState);
      this.drawProbabilityGauge(g, this.gaugePos);
      this.drawGateNode(g, this.cogencyGatePos, this.cogencyState);
      this.drawNode(
        g,
        this.sandboxPos,
        15,
        1970229,
        this.activeBranch === "sandbox" ? 14202110 : 11032055,
        0.85
      );
      this.drawNode(g, this.outputPos, 16, 988970, 2282478, 0.85);
      if (this.packetVisible) {
        const { x, y } = this.packetPos;
        g.fillStyle(this.packetColor, 0.25);
        g.fillCircle(x, y, 20 + Math.sin(this.elapsed * 8) * 3);
        g.fillStyle(this.packetColor, 0.95);
        g.fillRoundedRect(x - 11, y - 8, 22, 16, 4);
        g.fillStyle(16777215, 0.9);
        g.fillCircle(x, y, 3.5);
      }
      for (const s of this.sparks) {
        const alpha = import_phaser.default.Math.Clamp(s.life / s.maxLife, 0, 1);
        g.fillStyle(s.color, alpha);
        g.fillCircle(s.x, s.y, s.size * alpha);
      }
    }
    drawNode(g, pos, radius, fill, stroke, alpha) {
      g.fillStyle(stroke, 0.16 * alpha);
      g.fillCircle(pos.x, pos.y, radius + 7);
      g.fillStyle(fill, 0.95);
      g.fillCircle(pos.x, pos.y, radius);
      g.lineStyle(2.5, stroke, alpha);
      g.strokeCircle(pos.x, pos.y, radius);
    }
    drawGateNode(g, pos, state) {
      const color = state === "pass" ? 2278750 : state === "fail" ? 16007006 : state === "active" ? 2282478 : 4674921;
      const w = 44;
      const h = 30;
      g.fillStyle(color, state === "idle" ? 0.12 : 0.26);
      g.fillRoundedRect(pos.x - w / 2 - 5, pos.y - h / 2 - 5, w + 10, h + 10, 8);
      g.fillStyle(725796, 0.96);
      g.fillRoundedRect(pos.x - w / 2, pos.y - h / 2, w, h, 6);
      g.lineStyle(2.5, color, 0.95);
      g.strokeRoundedRect(pos.x - w / 2, pos.y - h / 2, w, h, 6);
      const ledColor = state === "idle" ? 3359061 : color;
      g.fillStyle(ledColor, 1);
      g.fillCircle(pos.x - 9, pos.y, 4);
      g.fillCircle(pos.x + 9, pos.y, 4);
    }
    drawProbabilityGauge(g, pos) {
      const r = this.widthPx < 900 || this.heightPx < 480 ? 28 : 34;
      g.fillStyle(725796, 0.96);
      g.fillCircle(pos.x, pos.y, r + 4);
      g.lineStyle(2, this.activeBranch === "inductive" ? 2282478 : 4674921, 0.9);
      g.strokeCircle(pos.x, pos.y, r + 4);
      g.lineStyle(4, 16007006, 0.85);
      g.beginPath();
      g.arc(pos.x, pos.y, r - 4, import_phaser.default.Math.DegToRad(190), import_phaser.default.Math.DegToRad(250), false);
      g.strokePath();
      g.lineStyle(4, 16096779, 0.85);
      g.beginPath();
      g.arc(pos.x, pos.y, r - 4, import_phaser.default.Math.DegToRad(250), import_phaser.default.Math.DegToRad(295), false);
      g.strokePath();
      g.lineStyle(4, 2278750, 0.9);
      g.beginPath();
      g.arc(pos.x, pos.y, r - 4, import_phaser.default.Math.DegToRad(295), import_phaser.default.Math.DegToRad(350), false);
      g.strokePath();
      const deg = 190 + this.needleValue / 100 * 160;
      const rad = import_phaser.default.Math.DegToRad(deg);
      const tipX = pos.x + Math.cos(rad) * (r - 6);
      const tipY = pos.y + Math.sin(rad) * (r - 6);
      const needleColor = this.needleValue >= 65 ? 2278750 : this.needleValue <= 35 ? 16007006 : 16096779;
      g.lineStyle(2.5, needleColor, 1);
      g.beginPath();
      g.moveTo(pos.x, pos.y);
      g.lineTo(tipX, tipY);
      g.strokePath();
      g.fillStyle(14870768, 1);
      g.fillCircle(pos.x, pos.y, 4);
    }
    strokePath(g, pts, color, width, alpha) {
      if (pts.length < 2) return;
      g.lineStyle(width, color, alpha);
      g.beginPath();
      g.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        g.lineTo(pts[i].x, pts[i].y);
      }
      g.strokePath();
    }
    samplePolyline(pts, t) {
      if (pts.length === 0) return { x: 0, y: 0 };
      if (pts.length === 1) return pts[0];
      const clamped = import_phaser.default.Math.Clamp(t, 0, 1);
      let totalLen = 0;
      const segLens = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const len = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
        segLens.push(len);
        totalLen += len;
      }
      if (totalLen <= 1e-3) return pts[0];
      let dist = clamped * totalLen;
      for (let i = 0; i < segLens.length; i++) {
        if (dist <= segLens[i] || i === segLens.length - 1) {
          const localT = segLens[i] > 0 ? dist / segLens[i] : 0;
          return {
            x: import_phaser.default.Math.Linear(pts[i].x, pts[i + 1].x, localT),
            y: import_phaser.default.Math.Linear(pts[i].y, pts[i + 1].y, localT)
          };
        }
        dist -= segLens[i];
      }
      return pts[pts.length - 1];
    }
    emitSparks(pos, color, count = 18) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 70 + Math.random() * 190;
        const maxLife = 0.35 + Math.random() * 0.35;
        this.sparks.push({
          x: pos.x,
          y: pos.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: maxLife,
          maxLife,
          color,
          size: 2.5 + Math.random() * 3
        });
      }
    }
    // ---- Public API called by GameController ----
    presentNewPacket() {
      this.activeBranch = "none";
      this.validityState = "idle";
      this.soundnessState = "idle";
      this.cogencyState = "idle";
      this.needleTarget = 50;
      this.packetVisible = true;
      this.packetPath = this.inputPath;
      this.packetProgress = 0;
      this.packetTargetProgress = 1;
      this.packetSpeed = 2.6;
      this.packetColor = 2282478;
    }
    routePacket(circuit, needleConfidence) {
      this.activeBranch = circuit;
      this.packetVisible = true;
      this.packetColor = 2282478;
      this.packetProgress = 0;
      this.packetTargetProgress = 0.48;
      this.packetSpeed = 2;
      if (circuit === "deductive") {
        this.packetPath = this.dedPath;
        this.validityState = "active";
        this.soundnessState = "active";
        this.cogencyState = "idle";
      } else {
        this.packetPath = this.indPath;
        this.validityState = "idle";
        this.soundnessState = "idle";
        this.cogencyState = "active";
        this.needleTarget = needleConfidence ?? 50;
      }
    }
    showCorrectOutcome(circuit, gateFlags) {
      this.packetColor = 2282478;
      this.packetTargetProgress = 1;
      this.packetSpeed = 2.8;
      if (circuit === "deductive") {
        this.validityState = gateFlags?.validityPass ? "pass" : "fail";
        this.soundnessState = gateFlags?.soundnessPass ? "pass" : "fail";
        this.emitSparks(this.validityGatePos, 2282478, 14);
        this.emitSparks(this.soundnessGatePos, 2278750, 16);
      } else {
        this.cogencyState = gateFlags?.cogencyPass ? "pass" : "fail";
        this.emitSparks(this.cogencyGatePos, 2282478, 20);
      }
      this.emitSparks(this.outputPos, 2282478, 16);
    }
    showErrorOutcome(atRouter) {
      this.packetColor = 16096779;
      const sparkPos = atRouter ? this.routerPos : this.activeBranch === "deductive" ? this.validityGatePos : this.cogencyGatePos;
      if (this.activeBranch === "deductive") {
        this.validityState = "fail";
        this.soundnessState = "fail";
      } else if (this.activeBranch === "inductive") {
        this.cogencyState = "fail";
      }
      this.emitSparks(sparkPos, 16096779, 26);
      this.shakeTimer = 0.25;
      this.shakeIntensity = 5;
    }
    showBypassOutcome() {
      this.activeBranch = "sandbox";
      this.packetVisible = true;
      this.packetPath = this.bypassPath;
      this.packetProgress = 0;
      this.packetTargetProgress = 1;
      this.packetSpeed = 2.6;
      this.packetColor = 12616956;
      this.emitSparks(this.sandboxPos, 12616956, 18);
    }
    resetToTitle() {
      this.activeBranch = "none";
      this.validityState = "idle";
      this.soundnessState = "idle";
      this.cogencyState = "idle";
      this.packetVisible = false;
      this.needleTarget = 50;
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

  // src/data/arguments.ts
  var ARGUMENT_BANK = [
    // =========================================================================
    // DEDUCTIVE — VALID & SOUND (True premises + logically airtight structure)
    // =========================================================================
    {
      id: "ded-vs-01",
      tier: 1,
      circuit: "deductive",
      premises: [
        "All noble gases have a full outer electron shell.",
        "Neon is a noble gas."
      ],
      conclusion: "Therefore, neon has a full outer electron shell.",
      deductiveVerdict: "valid_sound",
      tag: "Categorical Syllogism (Valid & Sound)",
      explanation: "Both premises are scientifically true, and the conclusion follows with 100% logical necessity."
    },
    {
      id: "ded-vs-02",
      tier: 1,
      circuit: "deductive",
      premises: [
        "If a triangle has three equal sides, then it has three equal angles.",
        "Triangle ABC has three equal sides."
      ],
      conclusion: "Therefore, triangle ABC has three equal angles.",
      deductiveVerdict: "valid_sound",
      tag: "Modus Ponens (Valid & Sound)",
      explanation: "Classic Modus Ponens (If P then Q; P; therefore Q) built on a true geometric theorem."
    },
    {
      id: "ded-vs-03",
      tier: 1,
      circuit: "deductive",
      premises: [
        "Every integer divisible by 4 is also divisible by 2.",
        "36 is divisible by 4."
      ],
      conclusion: "Therefore, 36 is divisible by 2.",
      deductiveVerdict: "valid_sound",
      tag: "Universal Instantiation (Valid & Sound)",
      explanation: "The rule is mathematically true, 36 satisfies the condition, and the conclusion is guaranteed."
    },
    {
      id: "ded-vs-04",
      tier: 2,
      circuit: "deductive",
      premises: [
        "If a substance is pure liquid water at sea level, it boils at 100\xB0C.",
        "This sample does not boil at 100\xB0C at sea level."
      ],
      conclusion: "Therefore, this sample is not pure liquid water.",
      deductiveVerdict: "valid_sound",
      tag: "Modus Tollens (Valid & Sound)",
      explanation: "Modus Tollens (If P then Q; not Q; therefore not P) is structurally valid and factually sound."
    },
    {
      id: "ded-vs-05",
      tier: 2,
      circuit: "deductive",
      premises: [
        "All mammals breathe air using lungs.",
        "All dolphins are mammals."
      ],
      conclusion: "Therefore, all dolphins breathe air using lungs.",
      deductiveVerdict: "valid_sound",
      tag: "Barbara Syllogism (Valid & Sound)",
      explanation: "Universal chain (All M are P; All S are M; so All S are P) with factually accurate biological premises."
    },
    {
      id: "ded-vs-06",
      tier: 2,
      circuit: "deductive",
      premises: [
        "Either a whole number greater than 1 is prime or it is composite.",
        "29 is a whole number greater than 1 and is not composite."
      ],
      conclusion: "Therefore, 29 is prime.",
      deductiveVerdict: "valid_sound",
      tag: "Disjunctive Syllogism (Valid & Sound)",
      explanation: "Eliminating one branch of a true exhaustive disjunction logically guarantees the remaining branch."
    },
    {
      id: "ded-vs-07",
      tier: 3,
      circuit: "deductive",
      premises: [
        "If an organism performs photosynthesis, it converts light into chemical energy.",
        "If an organism converts light into chemical energy, it acts as a primary producer."
      ],
      conclusion: "Therefore, if an organism performs photosynthesis, it acts as a primary producer.",
      deductiveVerdict: "valid_sound",
      tag: "Hypothetical Syllogism (Valid & Sound)",
      explanation: "Valid conditional chain (P \u2192 Q, Q \u2192 R, therefore P \u2192 R) grounded in accurate ecology."
    },
    {
      id: "ded-vs-08",
      tier: 3,
      circuit: "deductive",
      premises: [
        "No reptiles are warm-blooded mammals.",
        "All iguanas are reptiles."
      ],
      conclusion: "Therefore, no iguanas are warm-blooded mammals.",
      deductiveVerdict: "valid_sound",
      tag: "Celarent Syllogism (Valid & Sound)",
      explanation: "Excluding an entire category from a group validly excludes all members of that category, with true premises."
    },
    // =========================================================================
    // DEDUCTIVE — VALID & UNSOUND (Airtight logic, but >= 1 false premise!)
    // =========================================================================
    {
      id: "ded-vu-01",
      tier: 1,
      circuit: "deductive",
      premises: [
        "All birds can fly.",
        "Penguins are birds."
      ],
      conclusion: "Therefore, penguins can fly.",
      deductiveVerdict: "valid_unsound",
      tag: "Valid Form, False Premise",
      explanation: "The deductive structure is 100% valid, but Premise 1 is factually false (penguins and ostriches cannot fly), making it unsound."
    },
    {
      id: "ded-vu-02",
      tier: 1,
      circuit: "deductive",
      premises: [
        "All metals are liquid at room temperature.",
        "Copper is a metal."
      ],
      conclusion: "Therefore, copper is liquid at room temperature.",
      deductiveVerdict: "valid_unsound",
      tag: "Valid Form, False Premise",
      explanation: "If the premises were true, the conclusion would have to be true (valid). Because most metals are solid at room temp, it is unsound."
    },
    {
      id: "ded-vu-03",
      tier: 2,
      circuit: "deductive",
      premises: [
        "Every prime number is an odd number.",
        "2 is a prime number."
      ],
      conclusion: "Therefore, 2 is an odd number.",
      deductiveVerdict: "valid_unsound",
      tag: "Valid Form, False Math Premise",
      explanation: "Valid universal instantiation, but Premise 1 is false because 2 is an even prime\u2014so the syllogism is valid yet unsound."
    },
    {
      id: "ded-vu-04",
      tier: 2,
      circuit: "deductive",
      premises: [
        "If a planet orbits the Sun, it has at least one moon.",
        "Venus orbits the Sun."
      ],
      conclusion: "Therefore, Venus has at least one moon.",
      deductiveVerdict: "valid_unsound",
      tag: "Modus Ponens, Unsound",
      explanation: "Structurally valid Modus Ponens, but factually unsound because Premise 1 is false (Mercury and Venus have no moons)."
    },
    {
      id: "ded-vu-05",
      tier: 2,
      circuit: "deductive",
      premises: [
        "All fish live exclusively in saltwater oceans.",
        "Rainbow trout are fish."
      ],
      conclusion: "Therefore, rainbow trout live exclusively in saltwater oceans.",
      deductiveVerdict: "valid_unsound",
      tag: "Valid Form, False Premise",
      explanation: "The conclusion follows necessarily from the premises (valid), but freshwater fish disprove Premise 1 (unsound)."
    },
    {
      id: "ded-vu-06",
      tier: 3,
      circuit: "deductive",
      premises: [
        "All spiders are insects.",
        "All insects have six legs."
      ],
      conclusion: "Therefore, all spiders have six legs.",
      deductiveVerdict: "valid_unsound",
      tag: "Barbara Form, Unsound",
      explanation: "Valid transitive chain (A \u2192 B \u2192 C), but unsound because spiders are arachnids, not insects."
    },
    {
      id: "ded-vu-07",
      tier: 3,
      circuit: "deductive",
      premises: [
        "All planets in our solar system are made of solid iron.",
        "Jupiter is a planet in our solar system."
      ],
      conclusion: "Therefore, Jupiter is made of solid iron.",
      deductiveVerdict: "valid_unsound",
      tag: "Valid Form, False Premise",
      explanation: "Perfectly valid deductive form, but unsound because gas giants falsify Premise 1."
    },
    {
      id: "ded-vu-08",
      tier: 3,
      circuit: "deductive",
      premises: [
        "If a quadrilateral has four right angles, it must be a square.",
        "This rectangular doorway has four right angles."
      ],
      conclusion: "Therefore, this rectangular doorway must be a square.",
      deductiveVerdict: "valid_unsound",
      tag: "Valid Form, False Definition",
      explanation: "Valid Modus Ponens, but unsound: non-square rectangles also have four right angles, so Premise 1 is false."
    },
    // =========================================================================
    // DEDUCTIVE — INVALID (Formal logical fallacy — conclusion does NOT follow)
    // =========================================================================
    {
      id: "ded-inv-01",
      tier: 1,
      circuit: "deductive",
      premises: [
        "If it rains, the courtyard pavement gets wet.",
        "The courtyard pavement is wet."
      ],
      conclusion: "Therefore, it rained.",
      deductiveVerdict: "invalid",
      tag: "Affirming the Consequent",
      explanation: "Invalid formal fallacy: the pavement could be wet from sprinklers or a hose. Q being true does not guarantee P."
    },
    {
      id: "ded-inv-02",
      tier: 1,
      circuit: "deductive",
      premises: [
        "All dogs are mammals.",
        "All whales are mammals."
      ],
      conclusion: "Therefore, all dogs are whales.",
      deductiveVerdict: "invalid",
      tag: "Undistributed Middle",
      explanation: 'Invalid: sharing a broader category ("mammals") does not mean two subgroups overlap.'
    },
    {
      id: "ded-inv-03",
      tier: 2,
      circuit: "deductive",
      premises: [
        "If you live in Tokyo, then you live in Japan.",
        "Maya does not live in Tokyo."
      ],
      conclusion: "Therefore, Maya does not live in Japan.",
      deductiveVerdict: "invalid",
      tag: "Denying the Antecedent",
      explanation: 'Invalid fallacy: Maya could live in Osaka or Kyoto. "Not P" does not logically entail "Not Q".'
    },
    {
      id: "ded-inv-04",
      tier: 2,
      circuit: "deductive",
      premises: [
        "All squares are rectangles.",
        "Shape X is a rectangle."
      ],
      conclusion: "Therefore, Shape X is a square.",
      deductiveVerdict: "invalid",
      tag: "Converse Error",
      explanation: "Invalid: every square is a rectangle, but a rectangle does not have to have four equal sides."
    },
    {
      id: "ded-inv-05",
      tier: 2,
      circuit: "deductive",
      premises: [
        "Some musicians are software engineers.",
        "All software engineers use computers."
      ],
      conclusion: "Therefore, all musicians use computers.",
      deductiveVerdict: "invalid",
      tag: "Illicit Generalization in Syllogism",
      explanation: "Invalid: Premise 1 only refers to *some* musicians, so a conclusion about *all* musicians does not follow."
    },
    {
      id: "ded-inv-06",
      tier: 3,
      circuit: "deductive",
      premises: [
        "If a student studies every night, they pass the exam.",
        "Devon passed the exam."
      ],
      conclusion: "Therefore, Devon studied every night.",
      deductiveVerdict: "invalid",
      tag: "Affirming the Consequent",
      explanation: "Invalid: passing is guaranteed by studying every night, but Devon could have passed through prior mastery or cramming."
    },
    {
      id: "ded-inv-07",
      tier: 3,
      circuit: "deductive",
      premises: [
        "No reptiles have fur.",
        "Sharks do not have fur."
      ],
      conclusion: "Therefore, sharks are reptiles.",
      deductiveVerdict: "invalid",
      tag: "Fallacy of Exclusive / Reversed Negation",
      explanation: "Invalid: lacking fur does not place an animal inside the reptile category."
    },
    {
      id: "ded-inv-08",
      tier: 3,
      circuit: "deductive",
      premises: [
        "All roses are flowers.",
        "Some flowers fade quickly."
      ],
      conclusion: "Therefore, some roses fade quickly.",
      deductiveVerdict: "invalid",
      tag: "Undistributed Middle (True Conclusion Trap)",
      explanation: "Invalid even though the conclusion happens to be true in real life: the flowers that fade quickly might not include roses."
    },
    // =========================================================================
    // INDUCTIVE — STRONG / COGENT (Large, diverse, unbiased sample)
    // =========================================================================
    {
      id: "ind-str-01",
      tier: 1,
      circuit: "inductive",
      premises: [
        "A random survey of 2,400 voters across all 12 districts found 68% support building a new public library.",
        "The sample matched census demographics for age and income."
      ],
      conclusion: "Therefore, a majority of city voters likely support the library proposal.",
      inductiveVerdict: "strong",
      inductiveMetrics: {
        sampleSize: "n = 2,400",
        diversity: "High",
        biasRisk: "Low",
        confidence: 86
      },
      tag: "Representative Random Sample",
      explanation: "Large, randomly selected, demographically balanced sample supports a well-calibrated probabilistic conclusion."
    },
    {
      id: "ind-str-02",
      tier: 1,
      circuit: "inductive",
      premises: [
        "Engineers stress-tested 500 randomly pulled batteries from 10 different factory batches.",
        "497 batteries held over 95% capacity after 500 charge cycles."
      ],
      conclusion: "Therefore, batteries from this production line will probably retain high capacity.",
      inductiveVerdict: "strong",
      inductiveMetrics: {
        sampleSize: "n = 500 (10 batches)",
        diversity: "High",
        biasRisk: "Low",
        confidence: 91
      },
      tag: "Quality-Control Induction",
      explanation: "Random sampling across multiple batches with a consistent 99.4% pass rate yields a strong inductive inference."
    },
    {
      id: "ind-str-03",
      tier: 1,
      circuit: "inductive",
      premises: [
        "Over the past 40 years, lake ice at this weather station has melted by April 15 in 38 of 40 springs.",
        "Current spring temperatures match the 40-year average."
      ],
      conclusion: "Therefore, the lake ice will likely melt by mid-April this year.",
      inductiveVerdict: "strong",
      inductiveMetrics: {
        sampleSize: "40 years",
        diversity: "High",
        biasRisk: "Low",
        confidence: 84
      },
      tag: "Longitudinal Trend",
      explanation: "Four decades of consistent historical records under comparable conditions provide strong inductive support."
    },
    {
      id: "ind-str-04",
      tier: 2,
      circuit: "inductive",
      premises: [
        "In a double-blind trial of 1,800 patients across 15 clinics, the new allergy spray reduced symptoms in 81% of cases versus 24% on placebo.",
        "Participants varied in age, allergy severity, and region."
      ],
      conclusion: "Therefore, the spray is likely effective for most adult allergy patients.",
      inductiveVerdict: "strong",
      inductiveMetrics: {
        sampleSize: "n = 1,800 (15 clinics)",
        diversity: "High",
        biasRisk: "Low",
        confidence: 89
      },
      tag: "Controlled Clinical Induction",
      explanation: "Double-blind controls, placebo comparison, and large multi-site diversity make this a cogent inductive argument."
    },
    {
      id: "ind-str-05",
      tier: 2,
      circuit: "inductive",
      premises: [
        "Marine biologists sampled water at 90 randomly chosen coordinates across the bay during every season for 3 years.",
        "Dissolved oxygen stayed above healthy thresholds in 94% of readings."
      ],
      conclusion: "Therefore, the bay probably maintains healthy oxygen levels year-round.",
      inductiveVerdict: "strong",
      inductiveMetrics: {
        sampleSize: "90 sites \xD7 12 seasons",
        diversity: "High",
        biasRisk: "Low",
        confidence: 85
      },
      tag: "Stratified Environmental Sample",
      explanation: "Sampling across space and all seasons avoids seasonal bias and strongly supports the probabilistic claim."
    },
    {
      id: "ind-str-06",
      tier: 2,
      circuit: "inductive",
      premises: [
        "A school district randomly audited 600 student laptops from all 8 high schools.",
        "Only 3% needed hinge repairs after two years of daily use."
      ],
      conclusion: "Therefore, this laptop model is probably durable enough for district-wide rollout.",
      inductiveVerdict: "strong",
      inductiveMetrics: {
        sampleSize: "n = 600 (8 schools)",
        diversity: "High",
        biasRisk: "Low",
        confidence: 82
      },
      tag: "Cross-Site Random Audit",
      explanation: "Broad random coverage across every school in the district justifies a strong inductive forecast."
    },
    {
      id: "ind-str-07",
      tier: 3,
      circuit: "inductive",
      premises: [
        "Agronomists tested a drought-resistant wheat strain on 120 randomly assigned plots across four soil types.",
        "It outperformed standard wheat by 18% in dry conditions on 112 of the plots."
      ],
      conclusion: "Therefore, the strain will likely improve dry-season yields across similar regional farms.",
      inductiveVerdict: "strong",
      inductiveMetrics: {
        sampleSize: "120 plots (4 soils)",
        diversity: "High",
        biasRisk: "Low",
        confidence: 88
      },
      tag: "Randomized Field Trial",
      explanation: "Random plot assignment across diverse soil conditions keeps bias low and makes the inductive generalization strong."
    },
    {
      id: "ind-str-08",
      tier: 3,
      circuit: "inductive",
      premises: [
        "An independent lab benchmarked 320 randomly selected municipal buses over 18 months of city routes.",
        "Electric buses averaged 42% lower maintenance cost per mile than diesel buses."
      ],
      conclusion: "Therefore, switching similar city routes to electric buses will probably reduce maintenance costs.",
      inductiveVerdict: "strong",
      inductiveMetrics: {
        sampleSize: "320 buses (18 mo)",
        diversity: "High",
        biasRisk: "Low",
        confidence: 83
      },
      tag: "Independent Longitudinal Data",
      explanation: "Large fleet size, extended duration, and an independent evaluator yield a cogent inductive generalization."
    },
    // =========================================================================
    // INDUCTIVE — HASTY / BIASED GENERALIZATION (Tiny or biased sample)
    // =========================================================================
    {
      id: "ind-has-01",
      tier: 1,
      circuit: "inductive",
      premises: [
        "My friend bought a red hatchback and its transmission failed in the first month.",
        "My neighbor also had a red car that broke down last week."
      ],
      conclusion: "Therefore, all red cars are mechanically unreliable.",
      inductiveVerdict: "hasty",
      inductiveMetrics: {
        sampleSize: "n = 2 anecdotes",
        diversity: "Low",
        biasRisk: "High",
        confidence: 14
      },
      tag: "Hasty Generalization (Tiny Sample)",
      explanation: "Two personal anecdotes are far too small a sample to generalize about millions of vehicles."
    },
    {
      id: "ind-has-02",
      tier: 1,
      circuit: "inductive",
      premises: [
        "A reporter interviewed 15 people leaving a vegan bakery.",
        "14 of them said the city needs more plant-based restaurants."
      ],
      conclusion: "Therefore, over 90% of city residents want more plant-based restaurants.",
      inductiveVerdict: "hasty",
      inductiveMetrics: {
        sampleSize: "n = 15 (1 shop)",
        diversity: "Low",
        biasRisk: "High",
        confidence: 19
      },
      tag: "Location Selection Bias",
      explanation: "Polling customers outside a vegan bakery severely biases the sample toward people who already favor plant-based food."
    },
    {
      id: "ind-has-03",
      tier: 1,
      circuit: "inductive",
      premises: [
        "Three students in the front row finished the physics quiz in ten minutes.",
        "All three scored 100%."
      ],
      conclusion: "Therefore, the entire grade level found the physics quiz easy.",
      inductiveVerdict: "hasty",
      inductiveMetrics: {
        sampleSize: "n = 3 students",
        diversity: "Low",
        biasRisk: "High",
        confidence: 16
      },
      tag: "Hasty Generalization",
      explanation: "Three front-row students are neither large enough nor representative of an entire grade level."
    },
    {
      id: "ind-has-04",
      tier: 2,
      circuit: "inductive",
      premises: [
        "An online gaming forum posted a voluntary poll asking whether esports should replace varsity track.",
        "84% of the 400 respondents voted yes."
      ],
      conclusion: "Therefore, most high school students want esports to replace varsity track.",
      inductiveVerdict: "hasty",
      inductiveMetrics: {
        sampleSize: "n = 400 (self-selected)",
        diversity: "Low",
        biasRisk: "High",
        confidence: 22
      },
      tag: "Self-Selection Bias",
      explanation: "Even with 400 responses, a voluntary poll on a gaming forum heavily over-represents gamers and cannot generalize to all students."
    },
    {
      id: "ind-has-05",
      tier: 2,
      circuit: "inductive",
      premises: [
        "A headphone brand asked 30 paid influencers to review its new wireless earbuds.",
        "29 of them gave 5-star ratings."
      ],
      conclusion: "Therefore, everyday buyers will almost certainly rate these earbuds 5 stars.",
      inductiveVerdict: "hasty",
      inductiveMetrics: {
        sampleSize: "n = 30 (sponsored)",
        diversity: "Low",
        biasRisk: "High",
        confidence: 18
      },
      tag: "Funding / Incentive Bias",
      explanation: "Paid reviewers have a financial incentive to praise the product, making the sample strongly biased."
    },
    {
      id: "ind-has-06",
      tier: 2,
      circuit: "inductive",
      premises: [
        "A developer tested her mobile app on her own flagship phone over fast office Wi-Fi.",
        "The app never crashed during a 20-minute session."
      ],
      conclusion: "Therefore, the app will run bug-free for all users worldwide.",
      inductiveVerdict: "hasty",
      inductiveMetrics: {
        sampleSize: "n = 1 device",
        diversity: "Low",
        biasRisk: "High",
        confidence: 15
      },
      tag: "Single-Case Extrapolation",
      explanation: "Testing on a single high-end device under ideal network conditions ignores older hardware and weak connections."
    },
    {
      id: "ind-has-07",
      tier: 3,
      circuit: "inductive",
      premises: [
        "A magazine profiled five billionaire founders who dropped out of college.",
        "All five credited hands-on startups for their success."
      ],
      conclusion: "Therefore, dropping out of college generally leads to higher wealth than graduating.",
      inductiveVerdict: "hasty",
      inductiveMetrics: {
        sampleSize: "n = 5 (cherry-picked)",
        diversity: "Low",
        biasRisk: "High",
        confidence: 12
      },
      tag: "Survivorship Bias",
      explanation: "Focusing only on famous successes ignores the vast majority of dropouts who did not become billionaires."
    },
    {
      id: "ind-has-08",
      tier: 3,
      circuit: "inductive",
      premises: [
        "A transit survey polled 1,200 commuters who ride the express train at 7:00 AM.",
        "91% said they never experience afternoon bus delays."
      ],
      conclusion: "Therefore, the city bus system rarely experiences afternoon delays.",
      inductiveVerdict: "hasty",
      inductiveMetrics: {
        sampleSize: "n = 1,200 (wrong group)",
        diversity: "Low",
        biasRisk: "High",
        confidence: 20
      },
      tag: "Sampling Frame Mismatch",
      explanation: "A large sample still fails if it surveys the wrong population\u2014morning train riders cannot reliably report on afternoon buses."
    },
    {
      id: "ind-has-09",
      tier: 3,
      circuit: "inductive",
      premises: [
        "Two tourists visited Seattle in July and saw clear sunny skies all weekend.",
        "Neither of them needed an umbrella."
      ],
      conclusion: "Therefore, Seattle has dry, sunny weather throughout the year.",
      inductiveVerdict: "hasty",
      inductiveMetrics: {
        sampleSize: "2 days (July only)",
        diversity: "Low",
        biasRisk: "High",
        confidence: 17
      },
      tag: "Seasonal Hasty Generalization",
      explanation: "Two summer days cannot represent an entire year of climate patterns."
    }
  ];
  function getShiftConfig(shift) {
    if (shift === 1) {
      return {
        shift: 1,
        title: "SHIFT 01 \xB7 CALIBRATION",
        targetCount: 6,
        allowedTiers: [1, 2],
        speedWindowSec: 14
      };
    }
    if (shift === 2) {
      return {
        shift: 2,
        title: "SHIFT 02 \xB7 SOUNDNESS AUDIT",
        targetCount: 8,
        allowedTiers: [1, 2, 3],
        speedWindowSec: 12
      };
    }
    if (shift === 3) {
      return {
        shift: 3,
        title: "SHIFT 03 \xB7 FALLACY STRESS TEST",
        targetCount: 10,
        allowedTiers: [2, 3],
        speedWindowSec: 11
      };
    }
    return {
      shift,
      title: `SHIFT ${String(shift).padStart(2, "0")} \xB7 OVERCLOCK LAB`,
      targetCount: 12,
      allowedTiers: [1, 2, 3],
      speedWindowSec: Math.max(8, 12 - shift)
    };
  }

  // src/systems/gameController.ts
  var SAVE_KEY = "validity_gate_router_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    bestStreak: 0,
    highestShift: 1,
    totalProcessed: 0,
    totalCorrect: 0
  };
  var GameController = class {
    scene;
    sound;
    screen = "title";
    mode = "shift";
    shift = 1;
    score = 0;
    streak = 0;
    multiplier = 1;
    lives = 3;
    maxLives = 3;
    processed = 0;
    shiftCorrect = 0;
    shiftTarget = 6;
    bypassCharges = 3;
    maxBypassCharges = 3;
    phase = "route";
    activeCircuit = "bus";
    saveData = { ...DEFAULT_SAVE };
    deck = [];
    currentArg = null;
    feedback = null;
    packetTimer = 0;
    speedWindowSec = 14;
    paused = false;
    isTouch = false;
    // Gamepad edge-trigger state
    prevGamepadButtons = [];
    rafId = 0;
    lastTickMs = 0;
    unsubscribeAutoSave;
    // Cached DOM references
    elTitleOverlay;
    elHudBar;
    elBenchPanel;
    elModalOverlay;
    elHudShift;
    elHudProgress;
    elHudScore;
    elHudMultiplier;
    elHudShields;
    elMuteBtn;
    elMenuBtn;
    elTitleRecord;
    elStartShiftBtn;
    elStartEndlessBtn;
    elPhaseBadge;
    elSpeedBarFill;
    elSpeedBonusText;
    elPremisesList;
    elConclusionText;
    elInductiveTelemetry;
    elActionArea;
    elFeedbackArea;
    elModalTitle;
    elModalSubtitle;
    elModalStats;
    elModalPrimaryBtn;
    elModalSecondaryBtn;
    constructor(scene, sound) {
      this.scene = scene;
      this.sound = sound;
      this.isTouch = typeof window !== "undefined" && (window.matchMedia?.("(pointer: coarse)")?.matches || "ontouchstart" in window);
    }
    async init() {
      this.bindDom();
      this.bindEvents();
      await this.hydrateSave();
      this.unsubscribeAutoSave = registerAutoSave(
        () => ({
          [SAVE_KEY]: this.buildSaveSnapshot()
        }),
        { intervalMs: 12e3 }
      );
      this.registerWindowHandle();
      this.renderAll();
      this.lastTickMs = performance.now();
      const tick = (now) => {
        const dt = Math.min(0.05, Math.max(0, (now - this.lastTickMs) / 1e3));
        this.lastTickMs = now;
        if (!this.paused) {
          this.updateTimer(dt);
          this.pollGamepad();
        }
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
    async hydrateSave() {
      try {
        const raw = await loadState(SAVE_KEY, DEFAULT_SAVE);
        if (raw && typeof raw === "object") {
          this.saveData = {
            schemaVersion: 1,
            highScore: Number.isFinite(raw.highScore) ? Math.max(0, raw.highScore) : 0,
            bestStreak: Number.isFinite(raw.bestStreak) ? Math.max(0, raw.bestStreak) : 0,
            highestShift: Number.isFinite(raw.highestShift) ? Math.max(1, raw.highestShift) : 1,
            totalProcessed: Number.isFinite(raw.totalProcessed) ? Math.max(0, raw.totalProcessed) : 0,
            totalCorrect: Number.isFinite(raw.totalCorrect) ? Math.max(0, raw.totalCorrect) : 0
          };
        }
      } catch {
        this.saveData = { ...DEFAULT_SAVE };
      }
    }
    buildSaveSnapshot() {
      this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
      this.saveData.bestStreak = Math.max(this.saveData.bestStreak, this.streak);
      this.saveData.highestShift = Math.max(this.saveData.highestShift, this.shift);
      return { ...this.saveData };
    }
    persistSave() {
      const snap = this.buildSaveSnapshot();
      void saveState(SAVE_KEY, snap);
    }
    bindDom() {
      const req = (id) => {
        const el = document.getElementById(id);
        if (!el) throw new Error(`Missing DOM element #${id}`);
        return el;
      };
      this.elTitleOverlay = req("title-overlay");
      this.elHudBar = req("hud-bar");
      this.elBenchPanel = req("bench-panel");
      this.elModalOverlay = req("modal-overlay");
      this.elHudShift = req("hud-shift");
      this.elHudProgress = req("hud-progress");
      this.elHudScore = req("hud-score");
      this.elHudMultiplier = req("hud-multiplier");
      this.elHudShields = req("hud-shields");
      this.elMuteBtn = req("btn-mute");
      this.elMenuBtn = req("btn-menu");
      this.elTitleRecord = req("title-record");
      this.elStartShiftBtn = req("start-btn");
      this.elStartEndlessBtn = req("endless-btn");
      this.elPhaseBadge = req("phase-badge");
      this.elSpeedBarFill = req("speed-bar-fill");
      this.elSpeedBonusText = req("speed-bonus-text");
      this.elPremisesList = req("premises-list");
      this.elConclusionText = req("conclusion-text");
      this.elInductiveTelemetry = req("inductive-telemetry");
      this.elActionArea = req("action-area");
      this.elFeedbackArea = req("feedback-area");
      this.elModalTitle = req("modal-title");
      this.elModalSubtitle = req("modal-subtitle");
      this.elModalStats = req("modal-stats");
      this.elModalPrimaryBtn = req("modal-primary-btn");
      this.elModalSecondaryBtn = req("modal-secondary-btn");
    }
    bindEvents() {
      const unlockGesture = () => {
        this.sound.unlockAndStartBgm();
      };
      window.addEventListener("pointerdown", unlockGesture, { passive: true });
      window.addEventListener("keydown", unlockGesture, { passive: true });
      this.elStartShiftBtn.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.playClick();
        this.startNewGame("shift");
      });
      this.elStartEndlessBtn.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.playClick();
        this.startNewGame("endless");
      });
      this.elMuteBtn.addEventListener("click", () => {
        const muted = this.sound.toggleMute();
        this.updateMuteButton(muted);
      });
      this.elMenuBtn.addEventListener("click", () => {
        this.sound.playClick();
        this.returnToTitle();
      });
      this.elModalPrimaryBtn.addEventListener("click", () => {
        this.sound.playClick();
        if (this.screen === "shift_clear") {
          this.startShift(this.shift + 1);
        } else {
          this.startNewGame(this.mode);
        }
      });
      this.elModalSecondaryBtn.addEventListener("click", () => {
        this.sound.playClick();
        this.returnToTitle();
      });
      this.elActionArea.addEventListener("click", (e) => {
        const target = e.target.closest("button[data-action]");
        if (!target || target.disabled) return;
        this.handleAction(target.dataset.action || "");
      });
      this.elFeedbackArea.addEventListener("click", (e) => {
        const target = e.target.closest("button[data-action]");
        if (!target) return;
        if (target.dataset.action === "next") {
          this.sound.playClick();
          this.advanceAfterFeedback();
        }
      });
      window.addEventListener("keydown", (e) => {
        if (e.repeat) return;
        const key = e.key.toLowerCase();
        if (key === "m") {
          const muted = this.sound.toggleMute();
          this.updateMuteButton(muted);
          return;
        }
        if (this.screen === "title") {
          if (key === "enter" || key === " ") {
            e.preventDefault();
            this.sound.unlockAndStartBgm();
            this.sound.playClick();
            this.startNewGame("shift");
          }
          return;
        }
        if (this.screen === "shift_clear" || this.screen === "gameover") {
          if (key === "enter" || key === " ") {
            e.preventDefault();
            this.elModalPrimaryBtn.click();
          }
          return;
        }
        if (this.screen !== "playing") return;
        if (this.phase === "route") {
          if (key === "1" || key === "arrowup" || key === "w") {
            e.preventDefault();
            this.handleAction("route:deductive");
          } else if (key === "2" || key === "arrowdown" || key === "s") {
            e.preventDefault();
            this.handleAction("route:inductive");
          } else if (key === "b" || key === " ") {
            e.preventDefault();
            this.handleAction("bypass");
          }
        } else if (this.phase === "deductive_eval") {
          if (key === "1") {
            this.handleAction("ded:valid_sound");
          } else if (key === "2") {
            this.handleAction("ded:valid_unsound");
          } else if (key === "3") {
            this.handleAction("ded:invalid");
          } else if (key === "b") {
            this.handleAction("bypass");
          }
        } else if (this.phase === "inductive_eval") {
          if (key === "1") {
            this.handleAction("ind:strong");
          } else if (key === "2") {
            this.handleAction("ind:hasty");
          } else if (key === "b") {
            this.handleAction("bypass");
          }
        } else if (this.phase === "feedback") {
          if (key === "enter" || key === " ") {
            e.preventDefault();
            this.sound.playClick();
            this.advanceAfterFeedback();
          }
        }
      });
    }
    pollGamepad() {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads?.[0];
      if (!pad) return;
      const pressed = (idx) => {
        const cur = Boolean(pad.buttons[idx]?.pressed);
        const prev = Boolean(this.prevGamepadButtons[idx]);
        return cur && !prev;
      };
      if (this.screen === "title" && (pressed(0) || pressed(9))) {
        this.sound.unlockAndStartBgm();
        this.startNewGame("shift");
      } else if ((this.screen === "shift_clear" || this.screen === "gameover") && pressed(0)) {
        this.elModalPrimaryBtn.click();
      } else if (this.screen === "playing") {
        if (this.phase === "route") {
          if (pressed(12) || pressed(3)) this.handleAction("route:deductive");
          else if (pressed(13) || pressed(0)) this.handleAction("route:inductive");
          else if (pressed(2) || pressed(1)) this.handleAction("bypass");
        } else if (this.phase === "deductive_eval") {
          if (pressed(0)) this.handleAction("ded:valid_sound");
          else if (pressed(2)) this.handleAction("ded:valid_unsound");
          else if (pressed(1)) this.handleAction("ded:invalid");
        } else if (this.phase === "inductive_eval") {
          if (pressed(0)) this.handleAction("ind:strong");
          else if (pressed(1)) this.handleAction("ind:hasty");
        } else if (this.phase === "feedback") {
          if (pressed(0) || pressed(9)) this.advanceAfterFeedback();
        }
      }
      this.prevGamepadButtons = pad.buttons.map((b) => Boolean(b.pressed));
    }
    updateMuteButton(muted) {
      this.elMuteBtn.textContent = muted ? "AUDIO OFF" : "AUDIO ON";
      this.elMuteBtn.classList.toggle("is-muted", muted);
    }
    startNewGame(mode) {
      this.mode = mode;
      this.score = 0;
      this.streak = 0;
      this.multiplier = 1;
      this.lives = this.maxLives;
      this.bypassCharges = this.maxBypassCharges;
      this.startShift(1);
    }
    startShift(shiftNum) {
      this.shift = shiftNum;
      const cfg = getShiftConfig(shiftNum);
      this.shiftTarget = this.mode === "shift" ? cfg.targetCount : 999;
      this.speedWindowSec = cfg.speedWindowSec;
      this.processed = 0;
      this.shiftCorrect = 0;
      this.lives = this.maxLives;
      this.bypassCharges = this.maxBypassCharges;
      this.screen = "playing";
      this.feedback = null;
      this.deck = this.buildShuffledDeck(cfg.allowedTiers);
      this.loadNextArgument();
      this.renderAll();
    }
    buildShuffledDeck(allowedTiers) {
      const pool = ARGUMENT_BANK.filter((item) => allowedTiers.includes(item.tier));
      const ded = pool.filter((a) => a.circuit === "deductive");
      const ind = pool.filter((a) => a.circuit === "inductive");
      this.shuffle(ded);
      this.shuffle(ind);
      const combined = [];
      const maxLen = Math.max(ded.length, ind.length);
      for (let i = 0; i < maxLen; i++) {
        const pair = [];
        if (ded[i]) pair.push(ded[i]);
        if (ind[i]) pair.push(ind[i]);
        if (Math.random() < 0.5) pair.reverse();
        combined.push(...pair);
      }
      return combined;
    }
    shuffle(arr) {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
    }
    loadNextArgument() {
      if (this.deck.length === 0) {
        const cfg = getShiftConfig(this.shift);
        this.deck = this.buildShuffledDeck(cfg.allowedTiers);
      }
      this.currentArg = this.deck.shift() || ARGUMENT_BANK[0];
      this.phase = "route";
      this.activeCircuit = "bus";
      this.feedback = null;
      this.packetTimer = 0;
      this.scene.presentNewPacket();
      this.renderAll();
    }
    handleAction(action) {
      if (this.screen !== "playing" || !this.currentArg) return;
      if (action === "bypass") {
        this.triggerEmergencyBypass();
        return;
      }
      if (this.phase === "route" && action.startsWith("route:")) {
        const chosen = action.split(":")[1];
        this.evaluateRoute(chosen);
        return;
      }
      if (this.phase === "deductive_eval" && action.startsWith("ded:")) {
        const verdict = action.split(":")[1];
        this.evaluateDeductive(verdict);
        return;
      }
      if (this.phase === "inductive_eval" && action.startsWith("ind:")) {
        const verdict = action.split(":")[1];
        this.evaluateInductive(verdict);
      }
    }
    evaluateRoute(chosen) {
      if (!this.currentArg) return;
      if (chosen === this.currentArg.circuit) {
        this.activeCircuit = chosen;
        this.sound.playRoute(chosen);
        if (chosen === "deductive") {
          this.phase = "deductive_eval";
          this.scene.routePacket("deductive");
        } else {
          this.phase = "inductive_eval";
          const conf = this.currentArg.inductiveMetrics?.confidence ?? 50;
          this.scene.routePacket("inductive", conf);
          this.sound.playNeedleSweep(conf);
        }
        this.renderAll();
      } else {
        this.registerError(
          true,
          chosen === "deductive" ? "MISROUTED TO DEDUCTIVE" : "MISROUTED TO INDUCTIVE",
          this.currentArg.circuit === "deductive" ? `This argument uses top-down formal rules (${this.currentArg.tag}), so it belongs in the Deductive Circuit.` : `This argument generalizes from sample observations (${this.currentArg.tag}), so it belongs in the Inductive Circuit.`
        );
      }
    }
    evaluateDeductive(verdict) {
      if (!this.currentArg) return;
      const expected = this.currentArg.deductiveVerdict;
      if (verdict === expected) {
        const validityPass = expected !== "invalid";
        const soundnessPass = expected === "valid_sound";
        this.scene.showCorrectOutcome("deductive", { validityPass, soundnessPass });
        this.registerCorrect(
          expected === "valid_sound" ? "VALID & SOUND \xB7 GATE CLEARED" : expected === "valid_unsound" ? "VALID, UNSOUND \xB7 FLAGGED" : "INVALID FORM \xB7 BLOCKED"
        );
      } else {
        const expectedLabel = expected === "valid_sound" ? "Valid & Sound" : expected === "valid_unsound" ? "Valid, Unsound" : "Invalid";
        this.registerError(
          false,
          `GATE FAULT \xB7 EXPECTED ${expectedLabel.toUpperCase()}`,
          this.currentArg.explanation
        );
      }
    }
    evaluateInductive(verdict) {
      if (!this.currentArg) return;
      const expected = this.currentArg.inductiveVerdict;
      if (verdict === expected) {
        this.scene.showCorrectOutcome("inductive", { cogencyPass: expected === "strong" });
        this.registerCorrect(
          expected === "strong" ? "STRONG / COGENT \xB7 VERIFIED" : "HASTY / BIASED \xB7 QUARANTINED"
        );
      } else {
        const expectedLabel = expected === "strong" ? "Strong / Cogent" : "Hasty / Biased";
        this.registerError(
          false,
          `GAUGE FAULT \xB7 EXPECTED ${expectedLabel.toUpperCase()}`,
          this.currentArg.explanation
        );
      }
    }
    triggerEmergencyBypass() {
      if (this.bypassCharges <= 0 || !this.currentArg) return;
      if (this.phase !== "route" && this.phase !== "deductive_eval" && this.phase !== "inductive_eval") {
        return;
      }
      this.bypassCharges -= 1;
      this.activeCircuit = "sandbox";
      this.sound.playBypass();
      this.scene.showBypassOutcome();
      this.vibrate(15);
      this.phase = "feedback";
      this.feedback = {
        outcome: "bypass",
        title: "SANDBOX BUFFER ENGAGED",
        tag: this.currentArg.tag,
        detail: `Packet safely diverted without breaking your x${this.multiplier} chain. (${this.currentArg.explanation})`,
        pointsAwarded: 0,
        speedBonus: 0
      };
      this.renderAll();
    }
    computeSpeedBonus() {
      const ratio = Math.max(0, 1 - this.packetTimer / this.speedWindowSec);
      return Math.round(ratio * 15) * 10;
    }
    registerCorrect(title) {
      if (!this.currentArg) return;
      this.streak += 1;
      this.multiplier = Math.min(5, 1 + Math.floor(this.streak / 2));
      const basePoints = 100 * this.multiplier;
      const speedBonus = this.computeSpeedBonus();
      const total = basePoints + speedBonus;
      this.score += total;
      this.processed += 1;
      this.shiftCorrect += 1;
      this.saveData.totalProcessed += 1;
      this.saveData.totalCorrect += 1;
      if (this.streak > 0 && this.streak % 5 === 0 && this.bypassCharges < this.maxBypassCharges) {
        this.bypassCharges += 1;
      }
      if (this.mode === "endless" && this.streak > 0 && this.streak % 8 === 0 && this.lives < this.maxLives) {
        this.lives += 1;
      }
      this.sound.playValid(this.streak);
      this.vibrate(12);
      this.persistSave();
      this.phase = "feedback";
      this.feedback = {
        outcome: "correct",
        title,
        tag: this.currentArg.tag,
        detail: this.currentArg.explanation,
        pointsAwarded: total,
        speedBonus
      };
      this.renderAll();
    }
    registerError(atRouter, title, detail) {
      if (!this.currentArg) return;
      this.streak = 0;
      this.multiplier = 1;
      this.lives = Math.max(0, this.lives - 1);
      this.saveData.totalProcessed += 1;
      this.scene.showErrorOutcome(atRouter);
      this.sound.playError();
      this.vibrate(30);
      this.persistSave();
      this.phase = "feedback";
      this.feedback = {
        outcome: "error",
        title,
        tag: this.currentArg.tag,
        detail,
        pointsAwarded: 0,
        speedBonus: 0
      };
      this.renderAll();
    }
    advanceAfterFeedback() {
      if (this.lives <= 0) {
        this.screen = "gameover";
        this.sound.playGameOver();
        this.persistSave();
        this.renderAll();
        return;
      }
      if (this.mode === "shift" && this.processed >= this.shiftTarget) {
        this.screen = "shift_clear";
        this.sound.playShiftClear();
        this.persistSave();
        this.renderAll();
        return;
      }
      this.loadNextArgument();
    }
    returnToTitle() {
      this.screen = "title";
      this.currentArg = null;
      this.feedback = null;
      this.scene.resetToTitle();
      this.renderAll();
    }
    updateTimer(dt) {
      if (this.screen !== "playing") return;
      if (this.phase === "route" || this.phase === "deductive_eval" || this.phase === "inductive_eval") {
        this.packetTimer += dt;
        const ratio = Math.max(0, 1 - this.packetTimer / this.speedWindowSec);
        this.elSpeedBarFill.style.width = `${Math.round(ratio * 100)}%`;
        const bonus = this.computeSpeedBonus();
        this.elSpeedBonusText.textContent = bonus > 0 ? `+${bonus} SPEED` : "STANDARD";
      }
    }
    vibrate(ms) {
      try {
        navigator.vibrate?.(ms);
      } catch {
      }
    }
    renderAll() {
      this.updateMuteButton(this.sound.isMuted());
      this.elTitleOverlay.classList.toggle("hidden", this.screen !== "title");
      this.elHudBar.classList.toggle("hidden", this.screen === "title");
      this.elBenchPanel.classList.toggle("hidden", this.screen !== "playing");
      this.elModalOverlay.classList.toggle(
        "hidden",
        this.screen !== "shift_clear" && this.screen !== "gameover"
      );
      if (this.screen === "title") {
        if (this.saveData.highScore > 0) {
          this.elTitleRecord.textContent = `BEST SCORE: ${this.saveData.highScore.toLocaleString()}  \xB7  MAX CHAIN: ${this.saveData.bestStreak}`;
          this.elTitleRecord.classList.remove("hidden");
        } else {
          this.elTitleRecord.classList.add("hidden");
        }
        return;
      }
      const cfg = getShiftConfig(this.shift);
      this.elHudShift.textContent = this.mode === "shift" ? cfg.title : "ENDLESS LAB";
      this.elHudProgress.textContent = this.mode === "shift" ? `PACKETS ${this.processed}/${this.shiftTarget}` : `CLEARED ${this.processed}`;
      this.elHudScore.textContent = `SCORE ${this.score.toLocaleString()}`;
      this.elHudMultiplier.textContent = `x${this.multiplier} \xB7 ${this.streak} CHAIN`;
      this.elHudMultiplier.classList.toggle("is-hot", this.multiplier >= 3);
      this.elHudShields.innerHTML = Array.from({ length: this.maxLives }, (_, i) => {
        const intact = i < this.lives;
        return `<span class="shield-cell ${intact ? "intact" : "damaged"}" aria-label="${intact ? "Circuit OK" : "Fault"}"></span>`;
      }).join("");
      if (this.screen === "shift_clear" || this.screen === "gameover") {
        this.renderModal();
        return;
      }
      this.renderBench();
    }
    renderBench() {
      if (!this.currentArg) return;
      const arg = this.currentArg;
      const kbd = !this.isTouch;
      if (this.phase === "route") {
        this.elPhaseBadge.textContent = "STEP 1 \xB7 ROUTE CIRCUIT";
        this.elPhaseBadge.className = "phase-badge phase-route";
      } else if (this.phase === "deductive_eval") {
        this.elPhaseBadge.textContent = "STEP 2 \xB7 DEDUCTIVE GATES";
        this.elPhaseBadge.className = "phase-badge phase-ded";
      } else if (this.phase === "inductive_eval") {
        this.elPhaseBadge.textContent = "STEP 2 \xB7 INDUCTIVE GAUGE";
        this.elPhaseBadge.className = "phase-badge phase-ind";
      } else if (this.phase === "feedback") {
        const out = this.feedback?.outcome;
        this.elPhaseBadge.textContent = out === "correct" ? "CIRCUIT VERIFIED" : out === "bypass" ? "SANDBOX DIVERTED" : "CIRCUIT FAULT";
        this.elPhaseBadge.className = `phase-badge ${out === "correct" ? "phase-pass" : out === "bypass" ? "phase-bypass" : "phase-fail"}`;
      }
      this.elPremisesList.innerHTML = arg.premises.map(
        (p, idx) => `<div class="premise-row"><span class="premise-num">P${idx + 1}</span><span>${this.escapeHtml(p)}</span></div>`
      ).join("");
      this.elConclusionText.textContent = arg.conclusion;
      const showTelemetry = arg.circuit === "inductive" && arg.inductiveMetrics && (this.phase === "inductive_eval" || this.phase === "feedback");
      if (showTelemetry && arg.inductiveMetrics) {
        const m = arg.inductiveMetrics;
        const confClass = m.confidence >= 65 ? "val-good" : "val-bad";
        const biasClass = m.biasRisk === "Low" ? "val-good" : "val-bad";
        this.elInductiveTelemetry.innerHTML = `
        <div class="telemetry-chip"><span class="t-lbl">SAMPLE</span><span class="t-val">${this.escapeHtml(m.sampleSize)}</span></div>
        <div class="telemetry-chip"><span class="t-lbl">DIVERSITY</span><span class="t-val ${m.diversity === "High" ? "val-good" : "val-bad"}">${m.diversity}</span></div>
        <div class="telemetry-chip"><span class="t-lbl">BIAS RISK</span><span class="t-val ${biasClass}">${m.biasRisk}</span></div>
        <div class="telemetry-chip"><span class="t-lbl">PROBABILITY</span><span class="t-val ${confClass}">${m.confidence}%</span></div>
      `;
        this.elInductiveTelemetry.classList.remove("hidden");
      } else {
        this.elInductiveTelemetry.classList.add("hidden");
      }
      if (this.phase === "feedback" && this.feedback) {
        this.elActionArea.classList.add("hidden");
        this.elFeedbackArea.classList.remove("hidden");
        const f = this.feedback;
        const ptsHtml = f.pointsAwarded > 0 ? `<span class="fb-points">+${f.pointsAwarded} PTS${f.speedBonus > 0 ? ` (+${f.speedBonus} SPEED)` : ""}</span>` : "";
        this.elFeedbackArea.className = `feedback-area fb-${f.outcome}`;
        this.elFeedbackArea.innerHTML = `
        <div class="fb-head">
          <div class="fb-title-group">
            <span class="fb-title">${this.escapeHtml(f.title)}</span>
            <span class="fb-tag">${this.escapeHtml(f.tag)}</span>
          </div>
          ${ptsHtml}
        </div>
        <p class="fb-detail">${this.escapeHtml(f.detail)}</p>
        <button class="btn-primary fb-next-btn" data-action="next">
          ${this.lives <= 0 ? "VIEW DIAGNOSTIC REPORT" : this.mode === "shift" && this.processed >= this.shiftTarget ? "COMPLETE SHIFT" : "NEXT PACKET"}
          ${kbd ? '<span class="kbd-hint">SPACE</span>' : ""}
        </button>
      `;
        return;
      }
      this.elFeedbackArea.classList.add("hidden");
      this.elActionArea.classList.remove("hidden");
      const bypassBtnHtml = `
      <button class="btn-bypass" data-action="bypass" ${this.bypassCharges <= 0 ? "disabled" : ""}>
        <span class="btn-main">SANDBOX BYPASS (${this.bypassCharges})</span>
        ${kbd ? '<span class="kbd-hint">B</span>' : ""}
      </button>
    `;
      if (this.phase === "route") {
        this.elActionArea.innerHTML = `
        <div class="action-grid cols-2">
          <button class="btn-circuit btn-deductive" data-action="route:deductive">
            <div class="btn-top">
              <span class="btn-main">TOP-DOWN DEDUCTIVE</span>
              ${kbd ? '<span class="kbd-hint">1 / \u2191</span>' : ""}
            </div>
            <span class="btn-sub">Formal rules &amp; syllogisms \u2192 guaranteed conclusion</span>
          </button>
          <button class="btn-circuit btn-inductive" data-action="route:inductive">
            <div class="btn-top">
              <span class="btn-main">BOTTOM-UP INDUCTIVE</span>
              ${kbd ? '<span class="kbd-hint">2 / \u2193</span>' : ""}
            </div>
            <span class="btn-sub">Samples &amp; observations \u2192 probable conclusion</span>
          </button>
        </div>
        <div class="bypass-row">${bypassBtnHtml}</div>
      `;
      } else if (this.phase === "deductive_eval") {
        this.elActionArea.innerHTML = `
        <div class="action-grid cols-3">
          <button class="btn-gate gate-green" data-action="ded:valid_sound">
            <div class="btn-top">
              <span class="btn-main">VALID &amp; SOUND</span>
              ${kbd ? '<span class="kbd-hint">1</span>' : ""}
            </div>
            <div class="gate-leds">
              <span class="led led-pass">VALID \u2713</span>
              <span class="led led-pass">TRUE PREMISES \u2713</span>
            </div>
          </button>
          <button class="btn-gate gate-cyan" data-action="ded:valid_unsound">
            <div class="btn-top">
              <span class="btn-main">VALID, UNSOUND</span>
              ${kbd ? '<span class="kbd-hint">2</span>' : ""}
            </div>
            <div class="gate-leds">
              <span class="led led-pass">VALID \u2713</span>
              <span class="led led-fail">FALSE PREMISE \u2717</span>
            </div>
          </button>
          <button class="btn-gate gate-red" data-action="ded:invalid">
            <div class="btn-top">
              <span class="btn-main">INVALID FORM</span>
              ${kbd ? '<span class="kbd-hint">3</span>' : ""}
            </div>
            <div class="gate-leds">
              <span class="led led-fail">LOGIC FLAW \u2717</span>
              <span class="led led-fail">UNSOUND \u2717</span>
            </div>
          </button>
        </div>
        <div class="bypass-row">${bypassBtnHtml}</div>
      `;
      } else if (this.phase === "inductive_eval") {
        this.elActionArea.innerHTML = `
        <div class="action-grid cols-2">
          <button class="btn-gate gate-green" data-action="ind:strong">
            <div class="btn-top">
              <span class="btn-main">STRONG / COGENT</span>
              ${kbd ? '<span class="kbd-hint">1</span>' : ""}
            </div>
            <span class="btn-sub">Large, diverse, low-bias sample supports claim</span>
          </button>
          <button class="btn-gate gate-red" data-action="ind:hasty">
            <div class="btn-top">
              <span class="btn-main">HASTY / BIASED</span>
              ${kbd ? '<span class="kbd-hint">2</span>' : ""}
            </div>
            <span class="btn-sub">Tiny, cherry-picked, or biased sample</span>
          </button>
        </div>
        <div class="bypass-row">${bypassBtnHtml}</div>
      `;
      }
    }
    renderModal() {
      const isClear = this.screen === "shift_clear";
      this.elModalTitle.textContent = isClear ? `SHIFT ${String(this.shift).padStart(2, "0")} COMPLETE` : "CIRCUIT OVERLOAD";
      this.elModalTitle.className = isClear ? "modal-title title-pass" : "modal-title title-fail";
      this.elModalSubtitle.textContent = isClear ? "All reasoning packets verified within tolerance. Ready for higher-tier arguments." : "Three logic faults tripped the breaker. Recalibrate and run the bench again.";
      const accuracy = this.saveData.totalProcessed > 0 ? Math.round(this.saveData.totalCorrect / this.saveData.totalProcessed * 100) : 100;
      this.elModalStats.innerHTML = `
      <div class="stat-box"><span class="stat-lbl">SCORE</span><span class="stat-val">${this.score.toLocaleString()}</span></div>
      <div class="stat-box"><span class="stat-lbl">BEST SCORE</span><span class="stat-val">${Math.max(this.saveData.highScore, this.score).toLocaleString()}</span></div>
      <div class="stat-box"><span class="stat-lbl">BEST CHAIN</span><span class="stat-val">${Math.max(this.saveData.bestStreak, this.streak)}</span></div>
      <div class="stat-box"><span class="stat-lbl">LAB ACCURACY</span><span class="stat-val">${accuracy}%</span></div>
    `;
      this.elModalPrimaryBtn.textContent = isClear ? `START SHIFT ${String(this.shift + 1).padStart(2, "0")}` : "RETRY BENCH";
      this.elModalSecondaryBtn.textContent = "MAIN BENCH";
    }
    escapeHtml(str) {
      return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }
    getSnapshot() {
      return {
        screen: this.screen,
        mode: this.mode,
        shift: this.shift,
        score: this.score,
        highScore: Math.max(this.saveData.highScore, this.score),
        streak: this.streak,
        bestStreak: Math.max(this.saveData.bestStreak, this.streak),
        multiplier: this.multiplier,
        lives: this.lives,
        maxLives: this.maxLives,
        processed: this.processed,
        shiftTarget: this.shiftTarget,
        bypassCharges: this.bypassCharges,
        maxBypassCharges: this.maxBypassCharges,
        phase: this.phase,
        currentArgumentId: this.currentArg?.id ?? null,
        player: {
          activeCircuit: this.activeCircuit,
          streak: this.streak,
          score: this.score
        }
      };
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.getSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.updateTimer(dt);
            self.scene.stepSim(dt);
          }
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
          self.lastTickMs = performance.now();
        }
      };
    }
    dispose() {
      cancelAnimationFrame(this.rafId);
      this.unsubscribeAutoSave?.();
      this.sound.dispose();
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

  // src/systems/sound.ts
  var LabSound = class {
    audio;
    bgmLoaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.28,
        sfxVolume: 0.65,
        muteStorageKey: "validity_gate_router_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async preload() {
      try {
        const res = await this.audio.load({
          lab_bgm: "assets/audio/lab_bgm.mp3"
        });
        this.bgmLoaded = res.loaded.includes("lab_bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("lab_bgm", { loop: true, volume: 0.28, fadeMs: 900 });
      }
    }
    toggleMute() {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      if (!muted && this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("lab_bgm", { loop: true, volume: 0.28, fadeMs: 600 });
      }
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
    getCtxAndOut() {
      if (this.audio.isMuted()) return null;
      this.audio.unlock();
      const ctx = this.audio.context;
      const out = this.audio.sfxGain;
      if (!ctx || !out || ctx.state === "suspended") return null;
      return { ctx, out };
    }
    playClick() {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(920, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.045);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.05);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.055);
    }
    playRoute(circuit) {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const base = circuit === "deductive" ? 440 : 330;
      const target = circuit === "deductive" ? 660 : 495;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(target, now + 0.14);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.22, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.17);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.18);
    }
    playNeedleSweep(confidence) {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      const endFreq = 240 + confidence / 100 * 520;
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.24);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.26);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.27);
    }
    playValid(streak) {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const semitoneBoost = Math.min(streak, 8) * 0.5;
      const pitchMult = Math.pow(2, semitoneBoost / 12);
      const freqs = [523.25 * pitchMult, 659.25 * pitchMult, 783.99 * pitchMult];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === 2 ? "triangle" : "sine";
        const t = now + idx * 0.045;
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.18, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.28);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.3);
      });
    }
    playError() {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc1.type = "sawtooth";
      osc2.type = "square";
      osc1.frequency.setValueAtTime(165, now);
      osc1.frequency.linearRampToValueAtTime(112, now + 0.28);
      osc2.frequency.setValueAtTime(157, now);
      osc2.frequency.linearRampToValueAtTime(104, now + 0.28);
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(900, now);
      filter.frequency.exponentialRampToValueAtTime(260, now + 0.28);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.31);
      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.32);
      osc2.stop(now + 0.32);
    }
    playBypass() {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(680, now);
      osc.frequency.exponentialRampToValueAtTime(260, now + 0.26);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.2, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.29);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.3);
    }
    playShiftClear() {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        const t = now + idx * 0.085;
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.2, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.36);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.38);
      });
    }
    playGameOver() {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const notes = [330, 277.18, 220, 164.81];
      notes.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        const t = now + idx * 0.11;
        osc.frequency.setValueAtTime(f, t);
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(650, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.15, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.32);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.34);
      });
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/main.ts
  async function boot() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const sound = new LabSound();
    void sound.preload();
    let controller = null;
    const benchScene = new BenchScene(() => {
      if (!controller) {
        controller = new GameController(benchScene, sound);
        void controller.init();
      }
    });
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-canvas-host",
      backgroundColor: "#070d19",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [benchScene]
    };
    const game = new import_phaser2.default.Game(config);
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    }
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXFxUHo5cS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQmVuY2hTY2VuZS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9kYXRhL2FyZ3VtZW50cy50cyIsICIuLi9zcmMvc3lzdGVtcy9nYW1lQ29udHJvbGxlci50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9zeXN0ZW1zL3NvdW5kLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEJlbmNoU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9CZW5jaFNjZW5lJztcbmltcG9ydCB7IEdhbWVDb250cm9sbGVyIH0gZnJvbSAnLi9zeXN0ZW1zL2dhbWVDb250cm9sbGVyJztcbmltcG9ydCB7IExhYlNvdW5kIH0gZnJvbSAnLi9zeXN0ZW1zL3NvdW5kJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBmb3IgbG9jYWwgT0ZMIGZvbnRzIHNvIENhbnZhcy9QaGFzZXIgbGFiZWxzIHJlbmRlciBjbGVhbmx5XG4gIHRyeSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIHByb2NlZWQgd2l0aCBmYWxsYmFjayBmb250XG4gIH1cblxuICBjb25zdCBzb3VuZCA9IG5ldyBMYWJTb3VuZCgpO1xuICB2b2lkIHNvdW5kLnByZWxvYWQoKTtcblxuICBsZXQgY29udHJvbGxlcjogR2FtZUNvbnRyb2xsZXIgfCBudWxsID0gbnVsbDtcblxuICBjb25zdCBiZW5jaFNjZW5lID0gbmV3IEJlbmNoU2NlbmUoKCkgPT4ge1xuICAgIGlmICghY29udHJvbGxlcikge1xuICAgICAgY29udHJvbGxlciA9IG5ldyBHYW1lQ29udHJvbGxlcihiZW5jaFNjZW5lLCBzb3VuZCk7XG4gICAgICB2b2lkIGNvbnRyb2xsZXIuaW5pdCgpO1xuICAgIH1cbiAgfSk7XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY2FudmFzLWhvc3QnLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNzBkMTknLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbYmVuY2hTY2VuZV0sXG4gIH07XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4gIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICBpZiAoY2FudmFzKSB7XG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIH0pO1xuICB9XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB0eXBlIHsgQ2lyY3VpdFR5cGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBWZWMyIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTcGFya1BhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBBbWJpZW50UHVsc2Uge1xuICBicmFuY2g6ICdkZWQnIHwgJ2luZCcgfCAnaW4nO1xuICB0OiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG59XG5cbmV4cG9ydCB0eXBlIEdhdGVTdGF0ZSA9ICdpZGxlJyB8ICdhY3RpdmUnIHwgJ3Bhc3MnIHwgJ2ZhaWwnO1xuXG5leHBvcnQgY2xhc3MgQmVuY2hTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYmdJbWFnZT86IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB0cmFjZUdmeD86IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBkeW5hbWljR2Z4PzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGxhYmVsczogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuXG4gIHByaXZhdGUgd2lkdGhQeCA9IDEyODA7XG4gIHByaXZhdGUgaGVpZ2h0UHggPSA3MjA7XG5cbiAgLy8gQ2lyY3VpdCB3YXlwb2ludCBwYXRoc1xuICBwcml2YXRlIGlucHV0UGF0aDogVmVjMltdID0gW107XG4gIHByaXZhdGUgZGVkUGF0aDogVmVjMltdID0gW107XG4gIHByaXZhdGUgaW5kUGF0aDogVmVjMltdID0gW107XG4gIHByaXZhdGUgYnlwYXNzUGF0aDogVmVjMltdID0gW107XG5cbiAgLy8gS2V5IG5vZGUgcG9zaXRpb25zXG4gIHByaXZhdGUgcm91dGVyUG9zOiBWZWMyID0geyB4OiAyNjAsIHk6IDM2MCB9O1xuICBwcml2YXRlIHZhbGlkaXR5R2F0ZVBvczogVmVjMiA9IHsgeDogNjQwLCB5OiAxNzAgfTtcbiAgcHJpdmF0ZSBzb3VuZG5lc3NHYXRlUG9zOiBWZWMyID0geyB4OiA5NjAsIHk6IDE3MCB9O1xuICBwcml2YXRlIGdhdWdlUG9zOiBWZWMyID0geyB4OiA2ODAsIHk6IDU1MCB9O1xuICBwcml2YXRlIGNvZ2VuY3lHYXRlUG9zOiBWZWMyID0geyB4OiA5NjAsIHk6IDU1MCB9O1xuICBwcml2YXRlIHNhbmRib3hQb3M6IFZlYzIgPSB7IHg6IDI2MCwgeTogNjAwIH07XG4gIHByaXZhdGUgb3V0cHV0UG9zOiBWZWMyID0geyB4OiAxMTgwLCB5OiAzNjAgfTtcblxuICAvLyBEeW5hbWljIHZpc3VhbCBzdGF0ZVxuICBwcml2YXRlIGFjdGl2ZUJyYW5jaDogJ25vbmUnIHwgJ2RlZHVjdGl2ZScgfCAnaW5kdWN0aXZlJyB8ICdzYW5kYm94JyA9ICdub25lJztcbiAgcHJpdmF0ZSB2YWxpZGl0eVN0YXRlOiBHYXRlU3RhdGUgPSAnaWRsZSc7XG4gIHByaXZhdGUgc291bmRuZXNzU3RhdGU6IEdhdGVTdGF0ZSA9ICdpZGxlJztcbiAgcHJpdmF0ZSBjb2dlbmN5U3RhdGU6IEdhdGVTdGF0ZSA9ICdpZGxlJztcblxuICAvLyBEYXRhIHBhY2tldCB0cmF2ZWxcbiAgcHJpdmF0ZSBwYWNrZXRWaXNpYmxlID0gZmFsc2U7XG4gIHByaXZhdGUgcGFja2V0UGF0aDogVmVjMltdID0gW107XG4gIHByaXZhdGUgcGFja2V0UHJvZ3Jlc3MgPSAwO1xuICBwcml2YXRlIHBhY2tldENvbG9yID0gMHgyMmQzZWU7XG4gIHByaXZhdGUgcGFja2V0VGFyZ2V0UHJvZ3Jlc3MgPSAxO1xuICBwcml2YXRlIHBhY2tldFNwZWVkID0gMi40O1xuICBwcml2YXRlIHBhY2tldFBvczogVmVjMiA9IHsgeDogMCwgeTogMCB9O1xuXG4gIC8vIFByb2JhYmlsaXR5IG5lZWRsZSBnYXVnZSAoMC4uMTAwKVxuICBwcml2YXRlIG5lZWRsZVZhbHVlID0gNTA7XG4gIHByaXZhdGUgbmVlZGxlVGFyZ2V0ID0gNTA7XG4gIHByaXZhdGUgbmVlZGxlVmVsb2NpdHkgPSAwO1xuXG4gIC8vIEFtYmllbnQgJiBwYXJ0aWNsZXNcbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSBzcGFya3M6IFNwYXJrUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIHB1bHNlczogQW1iaWVudFB1bHNlW10gPSBbXTtcbiAgcHJpdmF0ZSBzaGFrZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBzaGFrZUludGVuc2l0eSA9IDA7XG5cbiAgcHJpdmF0ZSBvblJlYWR5Q2I/OiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKG9uUmVhZHk/OiAoKSA9PiB2b2lkKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdCZW5jaFNjZW5lJyB9KTtcbiAgICB0aGlzLm9uUmVhZHlDYiA9IG9uUmVhZHk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdiZ19wY2InKSkge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKCdiZ19wY2InLCAnYXNzZXRzL2JnX3BjYi5wbmcnKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuc3BhcmtzID0gW107XG4gICAgdGhpcy5lbGFwc2VkID0gMDtcbiAgICB0aGlzLnNoYWtlVGltZXIgPSAwO1xuICAgIHRoaXMuYWN0aXZlQnJhbmNoID0gJ25vbmUnO1xuICAgIHRoaXMudmFsaWRpdHlTdGF0ZSA9ICdpZGxlJztcbiAgICB0aGlzLnNvdW5kbmVzc1N0YXRlID0gJ2lkbGUnO1xuICAgIHRoaXMuY29nZW5jeVN0YXRlID0gJ2lkbGUnO1xuICAgIHRoaXMubmVlZGxlVmFsdWUgPSA1MDtcbiAgICB0aGlzLm5lZWRsZVRhcmdldCA9IDUwO1xuICAgIHRoaXMubmVlZGxlVmVsb2NpdHkgPSAwO1xuICAgIHRoaXMucGFja2V0VmlzaWJsZSA9IGZhbHNlO1xuXG4gICAgdGhpcy5wdWxzZXMgPSBbXG4gICAgICB7IGJyYW5jaDogJ2luJywgdDogMC4xLCBzcGVlZDogMC40NSB9LFxuICAgICAgeyBicmFuY2g6ICdkZWQnLCB0OiAwLjM1LCBzcGVlZDogMC4yOCB9LFxuICAgICAgeyBicmFuY2g6ICdkZWQnLCB0OiAwLjgsIHNwZWVkOiAwLjI4IH0sXG4gICAgICB7IGJyYW5jaDogJ2luZCcsIHQ6IDAuMiwgc3BlZWQ6IDAuMjYgfSxcbiAgICAgIHsgYnJhbmNoOiAnaW5kJywgdDogMC42OCwgc3BlZWQ6IDAuMjYgfSxcbiAgICBdO1xuXG4gICAgaWYgKHRoaXMudGV4dHVyZXMuZXhpc3RzKCdiZ19wY2InKSkge1xuICAgICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2JnX3BjYicpLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDApO1xuICAgICAgdGhpcy5iZ0ltYWdlLnNldEFscGhhKDAuNDUpO1xuICAgIH1cblxuICAgIHRoaXMudHJhY2VHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEpO1xuICAgIHRoaXMuZHluYW1pY0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG5cbiAgICB0aGlzLmxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG5cbiAgICBjb25zdCBoYW5kbGVSZXNpemUgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgaGFuZGxlUmVzaXplKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCBoYW5kbGVSZXNpemUpO1xuICAgICAgdGhpcy5jbGVhckxhYmVscygpO1xuICAgIH0pO1xuXG4gICAgaWYgKHRoaXMub25SZWFkeUNiKSB7XG4gICAgICB0aGlzLm9uUmVhZHlDYigpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJMYWJlbHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBsYmwgb2YgdGhpcy5sYWJlbHMpIHtcbiAgICAgIGxibC5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMubGFiZWxzID0gW107XG4gIH1cblxuICBwcml2YXRlIGxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMud2lkdGhQeCA9IE1hdGgubWF4KDMyMCwgdyk7XG4gICAgdGhpcy5oZWlnaHRQeCA9IE1hdGgubWF4KDI0MCwgaCk7XG5cbiAgICBpZiAodGhpcy5iZ0ltYWdlKSB7XG4gICAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24odGhpcy53aWR0aFB4ICogMC41LCB0aGlzLmhlaWdodFB4ICogMC41KTtcbiAgICAgIGNvbnN0IHNjYWxlWCA9IHRoaXMud2lkdGhQeCAvIHRoaXMuYmdJbWFnZS53aWR0aDtcbiAgICAgIGNvbnN0IHNjYWxlWSA9IHRoaXMuaGVpZ2h0UHggLyB0aGlzLmJnSW1hZ2UuaGVpZ2h0O1xuICAgICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1heChzY2FsZVgsIHNjYWxlWSk7XG4gICAgICB0aGlzLmJnSW1hZ2Uuc2V0U2NhbGUoc2NhbGUpO1xuICAgIH1cblxuICAgIGNvbnN0IGxlZnRYID0gdGhpcy53aWR0aFB4ICogMC4wNTtcbiAgICBjb25zdCByb3V0ZXJYID0gdGhpcy53aWR0aFB4ICogMC4xNjtcbiAgICBjb25zdCBtaWRZID0gdGhpcy5oZWlnaHRQeCAqIDAuNTtcbiAgICBjb25zdCB0b3BZID0gdGhpcy5oZWlnaHRQeCAqIDAuMTY1O1xuICAgIGNvbnN0IGJvdFkgPSB0aGlzLmhlaWdodFB4ICogMC44NTtcbiAgICBjb25zdCBnYXRlMVggPSB0aGlzLndpZHRoUHggKiAwLjQ0O1xuICAgIGNvbnN0IGdhdGUyWCA9IHRoaXMud2lkdGhQeCAqIDAuNzI7XG4gICAgY29uc3Qgb3V0WCA9IHRoaXMud2lkdGhQeCAqIDAuOTM7XG5cbiAgICB0aGlzLnJvdXRlclBvcyA9IHsgeDogcm91dGVyWCwgeTogbWlkWSB9O1xuICAgIHRoaXMudmFsaWRpdHlHYXRlUG9zID0geyB4OiBnYXRlMVgsIHk6IHRvcFkgfTtcbiAgICB0aGlzLnNvdW5kbmVzc0dhdGVQb3MgPSB7IHg6IGdhdGUyWCwgeTogdG9wWSB9O1xuICAgIHRoaXMuZ2F1Z2VQb3MgPSB7IHg6IGdhdGUxWCwgeTogYm90WSB9O1xuICAgIHRoaXMuY29nZW5jeUdhdGVQb3MgPSB7IHg6IGdhdGUyWCwgeTogYm90WSB9O1xuICAgIHRoaXMuc2FuZGJveFBvcyA9IHsgeDogcm91dGVyWCwgeTogTWF0aC5taW4odGhpcy5oZWlnaHRQeCAtIDQ2LCBib3RZICsgNikgfTtcbiAgICB0aGlzLm91dHB1dFBvcyA9IHsgeDogb3V0WCwgeTogbWlkWSB9O1xuXG4gICAgdGhpcy5pbnB1dFBhdGggPSBbXG4gICAgICB7IHg6IGxlZnRYLCB5OiBtaWRZIH0sXG4gICAgICB7IHg6IHJvdXRlclgsIHk6IG1pZFkgfSxcbiAgICBdO1xuXG4gICAgdGhpcy5kZWRQYXRoID0gW1xuICAgICAgeyB4OiByb3V0ZXJYLCB5OiBtaWRZIH0sXG4gICAgICB7IHg6IHJvdXRlclggKyB0aGlzLndpZHRoUHggKiAwLjA3LCB5OiB0b3BZIH0sXG4gICAgICB7IHg6IGdhdGUxWCwgeTogdG9wWSB9LFxuICAgICAgeyB4OiBnYXRlMlgsIHk6IHRvcFkgfSxcbiAgICAgIHsgeDogb3V0WCAtIHRoaXMud2lkdGhQeCAqIDAuMDYsIHk6IHRvcFkgfSxcbiAgICAgIHsgeDogb3V0WCwgeTogbWlkWSB9LFxuICAgIF07XG5cbiAgICB0aGlzLmluZFBhdGggPSBbXG4gICAgICB7IHg6IHJvdXRlclgsIHk6IG1pZFkgfSxcbiAgICAgIHsgeDogcm91dGVyWCArIHRoaXMud2lkdGhQeCAqIDAuMDcsIHk6IGJvdFkgfSxcbiAgICAgIHsgeDogZ2F0ZTFYLCB5OiBib3RZIH0sXG4gICAgICB7IHg6IGdhdGUyWCwgeTogYm90WSB9LFxuICAgICAgeyB4OiBvdXRYIC0gdGhpcy53aWR0aFB4ICogMC4wNiwgeTogYm90WSB9LFxuICAgICAgeyB4OiBvdXRYLCB5OiBtaWRZIH0sXG4gICAgXTtcblxuICAgIHRoaXMuYnlwYXNzUGF0aCA9IFtcbiAgICAgIHsgeDogcm91dGVyWCwgeTogbWlkWSB9LFxuICAgICAgeyB4OiByb3V0ZXJYLCB5OiB0aGlzLnNhbmRib3hQb3MueSB9LFxuICAgIF07XG5cbiAgICB0aGlzLnJlYnVpbGRTdGF0aWNMYWJlbHMoKTtcbiAgICB0aGlzLmRyYXdTdGF0aWNCb2FyZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkU3RhdGljTGFiZWxzKCk6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJMYWJlbHMoKTtcbiAgICBjb25zdCBjb21wYWN0ID0gdGhpcy53aWR0aFB4IDwgOTAwIHx8IHRoaXMuaGVpZ2h0UHggPCA0ODA7XG4gICAgY29uc3QgZm9udFNpemUgPSBjb21wYWN0ID8gJzEwcHgnIDogJzEycHgnO1xuICAgIGNvbnN0IHN0eWxlOiBQaGFzZXIuVHlwZXMuR2FtZU9iamVjdHMuVGV4dC5UZXh0U3R5bGUgPSB7XG4gICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZSxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjOTRhM2I4JyxcbiAgICAgIGxldHRlclNwYWNpbmc6IDEuNCxcbiAgICB9O1xuXG4gICAgY29uc3QgYWRkVGFnID0gKHg6IG51bWJlciwgeTogbnVtYmVyLCB0ZXh0OiBzdHJpbmcsIGNvbG9yID0gJyM5NGEzYjgnKSA9PiB7XG4gICAgICBjb25zdCB0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoeCwgeSwgdGV4dCwgeyAuLi5zdHlsZSwgY29sb3IgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXREZXB0aCgzKTtcbiAgICAgIHRoaXMubGFiZWxzLnB1c2godCk7XG4gICAgfTtcblxuICAgIGNvbnN0IHlPZmYgPSBjb21wYWN0ID8gMjQgOiAzMjtcbiAgICBhZGRUYWcodGhpcy5yb3V0ZXJQb3MueCwgdGhpcy5yb3V0ZXJQb3MueSAtIHlPZmYsICdJTlBVVCBCVVMnLCAnIzM4YmRmOCcpO1xuICAgIGFkZFRhZyh0aGlzLnZhbGlkaXR5R2F0ZVBvcy54LCB0aGlzLnZhbGlkaXR5R2F0ZVBvcy55IC0geU9mZiwgJ1ZBTElESVRZIEdBVEUnLCAnIzM0ZDM5OScpO1xuICAgIGFkZFRhZyh0aGlzLnNvdW5kbmVzc0dhdGVQb3MueCwgdGhpcy5zb3VuZG5lc3NHYXRlUG9zLnkgLSB5T2ZmLCAnU09VTkRORVNTIEdBVEUnLCAnIzM0ZDM5OScpO1xuICAgIGFkZFRhZyh0aGlzLmdhdWdlUG9zLngsIHRoaXMuZ2F1Z2VQb3MueSArIChjb21wYWN0ID8gMzggOiA0OCksICdQUk9CQUJJTElUWSBHQVVHRScsICcjMzhiZGY4Jyk7XG4gICAgYWRkVGFnKHRoaXMuY29nZW5jeUdhdGVQb3MueCwgdGhpcy5jb2dlbmN5R2F0ZVBvcy55ICsgeU9mZiArIDYsICdDT0dFTkNZIEdBVEUnLCAnIzM4YmRmOCcpO1xuICAgIGFkZFRhZyh0aGlzLnNhbmRib3hQb3MueCwgdGhpcy5zYW5kYm94UG9zLnkgKyAoY29tcGFjdCA/IDIyIDogMjgpLCAnU0FOREJPWCcsICcjYzA4NGZjJyk7XG4gICAgYWRkVGFnKHRoaXMub3V0cHV0UG9zLnggLSA2LCB0aGlzLm91dHB1dFBvcy55IC0geU9mZiwgJ09VVFBVVCcsICcjMjJkM2VlJyk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTdGF0aWNCb2FyZCgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy50cmFjZUdmeDtcbiAgICBpZiAoIWcpIHJldHVybjtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICAvLyBTdWJ0bGUgZGFyayB2aWduZXR0ZSBvdmVybGF5IGZvciBoaWdoIGNvbnRyYXN0XG4gICAgZy5maWxsU3R5bGUoMHgwNzBkMTksIDAuNTUpO1xuICAgIGcuZmlsbFJlY3QoMCwgMCwgdGhpcy53aWR0aFB4LCB0aGlzLmhlaWdodFB4KTtcblxuICAgIC8vIFN1YnRsZSB0ZWNobmljYWwgZ3JpZFxuICAgIGNvbnN0IHN0ZXAgPSA0ODtcbiAgICBnLmxpbmVTdHlsZSgxLCAweDFlMjkzYiwgMC4zNSk7XG4gICAgZm9yIChsZXQgeCA9IDA7IHggPCB0aGlzLndpZHRoUHg7IHggKz0gc3RlcCkge1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKHgsIDApO1xuICAgICAgZy5saW5lVG8oeCwgdGhpcy5oZWlnaHRQeCk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG4gICAgZm9yIChsZXQgeSA9IDA7IHkgPCB0aGlzLmhlaWdodFB4OyB5ICs9IHN0ZXApIHtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbygwLCB5KTtcbiAgICAgIGcubGluZVRvKHRoaXMud2lkdGhQeCwgeSk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyBEb3JtYW50IHRyYWNlIHNoYWRvd3NcbiAgICBjb25zdCBkcmF3VHJhY2UgPSAocHRzOiBWZWMyW10sIGNvbG9yOiBudW1iZXIsIHdpZHRoOiBudW1iZXIsIGFscGhhOiBudW1iZXIpID0+IHtcbiAgICAgIGlmIChwdHMubGVuZ3RoIDwgMikgcmV0dXJuO1xuICAgICAgZy5saW5lU3R5bGUod2lkdGgsIGNvbG9yLCBhbHBoYSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8ocHRzWzBdLngsIHB0c1swXS55KTtcbiAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgcHRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGcubGluZVRvKHB0c1tpXS54LCBwdHNbaV0ueSk7XG4gICAgICB9XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9O1xuXG4gICAgLy8gQmFzZSBQQ0IgcmFpbHNcbiAgICBkcmF3VHJhY2UodGhpcy5pbnB1dFBhdGgsIDB4MGU3NDkwLCA4LCAwLjM1KTtcbiAgICBkcmF3VHJhY2UodGhpcy5pbnB1dFBhdGgsIDB4MjJkM2VlLCAyLjUsIDAuNyk7XG5cbiAgICBkcmF3VHJhY2UodGhpcy5kZWRQYXRoLCAweDFlM2E1ZiwgOCwgMC40NSk7XG4gICAgZHJhd1RyYWNlKHRoaXMuZGVkUGF0aCwgMHgzOGJkZjgsIDIsIDAuMzgpO1xuXG4gICAgZHJhd1RyYWNlKHRoaXMuaW5kUGF0aCwgMHgxZTNhNWYsIDgsIDAuNDUpO1xuICAgIGRyYXdUcmFjZSh0aGlzLmluZFBhdGgsIDB4MzhiZGY4LCAyLCAwLjM4KTtcblxuICAgIGRyYXdUcmFjZSh0aGlzLmJ5cGFzc1BhdGgsIDB4M2IwNzY0LCA2LCAwLjQ1KTtcbiAgICBkcmF3VHJhY2UodGhpcy5ieXBhc3NQYXRoLCAweGE4NTVmNywgMiwgMC40KTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgZGVsdGEgLyAxMDAwKTtcbiAgICB0aGlzLnN0ZXBTaW0oZHQpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW0oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcblxuICAgIC8vIFVwZGF0ZSBhbWJpZW50IHB1bHNlc1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnB1bHNlcykge1xuICAgICAgcC50ID0gKHAudCArIHAuc3BlZWQgKiBkdCkgJSAxO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBwYWNrZXQgbW90aW9uXG4gICAgaWYgKHRoaXMucGFja2V0VmlzaWJsZSAmJiB0aGlzLnBhY2tldFBhdGgubGVuZ3RoID49IDIpIHtcbiAgICAgIGlmICh0aGlzLnBhY2tldFByb2dyZXNzIDwgdGhpcy5wYWNrZXRUYXJnZXRQcm9ncmVzcykge1xuICAgICAgICB0aGlzLnBhY2tldFByb2dyZXNzID0gTWF0aC5taW4oXG4gICAgICAgICAgdGhpcy5wYWNrZXRUYXJnZXRQcm9ncmVzcyxcbiAgICAgICAgICB0aGlzLnBhY2tldFByb2dyZXNzICsgdGhpcy5wYWNrZXRTcGVlZCAqIGR0LFxuICAgICAgICApO1xuICAgICAgfVxuICAgICAgdGhpcy5wYWNrZXRQb3MgPSB0aGlzLnNhbXBsZVBvbHlsaW5lKHRoaXMucGFja2V0UGF0aCwgdGhpcy5wYWNrZXRQcm9ncmVzcyk7XG4gICAgfVxuXG4gICAgLy8gU3ByaW5nIHBoeXNpY3MgZm9yIFByb2JhYmlsaXR5IE5lZWRsZSBHYXVnZVxuICAgIGNvbnN0IHN0aWZmbmVzcyA9IDYyO1xuICAgIGNvbnN0IGRhbXBpbmcgPSAxMC41O1xuICAgIGNvbnN0IGZvcmNlID0gKHRoaXMubmVlZGxlVGFyZ2V0IC0gdGhpcy5uZWVkbGVWYWx1ZSkgKiBzdGlmZm5lc3M7XG4gICAgdGhpcy5uZWVkbGVWZWxvY2l0eSArPSAoZm9yY2UgLSB0aGlzLm5lZWRsZVZlbG9jaXR5ICogZGFtcGluZykgKiBkdDtcbiAgICB0aGlzLm5lZWRsZVZhbHVlICs9IHRoaXMubmVlZGxlVmVsb2NpdHkgKiBkdDtcbiAgICB0aGlzLm5lZWRsZVZhbHVlID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5uZWVkbGVWYWx1ZSwgMCwgMTAwKTtcblxuICAgIC8vIFVwZGF0ZSBzcGFya3NcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnNwYXJrc1tpXTtcbiAgICAgIHMubGlmZSAtPSBkdDtcbiAgICAgIHMueCArPSBzLnZ4ICogZHQ7XG4gICAgICBzLnkgKz0gcy52eSAqIGR0O1xuICAgICAgcy52eCAqPSAwLjk0O1xuICAgICAgcy52eSAqPSAwLjk0O1xuICAgICAgaWYgKHMubGlmZSA8PSAwKSB7XG4gICAgICAgIHRoaXMuc3BhcmtzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgY2FtZXJhIHNoYWtlIG9uIGVycm9yXG4gICAgaWYgKHRoaXMuc2hha2VUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuc2hha2VUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuc2hha2VUaW1lciAtIGR0KTtcbiAgICAgIGNvbnN0IG1hZyA9ICh0aGlzLnNoYWtlVGltZXIgLyAwLjI1KSAqIHRoaXMuc2hha2VJbnRlbnNpdHk7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRTY3JvbGwoXG4gICAgICAgIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDIgKiBtYWcsXG4gICAgICAgIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDIgKiBtYWcsXG4gICAgICApO1xuICAgIH0gZWxzZSBpZiAodGhpcy5jYW1lcmFzLm1haW4uc2Nyb2xsWCAhPT0gMCB8fCB0aGlzLmNhbWVyYXMubWFpbi5zY3JvbGxZICE9PSAwKSB7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRTY3JvbGwoMCwgMCk7XG4gICAgfVxuXG4gICAgdGhpcy5yZW5kZXJEeW5hbWljTGF5ZXIoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRHluYW1pY0xheWVyKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmR5bmFtaWNHZng7XG4gICAgaWYgKCFnKSByZXR1cm47XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgcHVsc2VBbHBoYSA9IDAuNTUgKyAwLjMgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAzLjUpO1xuXG4gICAgLy8gSGlnaGxpZ2h0IGFjdGl2ZSBicmFuY2hcbiAgICBpZiAodGhpcy5hY3RpdmVCcmFuY2ggPT09ICdkZWR1Y3RpdmUnKSB7XG4gICAgICB0aGlzLnN0cm9rZVBhdGgoZywgdGhpcy5kZWRQYXRoLCAweDIyZDNlZSwgMTAsIDAuMjIpO1xuICAgICAgdGhpcy5zdHJva2VQYXRoKGcsIHRoaXMuZGVkUGF0aCwgMHgyMmQzZWUsIDMsIDAuOSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmFjdGl2ZUJyYW5jaCA9PT0gJ2luZHVjdGl2ZScpIHtcbiAgICAgIHRoaXMuc3Ryb2tlUGF0aChnLCB0aGlzLmluZFBhdGgsIDB4MjJkM2VlLCAxMCwgMC4yMik7XG4gICAgICB0aGlzLnN0cm9rZVBhdGgoZywgdGhpcy5pbmRQYXRoLCAweDIyZDNlZSwgMywgMC45KTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuYWN0aXZlQnJhbmNoID09PSAnc2FuZGJveCcpIHtcbiAgICAgIHRoaXMuc3Ryb2tlUGF0aChnLCB0aGlzLmJ5cGFzc1BhdGgsIDB4YTg1NWY3LCAxMCwgMC4yOCk7XG4gICAgICB0aGlzLnN0cm9rZVBhdGgoZywgdGhpcy5ieXBhc3NQYXRoLCAweGMwODRmYywgMywgMC45NSk7XG4gICAgfVxuXG4gICAgLy8gQW1iaWVudCBlbGVjdHJvbiBwdWxzZXNcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wdWxzZXMpIHtcbiAgICAgIGNvbnN0IHBhdGggPVxuICAgICAgICBwLmJyYW5jaCA9PT0gJ2luJyA/IHRoaXMuaW5wdXRQYXRoIDogcC5icmFuY2ggPT09ICdkZWQnID8gdGhpcy5kZWRQYXRoIDogdGhpcy5pbmRQYXRoO1xuICAgICAgY29uc3QgcHQgPSB0aGlzLnNhbXBsZVBvbHlsaW5lKHBhdGgsIHAudCk7XG4gICAgICBnLmZpbGxTdHlsZSgweDM4YmRmOCwgMC40NSk7XG4gICAgICBnLmZpbGxDaXJjbGUocHQueCwgcHQueSwgMy41KTtcbiAgICB9XG5cbiAgICAvLyBSb3V0ZXIgSnVuY3Rpb24gTm9kZVxuICAgIHRoaXMuZHJhd05vZGUoZywgdGhpcy5yb3V0ZXJQb3MsIDE4LCAweDBmMTcyYSwgMHgyMmQzZWUsIHB1bHNlQWxwaGEpO1xuXG4gICAgLy8gRGVkdWN0aXZlIEdhdGVzXG4gICAgdGhpcy5kcmF3R2F0ZU5vZGUoZywgdGhpcy52YWxpZGl0eUdhdGVQb3MsIHRoaXMudmFsaWRpdHlTdGF0ZSk7XG4gICAgdGhpcy5kcmF3R2F0ZU5vZGUoZywgdGhpcy5zb3VuZG5lc3NHYXRlUG9zLCB0aGlzLnNvdW5kbmVzc1N0YXRlKTtcblxuICAgIC8vIEluZHVjdGl2ZSBQcm9iYWJpbGl0eSBOZWVkbGUgR2F1Z2VcbiAgICB0aGlzLmRyYXdQcm9iYWJpbGl0eUdhdWdlKGcsIHRoaXMuZ2F1Z2VQb3MpO1xuXG4gICAgLy8gSW5kdWN0aXZlIENvZ2VuY3kgR2F0ZVxuICAgIHRoaXMuZHJhd0dhdGVOb2RlKGcsIHRoaXMuY29nZW5jeUdhdGVQb3MsIHRoaXMuY29nZW5jeVN0YXRlKTtcblxuICAgIC8vIFNhbmRib3ggQnVmZmVyIFBhZFxuICAgIHRoaXMuZHJhd05vZGUoXG4gICAgICBnLFxuICAgICAgdGhpcy5zYW5kYm94UG9zLFxuICAgICAgMTUsXG4gICAgICAweDFlMTAzNSxcbiAgICAgIHRoaXMuYWN0aXZlQnJhbmNoID09PSAnc2FuZGJveCcgPyAweGQ4YjRmZSA6IDB4YTg1NWY3LFxuICAgICAgMC44NSxcbiAgICApO1xuXG4gICAgLy8gT3V0cHV0IEJ1cyBOb2RlXG4gICAgdGhpcy5kcmF3Tm9kZShnLCB0aGlzLm91dHB1dFBvcywgMTYsIDB4MGYxNzJhLCAweDIyZDNlZSwgMC44NSk7XG5cbiAgICAvLyBEYXRhIFBhY2tldFxuICAgIGlmICh0aGlzLnBhY2tldFZpc2libGUpIHtcbiAgICAgIGNvbnN0IHsgeCwgeSB9ID0gdGhpcy5wYWNrZXRQb3M7XG4gICAgICBnLmZpbGxTdHlsZSh0aGlzLnBhY2tldENvbG9yLCAwLjI1KTtcbiAgICAgIGcuZmlsbENpcmNsZSh4LCB5LCAyMCArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDgpICogMyk7XG4gICAgICBnLmZpbGxTdHlsZSh0aGlzLnBhY2tldENvbG9yLCAwLjk1KTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KHggLSAxMSwgeSAtIDgsIDIyLCAxNiwgNCk7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMC45KTtcbiAgICAgIGcuZmlsbENpcmNsZSh4LCB5LCAzLjUpO1xuICAgIH1cblxuICAgIC8vIFNwYXJrc1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNwYXJrcykge1xuICAgICAgY29uc3QgYWxwaGEgPSBQaGFzZXIuTWF0aC5DbGFtcChzLmxpZmUgLyBzLm1heExpZmUsIDAsIDEpO1xuICAgICAgZy5maWxsU3R5bGUocy5jb2xvciwgYWxwaGEpO1xuICAgICAgZy5maWxsQ2lyY2xlKHMueCwgcy55LCBzLnNpemUgKiBhbHBoYSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Tm9kZShcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgcG9zOiBWZWMyLFxuICAgIHJhZGl1czogbnVtYmVyLFxuICAgIGZpbGw6IG51bWJlcixcbiAgICBzdHJva2U6IG51bWJlcixcbiAgICBhbHBoYTogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBnLmZpbGxTdHlsZShzdHJva2UsIDAuMTYgKiBhbHBoYSk7XG4gICAgZy5maWxsQ2lyY2xlKHBvcy54LCBwb3MueSwgcmFkaXVzICsgNyk7XG4gICAgZy5maWxsU3R5bGUoZmlsbCwgMC45NSk7XG4gICAgZy5maWxsQ2lyY2xlKHBvcy54LCBwb3MueSwgcmFkaXVzKTtcbiAgICBnLmxpbmVTdHlsZSgyLjUsIHN0cm9rZSwgYWxwaGEpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKHBvcy54LCBwb3MueSwgcmFkaXVzKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0dhdGVOb2RlKGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcywgcG9zOiBWZWMyLCBzdGF0ZTogR2F0ZVN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgY29sb3IgPVxuICAgICAgc3RhdGUgPT09ICdwYXNzJ1xuICAgICAgICA/IDB4MjJjNTVlXG4gICAgICAgIDogc3RhdGUgPT09ICdmYWlsJ1xuICAgICAgICAgID8gMHhmNDNmNWVcbiAgICAgICAgICA6IHN0YXRlID09PSAnYWN0aXZlJ1xuICAgICAgICAgICAgPyAweDIyZDNlZVxuICAgICAgICAgICAgOiAweDQ3NTU2OTtcblxuICAgIGNvbnN0IHcgPSA0NDtcbiAgICBjb25zdCBoID0gMzA7XG4gICAgZy5maWxsU3R5bGUoY29sb3IsIHN0YXRlID09PSAnaWRsZScgPyAwLjEyIDogMC4yNik7XG4gICAgZy5maWxsUm91bmRlZFJlY3QocG9zLnggLSB3IC8gMiAtIDUsIHBvcy55IC0gaCAvIDIgLSA1LCB3ICsgMTAsIGggKyAxMCwgOCk7XG5cbiAgICBnLmZpbGxTdHlsZSgweDBiMTMyNCwgMC45Nik7XG4gICAgZy5maWxsUm91bmRlZFJlY3QocG9zLnggLSB3IC8gMiwgcG9zLnkgLSBoIC8gMiwgdywgaCwgNik7XG5cbiAgICBnLmxpbmVTdHlsZSgyLjUsIGNvbG9yLCAwLjk1KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHBvcy54IC0gdyAvIDIsIHBvcy55IC0gaCAvIDIsIHcsIGgsIDYpO1xuXG4gICAgLy8gRHVhbCBpbmRpY2F0b3IgTEVEcyBpbnNpZGUgZ2F0ZVxuICAgIGNvbnN0IGxlZENvbG9yID0gc3RhdGUgPT09ICdpZGxlJyA/IDB4MzM0MTU1IDogY29sb3I7XG4gICAgZy5maWxsU3R5bGUobGVkQ29sb3IsIDEpO1xuICAgIGcuZmlsbENpcmNsZShwb3MueCAtIDksIHBvcy55LCA0KTtcbiAgICBnLmZpbGxDaXJjbGUocG9zLnggKyA5LCBwb3MueSwgNCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdQcm9iYWJpbGl0eUdhdWdlKGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcywgcG9zOiBWZWMyKTogdm9pZCB7XG4gICAgY29uc3QgciA9IHRoaXMud2lkdGhQeCA8IDkwMCB8fCB0aGlzLmhlaWdodFB4IDwgNDgwID8gMjggOiAzNDtcblxuICAgIC8vIERpYWwgaG91c2luZ1xuICAgIGcuZmlsbFN0eWxlKDB4MGIxMzI0LCAwLjk2KTtcbiAgICBnLmZpbGxDaXJjbGUocG9zLngsIHBvcy55LCByICsgNCk7XG4gICAgZy5saW5lU3R5bGUoMiwgdGhpcy5hY3RpdmVCcmFuY2ggPT09ICdpbmR1Y3RpdmUnID8gMHgyMmQzZWUgOiAweDQ3NTU2OSwgMC45KTtcbiAgICBnLnN0cm9rZUNpcmNsZShwb3MueCwgcG9zLnksIHIgKyA0KTtcblxuICAgIC8vIFJlZC9BbWJlciBsb3cgem9uZSBhcmMgKDE4MCBkZWcgLT4gMjQwIGRlZylcbiAgICBnLmxpbmVTdHlsZSg0LCAweGY0M2Y1ZSwgMC44NSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLmFyYyhwb3MueCwgcG9zLnksIHIgLSA0LCBQaGFzZXIuTWF0aC5EZWdUb1JhZCgxOTApLCBQaGFzZXIuTWF0aC5EZWdUb1JhZCgyNTApLCBmYWxzZSk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBBbWJlciBtaWQgem9uZSBhcmNcbiAgICBnLmxpbmVTdHlsZSg0LCAweGY1OWUwYiwgMC44NSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLmFyYyhwb3MueCwgcG9zLnksIHIgLSA0LCBQaGFzZXIuTWF0aC5EZWdUb1JhZCgyNTApLCBQaGFzZXIuTWF0aC5EZWdUb1JhZCgyOTUpLCBmYWxzZSk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBHcmVlbi9DeWFuIHN0cm9uZyB6b25lIGFyY1xuICAgIGcubGluZVN0eWxlKDQsIDB4MjJjNTVlLCAwLjkpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5hcmMocG9zLngsIHBvcy55LCByIC0gNCwgUGhhc2VyLk1hdGguRGVnVG9SYWQoMjk1KSwgUGhhc2VyLk1hdGguRGVnVG9SYWQoMzUwKSwgZmFsc2UpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gTmVlZGxlIGFuZ2xlIG1hcHBlZCBmcm9tIDE5MCBkZWcgKDAlKSB0byAzNTAgZGVnICgxMDAlKVxuICAgIGNvbnN0IGRlZyA9IDE5MCArICh0aGlzLm5lZWRsZVZhbHVlIC8gMTAwKSAqIDE2MDtcbiAgICBjb25zdCByYWQgPSBQaGFzZXIuTWF0aC5EZWdUb1JhZChkZWcpO1xuICAgIGNvbnN0IHRpcFggPSBwb3MueCArIE1hdGguY29zKHJhZCkgKiAociAtIDYpO1xuICAgIGNvbnN0IHRpcFkgPSBwb3MueSArIE1hdGguc2luKHJhZCkgKiAociAtIDYpO1xuXG4gICAgY29uc3QgbmVlZGxlQ29sb3IgPVxuICAgICAgdGhpcy5uZWVkbGVWYWx1ZSA+PSA2NSA/IDB4MjJjNTVlIDogdGhpcy5uZWVkbGVWYWx1ZSA8PSAzNSA/IDB4ZjQzZjVlIDogMHhmNTllMGI7XG4gICAgZy5saW5lU3R5bGUoMi41LCBuZWVkbGVDb2xvciwgMSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhwb3MueCwgcG9zLnkpO1xuICAgIGcubGluZVRvKHRpcFgsIHRpcFkpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgZy5maWxsU3R5bGUoMHhlMmU4ZjAsIDEpO1xuICAgIGcuZmlsbENpcmNsZShwb3MueCwgcG9zLnksIDQpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdHJva2VQYXRoKFxuICAgIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICBwdHM6IFZlYzJbXSxcbiAgICBjb2xvcjogbnVtYmVyLFxuICAgIHdpZHRoOiBudW1iZXIsXG4gICAgYWxwaGE6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgaWYgKHB0cy5sZW5ndGggPCAyKSByZXR1cm47XG4gICAgZy5saW5lU3R5bGUod2lkdGgsIGNvbG9yLCBhbHBoYSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhwdHNbMF0ueCwgcHRzWzBdLnkpO1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDwgcHRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBnLmxpbmVUbyhwdHNbaV0ueCwgcHRzW2ldLnkpO1xuICAgIH1cbiAgICBnLnN0cm9rZVBhdGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2FtcGxlUG9seWxpbmUocHRzOiBWZWMyW10sIHQ6IG51bWJlcik6IFZlYzIge1xuICAgIGlmIChwdHMubGVuZ3RoID09PSAwKSByZXR1cm4geyB4OiAwLCB5OiAwIH07XG4gICAgaWYgKHB0cy5sZW5ndGggPT09IDEpIHJldHVybiBwdHNbMF07XG4gICAgY29uc3QgY2xhbXBlZCA9IFBoYXNlci5NYXRoLkNsYW1wKHQsIDAsIDEpO1xuXG4gICAgbGV0IHRvdGFsTGVuID0gMDtcbiAgICBjb25zdCBzZWdMZW5zOiBudW1iZXJbXSA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcHRzLmxlbmd0aCAtIDE7IGkrKykge1xuICAgICAgY29uc3QgbGVuID0gTWF0aC5oeXBvdChwdHNbaSArIDFdLnggLSBwdHNbaV0ueCwgcHRzW2kgKyAxXS55IC0gcHRzW2ldLnkpO1xuICAgICAgc2VnTGVucy5wdXNoKGxlbik7XG4gICAgICB0b3RhbExlbiArPSBsZW47XG4gICAgfVxuICAgIGlmICh0b3RhbExlbiA8PSAwLjAwMSkgcmV0dXJuIHB0c1swXTtcblxuICAgIGxldCBkaXN0ID0gY2xhbXBlZCAqIHRvdGFsTGVuO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc2VnTGVucy5sZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGRpc3QgPD0gc2VnTGVuc1tpXSB8fCBpID09PSBzZWdMZW5zLmxlbmd0aCAtIDEpIHtcbiAgICAgICAgY29uc3QgbG9jYWxUID0gc2VnTGVuc1tpXSA+IDAgPyBkaXN0IC8gc2VnTGVuc1tpXSA6IDA7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgeDogUGhhc2VyLk1hdGguTGluZWFyKHB0c1tpXS54LCBwdHNbaSArIDFdLngsIGxvY2FsVCksXG4gICAgICAgICAgeTogUGhhc2VyLk1hdGguTGluZWFyKHB0c1tpXS55LCBwdHNbaSArIDFdLnksIGxvY2FsVCksXG4gICAgICAgIH07XG4gICAgICB9XG4gICAgICBkaXN0IC09IHNlZ0xlbnNbaV07XG4gICAgfVxuICAgIHJldHVybiBwdHNbcHRzLmxlbmd0aCAtIDFdO1xuICB9XG5cbiAgcHJpdmF0ZSBlbWl0U3BhcmtzKHBvczogVmVjMiwgY29sb3I6IG51bWJlciwgY291bnQgPSAxOCk6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBzcGVlZCA9IDcwICsgTWF0aC5yYW5kb20oKSAqIDE5MDtcbiAgICAgIGNvbnN0IG1heExpZmUgPSAwLjM1ICsgTWF0aC5yYW5kb20oKSAqIDAuMzU7XG4gICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgeDogcG9zLngsXG4gICAgICAgIHk6IHBvcy55LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgbGlmZTogbWF4TGlmZSxcbiAgICAgICAgbWF4TGlmZSxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHNpemU6IDIuNSArIE1hdGgucmFuZG9tKCkgKiAzLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgLy8gLS0tLSBQdWJsaWMgQVBJIGNhbGxlZCBieSBHYW1lQ29udHJvbGxlciAtLS0tXG5cbiAgcHVibGljIHByZXNlbnROZXdQYWNrZXQoKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVCcmFuY2ggPSAnbm9uZSc7XG4gICAgdGhpcy52YWxpZGl0eVN0YXRlID0gJ2lkbGUnO1xuICAgIHRoaXMuc291bmRuZXNzU3RhdGUgPSAnaWRsZSc7XG4gICAgdGhpcy5jb2dlbmN5U3RhdGUgPSAnaWRsZSc7XG4gICAgdGhpcy5uZWVkbGVUYXJnZXQgPSA1MDtcblxuICAgIHRoaXMucGFja2V0VmlzaWJsZSA9IHRydWU7XG4gICAgdGhpcy5wYWNrZXRQYXRoID0gdGhpcy5pbnB1dFBhdGg7XG4gICAgdGhpcy5wYWNrZXRQcm9ncmVzcyA9IDA7XG4gICAgdGhpcy5wYWNrZXRUYXJnZXRQcm9ncmVzcyA9IDE7XG4gICAgdGhpcy5wYWNrZXRTcGVlZCA9IDIuNjtcbiAgICB0aGlzLnBhY2tldENvbG9yID0gMHgyMmQzZWU7XG4gIH1cblxuICBwdWJsaWMgcm91dGVQYWNrZXQoY2lyY3VpdDogQ2lyY3VpdFR5cGUsIG5lZWRsZUNvbmZpZGVuY2U/OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZUJyYW5jaCA9IGNpcmN1aXQ7XG4gICAgdGhpcy5wYWNrZXRWaXNpYmxlID0gdHJ1ZTtcbiAgICB0aGlzLnBhY2tldENvbG9yID0gMHgyMmQzZWU7XG4gICAgdGhpcy5wYWNrZXRQcm9ncmVzcyA9IDA7XG4gICAgdGhpcy5wYWNrZXRUYXJnZXRQcm9ncmVzcyA9IDAuNDg7XG4gICAgdGhpcy5wYWNrZXRTcGVlZCA9IDIuMDtcblxuICAgIGlmIChjaXJjdWl0ID09PSAnZGVkdWN0aXZlJykge1xuICAgICAgdGhpcy5wYWNrZXRQYXRoID0gdGhpcy5kZWRQYXRoO1xuICAgICAgdGhpcy52YWxpZGl0eVN0YXRlID0gJ2FjdGl2ZSc7XG4gICAgICB0aGlzLnNvdW5kbmVzc1N0YXRlID0gJ2FjdGl2ZSc7XG4gICAgICB0aGlzLmNvZ2VuY3lTdGF0ZSA9ICdpZGxlJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5wYWNrZXRQYXRoID0gdGhpcy5pbmRQYXRoO1xuICAgICAgdGhpcy52YWxpZGl0eVN0YXRlID0gJ2lkbGUnO1xuICAgICAgdGhpcy5zb3VuZG5lc3NTdGF0ZSA9ICdpZGxlJztcbiAgICAgIHRoaXMuY29nZW5jeVN0YXRlID0gJ2FjdGl2ZSc7XG4gICAgICB0aGlzLm5lZWRsZVRhcmdldCA9IG5lZWRsZUNvbmZpZGVuY2UgPz8gNTA7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNob3dDb3JyZWN0T3V0Y29tZShcbiAgICBjaXJjdWl0OiBDaXJjdWl0VHlwZSxcbiAgICBnYXRlRmxhZ3M/OiB7IHZhbGlkaXR5UGFzcz86IGJvb2xlYW47IHNvdW5kbmVzc1Bhc3M/OiBib29sZWFuOyBjb2dlbmN5UGFzcz86IGJvb2xlYW4gfSxcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5wYWNrZXRDb2xvciA9IDB4MjJkM2VlO1xuICAgIHRoaXMucGFja2V0VGFyZ2V0UHJvZ3Jlc3MgPSAxO1xuICAgIHRoaXMucGFja2V0U3BlZWQgPSAyLjg7XG5cbiAgICBpZiAoY2lyY3VpdCA9PT0gJ2RlZHVjdGl2ZScpIHtcbiAgICAgIHRoaXMudmFsaWRpdHlTdGF0ZSA9IGdhdGVGbGFncz8udmFsaWRpdHlQYXNzID8gJ3Bhc3MnIDogJ2ZhaWwnO1xuICAgICAgdGhpcy5zb3VuZG5lc3NTdGF0ZSA9IGdhdGVGbGFncz8uc291bmRuZXNzUGFzcyA/ICdwYXNzJyA6ICdmYWlsJztcbiAgICAgIHRoaXMuZW1pdFNwYXJrcyh0aGlzLnZhbGlkaXR5R2F0ZVBvcywgMHgyMmQzZWUsIDE0KTtcbiAgICAgIHRoaXMuZW1pdFNwYXJrcyh0aGlzLnNvdW5kbmVzc0dhdGVQb3MsIDB4MjJjNTVlLCAxNik7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY29nZW5jeVN0YXRlID0gZ2F0ZUZsYWdzPy5jb2dlbmN5UGFzcyA/ICdwYXNzJyA6ICdmYWlsJztcbiAgICAgIHRoaXMuZW1pdFNwYXJrcyh0aGlzLmNvZ2VuY3lHYXRlUG9zLCAweDIyZDNlZSwgMjApO1xuICAgIH1cbiAgICB0aGlzLmVtaXRTcGFya3ModGhpcy5vdXRwdXRQb3MsIDB4MjJkM2VlLCAxNik7XG4gIH1cblxuICBwdWJsaWMgc2hvd0Vycm9yT3V0Y29tZShhdFJvdXRlcjogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucGFja2V0Q29sb3IgPSAweGY1OWUwYjtcbiAgICBjb25zdCBzcGFya1BvcyA9IGF0Um91dGVyXG4gICAgICA/IHRoaXMucm91dGVyUG9zXG4gICAgICA6IHRoaXMuYWN0aXZlQnJhbmNoID09PSAnZGVkdWN0aXZlJ1xuICAgICAgICA/IHRoaXMudmFsaWRpdHlHYXRlUG9zXG4gICAgICAgIDogdGhpcy5jb2dlbmN5R2F0ZVBvcztcblxuICAgIGlmICh0aGlzLmFjdGl2ZUJyYW5jaCA9PT0gJ2RlZHVjdGl2ZScpIHtcbiAgICAgIHRoaXMudmFsaWRpdHlTdGF0ZSA9ICdmYWlsJztcbiAgICAgIHRoaXMuc291bmRuZXNzU3RhdGUgPSAnZmFpbCc7XG4gICAgfSBlbHNlIGlmICh0aGlzLmFjdGl2ZUJyYW5jaCA9PT0gJ2luZHVjdGl2ZScpIHtcbiAgICAgIHRoaXMuY29nZW5jeVN0YXRlID0gJ2ZhaWwnO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdFNwYXJrcyhzcGFya1BvcywgMHhmNTllMGIsIDI2KTtcbiAgICB0aGlzLnNoYWtlVGltZXIgPSAwLjI1O1xuICAgIHRoaXMuc2hha2VJbnRlbnNpdHkgPSA1O1xuICB9XG5cbiAgcHVibGljIHNob3dCeXBhc3NPdXRjb21lKCk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlQnJhbmNoID0gJ3NhbmRib3gnO1xuICAgIHRoaXMucGFja2V0VmlzaWJsZSA9IHRydWU7XG4gICAgdGhpcy5wYWNrZXRQYXRoID0gdGhpcy5ieXBhc3NQYXRoO1xuICAgIHRoaXMucGFja2V0UHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMucGFja2V0VGFyZ2V0UHJvZ3Jlc3MgPSAxO1xuICAgIHRoaXMucGFja2V0U3BlZWQgPSAyLjY7XG4gICAgdGhpcy5wYWNrZXRDb2xvciA9IDB4YzA4NGZjO1xuICAgIHRoaXMuZW1pdFNwYXJrcyh0aGlzLnNhbmRib3hQb3MsIDB4YzA4NGZjLCAxOCk7XG4gIH1cblxuICBwdWJsaWMgcmVzZXRUb1RpdGxlKCk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlQnJhbmNoID0gJ25vbmUnO1xuICAgIHRoaXMudmFsaWRpdHlTdGF0ZSA9ICdpZGxlJztcbiAgICB0aGlzLnNvdW5kbmVzc1N0YXRlID0gJ2lkbGUnO1xuICAgIHRoaXMuY29nZW5jeVN0YXRlID0gJ2lkbGUnO1xuICAgIHRoaXMucGFja2V0VmlzaWJsZSA9IGZhbHNlO1xuICAgIHRoaXMubmVlZGxlVGFyZ2V0ID0gNTA7XG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IEFyZ3VtZW50SXRlbSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEFSR1VNRU5UX0JBTks6IEFyZ3VtZW50SXRlbVtdID0gW1xuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIC8vIERFRFVDVElWRSBcdTIwMTQgVkFMSUQgJiBTT1VORCAoVHJ1ZSBwcmVtaXNlcyArIGxvZ2ljYWxseSBhaXJ0aWdodCBzdHJ1Y3R1cmUpXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAge1xuICAgIGlkOiAnZGVkLXZzLTAxJyxcbiAgICB0aWVyOiAxLFxuICAgIGNpcmN1aXQ6ICdkZWR1Y3RpdmUnLFxuICAgIHByZW1pc2VzOiBbXG4gICAgICAnQWxsIG5vYmxlIGdhc2VzIGhhdmUgYSBmdWxsIG91dGVyIGVsZWN0cm9uIHNoZWxsLicsXG4gICAgICAnTmVvbiBpcyBhIG5vYmxlIGdhcy4nLFxuICAgIF0sXG4gICAgY29uY2x1c2lvbjogJ1RoZXJlZm9yZSwgbmVvbiBoYXMgYSBmdWxsIG91dGVyIGVsZWN0cm9uIHNoZWxsLicsXG4gICAgZGVkdWN0aXZlVmVyZGljdDogJ3ZhbGlkX3NvdW5kJyxcbiAgICB0YWc6ICdDYXRlZ29yaWNhbCBTeWxsb2dpc20gKFZhbGlkICYgU291bmQpJyxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdCb3RoIHByZW1pc2VzIGFyZSBzY2llbnRpZmljYWxseSB0cnVlLCBhbmQgdGhlIGNvbmNsdXNpb24gZm9sbG93cyB3aXRoIDEwMCUgbG9naWNhbCBuZWNlc3NpdHkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZGVkLXZzLTAyJyxcbiAgICB0aWVyOiAxLFxuICAgIGNpcmN1aXQ6ICdkZWR1Y3RpdmUnLFxuICAgIHByZW1pc2VzOiBbXG4gICAgICAnSWYgYSB0cmlhbmdsZSBoYXMgdGhyZWUgZXF1YWwgc2lkZXMsIHRoZW4gaXQgaGFzIHRocmVlIGVxdWFsIGFuZ2xlcy4nLFxuICAgICAgJ1RyaWFuZ2xlIEFCQyBoYXMgdGhyZWUgZXF1YWwgc2lkZXMuJyxcbiAgICBdLFxuICAgIGNvbmNsdXNpb246ICdUaGVyZWZvcmUsIHRyaWFuZ2xlIEFCQyBoYXMgdGhyZWUgZXF1YWwgYW5nbGVzLicsXG4gICAgZGVkdWN0aXZlVmVyZGljdDogJ3ZhbGlkX3NvdW5kJyxcbiAgICB0YWc6ICdNb2R1cyBQb25lbnMgKFZhbGlkICYgU291bmQpJyxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdDbGFzc2ljIE1vZHVzIFBvbmVucyAoSWYgUCB0aGVuIFE7IFA7IHRoZXJlZm9yZSBRKSBidWlsdCBvbiBhIHRydWUgZ2VvbWV0cmljIHRoZW9yZW0uJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZGVkLXZzLTAzJyxcbiAgICB0aWVyOiAxLFxuICAgIGNpcmN1aXQ6ICdkZWR1Y3RpdmUnLFxuICAgIHByZW1pc2VzOiBbXG4gICAgICAnRXZlcnkgaW50ZWdlciBkaXZpc2libGUgYnkgNCBpcyBhbHNvIGRpdmlzaWJsZSBieSAyLicsXG4gICAgICAnMzYgaXMgZGl2aXNpYmxlIGJ5IDQuJyxcbiAgICBdLFxuICAgIGNvbmNsdXNpb246ICdUaGVyZWZvcmUsIDM2IGlzIGRpdmlzaWJsZSBieSAyLicsXG4gICAgZGVkdWN0aXZlVmVyZGljdDogJ3ZhbGlkX3NvdW5kJyxcbiAgICB0YWc6ICdVbml2ZXJzYWwgSW5zdGFudGlhdGlvbiAoVmFsaWQgJiBTb3VuZCknLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ1RoZSBydWxlIGlzIG1hdGhlbWF0aWNhbGx5IHRydWUsIDM2IHNhdGlzZmllcyB0aGUgY29uZGl0aW9uLCBhbmQgdGhlIGNvbmNsdXNpb24gaXMgZ3VhcmFudGVlZC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdkZWQtdnMtMDQnLFxuICAgIHRpZXI6IDIsXG4gICAgY2lyY3VpdDogJ2RlZHVjdGl2ZScsXG4gICAgcHJlbWlzZXM6IFtcbiAgICAgICdJZiBhIHN1YnN0YW5jZSBpcyBwdXJlIGxpcXVpZCB3YXRlciBhdCBzZWEgbGV2ZWwsIGl0IGJvaWxzIGF0IDEwMFx1MDBCMEMuJyxcbiAgICAgICdUaGlzIHNhbXBsZSBkb2VzIG5vdCBib2lsIGF0IDEwMFx1MDBCMEMgYXQgc2VhIGxldmVsLicsXG4gICAgXSxcbiAgICBjb25jbHVzaW9uOiAnVGhlcmVmb3JlLCB0aGlzIHNhbXBsZSBpcyBub3QgcHVyZSBsaXF1aWQgd2F0ZXIuJyxcbiAgICBkZWR1Y3RpdmVWZXJkaWN0OiAndmFsaWRfc291bmQnLFxuICAgIHRhZzogJ01vZHVzIFRvbGxlbnMgKFZhbGlkICYgU291bmQpJyxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdNb2R1cyBUb2xsZW5zIChJZiBQIHRoZW4gUTsgbm90IFE7IHRoZXJlZm9yZSBub3QgUCkgaXMgc3RydWN0dXJhbGx5IHZhbGlkIGFuZCBmYWN0dWFsbHkgc291bmQuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZGVkLXZzLTA1JyxcbiAgICB0aWVyOiAyLFxuICAgIGNpcmN1aXQ6ICdkZWR1Y3RpdmUnLFxuICAgIHByZW1pc2VzOiBbXG4gICAgICAnQWxsIG1hbW1hbHMgYnJlYXRoZSBhaXIgdXNpbmcgbHVuZ3MuJyxcbiAgICAgICdBbGwgZG9scGhpbnMgYXJlIG1hbW1hbHMuJyxcbiAgICBdLFxuICAgIGNvbmNsdXNpb246ICdUaGVyZWZvcmUsIGFsbCBkb2xwaGlucyBicmVhdGhlIGFpciB1c2luZyBsdW5ncy4nLFxuICAgIGRlZHVjdGl2ZVZlcmRpY3Q6ICd2YWxpZF9zb3VuZCcsXG4gICAgdGFnOiAnQmFyYmFyYSBTeWxsb2dpc20gKFZhbGlkICYgU291bmQpJyxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdVbml2ZXJzYWwgY2hhaW4gKEFsbCBNIGFyZSBQOyBBbGwgUyBhcmUgTTsgc28gQWxsIFMgYXJlIFApIHdpdGggZmFjdHVhbGx5IGFjY3VyYXRlIGJpb2xvZ2ljYWwgcHJlbWlzZXMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZGVkLXZzLTA2JyxcbiAgICB0aWVyOiAyLFxuICAgIGNpcmN1aXQ6ICdkZWR1Y3RpdmUnLFxuICAgIHByZW1pc2VzOiBbXG4gICAgICAnRWl0aGVyIGEgd2hvbGUgbnVtYmVyIGdyZWF0ZXIgdGhhbiAxIGlzIHByaW1lIG9yIGl0IGlzIGNvbXBvc2l0ZS4nLFxuICAgICAgJzI5IGlzIGEgd2hvbGUgbnVtYmVyIGdyZWF0ZXIgdGhhbiAxIGFuZCBpcyBub3QgY29tcG9zaXRlLicsXG4gICAgXSxcbiAgICBjb25jbHVzaW9uOiAnVGhlcmVmb3JlLCAyOSBpcyBwcmltZS4nLFxuICAgIGRlZHVjdGl2ZVZlcmRpY3Q6ICd2YWxpZF9zb3VuZCcsXG4gICAgdGFnOiAnRGlzanVuY3RpdmUgU3lsbG9naXNtIChWYWxpZCAmIFNvdW5kKScsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnRWxpbWluYXRpbmcgb25lIGJyYW5jaCBvZiBhIHRydWUgZXhoYXVzdGl2ZSBkaXNqdW5jdGlvbiBsb2dpY2FsbHkgZ3VhcmFudGVlcyB0aGUgcmVtYWluaW5nIGJyYW5jaC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdkZWQtdnMtMDcnLFxuICAgIHRpZXI6IDMsXG4gICAgY2lyY3VpdDogJ2RlZHVjdGl2ZScsXG4gICAgcHJlbWlzZXM6IFtcbiAgICAgICdJZiBhbiBvcmdhbmlzbSBwZXJmb3JtcyBwaG90b3N5bnRoZXNpcywgaXQgY29udmVydHMgbGlnaHQgaW50byBjaGVtaWNhbCBlbmVyZ3kuJyxcbiAgICAgICdJZiBhbiBvcmdhbmlzbSBjb252ZXJ0cyBsaWdodCBpbnRvIGNoZW1pY2FsIGVuZXJneSwgaXQgYWN0cyBhcyBhIHByaW1hcnkgcHJvZHVjZXIuJyxcbiAgICBdLFxuICAgIGNvbmNsdXNpb246ICdUaGVyZWZvcmUsIGlmIGFuIG9yZ2FuaXNtIHBlcmZvcm1zIHBob3Rvc3ludGhlc2lzLCBpdCBhY3RzIGFzIGEgcHJpbWFyeSBwcm9kdWNlci4nLFxuICAgIGRlZHVjdGl2ZVZlcmRpY3Q6ICd2YWxpZF9zb3VuZCcsXG4gICAgdGFnOiAnSHlwb3RoZXRpY2FsIFN5bGxvZ2lzbSAoVmFsaWQgJiBTb3VuZCknLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ1ZhbGlkIGNvbmRpdGlvbmFsIGNoYWluIChQIFx1MjE5MiBRLCBRIFx1MjE5MiBSLCB0aGVyZWZvcmUgUCBcdTIxOTIgUikgZ3JvdW5kZWQgaW4gYWNjdXJhdGUgZWNvbG9neS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdkZWQtdnMtMDgnLFxuICAgIHRpZXI6IDMsXG4gICAgY2lyY3VpdDogJ2RlZHVjdGl2ZScsXG4gICAgcHJlbWlzZXM6IFtcbiAgICAgICdObyByZXB0aWxlcyBhcmUgd2FybS1ibG9vZGVkIG1hbW1hbHMuJyxcbiAgICAgICdBbGwgaWd1YW5hcyBhcmUgcmVwdGlsZXMuJyxcbiAgICBdLFxuICAgIGNvbmNsdXNpb246ICdUaGVyZWZvcmUsIG5vIGlndWFuYXMgYXJlIHdhcm0tYmxvb2RlZCBtYW1tYWxzLicsXG4gICAgZGVkdWN0aXZlVmVyZGljdDogJ3ZhbGlkX3NvdW5kJyxcbiAgICB0YWc6ICdDZWxhcmVudCBTeWxsb2dpc20gKFZhbGlkICYgU291bmQpJyxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdFeGNsdWRpbmcgYW4gZW50aXJlIGNhdGVnb3J5IGZyb20gYSBncm91cCB2YWxpZGx5IGV4Y2x1ZGVzIGFsbCBtZW1iZXJzIG9mIHRoYXQgY2F0ZWdvcnksIHdpdGggdHJ1ZSBwcmVtaXNlcy4nLFxuICB9LFxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gREVEVUNUSVZFIFx1MjAxNCBWQUxJRCAmIFVOU09VTkQgKEFpcnRpZ2h0IGxvZ2ljLCBidXQgPj0gMSBmYWxzZSBwcmVtaXNlISlcbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICB7XG4gICAgaWQ6ICdkZWQtdnUtMDEnLFxuICAgIHRpZXI6IDEsXG4gICAgY2lyY3VpdDogJ2RlZHVjdGl2ZScsXG4gICAgcHJlbWlzZXM6IFtcbiAgICAgICdBbGwgYmlyZHMgY2FuIGZseS4nLFxuICAgICAgJ1Blbmd1aW5zIGFyZSBiaXJkcy4nLFxuICAgIF0sXG4gICAgY29uY2x1c2lvbjogJ1RoZXJlZm9yZSwgcGVuZ3VpbnMgY2FuIGZseS4nLFxuICAgIGRlZHVjdGl2ZVZlcmRpY3Q6ICd2YWxpZF91bnNvdW5kJyxcbiAgICB0YWc6ICdWYWxpZCBGb3JtLCBGYWxzZSBQcmVtaXNlJyxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdUaGUgZGVkdWN0aXZlIHN0cnVjdHVyZSBpcyAxMDAlIHZhbGlkLCBidXQgUHJlbWlzZSAxIGlzIGZhY3R1YWxseSBmYWxzZSAocGVuZ3VpbnMgYW5kIG9zdHJpY2hlcyBjYW5ub3QgZmx5KSwgbWFraW5nIGl0IHVuc291bmQuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZGVkLXZ1LTAyJyxcbiAgICB0aWVyOiAxLFxuICAgIGNpcmN1aXQ6ICdkZWR1Y3RpdmUnLFxuICAgIHByZW1pc2VzOiBbXG4gICAgICAnQWxsIG1ldGFscyBhcmUgbGlxdWlkIGF0IHJvb20gdGVtcGVyYXR1cmUuJyxcbiAgICAgICdDb3BwZXIgaXMgYSBtZXRhbC4nLFxuICAgIF0sXG4gICAgY29uY2x1c2lvbjogJ1RoZXJlZm9yZSwgY29wcGVyIGlzIGxpcXVpZCBhdCByb29tIHRlbXBlcmF0dXJlLicsXG4gICAgZGVkdWN0aXZlVmVyZGljdDogJ3ZhbGlkX3Vuc291bmQnLFxuICAgIHRhZzogJ1ZhbGlkIEZvcm0sIEZhbHNlIFByZW1pc2UnLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ0lmIHRoZSBwcmVtaXNlcyB3ZXJlIHRydWUsIHRoZSBjb25jbHVzaW9uIHdvdWxkIGhhdmUgdG8gYmUgdHJ1ZSAodmFsaWQpLiBCZWNhdXNlIG1vc3QgbWV0YWxzIGFyZSBzb2xpZCBhdCByb29tIHRlbXAsIGl0IGlzIHVuc291bmQuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZGVkLXZ1LTAzJyxcbiAgICB0aWVyOiAyLFxuICAgIGNpcmN1aXQ6ICdkZWR1Y3RpdmUnLFxuICAgIHByZW1pc2VzOiBbXG4gICAgICAnRXZlcnkgcHJpbWUgbnVtYmVyIGlzIGFuIG9kZCBudW1iZXIuJyxcbiAgICAgICcyIGlzIGEgcHJpbWUgbnVtYmVyLicsXG4gICAgXSxcbiAgICBjb25jbHVzaW9uOiAnVGhlcmVmb3JlLCAyIGlzIGFuIG9kZCBudW1iZXIuJyxcbiAgICBkZWR1Y3RpdmVWZXJkaWN0OiAndmFsaWRfdW5zb3VuZCcsXG4gICAgdGFnOiAnVmFsaWQgRm9ybSwgRmFsc2UgTWF0aCBQcmVtaXNlJyxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdWYWxpZCB1bml2ZXJzYWwgaW5zdGFudGlhdGlvbiwgYnV0IFByZW1pc2UgMSBpcyBmYWxzZSBiZWNhdXNlIDIgaXMgYW4gZXZlbiBwcmltZVx1MjAxNHNvIHRoZSBzeWxsb2dpc20gaXMgdmFsaWQgeWV0IHVuc291bmQuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZGVkLXZ1LTA0JyxcbiAgICB0aWVyOiAyLFxuICAgIGNpcmN1aXQ6ICdkZWR1Y3RpdmUnLFxuICAgIHByZW1pc2VzOiBbXG4gICAgICAnSWYgYSBwbGFuZXQgb3JiaXRzIHRoZSBTdW4sIGl0IGhhcyBhdCBsZWFzdCBvbmUgbW9vbi4nLFxuICAgICAgJ1ZlbnVzIG9yYml0cyB0aGUgU3VuLicsXG4gICAgXSxcbiAgICBjb25jbHVzaW9uOiAnVGhlcmVmb3JlLCBWZW51cyBoYXMgYXQgbGVhc3Qgb25lIG1vb24uJyxcbiAgICBkZWR1Y3RpdmVWZXJkaWN0OiAndmFsaWRfdW5zb3VuZCcsXG4gICAgdGFnOiAnTW9kdXMgUG9uZW5zLCBVbnNvdW5kJyxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdTdHJ1Y3R1cmFsbHkgdmFsaWQgTW9kdXMgUG9uZW5zLCBidXQgZmFjdHVhbGx5IHVuc291bmQgYmVjYXVzZSBQcmVtaXNlIDEgaXMgZmFsc2UgKE1lcmN1cnkgYW5kIFZlbnVzIGhhdmUgbm8gbW9vbnMpLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2RlZC12dS0wNScsXG4gICAgdGllcjogMixcbiAgICBjaXJjdWl0OiAnZGVkdWN0aXZlJyxcbiAgICBwcmVtaXNlczogW1xuICAgICAgJ0FsbCBmaXNoIGxpdmUgZXhjbHVzaXZlbHkgaW4gc2FsdHdhdGVyIG9jZWFucy4nLFxuICAgICAgJ1JhaW5ib3cgdHJvdXQgYXJlIGZpc2guJyxcbiAgICBdLFxuICAgIGNvbmNsdXNpb246ICdUaGVyZWZvcmUsIHJhaW5ib3cgdHJvdXQgbGl2ZSBleGNsdXNpdmVseSBpbiBzYWx0d2F0ZXIgb2NlYW5zLicsXG4gICAgZGVkdWN0aXZlVmVyZGljdDogJ3ZhbGlkX3Vuc291bmQnLFxuICAgIHRhZzogJ1ZhbGlkIEZvcm0sIEZhbHNlIFByZW1pc2UnLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ1RoZSBjb25jbHVzaW9uIGZvbGxvd3MgbmVjZXNzYXJpbHkgZnJvbSB0aGUgcHJlbWlzZXMgKHZhbGlkKSwgYnV0IGZyZXNod2F0ZXIgZmlzaCBkaXNwcm92ZSBQcmVtaXNlIDEgKHVuc291bmQpLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2RlZC12dS0wNicsXG4gICAgdGllcjogMyxcbiAgICBjaXJjdWl0OiAnZGVkdWN0aXZlJyxcbiAgICBwcmVtaXNlczogW1xuICAgICAgJ0FsbCBzcGlkZXJzIGFyZSBpbnNlY3RzLicsXG4gICAgICAnQWxsIGluc2VjdHMgaGF2ZSBzaXggbGVncy4nLFxuICAgIF0sXG4gICAgY29uY2x1c2lvbjogJ1RoZXJlZm9yZSwgYWxsIHNwaWRlcnMgaGF2ZSBzaXggbGVncy4nLFxuICAgIGRlZHVjdGl2ZVZlcmRpY3Q6ICd2YWxpZF91bnNvdW5kJyxcbiAgICB0YWc6ICdCYXJiYXJhIEZvcm0sIFVuc291bmQnLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ1ZhbGlkIHRyYW5zaXRpdmUgY2hhaW4gKEEgXHUyMTkyIEIgXHUyMTkyIEMpLCBidXQgdW5zb3VuZCBiZWNhdXNlIHNwaWRlcnMgYXJlIGFyYWNobmlkcywgbm90IGluc2VjdHMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZGVkLXZ1LTA3JyxcbiAgICB0aWVyOiAzLFxuICAgIGNpcmN1aXQ6ICdkZWR1Y3RpdmUnLFxuICAgIHByZW1pc2VzOiBbXG4gICAgICAnQWxsIHBsYW5ldHMgaW4gb3VyIHNvbGFyIHN5c3RlbSBhcmUgbWFkZSBvZiBzb2xpZCBpcm9uLicsXG4gICAgICAnSnVwaXRlciBpcyBhIHBsYW5ldCBpbiBvdXIgc29sYXIgc3lzdGVtLicsXG4gICAgXSxcbiAgICBjb25jbHVzaW9uOiAnVGhlcmVmb3JlLCBKdXBpdGVyIGlzIG1hZGUgb2Ygc29saWQgaXJvbi4nLFxuICAgIGRlZHVjdGl2ZVZlcmRpY3Q6ICd2YWxpZF91bnNvdW5kJyxcbiAgICB0YWc6ICdWYWxpZCBGb3JtLCBGYWxzZSBQcmVtaXNlJyxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdQZXJmZWN0bHkgdmFsaWQgZGVkdWN0aXZlIGZvcm0sIGJ1dCB1bnNvdW5kIGJlY2F1c2UgZ2FzIGdpYW50cyBmYWxzaWZ5IFByZW1pc2UgMS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdkZWQtdnUtMDgnLFxuICAgIHRpZXI6IDMsXG4gICAgY2lyY3VpdDogJ2RlZHVjdGl2ZScsXG4gICAgcHJlbWlzZXM6IFtcbiAgICAgICdJZiBhIHF1YWRyaWxhdGVyYWwgaGFzIGZvdXIgcmlnaHQgYW5nbGVzLCBpdCBtdXN0IGJlIGEgc3F1YXJlLicsXG4gICAgICAnVGhpcyByZWN0YW5ndWxhciBkb29yd2F5IGhhcyBmb3VyIHJpZ2h0IGFuZ2xlcy4nLFxuICAgIF0sXG4gICAgY29uY2x1c2lvbjogJ1RoZXJlZm9yZSwgdGhpcyByZWN0YW5ndWxhciBkb29yd2F5IG11c3QgYmUgYSBzcXVhcmUuJyxcbiAgICBkZWR1Y3RpdmVWZXJkaWN0OiAndmFsaWRfdW5zb3VuZCcsXG4gICAgdGFnOiAnVmFsaWQgRm9ybSwgRmFsc2UgRGVmaW5pdGlvbicsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnVmFsaWQgTW9kdXMgUG9uZW5zLCBidXQgdW5zb3VuZDogbm9uLXNxdWFyZSByZWN0YW5nbGVzIGFsc28gaGF2ZSBmb3VyIHJpZ2h0IGFuZ2xlcywgc28gUHJlbWlzZSAxIGlzIGZhbHNlLicsXG4gIH0sXG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAvLyBERURVQ1RJVkUgXHUyMDE0IElOVkFMSUQgKEZvcm1hbCBsb2dpY2FsIGZhbGxhY3kgXHUyMDE0IGNvbmNsdXNpb24gZG9lcyBOT1QgZm9sbG93KVxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIHtcbiAgICBpZDogJ2RlZC1pbnYtMDEnLFxuICAgIHRpZXI6IDEsXG4gICAgY2lyY3VpdDogJ2RlZHVjdGl2ZScsXG4gICAgcHJlbWlzZXM6IFtcbiAgICAgICdJZiBpdCByYWlucywgdGhlIGNvdXJ0eWFyZCBwYXZlbWVudCBnZXRzIHdldC4nLFxuICAgICAgJ1RoZSBjb3VydHlhcmQgcGF2ZW1lbnQgaXMgd2V0LicsXG4gICAgXSxcbiAgICBjb25jbHVzaW9uOiAnVGhlcmVmb3JlLCBpdCByYWluZWQuJyxcbiAgICBkZWR1Y3RpdmVWZXJkaWN0OiAnaW52YWxpZCcsXG4gICAgdGFnOiAnQWZmaXJtaW5nIHRoZSBDb25zZXF1ZW50JyxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdJbnZhbGlkIGZvcm1hbCBmYWxsYWN5OiB0aGUgcGF2ZW1lbnQgY291bGQgYmUgd2V0IGZyb20gc3ByaW5rbGVycyBvciBhIGhvc2UuIFEgYmVpbmcgdHJ1ZSBkb2VzIG5vdCBndWFyYW50ZWUgUC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdkZWQtaW52LTAyJyxcbiAgICB0aWVyOiAxLFxuICAgIGNpcmN1aXQ6ICdkZWR1Y3RpdmUnLFxuICAgIHByZW1pc2VzOiBbXG4gICAgICAnQWxsIGRvZ3MgYXJlIG1hbW1hbHMuJyxcbiAgICAgICdBbGwgd2hhbGVzIGFyZSBtYW1tYWxzLicsXG4gICAgXSxcbiAgICBjb25jbHVzaW9uOiAnVGhlcmVmb3JlLCBhbGwgZG9ncyBhcmUgd2hhbGVzLicsXG4gICAgZGVkdWN0aXZlVmVyZGljdDogJ2ludmFsaWQnLFxuICAgIHRhZzogJ1VuZGlzdHJpYnV0ZWQgTWlkZGxlJyxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdJbnZhbGlkOiBzaGFyaW5nIGEgYnJvYWRlciBjYXRlZ29yeSAoXCJtYW1tYWxzXCIpIGRvZXMgbm90IG1lYW4gdHdvIHN1Ymdyb3VwcyBvdmVybGFwLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2RlZC1pbnYtMDMnLFxuICAgIHRpZXI6IDIsXG4gICAgY2lyY3VpdDogJ2RlZHVjdGl2ZScsXG4gICAgcHJlbWlzZXM6IFtcbiAgICAgICdJZiB5b3UgbGl2ZSBpbiBUb2t5bywgdGhlbiB5b3UgbGl2ZSBpbiBKYXBhbi4nLFxuICAgICAgJ01heWEgZG9lcyBub3QgbGl2ZSBpbiBUb2t5by4nLFxuICAgIF0sXG4gICAgY29uY2x1c2lvbjogJ1RoZXJlZm9yZSwgTWF5YSBkb2VzIG5vdCBsaXZlIGluIEphcGFuLicsXG4gICAgZGVkdWN0aXZlVmVyZGljdDogJ2ludmFsaWQnLFxuICAgIHRhZzogJ0RlbnlpbmcgdGhlIEFudGVjZWRlbnQnLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ0ludmFsaWQgZmFsbGFjeTogTWF5YSBjb3VsZCBsaXZlIGluIE9zYWthIG9yIEt5b3RvLiBcIk5vdCBQXCIgZG9lcyBub3QgbG9naWNhbGx5IGVudGFpbCBcIk5vdCBRXCIuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZGVkLWludi0wNCcsXG4gICAgdGllcjogMixcbiAgICBjaXJjdWl0OiAnZGVkdWN0aXZlJyxcbiAgICBwcmVtaXNlczogW1xuICAgICAgJ0FsbCBzcXVhcmVzIGFyZSByZWN0YW5nbGVzLicsXG4gICAgICAnU2hhcGUgWCBpcyBhIHJlY3RhbmdsZS4nLFxuICAgIF0sXG4gICAgY29uY2x1c2lvbjogJ1RoZXJlZm9yZSwgU2hhcGUgWCBpcyBhIHNxdWFyZS4nLFxuICAgIGRlZHVjdGl2ZVZlcmRpY3Q6ICdpbnZhbGlkJyxcbiAgICB0YWc6ICdDb252ZXJzZSBFcnJvcicsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnSW52YWxpZDogZXZlcnkgc3F1YXJlIGlzIGEgcmVjdGFuZ2xlLCBidXQgYSByZWN0YW5nbGUgZG9lcyBub3QgaGF2ZSB0byBoYXZlIGZvdXIgZXF1YWwgc2lkZXMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZGVkLWludi0wNScsXG4gICAgdGllcjogMixcbiAgICBjaXJjdWl0OiAnZGVkdWN0aXZlJyxcbiAgICBwcmVtaXNlczogW1xuICAgICAgJ1NvbWUgbXVzaWNpYW5zIGFyZSBzb2Z0d2FyZSBlbmdpbmVlcnMuJyxcbiAgICAgICdBbGwgc29mdHdhcmUgZW5naW5lZXJzIHVzZSBjb21wdXRlcnMuJyxcbiAgICBdLFxuICAgIGNvbmNsdXNpb246ICdUaGVyZWZvcmUsIGFsbCBtdXNpY2lhbnMgdXNlIGNvbXB1dGVycy4nLFxuICAgIGRlZHVjdGl2ZVZlcmRpY3Q6ICdpbnZhbGlkJyxcbiAgICB0YWc6ICdJbGxpY2l0IEdlbmVyYWxpemF0aW9uIGluIFN5bGxvZ2lzbScsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnSW52YWxpZDogUHJlbWlzZSAxIG9ubHkgcmVmZXJzIHRvICpzb21lKiBtdXNpY2lhbnMsIHNvIGEgY29uY2x1c2lvbiBhYm91dCAqYWxsKiBtdXNpY2lhbnMgZG9lcyBub3QgZm9sbG93LicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2RlZC1pbnYtMDYnLFxuICAgIHRpZXI6IDMsXG4gICAgY2lyY3VpdDogJ2RlZHVjdGl2ZScsXG4gICAgcHJlbWlzZXM6IFtcbiAgICAgICdJZiBhIHN0dWRlbnQgc3R1ZGllcyBldmVyeSBuaWdodCwgdGhleSBwYXNzIHRoZSBleGFtLicsXG4gICAgICAnRGV2b24gcGFzc2VkIHRoZSBleGFtLicsXG4gICAgXSxcbiAgICBjb25jbHVzaW9uOiAnVGhlcmVmb3JlLCBEZXZvbiBzdHVkaWVkIGV2ZXJ5IG5pZ2h0LicsXG4gICAgZGVkdWN0aXZlVmVyZGljdDogJ2ludmFsaWQnLFxuICAgIHRhZzogJ0FmZmlybWluZyB0aGUgQ29uc2VxdWVudCcsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnSW52YWxpZDogcGFzc2luZyBpcyBndWFyYW50ZWVkIGJ5IHN0dWR5aW5nIGV2ZXJ5IG5pZ2h0LCBidXQgRGV2b24gY291bGQgaGF2ZSBwYXNzZWQgdGhyb3VnaCBwcmlvciBtYXN0ZXJ5IG9yIGNyYW1taW5nLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2RlZC1pbnYtMDcnLFxuICAgIHRpZXI6IDMsXG4gICAgY2lyY3VpdDogJ2RlZHVjdGl2ZScsXG4gICAgcHJlbWlzZXM6IFtcbiAgICAgICdObyByZXB0aWxlcyBoYXZlIGZ1ci4nLFxuICAgICAgJ1NoYXJrcyBkbyBub3QgaGF2ZSBmdXIuJyxcbiAgICBdLFxuICAgIGNvbmNsdXNpb246ICdUaGVyZWZvcmUsIHNoYXJrcyBhcmUgcmVwdGlsZXMuJyxcbiAgICBkZWR1Y3RpdmVWZXJkaWN0OiAnaW52YWxpZCcsXG4gICAgdGFnOiAnRmFsbGFjeSBvZiBFeGNsdXNpdmUgLyBSZXZlcnNlZCBOZWdhdGlvbicsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnSW52YWxpZDogbGFja2luZyBmdXIgZG9lcyBub3QgcGxhY2UgYW4gYW5pbWFsIGluc2lkZSB0aGUgcmVwdGlsZSBjYXRlZ29yeS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdkZWQtaW52LTA4JyxcbiAgICB0aWVyOiAzLFxuICAgIGNpcmN1aXQ6ICdkZWR1Y3RpdmUnLFxuICAgIHByZW1pc2VzOiBbXG4gICAgICAnQWxsIHJvc2VzIGFyZSBmbG93ZXJzLicsXG4gICAgICAnU29tZSBmbG93ZXJzIGZhZGUgcXVpY2tseS4nLFxuICAgIF0sXG4gICAgY29uY2x1c2lvbjogJ1RoZXJlZm9yZSwgc29tZSByb3NlcyBmYWRlIHF1aWNrbHkuJyxcbiAgICBkZWR1Y3RpdmVWZXJkaWN0OiAnaW52YWxpZCcsXG4gICAgdGFnOiAnVW5kaXN0cmlidXRlZCBNaWRkbGUgKFRydWUgQ29uY2x1c2lvbiBUcmFwKScsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnSW52YWxpZCBldmVuIHRob3VnaCB0aGUgY29uY2x1c2lvbiBoYXBwZW5zIHRvIGJlIHRydWUgaW4gcmVhbCBsaWZlOiB0aGUgZmxvd2VycyB0aGF0IGZhZGUgcXVpY2tseSBtaWdodCBub3QgaW5jbHVkZSByb3Nlcy4nLFxuICB9LFxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gSU5EVUNUSVZFIFx1MjAxNCBTVFJPTkcgLyBDT0dFTlQgKExhcmdlLCBkaXZlcnNlLCB1bmJpYXNlZCBzYW1wbGUpXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAge1xuICAgIGlkOiAnaW5kLXN0ci0wMScsXG4gICAgdGllcjogMSxcbiAgICBjaXJjdWl0OiAnaW5kdWN0aXZlJyxcbiAgICBwcmVtaXNlczogW1xuICAgICAgJ0EgcmFuZG9tIHN1cnZleSBvZiAyLDQwMCB2b3RlcnMgYWNyb3NzIGFsbCAxMiBkaXN0cmljdHMgZm91bmQgNjglIHN1cHBvcnQgYnVpbGRpbmcgYSBuZXcgcHVibGljIGxpYnJhcnkuJyxcbiAgICAgICdUaGUgc2FtcGxlIG1hdGNoZWQgY2Vuc3VzIGRlbW9ncmFwaGljcyBmb3IgYWdlIGFuZCBpbmNvbWUuJyxcbiAgICBdLFxuICAgIGNvbmNsdXNpb246ICdUaGVyZWZvcmUsIGEgbWFqb3JpdHkgb2YgY2l0eSB2b3RlcnMgbGlrZWx5IHN1cHBvcnQgdGhlIGxpYnJhcnkgcHJvcG9zYWwuJyxcbiAgICBpbmR1Y3RpdmVWZXJkaWN0OiAnc3Ryb25nJyxcbiAgICBpbmR1Y3RpdmVNZXRyaWNzOiB7XG4gICAgICBzYW1wbGVTaXplOiAnbiA9IDIsNDAwJyxcbiAgICAgIGRpdmVyc2l0eTogJ0hpZ2gnLFxuICAgICAgYmlhc1Jpc2s6ICdMb3cnLFxuICAgICAgY29uZmlkZW5jZTogODYsXG4gICAgfSxcbiAgICB0YWc6ICdSZXByZXNlbnRhdGl2ZSBSYW5kb20gU2FtcGxlJyxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdMYXJnZSwgcmFuZG9tbHkgc2VsZWN0ZWQsIGRlbW9ncmFwaGljYWxseSBiYWxhbmNlZCBzYW1wbGUgc3VwcG9ydHMgYSB3ZWxsLWNhbGlicmF0ZWQgcHJvYmFiaWxpc3RpYyBjb25jbHVzaW9uLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2luZC1zdHItMDInLFxuICAgIHRpZXI6IDEsXG4gICAgY2lyY3VpdDogJ2luZHVjdGl2ZScsXG4gICAgcHJlbWlzZXM6IFtcbiAgICAgICdFbmdpbmVlcnMgc3RyZXNzLXRlc3RlZCA1MDAgcmFuZG9tbHkgcHVsbGVkIGJhdHRlcmllcyBmcm9tIDEwIGRpZmZlcmVudCBmYWN0b3J5IGJhdGNoZXMuJyxcbiAgICAgICc0OTcgYmF0dGVyaWVzIGhlbGQgb3ZlciA5NSUgY2FwYWNpdHkgYWZ0ZXIgNTAwIGNoYXJnZSBjeWNsZXMuJyxcbiAgICBdLFxuICAgIGNvbmNsdXNpb246ICdUaGVyZWZvcmUsIGJhdHRlcmllcyBmcm9tIHRoaXMgcHJvZHVjdGlvbiBsaW5lIHdpbGwgcHJvYmFibHkgcmV0YWluIGhpZ2ggY2FwYWNpdHkuJyxcbiAgICBpbmR1Y3RpdmVWZXJkaWN0OiAnc3Ryb25nJyxcbiAgICBpbmR1Y3RpdmVNZXRyaWNzOiB7XG4gICAgICBzYW1wbGVTaXplOiAnbiA9IDUwMCAoMTAgYmF0Y2hlcyknLFxuICAgICAgZGl2ZXJzaXR5OiAnSGlnaCcsXG4gICAgICBiaWFzUmlzazogJ0xvdycsXG4gICAgICBjb25maWRlbmNlOiA5MSxcbiAgICB9LFxuICAgIHRhZzogJ1F1YWxpdHktQ29udHJvbCBJbmR1Y3Rpb24nLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ1JhbmRvbSBzYW1wbGluZyBhY3Jvc3MgbXVsdGlwbGUgYmF0Y2hlcyB3aXRoIGEgY29uc2lzdGVudCA5OS40JSBwYXNzIHJhdGUgeWllbGRzIGEgc3Ryb25nIGluZHVjdGl2ZSBpbmZlcmVuY2UuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnaW5kLXN0ci0wMycsXG4gICAgdGllcjogMSxcbiAgICBjaXJjdWl0OiAnaW5kdWN0aXZlJyxcbiAgICBwcmVtaXNlczogW1xuICAgICAgJ092ZXIgdGhlIHBhc3QgNDAgeWVhcnMsIGxha2UgaWNlIGF0IHRoaXMgd2VhdGhlciBzdGF0aW9uIGhhcyBtZWx0ZWQgYnkgQXByaWwgMTUgaW4gMzggb2YgNDAgc3ByaW5ncy4nLFxuICAgICAgJ0N1cnJlbnQgc3ByaW5nIHRlbXBlcmF0dXJlcyBtYXRjaCB0aGUgNDAteWVhciBhdmVyYWdlLicsXG4gICAgXSxcbiAgICBjb25jbHVzaW9uOiAnVGhlcmVmb3JlLCB0aGUgbGFrZSBpY2Ugd2lsbCBsaWtlbHkgbWVsdCBieSBtaWQtQXByaWwgdGhpcyB5ZWFyLicsXG4gICAgaW5kdWN0aXZlVmVyZGljdDogJ3N0cm9uZycsXG4gICAgaW5kdWN0aXZlTWV0cmljczoge1xuICAgICAgc2FtcGxlU2l6ZTogJzQwIHllYXJzJyxcbiAgICAgIGRpdmVyc2l0eTogJ0hpZ2gnLFxuICAgICAgYmlhc1Jpc2s6ICdMb3cnLFxuICAgICAgY29uZmlkZW5jZTogODQsXG4gICAgfSxcbiAgICB0YWc6ICdMb25naXR1ZGluYWwgVHJlbmQnLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ0ZvdXIgZGVjYWRlcyBvZiBjb25zaXN0ZW50IGhpc3RvcmljYWwgcmVjb3JkcyB1bmRlciBjb21wYXJhYmxlIGNvbmRpdGlvbnMgcHJvdmlkZSBzdHJvbmcgaW5kdWN0aXZlIHN1cHBvcnQuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnaW5kLXN0ci0wNCcsXG4gICAgdGllcjogMixcbiAgICBjaXJjdWl0OiAnaW5kdWN0aXZlJyxcbiAgICBwcmVtaXNlczogW1xuICAgICAgJ0luIGEgZG91YmxlLWJsaW5kIHRyaWFsIG9mIDEsODAwIHBhdGllbnRzIGFjcm9zcyAxNSBjbGluaWNzLCB0aGUgbmV3IGFsbGVyZ3kgc3ByYXkgcmVkdWNlZCBzeW1wdG9tcyBpbiA4MSUgb2YgY2FzZXMgdmVyc3VzIDI0JSBvbiBwbGFjZWJvLicsXG4gICAgICAnUGFydGljaXBhbnRzIHZhcmllZCBpbiBhZ2UsIGFsbGVyZ3kgc2V2ZXJpdHksIGFuZCByZWdpb24uJyxcbiAgICBdLFxuICAgIGNvbmNsdXNpb246ICdUaGVyZWZvcmUsIHRoZSBzcHJheSBpcyBsaWtlbHkgZWZmZWN0aXZlIGZvciBtb3N0IGFkdWx0IGFsbGVyZ3kgcGF0aWVudHMuJyxcbiAgICBpbmR1Y3RpdmVWZXJkaWN0OiAnc3Ryb25nJyxcbiAgICBpbmR1Y3RpdmVNZXRyaWNzOiB7XG4gICAgICBzYW1wbGVTaXplOiAnbiA9IDEsODAwICgxNSBjbGluaWNzKScsXG4gICAgICBkaXZlcnNpdHk6ICdIaWdoJyxcbiAgICAgIGJpYXNSaXNrOiAnTG93JyxcbiAgICAgIGNvbmZpZGVuY2U6IDg5LFxuICAgIH0sXG4gICAgdGFnOiAnQ29udHJvbGxlZCBDbGluaWNhbCBJbmR1Y3Rpb24nLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ0RvdWJsZS1ibGluZCBjb250cm9scywgcGxhY2VibyBjb21wYXJpc29uLCBhbmQgbGFyZ2UgbXVsdGktc2l0ZSBkaXZlcnNpdHkgbWFrZSB0aGlzIGEgY29nZW50IGluZHVjdGl2ZSBhcmd1bWVudC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdpbmQtc3RyLTA1JyxcbiAgICB0aWVyOiAyLFxuICAgIGNpcmN1aXQ6ICdpbmR1Y3RpdmUnLFxuICAgIHByZW1pc2VzOiBbXG4gICAgICAnTWFyaW5lIGJpb2xvZ2lzdHMgc2FtcGxlZCB3YXRlciBhdCA5MCByYW5kb21seSBjaG9zZW4gY29vcmRpbmF0ZXMgYWNyb3NzIHRoZSBiYXkgZHVyaW5nIGV2ZXJ5IHNlYXNvbiBmb3IgMyB5ZWFycy4nLFxuICAgICAgJ0Rpc3NvbHZlZCBveHlnZW4gc3RheWVkIGFib3ZlIGhlYWx0aHkgdGhyZXNob2xkcyBpbiA5NCUgb2YgcmVhZGluZ3MuJyxcbiAgICBdLFxuICAgIGNvbmNsdXNpb246ICdUaGVyZWZvcmUsIHRoZSBiYXkgcHJvYmFibHkgbWFpbnRhaW5zIGhlYWx0aHkgb3h5Z2VuIGxldmVscyB5ZWFyLXJvdW5kLicsXG4gICAgaW5kdWN0aXZlVmVyZGljdDogJ3N0cm9uZycsXG4gICAgaW5kdWN0aXZlTWV0cmljczoge1xuICAgICAgc2FtcGxlU2l6ZTogJzkwIHNpdGVzIFx1MDBENyAxMiBzZWFzb25zJyxcbiAgICAgIGRpdmVyc2l0eTogJ0hpZ2gnLFxuICAgICAgYmlhc1Jpc2s6ICdMb3cnLFxuICAgICAgY29uZmlkZW5jZTogODUsXG4gICAgfSxcbiAgICB0YWc6ICdTdHJhdGlmaWVkIEVudmlyb25tZW50YWwgU2FtcGxlJyxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdTYW1wbGluZyBhY3Jvc3Mgc3BhY2UgYW5kIGFsbCBzZWFzb25zIGF2b2lkcyBzZWFzb25hbCBiaWFzIGFuZCBzdHJvbmdseSBzdXBwb3J0cyB0aGUgcHJvYmFiaWxpc3RpYyBjbGFpbS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdpbmQtc3RyLTA2JyxcbiAgICB0aWVyOiAyLFxuICAgIGNpcmN1aXQ6ICdpbmR1Y3RpdmUnLFxuICAgIHByZW1pc2VzOiBbXG4gICAgICAnQSBzY2hvb2wgZGlzdHJpY3QgcmFuZG9tbHkgYXVkaXRlZCA2MDAgc3R1ZGVudCBsYXB0b3BzIGZyb20gYWxsIDggaGlnaCBzY2hvb2xzLicsXG4gICAgICAnT25seSAzJSBuZWVkZWQgaGluZ2UgcmVwYWlycyBhZnRlciB0d28geWVhcnMgb2YgZGFpbHkgdXNlLicsXG4gICAgXSxcbiAgICBjb25jbHVzaW9uOiAnVGhlcmVmb3JlLCB0aGlzIGxhcHRvcCBtb2RlbCBpcyBwcm9iYWJseSBkdXJhYmxlIGVub3VnaCBmb3IgZGlzdHJpY3Qtd2lkZSByb2xsb3V0LicsXG4gICAgaW5kdWN0aXZlVmVyZGljdDogJ3N0cm9uZycsXG4gICAgaW5kdWN0aXZlTWV0cmljczoge1xuICAgICAgc2FtcGxlU2l6ZTogJ24gPSA2MDAgKDggc2Nob29scyknLFxuICAgICAgZGl2ZXJzaXR5OiAnSGlnaCcsXG4gICAgICBiaWFzUmlzazogJ0xvdycsXG4gICAgICBjb25maWRlbmNlOiA4MixcbiAgICB9LFxuICAgIHRhZzogJ0Nyb3NzLVNpdGUgUmFuZG9tIEF1ZGl0JyxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdCcm9hZCByYW5kb20gY292ZXJhZ2UgYWNyb3NzIGV2ZXJ5IHNjaG9vbCBpbiB0aGUgZGlzdHJpY3QganVzdGlmaWVzIGEgc3Ryb25nIGluZHVjdGl2ZSBmb3JlY2FzdC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdpbmQtc3RyLTA3JyxcbiAgICB0aWVyOiAzLFxuICAgIGNpcmN1aXQ6ICdpbmR1Y3RpdmUnLFxuICAgIHByZW1pc2VzOiBbXG4gICAgICAnQWdyb25vbWlzdHMgdGVzdGVkIGEgZHJvdWdodC1yZXNpc3RhbnQgd2hlYXQgc3RyYWluIG9uIDEyMCByYW5kb21seSBhc3NpZ25lZCBwbG90cyBhY3Jvc3MgZm91ciBzb2lsIHR5cGVzLicsXG4gICAgICAnSXQgb3V0cGVyZm9ybWVkIHN0YW5kYXJkIHdoZWF0IGJ5IDE4JSBpbiBkcnkgY29uZGl0aW9ucyBvbiAxMTIgb2YgdGhlIHBsb3RzLicsXG4gICAgXSxcbiAgICBjb25jbHVzaW9uOiAnVGhlcmVmb3JlLCB0aGUgc3RyYWluIHdpbGwgbGlrZWx5IGltcHJvdmUgZHJ5LXNlYXNvbiB5aWVsZHMgYWNyb3NzIHNpbWlsYXIgcmVnaW9uYWwgZmFybXMuJyxcbiAgICBpbmR1Y3RpdmVWZXJkaWN0OiAnc3Ryb25nJyxcbiAgICBpbmR1Y3RpdmVNZXRyaWNzOiB7XG4gICAgICBzYW1wbGVTaXplOiAnMTIwIHBsb3RzICg0IHNvaWxzKScsXG4gICAgICBkaXZlcnNpdHk6ICdIaWdoJyxcbiAgICAgIGJpYXNSaXNrOiAnTG93JyxcbiAgICAgIGNvbmZpZGVuY2U6IDg4LFxuICAgIH0sXG4gICAgdGFnOiAnUmFuZG9taXplZCBGaWVsZCBUcmlhbCcsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnUmFuZG9tIHBsb3QgYXNzaWdubWVudCBhY3Jvc3MgZGl2ZXJzZSBzb2lsIGNvbmRpdGlvbnMga2VlcHMgYmlhcyBsb3cgYW5kIG1ha2VzIHRoZSBpbmR1Y3RpdmUgZ2VuZXJhbGl6YXRpb24gc3Ryb25nLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2luZC1zdHItMDgnLFxuICAgIHRpZXI6IDMsXG4gICAgY2lyY3VpdDogJ2luZHVjdGl2ZScsXG4gICAgcHJlbWlzZXM6IFtcbiAgICAgICdBbiBpbmRlcGVuZGVudCBsYWIgYmVuY2htYXJrZWQgMzIwIHJhbmRvbWx5IHNlbGVjdGVkIG11bmljaXBhbCBidXNlcyBvdmVyIDE4IG1vbnRocyBvZiBjaXR5IHJvdXRlcy4nLFxuICAgICAgJ0VsZWN0cmljIGJ1c2VzIGF2ZXJhZ2VkIDQyJSBsb3dlciBtYWludGVuYW5jZSBjb3N0IHBlciBtaWxlIHRoYW4gZGllc2VsIGJ1c2VzLicsXG4gICAgXSxcbiAgICBjb25jbHVzaW9uOiAnVGhlcmVmb3JlLCBzd2l0Y2hpbmcgc2ltaWxhciBjaXR5IHJvdXRlcyB0byBlbGVjdHJpYyBidXNlcyB3aWxsIHByb2JhYmx5IHJlZHVjZSBtYWludGVuYW5jZSBjb3N0cy4nLFxuICAgIGluZHVjdGl2ZVZlcmRpY3Q6ICdzdHJvbmcnLFxuICAgIGluZHVjdGl2ZU1ldHJpY3M6IHtcbiAgICAgIHNhbXBsZVNpemU6ICczMjAgYnVzZXMgKDE4IG1vKScsXG4gICAgICBkaXZlcnNpdHk6ICdIaWdoJyxcbiAgICAgIGJpYXNSaXNrOiAnTG93JyxcbiAgICAgIGNvbmZpZGVuY2U6IDgzLFxuICAgIH0sXG4gICAgdGFnOiAnSW5kZXBlbmRlbnQgTG9uZ2l0dWRpbmFsIERhdGEnLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ0xhcmdlIGZsZWV0IHNpemUsIGV4dGVuZGVkIGR1cmF0aW9uLCBhbmQgYW4gaW5kZXBlbmRlbnQgZXZhbHVhdG9yIHlpZWxkIGEgY29nZW50IGluZHVjdGl2ZSBnZW5lcmFsaXphdGlvbi4nLFxuICB9LFxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gSU5EVUNUSVZFIFx1MjAxNCBIQVNUWSAvIEJJQVNFRCBHRU5FUkFMSVpBVElPTiAoVGlueSBvciBiaWFzZWQgc2FtcGxlKVxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIHtcbiAgICBpZDogJ2luZC1oYXMtMDEnLFxuICAgIHRpZXI6IDEsXG4gICAgY2lyY3VpdDogJ2luZHVjdGl2ZScsXG4gICAgcHJlbWlzZXM6IFtcbiAgICAgICdNeSBmcmllbmQgYm91Z2h0IGEgcmVkIGhhdGNoYmFjayBhbmQgaXRzIHRyYW5zbWlzc2lvbiBmYWlsZWQgaW4gdGhlIGZpcnN0IG1vbnRoLicsXG4gICAgICAnTXkgbmVpZ2hib3IgYWxzbyBoYWQgYSByZWQgY2FyIHRoYXQgYnJva2UgZG93biBsYXN0IHdlZWsuJyxcbiAgICBdLFxuICAgIGNvbmNsdXNpb246ICdUaGVyZWZvcmUsIGFsbCByZWQgY2FycyBhcmUgbWVjaGFuaWNhbGx5IHVucmVsaWFibGUuJyxcbiAgICBpbmR1Y3RpdmVWZXJkaWN0OiAnaGFzdHknLFxuICAgIGluZHVjdGl2ZU1ldHJpY3M6IHtcbiAgICAgIHNhbXBsZVNpemU6ICduID0gMiBhbmVjZG90ZXMnLFxuICAgICAgZGl2ZXJzaXR5OiAnTG93JyxcbiAgICAgIGJpYXNSaXNrOiAnSGlnaCcsXG4gICAgICBjb25maWRlbmNlOiAxNCxcbiAgICB9LFxuICAgIHRhZzogJ0hhc3R5IEdlbmVyYWxpemF0aW9uIChUaW55IFNhbXBsZSknLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ1R3byBwZXJzb25hbCBhbmVjZG90ZXMgYXJlIGZhciB0b28gc21hbGwgYSBzYW1wbGUgdG8gZ2VuZXJhbGl6ZSBhYm91dCBtaWxsaW9ucyBvZiB2ZWhpY2xlcy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdpbmQtaGFzLTAyJyxcbiAgICB0aWVyOiAxLFxuICAgIGNpcmN1aXQ6ICdpbmR1Y3RpdmUnLFxuICAgIHByZW1pc2VzOiBbXG4gICAgICAnQSByZXBvcnRlciBpbnRlcnZpZXdlZCAxNSBwZW9wbGUgbGVhdmluZyBhIHZlZ2FuIGJha2VyeS4nLFxuICAgICAgJzE0IG9mIHRoZW0gc2FpZCB0aGUgY2l0eSBuZWVkcyBtb3JlIHBsYW50LWJhc2VkIHJlc3RhdXJhbnRzLicsXG4gICAgXSxcbiAgICBjb25jbHVzaW9uOiAnVGhlcmVmb3JlLCBvdmVyIDkwJSBvZiBjaXR5IHJlc2lkZW50cyB3YW50IG1vcmUgcGxhbnQtYmFzZWQgcmVzdGF1cmFudHMuJyxcbiAgICBpbmR1Y3RpdmVWZXJkaWN0OiAnaGFzdHknLFxuICAgIGluZHVjdGl2ZU1ldHJpY3M6IHtcbiAgICAgIHNhbXBsZVNpemU6ICduID0gMTUgKDEgc2hvcCknLFxuICAgICAgZGl2ZXJzaXR5OiAnTG93JyxcbiAgICAgIGJpYXNSaXNrOiAnSGlnaCcsXG4gICAgICBjb25maWRlbmNlOiAxOSxcbiAgICB9LFxuICAgIHRhZzogJ0xvY2F0aW9uIFNlbGVjdGlvbiBCaWFzJyxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdQb2xsaW5nIGN1c3RvbWVycyBvdXRzaWRlIGEgdmVnYW4gYmFrZXJ5IHNldmVyZWx5IGJpYXNlcyB0aGUgc2FtcGxlIHRvd2FyZCBwZW9wbGUgd2hvIGFscmVhZHkgZmF2b3IgcGxhbnQtYmFzZWQgZm9vZC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdpbmQtaGFzLTAzJyxcbiAgICB0aWVyOiAxLFxuICAgIGNpcmN1aXQ6ICdpbmR1Y3RpdmUnLFxuICAgIHByZW1pc2VzOiBbXG4gICAgICAnVGhyZWUgc3R1ZGVudHMgaW4gdGhlIGZyb250IHJvdyBmaW5pc2hlZCB0aGUgcGh5c2ljcyBxdWl6IGluIHRlbiBtaW51dGVzLicsXG4gICAgICAnQWxsIHRocmVlIHNjb3JlZCAxMDAlLicsXG4gICAgXSxcbiAgICBjb25jbHVzaW9uOiAnVGhlcmVmb3JlLCB0aGUgZW50aXJlIGdyYWRlIGxldmVsIGZvdW5kIHRoZSBwaHlzaWNzIHF1aXogZWFzeS4nLFxuICAgIGluZHVjdGl2ZVZlcmRpY3Q6ICdoYXN0eScsXG4gICAgaW5kdWN0aXZlTWV0cmljczoge1xuICAgICAgc2FtcGxlU2l6ZTogJ24gPSAzIHN0dWRlbnRzJyxcbiAgICAgIGRpdmVyc2l0eTogJ0xvdycsXG4gICAgICBiaWFzUmlzazogJ0hpZ2gnLFxuICAgICAgY29uZmlkZW5jZTogMTYsXG4gICAgfSxcbiAgICB0YWc6ICdIYXN0eSBHZW5lcmFsaXphdGlvbicsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnVGhyZWUgZnJvbnQtcm93IHN0dWRlbnRzIGFyZSBuZWl0aGVyIGxhcmdlIGVub3VnaCBub3IgcmVwcmVzZW50YXRpdmUgb2YgYW4gZW50aXJlIGdyYWRlIGxldmVsLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2luZC1oYXMtMDQnLFxuICAgIHRpZXI6IDIsXG4gICAgY2lyY3VpdDogJ2luZHVjdGl2ZScsXG4gICAgcHJlbWlzZXM6IFtcbiAgICAgICdBbiBvbmxpbmUgZ2FtaW5nIGZvcnVtIHBvc3RlZCBhIHZvbHVudGFyeSBwb2xsIGFza2luZyB3aGV0aGVyIGVzcG9ydHMgc2hvdWxkIHJlcGxhY2UgdmFyc2l0eSB0cmFjay4nLFxuICAgICAgJzg0JSBvZiB0aGUgNDAwIHJlc3BvbmRlbnRzIHZvdGVkIHllcy4nLFxuICAgIF0sXG4gICAgY29uY2x1c2lvbjogJ1RoZXJlZm9yZSwgbW9zdCBoaWdoIHNjaG9vbCBzdHVkZW50cyB3YW50IGVzcG9ydHMgdG8gcmVwbGFjZSB2YXJzaXR5IHRyYWNrLicsXG4gICAgaW5kdWN0aXZlVmVyZGljdDogJ2hhc3R5JyxcbiAgICBpbmR1Y3RpdmVNZXRyaWNzOiB7XG4gICAgICBzYW1wbGVTaXplOiAnbiA9IDQwMCAoc2VsZi1zZWxlY3RlZCknLFxuICAgICAgZGl2ZXJzaXR5OiAnTG93JyxcbiAgICAgIGJpYXNSaXNrOiAnSGlnaCcsXG4gICAgICBjb25maWRlbmNlOiAyMixcbiAgICB9LFxuICAgIHRhZzogJ1NlbGYtU2VsZWN0aW9uIEJpYXMnLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ0V2ZW4gd2l0aCA0MDAgcmVzcG9uc2VzLCBhIHZvbHVudGFyeSBwb2xsIG9uIGEgZ2FtaW5nIGZvcnVtIGhlYXZpbHkgb3Zlci1yZXByZXNlbnRzIGdhbWVycyBhbmQgY2Fubm90IGdlbmVyYWxpemUgdG8gYWxsIHN0dWRlbnRzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2luZC1oYXMtMDUnLFxuICAgIHRpZXI6IDIsXG4gICAgY2lyY3VpdDogJ2luZHVjdGl2ZScsXG4gICAgcHJlbWlzZXM6IFtcbiAgICAgICdBIGhlYWRwaG9uZSBicmFuZCBhc2tlZCAzMCBwYWlkIGluZmx1ZW5jZXJzIHRvIHJldmlldyBpdHMgbmV3IHdpcmVsZXNzIGVhcmJ1ZHMuJyxcbiAgICAgICcyOSBvZiB0aGVtIGdhdmUgNS1zdGFyIHJhdGluZ3MuJyxcbiAgICBdLFxuICAgIGNvbmNsdXNpb246ICdUaGVyZWZvcmUsIGV2ZXJ5ZGF5IGJ1eWVycyB3aWxsIGFsbW9zdCBjZXJ0YWlubHkgcmF0ZSB0aGVzZSBlYXJidWRzIDUgc3RhcnMuJyxcbiAgICBpbmR1Y3RpdmVWZXJkaWN0OiAnaGFzdHknLFxuICAgIGluZHVjdGl2ZU1ldHJpY3M6IHtcbiAgICAgIHNhbXBsZVNpemU6ICduID0gMzAgKHNwb25zb3JlZCknLFxuICAgICAgZGl2ZXJzaXR5OiAnTG93JyxcbiAgICAgIGJpYXNSaXNrOiAnSGlnaCcsXG4gICAgICBjb25maWRlbmNlOiAxOCxcbiAgICB9LFxuICAgIHRhZzogJ0Z1bmRpbmcgLyBJbmNlbnRpdmUgQmlhcycsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnUGFpZCByZXZpZXdlcnMgaGF2ZSBhIGZpbmFuY2lhbCBpbmNlbnRpdmUgdG8gcHJhaXNlIHRoZSBwcm9kdWN0LCBtYWtpbmcgdGhlIHNhbXBsZSBzdHJvbmdseSBiaWFzZWQuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnaW5kLWhhcy0wNicsXG4gICAgdGllcjogMixcbiAgICBjaXJjdWl0OiAnaW5kdWN0aXZlJyxcbiAgICBwcmVtaXNlczogW1xuICAgICAgJ0EgZGV2ZWxvcGVyIHRlc3RlZCBoZXIgbW9iaWxlIGFwcCBvbiBoZXIgb3duIGZsYWdzaGlwIHBob25lIG92ZXIgZmFzdCBvZmZpY2UgV2ktRmkuJyxcbiAgICAgICdUaGUgYXBwIG5ldmVyIGNyYXNoZWQgZHVyaW5nIGEgMjAtbWludXRlIHNlc3Npb24uJyxcbiAgICBdLFxuICAgIGNvbmNsdXNpb246ICdUaGVyZWZvcmUsIHRoZSBhcHAgd2lsbCBydW4gYnVnLWZyZWUgZm9yIGFsbCB1c2VycyB3b3JsZHdpZGUuJyxcbiAgICBpbmR1Y3RpdmVWZXJkaWN0OiAnaGFzdHknLFxuICAgIGluZHVjdGl2ZU1ldHJpY3M6IHtcbiAgICAgIHNhbXBsZVNpemU6ICduID0gMSBkZXZpY2UnLFxuICAgICAgZGl2ZXJzaXR5OiAnTG93JyxcbiAgICAgIGJpYXNSaXNrOiAnSGlnaCcsXG4gICAgICBjb25maWRlbmNlOiAxNSxcbiAgICB9LFxuICAgIHRhZzogJ1NpbmdsZS1DYXNlIEV4dHJhcG9sYXRpb24nLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ1Rlc3Rpbmcgb24gYSBzaW5nbGUgaGlnaC1lbmQgZGV2aWNlIHVuZGVyIGlkZWFsIG5ldHdvcmsgY29uZGl0aW9ucyBpZ25vcmVzIG9sZGVyIGhhcmR3YXJlIGFuZCB3ZWFrIGNvbm5lY3Rpb25zLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2luZC1oYXMtMDcnLFxuICAgIHRpZXI6IDMsXG4gICAgY2lyY3VpdDogJ2luZHVjdGl2ZScsXG4gICAgcHJlbWlzZXM6IFtcbiAgICAgICdBIG1hZ2F6aW5lIHByb2ZpbGVkIGZpdmUgYmlsbGlvbmFpcmUgZm91bmRlcnMgd2hvIGRyb3BwZWQgb3V0IG9mIGNvbGxlZ2UuJyxcbiAgICAgICdBbGwgZml2ZSBjcmVkaXRlZCBoYW5kcy1vbiBzdGFydHVwcyBmb3IgdGhlaXIgc3VjY2Vzcy4nLFxuICAgIF0sXG4gICAgY29uY2x1c2lvbjogJ1RoZXJlZm9yZSwgZHJvcHBpbmcgb3V0IG9mIGNvbGxlZ2UgZ2VuZXJhbGx5IGxlYWRzIHRvIGhpZ2hlciB3ZWFsdGggdGhhbiBncmFkdWF0aW5nLicsXG4gICAgaW5kdWN0aXZlVmVyZGljdDogJ2hhc3R5JyxcbiAgICBpbmR1Y3RpdmVNZXRyaWNzOiB7XG4gICAgICBzYW1wbGVTaXplOiAnbiA9IDUgKGNoZXJyeS1waWNrZWQpJyxcbiAgICAgIGRpdmVyc2l0eTogJ0xvdycsXG4gICAgICBiaWFzUmlzazogJ0hpZ2gnLFxuICAgICAgY29uZmlkZW5jZTogMTIsXG4gICAgfSxcbiAgICB0YWc6ICdTdXJ2aXZvcnNoaXAgQmlhcycsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnRm9jdXNpbmcgb25seSBvbiBmYW1vdXMgc3VjY2Vzc2VzIGlnbm9yZXMgdGhlIHZhc3QgbWFqb3JpdHkgb2YgZHJvcG91dHMgd2hvIGRpZCBub3QgYmVjb21lIGJpbGxpb25haXJlcy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdpbmQtaGFzLTA4JyxcbiAgICB0aWVyOiAzLFxuICAgIGNpcmN1aXQ6ICdpbmR1Y3RpdmUnLFxuICAgIHByZW1pc2VzOiBbXG4gICAgICAnQSB0cmFuc2l0IHN1cnZleSBwb2xsZWQgMSwyMDAgY29tbXV0ZXJzIHdobyByaWRlIHRoZSBleHByZXNzIHRyYWluIGF0IDc6MDAgQU0uJyxcbiAgICAgICc5MSUgc2FpZCB0aGV5IG5ldmVyIGV4cGVyaWVuY2UgYWZ0ZXJub29uIGJ1cyBkZWxheXMuJyxcbiAgICBdLFxuICAgIGNvbmNsdXNpb246ICdUaGVyZWZvcmUsIHRoZSBjaXR5IGJ1cyBzeXN0ZW0gcmFyZWx5IGV4cGVyaWVuY2VzIGFmdGVybm9vbiBkZWxheXMuJyxcbiAgICBpbmR1Y3RpdmVWZXJkaWN0OiAnaGFzdHknLFxuICAgIGluZHVjdGl2ZU1ldHJpY3M6IHtcbiAgICAgIHNhbXBsZVNpemU6ICduID0gMSwyMDAgKHdyb25nIGdyb3VwKScsXG4gICAgICBkaXZlcnNpdHk6ICdMb3cnLFxuICAgICAgYmlhc1Jpc2s6ICdIaWdoJyxcbiAgICAgIGNvbmZpZGVuY2U6IDIwLFxuICAgIH0sXG4gICAgdGFnOiAnU2FtcGxpbmcgRnJhbWUgTWlzbWF0Y2gnLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ0EgbGFyZ2Ugc2FtcGxlIHN0aWxsIGZhaWxzIGlmIGl0IHN1cnZleXMgdGhlIHdyb25nIHBvcHVsYXRpb25cdTIwMTRtb3JuaW5nIHRyYWluIHJpZGVycyBjYW5ub3QgcmVsaWFibHkgcmVwb3J0IG9uIGFmdGVybm9vbiBidXNlcy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdpbmQtaGFzLTA5JyxcbiAgICB0aWVyOiAzLFxuICAgIGNpcmN1aXQ6ICdpbmR1Y3RpdmUnLFxuICAgIHByZW1pc2VzOiBbXG4gICAgICAnVHdvIHRvdXJpc3RzIHZpc2l0ZWQgU2VhdHRsZSBpbiBKdWx5IGFuZCBzYXcgY2xlYXIgc3Vubnkgc2tpZXMgYWxsIHdlZWtlbmQuJyxcbiAgICAgICdOZWl0aGVyIG9mIHRoZW0gbmVlZGVkIGFuIHVtYnJlbGxhLicsXG4gICAgXSxcbiAgICBjb25jbHVzaW9uOiAnVGhlcmVmb3JlLCBTZWF0dGxlIGhhcyBkcnksIHN1bm55IHdlYXRoZXIgdGhyb3VnaG91dCB0aGUgeWVhci4nLFxuICAgIGluZHVjdGl2ZVZlcmRpY3Q6ICdoYXN0eScsXG4gICAgaW5kdWN0aXZlTWV0cmljczoge1xuICAgICAgc2FtcGxlU2l6ZTogJzIgZGF5cyAoSnVseSBvbmx5KScsXG4gICAgICBkaXZlcnNpdHk6ICdMb3cnLFxuICAgICAgYmlhc1Jpc2s6ICdIaWdoJyxcbiAgICAgIGNvbmZpZGVuY2U6IDE3LFxuICAgIH0sXG4gICAgdGFnOiAnU2Vhc29uYWwgSGFzdHkgR2VuZXJhbGl6YXRpb24nLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ1R3byBzdW1tZXIgZGF5cyBjYW5ub3QgcmVwcmVzZW50IGFuIGVudGlyZSB5ZWFyIG9mIGNsaW1hdGUgcGF0dGVybnMuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2hpZnRDb25maWcge1xuICBzaGlmdDogbnVtYmVyO1xuICB0aXRsZTogc3RyaW5nO1xuICB0YXJnZXRDb3VudDogbnVtYmVyO1xuICBhbGxvd2VkVGllcnM6IEFycmF5PDEgfCAyIHwgMz47XG4gIHNwZWVkV2luZG93U2VjOiBudW1iZXI7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRTaGlmdENvbmZpZyhzaGlmdDogbnVtYmVyKTogU2hpZnRDb25maWcge1xuICBpZiAoc2hpZnQgPT09IDEpIHtcbiAgICByZXR1cm4ge1xuICAgICAgc2hpZnQ6IDEsXG4gICAgICB0aXRsZTogJ1NISUZUIDAxIFx1MDBCNyBDQUxJQlJBVElPTicsXG4gICAgICB0YXJnZXRDb3VudDogNixcbiAgICAgIGFsbG93ZWRUaWVyczogWzEsIDJdLFxuICAgICAgc3BlZWRXaW5kb3dTZWM6IDE0LFxuICAgIH07XG4gIH1cbiAgaWYgKHNoaWZ0ID09PSAyKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNoaWZ0OiAyLFxuICAgICAgdGl0bGU6ICdTSElGVCAwMiBcdTAwQjcgU09VTkRORVNTIEFVRElUJyxcbiAgICAgIHRhcmdldENvdW50OiA4LFxuICAgICAgYWxsb3dlZFRpZXJzOiBbMSwgMiwgM10sXG4gICAgICBzcGVlZFdpbmRvd1NlYzogMTIsXG4gICAgfTtcbiAgfVxuICBpZiAoc2hpZnQgPT09IDMpIHtcbiAgICByZXR1cm4ge1xuICAgICAgc2hpZnQ6IDMsXG4gICAgICB0aXRsZTogJ1NISUZUIDAzIFx1MDBCNyBGQUxMQUNZIFNUUkVTUyBURVNUJyxcbiAgICAgIHRhcmdldENvdW50OiAxMCxcbiAgICAgIGFsbG93ZWRUaWVyczogWzIsIDNdLFxuICAgICAgc3BlZWRXaW5kb3dTZWM6IDExLFxuICAgIH07XG4gIH1cbiAgcmV0dXJuIHtcbiAgICBzaGlmdCxcbiAgICB0aXRsZTogYFNISUZUICR7U3RyaW5nKHNoaWZ0KS5wYWRTdGFydCgyLCAnMCcpfSBcdTAwQjcgT1ZFUkNMT0NLIExBQmAsXG4gICAgdGFyZ2V0Q291bnQ6IDEyLFxuICAgIGFsbG93ZWRUaWVyczogWzEsIDIsIDNdLFxuICAgIHNwZWVkV2luZG93U2VjOiBNYXRoLm1heCg4LCAxMiAtIHNoaWZ0KSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgQVJHVU1FTlRfQkFOSywgZ2V0U2hpZnRDb25maWcgfSBmcm9tICcuLi9kYXRhL2FyZ3VtZW50cyc7XG5pbXBvcnQgdHlwZSB7IEJlbmNoU2NlbmUgfSBmcm9tICcuLi9zY2VuZXMvQmVuY2hTY2VuZSc7XG5pbXBvcnQgdHlwZSB7XG4gIEFyZ3VtZW50SXRlbSxcbiAgQ2lyY3VpdFR5cGUsXG4gIERlZHVjdGl2ZVZlcmRpY3QsXG4gIEZlZWRiYWNrSW5mbyxcbiAgR2FtZU1vZGUsXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBJbmR1Y3RpdmVWZXJkaWN0LFxuICBTYXZlRGF0YSxcbiAgU2NyZWVuU3RhdGUsXG4gIFN0ZXBQaGFzZSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHR5cGUgeyBMYWJTb3VuZCB9IGZyb20gJy4vc291bmQnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICd2YWxpZGl0eV9nYXRlX3JvdXRlcl9zYXZlX3YxJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgaGlnaFNjb3JlOiAwLFxuICBiZXN0U3RyZWFrOiAwLFxuICBoaWdoZXN0U2hpZnQ6IDEsXG4gIHRvdGFsUHJvY2Vzc2VkOiAwLFxuICB0b3RhbENvcnJlY3Q6IDAsXG59O1xuXG5leHBvcnQgY2xhc3MgR2FtZUNvbnRyb2xsZXIge1xuICBwcml2YXRlIHNjZW5lOiBCZW5jaFNjZW5lO1xuICBwcml2YXRlIHNvdW5kOiBMYWJTb3VuZDtcblxuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwcml2YXRlIG1vZGU6IEdhbWVNb2RlID0gJ3NoaWZ0JztcbiAgcHJpdmF0ZSBzaGlmdCA9IDE7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIHN0cmVhayA9IDA7XG4gIHByaXZhdGUgbXVsdGlwbGllciA9IDE7XG4gIHByaXZhdGUgbGl2ZXMgPSAzO1xuICBwcml2YXRlIHJlYWRvbmx5IG1heExpdmVzID0gMztcbiAgcHJpdmF0ZSBwcm9jZXNzZWQgPSAwO1xuICBwcml2YXRlIHNoaWZ0Q29ycmVjdCA9IDA7XG4gIHByaXZhdGUgc2hpZnRUYXJnZXQgPSA2O1xuICBwcml2YXRlIGJ5cGFzc0NoYXJnZXMgPSAzO1xuICBwcml2YXRlIHJlYWRvbmx5IG1heEJ5cGFzc0NoYXJnZXMgPSAzO1xuICBwcml2YXRlIHBoYXNlOiBTdGVwUGhhc2UgPSAncm91dGUnO1xuICBwcml2YXRlIGFjdGl2ZUNpcmN1aXQ6IENpcmN1aXRUeXBlIHwgJ2J1cycgfCAnc2FuZGJveCcgPSAnYnVzJztcblxuICBwcml2YXRlIHNhdmVEYXRhOiBTYXZlRGF0YSA9IHsgLi4uREVGQVVMVF9TQVZFIH07XG4gIHByaXZhdGUgZGVjazogQXJndW1lbnRJdGVtW10gPSBbXTtcbiAgcHJpdmF0ZSBjdXJyZW50QXJnOiBBcmd1bWVudEl0ZW0gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBmZWVkYmFjazogRmVlZGJhY2tJbmZvIHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSBwYWNrZXRUaW1lciA9IDA7XG4gIHByaXZhdGUgc3BlZWRXaW5kb3dTZWMgPSAxNDtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBpc1RvdWNoID0gZmFsc2U7XG5cbiAgLy8gR2FtZXBhZCBlZGdlLXRyaWdnZXIgc3RhdGVcbiAgcHJpdmF0ZSBwcmV2R2FtZXBhZEJ1dHRvbnM6IGJvb2xlYW5bXSA9IFtdO1xuICBwcml2YXRlIHJhZklkID0gMDtcbiAgcHJpdmF0ZSBsYXN0VGlja01zID0gMDtcbiAgcHJpdmF0ZSB1bnN1YnNjcmliZUF1dG9TYXZlPzogKCkgPT4gdm9pZDtcblxuICAvLyBDYWNoZWQgRE9NIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSBlbFRpdGxlT3ZlcmxheSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsSHVkQmFyITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCZW5jaFBhbmVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxNb2RhbE92ZXJsYXkhOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGVsSHVkU2hpZnQhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEh1ZFByb2dyZXNzITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxIdWRTY29yZSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsSHVkTXVsdGlwbGllciE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsSHVkU2hpZWxkcyE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsTXV0ZUJ0biE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsTWVudUJ0biE6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZWxUaXRsZVJlY29yZCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsU3RhcnRTaGlmdEJ0biE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsU3RhcnRFbmRsZXNzQnRuITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBlbFBoYXNlQmFkZ2UhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFNwZWVkQmFyRmlsbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsU3BlZWRCb251c1RleHQhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFByZW1pc2VzTGlzdCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQ29uY2x1c2lvblRleHQhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEluZHVjdGl2ZVRlbGVtZXRyeSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQWN0aW9uQXJlYSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsRmVlZGJhY2tBcmVhITogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBlbE1vZGFsVGl0bGUhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbE1vZGFsU3VidGl0bGUhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbE1vZGFsU3RhdHMhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbE1vZGFsUHJpbWFyeUJ0biE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsTW9kYWxTZWNvbmRhcnlCdG4hOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBjb25zdHJ1Y3RvcihzY2VuZTogQmVuY2hTY2VuZSwgc291bmQ6IExhYlNvdW5kKSB7XG4gICAgdGhpcy5zY2VuZSA9IHNjZW5lO1xuICAgIHRoaXMuc291bmQgPSBzb3VuZDtcbiAgICB0aGlzLmlzVG91Y2ggPVxuICAgICAgdHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiZcbiAgICAgICh3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpPy5tYXRjaGVzIHx8ICdvbnRvdWNoc3RhcnQnIGluIHdpbmRvdyk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0aGlzLmJpbmREb20oKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICBhd2FpdCB0aGlzLmh5ZHJhdGVTYXZlKCk7XG5cbiAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUgPSByZWdpc3RlckF1dG9TYXZlKFxuICAgICAgKCkgPT4gKHtcbiAgICAgICAgW1NBVkVfS0VZXTogdGhpcy5idWlsZFNhdmVTbmFwc2hvdCgpLFxuICAgICAgfSksXG4gICAgICB7IGludGVydmFsTXM6IDEyMDAwIH0sXG4gICAgKTtcblxuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcbiAgICB0aGlzLnJlbmRlckFsbCgpO1xuXG4gICAgdGhpcy5sYXN0VGlja01zID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgY29uc3QgdGljayA9IChub3c6IG51bWJlcikgPT4ge1xuICAgICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLCAobm93IC0gdGhpcy5sYXN0VGlja01zKSAvIDEwMDApKTtcbiAgICAgIHRoaXMubGFzdFRpY2tNcyA9IG5vdztcbiAgICAgIGlmICghdGhpcy5wYXVzZWQpIHtcbiAgICAgICAgdGhpcy51cGRhdGVUaW1lcihkdCk7XG4gICAgICAgIHRoaXMucG9sbEdhbWVwYWQoKTtcbiAgICAgIH1cbiAgICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gICAgfTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBoeWRyYXRlU2F2ZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZURhdGE+PihTQVZFX0tFWSwgREVGQVVMVF9TQVZFKTtcbiAgICAgIGlmIChyYXcgJiYgdHlwZW9mIHJhdyA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgdGhpcy5zYXZlRGF0YSA9IHtcbiAgICAgICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKHJhdy5oaWdoU2NvcmUpID8gTWF0aC5tYXgoMCwgcmF3LmhpZ2hTY29yZSEpIDogMCxcbiAgICAgICAgICBiZXN0U3RyZWFrOiBOdW1iZXIuaXNGaW5pdGUocmF3LmJlc3RTdHJlYWspID8gTWF0aC5tYXgoMCwgcmF3LmJlc3RTdHJlYWshKSA6IDAsXG4gICAgICAgICAgaGlnaGVzdFNoaWZ0OiBOdW1iZXIuaXNGaW5pdGUocmF3LmhpZ2hlc3RTaGlmdCkgPyBNYXRoLm1heCgxLCByYXcuaGlnaGVzdFNoaWZ0ISkgOiAxLFxuICAgICAgICAgIHRvdGFsUHJvY2Vzc2VkOiBOdW1iZXIuaXNGaW5pdGUocmF3LnRvdGFsUHJvY2Vzc2VkKVxuICAgICAgICAgICAgPyBNYXRoLm1heCgwLCByYXcudG90YWxQcm9jZXNzZWQhKVxuICAgICAgICAgICAgOiAwLFxuICAgICAgICAgIHRvdGFsQ29ycmVjdDogTnVtYmVyLmlzRmluaXRlKHJhdy50b3RhbENvcnJlY3QpID8gTWF0aC5tYXgoMCwgcmF3LnRvdGFsQ29ycmVjdCEpIDogMCxcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEgPSB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTYXZlU25hcHNob3QoKTogU2F2ZURhdGEge1xuICAgIHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlID0gTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgIHRoaXMuc2F2ZURhdGEuYmVzdFN0cmVhayA9IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuYmVzdFN0cmVhaywgdGhpcy5zdHJlYWspO1xuICAgIHRoaXMuc2F2ZURhdGEuaGlnaGVzdFNoaWZ0ID0gTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5oaWdoZXN0U2hpZnQsIHRoaXMuc2hpZnQpO1xuICAgIHJldHVybiB7IC4uLnRoaXMuc2F2ZURhdGEgfTtcbiAgfVxuXG4gIHByaXZhdGUgcGVyc2lzdFNhdmUoKTogdm9pZCB7XG4gICAgY29uc3Qgc25hcCA9IHRoaXMuYnVpbGRTYXZlU25hcHNob3QoKTtcbiAgICB2b2lkIHNhdmVTdGF0ZShTQVZFX0tFWSwgc25hcCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmREb20oKTogdm9pZCB7XG4gICAgY29uc3QgcmVxID0gPFQgZXh0ZW5kcyBIVE1MRWxlbWVudD4oaWQ6IHN0cmluZyk6IFQgPT4ge1xuICAgICAgY29uc3QgZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChpZCk7XG4gICAgICBpZiAoIWVsKSB0aHJvdyBuZXcgRXJyb3IoYE1pc3NpbmcgRE9NIGVsZW1lbnQgIyR7aWR9YCk7XG4gICAgICByZXR1cm4gZWwgYXMgVDtcbiAgICB9O1xuXG4gICAgdGhpcy5lbFRpdGxlT3ZlcmxheSA9IHJlcSgndGl0bGUtb3ZlcmxheScpO1xuICAgIHRoaXMuZWxIdWRCYXIgPSByZXEoJ2h1ZC1iYXInKTtcbiAgICB0aGlzLmVsQmVuY2hQYW5lbCA9IHJlcSgnYmVuY2gtcGFuZWwnKTtcbiAgICB0aGlzLmVsTW9kYWxPdmVybGF5ID0gcmVxKCdtb2RhbC1vdmVybGF5Jyk7XG5cbiAgICB0aGlzLmVsSHVkU2hpZnQgPSByZXEoJ2h1ZC1zaGlmdCcpO1xuICAgIHRoaXMuZWxIdWRQcm9ncmVzcyA9IHJlcSgnaHVkLXByb2dyZXNzJyk7XG4gICAgdGhpcy5lbEh1ZFNjb3JlID0gcmVxKCdodWQtc2NvcmUnKTtcbiAgICB0aGlzLmVsSHVkTXVsdGlwbGllciA9IHJlcSgnaHVkLW11bHRpcGxpZXInKTtcbiAgICB0aGlzLmVsSHVkU2hpZWxkcyA9IHJlcSgnaHVkLXNoaWVsZHMnKTtcbiAgICB0aGlzLmVsTXV0ZUJ0biA9IHJlcTxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1tdXRlJyk7XG4gICAgdGhpcy5lbE1lbnVCdG4gPSByZXE8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tbWVudScpO1xuXG4gICAgdGhpcy5lbFRpdGxlUmVjb3JkID0gcmVxKCd0aXRsZS1yZWNvcmQnKTtcbiAgICB0aGlzLmVsU3RhcnRTaGlmdEJ0biA9IHJlcTxIVE1MQnV0dG9uRWxlbWVudD4oJ3N0YXJ0LWJ0bicpO1xuICAgIHRoaXMuZWxTdGFydEVuZGxlc3NCdG4gPSByZXE8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdlbmRsZXNzLWJ0bicpO1xuXG4gICAgdGhpcy5lbFBoYXNlQmFkZ2UgPSByZXEoJ3BoYXNlLWJhZGdlJyk7XG4gICAgdGhpcy5lbFNwZWVkQmFyRmlsbCA9IHJlcSgnc3BlZWQtYmFyLWZpbGwnKTtcbiAgICB0aGlzLmVsU3BlZWRCb251c1RleHQgPSByZXEoJ3NwZWVkLWJvbnVzLXRleHQnKTtcbiAgICB0aGlzLmVsUHJlbWlzZXNMaXN0ID0gcmVxKCdwcmVtaXNlcy1saXN0Jyk7XG4gICAgdGhpcy5lbENvbmNsdXNpb25UZXh0ID0gcmVxKCdjb25jbHVzaW9uLXRleHQnKTtcbiAgICB0aGlzLmVsSW5kdWN0aXZlVGVsZW1ldHJ5ID0gcmVxKCdpbmR1Y3RpdmUtdGVsZW1ldHJ5Jyk7XG4gICAgdGhpcy5lbEFjdGlvbkFyZWEgPSByZXEoJ2FjdGlvbi1hcmVhJyk7XG4gICAgdGhpcy5lbEZlZWRiYWNrQXJlYSA9IHJlcSgnZmVlZGJhY2stYXJlYScpO1xuXG4gICAgdGhpcy5lbE1vZGFsVGl0bGUgPSByZXEoJ21vZGFsLXRpdGxlJyk7XG4gICAgdGhpcy5lbE1vZGFsU3VidGl0bGUgPSByZXEoJ21vZGFsLXN1YnRpdGxlJyk7XG4gICAgdGhpcy5lbE1vZGFsU3RhdHMgPSByZXEoJ21vZGFsLXN0YXRzJyk7XG4gICAgdGhpcy5lbE1vZGFsUHJpbWFyeUJ0biA9IHJlcTxIVE1MQnV0dG9uRWxlbWVudD4oJ21vZGFsLXByaW1hcnktYnRuJyk7XG4gICAgdGhpcy5lbE1vZGFsU2Vjb25kYXJ5QnRuID0gcmVxPEhUTUxCdXR0b25FbGVtZW50PignbW9kYWwtc2Vjb25kYXJ5LWJ0bicpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIGNvbnN0IHVubG9ja0dlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgfTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCB1bmxvY2tHZXN0dXJlLCB7IHBhc3NpdmU6IHRydWUgfSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB1bmxvY2tHZXN0dXJlLCB7IHBhc3NpdmU6IHRydWUgfSk7XG5cbiAgICB0aGlzLmVsU3RhcnRTaGlmdEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnN0YXJ0TmV3R2FtZSgnc2hpZnQnKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxTdGFydEVuZGxlc3NCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zdGFydE5ld0dhbWUoJ2VuZGxlc3MnKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxNdXRlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLnNvdW5kLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbihtdXRlZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsTWVudUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnJldHVyblRvVGl0bGUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxNb2RhbFByaW1hcnlCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAnc2hpZnRfY2xlYXInKSB7XG4gICAgICAgIHRoaXMuc3RhcnRTaGlmdCh0aGlzLnNoaWZ0ICsgMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnN0YXJ0TmV3R2FtZSh0aGlzLm1vZGUpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5lbE1vZGFsU2Vjb25kYXJ5QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMucmV0dXJuVG9UaXRsZSgpO1xuICAgIH0pO1xuXG4gICAgLy8gRGVsZWdhdGUgY2xpY2tzIGluc2lkZSBhY3Rpb24gJiBmZWVkYmFjayBhcmVhc1xuICAgIHRoaXMuZWxBY3Rpb25BcmVhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGNvbnN0IHRhcmdldCA9IChlLnRhcmdldCBhcyBIVE1MRWxlbWVudCkuY2xvc2VzdCgnYnV0dG9uW2RhdGEtYWN0aW9uXScpIGFzIEhUTUxCdXR0b25FbGVtZW50IHwgbnVsbDtcbiAgICAgIGlmICghdGFyZ2V0IHx8IHRhcmdldC5kaXNhYmxlZCkgcmV0dXJuO1xuICAgICAgdGhpcy5oYW5kbGVBY3Rpb24odGFyZ2V0LmRhdGFzZXQuYWN0aW9uIHx8ICcnKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxGZWVkYmFja0FyZWEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgY29uc3QgdGFyZ2V0ID0gKGUudGFyZ2V0IGFzIEhUTUxFbGVtZW50KS5jbG9zZXN0KCdidXR0b25bZGF0YS1hY3Rpb25dJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQgfCBudWxsO1xuICAgICAgaWYgKCF0YXJnZXQpIHJldHVybjtcbiAgICAgIGlmICh0YXJnZXQuZGF0YXNldC5hY3Rpb24gPT09ICduZXh0Jykge1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLmFkdmFuY2VBZnRlckZlZWRiYWNrKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBjb250cm9sc1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnJlcGVhdCkgcmV0dXJuO1xuICAgICAgY29uc3Qga2V5ID0gZS5rZXkudG9Mb3dlckNhc2UoKTtcblxuICAgICAgaWYgKGtleSA9PT0gJ20nKSB7XG4gICAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5zb3VuZC50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbihtdXRlZCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIGlmIChrZXkgPT09ICdlbnRlcicgfHwga2V5ID09PSAnICcpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICAgICAgdGhpcy5zdGFydE5ld0dhbWUoJ3NoaWZ0Jyk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdzaGlmdF9jbGVhcicgfHwgdGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgICAgaWYgKGtleSA9PT0gJ2VudGVyJyB8fCBrZXkgPT09ICcgJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLmVsTW9kYWxQcmltYXJ5QnRuLmNsaWNrKCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3JvdXRlJykge1xuICAgICAgICBpZiAoa2V5ID09PSAnMScgfHwga2V5ID09PSAnYXJyb3d1cCcgfHwga2V5ID09PSAndycpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5oYW5kbGVBY3Rpb24oJ3JvdXRlOmRlZHVjdGl2ZScpO1xuICAgICAgICB9IGVsc2UgaWYgKGtleSA9PT0gJzInIHx8IGtleSA9PT0gJ2Fycm93ZG93bicgfHwga2V5ID09PSAncycpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5oYW5kbGVBY3Rpb24oJ3JvdXRlOmluZHVjdGl2ZScpO1xuICAgICAgICB9IGVsc2UgaWYgKGtleSA9PT0gJ2InIHx8IGtleSA9PT0gJyAnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuaGFuZGxlQWN0aW9uKCdieXBhc3MnKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnZGVkdWN0aXZlX2V2YWwnKSB7XG4gICAgICAgIGlmIChrZXkgPT09ICcxJykge1xuICAgICAgICAgIHRoaXMuaGFuZGxlQWN0aW9uKCdkZWQ6dmFsaWRfc291bmQnKTtcbiAgICAgICAgfSBlbHNlIGlmIChrZXkgPT09ICcyJykge1xuICAgICAgICAgIHRoaXMuaGFuZGxlQWN0aW9uKCdkZWQ6dmFsaWRfdW5zb3VuZCcpO1xuICAgICAgICB9IGVsc2UgaWYgKGtleSA9PT0gJzMnKSB7XG4gICAgICAgICAgdGhpcy5oYW5kbGVBY3Rpb24oJ2RlZDppbnZhbGlkJyk7XG4gICAgICAgIH0gZWxzZSBpZiAoa2V5ID09PSAnYicpIHtcbiAgICAgICAgICB0aGlzLmhhbmRsZUFjdGlvbignYnlwYXNzJyk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ2luZHVjdGl2ZV9ldmFsJykge1xuICAgICAgICBpZiAoa2V5ID09PSAnMScpIHtcbiAgICAgICAgICB0aGlzLmhhbmRsZUFjdGlvbignaW5kOnN0cm9uZycpO1xuICAgICAgICB9IGVsc2UgaWYgKGtleSA9PT0gJzInKSB7XG4gICAgICAgICAgdGhpcy5oYW5kbGVBY3Rpb24oJ2luZDpoYXN0eScpO1xuICAgICAgICB9IGVsc2UgaWYgKGtleSA9PT0gJ2InKSB7XG4gICAgICAgICAgdGhpcy5oYW5kbGVBY3Rpb24oJ2J5cGFzcycpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdmZWVkYmFjaycpIHtcbiAgICAgICAgaWYgKGtleSA9PT0gJ2VudGVyJyB8fCBrZXkgPT09ICcgJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgICAgIHRoaXMuYWR2YW5jZUFmdGVyRmVlZGJhY2soKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZCgpOiB2b2lkIHtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzID8gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCkgOiBbXTtcbiAgICBjb25zdCBwYWQgPSBwYWRzPy5bMF07XG4gICAgaWYgKCFwYWQpIHJldHVybjtcblxuICAgIGNvbnN0IHByZXNzZWQgPSAoaWR4OiBudW1iZXIpOiBib29sZWFuID0+IHtcbiAgICAgIGNvbnN0IGN1ciA9IEJvb2xlYW4ocGFkLmJ1dHRvbnNbaWR4XT8ucHJlc3NlZCk7XG4gICAgICBjb25zdCBwcmV2ID0gQm9vbGVhbih0aGlzLnByZXZHYW1lcGFkQnV0dG9uc1tpZHhdKTtcbiAgICAgIHJldHVybiBjdXIgJiYgIXByZXY7XG4gICAgfTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAocHJlc3NlZCgwKSB8fCBwcmVzc2VkKDkpKSkge1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zdGFydE5ld0dhbWUoJ3NoaWZ0Jyk7XG4gICAgfSBlbHNlIGlmICgodGhpcy5zY3JlZW4gPT09ICdzaGlmdF9jbGVhcicgfHwgdGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpICYmIHByZXNzZWQoMCkpIHtcbiAgICAgIHRoaXMuZWxNb2RhbFByaW1hcnlCdG4uY2xpY2soKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAncm91dGUnKSB7XG4gICAgICAgIGlmIChwcmVzc2VkKDEyKSB8fCBwcmVzc2VkKDMpKSB0aGlzLmhhbmRsZUFjdGlvbigncm91dGU6ZGVkdWN0aXZlJyk7XG4gICAgICAgIGVsc2UgaWYgKHByZXNzZWQoMTMpIHx8IHByZXNzZWQoMCkpIHRoaXMuaGFuZGxlQWN0aW9uKCdyb3V0ZTppbmR1Y3RpdmUnKTtcbiAgICAgICAgZWxzZSBpZiAocHJlc3NlZCgyKSB8fCBwcmVzc2VkKDEpKSB0aGlzLmhhbmRsZUFjdGlvbignYnlwYXNzJyk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdkZWR1Y3RpdmVfZXZhbCcpIHtcbiAgICAgICAgaWYgKHByZXNzZWQoMCkpIHRoaXMuaGFuZGxlQWN0aW9uKCdkZWQ6dmFsaWRfc291bmQnKTtcbiAgICAgICAgZWxzZSBpZiAocHJlc3NlZCgyKSkgdGhpcy5oYW5kbGVBY3Rpb24oJ2RlZDp2YWxpZF91bnNvdW5kJyk7XG4gICAgICAgIGVsc2UgaWYgKHByZXNzZWQoMSkpIHRoaXMuaGFuZGxlQWN0aW9uKCdkZWQ6aW52YWxpZCcpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnaW5kdWN0aXZlX2V2YWwnKSB7XG4gICAgICAgIGlmIChwcmVzc2VkKDApKSB0aGlzLmhhbmRsZUFjdGlvbignaW5kOnN0cm9uZycpO1xuICAgICAgICBlbHNlIGlmIChwcmVzc2VkKDEpKSB0aGlzLmhhbmRsZUFjdGlvbignaW5kOmhhc3R5Jyk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdmZWVkYmFjaycpIHtcbiAgICAgICAgaWYgKHByZXNzZWQoMCkgfHwgcHJlc3NlZCg5KSkgdGhpcy5hZHZhbmNlQWZ0ZXJGZWVkYmFjaygpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucHJldkdhbWVwYWRCdXR0b25zID0gcGFkLmJ1dHRvbnMubWFwKChiKSA9PiBCb29sZWFuKGIucHJlc3NlZCkpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlQnV0dG9uKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5lbE11dGVCdG4udGV4dENvbnRlbnQgPSBtdXRlZCA/ICdBVURJTyBPRkYnIDogJ0FVRElPIE9OJztcbiAgICB0aGlzLmVsTXV0ZUJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdpcy1tdXRlZCcsIG11dGVkKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydE5ld0dhbWUobW9kZTogR2FtZU1vZGUpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGUgPSBtb2RlO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLm11bHRpcGxpZXIgPSAxO1xuICAgIHRoaXMubGl2ZXMgPSB0aGlzLm1heExpdmVzO1xuICAgIHRoaXMuYnlwYXNzQ2hhcmdlcyA9IHRoaXMubWF4QnlwYXNzQ2hhcmdlcztcbiAgICB0aGlzLnN0YXJ0U2hpZnQoMSk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0U2hpZnQoc2hpZnROdW06IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2hpZnQgPSBzaGlmdE51bTtcbiAgICBjb25zdCBjZmcgPSBnZXRTaGlmdENvbmZpZyhzaGlmdE51bSk7XG4gICAgdGhpcy5zaGlmdFRhcmdldCA9IHRoaXMubW9kZSA9PT0gJ3NoaWZ0JyA/IGNmZy50YXJnZXRDb3VudCA6IDk5OTtcbiAgICB0aGlzLnNwZWVkV2luZG93U2VjID0gY2ZnLnNwZWVkV2luZG93U2VjO1xuICAgIHRoaXMucHJvY2Vzc2VkID0gMDtcbiAgICB0aGlzLnNoaWZ0Q29ycmVjdCA9IDA7XG4gICAgdGhpcy5saXZlcyA9IHRoaXMubWF4TGl2ZXM7XG4gICAgdGhpcy5ieXBhc3NDaGFyZ2VzID0gdGhpcy5tYXhCeXBhc3NDaGFyZ2VzO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuZmVlZGJhY2sgPSBudWxsO1xuXG4gICAgdGhpcy5kZWNrID0gdGhpcy5idWlsZFNodWZmbGVkRGVjayhjZmcuYWxsb3dlZFRpZXJzKTtcbiAgICB0aGlzLmxvYWROZXh0QXJndW1lbnQoKTtcbiAgICB0aGlzLnJlbmRlckFsbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFNodWZmbGVkRGVjayhhbGxvd2VkVGllcnM6IEFycmF5PDEgfCAyIHwgMz4pOiBBcmd1bWVudEl0ZW1bXSB7XG4gICAgY29uc3QgcG9vbCA9IEFSR1VNRU5UX0JBTksuZmlsdGVyKChpdGVtKSA9PiBhbGxvd2VkVGllcnMuaW5jbHVkZXMoaXRlbS50aWVyKSk7XG4gICAgY29uc3QgZGVkID0gcG9vbC5maWx0ZXIoKGEpID0+IGEuY2lyY3VpdCA9PT0gJ2RlZHVjdGl2ZScpO1xuICAgIGNvbnN0IGluZCA9IHBvb2wuZmlsdGVyKChhKSA9PiBhLmNpcmN1aXQgPT09ICdpbmR1Y3RpdmUnKTtcbiAgICB0aGlzLnNodWZmbGUoZGVkKTtcbiAgICB0aGlzLnNodWZmbGUoaW5kKTtcblxuICAgIC8vIEludGVybGVhdmUgZGVkdWN0aXZlIGFuZCBpbmR1Y3RpdmUgcm91Z2hseSBldmVubHkgd2l0aCBzbGlnaHQgcmFuZG9tbmVzc1xuICAgIGNvbnN0IGNvbWJpbmVkOiBBcmd1bWVudEl0ZW1bXSA9IFtdO1xuICAgIGNvbnN0IG1heExlbiA9IE1hdGgubWF4KGRlZC5sZW5ndGgsIGluZC5sZW5ndGgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbWF4TGVuOyBpKyspIHtcbiAgICAgIGNvbnN0IHBhaXI6IEFyZ3VtZW50SXRlbVtdID0gW107XG4gICAgICBpZiAoZGVkW2ldKSBwYWlyLnB1c2goZGVkW2ldKTtcbiAgICAgIGlmIChpbmRbaV0pIHBhaXIucHVzaChpbmRbaV0pO1xuICAgICAgaWYgKE1hdGgucmFuZG9tKCkgPCAwLjUpIHBhaXIucmV2ZXJzZSgpO1xuICAgICAgY29tYmluZWQucHVzaCguLi5wYWlyKTtcbiAgICB9XG4gICAgcmV0dXJuIGNvbWJpbmVkO1xuICB9XG5cbiAgcHJpdmF0ZSBzaHVmZmxlPFQ+KGFycjogVFtdKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IGFyci5sZW5ndGggLSAxOyBpID4gMDsgaS0tKSB7XG4gICAgICBjb25zdCBqID0gTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogKGkgKyAxKSk7XG4gICAgICBbYXJyW2ldLCBhcnJbal1dID0gW2FycltqXSwgYXJyW2ldXTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGxvYWROZXh0QXJndW1lbnQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZGVjay5sZW5ndGggPT09IDApIHtcbiAgICAgIGNvbnN0IGNmZyA9IGdldFNoaWZ0Q29uZmlnKHRoaXMuc2hpZnQpO1xuICAgICAgdGhpcy5kZWNrID0gdGhpcy5idWlsZFNodWZmbGVkRGVjayhjZmcuYWxsb3dlZFRpZXJzKTtcbiAgICB9XG4gICAgdGhpcy5jdXJyZW50QXJnID0gdGhpcy5kZWNrLnNoaWZ0KCkgfHwgQVJHVU1FTlRfQkFOS1swXTtcbiAgICB0aGlzLnBoYXNlID0gJ3JvdXRlJztcbiAgICB0aGlzLmFjdGl2ZUNpcmN1aXQgPSAnYnVzJztcbiAgICB0aGlzLmZlZWRiYWNrID0gbnVsbDtcbiAgICB0aGlzLnBhY2tldFRpbWVyID0gMDtcblxuICAgIHRoaXMuc2NlbmUucHJlc2VudE5ld1BhY2tldCgpO1xuICAgIHRoaXMucmVuZGVyQWxsKCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUFjdGlvbihhY3Rpb246IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8ICF0aGlzLmN1cnJlbnRBcmcpIHJldHVybjtcblxuICAgIGlmIChhY3Rpb24gPT09ICdieXBhc3MnKSB7XG4gICAgICB0aGlzLnRyaWdnZXJFbWVyZ2VuY3lCeXBhc3MoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3JvdXRlJyAmJiBhY3Rpb24uc3RhcnRzV2l0aCgncm91dGU6JykpIHtcbiAgICAgIGNvbnN0IGNob3NlbiA9IGFjdGlvbi5zcGxpdCgnOicpWzFdIGFzIENpcmN1aXRUeXBlO1xuICAgICAgdGhpcy5ldmFsdWF0ZVJvdXRlKGNob3Nlbik7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdkZWR1Y3RpdmVfZXZhbCcgJiYgYWN0aW9uLnN0YXJ0c1dpdGgoJ2RlZDonKSkge1xuICAgICAgY29uc3QgdmVyZGljdCA9IGFjdGlvbi5zcGxpdCgnOicpWzFdIGFzIERlZHVjdGl2ZVZlcmRpY3Q7XG4gICAgICB0aGlzLmV2YWx1YXRlRGVkdWN0aXZlKHZlcmRpY3QpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnaW5kdWN0aXZlX2V2YWwnICYmIGFjdGlvbi5zdGFydHNXaXRoKCdpbmQ6JykpIHtcbiAgICAgIGNvbnN0IHZlcmRpY3QgPSBhY3Rpb24uc3BsaXQoJzonKVsxXSBhcyBJbmR1Y3RpdmVWZXJkaWN0O1xuICAgICAgdGhpcy5ldmFsdWF0ZUluZHVjdGl2ZSh2ZXJkaWN0KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGV2YWx1YXRlUm91dGUoY2hvc2VuOiBDaXJjdWl0VHlwZSk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdXJyZW50QXJnKSByZXR1cm47XG5cbiAgICBpZiAoY2hvc2VuID09PSB0aGlzLmN1cnJlbnRBcmcuY2lyY3VpdCkge1xuICAgICAgdGhpcy5hY3RpdmVDaXJjdWl0ID0gY2hvc2VuO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5Um91dGUoY2hvc2VuKTtcblxuICAgICAgaWYgKGNob3NlbiA9PT0gJ2RlZHVjdGl2ZScpIHtcbiAgICAgICAgdGhpcy5waGFzZSA9ICdkZWR1Y3RpdmVfZXZhbCc7XG4gICAgICAgIHRoaXMuc2NlbmUucm91dGVQYWNrZXQoJ2RlZHVjdGl2ZScpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5waGFzZSA9ICdpbmR1Y3RpdmVfZXZhbCc7XG4gICAgICAgIGNvbnN0IGNvbmYgPSB0aGlzLmN1cnJlbnRBcmcuaW5kdWN0aXZlTWV0cmljcz8uY29uZmlkZW5jZSA/PyA1MDtcbiAgICAgICAgdGhpcy5zY2VuZS5yb3V0ZVBhY2tldCgnaW5kdWN0aXZlJywgY29uZik7XG4gICAgICAgIHRoaXMuc291bmQucGxheU5lZWRsZVN3ZWVwKGNvbmYpO1xuICAgICAgfVxuICAgICAgdGhpcy5yZW5kZXJBbGwoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gUm91dGluZyBlcnJvclxuICAgICAgdGhpcy5yZWdpc3RlckVycm9yKFxuICAgICAgICB0cnVlLFxuICAgICAgICBjaG9zZW4gPT09ICdkZWR1Y3RpdmUnID8gJ01JU1JPVVRFRCBUTyBERURVQ1RJVkUnIDogJ01JU1JPVVRFRCBUTyBJTkRVQ1RJVkUnLFxuICAgICAgICB0aGlzLmN1cnJlbnRBcmcuY2lyY3VpdCA9PT0gJ2RlZHVjdGl2ZSdcbiAgICAgICAgICA/IGBUaGlzIGFyZ3VtZW50IHVzZXMgdG9wLWRvd24gZm9ybWFsIHJ1bGVzICgke3RoaXMuY3VycmVudEFyZy50YWd9KSwgc28gaXQgYmVsb25ncyBpbiB0aGUgRGVkdWN0aXZlIENpcmN1aXQuYFxuICAgICAgICAgIDogYFRoaXMgYXJndW1lbnQgZ2VuZXJhbGl6ZXMgZnJvbSBzYW1wbGUgb2JzZXJ2YXRpb25zICgke3RoaXMuY3VycmVudEFyZy50YWd9KSwgc28gaXQgYmVsb25ncyBpbiB0aGUgSW5kdWN0aXZlIENpcmN1aXQuYCxcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBldmFsdWF0ZURlZHVjdGl2ZSh2ZXJkaWN0OiBEZWR1Y3RpdmVWZXJkaWN0KTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN1cnJlbnRBcmcpIHJldHVybjtcbiAgICBjb25zdCBleHBlY3RlZCA9IHRoaXMuY3VycmVudEFyZy5kZWR1Y3RpdmVWZXJkaWN0O1xuXG4gICAgaWYgKHZlcmRpY3QgPT09IGV4cGVjdGVkKSB7XG4gICAgICBjb25zdCB2YWxpZGl0eVBhc3MgPSBleHBlY3RlZCAhPT0gJ2ludmFsaWQnO1xuICAgICAgY29uc3Qgc291bmRuZXNzUGFzcyA9IGV4cGVjdGVkID09PSAndmFsaWRfc291bmQnO1xuICAgICAgdGhpcy5zY2VuZS5zaG93Q29ycmVjdE91dGNvbWUoJ2RlZHVjdGl2ZScsIHsgdmFsaWRpdHlQYXNzLCBzb3VuZG5lc3NQYXNzIH0pO1xuICAgICAgdGhpcy5yZWdpc3RlckNvcnJlY3QoXG4gICAgICAgIGV4cGVjdGVkID09PSAndmFsaWRfc291bmQnXG4gICAgICAgICAgPyAnVkFMSUQgJiBTT1VORCBcdTAwQjcgR0FURSBDTEVBUkVEJ1xuICAgICAgICAgIDogZXhwZWN0ZWQgPT09ICd2YWxpZF91bnNvdW5kJ1xuICAgICAgICAgICAgPyAnVkFMSUQsIFVOU09VTkQgXHUwMEI3IEZMQUdHRUQnXG4gICAgICAgICAgICA6ICdJTlZBTElEIEZPUk0gXHUwMEI3IEJMT0NLRUQnLFxuICAgICAgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgZXhwZWN0ZWRMYWJlbCA9XG4gICAgICAgIGV4cGVjdGVkID09PSAndmFsaWRfc291bmQnXG4gICAgICAgICAgPyAnVmFsaWQgJiBTb3VuZCdcbiAgICAgICAgICA6IGV4cGVjdGVkID09PSAndmFsaWRfdW5zb3VuZCdcbiAgICAgICAgICAgID8gJ1ZhbGlkLCBVbnNvdW5kJ1xuICAgICAgICAgICAgOiAnSW52YWxpZCc7XG4gICAgICB0aGlzLnJlZ2lzdGVyRXJyb3IoXG4gICAgICAgIGZhbHNlLFxuICAgICAgICBgR0FURSBGQVVMVCBcdTAwQjcgRVhQRUNURUQgJHtleHBlY3RlZExhYmVsLnRvVXBwZXJDYXNlKCl9YCxcbiAgICAgICAgdGhpcy5jdXJyZW50QXJnLmV4cGxhbmF0aW9uLFxuICAgICAgKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGV2YWx1YXRlSW5kdWN0aXZlKHZlcmRpY3Q6IEluZHVjdGl2ZVZlcmRpY3QpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3VycmVudEFyZykgcmV0dXJuO1xuICAgIGNvbnN0IGV4cGVjdGVkID0gdGhpcy5jdXJyZW50QXJnLmluZHVjdGl2ZVZlcmRpY3Q7XG5cbiAgICBpZiAodmVyZGljdCA9PT0gZXhwZWN0ZWQpIHtcbiAgICAgIHRoaXMuc2NlbmUuc2hvd0NvcnJlY3RPdXRjb21lKCdpbmR1Y3RpdmUnLCB7IGNvZ2VuY3lQYXNzOiBleHBlY3RlZCA9PT0gJ3N0cm9uZycgfSk7XG4gICAgICB0aGlzLnJlZ2lzdGVyQ29ycmVjdChcbiAgICAgICAgZXhwZWN0ZWQgPT09ICdzdHJvbmcnID8gJ1NUUk9ORyAvIENPR0VOVCBcdTAwQjcgVkVSSUZJRUQnIDogJ0hBU1RZIC8gQklBU0VEIFx1MDBCNyBRVUFSQU5USU5FRCcsXG4gICAgICApO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBleHBlY3RlZExhYmVsID0gZXhwZWN0ZWQgPT09ICdzdHJvbmcnID8gJ1N0cm9uZyAvIENvZ2VudCcgOiAnSGFzdHkgLyBCaWFzZWQnO1xuICAgICAgdGhpcy5yZWdpc3RlckVycm9yKFxuICAgICAgICBmYWxzZSxcbiAgICAgICAgYEdBVUdFIEZBVUxUIFx1MDBCNyBFWFBFQ1RFRCAke2V4cGVjdGVkTGFiZWwudG9VcHBlckNhc2UoKX1gLFxuICAgICAgICB0aGlzLmN1cnJlbnRBcmcuZXhwbGFuYXRpb24sXG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckVtZXJnZW5jeUJ5cGFzcygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5ieXBhc3NDaGFyZ2VzIDw9IDAgfHwgIXRoaXMuY3VycmVudEFyZykgcmV0dXJuO1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAncm91dGUnICYmIHRoaXMucGhhc2UgIT09ICdkZWR1Y3RpdmVfZXZhbCcgJiYgdGhpcy5waGFzZSAhPT0gJ2luZHVjdGl2ZV9ldmFsJykge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuYnlwYXNzQ2hhcmdlcyAtPSAxO1xuICAgIHRoaXMuYWN0aXZlQ2lyY3VpdCA9ICdzYW5kYm94JztcbiAgICB0aGlzLnNvdW5kLnBsYXlCeXBhc3MoKTtcbiAgICB0aGlzLnNjZW5lLnNob3dCeXBhc3NPdXRjb21lKCk7XG4gICAgdGhpcy52aWJyYXRlKDE1KTtcblxuICAgIHRoaXMucGhhc2UgPSAnZmVlZGJhY2snO1xuICAgIHRoaXMuZmVlZGJhY2sgPSB7XG4gICAgICBvdXRjb21lOiAnYnlwYXNzJyxcbiAgICAgIHRpdGxlOiAnU0FOREJPWCBCVUZGRVIgRU5HQUdFRCcsXG4gICAgICB0YWc6IHRoaXMuY3VycmVudEFyZy50YWcsXG4gICAgICBkZXRhaWw6IGBQYWNrZXQgc2FmZWx5IGRpdmVydGVkIHdpdGhvdXQgYnJlYWtpbmcgeW91ciB4JHt0aGlzLm11bHRpcGxpZXJ9IGNoYWluLiAoJHt0aGlzLmN1cnJlbnRBcmcuZXhwbGFuYXRpb259KWAsXG4gICAgICBwb2ludHNBd2FyZGVkOiAwLFxuICAgICAgc3BlZWRCb251czogMCxcbiAgICB9O1xuICAgIHRoaXMucmVuZGVyQWxsKCk7XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVTcGVlZEJvbnVzKCk6IG51bWJlciB7XG4gICAgY29uc3QgcmF0aW8gPSBNYXRoLm1heCgwLCAxIC0gdGhpcy5wYWNrZXRUaW1lciAvIHRoaXMuc3BlZWRXaW5kb3dTZWMpO1xuICAgIHJldHVybiBNYXRoLnJvdW5kKHJhdGlvICogMTUpICogMTA7IC8vIDAuLjE1MCBpbiBzdGVwcyBvZiAxMFxuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlckNvcnJlY3QodGl0bGU6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdXJyZW50QXJnKSByZXR1cm47XG5cbiAgICB0aGlzLnN0cmVhayArPSAxO1xuICAgIHRoaXMubXVsdGlwbGllciA9IE1hdGgubWluKDUsIDEgKyBNYXRoLmZsb29yKHRoaXMuc3RyZWFrIC8gMikpO1xuICAgIGNvbnN0IGJhc2VQb2ludHMgPSAxMDAgKiB0aGlzLm11bHRpcGxpZXI7XG4gICAgY29uc3Qgc3BlZWRCb251cyA9IHRoaXMuY29tcHV0ZVNwZWVkQm9udXMoKTtcbiAgICBjb25zdCB0b3RhbCA9IGJhc2VQb2ludHMgKyBzcGVlZEJvbnVzO1xuXG4gICAgdGhpcy5zY29yZSArPSB0b3RhbDtcbiAgICB0aGlzLnByb2Nlc3NlZCArPSAxO1xuICAgIHRoaXMuc2hpZnRDb3JyZWN0ICs9IDE7XG4gICAgdGhpcy5zYXZlRGF0YS50b3RhbFByb2Nlc3NlZCArPSAxO1xuICAgIHRoaXMuc2F2ZURhdGEudG90YWxDb3JyZWN0ICs9IDE7XG5cbiAgICAvLyBSZWNoYXJnZSAxIEVtZXJnZW5jeSBCeXBhc3MgZXZlcnkgNS1zdHJlYWtcbiAgICBpZiAodGhpcy5zdHJlYWsgPiAwICYmIHRoaXMuc3RyZWFrICUgNSA9PT0gMCAmJiB0aGlzLmJ5cGFzc0NoYXJnZXMgPCB0aGlzLm1heEJ5cGFzc0NoYXJnZXMpIHtcbiAgICAgIHRoaXMuYnlwYXNzQ2hhcmdlcyArPSAxO1xuICAgIH1cbiAgICAvLyBJbiBFbmRsZXNzIG1vZGUsIHJlcGFpciAxIHNoaWVsZCBldmVyeSA4LXN0cmVha1xuICAgIGlmICh0aGlzLm1vZGUgPT09ICdlbmRsZXNzJyAmJiB0aGlzLnN0cmVhayA+IDAgJiYgdGhpcy5zdHJlYWsgJSA4ID09PSAwICYmIHRoaXMubGl2ZXMgPCB0aGlzLm1heExpdmVzKSB7XG4gICAgICB0aGlzLmxpdmVzICs9IDE7XG4gICAgfVxuXG4gICAgdGhpcy5zb3VuZC5wbGF5VmFsaWQodGhpcy5zdHJlYWspO1xuICAgIHRoaXMudmlicmF0ZSgxMik7XG4gICAgdGhpcy5wZXJzaXN0U2F2ZSgpO1xuXG4gICAgdGhpcy5waGFzZSA9ICdmZWVkYmFjayc7XG4gICAgdGhpcy5mZWVkYmFjayA9IHtcbiAgICAgIG91dGNvbWU6ICdjb3JyZWN0JyxcbiAgICAgIHRpdGxlLFxuICAgICAgdGFnOiB0aGlzLmN1cnJlbnRBcmcudGFnLFxuICAgICAgZGV0YWlsOiB0aGlzLmN1cnJlbnRBcmcuZXhwbGFuYXRpb24sXG4gICAgICBwb2ludHNBd2FyZGVkOiB0b3RhbCxcbiAgICAgIHNwZWVkQm9udXMsXG4gICAgfTtcbiAgICB0aGlzLnJlbmRlckFsbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlckVycm9yKGF0Um91dGVyOiBib29sZWFuLCB0aXRsZTogc3RyaW5nLCBkZXRhaWw6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdXJyZW50QXJnKSByZXR1cm47XG5cbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5tdWx0aXBsaWVyID0gMTtcbiAgICB0aGlzLmxpdmVzID0gTWF0aC5tYXgoMCwgdGhpcy5saXZlcyAtIDEpO1xuICAgIHRoaXMuc2F2ZURhdGEudG90YWxQcm9jZXNzZWQgKz0gMTtcblxuICAgIHRoaXMuc2NlbmUuc2hvd0Vycm9yT3V0Y29tZShhdFJvdXRlcik7XG4gICAgdGhpcy5zb3VuZC5wbGF5RXJyb3IoKTtcbiAgICB0aGlzLnZpYnJhdGUoMzApO1xuICAgIHRoaXMucGVyc2lzdFNhdmUoKTtcblxuICAgIHRoaXMucGhhc2UgPSAnZmVlZGJhY2snO1xuICAgIHRoaXMuZmVlZGJhY2sgPSB7XG4gICAgICBvdXRjb21lOiAnZXJyb3InLFxuICAgICAgdGl0bGUsXG4gICAgICB0YWc6IHRoaXMuY3VycmVudEFyZy50YWcsXG4gICAgICBkZXRhaWwsXG4gICAgICBwb2ludHNBd2FyZGVkOiAwLFxuICAgICAgc3BlZWRCb251czogMCxcbiAgICB9O1xuICAgIHRoaXMucmVuZGVyQWxsKCk7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VBZnRlckZlZWRiYWNrKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmxpdmVzIDw9IDApIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuc291bmQucGxheUdhbWVPdmVyKCk7XG4gICAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG4gICAgICB0aGlzLnJlbmRlckFsbCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLm1vZGUgPT09ICdzaGlmdCcgJiYgdGhpcy5wcm9jZXNzZWQgPj0gdGhpcy5zaGlmdFRhcmdldCkge1xuICAgICAgdGhpcy5zY3JlZW4gPSAnc2hpZnRfY2xlYXInO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5U2hpZnRDbGVhcigpO1xuICAgICAgdGhpcy5wZXJzaXN0U2F2ZSgpO1xuICAgICAgdGhpcy5yZW5kZXJBbGwoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLmxvYWROZXh0QXJndW1lbnQoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmV0dXJuVG9UaXRsZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgdGhpcy5jdXJyZW50QXJnID0gbnVsbDtcbiAgICB0aGlzLmZlZWRiYWNrID0gbnVsbDtcbiAgICB0aGlzLnNjZW5lLnJlc2V0VG9UaXRsZSgpO1xuICAgIHRoaXMucmVuZGVyQWxsKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVRpbWVyKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAncm91dGUnIHx8IHRoaXMucGhhc2UgPT09ICdkZWR1Y3RpdmVfZXZhbCcgfHwgdGhpcy5waGFzZSA9PT0gJ2luZHVjdGl2ZV9ldmFsJykge1xuICAgICAgdGhpcy5wYWNrZXRUaW1lciArPSBkdDtcbiAgICAgIGNvbnN0IHJhdGlvID0gTWF0aC5tYXgoMCwgMSAtIHRoaXMucGFja2V0VGltZXIgLyB0aGlzLnNwZWVkV2luZG93U2VjKTtcbiAgICAgIHRoaXMuZWxTcGVlZEJhckZpbGwuc3R5bGUud2lkdGggPSBgJHtNYXRoLnJvdW5kKHJhdGlvICogMTAwKX0lYDtcbiAgICAgIGNvbnN0IGJvbnVzID0gdGhpcy5jb21wdXRlU3BlZWRCb251cygpO1xuICAgICAgdGhpcy5lbFNwZWVkQm9udXNUZXh0LnRleHRDb250ZW50ID0gYm9udXMgPiAwID8gYCske2JvbnVzfSBTUEVFRGAgOiAnU1RBTkRBUkQnO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdmlicmF0ZShtczogbnVtYmVyKTogdm9pZCB7XG4gICAgdHJ5IHtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4obXMpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gaWdub3JlIHVuc3VwcG9ydGVkXG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJBbGwoKTogdm9pZCB7XG4gICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKHRoaXMuc291bmQuaXNNdXRlZCgpKTtcblxuICAgIC8vIFZpc2liaWxpdHkgdG9nZ2xlc1xuICAgIHRoaXMuZWxUaXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgdGhpcy5zY3JlZW4gIT09ICd0aXRsZScpO1xuICAgIHRoaXMuZWxIdWRCYXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgdGhpcy5zY3JlZW4gPT09ICd0aXRsZScpO1xuICAgIHRoaXMuZWxCZW5jaFBhbmVsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpO1xuICAgIHRoaXMuZWxNb2RhbE92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZShcbiAgICAgICdoaWRkZW4nLFxuICAgICAgdGhpcy5zY3JlZW4gIT09ICdzaGlmdF9jbGVhcicgJiYgdGhpcy5zY3JlZW4gIT09ICdnYW1lb3ZlcicsXG4gICAgKTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgaWYgKHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlID4gMCkge1xuICAgICAgICB0aGlzLmVsVGl0bGVSZWNvcmQudGV4dENvbnRlbnQgPSBgQkVTVCBTQ09SRTogJHt0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZS50b0xvY2FsZVN0cmluZygpfSAgXHUwMEI3ICBNQVggQ0hBSU46ICR7dGhpcy5zYXZlRGF0YS5iZXN0U3RyZWFrfWA7XG4gICAgICAgIHRoaXMuZWxUaXRsZVJlY29yZC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZWxUaXRsZVJlY29yZC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgSFVEXG4gICAgY29uc3QgY2ZnID0gZ2V0U2hpZnRDb25maWcodGhpcy5zaGlmdCk7XG4gICAgdGhpcy5lbEh1ZFNoaWZ0LnRleHRDb250ZW50ID0gdGhpcy5tb2RlID09PSAnc2hpZnQnID8gY2ZnLnRpdGxlIDogJ0VORExFU1MgTEFCJztcbiAgICB0aGlzLmVsSHVkUHJvZ3Jlc3MudGV4dENvbnRlbnQgPVxuICAgICAgdGhpcy5tb2RlID09PSAnc2hpZnQnXG4gICAgICAgID8gYFBBQ0tFVFMgJHt0aGlzLnByb2Nlc3NlZH0vJHt0aGlzLnNoaWZ0VGFyZ2V0fWBcbiAgICAgICAgOiBgQ0xFQVJFRCAke3RoaXMucHJvY2Vzc2VkfWA7XG4gICAgdGhpcy5lbEh1ZFNjb3JlLnRleHRDb250ZW50ID0gYFNDT1JFICR7dGhpcy5zY29yZS50b0xvY2FsZVN0cmluZygpfWA7XG4gICAgdGhpcy5lbEh1ZE11bHRpcGxpZXIudGV4dENvbnRlbnQgPSBgeCR7dGhpcy5tdWx0aXBsaWVyfSBcdTAwQjcgJHt0aGlzLnN0cmVha30gQ0hBSU5gO1xuICAgIHRoaXMuZWxIdWRNdWx0aXBsaWVyLmNsYXNzTGlzdC50b2dnbGUoJ2lzLWhvdCcsIHRoaXMubXVsdGlwbGllciA+PSAzKTtcblxuICAgIHRoaXMuZWxIdWRTaGllbGRzLmlubmVySFRNTCA9IEFycmF5LmZyb20oeyBsZW5ndGg6IHRoaXMubWF4TGl2ZXMgfSwgKF8sIGkpID0+IHtcbiAgICAgIGNvbnN0IGludGFjdCA9IGkgPCB0aGlzLmxpdmVzO1xuICAgICAgcmV0dXJuIGA8c3BhbiBjbGFzcz1cInNoaWVsZC1jZWxsICR7aW50YWN0ID8gJ2ludGFjdCcgOiAnZGFtYWdlZCd9XCIgYXJpYS1sYWJlbD1cIiR7aW50YWN0ID8gJ0NpcmN1aXQgT0snIDogJ0ZhdWx0J31cIj48L3NwYW4+YDtcbiAgICB9KS5qb2luKCcnKTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3NoaWZ0X2NsZWFyJyB8fCB0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgdGhpcy5yZW5kZXJNb2RhbCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBCZW5jaCBQYW5lbFxuICAgIHRoaXMucmVuZGVyQmVuY2goKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQmVuY2goKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN1cnJlbnRBcmcpIHJldHVybjtcbiAgICBjb25zdCBhcmcgPSB0aGlzLmN1cnJlbnRBcmc7XG4gICAgY29uc3Qga2JkID0gIXRoaXMuaXNUb3VjaDtcblxuICAgIC8vIFBoYXNlIGJhZGdlXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdyb3V0ZScpIHtcbiAgICAgIHRoaXMuZWxQaGFzZUJhZGdlLnRleHRDb250ZW50ID0gJ1NURVAgMSBcdTAwQjcgUk9VVEUgQ0lSQ1VJVCc7XG4gICAgICB0aGlzLmVsUGhhc2VCYWRnZS5jbGFzc05hbWUgPSAncGhhc2UtYmFkZ2UgcGhhc2Utcm91dGUnO1xuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ2RlZHVjdGl2ZV9ldmFsJykge1xuICAgICAgdGhpcy5lbFBoYXNlQmFkZ2UudGV4dENvbnRlbnQgPSAnU1RFUCAyIFx1MDBCNyBERURVQ1RJVkUgR0FURVMnO1xuICAgICAgdGhpcy5lbFBoYXNlQmFkZ2UuY2xhc3NOYW1lID0gJ3BoYXNlLWJhZGdlIHBoYXNlLWRlZCc7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnaW5kdWN0aXZlX2V2YWwnKSB7XG4gICAgICB0aGlzLmVsUGhhc2VCYWRnZS50ZXh0Q29udGVudCA9ICdTVEVQIDIgXHUwMEI3IElORFVDVElWRSBHQVVHRSc7XG4gICAgICB0aGlzLmVsUGhhc2VCYWRnZS5jbGFzc05hbWUgPSAncGhhc2UtYmFkZ2UgcGhhc2UtaW5kJztcbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdmZWVkYmFjaycpIHtcbiAgICAgIGNvbnN0IG91dCA9IHRoaXMuZmVlZGJhY2s/Lm91dGNvbWU7XG4gICAgICB0aGlzLmVsUGhhc2VCYWRnZS50ZXh0Q29udGVudCA9XG4gICAgICAgIG91dCA9PT0gJ2NvcnJlY3QnXG4gICAgICAgICAgPyAnQ0lSQ1VJVCBWRVJJRklFRCdcbiAgICAgICAgICA6IG91dCA9PT0gJ2J5cGFzcydcbiAgICAgICAgICAgID8gJ1NBTkRCT1ggRElWRVJURUQnXG4gICAgICAgICAgICA6ICdDSVJDVUlUIEZBVUxUJztcbiAgICAgIHRoaXMuZWxQaGFzZUJhZGdlLmNsYXNzTmFtZSA9IGBwaGFzZS1iYWRnZSAke1xuICAgICAgICBvdXQgPT09ICdjb3JyZWN0JyA/ICdwaGFzZS1wYXNzJyA6IG91dCA9PT0gJ2J5cGFzcycgPyAncGhhc2UtYnlwYXNzJyA6ICdwaGFzZS1mYWlsJ1xuICAgICAgfWA7XG4gICAgfVxuXG4gICAgLy8gQXJndW1lbnQgcHJlbWlzZXMgJiBjb25jbHVzaW9uXG4gICAgdGhpcy5lbFByZW1pc2VzTGlzdC5pbm5lckhUTUwgPSBhcmcucHJlbWlzZXNcbiAgICAgIC5tYXAoXG4gICAgICAgIChwLCBpZHgpID0+XG4gICAgICAgICAgYDxkaXYgY2xhc3M9XCJwcmVtaXNlLXJvd1wiPjxzcGFuIGNsYXNzPVwicHJlbWlzZS1udW1cIj5QJHtpZHggKyAxfTwvc3Bhbj48c3Bhbj4ke3RoaXMuZXNjYXBlSHRtbChwKX08L3NwYW4+PC9kaXY+YCxcbiAgICAgIClcbiAgICAgIC5qb2luKCcnKTtcbiAgICB0aGlzLmVsQ29uY2x1c2lvblRleHQudGV4dENvbnRlbnQgPSBhcmcuY29uY2x1c2lvbjtcblxuICAgIC8vIFNob3cgSW5kdWN0aXZlIFRlbGVtZXRyeSBvbmx5IGluc2lkZSBpbmR1Y3RpdmVfZXZhbCAob3IgZmVlZGJhY2sgZm9yIGluZHVjdGl2ZSBpdGVtcylcbiAgICBjb25zdCBzaG93VGVsZW1ldHJ5ID1cbiAgICAgIGFyZy5jaXJjdWl0ID09PSAnaW5kdWN0aXZlJyAmJlxuICAgICAgYXJnLmluZHVjdGl2ZU1ldHJpY3MgJiZcbiAgICAgICh0aGlzLnBoYXNlID09PSAnaW5kdWN0aXZlX2V2YWwnIHx8IHRoaXMucGhhc2UgPT09ICdmZWVkYmFjaycpO1xuICAgIGlmIChzaG93VGVsZW1ldHJ5ICYmIGFyZy5pbmR1Y3RpdmVNZXRyaWNzKSB7XG4gICAgICBjb25zdCBtID0gYXJnLmluZHVjdGl2ZU1ldHJpY3M7XG4gICAgICBjb25zdCBjb25mQ2xhc3MgPSBtLmNvbmZpZGVuY2UgPj0gNjUgPyAndmFsLWdvb2QnIDogJ3ZhbC1iYWQnO1xuICAgICAgY29uc3QgYmlhc0NsYXNzID0gbS5iaWFzUmlzayA9PT0gJ0xvdycgPyAndmFsLWdvb2QnIDogJ3ZhbC1iYWQnO1xuICAgICAgdGhpcy5lbEluZHVjdGl2ZVRlbGVtZXRyeS5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0ZWxlbWV0cnktY2hpcFwiPjxzcGFuIGNsYXNzPVwidC1sYmxcIj5TQU1QTEU8L3NwYW4+PHNwYW4gY2xhc3M9XCJ0LXZhbFwiPiR7dGhpcy5lc2NhcGVIdG1sKG0uc2FtcGxlU2l6ZSl9PC9zcGFuPjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwidGVsZW1ldHJ5LWNoaXBcIj48c3BhbiBjbGFzcz1cInQtbGJsXCI+RElWRVJTSVRZPC9zcGFuPjxzcGFuIGNsYXNzPVwidC12YWwgJHttLmRpdmVyc2l0eSA9PT0gJ0hpZ2gnID8gJ3ZhbC1nb29kJyA6ICd2YWwtYmFkJ31cIj4ke20uZGl2ZXJzaXR5fTwvc3Bhbj48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRlbGVtZXRyeS1jaGlwXCI+PHNwYW4gY2xhc3M9XCJ0LWxibFwiPkJJQVMgUklTSzwvc3Bhbj48c3BhbiBjbGFzcz1cInQtdmFsICR7Ymlhc0NsYXNzfVwiPiR7bS5iaWFzUmlza308L3NwYW4+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0ZWxlbWV0cnktY2hpcFwiPjxzcGFuIGNsYXNzPVwidC1sYmxcIj5QUk9CQUJJTElUWTwvc3Bhbj48c3BhbiBjbGFzcz1cInQtdmFsICR7Y29uZkNsYXNzfVwiPiR7bS5jb25maWRlbmNlfSU8L3NwYW4+PC9kaXY+XG4gICAgICBgO1xuICAgICAgdGhpcy5lbEluZHVjdGl2ZVRlbGVtZXRyeS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lbEluZHVjdGl2ZVRlbGVtZXRyeS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICAvLyBBY3Rpb24gYXJlYSB2cyBGZWVkYmFjayBhcmVhXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdmZWVkYmFjaycgJiYgdGhpcy5mZWVkYmFjaykge1xuICAgICAgdGhpcy5lbEFjdGlvbkFyZWEuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmVsRmVlZGJhY2tBcmVhLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgICBjb25zdCBmID0gdGhpcy5mZWVkYmFjaztcbiAgICAgIGNvbnN0IHB0c0h0bWwgPVxuICAgICAgICBmLnBvaW50c0F3YXJkZWQgPiAwXG4gICAgICAgICAgPyBgPHNwYW4gY2xhc3M9XCJmYi1wb2ludHNcIj4rJHtmLnBvaW50c0F3YXJkZWR9IFBUUyR7Zi5zcGVlZEJvbnVzID4gMCA/IGAgKCske2Yuc3BlZWRCb251c30gU1BFRUQpYCA6ICcnfTwvc3Bhbj5gXG4gICAgICAgICAgOiAnJztcbiAgICAgIHRoaXMuZWxGZWVkYmFja0FyZWEuY2xhc3NOYW1lID0gYGZlZWRiYWNrLWFyZWEgZmItJHtmLm91dGNvbWV9YDtcbiAgICAgIHRoaXMuZWxGZWVkYmFja0FyZWEuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZmItaGVhZFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJmYi10aXRsZS1ncm91cFwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJmYi10aXRsZVwiPiR7dGhpcy5lc2NhcGVIdG1sKGYudGl0bGUpfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZmItdGFnXCI+JHt0aGlzLmVzY2FwZUh0bWwoZi50YWcpfTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAke3B0c0h0bWx9XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8cCBjbGFzcz1cImZiLWRldGFpbFwiPiR7dGhpcy5lc2NhcGVIdG1sKGYuZGV0YWlsKX08L3A+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tcHJpbWFyeSBmYi1uZXh0LWJ0blwiIGRhdGEtYWN0aW9uPVwibmV4dFwiPlxuICAgICAgICAgICR7dGhpcy5saXZlcyA8PSAwID8gJ1ZJRVcgRElBR05PU1RJQyBSRVBPUlQnIDogdGhpcy5tb2RlID09PSAnc2hpZnQnICYmIHRoaXMucHJvY2Vzc2VkID49IHRoaXMuc2hpZnRUYXJnZXQgPyAnQ09NUExFVEUgU0hJRlQnIDogJ05FWFQgUEFDS0VUJ31cbiAgICAgICAgICAke2tiZCA/ICc8c3BhbiBjbGFzcz1cImtiZC1oaW50XCI+U1BBQ0U8L3NwYW4+JyA6ICcnfVxuICAgICAgICA8L2J1dHRvbj5cbiAgICAgIGA7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5lbEZlZWRiYWNrQXJlYS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmVsQWN0aW9uQXJlYS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcblxuICAgIGNvbnN0IGJ5cGFzc0J0bkh0bWwgPSBgXG4gICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuLWJ5cGFzc1wiIGRhdGEtYWN0aW9uPVwiYnlwYXNzXCIgJHt0aGlzLmJ5cGFzc0NoYXJnZXMgPD0gMCA/ICdkaXNhYmxlZCcgOiAnJ30+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiYnRuLW1haW5cIj5TQU5EQk9YIEJZUEFTUyAoJHt0aGlzLmJ5cGFzc0NoYXJnZXN9KTwvc3Bhbj5cbiAgICAgICAgJHtrYmQgPyAnPHNwYW4gY2xhc3M9XCJrYmQtaGludFwiPkI8L3NwYW4+JyA6ICcnfVxuICAgICAgPC9idXR0b24+XG4gICAgYDtcblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAncm91dGUnKSB7XG4gICAgICB0aGlzLmVsQWN0aW9uQXJlYS5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJhY3Rpb24tZ3JpZCBjb2xzLTJcIj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuLWNpcmN1aXQgYnRuLWRlZHVjdGl2ZVwiIGRhdGEtYWN0aW9uPVwicm91dGU6ZGVkdWN0aXZlXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYnRuLXRvcFwiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImJ0bi1tYWluXCI+VE9QLURPV04gREVEVUNUSVZFPC9zcGFuPlxuICAgICAgICAgICAgICAke2tiZCA/ICc8c3BhbiBjbGFzcz1cImtiZC1oaW50XCI+MSAvIFx1MjE5MTwvc3Bhbj4nIDogJyd9XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiYnRuLXN1YlwiPkZvcm1hbCBydWxlcyAmYW1wOyBzeWxsb2dpc21zIFx1MjE5MiBndWFyYW50ZWVkIGNvbmNsdXNpb248L3NwYW4+XG4gICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0bi1jaXJjdWl0IGJ0bi1pbmR1Y3RpdmVcIiBkYXRhLWFjdGlvbj1cInJvdXRlOmluZHVjdGl2ZVwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImJ0bi10b3BcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJidG4tbWFpblwiPkJPVFRPTS1VUCBJTkRVQ1RJVkU8L3NwYW4+XG4gICAgICAgICAgICAgICR7a2JkID8gJzxzcGFuIGNsYXNzPVwia2JkLWhpbnRcIj4yIC8gXHUyMTkzPC9zcGFuPicgOiAnJ31cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJidG4tc3ViXCI+U2FtcGxlcyAmYW1wOyBvYnNlcnZhdGlvbnMgXHUyMTkyIHByb2JhYmxlIGNvbmNsdXNpb248L3NwYW4+XG4gICAgICAgICAgPC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiYnlwYXNzLXJvd1wiPiR7YnlwYXNzQnRuSHRtbH08L2Rpdj5cbiAgICAgIGA7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnZGVkdWN0aXZlX2V2YWwnKSB7XG4gICAgICB0aGlzLmVsQWN0aW9uQXJlYS5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJhY3Rpb24tZ3JpZCBjb2xzLTNcIj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuLWdhdGUgZ2F0ZS1ncmVlblwiIGRhdGEtYWN0aW9uPVwiZGVkOnZhbGlkX3NvdW5kXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYnRuLXRvcFwiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImJ0bi1tYWluXCI+VkFMSUQgJmFtcDsgU09VTkQ8L3NwYW4+XG4gICAgICAgICAgICAgICR7a2JkID8gJzxzcGFuIGNsYXNzPVwia2JkLWhpbnRcIj4xPC9zcGFuPicgOiAnJ31cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImdhdGUtbGVkc1wiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImxlZCBsZWQtcGFzc1wiPlZBTElEIFx1MjcxMzwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJsZWQgbGVkLXBhc3NcIj5UUlVFIFBSRU1JU0VTIFx1MjcxMzwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tZ2F0ZSBnYXRlLWN5YW5cIiBkYXRhLWFjdGlvbj1cImRlZDp2YWxpZF91bnNvdW5kXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYnRuLXRvcFwiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImJ0bi1tYWluXCI+VkFMSUQsIFVOU09VTkQ8L3NwYW4+XG4gICAgICAgICAgICAgICR7a2JkID8gJzxzcGFuIGNsYXNzPVwia2JkLWhpbnRcIj4yPC9zcGFuPicgOiAnJ31cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImdhdGUtbGVkc1wiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImxlZCBsZWQtcGFzc1wiPlZBTElEIFx1MjcxMzwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJsZWQgbGVkLWZhaWxcIj5GQUxTRSBQUkVNSVNFIFx1MjcxNzwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tZ2F0ZSBnYXRlLXJlZFwiIGRhdGEtYWN0aW9uPVwiZGVkOmludmFsaWRcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJidG4tdG9wXCI+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiYnRuLW1haW5cIj5JTlZBTElEIEZPUk08L3NwYW4+XG4gICAgICAgICAgICAgICR7a2JkID8gJzxzcGFuIGNsYXNzPVwia2JkLWhpbnRcIj4zPC9zcGFuPicgOiAnJ31cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImdhdGUtbGVkc1wiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImxlZCBsZWQtZmFpbFwiPkxPR0lDIEZMQVcgXHUyNzE3PC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImxlZCBsZWQtZmFpbFwiPlVOU09VTkQgXHUyNzE3PC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiYnlwYXNzLXJvd1wiPiR7YnlwYXNzQnRuSHRtbH08L2Rpdj5cbiAgICAgIGA7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnaW5kdWN0aXZlX2V2YWwnKSB7XG4gICAgICB0aGlzLmVsQWN0aW9uQXJlYS5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJhY3Rpb24tZ3JpZCBjb2xzLTJcIj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuLWdhdGUgZ2F0ZS1ncmVlblwiIGRhdGEtYWN0aW9uPVwiaW5kOnN0cm9uZ1wiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImJ0bi10b3BcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJidG4tbWFpblwiPlNUUk9ORyAvIENPR0VOVDwvc3Bhbj5cbiAgICAgICAgICAgICAgJHtrYmQgPyAnPHNwYW4gY2xhc3M9XCJrYmQtaGludFwiPjE8L3NwYW4+JyA6ICcnfVxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImJ0bi1zdWJcIj5MYXJnZSwgZGl2ZXJzZSwgbG93LWJpYXMgc2FtcGxlIHN1cHBvcnRzIGNsYWltPC9zcGFuPlxuICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tZ2F0ZSBnYXRlLXJlZFwiIGRhdGEtYWN0aW9uPVwiaW5kOmhhc3R5XCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYnRuLXRvcFwiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImJ0bi1tYWluXCI+SEFTVFkgLyBCSUFTRUQ8L3NwYW4+XG4gICAgICAgICAgICAgICR7a2JkID8gJzxzcGFuIGNsYXNzPVwia2JkLWhpbnRcIj4yPC9zcGFuPicgOiAnJ31cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJidG4tc3ViXCI+VGlueSwgY2hlcnJ5LXBpY2tlZCwgb3IgYmlhc2VkIHNhbXBsZTwvc3Bhbj5cbiAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJieXBhc3Mtcm93XCI+JHtieXBhc3NCdG5IdG1sfTwvZGl2PlxuICAgICAgYDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlck1vZGFsKCk6IHZvaWQge1xuICAgIGNvbnN0IGlzQ2xlYXIgPSB0aGlzLnNjcmVlbiA9PT0gJ3NoaWZ0X2NsZWFyJztcbiAgICB0aGlzLmVsTW9kYWxUaXRsZS50ZXh0Q29udGVudCA9IGlzQ2xlYXJcbiAgICAgID8gYFNISUZUICR7U3RyaW5nKHRoaXMuc2hpZnQpLnBhZFN0YXJ0KDIsICcwJyl9IENPTVBMRVRFYFxuICAgICAgOiAnQ0lSQ1VJVCBPVkVSTE9BRCc7XG4gICAgdGhpcy5lbE1vZGFsVGl0bGUuY2xhc3NOYW1lID0gaXNDbGVhciA/ICdtb2RhbC10aXRsZSB0aXRsZS1wYXNzJyA6ICdtb2RhbC10aXRsZSB0aXRsZS1mYWlsJztcbiAgICB0aGlzLmVsTW9kYWxTdWJ0aXRsZS50ZXh0Q29udGVudCA9IGlzQ2xlYXJcbiAgICAgID8gJ0FsbCByZWFzb25pbmcgcGFja2V0cyB2ZXJpZmllZCB3aXRoaW4gdG9sZXJhbmNlLiBSZWFkeSBmb3IgaGlnaGVyLXRpZXIgYXJndW1lbnRzLidcbiAgICAgIDogJ1RocmVlIGxvZ2ljIGZhdWx0cyB0cmlwcGVkIHRoZSBicmVha2VyLiBSZWNhbGlicmF0ZSBhbmQgcnVuIHRoZSBiZW5jaCBhZ2Fpbi4nO1xuXG4gICAgY29uc3QgYWNjdXJhY3kgPVxuICAgICAgdGhpcy5zYXZlRGF0YS50b3RhbFByb2Nlc3NlZCA+IDBcbiAgICAgICAgPyBNYXRoLnJvdW5kKCh0aGlzLnNhdmVEYXRhLnRvdGFsQ29ycmVjdCAvIHRoaXMuc2F2ZURhdGEudG90YWxQcm9jZXNzZWQpICogMTAwKVxuICAgICAgICA6IDEwMDtcblxuICAgIHRoaXMuZWxNb2RhbFN0YXRzLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWJveFwiPjxzcGFuIGNsYXNzPVwic3RhdC1sYmxcIj5TQ09SRTwvc3Bhbj48c3BhbiBjbGFzcz1cInN0YXQtdmFsXCI+JHt0aGlzLnNjb3JlLnRvTG9jYWxlU3RyaW5nKCl9PC9zcGFuPjwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInN0YXQtYm94XCI+PHNwYW4gY2xhc3M9XCJzdGF0LWxibFwiPkJFU1QgU0NPUkU8L3NwYW4+PHNwYW4gY2xhc3M9XCJzdGF0LXZhbFwiPiR7TWF0aC5tYXgodGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpLnRvTG9jYWxlU3RyaW5nKCl9PC9zcGFuPjwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInN0YXQtYm94XCI+PHNwYW4gY2xhc3M9XCJzdGF0LWxibFwiPkJFU1QgQ0hBSU48L3NwYW4+PHNwYW4gY2xhc3M9XCJzdGF0LXZhbFwiPiR7TWF0aC5tYXgodGhpcy5zYXZlRGF0YS5iZXN0U3RyZWFrLCB0aGlzLnN0cmVhayl9PC9zcGFuPjwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInN0YXQtYm94XCI+PHNwYW4gY2xhc3M9XCJzdGF0LWxibFwiPkxBQiBBQ0NVUkFDWTwvc3Bhbj48c3BhbiBjbGFzcz1cInN0YXQtdmFsXCI+JHthY2N1cmFjeX0lPC9zcGFuPjwvZGl2PlxuICAgIGA7XG5cbiAgICB0aGlzLmVsTW9kYWxQcmltYXJ5QnRuLnRleHRDb250ZW50ID0gaXNDbGVhclxuICAgICAgPyBgU1RBUlQgU0hJRlQgJHtTdHJpbmcodGhpcy5zaGlmdCArIDEpLnBhZFN0YXJ0KDIsICcwJyl9YFxuICAgICAgOiAnUkVUUlkgQkVOQ0gnO1xuICAgIHRoaXMuZWxNb2RhbFNlY29uZGFyeUJ0bi50ZXh0Q29udGVudCA9ICdNQUlOIEJFTkNIJztcbiAgfVxuXG4gIHByaXZhdGUgZXNjYXBlSHRtbChzdHI6IHN0cmluZyk6IHN0cmluZyB7XG4gICAgcmV0dXJuIHN0clxuICAgICAgLnJlcGxhY2UoLyYvZywgJyZhbXA7JylcbiAgICAgIC5yZXBsYWNlKC88L2csICcmbHQ7JylcbiAgICAgIC5yZXBsYWNlKC8+L2csICcmZ3Q7JylcbiAgICAgIC5yZXBsYWNlKC9cIi9nLCAnJnF1b3Q7Jyk7XG4gIH1cblxuICBwcml2YXRlIGdldFNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIG1vZGU6IHRoaXMubW9kZSxcbiAgICAgIHNoaWZ0OiB0aGlzLnNoaWZ0LFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBoaWdoU2NvcmU6IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKSxcbiAgICAgIHN0cmVhazogdGhpcy5zdHJlYWssXG4gICAgICBiZXN0U3RyZWFrOiBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmJlc3RTdHJlYWssIHRoaXMuc3RyZWFrKSxcbiAgICAgIG11bHRpcGxpZXI6IHRoaXMubXVsdGlwbGllcixcbiAgICAgIGxpdmVzOiB0aGlzLmxpdmVzLFxuICAgICAgbWF4TGl2ZXM6IHRoaXMubWF4TGl2ZXMsXG4gICAgICBwcm9jZXNzZWQ6IHRoaXMucHJvY2Vzc2VkLFxuICAgICAgc2hpZnRUYXJnZXQ6IHRoaXMuc2hpZnRUYXJnZXQsXG4gICAgICBieXBhc3NDaGFyZ2VzOiB0aGlzLmJ5cGFzc0NoYXJnZXMsXG4gICAgICBtYXhCeXBhc3NDaGFyZ2VzOiB0aGlzLm1heEJ5cGFzc0NoYXJnZXMsXG4gICAgICBwaGFzZTogdGhpcy5waGFzZSxcbiAgICAgIGN1cnJlbnRBcmd1bWVudElkOiB0aGlzLmN1cnJlbnRBcmc/LmlkID8/IG51bGwsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgYWN0aXZlQ2lyY3VpdDogdGhpcy5hY3RpdmVDaXJjdWl0LFxuICAgICAgICBzdHJlYWs6IHRoaXMuc3RyZWFrLFxuICAgICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2VsZiA9IHRoaXM7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBnZXQgc3RhdGUoKSB7XG4gICAgICAgIHJldHVybiBzZWxmLmdldFNuYXBzaG90KCk7XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzZWxmLnVwZGF0ZVRpbWVyKGR0KTtcbiAgICAgICAgICBzZWxmLnNjZW5lLnN0ZXBTaW0oZHQpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2UoKSB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKSB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gZmFsc2U7XG4gICAgICAgIHNlbGYubGFzdFRpY2tNcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgY2FuY2VsQW5pbWF0aW9uRnJhbWUodGhpcy5yYWZJZCk7XG4gICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlPy4oKTtcbiAgICB0aGlzLnNvdW5kLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcbmltcG9ydCB0eXBlIHsgQ2lyY3VpdFR5cGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBMYWJTb3VuZCB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBiZ21Mb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4yOCxcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAndmFsaWRpdHlfZ2F0ZV9yb3V0ZXJfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0MCxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXMgPSBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgICBsYWJfYmdtOiAnYXNzZXRzL2F1ZGlvL2xhYl9iZ20ubXAzJyxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSByZXMubG9hZGVkLmluY2x1ZGVzKCdsYWJfYmdtJyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IGZhbHNlO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICh0aGlzLmJnbUxvYWRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdsYWJfYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMjgsIGZhZGVNczogOTAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICBpZiAoIW11dGVkICYmIHRoaXMuYmdtTG9hZGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2xhYl9iZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4yOCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q3R4QW5kT3V0KCk6IHsgY3R4OiBBdWRpb0NvbnRleHQ7IG91dDogR2Fpbk5vZGUgfSB8IG51bGwge1xuICAgIGlmICh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSkgcmV0dXJuIG51bGw7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgY29uc3Qgb3V0ID0gdGhpcy5hdWRpby5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFvdXQgfHwgY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHsgY3R4LCBvdXQgfTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Q2xpY2soKTogdm9pZCB7XG4gICAgY29uc3Qgbm9kZXMgPSB0aGlzLmdldEN0eEFuZE91dCgpO1xuICAgIGlmICghbm9kZXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBub2RlcztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDkyMCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMzQwLCBub3cgKyAwLjA0NSk7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xOCwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wNSk7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjA1NSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVJvdXRlKGNpcmN1aXQ6IENpcmN1aXRUeXBlKTogdm9pZCB7XG4gICAgY29uc3Qgbm9kZXMgPSB0aGlzLmdldEN0eEFuZE91dCgpO1xuICAgIGlmICghbm9kZXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBub2RlcztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBiYXNlID0gY2lyY3VpdCA9PT0gJ2RlZHVjdGl2ZScgPyA0NDAgOiAzMzA7XG4gICAgY29uc3QgdGFyZ2V0ID0gY2lyY3VpdCA9PT0gJ2RlZHVjdGl2ZScgPyA2NjAgOiA0OTU7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoYmFzZSwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0LCBub3cgKyAwLjE0KTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4yMiwgbm93ICsgMC4wMik7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMTcpO1xuXG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4xOCk7XG4gIH1cblxuICBwdWJsaWMgcGxheU5lZWRsZVN3ZWVwKGNvbmZpZGVuY2U6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG5vZGVzID0gdGhpcy5nZXRDdHhBbmRPdXQoKTtcbiAgICBpZiAoIW5vZGVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gbm9kZXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBjb25zdCBlbmRGcmVxID0gMjQwICsgKGNvbmZpZGVuY2UgLyAxMDApICogNTIwO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMjIwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShlbmRGcmVxLCBub3cgKyAwLjI0KTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xNCwgbm93ICsgMC4wMyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMjYpO1xuXG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4yNyk7XG4gIH1cblxuICBwdWJsaWMgcGxheVZhbGlkKHN0cmVhazogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgbm9kZXMgPSB0aGlzLmdldEN0eEFuZE91dCgpO1xuICAgIGlmICghbm9kZXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBub2RlcztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBzZW1pdG9uZUJvb3N0ID0gTWF0aC5taW4oc3RyZWFrLCA4KSAqIDAuNTtcbiAgICBjb25zdCBwaXRjaE11bHQgPSBNYXRoLnBvdygyLCBzZW1pdG9uZUJvb3N0IC8gMTIpO1xuICAgIGNvbnN0IGZyZXFzID0gWzUyMy4yNSAqIHBpdGNoTXVsdCwgNjU5LjI1ICogcGl0Y2hNdWx0LCA3ODMuOTkgKiBwaXRjaE11bHRdO1xuXG4gICAgZnJlcXMuZm9yRWFjaCgoZiwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9IGlkeCA9PT0gMiA/ICd0cmlhbmdsZScgOiAnc2luZSc7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaWR4ICogMC4wNDU7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGYsIHQpO1xuXG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTgsIHQgKyAwLjAxNSk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMjgpO1xuXG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuMyk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUVycm9yKCk6IHZvaWQge1xuICAgIGNvbnN0IG5vZGVzID0gdGhpcy5nZXRDdHhBbmRPdXQoKTtcbiAgICBpZiAoIW5vZGVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gbm9kZXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgLy8gQW1iZXIgZmF1bHQgYnV6elxuICAgIGNvbnN0IG9zYzEgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IG9zYzIgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYzEudHlwZSA9ICdzYXd0b290aCc7XG4gICAgb3NjMi50eXBlID0gJ3NxdWFyZSc7XG4gICAgb3NjMS5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTY1LCBub3cpO1xuICAgIG9zYzEuZnJlcXVlbmN5LmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDExMiwgbm93ICsgMC4yOCk7XG4gICAgb3NjMi5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTU3LCBub3cpO1xuICAgIG9zYzIuZnJlcXVlbmN5LmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDEwNCwgbm93ICsgMC4yOCk7XG5cbiAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgZmlsdGVyLnR5cGUgPSAnbG93cGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg5MDAsIG5vdyk7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDI2MCwgbm93ICsgMC4yOCk7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjMxKTtcblxuICAgIG9zYzEuY29ubmVjdChmaWx0ZXIpO1xuICAgIG9zYzIuY29ubmVjdChmaWx0ZXIpO1xuICAgIGZpbHRlci5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuXG4gICAgb3NjMS5zdGFydChub3cpO1xuICAgIG9zYzIuc3RhcnQobm93KTtcbiAgICBvc2MxLnN0b3Aobm93ICsgMC4zMik7XG4gICAgb3NjMi5zdG9wKG5vdyArIDAuMzIpO1xuICB9XG5cbiAgcHVibGljIHBsYXlCeXBhc3MoKTogdm9pZCB7XG4gICAgY29uc3Qgbm9kZXMgPSB0aGlzLmdldEN0eEFuZE91dCgpO1xuICAgIGlmICghbm9kZXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBub2RlcztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNjgwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgyNjAsIG5vdyArIDAuMjYpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjIsIG5vdyArIDAuMDMpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjI5KTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMyk7XG4gIH1cblxuICBwdWJsaWMgcGxheVNoaWZ0Q2xlYXIoKTogdm9pZCB7XG4gICAgY29uc3Qgbm9kZXMgPSB0aGlzLmdldEN0eEFuZE91dCgpO1xuICAgIGlmICghbm9kZXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBub2RlcztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBub3RlcyA9IFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCAxMDQ2LjVdO1xuICAgIG5vdGVzLmZvckVhY2goKGYsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgY29uc3QgdCA9IG5vdyArIGlkeCAqIDAuMDg1O1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmLCB0KTtcblxuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjIsIHQgKyAwLjAyKTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4zNik7XG5cbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4zOCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUdhbWVPdmVyKCk6IHZvaWQge1xuICAgIGNvbnN0IG5vZGVzID0gdGhpcy5nZXRDdHhBbmRPdXQoKTtcbiAgICBpZiAoIW5vZGVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gbm9kZXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgbm90ZXMgPSBbMzMwLCAyNzcuMTgsIDIyMCwgMTY0LjgxXTtcbiAgICBub3Rlcy5mb3JFYWNoKChmLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpZHggKiAwLjExO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmLCB0KTtcblxuICAgICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgICAgZmlsdGVyLnR5cGUgPSAnbG93cGFzcyc7XG4gICAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDY1MCwgdCk7XG5cbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdCk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xNSwgdCArIDAuMDIpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjMyKTtcblxuICAgICAgb3NjLmNvbm5lY3QoZmlsdGVyKTtcbiAgICAgIGZpbHRlci5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4zNCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLmRpc3Bvc2UoKTtcbiAgfVxufVxuIl0sCiAgIm1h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QUNOLFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxRQUNSO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFlBQVk7QUFBQSxNQUNaLGtCQUFrQjtBQUFBLE1BQ2xCLGtCQUFrQjtBQUFBLFFBQ2hCLFlBQVk7QUFBQSxRQUNaLFdBQVc7QUFBQSxRQUNYLFVBQVU7QUFBQSxRQUNWLFlBQVk7QUFBQSxNQUNkO0FBQUEsTUFDQSxLQUFLO0FBQUEsTUFDTCxhQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxRQUNSO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFlBQVk7QUFBQSxNQUNaLGtCQUFrQjtBQUFBLE1BQ2xCLGtCQUFrQjtBQUFBLFFBQ2hCLFlBQVk7QUFBQSxRQUNaLFdBQVc7QUFBQSxRQUNYLFVBQVU7QUFBQSxRQUNWLFlBQVk7QUFBQSxNQUNkO0FBQUEsTUFDQSxLQUFLO0FBQUEsTUFDTCxhQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxRQUNSO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFlBQVk7QUFBQSxNQUNaLGtCQUFrQjtBQUFBLE1BQ2xCLGtCQUFrQjtBQUFBLFFBQ2hCLFlBQVk7QUFBQSxRQUNaLFdBQVc7QUFBQSxRQUNYLFVBQVU7QUFBQSxRQUNWLFlBQVk7QUFBQSxNQUNkO0FBQUEsTUFDQSxLQUFLO0FBQUEsTUFDTCxhQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxRQUNSO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFlBQVk7QUFBQSxNQUNaLGtCQUFrQjtBQUFBLE1BQ2xCLGtCQUFrQjtBQUFBLFFBQ2hCLFlBQVk7QUFBQSxRQUNaLFdBQVc7QUFBQSxRQUNYLFVBQVU7QUFBQSxRQUNWLFlBQVk7QUFBQSxNQUNkO0FBQUEsTUFDQSxLQUFLO0FBQUEsTUFDTCxhQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxRQUNSO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFlBQVk7QUFBQSxNQUNaLGtCQUFrQjtBQUFBLE1BQ2xCLGtCQUFrQjtBQUFBLFFBQ2hCLFlBQVk7QUFBQSxRQUNaLFdBQVc7QUFBQSxRQUNYLFVBQVU7QUFBQSxRQUNWLFlBQVk7QUFBQSxNQUNkO0FBQUEsTUFDQSxLQUFLO0FBQUEsTUFDTCxhQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxRQUNSO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFlBQVk7QUFBQSxNQUNaLGtCQUFrQjtBQUFBLE1BQ2xCLGtCQUFrQjtBQUFBLFFBQ2hCLFlBQVk7QUFBQSxRQUNaLFdBQVc7QUFBQSxRQUNYLFVBQVU7QUFBQSxRQUNWLFlBQVk7QUFBQSxNQUNkO0FBQUEsTUFDQSxLQUFLO0FBQUEsTUFDTCxhQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxRQUNSO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFlBQVk7QUFBQSxNQUNaLGtCQUFrQjtBQUFBLE1BQ2xCLGtCQUFrQjtBQUFBLFFBQ2hCLFlBQVk7QUFBQSxRQUNaLFdBQVc7QUFBQSxRQUNYLFVBQVU7QUFBQSxRQUNWLFlBQVk7QUFBQSxNQUNkO0FBQUEsTUFDQSxLQUFLO0FBQUEsTUFDTCxhQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxRQUNSO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFlBQVk7QUFBQSxNQUNaLGtCQUFrQjtBQUFBLE1BQ2xCLGtCQUFrQjtBQUFBLFFBQ2hCLFlBQVk7QUFBQSxRQUNaLFdBQVc7QUFBQSxRQUNYLFVBQVU7QUFBQSxRQUNWLFlBQVk7QUFBQSxNQUNkO0FBQUEsTUFDQSxLQUFLO0FBQUEsTUFDTCxhQUNFO0FBQUEsSUFDSjtBQUFBO0FBQUE7QUFBQTtBQUFBLElBS0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxRQUNSO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFlBQVk7QUFBQSxNQUNaLGtCQUFrQjtBQUFBLE1BQ2xCLGtCQUFrQjtBQUFBLFFBQ2hCLFlBQVk7QUFBQSxRQUNaLFdBQVc7QUFBQSxRQUNYLFVBQVU7QUFBQSxRQUNWLFlBQVk7QUFBQSxNQUNkO0FBQUEsTUFDQSxLQUFLO0FBQUEsTUFDTCxhQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxRQUNSO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFlBQVk7QUFBQSxNQUNaLGtCQUFrQjtBQUFBLE1BQ2xCLGtCQUFrQjtBQUFBLFFBQ2hCLFlBQVk7QUFBQSxRQUNaLFdBQVc7QUFBQSxRQUNYLFVBQVU7QUFBQSxRQUNWLFlBQVk7QUFBQSxNQUNkO0FBQUEsTUFDQSxLQUFLO0FBQUEsTUFDTCxhQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxRQUNSO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFlBQVk7QUFBQSxNQUNaLGtCQUFrQjtBQUFBLE1BQ2xCLGtCQUFrQjtBQUFBLFFBQ2hCLFlBQVk7QUFBQSxRQUNaLFdBQVc7QUFBQSxRQUNYLFVBQVU7QUFBQSxRQUNWLFlBQVk7QUFBQSxNQUNkO0FBQUEsTUFDQSxLQUFLO0FBQUEsTUFDTCxhQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxRQUNSO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFlBQVk7QUFBQSxNQUNaLGtCQUFrQjtBQUFBLE1BQ2xCLGtCQUFrQjtBQUFBLFFBQ2hCLFlBQVk7QUFBQSxRQUNaLFdBQVc7QUFBQSxRQUNYLFVBQVU7QUFBQSxRQUNWLFlBQVk7QUFBQSxNQUNkO0FBQUEsTUFDQSxLQUFLO0FBQUEsTUFDTCxhQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxRQUNSO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFlBQVk7QUFBQSxNQUNaLGtCQUFrQjtBQUFBLE1BQ2xCLGtCQUFrQjtBQUFBLFFBQ2hCLFlBQVk7QUFBQSxRQUNaLFdBQVc7QUFBQSxRQUNYLFVBQVU7QUFBQSxRQUNWLFlBQVk7QUFBQSxNQUNkO0FBQUEsTUFDQSxLQUFLO0FBQUEsTUFDTCxhQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxRQUNSO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFlBQVk7QUFBQSxNQUNaLGtCQUFrQjtBQUFBLE1BQ2xCLGtCQUFrQjtBQUFBLFFBQ2hCLFlBQVk7QUFBQSxRQUNaLFdBQVc7QUFBQSxRQUNYLFVBQVU7QUFBQSxRQUNWLFlBQVk7QUFBQSxNQUNkO0FBQUEsTUFDQSxLQUFLO0FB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
