import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  CREW_DEFS,
  CrewId,
  EVAC_SPAWNS,
  GamePhase,
  GraphicsSettings,
  ITEM_DEFS,
  ItemId,
  LOCATION_DEFS,
  LocationType,
} from '../data/gameData';
import { ProceduralAudio } from './audio';
import { HandheldMood, HandheldOffset, LENS_FOV, sampleHandheld } from './cinematic';
import {
  buildCrewModel,
  buildFamilyVan,
  buildFungalCreature,
  buildItemModel,
  buildSporeSacCluster,
  buildTropicalTree,
  VanBuildResult,
} from './models';
import { GameState, getLivingCrewIds, getSporeStage } from './state';
import { createTextureLibrary, TextureLibrary } from './textures';

export interface AABB {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface InteractableObj {
  id: string;
  kind: 'item' | 'crew' | 'van_trunk' | 'van_driver' | 'synergy' | 'return_van';
  itemId?: ItemId;
  crewId?: CrewId;
  synergyType?: 'plank_door' | 'cellar_hole' | 'pos_survivor' | 'river_draw';
  mesh: THREE.Object3D;
  radius: number;
  used?: boolean;
  origY?: number;
}

export interface ScenePrompt {
  id: string;
  kind: InteractableObj['kind'];
  itemId?: ItemId;
  crewId?: CrewId;
  synergyType?: InteractableObj['synergyType'];
}

export interface CarriedState {
  crewId: CrewId | null;
  items: ItemId[]; // max 2 small OR 1 large
}

export interface TelemetryData {
  fps: number;
  frameMs: number;
  drawCalls: number;
  triangles: number;
  particles: number;
  isSoftwareGl: boolean;
}

export interface SceneCallbacks {
  onPromptChange: (prompt: ScenePrompt | null) => void;
  onCarriedChange: (carried: CarriedState) => void;
  onLoadItemToVan: (itemId: ItemId) => boolean;
  onLoadCrewToVan: (crewId: CrewId) => void;
  onEvacDepart: () => void;
  onExploreLoot: (itemId: ItemId) => boolean;
  onExploreSynergy: (synergyType: 'plank_door' | 'cellar_hole' | 'pos_survivor' | 'river_draw') => void;
  onExploreReturn: () => void;
  onExploreHazard: (kind: 'spore' | 'creature', amount: number) => void;
  onPetWarning: (kind: 'spore' | 'creature' | null) => void;
  onTelemetry: (data: TelemetryData) => void;
  onExploreStats: (noise: number, battery: number, crouched: boolean, lightOn: boolean) => void;
}

// Pre-allocated scratch math helpers (zero GC in render loop)
const _fwd = new THREE.Vector3();
const _right = new THREE.Vector3();
const _move = new THREE.Vector3();
const _tmpPos = new THREE.Vector3();
const _handheld: HandheldOffset = { px: 0, py: 0, rx: 0, ry: 0, rz: 0 };

function detectSoftwareGl(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export class GameScene3D {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private tex: TextureLibrary;
  private audio: ProceduralAudio;
  private cb: SceneCallbacks;
  private isSoftwareGl: boolean;

  private activeGroup: THREE.Group;
  private envLight: THREE.HemisphereLight;
  private keyLight: THREE.DirectionalLight;
  private flashlight: THREE.SpotLight;
  private flashlightTarget: THREE.Object3D;
  private handsGroup: THREE.Group;
  private heldPreview: THREE.Group;

  // Particle ring buffers (spores + rain)
  private sporePoints: THREE.Points | null = null;
  private rainPoints: THREE.Points | null = null;

  // Dynamic phase objects
  private vanBuild: VanBuildResult | null = null;
  private roadScrollGroup: THREE.Group | null = null;
  private colliders: AABB[] = [];
  private interactables: InteractableObj[] = [];
  private sporeSacs: Array<{ mesh: THREE.Group; pos: THREE.Vector3; cooldown: number }> = [];
  private creatures: Array<{ mesh: THREE.Group; basePos: THREE.Vector3; patrolPhase: number; alert: number; hitCd: number }> = [];
  private nightShadow: THREE.Group | null = null;

  // Runtime state
  private phase: GamePhase = 'title';
  private paused = false;
  private settings: GraphicsSettings;
  private stateSnapshot: GameState | null = null;
  private elapsed = 0;
  private trauma = 0;
  private frameId = 0;
  private disposed = false;
  private lastTime = 0;
  private introStep = 0;
  private stepDist = 0;
  private lastTelemetryTime = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;
  private petWarnCooldown = 0;
  private exploreStatsTimer = 0;
  private currentPromptId = '';

  // Player FP rig
  private playerX = 0;
  private playerY = 1.62;
  private playerZ = 4.2;
  private yaw = 0;
  private pitch = 0;
  private crouched = false;
  private lightOn = true;
  private battery = 100;
  private noise = 0;
  private carried: CarriedState = { crewId: null, items: [] };

  // Input state
  private keys = new Set<string>();
  private dragActive = false;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private touchMoveX = 0;
  private touchMoveY = 0;
  private touchLookDX = 0;
  private touchLookDY = 0;
  private runningEvacUrgent = false;

  // Bound event listeners
  private onResizeBound: () => void;
  private onKeyDownBound: (e: KeyboardEvent) => void;
  private onKeyUpBound: (e: KeyboardEvent) => void;
  private onBlurBound: () => void;
  private onPointerDownBound: (e: PointerEvent) => void;
  private onPointerMoveBound: (e: PointerEvent) => void;
  private onPointerUpBound: () => void;
  private onContextLostBound: (e: Event) => void;

  constructor(
    container: HTMLElement,
    initialSettings: GraphicsSettings,
    audio: ProceduralAudio,
    callbacks: SceneCallbacks,
  ) {
    this.container = container;
    this.settings = { ...initialSettings };
    this.audio = audio;
    this.cb = callbacks;
    this.isSoftwareGl = detectSoftwareGl();

    this.renderer = new THREE.WebGLRenderer({
      antialias: false, // crisp retro pixel-art aesthetic + huge perf win
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = this.settings.exposure;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl && this.settings.preset !== 'low';
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(this.renderer.domElement);
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x1b221d);
    this.scene.fog = new THREE.FogExp2(0x1b221d, 0.052);

    // Zero-dependency procedural environment map for realistic PBR reflections
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(this.settings.fov, 16 / 9, 0.1, 140);
    this.scene.add(this.camera);

    // Warm/cool contrast lighting rig (<= 1 shadow caster)
    this.envLight = new THREE.HemisphereLight(0x889993, 0x2c2820, 0.95);
    this.scene.add(this.envLight);

    this.keyLight = new THREE.DirectionalLight(0xf0c992, 1.35);
    this.keyLight.position.set(12, 18, 10);
    this.keyLight.castShadow = !this.isSoftwareGl && this.settings.preset !== 'low';
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 2;
    this.keyLight.shadow.camera.far = 48;
    const sd = 18;
    this.keyLight.shadow.camera.left = -sd;
    this.keyLight.shadow.camera.right = sd;
    this.keyLight.shadow.camera.top = sd;
    this.keyLight.shadow.camera.bottom = -sd;
    this.keyLight.shadow.bias = -0.0005;
    this.scene.add(this.keyLight);

    // Player flashlight attached to camera
    this.flashlight = new THREE.SpotLight(0xffe1a3, 3.2, 22, Math.PI * 0.24, 0.55, 1.15);
    this.flashlight.position.set(0.18, -0.14, 0);
    this.flashlightTarget = new THREE.Object3D();
    this.flashlightTarget.position.set(0, -0.08, -6);
    this.camera.add(this.flashlight);
    this.camera.add(this.flashlightTarget);
    this.flashlight.target = this.flashlightTarget;

    this.tex = createTextureLibrary();
    this.activeGroup = new THREE.Group();
    this.scene.add(this.activeGroup);

    // First-person swaying hands rig (natural low carry with mini torch)
    this.handsGroup = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xbf916d, roughness: 0.85 });
    const sleeveMat = new THREE.MeshStandardMaterial({ color: 0x4b5548, roughness: 0.92 });
    const handR = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.085, 0.24), skinMat);
    handR.position.set(0.32, -0.34, -0.44);
    handR.rotation.x = 0.14;
    const sleeveR = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.11, 0.2), sleeveMat);
    sleeveR.position.set(0.35, -0.37, -0.26);
    const handL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.085, 0.22), skinMat);
    handL.position.set(-0.33, -0.36, -0.42);
    handL.rotation.x = 0.12;
    this.handsGroup.add(handR, sleeveR, handL);
    this.heldPreview = new THREE.Group();
    this.heldPreview.position.set(0.26, -0.26, -0.56);
    this.handsGroup.add(this.heldPreview);
    this.handsGroup.visible = false;
    this.camera.add(this.handsGroup);

    this.applySettings(this.settings);
    this.rebuildParticles();

    // Events
    this.onResizeBound = () => this.resize();
    this.onKeyDownBound = (e) => this.handleKeyDown(e);
    this.onKeyUpBound = (e) => this.keys.delete(e.code);
    this.onBlurBound = () => this.keys.clear();
    this.onPointerDownBound = (e) => this.handlePointerDown(e);
    this.onPointerMoveBound = (e) => this.handlePointerMove(e);
    this.onPointerUpBound = () => { this.dragActive = false; };
    this.onContextLostBound = (e) => e.preventDefault();

    window.addEventListener('resize', this.onResizeBound);
    window.addEventListener('keydown', this.onKeyDownBound);
    window.addEventListener('keyup', this.onKeyUpBound);
    window.addEventListener('blur', this.onBlurBound);
    this.renderer.domElement.addEventListener('pointerdown', this.onPointerDownBound);
    window.addEventListener('pointermove', this.onPointerMoveBound);
    window.addEventListener('pointerup', this.onPointerUpBound);
    this.renderer.domElement.addEventListener('webglcontextlost', this.onContextLostBound);

    this.resize();
    this.buildTitleScene();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.lastTime = performance.now();
    this.loop();
  }

  private resize(): void {
    const w = Math.max(1, this.container.clientWidth || window.innerWidth);
    const h = Math.max(1, this.container.clientHeight || window.innerHeight);
    const scale = this.isSoftwareGl ? Math.min(0.6, this.settings.resolutionScale) : this.settings.resolutionScale;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
    this.renderer.setSize(Math.max(160, Math.floor(w * scale)), Math.max(120, Math.floor(h * scale)), false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  applySettings(next: GraphicsSettings): void {
    this.settings = { ...next };
    this.renderer.toneMappingExposure = next.exposure;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl && next.preset !== 'low';
    this.keyLight.castShadow = this.renderer.shadowMap.enabled;
    this.resize();
    this.rebuildParticles();
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
    if (paused) {
      this.keys.clear();
      this.dragActive = false;
      if (document.pointerLockElement === this.renderer.domElement) {
        document.exitPointerLock?.();
      }
    }
  }

  setIntroStep(step: number): void {
    this.introStep = step;
  }

  setEvacUrgent(urgent: boolean): void {
    this.runningEvacUrgent = urgent;
  }

  setTouchInput(mx: number, my: number): void {
    this.touchMoveX = mx;
    this.touchMoveY = my;
  }

  addTouchLook(dx: number, dy: number): void {
    this.touchLookDX += dx;
    this.touchLookDY += dy;
  }

  toggleCrouch(): void {
    if (this.phase !== 'evac' && this.phase !== 'explore') return;
    this.crouched = !this.crouched;
    this.audio.playClick();
  }

  toggleFlashlight(): void {
    if (this.phase !== 'evac' && this.phase !== 'explore') return;
    this.lightOn = !this.lightOn;
    this.audio.playClick();
  }

  syncState(state: GameState): void {
    const prevPhase = this.phase;
    const prevLoc = this.stateSnapshot?.currentLocation;
    this.stateSnapshot = state;
    this.phase = state.phase;

    if (prevPhase !== state.phase || (state.phase === 'explore' && prevLoc !== state.currentLocation)) {
      this.carried = { crewId: null, items: [] };
      this.cb.onCarriedChange(this.carried);
      this.updateHeldPreview();
      this.currentPromptId = '';
      this.cb.onPromptChange(null);
      this.crouched = false;
      this.noise = 0;

      if (state.phase === 'title' || state.phase === 'intro') {
        this.buildTitleScene();
      } else if (state.phase === 'evac') {
        this.buildEvacScene();
      } else if (state.phase === 'cabin') {
        this.buildCabinScene(state);
      } else if (state.phase === 'drive') {
        this.buildDriveScene(state);
      } else if (state.phase === 'trunk') {
        this.buildTrunkScene(state);
      } else if (state.phase === 'explore') {
        this.buildExploreScene(state, state.currentLocation ?? 'warung');
      } else if (state.phase === 'night') {
        this.buildNightScene(state);
      } else if (state.phase === 'chronicle') {
        this.buildChronicleScene(state);
      }
    } else if (state.phase === 'cabin' && this.vanBuild) {
      this.applyVanDegeneration(state);
    }
  }

  private clearActiveGroup(): void {
    this.activeGroup.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        m.geometry.dispose();
        if (Array.isArray(m.material)) {
          m.material.forEach((mat) => mat.dispose());
        } else {
          m.material.dispose();
        }
      }
    });
    this.activeGroup.clear();
    this.vanBuild = null;
    this.roadScrollGroup = null;
    this.nightShadow = null;
    this.colliders = [];
    this.interactables = [];
    this.sporeSacs = [];
    this.creatures = [];
  }

  private rebuildParticles(): void {
    if (this.sporePoints) {
      this.scene.remove(this.sporePoints);
      this.sporePoints.geometry.dispose();
      (this.sporePoints.material as THREE.Material).dispose();
    }
    if (this.rainPoints) {
      this.scene.remove(this.rainPoints);
      this.rainPoints.geometry.dispose();
      (this.rainPoints.material as THREE.Material).dispose();
    }

    const sporeCount = this.settings.sporeDensity === 'high' ? 160 : 65;
    const spPos = new Float32Array(sporeCount * 3);
    for (let i = 0; i < sporeCount; i++) {
      spPos[i * 3] = (Math.random() - 0.5) * 32;
      spPos[i * 3 + 1] = Math.random() * 6 + 0.2;
      spPos[i * 3 + 2] = (Math.random() - 0.5) * 32;
    }
    const spGeo = new THREE.BufferGeometry();
    spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
    const spMat = new THREE.PointsMaterial({
      color: 0xc9b48a,
      size: 0.085,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
    });
    this.sporePoints = new THREE.Points(spGeo, spMat);
    this.scene.add(this.sporePoints);

    const rainCount = this.settings.sporeDensity === 'high' ? 220 : 90;
    const rPos = new Float32Array(rainCount * 3);
    for (let i = 0; i < rainCount; i++) {
      rPos[i * 3] = (Math.random() - 0.5) * 28;
      rPos[i * 3 + 1] = Math.random() * 10;
      rPos[i * 3 + 2] = (Math.random() - 0.5) * 28;
    }
    const rGeo = new THREE.BufferGeometry();
    rGeo.setAttribute('position', new THREE.BufferAttribute(rPos, 3));
    const rMat = new THREE.PointsMaterial({
      color: 0xaab8b2,
      size: 0.05,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    this.rainPoints = new THREE.Points(rGeo, rMat);
    this.scene.add(this.rainPoints);
  }

  private addOutdoorForestPerimeter(radius = 18, count = 24): void {
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + Math.sin(i * 1.9) * 0.2;
      const dist = radius + (i % 3) * 2.5;
      const tree = buildTropicalTree(this.tex, 0.85 + (i % 4) * 0.14);
      tree.position.set(Math.cos(ang) * dist, 0, Math.sin(ang) * dist);
      tree.rotation.y = i * 1.1;
      this.activeGroup.add(tree);
    }
  }

  private buildKampungHouse(): void {
    const floorMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: this.tex.floorTile, roughness: 0.88 });
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: this.tex.dampWall, roughness: 0.92 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: this.tex.rustTin, roughness: 0.65, metalness: 0.35 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: this.tex.wood, roughness: 0.9 });

    // House floor (interior x:-5..5, z:-7..1.5, plus porch z:1.5..3.5)
    const floor = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.18, 10.6), floorMat);
    floor.position.set(0, -0.02, -1.8);
    floor.receiveShadow = true;
    this.activeGroup.add(floor);

    const addWall = (x: number, y: number, z: number, w: number, h: number, d: number, collide = true) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      this.activeGroup.add(m);
      if (collide) {
        this.colliders.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
      }
    };

    // Outer walls with wide front doorway (x: -1.1 .. 1.1 open!)
    addWall(0, 1.5, -7, 10.2, 3.0, 0.3); // back wall
    addWall(-5, 1.5, -2.75, 0.3, 3.0, 8.8); // left wall
    addWall(5, 1.5, -2.75, 0.3, 3.0, 8.8); // right wall
    addWall(-3.1, 1.5, 1.5, 3.8, 3.0, 0.3); // front left
    addWall(3.1, 1.5, 1.5, 3.8, 3.0, 0.3); // front right
    addWall(0, 2.55, 1.5, 2.6, 0.9, 0.32, false); // doorway lintel

    // Interior divider walls with wide doorways (>= 2m)
    addWall(-1.8, 1.5, -3.2, 2.8, 3.0, 0.24);
    addWall(2.6, 1.5, -3.2, 3.6, 3.0, 0.24);
    addWall(1.4, 1.5, -5.2, 0.24, 3.0, 2.4);

    // Porch pillars
    [-4.6, -1.6, 1.6, 4.6].forEach((px) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.9, 0.22), woodMat);
      p.position.set(px, 1.45, 3.2);
      this.activeGroup.add(p);
    });

    // Corrugated tin sloped roof
    const roof = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.2, 11.8), roofMat);
    roof.position.set(0, 3.25, -1.7);
    roof.rotation.x = 0.08;
    this.activeGroup.add(roof);

    // Furniture props: TV stand, sofa, kitchen counter, beds
    const tvStand = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.52, 0.55), woodMat);
    tvStand.position.set(0.4, 0.26, -1.8);
    this.activeGroup.add(tvStand);
    const tv = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.55, 0.45), new THREE.MeshStandardMaterial({ color: 0x202221, roughness: 0.45 }));
    tv.position.set(0.4, 0.78, -1.8);
    this.activeGroup.add(tv);

    const sofa = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.55, 0.75), new THREE.MeshStandardMaterial({ color: 0x5c4239, roughness: 0.92 }));
    sofa.position.set(-1.1, 0.28, 0.2);
    this.activeGroup.add(sofa);

    const kitchenCounter = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.78, 0.75), woodMat);
    kitchenCounter.position.set(-3.1, 0.39, -5.8);
    this.activeGroup.add(kitchenCounter);

    const bed1 = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.5, 2.1), new THREE.MeshStandardMaterial({ color: 0x5a6b6e, roughness: 0.95 }));
    bed1.position.set(3.4, 0.25, -5.4);
    this.activeGroup.add(bed1);

    // Warm porch bulb & interior kitchen bulb
    const porchLight = new THREE.PointLight(0xffb45c, 4.5, 11, 1.5);
    porchLight.position.set(0, 2.6, 2.5);
    this.activeGroup.add(porchLight);
    const innerLight = new THREE.PointLight(0xe6ad67, 3.6, 12, 1.5);
    innerLight.position.set(-1.5, 2.5, -2.5);
    this.activeGroup.add(innerLight);
  }

  private applyVanDegeneration(state: GameState): void {
    if (!this.vanBuild) return;
    this.vanBuild.photoMemento.visible = state.van.hasPhotoMemento;
    const count = Math.floor(state.van.overgrowth * this.vanBuild.mossParts.length);
    this.vanBuild.mossParts.forEach((m, idx) => {
      m.visible = idx < count;
    });
  }

  private buildTitleScene(): void {
    this.clearActiveGroup();
    this.scene.background = new THREE.Color(0x1b231e);
    this.scene.fog = new THREE.FogExp2(0x1b231e, 0.055);
    this.envLight.intensity = 0.85;
    this.keyLight.intensity = 1.25;
    this.handsGroup.visible = false;
    this.flashlight.visible = false;

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(80, 80),
      new THREE.MeshStandardMaterial({ color: 0xffffff, map: this.tex.wetEarth, roughness: 0.95 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.activeGroup.add(ground);

    this.buildKampungHouse();

    this.vanBuild = buildFamilyVan(this.tex, true);
    this.vanBuild.group.position.set(1.8, 0, 8.2);
    this.vanBuild.group.rotation.y = 0.48;
    this.activeGroup.add(this.vanBuild.group);

    // Headlight volumetric beam cones (fake soft alpha cones, super cheap!)
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xffd78c,
      transparent: true,
      opacity: 0.085,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    [-0.68, 0.68].forEach((bx) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(1.5, 7.5, 10, 1, true), beamMat);
      cone.position.set(bx, 0.85, -5.9);
      cone.rotation.x = -Math.PI / 2;
      this.vanBuild!.group.add(cone);
    });

    // Warm spot projecting onto yard
    const hLight = new THREE.PointLight(0xffbe66, 6.0, 14, 1.5);
    hLight.position.set(0, 1.1, -4.4);
    this.vanBuild.group.add(hLight);

    // Cluster of eerie spore sacs near garden edge
    const sac1 = buildSporeSacCluster(this.tex);
    sac1.position.set(-4.8, 0, 6.2);
    this.activeGroup.add(sac1);
    const sac2 = buildSporeSacCluster(this.tex);
    sac2.position.set(5.4, 0, 5.2);
    sac2.scale.setScalar(0.85);
    this.activeGroup.add(sac2);

    this.addOutdoorForestPerimeter(17, 26);
    this.camera.fov = LENS_FOV[24];
    this.camera.updateProjectionMatrix();
  }

  private buildEvacScene(): void {
    this.clearActiveGroup();
    this.scene.background = new THREE.Color(0x202721);
    this.scene.fog = new THREE.FogExp2(0x202721, 0.045);
    this.envLight.intensity = 1.05;
    this.keyLight.intensity = 1.35;
    this.handsGroup.visible = true;
    this.flashlight.visible = true;

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(80, 80),
      new THREE.MeshStandardMaterial({ color: 0xffffff, map: this.tex.wetEarth, roughness: 0.95 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.activeGroup.add(ground);

    this.buildKampungHouse();

    // Open van parked right outside front porch!
    this.vanBuild = buildFamilyVan(this.tex, true);
    this.vanBuild.group.position.set(0, 0, 8.6);
    this.vanBuild.group.rotation.y = Math.PI; // Rear open trunk faces house (z = 6.5)
    this.activeGroup.add(this.vanBuild.group);
    this.colliders.push({ minX: -1.1, maxX: 1.1, minZ: 6.9, maxZ: 10.6 });

    // Glowing yellow drop zone at rear tailgate
    const zoneRing = new THREE.Mesh(
      new THREE.RingGeometry(0.9, 1.18, 20),
      new THREE.MeshBasicMaterial({ color: 0xe6a84c, transparent: true, opacity: 0.72, side: THREE.DoubleSide }),
    );
    zoneRing.rotation.x = -Math.PI / 2;
    zoneRing.position.set(0, 0.04, 5.9);
    this.activeGroup.add(zoneRing);
    this.interactables.push({
      id: 'van_trunk',
      kind: 'van_trunk',
      mesh: zoneRing,
      radius: 2.35,
    });

    // Driver door depart interactable
    const doorMarker = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.65, 0.28),
      new THREE.MeshBasicMaterial({ color: 0x67a372, transparent: true, opacity: 0.8 }),
    );
    doorMarker.position.set(-1.35, 1.1, 9.2);
    this.activeGroup.add(doorMarker);
    this.interactables.push({
      id: 'van_driver',
      kind: 'van_driver',
      mesh: doorMarker,
      radius: 2.2,
    });

    // Spawn family & local items
    EVAC_SPAWNS.forEach((sp) => {
      if (sp.kind === 'crew' && sp.crewId) {
        const m = buildCrewModel(sp.crewId, this.tex);
        m.position.set(...sp.pos);
        this.activeGroup.add(m);
        this.interactables.push({
          id: sp.id,
          kind: 'crew',
          crewId: sp.crewId,
          mesh: m,
          radius: 1.65,
          origY: sp.pos[1],
        });
      } else if (sp.kind === 'item' && sp.itemId) {
        const m = buildItemModel(sp.itemId, this.tex);
        m.position.set(...sp.pos);
        this.activeGroup.add(m);
        this.interactables.push({
          id: sp.id,
          kind: 'item',
          itemId: sp.itemId,
          mesh: m,
          radius: 1.55,
          origY: sp.pos[1],
        });
      }
    });

    this.addOutdoorForestPerimeter(17, 22);

    // Spawn player in open living room doorway facing the porch/yard & van OR family
    this.playerX = 0;
    this.playerZ = 3.9;
    this.playerY = 1.62;
    this.yaw = 0; // looking toward -Z (house interior, family, supplies)
    this.pitch = -0.05;
    this.camera.fov = this.settings.fov;
    this.camera.updateProjectionMatrix();
  }

  private buildCabinScene(state: GameState): void {
    this.clearActiveGroup();
    this.scene.background = new THREE.Color(0x161b18);
    this.scene.fog = new THREE.FogExp2(0x161b18, 0.09);
    this.handsGroup.visible = false;
    this.flashlight.visible = false;

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 60),
      new THREE.MeshStandardMaterial({ color: 0xffffff, map: this.tex.wetEarth, roughness: 0.95 }),
    );
    ground.rotation.x = -Math.PI / 2;
    this.activeGroup.add(ground);

    this.vanBuild = buildFamilyVan(this.tex, false);
    this.activeGroup.add(this.vanBuild.group);
    this.applyVanDegeneration(state);

    // Warm cabin dome light
    const dome = new THREE.PointLight(0xffb86b, 4.8, 7, 1.4);
    dome.position.set(0, 1.88, -0.2);
    this.vanBuild.group.add(dome);

    // Seat living crew members visibly inside the van
    const seatCoords: Record<CrewId, [number, number, number, number]> = {
      father: [0.44, 0.56, -0.45, Math.PI],
      mother: [-0.44, 0.56, -0.45, Math.PI],
      teen: [-0.48, 0.56, 0.55, Math.PI],
      child: [0.02, 0.56, 0.55, Math.PI],
      elder: [0.48, 0.56, 0.55, Math.PI],
      pet: [0.0, 0.65, -0.2, Math.PI],
    };
    getLivingCrewIds(state).forEach((id) => {
      if (id === 'father') return;
      const c = state.crew[id];
      const model = buildCrewModel(id, this.tex, { seated: true, sporeStage: getSporeStage(c.spore) });
      const [sx, sy, sz, rot] = seatCoords[id];
      model.position.set(sx, sy, sz);
      model.rotation.y = rot;
      this.vanBuild!.group.add(model);
    });

    this.addOutdoorForestPerimeter(14, 18);
    this.camera.fov = 52;
    this.camera.updateProjectionMatrix();
  }

  private buildDriveScene(state: GameState): void {
    this.clearActiveGroup();
    const isDry = state.season === 'dry';
    const fogCol = isDry ? 0x3b362b : 0x1e2621;
    this.scene.background = new THREE.Color(fogCol);
    this.scene.fog = new THREE.FogExp2(fogCol, isDry ? 0.036 : 0.052);
    this.handsGroup.visible = false;
    this.flashlight.visible = false;

    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(7.5, 110),
      new THREE.MeshStandardMaterial({ color: 0xffffff, map: this.tex.asphalt, roughness: 0.9 }),
    );
    road.rotation.x = -Math.PI / 2;
    this.activeGroup.add(road);

    const earth = new THREE.Mesh(
      new THREE.PlaneGeometry(80, 110),
      new THREE.MeshStandardMaterial({ color: 0xffffff, map: this.tex.wetEarth, roughness: 0.96 }),
    );
    earth.rotation.x = -Math.PI / 2;
    earth.position.y = -0.05;
    this.activeGroup.add(earth);

    this.vanBuild = buildFamilyVan(this.tex, false);
    this.vanBuild.group.position.set(-0.4, 0, 0);
    this.activeGroup.add(this.vanBuild.group);
    this.applyVanDegeneration(state);

    // Subtle headlight glow ahead of the moving van
    const roadGlow = new THREE.PointLight(0xffcb78, 5.2, 16, 1.5);
    roadGlow.position.set(0, 1.0, -4.4);
    this.vanBuild.group.add(roadGlow);

    // Moving roadside trees & poles
    this.roadScrollGroup = new THREE.Group();
    for (let i = 0; i < 18; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const tree = buildTropicalTree(this.tex, 0.9 + (i % 3) * 0.2);
      tree.position.set(side * (6.2 + (i % 3) * 1.6), 0, -45 + i * 5.2);
      this.roadScrollGroup.add(tree);
    }
    this.activeGroup.add(this.roadScrollGroup);

    this.camera.fov = LENS_FOV[24];
    this.camera.updateProjectionMatrix();
  }

  private buildTrunkScene(state: GameState): void {
    this.clearActiveGroup();
    this.scene.background = new THREE.Color(0x1b211d);
    this.scene.fog = new THREE.FogExp2(0x1b211d, 0.075);
    this.handsGroup.visible = false;
    this.flashlight.visible = false;

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(50, 50),
      new THREE.MeshStandardMaterial({ color: 0xffffff, map: this.tex.wetEarth, roughness: 0.95 }),
    );
    ground.rotation.x = -Math.PI / 2;
    this.activeGroup.add(ground);

    this.vanBuild = buildFamilyVan(this.tex, true);
    this.activeGroup.add(this.vanBuild.group);
    this.applyVanDegeneration(state);

    const trunkLight = new THREE.PointLight(0xffcb82, 4.4, 8, 1.4);
    trunkLight.position.set(0, 1.7, 2.2);
    this.vanBuild.group.add(trunkLight);

    // Visually pack real inventory items in the rear cargo deck!
    let idx = 0;
    (Object.keys(state.inventory) as ItemId[]).forEach((itemId) => {
      const qty = Math.min(2, state.inventory[itemId] ?? 0);
      for (let q = 0; q < qty; q++) {
        if (idx >= 12) return;
        const m = buildItemModel(itemId, this.tex);
        const col = idx % 4;
        const row = Math.floor(idx / 4);
        m.position.set(-0.56 + col * 0.37, 0.65, 1.15 + row * 0.36);
        m.rotation.y = (idx * 0.6) % Math.PI;
        this.vanBuild!.group.add(m);
        idx++;
      }
    });

    this.addOutdoorForestPerimeter(14, 14);
    this.camera.fov = LENS_FOV[35];
    this.camera.updateProjectionMatrix();
  }

  private buildExploreScene(state: GameState, loc: LocationType): void {
    this.clearActiveGroup();
    const def = LOCATION_DEFS[loc];
    this.scene.background = new THREE.Color(def.fogColor);
    this.scene.fog = new THREE.FogExp2(def.fogColor, def.fogDensity * (state.season === 'monsoon' ? 1.15 : 0.8));
    this.envLight.intensity = 0.72;
    this.keyLight.intensity = 0.85;
    this.handsGroup.visible = true;
    this.flashlight.visible = true;
    this.battery = 100;
    this.lightOn = true;

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(80, 80),
      new THREE.MeshStandardMaterial({ color: def.groundColor, map: this.tex.wetEarth, roughness: 0.95 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.activeGroup.add(ground);

    // Van parked behind spawn for quick retreat!
    this.vanBuild = buildFamilyVan(this.tex, true);
    this.vanBuild.group.position.set(0, 0, 9.6);
    this.vanBuild.group.rotation.y = Math.PI;
    this.activeGroup.add(this.vanBuild.group);
    const backZone = new THREE.Mesh(
      new THREE.RingGeometry(0.9, 1.16, 18),
      new THREE.MeshBasicMaterial({ color: 0x67a372, transparent: true, opacity: 0.75, side: THREE.DoubleSide }),
    );
    backZone.rotation.x = -Math.PI / 2;
    backZone.position.set(0, 0.04, 6.8);
    this.activeGroup.add(backZone);
    this.interactables.push({ id: 'return_van', kind: 'return_van', mesh: backZone, radius: 2.3 });

    // Distinct structure silhouettes per location type
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: this.tex.dampWall, roughness: 0.92 });
    const tinMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: this.tex.rustTin, roughness: 0.65, metalness: 0.35 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: this.tex.wood, roughness: 0.9 });

    const addBox = (x: number, y: number, z: number, w: number, h: number, d: number, mat: THREE.Material, collide = true) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      this.activeGroup.add(m);
      if (collide) {
        this.colliders.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
      }
      return m;
    };

    if (loc === 'bridge') {
      // River plane + timber bridge planks
      const river = new THREE.Mesh(
        new THREE.PlaneGeometry(50, 14),
        new THREE.MeshStandardMaterial({ color: 0x2f4342, roughness: 0.22, metalness: 0.35 }),
      );
      river.rotation.x = -Math.PI / 2;
      river.position.set(0, 0.02, -6);
      this.activeGroup.add(river);
      addBox(0, 0.14, -6, 4.2, 0.22, 13, woodMat, false);
      addBox(-2.15, 0.72, -6, 0.18, 1.0, 12.8, woodMat, true);
      addBox(2.15, 0.72, -6, 0.18, 1.0, 12.8, woodMat, true);
    } else {
      // Main building enclosure with open entrance facing z = +2
      addBox(0, 1.6, -9, 11.4, 3.2, 0.35, wallMat);
      addBox(-5.6, 1.6, -3.5, 0.35, 3.2, 11.2, wallMat);
      addBox(5.6, 1.6, -3.5, 0.35, 3.2, 11.2, wallMat);
      addBox(-3.6, 1.6, 2, 4.2, 3.2, 0.35, wallMat);
      addBox(3.6, 1.6, 2, 4.2, 3.2, 0.35, wallMat);
      addBox(0, 3.3, -3.5, 12.2, 0.22, 12, tinMat, false);

      // Shelves / counters inside for atmosphere & stealth cover
      addBox(-2.8, 0.9, -3.5, 1.2, 1.8, 4.2, woodMat);
      addBox(2.8, 0.9, -5.2, 1.2, 1.8, 3.2, woodMat);

      const dimBulb = new THREE.PointLight(loc === 'puskesmas' ? 0xb58fc7 : 0xffb35c, 2.8, 12, 1.6);
      dimBulb.position.set(0, 2.7, -3.5);
      this.activeGroup.add(dimBulb);
    }

    // Synergy prop (hidden reward interactive)
    const synMesh = new THREE.Group();
    if (def.synergyType === 'plank_door') {
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.2, 0.24), woodMat);
      door.position.y = 1.1;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.18, 0.32), new THREE.MeshStandardMaterial({ color: 0x8f6b43 }));
      bar.position.y = 1.2;
      bar.rotation.z = 0.24;
      synMesh.add(door, bar);
      synMesh.position.set(0, 0, -8.6);
    } else if (def.synergyType === 'cellar_hole') {
      const pit = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.16, 12), new THREE.MeshStandardMaterial({ color: 0x101211 }));
      pit.position.y = 0.08;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.12, 6, 14), woodMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.12;
      synMesh.add(pit, rim);
      synMesh.position.set(0, 0, -7.2);
    } else if (def.synergyType === 'pos_survivor') {
      const surv = buildCrewModel('elder', this.tex);
      synMesh.add(surv);
      synMesh.position.set(0, 0, -6.4);
    } else {
      const bucket = buildItemModel('raw_water', this.tex);
      bucket.scale.setScalar(1.3);
      synMesh.add(bucket);
      synMesh.position.set(0, 0.25, -7.8);
    }
    this.activeGroup.add(synMesh);
    this.interactables.push({
      id: 'synergy_main',
      kind: 'synergy',
      synergyType: def.synergyType,
      mesh: synMesh,
      radius: 2.3,
    });

    // Spawn 5 loot items drawn from location loot pool
    const lootSpots: Array<[number, number]> = [
      [-4.1, -1.8],
      [-4.0, -7.0],
      [4.0, -1.5],
      [4.1, -7.2],
      [0.2, -2.5],
    ];
    lootSpots.forEach(([lx, lz], i) => {
      const itemId = def.lootPool[i % def.lootPool.length];
      const m = buildItemModel(itemId, this.tex);
      m.position.set(lx, 0, lz);
      this.activeGroup.add(m);
      this.interactables.push({
        id: `loot_${i}_${itemId}`,
        kind: 'item',
        itemId,
        mesh: m,
        radius: 1.6,
        origY: 0,
      });
    });

    // Active Spore Sacs
    const sacSpots: Array<[number, number]> = [
      [-1.5, -5.8],
      [2.6, -1.2],
      [-3.8, -5.0],
    ];
    sacSpots.forEach(([sx, sz], i) => {
      if (i >= (def.danger === 1 ? 1 : def.danger === 2 ? 2 : 3)) return;
      const sac = buildSporeSacCluster(this.tex);
      sac.position.set(sx, 0, sz);
      this.activeGroup.add(sac);
      this.sporeSacs.push({ mesh: sac, pos: new THREE.Vector3(sx, 0.3, sz), cooldown: 0 });
    });

    // Blind Fungal Stalker Creature (on danger >= 2)
    if (def.danger >= 2 && loc !== 'bridge') {
      const cr = buildFungalCreature(this.tex);
      cr.position.set(3.2, 0, -7.6);
      this.activeGroup.add(cr);
      this.creatures.push({
        mesh: cr,
        basePos: new THREE.Vector3(2.8, 0, -6.2),
        patrolPhase: 0,
        alert: 0,
        hitCd: 0,
      });
    }

    this.addOutdoorForestPerimeter(18, 22);
    this.playerX = 0;
    this.playerZ = 5.4;
    this.playerY = 1.62;
    this.yaw = 0;
    this.pitch = -0.04;
    this.camera.fov = this.settings.fov;
    this.camera.updateProjectionMatrix();
  }

  private buildNightScene(state: GameState): void {
    this.clearActiveGroup();
    this.scene.background = new THREE.Color(0x0d1210);
    this.scene.fog = new THREE.FogExp2(0x0d1210, 0.08);
    this.handsGroup.visible = false;
    this.flashlight.visible = false;

    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 40),
      new THREE.MeshStandardMaterial({ color: 0xffffff, map: this.tex.asphalt, roughness: 0.9 }),
    );
    road.rotation.x = -Math.PI / 2;
    this.activeGroup.add(road);

    this.vanBuild = buildFamilyVan(this.tex, false);
    this.activeGroup.add(this.vanBuild.group);
    this.applyVanDegeneration(state);

    // Eerie silhouette outside windshield during stalker/knock events
    if (state.night?.eventId === 'stalker' || state.night?.eventId === 'knock') {
      this.nightShadow = buildFungalCreature(this.tex);
      this.nightShadow.position.set(-1.6, 0, -7.2);
      this.activeGroup.add(this.nightShadow);
    }

    this.addOutdoorForestPerimeter(14, 18);
    this.camera.fov = LENS_FOV[35];
    this.camera.updateProjectionMatrix();
  }

  private buildChronicleScene(state: GameState): void {
    this.clearActiveGroup();
    this.scene.background = new THREE.Color(0x161c19);
    this.scene.fog = new THREE.FogExp2(0x161c19, 0.068);
    this.handsGroup.visible = false;
    this.flashlight.visible = false;

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 60),
      new THREE.MeshStandardMaterial({ color: 0xffffff, map: this.tex.wetEarth, roughness: 0.96 }),
    );
    ground.rotation.x = -Math.PI / 2;
    this.activeGroup.add(ground);

    this.vanBuild = buildFamilyVan(this.tex, true);
    state.van.overgrowth = 1;
    this.applyVanDegeneration(state);
    this.activeGroup.add(this.vanBuild.group);

    this.addOutdoorForestPerimeter(14, 20);
    this.camera.fov = LENS_FOV[55];
    this.camera.updateProjectionMatrix();
  }

  private updateHeldPreview(): void {
    while (this.heldPreview.children.length > 0) {
      this.heldPreview.remove(this.heldPreview.children[0]);
    }
    if (this.carried.crewId) {
      const mini = buildCrewModel(this.carried.crewId, this.tex);
      mini.scale.setScalar(0.32);
      mini.position.set(-0.2, -0.18, -0.1);
      this.heldPreview.add(mini);
    } else if (this.carried.items.length > 0) {
      const last = this.carried.items[this.carried.items.length - 1];
      const mini = buildItemModel(last, this.tex);
      mini.scale.setScalar(0.65);
      this.heldPreview.add(mini);
    }
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      if (this.phase === 'evac' || this.phase === 'explore') e.preventDefault();
    }
    this.keys.add(e.code);
    if (this.paused) return;

    if (e.code === 'KeyE') {
      this.triggerInteract();
    } else if (e.code === 'KeyC') {
      this.toggleCrouch();
    } else if (e.code === 'KeyF') {
      this.toggleFlashlight();
    } else if (e.code === 'KeyG' && this.phase === 'evac') {
      this.dropCarried();
    }
  }

  private handlePointerDown(e: PointerEvent): void {
    this.audio.unlock();
    if (this.phase !== 'evac' && this.phase !== 'explore') return;
    if (this.paused) return;
    this.dragActive = true;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    // Try pointer lock on desktop mouse click; drag fallback works seamlessly if rejected
    if (e.pointerType === 'mouse' && document.pointerLockElement !== this.renderer.domElement) {
      try {
        const res = this.renderer.domElement.requestPointerLock?.() as unknown as Promise<void> | undefined;
        res?.catch?.(() => { /* drag fallback active */ });
      } catch {
        // ignore sandbox denial
      }
    }
  }

  private handlePointerMove(e: PointerEvent): void {
    if (this.phase !== 'evac' && this.phase !== 'explore') return;
    if (this.paused) return;
    const sens = 0.0024 * this.settings.sensitivity;
    if (document.pointerLockElement === this.renderer.domElement) {
      this.yaw -= e.movementX * sens;
      this.pitch = THREE.MathUtils.clamp(this.pitch - e.movementY * sens, -1.05, 1.05);
    } else if (this.dragActive) {
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      this.yaw -= dx * sens * 1.4;
      this.pitch = THREE.MathUtils.clamp(this.pitch - dy * sens * 1.4, -1.05, 1.05);
    }
  }

  dropCarried(): void {
    if (!this.carried.crewId && this.carried.items.length === 0) return;
    if (this.carried.crewId) {
      const cId = this.carried.crewId;
      const m = buildCrewModel(cId, this.tex);
      m.position.set(this.playerX - Math.sin(this.yaw) * 1.1, 0, this.playerZ - Math.cos(this.yaw) * 1.1);
      this.activeGroup.add(m);
      this.interactables.push({ id: `drop_${Date.now()}`, kind: 'crew', crewId: cId, mesh: m, radius: 1.65 });
      this.carried.crewId = null;
    } else if (this.carried.items.length > 0) {
      const itemId = this.carried.items.pop()!;
      const m = buildItemModel(itemId, this.tex);
      m.position.set(this.playerX - Math.sin(this.yaw) * 1.0, 0, this.playerZ - Math.cos(this.yaw) * 1.0);
      this.activeGroup.add(m);
      this.interactables.push({ id: `drop_${Date.now()}`, kind: 'item', itemId, mesh: m, radius: 1.55 });
    }
    this.audio.playClick();
    this.updateHeldPreview();
    this.cb.onCarriedChange({ ...this.carried, items: [...this.carried.items] });
  }

  triggerInteract(): void {
    const target = this.findBestInteractable();
    if (!target) return;

    if (target.kind === 'van_driver') {
      this.audio.playUiConfirm();
      this.cb.onEvacDepart();
      return;
    }

    if (target.kind === 'return_van') {
      this.audio.playUiConfirm();
      this.cb.onExploreReturn();
      return;
    }

    if (target.kind === 'van_trunk') {
      let loadedAny = false;
      if (this.carried.crewId) {
        this.cb.onLoadCrewToVan(this.carried.crewId);
        this.carried.crewId = null;
        loadedAny = true;
      }
      if (this.carried.items.length > 0) {
        const remaining: ItemId[] = [];
        for (const itemId of this.carried.items) {
          if (this.cb.onLoadItemToVan(itemId)) loadedAny = true;
          else remaining.push(itemId);
        }
        this.carried.items = remaining;
      }
      if (loadedAny) {
        this.audio.playPickup();
        this.trauma = Math.min(0.45, this.trauma + 0.16);
        this.updateHeldPreview();
        this.cb.onCarriedChange({ ...this.carried, items: [...this.carried.items] });
      }
      return;
    }

    if (target.kind === 'synergy' && target.synergyType && !target.used) {
      target.used = true;
      this.audio.playUiConfirm();
      this.cb.onExploreSynergy(target.synergyType);
      return;
    }

    if (this.phase === 'explore' && target.kind === 'item' && target.itemId) {
      if (this.cb.onExploreLoot(target.itemId)) {
        this.audio.playPickup();
        this.activeGroup.remove(target.mesh);
        this.interactables = this.interactables.filter((i) => i !== target);
        this.currentPromptId = '';
        this.cb.onPromptChange(null);
      }
      return;
    }

    if (this.phase === 'evac') {
      if (target.kind === 'crew' && target.crewId) {
        if (this.carried.crewId || this.carried.items.length > 0) return;
        this.carried.crewId = target.crewId;
        this.audio.playPickup();
        this.activeGroup.remove(target.mesh);
        this.interactables = this.interactables.filter((i) => i !== target);
        this.updateHeldPreview();
        this.cb.onCarriedChange({ ...this.carried, items: [...this.carried.items] });
        return;
      }
      if (target.kind === 'item' && target.itemId) {
        if (this.carried.crewId) return;
        const isLarge = Boolean(ITEM_DEFS[target.itemId].large);
        const curHasLarge = this.carried.items.some((id) => ITEM_DEFS[id].large);
        if (isLarge && this.carried.items.length > 0) return;
        if (curHasLarge || this.carried.items.length >= 2) return;
        this.carried.items.push(target.itemId);
        this.audio.playPickup();
        this.activeGroup.remove(target.mesh);
        this.interactables = this.interactables.filter((i) => i !== target);
        this.updateHeldPreview();
        this.cb.onCarriedChange({ ...this.carried, items: [...this.carried.items] });
      }
    }
  }

  private findBestInteractable(): InteractableObj | null {
    if (this.phase !== 'evac' && this.phase !== 'explore') return null;
    this.camera.getWorldDirection(_fwd);
    let best: InteractableObj | null = null;
    let bestScore = -Infinity;

    for (const item of this.interactables) {
      if (item.used) continue;
      item.mesh.getWorldPosition(_tmpPos);
      const dx = _tmpPos.x - this.playerX;
      const dz = _tmpPos.z - this.playerZ;
      const dist = Math.hypot(dx, dz);
      if (dist > item.radius + 1.1) continue;
      const invD = dist > 0.01 ? 1 / dist : 1;
      const dot = (dx * invD) * _fwd.x + (dz * invD) * _fwd.z;
      if (dot < 0.35 && dist > 1.35) continue;
      const score = dot * 2.2 - dist * 0.65;
      if (score > bestScore) {
        bestScore = score;
        best = item;
      }
    }
    return best;
  }

  private resolveCollisions(nx: number, nz: number): [number, number] {
    const r = 0.34;
    let x = THREE.MathUtils.clamp(nx, -15, 15);
    let z = THREE.MathUtils.clamp(nz, -13, 15);
    // Wall sliding per axis
    for (const b of this.colliders) {
      if (x + r > b.minX && x - r < b.maxX && this.playerZ + r > b.minZ && this.playerZ - r < b.maxZ) {
        x = this.playerX;
      }
      if (this.playerX + r > b.minX && this.playerX - r < b.maxX && z + r > b.minZ && z - r < b.maxZ) {
        z = this.playerZ;
      }
    }
    return [x, z];
  }

  private updateFirstPerson(dt: number): void {
    // Touch look delta
    if (this.touchLookDX !== 0 || this.touchLookDY !== 0) {
      const sens = 0.004 * this.settings.sensitivity;
      this.yaw -= this.touchLookDX * sens;
      this.pitch = THREE.MathUtils.clamp(this.pitch - this.touchLookDY * sens, -1.05, 1.05);
      this.touchLookDX = 0;
      this.touchLookDY = 0;
    }

    let ix = this.touchMoveX;
    let iz = this.touchMoveY;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) iz -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) iz += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) ix -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) ix += 1;

    const mag = Math.hypot(ix, iz);
    if (mag > 1) { ix /= mag; iz /= mag; }

    const sprinting = (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || mag > 0.92) && !this.crouched;
    let speed = this.crouched ? 2.1 : sprinting ? 5.2 : 3.55;
    if (this.carried.crewId) {
      speed *= CREW_DEFS[this.carried.crewId].carryWeight;
    }

    // Forward/Right on XZ plane
    _fwd.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    _right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    _move.set(0, 0, 0).addScaledVector(_fwd, -iz).addScaledVector(_right, ix);

    const moving = _move.lengthSq() > 0.001;
    if (moving) {
      const nx = this.playerX + _move.x * speed * dt;
      const nz = this.playerZ + _move.z * speed * dt;
      const [rx, rz] = this.resolveCollisions(nx, nz);
      const moved = Math.hypot(rx - this.playerX, rz - this.playerZ);
      this.playerX = rx;
      this.playerZ = rz;
      this.stepDist += moved;
      if (this.stepDist > (sprinting ? 1.55 : 1.9)) {
        this.stepDist = 0;
        this.audio.playStep(sprinting);
      }
      this.noise = THREE.MathUtils.damp(this.noise, sprinting ? 88 : this.crouched ? 12 : 42, 6, dt);
    } else {
      this.noise = THREE.MathUtils.damp(this.noise, 4, 5, dt);
    }

    // Flashlight battery drain in explore mode
    if (this.phase === 'explore' && this.lightOn) {
      this.battery = Math.max(0, this.battery - dt * 1.4);
      if (this.battery <= 0) this.lightOn = false;
    }
    this.flashlight.visible = this.lightOn;
    this.flashlight.intensity = this.lightOn ? 3.2 : 0;

    // Eye height damp & subtle walk bob + panic sway
    const targetEye = this.crouched ? 1.05 : 1.62;
    this.playerY = THREE.MathUtils.damp(this.playerY, targetEye, 9, dt);
    const bob = moving ? Math.sin(this.elapsed * (sprinting ? 11.5 : 7.5)) * 0.045 : 0;
    const mood: HandheldMood = this.runningEvacUrgent ? 'panic' : this.phase === 'explore' ? 'tense' : 'calm';
    sampleHandheld(this.elapsed, mood, this.trauma, _handheld);

    this.camera.position.set(this.playerX + _handheld.px, this.playerY + bob + _handheld.py, this.playerZ);
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.set(this.pitch + _handheld.rx, this.yaw + _handheld.ry, _handheld.rz);

    // Hands sway
    this.handsGroup.position.set(
      Math.sin(this.elapsed * 2.1) * 0.008 + (moving ? Math.cos(this.elapsed * 7.5) * 0.025 : 0),
      Math.abs(bob) * -0.4,
      0,
    );

    // Update target prompt
    const target = this.findBestInteractable();
    const nextId = target?.id ?? '';
    if (nextId !== this.currentPromptId) {
      this.currentPromptId = nextId;
      if (target) {
        this.cb.onPromptChange({
          id: target.id,
          kind: target.kind,
          itemId: target.itemId,
          crewId: target.crewId,
          synergyType: target.synergyType,
        });
      } else {
        this.cb.onPromptChange(null);
      }
    }

    // Subtle floating glow pulse on nearby interactables
    this.interactables.forEach((it) => {
      if (it.kind === 'item' && it.origY !== undefined) {
        it.mesh.position.y = it.origY + (it === target ? 0.14 + Math.sin(this.elapsed * 6) * 0.04 : 0);
      }
    });

    // Exploration hazards & pet radar warnings
    if (this.phase === 'explore') {
      this.updateExploreHazards(dt);
      this.exploreStatsTimer += dt;
      if (this.exploreStatsTimer > 0.15) {
        this.exploreStatsTimer = 0;
        this.cb.onExploreStats(Math.round(this.noise), Math.round(this.battery), this.crouched, this.lightOn);
      }
    }
  }

  private updateExploreHazards(dt: number): void {
    const hasPet = Boolean(this.stateSnapshot?.exploration?.bringPet);
    let warnKind: 'spore' | 'creature' | null = null;

    // Spore sacs
    for (const sac of this.sporeSacs) {
      sac.cooldown = Math.max(0, sac.cooldown - dt);
      const pulse = 1 + Math.sin(this.elapsed * 2.6) * 0.06;
      sac.mesh.scale.setScalar(pulse);
      const d = Math.hypot(sac.pos.x - this.playerX, sac.pos.z - this.playerZ);
      if (hasPet && d < 5.0 && !warnKind) warnKind = 'spore';
      if (d < 1.9 && sac.cooldown <= 0) {
        sac.cooldown = 3.2;
        this.trauma = Math.min(0.65, this.trauma + 0.35);
        this.cb.onExploreHazard('spore', 16);
      }
    }

    // Blind fungal creatures
    for (const cr of this.creatures) {
      cr.hitCd = Math.max(0, cr.hitCd - dt);
      cr.patrolPhase += dt * 0.65;
      const dist = Math.hypot(cr.mesh.position.x - this.playerX, cr.mesh.position.z - this.playerZ);
      if (hasPet && dist < 7.2) warnKind = 'creature';

      const hearsPlayer = (this.noise > 38 && dist < 7.5) || (this.lightOn && dist < 5.2);
      if (hearsPlayer) {
        cr.alert = Math.min(1, cr.alert + dt * 1.4);
      } else {
        cr.alert = Math.max(0, cr.alert - dt * 0.45);
      }

      if (cr.alert > 0.35) {
        const dx = this.playerX - cr.mesh.position.x;
        const dz = this.playerZ - cr.mesh.position.z;
        const len = Math.max(0.01, Math.hypot(dx, dz));
        const spd = 2.4 * dt;
        cr.mesh.position.x += (dx / len) * spd;
        cr.mesh.position.z += (dz / len) * spd;
        cr.mesh.rotation.y = Math.atan2(dx, dz);
      } else {
        const tx = cr.basePos.x + Math.sin(cr.patrolPhase) * 1.8;
        const tz = cr.basePos.z + Math.cos(cr.patrolPhase * 0.7) * 1.2;
        cr.mesh.position.x = THREE.MathUtils.damp(cr.mesh.position.x, tx, 2, dt);
        cr.mesh.position.z = THREE.MathUtils.damp(cr.mesh.position.z, tz, 2, dt);
      }

      if (dist < 1.35 && cr.hitCd <= 0) {
        cr.hitCd = 2.8;
        this.trauma = 0.85;
        this.audio.playCreatureScreech();
        this.cb.onExploreHazard('creature', 22);
      }
    }

    this.petWarnCooldown = Math.max(0, this.petWarnCooldown - dt);
    if (warnKind && this.petWarnCooldown <= 0) {
      this.petWarnCooldown = 4.5;
      this.audio.playPetHiss();
      this.cb.onPetWarning(warnKind);
    } else if (!warnKind) {
      this.cb.onPetWarning(null);
    }
  }

  private updateParticles(dt: number): void {
    if (this.sporePoints) {
      const attr = this.sporePoints.geometry.getAttribute('position') as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      for (let i = 0; i < arr.length; i += 3) {
        arr[i] += Math.sin(this.elapsed * 0.5 + i) * dt * 0.25;
        arr[i + 1] -= dt * 0.12;
        if (arr[i + 1] < 0.1) arr[i + 1] = 5.8;
      }
      attr.needsUpdate = true;
    }

    if (this.rainPoints) {
      const isMonsoon = (this.stateSnapshot?.season ?? 'monsoon') === 'monsoon';
      this.rainPoints.visible = isMonsoon && this.settings.volumetricFog !== 'off';
      if (this.rainPoints.visible) {
        const attr = this.rainPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
        const arr = attr.array as Float32Array;
        for (let i = 0; i < arr.length; i += 3) {
          arr[i + 1] -= dt * 9.5;
          if (arr[i + 1] < 0) arr[i + 1] = 9.5;
        }
        attr.needsUpdate = true;
      }
    }
  }

  private updateCinematicCamera(dt: number): void {
    const t = this.elapsed;
    if (this.phase === 'title') {
      sampleHandheld(t, 'calm', this.trauma, _handheld);
      const sx = Math.sin(t * 0.18) * 1.1;
      // Anchor van & house in right 60% so left title text sits on calm foggy negative space
      this.camera.position.set(3.2 + sx + _handheld.px, 2.35 + _handheld.py, 15.2);
      this.camera.lookAt(-0.4, 1.3, 5.8);
      this.camera.rotation.z += _handheld.rz;
    } else if (this.phase === 'intro') {
      const mood: HandheldMood = this.introStep >= 2 ? 'tense' : 'calm';
      sampleHandheld(t, mood, this.trauma, _handheld);
      if (this.introStep === 0) {
        this.camera.fov = THREE.MathUtils.damp(this.camera.fov, LENS_FOV[24], 3, dt);
        this.camera.position.set(6.5 + _handheld.px, 2.6 + _handheld.py, 14.5);
        this.camera.lookAt(0.8, 1.5, 4);
      } else if (this.introStep === 1) {
        this.camera.fov = THREE.MathUtils.damp(this.camera.fov, LENS_FOV[35], 3, dt);
        this.camera.position.set(-4.2 + _handheld.px, 1.85 + _handheld.py, 10.6);
        this.camera.lookAt(0.5, 1.6, 1.5);
      } else {
        this.camera.fov = THREE.MathUtils.damp(this.camera.fov, LENS_FOV[50], 3, dt);
        this.camera.position.set(1.2 + _handheld.px, 1.55 + _handheld.py, 5.5);
        this.camera.lookAt(1.6, 1.15, 8.2);
      }
      this.camera.updateProjectionMatrix();
    } else if (this.phase === 'cabin') {
      sampleHandheld(t, 'calm', this.trauma, _handheld);
      // Dashboard perspective looking back into the warm minibus cabin
      this.camera.position.set(0.0 + _handheld.px * 0.4, 1.56 + _handheld.py * 0.4, -0.88);
      this.camera.lookAt(0.0, 1.02, 0.55);
    } else if (this.phase === 'drive') {
      sampleHandheld(t, 'vehicle', this.trauma, _handheld);
      // Place van left-of-center so right Travel Journal panel never overlaps it
      this.camera.position.set(4.6 + _handheld.px, 1.95 + _handheld.py, 5.4);
      this.camera.lookAt(1.3, 1.1, -1.6);
      if (this.roadScrollGroup) {
        this.roadScrollGroup.children.forEach((child) => {
          child.position.z += dt * 13.5;
          if (child.position.z > 20) child.position.z -= 94;
        });
      }
      if (this.vanBuild) {
        this.vanBuild.wheels.forEach((w) => (w.rotation.x -= dt * 8.5));
        this.vanBuild.group.position.y = Math.sin(t * 9) * 0.015;
      }
    } else if (this.phase === 'trunk') {
      sampleHandheld(t, 'calm', this.trauma, _handheld);
      this.camera.position.set(0.15 + _handheld.px, 1.56 + _handheld.py, 3.65);
      this.camera.lookAt(0, 0.92, 1.2);
    } else if (this.phase === 'night') {
      sampleHandheld(t, 'tense', this.trauma, _handheld);
      this.camera.position.set(-0.2 + _handheld.px, 1.54 + _handheld.py, -0.35);
      this.camera.lookAt(-0.4, 1.2, -7.2);
      if (this.nightShadow) {
        this.nightShadow.position.x = -1.6 + Math.sin(t * 0.5) * 1.4;
      }
    } else if (this.phase === 'chronicle') {
      sampleHandheld(t, 'calm', 0, _handheld);
      const ang = t * 0.14;
      this.camera.position.set(Math.sin(ang) * 7.8, 2.25, Math.cos(ang) * 7.8);
      this.camera.lookAt(0, 1.15, 0);
    }
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || !gl.fenceSync) {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (status === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private loop(): void {
    if (this.disposed) return;
    const now = performance.now();
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

    if (!this.paused) {
      this.elapsed += dt;
      this.trauma = Math.max(0, this.trauma - dt * 1.4);

      if (this.vanBuild) {
        const blink = Math.sin(this.elapsed * 5.2) > 0;
        (this.vanBuild.hazardLeft.material as THREE.MeshStandardMaterial).emissiveIntensity = blink ? 2.4 : 0.15;
      }

      if (this.phase === 'evac' || this.phase === 'explore') {
        this.updateFirstPerson(dt);
      } else {
        this.updateCinematicCamera(dt);
      }
      this.updateParticles(dt);
    }

    this.renderer.render(this.scene, this.camera);

    // Performance telemetry throttled to 2Hz
    this.fpsAccum += rawDt;
    this.fpsFrames += 1;
    if (now - this.lastTelemetryTime > 500) {
      const avg = this.fpsAccum / Math.max(1, this.fpsFrames);
      this.cb.onTelemetry({
        fps: Math.round(1 / Math.max(0.001, avg)),
        frameMs: Math.round(avg * 1000 * 10) / 10,
        drawCalls: this.renderer.info.render.calls,
        triangles: this.renderer.info.render.triangles,
        particles: this.settings.sporeDensity === 'high' ? 380 : 155,
        isSoftwareGl: this.isSoftwareGl,
      });
      this.lastTelemetryTime = now;
      this.fpsAccum = 0;
      this.fpsFrames = 0;
    }

    if (this.isSoftwareGl) {
      this.afterDraw(() => this.loop());
    } else {
      this.frameId = requestAnimationFrame(() => this.loop());
    }
  }

  dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    window.removeEventListener('resize', this.onResizeBound);
    window.removeEventListener('keydown', this.onKeyDownBound);
    window.removeEventListener('keyup', this.onKeyUpBound);
    window.removeEventListener('blur', this.onBlurBound);
    this.renderer.domElement.removeEventListener('pointerdown', this.onPointerDownBound);
    window.removeEventListener('pointermove', this.onPointerMoveBound);
    window.removeEventListener('pointerup', this.onPointerUpBound);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.onContextLostBound);
    this.clearActiveGroup();
    if (this.sporePoints) {
      this.sporePoints.geometry.dispose();
      (this.sporePoints.material as THREE.Material).dispose();
    }
    if (this.rainPoints) {
      this.rainPoints.geometry.dispose();
      (this.rainPoints.material as THREE.Material).dispose();
    }
    this.tex.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
