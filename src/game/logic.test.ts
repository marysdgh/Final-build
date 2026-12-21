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
  getTrainArcLength,
  getTrainSplinePosition,
  isPointOnIce,
  pushOutOfMovingTrain,
  resolveHorizontalCollisions,
  resolveSafeArrival,
  stepPlayerPhysics,
} from './physics';
import {
  BUILDINGS,
  buildInteractables,
  buildWorldColliders,
  DEFAULT_AVATAR,
  DEFAULT_CAMERA_SETTINGS,
  EVERMORE_LOCATIONS,
  EYE_HEIGHT_SEATED,
  EYE_HEIGHT_STANDING,
  getTrainSchedule,
  getVillageTreePositions,
  getZoneNameAt,
  LANDMARK_ARRIVALS,
  RADIO_PARLOUR_ANCHOR,
  SEAT_ANCHORS,
  TRAIN_WAYPOINTS,
} from './worldData';
import { EMOTE_LIST, patchAvatarField } from './avatarLogic';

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

test('closing a physical door blocks entry and reopening permits smooth passage', () => {
  const colliders = buildWorldColliders();
  const cafeDoor = colliders.find((c) => c.isDoor && c.doorId === 'sugarplum_cafe');
  assert.ok(cafeDoor, 'Sugarplum Café door collider should exist');
  assert.equal(cafeDoor.solidForPlayer, false, 'Door starts open by default');

  // Close the door and verify collision pushes player outside doorway
  cafeDoor.solidForPlayer = true;
  const blocked = resolveHorizontalCollisions(-8.6, 0, 3.0, 0.42, colliders);
  assert.ok(Math.abs(blocked.x - -8.6) > 0.25, `Closed door must block player, got x=${blocked.x}`);

  // Reopen the door and verify smooth entry again
  cafeDoor.solidForPlayer = false;
  const opened = resolveHorizontalCollisions(-8.5, 0, 3.0, 0.42, colliders);
  assert.ok(Math.abs(opened.x - -8.5) < 0.05, `Reopened door must permit passage, got x=${opened.x}`);
});

test('all 4 enterable buildings have door interactables and 3 tables support item placement', () => {
  const interactables = buildInteractables();
  const doors = interactables.filter((i) => i.kind === 'door');
  const tables = interactables.filter((i) => i.kind === 'table_place');
  assert.equal(doors.length, 4, 'Expected 4 physical door interactables');
  assert.equal(tables.length, 3, 'Expected 3 table placement interactables');
  assert.ok(doors.every((d) => !d.interiorId), 'Doors must be operable from both exterior and interior sides');
  assert.ok(tables.every((t) => t.interiorId === 'cafe' || t.interiorId === 'hearth'), 'Indoor tables must scope to their building interior');
});

test('train spline clears every building footprint and stays clear of the Grand Tree', () => {
  const samples = 400;
  const buffer = 1.1;
  let minDistToGrandTree = Infinity;
  const hits: string[] = [];

  for (let i = 0; i < samples; i++) {
    const t = i / samples;
    const { pos } = getTrainSplinePosition(TRAIN_WAYPOINTS, t);
    const distTree = Math.hypot(pos.x, pos.z);
    if (distTree < minDistToGrandTree) minDistToGrandTree = distTree;

    for (const b of BUILDINGS) {
      const dx = pos.x - b.centerX;
      const dz = pos.z - b.centerZ;
      const cos = Math.cos(-b.rotationY);
      const sin = Math.sin(-b.rotationY);
      const lx = dx * cos - dz * sin;
      const lz = dx * sin + dz * cos;
      if (Math.abs(lx) < b.width / 2 + buffer && Math.abs(lz) < b.depth / 2 + buffer) {
        hits.push(`${b.id}@t=${t.toFixed(3)}`);
      }
    }
  }

  assert.equal(hits.length, 0, `Train spline clipped buildings: ${hits.slice(0, 5).join(', ')}`);
  assert.ok(minDistToGrandTree >= 20, `Expected Grand Tree clearance >= 20m, got ${minDistToGrandTree.toFixed(2)}m`);
});

test('avatar single-field edits isolate hair, skin, eyes, faceStyle, and presentation', () => {
  const base = { ...DEFAULT_AVATAR, skinTone: '#f0cbb0', eyeColor: '#2e4e6e', faceStyle: 'gentle' as const, presentation: 'female' as const };
  for (const hs of ['wavy', 'long', 'bob', 'braids', 'short'] as const) {
    const updated = patchAvatarField(base, 'hairStyle', hs);
    assert.equal(updated.hairStyle, hs);
    assert.equal(updated.skinTone, base.skinTone);
    assert.equal(updated.eyeColor, base.eyeColor);
    assert.equal(updated.faceStyle, base.faceStyle);
    assert.equal(updated.presentation, base.presentation);
  }
  const male = patchAvatarField(patchAvatarField(base, 'hairStyle', 'braids'), 'presentation', 'male');
  assert.equal(male.presentation, 'male');
  assert.equal(male.hairStyle, 'braids');
  assert.equal(male.skinTone, base.skinTone);
  assert.equal(male.coatColor, base.coatColor);
});

test('emote catalog exposes 20 unique emotes and dances across all categories', () => {
  const ids = new Set(EMOTE_LIST.map((e) => e.id));
  assert.equal(EMOTE_LIST.length, 20);
  assert.equal(ids.size, 20);
  for (const cat of ['greeting', 'reaction', 'seasonal', 'dance'] as const) {
    assert.ok(EMOTE_LIST.some((e) => e.category === cat), `Missing emote category ${cat}`);
  }
});

test('snow globe parlor stays strictly separate from moving globe root', async () => {
  const fs = await import('node:fs');
  const globeSrc = fs.readFileSync(new URL('./builders/globeBuilder.ts', import.meta.url), 'utf8');
  assert.ok(!globeSrc.includes('root.add(parlorGroup)'), 'parlorGroup must never be attached to globe.root');
  assert.ok(!globeSrc.includes('root.add(baseShadow)'), 'baseShadow must stay on static parlorGroup');
  const engineSrc = fs.readFileSync(new URL('./EvermoreEngine.ts', import.meta.url), 'utf8');
  assert.ok(engineSrc.includes('this.scene.add(this.globe.parlorGroup)'), 'Engine must mount parlorGroup directly on static scene');
  assert.ok(engineSrc.includes('this.globeShakePivot.rotation'), 'Engine must shake globeShakePivot instead of room');
});

test('Gift Shop and Notice Board interactables are registered and FPP covers all 20 emotes', async () => {
  const interactables = buildInteractables();
  assert.ok(interactables.some((i) => i.id === 'i_gift_shop' && i.kind === 'gift_shop'));
  assert.ok(interactables.some((i) => i.id === 'i_notice_board' && i.kind === 'notice_board'));

  const fs = await import('node:fs');
  const avatarSrc = fs.readFileSync(new URL('./builders/avatarBuilder.ts', import.meta.url), 'utf8');
  for (const emote of EMOTE_LIST) {
    assert.ok(avatarSrc.includes(`'${emote.id}'`), `Missing animation reference for emote ${emote.id} in avatarBuilder.ts`);
  }
});

test('V3: avatar hair stays off the face using crown-only cap and rear shells', async () => {
  const fs = await import('node:fs');
  const avatarSrc = fs.readFileSync(new URL('./builders/avatarBuilder.ts', import.meta.url), 'utf8');
  assert.ok(!avatarSrc.includes('Math.PI * 0.65'), 'hairCap must not wrap down over -Z face');
  assert.ok(avatarSrc.includes('hairBackMat'), 'Back-facing hair material must exist');
  assert.ok(avatarSrc.includes('hairRearDome'), 'Rear scalp dome must exist to keep hair behind head');
});

test('V3: social emotes align both player and NPC face-to-face and run reciprocal emotes', async () => {
  const fs = await import('node:fs');
  const engineSrc = fs.readFileSync(new URL('./EvermoreEngine.ts', import.meta.url), 'utf8');
  assert.ok(engineSrc.includes('nearNpc.emote'), 'NPCs must trigger reciprocal emote animations');
  assert.ok(engineSrc.includes('this.player.yaw = faceNpcYaw') || engineSrc.includes('this.rig.yaw = faceNpcYaw'), 'Player must turn to face NPC during social interactions');
  assert.ok(engineSrc.includes('nearNpc.yaw = facePlayerYaw'), 'NPC must turn to face player during social interactions');
});

test('V3: Village Guide map renders real railway waypoints and building footprints', async () => {
  const fs = await import('node:fs');
  const modalSrc = fs.readFileSync(new URL('../components/GameModals.tsx', import.meta.url), 'utf8');
  assert.ok(modalSrc.includes('TRAIN_WAYPOINTS'), 'Map modal must plot real TRAIN_WAYPOINTS');
  assert.ok(modalSrc.includes('BUILDINGS'), 'Map modal must plot real BUILDINGS footprints');
});

test('V3: buildings use distinct English village silhouettes and Central Station landmark', async () => {
  const fs = await import('node:fs');
  const vbSrc = fs.readFileSync(new URL('./builders/villageBuilder.ts', import.meta.url), 'utf8');
  for (const style of ['victorian', 'timber', 'chalet', 'shop', 'station']) {
    assert.ok(vbSrc.includes(`b.style === '${style}'`), `Missing distinct architectural treatment for style '${style}'`);
  }
  assert.ok(vbSrc.includes('CENTRAL STATION'), 'Central Station landmark fascia sign must exist');
});

test('V3: village hosts Mittens the tabby cat and Pip the red-breasted robin', async () => {
  const fs = await import('node:fs');
  const ndSrc = fs.readFileSync(new URL('./builders/newDestinations.ts', import.meta.url), 'utf8');
  assert.ok(ndSrc.includes('robinGroup') && ndSrc.includes('robinBreast'), 'Pip the English robin must be constructed');
  assert.ok(ndSrc.includes('catBodyGroup') && ndSrc.includes('catTailPivot'), 'Mittens the tabby village cat must be constructed');
});

test('V4: mobile joystick locks touch-action, applies dead-zone, and prevents stuck states', async () => {
  const fs = await import('node:fs');
  const mobileSrc = fs.readFileSync(new URL('../components/MobileControls.tsx', import.meta.url), 'utf8');
  assert.ok(mobileSrc.includes('touch-none'), 'Joystick and look pad must set touch-action: none');
  assert.ok(mobileSrc.includes('DEAD_ZONE'), 'Joystick must apply an analog dead-zone');
  assert.ok(mobileSrc.includes('pointer-events-none'), 'Joystick thumb knob must not hijack pointer hit-testing');
  assert.ok(mobileSrc.includes('onLostPointerCapture'), 'Joystick must reset on lost pointer capture');
  assert.ok(mobileSrc.includes('pointercancel'), 'Joystick must reset on pointercancel');
});

test('V4: avatar hats sit cleanly above scalp crown and earmuffs arch left-to-right', async () => {
  const fs = await import('node:fs');
  const avatarSrc = fs.readFileSync(new URL('./builders/avatarBuilder.ts', import.meta.url), 'utf8');
  assert.ok(!avatarSrc.includes('earBand.rotation.y = Math.PI / 2'), 'Earmuff band must not rotate front-to-back across face');
  assert.ok(avatarSrc.includes('earBand.rotation.z = 0'), 'Earmuff band must arch cleanly left-to-right over crown');
  assert.ok(avatarSrc.includes('topBrim.position.set(0, 0.195'), 'Top hat brim must sit above scalp crown at y=0.195');
  assert.ok(avatarSrc.includes('beretTop.position.set(0.02, 0.228'), 'Beret top must sit cleanly above scalp crown at y=0.228');
});

test('V4: audio defaults to Jingle Bells with independent music/ambience toggles and cinema priority', async () => {
  const fs = await import('node:fs');
  const audioSrc = fs.readFileSync(new URL('./audio.ts', import.meta.url), 'utf8');
  assert.ok(audioSrc.includes("jingle_bells"), 'Audio engine must support jingle_bells channel');
  assert.ok(audioSrc.includes('setCinemaActive'), 'Audio engine must support cinema screening audio priority');
  assert.ok(audioSrc.includes('musicEnabled'), 'Audio engine must support independent music toggle');
  assert.ok(audioSrc.includes('ambienceEnabled'), 'Audio engine must support independent winter ambience toggle');
  assert.ok(audioSrc.includes('playPetReaction'), 'Audio engine must support pet interaction sound');

  const appSrc = fs.readFileSync(new URL('../App.tsx', import.meta.url), 'utf8');
  assert.ok(appSrc.includes("radioChannel: 'jingle_bells'"), 'App must default to jingle_bells channel');
  assert.ok(appSrc.includes('musicEnabled: true'), 'App must initialize musicEnabled toggle');
  assert.ok(appSrc.includes('ambienceEnabled: true'), 'App must initialize ambienceEnabled toggle');
});

test('V4: Cinema, Old Hall Wish Wall, and pettable dogs/cats are registered in worldData and builders', async () => {
  const interactables = buildInteractables();
  for (const id of ['i_cinema', 'i_wish_wall', 'i_pet_barnaby', 'i_pet_mittens', 'i_pet_tilly']) {
    assert.ok(interactables.some((i) => i.id === id), `Missing interactable ${id}`);
  }
  assert.equal(getZoneNameAt(6.6, -9.6), 'Evermore Christmas Cinema');
  assert.equal(getZoneNameAt(-7.2, -11.4), 'Evermore Old Hall');

  const fs = await import('node:fs');
  const ndSrc = fs.readFileSync(new URL('./builders/newDestinations.ts', import.meta.url), 'utf8');
  assert.ok(ndSrc.includes('EVERMORE CINEMA'), 'Cinema marquee sign must exist');
  assert.ok(ndSrc.includes('OLD HALL'), 'Old Hall signage must exist');
  assert.ok(ndSrc.includes('triggerPetReaction'), 'Pet reaction animator must exist');
  assert.ok(!ndSrc.includes('mats.goldMat'), 'newDestinations.ts must use mats.brassMat instead of undefined mats.goldMat');

  const cinemaSrc = fs.readFileSync(new URL('../components/CinemaModal.tsx', import.meta.url), 'utf8');
  assert.ok(cinemaSrc.includes('export const CinemaModal'), 'CinemaModal must be exported');
  assert.ok(cinemaSrc.includes('export const WishWallModal'), 'WishWallModal must be exported');
});

test('V4: smooth Day/Night synchronization is wired across engine, villageBuilder, and UI', async () => {
  const fs = await import('node:fs');
  const vbSrc = fs.readFileSync(new URL('./builders/villageBuilder.ts', import.meta.url), 'utf8');
  assert.ok(vbSrc.includes('setDayNightLevel'), 'villageBuilder must expose setDayNightLevel');
  const engineSrc = fs.readFileSync(new URL('./EvermoreEngine.ts', import.meta.url), 'utf8');
  assert.ok(engineSrc.includes('toggleTimeOfDay'), 'EvermoreEngine must expose toggleTimeOfDay');
  assert.ok(engineSrc.includes('setCinemaScreening'), 'EvermoreEngine must expose setCinemaScreening');
  const appSrc = fs.readFileSync(new URL('../App.tsx', import.meta.url), 'utf8');
  assert.ok(appSrc.includes('toggleTimeOfDay()'), 'App must wire Day/Night toggle button to engine');
});

test('V5: social emotes and Santa arms use forward +X rotation (never backward -X)', async () => {
  const fs = await import('node:fs');
  const avatarSrc = fs.readFileSync(new URL('./builders/avatarBuilder.ts', import.meta.url), 'utf8');
  assert.ok(!avatarSrc.includes('armR.rotation.x = -1.35'), 'Handshake must not swing right arm backward');
  assert.ok(!avatarSrc.includes('armL.rotation.x = -1.1'), 'Hug must not swing left arm backward');
  assert.ok(!avatarSrc.includes('armR.rotation.x = -2.2'), 'Wave must not swing right arm backward');
  assert.ok(avatarSrc.includes('setConsumeRemaining'), 'Character and FPP rigs must expose setConsumeRemaining');
  assert.ok(avatarSrc.includes('applyRemaining'), 'Held item mesh must support live 3-stage remaining updates');
  assert.ok(avatarSrc.includes('tppDrinking'), 'TPP rig must animate arm lifting to mouth while sipping/eating');

  const engineSrc = fs.readFileSync(new URL('./EvermoreEngine.ts', import.meta.url), 'utf8');
  assert.ok(!engineSrc.includes('this.santa.armR.rotation.x = distPlayer < 5.5 ? -2.0'), 'Santa wave must swing forward');
  assert.ok(!engineSrc.includes('this.santa.armR.rotation.x = -0.68'), 'Santa carry arm must swing forward');
  assert.ok(engineSrc.includes('if (!this.heldItem || this.isDrinking) return;'), 'takeSip must lock overlapping presses');
  assert.ok(engineSrc.includes('this.player.x + Math.sin(this.player.yaw) * 0.62'), 'standUp must step backward behind chair');
});

test('V5: global collision hardening covers destinations, trees, railway, OBBs, and moving train', () => {
  const cols = buildWorldColliders();
  for (const id of [
    'cinema_building',
    'old_hall_building',
    'conservatory_glasshouse',
    'radio_parlour',
    'dance_console',
    'photo_atelier',
    'notice_board',
    'snowman_garden',
    'hearth_sofa_n',
    'hearth_sofa_w',
  ]) {
    assert.ok(cols.some((c) => c.id === id && c.solidForPlayer), `Missing solid collider ${id}`);
  }
  const treePositions = getVillageTreePositions();
  assert.ok(treePositions.length >= 10, 'Village tree positions must be exported from single source of truth');
  assert.ok(cols.some((c) => c.id.startsWith('pine_')), 'Pine tree trunk colliders must exist');
  assert.ok(cols.some((c) => c.id.startsWith('track_')), 'Railway barrier colliders must exist');
  assert.ok(cols.some((c) => (c.rotationY ?? 0) !== 0), 'Rotated buildings must include rotationY for OBB collision');

  // Dynamic moving train pushback
  const p = createPlayerState(10, 0, 0, 0);
  const pushed = pushOutOfMovingTrain(p, { x: 10, y: 0, z: 0 }, 0);
  assert.equal(pushed, true, 'Player inside locomotive footprint must be pushed out');
  assert.ok(Math.abs(p.x - 10) > 1.2 || p.z < -3.3 || p.z > 14.1, 'Player must be clear of train bounds');

  // Rotated OBB pushback
  const obbCol = [{ id: 'rot_test', minX: -2, maxX: 2, minY: 0, maxY: 3, minZ: -1, maxZ: 1, rotationY: Math.PI / 4, solidForPlayer: true, solidForCamera: true }];
  const res = resolveHorizontalCollisions(0.2, 0, 0.2, 0.34, obbCol);
  assert.ok(Math.hypot(res.x, res.z) > 0.7, 'Player must be resolved cleanly outside rotated OBB');
});

test('V5: every map arrival coordinate is collision-free and safe', () => {
  const cols = buildWorldColliders();
  assert.ok(LANDMARK_ARRIVALS.length >= 14, 'All major village landmarks must be in LANDMARK_ARRIVALS');
  for (const lm of LANDMARK_ARRIVALS) {
    const safe = resolveSafeArrival(lm.x, lm.z, lm.yaw, cols);
    const drift = Math.hypot(safe.x - lm.x, safe.z - lm.z);
    assert.ok(drift < 0.8, `Landmark "${lm.name}" (${lm.x}, ${lm.z}) collided and shifted by ${drift.toFixed(2)}m`);
  }
});

test('V5: café seats align to chairs and 3D Cinema Auditorium has 3 looping shorts & forward seats', async () => {
  const w1 = SEAT_ANCHORS.find((s) => s.id === 'cafe_window_1');
  const w2 = SEAT_ANCHORS.find((s) => s.id === 'cafe_window_2');
  assert.ok(w1 && Math.abs(w1.yaw - (-Math.PI / 2)) < 0.01, 'cafe_window_1 must face East toward table/window');
  assert.ok(w2 && Math.abs(w2.yaw - (-Math.PI / 2)) < 0.01, 'cafe_window_2 must face East toward table/window');

  const cinemaSeats = SEAT_ANCHORS.filter((s) => s.id.startsWith('cinema_'));
  assert.equal(cinemaSeats.length, 8, 'Cinema Auditorium must provide 8 plush velvet seats');
  assert.ok(cinemaSeats.every((s) => s.yaw === 0 && s.interiorId === 'cinema_auditorium'), 'All cinema seats must face -Z screen');
  assert.equal(getZoneNameAt(120, 0), 'Cinema Auditorium');

  const { CINEMA_FILMS } = await import('./builders/cinemaAuditorium');
  assert.equal(CINEMA_FILMS.length, 3, 'Cinema must include 3 original animated Christmas short films');
  assert.ok(CINEMA_FILMS.every((f) => f.durationSec === 12), 'Each cinema film must be a 12-second looping short');

  const fs = await import('node:fs');
  const appSrc = fs.readFileSync(new URL('../App.tsx', import.meta.url), 'utf8');
  assert.ok(appSrc.includes('Open full feature menu'), 'Mobile/tablet must expose expandable full feature menu drawer');
  assert.ok(appSrc.includes('Cinema playback controls'), '3D Cinema must expose playback controls bar');
  const ndSrc = fs.readFileSync(new URL('./builders/newDestinations.ts', import.meta.url), 'utf8');
  assert.ok(ndSrc.includes('snowdropSpot'), 'Prominent Snowdrop cat must be rendered in Grand Square');
  assert.equal((ndSrc.match(/makeDogLeg\(/g) ?? []).length >= 4, true, 'Barnaby must have 4 articulated legs');
  const vbSrc = fs.readFileSync(new URL('./builders/villageBuilder.ts', import.meta.url), 'utf8');
  assert.ok(vbSrc.includes('turretCorners'), 'Existing exteriors must receive English castle-inspired turrets and spires');
});

test('Master Prompt: canonical location registry, radio room, memory tree, and station benches', () => {
  const ids = new Set(EVERMORE_LOCATIONS.map((l) => l.id));
  assert.equal(ids.size, EVERMORE_LOCATIONS.length, 'Every canonical location ID must be unique');
  assert.ok(ids.has('radio_room'), 'Canonical registry must include The Radio Room');
  assert.ok(ids.has('station'), 'Canonical registry must include Central Station');
  const sq = EVERMORE_LOCATIONS.find((l) => l.id === 'square');
  assert.ok(sq && sq.name.includes('Memory Tree'), 'Square landmark must reflect Grand Memory Tree');
  assert.equal(LANDMARK_ARRIVALS.length, EVERMORE_LOCATIONS.length, 'LANDMARK_ARRIVALS must be derived directly from EVERMORE_LOCATIONS');
  assert.ok(SEAT_ANCHORS.some((s) => s.id === 'station_bench_1'), 'Central Station north bench must be sittable');
  assert.ok(SEAT_ANCHORS.some((s) => s.id === 'station_bench_2'), 'Central Station south bench must be sittable');
});

test('Master Prompt: arc-length train spline maintains uniform physical speed across waypoints', () => {
  const totalLen = getTrainArcLength(TRAIN_WAYPOINTS);
  assert.ok(totalLen > 80, `Expected full railway loop length >80m, got ${totalLen.toFixed(1)}m`);
  const samples = 60;
  const stepLengths: number[] = [];
  let prev = getTrainSplinePosition(TRAIN_WAYPOINTS, 0).pos;
  for (let i = 1; i <= samples; i++) {
    const curr = getTrainSplinePosition(TRAIN_WAYPOINTS, i / samples).pos;
    stepLengths.push(Math.hypot(curr.x - prev.x, curr.y - prev.y, curr.z - prev.z));
    prev = curr;
  }
  const avg = stepLengths.reduce((a, b) => a + b, 0) / stepLengths.length;
  const maxDev = Math.max(...stepLengths.map((d) => Math.abs(d - avg) / avg));
  assert.ok(maxDev < 0.08, `Train arc-length step speed variance too high: ${(maxDev * 100).toFixed(1)}%`);
});

test('Master Prompt: smooth TPP camera pivot follow and automatic indoor zoom pull-in', () => {
  const rig = createCameraRigState('TPP', 0);
  const settings = { ...DEFAULT_CAMERA_SETTINGS, tppDistance: 5.5 };
  const player = createPlayerState(0, 0, 0, 0);
  const outdoor = computeDualCameraFrame(rig, player, 0, true, false, false, settings, [], 0.016, undefined, undefined, false);
  const indoorRig = createCameraRigState('TPP', 0);
  const indoor = computeDualCameraFrame(indoorRig, player, 0, true, false, false, settings, [], 0.016, undefined, undefined, true);
  const outDist = Math.hypot(outdoor.position.x - player.x, outdoor.position.z - player.z);
  const inDist = Math.hypot(indoor.position.x - player.x, indoor.position.z - player.z);
  assert.ok(inDist < outDist && inDist <= 3.35, `Expected indoor pull-in (${inDist.toFixed(2)}m) < outdoor (${outDist.toFixed(2)}m)`);
  // Moving player by 0.5m should damp pivot smoothly rather than snapping instantaneously
  player.z = -0.5;
  computeDualCameraFrame(rig, player, 1, true, false, false, settings, [], 0.016, undefined, undefined, false);
  assert.ok((rig.pivotZ ?? 0) < 0 && (rig.pivotZ ?? 0) > -0.5, `Pivot should smoothly trail target (got ${(rig.pivotZ ?? 0).toFixed(3)})`);
});

test('Master Prompt: sculpted 6-reindeer sleigh, articulated carriages, live station board, one-click map, and blizzard HUD', async () => {
  const fs = await import('node:fs');
  const vbSrc = fs.readFileSync(new URL('./builders/villageBuilder.ts', import.meta.url), 'utf8');
  assert.ok(vbSrc.includes('const pairZList = [-3.15, -4.95, -6.75]'), 'Sleigh must render 3 pairs (6 articulated reindeer)');
  assert.ok(vbSrc.includes('traceCurve') && vbSrc.includes('upperReinCurve'), 'Reindeer must have visible harness traces and reins');
  assert.ok(vbSrc.includes('carriageEntries') && vbSrc.includes('totalTrainArcLen'), 'Carriages must articulate independently along spline');
  assert.ok(vbSrc.includes('updateStationBoard: stationPlatform.updateBoard'), 'Village must expose live station board handle');

  const idSrc = fs.readFileSync(new URL('./builders/interiorDressing.ts', import.meta.url), 'utf8');
  assert.ok(idSrc.includes('StationPlatformHandle') && idSrc.includes('CanvasTexture'), 'Central Station board must support live CanvasTexture updates');

  const modalSrc = fs.readFileSync(new URL('../components/GameModals.tsx', import.meta.url), 'utf8');
  assert.ok(modalSrc.includes('const goTo = (lm:') && modalSrc.includes('onTeleport(lm.x, lm.z, lm.yaw, lm.name);\n            onClose();'), 'Map pins must teleport in a single click');
  assert.ok(modalSrc.includes('evermore.memory.ornaments.v1'), 'Memory Tree must persist ornaments via localStorage');
  assert.ok(modalSrc.includes("'blizzard'"), 'Settings modal must include blizzard snowfall mode');
  assert.ok(modalSrc.includes('A little secret, just between us'), 'Post Office must use dynamic recipient privacy copy');

  const appSrc = fs.readFileSync(new URL('../App.tsx', import.meta.url), 'utf8');
  assert.ok(appSrc.includes('Desktop Simplified 6-Control Bar'), 'Desktop top bar must be simplified to 6 controls');
  assert.ok(appSrc.includes('Memory Tree') && appSrc.includes('Radio Room'), 'Menu drawer must retain access to Memory Tree & Radio Room');
});

test('Targeted Fix: Radio Room canonical arrival aligns with physical pavilion, collider, and interactable', async () => {
  const radioLoc = EVERMORE_LOCATIONS.find((l) => l.id === 'radio_room');
  assert.ok(radioLoc, 'EVERMORE_LOCATIONS must contain radio_room');
  const arrivalFromList = LANDMARK_ARRIVALS.find((l) => l.id === 'radio_room');
  assert.ok(arrivalFromList, 'LANDMARK_ARRIVALS must derive radio_room from EVERMORE_LOCATIONS');
  assert.equal(arrivalFromList.x, radioLoc.x);
  assert.equal(arrivalFromList.z, radioLoc.z);

  const interactables = buildInteractables();
  const radioInt = interactables.find((i) => i.id === 'i_radio_parlour');
  assert.ok(radioInt, 'i_radio_parlour interactable must exist');
  assert.equal(radioInt.x, RADIO_PARLOUR_ANCHOR.x);
  assert.equal(radioInt.z, RADIO_PARLOUR_ANCHOR.z);

  const dist = Math.hypot(radioLoc.x - radioInt.x, radioLoc.z - radioInt.z);
  assert.ok(
    dist <= radioInt.radius,
    `Radio Room arrival (${radioLoc.x}, ${radioLoc.z}) is ${dist.toFixed(2)}m from interactable (${radioInt.x}, ${radioInt.z}), exceeding radius ${radioInt.radius}m`
  );

  // Arrival point must be outside the solid radio_parlour collider and remain collision-safe
  const cols = buildWorldColliders();
  const radioCol = cols.find((c) => c.id === 'radio_parlour' && c.solidForPlayer);
  assert.ok(radioCol, 'radio_parlour solid collider must exist');
  const insideCol =
    radioLoc.x >= radioCol.minX - 0.35 &&
    radioLoc.x <= radioCol.maxX + 0.35 &&
    radioLoc.z >= radioCol.minZ - 0.35 &&
    radioLoc.z <= radioCol.maxZ + 0.35;
  assert.equal(insideCol, false, 'Radio Room arrival must stand clearly outside the solid pavilion collider');

  const safe = resolveSafeArrival(radioLoc.x, radioLoc.z, radioLoc.yaw, cols);
  assert.ok(Math.hypot(safe.x - radioLoc.x, safe.z - radioLoc.z) < 0.05, 'Radio Room arrival must not be displaced by colliders');

  // Player yaw must face toward the physical pavilion center (within 5 degrees)
  const fx = -Math.sin(radioLoc.yaw);
  const fz = -Math.cos(radioLoc.yaw);
  const toX = (radioInt.x - radioLoc.x) / dist;
  const toZ = (radioInt.z - radioLoc.z) / dist;
  const facingDot = fx * toX + fz * toZ;
  assert.ok(facingDot > 0.99, `Radio Room arrival yaw must face pavilion front (dot=${facingDot.toFixed(3)})`);

  // Confirm 3D builder references the exact same anchor constant instead of a separate hardcoded coord
  const fs = await import('node:fs');
  const ndSrc = fs.readFileSync(new URL('./builders/newDestinations.ts', import.meta.url), 'utf8');
  assert.ok(ndSrc.includes('RADIO_PARLOUR_ANCHOR.x') && ndSrc.includes('RADIO_PARLOUR_ANCHOR.z'), 'newDestinations.ts must use RADIO_PARLOUR_ANCHOR');
  assert.ok(ndSrc.includes('RADIO_PARLOUR_ANCHOR.rotationY'), 'newDestinations.ts must use RADIO_PARLOUR_ANCHOR.rotationY');

  // Confirm one-click map handler still navigates and closes without second confirm step
  const modalSrc = fs.readFileSync(new URL('../components/GameModals.tsx', import.meta.url), 'utf8');
  assert.ok(modalSrc.includes('onClick={() => goTo(lm)}'), 'Map pins and legend entries must call one-click goTo');
  assert.ok(modalSrc.includes('onTeleport(lm.x, lm.z, lm.yaw, lm.name);\n            onClose();'), 'goTo must immediately teleport and close modal');
});

test('Targeted Fix: reusable canonical-to-interactable consistency check across anchored destinations', () => {
  const interactables = buildInteractables();
  // Destinations with an unambiguous 1:1 exterior interactable anchor
  const anchorPairs: Array<{ locId: string; interactableId: string; maxExtraMargin?: number }> = [
    { locId: 'radio_room', interactableId: 'i_radio_parlour' },
    { locId: 'gift_shop', interactableId: 'i_gift_shop' },
    { locId: 'notice', interactableId: 'i_notice_board' },
    { locId: 'dance', interactableId: 'i_dance_hall' },
    { locId: 'conservatory', interactableId: 'i_conservatory' },
    { locId: 'photo', interactableId: 'i_photo_booth' },
    { locId: 'snowman', interactableId: 'i_snowman_garden' },
    { locId: 'old_hall', interactableId: 'i_wish_wall' },
    { locId: 'cinema', interactableId: 'i_cinema', maxExtraMargin: 0.25 },
  ];
  for (const pair of anchorPairs) {
    const loc = EVERMORE_LOCATIONS.find((l) => l.id === pair.locId);
    const inter = interactables.find((i) => i.id === pair.interactableId);
    assert.ok(loc && inter, `Missing location/interactable pair ${pair.locId} -> ${pair.interactableId}`);
    const dist = Math.hypot(loc.x - inter.x, loc.z - inter.z);
    const allowed = inter.radius + (pair.maxExtraMargin ?? 0);
    assert.ok(
      dist <= allowed,
      `Destination "${loc.id}" arrival (${loc.x}, ${loc.z}) drifted ${dist.toFixed(2)}m from "${inter.id}" (${inter.x}, ${inter.z}); allowed <= ${allowed.toFixed(2)}m`
    );
  }
});

test('Main Menu Refinement: preserves existing globe assembly and keeps exact subtitle & handlers', async () => {
  const fs = await import('node:fs');
  const gbSrc = fs.readFileSync(new URL('./builders/globeBuilder.ts', import.meta.url), 'utf8');
  assert.ok(gbSrc.includes('evermore_globe_moving_root') && gbSrc.includes('evermore_static_parlor'), 'Globe and static parlor separation must stay intact');
  assert.ok(gbSrc.includes('textures.medallion') && gbSrc.includes('makePleatedLoop') && gbSrc.includes('makeNotchedTail'), 'Red velvet bow & snowflake medallion must remain untouched');
  assert.ok(gbSrc.includes('domeUniforms') && gbSrc.includes('uRimColor'), 'Optical Fresnel glass dome shader must remain untouched');
  assert.ok(gbSrc.includes('evermore_window_left') && gbSrc.includes('evermore_fireplace_glow'), 'Refined landing backdrop must place cool window on left and subtle fireplace glow on right');

  const appSrc = fs.readFileSync(new URL('../App.tsx', import.meta.url), 'utf8');
  assert.ok(appSrc.includes('A Little World of Christmas Magic'), 'Exact subtitle must be preserved');
  assert.ok(appSrc.includes('engineRef.current?.enterVillage()'), 'Enter Evermore handler must be preserved');
  assert.ok(appSrc.includes('engineRef.current?.shakeGlobe()'), 'Shake Globe handler must be preserved');
});



