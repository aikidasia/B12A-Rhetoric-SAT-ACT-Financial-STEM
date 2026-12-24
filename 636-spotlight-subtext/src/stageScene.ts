import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { ZONE_MAP, ZONES } from './playbooks';
import { warmupShaders } from './shaderWarmup';
import type { ActorId, FacingDir, PieceType, PropId, SpotlightId, ZoneId } from './types';

export interface StageEntityState {
  zone: ZoneId;
  facing: FacingDir;
}

export interface StageCallbacks {
  onSelectPiece: (type: PieceType, id: string) => void;
  onClickZone: (zone: ZoneId) => void;
  onHoverZone: (zone: ZoneId | null, screenX: number, screenY: number) => void;
}

const FACING_ANGLES: Record<FacingDir, number> = {
  audience: 0,
  right: Math.PI / 2,
  upstage: Math.PI,
  left: -Math.PI / 2,
};

interface ActorVisual {
  id: ActorId;
  group: THREE.Group;
  ring: THREE.Mesh;
  zone: ZoneId;
  facing: FacingDir;
  targetPos: THREE.Vector3;
  targetYaw: number;
  visibleInBeat: boolean;
  bouncePhase: number;
}

interface PropVisual {
  id: PropId;
  group: THREE.Group;
  ring: THREE.Mesh;
  zone: ZoneId;
  targetPos: THREE.Vector3;
  visibleInBeat: boolean;
}

interface SpotlightVisual {
  id: SpotlightId;
  spotLight: THREE.SpotLight;
  targetObj: THREE.Object3D;
  coneMesh: THREE.Mesh;
  poolMesh: THREE.Mesh;
  housingMesh: THREE.Mesh;
  zone: ZoneId | null;
  rigX: number;
  rigZ: number;
}

export class StageScene {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private callbacks: StageCallbacks;

  private actors = new Map<ActorId, ActorVisual>();
  private props = new Map<PropId, PropVisual>();
  private lights = new Map<SpotlightId, SpotlightVisual>();
  private zoneMeshes = new Map<ZoneId, { pad: THREE.Mesh; ring: THREE.Mesh; hit: THREE.Mesh }>();

  // Subtle glowing focal line connecting dramatic pair
  private focalLineMesh: THREE.Mesh;
  private focalLineMat: THREE.MeshBasicMaterial;
  private focalPair: [ActorId, ActorId] | null = null;
  private focalStyle: 'tension' | 'irony' | 'power' = 'tension';

  // Floating dust motes
  private dustPoints: THREE.Points;

  private selectedPiece: { type: PieceType; id: string } | null = null;
  private hoveredZone: ZoneId | null = null;
  private titleMode = true;
  private elapsed = 0;
  private celebrateTimer = 0;
  private shakeTimer = 0;
  private pointerDownPos = { x: 0, y: 0 };

  private canvas: HTMLCanvasElement;
  private container: HTMLElement;

  constructor(canvas: HTMLCanvasElement, container: HTMLElement, callbacks: StageCallbacks) {
    this.canvas = canvas;
    this.container = container;
    this.callbacks = callbacks;

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#13070b');
    this.scene.fog = new THREE.FogExp2('#13070b', 0.022);

    this.camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.2, 80);
    this.camera.position.set(0, 6.2, 11.0);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.target.set(0, 1.55, 0.0);
    this.controls.minDistance = 6.2;
    this.controls.maxDistance = 17.5;
    this.controls.minPolarAngle = 0.28;
    this.controls.maxPolarAngle = Math.PI * 0.47;
    this.controls.enablePan = false;

    this.setupLighting();
    this.createZoneMarkers();
    const { mesh, mat } = this.createFocalLine();
    this.focalLineMesh = mesh;
    this.focalLineMat = mat;
    this.dustPoints = this.createDustMotes();

    this.resize();
    window.addEventListener('resize', this.resize);
    canvas.addEventListener('pointerdown', this.onPointerDown);
    canvas.addEventListener('pointerup', this.onPointerUp);
    canvas.addEventListener('pointermove', this.onPointerMove);
    canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
  }

  private setupLighting(): void {
    // Warm house ambient + cool backstage hemisphere so silhouettes stay crisp and legible
    const hemi = new THREE.HemisphereLight('#ffe7c2', '#352035', 1.38);
    this.scene.add(hemi);

    // Key theatrical directional fill from house balcony
    const dir = new THREE.DirectionalLight('#ffdfb0', 1.95);
    dir.position.set(4.5, 11.0, 8.5);
    dir.castShadow = true;
    dir.shadow.mapSize.set(1024, 1024);
    dir.shadow.camera.near = 2;
    dir.shadow.camera.far = 28;
    const d = 7.5;
    dir.shadow.camera.left = -d;
    dir.shadow.camera.right = d;
    dir.shadow.camera.top = d;
    dir.shadow.camera.bottom = -d;
    dir.shadow.bias = -0.0005;
    this.scene.add(dir);

    // Pooled interactive spotlights (capped at 2 for mobile PBR shader efficiency; toggled via intensity)
    this.createSpotlightPool('key_light', -1.8, 1.6, '#ffe2a0');
    this.createSpotlightPool('fill_light', 1.8, 1.6, '#ffd2a8');
  }

  private createSpotlightPool(id: SpotlightId, rigX: number, rigZ: number, colorHex: string): void {
    const targetObj = new THREE.Object3D();
    targetObj.position.set(0, 0.5, 0);
    this.scene.add(targetObj);

    const spotLight = new THREE.SpotLight(colorHex, 0, 16, Math.PI / 6.2, 0.52, 1.35);
    spotLight.position.set(rigX, 4.7, rigZ);
    spotLight.target = targetObj;
    spotLight.castShadow = false;
    this.scene.add(spotLight);

    // Brass lamp housing on the overhead rigging bar
    const housingGeo = new THREE.CylinderGeometry(0.14, 0.22, 0.36, 12);
    const housingMat = new THREE.MeshStandardMaterial({
      color: '#d8ae58',
      roughness: 0.35,
      metalness: 0.8,
    });
    const housingMesh = new THREE.Mesh(housingGeo, housingMat);
    housingMesh.position.set(rigX, 4.68, rigZ);
    this.scene.add(housingMesh);

    // Volumetric warm spotlight cone (additive translucent cylinder oriented along +Z for lookAt)
    const coneGeo = new THREE.CylinderGeometry(0.16, 1.18, 1.0, 24, 1, true);
    coneGeo.translate(0, -0.5, 0);
    coneGeo.rotateX(-Math.PI / 2);
    const coneMat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const coneMesh = new THREE.Mesh(coneGeo, coneMat);
    coneMesh.position.set(rigX, 4.62, rigZ);
    coneMesh.raycast = () => {};
    this.scene.add(coneMesh);

    // Glowing floor light pool disc
    const poolGeo = new THREE.CircleGeometry(1.18, 28);
    poolGeo.rotateX(-Math.PI / 2);
    const poolMat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const poolMesh = new THREE.Mesh(poolGeo, poolMat);
    poolMesh.position.set(0, 0.52, 0);
    poolMesh.raycast = () => {};
    this.scene.add(poolMesh);

    this.lights.set(id, {
      id,
      spotLight,
      targetObj,
      coneMesh,
      poolMesh,
      housingMesh,
      zone: null,
      rigX,
      rigZ,
    });
  }

  private makeZoneLabelTexture(text: string): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 64;
    const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.fillStyle = 'rgba(20, 9, 13, 0.62)';
    ctx.beginPath();
    ctx.roundRect(14, 10, 228, 44, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(242, 207, 126, 0.75)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#f8e3b0';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 128, 33);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private createZoneMarkers(): void {
    const padGeo = new THREE.CircleGeometry(0.72, 24);
    padGeo.rotateX(-Math.PI / 2);
    const ringGeo = new THREE.RingGeometry(0.68, 0.78, 28);
    ringGeo.rotateX(-Math.PI / 2);
    const hitGeo = new THREE.CylinderGeometry(0.88, 0.88, 0.14, 16);
    const labelGeo = new THREE.PlaneGeometry(1.18, 0.30);
    labelGeo.rotateX(-Math.PI / 2);

    for (const z of ZONES) {
      const padMat = new THREE.MeshBasicMaterial({
        color: '#d8ae58',
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
      });
      const pad = new THREE.Mesh(padGeo, padMat);
      pad.position.set(z.x, z.y + 0.015, z.z);
      pad.raycast = () => {};
      this.scene.add(pad);

      const ringMat = new THREE.MeshBasicMaterial({
        color: '#f2cf7e',
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.set(z.x, z.y + 0.018, z.z);
      ring.raycast = () => {};
      this.scene.add(ring);

      const labelMat = new THREE.MeshBasicMaterial({
        map: this.makeZoneLabelTexture(z.shortLabel),
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      });
      const labelMesh = new THREE.Mesh(labelGeo, labelMat);
      labelMesh.position.set(z.x, z.y + 0.022, z.z + 0.88);
      labelMesh.raycast = () => {};
      this.scene.add(labelMesh);

      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      const hit = new THREE.Mesh(hitGeo, hitMat);
      hit.position.set(z.x, z.y + 0.06, z.z);
      hit.userData = { kind: 'zone', zoneId: z.id };
      this.scene.add(hit);

      this.zoneMeshes.set(z.id, { pad, ring, hit });
    }
  }

  private createFocalLine(): { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial } {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-1, 1.5, 0),
      new THREE.Vector3(0, 2.4, 0),
      new THREE.Vector3(1, 1.5, 0),
    );
    const geo = new THREE.TubeGeometry(curve, 24, 0.035, 8, false);
    const mat = new THREE.MeshBasicMaterial({
      color: '#ffcf6e',
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.raycast = () => {};
    this.scene.add(mesh);
    return { mesh, mat };
  }

  private createDustMotes(): THREE.Points {
    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 8.6;
      positions[i * 3 + 1] = 0.8 + Math.random() * 3.8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6.2;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: '#ffe8b6',
      size: 0.065,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const pts = new THREE.Points(geo, mat);
    pts.raycast = () => {};
    this.scene.add(pts);
    return pts;
  }

  async loadAssets(): Promise<void> {
    const loader = new GLTFLoader();
    const loadGlb = (url: string): Promise<THREE.Group> =>
      new Promise((resolve, reject) => {
        loader.load(
          url,
          (gltf) => {
            const root = gltf.scene;
            root.traverse((obj) => {
              if (obj instanceof THREE.Mesh) {
                obj.castShadow = true;
                obj.receiveShadow = true;
              }
            });
            resolve(root);
          },
          undefined,
          reject,
        );
      });

    const [stage, lord, lady, confidant, armchair, desk, screen, pillar] = await Promise.all([
      loadGlb('assets/models/stage_base.glb'),
      loadGlb('assets/models/actor_lord.glb'),
      loadGlb('assets/models/actor_lady.glb'),
      loadGlb('assets/models/actor_confidant.glb'),
      loadGlb('assets/models/prop_armchair.glb'),
      loadGlb('assets/models/prop_desk.glb'),
      loadGlb('assets/models/prop_screen.glb'),
      loadGlb('assets/models/prop_pillar.glb'),
    ]);

    // Stage base
    stage.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = obj.name.includes('Prosc') || obj.name.includes('Balc') || obj.name.includes('Curtain');
        obj.receiveShadow = true;
      }
    });
    this.scene.add(stage);

    // Subtle tabletop studio pedestal under the miniature theater
    const tableGeo = new THREE.BoxGeometry(13.6, 0.35, 10.6);
    const tableMat = new THREE.MeshStandardMaterial({ color: '#1b1114', roughness: 0.78, metalness: 0.12 });
    const table = new THREE.Mesh(tableGeo, tableMat);
    table.position.set(0, -0.18, 0);
    table.receiveShadow = true;
    table.raycast = () => {};
    this.scene.add(table);

    this.registerActor('lord', lord);
    this.registerActor('lady', lady);
    this.registerActor('confidant', confidant);

    this.registerProp('armchair', armchair);
    this.registerProp('desk', desk);
    this.registerProp('screen', screen);
    this.registerProp('pillar', pillar);

    // Set up an inviting live showcase pose for the title screen
    this.setActorState('lady', 'downstage_center', 'audience', true);
    this.setActorState('lord', 'upstage_right', 'left', true);
    this.setActorState('confidant', 'shadow_alcove', 'right', true);
    this.setPropState('desk', 'upstage_right', true);
    this.setPropState('screen', 'shadow_alcove', true);
    this.setPropState('armchair', 'downstage_left', true);
    this.setPropState('pillar', 'upstage_left', false);
    this.setSpotlightZone('key_light', 'downstage_center');
    this.setSpotlightZone('fill_light', 'upstage_right');
    this.setFocalPair(['lady', 'lord'], 'tension');

    await warmupShaders({
      renderer: this.renderer,
      scene: this.scene,
      camera: this.camera,
    });
  }

  private registerActor(id: ActorId, model: THREE.Group): void {
    const group = new THREE.Group();
    group.add(model);
    model.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.userData = { kind: 'actor', pieceId: id };
      }
    });

    const ringGeo = new THREE.RingGeometry(0.47, 0.58, 28);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: '#ffe082',
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.y = 0.03;
    ring.raycast = () => {};
    group.add(ring);

    this.scene.add(group);
    const z = ZONE_MAP.downstage_center;
    this.actors.set(id, {
      id,
      group,
      ring,
      zone: 'downstage_center',
      facing: 'audience',
      targetPos: new THREE.Vector3(z.x, z.y, z.z),
      targetYaw: 0,
      visibleInBeat: false,
      bouncePhase: 0,
    });
  }

  private registerProp(id: PropId, model: THREE.Group): void {
    const group = new THREE.Group();
    group.add(model);
    model.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.userData = { kind: 'prop', pieceId: id };
      }
    });

    const ringGeo = new THREE.RingGeometry(0.55, 0.66, 28);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: '#ffe082',
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.y = 0.03;
    ring.raycast = () => {};
    group.add(ring);

    this.scene.add(group);
    const z = ZONE_MAP.upstage_right;
    this.props.set(id, {
      id,
      group,
      ring,
      zone: 'upstage_right',
      targetPos: new THREE.Vector3(z.x, z.y, z.z),
      visibleInBeat: false,
    });
  }

  setTitleMode(active: boolean): void {
    this.titleMode = active;
    if (!active) {
      this.resetCamera();
    }
  }

  resetCamera(): void {
    this.camera.position.set(0, 6.2, 11.0);
    this.controls.target.set(0, 1.55, 0.0);
    this.controls.update();
  }

  setSelectedPiece(piece: { type: PieceType; id: string } | null): void {
    this.selectedPiece = piece;
  }

  setFocalPair(pair: [ActorId, ActorId] | null, style: 'tension' | 'irony' | 'power'): void {
    this.focalPair = pair;
    this.focalStyle = style;
  }

  setActorState(id: ActorId, zone: ZoneId, facing: FacingDir, visible: boolean, snap = false): void {
    const a = this.actors.get(id);
    if (!a) return;
    a.zone = zone;
    a.facing = facing;
    a.visibleInBeat = visible;
    a.group.visible = visible;
    const pos = this.computeSlotPosition(zone, 'actor', id);
    a.targetPos.copy(pos);
    a.targetYaw = FACING_ANGLES[facing];
    if (snap) {
      a.group.position.copy(pos);
      a.group.rotation.y = a.targetYaw;
    }
    this.recomputeZoneOffsets();
  }

  setPropState(id: PropId, zone: ZoneId, visible: boolean, snap = false): void {
    const p = this.props.get(id);
    if (!p) return;
    p.zone = zone;
    p.visibleInBeat = visible;
    p.group.visible = visible;
    const pos = this.computeSlotPosition(zone, 'prop', id);
    p.targetPos.copy(pos);
    if (snap) {
      p.group.position.copy(pos);
    }
    this.recomputeZoneOffsets();
  }

  private computeSlotPosition(zone: ZoneId, kind: 'actor' | 'prop', id: string): THREE.Vector3 {
    const z = ZONE_MAP[zone];
    const base = new THREE.Vector3(z.x, z.y, z.z);
    // Offset prop slightly so an actor and a prop sharing a zone look naturally staged together!
    if (kind === 'prop') {
      if (id === 'screen') {
        // Folding screen stands slightly downstage/inward of the eavesdropper to shield them
        base.x += zone === 'shadow_alcove' ? 0.55 : -0.45;
        base.z += 0.48;
      } else if (id === 'desk') {
        base.z -= 0.48;
      } else if (id === 'pillar') {
        base.x += 0.46;
        base.z += 0.42;
      } else if (id === 'armchair') {
        base.z -= 0.12;
      }
    }
    return base;
  }

  private recomputeZoneOffsets(): void {
    // If multiple actors share a zone, fan them gently apart so they never clip
    for (const z of ZONES) {
      const occupants: ActorVisual[] = [];
      for (const a of this.actors.values()) {
        if (a.visibleInBeat && a.zone === z.id) occupants.push(a);
      }
      occupants.forEach((a, idx) => {
        const offsetX = occupants.length > 1 ? (idx - (occupants.length - 1) / 2) * 0.72 : 0;
        a.targetPos.set(z.x + offsetX, z.y, z.z);
      });
    }
  }

  setSpotlightZone(id: SpotlightId, zone: ZoneId | null): void {
    const l = this.lights.get(id);
    if (!l) return;
    l.zone = zone;
    if (!zone) {
      l.spotLight.intensity = 0;
      (l.coneMesh.material as THREE.MeshBasicMaterial).opacity = 0;
      (l.poolMesh.material as THREE.MeshBasicMaterial).opacity = 0;
      return;
    }

    const z = ZONE_MAP[zone];
    l.targetObj.position.set(z.x, z.y, z.z);
    l.spotLight.intensity = 34;

    // Orient volumetric cone from overhead rig lamp to floor zone
    const start = new THREE.Vector3(l.rigX, 4.62, l.rigZ);
    const end = new THREE.Vector3(z.x, z.y + 0.02, z.z);
    const dist = start.distanceTo(end);
    l.coneMesh.position.copy(start);
    l.coneMesh.lookAt(end);
    l.coneMesh.scale.set(1, 1, dist);
    (l.coneMesh.material as THREE.MeshBasicMaterial).opacity = 0.14;

    l.poolMesh.position.set(z.x, z.y + 0.025, z.z);
    (l.poolMesh.material as THREE.MeshBasicMaterial).opacity = 0.30;

    l.housingMesh.lookAt(end);
    l.housingMesh.rotateX(Math.PI / 2);
  }

  triggerCelebration(): void {
    this.celebrateTimer = 1.4;
  }

  triggerMurmurShake(): void {
    this.shakeTimer = 0.45;
  }

  getFocalLineActive(): boolean {
    if (!this.focalPair) return false;
    const a = this.actors.get(this.focalPair[0]);
    const b = this.actors.get(this.focalPair[1]);
    return Boolean(a?.visibleInBeat && b?.visibleInBeat);
  }

  private updateFocalLine(): void {
    if (!this.focalPair) {
      this.focalLineMat.opacity = 0;
      return;
    }
    const a = this.actors.get(this.focalPair[0]);
    const b = this.actors.get(this.focalPair[1]);
    if (!a || !b || !a.visibleInBeat || !b.visibleInBeat) {
      this.focalLineMat.opacity = 0;
      return;
    }

    const p1 = a.group.position.clone().add(new THREE.Vector3(0, 1.35, 0));
    const p2 = b.group.position.clone().add(new THREE.Vector3(0, 1.35, 0));
    const mid = p1.clone().add(p2).multiplyScalar(0.5);
    mid.y += 0.85 + Math.sin(this.elapsed * 2.4) * 0.08;

    const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
    const nextGeo = new THREE.TubeGeometry(curve, 22, 0.028, 6, false);
    this.focalLineMesh.geometry.dispose();
    this.focalLineMesh.geometry = nextGeo;

    const col =
      this.focalStyle === 'irony'
        ? '#b58cff'
        : this.focalStyle === 'power'
          ? '#ff9d5c'
          : '#ffda78';
    this.focalLineMat.color.set(col);
    this.focalLineMat.opacity = 0.36 + 0.16 * Math.sin(this.elapsed * 3.2);
  }

  update(dt: number): void {
    this.elapsed += dt;

    if (this.titleMode) {
      const angle = this.elapsed * 0.18;
      this.camera.position.set(Math.sin(angle) * 10.6, 6.8 + Math.sin(angle * 0.7) * 0.4, Math.cos(angle) * 10.6);
      this.camera.lookAt(0, 1.5, 0);
    } else {
      if (this.shakeTimer > 0) {
        this.shakeTimer = Math.max(0, this.shakeTimer - dt);
        const mag = this.shakeTimer * 0.16;
        this.controls.target.x = Math.sin(this.elapsed * 42) * mag;
      } else {
        this.controls.target.x = THREE.MathUtils.lerp(this.controls.target.x, 0, Math.min(1, dt * 8));
      }
      this.controls.update();
    }

    // Smoothly lerp actors and props to target slots
    const lerpT = Math.min(1, dt * 10);
    for (const a of this.actors.values()) {
      a.group.position.x = THREE.MathUtils.lerp(a.group.position.x, a.targetPos.x, lerpT);
      a.group.position.z = THREE.MathUtils.lerp(a.group.position.z, a.targetPos.z, lerpT);

      let bounceY = 0;
      if (this.celebrateTimer > 0) {
        bounceY = Math.abs(Math.sin(this.elapsed * 9.5 + a.id.length)) * 0.24 * Math.min(1, this.celebrateTimer);
      }
      a.group.position.y = THREE.MathUtils.lerp(a.group.position.y, a.targetPos.y + bounceY, lerpT);

      // Shortest-angle yaw lerp
      let diff = a.targetYaw - a.group.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      a.group.rotation.y += diff * Math.min(1, dt * 12);

      const isSel = this.selectedPiece?.type === 'actor' && this.selectedPiece.id === a.id;
      (a.ring.material as THREE.MeshBasicMaterial).opacity = isSel ? 0.75 + 0.2 * Math.sin(this.elapsed * 6) : 0.0;
    }

    for (const p of this.props.values()) {
      p.group.position.lerp(p.targetPos, lerpT);
      const isSel = this.selectedPiece?.type === 'prop' && this.selectedPiece.id === p.id;
      (p.ring.material as THREE.MeshBasicMaterial).opacity = isSel ? 0.75 + 0.2 * Math.sin(this.elapsed * 6) : 0.0;
    }

    if (this.celebrateTimer > 0) {
      this.celebrateTimer = Math.max(0, this.celebrateTimer - dt);
    }

    // Highlight floor blocking zones when a piece is selected or hovered
    const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 4.2);
    for (const [zoneId, meshes] of this.zoneMeshes) {
      const isHover = this.hoveredZone === zoneId;
      const padMat = meshes.pad.material as THREE.MeshBasicMaterial;
      const ringMat = meshes.ring.material as THREE.MeshBasicMaterial;
      if (isHover) {
        padMat.opacity = 0.36;
        ringMat.opacity = 0.98;
      } else if (this.selectedPiece && !this.titleMode) {
        padMat.opacity = 0.14 + pulse * 0.09;
        ringMat.opacity = 0.62 + pulse * 0.22;
      } else {
        padMat.opacity = 0.08;
        ringMat.opacity = 0.32;
      }
    }

    // Gentle dust mote drift
    const posAttr = this.dustPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < posAttr.count; i++) {
      let y = posAttr.getY(i) + dt * 0.08;
      if (y > 4.6) y = 0.75;
      posAttr.setY(i, y);
    }
    posAttr.needsUpdate = true;

    this.updateFocalLine();
  }

  render(): void {
    this.renderer.render(this.scene, this.camera);
  }

  resize = (): void => {
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  };

  private updatePointer(e: PointerEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private onPointerDown = (e: PointerEvent): void => {
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
  };

  private onPointerUp = (e: PointerEvent): void => {
    if (this.titleMode) return;
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    // Ignore orbit drags
    if (dx * dx + dy * dy > 36) return;

    this.updatePointer(e);
    this.raycaster.setFromCamera(this.pointer, this.camera);

    // 1. Check direct click on an actor or prop first (unless user is placing a spotlight onto a zone)
    if (this.selectedPiece?.type !== 'spotlight') {
      const pieceTargets: THREE.Object3D[] = [];
      for (const a of this.actors.values()) if (a.visibleInBeat) pieceTargets.push(a.group);
      for (const p of this.props.values()) if (p.visibleInBeat) pieceTargets.push(p.group);

      const pieceHits = this.raycaster.intersectObjects(pieceTargets, true);
      if (pieceHits.length > 0) {
        const ud = pieceHits[0].object.userData;
        if (ud?.kind === 'actor' || ud?.kind === 'prop') {
          // If clicking a DIFFERENT piece, select it; if clicking the same piece's zone, fall through
          if (!this.selectedPiece || this.selectedPiece.id !== ud.pieceId) {
            this.callbacks.onSelectPiece(ud.kind, ud.pieceId);
            return;
          }
        }
      }
    }

    // 2. Check blocking zones on floor/balcony
    const zoneHits = this.raycaster.intersectObjects(
      Array.from(this.zoneMeshes.values()).map((z) => z.hit),
      false,
    );
    if (zoneHits.length > 0) {
      const zoneId = zoneHits[0].object.userData?.zoneId as ZoneId | undefined;
      if (zoneId) {
        this.callbacks.onClickZone(zoneId);
      }
    }
  };

  private onPointerMove = (e: PointerEvent): void => {
    if (this.titleMode) return;
    this.updatePointer(e);
    this.raycaster.setFromCamera(this.pointer, this.camera);

    const zoneHits = this.raycaster.intersectObjects(
      Array.from(this.zoneMeshes.values()).map((z) => z.hit),
      false,
    );
    if (zoneHits.length > 0) {
      const zoneId = zoneHits[0].object.userData?.zoneId as ZoneId;
      this.hoveredZone = zoneId;
      const rect = this.canvas.getBoundingClientRect();
      this.callbacks.onHoverZone(zoneId, e.clientX - rect.left, e.clientY - rect.top);
    } else if (this.hoveredZone !== null) {
      this.hoveredZone = null;
      this.callbacks.onHoverZone(null, 0, 0);
    }
  };
}
