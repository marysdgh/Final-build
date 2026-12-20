import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampCameraSettings,
  clampPitchForMode,
  computeDualCameraFrame,
  createCameraRigState,
  resolveCameraObstruction,
  toggleCameraMode,
} from './cameraLogic';
import {
  createPlayerState,
  getGroundHeightAt,
  getTrainSplinePosition,
  isPointOnIce,
  resolveHorizontalCollisions,
  stepPlayerPhysics,
} from './physics';
import {
  buildWorldColliders,
  DEFAULT_CAMERA_SETTINGS,
  EYE_HEIGHT_SEATED,
  EYE_HEIGHT_STANDING,
  getTrainSchedule,
  getZoneNameAt,
  TRAIN_WAYPOINTS,
} from './worldData';

test('toggling camera mode alternates seamlessly between TPP and FPP', () => {
  assert.equal(toggleCameraMode('TPP'), 'FPP');
  assert.equal(toggleCameraMode('FPP'), 'TPP');
});

test('switching perspective preserves player position and velocity with zero teleportation', () => {
  const player = createPlayerState(2.5, 0, 10.0, 0.3);
  player.vx = 1.8;
  player.vz = -3.2;
  const rig = createCameraRigState('TPP', 0.3);
  const colliders = buildWorldColliders();

  const beforeX = player.x;
  const beforeZ = player.z;
  const beforeVx = player.vx;
  const beforeVz = player.vz;

  rig.mode = toggleCameraMode(rig.mode);
  // Advance several frames for blend transition
  let frame = computeDualCameraFrame(rig, player, 3.6, true, false, false, DEFAULT_CAMERA_SETTINGS, colliders, 0.05);
  for (let i = 0; i < 20; i++) {
    frame = computeDualCameraFrame(rig, player, 3.6, true, false, false, DEFAULT_CAMERA_SETTINGS, colliders, 0.05);
  }

  assert.equal(player.x, beforeX);
  assert.equal(player.z, beforeZ);
  assert.equal(player.vx, beforeVx);
  assert.equal(player.vz, beforeVz);
  assert.equal(frame.hideLocalBody, true);
  assert.equal(frame.showFirstPersonArms, true);
  assert.ok(Math.abs(frame.position.y - EYE_HEIGHT_STANDING) < 0.15);
});

test('seated transition smoothly lowers camera eye height for FPP', () => {
  const player = createPlayerState(-10.8, 0, 13.4, Math.PI);
  player.isSeated = true;
  const rig = createCameraRigState('FPP', Math.PI);
  const colliders = buildWorldColliders();

  let frame = computeDualCameraFrame(rig, player, 0, true, true, false, DEFAULT_CAMERA_SETTINGS, colliders, 0.05);
  for (let i = 0; i < 30; i++) {
    frame = computeDualCameraFrame(rig, player, 0, true, true, false, DEFAULT_CAMERA_SETTINGS, colliders, 0.05);
  }
  assert.ok(Math.abs(frame.position.y - EYE_HEIGHT_SEATED) < 0.08, `Expected seated eye height ~${EYE_HEIGHT_SEATED}, got ${frame.position.y}`);
});

test('camera obstruction pulls TPP camera forward before clipping wall', () => {
  const colliders = buildWorldColliders();
  // Anchor just inside Sugarplum Café facing east toward the open square; wall is behind to the west at x=-17.1
  const anchor = { x: -12.0, y: 1.56, z: 3.0 };
  const desiredBehindWall = { x: -18.5, y: 1.9, z: 3.0 };
  const resolved = resolveCameraObstruction(anchor, desiredBehindWall, colliders, 0.28);
  assert.ok(resolved.x > -17.1, `Camera should stop before outer west wall, got x=${resolved.x}`);
});

test('player cannot walk through fireplace or closed exterior walls', () => {
  const colliders = buildWorldColliders();
  // Attempt to walk straight into The Hearth fireplace at x=-10.8, z=17.0
  const hit = resolveHorizontalCollisions(-10.8, 0, 17.0, 0.42, colliders);
  assert.ok(hit.z < 16.5, `Player must be kept out of fireplace firebox, got z=${hit.z}`);
});

test('open doorway into Sugarplum Café permits smooth entry', () => {
  const colliders = buildWorldColliders();
  // East wall of Sugarplum Café is at x = -12.8 + 4.3 = -8.5 with doorway around z = 3.0
  const inDoor = resolveHorizontalCollisions(-8.5, 0, 3.0, 0.42, colliders);
  assert.ok(Math.abs(inDoor.x - -8.5) < 0.05, `Doorway should remain open, got x=${inDoor.x}`);
  assert.equal(getZoneNameAt(-12.5, 3.0), 'Sugarplum Café');
});

test('player physics supports walking, running, jumping, and ice pond detection', () => {
  const colliders = buildWorldColliders();
  const state = createPlayerState(0, 0, 12.2, 0);

  // Move forward facing north (-Z)
  for (let i = 0; i < 15; i++) {
    stepPlayerPhysics(state, { forward: 1, right: 0, run: true, jumpPressed: false }, 0, colliders, 0.03);
  }
  assert.ok(state.z < 11.2, 'Running forward should move player along -Z');
  assert.ok(state.speed > 4.0, 'Running should achieve brisk speed');

  // Jump takeoff
  stepPlayerPhysics(state, { forward: 0, right: 0, run: false, jumpPressed: true }, 0, colliders, 0.03);
  assert.equal(state.isGrounded, false);
  assert.ok(state.y > 0.01);

  // Ice pond detection
  assert.equal(isPointOnIce(11.2, 13.6), true);
  assert.equal(isPointOnIce(0, 12.2), false);

  // Ground elevation for Starlight Overlook
  assert.ok(getGroundHeightAt(-23, 6) > 1.8);
});

test('camera settings clamp safely and clampPitch restricts extreme angles', () => {
  const clamped = clampCameraSettings({ fov: 150, mouseSensitivity: -3, tppDistance: 99, preferredMode: 'FPP' });
  assert.equal(clamped.fov, 88);
  assert.equal(clamped.mouseSensitivity, 0.2);
  assert.equal(clamped.tppDistance, 7.5);
  assert.equal(clamped.preferredMode, 'FPP');
  assert.ok(clampPitchForMode(2.5, 'FPP') <= 1.26);
  assert.ok(clampPitchForMode(-2.5, 'TPP') >= -0.92);
});

test('train spline loops smoothly and schedule produces sorted valid ETAs', () => {
  const a = getTrainSplinePosition(TRAIN_WAYPOINTS, 0);
  const b = getTrainSplinePosition(TRAIN_WAYPOINTS, 1);
  assert.ok(Math.hypot(a.pos.x - b.pos.x, a.pos.y - b.pos.y, a.pos.z - b.pos.z) < 0.01);
  const schedule = getTrainSchedule(0.39, 0.016);
  assert.equal(schedule.length, 4);
  assert.equal(schedule[0].isCurrent, true);
  assert.equal(schedule[0].station.id, 'central');
});
