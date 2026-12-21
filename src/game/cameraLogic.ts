import { BoxCollider, CameraMode, CameraSettings, Vec3 } from './types';
import { DEFAULT_CAMERA_SETTINGS, EYE_HEIGHT_SEATED, EYE_HEIGHT_STANDING } from './worldData';

const STORAGE_KEY = 'evermore.camera.settings.v1';

export function clampCameraSettings(raw: Partial<CameraSettings>): CameraSettings {
  const num = (v: unknown, fallback: number, min: number, max: number): number =>
    typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback;

  return {
    preferredMode: raw.preferredMode === 'FPP' ? 'FPP' : 'TPP',
    toggleKey: typeof raw.toggleKey === 'string' && raw.toggleKey.length > 0 ? raw.toggleKey : DEFAULT_CAMERA_SETTINGS.toggleKey,
    controllerButton: num(raw.controllerButton, DEFAULT_CAMERA_SETTINGS.controllerButton, 0, 16),
    mouseSensitivity: num(raw.mouseSensitivity, DEFAULT_CAMERA_SETTINGS.mouseSensitivity, 0.2, 2.5),
    controllerSensitivity: num(raw.controllerSensitivity, DEFAULT_CAMERA_SETTINGS.controllerSensitivity, 0.2, 2.5),
    mobileSensitivity: num(raw.mobileSensitivity, DEFAULT_CAMERA_SETTINGS.mobileSensitivity, 0.2, 2.5),
    tppDistance: num(raw.tppDistance, DEFAULT_CAMERA_SETTINGS.tppDistance, 2.6, 7.5),
    fov: num(raw.fov, DEFAULT_CAMERA_SETTINGS.fov, 55, 88),
    headBobIntensity: num(raw.headBobIntensity, DEFAULT_CAMERA_SETTINGS.headBobIntensity, 0, 1),
    motionIntensity: num(raw.motionIntensity, DEFAULT_CAMERA_SETTINGS.motionIntensity, 0, 1),
    smoothing: num(raw.smoothing, DEFAULT_CAMERA_SETTINGS.smoothing, 0.1, 1),
    invertY: Boolean(raw.invertY),
    mobileButtonScale: num(raw.mobileButtonScale, DEFAULT_CAMERA_SETTINGS.mobileButtonScale, 0.8, 1.3),
    mobileButtonOffsetY: num(raw.mobileButtonOffsetY, DEFAULT_CAMERA_SETTINGS.mobileButtonOffsetY, 0, 60),
  };
}

export function loadCameraSettings(): CameraSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_CAMERA_SETTINGS };
    return clampCameraSettings(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_CAMERA_SETTINGS };
  }
}

export function saveCameraSettings(settings: CameraSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(clampCameraSettings(settings)));
  } catch {
    // ignore storage errors in restricted contexts
  }
}

export function toggleCameraMode(current: CameraMode): CameraMode {
  return current === 'TPP' ? 'FPP' : 'TPP';
}

export interface CameraRigState {
  mode: CameraMode;
  blend: number; // 0 = TPP, 1 = FPP (smoothly damped)
  yaw: number; // radians, 0 faces -Z
  pitch: number; // radians, positive looks up, negative looks down
  currentEyeHeight: number;
  currentDistance: number;
  pivotX: number;
  pivotY: number;
  pivotZ: number;
  pivotInitialized: boolean;
  bobPhase: number;
  bobOffsetY: number;
  bobOffsetX: number;
  landingDip: number;
  fovCurrent: number;
}

export function createCameraRigState(mode: CameraMode, initialYaw = 0): CameraRigState {
  return {
    mode,
    blend: mode === 'FPP' ? 1 : 0,
    yaw: initialYaw,
    pitch: mode === 'FPP' ? -0.01 : -0.04,
    currentEyeHeight: EYE_HEIGHT_STANDING,
    currentDistance: DEFAULT_CAMERA_SETTINGS.tppDistance,
    pivotX: 0,
    pivotY: 0,
    pivotZ: 0,
    pivotInitialized: false,
    bobPhase: 0,
    bobOffsetY: 0,
    bobOffsetX: 0,
    landingDip: 0,
    fovCurrent: DEFAULT_CAMERA_SETTINGS.fov,
  };
}

export function dampValue(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * Math.max(dt, 0)));
}

export function clampPitchForMode(pitch: number, mode: CameraMode): number {
  if (mode === 'FPP') {
    return Math.max(-1.32, Math.min(1.26, pitch));
  }
  return Math.max(-0.85, Math.min(0.62, pitch));
}

/**
 * Ray-vs-AABB slab intersection returning distance t in [0, maxDist] or null.
 * Used to pull TPP camera forward and constrain FPP camera inside walls/ceilings.
 */
export function rayIntersectBox(
  origin: Vec3,
  dir: Vec3,
  maxDist: number,
  box: BoxCollider,
  padding = 0.22
): number | null {
  const minX = box.minX - padding;
  const maxX = box.maxX + padding;
  const minY = box.minY - padding * 0.5;
  const maxY = box.maxY + padding * 0.5;
  const minZ = box.minZ - padding;
  const maxZ = box.maxZ + padding;

  let tMin = 0;
  let tMax = maxDist;

  const axes: Array<[number, number, number, number]> = [
    [origin.x, dir.x, minX, maxX],
    [origin.y, dir.y, minY, maxY],
    [origin.z, dir.z, minZ, maxZ],
  ];

  for (const [o, d, bMin, bMax] of axes) {
    if (Math.abs(d) < 1e-6) {
      if (o < bMin || o > bMax) return null;
    } else {
      let t1 = (bMin - o) / d;
      let t2 = (bMax - o) / d;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      tMin = Math.max(tMin, t1);
      tMax = Math.min(tMax, t2);
      if (tMin > tMax) return null;
    }
  }
  return tMin >= 0 && tMin <= maxDist ? tMin : null;
}

export function resolveCameraObstruction(
  anchor: Vec3,
  desiredPos: Vec3,
  colliders: BoxCollider[],
  padding = 0.26
): Vec3 {
  const dx = desiredPos.x - anchor.x;
  const dy = desiredPos.y - anchor.y;
  const dz = desiredPos.z - anchor.z;
  const dist = Math.hypot(dx, dy, dz);
  if (dist < 1e-4) return { ...anchor };

  const dir: Vec3 = { x: dx / dist, y: dy / dist, z: dz / dist };
  let closest = dist;

  for (const box of colliders) {
    if (!box.solidForCamera) continue;
    const hit = rayIntersectBox(anchor, dir, closest, box, padding);
    if (hit !== null && hit < closest) {
      closest = Math.max(0.18, hit - 0.08);
    }
  }

  return {
    x: anchor.x + dir.x * closest,
    y: Math.max(0.45, anchor.y + dir.y * closest),
    z: anchor.z + dir.z * closest,
  };
}

export interface CameraFrameResult {
  position: Vec3;
  lookTarget: Vec3;
  fov: number;
  hideLocalBody: boolean;
  showFirstPersonArms: boolean;
}

export function computeDualCameraFrame(
  rig: CameraRigState,
  playerPos: Vec3,
  playerSpeed: number,
  isGrounded: boolean,
  isSeated: boolean,
  isRunning: boolean,
  settings: CameraSettings,
  colliders: BoxCollider[],
  dt: number,
  outPos?: Vec3,
  outLook?: Vec3,
  isIndoors = false
): CameraFrameResult {
  const safeDt = Math.min(Math.max(dt, 0), 0.05);

  // Smooth perspective transition (crisp blend without teleporting)
  const targetBlend = rig.mode === 'FPP' ? 1 : 0;
  rig.blend = dampValue(rig.blend, targetBlend, 14, safeDt);
  if (Math.abs(rig.blend - targetBlend) < 0.002) rig.blend = targetBlend;

  // Smooth standing <-> seated eye height transition
  const targetEye = isSeated ? EYE_HEIGHT_SEATED : EYE_HEIGHT_STANDING;
  rig.currentEyeHeight = dampValue(rig.currentEyeHeight, targetEye, 9, safeDt);

  // Smooth pivot follow (eliminates stair/step micro-jitter while snapping cleanly on teleports!)
  const jumpDist = Math.hypot(playerPos.x - rig.pivotX, playerPos.y - rig.pivotY, playerPos.z - rig.pivotZ);
  if (!rig.pivotInitialized || jumpDist > 5.0 || rig.blend > 0.9) {
    rig.pivotX = playerPos.x;
    rig.pivotY = playerPos.y;
    rig.pivotZ = playerPos.z;
    rig.pivotInitialized = true;
  } else {
    const followLambda = Math.max(11, 22 - settings.smoothing * 8);
    rig.pivotX = dampValue(rig.pivotX, playerPos.x, followLambda, safeDt);
    rig.pivotY = dampValue(rig.pivotY, playerPos.y, 13, safeDt);
    rig.pivotZ = dampValue(rig.pivotZ, playerPos.z, followLambda, safeDt);
  }

  // Subtle distance-synced head bob & landing feedback scaled by motion comfort settings
  const bobScale = settings.headBobIntensity * settings.motionIntensity;
  if (isGrounded && !isSeated && playerSpeed > 0.25) {
    const freq = isRunning ? 10.5 : 7.0;
    rig.bobPhase += safeDt * freq * Math.min(1.3, 0.55 + playerSpeed * 0.14);
    const amp = (isRunning ? 0.048 : 0.028) * bobScale;
    rig.bobOffsetY = dampValue(rig.bobOffsetY, Math.sin(rig.bobPhase) * amp, 14, safeDt);
    rig.bobOffsetX = dampValue(rig.bobOffsetX, Math.cos(rig.bobPhase * 0.5) * amp * 0.45, 14, safeDt);
  } else {
    rig.bobOffsetY = dampValue(rig.bobOffsetY, 0, 10, safeDt);
    rig.bobOffsetX = dampValue(rig.bobOffsetX, 0, 10, safeDt);
  }

  rig.landingDip = dampValue(rig.landingDip, 0, 11, safeDt);

  const targetFov = settings.fov + (isRunning && playerSpeed > 2.2 ? 3.5 * settings.motionIntensity : 0);
  rig.fovCurrent = dampValue(rig.fovCurrent, targetFov, 7, safeDt);

  const cosPitch = Math.cos(rig.pitch);
  const sinPitch = Math.sin(rig.pitch);
  const forwardX = -Math.sin(rig.yaw) * cosPitch;
  const forwardY = sinPitch;
  const forwardZ = -Math.cos(rig.yaw) * cosPitch;

  const rightX = Math.cos(rig.yaw);
  const rightZ = -Math.sin(rig.yaw);

  // Anchor smoothly tracks player's shoulder/eye pivot
  const anchor: Vec3 = {
    x: rig.pivotX + rightX * rig.bobOffsetX * rig.blend,
    y: rig.pivotY + rig.currentEyeHeight + rig.bobOffsetY * rig.blend - rig.landingDip * (0.4 + 0.6 * rig.blend),
    z: rig.pivotZ + rightZ * rig.bobOffsetX * rig.blend,
  };

  // Gentle interior framing automatically pulls TPP closer inside cozy rooms without mutating user settings
  const preferredDist = isIndoors ? Math.min(settings.tppDistance, 3.15) : settings.tppDistance;
  const shoulderOffset = (isIndoors ? 0.16 : 0.28) * (1 - rig.blend);
  const rawDesiredDist = preferredDist * (1 - rig.blend);
  const desiredRawPos: Vec3 = {
    x: anchor.x - forwardX * rawDesiredDist + rightX * shoulderOffset,
    y: Math.max(rig.pivotY + 0.68, anchor.y - forwardY * rawDesiredDist + 0.36 * (1 - rig.blend)),
    z: anchor.z - forwardZ * rawDesiredDist + rightZ * shoulderOffset,
  };

  const resolved = rig.blend > 0.96
    ? resolveCameraObstruction(
        { x: rig.pivotX, y: rig.pivotY + rig.currentEyeHeight * 0.85, z: rig.pivotZ },
        anchor,
        colliders,
        0.18
      )
    : resolveCameraObstruction(anchor, desiredRawPos, colliders, 0.28);

  // Asymmetric spring arm damping: instant pull-in to prevent wall clipping, smooth ease-out after clearing obstacles!
  const hitDist = Math.hypot(resolved.x - anchor.x, resolved.y - anchor.y, resolved.z - anchor.z);
  if (rig.blend > 0.96) {
    rig.currentDistance = 0;
  } else if (hitDist < rig.currentDistance) {
    rig.currentDistance = dampValue(rig.currentDistance, hitDist, 28, safeDt);
  } else {
    rig.currentDistance = dampValue(rig.currentDistance, hitDist, 7.5, safeDt);
  }

  const finalScale = hitDist > 1e-4 ? Math.min(1, rig.currentDistance / hitDist) : 1;
  const position: Vec3 = outPos ?? { x: 0, y: 0, z: 0 };
  position.x = anchor.x + (resolved.x - anchor.x) * finalScale;
  position.y = anchor.y + (resolved.y - anchor.y) * finalScale;
  position.z = anchor.z + (resolved.z - anchor.z) * finalScale;

  const lookDist = 12;
  const lookTarget: Vec3 = outLook ?? { x: 0, y: 0, z: 0 };
  lookTarget.x = anchor.x + forwardX * lookDist;
  lookTarget.y = anchor.y + forwardY * lookDist;
  lookTarget.z = anchor.z + forwardZ * lookDist;

  const hideLocalBody = rig.blend > 0.52;
  const showFirstPersonArms = rig.blend > 0.72;

  return {
    position,
    lookTarget,
    fov: rig.fovCurrent,
    hideLocalBody,
    showFirstPersonArms,
  };
}
