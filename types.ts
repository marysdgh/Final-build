export type CameraMode = 'TPP' | 'FPP';

export type AppStage = 'globe' | 'entering' | 'playing';

export type ActiveModal =
  | null
  | 'map'
  | 'cafe'
  | 'postOffice'
  | 'workshop'
  | 'santa'
  | 'treeGift'
  | 'wishMachine'
  | 'mysteryMachine'
  | 'wardrobe'
  | 'journal'
  | 'inventory'
  | 'settings'
  | 'trainSchedule'
  | 'ownerInbox'
  | 'hearthRoom'
  | 'radio';

export type HeldItemType =
  | null
  | 'hot_chocolate'
  | 'cinnamon_latte'
  | 'yule_log'
  | 'gingerbread'
  | 'gift_box'
  | 'letter'
  | 'map';

export interface HeldItem {
  type: NonNullable<HeldItemType>;
  name: string;
  color: string;
  accent?: string;
  sipsRemaining?: number;
}

export interface CameraSettings {
  preferredMode: CameraMode;
  toggleKey: string; // KeyboardEvent.code e.g. 'KeyV'
  controllerButton: number; // Gamepad button index, default 11 (R3) or 3 (Y)
  mouseSensitivity: number; // 0.2 - 2.5
  controllerSensitivity: number; // 0.2 - 2.5
  mobileSensitivity: number; // 0.2 - 2.5
  tppDistance: number; // 2.6 - 7.5
  fov: number; // 55 - 88
  headBobIntensity: number; // 0 - 1
  motionIntensity: number; // 0 - 1 (global motion reduction)
  smoothing: number; // 0.1 - 1
  invertY: boolean;
  mobileButtonScale: number; // 0.8 - 1.3
  mobileButtonOffsetY: number; // 0 - 60 px
}

export interface AudioSettings {
  musicVolume: number;
  ambienceVolume: number;
  sfxVolume: number;
  muted: boolean;
}

export type WeatherMode = 'gentle' | 'heavy' | 'clear';

export interface AvatarAppearance {
  name: string;
  skinTone: string;
  hairStyle: 'bob' | 'long' | 'wavy' | 'short' | 'braids';
  hairColor: string;
  coatColor: string;
  trimColor: string;
  scarfColor: string;
  hatStyle: 'beret' | 'beanie' | 'earmuffs' | 'none';
  hatColor: string;
  gloveColor: string;
  bootColor: string;
}

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface BoxCollider {
  id: string;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
  solidForPlayer: boolean;
  solidForCamera: boolean;
  isDoor?: boolean;
  doorId?: string;
  isFireplace?: boolean;
  label?: string;
}

export interface SeatAnchor {
  id: string;
  label: string;
  location: string;
  x: number;
  y: number;
  z: number;
  yaw: number; // facing direction when seated
  eyeYOffset: number;
  interiorId?: string;
}

export interface InteractableDef {
  id: string;
  kind:
    | 'cafe_counter'
    | 'post_office'
    | 'workshop_bench'
    | 'santa'
    | 'christmas_tree'
    | 'wish_machine'
    | 'mystery_machine'
    | 'seat'
    | 'door'
    | 'train_board'
    | 'radio'
    | 'collectible'
    | 'hearth_room';
  label: string;
  promptAction: string;
  x: number;
  y: number;
  z: number;
  radius: number;
  seatId?: string;
  doorId?: string;
  collectibleId?: string;
  interiorId?: string;
}

export interface BuildingDef {
  id: string;
  name: string;
  centerX: number;
  centerZ: number;
  width: number;
  depth: number;
  height: number;
  roofHeight: number;
  rotationY: number;
  wallColor: string;
  roofColor: string;
  trimColor: string;
  style: 'victorian' | 'chalet' | 'timber' | 'shop' | 'cafe' | 'post' | 'workshop' | 'hearth' | 'station' | 'clocktower';
  enterable?: boolean;
  interiorId?: string;
  doorSide?: 'north' | 'south' | 'east' | 'west';
  awningColor?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: 'drink' | 'dessert' | 'craft' | 'gift' | 'keepsake' | 'collectible';
  description: string;
  color: string;
  accent?: string;
  acquiredAt: string;
  giftTag?: string;
  ribbonColor?: string;
}

export interface WishEntry {
  id: string;
  text: string;
  date: string;
}

export interface QuestState {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  reward: number;
}

export interface CafeMenuItem {
  id: string;
  name: string;
  category: 'drink' | 'dessert';
  price: number;
  description: string;
  color: string;
  accent: string;
  heldType: NonNullable<HeldItemType>;
  seasonal?: boolean;
}

export interface RemotePlayerState {
  id: string;
  name: string;
  room: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
  speed: number;
  isGrounded: boolean;
  isSeated: boolean;
  cameraMode: CameraMode; // FYI only; avatar stays fully visible to others
  heldItemType: HeldItemType;
  heldItemColor?: string;
  appearance: AvatarAppearance;
  emote?: string;
  updatedAt: number;
}

export interface OwnerSubmission {
  id: string;
  senderName: string;
  anonymous: boolean;
  kind: 'letter' | 'wish' | 'gift' | 'keepsake';
  subject: string;
  message: string;
  itemName?: string;
  status: 'unread' | 'accepted' | 'archived';
  createdAt: string;
}

export interface GiftCodeInfo {
  codePreview: string;
  type: 'santa' | 'tree';
  recipientName: string;
  giftName: string;
  redeemed: boolean;
  redeemedAt?: string;
  expiresAt?: string;
  revoked: boolean;
}

export interface TrainStation {
  id: string;
  name: string;
  t: number; // spline parameter 0..1
  x: number;
  y: number;
  z: number;
}

export interface TrainState {
  t: number; // 0..1 along loop
  speed: number;
  status: 'moving' | 'arriving' | 'stopped' | 'departing';
  currentStationId: string | null;
  nextStationId: string;
  dwellTimer: number;
  etaSeconds: number;
  position: Vec3;
  yaw: number;
  pitch: number;
  doorsOpen: boolean;
}

export interface HudSnapshot {
  stage: AppStage;
  cameraMode: CameraMode;
  zoneName: string;
  isSeated: boolean;
  isOnTrain: boolean;
  isOnIce: boolean;
  isRunning: boolean;
  isDrinking: boolean;
  interaction: InteractableDef | null;
  heldItem: HeldItem | null;
  snowflakes: number;
  collectedCount: number;
  totalCollectibles: number;
  onlineCount: number;
  roomId: string;
  trainStatusText: string;
  playerX: number;
  playerZ: number;
  playerYaw: number;
  toast: string | null;
  connected: boolean;
}
