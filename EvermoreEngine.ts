import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  ActiveModal,
  AppStage,
  AudioSettings,
  AvatarAppearance,
  BoxCollider,
  CameraMode,
  CameraSettings,
  HeldItem,
  HudSnapshot,
  InteractableDef,
  RemotePlayerState,
  Vec3,
  WeatherMode,
} from './types';
import {
  buildInteractables,
  buildWorldColliders,
  COLLECTIBLES,
  getTrainSchedule,
  getZoneNameAt,
  isPointInBuildingInterior,
  SANTA_ROUTE,
  SEAT_ANCHORS,
} from './worldData';
import {
  clampPitchForMode,
  computeDualCameraFrame,
  createCameraRigState,
  dampValue,
  toggleCameraMode,
} from './cameraLogic';
import {
  createPlayerState,
  getSurfaceTypeAt,
  stepPlayerPhysics,
} from './physics';
import { createTextureBundle, TextureBundle } from './textures';
import {
  createCharacterRig,
  createFirstPersonArms,
  createSantaNPC,
  CharacterRig,
  FirstPersonRig,
} from './builders/avatarBuilder';
import { createSnowGlobeAssembly, GlobeAssembly } from './builders/globeBuilder';
import { buildVillageScene, VillageSceneHandles } from './builders/villageBuilder';
import { EvermoreAudio } from './audio';

interface EngineCallbacks {
  onHudUpdate: (snap: HudSnapshot) => void;
  onInteract: (item: InteractableDef) => void;
  onCollect: (collectibleId: string) => void;
  onPerspectiveSwitched: (mode: CameraMode) => void;
  onRoomChat: (msg: { id: string; sender: string; text: string; at: number }) => void;
  onOpenModal: (modal: ActiveModal) => void;
}

const SNOW_COUNT = 520;
const _tmpVec = new THREE.Vector3();
const _tmpTarget = new THREE.Vector3();
const _outPos: Vec3 = { x: 0, y: 0, z: 0 };
const _outLook: Vec3 = { x: 0, y: 0, z: 0 };

export class EvermoreEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private textures: TextureBundle;
  private globe: GlobeAssembly;
  private village: VillageSceneHandles;
  private localAvatar: CharacterRig;
  private fpArms: FirstPersonRig;
  private santa: { group: THREE.Group; sack: THREE.Mesh; armL: THREE.Group; armR: THREE.Group };
  private audio = new EvermoreAudio();

  private isSoftwareGl: boolean;
  private frameId = 0;
  private disposed = false;
  private lastTime = 0;
  private elapsed = 0;
  private hudTimer = 0;
  private netTimer = 0;

  // World data
  private colliders: BoxCollider[];
  private interactables: InteractableDef[];
  private collectedIds = new Set<string>();

  // State
  private stage: AppStage = 'globe';
  private entryProgress = 0;
  private settings: CameraSettings;
  private weather: WeatherMode = 'gentle';
  private appearance: AvatarAppearance;
  private roomId = 'village-1';
  private heldItem: HeldItem | null = null;
  private isDrinking = false;
  private isOnTrain = false;
  private modalOpen = false;
  private snowflakesCurrency = 18;
  private toastMessage: string | null = null;
  private toastTimer = 0;

  // Globe inspection orbit (cleanly frames entire dome + base + bow between title and CTA buttons)
  private globeYaw = 0.04;
  private globePitch = 0.2;
  private globeDist = 160;
  private snowSwirl = 0;

  // Shared player controller + Dual camera rig
  private player = createPlayerState(0, 0, 12.2, 0);
  private rig;
  private prevZone = 'Grand Christmas Square';
  private stepDistAccum = 0;
  private trainT = 0.2; // starts crossing the high arched viaduct behind Clock Tower!
  private trainDwell = 0;
  private santaProgress = 0;

  // Snow particle buffers
  private snowGeo: THREE.BufferGeometry;
  private snowPoints: THREE.Points;
  private snowPositions: Float32Array;
  private snowVel: Float32Array;

  // Input state
  private keys = new Set<string>();
  private jumpQueued = false;
  private touchMove = { forward: 0, right: 0, run: false };
  private isDragging = false;
  private lastPointerX = 0;
  private lastPointerY = 0;

  // Multiplayer WebSocket
  private ws: WebSocket | null = null;
  private wsConnected = false;
  private myId = '';
  private remotePlayers = new Map<string, { state: RemotePlayerState; rig: CharacterRig }>();

  // Pre-start quick autostart support
  constructor(
    container: HTMLElement,
    initialSettings: CameraSettings,
    initialAppearance: AvatarAppearance,
    initialAudio: AudioSettings,
    autostart: boolean,
    callbacks: EngineCallbacks
  ) {
    this.container = container;
    this.settings = { ...initialSettings };
    this.appearance = { ...initialAppearance };
    this.callbacks = callbacks;
    this.colliders = buildWorldColliders();
    this.interactables = buildInteractables();
    this.rig = createCameraRigState(initialSettings.preferredMode, 0);
    this.audio.applySettings(initialAudio);

    // Detect software WebGL (SwiftShader / llvmpipe) to pace frames safely
    this.isSoftwareGl = (() => {
      try {
        const c = document.createElement('canvas');
        const gl = c.getContext('webgl2') || c.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.02;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#0c1220');
    this.scene.fog = new THREE.FogExp2('#10192b', 0.0034);

    // Mandatory studio environment map for realistic brass/glass highlights
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.45;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(
      initialSettings.fov,
      (container.clientWidth || window.innerWidth) / Math.max(1, container.clientHeight || window.innerHeight),
      0.08,
      360
    );
    this.scene.add(this.camera);

    // Dramatic winter twilight rig: deep cool indigo shadows vs intensely warm amber town glow!
    const hemi = new THREE.HemisphereLight('#4765ad', '#281812', 0.4);
    this.scene.add(hemi);

    const moonKey = new THREE.DirectionalLight('#93b8ee', 0.82);
    moonKey.position.set(-28, 52, 34);
    if (!this.isSoftwareGl) {
      moonKey.castShadow = true;
      moonKey.shadow.mapSize.set(1024, 1024);
      moonKey.shadow.camera.left = -42;
      moonKey.shadow.camera.right = 42;
      moonKey.shadow.camera.top = 42;
      moonKey.shadow.camera.bottom = -42;
      moonKey.shadow.camera.near = 5;
      moonKey.shadow.camera.far = 140;
      moonKey.shadow.bias = -0.0005;
      moonKey.shadow.normalBias = 0.02;
    }
    this.scene.add(moonKey);

    // Rich warm golden heart-of-village pools
    const treeGlow = new THREE.PointLight('#ffaa38', 110, 50, 1.32);
    treeGlow.position.set(0, 6.4, 0.8);
    this.scene.add(treeGlow);

    const gazeboGlow = new THREE.PointLight('#ffb448', 46, 24, 1.42);
    gazeboGlow.position.set(11.2, 2.8, 2.2);
    this.scene.add(gazeboGlow);

    const clockGlow = new THREE.PointLight('#ffbc56', 38, 26, 1.4);
    clockGlow.position.set(12.2, 12.2, -13.0);
    this.scene.add(clockGlow);

    const hearthGlow = new THREE.PointLight('#ff8426', 38, 20, 1.45);
    hearthGlow.position.set(-10.8, 2.2, 15.6);
    this.scene.add(hearthGlow);

    const cafeGlow = new THREE.PointLight('#ffac44', 44, 22, 1.4);
    cafeGlow.position.set(-11.8, 2.6, 3.0);
    this.scene.add(cafeGlow);

    const rimWarm = new THREE.DirectionalLight('#f0a84c', 0.36);
    rimWarm.position.set(34, 18, -28);
    this.scene.add(rimWarm);

    // Textures & 3D World
    this.textures = createTextureBundle();
    this.village = buildVillageScene(this.textures);
    this.scene.add(this.village.root);

    this.globe = createSnowGlobeAssembly(this.textures, this.isSoftwareGl);
    this.scene.add(this.globe.root);

    // Local Player Avatar (visible in TPP & hidden automatically in FPP)
    this.localAvatar = createCharacterRig(this.appearance, this.textures);
    this.scene.add(this.localAvatar.root);

    // First-Person Arms & Held Objects attached to local camera
    this.fpArms = createFirstPersonArms(this.appearance, this.textures);
    this.fpArms.root.visible = false;
    this.camera.add(this.fpArms.root);

    // Santa Claus walking around Grand Christmas Square
    this.santa = createSantaNPC();
    this.santa.group.position.set(SANTA_ROUTE[0].x, 0, SANTA_ROUTE[0].z);
    this.scene.add(this.santa.group);

    // Starlight sky dome points (radius 235 keeps stars safely behind exterior globe camera!)
    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(260 * 3);
    for (let i = 0; i < 260; i++) {
      const th = Math.random() * Math.PI * 2;
      const ph = 0.08 + Math.random() * Math.PI * 0.42;
      const r = 235;
      starPos[i * 3] = Math.cos(th) * Math.cos(ph) * r;
      starPos[i * 3 + 1] = Math.sin(ph) * r + 15;
      starPos[i * 3 + 2] = Math.sin(th) * Math.cos(ph) * r;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({
        map: this.textures.snowflakeSprite,
        color: '#e8effa',
        size: 2.2,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
      })
    );
    this.scene.add(stars);

    // Inertial swirling snow particle simulation inside the globe!
    this.snowPositions = new Float32Array(SNOW_COUNT * 3);
    this.snowVel = new Float32Array(SNOW_COUNT * 3);
    for (let i = 0; i < SNOW_COUNT; i++) {
      const r = Math.random() * 36;
      const a = Math.random() * Math.PI * 2;
      this.snowPositions[i * 3] = Math.cos(a) * r;
      this.snowPositions[i * 3 + 1] = Math.random() * 38;
      this.snowPositions[i * 3 + 2] = Math.sin(a) * r;
      this.snowVel[i * 3] = (Math.random() - 0.5) * 0.6;
      this.snowVel[i * 3 + 1] = -0.8 - Math.random() * 1.4;
      this.snowVel[i * 3 + 2] = (Math.random() - 0.5) * 0.6;
    }
    this.snowGeo = new THREE.BufferGeometry();
    this.snowGeo.setAttribute('position', new THREE.BufferAttribute(this.snowPositions, 3));
    this.snowPoints = new THREE.Points(
      this.snowGeo,
      new THREE.PointsMaterial({
        map: this.textures.snowflakeSprite,
        color: '#f2f6fc',
        size: 0.58,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      })
    );
    this.scene.add(this.snowPoints);

    if (autostart) {
      this.stage = 'playing';
      this.entryProgress = 1;
      this.globe.setExteriorOpacity(0);
      this.scene.fog = new THREE.FogExp2('#10192b', 0.0138);
    }
    this.syncBodyState();

    this.bindEvents();
    this.connectMultiplayer();
    this.lastTime = performance.now();
    this.emitHud();
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }
    this.tick();
  }

  private syncBodyState() {
    document.body.dataset.state = this.stage === 'playing' ? 'playing' : 'title';
    document.body.dataset.cameraMode = this.rig.mode;
    document.body.dataset.zone = this.prevZone;
    document.body.dataset.seated = String(this.player.isSeated);
    document.body.dataset.onTrain = String(this.isOnTrain);
  }

  private bindEvents() {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
    const el = this.renderer.domElement;
    el.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    el.addEventListener('wheel', this.handleWheel, { passive: true });
    el.addEventListener('webglcontextlost', this.handleContextLost);
  }

  private handleContextLost = (e: Event) => {
    e.preventDefault();
  };

  private handleResize = () => {
    const w = this.container.clientWidth || window.innerWidth;
    const h = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private handleBlur = () => {
    this.keys.clear();
    this.isDragging = false;
  };

  private handleKeyDown = (e: KeyboardEvent) => {
    const target = e.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) return;

    if (this.stage === 'globe' && (e.code === 'Enter' || e.code === 'Space')) {
      e.preventDefault();
      this.enterVillage();
      return;
    }

    if (this.stage !== 'playing') return;

    // Dedicated perspective toggle (default KeyV, customizable!)
    if (e.code === this.settings.toggleKey && !e.repeat && !this.modalOpen) {
      e.preventDefault();
      this.togglePerspective();
      return;
    }

    if (e.code === 'KeyE' && !e.repeat && !this.modalOpen) {
      this.triggerPrimaryInteract();
      return;
    }
    if (e.code === 'KeyM' && !e.repeat) {
      this.callbacks.onOpenModal(this.modalOpen ? null : 'map');
      return;
    }
    if (e.code === 'KeyI' && !e.repeat) {
      this.callbacks.onOpenModal(this.modalOpen ? null : 'inventory');
      return;
    }
    if (e.code === 'KeyJ' && !e.repeat) {
      this.callbacks.onOpenModal(this.modalOpen ? null : 'journal');
      return;
    }
    if (e.code === 'Escape' && !e.repeat) {
      if (this.modalOpen) this.callbacks.onOpenModal(null);
      else if (this.isOnTrain) this.leaveTrain();
      else if (this.player.isSeated) this.standUp();
      else this.callbacks.onOpenModal('settings');
      return;
    }
    if (e.code === 'Space' && !e.repeat && !this.modalOpen) {
      if (this.player.isSeated) this.standUp();
      else if (this.isOnTrain) this.leaveTrain();
      else this.jumpQueued = true;
    }

    this.keys.add(e.code);
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private handlePointerDown = (e: PointerEvent) => {
    if (this.modalOpen) return;
    this.audio.unlock();
    this.isDragging = true;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
  };

  private handlePointerMove = (e: PointerEvent) => {
    if (!this.isDragging || this.modalOpen) return;
    const dx = e.clientX - this.lastPointerX;
    const dy = e.clientY - this.lastPointerY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;

    if (this.stage === 'globe') {
      this.globeYaw -= dx * 0.006;
      this.globePitch = Math.max(0.08, Math.min(0.68, this.globePitch + dy * 0.004));
      return;
    }
    if (this.stage === 'playing') {
      this.applyLookDelta(dx, dy, this.settings.mouseSensitivity);
    }
  };

  private handlePointerUp = () => {
    this.isDragging = false;
  };

  private handleWheel = (e: WheelEvent) => {
    if (this.modalOpen) return;
    if (this.stage === 'globe') {
      this.globeDist = Math.max(76, Math.min(178, this.globeDist + e.deltaY * 0.05));
    } else if (this.stage === 'playing' && this.rig.mode === 'TPP') {
      this.settings.tppDistance = Math.max(2.6, Math.min(7.5, this.settings.tppDistance + e.deltaY * 0.004));
    }
  };

  // Public Controls API for React HUD & Mobile Touch Controls
  public applyLookDelta(dx: number, dy: number, sensitivity = this.settings.mobileSensitivity) {
    const dirY = this.settings.invertY ? 1 : -1;
    this.rig.yaw -= dx * 0.0048 * sensitivity;
    this.rig.pitch = clampPitchForMode(this.rig.pitch + dy * 0.0042 * sensitivity * dirY, this.rig.mode);
  }

  public setTouchMove(forward: number, right: number, run = false) {
    this.touchMove.forward = forward;
    this.touchMove.right = right;
    this.touchMove.run = run;
  }

  public triggerJump() {
    this.audio.unlock();
    if (this.player.isSeated) this.standUp();
    else if (this.isOnTrain) this.leaveTrain();
    else this.jumpQueued = true;
  }

  public togglePerspective(): CameraMode {
    this.audio.unlock();
    this.rig.mode = toggleCameraMode(this.rig.mode);
    this.rig.pitch = clampPitchForMode(this.rig.pitch, this.rig.mode);
    this.settings.preferredMode = this.rig.mode;
    this.audio.playCameraSwitch(this.rig.mode === 'FPP');
    this.showToast(this.rig.mode === 'FPP' ? 'First-Person View' : 'Third-Person View');
    this.syncBodyState();
    this.callbacks.onPerspectiveSwitched(this.rig.mode);
    this.emitHud();
    return this.rig.mode;
  }

  public shakeGlobe() {
    this.audio.unlock();
    this.snowSwirl = 1.0;
    this.audio.playGlobeShake();
    for (let i = 0; i < SNOW_COUNT; i++) {
      this.snowVel[i * 3] += (Math.random() - 0.5) * 14;
      this.snowVel[i * 3 + 1] += 4 + Math.random() * 11;
      this.snowVel[i * 3 + 2] += (Math.random() - 0.5) * 14;
    }
    this.showToast('Snow swirls inside the globe…');
  }

  public enterVillage() {
    this.audio.unlock();
    if (this.stage === 'playing') return;
    this.stage = 'entering';
    this.entryProgress = 0;
    this.audio.playChime(659.25);
    this.syncBodyState();
  }

  public returnToGlobe() {
    this.stage = 'globe';
    this.isOnTrain = false;
    this.player.isSeated = false;
    this.globe.setExteriorOpacity(1);
    this.scene.fog = new THREE.FogExp2('#10192b', 0.0034);
    this.fpArms.root.visible = false;
    this.localAvatar.root.visible = true;
    this.syncBodyState();
    this.emitHud();
  }

  public setModalOpen(open: boolean, showMapInHands = false) {
    this.modalOpen = open;
    if (open) this.keys.clear();
    if (showMapInHands && this.rig.mode === 'FPP') {
      this.fpArms.setHeldItem('map');
    } else {
      this.fpArms.setHeldItem(this.heldItem?.type ?? null, this.heldItem?.color);
    }
  }

  public updateSettings(next: CameraSettings) {
    this.settings = { ...next };
  }

  public updateAudioSettings(next: AudioSettings) {
    this.audio.applySettings(next);
  }

  public updateWeather(next: WeatherMode) {
    this.weather = next;
    this.snowPoints.visible = next !== 'clear';
    (this.snowPoints.material as THREE.PointsMaterial).size = next === 'heavy' ? 0.85 : 0.58;
  }

  public updateAppearance(next: AvatarAppearance) {
    this.appearance = { ...next };
    this.localAvatar.updateAppearance(next);
    this.fpArms.updateAppearance(next);
  }

  public setHeldItem(item: HeldItem | null) {
    this.heldItem = item;
    this.isDrinking = false;
    this.localAvatar.setHeldItem(item?.type ?? null, item?.color);
    this.fpArms.setHeldItem(item?.type ?? null, item?.color);
    this.fpArms.setDrinking(false);
    this.emitHud();
  }

  public takeSip() {
    if (!this.heldItem || (this.heldItem.type !== 'hot_chocolate' && this.heldItem.type !== 'cinnamon_latte')) return;
    this.audio.unlock();
    this.audio.playSip();
    this.isDrinking = true;
    this.fpArms.setDrinking(true);
    window.setTimeout(() => {
      this.isDrinking = false;
      this.fpArms.setDrinking(false);
    }, 1450);
    const nextSips = (this.heldItem.sipsRemaining ?? 3) - 1;
    if (nextSips <= 0) {
      this.showToast(`You finished your warm ${this.heldItem.name}.`);
      window.setTimeout(() => this.setHeldItem(null), 1500);
    } else {
      this.heldItem = { ...this.heldItem, sipsRemaining: nextSips };
      this.showToast(`Warm sip of ${this.heldItem.name} (${nextSips} left)`);
    }
    this.emitHud();
  }

  public sitAtSeat(seatId: string) {
    const anchor = SEAT_ANCHORS.find((s) => s.id === seatId);
    if (!anchor) return;
    this.isOnTrain = false;
    this.player.isSeated = true;
    this.player.activeSeatId = anchor.id;
    this.player.x = anchor.x;
    this.player.y = anchor.y;
    this.player.z = anchor.z;
    this.player.yaw = anchor.yaw;
    this.rig.yaw = anchor.yaw;
    this.rig.pitch = -0.05;
    this.showToast(`Seated at ${anchor.label} · Press Space to stand`);
    this.syncBodyState();
    this.emitHud();
  }

  public standUp() {
    if (!this.player.isSeated) return;
    this.player.isSeated = false;
    this.player.activeSeatId = null;
    this.player.z -= Math.cos(this.player.yaw) * 0.65;
    this.player.x -= Math.sin(this.player.yaw) * 0.65;
    this.syncBodyState();
    this.emitHud();
  }

  public boardTrain() {
    this.player.isSeated = false;
    this.isOnTrain = true;
    this.rig.yaw = Math.PI * 0.5;
    this.rig.pitch = -0.04;
    this.audio.playChime(523.25);
    this.showToast('Aboard the Alpine Express · Press Space to disembark');
    this.syncBodyState();
    this.emitHud();
  }

  public leaveTrain() {
    if (!this.isOnTrain) return;
    this.isOnTrain = false;
    this.player.x = 22.0;
    this.player.y = 0.65;
    this.player.z = -9.0;
    this.player.yaw = Math.PI * 0.5;
    this.rig.yaw = Math.PI * 0.5;
    this.showToast('Stepped off at Central Station');
    this.syncBodyState();
    this.emitHud();
  }

  public teleportToLandmark(x: number, z: number, yaw = 0, label?: string) {
    this.isOnTrain = false;
    this.player.isSeated = false;
    this.player.x = x;
    this.player.z = z;
    this.player.y = 0;
    this.player.vx = 0;
    this.player.vz = 0;
    this.player.yaw = yaw;
    this.rig.yaw = yaw;
    this.rig.pitch = -0.08;
    if (label) this.showToast(`Arrived at ${label}`);
    this.emitHud();
  }

  public addSnowflakes(amount: number) {
    this.snowflakesCurrency = Math.max(0, this.snowflakesCurrency + amount);
    this.emitHud();
  }

  public spendSnowflakes(amount: number): boolean {
    if (this.snowflakesCurrency < amount) {
      this.showToast(`Need ${amount} Snowflakes for that.`);
      return false;
    }
    this.snowflakesCurrency -= amount;
    this.emitHud();
    return true;
  }

  public markCollected(id: string) {
    this.collectedIds.add(id);
    const mesh = this.village.collectibleMeshes.get(id);
    if (mesh) mesh.visible = false;
    this.audio.playChime(987.77);
    this.emitHud();
  }

  public joinRoom(roomId: string) {
    this.roomId = roomId;
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'join', room: roomId }));
    }
    // Clear remote avatars from previous room
    this.remotePlayers.forEach((rp) => this.scene.remove(rp.rig.root));
    this.remotePlayers.clear();
    this.showToast(roomId === 'hearth-shared' ? 'Joined Shared Hearth Room' : `Joined ${roomId}`);
    this.emitHud();
  }

  public sendChat(text: string) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN && text.trim()) {
      this.ws.send(JSON.stringify({ type: 'chat', text }));
    }
  }

  public showToast(msg: string) {
    this.toastMessage = msg;
    this.toastTimer = 2.8;
    this.emitHud();
  }

  public getTrainScheduleNow() {
    return getTrainSchedule(this.trainT, 0.016);
  }

  private getNearestInteractable(): InteractableDef | null {
    if (this.stage !== 'playing' || this.isOnTrain) return null;
    let best: InteractableDef | null = null;
    let bestDist = Infinity;

    for (const item of this.interactables) {
      if (item.kind === 'collectible' && item.collectibleId && this.collectedIds.has(item.collectibleId)) continue;
      const d = Math.hypot(this.player.x - item.x, this.player.z - item.z);
      if (d <= item.radius && d < bestDist) {
        best = item;
        bestDist = d;
      }
    }

    // Dynamic Santa NPC interaction!
    const santaDist = Math.hypot(this.player.x - this.santa.group.position.x, this.player.z - this.santa.group.position.z);
    if (santaDist <= 3.2 && santaDist < bestDist) {
      return {
        id: 'i_santa_live',
        kind: 'santa',
        label: 'Santa Claus',
        promptAction: 'Enter personal Santa gift code',
        x: this.santa.group.position.x,
        y: 1.4,
        z: this.santa.group.position.z,
        radius: 3.2,
      };
    }

    return best;
  }

  public triggerPrimaryInteract() {
    if (this.isOnTrain) {
      this.leaveTrain();
      return;
    }
    if (this.player.isSeated) {
      this.standUp();
      return;
    }
    const target = this.getNearestInteractable();
    if (!target) {
      // If holding a drink, let E take a warm sip!
      if (this.heldItem?.type === 'hot_chocolate' || this.heldItem?.type === 'cinnamon_latte') {
        this.takeSip();
      }
      return;
    }
    this.fpArms.triggerReach();
    if (target.kind === 'collectible' && target.collectibleId) {
      this.markCollected(target.collectibleId);
      this.callbacks.onCollect(target.collectibleId);
      return;
    }
    if (target.kind === 'seat' && target.seatId) {
      this.sitAtSeat(target.seatId);
      return;
    }
    this.callbacks.onInteract(target);
  }

  private connectMultiplayer() {
    try {
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${proto}//${window.location.host}/ws`);
      this.ws = ws;

      ws.onopen = () => {
        this.wsConnected = true;
        ws.send(JSON.stringify({ type: 'join', room: this.roomId }));
      };

      ws.onmessage = (evt) => {
        try {
          const msg = JSON.parse(evt.data);
          if (msg.type === 'welcome') {
            this.myId = msg.id;
          } else if (msg.type === 'room:init' && Array.isArray(msg.players)) {
            msg.players.forEach((p: RemotePlayerState) => this.upsertRemotePlayer(p));
          } else if (msg.type === 'player:update' && msg.player) {
            this.upsertRemotePlayer(msg.player as RemotePlayerState);
          } else if (msg.type === 'player:leave') {
            const existing = this.remotePlayers.get(msg.id);
            if (existing) {
              this.scene.remove(existing.rig.root);
              this.remotePlayers.delete(msg.id);
            }
          } else if (msg.type === 'chat:message') {
            this.callbacks.onRoomChat({ id: msg.id, sender: msg.sender, text: msg.text, at: msg.at });
          }
        } catch {
          // ignore bad packets
        }
      };

      ws.onclose = () => {
        this.wsConnected = false;
      };
    } catch {
      this.wsConnected = false;
    }
  }

  private upsertRemotePlayer(p: RemotePlayerState) {
    if (!p.id || p.id === this.myId) return;
    let entry = this.remotePlayers.get(p.id);
    if (!entry) {
      const rig = createCharacterRig(p.appearance || this.appearance, this.textures);
      this.scene.add(rig.root);
      entry = { state: p, rig };
      this.remotePlayers.set(p.id, entry);
    } else {
      entry.state = p;
      if (p.appearance) entry.rig.updateAppearance(p.appearance);
    }
    entry.rig.setHeldItem(p.heldItemType, p.heldItemColor);
    entry.rig.root.position.set(p.x, p.y, p.z);
    entry.rig.root.rotation.y = p.yaw;
    entry.rig.root.visible = true; // ALWAYS visible in multiplayer even if remote player uses FPP!
  }

  private pollGamepad(dt: number) {
    const pads = navigator.getGamepads?.();
    if (!pads || !pads[0]) return;
    const gp = pads[0];
    // Right stick look
    const rx = Math.abs(gp.axes[2] || 0) > 0.14 ? gp.axes[2] : 0;
    const ry = Math.abs(gp.axes[3] || 0) > 0.14 ? gp.axes[3] : 0;
    if (rx || ry) {
      this.applyLookDelta(rx * 260 * dt, ry * 210 * dt, this.settings.controllerSensitivity);
    }
  }

  private emitHud() {
    const sched = getTrainSchedule(this.trainT, 0.016)[0];
    const trainText = sched.isCurrent
      ? `At ${sched.station.name}`
      : `${sched.station.name} · ${sched.etaSeconds}s`;

    this.callbacks.onHudUpdate({
      stage: this.stage,
      cameraMode: this.rig.mode,
      zoneName: this.isOnTrain ? 'Alpine Express Carriage' : this.prevZone,
      isSeated: this.player.isSeated,
      isOnTrain: this.isOnTrain,
      isOnIce: this.player.isOnIce,
      isRunning: this.player.isRunning,
      isDrinking: this.isDrinking,
      interaction: this.getNearestInteractable(),
      heldItem: this.heldItem,
      snowflakes: this.snowflakesCurrency,
      collectedCount: this.collectedIds.size,
      totalCollectibles: COLLECTIBLES.length,
      onlineCount: this.remotePlayers.size + 1,
      roomId: this.roomId,
      trainStatusText: trainText,
      playerX: this.player.x,
      playerZ: this.player.z,
      playerYaw: this.player.yaw,
      toast: this.toastMessage,
      connected: this.wsConnected,
    });
  }

  private stepSnow(dt: number) {
    if (this.weather === 'clear') return;
    const speedMult = this.weather === 'heavy' ? 1.85 : 1.0;
    const arr = this.snowGeo.attributes.position.array as Float32Array;
    this.snowSwirl = Math.max(0, this.snowSwirl - dt * 0.28);

    for (let i = 0; i < SNOW_COUNT; i++) {
      const ix = i * 3;
      let px = arr[ix];
      let py = arr[ix + 1];
      let pz = arr[ix + 2];

      if (this.snowSwirl > 0.02) {
        // Circular vortex swirl when shaking the snow globe!
        const r = Math.hypot(px, pz) + 0.1;
        this.snowVel[ix] += (-pz / r) * this.snowSwirl * 10 * dt;
        this.snowVel[ix + 2] += (px / r) * this.snowSwirl * 10 * dt;
        this.snowVel[ix + 1] += (Math.sin(this.elapsed * 3 + i) * 2.5 - 0.8) * dt;
      }

      // Air drag toward gentle falling velocity
      this.snowVel[ix] += (Math.sin(this.elapsed * 0.7 + i * 0.1) * 0.75 - this.snowVel[ix]) * Math.min(1, dt * 1.4);
      this.snowVel[ix + 1] += (-1.35 * speedMult - this.snowVel[ix + 1]) * Math.min(1, dt * 1.1);
      this.snowVel[ix + 2] += (Math.cos(this.elapsed * 0.5 + i * 0.13) * 0.75 - this.snowVel[ix + 2]) * Math.min(1, dt * 1.4);

      px += this.snowVel[ix] * dt;
      py += this.snowVel[ix + 1] * dt;
      pz += this.snowVel[ix + 2] * dt;

      if (py < 0.1) {
        py = 36 + Math.random() * 6;
        const rr = Math.random() * 35;
        const aa = Math.random() * Math.PI * 2;
        px = Math.cos(aa) * rr;
        pz = Math.sin(aa) * rr;
      }
      const rad = Math.hypot(px, pz);
      if (rad > 37.5) {
        px *= 36 / rad;
        pz *= 36 / rad;
      }
      arr[ix] = px;
      arr[ix + 1] = py;
      arr[ix + 2] = pz;
    }
    this.snowGeo.attributes.position.needsUpdate = true;
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl.fenceSync) {
      this.frameId = window.setTimeout(cb, 85);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = () => {
    if (this.disposed) return;
    const now = performance.now();
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;
    this.elapsed += dt;

    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) this.toastMessage = null;
    }

    // Advance live steam train along viaduct loop (pauses politely at Central Station!)
    if (this.trainDwell > 0) {
      this.trainDwell -= dt;
    } else {
      const prevT = this.trainT;
      this.trainT = (this.trainT + dt * 0.016) % 1;
      if (prevT < 0.39 && this.trainT >= 0.39) {
        this.trainDwell = 5.0; // Station boarding stop!
      }
    }

    // Advance Santa Claus walking route around Grand Christmas Square
    this.santaProgress = (this.santaProgress + dt * 0.04) % SANTA_ROUTE.length;
    const si = Math.floor(this.santaProgress);
    const sn = (si + 1) % SANTA_ROUTE.length;
    const su = this.santaProgress - si;
    const sx = SANTA_ROUTE[si].x + (SANTA_ROUTE[sn].x - SANTA_ROUTE[si].x) * su;
    const sz = SANTA_ROUTE[si].z + (SANTA_ROUTE[sn].z - SANTA_ROUTE[si].z) * su;
    const sYaw = Math.atan2(-(SANTA_ROUTE[sn].x - SANTA_ROUTE[si].x), -(SANTA_ROUTE[sn].z - SANTA_ROUTE[si].z));
    this.santa.group.position.set(sx, Math.abs(Math.sin(this.elapsed * 5.2)) * 0.05, sz);
    this.santa.group.rotation.y = sYaw;
    this.santa.armL.rotation.x = Math.sin(this.elapsed * 5.2) * 0.28;
    this.santa.armR.rotation.x = -Math.sin(this.elapsed * 5.2) * 0.16 + 0.35;

    this.village.updateAnimations(this.elapsed, this.trainT);
    this.stepSnow(dt);

    // Animate remote multiplayer avatars
    this.remotePlayers.forEach((rp) => {
      rp.rig.animate(this.elapsed, rp.state.speed, rp.state.isSeated, rp.state.isGrounded);
    });

    if (this.stage === 'globe') {
      // Gentle living snow globe showcase orbit matching the visual reference framing
      this.globeYaw += Math.sin(this.elapsed * 0.15) * dt * 0.015;
      const cx = Math.sin(this.globeYaw) * Math.cos(this.globePitch) * this.globeDist;
      const cy = Math.sin(this.globePitch) * this.globeDist + 8;
      const cz = Math.cos(this.globeYaw) * Math.cos(this.globePitch) * this.globeDist;
      this.camera.position.set(cx, cy, cz);
      this.camera.lookAt(0, -1.0, 0);
      this.camera.fov = dampValue(this.camera.fov, 41, 6, dt);
      this.camera.updateProjectionMatrix();
      this.fpArms.root.visible = false;
      this.localAvatar.root.visible = true;
      this.localAvatar.root.position.set(this.player.x, this.player.y, this.player.z);
    } else if (this.stage === 'entering') {
      // Smooth magical zoom through the glass dome right into Grand Christmas Square!
      this.entryProgress = Math.min(1, this.entryProgress + dt * 0.85);
      const ease = 1 - Math.pow(1 - this.entryProgress, 3);
      const startX = Math.sin(this.globeYaw) * Math.cos(this.globePitch) * this.globeDist;
      const startY = Math.sin(this.globePitch) * this.globeDist + 8;
      const startZ = Math.cos(this.globeYaw) * Math.cos(this.globePitch) * this.globeDist;

      this.camera.position.set(
        THREE.MathUtils.lerp(startX, this.player.x, ease),
        THREE.MathUtils.lerp(startY, this.player.y + 3.1, ease),
        THREE.MathUtils.lerp(startZ, this.player.z + 4.8, ease)
      );
      this.camera.lookAt(0, THREE.MathUtils.lerp(6.5, 2.2, ease), 0);
      this.globe.setExteriorOpacity(1 - ease);
      this.camera.fov = THREE.MathUtils.lerp(42, this.settings.fov, ease);
      this.camera.updateProjectionMatrix();
      if (this.entryProgress >= 1) {
        this.stage = 'playing';
        this.scene.fog = new THREE.FogExp2('#10192b', 0.0138);
        this.syncBodyState();
        this.emitHud();
      }
    } else {
      // Active Gameplay (Single Shared Character Controller + Dual FPP/TPP Camera!)
      this.pollGamepad(dt);

      if (this.isOnTrain) {
        // Real riding inside moving carriage — outside snow-covered Alpine village glides past!
        this.village.carriageRideAnchor.getWorldPosition(_tmpVec);
        this.player.x = _tmpVec.x;
        this.player.y = _tmpVec.y - 1.5;
        this.player.z = _tmpVec.z;
        this.player.isSeated = true;
        const trainYaw = this.village.trainGroup.rotation.y;
        const camFrame = computeDualCameraFrame(
          this.rig,
          { x: _tmpVec.x, y: _tmpVec.y - 1.05, z: _tmpVec.z },
          0,
          true,
          true,
          false,
          { ...this.settings, tppDistance: Math.min(this.settings.tppDistance, 3.6) },
          [],
          dt,
          _outPos,
          _outLook
        );
        // Apply carriage world yaw gently so camera views panoramic window naturally
        if (this.rig.mode === 'FPP') {
          this.camera.position.set(_tmpVec.x, _tmpVec.y, _tmpVec.z);
          this.camera.lookAt(
            _tmpVec.x - Math.sin(this.rig.yaw + trainYaw) * 10,
            _tmpVec.y + Math.sin(this.rig.pitch) * 10,
            _tmpVec.z - Math.cos(this.rig.yaw + trainYaw) * 10
          );
        } else {
          this.camera.position.set(camFrame.position.x, camFrame.position.y + 0.5, camFrame.position.z);
          this.camera.lookAt(camFrame.lookTarget.x, camFrame.lookTarget.y, camFrame.lookTarget.z);
        }
        this.localAvatar.root.visible = false;
        this.fpArms.root.visible = this.rig.mode === 'FPP';
        this.fpArms.animate(this.elapsed, dt, 0, false, this.settings.motionIntensity);
      } else {
        // Normal foot / skating movement
        let forward = 0;
        let right = 0;
        if (!this.modalOpen) {
          if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) forward += 1;
          if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) forward -= 1;
          if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) right += 1;
          if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) right -= 1;
          forward += this.touchMove.forward;
          right += this.touchMove.right;
        }
        const run = !this.modalOpen && (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.touchMove.run);

        const prevDist = this.player.walkDistance;
        stepPlayerPhysics(
          this.player,
          { forward, right, run, jumpPressed: this.jumpQueued },
          this.rig.yaw,
          this.colliders,
          dt
        );
        this.jumpQueued = false;

        if (this.player.justLandedStrength > 0) {
          this.rig.landingDip = Math.min(0.22, this.player.justLandedStrength * 0.2 * this.settings.motionIntensity);
        }

        // Align character facing smoothly with movement direction in TPP, or camera yaw in FPP!
        if (this.rig.mode === 'FPP' && !this.player.isSeated) {
          this.player.yaw = this.rig.yaw;
        } else if (Math.hypot(this.player.vx, this.player.vz) > 0.35 && !this.player.isSeated) {
          const targetYaw = Math.atan2(-this.player.vx, -this.player.vz);
          let diff = targetYaw - this.player.yaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          this.player.yaw += diff * (1 - Math.exp(-12 * dt));
        }

        // Footstep audio differentiated by surface
        this.stepDistAccum += this.player.walkDistance - prevDist;
        const stride = this.player.isRunning ? 1.85 : 1.45;
        if (this.stepDistAccum >= stride && this.player.isGrounded && !this.player.isSeated) {
          this.stepDistAccum = 0;
          const insideId = isPointInBuildingInterior(this.player.x, this.player.z);
          this.audio.playFootstep(getSurfaceTypeAt(this.player.x, this.player.z, insideId));
        }

        const camFrame = computeDualCameraFrame(
          this.rig,
          this.player,
          this.player.speed,
          this.player.isGrounded,
          this.player.isSeated,
          this.player.isRunning,
          this.settings,
          this.colliders,
          dt,
          _outPos,
          _outLook
        );

        this.camera.position.set(camFrame.position.x, camFrame.position.y, camFrame.position.z);
        _tmpTarget.set(camFrame.lookTarget.x, camFrame.lookTarget.y, camFrame.lookTarget.z);
        this.camera.lookAt(_tmpTarget);
        if (Math.abs(this.camera.fov - camFrame.fov) > 0.05) {
          this.camera.fov = camFrame.fov;
          this.camera.updateProjectionMatrix();
        }

        // Update local avatar (hidden in FPP so face/hair never obstruct camera!)
        this.localAvatar.root.visible = !camFrame.hideLocalBody;
        this.localAvatar.root.position.set(this.player.x, this.player.y, this.player.z);
        this.localAvatar.root.rotation.y = this.player.yaw;
        this.localAvatar.animate(this.elapsed, this.player.speed, this.player.isSeated, this.player.isGrounded);

        // Update first-person arms & held objects
        this.fpArms.root.visible = camFrame.showFirstPersonArms;
        if (camFrame.showFirstPersonArms) {
          this.fpArms.animate(this.elapsed, dt, this.player.speed, this.player.isRunning, this.settings.motionIntensity);
        }

        // Zone change & interior warmth audio
        const zone = getZoneNameAt(this.player.x, this.player.z);
        if (zone !== this.prevZone) {
          this.prevZone = zone;
          this.audio.setInteriorWarmth(zone === 'The Hearth');
          this.syncBodyState();
        }
      }
    }

    this.renderer.render(this.scene, this.camera);

    // Throttled HUD snapshot updates (~8 Hz, zero React thrash)
    this.hudTimer += dt;
    if (this.hudTimer >= 0.12) {
      this.hudTimer = 0;
      this.emitHud();
    }

    // Multiplayer presence sync (~10 Hz)
    this.netTimer += dt;
    if (this.netTimer >= 0.1 && this.stage === 'playing' && this.ws?.readyState === WebSocket.OPEN) {
      this.netTimer = 0;
      this.ws.send(JSON.stringify({
        type: 'state',
        state: {
          name: this.appearance.name,
          x: this.player.x,
          y: this.player.y,
          z: this.player.z,
          yaw: this.player.yaw,
          speed: this.player.speed,
          isGrounded: this.player.isGrounded,
          isSeated: this.player.isSeated,
          cameraMode: this.rig.mode,
          heldItemType: this.heldItem?.type ?? null,
          heldItemColor: this.heldItem?.color,
          appearance: this.appearance,
        },
      }));
    }

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    this.renderer.domElement.removeEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.removeEventListener('wheel', this.handleWheel);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    this.ws?.close();
    this.audio.dispose();
    this.textures.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
