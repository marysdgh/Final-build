import { BoxCollider, Vec3 } from './types';
import { POND_CENTER, VILLAGE_RADIUS } from './worldData';

export interface PlayerPhysicsState {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  yaw: number;
  isGrounded: boolean;
  isSeated: boolean;
  activeSeatId: string | null;
  isOnIce: boolean;
  isRunning: boolean;
  speed: number;
  walkDistance: number;
  justLandedStrength: number;
}

export function createPlayerState(x = 0, y = 0, z = 12.2, yaw = 0): PlayerPhysicsState {
  return {
    x,
    y,
    z,
    vx: 0,
    vy: 0,
    vz: 0,
    yaw,
    isGrounded: true,
    isSeated: false,
    activeSeatId: null,
    isOnIce: false,
    isRunning: false,
    speed: 0,
    walkDistance: 0,
    justLandedStrength: 0,
  };
}

export function isPointOnIce(x: number, z: number): boolean {
  const dx = (x - POND_CENTER.x) / (POND_CENTER.rx - 0.35);
  const dz = (z - POND_CENTER.z) / (POND_CENTER.rz - 0.35);
  return dx * dx + dz * dz <= 1.0;
}

/**
 * Returns walkable ground elevation at (x, z).
 * Central square is flat y=0; Starlight Overlook deck & Station Platform have stepped elevation.
 */
export function getGroundHeightAt(x: number, z: number): number {
  // Starlight Overlook raised wooden deck on west flank
  if (x >= -26 && x <= -19.5 && z >= 2.5 && z <= 9.5) {
    // Smooth ramp on east side (x from -19.5 to -21.2)
    if (x > -21.2) {
      return Math.max(0, Math.min(2.1, ((-19.5 - x) / 1.7) * 2.1));
    }
    return 2.1;
  }
  // Central Station boarding platform (smooth steps on west side)
  if (x >= 20.5 && x <= 25.5 && z >= -13.5 && z <= -4.5) {
    if (x < 21.8) {
      return Math.max(0, Math.min(0.65, ((x - 20.5) / 1.3) * 0.65));
    }
    return 0.65;
  }
  // Slight gentle snow bank rise near outer edge
  const r = Math.hypot(x, z);
  if (r > 32) {
    return Math.min(1.6, ((r - 32) / 5) * 1.1);
  }
  return 0;
}

/**
 * Resolve horizontal circle-vs-AABB overlap with smooth sliding.
 */
export function resolveHorizontalCollisions(
  x: number,
  y: number,
  z: number,
  radius: number,
  colliders: BoxCollider[],
  worldRadius = VILLAGE_RADIUS - 2.2
): { x: number; z: number } {
  let rx = x;
  let rz = z;
  const playerTop = y + 1.65;

  for (let pass = 0; pass < 2; pass++) {
    for (const box of colliders) {
      if (!box.solidForPlayer) continue;
      if (playerTop <= box.minY || y >= box.maxY - 0.15) continue;

      const closestX = Math.max(box.minX, Math.min(rx, box.maxX));
      const closestZ = Math.max(box.minZ, Math.min(rz, box.maxZ));
      const dx = rx - closestX;
      const dz = rz - closestZ;
      const distSq = dx * dx + dz * dz;

      if (distSq < radius * radius) {
        if (distSq > 1e-8) {
          const dist = Math.sqrt(distSq);
          const overlap = radius - dist;
          rx += (dx / dist) * overlap;
          rz += (dz / dist) * overlap;
        } else {
          // Center inside box: push out along shallowest axis
          const penLeft = Math.abs(rx - box.minX);
          const penRight = Math.abs(box.maxX - rx);
          const penNorth = Math.abs(rz - box.minZ);
          const penSouth = Math.abs(box.maxZ - rz);
          const minPen = Math.min(penLeft, penRight, penNorth, penSouth);
          if (minPen === penLeft) rx = box.minX - radius;
          else if (minPen === penRight) rx = box.maxX + radius;
          else if (minPen === penNorth) rz = box.minZ - radius;
          else rz = box.maxZ + radius;
        }
      }
    }
  }

  // Clamp softly inside the snow globe dome perimeter
  const r = Math.hypot(rx, rz);
  if (r > worldRadius) {
    rx = (rx / r) * worldRadius;
    rz = (rz / r) * worldRadius;
  }

  return { x: rx, z: rz };
}

export interface MoveInput {
  forward: number; // -1..1
  right: number; // -1..1
  run: boolean;
  jumpPressed: boolean;
}

export function stepPlayerPhysics(
  state: PlayerPhysicsState,
  input: MoveInput,
  cameraYaw: number,
  colliders: BoxCollider[],
  dt: number,
  playerRadius = 0.42
): void {
  const safeDt = Math.min(Math.max(dt, 0), 0.05);
  state.justLandedStrength = 0;

  if (state.isSeated) {
    state.vx = 0;
    state.vz = 0;
    state.vy = 0;
    state.speed = 0;
    state.isRunning = false;
    return;
  }

  state.isOnIce = isPointOnIce(state.x, state.z) && state.y <= 0.25;
  state.isRunning = input.run;

  const baseMaxSpeed = input.run ? 7.0 : 4.2;
  const maxSpeed = state.isOnIce ? baseMaxSpeed * 1.25 : baseMaxSpeed;

  // Camera-relative horizontal basis (yaw=0 looks along -Z)
  const fwdX = -Math.sin(cameraYaw);
  const fwdZ = -Math.cos(cameraYaw);
  const rightX = Math.cos(cameraYaw);
  const rightZ = -Math.sin(cameraYaw);

  let wishX = fwdX * input.forward + rightX * input.right;
  let wishZ = fwdZ * input.forward + rightZ * input.right;
  const wishLen = Math.hypot(wishX, wishZ);
  if (wishLen > 1e-4) {
    wishX /= Math.max(1, wishLen);
    wishZ /= Math.max(1, wishLen);
  }

  const targetVx = wishX * maxSpeed;
  const targetVz = wishZ * maxSpeed;

  // Smooth acceleration / ice glide friction
  const accel = state.isOnIce ? (wishLen > 0.05 ? 2.4 : 0.95) : (wishLen > 0.05 ? 14.0 : 12.0);
  const alpha = 1 - Math.exp(-accel * safeDt);
  state.vx += (targetVx - state.vx) * alpha;
  state.vz += (targetVz - state.vz) * alpha;

  // Jump (with generous snappy cozy arc)
  if (input.jumpPressed && state.isGrounded) {
    state.vy = 6.2;
    state.isGrounded = false;
  }

  // Gravity
  state.vy -= 16.8 * safeDt;

  const nextX = state.x + state.vx * safeDt;
  const nextZ = state.z + state.vz * safeDt;
  const resolved = resolveHorizontalCollisions(nextX, state.y, nextZ, playerRadius, colliders);
  state.x = resolved.x;
  state.z = resolved.z;

  const prevVy = state.vy;
  const groundY = getGroundHeightAt(state.x, state.z);
  state.y += state.vy * safeDt;

  if (state.y <= groundY) {
    if (!state.isGrounded && prevVy < -2.4) {
      state.justLandedStrength = Math.min(1, Math.abs(prevVy) / 10);
    }
    state.y = groundY;
    state.vy = 0;
    state.isGrounded = true;
  } else if (state.isGrounded && state.y - groundY <= 0.42 && state.vy <= 0) {
    // Smooth step down stairs/ramps
    state.y = groundY;
    state.vy = 0;
  } else {
    state.isGrounded = false;
  }

  state.speed = Math.hypot(state.vx, state.vz);
  if (state.speed > 0.15) {
    state.walkDistance += state.speed * safeDt;
  }
}

export function getSurfaceTypeAt(x: number, z: number, insideId: string | null): 'snow' | 'cobble' | 'wood' | 'ice' {
  if (insideId) return 'wood';
  if (isPointOnIce(x, z)) return 'ice';
  if (Math.hypot(x, z) < 10.5) return 'cobble';
  return 'snow';
}

export function getTrainSplinePosition(waypoints: Vec3[], t: number): { pos: Vec3; yaw: number; pitch: number } {
  const n = waypoints.length;
  const wrapped = ((t % 1) + 1) % 1;
  const scaled = wrapped * n;
  const i1 = Math.floor(scaled) % n;
  const u = scaled - Math.floor(scaled);

  const p0 = waypoints[(i1 - 1 + n) % n];
  const p1 = waypoints[i1];
  const p2 = waypoints[(i1 + 1) % n];
  const p3 = waypoints[(i1 + 2) % n];

  // Catmull-Rom spline interpolation
  const u2 = u * u;
  const u3 = u2 * u;
  const catmull = (a: number, b: number, c: number, d: number) =>
    0.5 * (
      (2 * b) +
      (-a + c) * u +
      (2 * a - 5 * b + 4 * c - d) * u2 +
      (-a + 3 * b - 3 * c + d) * u3
    );

  const deriv = (a: number, b: number, c: number, d: number) =>
    0.5 * (
      (-a + c) +
      2 * (2 * a - 5 * b + 4 * c - d) * u +
      3 * (-a + 3 * b - 3 * c + d) * u2
    );

  const x = catmull(p0.x, p1.x, p2.x, p3.x);
  const y = catmull(p0.y, p1.y, p2.y, p3.y);
  const z = catmull(p0.z, p1.z, p2.z, p3.z);

  const tx = deriv(p0.x, p1.x, p2.x, p3.x);
  const ty = deriv(p0.y, p1.y, p2.y, p3.y);
  const tz = deriv(p0.z, p1.z, p2.z, p3.z);

  const horiz = Math.hypot(tx, tz);
  const yaw = Math.atan2(-tx, -tz);
  const pitch = Math.atan2(ty, Math.max(horiz, 1e-4));

  return { pos: { x, y, z }, yaw, pitch };
}
